import { initPlatformAccount, openSignIn } from './platform-account.js';
import { openEditor } from './platform-editor.js';
import { renderDeveloperPage, initDeveloperPage } from './developer-page.js';
import { initCommunityPage, openPlay, createPlay, modal } from './community-ui.js';
import { openPlayShare } from './play-share-dialog.js';
import { copyInstallLink } from './browser-compatibility.js';
import { initGettingStarted } from './getting-started.js';
window.SugarDevelopers = { render: renderDeveloperPage, init: initDeveloperPage };
document.addEventListener('error', event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.closest('.live-cover')) return;
  const placeholder = document.createElement('span');
  placeholder.className = 'live-no-cover'; placeholder.textContent = 'Cover unavailable';
  image.replaceWith(placeholder);
}, true);
document.addEventListener('click', event => {
  const code = event.target.closest('[data-download-code]');
  if (code) { event.preventDefault(); event.stopPropagation(); void navigator.clipboard.writeText(code.dataset.downloadCode).then(() => { code.textContent = 'Copied'; setTimeout(() => { if (code.isConnected) code.textContent = code.dataset.downloadCode; }, 1500); }).catch(() => { code.textContent = code.dataset.downloadCode; }); return; }
  const share = event.target.closest('[data-card-share]');
  if (share) { openPlayShare(JSON.parse(share.dataset.cardShare), modal); return; }
  const play = event.target.closest('[data-play-id]');
  if (play) void openPlay(play.dataset.playId);
  const link = event.target.closest('[data-copy-install-link][data-link-play]');
  if (link) void copyInstallLink(link);
  if (event.target.closest('[data-create-play]')) createPlay();
  if (event.target.closest('[data-open-editor]')) void openEditor();
});
function init() { initPlatformAccount(); initCommunityPage(); initGettingStarted(); if (document.querySelector('[data-platform-editor]')) void openEditor(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
else init();
window.addEventListener('bineu:route', event => {
  if (event.detail?.page === 'community') {
    const section = new URLSearchParams(event.detail.query).get('section');
    if (section) document.getElementById(section)?.scrollIntoView();
  }
});
