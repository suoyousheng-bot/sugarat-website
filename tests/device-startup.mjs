import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resetToApplication, restartAndObserve, startupEvidence, redactStartupLine, needsDownloadMode } from '../src/web/device-startup.js';
const identity = { project: 'sugarat_radio', version: '0.1.0' };
const encoder = new TextEncoder();
const transcript = 'I (808) app_init: Project name:     sugarat_radio\nI (816) app_init: App version:      0.1.0\nI (926) main_task: Calling app_main()\n';
function transport() {
  let buffer = new Uint8Array(), flushes = 0;
  return {
    // Accessing the underlying reader would compete with Transport.readLoop.
    get device() { throw new Error('Do not acquire a competing serial reader'); },
    peek: () => buffer,
    flushInput: () => { buffer = new Uint8Array(); flushes++; },
    enqueue: text => { const bytes = encoder.encode(text), next = new Uint8Array(buffer.length + bytes.length); next.set(buffer); next.set(bytes, buffer.length); buffer = next; },
    get flushes() { return flushes; },
  };
}

test('application reset actually asserts RTS then releases GPIO0 and reset', async () => {
  const actions = [], device = { setDTR: async value => actions.push(['dtr', value]), setRTS: async value => actions.push(['rts', value]) };
  await resetToApplication(device, async ms => actions.push(['wait', ms]));
  assert.deepEqual(actions, [['dtr', false], ['rts', true], ['wait', 200], ['rts', false], ['dtr', false], ['wait', 200]]);
});

test('a failed reset still attempts to release both control lines', async () => {
  const actions = [];
  const device = { setDTR: async value => actions.push(['dtr', value]), setRTS: async value => { actions.push(['rts', value]); if (value) throw new Error('USB reset failed'); } };
  await assert.rejects(() => resetToApplication(device), /USB reset failed/);
  assert.deepEqual(actions, [['dtr', false], ['rts', true], ['rts', false], ['dtr', false]]);
});

test('startup observation uses the existing transport buffer without a competing reader', async () => {
  const device = transport(), logs = [];
  const result = await restartAndObserve({ transport: device, identity, timeoutMs: 20, log: line => logs.push(line),
    reset: async () => {
      assert.ok(device.flushes > 0); assert.equal(device.peek().length, 0);
      device.enqueue(transcript.slice(0, 33)); device.enqueue(transcript.slice(33));
    } });
  assert.equal(result.started, true); assert.equal(result.resetSent, true);
  assert.equal(device.peek().length, 0);
  assert.match(logs.join(''), /sugarat_radio/);
});

test('silence, ROM output and wrong firmware identities never count as confirmed startup', async () => {
  for (const text of ['', 'ESP-ROM:esp32s3-20210327\n', transcript.replace('0.1.0', '9.9.9'), transcript.replace('sugarat_radio', 'other_app')]) {
    const device = transport();
    const result = await restartAndObserve({ transport: device, identity, timeoutMs: 3, reset: async () => { if (text) device.enqueue(text); } });
    assert.equal(result.started, false); assert.equal(result.failed, false); assert.equal(result.resetSent, true);
    assert.equal(device.peek().length, 0);
  }
});

test('boot errors are reported separately from successfully written bytes', async () => {
  const device = transport();
  const result = await restartAndObserve({ transport: device, identity, timeoutMs: 20,
    reset: async () => device.enqueue('E boot: No bootable app partitions in the partition table\n') });
  assert.equal(result.started, false); assert.equal(result.failed, true); assert.match(result.message, /No bootable/);
  assert.equal(device.peek().length, 0);
});

test('reset exceptions remain failures and stale buffered output cannot confirm a new boot', async () => {
  const device = transport(); device.enqueue(transcript);
  await assert.rejects(() => restartAndObserve({ transport: device, identity, reset: async () => { throw new Error('Disconnected'); } }), /Disconnected/);
  assert.equal(device.peek().length, 0);
  device.enqueue(transcript);
  const result = await restartAndObserve({ transport: device, identity, timeoutMs: 3, reset: async () => {} });
  assert.equal(result.started, false);
});

test('startup logs redact network secrets and match the observed physical startup record', async () => {
  assert.equal(redactStartupLine('password=private-value'), '[sensitive startup line redacted]');
  assert.equal(redactStartupLine('station https://example.test/?token=private-value'), '[sensitive startup line redacted]');
  assert.equal(redactStartupLine('source https://example.test/file'), 'source [URL redacted]');
  const actual = await readFile(new URL('../docs/validation/black-screen-passive-2026-11-13.log', import.meta.url), 'utf8');
  assert.equal(startupEvidence(actual, identity).started, true);
});
test('only esptool handshake failures ask for manual download mode', () => {
  for (const message of ['Failed to connect with the device', 'Wrong boot mode detected (0x2b).\n        This chip needs to be in download mode.', 'Download mode successfully detected, but getting no sync reply:\n           The serial TX path seems to be down.']) assert.equal(needsDownloadMode(message), true);
  for (const message of ['Failed to open serial port.', 'Device mismatch: this installer requires an ESP32-S3 with 32 MiB Flash.', 'Another Sugarat browser tab is using the installer.', '', undefined]) assert.equal(needsDownloadMode(message), false);
});
