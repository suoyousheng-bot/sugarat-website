(() => {
  'use strict';

  const assets = '/assets/';
  const downloads = assets + 'press-room-17/';
  const description = 'Sugar At brings open hardware to the things we wear. Its first product, the Button, is a round screen that fits into interchangeable Shells and runs small programs called Sugar Bits.';
  const images = [
    {
      name: 'Moon Silver', category: 'Button 1', preview: 'edition-stories/record.webp',
      file: 'sugar-at-button-moon-silver.jpg', width: 1536, height: 1024,
      caption: 'Moon Silver Button in record mode. A black disc fills the round screen.',
      alt: 'A three-quarter view of the polished Button, its black record face catching a fine line of light.'
    },
    {
      name: 'Sea Ribbon', category: 'Material detail', preview: 'edition-stories/sea-detail.webp',
      file: 'sugar-at-sea-ribbon-detail.jpg', width: 1536, height: 1024,
      caption: 'Sea Ribbon material study. Blue gingham, satin ribbon and a pearlescent edge frame the screen.',
      alt: 'Close detail of checked blue fabric, a satin bow and the fluted white rim of a wearable screen.'
    },
    {
      name: 'In Motion', category: 'Styling study', preview: 'edition-home/in-motion.webp',
      file: 'sugar-at-in-motion.jpg', width: 1122, height: 1402,
      caption: 'In Motion styling study. Round screens fasten to the sleeve of a denim jacket on the court.',
      alt: 'A dancer crosses an indoor court with small round screens fastened along one denim sleeve.'
    }
  ];

  function plate(image, first) {
    return `<div class="pressDesk17-plate"><img src="${assets}${image.preview}" width="${image.width}" height="${image.height}" alt="${image.alt}" ${first ? 'fetchpriority="high"' : ''}></div>
      <figcaption><p>${image.caption}</p><a class="pressDesk17-link" href="${downloads}${image.file}" download="${image.file}">Download ${image.name} · JPG <span>${image.width} × ${image.height} px</span></a></figcaption>`;
  }

  function render() {
    const marks = [
      ['Ink', 'light', 'sugarat-wordmark.svg', 'sugar-at-wordmark-ink.svg'],
      ['Chalk', 'dark', 'sugarat-wordmark-reverse.svg', 'sugar-at-wordmark-chalk.svg']
    ];
    return `<article class="pressDesk17" data-press-room>
      <header class="pressDesk17-mast"><a class="pressDesk17-home" href="#/about/company">Company brief</a>
        <div><h1>Press <em>room.</em></h1><div class="pressDesk17-description"><p data-pr-description>${description}</p>
        <div class="pressDesk17-actions"><button class="pressDesk17-link" type="button" data-pr-copy>Copy brand description</button><a class="pressDesk17-link" href="mailto:hello@sugarat.ai?subject=Sugar%20At%20press%20inquiry">Contact the studio</a></div>
        <span class="pressDesk17-status" role="status" data-pr-status></span></div></div></header>

      <section class="pressDesk17-images" aria-labelledby="pr-images-title"><div class="pressDesk17-image-menu">
        <h2 id="pr-images-title">Studio images</h2>
        <div class="pressDesk17-choices" role="group" aria-label="Choose a studio image">${images.map((image, i) => `<button type="button" data-pr-image="${i}" aria-pressed="${i===0}" aria-controls="pressDesk17-photo"><strong>${image.name}</strong><span>${image.category}</span></button>`).join('')}</div>
        <div class="pressDesk17-bundle"><a class="pressDesk17-button" href="${downloads}sugar-at-press-images-and-wordmarks.zip" download>Download press kit · ZIP</a><p>Three images, two wordmarks and captions.</p></div>
      </div><figure id="pressDesk17-photo" class="pressDesk17-feature">${plate(images[0], true)}</figure>
      </section>

      <section class="pressDesk17-identity" aria-labelledby="pr-identity-title"><div><h2 id="pr-identity-title">Wordmarks</h2><p>The name in running text is <strong>Sugar At</strong>.</p></div>
      <div class="pressDesk17-marks">${marks.map(([tone,background,src,file])=>`<a class="pressDesk17-mark" href="${assets}${src}" download="${file}"><span class="pressDesk17-proof pressDesk17-proof-${background}"><img src="${assets}${src}" width="670" height="174" alt="" loading="lazy"></span><span class="pressDesk17-mark-caption"><strong>${tone} · for ${background} backgrounds</strong><span>Download SVG</span></span></a>`).join('')}</div></section>

      <section class="pressDesk17-books" aria-labelledby="pr-books-title"><h2 id="pr-books-title">Books &amp; references</h2><div>
        <a href="${assets}edition-stories/sugar-at-brand-book.pdf" download="sugar-at-brand-book.pdf"><strong>The Button brand book</strong><span>Wearable screens, Shells and material studies</span><small>PDF · 16 pages</small></a>
        <a href="${assets}edition-stories/button-reference-guide.pdf" download="sugar-at-button-1-technical-guide.pdf"><strong>Button 1 technical guide</strong><span>Fittings, display and hardware specifications</span><small>PDF · 9 pages</small></a>
      </div></section>
    </article>`;
  }

  async function copyDescription(room) {
    const message = room.querySelector('[data-pr-status]');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(description);
        message.textContent = 'Brand description copied.';
        return;
      }
    } catch { /* Use the selected page text when the browser denies clipboard access. */ }
    const selection = window.getSelection();
    const text = room.querySelector('[data-pr-description]');
    if (!selection) {
      message.textContent = 'Select the brand description above and copy it.';
      return;
    }
    const range = document.createRange();
    range.selectNodeContents(text);
    selection.removeAllRanges();
    selection.addRange(range);
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { /* The selected text remains available. */ }
    if (copied) selection.removeAllRanges();
    message.textContent = copied ? 'Brand description copied.' : 'Brand description selected. Use the Copy command on your device.';
  }

  function bind(main) {
    const room = main.querySelector('[data-press-room]');
    if (!room || room.dataset.pressReady) return;
    room.dataset.pressReady = 'true';
    const frame = room.querySelector('#pressDesk17-photo');
    room.addEventListener('click', event => {
      const selector = event.target.closest('[data-pr-image]');
      if (selector && selector.getAttribute('aria-pressed') !== 'true') {
        const image = images[Number(selector.dataset.prImage)];
        if (!image) return;
        frame.innerHTML = plate(image, false);
        room.querySelectorAll('[data-pr-image]').forEach(button => button.setAttribute('aria-pressed', String(button === selector)));
        room.querySelector('[data-pr-status]').textContent = image.name + ' selected.';
      }
      if (event.target.closest('[data-pr-copy]')) void copyDescription(room);
    });
  }

  window.SugarPressRoom = {render, bind};
})();
