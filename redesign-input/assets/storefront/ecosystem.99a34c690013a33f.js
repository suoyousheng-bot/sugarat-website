(function () {
  'use strict';

  const assets = 'assets/edition-community/';
  const playground = 'playground/community.html';
  const projects = 'playground/projects.html';
  const installer = 'https://sugarat.ai/playground/getting-started.html';
  const hardwareKit = 'https://github.com/suoyousheng-bot/sugarat-hardware-kit';
  const starter = assets + 'stitch-clock.html';
  const listeners = new WeakMap();
  const pageLinks = [
    ['community', 'Maker community', '#/community'],
    ['studio', 'Screen Studio', '#/studio'],
    ['playground', 'Play', '#/play'],
    ['projects', 'Projects', projects],
    ['agent-link', 'Agent Link', '#/agent-link'],
    ['tidb', 'Sugar At × TiDB', '#/tidb']
  ];

  function subnav(current) {
    return `<nav class="ec-nav" aria-label="Community and developer pages">${pageLinks.map(([key, name, url]) =>
      `<a href="${url}"${key === current ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</nav>`;
  }

  function pageLink(label, url, filled = false) {
    return `<a class="${filled ? 'ec-button' : 'ec-link'}" href="${url}">${label}</a>`;
  }

  function renderSource() {
    return `<article class="ec-page ec-community">
      <nav class="hp-subnav" aria-label="Open source tools"><a href="#/community">Maker community</a><a href="#/play">Touch &amp; Play</a><a href="#/play/create">Create your own</a><a aria-current="page" href="#/community/source">Open source</a></nav>
      <header class="ec-source-mast"><h1>Open <em>source.</em></h1>
        <p>Read the code behind a screen, try it, then give another maker a look at what you made.</p>
      </header>
      <section class="ec-source-study" aria-labelledby="ec-stitch-title">
        <figure><iframe title="Live Stitch Clock browser example" src="${starter}?embed"></iframe><figcaption>Stitch Clock · Live browser sketch</figcaption></figure>
        <div><p class="ec-label">Source study · MIT</p><h2 id="ec-stitch-title">Stitch <em>clock.</em></h2>
          <p>Twelve stitches mark the hours. One thread counts the seconds. Download the HTML file, change a thread color and open it in your browser to see the result.</p>
          <div class="ec-actions"><a class="ec-button" href="${starter}" download="stitch-clock.html">Download the source</a><a class="ec-link" href="${starter}">Open the clock</a></div>
        </div>
      </section>
      <div class="ec-source-links"><a href="${projects}">Community projects</a><a href="${hardwareKit}">Hardware kit on GitHub</a><a href="#/agent-link">Agent Link</a></div>
      <section class="ec-developer" aria-labelledby="ec-ide-title">
        <div class="ec-developer-copy"><p class="ec-label">Developer tools</p><h2 id="ec-ide-title">Sugarat IDE.</h2>
          <p>Build a game or interaction for the round screen on an Apple silicon Mac. Preview it in the desktop app, then test it on your Button.</p>
          <div class="ec-actions"><a class="ec-button" href="https://sugarat.ai/#/community?section=ide-download">Get the IDE for Mac</a><a class="ec-link" href="https://sugarat.ai/#/community?section=agent-create">Build with your agent</a></div>
        </div>
        <figure><img src="${assets}sugarat-ide.webp" width="1380" height="958" alt="Sugarat IDE showing Pocket Quest on the circular device preview beside the play editor." loading="lazy"><figcaption>Pocket Quest in the desktop IDE</figcaption></figure>
      </section>
      <section class="ec-places ec-releases" aria-labelledby="ec-release-title">
        <div class="ec-section-heading"><h2 id="ec-release-title">Release a Sugar Bit.</h2><p>Approved releases appear in The Collection.</p></div>
        <div class="ec-directory">
          ${directoryItem('Submit a play','Create','Send a cover and firmware for review.','/playground/play-editor.html')}
          ${directoryItem('My plays','Manage','Reopen a draft or check a submission from this browser.','/playground/my-plays.html')}
          ${directoryItem('Practice library','Rehearse','Explore browser studies and rehearse an installation on a simulated device.',playground)}
          ${directoryItem('First-time USB setup','Install','Connect your Button, install the launcher, and add your first published play.','https://sugarat.ai/playground/getting-started.html')}
        </div>
      </section>
    </article>`;
  }

  const makerProjects = '/playground/projects.html';
  const cocoaProject = '#/community/cocoa-blush';
  const cocoaGuide = '/digital-corsage/#corsage-maker-guide';
  const cocoaOrder = '/digital-corsage/?palette=cocoa#customize';

  function communityHome() {
    return `<article class="ec-page cw-page">
      <header class="cw-mast">
        <div class="cw-mast-copy">
          <h1>Maker <em>community.</em></h1>
          <p>A Shell you sewed. A Sugar Bit you wrote. What are you making for your Button?</p>
          <div class="cw-actions"><a class="cw-primary" href="${makerProjects}#submit">Post your project</a><a class="cw-link" href="/digital-corsage/?edition=bespoke#customize">Design your own corsage</a></div>
        </div>
        <img class="cw-mast-portrait" src="/assets/edition-community/sugar-lapel-portrait-941.webp" srcset="/assets/edition-community/sugar-lapel-portrait-520.webp 520w, /assets/edition-community/sugar-lapel-portrait-941.webp 941w" sizes="(max-width:640px) calc(100vw - 44px), (max-width:1100px) 42vw, 500px" alt="Black-and-white portrait with a white sugar headband and a round Button pinned to the lapel." width="941" height="1672" fetchpriority="high" decoding="async">
      </header>
      <section class="cw-feature" aria-labelledby="cw-feature-title">
        <div><p class="cw-label">Studio project · Digital Corsage</p><h2 id="cw-feature-title">Cocoa <em>&amp; Blush.</em></h2></div>
        <div class="cw-feature-copy">
          <p>A teammate’s aunt sewed this corsage from checked ribbon, blush satin and lace.</p>
          <a class="cw-link" href="${cocoaProject}">Explore the project</a>
        </div>
      </section>
      <section class="cw-shelf" aria-labelledby="cw-recent-title">
        <header class="cw-section-head"><h2 id="cw-recent-title">Community projects.</h2>
          <a class="cw-link" href="${makerProjects}#browse">Browse all projects</a>
        </header>
        <div data-cw-latest aria-live="polite" aria-busy="true"><p class="cw-list-note">Loading the latest projects…</p></div>
      </section>
      <section class="cw-invitations" aria-label="More ways to take part">
        <div><h2>Make a <em>wish.</em></h2><p>Imagine a corsage in your school colors that shows a message from a friend. What would you put on yours?</p>
          <div class="cw-actions"><a class="cw-link" href="#/wish">Make a wish</a><a class="cw-link" href="#/wish?board=1">Browse shared wishes</a></div>
        </div>
        <div><h2>Open <em>source.</em></h2><p>Change a thread color in Stitch Clock, open the hardware kit, or start writing a Sugar Bit of your own.</p>
          <a class="cw-link" href="#/community/source">Explore the source and tools</a>
        </div>
      </section>
    </article>`;
  }

  function cocoaDetail() {
    return `<article class="ec-page cw-page cw-detail">
      <nav aria-label="Breadcrumb" class="cw-crumb"><a href="#/community">Maker community</a><span aria-hidden="true">/</span><span aria-current="page">Cocoa &amp; Blush</span></nav>
      <header class="cw-detail-hero">
        <div class="cw-detail-copy"><p class="cw-label">Studio project · Digital Corsage</p>
          <h1>Cocoa <em>&amp; Blush.</em></h1>
          <p>Cocoa ribbon folds hold a ring of blush satin and lace. Clip the corsage to a bag and the long tails move with every step.</p>
          <dl class="cw-credits"><div><dt>Handwork</dt><dd>Sewn by a Sugar At teammate’s aunt</dd></div><div><dt>Screen pairing</dt><dd>Star Stitch by Sugar At Studio</dd></div></dl>
          <div class="cw-actions"><a class="cw-primary" href="${cocoaGuide}">Make one by hand</a><a class="cw-link" href="${cocoaOrder}">Request this corsage</a></div>
        </div>
        <figure class="cw-project-study"><img src="/assets/edition-community/cocoa-ribbon-study-1536.webp" srcset="/assets/edition-community/cocoa-ribbon-study-768.webp 768w, /assets/edition-community/cocoa-ribbon-study-1536.webp 1536w" sizes="(max-width:760px) 100vw, 48vw" alt="Sunlight shows the layers of cocoa checks, pink satin and ivory lace, with five loose ribbon tails on the studio floor." width="1536" height="1152" fetchpriority="high"></figure>
      </header>
      <section class="cw-screen" aria-labelledby="cw-screen-title">
        <div class="cw-stitch-demo" data-cw-stitch>
          <div class="cw-playface" data-cw-stage>
            <button class="cw-stitch-start" type="button" data-cw-start aria-label="Play Star Stitch">
              <img src="/assets/sugarbits/approved/stars/cover.webp" alt="" width="600" height="600" decoding="async">
              <span>Play Star Stitch</span>
            </button>
          </div>
          <button class="cw-stitch-close" type="button" data-cw-close hidden>Close game</button>
          <p class="cw-stitch-status" role="status" data-cw-stitch-status></p>
        </div>
        <div><p class="cw-label">Screen pairing · Sugar At Studio</p><h2 id="cw-screen-title">Star <em>Stitch.</em></h2>
          <p>A timing game for the round screen. Tap when the needle reaches the ring. Three stitches turn a length of orange thread into a lightning patch.</p>
          <p class="cw-stitch-keys">Use touch, a click or the space bar to stitch.</p>
          <a class="cw-link" href="#/play/stars">Open the full player and guide</a>
        </div>
      </section>
      <section class="cw-remix" aria-labelledby="cw-next-title"><div><h2 id="cw-next-title">Make it <em>yours.</em></h2><p>Have a different color, fabric or shape in mind? Send the studio your idea for a custom piece. You can also share a version you’ve made.</p></div>
        <div class="cw-remix-links"><div class="cw-actions"><a class="cw-primary" href="/digital-corsage/?edition=bespoke#customize">Design your own corsage</a><a class="cw-link" href="#/wish?from=cocoa-corsage">Wish for a variation</a><a class="cw-link" href="${makerProjects}#submit">Share your version</a></div>
          <button class="cw-link cw-copy-link" type="button" data-cw-copy>Copy project link</button>
          <p class="cw-copy-status" role="status" data-cw-copy-status></p>
          <div class="cw-copy-fallback" data-cw-copy-fallback hidden><label>Project link<input type="url" readonly data-cw-copy-url></label><a class="cw-link" href="/made/cocoa-blush">Open shared link</a></div>
        </div>
      </section>
    </article>`;
  }

  function renderCommunity(id) {
    if (id === 'cocoa-blush') return cocoaDetail();
    if (id === 'source') return renderSource();
    return communityHome();
  }

  function latestProject(entry) {
    const link = document.createElement('a');
    link.className = 'cw-latest-work';
    link.href = makerProjects + '?id=' + encodeURIComponent(entry.id);
    const expectedCover = '/api/community/contributions/' + encodeURIComponent(entry.id) + '/cover';
    if (entry.coverUrl === expectedCover) {
      const image = document.createElement('img');
      image.src = expectedCover;
      image.alt = entry.coverAlt || '';
      image.width = 192;
      image.height = 192;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', () => image.remove(), {once:true});
      link.append(image);
    }
    const copy = document.createElement('span');
    const kind = document.createElement('small');
    kind.className = 'cw-label';
    kind.textContent = ({craft:'Handcraft',code:'Sugar Bit',both:'Craft & code',source:'Source project'})[entry.kind] || 'Project';
    const title = document.createElement('strong');
    title.textContent = entry.title;
    const author = document.createElement('span');
    author.textContent = 'By ' + entry.author;
    copy.append(kind, title, author);
    link.append(copy);
    return link;
  }

  async function loadLatest(shelf, signal) {
    const note = shelf.querySelector('.cw-list-note');
    try {
      const response = await fetch('/api/community/contributions', {headers:{Accept:'application/json'}, signal});
      if (!response.ok) throw new Error('projects unavailable');
      const {entries} = await response.json();
      if (!Array.isArray(entries)) throw new Error('invalid projects');
      if (!shelf.isConnected || signal.aborted) return;
      if (!entries.length) {
        note.textContent = 'There are no public submissions yet. Share a project, a making guide or a piece you take commissions for.';
        return;
      }
      const projects = document.createElement('div');
      projects.className = 'cw-latest';
      projects.append(...entries.slice(0,3).map(latestProject));
      shelf.replaceChildren(projects);
    } catch {
      if (!signal.aborted && shelf.isConnected) note.textContent = 'The latest projects couldn’t load. Open the project directory to try again.';
    } finally {
      if (!signal.aborted && shelf.isConnected) shelf.setAttribute('aria-busy', 'false');
    }
  }

  function directoryItem(name, action, copy, link) {
    return `<a class="ec-directory-item" href="${link}"><span class="ec-label">${action}</span><h3>${name}</h3><p>${copy}</p></a>`;
  }

  const layers = {
    sense: {label: 'Sense', title: 'Read an input.', copy: 'A button press can start with a simple question. Which moment should the object notice?', example: 'When I press the pin, choose the next card in my deck.', note: 'Available inputs depend on the hardware revision.'},
    memory: {label: 'Memory', title: 'Keep a little context.', copy: 'Decide what needs to carry over from one interaction to the next. A useful first project can remember just one thing.', example: 'Keep the card I chose so it is there when I come back.', note: 'Storage and connected services for this Agent Link concept are still being developed.'},
    action: {label: 'Action', title: 'Give the response a form.', copy: 'Choose what the wearer actually experiences. A change on the screen can be enough.', example: 'Show the selected card on the pin, ready to wear.', note: 'Available outputs and refresh behavior depend on the device.'}
  };

  function renderLayer(key) {
    const layer = layers[key];
    return `<p class="ec-label">Interaction study / ${layer.label}</p><h3>${layer.title}</h3><p>${layer.copy}</p>
      <blockquote>${layer.example}</blockquote><small>${layer.note}</small>`;
  }

  function renderAgentLink() {
    return `<article class="ec-page ec-agent">${subnav('agent-link')}
      <header class="ec-agent-hero"><div class="ec-lead"><p class="ec-label">Developer platform · In development</p><h1>Agent <em>Link.</em></h1>
        <p>We’re building a toolkit to connect software agents to the objects people carry. Our wearable screen gives that software a surface you can touch.</p>
        <div class="ec-actions">${pageLink('Try a Sugar Bit', '#/play', true)}${pageLink('Make a screen', '#/studio')}</div></div>
        <figure><img src="${assets}open-hardware.webp" alt="Exploded view of the Button reference design, with its glass, board and silver shell separated."></figure></header>
      <section class="ec-lab"><div class="ec-section-heading"><h2>An interaction, in three parts.</h2><p>Imagine a small deck of cards you can wear. How should the first press work?</p></div>
        <div class="ec-lab-wrap"><div class="ec-layer-controls" role="group" aria-label="Explore the interaction">
          ${Object.entries(layers).map(([key, layer], i) => `<button type="button" data-ec-layer="${key}" aria-pressed="${i === 0}">${layer.label}</button>`).join('')}
        </div><div class="ec-layer" aria-live="polite">${renderLayer('sense')}</div></div></section>
      <section class="ec-places"><div class="ec-section-heading"><h2>Developer access</h2><p>Start in the browser. Production firmware and device integration have a separate release path.</p></div>
        <dl class="ec-specs">
          <div><dt>Browser example</dt><dd>Stitch Clock runs locally. Read, edit and redistribute its HTML source under MIT.</dd><dd><a class="ec-link" href="${starter}" download="stitch-clock.html">Get the source<span aria-hidden="true">↓</span></a></dd></div>
          <div><dt>Published firmware</dt><dd>Choose a release for your board and follow the USB connection instructions in the official installer.</dd><dd>${pageLink('Open the installer', installer)}</dd></div>
          <div><dt>Hardware kit</dt><dd>Read the board documentation, start with a firmware template and check the MIT license for the kit’s code.</dd><dd>${pageLink('View the kit on GitHub', hardwareKit)}</dd></div>
        </dl></section>
      <section class="ec-related"><div><p class="ec-label">Project notes</p><h2>Sugar At × TiDB</h2><p>With Little T, we’re exploring how a familiar character might sense and respond through a physical object.</p></div>${pageLink('Read the collaboration', '#/tidb', true)}</section>
      <section class="ec-lastlinks">${pageLink('Write an idea brief', '#/wish')}${pageLink('Open Source Community', '#/community')}</section>
    </article>`;
  }

  const tidbArt = 'assets/tidb-edition/';
  const tidbColors = [
    {key: 'plum', name: 'Plum / Lime'},
    {key: 'black', name: 'Black / Pink'},
    {key: 'burgundy', name: 'Burgundy / Ice'},
    {key: 'ice', name: 'Ice / Burgundy'}
  ];

  function tidbPicture(file, alt, caption, extraClass = '') {
    return `<figure class="td-plate ${extraClass}"><button type="button" data-td-zoom="${file}" data-td-caption="${caption}" aria-label="Enlarge image. ${alt}"><img src="${tidbArt}${file}" alt="${alt}" loading="lazy" decoding="async"><span class="td-expand" aria-hidden="true">⤢</span></button><figcaption>${caption}</figcaption></figure>`;
  }

  function tidbCollection(key) {
    const color = tidbColors.find(option => option.key === key);
    if (!color) {
      return tidbPicture('pack-line.webp', 'Four open Sugar At × TiDB presentation boxes, each holding a matching round Button and a printed insert.', 'Packaging study · All four colorways', 'td-lineup');
    }
    return `<div class="td-pair">
      ${tidbPicture(color.key + '-back.webp', color.name + ' co-branded Button back resting on a hand.', color.name + ' · Backplate')}
      ${tidbPicture(color.key + '-box.webp', color.name + ' Button in its open presentation box.', color.name + ' · Packaging')}
    </div>`;
  }

  function setTidbColor(container, key) {
    const gallery = container.querySelector('[data-td-gallery]');
    if (!gallery || gallery.dataset.selected === key) return;
    gallery.dataset.selected = key;
    gallery.innerHTML = tidbCollection(key);
    for (const button of container.querySelectorAll('[data-td-color]')) {
      button.setAttribute('aria-pressed', String(button.dataset.tdColor === key));
    }
  }

  const tidbBackplates = {
    studio: {file: 'silver.webp', label: 'Studio rendering', alt: 'The silver TiDB Button on plum fabric. The printed TiDB mark sits below the metal clip.'},
    hand: {file: 'silver-hand.webp', label: 'On hand', alt: 'The final silver backplate artwork shown on a palm, with the TiDB mark, clip and Sugar At inscription visible.'}
  };
  function tidbHeroImage(key) {
    const {file, label, alt} = tidbBackplates[key];
    const responsive = key === 'studio' ? `srcset="${tidbArt}silver-small.webp 680w, ${tidbArt}silver.webp 1254w" sizes="(max-width: 700px) 100vw, 64vw"` : '';
    return `<button type="button" class="td-hero-zoom" data-td-zoom="${file}" data-td-caption="Silver Button · ${label}" aria-label="Enlarge silver Button, ${label}"><img src="${tidbArt}${file}" ${responsive} alt="${alt}" fetchpriority="high"><span class="td-expand" aria-hidden="true">+</span></button>`;
  }

  function renderTidb() {
    return `<article class="ec-page td-case">
      <header class="td-hero" data-td-view="studio">
        <div class="td-head"><a class="td-back" href="#/collaborate">All collaborations</a><h1>Sugar At<br><span>× TiDB</span></h1>
          <p>We’re exploring how Little T, a character from TiDB, can move from a chat window to a Button you can wear.</p>
          <button type="button" class="td-jump" data-td-jump>Explore the packaging studies</button>
        </div>
        <figure class="td-cover"><div data-td-cover>${tidbHeroImage('studio')}</div>
          <figcaption><span>Silver backplate</span><span class="td-view-options" role="group" aria-label="Backplate views">${Object.entries(tidbBackplates).map(([key,view])=>`<button type="button" data-td-backplate="${key}" aria-pressed="${key === 'studio'}">${view.label}</button>`).join('')}</span></figcaption>
        </figure>
      </header>
      <section class="td-colors" aria-labelledby="td-colors-heading">
        <div class="td-color-intro"><p class="td-kicker">Packaging &amp; finish</p><h2 id="td-colors-heading" tabindex="-1">Color studies<span>.</span></h2><p>Four pairings for the same round Button. Each carries its two colors from the backplate to the box and the card inside.</p>
          <div class="td-selector" role="group" aria-label="Choose a color study">
            <button type="button" data-td-color="all" aria-controls="td-color-gallery" aria-pressed="true"><i class="td-all" aria-hidden="true">▦</i>All colorways</button>
            ${tidbColors.map(({key,name}) => `<button type="button" data-td-color="${key}" aria-controls="td-color-gallery" aria-pressed="false"><i class="td-chip td-${key}" aria-hidden="true"></i>${name}</button>`).join('')}
          </div>
        </div>
        <div class="td-gallery" id="td-color-gallery" data-td-gallery data-selected="all" aria-live="polite">${tidbCollection('all')}</div>
      </section>
      <section class="td-character" aria-labelledby="td-little-t">
        <figure><img src="${tidbArt}portrait.webp" alt="In a campaign portrait, a model in a denim jacket holds the silver TiDB Button by her cheek." loading="lazy" decoding="async"><figcaption>Campaign portrait · Silver Button</figcaption></figure>
        <div class="td-character-copy"><p class="td-kicker">Character study · In development</p><h2 id="td-little-t">Little T<span>.</span></h2>
          <p>TiDB brings the character. Sugar At brings the wearable screen. Agent Link is the software we’re developing to connect them.</p>
          <p>We’re studying how Little T could notice a press, remember part of an exchange and respond on the screen.</p>
          <div class="td-textlinks">${pageLink('Explore Agent Link', '#/agent-link')}${pageLink('Visit TiDB', 'https://www.pingcap.com/')}</div></div>
      </section>
      <section class="ec-places ec-partner-faq"><div class="ec-section-heading"><h2>Project questions</h2></div>
        <details><summary>How does Button fit in?</summary><p>Button is the wearable screen used in the TiDB design. The silver backplate is the final artwork for this design. The four colorways are packaging studies. Little T explores what a connected hardware experience could do.</p></details>
        <details><summary>What can I build today?</summary><p>Make a screen in Studio, customize the open-source Stitch Clock, or prepare a play in the Playground editor. The public hardware kit includes firmware templates. My Device explains how to prepare a compatible Button.</p>${pageLink('View the hardware kit', hardwareKit)} ${pageLink('Set up a Button', '#/my-device')}</details>
        <details><summary>Can I bring a project to Sugar At?</summary><p>Share the character, material or interaction you want to build and what stage the project has reached.</p>${pageLink('Propose a brand edition', '#/collaborate/brand')}</details>
      </section>
      <dialog class="td-lightbox" aria-labelledby="td-zoom-caption"><div class="td-lightbox-inner"><div class="td-lightbox-top"><p id="td-zoom-caption"></p><button type="button" data-td-close autofocus>Close <span aria-hidden="true">×</span></button></div><img data-td-full alt=""></div></dialog>
    </article>`;
  }

  function initStitch(demo, signal) {
    const stage = demo.querySelector('[data-cw-stage]');
    const start = demo.querySelector('[data-cw-start]');
    const close = demo.querySelector('[data-cw-close]');
    const status = demo.querySelector('[data-cw-stitch-status]');
    let frame;
    let timer;

    function reset(message) {
      clearTimeout(timer);
      frame?.remove();
      frame = null;
      close.hidden = true;
      start.hidden = false;
      start.removeAttribute('aria-busy');
      status.textContent = message;
    }

    start.addEventListener('click', () => {
      if (frame) return;
      start.setAttribute('aria-busy', 'true');
      status.textContent = 'Loading Star Stitch…';
      const game = document.createElement('iframe');
      frame = game;
      game.hidden = true;
      game.title = 'Star Stitch timing game';
      game.src = '/assets/sugarbits/approved/stars/play.html?surface=button';
      const unavailable = () => {
        if (frame === game) reset('The game couldn’t load. Try again or use the full player.');
      };
      game.addEventListener('error', unavailable, {once:true, signal});
      game.addEventListener('load', () => {
        if (frame !== game || !stage.isConnected) return;
        try {
          const play = game.contentDocument.querySelector('button[data-sb-case][data-scene="cover"]');
          if (!play) return unavailable();
          game.hidden = false;
          play.click();
          if (play.dataset.scene !== 'sew') return unavailable();
          clearTimeout(timer);
          const focusGame = document.activeElement === start;
          start.hidden = true;
          start.removeAttribute('aria-busy');
          close.hidden = false;
          status.textContent = '';
          if (focusGame) play.focus({preventScroll:true});
        } catch {
          unavailable();
        }
      }, {once:true, signal});
      timer = setTimeout(unavailable, 18000);
      stage.append(game);
    }, {signal});
    close.addEventListener('click', () => {
      reset('');
      start.focus({preventScroll:true});
    }, {signal});
    signal.addEventListener('abort', () => clearTimeout(timer), {once:true});
  }

  function init(container) {
    if (!container) return;
    if (listeners.has(container)) listeners.get(container).abort();
    const controller = new AbortController();
    listeners.set(container, controller);
    const stitch = container.querySelector('[data-cw-stitch]');
    if (stitch) initStitch(stitch, controller.signal);
    const shelf = container.querySelector('[data-cw-latest]');
    if (shelf) loadLatest(shelf, controller.signal);
    const copyLink = container.querySelector('[data-cw-copy]');
    if (copyLink) {
      copyLink.addEventListener('click', async () => {
        const url = new URL('/made/cocoa-blush', location.origin).href;
        const status = container.querySelector('[data-cw-copy-status]');
        const fallback = container.querySelector('[data-cw-copy-fallback]');
        try {
          await navigator.clipboard.writeText(url);
          fallback.hidden = true;
          status.textContent = 'Project link copied.';
        } catch {
          if (controller.signal.aborted || !copyLink.isConnected) return;
          const input = fallback.querySelector('[data-cw-copy-url]');
          fallback.hidden = false;
          input.value = url;
          input.focus();
          input.select();
          status.textContent = 'Select and copy the project link.';
        }
      }, {signal:controller.signal});
    }
    const dialog = container.querySelector('.td-lightbox');
    container.addEventListener('click', event => {
      const backplate = event.target.closest('[data-td-backplate]');
      if (backplate && dialog && backplate.getAttribute('aria-pressed') !== 'true') {
        const view = backplate.dataset.tdBackplate;
        const hero = backplate.closest('.td-hero');
        hero.dataset.tdView = view;
        hero.querySelector('[data-td-cover]').innerHTML = tidbHeroImage(view);
        hero.querySelectorAll('[data-td-backplate]').forEach(button => button.setAttribute('aria-pressed', String(button === backplate)));
      }
      const color = event.target.closest('[data-td-color]');
      if (color) setTidbColor(container, color.dataset.tdColor);
      const zoom = event.target.closest('[data-td-zoom]');
      if (zoom && dialog) {
        const photo = dialog.querySelector('[data-td-full]');
        photo.src = tidbArt + zoom.dataset.tdZoom;
        photo.alt = zoom.dataset.tdAlt || zoom.querySelector('img').alt;
        dialog.querySelector('#td-zoom-caption').textContent = zoom.dataset.tdCaption;
        dialog.showModal();
      }
      if (dialog && (event.target.closest('[data-td-close]') || event.target === dialog)) dialog.close();
      if (event.target.closest('[data-td-jump]')) {
        const heading = container.querySelector('#td-colors-heading');
        heading.focus({preventScroll: true});
        heading.scrollIntoView({block: 'start', behavior: 'instant'});
      }
      const layer = event.target.closest('[data-ec-layer]');
      if (layer && Object.hasOwn(layers, layer.dataset.ecLayer)) {
        for (const option of container.querySelectorAll('[data-ec-layer]')) option.setAttribute('aria-pressed', String(option === layer));
        container.querySelector('.ec-layer').innerHTML = renderLayer(layer.dataset.ecLayer);
      }
    }, {signal: controller.signal});
  }

  window.BineuEcosystem = {renderCommunity, renderAgentLink, renderTidb, init, subnav};
})();
