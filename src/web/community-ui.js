import { isLauncherPlay, launcherUsbOnly, playLocation } from './firmware-kind.js';
import { openEditor } from './platform-editor.js';
import { onAccount } from './platform-account.js';
import { browserNotice } from './browser-compatibility.js';
import { radioDemoId } from './radio-demo.js';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { api, list, detail, cover, card, esc, safeUrl, copyPrompt, getPackage, handoff, repository } from './community-client.js';
import { openInstaller } from './serial-installer.js';
import { latestMacDownload } from './desktop-download.js';
import { openPlayShare, playShareLabels } from './play-share-dialog.js';
import { playAbout, playSourcePath } from './community-presentation.js';
let activeDetail = null;
const markdown = text => DOMPurify.sanitize(marked.parse(text || ''), { USE_PROFILES: { html: true }, FORBID_TAGS: ['img', 'style', 'form', 'input', 'button', 'iframe', 'video', 'audio'], FORBID_ATTR: ['style'] });
function downloadFile(data, filename, type) {
  const href = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement('a');
  link.href = href; link.download = filename; link.click();
  setTimeout(() => URL.revokeObjectURL(href), 60000);
}
export function modal(content, className = '', labels = {}) {
  const dialog = document.createElement('dialog'); dialog.className = 'live-dialog ' + className; dialog.setAttribute('aria-label', labels.title ?? (className.includes('live-detail') ? 'Play details' : 'Create a play'));
  dialog.innerHTML = `<button type="button" class="live-dialog-close" aria-label="${esc(labels.close ?? 'Close dialog')}">×</button>${content}`;
  document.body.append(dialog);
  const focused = document.activeElement;
  dialog.querySelector('.live-dialog-close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => { dialog.remove(); focused?.isConnected && focused.focus(); }, { once: true });
  dialog.showModal(); return dialog;
}
export function handlePlayCardClick(event) {
  const code = event.target.closest('[data-download-code]');
  if (code) {
    event.preventDefault();
    event.stopPropagation();
    void navigator.clipboard?.writeText(code.dataset.downloadCode).then(() => {
      code.textContent = 'Copied';
      setTimeout(() => { if (code.isConnected) code.textContent = code.dataset.downloadCode; }, 1500);
    }).catch(() => { code.textContent = code.dataset.downloadCode; });
    return;
  }
  const share = event.target.closest('[data-card-share]');
  if (share) {
    openPlayShare(JSON.parse(share.dataset.cardShare), modal);
    return;
  }
  const play = event.target.closest('[data-play-id]');
  if (play) void openPlay(play.dataset.playId);
}

export const developerToolsUrl = '/#/community?section=ide-download';

export function createPlay({ developmentOnly = false } = {}) {
  const title = developmentOnly ? 'Make your own play.' : 'Create a new play.';
  const upload = developmentOnly ? '' : '<p><button type="button" class="dev-button dev-dark" data-upload-play>Upload an existing firmware BIN</button></p>';
  const preview = developmentOnly ? `<details class="live-create-prompt"><summary>Preview the development prompt</summary><p class="dev-prompt-text">${esc(handoff)}</p></details>` : '';
  const desktop = '<h3>Build with Sugarat IDE</h3><p>Use our desktop app to build and preview your play on an Apple silicon Mac.</p>';
  const desktopOption = developmentOnly
    ? `<button type="button" class="live-create-option" data-create-download>${desktop}<span>Download for Mac ↓</span></button>`
    : `<a class="live-create-option" href="${developerToolsUrl}">${desktop}<span>Get Sugarat IDE</span></a>`;
  const downloadStatus = developmentOnly ? '<p data-create-download-status role="status" hidden></p>' : '';
  const dialog = modal(`<div class="live-dialog-body"><h2>${title}</h2><p>Choose how you want to build for your Sugarat round badge.</p>${upload}<div class="live-create-options">${desktopOption}<button type="button" class="live-create-option" data-agent-choice><h3>Build with an AI Agent</h3><p>Describe what you want to make in Codex, Claude Code or your preferred AI tool.</p><span>Copy development prompt ⧉</span></button></div>${downloadStatus}${preview}<p data-copy-result role="status"></p><textarea class="dev-manual-copy" aria-label="Development prompt" readonly hidden></textarea></div>`, '', { title });
  dialog.querySelector('.live-create-option[href]')?.addEventListener('click', event => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) dialog.close();
  });
  if (developmentOnly) {
    const button = dialog.querySelector('[data-create-download]');
    const status = dialog.querySelector('[data-create-download-status]');
    const lifetime = new AbortController();
    dialog.addEventListener('close', () => lifetime.abort(), { once: true });
    button.onclick = async () => {
      button.disabled = true;
      status.hidden = false;
      status.textContent = 'Finding the latest release…';
      try {
        const installer = await latestMacDownload(lifetime.signal);
        if (!dialog.open) return;
        status.textContent = installer ? `Downloading Sugarat ${installer.version}…` : 'No Apple silicon installer is currently available.';
        if (installer) window.location.assign(installer.url);
      } catch {
        if (dialog.open) status.textContent = 'Could not check for the latest release. Try again.';
      } finally {
        button.disabled = false;
      }
    };
  }
  dialog.querySelector('[data-upload-play]')?.addEventListener('click', () => { dialog.close(); void openEditor(); });
  dialog.querySelector('[data-agent-choice]').onclick = () => copyPrompt(handoff, dialog.querySelector('[data-copy-result]'), dialog.querySelector('textarea'));
  return dialog;
}
export async function openPlay(playId) {
  const address = playLocation(location.href, playId); if (address !== location.href) history.replaceState(null, '', address);
  if (activeDetail?.open) activeDetail.close();
  const dialog = modal('<div class="live-dialog-body"><p role="status">Loading published play…</p></div>', 'live-detail');
  activeDetail = dialog;
  const controller = new AbortController(); dialog.addEventListener('close', () => controller.abort(), { once: true });
  async function load(selectedVersion) {
    try {
      const play = await detail(playId, controller.signal);
      if (!dialog.isConnected) return;
      if (selectedVersion) play.publishedVersion = play.releases?.find(v => v.id === Number(selectedVersion)) || play.publishedVersion;
      if (!play.publishedVersion) {
        dialog.querySelector('.live-dialog-body').innerHTML = `<h2>${esc(play.title)}</h2><p>No complete firmware package is published.</p>${play.canManage ? '<button class="dev-button dev-dark" data-edit-empty>Manage play & upload a version</button>' : ''}`;
        dialog.querySelector('[data-edit-empty]')?.addEventListener('click', () => { dialog.close(); void openEditor(play); }); return;
      }
      const launcher = isLauncherPlay(play), release = play.publishedVersion, file = release.firmware, source = playSourcePath(safeUrl(play.sourceUrl)), provided = value => esc(value || 'Not provided');
      const gameAction = play.webGameUrl
        ? `<a class="dev-button dev-dark" href="${esc(play.webGameUrl)}" target="_blank" rel="noreferrer">Open game</a>` : '';
      // The simulator runs one V1 application image, so the launcher itself is never previewable.
      const previewAction = launcher ? ''
        : `<a class="dev-button dev-border" href="/playground/simulator/?play=${encodeURIComponent(play.id)}">Preview play ▶</a>`;
      const shareLabels = playShareLabels(document.documentElement.lang);
      const shareAction = play.bot && play.releases.some(version => version.official || version.reviewStatus === 'approved')
        ? `<button type="button" class="dev-button dev-border" data-share-play>${esc(shareLabels.button)}</button>` : '';
      const about = playAbout(play);
      const notices = about.notice ? '<h2>License and notices</h2><p>This Sugarat release includes the original license and third-party notices.</p><button type="button" class="dev-text-link" data-download-notices>Download original license and notices ↓</button>' : '';
      dialog.querySelector('.live-dialog-body').outerHTML = `<div class="live-dialog-body"><div class="live-detail-top"><span>Play details</span>${shareAction}${play.releases?.length > 1 ? `<label>Version <select data-select-version>${play.releases.map(v => `<option value="${v.id}" ${v.id === release.id ? 'selected' : ''}>v${esc(v.version)}</option>`).join('')}</select></label>` : ''}${source ? `<a href="${esc(source)}" target="_blank" rel="noreferrer">View source</a>` : ''}</div><div class="live-detail-hero"><figure>${cover(play, true)}<figcaption>${play.demo ? 'Radio preview · local test listing' : 'Published screen capture · appearance reference'}</figcaption></figure><div><p class="dev-eyebrow">${esc(play.category.name)} · ${esc(play.compatibleDevices.map(d => d.name).join(' / '))}</p><h2>${esc(play.title)}</h2>${play.demo ? '<p class="live-demo-note">Local test listing · real firmware BIN · not a published community release</p>' : ''}<p class="live-detail-lead">${esc(play.summary)}</p><div class="live-detail-facts"><span>By ${esc(play.author.nickname)}</span><span>◴ ${play.demo ? 'Not published' : play.bot ? 'Sugarat platform' : play.heatScore.toLocaleString() + ' heat'}</span><span>↓ ${play.demo ? 'Local firmware package' : play.downloadCount.toLocaleString() + ' downloads'}</span><span>1 file · ${Math.ceil(file.sizeBytes / 1024).toLocaleString()} KiB</span></div>${play.canManage ? '<button class="dev-button dev-border" data-edit-play>Manage play & versions</button>' : ''}<div class="dev-actions">${gameAction}<button class="dev-button dev-dark" data-install>${launcher ? 'Install launcher' : 'Install on device'}</button>${previewAction}<button class="dev-button dev-border" data-download>Download firmware ↓</button><button class="dev-button dev-border" data-remix ${source ? '' : 'disabled'}>Make your own ⧉</button></div>${launcher ? `<p class="live-launcher-note">${esc(launcherUsbOnly)}</p>` : ''}<p class="live-action-note">${launcher ? 'Installs the Sugarat launcher over USB. Plays already on a launcher device are kept.' : source ? 'Make your own copies a version-specific brief for your coding Agent.' : 'The author has not provided source for this play.'}</p>${browserNotice(play.id)}<p role="status" data-action-status></p><button class="dev-button dev-border" data-platform-signin data-download-signin hidden>Sign in to Sugarat</button><textarea class="dev-manual-copy" aria-label="Remix prompt for manual copying" readonly hidden></textarea></div></div><div class="live-detail-tabs" role="tablist" aria-label="Play information">${[['about', 'About'], ['guide', 'How to use'], ['changes', 'Changelog'], ['discussion', 'Discussion']].map(([key, name], index) => `<button type="button" id="play-tab-${key}" role="tab" aria-selected="${index === 0}" aria-controls="play-panel-${key}" tabindex="${index === 0 ? 0 : -1}" data-tab="${key}">${name}</button>`).join('')}</div><section class="live-tab-panel live-markdown" id="play-panel-about" role="tabpanel" aria-labelledby="play-tab-about">${markdown(about.content)}${notices}<p class="live-release-label">${play.demo ? 'Local test build' : 'Published version'} ${esc(release.version)}</p></section><section class="live-tab-panel" id="play-panel-guide" role="tabpanel" aria-labelledby="play-tab-guide" hidden><dl class="live-metadata"><div><dt>Device</dt><dd>${provided(release.product.name)}</dd></div><div><dt>Version</dt><dd>${provided(release.version)}</dd></div><div><dt>Hardware revision</dt><dd>${provided(release.hardwareRevision.name)}</dd></div><div><dt>Published</dt><dd>${provided(release.publishedAt)}</dd></div></dl><h3>Requirements</h3><p class="live-preserve">${provided(play.requirements)}</p><h3>Testing <small>Author’s statement</small></h3><p class="live-preserve">${provided(play.testing)}</p><p>License: ${esc(({ mit: 'MIT', apache: 'Apache 2.0' })[play.license] || play.license || 'Not provided')}</p>${source ? `<a href="${esc(source)}" target="_blank" rel="noreferrer">Open source</a>` : ''}</section><section class="live-tab-panel" id="play-panel-changes" role="tabpanel" aria-labelledby="play-tab-changes" hidden><h3>Release notes · ${esc(release.version)}</h3><p class="live-preserve">${esc(release.releaseNotes || 'No changelog provided.')}</p><details class="live-file-details"><summary>Firmware file · ${Math.ceil(file.sizeBytes / 1024).toLocaleString()} KiB</summary><p>${esc(file.filename)} · ${file.sizeBytes.toLocaleString()} bytes</p><code>${file.sha256 ? 'SHA-256 ' + esc(file.sha256) : 'Platform MD5 ' + esc(file.md5)}</code></details></section><section class="live-tab-panel live-discussion" id="play-panel-discussion" role="tabpanel" aria-labelledby="play-tab-discussion" hidden><h3>A conversation is coming.</h3><p>Comments are not open yet. Share issues and contributions through the source repository.</p></section></div>`;
      const status = dialog.querySelector('[data-action-status]');
      dialog.querySelector('[data-share-play]')?.addEventListener('click', () => openPlayShare(play, modal));
      dialog.querySelector('[data-download-notices]')?.addEventListener('click', () => {
        downloadFile(about.notice, `sugarat-play-${play.id}-license-and-notices.md`, 'text/markdown;charset=utf-8');
      });
      dialog.querySelector('[data-select-version]')?.addEventListener('change', event => void load(event.target.value));
      dialog.querySelector('[data-edit-play]')?.addEventListener('click', () => { dialog.close(); void openEditor(play); });
      dialog.querySelector('[data-install]').onclick = () => { dialog.close(); openInstaller(play); };
      dialog.querySelector('[data-remix]').onclick = () => copyPrompt(`Customize the published play "${play.title}" version ${release.version}. Source: ${new URL(source, 'https://sugarat.ai').href}. Product: ${release.product.name}; hardware revision: ${release.hardwareRevision.name}. Read repository instructions and development constraints, obtain the complete source and confirm the version, then reuse and modify it in a new project. Preserve existing code. Before device operations, confirm the actual hardware, partitions and images; do not reuse historical flash addresses. Report compilation, desktop preview, written-byte verification, startup and physical acceptance separately. My requested changes:`, status, dialog.querySelector('textarea'));
      dialog.querySelector('[data-download]').onclick = async event => {
        const button = event.currentTarget, signIn = dialog.querySelector('[data-download-signin]');
        button.disabled = true; signIn.hidden = true; status.textContent = 'Requesting the published firmware…';
        try {
          const bytes = await getPackage(play, controller.signal, (received, total) => { status.textContent = `Downloading ${Math.floor(received * 100 / total)}%`; }, { allowLauncherDownload: true });
          downloadFile(bytes, file.filename, 'application/octet-stream');
          status.textContent = launcher ? 'Launcher BIN downloaded and verified.' : 'Firmware downloaded; platform digest and application integrity verified.';
        } catch (error) { if (!controller.signal.aborted) { status.textContent = error.message; signIn.hidden = error.code !== 'AUTH_REQUIRED'; } }
        finally { if (!controller.signal.aborted) button.disabled = false; }
      };
      const selectTab = button => {
        dialog.querySelectorAll('[data-tab]').forEach(tab => { const selected = tab === button; tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1; });
        dialog.querySelectorAll('[role="tabpanel"]').forEach(panel => { panel.hidden = panel.id !== 'play-panel-' + button.dataset.tab; });
      };
      dialog.querySelectorAll('[data-tab]').forEach(button => button.onclick = () => selectTab(button));
      dialog.querySelector('[role="tablist"]').onkeydown = event => {
        const tabs = [...dialog.querySelectorAll('[data-tab]')], index = tabs.indexOf(document.activeElement);
        const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        if (delta) { event.preventDefault(); const next = tabs[(index + delta + tabs.length) % tabs.length]; selectTab(next); next.focus(); }
      };
      dialog.querySelectorAll('.live-markdown a').forEach(link => {
        const original = link.getAttribute('href');
        if (original) link.setAttribute('href', playSourcePath(original));
        link.target = '_blank'; link.rel = 'noreferrer';
      });
    } catch (error) {
      if (!controller.signal.aborted) { const body = dialog.querySelector('.live-dialog-body'); body.innerHTML = `<h2>Couldn’t load this play.</h2><p role="alert">${esc(error.message)}</p>${error.code === 'AUTH_REQUIRED' ? '<button class="dev-button dev-dark" data-platform-signin>Sign in to Sugarat</button>' : ''}<button class="dev-button" data-retry>Try again</button>`; body.querySelector('[data-retry]').onclick = () => void load(); }
    }
  }
  void load();
}

// The Launcher category holds only the unlisted launcher product, so discovery never offers it.
const hiddenCategories = new Set(['launcher']);
export function initCommunityPage() {
  const root = document.querySelector('[data-community-app]'); if (!root) return;
  let query = { page: '1', pageSize: '20', scope: root.dataset.scope || 'all' }, pending = null, searchTimer;
  root.innerHTML = `<section class="live-community-banner"><div><p class="dev-eyebrow">SUGARAT / PLAY LAB</p><h1>${query.scope === 'mine' ? 'Your plays, connected.' : 'Discover a new play.'}</h1><p>Explore community creations. Download firmware, install it on your badge, or ask an Agent to make it yours.</p><div class="dev-actions"><button class="dev-button dev-cream" data-create-play>Create a new play ${''}</button><a href="${repository}" target="_blank" rel="noreferrer">Open-source community · GitHub</a></div></div><div class="live-banner-art" aria-hidden="true"><div class="live-pixel-orbit">✦</div><p>DESIGN.<br>CRAFT.<br><span>CODE.</span></p><span class="live-banner-chip">ROUND BADGE / AGENT READY</span></div></section><section class="live-community-picks" hidden><p class="dev-eyebrow">CURATED BY SUGARAT</p><h2>Community picks</h2><div class="live-picks-rail"></div></section><section class="live-community-library">${query.scope === 'mine' ? '' : '<a class="guide-entry" href="/playground/getting-started.html"><span class="guide-entry-copy"><span class="dev-eyebrow">NEW TO SUGARAT?</span><strong>How to get started</strong><span>Install the launcher, connect Wi-Fi and add your first plays in three steps.</span></span><span class="guide-entry-arrow" aria-hidden="true">→</span></a>'}<div class="dev-section-head"><div><p class="dev-eyebrow">MADE BY THE COMMUNITY</p><h2>${query.scope === 'mine' ? 'My plays.' : 'All plays.'}</h2></div><button type="button" class="dev-text-link" data-refresh>Refresh community ↻</button></div><div class="live-community-controls"><div class="live-categories" role="group" aria-label="Play categories"><button type="button" data-category="all" aria-pressed="true">All plays</button></div><div class="live-search-row"><label class="live-search"><span aria-hidden="true">⌕</span><input type="search" aria-label="Search plays, firmware and creators" placeholder="Search plays, firmware and creators…"></label><div class="live-scopes" role="group" aria-label="Community scope">${[['all','All'],['official','Official'],['community','Community'],['mine','My plays']].map(([key,label]) => `<button data-scope="${key}" aria-pressed="${query.scope === key}">${label}</button>`).join('')}</div></div></div><p class="live-results" role="status" aria-live="polite"></p><div class="live-community-grid" aria-busy="true"></div><div class="live-pagination"><button type="button" class="dev-button dev-border" data-previous>Previous</button><span data-page-label></span><button type="button" class="dev-button dev-border" data-next>Next</button></div></section>`;
  const grid = root.querySelector('.live-community-grid'), result = root.querySelector('.live-results');
  async function load() {
    pending?.abort(); const controller = new AbortController(); pending = controller; grid.setAttribute('aria-busy', 'true'); result.textContent = 'Loading published plays…';
    root.querySelectorAll('[data-previous],[data-next]').forEach(button => button.disabled = true);
    try {
      const page = await list(query, controller.signal);
      if (controller.signal.aborted) return;
      grid.innerHTML = page.items.length ? page.items.map(play => card(play, true)).join('') : '<div class="live-empty"><h3>No plays found.</h3><p>Try a different search or category.</p></div>';
      result.textContent = page.demo ? `${page.demoReason === 'unavailable' ? 'Community service unavailable.' : 'No published community plays yet.'} Showing a local test listing with real radio firmware. It is hidden when real plays are available.${page.items.length ? '' : ' No local test matches these filters.'}` : `${page.total.toLocaleString()} published ${page.total === 1 ? 'play' : 'plays'}`;
      root.querySelector('[data-page-label]').textContent = page.demo ? 'Local test listing' : `Page ${page.page} of ${Math.max(1, Math.ceil(page.total / page.pageSize))}`;
      root.querySelector('[data-previous]').disabled = page.page <= 1; root.querySelector('[data-next]').disabled = !page.hasMore;
      const picks = page.page === 1 && !query.q && !query.categoryId ? page.items.filter(play => play.featured) : [];
      root.querySelector('.live-community-picks').hidden = !picks.length;
      root.querySelector('.live-picks-rail').innerHTML = picks.map(play => card(play)).join('');
    } catch (error) { if (!controller.signal.aborted) { result.textContent = ''; grid.innerHTML = `<div class="live-error"><h3>${error.code === 'AUTH_REQUIRED' ? (query.scope === 'mine' ? 'Sign in to view your plays.' : 'Sign in to continue.') : 'The community is unavailable.'}</h3><p role="alert">${esc(error.message)}</p>${error.code === 'AUTH_REQUIRED' ? '<button class="dev-button dev-dark" data-platform-signin>Sign in to Sugarat</button>' : ''}<button class="dev-button" data-refresh>Try again</button></div>`; } }
    finally { if (!controller.signal.aborted) grid.setAttribute('aria-busy', 'false'); }
  }
  const loadOptions = () => api({ action: 'options' }).then(options => {
    if (!root.isConnected) return;
    root.querySelector('.live-categories').innerHTML = '<button type="button" data-category="all" aria-pressed="true">All categories</button>' + options.categories.filter(c => !hiddenCategories.has(c.name.trim().toLowerCase())).map(c => `<button type="button" data-category="${esc(c.id)}" aria-pressed="false">${esc(c.name)}</button>`).join('');
  }).catch(() => {});
  const unsubscribe = onAccount(() => { if (!root.isConnected) { unsubscribe(); return; } query.page = '1'; void loadOptions(); void load(); });
  window.addEventListener('sugarat:plays-changed', () => { if (root.isConnected) void load(); });
  void loadOptions();
  root.addEventListener('click', event => {
    if (event.target.closest('[data-refresh]')) void load();
    const category = event.target.closest('[data-category]'), scope = event.target.closest('[data-scope]');
    if (scope) { query.scope = scope.dataset.scope; query.page = '1'; root.querySelectorAll('[data-scope]').forEach(b => b.setAttribute('aria-pressed', String(b === scope))); void load(); }
    if (category) { query.page = '1'; if (category.dataset.category === 'all') delete query.categoryId; else query.categoryId = category.dataset.category; root.querySelectorAll('[data-category]').forEach(b => b.setAttribute('aria-pressed', String(b === category))); void load(); }
    if (event.target.closest('[data-next]')) { query.page = String(Number(query.page) + 1); void load(); }
    if (event.target.closest('[data-previous]')) { query.page = String(Math.max(1, Number(query.page) - 1)); void load(); }
  });
  root.querySelector('input[type="search"]').oninput = event => { clearTimeout(searchTimer); const q = event.target.value.trim(); searchTimer = setTimeout(() => { query.q = q; query.page = '1'; void load(); }, 250); };
  void load();
  const selected = new URLSearchParams(location.search).get('play');
  if (selected === radioDemoId || /^[1-9]\d*$/.test(selected || '')) void openPlay(selected);
}
