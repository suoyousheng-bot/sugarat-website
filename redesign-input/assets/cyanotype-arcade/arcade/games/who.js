window.SugarArcadeGames ||= {};
window.SugarArcadeGames.who = function createWho(api) {
  const ink = '#262132', lacquer = '#b12936', paper = '#fff4da', lemon = '#e8ea84', violet = '#8d78aa';
  const cast = [
    ['Pigeon in shades','pigeon','#d3daaa'],['Pastry-chef tiger','tiger','#f9d39d'],['Opera ghost','ghost','#d0c6e0'],
    ['Top-hat octopus','octo','#ecd2c5'],['Camera rabbit','rabbit','#dbe5c0'],['Alien bellhop','alien','#c6d9dd'],
    ['Cherry twins','cherries','#f7d8b3'],['Grumpy teapot','teapot','#c6dcd7']
  ];
  let phase = 'choose', resumePhase = 'wear', picked = 0, yes = 0, no = 0, verdict = '', t = 0;
  let contact = null, paused = false, initiated = false;
  function setPhase(next) {
    phase = next;
    if(next==='reveal')api.set('next-identity',(picked+1)%cast.length);
    const canReadIdentity = phase === 'choose' || phase === 'reveal';
    const identityLabel = phase === 'choose' ? 'Selected identity' : 'Revealed identity';
    api.describe?.(canReadIdentity ? identityLabel + ': ' + cast[picked][0] : 'Who Am I? game screen');
    const hints = {choose:'Let a friend choose in private. Browse left or right; tap the center to hide the identity.',pass:'Identity hidden. Pass it to the wearer. Show the screen only when it faces their friends.',wear:'The wearer must not look. For each question, a friend taps Yes on the left or No on the right.',guess:'Screen hidden. Say your guess, then let a friend tap Reveal.',reveal:'Answer revealed. Record a hit or miss, or pass to the next player.',done:'Round saved. Pass the Button to the next player.'};
    api.stats(phase==='choose'?'Choose identity':(yes+no)+' / 5 questions',{choose:'Pass to a friend',pass:'Hidden',wear:'Friends answer',guess:'Make a guess',reveal:'Reveal',done:'Round over'}[phase]);
    api.announce(hints[phase]);
    api.set('session', ['pass','wear','guess'].includes(phase)?{who:picked,yes,no,stage:phase==='guess'||(phase==='pass'&&resumePhase==='guess')?'guess':'wear'}:null);
  }
  function fresh() {
    const next=initiated?(picked+1)%cast.length:api.get('next-identity',0);
    picked=Number.isInteger(next)&&next>=0&&next<cast.length?next:0;
    yes=no=0;verdict='';resumePhase='wear';setPhase('choose');
  }
  function start() {
    paused=false;contact=null;t=0;
    const prior=initiated?null:api.get('session',null);
    if(prior&&Number.isInteger(prior.who)&&prior.who>=0&&prior.who<cast.length&&Number.isInteger(prior.yes)&&Number.isInteger(prior.no)&&prior.yes>=0&&prior.no>=0&&prior.yes+prior.no<=5){
      picked=prior.who;yes=prior.yes;no=prior.no;resumePhase=prior.stage==='guess'||yes+no===5?'guess':'wear';setPhase('pass');
    }else fresh();
    initiated=true;
  }
  function command(action) {
    if(paused)return;
    if(action==='left')action='prev';if(action==='right')action='next';
    if(!['prev','primary','next'].includes(action))return;
    if(phase==='choose'){
      if(action==='primary'){resumePhase='wear';setPhase('pass');}
      else{picked=(picked+(action==='prev'?-1:1)+cast.length)%cast.length;setPhase('choose');}
    }else if(phase==='pass'){
      if(action!=='primary')return;
      setPhase(resumePhase);
    }else if(phase==='wear'){
      if(action==='primary'){setPhase('guess');}
      else{if(action==='prev')yes++;else no++;setPhase(yes+no>=5?'guess':'wear');}
    }else if(phase==='guess'){
      if(action!=='primary')return;
      setPhase('reveal');
    }else if(phase==='reveal'){
      if(action==='primary'){fresh();}
      else{verdict=action==='prev'?'Got it':'So close';setPhase('done');}
    }else if(phase==='done'&&action==='primary'){fresh();}
    api.sound(action==='primary'?'flip':'tap');
  }
  function ellipse(g,x,y,rx,ry,angle,color,stroke=null,w=2){g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fillStyle=color;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
  function path(g,points,fill,stroke=null,w=2,closed=true){g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);if(closed)g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke();}}
  function box(g,x,y,w,h,r,c,st=null){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();if(st){g.strokeStyle=st;g.lineWidth=1.5;g.stroke();}}
  function txt(g,s,x,y,size,color=ink,weight=600,family='"Instrument Sans","Instrument",sans-serif',maxWidth=276){g.font=weight+' '+size+'px '+family;const width=g.measureText(String(s)).width;if(width>maxWidth)g.font=weight+' '+(size*maxWidth/width)+'px '+family;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y);}
  function star(g,x,y,r,c){g.save();g.translate(x,y);path(g,[[0,-r],[r*.23,-r*.21],[r,0],[r*.23,r*.18],[0,r],[-r*.22,r*.19],[-r,0],[-r*.19,-r*.19]],c);g.restore();}
  function lenses(g,x,y,w=18){g.save();g.translate(x,y);box(g,-w-3,-6,w,13,4,ink);box(g,3,-6,w,13,4,ink);path(g,[[-4,0],[4,0]],null,ink,3,false);path(g,[[-w+3,-2],[-w+7,-4]],null,'#a5d7d3',2,false);path(g,[[7,-2],[11,-4]],null,'#a5d7d3',2,false);g.restore();}
  function eyes(g,x,y,dx=15){ellipse(g,x-dx,y,3.4,4.5,0,ink);ellipse(g,x+dx,y,3.4,4.5,0,ink);}
  function topHat(g,x,y,s){g.save();g.translate(x,y);g.rotate(-.12);g.scale(s,s);box(g,-22,-24,44,26,5,ink);box(g,-23,-7,46,7,2,lacquer);ellipse(g,0,2,32,5,0,ink);g.restore();}
  function pigeon(g){
    path(g,[[-42,17],[-64,9],[-55,31],[-24,43]],'#475261',ink,2);
    ellipse(g,-7,18,45,33,.25,'#8693a2',ink,2.5);
    ellipse(g,10,-8,31,41,.04,'#98a4b2',ink,2.5);
    ellipse(g,17,-28,26,25,0,'#aeb7be',ink,2);
    path(g,[[40,-29],[58,-24],[40,-19]],'#c79d74',ink,1.4);
    ellipse(g,-16,18,30,15,.28,'#646f83',ink,1.7);for(let i=0;i<3;i++)path(g,[[-36+i*9,16],[-25+i*9,24]],null,'#394354',3.5,false);
    path(g,[[-2,-1],[12,6],[25,1]],null,'#42786f',7,false);path(g,[[2,4],[15,10],[22,6]],null,'#735c83',3,false);
    lenses(g,19,-29,16);for(const x of [-16,12]){path(g,[[x,46],[x,53],[x+10,54]],null,lacquer,3,false);}
  }
  function tiger(g){ellipse(g,0,20,40,32,0,'#faf0d9',ink,2);
    for(const x of [-28,28]){ellipse(g,x,-23,13,15,0,'#d98330',ink);ellipse(g,x,-22,6,8,0,'#63383e');}
    ellipse(g,0,-7,36,34,0,'#eea23e',ink,2);for(const side of [-1,1]){for(let j=0;j<3;j++)path(g,[[side*34,-16+j*8],[side*19,-12+j*6],[side*31,-9+j*7]],ink);}
    ellipse(g,-9,6,12,9,0,paper);ellipse(g,9,6,12,9,0,paper);eyes(g,0,-10,12);path(g,[[-5,1],[5,1],[0,6]],ink);
    box(g,-25,-39,50,12,3,paper,ink);for(const [x,y] of [[-18,-46],[0,-51],[18,-46]])ellipse(g,x,y,15,13,0,paper,ink);
    path(g,[[-9,23],[0,29],[11,21],[9,32],[1,30],[-6,35]],lacquer);for(const y of [33,42])ellipse(g,10,y,2,2,0,ink);
  }
  function ghost(g){topHat(g,-15,-37,.78);
    g.beginPath();g.moveTo(-40,43);g.bezierCurveTo(-33,19,-41,-38,0,-41);g.bezierCurveTo(41,-44,33,8,46,42);g.lineTo(29,34);g.lineTo(17,45);g.lineTo(5,34);g.lineTo(-6,45);g.lineTo(-18,34);g.closePath();g.fillStyle='#fff8e4';g.fill();g.strokeStyle=ink;g.lineWidth=2;g.stroke();
    ellipse(g,-9,-10,4,7,0,ink);ellipse(g,10,-10,4,7,0,ink);g.beginPath();g.arc(0,2,7,0,Math.PI);g.strokeStyle=ink;g.stroke();
    path(g,[[-32,11],[1,25],[41,8],[32,23],[2,36],[-25,22]],lacquer);star(g,0,29,7,'#f3d38b');
  }
  function octo(g){for(let i=0;i<6;i++){const x=(i-2.5)*13;g.beginPath();g.moveTo(x*.68,13);g.bezierCurveTo(x,50,x+(i%2?9:-8),52,x+(i%2?14:-13),36);g.strokeStyle=ink;g.lineWidth=12;g.lineCap='round';g.stroke();g.strokeStyle='#cf817e';g.lineWidth=9;g.stroke();}
    ellipse(g,0,-4,35,32,0,'#d98a85',ink,2);eyes(g,0,-8,13);topHat(g,2,-31,.95);
    path(g,[[-14,20],[0,25],[14,18],[13,31],[1,27],[-13,32]],ink);
  }
  function rabbit(g){ellipse(g,-13,-31,9,29,-.25,paper,ink);ellipse(g,7,-32,8,28,.16,paper,ink);
    ellipse(g,-13,-32,3,18,-.25,'#dca1a8');ellipse(g,8,-33,3,18,.16,'#dca1a8');
    ellipse(g,0,20,32,28,0,'#b1927b',ink,2);ellipse(g,0,-3,28,24,0,paper,ink);eyes(g,0,-7,10);
    box(g,-23,11,51,26,4,ink);box(g,-11,8,18,7,2,'#51485b');ellipse(g,7,24,11,11,0,'#a5b9c5',paper,2);ellipse(g,7,24,7,7,0,'#3f5267');ellipse(g,-17,18,3,2,0,'#f8d486');
  }
  function alien(g){ellipse(g,0,25,37,25,0,'#8f5262',ink);
    ellipse(g,0,-11,34,31,0,'#93b998',ink,2);ellipse(g,-15,-10,9,6,.4,ink);ellipse(g,15,-10,9,6,-.4,ink);path(g,[[-5,2],[0,4],[5,2]],null,ink,1.5,false);
    box(g,-22,-43,46,11,3,lacquer,ink);ellipse(g,1,-43,23,5,0,'#e58976',ink);path(g,[[-18,-34],[15,-34]],null,'#f3d396',2,false);
    for(const y of [21,31])for(const x of [-8,8])ellipse(g,x,y,2,2,0,'#edcf8f');box(g,20,23,27,24,3,'#ba9772',ink);box(g,29,18,9,6,2,'#ba9772',ink);
  }
  function cherries(g){g.strokeStyle='#51573a';g.lineCap='round';g.lineWidth=4;g.beginPath();g.moveTo(-26,8);g.quadraticCurveTo(-18,-29,13,-46);g.quadraticCurveTo(26,-23,26,4);g.stroke();ellipse(g,23,-46,14,6,-.28,'#668356',ink,1.2);
    for(const [x,y,tone] of [[-25,18,'#bb3445'],[25,17,'#cf4600']]){ellipse(g,x,y,23,25,.08,tone,ink,2);ellipse(g,x-9,y-9,5,2,-.55,'#f1ac95');eyes(g,x,y,7);path(g,[[x-3,y+8],[x+3,y+8]],null,ink,1.6,false);}
  }
  function teapot(g){g.lineWidth=7;g.strokeStyle=ink;g.beginPath();g.ellipse(35,0,19,17,-.25,0,7);g.stroke();g.strokeStyle='#809ca9';g.lineWidth=4;g.stroke();
    path(g,[[-28,8],[-54,-12],[-59,-28],[-50,-29],[-41,-14],[-21,-6]],'#82a3b4',ink,2);ellipse(g,0,10,37,33,0,'#91b3bd',ink,2);
    ellipse(g,0,-19,26,7,0,'#d3c29a',ink,2);ellipse(g,0,-28,9,7,0,'#d1af6b',ink,2);eyes(g,0,10,13);
    path(g,[[-23,0],[-9,5]],null,ink,3,false);path(g,[[23,0],[9,5]],null,ink,3,false);path(g,[[-5,22],[0,20],[5,22]],null,ink,2,false);
    path(g,[[-17,39],[-14,47],[15,47],[18,39]],'#668995',ink,2);
  }
  const portraits={pigeon,tiger,ghost,octo,rabbit,alien,cherries,teapot};
  function capsule(g,x,y,w,label,active=false){
    box(g,x-w/2,y-13,w,26,13,active?ink:paper,ink);txt(g,label,x,y+.5,active?12:11,active?paper:ink,600,undefined,w-12);
  }
  function update(dt){if(!paused)t+=dt;}
  function draw(g){
    const info=cast[picked], hidden=phase==='pass'||phase==='guess', show=!hidden;
    g.save();g.fillStyle=lemon;g.fillRect(0,0,400,400);
    for(let i=0;i<32;i++){const a=i*Math.PI/16;g.save();g.translate(200,195);g.rotate(a);path(g,[[0,-211],[-4,-174],[2,-174],[8,-211]],i%2?'#d4d779':'#c8ca60');g.restore();}
    ellipse(g,200,193,155,155,0,'#edea9e',ink,1);ellipse(g,200,195,149,149,0,lemon,'#897f46',.6);
    txt(g,'M A S Q U E R A D E',200,58,11,ink,700,'Georgia,serif');
    const bob=Math.sin(t*2.1)*1.4;
    ellipse(g,200,158,85,74,0,lacquer,ink,2.5);ellipse(g,200,158,75.7,65.8,0,hidden?'#9d2330':info[2],paper,1.6);
    for(let i=0;i<20;i++){const a=i*Math.PI/10;ellipse(g,200+80*Math.cos(a),158+69.5*Math.sin(a),1.45,1.45,0,paper);}
    if(show){g.save();g.translate(200,158+bob);g.scale(1.04,1.04);portraits[info[1]](g);g.restore();}
    else{
      for(let i=0;i<7;i++){const x=156+i*14;path(g,[[x,116],[x+4,124],[x+2,189]],null,'#c04c51',1.15,false);}
      g.save();g.translate(200,158);g.rotate(-.12);box(g,-36,-26,72,52,6,'#e5bb86',ink);box(g,-32,-22,64,44,4,paper,ink);txt(g,'?',0,2,34,lacquer,700,'Georgia,serif');g.restore();
    }
    for(const x of [101,299]){star(g,x,150,9,lacquer);ellipse(g,x,168,2,2,0,ink);}
    box(g,183,221,34,9,2,'#eccd86',ink);api.mark(g,200,225.5,23,{alpha:.95});
    const title=hidden?(phase==='pass'?'Identity hidden':'Make your guess'):info[0];
    txt(g,title,200,252,22,ink,700);
    const sub={choose:'Friend chooses · wearer looks away',pass:resumePhase==='guess'?'Pass to the guesser for the reveal':'Pin it on with the screen facing out',wear:'Wearer asks · friends say yes or no',guess:yes+no+' asked · guess before revealing',reveal:'Your secret identity, revealed',done:verdict+' · '+(yes+no)+' questions'}[phase];
    txt(g,sub,200,279,12,ink,500);
    if(phase==='choose'){capsule(g,107,312,51,'Prev');capsule(g,200,312,95,'Hide it',true);capsule(g,293,312,51,'Next');}
    else if(phase==='wear'){capsule(g,107,312,51,'Yes');capsule(g,200,312,95,'My guess',true);capsule(g,293,312,51,'No');}
    else if(phase==='reveal'){capsule(g,107,312,51,'Got it');capsule(g,200,312,95,'Next player',true);capsule(g,293,312,51,'Missed');}
    else{capsule(g,200,312,114,phase==='pass'?(resumePhase==='guess'?'Ready':'Show friends'):phase==='guess'?'Reveal':'Next player',true);}
    txt(g,phase==='choose'?(String(picked+1).padStart(2,'0')+' / '+String(cast.length).padStart(2,'0')):((yes+no)+' / 5'),200,345,12,ink,600);
    g.restore();
  }
  return {start,update,draw,command,press(x,y){if(!paused)contact={x,y,phase};},move(){},release(x,y){
    if(!contact)return;const c=contact;contact=null;if(paused||c.phase!==phase||Math.hypot(x-c.x,y-c.y)>24)return;
    if(['choose','wear','reveal'].includes(phase)&&y>285&&y<336){command(x<151?'prev':x>249?'next':'primary');}
    else if(y>285&&y<340&&x>142&&x<258)command('primary');
  },cancel(){contact=null;},key(k,down){if(down&&k==='ArrowLeft')command('prev');if(down&&k==='ArrowRight')command('next');},
  pause(){paused=true;contact=null;},resume(){paused=false;},getState(){return {mode:phase,yes,no,picked:phase==='choose'||phase==='reveal'||phase==='done'?picked:null};}};
};
