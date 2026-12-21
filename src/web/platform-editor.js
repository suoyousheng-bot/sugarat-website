import { recordUploadedPlay } from './personal-publication-result.js';
import { creatorPlatforms, checkedCreatorLinks, checkedCompanionUrl } from '../shared/personal-play-fields.js';
import { isLauncherPlay, launcherUsbOnly } from './firmware-kind.js';
import { modal } from './community-ui.js';
import { esc, safeUrl } from './community-client.js';
import { accountState, refreshAccount, redirectToSignIn, onAccount } from './platform-account.js';
import { readBot, writeBot, versions, putUpload, verifyNewVersion } from './platform-client.js';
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
  let catalogCategories = [];
  const companionUrl = Object.hasOwn(play, 'companion_url') ? play.companion_url : play.web_game?.url;
  const creatorRows = Array.from({ length: 3 }, (_, index) => { const link = play.creator_links?.[index] || {}; return `<div class="platform-creator-row"><select name="creatorPlatform${index}" aria-label="Creator link ${index + 1} platform"><option value="">Choose platform</option>${Object.entries(creatorPlatforms).map(([key, label]) => `<option value="${key}" ${link.platform === key ? 'selected' : ''}>${label}</option>`).join('')}</select><input name="creatorUrl${index}" aria-label="Creator link or account ${index + 1}" maxlength="500" placeholder="Link or account name" value="${esc(link.url || '')}"></div>`; }).join('');
  const input = (name, label, value, max, required = true, textarea = false) => `<label>${label}${textarea ? `<textarea name="${name}" maxlength="${max}" ${required ? 'required' : ''} rows="${name === 'content' ? 4 : name === 'summary' ? 2 : 3}">${esc(value || '')}</textarea>` : `<input name="${name}" maxlength="${max}" value="${esc(value || '')}" ${required ? 'required' : ''}>`}</label>`;
  const dialog = modal(`<div class="live-dialog-body wizard-shell">
    <header class="wizard-header"><p class="dev-eyebrow">MY PLAYS / SUGARAT</p><h2>${productId ? 'Edit your play.' : 'Share a new play.'}</h2><p>Save an idea, upload your firmware, then choose who can see it.</p></header>
    <nav class="wizard-steps" aria-label="Upload steps">${['Introduce your play', 'Configure firmware', 'Review & submit'].map((label, index) => `<button type="button" data-wizard-step="${index}" ${index === 0 ? 'aria-current="step"' : ''}><span>${index + 1}</span>${label}</button>`).join('')}</nav>
    <form class="platform-play-form" novalidate><div class="wizard-content">
      <section class="wizard-panel" data-wizard-panel="0" aria-label="Introduce your play"><div class="wizard-introduction">
        <aside class="wizard-cover-column" data-file-drop="cover"><button type="button" class="wizard-cover-preview" data-cover-preview aria-label="Choose a cover image">${safeUrl(raw?.icon_url) ? `<img src="${esc(safeUrl(raw.icon_url))}" alt="Play cover">` : '<span aria-hidden="true">＋</span>'}</button><label>Play cover<input name="cover" type="file" accept="image/png,image/jpeg,image/webp" ${raw?.icon_url ? '' : 'required'}></label><small class="wizard-drop-hint">Drop an image here, or choose a file.</small><small>PNG, JPG or WebP · up to 5 MB<br>Saved as a 300 × 300 cover</small>${raw?.icon_url ? '<small>Choose a file to replace the current cover.</small>' : ''}</aside>
        <div class="wizard-intro-fields">${input('title', 'Title · up to 100 characters', raw?.name, 100)}${input('summary', 'Summary · up to 500 characters', raw?.description, 500, true, true)}<div class="wizard-field-pair"><label>Category<select name="category" required><option value="">Loading categories…</option></select></label>${input('tags', 'Tags · up to 5', (play.tags || []).join(', '), 104, false)}</div>${input('content', 'About this play · Markdown', play.content, 20000, true, true)}</div>
      </div><details class="wizard-optional"><summary>Creator links <span>Optional · up to 3</span></summary><p>Add a link, account name or share text for review, or leave these fields blank.</p>${creatorRows}</details>
        <fieldset><legend>Companion website</legend>
          <label class="platform-check"><input type="checkbox" name="usesCompanion" ${companionUrl ? 'checked' : ''}> This play requires a website</label>
          <label data-companion-url ${companionUrl ? '' : 'hidden'}>Website URL
            <input name="companionUrl" type="url" inputmode="url" maxlength="500" placeholder="https://example.com/game" value="${esc(companionUrl)}" aria-describedby="companion-url-help" ${companionUrl ? 'required' : 'disabled'}>
            <small id="companion-url-help">Use an HTTPS link. Once the version is approved and published, players can select Open game in the play details.</small>
          </label>
        </fieldset>
      </section>
      <section class="wizard-panel" data-wizard-panel="1" aria-label="Configure firmware" hidden>
        <label class="wizard-firmware" data-file-drop="firmware">Application BIN · ESP32-S3<input name="firmware" type="file" accept=".bin" required><span class="wizard-drop-hint">Drop an application BIN here, or choose a file.</span></label><p data-image-facts role="status">Choose an application BIN. Its identity, version and integrity are checked before upload.</p>
        <div class="wizard-field-pair">${input('requirements', 'Hardware and setup requirements', play.requirements, 2000, true, true)}${input('testing', 'Testing · what you verified', play.testing, 2000, true, true)}</div>
        <div class="wizard-field-pair"><label>License<select name="license" required>${licenses.map(([v, label]) => `<option value="${v}" ${play.license === v ? 'selected' : ''}>${label}</option>`).join('')}</select></label>${input('source', 'Source repository · HTTPS, optional', play.source_url, 500, false)}</div>
        ${input('changelog', 'Release notes', '', 2000, true, true)}
      </section>
      <section class="wizard-panel" data-wizard-panel="2" aria-label="Review and submit" hidden>
        <div class="wizard-preview"><div class="wizard-cover-preview" data-review-cover></div><div><p class="dev-eyebrow">YOUR PLAY</p><h3 data-review-title></h3><p data-review-summary></p><p data-review-meta></p></div></div>
        <dl class="wizard-review-facts"><div><dt>Firmware</dt><dd data-review-firmware></dd></div><div><dt>Release notes</dt><dd data-review-notes></dd></div><div data-review-companion hidden><dt>Companion website</dt><dd></dd></div></dl>
        <div class="wizard-review-options"><label class="platform-check wizard-public"><input name="public" type="checkbox"> Submit this version for public review</label><p class="wizard-visibility">Unchecked: only you can access this version. Public releases appear in the community after approval.</p><p class="wizard-compatibility">File inspection does not certify launcher compatibility. Platform review and testing on a device are still required.</p>
        <label class="platform-check wizard-acknowledgement"><input type="checkbox" name="launcherConsent"> This app follows launcher requirements: a return entry, no changes to shared partitions or whole-NVS erasure, isolated configuration and resources, and an accurate account of launcher device tests.</label>
        <label class="platform-check wizard-acknowledgement"><input type="checkbox" name="sharingConsent"> I have permission to share the firmware, cover and other materials. Files contain no personal passwords, keys or access tokens.</label></div>
        ${productId ? '<details class="wizard-optional"><summary>Existing versions & review status</summary><div data-versions>Loading versions…</div></details><details class="wizard-optional"><summary>Delete this play</summary><button type="button" class="dev-button dev-border" data-delete-play>Delete this play</button><div data-delete-confirm hidden><p>This permanently deletes the play and its platform records. Continue?</p><button type="button" class="dev-button dev-dark" data-confirm-delete>Delete permanently</button><button type="button" class="dev-button dev-border" data-cancel-delete>Keep this play</button></div></details>' : ''}
      </section>
    </div><footer class="wizard-footer"><div class="wizard-status" role="status" aria-live="polite"><span data-save-status></span><a href="/#/play/mine" data-library-link hidden>View My Plays</a></div><div class="wizard-actions"><button class="dev-button dev-border" type="submit" value="draft" formnovalidate>Save draft</button><div><button class="dev-button dev-border" type="button" data-wizard-back hidden>Back</button><button class="dev-button dev-dark" type="button" data-wizard-next>Next</button><button class="dev-button dev-dark" type="submit" value="release" hidden>Upload version</button></div></div></footer></form>
  </div>`, 'platform-editor platform-wizard', { title: productId ? 'Edit your play' : 'Share a new play' });
  const controller = new AbortController(), form = dialog.querySelector('form'), status = dialog.querySelector('[data-save-status]'), close = dialog.querySelector('.live-dialog-close');
  dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  dialog.addEventListener('click', event => { if (busy && event.target === dialog) { event.preventDefault(); event.stopImmediatePropagation(); } }, true);
  const stopAccount = onAccount(state => { if (state.account !== account) dialog.close(); });
  dialog.addEventListener('close', () => { controller.abort(); stopAccount(); }, { once: true });
  const signal = controller.signal;
  let step = 0, navigating = false, checkedImage = null, coverObjectUrl = null, released = false, coverRevision = 0, compatibilitySignature = '', sharingSignature = '';
  const panels = [...dialog.querySelectorAll('[data-wizard-panel]')], stepButtons = [...dialog.querySelectorAll('[data-wizard-step]')];
  const next = dialog.querySelector('[data-wizard-next]'), back = dialog.querySelector('[data-wizard-back]'), release = form.querySelector('[value="release"]'), content = dialog.querySelector('.wizard-content');
  function syncCompanionVisibility() {
    const enabled = form.elements.usesCompanion.checked;
    dialog.querySelector('[data-companion-url]').hidden = !enabled;
    form.elements.companionUrl.disabled = !enabled;
    form.elements.companionUrl.required = enabled;
    form.elements.companionUrl.setCustomValidity('');
  }
  form.elements.usesCompanion.addEventListener('change', syncCompanionVisibility);
  function readCompanionUrl() {
    return form.elements.usesCompanion.checked ? checkedCompanionUrl(form.elements.companionUrl.value) : null;
  }
  function controls() {
    back.hidden = step === 0; next.hidden = step === 2; release.hidden = step !== 2;
    for (const button of [...stepButtons, next, back]) button.disabled = busy || navigating;
    for (const button of form.querySelectorAll('[type="submit"]')) button.disabled = busy || navigating || uncertain || button === release && released;
    content.inert = busy;
  }
  function reviewSignature() {
    const fields = [...new FormData(form)].filter(([key]) => !['launcherConsent', 'sharingConsent'].includes(key)).map(([key, value]) => [key, value instanceof File ? value.name ? [value.name, value.size, value.lastModified] : null : value]);
    return JSON.stringify([fields, checkedImage?.facts.sha256 ?? null, coverRevision]);
  }
  function syncAcknowledgements() {
    const signature = reviewSignature();
    form.elements.launcherConsent.checked = compatibilitySignature === signature;
    form.elements.sharingConsent.checked = sharingSignature === signature;
  }
  form.elements.launcherConsent.onchange = () => { compatibilitySignature = form.elements.launcherConsent.checked ? reviewSignature() : ''; };
  form.elements.sharingConsent.onchange = () => { sharingSignature = form.elements.sharingConsent.checked ? reviewSignature() : ''; };
  function showStep(value) {
    step = value;
    panels.forEach((panel, index) => { panel.hidden = index !== step; });
    stepButtons.forEach((button, index) => { if (index === step) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current'); });
    content.scrollTop = 0;
    if (step === 2) {
      syncAcknowledgements();
      dialog.querySelector('[data-review-title]').textContent = form.elements.title.value;
      dialog.querySelector('[data-review-summary]').textContent = form.elements.summary.value;
      dialog.querySelector('[data-review-meta]').textContent = form.elements.category.selectedOptions[0]?.textContent || '';
      dialog.querySelector('[data-review-firmware]').textContent = checkedImage ? `${checkedImage.file.name} · v${checkedImage.facts.version} · ${checkedImage.facts.bytes.length.toLocaleString()} bytes` : 'No BIN selected';
      dialog.querySelector('[data-review-notes]').textContent = form.elements.changelog.value;
      const companion = dialog.querySelector('[data-review-companion]');
      const website = form.elements.usesCompanion.checked ? form.elements.companionUrl.value.trim() : '';
      companion.hidden = !website;
      companion.querySelector('dd').textContent = website;
      dialog.querySelector('[data-review-cover]').replaceChildren(...[...dialog.querySelector('[data-cover-preview]').childNodes].map(node => node.cloneNode(true)));
    }
    controls();
  }
  function validateStep(index) {
    for (const field of panels[index].querySelectorAll('input,textarea,select')) {
      field.setCustomValidity('');
      if (field.required && field.type !== 'file' && !field.value.trim()) field.setCustomValidity('Complete this field to continue.');
      if (field === form.elements.companionUrl && !field.disabled) {
        try { readCompanionUrl(); } catch (error) { field.setCustomValidity(error.message); }
      }
      if (!field.checkValidity()) { showStep(index); field.reportValidity(); return false; }
    }
    if (index === 1 && form.elements.source.value.trim()) {
      try { const url = new URL(form.elements.source.value.trim()); if (url.protocol !== 'https:' || url.username || url.password) throw new Error('invalid source'); }
      catch { showStep(1); status.textContent = 'Use an HTTPS source repository URL.'; form.elements.source.focus(); return false; }
    }
    if (index === 0) {
      try {
        const cover = form.elements.cover.files[0];
        if (cover && (!cover.size || cover.size > 5242880 || !['image/png', 'image/jpeg', 'image/webp'].includes(cover.type))) throw new Error('Choose a PNG, JPEG or WebP cover up to 5 MB.');
        checkedCreatorLinks(Array.from({ length: 3 }, (_, i) => ({ platform: form.elements[`creatorPlatform${i}`].value, url: form.elements[`creatorUrl${i}`].value })));
        const tags = [...new Set(form.elements.tags.value.split(/[,，]/u).map(value => value.trim()).filter(Boolean))];
        if (tags.length > 5 || tags.some(tag => tag.length > 20)) throw new Error('Use up to 5 tags, each up to 20 characters.');
      } catch (error) { showStep(0); panels[0].querySelector('details').open = true; status.textContent = error.message; return false; }
    }
    return true;
  }
  async function checkImage() {
    const file = form.elements.firmware.files[0];
    if (checkedImage && checkedImage.file === file) return;
    const facts = await inspectUpload(file);
    if (signal.aborted || form.elements.firmware.files[0] !== file) throw new Error('The selected BIN changed. Check the new file before continuing.');
    await verifyNewVersion(productId, facts, signal);
    if (signal.aborted || form.elements.firmware.files[0] !== file) throw new Error('The selected BIN changed. Check the new file before continuing.');
    checkedImage = { file, facts };
    dialog.querySelector('[data-image-facts]').dataset.state = 'ready';
    dialog.querySelector('[data-image-facts]').textContent = `${facts.project} · v${facts.version} · ${facts.bytes.length.toLocaleString()} bytes · integrity checked`;
  }
  async function navigate(target) {
    if (busy || navigating) return;
    if (!uncertain) status.textContent = ''; navigating = true; controls();
    try {
      if (target > step) for (let index = step; index < target; index++) {
        if (!validateStep(index)) return;
        if (index === 1) await checkImage();
      }
      showStep(target);
      stepButtons[target].focus({ preventScroll: true });
    } catch (error) { if (!signal.aborted) { showStep(1); status.textContent = error.message; } }
    finally { navigating = false; controls(); }
  }
  next.onclick = () => void navigate(step + 1); back.onclick = () => void navigate(step - 1);
  stepButtons.forEach((button, index) => { button.onclick = () => void navigate(index); });
  form.addEventListener('input', event => { event.target.setCustomValidity?.(''); if (!['launcherConsent', 'sharingConsent'].includes(event.target.name)) syncAcknowledgements(); });
  form.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target instanceof HTMLInputElement && !['file', 'checkbox'].includes(event.target.type)) {
      event.preventDefault(); if (step < 2) void navigate(step + 1); else release.click();
    }
  });
  form.elements.cover.onchange = () => {
    coverRevision++; syncAcknowledgements();
    if (coverObjectUrl) URL.revokeObjectURL(coverObjectUrl);
    const file = form.elements.cover.files[0], url = file ? URL.createObjectURL(file) : safeUrl(raw?.icon_url);
    coverObjectUrl = file ? url : null;
    const preview = dialog.querySelector('[data-cover-preview]'); preview.replaceChildren();
    if (url) { const image = document.createElement('img'); image.src = url; image.alt = 'Play cover'; preview.append(image); }
    else { const icon = document.createElement('span'); icon.textContent = '＋'; preview.append(icon); }
  };
  dialog.addEventListener('close', () => { if (coverObjectUrl) URL.revokeObjectURL(coverObjectUrl); }, { once: true });
  dialog.querySelector('[data-cover-preview]').onclick = () => { if (!busy && !navigating && !uncertain) form.elements.cover.click(); };
  const dropZones = [...dialog.querySelectorAll('[data-file-drop]')];
  const carriesFiles = event => event.dataTransfer && [...event.dataTransfer.types].includes('Files');
  const clearDropState = () => { for (const zone of dropZones) zone.removeAttribute('data-drag-active'); };
  function takeDrop(files, kind) {
    clearDropState();
    if (busy || navigating || uncertain) return;
    if (files.length !== 1) { status.textContent = 'Drop one file at a time. Your current selection has been kept.'; return; }
    const file = files[0];
    if (kind === 'cover' && (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || !file.size || file.size > 5242880)) {
      status.textContent = 'Choose a PNG, JPG or WebP cover up to 5 MB. Your current selection has been kept.'; return;
    }
    if (kind === 'firmware' && (!/\.bin$/i.test(file.name) || file.size < 288 || file.size > 0xfe0000)) {
      status.textContent = 'Choose an ESP32-S3 application BIN up to 15.875 MiB. Your current selection has been kept.'; return;
    }
    const input = form.elements[kind];
    try { input.files = files; }
    catch (error) { status.textContent = 'Your browser could not accept this drop. Use Choose File instead.'; return; }
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    const targetStep = kind === 'cover' ? 0 : 1;
    if (targetStep <= step) showStep(targetStep);
    status.textContent = kind === 'cover' ? `Cover selected: ${file.name}.` : `BIN selected: ${file.name}. Continue to Configure firmware to review its checks.`;
  }
  for (const zone of dropZones) {
    let depth = 0;
    zone.addEventListener('dragenter', event => { if (carriesFiles(event)) { event.preventDefault(); depth++; if (!busy && !navigating && !uncertain) zone.setAttribute('data-drag-active', ''); } }, { signal });
    zone.addEventListener('dragover', event => { if (carriesFiles(event)) { event.preventDefault(); event.dataTransfer.dropEffect = busy || navigating || uncertain ? 'none' : 'copy'; } }, { signal });
    zone.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; zone.removeAttribute('data-drag-active'); } }, { signal });
    zone.addEventListener('drop', event => { if (carriesFiles(event)) { event.preventDefault(); depth = 0; takeDrop(event.dataTransfer.files, zone.dataset.fileDrop); } }, { signal });
  }
  document.addEventListener('dragover', event => { if (carriesFiles(event) && !event.defaultPrevented) { event.preventDefault(); event.dataTransfer.dropEffect = busy || navigating || uncertain ? 'none' : 'copy'; } }, { signal });
  document.addEventListener('drop', event => {
    if (!carriesFiles(event) || event.defaultPrevented) return;
    event.preventDefault(); clearDropState();
    if (busy || navigating || uncertain) return;
    const files = event.dataTransfer.files, file = files[0];
    if (!file) return;
    if (/\.bin$/i.test(file.name)) takeDrop(files, 'firmware');
    else if (file.type.startsWith('image/')) takeDrop(files, 'cover');
    else status.textContent = 'Drop a PNG, JPG or WebP cover, or an application BIN. Your current selection has been kept.';
  }, { signal });
  document.addEventListener('dragend', clearDropState, { signal });
  controls();
  const guard = () => { if (accountState().account !== account) throw new Error('Your account changed. Close this editor and reopen it.'); if (uncertain) throw new Error('Refresh My plays to check the previous save before retrying.'); };
  const mutate = async (action, data) => { guard(); return writeBot(action, data, signal); };
  readBot('/api/product-categories/all', signal).then(rows => {
    if (signal.aborted) return;
    catalogCategories = rows;
    form.elements.category.innerHTML = `<option value="">${rows.length ? 'Choose a category' : 'No categories available'}</option>` + rows.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
    form.elements.category.value = rows.some(c => c.id === raw?.category_id) ? String(raw.category_id) : '';
  }).catch(error => { if (!signal.aborted) status.textContent = error.message; });
  async function loadVersions() {
    const host = dialog.querySelector('[data-versions]'); if (!host) return;
    try {
      const rows = await versions(productId, signal);
      const newest = [...rows].sort((a, b) => b.id - a.id)[0];
      host.innerHTML = rows.length ? rows.map(row => `<div class="platform-version"><strong>v${esc(row.version)}</strong><span>${esc(row.is_official ? 'Official' : row.review_status)} · ${row.is_published ? 'Published' : 'Unpublished'}${!isLauncherPlay({ raw }) && row.download_code ? ` · Code ${esc(row.download_code)}` : ''}</span>${row.review_remark ? `<p>${esc(row.review_remark)}</p>` : ''}${row.can_manage && !row.is_public && row.id === newest?.id && row.review_status === 'none' ? `<button type="button" class="dev-button dev-border" data-request-public="${esc(row.id)}">Submit for review</button>` : ''}</div>`).join('') : '<p>No versions uploaded yet.</p>';
    } catch (error) { if (!signal.aborted && form.elements.firmware.files[0] === selection) { host.dataset.state = 'error'; host.textContent = error.message; } }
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
    checkedImage = null; released = false; controls();
    const selection = form.elements.firmware.files[0];
    const host = dialog.querySelector('[data-image-facts]'); host.dataset.state = 'checking'; host.textContent = 'Checking the application BIN…';
    try { await checkImage(); }
    catch (error) { if (!signal.aborted && form.elements.firmware.files[0] === selection) { host.dataset.state = 'error'; host.textContent = error.message; } }
  };
  form.onsubmit = async event => {
    event.preventDefault(); const savingDraft = event.submitter?.value === 'draft'; if (busy || navigating || uncertain || !savingDraft && released) return;
    if (!savingDraft && (!validateStep(0) || !validateStep(1))) return;
    if (!savingDraft && (compatibilitySignature !== reviewSignature() || sharingSignature !== reviewSignature())) { showStep(2); status.textContent = 'Confirm launcher requirements, sharing rights and file contents before uploading.'; return; }
    busy = true; close.disabled = true; controls();
    let creatingProduct = false, submittingFirmware = false, recoveryField = null;
    try {
      guard(); const values = new FormData(form), file = form.elements.firmware.files[0], cover = form.elements.cover.files[0];
      const tags = [...new Set(String(values.get('tags')).split(/[,，]/u).map(v => v.trim()).filter(Boolean))];
      const creatorLinks = checkedCreatorLinks(Array.from({ length: 3 }, (_, index) => ({ platform: values.get(`creatorPlatform${index}`), url: values.get(`creatorUrl${index}`) })));
      const gameUrl = readCompanionUrl();
      const categoryValue = values.get('category');
      if (!catalogCategories.some(row => String(row.id) === categoryValue)) throw new Error('Choose an available category from the platform catalog.');
      if (tags.length > 5 || tags.some(v => v.length > 20)) throw new Error('Use up to 5 tags, each up to 20 characters.');
      if (!savingDraft) { await checkImage(); await verifyNewVersion(productId, checkedImage.facts, signal); }
      const facts = !savingDraft ? checkedImage.facts : null;
      if (facts && !String(values.get('changelog')).trim()) throw new Error('Add release notes before uploading a version.');
      let coverReceipt;
      if (cover) {
        status.textContent = 'Preparing and uploading the cover…'; const image = await cropCover(cover);
        const grant = await mutate('cover-grant', { body: { filename: 'cover.jpg', file_size: image.size } });
        await putUpload(grant.url, image, 'image/jpeg', signal); coverReceipt = grant.receipt;
      }
      status.textContent = 'Saving the play…'; creatingProduct = !productId;
      const saved = await mutate('save-product', { productId, body: { saveDraft: savingDraft, name: values.get('title'), description: values.get('summary'), category_id: Number(categoryValue), originalKey, coverReceipt,
        extra_info: { play: { creator_links: creatorLinks, companion_url: gameUrl, category: null, content: values.get('content'), requirements: values.get('requirements'), testing: values.get('testing'), license: values.get('license'), tags, source_url: values.get('source') || null } } } });
      productId = saved.id; originalKey = saved.product_key; creatingProduct = false;
      if (facts) {
        status.textContent = 'Uploading the checked application BIN…';
        const grant = await mutate('firmware-grant', { body: { product_id: productId, filename: file.name, file_size: facts.bytes.length } });
        await putUpload(grant.url, facts.bytes, 'application/octet-stream', signal);
        status.textContent = 'Registering the firmware version…'; submittingFirmware = true;
        const uploaded = await mutate('create-firmware', { body: { receipt: grant.receipt, project: facts.project, version: facts.version, md5: facts.md5, sha256: facts.sha256, changelog: values.get('changelog'), isPublic: values.get('public') === 'on', creatorLinks, companionUrl: gameUrl } });
        if (!Number.isSafeInteger(uploaded?.id) || uploaded.id < 1) throw new Error('The platform did not confirm the firmware record. Check My Plays before retrying.');
        submittingFirmware = false; released = true;
        dialog.close();
        recordUploadedPlay({ account, productId, version: facts.version, reviewStatus: uploaded.review_status, isPublic: values.get('public') === 'on' });
        if (!/^#\/play\/mine(?:[?]|$)/u.test(location.hash)) location.hash = '#/play/mine';
        return;
      } else status.textContent = `Draft saved to your account. Play ${productId}.`;
      if (!savingDraft) form.elements.firmware.value = ''; form.elements.firmware.required = true; hasCover = hasCover || Boolean(coverReceipt); form.elements.cover.required = !hasCover;
      window.dispatchEvent(new Event('sugarat:plays-changed')); await loadVersions();
      dialog.querySelector('[data-library-link]').hidden = false;
    } catch (error) {
      uncertain = error.outcome === 'rejected' || error.code === 'FIRMWARE_VERSION_EXISTS' ? false : creatingProduct || submittingFirmware;
      if (error.code === 'PRODUCT_NAME_EXISTS') { showStep(0); recoveryField = form.elements.title; recoveryField.setCustomValidity(error.message); }
      if (uncertain || error.code === 'PRODUCT_NAME_EXISTS') dialog.querySelector('[data-library-link]').hidden = false;
      if (error.code === 'FIRMWARE_VERSION_EXISTS') { checkedImage = null; showStep(1); const facts = dialog.querySelector('[data-image-facts]'); facts.dataset.state = 'error'; facts.textContent = error.message; }
      status.textContent = `${error.message}${productId ? ` Play ID: ${productId}.` : ''}${uncertain ? ' The save may have reached the platform. Refresh My plays before retrying.' : ''}`;
    } finally { busy = false; close.disabled = false; controls(); if (recoveryField) { recoveryField.focus(); recoveryField.reportValidity(); } }
  };
}
