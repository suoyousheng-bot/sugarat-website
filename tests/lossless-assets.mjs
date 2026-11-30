import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { smallerLosslessImage } from '../scripts/optimize-vercel-assets.mjs';

test('WebP recompression only replaces a smaller, pixel-equivalent image', async () => {
  const width = 300, height = 300;
  const pixels = Buffer.alloc(width * height * 3);
  for (let offset = 0; offset < pixels.length; offset++) pixels[offset] = (Math.floor(offset / (width * 3)) + offset) % 256;
  const source = await sharp(pixels, { raw: { width, height, channels: 3 } }).webp({ lossless: true, effort: 0 }).toBuffer();
  const optimized = await smallerLosslessImage(source, 'webp');
  assert.ok(optimized && optimized.length < source.length);
  assert.deepEqual(await sharp(optimized).raw().toBuffer(), await sharp(source).raw().toBuffer());
  assert.equal(await smallerLosslessImage(optimized, 'webp'), null);
  assert.equal(await smallerLosslessImage(optimized, 'png'), null);
});
