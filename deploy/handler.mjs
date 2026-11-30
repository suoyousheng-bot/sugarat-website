const storefrontHeaders = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-cache',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

function methodNotAllowed(allowed) {
  return new Response('Method Not Allowed', {
    status: 405,
    headers: { Allow: allowed, 'Cache-Control': 'no-store' },
  });
}

export function createWorker({ storefront, handleCommerceRequest }) {
  return {
    async fetch(request, env) {
      const { pathname } = new URL(request.url);
      if (pathname === '/') {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          return methodNotAllowed('GET, HEAD');
        }
        return new Response(request.method === 'HEAD' ? null : storefront, {
          headers: storefrontHeaders,
        });
      }
      if (pathname === '/api' || pathname.startsWith('/api/')) {
        if (!['GET', 'HEAD', 'POST'].includes(request.method)) {
          return methodNotAllowed('GET, HEAD, POST');
        }
        // Next's original GET route also supplies HEAD. Keep that behavior here.
        if (request.method === 'HEAD') {
          const response = await handleCommerceRequest(new Request(request, { method: 'GET' }), env);
          return new Response(null, response);
        }
        return handleCommerceRequest(request, env);
      }
      // Preserve real asset 404s and explicit .html Playground URLs.
      return env.ASSETS.fetch(request);
    },
  };
}
