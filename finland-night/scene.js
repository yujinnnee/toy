const FINLAND_WEATHER=[
  {id:'clear',label:'맑은 별밤',clock:'22:10',aurora:.04,cloud:.04,day:0,snow:0,wind:.15},
  {id:'aurora',label:'오로라가 머무는 밤',clock:'23:40',aurora:1.35,cloud:.16,day:0,snow:.05,wind:.22},
  {id:'snow',label:'소복이 눈 내리는 밤',clock:'00:30',aurora:.62,cloud:.6,day:0,snow:.48,wind:.35},
  {id:'blizzard',label:'눈보라 속 따뜻한 밤',clock:'02:20',aurora:.16,cloud:.95,day:0,snow:1,wind:.95},
  {id:'dawn',label:'푸른빛이 번지는 새벽',clock:'05:40',aurora:.22,cloud:.2,day:.65,snow:.06,wind:.18},
  {id:'morning',label:'숲에 해가 드는 아침',clock:'08:15',aurora:0,cloud:.12,day:1,snow:0,wind:.12}
];
class FinlandScene {
  constructor(app){
    this.app=app;this.aurora=new FinlandAurora(document.getElementById('aurora'));
    this.outside=document.getElementById('outside');this.context=this.outside.getContext('2d');
    this.fog=document.getElementById('condensation');this.fogContext=this.fog.getContext('2d');
    this.effects=document.getElementById('room-effects');this.effectsContext=this.effects.getContext('2d');
    this.weather=FINLAND_WEATHER[1];this.snowAmount=.05;this.lightOn=true;this.fireOn=true;this.sips=0;this.skyView=false;this.time=0;this.lastFrame=0;this.lastFrost=0;this.lastSnowSound=0;this.reindeerUntil=0;this.nextReindeer=55+Math.random()*30;this.reindeerDirection=1;
    this.stars=Array.from({length:90},()=>({x:Math.random(),y:Math.random()*.61,r:.2+Math.random()*.6,phase:Math.random()*6.28}));
    this.flakes=Array.from({length:150},()=>({x:Math.random(),y:Math.random(),r:.4+Math.random()*1.6,speed:.012+Math.random()*.032,phase:Math.random()*6}));
    this.roofSnow=Array.from({length:11},(_,n)=>({x:.07+n*.088,y:.17+Math.random()*.5,seed:Math.random()}));
    this.resize();this.setWeather(this.weather);
    this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(app);
    this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
  }
  resize(){
    const box=this.app.getBoundingClientRect();this.width=box.width;this.height=box.height;
    const ratio=Math.min(devicePixelRatio||1,1.5);
    for(const canvas of [this.outside,this.effects]){canvas.width=Math.round(box.width*ratio);canvas.height=Math.round(box.height*ratio);}
    const fogBox=this.fog.getBoundingClientRect();this.fog.width=Math.round(fogBox.width*ratio);this.fog.height=Math.round(fogBox.height*ratio);
    this.aurora.resize();this.makeFrost();
  }
  setWeather(weather){this.weather=weather;this.aurora.setWeather(weather);this.app.dataset.weather=weather.id;}
  makeFrost(){
    const c=this.fogContext,w=this.fog.width,h=this.fog.height;c.clearRect(0,0,w,h);
    for(let n=0;n<24;n++){
      const side=n%2,x=side?w*(.88+Math.random()*.12):w*Math.random()*.12,y=h*(.35+Math.random()*.65),radius=w*(.12+Math.random()*.14);
      const gradient=c.createRadialGradient(x,y,0,x,y,radius);gradient.addColorStop(0,'rgba(208,224,225,.17)');gradient.addColorStop(.5,'rgba(208,224,225,.055)');gradient.addColorStop(1,'rgba(208,224,225,0)');c.fillStyle=gradient;c.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    for(let n=0;n<45;n++){const x=(n%2?Math.random()*.12:.88+Math.random()*.12)*w,y=(.38+Math.random()*.6)*h;c.fillStyle='#e3edf125';c.beginPath();c.ellipse(x,y,.6,.8+Math.random()*1.4,0,0,Math.PI*2);c.fill();}
  }
  wipe(x,y,previous){
    const box=this.fog.getBoundingClientRect(),sx=this.fog.width/box.width,sy=this.fog.height/box.height,c=this.fogContext;
    c.save();c.globalCompositeOperation='destination-out';c.lineWidth=36*sx;c.lineCap='round';c.strokeStyle='#000';c.beginPath();c.moveTo((previous?previous.x:x)*sx,(previous?previous.y:y)*sy);c.lineTo(x*sx,y*sy);c.stroke();c.restore();
  }
  loop(ms){
    requestAnimationFrame(this.loop);if(document.hidden||ms-this.lastFrame<50)return;
    const dt=Math.min(.12,(ms-this.lastFrame)/1000||.05);this.lastFrame=ms;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.time=reduced?18:ms/1000;
    this.snowAmount+=(this.weather.snow-this.snowAmount)*.025;
    this.aurora.render(this.time);this.drawOutside(reduced?0:dt);this.drawRoom();
    if(this.time>this.nextReindeer&&!this.reindeerUntil){this.reindeerUntil=this.time+18;this.reindeerDirection=Math.random()>.5?1:-1;}
    if(this.reindeerUntil&&this.time>this.reindeerUntil){this.reindeerUntil=0;this.nextReindeer=this.time+100+Math.random()*80;}
    if(this.time-this.lastFrost>80){this.lastFrost=this.time;this.makeFrost();}
  }
  drawOutside(dt){
    const c=this.context,w=this.outside.width,h=this.outside.height,t=this.time;c.clearRect(0,0,w,h);
    const darkness=1-this.weather.day*.95;
    if(this.weather.day>.8){
      const x=w*.68,y=h*.60,glow=c.createRadialGradient(x,y,0,x,y,w*.22);glow.addColorStop(0,'#ffe5b9b3');glow.addColorStop(.15,'#f8d6ad77');glow.addColorStop(1,'#f4c6a000');c.fillStyle=glow;c.fillRect(x-w*.22,y-w*.22,w*.44,w*.44);c.fillStyle='#ffe7bfc4';c.beginPath();c.arc(x,y,w*.016,0,Math.PI*2);c.fill();
    }
    for(const star of this.stars){const a=(.3+.4*Math.sin(star.phase+t*.5)**2)*darkness*(1-this.weather.cloud*.8);c.fillStyle=`rgba(218,234,241,${a})`;c.beginPath();c.arc(star.x*w,star.y*h,star.r*w/400,0,Math.PI*2);c.fill();}
    // Thin traveling cloud veils, irregular and slow, rather than a static overlay.
    if(this.weather.cloud>.25){for(let n=0;n<4;n++){const x=((t*.008+n*.36)%1.7-.3)*w,y=(.18+n*.12)*h,g=c.createRadialGradient(x,y,0,x,y,w*.65);g.addColorStop(0,`rgba(105,130,154,${this.weather.cloud*.06})`);g.addColorStop(1,'rgba(65,89,123,0)');c.fillStyle=g;c.fillRect(0,0,w,h*.7);}}
    const shooting=t%43;if(shooting>38&&shooting<38.65&&this.weather.cloud<.65&&darkness>.5){const p=(shooting-38)/.65,x=(.15+p*.53)*w,y=(.14+p*.16)*h;c.save();c.globalAlpha=Math.sin(p*Math.PI)*.75;c.strokeStyle='#dceeee';c.lineWidth=w/500;c.beginPath();c.moveTo(x-w*.07,y-h*.023);c.lineTo(x,y);c.stroke();c.restore();}
    const count=Math.round(this.flakes.length*this.snowAmount);
    for(let n=0;n<count;n++){const p=this.flakes[n];p.x+=(this.weather.wind*.17+Math.sin(t*.4+p.phase)*.012)*dt;p.y+=p.speed*(1+this.weather.wind)*dt;if(p.y>1){p.y=-.02;p.x=Math.random();}if(p.x>1.04)p.x=-.03;
      c.fillStyle=`rgba(225,237,241,${.2+p.r*.17})`;c.beginPath();c.ellipse(p.x*w,p.y*h,p.r*w/430,(p.r+this.weather.wind*1.5)*w/430,-this.weather.wind*.5,0,Math.PI*2);c.fill();
    }
    // Snow adheres briefly to the glass, then follows gravity down the dome.
    if(this.snowAmount>.35)for(const patch of this.roofSnow){const cycle=(t*.012+patch.seed)%1,slide=cycle>.72?(cycle-.72)*.55:0;c.save();c.translate(patch.x*w,(patch.y+slide)*h);c.rotate(.35);c.globalAlpha=Math.sin(cycle*Math.PI)*this.snowAmount*.6;c.fillStyle='#dbe9eb';c.beginPath();c.ellipse(0,0,w*.012,w*.003,0,0,Math.PI*2);c.fill();c.restore();}
    if(this.reindeerUntil){const progress=1-(this.reindeerUntil-t)/18,x=(this.reindeerDirection>0?-.1+progress*1.2:1.1-progress*1.2)*w;this.drawReindeer(c,x,h*.708,w*.0015,t);}
  }
  drawReindeer(c,x,y,scale,t){
    c.save();c.translate(x,y);c.scale(scale*this.reindeerDirection,scale);c.fillStyle=this.weather.day>.5?'#475962':'#697483';c.beginPath();c.ellipse(0,-19,18,9,-.08,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(10,-22);c.lineTo(17,-39);c.lineTo(24,-36);c.lineTo(19,-16);c.fill();c.beginPath();c.ellipse(23,-38,8,4,-.2,0,Math.PI*2);c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=2;c.lineCap='round';for(const side of [-1,1])for(const offset of [-10,10]){c.beginPath();c.moveTo(offset,-16);c.lineTo(offset+Math.sin(t*4+offset+side)*4,-2);c.stroke();}c.lineWidth=1;c.beginPath();c.moveTo(21,-41);c.lineTo(18,-53);c.lineTo(11,-58);c.moveTo(18,-50);c.lineTo(10,-51);c.moveTo(23,-42);c.lineTo(27,-55);c.lineTo(31,-59);c.moveTo(26,-51);c.lineTo(33,-53);c.stroke();c.restore();
  }
  drawRoom(){
    const c=this.effectsContext,w=this.effects.width,h=this.effects.height,t=this.time;c.clearRect(0,0,w,h);if(this.skyView)return;
    // The animated fire sits inside the illustrated stove's glass door.
    const fx=w*.881,fy=h*.757,fw=w*.087,fh=h*.068;
    if(!this.fireOn){c.fillStyle='#191c1d';c.beginPath();c.roundRect(fx,fy,fw,fh,fw*.08);c.fill();}
    if(this.fireOn){
      const glow=c.createRadialGradient(fx+fw*.5,fy+fh*.7,0,fx+fw*.5,fy+fh*.7,fw);glow.addColorStop(0,'#f59c4c66');glow.addColorStop(1,'#f59c4c00');c.fillStyle=glow;c.fillRect(fx-fw*.4,fy-fw*.5,fw*1.8,fh*2);
      c.save();c.globalAlpha=.22;
      for(let n=0;n<5;n++){const x=fx+fw*(.16+n*.16),flame=fh*(.35+.3*Math.sin(t*3.7+n*1.3)**2),base=fy+fh*.9;const gradient=c.createLinearGradient(x,base-flame,x,base);gradient.addColorStop(0,'#f5c87a00');gradient.addColorStop(.3,'#fbb65cbb');gradient.addColorStop(1,'#ffe2a0');c.fillStyle=gradient;c.beginPath();c.moveTo(x-fw*.08,base);c.quadraticCurveTo(x-fw*.15,base-flame*.4,x+Math.sin(t*4+n)*fw*.1,base-flame);c.quadraticCurveTo(x+fw*.15,base-flame*.3,x+fw*.08,base);c.fill();}
      c.restore();
      c.strokeStyle='#6d4933';c.lineWidth=fw*.09;c.beginPath();c.moveTo(fx+fw*.15,fy+fh*.91);c.lineTo(fx+fw*.8,fy+fh*.86);c.stroke();
    }
    // Cocoa darkens as it is sipped; its steam is an independent slow animation.
    const mx=w*.115,my=h*.801;
    c.fillStyle=this.sips>=6?'#6d5749':`rgba(89,55,38,${this.sips/7})`;c.beginPath();c.ellipse(mx,my+this.sips*h*.00035,w*.018,h*.0045,0,0,Math.PI*2);c.fill();
    if(this.sips<6)for(let n=0;n<3;n++){const phase=(t*.13+n*.3)%1,x=mx+Math.sin(t*.8+n)*w*.007+Math.sin(phase*5)*w*.004,y=my-phase*h*.047;c.strokeStyle=`rgba(236,231,216,${Math.sin(phase*Math.PI)*.25})`;c.lineWidth=w*.002;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-w*.008,y-h*.008,x+w*.009,y-h*.016,x+w*.002,y-h*.022);c.stroke();}
    const candleX=w*.226,candleY=h*.786;c.fillStyle=`rgba(255,223,150,${.45+Math.sin(t*5)*.12})`;c.beginPath();c.ellipse(candleX,candleY,w*.0025,h*(.004+Math.sin(t*3)*.001),0,0,Math.PI*2);c.fill();
  }
}
