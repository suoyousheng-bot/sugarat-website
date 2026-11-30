(() => {
  'use strict';
  window.SugarArcadeGames ||= {};
  window.SugarArcadeGames.bar = api => {
    const graphite='#1d293b', bone='#ffedcf', acid='#def49b', coral='#ff724e';
    const scenes=[
      {label:'On a break', en:'ON A BREAK', bg:'#bed9c8', coat:'#364c77'},
      {label:'Low key', en:'LOW KEY', bg:'#adbfcc', coat:'#5b4772'},
      {label:'All ears', en:'ALL EARS', bg:'#e4d5b7', coat:'#32645f'},
      {label:'Pull up', en:'PULL UP', bg:'#f6ba7d', coat:'#243d8a'},
      {label:'Say hello', en:'SAY HELLO', bg:'#b1cdf6', coat:'#1946bd'}
    ];
    const STORE='pin-setting-v1', restLength=15*60*1000;
    let level=4,wear=false,until=0,backup=4,time=0,pulse=0,paused=false,touch=null,lastMinute=-1;
    const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
    const validLevel=n=>Number.isInteger(n)&&n>=1&&n<=5;
    function save(){api.set(STORE,{level,wear,until,backup});}
    function status(){api.stats(level+' / 5 bars',until?'Break · '+Math.max(1,Math.ceil((until-Date.now())/60000))+' min left':scenes[level-1].label);}
    function sync(){
      if(until && Date.now()>=until){until=0;level=backup;pulse=1;save();status();api.announce('Break over. Back to '+scenes[level-1].label+'.');}
      if(until){const left=Math.ceil((until-Date.now())/60000);if(left!==lastMinute){lastMinute=left;status();}}
    }
    function start(){
      const s=api.get(STORE,{})||{};level=validLevel(s.level)?s.level:4;backup=validLevel(s.backup)?s.backup:level;
      until=Number.isSafeInteger(s.until)&&s.until>0&&s.until<=Date.now()+restLength+1000?s.until:0;
      wear=s.wear===true;paused=false;time=0;pulse=.2;touch=null;lastMinute=-1;sync();status();
      api.announce(wear?'Now wearing '+scenes[level-1].label+'. Tap the center to change it.':'Tap a bar to choose your energy, then tap the character to wear it. Your mood, your call.');
    }
    function choose(n){if(!validLevel(n)||n===level)return;level=n;until=0;backup=level;lastMinute=-1;pulse=1;save();status();api.sound('tap');api.announce('Selected '+level+' bars: '+scenes[level-1].label+'.');}
    function wearToggle(){wear=!wear;save();status();api.sound('save');api.announce(wear?'Status pinned. Tap the center to change it.':'Energy settings opened.');}
    function rest(){
      sync();if(until){until=0;level=backup;api.announce('Break ended early. Back to '+scenes[level-1].label+'.');}
      else{backup=level;level=1;until=Date.now()+restLength;api.announce('A 15-minute quiet break starts now. Afterward, back to '+scenes[backup-1].label+'.');}
      pulse=1;lastMinute=-1;save();status();api.sound('tap');
    }
    function command(c){if(paused)return;if(c==='primary'||c==='wear')wearToggle();if(c==='break')rest();
      if(c==='left'||c==='down')choose(clamp(level-1,1,5));if(c==='right'||c==='up')choose(clamp(level+1,1,5));}
    function dial(x,y){const a=Math.atan2(y-202,x-200)*180/Math.PI;return clamp(1+Math.round((a+145)/27.5),1,5);}
    function press(x,y){if(paused)return;touch={x,y,outer:!wear&&y<156&&Math.hypot(x-200,y-202)>128,moved:false};}
    function move(x,y){if(!touch||paused)return;if(Math.hypot(x-touch.x,y-touch.y)>6)touch.moved=true;
      if(touch.outer&&touch.moved)touch.preview=dial(x,y);}
    function release(x,y){if(!touch||paused)return;const t=touch;touch=null;
      if(t.outer){choose(t.moved?dial(x,y):dial(t.x,t.y));return;}
      if(t.moved)return;
      if(!wear&&y>=295&&y<=324&&Math.abs(x-200)<=94){choose(clamp(1+Math.floor((x-106)/37.6),1,5));return;}
      if(!wear&&y>=336&&y<=367&&Math.abs(x-200)<=70){rest();return;}
      if(Math.hypot(x-200,y-205)<129)wearToggle();
    }
    function update(dt){if(!paused){time+=dt;pulse=Math.max(0,pulse-3*dt);sync();}}
    function path(g,p,fill,stroke=graphite,width=2){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}}
    function line(g,p,stroke=graphite,width=2){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
    function ellipse(g,x,y,rx,ry,fill,stroke=null,w=1,ang=0){g.beginPath();g.ellipse(x,y,rx,ry,ang,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
    function box(g,x,y,w,h,r,fill,stroke=null,sw=1){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=sw;g.stroke();}}
    function label(g,s,x,y,size,ink,weight=600,family='"Instrument Sans","Instrument",sans-serif'){g.font=weight+' '+size+'px '+family;const width=g.measureText(String(s)).width;if(width>276)g.font=weight+' '+(size*276/width)+'px '+family;g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y);}
    function chair(g,seated) {
      const x=seated?129:257, y=seated?166:174;
      g.save();g.translate(x,y);if(!seated)g.scale(.83,.83);
      line(g,[[0,2],[9,48],[45,83]],bone,6);line(g,[[43,7],[35,46],[0,82]],graphite,5);
      line(g,[[39,5],[33,50],[55,80]],bone,5);
      path(g,[[-3,-4],[39,-7],[42,11],[0,14]],acid);path(g,[[0,41],[42,37],[55,43],[10,48]],'#6e8054');
      api.mark(g,18,3,24,{alpha:.88,angle:-.065});
      g.restore();
    }
    function arm(g,a,b,c,color){line(g,[a,b,c],graphite,15);line(g,[a,b,c],color,11);ellipse(g,c[0],c[1],5.2,6.5,bone,graphite,1.8);}
    function hero(g,level) {
      const seated=level<=2, active=level>=4, full=level===5, coat=scenes[level-1].coat;
      const sway=Math.sin(time*1.6)*1.4;const px=seated?191:193,py=seated?165:143;
      if(seated||level===4)chair(g,seated);
      g.save();g.translate(px,py+sway*.45);
      if(seated){
        line(g,[[-20,36],[-1,51],[25,60],[20,78]],graphite,12);line(g,[[8,38],[36,47],[41,75]],graphite,12);
        ellipse(g,22,80,11,4.3,coral,graphite,2);ellipse(g,47,77,12,4.2,bone,graphite,2);
      }else{
        line(g,[[-16,39],[-18,69],[-28,100]],graphite,12);line(g,[[14,37],[18,66],[32,98]],graphite,12);
        ellipse(g,-33,103,13,5,coral,graphite,2);ellipse(g,37,100,13,5.3,bone,graphite,2);
      }
      const dress=[[ -13,-21],[-31,-13],[-41,15],[-27,16],[-29,38],[seated?9:2,51],[29,40],[24,7],[31,-8],[13,-18]];
      path(g,dress,coat,graphite,3);line(g,[[-12,-19],[-5,-5],[1,-11],[10,-4],[12,-16]],bone,1.8);line(g,[[0,-7],[1,39]],'#d3e7d4',1);
      line(g,[[7,18],[18,17]],'#bdd8ee',1.5);for(let i=0;i<3;i++)ellipse(g,3,i*11,1.5,1.5,acid);
      if(seated){arm(g,[-28,-7],[-16,15],[8,11],coat);arm(g,[21,-3],[27,9],[11,9],coat);}
      else if(full){arm(g,[-28,-8],[-39,10],[-49,7],coat);arm(g,[21,-10],[40,-24],[45,-45+sway*2],coat);for(let k=0;k<3;k++)line(g,[[43+k*4,-52],[43+k*4,-59-(k===1?2:0)]],graphite,2);}
      else {arm(g,[-26,-8],[-32,12],[-23,22],coat);
        if(level===3)arm(g,[20,-9],[37,-19],[29,-36],coat);else arm(g,[20,-9],[39,6],[54,4],coat);}
      g.save();g.translate(0,-38+(seated?2:0));g.rotate(seated?.14:full?-.09:.02);
      path(g,[[-19,-13],[-6,-20],[17,-14],[18,-3],[25,1],[18,5],[14,15],[1,18],[-12,14],[-20,5]],bone,graphite,2.5);
      path(g,[[-24,1],[-25,-14],[-17,-25],[-5,-29],[12,-27],[24,-19],[22,-11],[11,-14],[3,-6],[-8,-9],[-13,0],[-13,11],[-23,6]],graphite,graphite,1);
      path(g,[[-17,-21],[-5,-26],[9,-25],[4,-23],[-8,-22]],'#6983a8',null);line(g,[[8,-4],[14,-5]],graphite,1.5);
      if(seated)line(g,[[10,-1],[14,-1]],graphite,1.4);else ellipse(g,13,-1,1.5,2.2,graphite);
      line(g,full?[[9,8],[13,10],[17,7]]:[[11,9],[16,8]],graphite,1.6);
      ellipse(g,-8,2,3.2,4.2,bone,graphite,1.2);ellipse(g,-8,7.5,1.5,1.8,coral);
      g.restore();g.restore();
      if(!seated&&level!==4){
        line(g,[[181,129],[191,147],[207,170],[215,182]],graphite,3.4);
        line(g,[[181,129],[191,147],[207,170],[215,182]],bone,1.5);
        g.save();g.translate(215,183);g.rotate(-.13);
        box(g,-14,-7,29,16,4,'#dbe2d8',graphite,1.6);
        line(g,[[-12,-4],[-1,-1],[12,-4]],'#899b9b',.7);
        api.mark(g,0,3,20,{alpha:.92});g.restore();
      }
    }
    function draw(g){
      const shown=touch?.preview??level,s=scenes[shown-1];g.save();g.lineJoin='round';g.lineCap='round';g.fillStyle=s.bg;g.fillRect(0,0,400,400);
      // Off-register ink and a shallow stage make the changing pose the face of the badge.
      ellipse(g,202,181,120,102,'#ffffff27');g.strokeStyle='#25374b24';g.lineWidth=.75;
      for(let i=0;i<4;i++){g.beginPath();g.arc(200,184,109+i*5,.1,Math.PI*.91);g.stroke();}
      for(let i=0;i<60;i++){const ang=(-148+i*116/59)*Math.PI/180;const a=i%15===0?164:158;
        line(g,[[200+Math.cos(ang)*a,202+Math.sin(ang)*a],[200+Math.cos(ang)*167,202+Math.sin(ang)*167]],i<=((shown-1)*15)?graphite:'#67797e',i%15===0?2.4:.8);}
      label(g,s.en,200,65,13,graphite,800,'monospace');
      ellipse(g,202,247,79,5+2*pulse,'#12335128');hero(g,shown);
      label(g,s.label,200,270,wear?36:31,graphite,800);
      if(wear){label(g,level+' / 5',200,314,18,graphite,700,'monospace');label(g,until?'Quiet time · '+Math.max(1,Math.ceil((until-Date.now())/60000))+' min left':'Tap character to change status',200,342,10,graphite,500);}
      else{
        for(let i=0;i<5;i++){const x=113+i*36;box(g,x,299,29,23,5,i<shown?graphite:'#ffffff32',graphite,1.25);
          label(g,String(i+1),x+14.5,310.8,12,i<shown?acid:graphite,600,'monospace');}
        label(g,'Tap a bar · tap character to wear',200,332,11,graphite,600);
        box(g,139,338,122,24,12,until?graphite:'#ffffff65',graphite,1);label(g,until?'End break':'15-min break',200,350,12,until?bone:graphite);}
      g.restore();
    }
    return {start,update,draw,press,move,release,cancel(){touch=null;},command,
      key(k,down){if(down&&k.startsWith('Arrow'))command(k.slice(5).toLowerCase());},
      pause(){paused=true;touch=null;},resume(){paused=false;sync();},getState(){return {level,wear,until,backup};}};
  };
})();
