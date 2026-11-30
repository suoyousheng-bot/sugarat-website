import { initPlatformAccount, openSignIn } from './platform-account.js';
import { openEditor } from './platform-editor.js';
import { renderDeveloperPage, initDeveloperPage } from './developer-page.js';
import { initCommunityPage, handlePlayCardClick, createPlay } from './community-ui.js';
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
  handlePlayCardClick(event);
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
