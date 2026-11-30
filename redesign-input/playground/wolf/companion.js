
(() => {
"use strict";
// Six real facial shape controls and the head orientation sampled from the Blender files.
// The first three entries of each working pose are view-space YXZ Euler channels; the
// angles in these takes stay well clear of gimbal lock. The renderer receives a quaternion.
(() => {
  "use strict";
  const index={"idle":{"offset":0,"count":84,"duration":4.15},"sleep":{"offset":1260,"count":35,"duration":1.68333},"sofa":{"offset":1785,"count":153,"duration":7.58333},"think":{"offset":4080,"count":67,"duration":3.31667},"fall":{"offset":5085,"count":91,"duration":4.48333}};
  const packed=Uint8Array.from(atob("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"),x=>x.charCodeAt(0));
  const data=new DataView(packed.buffer);
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const baseYaw=.24, basePitch=-.005;
  function fromAngles(yaw,pitch,roll){
    const cy=Math.cos(.5*yaw), sy=Math.sin(.5*yaw), cp=Math.cos(.5*pitch), sp=Math.sin(.5*pitch);
    const cr=Math.cos(.5*roll),sr=Math.sin(.5*roll);
    return [cy*sp*cr+sy*cp*sr,sy*cp*cr-cy*sp*sr,cy*cp*sr-sy*sp*cr,cy*cp*cr+sy*sp*sr];
  }
  function product(a,b){
    const [i,j,k,r]=a,[x,y,z,w]=b;
    return [r*x+i*w+j*z-k*y,r*y+j*w+k*x-i*z,r*z+k*w+i*y-j*x,r*w-i*x-j*y-k*z];
  }
  function toAngles(q){
    const l=Math.hypot(...q),x=q[0]/l,y=q[1]/l,z=q[2]/l,w=q[3]/l;
    return [Math.atan2(2*(x*z+w*y),1-2*(x*x+y*y)),Math.asin(clamp(2*(w*x-y*z),-1,1)),
      Math.atan2(2*(x*y+w*z),1-2*(x*x+z*z))];
  }
  const base=fromAngles(baseYaw,basePitch,0);
  const width=9, clips={};
  for(const [name,spec] of Object.entries(index)){
    const values=new Float64Array(spec.count*width), tangents=new Float64Array(values.length);
    for(let i=0;i<spec.count;i++){
      const k=spec.offset+i*15;
      const q=Array.from({length:4},(_,j)=>data.getInt16(k+2*j,true)/32767);
      const angles=toAngles(product(base,q)), offset=i*width;
      values.set(angles,offset);
      for(let j=0;j<6;j++)values[offset+3+j]=data.getUint8(k+8+j)/255;
    }
    // Monotone cubic Hermite tangents. There is a shared derivative at each source
    // sample and shape weights stay within the range set by the two source keys.
    for(let i=1;i<spec.count-1;i++){
      for(let k=0;k<width;k++){
        const n=i*width+k,a=values[n]-values[n-width],b=values[n+width]-values[n];
        tangents[n]=a*b>0?2*a*b/(a+b):0;
      }
    }
    // The authored idle closes within a fraction of a degree of its first pose.
    // Match that tiny residual smoothly at the end of the cycle.
    if(name==="idle"){
      const last=(spec.count-1)*width;
      for(let j=0;j<width;j++)values[last+j]=values[j];
      for(let j=0;j<width;j++){
        const a=values[j]-values[last-width+j],b=values[width+j]-values[j];
        tangents[j]=tangents[last+j]=(a*b>0?2*a*b/(a+b):0);
      }
    }
    clips[name]={values,tangents,count:spec.count,duration:spec.duration};
  }

  // Find the quiet parts of the real idle take, using a small time window.
  // The companion can glance curiously there without competing with an authored turn.
  const idle=clips.idle,idleSteps=idle.count-1,idleQuiet=new Float64Array(idle.count);
  for(let i=0;i<idleSteps;i++){
    let speed=0;
    for(let j=-2;j<=2;j++){
      const a=((i+j+idleSteps)%idleSteps)*width,b=((i+j+1+idleSteps)%idleSteps)*width;
      speed+=Math.hypot(idle.values[b]-idle.values[a],idle.values[b+1]-idle.values[a+1],idle.values[b+2]-idle.values[a+2]);
    }
    speed*=idleSteps/(5*idle.duration);
    idleQuiet[i]=1/(1+2.4*speed*speed);
  }
  idleQuiet[idleSteps]=idleQuiet[0];
  function ease(u){u=clamp(u,0,1);return u*u*(3-2*u);}
  function lobe(t,lo,peak,end){
    if(t<=lo||t>=end)return 0;
    return t<=peak?ease((t-lo)/(peak-lo)):1-ease((t-peak)/(end-peak));
  }
  function quietAt(second){
    const t=second/idle.duration*idleSteps, i=Math.min(idleSteps-1,Math.floor(t));
    return idleQuiet[i]+(idleQuiet[i+1]-idleQuiet[i])*ease(t-i);
  }
  // Monotone, once differentiable mapping from screen time to the original fall.
  // In the supplied take the sideways collapse is concentrated into 0.15 seconds.
  // Give the tip-over and recovery more time while retaining each original pose.
  const fallBeats=[0,.18,.38,.52,.87,1.19,1.66,3.48,3.78,4.15,4.42,clips.fall.duration];
  const fallSource=[0,.12,.305,.447,.603,.87,1.38,3.86,4.10,4.29,4.44,clips.fall.duration];
  const fallSlope=fallBeats.map((t,i)=>{
    if(!i||i===fallBeats.length-1)return 1;
    const a=(fallSource[i]-fallSource[i-1])/(t-fallBeats[i-1]);
    const b=(fallSource[i+1]-fallSource[i])/(fallBeats[i+1]-t);
    return 2*a*b/(a+b);
  });
  function fallAt(t){
    if(t<=0||t>=clips.fall.duration)return clamp(t,0,clips.fall.duration);
    let i=1;while(fallBeats[i]<t)i++;
    const j=i-1,span=fallBeats[i]-fallBeats[j],u=(t-fallBeats[j])/span,one=1-u;
    return (1+2*u)*one*one*fallSource[j]+u*one*one*span*fallSlope[j]+
      u*u*(3-2*u)*fallSource[i]-u*u*one*span*fallSlope[i];
  }

  function readClip(clip,second,out){
    const u=clamp(second/clip.duration,0,1)*(clip.count-1);
    const i=Math.min(clip.count-2,Math.floor(u)),f=u-i,f2=f*f;
    const a=(1+2*f)*(1-f)*(1-f), b=f*(1-f)*(1-f),c=f2*(3-2*f),d=f2*(f-1);
    for(let j=0;j<width;j++){
      const k=i*width+j;
      out[j]=a*clip.values[k]+b*clip.tangents[k]+c*clip.values[k+width]+d*clip.tangents[k+width];
    }
  }

  // An exact underdamped solution for a step in a target. Reactivity is measured
  // in seconds rather than display frames; reversal keeps the existing velocity.
  function spring(s,goal,dt,response,damping){
    if(dt<=0)return;
    const e=s.p-goal, vel=s.v, b=(vel+damping*e)/response;
    const t=response*dt, c=Math.cos(t),n=Math.sin(t),env=Math.exp(-damping*dt);
    s.p=goal+env*(e*c+b*n);
    s.v=env*(vel*c-(damping*b+response*e)*n);
  }

  const xs={p:0,v:0}, ys={p:0,v:0}, bank={p:0,v:0}, raise={p:0,v:0}, touch={p:0,v:0}, touchBank={p:0,v:0};
  const pose=new Float64Array(width),velocity=new Float64Array(width);
  const offset=new Float64Array(width),inertia=new Float64Array(width);
  const target=new Float64Array(width),before=new Float64Array(width),after=new Float64Array(width);
  let lastStamp=null,lastMode="",downBefore=false,strokeClock=0,contactSide=1,blendAge=10,decay=16;
  let cueX=0,cueY=0,inputX=0,inputY=0;

  function sourceTime(mode,elapsed){
    if(mode==="idle")return ((elapsed%clips.idle.duration)+clips.idle.duration)%clips.idle.duration;
    if(mode==="collapse"||mode==="fall")return fallAt(elapsed);
    if(mode==="sleep"){
      const span=clips.sleep.duration;
      if(elapsed<span)return span-Math.max(0,elapsed);
      return Math.min(.17,span*.12)*(.5-.5*Math.cos((elapsed-span)*Math.PI/2.35));
    }
    return elapsed;
  }
  function desired(ctx,elapsed,future,out){
    const mode=ctx.mode||"idle", reduced=!!ctx.reduced;
    const sx=clamp(xs.p+xs.v*future,-1.035,1.035),sy=clamp(ys.p+ys.v*future,-1.035,1.035);
    const tilt=bank.p+bank.v*future,perk=raise.p+raise.v*future;
    const attention=touch.p+touch.v*future;
    const direct=mode==="look";
    if(direct){
      out[0]=baseYaw*(1-sx*sx)+(.875*sx);
      out[1]=basePitch+.30*sy;
      out[2]=-.061*sx;
      out[3]=1;for(let i=4;i<width;i++)out[i]=0;
    }else{
      const name=mode==="wake"?"sleep":mode==="collapse"?"fall":mode;
      const clip=clips[name]||clips.idle;
      readClip(clip,sourceTime(mode,elapsed+future),out);
      // During an authored close-up the wolf still notices the direction of
      // contact. Sleeping and waking retain the source take's full silhouette.
      const gaze=mode==="sleep"||mode==="wake"?0:mode==="idle"?.11:.095;
      out[0]+=gaze*sx;
      out[1]+=gaze*.47*sy;
      out[2]-=gaze*.31*sx;
    }
    if(!reduced){
      const t=elapsed+future;
      if(mode==="idle"){
        // Unequal pauses separate two small glances. Breathing and a short
        // roll use the head pivot alone; the native face and ears retain their shape.
        const beat=((t%13.7)+13.7)%13.7;
        const side=Math.floor(Math.max(0,t)/13.7)%2?-1:1;
        const curiosity=side*(.097*lobe(beat,1.62,2.34,3.45)-.079*lobe(beat,7.13,7.71,8.91));
        const inhaling=Math.sin(2*Math.PI*t/3.55)+.25*Math.sin(2*Math.PI*t/5.27);
        const space=quietAt(sourceTime(mode,t))*(1-.78*clamp(attention,0,1));
        out[0]+=space*curiosity;
        out[1]+=space*(.010*inhaling-.24*Math.abs(curiosity));
        out[2]+=space*(-.47*curiosity+.0055*inhaling);
      }else if(mode==="sleep"){
        const first=lobe(t,0,.23,.47),second=lobe(t,.88,1.18,1.69);
        out[0]+=.022*first-.014*second;
        out[1]+=.077*first+.042*second;
        out[2]-=.034*first+.019*second;
      }else if(mode==="collapse"||mode==="fall"){
        const hesitation=lobe(t,.02,.25,.53);
        const slip=lobe(t,.50,.87,1.17), rebound=lobe(t,.87,1.17,1.64);
        const recovery=lobe(t,3.75,4.07,4.30)-.48*lobe(t,4.21,4.32,4.47);
        out[0]+=.036*hesitation-.022*slip+.015*rebound;
        out[1]-=.030*hesitation-.019*slip+.014*rebound+.025*recovery;
        out[2]-=.057*hesitation-.044*slip+.025*rebound+.034*recovery;
      }
    }
    if(!reduced && mode!=="sleep" && mode!=="wake"){
      const influence=direct?1:.38;
      out[1]-=influence*.035*perk+.025*attention;
      out[2]-=influence*.058*tilt+.014*(touchBank.p+touchBank.v*future);
    }
  }

  function sample(stamp,ctx){
    const mode=ctx.mode||"idle";
    const initial=lastStamp===null, gap=initial?0:(stamp-lastStamp)/1000;
    const dt=clamp(gap,0,.075);
    lastStamp=stamp;
    const px=clamp(Number(ctx.aimX)||0,-1,1),py=clamp(Number(ctx.aimY)||0,-1,1);
    const down=!!ctx.down;
    if(down&&!downBefore){strokeClock=0;contactSide=px<-.025?-1:1;}
    downBefore=down;strokeClock+=dt;
    // Sensory acquisition is quicker than the turn itself. This extra short
    // phase prevents a hard drag reversal from whipping the head across the lens.
    const steps=Math.max(1,Math.ceil(dt*120)), hStep=dt/steps;
    for(let i=0;i<steps;i++){
      const af=1-Math.exp(-18*hStep);
      const nx=cueX+(inputX-cueX)*af,ny=cueY+(inputY-cueY)*af;
      spring(xs,(cueX+nx)*.5,hStep,9.2,12.7);spring(ys,(cueY+ny)*.5,hStep,8.3,13);
      cueX=nx;cueY=ny;
    }
    inputX=px;inputY=py;
    const rollTarget=clamp(xs.v*.235,-1,1);
    spring(bank,rollTarget,dt,8,13);
    spring(raise,Math.min(1,.23*Math.hypot(xs.v,ys.v)),dt,7.6,12.5);
    const touchGoal=down?(strokeClock<.18?1:.36):0;
    spring(touch,touchGoal,dt,8.8,14);spring(touchBank,contactSide*touchGoal,dt,8.8,14);
    const elapsed=Math.max(0,(stamp-(Number.isFinite(ctx.start)?ctx.start:stamp))/1000);
    desired(ctx,elapsed,0,target);
    // Derivative of the continuous target, including native clip velocity. A
    // one-millisecond secant avoids carrying a quaternion differentiator.
    const h=.001;
    desired(ctx,elapsed,-h,before);desired(ctx,elapsed,h,after);
    const changed=!initial&&(mode!==lastMode||gap>.28 || gap<0);
    if(initial){
      for(let j=0;j<width;j++){pose[j]=target[j];velocity[j]=(after[j]-before[j])/(2*h);}
      blendAge=10;
    }else{
      if(changed){
        // Match the actual displayed position AND its first derivative at the
        // interrupt, including arbitrarily early interrupts of previous blends.
        // The native take continues advancing underneath the decaying offset.
        blendAge=0;
        decay=ctx.reduced?22:mode==="sleep"||mode==="sofa"?13.4:mode==="look"?18:15.4;
        for(let j=0;j<width;j++){
          const v=(after[j]-before[j])/(2*h);
          const carry=gap>0&&gap<.10?Math.min(dt,.040):0;
          offset[j]=pose[j]+velocity[j]*carry-target[j];
          inertia[j]=velocity[j]-v+decay*offset[j];
        }
      }else blendAge=Math.min(10,blendAge+dt);
      const e=Math.exp(-decay*blendAge);
      for(let j=0;j<width;j++){
        const residual=offset[j]+inertia[j]*blendAge;
        pose[j]=target[j]+residual*e;
        velocity[j]=(after[j]-before[j])/(2*h)+(inertia[j]-decay*residual)*e;
        if(j>=3){
          if(pose[j]<0){pose[j]=0;velocity[j]=Math.max(0,velocity[j]);}
          if(pose[j]>1){pose[j]=1;velocity[j]=Math.min(0,velocity[j]);}
        }
      }
    }
    lastMode=mode;
    return {q:fromAngles(pose[0],pose[1],pose[2]), weights:Array.from(pose.subarray(3)),
      lookX:xs.p,lookY:ys.p,mode};
  }
  window.GrayMotion={sample,sourceTimeMs:(mode,elapsedMs)=>1000*sourceTime(mode,elapsedMs/1000)};
})();

const deck=JSON.parse(document.getElementById("deck").textContent);

const frame=document.getElementById("screen"), canvas=document.getElementById("wolf");
const assembly=document.getElementById("assembly");
const context=canvas.getContext("2d",{alpha:false});
const reduce=matchMedia("(prefers-reduced-motion: reduce)");
const aim={x:0,y:0};
const data=new Map(), running=new Set(), failed=new Set();
let desired=[], keep=new Set(), epoch=0;
function loadFrame(id){return window.wolfDecode(()=>decodePortrait(id));}
async function decodePortrait(id){
  const blob=await window.WolfMedia.frame("portrait", id, deck.offsets);
  if(typeof createImageBitmap==="function"){
    try{return await createImageBitmap(blob);}catch{}
  }
  const image=new Image();
  let url;
  try {
    url=URL.createObjectURL(blob);
    return await new Promise((resolve,reject)=>{image.onload=()=>resolve(image);image.onerror=reject;image.src=url;});
  } finally{if(url)URL.revokeObjectURL(url);}
}
function drain(){
  if(document.hidden||window.wolfHidden)return;
  while(running.size<2){
    const id=desired.find(i=>!data.has(i)&&!running.has(i)&&!failed.has(i));
    if(id===undefined)break;
    running.add(id);
    loadFrame(id).then(image=>{
      data.set(id,{image,seen:++epoch});
      if(data.size>6){
        const old=[...data].filter(([key])=>!keep.has(key)).sort((a,b)=>a[1].seen-b[1].seen);
        if(old.length){const [key,val]=old[0];val.image.close?.();data.delete(key);}
      }
    }).catch(()=>failed.add(id)).finally(()=>{running.delete(id);drain();});
  }
}
function request(ids){
  desired=[...new Set(ids.filter(Number.isInteger))];keep=new Set(desired);drain();
}
for(const clip of Object.values(deck.clips)){
  let total=0;clip.ends=clip.times.map(n=>(total+=n));clip.duration=total;
}
function frameAt(clip,time){
  let low=0,high=clip.ends.length-1;
  while(low<high){const mid=(low+high)>>1;if(time<clip.ends[mid])high=mid;else low=mid+1;}
  return low;
}
const clock=()=>performance.now();
const idleDelay=22000;
let mode="idle",start=clock(),lastUse=start,lookAt=-1e6,lastTick=0;
let smoothX=0,smoothY=0,onScreen=-1,down=false,dragging=false,skipWake=false,tapTimer=0,lastTap=-1e6;
let blendStart=-1e6, blendDue=false, renderCount=0, raf=0, pausedAt=0;
const previous=document.createElement("canvas");
previous.width=previous.height=360;
const prevCtx=previous.getContext("2d");
let prevId=-1,lastMix=-1,lastNext=-1;
const viewMesh = {"triangles":[[3,13,2],[13,12,2],[12,13,24],[17,5,6],[18,17,6],[17,18,28],[14,13,3],[17,16,5],[13,25,24],[14,25,13],[10,23,22],[9,10,22],[23,10,11],[1,10,0],[10,9,0],[11,10,1],[27,17,28],[27,16,17],[29,20,30],[20,21,30],[20,29,19],[20,7,8],[21,20,8],[20,19,7],[11,1,2],[12,11,2],[7,19,6],[19,18,6],[14,3,4],[14,4,15],[23,11,12],[23,12,24],[5,16,4],[4,16,15],[19,29,18],[18,29,28],[25,14,15],[26,25,15],[16,27,15],[27,26,15]],"centers":[700,826,699,834,698,847,695,848,691,848,688,845,687,844,685,841,683,834,680,830,681,828,680,829,678,833,678,835,676,833,678,836,678,835,678,837,681,844,685,848,697,853,708,861,720,862,733,866,746,868,760,866,761,866,760,862,758,849,754,838,751,830,748,826,748,831,748,834,749,838,751,840,757,841,764,840,770,838,772,839,774,837,768,833,759,835,746,834,733,834,707,831,698,827,700,855,703,857,706,858,709,860,702,863,696,866,693,867,683,874,680,876,681,876,681,877,683,877,682,875,680,873,678,865,683,862,700,864,716,867,720,869,734,871,743,870,743,872,742,872,742,874,743,873,750,875,767,882,778,886,782,888,775,886,764,887,746,886,730,889,713,890,694,893,680,889,668,885,667,884,671,883,680,880,686,881,694,880,698,879,718,830,714,834,712,835,711,836,711,840,713,843,714,847,715,849,715,846,715,848,715,842,714,838,713,835,714,834,716,836,716,839,719,838,720,838,722,838,724,839,725,837,724,838,721,845,718,848,718,855,717,854,715,855,714,856,715,858,716,864,716,866,716,867,716,865,715,862,715,862,713,851,715,846,714,843,716,841,716,835,732,834,740,831,742,829,731,831,726,831,721,832,717,833,717,831,716,832,717,833,717,835,716,835,716,837,716,839,714,839,712,839,713,838,715,835,715,836,715,835,716,834,716,832,717,831,715,830,715,830,725,816,727,815,728,815,729,813,731,814,734,814,735,813,735,815,737,816,737,815,725,812,710,815,698,824,695,826,694,827,695,829,696,837,700,853,693,854,684,854,682,854,690,861,729,866,769,869,765,856,765,857,764,859,768,859,770,857,767,857,764,860,758,861,757,861,758,862,759,861,761,860,764,860,763,860,759,861,758,862,757,861,759,862,759,860,764,860,764,860,759,860,758,861,757,861,758,861,763,860,760,857,750,859,730,873,707,865,695,848,698,855,800,854,802,847,779,847,721,849,696,848,674,847,659,846,656,847,665,851,793,835,805,828,796,829,773,829,747,830,722,830,700,826,682,824,672,826,670,827,671,828,672,830,675,830,785,834,783,825,765,822,721,816,703,817,688,820,679,822,678,825,685,829],"entry":{"idle":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,3,20,3,20,20,13,13,13,13,13,13,13,13,13,13,13,23,24,27,27,27,27,27,27,27,27,26,25,25,25,25,25,25,25,13,13,13,13,12,12,12,13,13,45,45,45,45,45,21,21,22,22,22,22,22,21,21,21,45,45,44,44,32,31,31,44,45,21,22,21,21,22,22,22,22,22,22,22,21,21,22,22,22,45,45,45,45,45,45,45,45,45,45,21,22,22,22,22,22,22,22,21,21,45,45,45,45,45,32,31,31,31,31,31,31,31,31,31,31,31,9,9,9,8,5,3,3,19,19,20,13,26,25,25,25,24,26,26,25,26,25,25,26,26,25,26,26,25,25,25,26,26,26,26,25,25,26,26,24,25,24,22,4,3,30,26,26,23,22,13,13,13,13,30,40,40,42,43,45,0,46,14,12,11,11,12,31,40,40,44,9,9,9,9,10],"think":[0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,3,3,3,3,3,3,3,3,3,3,3,3,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,3,3,0,3,3,3,3,2,1,1,1,0,0,1,1,1,1,1,2,1,1,1,1,0,0,0,0,0,0,0,0,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,2,2,3,3,2,2,2,1,1,1,1,1,2,2,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,2,3,0,0,2,2,2,2,2,3,2,3,3,2,3,3,3,2,3,3,3,2,3,3,2,3,3,2,3,2,3,3,3,0,0,0,0,0,0,2,2,2,2,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"sofa":[2,2,2,2,1,1,1,1,1,1,1,1,2,2,2,1,1,1,1,1,3,3,3,0,0,0,0,0,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,3,2,1,0,0,1,1,1,1,1,1,1,1,1,2,3,3,0,0,3,0,3,3,3,0,0,0,0,0,0,0,0,0,3,1,3,3,1,1,1,0,0,0,0,1,2,3,3,3,3,3,3,3,3,3,3,3,3,3,3,1,1,1,1,1,1,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,0,0,0,0,0,0,0,1,2,3,3,3,3,3,3,3,3,3,3,3,3,3,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,1,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,2,2,2,1,1,0,0,0,0,1,1,1,1,1],"collapse":[0,0,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,0,2,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,1,0,1,2,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,2,2,2,2,2,2,0,0,0,0,0,0,2,2,2]}};
let velocityX=0, velocityY=0, entryTime=0;
let lastUp=-1e6, screenCenter=null;
const limit=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));

// The two rows spanning a pitched view have unequal yaw spacing. Interpolate
// the real view triangle on that angle grid, sharing weights along every edge.
function viewAt(x,y){
  x=limit(x,-1,1);y=limit(y,-1,1);
  for(const [i,j,k] of viewMesh.triangles){
    const a=deck.look[i],b=deck.look[j],c=deck.look[k];
    const det=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);
    const u=((b.y-c.y)*(x-c.x)+(c.x-b.x)*(y-c.y))/det;
    const v=((c.y-a.y)*(x-c.x)+(a.x-c.x)*(y-c.y))/det;
    const w=1-u-v;
    if(Math.min(u,v,w)<-1e-6)continue;
    return [[a.id,Math.max(0,u)],[b.id,Math.max(0,v)],[c.id,Math.max(0,w)]]
      .sort((first,second)=>second[1]-first[1]);
  }
  return [[deck.look[0].id,1]];
}
function centerFor(id){return [viewMesh.centers[id*2]*.25,viewMesh.centers[id*2+1]*.25];}
function pairPoint(a,b,f){return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];}
function viewCenter(views) {
  let x=0,y=0;
  for(const [id,w] of views){x+=viewMesh.centers[id*2]*.25*w;y+=viewMesh.centers[id*2+1]*.25*w;}
  return [x,y];
}
// The low-power display frames use the same animated eye as the live mesh.
// Packed contours contain only the visible, depth-tested part of the dark lens.
const eyeFrameMap=(()=>{
  const binary=atob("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"),maps=[];
  const signed=at=>{const n=binary.charCodeAt(at);return n>127?n-256:n;};
  let cursor=0;
  while(cursor<binary.length){
    const contours=binary.charCodeAt(cursor++);
    if(!contours){maps.push(null);continue;}
    const geom=[];
    for(let j=0;j<6;j++){
      const v=binary.charCodeAt(cursor)+256*binary.charCodeAt(cursor+1);
      geom.push((v>=32768?v-65536:v)/32);cursor+=2;
    }
    const paths=[];
    for(let k=0;k<contours;k++){
      const count=binary.charCodeAt(cursor++),line=new Float32Array(count*2);
      for(let i=0;i<line.length;i++)line[i]=signed(cursor++)/120;
      paths.push(line);
    }
    maps.push({geom,paths});
  }
  return maps;
})();
// Keep the accumulated head and both historical dissolve buffers free of eye art.
// Each native source contributes its actual projected display and opacity.
let eyeDrawSources=[],eyeLayers=[],eyeHandoff=[];
let eyeUnder=null,eyeUnderContext=null,eyeSaved=null;
let lastEyeRevision=-1,lastEyeViewKey="",eyeSettleUntil=0;
function shiftEyeLayers(rows,dx,dy){
  if(!dx&&!dy)return rows;
  return rows.map(s=>({...s,g:s.g&&[s.g[0]+dx,s.g[1]+dy,...s.g.slice(2)]}));
}
function blendEyeLayers(base,over,alpha){
  if(alpha<=0)return base;
  if(alpha>=1)return over;
  const slots=new Map();
  function add(s,w){
    if(w<.001)return;
    const old=slots.get(s.id);
    if(!old){slots.set(s.id,{...s,weight:w});return;}
    const sum=old.weight+w;
    if(s.g)old.g=old.g.map((v,i)=>v+(s.g[i]-v)*w/sum);
    old.weight=sum;
  }
  for(const s of base)add(s,s.weight*(1-alpha));
  for(const s of over)add(s,s.weight*alpha);
  return [...slots.values()].sort((a,b)=>b.weight-a.weight).slice(0,7);
}
function drawEyeFrame(target,source,id,x,y){
  target.drawImage(source,x,y,360,360);
  const map=eyeFrameMap[id];let g=null;
  if(map){
    const m=target.getTransform(),a=map.geom;
    g=[m.a*(a[0]+x)+m.c*(a[1]+y)+m.e,m.b*(a[0]+x)+m.d*(a[1]+y)+m.f,
      m.a*a[2]+m.c*a[3],m.b*a[2]+m.d*a[3],m.a*a[4]+m.c*a[5],m.b*a[4]+m.d*a[5]];
  }
  const newLayer=[{id,g,map,weight:1}];
  eyeDrawSources=blendEyeLayers(eyeDrawSources,newLayer,target.globalAlpha);
}
function clearDisplayEye(ctx){
  if(!eyeSaved)return;
  const [x,y,w,h]=eyeSaved;
  ctx.drawImage(eyeUnder,0,0,w,h,x,y,w,h);
  eyeSaved=null;
}
function stampGlass(ctx,art,row,offsetX,offsetY,opacity){
  const g=row.g;
  ctx.save();ctx.globalAlpha=opacity;
  ctx.setTransform(g[2],g[3],g[4],g[5],g[0],g[1]);
  ctx.beginPath();
  for(const line of row.map.paths){
    ctx.moveTo(line[0],line[1]);
    for(let i=2;i<line.length;i+=2)ctx.lineTo(line[i],line[i+1]);
    ctx.closePath();
  }
  ctx.clip("evenodd");
  ctx.setTransform(g[2],g[3],g[4],g[5],g[0]+offsetX,g[1]+offsetY);
  ctx.drawImage(art,-1,-1,2,2);ctx.restore();
}
function paintDisplayEye(ctx,rows){
  const dominant=rows[0];
  if(!dominant?.map)return;
  const art=window.GrayEye?.texture?.();if(!art)return;
  const g=dominant.g;
  const rx=Math.hypot(g[2],g[4]),ry=Math.hypot(g[3],g[5]);
  const x=Math.max(0,Math.floor(g[0]-rx)-2),y=Math.max(0,Math.floor(g[1]-ry)-2);
  const w=Math.min(360,Math.ceil(g[0]+rx)+2)-x,h=Math.min(360,Math.ceil(g[1]+ry)+2)-y;
  if(w<1||h<1)return;
  if(!eyeUnder){
    eyeUnder=document.createElement("canvas");eyeUnder.width=eyeUnder.height=64;
    eyeUnderContext=eyeUnder.getContext("2d",{alpha:false});
  }
  if(!eyeUnderContext||w>64||h>64)return;
  eyeUnderContext.drawImage(ctx.canvas,x,y,w,h,0,0,w,h);eyeSaved=[x,y,w,h];
  // Average only nearby centers, bounded inside the dominant depth-tested lens.
  // In a wide dissolve, dim the one mounted eye as the supporting head fades.
  let dx=0,dy=0,near=dominant.weight;
  const radius=Math.max(3,Math.min(rx,ry)*.72);
  for(const row of rows.slice(1)){
    if(!row.g)continue;
    const vx=row.g[0]-g[0],vy=row.g[1]-g[1];
    const weight=row.weight*Math.max(0,1-Math.hypot(vx,vy)/radius);
    near+=weight;dx+=vx*weight;dy+=vy*weight;
  }
  dx=Math.max(-1.4,Math.min(1.4,dx/near));dy=Math.max(-1.4,Math.min(1.4,dy/near));
  stampGlass(ctx,art,dominant,dx,dy,Math.min(1,Math.max(.3,near)));
}
function eyeViewKey(views,x,y){
  if(!views)return "";
  let key=Math.round(x*256)+","+Math.round(y*256);
  for(const [id,w] of views)if(w>.0001&&data.has(id))key+="/"+id+","+Math.round(w*256);
  return key;
}

function drawViews(ctx,views,center){
  let sum=0;
  for(const [id,weight] of views) {
    if(weight<.0001)continue;
    const entry=data.get(id);if(!entry)continue;
    entry.seen=++epoch;
    const src=centerFor(id);
    sum+=weight;
    ctx.globalAlpha=weight/sum;
    // Keep the complete head within the round aperture, including oblique poses.
    drawEyeFrame(ctx,entry.image,id,limit(center[0]-src[0],-2,2),limit(center[1]-src[1],-2,2));
  }
}
function fallbackSpring(value,speed,target,dt,rate){
  const d=value-target, gain=Math.exp(-rate*dt), travel=speed+rate*d;
  return [target+(d+travel*dt)*gain,(speed-rate*travel*dt)*gain];
}
function matchPhase(mode,frameId){
  const choices=viewMesh.entry[mode];
  return choices && frameId>=0 ? deck.clips[mode].at[choices[frameId]] : 0;
}

function change(next,t=clock()){
  if(next===mode)return;
  mode=next;start=t;entryTime=matchPhase(next,onScreen);
  blendDue=true;
}
function note(t=clock()){lastUse=t;}
function triggerLook(t){
  note(t);lookAt=t;
  if(mode!=="look")change("look",t);
}
// The recorded sleep take starts with the chin down and ends in a wake-up.
// Scrub it back to settle, then breathe within the resting section of the take.
function sleepPosition(elapsed){
  const span=deck.clips.sleep.duration;
  if(elapsed<span)return Math.max(0,span-elapsed-1);
  return Math.min(170,span*.12)*(.5-.5*Math.cos((elapsed-span)*Math.PI/2350));
}
function wake(t){
  const from=sleepPosition(Math.max(0,t-start));
  change("wake",t);start=t-from;
}
function respond(type){
  if(document.hidden||window.wolfHidden)return;
  const t=clock();
  if(type==="contact"){
    if(window.WolfSkin?.id==="pink")window.PinkVariant?.warmSleep();
    else window.WolfLoadLounge?.();
    down=true;dragging=false;skipWake=mode==="sleep";
    if(skipWake)wake(t);
    note(t);return;
  }
  if(type==="contactend"){
    down=false;dragging=false;lastUp=t;return;
  }
  if(type==="drag"){
    clearTimeout(tapTimer);lastTap=-1e6;dragging=true;triggerLook(t);return;
  }
  if(type==="aim" && !down && (mode==="look"||mode==="idle"||mode==="sleep")){
    if(Math.hypot(aim.x,aim.y)>.095)triggerLook(t);
    return;
  }
  if(type==="hover" && !down){
    if(mode==="sleep"){wake(t);note(t);return;}
    if(mode==="sofa"||mode==="collapse"||mode==="think"&&t-start<1050||mode==="wake"&&t-start<320)return;
    if(Math.hypot(aim.x,aim.y)>.055 || mode==="look")triggerLook(t);
    return;
  }
  if(type==="hold"){
    window.WolfLoadLounge?.();
    clearTimeout(tapTimer);lastTap=-1e6;skipWake=false;note(t);
    change("sofa",t);return;
  }
  if(type==="shake"){
    clearTimeout(tapTimer);lastTap=-1e6;skipWake=false;note(t);change("collapse",t);return;
  }
  if(type==="release"){note(t);}
}
let biteStarted=-Infinity;
function tap(){
  const t=clock();note(t);
  if(skipWake || mode==="sleep"){if(mode==="sleep")wake(t);skipWake=false;lastTap=-1e6;return;}
  if(t-lastTap<300){
    clearTimeout(tapTimer);lastTap=-1e6;biteStarted=-Infinity;change("collapse",t);return;
  }
  biteStarted=t;
  window.WolfBite?.prepare();
  lastTap=t;
  clearTimeout(tapTimer);
  change("think",t);
}
let visibleRenderer="fallback", sampledPose,loungeMatched=false;const loungeLooks=deck.look.map(v=>v.id);
let tongue=0,tongueSpeed=0,previousTongueMode="";
function originalTongue(mode,elapsed,dt){
  const frame=1+window.GrayMotion.sourceTimeMs("collapse",Math.max(0,elapsed))*.060;
  const ease=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
  const goal=mode==="collapse"?ease(20,54,frame)*(1-ease(238,258,frame)):0;
  if(mode==="collapse"&&(previousTongueMode==="collapse"||tongue<.0002)){
    // During the authored take its two cubic ramps already have zero endpoint speed.
    tongueSpeed=dt>0?(goal-tongue)/dt:0;tongue=goal;
  }else{
    const k=20,e=Math.exp(-dt*k),d=tongue-goal,b=tongueSpeed+k*d;
    tongue=goal+(d+b*dt)*e;tongueSpeed=(tongueSpeed-k*b*dt)*e;
  }
  previousTongueMode=mode;
  return Math.max(0,Math.min(1,tongue));
}
let lastShell="";
function step(stamp){
  raf=0;
  if(document.hidden||window.wolfHidden)return;
  const dt=lastTick?Math.min(.08,(stamp-lastTick)/1000):1/60;lastTick=stamp;
  const rate=reduce.matches?18:down?23:14;
  [smoothX,velocityX]=fallbackSpring(smoothX,velocityX,aim.x,dt,rate);
  [smoothY,velocityY]=fallbackSpring(smoothY,velocityY,aim.y,dt,rate);
  const resting=Math.hypot(aim.x,aim.y)<.04;
  if(mode==="look"&&!down&&resting&&stamp-lookAt>70&&
     (Math.hypot(smoothX,smoothY)<.055 || stamp-lastUp<650&&stamp-lastUp>540))change("idle",stamp);
  if(mode==="idle"&&!down&&stamp-lastUse>=idleDelay)change("sleep",stamp);
  const pink=window.WolfSkin?.id==="pink";
  const lounge=pink?null:window.WolfLounge;
  const sceneTime=lounge?.advance(stamp,mode,start)??(stamp-start);
  if(mode!=="idle"&&mode!=="sleep"&&mode!=="look"){
    const clip=deck.clips[mode==="wake"?"sleep":mode];
    const elapsed=stamp-start;
    const finished=mode==="sofa" && pink && window.PinkVariant
      ? window.PinkVariant.sleepComplete(elapsed)
      : (mode==="sofa"?sceneTime:elapsed)>=clip.duration;
    if(finished)change("idle",stamp);
  }
  // Before the sofa's first frame the authored portrait keeps its own moving clock.
  const portraitMode=mode==="sofa"&&lounge?.pending?"idle":mode;
  sampledPose=window.GrayMotion.sample(stamp,{mode:portraitMode,start,aimX:aim.x,aimY:aim.y,down,dragging,reduced:reduce.matches});
  sampledPose.tongue=originalTongue(portraitMode,stamp-start,dt);
  const biteAge=mode==="think"?stamp-biteStarted:Infinity;
  window.WolfBite?.pose(sampledPose,biteAge);
  sampledPose.eye=window.GrayEye.sample(stamp,{mode:portraitMode,start,aimX:aim.x,aimY:aim.y,
    down,dragging,reduced:reduce.matches,pose:sampledPose});
  const loungePose=lounge?.prepare(sampledPose,stamp,mode,start)||sampledPose;
  const portraitCovered=lounge?.covered(mode);
  const pinkDrew=pink&&window.PinkVariant?.draw(sampledPose,stamp,mode,Math.max(0,stamp-start),biteAge);
  if(pink)window.WolfSkin.painted(Boolean(pinkDrew));
  const liveOK=pink?!!pinkDrew:!!((portraitCovered&&window.GrayLive?.ready)||window.GrayLive?.render(loungePose));
  const displayPath=pink?(pinkDrew?"pink-live":"pink-still"):(liveOK?"webgl":"fallback");
  if(visibleRenderer!==displayPath){
    visibleRenderer=displayPath;frame.dataset.renderer=displayPath;
    if(liveOK){desired=[];keep.clear();}else{blendDue=false;prevId=-1;lastMix=-1;onScreen=-1;}
  }
  if(liveOK){
    renderCount++;
  }else if(!pink&&context&&!portraitCovered){
  let id, next, ahead, mix=0, dx=0,dy=0;
  let views=null, optical=null;
  if(portraitMode==="look"){
    // A small curved approach follows the touch velocity, then settles naturally.
    const arc=reduce.matches?0:-.065*Math.tanh(Math.abs(velocityX)*.42);
    views=viewAt(smoothX,smoothY+arc);
    [id,next,ahead]=views.filter(v=>v[1]>.0001).map(v=>v[0]);
    optical=viewCenter(views);
  } else {
    let c=deck.clips[portraitMode==="wake"?"sleep":portraitMode],age=Math.max(0,portraitMode==="sofa"?sceneTime:stamp-start);
    if(portraitMode!=="sleep" && (!c.loop || portraitMode==="wake") && age>=c.duration){
      change("idle",stamp);c=deck.clips.idle;age=0;
    }
    // Find a close stance while keeping the source action's distinctive movement.
    // During a one-shot its small entry offset drains away continuously.
    const offset=portraitMode==="idle"?entryTime:entryTime*Math.max(0,1-age/1200)**2;
    const position=portraitMode==="collapse"?window.GrayMotion.sourceTimeMs("collapse",age):
      portraitMode==="sleep"?sleepPosition(age):c.loop?(age+offset)%c.duration:age+offset;
    // Use authored sample times for interpolation; each baseline JPEG stays independently seekable.
    let idx=frameAt(c,position);
    if(c.at){
      let lo=0,hi=c.at.length-1;
      while(lo<hi){const mid=(lo+hi+1)>>1;if(c.at[mid]<=position)lo=mid;else hi=mid-1;}
      idx=lo;
    }
    const j=Math.min(c.ids.length-1,idx+1);
    id=c.ids[idx];next=c.ids[j];
    const reverse=portraitMode==="sleep"&&age<c.duration;
    ahead=c.ids[Math.max(0,Math.min(c.ids.length-1,idx+(reverse?-1:2)))];
    if(c.at&&j!==idx && !reduce.matches){
      mix=Math.max(0,Math.min(1,(position-c.at[idx])/Math.max(1,c.at[j]-c.at[idx])));
      mix=Math.round(16*mix)/16;
      if(c.centers){
        dx=Math.max(-3,Math.min(3,(c.centers[j*2]-c.centers[idx*2])*.25));
        dy=Math.max(-3,Math.min(3,(c.centers[j*2+1]-c.centers[idx*2+1])*.25));
      }
    }
  }
  const loungeMatch=lounge?.nativeMatch(loungePose,portraitMode==="look"?loungeLooks:deck.clips[portraitMode==="wake"?"sleep":portraitMode]?.ids);
  if(loungeMatch!=null){
    id=loungeMatch;next=id;ahead=null;mix=0;dx=dy=0;views=null;optical=null;
    loungeMatched=true;
  }else if(loungeMatched){loungeMatched=false;blendDue=true;}
  request([id,next,ahead,onScreen<0?deck.clips.idle.ids[0]:null]);
  const obj=data.get(id);
  if(obj){
    obj.seen=++epoch;
    const following=data.get(next)?.image;
    if(!following)mix=0;
    const switched=onScreen!==id;
    if(blendDue&&onScreen>=0){
      clearDisplayEye(context);eyeHandoff=eyeLayers;prevCtx.drawImage(canvas,0,0);prevId=onScreen;blendStart=stamp;blendDue=false;
    }
    if(onScreen<0)blendDue=false;
    const progress=reduce.matches?1:limit((stamp-blendStart)/(portraitMode==="look"?138:185),0,1);
    const factor=progress*progress*(3-2*progress);
    const dest=optical || pairPoint(centerFor(id),centerFor(next??id),mix);
    if(blendStart===stamp)screenCenter=screenCenter||dest;
    const trX=screenCenter&&factor<1?limit(dest[0]-screenCenter[0],-2,2):0;
    const trY=screenCenter&&factor<1?limit(dest[1]-screenCenter[1],-2,2):0;
    const revision=window.GrayEye?.revision??0;
    const eyeKey=eyeViewKey(views,smoothX,smoothY),viewChanging=eyeKey!==lastEyeViewKey;
    if(viewChanging){lastEyeViewKey=eyeKey;eyeSettleUntil=stamp+300;}
    const changing=switched || factor<1 || prevId!==-1 || !!(views&&(viewChanging||stamp<eyeSettleUntil)) || mix!==lastMix || next!==lastNext;
    if(changing){
      // Bound the first visible change when a highly oblique neighbor finishes decoding.
      // Reuse the handoff surface once its transition is over.
      const filter=views&&factor>=1&&onScreen>=0&&!reduce.matches ? Math.exp(-dt*19) : 0;
      clearDisplayEye(context);eyeDrawSources=[];const oldEyeLayers=eyeLayers;
      if(filter>0)prevCtx.drawImage(canvas,0,0);
      context.save();context.globalAlpha=1;context.fillStyle="#000";context.fillRect(0,0,360,360);

      if(factor<1)context.translate(-(1-factor)*trX,-(1-factor)*trY);
      if(views) {
        if(!reduce.matches){context.translate(180,180);context.rotate(-.017*smoothX);context.translate(-180,-180);}
        drawViews(context,views,dest);
      } else {
        drawEyeFrame(context,obj.image,id,mix*dx,mix*dy);
        if(mix>0&&following){
          context.globalAlpha=mix;drawEyeFrame(context,following,next,-(1-mix)*dx,-(1-mix)*dy);
        }
      }
      context.restore();
      if(factor<1&&prevId>=0){context.save();context.globalAlpha=1-factor;context.drawImage(previous,factor*trX,factor*trY);context.restore();}
      if(filter>0){context.save();context.globalAlpha=filter;context.drawImage(previous,0,0);context.restore();}
      eyeLayers=eyeDrawSources;
      if(factor<1&&prevId>=0)eyeLayers=blendEyeLayers(eyeLayers,shiftEyeLayers(eyeHandoff,factor*trX,factor*trY),1-factor);
      if(filter>0)eyeLayers=blendEyeLayers(eyeLayers,oldEyeLayers,filter);
      paintDisplayEye(context,eyeLayers);lastEyeRevision=revision;
      renderCount++;onScreen=id;lastMix=mix;lastNext=next;
      if(factor>=1){prevId=-1;screenCenter=dest;}
      if(!frame.classList.contains("live"))frame.classList.add("live");
    }else if(revision!==lastEyeRevision){
      clearDisplayEye(context);paintDisplayEye(context,eyeLayers);
      if(eyeLayers[0]?.map)renderCount++;
      lastEyeRevision=revision;
    }
  }
  }
  window.WolfBite?.fallback(biteAge,!liveOK&&!pink);
  window.WolfMarks?.paint(stamp,mode,start,reduce.matches,sampledPose);
  lounge?.paint(stamp,mode,start,reduce.matches,loungePose,visibleRenderer,eyeLayers[0]?.g);
  const shell=reduce.matches?"none":'perspective(920px) rotateY('+(6.25*smoothX).toFixed(2)+'deg) rotateX('+(-4*smoothY).toFixed(2)+'deg)';
  if(shell!==lastShell){assembly.style.transform=shell;lastShell=shell;}
  raf=requestAnimationFrame(step);
}
function visibility(){
  if(document.hidden||window.wolfHidden){
    if(raf)cancelAnimationFrame(raf);raf=0;if(!pausedAt)pausedAt=clock();
    down=dragging=skipWake=false;clearTimeout(tapTimer);lastTap=-1e6;
  }else{
    if(pausedAt){const elapsed=clock()-pausedAt;start+=elapsed;lastUse+=elapsed;lookAt+=elapsed;blendStart+=elapsed;pausedAt=0;}
    lastTick=0;if(!raf)raf=requestAnimationFrame(step);
  }
}
window.addEventListener("wolf-head-react",e=>respond(e.detail.type));
document.addEventListener("visibilitychange",visibility);
window.addEventListener("wolf-visibility",visibility);
window.addEventListener("wolf-variant-change",()=>{
  down=false;dragging=false;lastTap=-1e6;biteStarted=-Infinity;
  clearTimeout(tapTimer);lastUse=clock();change("idle",lastUse);
  window.WolfLounge?.reset();
});
window.WolfCompanion={aim,tap,get state(){return {mode,frame:onScreen,look:[smoothX,smoothY],renderer:visibleRenderer,pose:sampledPose,cached:data.size,decoding:running.size,renderCount};}};
visibility();
})();

// Portrait controls and optional motion sensors. Browser angles are degrees,
// native acceleration is linear m/s², and time is measured by the host.
(function installHeadInput(frame, aim, greet, resumeClock) {
  "use strict";
  const clamp = v => Math.max(-1, Math.min(1, v));
  const finite = Number.isFinite;
  const radians = Math.PI / 180;
  const now = () => performance.now();
  const signal = type => window.dispatchEvent(new CustomEvent("wolf-head-react", {detail: {type}}));
  const onSpread = window.parent !== window && new URLSearchParams(location.search).has("finish");
  if (onSpread) document.documentElement.classList.add("wolf-exhibit");
  const deviceTilt = {x: 0, y: 0};
  let hoverAnchor=null, hoverTime=-1000;
  let active = null, hovering = false, holdTimer, baseline, gravityBase, gravityLow;
  let peak, lastShake = -Infinity, lastOrientation = -Infinity, lastRate, lastNative = -Infinity;
  let lastLookCue = -Infinity, cueX = 0, cueY = 0, enabled = true;
  let screenAngle = readScreenAngle(), twist = 0;

  function readScreenAngle() {
    return (window.screen?.orientation?.angle ?? window.orientation ?? 0) * radians;
  }

  function setAim(x, y, cue) {
    aim.x = clamp(x);
    aim.y = clamp(y);
    if(cue)window.GrayEyeMotion.observeAim(aim.x,aim.y,now());
    if (cue && Math.hypot(aim.x-cueX, aim.y-cueY) > .085 && now()-lastLookCue > 86) {
      cueX = aim.x;
      cueY = aim.y;
      lastLookCue = now();
      signal("aim");
    }
  }

  window.SugaratGaze=(x,y)=>{ if(!active && Number.isFinite(x) && Number.isFinite(y)){setAim(x,y,true);} };
  function commitTilt(x, y) {
    const cos = Math.cos(screenAngle), sin = Math.sin(screenAngle);
    const deaden = v => Math.abs(v) < .014 ? 0 : clamp(v);
    deviceTilt.x = deaden(cos*x + sin*y);
    deviceTilt.y = deaden(cos*y - sin*x);
    if (!active && !hovering) setAim(deviceTilt.x, deviceTilt.y, true);
  }

  function centerSensors() {
    window.GrayEyeMotion.resetScrub();
    baseline = gravityBase = gravityLow = peak = lastRate = null;
    deviceTilt.x = deviceTilt.y = 0;
    lastOrientation = -Infinity;
    twist = 0;
    screenAngle = readScreenAngle();
    if (!active && !hovering) setAim(0, 0, false);
  }

  function toQuaternion(alpha, beta, gamma) {
    // Intrinsic rotations Z(alpha), X(beta), Y(gamma), expressed as x,y,z,w.
    const half = radians*.5;
    const a=alpha*half, b=beta*half, g=gamma*half;
    const sa=Math.sin(a), ca=Math.cos(a), sb=Math.sin(b), cb=Math.cos(b);
    const sg=Math.sin(g), cg=Math.cos(g);
    return [ca*sb*cg-sa*cb*sg, ca*cb*sg+sa*sb*cg,
            sa*cb*cg+ca*sb*sg, ca*cb*cg-sa*sb*sg];
  }

  function orientation(alpha, beta, gamma, time) {
    if (!finite(beta) || !finite(gamma)) return;
    const q = toQuaternion(finite(alpha) ? alpha : 0, beta, gamma);
    if (!baseline || time-lastOrientation > 1200) baseline = q;
    lastOrientation = time;
    const [i,j,k,u] = baseline, [l,m,n,v] = q;
    const x=u*l-i*v-j*n+k*m, y=u*m-j*v-k*l+i*n;
    const z=u*n-k*v-i*m+j*l, w=u*v+i*l+j*m+k*n;
    commitTilt(2*(x*z+w*y)*2.45, 2*(w*x-y*z)*2.45);
  }

  function vec(raw) {
    return raw && [raw.x,raw.y,raw.z].every(finite) ? [raw.x,raw.y,raw.z] : null;
  }

  function motion(linear, gravity, rate, time) {
    const g=vec(gravity);
    let acceleration=vec(linear);
    if (g) {
      if (!gravityLow || time-gravityLow.t > 450) gravityLow={v:g.slice(), t:time};
      const dt=Math.max(0,Math.min(.12,(time-gravityLow.t)/1000));
      const follow=1-Math.exp(-dt*5);
      gravityLow.t=time;
      const filtered=gravityLow.v;
      const residual=g.map((v,i)=>v-filtered[i]);
      for (let i=0;i<3;i++) filtered[i]+=residual[i]*follow;
      if (!acceleration) acceleration=residual;
      // Gravity alone cannot sense rotation around its own axis. Tilt remains
      // relative to the holding pose, with no assumption the screen is flat.
      if (time-lastOrientation > 900 && Math.hypot(...filtered)>3) {
        const norm=Math.hypot(...filtered), cur=filtered.map(v=>v/norm);
        if (!gravityBase) gravityBase=cur.slice();
        const [a,b,c]=cur, [i,j,k]=gravityBase;
        // Near upright, a turn about gravity has no accelerometer signature.
        // Integrate that missing component of the gyro, with gentle recentering.
        const step=lastRate==null ? 0 : (time-lastRate)/1000;
        if (step>0 && step<.25) {
          const turn=[rate?.beta,rate?.gamma,rate?.alpha].reduce((acc,v,n)=>acc+(finite(v)?v*cur[n]:0),0);
          twist=Math.max(-.7,Math.min(.7,twist*Math.exp(-step*.7)+turn*radians*step));
        } else twist=0;
        commitTilt((c*i-a*k+twist*j)*2.45,(b*k-c*j+twist*i)*2.45);
      }
    }
    if (!g && rate && time-lastOrientation>900 && finite(rate.beta) && finite(rate.gamma)) {
      const dt=lastRate == null ? 0 : Math.min(.08,(time-lastRate)/1000);
      if (!lastRate || time-lastRate>450) deviceTilt.x=deviceTilt.y=0;
      const cos=Math.cos(screenAngle), sin=Math.sin(screenAngle), leak=Math.exp(-dt*.7);
      const dx=rate.gamma*radians*dt*2.45, dy=rate.beta*radians*dt*2.45;
      deviceTilt.x=clamp(deviceTilt.x*leak+cos*dx+sin*dy);
      deviceTilt.y=clamp(deviceTilt.y*leak+cos*dy-sin*dx);
      if (!active && !hovering) setAim(deviceTilt.x,deviceTilt.y,true);
    }
    lastRate=time;
    if (!acceleration || time-lastShake<1050) return;
    const strength=Math.hypot(...acceleration);
    if (strength<9.5) return;
    if (peak && time-peak.time>=48 && time-peak.time<500) {
      const dot=acceleration.reduce((total,v,i)=>total+v*peak.vec[i],0);
      if (dot < -.27*strength*peak.strength) {
        peak=null;
        lastShake=time;
        signal("shake");
        return;
      }
    }
    if (!peak || time-peak.time>=500) peak={time, vec:acceleration, strength};
  }

  function setIMU(packet) {
    if (!packet || document.hidden || !enabled) return;
    const time=now();
    if (time-lastNative>1200) centerSensors();
    lastNative=time;
    if (screenAngle!==readScreenAngle()) centerSensors();
    orientation(packet.alpha,packet.beta,packet.gamma,time);
    const linear={x:packet.ax,y:packet.ay,z:packet.az};
    const gravity={x:packet.gx,y:packet.gy,z:packet.gz};
    motion(linear,gravity,packet.rotationRate,time);
  }
  // A native WebView may push {alpha?, beta, gamma} using W3C angle
  // conventions in degrees, {ax,ay,az} without gravity, or {gx,gy,gz}
  // including gravity in m/s². Optional rotationRate uses deg/s (beta,gamma).
  window.SugaratHead=Object.assign(window.SugaratHead || {}, {setIMU,recenter:centerSensors});

  function acceptsSensor(time) {
    if (document.hidden || !enabled || time-lastNative<1200) return false;
    if (screenAngle!==readScreenAngle()) centerSensors();
    return true;
  }
  function onOrientation(e) {
    const time=now();
    if (acceptsSensor(time)) orientation(e.alpha,e.beta,e.gamma,time);
  }
  function onMotion(e) {
    const time=now();
    if (acceptsSensor(time)) motion(e.acceleration,e.accelerationIncludingGravity,e.rotationRate,time);
  }
  window.addEventListener("orientationchange",centerSensors);
  window.screen?.orientation?.addEventListener?.("change",centerSensors);

// Zoom is optical only: the avatar keeps its real proportions within the circular display.
const deviceStage = document.getElementById("stage");
const fingers = new Map();
let zoom = 1, pinch = null, blockSingle = false;
function setPreviewZoom(value) {
  zoom = Math.min(1.60, Math.max(1, value));
  const blend=Math.min(1,(zoom-1)/.55);
  deviceStage.style.setProperty("--zoom",zoom.toFixed(4));
  deviceStage.style.setProperty("--place-x",(0.23836408*blend)+"%");
  deviceStage.style.setProperty("--place-y",(-0.58375994*blend)+"%");

}
function pairGap() {
  const [a,b]=fingers.values();
  return a && b ? Math.hypot(a.x-b.x,a.y-b.y) : 0;
}
const localPoint = e => {
  const b=frame.getBoundingClientRect();
  return {x:(e.clientX-b.left)*2/(b.width||1)-1,y:(e.clientY-b.top)*2/(b.height||1)-1};
};
function stopGesture(event) {
  if(event.cancelable)event.preventDefault();
  event.stopImmediatePropagation();
}
frame.addEventListener("pointerdown", e=>{
  if (e.pointerType!=="touch") return;
  const p=localPoint(e); if(Math.hypot(p.x,p.y)>1) return;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(fingers.size<2 && !blockSingle) return;
  if(fingers.size===2 && !pinch) {
    pinch={gap:Math.max(10,pairGap()),zoom};
    blockSingle=true;
    hovering=false;finishPointer(true);
    for(const id of fingers.keys()){try{frame.setPointerCapture(id);}catch{}}
  }
  stopGesture(e);
},{capture:true,passive:false});
frame.addEventListener("pointermove",e=>{
  if(!fingers.has(e.pointerId))return;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(!blockSingle)return;
  if(pinch && fingers.size>=2)setPreviewZoom(pinch.zoom*pairGap()/pinch.gap);
  stopGesture(e);
},{capture:true,passive:false});
function finishZoom(e) {
  if(!fingers.has(e.pointerId))return;
  fingers.delete(e.pointerId);
  if(!blockSingle)return;
  if(fingers.size<2)pinch=null;
  if(!fingers.size)blockSingle=false;
  stopGesture(e);
}
frame.addEventListener("pointerup",finishZoom,{capture:true,passive:false});
frame.addEventListener("pointercancel",finishZoom,{capture:true,passive:false});
function clearFingers(){fingers.clear();pinch=null;blockSingle=false;}
window.addEventListener("blur",clearFingers);
window.addEventListener("pagehide",clearFingers);
document.addEventListener("visibilitychange",()=>{if(document.hidden)clearFingers();});
frame.addEventListener("wheel",e=>{
  // Plain wheel and trackpad scrolling belong to the long Playground page.
  if (onSpread && !e.ctrlKey && !e.metaKey) return;
  const p=localPoint(e); if(Math.hypot(p.x,p.y)>1)return;
  e.preventDefault();
  const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?frame.clientHeight:1);
  setPreviewZoom(zoom*Math.exp(-dy*.003));
},{passive:false});

  let requestSensorsFromTap=()=>{};
  function point(e) {
    const r=frame.getBoundingClientRect();
    if (r.width && r.height) setAim((e.clientX-r.left-r.width*.5)/(r.width*.46),
                                    (e.clientY-r.top-r.height*.5)/(r.height*.48),true);
  }
  const restoreAim=()=>setAim(deviceTilt.x,deviceTilt.y,false);
  function finishPointer(cancel) {
    clearTimeout(holdTimer);
    const prior=active;
    active=null;
    if(prior)window.GrayEyeMotion.resetScrub();
    if(prior)signal("contactend");
    if (prior?.held) signal("release");
    if (prior) {
      try { if (frame.hasPointerCapture(prior.id)) frame.releasePointerCapture(prior.id); } catch {}
    }
    if (cancel || !hovering) restoreAim();
  }
  function control(e) {return e.defaultPrevented;}
  frame.addEventListener("pointerdown",e=>{
    if (control(e) || e.button>0 || e.isPrimary===false || active) return;
    const r=frame.getBoundingClientRect();
    if (!r.width || !r.height || Math.hypot((e.clientX-r.left-r.width/2)/(r.width/2),(e.clientY-r.top-r.height/2)/(r.height/2))>1) return;
    hovering=e.pointerType==="mouse";
    active={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,held:false};
    window.GrayEyeMotion.resetScrub();signal("contact");point(e);
    try {frame.setPointerCapture(e.pointerId);} catch {}
    holdTimer=setTimeout(()=>{
      if (active && !active.drag) {active.held=true;signal("hold");}
    },480);
  });
  frame.addEventListener("pointermove",e=>{
    if (control(e) || e.isPrimary===false || active && active.id!==e.pointerId) return;
    if (!active && e.pointerType!=="mouse" && e.pointerType!=="pen") return;
    hovering=!active || e.pointerType==="mouse";
    if (active && Math.hypot(e.clientX-active.x,e.clientY-active.y)>8) {
      active.drag=true;signal("drag");
      clearTimeout(holdTimer);
      if (active.held) {active.held=false;signal("release");}
    }
    point(e);
    if(!active&&(e.pointerType==="mouse"||e.pointerType==="pen")){
      const moved=!hoverAnchor||Math.hypot(e.clientX-hoverAnchor[0],e.clientY-hoverAnchor[1])>=2.25;
      if(moved&&now()-hoverTime>29){
        hoverAnchor=[e.clientX,e.clientY];hoverTime=now();signal("hover");
      }
    }
  });
  frame.addEventListener("pointerup",e=>{
    if (!active || e.pointerId!==active.id) return;
    const tap=!active.drag && !active.held && Math.hypot(e.clientX-active.x,e.clientY-active.y)<=8;
    const r=frame.getBoundingClientRect();
    hovering=e.pointerType==="mouse" && Math.hypot((e.clientX-r.left-r.width/2)/(r.width/2),(e.clientY-r.top-r.height/2)/(r.height/2))<=1;
    finishPointer(false);
    if (tap) {greet(); if(e.pointerType==="touch")requestSensorsFromTap();}
  });
  frame.addEventListener("pointerleave",()=>{
    hovering=false;hoverAnchor=null;
    if(!active)window.GrayEyeMotion.resetScrub();
    if (!active) restoreAim();
  });
  for (const type of ["pointercancel","lostpointercapture"]) frame.addEventListener(type,e=>{
    if (e.pointerId!==active?.id) return;
    hovering=false;
    finishPointer(true);
  });
  frame.addEventListener("keydown",e=>{
    if (control(e)) return;
    const delta={ArrowLeft:[-.35,0],ArrowRight:[.35,0],ArrowUp:[0,-.35],ArrowDown:[0,.35]};
    if (delta[e.key]) {
      e.preventDefault();
      setAim(aim.x+delta[e.key][0],aim.y+delta[e.key][1],true);
    } else if (e.key===" " || e.key==="Enter") {
      e.preventDefault();
      if (!e.repeat) {greet();requestSensorsFromTap();}
    } else if (e.key==="Escape") {
      e.preventDefault();centerSensors();
    }
  });

  function pause() {
    enabled=false;hovering=false;finishPointer(true);
    centerSensors();resumeClock();
  }
  function resume() {
    enabled=true;centerSensors();resumeClock();
  }
  const syncInput = () => {
    if (document.hidden || window.wolfHidden) pause();
    else resume();
  };
  document.addEventListener("visibilitychange",syncInput);
  window.addEventListener("wolf-visibility",syncInput);
  window.addEventListener("pagehide",pause);
  window.addEventListener("pageshow",syncInput);
  syncInput();
  window.addEventListener("blur",()=>{hovering=false;finishPointer(true);});
  const streams=[
    {ctor:window.DeviceOrientationEvent,event:"deviceorientation",fn:onOrientation},
    {ctor:window.DeviceMotionEvent,event:"devicemotion",fn:onMotion}
  ].filter(s=>s.ctor);
  const locked=[];
  for (const stream of streams) {
    if (typeof stream.ctor.requestPermission==="function") locked.push(stream);
    else window.addEventListener(stream.event,stream.fn,{passive:true});
  }
  if (!locked.length || window.isSecureContext===false) return;
  let requested=false;
  requestSensorsFromTap = function() {
    if(requested) return;
    requested=true;
    // Invoke both iOS permission functions during this same explicit gesture.
    const pending=locked.map(stream=>{
      try{return Promise.resolve(stream.ctor.requestPermission()).catch(()=>"denied");}
      catch{return Promise.resolve("denied");}
    });
    Promise.all(pending).then(results=>{
      results.forEach((grant,i)=>{
        if(grant==="granted")window.addEventListener(locked[i].event,locked[i].fn,{passive:true});
      });
      centerSensors();
    });
  };

})(document.getElementById("screen"),window.WolfCompanion.aim,window.WolfCompanion.tap,()=>{});
