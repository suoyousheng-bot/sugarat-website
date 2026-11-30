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
  function render() {
    return `<article class="bs-studio" data-studio-device="button">
      ${window.BineuEcosystem?.subnav('studio') || ''}
      <header class="bs-intro"><div><h1>Screen Studio.</h1></div><div>
        <p>Give the Button a face. Use a photo, a few words or a pattern, then download the artwork to keep.</p>
        <a href="#/making">How Sugar At pieces are made</a>
      </div></header>
      <section class="bs-workspace" aria-label="Create screen artwork">
        <div class="bs-preview-area">
          <div class="bs-preview-top"><span data-bs-device-label>The Button</span><span>600 × 600 px</span></div>
          <div class="bs-object" data-bs-object="button"><div class="bs-hardware">
            <canvas id="bs-canvas" width="600" height="600" aria-label="Live preview of your screen artwork" role="img"></canvas>
          </div></div>
          <div class="bs-preview-bottom"><p data-bs-art-label>Four-hole signature</p><span>Screen artwork</span></div>
          <p class="bs-preview-note">Display color and refresh may differ on hardware.</p>
        </div>
        <form class="bs-controls" id="bs-form">
          <fieldset class="bs-device"><legend>Canvas</legend><div class="bs-device-options"><button type="button" data-bs-device="button" aria-pressed="true"><b>The Button</b><span>Round wearable screen</span></button></div></fieldset>
          <fieldset><legend>Layout</legend><div class="bs-templates">${templates.map((item, i) => `<button type="button" data-bs-template="${item.id}" aria-pressed="${i === 0}">${item.name}</button>`).join('')}</div></fieldset>
          <fieldset><legend>Artwork</legend>
            <div class="bs-field"><label for="bs-name">Name or title</label><input id="bs-name" name="name" maxlength="22" autocomplete="off" placeholder="Your name"></div>
            <div class="bs-field"><label for="bs-message">Message</label><input id="bs-message" name="message" maxlength="48" autocomplete="off" placeholder="A line to wear"></div>
            <div class="bs-color-row" role="group" aria-label="Screen palette">${colors.map((color, i) => `<button type="button" data-bs-palette="${i}" style="--bs-swatch:${color.bg}" aria-label="${color.name}" aria-pressed="${i === defaults.palette}"></button>`).join('')}<span data-bs-color-label>Paper</span></div>
            <label class="bs-upload" for="bs-file"><span>Use a photo</span><span aria-hidden="true">＋</span></label><input class="bs-file" id="bs-file" type="file" accept="image/png,image/jpeg,image/webp">
            <div class="bs-file-info"><small>JPG, PNG or WebP · up to 5 MB · processed in this browser</small><button type="button" data-bs-action="remove-image" hidden>Remove photo</button></div>
          </fieldset>
          <div class="bs-actions"><button class="bs-primary" type="button" data-bs-action="download">Download artwork <span>PNG ↓</span></button>
            <button class="bs-secondary" type="submit">Save in this browser</button></div>
          <div class="bs-control-footer"><button type="button" data-bs-action="reset">Reset artwork</button><button type="button" data-bs-action="brief">Download brief · JSON ↓</button></div>
          <p class="bs-status" id="bs-status" role="status" aria-live="polite"></p>
          <p class="bs-small">Download the PNG for your artwork and the JSON for its design details. Device sync is in development.</p>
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
    const saved=read();if(saved.device==='page'){try{if(!localStorage.getItem(KEY+'_PAGE_ARCHIVE'))localStorage.setItem(KEY+'_PAGE_ARCHIVE',JSON.stringify(saved));}catch(_){}}const state={...defaults,...saved,device:'button'};
    if(!templates.some(t=>t.id===state.template))state.template='button';if(!Number.isInteger(state.palette)||!colors[state.palette])state.palette=0;
    state.name=String(state.name||defaults.name).slice(0,22);state.message=String(state.message||defaults.message).slice(0,48);
    if(typeof state.image!=='string'||!/^data:image\/(png|jpeg|webp);base64,/.test(state.image))state.image=null;
    const canvas=root.querySelector('#bs-canvas'),ctx=canvas.getContext('2d'),form=root.querySelector('#bs-form');let photo=null,loadId=0;
    const status=text=>root.querySelector('#bs-status').textContent=text;
    const text=(s,x,y,size,color,align='center',weight='400',max)=>{ctx.fillStyle=color;ctx.font=`${weight} ${size}px Arial, sans-serif`;ctx.textAlign=align;ctx.fillText(s,x,y,max||canvas.width-80)};
    function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
    function cover(img,x,y,w,h){const scale=Math.max(w/img.width,h/img.height),iw=img.width*scale,ih=img.height*scale;ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);}
    function drawHeart(cx,cy,size,col){ctx.save();ctx.translate(cx,cy);ctx.scale(size/100,size/100);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,40);ctx.bezierCurveTo(-70,-5,-40,-66,0,-27);ctx.bezierCurveTo(40,-66,70,-5,0,40);ctx.fill();ctx.restore();}
    function drawCat(cx,cy,size,col){ctx.save();ctx.translate(cx,cy);ctx.scale(size/100,size/100);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-35,-18);ctx.lineTo(-39,-53);ctx.lineTo(-14,-32);ctx.quadraticCurveTo(0,-38,14,-32);ctx.lineTo(39,-53);ctx.lineTo(35,-18);ctx.bezierCurveTo(68,52,-68,52,-35,-18);ctx.stroke();ctx.beginPath();ctx.ellipse(-15,-1,3,7,0,0,Math.PI*2);ctx.ellipse(15,-1,3,7,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-5,11);ctx.lineTo(5,11);ctx.lineTo(0,16);ctx.closePath();ctx.fill();ctx.restore();}
    function draw(){
      const w=600,h=600;canvas.width=w;canvas.height=h;const c=colors[state.palette];ctx.clearRect(0,0,w,h);ctx.fillStyle=c.bg;ctx.fillRect(0,0,w,h);ctx.save();
      ctx.beginPath();ctx.arc(300,300,300,0,Math.PI*2);ctx.clip();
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
        text(state.name||'YOUR NAME',300,455,30,c.ink,'center','700',360);
        text(state.message||'Design, Craft, Code',300,496,20,c.ink,'center','400',370);
      }
      ctx.restore();
    }
    function update(){root.querySelector('[data-bs-object]').dataset.bsObject=state.device;root.querySelector('[data-bs-device-label]').textContent='The Button';root.querySelector('[data-bs-art-label]').textContent=photo?'Your photograph':templates.find(t=>t.id===state.template).label;root.querySelectorAll('[data-bs-device]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bsDevice===state.device)));root.querySelectorAll('[data-bs-template]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bsTemplate===state.template)));root.querySelectorAll('[data-bs-palette]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.bsPalette)===state.palette)));root.querySelector('[data-bs-color-label]').textContent=colors[state.palette].name;root.querySelector('[data-bs-action="remove-image"]').hidden=!state.image;root.querySelector('#bs-name').value=state.name;root.querySelector('#bs-message').value=state.message;draw();}
    function loadImage(data){const id=++loadId;photo=null;if(!data){update();return;}const img=new Image();img.onload=()=>{if(id!==loadId||!root.isConnected)return;photo=img;update();};img.onerror=()=>{if(id!==loadId)return;state.image=null;photo=null;status('We couldn’t read that image. Please try another JPG, PNG or WebP.');update();};img.src=data;}
    function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
    root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.bsDevice){state.device=b.dataset.bsDevice;update();status('');}if(b.dataset.bsTemplate){state.template=b.dataset.bsTemplate;state.image=null;loadImage(null);status('');}if(b.dataset.bsPalette!==undefined){state.palette=Number(b.dataset.bsPalette);update();}const a=b.dataset.bsAction;if(a==='remove-image'){state.image=null;root.querySelector('#bs-file').value='';loadImage(null);}if(a==='reset'){Object.assign(state,{...defaults,device:state.device});root.querySelector('#bs-file').value='';loadImage(null);try{localStorage.removeItem(KEY)}catch(_){}status('A fresh canvas. Make something new.');}if(a==='download'){draw();canvas.toBlob(blob=>{if(!blob){status('The image could not be exported. Please try again.');return;}download(blob,`sugarAT-${state.device}-screen-art.png`);status(`Your ${canvas.width} × ${canvas.height} artwork is ready. Resize for your final device specification.`);},'image/png');}if(a==='brief'){const brief={brand:'sugarAT',format:'Creative brief — not a device application or Agent Link configuration',device:state.device,template:state.template,palette:colors[state.palette].name,name:state.name,message:state.message,includesPersonalPhoto:!!state.image,artworkSize:{width:canvas.width,height:canvas.height},note:'Download screen art separately. Device compatibility, sync and SDK integration are still in development.'};download(new Blob([JSON.stringify(brief,null,2)],{type:'application/json'}),'sugarAT-my-idea.json');status('Your idea brief is ready. It does not include your photo.');}},opts);
    form.addEventListener('input',e=>{if(e.target.name==='name'||e.target.name==='message'){state[e.target.name]=e.target.value;draw();}},opts);
    form.addEventListener('submit',e=>{e.preventDefault();try{localStorage.setItem(KEY,JSON.stringify(state));status('Saved in this browser. Your look will be here when you come back.');}catch(_){status('Your browser could not save this look. Download the screen art to keep it.');}},opts);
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
      const request = ++loadId;
      const reader = new FileReader();
      reader.onload = () => {
        if (request !== loadId || !root.isConnected) return;
        state.image = String(reader.result);
        state.template = 'identity';
        loadImage(state.image);
        status('Your photo stays in this browser.');
      };
      reader.onerror = () => {
        if (request === loadId && root.isConnected) status('This file could not be read. Please try another image.');
      };
      reader.readAsDataURL(file);
    }, opts);
    update();if(state.image)loadImage(state.image);
  }
  window.BineuStudio={render,init};
})();
