(function () {
  'use strict';

  const assets = 'assets/edition-community/';
  const playground = 'playground/community.html';
  const myPlays = 'playground/my-plays.html';
  const editor = 'playground/play-editor.html';
  const projects = 'playground/projects.html';
  const firmware = 'playground/firmware.html';
  const starter = assets + 'stitch-clock.html';
  const listeners = new WeakMap();
  const pageLinks = [
    ['community', 'Open Source Community', '#/community'],
    ['studio', 'Screen Studio', '#/studio'],
    ['playground', 'Playground', playground],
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

  const examples = [
    {kind: 'objects', url: '#/craft', photo: 'product-D06.jpg', alt: 'Green-edged coral embroidered shell with a square opening', title: 'A frame made of thread', type: 'Embroidery', copy: 'The edge of the screen is a pattern line. Trace it, leave room for the attachment, then decide how far your stitches can travel.'},
    {kind: 'play', url: '#/wish', photo: 'phone.webp', alt: 'A phone case with a small changeable display and a beaded surround', title: 'A character to carry', type: 'Idea brief', copy: 'Sketch a character and one thing it might do when you press the button. Save that small interaction as a brief.'},
    {kind: 'objects', url: '#/shop?category=Chokers', photo: 'product-C07.webp', alt: 'A round screen centered on a textured brown choker', title: 'The digital choker', type: 'Styling', copy: 'A different length of fabric changes where the same screen sits. Here it sits close to the neck, like a clasp.'}
  ];

  function renderCommunity() {
    return window.SugarDevelopers ? window.SugarDevelopers.render()
      : '<article class="ec-page"><div class="ec-places"><h1>Developer tools</h1><p>The developer page could not load. Please reload this page.</p><a href="/playground/community.html">Explore the play community</a></div></article>';
  }

  function directoryItem(name, action, copy, link) {
    return `<a class="ec-directory-item" href="${link}"><span class="ec-label">${action}</span><h3>${name}</h3><p>${copy}</p></a>`;
  }

  const layers = {
    sense: {label: 'Sense', title: 'Read an input.', copy: 'A button press can start with a simple question. Which moment should the object notice?', example: 'When I press the pin, choose the next card in my deck.', note: 'The final device will determine which physical inputs are available.'},
    memory: {label: 'Memory', title: 'Keep a little context.', copy: 'Decide what needs to carry over from one interaction to the next. A useful first project can remember just one thing.', example: 'Keep the card I chose so it is there when I come back.', note: 'The SDK release will define storage, permissions and connected services.'},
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
        <p>We’re building a toolkit to connect software agents to the objects people carry. Button gives that software a physical surface you can touch and wear.</p>
        <div class="ec-actions">${pageLink('Explore a browser play', playground, true)}${pageLink('Make a screen', '#/studio')}</div></div>
        <figure><img src="${assets}open-hardware.webp" alt="Exploded view of the Button reference design, with its glass, board and silver shell separated."></figure></header>
      <section class="ec-lab"><div class="ec-section-heading"><h2>An interaction, in three parts.</h2><p>Imagine a small deck of cards you can wear. How should the first press work?</p></div>
        <div class="ec-lab-wrap"><div class="ec-layer-controls" role="group" aria-label="Explore the interaction">
          ${Object.entries(layers).map(([key, layer], i) => `<button type="button" data-ec-layer="${key}" aria-pressed="${i === 0}">${layer.label}</button>`).join('')}
        </div><div class="ec-layer" aria-live="polite">${renderLayer('sense')}</div></div></section>
      <section class="ec-places"><div class="ec-section-heading"><h2>Developer access</h2><p>Start in the browser. Production firmware and device integration have a separate release path.</p></div>
        <dl class="ec-specs">
          <div><dt>Browser example</dt><dd>Stitch Clock runs locally. Read, edit and redistribute its HTML source under MIT.</dd><dd><a class="ec-link" href="${starter}" download="stitch-clock.html">Get the source<span aria-hidden="true">↓</span></a></dd></div>
          <div><dt>Firmware walkthrough</dt><dd>Select a sample, choose a demo device and follow the simulated install. A firmware file attached to an editor draft is represented by its metadata.</dd><dd>${pageLink('Read firmware guide', firmware)}</dd></div>
          <div><dt>Device SDK</dt><dd>Device connections, compatibility, SDK licensing and recovery instructions are in development. A public hardware release will include a versioned package and a supported-device list.</dd><dd>${pageLink('Developer enquiries', '#/contact?topic=collaboration')}</dd></div>
        </dl></section>
      <section class="ec-related"><div><p class="ec-label">Project notes</p><h2>Sugar At × TiDB</h2><p>With Little T, we’re exploring how a familiar character might sense and respond through a physical object.</p></div>${pageLink('Read the collaboration', '#/tidb', true)}</section>
      <section class="ec-lastlinks">${pageLink('Write an idea brief', '#/wish')}${pageLink('Open Source Community', '#/community')}</section>
    </article>`;
  }

  function renderTidb() {
    return `<article class="ec-page ec-partner">${subnav('tidb')}
      <header class="ec-partner-hero"><div class="ec-lead"><p class="ec-label">Collaborations</p><h1>Sugar At<br><em>× TiDB.</em></h1>
        <p>A character can live beyond a chat window. Together with TiDB, we’re exploring what it would mean to carry Little T on a piece of hardware.</p>
        <div class="ec-actions">${pageLink('Explore Agent Link', '#/agent-link', true)}</div></div>
        <figure><img src="${assets}tidb-study.webp" alt="A silver Button in a hand, with TiDB and the Sugar At signature on the back" fetchpriority="high"><figcaption>TiDB Button · studio artwork mockup</figcaption></figure></header>
      <section class="ec-project"><div><p class="ec-label">Character study · In development</p><h2>Little T.</h2><img class="ec-tidb-logo" src="assets/tidb-logo.svg" alt="TiDB"></div><div><p>Little T brings three pieces of this collaboration together. TiDB brings the character. Sugar At brings the physical form. Agent Link is the software we are developing to connect them.</p><p>We’re studying how that character could notice an input, remember part of an exchange and respond. Little T is currently a project in development.</p>
        ${pageLink('Visit TiDB', 'https://www.pingcap.com/')}</div></section>
      <section class="ec-places ec-partner-faq"><div class="ec-section-heading"><h2>Project questions</h2></div>
        <details><summary>How does Button fit in?</summary><p>The Button is Sugar At’s wearable screen and the first canvas for our community. The co-branded design above is a studio mockup. Little T explores what a connected hardware experience could do.</p></details>
        <details><summary>What can I build today?</summary><p>Make a screen in Studio, customize the open-source Stitch Clock, or prepare a play in the Playground editor. The hardware SDK and live installation flow are in development.</p>${pageLink('Open Source Community', '#/community')}</details>
        <details><summary>Can I bring a project to Sugar At?</summary><p>Share the character, material or interaction you want to build and what stage the project has reached.</p>${pageLink('Discuss a collaboration', '#/contact?topic=collaboration')}</details>
      </section></article>`;
  }

  function init(container) {
    if (!container) return;
    if (listeners.has(container)) listeners.get(container).abort();
    const controller = new AbortController();
    listeners.set(container, controller);
    window.SugarDevelopers?.init(container, controller.signal);
    container.addEventListener('click', event => {
      const filter = event.target.closest('[data-ec-filter]');
      if (filter) {
        let count = 0;
        for (const entry of container.querySelectorAll('[data-ec-kind]')) {
          entry.hidden = filter.dataset.ecFilter !== 'all' && filter.dataset.ecFilter !== entry.dataset.ecKind;
          if (!entry.hidden) count++;
        }
        for (const option of container.querySelectorAll('[data-ec-filter]')) option.setAttribute('aria-pressed', String(option === filter));
        container.querySelector('[data-ec-count]').textContent = count + (count === 1 ? ' example' : ' examples');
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
