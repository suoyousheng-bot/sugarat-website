(() => {
  'use strict';

  const archive = '/assets/heart-campaigns/';
  const rolls = {
    'lane-mate': {
      title: 'Lane Mate',
      frames: [
        {file: 'lane-mate-1', title: 'Two swimmers', alt: 'A red swim cap beside a cobalt fish tiled on the pool floor.'},
        {file: 'lane-mate-4', title: 'The white ring', alt: 'Reflected light and a white eye on a blue tile fish.'},
        {file: 'lane-mate-3', title: 'Back on deck', alt: 'A red cap and a round fish screen on a dark swim bag.'}
      ]
    },
    'plus-one': {
      title: 'Plus One',
      frames: [
        {file: 'plus-one-1', title: 'Passenger seat', alt: 'A white sighthound looks out the window of an olive-green car.'},
        {file: 'plus-one-2', title: 'The sketch', alt: 'A pencil and a drawing of the dog on a car seat.'},
        {file: 'plus-one-4', title: 'A table for two', alt: 'White paws and black loafers sit next to each other at the café.'}
      ]
    }
  };
  function rollFromQuery(query) {
    const requested = new URLSearchParams(query).get('roll');
    return Object.hasOwn(rolls, requested) ? requested : 'lane-mate';
  }
  const negativeUrl = shot => archive + shot.file + '.webp';
  const outputSize = 900;
  const rollDrafts = new Map();
  const refreshView = new WeakMap();
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  function render(query = (window.location?.hash || '').split('?')[1] || '') {
    const slug = rollFromQuery(query);
    const roll = rolls[slug];
    const cameraRoll = roll.frames;
    return `<article class="dr17" data-dr17 data-dr-roll="${slug}">
      <header class="dr17-head"><div><a href="#/play/create">Create your own</a><h1>Photo Darkroom.</h1></div>
      <p>Three photos, one round screen. Crop a face, turn it indigo, then run the three frames together.</p></header>
      <div class="dr17-work">
        <figure class="dr17-proof">
          <div class="dr17-stage">
            <div class="dr17-plate-label"><span>Button preview</span><span data-dr-count>Frame 1 / 3</span></div>
            <div class="dr17-body"><img class="dr17-hardware" src="/assets/edition-stories/screen.webp" width="1389" height="1380" alt="">
              <canvas class="dr17-screen" width="600" height="600" role="img" aria-label="Round screen preview, ${cameraRoll[0].title}" tabindex="0" aria-describedby="dr17-move"></canvas>
            </div>
            <div class="dr17-stage-base"><span data-dr-proof-name>${cameraRoll[0].title}</span><button type="button" data-dr-play aria-pressed="false" disabled>Play strip</button></div>
          </div>
          <figcaption><span id="dr17-move">Drag the image to frame it. Use arrow keys for small moves.</span>
            <a href="#/campaigns/${slug}">See the ${roll.title} shoot</a></figcaption>
        </figure>
        <section class="dr17-desk" aria-label="Edit photo strip">
          <div class="dr17-film-label"><h2>Your film strip</h2><span>Choose a frame</span></div>
          <div class="dr17-film" role="group" aria-label="Select a frame">${cameraRoll.map((frame,i) => `<button type="button" data-dr-slot="${i}" aria-pressed="${i === 0}" aria-label="Frame ${i + 1}, ${frame.title}"><span class="dr17-thumb"><img src="${negativeUrl(frame)}" width="96" height="96" alt=""><canvas width="112" height="112" aria-hidden="true"></canvas></span><span>0${i + 1}</span></button>`).join('')}</div>
          <div class="dr17-photo"><button type="button" class="dr17-upload" data-dr-upload>Use my photo</button><input class="dr17-input" aria-label="Choose a replacement photograph" type="file" accept="image/jpeg,image/png,image/webp"><p>JPG, PNG or WebP, up to 16 MB.<br>Edits stay in this tab until you refresh.</p></div>
          <fieldset class="dr17-method"><legend>Print treatment</legend><div><button type="button" data-dr-method="color" aria-pressed="true">Original color</button><button type="button" data-dr-method="indigo" aria-pressed="false">Indigo print</button></div></fieldset>
          <div class="dr17-crop"><label for="dr17-scale">Crop scale <output data-dr-scale-label for="dr17-scale">100%</output></label><input id="dr17-scale" type="range" min="100" max="300" step="5" value="100"><button type="button" class="dr17-reset" data-dr-restore>Restore this frame</button></div>
          <div class="dr17-export"><button type="button" class="dr17-primary" data-dr-strip disabled>Save photo strip</button><button type="button" data-dr-face disabled>Save round frame</button></div>
          <p class="dr17-file-note">Round frames export as 900 × 900 px PNG artwork with transparent corners. For software that runs on the Button, <a href="#/play">explore Sugar Bits</a>.</p>
          <p class="dr17-status" role="status" aria-live="polite"></p>
        </section>
      </div>
    </article>`;
  }

  function newCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  // Bound rendering work before drawing a high-resolution camera file or applying a print treatment.
  function makeNegative(image) {
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!width || !height) throw new Error('Empty image');
    const scale = Math.min(1, 1600 / Math.max(width, height));
    const canvas = newCanvas(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    ctx.fillStyle = '#f4f0e7';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  function indigoPrint(source) {
    const print = newCanvas(source.width, source.height);
    const ctx = print.getContext('2d', {willReadFrequently: true});
    ctx.drawImage(source, 0, 0);
    const pixels = ctx.getImageData(0, 0, print.width, print.height);
    const rgb = pixels.data;
    for (let i = 0; i < rgb.length; i += 4) {
      const luma = (rgb[i] * .299 + rgb[i + 1] * .587 + rgb[i + 2] * .114) / 255;
      const tone = clamp((luma - .035) / .93, 0, 1);
      const mix = tone * tone * (3 - 2 * tone);
      const middle = 4 * mix * (1 - mix);
      rgb[i] = 11 + 236 * mix - 37 * middle;
      rgb[i + 1] = 31 + 213 * mix - 21 * middle;
      rgb[i + 2] = 85 + 146 * mix + 17 * middle;
    }
    ctx.putImageData(pixels, 0, 0);
    return print;
  }

  function cropBounds(frame) {
    const source = frame.negative;
    const side = Math.min(source.width, source.height) / frame.zoom;
    return {side, maxX: source.width - side, maxY: source.height - side};
  }

  function drawRound(ctx, frame, left, top, size) {
    if (!frame.negative) return;
    if (frame.method === 'indigo' && !frame.print) frame.print = indigoPrint(frame.negative);
    const source = frame.method === 'indigo' ? frame.print : frame.negative;
    const {side, maxX, maxY} = cropBounds(frame);
    ctx.save();
    ctx.beginPath();
    ctx.arc(left + size / 2, top + size / 2, size / 2, 0, 2 * Math.PI);
    ctx.clip();
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, maxX * frame.x, maxY * frame.y, side, side, left, top, size, size);
    ctx.restore();
  }

  function bind(container = document) {
    const root = container.matches?.('[data-dr17]') ? container : container.querySelector('[data-dr17]');
    if (!root || root.dataset.ready) return;
    const roll = rolls[root.dataset.drRoll] || rolls['lane-mate'];
    const cameraRoll = roll.frames;
    root.dataset.ready = 'true';
    const get = selector => root.querySelector(selector);
    const all = selector => Array.from(root.querySelectorAll(selector));
    const screen = get('.dr17-screen');
    const play = get('[data-dr-play]');
    const upload = get('.dr17-input');
    const scale = get('#dr17-scale');
    const status = get('.dr17-status');
    const slots = all('[data-dr-slot]');
    if (!rollDrafts.has(roll)) {
      const frames = cameraRoll.map(shot => ({
        title: shot.title, description: shot.alt, zoom: 1, x: .5, y: .5, method: 'color',
        negative: null, print: null, revision: 0, busy: false, original: true
      }));
      rollDrafts.set(roll, {selected: 0, frames});
    }
    const draft = rollDrafts.get(roll);
    const frames = draft.frames;
    let selected = draft.selected;
    let playing = false;
    let timer;
    let drag;
    let pickIndex = 0;
    const note = message => { status.textContent = message; };

    function paint(canvas, frame) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawRound(ctx, frame, 0, 0, canvas.width);
    }

    function showFrame(index, announce) {
      const frame = frames[index];
      paint(screen, frame);
      screen.setAttribute('aria-label', 'Round screen preview. ' + frame.description);
      get('[data-dr-count]').textContent = 'Frame ' + (index + 1) + ' / 3';
      get('[data-dr-proof-name]').textContent = frame.title;
      if (announce) note('Editing frame ' + (index + 1) + ', ' + frame.title + '.');
    }

    function refresh() {
      const frame = frames[selected];
      showFrame(selected, false);
      slots.forEach((slot, i) => {
        slot.setAttribute('aria-pressed', String(i === selected));
        slot.setAttribute('aria-label', 'Frame ' + (i + 1) + ', ' + frames[i].title);
        paint(slot.querySelector('canvas'), frames[i]);
        slot.querySelector('img').hidden = Boolean(frames[i].negative);
      });
      all('[data-dr-method]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.drMethod === frame.method));
        button.disabled = !frame.negative || frame.busy;
      });
      scale.value = Math.round(frame.zoom * 100);
      scale.disabled = !frame.negative || frame.busy;
      get('[data-dr-scale-label]').textContent = scale.value + '%';
      get('[data-dr-upload]').setAttribute('aria-label', 'Use my photo for frame ' + (selected + 1));
      get('[data-dr-restore]').disabled = frame.original && frame.zoom === 1 && frame.x === .5 && frame.y === .5 && frame.method === 'color' && !frame.busy && !!frame.negative;
      get('[data-dr-face]').disabled = !frame.negative || frame.busy;
      const complete = frames.every(f => f.negative && !f.busy);
      get('[data-dr-strip]').disabled = !complete;
      play.disabled = !complete;
      play.setAttribute('aria-pressed', String(playing));
      play.textContent = playing ? 'Stop strip' : 'Play strip';
    }

    function stop() {
      clearTimeout(timer);
      if (!playing) return;
      playing = false;
      refresh();
    }

    function readFrame(index, url, localFile) {
      const frame = frames[index];
      const revision = ++frame.revision;
      frame.busy = true;
      refresh();
      const image = new Image();
      function finish(success) {
        if (localFile) URL.revokeObjectURL(url);
        if (frame.revision !== revision) return;
        frame.busy = false;
        if (success) {
          try {
            const base = makeNegative(image);
            Object.assign(frame, {
              negative: base, print: null, zoom: 1, x: .5, y: .5, method: 'color',
              original: !localFile,
              title: localFile ? 'Your photograph' : cameraRoll[index].title,
              description: localFile ? 'Your photograph, frame ' + (index + 1) + '.' : cameraRoll[index].alt
            });
            if (localFile) note('Your photo is ready in frame ' + (index + 1) + '.');
          } catch { success = false; }
        }
        if (!success) note('This photograph could not be opened. Choose another JPG, PNG or WebP.');
        // A local photo may finish decoding while its source shoot is open.
        const current = root.isConnected ? root : document.querySelector('[data-dr17]');
        if (current?.dataset.drRoll === root.dataset.drRoll) refreshView.get(current)?.();
      }
      image.onload = () => finish(true);
      image.onerror = () => finish(false);
      image.src = url;
    }

    function runStrip() {
      if (playing) { stop(); return; }
      playing = true;
      refresh();
      let index = 0;
      function advance() {
        if (!root.isConnected || document.hidden || index === frames.length) {
          stop();
          return;
        }
        showFrame(index++, false);
        timer = setTimeout(advance, 1100);
      }
      advance();
    }

    function move(deltaX, deltaY) {
      const frame = frames[selected];
      if (!frame.negative || frame.busy) return;
      const {side, maxX, maxY} = cropBounds(frame);
      if (maxX > 0) frame.x = clamp(frame.x - deltaX * side / maxX, 0, 1);
      if (maxY > 0) frame.y = clamp(frame.y - deltaY * side / maxY, 0, 1);
      refresh();
    }

    function exportImage(strip) {
      stop();
      const sheet = newCanvas(strip ? 720 : outputSize, strip ? 1900 : outputSize);
      const ctx = sheet.getContext('2d');
      if (strip) {
        ctx.fillStyle = '#eceee6';
        ctx.fillRect(0, 0, sheet.width, sheet.height);
        ctx.fillStyle = '#1b3358';
        ctx.font = '600 44px "Barlow Condensed", Arial, sans-serif';
        ctx.fillText('SUGAR AT', 52, 76);
        ctx.font = '24px "Instrument Sans", Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('Photo Darkroom', 668, 76);
        ctx.textAlign = 'left';
        frames.forEach((frame, i) => {
          const y = 112 + i * 575;
          drawRound(ctx, frame, 106, y, 508);
          ctx.fillStyle = '#1b3358';
          ctx.font = '22px "Instrument Sans", Arial, sans-serif';
          ctx.fillText('0' + (i + 1), 52, y + 496);
        });
        ctx.fillRect(52, 1816, 616, 2);
        ctx.fillText('Design, Craft, Code', 52, 1860);
      } else {
        drawRound(ctx, frames[selected], 0, 0, outputSize);
      }
      const filename = strip ? 'sugar-at-photo-strip.png' : 'sugar-at-round-frame-' + (selected + 1) + '.png';
      sheet.toBlob(blob => {
        if (!blob) { note('The image could not be saved. Please try again.'); return; }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        if (root.isConnected) note(strip ? 'Your three-frame photo strip is ready as a PNG.' : 'Your round frame is ready as a transparent PNG.');
      }, 'image/png');
    }

    root.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      if (button === play) { runStrip(); return; }
      stop();
      if (button.hasAttribute('data-dr-slot')) {
        selected = Number(button.dataset.drSlot);
        draft.selected = selected;
        refresh();
        showFrame(selected, true);
      } else if (button.hasAttribute('data-dr-upload')) {
        pickIndex = selected;
        upload.click();
      } else if (button.hasAttribute('data-dr-method')) {
        frames[selected].method = button.dataset.drMethod;
        refresh();
      } else if (button.hasAttribute('data-dr-restore')) {
        readFrame(selected, negativeUrl(cameraRoll[selected]));
        note('Restoring the original ' + roll.title + ' photograph for frame ' + (selected + 1) + '.');
      } else if (button.hasAttribute('data-dr-strip')) {
        exportImage(true);
      } else if (button.hasAttribute('data-dr-face')) {
        exportImage(false);
      }
    });
    upload.addEventListener('change', () => {
      const file = upload.files[0];
      upload.value = '';
      if (!file) return;
      if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 16 * 1024 * 1024) {
        note('Choose a JPG, PNG or WebP up to 16 MB.');
        return;
      }
      note('Opening frame ' + (pickIndex + 1) + '…');
      readFrame(pickIndex, URL.createObjectURL(file), file);
    });
    scale.addEventListener('input', () => {
      const zoom = clamp(Number(scale.value) / 100, 1, 3);
      stop();
      const frame = frames[selected];
      if (!frame.negative || frame.busy) return;
      const before = cropBounds(frame);
      const centerX = frame.x * before.maxX + before.side / 2;
      const centerY = frame.y * before.maxY + before.side / 2;
      frame.zoom = zoom;
      const after = cropBounds(frame);
      frame.x = after.maxX ? clamp((centerX - after.side / 2) / after.maxX, 0, 1) : .5;
      frame.y = after.maxY ? clamp((centerY - after.side / 2) / after.maxY, 0, 1) : .5;
      refresh();
    });
    screen.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !frames[selected].negative) return;
      stop();
      drag = {x:event.clientX, y:event.clientY, id:event.pointerId};
      screen.setPointerCapture(event.pointerId);
    });
    screen.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      const side = screen.getBoundingClientRect().width;
      if (!side) return;
      move((event.clientX - drag.x) / side, (event.clientY - drag.y) / side);
      drag.x = event.clientX;
      drag.y = event.clientY;
    });
    screen.addEventListener('lostpointercapture', () => { drag = null; });
    const arrows = {ArrowLeft:[-.025,0], ArrowRight:[.025,0], ArrowUp:[0,-.025], ArrowDown:[0,.025]};
    screen.addEventListener('keydown', event => {
      const step = arrows[event.key];
      if (!step) return;
      event.preventDefault();
      stop();
      move(...step);
    });
    refreshView.set(root, refresh);
    refresh();
    cameraRoll.forEach((shot, i) => {
      if (!frames[i].negative && !frames[i].busy) readFrame(i, negativeUrl(shot));
    });
  }
  window.SugarDarkroom = {render, bind, init: bind};
})();
