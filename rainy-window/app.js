const $=id=>document.getElementById(id);
const room=$("room"), aperture=$("aperture"), canvas=$("pane"), steam=$("steam");
const places=$("places"), mood=$("mood"), touchMotion=matchMedia("(prefers-reduced-motion: reduce)");
const glass=makeGlass(canvas);
const world={scene:scenes[0],image:null,old:null,blend:1};
const cache=new Map();
const clock={day:0,night:0};
let setting=rainfall[1],moment=times[1],lit=true,roomDim=0;
let open=0,openGoal=0,draggingWindow=null,stroke=null,keyDrawing=false,cursor=null;
let left=0,right=0,clothDrag=null,width=1,height=1,density=1;
let nowTime=0,lastTick=0,lightningAt=Infinity,flash=0,noticeTimer,loadId=0;
const audio=rainySound(world.scene,setting);

for(const icon of document.querySelectorAll("[data-symbol]"))drawSymbol(icon,icon.dataset.symbol);
const tiles=scenes.map(scene=>{
  const button=document.createElement("button"),image=document.createElement("img"),name=document.createElement("span");
  button.type="button";
  button.className="tile";
  button.dataset.scene=scene.id;
  button.setAttribute("aria-current",String(scene===world.scene));
  image.alt="";
  image.loading="lazy";
  image.decoding="async";
  image.src=`assets/${scene.id}.webp`;
  name.textContent=scene.name;
  button.append(image,name);
  button.onclick=()=>{places.close();changeScene(scene);};
  $("scene-options").append(button);
  return {button,scene};
});

function setChoices(id,items,onChoose,read){
  const rows=items.map(option=>{
    const button=document.createElement("button");
    button.type="button";
    button.dataset.option=option.id;
    button.textContent=option.name;
    button.setAttribute("aria-pressed",String(read()===option));
    button.onclick=()=>{
      onChoose(option);
      for(const [value,other] of rows)other.setAttribute("aria-pressed",String(read()===value));
    };
    $(id).append(button);
    return [option,button];
  });
}
setChoices("rain-options",rainfall,option=>{
  setting=option;
  lightningAt=option.id==="thunder"?nowTime+4.7+Math.random()*3.6:Infinity;
  flash=0;
},()=>setting);
setChoices("time-options",times,option=>{moment=option;},()=>moment);

function quietNotice(text){
  const notice=$("notice");
  notice.textContent=text;
  $("status").textContent=text;
  notice.hidden=false;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>{notice.hidden=true;},2550);
}

function getImage(scene){
  if(cache.has(scene))return cache.get(scene);
  const image=new Image();
  image.decoding="async";
  image.src=`assets/${scene.id}.webp`;
  const response=image.decode().then(()=>image).catch(error=>{
    cache.delete(scene);
    throw error;
  });
  cache.set(scene,response);
  return response;
}

async function changeScene(scene){
  const request=++loadId;
  if(world.image && world.scene===scene)return;
  try{
    const image=await getImage(scene);
    if(request!==loadId)return;
    world.old=world.image;
    world.image=image;
    world.scene=scene;
    world.blend=world.old&&!touchMotion.matches?0:1;
    audio.place(scene);
    room.dataset.scene=scene.id;
    room.setAttribute("aria-label","창밖 풍경 "+scene.name);
    $("scenery").setAttribute("aria-label","풍경 고르기, 현재 "+scene.name);
    for(const tile of tiles)tile.button.setAttribute("aria-current",String(scene===tile.scene));
  }catch{
    if(request===loadId)quietNotice("풍경을 다시 눌러 불러와 주세요.");
  }
}

function syncWindow(){
  const visible=openGoal>.055;
  $("window").setAttribute("aria-pressed",String(visible));
  $("window").setAttribute("aria-label",visible?"창문 닫기":"창문 열기");
  $("sash").setAttribute("aria-pressed",String(visible));
  $("sash").setAttribute("aria-label",visible?"창문 손잡이로 닫기":"창문 손잡이로 열기");
  drawSymbol($("window").firstElementChild,visible?"open":"window");
}

function switchWindow(){
  openGoal=openGoal>.055?0:1;
  syncWindow();
  quietNotice(openGoal?"창문을 열었어요.":"창문을 닫았어요.");
}

$("window").onclick=switchWindow;
$("scenery").onclick=()=>places.showModal();
$("weather").onclick=()=>mood.showModal();
$("lamp").onclick=()=>{
  lit=!lit;
  $("lamp").setAttribute("aria-pressed",String(lit));
  $("lamp").setAttribute("aria-label",lit?"실내조명 끄기":"실내조명 켜기");
  drawSymbol($("lamp").firstElementChild,lit?"lamp":"dark");
};
$("sound").onclick=async()=>{
  const on=await audio.toggle();
  $("sound").setAttribute("aria-pressed",String(on));
  $("sound").setAttribute("aria-label",on?"빗소리 끄기":"빗소리 켜기");
  drawSymbol($("sound").firstElementChild,on?"sound":"mute");
};

$("save").onclick=()=>{
  const file=document.createElement("a");
  try{
    file.href=canvas.toDataURL("image/png");
  }catch{
    file.href=glass.drawingOnly().toDataURL("image/png");
  }
  file.download=`rainy-window-${world.scene.id}-${Date.now()}.png`;
  document.body.append(file);
  file.click();
  file.remove();
  quietNotice("창문 그림을 이미지로 담았어요.");
};

const sash=$("sash");
sash.onclick=event=>{if(event.detail===0)switchWindow();};
sash.addEventListener("pointerdown",event=>{
  if(event.button!==0||draggingWindow)return;
  sash.setPointerCapture(event.pointerId);
  draggingWindow={id:event.pointerId,y:event.clientY,start:open,moved:false};
  openGoal=open;
});
sash.addEventListener("pointermove",event=>{
  if(!draggingWindow||draggingWindow.id!==event.pointerId)return;
  const delta=draggingWindow.y-event.clientY;
  if(!draggingWindow.moved&&Math.abs(delta)>5)draggingWindow.moved=true;
  if(!draggingWindow.moved)return;
  openGoal=clamp(draggingWindow.start+delta/(height*.545));
  open=openGoal;
});
for(const type of ["pointerup","pointercancel","lostpointercapture"]){
  sash.addEventListener(type,event=>{
    if(!draggingWindow||draggingWindow.id!==event.pointerId)return;
    const {moved}=draggingWindow;
    draggingWindow=null;
    if(type==="pointerup"&&!moved)switchWindow();
    else syncWindow();
  });
}

function setCloth(side,amount){
  const value=clamp(amount);
  if(side==="left")left=value;
  else right=value;
  const proportion=7.6+value*43.1;
  aperture.style.setProperty(`--${side}-cloth`,`${proportion}%`);
  $(side).setAttribute("aria-valuenow",String(Math.round(value*100)));
  $(side).setAttribute("aria-valuetext",value>.94?"닫힘":value<.03?"열림":`${Math.round(value*100)}% 닫힘`);
}

for(const side of ["left","right"]){
  const curtain=$(side),direction=side==="left"?1:-1;
  const read=()=>side==="left"?left:right;
  curtain.onclick=event=>{if(event.detail===0)setCloth(side,read()>.5?0:1);};
  curtain.addEventListener("pointerdown",event=>{
    if(clothDrag||event.button!==0)return;
    curtain.setPointerCapture(event.pointerId);
    clothDrag={id:event.pointerId,side,x:event.clientX,initial:read(),moved:false};
  });
  curtain.addEventListener("pointermove",event=>{
    if(!clothDrag||clothDrag.side!==side||clothDrag.id!==event.pointerId)return;
    const delta=event.clientX-clothDrag.x;
    if(!clothDrag.moved&&Math.abs(delta)>5)clothDrag.moved=true;
    if(clothDrag.moved)setCloth(side,clothDrag.initial+direction*delta/(width*.431));
  });
  for(const type of ["pointerup","pointercancel","lostpointercapture"]){
    curtain.addEventListener(type,event=>{
      if(!clothDrag||clothDrag.side!==side||clothDrag.id!==event.pointerId)return;
      const {moved}=clothDrag;
      clothDrag=null;
      if(type==="pointerup"&&!moved)setCloth(side,read()>.5?0:1);
    });
  }
  curtain.addEventListener("keydown",event=>{
    const steps={ArrowLeft:-direction*.08,ArrowRight:direction*.08,ArrowUp:.08,ArrowDown:-.08};
    if(event.key==="Home"||event.key==="End"){
      event.preventDefault();
      setCloth(side,event.key==="Home"?0:1);
    }else if(Object.hasOwn(steps,event.key)){
      event.preventDefault();
      setCloth(side,read()+steps[event.key]);
    }
  });
}

function point(event){
  const bounds=canvas.getBoundingClientRect();
  return {x:event.clientX-bounds.left,y:event.clientY-bounds.top};
}
function edge(){return height*(1-open*.545);}
function liftOffset(){return height*.545*open;}
function wipeBetween(a,b,r){
  const dx=b.x-a.x,dy=b.y-a.y, steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4.8));
  for(let i=0;i<=steps;i++){
    const y=a.y+dy*i/steps;
    if(y>=0&&y<edge()-2)glass.wipe(a.x+dx*i/steps,y+liftOffset(),r);
  }
}

canvas.addEventListener("pointerdown",event=>{
  if(stroke || event.button!==0)return;
  const p=point(event);
  if(p.y>edge()-1)return;
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  stroke={id:event.pointerId,start:p,last:p,moved:false};
  cursor=null;
  $("notice").hidden=true;
});
canvas.addEventListener("pointermove",event=>{
  if(!stroke||stroke.id!==event.pointerId)return;
  const p=point(event);
  if(!stroke.moved&&Math.hypot(p.x-stroke.start.x,p.y-stroke.start.y)<2.1)return;
  stroke.moved=true;
  const r=11.2+Math.min(4.8,Math.max(0,event.pressure)*5);
  wipeBetween(stroke.last,p,r);
  stroke.last=p;
});
for(const type of ["pointerup","pointercancel","lostpointercapture"]){
  canvas.addEventListener(type,event=>{
    if(!stroke||stroke.id!==event.pointerId)return;
    const previous=stroke;
    stroke=null;
    if(type!=="pointerup"||previous.moved)return;
    const {x,y}=point(event);
    if(y>=edge())return;
    if(glass.rain.poke(x,y+liftOffset()))$("status").textContent="빗방울이 유리를 타고 흘러요.";
    else glass.wipe(x,y+liftOffset(),12.3);
  });
}

const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
canvas.addEventListener("keydown",event=>{
  const move=arrows[event.key];
  if(!move&&event.code!=="Space")return;
  event.preventDefault();
  cursor ||= {x:width*.5,y:Math.min(height*.45,edge()-10)};
  if(move){
    const next={x:clamp(cursor.x+move[0]*14,10,width-10),y:clamp(cursor.y+move[1]*14,10,edge()-12)};
    if(keyDrawing)wipeBetween(cursor,next,12);
    cursor=next;
  }else{
    keyDrawing=true;
    wipeBetween(cursor,cursor,12);
    $("notice").hidden=true;
  }
});
canvas.addEventListener("keyup",event=>{if(event.code==="Space")keyDrawing=false;});
canvas.addEventListener("blur",()=>{cursor=null;keyDrawing=false;});

function resize(){
  width=aperture.clientWidth;
  height=aperture.clientHeight;
  density=Math.min(devicePixelRatio||1,1.75);
  glass.resize(width,height,density,setting);
  steam.width=Math.round(room.clientWidth*density);
  steam.height=Math.round(room.clientHeight*density);
}

function step(now){
  requestAnimationFrame(step);
  if(now-lastTick<26)return;
  const dt=Math.min(.09,(now-(lastTick||now))/1000);
  lastTick=now;
  nowTime+=dt;
  if(!draggingWindow){
    open=touchMotion.matches?openGoal:decay(open,openGoal,dt,8.5);
    if(Math.abs(openGoal-open)<.002)open=openGoal;
  }
  aperture.style.setProperty("--sash",`${(1-open*.545)*100}%`);
  clock.day=decay(clock.day,Number(moment.id==="day"),dt,3.22);
  clock.night=decay(clock.night,Number(moment.id==="night"),dt,3.22);
  roomDim=decay(roomDim,lit?.055*clock.night:.34+clock.night*.15,dt,5.5);
  room.style.setProperty("--shade",String(roomDim));
  if(world.blend<1)world.blend=Math.min(1,world.blend+dt*2.34);
  if(world.blend===1)world.old=null;
  if(nowTime>=lightningAt){
    if(!touchMotion.matches)flash=.215;
    audio.thunder();
    lightningAt=nowTime+18+Math.random()*23;
  }
  flash*=Math.exp(-dt*5.4);
  audio.mix(setting,open,nowTime);
  glass.step(dt,setting,touchMotion.matches);
  const visual=touchMotion.matches?0:nowTime;
  glass.paint(world,visual,setting,clock,flash,open,lit,cursor);
  const ctx=steam.getContext("2d");
  const w=room.clientWidth,h=room.clientHeight;
  ctx.setTransform(density,0,0,density,0,0);
  ctx.clearRect(0,0,w,h);
  mugSteam(ctx,w*.199,h*.839,w*.122,visual,lit);
}

window.addEventListener("blur",()=>{keyDrawing=false;});
document.addEventListener("visibilitychange",()=>{lastTick=0;});
new ResizeObserver(resize).observe(room);
resize();
syncWindow();
changeScene(world.scene);
noticeTimer=setTimeout(()=>{$("notice").hidden=true;},4900);
requestAnimationFrame(step);
