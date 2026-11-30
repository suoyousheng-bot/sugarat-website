(() => {
  'use strict';
  const asset = name => '/assets/' + name;
  const silver = asset('heart-shop/moon-silver.webp');
  const money = value => '$' + value.toLocaleString('en-US');
  const palette = [
    {name:'Chalk', hex:'#ede9df'}, {name:'Cobalt', hex:'#294cce'},
    {name:'Cherry', hex:'#a52248'}, {name:'Graphite', hex:'#42434b'}
  ];
  const html = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const crumb = label => '<nav class="hs-crumb" aria-label="Breadcrumb"><a href="#/">Sugar At</a><span>/</span><a href="#/shop">Shop</a><span>/</span><span>'+label+'</span></nav>';
  const tag = txt => '<p class="hs-kicker">'+txt+'</p>';
  const stageIcon = path => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + path + '"/></svg>';
  const stageIcons = {
    expand:stageIcon('M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5'),
    close:stageIcon('m6 6 12 12M18 6 6 18'),
    separate:stageIcon('m3.5 9 8.5-4 8.5 4-8.5 4zM4 13l8 4 8-4M4 17l8 4 8-4'),
    photo:stageIcon('M4 5.5h16v13H4zM5 16l5-5 3 3 2-2 4 4M16.2 9h.1'),
    model:stageIcon('m12 2.8 8.5 4.8v8.8L12 21.2l-8.5-4.8V7.6zM3.7 7.7l8.3 4.8 8.3-4.8M12 12.5v8')
  };
  const corsageStudio = '/digital-corsage/?edition=bespoke#customize';

  function firstSet(params) {
    const shell = window.BINEU_PRODUCTS.find(p => p.id === 'twist');
    const requested = shell.variants.find(v => v.name === params.get('finish'));
    const variant = requested || shell.variants.find(v => !['study','sold-out'].includes(window.SugarOffer.buttonSet(shell.id,v.name).status)) || shell.variants[0];
    return {shell,variant};
  }

  function shellLink(shell, variant) {
    return '#/product/' + encodeURIComponent(shell.id) + '?finish=' + encodeURIComponent(variant.name);
  }

  function setChoices(product, selected) {
    return product.variants.map(v => `<button type="button" class="hs-finish" style="--tone:${html(v.color)};--detail:${html(v.accent || v.color)}" data-set-finish="${html(v.name)}" aria-label="${html(v.name)}" aria-pressed="${v.name === selected.name}"><i aria-hidden="true"></i><span>${html(v.name)}</span></button>`).join('');
  }

  // Matte paper tints for the six two-color Twist editions.
  const shellFields = {
    'Berry Taro': '#f8e5eb',
    'Mist Cocoa': '#e0edf4',
    'Cherry Milk': '#edb4ba',
    'Cobalt Cream': '#b8c8ec',
    'Graphite Citron': '#c3c5b8',
    'Grape Ice': '#d6c0db'
  };

  function shop(query = '') {
    const params = new URLSearchParams(query);
    const {shell,variant} = firstSet(params);
    const quantity = Math.min(5, Math.max(1, Number.parseInt(params.get('quantity'), 10) || 1));
    const pair = window.SugarOffer.buttonSet(shell.id, variant.name, quantity);
    const shellPrice = money(window.SugarOffer.price(shell.id, window.SugarOffer.ACCESSORY));
    return `<article class="hs hs-shop">
      <section class="hs-set" data-hs-set data-selected-shell="${shell.id}" data-selected-finish="${html(variant.name)}" aria-labelledby="hs-pair-title">
        <header class="hs-set-heading">
          <div>
            ${tag('Studio Shells')}<h1 id="hs-pair-title">Button + <i>Twist.</i></h1>
            <p class="hs-twist-note">Twist is a soft silicone shell for your Button. Slip a cord through the little loop to wear it or hang it from your bag.</p>
          </div>
          <a class="hs-shop-index-link" href="#/shop?view=archive">All pieces</a>
        </header>
        <figure class="hs-set-stage">
          <div class="hs-stage-slot">
            <div class="hs-set-picture" data-set-picture data-view="photo" data-finish="${html(variant.name)}" data-expanded="false" data-separated="false">
              <div class="hs-ambient" aria-hidden="true">
                <span class="hs-ambient-word"></span>
                <svg class="hs-cloud hs-cloud-a" viewBox="0 0 110 60"><path d="M20 44C2 45 0 27 14 22C15 8 35 3 47 14C53 -1 80 1 84 18C103 16 111 34 97 42C91 46 83 45 77 44C68 53 55 52 48 47C38 52 26 53 20 44Z"/></svg>
                <svg class="hs-cloud hs-cloud-b" viewBox="0 0 105 66"><path d="M19 48C2 45 5 24 20 23C21 7 40 3 52 13C67 -1 88 7 86 24C104 24 107 46 90 50C80 53 72 48 67 47C51 61 39 53 34 49C29 53 24 52 19 48Z"/></svg>
              </div>
              <div class="hs-set-print"><img data-set-shot src="${html(variant.image)}" alt="${html(variant.alt || (variant.name + ' Twist Studio Shell'))}" width="1180" height="1040" fetchpriority="high" draggable="false"></div>
              <div class="hs-orbit-surface" data-twist-surface hidden>
                <canvas tabindex="0" role="img" data-twist-canvas aria-label="Twist Studio Shell in ${html(variant.name)}. Drag or use the arrow keys to rotate."></canvas>
              </div>
              <div class="hs-orbit-tools" role="group" aria-label="Object views">
                <button type="button" data-twist-action="separate" aria-label="Separate Button and shell" title="Separate Button and shell" aria-pressed="false" hidden>${stageIcons.separate}</button>
                <button type="button" data-twist-action="photo" aria-label="View photograph" title="View photograph" aria-pressed="false" hidden>${stageIcons.photo}${stageIcons.model}</button>
                <button type="button" data-twist-action="expand" aria-label="Enlarge view" title="Enlarge view" aria-haspopup="dialog" aria-expanded="false" hidden>${stageIcons.expand}${stageIcons.close}</button>
              </div>
              <div class="hs-photo-steps" role="group" aria-label="Shell colors">
                <button type="button" data-set-step="-1" aria-label="Previous shell color"><i aria-hidden="true"></i></button>
                <button type="button" data-set-step="1" aria-label="Next shell color"><i aria-hidden="true"></i></button>
              </div>
            </div>
          </div>
          <dialog class="hs-inspect-dialog" data-twist-dialog aria-label="Inspect Button and Twist"></dialog>
          <figcaption><span>Twist Studio Shell</span><span data-set-caption aria-live="polite" aria-atomic="true">${html(variant.name)}</span></figcaption>
        </figure>
        <div class="hs-set-config">
          <h2>The launch set</h2>
          <fieldset><legend>Shell color <strong data-set-color>${html(variant.name)}</strong></legend><div class="hs-set-finishes" data-set-finishes>${setChoices(shell, variant)}</div></fieldset>
          <div class="hs-set-receipt">
            <div><span>Moon Silver Button</span><span>${money(window.SugarOffer.core.price)}</span></div>
            <div><span>Twist Studio Shell <small>(${shellPrice})</small></span><span>Included</span></div>
          </div>
          <div class="hs-set-price">
            <div><label for="hs-set-qty">Quantity</label><select data-set-qty id="hs-set-qty">${[1,2,3,4,5].map(q => '<option' + (q === quantity ? ' selected' : '') + '>' + q + '</option>').join('')}</select></div>
            <div class="hs-price-total"><small>USD</small> <strong data-set-total aria-live="polite">${money(pair.subtotal / 100)}</strong></div>
          </div>
          <p class="hs-set-status" data-set-status role="status"></p>
          <button type="button" class="hs-set-action" data-set-action aria-controls="hs-set-request">Request launch set</button>
          <form id="hs-set-request" data-set-request class="hs-set-request" hidden>
            <label for="hs-set-email">Email for your request</label><div><input required maxlength="254" autocomplete="email" type="email" id="hs-set-email" name="email" placeholder="you@example.com"><button type="submit">Send request</button></div>
            <p>We’ll email you about availability and shipping. <a href="#/privacy" target="_blank" rel="noopener" aria-label="Privacy details (opens in a new tab)">Privacy</a></p><button type="button" class="hs-cancel" data-set-cancel>Back to set</button>
          </form>
          <p class="hs-set-feedback" data-set-feedback role="status"></p>
          <nav class="hs-set-alt" aria-label="Shop individual pieces and custom orders">
            <a data-shell-only href="${shellLink(shell,variant)}">Shop Twist on its own <span>${shellPrice}</span></a>
            <a href="${corsageStudio}">Design a Digital Corsage</a>
          </nav>
          <p class="hs-size" id="hs-fit-title" tabindex="-1">Button size <span>58 mm across · 9 mm deep</span></p>
        </div>
      </section>
      ${window.SugarWardrobe.featured()}
      <section class="hs-studio" aria-labelledby="hs-studio-title">
        <figure><img src="/corsage-media/phone-handwork.webp" width="840" height="630" loading="lazy" decoding="async" alt="Pink beads and a blue eye sewn onto a frayed denim heart."></figure>
        <div>${tag('Made to order')}<h2 id="hs-studio-title">Digital <i>Corsage.</i></h2>
          <p class="hs-studio-copy">Hand-sewn for your Button.</p>
          <a class="hs-text" href="${corsageStudio}">Design your corsage</a>
        </div>
      </section>
      <aside class="hs-shop-foot" aria-label="Launch and team orders"><a href="#/waitlist">Join the Button launch list</a><a href="#/corporate">Order 100+ Buttons for a team</a></aside>
    </article>`;
  }

  function initSet(section) {
    const get = selector => section.querySelector(selector);
    const panel = get('[data-set-request]'), feedback = get('[data-set-feedback]'), action = get('[data-set-action]');
    const shell = window.BINEU_PRODUCTS.find(p => p.id === section.dataset.selectedShell);
    let variant = shell.variants.find(v => v.name === section.dataset.selectedFinish);
    let submitting = false, lastRequest = '', submissionId = '';
    const selection = () => window.SugarOffer.buttonSet(shell.id,variant.name,Number(get('[data-set-qty]').value));

    function sync() {
      const pair = selection();
      get('[data-set-total]').textContent = money(pair.subtotal / 100);
      get('[data-set-status]').textContent = {
        available:'Shipping and tax are calculated at checkout.',
        preorder:'Preorder request · $0 due today.',
        limited:'Choose a smaller quantity for this color.',
        'sold-out':'This color is sold out.',
        study:'This color is a design study.'
      }[pair.status];
      action.disabled = submitting || ['study','sold-out','limited'].includes(pair.status);
      action.textContent = {available:'Add launch set to bag',preorder:'Request launch set','sold-out':'Sold out',limited:'Reduce quantity',study:'Design study'}[pair.status];
      action.setAttribute('aria-label', action.textContent + ' · ' + variant.name);
      if (pair.status !== 'preorder') panel.hidden = true;
      action.hidden = !panel.hidden;
    }

    function rememberSet() {
      const params = new URLSearchParams({set:shell.id, finish:variant.name});
      const amount = get('[data-set-qty]').value;
      if (amount !== '1') params.set('quantity', amount);
      history.replaceState(history.state, '', '#/shop?' + params.toString());
    }

    const surface = get('[data-set-picture]');
    let viewer;
    if (typeof ResizeObserver === 'function' && typeof HTMLCanvasElement !== 'undefined') {
      import('/assets/storefront/shop-twist-viewer.0f545b75e7d95453.js').then(({mountTwistViewer}) => {
        if (!section.isConnected) return;
        viewer = mountTwistViewer(section);
        viewer.setFinish(variant.name);
      }).catch(() => {});
    }
    const shot = get('[data-set-shot]');
    function showPhoto(finish) {
      const alt = finish.alt || (finish.name + ' Twist Studio Shell');
      shot.alt = alt;
      if (shot.getAttribute('src') === finish.image) return;
      const surface = shot.parentElement;
      let previous = surface.querySelector('.hs-outgoing-shot');
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced && shot.complete && shot.naturalWidth) {
        previous?.remove();
        previous = shot.cloneNode(false);
        previous.removeAttribute('data-set-shot');
        previous.removeAttribute('fetchpriority');
        previous.className = 'hs-outgoing-shot';
        previous.alt = '';
        previous.setAttribute('aria-hidden', 'true');
        shot.after(previous);
      }
      shot.src = finish.image;
      if (!previous) return;
      const oldPhoto = previous;
      shot.decode().then(() => {
        if (shot.getAttribute('src') !== finish.image || !oldPhoto.isConnected) return;
        if (reduced) { oldPhoto.remove(); return; }
        const fade = oldPhoto.animate([{opacity:1}, {opacity:0}], {duration:240, easing:'ease-out', fill:'forwards'});
        fade.finished.then(() => oldPhoto.remove(), () => {});
      }, () => { if (shot.getAttribute('src') === finish.image) oldPhoto.remove(); });
    }

    function choose(finish) {
      variant = finish;
      section.dataset.selectedFinish = variant.name;
      for (const b of section.querySelectorAll('[data-set-finish]')) {
        b.setAttribute('aria-pressed', String(b.dataset.setFinish === variant.name));
      }
      surface.dataset.finish = variant.name;
      section.style.setProperty('--twist-detail', variant.accent || variant.color);
      viewer?.setFinish(variant.name);
      showPhoto(variant);
      get('[data-set-caption]').textContent = variant.name;
      get('[data-set-color]').textContent = variant.name;
      get('[data-shell-only]').href = shellLink(shell, variant);
      get('[data-shell-only]').setAttribute('aria-label', 'Shop Twist in ' + variant.name + ' on its own for ' + money(window.SugarOffer.price(shell.id, window.SugarOffer.ACCESSORY)));
      panel.hidden = true;
      feedback.textContent = '';
      sync();
    }

    section.addEventListener('click', event => {
      if (submitting) return;
      const stepButton = event.target.closest('[data-set-step]');
      if (stepButton) {
        const colors = shell.variants;
        const index = colors.indexOf(variant);
        choose(colors[(index + Number(stepButton.dataset.setStep) + colors.length) % colors.length]);
        rememberSet();
        return;
      }
      const finishButton = event.target.closest('[data-set-finish]');
      if (finishButton) {
        if (finishButton.dataset.setFinish === variant.name) return;
        choose(shell.variants.find(v => v.name === finishButton.dataset.setFinish));
        rememberSet();
      } else if (event.target.closest('[data-set-cancel]')) {
        panel.hidden = true; feedback.textContent = ''; sync(); action.focus();
      } else if (event.target.closest('[data-set-action]')) {
        const pair = selection();
        if (pair.status === 'available') {
          const result = window.BineuCommerce.addButtonSet(shell.id,variant.name,pair.items[0].quantity);
          if (!result.added) feedback.textContent = result.message;
          else feedback.innerHTML = (result.persisted ? 'Your launch set is in your bag.' : 'Your launch set is in your bag for this visit.') + ' <a href="#/bag">View bag</a>';
        } else if (pair.status === 'preorder') {
          panel.hidden = false; action.hidden = true; panel.elements.email.focus();
        } else sync();
      }
    });
    get('[data-set-qty]').addEventListener('change',() => { feedback.textContent = ''; sync(); rememberSet(); });
    function lock(form,locked) {
      for (const el of section.querySelectorAll('fieldset,select,input,[type="submit"],[data-set-cancel]')) el.disabled = locked;
      form.setAttribute('aria-busy',String(locked));
    }
    panel.addEventListener('submit',async event => {
      event.preventDefault();
      if (submitting || !panel.reportValidity()) return;
      const pair = selection();
      if (pair.status !== 'preorder') {sync();return;}
      const email = panel.elements.email.value.trim().toLowerCase();
      const set = {shellId:shell.id,variant:variant.name,quantity:pair.items[0].quantity,expectedSubtotal:pair.subtotal};
      const signature = JSON.stringify([email,set]);
      if (signature !== lastRequest) {lastRequest=signature;submissionId=crypto.randomUUID();}
      submitting = true; lock(panel,true); feedback.textContent = 'Sending your set request…';
      try {
        const response = await fetch('/api/intake/preorder',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({set,email,submissionId}),signal:AbortSignal.timeout(14000)});
        const result = await response.json().catch(() => null);
        if (!response.ok || result?.received !== true) {
          if (response.status === 409) await window.SugarOffer.loadReleases();
          throw new Error(result?.error?.message || 'We could not confirm receipt. Please try again.');
        }
        if (!section.isConnected) return;
        panel.hidden = true;
        feedback.textContent = 'Request received for ' + set.quantity + ' × Button + Twist (' + variant.name + '). The studio will follow up at ' + email + '.';
      } catch (error) {
        if (!section.isConnected) return;
        feedback.textContent = error instanceof TypeError || error.name==='TimeoutError' ? 'The connection was interrupted. Retry with the same email.' : error.message;
      } finally {
        submitting = false; lock(panel,false); sync();
      }
    });
    section.addEventListener('keydown', event => {
      if (submitting || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
      if (!event.target.closest('[data-set-finish], [data-set-step]')) return;
      event.preventDefault();
      get('[data-set-step="' + (event.key === 'ArrowLeft' ? -1 : 1) + '"]').click();
      if (event.target.closest('[data-set-finish]')) {
        get('[data-set-finish][aria-pressed="true"]').focus({preventScroll:true});
      }
    });
    swipeViews(surface, step => get('[data-set-step="' + step + '"]').click());
    section.addEventListener('hs-release-change', sync);
    choose(variant);
    window.SugarOffer.loadReleases();
  }

  // Use the same navigation path for a horizontal gesture and its visible controls.
  function swipeViews(surface, advance) {
    if (!surface) return;
    let start = null;
    surface.addEventListener('pointerdown', event => {
      if (surface.dataset.view === 'model') return;
      if (!event.isPrimary || event.pointerType === 'mouse' || event.target.closest('button, a')) return;
      start = {id:event.pointerId, x:event.clientX, y:event.clientY};
      surface.setPointerCapture(event.pointerId);
    });
    surface.addEventListener('pointerup', event => {
      if (!start || event.pointerId !== start.id) return;
      const dx = event.clientX - start.x, dy = event.clientY - start.y;
      start = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) advance(dx < 0 ? 1 : -1);
    });
    surface.addEventListener('lostpointercapture', () => { start = null; });
    surface.addEventListener('pointercancel', () => { start = null; });
  }

  function bindShopScene() {
    const body = document.body;
    const scene = document.querySelector('.hs-shop, .bc-shop, .bc-product-page');
    body.classList.toggle('has-merch-field', Boolean(scene));
    body.style.removeProperty('--sa-merch-field');
    if (!scene) return;

    const pieces = new Map(window.BINEU_PRODUCTS.map(product => [product.id, product]));
    const archive = scene.matches('.bc-shop');
    const product = scene.querySelector('[data-form="product"]');
    const targets = '.bc-grid .bc-card';
    let hovered = null, focused = null, touched = null;

    function paint() {
      const selected = scene.querySelector('[data-set-finish][aria-pressed="true"], .bc-variant-option[aria-pressed="true"]');
      const name = selected?.dataset.setFinish || selected?.dataset.name;
      let field = shellFields[name];
      if (!field) {
        const card = hovered || focused || touched;
        const piece = pieces.get(card?.dataset.offerId || product?.dataset.product);
        const color = selected?.style.getPropertyValue('--swatch') || piece?.variants?.[0]?.color || piece?.colors?.[0];
        const rgb = /^#([a-f\d]{6})$/i.exec(color || '');
        if (rgb) {
          const channels = rgb[1].match(/../g).map((channel, index) =>
            Math.round(parseInt(channel, 16) * .46 + [248,245,240][index] * .54));
          field = 'rgb(' + channels.join(',') + ')';
        }
      }
      body.style.setProperty('--sa-merch-field', field || '#e8eff0');
    }

    // Only the archive previews on hover. A swatch, arrow or swipe commits
    // the same selected photo and paper on a product or launch-set page.
    if (archive) {
      scene.addEventListener('pointerover', event => {
        if (event.pointerType === 'touch') return;
        const item = event.target.closest(targets);
        if (item !== hovered) { hovered = item; paint(); }
      });
      scene.addEventListener('pointerleave', () => { hovered = null; paint(); });
      scene.addEventListener('focusin', event => { focused = event.target.closest(targets); paint(); });
      scene.addEventListener('focusout', event => { focused = event.relatedTarget?.closest?.(targets); paint(); });
      scene.addEventListener('pointerdown', event => {
        if (event.pointerType === 'touch') { touched = event.target.closest(targets); paint(); }
      });
      scene.addEventListener('keydown', event => {
        if (event.key === 'Escape') { hovered = focused = touched = null; paint(); }
      });
    }
    scene.addEventListener('click', () => { queueMicrotask(() => { if (scene.isConnected) paint(); }); });
    const thumbnails = Array.from(scene.querySelectorAll('.bc-thumbnails button'));
    if (thumbnails.length > 1) {
      function adjacent(step, focus) {
        const index = thumbnails.findIndex(b => b.getAttribute('aria-pressed') === 'true');
        const button = thumbnails[(Math.max(index, 0) + step + thumbnails.length) % thumbnails.length];
        button.click();
        if (focus) button.focus({preventScroll: true});
        const rail = button.parentElement;
        if (rail.scrollWidth > rail.clientWidth) rail.scrollLeft += button.getBoundingClientRect().left - rail.getBoundingClientRect().left - (rail.clientWidth - button.offsetWidth) / 2;
      }
      swipeViews(scene.querySelector('.bc-main-photo'), step => adjacent(step, false));
      scene.querySelector('.bc-thumbnails').addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        adjacent(event.key === 'ArrowLeft' ? -1 : 1, true);
      });
    }
    paint();
  }

  function colorOptions() {
    return palette.map((c,i)=>'<label class="hs-swatch" style="--swatch:'+c.hex+'"><input type="radio" name="colour" value="'+i+'" '+(i===0?'checked':'')+' aria-label="'+c.name+'"><span></span></label>').join('');
  }
  function choice(value, text, name, checked=false) {
    return '<label class="hs-choice"><input type="radio" name="'+name+'" value="'+value+'" '+(checked?'checked':'')+'><span>'+text+'</span></label>';
  }
  const receipt = '<p class="hs-response" role="status" aria-live="polite"></p>';
  function contactFields(company) {
    return (company?'<label class="hs-field"><span>Company or team</span><input name="company" autocomplete="organization" required maxlength="100"></label>':'')+
      '<label class="hs-field"><span>Your name</span><input name="name" autocomplete="name" required maxlength="70"></label><label class="hs-field"><span>Email</span><input type="email" name="email" autocomplete="email" required maxlength="254"></label>';
  }
  function deviceMock() {
    return '<div class="hs-mock-shell"><div class="hs-mock"><div class="hs-mock-face"><img data-show-logo src="/assets/sugarat-wordmark.png" alt="Sugar At wordmark"><span data-show-type></span></div></div></div>';
  }
  function corporate() {
    return `<article class="hs hs-corp">${crumb('Team editions')}<div class="hs-intro"><h1>Team <i>editions.</i></h1><p>Design a wearable edition for 100 or more people. Preview your colors and logo, then request a quote for your quantity, destination and delivery date.</p></div>
      <form class="hs-layout" data-hs-corporate>
        <figure class="hs-board hs-corp-board"><div class="hs-board-meta"><span>Corporate edition</span><span>Concept preview</span></div><div class="hs-object-stage" data-corp-stage>${deviceMock()}</div>
          <div class="hs-board-controls">${choice('front','Front','side',true)}${choice('back','Back','side')}</div><figcaption>Color, placement and construction are subject to factory review.</figcaption></figure>
        <div class="hs-panel"><section><h2>Configure your edition</h2><fieldset><legend>Design route</legend><div class="hs-choice-row">${choice('standard','Existing shape','route',true)}${choice('designer','Custom design','route')}</div></fieldset><p class="hs-detail" data-route-detail></p>
        <label class="hs-field"><span>Number of units</span><input name="units" type="number" min="100" max="99999" step="1" value="100" inputmode="numeric" required></label><div class="hs-tier-buttons" aria-label="Quantity shortcuts">${[100,200,300].map(q=>'<button type="button" data-units="'+q+'">'+q+(q===300?'+':'')+'</button>').join('')}</div></section>
        <section><fieldset><legend>Shell color <span data-selected-color></span></legend><div class="hs-swatch-list">${colorOptions()}</div></fieldset>
          <label class="hs-field"><span>Text on screen</span><input name="mark" maxlength="24" placeholder="Your team name"></label>
          <details class="hs-upload"><summary>Preview your logo</summary><label class="hs-field"><span>PNG, JPG or WebP · up to 3 MB</span><input type="file" name="logo" accept="image/png,image/jpeg,image/webp"></label><span class="hs-small">The logo stays in this browser. The studio will request the original file after your inquiry.</span><button type="button" class="hs-text" data-clear-logo hidden>Remove logo</button><p class="hs-small" data-file-feedback role="status"></p><label class="hs-logo-permission" data-logo-permission hidden><input name="rights" type="checkbox">I have permission to use this logo for this project.</label></details></section>
        <section class="hs-total"><div><span>Estimated unit price</span><strong data-unit aria-live="polite"></strong></div><div class="hs-small" data-quote></div></section>
        <section><h2>Project brief</h2>${contactFields(true)}<div class="hs-fields"><label class="hs-field"><span>Delivery country</span><input name="country" maxlength="80" autocomplete="country-name" required></label><label class="hs-field"><span>Target date (optional)</span><input type="date" name="due"></label></div>
        <label class="hs-field"><span>What would you like to make?</span><textarea name="notes" maxlength="2000" rows="3" placeholder="A blue Shell with our conference mark on the screen."></textarea></label>
        <p class="hs-small">We’ll use these details to respond to your project. <a href="#/privacy" target="_blank" rel="noopener" aria-label="Privacy details (opens in a new tab)">Privacy</a></p>
        <button class="hs-button hs-wide" type="submit">Send project brief</button>${receipt}</section>
        </div></form>
      <section class="hs-next"><div>${tag('After you send your brief')}<h2>From brief to badge.</h2><a class="hs-text hs-project-link" href="#/tidb">See the TiDB design study</a></div><ol><li><strong>Design review</strong><p>The studio confirms the concept, materials and costs. If design work needs a $100–$200 reservation, you’ll receive the amount and terms before paying.</p></li><li><strong>Sample approval</strong><p>Review a proof or sample and sign off on the final logo, finish and delivery schedule.</p></li><li><strong>Production</strong><p>Bulk production starts after your team approves the quote and contract and pays the agreed production deposit.</p></li></ol></section>
    </article>`;
  }
  function initCorporate(form) {
    const fields=form.elements,board=form.querySelector('.hs-board'), front=board.querySelector('.hs-mock-shell'),stage=form.querySelector('[data-corp-stage]');
    const back=document.createElement('img');back.className='hs-board-device';back.src=silver;back.alt='Reference back of the Moon Silver Button';back.hidden=true;stage.append(back);
    let imageUrl='', imageSeq=0;
    function quote() {
      const q=fields.units.valueAsNumber;
      const requestsNewStructure=/(custom|new|different|bespoke|bone|star|heart)[ -]+(shape|mou?ld)|shaped like|all[ -]metal|full[ -]metal|die[ -]cast|hollow[ -]metal|异形|骨头形|全金属|开模|改形/i.test(fields.notes.value);
      const std=fields.route.value==='standard'&&!requestsNewStructure, valid=Number.isInteger(q)&&q>=100&&q<=99999;
      const unit=q>=300?88:q>=200?98:108;
      return {q,std,valid,unit};
    }
    function refresh() {
      const {q,std,valid,unit}=quote();
      const color=palette[Number(fields.colour.value)]||palette[0],showFront=fields.side.value==='front';
      board.style.setProperty('--chosen',color.hex);
      front.hidden=!showFront;back.hidden=showFront;
      const im=board.querySelector('[data-show-logo]'),type=board.querySelector('[data-show-type]'),mark=fields.mark.value.trim();
      im.hidden=!imageUrl&&Boolean(mark);im.src=imageUrl||'/assets/sugarat-wordmark.png';im.alt=imageUrl?'Your logo preview':'Sugar At wordmark';
      type.textContent=mark;type.hidden=!mark;
      form.querySelector('[data-selected-color]').textContent=color.name;
      form.querySelector('[data-route-detail]').textContent=std?'Use an existing shell shape with your team’s colors and logo.':(fields.route.value==='standard'?'Your brief describes a new shape or construction. The studio will quote this as a custom design.':'A new shape, material or licensed design receives an individual studio quote.');
      form.querySelector('[data-unit]').textContent=!std?'By quote':valid?money(unit):'—';
      form.querySelector('[data-quote]').textContent=!std?'The studio will quote the design and any licensing fees.':valid?money(q*unit)+' for '+q.toLocaleString('en-US')+' sets. Custom work, shipping and taxes are quoted separately.':'Enter between 100 and 99,999 units.';
      form.querySelectorAll('[data-units]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.units)===q)));
      form.querySelector('[data-clear-logo]').hidden=!imageUrl;
      const selectedFile=Boolean(fields.logo.files[0]);form.querySelector('[data-logo-permission]').hidden=!selectedFile;
      fields.rights.required=selectedFile;if(!selectedFile)fields.rights.checked=false;
    }
    form.querySelectorAll('[data-units]').forEach(b=>b.addEventListener('click',()=>{fields.units.value=b.dataset.units;refresh();}));
    form.querySelector('[data-clear-logo]').addEventListener('click',()=>{imageSeq++;fields.logo.value='';imageUrl='';form.querySelector('[data-file-feedback]').textContent='';refresh();});
    fields.logo.addEventListener('change',()=>{
      const seq=++imageSeq, file=fields.logo.files[0],feedback=form.querySelector('[data-file-feedback]');
      fields.rights.checked=false;
      imageUrl='';feedback.textContent='';
      if(!file){refresh();return;}
      if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>3*1024*1024){fields.logo.value='';feedback.textContent='Choose a PNG, JPG or WebP under 3 MB.';refresh();return;}
      const reader=new FileReader();reader.onload=()=>{if(seq!==imageSeq)return;const check=new Image();check.onload=()=>{if(seq===imageSeq){imageUrl=String(reader.result);refresh();}};check.onerror=()=>{if(seq===imageSeq){fields.logo.value='';feedback.textContent='This image could not be opened.';refresh();}};check.src=String(reader.result);};reader.onerror=()=>{if(seq===imageSeq){fields.logo.value='';feedback.textContent='This file could not be read.';}};reader.readAsDataURL(file);refresh();
    });
    form.addEventListener('input',refresh);refresh();
    wireInquiry(form,()=>{
      const {std,q,unit,valid}=quote(); if(!valid)return null;
      return ['Corporate edition inquiry', 'Company: '+fields.company.value, 'Route: '+(std?'Existing shape':'Custom design'), 'Quantity: '+q,
        'Shell color: '+palette[Number(fields.colour.value)].name, 'Screen text: '+(fields.mark.value||'None'), 'Logo file for follow-up: '+(fields.logo.files[0]?.name||'None'), 'Logo use permission confirmed: '+(fields.logo.files[0]?'Yes':'No file'),
        'Delivery country: '+fields.country.value,'Target date: '+(fields.due.value||'Open'),std?'Base estimate: '+money(unit)+' per set / '+money(unit*q)+' total, before custom work, shipping and tax.':'Individual quote requested.',
        'Brief: '+fields.notes.value].join('\n');
    });
  }
  function wireInquiry(form, makeMessage) {
    const feedback=form.querySelector('.hs-response');
    let lastPayload='', requestId='', busy=false;
    form.addEventListener('input', () => { if (!busy) feedback.textContent = ''; });
    form.addEventListener('submit',async e=>{
      e.preventDefault();if(busy||!form.reportValidity())return;
      const message=makeMessage();if(!message)return;
      const data={name:form.elements.name.value.trim(),email:form.elements.email.value.trim(),topic:'collaboration',message};
      const signature=JSON.stringify(data);if(signature!==lastPayload){lastPayload=signature;requestId=crypto.randomUUID();}
      const controls = Array.from(form.elements).filter(control => !control.disabled && control.matches('input, select, textarea, button'));
      busy=true;
      form.setAttribute('aria-busy','true');
      for (const control of controls) control.disabled = true;
      feedback.textContent='Sending to the studio…';
      try{
        const resp=await fetch('/api/intake/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,submissionId:requestId}),signal:AbortSignal.timeout(14000)});
        const result=await resp.json().catch(()=>null);
        if(!resp.ok||result?.received!==true)throw new Error(result?.error?.message||'Online submission is temporarily unavailable.');
        if(!form.isConnected)return;
        feedback.innerHTML='<strong>Request received.</strong> The studio will reply to '+html(data.email)+'. No payment has been taken.';
      }catch(err){
        if(!form.isConnected)return;
        const mail='mailto:hello@sugarat.ai?subject='+encodeURIComponent(message.split('\n')[0])+'&body='+encodeURIComponent(message+'\n\n'+data.name+'\n'+data.email);
        feedback.innerHTML='We could not confirm receipt. Retry or <a href="'+html(mail)+'">email this brief to the studio</a>.';
      }finally{
        busy=false;
        form.removeAttribute('aria-busy');
        for (const control of controls) control.disabled = false;
      }
    });
  }
  function render(page,id,query='') {
    if (page === 'shop') {
      const params = new URLSearchParams(query);
      const wardrobe = ['view','family','category','pattern','q','sort'].some(key => params.has(key));
      return wardrobe && !params.has('set') ? window.BineuCommerce.renderShop(query) : shop(query);
    }
    if (page === 'corporate') return corporate();
    return '<article class="hs hs-intro"><h1>Digital <i>Corsage.</i></h1><a class="hs-text" href="' + corsageStudio + '">Start a custom design</a></article>';
  }
  function init(main,page,id,query='') {
    const set = main.querySelector('[data-hs-set]');
    if(set) initSet(set);
    else if(page==='shop'&&query)window.BineuCommerce.init(main);
    const corporateForm = main.querySelector('[data-hs-corporate]');
    if (corporateForm) initCorporate(corporateForm);
  }
  if (typeof document !== 'undefined') {
    window.addEventListener('bineu:route', bindShopScene);
    window.addEventListener('sugar:releases', () => {
      document.querySelector('[data-hs-set]')?.dispatchEvent(new Event('hs-release-change'));
    });
  }
  window.HeartShop={render,init};
})();
