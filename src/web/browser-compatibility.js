import { esc } from './community-client.js';

export function serialCompatibility({ secureContext = globalThis.isSecureContext, serial = globalThis.navigator?.serial, userAgent = globalThis.navigator?.userAgent || '' } = {}) {
  const hasSerial = typeof serial?.requestPort === 'function';
  const safari = /Safari\//.test(userAgent) && !/Chrome\/|Chromium\/|Edg\/|OPR\//.test(userAgent);
  if (!secureContext) return { supported: false, hasSerial, title: 'Open a secure page to install.', message: 'USB installation needs HTTPS or localhost. Open this page on the same computer as your badge using desktop Chrome or Edge.' };
  if (!hasSerial) return { supported: false, hasSerial, title: safari ? 'Safari cannot install firmware.' : 'USB installation is unavailable in this browser.', message: 'Safari on Mac does not support Web Serial. Copy this page link and open it in desktop Chrome or Edge on the computer connected to your badge. You can still browse plays and download the BIN here.' };
  return { supported: true, hasSerial, title: 'Your browser supports USB installation.', message: 'Connect your badge with a USB data cable. Keep this page open and close other tools using its serial port.' };
}
export function browserNotice(playId) {
  const state = serialCompatibility();
  return `<aside class="live-browser-notice ${state.supported ? 'is-supported' : ''}" role="note"><strong>${esc(state.title)}</strong><p>${esc(state.message)}</p>${state.supported ? '' : `<button type="button" class="dev-button dev-border" data-copy-install-link${playId == null ? '' : ` data-link-play="${esc(playId)}"`}>Copy link for Chrome / Edge</button><input class="live-install-url" aria-label="Installation page link" type="text" readonly hidden><p class="live-browser-status" role="status"></p>`}</aside>`;
}
export async function copyInstallLink(button) {
  // Without a play the link reopens the current page, such as the getting-started guide.
  const url = new URL(button.dataset.linkPlay ? '/playground/community.html' : location.href, location.origin);
  if (button.dataset.linkPlay) url.searchParams.set('play', button.dataset.linkPlay);
  const notice = button.closest('.live-browser-notice'), status = notice.querySelector('.live-browser-status');
  try { await navigator.clipboard.writeText(url.href); status.textContent = 'Link copied. Paste it into desktop Chrome or Edge on this computer.'; }
  catch {
    const input = notice.querySelector('.live-install-url'); input.hidden = false; input.value = url.href; input.focus(); input.select();
    status.textContent = 'Copy the selected link and open it in desktop Chrome or Edge.';
  }
}
