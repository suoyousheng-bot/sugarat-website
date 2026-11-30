(() => {
  'use strict';
  const main = document.querySelector('#main');
  const searchDialog = document.querySelector('#search-dialog');
  const menuDialog = document.querySelector('#menu-dialog');
  const searchInput = document.querySelector('#search-input');
  const commerce = window.BineuCommerce;
  const products = window.BINEU_PRODUCTS;
  window.addEventListener('sugar:releases', () => {
    window.SugarCoreProduct.syncLabels(main);
    if (main.dataset.page === 'faq') main.innerHTML = faq();
    if (main.dataset.page === 'privacy') main.innerHTML = privacy();
  });
  let lastPage = '';
  let toastTimer;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  window.bineuToast = message => {
    const toast = document.querySelector('#toast');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2800);
  };
  const titles = {
    home: 'The Button', shop: 'Shop the collection', saved: 'Saved pieces', collections: 'Collections',
    collection: 'Collection', lookbook: 'Lookbook', product: 'The collection', bag: 'Your bag',
    account: 'Account & orders', checkout: 'Checkout', order: 'Your order', preorder: 'Preorder request', about: 'About',
    craft: 'Craft archive', making: 'How we make', button: 'The Button', studio: 'Screen Studio',
    community: 'Open Source', 'agent-link': 'Agent Link', tidb: 'Sugar At × TiDB', wish: 'Make a Wish',
    contact: 'Contact the studio', waitlist: 'Button updates', faq: 'Questions & answers', privacy: 'Privacy'
  };
  const pages = [
    ['The Button','Shop Moon Silver and preview upcoming finishes.',window.SugarCoreProduct.href.slice(2),'buy device hardware button 1 preorder colors colours ' + window.SugarOffer.core.variants.map(finish => finish.name).join(' ')],
    ['The Button guide','Hardware, size and ways to wear.','button','pin eyelet magnetic guide screen'],
    ['Open Source','Developer tools, Agent prompts and the published play community.','community','community makers developers share open source'],
    ['Playground','Discover published plays, download firmware and install on your badge.','/playground/community.html','software firmware games install library browse'],
    ['Screen Studio','Design a screen with a photograph, a drawing or type.','studio','create upload image preview templates make'],
    ['Community projects','Browse or share an openly licensed source project.','/playground/projects.html','opensource submit publish source code makers projects'],
    ['Firmware guide','File types, compatible previews and device status.','/playground/firmware.html','firmware flash guide install simulate'],
    ['Create a play','Draft a play and add firmware file details.','/playground/play-editor.html','developer upload editor binary firmware'],
    ['My plays','Reopen your saved projects and drafts.','/playground/my-plays.html','editor local personal'],
    ['Craft archive','The materials and construction behind a cover.','craft','sewing textile ribbon bead pearl'],
    ['How we make','Design the outside and program the inside.','making','vibe making design code'],
    ['Lookbook','Explore how to wear each piece.','lookbook','outfits wear wardrobe styling'],
    ['Collections','Five ways to wear the collection.','collections','belts necklaces chokers ties corsages'],
    ['About Sugar At','Meet the brand and its founder.','about','story roro mission us'],
    ['Agent Link','Explore our developer tools and SDK direction.','agent-link','hardware agent SDK developer'],
    ['Sugar At × TiDB','Explore the collaboration and Little T.','tidb','little t partner badge robot'],
    ['Make a Wish','Send an idea to the studio or keep a private draft.','wish','idea suggestion'],
    ['Work with us','Discuss a collaboration with the studio.','contact?topic=collaboration','contact collaboration custom b2b events contact'],
    ['Button updates','Hear about new Button releases and availability.','waitlist','release waitlist launch updates'],
    ['Questions & answers','Ordering, availability, hardware and support.','faq','faq shipping returns compatibility buying'],
    ['Saved pieces','See the pieces you saved on this device.','saved','wishlist heart favorites']
  ];
  function faq() {
    return '<article class="sa-service"><h1>Questions &amp; answers</h1>' + window.BINEU_FAQ.map((item, i) => {
      const answer = window.SugarOffer.provider === 'shopify' && item.shopify ? item.shopify : item;
      return '<details' + (i === 0 ? ' open' : '') + '><summary>' + escape(answer.q) + '</summary><p>' + escape(answer.a) + '</p></details>';
    }).join('') + '<section><h2>Ask the studio</h2><a href="#/contact?topic=support">Get in touch</a></section></article>';
  }
  function privacy() {
    return '<article class="sa-service"><h1>Privacy</h1><section><h2>What you keep on your device</h2><p>Your saved pieces, bag, Studio images and local wish drafts stay in this browser. Playground drafts, edits and simulated flash sessions also run locally. Selecting a firmware file records its details in the editor. You can clear site data in your browser to remove local records.</p></section><section><h2>What you send to the studio</h2><p>When you join the Button updates list, we store your email and your signup. When you request a preorder, the studio stores your email, selected piece, edition and quantity to follow up on availability. When you send a wish or contact the studio, we store the details you submit to handle your request. Saving a private wish draft is a separate action. For a data request or removal from the list, <a href="#/contact?topic=privacy">contact the studio</a>.</p></section><section><h2>Projects you share</h2><p>Publishing a source project makes the name or alias, title, description, source link and license you choose visible to other site visitors. Other people can open the link you share. Keep the removal key on your device to withdraw your contribution later. Private Playground drafts are separate.</p></section><section><h2>Accounts and orders</h2>' + (window.SugarOffer.provider === 'shopify' ? '<p>Product selections are sent to Shopify when you open checkout. Shopify handles checkout, payment details and order records. Your order confirmation email contains the order-status link. Signing into the play community is separate from purchasing.</p>' : '<p>When account sign-in is available, a verification email is delivered through Resend and a secure session cookie keeps you signed in. Account and order records are kept on the server. When checkout opens, card details are entered with Stripe. Sugar At stores the order and payment status used to show your order history.</p>') + '</section><section><h2>On a shared device</h2><p>Sign out of your account when you finish. Export any local work you want to keep before clearing browser data.</p></section></article>';
  }
  function renderPage(page, id, query) {
    switch (page) {
      case 'home': return window.BINEU_HOME;
      case 'shop': return commerce.renderShop(query);
      case 'saved': return commerce.renderSaved();
      case 'collections': return window.BineuCollections.renderIndex();
      case 'collection': return window.BineuCollections.render(id);
      case 'lookbook': return window.BineuLookbook.render();
      case 'product': return commerce.renderProduct(id, query);
      case 'bag': return commerce.renderBag();
      case 'preorder': return window.SugarPreorder.render(query);
      case 'account': case 'order': case 'checkout': return window.BineuAccount.render(page, id, query);
      case 'community': return window.BineuEcosystem.renderCommunity();
      case 'agent-link': return window.BineuEcosystem.renderAgentLink();
      case 'tidb': return window.BineuEcosystem.renderTidb();
      case 'about': case 'craft': case 'making': case 'button': return window.SugarEditorial.render(page);
      case 'studio': return window.BineuStudio.render(query);
      case 'wish': case 'contact': case 'waitlist': return window.SugarIntake.render(page, query);
      case 'faq': return faq();
      case 'privacy': return privacy();
      default: return '<article class="sa-service"><h1>Page not found</h1><a href="#/">Back to Sugar At</a></article>';
    }
  }
  function updateBag() { document.querySelector('#bag-count').textContent = commerce.getBagCount(); }
  function route() {
    if (/^#\/(page([/?]|$)|product\/PAGE(01|02)([/?]|$))/i.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#/button');
    const [path, query = ''] = (location.hash.slice(1) || '/').split('?');
    const [page = 'home', id] = path.split('/').filter(Boolean);
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
    const focused = document.activeElement;
    const keepShop = lastPage === 'shop' && page === 'shop' && !!focused?.closest('.bc-shop-controls, [data-shop-controls], .es-controls');
    const previousY = window.scrollY;
    const priorFocus = keepShop && [focused.name, focused.getAttribute('href')];
    main.dataset.page = page;
    main.innerHTML = renderPage(page, id, query);
    if (page === 'home' || page === 'button') window.SugarCoreProduct.syncLabels(main);
    if (['shop','saved','product','bag'].includes(page)) commerce.init(main);
    if (['account','checkout','order'].includes(page)) window.BineuAccount.init(main, page, id, query);
    if (page === 'preorder') window.SugarPreorder.init();
    if (['about','craft','making','button'].includes(page)) window.SugarEditorial.init(page);
    if (['wish','contact','waitlist'].includes(page)) window.SugarIntake.init(page, query);
    if (page === 'studio') window.BineuStudio.init(main);
    if (['community','agent-link','tidb'].includes(page)) window.BineuEcosystem.init?.(main);
    if (page === 'home') window.SugarHome?.init?.(main);
    const title = (page === 'product' && (id === window.SugarOffer.core.id ? window.SugarOffer.core.name : products.find(p => p.id === id)?.name)) || titles[page] || 'Page not found';
    document.title = title + ' — Sugar At';
    const section = ['product','collection','collections','lookbook','saved','bag','preorder'].includes(page) ? 'shop' :
      ['making','craft'].includes(page) ? 'about' : ['agent-link','studio','tidb'].includes(page) ? 'community' : page;
    document.querySelectorAll('.sa-primary a').forEach(link => {
      if (link.getAttribute('href') === '#/' + section) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    updateBag();
    window.scrollTo({top: keepShop ? previousY : 0, behavior:'instant'});
    if (lastPage) {
      const restored = priorFocus && Array.from(main.querySelectorAll('a[href],input[name],select[name]')).find(node => priorFocus[0] ? node.name === priorFocus[0] : priorFocus[1] && node.getAttribute('href') === priorFocus[1]);
      (restored || main).focus({preventScroll:true});
    }
    if (page === 'button' && new URLSearchParams(query).get('section') === 'under-the-glass') {
      document.getElementById('under-the-glass')?.scrollIntoView({block:'start'});
    }
    if (page === 'lookbook') {
      const look = new URLSearchParams(query).get('look');
      if (look) document.getElementById('look-' + look)?.scrollIntoView({block:'start'});
    }
    lastPage = page;
    window.dispatchEvent(new CustomEvent('bineu:route', {detail:{page,path,query}}));
  }
  function searchResults() {
    const q = searchInput.value.trim().toLowerCase();
    const foundPages = pages.filter(row => !q || [row[0],row[1],row[3]].join(' ').toLowerCase().includes(q));
    const links = foundPages.slice(0, q ? 6 : 4).map(([name, description, route]) =>
      '<a href="' + (route.startsWith('/') ? route : '#/' + route) + '"><strong>' + name + '</strong><span>' + description + '</span></a>').join('');
    const result = document.querySelector('#search-results');
    result.innerHTML = '<div class="bn-search-pages">' + links + '</div>';
    if (!q) {
      result.innerHTML += '<div class="search-suggestions">' + ['Shells','Corsages','Chokers','Necklaces','Belts','Ties','Charms'].map(c => '<a href="#/shop?category=' + c + '">' + c + '</a>').join('') + '</div>';
      return;
    }
    const found = products.filter(p => [p.name,p.category,p.pattern,p.description,...p.variants.map(v => v.name)].join(' ').toLowerCase().includes(q));
    if (found.length) result.innerHTML += '<div class="search-grid">' + found.slice(0,6).map(p =>
      '<a class="search-result" href="#/product/' + escape(p.id) + '"><img loading="lazy" src="' + escape(p.image) + '" alt=""><strong>' + escape(p.name) + '</strong><small>' + escape(p.category) + '</small></a>'
    ).join('') + '</div><a class="search-all" href="#/shop?q=' + encodeURIComponent(q) + '">See all ' + found.length + ' matching pieces</a>';
    else if (!foundPages.length) result.innerHTML += '<p class="search-empty">No matches. Try a material, a series or a page name.</p>';
  }
  document.addEventListener('click', e => {
    if (e.target.closest('.skip')) {e.preventDefault(); main.focus(); return;}
    if (e.target.closest('[data-open-search]')) {
      if (menuDialog.open) menuDialog.close();
      searchDialog.showModal(); searchResults(); searchInput.focus(); return;
    }
    if (e.target.closest('[data-open-menu]')) {menuDialog.showModal(); return;}
    const dialog = e.target.closest('dialog');
    if (dialog && e.target.closest('[data-close-dialog],a[href]')) dialog.close();
    if (e.target === dialog && dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    }
  });
  searchInput.addEventListener('input', searchResults);
  document.querySelector('#search-form').addEventListener('submit', e => {
    e.preventDefault();
    const query = searchInput.value.trim();
    searchDialog.close();
    location.hash = /^(the button|moon silver|button 1|button-moon-silver)$/i.test(query)
      ? window.SugarCoreProduct.href
      : '#/shop?q=' + encodeURIComponent(query);
  });
  window.addEventListener('hashchange',route);
  window.addEventListener('bineu:bag',updateBag);
  window.addEventListener('storage',updateBag);
  main.innerHTML = '<p class="ba-loading" role="status">Opening the collection…</p>';
  window.SugarOffer.loadReleases().finally(route);
})();
