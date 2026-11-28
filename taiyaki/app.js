const byId=id=>document.getElementById(id);
const money=value=>`${value.toLocaleString("ko-KR")}엔`;
const flavors=[
  {name:"단팥",jp:"小倉あん",price:360,colors:["#b4767e","#67394d"]},
  {name:"커스터드",jp:"カスタード",price:400,colors:["#ffe790","#d49751"]},
  {name:"말차",jp:"抹茶",price:420,colors:["#b9c570","#65794f"]}
];
const visitors=["모모","하루","코타","유즈","소라","하나"];
const store=journeyStore("toy.taiyaki.register-v1",{});
const saved=store.read();
const totals={
  sales:Number.isSafeInteger(saved.sales)&&saved.sales>=0?saved.sales:0,
  served:Number.isSafeInteger(saved.served)&&saved.served>=0?saved.served:0,
  flavors:Array.isArray(saved.flavors)?saved.flavors.filter(i=>Number.isInteger(i)&&i>=0&&i<flavors.length):[]
};
const sound=journeyAudio(document.querySelector(".sound"),null);
const stepInfo={
  choose:["손님 주문 받기","주문표에 적힌 속재료를 골라요."],
  pour:["반죽 붓기","빈 물고기 틀에 반죽을 부어요."],
  fill:["속 채우기","반죽 위에 속재료를 한 숟갈씩 올려요."],
  cover:["반죽 덮기","속이 새지 않게 윗반죽을 부어요."],
  close:["틀 닫기","두 마리가 모두 준비됐어요.","틀 닫고 굽기"],
  toast:["한쪽 면 굽기","가장자리가 노릇노릇해지는 중이에요."],
  flip:["틀 뒤집기","반대쪽에도 열을 고루 전해요.","철판 뒤집기"],
  toastBack:["반대쪽 굽기","고소한 냄새가 나기 시작했어요."],
  open:["틀 열기","따끈한 붕어빵이 완성됐어요.","틀 열기"],
  pack:["봉투에 담기","구워진 붕어빵을 눌러 한 마리씩 담아요."],
  serve:["손님에게 건네기","종이봉투에 두 마리 모두 담았어요.","봉투 건네기"],
  pay:["계산하기","손님이 내민 돈을 받아요.","계산하기"],
  next:["맛있게 드세요!","따뜻한 붕어빵 두 마리가 손님에게 갔어요.","다음 손님"]
};
const working={pour:[0,"fill","bill"],fill:[1,"cover","sauce"],cover:[2,"close","bill"],pack:[4,"serve","paper"]};
const dough=[0,0];
let order=totals.served%flavors.length;
let customer=totals.served%visitors.length;
let stage="choose";
const fillingButtons=flavors.map((flavor,index)=>{
  const button=document.createElement("button");
  button.type="button";
  button.className="filling";
  button.style.setProperty("--flavor",flavor.colors[0]);
  button.innerHTML=`<i></i><span>${flavor.name}</span>`;
  button.onclick=()=>{
    if(stage!=="choose")return;
    if(index!==order){
      byId("notice").textContent=`이번 손님은 ${flavors[order].name} 붕어빵을 주문했어요.`;
      sound.play("click");
      return;
    }
    sound.play("shop");
    enter("pour",true);
  };
  byId("fillings").append(button);
  return button;
});
const moldButtons=dough.map((_,i)=>{
  const button=document.createElement("button");
  button.type="button";
  button.className="mold";
  button.innerHTML='<canvas width="360" height="224" aria-hidden="true"></canvas><span class="steam" aria-hidden="true"><i></i><i></i><i></i></span>';
  button.onclick=()=>{
    const work=working[stage];
    if(!work || dough[i]!==work[0])return;
    dough[i]++;
    sound.play(work[2]);
    if(dough.every(piece=>piece>work[0]))enter(work[1],true);
    else {
      render();
      moldButtons.find(mold=>!mold.disabled)?.focus({preventScroll:true});
    }
  };
  byId("molds").append(button);
  return button;
});
const packed=dough.map(()=>{
  const canvas=document.createElement("canvas");
  canvas.width=180;canvas.height=112;
  byId("packed").append(canvas);
  return canvas;
});
const action=byId("action");
const iron=byId("iron");
const closedStages=["toast","flip","toastBack","open"];
function render() {
  const [title,hint,label]=stepInfo[stage];
  const flavor=flavors[order];
  byId("step").textContent=title;
  byId("hint").textContent=hint;
  byId("guest-name").textContent=`${visitors[customer]}의 주문`;
  byId("order").textContent=`${flavor.name} 붕어빵`;
  byId("order-price").textContent=`두 마리 · ${money(flavor.price)}`;
  byId("guest").dataset.guest=customer;
  byId("guest").dataset.happy=String(stage==="pay"||stage==="next");
  byId("sales").textContent=money(totals.sales);
  byId("served").textContent=`${totals.served}명`;
  fillingButtons.forEach((button,i)=>{
    button.disabled=stage!=="choose";
    button.dataset.ordered=String(i===order);
  });
  const work=working[stage];
  const count=byId("count");
  count.hidden=!work;
  if(work) count.textContent=`${dough.filter(piece=>piece>work[0]).length} / 2`;
  iron.dataset.stage=stage;
  iron.dataset.closed=String(closedStages.includes(stage));
  moldButtons.forEach((button,i)=>{
    button.disabled=!work || dough[i]!==work[0];
    button.dataset.done=String(dough[i]===4);
    button.setAttribute("aria-label",`${i+1}번 틀 · ${title}`);
    paintTaiyaki(button.querySelector("canvas"),dough[i]===5?0:dough[i],flavor.colors);
    packed[i].hidden=dough[i]!==5;
    if(dough[i]===5)paintTaiyaki(packed[i],4,flavor.colors);
  });
  byId("bag").hidden=!["pack","serve"].includes(stage);
  action.textContent=stage==="pay"?`${money(flavor.price)} 받기`:(label||"");
  action.hidden=!label;
  byId("notice").textContent="";
}
function enter(next,focus=false){
  stage=next;
  render();
  if(focus){
    const control=!action.hidden?action:moldButtons.find(button=>!button.disabled);
    control?.focus({preventScroll:true});
  }
}
function toast(next) {
  const progress=byId("progress");
  progress.hidden=false;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration=reduced?650:1560;
  progress.style.setProperty("--duration",duration+"ms");
  progress.replaceChildren(document.createElement("i"));
  sound.play("sizzle");
  setTimeout(()=>{
    progress.hidden=true;
    sound.play("ready");
    enter(next,true);
  },duration);
}
action.onclick=()=>{
  if(stage==="close"){enter("toast");toast("flip");}
  else if(stage==="flip"){enter("toastBack");toast("open");}
  else if(stage==="open"){dough.fill(4);sound.play("ready");enter("pack",true);}
  else if(stage==="serve"){sound.play("shop");enter("pay",true);}
  else if(stage==="pay"){
    totals.sales+=flavors[order].price;
    totals.served++;
    if(!totals.flavors.includes(order))totals.flavors.push(order);
    store.write(totals);
    sound.play("coin");
    enter("next",true);
  } else if(stage==="next"){
    customer=(customer+1)%visitors.length;
    order=(order+1)%flavors.length;
    dough.fill(0);
    enter("choose");
    fillingButtons[order].focus({preventScroll:true});
  }
};
byId("recipe-book").onclick=()=>{
  sound.play("click");
  const rows=flavors.map((flavor,index)=>{
    const row=document.createElement("li");
    const picture=document.createElement("canvas");
    picture.width=180;picture.height=112;
    const made=totals.flavors.includes(index);
    paintTaiyaki(picture,made?4:0,flavor.colors);
    row.append(picture);
    const description=document.createElement("div");
    description.innerHTML=`<small lang="ja">${flavor.jp}</small><b>${flavor.name} 붕어빵</b><span>${made?"손님에게 구워 드렸어요":"아직 만든 기록이 없어요"}</span>`;
    row.append(description);
    return row;
  });
  byId("recipe-list").replaceChildren(...rows);
  byId("recipes").showModal();
};
render();