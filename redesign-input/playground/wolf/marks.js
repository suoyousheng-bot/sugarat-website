// Shared choreography for the 3D view and the low-memory frame player.
(() => {
  'use strict';
  const head=document.getElementById('headLayer');
  const canvas=document.getElementById('signs');
  // The same run-length/palette stamp format can be drawn into an RGB565 display buffer.
function readMarks(text){
  const bytes=Uint8Array.from(atob(text.trim()),v=>v.charCodeAt(0));
  const w=bytes[0]+bytes[1]*256,h=bytes[2]+bytes[3]*256;
  const surface=document.createElement('canvas');surface.width=w;surface.height=h;
  const c=surface.getContext('2d');if(!c)return null;
  const img=c.createImageData(w,h),rgba=img.data;
  let out=0,src=52;
  function pixel(v){
    const pal=4+(v&15)*3;
    rgba[out++]=bytes[pal];rgba[out++]=bytes[pal+1];rgba[out++]=bytes[pal+2];
    rgba[out++]=(v>>>4)*17;
  }
  while(src<bytes.length){
    const op=bytes[src++];
    if(op>=128){const v=bytes[src++];for(let j=0;j<op-127;j++)pixel(v);}
    else {for(let j=0;j<op+1;j++)pixel(bytes[src++]);}
  }
  c.putImageData(img,0,0);return surface;
}

  const bank=readMarks(document.getElementById('propAtlas').textContent);
  const ctx=canvas.getContext('2d');
  const channels={sleep:0,think:0,collapse:0,sofa:0};
  const times={sleep:0,think:0,collapse:0};
  let prev=0, modeBefore='',dirty=false, placement='', shakeAccent=0;
  const limit=x=>Math.max(0,Math.min(1,x));
  function ramp(a,b,x){const t=limit((x-a)/(b-a));return t*t*(3-2*t);}
  const pulse=(t,a,b,c,d)=>ramp(a,b,t)*(1-ramp(c,d,t));
  function stamp(icon,x,y,size,angle,opacity,aspect=1){
    if(opacity<.008||!ctx||!bank)return;
    ctx.save();
    ctx.translate(x*360,y*360);ctx.rotate(angle);ctx.scale(aspect,1);
    const side=360*size;ctx.globalAlpha=limit(opacity);
    ctx.drawImage(bank,96*icon,0,96,96,-side/2,-side/2,side,side);
    ctx.restore();
  }
  window.addEventListener('wolf-head-react',e=>{if(e.detail.type==='shake')shakeAccent=1;});
  document.addEventListener('visibilitychange',()=>{prev=0;});
  function paint(now,mode,started,reduced,pose){
    const dt=prev?Math.min(.075,Math.max(0,(now-prev)/1000)):1/60;
    prev=now;
    const elapsed=Math.max(0,(now-started)/1000);
    for(const key of Object.keys(channels)){
      if(mode===key && modeBefore!==key){
        if(key in times)times[key]=elapsed;
      }else if(key in times && (mode===key || channels[key]>.003))times[key]+=dt;
      let goal=mode===key?1:0;
      if(key==='collapse'&&goal)goal=pulse(elapsed,.05,.83,3.76,4.48);
      if(key==='think'&&goal)goal=pulse(elapsed,0,.37,2.68,3.32);
      const lambda=key==='sleep'?(goal>.5?3.2:6.4):6.0;
      channels[key]+=(goal-channels[key])*(1-Math.exp(-dt*lambda));
      if(!goal&&channels[key]<.001)channels[key]=0;
    }
    modeBefore=mode;
    const sl=channels.sleep,di=channels.collapse,th=channels.think,so=channels.sofa;
    const breath=reduced?0:Math.sin(times.sleep*2.15)*.0033*sl;
    const size=1-.282*sl-.112*di-.064*th-.016*so+breath;
    const x=-.052*sl-.015*th+.004*di;
    const y=.094*sl+.053*di+.022*th+.010*so;
    const face=pose?.eye, flinch=reduced?0:(face?.recoil||0), scowl=face?.anger||0;
    const frown=(face?.slant||0)*scowl;
    // Keep both the live skin and its baked equivalent attached to one layer.
    // The initial recoil is short; a smaller counter-tilt holds until it softens.
    const scale=size*(1-.061*flinch-.037*scowl);
    const tx=x-.007*frown, ty=y-.011*flinch+.010*scowl;
    const roll=reduced?0:(-2.45*frown+1.15*flinch);
    const transform='translate('+(tx*100).toFixed(3)+'%,'+(ty*100).toFixed(3)+'%) scale('+scale.toFixed(4)+') rotate('+roll.toFixed(3)+'deg)';
    if(placement!==transform){head.style.transform=transform;placement=transform;}
    if(!ctx)return;
    const draw=sl>.005||di>.005||th>.005;
    if(draw||dirty)ctx.clearRect(0,0,360,360);
    dirty=draw;
    if(!draw)return;
    const t=times.sleep;
    if(reduced){
      stamp(0,.707,.259,.14,-.075,sl*.94);
    }else{
      // A new small Z leaves the head while the previous one grows and lifts.
      for(let j=0;j<3;j++){
        const life=2.55,period=3.03,age=t-.54-j*period/3;
        if(age<0)continue;
        const u=(age%period)/life;
        if(u>=1)continue;
        const ease=ramp(0,1,u), a=ramp(0,.18,u)*(1-ramp(.74,1,u));
        const px=.648+.066*ease+.018*Math.sin(u*Math.PI*1.65+.30*j);
        const py=.468-.265*ease;
        const s=.041+.146*ease;
        stamp(0,px,py,s,-.11+.20*Math.sin(u*Math.PI+.4*j),sl*a);
      }
    }
    const thinkAge=times.think;
    const thinkA=th*ramp(.06,.40,thinkAge);
    stamp(1,.723+.014*Math.sin(thinkAge*2),.317-.052*ramp(0,1.2,thinkAge),.155,
      reduced?0:-.06+.095*Math.sin(thinkAge*2.1),thinkA,reduced?1:.9+.1*Math.sin(thinkAge*1.6));
    const a=times.collapse;
    shakeAccent=Math.max(0,shakeAccent-dt*1.2);
    // The staggered orbit keeps travelling while the head starts to recover.
    const dazzled=di*ramp(.46,.82,a);
    for(let i=0;i<3;i++){
      const rad=(reduced?.25:(a-.62)*3.2)+2*Math.PI*i/3;
      const front=.5+.5*Math.sin(rad);
      const cx=.5+(.197+.012*shakeAccent)*Math.cos(rad),cy=.253+.050*Math.sin(rad);
      const side=.047+.044*front;
      stamp(i===1?3:2,cx,cy,side,(reduced?0:.44*Math.sin(rad*1.2+i)),dazzled*(.65+.34*front));
    }
  }
  window.WolfMarks={paint,get state(){return {sleep:channels.sleep,dizzy:channels.collapse,think:channels.think};}};
})();
