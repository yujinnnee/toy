const el = id => document.getElementById(id);
const audio = journeyAudio(document.querySelector(".sound"), null);
const storage = journeyStore("toy.ice.recipes", []);
const prior = storage.read();
const log = new Set(Array.isArray(prior)? prior : []);
const canvas = el("dessert");
const ctx = canvas.getContext("2d");
const area = el("turn-area");
const machine = el("shaver");
const wheel = el("wheel");
const advance = el("advance");
const recipes = {
  syrup:[
    {name:"딸기",color:"#e87f93",edge:"#c65472"},
    {name:"우지 말차",color:"#9bb56b",edge:"#718a54"},
    {name:"라무네",color:"#78c6cf",edge:"#4c9bb8"}
  ],
  topping:[
    {name:"연유",color:"#f7dfad"},
    {name:"단팥",color:"#9b5c65"},
    {name:"미니 모치",color:"#e8a7aa"}
  ]
};
const labels = {
  shave:["얼음 갈기","손잡이를 밀거나 버튼을 눌러 얼음을 갈아요.","손잡이 돌리기"],
  syrup:["시럽 고르기","눈꽃 얼음에 시럽을 골고루 부어 주세요."],
  topping:["토핑 고르기","시럽과 어울리는 토핑을 하나 얹어요."],
  taste:["빙수 한입","녹기 전에 시원한 빙수를 한입 떠먹어요.","한입 먹기"],
  done:["잘 먹었습니다","완성한 빙수를 수첩에 담았어요.","새 빙수 만들기"]
};
let phase = "shave";
let ice = 0, spin = 0, bites = 3, syrup, topping, pointer;
let lastSound = 0;
const particles=Array.from({length:300},(_,i)=>{
  const angle=i*2.39996, radial=Math.sqrt((i+.5)/300);
  return [Math.cos(angle)*radial,Math.sin(angle)*radial,(i*7%8)/7];
});

function ellipse(x,y,a,b,color,line) {
  ctx.beginPath();
  ctx.ellipse(x,y,a,b,0,0,Math.PI*2);
  ctx.fillStyle=color;
  ctx.fill();
  if (line) {
    ctx.lineWidth=1.45;
    ctx.strokeStyle=line;
    ctx.stroke();
  }
}
function paint() {
  ctx.setTransform(2,0,0,2,0,0);
  ctx.clearRect(0,0,320,205);
  const x=phase==="shave"?139:160;
  ellipse(x,180,85,14,"#58695845");
  ellipse(x,164,54,17,"#c4eee186","#83a5a5");
  ctx.beginPath();
  ctx.moveTo(x-86,117);
  ctx.bezierCurveTo(x-84,153,x-53,173,x,175);
  ctx.bezierCurveTo(x+51,173,x+82,153,x+86,117);
  ctx.closePath();
  const bowl=ctx.createLinearGradient(0,116,0,175);
  bowl.addColorStop(0,"#96c8c994");bowl.addColorStop(.3,"#c5ecdf");bowl.addColorStop(1,"#6d9eac");
  ctx.fillStyle=bowl;ctx.fill();
  ctx.strokeStyle="#639ba7";ctx.lineWidth=2;ctx.stroke();
  for(let i=-4;i<=4;i++){
    ctx.beginPath();
    ctx.moveTo(x+i*15,126);
    ctx.quadraticCurveTo(x+i*14,154,x+i*9,166);
    ctx.strokeStyle="#eff7d999";ctx.lineWidth=1.75;ctx.stroke();
  }
  ellipse(x,117,86,25,"#bbe4d8","#648c93");
  ellipse(x,119,76,20,"#6aa6a561","#e1f4de");
  if(phase==="done"){
    ellipse(x+4,124,25,5,"#d4f0d489");
    return;
  }
  if(!ice)return;
  const full=(ice/100)*(bites/3);
  const rise=19+full*71;
  const spread=43+full*25;
  const color=syrup==null?null:recipes.syrup[syrup];
  ctx.beginPath();ctx.moveTo(x-spread,126);
  ctx.bezierCurveTo(x-spread-8,113-rise*.22,x-spread*.56,112-rise,x-7,113-rise);
  ctx.bezierCurveTo(x+spread*.54,109-rise,x+spread+9,107-rise*.31,x+spread,126);
  ctx.quadraticCurveTo(x+46,141,x,141);
  ctx.quadraticCurveTo(x-39,142,x-spread,126);
  const ruby=ctx.createLinearGradient(0,110-rise,0,143);
  ruby.addColorStop(0,color?.color||"#fffcec");
  ruby.addColorStop(.47,color?color.color:"#f3f3e7");
  ruby.addColorStop(1,"#fff3d9");
  ctx.fillStyle=ruby;ctx.fill();
  ctx.save();ctx.clip();
  particles.forEach(([px,py,grain],i)=>{
    const fade=py>.23 || i%5===0;
    const tint=color ? (fade?"#fff7e0b0":color.edge) : (i%3?"#ffffffba":"#a6c4c2a1");
    ellipse(x+px*(spread+6),120-rise*.36+py*(rise*.62+10),1.2+grain*2,.7+grain*1.4,tint);
  });
  ctx.restore();
  if(topping==null)return;
  if(topping===0){
    ctx.beginPath();ctx.moveTo(x-34,130-rise*.63);
    ctx.quadraticCurveTo(x+5,131-rise*.43,x+42,123-rise*.64);
    ctx.strokeStyle="#fff1c4";ctx.lineWidth=4.8;ctx.lineCap="round";ctx.stroke();
  }else{
    const tint=recipes.topping[topping].color;
    const count=topping===1?8:5;
    for(let i=0;i<count;i++){
      const xx=x+(i*21%54)-26, yy=120-rise+(i*7%11);
      const size=topping===1?4.6:6.3;
      ellipse(xx,yy,size,size*.72,tint,topping===1?"#794556":"#b8848e");
      ellipse(xx-1.2,yy-1.6,2,1.1,"#ffead294");
    }
  }
}
function update() {
  const [title,copy,label]=labels[phase];
  el("play-title").textContent=title;
  el("status").textContent=copy;
  el("ice-level").value=ice;
  el("meter").hidden=phase!=="shave";
  area.hidden=phase!=="shave";
  machine.hidden=phase!=="shave";
  advance.hidden=!label;
  advance.textContent=label||"";
  const choices=el("choices");
  choices.hidden=!(phase in recipes);
  choices.replaceChildren();
  for (const [i,option] of (recipes[phase]||[]).entries()){
    const button=document.createElement("button");
    button.type="button";
    button.className="choice";
    button.innerHTML=`<i style="--swatch:${option.color}" aria-hidden="true"></i>${option.name}`;
    button.onclick=()=>{
      if(phase==="syrup"){
        syrup=i;phase="topping";audio.play("sauce");
      } else {
        topping=i;phase="taste";audio.play("shop");
      }
      update();
      (phase==="taste"?advance:choices.firstElementChild).focus({preventScroll:true});
    };
    choices.append(button);
  }
  canvas.setAttribute("aria-label",phase==="taste"?`${recipes.syrup[syrup].name} 시럽과 ${recipes.topping[topping].name}을 올린 빙수`:"유리 빙수 그릇");
  paint();
}
function shave(amount) {
  if (phase!=="shave")return;
  ice=Math.min(100,ice+amount);
  spin+=amount*5;
  el("ice-level").value=ice;
  wheel.style.setProperty("--spin",spin+"deg");
  const now=performance.now();
  if(now-lastSound>200){audio.play("sizzle");lastSound=now;}
  if(ice===100){
    pointer=null;
    area.classList.remove("grabbing");
    phase="syrup";
    audio.play("ready");
    update();
    el("choices").firstElementChild.focus({preventScroll:true});
  } else paint();
}
area.addEventListener("pointerdown",event=>{
  if(phase!=="shave" || pointer || event.button!==0)return;
  pointer={id:event.pointerId,x:event.clientX,y:event.clientY};
  area.setPointerCapture(event.pointerId);
  area.classList.add("grabbing");
});
area.addEventListener("pointermove",event=>{
  if(pointer?.id!==event.pointerId)return;
  const shift=Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y);
  pointer.x=event.clientX;pointer.y=event.clientY;
  shave(Math.min(32,shift)*.2);
});
for(const kind of ["pointerup","pointercancel","lostpointercapture"]){
  area.addEventListener(kind,event=>{
    if(pointer?.id!==event.pointerId)return;
    pointer=null;
    area.classList.remove("grabbing");
  });
}
advance.onclick=()=>{
  if(phase==="shave"){shave(16);return;}
  if(phase==="taste"){
    bites--;
    audio.play("bite");
    if (bites){
      el("status").textContent=`${bites}입 남았어요.`;
      paint();
      return;
    }
    log.add(syrup+"-"+topping);
    storage.write([...log]);
    phase="done";
    audio.play("ready");
  }else{
    phase="shave";ice=0;bites=3;spin=0;syrup=topping=undefined;
    wheel.style.setProperty("--spin","0deg");
  }
  update();
};
document.querySelector(".record").onclick=()=>{
  const rows = [];
  recipes.syrup.forEach((s,sx)=>recipes.topping.forEach((t,tx)=>{
    if(!log.has(sx+"-"+tx))return;
    const row=document.createElement("li");
    row.innerHTML=`<span><i style="--swatch:${s.color}" aria-hidden="true"></i>${s.name} · ${t.name}</span>`;
    rows.push(row);
  }));
  if (!rows.length) {
    const empty=document.createElement("li");
    empty.textContent="빙수를 다 먹으면 수첩에 남아요.";
    rows.push(empty);
  }
  el("collection").replaceChildren(...rows);
  el("record").showModal();
};
update();