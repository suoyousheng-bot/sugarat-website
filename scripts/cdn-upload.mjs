#!/usr/bin/env node
/**
 * 把部署产物里「可外置」的公开图片上传到 S3，并生成可复用的迁移清单。
 *
 * 用法：
 *   node scripts/cdn-upload.mjs                    # 全量
 *   node scripts/cdn-upload.mjs --limit 6          # 先小批量验证
 *   node scripts/cdn-upload.mjs --only <子串>      # 只处理路径含该子串的图片
 *   node scripts/cdn-upload.mjs --dry-run          # 只打印计划，不上传
 *
 * 依赖后台的预签名上传链路（scripts/admin.sh 管登录态）。
 * 不打印账号密码、token 或预签名表单内容。
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig, computeEligible, indexReferences, sha256 } from './cdn-assets-lib.mjs';

const run = promisify(execFile);
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const ADMIN = '/Users/suoyousheng/work/roroleeAdmin/.claude/skills/rorolee-skill-admin/scripts/admin.sh';
const API_BASE = 'https://api.deotaland.ai';

const args = process.argv.slice(2);
const flag = name => args.includes(name);
const value = name => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
};
const LIMIT = Number(value('--limit') || 0);
const ONLY = value('--only') || '';
const DRY = flag('--dry-run');

const MIME = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif' };

const config = await loadConfig(ROOT);
const outputRoot = join(ROOT, 'dist/vercel-public');

console.log('· 统计部署产物…');
const { images, skipped } = await computeEligible(config, outputRoot);
const { literals, dynamicPrefixHits } = await indexReferences(config, outputRoot);

// 只处理「确实被引用」或「属于动态组」的图片；其余保持本地不动。
const candidates = [];
const unreferenced = [];
for (const [path, info] of images) {
  const referenced = literals.has(path);
  const group = info.group ? dynamicPrefixHits.get(info.group) : null;
  if (!referenced && !(info.group && group)) {
    unreferenced.push(path);
    continue;
  }
  candidates.push({ path, ...info });
}

candidates.sort((a, b) => b.bytes - a.bytes);
const RETRY = flag('--retry-failed');
let existing = null;
if (RETRY) {
  existing = JSON.parse(await readFile(join(ROOT, config.manifestPath), 'utf8'));
}
const selected = RETRY
  ? candidates.filter(entry => (existing.failed || []).some(failure => failure.path === entry.path))
  : candidates.filter(entry => !ONLY || entry.path.includes(ONLY)).slice(0, LIMIT || undefined);

console.log(`· 产物图片可迁移候选 ${candidates.length} 个（本次处理 ${selected.length} 个${RETRY ? '，为上一轮失败项重试' : ''}）`);
console.log(`· 规则排除 ${skipped.length} 个；无任何引用的孤儿 ${unreferenced.length} 个（保持本地）`);
if (DRY) {
  for (const entry of selected.slice(0, 40)) {
    console.log(`  · ${(entry.bytes / 1024).toFixed(0).padStart(7)}K  ${entry.path}${entry.group ? '  [' + entry.group + ']' : ''}`);
  }
  console.log('  …（dry-run，未上传）');
  process.exit(0);
}

// ── 登录 ──────────────────────────────────────────────────────────────────
async function token() {
  const { stdout } = await run('bash', ['-c', `${ADMIN} token`], { maxBuffer: 1 << 24 });
  return stdout.trim();
}
const tok = await token();
console.log('✓ 已取得后台登录态');

// ── 预签名 + 上传 ─────────────────────────────────────────────────────────
async function presign(filename, fileType) {
  const response = await fetch(`${API_BASE}/api-core-bot/admin/s3/get-presigned-post`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tok}` },
    body: JSON.stringify({ filename, file_type: fileType, prefix: 'images' }),
  });
  const json = await response.json();
  if (!json?.data?.url || !json?.data?.fields) {
    throw new Error(`预签名失败：${json?.message || response.status}`);
  }
  return json.data;
}

async function uploadToS3(data, buffer, filename) {
  const tmp = join(ROOT, '.runtime');
  await mkdir(tmp, { recursive: true });
  const out = join(tmp, 'cdn-upload-last.txt');
  const argsList = ['-sS', '-o', out, '-w', '%{http_code}', '-X', 'POST', data.url];
  for (const [name, value] of Object.entries(data.fields)) argsList.push('-F', `${name}=${value}`);
  argsList.push('-F', `file=@${filename}`);
  const { stdout } = await run('curl', argsList, { maxBuffer: 1 << 24 });
  const code = (stdout || '').trim().split('\n').pop();
  if (!/^2\d\d$/.test(code)) throw new Error(`S3 上传失败 HTTP ${code}`);
  return code;
}

/** S3 直链换 CDN 域名：只替换虚拟主机式 S3 域名，保留路径与查询参数。 */
export function toCdnUrl(fileUrl, base) {
  try {
    const parsed = new URL(fileUrl);
    if (!/\.s3([.-][a-z0-9-]+)?\.amazonaws\.com$/i.test(parsed.hostname)) return fileUrl;
    return base.replace(/\/+$/, '') + parsed.pathname + parsed.search;
  } catch {
    return fileUrl;
  }
}

async function verifyCdn(url, expectedSha, expectedType) {
  const tmp = join(ROOT, '.runtime');
  await mkdir(tmp, { recursive: true });
  // 每次校验用独立临时文件：并发上传时共用文件会互相覆盖。
  const stamp = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const body = join(tmp, `cdn-verify-${stamp}.bin`);
  const head = join(tmp, `cdn-verify-${stamp}.head`);
  let stdout = '';
  let lastError = null;
  // CDN 偶发 SSL 握手失败，重试几次再判定。
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      ({ stdout } = await run('curl', [
        '-sS', '--retry', '2', '--retry-delay', '1',
        '-D', head, '-o', body,
        '-H', 'Accept: image/*',
        '-w', '%{http_code}',
        url,
      ], { maxBuffer: 1 << 26 }));
      lastError = null;
      break;
    } catch (error) {
      lastError = error;
      await new Promise(resolve => setTimeout(resolve, attempt * 700));
    }
  }
  if (lastError) throw new Error('CDN 校验请求失败：' + String(lastError.message || lastError).split('\n')[0]);
  const status = Number((stdout || '').trim().split('\n').pop());
  const headers = await readFile(head, 'utf8');
  const contentType = (headers.split('\n').find(line => /^content-type:/i.test(line)) || '').split(':').slice(1).join(':').trim();
  const bytes = await readFile(body);
  const actual = await sha256(bytes);
  await rm(body, { force: true });
  await rm(head, { force: true });
  return {
    httpStatus: status,
    contentType,
    mimeOk: contentType.toLowerCase() === expectedType,
    bytesMatch: actual === expectedSha,
    receivedBytes: bytes.length,
    sha256: actual,
  };
}

// ── 内容去重：相同 SHA-256 复用同一个对象 ───────────────────────────────
const bySha = new Map();
for (const entry of selected) {
  if (!bySha.has(entry.sha256)) bySha.set(entry.sha256, entry);
}
console.log(`· 去重后需上传 ${bySha.size} 个对象（${selected.length} 个路径）`);

const entries = [];
let uploaded = 0;
let reused = 0;
const failed = [];

const queue = [...bySha.values()];
const CONCURRENCY = 4;
async function worker() {
  while (queue.length) {
    const entry = queue.shift();
    const ext = entry.path.slice(entry.path.lastIndexOf('.')).toLowerCase();
    const fileType = MIME[ext];
    const filename = join(ROOT, '.runtime', 'cdn-upload-' + entry.sha256.slice(0, 12) + ext);
    try {
      await mkdir(dirname(filename), { recursive: true });
      await writeFile(filename, entry.buffer);
      const data = await presign(entry.path.split('/').pop(), fileType);
      const httpCode = await uploadToS3(data, entry.buffer, filename);
      await rm(filename, { force: true });
      const cdnUrl = toCdnUrl(data.file_url, config.cdnBase);
      const verify = await verifyCdn(cdnUrl, entry.sha256, fileType);
      entries.push({ ...entry, cdnUrl, uploadStatus: httpCode, verify });
      uploaded++;
      console.log(`  ✓ ${(entry.bytes / 1024).toFixed(0).padStart(7)}K  ${entry.path}`);
    } catch (error) {
      failed.push({ path: entry.path, error: error.message });
      console.error(`  ✗ ${entry.path}: ${error.message}`);
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

// 共享内容的其它路径复用同一个 CDN 对象
const urlBySha = new Map(entries.map(entry => [entry.sha256, entry.cdnUrl]));
for (const entry of selected) {
  if (entries.some(done => done.path === entry.path)) continue;
  const cdnUrl = urlBySha.get(entry.sha256);
  if (!cdnUrl) continue;
  const ext = entry.path.slice(entry.path.lastIndexOf('.')).toLowerCase();
  const verify = await verifyCdn(cdnUrl, entry.sha256, MIME[ext]);
  entries.push({ ...entry, cdnUrl, uploadStatus: 'reused', verify });
  reused++;
}

// ── 写清单 ───────────────────────────────────────────────────────────────
const newEntries = entries.map(entry => ({
  path: entry.path,
  cdnUrl: entry.cdnUrl,
  sha256: entry.sha256,
  bytes: entry.bytes,
  contentType: MIME[entry.path.slice(entry.path.lastIndexOf('.')).toLowerCase()],
  group: entry.group,
  upload: entry.uploadStatus,
  httpStatus: entry.verify.httpStatus,
  responseContentType: entry.verify.contentType,
  bytesMatch: entry.verify.bytesMatch,
  mimeOk: entry.verify.mimeOk,
}));

const merged = RETRY && existing
  ? (() => {
    const done = new Map((existing.entries || []).map(entry => [entry.path, entry]));
    for (const entry of newEntries) done.set(entry.path, entry);
    const stillFailed = (existing.failed || []).filter(failure =>
      !newEntries.some(entry => entry.path === failure.path) && !done.has(failure.path));
    return { entries: [...done.values()], failed: stillFailed };
  })()
  : { entries: newEntries, failed };

const allEntries = merged.entries;
const manifest = {
  generatedAt: new Date().toISOString(),
  cdnBase: config.cdnBase,
  outputRoot: 'dist/vercel-public',
  note: '本地路径相对站点根。build:vercel 会在构建末尾按此清单改写引用并剔除已验证的本地副本。',
  summary: {
    paths: allEntries.length,
    uploaded: allEntries.filter(entry => entry.upload !== 'reused').length,
    reused: allEntries.filter(entry => entry.upload === 'reused').length,
    failed: merged.failed.length,
    bytes: allEntries.reduce((sum, entry) => sum + entry.bytes, 0),
    verifiedCdn200: allEntries.filter(entry => entry.httpStatus === 200).length,
    verifiedBytesMatch: allEntries.filter(entry => entry.bytesMatch).length,
    verifiedMimeOk: allEntries.filter(entry => entry.mimeOk).length,
  },
  entries: allEntries,
  failed: merged.failed,
};

await mkdir(dirname(join(ROOT, config.manifestPath)), { recursive: true });
await writeFile(join(ROOT, config.manifestPath), JSON.stringify(manifest, null, 2) + '\n');
console.log(`\n✓ 清单已写入 ${config.manifestPath}`);
console.log(`  路径 ${manifest.summary.paths}，上传 ${uploaded}，复用 ${reused}，失败 ${failed.length}`);
console.log(`  CDN 200: ${manifest.summary.verifiedCdn200}/${manifest.summary.paths}`);
console.log(`  字节一致: ${manifest.summary.verifiedBytesMatch}/${manifest.summary.paths}`);
console.log(`  MIME 正确: ${manifest.summary.verifiedMimeOk}/${manifest.summary.paths}`);
if (failed.length) process.exitCode = 1;
