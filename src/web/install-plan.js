// Browser adaptation of desktop community-published-install.ts; same ordered writes.
import { Buffer } from 'buffer';
import { applicationIdentity, sha, same } from './firmware-validation.js';
import { initialFlashTable, readFlashTable, isLauncherTable, allocateLauncherSlot, releaseLauncherSlots, journalGeneration, buildJournal } from './launcher-platform.js';
import { isLauncherPlay, launcherProject } from './firmware-kind.js';
import { slotCoverBytes } from './slot-cover.js';
import { isRadioDemo, radioFiles } from './radio-demo.js';
// Local radio demo builds have no platform review state; these exact builds were reviewed for the launcher.
export const multiHashes = new Set([
  'ccc48302d4127954f2524acac2e55fcbfef9edf6583a831429d2c5d5c7fc77a0',
  'd61d3f6723e3199be124b3796df5dfc59f8162b9876218641ebe924c9bd47cf9',
]);
// The Sugarat launcher bootloader (ESP-IDF 5.5.4, WARN startup logs, no image validation at boot), shared with the desktop installer.
export const platformFiles = [
  { name: 'sugarat-platform-bootloader.bin', bytes: 18992, sha256: '24164520031f8ed935f4966d31e1b0e2a5f4b387328b0d90257c505b77347f94' },
];
/** Platform releases install into the launcher once official or review-approved. */
export function multiCompatible(release) {
  return release.bot ? release.official === true || release.reviewStatus === 'approved' : multiHashes.has(release.firmware.sha256);
}
/** Launchers from 1.1.0 on update themselves from the community, so a multi-application install keeps them. */
export function updatesItself(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)/u.exec(version || '');
  if (!match) return false;
  const major = Number(match[1]), minor = Number(match[2]);
  return major > 1 || major === 1 && minor >= 1;
}
/**
 * Materialize a plan from the actual device table and factory image. Multi mode keeps a launcher that updates itself,
 * replaces an older one in place, and writes the launcher layout with the newest community launcher on a device without one.
 * Launcher-only mode requires an existing launcher and writes only its factory application partition.
 * `latestLauncher()` resolves `{ bytes, identity, release }` and is called only when a launcher must be written;
 * `slotCover(launcherVersion)` resolves the cover reserve for the launcher that will boot after installation.
 */
export async function prepareInstall({ detail, bytes, identity, mode, read, asset, latestLauncher, slotCover }) {
  if (detail.publishedVersion.product.id !== 1 || detail.publishedVersion.hardwareRevision.id !== 1) throw new Error('Only the documented Sugarat V1 badge with 32 MiB Flash is supported.');
  const observed = [], images = [];
  const capture = async (offset, count) => { const data = Buffer.from(await read(offset, count)); if (data.length !== count) throw new Error('Incomplete device read.'); observed.push({ offset, data }); return data; };
  const liveBytes = await capture(0x8000, 4096), factory = await capture(0x10000, 512);
  let live = null, factoryIdentity = null;
  try { live = readFlashTable(liveBytes); } catch { /* Unknown table: multi mode writes the launcher layout. */ }
  try { factoryIdentity = applicationIdentity(factory); } catch { /* Not a recognized application. */ }
  const deviceLauncher = live !== null && isLauncherTable(live) && factoryIdentity?.project === launcherProject ? factoryIdentity.version : null;
  const add = (name, offset, data) => images.push({ name, offset, data: Buffer.from(data) });
  const bundled = async (name, offset) => {
    const file = [...platformFiles, ...radioFiles].find(row => row.name === name), data = await asset(name);
    if (!file || data.length !== file.bytes || sha(data) !== file.sha256) throw new Error('Platform firmware checksum failed.');
    add(name, offset, data);
  };
  const launcherRelease = isLauncherPlay(detail) ? { bytes, identity, release: detail.publishedVersion } : null;
  const installedApps = [];
  const result = (launcher, written, slot = {}) => ({ images, observed, mode, launcher, installedApps, replacing: launcher === 'install_required',
    project: identity.project, version: identity.version, deviceLauncher, launcherVersion: written?.identity.version ?? null, launcherRelease: written?.release ?? null,
    // Multi mode erases otadata, so the launcher, not the play, is the image that starts after the reset.
    startup: mode === 'multi' ? { project: launcherProject, version: written?.identity.version ?? deviceLauncher } : { project: identity.project, version: identity.version }, ...slot });
  if (mode === 'launcher-only') {
    if (!launcherRelease || deviceLauncher === null) throw new Error('Quick flash requires an existing Sugarat launcher. Use Full flash in the Getting Started guide to set up this badge.');
    const factoryRow = live.rows.find(row => row.type === 0 && row.subtype === 0);
    if (launcherRelease.bytes.length > factoryRow.size) throw new Error('The launcher exceeds its factory partition.');
    add('launcher.bin', factoryRow.offset, launcherRelease.bytes);
    return { ...result(launcherRelease.identity.version === deviceLauncher ? 'ready' : 'update_required', launcherRelease),
      startup: { project: launcherProject, version: launcherRelease.identity.version } };
  }
  if (mode === 'single') {
    if (launcherRelease) throw new Error('The launcher installs only in multiple-application mode.');
    if (bytes.length > 0xfe0000) throw new Error('Application exceeds single-mode capacity.');
    if (isRadioDemo(detail)) {
      if (sha(bytes) !== detail.publishedVersion.firmware.sha256) throw new Error('Radio application checksum failed.');
      await bundled('sugarat-radio-bootloader.bin', 0);
      const partition = radioFiles.find(file => file.offset === 0x8000), partitionBytes = Buffer.from(await asset(partition.name));
      if (partitionBytes.length !== partition.bytes || sha(partitionBytes) !== partition.sha256) throw new Error('Radio partition checksum failed.');
      const table = Buffer.concat([partitionBytes, Buffer.alloc(4096 - partitionBytes.length, 0xff)]);
      readFlashTable(table);
      add('single-nvs.bin', 0x9000, Buffer.alloc(0x7000, 0xff));
      add('single-backup.bin', 0xff0000, table);
      if (live?.rows.some(row => row.label === 'pt_guard' && row.offset === 0xf62000)) add('retired-journals.bin', 0xf62000, Buffer.alloc(0x4000, 0xff));
      add('application.bin', 0x10000, bytes);
      add(partition.name, 0x8000, table);
      await bundled('sugarat-radio-ota_data_initial.bin', 0xff1000);
      return { ...result('not_needed', null), replacing: true };
    }
    await bundled('sugarat-platform-bootloader.bin', 0);
    add('single-nvs.bin', 0x9000, Buffer.alloc(0x7000, 0xff));
    const table = initialFlashTable(false);
    add('single-backup.bin', 0xff0000, table.bytes);
    if (live?.rows.some(row => row.label === 'pt_guard' && row.offset === 0xf62000)) add('retired-journals.bin', 0xf62000, Buffer.alloc(0x4000, 0xff));
    add('application.bin', 0x10000, bytes);
    add('partition-table.bin', 0x8000, table.bytes);
    add('otadata.bin', 0xff1000, Buffer.alloc(8192, 0xff));
    return { ...result('not_needed', null), replacing: true };
  }
  if (mode !== 'multi') throw new Error('Unsupported installation mode.');
  if (!launcherRelease && !multiCompatible(detail.publishedVersion)) throw new Error('This published firmware has not been reviewed for multi-application installation. Choose single application.');
  const fetchLauncher = async () => {
    const launcher = await latestLauncher();
    if (launcher.identity.project !== launcherProject) throw new Error('The community launcher download is not the Sugarat launcher.');
    return launcher;
  };
  const addCover = async (offset, launcherVersion) => {
    const reserve = Buffer.from(await slotCover(launcherVersion));
    if (reserve.length !== slotCoverBytes) throw new Error('Application cover could not be prepared.');
    add('application-cover.bin', offset, reserve);
  };
  if (deviceLauncher === null) {
    // One write turns any other layout into the launcher layout; the previous startup firmware is replaced, not migrated.
    const launcher = launcherRelease ?? await fetchLauncher();
    let table = initialFlashTable(true), allocation = null;
    const factoryRow = table.rows.find(row => row.type === 0 && row.subtype === 0);
    if (launcher.bytes.length > factoryRow.size) throw new Error('The launcher exceeds its factory partition.');
    if (!launcherRelease) { allocation = allocateLauncherSlot(table, bytes.length); table = allocation.table; }
    await bundled('sugarat-platform-bootloader.bin', 0);
    // Settings stay when the old layout already kept NVS at 0x9000; the launcher erases NVS it cannot open.
    if (!live?.rows.some(row => row.type === 1 && row.subtype === 2 && row.offset === 0x9000)) add('blank-nvs.bin', 0x9000, Buffer.alloc(0x5000, 0xff));
    // Single mode keeps a table copy here; a stale copy must never restore the replaced layout.
    add('retired-backup.bin', 0xff0000, Buffer.alloc(0x1000, 0xff));
    add('launcher.bin', 0x10000, launcher.bytes);
    if (allocation) {
      add('application.bin', allocation.offset, bytes);
      await addCover(allocation.offset + allocation.size - slotCoverBytes, launcher.identity.version);
    }
    add('table-journal.bin', 0xf62000, Buffer.concat([buildJournal(table, 1), Buffer.alloc(8192, 0xff)]));
    add('otadata.bin', 0xe000, Buffer.alloc(8192, 0xff));
    add('partition-table.bin', 0x8000, table.bytes);
    return result('install_required', launcher, allocation ? { slot: allocation.slot, slotBytes: allocation.size, freeBytes: allocation.freeBytes } : {});
  }
  const replacedSlots = [];
  for (const row of live.rows.filter(row => row.type === 0 && row.subtype >= 0x10 && row.subtype < 0x20 && row.size)) {
    const header = await capture(row.offset, 512);
    try { const app = applicationIdentity(header); installedApps.push(`${app.project} · ${app.version}`); if (app.project === identity.project) replacedSlots.push(row.subtype - 0x10); }
    catch { installedApps.push(row.label); }
  }
  const launcher = launcherRelease ?? (updatesItself(deviceLauncher) ? null : await fetchLauncher());
  if (launcher) {
    const factoryRow = live.rows.find(row => row.type === 0 && row.subtype === 0);
    if (launcher.bytes.length > factoryRow.size) throw new Error('The launcher exceeds its factory partition.');
    add('launcher.bin', factoryRow.offset, launcher.bytes);
  }
  if (launcherRelease) {
    // Erased otadata starts the replaced launcher instead of the application it last opened.
    add('otadata.bin', 0xe000, Buffer.alloc(8192, 0xff));
    return result(launcherRelease.identity.version === deviceLauncher ? 'ready' : 'update_required', launcherRelease);
  }
  const allocation = allocateLauncherSlot(live, bytes.length);
  allocation.table = releaseLauncherSlots(allocation.table, replacedSlots);
  const guard = await capture(0xf62000, 0x4000), first = guard.subarray(0, 8192), second = guard.subarray(8192);
  const firstGeneration = journalGeneration(first), secondGeneration = journalGeneration(second);
  const useFirst = firstGeneration !== null && (secondGeneration === null || firstGeneration >= secondGeneration);
  const generation = useFirst ? firstGeneration : secondGeneration, predecessor = useFirst ? first : second;
  // A stale primary table must not allocate space from an uncommitted or recovered journal.
  if (generation === null || !same(predecessor.subarray(32, 4128), live.bytes)) throw new Error('Launcher journal does not match the live partition table.');
  add('application.bin', allocation.offset, bytes);
  await addCover(allocation.offset + allocation.size - slotCoverBytes, launcher?.identity.version ?? deviceLauncher);
  add('table-journal.bin', useFirst ? 0xf64000 : 0xf62000, buildJournal(allocation.table, generation + 1, predecessor));
  add('partition-table.bin', 0x8000, allocation.table.bytes);
  // Erased otadata selects the launcher factory image; installed applications are chosen from its home screen.
  add('otadata.bin', 0xe000, Buffer.alloc(8192, 0xff));
  return result(launcher ? 'update_required' : 'ready', launcher, { slot: allocation.slot, slotBytes: allocation.size, freeBytes: allocation.freeBytes });
}
