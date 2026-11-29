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
  const ctx=canvas.getContext("2d"),ink="#56617f";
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
      line("M4 12 H10 L16 6 V24 L10 18 H4Z","#b9c4dc");
      line(name==="mute"?"M21 11 27 19 M27 11 21 19":"M20 11 Q24 15 20 19 M23 7 Q31 15 23 23");break;
    case "window":
    case "open":
      rect(ctx,5,4,20,22,3,"#d6dff0",ink,1.65);
      line(name==="open"?"M6 15 H24 M10 12 H20 M6 22 H24":"M6 16 H24 M11 20 H19 M8 7 13 12",null,ink,1.4);break;
    case "scenery":
      rect(ctx,4,5,22,20,3,"#d7e1ee",ink,1.65);
      ellipse(ctx,20,10,2.2,2.2,"#e2c3a9");
      line("M5 22 11 13 16 19 20 15 25 22Z","#a6b2d1",ink,1.3);break;
    case "weather":
      line("M7 18 Q1 17 4 12 Q4 9 9 9 Q10 3 17 5 Q21 6 22 11 Q27 10 27 14 Q27 18 22 18Z","#cdd8ef");
      line("M9 21 7 25 M16 21 14 26 M23 21 21 25",null,"#7499bd",1.7);break;
    case "lamp":
    case "dark":
      line("M13 4 H17 L24 18 H6Z",name==="lamp"?"#efcfaa":"#c8cbdf");
      line("M15 18 V26 M9 26 H21",null,ink,1.7);
      if(name==="lamp")line("M7 20 5 23 M23 20 25 23",null,"#ad8c8a",1.25);break;
    case "save":
      line("M6 19 V25 H24 V19 M15 5 V19 M10 14 15 19 20 14",null,ink,1.85);break;
  }
}

function viewportCrop(image,w,h){
  const width=image?.naturalWidth||w,height=image?.naturalHeight||h;
  const k=Math.max(w/width,h/height);
  return {width:width*k,height:height*k,x:(w-width*k)/2,y:(h-height*k)/2};
}

function autoMobile(ctx,x,y,scale,direction,body,light,t){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale*direction,scale);
  ctx.lineCap="round";
  ctx.lineJoin="round";
  const gleam=gradient(ctx,0,30,["#fff1c8c9","#e9b2a53e","#f6c4ab00"]);
  const red=gradient(ctx,0,26,["#f08e9693","#f097b026","#e68ea700"]);
  ctx.globalAlpha=light*.8;
  trace(ctx,"M29 -4 Q38 1 54 6 L55 26 Q41 19 30 24 L27 15Z",gleam);
  trace(ctx,"M-31 0 Q-22 8 -26 13 L-34 21 -42 18 -35 8Z",red);
  ctx.globalAlpha=1;
  ellipse(ctx,0,2,35,4,"#46516d5a");
  trace(ctx,"M-34 -12 Q-32 -17 -23 -19 L-14 -28 Q-8 -32 7 -30 L20 -28 28 -18 Q40 -15 38 -8 L37 -4 Q34 0 26 0 H-27 Q-36 0 -36 -7Z",
    gradient(ctx,-31,1,[body,"#71809a","#4d5973"]),"#3d4863",1.45);
  trace(ctx,"M-21 -19 -12 -27 -2 -28 -2 -18Z M2 -28 16 -26 24 -18 2 -18Z",gradient(ctx,-28,-17,["#c6d9e3","#667c98"]),"#4b5976",.65);
  trace(ctx,"M-13 -24 0 -22 M5 -25 11 -24 M-29 -12 Q3 -13 32 -12",null,"#e5d6dd7f",.85);
  ellipse(ctx,-22,-1,7,7,"#30384f","#57617c",1);
  ellipse(ctx,24,-1,7,7,"#30384f","#57617c",1);
  ellipse(ctx,-22,-1,2.7,2.7,"#9ba4b5");
  ellipse(ctx,24,-1,2.7,2.7,"#9ba4b5");
  rect(ctx,30,-13,7,4,1.3,"#f7e8b4");
  rect(ctx,-34,-12,5,3.3,1,"#e8a3a8");
  if(light>.24){
    ellipse(ctx,34,-11,6.3,3.3,`rgba(255,232,168,${light*(.31+Math.sin(t*6)*.051)})`);
    trace(ctx,"M30 6 q6 2 16 1 M35 13 q9 1 13 1",null,"#f4dac973",1.15);
  }
  ctx.restore();
}

function umbrella(ctx,x,y,scale,direction,palette,t,i){
  const step=Math.sin(t*7+i)*4.1;
  ctx.save();
  ctx.translate(x,y+Math.abs(step)*.19);
  ctx.scale(direction*scale,scale);
  ctx.lineJoin="round";
  ctx.lineCap="round";
  ellipse(ctx,0,1,13,2.8,"#5363835c");
  const reflected=gradient(ctx,0,16,[palette+"54",palette+"00"]);
  trace(ctx,"M-8 3 Q0 -1 9 2 L5 17 H-9Z",reflected);
  trace(ctx,`M-4 -14 Q-3 -6 ${-6-step} -1 h4 M6 -14 Q7 -7 ${6+step} 0 h4`,null,"#454c67",3.1);
  trace(ctx,"M-7 -31 Q0 -35 7 -31 L12 -15 Q5 -10 -11 -15Z",gradient(ctx,-32,-15,["#a2acbf","#727f9e"]),"#596682",1.3);
  ellipse(ctx,1,-35,5.6,5.9,"#d3b7a9","#676381",.8);
  trace(ctx,"M7 -27 11 -22 14 -26",null,"#a9adc3",2.1);
  trace(ctx,"M6 -53 13 -28 Q14 -25 16 -26",null,"#545b77",1.35);
  trace(ctx,"M-23 -41 Q-19 -54 3 -56 Q22 -54 26 -41 Q19 -44 13 -39 Q7 -44 1 -40 Q-6 -43 -12 -39 Q-17 -43 -23 -41Z",
    gradient(ctx,-57,-40,[palette,"#7f8db1"]),"#5d688b",1.45);
  trace(ctx,"M3 -55 Q-7 -51 -11 -40 M4 -55 Q10 -51 13 -40",null,"#eef0ed80",1);
  ctx.restore();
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
    ctx.fillStyle=gradient(ctx,0,h,["#c9d4ec","#b3bfd6","#7f8ca8"]);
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
  ctx.drawImage(image,crop.x,crop.y,crop.width,crop.height);
  ctx.restore();
  const scale=Math.min(1,w/367);
  const roadY=(ends,f)=>crop.y+crop.height*(ends[0]+(ends[1]-ends[0])*clamp(f));
  if(scene.road){
    const trackColors=["#e2e0e7","#b6bdd8","#d7bbc8"];
    for(const i of [0,2,1]){
      const dir=i%2?1:-1, move=fract(t*(.094+i*.007)*scene.traffic+i*.36+.08);
      const f=(dir===1?move:1-move)*1.32-.16;
      const x=crop.x+crop.width*f;
      if(x<-55||x>w+55)continue;
      autoMobile(ctx,x,roadY(scene.road,f)+(i%2?14:-3)*scale,.61*scale,dir,trackColors[i],.56+clock.night*.36-clock.day*.36,t+i);
    }
  }
  const coats=["#b3accf","#9fb4c9","#c3a3bc","#a9b8d0"];
  for(let i=0;i<(scene.road?4:3);i++){
    const direction=i%2===0?1:-1,speed=(.046+grain(i+4)*.017)*scene.traffic;
    const travel=fract(t*speed+i*.265+.18);
    const f=(direction===1?travel:1-travel)*1.24-.12;
    const x=crop.x+crop.width*f;
    if(x<-29 || x>w+29)continue;
    const y=roadY(scene.walk,f)+(i%2?4:-3)*scale;
    umbrella(ctx,x,y,(.44+grain(i+8)*.19)*scale,direction,coats[i],t,i);
  }
  outsideRain(ctx,w,h,t,rain);
  if(clock.day>.002){
    ctx.save();ctx.globalAlpha=.36*clock.day;
    ctx.fillStyle=gradient(ctx,0,h,["#d6e5f6","#c6d9eb","#e6d5d95c"]);ctx.fillRect(0,0,w,h);
    ctx.restore();
  }
  if(clock.night>.002){
    ctx.save();ctx.globalAlpha=.46*clock.night;
    ctx.fillStyle=gradient(ctx,0,h,["#22345e","#35436b","#2f395f"]);ctx.fillRect(0,0,w,h);
    ctx.restore();
  }
  if(flash>.001){
    ctx.save();ctx.globalAlpha=flash;
    ctx.fillStyle=gradient(ctx,0,h*.88,["#f3efff","#dbe9ff81","#d9deff00"]);
    ctx.fillRect(0,0,w,h);
    const x=w*.72,y=h*.011,b=w*.042;
    trace(ctx,`M${x} ${y} l${-b} ${b*1.5} ${b*.63} ${b*.72} ${-b*.81} ${b*1.04} m${b*.48} ${-b*.59} ${b*1.06} ${b*.68} ${-b*.14} ${b*.83}`,
      null,"#f2ecff",1.3);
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
