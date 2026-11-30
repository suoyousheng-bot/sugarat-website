(() => {
  'use strict';

  const featuredIds = ['P08', 'P15', 'P16'];
  const archiveHref = '#/shop?view=archive';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));

  function fieldFor(color) {
    if (!/^#[\da-f]{6}$/i.test(color)) return '#e6e8e3';
    const tint = color.slice(1).match(/../g).map((hex, i) =>
      Math.round(parseInt(hex, 16) * .52 + [248, 241, 231][i] * .48));
    return 'rgb(' + tint.join(',') + ')';
  }

  function pieceLink(piece, i, isArchive, edition = '') {
    const id = encodeURIComponent(piece.id);
    const finish = edition && piece.variants?.find(v => v.name.toLowerCase() === edition.trim().toLowerCase());
    let artwork = piece.id === 'P30' ? '/assets/cutouts/product-D04.webp' : '/assets/shop-cutouts/' + id + '.webp';
    const alternateTwist = piece.id === 'twist' && finish && finish !== piece.variants[0];
    if (alternateTwist) artwork = finish.image;
    const color = (finish || piece.variants?.[0])?.color || piece.colors?.[0];
    const href = '#/product/' + id + (finish ? '?finish=' + encodeURIComponent(finish.name) : '');
    return `<li class="sw-place"><a class="sw-piece" href="${href}" data-sw-field="${fieldFor(color)}"${finish ? ' aria-label="' + escape(piece.name + ', ' + finish.name) + '"' : ''}>
      <img src="${escape(artwork)}"${alternateTwist ? ' class="sw-twist-finish"' : ''} alt="" ${isArchive && i < 3 ? 'loading="eager"' : 'loading="lazy"'} decoding="async" draggable="false">
      <span class="sw-name">${escape(piece.name)}</span>
    </a></li>`;
  }

  function featured() {
    const items = featuredIds.map(id => window.BINEU_PRODUCTS.find(piece => piece.id === id)).filter(Boolean);
    return `<section class="sw-gallery sw-featured" data-wardrobe aria-labelledby="sw-featured-title">
      <header class="sw-mast"><h2 id="sw-featured-title">The wardrobe.</h2><a class="sw-all" href="${archiveHref}">All styles</a></header>
      <ul class="sw-grid">${items.map((p, i) => pieceLink(p, i, false)).join('')}</ul>
    </section>`;
  }

  function archive({products, categories, selectedCat, selectedFamily, patterns, selectedPattern, search, sort, edition, href}) {
    const matches = (a, b) => a.toLowerCase() === b.toLowerCase();
    const category = categories.find(c => matches(c, selectedCat)) || selectedCat;
    const extraFilters = selectedPattern !== 'All' || search !== '' || sort !== 'Featured';
    const clearable = Boolean(extraFilters || category !== 'All');
    const options = (items, selected) => items.map(item => `<option value="${escape(item)}"${matches(item, selected) ? ' selected' : ''}>${item === 'All' ? 'All patterns' : escape(item)}</option>`).join('');
    return `<article class="sw-gallery sw-archive" data-wardrobe>
      <header class="sw-mast"><h1>${category === 'All' ? 'The wardrobe.' : escape(category) + '.'}</h1><a class="sw-all" href="#/shop">Button + Twist</a></header>
      <div class="sw-browse" data-shop-controls>
        <nav class="sw-categories" aria-label="Shop by category">${categories.map(c =>
          `<a href="${escape(href({category:c}))}"${matches(c, selectedCat) ? ' aria-current="page"' : ''}>${c === 'All' ? 'All styles' : escape(c)}</a>`).join('')}</nav>
        <details class="sw-filters"${extraFilters ? ' open' : ''}><summary>Filter &amp; sort</summary>
          <form data-form="shop-filters">
            <input type="hidden" name="family" value="${escape(selectedFamily)}"><input type="hidden" name="category" value="${escape(selectedCat)}">
            <label class="sw-search"><span>Search</span><input type="search" name="q" value="${escape(search)}" placeholder="Style or finish"></label>
            <label><span>Pattern</span><select name="pattern" data-auto-filter>${options(['All',...patterns], selectedPattern)}</select></label>
            <label><span>Sort</span><select name="sort" data-auto-filter>${options(['Featured','A–Z','Z–A'], sort)}</select></label>
            <button type="submit">Apply</button>
          </form>
        </details>
      </div>
      ${products.length ? `<ul class="sw-grid" aria-label="Products">${products.map((p, i) => pieceLink(p, i, true, edition)).join('')}</ul>` : '<p class="sw-empty">No matching styles.</p>'}
      <nav class="sw-footer" aria-label="Wardrobe links">
        ${clearable ? '<a href="' + archiveHref + '">Clear filters</a>' : ''}
        ${matches(category, 'Corsages') ? '<a href="/digital-corsage/">Personalize a Digital Corsage</a>' : ''}
        <a href="#/saved">Saved pieces</a>
      </nav>
    </article>`;
  }

  let clearScene = () => {};
  function mount() {
    clearScene();
    const gallery = document.querySelector('[data-wardrobe]');
    if (!gallery) return;
    const body = document.body;
    const archivePage = gallery.classList.contains('sw-archive');
    const options = new AbortController();
    const signal = options.signal;
    const pieces = [...gallery.querySelectorAll('.sw-piece')];
    body.classList.toggle('sw-archive-page', archivePage);
    let active, hovered, focused, touched, inView, frame = 0;

    function paint() {
      const item = hovered || focused || touched || inView || null;
      if (item === active) return;
      active?.classList.remove('sw-current');
      active = item;
      active?.classList.add('sw-current');
      body.classList.toggle('sw-exploring', Boolean(item));
      if (item) body.style.setProperty('--sw-field', item.dataset.swField);
      else body.style.removeProperty('--sw-field');
    }
    gallery.addEventListener('pointerover', e => {
      if (e.pointerType === 'touch') return;
      hovered = e.target.closest('.sw-piece');
      paint();
    }, {signal});
    gallery.addEventListener('pointerleave', () => { hovered = null; paint(); }, {signal});
    gallery.addEventListener('focusin', e => {
      focused = e.target.closest('.sw-piece');
      hovered = null;
      paint();
    }, {signal});
    gallery.addEventListener('focusout', e => { focused = e.relatedTarget?.closest?.('.sw-piece'); paint(); }, {signal});
    gallery.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch') return;
      touched = e.target.closest('.sw-piece');
      paint();
    }, {signal});
    if (window.matchMedia('(hover: none)').matches) {
      function syncVisible() {
        frame = 0;
        touched = null;
        const center = window.innerHeight / 2;
        let nearest = center * .82;
        inView = null;
        for (const piece of pieces) {
          const rect = piece.getBoundingClientRect();
          const distance = Math.abs(rect.top + rect.height / 2 - center);
          if (distance < nearest) { nearest = distance; inView = piece; }
        }
        paint();
      }
      const queue = () => { if (!frame) frame = requestAnimationFrame(syncVisible); };
      window.addEventListener('scroll', queue, {passive:true, signal});
      window.addEventListener('resize', queue, {passive:true, signal});
      queue();
    }
    clearScene = () => {
      options.abort();
      cancelAnimationFrame(frame);
      body.classList.remove('sw-exploring', 'sw-archive-page');
      body.style.removeProperty('--sw-field');
      clearScene = () => {};
    };
  }

  window.SugarWardrobe = {featured, archive};
  if (typeof document !== 'undefined') window.addEventListener('bineu:route', mount);
})();
