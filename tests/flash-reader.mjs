import test from 'node:test';
import assert from 'node:assert/strict';
import { md5 } from '@noble/hashes/legacy.js';
import { readFlashVerified, FlashReadError, DeviceLostError } from '../src/web/flash-reader.js';
const flash = Uint8Array.from({ length: 1024 }, (_, i) => (i * 7) & 0xff);
// Fake stub: queues packets for each READ_FLASH; `faults` alters the n-th read.
function device(faults = {}) {
  const queue = [], acks = [], commands = [];
  const port = { readable: {} };
  let drained = 0;
  const transport = {
    device: port,
    async read() { if (!queue.length) throw new Error('No serial data received.'); return queue.shift(); },
    async write(bytes) { acks.push(new DataView(bytes.buffer).getUint32(0, true)); },
    async drainInput() { drained++; queue.length = 0; },
  };
  const loader = {
    transport, ESP_READ_FLASH: 0xd2,
    async checkCommand(_name, op, args) {
      const view = new DataView(args.buffer), [offset, size, packet] = [0, 4, 8].map(at => view.getUint32(at, true));
      const n = commands.push({ op, offset, size, packet }) - 1, fault = faults[n];
      if (fault === 'lost') { port.readable = null; throw new Error('The device has been lost.'); }
      const data = flash.slice(offset, offset + size);
      for (let at = 0; at < size; at += packet) queue.push(data.slice(at, at + packet));
      if (fault === 'truncate') queue[0] = queue[0].slice(0, -3);
      queue.push(fault === 'digest' ? new Uint8Array(16) : md5(data));
    },
  };
  return { loader, acks, commands, drained: () => drained };
}
test('verified read uses small packets, acknowledges each one and checks the digest', async () => {
  const { loader, acks, commands } = device();
  assert.deepEqual(await readFlashVerified(loader, 0x100, 300), flash.slice(0x100, 0x100 + 300));
  assert.deepEqual(commands.map(c => [c.op, c.offset, c.size, c.packet]), [[0xd2, 0x100, 300, 128]]);
  assert.deepEqual(acks, [128, 256, 300]);
});
test('a truncated packet or wrong digest is recovered and retried instead of stalling', async () => {
  for (const fault of ['truncate', 'digest']) {
    const { loader, acks, commands, drained } = device({ 0: fault });
    assert.deepEqual(await readFlashVerified(loader, 0, 512), flash.slice(0, 512));
    assert.equal(commands.length, 2); assert.equal(drained(), 1);
    assert.ok(acks.includes(512), 'the stub is released with a full-length acknowledgement');
  }
});
test('repeated failures stop with a clear error after the attempt limit', async () => {
  const { loader, commands } = device({ 0: 'truncate', 1: 'truncate', 2: 'truncate' });
  await assert.rejects(() => readFlashVerified(loader, 0, 512), error => error instanceof FlashReadError && /after 3 attempts/.test(error.message));
  assert.equal(commands.length, 3);
});
test('a disconnected badge fails at once without retries', async () => {
  const { loader, commands } = device({ 0: 'lost' });
  await assert.rejects(() => readFlashVerified(loader, 0, 512), DeviceLostError);
  assert.equal(commands.length, 1);
});
test('large reads are split into verified segments with overall progress', async () => {
  const { loader, commands } = device(), seen = [];
  assert.deepEqual(await readFlashVerified(loader, 0, 1024, { packetSize: 256, segment: 512, onProgress: (done, total) => seen.push([done, total]) }), flash);
  assert.deepEqual(commands.map(c => [c.offset, c.size]), [[0, 512], [512, 512]]);
  assert.deepEqual(seen.at(-1), [1024, 1024]);
});
