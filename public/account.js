(function () {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = (amount, currency = 'usd') => { try { return new Intl.NumberFormat('en-US', {style:'currency', currency:String(currency).toUpperCase()}).format(Number(amount) / 100); } catch (_) { return '—'; } };
  const offers = window.SugarOffer;
  const product = id => id === offers.core.id ? offers.core : (window.BINEU_PRODUCTS || []).find(p => p.id === id);
  let active, session = null, generation = 0, sessionRevision = 0;
  const checkoutIntents = new Map();
  const safeReturn = value => /^#\/(checkout|account)(?:\?[^#]*)?$/.test(value || '') || /^#\/order\/[a-zA-Z0-9_-]+(?:\?[^#]*)?$/.test(value || '') ? value : '#/account';
  const signInLink = value => '#/account?return=' + encodeURIComponent(safeReturn(value));
  function updateHeader() {
    document.querySelectorAll('[data-account-link]').forEach(a => { a.textContent = offers.provider === 'shopify' ? 'Orders & support' : session ? 'Account' : 'Sign in'; a.setAttribute('aria-label', offers.provider === 'shopify' ? 'Orders and support' : session ? 'Your account and orders' : 'Sign in with your email'); });
  }
  function setSession(user) { session = user || null; sessionRevision++; updateHeader(); }
  window.addEventListener('sugar:releases', updateHeader);
  async function api(path, options = {}, signal) {
    const requestController = new AbortController(); let timedOut = false;
    const abort = () => requestController.abort();
    if (signal?.aborted) abort(); else signal?.addEventListener('abort', abort, {once:true});
    const timeout = setTimeout(() => { timedOut = true; abort(); }, 25000);
    try {
      const response = await fetch(path, {credentials:'same-origin', cache:'no-store', ...options, headers:{'Accept':'application/json', ...(options.body ? {'Content-Type':'application/json'} : {}), ...options.headers}, signal:requestController.signal});
      const data = await response.json().catch(() => null);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('This service is temporarily unavailable. Please try again later.');
      if (!response.ok) {
        const error = new Error(data.error?.message || (response.status === 401 ? 'Please sign in again to continue.' : 'We could not finish that request. Please try again.'));
        error.status = response.status; error.code = data.error?.code; error.retryAfter = Number(data.retryAfter || response.headers.get('Retry-After') || 0); throw error;
      }
      return data;
    } catch (error) { if (timedOut) throw new Error('The connection took too long. Please try again.'); throw error; }
    finally { clearTimeout(timeout); signal?.removeEventListener('abort', abort); }
  }
  const intentStore = 'BINEU_CHECKOUT_INTENTS';
  const selectionKey = items => (session?.id || '') + ':' + JSON.stringify(items.map(item => ({productid:item.productid,variant:item.variant,bundle:item.bundle,quantity:Number(item.quantity),screen:item.screen || ''})).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));
  function readIntents() {
    try { const stored=JSON.parse(sessionStorage.getItem(intentStore)||'[]'); if (Array.isArray(stored)) for (const entry of stored) if (Array.isArray(entry) && typeof entry[0]==='string' && /^[a-zA-Z0-9-]{16,60}$/.test(entry[1]?.key||'') && Date.now()-Number(entry[1].createdAt)<86400000) checkoutIntents.set(entry[0],entry[1]); } catch (_) {}
    for (const [key,value] of checkoutIntents) if (Date.now()-Number(value.createdAt)>=86400000) checkoutIntents.delete(key);
  }
  function saveIntents() { try { sessionStorage.setItem(intentStore,JSON.stringify([...checkoutIntents].slice(-20))); } catch (_) {} }
  function checkoutIntent(items) { readIntents();const key=selectionKey(items);if (!checkoutIntents.has(key)) { checkoutIntents.set(key,{key:crypto.randomUUID(),createdAt:Date.now()});saveIntents(); }return checkoutIntents.get(key).key; }
  function forgetIntent(items) { readIntents();checkoutIntents.delete(selectionKey(items));saveIntents(); }
  const post = (path, data, signal) => api(path, {method:'POST', body:JSON.stringify(data)}, signal);
  const isAbort = error => error?.name === 'AbortError';
  const notice = (text, kind = '') => `<p class="ba-notice ${kind}" role="status">${esc(text)}</p>`;
  const button = (text, action, disabled = false) => `<button type="button" class="bc-button ba-primary" data-account-action="${action}" ${disabled ? 'disabled' : ''}>${text}</button>`;
  function errorIn(node, error) { if (node?.isConnected && !isAbort(error)) { node.textContent = error.message || 'Something went wrong. Please try again.'; node.hidden = false; } }
  function shell(kicker, title, lead, body, kind = '') {
    return `<section class="ba-page ${kind}"><div class="ba-page-intro"><p class="bc-kicker">${kicker}</p><h1>${title}</h1><p class="ba-lead">${lead}</p></div>${body}</section>`;
  }
  function render(page, id, query) {
    if (page === 'checkout') return shell('', 'Checkout.', 'Review your selection and availability.', '<div class="ba-checkout-layout"><div data-checkout-items></div><aside class="ba-review-panel" data-account-content aria-live="polite"><p class="ba-loading">Checking your selection…</p></aside></div>', 'ba-checkout');
    if (page === 'order') return shell('', 'Your order.', 'Payment status and order details.', '<div class="ba-order-content" data-account-content aria-live="polite"><p class="ba-loading">Checking your order…</p></div>', 'ba-order');
    return shell('', 'Your account.', 'Sign-in and order history.', '<div class="ba-account-layout"><div class="ba-account-art" aria-hidden="true"><img src="assets/world/heart-cutout.webp?v=sugarat14" alt="" width="700" height="700" decoding="async"></div><div class="ba-account-panel" data-account-content aria-live="polite"><p class="ba-loading">Opening your space…</p></div></div>', 'ba-account');
  }
  function itemImage(item) {
    const p = product(item.productid), v = p?.variants?.find(v => v.name === item.variant);
    const src = v?.image || p?.image;
    return src ? `<img src="${esc(window.BINEU_CUTOUTS?.[src] || src)}" alt="${esc(item.name || p?.name || 'Your selection')}" loading="lazy" decoding="async">` : '';
  }
  function itemRows(items, priced = false, releases) {
    return `<ul class="ba-items">${items.map(item => {
      const known = offers.has(item.productid), current = known && offers.validSelection(item.productid, item.variant, item.bundle);
      const planned = current ? offers.price(item.productid, item.bundle, item.variant) : null;
      const amount = priced ? item.lineTotal ?? item.unitAmount * item.quantity : planned === null ? null : planned * 100 * item.quantity;
      const showScreen = item.screen && !(known && item.bundle === offers.ACCESSORY);
      let availability = '';
      if (releases && known) {
        const state = offers.status(item.productid, item.variant, item.bundle, releases);
        availability = current ? ({ 'sold-out':'Sold out', preorder:'Preorder request', study:'Studio study', 'not-listed':'Not available for purchase', unavailable:'Availability could not be checked' })[state] || '' : 'Choose a current option';
      }
      return `<li>${itemImage(item)}<div><h3>${esc(item.name || product(item.productid)?.name || item.productid)}</h3><p>${esc(item.variant)} · ${esc(item.bundle)}</p><p class="ba-item-detail">${showScreen ? 'Screen: ' + esc(item.screen) + ' · ' : ''}Quantity ${Number(item.quantity)}</p>${availability ? `<p class="ba-item-detail">${esc(availability)}</p>` : ''}${amount === null ? '' : `<strong>${money(amount, item.currency)}</strong>`}</div></li>`;
    }).join('')}</ul>`;
  }
  async function init(container, page, id, query = '') {
    active?.abort();
    const controller = new AbortController(); active = controller;
    const {signal} = controller; const run = ++generation;
    const params = new URLSearchParams(query), content = container.querySelector('[data-account-content]');
    if (!content) return;
    const current = () => !signal.aborted && run === generation && content.isConnected;
    const timers = new Set();
    signal.addEventListener('abort', () => { for (const timer of timers) { clearTimeout(timer); clearInterval(timer); } });
    const later = (fn, delay) => { const timer = setTimeout(() => { timers.delete(timer); if (current()) fn(); }, delay); timers.add(timer); return timer; };
    const feedback = () => content.querySelector('[data-account-feedback]');
    const showFailure = error => { if (!current() || isAbort(error)) return; content.innerHTML = `<h2>Let’s try that again.</h2>${notice(error.message, 'ba-error')}<a class="ba-text-link" href="#/shop">Keep exploring</a>${button('Try again', 'reload')}`; content.querySelector('[data-account-action="reload"]').onclick = () => init(container, page, id, query); };
    let status;
    try {
      const store = await api('/api/store/status', {}, signal);
      if (!current()) return;
      status = store;
      offers.setStore(store);
      if (store.provider === 'shopify') { setSession(null); await shopifyPage(container, content, page, store, signal, current); return; }
      const auth = await api('/api/auth/session', {}, signal);
      if (!current()) return;
      setSession(auth.user);
    } catch (error) { showFailure(error); return; }
    const returnTo = safeReturn(params.get('return'));
    function login() {
      let email = '', cooldownUntil = 0, expiryAt = 0, codeSent = false, busy = false;
      const draw = () => {
        if (!current()) return;
        if (!status.emailAvailable) {
          content.innerHTML = '<h2>Accounts open at launch.</h2><p>Your saved pieces and bag are available on this device.</p><div class="ba-account-links"><a class="bc-button" href="#/saved">Saved pieces</a><a class="ba-text-link" href="#/bag">View bag</a></div><a class="ba-text-link" href="#/waitlist">Button launch updates</a>';
          return;
        }
        content.innerHTML = codeSent ? `<p class="bc-kicker">CHECK YOUR INBOX</p><h2>Your code is on its way.</h2><p>Enter the six-digit code sent to <strong>${esc(email)}</strong>.</p><form data-auth-form="verify" class="ba-form"><label for="ba-code">Verification code</label><input id="ba-code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" minlength="6" required placeholder="000000" aria-describedby="ba-code-help"><p id="ba-code-help" class="ba-fine">The code expires in 10 minutes. Use the latest code in your inbox.</p><button class="bc-button ba-primary" type="submit">Sign in</button><p data-account-feedback class="ba-feedback ba-error" role="alert" hidden></p></form><div class="ba-auth-options">${button('Send another code', 'resend')}<button class="ba-text-button" data-account-action="change-email" type="button">Use another email</button></div><p data-code-timer class="ba-fine" aria-live="off"></p>` : `<h2>Email sign-in.</h2><p>Sign in or create your account with a code. No password to remember.</p><form data-auth-form="send" class="ba-form"><label for="ba-email">Your email address</label><input id="ba-email" name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="254" required placeholder="you@example.com" value="${esc(email)}"><button class="bc-button ba-primary" type="submit" ${status.emailAvailable ? '' : 'disabled'}>Send my code</button><p data-account-feedback class="ba-feedback ba-error" role="alert" hidden></p></form>${status.emailAvailable ? '' : notice('Email sign-in is not open yet. You can keep exploring and save a selection on this device.')}<p class="ba-fine">We use your email to verify your account and connect you with your orders. <a href="#/privacy">Privacy details</a></p><a class="ba-text-link" href="#/shop">Keep exploring</a>`;
        content.querySelector('form')?.addEventListener('submit', submit, {signal});
        content.querySelector('[data-account-action="change-email"]')?.addEventListener('click', () => { if (busy) return; codeSent = false; draw(); content.querySelector('input')?.focus(); }, {signal});
        content.querySelector('[data-account-action="resend"]')?.addEventListener('click', () => { if (!busy && Date.now() >= cooldownUntil) sendCode(); }, {signal});
        tick();
      };
      const setBusy = value => {
        busy = value; content.setAttribute('aria-busy', String(value));
        content.querySelectorAll('button').forEach(b => { b.disabled = value || (!codeSent && !status.emailAvailable); });
        const submitButton = content.querySelector('button[type="submit"]');
        if (submitButton) submitButton.textContent = value ? (codeSent ? 'Checking your code…' : 'Sending your code…') : (codeSent ? 'Sign in' : 'Send my code');
        tick();
      };
      const tick = () => {
        if (!current()) return;
        const remaining = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
        if (!codeSent) { const send = content.querySelector('button[type="submit"]'); if (send && !busy) { send.disabled = !status.emailAvailable || remaining > 0; send.textContent = remaining ? `Try again in ${remaining}s` : 'Send my code'; } return; }
        const resend = content.querySelector('[data-account-action="resend"]');
        if (resend) { resend.disabled = busy || remaining > 0; resend.textContent = remaining ? `Resend in ${remaining}s` : 'Send another code'; }
        const timer = content.querySelector('[data-code-timer]');
        if (timer) timer.textContent = Date.now() >= expiryAt ? 'This code has expired. Send another code to continue.' : 'Can’t see it? Check your spam or junk folder.';
      };
      async function sendCode() {
        if (busy || !status.emailAvailable) return;
        const errorNode = feedback(); if (errorNode) errorNode.hidden = true; setBusy(true);
        try {
          const data = await post('/api/auth/send', {email}, signal); if (!current()) return;
          if (data.ok !== true) throw new Error('The verification email could not be confirmed. Please try again.');
          cooldownUntil = Date.now() + Math.max(1, Number(data.resendAfter || data.retryAfter || 60)) * 1000;
          expiryAt = Date.now() + Math.max(1, Number(data.expiresIn || 600)) * 1000;
          codeSent = true; draw(); content.querySelector('#ba-code')?.focus();
        } catch (error) { if (error.retryAfter) cooldownUntil = Date.now() + error.retryAfter * 1000; errorIn(feedback(), error); }
        finally { if (current()) setBusy(false); }
      }
      async function submit(event) {
        event.preventDefault(); const form = event.currentTarget;
        if (busy || !form.reportValidity()) return;
        if (!codeSent) { email = String(new FormData(form).get('email')).trim().toLowerCase(); await sendCode(); return; }
        const code = String(new FormData(form).get('code') || '').trim();
        const errorNode = feedback(); errorNode.hidden = true; setBusy(true);
        try { const data = await post('/api/auth/verify', {email, code}, signal); if (!current()) return; if(!data.user?.id || !data.user?.email) throw new Error('Your sign-in could not be confirmed. Please try again.'); setSession(data.user); form.reset(); if (location.hash === returnTo) await account(); else location.hash = returnTo; }
        catch (error) { errorIn(feedback(), error); }
        finally { if (current()) setBusy(false); }
      }
      draw(); const timer = setInterval(tick, 1000); timers.add(timer);
    }
    async function account() {
      if (!session) { login(); return; }
      content.innerHTML = `<h2>Account details.</h2><p class="ba-email">${esc(session.email)}</p><div class="ba-account-links"><a class="bc-button" href="#/bag">Your bag</a><button class="ba-text-button" type="button" data-account-action="logout">Sign out</button></div><p class="ba-fine">Your orders belong to this account. Unpurchased selections stay on this device.</p><div class="ba-orders"><h3>Your orders</h3><div data-orders-list><p class="ba-loading">Loading your orders…</p></div></div><p data-account-feedback class="ba-feedback ba-error" role="alert" hidden></p>`;
      content.querySelector('[data-account-action="logout"]').onclick = async event => {
        const b = event.currentTarget; b.disabled = true;
        try { await post('/api/auth/logout', {}, signal); if (!current()) return; setSession(null); checkoutIntents.clear(); saveIntents(); login(); }
        catch (error) { errorIn(feedback(), error); b.disabled = false; }
      };
      try {
        const data = await api('/api/orders', {}, signal); if (!current()) return;
        const list = content.querySelector('[data-orders-list]'); if (!list) return;
        list.innerHTML = data.orders?.length ? `<ul class="ba-order-list">${data.orders.map(order => `<li><a href="#/order/${encodeURIComponent(order.id)}"><span><b>${statusLabel(order.status)}</b><small>${esc(dateLabel(order.createdAt))} · ${esc(shortId(order.id))}</small></span><strong>${order.total != null ? money(order.total, order.currency) : money(order.subtotal, order.currency)}</strong></a></li>`).join('')}</ul>` : `<p>No orders yet. Your next little thing is out there.</p><a class="ba-text-link" href="#/shop">Find your style</a>`;
      } catch (error) { if (!current() || isAbort(error)) return; if (error.status === 401) { setSession(null); login(); } else { const list = content.querySelector('[data-orders-list]'); if (list) list.innerHTML = notice(error.message, 'ba-error'); } }
    }
    async function checkout() {
      const cart = window.BineuCommerce, allItems = cart.getBagItems();
      const itemHost = container.querySelector('[data-checkout-items]'), releases = status.catalog || [];
      if (!allItems.length) { itemHost.innerHTML = '<p>Your bag is empty.</p>'; content.innerHTML = cart.getMigrationNote?.() ? '<h2>Your bag has been updated.</h2><p>The Button and its accessories are sold individually. You can reselect your pieces in the bag.</p><a class="bc-button" href="#/bag">Review your bag</a>' : '<h2>Explore the collection.</h2><a class="bc-button" href="#/shop">Find your style</a>'; return; }
      const migration = cart.getMigrationNote?.() ? '<p class="ba-fine">A previous combined selection was removed. <a href="#/bag">Review the individually sold pieces in your bag.</a></p>' : '';
      offers.setReleases(releases);
      const items = cart.getCheckoutItems
        ? [...cart.getCheckoutItems().filter(item => offers.has(item.productid)), ...allItems.filter(item => !offers.has(item.productid))]
        : allItems;
      itemHost.innerHTML = `<div class="ba-section-line"><h2>Your selection</h2><a href="#/bag">Edit bag</a></div>${migration}${itemRows(allItems, false, releases)}`;
      const canPay = item => {
        const row = releases.find(entry => entry.productid === item.productid && entry.variant === item.variant && entry.bundle === item.bundle);
        return row && (!row.screens || row.screens.includes(item.screen)) &&
          (!offers.has(item.productid) || offers.status(item.productid, item.variant, item.bundle, releases) === 'available');
      };
      if (!status.checkoutAvailable || items.length !== allItems.length || !allItems.every(canPay)) {
        const item = allItems.length === 1 ? allItems[0] : null;
        const reserveRow = item && releases.find(row => row.productid === item.productid && row.variant === item.variant && row.bundle === item.bundle);
        const canReserve = item && offers.validSelection(item.productid, item.variant, item.bundle) &&
          (!item.screen || (reserveRow?.screens || offers.screens).includes(item.screen)) &&
          offers.status(item.productid, item.variant, item.bundle, releases) === 'preorder';
        content.innerHTML = canReserve
          ? `<h2>Request a preorder.</h2><p>We’ll save this selection as a preorder request. No payment is taken.</p><a class="bc-button ba-primary" href="${esc(offers.reserveHref(item))}">Request preorder</a><a class="ba-text-link" href="#/bag">Back to your bag</a>`
          : '<h2>Review your bag.</h2><p>Some selections are unavailable for payment. Return to your bag to review the options for each piece.</p><a class="bc-button ba-primary" href="#/bag">Back to your bag</a>';
        return;
      }
      const signIn = !session ? `<a class="bc-button ba-primary" href="${signInLink('#/checkout')}">Sign in to continue</a><p class="ba-fine">Use your own email to keep your order connected to you.</p>` : `<p class="ba-checkout-email">Checking out as<br><strong>${esc(session.email)}</strong> <a href="#/account?return=%23%2Fcheckout">Account</a></p>`;
      content.innerHTML = `<h2>Order review.</h2>${signIn}<p class="ba-fine">Final product prices are confirmed before checkout. Shipping, any tax and payment options are shown on the secure payment page.</p><p data-account-feedback class="ba-feedback ba-error" role="alert" hidden></p>`;
      if (!session) return;
      content.insertAdjacentHTML('beforeend', '<p class="ba-loading" data-quote-loading>Confirming prices and availability…</p>');
      try {
        const quote = await post('/api/checkout/quote', {items}, signal); if (!current()) return;
        container.querySelector('[data-quote-loading]')?.remove(); itemHost.innerHTML = `<div class="ba-section-line"><h2>Your selection</h2><a href="#/bag">Edit bag</a></div>${migration}${itemRows(quote.items, true)}`;
        content.insertAdjacentHTML('beforeend', `<dl class="ba-totals"><div><dt>Items</dt><dd>${money(quote.subtotal, quote.currency)}</dd></div><div><dt>Shipping & tax</dt><dd>Shown at payment</dd></div></dl>${button('Continue to secure payment', 'checkout')}<p class="ba-fine">Your payment details are entered directly with Stripe. You can review the full total before you pay.</p>`);
        content.querySelector('[data-account-action="checkout"]').onclick = async event => {
          const b = event.currentTarget; if (b.disabled) return; b.disabled = true; b.textContent = 'Opening secure checkout…'; feedback().hidden = true;
          const intent = checkoutIntent(items);
          try {
            const reviewed = quote.items.map(item => ({productid:item.productid, variant:item.variant, bundle:item.bundle,
              screen:item.screen, quantity:item.quantity, expectedUnitAmount:item.unitAmount}));
            const result = await post('/api/checkout', {items:reviewed, idempotencyKey:intent}, signal); if (!current()) return;
            const url = new URL(result.url, location.origin); const ownOrder=url.origin===location.origin && url.pathname==='/' && /^#\/order\/[a-zA-Z0-9_-]+(?:\?[^#]*)?$/.test(url.hash); if (!ownOrder && (url.protocol !== 'https:' || url.hostname !== 'checkout.stripe.com')) throw new Error('The payment link could not be verified. Please try again.');
            location.assign(url.href);
          } catch (error) {
            if (['checkout_expired','selection_changed','order_expired','idempotency_conflict','price_changed'].includes(error.code)) forgetIntent(items);
            if (error.status === 401) { setSession(null); location.hash = signInLink('#/checkout'); return; }
            if (!current()) return;
            errorIn(feedback(), error);
            b.disabled = false;
            if (['price_changed','selection_changed','unavailable_item','checkout_unavailable'].includes(error.code)) {
              b.textContent = 'Refresh order review';
              b.onclick = () => init(container,page,id,query);
            } else b.textContent = 'Continue to secure payment';
          }
        };
      } catch (error) { container.querySelector('[data-quote-loading]')?.remove(); if (error.status === 401) { setSession(null); location.hash = signInLink('#/checkout'); } else errorIn(feedback(), error); }
    }
    async function order() {
      if (!session) { content.innerHTML = `<h2>This order is personal.</h2><p>Sign in with the email used for this order to see its details.</p><a class="bc-button" href="${signInLink('#/order/' + encodeURIComponent(id || ''))}">Sign in to view order</a>`; return; }
      if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id || '')) { content.innerHTML = '<h2>We couldn’t find that order.</h2><a class="bc-button" href="#/account">Your account</a>'; return; }
      let attempts = 0, paidItemsCleared = false, loading = false, pollTimer;
      async function loadOrder() {
        if (loading || !current()) return; loading = true;
        if(pollTimer){clearTimeout(pollTimer);timers.delete(pollTimer);pollTimer=null;}
        try {
          const data = await api('/api/orders/' + encodeURIComponent(id), {}, signal); if (!current()) return;
          const o = data.order, paid = o.status === 'paid', open = ['open','pending'].includes(o.status);
          if (paid) forgetIntent(o.items || []);
          paidItemsCleared = paidItemsCleared || window.BineuCommerce.hasRemovedOrder(o.id);
          const cancelled = params.get('payment') === 'cancelled';
          const message = paid ? 'Payment received. This order is saved to your account.' : open ? (cancelled ? 'You left the payment page. Your order has not been marked as paid.' : 'We’re checking for payment confirmation. An order is confirmed only after payment is verified.') : o.status === 'expired' ? 'This payment link has expired. You can return to your bag to start again.' : 'Payment was not completed. Your selection is still in your bag.';
          content.innerHTML = `<div class="ba-order-heading"><div><p class="bc-kicker">${esc(shortId(o.id))} · ${esc(dateLabel(o.createdAt))}</p><h2>${statusLabel(o.status)}</h2><p>${message}</p></div><a class="ba-text-link" href="#/account">All your orders</a></div><div class="ba-checkout-layout"><div>${itemRows(o.items || [], true)}</div><aside class="ba-review-panel"><h3>Order summary</h3><dl class="ba-totals"><div><dt>Items</dt><dd>${money(o.subtotal, o.currency)}</dd></div><div><dt>Shipping</dt><dd>${o.shipping == null ? 'Shown at payment' : money(o.shipping, o.currency)}</dd></div><div><dt>Tax (included in total)</dt><dd>${o.tax == null ? 'Shown at payment' : money(o.tax, o.currency)}</dd></div>${o.total != null ? `<div class="ba-total"><dt>Total</dt><dd>${money(o.total, o.currency)}</dd></div>` : ''}</dl>${open ? button('Check payment status', 'refresh-order') : ''}${open && safeCheckoutUrl(o.checkoutUrl) ? `<a class="bc-button ba-primary" href="${esc(o.checkoutUrl)}">Continue payment</a>` : ''}${paid && !paidItemsCleared ? button('Remove purchased items from bag', 'clear-purchased') : ''}${paid ? '<p class="ba-fine">Your receipt and payment details are provided through checkout. Keep this order reference for your records.</p>' : '<a class="ba-text-link" href="#/bag">Back to your bag</a>'}<p data-account-feedback class="ba-feedback" role="status" hidden></p></aside></div>`;
          content.querySelector('[data-account-action="refresh-order"]')?.addEventListener('click', event => { event.currentTarget.disabled = true; loadOrder(); }, {signal});
          content.querySelector('[data-account-action="clear-purchased"]')?.addEventListener('click', event => { window.BineuCommerce.removePurchasedItems(o.items || [], o.id); paidItemsCleared = true; event.currentTarget.remove(); const note = feedback(); note.textContent = 'Purchased items removed. Any other selections remain in your bag.'; note.hidden = false; }, {signal});
          if (open && attempts++ < 5) pollTimer = later(loadOrder, 5000);
        } catch (error) { if (error.status === 401) { setSession(null); order(); } else showFailure(error); }
        finally { loading = false; }
      }
      await loadOrder();
    }
    if (page === 'checkout') await checkout(); else if (page === 'order') await order(); else await account();
    if(current()) window.BineuTypography?.refresh(content);
  }
  async function shopifyPage(container, content, page, store, signal, current) {
    if (page !== 'checkout') {
      content.innerHTML = '<h2>Orders &amp; support.</h2><p>Your order confirmation and order-status link are provided by Shopify after checkout. Use the link in your confirmation email to track an order.</p><p>For help, include your order number when contacting the studio.</p><a class="bc-button ba-primary" href="#/contact?topic=support">Contact the studio</a><a class="ba-text-link" href="#/bag">View your bag</a>';
      return;
    }
    const items = window.BineuCommerce.getBagItems();
    const itemHost = container.querySelector('[data-checkout-items]');
    itemHost.innerHTML = `<div class="ba-section-line"><h2>Your selection</h2><a href="#/bag">Edit bag</a></div>${itemRows(items, false, store.catalog || [])}`;
    if (!items.length) { content.innerHTML = '<h2>Your bag is empty.</h2><a class="bc-button" href="#/shop">Explore the collection</a>'; return; }
    if (!store.catalogAvailable) { content.innerHTML = '<h2>We couldn’t check the shop.</h2><p>Please refresh to check current prices and availability before purchasing.</p><a class="bc-button" href="#/bag">Back to your bag</a>'; return; }
    content.innerHTML = '<h2>Order review.</h2><p class="ba-loading">Confirming current prices and availability…</p>';
    try {
      const review = await post('/api/checkout/quote', { items }, signal);
      if (!current()) return;
      const campaignCode = new URLSearchParams(location.search).get('discount');
      const discountCode = campaignCode === 'LAUNCHSET20' &&
        review.items.some(item => item.productid === 'button-twist-launch') ? campaignCode : '';
      const discountNote = discountCode
        ? '<p class="ba-fine">The Button + Twist event discount will be verified by Shopify at checkout. <a href="/#/checkout">Continue without the offer</a></p>'
        : '';
      itemHost.innerHTML = `<div class="ba-section-line"><h2>Your selection</h2><a href="#/bag">Edit bag</a></div>${itemRows(review.items, true)}`;
      content.innerHTML = `<h2>Order review.</h2><dl class="ba-totals"><div><dt>${discountCode ? 'Items before discount' : 'Items'}</dt><dd>${money(review.subtotal, review.currency)}</dd></div><div><dt>Shipping &amp; tax</dt><dd>Shown at checkout</dd></div></dl>${discountNote}${button('Continue to secure checkout', 'shopify-checkout')}<p class="ba-fine">You can review shipping, tax and the final total on Shopify before you pay. No sign-in is required here.</p><p data-account-feedback class="ba-feedback ba-error" role="alert" hidden></p>`;
      content.querySelector('[data-account-action="shopify-checkout"]').onclick = async event => {
        const action = event.currentTarget;
        if (action.disabled) return;
        action.disabled = true; action.textContent = 'Opening secure checkout…';
        try {
          const result = await post('/api/checkout', {items: review.items.map(item => ({
            productid: item.productid, variant: item.variant, bundle: item.bundle,
            screen: item.screen, quantity: item.quantity, expectedUnitAmount: item.unitAmount,
          })), ...(discountCode ? { discountCode } : {})}, signal);
          if (!current()) return;
          const url = new URL(result.url);
          if (url.protocol !== 'https:' || url.hostname !== store.storeDomain || url.username || url.password || !/^\/(?:cart\/c\/|checkouts\/)/.test(url.pathname)) throw new Error('The checkout link could not be verified.');
          location.assign(url.href);
        } catch (error) {
          if (!current()) return;
          errorIn(content.querySelector('[data-account-feedback]'), error);
          action.disabled = false; action.textContent = 'Refresh order review';
          action.onclick = () => init(container, 'checkout');
        }
      };
    } catch (error) {
      if (!current() || isAbort(error)) return;
      content.innerHTML = `<h2>Review your bag.</h2>${notice(error.message, 'ba-error')}<a class="bc-button ba-primary" href="#/bag">Back to your bag</a>`;
    }
  }
  function statusLabel(status) { return ({paid:'Payment received',pending:'Awaiting payment',open:'Awaiting payment',expired:'Payment link expired',failed:'Payment not completed'})[status] || 'Checking your order'; }
  function shortId(id) { return 'Order ' + String(id || '').slice(-10).toUpperCase(); }
  function dateLabel(value) { const date = new Date(value); return Number.isFinite(date.valueOf()) ? date.toLocaleDateString('en-US', {year:'numeric',month:'short',day:'numeric'}) : ''; }
  function safeCheckoutUrl(url) { try { const parsed = new URL(url); return parsed.protocol === 'https:' && parsed.hostname === 'checkout.stripe.com'; } catch (_) { return false; } }
  window.addEventListener('bineu:route', event => { if (!['account','checkout','order'].includes(event.detail?.page)) { active?.abort(); generation++; } });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    setSession(null);
    const [path,query='']=(location.hash.slice(1)||'/').split('?'),parts=path.split('/').filter(Boolean),page=parts[0],main=document.querySelector('#main');
    if (['account','checkout','order'].includes(page) && main) {
      const content=main.querySelector('[data-account-content]');if(content)content.innerHTML='<p class="ba-loading">Checking your account…</p>';
      init(main,page,parts[1],query);
    } else { const revision=sessionRevision;api('/api/auth/session').then(data=>{if(sessionRevision===revision)setSession(data.user);}).catch(()=>{}); }
  });
  window.BineuAccount = {render, init, signInLink};
  const initialRevision = sessionRevision;
  api('/api/auth/session').then(data => { if (sessionRevision === initialRevision) setSession(data.user); }).catch(() => {});
})();
