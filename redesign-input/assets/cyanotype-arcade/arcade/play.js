(async () => {
  'use strict';
  const byId = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const meta = SugarArcadeCatalog.find(g=>g.id===params.get('game'));
  if (!meta || !['roof','who','guest','bar','zoom'].includes(meta.id)) {location.replace('/#/play');return;}
  const embed = document.documentElement.classList.contains('embedded');
  const face=byId('face'), canvas=byId('game'), ctx=canvas.getContext('2d',{alpha:false});
  const overlay=byId('overlay'), message=byId('feedback'), controls=byId('commands');
  const isObject=Array.isArray(meta.steps);
  const cover=byId('object-cover'), guide=byId('guide-screen');
  let covered=isObject&&!(embed&&params.get('start')==='1'), guiding=false;
  const prefix='sugarbit.arcade.v1.'+meta.id+'.';
  const fallback=new Map(), heldKeys=new Set();
  const actionScreen=byId('action-screen');
  const read=(key,def)=>{try{const value=localStorage.getItem(prefix+key);return value===null?(fallback.get(key)??def):JSON.parse(value);}catch{return fallback.get(key)??def;}};
  const write=(key,value)=>{fallback.set(key,value);try{localStorage.setItem(prefix+key,JSON.stringify(value));}catch{}};
  document.title=meta.name+' · '+meta.zh+' — Sugarbit Studio';
  document.documentElement.style.setProperty('--card-paper',meta.paper);document.documentElement.style.setProperty('--card-ink',meta.ink);
  byId('eng-name').textContent=meta.name;byId('zh-name').textContent=meta.zh;byId('genre').textContent=meta.genre;
  byId('story').textContent=meta.story;byId('verb').textContent=meta.action;byId('how').textContent=meta.how;byId('keys').textContent=meta.keyHint;
  canvas.setAttribute('aria-label',meta.name+' game screen. '+meta.action);
  byId('open-button').href='/#/play/'+meta.id;
  byId('return-link').href='/#/play';
  byId('return-link').textContent='All Sugarbits';
  if(isObject){
    byId('object-poster').src='art/'+meta.id+'.webp';
    byId('how').hidden=true;byId('inline-steps').hidden=false;byId('guide-button').hidden=false;
    for(const node of [byId('inline-steps'),byId('guide-steps')]){
      for(const step of meta.steps){const li=document.createElement('li');li.textContent=step;node.append(li);}
    }
    byId('written-guide').hidden=false;
    byId('written-guide').open=!window.matchMedia?.('(max-width: 650px)').matches;
    const pins=window.SugarButtonPins;
    if(!embed&&pins){
      const button=byId('pin-button');
      function refreshPin(){
        const saved=pins.has(meta.id);
        button.setAttribute('aria-pressed',String(saved));
        button.textContent=saved?'Added · Remove':'Add to My Button';
      }
      button.hidden=false;refreshPin();pins.on(refreshPin);
      button.onclick=()=>{
        const wanted=!pins.has(meta.id);
        if(!pins.set(meta.id,wanted))message.textContent='Could not save in this browser. Please try again.';
        else message.textContent=wanted?'Added to My Button.':'Removed from My Button.';
        refreshPin();
      };
    }
  }
  const mark=new Image();mark.src='../assets/brand/sugar-at.svg';
  const fetchGame=new Promise((ok,bad)=>{const el=document.createElement('script');el.src='games/'+meta.id+'.js';el.onload=ok;el.onerror=bad;document.head.append(el);});
  window.SugarArcadeGames ||= {};
  try{await Promise.all([mark.decode(),fetchGame]);}catch{byId('overlay-title').textContent='Game could not load';byId('overlay-copy').textContent='Tap below to reload this game.';addOverlay('Reload',()=>location.reload());overlay.hidden=false;return;}
  let frame=0, last=0, activePointer=null, keyHeld=null, paused=false, result=null, peeking=false, soundOn=read('audio',false),audio;
  function addOverlay(label,handler){const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=handler;byId('overlay-actions').append(button);}
  function drawMark(c,x,y,width,options={}){
    if(!Number.isFinite(width)||width<=0)return;
    const height=width*mark.naturalHeight/mark.naturalWidth;
    c.save();c.translate(x,y);if(options.angle)c.rotate(options.angle);
    c.globalAlpha*=Math.max(0,Math.min(1,options.alpha??1));
    c.drawImage(mark,-width/2,-height/2,width,height);c.restore();
  }
  function setSoundUI(){byId('sound').textContent='Sound '+(soundOn?'on':'off');byId('sound').setAttribute('aria-pressed',String(soundOn));}
  function unlock(){if(!soundOn)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;audio ||= new A();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}}
  function tone(kind) {
    if(!soundOn||!audio||audio.state!=='running')return;
    const freq={jump:470,win:780,miss:150,perfect:880,cherry:960,bumper:525,ice:740,cap:590,flipper:244,collect:660,match:720,flip:360,end:160,save:620};
    const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
    osc.type=meta.id==='roof'?'triangle':'sine';const f=freq[kind]||390;
    osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(f*.73,t+.08);
    gain.gain.setValueAtTime(.0005,t);gain.gain.exponentialRampToValueAtTime(.048,t+.006);gain.gain.exponentialRampToValueAtTime(.0005,t+.10);
    osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.12);osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
  const duo=window.SugarArcadePort?.mount(meta.id);
  if(embed&&duo)covered=false;
  let controlsDirty=true, expanded=false, paintBoost=0;
  const api={
    duo,
    describe(s){canvas.setAttribute('aria-label',s);},
    announce(s){controlsDirty=true;paintBoost=.65;message.textContent=s;if(embed)byId('wear-status').textContent=s;},
    stats(a,b){
      controlsDirty=true;
      if(byId('p-stat').textContent!==String(a))byId('p-stat').textContent=a;
      if(byId('s-stat').textContent!==String(b))byId('s-stat').textContent=b;
    },
    end(data){result=data;peeking=false;const prev=Number(read('best',0))||0;if(data.score>prev)write('best',data.score);showOverlay();},
    get:read,set:write,sound:tone,rng:Math.random,mark:drawMark
  };
  const game=window.SugarArcadeGames[meta.id](api);
  function focusMenu(){byId('overlay-actions').querySelector('button')?.focus({preventScroll:true});}
  function blockFace(block){canvas.inert=block||covered||!overlay.hidden;cover.inert=block;overlay.inert=block;}
  function openActions(){refreshControls();cancelInput();blockFace(true);actionScreen.hidden=false;byId('action-select').focus({preventScroll:true});}
  function closeActions(){actionScreen.hidden=true;blockFace(false);focusMenu();}
  byId('action-run').onclick=()=>{const key=byId('action-select').value;closeActions();resume();act(key);};
  byId('action-back').onclick=closeActions;
  function enterGame(){covered=false;guiding=false;guide.hidden=true;cover.hidden=true;last=0;syncOverlay();requestTick();canvas.focus({preventScroll:true});}
  function showGuide(){
    if(!isObject)return;cancelInput();guiding=true;blockFace(true);if(frame)cancelAnimationFrame(frame);frame=0;
    byId('guide-close').textContent=covered?'Play':'Back';byId('face-menu').hidden=true;guide.hidden=false;byId('guide-close').focus({preventScroll:true});
  }
  function closeGuide(start=true){guiding=false;guide.hidden=true;blockFace(false);if(covered&&start)enterGame();else if(covered){syncOverlay();byId('face-guide').focus({preventScroll:true});}else{last=0;syncOverlay();requestTick();if(!overlay.hidden)focusMenu();else canvas.focus({preventScroll:true});}}
  byId('face-start').onclick=enterGame;byId('face-guide').onclick=showGuide;byId('guide-button').onclick=showGuide;byId('guide-close').onclick=()=>closeGuide();
  function inspecting(){const s=game.getState?.()||{};return !!(s.gallery||s.viewing||s.mode==='closet');}
  function restart(){blockFace(false);actionScreen.hidden=true;covered=false;guiding=false;guide.hidden=true;cover.hidden=true;cancelInput();result=null;peeking=false;paused=false;last=0;game.resume?.();game.start();syncOverlay();requestTick();canvas.focus({preventScroll:true});}
  function pause(){if(result||paused)return;cancelInput();paused=true;game.pause?.();showOverlay();if(frame)cancelAnimationFrame(frame);frame=0;}
  function resume(){paused=false;game.resume?.();last=0;syncOverlay();requestTick();canvas.focus({preventScroll:true});}
  function showOverlay(){
    byId('overlay-title').textContent=result?result.title:'Pause';
    byId('overlay-copy').textContent=result?result.detail:meta.zh;
    byId('overlay-actions').replaceChildren();
    if(result){addOverlay('Play again',restart);}
    else{addOverlay('Resume',resume);if(isObject){addOverlay('How to play',showGuide);if(embed)addOverlay('Actions',openActions);}}
    for(const [name,label] of meta.commands)if(['keep','view','closet'].includes(name) && (result||(embed&&!isObject)))addOverlay(label,()=>act(name));
    if(!result&&embed){
      if(isObject)addOverlay(soundOn?'Mute sound':'Enable sound',()=>{byId('sound').click();showOverlay();});
      addOverlay('Restart',restart);
    }
    overlay.hidden=false;canvas.inert=true;byId('face-menu').hidden=true;focusMenu();
    byId('pause').textContent=paused?'Resume':'Pause';
  }
  function syncOverlay(){
    cover.hidden=!covered;guide.hidden=!guiding;canvas.inert=covered||guiding||!actionScreen.hidden;
    byId('input-tools').hidden=covered;
    byId('guide-button').hidden=covered||!isObject;
    byId('pause').hidden=covered;byId('restart').hidden=covered;
    if(covered||guiding){overlay.hidden=true;byId('face-menu').hidden=true;return;}
    if((paused||result)&&!peeking){showOverlay();return;}
    overlay.hidden=true;byId('face-menu').hidden=!embed;byId('pause').textContent=paused?'Resume':'Pause';
  }
  function act(name){
    if(guiding)return;if(covered)enterGame();paintBoost=.65;
    unlock();const special=['view','keep','closet','back','wear'].includes(name);
    const wasPeeking=peeking;
    if(!special && paused && !peeking)return;
    if(!special && result && !peeking)return;
    if(special&&paused && name!=='keep'){paused=false;game.resume?.();last=0;}
    game.command?.(name);if(result||special||wasPeeking)peeking=inspecting();
    if(meta.id==='jelly'&&result&&wasPeeking&&!peeking&&game.getState().mode==='slide')result=null;
    if(name==='keep'&&result)byId('overlay-copy').textContent=message.textContent;
    else syncOverlay();
    draw();requestTick();
  }
  function afterInput(){
    controlsDirty=true;paintBoost=.65;
    if(inspecting()){peeking=true;return;}
    if(!peeking)return;
    peeking=false;
    if(meta.id==='jelly'&&result&&game.getState().mode==='slide')result=null;
    syncOverlay();
  }
  function exitEmbedded(){
    if (embed && parent!==window) parent.postMessage({type:'sugar-arcade-back'},location.origin);
    else location.href='/#/play/'+meta.id;
  }
  function pointerCoords(e){const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*400/b.width,(e.clientY-b.top)*400/b.height];}
  function cancelInput(){game.cancel?.();if(activePointer!==null&&canvas.hasPointerCapture?.(activePointer))canvas.releasePointerCapture(activePointer);activePointer=null;keyHeld=null;heldKeys.clear();}
  canvas.addEventListener('pointerdown',e=>{
    if(covered||guiding||!overlay.hidden||activePointer!==null||e.isPrimary===false||e.button!==0)return;
    e.preventDefault();canvas.focus({preventScroll:true});unlock();activePointer=e.pointerId;canvas.setPointerCapture?.(e.pointerId);game.press?.(...pointerCoords(e));afterInput();requestTick();
  });
  canvas.addEventListener('pointermove',e=>{if(e.pointerId===activePointer){e.preventDefault();game.move?.(...pointerCoords(e));}});
  canvas.addEventListener('pointerup',e=>{if(e.pointerId!==activePointer)return;activePointer=null;game.release?.(...pointerCoords(e));afterInput();if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);requestTick();});
  canvas.addEventListener('pointercancel',cancelInput);canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===activePointer)cancelInput();});
  const accepts=k=>[' ','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k);
  document.addEventListener('keydown',e=>{
    if(!actionScreen.hidden||guiding){
      const dialog=guiding?guide:actionScreen;
      if(e.key==='Tab'){
        const items=[...dialog.querySelectorAll('button,select')],i=items.indexOf(document.activeElement);
        if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===items.length-1)){e.preventDefault();items[e.shiftKey?items.length-1:0].focus();}
      }
      if(e.key==='Escape'){e.preventDefault();if(guiding)closeGuide(false);else closeActions();}
      return;
    }
    if(e.key==='Escape'){if(e.target.closest('input,textarea,[contenteditable="true"]'))return;e.preventDefault();if(guiding){closeGuide();return;}if(covered){if(embed)exitEmbedded();return;}if(peeking){act(meta.id==='socks'?'closet':'view');}else if(embed){exitEmbedded();}else if(paused)resume();else if(!result)pause();return;}
    if(guiding||!overlay.hidden||!accepts(e.key)||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('button,a,input,select,textarea,[contenteditable="true"]'))return;
    e.preventDefault();if(e.repeat)return;if(covered){enterGame();return;}unlock();heldKeys.add(e.key);
    if(e.key===' '||e.key==='Enter'){if(keyHeld)return;keyHeld=e.key;
      if(meta.id==='roof'||meta.id==='soda'||meta.id==='pop')game.key(e.key,true);else act('primary');
    }else game.key?.(e.key,true);
    afterInput();requestTick();
  });
  document.addEventListener('keyup',e=>{
    if(!heldKeys.delete(e.key))return;
    if(e.key===keyHeld)keyHeld=null;
    if(!covered&&!guiding&&overlay.hidden&&actionScreen.hidden){game.key?.(e.key,false);afterInput();}
  });
  // Keep command order stable for the paired-screen bridge. Labels follow the current turn.
  const stageActions={
    who:{
      choose:{left:'Previous',primary:'Seal identity',right:'Next'},pass:{primary:'Reveal outward'},
      wear:{left:'Yes',primary:'Make a guess',right:'No'},guess:{primary:'Reveal answer'},
      reveal:{left:'Correct',primary:'Swap players',right:'Missed it'},done:{primary:'Next round'}
    },
    secret:{
      choose:{left:'Previous mission',primary:'Seal',right:'Next mission'},sealed:{primary:'Ready to reveal'},
      confirm:{left:'Cancel',right:'Confirm reveal'},open:{primary:'Next mission'}
    },
    guest:{
      door:{left:'Turn away',right:'Admit',view:'Photo album'},photo:{primary:'Next night',view:'View album'},
      album:{left:'Previous',primary:'Back to door',right:'Next'}
    },
    fold:{
      draw:{preset:'Idea stroke',undo:'Undo',clear:'Clear',primary:'Fold section',view:'Sketchbook'},
      pass:{primary:'Take over / Unfold'},complete:{primary:'Draw another',keep:'Save to album',view:'Sketchbook'},
      gallery:{left:'Previous',primary:'Back',right:'Next',remove:'Remove drawing'}
    },
    ink:{
      select:{left:'Previous',right:'Next',primary:'Start tracing',view:'Flash book'},
      trace:{primary:'Trace assist'},wear:{primary:'Draw another',send:'Send print',view:'Flash book'},
      pass:{primary:'Take over / Open'},receive:{primary:'Accept and wear',view:'Skip'},
      view:{left:'Previous',right:'Next',primary:'Wear this',send:'Send print',view:'Back'}
    },
    pop:{
      heat:{primary:'Auto heat',view:'Style rack'},pass:{primary:'Take over',view:'Style rack'},
      burst:{primary:'See hairstyle'},show:{primary:'Next batch',view:'Style rack'},
      closet:{left:'Previous style',primary:'Back',right:'Next style'}
    }
  };
  const extraKeys={half:['rotateLeft','rotateRight','left','right'],zoom:['left','up','down','right'],fold:['clear','view','remove']};
  const extraLabels={half:'Adjust cut',zoom:'Move view',fold:'More actions'};
  const controlsByKey=new Map();
  for(const [key,label] of meta.commands){
    const button=document.createElement('button'),option=document.createElement('option');
    button.type='button';button.textContent=label;
    if(meta.id==='chain'&&['up','down','left','right'].includes(key)){
      button.className='direction';button.setAttribute('aria-label',{up:'Up',down:'Down',left:'Left',right:'Right'}[key]);
    }
    button.onclick=()=>{act(key);if(overlay.hidden&&!guiding)canvas.focus({preventScroll:true});};
    option.value=key;option.textContent=label;byId('action-select').append(option);
    controlsByKey.set(key,{button,option,label});controls.append(button);
  }
  function refreshControls(){
    if(!controlsDirty)return;
    controlsDirty=false;
    const state=isObject?game.getState?.()||{}:{};
    const stage=state.mode||state.phase;
    const active=stageActions[meta.id]?.[stage];
    const resultOnly=meta.id==='half'&&stage==='result'||meta.id==='zoom'&&state.found;
    const mainKey=active&&!active.primary?(meta.id==='secret'?'right':null):'primary';
    let extraCount=0;
    const allowed=[];
    for(const [key,item] of controlsByKey){
      let label=active?.[key]||item.label;
      const available=(!active||Object.hasOwn(active,key))&&(!resultOnly||key==='primary');
      if(meta.id==='half'&&key==='primary')label=resultOnly?'Pass to next player':'Slice';
      if(meta.id==='zoom'&&key==='primary')label=state.found?(state.stage===2?'Explore again':'Next clue'):'Check center person';
      if(meta.id==='bar'&&key==='primary')label=state.wear?'Edit status':'Wear status';
      if(meta.id==='bar'&&key==='break')label=state.until?'End break':'15-minute break';
      if(meta.id==='fold'&&key==='primary'&&stage==='draw'&&state.phase===2)label='Unfold drawing';
      const extra=available&&(extraKeys[meta.id]||[]).includes(key);
      if(extra)extraCount++;
      if(available)allowed.push(key);
      item.button.hidden=!available||extra&&!expanded;
      item.option.hidden=item.option.disabled=!available;
      if(key===mainKey)item.button.className='command-primary';
      else if(item.button.className==='command-primary')item.button.className='';
      if(item.button.textContent!==label){item.button.textContent=label;item.option.textContent=label;}
    }
    const select=byId('action-select');
    if(allowed.length&&!allowed.includes(select.value))select.value=allowed.includes(mainKey)?mainKey:allowed[0];
    const toggle=byId('command-toggle');
    toggle.hidden=!extraCount;toggle.setAttribute('aria-expanded',String(expanded));
    toggle.textContent=expanded?'Fewer controls':extraLabels[meta.id]||'More controls';
  }
  byId('command-toggle').onclick=()=>{expanded=!expanded;controlsDirty=true;refreshControls();};
  byId('restart').onclick=restart;
  byId('sound').onclick=()=>{soundOn=!soundOn;write('audio',soundOn);setSoundUI();unlock();};
  byId('pause').onclick=()=>{if(guiding){closeGuide();return;}if(covered){enterGame();return;}if(paused)resume();else if(!result)pause();};
  byId('face-menu').onclick=()=>{if(peeking){act(meta.id==='socks'?'closet':'view');return;}pause();};
  function draw(){refreshControls();if(covered||guiding)return;ctx.setTransform(canvas.width/400,0,0,canvas.height/400,0,0);ctx.save();game.draw(ctx);ctx.restore();}
  function size(){const b=face.getBoundingClientRect();const n=Math.max(1,Math.min(1100,Math.round(b.width*Math.min(window.devicePixelRatio||1,2))));if(canvas.width!==n){canvas.width=canvas.height=n;}draw();}
  function requestTick(){if(!document.hidden&&!frame&&!covered&&!guiding&&!paused&&(!result||peeking))frame=requestAnimationFrame(tick);}
  // Round-screen illustrations can be painted less often while physics and timers still advance every tick.
  let lastPaint=0;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  function tick(now){
    frame=0;if(document.hidden||covered||guiding||paused||result&&!peeking)return;
    const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
    game.update(dt);
    paintBoost=Math.max(0,paintBoost-dt);
    const illustrative=isObject&&meta.id!=='rally'&&activePointer===null&&paintBoost===0;
    const interval=1000/(illustrative?(reduced?.matches?20:30):60);
    if(!lastPaint||now-lastPaint>=interval-1){draw();lastPaint=now;}
    requestTick();
  }
  function interrupt(){cancelInput();last=0;if(frame)cancelAnimationFrame(frame);frame=0;if(!covered&&!guiding&&!duo?.paired()&&!result&&!peeking)pause();}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();else{last=0;requestTick();}});
  window.addEventListener('blur',cancelInput);
  window.addEventListener('pagehide',()=>{cancelInput();if(frame)cancelAnimationFrame(frame);frame=0;if(audio)audio.suspend().catch(()=>{});});
  window.addEventListener('pageshow',e=>{if(e.persisted){last=0;requestTick();}});
  const observer=new ResizeObserver(size);
  game.start();setSoundUI();syncOverlay();size();observer.observe(face);requestTick();
})();
