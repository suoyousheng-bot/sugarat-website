(() => {
  'use strict';
  // A single edition of every cover occupies one place on this wrapping map.
  // The asymmetric rows keep the neighboring records legible at overview scale.
  const locations = [
    [0,0,1], [1.04,-.16,.89], [-1.04,.14,1.12], [.4,-1.03,.97], [-.64,-.92,.76],
    [.52,.91,1.14], [-.55,1.12,.83], [1.49,-1.06,1.05], [-1.60,-.84,.86],
    [1.49,.88,.75], [-1.60,1.02,1.10], [2.10,-.06,.84]
  ];
  const period = {x:4.42, y:3.14};
  const levels = [.78, 1, 1.27, 1.55];
  const clamp = (n,min,max) => Math.min(max, Math.max(min,n));
  const shortest = (n,cycle) => n - Math.round(n/cycle)*cycle;

  const mod = (n,length) => ((n % length)+length) % length;
  const rowHeight = .96;
  const rowOffset = row => mod(row,2)*.46;

  // Across a large collection horizontal steps advance one release. Use a
  // coprime row stride so vertical-only wheel / keyboard users can reach all
  // releases as well, including counts that aren't multiples of a grid size.
  function strideFor(length) {
    for (let stride=5;;stride++) {
      let a=length, b=stride;
      while (b) [a,b]=[b,a%b];
      if (a===1) return stride;
    }
  }

  function mount(root) {
    const viewport = root.querySelector('.hb-viewport');
    const board = root.querySelector('.hb-board');
    const name = root.querySelector('[data-bubble-name]');
    const line = root.querySelector('[data-bubble-line]');
    const meter = root.querySelector('[data-bubble-percent]');
    const buttons = Array.from(root.querySelectorAll('[data-bubble-zoom]'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const life = new AbortController();
    const opts = {signal:life.signal};
    const contacts = new Map();
    const nodes=new Map();
    const rendered=new WeakMap();
    let items=[], indexes=new Map(), places=new Map(), selected=-1, width=0, height=0;
    let base=0, stride=5, destination=null, deferred=null;
    const extended=()=>items.length>locations.length;
    let x=0,y=0,zoom=1, frame=0, drag=null, pinch=null, suppressUntil=0, wheelTimer=0, wheelRun=null;

    function geometry() {
      const hero=Math.min(width*.345,height*.46,183);
      return {hero,stepX:hero*.69,stepY:hero*.66};
    }
    function gridPoint(col,row) {
      return {col,row,x:col+rowOffset(row),y:row*rowHeight,index:mod(base+col+stride*row,items.length)};
    }
    function visiblePlaces() {
      if (!extended()) {
        return items.map((_,index)=>{
          const [px,py,weight]=locations[index];
          const dx=shortest(px-x,period.x),dy=shortest(py-y,period.y);
          return {index,x:x+dx,y:y+dy,dx,dy,weight,seam:Math.min(period.x/2-Math.abs(dx),period.y/2-Math.abs(dy))};
        });
      }
      // The view visits at most fifteen nearby lattice points, independent of
      // total catalogue size. Rows and columns wrap through the list forever.
      const near=new Map(), middle=Math.round(y/rowHeight);
      for (let row=middle-1;row<=middle+1;row++) {
        const center=Math.round(x-rowOffset(row));
        for (let col=center-2;col<=center+2;col++) {
          const point=gridPoint(col,row);
          const dx=point.x-x,dy=point.y-y;
          const seam=Math.min(2.5-Math.abs(dx),1.5*rowHeight-Math.abs(dy));
          const place={...point,dx,dy,seam,weight:locations[point.index % locations.length][2]};
          const old=near.get(point.index);
          if (!old || Math.hypot(dx,dy)<Math.hypot(old.dx,old.dy)) near.set(point.index,place);
        }
      }
      return [...near.values()];
    }
    function nodeFor(index) {
      const item=items[index];
      let node=nodes.get(item.id);
      if (!node) {
        node=document.createElement('a');
        node.className='hb-bubble';
        node.draggable=false;
        const image=document.createElement('img');
        image.alt='';image.width=400;image.height=400;image.draggable=false;
        image.loading='lazy';image.decoding='async';
        node.append(image);board.append(node);nodes.set(item.id,node);
      }
      if (rendered.get(node)!==item) {
        node.dataset.work=item.id;
        node.href=typeof item.href==='string' && item.href.startsWith('#/play/') ? item.href : '#/play/'+encodeURIComponent(item.id);
        const code=node.querySelector('.hb-download-code');
        if (item.downloadCode) {
          const badge=code || document.createElement('span');
          badge.className='hb-download-code';
          badge.textContent=item.downloadCode;
          if (!code) node.append(badge);
        } else code?.remove();
        node.setAttribute('aria-label',item.downloadCode
          ? item.name+', download code '+item.downloadCode : item.name);
        const image=node.firstElementChild;
        if (image.getAttribute('src')!==item.image) image.src=item.image;
        image.style.backgroundColor=item.color || '';
        rendered.set(node,item);
      }
      return node;
    }
    function select(index) {
      const item=items[index];
      if (selected!==index || name.textContent!==item.name || line.textContent!==(item.line || '')) {
        selected=index;
        name.textContent=item.name;
        line.textContent=item.line || '';
      }
      for (const [id,node] of nodes) {
        const picked=id===item.id;
        if (node.hasAttribute('data-picked')===picked && node.tabIndex===(picked?0:-1)) continue;
        node.toggleAttribute('data-picked',picked);
        node.tabIndex=picked ? 0 : -1;
        if (picked) node.setAttribute('aria-current','true');
        else node.removeAttribute('aria-current');
      }
    }
    // Start with an undersized map and separate the discs just enough to let a
    // hairline of paper through. The item at the optical center stays anchored.
    // Each new frame is solved from its logical coordinates, so changing zoom or
    // moving back to a record always reproduces the same arrangement.
    function pack(discs,gap) {
      for (let pass=0;pass<35;pass++) {
        let worst=0;
        for (let i=0;i<discs.length;i++) for (let j=i+1;j<discs.length;j++) {
          const a=discs[i], b=discs[j];
          const dx=b.cx-a.cx, dy=b.cy-a.cy, distance=Math.max(.001,Math.hypot(dx,dy));
          // A fading circle releases its neighbors before wrapping around.
          const clearance=((a.diameter+b.diameter)*.5+gap)*Math.min(a.opacity,b.opacity);
          const shortfall=clearance-distance;
          if (shortfall<=.08) continue;
          worst=Math.max(worst,shortfall);
          const push=shortfall/(distance*(a.mobility+b.mobility));
          a.cx-=dx*push*a.mobility; a.cy-=dy*push*a.mobility;
          b.cx+=dx*push*b.mobility; b.cy+=dy*push*b.mobility;
        }
        if (worst<.12) break;
      }
    }
    function draw() {
      if (!items.length || !width || !height) return;
      const {stepX,stepY,hero}=geometry();
      const gain=1+.47*(zoom-1), gap=clamp(hero*.031,3.2,5.5);
      const gridSize=window.devicePixelRatio || 1;
      // The smallest source master in this edition is 600 px square.
      const nativeLimit=Math.max(44,600/gridSize);
      const roundPixel=n=>Math.round(n*gridSize)/gridSize;
      let best=Infinity,closest=0;
      const visible=visiblePlaces();
      places=new Map(visible.map(place=>[place.index,place]));
      const wanted=new Set(visible.map(place=>items[place.index].id));
      let restoreFocus=false;
      for (const [id,node] of nodes) {
        if (wanted.has(id)) continue;
        if (node===document.activeElement) restoreFocus=true;
        node.remove();nodes.delete(id);
      }
      const discs=visible.map(({index,dx,dy,weight,seam})=>{
        const distance=Math.hypot(dx,dy);
        if (distance<best) {best=distance; closest=index;}
        const farSize=.47*weight;
        const diameter=roundPixel(clamp(hero*gain*(farSize+(1-farSize)*Math.exp(-1.42*distance*distance)),44,nativeLimit));
        return {
          cx:dx*stepX*gain*.76, cy:dy*stepY*gain*.76, diameter,
          mobility:Math.min(1,distance*distance*1.7),
          opacity:clamp(seam/.065,0,1)
        };
      });
      pack(discs,gap);
      discs.forEach((disc,i)=>{
        const node=nodeFor(visible[i].index), size=disc.diameter+'px';
        // Give the source image its final paint box. Only position is
        // transformed, and it lands on a physical pixel on Retina displays.
        const left=roundPixel((width-disc.diameter)*.5+disc.cx);
        const top=roundPixel((height-disc.diameter)*.5+disc.cy);
        node.style.width=size; node.style.height=size;
        node.style.transform='translate('+left+'px,'+top+'px)';
        node.style.zIndex=String(Math.round(disc.diameter));
        node.style.opacity=String(disc.opacity);
        node.style.pointerEvents=disc.opacity<.2 ? 'none' : '';
      });
      select(closest);
      if (restoreFocus) nodes.get(items[selected].id).focus({preventScroll:true});
      meter.textContent=Math.round(zoom*100)+'%';
      buttons[0].disabled=zoom<=levels[0]+.001;
      buttons[1].disabled=zoom>=levels.at(-1)-.001;
    }
    function measure() {
      width=viewport.clientWidth;height=viewport.clientHeight;
      draw();
    }
    function halt() {
      cancelAnimationFrame(frame);frame=0;destination=null;
      clearTimeout(wheelTimer);wheelRun=null;
    }
    function flush() {
      if (!deferred || contacts.size || wheelRun || destination) return;
      const next=deferred;deferred=null;
      show(next,undefined,{live:true});
    }
    function settle(index=selected,endZoom=zoom,focus=false,point=places.get(index)) {
      if (index<0 || !items[index]) return;
      halt();
      // A jump to Home/End outside the mounted window is a direct seek.
      if (!point) {
        base=index;x=0;y=0;zoom=endZoom;draw();
        if (focus) nodes.get(items[index].id)?.focus({preventScroll:true});
        flush();return;
      }
      destination=point;
      const startX=x,startY=y,startZoom=zoom,started=performance.now();
      function paint(time) {
        const t=reduced.matches ? 1 : Math.min(1,(time-started)/335);
        const eased=1-(1-t)**3;
        x=startX+(point.x-startX)*eased;y=startY+(point.y-startY)*eased;zoom=startZoom+(endZoom-startZoom)*eased;
        draw();
        if (t<1) frame=requestAnimationFrame(paint);
        else {
          frame=0;destination=null;
          if (!extended()) [x,y]=locations[index];
          if (focus && board.contains(document.activeElement)) nodes.get(items[index].id)?.focus({preventScroll:true});
          flush();
        }
      }
      if (reduced.matches) paint(started);else frame=requestAnimationFrame(paint);
    }
    function zoomBy(direction) {
      const target = direction>0 ? levels.find(value=>value>zoom+.015) : levels.findLast(value=>value<zoom-.015);
      if (target!==undefined) settle(selected,target);
    }
    for (const button of buttons) button.addEventListener('click',()=>zoomBy(Number(button.dataset.bubbleZoom)),opts);

    function centerOrOpen(event) {
      const node=event.target.closest('[data-work]');
      if (!node || event.button || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
      if (performance.now()<suppressUntil && event.detail!==0) {event.preventDefault();return;}
      const index=indexes.get(node.dataset.work);
      if (index===selected) return;
      event.preventDefault(); settle(index);
    }
    board.addEventListener('click', centerOrOpen, opts);

    function directionTarget(vx,vy) {
      const anchor=destination || places.get(selected);
      if (!anchor || items.length<2) return anchor;
      if (extended()) return gridPoint(anchor.col+vx,anchor.row+vy);
      const origin=locations[anchor.index];
      let best=Infinity,which=anchor.index;
      const {stepX,stepY}=geometry();
      // On a wrapping surface, compare both directions at the half-turn.
      for (let i=0;i<items.length;i++) {
        if (i===anchor.index) continue;
        for (let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) {
          const dx=(locations[i][0]-origin[0]+a*period.x)*stepX;
          const dy=(locations[i][1]-origin[1]+b*period.y)*stepY;
          const forward=vx*dx+vy*dy, across=Math.abs(vy*dx-vx*dy);
          if (forward<=0 || across>forward*1.28) continue;
          const cost=forward+2*across;
          if (cost<best) {best=cost;which=i;}
        }
      }
      return places.get(which);
    }
    root.addEventListener('keydown',event=>{
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (['+','=','-','Escape'].includes(event.key)) {
        event.preventDefault();
        if (event.key==='Escape') settle(selected,levels[0]);
        else zoomBy(event.key==='-' ? -1 : 1);
        return;
      }
      if (!event.target.closest('[data-work]') || !items.length) return;
      const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      const arrow=directions[event.key];
      let point,index;
      if (arrow) {point=directionTarget(...arrow);index=point?.index;}
      else if (event.key==='Home') index=0;
      else if (event.key==='End') index=items.length-1;
      else return;
      event.preventDefault();
      if (index!==undefined) settle(index,zoom,true,point);
    },opts);

    function spanOfTouches() {
      const [a,b]=Array.from(contacts.values());
      return Math.max(1,Math.hypot(b.x-a.x,b.y-a.y));
    }
    viewport.addEventListener('pointerdown',event=>{
      if (event.button!==0 || contacts.size===2) return;
      halt();
      const point={x:event.clientX,y:event.clientY};
      contacts.set(event.pointerId,point);
      if (contacts.size===2) {
        pinch={span:spanOfTouches(),zoom};
        drag=null;
        root.dataset.moving='';
      } else {
        const onCover=!!event.target.closest('[data-work]');
        drag={id:event.pointerId,from:point,worldX:x,worldY:y,free:event.pointerType!=='touch'||onCover,moved:false};
      }
    },opts);
    window.addEventListener('pointermove',event=>{
      if (!contacts.has(event.pointerId)) return;
      contacts.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if (pinch && contacts.size===2) {
        zoom=clamp(pinch.zoom * spanOfTouches()/pinch.span,levels[0],levels.at(-1));
        draw(); return;
      }
      if (!drag || drag.id!==event.pointerId) return;
      const dx=event.clientX-drag.from.x, dy=event.clientY-drag.from.y;
      if (!drag.moved) {
        if (Math.hypot(dx,dy)<6 || (!drag.free && Math.abs(dy)>Math.abs(dx))) return;
        drag.moved=true; root.dataset.moving='';
        viewport.setPointerCapture(event.pointerId);
      }
      const {stepX,stepY}=geometry();
      x=drag.worldX-dx/(stepX*zoom);
      y=drag.worldY-dy/(stepY*zoom);
      draw();
    },opts);
    function release(event) {
      if (!contacts.delete(event.pointerId)) return;
      if (pinch || drag?.moved) {
        suppressUntil=performance.now()+300; settle(selected);
      }
      pinch=null;drag=null;delete root.dataset.moving;
      flush();
    }
    window.addEventListener('pointerup',release,opts);
    window.addEventListener('pointercancel',release,opts);
    viewport.addEventListener('wheel',event=>{
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();halt();
        zoom=clamp(zoom*Math.exp(-event.deltaY*.008),levels[0],levels.at(-1));
        draw();flush();
        return;
      }
      const horizontal=Math.abs(event.deltaX)>Math.abs(event.deltaY)*1.3;
      const axis=horizontal?'x':'y';
      // While the paper moves, a cover can leave a stationary pointer. Finish
      // that wheel gesture in the field; a pointer moved onto paper scrolls out.
      const sameSpot=wheelRun && Math.hypot(event.clientX-wheelRun.px,event.clientY-wheelRun.py)<4;
      if (!horizontal && !event.target.closest('[data-work]') && !sameSpot) return;
      const factor=event.deltaMode===1 ? 16 : event.deltaMode===2 ? (horizontal?width:height) : 1;
      const delta=(horizontal?event.deltaX:event.deltaY)*factor;
      if (!delta || items.length<2) return;
      event.preventDefault();
      if (wheelRun?.axis!==axis) {
        halt();
        wheelRun={axis,origin:selected,total:0,px:event.clientX,py:event.clientY};
      }
      wheelRun.total+=delta;
      const {stepX,stepY}=geometry();
      if (horizontal) x+=delta/(stepX*zoom);
      else y+=delta/(stepY*zoom);
      draw();
      clearTimeout(wheelTimer);
      wheelTimer=setTimeout(()=>{
        const {origin,total}=wheelRun;
        const d=Math.sign(total);
        const next=selected===origin && Math.abs(total)>=6
          ? directionTarget(horizontal?d:0,horizontal?0:d) : places.get(selected);
        if (next) settle(next.index,zoom,false,next);
      },140);
    },{...opts,passive:false});

    const resize=new ResizeObserver(measure); resize.observe(viewport);
    function show(next,state,options={}) {
      // A moderation update can arrive between pointerdown/up or two animation
      // frames. Defer it until the user's current gesture reaches its target.
      if (options.live && (contacts.size || wheelRun || destination)) {deferred=next;return;}
      deferred=null;
      const previous=items,oldIndex=selected;
      const wasExtended=extended(),anchor=places.get(selected);
      const id=state?.active || previous[oldIndex]?.id;
      halt();drag=null;pinch=null;contacts.clear();delete root.dataset.moving;
      items=next;
      indexes=new Map(items.map((item,i)=>[item.id,i]));
      root.hidden=!items.length;
      selected=-1;
      if (!items.length) {
        board.replaceChildren();nodes.clear();places.clear();
        name.textContent='';line.textContent='';return;
      }
      let index=indexes.get(id);
      if (index===undefined && options.live && oldIndex>=0) {
        // Prefer the next surviving neighbor when the centered release retires.
        for (let distance=1;index===undefined && distance<previous.length;distance++) {
          index=indexes.get(previous[mod(oldIndex+distance,previous.length)].id)
            ?? indexes.get(previous[mod(oldIndex-distance,previous.length)].id);
        }
      }
      index ??= 0;
      if (extended()) {
        stride=strideFor(items.length);
        const col=wasExtended && anchor ? anchor.col : 0,row=wasExtended && anchor ? anchor.row : 0;
        base=index-col-stride*row;x=col+rowOffset(row);y=row*rowHeight;
      } else [x,y]=locations[index];
      zoom=Number.isFinite(state?.zoom) ? clamp(state.zoom,levels[0],levels.at(-1)) : zoom;
      measure();
      if (selected===-1) select(index);
    }
    return {show,state:()=>({zoom,active:items[selected]?.id || ''}),destroy() {
      life.abort(); halt(); resize.disconnect();
    }};
  }
  window.SugarBubbles={mount};
})();
