/* Playground adapter for the approved Sugarat silicone wolf companion. */
(() => {
  'use strict';
  const screen = document.getElementById('screen');
  const stage = document.getElementById('stage');
  const assembly = document.getElementById('assembly');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const localOrigin = location.origin;
  const embedded = parent !== window;
  const finish = new URLSearchParams(location.search).get('finish');
  const fixedFinish = embedded && ['lime','pink','blue'].includes(finish) ? finish : '';
  if (fixedFinish) window.wolfHidden = true;
  const limit = (value, min = -1, max = 1) => Math.min(max, Math.max(min, value));
  const signal = type => window.dispatchEvent(new CustomEvent('wolf-head-react', {detail: {type}}));

  // JPEGs remain individually decodable. Fetch each six-frame neighborhood once
  // and keep a small LRU so rapid changes of direction do not duplicate requests.
  const chunks = new Map();
  window.WolfMedia = {
    async frame(series, index, offsets) {
      const group = Math.floor(index / 6);
      const key = series + '-' + group;
      let job = chunks.get(key);
      if (job) {
        chunks.delete(key);
      } else {
        job = fetch('media/' + key + '.bin').then(response => {
          if (!response.ok) throw new Error('Frame group unavailable');
          return response.blob();
        }).catch(error => { if (chunks.get(key) === job) chunks.delete(key); throw error; });
      }
      chunks.set(key, job);
      if (chunks.size > 12) chunks.delete(chunks.keys().next().value);
      const chunk = await job;
      const base = offsets[group * 6];
      return chunk.slice(offsets[index] - base, offsets[index + 1] - base, 'image/jpeg');
    }
  };
  window.WolfLoadLounge = () => {
    if (window.WolfSkin?.id !== 'pink') return window.WolfLounge?.warm();
  };
  // A desktop hover can prepare a full performance before a long press.
  screen.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !window.wolfHidden) window.WolfLoadLounge();
  }, {passive: true});

  // Use the original rig's 閉嘴 / 張嘴 blend shapes to anticipate, open, snap,
  // and settle. The low-power take was baked from these same model shapes.
  const biteTimes = [0,75,145,230,310,370,415,650];
  const jaw = [0,0,.22,.78,1,.19,0,0];
  const biteCanvas = document.getElementById('bite-fallback');
  const biteContext = biteCanvas.getContext('2d');
  let biteFrames = null, oldBite = -1;
  function biteProgress(age) {
    if (!(age >= 0 && age < 700)) return null;
    let i = 0;
    while (i < biteTimes.length - 1 && age >= biteTimes[i + 1]) i++;
    const j = Math.min(i+1,biteTimes.length-1);
    const f = limit((age-biteTimes[i]) / (biteTimes[j]-biteTimes[i] || 1),0,1);
    const eased = f*f*(3-2*f);
    return {weight: jaw[i]+(jaw[j]-jaw[i])*eased, id: f>.5?j:i};
  }
  window.WolfBite = {
    prepare() {
      if (window.WolfSkin?.id==='pink' || window.GrayLive?.ready || biteFrames) return;
      biteFrames = biteTimes.map((_, i) => {
        const image = new Image(); image.src = 'bite/' + i + '.webp'; return image;
      });
    },
    pose(pose, age) {
      const phase = biteProgress(age);
      if (!phase) return;
      const blend = Math.min(age / 80,1, Math.max(0,(700-age)/80));
      const w = pose.weights;
      for (let i=0;i<w.length;i++) {
        const goal = i===5 ? phase.weight : i===0 ? 1-phase.weight : 0;
        w[i] += (goal - w[i])*blend;
      }
    },
    fallback(age, use) {
      const phase = use && biteProgress(age);
      const frame = phase && biteFrames?.[phase.id];
      if (!frame?.complete || !frame.naturalWidth) {
        if (oldBite >= 0) {biteCanvas.style.visibility='hidden';oldBite=-1;}
        return;
      }
      if (phase.id !== oldBite) {
        biteContext.drawImage(frame,0,0,biteCanvas.width,biteCanvas.height);
        oldBite = phase.id; biteCanvas.style.visibility='visible';
      }
    }
  };

  const hit = document.createElement('div');
  hit.id = 'shell-hit';
  hit.setAttribute('aria-hidden','true');
  assembly.prepend(hit);
  let drag = null, held = false, holdTimer = 0, frameRequest = 0;
  let viewportActive = !fixedFinish, shellVisible = true, keyboardFocus = false;
  function syncFrameActivity() {
    if (!fixedFinish) return;
    const hidden = !(viewportActive || (shellVisible && (drag || keyboardFocus)));
    if (hidden===Boolean(window.wolfHidden)) return;
    window.wolfHidden=hidden;
    if (hidden) {
      goalX=goalY=rotateX=rotateY=0;
      stage.style.setProperty('--rotate-x','0deg');
      stage.style.setProperty('--rotate-y','0deg');
      window.SugaratCase?.reset();
    }
    window.dispatchEvent(new Event('wolf-visibility'));
  }
  let rotateX = 0, rotateY = 0, goalX = 0, goalY = 0, last = 0;
  function rotate(now) {
    frameRequest = 0;
    const delta = last ? Math.min(50,now-last) : 16; last=now;
    const amount = 1-Math.exp(-delta/(drag?44:115));
    rotateX += (goalX-rotateX)*amount; rotateY += (goalY-rotateY)*amount;
    const anyRotation = Math.abs(rotateX)+Math.abs(rotateY)>.12;
    const rigOwns = anyRotation && window.SugaratCase?.pose(rotateY*Math.PI/180,rotateX*Math.PI/180,0,window.WolfSkin?.id || 'lime');
    if (!anyRotation) window.SugaratCase?.reset();
    stage.style.setProperty('--rotate-x',(rigOwns?0:rotateX).toFixed(2)+'deg');
    stage.style.setProperty('--rotate-y',(rigOwns?0:rotateY).toFixed(2)+'deg');
    if (Math.abs(rotateX-goalX)+Math.abs(rotateY-goalY)>.04) frameRequest=requestAnimationFrame(rotate);
    else last=0;
  }
  window.addEventListener('sugarat:case-ready',()=>{ if (!frameRequest && (drag || Math.abs(rotateX)+Math.abs(rotateY)>.12)) frameRequest=requestAnimationFrame(rotate); });
  window.addEventListener('wolf-variant-change',()=>{window.SugaratCase?.reset();steerCase(0,0);});
  function steerCase(x,y) {
    if (reduced.matches) return;
    goalX=x;goalY=y;
    if (!frameRequest) frameRequest=requestAnimationFrame(rotate);
  }
  function aimAt(e) {
    const b=screen.getBoundingClientRect();
    const nx=(e.clientX-b.left-b.width/2)/Math.max(1,innerWidth*.44);
    const ny=(e.clientY-b.top-b.height/2)/Math.max(1,innerHeight*.47);
    window.SugaratGaze?.(limit(nx),limit(ny));
  }
  window.addEventListener('pointerdown', e=>{
    if (e.button!==0 || !e.isPrimary || drag || !(e.target===hit || screen.contains(e.target))) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,caseOnly:e.target===hit,moved:false};
    syncFrameActivity();
    if (!drag.caseOnly) return;
    held=false;
    try { hit.setPointerCapture(e.pointerId); } catch {}
    signal('contact'); aimAt(e);
    holdTimer=setTimeout(()=>{ if(drag && !drag.moved) {held=true;signal('hold');} },480);
  },true);
  window.addEventListener('pointermove',e=>{
    if(!e.isPrimary) return;
    if (drag && e.pointerId===drag.id) {
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if (Math.hypot(dx,dy)>8) {
        if(!drag.moved) { window.SugaratCase?.prepare();if(drag.caseOnly) signal('drag'); }
        clearTimeout(holdTimer); drag.moved=true;
        const side=Math.max(150,stage.getBoundingClientRect().width);
        steerCase(limit(-dy/side*43,-20,20),limit(dx/side*56,-28,28));
      }
    }
    if (!screen.contains(e.target) && (drag || e.pointerType!=='touch')) aimAt(e);
  },{passive:true});
  function release(e) {
    if (!drag || e.pointerId!==drag.id) return;
    clearTimeout(holdTimer);
    if (drag.caseOnly) {
      signal('contactend');
      if (held) signal('release');
      if (!held && !drag.moved && e.type==='pointerup') window.WolfCompanion?.tap();
    }
    drag=null;held=false;steerCase(0,0);syncFrameActivity();
  }
  window.addEventListener('pointerup',release,true);
  window.addEventListener('pointercancel',release,true);
  screen.addEventListener('focus',()=>{ keyboardFocus=screen.matches(':focus-visible');syncFrameActivity(); });
  screen.addEventListener('blur',()=>{ keyboardFocus=false;syncFrameActivity(); });
  screen.addEventListener('keydown', e=>{
    if (e.repeat) return;
    if (e.key.toLowerCase()==='l') { e.preventDefault();signal('hold'); }
  });
  window.addEventListener('message',event=>{
    if (!embedded || event.source!==parent || event.origin!==localOrigin) return;
    const msg=event.data;
    if (!msg || typeof msg!=='object') return;
    if (msg.type==='sugarat:wolf:look' && !drag && Number.isFinite(msg.x) && Number.isFinite(msg.y)) {
      window.SugaratGaze?.(limit(msg.x),limit(msg.y));
    }
    if (msg.type==='sugarat:wolf:variant' && typeof msg.variant==='string' && (!fixedFinish || msg.variant===fixedFinish)) window.WolfSkin?.select(msg.variant);
    if (fixedFinish && msg.type==='sugarat:wolf:focus') screen.focus({preventScroll:true});
    if (fixedFinish && msg.type==='sugarat:wolf:react' && !window.wolfHidden) {
      if (msg.action==='tap') window.WolfCompanion?.tap();
      else if (msg.action==='hold') { signal('hold');signal('release'); }
    }
    if (msg.type==='sugarat:wolf:active' && typeof msg.active==='boolean') {
      viewportActive=msg.active;
      shellVisible=msg.shellVisible ?? msg.active;
      syncFrameActivity();
    }
  });
  // Events inside a frame do not bubble onto the page. Let the other visible
  // devices follow this pointer as well, at most once per animation frame.
  if (fixedFinish) {
    let sample, scheduled = false;
    function share(event) {
      if (!event.isPrimary || window.wolfHidden || !innerWidth || !innerHeight) return;
      sample = {
        type:'sugarat:wolf:pointer',
        x:limit(event.clientX / innerWidth,0,1),y:limit(event.clientY / innerHeight,0,1),
        contact:sample?.contact === true || event.type==='pointerdown'
      };
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        if (!window.wolfHidden) parent.postMessage(sample,localOrigin);
        sample = undefined;
      });
    }
    window.addEventListener('pointermove',share,{passive:true});
    window.addEventListener('pointerdown',share,{capture:true,passive:true});
  }
  // Keep gallery navigation on the empty surround. A drag that begins on
  // silicone or glass belongs to the device, even if the finger leaves it.
  let swipe;
  window.addEventListener('pointerdown',e=>{
    if (!embedded || !e.isPrimary || e.button!==0 || e.target===hit || screen.contains(e.target)) return;
    swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
    try {e.target.setPointerCapture(e.pointerId);} catch {}
  },true);
  window.addEventListener('pointerup',e=>{
    if (e.pointerId!==swipe?.id) return;
    const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;
    if (Math.abs(dx)>=34 && Math.abs(dx)>Math.abs(dy)*1.5) {
      parent.postMessage({type:'sugarat:wolf:step',direction:dx<0?1:-1},localOrigin);
    }
  },true);
  window.addEventListener('pointercancel',()=>{swipe=null;},true);
  window.addEventListener('blur',()=>{swipe=null;});
  window.addEventListener('load',()=>{
    if (embedded && localOrigin!=='null') parent.postMessage({type:'sugarat:wolf:ready'},localOrigin);
  });
})();
