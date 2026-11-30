#!/usr/bin/env node
/**
 * 本地验收用静态服务器：按 Vercel 产物目录提供文件，并带上生产环境的关键响应头。
 *
 *   node scripts/serve-vercel-build.mjs [端口]
 *
 * 默认服务 dist/vercel-public。只读本地文件，不连接任何外部服务。
 */
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../dist/vercel-public', import.meta.url)));
const PORT = Number(process.argv[2] || process.env.SUGARAT_PREVIEW_PORT || 8790);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.zip': 'application/zip',
  '.bin': 'application/octet-stream',
};

createServer(async (incoming, outgoing) => {
  const url = new URL(incoming.url, 'http://127.0.0.1');
  const path = decodeURIComponent(url.pathname);
  let file = resolve(ROOT, '.' + path);
  if (file === ROOT) file = join(ROOT, 'index.html');
  else if (!file.startsWith(ROOT + sep)) { outgoing.writeHead(403); outgoing.end(); return; }
  let info = await stat(file).catch(() => null);
  if (info?.isDirectory()) {
    file = join(file, 'index.html');
    info = await stat(file).catch(() => null);
  }
  if (!info?.isFile()) {
    outgoing.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    outgoing.end('404 ' + path);
    return;
  }
  outgoing.writeHead(200, {
    'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream',
    'Content-Length': String(info.size),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  if (incoming.method === 'HEAD') { outgoing.end(); return; }
  createReadStream(file).pipe(outgoing);
}).listen(PORT, '127.0.0.1', () => {
  console.log('Serving ' + ROOT + ' on http://127.0.0.1:' + PORT);
});
