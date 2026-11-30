import { randomBytes } from 'node:crypto';
import { handleAccount } from '../server/platform/account.js';
import { handlePlatformCommunity } from '../server/platform/community.js';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { createReadStream, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LocalD1 } from './local-d1.mjs';
import { createWorker } from './handler.mjs';
import { handleCommerceRequest } from '../server/commerce-api.js';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const redesignRoot = process.env.SUGARAT_REDESIGN_ROOT ? resolve(process.env.SUGARAT_REDESIGN_ROOT) : null;
const retainedAssets = new Set(['/sugar-offers.js', '/core-product.js', '/commerce.js', '/account.js', '/developers.css', '/support-chat.css', '/support-chat.js']);
const stateDir = process.env.SUGARAT_STATE_DIR || fileURLToPath(new URL('../.wrangler/state/local-site/', import.meta.url));
mkdirSync(stateDir, { recursive: true });
const DB = new LocalD1(resolve(stateDir, 'site.sqlite'));
const storefront = readFileSync(resolve(redesignRoot || root, 'index.html'), 'utf8');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.gif': 'image/gif', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.otf': 'font/otf', '.zip': 'application/zip', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8' };
const ASSETS = {
  async fetch(request) {
    if (!['HEAD','GET'].includes(request.method)) return new Response(null, {status: 405});
    const path = decodeURIComponent(new URL(request.url).pathname);
    if (redesignRoot && path === '/downloads/desktop.json') {
      try {
        const response = await fetch('https://sugarat.ai/downloads/desktop.json', {
          method: request.method, signal: AbortSignal.timeout(12000),
        });
        if (response.ok) return new Response(response.body, {
          headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
        });
      } catch {}
      return new Response(null, { status: 502, headers: { 'Cache-Control': 'no-store' } });
    }
    if (redesignRoot && path === '/playground/community.html') {
      const play = new URL(request.url).searchParams.get('play');
      return new Response(null, { status: 302, headers: { Location: '/#/play' + (/^[1-9]\d*$/.test(play || '') ? '/' + play : '') } });
    }
    const retained = retainedAssets.has(path) || /^\/(assets\/developers\/|playground\/(?:getting-started|firmware|my-plays|play-editor)\.html$)/.test(path);
    const assetRoot = redesignRoot && !retained ? redesignRoot : resolve(root);
    const candidate = resolve(assetRoot, '.' + path + (path.endsWith('/') ? 'index.html' : ''));
    if (!candidate.startsWith(assetRoot + sep)) return new Response(null, {status: 404});
    const file = redesignRoot && !statSync(candidate, { throwIfNoEntry: false })?.isFile() ? resolve(root, '.' + path) : candidate;
    if (!file.startsWith(resolve(root) + sep) && !(redesignRoot && file.startsWith(redesignRoot + sep))) return new Response(null, {status: 404});
    const stat = statSync(file, { throwIfNoEntry: false });
    if (!stat?.isFile()) return new Response(null, {status: 404});
    return new Response(request.method === 'HEAD' ? null : Readable.toWeb(createReadStream(file)), {
      headers: {'Content-Type': mime[extname(file)] || 'application/octet-stream', 'Content-Length': String(stat.size), 'X-Content-Type-Options': 'nosniff'}
    });
  }
};
const worker = createWorker({ storefront, handleCommerceRequest: async (request, env) => await handleAccount(request, env) || await handlePlatformCommunity(request, env) || handleCommerceRequest(request, env) });
const localSecret = process.env.SUGARAT_SESSION_SECRET || randomBytes(48).toString('base64url');
const port = Number(process.env.SUGARAT_PORT || 57439);
const server = createServer(async (incoming, outgoing) => {
  try {
    const host = incoming.headers.host;
    const allowed = [`127.0.0.1:${server.address().port}`, `localhost:${server.address().port}`];
    if (!allowed.includes(host)) { outgoing.writeHead(400); outgoing.end(); return; }
    const headers = new Headers();
    for (const [key, value] of Object.entries(incoming.headers)) {
      if (Array.isArray(value)) value.forEach(v => headers.append(key, v));
      else if (typeof value === 'string') headers.set(key, value);
    }
    headers.set('cf-connecting-ip', incoming.socket.remoteAddress || 'local');
    const url = new URL('http://' + host); const relative = new URL(incoming.url, url);
    if (relative.origin !== url.origin) { outgoing.writeHead(400); outgoing.end(); return; }
    const init = { method: incoming.method, headers };
    if (!['GET','HEAD'].includes(incoming.method)) { init.duplex = 'half'; init.body = Readable.toWeb(incoming); }
    const response = await worker.fetch(new Request(relative, init), { DB, ASSETS, ...process.env, APP_ORIGIN: 'http://127.0.0.1:' + server.address().port, SUGARAT_SESSION_SECRET: localSecret });
    const responseHeaders = Object.fromEntries(response.headers);
    const cookies = response.headers.getSetCookie(); if (cookies.length) responseHeaders['set-cookie'] = cookies;
    outgoing.writeHead(response.status, responseHeaders);
    if (response.body) Readable.fromWeb(response.body).pipe(outgoing);
    else outgoing.end();
  } catch { if (!outgoing.headersSent) outgoing.writeHead(400); outgoing.end(); }
});
server.listen(port, '127.0.0.1', () => console.log('Sugar At local preview — http://127.0.0.1:' + server.address().port));
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close(() => { DB.db.close(); process.exit(0); }));
