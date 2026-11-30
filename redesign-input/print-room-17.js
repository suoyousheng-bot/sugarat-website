(() => {
  'use strict';

  // Points refer to the original 810 × 630 proofs. Each window is four units wide by three tall.
  const sheets = [
    {
      id: 'indigo', name: 'Indigo imprint', source: 'Sugarbit Imprint, inside spread',
      alt: 'The original Sugarbit imprint. Black lettering fills the left page. A white stag beetle balances on a pale circle against indigo on the right.',
      introduction: 'The left page names the things the Button can do. On the right, a pale beetle rests on a nearly empty circle.',
      link: ['Open the Sugar Bit collection', '#/play'],
      details: [
        {label: 'Wing', title: 'Light through a wing.', window: [425, 113, 295],
          alt: 'Enlargement of a white beetle, its layered translucent wings and the fine blue veins inside them.',
          copy: 'Look between the wings. Blue shows through the fine veins, while the body stays almost white. The beetle’s feet meet the rim of the Button.',
          link: ['See the Button', '#/button']},
        {label: 'Imprint', title: 'The quietest mark.', window: [510, 347, 250],
          alt: 'Enlargement of the pale round screen showing the small tone-on-tone Sugarbit wordmark and the texture of the paper.',
          copy: 'The Sugarbit name sits low-contrast on the pale screen. At this scale you can see paper texture right through the letters.',
          link: ['Make a Sugar Bit', '#/play/create']},
        {label: 'Lettering', title: 'Eight soft letters.', window: [22, 18, 365],
          alt: 'Enlargement of the original black Sugarbit lettering with rounded strokes and circular counters.',
          copy: 'Turn to the facing page and the same word becomes the biggest thing on it. The rounds of the g and b carry the shape of the screen into the type.',
          link: ['Explore Sugar Bits', '#/play']}
      ]
    },
    {
      id: 'silver', name: 'Moon Silver', source: 'The Button, outside spread',
      alt: 'The outside of the original Button leaflet. Five cover designs and three ways to wear the Button sit opposite a full-page image of its silver back.',
      introduction: 'The cover gives the whole right page to the back of the Button. Across the fold are the ways to wear it.',
      link: ['Open the Button study', '#/button'],
      details: [
        {label: 'Beetle', title: 'The other beetle.', window: [590, 112, 210],
          alt: 'The metallic beetle catches highlights on its back as its legs curl around the rim of the silver Button.',
          copy: 'On the silver cover, the beetle has weight. Its legs hook around the rim. Light runs along its back and catches the brushed metal below.',
          link: ['Study the hardware', '#/button']},
        {label: 'Inscription', title: 'Along the edge.', window: [495, 361, 234],
          alt: 'The words Design, Craft, Code and sugarat.ai follow the curve of the silver Button’s back.',
          copy: 'Design, Craft, Code. The words follow the curve of the backplate, where the person holding the Button can read them.',
          link: ['Read the brand story', '#/about']},
        {label: 'Covers', title: 'A wardrobe in print.', window: [85, 303, 213],
          alt: 'A close-up of the original cover lineup shows Sea Ribbon, Denim Heart and Bone Bonbon.',
          copy: 'A satin bow, a denim heart and Bone Bonbon, all in a row. Each Shell gives the same round face a different silhouette.',
          link: ['Open the Craft Archive', '#/craft']}
      ]
    },
    {
      id: 'play', name: 'Pocket Objects', source: 'Touch & Play, inside spread',
      alt: 'The original Touch & Play leaflet. A candy-wrapped Sugarbit appears above four circular game pictures on paper washed with blue.',
      introduction: 'The printed menu puts four little worlds side by side. Each gets a round window and a single thing to do.',
      link: ['Play the collection', '#/play'],
      details: [
        {label: 'Night market', title: 'A crowd in a circle.', window: [211, 339, 176],
          alt: 'The printed Lost & Zoom illustration, with tightly packed market stalls and tiny figures inside a circle.',
          copy: 'Lost & Zoom packs a night market into a circle. On paper it is a tiny, crowded picture. Open it on screen and you can search the stalls for a friend.',
          link: ['Play Lost & Zoom', '#/play/zoom']},
        {label: 'Battery', title: 'Low battery, worn out.', window: [594, 339, 173],
          alt: 'A blue character slumps in a green chair against turquoise inside the printed Last Bar game circle.',
          copy: 'The character in Last Bar slouches into a green folding chair. Choose a level in the game and let that posture tell the room how much energy you have left.',
          link: ['Play Last Bar', '#/play/bar']},
        {label: 'Wrapper', title: 'One wrapped Sugarbit.', window: [421, 118, 184],
          alt: 'The original Sugarbit candy wrapper, with transparent twisted ends and the name printed on its pale center.',
          copy: 'The name sits on a twist of paper in the middle of the screen. On the original foldout this little sweet marked the way into Sugarbit Studio.',
          link: ['Make a Sugar Bit', '#/play/create']}
      ]
    }
  ];

  const art = id => `/assets/print-room-17/${id}.webp`;
  const drawLink = ([label, href]) => `<a class="pr17-link" href="${href}">${label}</a>`;

  function detailView(sheet, selection) {
    const detail = sheet.details[selection];
    if (!detail) {
      return `<figure class="pr17-window pr17-whole"><img src="${art(sheet.id)}" alt="${sheet.alt}" width="2187" height="1701"></figure>`;
    }
    const [x, y, width] = detail.window;
    const geometry = `width:${810 / width * 100}%;left:${-x / width * 100}%;top:${-y / (width * .75) * 100}%`;
    return `<figure class="pr17-window"><img style="${geometry}" src="${art(sheet.id)}" width="2187" height="1701" alt="${detail.alt}"></figure>`;
  }

  function overview(sheet, selection) {
    const current = sheet.details[selection];
    let box = '';
    if (current) {
      const [x, y, width] = current.window;
      box = `<span class="pr17-locator" style="left:${x / 810 * 100}%;top:${y / 630 * 100}%;width:${width / 810 * 100}%;height:${width * .75 / 630 * 100}%"></span>`;
    }
    return `<div class="pr17-map" aria-hidden="true"><img src="${art(sheet.id)}" alt="" width="2187" height="1701">${box}</div>`;
  }

  function plate(sheet, selection) {
    const detail = sheet.details[selection];
    return `<div class="pr17-desk">
      <div class="pr17-proof"><div data-pr17-art>${detailView(sheet, selection)}</div>
        <div class="pr17-source"><span>Original artwork</span><span>${sheet.source}</span></div></div>
      <section class="pr17-annotation" aria-label="Print detail">
        <div class="pr17-overview" data-pr17-overview>${overview(sheet, selection)}</div>
        <div class="pr17-note"><h2 data-pr17-heading>${detail ? detail.title : sheet.name + '.'}</h2>
          <p data-pr17-copy>${detail ? detail.copy : sheet.introduction}</p><span data-pr17-link>${drawLink(detail ? detail.link : sheet.link)}</span></div>
        <fieldset class="pr17-select"><legend>Inspect the sheet</legend><div>
          ${[...sheet.details.map(part => part.label), 'Whole sheet'].map((label,index) => {
            const value = index === sheet.details.length ? -1 : index;
            return `<button type="button" data-pr17-detail="${value}" aria-pressed="${value === selection}">${label}</button>`;
          }).join('')}
        </div></fieldset>
      </section></div>`;
  }

  function render() {
    return `<article class="pr17" data-pr17-room>
      <header class="pr17-heading"><div><a href="#/about">About Sugar At</a><h1>The print room.</h1></div>
        <p>The original Button foldouts, opened flat. Pick a sheet and look closer at the drawings, the silver and the ink.</p></header>
      <nav class="pr17-sheets" aria-label="Choose a print sheet">${sheets.map((sheet, index) => `<button type="button" data-pr17-sheet="${index}" aria-pressed="${index === 0}">${sheet.name}</button>`).join('')}</nav>
      <div data-pr17-bench>${plate(sheets[0], 0)}</div><p class="sr-only" aria-live="polite" data-pr17-status></p>
    </article>`;
  }

  function bind(main = document) {
    const room = main.querySelector('[data-pr17-room]');
    if (!room || room.dataset.pr17Bound) return;
    room.dataset.pr17Bound = 'true';
    let sheetIndex = 0;
    const bench = room.querySelector('[data-pr17-bench]');
    const status = room.querySelector('[data-pr17-status]');
    room.addEventListener('click', event => {
      const sheetButton = event.target.closest('[data-pr17-sheet]');
      if (sheetButton && sheetButton.getAttribute('aria-pressed') !== 'true') {
        sheetIndex = Number(sheetButton.dataset.pr17Sheet);
        const sheet = sheets[sheetIndex];
        room.querySelectorAll('[data-pr17-sheet]').forEach(button => button.setAttribute('aria-pressed', String(button === sheetButton)));
        bench.innerHTML = plate(sheet, 0);
        status.textContent = `${sheet.name}. ${sheet.details[0].title}`;
        return;
      }
      const pick = event.target.closest('[data-pr17-detail]');
      if (!pick || pick.getAttribute('aria-pressed') === 'true') return;
      const sheet = sheets[sheetIndex];
      const index = Number(pick.dataset.pr17Detail);
      const detail = sheet.details[index];
      bench.querySelectorAll('[data-pr17-detail]').forEach(button => button.setAttribute('aria-pressed', String(button === pick)));
      bench.querySelector('[data-pr17-art]').innerHTML = detailView(sheet, index);
      bench.querySelector('[data-pr17-overview]').innerHTML = overview(sheet, index);
      bench.querySelector('[data-pr17-heading]').textContent = detail ? detail.title : sheet.name + '.';
      bench.querySelector('[data-pr17-copy]').textContent = detail ? detail.copy : sheet.introduction;
      bench.querySelector('[data-pr17-link]').innerHTML = drawLink(detail ? detail.link : sheet.link);
      status.textContent = detail ? detail.title : `${sheet.name}. Whole sheet.`;
    });
  }
  window.SugarPrintRoom = {render, bind};
})();
