const dotonboriStops = {
  west:{x:.107,jp:"湊町",ko:"미나토마치 리버플레이스",note:"잔잔해진 강물 위로 미나토마치의 불빛이 길게 늘어져요."},
  ebisu:{x:.344,jp:"戎橋",ko:"에비스바시",note:"다리 아래를 지나자 글리코상의 푸른빛이 수면에 펼쳐져요.",bridge:true},
  dock:{x:.616,jp:"太左衛門橋船着場",ko:"다자에몬바시 선착장",note:"노란 관람차 아래 선착장으로 돌아가는 중이에요."},
  aiau:{x:.783,jp:"相合橋",ko:"아이아우바시",note:"아이아우바시의 낮은 난간이 머리 위로 스쳐 가요.",bridge:true},
  nippon:{x:.948,jp:"日本橋",ko:"닛폰바시",note:"닛폰바시 앞에서 배가 천천히 방향을 틀어요.",bridge:true}
};
const cruiseItinerary = ["dock","aiau","nippon","aiau","dock","ebisu","west","ebisu","dock"];

function createDotonboriRiver({onWaypoint,onLeave,sound}) {
  const stage=document.getElementById("river-stage");
  const panorama=document.getElementById("river-panorama");
  const water=document.getElementById("river-water");
  const boat=document.getElementById("river-vessel");
  const passing=document.getElementById("river-passing");
  const shipShadow=document.getElementById("river-shadow");
  const location=document.getElementById("river-location");
  const description=document.getElementById("river-description");
  const meter=document.getElementById("river-progress");
  const pauseButton=document.getElementById("river-pause");
  const viewButton=document.getElementById("river-view");
  const endButton=document.getElementById("river-leave");
  const context=water.getContext("2d");
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  let state=null;
  let metrics={width:0,height:0,content:0};
  let animation=0;
  function paintPassengers() {
    const seats=document.getElementById("river-passengers");
    const deck=seats.getContext("2d");
    const portrait=document.createElement("canvas");
    portrait.width=112;
    portrait.height=130;
    deck.clearRect(0,0,seats.width,seats.height);
    [streetStyles[0],travelerStyle,streetStyles[5],streetStyles[1],streetStyles[4]].forEach((style,i)=>{
      const guide=i===4;
      paintDotonboriPerson(portrait,style,{face:i%2?"right":"down",pose:i===3?"photo":""});
      deck.drawImage(portrait,22,5,68,83,guide?542:127+i*73,guide?62:92,43,45);
    });
  }
  paintPassengers();

  function resize() {
    if(!state)return;
    const width=stage.clientWidth,height=stage.clientHeight;
    const content=Math.max(width*2.6,height*2.92);
    panorama.style.width=content+"px";
    const resolution=Math.min(1.6,window.devicePixelRatio||1);
    water.width=Math.round(width*resolution);
    water.height=Math.round(height*resolution);
    context.setTransform(resolution,0,0,resolution,0,0);
    metrics={width,height,content};
  }
  window.addEventListener("resize",resize);
  function updateLabel(key) {
    const place=dotonboriStops[key];
    location.textContent=place.jp;
    description.textContent=place.note;
    stage.dataset.stop=key;
  }
  function paintWater(time,x,direction,active) {
    const {width:w,height:h}=metrics;
    context.clearRect(0,0,w,h);
    const surface=h*.67;
    for(let i=0;i<37;i++){
      const p=(i*12907%991)/991;
      const lineY=surface+(h-surface)*p;
      const drift=motion.matches?0:Math.sin(time/780+i)*13;
      const lineX=(i*137%Math.round(w))+drift;
      const len=7+(i*11%48)*p;
      context.beginPath();
      context.moveTo(lineX,lineY);
      context.quadraticCurveTo(lineX+len*.48,lineY-1.7,lineX+len,lineY+.55);
      context.strokeStyle=i%5===0?"#fed2a26b":i%3===0?"#eb97b550":"#8bceef58";
      context.lineWidth=i%3===0?1.4:.75;
      context.stroke();
    }
    if(!active)return;
    const stern=x-direction*Math.min(w*.26,101);
    for(let i=0;i<9;i++){
      const t=motion.matches?i/10:(time*.00037+i/9)%1;
      const sx=stern-direction*(9+t*w*.41);
      const sy=h*(.811+t*.019);
      context.beginPath();
      context.moveTo(sx,sy);
      context.quadraticCurveTo(sx-direction*(13+t*11),sy+2+t*14,sx-direction*(27+t*26),sy+3+t*23);
      context.strokeStyle=`rgba(197,239,232,${(1-t)*.64})`;
      context.lineWidth=1.3+(1-t);
      context.stroke();
    }
  }
  function finishJourney() {
    state.arrived=true;
    stage.classList.add("arrived");
    pauseButton.hidden=true;
    endButton.textContent="선착장에 내리기";
    description.textContent="다자에몬바시 선착장에 도착했어요.";
    updateMeter();
    if(document.activeElement===pauseButton)endButton.focus({preventScroll:true});
  }
  function updateMeter() {
    meter.value=state.arrived?cruiseItinerary.length-1:state.leg+state.progress;
  }
  function render(now) {
    if(!state)return;
    const dt=state.time?Math.min(85,now-state.time):0;
    state.time=now;
    if(!state.paused&&!state.arrived){
      state.elapsed+=dt;
      const time=state.durations[state.leg];
      state.progress=clamp(state.elapsed/time,0,1);
      if(state.progress===1){
        const key=cruiseItinerary[state.leg+1];
        onWaypoint(key);
        updateLabel(key);
        state.elapsed=0;
        if(state.leg===cruiseItinerary.length-2)finishJourney();
        else {state.leg++;state.progress=0;}
      }
    }
    updateMeter();
    const start=cruiseItinerary[state.leg];
    const end=cruiseItinerary[state.leg+1];
    const a=dotonboriStops[start].x,b=dotonboriStops[end].x;
    const direction=b>=a?1:-1;
    const t=state.progress;
    const eased=t*t*(3-2*t);
    const {width,height,content}=metrics;
    const position=motion.matches?(t<.5?a:b):a+(b-a)*eased;
    const camera=clamp(position*content-width*.50,0,content-width);
    const shipX=clamp(position*content-camera,width*.25,width*.75);
    panorama.style.transform=`translate3d(${-camera}px,0,0)`;
    boat.style.left=shipX+"px";
    boat.dataset.direction=direction<0?"west":"east";
    stage.dataset.heading=boat.dataset.direction;
    const crossing=dotonboriStops[end].bridge&&!state.arrived ? Math.max(0,1-Math.abs(t-.84)*9) : 0;
    shipShadow.style.opacity=motion.matches?0:crossing*.76;
    const ambientTime=motion.matches?0:now-state.started;
    if(!motion.matches){
      const ambient=(.59+(ambientTime/31500)%1)%1;
      passing.style.left=(content*(1-ambient)-camera)+"px";
    }else passing.style.left=width*.85+"px";
    paintWater(ambientTime,shipX,direction,!state.arrived&&!state.paused);
    if(height>0)animation=requestAnimationFrame(render);
  }

  function begin() {
    if(state)return;
    const reduced=motion.matches;
    const durations=cruiseItinerary.slice(1).map((id,i)=>{
      const delta=Math.abs(dotonboriStops[id].x-dotonboriStops[cruiseItinerary[i]].x);
      return reduced?850:1350+delta*14500;
    });
    state={leg:0,progress:0,elapsed:0,durations,paused:false,arrived:false,time:0,started:performance.now()};
    stage.hidden=false;
    stage.classList.remove("arrived","aboard","paused");
    endButton.textContent="선착장으로 돌아가기";
    pauseButton.textContent="잠시 멈추기";
    pauseButton.hidden=false;
    pauseButton.setAttribute("aria-pressed","false");
    viewButton.textContent="선상 시점";
    viewButton.setAttribute("aria-pressed","false");
    meter.max=cruiseItinerary.length-1;
    meter.value=0;
    updateLabel("dock");
    description.textContent="노란 관람차를 뒤로하고 닛폰바시 쪽으로 출발해요.";
    resize();
    onWaypoint("dock");
    animation=requestAnimationFrame(render);
    viewButton.focus({preventScroll:true});
  }
  function leave() {
    if(!state)return;
    cancelAnimationFrame(animation);
    const completed=state.arrived;
    state=null;
    stage.hidden=true;
    onLeave(completed);
  }
  pauseButton.onclick=()=>{
    if(!state||state.arrived)return;
    state.paused=!state.paused;
    stage.classList.toggle("paused",state.paused);
    pauseButton.textContent=state.paused?"다시 출발":"잠시 멈추기";
    pauseButton.setAttribute("aria-pressed",String(state.paused));
    sound.setScene(state.paused?"water":"boat");
    sound.play("click");
  };
  viewButton.onclick=()=>{
    if(!state)return;
    const aboard=stage.classList.toggle("aboard");
    viewButton.textContent=aboard?"강바깥 시점":"선상 시점";
    viewButton.setAttribute("aria-pressed",String(aboard));
    sound.play("click");
  };
  endButton.onclick=leave;
  document.addEventListener("keydown",event=>{
    if(state&&event.key==="Escape"){event.preventDefault();leave();}
  });
  return {begin,leave,get active(){return Boolean(state);}};
}
