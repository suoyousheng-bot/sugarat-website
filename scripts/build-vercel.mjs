import { cp, mkdir, readFile, writeFile, copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRedesignIntegration, prepareRedesign } from './prepare-redesign.mjs';
import { optimizeAssets } from './optimize-vercel-assets.mjs';
import { applyCdnAssets } from './apply-cdn-assets.mjs';

await import('./build-hardware.mjs');
await import('./build-community.mjs');
const project = fileURLToPath(new URL('../', import.meta.url));
const base = join(project, 'public');
const output = join(project, 'dist/vercel-public');
const design = process.env.SUGARAT_REDESIGN_ZIP
  ? await prepareRedesign(process.env.SUGARAT_REDESIGN_ZIP, await mkdtemp(join(tmpdir(), 'sugarat-build-')))
  : join(project, 'redesign-input');
const designHtml = await readFile(join(design, 'index.html'), 'utf8');
if (!designHtml.includes('/redesign-preview.js')) throw new Error('Prepare the redesigned storefront before building.');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(base, output, { recursive: true });
await cp(design, output, { recursive: true });
await writeFile(join(output, 'index.html'), designHtml
  .replace(/\/heart-shop\.js\?v=3[45]/, '/heart-shop.js?v=36')
  .replace('</head>', '<link rel="stylesheet" href="/custom-studio/quote.css"><script type="module" src="/custom-studio/quote.mjs"></script></head>')
  .replace('</body>', `<button type="button" class="sa-support-chat" id="custom-order-launcher" aria-haspopup="dialog" aria-controls="custom-order-dialog">Custom Orders</button>
<dialog id="custom-order-dialog" aria-labelledby="custom-order-title">
  <div class="custom-order-header"><h2 id="custom-order-title">Custom Orders</h2><button type="button" data-custom-order-close aria-label="Close Custom Orders">×</button></div>
  <div data-custom-order-floating></div>
</dialog>
</body>`));
if (!process.env.SUGARAT_REDESIGN_ZIP) await buildRedesignIntegration(output);
await rm(join(output, 'downloads/desktop.json'), { force: true });
for (const path of ['sugar-offers.js', 'core-product.js', 'commerce.js', 'heart-shop.js', 'account.js', 'developers.css', 'support-chat.css', 'support-chat.js',
  'playground/getting-started.html', 'playground/firmware.html', 'playground/my-plays.html', 'playground/play-editor.html']) {
  await copyFile(join(base, path), join(output, path));
}
await cp(join(base, 'assets/developers'), join(output, 'assets/developers'), { recursive: true });
await writeFile(join(output, 'playground/community.html'), `<!doctype html><meta charset="utf-8"><title>Playground — Sugar At</title><script src="/redesign-play-link.js" defer></script><a href="/#/play">Open Playground</a>`);
await writeFile(join(output, 'redesign-play-link.js'), `const play = new URLSearchParams(location.search).get('play'); location.replace('/#/play' + (/^[1-9][0-9]*$/.test(play || '') ? '/' + play : ''));`);
await optimizeAssets(output);
// 可选：把公开图片换成 CDN 地址。SUGARAT_CDN_ASSETS=off 可整步跳过（回滚）。
const cdnOff = ['off', '0', 'false', 'no'].includes(String(process.env.SUGARAT_CDN_ASSETS || '').toLowerCase());
if (!cdnOff) await applyCdnAssets(project, output);
await import('./build-simulator.mjs');
console.log('Vercel ready: redesigned storefront in dist/vercel-public and api/index.mjs.');
