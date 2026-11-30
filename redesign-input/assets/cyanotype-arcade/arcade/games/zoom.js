(() => {
  'use strict';
  window.SugarArcadeGames ||= {};
  window.SugarArcadeGames.zoom = api => {
    const W=820,H=592,ink='#22394b',teal='#147a77',pale='#a6cfbb',red='#cc5143',warm='#eab670',cream='#f7e0b1',lemon='#ebd369';
    const nearest=(n,a,b)=>Math.max(a,Math.min(n,b));
    const quests=[
      {id:'pip',label:'Pip, no hat',clue:'Rooftop · A film reel',intro:'Pip took off his red hat. Find someone holding a silver film reel on the cinema roof.',win:'You found Pip',x:614,y:154},
      {id:'rain',label:'Upside-down umbrella',clue:'West side · Umbrella tip up',intro:'Look west of the stalls for a pink raincoat. She has turned a blue umbrella into a basket.',win:'An umbrella basket',x:136,y:438},
      {id:'fish',label:'Fishbowl courier',clue:'East side · Letter in a yellow hat',intro:'Someone on Flower Street is waiting for a delivery. Find a courier with a yellow hat and a little fishbowl.',win:'Goldfish, right on time',x:696,y:505}
    ];
    const people=[
      [95,200,'hatter',.92],[178,179,'window',.8],[288,200,'redhat',1],
      [386,220,'basket',.96],[443,154,'window',.76],[537,167,'redhat',.85],[614,154,'pip',1.15],[695,210,'window',.8],
      [54,348,'reader',1],[112,318,'redhat',.9],[209,328,'pear',.93],[282,343,'hatter',1.12],[342,311,'window',.9],[411,350,'redhat',1.02],[477,325,'reader',.88],[548,348,'pear',1.06],[623,344,'basket',1.1],[728,330,'window',.95],[781,354,'redhat',.88],
      [60,451,'basket',1.04],[136,438,'rain',1.16],[218,417,'reader',.92],[301,468,'redhat',1.13],[365,411,'pear',.92],[453,442,'hatter',1.08],[550,416,'umbrella',1],[628,460,'redhat',1],[729,416,'reader',1.02],[797,459,'hatter',1],
      [84,555,'pear',.96],[192,524,'hatter',1.1],[266,552,'umbrella',1.09],[352,541,'reader',1],[457,537,'basket',1.05],[559,563,'redhat',1.1],[625,525,'reader',.95],[696,505,'fish',1.17],[785,556,'basket',1.12]
    ];
    const titleOf={redhat:'A red hat, but not our person.',hatter:'A scarf, but not the item in your clue.',umbrella:'An umbrella, but the right way up.',pip:'That is Pip. Check who you are looking for.',rain:'She is collecting raindrops. Look for someone else this time.',fish:'The fish is swimming. Check who you are looking for.'};
    let stage=0,cx=318,cy=339,mag=1,found=false,started=false,paused=false,touch=null,clock=0,miss=0,cache=null,feedback='';
    function pos(x,y){return [cx+(x-200)/mag,cy+(y-201)/mag];}
    function bounds(){
      const edge=200/mag;
      cx=nearest(cx,edge,W-edge);
      cy=nearest(cy,201/mag,H-199/mag);
    }
    function save(){api.set('market-v1',{stage,cx,cy,mag,found});}
    function info(){const q=quests[stage];api.stats((stage+(found?1:0))+' / '+quests.length,q.label);api.announce(found?q.win+'. Tap for the next clue.':q.intro);}
    function setStage(n){stage=n;found=false;feedback='';miss=0;mag=1;cx=318;cy=339;info();save();}
    function start(){
      paused=false;clock=0;miss=0;touch=null;feedback='';
      const s=(!started&&api.get('market-v1',null))||{};
      started=true;
      if(Number.isInteger(s.stage)&&s.stage>=0&&s.stage<quests.length&&Number.isFinite(s.cx)&&Number.isFinite(s.cy)){
        stage=s.stage;cx=s.cx;cy=s.cy;mag=s.mag===1.65?1.65:1;found=s.found===true;bounds();info();
      }else setStage(0);
    }
    function zoom(){if(found)return;mag=mag===1?1.65:1;bounds();api.sound('tap');api.announce(mag===1?'Back to the full street view.':'Zoomed in 1.65×. Look closely at what they are holding.');save();}
    function inspect(x,y){
      if(found){setStage((stage+1)%quests.length);return;}
      const [wx,wy]=pos(x,y);
      let best=null,dist=Infinity;
      for(const p of people){
        const dx=(wx-p[0])/(16*p[3]),dy=(wy-(p[1]-18*p[3]))/(25*p[3]),d=dx*dx+dy*dy;
        if(d<=1&&d<dist){best=p;dist=d;}
      }
      if(best&&best[2]===quests[stage].id){found=true;cx=best[0];cy=best[1]-18;mag=1.65;bounds();feedback='';api.sound('win');info();save();return;}
      feedback=best?(titleOf[best[2]]||'They are holding a different item.'):'Nobody here. Drag the street, then tap a person.';miss=1.6;api.sound('tap');api.announce(feedback);
    }
    function command(k){if(paused)return;
      if(k==='primary'){inspect(200,201);return;}
      if(k==='magnify'||k==='zoom'){zoom();return;}
      if(found)return;
      const step=30/mag;
      if(k==='left')cx-=step;else if(k==='right')cx+=step;else if(k==='up')cy-=step;else if(k==='down')cy+=step;else return;
      bounds();save();
    }
    function press(x,y){if(!paused)touch={x,y,lx:x,ly:y,drag:false,found};}
    function move(x,y){if(!touch||paused||touch.found)return;
      if(!touch.drag&&Math.hypot(x-touch.x,y-touch.y)<6)return;touch.drag=true;
      cx-=(x-touch.lx)/mag;cy-=(y-touch.ly)/mag;touch.lx=x;touch.ly=y;bounds();
    }
    function release(x,y){if(!touch||paused)return;const t=touch;move(x,y);touch=null;
      if(t.drag){save();return;}if(t.found){inspect(x,y);return;}
      if(Math.hypot(x-267,y-329)<23){zoom();return;}
      if(y<91){info();return;}inspect(x,y);
    }
    function update(dt){if(!paused){clock+=dt;miss=Math.max(0,miss-dt);}}
    function poly(g,points,fill,stroke=ink,w=1.2){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
    function line(g,points,c=ink,w=1.2){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke();}
    function disc(g,x,y,rx,ry,color,stroke=null,w=1){g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);if(color){g.fillStyle=color;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
    function box(g,x,y,w,h,c,stroke=null){g.fillStyle=c;g.fillRect(x,y,w,h);if(stroke){g.strokeStyle=stroke;g.lineWidth=1.2;g.strokeRect(x,y,w,h);}}
    function round(g,x,y,w,h,r,fill,stroke=null){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.1;g.stroke();}}
    function text(g,s,x,y,font,color,maxWidth=Infinity){g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.font=font.replace('sans-serif','"Instrument Sans", sans-serif');const width=g.measureText(s).width;if(width>maxWidth)g.font=g.font.replace(/([\d.]+)px/,(_,size)=>(Number(size)*maxWidth/width)+'px');g.fillText(s,x,y);}
    function rand(i){return((Math.sin(i*172.13+7.23)*25432.12)%1+1)%1;}
    function facade(g,x,base,w,h,i){
      const y=base-h,face=[pale,'#d9a981','#6faaa0','#c68b76','#d5c196'][i%5],side=i%2?teal:'#8f695c';
      box(g,x,y,w,h,face,ink);poly(g,[[x+w-12,y],[x+w,y],[x+w,base],[x+w-12,base]],side);
      for(let t=13;t<h-8;t+=21)line(g,[[x+2,y+t],[x+w-13,y+t]],'#344c4840',.65);
      for(let t=11;t<w-17;t+=19){for(let r=17;r<h-23;r+=39){
        box(g,x+t,y+r,10,19,ink);box(g,x+t+1,y+r+2,7,13,(r+t+i)%3===0?lemon:'#a8bbb0');
        line(g,[[x+t+4,y+r+2],[x+t+4,y+r+17]],ink,1);box(g,x+t-1,y+r+17,12,2,side);
      }}
      if(i%3===0){poly(g,[[x-3,y+1],[x+8,y-13],[x+w-6,y-13],[x+w+3,y+1]],red);
        for(let k=9;k<w;k+=9)line(g,[[x+k,y-12],[x+k-4,y]],'#733e3b',.8);}
      else{box(g,x-3,y-3,w+5,4,cream,ink);box(g,x+9,y-15,12,12,side,ink);}
      if(i%4===0){line(g,[[x+w*.63,y-3],[x+w*.63,y-30]],ink,1.5);line(g,[[x+w*.63-11,y-27],[x+w*.63+12,y-24]],ink,1);}
    }
    function flowers(g,x,y,k){
      line(g,[[x,y+5],[x+2,y-11],[x+7,y-17]],teal,1.7);line(g,[[x,y],[x-5,y-12]],teal,1);
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5;disc(g,x+7+Math.cos(a)*3.4,y-17+Math.sin(a)*3.4,2.8,2.8,k%2?red:cream);}
      disc(g,x+7,y-17,2.2,2.2,lemon);
    }
    function shop(g,x,y,w,id){
      const cy=y+38,color=[red,teal,'#cd8649',teal,red][id%5],trims=[cream,lemon,cream,pale,lemon];
      box(g,x+3,y+4,w-6,40,'#425651',ink);box(g,x+8,y+12,w-16,24,'#233e44');
      for(let i=0;i<10;i++){const col=[warm,teal,red,cream][(id+i)%4];
        if(id%3===0)disc(g,x+12+i*(w-25)/9,y+29+((i+id)%3)*2,3.5,3,col);
        else{box(g,x+11+i*(w-24)/9,y+20+(i%3),4,13,col,ink);}}
      poly(g,[[x,y],[x+6,y-13],[x+w-4,y-13],[x+w+3,y]],color);
      for(let b=8;b<w-4;b+=13){poly(g,[[x+b-3,y-12],[x+b+3,y-12],[x+b+2,y],[x+b-6,y]],trims[id%5],null);}
      box(g,x-2,y-1,w+6,5,color,ink);box(g,x+1,cy,w-1,8,trims[id%5],ink);
      box(g,x+8,cy+8,4,9,ink);box(g,x+w-12,cy+8,4,9,ink);
      if(id%4===1){box(g,x+w-16,y-34,12,28,cream,ink);text(g,'TEA',x+w-10,y-23,'bold 7px sans-serif',ink,10);}
      if(id===2||id===6){const tag=x+w*.48;box(g,tag-17,y-10,34,8,cream);api.mark(g,tag,y-6,20,{alpha:.9});}
      if(id%3===2){for(let b=0;b<3;b++)flowers(g,x+10+b*7,cy-3,b);}
      // Every counter has its own stock, a useful landmark when revisiting a clue.
      if(id%5===0){
        for(let k=0;k<3;k++){const fx=x+13+k*21;line(g,[[fx,y+5],[fx,y+14]],cream,.8);
          disc(g,fx,y+18,2.7,5.6,pale,ink,.6);poly(g,[[fx,y+22],[fx-3,y+26],[fx+3,y+26]],red,ink,.55);disc(g,fx+.4,y+15.3,.7,.65,ink);}
      }else if(id%5===1){
        for(let k=0;k<2;k++){const bx=x+20+k*25;disc(g,bx,y+31,7,2,cream,ink,.8);
          poly(g,[[bx-7,y+31],[bx-4,y+35],[bx+3,y+35],[bx+7,y+31]],pale,ink,.8);
          line(g,[[bx+2,y+30],[bx+7,y+21]],cream,.9);line(g,[[bx+5,y+30],[bx+10,y+22]],cream,.8);
          for(let q=0;q<2;q++){g.beginPath();g.moveTo(bx-3+q*4,y+28);g.bezierCurveTo(bx-8+q*4,y+25,bx+1+q*4,y+24,bx-2+q*4,y+21);g.strokeStyle=pale;g.lineWidth=.9;g.stroke();}}
      }else if(id%5===3){
        const ax=x+w*.41;box(g,ax-9,y+27,22,8,warm,ink);disc(g,ax,y+26,7.8,2.2,ink);disc(g,ax,y+26,2,.7,lemon);
        line(g,[[ax+8,y+27],[ax+9,y+17],[ax+15,y+14]],lemon,1.8);
        poly(g,[[ax+12,y+16],[ax+14,y+10],[ax+23,y+7],[ax+25,y+16],[ax+17,y+17]],warm);line(g,[[ax+16,y+14],[ax+22,y+11]],cream,.9);
      }else if(id%5===4){
        for(let k=0;k<3;k++){const kx=x+15+k*18,ky=y+12+(k%2)*4;
          poly(g,[[kx,ky-4],[kx+5,ky],[kx,ky+7],[kx-5,ky]],k%2?teal:lemon,ink,.7);
          line(g,[[kx,ky+7],[kx+2,ky+10],[kx,ky+13],[kx+2,ky+15]],cream,.7);}
      }
    }
    function lamp(g,x,y){line(g,[[x,y],[x+1,y+7]],ink,.7);disc(g,x+1,y+11,5.2,6.5,red,ink,.7);line(g,[[x+1,y+6],[x+1,y+15]],warm,.9);box(g,x-2,y+16,6,1.5,ink);}
    function wheel(g,x,y,r){disc(g,x,y,r,r,null,ink,2);disc(g,x,y,r-2,r-2,null,pale,1);for(let i=0;i<8;i++){const a=i*.785;line(g,[[x,y],[x+r*Math.cos(a),y+r*Math.sin(a)]],ink,.6);}}
    function bike(g,x,y){wheel(g,x-10,y,8);wheel(g,x+12,y,8);line(g,[[x-10,y],[x-2,y-10],[x+4,y],[x-10,y],[x-2,y-10],[x+10,y-10],[x+12,y]],red,2);line(g,[[x+11,y-10],[x+8,y-17],[x+15,y-16]],ink,1.7);}
    function reel(g,x,y){disc(g,x,y,5.9,6.4,'#c5c9b5',ink,1.3);
      for(let i=0;i<4;i++){const a=i*Math.PI/2;disc(g,x+Math.cos(a)*3.1,y+Math.sin(a)*3.2,1.2,1.4,ink);}disc(g,x,y,.9,1,ink);}
    function actor(g,p){
      const [x,y,type,scale]=p;g.save();g.translate(x,y);g.scale(scale,scale);
      const tint={redhat:teal,hatter:red,reader:'#48566b',basket:'#cc744b',pear:lemon,window:'#678f82',pip:cream,fish:teal,rain:'#d9858c',umbrella:'#b48f60'}[type];
      disc(g,0,1,9,2.1,'#42453e43');
      line(g,[[-4,-8],[-5,-1],[-8,0]],ink,2.6);line(g,[[3,-7],[4,-1],[7,-1]],ink,2.7);
      if(type==='pear')poly(g,[[-5,-24],[-10,-11],[-8,-6],[8,-5],[10,-12],[4,-24]],tint);
      else poly(g,[[-5,-24],[-9,-19],[-8,-7],[7,-7],[7,-18],[4,-24]],tint);
      if(type==='pip'){line(g,[[-4,-23],[-2,-18],[1,-20],[4,-17]],ink,1);line(g,[[0,-17],[1,-8]],ink,.7);}
      disc(g,0,-28,4.7,5.7,cream,ink,1);poly(g,[[-5,-28],[-6,-32],[-2,-35],[2,-34],[5,-32],[3,-30],[0,-31],[-1,-28]],ink,null);
      disc(g,2.1,-28,.7,.7,ink);line(g,[[4,-27],[5.4,-26]],ink,.6);
      if(type==='redhat'||type==='fish'||type==='window'){
        const cap=type==='redhat'?red:type==='fish'?lemon:pale;
        disc(g,-1,-33,6.3,3.5,cap,ink,.8);poly(g,[[0,-33],[9,-32],[5,-30],[-1,-30]],cap,ink,.7);
      }
      if(type==='rain'){poly(g,[[-5,-25],[-6,-30],[-2,-35],[3,-35],[6,-31],[4,-30],[1,-32],[-3,-30],[-3,-25]],'#d9858c',ink,.7);}
      if(type==='fish'){poly(g,[[0,-35],[0,-39],[5,-38],[5,-34]],cream,ink,.65);line(g,[[.3,-38],[3,-36.8],[5,-38]],red,.55);}
      if(type==='reader'){line(g,[[1,-28],[6,-28]],ink,.8);disc(g,3,-28,1.7,1.5,null,ink,.6);}
      if(type==='hatter'){poly(g,[[-2,-25],[6,-24],[6,-21],[10,-18],[9,-15],[3,-21],[-4,-22]],cream,ink,.7);}
      if(type==='reader'){poly(g,[[-4,-17],[0,-19],[7,-18],[6,-10],[0,-11],[-5,-10]],pale);line(g,[[0,-18],[0,-12]],ink,.7);}
      if(type==='basket'){poly(g,[[2,-14],[12,-14],[10,-7],[4,-7]],warm);g.strokeStyle=ink;g.lineWidth=1;g.beginPath();g.arc(7,-14,4,Math.PI,Math.PI*2);g.stroke();}
      if(type==='pip'){reel(g,7,-16);line(g,[[-4,-18],[1,-15],[4,-16]],ink,1.6);}
      if(type==='fish'){disc(g,5,-15,8,6.5,pale,ink,1.1);line(g,[[-1,-16],[10,-16]],'#588f95',.8);disc(g,6,-14,2.8,1.5,red);poly(g,[[3.7,-14],[1.5,-16],[1.6,-12]],red,null);line(g,[[0,-21],[9,-21]],ink,1);}
      if(type==='umbrella'){line(g,[[6,-17],[5,-43]],ink,1.4);poly(g,[[-5,-40],[1,-45],[6,-46],[13,-44],[17,-40]],lemon,ink,1);}
      if(type==='rain'){line(g,[[3,-15],[11,-22],[13,-12]],ink,1.3);poly(g,[[3,-14],[7,-8],[13,-7],[18,-11],[19,-16],[13,-13],[9,-13]],'#4387a2');line(g,[[12,-10],[12,-21]],ink,1);}
      g.restore();
    }
    function scenery(g){
      g.lineJoin='round';g.lineCap='round';box(g,-500,-500,1800,1500,'#edc9a3');
      box(g,0,0,W,245,'#315d72');disc(g,680,48,25,25,lemon);
      for(let i=0;i<65;i++){const sx=rand(i+419)*W,sy=rand(i+782)*90;disc(g,sx,sy,.65+(i%3)*.19,.65,cream);}
      for(let i=0;i<17;i++){const x=i*51-10,y=74+rand(i)*44;poly(g,[[x,y],[x+16,y-14],[x+16,y-19],[x+30,y-18],[x+31,y-10],[x+50,y+1],[x+50,212],[x,211]],'#517d82',null);}
      let x=-10;for(let i=0;x<W;i++){const w=62+rand(i+16)*31,h=85+rand(i+31)*61;facade(g,x,217,w,h,i);x+=w;}
      // Screen and a real projection booth give the first clue a legible silhouette.
      box(g,573,155,91,40,'#ad907e',ink);line(g,[[569,155],[664,155]],ink,3);box(g,637,125,23,19,cream,ink);box(g,635,144,28,4,ink);line(g,[[639,148],[638,154]],ink,2);
      for(let r=0;r<7;r++){const y=227+r*52;line(g,[[0,y],[W,y-9]],'#b18567',.8);for(let i=0;i<24;i++){const a=(i*46+Math.floor(rand(i+r)*21)+r*19)%W;line(g,[[a,y+13],[a+5+(i%3)*3,y+12]],'#b08b71',.8);}}
      for(let i=0;i<9;i++){const x=i*97-5,y=262+(i%3)*7;shop(g,x,y,81,i);}
      for(let i=0;i<9;i++){const x=i*103-26,y=368+(i%3)*7;if(i%3!==1)shop(g,x,y,66,10+i);}
      for(let i=0;i<7;i++){const x=i*127+28;g.beginPath();g.moveTo(x-45,205);g.quadraticCurveTo(x+25,235,x+81,207);g.strokeStyle=ink;g.lineWidth=1.2;g.stroke();for(let j=0;j<4;j++)lamp(g,x-28+j*29,210+(j===1||j===2?8:1));}
      for(const p of people)actor(g,p);
      bike(g,247,451);bike(g,504,492);bike(g,49,524);
      for(const [tx,ty] of [[377,470],[606,530],[171,493],[754,500]]){box(g,tx-7,ty-18,14,18,teal,ink);for(let j=0;j<5;j++)flowers(g,tx+(j-2)*3,ty-19,j);}
      // Dry-ink flecks are seeded once, so the print stays still while the viewer pans.
      for(let i=0;i<3200;i++){g.fillStyle=i%3?'#fde2a72c':'#35505b23';g.fillRect(rand(i+159)*W,rand(i+712)*H,i%5===0?1.8:.82,.82);}
    }
    function canvasForScene(){
      if(cache===null){
        let c;if(typeof OffscreenCanvas!=='undefined')c=new OffscreenCanvas(W*1.5,H*1.5);
        else if(typeof document!=='undefined'){c=document.createElement('canvas');c.width=W*1.5;c.height=H*1.5;}
        if(c){const r=c.getContext('2d');if(r){r.scale(1.5,1.5);scenery(r);cache=c;}}
      }
      return cache;
    }
    function draw(g){
      const q=quests[stage];g.save();g.fillStyle='#779c91';g.fillRect(0,0,400,400);g.save();g.translate(200,201);g.scale(mag,mag);g.translate(-cx,-cy);
      const surface=canvasForScene();if(surface)g.drawImage(surface,0,0,W,H);else scenery(g);
      g.restore();
      if(!found){
        const cc=miss>0?red:'#f8ebca';for(let i=0;i<4;i++){g.save();g.translate(200,201);g.rotate(i*Math.PI/2);line(g,[[-12,-9],[-12,-13],[-8,-13]],ink,2.8);line(g,[[-12,-9],[-12,-13],[-8,-13]],cc,1.2);g.restore();}
      }else{
        const radius=31+3*Math.sin(clock*3);g.strokeStyle=cream;g.lineWidth=2.2;g.beginPath();g.arc(200,201,radius,0,Math.PI*2);g.stroke();
      }
      round(g,92,38,216,46,7,'#f8e5c1f2',ink);text(g,found?'Found!':q.label,200,51,'700 16px sans-serif',ink,202);text(g,found?q.win:q.clue,200,72,'600 11px sans-serif',ink,202);
      const prompt=found?(stage===2?'All found · Again':'Tap · Next clue'):miss>0?feedback.split(/[.,]/)[0]:'Drag · Tap a person';
      round(g,98,314,151,31,13,found?red:ink);
      let caption=prompt;g.font='600 13px \"Instrument Sans\",sans-serif';while(caption.length>1&&g.measureText(caption+(caption===prompt?'':'…')).width>133)caption=caption.slice(0,-1).trimEnd();text(g,caption+(caption===prompt?'':'…'),173.5,330,'600 13px sans-serif',cream,133);
      if(!found){disc(g,267,329,13,13,cream,ink,1.5);text(g,mag===1?'＋':'−',267,329,'700 17px sans-serif',ink);}
      for(let i=0;i<3;i++)disc(g,191+i*9,354,2.7,2.7,i<stage||(i===stage&&found)?red:cream,ink,.7);
      g.restore();
    }
    return {start,update,draw,press,move,release,cancel(){touch=null;},command,
      key(k,down){if(down&&k.startsWith('Arrow'))command(k.slice(5).toLowerCase());},
      pause(){paused=true;touch=null;},resume(){paused=false;},getState(){return {stage,cx,cy,mag,found,clue:quests[stage].clue};}};
  };
})();
