import { versionCodeInUse, duplicateVersionMessage } from '../shared/personal-play-fields.js';
import { accountState, requireSignIn, refreshAccount } from './platform-account.js';
export async function bot(operation, signal) {
  const response = await fetch('/api/sugarat-community', { method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal: AbortSignal.any([...(signal ? [signal] : []), AbortSignal.timeout(60000)]),
    headers: { 'Content-Type': 'application/json', 'X-Sugarat-Account': accountState().account || '' }, body: JSON.stringify(operation) });
  const body = await response.json();
  if (!response.ok) { const error = new Error(body.error?.message || 'The community request failed.'); error.code = body.error?.code; if (response.status === 401) { requireSignIn(); } if (response.status === 409) void refreshAccount().catch(() => {}); throw error; }
  return body.data;
}
export const readBot = (path, signal) => bot({ method: 'GET', path }, signal);
export const writeBot = (action, fields, signal) => bot({ method: 'POST', action, ...fields }, signal);
export async function productPage(query = {}, signal) {
  const q = new URLSearchParams({ scope: query.scope || 'all', page: query.page || '1', page_size: query.pageSize || '20' });
  if (query.q) q.set('keyword', query.q);
  if (query.categoryId) q.set('category_id', query.categoryId);
  const result = await readBot('/api/firmware/products?' + q, signal);
  if (!Array.isArray(result?.items) || !Number.isSafeInteger(result.total) || !Number.isSafeInteger(result.page_size) || result.page_size < 1) throw new Error('Invalid community page.');
  return result;
}
export const versions = async (id, signal) => (await readBot(`/api/firmware/list?product_id=${id}&page=1&page_size=100`, signal)).items;
export function checkedStorage(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.port || !['draft-user.s3.us-east-2.amazonaws.com', 'bot.sugarat.ai', 'pub-e9213ff7ca1945e29da8264df7d7b5df.r2.dev', '48badfe5cd1e197e14f288aa45ef8b04.r2.cloudflarestorage.com'].includes(url.hostname)) throw new Error('Unrecognized firmware storage service.');
  return url.href;
}
export async function putUpload(url, bytes, type, signal) {
  const response = await fetch(checkedStorage(url), { method: 'PUT', body: bytes, headers: { 'Content-Type': type }, credentials: 'omit', mode: 'cors', redirect: 'error', referrerPolicy: 'no-referrer', signal });
  if (!response.ok) throw new Error(`Storage upload failed (${response.status}). The version has not been submitted.`);
}

/** Check every version page, including rejected records, before a creator uploads another BIN. */
export async function verifyNewVersion(productId, facts, signal) {
  if (!productId) return;
  let count = 0;
  for (let page = 1; ; page++) {
    const result = await readBot(`/api/firmware/list?product_id=${productId}&page=${page}&page_size=100`, signal);
    if (!Array.isArray(result?.items) || !Number.isSafeInteger(result.total)) throw new Error('Could not check existing firmware versions. Try again.');
    if (versionCodeInUse(result.items, facts.versionCode)) {
      const error = new Error(duplicateVersionMessage(facts.version)); error.code = 'FIRMWARE_VERSION_EXISTS'; throw error;
    }
    count += result.items.length;
    if (!result.items.length || count >= result.total) return;
  }
}
