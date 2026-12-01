import { categoryPresets, creatorPlatforms, checkedCreatorLinks, checkedCategory } from '../shared/personal-play-fields.js';
import { isLauncherPlay, launcherUsbOnly } from './firmware-kind.js';
import { modal } from './community-ui.js';
import { esc, detail } from './community-client.js';
import { accountState, refreshAccount, redirectToSignIn, onAccount } from './platform-account.js';
import { readBot, writeBot, versions, putUpload } from './platform-client.js';
import { applicationIdentity, validateApplication, sha, md5hex } from './firmware-validation.js';
const licenses = [['', 'Choose a license'], ['mit', 'MIT'], ['apache', 'Apache 2.0'], ['personal', 'Personal use']];
export async function inspectUpload(file) {
  if (!file || file.size < 288 || file.size > 0xfe0000 || !/^[^/\\]{1,200}\.bin$/i.test(file.name)) throw new Error('Choose an ESP32-S3 application BIN, up to 15.875 MiB.');
  const bytes = new Uint8Array(await file.arrayBuffer()), identity = applicationIdentity(bytes), hash = sha(bytes);
  if (identity.project === 'SDGOODS_LAUNCHER') throw new Error('Upload an application BIN; the launcher is not a personal play.');
  validateApplication(bytes, { version: identity.version, firmware: { sizeBytes: bytes.length, sha256: hash } });
  const match = /^(\d{1,4})\.(\d{1,2})\.(\d{1,2})(?:[-+][0-9A-Za-z.+-]*)?$/.exec(identity.version);
  if (!match) throw new Error('Set the firmware PROJECT_VER to MAJOR.MINOR.PATCH and rebuild.');
  return { bytes, project: identity.project, version: identity.version, versionCode: Number(match[1]) * 10000 + Number(match[2]) * 100 + Number(match[3]), sha256: hash, md5: md5hex(bytes) };
}
async function cropCover(file) {
  if (!file || !file.size || file.size > 5242880 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choose a PNG, JPEG or WebP cover up to 5 MB.');
  const bitmap = await createImageBitmap(file);
  if (bitmap.width * bitmap.height > 8192 * 8192) { bitmap.close(); throw new Error('Cover image dimensions are too large.'); }
  try {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 300;
    const context = canvas.getContext('2d'), side = Math.min(bitmap.width, bitmap.height);
    context.fillStyle = '#fff'; context.fillRect(0, 0, 300, 300);
    context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 300, 300);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .88)); if (!blob) throw new Error('Could not prepare the cover.'); return blob;
  } finally { bitmap.close(); }
}
export async function openEditor(product) {
  try { await refreshAccount(); } catch { /* The sign-in action explains an unavailable account service. */ }
  if (accountState().status !== 'signed-in') {
    try { await redirectToSignIn(true); }
    catch (error) { modal(`<div class="live-dialog-body"><h2>Couldn’t start sign-in.</h2><p role="alert">${esc(error.message)}</p><a class="dev-button dev-dark" href="/#/play/mine">Open My Plays</a></div>`); }
    return;
  }
  const raw = product?.raw || product, play = raw?.extra_info?.play || {}, account = accountState().account;
  let productId = raw?.id, originalKey = raw?.product_key, busy = false, uncertain = false, hasCover = Boolean(raw?.icon_url);
  const creatorRows = Array.from({ length: 3 }, (_, index) => { const link = play.creator_links?.[index] || {}; return `<div class="platform-creator-row"><select name="creatorPlatform${index}" aria-label="Creator link ${index + 1} platform"><option value="">Choose platform</option>${Object.keys(creatorPlatforms).map(key => `<option value="${key}" ${link.platform === key ? 'selected' : ''}>${key === 'x' ? 'X / Twitter' : key[0].toUpperCase() + key.slice(1)}</option>`).join('')}</select><input name="creatorUrl${index}" aria-label="Creator link ${index + 1} URL" maxlength="500" placeholder="https://…" value="${esc(link.url || '')}"></div>`; }).join('');
  const input = (name, label, value, max, required = true, textarea = false) => `<label>${label}${textarea ? `<textarea name="${name}" maxlength="${max}" ${required ? 'required' : ''} rows="${max > 2000 ? 6 : 3}">${esc(value || '')}</textarea>` : `<input name="${name}" maxlength="${max}" value="${esc(value || '')}" ${required ? 'required' : ''}>`}</label>`;
  const dialog = modal(`<div class="live-dialog-body"><p class="dev-eyebrow">MY PLAYS / SUGARAT PLATFORM</p><h2>${productId ? 'Edit your play.' : 'Share a new play.'}</h2><p>One play, multiple firmware versions. Public releases enter platform review.</p><form class="platform-play-form">${input('title', 'Title · up to 100 characters', raw?.name, 100)}${input('summary', 'Summary · up to 500 characters', raw?.description, 500, true, true)}<label>Category<select name="category" required><option value="">Loading categories…</option></select></label><label data-custom-category hidden>Custom category · up to 30 characters<input name="customCategory" maxlength="30" value="${esc(play.category?.kind === 'custom' ? play.category.name : '')}"></label>${input('content', 'About this play · Markdown', play.content, 20000, true, true)}${input('requirements', 'Hardware and setup requirements', play.requirements, 2000, true, true)}${input('testing', 'Testing · describe only what was verified', play.testing, 2000, true, true)}<label>License<select name="license" required>${licenses.map(([v, label]) => `<option value="${v}" ${play.license === v ? 'selected' : ''}>${label}</option>`).join('')}</select></label>${input('tags', 'Tags · comma-separated, up to 5', (play.tags || []).join(', '), 104, false)}${input('source', 'Source repository · HTTPS, optional', play.source_url, 500, false)}<fieldset class="platform-creator-links"><legend>Creator links · optional, up to 3</legend><p>These links are included with each version for review.</p>${creatorRows}</fieldset><label>Cover · PNG, JPG or WebP · up to 5 MB · 300 × 300 JPEG<input name="cover" type="file" accept="image/png,image/jpeg,image/webp" ${raw?.icon_url ? '' : 'required'}></label>${raw?.icon_url ? '<p>Leave the cover empty to keep the current image.</p>' : ''}<hr><h3>${productId ? 'Upload a new version' : 'First firmware version'}</h3><label>Application BIN · ESP32-S3<input name="firmware" type="file" accept=".bin" required></label><p data-image-facts role="status">The embedded firmware identity, version, checksum and digest are checked before upload.</p>${input('changelog', 'Release notes · required when uploading a BIN', '', 2000, false, true)}<label class="platform-check"><input name="public" type="checkbox"> Submit this version for public review</label><button class="dev-button dev-border" type="submit" value="draft" formnovalidate>Save draft</button><button class="dev-button dev-dark" type="submit" value="release">${productId ? 'Upload new version' : 'Create play & upload version'}</button><p role="status" data-save-status></p></form>${productId ? '<section class="platform-versions"><h3>All versions & review status</h3><div data-versions>Loading versions…</div></section><button class="dev-button dev-border" data-delete-play>Delete this play</button><div data-delete-confirm hidden><p>This permanently deletes the play and its platform records. Continue?</p><button class="dev-button dev-dark" data-confirm-delete>Delete permanently</button><button class="dev-button dev-border" data-cancel-delete>Keep this play</button></div>' : ''}</div>`, 'platform-editor');
  const controller = new AbortController(), form = dialog.querySelector('form'), status = dialog.querySelector('[data-save-status]'), close = dialog.querySelector('.live-dialog-close');
  dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  dialog.addEventListener('click', event => { if (busy && event.target === dialog) { event.preventDefault(); event.stopImmediatePropagation(); } }, true);
  const stopAccount = onAccount(state => { if (state.account !== account) dialog.close(); });
  dialog.addEventListener('close', () => { controller.abort(); stopAccount(); }, { once: true });
  const signal = controller.signal;
  const guard = () => { if (accountState().account !== account) throw new Error('Your account changed. Close this editor and reopen it.'); if (uncertain) throw new Error('Refresh My plays to check the previous save before retrying.'); };
  const mutate = async (action, data) => { guard(); return writeBot(action, data, signal); };
  readBot('/api/product-categories/all', signal).then(rows => {
    form.elements.category.innerHTML = '<option value="">Choose a category</option>' + rows.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('') + categoryPresets.map(([id, label]) => `<option value="preset:${id}">${label}</option>`).join('') + '<option value="custom">Custom category</option>';
    form.elements.category.value = play.category?.kind === 'preset' ? `preset:${play.category.id}` : play.category?.kind === 'custom' ? 'custom' : String(raw?.category_id || '');
    form.querySelector('[data-custom-category]').hidden = form.elements.category.value !== 'custom';
  }).catch(error => { if (!signal.aborted) status.textContent = error.message; });
  form.elements.category.onchange = () => { form.querySelector('[data-custom-category]').hidden = form.elements.category.value !== 'custom'; };
  async function loadVersions() {
    const host = dialog.querySelector('[data-versions]'); if (!host) return;
    try {
      const rows = await versions(productId, signal);
      const newest = [...rows].sort((a, b) => b.id - a.id)[0];
      host.innerHTML = rows.length ? rows.map(row => `<div class="platform-version"><strong>v${esc(row.version)}</strong><span>${esc(row.is_official ? 'Official' : row.review_status)} · ${row.is_published ? 'Published' : 'Unpublished'}${!isLauncherPlay({ raw }) && row.download_code ? ` · Code ${esc(row.download_code)}` : ''}</span>${row.review_remark ? `<p>${esc(row.review_remark)}</p>` : ''}${row.can_manage && !row.is_public && row.id === newest?.id && row.review_status === 'none' ? `<button type="button" class="dev-button dev-border" data-request-public="${esc(row.id)}">Submit for review</button>` : ''}</div>`).join('') : '<p>No versions uploaded yet.</p>';
    } catch (error) { if (!signal.aborted) host.textContent = error.message; }
  }
  if (productId) void loadVersions();
  dialog.addEventListener('click', async event => {
    const button = event.target.closest('[data-request-public]'); if (!button || busy) return;
    button.disabled = true;
    try { await mutate('request-public', { firmwareId: Number(button.dataset.requestPublic) }); await loadVersions(); }
    catch (error) { status.textContent = error.message; button.disabled = false; }
  });
  if (productId) {
    const confirmation = dialog.querySelector('[data-delete-confirm]');
    dialog.querySelector('[data-delete-play]').onclick = () => { confirmation.hidden = false; };
    dialog.querySelector('[data-cancel-delete]').onclick = () => { confirmation.hidden = true; };
    dialog.querySelector('[data-confirm-delete]').onclick = async () => {
      if (busy) return; busy = true; close.disabled = true;
      try { await mutate('delete-product', { productId }); window.dispatchEvent(new Event('sugarat:plays-changed')); dialog.close(); }
      catch (error) { status.textContent = error.message; }
      finally { busy = false; close.disabled = false; }
    };
  }
  form.elements.firmware.onchange = async () => {
    const host = dialog.querySelector('[data-image-facts]');
    try { const facts = await inspectUpload(form.elements.firmware.files[0]); host.textContent = `${facts.project} · v${facts.version} · ${facts.bytes.length.toLocaleString()} bytes · SHA-256 ${facts.sha256}`; }
    catch (error) { host.textContent = error.message; }
  };
  form.onsubmit = async event => {
    event.preventDefault(); const savingDraft = event.submitter?.value === 'draft'; if (busy || !savingDraft && !form.reportValidity()) return;
    busy = true; close.disabled = true; const submits = [...form.querySelectorAll('[type="submit"]')]; submits.forEach(button => button.disabled = true);
    let creatingProduct = false, submittingFirmware = false;
    try {
      guard(); const values = new FormData(form), file = form.elements.firmware.files[0], cover = form.elements.cover.files[0];
      const tags = [...new Set(String(values.get('tags')).split(',').map(v => v.trim()).filter(Boolean))];
      const creatorLinks = checkedCreatorLinks(Array.from({ length: 3 }, (_, index) => ({ platform: values.get(`creatorPlatform${index}`), url: values.get(`creatorUrl${index}`) })));
      const categoryValue = values.get('category');
      const category = checkedCategory(categoryValue === 'custom' ? { kind: 'custom', name: values.get('customCategory') } : String(categoryValue).startsWith('preset:') ? { kind: 'preset', id: categoryValue.slice(7) } : null);
      if (!category && !Number(categoryValue)) throw new Error('Choose a category.');
      if (tags.length > 5 || tags.some(v => v.length > 20)) throw new Error('Use up to 5 tags, each up to 20 characters.');
      const facts = file && !savingDraft ? await inspectUpload(file) : null;
      if (facts && !String(values.get('changelog')).trim()) throw new Error('Add release notes before uploading a version.');
      let coverReceipt;
      if (cover) {
        status.textContent = 'Preparing and uploading the cover…'; const image = await cropCover(cover);
        const grant = await mutate('cover-grant', { body: { filename: 'cover.jpg', file_size: image.size } });
        await putUpload(grant.url, image, 'image/jpeg', signal); coverReceipt = grant.receipt;
      }
      status.textContent = 'Saving the play…'; creatingProduct = !productId;
      const saved = await mutate('save-product', { productId, body: { saveDraft: savingDraft, name: values.get('title'), description: values.get('summary'), category_id: category ? null : Number(categoryValue), originalKey, coverReceipt,
        extra_info: { play: { creator_links: creatorLinks, category, content: values.get('content'), requirements: values.get('requirements'), testing: values.get('testing'), license: values.get('license'), tags, source_url: values.get('source') || null } } } });
      productId = saved.id; originalKey = saved.product_key; creatingProduct = false;
      if (facts) {
        status.textContent = 'Uploading the checked application BIN…';
        const grant = await mutate('firmware-grant', { body: { product_id: productId, filename: file.name, file_size: facts.bytes.length } });
        await putUpload(grant.url, facts.bytes, 'application/octet-stream', signal);
        status.textContent = 'Registering the firmware version…'; submittingFirmware = true;
        const uploaded = await mutate('create-firmware', { body: { receipt: grant.receipt, project: facts.project, version: facts.version, md5: facts.md5, sha256: facts.sha256, changelog: values.get('changelog'), isPublic: values.get('public') === 'on', creatorLinks } });
        submittingFirmware = false;
        status.textContent = `Play ${productId} saved. Firmware v${facts.version}: ${uploaded.review_status || 'private'}.`;
      } else status.textContent = `Play ${productId} saved.`;
      if (!savingDraft) form.elements.firmware.value = ''; form.elements.firmware.required = true; hasCover = hasCover || Boolean(coverReceipt); form.elements.cover.required = !hasCover;
      window.dispatchEvent(new Event('sugarat:plays-changed')); await loadVersions();
      const done = document.createElement('a'); done.className = 'dev-button dev-border'; done.href = '/#/play/mine'; done.textContent = 'View My plays'; status.after(done);
    } catch (error) {
      uncertain = creatingProduct || submittingFirmware;
      status.textContent = `${error.message}${productId ? ` Play ID: ${productId}.` : ''}${uncertain ? ' The save may have reached the platform. Refresh My plays before retrying.' : ''}`;
    } finally { busy = false; close.disabled = false; submits.forEach(button => button.disabled = uncertain); }
  };
}
