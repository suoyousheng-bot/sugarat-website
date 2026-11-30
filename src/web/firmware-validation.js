import { launcherProject } from './firmware-kind.js';
import { Buffer } from 'buffer';
import { sha256 } from '@noble/hashes/sha2.js';
import { md5 } from '@noble/hashes/legacy.js';
export const hex = bytes => Buffer.from(bytes).toString('hex');
export const sha = bytes => hex(sha256(bytes));
export const md5hex = bytes => hex(md5(bytes));
export const same = (a, b) => a.length === b.length && a.every((value, at) => value === b[at]);
export function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) { crc ^= byte; for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0); }
  return (crc ^ 0xffffffff) >>> 0;
}
export function applicationIdentity(input) {
  const bytes = Buffer.from(input);
  if (bytes.length < 288 || bytes[0] !== 0xe9 || bytes.readUInt16LE(12) !== 9 || bytes.readUInt32LE(32) !== 0xabcd5432) throw new Error('Not a complete ESP32-S3 application image.');
  const text = at => bytes.subarray(at, at + 32).toString('utf8').replace(/\0.*$/su, '');
  const project = text(80), version = text(48);
  if (!/^[A-Za-z0-9_.-]{1,32}$/.test(project) || ['wifi', 'device', 'push', 'launcher'].includes(project.toLowerCase()) || !version) throw new Error('Invalid application identity.');
  return { project, version };
}
export function expectedApplicationVersion(release) {
  if (release.bot && typeof release.buildVersion === 'string') return release.buildVersion;
  // Published play 4 / release 9 explicitly reuses the reviewed Radio 0.1.0 build.
  // Confirmed against the downloaded bytes and ThinkReady Radio VALIDATION.md.
  if (!release.bot && release.id === 9 && release.version === '0.1.1' && release.product?.id === 1 && release.hardwareRevision?.id === 1
    && release.firmware.sha256 === 'ba14a3d58a817f8f5402f4f7f29c216b1acefebcd2e9ed4f1d04df5672124d30') return '0.1.0';
  return release.version;
}
export function validateApplication(input, release, { allowLauncher = false } = {}) {
  const bytes = Buffer.from(input), identity = applicationIdentity(bytes), file = release.firmware;
  const expectedVersion = expectedApplicationVersion(release);
  if (bytes.length !== file.sizeBytes || sha(bytes) !== file.sha256 || identity.version !== expectedVersion
    || !release.bot && expectedVersion !== release.version && identity.project !== 'sugarat_radio') throw new Error('Firmware does not match this published release.');
  const segments = bytes[1];
  if (segments < 1 || segments > 16 || bytes[23] !== 1) throw new Error('Invalid application segments.');
  let end = 24, checksum = 0xef;
  for (let i = 0; i < segments; i++) {
    if (end + 8 > bytes.length) throw new Error('Truncated application.');
    const start = end + 8; end = start + bytes.readUInt32LE(end + 4);
    if (end > bytes.length) throw new Error('Truncated application segment.');
    for (let at = start; at < end; at++) checksum ^= bytes[at];
  }
  end = Math.ceil((end + 1) / 16) * 16;
  if (end + 32 !== bytes.length || bytes[end - 1] !== checksum || !same(sha256(bytes.subarray(0, end)), bytes.subarray(end))) throw new Error('Application integrity check failed.');
  if (identity.project === launcherProject && !allowLauncher) {
    const error = new Error(`This file is the Sugarat launcher (v${identity.version}), not a community application. Install it from the Sugarat launcher listing. No firmware write was started.`);
    error.code = 'LAUNCHER_NOT_APPLICATION'; throw error;
  }
  return identity;
}
