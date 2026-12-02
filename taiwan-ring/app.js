'use strict';
const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
const W=420,H=840,ORIGIN={x:210,y:688};
const DRINKS=[
 {name:'우롱차',label:'烏龍茶',color:'#73502a',paper:'#e8ce88',cap:'#d5a54a'},
 {name:'자스민 녹차',label:'茉莉綠茶',color:'#b3bb55',paper:'#efe7b1',cap:'#609b63'},
 {name:'망고 주스',label:'芒果汁',color:'#e7ad37',paper:'#fff1b2',cap:'#eea53e'},
 {name:'리치 소다',label:'荔枝汽水',color:'#d9c7b3',paper:'#f5d9d1',cap:'#c76d83'},
 {name:'사과 소다',label:'蘋果汽水',color:'#bc8540',paper:'#ebd6b0',cap:'#c65748'},
 {name:'구아바 주스',label:'芭樂汁',color:'#bdd3a0',paper:'#efebba',cap:'#7daa64'},
 {name:'흑당 밀크티',label:'黑糖奶茶',color:'#a98462',paper:'#efe0bd',cap:'#594535'},
 {name:'동과차',label:'冬瓜茶',color:'#9a663d',paper:'#ebcd8a',cap:'#9b5738'},
 {name:'레몬 탄산수',label:'檸檬氣泡',color:'#cdd8b1',paper:'#f4e5a0',cap:'#d6ba50'},
 {name:'포도 소다',label:'葡萄汽水',color:'#745269',paper:'#e8cad4',cap:'#8972a3'},
 {name:'파인애플 주스',label:'鳳梨汁',color:'#dfbd53',paper:'#f3dda0',cap:'#86a05b'},
 {name:'대만 사르사',label:'經典沙士',color:'#513c30',paper:'#d97c58',cap:'#b94e3b'}];
let collection=Array(12).fill(0),remaining=10,flight=null,particles=[],aim={x:210,y:465},drag=null,last=0,muted=true,audio=null,toastUntil=0;
try{const v=JSON.parse(localStorage.getItem('toy-taiwan-ring-v1'));if(Array.isArray(v)&&v.length===12)collection=v.map(n=>Math.max(0,Number(n)||0));}catch{}
const bottles=[];for(let row=0;row<7;row++){const scale=.57+row*.083;for(let col=0;col<11;col++){const x=35+col*35+(row%2?4:0);const base=282+row*48;bottles.push({x,base,scale,type:(col*3+row*5+Math.floor(col/3))%12,row,col,won:false,neck:base-82*scale});}}
function rr(x,y,w,h,r=3){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function ellipse(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();}
function line(x,y,a,b,c,width=1){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();}
function bottle(b,time=0,icon=false){const d=DRINKS[b.type];ctx.save();ctx.translate(b.x,b.base);ctx.scale(b.scale,b.scale);if(b.won&&!icon)ctx.globalAlpha=.19;
 ellipse(0,1,12,3,'#091f2855');
 const glass=ctx.createLinearGradient(-11,0,11,0);glass.addColorStop(0,'#253f36');glass.addColorStop(.18,'#9caf84');glass.addColorStop(.32,d.color);glass.addColorStop(.8,d.color);glass.addColorStop(1,'#334a38');
 ctx.beginPath();ctx.moveTo(-10,-3);ctx.quadraticCurveTo(-13,-3,-12,-13);ctx.lineTo(-11,-51);ctx.quadraticCurveTo(-11,-59,-5,-63);ctx.lineTo(-4,-79);ctx.lineTo(4,-79);ctx.lineTo(5,-63);ctx.quadraticCurveTo(11,-59,11,-51);ctx.lineTo(12,-13);ctx.quadraticCurveTo(13,-3,10,-3);ctx.closePath();ctx.fillStyle=glass;ctx.fill();ctx.strokeStyle='#e4e5b660';ctx.lineWidth=.7;ctx.stroke();
 rect(-3,-76,1.2,16,'#f3f1c88c');rect(-9,-51,2,39,'#fff7d126');
 rr(-10,-42,20,28,1);ctx.fillStyle=d.paper;ctx.fill();rect(-10,-40,20,2,d.cap);rect(-10,-18,20,2,d.cap);ctx.fillStyle='#453e2d';ctx.font='bold 6px serif';ctx.textAlign='center';ctx.fillText(d.label.slice(0,2),0,-31);ctx.fillText(d.label.slice(2),0,-23);ellipse(0,-49,3,2,'#e8dfab55');
 if([2,3,4,5,8,9,10].includes(b.type)){ellipse(0,-45,3.2,3.2,d.cap);line(0,-49,2,-51,'#547e46',1.2);}else{line(-2,-47,2,-51,'#54774c',1.3);line(-2,-51,2,-47,'#54774c',1.3);}
 if([2,5,10].includes(b.type)){for(let n=0;n<3;n++)line(-9,-55+n*7,9,-55+n*7,'#f1eac338',.6);}
 rr(-5,-83,10,6,1);ctx.fillStyle=d.cap;ctx.fill();line(-4,-82,4,-82,'#fff2b688');for(let i=-3;i<5;i+=2)line(i,-80,i,-77,'#132f2940');
 if(b.won&&!icon){ctx.globalAlpha=.8;ellipse(0,-78,14,4,'#e7c472');ellipse(0,-78,10,2,'#182b28');}ctx.restore();}
let backdrop;
function buildBackdrop(){backdrop=document.createElement('canvas');backdrop.width=W*2;backdrop.height=H*2;const main=ctx;const b=backdrop.getContext('2d');b.scale(2,2);
 // Static scenery is painted once; bottles and throwing rings remain live.
 const sky=b.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#101e2a');sky.addColorStop(.5,'#354541');sky.addColorStop(1,'#223c3b');b.fillStyle=sky;b.fillRect(0,0,W,H);
 for(let i=0;i<8;i++){const x=i*65-25;b.fillStyle=i%2?'#253735':'#203335';b.fillRect(x,65+i%3*15,55,210);for(let j=0;j<3;j++){b.fillStyle='#d7b77144';b.fillRect(x+10,90+j*36,12,16);}}
 b.fillStyle='#1c3938';b.fillRect(9,160,402,455);b.strokeStyle='#697963';b.lineWidth=5;b.strokeRect(10,160,400,455);
 // Striped canvas awning, a lit red sign, and warm hanging bulbs.
 for(let i=0;i<14;i++){b.fillStyle=i%2?'#c6b48c':'#4c7967';b.beginPath();b.moveTo(i*30-9,0);b.lineTo(i*30+21,0);b.lineTo(i*32+15,62);b.lineTo(i*32-17,62);b.fill();b.beginPath();b.ellipse(i*32-1,62,16,8,0,0,Math.PI);b.fill();}
 b.fillStyle='#7b392d';b.fillRect(61,70,298,101);b.strokeStyle='#dfb46a';b.lineWidth=3;b.strokeRect(65,74,290,93);b.strokeStyle='#db7755';b.lineWidth=1;b.strokeRect(70,79,280,83);
 b.strokeStyle='#1a2829';b.lineWidth=2;b.beginPath();b.moveTo(0,180);b.quadraticCurveTo(210,222,420,180);b.stroke();for(let i=0;i<9;i++){let x=12+i*49,y=182+18*Math.sin(x/W*Math.PI);let g=b.createRadialGradient(x,y+8,1,x,y+8,23);g.addColorStop(0,'#ffe6a746');g.addColorStop(1,'#ffda8300');b.fillStyle=g;b.fillRect(x-23,y-17,46,46);b.fillStyle='#fae0a2';b.beginPath();b.ellipse(x,y+8,3,5,0,0,7);b.fill();}
 // Seven narrow red steps, sloped side supports and striped ground sheet.
 b.fillStyle='#8c8d74';b.beginPath();b.moveTo(12,599);b.lineTo(408,599);b.lineTo(480,840);b.lineTo(-60,840);b.fill();for(let i=-7;i<16;i++){b.fillStyle='#abb6a2';b.beginPath();b.moveTo(i*31,600);b.lineTo(i*31+15,600);b.lineTo(210+(i*31+15-210)*1.8,840);b.lineTo(210+(i*31-210)*1.8,840);b.fill();}
 for(let row=0;row<7;row++){let y=282+row*48;b.fillStyle='#142c2b';b.fillRect(17,y-5,386,19);b.fillStyle='#a34b3a';b.fillRect(17,y+1,386,7);b.fillStyle='#e09e67';b.fillRect(17,y+1,386,1);b.fillStyle='#3a5144';b.fillRect(17,y+8,386,7);}
 b.fillStyle='#a08c5f';b.fillRect(15,165,5,452);b.fillRect(400,165,5,452);b.fillStyle='#183a36';b.fillRect(0,794,W,46);
 // Loose practice rings and wooden feet in the foreground.
 for(let i=0;i<9;i++){b.beginPath();b.ellipse(17+(i*71)%400,629+(i*37)%120,10,3.7,-.25,0,7);b.strokeStyle='#b39e72';b.lineWidth=2;b.stroke();}b.fillStyle='#5b4939';b.fillRect(35,615,14,19);b.fillRect(372,615,14,19);
}
function ring(x,y,rx,ry,rotation=0,color='#ebd196'){ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.strokeStyle='#5a432e';ctx.lineWidth=4.5;ctx.stroke();ctx.strokeStyle=color;ctx.lineWidth=2.9;ctx.stroke();ctx.beginPath();ctx.ellipse(0,-.7,rx,ry,0,Math.PI,Math.PI*1.9);ctx.strokeStyle='#fff0bf';ctx.lineWidth=.8;ctx.stroke();ctx.restore();}
function flightPoint(p){return{x:ORIGIN.x+(p.target.x-ORIGIN.x)*p.t,y:ORIGIN.y+(p.target.y-ORIGIN.y)*p.t-Math.sin(p.t*Math.PI)*175};}
function draw(time=0){ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.clearRect(0,0,W,H);ctx.drawImage(backdrop,0,0,W,H);for(const b of bottles)bottle(b,time);
 if(flight){const p=flightPoint(flight),r=24-flight.t*10;ring(p.x,p.y,r,Math.max(4,r*(.3+Math.sin(flight.t*Math.PI)*.45)),Math.sin(flight.t*Math.PI*2)*.3);}
 const pull=drag?Math.min(65,Math.max(0,drag.dy*.55)):0;for(let i=0;i<3&&remaining>0;i++)ring(ORIGIN.x-i*3,ORIGIN.y+12+i*4,26,9,-.1);if(!flight&&remaining)ring(ORIGIN.x+(drag?drag.dx*.12:0),ORIGIN.y+pull,27,10,-.1);if(!flight&&remaining){ctx.fillStyle='#f6e6bf';ctx.font='10px Round,sans-serif';ctx.textAlign='center';ctx.fillText(drag?'놓으면 날아가요':'당겨서 던지기',210,741);}
 particles=particles.filter(p=>time-p.birth<950);for(const p of particles){const t=(time-p.birth)/950;ellipse(p.x+p.vx*t,p.y+p.vy*t+55*t*t,2*(1-t),2*(1-t),p.color);}
 if(toastUntil&&time>toastUntil&&!flight){$('status').textContent=remaining?'고리를 아래로 당겼다 놓아보세요.':'고리를 모두 던졌어요. 한 판 더 해볼까요?';toastUntil=0;}
 if(flight){flight.t=Math.min(1,flight.t+(time-last)/900);if(flight.t>=1)land(time);}last=time;requestAnimationFrame(draw);}
function sound(kind){if(muted)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);const now=audio.currentTime;o.type=kind==='win'?'sine':'triangle';o.frequency.setValueAtTime(kind==='win'?660:kind==='throw'?340:180,now);o.frequency.exponentialRampToValueAtTime(kind==='win'?1320:90,now+.18);g.gain.setValueAtTime(.06,now);g.gain.exponentialRampToValueAtTime(.001,now+.35);o.start();o.stop(now+.36);}catch{}}
function updateUI(){const n=collection.reduce((a,b)=>a+b,0);$('total').textContent=n;$('rings').textContent=remaining;$('ring-stock').hidden=!remaining;$('refill').hidden=!!remaining;$('refill').disabled=!!flight;}
function cast(){if(flight||!remaining||!drag||drag.dy<12)return;remaining--;flight={target:{...aim},t:0};drag=null;sound('throw');$('status').textContent='빙글빙글…';updateUI();}
function land(time){const target=flight.target;const candidates=bottles.filter(b=>!b.won&&Math.hypot((b.x-target.x),(b.neck-target.y)*1.6)<10+b.scale*2).sort((a,b)=>Math.hypot(a.x-target.x,a.neck-target.y)-Math.hypot(b.x-target.x,b.neck-target.y));const hit=candidates[0];flight=null;
 if(hit){hit.won=true;collection[hit.type]++;try{localStorage.setItem('toy-taiwan-ring-v1',JSON.stringify(collection));}catch{}$('status').textContent=DRINKS[hit.type].name+' 한 병 당첨! 보관함에 담았어요.';sound('win');showWin(hit.type);for(let i=0;i<23;i++)particles.push({x:hit.x,y:hit.neck,birth:time,vx:Math.cos(i*2.4)*50,vy:-20-Math.sin(i*1.7)*45,color:['#f2d48b','#e98666','#b8d69e'][i%3]});}
 else{$('status').textContent='아깝다! 고리의 가운데를 병뚜껑에 맞춰보세요.';sound('miss');}toastUntil=time+3400;updateUI();}
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
canvas.addEventListener('pointerdown',e=>{if(flight||!remaining||e.button>0||$('win').open)return;const p=point(e);if(Math.abs(p.x-ORIGIN.x)>52||Math.abs(p.y-ORIGIN.y)>34)return;canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,start:p,dx:0,dy:0};});
function pullRing(e){const p=point(e);drag.dx=p.x-drag.start.x;drag.dy=p.y-drag.start.y;aim.x=Math.max(25,Math.min(395,210-drag.dx*2.1));aim.y=Math.max(210,Math.min(605,610-drag.dy*3.2));}
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;pullRing(e);});
canvas.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;pullRing(e);if(drag.dy>=12)cast();drag=null;});
canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('lostpointercapture',()=>drag=null);
$('refill').onclick=()=>{if(remaining||flight)return;remaining=10;bottles.forEach(b=>b.won=false);updateUI();};
$('sound').onclick=()=>{muted=!muted;$('sound').setAttribute('aria-pressed',String(!muted));$('sound').setAttribute('aria-label',muted?'소리 켜기':'소리 끄기');$('sound').style.color=muted?'#f6e5bc':'#88dfa1';sound('win');};
function bottleIcon(type){const image=document.createElement('canvas');image.width=70;image.height=120;const iconCtx=image.getContext('2d');const old=ctx.getTransform();ctx.setTransform(1,0,0,1,0,0);const scratch=document.createElement('canvas');scratch.width=canvas.width;scratch.height=canvas.height;scratch.getContext('2d').drawImage(canvas,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);bottle({x:35,base:112,scale:1.2,type},0,true);iconCtx.drawImage(canvas,0,0,70,120,0,0,70,120);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(scratch,0,0);ctx.setTransform(old);return image.toDataURL();}
$('collection').onclick=()=>{$('drinks').replaceChildren();DRINKS.forEach((d,i)=>{const item=document.createElement('div');item.className='drink'+(collection[i]?'':' locked');const img=new Image();img.src=bottleIcon(i);img.alt='';const title=document.createElement('p');title.textContent=collection[i]?d.name:'아직 못 받은 음료';const count=document.createElement('small');count.textContent=collection[i]?d.label+' · '+collection[i]+'병':'? ? ?';item.append(img,title,count);$('drinks').append(item);});$('collection-note').textContent='모은 음료 '+collection.filter(n=>n>0).length+' / 12종 · 고리를 걸어 나만의 야시장 기념품을 모아요.';$('prizes').showModal();};$('close').onclick=()=>$('prizes').close();$('prizes').addEventListener('click',e=>{if(e.target===$('prizes')){const r=$('prizes').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('prizes').close();}});
function showWin(type){const d=DRINKS[type];$('win-image').src=bottleIcon(type);$('win-image').alt=d.name;$('win-name').textContent=d.name;$('win-label').textContent=d.label;$('win').showModal();}
$('win-close').onclick=()=>$('win').close();
function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);}new ResizeObserver(resize).observe(canvas);resize();buildBackdrop();updateUI();requestAnimationFrame(t=>{last=t;draw(t);});
