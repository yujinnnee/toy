const $=id=>document.getElementById(id);
const page=$("game"), scene=$("scene"), actors=$("actors"), ctx=actors.getContext("2d");
const stageDialog=$("choose"), resultDialog=$("result"), action=$("hold");
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const sound=timingSound($("sound"));
const storage=journeyStore("toy.dont-fart.records",null);
const saved=storage.read();
const best=stages.map(({id})=>Math.min(99999,Math.max(0,Math.floor(Number(saved?.best?.[id])||0))));
let unlocked=bound(Math.floor(Number(saved?.unlocked)||0),0,stages.length-1);
let stageIndex=0, round, state="ready", pointer=null, heldKey="", previousCue=null;
let lastStep=0,lastDraw=0, width=1,height=1, density=1;

const frames=stages.map(({id})=>{
  const image=new Image();
  image.decoding="async";
  image.fetchPriority=id==="subway"?"high":"low";
  image.src=`assets/${id}.webp`;
  return image;
});
for(const icon of document.querySelectorAll("[data-icon]"))drawIcon(icon,icon.dataset.icon);

const stageButtons=stages.map((stage,index)=>{
  const line=document.createElement("li"), button=document.createElement("button");
  button.type="button";
  button.dataset.stage=stage.id;
  const number=document.createElement("span"), name=document.createElement("strong"), tag=document.createElement("small");
  number.className="ordinal";
  number.textContent=`${index+1}단계`;
  name.textContent=stage.name;
  tag.className="tag";
  button.append(number,name,tag);
  line.append(button);
  $("stages").append(line);
  button.onclick=()=>{
    stageDialog.close();
    if(stageIndex!==index || state==="result")loadStage(index);
  };
  return {button,tag};
});

function showStages(){
  release();
  stageButtons.forEach(({button,tag},index)=>{
    button.disabled=index>unlocked;
    tag.textContent=button.disabled?"잠김":best[index]>0?`최고 ${best[index]}`:"";
    if(index===stageIndex)button.setAttribute("aria-current","step");
    else button.removeAttribute("aria-current");
  });
  stageDialog.showModal();
}

function loadStage(index,run=false){
  release();
  stageIndex=index;
  const stage=stages[index];
  round=newRound(stage);
  previousCue=null;
  state=run?"playing":"ready";
  lastStep=0;
  page.style.setProperty("--stage",stage.tone);
  scene.dataset.stage=stage.id;
  scene.classList.remove("caught");
  $("backdrop").src=frames[index].getAttribute("src");
  $("stage-name").textContent=stage.name;
  $("stage-number").textContent=`${index+1} / ${stages.length}`;
  $("best").value=best[index];
  $("live").textContent=run?`${stage.name} 시작`:"";
  actors.setAttribute("aria-label",`${stage.name}에서 잔뜩 긴장한 주인공과 주변 사람들`);
  reflect();
  draw(performance.now());
}

function bar(id,value){
  const visible=Math.round(value);
  const meter=$(`${id}-meter`);
  if(visible!==meter.value || !$(id).style.getPropertyValue("--meter")){
    meter.value=visible;
    $(`${id}-text`).value=`${visible}%`;
    $(id).style.setProperty("--meter",`${visible}%`);
  }
}

function reveal(element,text){
  if(element.textContent!==text)element.textContent=text;
}

function reflect(){
  const left=Math.max(0,round.stage.duration-round.elapsed);
  $("timer").firstChild.nodeValue=left.toFixed(1);
  $("timer").parentElement.classList.toggle("alert",left<=5);
  reveal($("score"),String(Math.floor(round.score)));
  bar("pressure",round.pressure);
  bar("noise",round.noise);
  $("pressure").classList.toggle("hot",round.pressure>=74);
  const warning=round.puff>0&&round.puff>=round.noise-6;
  $("noise").classList.toggle("risk",warning);
  const marker=$("puff-marker");
  marker.hidden=!round.puff;
  if(round.puff)marker.style.setProperty("--puff",`${round.puff}%`);
  const hiding=round.noise>Math.max(29,13+round.pressure*.085+2.2);
  $("cue").classList.toggle("active",hiding);
  scene.classList.toggle("loud-scene",round.noise>67);
  const cueType=round.cue?.id||"idle";
  if(scene.dataset.cue!==cueType)scene.dataset.cue=cueType;
  reveal($("cue-name"),round.cue?.name||"조용해요");
  $("stage-pick").disabled=state==="result";
  action.disabled=state==="result";
  action.classList.toggle("holding",round.isHeld);
  action.classList.toggle("covered",state==="playing"&&hiding&&!warning);
  const caption=state==="ready"?"게임 시작":round.forced?"앗!":round.isHeld?"놓으면 멈춰요":"꾹 눌러 방귀 뀌기";
  reveal(action.lastElementChild,caption);
  const hint=$("hint");
  hint.classList.toggle("danger",warning||round.pressure>=84);
  if(state==="ready")reveal(hint,"주변이 시끄러울 때 버튼을 꾹 눌러요.");
  else if(round.forced)reveal(hint,"너무 오래 참았어요!");
  else if(warning)reveal(hint,"소리가 거의 들려요. 손을 떼세요!");
  else if(round.isHeld&&round.emptyHold)reveal(hint,"압력이 내려갔어요.");
  else if(round.isHeld&&round.puff)reveal(hint,"방귀 소리가 주변 소음에 가려졌어요.");
  else if(hiding)reveal(hint,"지금! 큰 소음에 맞춰 눌러요.");
  else if(round.pressure>=74)reveal(hint,"압력이 높아요. 다음 소음을 노려요.");
  else reveal(hint,"길게 누를수록 방귀 소리도 커져요.");
}

function save(){
  storage.write({unlocked,best:Object.fromEntries(stages.map(({id},i)=>[id,best[i]]))});
}

function finish(){
  if(state!=="playing")return;
  const {result}=round, win=result==="win";
  state="result";
  release();
  const score=Math.floor(round.score);
  best[stageIndex]=Math.max(best[stageIndex],score);
  if(win)unlocked=Math.max(unlocked,Math.min(stages.length-1,stageIndex+1));
  save();
  $("best").value=best[stageIndex];
  scene.classList.toggle("caught",!win);
  resultDialog.classList.toggle("win",win);
  reveal($("result-title"),win?"아무도 몰랐어!":"들켰다!");
  reveal($("result-reason"),win?(stageIndex===stages.length-1?"도서관까지 무사히 버텼어요.":"들키지 않고 끝까지 버텼어요."):
    result==="overflow"?"압력이 꽉 차서 저절로 나왔어요.":"주변 소음보다 더 큰 소리가 나 버렸어요.");
  reveal($("round-score"),score.toLocaleString("ko-KR"));
  reveal($("round-best"),best[stageIndex].toLocaleString("ko-KR"));
  $("next").hidden=!win||stageIndex===stages.length-1;
  reflect();
  paintResult($("result-art"),win);
  sound.finish(win);
  if(win || motion.matches){
    resultDialog.showModal();
  }else{
    reveal($("cue-name"),"들켰다!");
    $("cue").classList.remove("active");
    const failedRound=round;
    setTimeout(()=>{
      if(round===failedRound && state==="result")resultDialog.showModal();
    },620);
  }
}

function canHold(){
  return state==="playing"&&!stageDialog.open&&!resultDialog.open;
}
function release(){
  if(pointer!==null && action.hasPointerCapture(pointer))action.releasePointerCapture(pointer);
  pointer=null;
  heldKey="";
  if(round){
    setHold(round,false);
    if(!round.result)round.puff=0;
  }
  sound.update(0,stageIndex,0,0);
}

$("stage-pick").onclick=showStages;
action.addEventListener("click",()=>{
  if(state==="ready")loadStage(stageIndex,true);
});
action.addEventListener("pointerdown",event=>{
  if(!canHold()||event.button!==0||pointer!==null||heldKey)return;
  event.preventDefault();
  pointer=event.pointerId;
  action.setPointerCapture(pointer);
  setHold(round,true);
  reflect();
});
for(const event of ["pointerup","pointercancel","lostpointercapture"]){
  action.addEventListener(event,({pointerId})=>{
    if(pointer!==pointerId)return;
    release();
    reflect();
  });
}
document.addEventListener("keydown",event=>{
  const key=event.code;
  if(!canHold() || (key!=="Space"&&key!=="Enter"))return;
  if(event.target!==action && event.target.closest?.("button,a,dialog"))return;
  event.preventDefault();
  if(!heldKey&&pointer===null&&!event.repeat){
    heldKey=key;
    setHold(round,true);
    reflect();
  }
});
document.addEventListener("keyup",event=>{
  if(event.code!==heldKey)return;
  event.preventDefault();
  release();
  reflect();
});
action.addEventListener("blur",()=>{
  if(heldKey){release();reflect();}
});
window.addEventListener("blur",release);
document.addEventListener("visibilitychange",()=>{
  if(document.hidden)release();
  lastStep=0;
});
resultDialog.addEventListener("cancel",event=>{
  event.preventDefault();
  resultDialog.close();
  loadStage(stageIndex);
});
$("retry").onclick=()=>{
  resultDialog.close();
  loadStage(stageIndex,true);
  action.focus({preventScroll:true});
};
$("next").onclick=()=>{
  resultDialog.close();
  loadStage(stageIndex+1);
  action.focus({preventScroll:true});
};

function resize(){
  const rect=scene.getBoundingClientRect();
  density=Math.min(devicePixelRatio||1,1.75);
  width=rect.width;
  height=rect.height;
  actors.width=Math.round(width*density);
  actors.height=Math.round(height*density);
  draw(performance.now());
}

function draw(now){
  if(!round || !width || !height)return;
  ctx.setTransform(density,0,0,density,0,0);
  ctx.clearRect(0,0,width,height);
  paintScene(ctx,width,height,stageIndex,round,motion.matches?0:now*.001);
}

function tick(now){
  requestAnimationFrame(tick);
  const dt=Math.min(.075,(now-(lastStep||now))/1000);
  lastStep=now;
  if(canHold()) {
    advance(round,dt);
    if(round.cue!==previousCue){
      previousCue=round.cue;
      if(round.cue)sound.cue(round.cue);
    }
    sound.update(round.puff,stageIndex,round.held,now*.001);
    if(round.result)finish();
    else reflect();
  }
  if(now-lastDraw>27){
    lastDraw=now;
    draw(now);
  }
}

loadStage(0);
resize();
new ResizeObserver(resize).observe(scene);
requestAnimationFrame(tick);
