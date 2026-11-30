import {drawScene} from './play-scenes.js';
import {screenPrints, frameUrl} from './screen-prints.js';
// Code-native screen artwork: sharp at every size, independent of hardware firmware.
const images = new Map();
function imageAt(url) {
  if (!images.has(url)) {
    const image = new Image();
    image.src = url;
    images.set(url, image);
  }
  return images.get(url);
}
function text(c, value, x, y, size, color = '#fff', weight = 500) {
  c.fillStyle = color;
  c.font = `${weight} ${size}px -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(value, x, y);
}
function circle(c, x, y, r, color) { c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill(); }
function stroke(c, x, y, r, start, end, color, width=12) {
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.arc(x,y,r,start,end);c.stroke();
}
function line(c, x, y, xx, yy, color, width=3) {
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();
}
function rings(c, x, y, radius, width=31) {
  ['#fa245c','#a7f500','#00d8ed'].forEach((color,i)=>{
    const r=radius-i*(width+8);stroke(c,x,y,r,0,Math.PI*2,color+'28',width);
    stroke(c,x,y,r,-Math.PI/2,Math.PI*(1.12-i*.18),color,width);
  });
}
function photo(c, url, frame) {
  const image=imageAt(url);
  if (!image.complete || !image.naturalWidth) return false;
  const [x,y,w,h]=frame || [0,0,1,1];
  c.drawImage(image,x*image.naturalWidth,y*image.naturalHeight,w*image.naturalWidth,h*image.naturalHeight,0,0,512,512);
  return true;
}
function sunCloud(c) {
  const glow=c.createRadialGradient(318,166,5,318,166,90);
  glow.addColorStop(0,'#fff3b5');glow.addColorStop(.55,'#ffcc35');glow.addColorStop(1,'#e99a09');
  circle(c,318,166,65,glow);
  c.save();c.shadowColor='#0005';c.shadowBlur=18;
  const cloud=c.createLinearGradient(0,168,0,265);cloud.addColorStop(0,'#fff');cloud.addColorStop(1,'#a9c6dd');
  circle(c,225,214,52,cloud);circle(c,276,198,64,cloud);circle(c,326,229,45,cloud);
  c.fillStyle=cloud;c.beginPath();c.roundRect(177,212,188,61,32);c.fill();c.restore();
}
function pixelPet(c) {
  c.fillStyle='#0e1a22';c.fillRect(0,0,512,512);
  const stars=[[95,120],[355,94],[408,224],[137,266],[289,70]];
  for(const [x,y]of stars){c.fillStyle='#9dd5e8';c.fillRect(x,y,5,17);c.fillRect(x-6,y+6,17,5);}
  for(let x=15;x<512;x+=16){c.fillStyle=x%32?'#6d9545':'#8cbb59';c.fillRect(x,366+(x%48?0:8),16,28);}
  const sprite=[
    '  oo        oo  ','  ooo      ooo  ','  oddooooooddo  ','  oddooooooddo  ','  oooooooooooo  ',
    '  owwowwwowwwo  ','  owwbwwwbwwwo  ','  owwwwpwwwwwo  ','   owwwwwwwwo   ','    owwwwwwo    ',
    '  ooooooooooo   ',' owwwwwwwwwwwo  ',' owwwwwwwwwwwooo',' oowwwwwwwwwwooo','   ooowwwoooo   '
  ];
  const colors={o:'#df8b33',d:'#f2b26e',w:'#fff5d9',b:'#283136',p:'#ef9b9b'};
  sprite.forEach((row,y)=>[...row].forEach((p,x)=>{if(colors[p]){c.fillStyle=colors[p];c.fillRect(128+x*16,137+y*16,16,16);}}));
  [[91,350],[398,345]].forEach(([x,y])=>{c.fillStyle='#7aab51';c.fillRect(x,y,5,24);circle(c,x+2,y-1,9,'#fff0ab');circle(c,x+2,y-1,3,'#d9ac48');});
}
export function drawPlayCover(canvas, kind, english=false) {
  const c=canvas.getContext('2d');if(!c)return;
  canvas.width=512;canvas.height=512;
  c.fillStyle='#050608';c.fillRect(0,0,512,512);
  const sceneImage={garden:'/playground/assets/community/scenes/garden.webp',fishing:'/playground/assets/community/scenes/fishing.webp',space:'/playground/assets/community/scenes/space.webp',racing:'/playground/assets/community/scenes/racing.webp'}[kind];
  if(sceneImage&&photo(c,sceneImage))return;
  if(drawScene(c,kind,english))return;
  if(kind==='analog'||kind==='stars') {
    if(kind==='stars') {
      const g=c.createRadialGradient(180,130,0,256,256,350);g.addColorStop(0,'#26375b');g.addColorStop(1,'#040916');c.fillStyle=g;c.fillRect(0,0,512,512);
      for(let i=0;i<160;i++)circle(c,(i*173.7)%512,(i*i*13.37)%512,i%9===0?1.8:.7,i%3?'#c2d8fa':'#fff');
    }
    for(let i=0;i<60;i++) {
      const a=i*Math.PI/30-Math.PI/2,outer=232,inner=i%5===0?207:221;
      line(c,256+Math.cos(a)*inner,256+Math.sin(a)*inner,256+Math.cos(a)*outer,256+Math.sin(a)*outer,i%5?'#8b929b':'#f4f6f8',i%5?2:6);
    }
    if(kind==='analog')rings(c,256,148,30,7);
    line(c,250,260,170,202,'#fff',12);line(c,245,264,391,183,'#fff',8);
    line(c,219,326,339,136,'#ffb000',2);circle(c,256,256,8,'#ffb000');
    text(c,english?'THU 6':'周四 6',256,353,19,'#ffb000',600);
  } else if(kind==='activity') {
    rings(c,256,215,146,35);
    ['412','19','9'].forEach((v,i)=>{text(c,v,147+i*109,413,48,'#fff',700);text(c,['MOVE','EXERCISE','STAND'][i],147+i*109,373,13,['#fa245c','#a7f500','#00d8ed'][i],600);});
  } else if(kind==='vinyl') {
    if(!photo(c,'/playground/assets/abilities/vinyl-screen.webp',[.062,.046,.877,.874])) {
      for(let r=252;r>0;r-=2)stroke(c,256,256,r,0,Math.PI*2,r%6?'#252627':'#101112',2);
      circle(c,256,256,86,'#e0d7c2');text(c,'SLOW DAYS',256,236,19,'#37352e');circle(c,256,256,7,'#151515');
    }
  } else if(kind==='weather') {
    const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#102e48');g.addColorStop(1,'#08131f');c.fillStyle=g;c.fillRect(0,0,512,512);
    sunCloud(c);text(c,english?'BEIJING':'北京',256,87,21,'#b9d4e8');text(c,'24°',256,329,99,'#fff',500);
    text(c,english?'Partly cloudy':'晴转多云',256,396,24,'#dce6ee');text(c,'26° / 18°    •    58%',256,441,21,'#a1bdd2');
  } else if(kind==='focus') {
    stroke(c,256,256,211,0,Math.PI*2,'#4a3608',18);stroke(c,256,256,211,-Math.PI/2,Math.PI*.94,'#ffb510',18);
    text(c,'FOCUS',256,158,22,'#ffb510',600);text(c,'25:00',256,250,90,'#fff',600);
    circle(c,256,352,37,'#2b2d30');c.fillStyle='#fff';c.beginPath();c.moveTo(247,336);c.lineTo(247,368);c.lineTo(273,352);c.fill();
  } else if(kind==='recorder') {
    circle(c,184,104,6,'#ff4045');text(c,english?'RECORDING':'录音中',271,104,20,'#cdd1d6',600);text(c,'03:28',256,207,91,'#fff',600);
    for(let i=0;i<43;i++){const h=8+Math.abs(Math.sin(i*1.35)*Math.cos(i*.36))*62;line(c,63+i*9,300-h/2,63+i*9,300+h/2,'#50dcb0',4);}
    circle(c,198,402,31,'#2d333b');line(c,193,393,193,412,'#fff',5);line(c,203,393,203,412,'#fff',5);
    circle(c,300,402,43,'#ff3d43');c.fillStyle='#fff';c.beginPath();c.roundRect(286,388,28,28,5);c.fill();
  } else if(kind==='pixel')pixelPet(c);
  else if(kind==='light') {
    stroke(c,256,252,199,-Math.PI*.88,Math.PI*.43,'#3b3017',19);stroke(c,256,252,199,-Math.PI*.88,Math.PI*.11,'#ffd66e',19);
    circle(c,256,188,43,'#ffe6a2');c.fillStyle='#ffe6a2';c.beginPath();c.roundRect(239,224,34,25,8);c.fill();
    text(c,'72%',256,312,62,'#fff',600);text(c,english?'DESK LAMP':'桌边的光',256,366,21,'#bfb8a9');
    [174,256,338].forEach((x,i)=>circle(c,x,423,27,i?'#26282a':'#ffd063'));text(c,'⏻',174,422,28,'#fff');text(c,'☀',256,423,29);text(c,'☾',338,423,30);
  } else if(kind==='music') {
    if(photo(c,'/playground/assets/abilities/music-cover.webp')) { c.fillStyle='#0006';c.fillRect(0,320,512,192); }
    text(c,english?'A softer day':'远方的风',256,338,30,'#fff',600);text(c,english?'SUGARAT RADIO':'林叙 · 慢慢听',256,376,17,'#bcc7d7');
    line(c,160,423,184,423,'#fff',3);line(c,328,423,352,423,'#fff',3);circle(c,256,423,30,'#ffffff28');
    line(c,251,415,251,431,'#fff',4);line(c,261,415,261,431,'#fff',4);
  } else if(kind==='face') {
    const g=c.createRadialGradient(205,190,5,256,256,175);g.addColorStop(0,'#fff2a0');g.addColorStop(1,'#f6ad27');circle(c,256,256,166,g);
    stroke(c,200,226,18,Math.PI,Math.PI*2,'#4b311c',9);stroke(c,312,226,18,Math.PI,Math.PI*2,'#4b311c',9);stroke(c,256,256,55,.1,Math.PI-.1,'#4b311c',9);
    circle(c,174,276,18,'#f99562');circle(c,338,276,18,'#f99562');
  }
}
export function coverMarkup(kind, label='', custom='') {
  const escape=v=>String(v).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  const image = custom || (screenPrints.has(kind) ? frameUrl(kind, 0) : '');
  return `<div class="play-device" role="img" aria-label="${escape(label)}">${image?`<img src="${escape(image)}" alt="" />`:`<canvas data-play-cover="${escape(kind)}" aria-hidden="true"></canvas>`}</div>`;
}
export function paintCovers(root=document,english=false) {
  const canvases=[...root.querySelectorAll('canvas[data-play-cover]')];
  canvases.forEach(canvas=>drawPlayCover(canvas,canvas.dataset.playCover,english));
  for(const image of images.values())if(!image.complete)image.addEventListener('load',()=>{
    for(const canvas of canvases)if(canvas.isConnected)drawPlayCover(canvas,canvas.dataset.playCover,english);
  },{once:true});
}
