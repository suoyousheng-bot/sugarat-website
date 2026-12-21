(() => {
  'use strict';
  const asset = name => '/assets/' + name;
  const silver = asset('heart-shop/moon-silver.webp');
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const money = value => value == null ? '—' : usd.format(value);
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

  const twistVariants = [
    ['Berry Taro', '#F1BBC4', '#B88DC4'],
    ['Mist Cocoa', '#A6BCD8', '#603B30'],
    ['Cherry Milk', '#AC192B', '#F3BFCB'],
    ['Cobalt Cream', '#103AC7', '#FCE48A'],
    ['Graphite Citron', '#6C6B71', '#EDF02F'],
    ['Grape Ice', '#522456', '#B4D6FB']
  ].map(([name, color, accent]) => {
    const file = name.toLowerCase().replace(' ', '-');
    return {
      name, color, accent, image:`/assets/twist/${file}.webp`,
      alt:'Twist Studio Shell in ' + name + ', with a round opening and contrasting spots'
    };
  });
  const twist = {
    id:'twist', name:'Twist', category:'Shells', pattern:'Spots', variants:twistVariants,
    colors:twistVariants.map(v => v.color), image:twistVariants[0].image,
    gallery:[...twistVariants.map(v => v.image), {
      image:'/assets/twist/twist-shell-only.webp', label:'Shell only · Mist Cocoa',
      alt:'An empty Mist Cocoa Twist Shell, showing the molded circular seat where the Button fits'
    }],
    description:'Our first Studio Shell for the round Button. Four soft corners turn around the screen.',
    story:'Twist began with a circle. We pulled its corners in different directions and let the spots curl over the edge. A second color picks out the little sugar at letters around the screen.',
    details:['Fits the Moon Silver Button', 'Six two-color editions', 'Button sold separately'], refs:[]
  };
  const catalogTwist = window.BINEU_PRODUCTS.find(piece => piece.id === twist.id);
  if (!catalogTwist) window.BINEU_PRODUCTS.push(twist);
  else for (const variant of catalogTwist.variants) {
    const material = twistVariants.find(finish => finish.name === variant.name);
    if (material) Object.assign(variant, {color:material.color, accent:material.accent});
  }

  function firstSet(params) {
    const shell = window.BINEU_PRODUCTS.find(piece => piece.id === twist.id);
    const requested = shell.variants.find(v => v.name === params.get('finish'));
    const variant = requested || shell.variants.find(v => window.SugarOffer.buttonSet(v.name).status === 'available') || shell.variants[0];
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
    const pair = window.SugarOffer.buttonSet(variant.name, quantity);
    const shellPrice = money(window.SugarOffer.price(shell.id, window.SugarOffer.ACCESSORY, variant.name));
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
            <div><a href="#/product/button-moon-silver">Moon Silver Button</a><span data-set-device-price>${money(window.SugarOffer.price(window.SugarOffer.core.id, window.SugarOffer.DEVICE_BUNDLE))}</span></div>
            <div><span>Twist Studio Shell <small data-set-shell-price>${shellPrice === '—' ? '' : '(' + shellPrice + ')'}</small></span><span>Included</span></div>
          </div>
          <div class="hs-set-price">
            <div><label for="hs-set-qty">Quantity</label><select data-set-qty id="hs-set-qty">${[1,2,3,4,5].map(q => '<option' + (q === quantity ? ' selected' : '') + '>' + q + '</option>').join('')}</select></div>
            <div class="hs-price-total"><small>USD</small> <strong data-set-total aria-live="polite">${money(pair.subtotal === null ? null : pair.subtotal / 100)}</strong></div>
          </div>
          <p class="hs-set-status" data-set-status role="status"></p>
          <button type="button" class="hs-set-action" data-set-action disabled>Checking availability</button>
          <p class="hs-set-feedback" data-set-feedback role="status"></p>
          <nav class="hs-set-alt" aria-label="Shop individual pieces and custom orders">
            <a data-shell-only href="${shellLink(shell,variant)}">Shop Twist on its own <span data-shell-only-price>${shellPrice === '—' ? '' : shellPrice}</span></a>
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
      <aside class="hs-shop-foot" aria-label="Launch and team orders"><a href="#/waitlist">Join the Button launch list</a><a href="#/corporate">Configure a custom order</a></aside>
    </article>`;
  }

  function initSet(section) {
    const get = selector => section.querySelector(selector);
    const feedback = get('[data-set-feedback]'), action = get('[data-set-action]');
    const shell = window.BINEU_PRODUCTS.find(p => p.id === section.dataset.selectedShell);
    let variant = shell.variants.find(v => v.name === section.dataset.selectedFinish);
    const selection = () => window.SugarOffer.buttonSet(variant.name, Number(get('[data-set-qty]').value));

    function sync() {
      const offers = window.SugarOffer;
      const pair = selection();
      const shellPrice = offers.price(shell.id, offers.ACCESSORY, variant.name);
      const priceLabel = shellPrice === null ? '' : money(shellPrice);
      get('[data-set-device-price]').textContent = money(offers.price(offers.core.id, offers.DEVICE_BUNDLE));
      get('[data-set-shell-price]').textContent = priceLabel ? '(' + priceLabel + ')' : '';
      get('[data-shell-only-price]').textContent = priceLabel;
      get('[data-shell-only]').setAttribute('aria-label', 'Shop Twist in ' + variant.name + ' on its own' + (priceLabel ? ' for ' + priceLabel : ''));
      get('[data-set-total]').textContent = money(pair.subtotal === null ? null : pair.subtotal / 100);
      const [label, note] = {
        available: ['Add launch set to bag', 'Shipping and tax are calculated at checkout.'],
        loading: ['Checking availability', 'Checking Shopify for this color.'],
        unavailable: ['Temporarily unavailable', 'Please try again later.'],
        'sold-out': ['Sold out', 'This color is sold out.'],
      }[pair.status] || ['Unavailable', 'This set is not available to order yet.'];
      get('[data-set-status]').textContent = note;
      action.disabled = pair.status !== 'available' || pair.subtotal === null;
      action.textContent = label;
      action.setAttribute('aria-label', label + ' · ' + variant.name);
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
      import('/shop-twist-viewer.js?v=34').then(({mountTwistViewer}) => {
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
      feedback.textContent = '';
      sync();
    }

    section.addEventListener('click', event => {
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
      } else if (event.target.closest('[data-set-action]')) {
        const pair = selection();
        if (pair.status !== 'available') return sync();
        const result = window.BineuCommerce.addButtonSet(pair.item);
        if (!result.added) feedback.textContent = result.message;
        else feedback.innerHTML = (result.persisted ? 'Your launch set is in your bag.' : 'Your launch set is in your bag for this visit.') + ' <a href="#/bag">View bag</a>';
      }
    });
    get('[data-set-qty]').addEventListener('change',() => { feedback.textContent = ''; sync(); rememberSet(); });
    section.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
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

  function corporate() {
    return `<article class="hs hs-corp">${crumb('Custom Orders')}<div class="hs-intro"><h1>Custom <i>Button.</i></h1><p>Sugar Ant V1 · One Button and one complimentary Twist shell per set.</p></div>
      <section data-custom-order-page aria-label="Custom order configuration"></section></article>`;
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
  }
  if (typeof document !== 'undefined') {
    window.addEventListener('bineu:route', bindShopScene);
    window.addEventListener('sugar:releases', () => {
      document.querySelector('[data-hs-set]')?.dispatchEvent(new Event('hs-release-change'));
    });
  }
  window.HeartShop={render,init};
})();
