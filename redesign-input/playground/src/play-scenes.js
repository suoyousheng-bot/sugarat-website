// Distinct, code-native app screens for the simulated community catalog.
const ink='#f7f9ff',muted='#95a7c1';
const text=(c,s,x,y,size=26,color=ink,weight=550)=>{c.font=`${weight} ${size}px -apple-system,"Helvetica Neue","PingFang SC",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);};
const dot=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
const box=(c,x,y,w,h,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const line=(c,x,y,xx,yy,color,width=4)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();};
const arc=(c,x,y,r,start,end,color,width=15)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.arc(x,y,r,start,end);c.stroke();};
const gradient=(c,a,b)=>{const g=c.createLinearGradient(0,0,512,512);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,512,512);};
const heading=(c,s,color=muted)=>text(c,s,256,95,22,color,600);
function check(c,x,y,color='#57d9aa'){line(c,x-6,y,x,y+6,color,3);line(c,x,y+6,x+12,y-9,color,3);}
function bar(c,x,y,w,progress,color){box(c,x,y,w,11,6,'#ffffff1d');box(c,x,y,w*progress,11,6,color);}
function bubble(c,x,y,r,color){const g=c.createRadialGradient(x-r*.3,y-r*.4,2,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.2,color);g.addColorStop(1,'#342768');dot(c,x,y,r,g);arc(c,x,y,r-3,Math.PI*.98,Math.PI*1.6,'#ffffff88',2);}
function cube(c,x,y,s,color){const p=(pts,fill)=>{c.fillStyle=fill;c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill();};p([[x,y],[x+s,y-s*.35],[x+s*2,y],[x+s,y+s*.35]],color[0]);p([[x,y],[x+s,y+s*.35],[x+s,y+s*1.5],[x,y+s*1.15]],color[1]);p([[x+s,y+s*.35],[x+s*2,y],[x+s*2,y+s*1.15],[x+s,y+s*1.5]],color[2]);}
function rows(c,values,color='#81b7fb'){values.forEach(([a,b],i)=>{const y=205+i*73;box(c,105,y-26,302,59,19,'#ffffff11');dot(c,130,y+3,7,i%2?'#b79af5':color);text(c,a,239,y-7,23);if(b)text(c,b,246,y+17,15,muted,400);});}
function wave(c,y,color='#56d6bf'){for(let i=0;i<27;i++){const h=9+Math.abs(Math.sin(i*.84)*Math.cos(i*.31))*58;line(c,126+i*10,y-h/2,126+i*10,y+h/2,color,4);}}
function book(c){box(c,164,182,89,110,9,'#e9f2ee');box(c,259,182,89,110,9,'#fafff9');line(c,256,185,256,293,'#9aaea4',4);for(let i=0;i<4;i++){line(c,179,204+i*17,235,204+i*17,'#b7ccc4',3);line(c,278,204+i*17,332,204+i*17,'#c5d8cf',3);}}
function flower(c,x,y,color){line(c,x,y,x,y+65,'#7baf66',9);dot(c,x-14,y+37,11,'#88b86e');for(let i=0;i<5;i++)dot(c,x+Math.cos(i*Math.PI*.4)*18,y+Math.sin(i*Math.PI*.4)*18,14,color);dot(c,x,y,11,'#f5d47e');}
export const sceneKinds=['bubbles','merge','blocks','garden','memory','fishing','space','racing','town','snake','breakout','reaction','dice','colors','maze','rhythm','agenda','world','project','planner','notes','memo','contact','present','availability','dashboard','words','reading','math','listening','quiz','habit','exam','review','science','lesson'];
export function drawScene(c,kind,en=false){
  if(!sceneKinds.includes(kind))return false;
  const tr=(a,b)=>en?b:a;
  if(['bubbles','merge','blocks','garden','memory','fishing','space','racing','town','snake','breakout','reaction','dice','colors','maze','rhythm'].includes(kind))gradient(c,'#14152d','#060b19');
  else gradient(c,'#132336','#080f1c');
  if(kind==='bubbles'){
    [[183,157,44,'#8e77ff'],[274,160,45,'#af7eff'],[353,200,39,'#edbffd'],[128,233,37,'#9c8bfa'],[222,239,47,'#3fa5ff'],[312,270,44,'#d76bee'],[167,321,41,'#f5ca3c'],[249,338,39,'#9d69ff'],[352,343,32,'#5596ff']].forEach(p=>bubble(c,...p));
  }else if(kind==='merge'){
    [2,4,8,16,32,64,128,256,512].forEach((n,i)=>{const x=120+i%3*94,y=116+Math.floor(i/3)*94;box(c,x,y,83,83,17,['#f1e9db','#efdbba','#eeae75','#eb8c58','#df754b','#ca6d46'][Math.min(i,5)]);text(c,String(n),x+41,y+43,n>99?27:39,i<3?'#514536':'#fff',650);});
  }else if(kind==='blocks'){
    cube(c,180,310,48,['#ffce67','#e4a637','#b5792f']);cube(c,276,310,48,['#f7aee6','#d47abd','#99588f']);cube(c,228,235,48,['#a7d8f8','#72acdb','#4b82b8']);cube(c,228,163,48,['#b2e0ff','#8dc5eb','#5e9dca']);
  }else if(kind==='garden'){
    gradient(c,'#14282a','#061718');dot(c,256,370,140,'#3b6045');flower(c,194,230,'#f5b8ca');flower(c,298,197,'#e7ca8b');flower(c,344,288,'#d0b7e9');box(c,150,328,66,63,12,'#b18a57');box(c,139,319,89,16,5,'#d0a478');
  }else if(kind==='memory'){
    const symbols=['★','☾','✿','☾','★','✿'];symbols.forEach((s,i)=>{const x=112+i%3*100,y=157+Math.floor(i/3)*107;box(c,x,y,90,94,18,['#f6d679','#b6b3ef','#9bc98b'][i%3]);text(c,s,x+45,y+47,53,'#ffffff');});
  }else if(kind==='fishing'){
    gradient(c,'#9ccff0','#d0e7d0');dot(c,290,370,168,'#5099b1');dot(c,137,350,91,'#9caf7e');dot(c,190,231,57,'#e6a258');c.fillStyle='#e6a258';c.beginPath();c.moveTo(144,209);c.lineTo(145,155);c.lineTo(187,185);c.fill();c.beginPath();c.moveTo(211,182);c.lineTo(244,156);c.lineTo(245,214);c.fill();dot(c,171,225,5,'#3a3840');dot(c,209,225,5,'#3a3840');box(c,144,274,88,64,26,'#f4d5a8');line(c,232,279,342,195,'#6f5b42',6);line(c,342,195,342,381,'#f5f9fa',2);dot(c,342,381,9,'#ff806c');
  }else if(kind==='space'){
    gradient(c,'#1b1646','#07091c');for(let i=0;i<40;i++)dot(c,75+(i*73)%375,70+(i*i*23)%380,i%4?1:2,'#dbd1ff');dot(c,350,171,46,'#a67fe4');c.save();c.translate(350,171);c.rotate(-.3);c.scale(1,.35);arc(c,0,0,80,0,Math.PI*2,'#c5a3f2',7);c.restore();c.save();c.translate(226,294);c.rotate(-.6);box(c,-57,-36,114,74,37,'#dde6f3');dot(c,10,0,24,'#5bafe0');box(c,-42,35,35,20,7,'#e39476');c.fillStyle='#fac66e';c.beginPath();c.moveTo(-59,-18);c.lineTo(-102,0);c.lineTo(-59,18);c.fill();c.restore();
  }else if(kind==='racing'){
    gradient(c,'#203435','#0a181b');c.strokeStyle='#3c4450';c.lineWidth=135;c.beginPath();c.moveTo(20,409);c.bezierCurveTo(480,450,70,121,460,95);c.stroke();c.setLineDash([19,18]);c.strokeStyle='#d8dee5';c.lineWidth=3;c.stroke();c.setLineDash([]);c.save();c.translate(268,268);c.rotate(-.28);box(c,-41,-76,82,152,23,'#df5653');box(c,-31,-35,62,65,13,'#192c3a');box(c,-27,-29,54,19,6,'#80a5be');box(c,-53,-48,16,34,4,'#060b10');box(c,37,-48,16,34,4,'#060b10');box(c,-53,42,16,34,4,'#060b10');box(c,37,42,16,34,4,'#060b10');c.restore();
  }else if(kind==='town'){
    gradient(c,'#a1cee3','#c3dfb1');for(let x=0;x<512;x+=16){c.fillStyle=x%32?'#9bb879':'#a9c68d';c.fillRect(x,304,16,208);}box(c,167,242,170,128,0,'#f0d5ad');c.fillStyle='#c87b72';for(let i=0;i<6;i++)c.fillRect(151+i*16,225-i*16,202-i*32,16);box(c,230,300,39,70,0,'#a47858');box(c,183,278,28,32,0,'#96c3d7');box(c,289,278,28,32,0,'#96c3d7');for(let i=0;i<6;i++){dot(c,110+(i%2)*295,287+i%3*32,31,'#e5aec0');}line(c,247,378,311,511,'#eddab5',39);
  }else if(kind==='snake'){
    for(let i=0;i<9;i++)for(let j=0;j<9;j++)box(c,114+i*32,112+j*32,28,28,3,(i+j)%2?'#142a2a':'#19302f');
    [[2,6],[3,6],[4,6],[4,5],[4,4],[5,4],[6,4],[6,3]].forEach(([x,y],i)=>box(c,114+x*32,112+y*32,28,28,8,i===7?'#a0e3a0':'#61b78c'));dot(c,230,179,12,'#ef7f7b');
  }else if(kind==='breakout'){
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(c,106+i*62,124+j*38,54,28,7,['#b6a7ee','#83bde2','#e4b97f'][j]);dot(c,270,311,12,'#fff1c5');line(c,270,311,202,361,'#ffedbd66',3);box(c,182,392,131,15,8,'#9ac6ed');
  }else if(kind==='reaction'){
    heading(c,'QUICK TAP');text(c,'214',256,209,94);text(c,'ms',256,279,26,muted);dot(c,256,376,49,'#79d5aa');text(c,tr('点一下','TAP'),256,376,23,'#133a31');
  }else if(kind==='dice'){
    c.save();c.translate(256,263);c.rotate(.15);box(c,-100,-100,200,200,37,'#e9e4df');[[-43,-43],[43,-43],[-43,43],[43,43],[0,0]].forEach(([x,y])=>dot(c,x,y,15,'#5a5870'));c.restore();text(c,tr('摇一摇','ROLL AGAIN'),256,419,22,'#aea6c5');
  }else if(kind==='colors'){
    for(let i=0;i<3;i++){box(c,128+i*91,153,74,210,26,'#ffffff16');for(let j=0;j<3;j++)box(c,135+i*91,187+j*57,60,49,16,['#beacee','#ecb17c','#88c2b4'][(i+j)%3]);}
  }else if(kind==='maze'){
    const walls=[[104,134,372,134],[104,134,104,374],[104,374,372,374],[372,134,372,310],[163,134,163,252],[163,252,292,252],[227,194,372,194],[227,310,372,310],[163,310,163,374],[292,252,292,310]];walls.forEach(a=>line(c,...a,'#9db5df',11));dot(c,132,165,12,'#f5d18b');dot(c,372,345,12,'#85ceb1');
  }else if(kind==='rhythm'){
    for(let i=0;i<3;i++)line(c,170+i*86,145,170+i*86,387,'#5a526c',3);[[170,225],[256,170],[342,293],[256,345]].forEach(([x,y],i)=>{dot(c,x,y,24,['#ec97b7','#a6b7eb','#9dd4ba'][i%3]);});line(c,134,391,378,391,'#eee8f8',4);text(c,'PERFECT',256,437,22,'#dec9f5');
  }else if(kind==='agenda'){
    heading(c,tr('今日议程','TODAY'));text(c,'14:30',256,148,58);rows(c,[[tr('项目评审','Project review'),'14:30 – 15:30'],[tr('周会同步','Team sync'),'16:00 – 17:00']]);
  }else if(kind==='world'){
    heading(c,'WORLD TIME','#9bc4ee');dot(c,256,153,22,'#5386b3');line(c,235,151,277,151,'#adcce3',2);line(c,256,132,256,174,'#adcce3',2);rows(c,[[tr('北京','BEIJING'),'09:41'],[tr('纽约','NEW YORK'),'17:41']], '#67b8f0');
  }else if(kind==='project'){
    arc(c,256,218,104,0,Math.PI*2,'#1d4e55',21);arc(c,256,218,104,-Math.PI/2,Math.PI*1.06,'#55d4ce',21);text(c,'78%',256,219,56);[tr('需求整理','Plan'),tr('原型设计','Design'),tr('开发实现','Build')].forEach((s,i)=>{dot(c,180,365+i*34,10,i<2?'#54d4a9':'#455367');if(i<2)check(c,178,364+i*34,'#102d2b');text(c,s,276,365+i*34,22,muted);});
  }else if(kind==='planner'||kind==='lesson'){
    heading(c,tr(kind==='planner'?'本周计划':'课程安排',kind==='planner'?'THIS WEEK':'THIS WEEK / STUDY'));
    const labels=kind==='planner'?[tr('需求评审','Review'),tr('版本发布','Launch'),tr('复盘总结','Reflect')]:[tr('英语阅读','Reading'),tr('数学练习','Practice'),tr('科学实验','Explore')];
    rows(c,labels.map((a,i)=>[`${en?['MON','WED','FRI'][i]:['周一','周三','周五'][i]}   ${a}`,['09:30','14:00','16:30'][i]]));
  }else if(kind==='notes'){
    box(c,115,134,282,267,14,'#f3e4a9');box(c,115,134,282,36,8,'#e7d28c');[tr('整理会议纪要','Meeting notes'),tr('回复项目邮件','Reply to emails'),tr('预约下一次讨论','Book a follow-up')].forEach((s,i)=>{box(c,143,207+i*57,18,18,4,i===0?'#4a9c7a':'#c7b87e');if(i===0)check(c,149,215,'#fff');text(c,s,275,217+i*57,20,'#55503b');});
  }else if(kind==='memo'){
    dot(c,256,125,22,'#ed825f');dot(c,256,125,10,'#fff3db');text(c,'00:18',256,234,75);wave(c,349);
  }else if(kind==='contact'){
    dot(c,256,161,49,'#b1c6e0');dot(c,256,149,17,'#506a89');box(c,225,173,62,30,18,'#506a89');text(c,'Alex Lin',256,262,48);text(c,'Product Designer',256,311,22,muted);box(c,169,361,174,40,19,'#34628f');text(c,'HELLO!',256,381,20);
  }else if(kind==='present'){
    heading(c,tr('演讲计时','ON STAGE'),'#e4c58c');text(c,'04:32',256,244,86);bar(c,130,330,252,.66,'#e4c58c');text(c,tr('从容，表达每个想法','MAKE YOUR MOMENT'),256,384,20,muted);
  }else if(kind==='availability'){
    dot(c,256,205,65,'#386451');dot(c,256,205,40,'#8bd6a2');text(c,tr('专注中','FOCUSING'),256,318,41);text(c,tr('15:30 后可以找我','Back at 15:30'),256,376,22,muted);
  }else if(kind==='dashboard'){
    heading(c,tr('今天的重点','TODAY AT A GLANCE'));text(c,'09:41',256,183,65);[[169,'3',tr('会议','MEETINGS')],[335,'8',tr('任务','TASKS')]].forEach(([x,n,label])=>{text(c,n,x,291,57);text(c,label,x,337,20,muted);});bar(c,138,394,236,.7,'#83c9c5');
  }else if(kind==='words'){
    heading(c,'WORD OF THE DAY','#9ed8cb');text(c,'curiosity',256,199,48);text(c,tr('好奇心','/ˌkjʊriˈɒsəti/'),256,253,26,muted);wave(c,326,'#77c6b8');box(c,204,395,104,32,16,'#244c46');text(c,'1 / 20',256,411,19,'#a8e7d6');
  }else if(kind==='reading'){
    gradient(c,'#24415b','#102436');book(c);text(c,'32 / 100',256,355,40);bar(c,143,412,226,.32,'#7db9da');
  }else if(kind==='math'){
    bar(c,186,118,140,.45,'#73d9bd');text(c,'12 × 8',256,238,70);[84,96,108].forEach((n,i)=>{dot(c,156+i*100,359,39,i===1?'#70c6a9':'#ffffff18');text(c,String(n),156+i*100,359,27,i===1?'#102e2a':ink);});
  }else if(kind==='listening'){
    arc(c,256,137,29,Math.PI,Math.PI*2,'#5ac5c2',10);line(c,228,139,228,159,'#5ac5c2',11);line(c,284,139,284,159,'#5ac5c2',11);text(c,'Daily English',256,223,34);wave(c,306);dot(c,256,412,34,'#68c9ba');text(c,'▶',258,412,23,'#102e2a');
  }else if(kind==='quiz'){
    text(c,tr('双鱼座位于哪个星座旁？','A little curiosity...'),256,137,21);[tr('A   巨蟹','A   CANCER'),tr('B   牡羊','B   ARIES'),tr('C   狮子','C   LEO')].forEach((s,i)=>{box(c,128,194+i*69,256,51,22,i===1?'#4b8dc6':'#ffffff12');text(c,s,256,221+i*69,24);});
  }else if(kind==='habit'){
    arc(c,256,192,78,0,Math.PI*2,'#214633',17);arc(c,256,192,78,-Math.PI/2,Math.PI*1.2,'#76cc8b',17);check(c,251,192,'#a6ecc1');text(c,tr('本周 5 / 7','THIS WEEK 5 / 7'),256,314,26);for(let i=0;i<7;i++){dot(c,124+i*44,379,15,i<5?'#77ca91':'#ffffff20');if(i<5)check(c,121+i*44,378,'#173126');}
  }else if(kind==='exam'){
    heading(c,tr('距离下一个目标','THE NEXT CHAPTER'),'#c6b5ea');text(c,'28',256,244,125);text(c,tr('天 · 稳稳向前','DAYS TO GO'),256,343,24,muted);bar(c,150,404,212,.68,'#b6a1dc');
  }else if(kind==='review'){
    heading(c,tr('今天，记住一点点','A LITTLE REVIEW'),'#e2c18e');box(c,133,171,246,159,19,'#e9e0c9');text(c,'remember',256,223,39,'#5e5a53');text(c,tr('记得 · 想起','One more time'),256,277,23,'#807461');text(c,tr('今日复习 8 / 12','TODAY 8 / 12'),256,391,24,muted);
  }else if(kind==='science'){
    heading(c,tr('探索原子的世界','A WORLD OF ATOMS'),'#9dcacb');for(let i=0;i<3;i++){c.save();c.translate(256,266);c.rotate(i*Math.PI/3);c.scale(1,.4);arc(c,0,0,132,0,Math.PI*2,'#6fb4c4',5);c.restore();}dot(c,256,266,26,'#ecc17f');dot(c,147,241,13,'#a7dcd3');dot(c,318,174,13,'#c1ade7');text(c,tr('好奇，是一切的开始','STAY CURIOUS'),256,429,21,muted);
  }
  return true;
}
