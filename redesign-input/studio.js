(function () {
  'use strict';
  const KEY = 'BINEU_STUDIO_V1';
  const bindings = new WeakMap();
  const templates = [
    {id:'button',name:'Button',label:'Four-hole signature'},
    {id:'heart',name:'Heart',label:'Cut-paper heart'},
    {id:'identity',name:'My page',label:'Personal portrait'},
    {id:'pet',name:'Little friend',label:'Companion study'},
    {id:'daily',name:'Today',label:'A daily note'}
  ];
  const colors = [{name:'Blush',bg:'#f5bdd0',ink:'#60273f'},{name:'Butter',bg:'#f4e5a4',ink:'#47412d'},{name:'Sky',bg:'#c6dced',ink:'#28465e'},{name:'Mint',bg:'#c7dfd0',ink:'#315347'},{name:'Paper',bg:'#f3eee4',ink:'#38362e'}];
  const defaults = {device:'button',template:'button',palette:4,name:'SUGAR AT',message:'Design, Craft, Code',image:null};
  function read(){try{const s=JSON.parse(localStorage.getItem(KEY));return s&&typeof s==='object'?s:{}}catch(_){return {}}}
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  const wingKey = 'SUGAR_AT_WING_STUDY_V1';
  const wingAngles = [0, 90, 180, 270];

  function wingStudio(version) {
    return `<article class="bs-studio bs-wing" data-wing-edition="${version === 'saved' ? 'saved' : 'original'}">
      <nav class="wing-nav" aria-label="Studio navigation"><a href="#/studio">Screen Studio</a><span aria-current="page">Wing study</span></nav>
      <div class="wing-desk">
        <figure class="wing-proof">
          <div class="wing-proof-line"><span>Screen print</span><span>600 × 600 px</span></div>
          <div class="wing-mount"><canvas width="600" height="600" data-wing-canvas role="img" aria-label="Round screen preview of the Wing study"></canvas></div>
          <figcaption class="wing-proof-line"><span>The Button</span><span>Chartreuse / forest ink</span></figcaption>
        </figure>
        <section class="wing-sheet" aria-labelledby="wing-title">
          <h1 id="wing-title">Wing <i>study.</i></h1>
          <p class="wing-intro">A beetle wing, enlarged until its veins fill the screen. Turn the print or sign a copy for someone.</p>
          <form data-wing-form>
            <fieldset class="wing-turn"><legend>Orientation</legend>
              <div>${wingAngles.map(angle => `<button type="button" data-wing-angle="${angle}" aria-label="Rotate to ${angle} degrees" aria-pressed="${angle === 0}">${angle}°</button>`).join('')}</div>
            </fieldset>
            <label class="wing-signature">Signature <small>Optional</small><input name="signature" data-wing-signature type="text" dir="auto" maxlength="22" placeholder="Your name" autocomplete="off"></label>
            <div class="wing-exports"><button type="button" data-wing-export disabled>Download PNG</button><button type="submit">Save in this browser</button></div>
          </form>
          <p data-wing-status role="status">Loading the print…</p>
          <button type="button" data-wing-retry hidden>Reload the print</button>
          <div class="wing-versions"><button type="button" data-wing-original hidden>Return to original</button><button type="button" data-wing-restore hidden>Open saved version</button></div>
        </section>
      </div>
    </article>`;
  }

  function readWing() {
    try {
      const saved = JSON.parse(localStorage.getItem(wingKey));
      if (saved && wingAngles.includes(saved.angle) && typeof saved.signature === 'string') {
        return {angle:saved.angle, signature:saved.signature.slice(0, 22)};
      }
    } catch (_) {}
    return null;
  }

  function bindWing(root) {
    const get = selector => root.querySelector(selector);
    const canvas = get('[data-wing-canvas]');
    const ctx = canvas.getContext('2d');
    const signature = get('[data-wing-signature]');
    const status = get('[data-wing-status]');
    const exportButton = get('[data-wing-export]');
    const restore = get('[data-wing-restore]');
    const original = get('[data-wing-original]');
    const retry = get('[data-wing-retry]');
    const angles = Array.from(root.querySelectorAll('[data-wing-angle]'));
    const fresh = {angle:0, signature:''};
    let saved = readWing();
    let design = {...(root.dataset.wingEdition === 'saved' && saved ? saved : fresh)};
    let print;

    function markVersion(isSaved) {
      history.replaceState(history.state, '', '#/studio?print=wing' + (isSaved ? '&version=saved' : ''));
    }

    function draw() {
      if (!print) return;
      const size = canvas.width;
      const half = size / 2;
      ctx.save();
      ctx.translate(half, half);
      ctx.rotate(design.angle * Math.PI / 180);
      ctx.drawImage(print, -half, -half, size, size);
      ctx.restore();
      const name = design.signature.trim();
      if (name) {
        // The small paper label stays upright and within the circular crop.
        ctx.font = '500 28px Georgia, serif';
        const width = Math.min(310, ctx.measureText(name).width) + 32;
        ctx.fillStyle = '#f6f4df';
        ctx.fillRect(half - width / 2, 438, width, 46);
        ctx.fillStyle = '#15382c';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(name, half, 462, width - 32);
      }
      canvas.setAttribute('aria-label', 'Wing study rotated ' + design.angle + ' degrees' + (name ? ', signed ' + name : ''));
    }

    function sync() {
      for (const button of angles) button.setAttribute('aria-pressed', String(Number(button.dataset.wingAngle) === design.angle));
      if (signature.value !== design.signature) signature.value = design.signature;
      restore.hidden = !saved || (saved.angle === design.angle && saved.signature === design.signature);
      original.hidden = !design.angle && !design.signature;
      draw();
    }

    function loadPrint() {
      exportButton.disabled = true;
      retry.hidden = true;
      status.textContent = 'Loading the print…';
      const image = new Image();
      image.onload = () => {
        if (!root.isConnected) return;
        print = image;
        draw();
        exportButton.disabled = false;
        status.textContent = '';
      };
      image.onerror = () => {
        if (!root.isConnected) return;
        status.textContent = 'The print could not load. Try again to preview and download it.';
        retry.hidden = false;
      };
      image.src = '/assets/beetle-issue/wing-screen.webp';
    }

    for (const button of angles) button.addEventListener('click', () => {
      design.angle = Number(button.dataset.wingAngle);
      sync();
    });
    signature.addEventListener('input', () => {
      design.signature = signature.value.slice(0, 22);
      sync();
    });
    restore.addEventListener('click', () => {
      if (!saved) return;
      design = {...saved};
      markVersion(true);
      sync();
      signature.focus();
      status.textContent = 'Opened your saved version.';
    });
    original.addEventListener('click', () => {
      design = {...fresh};
      markVersion(false);
      sync();
      angles[0].focus();
      status.textContent = 'Original print restored.';
    });
    retry.addEventListener('click', loadPrint);
    get('[data-wing-form]').addEventListener('submit', event => {
      event.preventDefault();
      try {
        localStorage.setItem(wingKey, JSON.stringify(design));
        saved = {...design};
        markVersion(true);
        sync();
        status.textContent = 'Saved in this browser.';
      } catch (_) {
        status.textContent = 'Your browser could not save this version. Download the PNG to keep it.';
      }
    });
    exportButton.addEventListener('click', () => {
      if (!print) return;
      draw();
      canvas.toBlob(blob => {
        if (!root.isConnected) return;
        if (!blob) { status.textContent = 'The print could not be exported. Try again.'; return; }
        download(blob, 'Sugar-At-Wing-Study.png');
        status.textContent = 'Your 600 × 600 print is ready.';
      }, 'image/png');
    });
    sync();
    loadPrint();
  }

  function render(query) {
    const params = new URLSearchParams(query || '');
    if (params.get('print') === 'wing') return wingStudio(params.get('version'));
    return `<article class="bs-studio" data-studio-device="button">
      ${window.BineuEcosystem?.subnav('studio') || ''}
      <header class="bs-intro"><div><h1>Screen Studio.</h1></div><div>
        <p>Give the Button a face. Use a photo, a few words or a pattern, then download the artwork to keep.</p>
        <a href="#/darkroom">Turn three photos into a strip in Photo Darkroom</a>
      </div></header>
      <section class="bs-workspace" aria-label="Create screen artwork">
        <div class="bs-preview-area" tabindex="-1" aria-label="Artwork preview">
          <div class="bs-preview-top"><span data-bs-device-label>The Button</span><span>600 × 600 px</span></div>
          <div class="bs-object" data-bs-object="button"><div class="bs-hardware">
            <canvas id="bs-canvas" width="600" height="600" aria-label="Live preview of your screen artwork" role="img"></canvas>
          </div></div>
          <div class="bs-preview-bottom"><p data-bs-art-label>Four-hole signature</p><span>Screen artwork</span></div>
          <p class="bs-preview-note">Display color and refresh may differ on hardware.</p>
          <button class="bs-mobile-jump" type="button" data-bs-jump="layout">Edit artwork</button>
        </div>
        <form class="bs-controls" id="bs-form">
          <fieldset><legend>Layout</legend><div class="bs-templates">${templates.map((item, i) => `<button type="button" data-bs-template="${item.id}" aria-pressed="${i === 0}">${item.name}</button>`).join('')}<a class="bs-wing-preview-link" href="#/studio?print=wing">Wing study</a></div></fieldset>
          <fieldset><legend>Artwork</legend>
            <div class="bs-field"><label for="bs-name">Name or title</label><input id="bs-name" name="name" maxlength="22" autocomplete="off" placeholder="Your name"></div>
            <div class="bs-field"><label for="bs-message">Message</label><input id="bs-message" name="message" maxlength="48" autocomplete="off" placeholder="A line to wear"></div>
            <div class="bs-color-row" role="group" aria-label="Screen palette">${colors.map((color, i) => `<button type="button" data-bs-palette="${i}" style="--bs-swatch:${color.bg}" aria-label="${color.name}" aria-pressed="${i === defaults.palette}"></button>`).join('')}<span data-bs-color-label>Paper</span></div>
            <label class="bs-upload" for="bs-file"><span>Use a photo</span><span aria-hidden="true">＋</span></label><input class="bs-file" id="bs-file" type="file" accept="image/png,image/jpeg,image/webp">
            <div class="bs-file-info"><small>JPG, PNG or WebP · up to 5 MB · processed in this browser</small><button type="button" data-bs-action="remove-image" hidden>Remove photo</button></div>
          </fieldset>
          <div class="bs-actions"><button type="button" class="bs-mobile-jump" data-bs-jump="preview">See my preview</button><button class="bs-primary" type="button" data-bs-action="download">Download artwork <span>PNG</span></button>
            <button class="bs-secondary" type="submit">Save in this browser</button></div>
          <div class="bs-control-footer"><button type="button" data-bs-action="reset">Reset artwork</button><button type="button" data-bs-action="brief">Download brief · JSON</button></div>
          <p class="bs-status" id="bs-status" role="status" aria-live="polite"></p>
          <p class="bs-small">The PNG is your round artwork with transparent corners. The JSON keeps the colors, text and layout. Both download to your device.</p>
        </form>
      </section>
      <section class="bs-next"><div><p class="eyebrow">Open Source Community</p><h2>Give it a behavior.</h2></div>
        <div><p>What should your screen do when someone presses it? Explore a sample play, then write down the interaction you want to build.</p>
          <div class="bs-next-links"><a href="playground/community.html">Open Playground</a><a href="#/agent-link">Explore Agent Link</a><a href="#/shop">Find a cover</a></div></div>
      </section></article>`;
  }
  function init(container){
    const root=container.querySelector('.bs-studio');if(!root)return;
    if(bindings.has(container))bindings.get(container).abort();const ctl=new AbortController();bindings.set(container,ctl);const opts={signal:ctl.signal};
    if (root.hasAttribute('data-wing-edition')) {bindWing(root);return;}
    const saved=read();if(saved.device==='page'){try{if(!localStorage.getItem(KEY+'_PAGE_ARCHIVE'))localStorage.setItem(KEY+'_PAGE_ARCHIVE',JSON.stringify(saved));}catch(_){}}const state={...defaults,...saved,device:'button'};
    if(!templates.some(t=>t.id===state.template))state.template='button';if(!Number.isInteger(state.palette)||!colors[state.palette])state.palette=0;
    state.name=String(state.name??defaults.name).slice(0,22);state.message=String(state.message??defaults.message).slice(0,48);
    if(typeof state.image!=='string'||!/^data:image\/(png|jpeg|webp);base64,/.test(state.image))state.image=null;
    const canvas=root.querySelector('#bs-canvas'),ctx=canvas.getContext('2d'),form=root.querySelector('#bs-form');let photo = null, loadId = 0, loadingPhoto = false;
    const status=text=>root.querySelector('#bs-status').textContent=text;
    const text=(s,x,y,size,color,align='center',weight='400',max)=>{ctx.fillStyle=color;ctx.font=`${weight} ${size}px "Instrument Sans", Arial, sans-serif`;ctx.textAlign=align;ctx.fillText(s,x,y,max||canvas.width-80)};
    function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
    function cover(img,x,y,w,h){const scale=Math.max(w/img.width,h/img.height),iw=img.width*scale,ih=img.height*scale;ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);}
    function drawHeart(cx,cy,size,col){ctx.save();ctx.translate(cx,cy);ctx.scale(size/100,size/100);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,40);ctx.bezierCurveTo(-70,-5,-40,-66,0,-27);ctx.bezierCurveTo(40,-66,70,-5,0,40);ctx.fill();ctx.restore();}
    function drawCat(cx,cy,size,col){ctx.save();ctx.translate(cx,cy);ctx.scale(size/100,size/100);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-35,-18);ctx.lineTo(-39,-53);ctx.lineTo(-14,-32);ctx.quadraticCurveTo(0,-38,14,-32);ctx.lineTo(39,-53);ctx.lineTo(35,-18);ctx.bezierCurveTo(68,52,-68,52,-35,-18);ctx.stroke();ctx.beginPath();ctx.ellipse(-15,-1,3,7,0,0,Math.PI*2);ctx.ellipse(15,-1,3,7,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-5,11);ctx.lineTo(5,11);ctx.lineTo(0,16);ctx.closePath();ctx.fill();ctx.restore();}
    function draw(){
      const w=canvas.width,h=canvas.height;const c=colors[state.palette];ctx.clearRect(0,0,w,h);ctx.save();
      ctx.beginPath();ctx.arc(300,300,300,0,Math.PI*2);ctx.clip();ctx.fillStyle=c.bg;ctx.fillRect(0,0,w,h);
      if(state.template==='button'&&!photo){
        ctx.strokeStyle=c.ink;ctx.lineWidth=2;ctx.globalAlpha=.26;ctx.beginPath();ctx.arc(300,h/2,220,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
        const y=h/2;[[-52,-52],[52,-52],[-52,52],[52,52]].forEach(([x,dy])=>{ctx.fillStyle=c.ink;ctx.beginPath();ctx.arc(300+x,y+dy,20,0,Math.PI*2);ctx.fill();});ctx.strokeStyle=c.ink;ctx.lineWidth=10;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(248,y-52);ctx.lineTo(352,y+52);ctx.moveTo(352,y-52);ctx.lineTo(248,y+52);ctx.stroke();text(state.name.toUpperCase(),300,120,20,c.ink,'center','700',320);text(state.message,300,480,20,c.ink,'center','400',350);
      } else if(state.template==='heart'&&!photo){
        text(state.name.toUpperCase(),300,125,22,c.ink,'center','700',370);drawHeart(300,h/2,260,c.ink);text(state.message,300,485,24,c.ink,'center','400',380);
      } else {
        const inset=74,contentW=w-inset*2;ctx.strokeStyle=c.ink;ctx.lineWidth=2;
        text(state.template==='pet'?'LITTLE FRIEND FILE':state.template==='daily'?'A NOTE FOR TODAY':'A PAGE OF ME',300,94,17,c.ink,'center','700',contentW);
        const top=130,ph=270;
        if(photo){ctx.save();roundRect(inset,top,contentW,ph,28);ctx.clip();cover(photo,inset,top,contentW,ph);ctx.restore();}
        else if(state.template==='pet'){drawCat(300,top+ph/2+10,210,c.ink);}
        else if(state.template==='daily') {text('TAKE',300,top+ph*.40,55,c.ink,'center','700',contentW);text('YOUR TIME.',300,top+ph*.64,48,c.ink,'center','700',contentW);}
        else {ctx.globalAlpha=.12;ctx.fillStyle=c.ink;roundRect(inset,top,contentW,ph,28);ctx.fill();ctx.globalAlpha=1;text('✳',300,top+ph*.66,155,c.ink,'center','400',contentW);}
        text(state.name,300,455,30,c.ink,'center','700',360);
        text(state.message,300,496,20,c.ink,'center','400',370);
      }
      ctx.restore();
    }
    function update() {
      root.querySelector('[data-bs-art-label]').textContent = photo ? 'Your photograph' : templates.find(item => item.id === state.template).label;
      root.querySelectorAll('[data-bs-template]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.bsTemplate === state.template)));
      root.querySelectorAll('[data-bs-palette]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.bsPalette) === state.palette)));
      root.querySelector('[data-bs-color-label]').textContent = colors[state.palette].name;
      root.querySelector('[data-bs-action="remove-image"]').hidden = !state.image;
      root.querySelector('#bs-name').value = state.name;
      root.querySelector('#bs-message').value = state.message;
      draw();
    }
    function setLoading(busy) {
      loadingPhoto = busy;
      form.querySelectorAll('[data-bs-action="download"], [data-bs-action="brief"], button[type="submit"]').forEach(button => {button.disabled = busy;});
    }
    function clearPhoto() {
      loadId += 1;
      setLoading(false);
      photo = null;
      state.image = null;
      update();
    }
    function loadPhoto(src, fromFile) {
      const request = ++loadId;
      setLoading(true);
      status('Opening photograph…');
      const image = new Image();
      image.onload = () => {
        if (fromFile) URL.revokeObjectURL(src);
        if (request !== loadId || !root.isConnected) return;
        try {
          if (fromFile) {
            // Retain more pixels than the exported picture area, while keeping camera files within browser storage.
            const ratio = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight));
            const copy = document.createElement('canvas');
            copy.width = Math.max(1, Math.round(image.naturalWidth * ratio));
            copy.height = Math.max(1, Math.round(image.naturalHeight * ratio));
            copy.getContext('2d').drawImage(image, 0, 0, copy.width, copy.height);
            state.image = copy.toDataURL('image/webp', .9);
            state.template = 'identity';
            photo = copy;
          } else {
            photo = image;
          }
          status(fromFile ? 'Your photo is ready.' : '');
        } catch {
          status('This image could not be prepared. Try a smaller photo.');
        }
        setLoading(false);
        update();
      };
      image.onerror = () => {
        if (fromFile) URL.revokeObjectURL(src);
        if (request !== loadId || !root.isConnected) return;
        if (!fromFile) state.image = null;
        setLoading(false);
        status('This image could not be opened. Try a JPG, PNG or WebP.');
        update();
      };
      image.src = src;
    }
    root.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      if (button.dataset.bsJump) {
        const target = root.querySelector(button.dataset.bsJump === 'preview' ? '.bs-preview-area' : '[data-bs-template][aria-pressed="true"]');
        target.focus({preventScroll:true});
        target.scrollIntoView({block: 'center'});
        return;
      }
      if (button.dataset.bsTemplate) {
        state.template = button.dataset.bsTemplate;
        clearPhoto();
        status('');
      } else if (button.dataset.bsPalette !== undefined) {
        state.palette = Number(button.dataset.bsPalette);
        update();
      }
      switch (button.dataset.bsAction) {
        case 'remove-image':
          clearPhoto();
          status('Photo removed.');
          break;
        case 'reset':
          Object.assign(state, defaults);
          clearPhoto();
          try { localStorage.removeItem(KEY); } catch {}
          status('A fresh canvas.');
          break;
        case 'download':
          draw();
          canvas.toBlob(blob => {
            if (!blob) {status('The image could not be exported. Please try again.'); return;}
            download(blob, 'sugarAT-button-screen-art.png');
            status('Your 600 × 600 px PNG is ready.');
          }, 'image/png');
          break;
        case 'brief': {
          const brief = {brand:'Sugar At',format:'Creative brief',device:state.device,template:state.template,palette:colors[state.palette].name,name:state.name,message:state.message,includesPersonalPhoto:!!state.image,artworkSize:{width:canvas.width,height:canvas.height},note:'Download the screen artwork separately as a PNG.'};
          download(new Blob([JSON.stringify(brief,null,2)],{type:'application/json'}),'sugarAT-my-idea.json');
          status('Your design details are ready as a JSON file.');
          break;
        }
      }
    }, opts);
    form.addEventListener('input',e=>{if(e.target.name==='name'||e.target.name==='message'){state[e.target.name]=e.target.value;draw();}},opts);
    form.addEventListener('submit',e=>{e.preventDefault();if(loadingPhoto)return;try{localStorage.setItem(KEY,JSON.stringify(state));status('Saved in this browser. Your look will be here when you come back.');}catch(_){status('Your browser could not save this look. Download the screen art to keep it.');}},opts);
    root.querySelector('#bs-file').addEventListener('change', event => {
      const input = event.currentTarget;
      const file = input.files[0];
      input.value = '';
      if (!file) return;
      if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
        status('Choose a JPG, PNG or WebP image.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        status('Choose an image of 5 MB or less.');
        return;
      }
      loadPhoto(URL.createObjectURL(file), true);
    }, opts);
    update();
    if(state.image) loadPhoto(state.image, false);
    document.fonts?.ready.then(() => { if(root.isConnected) draw(); });
  }
  window.BineuStudio={render,init};
})();
