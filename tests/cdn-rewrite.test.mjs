import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { transform } from 'esbuild';
import { applyCdnAssets } from '../scripts/apply-cdn-assets.mjs';
import { sha256 } from '../scripts/cdn-assets-lib.mjs';
import { wrapDynamicPaths } from '../scripts/cdn-rewrite.mjs';
import { runInNewContext } from 'node:vm';

const G = '__sugaratCdn';
const wrap = source => wrapDynamicPaths(source, G).source;

test('the CDN-transformed shop initializes all six Twist images at runtime', async () => {
  const source = await readFile(new URL('../public/heart-shop.js', import.meta.url), 'utf8');
  const window = { BINEU_PRODUCTS: [] };
  runInNewContext(wrap(source), {
    window,
    __sugaratCdn: path => 'https://cdn.example/' + path.replace(/^\//, ''),
  });
  assert.equal(typeof window.HeartShop.render, 'function');
  const twist = window.BINEU_PRODUCTS.find(product => product.id === 'twist');
  assert.deepEqual(Array.from(twist.variants, variant => variant.image), [
    'berry-taro', 'mist-cocoa', 'cherry-milk', 'cobalt-cream', 'graphite-citron', 'grape-ice',
  ].map(file => `https://cdn.example/assets/twist/${file}.webp`));
});

test('CDN build keeps preview images local even when the upload manifest still lists them', async t => {
  const root = await mkdtemp(join(tmpdir(), 'sugarat-cdn-exclusions-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const output = join(root, 'public');
  await mkdir(join(root, 'scripts'));
  await mkdir(join(output, 'digital-corsage/bineu'), { recursive: true });
  await mkdir(join(output, 'assets'));
  const config = await readFile(new URL('../scripts/cdn-assets.config.json', import.meta.url));
  await writeFile(join(root, 'scripts/cdn-assets.config.json'), config);

  const paths = ['digital-corsage/bineu/camo.webp', 'assets/product-A01.jpg', 'assets/decorative.webp'];
  const image = Buffer.from('fixture image');
  const digest = await sha256(image);
  const entries = paths.map((path, index) => ({
    path, sha256: digest, cdnUrl: `https://dcts99982ui0s.cloudfront.net/images/fixture-${index}.webp`, bytes: image.length
  }));
  await writeFile(join(root, 'scripts/cdn-manifest.json'), JSON.stringify({ entries }));
  for (const path of paths) await writeFile(join(output, path), image);
  await writeFile(join(output, 'index.html'), paths.map(path => `<img src="/${path}">`).join('\n'));

  await applyCdnAssets(root, output);

  const page = await readFile(join(output, 'index.html'), 'utf8');
  for (const path of paths.slice(0, 2)) {
    assert.ok(page.includes(`src="/${path}"`));
    assert.deepEqual(await readFile(join(output, path)), image);
  }
  assert.ok(page.includes(entries[2].cdnUrl));
  await assert.rejects(readFile(join(output, paths[2])), { code: 'ENOENT' });
});

test('字符串字面量前缀 + 拼接', () => {
  const out = wrap(`let artwork = piece.id === 'P30' ? '/assets/cutouts/product-D04.webp' : '/assets/shop-cutouts/' + id + '.webp';`);
  assert.match(out, /__sugaratCdn\('\/assets\/shop-cutouts\/' \+ id \+ '\.webp'\)/);
});

test('字面量前缀 + 拼接的整段都要被包住', () => {
  const out = wrap("const u = '/assets/shop-cutouts/' + id + '.webp';");
  assert.match(out, /^const u = __sugaratCdn\('\/assets\/shop-cutouts\/' \+ id \+ '\.webp'\);$/);
});

test('前缀常量 + 拼接', () => {
  const source = [
    "const assets = 'assets/edition-stories/';",
    "function photo(file){ const path = file.includes('/') ? file : assets + file + '.webp'; return path; }",
  ].join('\n');
  const out = wrap(source);
  assert.match(out, /__sugaratCdn\(assets \+ file \+ '\.webp'\)/);
});

test('路径夹在 HTML 字面量中间也要能被包住', () => {
  const source = [
    'return `<figure class="fh-piece-photo fh-piece-${piece.tone}">',
    '<img src="/assets/edition-home/${piece.image}.webp" alt="${piece.alt}" width="490"></figure>`;',
  ].join('\n');
  const out = wrap(source);
  assert.match(out, /src="\$\{__sugaratCdn\('\/assets\/edition-home\/' \+ piece\.image \+ '\.webp'\)\}"/);
  assert.equal((out.match(/edition-home\//g) || []).length, 1, '路径只能出现一次');
  assert.ok(out.includes('class="fh-piece-photo fh-piece-${piece.tone}"'), '前面的 HTML 不能被动');
  assert.ok(out.includes('alt="${piece.alt}"'), '后面的属性不能被动');
});

test('模板里前缀与变量交替', () => {
  const source = [
    "const thumbnails = '/assets/home-thumbnails/';",
    'return `<img src="${thumbnails}plus-one-${frame}.webp" srcset="${thumbnails}plus-one-${frame}.webp 360w">`;',
  ].join('\n');
  const out = wrap(source);
  assert.match(out, /\$\{__sugaratCdn\(thumbnails \+ 'plus-one-' \+ frame \+ '\.webp'\)\}/);
  assert.equal((out.match(/plus-one-/g) || []).length, 2, 'src 与 srcset 各出现一次');
});

test('srcset 里两个片段各自独立', () => {
  const source = [
    "const thumbnails = '/assets/home-thumbnails/';",
    "const images = '/assets/heart-campaigns/';",
    'return `<img srcset="${thumbnails}${file} 500w, ${images}${file} 1086w" sizes="${sizes}">`;',
  ].join('\n');
  const out = wrap(source);
  assert.match(out, /\$\{__sugaratCdn\(thumbnails \+ file\)\}/);
  assert.match(out, /\$\{__sugaratCdn\(images \+ file\)\}/);
  assert.ok(out.includes(' 500w, '), 'srcset 的宽度描述必须保留');
  assert.ok(out.includes(' 1086w'));
});

test('HTML 属性里的插值不会被吃掉后面的引号', () => {
  const source = [
    "const assets = 'assets/edition-community/';",
    'return `<figure><img src="${assets}sugarat-ide.webp" width="1380" height="958" alt="Sugarat IDE"></figure>`;',
  ].join('\n');
  const out = wrap(source);
  assert.match(out, /\$\{__sugaratCdn\(assets \+ 'sugarat-ide\.webp'\)\}/);
  assert.ok(out.includes('width="1380"'), '后续属性必须原样保留');
  assert.equal((out.match(/sugarat-ide\.webp/g) || []).length, 1, '路径只能出现一次');
});

test('片段里的文字不能被复制两份', () => {
  const source = [
    "const assets = '/assets/';",
    'const frameSrc = (story, shot) => `${assets}heart-campaigns/${story.slug}-${shot[0]}.webp`;',
  ].join('\n');
  const out = wrap(source);
  assert.equal((out.match(/heart-campaigns\//g) || []).length, 1, 'heart-campaigns/ 只能出现一次');
  assert.equal((out.match(/\.webp/g) || []).length, 1, '.webp 只能出现一次');
  assert.match(out, /\$\{__sugaratCdn\(assets \+ 'heart-campaigns\/' \+ story\.slug \+ '-' \+ shot\[0\] \+ '\.webp'\)\}/);
});

test('模板字面量里的路径片段能安全改写', () => {
  const source = 'const x = `<img src="/assets/edition-home/${piece.image}.webp">`;';
  const out = wrap(source);
  assert.match(out, /\$\{__sugaratCdn\('\/assets\/edition-home\/' \+ piece\.image \+ '\.webp'\)\}/);
  assert.doesNotThrow(() => transform(out, { loader: 'js' }));
});

test('单引号 JS 字符串里的插值写法不保证安全，由构建的语法校验兜底', () => {
  // 这种写法在真实代码里不会出现（插值只在模板字面量里才有意义）。
  const source = "const x = '<img src=\"/assets/edition-home/${piece.image}.webp\">';";
  const out = wrap(source);
  assert.match(out, /__sugaratCdn\(/);
});

test('正则字面量里的引号不会干扰识别', () => {
  const source = [
    "const safe = value => String(value).replace(/[&<>\"']/g, c => ({'&':'&amp;'})[c]);",
    'const img = `<img src="/assets/edition-home/${piece.image}.webp">`;',
  ].join('\n');
  const out = wrap(source);
  assert.match(out, /\$\{__sugaratCdn\('\/assets\/edition-home\/' \+ piece\.image \+ '\.webp'\)\}/);
  assert.ok(out.includes("/[&<>\"']/g"), '正则字面量必须原样保留');
});

test('普通单词里的 assets/ 不应被误判', () => {
  const source = "const note = 'see the assets/ folder for details';";
  assert.equal(wrap(source), source);
});

test('静态路径不重复包裹', () => {
  const source = "const img = '<img src=\"/assets/edition-home/screen.webp\">';";
  assert.equal(wrap(source), source);
});

test('改写后的代码仍是合法 JavaScript', () => {
  const source = [
    "const assets = 'assets/edition-stories/';",
    "const thumbnails = '/assets/home-thumbnails/';",
    "const images = '/assets/heart-campaigns/';",
    "function photo(file){ return assets + file + '.webp'; }",
    'function card(file){ return `<img src="${thumbnails}${file}" srcset="${images}${file} 1086w">`; }',
    "const u = id => `/assets/print-room-17/${id}.webp`;",
  ].join('\n');
  const out = wrap(source);
  assert.doesNotThrow(() => transform(out, { loader: 'js' }));
});

test('未涉及的代码保持原样', () => {
  const source = "const x = 1;\nfunction f(){ return 'hello'; }\n";
  assert.equal(wrap(source), source);
});

test('带缓存串的路径必须整体吃掉，不能留下 =v=xxx 残片', async () => {
  const { extractImageTokens } = await import('../scripts/cdn-assets-lib.mjs');
  const tokens = extractImageTokens('const a = "assets/product-D06.jpg?v=sugarat14";');
  assert.equal(tokens.length, 1);
  assert.equal(tokens[0].raw, 'assets/product-D06.jpg?v=sugarat14');
});

test('给路径补前导斜杠的写法要能兼容 CDN 绝对地址', async () => {
  const { repairRootPrefixedPaths } = await import('../scripts/cdn-rewrite.mjs');
  const source = "const src = '/' + variant.image.replace(/^\\//, '');";
  const out = repairRootPrefixedPaths(source).source;
  assert.match(out, /test\(variant\.image\)/);
  assert.match(out, /: '\/' \+ variant\.image\.replace/);
  assert.doesNotThrow(() => transform(out, { loader: 'js' }));
});

test('带括号的表达式也能修复', async () => {
  const { repairRootPrefixedPaths } = await import('../scripts/cdn-rewrite.mjs');
  const source = "const src = '/' + (variant?.image || piece.image).replace(/^\\//, '');";
  const out = repairRootPrefixedPaths(source).source;
  assert.match(out, /test\(\(variant\?\.image \|\| piece\.image\)\)/);
  assert.doesNotThrow(() => transform(out, { loader: 'js' }));
});
