const stops=[
  {id:"meadow",name:"필리주르 목장",photo:"Filisur Meadows",seconds:33},
  {id:"lake",name:"포스키아보 호숫가",photo:"Lago di Poschiavo",seconds:29},
  {id:"alps",name:"베르니나 산맥",photo:"Bernina Alps",seconds:34},
  {id:"snow",name:"눈 덮인 베르니나 고개",photo:"Bernina Pass",seconds:27},
  {id:"bridge",name:"란트바서 철도 교량",photo:"Landwasser Viaduct",seconds:31},
  {id:"tunnel",name:"알불라 산악 터널",photo:"Albula Tunnel",seconds:12},
  {id:"village",name:"베르귄 산골 마을",photo:"Bergün Village",seconds:32}
];
let tripLength=0;
for(const stop of stops){
  stop.start=tripLength;
  tripLength+=stop.seconds;
  if(stop.id==="tunnel")continue;
  stop.src=`assets/${stop.id}.webp`;
  stop.image=new Image();
  stop.image.decoding="async";
  stop.image.fetchPriority=stop.id==="meadow"?"high":"low";
  stop.image.src=stop.src;
}

const viewHeight=640;
const scenery=Object.fromEntries(["pine","snowtree","chalet","tunnel"].map(kind=>{
  const image=new Image();
  image.decoding="async";
  image.fetchPriority="low";
  image.src=`assets/${kind}.webp`;
  return [kind,image];
}));

function fract(n){return n-Math.floor(n);}
function clamp(n,low=0,high=1){return Math.max(low,Math.min(high,n));}
function smooth(start,end,value){
  const a=clamp((value-start)/(end-start));
  return a*a*(3-2*a);
}
function seed(value){return fract(Math.sin(value*237.379+15.513)*16354.834);}

function routeMoment(distance){
  const position=((distance%tripLength)+tripLength)%tripLength;
  const index=stops.findIndex(stop=>position<stop.start+stop.seconds);
  const stop=stops[index];
  const next=stops[(index+1)%stops.length];
  return {stop,next,index,progress:(position-stop.start)/stop.seconds};
}

function tunnelShade({stop,next,progress}){
  if(next.id==="tunnel")return smooth(.86,1,progress);
  if(stop.id==="tunnel")return 1-smooth(.68,.98,progress);
  return 0;
}

function panorama(ctx,stop,w,progress){
  const image=stop.image;
  if(!image?.naturalWidth){
    ctx.fillStyle=colors(ctx,0,viewHeight,["#7eb6e5","#d9eef2","#82b789"]);
    ctx.fillRect(0,0,w,viewHeight);
    return;
  }
  const h=image.naturalHeight*.955;
  const cut=Math.min(image.naturalWidth,h*w/viewHeight);
  const aim=image.naturalWidth*(.465+clamp(progress,-.29,1.35)*.24);
  const x=clamp(aim-cut/2,0,image.naturalWidth-cut);
  ctx.drawImage(image,x,(image.naturalHeight-h)*.27,cut,h,0,0,w,viewHeight);
}

function passingObjects(ctx,kind,w,distance,options){
  const {spacing,speed,floor,scale,variance,offset,alpha,chance}=options;
  const at=distance*speed+offset;
  const first=Math.floor(at/spacing)-1;
  const last=first+Math.ceil((w+scale*2)/spacing)+2;
  const image=scenery[kind];
  if(!image.naturalWidth)return;
  ctx.save();
  ctx.globalAlpha*=alpha;
  for(let n=first;n<=last;n++){
    if(seed(n+offset)>chance)continue;
    const h=scale+seed(n*13.9+offset)*variance;
    const sx=n*spacing-at+(seed(n+173)-.5)*spacing*.58;
    const sy=floor+(seed(n+112)-.5)*27;
    ctx.drawImage(image,sx,sy-h,h*image.naturalWidth/image.naturalHeight,h);
  }
  ctx.restore();
}

function fence(ctx,w,distance,bridge){
  const spacing=111, track=distance*104+47, first=Math.floor(track/spacing)-1;
  const y=bridge?viewHeight*.913:viewHeight*.984;
  const rim=bridge?"#5b6e75":"#657050";
  ctx.save();
  ctx.globalAlpha*=bridge?.72:.64;
  silhouette(ctx,`M0 ${y+8} L${w} ${y+8}`,null,bridge?"#9dadac":"#9a956c",bridge?6:4);
  for(let i=first;i<=first+Math.ceil(w/spacing)+2;i++){
    const x=i*spacing-track;
    silhouette(ctx,`M${x-1} ${y+53} l2 -55 5 -1 -1 55Z`,rim,bridge?"#43595e":"#696c4f",1.1);
  }
  ctx.restore();
}

function outdoor(ctx,stop,w,progress,distance){
  panorama(ctx,stop,w,progress);
  if(stop.id==="bridge"){
    fence(ctx,w,distance,true);
    passingObjects(ctx,"pine",w,distance,{spacing:765,speed:124,floor:728,scale:164,variance:45,offset:300,alpha:.88,chance:.76});
    return;
  }
  const snow=stop.id==="snow";
  const pine=snow?"snowtree":"pine";
  const low=stop.id==="lake" ? 721 : 687;
  passingObjects(ctx,pine,w,distance,{spacing:188,speed:28,floor:low,scale:63,variance:43,offset:44,alpha:.78,chance:.77});
  if(stop.id==="village"){
    passingObjects(ctx,"chalet",w,distance,{spacing:655,speed:49,floor:655,scale:104,variance:43,offset:568,alpha:.99,chance:.76});
  }
  if(stop.id==="meadow"||stop.id==="village")fence(ctx,w,distance,false);
  passingObjects(ctx,pine,w,distance,{spacing:495,speed:109,floor:697,scale:118,variance:105,offset:112,alpha:.99,chance:.72});
}

function tunnelWall(ctx,w,distance){
  ctx.fillStyle=colors(ctx,0,viewHeight,["#141c2a","#383a44","#292b33","#111928"]);
  ctx.fillRect(0,0,w,viewHeight);
  const at=distance*168, texture=scenery.tunnel;
  if(texture.naturalWidth){
    const tileWidth=texture.naturalWidth*viewHeight/texture.naturalHeight;
    const first=Math.floor(at/tileWidth);
    for(let i=first;i<=first+Math.ceil(w/tileWidth)+1;i++){
      const reversed=i%2!==0;
      ctx.save();
      ctx.translate(i*tileWidth-at+(reversed?tileWidth:0),0);
      if(reversed)ctx.scale(-1,1);
      ctx.drawImage(texture,0,0,tileWidth+.5,viewHeight);
      ctx.restore();
    }
  }
  const lampSpacing=704, first=Math.floor(at/lampSpacing)-1;
  for(let i=first;i<=first+Math.ceil(w/lampSpacing)+2;i++){
    const x=i*lampSpacing-at+189, y=184+seed(i+4)*31;
    if(x<-230||x>w+230)continue;
    const glow=ctx.createRadialGradient(x,y,4,x,y,171);
    glow.addColorStop(0,"#ffc7828c");
    glow.addColorStop(.35,"#c3854a46");
    glow.addColorStop(1,"#c98b5700");
    ellipse(ctx,x,y,175,147,glow);
    rectangle(ctx,x-12,y-7,24,15,4,"#211e29","#807264",1.5);
    rectangle(ctx,x-8,y-4,16,7,3,"#ffe2ab","#c8a271",1);
    silhouette(ctx,`M${x} ${y-12} v-34 h18`,null,"#4d4550",2.1);
  }
  ctx.fillStyle=colors(ctx,0,viewHeight,["#111824f1","#242a3605","#242a3605","#111824d9"]);
  ctx.fillRect(0,0,w,viewHeight);
  silhouette(ctx,`M0 458 Q${w*.62} 431 ${w} 444 M0 466 Q${w*.62} 441 ${w} 454`,null,"#212631bc",4.2);
}

function tunnelEdge(ctx,w,edge,distance,exiting){
  ctx.save();
  const path=new Path2D(exiting
    ?`M0 0 H${edge+23} Q${edge-7} 90 ${edge-10} 200 L${edge+2} 353 ${edge-3} 528 ${edge-21} 640 H0Z`
    :`M${edge+27} 0 H${w} V640 H${edge-3} L${edge+14} 527 ${edge+8} 369 ${edge-3} 232 Q${edge-1} 105 ${edge+27} 0Z`);
  ctx.clip(path);
  tunnelWall(ctx,w,distance);
  const edgeShade=ctx.createLinearGradient(edge-15,0,edge+88,0);
  edgeShade.addColorStop(0,"#0d142345");
  edgeShade.addColorStop(.45,"#101927ac");
  edgeShade.addColorStop(1,"#19253600");
  ctx.fillStyle=edgeShade;
  ctx.fillRect(edge-25,0,127,viewHeight);
  ctx.restore();
}

function naturalView(ctx,w,distance,moment){
  const {stop,next,progress}=moment;
  if(stop.id==="tunnel"){
    const opening=smooth(.70,.98,progress);
    if(opening>0){
      outdoor(ctx,next,w,(progress-1)*.69,distance);
      tunnelEdge(ctx,w,w*(1-opening)-27,distance,true);
    }else tunnelWall(ctx,w,distance);
    return;
  }
  outdoor(ctx,stop,w,progress,distance);
  if(next.id==="tunnel"){
    const approach=smooth(.86,1,progress);
    if(approach>0)tunnelEdge(ctx,w,w*(1-approach)-approach*35,distance,false);
    return;
  }
  const transition=smooth(.79,1,progress);
  if(transition>0){
    ctx.save();
    ctx.globalAlpha=transition;
    outdoor(ctx,next,w,(progress-1)*stop.seconds/next.seconds,distance);
    ctx.restore();
  }
}

function daylight(ctx,w,clock,whiteout,outside){
  const {dusk,night}=clock;
  if(dusk>.001){
    ctx.save();
    ctx.globalAlpha=dusk*.89*outside;
    ctx.globalCompositeOperation="soft-light";
    ctx.fillStyle=colors(ctx,0,viewHeight,["#d26a86","#ffbd7e","#b68cad","#59376d"]);
    ctx.fillRect(0,0,w,viewHeight);
    ctx.globalCompositeOperation="source-over";
    ctx.globalAlpha=dusk*.27*outside;
    ctx.fillStyle=colors(ctx,0,viewHeight,["#ef9da9","#ffd5a5","#a298bd77","#514370a6"]);
    ctx.fillRect(0,0,w,viewHeight);
    ctx.restore();
  }
  if(night>.001){
    ctx.save();
    ctx.globalAlpha=night*.73*outside;
    ctx.fillStyle=colors(ctx,0,viewHeight,["#101b44","#263b6a","#111e39"]);
    ctx.fillRect(0,0,w,viewHeight);
    const visible=1-whiteout*.78;
    ctx.globalAlpha=night*outside*visible*.9;
    const moonX=w*.73, moonY=76;
    const halo=ctx.createRadialGradient(moonX,moonY,3,moonX,moonY,48);
    halo.addColorStop(0,"#eef5dca3");
    halo.addColorStop(1,"#d7e3fa00");
    ellipse(ctx,moonX,moonY,48,48,halo);
    ellipse(ctx,moonX,moonY,15,15,"#f6f6df");
    for(let i=0;i<29;i++){
      ctx.globalAlpha=night*outside*visible*(.29+seed(i+382)*.55);
      const r=.65+seed(i+485)*1.24;
      ellipse(ctx,w*seed(i+18),14+seed(i*7.9)*122,r,r,"#f0f4df");
    }
    ctx.restore();
  }
}

function weatherGlass(ctx,w,time,weather,outside){
  const rain=weather.rain*outside,snow=weather.snow*outside;
  if(rain>.002){
    ctx.save();
    ctx.globalAlpha=rain*.23;
    ctx.fillStyle="#4b6e8b";
    ctx.fillRect(0,0,w,viewHeight);
    for(let i=0;i<103;i++){
      const bit=seed(i+185), speed=92+bit*158;
      const y=fract(seed(i*4.32)+time*speed/710)*710-39;
      const x=fract(seed(i*3.64)-time*(.04+bit*.07))*w;
      const long=8+bit*19;
      ctx.globalAlpha=rain*(.12+bit*.48);
      silhouette(ctx,`M${x} ${y} l${-long*.34} ${long}`,null,"#d6f2ff",.75+bit*.9);
    }
    for(let i=0;i<20;i++){
      const bit=seed(i+143), pace=.036+bit*.063;
      const slide=fract(seed(i+12)+time*pace);
      const y=slide*viewHeight, x=w*seed(i+803)+Math.sin(slide*6+i)*2;
      const tail=22+bit*39;
      ctx.globalAlpha=rain*(.41+bit*.4);
      silhouette(ctx,`M${x+1} ${y-tail} C${x-3} ${y-tail*.68} ${x+2} ${y-tail*.28} ${x-1} ${y}`,null,"#dbf1fa9c",.9+bit);
      ellipse(ctx,x-1,y,2+bit*2.2,3.5+bit*3.5,"#d8f3ff5a","#e4f9fdd9",.7);
      ellipse(ctx,x-2,y-2,.65,.85,"#f4fffb");
    }
    ctx.restore();
  }
  if(snow>.002){
    ctx.save();
    ctx.globalAlpha=snow*.13;
    ctx.fillStyle="#dbe9f2";
    ctx.fillRect(0,0,w,viewHeight);
    for(let i=0;i<83;i++){
      const bit=seed(i+129);
      const y=fract(seed(i*8.71)+time*(.024+bit*.093))*viewHeight;
      const x=fract(seed(i*3.27)-time*(.015+bit*.044))*w+Math.sin(time*1.1+i)*7;
      ctx.globalAlpha=snow*(.25+bit*.68);
      ellipse(ctx,x,y,.7+bit*2.46,.7+bit*2.46,"#f9fffc");
    }
    ctx.restore();
  }
}

function glassReflection(ctx,w){
  ctx.save();
  ctx.globalAlpha=.32;
  const gleam=colors(ctx,0,viewHeight*.81,["#f7ffff40","#f7ffff08","#f4fbff00"]);
  silhouette(ctx,`M${w*.02} 0 H${w*.18} L${w*.62} ${viewHeight*.69} H${w*.52}Z`,gleam);
  silhouette(ctx,`M${w*.52} 0 H${w*.59} L${w*.99} ${viewHeight*.46} H${w*.92}Z`,gleam);
  ctx.restore();
}

function renderJourney(ctx,width,height,distance,time,clock,weather,moment,zoomed){
  const w=width*viewHeight/height;
  const dark=tunnelShade(moment);
  ctx.setTransform(width/w,0,0,height/viewHeight,0,0);
  naturalView(ctx,w,distance,moment);
  const outside=1-dark;
  daylight(ctx,w,clock,Math.max(weather.rain,weather.snow),outside);
  weatherGlass(ctx,w,time,weather,outside);
  if(!zoomed)glassReflection(ctx,w);
}
