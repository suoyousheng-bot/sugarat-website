// CDN 迁移的共用逻辑：配置、路径解析、引用抽取、排除判定。
// 只读模块，不修改任何文件。
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, posix } from 'node:path';

export const TEXT_EXTENSIONS = /\.(?:html|js|mjs|css|json|xml|svg)$/i;

export async function loadConfig(root) {
  const config = JSON.parse(await readFile(join(root, 'scripts/cdn-assets.config.json'), 'utf8'));
  config.root = root;
  return config;
}

export async function walk(dir, base = '') {
  const out = [];
  for (const name of await readdir(dir)) {
    const full = join(dir, name);
    const rel = base ? `${base}/${name}` : name;
    if ((await stat(full)).isDirectory()) out.push(...await walk(full, rel));
    else out.push(rel);
  }
  return out;
}

/** 归一化成正斜杠、无前导斜杠的站点根相对路径。 */
export function normalizePath(value) {
  return posix.normalize(value.replace(/^\/+/, '')).replace(/^\.\//, '');
}

/**
 * 把「文件里写出来的路径」解析成站点根相对路径。
 * 以 / 开头的是站点根绝对路径；否则先按文件所在目录解，再退回按站点根解。
 */
export function resolveReference(rawPath, fromFile) {
  const clean = rawPath.split('?')[0].split('#')[0];
  if (!clean || clean.includes('://') || clean.startsWith('data:')) return null;
  const fromDir = posix.dirname(fromFile);
  const rooted = normalizePath(clean);
  const viaDir = normalizePath(posix.join(fromDir, clean));
  if (clean.startsWith('/')) return { primary: rooted, fallback: viaDir };
  return { primary: viaDir, fallback: rooted };
}

/**
 * 图片路径字面量的匹配式。
 * 查询串允许带 `=`（站点里常见 `?v=sugarat14` 这类缓存串），必须整体吃掉，
 * 否则替换后会把 `=sugarat14` 留在 CDN 地址后面变成坏链接。
 */
export const IMAGE_TOKEN_PATTERN = /[^\s"'`()=<>]*?\.(?:webp|jpe?g|png|gif|avif)(?:\?[^\s"'`()<>]*)?/gi;

/**
 * 绝对地址里指向图片的部分（用于把旧域名下的绝对图片地址也换成 CDN）。
 */
export const ABSOLUTE_IMAGE_PATTERN = /https?:\/\/[^/\s"'`)<>]+\/[^\s"'`)<>]*?\.(?:webp|jpe?g|png|gif|avif)(?:\?[^\s"'`)<>]*)?/gi;

/**
 * 抽取文件里的图片路径字面量。
 * 返回 [{ raw, path }]，path 是去掉查询串后的路径。
 */
export function extractImageTokens(source) {
  const tokens = [];
  const pattern = new RegExp(IMAGE_TOKEN_PATTERN.source, IMAGE_TOKEN_PATTERN.flags);
  let match;
  while ((match = pattern.exec(source))) {
    const raw = match[0];
    if (!raw || raw.includes('://') || raw.startsWith('data:')) continue;
    const withoutQuery = raw.split('?')[0];
    if (!withoutQuery || withoutQuery === '.') continue;
    tokens.push({ raw, path: withoutQuery });
  }
  return tokens;
}

/** 判断一个站点根相对路径是否命中排除规则。 */
export function exclusionReason(config, relativePath) {
  for (const rule of config.exclude.files || []) {
    if (rule.path === relativePath) return rule.reason;
  }
  for (const rule of config.exclude.prefixes || []) {
    if (relativePath.startsWith(rule.prefix)) return rule.reason;
  }
  for (const rule of config.exclude.suffixes || []) {
    if (relativePath.endsWith(rule.suffix)) return rule.reason;
  }
  return null;
}

/** 动态组：某个路径属于哪个组。 */
export function dynamicGroupFor(config, relativePath) {
  for (const group of config.dynamicGroups || []) {
    if (group.includePrefix) {
      if (relativePath.startsWith(group.includePrefix)) return group;
      continue;
    }
    if (!relativePath.startsWith(group.dir + '/')) continue;
    if (group.includeSuffix && !relativePath.endsWith(group.includeSuffix)) continue;
    return group;
  }
  return null;
}

/**
 * 计算部署产物里「可迁移」的图片集合。
 * 返回 { images: Map<相对路径, {bytes, sha256, group}>, skipped: [...] }
 */
export async function computeEligible(config, outputRoot) {
  const files = await walk(outputRoot);
  const images = new Map();
  const skipped = [];

  for (const relative of files) {
    const ext = relative.slice(relative.lastIndexOf('.')).toLowerCase();
    if (!config.imageExtensions.includes(ext)) continue;

    const reason = exclusionReason(config, relative);
    if (reason) {
      skipped.push({ path: relative, reason });
      continue;
    }
    const bytes = await readFile(join(outputRoot, relative));
    const group = dynamicGroupFor(config, relative);
    images.set(relative, {
      bytes: bytes.length,
      sha256: await sha256(bytes),
      buffer: bytes,
      group: group ? group.id : null,
    });
  }
  return { images, skipped };
}

/**
 * 找出改写后仍然指向本地的图片引用。
 *
 * 这是外置步骤最重要的一道闸：本地副本已经从产物里删掉了，
 * 任何漏改的引用都会变成 404。所以构建必须把它们全部找出来。
 *
 * 允许留下来的：排除清单里的图（画布用图、下载原件）、目录前缀本身。
 */
export async function sha256(buffer) {
  const { createHash } = await import('node:crypto');
  return createHash('sha256').update(buffer).digest('hex');
}

export async function findUnresolvedLocalRefs(config, outputRoot, manifestPaths) {
  const files = await walk(outputRoot);
  const unresolved = [];
  const pattern = /(?<![\w.\-])((?:\/)?(?:assets|playground\/assets|corsage-media|digital-corsage)\/[A-Za-z0-9_.\-\/]*)/g;

  for (const relative of files) {
    if (!TEXT_EXTENSIONS.test(relative)) continue;
    if (relative === config.resolverFile) continue;
    const source = await readFile(join(outputRoot, relative), 'utf8');
    pattern.lastIndex = 0;
    let match;
    while ((match = pattern.exec(source))) {
      const raw = match[1];
      if (!/\.(?:webp|jpe?g|png|gif|avif)$/i.test(raw)) continue;   // 目录前缀不算
      const resolved = resolveReference(raw, relative);
      const candidates = [resolved?.primary, resolved?.fallback].filter(Boolean);
      const hit = candidates.find(candidate => manifestPaths.has(candidate));
      if (!hit) continue;                 // 不是已外置的图，不归这里管
      if (exclusionReason(config, hit)) continue;   // 排除清单里的图，本来就保留本地
      unresolved.push({ file: relative, path: hit });
    }
  }
  return unresolved;
}

/**
 * 扫描产物里所有文本文件，建立「本地路径 → 引用它的文件」索引。
 * 同时标出动态拼接点（动态组的前缀）。
 */
export async function indexReferences(config, outputRoot) {
  const files = await walk(outputRoot);
  const literals = new Map();   // 站点根相对路径 -> Set(引用文件)
  const dynamicPrefixHits = new Map(); // 动态组 id -> Set(引用文件)

  for (const relative of files) {
    if (!TEXT_EXTENSIONS.test(relative)) continue;
    const source = await readFile(join(outputRoot, relative), 'utf8');
    for (const token of extractImageTokens(source)) {
      const resolved = resolveReference(token.path, relative);
      if (!resolved) continue;
      for (const candidate of [resolved.primary, resolved.fallback]) {
        if (!candidate) continue;
        if (!literals.has(candidate)) literals.set(candidate, new Set());
        literals.get(candidate).add(relative);
      }
    }
    // 动态拼接：组前缀在文件里出现
    for (const group of config.dynamicGroups || []) {
      const needle = group.dir.split('/').pop();
      const parent = group.dir.slice(0, group.dir.length - needle.length);
      if (source.includes(group.dir + '/') || (parent && source.includes(parent))) {
        if (!dynamicPrefixHits.has(group.id)) dynamicPrefixHits.set(group.id, new Set());
        dynamicPrefixHits.get(group.id).add(relative);
      }
    }
  }
  return { literals, dynamicPrefixHits };
}
