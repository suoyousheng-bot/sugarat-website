import test from 'node:test';
import assert from 'node:assert/strict';
import { createVercelHandler } from '../deploy/vercel-handler.mjs';
import { seal } from '../server/platform/account.js';
const handler = createVercelHandler();
const request = (route, init) => new Request('https://sugarat.example/api/index?__sugarat_route=' + route, init);

test('Vercel API adapter keeps unavailable services honest and leaves community direct', async () => {
  assert.deepEqual(await (await handler(request('intake/status'))).json(), { available: false });
  const status = await (await handler(request('store/status'))).json();
  assert.equal(status.checkoutAvailable, false); assert.equal(status.emailAvailable, false);
  assert.deepEqual(await (await handler(request('auth/session'))).json(), { user: null });
  assert.equal((await handler(request('community'))).status, 404);
  assert.equal((await handler(request('intake/status', { method: 'HEAD' }))).status, 200);
  assert.equal(await (await handler(request('intake/status', { method: 'HEAD' }))).text(), '');
});

test('Vercel API adapter preserves write methods and refuses traversal or false submissions', async () => {
  const response = await handler(request('intake/preorder', { method: 'POST', headers: { Origin: 'https://sugarat.example', 'Content-Type': 'application/json' }, body: '{}' }));
  assert.equal(response.status, 503);
  assert.equal((await handler(request('..%2Fsecret'))).status, 400);
  assert.equal((await handler(request('store/status', { method: 'DELETE' }))).status, 405);
});

test('Vercel rewrite reaches platform auth and protects the private community scope and validates callback state', async () => {
  const env = { APP_ORIGIN: 'https://sugarat.example', SUGARAT_SESSION_SECRET: 'fixture-test-only-longer-than-thirty-two-characters' };
  const platform = createVercelHandler(env);
  assert.deepEqual(await (await platform(request('sugarat-account'))).json(), { status: 'signed-out', account: null, available: true });
  const response = await platform(request('sugarat-community', { method: 'POST', headers: { Origin: env.APP_ORIGIN }, body: JSON.stringify({ method: 'GET', path: '/api/firmware/products?scope=mine' }) }));
  assert.equal(response.status, 401); assert.equal((await response.json()).error.code, 'AUTH_REQUIRED');
  const callback = await platform(request('sugarat-account/callback&code=invalid&state=invalid')); assert.equal(callback.status, 400); assert.match(callback.headers.get('Content-Security-Policy'), /default-src 'none'/);
});


test('the production domains accept their own community and account requests while rejecting cross-origin requests', async () => {
  const env = { APP_ORIGIN: 'https://sugarat.vercel.app', SUGARAT_SESSION_SECRET: 'fixture-test-only-longer-than-thirty-two-characters' };
  const platform = createVercelHandler(env);
  const session = await seal(env, 'session', { origin: env.APP_ORIGIN, account: 'fixture-account', token: 'fixture-token' }, 60);
  for (const host of ['https://sugarat.ai', 'https://www.sugarat.ai', env.APP_ORIGIN]) {
    const route = (name, body, origin = host) => new Request(`${host}/api/index?__sugarat_route=${name}`, {
      method: 'POST', headers: { Origin: origin }, body: JSON.stringify(body),
    });
    const mine = { method: 'GET', path: '/api/firmware/products?scope=mine' };
    const sameOrigin = await platform(route('sugarat-community', mine));
    assert.equal(sameOrigin.status, 401);
    assert.equal((await sameOrigin.json()).error.code, 'AUTH_REQUIRED');
    const cancel = await platform(route('sugarat-account', { action: 'cancel' }));
    assert.equal(cancel.status, 200);
    assert.match(cancel.headers.get('Set-Cookie'), /^__Host-sugarat_attempt=/);
    const otherOrigin = host === env.APP_ORIGIN ? 'https://sugarat.ai' : env.APP_ORIGIN;
    assert.equal((await platform(route('sugarat-community', mine, otherOrigin))).status, 403);
    assert.equal((await platform(route('sugarat-account', { action: 'start' }, otherOrigin))).status, 403);
    if (host !== env.APP_ORIGIN) {
      const state = await platform(new Request(`${host}/api/sugarat-account`, {
        headers: { Cookie: `__Host-sugarat_session=${session}` },
      }));
      assert.equal((await state.json()).status, 'signed-out');
    }
  }
});
