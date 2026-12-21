/**
 * 把 V1 固件模拟器原型装配进线上产物：/playground/simulator/。
 *
 * 源码仍是 prototypes/v1-simulator（本机预览直接跑它），这里只做三件事：
 * 复制运行时与静态文件、把 app.mjs 打成 app.js、注入官网导航。
 */
import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = join(root, 'prototypes/v1-simulator');
const outputRoot = process.argv[2] ? join(process.cwd(), process.argv[2]) : join(root, 'dist/vercel-public');
const output = join(outputRoot, 'playground/simulator');

const runtimeFiles = [
  'esp32sim.wasm', 'esp32s3_rev0_rom.elf', 'bootloader.bin', 'partitions.bin', 'otadata.bin',
  'worker.js', 'jit.mjs', 'experiments.mjs', 'pacing.mjs', 'nat-worker.mjs',
  'LICENSE', 'LICENSING.md', 'NOTICE', 'esp32sim.LICENSE',
];
const staticFiles = ['style.css', 'icons.svg', 'mic-worklet.js', 'phone-network.mjs', 'phone-portal.html'];
const staticDirectories = ['fonts', 'firmware'];

// 页面自身的 CSP 不允许内联样式，所以官网导航的补充样式单独成文件。
// 头部导航的字体、间距、悬停与当前页样式全部交给官网自己的样式表，
// 这里只保留模拟器自身布局与官网头部几何的衔接，避免两套头部规则互相覆盖。
const siteCss = `/* 模拟器布局与官网头部的衔接；头部导航样式不在这里覆盖 */
main { min-height: 0; height: calc(100dvh - var(--sugar-mast-h, 70px) - 2 * var(--sugar-mast-gap, 12px)); }
.device-view { width: min(73vw, calc(100dvh - 240px), 710px); }
.mast { padding-inline: calc(var(--sugar-frame, 12px) + clamp(16px, 2vw, 38px)); }
/* 官网 playground 页面由 edition.css 提供导航的 flex 布局，模拟器不加载那份样式，
   所以只在官网显示导航的断点内补上 display，间距与字号仍由官网样式决定。 */
@media (min-width: 1121px) {
  .pg-header nav { display: flex; }
}
.pg-return { gap: 7px; }
@media (max-width: 800px) {
  /* 手机上让页面自然滚动：固定高度会把工具栏那一行压缩，导致按钮压到分隔线。 */
  main { height: auto; min-height: calc(100dvh - var(--sugar-mast-h, 70px) - 2 * var(--sugar-mast-gap, 12px) - 61px); }
  .mast { padding-inline: calc(var(--sugar-frame, 12px) + clamp(9px, 2.4vw, 22px)); }
}
@media (max-width: 740px) {
  .device-view { width: min(100vw, calc(100dvh - 240px), 550px); }
}
`;

// 官网 playground 页面使用的同一批样式与脚本（含圆体字与控件规则），保证头部与官网一致。
const storefrontControls = await (async () => {
  const directory = join(outputRoot, 'assets/storefront');
  const names = await readdir(directory).catch(() => []);
  const name = names.find(item => /^storefront-controls\..*\.css$/.test(item));
  if (!name) throw new Error('缺少 assets/storefront/storefront-controls.*.css，请先运行 npm run build:vercel');
  return `/assets/storefront/${name}`;
})();

const siteHead = `<link rel="stylesheet" href="/brand-type.css?v=25">
<link rel="stylesheet" href="/heart-nav.css?v=31">
<link rel="stylesheet" href="/brand-chrome.css?v=28">
<link rel="stylesheet" href="/sugar-home.css?v=31">
<link rel="stylesheet" href="/sugar-letters.css?v=31">
<link rel="stylesheet" href="${storefrontControls}">
<link rel="stylesheet" href="./site.css">
<script defer src="/heart-nav.js?v=31"></script>
<script defer src="/sugar-letters.js?v=31"></script>`;

const siteHeader = `<header class="pg-header">
  <a href="/#/" class="pg-wordmark" aria-label="Sugar At home"><img src="/assets/sugarat-wordmark.svg" alt="sugarat" width="116" height="29"></a>
  <nav aria-label="Sugar At"><a href="/#/my-device">My Device</a><a href="/#/play" class="pg-active" aria-current="page">Play</a><a href="/#/shop">Shop</a><a href="/digital-corsage/">Digital Corsage</a><a href="/#/community">Community</a><a href="/#/about">About</a><a href="/#/collaborate">Collaborate</a></nav>
  <a class="pg-return" href="/#/play">Back to Play</a>
</header>`;

await mkdir(join(output, 'runtime'), { recursive: true });
for (const name of staticFiles) await cp(join(source, name), join(output, name));
for (const name of staticDirectories) await cp(join(source, name), join(output, name), { recursive: true });
for (const name of runtimeFiles) await cp(join(source, 'runtime', name), join(output, 'runtime', name));

const html = await readFile(join(source, 'index.html'), 'utf8');
for (const marker of ['<!--site-head-->', '<!--site-header-->']) {
  if (!html.includes(marker)) throw new Error(`模拟器 index.html 缺少注入标记 ${marker}`);
}
await writeFile(join(output, 'index.html'), html
  .replace('<!--site-head-->', siteHead)
  .replace('<!--site-header-->', siteHeader));
await writeFile(join(output, 'site.css'), siteCss);

await build({
  entryPoints: [join(source, 'app.mjs')],
  outfile: join(output, 'app.js'),
  bundle: true, format: 'esm', target: 'chrome113', legalComments: 'linked',
});
console.log('Firmware simulator prepared at /playground/simulator/.');
