#!/usr/bin/env node
/**
 * 构建收尾步骤：把部署产物里的本地图片引用换成 CDN 地址，并剔除已外置的本地副本。
 *
 * 由 scripts/build-vercel.mjs 在 optimizeAssets 之后调用。
 * 映射来自 scripts/cdn-manifest.json（提交进仓库，公开信息，不含任何凭据）。
 *
 * 关闭 CDN 替换（回滚）：
 *   SUGARAT_CDN_ASSETS=off npm run build:vercel
 * 这样产物与未迁移前完全一致，仓库原图也一直保留。
 */
import { readFile, writeFile, rm, stat, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';
import { loadConfig, walk, resolveReference, sha256, IMAGE_TOKEN_PATTERN, ABSOLUTE_IMAGE_PATTERN, findUnresolvedLocalRefs, exclusionReason } from './cdn-assets-lib.mjs';
import { wrapDynamicPaths, repairRootPrefixedPaths } from './cdn-rewrite.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const TEXT_RE = /\.(?:html|js|mjs|css|json|xml)$/i;

export async function applyCdnAssets(root = ROOT, outputRoot = join(root, 'dist/vercel-public')) {
  const config = await loadConfig(root);
  const manifestPath = join(root, config.manifestPath);
  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  } catch {
    console.log('· 没有 CDN 清单，跳过外置步骤（保留全部本地资源）。');
    return null;
  }

  const resolverName = config.resolverGlobal;
  const resolverFile = config.resolverFile;

  // ── 1. 校验清单里的本地文件字节没变（构建产物必须与上传时一致） ──────────
  const usable = new Map();
  const mismatched = [];
  for (const entry of manifest.entries) {
    if (exclusionReason(config, entry.path)) continue;
    const full = join(outputRoot, entry.path);
    try {
      const bytes = await readFile(full);
      const digest = await sha256(bytes);
      if (digest !== entry.sha256) { mismatched.push(entry.path); continue; }
      usable.set(entry.path, entry);
    } catch { mismatched.push(entry.path); }
  }
  if (mismatched.length) {
    console.log(`· 清单里有 ${mismatched.length} 个文件与本次构建不一致，这些保持本地引用（不外置）。`);
  }

  // ── 2. 生成运行时解析器 ───────────────────────────────────────────────
  // 收录全部已外置的本地路径：动态拼接出来的路径即使分组判断漏了，
  // 也能在运行时查到 CDN 地址；查不到才回落到原路径。
  const resolverEntries = [...usable.keys()]
    .sort()
    .map(path => `  ${JSON.stringify(path)}: ${JSON.stringify(usable.get(path).cdnUrl)},`);
  const resolverSource = [
    '// 自动生成：把动态拼出来的本地图片路径换成 CDN 地址。',
    '// 查不到就原样返回，行为与未迁移时一致。',
    `function ${resolverName}(path) {`,
    '  if (typeof path !== "string") return path;',
    '  var map = ' + resolverName + '.map;',
    '  return map[path] || map[path.replace(/^\\/+/, "")] || path;',
    '}',
    `${resolverName}.map = {`,
    ...resolverEntries,
    '};',
    'if (typeof window !== "undefined") window.' + resolverName + ' = ' + resolverName + ';',
    '',
  ].join('\n');
  await writeFile(join(outputRoot, resolverFile), resolverSource);

  // ── 3. 改写文本文件里的字面量引用 + 包住动态拼接 ───────────────────────
  const files = await walk(outputRoot);
  const textFiles = files.filter(path => TEXT_RE.test(path) && path !== resolverFile);
  const rewritten = [];
  let literalHits = 0;
  let absoluteHits = 0;
  let dynamicHits = 0;
  let rootPrefixRepairs = 0;

  for (const relative of textFiles) {
    const full = join(outputRoot, relative);
    const original = await readFile(full, 'utf8');
    let source = original;

    // 3a. 字面量图片路径 → CDN（查询串一并吃掉，避免留下 `=v=xxx` 残片）
    const pattern = new RegExp(IMAGE_TOKEN_PATTERN.source, IMAGE_TOKEN_PATTERN.flags);
    let match;
    const replacements = [];
    while ((match = pattern.exec(source))) {
      const raw = match[0];
      if (!raw || raw.includes('://') || raw.startsWith('data:')) continue;
      const withoutQuery = raw.split('?')[0];
      if (!withoutQuery) continue;
      const resolved = resolveReference(withoutQuery, relative);
      if (!resolved) continue;
      const hit = [resolved.primary, resolved.fallback].find(candidate => usable.has(candidate));
      if (!hit) continue;
      replacements.push({ start: match.index, length: raw.length, text: usable.get(hit).cdnUrl });
    }
    if (replacements.length) {
      let result = '';
      let cursor = 0;
      for (const info of replacements.sort((a, b) => a.start - b.start)) {
        result += source.slice(cursor, info.start) + info.text;
        cursor = info.start + info.length;
      }
      result += source.slice(cursor);
      source = result;
      literalHits += replacements.length;
    }

    // 3a-2. 旧域名下的绝对图片地址 → CDN（og:image / twitter:image 这类分享图）
    const absolutePattern = new RegExp(ABSOLUTE_IMAGE_PATTERN.source, ABSOLUTE_IMAGE_PATTERN.flags);
    const absoluteReplacements = [];
    while ((match = absolutePattern.exec(source))) {
      const raw = match[0];
      const rawPath = raw.slice(raw.indexOf('/', raw.indexOf('://') + 3));
      const withoutQuery = rawPath.split('?')[0];
      const resolved = resolveReference(withoutQuery, relative);
      if (!resolved) continue;
      const hit = [resolved.primary, resolved.fallback].find(candidate => usable.has(candidate));
      if (!hit) continue;
      absoluteReplacements.push({ start: match.index, length: raw.length, text: usable.get(hit).cdnUrl });
    }
    if (absoluteReplacements.length) {
      let result = '';
      let cursor = 0;
      for (const info of absoluteReplacements.sort((a, b) => a.start - b.start)) {
        result += source.slice(cursor, info.start) + info.text;
        cursor = info.start + info.length;
      }
      result += source.slice(cursor);
      source = result;
      absoluteHits += absoluteReplacements.length;
    }

    // 3b. 动态拼接 → 解析器
    if (/\.(?:js|mjs)$/i.test(relative)) {
      const wrapped = wrapDynamicPaths(source, resolverName);
      if (wrapped.count) {
        source = wrapped.source;
        dynamicHits += wrapped.count;
      }
    }

    // 3c. 修复「给路径补前导斜杠」的写法，避免 CDN 绝对地址被拼坏
    if (/\.(?:js|mjs)$/i.test(relative)) {
      const repaired = repairRootPrefixedPaths(source);
      if (repaired.count) {
        source = repaired.source;
        rootPrefixRepairs += repaired.count;
      }
    }

    if (source !== original) {
      await writeFile(full, source);
      rewritten.push(relative);
    }
  }

  // ── 4. 校验改写后的 JS 语法（含生成的解析器） ───────────────────────────
  const broken = [];
  const jsToCheck = [...rewritten.filter(path => /\.(?:js|mjs)$/i.test(path)), resolverFile];
  for (const relative of jsToCheck) {
    const source = await readFile(join(outputRoot, relative), 'utf8');
    try {
      await transform(source, { loader: 'js', format: 'esm' });
    } catch (error) {
      try {
        await transform(source, { loader: 'js' });
      } catch {
        broken.push({ path: relative, error: error.message.split('\n')[0] });
      }
    }
  }
  if (broken.length) {
    console.error('✗ 改写后有 JS 语法错误，构建中止：');
    for (const item of broken) console.error(`   ${item.path}: ${item.error}`);
    throw new Error('CDN 外置改写破坏了 JavaScript 语法');
  }

  // ── 5. 给所有 HTML 注入解析器 ──────────────────────────────────────────
  let injected = 0;
  for (const relative of files.filter(path => path.endsWith('.html'))) {
    const full = join(outputRoot, relative);
    const source = await readFile(full, 'utf8');
    if (source.includes(`/${resolverFile}`)) continue;
    const tag = `<script src="/${resolverFile}"></script>`;
    const headMatch = source.match(/<head\b[^>]*>/i);
    const updated = headMatch
      ? source.slice(0, headMatch.index + headMatch[0].length) + tag + source.slice(headMatch.index + headMatch[0].length)
      : tag + source;
    await writeFile(full, updated);
    injected++;
  }

  // ── 6. 剔除本地副本（仍有本地引用的保留） ─────────────────────────────
  const residual = new Map();
  const texts = new Map();
  for (const relative of files.filter(path => TEXT_RE.test(path) && path !== resolverFile)) {
    texts.set(relative, await readFile(join(outputRoot, relative), 'utf8'));
  }

  // 6a. 闸门：本地副本马上要删掉了，任何漏改的引用都会变成 404
  const unresolved = await findUnresolvedLocalRefs(config, outputRoot, new Set(usable.keys()));
  if (unresolved.length) {
    console.error('✗ 仍有图片指向已外置的本地副本，这些引用会 404，构建中止：');
    for (const item of unresolved.slice(0, 20)) console.error(`   ${item.path}  ←  ${item.file}`);
    if (unresolved.length > 20) console.error(`   …共 ${unresolved.length} 处`);
    throw new Error('CDN 外置后仍有未改写的本地图片引用');
  }

  // 6b. 闸门：解析器调用不能紧跟在引号后面（那样只会变成字面文本，不会被求值）
  const markerInString = [];
  for (const [file, source] of texts) {
    const pattern = /['"`]\s*__sugaratCdn\(/g;
    let hit;
    while ((hit = pattern.exec(source))) markerInString.push({ file, at: hit.index });
  }
  if (markerInString.length) {
    console.error('✗ 解析器调用被写进了引号里，会变成字面文本，构建中止：');
    for (const item of markerInString.slice(0, 10)) console.error(`   ${item.file} @ ${item.at}`);
    throw new Error('CDN 解析器调用落在了字符串字面量里');
  }

  const deleted = [];
  const kept = [];
  for (const [path, entry] of usable) {
    let stillReferenced = false;
    for (const [file, source] of texts) {
      if (source.includes(path) || source.includes('/' + path)) { stillReferenced = true; residual.set(path, file); break; }
    }
    if (stillReferenced) { kept.push({ path, reason: `仍有本地引用：${residual.get(path)}` }); continue; }
    await rm(join(outputRoot, path), { force: true });
    deleted.push({ path, bytes: entry.bytes });
  }

  const report = {
    generatedAt: new Date().toISOString(),
    manifest: config.manifestPath,
    usable: usable.size,
    mismatched,
    literalRewrites: literalHits,
    absoluteRewrites: absoluteHits,
    rootPrefixRepairs,
    dynamicWraps: dynamicHits,
    filesTouched: rewritten.length,
    htmlInjected: injected,
    deleted: deleted.length,
    deletedBytes: deleted.reduce((sum, item) => sum + item.bytes, 0),
    keptLocal: kept,
    residual,
  };
  await mkdir(join(root, 'docs'), { recursive: true });
  await writeFile(join(root, 'docs/cdn-assets-report.json'), JSON.stringify(report, null, 2) + '\n');

  console.log(`· CDN 外置：字面量改写 ${literalHits} 处，绝对地址改写 ${absoluteHits} 处，动态包裹 ${dynamicHits} 处，补斜杠修复 ${rootPrefixRepairs} 处，触及 ${rewritten.length} 个文件`);
  console.log(`· 解析器注入 ${injected} 个 HTML；剔除本地副本 ${deleted.length} 个（${(report.deletedBytes / 1048576).toFixed(2)} MiB）`);
  if (kept.length) console.log(`· 保留本地副本 ${kept.length} 个（仍有本地引用）`);
  if (mismatched.length) console.log(`· 清单与构建不一致、保持本地 ${mismatched.length} 个`);
  return report;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const off = ['off', '0', 'false', 'no'].includes(String(process.env.SUGARAT_CDN_ASSETS || '').toLowerCase());
  if (off) {
    console.log('· SUGARAT_CDN_ASSETS=off：跳过 CDN 外置，产物保持本地资源。');
  } else {
    await applyCdnAssets();
  }
}
