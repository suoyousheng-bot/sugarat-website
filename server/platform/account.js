// Website adaptation of ThinkReady's sugarat-account: gateway-owned PKCE and private token exchange.
import { callbackPage, callbackPageHeaders } from './callback-page.js';
export const BOT = 'https://bot.sugarat.ai';
const encoder = new TextEncoder(), decoder = new TextDecoder();
const now = () => Math.floor(Date.now() / 1000);
const b64 = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const un64 = text => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
export class PlatformError extends Error {
  constructor(message, status = 400, code = 'INVALID_REQUEST') { super(message); this.status = status; this.code = code; }
}
export const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
export function websiteOrigin(env) {
  const value = env.APP_ORIGIN || 'https://sugarat.vercel.app', url = new URL(value);
  if (url.origin !== value || (url.protocol !== 'https:' && !/^http:\/\/127\.0\.0\.1:57439$/.test(value))) throw new PlatformError('Invalid website origin.', 503);
  return value;
}
const cookieName = (request, purpose) => (new URL(request.url).protocol === 'https:' ? '__Host-' : '') + 'sugarat_' + purpose;
function cookie(request, purpose, value, seconds) {
  return `${cookieName(request, purpose)}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${seconds}${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`;
}
export async function seal(env, purpose, payload, seconds) {
  if (typeof env.SUGARAT_SESSION_SECRET !== 'string' || env.SUGARAT_SESSION_SECRET.length < 32) throw new PlatformError('Platform sign-in is not configured.', 503, 'AUTH_UNAVAILABLE');
  const key = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', encoder.encode(env.SUGARAT_SESSION_SECRET)), 'AES-GCM', false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const bytes = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: encoder.encode(purpose) }, key, encoder.encode(JSON.stringify({ ...payload, exp: now() + seconds })));
  const value = b64(iv) + '.' + b64(new Uint8Array(bytes));
  if (value.length > 3700) throw new PlatformError('The platform returned an oversized session.', 502);
  return value;
}
export async function unseal(env, purpose, value) {
  try {
    if (!value || value.length > 3700 || !env.SUGARAT_SESSION_SECRET) return null;
    const [iv, bytes, extra] = value.split('.'); if (extra) return null;
    const key = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', encoder.encode(env.SUGARAT_SESSION_SECRET)), 'AES-GCM', false, ['decrypt']);
    const payload = JSON.parse(decoder.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(iv), additionalData: encoder.encode(purpose) }, key, un64(bytes))));
    return payload.exp > now() && payload.origin === websiteOrigin(env) ? payload : null;
  } catch { return null; }
}
export function readCookie(request, purpose) {
  const name = cookieName(request, purpose) + '=';
  return (request.headers.get('Cookie') || '').split(';').map(v => v.trim()).find(v => v.startsWith(name))?.slice(name.length);
}
export async function session(request, env) { return unseal(env, 'session', readCookie(request, 'session')); }
export function requireSameOrigin(request, env) {
  if (request.headers.get('Origin') !== websiteOrigin(env) || request.headers.get('Sec-Fetch-Site') === 'cross-site') throw new PlatformError('Please use the Sugarat website to perform this action.', 403, 'ORIGIN_REJECTED');
}
export async function boundedJson(response, limit = 1048576) {
  const reader = response.body?.getReader(); if (!reader) throw new PlatformError('Empty platform response.', 502);
  let length = 0; const chunks = [];
  try {
    for (;;) { const part = await reader.read(); if (part.done) break; length += part.value.length; if (length > limit) throw new PlatformError('Platform response is too large.', 502); chunks.push(part.value); }
    const bytes = new Uint8Array(length); let offset = 0; for (const c of chunks) { bytes.set(c, offset); offset += c.length; }
    return JSON.parse(decoder.decode(bytes));
  } catch (error) { await reader.cancel().catch(() => {}); throw error instanceof PlatformError ? error : new PlatformError('Invalid platform response.', 502); }
}
export function rejected(response, body) {
  return response.status === 401 || ([1124, 1001124].includes(body?.code) && /token|登录|凭证|unauth|expired/i.test(body?.message || ''));
}
export async function platformData(response) {
  const body = await boundedJson(response);
  if (rejected(response, body)) throw new PlatformError('Please sign in to your Sugarat account again.', 401, 'AUTH_REQUIRED');
  if (!response.ok || body.code !== 0) {
    const message = typeof body.message === 'string' ? body.message.slice(0, 500) : '';
    const validation = body.code === 'validateError' || /^\(?\s*['"]?validateError['"]?\s*[, :]/u.test(message);
    const nameConflict = /产品名称.*(?:已存在|已经存在)|product name.*(?:already exists|already in use)/iu.test(message);
    if (nameConflict && (validation || response.ok || [400, 409, 422].includes(response.status))) throw new PlatformError('A play with this name already exists. Choose a different title, or open the existing play from My Plays.', 409, 'PRODUCT_NAME_EXISTS');
    if (validation) throw new PlatformError(message.replace(/^\(\s*['"]validateError['"]\s*,\s*['"]([\s\S]*)['"]\s*\)$/u, '$1'), 422, 'VALIDATION_ERROR');
  }
  if (!response.ok || body.code !== 0) throw new PlatformError(typeof body.message === 'string' ? body.message.slice(0, 500) : 'The platform request failed.', [400, 403, 404, 409, 422, 429].includes(response.status) ? response.status : 502, 'PLATFORM_ERROR');
  return body.data;
}
export function makeAccountHandler(send = fetch) {
  const upstream = (path, init = {}) => send(BOT + path, { ...init, redirect: 'manual', signal: AbortSignal.timeout(30000) });
  return async function handleAccount(request, env) {
    const url = new URL(request.url); if (!url.pathname.startsWith('/api/sugarat-account')) return null;
    const origin = websiteOrigin(env), callback = origin + '/api/sugarat-account/callback';
    try {
      if (url.pathname === '/api/sugarat-account/callback') {
        if (request.method !== 'GET') throw new PlatformError('Method not allowed.', 405);
        const attempt = await unseal(env, 'attempt', readCookie(request, 'attempt'));
        let outcome = 'invalid', grant;
        if (attempt?.state === url.searchParams.get('state') && attempt.redirectUri === callback && !url.searchParams.has('error') && url.searchParams.get('code')?.length <= 4096) {
          try {
            const data = await platformData(await upstream('/api-core/auth/oauth/callback', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(attempt.cookie ? { Cookie: attempt.cookie } : {}) }, body: JSON.stringify({ code: url.searchParams.get('code'), state: attempt.state, redirect_uri: callback }) }));
            if (typeof data?.token !== 'string' || !/^[\x21-\x7e]+$/.test(data.token)) throw new Error('Invalid grant');
            grant = await seal(env, 'session', { origin, token: data.token, account: crypto.randomUUID() }, 30 * 86400);
            outcome = 'success';
          } catch { outcome = 'failure'; }
        }
        const headers = new Headers(callbackPageHeaders);
        headers.append('Set-Cookie', cookie(request, 'attempt', '', 0));
        if (grant) headers.append('Set-Cookie', cookie(request, 'session', grant, 30 * 86400));
        // Use a clean result URL, keeping authorization codes out of the page and its history.
        if (grant) { headers.set('Location', attempt.returnTo || '/api/sugarat-account/result'); return new Response(null, { status: 303, headers }); }
        return new Response(callbackPage(outcome), { status: 400, headers });
      }
      if (url.pathname === '/api/sugarat-account/result') {
        const current = await session(request, env);
        return new Response(callbackPage(current ? 'success' : 'invalid'), { status: current ? 200 : 400, headers: callbackPageHeaders });
      }
      if (url.pathname !== '/api/sugarat-account') return json({ error: { code: 'NOT_FOUND', message: 'Not found.' } }, 404);
      if (request.method === 'GET') {
        const current = await session(request, env);
        if (!current) return json({ status: 'signed-out', account: null, available: typeof env.SUGARAT_SESSION_SECRET === 'string' && env.SUGARAT_SESSION_SECRET.length >= 32 });
        // The platform, rather than a client timer, decides whether a token is still usable.
        const profile = await platformData(await upstream('/api/auth/permissions', { headers: { 'X-Token': current.token, Authorization: `Bearer ${current.token}` } }));
        return json({ status: 'signed-in', account: current.account, permissions: Array.isArray(profile) ? profile.filter(x => typeof x === 'string') : [], available: true });
      }
      if (request.method !== 'POST') throw new PlatformError('Method not allowed.', 405);
      requireSameOrigin(request, env);
      const input = await boundedJson(request, 4096);
      if (input.action === 'sign-out' || input.action === 'cancel') {
        const headers = new Headers({ 'Cache-Control': 'no-store' });
        headers.append('Set-Cookie', cookie(request, 'attempt', '', 0));
        if (input.action === 'sign-out') headers.append('Set-Cookie', cookie(request, 'session', '', 0));
        return Response.json({ status: 'signed-out', account: null }, { headers });
      }
      if (input.action !== 'start') throw new PlatformError('Unsupported account action.');
      if (input.returnTo !== undefined && !['/#/play/mine', '/#/play/mine?upload=1', '/#/pair'].includes(input.returnTo)) throw new PlatformError('Invalid sign-in return page.');
      const configuration = await platformData(await upstream('/api-core/auth/oauth/config'));
      const authOrigin = new URL(configuration.auth_server_view_url).origin;
      if (new URL(authOrigin).protocol !== 'https:') throw new PlatformError('Invalid authorization configuration.', 502);
      const initialized = await upstream('/api-core/auth/oauth/login?' + new URLSearchParams({ redirect_uri: callback }));
      const target = new URL(initialized.headers.get('Location'));
      await initialized.body?.cancel();
      const q = target.searchParams, state = q.get('state');
      if (![302, 303, 307].includes(initialized.status) || target.origin !== authOrigin || target.pathname !== '/authorize' || target.username || target.password || target.hash || q.get('client_id') !== configuration.client_id || q.get('redirect_uri') !== callback || q.get('response_type') !== 'code' || q.get('code_challenge_method') !== 'S256' || !q.get('code_challenge') || !state || state.length > 1024) throw new PlatformError('Invalid platform authorization response.', 502);
      const cookieValues = initialized.headers.getSetCookie();
      const value = await seal(env, 'attempt', { origin, state, redirectUri: callback, ...(input.returnTo ? { returnTo: input.returnTo } : {}), cookie: cookieValues.map(v => v.split(';')[0]).join('; ') }, 300);
      return json({ status: 'waiting-browser', authorizeUrl: target.href }, 200, { 'Set-Cookie': cookie(request, 'attempt', value, 300) });
    } catch (error) {
      return json({ error: { code: error.code || 'PLATFORM_UNAVAILABLE', message: error instanceof PlatformError ? error.message : 'Could not reach the authorization service. Please try again.' } }, error.status || 502);
    }
  };
}
export const handleAccount = makeAccountHandler();
