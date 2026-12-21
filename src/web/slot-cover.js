// Browser adaptation of desktop community-cover.ts encodeSlotCover: the launcher's `SDGCOVER` record at the end of each slot.
import { Buffer } from 'buffer';
import { maxPlatformCoverBytes, publicPlatformCover } from '../shared/platform-storage.js';
import { crc32 } from './firmware-validation.js';
/** Bytes the launcher reserves after every installed application image for its cover. */
export const slotCoverBytes = 0xe000;
const side = 132, headerBytes = 64, projectBytes = headerBytes - 24;
/**
 * Encode the reserve from 132×132 unpremultiplied RGBA pixels: a 64-byte header (`SDGCOVER`, version 1, format 1, width,
 * height, pixel length, CRC-32 of the pixels, NUL-padded project name), an RGB565 plane high byte first, then an 8-bit alpha plane.
 */
export function encodeSlotCoverPixels(rgba, project) {
  const name = Buffer.from(project, 'ascii');
  if (name.length >= projectBytes) throw new Error('Cover project name is too long.');
  if (rgba.length !== side * side * 4) throw new Error('Cover pixels have the wrong size.');
  const pixels = Buffer.alloc(side * side * 3);
  for (let i = 0; i < side * side; i++) {
    const r = rgba[i * 4], g = rgba[i * 4 + 1], b = rgba[i * 4 + 2];
    pixels.writeUInt16BE((r >> 3) << 11 | (g >> 2) << 5 | b >> 3, i * 2);
    pixels[side * side * 2 + i] = rgba[i * 4 + 3];
  }
  const reserve = Buffer.alloc(slotCoverBytes, 0xff);
  reserve.fill(0, 0, headerBytes);
  reserve.write('SDGCOVER', 0, 'ascii');
  reserve[8] = 1; reserve[9] = 1;
  reserve.writeUInt16LE(side, 10); reserve.writeUInt16LE(side, 12);
  reserve.writeUInt32LE(pixels.length, 16); reserve.writeUInt32LE(crc32(pixels), 20);
  name.copy(reserve, 24);
  pixels.copy(reserve, headerBytes);
  return reserve;
}
/** An erased reserve: the launcher draws its own placeholder when a play has no cover. */
export const emptySlotCover = () => Buffer.alloc(slotCoverBytes, 0xff);

function launcherText(value, limit) {
  const bytes = Buffer.from(value);
  let end = Math.min(bytes.length, limit);
  while (end < bytes.length && (bytes[end] & 0xc0) === 0x80) end--;
  return bytes.subarray(0, end).toString('utf8');
}

// Launcher 1.x identifies catalog plays and reads their JPEG from an SGAPP001 record.
export function encodeSlotPlayRecord(jpeg, project, play) {
  const metadata = Buffer.from(JSON.stringify({ project, playId: play.id,
    title: launcherText(play.title, 63), category: launcherText(play.category.name, 23) }));
  if (jpeg.length > 48 * 1024 || metadata.length + jpeg.length + 24 > slotCoverBytes) throw new Error('Application cover is too large.');
  const reserve = emptySlotCover();
  reserve.write('SGAPP001', 0, 'ascii');
  reserve.writeUInt32LE(metadata.length, 8);
  reserve.writeUInt32LE(jpeg.length, 12);
  reserve.writeUInt32LE(0, 20);
  metadata.copy(reserve, 24);
  reserve.set(jpeg, 24 + metadata.length);
  reserve.writeUInt32LE(crc32(reserve.subarray(24, 24 + metadata.length + jpeg.length)), 16);
  return reserve;
}

async function downloadCover(url, signal) {
  const read = async (address, options) => {
    const response = await fetch(address, { signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
      credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', ...options });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (Number(response.headers.get('Content-Length')) > maxPlatformCoverBytes) throw new Error('Application cover is too large.');
    return new Uint8Array(await response.arrayBuffer());
  };
  try {
    return await read(url, { mode: 'cors', cache: 'no-store' });
  } catch (error) {
    signal.throwIfAborted();
    if (!URL.canParse(url) || !publicPlatformCover(new URL(url))) throw error;
    return read('/api/sugarat-community-cover?' + new URLSearchParams({ url }), { mode: 'same-origin' });
  }
}

export async function loadSlotCover(url, project, { signal, onUnavailable, launcherVersion, play }) {
  signal.throwIfAborted();
  const playRecord = /^1\.\d+\.\d+/u.test(launcherVersion ?? '') && Number.isInteger(play?.id) && play.id > 0 && play.id <= 0xffffffff;
  const withoutCover = () => playRecord ? encodeSlotPlayRecord(new Uint8Array(), project, play) : emptySlotCover();
  if (!url) return withoutCover();
  try {
    const bytes = await downloadCover(url, signal);
    const cover = playRecord ? encodeSlotPlayRecord(await encodeSlotJpeg(bytes), project, play) : await encodeSlotCover(bytes, project);
    signal.throwIfAborted();
    return cover;
  } catch (error) {
    signal.throwIfAborted();
    onUnavailable(error);
    return withoutCover();
  }
}

async function withCoverCanvas(image, size, draw) {
  if (!image.length || image.length > maxPlatformCoverBytes) throw new Error('Application cover is too large.');
  const bitmap = await createImageBitmap(new Blob([image]));
  try {
    const canvas = new OffscreenCanvas(size, size), context = canvas.getContext('2d', { willReadFrequently: true });
    const crop = Math.min(bitmap.width, bitmap.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, (bitmap.width - crop) / 2, (bitmap.height - crop) / 2, crop, crop, 0, 0, size, size);
    return await draw(canvas, context);
  } finally { bitmap.close(); }
}

function encodeSlotJpeg(image) {
  return withCoverCanvas(image, 112, async (canvas, context) => {
    context.globalCompositeOperation = 'destination-over';
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    const jpeg = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.88 });
    if (jpeg.type !== 'image/jpeg') throw new Error('The browser could not encode the application cover as JPEG.');
    return new Uint8Array(await jpeg.arrayBuffer());
  });
}

/** Center-crop an encoded image to a square, mask it to the launcher's disc (r = 64 at the center) and encode the reserve. */
export function encodeSlotCover(image, project) {
  return withCoverCanvas(image, side, (_canvas, context) => {
    context.globalCompositeOperation = 'destination-in';
    context.beginPath(); context.arc(66, 66, 64, 0, Math.PI * 2); context.fill();
    return encodeSlotCoverPixels(context.getImageData(0, 0, side, side).data, project);
  });
}
