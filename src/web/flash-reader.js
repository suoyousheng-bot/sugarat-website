import { md5 } from '@noble/hashes/legacy.js';
// esptool-js 0.7.1 readFlash asks the stub for 4 KiB packets with 1024 in flight,
// waits 100 s per packet and ignores the trailing MD5. Chrome was observed to lose
// part of such a packet, leaving the read stalled. This reader keeps each burst small,
// checks every packet length and the stub's digest, and retries a failed read.
const le32 = value => { const bytes = new Uint8Array(4); new DataView(bytes.buffer).setUint32(0, value >>> 0, true); return bytes; };
const same = (a, b) => a.length === b.length && a.every((byte, index) => byte === b[index]);
// Small inspection reads stay below Chrome's default 255-byte serial buffer; the
// full-chip backup trades smaller bursts for speed (about 8.5 s per MiB measured).
export const backupRead = { packetSize: 1024, inFlight: 2, segment: 0x40000 };
export class FlashReadError extends Error {}
export class DeviceLostError extends FlashReadError {}
const connected = transport => !transport.device || Boolean(transport.device.readable);
async function readOnce(loader, offset, size, { packetSize, inFlight, timeout, onBytes }) {
  const { transport } = loader;
  const args = new Uint8Array(16);
  [offset, size, packetSize, inFlight].forEach((value, index) => args.set(le32(value), index * 4));
  const data = new Uint8Array(size);
  let received = 0;
  try {
    await loader.checkCommand('read flash', loader.ESP_READ_FLASH, args);
    while (received < size) {
      const packet = await transport.read(timeout);
      const expected = Math.min(packetSize, size - received);
      if (!(packet instanceof Uint8Array) || packet.length !== expected) throw new FlashReadError(`Flash packet at 0x${(offset + received).toString(16)} had ${packet?.length ?? 0} of ${expected} bytes.`);
      data.set(packet, received); received += packet.length;
      await transport.write(le32(received));
      onBytes?.(received);
    }
    const digest = await transport.read(timeout);
    if (!(digest instanceof Uint8Array) || !same(digest, md5(data))) throw new FlashReadError(`Flash read at 0x${offset.toString(16)} failed its MD5 check.`);
    return data;
  } catch (error) {
    // Acknowledge the full length so the stub leaves its read loop, then discard
    // the packets and digest still in flight before the next command.
    if (connected(transport)) {
      try { await transport.write(le32(size)); } catch { /* reported by the caller */ }
      await transport.drainInput(150, 1500);
    }
    throw error;
  }
}
export async function readFlashVerified(loader, offset, size, { packetSize = 128, inFlight = 1, timeout = 3000, attempts = 3, segment = 0x10000, onProgress } = {}) {
  const result = new Uint8Array(size);
  for (let done = 0; done < size;) {
    const count = Math.min(segment, size - done);
    for (let attempt = 1; ; attempt++) {
      if (!connected(loader.transport)) throw new DeviceLostError('The badge disconnected while it was being read. Reconnect it and try again.');
      try {
        result.set(await readOnce(loader, offset + done, count, { packetSize, inFlight, timeout, onBytes: bytes => onProgress?.(done + bytes, size) }), done);
        break;
      } catch (error) {
        if (!connected(loader.transport)) throw new DeviceLostError('The badge disconnected while it was being read. Reconnect it and try again.');
        if (attempt >= attempts) throw new FlashReadError(`The badge did not return Flash data reliably after ${attempts} attempts. Reconnect the USB cable and try again. (${error.message})`);
      }
    }
    done += count;
  }
  return result;
}
