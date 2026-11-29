const byId = id => document.getElementById(id);
const view = byId("view");
const street = byId("street");
const postcardArt = new Image();
postcardArt.src = window.dotonboriPostcardArt;
const dialog = byId("visit");
const activity = byId("activity");
const audio = journeyAudio(document.querySelector(".sound"), "street");
const save = journeyStore("toy.dotonbori.journal", {});
const prior = save.read();
const journal = {
  visited: Array.isArray(prior.visited) ? prior.visited : [],
  souvenirs: Array.isArray(prior.souvenirs) ? prior.souvenirs : [],
  basket: Array.isArray(prior.basket) ? prior.basket : [],
  postcards: Number.isInteger(prior.postcards) ? prior.postcards : 0,
  contacts: Array.isArray(prior.contacts) ? prior.contacts : [],
  riverStamps: Array.isArray(prior.riverStamps) ? prior.riverStamps : [],
  cruises: Number.isSafeInteger(prior.cruises) && prior.cruises > 0 ? prior.cruises : 0
};
const pier = { id:"pier", jp:"太左衛門橋船着場", ko:"다자에몬바시 선착장", x:88.15, w:5.5, h:18, pin:"#ffd992", sound:"boat" };
const landmarks = [
  { id:"bridge", jp:"戎橋", ko:"에비스바시", x:6.3, w:10, pin:"#c3ccff", sound:"boat" },
  { id:"glico", jp:"グリコサイン", ko:"글리코상", x:15.3, y:32.5, w:9.8, h:53, pin:"#7fbbff", sound:"photo" },
  { id:"crab", jp:"かに道楽", ko:"대형 게 간판", x:28.2, y:44, w:10.8, h:37, pin:"#ff845f", sound:"shop" },
  { id:"tako", jp:"たこ焼き", ko:"타코야끼 가게", x:43.1, w:11.6, h:30, pin:"#ff9975", sound:"sauce" },
  { id:"ramen", jp:"ラーメン", ko:"라멘 가게", x:56.2, w:12, h:33, pin:"#ffde90", sound:"ramen" },
  { id:"gacha", jp:"ガチャガチャ", ko:"가챠샵", x:68.4, w:11, h:44, pin:"#fc9bf0", sound:"gacha" },
  { id:"donki", jp:"ドン・キホーテ", ko:"돈키호테", x:81.4, w:13, h:56, pin:"#f7d05e", sound:"shop" },
  pier,
  { id:"mart", jp:"コンビニ", ko:"편의점", x:95.4, y:54, w:7.5, h:22, pin:"#9de7b8", sound:"shop" }
];
const river = { id:"river", jp:"道頓堀川", ko:"도톤보리 강", sound:"boat" };
const mini = (id) => `../gacha-yokocho/assets/miniatures/${id}.webp`;
const souvenirs = [
  { label:"도톤보리 타코야끼 미니어처", img:"food-0" },
  { label:"오사카 포장마차 라멘 미니어처", img:"food-3" },
  { label:"오사카 야시장 붕어빵 키링", img:"food-1" },
  { label:"오사카 킷사텐 메론소다 참", img:"sweets-1" }
];
const products = [
  { label:"오사카 타코야끼 스낵", img:"food-0" },
  { label:"일본 메론소다", img:"sweets-1" },
  { label:"가게 한정 붕어빵 키링", img:"food-1" },
  { label:"푸딩", img:"sweets-0" },
  { label:"편의점 오니기리", img:"food-4" },
  { label:"딸기 쇼트케이크", img:"sweets-2" }
];

let dialogAction = null;
let returnFocus = null;
let walk;
landmarks.forEach(place => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "place";
  button.dataset.id = place.id;
  button.setAttribute("aria-label", place.ko);
  Object.entries({x:place.x+"%",w:place.w+"%",h:(place.h || 30)+"%",pin:place.pin})
    .forEach(([key,val]) => button.style.setProperty("--"+key,val));
  button.innerHTML = `<span lang="ja">${place.jp}</span>`;
  button.addEventListener("click", () => walk.approach(place, button));
  byId("places").append(button);
});

const wheel = document.querySelector(".wheel-motion");
for (let i = 0; i < 12; i++) {
  const light = document.createElement("i");
  light.style.setProperty("--delay", `-${i * 38 / 12}s`);
  wheel.append(light);
}
function visit(place) {
  if (!journal.visited.includes(place.id)) {
    journal.visited.push(place.id);
    save.write(journal);
  }
}
function showDialog(title,pin,opener) {
  walk.stop();
  returnFocus = opener;
  byId("shop-title").textContent = title;
  document.querySelector(".shop").style.setProperty("--accent",pin || "#f59d83");
  activity.innerHTML = "";
  if (!dialog.open) dialog.showModal();
}
dialog.addEventListener("close", () => {
  dialogAction?.abort();
  dialogAction = null;
  returnFocus?.focus({preventScroll:true});
});
dialog.addEventListener("click", event => {
  if(event.target === dialog) dialog.close();
});
function openPlace(place,opener) {
  if (cruise.active) return;
  if (place.role) {
    showContact(place,opener);
    return;
  }
  visit(place);
  audio.play(place.sound);
  showDialog(place.jp, place.pin, opener);
  const handlers = { bridge:bridgeView, glico:photoView, crab:crabView, tako:takoView, ramen:ramenView, gacha:gachaView, donki:donkiView, pier:pierView, mart:()=>marketView([3,4,5]) };
  handlers[place.id]();
}
function status(text) {
  byId("activity-status").textContent = text;
}
function bridgeView() {
  activity.innerHTML = '<div class="viewfinder bridge-view" aria-hidden="true"><img src="assets/vessel.webp" alt=""></div><p class="activity-copy">난간 너머로 노란 유람선이 지나가요. 배는 관람차 옆 선착장에서 탈 수 있어요.</p><div class="bridge-links"><button class="action" id="bridge-photo" type="button">글리코상으로 걷기</button><button class="action" id="bridge-cruise" type="button">선착장으로 걷기</button></div>';
  byId("bridge-photo").onclick = () => goToPlace("glico");
  byId("bridge-cruise").onclick = () => goToPlace("pier");
}
function goToPlace(id) {
  dialog.close();
  walk.approach(landmarks.find(place=>place.id===id), byId("interact"));
}
function pierView() {
  activity.innerHTML = '<button class="dock-window" id="board-cruise" type="button"><img src="assets/vessel.webp" alt=""><span>노란 유람선 타기</span></button><p class="activity-copy">다자에몬바시에서 닛폰바시와 미나토마치 쪽을 돌아 이곳으로 돌아옵니다.</p><a class="dock-source" href="https://www.ipponmatsu.co.jp/cruise/tombori.html" target="_blank" rel="noopener noreferrer">실제 톤보리 리버크루즈 운항 안내</a>';
  byId("board-cruise").onclick = () => {
    dialog.close();
    startRide();
  };
}
function showContact(person,opener) {
  if(!journal.contacts.includes(person.id)){
    journal.contacts.push(person.id);
    save.write(journal);
  }
  audio.play("click");
  showDialog(person.jp, "#ffd19f", opener);
  activity.innerHTML = `<div class="contact-card"><canvas width="112" height="130" aria-hidden="true"></canvas><div><small>${person.ko} · ${person.role}</small><p>${person.words}</p></div></div><button type="button" class="action" id="contact-go">${person.action}</button>`;
  paintDotonboriPerson(activity.querySelector("canvas"),person.style,{pose:person.pose});
  byId("contact-go").onclick=()=>goToPlace(person.destination);
}
function donkiView() {
  marketView([0,1,2]);
  const button=document.createElement("button");
  button.type="button";
  button.className="action pier-link";
  button.textContent="관람차 옆 선착장으로 걷기";
  button.onclick=()=>goToPlace("pier");
  activity.append(button);
}
function crabView() {
  activity.innerHTML = '<div class="viewfinder crab-view" aria-hidden="true"></div><p class="activity-copy">가게 위에서 커다란 게가 다리를 까딱거려요.</p>';
}

const steam = '<div class="steam" aria-hidden="true"><i></i><i></i><i></i></div>';
function takoView() {
  let step = 0;
  let bites = 6;
  activity.innerHTML = `<p id="activity-status" class="activity-copy" role="status">갓 구운 타코야끼 한 접시를 주문하세요.</p>
  <div class="dish-art" id="dish" hidden><canvas id="food-art" width="420" height="327"></canvas><div class="flaky" hidden></div></div>
  <button class="action" id="tako-action" type="button">한 접시 주문 · ¥600</button>`;
  const button = byId("tako-action");
  const canvas = byId("food-art");
  const flakes = activity.querySelector(".flaky");
  flakes.innerHTML = Array.from({length:20},(_,i)=>`<i style="--x:${10+i*17%80}%;--y:${8+i*29%80}%;--r:${i*31%150}deg;--delay:-${i%8/7}s"></i>`).join("");
  button.onclick = () => {
    step++;
    byId("dish").hidden = false;
    if (step < 4) {
      audio.play(step === 1 ? "shop" : "sauce");
      drawJourneyFood(canvas,"takoyaki",bites,step-1);
      button.textContent = ["","소스 바르기","가쓰오부시 올리기","한 입 먹기"][step];
      status(["","노릇노릇하게 익었어요. 소스를 발라 주세요.","가쓰오부시를 가볍게 올려 주세요.","가쓰오부시가 따뜻한 김 위에서 춤을 춰요."][step]);
      flakes.hidden = step < 3;
      return;
    }
    if (bites === 0) { takoView(); return; }
    audio.play("bite");
    bites--;
    drawJourneyFood(canvas,"takoyaki",bites,2);
    flakes.hidden = bites === 0;
    flakes.querySelectorAll("i").forEach((flake,i) => { flake.hidden = i >= bites * 3; });
    status(bites ? `따끈한 타코야끼 · ${bites}알 남았어요.` : "ごちそうさま！ 타코야끼를 다 먹었어요.");
    if (!bites) button.textContent = "한 접시 더 주문하기";
  };
}
const ramenMenu = [
  {key:"ramenSoy",jp:"醤油ラーメン",ko:"쇼유",price:850},
  {key:"ramenMiso",jp:"味噌ラーメン",ko:"미소",price:950},
  {key:"ramenSalt",jp:"塩ラーメン",ko:"시오",price:850}
];
function ramenView() {
  activity.innerHTML = `<p class="activity-copy">자판기에서 식권을 뽑아 주세요.</p>
  <div class="action-grid ticket-box">${ramenMenu.map((menu,i)=>`<button type="button" class="action" data-menu="${i}"><span lang="ja">${menu.jp.slice(0,-4)}</span><b>${menu.ko}</b><small>¥${menu.price}</small></button>`).join("")}</div>`;
  activity.querySelectorAll("[data-menu]").forEach(button=>{button.onclick=()=>serveRamen(ramenMenu[button.dataset.menu]);});
}
function serveRamen(menu) {
  let bites = 3;
  audio.play("ramen");
  activity.innerHTML = `<h3 class="bowl-title" lang="ja">${menu.jp}</h3><div class="dish-art"><canvas id="food-art" width="420" height="327"></canvas>${steam}</div>
  <p id="activity-status" class="activity-copy" role="status">갓 끓인 ${menu.ko} 라멘이에요.</p><button type="button" id="ramen-eat" class="action">한 입 먹기</button>`;
  const canvas=byId("food-art");
  const button=byId("ramen-eat");
  drawJourneyFood(canvas,menu.key,bites);
  button.focus({preventScroll:true});
  button.onclick=()=>{
    if(!bites){ramenView();return;}
    audio.play("bite");
    drawJourneyFood(canvas,menu.key,--bites);
    status(bites?`따뜻한 국물과 면 · ${bites}입 남았어요.`:"ごちそうさま！ 그릇을 비웠어요.");
    if(!bites){
      activity.querySelector(".steam").hidden=true;
      button.textContent="다른 라멘 주문하기";
    }
  };
}

function drawPostcard(canvas, captured) {
  const ctx = canvas.getContext("2d");
  ctx.fillStyle="#f6dfb6";ctx.fillRect(0,0,canvas.width,canvas.height);
  if (postcardArt.naturalWidth) ctx.drawImage(postcardArt,21,19,678,600);
  ctx.fillStyle="#1a2547";ctx.fillRect(21,615,678,16);
  if (captured) {
    ctx.fillStyle="#f6dfb6";ctx.fillRect(0,604,canvas.width,106);
    ctx.fillStyle="#713e52";ctx.font="bold 30px Georgia, serif";ctx.fillText("OSAKA · DŌTONBORI",31,650);
    ctx.fillStyle="#604b63";ctx.font="21px serif";ctx.fillText("戎橋で、はいチーズ！",33,682);
    ctx.strokeStyle="#956871";ctx.lineWidth=2;ctx.strokeRect(621,622,59,55);
    ctx.beginPath();ctx.arc(650,648,17,0,Math.PI*2);ctx.stroke();
    ctx.font="bold 10px sans-serif";ctx.fillText("OSAKA",632,650);
  }

  ctx.save();ctx.translate(491,365);ctx.scale(1.14,1.14);
  function line(color,width,points){
    ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(point=>ctx.lineTo(...point));
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();
  }
  function ellipse(x,y,rx,ry,color){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
  }
  ellipse(4,182,83,12,"#10132766");
  const leftArm=[[-19,32],[-55,2],[-75,-34]],rightArm=[[19,32],[52,0],[78,-34]];
  const leftLeg=[[-15,86],[-29,125],[-17,176]],rightLeg=[[13,85],[38,105],[18,136]];
  for(const arm of [leftArm,rightArm]){line("#402e47",23,arm);line("#e8a982",18,arm);}
  for(const leg of [leftLeg,rightLeg]){line("#372e4b",25,leg);line("#385b7b",20,leg);}
  line("#fae5cc",14,[[-17,176],[-35,178]]);line("#fae5cc",14,[[18,135],[8,145]]);
  ellipse(0,57,31,46,"#51394c");ellipse(0,55,27,43,"#ef8c70");
  ctx.fillStyle="#fff0c7";ctx.fillRect(-15,43,29,18);ctx.fillStyle="#aa5a60";ctx.font="bold 12px sans-serif";ctx.fillText("OSAKA",-13,56);
  ellipse(0,-3,26,29,"#4b3445");ellipse(0,0,23,24,"#f2b596");ellipse(-2,-19,24,12,"#382a43");ellipse(-16,-13,9,13,"#382a43");
  ellipse(-8,1,2.5,3.5,"#493542");ellipse(9,1,2.5,3.5,"#493542");ellipse(-11,7,4,2,"#e28381");ellipse(13,7,4,2,"#e28381");
  ctx.beginPath();ctx.arc(1,7,7,.15,Math.PI-.15);ctx.strokeStyle="#8d4e55";ctx.lineWidth=2;ctx.stroke();
  ellipse(0,-23,33,6,"#49344b");ellipse(0,-24,31,5,"#ffdfab");
  ellipse(0,-32,22,12,"#4e3748");ellipse(0,-33,20,11,"#ffebbb");
  line("#d68289",3.5,[[-19,-29],[0,-25],[18,-29]]);
  ctx.restore();
}
function photoView() {
  activity.innerHTML = '<canvas class="photo-photo" id="postcard" width="720" height="704" aria-label="글리코 포즈를 취한 여행 캐릭터의 엽서"></canvas><p id="activity-status" class="activity-copy" role="status">글리코 러너처럼 두 팔을 활짝. 하나, 둘!</p><button type="button" id="take-photo" class="action">기념사진 찍기</button><button type="button" id="save-photo" class="action" hidden>여행 엽서 저장</button>';
  const canvas=byId("postcard");
  const shutter=byId("take-photo");
  drawPostcard(canvas,false);
  if (!postcardArt.naturalWidth) {
    shutter.disabled = true;
    postcardArt.decode().then(()=>{
      if (!canvas.isConnected) return;
      drawPostcard(canvas,false);
      shutter.disabled = false;
    }).catch(()=>{
      if (canvas.isConnected) status("엽서 그림을 불러올 수 없어요.");
    });
  }
  shutter.onclick=()=>{
    audio.play("photo");
    drawPostcard(canvas,true);
    canvas.classList.add("flash");
    byId("save-photo").hidden=false;
    shutter.hidden=true;
    status("에비스바시의 밤을 여행 엽서로 담았어요.");
    byId("save-photo").focus({preventScroll:true});
  };
  let filed = false;
  byId("save-photo").onclick=()=>{
    const link=document.createElement("a");
    link.download="dotonbori-postcard.png";
    link.href=canvas.toDataURL("image/png");
    link.click();
    if (!filed) {
      journal.postcards++;
      save.write(journal);
      filed = true;
    }
    status("여행 엽서를 저장했어요.");
  };
}
function gachaView() {
  const colors=["#ff709a","#efb666","#75c3be","#9e90e6","#ffe79d","#f388a1","#6ab1d0"];
  activity.innerHTML = `<div class="gacha-prop" id="gacha-machine" aria-hidden="true"><div class="gacha-glass">${colors.map((c,i)=>`<i class="capsule" style="--cap:${c};--x:${i*31%70}%;--y:${28+i*11%47}%;--r:${i*57}deg"></i>`).join("")}</div><i class="gacha-knob"></i></div><p id="activity-status" class="activity-copy" role="status">오사카의 작은 기념품이 들어 있어요.</p><div id="gacha-result"></div><button id="gacha-turn" type="button" class="action">가챠 돌리기 · ¥300</button>`;
  const machine=byId("gacha-machine");
  const button=byId("gacha-turn");
  button.onclick=()=>{
    button.disabled=true;
    machine.classList.add("spin");
    audio.play("gacha");
    dialogAction = new AbortController();
    machine.querySelector(".capsule").addEventListener("animationend",()=>{
      const souvenir=souvenirs[Math.floor(Math.random()*souvenirs.length)];
      if(!journal.souvenirs.includes(souvenir.label)) journal.souvenirs.push(souvenir.label);
      save.write(journal);
      status("캡슐이 나왔어요. 여행 기록에 담았습니다.");
      byId("gacha-result").innerHTML=`<div class="souvenir"><img src="${mini(souvenir.img)}" alt=""><b>${souvenir.label}</b></div>`;
      machine.classList.remove("spin");
      button.disabled=false;
      button.textContent="다시 돌리기 · ¥300";
    },{once:true,signal:dialogAction.signal});
  };
}
function marketView(indices) {
  activity.innerHTML = `<p class="activity-copy" id="activity-status" role="status">쇼핑 바구니 · ${journal.basket.length}개</p><ul class="shelf">${indices.map((index)=>{
    const item=products[index];
    return `<li><button type="button" data-item="${index}" aria-pressed="${journal.basket.includes(item.label)}"><img src="${mini(item.img)}" alt=""><span>${item.label}</span><b>${journal.basket.includes(item.label)?"담음":"담기"}</b></button></li>`;
  }).join("")}</ul>`;
  activity.querySelectorAll("[data-item]").forEach(button=>{
    button.onclick=()=>{
      const label=products[button.dataset.item].label;
      const index=journal.basket.indexOf(label);
      if (index >= 0) journal.basket.splice(index,1);
      else journal.basket.push(label);
      save.write(journal);
      audio.play("shop");
      button.setAttribute("aria-pressed",String(index<0));
      button.querySelector("b").textContent=index<0?"담음":"담기";
      status(`쇼핑 바구니 · ${journal.basket.length}개`);
    };
  });
}

const controls = document.querySelector(".walk-controls");
const cruise = createDotonboriRiver({
  sound:audio,
  onWaypoint(key){
    if(!journal.riverStamps.includes(key)){
      journal.riverStamps.push(key);
      save.write(journal);
    }
  },
  onLeave(completed){
    if(completed){
      journal.cruises++;
      save.write(journal);
    }
    view.hidden=false;
    controls.hidden=false;
    audio.setScene("street");
    walk.resume(pier.x/100);
    byId("interact").focus({preventScroll:true});
  }
});
function startRide() {
  if (cruise.active || dialog.open) return;
  visit(river);
  walk.pause();
  view.hidden=true;
  controls.hidden=true;
  audio.play("boat");
  audio.setScene("boat");
  cruise.begin();
}

function listGroup(title,entries,empty) {
  return `<section class="journal-group"><h3>${title}</h3>${entries.length?`<ul class="chips">${entries.map(label=>`<li>${label}</li>`).join("")}</ul>`:`<p>${empty}</p>`}</section>`;
}
byId("journal").onclick=()=>{
  audio.play("click");
  showDialog("旅の記録","#ffd292",byId("journal"));
  activity.innerHTML = [
    listGroup("들른 장소",[...landmarks,river].filter(place=>journal.visited.includes(place.id)).map(place=>place.ko),"거리에서 장소를 눌러 들러 보세요."),
    listGroup("기념품",souvenirs.filter(item=>journal.souvenirs.includes(item.label)).map(item=>item.label),"아직 뽑은 기념품이 없어요."),
    listGroup("쇼핑 바구니",products.filter(item=>journal.basket.includes(item.label)).map(item=>item.label),"바구니가 비어 있어요."),
    listGroup("여행 엽서",journal.postcards ? [`저장한 엽서 ${journal.postcards}장`] : [],"글리코상 앞에서 엽서를 만들 수 있어요."),
    listGroup("거리에서 만난 사람",dotonboriPeople.filter(person=>journal.contacts.includes(person.id)).map(person=>person.ko),"여행자와 안내원에게 말을 걸어 보세요."),
    listGroup(journal.cruises ? `리버크루즈 · 왕복 ${journal.cruises}회` : "리버크루즈",Object.entries(dotonboriStops).filter(([key])=>journal.riverStamps.includes(key)).map(([,place])=>place.ko),"다자에몬바시 선착장에서 유람선을 탈 수 있어요.")
  ].join("");
};
walk=createDotonboriWalk({view,street,landmarks,sound:audio,enter:openPlace,blocked:()=>dialog.open || cruise.active});
populateDotonboriStreet({
  world:street,view,container:byId("people"),
  talk:(person,actor)=>walk.approach(person,actor),
  canInteract:()=>!dialog.open&&!cruise.active
});
