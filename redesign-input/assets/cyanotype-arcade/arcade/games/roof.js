/* Roof Run — Pip carries the last reel to the rooftop cinema. */
window.SugarArcadeGames = window.SugarArcadeGames || {};
window.SugarArcadeGames.roof = function roofRun(api) {
  const TAU = Math.PI * 2;
  const ink = '#202c36', paper = '#ffedc8', red = '#ee584e';
  const stages = [
    {name:'Laundry Lane', sky:'#626c83', low:'#e5a58c', cloud:'#dfa69a', far:'#777787', mid:'#505968', front:'#855b57', side:'#614651', accent:'#ffce96', dims:[[0,267,93],[77,251,62],[177,258,58],[272,235,59],[383,246,74]]},
    {name:'Neon Street', sky:'#353452', low:'#bf7d86', cloud:'#aa7587', far:'#676078', mid:'#424960', front:'#65546b', side:'#3f4059', accent:'#f9bb9e', dims:[[0,259,90],[91,239,60],[212,256,51],[280,232,57],[386,247,74]]},
    {name:'Rooftop Cinema', sky:'#273b4c', low:'#b78975', cloud:'#977785', far:'#586974', mid:'#344d57', front:'#82635e', side:'#554a53', accent:'#f6d49a', dims:[[0,268,95],[103,243,54],[189,252,53],[307,227,51],[396,234,88]]}
  ];
  const totalJumps = stages.length * 4;
  let level, ledge, score, phase, elapsed, clock, camera, homeX, charge, flight, missY, missSpeed;
  let landPulse, paused, checkpointScore, skyline, citySheets, ended;
  const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x));
  function noise(i) { const value=Math.sin(i*127.1+311.7)*43758.5453; return value-Math.floor(value); }
  function stage() { return stages[level]; }
  function platform(index) { return stage().dims[index]; }
  function sendStats() { api.stats((level*4+ledge)+' / '+totalJumps,stage().name); }
  function enterLevel(index) {
    level=index;ledge=0;homeX=platform(0)[0];camera=homeX-106;phase='idle';elapsed=0;landPulse=.15;
    charge=0;flight=null;skyline=null;citySheets=[];checkpointScore=score;sendStats();
  }
  function start() {
    const saved=api.get('checkpoint',null);
    const checkpoint=saved && Number.isInteger(saved.level) && saved.level>0 && saved.level<stages.length && Number.isInteger(saved.score) && saved.score>=0 && saved.score<=saved.level*60;
    score=checkpoint?saved.score:0;clock=0;ended=false;paused=false;
    enterLevel(checkpoint?saved.level:0);
    api.announce(checkpoint?'Pip and the film are back at '+stage().name+'.':'Hold to charge, then release to jump to the next roof.');
  }
  function press() {
    if(paused||ended)return;
    if(phase==='fall' && elapsed>.18) respawn();
    if(phase!=='idle')return;
    phase='charge';charge=0;elapsed=0;
  }
  function launch(power) {
    if(paused||phase!=='charge')return;
    const next=platform(ledge+1);
    flight={x:homeX,y:platform(ledge)[1],dx:34+power*118,height:35+power*53,dy:next[1]-platform(ledge)[1],duration:.47+power*.29};
    phase='fly';elapsed=0;api.sound('jump');
  }
  function release() { if(phase==='charge') launch(charge); }
  function cancel() { if(phase==='charge'){phase='idle';charge=0;} }
  function command(name) {
    if(name!=='primary'||paused||ended)return;
    if(phase==='fall')respawn();
    if(phase==='idle')press();
    if(phase==='charge')launch(clamp((platform(ledge+1)[0]-homeX-34)/118,0,1));
  }
  function key(key,down) {
    if(key===' '||key==='Space'||key==='Spacebar'||key==='Enter'||key==='ArrowUp') { if(down)press();else release(); }
  }
  function respawn() { phase='idle';flight=null;elapsed=0;charge=0;landPulse=.28; }
  function landed() {
    const dest=platform(ledge+1),landing=flight.x+flight.dx;
    if(Math.abs(landing-dest[0])>dest[2]/2-3) {
      phase='fall';elapsed=0;missY=dest[1];missSpeed=180;api.sound('miss');
      api.announce('Missed the landing. The film is safe. Try again from the last roof.');return;
    }
    const perfect=Math.abs(landing-dest[0])<9;
    homeX=landing;ledge++;score+=perfect?15:10;phase='idle';flight=null;landPulse=1;elapsed=0;charge=0;
    sendStats();api.sound(perfect?'perfect':'land');
    if(ledge===4) {
      phase=level===stages.length-1?'show':'transfer';
      if(phase==='show') {
        api.set('checkpoint',null);
        api.announce('Film delivered. The rooftop show is starting!');
      } else {
        api.set('checkpoint',{level:level+1,score});
        api.announce(stage().name+' complete. Next up: '+stages[level+1].name+'.');
      }
    } else if(perfect) api.announce('Perfect landing! The film is safe.');
  }
  function position(t,shot) {
    return [shot.x+shot.dx*t,shot.y+shot.dy*t-4*shot.height*t*(1-t)];
  }
  function actorPosition() {
    if(phase==='fly')return position(Math.min(1,elapsed/flight.duration),flight);
    if(phase==='fall')return [flight.x+flight.dx+elapsed*46,missY];
    return [homeX,platform(ledge)[1]];
  }
  function update(dt) {
    if(paused||ended)return;
    dt=clamp(dt,0,.06);clock+=dt;elapsed+=dt;landPulse=Math.max(0,landPulse-dt*3.4);
    if(phase==='charge')charge=Math.min(1,charge+dt/1.02);
    if(phase==='fly'&&elapsed>=flight.duration)landed();
    if(phase==='fall'){missY+=missSpeed*dt;missSpeed+=590*dt;if(elapsed>.82)respawn();}
    if(phase==='transfer'&&elapsed>1.03)enterLevel(level+1);
    if(phase==='show'&&elapsed>2.2) {
      phase='end';ended=true;api.sound('win');api.end({title:'Showtime on the rooftop',detail:'Pip delivered the last reel across 3 neighborhoods and 12 rooftops.',score});
    }
    const [worldX]=actorPosition();
    const target=(phase==='fall'?homeX:worldX)-(ledge===4?166:106);
    camera+=(target-camera)*(1-Math.exp(-dt*8));
  }
  function rect(c,x,y,w,h,color) { c.fillStyle=color;c.fillRect(x,y,w,h); }
  function polygon(c,points,color) {
    c.beginPath();c.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);
    c.closePath();c.fillStyle=color;c.fill();
  }
  function circle(c,x,y,r,color) { c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill(); }
  function oval(c,x,y,w,h,color,tilt=0) { c.beginPath();c.ellipse(x,y,w,h,tilt,0,TAU);c.fillStyle=color;c.fill(); }
  function line(c,x,y,x2,y2,color,width=1) { c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineWidth=width;c.strokeStyle=color;c.stroke(); }
  function arcLine(c,x,y,r,a,b,color,width=1) { c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=width;c.strokeStyle=color;c.stroke(); }
  function buffer(w,h) {
    if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(w,h);
    if(typeof document==='undefined')return null;
    const b=document.createElement('canvas');b.width=w;b.height=h;return b;
  }
  function skyLayer(c) {
    const p=stage(), grad=c.createLinearGradient(0,0,0,350);
    grad.addColorStop(0,p.sky);grad.addColorStop(.39,p.sky);grad.addColorStop(.95,p.low);c.fillStyle=grad;c.fillRect(0,0,400,400);
    const mx=258-level*13,my=98+level*5;
    circle(c,mx,my,31,'#f3c895');circle(c,mx,my,28,'#f8d6a4');
    arcLine(c,mx,my,25,.16,2.2,'#e5b888',1.3);
    for(let hole=0;hole<4;hole++) {
      const a=hole*TAU/4-.6;circle(c,mx+Math.cos(a)*14,my+Math.sin(a)*14,5.5,'#d5aa89');
    }
    circle(c,mx,my,2.8,'#cfa486');
    for(let i=0;i<38;i++) {
      const x=15+noise(i+77)*370,y=28+noise(i+34)*145;
      if(Math.hypot(x-mx,y-my)<37)continue;
      const r=i%7===0?1.15:.6;circle(c,x,y,r,'#efc9af');
      if(i%11===0){line(c,x-2.6,y,x+2.6,y,'#f2d4b4',.7);line(c,x,y-2.6,x,y+2.6,'#f2d4b4',.7);}
    }
    for(let i=0;i<8;i++) {
      const x=noise(i+8)*400,y=131+noise(i+9)*72;
      polygon(c,[[x-38,y+2],[x-13,y],[x+9,y-3],[x+28,y-3],[x+53,y],[x+14,y+2]],p.cloud);
    }
    for(let i=0;i<950;i++) {
      c.fillStyle=i%2?'rgba(252,217,169,.12)':'rgba(38,43,63,.15)';
      c.fillRect(noise(i+11)*400,noise(i+1472)*400,.75,.75);
    }
  }
  function city(c,factor,base,stride,tone,scroll=camera*factor,width=400) {
    const p=stage();
    const left=Math.floor((scroll-50)/stride),right=Math.ceil((scroll+width+40)/stride);
    for(let i=left;i<=right;i++) {
      const x=Math.round(i*stride-scroll),seed=i+level*29+Math.round(factor*100),w=stride+2,h=15+noise(seed)*70,y=base-h;
      rect(c,x,y,w,400-y,tone);
      if(noise(seed+41)>.45){rect(c,x+w*.3,y-7,w*.28,7,tone);rect(c,x+w*.36,y-12,1.2,6,tone);}
      if(i%5===0)polygon(c,[[x-1,y],[x+w*.49,y-12],[x+w+1,y]],tone);
      for(let row=0;row<3;row++)for(let col=0;col<3;col++) {
        if(noise(seed*13+row*7+col)>.63)
          rect(c,x+5+col*(w-6)/3,y+9+row*10,2.4,3.5,factor>.4?p.low:'#b69892');
      }
    }
  }
  function paintCity(c,index,factor,base,stride,tone) {
    // Each district's static architecture is printed once. Only its parallax offset changes.
    const origin=-75,width=680;
    if(citySheets[index]===undefined){
      const sheet=buffer(width,400);
      if(sheet)city(sheet.getContext('2d'),factor,base,stride,tone,origin,width);
      citySheets[index]=sheet;
    }
    if(citySheets[index])c.drawImage(citySheets[index],Math.round(origin-camera*factor),0);
    else city(c,factor,base,stride,tone);
  }
  function washing(c,x,y,time) {
    c.strokeStyle='#333b48';c.lineWidth=1.5;c.beginPath();c.moveTo(x-20,y-30);c.quadraticCurveTo(x+2,y-18,x+24,y-28);c.stroke();
    line(c,x-20,y,x-20,y-34,ink,2);line(c,x+24,y,x+24,y-33,ink,2);
    const sway=Math.sin(time*1.8+x)*1.7;
    polygon(c,[[x-14,y-27],[x-4,y-24],[x-3+sway,y-14],[x-13+sway,y-15]],'#dfb5a0');
    polygon(c,[[x+3,y-24],[x+8,y-24],[x+10,y-22],[x+14,y-23],[x+12+sway,y-17],[x+9+sway,y-19],[x+9+sway,y-12],[x+1+sway,y-12]],'#a9c9c4');
    line(c,x-12,y-29,x-12,y-25,'#dea054',1.3);line(c,x+4,y-26,x+4,y-22,'#dea054',1.3);
  }
  function sign(c,x,y,index) {
    const w=32,h=12;
    rect(c,x-w/2,y-h,w,h,ink);rect(c,x-w/2+2,y-h+2,w-4,h-4,'#504153');
    c.fillStyle=index%2?'#ffc0a5':'#a2d1c5';c.font='bold 8px monospace';c.textAlign='center';c.fillText(index%2?'LUX':'NUIT',x,y-3);
    line(c,x-w/2-2,y-1,x+w/2+2,y-1,'#ec8e91',1.2);
  }
  function screen(c,x,y,on) {
    line(c,x-27,y,x-27,y-48,ink,3);line(c,x+27,y,x+27,y-48,ink,3);
    rect(c,x-31,y-54,62,37,ink);rect(c,x-28,y-51,56,31,on?'#ffe4ab':'#a79793');
    if(on){const bounce=Math.sin(clock*5)*2;circle(c,x+10,y-39+bounce,5,'#8e655f');line(c,x-21,y-27,x+20,y-27,'#b58b79',1);
      polygon(c,[[x-22,y-28],[x-8,y-39],[x+1,y-32],[x+8,y-35],[x+20,y-28]],'#9d7f74');}
  }
  function spareCan(c,x,y) {
    // A lidded 16 mm reel carrier rests on the roof. Its mark belongs to the tin.
    c.save();c.translate(x,y);c.rotate(-.045);
    oval(c,0,0,20,2.4,'rgba(29,35,42,.47)');
    rect(c,-19,-11,38,8,'#92989b');
    oval(c,0,-3,19,3.2,'#aeb1ad');oval(c,0,-10.7,19,5.4,ink);
    oval(c,0,-11.2,18.1,4.7,'#e3d9c4');
    arcLine(c,0,-12,9,Math.PI+.35,TAU-.46,'#b8b7a8',.7);
    rect(c,-18,-8.7,36,6,'#cfcbbd');
    api.mark?.(c,0,-6.1,25.5,{ink:'#333841',alpha:.91});
    c.restore();
  }
  function foreground(c,index) {
    const [wx,y,w]=platform(index),x=wx-camera,l=x-w/2,r=x+w/2,p=stage();
    if(r<0||l>400)return;
    rect(c,l+2,y+8,w-2,400-y,p.front);
    rect(c,r-10,y+8,10,400-y,p.side);
    polygon(c,[[l-5,y],[r+1,y],[r+5,y+5],[l-2,y+5]],ink);
    rect(c,l-2,y+5,w+5,4,p.accent);rect(c,l+1,y+9,w,4,p.side);
    for(let row=0;row<5;row++)for(let col=0;col<Math.floor((w-10)/15);col++) {
      const xx=l+7+col*15,yy=y+22+row*18;
      rect(c,xx,yy,7,10,p.side);
      if((index*3+col+row*2)%4===0){rect(c,xx+1,yy+1,5,6,'#ecc295');line(c,xx+3,yy,xx+3,yy+8,p.side,1);}
    }
    for(let k=0;k<4;k++)line(c,r-8+k*2,y+13,r-8+k*2,390,'rgba(37,42,48,.18)',.8);
    if(index===4&&level===2)screen(c,x+5,y,phase==='show'||phase==='end');
    else if(level===0&&index%2===0)washing(c,x+7,y,clock);
    else if(level===1&&index!==0)sign(c,x,y+27,index);
    else if(index%3===0){rect(c,r-15,y-15,7,15,p.side);rect(c,r-17,y-16,11,3,ink);}
    if(index%2===0)spareCan(c,x-w*.31,y-.5);
    if(index===ledge+1) {
      rect(c,x-7,y-1.7,14,2.5,'#ffd897');
      const bob=Math.sin(clock*3.4)*1.5;
      polygon(c,[[x-3,y-9+bob],[x+3,y-9+bob],[x,y-5+bob]],'#ffe7af');
    }
  }
  function pip(c,x,y) {
    const inAir=phase==='fly'||phase==='fall',q=phase==='charge'?charge:0;
    const step=inAir?1:0,bob=inAir?0:Math.sin(clock*3)*.4;
    c.save();c.translate(x,y+bob);c.rotate(phase==='fall'?Math.min(.6,elapsed*.8):inAir?-.07+elapsed*.2:q*.075);
    c.scale(1+.08*q+.03*landPulse,1-.16*q-.065*landPulse);
    // Scarf and folded coat make the silhouette readable even at badge size.
    const tail=inAir?8:2+Math.sin(clock*3)*1.5;
    polygon(c,[[-4,-19],[-15-tail,-21+q*2],[-13-tail,-17],[-18-tail,-15],[-7,-15]],'#c54146');
    line(c,-4,-10,-6-step*3,-2-step*3,ink,3);line(c,1,-9,3+step*4,-1-step*2,ink,3.1);
    oval(c,-6-step*3,-1-step*3,3.6,1.7,ink);oval(c,4+step*4,0-step*2,3.8,1.7,ink);
    polygon(c,[[-5,-23],[3,-22],[6,-9],[2,-7],[-9,-8]],ink);
    polygon(c,[[-4.5,-22],[2,-21],[4.5,-10],[-7.4,-10]],paper);
    polygon(c,[[-4,-21],[.5,-18],[-2,-15]],'#d2aa87');
    line(c,0,-16,1,-11,'#a98272',.8);
    circle(c,1,-28,7.8,ink);oval(c,2.8,-27.6,6.8,6.5,'#f1b48e');oval(c,8.2,-26.6,2.6,1.6,'#e6a485');
    circle(c,6.1,-29,1.05,ink);
    polygon(c,[[-11,-30],[-9,-36],[-3,-39],[5,-38],[9,-33],[13,-32],[11,-30],[-1,-30],[-6,-28]],'#a63f43');
    polygon(c,[[-10,-31],[-8,-35],[-3,-38],[4,-37],[8,-33],[11,-32],[-2,-31],[-6,-29]],red);
    line(c,-7,-35,-2,-37,'#ff9c79',1.2);
    line(c,3,-21,8,-15,ink,2.2);
    const cyl=inAir?Math.sin(elapsed*10)*1.2:0;
    circle(c,9,-13+cyl,5.5,ink);circle(c,9,-13+cyl,4.6,'#d2d0bc');
    for(let i=0;i<3;i++){const a=i*TAU/3+.3;circle(c,9+Math.cos(a)*2.6,-13+cyl+Math.sin(a)*2.6,.75,'#777a76');}
    c.restore();
  }
  function trajectory(c) {
    const dest=platform(ledge+1),origin=platform(ledge),dx=34+charge*118,shot={x:homeX,y:origin[1],dx,height:35+charge*53,dy:dest[1]-origin[1]};
    for(let n=1;n<=10;n++){const t=n/10,[x,y]=position(t,shot);circle(c,x-camera,y-2,n===10?3:1.25,n===10?'#ffceb0':'#eed2b0');}
    const x=homeX-camera,y=origin[1]+12;
    rect(c,x-20,y,40,3,ink);rect(c,x-19,y+1,38*charge,1.5,'#ffd09c');
  }
  function draw(c) {
    if(!skyline){const b=buffer(400,400);if(b){skyLayer(b.getContext('2d'));skyline=b;}}
    c.save();
    if(skyline)c.drawImage(skyline,0,0,400,400);else skyLayer(c);
    paintCity(c,0,.21,265,35,stage().far);paintCity(c,1,.48,311,52,stage().mid);
    for(let i=0;i<5;i++)foreground(c,i);
    if(phase==='charge')trajectory(c);
    const [x,y]=actorPosition();
    if(phase==='show'||phase==='end'){
      const dest=platform(4),wallX=dest[0]-camera+5,wallY=dest[1];
      polygon(c,[[x-camera+7,y-16],[wallX-26,wallY-49],[wallX+26,wallY-21]],'rgba(255,226,166,.21)');
    }
    if(phase!=='fly'&&phase!=='fall')oval(c,x-camera,y+1,8+landPulse*2,1.8,'rgba(25,34,43,.3)');
    pip(c,x-camera,y);
    if(landPulse>.1&&phase==='idle'){
      for(let i=0;i<3;i++){const offset=(1-landPulse)*13+4;circle(c,x-camera+(-1+i)*offset,y-3-(1-landPulse)*(4+i%2*4),landPulse*1.3,'#fbe2aa');}
    }
    c.restore();
  }
  function pause(){paused=true;cancel();}
  function resume(){paused=false;}
  return { start,update,draw,press,move(){},release,cancel,key,command,pause,resume,
    getState(){return {level:level+1,ledge,score,phase,charge,homeX,checkpointScore};} };
};
