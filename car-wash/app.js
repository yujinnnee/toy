const $=id=>document.getElementById(id);
const canvas=$("car"), ctx=canvas.getContext("2d");
const bay=canvas.parentElement;
const garage=$("garage");
const paintSpace={x:0,y:0,scale:1,width:1,height:1,density:1};
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
const effects=[];
const tools=[
  ["pressure","고압수"],["foam","거품"],["sponge","스펀지"],["rinse","헹굼"],
  ["air","에어건"],["towel","수건"],["wax","왁스"]
];
const phases=[
  ["큰 흙 씻기","고압수로 차체와 타이어의 흙을 씻어내요.","pressure"],
  ["거품 바르기","지붕부터 유리와 타이어까지 거품을 뿌려요.","foam"],
  ["스펀지로 문지르기","거품 위를 문질러 남은 얼룩을 지워요.","sponge"],
  ["거품 헹구기","남은 거품 위로 물을 뿌려 헹궈요.","rinse"],
  ["물기 닦기","에어건으로 물방울을 날리고 수건으로 닦아요.","air"],
  ["왁스로 마무리","마른 차체를 문질러 광택을 내요.","wax"],
  ["세차 완료","전후 비교로 깨끗해진 모습을 구경해요.",""]
];
const sound=washAudio($("sound"));
const icons=new Map();
const toolButtons=new Map();
const segments=[...$("segments").children];
let model=0,color=0,pendingModel=0,pendingColor=0;
let wash,selected="pressure",percent=-1,phaseIndex=-1;
let comparison=false,finished=false,cursor=null,stroke=null,keyboard=false;
let lastFrame=0,lastSpray=0;

for(const icon of document.querySelectorAll("[data-icon]"))paintIcon(icon,icon.dataset.icon);
for(const [id,name] of tools){
  const button=document.createElement("button");
  button.type="button";
  button.className="tool";
  button.dataset.tool=id;
  const icon=drawingSurface(64,64);
  icon.setAttribute("aria-hidden","true");
  paintIcon(icon,id);
  button.append(icon,name);
  button.addEventListener("click",()=>{
    endStroke();
    selected=id;
    syncProgress();
    sound.tap();
  });
  $("tools").append(button);
  icons.set(id,icon);
  toolButtons.set(id,button);
}

const modelButtons=carModels.map((type,index)=>{
  const button=document.createElement("button");
  button.type="button";
  const preview=drawingSurface(180,95);
  preview.setAttribute("aria-hidden","true");
  button.append(preview,type.name);
  button.onclick=()=>{pendingModel=index;renderGarage();sound.tap();};
  $("models").append(button);
  return {button,preview};
});
const colorButtons=paintColors.map((paint,index)=>{
  const button=document.createElement("button");
  button.type="button";
  button.className="swatch";
  button.title=paint.name;
  button.setAttribute("aria-label",paint.name);
  const chip=document.createElement("span");
  chip.style.setProperty("--paint",paint.mid);
  button.append(chip);
  button.onclick=()=>{pendingColor=index;renderGarage();sound.tap();};
  $("colors").append(button);
  return button;
});

function renderGarage(){
  modelButtons.forEach(({button,preview},index)=>{
    button.setAttribute("aria-pressed",String(pendingModel===index));
    const view=preview.getContext("2d");
    view.clearRect(0,0,180,95);
    view.drawImage(makeCar(index,pendingColor).art,0,45,carWidth,289,0,4,180,86);
  });
  colorButtons.forEach((button,index)=>button.setAttribute("aria-pressed",String(pendingColor===index)));
}

function syncProgress(){
  const scores=wash.scores();
  const incomplete=scores.findIndex(value=>value<1);
  const phase=incomplete<0?scores.length:incomplete;
  const [title,guide,suggestion]=phases[phase];
  const recommended=suggestion==="air" && scores[4]>=.31?"towel":suggestion;
  const value=phase===scores.length?100:Math.min(99,Math.floor((phase+scores[phase])/scores.length*100));
  if(value!==percent){
    percent=value;
    $("progress").value=value;
    $("percent").value=`${value}%`;
  }
  scores.forEach((score,index)=>{
    const fill=index<=phase?Math.round(score*100):0;
    const segment=segments[index];
    if(segment.dataset.fill===String(fill))return;
    segment.dataset.fill=fill;
    segment.style.setProperty("--filled",`${fill}%`);
  });
  if(phaseIndex!==phase){
    phaseIndex=phase;
    $("announcement").textContent=title;
    $("instruction").firstElementChild.textContent=title;
    $("instruction").lastElementChild.textContent=guide;
    if(phase===scores.length){
      finished=true;
      endStroke();
      sound.complete();
    }
  }
  $("another").hidden=!finished;
  $("finished").hidden=!finished||comparison;
  for(const [id,button] of toolButtons){
    button.disabled=finished||comparison;
    button.classList.toggle("recommended",!finished && id===recommended);
    button.setAttribute("aria-pressed",String(id===selected));
  }
}

function startWash(nextModel,nextColor){
  endStroke();
  model=nextModel;
  color=nextColor;
  wash=makeWash(makeCar(model,color));
  finished=false;
  selected="pressure";
  phaseIndex=-1;
  effects.length=0;
  cursor=null;
  canvas.setAttribute("aria-label",`${paintColors[color].name} ${carModels[model].name} 세차하기`);
  setComparison(false);
}

function randomWash(){
  const nextModel=(model+1+Math.floor(Math.random()*(carModels.length-1)))%carModels.length;
  const nextColor=(color+1+Math.floor(Math.random()*(paintColors.length-1)))%paintColors.length;
  startWash(nextModel,nextColor);
}

function setComparison(open){
  endStroke();
  comparison=open;
  $("comparison").hidden=!open;
  $("compare").setAttribute("aria-pressed",String(open));
  if(open)$("divider").value=50;
  syncProgress();
}

$("garage-open").onclick=()=>{
  endStroke();
  pendingModel=model;
  pendingColor=color;
  renderGarage();
  garage.showModal();
  sound.tap();
};
$("start").onclick=()=>{
  garage.close();
  startWash(pendingModel,pendingColor);
  sound.tap();
};
$("random").onclick=()=>{
  garage.close();
  randomWash();
  sound.tap();
};
$("another").onclick=()=>{
  randomWash();
  toolButtons.get("pressure").focus({preventScroll:true});
};
$("compare").onclick=()=>{
  setComparison(!comparison);
  sound.tap();
};

function resize(){
  const {width,height}=canvas.getBoundingClientRect();
  const density=Math.min(devicePixelRatio||1,2);
  const scale=Math.min(width/carWidth,height*.82/carHeight);
  Object.assign(paintSpace,{
    x:(width-carWidth*scale)*.5,
    y:height*.762-323*scale,
    width,height,scale,density
  });
  canvas.width=Math.round(width*density);
  canvas.height=Math.round(height*density);
}

function localPoint(event){
  const rect=canvas.getBoundingClientRect(), {x,y,scale}=paintSpace;
  return {x:(event.clientX-rect.left-x)/scale,y:(event.clientY-rect.top-y)/scale};
}

function spray(tool,x,y){
  const water=tool==="pressure"||tool==="rinse";
  const kind=water?"drop":tool==="foam"||tool==="sponge"?"bubble":tool==="air"?"mist":"star";
  const count=reducedMotion.matches?0:water?6:3;
  for(let i=0;i<count;i++){
    const angle=Math.random()*Math.PI*2,speed=15+Math.random()*118;
    effects.push({
      x:x+(Math.random()-.5)*17,y:y+(Math.random()-.5)*12,
      vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-(water?28:14),
      life:1,decay:water?1.95:2.8,r:1+Math.random()*3,kind
    });
  }
  if(effects.length>145)effects.splice(0,effects.length-145);
}

function apply(point){
  if(!wash.brush(selected,point.x,point.y))return false;
  if(performance.now()-lastSpray>42){
    lastSpray=performance.now();
    spray(selected,point.x,point.y);
  }
  sound.work(selected);
  return true;
}

function blocked(){return comparison||finished||garage.open;}

function endStroke(){
  if(stroke && canvas.hasPointerCapture(stroke.id))canvas.releasePointerCapture(stroke.id);
  stroke=null;
  keyboard=false;
  sound.rest();
}

canvas.addEventListener("pointerdown",event=>{
  if(blocked() || stroke || event.button!==0)return;
  event.preventDefault();
  keyboard=false;
  cursor=localPoint(event);
  canvas.setPointerCapture(event.pointerId);
  stroke={id:event.pointerId,point:cursor,applied:performance.now()};
  if(apply(cursor))syncProgress();
});

canvas.addEventListener("pointermove",event=>{
  if(blocked() || (stroke && stroke.id!==event.pointerId))return;
  keyboard=false;
  cursor=localPoint(event);
  if(!stroke)return;
  const {x,y}=stroke.point;
  const deltaX=cursor.x-x,deltaY=cursor.y-y;
  const steps=Math.max(1,Math.ceil(Math.hypot(deltaX,deltaY)/11));
  let hit=false;
  for(let i=1;i<=steps;i++)hit=apply({x:x+deltaX*i/steps,y:y+deltaY*i/steps})||hit;
  stroke.point=cursor;
  stroke.applied=performance.now();
  if(hit)syncProgress();
  else sound.rest();
});

for(const event of ["pointerup","pointercancel","lostpointercapture"]){
  canvas.addEventListener(event,({pointerId,pointerType})=>{
    if(stroke?.id!==pointerId)return;
    endStroke();
    if(pointerType!=="mouse")cursor=null;
  });
}
canvas.addEventListener("pointerleave",()=>{if(!stroke)cursor=null;});
canvas.addEventListener("blur",()=>{endStroke();cursor=null;});
window.addEventListener("blur",endStroke);

const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
canvas.addEventListener("keydown",event=>{
  const move=keys[event.key];
  if(blocked() || (!move && event.code!=="Space"))return;
  event.preventDefault();
  if(!keyboard)cursor={x:300,y:190};
  keyboard=true;
  if(move){
    cursor.x=Math.max(24,Math.min(578,cursor.x+move[0]*13));
    cursor.y=Math.max(55,Math.min(323,cursor.y+move[1]*13));
  }else{
    sound.tap();
    if(apply(cursor))syncProgress();
    sound.rest();
  }
});

function drawEffects(dt){
  for(let i=effects.length-1;i>=0;i--){
    const item=effects[i];
    item.life-=dt*item.decay;
    if(item.life<=0){
      effects.splice(i,1);
      continue;
    }
    item.x+=item.vx*dt;
    item.y+=item.vy*dt;
    if(item.kind==="drop")item.vy+=127*dt;
    ctx.save();
    ctx.globalAlpha=item.life;
    if(item.kind==="star")sparkle(ctx,item.x,item.y,item.r*1.4,1);
    else if(item.kind==="bubble")inkPath(ctx,circle(item.x,item.y,item.r),"#f2fff1a4","#f9ffff",1);
    else if(item.kind==="mist")inkPath(ctx,`M${item.x} ${item.y} l${item.vx*.08} ${item.vy*.08}`,null,"#e7fafd",1.4);
    else inkPath(ctx,circle(item.x,item.y,item.r),"#76c9f3ce","#f6ffffac",.6);
    ctx.restore();
  }
}

function drawTool(){
  if(!cursor || blocked() || cursor.x<8 || cursor.x>596 || cursor.y<8 || cursor.y>338)return;
  const {x,y}=cursor;
  const size=brushSizes[selected];
  ctx.save();
  ctx.setLineDash([5,6]);
  inkPath(ctx,circle(x,y,size),null,stroke?"#fffef0ec":"#edfdf7a0",stroke?2:1.75);
  ctx.restore();
  if(!stroke && !keyboard)return;
  const side=x>carWidth*.78?-1:1;
  if(stroke && (selected==="pressure"||selected==="rinse"||selected==="air")){
    for(let i=-1;i<=1;i++){
      inkPath(ctx,`M${x+side*31} ${y+33} Q${x+side*13+i*8} ${y+13} ${x+i*10} ${y-3}`,
        null,selected==="air"?"#f0fffaaa":"#d4f5ffdf",i?1.5:2.8);
    }
  }
  ctx.drawImage(icons.get(selected),x+side*27-25,y+14,50,50);
}

function drawComparison(time,{width,height,scale,x,y}){
  const split=width*Number($("divider").value)/100;
  for(const [start,span,before] of [[0,split,true],[split,width-split,false]]){
    if(!span)continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect((start-x)/scale,-y/scale,span/scale,height/scale);
    ctx.clip();
    wash.paint(ctx,time,before);
    ctx.restore();
  }
  if(split>0 && split<width){
    const marker=(split-x)/scale;
    inkPath(ctx,`M${marker} ${(50-y)/scale} L${marker} ${(height-58-y)/scale}`,null,"#f7fff7",3.4);
    inkPath(ctx,circle(marker,200,9),"#e9f8ee","#6baba6",1.65);
  }
}

function frame(time){
  requestAnimationFrame(frame);
  const elapsed=time-lastFrame;
  if(elapsed<23 || !paintSpace.width || garage.open)return;
  lastFrame=time;
  if(stroke && time-stroke.applied>70 && ["pressure","rinse","foam","air"].includes(selected)){
    stroke.applied=time;
    if(apply(stroke.point))syncProgress();
  }
  if(stroke && time-stroke.applied>150)sound.rest();
  const {width,height,scale,density,x,y}=paintSpace;
  const animationTime=reducedMotion.matches?0:time;
  ctx.setTransform(density,0,0,density,0,0);
  ctx.clearRect(0,0,width,height);
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  if(comparison){
    drawComparison(animationTime,paintSpace);
  }else{
    wash.paint(ctx,animationTime);
    drawEffects(Math.min(.055,elapsed/1000));
    drawTool();
  }
  ctx.restore();
}

function washAudio(button){
  let audio,buffer,noise,enabled=false,enablePending=false;
  const sounds={
    pressure:[1350,.52,2.4],rinse:[1810,.4,1.5],foam:[620,.26,3.5],
    sponge:[370,.33,4.5],air:[3000,.27,1.4],towel:[240,.2,3],wax:[480,.17,2]
  };
  function melody(notes){
    if(!enabled)return;
    for(const [pitch,delay] of notes){
      const voice=audio.createOscillator(),fade=audio.createGain();
      const time=audio.currentTime+delay;
      voice.type="sine";
      voice.frequency.value=pitch;
      fade.gain.setValueAtTime(.0001,time);
      fade.gain.exponentialRampToValueAtTime(.038,time+.022);
      fade.gain.exponentialRampToValueAtTime(.0001,time+.21);
      voice.connect(fade).connect(audio.destination);
      voice.start(time);
      voice.stop(time+.22);
    }
  }
  function rest(){
    if(!noise)return;
    noise.gain.gain.setTargetAtTime(0,audio.currentTime,.018);
    noise.source.stop(audio.currentTime+.094);
    noise=null;
  }
  button.onclick=async()=>{
    if(enablePending)return;
    if(enabled){
      enabled=false;
      rest();
    }else{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      enablePending=true;
      try{
        audio ||= new Audio();
        await audio.resume();
        if(!buffer){
          buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
          const samples=buffer.getChannelData(0);
          let smooth=0;
          for(let i=0;i<samples.length;i++){
            const white=Math.random()*2-1;
            smooth=(smooth+white*.2)/1.2;
            samples[i]=white*.55+smooth*.45;
          }
        }
        enabled=true;
        melody([[640,0]]);
      }catch{
        enabled=false;
      }finally{
        enablePending=false;
      }
    }
    button.setAttribute("aria-pressed",String(enabled));
    button.setAttribute("aria-label",enabled?"소리 끄기":"소리 켜기");
    paintIcon(button.firstElementChild,enabled?"sound":"mute");
  };
  return {
    rest,
    work(tool){
      if(!enabled || noise?.tool===tool)return;
      rest();
      const [frequency,volume,q]=sounds[tool];
      const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
      source.buffer=buffer;
      source.loop=true;
      filter.type="bandpass";
      filter.frequency.value=frequency;
      filter.Q.value=q;
      gain.gain.value=0;
      gain.gain.setTargetAtTime(volume,audio.currentTime,.035);
      source.connect(filter).connect(gain).connect(audio.destination);
      source.start();
      noise={tool,source,gain};
    },
    tap(){melody([[550,0]]);},
    complete(){melody([[523,0],[659,.13],[784,.27],[1047,.43]]);}
  };
}

startWash(model,color);
resize();
new ResizeObserver(resize).observe(bay);
requestAnimationFrame(frame);
