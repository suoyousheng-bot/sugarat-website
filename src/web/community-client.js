import { checkedCompanionUrl } from '../shared/personal-play-fields.js';
import { isFullFirmware, isLauncherPlay, launcherProject, launcherUsbOnly } from './firmware-kind.js';
import { readBot, productPage, versions, checkedStorage } from './platform-client.js';
import { onAccount } from './platform-account.js';
import { md5hex, sha, applicationIdentity, validateApplication } from './firmware-validation.js';
import { radioDemo, radioDemoId, radioBase, isRadioDemo, radioDemoPage } from './radio-demo.js';
export const repository = 'https://github.com/deotamade/sugarat-hardware-kit';
export const kitEntry = `${repository}/blob/main/AGENTS.md`;
export const handoff = `Read ${kitEntry} and get the complete kit from the main branch: git clone --branch main --single-branch ${repository}.git. For an existing checkout, verify the repository and branch first, preserve uncommitted changes, and clone main into a new directory if the checkout differs. Follow its Skill to develop an application for my Sugarat ESP32-S3 round badge based on the requirements I describe next. Check my existing project and environment, preserve my code, obtain my authorization before resetting the device or overwriting firmware, and report compilation, flashing and physical verification separately.`;
export const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
export const firmwareDownloadUrl = checkedStorage;
const products = new Map();
onAccount(() => products.clear());
const validId = value => /^[1-9]\d*$/.test(String(value)) && Number.isSafeInteger(Number(value));
const requestSignal = signal => AbortSignal.any([...(signal ? [signal] : []), AbortSignal.timeout(60000)]);
// Update device wording in older play descriptions while preserving source references and credits.
const brandDeviceText = value => typeof value === 'string'
  ? value.replace(/(?<![\w@./-])(?:(an)\s+)?(?:Sugarat(?:\s*\/\s*|\s+or\s+|\s+))?SDGOODS(?=\s+(?:V1|ESP32-S3|round(?:-screen)?|badges?|devices?)\b)/gi,
    (_, article) => article ? `${article[0]} Sugarat` : 'Sugarat')
  : '';
export const safeUrl = value => { try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''; } catch { return ''; } };
export function endpoint({ action, playId, versionId }) {
  if (action === 'options') return '/api/product-categories/all';
  if (action === 'package' && validId(versionId)) return `/api/firmware/${versionId}/download-url`;
  if (action === 'detail' && validId(playId)) return `/api/firmware/list?product_id=${playId}&page=1&page_size=100`;
  throw new Error('Unsupported community operation.');
}
export async function api(params, signal) {
  const data = await readBot(endpoint(params), signal);
  return params.action === 'options' ? { categories: data.map(c => ({ id: String(c.id), name: c.name })) } : data;
}
export function projectProduct(product) {
  if (!validId(product?.id) || typeof product.name !== 'string' || product.description != null && typeof product.description !== 'string') throw new Error('Invalid community product.');
  products.set(product.id, product);
  const play = product.extra_info?.play || {};
  const game = play.web_game;
  // Community authors can edit product metadata. Approve the specific product and destination together.
  const approvedCommunityGame = product.id === 83 && product.product_key === 'play-3294e952a0f3'
    && game?.url === 'https://instant-pulsar-muqal95.tmp.now/' && game.controller === 'sugarat_particle_controller';
  const gameUrl = (product.is_official === true || approvedCommunityGame)
    && typeof game?.controller === 'string' && /^[a-z0-9_-]{2,64}$/.test(game.controller)
    ? safeUrl(game.url) : '';
  return { bot: true, id: product.id, title: product.name, summary: brandDeviceText(product.description) || '', raw: product,
    author: { nickname: product.is_official ? 'Sugarat official' : `Creator #${product.user_id}` }, category: { id: String(product.category_id || ''), name: product.category_name || 'Uncategorized' },
    compatibleDevices: [{ id: product.hardware_id, name: brandDeviceText(product.hardware_name).replace(/^SDGOODS$/i, 'Sugarat') || 'Sugarat' }], latestVersion: null, versionCount: product.firmware_count,
    downloadCount: product.download_count, heatScore: 0, featured: play.featured === true, listed: play.listed !== false, coverUrl: safeUrl(product.icon_url),
    content: brandDeviceText(play.content) || '', requirements: brandDeviceText(play.requirements) || '', testing: brandDeviceText(play.testing) || '', license: play.license || '', sourceUrl: play.source_url || null,
    webGameUrl: gameUrl.startsWith('https://') ? gameUrl : null,
    canManage: product.can_manage_product === true, canUpload: product.can_upload_firmware === true };
}
export function validateCard(item) { if (!item || !validId(item.id) && !isRadioDemo(item) || typeof item.title !== 'string') throw new Error('Invalid community play.'); return item; }
export function validateDetail(item, playId) {
  validateCard(item);
  const file = item.publishedVersion?.firmware;
  if (String(item.id) !== String(playId) || !file || !Number.isSafeInteger(file.sizeBytes) || file.sizeBytes < 288 || file.sizeBytes > 0xfe0000 || typeof file.filename !== 'string'
    || !(file.sha256 === null && item.bot && /^[a-f0-9]{32}$/.test(file.md5) || /^[a-f0-9]{64}$/.test(file.sha256))) throw new Error('The community returned invalid release metadata.');
  return item;
}
export function communityVersions(rows, productId, launcher = false) {
  return rows.filter(row => row.product_id === Number(productId) && (!launcher || !isFullFirmware(row)) && row.is_published && (row.is_official || row.review_status === 'approved' || row.can_manage))
    .sort((a, b) => b.version_code - a.version_code || b.id - a.id);
}
export async function list(query = {}, signal) {
  if (!/^[1-9]\d*$/.test(query.pageSize || '20') || Number(query.pageSize || 20) > 50) throw new Error('Invalid page size.');
  const page = await productPage(query, signal);
  // `extra_info.play.listed: false` keeps a play (the launcher) out of discovery; the account's own list still shows it.
  const shown = page.items.filter(product => query.scope === 'mine' || product.extra_info?.play?.listed !== false);
  const items = shown.map(product => {
    const card = projectProduct(product);
    const launcher = isLauncherPlay(card);
    const latest = product.latest_firmware;
    const versionCount = query.scope === 'mine' ? product.firmware_count : product.public_firmware_count;
    const published = product.public_firmware_count > 0 && ['official', 'community'].includes(latest?.source);
    const latestVersion = published && validId(latest.id) && typeof latest.version === 'string' && (!launcher || !isFullFirmware(latest))
      ? { id: latest.id, version: latest.version } : null;
    const code = latestVersion && !launcher ? latest.download_code : null;
    return { ...card, versionCount: Number.isSafeInteger(versionCount) && versionCount >= 0 ? versionCount : 0, latestVersion,
      downloadCode: typeof code === 'string' && /^[0-9]{6}$/.test(code) ? code : null };
  });
  return { items, total: page.total - (page.items.length - shown.length), page: page.page, pageSize: page.page_size, hasMore: page.page * page.page_size < page.total };
}
export function approvedCompanionUrl(row) {
  if (row?.is_public !== true || row.is_published !== true || row.review_status !== 'approved') return null;
  try { return checkedCompanionUrl(row.extra_info?.companion_url); } catch { return null; }
}
export async function detail(playId, signal) {
  if (signal?.aborted) throw signal.reason;
  if (playId === radioDemoId) return structuredClone(radioDemo);
  if (!validId(playId)) throw new Error('Invalid play.');
  const rows = await versions(playId, signal);
  let product = products.get(Number(playId));
  if (!product) {
    const key = rows[0]?.product_key; if (!key) throw new Error('This play has no visible versions. Open it from My plays.');
    product = (await productPage({ q: key, pageSize: '100' }, signal)).items.find(row => row.id === Number(playId));
  }
  if (!product) throw new Error('This play is not visible on Sugarat.');
  const published = communityVersions(rows, playId, isLauncherPlay({ raw: product }));
  const releases = published.map(row => ({ bot: true, id: row.id, appProject: row.extra_info?.app_project || null, versionCode: row.version_code, firmwareType: row.firmware_type, flashAddress: row.flash_address, isPublic: row.is_public, version: row.version, releaseNotes: row.changelog, publishedAt: row.created_at,
      official: row.is_official, reviewStatus: row.review_status, canManage: row.can_manage, downloadCode: isLauncherPlay({ raw: product }) ? null : row.download_code,
      // The bot platform identifies Sugarat hardware. This is the website installer's explicit target configuration, not a bot product/revision ID.
      product: { id: 1, name: 'Sugarat round badge' }, hardwareRevision: { id: 1, name: 'Sugarat V1 · 32 MiB (confirm on device)' },
      firmware: { filename: row.file_name, sizeBytes: row.file_size, md5: row.file_md5, sha256: row.extra_info?.sha256 || null } }));
  const card = projectProduct(product);
  return { ...card, webGameUrl: card.webGameUrl ?? approvedCompanionUrl(published[0]), releases, allVersions: rows, versionCount: releases.length, latestVersion: releases[0] ? { id: releases[0].id, version: releases[0].version } : null, publishedVersion: releases[0] || null };
}
const publicRelease = row => row.isPublic && (row.official || row.reviewStatus === 'approved');
// The newest public launcher; manager-only and unreviewed launcher versions are never installed.
async function latestLauncherDetail(signal) {
  const product = (await productPage({ q: 'sugarat_launcher', pageSize: '100' }, signal)).items.map(projectProduct).find(isLauncherPlay);
  if (!product) throw new Error('The Sugarat launcher is not published in the community.');
  const fresh = await detail(product.id, signal), release = fresh.releases.find(publicRelease);
  if (!release) throw new Error('No public Sugarat launcher version is available.');
  fresh.publishedVersion = release; return fresh;
}
/** The launcher play with its newest public version selected, for installing the launcher itself. */
export const launcherPlay = signal => latestLauncherDetail(signal);
/** Download and validate the newest public community launcher for a multi-application install. */
export async function latestLauncher(signal, progress) {
  const play = await latestLauncherDetail(signal), bytes = await getPackage(play, signal, progress, { allowLauncherDownload: true });
  const identity = applicationIdentity(bytes);
  if (identity.project !== launcherProject) throw new Error('The community launcher download is not the Sugarat launcher.');
  return { bytes, identity, release: play.publishedVersion };
}
/** Stop a prepared launcher write when the newest public launcher has changed since the plan was reviewed. */
export async function assertLatestLauncher(selected, signal) {
  const latest = (await latestLauncherDetail(signal)).publishedVersion;
  if (latest.id !== selected.id || latest.version !== selected.version || latest.firmware.md5 !== selected.firmware.md5 || latest.firmware.sizeBytes !== selected.firmware.sizeBytes)
    throw new Error('A newer Sugarat launcher was published. Reconnect to review the installation again.');
}
export function coverUrl(play) { return isRadioDemo(play) ? play.coverUrl : safeUrl(play.coverUrl); }
export function cover(play, square = false) {
  return `<div class="live-cover${square ? ' live-cover-square' : ''}"><div class="live-bezel">${play.coverUrl ? `<img src="${esc(coverUrl(play))}" referrerpolicy="no-referrer" alt="${esc(play.title)} screen capture" width="360" height="360" loading="lazy">` : '<span class="live-no-cover">No cover provided</span>'}</div></div>`;
}
export function card(play, compact = false) {
  const downloadIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>';
  const heatIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19a9 9 0 1 1 16 0M12 13l4-5"/><circle cx="12" cy="15" r="1.5"/></svg>';
  const stats = play.demo ? '<span class="live-demo-label">Real firmware BIN · local test</span>' : `<span aria-label="${play.downloadCount} downloads">${downloadIcon}${(play.downloadCount || 0).toLocaleString()}</span><span aria-label="${play.bot ? `${play.versionCount} versions` : play.heatScore + ' heat'}">${play.bot ? `${play.versionCount} ${play.versionCount === 1 ? 'version' : 'versions'}` : heatIcon + play.heatScore.toLocaleString()}</span>`;
  const sharePlay = play.bot && play.raw.public_firmware_count > 0
    ? { id: play.id, title: play.title, summary: play.summary, coverUrl: play.coverUrl, compatibleDevices: play.compatibleDevices }
    : null;
  const share = sharePlay ? `<button type="button" class="live-card-share" data-card-share="${esc(JSON.stringify(sharePlay))}" aria-label="Share ${esc(play.title)}" title="Share"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m-4 4 4-4 4 4M8 11H5v10h14V11h-3"/></svg></button>` : '';
  return `<article class="live-card${compact ? ' live-card-compact' : ''}"><button type="button" class="live-card-open" data-play-id="${esc(play.id)}" aria-label="View ${esc(play.title)}"><div class="live-card-art">${cover(play)}<span class="live-origin-badge">${play.raw?.is_official ? 'Official' : 'Community'}</span>${play.bot ? '' : `<span class="live-version">${play.demo ? 'LOCAL TEST · ' : ''}${esc(play.latestVersion.version)}</span>`}</div><div class="live-card-copy"><h3>${esc(play.title)}</h3><p class="live-author">${esc(play.author.nickname)}<span aria-hidden="true"> · </span>${esc(play.category.name)}</p><p class="live-summary">${esc(play.summary)}</p>${isLauncherPlay(play) ? `<p class="live-launcher-note">USB cable installation only. Download codes cannot be used.</p>` : ''}<div class="live-card-footer"><div class="live-stats">${stats}</div><span class="live-device">${esc(play.compatibleDevices.map(d => d.name).join(' / '))}</span></div></div></button>${share}${isLauncherPlay(play) ? '<span class="live-launcher-badge">USB only</span>' : play.downloadCode ? `<button type="button" class="live-download-code" data-download-code="${esc(play.downloadCode)}" aria-label="Copy download code ${esc(play.downloadCode)}" title="Copy download code">${esc(play.downloadCode)}</button>` : ''}</article>`;
}
export async function getPackage(play, signal, progress = () => {}, options = {}) {
  validateDetail(play, play.id);
  const release = play.publishedVersion, file = release.firmware;
  const downloadSignal = AbortSignal.any([...(signal ? [signal] : []), AbortSignal.timeout(60000)]);
  options = { ...options, play };
  if (isRadioDemo(play)) return downloadFirmware(radioBase + file.filename, file, downloadSignal, progress, undefined, options);
  const latest = await detail(play.id, downloadSignal);
  const current = latest.releases.find(row => row.id === release.id);
  if (!current || current.version !== release.version || current.firmware.md5 !== file.md5 || current.firmware.sha256 && current.firmware.sha256 !== file.sha256 || current.firmware.sizeBytes !== file.sizeBytes || current.firmware.filename !== file.filename) throw new Error('This release changed. Reopen the play details.');
  const grant = await api({ action: 'package', versionId: release.id }, downloadSignal);
  if (grant.id !== release.id || grant.file_size !== file.sizeBytes || grant.file_md5 !== file.md5 || grant.file_name !== file.filename) throw new Error('Download does not match the selected version.');
  return downloadFirmware(firmwareDownloadUrl(grant.download_url), file, downloadSignal, progress, release, options);
}
async function downloadFirmware(url, file, signal, progress, release, options = {}) {
  const response = await fetch(url, { signal, mode: 'cors', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer' });
  if (!response.ok || !response.body) throw new Error('File service did not return a file.');
  if (Number(response.headers.get('Content-Length')) > file.sizeBytes) { await response.body.cancel(); throw new Error('The file exceeds its published size.'); }
  const reader = response.body.getReader(), chunks = [];
  let count = 0;
  try {
    while (true) {
      const { value, done } = await reader.read(); if (done) break;
      count += value.byteLength;
      if (count > file.sizeBytes) throw new Error('The file exceeds its published size.');
      chunks.push(value); progress(count, file.sizeBytes);
    }
  } finally { await reader.cancel(); reader.releaseLock(); }
  const bytes = new Uint8Array(count); let at = 0;
  for (const chunk of chunks) { bytes.set(chunk, at); at += chunk.length; }
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');
  if (bytes.length !== file.sizeBytes || file.sha256 && hash !== file.sha256 || file.md5 && md5hex(bytes) !== file.md5) throw new Error('Downloaded firmware failed its SHA-256 check.');
  if (!file.sha256) file.sha256 = hash; // Bind this transfer to the platform MD5; subsequent install uses its SHA-256 too.
  if (release?.bot) release.buildVersion = applicationIdentity(bytes).version; // Match desktop: platform release and embedded build versions are distinct.
  if (release) validateApplication(bytes, release, { allowLauncher: options.allowLauncherDownload === true });
  return bytes;
}
export async function copyPrompt(text, status, fallback) {
  try { await navigator.clipboard.writeText(text); status.textContent = 'Prompt copied. Paste it into your Agent, then describe what you want to build.'; }
  catch { status.textContent = 'Automatic copy is unavailable. Select and copy the prompt below.'; if (fallback) { fallback.hidden = false; fallback.value = text; fallback.focus(); fallback.select(); } }
}
