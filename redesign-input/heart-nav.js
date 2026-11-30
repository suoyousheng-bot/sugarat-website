(() => {
  const icons = {
    'my-device':'<circle cx="12" cy="12" r="8.2"/><path d="M10.2 7.9h3.6"/>',
    play:'<path d="M8 4.6 19.3 12 8 19.4z"/>',
    shop:'<path d="M5 8.6h14l1 12H4z"/><path d="M9 8.6V6.8a3 3 0 0 1 6 0v1.8"/>',
    community:'<circle cx="8.4" cy="8.5" r="3.4"/><path d="M2.5 19.3c.2-3.6 2.2-6 5.9-6s5.7 2.4 5.9 6M15.7 5.9a3.2 3.2 0 0 1 0 6.2M16.2 14.1c2.9.1 4.5 2.1 4.8 5.2"/>',
    about:'<circle cx="12" cy="12" r="8.6"/><path d="M12 11.2v5.2M12 7.6v.6"/>',
    collaborate:'<circle cx="8.3" cy="11.7" r="5.1"/><circle cx="15.7" cy="11.7" r="5.1"/>'
  };
  const pages = [['my-device','My Device'],['play','Play'],['shop','Shop'],['community','Community'],['about','About'],['collaborate','Collaborate']];
  const playground = location.pathname.startsWith('/playground/');
  const corsage = location.pathname.startsWith('/digital-corsage');
  const outside = playground || corsage;
  const mast = document.querySelector('#header.sa-mast, .cs-mast, .pg-header');
  if (!mast || mast.dataset.sugarNavigation) return;
  mast.dataset.sugarNavigation = 'ready';

  // Switch to the dark version of the same v30 wordmark on the light masthead.
  const mark = mast.querySelector('.sa-mark img, .cs-mark img, .pg-wordmark img');
  if (mark) mark.src = '/assets/sugarat-wordmark.svg';

  const menu = document.getElementById('menu-dialog') || buildStandaloneMenu();
  const trigger = document.createElement('button');
  trigger.className = 'hn-utility sg-menu-trigger';
  trigger.type = 'button';
  trigger.setAttribute('aria-controls', menu.id);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-label', 'Explore all pages');
  trigger.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18"/></svg>';
  if (outside) {
    const tools = document.createElement('div');
    tools.className = 'sg-branch-tools';
    const contextLink = mast.querySelector('.pg-return, .cs-studio-link');
    if (contextLink) tools.append(contextLink);
    tools.append(trigger);
    mast.append(tools);
  } else {
    mast.querySelector('.sa-tools').append(trigger);
    // Use the existing main-app click handler and native dialog.
    trigger.setAttribute('data-open-menu', '');
    const groups = menu.querySelectorAll('.sa-menu-grid > div');
    if (groups.length === 3) {
      for (const [key, label, group] of [['my-device','My Device',0],['play','Play',1],['collaborate','Collaborate',2]]) {
        if (menu.querySelector('a[href="#/'+key+'"]')) continue;
        const link = document.createElement('a');
        link.href = '#/' + key;
        link.textContent = label;
        groups[group].querySelector('h2').after(link);
      }
    }
  }
  if (outside) {
    trigger.addEventListener('click', () => { if (!menu.open) menu.showModal(); });
    menu.addEventListener('click', event => {
      const close = event.target.closest('a[href], button[data-close-dialog]');
      if (close) { menu.close(); return; }
      if (event.target === menu) {
        const bounds = menu.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) menu.close();
      }
    });
  }
  menu.addEventListener('close', () => trigger.setAttribute('aria-expanded','false'));
  trigger.addEventListener('click', () => trigger.setAttribute('aria-expanded','true'));

  let scrollScheduled = false;
  function syncScroll() {
    scrollScheduled = false;
    mast.classList.toggle('sg-scrolled', window.scrollY > 16);
  }
  window.addEventListener('scroll', () => {
    if (!scrollScheduled) { scrollScheduled = true; window.requestAnimationFrame(syncScroll); }
  }, {passive:true});
  window.addEventListener('pageshow', syncScroll);
  syncScroll();

  function buildStandaloneMenu() {
    const dialog = document.createElement('dialog');
    dialog.id = 'sg-branch-menu';
    dialog.setAttribute('aria-label', 'Explore Sugar At');
    dialog.innerHTML = '<div class="sa-modal-title"><img src="/assets/sugarat-wordmark.svg" width="108" alt="Sugar At"><button type="button" data-close-dialog aria-label="Close menu" autofocus>×</button></div>';
    const links = mast.querySelector('nav').cloneNode(true);
    links.className = 'sg-branch-links';
    if (!links.querySelector('a[href="/digital-corsage/"]')) {
      const corsages = document.createElement('a');
      corsages.href = '/digital-corsage/';
      corsages.textContent = 'Digital Corsage';
      links.querySelector('a[href="/#/shop"]')?.after(corsages);
    }
    dialog.append(links);
    document.body.append(dialog);
    return dialog;
  }

  const nav = document.createElement('nav');
  nav.className = 'hn-bottom';
  nav.setAttribute('aria-label','Mobile navigation');
  for (const [key,label] of pages) {
    const link = document.createElement('a');
    link.href = (outside ? '/' : '') + '#/' + key;
    link.dataset.section = key;
    if (key === 'collaborate') link.setAttribute('aria-label', label);
    link.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[key]+'</svg><span>'+label+'</span>' + (key === 'collaborate' ? '<span class="hn-short-label" aria-hidden="true">Collab</span>' : '');
    nav.append(link);
  }
  document.body.append(nav);
  function update(section) {
    for (const link of document.querySelectorAll('.hn-bottom a,.sa-primary a[data-section]')) {
      if (link.dataset.section === section) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
  }
  if (playground) update(location.pathname.endsWith('/projects.html') ? 'community' : 'play');
  if (corsage) update('shop');
  window.addEventListener('bineu:route', e => {
    const page = e.detail.page;
    const section = {
      build:'shop',corporate:'collaborate',product:'shop',collection:'shop',collections:'shop',lookbook:'shop',
      saved:'shop',bag:'shop',preorder:'shop',checkout:'shop',button:'my-device',vision:'about',campaigns:'about',craft:'about',making:'about',
      studio:'play',darkroom:'play','print-room':'about',press:'about',wish:'community','agent-link':'play',tidb:'collaborate',contact:'collaborate'
    }[page] || page;
    update(section);
  });
})();
