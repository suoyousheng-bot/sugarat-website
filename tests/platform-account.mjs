import test from 'node:test';
import assert from 'node:assert/strict';
import { makeAccountHandler, seal, unseal, session, BOT } from '../server/platform/account.js';
import { makeCommunityHandler } from '../server/platform/community.js';
import { callbackPage, callbackPageHeaders } from '../server/platform/callback-page.js';
const origin = 'https://sugarat.vercel.app', env = { APP_ORIGIN: origin, SUGARAT_SESSION_SECRET: 'fixture-secret-only-longer-than-thirty-two-characters' };
const reply = data => Response.json({ code: 0, data });
const cookie = response => response.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
const request = (path = '', body, cookies, extra = {}) => new Request(origin + '/api/sugarat-account' + path, { method: body ? 'POST' : 'GET', headers: { Origin: origin, ...(cookies ? { Cookie: cookies } : {}), ...extra }, ...(body ? { body: JSON.stringify(body) } : {}) });
function fixture(overrides = {}) {
  const calls = [];
  const send = async (value, init) => {
    const u = new URL(value); assert.equal(u.origin, 'https://bot.sugarat.ai'); calls.push({ url: u, init });
    if (overrides[u.pathname]) return overrides[u.pathname](u, init);
    if (u.pathname.endsWith('/config')) return reply({ auth_server_view_url: 'https://auth.sugarat.ai', client_id: 'fixture-client' });
    if (u.pathname.endsWith('/login')) return new Response(null, { status: 302, headers: { 'Set-Cookie': 'oauth=fixture-init; HttpOnly', Location: 'https://auth.sugarat.ai/authorize?' + new URLSearchParams({ client_id: 'fixture-client', redirect_uri: u.searchParams.get('redirect_uri'), response_type: 'code', code_challenge_method: 'S256', code_challenge: 'fixture-challenge', state: 'fixture-state' }) } });
    if (u.pathname.endsWith('/callback')) { assert.equal(init.headers.Cookie, 'oauth=fixture-init'); assert.deepEqual(JSON.parse(init.body), { code: 'fixture-code', state: 'fixture-state', redirect_uri: origin + '/api/sugarat-account/callback' }); return reply({ token: 'fixture-platform-private-token' }); }
    if (u.pathname === '/api/auth/permissions') { assert.equal(init.headers['X-Token'], 'fixture-platform-private-token'); return reply(['firmware:read']); }
    throw new Error('Unexpected path');
  };
  return { calls, handle: makeAccountHandler(send) };
}
test('website OAuth retains initialization cookie, validates state, and commits only an encrypted HttpOnly session', async () => {
  const f = fixture(), start = await f.handle(request('', { action: 'start' }), env), initial = cookie(start), view = await start.json();
  assert.equal(view.status, 'waiting-browser'); assert.equal(new URL(view.authorizeUrl).origin, 'https://auth.sugarat.ai'); assert.equal(new URL(view.authorizeUrl).searchParams.get('redirect_uri'), origin + '/api/sugarat-account/callback');
  assert.match(start.headers.get('Set-Cookie'), /HttpOnly; SameSite=Lax; Max-Age=300; Secure/);
  const invalid = await f.handle(request('/callback?code=fixture-code&state=wrong', null, initial), env);
  assert.equal(invalid.status, 400); assert.equal(f.calls.length, 2);
  const success = await f.handle(request('/callback?code=fixture-code&state=fixture-state', null, initial), env);
  assert.equal(success.status, 303); assert.equal(success.headers.get('Location'), '/api/sugarat-account/result');
  assert.equal(success.headers.get('Set-Cookie').includes('fixture-platform-private-token'), false);
  const grant = cookie(success), restored = await session(request('', null, grant), env);
  assert.equal(restored.token, 'fixture-platform-private-token');
  const state = await f.handle(request('', null, grant), env), body = await state.json();
  assert.equal(body.status, 'signed-in'); assert.equal(JSON.stringify(body).includes('fixture-platform-private-token'), false);
  const result = await f.handle(request('/result', null, grant), env); assert.match(await result.text(), /Signed in successfully/);
  const signedOut = await f.handle(request('', { action: 'sign-out' }, grant), env); assert.equal(signedOut.headers.getSetCookie().length, 2); assert.match(signedOut.headers.get('Set-Cookie'), /Max-Age=0/);
});
test('website session rejects tampering, wrong purpose, expiry and another origin', async () => {
  const value = await seal(env, 'session', { origin, token: 'fixture' }, 60);
  assert.equal((await unseal(env, 'session', value)).token, 'fixture');
  for (const invalid of ['x' + value, value.slice(0, -8), 'invalid']) assert.equal(await unseal(env, 'session', invalid), null);
  assert.equal(await unseal(env, 'attempt', value), null);
  assert.equal(await unseal({ ...env, APP_ORIGIN: 'https://other.example' }, 'session', value), null);
  assert.equal(await unseal(env, 'session', await seal(env, 'session', { origin }, -1)), null);
});
test('foreign origins, absent secret, rejected grants and hostile authorize URLs fail without a session', async () => {
  const f = fixture();
  const foreign = request('', { action: 'start' }, null, { Origin: 'https://foreign.example' });
  assert.equal((await f.handle(foreign, env)).status, 403); assert.equal(f.calls.length, 0);
  const disabled = await f.handle(request('', { action: 'start' }), { APP_ORIGIN: origin }); assert.equal(disabled.status, 503);
  const hostile = fixture({ '/api-core/auth/oauth/login': () => new Response(null, { status: 302, headers: { Location: 'https://evil.test/authorize' } }) });
  assert.equal((await hostile.handle(request('', { action: 'start' }), env)).status, 502);
  const rejected = fixture({ '/api-core/auth/oauth/callback': () => reply({ wrong: true }) });
  const start = await rejected.handle(request('', { action: 'start' }), env);
  const result = await rejected.handle(request('/callback?code=fixture-code&state=fixture-state', null, cookie(start)), env);
  assert.equal(result.status, 400); assert.equal(result.headers.getSetCookie().some(c => c.startsWith('__Host-sugarat_session=')), false);
});
test('account result pages use English and do not need client-side scripts', () => {
  for (const [outcome, title] of [
    ['success', 'Signed in successfully'],
    ['failure', 'Sign-in incomplete'],
    ['invalid', 'This sign-in link has expired'],
  ]) {
    const html = callbackPage(outcome);
    assert.match(html, /<html lang="en">/);
    assert.ok(html.includes(`<h1>${title}</h1>`));
    assert.doesNotMatch(html, /<select|<script|\p{Script=Han}/u);
  }
  assert.match(callbackPageHeaders['Content-Security-Policy'], /^default-src 'none'/);
});
test('community gateway keeps platform tokens private, binds hardware and rejects stale account writes', async () => {
  const value = await seal(env, 'session', { origin, token: 'fixture-secret-token', account: 'fixture-account' }, 60);
  const calls = [], handle = makeCommunityHandler(async (url, init) => { calls.push(url); assert.equal(init.headers['X-Token'], 'fixture-secret-token'); if (url.endsWith('/api/product-hardwares/all')) return reply([{ id: 17, name: 'Sugarat' }]); return reply({ items: [], total: 0, page: 1, page_size: 20 }); });
  const req = (body, account = 'fixture-account', withCookie = true, from = origin) => new Request(origin + '/api/sugarat-community', { method: 'POST', headers: { Origin: from, 'X-Sugarat-Account': account, ...(withCookie ? { Cookie: '__Host-sugarat_session=' + value } : {}) }, body: JSON.stringify(body) });
  const operation = { method: 'GET', path: '/api/firmware/products?scope=mine&page=1&page_size=20&hardware_id=99' };
  const response = await handle(req(operation), env); assert.equal(response.status, 200); assert.match(calls[1], /hardware_id=17/); assert.ok(calls.every(value => new URL(value).origin === 'https://bot.sugarat.ai')); assert.equal(JSON.stringify(await response.json()).includes('fixture-secret-token'), false);
  assert.equal((await handle(req(operation, '', false), env)).status, 401);
  assert.equal((await handle(req(operation, '', true, 'https://evil.test'), env)).status, 403);
  for (const path of ['https://evil.test/api/firmware/list', '/api/admin/users', '/api/auth/permissions', '/api/firmware/products?redirect=https://evil.test']) assert.equal((await handle(req({ method: 'GET', path }), env)).status, 400);
  assert.equal((await handle(req({ method: 'POST', action: 'delete-product', productId: 1 }, 'stale-account'), env)).status, 409);
});
test('visitors can read public plays and file tickets, while private operations still require login', async () => {
  const calls = [], handle = makeCommunityHandler(async (url, init) => {
    const target = new URL(url);
    calls.push(target);
    assert.equal(target.origin, 'https://bot.sugarat.ai');
    assert.equal(init.method, 'GET');
    assert.equal(new Headers(init.headers).has('X-Token'), false);
    assert.equal(new Headers(init.headers).has('Authorization'), false);
    if (target.pathname === '/api/product-hardwares/all') return reply([{ id: 17, name: 'Sugarat' }]);
    if (target.pathname === '/api/firmware/7/download-url') return reply({ download_url: 'https://bot.sugarat.ai/files/fixture.bin' });
    return reply({ items: [], total: 0 });
  });
  const run = input => handle(new Request(origin + '/api/sugarat-community', {
    method: 'POST', headers: { Origin: origin }, body: JSON.stringify(input),
  }), {});
  for (const path of ['/api/firmware/products?scope=all&hardware_id=99', '/api/product-categories/all', '/api/firmware/list?product_id=2', '/api/firmware/7/download-url']) {
    assert.equal((await run({ method: 'GET', path })).status, 200);
  }
  assert.equal(calls[1].searchParams.get('hardware_id'), '17');
  assert.equal(calls.length, 5);
  for (const operation of [{ method: 'GET', path: '/api/firmware/products?scope=mine' }, { method: 'GET', path: '/api/products/quota' }, { method: 'POST', action: 'firmware-grant' }]) {
    const response = await run(operation);
    assert.equal(response.status, 401); assert.equal((await response.json()).error.code, 'AUTH_REQUIRED');
  }
  assert.equal((await run({ method: 'GET', path: '/api/firmware/products?scope=all&scope=mine' })).status, 400);
  assert.equal((await run({ method: 'GET', path: '/api/admin/users' })).status, 400);
  assert.equal(calls.length, 5);
});

test('the same-origin cover endpoint only serves bounded public catalog images', async () => {
  const cover = 'https://draft-user.s3.us-east-2.amazonaws.com/bot/products/covers/fixture.jpg';
  const image = new Uint8Array([255, 216, 255, 217]);
  const calls = [];
  let reply = () => new Response(image, { headers: { 'Content-Type': 'image/jpeg' } });
  const handle = makeCommunityHandler(async (url, options) => {
    calls.push(url);
    assert.equal(options.redirect, 'error');
    assert.equal(options.credentials, 'omit');
    return reply();
  });
  const run = (url, method = 'GET') => handle(new Request(origin + '/api/sugarat-community-cover?' + new URLSearchParams({ url }), { method }), env);
  const response = await run(cover);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Content-Type'), 'image/jpeg');
  assert.deepEqual(new Uint8Array(await response.arrayBuffer()), image);
  for (const url of [cover + '?signature=private', cover.replace('/covers/', '/firmware/'),
    cover.replace('/fixture.jpg', '/nested%2ffile.jpg'), cover.replace('draft-user.s3.us-east-2.amazonaws.com', 'example.com'),
    'http://127.0.0.1/bot/products/covers/private.jpg']) {
    assert.equal((await run(url)).status, 400);
  }
  assert.equal((await run(cover, 'POST')).status, 405);
  assert.deepEqual(calls, [cover]);
  reply = () => new Response('html content', { headers: { 'Content-Type': 'text/html' } });
  assert.equal((await run(cover)).status, 502);
  reply = () => new Response(new Uint8Array(4 * 1024 * 1024 + 1), { headers: { 'Content-Type': 'image/jpeg' } });
  assert.equal((await run(cover)).status, 502);
});

test('an expired website session falls back to anonymous public reads but never to private reads', async () => {
  const value = await seal(env, 'session', { origin, token: 'expired-fixture-token', account: 'fixture-account' }, 60);
  const identity = [], handle = makeCommunityHandler(async (url, init) => {
    const token = init.headers['X-Token'];
    identity.push(token);
    if (token) return Response.json({ code: 1124, message: 'token expired' });
    if (url.endsWith('/api/product-hardwares/all')) return reply([{ id: 17, name: 'Sugarat' }]);
    return reply({ items: [], total: 0 });
  });
  const run = path => handle(new Request(origin + '/api/sugarat-community', {
    method: 'POST', headers: { Origin: origin, Cookie: '__Host-sugarat_session=' + value }, body: JSON.stringify({ method: 'GET', path }),
  }), env);
  assert.equal((await run('/api/firmware/products')).status, 200);
  assert.deepEqual(identity, ['expired-fixture-token', undefined, undefined]);
  assert.equal((await run('/api/products/quota')).status, 401);
  assert.deepEqual(identity, ['expired-fixture-token', undefined, undefined, 'expired-fixture-token']);
});

test('upload receipts cannot cross accounts or purposes, and mutations never blindly retry', async () => {
  const value = await seal(env, 'session', { origin, token: 'fixture-token', account: 'fixture-account' }, 60);
  let calls = 0;
  const handle = makeCommunityHandler(async () => { calls++; return reply({}); });
  const body = { method: 'POST', action: 'create-firmware', body: { receipt: await seal(env, 'upload', { origin, account: 'other-account', kind: 'firmware' }, 60) } };
  const response = await handle(new Request(origin + '/api/sugarat-community', { method: 'POST', headers: { Origin: origin, Cookie: '__Host-sugarat_session=' + value, 'X-Sugarat-Account': 'fixture-account' }, body: JSON.stringify(body) }), env);
  assert.equal(response.status, 400); assert.equal(calls, 0);
});
test('only an issued same-account upload receipt can register a firmware version; failures make one request', async () => {
  const sessionValue = await seal(env, 'session', { origin, token: 'fixture-token', account: 'fixture-account' }, 60);
  const requests = [], handle = makeCommunityHandler(async (url, init) => {
    requests.push({ url, init });
    if (url.endsWith('/presigned-put')) return reply({ url: 'https://draft-user.s3.us-east-2.amazonaws.com/community/private/upload.bin?signature=fixture', file_key: 'fixture-key', s3_source: 'fixture-storage' });
    if (url.includes('/api/firmware/list')) return reply({ items: [], total: 0 });
    if (url.endsWith('/api/firmware/create')) { const body = JSON.parse(init.body); assert.equal(body.s3_key, 'fixture-key'); assert.equal(body.product_id, 7); assert.equal(body.file_size, 352); assert.equal(body.version_code, 10000); return Response.json({ code: 99, message: 'Fixture storage failure' }, { status: 502 }); }
    throw new Error('Unexpected call');
  });
  const op = (action, body) => new Request(origin + '/api/sugarat-community', { method: 'POST', headers: { Origin: origin, Cookie: '__Host-sugarat_session=' + sessionValue, 'X-Sugarat-Account': 'fixture-account' }, body: JSON.stringify({ method: 'POST', action, body }) });
  const grantResponse = await handle(op('firmware-grant', { product_id: 7, filename: 'test.bin', file_size: 352 }), env), grant = (await grantResponse.json()).data;
  assert.equal(grantResponse.status, 200); assert.ok(grant.receipt);
  const result = await handle(op('create-firmware', { receipt: grant.receipt, version: '1.0.0', project: 'TEST_PLAY', md5: 'a'.repeat(32), sha256: 'b'.repeat(64), changelog: 'Fixture release' }), env);
  assert.equal(result.status, 502); assert.match((await result.json()).error.message, /Fixture storage failure/);
  assert.equal(requests.filter(r => r.url.endsWith('/api/firmware/create')).length, 1);
});
test('the local callback stays on the explicitly authorized fixed port', async () => {
  let callback;
  const handle = makeAccountHandler(async (url) => {
    const u = new URL(url);
    if (u.pathname.endsWith('/config')) return reply({ auth_server_view_url: 'https://auth.sugarat.ai', client_id: 'fixture' });
    callback = u.searchParams.get('redirect_uri');
    return new Response(null, { status: 302, headers: { Location: 'https://auth.sugarat.ai/authorize?' + new URLSearchParams({ client_id: 'fixture', redirect_uri: callback, response_type: 'code', code_challenge_method: 'S256', code_challenge: 'fixture', state: 'fixture' }) } });
  });
  const localOrigin = 'http://127.0.0.1:57439', request = new Request(localOrigin + '/api/sugarat-account', { method: 'POST', headers: { Origin: localOrigin }, body: JSON.stringify({ action: 'start' }) });
  const response = await handle(request, { ...env, APP_ORIGIN: localOrigin });
  assert.equal(response.status, 200); assert.equal(callback, localOrigin + '/api/sugarat-account/callback');
  assert.match(response.headers.get('Set-Cookie'), /^sugarat_attempt=/); assert.equal(response.headers.get('Set-Cookie').includes('; Secure'), false);
});
test('server accepts the observed platform R2 domain and reports only safe origin metadata for unknown storage', async () => {
  const {storageUrl}=await import('../server/platform/community.js');
  const url='https://pub-e9213ff7ca1945e29da8264df7d7b5df.r2.dev/bot/firmwares/official/test.bin';
  assert.equal(storageUrl(url),url);
  assert.equal(storageUrl('https://bot.sugarat.ai/files/test.bin'), 'https://bot.sugarat.ai/files/test.bin');
  assert.throws(() => storageUrl('https://bot.sugarat.ai.evil.test/files/test.bin'), /Unrecognized/);
  try {storageUrl('https://unreviewed.example/private/file.bin?signature=do-not-print');assert.fail('Must reject');}
  catch(error){assert.match(error.message,/unreviewed.example/);assert.equal(error.message.includes('do-not-print'),false);assert.equal(error.message.includes('/private'),false);}
});
test('gateway accepts the exact observed R2 signature endpoint without altering the signed URL', async()=>{
 const {storageUrl}=await import('../server/platform/community.js');
 const value='https://48badfe5cd1e197e14f288aa45ef8b04.r2.cloudflarestorage.com/fixture-bucket/bot/app.bin?X-Amz-Signature=fixture%2Bsignature';
 assert.equal(storageUrl(value),value);
 assert.throws(()=>storageUrl(value.replace('48badfe5cd1e197e14f288aa45ef8b04','other-account')),/Unrecognized/);
});

test('same-tab authorization returns to the allowlisted personal page after committing its session', async () => {
  for (const returnTo of ['/#/play/mine', '/#/play/mine?upload=1', '/#/pair']) {
    const f = fixture(), start = await f.handle(request('', { action: 'start', returnTo }), env);
    assert.equal(start.status, 200);
    const success = await f.handle(request('/callback?code=fixture-code&state=fixture-state', null, cookie(start)), env);
    assert.equal(success.status, 303); assert.equal(success.headers.get('Location'), returnTo);
    assert.ok(await session(request('', null, cookie(success)), env));
    const rejected = await f.handle(request('/callback?code=fixture-code&state=wrong', null, cookie(start)), env);
    assert.equal(rejected.status, 400); assert.equal(rejected.headers.get('Location'), null);
    assert.match(await rejected.text(), /href="\/#\/play\/mine"/);
  }
  for (const returnTo of ['https://evil.test', '//evil.test', '/#/play/mine?next=https://evil.test', '/api/admin']) {
    const f = fixture(); assert.equal((await f.handle(request('', { action: 'start', returnTo }), env)).status, 400); assert.equal(f.calls.length, 0);
  }
});
test('a personal draft saves without firmware or complete publishing fields but still requires a name and category', async () => {
  const value = await seal(env, 'session', { origin, token: 'fixture-secret-token', account: 'fixture-account' }, 60);
  const calls = [], handle = makeCommunityHandler(async (url, init) => {
    calls.push({ url, init });
    if (url.endsWith('/api/product-hardwares/all')) return reply([{ id: 17, name: 'Sugarat' }]);
    if (url.endsWith('/api/product-categories/all')) return reply([{ id: 1, name: 'Music' }]);
    return reply({ id: 7, ...JSON.parse(init.body) });
  });
  const save = body => handle(new Request(origin + '/api/sugarat-community', { method: 'POST', headers: { Origin: origin, 'X-Sugarat-Account': 'fixture-account', Cookie: '__Host-sugarat_session=' + value }, body: JSON.stringify({ method: 'POST', action: 'save-product', body }) }), env);
  const draft = { saveDraft: true, name: 'New idea', description: '', category_id: 1, extra_info: { play: { content: '', requirements: '', testing: '', license: '', tags: [] } } };
  assert.equal((await save(draft)).status, 200);
  const creatorLinks = [{ platform: 'douyin', url: '   ' }, { platform: 'instagram', url: 'https://github.com/maker' }, { platform: '', url: '@maker' }];
  assert.equal((await save({ ...draft, extra_info: { play: { ...draft.extra_info.play, creator_links: creatorLinks } } })).status, 200);
  const setCompanion = companion_url => save({ ...draft, extra_info: { play: { ...draft.extra_info.play, companion_url } } });
  assert.equal((await setCompanion('https://games.example/christmas')).status, 200);
  assert.equal((await setCompanion('http://games.example/christmas')).status, 400);
  const saved = calls.filter(c => c.url.endsWith('/api/products')).map(c => JSON.parse(c.init.body));
  assert.equal(saved.pop().extra_info.play.companion_url, 'https://games.example/christmas');
  assert.deepEqual(saved.map(product => product.extra_info.play.creator_links), [[], [creatorLinks[1], { platform: 'website', url: '@maker' }]]);
  assert.equal((await save({ ...draft, saveDraft: false })).status, 400);
  assert.equal((await save({ ...draft, name: '' })).status, 400);
  assert.equal((await save({ ...draft, category_id: 0 })).status, 400);
  assert.equal((await save({ ...draft, category_id: 99 })).status, 400);
  assert.equal((await save({ ...draft, extra_info: { play: { ...draft.extra_info.play, category: { kind: 'preset', id: 'games' } } } })).status, 400);
});

test('creator links accept text and skip empty rows', async () => {
  const { checkedCreatorLinks } = await import('../src/shared/personal-play-fields.js');
  assert.deepEqual(checkedCreatorLinks([{ platform: '', url: '' }, { platform: 'github', url: '  ' }]), []);
  assert.deepEqual(checkedCreatorLinks([{ platform: 'douyin', url: ' 抖音号 maker ' }, { platform: 'douyin', url: 'https://githu' }, { url: 'github.com/maker' }]), [
    { platform: 'douyin', url: '抖音号 maker' }, { platform: 'douyin', url: 'https://githu' }, { platform: 'website', url: 'github.com/maker' },
  ]);
  assert.throws(() => checkedCreatorLinks([{ platform: 'github', url: 'x'.repeat(501) }]));
  assert.throws(() => checkedCreatorLinks(Array(4).fill({ url: '@maker' })));
});
test('firmware registration carries the reviewed creator links with desktop OTA fields', async () => {
  const grant = await seal(env, 'session', { origin, token: 'fixture-token', account: 'fixture-account' }, 60);
  const receipt = await seal(env, 'upload', { origin, account: 'fixture-account', kind: 'firmware', product_id: 7, filename: 'app.bin', file_size: 352, file_key: 'fixture/app.bin', s3_source: 'r2' }, 60);
  const calls = [], handle = makeCommunityHandler(async (url, init) => {
    calls.push({ url, init });
    if (url.includes('/api/firmware/list?')) return reply({ items: [], total: 0 });
    return reply({ id: 9, review_status: 'pending' });
  });
  const links = [{ platform: 'douyin', url: '抖音号 maker' }, { platform: 'instagram', url: 'https://github.com/maker' }];
  const result = await handle(new Request(origin + '/api/sugarat-community', { method: 'POST', headers: { Origin: origin, 'X-Sugarat-Account': 'fixture-account', Cookie: '__Host-sugarat_session=' + grant }, body: JSON.stringify({ method: 'POST', action: 'create-firmware', body: { receipt, version: '1.2.3', project: 'APP', md5: 'a'.repeat(32), sha256: 'b'.repeat(64), changelog: 'New version', isPublic: true, creatorLinks: links, companionUrl: 'https://games.example/christmas' } }) }), env);
  assert.equal(result.status, 200);
  assert.deepEqual(JSON.parse(calls.find(call => call.url.endsWith('/api/firmware/create')).init.body), { product_id: 7, version: '1.2.3', version_code: 10203, firmware_type: 'ota', flash_address: '0x10000', file_name: 'app.bin', file_size: 352, file_md5: 'a'.repeat(32), s3_key: 'fixture/app.bin', s3_source: 'r2', changelog: 'New version', is_forced: false, min_support_version: null, is_public: true, extra_info: { sha256: 'b'.repeat(64), app_project: 'APP', companion_url: 'https://games.example/christmas', creator_links: links } });
});

test('registration refuses a rejected duplicate on a later page without creating another version', async () => {
  const grant = await seal(env, 'session', { origin, token: 'fixture-token', account: 'fixture-account' }, 60);
  const receipt = await seal(env, 'upload', { origin, account: 'fixture-account', kind: 'firmware', product_id: 7, filename: 'app.bin', file_size: 352, file_key: 'fixture/app.bin', s3_source: 'r2' }, 60);
  let created = 0;
  const handle = makeCommunityHandler(async (url, init) => {
    const u = new URL(url);
    if (u.pathname === '/api/firmware/list') return reply({ items: u.searchParams.get('page') === '1' ? [{ version_code: 10000 }] : [{ version_code: 20000, review_status: 'rejected' }], total: 2 });
    if (u.pathname === '/api/firmware/create') { created++; return reply({ id: 100 }); }
    throw new Error('Unexpected endpoint');
  });
  const result = await handle(new Request(origin + '/api/sugarat-community', { method: 'POST', headers: { Origin: origin, 'X-Sugarat-Account': 'fixture-account', Cookie: '__Host-sugarat_session=' + grant }, body: JSON.stringify({ method: 'POST', action: 'create-firmware', body: { receipt, version: '2.0.0', project: 'APP', md5: 'a'.repeat(32), sha256: 'b'.repeat(64), changelog: 'Retry', isPublic: true } }) }), env);
  assert.equal(result.status, 409); const error = (await result.json()).error;
  assert.equal(error.code, 'FIRMWARE_VERSION_EXISTS'); assert.match(error.message, /Rejected versions are retained/); assert.equal(created, 0);
});

test('regional S3 upload addresses preserve signatures and stay restricted to the platform bucket', async () => {
  const { checkedStorage, putUpload } = await import('../src/web/platform-client.js');
  const url = 'https://s3.us-east-2.amazonaws.com/draft-user/bot/firmwares/app.bin?X-Amz-Signature=fixture%2Bsignature&part=1';
  for (const validate of [storageUrlForTest, checkedStorage]) assert.equal(await validate(url), url);
  for (const invalid of [url.replace('/draft-user/', '/another-bucket/'), url.replace('/draft-user/', '/draft-user-copy/'), url.replace('/draft-user/', '/draft-user%2F/'), url.replace('s3.us-east-2.amazonaws.com', 's3.us-east-2.amazonaws.com.evil.test'), url.replace('https:', 'http:'), url.replace('https://', 'https://name:secret@'), url.replace('.com/', '.com:444/')]) {
    assert.throws(() => checkedStorage(invalid), /Unrecognized/);
    await assert.rejects(() => storageUrlForTest(invalid), /Unrecognized/);
  }
  const original = globalThis.fetch; let sent;
  globalThis.fetch = async (address, init) => { sent = { address, init }; return new Response(null, { status: 200 }); };
  try { await putUpload(url, new Uint8Array([1, 2]), 'application/octet-stream', new AbortController().signal); }
  finally { globalThis.fetch = original; }
  assert.equal(sent.address, url); assert.equal(sent.init.method, 'PUT'); assert.equal(sent.init.credentials, 'omit'); assert.equal(sent.init.redirect, 'error');
});
async function storageUrlForTest(value) { return (await import('../server/platform/community.js')).storageUrl(value); }

test('the upload gateway issues receipts for regional S3 cover and firmware grants', async () => {
  const grant = await seal(env, 'session', { origin, token: 'fixture-token', account: 'fixture-account' }, 60);
  const base = 'https://s3.us-east-2.amazonaws.com/draft-user/bot/';
  const handle = makeCommunityHandler(async (url) => reply({ url: base + 'upload.bin?X-Amz-Signature=fixture%2Bsignature', file_url: base + 'products/covers/cover.jpg', file_key: 'bot/upload.bin', s3_source: 's3' }));
  for (const action of ['cover-grant', 'firmware-grant']) {
    const response = await handle(new Request(origin + '/api/sugarat-community', { method: 'POST', headers: { Origin: origin, 'X-Sugarat-Account': 'fixture-account', Cookie: '__Host-sugarat_session=' + grant }, body: JSON.stringify({ method: 'POST', action, body: { product_id: 7, filename: action === 'cover-grant' ? 'cover.jpg' : 'app.bin', file_size: 352 } }) }), env);
    assert.equal(response.status, 200); const data = (await response.json()).data;
    assert.equal(data.url, base + 'upload.bin?X-Amz-Signature=fixture%2Bsignature'); assert.ok(data.receipt);
  }
});

test('platform name validation is a definite rejection while upstream failures keep an unknown outcome', async () => {
  const { platformData } = await import('../server/platform/account.js');
  await assert.rejects(() => platformData(Response.json({ code: 1001, message: "('validateError', '产品名称 [test] 已存在')" })), error => error.code === 'PRODUCT_NAME_EXISTS' && error.status === 409 && /different title/.test(error.message));
  await assert.rejects(() => platformData(Response.json({ code: 1001, message: "('validateError', 'Category is invalid')" })), error => error.code === 'VALIDATION_ERROR' && error.status === 422 && error.message === 'Category is invalid');
  await assert.rejects(() => platformData(Response.json({ code: 1001, message: 'Invalid details' }, { status: 400 })), error => error.status === 400);
  await assert.rejects(() => platformData(Response.json({ code: 99, message: 'Storage failed' }, { status: 502 })), error => error.status === 502 && error.code === 'PLATFORM_ERROR');
});

test('save errors distinguish a rejected name from an unconfirmed product creation without retrying', async () => {
  const grant = await seal(env, 'session', { origin, token: 'fixture-token', account: 'fixture-account' }, 60);
  const draft = { saveDraft: true, name: 'test', description: '', category_id: 1, extra_info: { play: { content: '', requirements: '', testing: '', license: '', tags: [] } } };
  for (const [replyKind, status, outcome, code] of [['name', 409, 'rejected', 'PRODUCT_NAME_EXISTS'], ['network', 502, 'unknown', 'PLATFORM_UNAVAILABLE'], ['upstream', 502, 'unknown', 'PLATFORM_ERROR']]) {
    let saves = 0;
    const handle = makeCommunityHandler(async url => {
      if (url.endsWith('/api/product-hardwares/all')) return reply([{ id: 17, name: 'Sugarat' }]);
      if (url.endsWith('/api/product-categories/all')) return reply([{ id: 1, name: 'Music' }]);
      saves++;
      if (replyKind === 'network') throw new TypeError('Connection lost');
      return replyKind === 'name' ? Response.json({ code: 1001, message: "('validateError', '产品名称 [test] 已存在')" }) : Response.json({ code: 99, message: 'Temporary failure' }, { status: 502 });
    });
    const response = await handle(new Request(origin + '/api/sugarat-community', { method: 'POST', headers: { Origin: origin, 'X-Sugarat-Account': 'fixture-account', Cookie: '__Host-sugarat_session=' + grant }, body: JSON.stringify({ method: 'POST', action: 'save-product', body: draft }) }), env);
    assert.equal(response.status, status); const error = (await response.json()).error; assert.equal(error.outcome, outcome); assert.equal(error.code, code); assert.equal(saves, 1);
  }
});
