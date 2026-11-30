import { handleAccount } from '../server/platform/account.js';
import { handlePlatformCommunity } from '../server/platform/community.js';
import { handleCommerceRequest } from '../server/commerce-api.js';
import { vercelD1 } from './vercel-d1.mjs';

// The platform OAuth gateway registers a callback for each of these production origins.
const platformOrigins = new Set(['https://sugarat.ai', 'https://www.sugarat.ai', 'https://sugarat.vercel.app']);

export function createVercelHandler(environment = {}) {
  return async request => {
    const url = new URL(request.url), route = url.searchParams.get('__sugarat_route');
    if (route !== null) {
      if (!/^(?:[a-zA-Z0-9_-]+\/?)*$/.test(route)) return Response.json({ error: { code: 'invalid_route', message: 'Invalid API route.' } }, { status: 400 });
      url.pathname = '/api/' + route;
      url.searchParams.delete('__sugarat_route');
      request = new Request(url, request);
    }
    if (!['GET', 'HEAD', 'POST'].includes(request.method)) return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD, POST', 'Cache-Control': 'no-store' } });
    // No in-memory/temporary SQLite substitute: absent persistent services stay
    // unavailable instead of claiming that a form, login or order was saved.
    const env = { ...environment, DB: environment.DB || vercelD1(environment), APP_ORIGIN: environment.APP_ORIGIN || url.origin };
    const platformEnv = platformOrigins.has(url.origin) ? { ...env, APP_ORIGIN: url.origin } : env;
    const platform = await handleAccount(request, platformEnv) || await handlePlatformCommunity(request, platformEnv);
    if (platform) return platform;
    if (request.method === 'HEAD') {
      const response = await handleCommerceRequest(new Request(request, { method: 'GET' }), env);
      return new Response(null, response);
    }
    return handleCommerceRequest(request, env);
  };
}
