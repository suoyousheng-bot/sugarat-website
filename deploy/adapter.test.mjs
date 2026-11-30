import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createWorker } from './handler.mjs';

const source = process.env.SUGARAT_SOURCE_ROOT || fileURLToPath(new URL('../', import.meta.url));
const storefront = await readFile(resolve(source, 'storefront.html'), 'utf8');
const { handleCommerceRequest } = await import(pathToFileURL(resolve(source, 'server/commerce-api.js')));
const worker = createWorker({ storefront, handleCommerceRequest });
const request = (path, options) => new Request(`https://example.com${path}`, options);
const assets = { fetch: async () => new Response('asset not found', { status: 404 }) };

test('homepage preserves source bytes and original response headers', async () => {
  const response = await worker.fetch(request('/?test=1'), { ASSETS: assets });
  assert.equal(response.status, 200);
  assert.equal(await response.text(), storefront);
  assert.equal(response.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.equal(response.headers.get('cache-control'), 'no-cache');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.equal(response.headers.get('permissions-policy'), 'camera=(), microphone=(), geolocation=()');
  assert.equal(await (await worker.fetch(request('/', { method: 'HEAD' }), { ASSETS: assets })).text(), '');
  assert.equal((await worker.fetch(request('/', { method: 'POST' }), { ASSETS: assets })).status, 405);
});

test('unconfigured backend remains honest and does not accept checkout', async () => {
  const env = { ASSETS: assets, APP_ORIGIN: 'https://example.com' };
  const status = await (await worker.fetch(request('/api/store/status'), env)).json();
  assert.equal(status.emailAvailable, false);
  assert.equal(status.checkoutAvailable, false);
  assert.deepEqual(await (await worker.fetch(request('/api/auth/session'), env)).json(), { user: null });
  const checkout = await worker.fetch(request('/api/checkout', {
    method: 'POST',
    headers: { Origin: 'https://example.com', 'Content-Type': 'application/json' },
    body: '{}',
  }), env);
  assert.equal(checkout.status, 503);
  assert.equal((await checkout.json()).error.code, 'service_unavailable');
  assert.equal((await worker.fetch(request('/api'), env)).status, 404);
});

test('asset routing preserves request, explicit HTML URLs, and 404 status', async () => {
  for (const path of ['/playground/community.html', '/assets/robot.webp?v=17', '/missing', '/api-not-api']) {
    const incoming = request(path);
    const response = await worker.fetch(incoming, { ASSETS: { fetch: async (received) => {
      assert.equal(received, incoming);
      return new Response('asset not found', { status: 404 });
    } } });
    assert.equal(response.status, 404);
  }
});
