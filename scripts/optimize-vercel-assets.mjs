import { readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { transform } from 'esbuild';
import sharp from 'sharp';

export function equivalentFonts(ttf, woff) {
  if (woff.toString('ascii', 0, 4) !== 'wOFF' || woff.readUInt32BE(4) !== ttf.readUInt32BE(0)) return false;
  const tables = new Map();
  for (let offset = 12; offset < 12 + 16 * ttf.readUInt16BE(4); offset += 16) {
    const start = ttf.readUInt32BE(offset + 8);
    tables.set(ttf.toString('ascii', offset, offset + 4), ttf.subarray(start, start + ttf.readUInt32BE(offset + 12)));
  }
  for (let offset = 44; offset < 44 + 20 * woff.readUInt16BE(12); offset += 20) {
    const name = woff.toString('ascii', offset, offset + 4);
    const start = woff.readUInt32BE(offset + 4);
    const size = woff.readUInt32BE(offset + 8);
    const bytes = woff.subarray(start, start + size);
    if (!tables.get(name)?.equals(size === woff.readUInt32BE(offset + 12) ? bytes : inflateSync(bytes))) return false;
    tables.delete(name);
  }
  return tables.size === 0;
}

export async function smallerLosslessImage(source, format) {
  const image = sharp(source, { animated: true });
  const metadata = await image.metadata();
  if (metadata.format !== format || (metadata.pages || 1) !== 1) return null;
  const encoder = ['icc', 'exif', 'xmp', 'iptc'].some(key => metadata[key]) ? image.keepMetadata() : image;
  const optimized = await (format === 'webp'
    ? encoder.webp({ lossless: true, effort: 6 })
    : encoder.png({ compressionLevel: 9, adaptiveFiltering: true })).toBuffer();
  if (optimized.length >= source.length) return null;
  const after = await sharp(optimized).metadata();
  if (['width', 'height', 'hasAlpha', 'orientation', 'depth', 'space'].some(key => metadata[key] !== after[key]) ||
      ['icc', 'exif', 'xmp', 'iptc'].some(key => metadata[key] && (!after[key] || !metadata[key].equals(after[key])))) return null;
  const [beforePixels, afterPixels] = await Promise.all(
    [source, optimized].map(bytes => sharp(bytes).raw({ depth: metadata.depth }).toBuffer()),
  );
  return beforePixels.equals(afterPixels) ? optimized : null;
}

export async function optimizeAssets(root) {
  const files = [];
  for (const path of await readdir(root, { recursive: true })) {
    if ((await stat(join(root, path))).isFile()) files.push(path);
  }
  const prune = ['heart-play.js', 'rounded-type-data.js', 'assets/rounded-type/'];
  const text = new Map();
  for (const path of files.filter(path => /\.(?:html|js|mjs|css|svg|json|xml)$/i.test(path))) {
    if (!prune.some(candidate => path === candidate || (candidate.endsWith('/') && path.startsWith(candidate)))) {
      text.set(path, await readFile(join(root, path), 'utf8'));
    }
  }
  const sources = [...text.values()];
  let saved = 0;
  for (const candidate of prune) {
    if (sources.some(source => source.includes(candidate) || (candidate.endsWith('/') && source.includes('rounded-type-data.js')))) continue;
    if (candidate !== 'heart-play.js' && sources.some(source => /SugarRoundedArtwork|rounded-type-data\.js|assets\/rounded-type\//.test(source))) continue;
    for (const path of files.filter(path => path === candidate || (candidate.endsWith('/') && path.startsWith(candidate)))) {
      saved += (await stat(join(root, path))).size;
      await rm(join(root, path));
    }
  }

  for (const name of ['nunito', 'fredoka']) {
    const oldPath = 'assets/fonts/' + name + '.ttf';
    const newPath = 'assets/sugar-type/' + name + '.woff';
    const original = await readFile(join(root, oldPath));
    const replacement = await readFile(join(root, newPath));
    if (!equivalentFonts(original, replacement)) throw new Error('Cannot replace font with non-equivalent WOFF: ' + name);
    for (const [path, source] of text) {
      if (!source.includes(oldPath)) continue;
      const updated = source.replaceAll(oldPath, newPath)
        .replaceAll(name + ".woff') format('truetype')", name + ".woff') format('woff')")
        .replaceAll(name + '.woff" as="font" type="font/ttf"', name + '.woff" as="font" type="font/woff"');
      await writeFile(join(root, path), updated);
      text.set(path, updated);
    }
    if ([...text.values()].some(source => source.includes(name + '.ttf'))) continue;
    await rm(join(root, oldPath));
    saved += original.length;
  }

  const webp = { checked: 0, smaller: 0, saved: 0 };
  for (const path of files.filter(path => /\.(?:png|webp)$/i.test(path))) {
    const fullPath = join(root, path);
    const source = await readFile(fullPath);
    const isWebp = /\.webp$/i.test(path);
    if (isWebp) webp.checked++;
    const optimized = await smallerLosslessImage(source, isWebp ? 'webp' : 'png');
    if (!optimized) continue;
    await writeFile(fullPath, optimized);
    saved += source.length - optimized.length;
    if (isWebp) {
      webp.smaller++;
      webp.saved += source.length - optimized.length;
    }
  }
  console.log(`WebP lossless: ${webp.smaller}/${webp.checked} files reduced, ${webp.saved} bytes saved.`);
  const bundle = 'redesign-preview.js';
  const source = text.get(bundle);
  const { code } = await transform(source, { minify: true, target: 'es2022', legalComments: 'inline' });
  if (Buffer.byteLength(code) < Buffer.byteLength(source)) {
    await writeFile(join(root, bundle), code);
    saved += Buffer.byteLength(source) - Buffer.byteLength(code);
  }
  console.log('Asset optimization saved ' + (saved / 1048576).toFixed(2) + ' MiB.');
}
