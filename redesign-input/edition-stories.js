/* Editorial collection for the Sugar At website. Plates are from the brand book and collection archive. */
(() => {
  'use strict';
  const assets = 'assets/edition-stories/';
  const studies = [
    {slug:'sea-ribbon',name:'Sea Ribbon',family:'Corsage',material:'Gingham, ribbon and beaded trim',tone:'sky',product:'P08',alt:'Shell-like fan above a pale blue rosette with gingham loops and a string of blue beads.',note:'A fan of shell-like ridges catches the light above the screen. Square gingham loops sit behind broad blue ribbons. The narrow tail carries the beads below the circle, so the face stays in view.',detail:'Pleats and checks pull in different directions. A pale screen brings them back to the same blue.'},
    {slug:'denim-heart',name:'Textile Heart',family:'Cord pendant',material:'Washed denim and pale cord',tone:'denim',product:'P12',alt:'Washed denim heart with stitched edges, a round blue screen and a pale hanging cord.',note:'The outer seam follows the two lobes of a heart. A circular opening cuts across that outline and leaves a narrow shoulder of denim around the screen. A long cord takes the weight from the top.',detail:'The pale, frayed edge shows the cut of the cloth. The blue screen picks up the darker weave at its center.'},
    {slug:'loop-bloom',name:'Loop Bloom',family:'Corsage',material:'Metallic ribbon and stitched edging',tone:'silver',product:'P03',alt:'Looped silver ribbon surrounds a square blush frame with a round screen.',note:'One strip of silver ribbon folds into repeated loops. At the center, a blush square turns on its point around a circular face. The three outlines remain legible even from across a room.',detail:'Look for the shadow inside each folded loop. That little pocket of dark is what gives the silhouette its depth.'},
    {slug:'night-star',name:'Night Star',family:'Hanging cover',material:'Beaded trim, textile and metal clasp',tone:'wine',product:'P17',alt:'Four-pointed black beaded star outlined in crimson with a metal clasp at its top.',note:'A black star narrows into four long points. Its crimson edge makes the silhouette visible against a dark coat, while a row of beads draws the eye back to the round face. A clasp lets the whole piece hang.',detail:'The points move when the cover swings. A dark face keeps the beadwork and the red edge in focus.'},
    {slug:'soft-heart',name:'Soft Heart',family:'Padded cover',material:'Padded textile, seam and hanging tab',tone:'blush',product:'P22',alt:'Soft pink heart with an inset round face and a small yellow hanging tab.',note:'A padded heart gives the Button a generous soft edge. The stitched perimeter keeps its shape visible. A short tab at the top lifts the hanging point clear of the fabric.',detail:'A curved seam holds the soft layers around the harder circle of the screen.'},
    {slug:'plush-skull',name:'Plush Skull',family:'Bag charm study',material:'Looped pile, stitched patches and a metal ring',tone:'cream',alt:'Cream plush skull charm with pink stitched patches and a silver hanging ring.',note:'Loops of cream pile break up the outline of this skull-shaped sleeve. A diamond patch and an oval sit at different angles. The silver ring at the top gives the soft piece a clean attachment point.',detail:'A cover study from the Sugar At brand book. The clipped silhouette lets the charm hang from a bag alongside the things already on it.'}
  ];
  function photo(file, alt, options = {}) {
    const path = file.includes('/') ? file : assets + file + '.webp';
    return `<img src="${path}" alt="${alt}" loading="${options.eager?'eager':'lazy'}" decoding="async"${options.eager?' fetchpriority="high"':''}${options.className?` class="${options.className}"`:''}>`;
  }
  function link(label,href) { return `<a class="se-link" href="${href}"${href === window.SugarCoreProduct.href ? ' data-core-action' : ''}>${label}</a>`; }
  function tabs(current) {
    return `<nav class="se-nav" aria-label="Inside Sugar At">${[['about','About Sugar At'],['craft','Material studies'],['making','Making']].map(([slug,name])=>`<a href="#/${slug}"${current===slug?' aria-current="page"':''}>${name}</a>`).join('')}</nav>`;
  }
  function about() {
    return `<article class="se se-about">
      <div class="se-split se-about-top"><header><p class="se-label">About Sugar At</p><h1>Wear your<br><em>imagination.</em></h1><p class="se-deck">At Sugar At, a needle and a circuit board belong on the same worktable.</p></header><figure>${photo('wear-your-imagination-rings','Two gloved hands wearing silver Button screen rings point to a crochet charm and a pixel-heart charm on an ice-blue belt.',{eager:true})}<figcaption>Button studies, worn by hand and at the waist.</figcaption></figure></div>
      ${tabs('about')}
      <section class="se-reading"><p class="se-label">The beginning</p><div><h2>A button is already personal.</h2><p>We pin one to a jacket, thread one through a loop, or keep one from a garment we’ve worn out. A button can carry a little history before there’s any technology inside it.</p><p>Roro founded Sugar At around a question. We choose the clothes we wear and the things we hang on our bags. Why shouldn’t we have the same say in the technology we carry?</p><p>Our first answer is The Button, a small round screen you can dress. It can sit inside a beaded star, hold a drawing from a friend or run a piece of software you wrote. The person wearing it gets to decide what the finished object is.</p></div></section>
      <section class="se-split se-manifest"><figure>${photo('wearable-print','Sugar At studio print with a stitched plaid heart and the words Wearable screens.')}</figure><div><p class="se-label">The studio</p><h2>Design,<br>Craft, <em>Code.</em></h2><p>Design starts with how a piece feels on the body. Craft gives it an edge, a fastening and a texture. Code lets its character change after it leaves the worktable.</p><p>We’re building an open-source community where textile makers, screen artists and developers can work on the same object. A sewing pattern, an illustration and a firmware experiment can each be a way in.</p><div class="se-links">${link('Meet the community','#/community')}${link('Read the brand book · PDF',assets+'sugar-at-brand-book.pdf')}</div></div></section>
      <section class="se-reading se-partner"><p class="se-label">Collaborations</p><div><h2>What happens when another maker gets hold of it?</h2><p>With TiDB, we’re exploring how a character can live on a piece of hardware. For artists and brands, the starting point might be a collection, a shared drawing or an object made for a particular gathering.</p><div class="se-links">${link('Sugar At × TiDB','#/tidb')}${link('Work with us','#/contact?topic=collaboration')}</div></div></section>
    </article>`;
  }
  function craft() {
    const slug=new URLSearchParams(location.hash.split('?')[1]||'').get('study');
    const selected=studies.find(study=>study.slug===slug);
    if(selected) return studyPage(selected);
    return `<article class="se se-craft"><header class="craft-spread"><div><p class="se-label">Sugar At craft archive</p><h1>Material <em>studies.</em></h1><p>Each Shell starts at the edge of the screen. Follow the seam through gingham, denim, ribbon and beads.</p></div><figure class="craft-detail">${photo('sea-detail','A close view of blue gingham, folded ribbon and the ridged fan on the Sea Ribbon cover.',{eager:true})}<figcaption>${link('Sea Ribbon, in detail','#/craft?study=sea-ribbon')}</figcaption></figure></header>
      ${tabs('craft')}
      <section class="se-archive"><div class="se-heading"><h2>From the <em>worktable.</em></h2><p>Six Shell studies. Choose a piece to see the cut, trim and fastening.</p></div><div class="se-studies">${studies.map(s=>`<a class="se-study" href="#/craft?study=${s.slug}"><figure class="se-object se-tone-${s.tone}">${photo(s.slug,s.alt)}</figure><div><h3>${s.name}</h3></div><p>${s.material}</p></a>`).join('')}</div></section>
      <section class="se-reading se-partner"><p class="se-label">From your worktable</p><div><h2>A different hand changes the piece.</h2><p>A cover begins with the material a maker knows best. If a piece draws on a specific craft tradition, its maker and origin belong with the work. We welcome conversations with textile artists, jewelers and independent studios.</p>${link('Apply as a designer','#/collaborate/designer')}</div></section></article>`;
  }
  function studyPage(s) {
    const next=studies[(studies.indexOf(s)+1)%studies.length];
    return `<article class="se se-study-page"><div class="se-back"><a href="#/craft">All material studies</a></div><section class="se-split se-study-plate"><figure class="se-object se-tone-${s.tone}">${photo(s.slug,s.alt,{eager:true})}</figure><header><p class="se-label">The craft archive</p><h1>${s.name}</h1><p class="se-deck">${s.note}</p><dl class="se-metadata"><div><dt>Form</dt><dd>${s.family}</dd></div><div><dt>Materials</dt><dd>${s.material}</dd></div></dl><p>${s.detail}</p><div class="se-links">${s.product?link('View the collection piece','#/product/'+s.product):link('Read the brand book · PDF',assets+'sugar-at-brand-book.pdf')}${link('Next study · '+next.name,'#/craft?study='+next.slug)}</div></header></section></article>`;
  }
  function making() {
    return `<article class="se se-making"><div class="se-split se-making-top"><header><p class="se-label">How we make</p><h1>Make the outside.<br><em>Make the inside.</em></h1><p class="se-deck">A finished piece can start with a scrap of fabric, a picture on your phone or a few lines of code.</p></header><figure>${photo('assets/shell-drop/wearable-sketch.webp','Sugar At studio drawing of a mustard-green leopard-print strap looping down to a round pixel screen.',{eager:true})}</figure></div>${tabs('making')}
      <section class="se-make-list"><div class="se-heading"><h2>At the <em>worktable.</em></h2></div>
        ${[['Fabric','Build around the circle.','Pick a fastening before you cut the cloth. Look at how a lapel supports a pin, a cord carries a pendant or a clasp holds a choker close to the neck. Our material archive shows how six covers solve the edge in different ways.','Study the covers','#/craft'],['Pixels','Draw for a round screen.','A drawing that fills a square can lose a detail when it meets the rim. In Screen Studio, try an image, a line of type or a color pairing. Save the design in this browser or export it as a PNG.','Open Screen Studio','#/studio?device=button'],['Code','Give it a behavior.','Give a sketch a behavior. In Create your own, pick a template, change its controls and save the project in your browser. Use a release built for your board when you want to run firmware on the device.','Open Create your own','#/play/create']].map(([label,title,body,action,url])=>`<div class="se-make-row"><p class="se-label">${label}</p><div><h3>${title}</h3><p>${body}</p></div>${link(action,url)}</div>`).join('')}
      </section><section class="se-invitation"><p class="se-label">Open creation</p><h2>Bring an <em>unfinished idea.</em></h2><p>Tell us what you wish a Button could do, or explore Agent Link, our work on connecting software and wearable hardware.</p><div class="se-links">${link('Make a wish','#/wish')}${link('Explore Agent Link','#/agent-link')}${link('Open-source community','#/community')}</div></section></article>`;
  }
  const faces = {
    button:'<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#ebe5d9"><circle cx="30" cy="30" r="8"/><circle cx="70" cy="30" r="8"/><circle cx="30" cy="70" r="8"/><circle cx="70" cy="70" r="8"/></g><path d="M30 30L70 70M30 70L70 30" fill="none" stroke="#ebe5d9" stroke-width="5" stroke-linecap="round"/></svg>',
    heart:'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 83 19 54C0 36 10 14 29 16c10 0 16 6 21 13 5-7 11-13 21-13 19-2 29 20 10 38Z" fill="#efbfd0"/></svg>',
    star:'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6 59 36 91 32 69 53 80 86 50 68 19 88 29 54 7 32 40 37Z" fill="#c2ddeb"/></svg>'
  };
  const specs=[['Case','Moon Silver. 58 mm across, 9 mm thick.'],['Display','1.85-inch round touchscreen.'],['Media','Still images, animation and scrolling text. Short video with sound, up to 10 seconds at 24 fps.'],['Playback','Hold one image, loop a sequence or play a group. In record mode, a still image rotates. Shake to switch.'],['Hardware','Dual-core processor, microphone, speaker and gyroscope.'],['Connectivity','Bluetooth and Wi-Fi. The reference platform supports custom firmware and over-the-air updates.'],['Release status','The phone companion and remote shutter are in development. QR profiles and digital gifts are planned. Final features and phone compatibility require production validation.']];
  const glassLayers = [
    {
      id:'assembly', label:'Assembly', title:'The Moon Silver assembly',
      detail:'The circuit board and a slim inner ring sit between the dark glass face and the silver case.',
      images:[['glass','Exploded Moon Silver Button. From left to right, the dark face, green circuit board, slender inner ring and open silver case.']]
    },
    {
      id:'glass', label:'Cover glass', title:'Where glass meets metal',
      detail:'A narrow silver rim catches the light around the dark face of the 1.85-inch round touchscreen.',
      images:[['glass-face','The dark circular face tilts toward the camera, with a narrow silver lip visible along its edge.']]
    },
    {
      id:'board', label:'Circuit board', title:'The board in profile',
      detail:'The board curves around a rectangular metal shield. Its dual-core processor handles playback on the screen.',
      images:[['glass-board','A close view of the curved green board, its metal shield and the connector at the edge.'],['glass-stack','Side-on exploded view showing where the electronics sit between the glass and the back of the case.']]
    },
    {
      id:'enclosure', label:'Enclosure', title:'The reverse side',
      detail:'The fastening bar sits on the back of the case. A shallow recess on the rim makes room for the side button.',
      images:[['glass-shell','Close-up of the fastening bar on the silver back and a recessed control along the rim.']]
    }
  ];
  function glassArt(layer) {
    const images = layer.images.map(([file, alt]) => photo(file, alt, {className:'se-glass-image'})).join('');
    return layer.images.length > 1 ? `<span class="se-glass-board-pair">${images}</span>` : images;
  }
  function glassStudy() {
    const first = glassLayers[0];
    return `<section id="under-the-glass" class="se-hardware-inner" aria-labelledby="glass-title">
      <header class="se-glass-heading">
        <h2 id="glass-title">Under the <em>glass.</em></h2>
        <figure class="se-glass-profile">${photo('glass-profile','')}<figcaption>Side profile · 9 mm</figcaption></figure>
      </header>
      <div class="se-glass-layout">
        <div id="glass-stage" class="se-glass-stage" data-glass-view="${first.id}">
          <button class="se-glass-enlarge" type="button" aria-haspopup="dialog" aria-controls="glass-dialog" aria-label="View larger: ${first.label}">
            <span class="se-glass-art">${glassArt(first)}</span>
            <span class="se-glass-enlarge-label">View larger</span>
          </button>
        </div>
        <div class="se-glass-sidebar">
          <div class="se-glass-menu" role="group" aria-label="Assembly views">
            ${glassLayers.map((layer, i) => `<button type="button" data-glass-layer="${layer.id}" aria-pressed="${i === 0}" aria-controls="glass-stage glass-caption">${layer.label}</button>`).join('')}
          </div>
          <div class="se-glass-caption" id="glass-caption" aria-live="polite" aria-atomic="true">
            <h3>${first.title}</h3><p>${first.detail}</p>
          </div>
        </div>
      </div>
      <dialog id="glass-dialog" class="se-glass-dialog" aria-labelledby="glass-dialog-title">
        <header class="se-glass-dialog-head"><h3 id="glass-dialog-title">${first.label}</h3><button type="button" class="se-glass-dismiss" autofocus>Close</button></header>
        <div class="se-glass-dialog-media"></div>
      </dialog>
    </section>`;
  }
  const finishLabels = {available:'Available', preorder:'Preorder', preview:'Finish study', 'sold-out':'Sold out', study:'Design study'};
  function finishLabel(name) {
    const {core, DEVICE_BUNDLE, status} = window.SugarOffer;
    return finishLabels[status(core.id, name, DEVICE_BUNDLE)];
  }
  function hardwareFinishes() {
    const links = window.SugarOffer.core.variants.map(finish => {
      const href = window.SugarCoreProduct.href + '?finish=' + encodeURIComponent(finish.name);
      return `<a href="${href}"><i style="--finish:${finish.color}" aria-hidden="true"></i><span>${finish.name}<small data-se-finish="${finish.name}">${finishLabel(finish.name)}</small></span></a>`;
    }).join('');
    return `<nav class="se-hardware-finishes" aria-label="Explore the Button finishes">${links}</nav>`;
  }
  window.addEventListener('sugar:releases', () => {
    for (const label of document.querySelectorAll('[data-se-finish]')) label.textContent = finishLabel(label.dataset.seFinish);
  });
  function button() {
    return `<article class="se se-button"><header class="hardware-book"><div><p class="se-label">Hardware guide · Button 1</p><h1>The Button,<br><em>in detail.</em></h1><p>58 mm across, a single side control and a clasp on the back. A closer look at the Moon Silver reference unit.</p><div class="se-links">${link('Set up my Button','#/my-device/setup')}${link('Technical guide · PDF',assets+'button-reference-guide.pdf')}</div></div><figure>${photo('record','A round Moon Silver Button in record mode. A miniature black disc sits within its polished rim.',{eager:true})}<figcaption>Record mode · Moon Silver</figcaption></figure></header>
      <section class="se-reading hardware-fittings-intro"><p class="se-label">Fit &amp; finish</p><div><h2>Three ways to <em>fasten it.</em></h2><p>The reference unit has a pin, an eyelet and a magnetic back. Select a finish below to see its release status.</p>${hardwareFinishes()}</div></section>
      <div class="se-fittings">${[['press-pin','Press pin','On a lapel.'],['cord-eyelet','Cord eyelet','On a belt loop.'],['magnetic-back','Magnetic back','Shown on the reference unit with a MagSafe-compatible case.']].map(([image,title,body])=>`<figure>${photo(image,title+' · '+body)}<figcaption><h3>${title}</h3><p>${body}</p></figcaption></figure>`).join('')}</div>
      <section class="se-split se-demo" aria-labelledby="se-demo-title"><div class="se-face-stage"><div class="se-unit">${photo('screen','Front of the Moon Silver reference unit.')}<div class="se-face-art" data-se-face-art role="img" aria-label="Button thread artwork">${faces.button}</div></div></div><div class="se-demo-copy"><p class="se-label">Screen preview</p><h2 id="se-demo-title">Try a <em>face.</em></h2><p>Pick a graphic or put one of your own photos inside the circle.</p><div class="se-face-controls" aria-label="Screen artwork">${['button','heart','star'].map((face,i)=>`<button type="button" data-se-face="${face}" aria-pressed="${i===0}">${face[0].toUpperCase()+face.slice(1)}</button>`).join('')}</div><label class="se-upload">Choose an image<input type="file" accept="image/*" data-se-upload></label><p class="se-minor" data-se-status role="status">Images stay in your browser. Up to 10 MB.</p>${link('Add type and export in Screen Studio','#/studio?device=button')}</div></section>
      ${glassStudy()}
      <section class="se-specs"><header><p class="se-label">Button 1 / Moon Silver</p><h2>Reference<br><em>hardware.</em></h2>${link('Technical guide · PDF',assets+'button-reference-guide.pdf')}</header><dl>${specs.map(([name,body])=>`<div><dt>${name}</dt><dd>${body}</dd></div>`).join('')}</dl></section>
      <section class="se-split se-behaviour"><figure>${photo('firmware','Three screen interface studies showing a timer, a sequencer and a tilt level.')}</figure><div><p class="se-label">Open firmware</p><h2>Write what <em>it does.</em></h2><p>Start with a timer or a game in the public hardware kit. To run a published release, use the official USB installer and choose the version for your device.</p><div class="se-links">${link('Hardware kit on GitHub','https://github.com/suoyousheng-bot/sugarat-hardware-kit')}${link('Find the installer for your Button','#/my-device/setup')}</div></div></section>
      <section class="se-reading se-partner"><p class="se-label">Worn your way</p><div><h2>Choose the piece around it.</h2><p>A choker sits close to the neck. A corsage lifts the screen away from the cloth. Belts, ties and pendants give the same center a different place on the body.</p>${link('Browse the wardrobe','#/collections')}</div></section></article>`;
  }
  function init(page) {
    if(page!=='button') return;
    const root=document.querySelector('.se-button');
    if(!root||root.dataset.seReady) return;
    root.dataset.seReady='true';
    const stage = root.querySelector('#glass-stage');
    const art = stage.querySelector('.se-glass-art');
    const enlarge = stage.querySelector('.se-glass-enlarge');
    const caption = root.querySelector('#glass-caption');
    const dialog = root.querySelector('#glass-dialog');
    const layerButtons = Array.from(root.querySelectorAll('[data-glass-layer]'));
    let selectedLayer = glassLayers[0];
    layerButtons.forEach((button, index) => button.addEventListener('click', () => {
      const layer = glassLayers[index];
      if (layer === selectedLayer) return;
      selectedLayer = layer;
      stage.dataset.glassView = layer.id;
      art.innerHTML = glassArt(layer);
      enlarge.setAttribute('aria-label', 'View larger: ' + layer.label);
      caption.querySelector('h3').textContent = layer.title;
      caption.querySelector('p').textContent = layer.detail;
      layerButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    }));
    enlarge.addEventListener('click', () => {
      dialog.dataset.glassView = selectedLayer.id;
      dialog.querySelector('#glass-dialog-title').textContent = selectedLayer.label;
      dialog.querySelector('.se-glass-dialog-media').innerHTML = glassArt(selectedLayer);
      dialog.showModal();
    });
    dialog.querySelector('.se-glass-dismiss').addEventListener('click', () => dialog.close());
    const face=root.querySelector('[data-se-face-art]');
    const buttons=[...root.querySelectorAll('[data-se-face]')];
    const status=root.querySelector('[data-se-status]');
    const upload=root.querySelector('[data-se-upload]');
    let revision=0;
    function select(choice) { buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.seFace===choice))); }
    buttons.forEach(b=>b.addEventListener('click',()=>{
      revision++;
      const choice=b.dataset.seFace;
      select(choice);
      face.innerHTML=faces[choice];
      face.setAttribute('aria-label',choice+' artwork');
      status.textContent=b.textContent+' face selected.';
      upload.value='';
    }));
    upload.addEventListener('change',()=>{
      const file=upload.files[0]; if(!file)return;
      const token=++revision;
      if(!file.type.startsWith('image/')||file.size>10*1024*1024){status.textContent='Choose an image file no larger than 10 MB.';upload.value='';return;}
      const reader=new FileReader();
      function failed() { if(token===revision)status.textContent='This image could not be opened. Try a JPG or PNG.'; }
      reader.onerror=failed;
      reader.onload=()=>{
        if(token!==revision)return;
        const img=new Image(); img.alt='Your uploaded artwork';
        img.onload=()=>{if(token!==revision)return;select(null);face.replaceChildren(img);face.setAttribute('aria-label','Your uploaded artwork');status.textContent='Your preview is ready. This photo stays in your browser.';};
        img.onerror=failed; img.src=reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  const pages={about,craft,making,button};
  window.SugarEditorial={render:page=>pages[page]?pages[page]():'',init};
})();
