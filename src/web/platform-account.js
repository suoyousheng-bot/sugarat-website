let current = { status: 'signed-out', account: null }, checking, active, popup, timer;
const listeners = new Set();
export const accountState = () => current;
export function onAccount(listener) { listeners.add(listener); return () => listeners.delete(listener); }
function publish(value) {
  const changed = current.status !== value.status || current.account !== value.account;
  current = value;
  (globalThis.document?.querySelectorAll('[data-platform-signin]') || []).forEach(button => { const label = value.status === 'signed-in' ? 'Sugarat account ✓' : 'Sign in to Sugarat'; button.setAttribute('aria-label', label); button.title = label; if (!button.classList.contains('platform-signin-icon')) button.textContent = label; });
  if (changed) { for (const listener of listeners) listener(value); globalThis.window?.dispatchEvent(new Event('sugarat:account')); }
}
export async function accountRequest(body) {
  const response = await fetch('/api/sugarat-account', { method: body ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(30000), headers: body ? { 'Content-Type': 'application/json' } : {}, ...(body ? { body: JSON.stringify(body) } : {}) });
  const value = await response.json();
  if (!response.ok) { const error = new Error(value.error?.message || 'Sign-in service unavailable.'); error.code = value.error?.code; throw error; }
  return value;
}
export function refreshAccount() {
  if (checking) return checking;
  checking = accountRequest().then(value => { publish(value); return value; }).catch(error => { if (error.code === 'AUTH_REQUIRED') publish({ status: 'signed-out', account: null }); throw error; }).finally(() => { checking = null; });
  return checking;
}
export function requireSignIn() { publish({ status: 'signed-out', account: null }); }
/** Authorize in the current tab; the server retains only an allowlisted return page. */
export async function redirectToSignIn(upload = false) {
  const value = await accountRequest({ action: 'start', returnTo: '/#/play/mine' + (upload ? '?upload=1' : '') });
  const target = new URL(value.authorizeUrl);
  if (target.protocol !== 'https:' || target.username || target.password) throw new Error('Invalid authorization page.');
  location.assign(target.href);
}
export function openSignIn() {
  if (active?.isConnected) { active.showModal(); return; }
  const dialog = document.createElement('dialog'); active = dialog;
  dialog.className = 'live-dialog live-platform-account'; dialog.setAttribute('aria-label', 'Sugarat account');
  const signedIn = current.status === 'signed-in';
  dialog.innerHTML = `<button class="live-dialog-close" aria-label="Close account dialog">×</button><div class="live-dialog-body"><p class="dev-eyebrow">SUGARAT / DEOTALAND</p><h2>${signedIn ? 'Your Sugarat account.' : 'Connect your account.'}</h2><p>${signedIn ? 'Your account is connected to the same firmware community as Sugarat IDE.' : 'Sign in to manage your plays or publish firmware. You can browse public plays without an account.'}</p><div class="dev-actions"><button class="dev-button dev-cream" data-account-action>${signedIn ? 'Sign out' : 'Continue to authorization'}</button><button class="dev-button dev-border" data-cancel hidden>Cancel authorization</button></div><p role="status" data-account-status></p><a data-account-fallback target="_blank" rel="noopener" hidden>Open authorization page</a>${signedIn ? '<a class="dev-button dev-border" href="/#/play/mine">My plays</a>' : ''}</div>`;
  document.body.append(dialog); dialog.showModal();
  let running = false, deadline;
  const status = dialog.querySelector('[data-account-status]'), action = dialog.querySelector('[data-account-action]'), cancel = dialog.querySelector('[data-cancel]');
  async function stop(cancelRemote = true) { clearTimeout(timer); if (running && cancelRemote) await accountRequest({ action: 'cancel' }).catch(() => {}); running = false; popup?.close(); popup = null; }
  dialog.querySelector('.live-dialog-close').onclick = () => dialog.close();
  dialog.addEventListener('close', () => { void stop(); dialog.remove(); if (active === dialog) active = null; }, { once: true });
  cancel.onclick = async () => { await stop(); status.textContent = 'Authorization cancelled. You can try again.'; action.disabled = false; cancel.hidden = true; };
  action.onclick = async () => {
    action.disabled = true;
    if (signedIn) {
      try { await accountRequest({ action: 'sign-out' }); publish({ status: 'signed-out', account: null }); try { localStorage.setItem('sugarat.account.changed', String(Date.now())); } catch {} dialog.close(); }
      catch (error) { status.textContent = error.message; action.disabled = false; }
      return;
    }
    popup = window.open('about:blank', 'sugarat-authorization', 'popup,width=680,height=780');
    if (popup) { popup.opener = null; popup.document.title = 'Connecting to Sugarat…'; }
    status.textContent = 'Opening the platform authorization page…';
    try {
      const value = await accountRequest({ action: 'start' });
      if (!dialog.isConnected) { await accountRequest({ action: 'cancel' }); popup?.close(); return; }
      const target = new URL(value.authorizeUrl); if (target.protocol !== 'https:') throw new Error('Invalid authorization page.');
      running = true; cancel.hidden = false; deadline = Date.now() + 300000;
      if (popup) popup.location.replace(target.href);
      else { const fallback = dialog.querySelector('[data-account-fallback]'); fallback.href = target.href; fallback.hidden = false; }
      status.textContent = 'Complete sign-in and authorization in the platform window. This page will update automatically.';
      const poll = async () => {
        if (!running || !dialog.isConnected) return;
        try {
          const state = await refreshAccount();
          if (state.status === 'signed-in') { await stop(false); try { localStorage.setItem('sugarat.account.changed', String(Date.now())); } catch {} dialog.close(); return; }
        } catch { /* A temporary read failure does not finish authorization. */ }
        if (Date.now() >= deadline) { await stop(); status.textContent = 'Authorization was not completed. Start a new sign-in to try again.'; action.disabled = false; cancel.hidden = true; return; }
        timer = setTimeout(poll, 1800);
      };
      timer = setTimeout(poll, 1200);
    } catch (error) { popup?.close(); status.textContent = error.message; action.disabled = false; }
  };
}
export function initPlatformAccount({ headerButton = true } = {}) {
  const header = headerButton && (document.querySelector('.pg-header') || document.querySelector('header'));
  if (header && !header.querySelector('[data-platform-signin]')) {
    const button = document.createElement('button'); button.className = 'platform-signin'; button.dataset.platformSignin = ''; button.textContent = 'Sign in to Sugarat'; const tools = header.querySelector('.sa-tools');
    if (tools) { button.classList.add('platform-signin-icon'); button.setAttribute('aria-label', 'Sign in to Sugarat'); button.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg>'; tools.prepend(button); } else header.append(button);
  }
  document.addEventListener('click', event => { if (event.target.closest('[data-platform-signin]')) openSignIn(); });
  window.addEventListener('focus', () => { void refreshAccount().catch(() => {}); });
  window.addEventListener('storage', event => { if (event.key === 'sugarat.account.changed') void refreshAccount().catch(() => {}); });
  void refreshAccount().catch(() => {});
}
