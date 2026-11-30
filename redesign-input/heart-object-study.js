(() => {
  'use strict';

  const imageRoot = '/assets/edition-stories/';
  const views = [
    {
      label: 'Assembly',
      image: 'glass.webp',
      width: 1750, height: 897,
      alt: 'Exploded reference rendering showing a dark glass face, curved circuit board, inner ring and silver case.',
      caption: 'Glass, circuit board, inner ring and case in assembly order.'
    },
    {
      label: 'Display',
      image: 'record.webp',
      width: 1536, height: 1024,
      alt: 'Front view of the round display showing black vinyl grooves and a pale record label.',
      caption: 'A record face on the circular display, framed by the silver rim.'
    },
    {
      label: 'Fastening',
      image: 'glass-shell.webp',
      width: 1700, height: 1535,
      alt: 'A close view of the silver back, with the fastening bar and the recessed side control visible.',
      caption: 'The fastening bar on the back and the control along the edge.'
    }
  ];

  function render() {
    const initial = views[0];
    return `<section class="ho-study" aria-label="Inside the Heart" data-ho-study>
      <div class="ho-intro">
        <p class="ho-label">Hardware study</p>
        <h2>Inside the Heart.</h2>
        <p class="ho-description">The Heart is the electronic core you move between Shells. Explore the first-generation reference design, from the screen to the fastening.</p>
        <div class="ho-resources">
          <a href="${imageRoot}button-reference-guide.pdf">Read the technical guide <span>PDF</span></a>
          <a href="https://github.com/suoyousheng-bot/sugarat-hardware-kit">Explore the hardware kit <span>GitHub</span></a>
        </div>
      </div>
      <figure class="ho-plate">
        <div class="ho-toolbar" role="group" aria-label="Hardware views">
          ${views.map((view, index) => `<button type="button" data-ho-view="${index}" aria-pressed="${index === 0}">${view.label}</button>`).join('')}
        </div>
        <div class="ho-art" data-ho-art="0">
          <img src="${imageRoot}${initial.image}" width="${initial.width}" height="${initial.height}" alt="${initial.alt}" loading="lazy">
        </div>
        <figcaption aria-live="polite" aria-atomic="true"><span data-ho-caption>${initial.caption}</span><span class="ho-caption-credit">Reference rendering</span></figcaption>
      </figure>
    </section>`;
  }

  function init(main) {
    const study = main.querySelector('[data-ho-study]');
    if (!study || study.dataset.hoReady) return;
    study.dataset.hoReady = 'true';
    const toolbar = study.querySelector('.ho-toolbar');
    const art = study.querySelector('.ho-art');
    const image = art.querySelector('img');
    const caption = study.querySelector('[data-ho-caption]');
    toolbar.addEventListener('click', event => {
      const button = event.target.closest('button[data-ho-view]');
      if (!button || button.getAttribute('aria-pressed') === 'true') return;
      const index = Number(button.dataset.hoView);
      const view = views[index];
      if (!view) return;
      toolbar.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      image.alt = view.alt;
      image.width = view.width;
      image.height = view.height;
      image.src = imageRoot + view.image;
      art.dataset.hoArt = String(index);
      caption.textContent = view.caption;
    });
  }

  window.HeartObjectStudy = {render, init};
})();
