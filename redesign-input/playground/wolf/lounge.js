// The original sofa performance uses one native decoder. Only the live iris is
// composited in the browser, on its measured lens contour at presentation time.
(() => {
  'use strict';
  const screen = document.getElementById('screen');
  const mat = document.getElementById('loungeMat');
  const canvas = document.getElementById('loungeShot');
  const context = canvas.getContext('2d');
  const movie = document.createElement('video');
  movie.muted = movie.defaultMuted = movie.playsInline = true;
  movie.setAttribute('playsinline', '');
  movie.setAttribute('aria-hidden', 'true');
  movie.disablePictureInPicture = true;
  movie.preload = 'auto';
  mat.insertBefore(movie, canvas);

  const duration = 7583;
  const hidden = () => document.hidden || Boolean(window.wolfHidden);
  const ease = (a, b, x) => {
    const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const phase = f => f < 96 ? 'approach' : f < 120 ? 'jump' : f < 130 ? 'rebound' : f < 149 ? 'jump' : f < 173 ? 'land' : 'seated';
  let track, paths, resources, blobURL, sourcePixels = 720;
  let stage = 'portrait', wasSofa = false, ticket = 0, playTicket = -1, playAttempt = 0;
  let mediaTime = 0, frameTime = null, frameHandle = null, framesDrawn = 0;
  let lastMedia = -1, progressAt = 0, leaveAt = 0, leaveAlpha = 0;
  let amount = 0, footprint, lastEyeFrame = -1, eyeRevision = -1, eyeVisible = false;
  let error = null, lastRigWeight = 0, rigRelease = -Infinity, releaseWeight = 0, rigFrame = 76;
  const sampleIndex = () => !track ? 0 : Math.min(track.samples.length - 1,
    Math.max(0, Math.round((frameTime ?? mediaTime) * track.fps)));
  const sourceFrame = () => track?.samples[sampleIndex()][0] ?? 76;

  function clearEye() {
    if (context && footprint) context.clearRect(...footprint);
    footprint = null;
    eyeVisible = false;
    lastEyeFrame = -1;
    eyeRevision = -1;
  }

  function opacity(value) {
    if (value === amount) return;
    amount = value;
    mat.style.opacity = String(value);
    screen.classList.toggle('lounge-own', value > 0);
    if (value === 0) clearEye();
  }

  function cancelFrame() {
    if (frameHandle != null) movie.cancelVideoFrameCallback?.(frameHandle);
    frameHandle = null;
  }

  function listenForFrames(turn) {
    if (!movie.requestVideoFrameCallback || frameHandle != null || hidden()) return;
    frameHandle = movie.requestVideoFrameCallback((_, info) => {
      frameHandle = null;
      if (turn !== ticket || !wasSofa || hidden() || stage !== 'playing') return;
      frameTime = info.mediaTime;
      framesDrawn++;
      listenForFrames(turn);
    });
  }

  function discardMedia() {
    resources = null;
    track = paths = null;
    if (blobURL) {
      const oldURL = blobURL;
      blobURL = null;
      movie.removeAttribute('src');
      movie.load();
      URL.revokeObjectURL(oldURL);
    }
  }

  function choosePixels() {
    const connection = navigator.connection;
    const slow = connection?.saveData || /(^|-)2g$|^3g$/.test(connection?.effectiveType ?? '');
    const width = screen.getBoundingClientRect().width * (window.devicePixelRatio || 1);
    const mobile = matchMedia('(pointer: coarse)').matches;
    return slow || (mobile && width > 0 && width <= 480) ? 480 : 720;
  }

  async function get(url, type, signal) {
    const response = await fetch(url, {signal});
    if (!response.ok) throw new Error('Sofa media unavailable (' + response.status + ')');
    return response[type]();
  }

  function warm() {
    if (window.WolfSkin?.id === 'pink') return;
    if (resources) return resources;
    sourcePixels = choosePixels();
    const path = sourcePixels === 480 ? 'variants/black-sofa-480.mp4' : 'variants/black-sofa.mp4';
    // Finish the transfer before revealing the shot. A slow connection keeps
    // the responsive portrait onscreen rather than freezing a half-loaded jump.
    const abort = new AbortController();
    const deadline = setTimeout(() => abort.abort(), 20000);
    resources = Promise.all([get(path, 'blob', abort.signal), get('variants/black-sofa-track.json', 'json', abort.signal)])
      .then(([blob, data]) => {
        if (data.samples.length !== 364 || !data.outlines?.length) throw new Error('Sofa eye track unavailable');
        track = data;
        paths = new Map();
        blobURL = URL.createObjectURL(blob.type === 'video/mp4' ? blob : new Blob([blob], {type:'video/mp4'}));
        movie.src = blobURL;
        movie.load();
        return true;
      }).catch(reason => {
        discardMedia();
        if (wasSofa) recover(reason.message);
        return false;
      }).finally(() => clearTimeout(deadline));
    return resources;
  }

  function startPlayback(turn) {
    if (turn !== ticket || !wasSofa || hidden() || !track || playTicket === turn ||
        (stage !== 'loading' && stage !== 'playing')) return;
    playTicket = turn;
    const attempt = ++playAttempt;
    let playing;
    try { playing = movie.play(); } catch (reason) { recover(reason.message); return; }
    Promise.resolve(playing).then(() => {
      if (turn !== ticket || hidden() || playTicket !== turn || attempt !== playAttempt) return;
      stage = 'playing';
      progressAt = performance.now();
      listenForFrames(turn);
    }).catch(reason => {
      if (turn !== ticket || hidden() || playTicket !== turn || attempt !== playAttempt) return;
      recover(reason.message);
    });
  }

  function begin(stamp) {
    ticket++;
    const turn = ticket;
    wasSofa = true;
    stage = 'loading';
    error = null;
    mediaTime = 0;
    frameTime = null;
    lastMedia = -1;
    framesDrawn = 0;
    playTicket = -1;
    rigRelease = -Infinity;
    progressAt = stamp;
    cancelFrame();
    opacity(0);
    clearEye();
    warm()?.then(ok => {
      if (!ok || turn !== ticket || !wasSofa) return;
      movie.currentTime = 0;
      startPlayback(turn);
    });
  }

  function retreat(stamp, nextStage) {
    const wasLoading = stage === 'loading';
    ticket++;
    playTicket = -1;
    stage = nextStage;
    leaveAlpha = amount;
    leaveAt = stamp;
    rigRelease = wasLoading ? -Infinity : stamp;
    releaseWeight = lastRigWeight;
    movie.pause();
    cancelFrame();
  }

  function recover(message) {
    if (stage !== 'loading' && stage !== 'playing') return;
    error = message || 'Sofa playback interrupted';
    retreat(performance.now(), 'recovered');
  }

  movie.addEventListener('error', () => {
    if (!blobURL || !movie.error) return;
    recover('Sofa decoder error ' + movie.error.code);
    discardMedia();
  });

  function advance(stamp, mode, start) {
    if (mode !== 'sofa') {
      if (wasSofa && (stage === 'loading' || stage === 'playing')) retreat(stamp, 'return');
      wasSofa = false;
      return stamp - start;
    }
    if (!wasSofa) begin(stamp);
    if (stage === 'recovered' || stage === 'return') return duration + 1;
    if (hidden()) return Math.min(duration - 1, mediaTime * 1000);
    if (stage === 'playing') {
      mediaTime = movie.currentTime || 0;
      if (movie.ended) {
        retreat(stamp, 'return');
        return duration + 1;
      }
      const shown = frameTime ?? mediaTime;
      if (shown > lastMedia + .0001) {
        if (!movie.requestVideoFrameCallback) framesDrawn++;
        lastMedia = shown;
        progressAt = stamp;
      }
      if (stamp - progressAt > 2000) recover('Sofa decoder stopped advancing');
    } else if (stamp - progressAt > (track ? 4000 : 15000)) {
      recover('Sofa media startup timeout');
    }
    return stage === 'recovered' ? duration + 1 : Math.min(duration - 1, mediaTime * 1000);
  }

  function covered(mode) {
    return mode === 'sofa' && stage === 'playing' && amount >= .999 &&
      mediaTime > .18 && mediaTime < 7.20;
  }

  function prepare(pose, stamp, mode) {
    let weight = 0;
    if (mode === 'sofa' && stage === 'playing') {
      rigFrame = sourceFrame();
      if (mediaTime < .65) weight = ease(0, .11, mediaTime);
      else if (mediaTime > 6.8) weight = ease(6.8, 7.24, mediaTime);
    } else if (rigRelease > -Infinity) {
      weight = releaseWeight * (1 - ease(0, 220, stamp - rigRelease));
    }
    lastRigWeight = weight;
    return weight > .001 && window.WolfLoungeRig ? window.WolfLoungeRig.prepare(pose, rigFrame, weight) : pose;
  }

  function drawEye() {
    if (!track || !context) return;
    const index = sampleIndex();
    const revision = window.GrayEye?.revision ?? 0;
    if (index === lastEyeFrame && revision === eyeRevision) return;
    clearEye();
    lastEyeFrame = index;
    eyeRevision = revision;
    const row = track.samples[index], art = window.GrayEye?.texture?.();
    if (!art || row.length !== 8 || !track.outlines[row[1]]?.length) return;
    let path = paths.get(row[1]);
    if (!path) {
      path = new Path2D();
      for (const points of track.outlines[row[1]]) {
        if (!points.length) continue;
        path.moveTo(...points[0]);
        for (let i = 1; i < points.length; i++) path.lineTo(...points[i]);
        path.closePath();
      }
      paths.set(row[1], path);
    }
    const [, , x, y, a, b, c, d] = row;
    const scale = canvas.width / 360;
    const rx = Math.abs(a) + Math.abs(c), ry = Math.abs(b) + Math.abs(d);
    footprint = [(x - rx) * scale - 2, (y - ry) * scale - 2, 2 * rx * scale + 4, 2 * ry * scale + 4];
    context.save();
    context.setTransform(a * scale, b * scale, c * scale, d * scale, x * scale, y * scale);
    context.clip(path, 'evenodd');
    context.drawImage(art, -1, -1, 2, 2);
    context.restore();
    eyeVisible = true;
  }

  function paint(stamp) {
    if (stage === 'playing' && movie.readyState >= 2) {
      const t = (frameTime ?? mediaTime) * 1000;
      opacity(ease(0, 160, t) * (1 - ease(7250, duration - 24, t)));
      if (amount > 0) drawEye();
    } else if (stage === 'return' || stage === 'recovered') {
      const fade = 1 - ease(0, 180, stamp - leaveAt);
      opacity(leaveAlpha * fade);
      if (!fade && !wasSofa) stage = 'portrait';
    }
  }

  function visibility() {
    if (hidden()) {
      playTicket = -1;
      movie.pause();
      cancelFrame();
    } else if (wasSofa && (stage === 'loading' || stage === 'playing')) {
      progressAt = performance.now();
      startPlayback(ticket);
    }
  }
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('wolf-visibility', visibility);

  function reset() {
    ticket++;
    wasSofa = false;
    playTicket = -1;
    movie.pause();
    cancelFrame();
    clearEye();
    opacity(0);
    stage = 'portrait';
    mediaTime = 0;
    frameTime = null;
    rigRelease = -Infinity;
    lastRigWeight = 0;
    error = null;
  }
  const nativeQ=new Int8Array(Uint8Array.from(atob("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"),c=>c.charCodeAt(0)).buffer);
  const nativeInv=new Float32Array(nativeQ.length/10);
  for(let i=0;i<nativeInv.length;i++)nativeInv[i]=1/Math.hypot(...nativeQ.slice(i*10,i*10+4));
  let lastCandidate=-1;
  function nativeMatch(pose,candidates){
    if(lastRigWeight<.001||!pose?.q||!candidates?.length){lastCandidate=-1;return null;}
    const q=pose.q,w=pose.weights;let index=0,min=Infinity;
    for(const j of candidates){
      const k=j*10,d=Math.abs((q[0]*nativeQ[k]+q[1]*nativeQ[k+1]+q[2]*nativeQ[k+2]+q[3]*nativeQ[k+3])*nativeInv[j]);
      let score=Math.max(0,1-d)*8;
      for(let n=0;n<6;n++){const diff=(w[n]||0)-nativeQ[k+4+n]/127;score+=diff*diff*(n===0||n===5?.014:.009);}
      if(j===lastCandidate)score-=.00008;
      if(score<min){min=score;index=j;}
    }
    lastCandidate=index;return index;
  }
  window.WolfLounge = {
    reset, warm, advance, covered, prepare, paint, sourceFrame, nativeMatch,
    phase: () => phase(sourceFrame()),
    get pending() { return stage === 'loading'; },
    get state() {
      return {stage, active:amount > 0, amount, owns:amount > 0, mediaTime,
        sourceFrame:sourceFrame(), phase:phase(sourceFrame()), framesDrawn, eyeVisible,
        sourcePixels, panelPixels:canvas.width, error};
    }
  };
})();
