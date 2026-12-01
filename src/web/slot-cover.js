// Browser encoding of the Sugarat launcher records stored at the end of each application slot.
import { Buffer } from 'buffer';
import { crc32 } from './firmware-validation.js';
import { isRadioDemo } from './radio-demo.js';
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
function launcherText(text, maxBytes) {
  const bytes = Buffer.from(text);
  let end = Math.min(bytes.length, maxBytes);
  while (end < bytes.length && (bytes[end] & 0xc0) === 0x80) end--;
  return bytes.subarray(0, end).toString('utf8');
}

/** Encode the launcher 1.x SGAPP001 record with play metadata and an optional baseline JPEG. */
export function encodeSlotPlayRecord(jpeg, project, play) {
  if (!Number.isInteger(play.id) || play.id < 1 || play.id > 0xffffffff) throw new Error('Play ID does not fit in the launcher record.');
  if (jpeg.length > 48 * 1024) throw new Error('Cover JPEG exceeds the launcher limit.');
  const metadata = Buffer.from(JSON.stringify({ project, playId: play.id,
    title: launcherText(play.title, 63), category: launcherText(play.category.name, 23) }));
  const payload = Buffer.concat([metadata, jpeg]);
  const reserve = Buffer.alloc(slotCoverBytes, 0xff);
  reserve.write('SGAPP001', 0, 'ascii');
  reserve.writeUInt32LE(metadata.length, 8);
  reserve.writeUInt32LE(jpeg.length, 12);
  reserve.writeUInt32LE(crc32(payload), 16);
  reserve.writeUInt32LE(0, 20);
  payload.copy(reserve, 24);
  return reserve;
}

/** Encode the slot reserve for the launcher that will boot after installation. readCover returns source image bytes or null. */
export async function prepareSlotCover(readCover, project, play, launcherVersion) {
  const modern = Number(/^(\d+)\.\d+\.\d+/u.exec(launcherVersion)?.[1]) >= 2;
  // The local radio demo has no community play ID for a launcher 1.x record.
  if (!modern && isRadioDemo(play)) return Buffer.alloc(slotCoverBytes, 0xff);
  const image = await readCover();
  if (image === null) return modern ? Buffer.alloc(slotCoverBytes, 0xff) : encodeSlotPlayRecord(Buffer.alloc(0), project, play);
  if (!image.length || image.length > maxImageBytes) throw new Error('Application cover is too large.');
  const bitmap = await createImageBitmap(new Blob([image]));
  try {
    const edge = modern ? side : 112;
    const canvas = new OffscreenCanvas(edge, edge);
    const context = canvas.getContext('2d', modern ? { willReadFrequently: true } : { alpha: false });
    if (!context) throw new Error('Application cover could not be prepared.');
    if (!modern) {
      context.fillStyle = '#fff';
      context.fillRect(0, 0, edge, edge);
    }
    const crop = Math.min(bitmap.width, bitmap.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, (bitmap.width - crop) / 2, (bitmap.height - crop) / 2, crop, crop, 0, 0, edge, edge);
    if (!modern) {
      const jpeg = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.88 });
      if (jpeg.type !== 'image/jpeg') throw new Error('Application cover could not be encoded as JPEG.');
      return encodeSlotPlayRecord(new Uint8Array(await jpeg.arrayBuffer()), project, play);
    }
    context.globalCompositeOperation = 'destination-in';
    context.beginPath(); context.arc(66, 66, 64, 0, Math.PI * 2); context.fill();
    return encodeSlotCoverPixels(context.getImageData(0, 0, side, side).data, project);
  } finally { bitmap.close(); }
}
