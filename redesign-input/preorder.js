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
    const product = [offers.core, offers.launch, ...(window.BINEU_PRODUCTS || [])].find(item => item?.id === id);
    if (!product) return null;
    const variant = params.get('variant') || '';
    const bundle = params.has('bundle') ? params.get('bundle') : offers.itemType(id);
    const quantity = Number(params.get('quantity') ?? params.get('qty') ?? '1');
    const screen = params.get('screen') || '';
    const allowedArtwork = offers.releaseScreens(id, variant, bundle);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99 ||
        (screen && (!Object.hasOwn(screens, screen) || (allowedArtwork && !allowedArtwork.includes(screen))))) return null;
    if (!offers.validSelection(id, variant, bundle) || offers.status(id, variant, bundle) !== 'preorder' ||
        quantity > offers.saleLimit(id, variant, bundle)) return null;
    const price = offers.price(id, bundle);
    if (!Number.isFinite(price) || price <= 0) return null;
    const photo = product.variants?.find(item => item.name === variant)?.image || product.image;
    return { id, product, variant, bundle, quantity, screen, price, photo };
  }

  function productLink(selection) {
    if (selection.id === window.SugarOffer.launch.id) {
      const params = new URLSearchParams({set:'twist'});
      if (selection.variant) params.set('finish', selection.variant);
      if (selection.quantity > 1) params.set('quantity', selection.quantity);
      return '#/shop?' + params;
    }
    return '#/product/' + encodeURIComponent(selection.id) + (selection.variant ? '?finish=' + encodeURIComponent(selection.variant) : '');
  }

  function render(query = '') {
    const item = readSelection(query);
    if (!item) {
      const params = new URLSearchParams(query);
      const id = params.get('productid') || params.get('id') || params.get('product');
      if (id === window.SugarOffer?.core.id) {
        return '<section class="si-page sp-unavailable"><div class="si-intro"><h1>Choose your included Twist.</h1><p>The $129 Moon Silver Button comes with one Studio Shell. Select your color to request the launch edition.</p><a class="bc-button" href="#/shop?set=twist">Choose a Twist color</a></div></section>';
      }
      const link = window.SugarOffer?.has(id) ? `<a href="${productLink({ id })}">Back to the piece</a>` : '<a href="#/shop?view=archive">Browse the wardrobe</a>';
      return `<section class="si-page sp-unavailable"><div class="si-intro"><h1>Preorder requests</h1><p>This selection is unavailable for preorder requests.</p>${link}</div></section>`;
    }
    const { product, quantity, screen, price, variant, bundle, photo } = item;
    const kit = item.id === window.SugarOffer.launch.id;
    const launchStock = window.SugarOffer.launchFinishInStock(item.id, variant, bundle);
    const line = (term, value) => `<div><dt>${term}</dt><dd>${escape(value)}</dd></div>`;
    return `<section class="si-page sp-preorder">
      <div class="si-intro"><h1>${launchStock ? 'Reserve Moon Silver' : 'Preorder request'}</h1><figure><img src="${escape(photo)}" alt="${escape(product.name)} in ${escape(variant)}" decoding="async"></figure></div>
      <div class="si-inbox sp-details"><h2>${escape(product.name)}</h2>
        <dl class="sp-details-list">${line(kit ? 'Included Twist color' : 'Edition', variant)}${line('Item', kit ? 'One Moon Silver Button and one Twist Studio Shell' : 'Accessory only · device sold separately')}${screen && bundle !== 'Accessory only' ? line('Screen artwork', screens[screen]) : ''}
        ${line('Quantity', quantity)}${quantity > 1 ? line('Price per piece', money(price)) : ''}${line('Merchandise subtotal', money(price * quantity))}${line('Due today', '$0')}</dl>
        <p class="sp-explain">${launchStock
          ? 'Leave your email to request Moon Silver. The studio will follow up with shipping and payment details. You decide whether to purchase then.'
          : 'Leave your email for this edition. If the piece becomes available, the studio will email you with availability, shipping and payment details. You decide whether to purchase then.'}</p>
        <form data-preorder-form data-query="${escape(String(query))}">
          <label class="si-field"><span>Email address</span><input type="email" name="email" required maxlength="254" autocomplete="email"></label>
          <p class="si-small">Your email is used for this request. <a href="#/privacy" target="_blank" rel="noopener" aria-label="Privacy details (opens in a new tab)">Privacy</a></p>
          <div class="si-actions"><button type="submit" class="si-submit">${launchStock ? 'Request reservation' : 'Request preorder'}</button><a class="sp-back" href="${escape(productLink(item))}">Back to the piece</a></div>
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
      if (status === 'preorder') {
        if (selected.quantity > window.SugarOffer.saleLimit(selected.id, selected.variant, selected.bundle)) {
          submit.disabled = true;
          feedback.textContent = 'Fewer pieces are available. Return to the piece and choose a smaller quantity.';
          return false;
        }
        const allowed = window.SugarOffer.releaseScreens(selected.id, selected.variant, selected.bundle);
        if (!selected.screen || !allowed || allowed.includes(selected.screen)) return true;
        submit.disabled = true;
        feedback.textContent = 'The artwork choices for this edition have changed. Return to the piece to select a current screen.';
        return false;
      }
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
        if (!response.ok || result?.received !== true) {
          if (response.status === 409 || result?.error?.code === 'invalid_screen') await window.SugarOffer.loadReleases();
          throw new Error(result?.error?.message || 'We couldn’t confirm your request. Please try again.');
        }
        if (!form.isConnected) return;
        const followUp = window.SugarOffer.launchFinishInStock(selected.id, selected.variant, selected.bundle)
          ? 'The studio will follow up with shipping and payment details at' : 'If the piece becomes available, the studio will contact you at';
        const recorded = selected.id === window.SugarOffer.launch.id
          ? selected.quantity + ' × Moon Silver Button with ' + selected.variant + ' Twist'
          : selected.quantity + ' × ' + selected.product.name + ' in ' + selected.variant;
        form.innerHTML = `<div class="si-receipt" role="status" tabindex="-1"><h2>Request received.</h2><p>${escape(recorded)}. No payment has been taken. ${followUp} <strong>${escape(email)}</strong>.</p><a href="#/shop?view=archive">Return to the wardrobe</a></div>`;
        form.firstElementChild.focus({ preventScroll: true });
      } catch (error) {
        if (!form.isConnected) return;
        feedback.textContent = error instanceof TypeError || error.name === 'TimeoutError' ? 'The connection was interrupted. Please retry with the same email.' : error.message;
        submitting = false;
        submit.disabled = false;
        emailField.readOnly = false;
        submit.textContent = submitLabel;
        available();
      }
    });
  }

  window.SugarPreorder = { render, init };
})();
