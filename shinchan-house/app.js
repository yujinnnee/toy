const el = id => document.getElementById(id);
const stage=el("stage");
const scene=el("scene");
const threshold=el("threshold");
const activity=el("activity");
const content=el("activity-content");
const book=el("book");
const dog=el("yard-dog");
const audio=journeyAudio(document.querySelector(".sound"),null);
const storage=journeyStore("toy.shinchan-house.exploration",{});
const layoutVersion=2;
const prior=storage.read();
const seen=new Set(Array.isArray(prior.seen)?prior.seen.filter(id=>Object.hasOwn(houseFinds,id)):[]);
const visited=new Set((Array.isArray(prior.visited)?prior.visited:[])
  .map(id=>prior.layout!==layoutVersion&&id==="yard"?"front":id)
  .filter(id=>Object.hasOwn(houseRooms,id)));
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const images=Object.fromEntries(Object.keys(houseRooms).map(id=>{
  const image=new Image();
  image.src=`assets/${id}.webp`;
  return [id,image];
}));
const blocked=()=>activity.open||book.open||transitioning;
let room="front";
let transitioning=false;
let active=null;
let opener=null;
let effect=null;

const walking=moveAroundHouse({
  stage,player:el("player"),target:el("foot-target"),
  blocked,
  onNearby(spot) {
    active=spot;
    el("interact").disabled=!spot;
    el("interact").textContent=spot ? (spot.door?spot.label:`${spot.label} 살펴보기`) : "둘러보기";
    el("status").textContent=spot ? (spot.door?"입구에 도착했어요.":`${spot.label} 앞에 도착했어요.`) : "방향키나 바닥 터치로 걸어요.";
  },
  onArrive(spot) {
    if(spot.door)changeRoom(spot.door);
    else openActivity(spot);
  }
});
walking.setFootstep(()=>audio.play("step"));

function save() { storage.write({layout:layoutVersion,seen:[...seen],visited:[...visited]}); }
function discover(id) {
  if(seen.has(id))return;
  seen.add(id);
  save();
  audio.play("ready");
}
function renderRoom(id,previous) {
  room=id;
  const current=houseRooms[id];
  stage.dataset.room=id;
  stage.style.setProperty("--room-tone",current.tint);
  el("room").textContent=current.ko;
  scene.src=images[id].src;
  dog.hidden=id!=="yard";
  el("spots").replaceChildren(...current.spots.map(spot=>{
    const button=document.createElement("button");
    button.type="button";
    button.className=spot.door?"pin door":"pin prop";
    button.dataset.spot=spot.door||spot.id;
    button.style.setProperty("--x",spot.pin[0]+"%");
    button.style.setProperty("--y",spot.pin[1]+"%");
    button.innerHTML=`<span>${spot.label}</span>`;
    if(spot.id==="snack"){
      const box=document.createElement("canvas");
      box.className="room-snack";
      box.width=280;
      box.height=380;
      box.setAttribute("aria-hidden","true");
      paintHouseChocobi(box);
      button.append(box);
    }
    button.onclick=()=>walking.walkTo(spot);
    return button;
  }));
  const origin=previous && current.spots.find(spot=>spot.door===previous)?.foot;
  const spawnX=origin?Math.max(10,Math.min(91,origin[0]+(origin[0]>53?-8:8))):49;
  const spawnY=origin?Math.min(94,origin[1]+3):91;
  walking.place(current.spots,spawnX,spawnY,previous?"up":"down",current.floor);
  visited.add(id);
  save();
}
async function changeRoom(next) {
  if(transitioning || !houseRooms[room].neighbors.includes(next))return;
  transitioning=true;
  walking.stop();
  audio.play("paper");
  const previous=room;
  try {
    await images[next].decode();
    const opening=previous==="front" && next==="entry" && !motion.matches;
    if(opening){
      await threshold.decode();
      threshold.hidden=false;
      await threshold.animate([{opacity:0},{opacity:1,offset:.35},{opacity:1}],{duration:510}).finished;
    }
    renderRoom(next,previous);
    if(opening){
      await threshold.animate([{opacity:1},{opacity:0}],{duration:175,easing:"ease-out"}).finished;
    }else if(!motion.matches)scene.animate([{opacity:.4},{opacity:1}],{duration:250,easing:"ease-out"});
  } catch {
    el("status").textContent="방을 불러오지 못했어요. 잠시 후 다시 열어 주세요.";
  } finally {
    threshold.hidden=true;
    transitioning=false;
  }
}
el("interact").onclick=()=>{if(active)walking.walkTo(active);};

function showBook() {
  walking.stop();
  el("room-map").replaceChildren(...Object.entries(houseRooms).map(([id,data])=>{
    const item=document.createElement("li");
    item.style.setProperty("--swatch",data.tint);
    item.dataset.room=id;
    item.dataset.current=String(id===room);
    item.innerHTML=`<span lang="ja">${data.jp}</span><b>${data.ko}</b><small>${id===room?"지금 여기":visited.has(id)?"둘러봤어요":"아직 방문 전"}</small>`;
    return item;
  }));
  el("found").textContent=`${seen.size} / ${Object.keys(houseFinds).length}`;
  el("findings").replaceChildren(...Object.entries(houseFinds).map(([id,name])=>{
    const item=document.createElement("li");
    item.className=seen.has(id)?"known":"blank";
    item.textContent=seen.has(id)?name:"아직 발견하지 못했어요";
    return item;
  }));
  book.showModal();
}
el("map").onclick=showBook;

function updateActivity(text) {el("activity-status").textContent=text;}
function runWhileOpen(draw) {
  const signal=effect.signal;
  let last=-Infinity;
  function frame(time){
    if(signal.aborted)return;
    if(time-last>55){last=time;draw(time);}
    if(!motion.matches)requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function openActivity(spot) {
  walking.stop();
  opener=document.activeElement;
  effect=new AbortController();
  el("activity-title").textContent=spot.label;
  content.replaceChildren();
  audio.play("click");
  activity.showModal();
  const handlers={dog:dogPlay,shoes:shoesView,phone:phoneView,tv:television,snack:snackBox,curry:curryPot,fridge:fridgeNote,toys:toyBasket,futon:futonCloset,car:carView};
  handlers[spot.id]();
}
activity.addEventListener("close",()=>{
  effect?.abort();
  content.replaceChildren();
  opener?.focus({preventScroll:true});
  opener=null;
});
function panel(art,description,label) {
  content.innerHTML=`${art}<p id="activity-status" class="activity-status" role="status">${description}</p><button class="primary" id="act" type="button">${label}</button>`;
  return el("act");
}

function dogPlay() {
  let running=false;
  let tossed=false;
  const button=panel('<div class="dog-play"><canvas id="dog-game" width="240" height="200" aria-hidden="true"></canvas><i class="toy-ball"></i></div>',"흰둥이가 공을 바라보고 있어요.","공 던지기");
  const canvas=el("dog-game");
  const lawn=content.querySelector(".dog-play");
  runWhileOpen(time=>paintHouseDog(canvas,time/170,running));
  button.onclick=()=>{
    if(running)return;
    running=true;
    button.disabled=true;
    lawn.classList.add("fetching");
    if(motion.matches)paintHouseDog(canvas,1.7,true);
    audio.play("step");
    updateActivity("공이 굴러가자 흰둥이가 쪼르르 달려가요.");
    const signal=effect.signal;
    window.setTimeout(()=>{
      if(signal.aborted)return;
      running=false;
      lawn.classList.remove("fetching");
      if(motion.matches)paintHouseDog(canvas,0);
      button.disabled=false;
      button.textContent="다시 공 던지기";
      updateActivity("흰둥이가 공을 물고 돌아왔어요!");
      if(!tossed){tossed=true;discover("dog");}
    },motion.matches?240:1050);
  };
}
function shoesView() {
  const button=panel('<div class="shoe-art" aria-hidden="true"><i></i><i></i><i></i><i></i></div>',"현관에 신발이 나란히 놓여 있어요.","작은 신발 맞춰 놓기");
  button.onclick=()=>{
    content.querySelector(".shoe-art").classList.add("tidy");
    button.disabled=true;
    audio.play("paper");
    discover("shoes");
    updateActivity("작은 노란 신발도 가지런히 정리했어요.");
  };
}
function phoneView() {
  const button=panel('<div class="phone-art" aria-hidden="true"><i></i><b></b><span></span></div>',"전화기 옆에 접힌 메모가 있어요.","메모 펼치기");
  button.onclick=()=>{
    content.querySelector(".phone-art").classList.add("opened");
    button.disabled=true;
    audio.play("paper");
    discover("phone");
    updateActivity("‘저녁엔 카레. 먹기 전에 손 씻기!’ 냉장고에도 같은 쪽지가 붙어 있어요.");
  };
}
function television() {
  const channels=["오늘의 날씨","우주 영웅 만화","저녁 요리 교실"];
  const button=panel('<div class="television"><canvas id="tv-screen" width="420" height="228" aria-hidden="true"></canvas><i></i><b></b></div>',`채널 1 · ${channels[0]}`,"채널 돌리기");
  const screen=el("tv-screen");
  let channel=0;
  runWhileOpen(time=>paintHouseTV(screen,channel,time));
  button.onclick=()=>{
    channel=(channel+1)%channels.length;
    audio.play("photo");
    paintHouseTV(screen,channel,performance.now());
    updateActivity(`채널 ${channel+1} · ${channels[channel]}`);
    discover("tv");
  };
}
function snackBox() {
  let bites=0;
  const button=panel('<div class="snack-box"><canvas id="chocobi-package" width="420" height="570" role="img" aria-label="연두색 육각 초코비 상자"></canvas><span class="bag-stars" aria-hidden="true"><i></i><i></i><i></i></span></div>',"상자 옆에 별 모양 과자 세 개가 있어요.","별 과자 한입");
  paintHouseChocobi(el("chocobi-package"));
  const stars=content.querySelectorAll(".bag-stars i");
  button.onclick=()=>{
    stars[bites].classList.add("gone");
    bites++;
    audio.play("bite");
    if(bites===stars.length){
      button.disabled=true;
      discover("snack");
      updateActivity("별 과자를 먹고 작은 상자만 남았어요.");
    }else updateActivity(`별 과자 ${stars.length-bites}개가 남았어요.`);
  };
}
function curryPot() {
  let level=0,grip,lastSound=0;
  const button=panel('<div id="pot" class="pot"><canvas id="curry-art" width="460" height="306" aria-hidden="true"></canvas></div><progress id="curry-meter" max="100" value="0" aria-label="카레 젓기 진행"></progress>',"주걱을 끌거나 버튼을 눌러 카레를 저어요.","주걱 젓기");
  const pot=el("pot"),canvas=el("curry-art");
  runWhileOpen(time=>paintHouseCurry(canvas,level,time));
  function stir(amount){
    if(level>=100)return;
    level=Math.min(100,level+amount);
    el("curry-meter").value=level;
    const now=performance.now();
    if(now-lastSound>240){audio.play("sauce");lastSound=now;}
    if(motion.matches)paintHouseCurry(canvas,level,now);
    if(level===100){
      button.disabled=true;
      grip=null;
      discover("curry");
      updateActivity("카레가 골고루 섞였어요. 밥이랑 먹을 준비 끝!");
    }
  }
  button.onclick=()=>stir(25);
  pot.addEventListener("pointerdown",event=>{
    if(grip||event.button!==0||level>=100)return;
    grip={id:event.pointerId,x:event.clientX};
    pot.setPointerCapture(event.pointerId);
  });
  pot.addEventListener("pointermove",event=>{
    if(grip?.id!==event.pointerId)return;
    const amount=Math.min(32,Math.abs(event.clientX-grip.x))*.35;
    grip.x=event.clientX;
    stir(amount);
  });
  for(const type of ["pointerup","pointercancel","lostpointercapture"]){
    pot.addEventListener(type,event=>{if(grip?.id===event.pointerId)grip=null;});
  }
}
function fridgeNote() {
  const button=panel('<div class="fridge-note"><span></span><i></i><b hidden>저녁은<br>다 같이 카레!</b></div>',"냉장고 자석 밑에 쪽지가 접혀 있어요.","쪽지 읽기");
  button.onclick=()=>{
    content.querySelector(".fridge-note b").hidden=false;
    button.disabled=true;
    discover("fridge");
    audio.play("paper");
    updateActivity("카레 먹을 시간이 되면 거실 식탁에 모이기로 했어요.");
  };
}
function toyBasket() {
  content.innerHTML='<div class="toy-row"></div><div class="basket" aria-hidden="true"></div><p id="activity-status" class="activity-status" role="status">바닥에 놓인 장난감을 눌러 바구니에 담아요.</p>';
  const row=content.querySelector(".toy-row");
  const basket=content.querySelector(".basket");
  let packed=0;
  for(const [i,name] of ["자동차","블록","로봇"].entries()){
    const button=document.createElement("button");
    button.type="button";
    button.textContent=name;
    const canvas=document.createElement("canvas");
    canvas.width=180;canvas.height=130;
    canvas.setAttribute("aria-hidden","true");
    paintHouseToy(canvas,i);
    button.prepend(canvas);
    row.append(button);
    button.onclick=()=>{
      button.disabled=true;
      button.classList.add("packed");
      packed++;
      const mini=document.createElement("canvas");
      mini.width=90;mini.height=65;
      paintHouseToy(mini,i);
      basket.append(mini);
      audio.play("paper");
      if(packed===3){
        discover("toys");
        updateActivity("장난감 세 개를 모두 정리했어요.");
      }else updateActivity(`장난감 ${3-packed}개가 바닥에 남았어요.`);
    };
  }
}
function futonCloset() {
  const button=panel('<div class="futon"><i></i><b></b><span></span></div>',"이불이 폭신하게 접혀 있어요.","이불 펴기");
  button.onclick=()=>{
    const open=content.querySelector(".futon").classList.toggle("spread");
    button.textContent=open?"이불 접기":"이불 펴기";
    audio.play("paper");
    if(open)discover("futon");
    updateActivity(open?"다다미에 이불을 펴니 낮잠 자고 싶어져요.":"이불을 다시 포개 놓았어요.");
  };
}
function carView() {
  const button=panel('<div class="car-view" aria-hidden="true"><span></span></div>',"대문 옆에 짱구 아빠의 초록색 차가 서 있어요.","차 불빛 켜 보기");
  const preview=content.querySelector(".car-view");
  button.onclick=()=>{
    const lit=preview.classList.toggle("lit");
    button.textContent=lit?"차 불빛 끄기":"차 불빛 켜 보기";
    audio.play("shop");
    if(lit)discover("car");
    updateActivity(lit?"앞등이 반짝! 차는 대문 옆에 그대로 있어요.":"불빛을 끄니 차가 다시 조용해졌어요.");
  };
}
let dogPaint=-Infinity;
function yardFrame(time) {
  if(!dog.hidden&&time-dogPaint>90){
    paintHouseDog(dog,motion.matches?0:time/195);
    dogPaint=time;
  }
  requestAnimationFrame(yardFrame);
}
requestAnimationFrame(yardFrame);
renderRoom("front");
