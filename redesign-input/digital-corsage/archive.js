(() => {
  'use strict';

  const section = document.getElementById('archive');
  const grid = document.getElementById('cs-archive-grid');
  const viewButtons = [...section.querySelectorAll('[data-archive-view]')];
  const originals = [...section.querySelectorAll('[data-archive-original]')].map(card => {
    const image = card.querySelector('img');
    const name = card.querySelector('strong').textContent;
    return {
      id: card.dataset.archiveOriginal,
      name: name + ' Corsage',
      image: image.getAttribute('src'),
      variants: [{ name: 'Original edition', image: image.getAttribute('src') }],
      archiveOriginal: true
    };
  });
  window.SugarCorsageOriginals = originals;
  const offers = window.SugarOffer;
  const styles = (window.BINEU_PRODUCTS || []).filter(piece => piece.category === 'Corsages' && offers?.has(piece.id));
  const editions = styles.flatMap(piece => piece.variants.map(variant => ({ piece, variant })));
  const esc = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function renderCard(piece, variant, grouped) {
    const url = new URLSearchParams({style: piece.id, finish: variant.name});
    const price = offers.price(piece.id, offers.ACCESSORY);
    const quote = Boolean(offers.holdNote(piece.id)) || price == null;
    const tag = quote ? 'Studio quote' : '$' + price;
    const src = '/' + variant.image.replace(/^\//, '');
    const extra = grouped && piece.variants.length > 1 ? ' · ' + piece.variants.length + ' colorways' : '';
    const edition = offers.holdNote(piece.id) ? 'Styling study' : variant.name + extra;
    return '<li><a class="ca-card" data-cs-pick href="/digital-corsage/?' + esc(url.toString()) +
      '#customize" aria-label="' + esc('Personalize ' + piece.name + ', ' + variant.name + ', ' + tag) + '">' +
      '<div class="ca-photo"><img src="' + esc(src) + '" alt="' + esc(piece.name + ' in ' + variant.name) +
      '" width="420" height="420" loading="lazy" decoding="async"></div><div class="ca-caption"><div><strong>' +
      esc(piece.name) + '</strong><small>' + esc(edition) + '</small></div><span>' +
      esc(tag) + '</span></div></a></li>';
  }

  function show(view) {
    const grouped = view === 'styles';
    const rows = grouped ? styles.map(piece => ({ piece, variant: piece.variants[0] })) : editions;
    grid.innerHTML = rows.map(({ piece, variant }) => renderCard(piece, variant, grouped)).join('');
    for (const button of viewButtons) {
      const byStyle = button.dataset.archiveView === 'styles';
      button.textContent = byStyle ? 'Styles (' + styles.length + ')' : 'All colorways (' + editions.length + ')';
      button.setAttribute('aria-pressed', String(button.dataset.archiveView === view));
    }
  }

  if (styles.length) {
    viewButtons.forEach(button => button.addEventListener('click', () => show(button.dataset.archiveView)));
    show('styles');
    section.querySelector('.ca-views').hidden = false;
  } else {
    section.querySelector('.ca-wardrobe').hidden = true;
  }
})();
