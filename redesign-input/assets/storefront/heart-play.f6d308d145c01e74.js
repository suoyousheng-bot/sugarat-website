(() => {
  'use strict';

  const art = '/assets/sugarbits/approved/';
  const archive = '/assets/cyanotype-arcade/';
  const works = [
    {id:'roof', archive:true, name:'Roof Run', family:'Games', color:'#ded1d6', ink:'#452d48', line:'One last film reel, high above the city.', guide:'Hold to charge your jump. Let go to carry the film reel to the next rooftop.'},
    {id:'guest', archive:true, name:'Guest List', family:'Games', color:'#d1dfdf', ink:'#22495b', line:'Six guests. One door policy.', guide:'Read tonight’s policy. Swipe right to admit a guest or left to turn them away. See who makes it into the group photograph.'},
    {id:'zoom', archive:true, name:'Lost & Zoom', family:'Games', color:'#ebcfb0', ink:'#473244', line:'Find a friend in the night market.', guide:'Read the clue, then drag to explore the market. Tap the magnifier to look closer and tap the person you find.'},
    {id:'who', archive:true, name:'Who Am I?', family:'Games', color:'#e8de82', ink:'#393c16', line:'A secret identity for the friend beside you.', guide:'Have a friend choose an identity and pass you the screen. Ask up to five yes-or-no questions, then guess.'},
    {id:'bar', archive:true, name:'Last Bar', family:'Rituals', color:'#c8e8d8', ink:'#16534b', line:'Wear your social battery.', guide:'Tap a bar or swipe to choose your energy level. Touch the character to wear that status.'},
    {id:'cherry', name:'Cherry Spin', family:'Music', color:'#f6dd98', ink:'#7b2633', line:'Two cherries. One tiny record shop.', guide:'Tap the left cherry for a kick and the right for a clap. Record four taps, then loop your own track.'},
    {id:'capsule', name:'Charm Capsule', family:'Games', color:'#d5cef3', ink:'#443068', line:'Turn the dial and build a charm chain.', guide:'Turn the dial, or tap it three times. Open your capsule and add the charm to your chain.'},
    {id:'pearl', name:'Pearl Oracle', family:'Rituals', color:'#d8e8e6', ink:'#17404a', line:'A little letter, hidden inside a pearl.', guide:'Think of a question. Open the shell, touch the pearl, then keep the letter you find inside.'},
    {id:'knock', name:'Knock Knock', family:'Games', color:'#b5c3ae', ink:'#20443b', line:'A rhythm game at the Midnight Hotel.', guide:'Check in, listen to the pattern, then tap the door to knock it back. Each room has a different rhythm.'},
    {id:'stars', name:'Star Stitch', family:'Games', color:'#ccd4e1', ink:'#293c5a', line:'Stitch a lightning patch onto denim.', guide:'Watch the moving needle. Tap when it crosses the marker and land three stitches to finish your patch.'},
    {id:'tarot', name:'Velvet Tarot', family:'Rituals', color:'#e3d3e9', ink:'#523451', line:'Nib keeps a secret under his tail.', guide:'Touch the deck to draw a card from Nib. Read his message, then keep the card or draw another.'},
    {id:'tea', name:'Tea Drop', family:'Games', color:'#c7e4cf', ink:'#24503b', line:'Catch a drop and watch it bloom.', guide:'Hold to build a tea drop. Let go when the ice crosses the cup to reveal your pattern.'}
  ];
  const releaseId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
  const api = '/api/play/releases';
  const communityCategories = {games:'Games', music:'Music', daily:'Everyday', business:'Work', learning:'Learning', time:'Time & focus', companion:'Companions', data:'Data & tools'};
  const publicCatalog = {revision:null, releases:new Map()};
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
  const nativeArt = new Set('activity agenda analog availability blocks breakout bubbles colors contact dashboard dice exam fishing focus garden habit lesson light listening math maze memo memory merge music notes pixel planner present project quiz racing reaction reading recorder review rhythm science snake space town vinyl weather words world stars face'.split(' '));
  function asRelease(record) {
    if (!record || typeof record.id !== 'string' || !releaseId.test(record.id) || typeof record.title !== 'string' || !record.title.trim()) throw Error('Invalid release');
    const key = nativeArt.has(record.coverKey) ? record.coverKey : 'focus';
    const cover = record.coverUrl ? api + '/' + record.id + '/cover' : '/playground/assets/screen-prints/' + key + '-0.webp';
    return {id:record.id, name:record.title, line:typeof record.summary === 'string' ? record.summary : '',
      family:communityCategories[record.category] || 'Community', image:cover, remote:true, color:'#d8e8e6', ink:'#173c42'};
  }

  async function readPublicJson(path,signal) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    signal.addEventListener('abort', abort, {once:true});
    const timeout = setTimeout(abort,15000);
    try {
      if (signal.aborted) throw Error('Navigation cancelled');
      const response = await fetch(path,{cache:'no-store',signal:controller.signal});
      if (!response.ok) throw Object.assign(Error('Release service unavailable'), {status:response.status});
      return await response.json();
    } finally { clearTimeout(timeout); signal.removeEventListener('abort',abort); }
  }
  async function fetchCatalog(signal) {
    // Publish the complete snapshot atomically. A moderation change between pages restarts the read.
    for (let attempt = 0; attempt < 2; attempt++) {
      const collected = new Map(), cursors = new Set();
      let cursor = '', revision;
      while (true) {
        const page = await readPublicJson(api + '?limit=100' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''),signal);
        if (!Number.isSafeInteger(page.revision) || !Array.isArray(page.entries)) throw Error('Invalid collection');
        if (signal.aborted) return false;
        if (revision === undefined && page.revision === publicCatalog.revision) return false;
        if (revision !== undefined && page.revision !== revision) break;
        revision = page.revision;
        for (const entry of page.entries) {
          const work = asRelease(entry);
          collected.set(work.id, work);
        }
        if (!page.nextCursor) {
          publicCatalog.releases = collected;
          publicCatalog.revision = revision;
          return true;
        }
        if (typeof page.nextCursor !== 'string' || cursors.has(page.nextCursor)) throw Error('Invalid collection cursor');
        cursor = page.nextCursor;
        cursors.add(cursor);
      }
    }
    throw Error('Collection changed during refresh');
  }

  // Each active route owns its fetch, timer and resume listeners. Pause when the tab is hidden.
  function watchPage(element, refresh, onError = () => {}, dispose = () => {}) {
    const life = new AbortController(), events = {signal:life.signal};
    let timer, active, suspended = false;
    function pause() {
      clearTimeout(timer);
      active?.abort();
    }
    function close() {
      if (!element.isConnected) { pause(); life.abort(); dispose(); }
    }
    async function check() {
      clearTimeout(timer);
      if (!element.isConnected) { close(); return; }
      if (active || suspended || document.hidden) return;
      const request = new AbortController();
      active = request;
      try { await refresh(request.signal); }
      catch { if (element.isConnected && !document.hidden && !suspended) onError(); }
      finally {
        active = null;
        if (element.isConnected && !document.hidden && !suspended) timer = setTimeout(check,10000);
      }
    }
    window.addEventListener('bineu:route', close, events);
    window.addEventListener('pagehide', () => { suspended = true; pause(); }, events);
    window.addEventListener('pageshow', () => { suspended = false; check(); }, events);
    window.addEventListener('online', check, events);
    window.addEventListener('focus', check, events);
    document.addEventListener('visibilitychange', () => document.hidden ? pause() : check(), events);
    check();
    return check;
  }

  const savedKey = 'sugarat-saved-bits-v1';
  let saved = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem(savedKey) || '[]');
    if (Array.isArray(stored)) saved = new Set(stored.filter(id => (works.some(work => work.id === id) || (typeof id === 'string' && releaseId.test(id)))));
  } catch {}
  const playerURL = work => work.archive
    ? archive + 'arcade/play.html?game=' + work.id + '&embed=1&start=1'
    : art + work.id + '/play.html?surface=button';
  const route = id => '#/play/' + id;
  const screenDescriptions = {
    cherry: 'Cherry Spin recording screen, showing the two cherry drum pads and a four-beat counter.',
    capsule: 'Charm Capsule machine screen, with a dial partway through its half-turn.',
    pearl: 'Pearl Oracle open-shell screen, with the pearl ready to touch.',
    knock: 'Knock Knock Room 03, waiting for the player to echo two knocks.',
    stars: 'Star Stitch reward screen, showing the completed lightning patch on denim.',
    tarot: 'Velvet Tarot showing The Star and the option to keep the card.',
    tea: 'Tea Drop pouring screen, with the drifting ice cube and hold control.'
  };
  function screenPreview(id, priority = 'lazy') {
    const work = get(id) || publicCatalog.releases.get(id);
    if (!work) return '';
    if (work.remote) return '<span class="hp-archive-face"><img src="' + escape(work.image) + '" alt="" loading="lazy" width="500" height="500"></span>';
    if (work.archive) {
      return '<span class="hp-archive-face"><img src="' + archive + id + '-face.webp" alt="' + work.name + ' original round-screen artwork" loading="' + (priority === 'eager' ? 'eager' : 'lazy') + '" width="500" height="500"></span>';
    }
    return '<span class="hp-original-face" role="img" aria-label="' + screenDescriptions[id] + '">' +
      '<iframe aria-hidden="true" tabindex="-1" inert loading="' + (priority === 'eager' ? 'eager' : 'lazy') + '" title="' + screenDescriptions[id] + '" src="/assets/v14-play/' + id + '.html"></iframe></span>';
  }
  const get = id => works.find(work => work.id === id);
  const savedWorks = () => [...works,...publicCatalog.releases.values()].filter(work => saved.has(work.id)).map(({id,name}) => ({id,name}));
  const nav = current => '<nav class="hp-subnav" aria-label="Play">' +
    [['play','Touch &amp; Play','#/play'],['create','Create your own','#/play/create'],['darkroom','Photo Darkroom','#/darkroom'],['source','Open source','#/community/source']].map(([key,name,href]) =>
      '<a href="' + href + '"' + (key === current ? ' aria-current="page"' : '') + '>' + name + '</a>').join('') + '</nav>';
  const feature = get('cherry');
  const coverURL = work => work.remote ? work.image : work.archive ? archive + 'arcade/art/' + work.id + '.webp' : art + work.id + '/cover.webp';
  const cover = (work, loading = 'lazy') =>
    `<img src="${coverURL(work)}" alt="" loading="${loading}" decoding="async" width="660" height="660">`;
  let openingFromCollection = '';
  const downloadButton = work => `<button class="hp-inline" type="button" data-hp-download="${work.id}">Download browser ZIP</button>`;

  const chartOrder = [feature, ...works.filter(work => work !== feature)];
  const shelves = ['Games','Music','Rituals'];
  // The rhythm game can be found in both filters. Each title has one home on
  // the unfiltered shelves so visitors see a different cover in every slot.
  const homeShelf = work => work.id === 'knock' ? 'Music' : work.family;
  const inFamily = (work, family) => work.family === family || homeShelf(work) === family;

  function rankWorks(counts) {
    const entries = chartOrder.map(work => ({work, count:counts?.get(work.id) ?? 0, rank:0}));
    entries.sort((a,b) => b.count - a.count);
    for (let i=0; i<entries.length && entries[i].count > 0; i++) {
      entries[i].rank = i && entries[i-1].count === entries[i].count ? entries[i-1].rank : i+1;
    }
    return entries;
  }
  function previewStage(work) {
    return `<div class="hp-instrument" data-hp-instrument>
      <div class="hp-display">
        <div class="hp-ring" data-hp-stage>
          <button type="button" class="hp-face-trigger" data-hp-start aria-label="Play ${work.name}">${cover(work, 'eager')}</button>
        </div>
      </div>
      <div class="hp-selection-copy">
        <p class="hp-folio">${work.family}<span aria-hidden="true"> / </span><span data-hp-standing></span></p>
        <h2>${work.name}</h2><p>${work.line}</p>
        <div class="hp-rack-actions"><button type="button" class="hp-start" data-hp-start>Play now <span class="hp-play-glyph" aria-hidden="true"></span></button>
        <a class="hp-inline" href="${route(work.id)}">Full player</a></div>
        <p class="hp-inline-guide" data-hp-hint hidden>${work.guide}</p>
        <div class="hp-player-tools" data-hp-player-tools></div>
        <div class="hp-download-action">${downloadButton(work)}<span role="status" data-download-status></span></div>
      </div>
    </div>`;
  }
  function collection() {
    return `<article class="hp hp-collection">${nav('play')}
      <header class="hp-dye-hero">
        <picture>
          <source media="(max-width: 760px)" srcset="/assets/foldout/original-letter.webp">
          <img src="/assets/foldout/letter-wide.webp" alt="The original Sugar Bit print: a pale beetle balances a candy-wrapped Sugar Bit inside a silver ring on indigo tie-dye." width="1426" height="800" fetchpriority="high">
        </picture>
        <div class="hp-dye-copy">
          <img class="hp-dye-mark" src="/assets/heart-home/sugarbit.svg" alt="Sugar Bit" width="140" height="34">
          <h1>Touch &amp; play.</h1>
          <p>Games, music and tiny companions for your Button.</p>
          <div class="hp-dye-actions"><button class="hp-start" type="button" data-hp-feature>Explore the chart</button><button class="hp-inline" type="button" data-hp-browse>Browse Sugar Bits</button><a href="#/play?section=wolf" class="hp-inline" data-hp-meet>Meet Black Wolf</a></div>
        </div>
      </header>
      <section class="hp-chart-section" aria-labelledby="hp-chart-title">
        <div class="hp-record-room hp-wrap">
          <div class="hp-bench" data-hp-bench>${previewStage(feature)}</div>
          <div class="hp-chart">
            <div class="hp-chart-head"><h2 id="hp-chart-title" tabindex="-1">Download chart</h2><span>All time</span></div>
            <div class="hp-chart-subhead"><span>Sugar Bit</span><span>Downloads</span></div>
            <div class="hp-chart-body" data-hp-chart></div>
            <div class="hp-chart-foot"><p class="hp-chart-note" role="status" data-hp-chart-note>Loading download counts…</p><button class="hp-chart-more" type="button" data-hp-all-ranks aria-expanded="false">Show all 12</button></div>
          </div>
        </div>
      </section>
      <section class="hp-wolf" aria-labelledby="hp-wolf-title" data-wolf-exhibit>
        <div class="hp-wrap hp-wolf-spread">
          <div class="hp-wolf-copy">
            <h2 id="hp-wolf-title" tabindex="-1">Black Wolf</h2>
            <p>Tap for a nibble. Hold for the sofa.</p>
            <div class="hp-wolf-controls" role="group" aria-label="Wolf reactions">
              <button type="button" data-wolf-reaction="tap">Nibble</button>
              <button type="button" data-wolf-reaction="hold">Lounge</button>
            </div>
          </div>
          <div class="hp-wolf-object" data-wolf-object>
            <button class="hp-wolf-poster" type="button" aria-label="Play with Black Wolf">
              <img src="/playground/wolf/poster.webp" width="880" height="880" loading="lazy" decoding="async" alt="Black Wolf inside a lime and cocoa Sugar At Button case">
            </button>
          </div>
        </div>
      </section>
      <section class="hp-index hp-wrap" aria-labelledby="hp-library-title">
        <div class="hp-index-heading"><h2 id="hp-library-title" tabindex="-1">The collection</h2><span class="sr-only" data-hp-results role="status"></span></div>
        <div class="hp-toolbar"><div class="hp-chips" role="group" aria-label="Filter Sugar Bits">${['All',...shelves,'Saved'].map((category,index) => `<button type="button" data-hp-filter="${category}" aria-pressed="${index===0}">${category}</button>`).join('')}</div>
          <label class="hp-search"><span class="sr-only">Search Sugar Bits</span><input type="search" placeholder="Search Sugar Bits" data-hp-search></label>
        </div>
        <div class="hb-gallery" data-bubble-gallery>
          <div class="hb-viewport" data-bubble-viewport role="group" aria-label="Sugar Bit covers">
            <div class="hb-board"></div>
          </div>
          <div class="hb-caption">
            <div class="hb-credit" aria-live="polite" aria-atomic="true"><h3 data-bubble-name>${feature.name}</h3><p data-bubble-line>${feature.line}</p></div>
            <div class="hb-zoom" role="group" aria-label="Collection zoom">
              <button type="button" data-bubble-zoom="-1" aria-label="Zoom out" title="Zoom out"><span aria-hidden="true">−</span></button>
              <output class="sr-only" data-bubble-percent aria-label="Zoom level">100%</output>
              <button type="button" data-bubble-zoom="1" aria-label="Zoom in" title="Zoom in"><span aria-hidden="true">+</span></button>
            </div>
          </div>
        </div>
        <div class="hp-empty" data-hp-empty hidden><p></p><button class="hp-inline" type="button" data-hp-clear>Show all Sugar Bits</button></div>
      </section>
      <div class="hp-maker-link hp-wrap"><div><h2>Make a Sugar Bit.</h2><p>Design a screen image or start a draft for a new play.</p></div><a href="#/play/create">Open the studio</a></div>
    </article>`;
  }

  function create() {
    const tools = [
      {name:'Pixel companion',src:'/playground/assets/community/pixel-companion.webp',body:'Name the pixel cat and write what happens when someone taps its screen.',href:'/playground/play-editor.html?study=pixel-pet'},
      {name:'Focus timer',src:'/playground/assets/screen-prints/focus-1.webp',body:'Describe a work session, a break and what the Button should show when time is up.',href:'/playground/play-editor.html?study=focus-timer'}
    ];
    return `<article class="hp hp-create">${nav('create')}
      <header class="hp-make-header"><div class="hp-make-copy"><span class="hp-kicker">Screen Studio</span>
        <h1>Create your <i>own.</i></h1><p>Make artwork for the round screen or submit your own firmware for review.</p><a class="hp-button hp-submit-link" href="/playground/play-editor.html">Submit a play</a>
      </div><figure class="hp-shibori"><a href="#/studio" class="hp-print-sheet"><img src="/assets/cyanotype-arcade/imprint-portrait.webp" width="1086" height="1448" alt="The studio’s original indigo print. A white beetle perches on the blank screen." fetchpriority="high"><span class="hp-sheet-link">Open <i>Screen Studio</i></span></a>
        <figcaption>From the Sugar At print archive.</figcaption></figure>
      </header>
      <section class="hp-creator-templates hp-wrap">
        <div class="hp-template-heading"><div><h2>Remix a template.</h2><p>Edit a cover, describe the controls and save your draft in this browser.</p></div>
        <a class="hp-inline" href="/playground/my-plays.html">My drafts</a></div>
        <div class="hp-creator-grid">${tools.map(tool => `<a class="hp-template" href="${tool.href}"><div class="hp-tool-art"><img src="${tool.src}" alt="" loading="lazy"></div>
          <div class="hp-template-title"><h3>${tool.name}</h3><span>Remix</span></div><p>${tool.body}</p></a>`).join('')}</div>
      </section></article>`;
  }
  function neighbors(id) {
    const titles = [...works,...publicCatalog.releases.values()];
    const index = titles.findIndex(title => title.id === id);
    if (index < 0) return '';
    const neighbor = (offset, direction) => {
      const item = titles[(index + titles.length + offset) % titles.length];
      return `<a href="${route(item.id)}" class="hp-neighbor">${cover(item)}<span><small>${direction} Sugar Bit</small><strong>${escape(item.name)}</strong></span></a>`;
    };
    return neighbor(-1,'Previous') + neighbor(1,'Next');
  }
  function detail(work) {
    return `<article class="hp hp-title-page" style="--hp-tint:${work.color};--hp-ink:${work.ink}">
      ${nav('play')}
      <section class="hp-sleeve" aria-labelledby="hp-work-title">
        <header class="hp-title-block">
          <a class="hp-inline" href="#/play" data-hp-return>All Sugar Bits</a>
          <p class="hp-imprint">${work.family} <span aria-hidden="true">/</span> Sugar At Studio</p>
          <h1 id="hp-work-title">${work.name}</h1><p class="hp-deck">${work.line}</p>
        </header>
        <div class="hp-sleeve-art">
          <img class="hp-sleeve-print" src="${coverURL(work)}" alt="" decoding="async">
          <div class="hp-player-assembly">
            <div class="hp-ring" data-hp-detail-stage>${screenPreview(work.id, 'eager')}</div>
            <button type="button" class="hp-lift-button" data-hp-detail-toggle>Play now</button>
          </div>
          <div class="hp-player-tools" data-hp-player-tools></div>
        </div>
        <div class="hp-liner">
          <h2>How to play</h2><p class="hp-guide">${work.guide}</p>
          <div class="hp-liner-tools">
            <button type="button" data-hp-save="${work.id}" class="hp-button" aria-pressed="${saved.has(work.id)}">${saved.has(work.id) ? 'Saved on this browser' : 'Save Sugar Bit'}</button>
            <div class="hp-download-action">${downloadButton(work)}<span data-download-status role="status"></span></div>
          </div>
          <div class="hp-share-tools">
            <button type="button" class="hp-inline" data-hp-share>Copy link</button>
            <button type="button" class="hp-inline" data-hp-qr aria-controls="hp-work-qr" aria-expanded="false">Show QR code</button>
          </div>
          <div class="hp-qr" id="hp-work-qr" data-hp-qr-panel hidden>
            <canvas role="img" aria-label="QR code to open ${work.name} on your phone"></canvas><span>Scan to play on your phone.</span>
          </div>
          <div class="hp-status" role="status" data-hp-status></div>
          ${work.id === 'stars' ? '<p><a class="hp-inline" href="#/community/cocoa-blush">Pair Star Stitch with the Cocoa &amp; Blush corsage</a></p>' : ''}
        </div>
      </section>
      <nav class="hp-neighbors" aria-label="Continue playing">${neighbors(work.id)}</nav>
    </article>`;
  }
  function remotePage(id) {
    return `<article class="hp hp-title-page hp-release-page" data-release-id="${id}" style="--hp-tint:#d8e8e6;--hp-ink:#173c42">
      ${nav('play')}<div data-release-body><div class="hp-release-notice"><a class="hp-inline" data-hp-return href="#/play">All Sugar Bits</a>
      <h1 role="status">Loading Sugar Bit…</h1></div></div><nav class="hp-neighbors" aria-label="Continue playing"></nav></article>`;
  }
  function releaseBody(work, data) {
    const ext = String(data.firmwareName || '').split('.').pop().toUpperCase();
    const device = {round:'Round Button',desk:'Desk display'}[data.device] || data.device;
    const license = {personal:'Personal use',mit:'MIT',apache:'Apache 2.0'}[data.license] || data.license;
    const spec = [['Device',device],['Board',data.revision],['Version',data.version],['License',license]]
      .filter(([,v]) => v).map(([k,v]) => `<div><dt>${k}</dt><dd>${escape(v)}</dd></div>`).join('');
    const notes = [['About',data.content],['Requirements',data.requirements],['Tested on',data.testing],['Release notes',data.releaseNotes]]
      .filter(([,v]) => typeof v === 'string' && v.trim() && v.trim() !== work.line)
      .map(([k,v]) => `<h2>${k}</h2><p class="hp-guide">${escape(v)}</p>`).join('');
    return `<section class="hp-sleeve" aria-labelledby="hp-work-title">
      <header class="hp-title-block"><a class="hp-inline" href="#/play" data-hp-return>All Sugar Bits</a>
        <p class="hp-imprint">${escape(work.family)} <span aria-hidden="true">/</span> Community</p>
        <h1 id="hp-work-title">${escape(work.name)}</h1><p class="hp-deck">${escape(work.line)}</p></header>
      <div class="hp-sleeve-art"><img class="hp-sleeve-print" src="${escape(work.image)}" alt="">
        <div class="hp-player-assembly"><div class="hp-ring"><img class="hp-release-cover" src="${escape(work.image)}" alt="Release cover"></div></div></div>
      <div class="hp-liner">${spec ? '<dl class="hp-release-spec">' + spec + '</dl>' : ''}${notes}
        <div class="hp-liner-tools"><button type="button" class="hp-button" data-hp-save="${work.id}" aria-pressed="${saved.has(work.id)}">${saved.has(work.id) ? 'Saved on this browser' : 'Save Sugar Bit'}</button>
          <div class="hp-download-action"><button class="hp-inline" type="button" data-release-download>Download firmware${['BIN','UF2','ZIP'].includes(ext) ? ' (' + ext + ')' : ''}</button>
          <span data-download-status role="status"></span></div>
        </div><div class="hp-share-tools"><button type="button" class="hp-inline" data-hp-share>Copy link</button>
          <button type="button" class="hp-inline" data-hp-qr aria-controls="hp-work-qr" aria-expanded="false">Show QR code</button></div>
        <div class="hp-qr" id="hp-work-qr" data-hp-qr-panel hidden><canvas role="img" aria-label="Share this Sugar Bit"></canvas></div>
        <div class="hp-status" role="status" data-hp-status></div></div></section>`;
  }
  function initRelease(main) {
    const id = main.dataset.releaseId;
    const body = main.querySelector('[data-release-body]');
    const links = main.querySelector('.hp-neighbors');
    let signature = '', neighborHTML = '';
    function notice(title, retry, kind) {
      if (signature === kind) return;
      body.innerHTML = `<div class="hp-release-notice"><a class="hp-inline" href="#/play" data-hp-return>All Sugar Bits</a><h1 role="status">${title}</h1>
        ${retry ? '<button type="button" class="hp-inline" data-release-retry>Try again</button>' : ''}</div>`;
      document.title = title + ' — Sugar At';
      signature = kind; links.replaceChildren(); neighborHTML = '';
    }
    function updateNeighbors() {
      if (!signature.startsWith('{')) return;
      const html = neighbors(id);
      if (html !== neighborHTML) { neighborHTML = html; links.innerHTML = html; }
    }
    async function read(signal) {
      let entry;
      try { ({entry} = await readPublicJson(api + '/' + id,signal)); }
      catch (error) {
        if (main.isConnected && !signal.aborted && error.status === 404) { notice('Sugar Bit unavailable',false,'missing'); return; }
        throw error;
      }
      if (!main.isConnected || signal.aborted) return;
      if (entry?.id !== id) throw Error('Unexpected release');
      const work = asRelease(entry);
      const next = JSON.stringify(entry);
      if (signature !== next) {
        signature = next;
        body.innerHTML = releaseBody(work,entry);
        document.title = work.name + ' — Sugar At';
        initDetailControls(body);
        const download = body.querySelector('[data-release-download]');
        download.addEventListener('click', () => downloadRelease(id,entry.firmwareName,download));
      }
      updateNeighbors();
    }
    initReturn(main,id);
    const refresh = watchPage(main, async signal => {
      const [,detail] = await Promise.allSettled([
        fetchCatalog(signal).then(() => { if (main.isConnected && !signal.aborted) updateNeighbors(); }),
        read(signal)
      ]);
      if (detail.status === 'rejected') throw detail.reason;
    }, () => { if (!signature || signature === 'network') notice('Could not load this Sugar Bit',true,'network'); });
    main.addEventListener('click', ev => { if (ev.target.closest('[data-release-retry]')) refresh(); });
  }
  async function downloadRelease(id,filename,button) {
    const status = button.parentElement.querySelector('[data-download-status]');
    if (button.disabled) return;
    button.disabled = true; status.textContent = 'Preparing download…';
    try {
      const response = await fetch(api + '/' + id + '/firmware',{cache:'no-store',signal:AbortSignal.timeout(60000)});
      if (!response.ok || !['application/octet-stream','application/zip','application/x-zip-compressed'].includes(response.headers.get('content-type')?.split(';')[0])) throw Error();
      const blob = await response.blob();
      if (!blob.size) throw Error();
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url),60000);
      status.textContent = 'Download ready.';
    } catch { status.textContent = 'Firmware unavailable. Please try again.'; }
    finally { button.disabled = false; }
  }
  function render(page,id) {
    if(id === 'create') return create();
    if(!id) return collection();
    if (releaseId.test(id)) return remotePage(id.toLowerCase());
    const work = get(id);
    return work ? detail(work) : '<article class="hp hp-wrap hp-shelf-head"><h1>Sugar Bit not found</h1><a class="hp-inline" href="#/play">Return to Play</a></article>';
  }
  function keepCherryPromptReadable(frame) {
    const screen = frame.contentDocument;
    if (!screen) return;
    if (screen.querySelector('link[href="/assets/v14-play/cherry-label.css"]')) return;
    const style = screen.createElement('link');
    style.rel = 'stylesheet';
    style.href = '/assets/v14-play/cherry-label.css';
    screen.head.append(style);
  }
  function initCollection(main) {
    const wolf = main.querySelector('[data-wolf-exhibit]');
    import('/playground/wolf/exhibit.js').then(({mountExhibit}) => {
      if (wolf.isConnected) mountExhibit(wolf);
    });
    main.querySelector('[data-hp-meet]').addEventListener('click', event => {
      if (location.hash !== '#/play?section=wolf') return;
      event.preventDefault();
      const title = main.querySelector('#hp-wolf-title');
      title.focus({preventScroll: true});
      title.scrollIntoView({block: 'start'});
    });
    const search = main.querySelector('[data-hp-search]');
    const filters = main.querySelector('.hp-chips');
    const bench = main.querySelector('[data-hp-bench]');
    const chart = main.querySelector('[data-hp-chart]');
    const note = main.querySelector('[data-hp-chart-note]');
    const more = main.querySelector('[data-hp-all-ranks]');
    const gallery = window.SugarBubbles.mount(main.querySelector('[data-bubble-gallery]'));
    const empty = main.querySelector('[data-hp-empty]');
    const restored = history.state?.playCollection;
    let selected = get(restored?.selected) || feature;
    let category = ['All', ...shelves, ...Object.values(communityCategories), 'Saved'].includes(restored?.category) ? restored.category : 'All';
    search.value = restored?.query || '';
    let counts = null, entries = rankWorks(null);
    let userSelected = !!restored?.userSelected, expanded = !!restored?.expanded, latestRequest = 0;
    function remember() {
      history.replaceState({...history.state, playCollection:{category, query:search.value, selected:selected.id, expanded, userSelected, field:gallery.state()}}, '');
    }
    main.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      remember();
      const id = link.hash.startsWith('#/play/') ? link.hash.slice(7) : '';
      openingFromCollection = (get(id) || publicCatalog.releases.has(id)) ? id : '';
    });

    function updateStanding() {
      const {rank} = entries.find(entry => entry.work === selected);
      bench.querySelector('[data-hp-standing]').textContent = rank ? 'No. ' + rank
        : selected === feature ? 'Studio pick' : 'Sugar At Studio';
    }
    function renderChart() {
      const focusId = chart.contains(document.activeElement) && document.activeElement.dataset.hpChartId;
      const displayed = expanded ? entries : entries.slice(0,5);
      chart.innerHTML = '<ol class="hp-ranks">' + displayed.map(({work,count,rank}) => {
        const position = rank ? String(rank).padStart(2,'0') : '–';
        const downloads = counts ? count.toLocaleString('en-US') : '–';
        return `<li><button type="button" data-hp-chart-id="${work.id}" aria-pressed="${selected === work}" aria-label="Preview ${work.name}${rank ? ', rank ' + rank : ''}${counts ? ', ' + downloads + (count === 1 ? ' download' : ' downloads') : ''}">
          <span aria-hidden="true" class="hp-position">${position}</span><strong>${work.name}</strong><span class="hp-count">${downloads}</span>
        </button></li>`;
      }).join('') + '</ol>';
      more.textContent = expanded ? 'Show top five' : 'Show all ' + entries.length;
      more.setAttribute('aria-expanded',String(expanded));
      if (focusId) chart.querySelector(`[data-hp-chart-id="${focusId}"]`)?.focus({preventScroll:true});
    }
    const bubbleOrder = ['cherry','roof','pearl','zoom','who','tarot','guest','stars','bar','capsule','knock','tea'];
    let savedField = restored?.field;
    function filterGallery(restoration, live = false) {
      const query = search.value.trim().toLowerCase();
      const remote = [...publicCatalog.releases.values()];
      const families = new Set(remote.map(work => work.family));
      // Show each community category only when it has work in the collection.
      for (const family of new Set(Object.values(communityCategories))) {
        if (shelves.includes(family)) continue;
        const chip = [...filters.children].find(el => el.dataset.hpFilter === family);
        if (families.has(family) && !chip) {
          const button = document.createElement('button');
          button.type = 'button'; button.dataset.hpFilter = family; button.textContent = family;
          filters.insertBefore(button, filters.lastElementChild);
        } else if (chip && !families.has(family) && category !== family) chip.remove();
      }
      const matches = [...bubbleOrder.map(get), ...remote].filter(work => (category === 'All' || inFamily(work,category) || (category === 'Saved' && saved.has(work.id)))
        && (work.name + ' ' + work.line + ' ' + work.family + ' ' + homeShelf(work)).toLowerCase().includes(query));
      for (const button of filters.children) button.setAttribute('aria-pressed',String(button.dataset.hpFilter === category));
      main.querySelector('[data-hp-results]').textContent = matches.length + (matches.length === 1 ? ' Sugar Bit' : ' Sugar Bits');
      empty.hidden = !!matches.length;
      empty.querySelector('p').textContent = category === 'Saved' && !saved.size
        ? 'Save a Sugar Bit in its full player. Your favorites will appear here.' : 'No Sugar Bits match this search.';

      gallery.show(matches.map(work => ({id:work.id, name:work.name, line:work.line, image:coverURL(work), href:route(work.id), color:work.color})), restoration, {live});
    }
    function select(work) {
      selected = work;
      bench.innerHTML = previewStage(work);
      updateStanding();
      renderChart();
    }
    async function refreshChart() {
      const request = ++latestRequest;
      try {
        const response = await fetch('/api/play/downloads',{cache:'no-store',signal:AbortSignal.timeout(10000)});
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!Array.isArray(data.rankings)) throw new Error();
        if (request !== latestRequest || !chart.isConnected) return;
        counts = new Map(data.rankings.filter(row => get(row?.id) && Number.isSafeInteger(row.downloads) && row.downloads > 0).map(row => [row.id,row.downloads]));
        entries = rankWorks(counts);
        const first = entries[0].work;
        if (!userSelected && first !== selected) select(first);
        else { updateStanding(); renderChart(); }
        note.textContent = counts.size ? 'Offline browser downloads.' : 'No downloads yet. Browse the studio picks.';
      } catch {
        if (request !== latestRequest || !chart.isConnected) return;
        note.innerHTML = (counts ? 'Showing the last download count. ' : 'Download counts unavailable. ') + '<button type="button" class="hp-inline" data-hp-retry-chart>Try again</button>';
      }
    }
    chart.addEventListener('click', event => {
      const button = event.target.closest('[data-hp-chart-id]');
      if (!button) return;
      userSelected = true;
      const work = get(button.dataset.hpChartId);
      if (work !== selected) select(work);
      if (matchMedia('(max-width:760px)').matches) {
        bench.scrollIntoView({block:'start',behavior:'instant'});
        bench.querySelector('.hp-start').focus({preventScroll:true});
      }
    });
    more.addEventListener('click', () => {expanded = !expanded; renderChart();});
    note.addEventListener('click', event => {
      if (!event.target.closest('[data-hp-retry-chart]')) return;
      note.textContent='Loading download counts…';
      refreshChart();
    });
    function start() {
      if (!selected || bench.querySelector('[data-hp-iframe]')) return;
      userSelected = true;
      const work = selected;
      const frame = document.createElement('iframe');
      frame.title = 'Play ' + work.name;
      frame.src = playerURL(work);
      frame.allow = 'autoplay';
      frame.dataset.hpIframe = '';
      frame.addEventListener('load', () => {
        if (!frame.isConnected) return;
        if (work.id === 'cherry') {
          keepCherryPromptReadable(frame);
          frame.contentDocument?.querySelector('.sp-main')?.click();
        }
        frame.contentWindow.postMessage({type:'sugarbit:get-controls'},location.origin);
      }, {once:true});
      bench.querySelector('[data-hp-stage]').replaceChildren(frame);
      bench.querySelector('[data-hp-instrument]').classList.add('hp-playing');
      const trigger = bench.querySelector('.hp-start');
      trigger.textContent = 'Close player';
      trigger.removeAttribute('data-hp-start');
      trigger.dataset.hpStop = '';
      bench.querySelector('[data-hp-hint]').hidden = false;
      frame.focus({preventScroll:true});
    }
    bench.addEventListener('click',event => {
      if (event.target.closest('[data-hp-start]')) start();
      else if (event.target.closest('[data-hp-stop]')) {
        select(selected);
        bench.querySelector('.hp-start').focus({preventScroll:true});
      }
    });
    main.querySelector('[data-hp-feature]').addEventListener('click', () => {
      main.querySelector('.hp-chart-section').scrollIntoView({block:'start'});
      main.querySelector('#hp-chart-title').focus({preventScroll:true});
    });
    main.querySelector('[data-hp-browse]').addEventListener('click', () => {
      const heading = main.querySelector('#hp-library-title');
      heading.scrollIntoView({block:'start'});
      heading.focus({preventScroll:true});
    });
    filters.addEventListener('click',event => {
      const button = event.target.closest('[data-hp-filter]');
      if (!button) return;
      savedField = null; category = button.dataset.hpFilter; filterGallery();
    });
    search.addEventListener('input',() => { savedField = null; filterGallery(); });
    main.querySelector('[data-bubble-viewport]').addEventListener('pointerdown', () => { savedField = null; });
    main.querySelector('[data-bubble-gallery]').addEventListener('keydown', () => { savedField = null; });
    main.querySelector('[data-bubble-gallery]').addEventListener('wheel', () => { savedField = null; }, {passive:true});
    main.querySelector('[data-hp-clear]').addEventListener('click',() => {savedField = null; category='All'; search.value=''; filterGallery(); search.focus();});
    if (selected !== feature) bench.innerHTML = previewStage(selected);
    updateStanding();
    renderChart();
    filterGallery(restored?.field);
    const rememberOnExit = () => { if (main.isConnected) remember(); };
    window.addEventListener('pagehide',rememberOnExit);
    watchPage(main, async signal => {
      if (await fetchCatalog(signal) && main.isConnected && !signal.aborted) {
        const state = savedField && releaseId.test(savedField.active) && publicCatalog.releases.has(savedField.active) ? savedField : gallery.state();
        filterGallery(state, true);
        savedField = null;
      }
    }, undefined, () => {
      window.removeEventListener('pagehide',rememberOnExit);
      gallery.destroy();
    });
    return refreshChart;
  }
  function initDetail(main) {
    const button = main.querySelector('[data-hp-save]');
    const work = get(button.dataset.hpSave);
    const stage = main.querySelector('[data-hp-detail-stage]');
    const toggle = main.querySelector('[data-hp-detail-toggle]');
    const tools = main.querySelector('[data-hp-player-tools]');

    initReturn(main,work.id);
    initDetailControls(main);
    const links = main.querySelector('.hp-neighbors');
    let neighborHTML = neighbors(work.id);
    watchPage(main, async signal => {
      if (await fetchCatalog(signal) && main.isConnected && !signal.aborted) {
        const next = neighbors(work.id);
        if (next !== neighborHTML) { neighborHTML = next; links.innerHTML = next; }
      }
    });
    function togglePlayer() {
      if (stage.querySelector('[data-hp-iframe]')) {
        stage.innerHTML = screenPreview(work.id, 'eager');
        tools.replaceChildren();
        toggle.removeAttribute('data-playing');
        toggle.textContent = 'Play now';
        toggle.focus({preventScroll:true});
        return;
      }
      const frame = document.createElement('iframe');
      frame.title = 'Play ' + work.name;
      frame.src = playerURL(work);
      frame.allow = 'autoplay';
      frame.dataset.hpIframe = '';
      frame.addEventListener('load', () => {
        if (!frame.isConnected) return;
        if (work.id === 'cherry') {
          keepCherryPromptReadable(frame);
          frame.contentDocument?.querySelector('.sp-main')?.click();
        }
        frame.contentWindow.postMessage({type:'sugarbit:get-controls'},location.origin);
      }, {once:true});
      stage.replaceChildren(frame);
      toggle.setAttribute('data-playing','');
      toggle.textContent = 'Close player';
      frame.focus({preventScroll:true});
    }
    toggle.addEventListener('click', togglePlayer);
  }
  function initReturn(main,id) {
    if (openingFromCollection === id) history.replaceState({...history.state, fromPlayCollection:true}, '');
    openingFromCollection = '';
    main.addEventListener('click', event => {
      if (!event.target.closest('[data-hp-return]') || !history.state?.fromPlayCollection || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.back();
    });
  }
  function initDetailControls(main) {
    const button = main.querySelector('[data-hp-save]');
    const status = main.querySelector('[data-hp-status]');
    const qrToggle = main.querySelector('[data-hp-qr]');
    const qrPanel = main.querySelector('[data-hp-qr-panel]');
    const shareUrl = new URL(location.pathname + location.hash,location.origin).href;
    qrToggle.addEventListener('click',async () => {
      if(qrPanel.hidden) {
        try {
          await import('/assets/sugarbits/share-qr.js');
          const matrix = window.SugarWearQR(shareUrl);
          const size = matrix.getModuleCount();
          const canvas = qrPanel.querySelector('canvas');
          canvas.width = canvas.height = (size + 8) * 4;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);
          ctx.fillStyle = '#14171a';
          for(let row=0;row<size;row++) for(let col=0;col<size;col++) {
            if(matrix.isDark(row,col)) ctx.fillRect((col+4)*4,(row+4)*4,4,4);
          }
        } catch { status.textContent = 'Use Copy link to share this Sugar Bit.'; return; }
      }
      qrPanel.hidden = !qrPanel.hidden;
      qrToggle.textContent = qrPanel.hidden ? 'Show QR code' : 'Hide QR code';
      qrToggle.setAttribute('aria-expanded',String(!qrPanel.hidden));
    });
    button.addEventListener('click',() => {
      const id = button.dataset.hpSave;
      if(saved.has(id)) saved.delete(id);
      else saved.add(id);
      let persistent = true;
      try { localStorage.setItem(savedKey,JSON.stringify([...saved])); }
      catch { persistent = false; }
      button.setAttribute('aria-pressed',String(saved.has(id)));
      button.textContent = saved.has(id) ? (persistent?'Saved on this browser':'Saved for this visit') : 'Save Sugar Bit';
      status.textContent = saved.has(id) ? 'Find it in Play under Saved, or in My Device.' : 'Removed from your saved Sugar Bits.';
    });
    main.querySelector('[data-hp-share]').addEventListener('click',async () => {
      try { await navigator.clipboard.writeText(shareUrl); status.textContent = 'Link copied.'; }
      catch { const field = document.createElement('input'); field.readOnly = true; field.setAttribute('aria-label','Shareable link'); field.value = shareUrl; status.replaceChildren(field); field.focus(); field.select(); }
    });
  }
  const downloadKeys = new Map();
  const downloading = new Set();

  function wireDownloads(page, refreshChart) {
    page.addEventListener('click', async event => {
      const button = event.target.closest('[data-hp-download]');
      if (!button) return;
      const id = button.dataset.hpDownload;
      if (!get(id) || downloading.has(id)) return;
      downloading.add(id);
      button.disabled = true;
      const status = button.parentElement.querySelector('[data-download-status]');
      status.textContent = 'Preparing download…';
      try {
        if (!downloadKeys.has(id)) downloadKeys.set(id,crypto.randomUUID());
        const response = await fetch('/api/play/downloads/' + id, {
          method:'POST', headers:{'Content-Type':'application/json'},
          body:JSON.stringify({requestId:downloadKeys.get(id)}), signal:AbortSignal.timeout(25000)
        });
        if (!response.ok || !response.headers.get('Content-Type')?.includes('application/zip')) throw new Error();
        const blob = await response.blob();
        if (!blob.size) throw new Error();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'Sugar-At-' + id + '.zip';
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url),60000);
        downloadKeys.delete(id);
        status.textContent = 'Open the ZIP, then open index.html in your browser.';
        refreshChart?.();
      } catch {
        status.textContent = 'The download could not finish. Please try again.';
      } finally {
        button.disabled = false;
        downloading.delete(id);
      }
    });
  }
  function init(main) {
    const page = main.querySelector('.hp-collection, .hp-title-page');
    if (!page) return;
    const refreshChart = page.matches('.hp-collection') ? initCollection(page) : null;
    if (page.matches('.hp-release-page')) initRelease(page);
    else if (page.matches('.hp-title-page')) initDetail(page);
    wireDownloads(page, refreshChart);
    refreshChart?.();
  }
  window.addEventListener('message',event => {
    const frame = document.querySelector('[data-hp-iframe]');
    if(!frame || event.source !== frame.contentWindow || event.origin !== location.origin) return;
    if (event.data?.type === 'sugar-arcade-back') {
      const close = document.querySelector('[data-hp-stop]');
      if (close) close.click();
      else location.hash = '/play';
      return;
    }
    if(event.data?.type !== 'sugarbit:controls' || !Array.isArray(event.data.controls)) return;
    const controls = document.querySelector('[data-hp-player-tools]');
    if (!controls) return;
    controls.replaceChildren();
    for(const item of event.data.controls) {
      if(typeof item.id !== 'string' || typeof item.label !== 'string') continue;
      const downloadable = typeof item.href === 'string' && item.href.startsWith('blob:' + location.origin + '/');
      const action = document.createElement(downloadable?'a':'button');
      action.className = 'hp-player-control';
      action.textContent = item.label;
      if(downloadable) { action.href = item.href; action.download = item.filename || 'sugar-bit.wav'; }
      else { action.type = 'button'; action.disabled = !!item.disabled; if(typeof item.pressed === 'boolean') action.setAttribute('aria-pressed',String(item.pressed)); action.addEventListener('click',() => frame.contentWindow.postMessage({type:'sugarbit:control',id:item.id},location.origin)); }
      controls.appendChild(action);
    }
  });
  const catalog = Object.freeze(works.map(({id,name,family,line}) => Object.freeze({id,name,family,line})));
  function watchSaved(element,update) {
    if (![...saved].some(id => releaseId.test(id))) return;
    watchPage(element, async signal => {
      if (await fetchCatalog(signal) && element.isConnected && !signal.aborted) update();
    });
  }
  window.HeartPlay = {render,init,screenPreview,savedWorks,watchSaved,catalog};
})();
