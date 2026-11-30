#!/usr/bin/env node
/**
 * 迁移后的静态审计：核对产物里每一条图片引用指向哪里、有没有残留的本地引用。
 *
 *   node scripts/cdn-audit.mjs
 *
 * 只读脚本，输出验收证据 JSON 到 docs/cdn-assets-audit.json。
 */
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig, walk, extractImageTokens, resolveReference } from './cdn-assets-lib.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUTPUT = join(ROOT, 'dist/vercel-public');
const config = await loadConfig(ROOT);
const manifest = JSON.parse(await readFile(join(ROOT, config.manifestPath), 'utf8'));

const cdnUrls = new Set(manifest.entries.map(entry => entry.cdnUrl));
const manifestPaths = new Set(manifest.entries.map(entry => entry.path));
const files = await walk(OUTPUT);

let cdnRefs = 0;
const unknownCdn = new Set();
const malformed = new Set();
const leftoverLocal = new Map();
const localRefsByFile = [];

for (const relative of files) {
  if (!/\.(?:html|js|mjs|css|json|xml)$/i.test(relative)) continue;
  if (relative === config.resolverFile) continue;
  const source = await readFile(join(OUTPUT, relative), 'utf8');
  // 直接出现的 CDN 链接
  for (const url of source.match(/https:\/\/dcts99982ui0s\.cloudfront\.net\/[^\s"'`)<>]+/g) || []) {
    cdnRefs++;
    if (!cdnUrls.has(url)) unknownCdn.add(url);
  }
  // 站点地址后面又拼了一段 CDN 绝对地址（补斜杠的写法没修干净）
  for (const url of source.match(/[^\s"'`)<>]*(?:\/https?:\/\/dcts99982ui0s\.cloudfront\.net\/[^\s"'`)<>]*)/g) || []) {
    malformed.add(url);
  }  // 仍然指向本地的图片
  for (const token of extractImageTokens(source)) {
    if (token.raw.includes('://')) continue;
    const resolved = resolveReference(token.path, relative);
    if (!resolved) continue;
    for (const candidate of [resolved.primary, resolved.fallback]) {
      if (!candidate) continue;
      if (manifestPaths.has(candidate)) {
        if (!leftoverLocal.has(candidate)) leftoverLocal.set(candidate, new Set());
        leftoverLocal.get(candidate).add(relative);
        localRefsByFile.push({ file: relative, path: candidate });
        break;
      }
    }
  }
}

// 产物里还存在的本地图片
const localImages = files.filter(path => config.imageExtensions.includes(path.slice(path.lastIndexOf('.')).toLowerCase()));

const report = {
  generatedAt: new Date().toISOString(),
  manifestEntries: manifest.entries.length,
  cdnReferencesInBuild: cdnRefs,
  cdnReferencesNotInManifest: [...unknownCdn],
  originPrefixedCdnUrls: [...malformed],
  malformedCdnUrls: [...unknownCdn].filter(url => /[?=&]/.test(url.split('/').pop() || '')),
  leftoverLocalReferences: [...leftoverLocal].map(([path, files]) => ({ path, files: [...files] })),
  localImagesStillInBuild: localImages.length,
  localImagesStillInBuildBytes: (await Promise.all(localImages.map(async path => (await stat(join(OUTPUT, path))).size))).reduce((a, b) => a + b, 0),
};
await mkdir(join(ROOT, 'docs'), { recursive: true });
await writeFile(join(ROOT, 'docs/cdn-assets-audit.json'), JSON.stringify(report, null, 2) + '\n');

console.log(`清单条目 ${report.manifestEntries}`);
console.log(`产物里 CDN 引用 ${report.cdnReferencesInBuild} 处，其中不在清单里的 ${report.cdnReferencesNotInManifest.length} 个`);
console.log(`  其中地址本身就不合法的（尾部混进了查询串碎片）：${report.malformedCdnUrls.length} 个`);
console.log(`  站点地址后又拼了 CDN 绝对地址的坏链接：${report.originPrefixedCdnUrls.length} 个`);
for (const url of report.originPrefixedCdnUrls.slice(0, 5)) console.log('   ', url);
console.log(`仍指向已迁移本地路径的残留引用 ${report.leftoverLocalReferences.length} 条`);
console.log(`产物里剩余本地图片 ${report.localImagesStillInBuild} 个（${(report.localImagesStillInBuildBytes / 1048576).toFixed(2)} MiB）`);
if (report.cdnReferencesNotInManifest.length) console.log('  未知 CDN 链接:', report.cdnReferencesNotInManifest.slice(0, 5));
for (const item of report.leftoverLocalReferences.slice(0, 10)) console.log('  残留:', item.path, '←', item.files.slice(0, 2).join(', '));
