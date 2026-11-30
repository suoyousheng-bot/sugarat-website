(() => {
  'use strict';

  const platform = 'https://sugarat.ai/playground/';
  const safeName = value => value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function savedShelf() {
    const works = window.HeartPlay.savedWorks();
    if (!works.length) {
      return '<div class="md-empty"><p>Open a Sugar Bit’s full player and choose <strong>Save Sugar Bit</strong>. You can come back to it here.</p><a class="md-text" href="#/play">Find a Sugar Bit</a></div>';
    }
    return '<div class="md-plays">' + works.map(work =>
      '<a href="#/play/' + work.id + '">' + window.HeartPlay.screenPreview(work.id) + '<strong>' + safeName(work.name) + '</strong></a>'
    ).join('') + '</div>';
  }

  function render() {
    return `<article class="md-owner">
      <div class="md-manual">
        <header class="md-hero-copy"><p class="md-label">My Device · Owner’s guide</p>
          <h1>Your <em>Button.</em></h1>
          <p class="md-lead">Pin it to something you wear. A Sugar Bit is a little program for the screen. Try one in your browser, or follow the setup guide to install a published play on your Button.</p>
          <a class="md-return md-text" href="#/my-device/saved">My saved Sugar Bits</a>
        </header>
        <figure class="md-plate"><img src="/assets/brand-issue/pin-it-on.webp" alt="Hands pinning a Button with a dog portrait to a lavender cardigan." fetchpriority="high" width="1090" height="844">
          <figcaption>Button worn on a knit cardigan.</figcaption>
        </figure>
        <section class="md-setup" aria-labelledby="md-setup-title">
          <h2 id="md-setup-title" tabindex="-1">First-time setup</h2>
          <ol class="md-instructions">
            <li><div><h3>Install the launcher.</h3><p>Plug the Button into your computer with a USB data cable. In the official setup guide, choose “Connect a badge” and follow the prompts.</p></div></li>
            <li><div><h3>Connect to Wi-Fi.</h3><p>Follow the network setup on your Button.</p></div></li>
            <li><div><h3>Add your first play.</h3><p>Choose a published play in the official Playground and use its download code or install it over USB.</p></div></li>
          </ol>
          <div class="md-actions"><a class="md-solid" href="${platform}getting-started.html">Open the setup guide</a><a class="md-text" href="${platform}community.html">Browse published plays</a></div>
          <p class="md-browser-note" data-md-browser></p>
        </section>
      </div>
      <section class="md-notebook" aria-labelledby="md-saved-title">
        <div class="md-notebook-title"><p class="md-label">On this browser</p><h2 id="md-saved-title" tabindex="-1">Saved <em>Sugar Bits.</em></h2></div>
        <div data-md-saved>${savedShelf()}</div>
      </section>
      <nav class="md-directory" aria-label="More for your Button">
        <a href="#/studio"><strong>Design a screen</strong><span>Use a photo or drawing.</span></a>
        <a href="/playground/my-plays.html"><strong>My drafts</strong><span>Reopen a project saved in this browser.</span></a>
        <a href="#/button"><strong>Hardware guide</strong><span>Explore the Button and its Shell.</span></a>
        <a href="#/contact?topic=support"><strong>Device support</strong><span>Write to the studio about your Button.</span></a>
      </nav>
    </article>`;
  }

  function init(main, page, id, query, restoringPosition) {
    main.querySelector('[data-md-browser]').textContent = navigator.serial
      ? 'The setup guide opens on sugarat.ai. Your browser supports USB setup.'
      : 'For USB setup, open the guide in Chrome or Edge on a desktop computer.';
    const shelf = main.querySelector('[data-md-saved]');
    let prior = savedShelf();
    window.HeartPlay.watchSaved(shelf, () => {
      const next = savedShelf();
      if (next !== prior) { prior = next; shelf.innerHTML = next; }
    });
    if (restoringPosition || (id !== 'saved' && id !== 'setup')) return;
    const target = main.querySelector('#md-' + id + '-title');
    requestAnimationFrame(() => {
      if (target?.isConnected) {
        target.focus({preventScroll: true});
        target.scrollIntoView({block: 'start'});
      }
    });
  }
  window.SugarDevice = {render, init};
})();
