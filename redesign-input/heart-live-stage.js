(() => {
  'use strict';
  const editions = [
    {id:'cherry', title:'Cherry Spin', line:'Make a four-beat loop.', guide:'Choose Record, then tap the two cherries for kick and clap.'},
    {id:'capsule', title:'Charm Capsule', line:'Build a chain of charms.', guide:'Turn the dial, or tap it three times. Open your capsule to find its charm.'},
    {id:'stars', title:'Star Stitch', line:'Stitch a lightning patch.', guide:'Start stitching and tap as the needle reaches the mark. Land three stitches.'}
  ];
  const root = '/assets/sugarbits/approved/';
  const cover = work => root + work.id + '/cover.webp';
  const detail = work => '#/play/' + work.id;

  function poster(work) {
    return '<button class="hls-cover" type="button" data-hls-start aria-label="Play ' + work.title + ' in the round screen">' +
      '<img src="' + cover(work) + '" alt="" loading="lazy"></button>';
  }
  function render() {
    const first = editions[0];
    return `<section class="hls" aria-labelledby="hls-heading" data-heart-stage>
      <div class="hls-intro"><p class="hh-kicker">The play library</p><h2 id="hls-heading">Touch &amp; Play.</h2><p>A Sugarbit is something your screen can do. Pick one and try it here.</p></div>
      <figure class="hls-plate">
        <div class="hls-art"><img class="hls-mark" src="/assets/heart-home/sugarbit.svg" alt="Sugarbit" loading="lazy"><div class="hls-screen" data-hls-screen>${poster(first)}</div></div>
        <figcaption><div><span class="hls-meta">Browser preview</span><strong data-hls-title>${first.title}</strong></div><button type="button" class="hls-run" data-hls-run>Play Sugarbit</button></figcaption>
        <div class="hls-tools" aria-label="Additional game controls" data-hp-player-tools></div>
      </figure>
      <div class="hls-library"><div class="hls-choices" role="group" aria-label="Choose a Sugarbit to play">
        ${editions.map((e,i)=>'<button class="hls-choice" type="button" data-hls-choice="'+e.id+'" aria-pressed="'+(i===0)+'"><img src="'+cover(e)+'" alt="" loading="lazy"><span><strong>'+e.title+'</strong><small>'+e.line+'</small></span><span class="hls-selection" aria-hidden="true"></span></button>').join('')}
      </div>
      <p class="hls-guide" data-hls-guide>${first.guide}</p>
      <div class="hls-links"><a data-hls-detail href="${detail(first)}">Open Cherry Spin</a><a href="#/play">All Sugarbits</a></div>
      <span class="sr-only" data-hls-status role="status"></span></div>
    </section>`;
  }
  function init(main) {
    const section = main.querySelector('[data-heart-stage]');
    if (!section) return;
    const screen = section.querySelector('[data-hls-screen]');
    const runner = section.querySelector('[data-hls-run]');
    const guide = section.querySelector('[data-hls-guide]');
    const link = section.querySelector('[data-hls-detail]');
    const tools = section.querySelector('[data-hp-player-tools]');
    const status = section.querySelector('[data-hls-status]');
    const choices = [...section.querySelectorAll('[data-hls-choice]')];
    let work = editions[0];

    function openPlayer(focusPlayer) {
      tools.replaceChildren();
      const frame = document.createElement('iframe');
      frame.dataset.hpIframe = '';
      frame.title = 'Play ' + work.title;
      frame.src = root + work.id + '/play.html?surface=button';
      frame.addEventListener('load', () => {
        if (!frame.isConnected) return;
        frame.contentWindow.postMessage({type:'sugarbit:get-controls'},location.origin);
        if (focusPlayer && !section.contains(document.activeElement)) frame.focus({preventScroll:true});
      },{once:true});
      screen.replaceChildren(frame);
      runner.textContent = 'Stop preview';
      status.textContent = work.title + ' is open. ' + work.guide;
      if (focusPlayer) frame.focus({preventScroll:true});
    }
    function stopPlayer() {
      screen.innerHTML = poster(work);
      tools.replaceChildren();
      runner.textContent = 'Play Sugarbit';
      status.textContent = work.title + ' preview stopped.';
    }
    section.addEventListener('click', event => {
      const pick = event.target.closest('[data-hls-choice]');
      if (pick) {
        work = editions.find(entry => entry.id === pick.dataset.hlsChoice);
        for (const choice of choices) choice.setAttribute('aria-pressed', String(choice === pick));
        guide.textContent = work.guide;
        link.href = detail(work);
        link.textContent = 'Open ' + work.title;
        section.querySelector('[data-hls-title]').textContent = work.title;
        if (screen.querySelector('iframe')?.title === 'Play ' + work.title) return;
        openPlayer(false);
        return;
      }
      if (event.target.closest('[data-hls-start]')) openPlayer(true);
      else if (event.target.closest('[data-hls-run]')) {
        if (screen.querySelector('iframe')) stopPlayer();
        else openPlayer(true);
      }
    });
  }
  window.HeartLiveStage = {render,init};
})();
