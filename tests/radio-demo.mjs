import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Buffer } from 'buffer';
import { list, detail, getPackage, coverUrl, validateDetail } from '../src/web/community-client.js';
import { radioDemo, radioDemoId, radioFiles, radioBase } from '../src/web/radio-demo.js';
import { sha, validateApplication, same } from '../src/web/firmware-validation.js';
import { prepareInstall } from '../src/web/install-plan.js';
import { initialFlashTable, readFlashTable } from '../src/web/launcher-platform.js';
import { serialCompatibility } from '../src/web/browser-compatibility.js';
const envelope = data => Response.json({ code: 0, data });
const page = (items = [], total = items.length) => ({ items, total, page: 1, pageSize: 20, hasMore: false });
const realPlay = () => ({ ...structuredClone(radioDemo), id: 2, demo: undefined });
const asset = name => readFile(new URL('../public' + radioBase + name, import.meta.url));
const application = () => asset(radioDemo.publishedVersion.firmware.filename);

test('empty and unauthenticated community results never masquerade as a local demo', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ data: { items: [], total: 0, page: 1, page_size: 20 } }));
  const empty = await list(); assert.deepEqual(empty.items, []); assert.equal(empty.demo, undefined);
  t.mock.method(globalThis, 'fetch', async () => Response.json({ error: { code: 'AUTH_REQUIRED', message: 'Sign in required' } }, { status: 401 }));
  await assert.rejects(() => list(), /Sign in required/);
});

test('local demo details and BIN download work without the community backend', async t => {
  const bytes = await application(); let calls = 0;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls++; assert.equal(url, radioBase + radioDemo.publishedVersion.firmware.filename); assert.equal(init.credentials, 'omit');
    return new Response(bytes);
  });
  const play = await detail(radioDemoId);
  assert.equal(calls, 0);
  const downloaded = await getPackage(play); assert.ok(same(downloaded, bytes)); assert.equal(calls, 1);
  assert.deepEqual(validateApplication(downloaded, play.publishedVersion), { project: 'sugarat_radio', version: '0.1.0' });
  const altered = structuredClone(play); altered.publishedVersion.firmware.sha256 = '0'.repeat(64);
  await assert.rejects(() => getPackage(altered), /[Ii]nvalid community play/);
});

test('all packaged radio firmware files retain the source fingerprints', async () => {
  for (const file of radioFiles) {
    const bytes = await asset(file.name); assert.equal(bytes.length, file.bytes); assert.equal(sha(bytes), file.sha256);
  }
  const bytes = await application(); validateApplication(bytes, radioDemo.publishedVersion);
  assert.equal(bytes.includes(Buffer.from('SUGARAT_READY sugarat-radio 0.1.0')), true);
});

test('radio single-install plan uses the matching build files and inspects device layout', async () => {
  const bytes = await application(), identity = validateApplication(bytes, radioDemo.publishedVersion), reads = [];
  const plan = await prepareInstall({ detail: radioDemo, bytes, identity, mode: 'single', asset,
    read: async (offset, count) => { reads.push(offset); return offset === 0x8000 ? initialFlashTable(false).bytes : Buffer.alloc(count, 0xff); } });
  assert.deepEqual(reads, [0x8000, 0x10000]);
  assert.equal(plan.replacing, true); assert.equal(plan.project, 'sugarat_radio');
  assert.deepEqual(plan.images.map(file => file.offset), [0, 0x9000, 0xff0000, 0x10000, 0x8000, 0xff1000]);
  for (const original of radioFiles) {
    const file = plan.images.find(row => row.offset === original.offset);
    assert.equal(sha(file.data.subarray(0, original.bytes)), original.sha256);
  }
  const table = readFlashTable(plan.images.find(file => file.offset === 0x8000).data);
  assert.equal(table.rows.find(row => row.type === 0).label, 'factory');
  assert.equal(table.rows.find(row => row.type === 0).size, 0xfe0000);
  const args = { detail: radioDemo, bytes, identity, read: async (_offset, count) => Buffer.alloc(count, 0xff), asset };
  await assert.rejects(() => prepareInstall({ ...args, mode: 'multi' }), /not been reviewed/);
  await assert.rejects(() => prepareInstall({ ...args, mode: 'single', asset: async () => Buffer.alloc(20) }), /checksum/);
});

test('Safari and insecure pages explain why USB installation is unavailable', () => {
  const safari = serialCompatibility({ secureContext: true, serial: undefined, userAgent: 'Version/26.0 Safari/605.1.15' });
  assert.equal(safari.supported, false); assert.match(safari.title, /Safari/); assert.match(safari.message, /Chrome or Edge/);
  const chrome = serialCompatibility({ secureContext: true, serial: { requestPort() {} }, userAgent: 'Chrome/141.0 Safari/537.36' });
  assert.equal(chrome.supported, true);
  const insecure = serialCompatibility({ secureContext: false, serial: { requestPort() {} }, userAgent: '' });
  assert.equal(insecure.supported, false); assert.match(insecure.message, /HTTPS or localhost/);
  assert.equal(serialCompatibility({ secureContext: true, serial: {}, userAgent: 'Embedded' }).supported, false);
});
