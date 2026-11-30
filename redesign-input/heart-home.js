(() => {
  'use strict';

  const images = '/assets/heart-campaigns/';
  const thumbnails = '/assets/home-thumbnails/';
  const journals = [
    {slug: 'half-cut', name: 'Half Cut', first: 1, second: 2, copy: 'One cake across two trays. Who got the bigger slice?', action: 'Split the cake', firstAlt: 'A cake balanced across two silver trays, with a different topping on each side.', secondAlt: 'The Button worn on a dark lapel displays the two shares of the cake.'},
    {slug: 'paper-score', name: 'Paper Score', first: 3, second: 1, copy: 'A melody punched into a strip of paper.', action: 'Play the score', firstAlt: 'A hand-crank music box in warm window light with a paper score winding through it.', secondAlt: 'The punched strip of cream paper curls up against the red wall.'}
  ];
  const issue = '/assets/beetle-issue/';
  const beetleStudies = [
    {
      image: 'study-bamboo', width: 1000, name: 'Bamboo',
      alt: 'A silver beetle rests on the back of the Button beside a green bamboo joint.',
      note: 'A line of light runs from the bamboo to the Button’s rim.'
    },
    {
      image: 'study-halftone', width: 1086, name: 'Halftone',
      alt: 'The Button and a silver beetle lie on a cream and pine-green halftone print.',
      note: 'Pine-green ink breaks into dots.'
    },
    {
      image: 'study-silver-macro', width: 1086, name: 'Silver, close up',
      alt: 'A silver beetle rests below the brushed-metal Button while a leaf casts a long shadow across the green surface.',
      note: 'Brushed metal beside a polished wing.'
    },
    {
      image: 'study-cutout', width: 948, name: 'Cut paper',
      alt: 'A beetle perches on the Button at the edge of a beetle-shaped cutout in ivory paper.',
      note: 'A second beetle appears in the cut edge.'
    }
  ];
  const firstWardrobe = [
    { id: 'P12', name: 'Textile Heart', image: 'textile-heart', style: 'Washed denim necklace', alt: 'A frayed denim heart on a doubled cream cord.', tone: 'denim' },
    { id: 'P17', name: 'Night Star', image: 'night-star', style: 'Beaded charm', alt: 'A long black star edged in red beads with a silver clasp.', tone: 'star' },
    { id: 'P08', name: 'Sea Ribbon', image: 'sea-ribbon', style: 'Gingham corsage', alt: 'Blue gingham and a pearly shell fan frame the round center.', tone: 'shell' }
  ];

  function wardrobePiece(piece) {
    return `<a class="fh-wardrobe-piece" href="#/product/${piece.id}">
      <figure class="fh-piece-photo fh-piece-${piece.tone}"><img src="/assets/edition-home/${piece.image}.webp" alt="${piece.alt}" width="490" height="640" loading="lazy" decoding="async"></figure>
      <div class="fh-piece-meta"><h3>${piece.name}</h3><span>${piece.style}</span></div></a>`;
  }

  function spread(story) {
    function photo(frame, alt, sizes) {
      const file = story.slug + '-' + frame + '.webp';
      return `<a href="#/campaigns/${story.slug}?frame=${frame}"><img src="${thumbnails}${file}"
        srcset="${thumbnails}${file} 500w, ${images}${file} 1086w" sizes="${sizes}"
        width="1086" height="1448" alt="${alt}" loading="lazy" decoding="async"></a>`;
    }
    return `<header class="fh-journal-head"><h2 id="fh-journal-title">${story.name}</h2></header>
      <figure class="fh-portrait">${photo(story.first, story.firstAlt, '(max-width:720px) 74vw, (min-width:1750px) 850px, 49vw')}</figure>
      <div class="fh-contact-sheet"><figure>${photo(story.second, story.secondAlt, '(max-width:720px) 35vw, (min-width:1750px) 420px, 24vw')}</figure>
      <div class="fh-journal-text"><p>${story.copy}</p><a class="fh-link" href="#/campaigns/${story.slug}">${story.action}</a></div></div>`;
  }

  function beetleEdition() {
    const plates = beetleStudies.map((study, index) => `<a class="fh-plate" href="${issue}${study.image}.webp" data-plate="${index}" aria-haspopup="dialog" aria-label="View ${study.name}">
      <figure><div class="fh-plate-art"><img src="${thumbnails}${study.image}.webp"
        srcset="${thumbnails}${study.image}.webp 480w, ${issue}${study.image}.webp ${study.width}w"
        sizes="(max-width:720px) calc(50vw - 26px), (min-width:1750px) 446px, 25vw" width="900" height="1200" alt="${study.alt}" loading="lazy" decoding="async"></div>
      <figcaption><span>${study.name}</span><span class="fh-plate-zoom" aria-hidden="true">+</span></figcaption></figure>
    </a>`).join('');

    return `<section class="fh-studies" aria-labelledby="fh-studies-title">
      <header class="fh-studies-head"><h2 id="fh-studies-title">The beetle <i>studies.</i></h2><a class="fh-link" href="#/print-room">Print Room</a></header>
      <div class="fh-studies-grid">${plates}</div>
      <div class="fh-print-sheet">
        <img src="${thumbnails}wing-screen.webp" width="78" height="78" alt="Yellow-green wing print" loading="lazy" decoding="async">
        <div class="fh-print-label"><h3>Wing study</h3></div>
        <div class="fh-print-actions">
          <a class="fh-print-edit" href="#/studio?print=wing">Edit in Screen Studio</a>
          <a class="fh-link" href="${issue}wing-study.png" download="Sugar-At-Wing-Study.png">Download print <span>PNG</span></a>
        </div>
      </div>
      <dialog class="fh-plate-dialog" aria-labelledby="fh-plate-title" aria-describedby="fh-plate-note">
        <div class="fh-plate-viewer">
          <div class="fh-light-table"><img data-plate-image alt=""></div>
          <div class="fh-plate-panel">
            <div class="fh-viewer-head"><span>The beetle studies</span><button type="button" data-close-dialog autofocus>Close</button></div>
            <div class="fh-plate-text" aria-live="polite" aria-atomic="true"><p class="fh-plate-count" data-plate-count></p><h3 id="fh-plate-title"></h3><p id="fh-plate-note"></p></div>
            <div class="fh-plate-nav" role="group" aria-label="Browse photographs"><button type="button" data-plate-step="-1">Previous</button><button type="button" data-plate-step="1">Next</button></div>
          </div>
        </div>
      </dialog>
    </section>`;
  }

  function initBeetleEdition(home) {
    const gallery = home.querySelector('.fh-studies-grid');
    const dialog = home.querySelector('.fh-plate-dialog');
    const photo = dialog.querySelector('[data-plate-image]');
    let current = 0;
    let opener;

    function display(index) {
      current = (index + beetleStudies.length) % beetleStudies.length;
      const study = beetleStudies[current];
      photo.alt = study.alt;
      photo.src = issue + study.image + '.webp';
      dialog.querySelector('[data-plate-count]').textContent = (current + 1) + ' / ' + beetleStudies.length;
      dialog.querySelector('#fh-plate-title').textContent = study.name;
      dialog.querySelector('#fh-plate-note').textContent = study.note;
    }

    gallery.addEventListener('click', event => {
      const link = event.target.closest('[data-plate]');
      if (!link || event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey || typeof dialog.showModal !== 'function') return;
      event.preventDefault();
      opener = link;
      display(Number(link.dataset.plate));
      dialog.showModal();
    });
    dialog.addEventListener('click', event => {
      const step = event.target.closest('[data-plate-step]');
      if (step) display(current + Number(step.dataset.plateStep));
    });
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      display(current + (event.key === 'ArrowRight' ? 1 : -1));
    });
    const lightTable = dialog.querySelector('.fh-light-table');
    let swipeStart = null;
    lightTable.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.pointerType === 'mouse') {
        swipeStart = null;
        return;
      }
      swipeStart = {id: event.pointerId, x: event.clientX, y: event.clientY};
    });
    lightTable.addEventListener('pointercancel', () => { swipeStart = null; });
    lightTable.addEventListener('pointerup', event => {
      const start = swipeStart;
      swipeStart = null;
      if (!start || start.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) >= 44 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        display(current + (dx < 0 ? 1 : -1));
      }
    });
    dialog.addEventListener('close', () => {
      swipeStart = null;
      if (opener?.isConnected) opener.focus({preventScroll: true});
    });
  }

  function render() {
    return `<article class="fh">
      ${document.getElementById('home-cover').innerHTML}
      ${beetleEdition()}
      <section class="fh-wardrobe" aria-labelledby="fh-wardrobe-title">
        <header><div><h2 id="fh-wardrobe-title">The first wardrobe</h2><p>One Button fits all three Shells.</p></div><a class="fh-link" href="#/collections">All collections</a></header>
        <div class="fh-wardrobe-grid">${firstWardrobe.map(wardrobePiece).join('')}</div>
      </section>
      <section class="fh-corsage" aria-labelledby="fh-corsage-title">
        <a class="fh-corsage-photo" href="/digital-corsage/" aria-label="Explore the Digital Corsage collection">
          <img src="/assets/heart-campaigns/cocoa-lapel-1536.webp"
            srcset="/assets/heart-campaigns/cocoa-lapel-720.webp 720w, /assets/heart-campaigns/cocoa-lapel-960.webp 960w, /assets/heart-campaigns/cocoa-lapel-1536.webp 1536w"
            sizes="(max-width:650px) 100vw, (min-width:2080px) 1184px, 57vw" width="1536" height="960"
            loading="lazy" decoding="async" alt="A cocoa and blush ribbon corsage pinned to a wool lapel, with a tiny pixel heart glowing on its round screen.">
        </a>
        <div class="fh-corsage-copy">
          <h2 id="fh-corsage-title">Digital <i>Corsage</i></h2>
          <p>Hand-sewn ribbons around your Button, with a name of your choice on screen.</p>
          <a class="fh-corsage-link" href="/digital-corsage/#customize">Personalize a corsage</a>
        </div>
      </section>
      <section class="fh-journal" aria-labelledby="fh-journal-title">
        <div class="fh-journal-bar"><p class="fh-caption">Studio photo stories</p><div class="fh-choices" role="group" aria-label="Choose a studio photo story">${journals.map((s,i)=>`<button type="button" data-story="${i}" aria-controls="fh-story-spread" aria-pressed="${i===0}">${s.name}</button>`).join('')}</div><a class="fh-link fh-archive-link" href="#/campaigns">All photo stories</a></div>
        <div class="fh-journal-content" id="fh-story-spread" data-journal-spread>${spread(journals[0])}</div><span class="sr-only" role="status" data-story-status></span>
      </section>
      <section class="fh-darkroom" aria-labelledby="fh-darkroom-title"><div class="fh-darkroom-text"><p class="fh-caption">Photo Darkroom</p><h2 id="fh-darkroom-title">A roll of<br><i>your own.</i></h2><p>Crop your photos for the Button and save a strip.</p><a class="fh-dark-action" href="#/darkroom?roll=plus-one">Make a photo strip</a></div>
      <a class="fh-proof" href="#/darkroom?roll=plus-one" aria-label="Edit the three Plus One frames in Photo Darkroom"><div class="fh-proof-frames">${[1,2,4].map(frame=>`<span><img src="${thumbnails}plus-one-${frame}.webp" srcset="${thumbnails}plus-one-${frame}.webp 360w, ${images}plus-one-${frame}.webp 1000w" sizes="(max-width:720px) 26vw, (min-width:1750px) 294px, 18vw" alt="" width="1000" height="1333" decoding="async" loading="lazy"></span>`).join('')}</div><span class="fh-proof-caption">Plus One <span>/</span> Contact print</span></a></section>
      <aside class="fh-notes"><div><p class="fh-caption">From the studio</p><p class="fh-pull">A teammate’s aunt hand-sewed our first corsages.</p></div><div><p>Sew a Shell, draw a screen face or share a Sugar Bit.</p><div class="fh-note-links"><a class="fh-link" href="#/community">Explore the community</a><a class="fh-link" href="#/wish">Make a wish</a></div></div></aside>
    </article>`;
  }

  function init(main) {
    const home = main.querySelector('.fh');
    if (!home) return;
    initBeetleEdition(home);
    home.querySelector('.fh-choices').addEventListener('click', event => {
      const tab = event.target.closest('button[data-story]');
      if (!tab || tab.getAttribute('aria-pressed') === 'true') return;
      const story = journals[Number(tab.dataset.story)];
      home.querySelector('[data-journal-spread]').innerHTML = spread(story);
      for (const item of home.querySelectorAll('[data-story]')) item.setAttribute('aria-pressed', String(item === tab));
      home.querySelector('[data-story-status]').textContent = story.name + ' photographs selected.';
    });
  }
  window.HeartHome = {render, init};
})();
