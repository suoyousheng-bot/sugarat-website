import { takeUploadedPlay } from './personal-publication-result.js';
/** Account-owned plays and all firmware versions, independent of public discovery. */
import { accountState, refreshAccount, onAccount, redirectToSignIn } from './platform-account.js';
import { productPage, readBot, writeBot, checkedStorage } from './platform-client.js';
import { esc, safeUrl } from './community-client.js';
import { createPlay, modal } from './community-ui.js';
import { openEditor } from './platform-editor.js';

export const personalFilters = [['all', 'All'], ['draft', 'Drafts'], ['private', 'Private'], ['review', 'In review'], ['published', 'Published'], ['changes', 'Needs changes']];
/** The newest uploaded version determines the personal card status. */
export function personalStatus(rows) {
  const latest = [...rows].sort((a, b) => b.id - a.id)[0];
  if (!latest) return 'draft';
  if (latest.is_official || latest.review_status === 'approved') return 'published';
  return latest.review_status === 'pending' ? 'review' : latest.review_status === 'rejected' ? 'changes' : 'private';
}
const labels = { ...Object.fromEntries(personalFilters), draft: 'Draft' };
const autoKey = 'sugarat.my-plays.authorization';
const uploadIcon = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/></svg>';
export function personalMarkup() {
  return `<article class="personal-plays" data-personal-plays><nav class="personal-nav" aria-label="Play navigation"><a href="#/play">Explore Plays</a><a href="#/play/mine" aria-current="page">My Plays</a></nav><section class="personal-heading"><div><p class="personal-eyebrow">YOUR IDEAS, YOUR PLAYS</p><h1>My Plays.</h1><p>Your creations, firmware versions, and releases — all in one place.</p></div><div class="personal-heading-actions"><button type="button" class="personal-secondary" data-personal-create aria-haspopup="dialog">Make Your Own Play</button><button type="button" class="personal-primary" data-personal-upload>＋ Upload Firmware</button></div></section><div class="personal-upload-notice" role="status" hidden><span data-upload-notice></span><button type="button" data-dismiss-upload-notice aria-label="Dismiss upload confirmation">×</button></div><section class="personal-library" aria-label="Your plays"><div class="personal-toolbar"><div class="personal-filters" role="group" aria-label="Publication status"></div><label class="personal-search"><span aria-hidden="true">⌕</span><input type="search" placeholder="Search my plays…" aria-label="Search my plays"></label><button type="button" class="personal-refresh" data-personal-refresh aria-label="Refresh my plays">↻</button></div><p class="personal-message" role="status" aria-live="polite"></p><div class="personal-grid" aria-busy="true"></div></section></article>`;
}
/** Read every manageable version without applying public-discovery filters. */
export async function personalVersions(id, signal) {
  const rows = [];
  for (let page = 1; ; page++) {
    const value = await readBot(`/api/firmware/list?product_id=${id}&page=${page}&page_size=100`, signal);
    if (!Array.isArray(value?.items) || !Number.isSafeInteger(value.total)) throw new Error('Invalid firmware list.');
    rows.push(...value.items);
    if (!value.items.length || rows.length >= value.total) return rows;
  }
}
/** Follow every product and firmware page; limit simultaneous version reads. */
export async function personalInventory(signal) {
  const products = [];
  for (let page = 1; ; page++) {
    const result = await productPage({ scope: 'mine', page: String(page), pageSize: '100' }, signal);
    products.push(...result.items);
    if (!result.items.length || products.length >= result.total) break;
  }
  let next = 0;
  const result = new Array(products.length);
  await Promise.all(Array.from({ length: Math.min(4, products.length) }, async () => {
    while (next < products.length) {
      const index = next++, product = products[index];
      const rows = (await personalVersions(product.id, signal)).filter(row => row.product_id === product.id && row.can_manage).sort((a, b) => b.id - a.id);
      result[index] = { product, versions: rows, status: personalStatus(rows) };
    }
  }));
  return result;
}
function playCard(play) {
  const { product, versions: rows, status } = play, latest = rows[0];
  const cover = safeUrl(product.icon_url), code = rows.find(row => /^[0-9]{6}$/.test(row.download_code || ''))?.download_code;
  const caption = status === 'review' ? 'Waiting for review' : status === 'changes' ? 'View review feedback' : '';
  return `<article class="personal-card"><button type="button" class="personal-cover" data-personal-view="${product.id}" aria-label="View ${esc(product.name)}">${cover ? `<img src="${esc(cover)}" alt="" loading="lazy" width="300" height="300">` : '<span class="personal-cover-empty" aria-hidden="true">✦</span>'}</button><div class="personal-card-body"><div class="personal-card-title"><h2>${esc(product.name)}</h2><span class="personal-status personal-status-${status}">${labels[status]}</span></div><p class="personal-card-meta">${uploadIcon}<span>${latest ? `v${esc(latest.version)} · ${esc(product.chip_type || 'ESP32-S3')}` : 'No firmware yet'}${code ? ` · Code ${esc(code)}` : ''}</span></p>${caption ? `<p class="personal-card-caption">${caption}</p>` : ''}<div class="personal-card-actions"><button type="button" data-personal-view="${product.id}">View play</button><button type="button" data-personal-edit="${product.id}" ${status === 'review' ? 'disabled title="This version is awaiting review"' : ''}>${latest ? 'Edit / new version' : 'Continue draft'}</button>${status === 'draft' ? `<button type="button" class="personal-delete-action" data-personal-delete="${product.id}">Delete draft</button>` : ''}</div></div></article>`;
}
export function mountPersonalPlays(root) {
  const lifetime = new AbortController(), filters = root.querySelector('.personal-filters'), grid = root.querySelector('.personal-grid');
  const message = root.querySelector('.personal-message'), search = root.querySelector('input'), upload = root.querySelector('[data-personal-upload]');
  const notice = root.querySelector('.personal-upload-notice');
  let rows = [], filter = 'all', identity, request, detail, confirmation, development, authorizing = false, ready = false;
  const active = () => root.isConnected && !lifetime.signal.aborted;
  function counts(loaded) {
    filters.innerHTML = personalFilters.map(([key, label]) => `<button type="button" data-personal-filter="${key}" aria-pressed="${filter === key}">${label}<span>${loaded ? rows.filter(row => key === 'all' || row.status === key).length : '–'}</span></button>`).join('');
  }
  function showUploadResult() {
    const result = takeUploadedPlay(identity);
    if (!result) return;
    filter = 'all'; search.value = '';
    const state = result.reviewStatus === 'pending' ? 'Waiting for review.' : !result.isPublic ? 'Only visible to you.' : '';
    root.querySelector('[data-upload-notice]').textContent = `Firmware v${result.version} uploaded. ${state}`.trim();
    notice.hidden = false;
  }
  function skeleton() {
    grid.innerHTML = Array.from({ length: 6 }, () => '<div class="personal-card personal-skeleton" aria-hidden="true"><div></div><p></p><p></p></div>').join('');
    grid.setAttribute('aria-busy', 'true');
  }
  function signedOut() {
    ready = false; rows = []; counts(false); grid.setAttribute('aria-busy', 'false');
    grid.innerHTML = '<section class="personal-empty"><span aria-hidden="true">✦</span><h2>Your plays start here.</h2><p>Connect your Sugarat account to see your plays from the website and Sugarat IDE.</p><button type="button" class="personal-primary" data-personal-signin>Continue to sign in</button></section>';
    message.textContent = '';
  }
  function render() {
    counts(true);
    const q = search.value.trim().toLowerCase();
    const shown = rows.filter(row => (filter === 'all' || row.status === filter) && `${row.product.name} ${row.product.description || ''}`.toLowerCase().includes(q));
    grid.innerHTML = shown.length ? shown.map(playCard).join('') : `<section class="personal-empty"><span aria-hidden="true">＋</span><h2>${rows.length ? 'No matching plays.' : 'Make something yours.'}</h2><p>${rows.length ? 'Try another search or status.' : 'Upload your first firmware, or save an idea as a draft. Your plays will appear here.'}</p><button type="button" class="personal-primary" ${rows.length ? 'data-personal-clear' : 'data-personal-upload'}>${rows.length ? 'Clear filters' : '＋ Upload Firmware'}</button></section>`;
    grid.setAttribute('aria-busy', 'false');
    message.textContent = `${shown.length} ${shown.length === 1 ? 'play' : 'plays'}${q || filter !== 'all' ? ' shown' : ' in your library'}`;
  }
  async function authorize(forUpload = false) {
    if (authorizing || !active()) return;
    authorizing = true; message.textContent = 'Taking you to Sugarat authorization…'; upload.disabled = true;
    try { sessionStorage.setItem(autoKey, '1'); } catch { /* Storage is optional; the redirect is owned by this page. */ }
    try { await redirectToSignIn(forUpload); }
    catch (error) { if (active()) { message.textContent = error.message; authorizing = false; upload.disabled = false; } }
  }
  async function load() {
    if (!identity || !active()) return;
    request?.abort(); request = new AbortController();
    const signal = AbortSignal.any([request.signal, lifetime.signal]), owner = identity;
    if (!ready) skeleton();
    message.textContent = 'Loading your plays…';
    try {
      const result = await personalInventory(signal);
      if (signal.aborted || owner !== identity || !active()) return;
      rows = result; ready = true; render();
    } catch (error) {
      if (signal.aborted || owner !== identity || !active()) return;
      grid.setAttribute('aria-busy', 'false');
      if (!ready) grid.innerHTML = '<section class="personal-empty"><h2>Couldn’t load your plays.</h2><p>Your saved plays have not been changed.</p><button type="button" class="personal-primary" data-personal-refresh>Try again</button></section>';
      message.textContent = error.message;
    }
  }
  function sync(state) {
    if (!active() || state.account === identity) return;
    identity = state.account; request?.abort(); detail?.close(); confirmation?.close(); rows = []; ready = false; notice.hidden = true; root.querySelector('[data-upload-notice]').textContent = '';
    if (identity) { try { sessionStorage.removeItem(autoKey); } catch { /* Optional automatic-login marker. */ } showUploadResult(); counts(false); void load(); }
    else { takeUploadedPlay(null); signedOut(); }
  }
  function deleteDraft(play) {
    if (play.status !== 'draft' || confirmation?.isConnected) return;
    const owner = identity;
    const dialog = confirmation = modal(`<div class="live-dialog-body"><p class="personal-eyebrow">MY PLAYS / DRAFT</p><h2>Delete this draft?</h2><p><strong>${esc(play.product.name)}</strong> will be permanently removed from your Sugarat account.</p><p>This cannot be undone.</p><p role="alert" data-delete-status></p><div class="personal-delete-actions"><button type="button" class="dev-button dev-border" data-keep-draft>Keep draft</button><button type="button" class="dev-button personal-delete-confirm" data-delete-draft>Delete draft</button></div></div>`, 'personal-delete-dialog', { title: 'Delete draft' });
    const operation = new AbortController(), keep = dialog.querySelector('[data-keep-draft]'), confirm = dialog.querySelector('[data-delete-draft]'), close = dialog.querySelector('.live-dialog-close'), status = dialog.querySelector('[data-delete-status]');
    let pending = false;
    dialog.addEventListener('close', () => operation.abort(), { once: true });
    dialog.addEventListener('cancel', event => { if (pending) event.preventDefault(); });
    dialog.addEventListener('click', event => { if (pending && event.target === dialog) { event.preventDefault(); event.stopImmediatePropagation(); } }, true);
    keep.onclick = () => dialog.close();
    confirm.onclick = async () => {
      if (pending || owner !== identity || !active()) return;
      pending = true; confirm.disabled = keep.disabled = close.disabled = true;
      status.textContent = 'Checking the saved draft…';
      try {
        const versions = await personalVersions(play.product.id, operation.signal);
        if (owner !== identity || operation.signal.aborted) return;
        if (versions.length) throw new Error('This play now has firmware versions. Refresh My Plays to see its current state.');
        status.textContent = 'Deleting the draft…';
        await writeBot('delete-product', { productId: play.product.id }, operation.signal);
        if (owner !== identity || operation.signal.aborted || !active()) return;
        rows = rows.filter(row => row.product.id !== play.product.id); render();
        dialog.close(); detail?.close();
        window.dispatchEvent(new Event('sugarat:plays-changed'));
      } catch (error) {
        if (!operation.signal.aborted && owner === identity) {
          status.textContent = `${error.message} Refresh My Plays to check the saved state before retrying.`;
          const refresh = document.createElement('button'); refresh.type = 'button'; refresh.className = 'dev-button dev-border'; refresh.textContent = 'Refresh My Plays'; refresh.onclick = () => { dialog.close(); void load(); }; status.append(refresh);
        }
      } finally { pending = false; keep.disabled = close.disabled = false; }
    };
  }
  function showDetails(play) {
    const owner = identity, { product, versions: releases, status } = play;
    detail = modal(`<div class="live-dialog-body personal-detail"><p class="personal-eyebrow">MY PLAYS / ${labels[status].toUpperCase()}</p><h2>${esc(product.name)}</h2><p>${esc(product.description || '')}</p><button type="button" class="personal-primary" data-edit-detail ${status === 'review' ? 'disabled' : ''}>${releases.length ? 'Edit play / Upload new version' : 'Continue draft'}</button>${status === 'draft' ? '<button type="button" class="dev-button dev-border personal-delete-action" data-delete-detail>Delete draft</button>' : ''}<h3>Firmware versions</h3>${releases.length ? releases.map(row => `<section class="personal-version"><div><strong>v${esc(row.version)}</strong><span class="personal-status personal-status-${personalStatus([row])}">${labels[personalStatus([row])]}</span></div><p>${esc(row.changelog || 'No release notes provided.')}</p>${row.review_remark ? `<p class="personal-review-note">Review feedback: ${esc(row.review_remark)}</p>` : ''}<p>${esc(row.file_name || '')}${row.download_code ? ` · Code ${esc(row.download_code)}` : ''}</p><div class="personal-version-actions"><button type="button" class="dev-button dev-border" data-version-download="${row.id}">Download BIN</button>${!row.is_public && row.id === releases[0]?.id && status === 'private' ? `<button type="button" class="dev-button dev-border" data-version-public="${row.id}">Submit for public review</button>` : ''}</div></section>`).join('') : '<p>No firmware uploaded yet. Continue editing to upload your first version.</p>'}<p role="status" data-detail-status></p></div>`, 'personal-detail-dialog', { title: product.name });
    const dialog = detail, operation = new AbortController();
    dialog.addEventListener('close', () => operation.abort(), { once: true });
    dialog.querySelector('[data-delete-detail]')?.addEventListener('click', () => deleteDraft(play));
    dialog.querySelector('[data-edit-detail]').onclick = () => { dialog.close(); void openEditor(product); };
    dialog.addEventListener('click', async event => {
      const button = event.target.closest('[data-version-download],[data-version-public]');
      if (!button || owner !== identity) return;
      button.disabled = true;
      const statusNode = dialog.querySelector('[data-detail-status]');
      try {
        if (button.dataset.versionDownload) {
          const ticket = await readBot(`/api/firmware/${button.dataset.versionDownload}/download-url`, operation.signal);
          if (owner !== identity || operation.signal.aborted) return;
          const link = document.createElement('a'); link.href = checkedStorage(ticket.download_url); link.textContent = 'Download ready — save BIN'; link.className = 'dev-button dev-border'; link.rel = 'noreferrer'; link.target = '_blank';
          statusNode.replaceChildren(link);
        } else {
          await writeBot('request-public', { firmwareId: Number(button.dataset.versionPublic) }, operation.signal);
          if (owner !== identity || operation.signal.aborted) return;
          dialog.close(); await load();
        }
      } catch (error) { if (!operation.signal.aborted && owner === identity) statusNode.textContent = error.message; }
      finally { button.disabled = false; }
    });
  }
  const unsubscribe = onAccount(sync);
  root.addEventListener('click', event => {
    const button = event.target.closest('button'); if (!button) return;
    if (button.hasAttribute('data-dismiss-upload-notice')) { notice.hidden = true; return; }
    if (button.hasAttribute('data-personal-create')) { development = createPlay({ developmentOnly: true }); return; }
    if (button.hasAttribute('data-personal-signin')) return void authorize();
    if (button.hasAttribute('data-personal-upload')) { if (!identity) return void authorize(true); return void openEditor(); }
    if (button.hasAttribute('data-personal-refresh')) { void refreshAccount().then(state => { sync(state); if (state.account) void load(); }).catch(error => { if (active()) message.textContent = error.message; }); return; }
    if (button.hasAttribute('data-personal-clear')) { search.value = ''; filter = 'all'; if (ready) render(); }
    if (button.hasAttribute('data-personal-filter')) { filter = button.dataset.personalFilter; if (ready) render(); }
    const play = rows.find(row => String(row.product.id) === (button.dataset.personalView || button.dataset.personalEdit || button.dataset.personalDelete));
    if (play) { if (button.dataset.personalDelete) deleteDraft(play); else if (button.dataset.personalEdit) void openEditor(play.product); else showDetails(play); }
  }, { signal: lifetime.signal });
  root.addEventListener('error', event => {
    if (event.target instanceof HTMLImageElement && event.target.closest('.personal-cover')) {
      const fallback = document.createElement('span'); fallback.className = 'personal-cover-empty'; fallback.textContent = '✦'; fallback.setAttribute('aria-hidden', 'true'); event.target.replaceWith(fallback);
    }
  }, { capture: true, signal: lifetime.signal });
  search.addEventListener('input', () => { if (ready) render(); }, { signal: lifetime.signal });
  window.addEventListener('sugarat:plays-changed', () => { if (active()) { showUploadResult(); void load(); } }, { signal: lifetime.signal });
  counts(false); skeleton(); message.textContent = 'Checking your Sugarat account…';
  void refreshAccount().then(state => {
    if (!active()) return;
    sync(state);
    const uploadRequested = new URLSearchParams(location.hash.split('?')[1] || '').get('upload') === '1';
    if (!state.account) {
      let attempted = false; try { attempted = sessionStorage.getItem(autoKey) === '1'; } catch { /* Continue without persistent storage. */ }
      if (!attempted) void authorize(uploadRequested);
    } else if (uploadRequested) { history.replaceState(history.state, '', '#/play/mine'); void openEditor(); }
  }).catch(error => { if (active()) { signedOut(); message.textContent = error.message; } });
  return () => { lifetime.abort(); request?.abort(); unsubscribe(); detail?.close(); confirmation?.close(); development?.close(); rows = []; };
}
