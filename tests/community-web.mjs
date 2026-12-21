import test from 'node:test';
import assert from 'node:assert/strict';
import { crc32 } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import { Buffer } from 'buffer';
import { validateApplication, applicationIdentity, expectedApplicationVersion, sha, md5hex, same } from '../src/web/firmware-validation.js';
import { initialFlashTable, allocateLauncherSlot, buildJournal, journalGeneration, readFlashTable } from '../src/web/launcher-platform.js';
import { prepareInstall, platformFiles, multiHashes, updatesItself } from '../src/web/install-plan.js';
import { encodeSlotCoverPixels, encodeSlotPlayRecord, loadSlotCover, slotCoverBytes } from '../src/web/slot-cover.js';
import { executeInstallPlan } from '../src/web/install-execution.js';
import { validateDetail, endpoint, list, api, card as renderCard, coverUrl, getPackage, firmwareDownloadUrl, projectProduct, approvedCompanionUrl, detail as loadDetail, latestLauncher } from '../src/web/community-client.js';
import { playAbout, playSourcePath } from '../src/web/community-presentation.js';

const envelope = data => Response.json({ code: 0, data });
const image = (project = 'TEST_PLAY', version = '1.0.0') => {
  const bytes = Buffer.alloc(336); bytes[0] = 0xe9; bytes[1] = 1; bytes.writeUInt16LE(9, 12); bytes[23] = 1;
  bytes.writeUInt32LE(272, 28); bytes.writeUInt32LE(0xabcd5432, 32); bytes.write(version, 48); bytes.write(project, 80);
  let sum = 0xef; for (const value of bytes.subarray(32, 304)) sum ^= value;
  // 24-byte header + 8-byte segment header + 272-byte segment = 304.
  const full = Buffer.alloc(352); bytes.subarray(0, 304).copy(full); full[319] = sum;
  Buffer.from(sha(full.subarray(0, 320)), 'hex').copy(full, 320); return full;
};
const fixture = () => {
  const bytes = image(), file = { filename: 'test.bin', sizeBytes: bytes.length, sha256: sha(bytes) };
  const detail = { id: 2, title: 'A published fixture', summary: 'Test only', author: { nickname: 'Fixture author' }, category: { id: 'music', name: 'Music' },
    compatibleDevices: [{ id: 1, name: 'SDGOODS round badge' }], latestVersion: { id: 6, version: '1.0.0' }, downloadCount: 0, heatScore: 0,
    featured: false, content: 'Fixture', requirements: 'Fixture', testing: 'Fixture', coverUrl: null,
    publishedVersion: { id: 6, version: '1.0.0', product: { id: 1, name: 'SDGOODS' }, hardwareRevision: { id: 1, name: 'V1' }, firmware: file } };
  return { bytes, file, detail };
};
const assets = async name => new Uint8Array(await readFile(new URL('../public/assets/firmware/' + name, import.meta.url)));

test('complete ESP32-S3 applications require release hash, embedded version and image integrity', () => {
  const { bytes, file, detail } = fixture();
  assert.equal(validateApplication(bytes, detail.publishedVersion).project, 'TEST_PLAY');
  const corrupt = Buffer.from(bytes); corrupt[100] ^= 1;
  assert.throws(() => validateApplication(corrupt, { ...detail.publishedVersion, firmware: { ...file, sha256: sha(corrupt) } }), /integrity/);
  assert.throws(() => validateApplication(bytes, { ...detail.publishedVersion, version: '9.9.9' }), /match/);
  assert.throws(() => validateDetail({ ...detail, id: 3 }, 2), /metadata/);
  assert.throws(() => applicationIdentity(Buffer.alloc(512)), /ESP32-S3/);
});

test('single install uses the desktop recovery layout and checked bundled bootloader', async () => {
  const { bytes, detail } = fixture();
  const plan = await prepareInstall({ detail, bytes, identity: applicationIdentity(bytes), mode: 'single',
    read: async (at, count) => at === 0x8000 ? initialFlashTable(false).bytes : Buffer.alloc(count, 0xff), asset: assets });
  assert.deepEqual(plan.images.map(x => x.offset), [0, 0x9000, 0xff0000, 0x10000, 0x8000, 0xff1000]);
  assert.equal(plan.replacing, true); assert.ok(plan.images.every(x => x.offset + x.data.length <= 0x1000000));
  for (const file of platformFiles) assert.equal(sha(await assets(file.name)), file.sha256);
  assert.equal(readFlashTable(plan.images.find(x => x.name === 'partition-table.bin').data).rows.at(-1).label, 'appdata');
});

const launcherDevice = (version, table = initialFlashTable(true), journal = buildJournal(table, 3)) => async (at, count) =>
  at === 0x8000 ? table.bytes : at === 0x10000 ? Buffer.concat([image('SDGOODS_LAUNCHER', version), Buffer.alloc(160)])
    : at === 0xf62000 ? Buffer.concat([journal, Buffer.alloc(8192, 0xff)]) : Buffer.alloc(count, 0xff);
const reviewedFixture = () => { const { bytes, detail } = fixture(); detail.publishedVersion.firmware.sha256 = [...multiHashes][0]; return { bytes, detail, identity: applicationIdentity(bytes) }; };
const newestLauncher = () => { const bytes = image('SDGOODS_LAUNCHER', '1.1.2'); return { bytes, identity: applicationIdentity(bytes), release: { id: 50, version: '1.1.2' } }; };
const multi = (fields, fetched = []) => prepareInstall({ mode: 'multi', asset: assets, slotCover: async () => Buffer.alloc(slotCoverBytes, 0xff),
  latestLauncher: async () => { fetched.push(1); return newestLauncher(); }, ...fields });

test('multi-app allocation keeps a self-updating launcher and other apps, verifies A/B journals and rejects unreviewed releases', async () => {
  const { bytes, detail, identity } = reviewedFixture(), fetched = [];
  await assert.rejects(() => multi({ ...fixture(), identity, read: launcherDevice('1.1.2') }), /not been reviewed/);
  const plan = await multi({ detail, bytes, identity, read: launcherDevice('1.1.2') }, fetched);
  assert.equal(plan.launcher, 'ready'); assert.equal(plan.replacing, false); assert.equal(plan.slot, 0); assert.equal(fetched.length, 0);
  assert.deepEqual(plan.images.map(x => x.name), ['application.bin', 'application-cover.bin', 'table-journal.bin', 'partition-table.bin', 'otadata.bin']);
  assert.equal(journalGeneration(plan.images[2].data), 4); assert.equal(plan.images[2].offset, 0xf64000);
  assert.equal(plan.images[1].offset + slotCoverBytes, plan.images[0].offset + plan.slotBytes);
  assert.deepEqual(plan.startup, { project: 'SDGOODS_LAUNCHER', version: '1.1.2' }); assert.equal(plan.deviceLauncher, '1.1.2');
  assert.equal(allocateLauncherSlot(initialFlashTable(true), 3384016).size, 3473408);
  const corrupted = Buffer.from(buildJournal(initialFlashTable(true), 3)); corrupted[100] ^= 1; assert.equal(journalGeneration(corrupted), null);
});
test('multi-app install replaces a launcher that cannot update itself in the same write', async () => {
  const { bytes, detail, identity } = reviewedFixture(), fetched = [];
  const plan = await multi({ detail, bytes, identity, read: launcherDevice('1.0.9') }, fetched);
  assert.equal(plan.launcher, 'update_required'); assert.equal(fetched.length, 1);
  assert.deepEqual(plan.images.map(x => [x.name, x.offset]).slice(0, 2), [['launcher.bin', 0x10000], ['application.bin', 0x310000]]);
  assert.equal(plan.launcherVersion, '1.1.2'); assert.deepEqual(plan.startup, { project: 'SDGOODS_LAUNCHER', version: '1.1.2' });
  assert.deepEqual([updatesItself('1.0.9'), updatesItself('1.1.0'), updatesItself('2.0.0'), updatesItself('dev')], [false, true, true, false]);
});
test('a device without a launcher receives the launcher layout, the newest launcher and the play in one write', async () => {
  const { bytes, detail, identity } = reviewedFixture();
  const blank = await multi({ detail, bytes, identity, read: async (at, count) => Buffer.alloc(count, 0xff) });
  assert.equal(blank.launcher, 'install_required'); assert.equal(blank.replacing, true);
  assert.deepEqual(blank.images.map(x => x.offset), [0, 0x9000, 0xff0000, 0x10000, 0x310000, 0x310000 + blank.slotBytes - slotCoverBytes, 0xf62000, 0xe000, 0x8000]);
  const table = readFlashTable(blank.images.at(-1).data), journal = blank.images.find(x => x.name === 'table-journal.bin').data;
  assert.equal(journal.length, 0x4000); assert.equal(journalGeneration(journal.subarray(0, 8192)), 1); assert.ok(same(journal.subarray(32, 4128), table.bytes));
  assert.equal(table.rows.find(row => row.label === 'ota_0').size, blank.slotBytes);
  // A single-mode device keeps its NVS at 0x9000, so Wi-Fi settings survive.
  const single = await multi({ detail, bytes, identity, read: async (at, count) => at === 0x8000 ? initialFlashTable(false).bytes : Buffer.alloc(count, 0xff) });
  assert.equal(single.images.some(x => x.offset === 0x9000), false);
});
test('the launcher listing installs the launcher itself, only in multi mode', async () => {
  const launcher = newestLauncher(), { detail } = fixture();
  const play = { ...detail, raw: { product_key: 'sugarat_launcher' }, publishedVersion: { ...detail.publishedVersion, firmware: { ...detail.publishedVersion.firmware, sha256: sha(launcher.bytes) } } };
  const fields = { detail: play, bytes: launcher.bytes, identity: launcher.identity, latestLauncher: async () => assert.fail('no second launcher download') };
  const same = await multi({ ...fields, read: launcherDevice('1.1.2') });
  assert.equal(same.launcher, 'ready'); assert.deepEqual(same.images.map(x => [x.name, x.offset]), [['launcher.bin', 0x10000], ['otadata.bin', 0xe000]]);
  assert.equal((await multi({ ...fields, read: launcherDevice('1.0.9') })).launcher, 'update_required');
  const fresh = await multi({ ...fields, read: async (at, count) => Buffer.alloc(count, 0xff) });
  assert.equal(fresh.launcher, 'install_required'); assert.equal(fresh.images.some(x => x.name === 'application.bin'), false);
  await assert.rejects(() => prepareInstall({ ...fields, mode: 'single', asset: assets, read: launcherDevice('1.1.2') }), /multiple-application/);
});
test('quick flash writes only the factory application and rejects a blank badge', async () => {
  const launcher = newestLauncher(), { detail } = fixture();
  const fields = { bytes: launcher.bytes, identity: launcher.identity, mode: 'launcher-only',
    detail: { ...detail, raw: { product_key: 'sugarat_launcher' } } };
  const table = allocateLauncherSlot(initialFlashTable(true), 0x180000).table;
  const plan = await prepareInstall({ ...fields, read: launcherDevice('1.1.0', table) });
  assert.deepEqual(plan.images, [{ name: 'launcher.bin', offset: 0x10000, data: launcher.bytes }]);
  assert.deepEqual(plan.startup, { project: 'SDGOODS_LAUNCHER', version: '1.1.2' });
  await assert.rejects(() => prepareInstall({ ...fields, read: async (_at, count) => Buffer.alloc(count, 0xff) }), /Quick flash requires an existing Sugarat launcher/);
});
test('slot covers use the launcher SDGCOVER record', () => {
  const rgba = new Uint8Array(132 * 132 * 4).fill(255), cover = encodeSlotCoverPixels(rgba, 'TEST_PLAY');
  assert.equal(cover.length, slotCoverBytes); assert.equal(cover.subarray(0, 8).toString(), 'SDGCOVER');
  assert.deepEqual([cover[8], cover[9], cover.readUInt16LE(10), cover.readUInt32LE(16)], [1, 1, 132, 132 * 132 * 3]);
  assert.equal(cover.subarray(24, 33).toString(), 'TEST_PLAY'); assert.equal(cover.readUInt16BE(64), 0xffff);
  assert.throws(() => encodeSlotCoverPixels(rgba, 'X'.repeat(40)), /too long/);
});

test('launcher 1.x slot records carry the catalog identity, JPEG and CRC', () => {
  const jpeg = Buffer.from('ffd8ffd9', 'hex');
  const title = '中'.repeat(22), category = { name: '音'.repeat(8) };
  const record = encodeSlotPlayRecord(jpeg, 'TEST_PLAY', { id: 63, title, category });
  const metaEnd = 24 + record.readUInt32LE(8), coverEnd = metaEnd + record.readUInt32LE(12);
  assert.equal(record.length, slotCoverBytes);
  assert.equal(record.subarray(0, 8).toString(), 'SGAPP001');
  assert.deepEqual(JSON.parse(record.subarray(24, metaEnd)), {
    project: 'TEST_PLAY', playId: 63, title: '中'.repeat(21), category: '音'.repeat(7),
  });
  assert.deepEqual(record.subarray(metaEnd, coverEnd), jpeg);
  assert.equal(record.readUInt32LE(16), crc32(record.subarray(24, coverEnd)));
  assert.ok(record.subarray(coverEnd).every(byte => byte === 0xff));
});

test('multi-app installs use the launcher version that will boot', async () => {
  const fields = reviewedFixture();
  const versions = [];
  const slotCover = async version => {
    versions.push(version);
    return loadSlotCover('', fields.identity.project, { play: fields.detail, launcherVersion: version, signal: new AbortController().signal });
  };
  for (const [read, format] of [
    [launcherDevice('1.1.19'), 'SGAPP001'],
    [launcherDevice('2.0.0'), 'ffffffffffffffff'],
    [launcherDevice('1.0.9'), 'SGAPP001'],
    [async (_at, count) => Buffer.alloc(count, 0xff), 'SGAPP001'],
  ]) {
    const plan = await multi({ ...fields, read, slotCover });
    const header = plan.images.find(file => file.name === 'application-cover.bin').data.subarray(0, 8);
    assert.equal(header.toString(format.startsWith('SG') ? 'ascii' : 'hex'), format);
  }
  assert.deepEqual(versions, ['1.1.19', '2.0.0', '1.1.2', '1.1.2']);
});

test('a failed cover request leaves a multi-app installation ready with the default cover', async t => {
  const { bytes, detail, identity } = reviewedFixture();
  const url = 'https://example.test/cover.jpg';
  const error = new TypeError('Failed to fetch');
  const fetchCover = t.mock.method(globalThis, 'fetch', async () => { throw error; });
  const failures = [], controller = new AbortController();
  const options = { play: detail, signal: controller.signal, onUnavailable: failure => failures.push(failure) };
  const plan = await multi({ bytes, detail, identity, read: launcherDevice('1.1.2'),
    slotCover: launcherVersion => loadSlotCover(url, identity.project, { ...options, launcherVersion }) });
  assert.deepEqual(plan.images.find(file => file.name === 'application.bin').data, bytes);
  assert.deepEqual(plan.images.find(file => file.name === 'application-cover.bin').data, encodeSlotPlayRecord(Buffer.alloc(0), identity.project, detail));
  assert.deepEqual(failures, [error]);
  assert.equal(fetchCover.mock.calls[0].arguments[1].cache, 'no-store');

  const cancelled = new DOMException('Installation cancelled', 'AbortError');
  fetchCover.mock.mockImplementationOnce(async () => { controller.abort(cancelled); throw cancelled; });
  await assert.rejects(() => loadSlotCover(url, identity.project, options), cancelled);
  assert.deepEqual(failures, [error]);
});

test('a blocked public cover request retries through the same-origin endpoint', async t => {
  const url = 'https://draft-user.s3.us-east-2.amazonaws.com/bot/products/covers/fixture.jpg';
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (address, options) => {
    requests.push([address, options.mode, options.credentials]);
    if (address === url) throw new TypeError('Failed to fetch');
    return new Response(null, { status: 502 });
  });
  const failures = [];
  const record = await loadSlotCover(url, 'TEST_PLAY', { launcherVersion: '1.1.19', play: fixture().detail,
    signal: new AbortController().signal, onUnavailable: e => failures.push(e.message) });
  assert.equal(record.subarray(0, 8).toString(), 'SGAPP001');
  assert.equal(record.readUInt32LE(12), 0);
  assert.deepEqual(requests, [[url, 'cors', 'omit'],
    ['/api/sugarat-community-cover?' + new URLSearchParams({ url }), 'same-origin', 'omit']]);
  assert.deepEqual(failures, ['HTTP 502']);
});

test('serial execution refuses changed devices/layouts and never commits a table after a bad app write', async () => {
  const app = Buffer.from([1, 2, 3, 4]), table = Buffer.from([7, 8]), observed = Buffer.from([9, 10]);
  const plan = { observed: [{ offset: 0x8000, data: observed }], images: [{ name: 'application.bin', offset: 0x310000, data: app }, { name: 'partition-table.bin', offset: 0x8000, data: table }] };
  let writes = [], changed = false, wrongDevice = false, corrupt = false;
  const loader = { chip: { readMac: async () => wrongDevice ? 'different' : 'badge' }, readFlash: async () => changed ? Buffer.from([0, 0]) : observed,
    writeFlash: async options => { assert.equal(options.eraseAll, false); assert.equal(options.flashSize, 'keep'); writes.push(options.fileArray[0]); },
    flashMd5sum: async (offset) => corrupt ? '0'.repeat(32) : md5hex(offset === 0x310000 ? app : table) };
  wrongDevice = true; await assert.rejects(() => executeInstallPlan({ loader, plan, mac: 'badge' }), /device changed/); assert.equal(writes.length, 0);
  wrongDevice = false; changed = true; await assert.rejects(() => executeInstallPlan({ loader, plan, mac: 'badge' }), /layout changed/); assert.equal(writes.length, 0);
  changed = false; corrupt = true; await assert.rejects(() => executeInstallPlan({ loader, plan, mac: 'badge' }), /verification failed/); assert.equal(writes.length, 1); assert.equal(writes[0].address, 0x310000);
  writes = []; corrupt = false; await executeInstallPlan({ loader, plan, mac: 'badge' }); assert.deepEqual(writes.map(x => x.address), [0x310000, 0x8000]);
});


test('only the exact reviewed radio release may reuse a different embedded firmware version', () => {
  const release = { id: 9, version: '0.1.1', product: { id: 1 }, hardwareRevision: { id: 1 },
    firmware: { sha256: 'ba14a3d58a817f8f5402f4f7f29c216b1acefebcd2e9ed4f1d04df5672124d30' } };
  assert.equal(expectedApplicationVersion(release), '0.1.0');
  for (const changed of [
    { ...release, id: 10 }, { ...release, version: '0.1.2' }, { ...release, product: { id: 2 } },
    { ...release, hardwareRevision: { id: 2 } }, { ...release, firmware: { sha256: '0'.repeat(64) } },
  ]) assert.equal(expectedApplicationVersion(changed), changed.version);
  const { bytes, detail } = fixture();
  assert.throws(() => validateApplication(bytes, { ...detail.publishedVersion, version: '0.1.1' }), /match/);
});

const rawProduct = () => ({ id: 2, name: 'Fixture play', product_key: 'fixture-play', description: 'Fixture', hardware_id: 17, hardware_name: 'Sugarat', user_id: 3, category_id: 1, category_name: 'Music', firmware_count: 1, download_count: 0, icon_url: null, extra_info: { play: {} } });
test('published cards offer direct poster sharing outside the detail button', () => {
  const title = 'Alarm "Plus" & more';
  const product = { ...rawProduct(), name: title, public_firmware_count: 1 };
  const html = renderCard(projectProduct(product));
  assert.match(html, /<\/button><button type="button" class="live-card-share" data-card-share=/u);
  assert.match(html, /aria-label="Share Alarm &quot;Plus&quot; &amp; more"/u);
  assert.doesNotMatch(renderCard(projectProduct({ ...product, public_firmware_count: 0 })), /data-card-share/u);
});

test('published official products expose only safe HTTPS game links', () => {
  const url = 'https://sugarat-open-water.vercel.app/';
  const card = (gameUrl, official = true, controller = 'sugarat_helm') => projectProduct({
    ...rawProduct(), is_official: official, extra_info: { play: { web_game: { url: gameUrl, controller } } },
  });
  assert.equal(card(url).webGameUrl, url);
  assert.equal(card(url, false).webGameUrl, null);
  assert.equal(card(url, true, '').webGameUrl, null);
  for (const invalid of ['http://sugarat-open-water.vercel.app/', 'javascript:alert(1)', 'https://user:secret@example.test/', 'invalid']) {
    assert.equal(card(invalid).webGameUrl, null);
  }
});

test('Particle Christmas exposes its approved game link as a community play', () => {
  const game = { url: 'https://instant-pulsar-muqal95.tmp.now/', controller: 'sugarat_particle_controller' };
  const product = { ...rawProduct(), id: 83, product_key: 'play-3294e952a0f3', is_official: false };
  const card = (record, web_game = game) => projectProduct({ ...record, extra_info: { play: { web_game } } });
  assert.equal(card(product).webGameUrl, game.url);
  assert.match(card(product).author.nickname, /^Creator /u);
  assert.equal(card({ ...product, id: 84 }).webGameUrl, null);
  assert.equal(card({ ...product, product_key: 'other-play' }).webGameUrl, null);
  assert.equal(card(product, { ...game, url: 'https://unapproved.example/' }).webGameUrl, null);
  assert.equal(card(product, { ...game, controller: 'other_controller' }).webGameUrl, null);
});

test('only approved public firmware exposes its submitted companion website', () => {
  const url = 'https://games.example/christmas';
  const row = { is_public: true, is_published: true, review_status: 'approved', extra_info: { companion_url: url } };
  assert.equal(approvedCompanionUrl(row), url);
  for (const changed of [{ is_public: false }, { is_published: false }, { review_status: 'pending' }, { review_status: 'rejected' },
    { extra_info: { companion_url: 'http://games.example/' } },
    { extra_info: { companion_url: 'https://account:secret@games.example/' } },
    { extra_info: { companion_url: 'https:games.example' } },
    { extra_info: { companion_url: 'javascript:alert(1)' } }]) {
    assert.equal(approvedCompanionUrl({ ...row, ...changed }), null);
  }
});

test('public play copy uses Sugarat hardware branding and preserves original source and credits', () => {
  const source = 'https://github.com/SDGOODS/SDGOODS-ESP32S3';
  const raw = { ...rawProduct(), hardware_name: 'SDGOODS', extra_info: { play: {
    content: `Connect both SDGoods devices. © 2026 SDGOODS. [Source](${source})`,
    requirements: 'Sugarat / SDGOODS ESP32-S3 badge with 32 MiB Flash',
    testing: 'Verified on an SDGOODS round badge',
    source_url: source,
  } } };
  const play = projectProduct(raw);
  assert.deepEqual(play.compatibleDevices, [{ id: 17, name: 'Sugarat' }]);
  assert.equal(play.content, `Connect both Sugarat devices. © 2026 SDGOODS. [Source](${source})`);
  assert.equal(play.requirements, 'Sugarat ESP32-S3 badge with 32 MiB Flash');
  assert.equal(play.testing, 'Verified on a Sugarat round badge');
  assert.equal(play.sourceUrl, source);
  assert.equal(play.raw.extra_info.play.testing, 'Verified on an SDGOODS round badge');
});
test('Playground shows play instructions and keeps the original attribution available for download', () => {
  for (const [id, heading] of [[32, 'Apache-2.0 license'], [41, 'License and notices']]) {
    const instructions = 'Play on a Sugarat badge.\n\n';
    const notice = `## ${heading}\n\n谷仓共创计划 · 谷仓 SDGOODS 开放平台基础工程\n`;
    const original = instructions + notice;
    const raw = { extra_info: { play: { content: original } } };
    const projected = instructions + notice.replaceAll('SDGOODS', 'Sugarat');
    assert.deepEqual(playAbout({ id, content: projected, raw }), { content: instructions.trimEnd(), notice });
    assert.deepEqual(playAbout({ id: 99, content: original }), { content: original, notice: '' });
  }
});
test('Playground source aliases preserve the repository tag, directory and fragment', () => {
  const url = 'https://github.com/suoyousheng-bot/sugarat-sdgoods/tree/v0.3.4/plays/pomodoro-alarm#readme';
  assert.equal(playSourcePath(url), '/sources/sugarat/tree/v0.3.4/plays/pomodoro-alarm#readme');
  assert.equal(playSourcePath('https://github.com/SDGOODS/SDGOODS-ESP32S3'), '/sources/upstream-platform');
  const other = 'https://github.com/suoyousheng-bot/sugarat-sdgoods-examples';
  assert.equal(playSourcePath(other), other);
});
const rawFirmware = (bytes) => ({ id: 6, product_id: 2, product_key: 'fixture-play', firmware_type: 'ota', version: '1.0.0', version_code: 10000, file_name: 'test.bin', file_size: bytes.length, file_md5: md5hex(bytes), extra_info: { sha256: sha(bytes) }, is_published: true, review_status: 'approved', is_official: false, can_manage: true });
const mockPlatform = (t, options = {}) => {
  const bytes = options.image || image(), row = rawFirmware(bytes), signed = 'https://draft-user.s3.us-east-2.amazonaws.com/community/private/firmware/test.bin?X-Amz-Signature=fixture';
  const calls = [], paths = [], product = { ...rawProduct(), public_firmware_count: 1,
    latest_firmware: { id: row.id, version: row.version, firmware_type: row.firmware_type, source: 'community', download_code: '000023' },
    ...options.product };
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push(url);
    if (String(url).startsWith('https:')) {
      assert.equal(url, signed); assert.equal(init.credentials, 'omit'); assert.equal(new Headers(init.headers).has('X-Token'), false);
      return new Response(options.bytes || bytes);
    }
    assert.equal(url, '/api/sugarat-community'); assert.equal(init.credentials, 'same-origin');
    const operation = JSON.parse(init.body), path = operation.path;
    paths.push(path);
    assert.equal(new Headers(init.headers).has('X-Token'), false);
    if (path.startsWith('/api/firmware/products')) return Response.json({ data: { items: [product], total: 1, page: 1, page_size: 20 } });
    if (path.startsWith('/api/firmware/list')) return Response.json({ data: { items: options.rows || [{ ...row, ...options.firmware }] } });
    if (path.endsWith('/download-url')) return Response.json({ data: { id: 6, file_name: row.file_name, file_size: row.file_size, file_md5: row.file_md5, download_url: options.storage || signed, ...options.grant } });
    throw new Error('Unexpected operation');
  });
  projectProduct(product);
  return { bytes, calls, paths, row, signed };
};
test('community reads use the website session and never expose the platform token', async t => {
  const { paths } = mockPlatform(t);
  const result = await list({ q: 'radio', pageSize: '20' }); assert.equal(result.items[0].title, 'Fixture play');
  assert.deepEqual(paths, ['/api/firmware/products?scope=all&page=1&page_size=20&keyword=radio']);
  assert.equal(result.items[0].raw.id, 2); assert.equal(result.items[0].heatScore, 0);
  await assert.rejects(() => list({ pageSize: '999' }), /page size/);
  assert.equal(endpoint({ action: 'options' }), '/api/product-categories/all');
});
test('launcher cards hide download codes and details select the newest application image, never a complete package', async t => {
  const base = { ...rawFirmware(image()), firmware_type: 'ota', is_public: true, download_code: '000039' };
  const rows = [
    { ...base, id: 8, version: '1.0.2', version_code: 10002, download_code: '100038' },
    { ...base, id: 5, firmware_type: 'factory', version: '0.9.0', version_code: 900 },
    base,
    { ...base, id: 7, firmware_type: 'full', version: '1.0.3', version_code: 10003 },
  ];
  const { paths } = mockPlatform(t, { rows, product: { product_key: 'sugarat_launcher', name: 'Sugarat_Launcher',
    public_firmware_count: rows.length, latest_firmware: { ...rows[0], source: 'official' } } });
  const page = await list();
  assert.deepEqual(page.items[0].latestVersion, { id: 8, version: '1.0.2' });
  assert.equal(page.items[0].downloadCode, null);
  const play = await loadDetail(2);
  assert.deepEqual(paths, ['/api/firmware/products?scope=all&page=1&page_size=20', '/api/firmware/list?product_id=2&page=1&page_size=100']);
  assert.deepEqual(play.releases.map(row => row.id), [8, 6]);
  assert.equal(play.publishedVersion.downloadCode, null);
  assert.equal(play.allVersions.length, rows.length); // Author management retains all platform records.
});
test('unlisted plays stay out of discovery but remain in the account list', async t => {
  mockPlatform(t, { product: { product_key: 'sugarat_launcher', name: 'Sugarat_Launcher', extra_info: { play: { listed: false } } } });
  const page = await list();
  assert.deepEqual(page.items, []); assert.equal(page.total, 0);
  assert.equal((await list({ scope: 'mine' })).items[0].listed, false);
});
test('the newest public community launcher is downloaded for multi-application installs', async t => {
  const bytes = image('SDGOODS_LAUNCHER', '1.1.2');
  const { paths } = mockPlatform(t, { image: bytes, product: { product_key: 'sugarat_launcher', name: 'Sugarat_Launcher' }, firmware: { is_public: true, is_official: true, version: '1.1.2' } });
  const launcher = await latestLauncher();
  assert.deepEqual(launcher.identity, { project: 'SDGOODS_LAUNCHER', version: '1.1.2' }); assert.equal(launcher.release.id, 6);
  assert.equal(paths[0], '/api/firmware/products?scope=all&page=1&page_size=100&keyword=sugarat_launcher');
  t.mock.restoreAll();
  mockPlatform(t, { product: { product_key: 'sugarat_launcher', name: 'Sugarat_Launcher' }, firmware: { is_public: true, is_official: true } });
  await assert.rejects(() => latestLauncher(), /not the Sugarat launcher/);
  t.mock.restoreAll();
  mockPlatform(t, { image: bytes, product: { product_key: 'sugarat_launcher', name: 'Sugarat_Launcher' }, firmware: { is_public: false } });
  await assert.rejects(() => latestLauncher(), /No public Sugarat launcher/);
});
test('ordinary application OTA releases keep their version, download code and application download', async t => {
  mockPlatform(t, { firmware: { is_public: true, download_code: '000023' } });
  const page = await list();
  assert.equal(page.items[0].versionCount, 1);
  assert.deepEqual(page.items[0].latestVersion, { id: 6, version: '1.0.0' });
  assert.equal(page.items[0].downloadCode, '000023');
  const play = await loadDetail(2);
  assert.equal(play.publishedVersion.firmwareType, 'ota');
  assert.equal((await getPackage(play)).length, image().length);
});
test('cards omit missing, malformed, and private summary codes without fetching versions', async t => {
  for (const [source, download_code, public_firmware_count] of [
    ['official', null, 1], ['community', 123456, 1], ['mine', '000023', 1], ['community', '000023', 0],
  ]) {
    const { paths } = mockPlatform(t, { product: { public_firmware_count,
      latest_firmware: { id: 6, version: '1.0.0', source, download_code } } });
    assert.equal((await list()).items[0].downloadCode, null);
    assert.deepEqual(paths, ['/api/firmware/products?scope=all&page=1&page_size=20']);
    t.mock.restoreAll();
  }
});
test('My plays retains the account’s version count without publishing a private code', async t => {
  const { paths } = mockPlatform(t, { product: { firmware_count: 3, public_firmware_count: 1,
    latest_firmware: { id: 6, version: '1.0.0', source: 'mine', download_code: '000023' } } });
  const { items: [play] } = await list({ scope: 'mine' });
  assert.equal(play.versionCount, 3);
  assert.equal(play.downloadCode, null);
  assert.deepEqual(paths, ['/api/firmware/products?scope=mine&page=1&page_size=20']);
});
test('selected bot versions are rechecked against the signed ticket and verified before use', async t => {
  const { bytes, calls } = mockPlatform(t);
  const play = await loadDetail(2), progress = [];
  assert.ok(same(await getPackage(play, undefined, count => progress.push(count)), bytes));
  assert.equal(progress.at(-1), bytes.length); assert.equal(calls.filter(c => c.startsWith('https:')).length, 1);
});
test('changed ticket, hostile storage, truncated and corrupt files never pass', async t => {
  for (const options of [{ grant: { file_md5: '0'.repeat(32) } }, { storage: 'https://evil.test/file.bin' }, { bytes: image().subarray(0, 200) }, { bytes: new Uint8Array(image().length) }]) {
    const { calls } = mockPlatform(t, options); const play = await loadDetail(2);
    await assert.rejects(() => getPackage(play), /does not match|Unrecognized|check/);
    if (options.grant || options.storage) assert.equal(calls.some(c => c.startsWith('https:')), false);
    t.mock.restoreAll();
  }
});
test('older releases without SHA-256 still require platform MD5 and full application integrity', async t => {
  const { bytes } = mockPlatform(t, { firmware: { extra_info: {} } });
  const play = await loadDetail(2); assert.equal(play.publishedVersion.firmware.sha256, null);
  assert.ok(same(await getPackage(play), bytes)); assert.equal(play.publishedVersion.firmware.sha256, sha(bytes));
});
test('signed storage URLs preserve signatures and reject foreign hosts or embedded credentials', () => {
  const signed = 'https://draft-user.s3.us-east-2.amazonaws.com/community/private/test.bin?X-Amz-Signature=fixture';
  assert.equal(firmwareDownloadUrl(signed), signed);
  assert.equal(firmwareDownloadUrl('https://bot.sugarat.ai/files/test.bin'), 'https://bot.sugarat.ai/files/test.bin');
  for (const url of ['https://evil.test/file', 'https://user:pass@bot.sugarat.ai/file', 'http://draft-user.s3.us-east-2.amazonaws.com/file', 'https://bot.sugarat.ai:444/file', 'https://bot.sugarat.ai.evil.test/file']) assert.throws(() => firmwareDownloadUrl(url), /Unrecognized/);
});

test('the platform R2 public domain is accepted exactly, while lookalikes remain rejected', () => {
  const url = 'https://pub-e9213ff7ca1945e29da8264df7d7b5df.r2.dev/bot/firmwares/official/test.bin';
  assert.equal(firmwareDownloadUrl(url), url);
  for (const wrong of [url.replace('https:', 'http:'), url.replace('.r2.dev', '.r2.dev.evil.test'), url.replace('pub-e9213ff7ca1945e29da8264df7d7b5df', 'pub-other-account')]) assert.throws(() => firmwareDownloadUrl(wrong), /Unrecognized/);
});
test('bot release versions may differ from embedded build versions only after bound digest and full image verification', async t => {
  const {bytes}=mockPlatform(t,{firmware:{version:'0.1.1'}});
  const play=await loadDetail(2); assert.equal(play.publishedVersion.version,'0.1.1');
  assert.ok(same(await getPackage(play),bytes)); assert.equal(play.publishedVersion.buildVersion,'1.0.0');
  assert.equal(expectedApplicationVersion(play.publishedVersion),'1.0.0');
});
test('actual signed R2 firmware URLs keep bucket, path and signature byte-for-byte without allowing other accounts', () => {
  const value='https://48badfe5cd1e197e14f288aa45ef8b04.r2.cloudflarestorage.com/fixture-bucket/bot/firmwares/app.bin?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Signature=fixture%2Bencoded';
  assert.equal(firmwareDownloadUrl(value),value);
  for(const bad of [value.replace('48badfe5cd1e197e14f288aa45ef8b04','other-account'),value.replace('https:','http:'),value.replace('.com/','.com.evil.test/')])assert.throws(()=>firmwareDownloadUrl(bad),/Unrecognized/);
});
