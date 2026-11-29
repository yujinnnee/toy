const el = id => document.getElementById(id);
const audio = journeyAudio(document.querySelector(".sound"), "rain");
const storage = journeyStore("toy.post.sent", {});
const saved = storage.read();
const record = el("record");
const letter = el("letter");
const stampSlot = el("stamp-slot");
const stamps = [
  {name:"수국",color:"#8e83ad",path:"M12 9c-7-11-14 0-5 3-8 7 2 12 5 4 4 8 13 3 6-4 8-4 0-13-6-3ZM12 10v4m-2-2h4"},
  {name:"제비",color:"#6fa899",path:"M3 8q6 1 9 7 3-6 9-7-1 5-8 8l2 3-3-1-3 1 2-3Q4 13 3 8Z"},
  {name:"달",color:"#c8768b",path:"M17 18A8 8 0 0 1 10 4a7.7 7.7 0 0 0 7 14Zm2-13v5m-2.5-2.5h5"}
];
const routes = [
  {name:"북쪽 마을",jp:"北の町",tint:"#667e9d"},
  {name:"강 건너",jp:"川向こう",tint:"#678f82"},
  {name:"산기슭",jp:"山のふもと",tint:"#a5748e"}
];
const orders = [
  {place:"수국 골목 2번지",name:"하나에게",route:1,stamp:0},
  {place:"바람개비길 7번지",name:"소라에게",route:0,stamp:1},
  {place:"작은 등불길 4번지",name:"코타에게",route:2,stamp:2},
  {place:"구름다리 5번지",name:"유즈에게",route:1,stamp:1},
  {place:"머위밭길 8번지",name:"모모에게",route:2,stamp:0},
  {place:"기차역 옆 3번지",name:"나기에게",route:0,stamp:2}
];
const totals = routes.map((route,i)=>Number.isSafeInteger(saved[i])&&saved[i]>0?saved[i]:0);
let index = totals.reduce((sum,count)=>sum+count,0)%orders.length;
let phase = "stamp";
let drag = null;
function addStamp(index) {
  const stamp=stamps[index];
  return `<span class="stamp-art" style="--stamp:${stamp.color}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${stamp.path}"/></svg></span>`;
}
function render(focus = false) {
  const order=orders[index];
  const route=routes[order.route];
  el("play-title").textContent={stamp:"편지에 우표 붙이기",mark:"소인 찍기",sort:"우편 칸에 넣기",done:"편지를 보냈어요"}[phase];
  el("postal-code").textContent=route.jp;
  el("address").textContent=order.place;
  el("recipient").textContent=order.name;
  el("letter").dataset.sort=String(phase==="sort");
  letter.classList.toggle("sent",phase==="done");
  stampSlot.innerHTML=phase==="stamp"?"":addStamp(order.stamp);
  letter.querySelector(".postmark").hidden=phase==="stamp" || phase==="mark";
  el("choices").hidden=phase!=="stamp";
  el("bins").hidden=phase!=="sort";
  const info={
    stamp:`편지를 보낸 사람이 ${stamps[order.stamp].name} 우표를 골랐어요.`,
    mark:"우표 위에 우체국 날짜 도장을 찍어 주세요.",
    sort:`${route.name} 쪽으로 갈 편지예요. 칸을 누르거나 편지를 끌어 넣어요.`,
    done:`${route.name}으로 가는 우편 자루에 담았어요.`
  };
  el("status").textContent=info[phase];
  const text={mark:"소인 찍기",done:"다음 편지 받기"}[phase];
  const button=el("advance");
  button.hidden=!text;
  button.textContent=text||"";
  if(focus){
    const next=text?button:phase==="sort"?el("bins").firstElementChild:el("choices").firstElementChild;
    next?.focus({preventScroll:true});
  }
}
function sendTo(route) {
  if(phase!=="sort")return;
  const order=orders[index];
  if(route!==order.route){
    el("status").textContent=`봉투에 적힌 행선지는 ${routes[order.route].name}이에요.`;
    audio.play("click");
    return;
  }
  totals[route]++;
  storage.write(Object.fromEntries(totals.entries()));
  audio.play("ready");
  phase="done";
  render(true);
}
stamps.forEach((stamp,i)=>{
  const button=document.createElement("button");
  button.type="button";
  button.className="stamp-choice";
  button.innerHTML=addStamp(i)+stamp.name;
  button.onclick=()=>{
    if(phase!=="stamp")return;
    if(i!==orders[index].stamp){
      el("status").textContent=`신청한 우표는 ${stamps[orders[index].stamp].name}이에요.`;
      audio.play("click");
      return;
    }
    phase="mark";
    audio.play("paper");
    render(true);
  };
  el("choices").append(button);
});
routes.forEach((route,i)=>{
  const button=document.createElement("button");
  button.type="button";
  button.className="bin";
  button.dataset.route=i;
  button.style.setProperty("--bin",route.tint);
  button.textContent=route.name;
  button.onclick=()=>sendTo(i);
  el("bins").append(button);
});
el("advance").onclick=()=>{
  if(phase==="mark"){
    audio.play("photo");
    el("mark-date").textContent=new Intl.DateTimeFormat("ja-JP", {month:"2-digit",day:"2-digit",timeZone:"Asia/Tokyo"}).format(new Date());
    phase="sort";
  }else if(phase==="done"){
    phase="stamp";
    index=(index+1)%orders.length;
  }
  render(true);
};
function binAt(event){
  return [...el("bins").children].find(button=>{
    const rect=button.getBoundingClientRect();
    return event.clientX>=rect.left && event.clientX<=rect.right && event.clientY>=rect.top && event.clientY<=rect.bottom;
  });
}
letter.addEventListener("pointerdown",event=>{
  if(phase!=="sort" || drag || event.button!==0)return;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY};
  letter.style.setProperty("--x","0px");
  letter.style.setProperty("--y","0px");
  letter.setPointerCapture(event.pointerId);
  letter.classList.add("dragging");
});
letter.addEventListener("pointermove",event=>{
  if(drag?.id!==event.pointerId)return;
  letter.style.setProperty("--x",event.clientX-drag.x+"px");
  letter.style.setProperty("--y",event.clientY-drag.y+"px");
  const target=binAt(event);
  for(const bin of el("bins").children)bin.classList.toggle("drop",bin===target);
});
for(const type of ["pointerup","pointercancel","lostpointercapture"]){
  letter.addEventListener(type,event=>{
    if(drag?.id!==event.pointerId)return;
    drag=null;
    letter.classList.remove("dragging");
    for(const bin of el("bins").children)bin.classList.remove("drop");
    if(type==="pointerup"){
      const target=binAt(event);
      if(target)sendTo(Number(target.dataset.route));
    }
  });
}
document.querySelector(".record").onclick=()=>{
  el("collection").replaceChildren(...routes.map((route,i)=>{
    const row=document.createElement("li");
    row.textContent=route.name;
    const count=document.createElement("small");
    count.textContent=`${totals[i]}통`;
    row.append(count);
    return row;
  }));
  record.showModal();
};
render();
