(() => {
  'use strict';
  const main = document.querySelector('#main');
  const searchDialog = document.querySelector('#search-dialog');
  const menuDialog = document.querySelector('#menu-dialog');
  const searchInput = document.querySelector('#search-input');
  const commerce = window.BineuCommerce;
  const products = window.BINEU_PRODUCTS;
  window.addEventListener('sugar:releases', () => window.SugarCoreProduct.syncLabels(main));
  let lastPage = '';
  let toastTimer;
  // Hash routes share a document. Give each visit its own place in browser history.
  const positionKey = 'sugar-at:reading-positions';
  let positions = new Map();
  try {
    positions = new Map(JSON.parse(sessionStorage.getItem(positionKey) || '[]'));
  } catch { /* Browsing also works without session storage. */ }
  let activeEntry = '';
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  function rememberPosition(link) {
    if (!activeEntry || history.state?.sugarAtEntry !== activeEntry) return;
    const previous = positions.get(activeEntry);
    positions.set(activeEntry, {top: window.scrollY, href: link?.getAttribute('href') ?? previous?.href});
  }
  window.addEventListener('scroll', () => rememberPosition(), {passive: true});
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (link && !link.hasAttribute('download')) rememberPosition(link);
  }, true);
  window.addEventListener('pagehide', () => {
    rememberPosition();
    try { sessionStorage.setItem(positionKey, JSON.stringify([...positions].slice(-80))); }
    catch { /* In-memory restoration is still available. */ }
  });
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  window.bineuToast = message => {
    const toast = document.querySelector('#toast');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2800);
  };
  const titles = {
    home: 'A Screen You Can Wear', darkroom: 'Photo Darkroom', 'print-room': 'The Print Room', press: 'Press Room', shop: 'Shop', 'my-device': 'My Device', play: 'Play',
    build: 'Build Your Sugar', corporate: 'Corporate editions', collaborate: 'Collaborate', vision: 'Our vision', campaigns: 'Campaign archive', saved: 'Saved pieces', collections: 'Collections',
    collection: 'Collection', lookbook: 'Lookbook', product: 'The collection', bag: 'Your bag',
    account: 'Account & orders', checkout: 'Checkout', order: 'Your order', preorder: 'Preorder request', about: 'About',
    craft: 'Craft archive', making: 'How we make', button: 'The Button', studio: 'Screen Studio',
    pair: 'SayCraft', community: 'Community', 'agent-link': 'Agent Link', tidb: 'Sugar At × TiDB', wish: 'Make a Wish',
    contact: 'Contact the studio', waitlist: 'Launch list', faq: 'Questions & answers', privacy: 'Privacy'
  };
  const wardrobeCategories = ['Shells', 'Corsages', 'Chokers', 'Necklaces', 'Belts', 'Ties', 'Charms', 'Hair'];
  const pages = [
    ['My Device', 'Set up your Button and return to your saved Sugar Bits.', 'my-device', 'setup|set up|set up my button|set up a button|connect|usb|install|install firmware|device setup|usb installer'],
    ['Play', 'Try a Sugar Bit on a round screen in your browser.', 'play', 'sugarbit|sugarbits|sugar bit|sugar bits|sugar beat|sugar beats|sugarbeat|sugarbeet|games|try a game|arcade|playground'],
    ['The collection', 'Browse the round Sugar Bit covers.', 'play?section=collection', 'sugar bit collection|play collection|browse sugar bits'],
    ['Meet the wolf', 'Spend a moment with the wolf on the round screen.', 'play?section=wolf', 'wolf|black wolf|wolf companion|interactive wolf'],
    ['Button + Twist', 'The $129 Button includes a Twist Studio Shell in your choice of six colors at launch.', 'shop', 'shop|set|sets|button shell set|button and shell|button with shell|buy set|buy|pair|bundle|launch|studio shells|button and twist'],
    ['Digital Corsage', 'Choose a handmade style, preview a name or describe a custom design.', '/digital-corsage/', 'corsage|design your own|custom gift|personalize a corsage|rosette|ribbon corsage|personalized gift|custom corsage'],
    ['About', 'Read the brand story and meet the studio.', 'about', 'brand story|who are we|who we are|about sugar at'],
    ['Founder story', 'Meet Roro and read how Sugar At began.', 'about/founder', 'founder|roro|origin'],
    ['Company brief', 'Read the Sugar At company profile, brand vision and contact details.', 'about/company', 'company profile|brand overview|about the company|investor|investor inquiries'],
    ['Photo Darkroom', 'Crop three photographs, try an indigo print and export a photo strip.', 'darkroom', 'photo strip|photo booth|darkroom|contact sheet|three pictures|crop a photo|cyanotype photo'],
    ['Wing study', 'Rotate the campaign print, sign it and save your own screen artwork.', 'studio?print=wing', 'wing|wings|wing print|wing study|beetle|beetle print|screen print|campaign artwork'],
    ['The Print Room', 'Examine the original Sugar At print proofs and their details.', 'print-room', 'print room|foldout|flyer|printing|print archive|cyanotype|blue dye|letter print|beetle'],
    ['Press Room', 'Download the wordmark, studio photography and official product guides.', 'press', 'press kit|press|brand assets|media kit|press assets|logo|wordmark|product book|press photos|brand book'],
    ['Button size and fit', 'Button dimensions and profile.', 'shop?section=fit', 'fit guide|real size|life size|paper pattern|try the fit|fitting sheet|printable fit|size guide'],
    ['Collaborate', 'Find a way to work with the studio as a designer, creator or brand.', 'collaborate', 'collaboration|partnership|work with us'],
    ['Design your own corsage', 'Describe a piece for the studio to sew around your Button.', '/digital-corsage/?edition=bespoke#customize', 'custom shell|made to order|build your sugar|customize a shell|configure'],
    ['Custom Orders', 'Choose your Button colors and quantities and request a quote. Logo engraving is available from 100 sets.', 'corporate', 'corporate editions|team brief|team badges|bulk|bulk order|company order|event badges|conference|b2b|100'],
    ['Brand collaborations', 'Send an idea for an artist, brand or community edition.', 'collaborate/brand', 'brand brief|co-brand|brand partnership|brand inquiry'],
    ['Designer applications', 'Share your materials and wearable design with the studio.', 'collaborate/designer', 'designer|portfolio|design a shell'],
    ['Creator applications', 'Propose a styling story, video or Sugar Bit.', 'collaborate/creator', 'creator|content creator|apply as a creator'],
    ['Create your own', 'Start a Sugar Bit or open Screen Studio.', 'play/create', 'create|make a sugarbit|make your own|remix|template'],
    ['Our vision', 'Personal intelligence, made yours.', 'vision', 'vision|mission'],
    ['Campaign archive', 'Explore photographic stories from the Sugar At studio.', 'campaigns', 'campaign|campaigns|daily campaigns|campaign archive|daily photographs'],
    ...window.HeartPlay.catalog.map(work => [work.name, work.line, 'play/' + work.id, work.family + '|Sugarbit']),
    ...window.HeartEditorial.campaigns.map(story => [story.name, 'View the four campaign photographs.', 'campaigns/' + story.slug, 'photography|fashion campaign']),
    ['The Button', 'Explore the Moon Silver wearable screen and its finishes.', window.SugarCoreProduct.href.slice(2), 'button|buy button|button only|device only|heart 1.0|' + window.SugarOffer.core.variants.map(finish => finish.name).join('|')],
    ['Button hardware guide', 'See how the screen attaches and check the reference dimensions.', 'button', 'size|dimensions|specs|specifications|hardware guide|how to wear|how to attach'],
    ['Screen Studio', 'Make a round screen from a photo, lettering or a studio template.', 'studio', 'photo|upload a photo|make a screen|screen design|lettering|template'],
    ['Community', 'Explore what people make for the Button with fabric, code or both.', 'community', 'makers|gallery|craft community|creators|maker community'],
    ['Cocoa & Blush', 'Meet the maker of the ribbon corsage and try its studio screen pairing.', 'community/cocoa-blush', 'cocoa|blush|hand sewing|corsage project|star stitch|ribbon'],
    ['Open source', 'Find source code, releases and the hardware kit.', 'community/source', 'open source|github|code|developer'],
    ['Playground studies', 'Explore illustrated screen studies and practice the installation steps.', '/playground/community.html', 'screen studies|study library|installation simulator'],
    ['Community projects', 'Browse work shared by its makers.', '/playground/projects.html#browse', 'community projects|shells|tutorials|commissions'],
    ['Share a project', 'Credit your collaborators and share a tutorial or take commission inquiries.', '/playground/projects.html#submit', 'publish source|publish a project|post project|take commissions|share a tutorial'],
    ['Firmware practice guide', 'Learn the file types and try an installation simulation.', '/playground/firmware.html', 'practice|simulator|firmware guide'],
    ['Create a play', 'Submit your Button firmware to The Collection.', '/playground/play-editor.html', 'play editor|new draft|firmware draft|upload|submit a play'],
    ['My drafts', 'Reopen drafts and check your submissions from this browser.', '/playground/my-plays.html', 'drafts|my plays|saved projects'],
    ['Saved Sugar Bits', 'Reopen round-screen experiences you saved in Play.', 'my-device/saved', 'saved games|saved sugarbits|favorite games'],
    ['Craft archive', 'Study the materials and construction of six Shell designs.', 'craft', 'materials|craft|construction|sewing'],
    ['How we make', 'Design the outside and program the inside.', 'making', 'making|process'],
    ['Lookbook', 'Explore the pieces as worn.', 'lookbook', 'styling|outfits|looks'],
    ['Collections', 'Browse five ways to wear the collection.', 'collections', 'collections|fashion collection'],
    ['Agent Link', 'Find the hardware kit and Agent Link project.', 'agent-link', 'hardware kit|agent sdk'],
    ['Sugar At × TiDB', 'Explore the backplate, packaging and Little T.', 'tidb', 'tidb|little t|tidb case study'],
    ['Make a Wish', 'Describe a Shell, a Sugar Bit, or an idea that needs both.', 'wish', 'wish|idea|suggestion|request shell'],
    ['Wishboard', 'See the wishes people have shared with makers.', 'wish?board=1', 'wishboard|public wishes|respond to a wish'],
    ['Contact the studio', 'Get help with your Button, an order or a question for the team.', 'contact?topic=support', 'contact|help|support|product support|order support|customer service|email'],
    ['Launch list', 'Get updates on upcoming Sugar At releases.', 'waitlist', 'waitlist|launch|launch updates|notify me'],
    ['Questions & answers', 'Find answers about setup, coding, orders and delivery.', 'faq', 'faq|beginner|frequently asked questions'],
    ['My account and orders', 'Sign in and find your order history.', 'account', 'account|sign in|login|orders|order history'],
    ['Saved pieces', 'Find wardrobe pieces saved in this browser.', 'saved', 'wishlist|saved pieces|favorites'],
    ...wardrobeCategories.map(category => [category, 'Browse ' + category.toLowerCase() + ' in the wardrobe.', 'shop?category=' + encodeURIComponent(category), category.toLowerCase().replace(/s$/, '')])
  ];
  function faqKey(question) {
    return searchText(question).replace(/ /g, '-');
  }
  function faq(query) {
    const key = new URLSearchParams(query).get('question');
    const selected = window.BINEU_FAQ.find(item => faqKey(item.q) === key);
    const groups = new Map();
    for (const item of window.BINEU_FAQ) {
      if (!groups.has(item.group)) groups.set(item.group, []);
      groups.get(item.group).push(item);
    }
    const sections = Array.from(groups, ([title, items], groupIndex) => {
      const questions = items.map((item, index) => {
        const [label, href] = item.action;
        const link = /^(?:#\/|\/(?!\/))/.test(href) ? '<a href="' + escape(href) + '">' + escape(label) + '</a>' : '';
        return '<details id="faq-' + faqKey(item.q) + '"' + ((selected ? selected === item : !groupIndex && !index) ? ' open' : '') + '><summary>' + escape(item.q) + '</summary><p>' + escape(item.a) + '</p>' + link + '</details>';
      }).join('');
      return '<section class="sfq-topic"><h2>' + escape(title) + '</h2><div>' + questions + '</div></section>';
    }).join('');
    return '<article class="sfq"><header><p>Sugar At support</p><h1>Questions &amp; <em>answers.</em></h1><a href="#/contact?topic=support">Ask the studio</a></header>' + sections + '</article>';
  }
  function privacy() {
    return '<article class="sa-service"><h1>Privacy</h1><section><h2>What you keep on your device</h2><p>Your saved pieces, bag, saved Screen Studio designs and private wish drafts stay in this browser. Photo Darkroom processes your pictures in the current tab. Download its PNGs to keep them when you leave. Playground drafts, edits and simulated flash sessions also run locally. Selecting a firmware file records its details in the editor. You can clear site data in your browser to remove local records.</p></section><section><h2>What you send to the studio</h2><p>When you join the launch list, we store your email and your signup. When you request a preorder, the studio stores your email, selected piece, edition and quantity to follow up on availability. When you request a Digital Corsage, we receive your design choices, any name or reference link you include, your shipping destination and your contact email so we can prepare a quote. A wish sent privately goes to the studio. If you choose to post to the public wish board, visitors can see your idea and the display name you choose. The public wish form does not ask for an email address. You can withdraw a public wish with its removal key. A project made in response belongs to the maker who posted it. For a data request or removal from the list, <a href="#/contact?topic=privacy">contact the studio</a>.</p></section><section><h2>Projects you share</h2><p>A published project shows your chosen name, title, description and the credits you include. Visitors can also see any cover photo, tutorial, source, license or commission inquiry link you add. When you respond to a public wish, visitors can see that connection. Only include details you and your collaborators want to make public. Keep your removal key to withdraw your project later.</p></section><section><h2>Accounts and orders</h2><p>When account sign-in is available, a verification email is delivered through Resend and a secure session cookie keeps you signed in. Account and order records are kept on the server. When checkout opens, card details are entered with Stripe. Sugar At stores the order and payment status used to show your order history.</p></section><section><h2>On a shared device</h2><p>Sign out of your account when you finish. Export any local work you want to keep before clearing browser data.</p></section></article>';
  }
  const modules = {
    home: window.HeartHome, play: window.HeartPlay, 'my-device': window.SugarDevice, about: window.SugarBrandAbout,
    shop: window.HeartShop, build: window.HeartShop, corporate: window.HeartShop,
    collaborate: window.HeartPartners, campaigns: window.HeartEditorial, vision: window.HeartEditorial
  };
  function renderPage(page, id, query) {
    if (Object.hasOwn(modules, page)) return modules[page].render(page, id, query);
    switch (page) {
      case 'pair':
        import('/assets/saycraft/pair.js').catch(() => {
          const root = main.querySelector('saycraft-pair');
          if (root) root.textContent = 'Could not load SayCraft. Please reload.';
        });
        return '<saycraft-pair>Loading SayCraft…</saycraft-pair>';
      case 'darkroom': return window.SugarDarkroom.render(query);
      case 'print-room': return window.SugarPrintRoom.render();
      case 'press': return window.SugarPressRoom.render();
      case 'saved': return commerce.renderSaved();
      case 'collections': return window.BineuCollections.renderIndex();
      case 'collection': return window.BineuCollections.render(id);
      case 'lookbook': return window.BineuLookbook.render();
      case 'product': return commerce.renderProduct(id, query);
      case 'bag': return commerce.renderBag();
      case 'preorder': return window.SugarPreorder.render(query);
      case 'account': case 'order': case 'checkout': return window.BineuAccount.render(page, id, query);
      case 'community': return window.BineuEcosystem.renderCommunity(id, query);
      case 'agent-link': return window.BineuEcosystem.renderAgentLink();
      case 'tidb': return window.BineuEcosystem.renderTidb();
      case 'craft': case 'making': case 'button': return window.SugarEditorial.render(page);
      case 'studio': return window.BineuStudio.render(query);
      case 'wish': case 'contact': case 'waitlist': return window.SugarIntake.render(page, query);
      case 'faq': return faq(query);
      case 'privacy': return privacy();
      default: return '<article class="sa-service"><h1>Page not found</h1><a href="#/">Back to Sugar At</a></article>';
    }
  }
  function updateBag() {
    const count = commerce.getBagCount();
    const label = document.querySelector('#bag-count');
    label.textContent = count;
    label.dataset.empty = String(!count);
    document.querySelector('#bag-link').setAttribute('aria-label', 'Shopping bag, '+count+' item'+(count===1?'':'s'));
  }
  function route() {
    if (/^#\/build(?:[/?]|$)/.test(location.hash)) {
      location.replace('/digital-corsage/?edition=bespoke#customize');
      return;
    }
    if (location.hash === '#/about/print-room') history.replaceState(history.state, '', '#/print-room');
    if (/^#\/(page([/?]|$)|product\/PAGE(01|02)([/?]|$))/i.test(location.hash)) history.replaceState(history.state, '', location.pathname + location.search + '#/button');
    const [path, query = ''] = (location.hash.slice(1) || '/').split('?');
    const [page = 'home', id] = path.split('/').filter(Boolean);
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
    const entry = history.state?.sugarAtEntry;
    const saved = entry ? positions.get(entry) : null;
    activeEntry = entry || crypto.randomUUID();
    if (!entry) history.replaceState({...history.state, sugarAtEntry: activeEntry}, '');
    const focused = document.activeElement;
    const keepShop = lastPage === 'shop' && page === 'shop' && !!focused?.closest('.bc-shop-controls, [data-shop-controls], .es-controls');
    const previousY = window.scrollY;
    const priorFocus = keepShop && [focused.name, focused.getAttribute('href')];
    main.dataset.page = page;
    main.innerHTML = renderPage(page, id, query);
    if (page === 'button') window.SugarCoreProduct.syncLabels(main);
    if (['saved','product','bag'].includes(page)) commerce.init(main);
    if (['account','checkout','order'].includes(page)) window.BineuAccount.init(main, page, id, query);
    if (page === 'preorder') window.SugarPreorder.init();
    if (['craft','making','button'].includes(page)) window.SugarEditorial.init(page);
    if (['wish','contact','waitlist'].includes(page)) window.SugarIntake.init(page, query);
    if (page === 'studio') window.BineuStudio.init(main);
    if (page === 'darkroom') window.SugarDarkroom.bind(main);
    if (page === 'print-room') window.SugarPrintRoom.bind(main);
    if (page === 'press') window.SugarPressRoom.bind(main);
    if (['community','agent-link','tidb'].includes(page)) window.BineuEcosystem.init?.(main);
    if (Object.hasOwn(modules, page)) modules[page].init(main, page, id, query, Boolean(saved));
    const detailTitle = id && ['play','campaigns','collaborate','collection','community'].includes(page) && main.querySelector('h1')?.textContent.trim();
    const title = (page === 'about' && id === 'company' && 'Company brief') || detailTitle || (page === 'product' && (id === window.SugarOffer.core.id ? 'The Button' : id === window.SugarOffer.launch?.id ? 'Button + Twist' : products.find(p => p.id === id)?.name)) || titles[page] || 'Page not found';
    document.title = title + ' — Sugar At';
    updateBag();
    window.scrollTo({top: saved?.top ?? (keepShop ? previousY : 0), behavior:'instant'});
    if (lastPage) {
      const restored = priorFocus && Array.from(main.querySelectorAll('a[href],input[name],select[name]')).find(node => priorFocus[0] ? node.name === priorFocus[0] : priorFocus[1] && node.getAttribute('href') === priorFocus[1]);
      const previousLink = saved?.href && Array.from(main.querySelectorAll('a[href]')).find(link =>
        link.getAttribute('href') === saved.href && link.getClientRects().length);
      (previousLink || restored || main).focus({preventScroll:true});
    }
    if (!saved && page === 'faq') {
      const key = new URLSearchParams(query).get('question');
      const summary = document.getElementById('faq-' + key)?.querySelector('summary');
      summary?.focus({preventScroll:true});
      summary?.scrollIntoView({block:'center'});
    }
    if (!saved && page === 'play' && !id) {
      const section = new URLSearchParams(query).get('section');
      const headingId = {wolf:'hp-wolf-title', collection:'hp-library-title'}[section];
      const heading = headingId && document.getElementById(headingId);
      if (heading) {
        heading.focus({preventScroll:true});
        heading.scrollIntoView({block:'start'});
      }
    }
    if (!saved && page === 'shop' && new URLSearchParams(query).get('section') === 'fit') {
      const fitTitle = document.getElementById('hs-fit-title');
      fitTitle?.focus({preventScroll:true});
      fitTitle?.scrollIntoView({block:'start'});
    }
    if (!saved && page === 'button' && new URLSearchParams(query).get('section') === 'under-the-glass') {
      document.getElementById('under-the-glass')?.scrollIntoView({block:'start'});
    }
    if (!saved && page === 'lookbook') {
      const look = new URLSearchParams(query).get('look');
      if (look) document.getElementById('look-' + look)?.scrollIntoView({block:'start'});
    }
    lastPage = page;
    window.dispatchEvent(new CustomEvent('bineu:route', {detail:{page,path,query}}));
  }
  function searchText(value) {
    return String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/['’]/g, '').replace(/\band\b|[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
  }

  function searchEntry(name, description, route, aliases, extra = '', image = '') {
    const title = searchText(name);
    const terms = aliases.map(searchText).filter(Boolean);
    const words = searchText([name, description, ...aliases, extra].join(' ')).split(' ');
    return {name, description, route, title, terms, words, image};
  }

  const searchPages = pages.map(([name, description, route, aliases]) =>
    searchEntry(name, description, route.startsWith('/') ? route : '#/' + route, aliases.split('|')));
  for (const question of window.BINEU_FAQ) {
    const route = '#/faq?question=' + faqKey(question.q);
    const aliases = ['Frequently asked questions'];
    if (question.q.includes('delivery')) aliases.push('shipping', 'returns', 'refund', 'delivery');
    if (question.q.includes('without coding')) aliases.push('no coding', 'without coding', 'do i need to code');
    searchPages.push(searchEntry(question.q, question.group, route, aliases));
  }
  const searchPieces = products.map(piece => searchEntry(
    piece.name, piece.category, '#/product/' + encodeURIComponent(piece.id), piece.variants.map(variant => variant.name),
    [piece.description, piece.pattern].join(' '), piece.image
  ));
  const productFinishes = new Map([...products, window.SugarOffer.core].map(piece => [
    '#/product/' + encodeURIComponent(piece.id),
    new Map(piece.variants.map(variant => [searchText(variant.name), variant.name]))
  ]));

  function relevance(entry, query, words) {
    if (entry.title === query) return 100;
    if (entry.terms.includes(query)) return 90;
    if (entry.title.startsWith(query)) return 70;
    if (entry.title.includes(query)) return 60;
    if (words.every(word => entry.words.includes(word))) return 45;
    if (words.every(word => entry.words.some(value => value.startsWith(word)))) return 25;
    return 0;
  }

  function searchResults() {
    const query = searchText(searchInput.value);
    const result = document.querySelector('#search-results');
    if (!searchInput.value.trim()) {
      const picks = [
        ['Wing study', 'Make a screen print', '#/studio?print=wing', '/assets/beetle-issue/wing-screen.webp'],
        ['Cherry Spin', 'Play a Sugar Bit', '#/play/cherry', '/assets/sugarbits/approved/cherry/cover.webp'],
        ['Digital Corsage', 'Personalize a piece', '/digital-corsage/', '/corsage-media/phone-star.webp']
      ];
      result.innerHTML = '<nav class="hn-search-picks" aria-label="Explore Sugar At">' + picks.map(([title, action, href, image]) =>
        '<a href="' + href + '"><img src="' + image + '" alt="" width="200" height="130"><strong>' + title + '</strong><span>' + action + '</span></a>').join('') +
        '</nav><div class="hn-search-shortcuts"><a href="#/my-device">My Device</a><a href="#/play">All Sugar Bits</a><a href="#/shop">Shop Button + Twist</a></div>' +
        '<div class="search-suggestions">' + wardrobeCategories.map(category =>
          '<a href="#/shop?category=' + encodeURIComponent(category) + '">' + escape(category) + '</a>').join('') + '</div>';
      return;
    }
    const words = query.split(' ');
    if (searchInput.value.trim() && !query) {
      result.innerHTML = '<p class="search-empty" role="status">Enter a name or a search term.</p>';
      return;
    }
    function matches(entries) {
      return entries.map(entry => {
        const score = relevance(entry, query, words);
        const finish = entry.title !== query && productFinishes.get(entry.route)?.get(query);
        const match = finish ? {...entry, route: entry.route + '?finish=' + encodeURIComponent(finish), description: finish} : entry;
        return {entry: match, score};
      })
        .filter(match => match.score > 0).sort((a,b) => b.score - a.score);
    }
    const foundPages = matches(searchPages);
    const foundPieces = matches(searchPieces);
    const pagesHtml = foundPages.length ? '<div class="bn-search-pages">' + foundPages.slice(0,6).map(({entry}) =>
      '<a href="' + escape(entry.route) + '"><strong>' + escape(entry.name) + '</strong><span>' + escape(entry.description) + '</span></a>').join('') + '</div>' : '';
    const piecesHtml = foundPieces.length ? '<div class="search-grid">' + foundPieces.slice(0,6).map(({entry}) =>
      '<a class="search-result" href="' + escape(entry.route) + '"><img loading="lazy" src="' + escape(entry.image) + '" alt=""><strong>' +
      escape(entry.name) + '</strong><small>' + escape(entry.description) + '</small></a>').join('') + '</div>' : '';
    const piecesFirst = foundPieces.length && (!foundPages.length || foundPieces[0].score > foundPages[0].score);
    result.innerHTML = piecesFirst ? piecesHtml + pagesHtml : pagesHtml + piecesHtml;
    if (!pagesHtml && !piecesHtml) {
      result.innerHTML = '<p class="search-empty" role="status">No matches. Try a style, a Sugar Bit, or “device setup”.</p><nav class="hn-search-shortcuts" aria-label="Browse instead"><a href="/digital-corsage/">Digital Corsage</a><a href="#/play">Browse Sugar Bits</a><a href="#/shop">Shop the collection</a></nav>';
    } else if (foundPieces.length > 6) {
      const plainQuery = searchInput.value.trim().toLowerCase();
      const hasWardrobeMatches = products.some(piece => [piece.name, piece.category, piece.description, piece.pattern, ...piece.variants.map(v => v.name)].join(' ').toLowerCase().includes(plainQuery));
      result.innerHTML += hasWardrobeMatches ? '<a class="search-all" href="#/shop?q=' + encodeURIComponent(plainQuery) + '">More wardrobe results</a>'
        : '<a class="search-all" href="#/shop?view=archive">Browse the wardrobe</a>';
    }
    return piecesFirst ? foundPieces[0].entry : foundPages[0]?.entry;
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
    if (!searchInput.value.trim()) return;
    const first = searchResults();
    if (!first) return;
    searchDialog.close();
    if (first.route.startsWith('/')) location.assign(first.route);
    else location.hash = first.route;
  });
  window.addEventListener('hashchange',route);
  window.addEventListener('bineu:bag',updateBag);
  window.addEventListener('storage',updateBag);
  route();
})();
