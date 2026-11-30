/* A night at the velvet rope. Every face in the contact sheet is a door decision. */
window.SugarArcadeGames = window.SugarArcadeGames || {};
window.SugarArcadeGames.guest = function guestList(api) {
  const plum='#512c32', dark='#35272b', lime='#f1cd82', ivory='#fff3db', blue='#87afb9', lilac='#abcfda';
  const roster=[
    {name:'Paris Bellhop',shape:'bellhop',skin:'#ffcba6',coat:'#bc3837',bow:1,shades:0,pass:0},
    {name:'Miss Moon',shape:'moon',skin:'#efe29c',coat:'#bc5baa',bow:0,shades:1,pass:1},
    {name:'Creamcap',shape:'mushroom',skin:'#f1cb9c',coat:'#eee2a7',bow:0,shades:0,pass:0},
    {name:'Long-Ear Bassist',shape:'hare',skin:'#bd92ca',coat:'#4d65b1',bow:1,shades:1,pass:0},
    {name:'Flame Girl',shape:'flame',skin:'#e9a465',coat:'#7e2d6b',bow:0,shades:0,pass:1},
    {name:'Space Concierge',shape:'alien',skin:'#a7c991',coat:'#485a4b',bow:1,shades:0,pass:1},
    {name:'Spade Singer',shape:'spade',skin:'#c1a4d8',coat:'#7c4e93',bow:0,shades:1,pass:0},
    {name:'Peach Producer',shape:'peach',skin:'#f29c9e',coat:'#cc7661',bow:1,shades:1,pass:1},
    {name:'Mr. Peak',shape:'peak',skin:'#b3badd',coat:'#899384',bow:0,shades:0,pass:1}
  ];
  const rules=[{field:'bow',match:'has a bow',miss:'has no bow',line:'bows only',short:'Bow Night'},{field:'shades',match:'has sunglasses',miss:'has no sunglasses',line:'sunglasses only',short:'Shades Night'},{field:'pass',match:'has a silver pass',miss:'has no silver pass',line:'silver passes only',short:'Silver Pass Night'}];
  const cap=(n,l,h)=>Math.max(l,Math.min(h,n));
  let night=0,rule=null,queue=[],decisions=[],correct=0,idx=0,mode='door',paused=false,time=0,delta=0,feedback='',flash=0,swipe=null,drag=0;
  let albums=[],selected=0,returnMode='door';
  function entries(value){
    return Array.isArray(value)?value.filter(v=>v&&Number.isInteger(v.n)&&Number.isInteger(v.r)&&v.r>=0&&v.r<3&&Array.isArray(v.ids)&&v.ids.length<=6&&v.ids.every(i=>Number.isInteger(i)&&roster[i])).slice(0,12):[];
  }
  function shuffled(items){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=cap(Math.floor(api.rng()*(i+1)),0,i);[a[i],a[j]]=[a[j],a[i]];}return a;}
  function currentPhoto(){return {n:night,r:night%3,ids:decisions.filter(v=>v.in).map(v=>v.id),score:correct};}
  function stats(){
    if(mode==='door'){
      const guest=roster[queue[idx]],traits=[];
      if(guest.bow)traits.push('wearing a bow');
      if(guest.shades)traits.push('wearing sunglasses');
      if(guest.pass)traits.push('holding a silver pass');
      api.describe?.(guest.name+', '+(traits.length?traits.join(', '):'no accessories or silver pass')+'. Tonight: '+rule.line+'. ');
    }else{
      const snap=mode==='album'?albums[selected]:currentPhoto();
      api.describe?.(rules[snap.r].short+' group photo: '+(snap.ids.length?snap.ids.map(id=>roster[id].name).join(', '):'empty dance floor')+'. ');
    }
    if(mode==='album'){api.stats((selected+1)+' / '+albums.length,'Photo album');return;}
    api.stats(mode==='photo'?correct+' / 6':(idx+1)+' / 6',mode==='photo'?'Tonight’s photo':rule.short);
  }
  function start(){
    const previous=api.get('nights',0);night=Number.isSafeInteger(previous)&&previous>=0?previous:0;
    rule=rules[night%3];albums=entries(api.get('door-album',[]));selected=0;
    const ids=roster.map((_,i)=>i),yes=shuffled(ids.filter(i=>roster[i][rule.field])),no=shuffled(ids.filter(i=>!roster[i][rule.field]));
    queue=shuffled(yes.slice(0,3).concat(no.slice(0,3)));
    if(night===0){const original=queue.indexOf(0);if(original<0){const replace=queue.findIndex(i=>roster[i].bow);queue[replace]=0;}const i=queue.indexOf(0);[queue[0],queue[i]]=[queue[i],queue[0]];}
    decisions=[];idx=0;correct=0;mode='door';time=0;delta=0;paused=false;flash=0;drag=0;swipe=null;feedback='';
    stats();api.announce('Tonight: '+rule.line+'. Swipe left to turn away, right to let in.');
  }
  function judge(admit){
    if(mode!=='door'||delta>0||paused)return;
    const id=queue[idx],person=roster[id],right=!!person[rule.field]===admit;
    decisions.push({id,in:admit});if(right)correct++;
    feedback=(right?'✓ ':'× ')+(person[rule.field]?rule.match:rule.miss);
    api.sound(right?'perfect':'miss');api.announce(person.name+' '+(person[rule.field]?rule.match:rule.miss)+', '+(admit?'let in':'turned away')+'. '+(right?'Correct call.':person[rule.field]?'Tonight’s rule says let them in.':'Tonight’s rule says turn them away.'));delta=.48;flash=.20;drag=admit?1:-1;
  }
  function nextGuest(){
    idx++;
    if(idx===queue.length){
      mode='photo';const photo=currentPhoto();albums.unshift(photo);albums=albums.slice(0,12);
      api.set('door-album',albums);api.set('nights',night+1);api.sound('win');
      api.announce('Tonight, '+photo.ids.length+' guests got in. Your dance-floor photo is saved.');
    }else {feedback='';api.announce(rule.line+'. Next guest: '+roster[queue[idx]].name+'. ');}
    drag=0;stats();
  }
  function toggleAlbum(){
    if(!albums.length){api.announce('Check all six guests to take your first group photo.');return;}
    if(mode==='album'){mode=returnMode;api.announce(mode==='photo'?'Back to tonight’s photo.':'Back to the door.');}
    else{returnMode=mode;mode='album';selected=0;swipe=null;api.announce('Browse photos left or right. Tap the center to return.');}
    stats();
  }
  function command(name){
    if(paused)return;
    if(name==='view'||name==='back'&&mode==='album'){toggleAlbum();return;}
    if(mode==='album'){
      if(name==='left'||name==='right'){selected=(selected+(name==='left'?-1:1)+albums.length)%albums.length;stats();}
      if(name==='primary')toggleAlbum();return;
    }
    if(mode==='photo'){if(name==='primary'||name==='right')start();else if(name==='left')toggleAlbum();return;}
    if(name==='left')judge(false);else if(name==='right'||name==='primary')judge(true);
  }
  function press(x,y){if(!paused&&!(mode==='door'&&delta>0)){swipe={x,y};drag=0;}}
  function move(x){if(swipe&&mode==='door'&&delta<=0)drag=cap((x-swipe.x)/72,-1,1);}
  function release(x,y){
    if(!swipe)return;const start=swipe;swipe=null;drag=0;
    const dx=x-start.x,dy=y-start.y;if(Math.abs(dy)>55&&Math.abs(dy)>Math.abs(dx))return;
    if(mode==='album'){command(Math.abs(dx)>23?(dx>0?'left':'right'): x<140?'left':x>260?'right':'primary');return;}
    if(mode==='photo'){command('primary');return;}
    if(Math.abs(dx)>22){command(dx>0?'right':'left');return;}
    if(x<=170||x>=230)command(x<=170?'left':'right');else api.announce('Swipe a guest left to turn away, right to let in.');
  }
  function key(k,down){if(!down)return;if(k==='ArrowLeft')command('left');if(k==='ArrowRight')command('right');}
  function update(dt){if(paused)return;time+=dt;flash=Math.max(0,flash-dt);if(mode==='door'&&delta>0){delta=Math.max(0,delta-dt);if(!delta)nextGuest();}}
  function ellipse(c,x,y,rx,ry,color,ang=0){c.beginPath();c.ellipse(x,y,rx,ry,ang,0,Math.PI*2);c.fillStyle=color;c.fill();}
  function poly(c,pts,color){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();}
  function line(c,x1,y1,x2,y2,color,w=1){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=w;c.stroke();}
  function label(c,str,x,y,size,color,weight=600,align='center',maxWidth=276){c.fillStyle=color;c.font=weight+' '+size+'px "Instrument Sans",sans-serif';const width=c.measureText(String(str)).width;if(width>maxWidth)c.font=weight+' '+(size*maxWidth/width)+'px "Instrument Sans",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);}
  function round(c,x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();}
  function portrait(c,p,x,y,s,wiggle){
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(wiggle);c.lineJoin='round';c.lineCap='round';
    // A sharp lapelled club jacket and its contrasting shirt leave accessories legible in miniature.
    poly(c,[[-47,56],[-40,17],[-18,5],[18,5],[40,17],[47,56]],p.coat);
    poly(c,[[-17,7],[15,7],[0,46]],ivory);poly(c,[[-19,5],[-28,12],[-11,28],[-13,34],[0,48]],'#252032');
    poly(c,[[17,5],[29,12],[14,26],[16,31],[1,48]],'#3e3447');
    ellipse(c,-2,-22,27,30,p.skin);
    switch(p.shape){
      case 'bellhop':{
        // Bellboy in a double-breasted scarlet tunic, with a tilted felt pillbox.
        poly(c,[[-47,55],[-40,18],[-20,4],[19,4],[40,18],[47,55]],'#b63534');
        poly(c,[[-2,7],[19,5],[28,16],[19,52],[-2,54]],'#a52e33');
        poly(c,[[-42,18],[-25,9],[-20,11],[-37,21]],'#e6b56d');
        poly(c,[[24,9],[40,16],[41,20],[24,14]],'#e6b56d');
        for(const a of [-10,12])for(const b of [28,41]){ellipse(c,a,b,2.3,2.5,'#f0c275');ellipse(c,a-.6,b-.8,.7,.6,'#fff1c6');}
        line(c,-1,21,-1,53,'#e7a465',.8);
        ellipse(c,-24,-17,8,7,'#efaa8c');ellipse(c,23,-17,8,7,'#efaa8c');
        ellipse(c,-1,-21,25,28,p.skin);
        ellipse(c,-16,-13,6,3,'#edaa93',.14);ellipse(c,15,-13,6,3,'#edaa93',-.12);
        ellipse(c,-2,-15,7,5,'#e99579',-.12);ellipse(c,-4,-17,2.6,1.2,'#ffbf9d');
        ellipse(c,-13,-32,5,1.2,'#714b40',-.2);ellipse(c,8,-31,4.8,1.2,'#714b40',.15);
        for(const side of [-1,1]){ellipse(c,side*22,-33,5,9,'#654137',side*.18);}
        c.save();c.rotate(-.105);round(c,-26,-55,48,18,6,'#ad3232');ellipse(c,-2,-54,24,6,'#d75449',-.03);
        poly(c,[[-26,-44],[23,-43],[23,-38],[-25,-38]],'#812d32');line(c,-24,-41,22,-40,'#e8b674',1.5);
        ellipse(c,-2,-46,2.3,2.4,'#f1ca88');c.restore();break;
      }
      case 'moon':ellipse(c,10,-27,19,24,plum,-.25);ellipse(c,-11,-26,15,21,p.skin);break;
      case 'mushroom':
        ellipse(c,0,-40,43,14,'#b4323f',-.07);ellipse(c,-6,-46,26,15,'#df645f');[[-22,-46],[-6,-54],[10,-46],[26,-40]].forEach(([a,b])=>ellipse(c,a,b,5,2.8,ivory));break;
      case 'hare':ellipse(c,-13,-56,7,23,p.skin,-.15);ellipse(c,9,-55,7,21,p.skin,.24);ellipse(c,-12,-56,2.8,14,'#e9bbc3',-.15);ellipse(c,10,-55,2.8,13,'#e9bbc3',.2);break;
      case 'flame':poly(c,[[-28,-17],[-31,-39],[-21,-33],[-23,-65],[-9,-48],[0,-72],[11,-50],[24,-64],[23,-46],[33,-39],[22,-17],[13,-34],[-4,-38],[-15,-27]],'#ef674c');break;
      case 'alien':for(const side of [-1,1]){line(c,side*14,-43,side*25,-59,p.skin,3);ellipse(c,side*25,-59,5,5,lime);}break;
      case 'spade':poly(c,[[-26,-17],[-30,-38],[-2,-68],[25,-41],[30,-20],[13,-30],[0,-44],[-14,-27]],'#453659');break;
      case 'peach':ellipse(c,-9,-47,13,5,'#769853',-.45);line(c,-1,-46,4,-59,'#603d36',3);break;
      case 'peak':poly(c,[[-29,-15],[-12,-47],[2,-67],[31,-15]],p.skin);poly(c,[[-11,-47],[2,-67],[14,-48],[6,-50],[1,-45],[-4,-53]],ivory);break;
    }
    if(p.shades){
      round(c,-23,-27,20,10,4,dark);round(c,3,-27,20,10,4,dark);line(c,-4,-24,4,-24,dark,2);line(c,-19,-25,-14,-25,'#d6d4f2',1);
    }else{ellipse(c,-11,-23,2.3,3.8,dark);ellipse(c,8,-23,2.3,3.8,dark);}
    c.beginPath();if(p.shape==='bellhop'){c.moveTo(1,-7);c.quadraticCurveTo(6,-4,10,-9);}else{c.moveTo(-4,-11);c.quadraticCurveTo(1,-8,5,-11);}c.strokeStyle='#714d46';c.lineWidth=1.7;c.stroke();
    if(p.bow){poly(c,[[-14,6],[0,12],[-14,19]],lime);poly(c,[[14,6],[0,12],[14,19]],lime);round(c,-3,9,6,7,1,'#749941');}
    if(p.pass){c.save();c.translate(31,29);c.rotate(-.22);round(c,-11,-7,23,14,2,'#deded0');line(c,-7,-2,6,-2,'#585779',1.6);line(c,-7,2,3,2,'#7c7988',1);c.restore();}
    c.restore();
  }
  function backdrop(c){
    const grad=c.createLinearGradient(0,0,300,400);grad.addColorStop(0,'#d2e5e4');grad.addColorStop(.48,'#a7ced3');grad.addColorStop(1,'#83acb7');c.fillStyle=grad;c.fillRect(0,0,400,400);
    // Raised plaster panels, the tall ballroom doorway and a copper velvet rope.
    for(const xx of [38,62,335,359]){line(c,xx,98,xx,274,'#81a8ae',2);line(c,xx+3,98,xx+3,274,'#e0e5d8',1);}
    const arch=(x,y,r,bottom,fill)=>{c.beginPath();c.arc(x,y,r,Math.PI,Math.PI*2);c.lineTo(x+r,bottom);c.lineTo(x-r,bottom);c.closePath();c.fillStyle=fill;c.fill();};
    arch(200,186,97,272,'#77969a');arch(200,186,93,272,'#e6d8a8');arch(200,186,89,272,'#89413d');arch(200,186,83,272,'#a34d42');
    for(const side of [-1,1]){
      c.save();c.translate(200,0);c.scale(side,1);c.beginPath();c.moveTo(2,105);c.quadraticCurveTo(33,108,65,123);c.lineTo(81,153);c.lineTo(82,269);c.lineTo(68,269);c.quadraticCurveTo(70,219,51,188);c.quadraticCurveTo(58,144,2,105);c.fillStyle='#b55a4e';c.fill();
      c.beginPath();c.moveTo(25,116);c.quadraticCurveTo(65,154,52,185);c.strokeStyle='#cb7862';c.lineWidth=2.5;c.stroke();line(c,53,187,73,183,'#ebca89',2);c.restore();
    }
    c.fillStyle='#e5d4b5';c.fillRect(0,266,400,134);
    for(let i=-1;i<9;i++){poly(c,[[i*64,266],[i*64+30,266],[i*96+25,291],[i*96-10,291]],i%2?'#c3977d':'#cfb198');}
    c.fillStyle='#eadbc2';c.fillRect(0,287,400,113);line(c,0,288,400,288,'#c1aa8c',1);
    for(const x of [77,323]){round(c,x-4,204,8,60,3,'#a48465');ellipse(c,x,201,7,7,'#d1a369');ellipse(c,x-2,198,2,2,'#f8dda6');}
    for(const [a,b] of [[0,77],[323,400]]){c.beginPath();c.moveTo(a,204);c.quadraticCurveTo((a+b)/2,241,b,204);c.lineWidth=5;c.strokeStyle='#985450';c.stroke();}

  }
  function ticket(c){
    c.save();c.translate(89,232);c.rotate(-.13);round(c,-15,-13,30,24,2,'#d0c8b1');line(c,-11,-6,10,-6,'#84768a');api.mark(c,0,0,23,{alpha:.87});line(c,-10,6,6,6,'#93898d');c.restore();
  }
  function photo(c,record){
    c.fillStyle='#8a4641';c.fillRect(0,0,400,400);
    for(let i=0;i<6;i++)poly(c,[[200,15],[i*85-60,276],[i*85-18,276]],i%2?'#a9614d':'#925348');
    for(let i=0;i<25;i++){const x=(i*83+32)%380,y=62+(i*31)%225;ellipse(c,x,y,1.3,1.3,i%3?'#b9dcda':lime);}
    label(c,mode==='album'?'Photo album':'Closing photo',200,55,21,ivory,700);
    label(c,rules[record.r].short+'  /  '+record.ids.length+' guests in',200,84,12,lime);
    const count=record.ids.length;
    if(!count){ellipse(c,200,204,36,36,'#7b989d');for(let i=0;i<4;i++)line(c,170,188+i*8,228,188+i*8,'#c9ded9');label(c,'Even an empty floor gets a photo.',200,262,14,ivory);}
    else{
      record.ids.forEach((id,i)=>{
        const twoRows=count>3,row=twoRows&&i>=3?1:0,n=twoRows?(row?count-3:3):count;
        const order=row?i-3:i,scale=twoRows?.78:count===1?1.4:count===2?1.03:.89;
        const px=200+(order-(n-1)/2)*(twoRows?75:83),py=twoRows?(row?240:171):207;
        portrait(c,roster[id],px,py,scale,Math.sin(id+1)*.05);
      });
    }
    label(c,mode==='album'?'Browse photos · tap center to return':'Photo saved · tap for the next night',200,321,12,ivory);
    c.save();c.translate(190,348);round(c,-16,-5,32,10,1,'#b5aab4');api.mark(c,0,0,25,{alpha:.9});c.restore();
  }
  function draw(c){
    if(mode==='photo'||mode==='album'){photo(c,mode==='album'?albums[selected]:currentPhoto());return;}
    backdrop(c);
    label(c,'GUEST LIST',200,45,15,plum,700);
    round(c,78,62,244,35,17,'#805350');round(c,80,63,240,31,15,'#933c38');label(c,rule.line,200,79,16,ivory,700,'center',220);
    const person=roster[queue[idx]],offset=delta>0?drag*(1-delta/.48)*72:drag*26;
    c.save();c.beginPath();c.rect(84,107,232,168);c.clip();portrait(c,person,200+offset,204+Math.sin(time*2)*1.15,1.32,drag*.065);c.restore();
    ticket(c);
    round(c,132,263,136,23,11,'#f5e4c7');
    label(c,feedback||person.name,200,275,15,plum,700,'center',122);
    label(c,'Turn away',132,310,15,'#8c3e3e',600);label(c,'Let in',267,310,15,'#3f6570',600);
    label(c,'Swipe or tap either side',200,335,12,'#64504c');
  }
  return {start,press,move,release,key,command,update,draw,cancel(){swipe=null;drag=0;},pause(){paused=true;swipe=null;},resume(){paused=false;},getState(){return{mode,gallery:mode==='album',night,rule:rule?.field,idx,queue:[...queue],decisions:decisions.map(v=>({...v})),score:correct,current:mode==='door'?roster[queue[idx]]:null,photo:mode==='album'?albums[selected]:mode==='photo'?currentPhoto():null};}};
};
