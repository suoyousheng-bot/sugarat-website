// Browser adaptation of desktop community-cover.ts encodeSlotCover: the launcher's `SDGCOVER` record at the end of each slot.
import { Buffer } from 'buffer';
import { crc32 } from './firmware-validation.js';
/** Bytes the launcher reserves after every installed application image for its cover. */
export const slotCoverBytes = 0xe000;
const side = 132, headerBytes = 64, projectBytes = headerBytes - 24, maxImageBytes = 4 * 1024 * 1024;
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
/** Center-crop an encoded image to a square, mask it to the launcher's disc (r = 64 at the center) and encode the reserve. */
export async function encodeSlotCover(image, project) {
  if (!image.length || image.length > maxImageBytes) throw new Error('Application cover is too large.');
  const bitmap = await createImageBitmap(new Blob([image]));
  try {
    const canvas = new OffscreenCanvas(side, side), context = canvas.getContext('2d', { willReadFrequently: true });
    const crop = Math.min(bitmap.width, bitmap.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, (bitmap.width - crop) / 2, (bitmap.height - crop) / 2, crop, crop, 0, 0, side, side);
    context.globalCompositeOperation = 'destination-in';
    context.beginPath(); context.arc(66, 66, 64, 0, Math.PI * 2); context.fill();
    return encodeSlotCoverPixels(context.getImageData(0, 0, side, side).data, project);
  } finally { bitmap.close(); }
}
