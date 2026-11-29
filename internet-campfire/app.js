const $=id=>document.getElementById(id);
const stage=$("stage"),picture=$("picture"),ctx=picture.getContext("2d"),scene=$("scene");
const placesDialog=$("places"),mixer=$("mixer");
const camp=newCamp(),particles=makeParticles(),motion=matchMedia("(prefers-reduced-motion: reduce)");
const storage=journeyStore("toy.internet-campfire.volumes",{});
const saved=storage.read();
const levels=Object.fromEntries(channels.map(([id,,normal])=>[id,Number.isFinite(saved?.[id])?limit(saved[id]):normal]));
const audio=campAudio(levels,locations[0]),backgrounds=new Map();
const toolRows=[
  ["match","성냥","성냥 켜기"],
  ["wood","장작","장작 추가하기"],
  ["fan","부채","모닥불 부채질하기"],
  ["water","물","물 뿌리기"],
  ["snack","마시멜로","마시멜로 꼬치 준비하기"],
  ["kettle","주전자","주전자에 물 끓이기"],
  ["lantern","랜턴","캠핑 랜턴"]
];
const controls=new Map();
let where=locations[0],view=campLayout(1,1),density=1;
let t=0,nextStar=14,star=null,drag=null;
let lastTime=0,lastPaint=0,toastTimer,sceneVersion=0;

for(const icon of document.querySelectorAll("[data-icon]"))toolIcon(icon,icon.dataset.icon);
for(const [id,label,description] of toolRows){
  const button=document.createElement("button"),icon=document.createElement("canvas"),text=document.createElement("span");
  button.type="button";
  button.className="tool";
  button.dataset.tool=id;
  button.setAttribute("aria-label",description);
  icon.width=64;
  icon.height=64;
  icon.setAttribute("aria-hidden","true");
  toolIcon(icon,id);
  text.textContent=label;
  button.append(icon,text);
  button.onclick=event=>{
    if(event.detail>0&&(id==="match"||id==="wood"))return;
    use(id);
  };
  controls.set(id,button);
  $("tools").append(button);
}

const placeButtons=locations.map(place=>{
  const button=document.createElement("button"),img=document.createElement("img"),name=document.createElement("span");
  button.type="button";
  button.className="place";
  button.dataset.location=place.id;
  button.setAttribute("aria-current",String(place===where));
  img.alt="";
  img.loading="lazy";
  img.decoding="async";
  img.src=`assets/${place.id}.webp`;
  name.textContent=place.name;
  button.append(img,name);
  button.onclick=()=>{placesDialog.close();changePlace(place);};
  $("places-list").append(button);
  return {place,button};
});

for(const [id,name] of channels){
  const row=document.createElement("div"),label=document.createElement("label"),input=document.createElement("input"),amount=document.createElement("output");
  row.className="level";
  input.id=`volume-${id}`;
  input.type="range";
  input.min="0";
  input.max="100";
  input.value=Math.round(levels[id]*100);
  label.htmlFor=input.id;
  label.textContent=name;
  amount.value=input.value;
  amount.setAttribute("aria-hidden","true");
  input.oninput=()=>{
    amount.value=input.value;
    audio.set(id,Number(input.value)/100);
    storage.write(levels);
  };
  row.append(label,input,amount);
  $("levels").append(row);
}

function notice(text){
  const toast=$("toast");
  toast.textContent=text;
  $("status").textContent=text;
  toast.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{toast.hidden=true;},3100);
}

function getBackground(place){
  if(backgrounds.has(place))return backgrounds.get(place);
  const image=new Image();
  image.decoding="async";
  image.src=`assets/${place.id}.webp`;
  const promise=image.decode().then(()=>image).catch(error=>{
    backgrounds.delete(place);
    throw error;
  });
  backgrounds.set(place,promise);
  return promise;
}

async function changePlace(place){
  const token=++sceneVersion;
  if(place===where)return;
  try{
    const image=await getBackground(place);
    if(token!==sceneVersion)return;
    where=place;
    scene.src=image.src;
    stage.dataset.location=place.id;
    stage.setAttribute("aria-label",place.name);
    const picker=$("location");
    picker.lastElementChild.textContent=place.name;
    picker.setAttribute("aria-label",`배경 선택, 현재 ${place.name}`);
    placeButtons.forEach(({place,button})=>button.setAttribute("aria-current",String(place===where)));
    if(!motion.matches)scene.animate([{opacity:.64},{opacity:1}],{duration:460,easing:"ease-out"});
    star=null;
    nextStar=t+10+Math.random()*14;
    audio.place(where);
  }catch{
    if(token===sceneVersion)notice("야영지 그림을 다시 눌러 불러와 주세요.");
  }
}

function lightFire(){
  const result=kindle(camp);
  if(result==="lit"){
    audio.play("kindle");
    notice("장작에 불이 옮겨붙었어요.");
  }else if(result==="wood"){
    notice("장작을 먼저 넣어 주세요.");
  }else if(result==="wet"){
    notice("장작이 조금 마르면 불을 붙일 수 있어요.");
  }else if(result==="match"){
    notice("성냥을 먼저 켜 주세요.");
  }
  reflect();
}

function setMatch(){
  if(camp.lit){
    notice("모닥불이 타고 있어요.");
    return false;
  }
  strike(camp);
  audio.play("match");
  notice("타는 성냥을 장작에 가져가요.");
  return true;
}

function supply(){
  if(addWood(camp)){
    audio.play("wood");
    notice("장작을 넣었어요.");
  }else notice("장작이 충분해요.");
}

function toastMarsh(){
  const result=marshmallow(camp);
  if(result==="skewered"){
    audio.play("skewer");
    notice(camp.lit?"꼬치에 꽂아 모닥불 가까이에 뒀어요.":"꼬치를 준비했어요. 불을 지피면 구워져요.");
  }else if(result==="eaten"){
    audio.play("bite");
    notice("노릇한 마시멜로를 한 입 먹었어요.");
  }else if(!camp.marsh.eaten){
    notice(camp.lit?"조금 더 구워요.":"불을 지피면 마시멜로가 구워져요.");
  }
}

function waterPot(){
  const result=useKettle(camp);
  if(result==="filled"){
    audio.play("pot");
    notice(camp.lit?"주전자에 물을 올렸어요.":"주전자에 물을 담았어요. 불을 지피면 끓기 시작해요.");
  }else if(result==="pour"){
    audio.play("pour");
    notice("머그컵에 따르고 있어요.");
  }else if(result==="heat"){
    notice(camp.lit?"물이 끓기를 기다려요.":"모닥불에 불을 지펴 주세요.");
  }
}

function tipMug(){
  if(drink(camp)){
    audio.play("sip");
    notice(camp.mug?"따뜻한 음료를 한 모금 마셨어요.":"컵을 다 비웠어요.");
  }else if(camp.kettle==="boiling"){
    waterPot();
  }else if(!camp.mug && camp.kettle!=="pour"){
    notice("주전자에서 물을 끓여 머그컵에 따라요.");
  }
  reflect();
}

function use(id){
  switch(id){
    case "match":setMatch();break;
    case "wood":supply();break;
    case "fan":
      fanFire(camp);
      audio.play("fan");
      notice(camp.lit?"공기가 들어가 불꽃이 커져요.":"장작에 먼저 불을 붙여요.");
      break;
    case "water": {
      const warm=quench(camp);
      if(!motion.matches)particles.water();
      audio.play("water");
      notice(warm?"모닥불을 껐어요.":"장작이 물에 젖었어요.");
      break;
    }
    case "snack":toastMarsh();break;
    case "kettle":waterPot();break;
    case "lantern":
      camp.lantern=!camp.lantern;
      audio.play("lantern");
      break;
  }
  reflect();
}

function setLabel(button,text){
  if(button.getAttribute("aria-label")!==text)button.setAttribute("aria-label",text);
}

function reflect(){
  const ready=!camp.lit&&camp.matchAge<9.2;
  const ignite=$("fire");
  ignite.disabled=!ready;
  ignite.classList.toggle("ready",ready);
  controls.get("match").classList.toggle("on",ready);
  $("auto").setAttribute("aria-pressed",String(camp.auto));
  for(const lamp of [$("lamp"),controls.get("lantern")]){
    lamp.setAttribute("aria-pressed",String(camp.lantern));
    setLabel(lamp,camp.lantern?"캠핑 랜턴 끄기":"캠핑 랜턴 켜기");
  }
  const snack=$("snack"),done=!!camp.marsh&&camp.marsh.toast>=.8;
  snack.hidden=!camp.marsh;
  controls.get("snack").classList.toggle("on",!!camp.marsh);
  setLabel(snack,done?"구운 마시멜로 먹기":"마시멜로 꼬치");
  setLabel(controls.get("snack"),done?"구운 마시멜로 먹기":camp.marsh?"굽고 있는 마시멜로":"마시멜로 꼬치 준비하기");
  const pot=$("pot");
  pot.hidden=camp.kettle==="off";
  controls.get("kettle").classList.toggle("on",camp.kettle==="heat"||camp.kettle==="boiling"||camp.kettle==="pour");
  const label=camp.kettle==="boiling"?"끓인 물을 머그컵에 따르기":camp.kettle==="heat"?"주전자 물 끓이는 중":"주전자에 물 끓이기";
  setLabel(pot,label);
  setLabel(controls.get("kettle"),label);
  setLabel($("mug"),camp.mug?`따뜻한 음료 마시기, ${camp.mug}모금 남음`:"빈 머그컵");
  setLabel(picture,camp.lit?"불씨가 날리는 모닥불과 캠핑 도구":"돌로 둘러싼 장작과 캠핑 도구");
}

function appearStar(){
  star={x:.19+Math.random()*.145,y:.117+Math.random()*.115,at:t};
  nextStar=t+26+Math.random()*25;
}

$("fire").onclick=lightFire;
$("mug").onclick=tipMug;
$("snack").onclick=()=>use("snack");
$("pot").onclick=()=>use("kettle");
$("lamp").onclick=()=>use("lantern");
$("sky").onclick=()=>{
  if(!star || t-star.at>1.68){
    appearStar();
  }
  notice("밤하늘에 별똥별이 스쳐 갔어요.");
};
$("location").onclick=()=>placesDialog.showModal();
$("sound").onclick=()=>mixer.showModal();
$("audio-toggle").onclick=async()=>{
  const on=await audio.toggle();
  $("audio-toggle").setAttribute("aria-pressed",String(on));
  $("audio-toggle").textContent=on?"소리 끄기":"소리 켜기";
  $("sound").classList.toggle("on",on);
  setLabel($("sound"),on?"소리 설정, 소리 켜짐":"소리 설정, 소리 꺼짐");
  toolIcon($("sound").firstElementChild,on?"sound":"mute");
};
$("auto").onclick=()=>{
  camp.auto=!camp.auto;
  notice(camp.auto?(camp.lit?"장작이 줄어들면 자동으로 보충해요.":"불을 지피면 장작을 자동으로 넣어요."):"불멍 모드를 종료했어요.");
  reflect();
};

function stagePoint(event){
  const rect=stage.getBoundingClientRect();
  return {x:event.clientX-rect.left,y:event.clientY-rect.top};
}

for(const kind of ["match","wood"]){
  const button=controls.get(kind);
  button.addEventListener("pointerdown",event=>{
    if(drag || event.button!==0)return;
    const point=stagePoint(event);
    drag={kind,id:event.pointerId,...point,origin:point,active:false};
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener("pointermove",event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const point=stagePoint(event);
    if(!drag.active&&Math.hypot(point.x-drag.origin.x,point.y-drag.origin.y)>8){
      drag.active=true;
      if(kind==="match"&&!camp.lit&&camp.matchAge>=9.2)setMatch();
    }
    drag.x=point.x;
    drag.y=point.y;
  });
  for(const type of ["pointerup","pointercancel","lostpointercapture"]){
    button.addEventListener(type,event=>{
      if(!drag||drag.id!==event.pointerId)return;
      const {active}=drag;
      drag=null;
      if(type!=="pointerup")return;
      if(!active){
        use(kind);
        return;
      }
      const point=stagePoint(event);
      const near=Math.abs(point.x-view.x)<119*view.u&&Math.abs(point.y-view.y)<94*view.u;
      if(near){
        if(kind==="match")lightFire();
        else supply();
      }
    });
  }
}

function target(id,x,y,w,h){
  const button=$(id);
  for(const [key,value] of Object.entries({x,y,w,h}))button.style.setProperty(`--${key}`,`${value}px`);
}

function resize(){
  const width=stage.clientWidth,height=stage.clientHeight;
  if(!width||!height)return;
  density=Math.min(devicePixelRatio||1,1.75);
  picture.width=Math.round(width*density);
  picture.height=Math.round(height*density);
  view=campLayout(width,height);
  const {x,y,u,lantern,mug,kettle,marsh}=view;
  target("fire",x,y-12*u,184*u,88*u);
  target("lamp",lantern[0],lantern[1]-19*u,59*u,73*u);
  target("mug",mug[0]+4*u,mug[1],64*u,52*u);
  target("pot",kettle[0]+3*u,kettle[1]-18*u,82*u,67*u);
  target("snack",marsh[0]+5*u,marsh[1],58*u,52*u);
}

function frame(now){
  requestAnimationFrame(frame);
  if(now-lastPaint<25)return;
  lastPaint=now;
  const dt=Math.min(.095,(now-(lastTime||now))/1000);
  lastTime=now;
  t+=dt;
  for(const event of advanceCamp(camp,dt)){
    if(event==="autoWood")audio.play("wood");
    else if(event==="toasted")notice("노릇하게 구워졌어요. 꼬치를 눌러 먹어요.");
    else if(event==="boiled"){
      audio.play("boil");
      notice("물이 끓었어요. 주전자를 눌러 따를 수 있어요.");
    }else if(event==="poured"){
      notice("따뜻한 음료가 담겼어요. 머그컵을 눌러 마셔요.");
    }else if(event==="spent")notice("장작이 다 타고 잔불이 남았어요.");
  }
  if(!motion.matches){
    if(t>=nextStar)appearStar();
    particles.advance(camp,dt);
  }
  audio.rumble(camp.heat,t);
  reflect();
  const visual=motion.matches?0:t;
  const visualStar=motion.matches?(star&&t-star.at<2?{...star,at:-.63}:null):star;
  ctx.setTransform(density,0,0,density,0,0);
  ctx.clearRect(0,0,view.width,view.height);
  paintCamp(ctx,view,where,camp,motion.matches?null:particles,visual,visualStar,drag?.active?drag:null);
}

window.addEventListener("blur",()=>{drag=null;});
document.addEventListener("visibilitychange",()=>{lastTime=0;});
new ResizeObserver(resize).observe(stage);
resize();
reflect();
requestAnimationFrame(frame);
