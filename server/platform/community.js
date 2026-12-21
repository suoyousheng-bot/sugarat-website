import { saycraft } from './saycraft.js';
import { maxPlatformCoverBytes, publicPlatformCover, trustedPlatformStorage } from '../../src/shared/platform-storage.js';
import { checkedCreatorLinks, checkedCompanionUrl, versionCodeInUse, duplicateVersionMessage } from '../../src/shared/personal-play-fields.js';
import { BOT, PlatformError, json, session, requireSameOrigin, boundedJson, platformData, seal, unseal } from './account.js';
const id = value => Number.isSafeInteger(Number(value)) && Number(value) > 0;
const string = (value, max, required = false) => { if (typeof value !== 'string' || value.length > max || required && !value.trim()) throw new PlatformError('Please check the required fields and text limits.'); return value.trim(); };
export function storageUrl(value) {
  let url; try { url = new URL(value); } catch { throw new PlatformError('Invalid storage address.', 502); }
  // The platform supplies these file URLs. File transfers omit platform credentials.
  if (!trustedPlatformStorage(url)) throw new PlatformError(`Unrecognized platform storage service (${url.protocol}//${url.hostname}${url.port ? ':' + url.port : ''}).`, 502);
  return url.href;
}

async function readPublicCover(request, url, send) {
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });
  const address = url.searchParams.get('url') || '';
  let target;
  try { target = new URL(address); } catch { return new Response(null, { status: 400 }); }
  if (address.length > 2048 || !publicPlatformCover(target)) return new Response(null, { status: 400 });
  let reader;
  try {
    const image = await send(target.href, { redirect: 'error', credentials: 'omit',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(7000)]) });
    const type = image.headers.get('Content-Type')?.split(';', 1)[0].trim().toLowerCase();
    reader = image.body?.getReader();
    if (!image.ok || !reader || !/^image\/(?:jpeg|png|webp|gif|avif)$/u.test(type ?? '')
        || Number(image.headers.get('Content-Length')) > maxPlatformCoverBytes) throw new Error('Invalid cover response');
    const chunks = [];
    let length = 0;
    for (;;) {
      const part = await reader.read();
      if (part.done) break;
      length += part.value.byteLength;
      if (length > maxPlatformCoverBytes) throw new Error('Cover is too large');
      chunks.push(part.value);
    }
    if (!length) throw new Error('Empty cover');
    return new Response(new Blob(chunks, { type }), { headers: {
      'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin',
    } });
  } catch {
    await reader?.cancel().catch(() => {});
    return new Response(null, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}

export function makeCommunityHandler(send = fetch) {
  return async (request, env) => {
    const requestUrl = new URL(request.url);
    if (requestUrl.pathname === '/api/sugarat-community-cover') return readPublicCover(request, requestUrl, send);
    if (requestUrl.pathname !== '/api/sugarat-community') return null;
    try {
      if (request.method !== 'POST') throw new PlatformError('Method not allowed.', 405);
      requireSameOrigin(request, env);
      const input = await boundedJson(request, 65536), method = input?.method || 'GET';
      if (method !== 'GET' && method !== 'POST') throw new PlatformError('Unsupported community operation.');
      const current = await session(request, env);
      const requireAccount = () => { if (!current) throw new PlatformError('Sign in to continue with your Sugarat account.', 401, 'AUTH_REQUIRED'); };
      if (method === 'POST') {
        requireAccount();
        if (request.headers.get('X-Sugarat-Account') !== current.account) throw new PlatformError('Your account changed. Reload before saving.', 409, 'ACCOUNT_CHANGED');
      }
      const call = async (path, method = 'GET', body, identity = current) => platformData(await send(BOT + path, {
        method, headers: { ...(identity ? { 'X-Token': identity.token, Authorization: `Bearer ${identity.token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
        ...(body ? { body: JSON.stringify(body) } : {}), redirect: 'error', signal: AbortSignal.timeout(30000),
      }));
      const hardware = async (read = call) => { const rows = await read('/api/product-hardwares/all'); const row = rows.find(v => v.name === 'Sugarat'); if (!row || !id(row.id)) throw new PlatformError('Sugarat hardware is unavailable.', 502); return row.id; };
      let data;
      if (method === 'GET') {
        if (typeof input?.path !== 'string' || input.path.length > 2048 || !input.path.startsWith('/api/')) throw new PlatformError('Unsupported community request.');
        const url = new URL(input.path, BOT);
        if (url.origin !== BOT || url.hash || url.username || url.password) throw new PlatformError('Unsupported community request.');
        const params = url.searchParams, allowed = [];
        const products = url.pathname === '/api/firmware/products';
        if (products) {
          allowed.push('scope', 'keyword', 'category_id', 'page', 'page_size', 'hardware_id');
          if (params.getAll('scope').length > 1 || !['all', 'official', 'community', 'mine'].includes(params.get('scope') || 'all')) throw new PlatformError('Invalid scope.');
        } else if (url.pathname === '/api/firmware/list') { allowed.push('product_id', 'page', 'page_size'); if (!id(params.get('product_id'))) throw new PlatformError('Invalid play.'); }
        else if (!['/api/product-categories/all', '/api/product-hardwares/all', '/api/products/quota'].includes(url.pathname) && !/^\/api\/firmware\/[1-9]\d*\/download-url$/.test(url.pathname)) throw new PlatformError('Unsupported community request.');
        if ([...params.keys()].some(key => !allowed.includes(key)) || params.has('page') && !id(params.get('page')) || params.has('page_size') && (!id(params.get('page_size')) || Number(params.get('page_size')) > 100) || (params.get('keyword') || '').length > 200 || params.has('category_id') && !id(params.get('category_id'))) throw new PlatformError('Invalid community filters.');
        const privateRead = url.pathname === '/api/products/quota' || products && params.get('scope') === 'mine';
        if (privateRead) requireAccount();
        let identity = current;
        const read = async path => {
          try { return await call(path, 'GET', undefined, identity); }
          catch (error) {
            if (privateRead || !identity || !(error instanceof PlatformError) || error.code !== 'AUTH_REQUIRED') throw error;
            identity = null;
            return call(path, 'GET', undefined, identity);
          }
        };
        if (products) params.set('hardware_id', String(await hardware(read)));
        data = await read(url.pathname + url.search);
        if (url.pathname.endsWith('/download-url')) storageUrl(data.download_url);
      } else if (['saycraft-view', 'saycraft-bind', 'saycraft-save', 'saycraft-unpair'].includes(input.action)) {
        data = await saycraft(call, input);
      } else if (input.action === 'save-product') {
        const body = input.body || {}, extra = body.extra_info?.play || {}, complete = body.saveDraft !== true;
        let creatorLinks, companionUrl;
        try { creatorLinks = checkedCreatorLinks(extra.creator_links); companionUrl = checkedCompanionUrl(extra.companion_url); }
        catch (error) { throw new PlatformError(error.message); }
        if (extra.tags !== undefined && (!Array.isArray(extra.tags) || extra.tags.length > 5)) throw new PlatformError('Use up to 5 tags.');
        const product = { name: string(body.name, 100, true), description: string(body.description, 500, complete), category_id: Number(body.category_id), hardware_id: await hardware(), chip_type: 'esp32-s3',
          extra_info: { play: { content: string(extra.content, 20000, complete), requirements: string(extra.requirements, 2000, complete), testing: string(extra.testing, 2000, complete), license: string(extra.license, 20, complete),
            tags: [...new Set((extra.tags || []).map(v => string(v, 20, true)))], source_url: extra.source_url ? string(extra.source_url, 500) : null, creator_links: creatorLinks, ...(extra.companion_url === undefined ? {} : { companion_url: companionUrl }), category: null } } };
        if (!id(product.category_id) || !(complete ? ['mit', 'apache', 'personal'] : ['', 'mit', 'apache', 'personal']).includes(product.extra_info.play.license)) throw new PlatformError('Choose a valid category and license.');
        if (extra.category != null) throw new PlatformError('Choose a category from the platform catalog.');
        const categories = await call('/api/product-categories/all');
        if (!Array.isArray(categories) || !categories.some(row => row.id === product.category_id)) throw new PlatformError('This category is no longer available. Refresh the category list.');
        if (extra.source_url) { let u; try { u = new URL(extra.source_url); } catch (error) { throw new PlatformError('Source URL must use HTTPS.'); } if (u.protocol !== 'https:' || u.username || u.password) throw new PlatformError('Source URL must use HTTPS.'); }
        if (body.coverReceipt) {
          const receipt = await unseal(env, 'upload', body.coverReceipt);
          if (receipt?.account !== current.account || receipt.kind !== 'cover') throw new PlatformError('Cover upload expired. Upload it again.');
          product.icon_url = receipt.file_url;
        }
        if (input.productId != null && !id(input.productId)) throw new PlatformError('Invalid play.');
        if (input.productId) {
          // Preserve fields not edited by the web form, including featured and other product metadata.
          const mine = await call('/api/firmware/products?' + new URLSearchParams({ scope: 'mine', hardware_id: String(product.hardware_id), keyword: string(body.originalKey || product.name, 200, true), page: '1', page_size: '100' }));
          const old = mine.items.find(row => row.id === Number(input.productId));
          if (!old) throw new PlatformError('Reload My plays before editing this play.', 409);
          product.extra_info = { ...old.extra_info, play: { ...old.extra_info?.play, ...product.extra_info.play } };
          data = await call('/api/products/' + input.productId, 'PUT', product);
        } else data = await call('/api/products', 'POST', { ...product, product_key: 'play-' + crypto.randomUUID().replaceAll('-', '').slice(0, 12) });
      } else if (input.action === 'cover-grant' || input.action === 'firmware-grant') {
        const body = input.body || {}, cover = input.action === 'cover-grant';
        if (!Number.isSafeInteger(body.file_size) || body.file_size < 1 || body.file_size > (cover ? 1048576 : 0xfe0000) || !cover && !id(body.product_id)) throw new PlatformError('Invalid upload size or play.');
        const payload = { filename: string(body.filename, 200, true), file_type: cover ? 'image/jpeg' : 'application/octet-stream', file_size: body.file_size, ...(!cover ? { product_id: Number(body.product_id) } : {}) };
        if (/[\/\\]/.test(payload.filename)) throw new PlatformError('Invalid filename.');
        data = await call(cover ? '/api/products/cover/presigned-put' : '/api/firmware/presigned-put', 'POST', payload);
        storageUrl(data.url); if (cover) storageUrl(data.file_url);
        data = { ...data, receipt: await seal(env, 'upload', { origin: env.APP_ORIGIN || 'https://sugarat.vercel.app', account: current.account, kind: cover ? 'cover' : 'firmware', ...payload,
          file_url: cover ? data.file_url : null, file_key: data.file_key, s3_source: data.s3_source }, 900) };
      } else if (input.action === 'create-firmware') {
        const body = input.body || {}, receipt = await unseal(env, 'upload', body.receipt);
        if (receipt?.account !== current.account || receipt.kind !== 'firmware') throw new PlatformError('Firmware upload expired. Upload it again.');
        const version = string(body.version, 40, true), match = /^(\d{1,4})\.(\d{1,2})\.(\d{1,2})(?:[-+][0-9A-Za-z.+-]*)?$/.exec(version);
        if (!match || !/^[a-f0-9]{32}$/.test(body.md5) || !/^[a-f0-9]{64}$/.test(body.sha256) || !/^[A-Za-z0-9_.-]{1,32}$/.test(body.project)) throw new PlatformError('Invalid firmware facts.');
        let creatorLinks, companionUrl;
        try { creatorLinks = checkedCreatorLinks(body.creatorLinks); companionUrl = checkedCompanionUrl(body.companionUrl); } catch (error) { throw new PlatformError(error.message); }
        if (body.project === 'SDGOODS_LAUNCHER') throw new PlatformError('The launcher is not a personal application.');
        const code = Number(match[1]) * 10000 + Number(match[2]) * 100 + Number(match[3]);
        let count = 0;
        for (let page = 1; ; page++) {
          const history = await call(`/api/firmware/list?product_id=${receipt.product_id}&page=${page}&page_size=100`);
          if (!Array.isArray(history?.items) || !Number.isSafeInteger(history.total)) throw new PlatformError('Could not check existing firmware versions.', 502);
          if (versionCodeInUse(history.items, code)) throw new PlatformError(duplicateVersionMessage(version), 409, 'FIRMWARE_VERSION_EXISTS');
          count += history.items.length;
          if (!history.items.length || count >= history.total) break;
        }
        data = await call('/api/firmware/create', 'POST', { product_id: receipt.product_id, version, version_code: code, firmware_type: 'ota', flash_address: '0x10000', file_name: receipt.filename,
          file_size: receipt.file_size, file_md5: body.md5, s3_key: receipt.file_key, s3_source: receipt.s3_source, changelog: string(body.changelog, 2000, true), is_forced: false, min_support_version: null,
          is_public: body.isPublic === true, extra_info: { sha256: body.sha256, app_project: body.project, ...(companionUrl ? { companion_url: companionUrl } : {}), ...(body.creatorLinks === undefined ? {} : { creator_links: creatorLinks }) } });
      } else if (input.action === 'request-public' && id(input.firmwareId)) data = await call(`/api/firmware/${input.firmwareId}`, 'PUT', { is_public: true });
      else if (input.action === 'delete-product' && id(input.productId)) data = await call(`/api/products/${input.productId}`, 'DELETE');
      else throw new PlatformError('Unsupported community operation.');
      return json({ data });
    } catch (error) { return json({ error: { code: error.code || 'PLATFORM_UNAVAILABLE', message: error instanceof PlatformError ? error.message : 'The community service could not complete the request. Refresh before retrying a save.', outcome: error instanceof PlatformError && [400, 401, 403, 404, 409, 422, 429].includes(error.status) ? 'rejected' : 'unknown' } }, error.status || 502); }
  };
}
export const handlePlatformCommunity = makeCommunityHandler();
