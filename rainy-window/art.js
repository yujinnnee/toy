function trace(ctx,d,fill,edge=null,weight=1.3){
  const shape=new Path2D(d);
  if(fill){ctx.fillStyle=fill;ctx.fill(shape);}
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=weight;ctx.stroke(shape);}
}
function ellipse(ctx,x,y,rx,ry,fill,edge=null,weight=1){
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=weight;ctx.stroke();}
}
function rect(ctx,x,y,w,h,r,fill,edge=null,weight=1){
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=weight;ctx.stroke();}
}
function gradient(ctx,start,end,colors){
  const fill=ctx.createLinearGradient(0,start,0,end);
  colors.forEach((color,index)=>fill.addColorStop(index/(colors.length-1),color));
  return fill;
}
function fract(n){return n-Math.floor(n);}
function grain(n){return fract(Math.sin(n*329.193+12.724)*17196.81);}

function drawSymbol(canvas,name){
  const ctx=canvas.getContext("2d"),ink="#655b4d";
  ctx.setTransform(canvas.width/30,0,0,canvas.height/30,0,0);
  ctx.clearRect(0,0,30,30);
  ctx.lineCap="round";
  ctx.lineJoin="round";
  const line=(d,fill=null,edge=ink,weight=1.65)=>trace(ctx,d,fill,edge,weight);
  switch(name){
    case "home":
      line("M4 14 15 4 26 14 M7 12 V25 H23 V12 M12 25 V17 H18 V25");break;
    case "mute":
    case "sound":
      line("M4 12 H10 L16 6 V24 L10 18 H4Z","#c5c8b9");
      line(name==="mute"?"M21 11 27 19 M27 11 21 19":"M20 11 Q24 15 20 19 M23 7 Q31 15 23 23");break;
    case "window":
    case "open":
      rect(ctx,5,4,20,22,3,"#e0ded1",ink,1.65);
      line(name==="open"?"M6 15 H24 M10 12 H20 M6 22 H24":"M6 16 H24 M11 20 H19 M8 7 13 12",null,ink,1.4);break;
    case "scenery":
      rect(ctx,4,5,22,20,3,"#dde3d9",ink,1.65);
      ellipse(ctx,20,10,2.2,2.2,"#e2c3a9");
      line("M5 22 11 13 16 19 20 15 25 22Z","#a0b1a0",ink,1.3);break;
    case "weather":
      line("M7 18 Q1 17 4 12 Q4 9 9 9 Q10 3 17 5 Q21 6 22 11 Q27 10 27 14 Q27 18 22 18Z","#d2ddd6");
      line("M9 21 7 25 M16 21 14 26 M23 21 21 25",null,"#789a9b",1.7);break;
    case "lamp":
    case "dark":
      line("M13 4 H17 L24 18 H6Z",name==="lamp"?"#efcfaa":"#bfc3b5");
      line("M15 18 V26 M9 26 H21",null,ink,1.7);
      if(name==="lamp")line("M7 20 5 23 M23 20 25 23",null,"#aa8860",1.25);break;
    case "save":
      line("M6 19 V25 H24 V19 M15 5 V19 M10 14 15 19 20 14",null,ink,1.85);break;
  }
}

function viewportCrop(image,w,h){
  const width=image?.naturalWidth||w,height=image?.naturalHeight||h;
  const k=Math.max(w/width,h/height);
  return {width:width*k,height:height*k,x:(w-width*k)/2,y:(h-height*k)/2};
}

function outsideRain(ctx,w,h,t,rain){
  ctx.save();
  for(let i=0;i<rain.lines;i++){
    const s=grain(i*8.1+3),a=.10+s*.20;
    const x=fract(grain(i+710)+t*(.048+s*.11))*w;
    const y=fract(grain(i*4.73)+t*(.45+s*.82))*h;
    const len=5+s*(8+rain.volume*13);
    ctx.globalAlpha=a;
    trace(ctx,`M${x} ${y} l${-len*.29} ${len}`,null,"#e4f2f9",.55+s*.64);
  }
  ctx.restore();
}

function paintOutside(ctx,w,h,world,t,rain,clock,flash){
  const {image,scene,old,blend}=world;
  if(!image?.naturalWidth){
    ctx.fillStyle=gradient(ctx,0,h,["#c9d4ce","#b3c2ba","#7f948b"]);
    ctx.fillRect(0,0,w,h);
    return;
  }
  if(old && blend<1){
    const previous=viewportCrop(old,w,h);
    ctx.drawImage(old,previous.x,previous.y,previous.width,previous.height);
  }
  const crop=viewportCrop(image,w,h);
  ctx.save();
  ctx.globalAlpha=blend;
  ctx.filter="saturate(.72) contrast(.94) brightness(.98)";
  ctx.drawImage(image,crop.x,crop.y,crop.width,crop.height);
  ctx.restore();
  // Restrained color and distant rain haze keep the empty scenery quiet.
  ctx.save();
  ctx.globalAlpha=.10;
  ctx.fillStyle=scene.tone;
  ctx.fillRect(0,0,w,h);
  ctx.globalAlpha=1;
  const haze=ctx.createLinearGradient(0,0,0,h);
  haze.addColorStop(0,scene.mist+'32');
  haze.addColorStop(.55,scene.mist+'0a');
  haze.addColorStop(1,'#31463e12');
  ctx.fillStyle=haze;
  ctx.fillRect(0,0,w,h);
  const vignette=ctx.createRadialGradient(w*.5,h*.43,w*.12,w*.5,h*.43,Math.max(w,h)*.77);
  vignette.addColorStop(0,'#27383100');
  vignette.addColorStop(1,'#27383135');
  ctx.fillStyle=vignette;
  ctx.fillRect(0,0,w,h);
  ctx.restore();
  outsideRain(ctx,w,h,t,rain);
  if(clock.day>.002){
    ctx.save();ctx.globalAlpha=.36*clock.day;
    ctx.fillStyle=gradient(ctx,0,h,["#d9e5df","#ccdcd6","#e8ddc85c"]);ctx.fillRect(0,0,w,h);
    ctx.restore();
  }
  if(clock.night>.002){
    ctx.save();ctx.globalAlpha=.46*clock.night;
    ctx.fillStyle=gradient(ctx,0,h,["#203632","#344841","#293e39"]);ctx.fillRect(0,0,w,h);
    ctx.restore();
  }
  if(flash>.001){
    ctx.save();ctx.globalAlpha=flash;
    ctx.fillStyle=gradient(ctx,0,h*.88,["#f3f5ec","#dbe9e581","#d9e5df00"]);
    ctx.fillRect(0,0,w,h);
    const x=w*.72,y=h*.011,b=w*.042;
    trace(ctx,`M${x} ${y} l${-b} ${b*1.5} ${b*.63} ${b*.72} ${-b*.81} ${b*1.04} m${b*.48} ${-b*.59} ${b*1.06} ${b*.68} ${-b*.14} ${b*.83}`,
      null,"#f2f5ed",1.3);
    ctx.restore();
  }
}

function mugSteam(ctx,x,y,w,t,lit){
  ctx.lineCap="round";
  for(let i=0;i<5;i++){
    const f=fract(t*(.25+i*.038)+i*.218);
    const drift=Math.sin(t*1.4+i)*w*.22, dx=x+(i-2)*w*.12,dy=y-f*w*.49;
    ctx.save();
    ctx.globalAlpha=Math.sin(f*Math.PI)*(lit?.29:.14);
    trace(ctx,`M${dx} ${dy} q${-w*.21+drift} ${-w*.18} ${w*.09} ${-w*.37} t${w*.14} ${-w*.36}`,
      null,"#fcf5f6",.8+f*1.55);
    ctx.restore();
  }
}
