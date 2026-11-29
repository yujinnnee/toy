const pond = document.querySelector("#pond");
const ctx = pond.getContext("2d");
const status = document.querySelector("#status");
const castButton = document.querySelector("#cast");
const audio = journeyAudio(document.querySelector(".sound"), null);
const storage = journeyStore("toy.yoyo.collection", {});
const saved = storage.read();
const record = document.querySelector("#record");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const patterns = [
  {name:"복숭아 소다", light:"#ffe2b4", base:"#ea8199", dark:"#a74f75", motif:"#fff1c7", kind:"spots"},
  {name:"유리 파도", light:"#d3fff2", base:"#5fc3ca", dark:"#347c9d", motif:"#e4fff5", kind:"ribbon"},
  {name:"노을 금붕어", light:"#fff3a4", base:"#f5a256", dark:"#af563d", motif:"#ffddac", kind:"spots"},
  {name:"밤하늘 사탕", light:"#ecd8ff", base:"#b28bd4", dark:"#69579f", motif:"#f8ddae", kind:"ribbon"},
  {name:"멜론 크림", light:"#edfac0", base:"#a4cb77", dark:"#55906c", motif:"#fff6cf", kind:"seeds"},
  {name:"딸기 우유", light:"#ffdfec", base:"#e8738a", dark:"#aa496e", motif:"#ace3c3", kind:"seeds"}
];
const collection = Object.fromEntries(patterns.map((item,i) => [i, Number.isSafeInteger(saved[i]) && saved[i] > 0 ? saved[i] : 0]));
const spawn = [[74,82],[159,132],[260,87],[111,195],[215,199],[298,155]];
const balloons = spawn.map(([x,y],i) => ({x,y,i,phase:i*1.81,ready:0}));
const aim = {x:74,y:51};
let cast = null;
let ripple = null;

function ellipse(context,x,y,rx,ry,color) {
  context.beginPath();
  context.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  context.fillStyle=color;
  context.fill();
}
function stroke(context,color,width,draw) {
  context.beginPath();
  draw();
  context.lineWidth=width;
  context.strokeStyle=color;
  context.lineCap="round";
  context.stroke();
}
function balloon(context,x,y,item,scale=1) {
  context.save();
  context.translate(x,y);
  context.scale(scale,scale);
  ellipse(context,1,7,24,19,"#265d7352");
  const paint = context.createRadialGradient(-8,-10,2,0,0,26);
  paint.addColorStop(0,item.light);
  paint.addColorStop(.45,item.base);
  paint.addColorStop(1,item.dark);
  ellipse(context,0,0,22,20,paint);
  context.save();
  context.clip();
  if (item.kind==="ribbon") {
    for (let i=-1;i<=1;i++){
      stroke(context,item.motif,2.6,()=>{context.moveTo(-28,i*9+4);context.bezierCurveTo(-12,i*9+17,3,i*9-15,26,i*9-7);});
    }
  } else {
    for (let i=0;i<21;i++){
      ellipse(context,(i*29)%42-21,(i*17)%37-18,1.1+(i%4)*.4,item.kind==="seeds"?2.4:1.8,item.motif);
    }
  }
  context.restore();
  ellipse(context,-8,-9,4,2,"#ffffffad");
  stroke(context,"#ffebae",2.35,()=>{
    context.moveTo(-4,-19);
    context.bezierCurveTo(-10,-35,8,-38,8,-26);
    context.quadraticCurveTo(8,-20,4,-18);
  });
  ellipse(context,0,-19,4.4,2.3,item.dark);
  context.restore();
}
function here(item, time) {
  if (reduced.matches) return [item.x,item.y];
  return [item.x+Math.sin(time/920+item.phase)*8, item.y+Math.cos(time/710+item.phase)*4.2];
}
function render(now) {
  const time=reduced.matches?0:now;
  ctx.setTransform(2,0,0,2,0,0);
  const water=ctx.createLinearGradient(0,0,10,234);
  water.addColorStop(0,"#699caf");
  water.addColorStop(.54,"#5da8b0");
  water.addColorStop(1,"#4f8eae");
  ctx.fillStyle=water;
  ctx.fillRect(0,0,360,234);
  for(let i=0;i<44;i++){
    const x=(i*73)%353, y=(i*41)%233;
    const offset=Math.sin(i+time/940)*8;
    stroke(ctx,i%4?"#e2f4db42":"#ffdeb185",i%4?1:1.9,()=>{
      ctx.moveTo(x+offset,y);
      ctx.quadraticCurveTo(x+14+offset,y-2,x+26+offset,y);
    });
  }
  balloons.forEach(item=>{
    if(now<item.ready)return;
    const [x,y]=here(item,time);
    balloon(ctx,x,y,patterns[item.i],.97);
  });
  if(ripple && now-ripple.time<720) {
    const advance=(now-ripple.time)/720;
    stroke(ctx,`rgba(242,252,220,${1-advance})`,1.3,()=>ctx.ellipse(ripple.x,ripple.y,7+35*advance,3+14*advance,0,0,Math.PI*2));
    if(ripple.item)balloon(ctx,ripple.x,ripple.y+29-54*advance,ripple.item,1.05+advance*.13);
  }
  stroke(ctx,"#ffefdcb7",1,()=>ctx.ellipse(aim.x,aim.y,7,5,0,0,Math.PI*2));
  if (cast) {
    const progress=Math.min(1,(now-cast.start)/cast.duration);
    const y=aim.y-44*(1-progress);
    stroke(ctx,"#fff3cf",1.3,()=>{ctx.moveTo(aim.x+18,0);ctx.quadraticCurveTo(aim.x,y*.42,aim.x,y);});
    stroke(ctx,"#ffe1a1",2,()=>ctx.arc(aim.x+2,y,3,0,Math.PI*1.6));
    if(progress===1) finishCast(now);
  }
  requestAnimationFrame(render);
}
function finishCast(now) {
  const available=balloons.filter(item=>now>=item.ready);
  const found=available.find(item=>{
    const [x,y]=here(item,reduced.matches?0:now);
    return Math.hypot(x-aim.x,y-27-aim.y)<17 || Math.hypot(x-aim.x,y-aim.y)<11;
  });
  ripple={x:aim.x,y:aim.y,time:now,item:found?patterns[found.i]:null};
  cast=null;
  castButton.disabled=false;
  pond.setAttribute("aria-busy","false");
  if(found){
    found.ready=now+1650;
    collection[found.i]++;
    storage.write(collection);
    audio.play("ready");
    status.textContent=`${patterns[found.i].name} 요요를 건졌어요!`;
  }else{
    audio.play("boat");
    status.textContent="고리가 살짝 빗나갔어요. 물풍선 위 둥근 고리를 겨냥해 보세요.";
  }
}
function startCast() {
  if(cast || record.open)return;
  cast={start:performance.now(),duration:reduced.matches?180:410};
  castButton.disabled=true;
  pond.setAttribute("aria-busy","true");
  status.textContent="낚싯줄이 물속으로 내려가요.";
  audio.play("coin");
}
pond.addEventListener("click",event=>{
  if(cast)return;
  const bounds=pond.getBoundingClientRect();
  aim.x=(event.clientX-bounds.left)/bounds.width*360;
  aim.y=(event.clientY-bounds.top)/bounds.height*234;
  startCast();
});
pond.addEventListener("keydown",event=>{
  const directions={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]};
  const delta=directions[event.key];
  if(!delta && event.key!==" " && event.key!=="Enter")return;
  event.preventDefault();
  if(cast)return;
  if(!delta){startCast();return;}
  aim.x=Math.max(5,Math.min(355,aim.x+delta[0]));
  aim.y=Math.max(5,Math.min(229,aim.y+delta[1]));
});
castButton.onclick=startCast;
document.querySelector(".record").onclick=()=>{
  document.querySelector("#collection").replaceChildren(...patterns.map((item,i)=>{
    const row=document.createElement("li");
    const preview=document.createElement("canvas");
    preview.width=94;preview.height=82;
    balloon(preview.getContext("2d"),47,47,item,1.22);
    const count=document.createElement("small");
    count.textContent=collection[i]?`${collection[i]}개`:"아직 못 건졌어요";
    row.classList.toggle("locked",!collection[i]);
    row.append(preview,item.name,count);
    return row;
  }));
  record.showModal();
};
requestAnimationFrame(render);