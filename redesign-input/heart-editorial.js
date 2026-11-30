/* Daily campaign sequences retain the frame order of the studio's original selections. */
(() => {
  'use strict';
  const campaigns = [
    {
      slug: 'paper-score', name: 'Paper Score', category: 'Studio studies', date: '21 November 2026',
      intro: 'Hold it to the light. Feed it through the music box. Roll it up for the walk home.',
      paper: '#bc967a', ink: '#371d18',
      shots: [[1, 'Held to the light', 'A long strip of punched paper unrolls beside a window against an oxblood wall.'], [2, 'One more hole', 'A pair of metal punch pliers meets the score. Paper dots gather on the red tabletop.'], [3, 'Turn the handle', 'A paper strip runs through a hand-cranked music box on the windowsill.'], [4, 'For the walk home', 'The rolled end of the paper score peeks from the chest pocket of a dark jacket.']]
    },
    {
      slug: 'half-cut', name: 'Half Cut', category: 'Screen stories', date: '19 November 2026',
      intro: '51.4% for you. 48.6% for me. The last redcurrant is up for grabs.',
      paper: '#bdc498', ink: '#252620',
      shots: [[1, 'Two trays', 'Two silver trays meet across a green table. A chocolate layer cake is split where their edges touch.'], [2, 'The score', 'The two slices and their percentages appear on a round Button pinned to a black waistcoat.'], [3, 'Your half', 'One hand passes the slice topped with redcurrants to a hand across the green table.'], [4, 'The last redcurrant', 'Two forks reach for the same small redcurrant on a nearly empty plate.']]
    },
    {
      slug: 'one-more', name: 'One More', category: 'Screen stories', date: '24 November 2026',
      intro: 'An X at the bottom of the setlist. Two sticks crossed. The bassist catches her eye. One more song.',
      paper: '#cbd3db', ink: '#192734',
      shots: [[1, 'One more', 'In the rehearsal room, the drummer crosses two drumsticks in front of her chest.'], [2, 'The setlist', 'A handwritten X at the bottom of the setlist rests against the amplifier.'], [3, 'On her pocket', 'The Button on the drummer’s shirt pocket carries the same pair of crossed sticks.'], [4, 'Back to the song', 'The drummer turns back to the kit while the bassist faces her across the rehearsal room.']]
    },
    {
      slug: 'lane-mate', name: 'Lane Mate', category: 'Screen stories', date: '24 November 2026', coverFrame: 4,
      intro: 'A lap with the blue fish at the bottom of the pool. Back on deck, it fits on her screen. She kept the white ring around its eye.',
      paper: '#b3e6de', ink: '#113d42',
      shots: [[1, 'In the same lane', 'A swimmer in a red cap floats beside a cobalt fish tiled into the pool floor.'], [2, 'A breath at the edge', 'Water ripples at the shoulders of a swimmer resting on the sunlit pool edge.'], [4, 'The white ring', 'Bands of reflected light cross the white tiles around the blue fish’s eye.'], [3, 'Back on deck', 'The fish reappears on the screen clipped to a dark swim bag beside the red cap.']]
    },
    {
      slug: 'wind-study', name: 'Wind Study', category: 'Screen stories', date: '19 November 2026',
      intro: 'Two faces. One pair of shades. On a silver jacket, a pigeon wears the sunglasses in a screen portrait from the Sugar Bit Who Am I?',
      paper: '#e2dfdb', ink: '#292522',
      shots: [[1, 'Two faces', 'A wearer turns towards the camera in a windswept silver jacket with a bright yellow screen.'], [2, 'Who Am I?', 'A pigeon wearing red sunglasses fills the round screen pinned to silver fabric.'], [3, 'Across the concrete', 'A figure in the silver coat crosses a pale, open courtyard.'], [4, 'After the walk', 'The silver coat hangs from a metal chair, with the little yellow portrait still visible.']]
    },
    {
      slug: 'whats-your-flavor', name: 'What’s Your Flavor?', category: 'Screen stories', date: '',
      intro: 'A bubble, a sip, a sour gummy and a lollipop. Watch the little face pinned to her chest as the flavors change.',
      paper: '#f1c5ce', ink: '#53202b',
      shots: [[1, 'Bubble gum', 'A woman blows a pink bubble in a red hoodie, with a matching face on the round screen.'], [2, 'Pink straw', 'She sips through a pink straw and glances to one side in a pale sweatshirt.'], [3, 'Sour gummy', 'She squints as she bites a green gummy, mirrored by the tiny expression pinned to her hoodie.'], [4, 'Lollipop', 'She closes her eyes and smiles over a pink lollipop, with a rosy screen face at her chest.']]
    },
    {
      slug: 'side-a', name: 'Side A', category: 'Screen stories', date: '',
      intro: 'The note said “Try side A.” She took it home. The record went into a paper bag. The little one stayed on her jacket.',
      paper: '#d8c2a4', ink: '#31281e',
      shots: [[1, 'Side A', 'A listener pulls a record from its sleeve, wearing a miniature record on her black jacket.'], [4, 'Staff pick', 'Two hands exchange a handwritten card at a record counter.'], [2, 'First listen', 'A hand lowers the stylus onto the record in the warm light of the shop.'], [3, 'Take it home', 'The listener leaves with a record in a paper bag and a round screen on her jacket.']]
    },
    {
      slug: 'coat-check', name: 'Coat Check', category: 'Screen stories', date: '22 November 2026',
      intro: '“Number 27, please.” Her screen matches the coat-check token. The lilac lining gives it away first.',
      paper: '#d9c8d7', ink: '#322437',
      shots: [[1, 'Number 27', 'A black overcoat with luminous violet lining carries a small round number 27.'], [2, 'The token', 'A pale number 27 token rests on a deep plum velvet counter.'], [3, 'The owner', 'A woman in a lilac shirt collects her black overcoat.'], [4, 'Closing time', 'An empty wooden hanger breaks a row of dark coats against plum curtains.']]
    },
    {
      slug: 'slow-move', name: 'Slow Move', category: 'House rules', date: '24 November 2026',
      intro: 'We benched the knight. The snail moves one square forward per turn. Our opponent put the coffee on.',
      paper: '#ddd4b8', ink: '#393421',
      shots: [[1, 'A new piece', 'A yellow glazed snail faces the dark wooden pieces on a chessboard.'], [2, 'The knight sits out', 'A wooden knight rests in the tissue-lined compartment of its case.'], [3, 'One square', 'A player moves the yellow snail across a single square on the board.'], [4, 'Waiting for a move', 'A seated player waits at the chessboard beside a yellow coffee cup.']]
    },
    {
      slug: 'nap-roll', name: 'Nap Roll', category: 'House rules', date: '23 November 2026',
      intro: 'She unpicked the six and stitched on a crescent. Her house rule? Roll the moon, take a nap.',
      paper: '#e6bd91', ink: '#3b2a1b',
      shots: [[1, 'The sixth side', 'An orange fabric die with a black crescent rests on grass under a tree.'], [2, 'Black thread', 'A needle and black thread trace the edge of a crescent sewn onto orange fabric.'], [3, 'Roll the moon', 'A person throws the soft orange die towards the grass.'], [4, 'House rule', 'A woman naps under a tree with the crescent die beside her cheek.']]
    },
    {
      slug: 'kiss-mark', name: 'Kiss Mark', category: 'Screen stories', date: '21 November 2026',
      intro: 'Red lipstick catches on the wire. We drew the kiss again, pixel by pixel, for the screen on her jacket.',
      paper: '#cbd7df', ink: '#24323e',
      shots: [[1, 'The mask', 'A smiling fencer in white holds a dark mask with a small red kiss on its mesh.'], [2, 'A kiss in wire', 'Tiny red points catch the grid of the black fencing mask.'], [3, 'A kiss in pixels', 'A red mark glows on a round black screen worn on the collar of a navy jacket.'], [4, 'After practice', 'A figure walks out of a brightly lit fencing hall with their kit.']]
    },
    {
      slug: 'plus-one', name: 'Plus One', category: 'Screen stories', date: '21 November 2026',
      intro: 'Mine wears his portrait. His reads “+1.” A table for two, by the sea.',
      paper: '#d7d3a7', ink: '#343521',
      shots: [[1, 'In the passenger seat', 'A white sighthound in a dark collar looks out of an olive-green car.'], [2, 'The sketch', 'A drawing of the dog lies on the car seat beside a pencil.'], [3, 'A portrait to wear', 'A round screen with the dog’s portrait sits on a dark shoulder strap.'], [4, 'A table for two', 'At the café, a dog’s white paws stand alongside a pair of black loafers.']]
    },
    {
      slug: 'off-court', name: 'Off Court', category: 'House rules', date: '20 November 2026',
      intro: 'By the time she reached the gate, she had the sideline in her hand. Next game, she draws it.',
      paper: '#d4d2c9', ink: '#2b2c26',
      shots: [[1, 'Loose sideline', 'A white sideline lifts from wet asphalt under a black slingback heel.'], [2, 'The loose end', 'A hand catches the loose end of a woven line near a black shoe.'], [3, 'Through the gate', 'Beyond the railing, a figure carries the white strip off the court.'], [4, 'After the rain', 'A pale woven trace rests on wet asphalt beside a reflection of the iron fence.']]
    },
    {
      slug: 'borrowed-wink', name: 'Borrowed Wink', category: 'Screen stories', date: '20 November 2026', coverFrame: 2,
      intro: 'Four strokes for a wink on the Button. Neither of us could keep a straight face. You keep mine. I’ll keep yours.',
      paper: '#efd081', ink: '#271f19',
      shots: [[1, 'The wink', 'A friend holds a Button with a hand-drawn eyelid over the eye of a smiling woman in burgundy.'], [2, 'Four strokes', 'Three eyelid sketches on folded yellow paper, held against a blue sweater.'], [3, 'Behind the curtain', 'Two friends laugh in a photo booth framed by a yellow curtain.'], [4, 'One for each of us', 'Two snapshots lie on the photo booth counter.']]
    },
    {
      slug: 'patch-shop', name: 'Patch Shop', category: 'Studio studies', date: '19 November 2026', coverFrame: 2,
      intro: 'A patch for your jacket. A patch for your code. Patch Shop, an imagined space by Sugar At.',
      paper: '#b9ac9a', ink: '#211c1a',
      shots: [[1, 'After dark', 'A bone-shaped cutout opens in a weathered metal shopfront.'], [2, 'The drawer', 'Bone patches, leopard cloth and gold thread fill a drawer in the workshop.'], [3, 'The stitch', 'Hands guide a sewing machine around a gold bone on black denim.'], [4, 'Worn', 'An embroidered gold bone sits between the shoulders of a dark denim jacket.']]
    }
  ];

  const assets = '/assets/';
  const storyHref = story => '#/campaigns/' + story.slug;
  const frameSrc = (story, shot) => `${assets}heart-campaigns/${story.slug}-${shot[0]}.webp`;
  function photo(src, alt, eager = false) {
    return `<img src="${src}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  }
  function dateLine(story) {
    return story.date ? `${story.category} · ${story.date}` : story.category;
  }
  function archivePlate(story) {
    const frame = story.shots.find(shot => shot[0] === story.coverFrame) || story.shots[0];
    return `<figure>${photo(frameSrc(story,frame),frame[2],true)}<figcaption><strong>${story.name}</strong><span>View ${story.shots.length} photographs</span></figcaption></figure>`;
  }

  function archive() {
    const lead = campaigns.find(story => story.slug === 'paper-score') || campaigns[0];
    const categories = ['All campaigns', ...new Set(campaigns.map(story => story.category))];
    return `<article class="he he-archive">
      <header class="he-intro"><div><p class="he-label">Sugar At Studio</p><h1>Campaigns<i>.</i></h1></div>
        <p>Four photographs to a story. A drawing you can wear, a game with new rules, or a glimpse into an imagined workshop.</p></header>
      <section class="he-editions" aria-label="Campaign archive">
        <div class="he-index"><div class="he-index-head">
          <div class="he-filters" role="group" aria-label="Filter campaigns">${categories.map((name,i)=>`<button type="button" data-he-filter="${name}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
          <p data-he-status role="status">${campaigns.length} campaigns</p>
        </div><nav class="he-list" aria-label="Photographic series">${campaigns.map(story => `<a href="${storyHref(story)}" data-he-category="${story.category}" data-he-series="${story.slug}"${story === lead ? ' data-he-selected' : ''}><strong>${story.name}</strong><span>${story.category}</span></a>`).join('')}</nav></div>
        <a class="he-display" data-he-plate="${lead.slug}" href="${storyHref(lead)}" aria-label="Open the ${lead.name} photo series">${archivePlate(lead)}</a>
      </section></article>`;
  }

  function shotFigure(story, index) {
    const shot = story.shots[index];
    return `<figure class="he-story-frame he-frame-${index+1}"><button type="button" class="he-enlarge" data-he-open="${index}" aria-haspopup="dialog" aria-label="Enlarge frame ${index+1}, ${shot[1]}">${photo(frameSrc(story,shot),shot[2],index===0)}<span class="he-zoom" aria-hidden="true">⤢</span></button><figcaption><span>Frame ${String(index+1).padStart(2,'0')}</span> ${shot[1]}</figcaption></figure>`;
  }
  // Each series leaves the visitor with a specific way into the rest of the studio.
  const storyActions = {
    'paper-score': ['Open the music Sugar Bit', '#/play/cherry'],
    'half-cut': ['Make a Sugar Bit with your own rules', '#/play/create'],
    'one-more': ['Play Knock Knock, a rhythm Sugar Bit', '#/play/knock'],
    'lane-mate': ['Crop a photograph for the Button', '#/darkroom'],
    'wind-study': ['Play Who Am I?', '#/play/who'],
    'whats-your-flavor': ['Put your own expression on the screen', '#/studio'],
    'side-a': ['Make a beat on Cherry Spin', '#/play/cherry'],
    'coat-check': ['Design a screen with your own number', '#/studio'],
    'slow-move': ['Make a game with your own rules', '#/play/create'],
    'nap-roll': ['See the stitched Button on a lapel', '#/lookbook?look=textile'],
    'kiss-mark': ['Make a round portrait in the Darkroom', '#/darkroom'],
    'plus-one': ['Make a photo strip with Plus One', '#/darkroom?roll=plus-one'],
    'off-court': ['Explore open-source plays', '#/community/source'],
    'borrowed-wink': ['Make a portrait from your own photo', '#/studio'],
    'patch-shop': ['Explore the craft archive', '#/craft']
  };

  const notes = [
    {name:'E', pitch:659.25, punched:[2,5]},
    {name:'D', pitch:587.33, punched:[1,4]},
    {name:'C', pitch:523.25, punched:[0]}
  ];
  const beats = 6;
  function scoreStrip() {
    const rows = notes.map((note,row) => `<div class="he-strip-row"><span aria-hidden="true">${note.name}</span>${Array.from({length:beats}, (_,beat) =>
      `<button type="button" data-he-hole="${row}-${beat}" aria-label="Note ${note.name}, beat ${beat+1}" aria-pressed="${note.punched.includes(beat)}"><i></i></button>`
    ).join('')}</div>`).join('');
    return `<section class="he-study he-score" aria-labelledby="he-study-title"><div><p class="he-label">From the paper study</p><h2 id="he-study-title" tabindex="-1">Leave a beat <em>blank.</em></h2><p>Punch a hole to add a note. Leave a column empty for a little silence.</p></div>
      <div class="he-score-instrument"><div class="he-score-paper" role="group" aria-label="Punch a six-beat score">${rows}<div class="he-strip-ticks" aria-hidden="true"><span></span>${Array.from({length:beats},(_,i)=>`<span>${i+1}</span>`).join('')}</div></div>
      <div class="he-score-tools"><button type="button" data-he-sound>Play my score</button><span role="status" data-he-score-status></span></div></div></section>`;
  }
  function plateStudy() {
    return `<section class="he-study he-cut" aria-labelledby="he-study-title"><div><p class="he-label">From the screen study</p><h2 id="he-study-title" tabindex="-1">Call your <em>half.</em></h2><p>Our cut came out 51.4 to 48.6. Move the cut to decide how much goes on each plate.</p></div><div class="he-cut-instrument">
      <label for="he-cut-slider">Divide the cake</label><div class="he-cut-readout"><p>Yours <strong data-he-yours>51.4%</strong></p><p>Mine <strong data-he-mine>48.6%</strong></p></div>
      <input type="range" id="he-cut-slider" min="0" max="100" value="51.4" step="0.1" aria-valuetext="51.4% for you, 48.6% for me">
      </div></section>`;
  }
  function bindCut(article) {
    const slider = article.querySelector('#he-cut-slider');
    slider.addEventListener('input', () => {
      const theirs = Number(slider.value).toFixed(1) + '%';
      const mine = (100 - Number(slider.value)).toFixed(1) + '%';
      article.querySelector('[data-he-yours]').textContent = theirs;
      article.querySelector('[data-he-mine]').textContent = mine;
      slider.setAttribute('aria-valuetext', theirs + ' for you, ' + mine + ' for me');
    });
  }
  function bindScore(article) {
    const holes = [...article.querySelectorAll('[data-he-hole]')];
    const status = article.querySelector('[data-he-score-status]');
    const play = article.querySelector('[data-he-sound]');
    let timer = 0;
    let audio = null;
    let beat = 0;
    let playing = false;
    const stop = (message) => {
      playing = false;
      clearTimeout(timer);
      if (audio) {
        if (audio.state !== 'closed') audio.close().catch(()=>{});
        audio = null;
      }
      holes.forEach(hole => hole.removeAttribute('data-current'));
      play.textContent = 'Play my score';
      status.textContent = message;
    };
    holes.forEach(hole => hole.addEventListener('click', () => {
      hole.setAttribute('aria-pressed', String(hole.getAttribute('aria-pressed') !== 'true'));
    }));
    function pluck(frequency) {
      if (!audio || audio.state !== 'running') return;
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      const now = audio.currentTime;
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001,now);
      gain.gain.exponentialRampToValueAtTime(.08,now+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,now+.36);
      tone.connect(gain).connect(audio.destination);
      tone.start(now);
      tone.stop(now+.38);
      tone.onended = () => {tone.disconnect(); gain.disconnect();};
    }
    function tick() {
      if (!article.isConnected || beat === beats) {
        stop(article.isConnected ? 'End of the strip.' : '');
        return;
      }
      holes.forEach(hole => {
        const [row,column] = hole.dataset.heHole.split('-').map(Number);
        hole.toggleAttribute('data-current',column === beat);
        if (column === beat && hole.getAttribute('aria-pressed') === 'true') pluck(notes[row].pitch);
      });
      beat += 1;
      timer = setTimeout(tick,440);
    }
    play.addEventListener('click', () => {
      if (playing) {stop('Stopped.'); return;}
      const Audio = window.AudioContext || window.webkitAudioContext;
      try { audio = Audio ? new Audio() : null; } catch { audio = null; }
      playing = true;
      play.textContent = 'Stop';
      status.textContent = audio ? 'Playing your six beats.' : 'Following the six beats in silence.';
      beat = 0;
      if (audio && audio.state !== 'running') {
        const current = audio;
        audio.resume().catch(()=>{}).then(() => {
          if (!playing || audio !== current) return;
          if (current.state !== 'running') status.textContent = 'Following the six beats in silence.';
          tick();
        });
      } else tick();
    });
  }

  function shareControl(story) {
    const url = '/journal/' + story.slug + '.html';
    return `<div class="he-share"><a class="he-share-button" href="${url}" data-he-share>Share this story</a>
      <span role="status" data-he-share-status></span>
      <div class="he-share-fallback" data-he-share-fallback hidden>
        <label for="he-permalink">Story link</label><input type="url" id="he-permalink" readonly>
        <a href="${url}">Open link</a>
      </div></div>`;
  }
  function bindShare(article, story) {
    const link = article.querySelector('[data-he-share]');
    const status = article.querySelector('[data-he-share-status]');
    const fallback = article.querySelector('[data-he-share-fallback]');
    link.addEventListener('click', async event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const url = new URL(link.getAttribute('href'), location.origin).href;
      fallback.hidden = true;
      status.textContent = '';
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({title:story.name + ' — Sugar At', text:story.intro, url});
          return;
        } catch (error) {
          if (error?.name === 'AbortError') return;
        }
      }
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(url);
          status.textContent = 'Story link copied.';
          return;
        } catch {}
      }
      fallback.hidden = false;
      const input = fallback.querySelector('input');
      input.value = url;
      input.focus();
      input.select();
      status.textContent = 'The story link is selected for copying.';
    });
  }

  function detail(story) {
    const next = campaigns[(campaigns.indexOf(story)+1)%campaigns.length];
    const [action,href] = storyActions[story.slug];
    const study = story.slug === 'paper-score' ? scoreStrip() : story.slug === 'half-cut' ? plateStudy() : '';
    const invitation = study ? `<button type="button" data-he-study-jump>${story.slug === 'paper-score' ? 'Punch a paper score' : 'Try your own split'}</button>` : '';
    return `<article class="he he-story" data-he-story="${story.slug}" style="--he-tone:${story.paper};--he-ink:${story.ink}"><header class="he-story-mast"><div class="he-story-tools"><a href="#/campaigns" class="he-back">All campaigns</a>${shareControl(story)}</div><div class="he-story-titles"><div><p class="he-label">${dateLine(story)}</p><h1>${story.name}</h1></div><div class="he-story-intro"><p>${story.intro}</p>${invitation}</div></div></header>
      <div class="he-photoessay">${story.shots.map((shot,index)=>shotFigure(story,index)).join('')}</div>
      ${study}
      <aside class="he-after"><a class="he-link" href="${href}">${action}</a></aside>
      <a class="he-end-link" href="${storyHref(next)}"><span>Next campaign</span><strong>${next.name}</strong></a>
      <dialog class="he-lightbox" aria-labelledby="he-viewer-title"><div class="he-viewer-head"><h2 id="he-viewer-title">${story.name}</h2><button type="button" data-he-close autofocus>Close ×</button></div><figure><img data-he-full-image alt=""><figcaption><strong data-he-caption aria-live="polite"></strong><span data-he-caption-copy></span></figcaption></figure>
      <div class="he-viewer-controls"><button type="button" data-he-step="-1" aria-label="Previous frame">Previous</button><button type="button" data-he-step="1" aria-label="Next frame">Next</button></div></dialog></article>`;
  }

  function init(main, page, id, query = '', restoringPosition = false) {
    if (page === 'vision') return window.SugarBrandAbout.init(main, 'about', 'vision', query, restoringPosition);
    const article = main.querySelector('.he');
    if (!article || article.dataset.heReady) return;
    article.dataset.heReady = 'true';
    if (page !== 'campaigns') return;
    const story = campaigns.find(item=>item.slug===id);
    if (!story) {
      const buttons = [...article.querySelectorAll('[data-he-filter]')];
      const rows = [...article.querySelectorAll('[data-he-series]')];
      const plate = article.querySelector('[data-he-plate]');
      function showPlate(row) {
        if (!row || row.dataset.heSeries === plate.dataset.hePlate) return;
        const chosen = campaigns.find(item => item.slug === row.dataset.heSeries);
        article.querySelector('[data-he-selected]')?.removeAttribute('data-he-selected');
        row.setAttribute('data-he-selected','');
        plate.dataset.hePlate = chosen.slug;
        plate.setAttribute('href', storyHref(chosen));
        plate.setAttribute('aria-label', 'Open the ' + chosen.name + ' photo series');
        plate.innerHTML = archivePlate(chosen);
      }
      rows.forEach(row => {
        row.addEventListener('pointerenter',event => {
          if (event.pointerType === 'mouse' || event.pointerType === 'pen') showPlate(row);
        });
        row.addEventListener('focus',() => showPlate(row));
      });
      buttons.forEach(button => button.addEventListener('click',() => {
        const active = button.dataset.heFilter;
        buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        rows.forEach(row => { row.hidden = active !== 'All campaigns' && row.dataset.heCategory !== active; });
        const visible = rows.filter(row => !row.hidden);
        showPlate(visible.find(row => row.dataset.heSeries === plate.dataset.hePlate) || visible[0]);
        article.querySelector('[data-he-status]').textContent = visible.length + (visible.length === 1 ? ' campaign' : ' campaigns');
      }));
      return;
    }
    bindShare(article, story);
    const jump = article.querySelector('[data-he-study-jump]');
    jump?.addEventListener('click', () => {
      const title = article.querySelector('#he-study-title');
      title.focus({preventScroll:true});
      title.scrollIntoView({block:'center'});
    });
    if (story.slug === 'paper-score') bindScore(article);
    if (story.slug === 'half-cut') bindCut(article);
    const dialog = article.querySelector('dialog');
    const image = dialog.querySelector('[data-he-full-image]');
    let index = 0;
    function syncFrame(frame) {
      if (!window.history?.replaceState || location.hash.split('?')[0] !== storyHref(story)) return;
      const params = new URLSearchParams(location.hash.split('?')[1] || '');
      if (frame) params.set('frame', String(frame)); else params.delete('frame');
      const tail = params.toString();
      history.replaceState(history.state, '', storyHref(story) + (tail ? '?' + tail : ''));
    }
    function show(indexToShow) {
      index = (indexToShow + story.shots.length) % story.shots.length;
      const shot = story.shots[index];
      image.src = frameSrc(story, shot); image.alt = shot[2];
      dialog.querySelector('[data-he-caption-copy]').textContent = shot[2];
      syncFrame(index + 1);
      dialog.querySelector('[data-he-caption]').textContent = `${index+1} / ${story.shots.length}  ·  ${shot[1]}`;
    }
    article.querySelectorAll('[data-he-open]').forEach(button=>button.addEventListener('click',()=>{
      show(Number(button.dataset.heOpen)); dialog.showModal();
    }));
    const requested = new URLSearchParams(query).get('frame');
    const fromFrameLink = requested && /^[1-9]\d*$/.test(requested) && Number(requested) <= story.shots.length;
    if (fromFrameLink) {
      show(Number(requested)-1);
      dialog.showModal();
    }
    dialog.addEventListener('close', () => {
      if (!article.isConnected || location.hash.split('?')[0] !== storyHref(story)) return;
      syncFrame(null);
      if (fromFrameLink) {
        const frame = article.querySelector(`[data-he-open="${index}"]`);
        frame?.focus({preventScroll:true});
        frame?.scrollIntoView({block:'center'});
      }
    });
    dialog.querySelector('[data-he-close]').addEventListener('click',()=>dialog.close());
    dialog.querySelectorAll('[data-he-step]').forEach(button=>button.addEventListener('click',()=>show(index+Number(button.dataset.heStep))));
    dialog.addEventListener('keydown',event=>{
      if (event.key==='ArrowLeft' || event.key==='ArrowRight') {event.preventDefault(); show(index + (event.key==='ArrowLeft'?-1:1));}
    });
    dialog.addEventListener('click',event=>{if(event.target === dialog) dialog.close();});
  }
  function render(page, id) {
    if (page === 'vision') return window.SugarBrandAbout.render();
    if (page !== 'campaigns') return '';
    const story = campaigns.find(item=>item.slug===id);
    return story ? detail(story) : archive();
  }
  window.HeartEditorial = {render, init, campaigns};
})();
