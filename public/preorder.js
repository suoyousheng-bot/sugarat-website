(function () {
  'use strict';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
  const screens = { button: 'Four-hole button', heart: 'Pixel heart', star: 'Star', monogram: 'Monogram', photo: 'Photo', profile: 'Profile', pet: 'Pet' };

  function readSelection(query) {
    const params = new URLSearchParams(query);
    const offers = window.SugarOffer;
    const id = params.get('productid') || params.get('id') || params.get('product');
    if (!offers || !id) return null;
    const product = id === offers.core.id ? offers.core : (window.BINEU_PRODUCTS || []).find(item => item.id === id);
    if (!product) return null;
    const variant = params.get('variant') || '';
    const bundle = params.has('bundle') ? params.get('bundle') : offers.itemType(id);
    const quantity = Number(params.get('quantity') ?? params.get('qty') ?? '1');
    const screen = params.get('screen') || '';
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99 || (screen && !Object.hasOwn(screens, screen))) return null;
    if (!offers.validSelection(id, variant, bundle) || offers.status(id, variant, bundle) !== 'preorder') return null;
    const price = offers.price(id, bundle);
    if (!Number.isFinite(price) || price <= 0) return null;
    const photo = product.variants?.find(item => item.name === variant)?.image || product.image;
    return { id, product, variant, bundle, quantity, screen, price, photo };
  }

  function productLink(selection) {
    return '#/product/' + encodeURIComponent(selection.id);
  }

  function render(query = '') {
    const item = readSelection(query);
    if (!item) {
      const params = new URLSearchParams(query);
      const id = params.get('productid') || params.get('id') || params.get('product');
      const link = window.SugarOffer?.has(id) ? `<a href="${productLink({ id })}">Back to the piece</a>` : '<a href="#/shop">Browse the wardrobe</a>';
      return `<section class="si-page sp-unavailable"><div class="si-intro"><h1>Preorder requests</h1><p>This selection is unavailable for preorder requests.</p>${link}</div></section>`;
    }
    const { product, quantity, screen, price, variant, bundle, photo } = item;
    const launchStock = window.SugarOffer.launchFinishInStock(item.id, variant, bundle);
    const line = (term, value) => `<div><dt>${term}</dt><dd>${escape(value)}</dd></div>`;
    return `<section class="si-page sp-preorder">
      <div class="si-intro"><h1>${launchStock ? 'Reserve Moon Silver' : 'Preorder request'}</h1><figure><img src="${escape(photo)}" alt="${escape(product.name)} in ${escape(variant)}" decoding="async"></figure></div>
      <div class="si-inbox sp-details"><h2>${escape(product.name)}</h2>
        <dl class="sp-details-list">${line('Edition', variant)}${line('Item', bundle === 'Accessory only' ? 'Accessory only · device sold separately' : 'One Moon Silver Button')}${screen && bundle !== 'Accessory only' ? line('Screen artwork', screens[screen]) : ''}
        ${line('Quantity', quantity)}${quantity > 1 ? line('Price per piece', money(price)) : ''}${line('Merchandise subtotal', money(price * quantity))}${line('Due today', '$0')}</dl>
        <p class="sp-explain">${launchStock
          ? 'Leave your email to request Moon Silver. The studio will follow up with shipping and payment details. You decide whether to purchase then.'
          : 'Leave your email for this edition. If the piece becomes available, the studio will email you with availability, shipping and payment details. You decide whether to purchase then.'}</p>
        <form data-preorder-form data-query="${escape(String(query))}">
          <label class="si-field"><span>Email address</span><input type="email" name="email" required maxlength="254" autocomplete="email"></label>
          <p class="si-small">Your email is used for this request. <a href="#/privacy">Privacy</a></p>
          <div class="si-actions"><button type="submit" class="si-submit">${launchStock ? 'Request reservation' : 'Request preorder'}</button><a class="sp-back" href="${productLink(item)}">Back to the piece</a></div>
          <p class="si-feedback" role="status" aria-live="polite"></p>
        </form>
      </div></section>`;
  }

  function init() {
    const form = document.querySelector('[data-preorder-form]');
    if (!form || form.dataset.ready) return;
    const selected = readSelection(form.dataset.query);
    if (!selected) return;
    form.dataset.ready = 'true';
    const feedback = form.querySelector('[role="status"]');
    const submit = form.querySelector('button[type="submit"]');
    const submitLabel = submit.textContent;
    const emailField = form.elements.email;
    let submitting = false;
    let prior = '';
    let submissionId;
    function available() {
      const status = window.SugarOffer.status(selected.id, selected.variant, selected.bundle);
      if (status === 'preorder') return true;
      submit.disabled = true;
      feedback.textContent = status === 'available' ? 'This selection can now be purchased. Return to the piece to buy it.' : 'This selection is no longer taking preorder requests.';
      return false;
    }
    window.SugarOffer.loadReleases().then(() => { if (form.isConnected && !submitting) available(); });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (submitting || !available() || !form.reportValidity()) return;
      const email = emailField.value.trim().toLowerCase();
      if (prior !== email) {
        submissionId = crypto.randomUUID();
        prior = email;
      }
      submitting = true;
      submit.disabled = true;
      emailField.readOnly = true;
      submit.textContent = 'Sending…';
      feedback.textContent = '';
      const data = {
        email, submissionId, productid: selected.id, variant: selected.variant, bundle: selected.bundle,
        quantity: selected.quantity, screen: selected.screen, expectedUnitAmount: Math.round(selected.price * 100)
      };
      try {
        const response = await fetch('/api/intake/preorder', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout(14000) });
        const result = await response.json().catch(() => null);
        if (!response.ok || result?.received !== true) throw new Error(result?.error?.message || 'We couldn’t confirm your request. Please try again.');
        if (!form.isConnected) return;
        const followUp = window.SugarOffer.launchFinishInStock(selected.id, selected.variant, selected.bundle)
          ? 'The studio will follow up with shipping and payment details at' : 'If the piece becomes available, the studio will contact you at';
        form.innerHTML = `<div class="si-receipt" role="status" tabindex="-1"><h2>Request received.</h2><p>Your selection has been recorded. No payment has been taken. ${followUp} <strong>${escape(email)}</strong>.</p><a href="#/shop">Return to the wardrobe</a></div>`;
        form.firstElementChild.focus({ preventScroll: true });
      } catch (error) {
        if (!form.isConnected) return;
        feedback.textContent = error instanceof TypeError || error.name === 'TimeoutError' ? 'The connection was interrupted. Please retry with the same email.' : error.message;
        submitting = false;
        submit.disabled = false;
        emailField.readOnly = false;
        submit.textContent = submitLabel;
      }
    });
  }

  window.SugarPreorder = { render, init };
})();
