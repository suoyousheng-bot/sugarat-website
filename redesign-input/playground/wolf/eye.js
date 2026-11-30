// Local gaze on the physical eye. Input uses screen axes: right is +x, down is +y.
(() => {
  "use strict";
  const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
  function ease(a,b,t){
    const u=limit((t-a)/(b-a),0,1);return u*u*(3-2*u);
  }
  function accent(t,a,b,c,d){
    return ease(a,b,t)*(1-ease(c,d,t));
  }
  function blink(t,a,closed=.061,open=.16,hold=.027){
    return accent(t,a,a+closed,a+closed+hold,a+closed+hold+open);
  }
  // Blinks use the active time for this take; nothing schedules a delayed blink.
  function spareBlink(t){
    const cycle=((t%17.3)+17.3)%17.3;
    return Math.max(blink(cycle,2.74),blink(cycle,6.85),blink(cycle,11.58),.67*blink(cycle,11.94,.048,.116,.012),blink(cycle,15.53));
  }
  let loungeStart=null, seatedAt=null;
  function loungeEye(t,start,ax,ay,reduced){
    // The body player may retime different stretches of the original Blender take.
    // Read its source frame so the eye reaches the cushion with the wolf.
    const sharedFrame=window.WolfLounge?.sourceFrame?.(t*1000);
    const f=Number.isFinite(sharedFrame)?sharedFrame:90+24*t;
    if(loungeStart!==start||f<168){seatedAt=null;loungeStart=start;}
    if(seatedAt===null&&f>=168)seatedAt=t;
    const couch=accent(f,78,90,95,109);
    const lift=accent(f,93,101,108,119);
    const rebound=accent(f,114,120,122,130);
    const hop=accent(f,127,134,140,150);
    const impact=accent(f,147.5,150.5,152.5,158);
    const settle=ease(159,170,f);

    // After landing the face relaxes, peeks toward the viewer and smiles again.
    // This clock continues even if a small sprite pack holds the final seated frame.
    const seated=seatedAt===null?0:t-seatedAt;
    const beat=seated%6.2;
    const check=accent(beat,1.03,1.39,1.78,2.18)+.83*accent(beat,3.16,3.48,3.74,4.10);
    const peek=settle*check;
    const blinkDepth=reduced?.64:1;
    return {
      frame:f,peek,
      gx:-.53*couch-.26*lift-.10*hop+(.10+.43*ax)*peek+.075*ax*(1-peek),
      gy:.16*couch-.54*lift+.20*rebound-.38*hop+.21*settle+(-.36+.34*ay)*peek,
      open:1-.18*couch-.25*rebound-.98*impact*blinkDepth-.46*settle+.40*peek,
      dilation:1+.20*lift+.14*hop+.07*settle-.045*peek,
      lean:-.19*couch-.10*hop-.115*settle+.15*peek,
      happy:.22*rebound+.89*impact+.94*settle-.84*peek,
      surprise:.73*lift+.49*hop+.15*peek,
      squint:.20*couch+.19*rebound+.26*impact+.18*settle-.15*peek
    };
  }
  const x={p:0,v:0},y={p:0,v:0},lid={p:1,v:0},iris={p:1,v:0};
  let stampBefore=null, priorMode="",angerAt=-Infinity,angerDirection=1,cooldownUntil=-Infinity;
  const slant={p:0,v:0},smile={p:0,v:0},wide={p:0,v:0},narrow={p:0,v:0};
  const scowl={p:0,v:0},flinch={p:0,v:0};
  // The only evidence source is accepted raw input in the shared controller.
  // It handles touch, mouse, pen and IMU at their natural sampling rates.
  let path=null;
  function resetScrub(){path=null;}
  function observeAim(px,py,stamp){
    if(!Number.isFinite(stamp)||!Number.isFinite(px)||!Number.isFinite(py))return;
    if(stamp<cooldownUntil)return;
    if(priorMode&&priorMode!=="look"&&priorMode!=="idle"){resetScrub();return;}
    if(!path||stamp-path.last>470||stamp<path.last){
      path={last:stamp,edgeAt:stamp,x:px,y:py,dir:0,turns:[]};return;
    }
    const p=path;p.last=stamp;
    const dx=px-p.x,dy=py-p.y,dir=Math.sign(dx);
    if(!p.dir){
      if(Math.abs(dx)>=.36&&Math.abs(dx)>.95*Math.abs(dy)){
        p.dir=dir;p.x=px;p.y=py;p.edgeAt=stamp;
      }
      return;
    }
    if(dir===p.dir){
      p.x=px;p.y=py;p.edgeAt=stamp;return;
    }
    if(Math.abs(dx)<.34||Math.abs(dx)<Math.abs(dy)*.95)return;
    // Ignore simultaneous contradictory synthetic coordinates; don't reject a
    // real fast excursion just because it sent several events in the same frame.
    if(stamp<=p.edgeAt)return;
    p.dir=dir;p.x=px;p.y=py;p.edgeAt=stamp;
    p.turns=p.turns.filter(t=>stamp-t<=1300);
    if(p.turns.length&&stamp-p.turns[p.turns.length-1]<50)return;
    p.turns.push(stamp);
    if(p.turns.length===3){
      angerAt=stamp;angerDirection=dir;cooldownUntil=stamp+2280;path=null;
    }
  }
  function clear(){
    angerAt=-Infinity;cooldownUntil=-Infinity;resetScrub();
  }
  function follow(s,goal,dt,w){
    // Closed-form critically damped motion. Even if the target switches
    // from a far-corner gaze to a sleep or faint, position AND velocity carry through.
    const delta=s.p-goal, j=s.v+w*delta, decay=Math.exp(-w*dt);
    s.p=goal+(delta+j*dt)*decay;s.v=(s.v-w*j*dt)*decay;
  }
  // Three independent controls reshape the same surface-bound patch of ink.
  // Width and height are multipliers. Softness runs from pointed to full-sided.
  const inkWidth={p:1,v:0},inkHeight={p:1,v:0},inkSoftness={p:0,v:0};
  function eyeShape(mode,t,dt,ax,ay,direct,lounge,startle,anger,reduced){
    let width=1,height=1,softness=0;
    function blend(amount,w,h,s){
      width+=(w-width)*amount;
      height+=(h-height)*amount;
      softness+=(s-softness)*amount;
    }
    if(lounge){
      const f=lounge.frame;
      blend(accent(f,78,90,96,105),.53,1.27,-.70);  // Sight the cushion.
      blend(accent(f,95,102,109,118),1.45,.68,.95);  // Burst into the first hop.
      blend(accent(f,114,120,124,130),.48,.53,.87);  // Check the rebound.
      blend(accent(f,127,134,140,149),.52,1.29,-.66);
      blend(accent(f,147,150,153,159),1.45,.59,-.30);
      blend(ease(159,170,f),1.38,.67,.39);
      blend(lounge.peek,.68,1.18,-.42);
    }else if(mode==="think"){
      // A tap: a tiny first take, a tall inspecting glance, then a second look.
      blend(accent(t,0,.075,.25,.38),.46,.33,.74);
      blend(accent(t,.27,.48,.85,1.13),.45,1.29,-.84);
      blend(accent(t,1.28,1.44,1.75,2.13),.54,.44,.76);
    }else if(mode==="collapse"||mode==="fall"||mode==="faint"){
      blend(accent(t,0,.10,.34,.59),1.47,.68,.97);
      blend(accent(t,.48,.70,1.04,1.41),.46,.36,.72);
      const wobble=accent(t,1.22,1.53,2.59,3.17);
      blend(wobble,.88+.22*Math.cos((t-1.50)*4.6),.91+.10*Math.sin((t-1.50)*4.6),.42);
      blend(accent(t,3.12,3.43,3.72,4.10),.61,1.21,-.58);
    }else if(mode==="sleep"){
      blend(accent(t,.02,.23,.37,.62),1.18,.83,.26);
      blend(ease(.45,1.40,t),1.39,.55,-.55);
    }else if(mode==="wake"){
      blend(1-ease(.10,.84,t),1.38,.57,-.53);
      blend(accent(t,.34,.61,.87,1.30),1.31,.91,.74);
    }else if(direct){
      // A far look becomes long and narrow even when the finger pauses there.
      blend(ease(.19,.86,Math.hypot(ax,ay)),.39,1.29,-.86);
    }else if(!reduced){
      const beat=t%12.9;
      // A watchful glance and one small, rounded second look between long rests.
      blend(accent(beat,.72,1.18,1.69,2.17),.64,1.20,-.64);
      blend(accent(beat,4.64,5.17,5.63,6.20),.64,.67,.68);
    }
    blend(startle,1.47,.68,.98);
    blend(anger,1.32,.72,-.86);
    if(reduced){
      width=1+.84*(width-1);
      height=1+.84*(height-1);
      softness*=.88;
    }
    // Keep both derivatives through an interruption. A repeated render at one
    // timestamp must retain the exact same silhouette on native and 3D paths.
    if(dt>0){
      follow(inkWidth,width,dt,31);
      follow(inkHeight,height,dt,33);
      follow(inkSoftness,softness,dt,27);
    }
    return {width:limit(inkWidth.p,.35,1.48),height:limit(inkHeight.p,.35,1.32),
            softness:limit(inkSoftness.p,-1,1)};
  }

  function sample(stamp,ctx={}){
    const mode=ctx.mode||"idle",reduced=!!ctx.reduced;
    const start=Number.isFinite(ctx.start)?ctx.start:stamp,t=Math.max(0,(stamp-start)*.001);
    const gap=stampBefore===null?0:(stamp-stampBefore)*.001;
    const dt=gap>.28?0:limit(gap,0,.065);
    stampBefore=stamp;
    const ax=limit(Number(ctx.aimX)||0,-1,1),ay=limit(Number(ctx.aimY)||0,-1,1);
    const hx=limit(Number(ctx.pose?.lookX)||0,-1.05,1.05);
    const hy=limit(Number(ctx.pose?.lookY)||0,-1.05,1.05);
    if(mode!==priorMode){
      // A deliberate new action owns the expression, even halfway through a scowl.
      if(["think","sofa","relax","sleep","wake","collapse","fall","faint"].includes(mode))clear();
      if(mode!=="sofa"&&mode!=="relax"){loungeStart=null;seatedAt=null;}
      priorMode=mode;
    }
    const direct=mode==="look"||(mode==="idle"&&(ctx.down||ctx.dragging||Math.hypot(ax,ay)>.04));
    const lounge=mode==="sofa"||mode==="relax"?loungeEye(t,start,ax,ay,reduced):null;
    let gx=0,gy=0,open=1,dilation=1;
    if(direct){
      // Eyes pick up the target before the neck. Once the head points there,
      // the eye relaxes a little in its socket but keeps looking at that target.
      gx=.98*ax-.21*hx;gy=.94*ay-.18*hy;
      const pursuit=Math.min(1,Math.hypot(ax-hx,ay-hy));
      dilation=1+.105*pursuit+(ctx.down?.035:0);
      open=1-(reduced?0:.94*spareBlink(t));
    }else if(mode==="think"){
      const glance=accent(t,.03,.24,.87,1.27),second=accent(t,1.05,1.49,2.02,2.72);
      gx=.48*glance-.30*second+.16*ax;gy=-.58*glance-.21*second+.12*ay;
      open=.97-.19*glance-(reduced?0:.88*blink(t,1.10));
      dilation=1-.11*glance+.045*second;
    }else if(lounge){
      ({gx,gy,open,dilation}=lounge);
    }else if(mode==="sleep"){
      const dip=accent(t,.02,.25,.30,.53), settle=ease(.5,1.38,t);
      gx=-.12*dip*(1-settle);gy=.17*dip+.23*settle;
      open=(1-.43*dip)*(1-settle);
      dilation=1+.08*settle;
    }else if(mode==="wake"){
      // 'start' may already be in the middle of the original wake take.
      const waking=ease(.10,.84,t),focus=accent(t,.44,.74,1.02,1.38);
      gx=.16*focus+.15*ax*waking;gy=.22*(1-waking)-.13*focus+.12*ay*waking;
      open=waking;
      dilation=1+.11*focus;
    }else if(mode==="fall"||mode==="collapse"||mode==="faint"){
      const hesitate=accent(t,.025,.20,.30,.60),slip=accent(t,.37,.66,.77,1.01);
      const stunned=ease(.65,.93,t)*(1-ease(3.11,3.78,t));
      const u=limit((t-.75)/2.65,0,1), phase=4*Math.PI*u-.82;
      const orbit=reduced?0:stunned*(.65-.32*u);
      gx=.23*hesitate-.42*slip+orbit*Math.cos(phase);
      gy=-.18*hesitate+.30*slip+orbit*.87*Math.sin(phase);
      open=1-.16*hesitate-.34*slip-.13*stunned-(reduced?0:.86*blink(t,3.83,.065,.19,.044));
      dilation=1+.14*slip-.12*stunned;
    }else{
      const beat=t%12.9,side=Math.floor(t/12.9)%2?-1:1;
      // Small glances on unequal beats keep the unprompted eye alive between blinks.
      const a=accent(beat,.88,1.075,1.63,1.95),b=accent(beat,4.77,5.07,5.78,6.27);
      const c=accent(beat,8.65,8.83,9.06,9.3);
      if(!reduced){
        gx=side*(.305*a-.245*b+.16*c)+.036*Math.sin(1.26*t);
        gy=-.125*a+.135*b-.16*c+.025*Math.sin(t*.91);
        open=1-spareBlink(t);dilation=1+.04*a-.035*b;
      }
    }
    // These four shape controls describe the outline of one solid oval. No pupil or new part is drawn.
    // Signed slant is screen-relative; happy, surprise, squint and anger are unit envelopes.
    let lean=0,happy=0,surprise=0,squint=0;
    if(lounge){
      ({lean,happy,surprise,squint}=lounge);
    }else if(mode==="think"){
      const notice=accent(t,.005,.105,.27,.70),inquiry=accent(t,.14,.40,1.11,1.57);
      const compare=accent(t,1.18,1.58,2.18,2.77);
      surprise=.76*notice+.38*inquiry;
      lean=-.46*inquiry+.24*compare;squint=.28*compare;
      gx+=.12*inquiry-.07*compare;gy-=.12*inquiry;
      dilation+=.24*notice+.10*inquiry;
    }else if(mode==="collapse"||mode==="fall"||mode==="faint"){
      const caught=accent(t,.015,.15,.34,.72),stagger=accent(t,.50,.82,2.75,3.62);
      surprise=.96*caught+.24*stagger;
      lean=.39*stagger*Math.sin(4*Math.PI*limit((t-.73)/2.6,0,1));
      squint=.30*stagger;dilation+=.09*caught;
    }else if(mode==="sleep"){
      const nod=accent(t,.03,.23,.32,.55);
      squint=.30*nod+.56*ease(.64,1.36,t);lean=-.12*nod;
    }else if(mode==="wake"){
      surprise=.42*accent(t,.30,.61,.96,1.46);
      happy=.18*accent(t,.61,.86,1.07,1.39);
    }else if(direct){
      const pursuit=limit(Math.hypot(ax-hx,ay-hy),0,1);
      lean=.14*(ax-hx);surprise=.21*pursuit;
    }
    const age=(stamp-angerAt)*.001;
    const startle=Number.isFinite(age)?accent(age,0,.086,.15,.36):0;
    const mad=Number.isFinite(age)?accent(age,.145,.41,1.26,2.02):0;
    if(startle>0||mad>0){
      open+=startle*(1-open);open+=(.51-open)*mad;
      surprise=surprise*(1-mad)+(1-surprise)*startle;
      happy*=1-mad;
      lean=lean*(1-mad)+angerDirection*.97*mad;
      squint=Math.max(squint,.93*mad);
      gx=gx*(1-.52*mad)+(.33*angerDirection)*mad;
      gy+=.14*mad-.17*startle;
      dilation=dilation*(1-mad)+.91*mad+.18*startle;
    }
    if(reduced){gx*=.72;gy*=.72;dilation=1+(dilation-1)*.62;}
    const radius=Math.hypot(gx,gy);if(radius>.94){gx*=.94/radius;gy*=.94/radius;}
    open=limit(open,0,1);
    // Fast target acquisition and a slower return. The lid responds faster
    // during closure so a short natural blink actually reads at 30 and 60 fps.
    const returnHome=direct&&Math.abs(ax)+Math.abs(ay)<.07;
    const eyeRate=direct?(returnHome?17:42):mode==="collapse"||mode==="fall"?27:23;
    follow(x,gx,dt,reduced?21:eyeRate);follow(y,gy,dt,reduced?21:eyeRate);
    follow(lid,open,dt,open<lid.p?64:38);follow(iris,dilation,dt,16);
    follow(slant,limit(lean,-1,1),dt,27);follow(smile,limit(happy,0,1),dt,23);
    follow(wide,limit(surprise,0,1),dt,34);follow(narrow,limit(squint,0,1),dt,29);
    follow(scowl,mad,dt,28);follow(flinch,startle,dt,32);
    // Keep the diagnostic unit envelopes on the eye pose for both render paths.
    // Shared head placement reads them even when WebGL is unavailable.
    const shape=eyeShape(mode,t,dt,ax,ay,direct,lounge,startle,mad,reduced);
    return {...shape,x:limit(x.p,-1,1),y:limit(y.p,-1,1),open:lid.p<.003?0:limit(lid.p,0,1),
      dilation:limit(iris.p,.7,1.27),slant:limit(slant.p,-1,1),happy:limit(smile.p,0,1),
      surprise:limit(wide.p,0,1),squint:limit(narrow.p,0,1),anger:limit(scowl.p,0,1),recoil:limit(flinch.p,0,1)};
  }
  if(typeof document!=="undefined")document.addEventListener("visibilitychange",()=>{if(document.hidden)clear();});
  window.GrayEyeMotion={sample,observeAim,resetScrub};
})();

// One connected ink shape, drawn in the plane of the wolf's original display.
(() => {
  'use strict';
  const size=96, canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const unit=n=>clamp(Number(n)||0,0,1);

  const rimSamples=Array.from({length:33},(_,j)=>Math.cos(j*Math.PI/32));
  function cap(u,power){
    if(power===2)return Math.sqrt(Math.max(0,1-u*u));
    return Math.pow(Math.max(0,1-Math.pow(Math.abs(u),power)),1/power);
  }
  // Scale about the gaze point, preserving the eye's own aspect ratio.
  // Both halves are checked as tilted lids and a smile have different extrema.
  function safeScale(cx,cy,rx,angle,up,low,bow,tilt,taper,power){
    const c=Math.cos(angle),s=Math.sin(angle),room=.945**2-cx*cx-cy*cy;
    let k=1;
    for(const u of rimSamples){
      const edge=cap(u,power),y0=bow*(1-u*u)+tilt*u;
      const px=rx*u;
      for(let side=0;side<2;side++){
        const py=side===0?y0-up*edge*(1+taper*u):y0+low*edge*(1-.24*taper*u);
        const vx=c*px-s*py,vy=s*px+c*py;
        if((cx+k*vx)**2+(cy+k*vy)**2<=.945**2)continue;
        const v2=vx*vx+vy*vy, dot=cx*vx+cy*vy;
        if(v2>.00001)k=Math.min(k,(Math.sqrt(dot*dot+v2*room)-dot)/v2);
      }
    }
    return k;
  }
  function form(s){
    const x=clamp(Number(s.x)||0,-1,1),y=clamp(Number(s.y)||0,-1,1);
    const o=unit(s.open??1), dilation=clamp(s.dilation||1,.7,1.24);
    const happy=unit(s.happy),alarm=unit(s.surprise),squint=unit(s.squint),anger=unit(s.anger);
    const slant=clamp(Number(s.slant)||0,-1,1);
    // The whole oval follows the gaze. The fully shut line still sits on the pane.
    const active=.69+.31*o, cx=(.275*x)*active;
    const cy=(.210*y)*active+.085*(1-o)-.043*alarm;
    const angle=-.055+.064*x-.028*y;
    const radius=(.557+.104*happy+.068*squint-.09*alarm)*(1+.18*(dilation-1));
    const spread=.728*(1+.46*(dilation-1))*(1+.14*alarm);
    const gap=o*(1-.78*happy);
    const upper=.035+spread*gap*(1-.78*squint);
    const lower=.035+spread*gap*(1-.16*squint);
    // A relaxed smile arches up. A sleeping lid curves gently in the other direction.
    const arch=.118*(1-o)-.425*happy+.019*squint;
    const tilt=.418*slant+.035*x;
    const taper=.69*slant*squint;
    const opacity=.69+.31*Math.min(1,o*2+.32*happy);
    const color=[
      (245+4*alarm-2*anger)/255,
      (184+14*happy+24*alarm-26*anger)/255,
      (204-6*happy+11*alarm-37*anger)/255
    ];
    const width=clamp(Number(s.width)||1,.23,1.58);
    const height=clamp(Number(s.height)||1,.26,1.48);
    const soft=clamp(Number(s.softness)||0,-1,1);
    const power=2+(soft>0?1.9:.67)*soft;
    const rx=radius*width;
    // Keep a quiet, readable lid at full closure even when a gaze minifies.
    const up=.027+(upper-.027)*height,low=.027+(lower-.027)*height;
    const bend=arch*(.50+.50*height),lean=tilt*(.58+.42*height);
    const scale=safeScale(cx,cy,rx,angle,up,low,bend,lean,taper,power);
    return [cx,cy,rx*scale,angle,up*scale,low*scale,bend*scale,lean*scale,taper,opacity,...color,power];
  }
  const neutral={x:0,y:0,open:1,dilation:1};
  let params=form(neutral), signature=params.map(v=>Math.round(v*540));
  let revision=1,painted=0;
  function sample(stamp,context){
    const eye=window.GrayEyeMotion.sample(stamp,context);
    const next=form(eye);let changed=false;
    for(let i=0;i<next.length;i++){
      const v=Math.round(next[i]*540);
      if(v!==signature[i]){signature[i]=v;changed=true;}
    }
    params=next;eye.form=next;if(changed)revision++;
    return eye;
  }
  const samples=52, points=[];
  for(let j=0;j<=samples;j++){
    const a=Math.PI-j*Math.PI/samples;
    points.push([Math.cos(a),Math.sin(a)]);
  }
  const toCss=(ink,factor)=>'rgb('+ink.map(c=>Math.round(clamp(c*factor,0,1)*255)).join(',')+')';
  function texture(){
    if(!ctx||painted===revision)return canvas;
    painted=revision;
    const [cx,cy,rx,angle,up,low,arch,tilt,taper,opacity,r,g,b,power]=params,ink=[r,g,b];
    const h=size/2;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,size,size);ctx.save();
    ctx.translate(h*(1+cx),h*(1+cy));ctx.scale(h,h);ctx.rotate(angle);
    ctx.beginPath();
    let started=false;
    for(const [u] of points){
      const curve=cap(u,power);
      const y=arch*(1-u*u)+tilt*u-up*curve*(1+taper*u);
      if(!started){ctx.moveTo(rx*u,y);started=true;}else ctx.lineTo(rx*u,y);
    }
    for(let j=samples;j>=0;j--){
      const u=points[j][0],curve=cap(u,power);
      ctx.lineTo(rx*u,arch*(1-u*u)+tilt*u+low*curve*(1-.24*taper*u));
    }
    ctx.closePath();
    const pigment=ctx.createLinearGradient(0,-1,0,1);
    pigment.addColorStop(0,toCss(ink,1.035));pigment.addColorStop(1,toCss(ink,.965));
    ctx.fillStyle=pigment;ctx.globalAlpha=opacity;ctx.fill();ctx.restore();
    return canvas;
  }
  window.GrayEye={sample,form,texture,get revision(){return revision;},get canvas(){return texture();}};
})();

