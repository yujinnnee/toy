window.createDotonboriWalk = ({ view, street, landmarks, sound, enter, blocked }) => {
  const avatar = document.getElementById("traveler");
  const ctx = avatar.getContext("2d");
  const action = document.getElementById("interact");
  const hint = document.getElementById("walk-status");
  const location = document.getElementById("location");
  const indicator = document.getElementById("destination");
  const route = document.getElementById("walk-map");
  const controls = [...document.querySelectorAll("[data-direction]")];
  const buttons = landmarks.map(place => document.querySelector(`.place[data-id="${place.id}"]`));
  const keys = {ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right",ArrowUp:"up",w:"up",ArrowDown:"down",s:"down"};
  const heldKeys = new Set();
  const heldPointers = new Map();
  const vectors = {left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
  const lane = {min:.758,max:.88,door:.776};
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const player = {x:0,y:0,face:"down",distance:0};
  let priorWidth = 0, priorHeight = 0, target, nearby, previousTime, running = true;
  let paintKey = "", lastStep = 0, groundPointer, lastGroundDrag = -Infinity;
  let camera = 0;
  const clamp = (x,min,max) => Math.min(max,Math.max(min,x));
  const width = () => street.clientWidth;
  const height = () => street.clientHeight;
  const xFor = place => width() * place.x / 100;
  const stride = () => Math.min(235, view.clientWidth * .57);
  const nearDistance = () => Math.min(66, view.clientWidth * .155);
  const checkNear = () => landmarks.find(place => Math.abs(xFor(place)-player.x) < nearDistance() && Math.abs(player.y-height()*lane.door) < height()*.055);

  function shape(color,stroke,trace,lineWidth=2.4) {
    ctx.beginPath();
    trace();
    if (color) { ctx.fillStyle=color; ctx.fill(); }
    if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=lineWidth; ctx.stroke(); }
  }
  const ellipse = (x,y,a,b,c,s) => shape(c,s,()=>ctx.ellipse(x,y,a,b,0,0,Math.PI*2));
  const line = (points,color,weight) => shape(null,color,()=>{
    ctx.moveTo(...points[0]); points.slice(1).forEach(point=>ctx.lineTo(...point));
  },weight);

  function draw(moving) {
    const phase = moving && !motion.matches ? player.distance / 8 : 0;
    const refreshKey = `${player.face}/${moving ? Math.floor(phase*6) : "idle"}`;
    if (refreshKey === paintKey) return;
    paintKey = refreshKey;
    const back = player.face==="up", side = ["left","right"].includes(player.face);
    const outline = "#352c43", skin="#ffceb3";
    const kick = Math.sin(phase) * (side?8:5) * Number(moving && !motion.matches);
    ctx.clearRect(0,0,112,130);
    ctx.lineCap="round";ctx.lineJoin="round";
    ellipse(56,115,29,7,"#2218386e");
    ctx.save();
    if(player.face==="left"){ctx.translate(112,0);ctx.scale(-1,1);}
    ctx.translate(0,moving && !motion.matches ? -Math.abs(Math.sin(phase))*2.8 : 0);
    const legs=side?[[48,89],[63,87]]:[[47,88],[64,88]];
    legs.forEach(([x,y],index)=>{
      const shift=kick*(index ? 1 : -1);
      line([[x,y],[x+shift*.6,104],[x+shift,108]],outline,12);
      line([[x,y],[x+shift*.6,103]],index?"#657b8b":"#526677",7.8);
      ellipse(x+shift+(side?3:0),109,side?9:7,4.7,"#fff1ce",outline);
    });
    const reach = kick*.66;
    line([[37,66],[31+(side?reach:0),80],[31+(side?reach:0),85]],outline,12);
    line([[37,66],[31+(side?reach:0),80]],"#df7882",8.1);
    ellipse(31+(side?reach:0),85,4.6,5.1,skin,outline);
    shape(back?"#dc7883":"#f8959a",outline,()=>{
      ctx.moveTo(46,56);ctx.quadraticCurveTo(33,59,34,81);ctx.quadraticCurveTo(36,91,52,92);
      ctx.quadraticCurveTo(75,94,76,83);ctx.quadraticCurveTo(79,59,64,56);ctx.closePath();
    });
    line([[43,65],[53,69],[65,64]],"#ffe1bb",5);
    if(!back) line([[48,65],[59,79],[66,86]],"#76524b",2.6);
    shape("#8fc4af",outline,()=>{
      const x=back?45:side?38:62;
      ctx.roundRect(x,back?68:77,back?21:15,back?18:12,4);
    },1.8);
    if(back){line([[49,74],[60,74]],"#e7f7d6",2);}
    line([[71,67],[77+(side?-reach:0),80],[77+(side?-reach:0),85]],outline,12);
    line([[71,67],[77+(side?-reach:0),80]],"#f09a9f",8.2);
    ellipse(77+(side?-reach:0),85,4.6,5.1,skin,outline);
    ellipse(56,39,23,22,"#705168",outline);
    if(!back){
      ellipse(side?64:56,43,side?17:20,16,skin,outline);
      ellipse(side?72:48,42,2,3.1,outline);
      if(!side)ellipse(64,42,2,3.1,outline);
      ellipse(side?75:43,48,3.1,1.7,"#f5969b");
      if(!side)ellipse(69,48,3.1,1.7,"#f5969b");
      shape(null,"#9a5961",()=>ctx.arc(side?75:56,47,3.1,.16,Math.PI-.16),1.7);
      if(side)ellipse(55,44,5,5.6,skin,outline);
    }
    shape("#fff0c7",outline,()=>{
      ctx.moveTo(26,30);ctx.quadraticCurveTo(29,23,36,25);ctx.bezierCurveTo(36,-2,78,0,77,25);
      ctx.quadraticCurveTo(91,24,89,31);ctx.quadraticCurveTo(85,39,56,35);ctx.quadraticCurveTo(26,39,26,30);
    });
    line([[39,23],[55,27],[74,23]],"#d78288",4);
    shape(null,"#fff9e4",()=>{ctx.moveTo(45,13);ctx.quadraticCurveTo(50,8,59,8);},2.5);
    ctx.restore();
  }

  function update() {
    const wanted=clamp(player.x-view.clientWidth*.48,0,width()-view.clientWidth);
    camera=wanted;
    view.scrollLeft=wanted;
    avatar.style.left=player.x+"px";
    avatar.style.top=player.y+"px";
    route.style.setProperty("--position",`${100*player.x/width()}%`);
    nearby=checkNear();
    if (!running) return;
    const area=landmarks.reduce((closest,place)=>Math.abs(xFor(place)-player.x)<Math.abs(xFor(closest)-player.x)?place:closest);
    if (location.textContent!==area.jp) location.textContent=area.jp;
    const text=target ? (target.place ? `${target.place.ko} 앞으로 걷는 중` : "돌길을 따라 걷는 중") : nearby ? `${nearby.ko} 앞에 도착했어요` : "방향키 또는 돌길 터치·드래그";
    if(hint.textContent!==text) hint.textContent=text;
    action.disabled=!nearby;
    action.textContent=nearby ? `${nearby.ko} 들르기` : "가게에 다가가기";
    buttons.forEach((button,i)=>{
      const place=landmarks[i];
      const visibleX=xFor(place)-camera;
      button.tabIndex=(visibleX>=10 && visibleX<=view.clientWidth-10)?0:-1;
      button.classList.toggle("near",place===nearby);
    });
  }

  function resize() {
    const w=width(),h=height();
    player.x=priorWidth ? player.x/priorWidth*w : w*.028;
    player.y=priorHeight ? player.y/priorHeight*h : h*.821;
    if (target && priorWidth && priorHeight) {
      target.x=target.x/priorWidth*w;
      target.y=target.y/priorHeight*h;
    }
    priorWidth=w; priorHeight=h;
    if (running) update();
  }
  function clearTarget() { target=null; indicator.hidden=true; }
  function goTo(x,y,place,opener) {
    if (!running || blocked()) return;
    target={x:clamp(x,22,width()-22),y:clamp(y,height()*lane.min,height()*lane.max),place,opener};
    player.face = y<player.y ? "up" : "down";
    indicator.style.left=target.x+"px";
    indicator.style.top=target.y+"px";
    indicator.hidden=false;
  }
  function approach(place, opener) {
    if (nearby === place && !target) { enter(place,opener); return; }
    goTo(xFor(place),height()*lane.door,place,opener);
  }
  function move() {
    const directions = new Set([...heldKeys].map(key=>keys[key]));
    heldPointers.forEach(press=>directions.add(press.direction));
    const dx=Number(directions.has("right"))-Number(directions.has("left"));
    const dy=Number(directions.has("down"))-Number(directions.has("up"));
    return dx || dy ? [dx,dy] : groundPointer?.vector || [0,0];
  }
  function step(now) {
    const dt=Math.min(.044,(now-(previousTime||now))/1000);
    previousTime=now;
    if(running && !blocked() && width()){
      let [dx,dy]=move();
      const directed=dx||dy;
      if(directed) clearTarget();
      if(target) {dx=target.x-player.x;dy=target.y-player.y;}
      const gap=Math.hypot(dx,dy);
      const distance=Math.min(target?gap:Infinity,stride()*dt);
      let moving=false;
      if(gap && distance){
        const nextX=clamp(player.x+dx/gap*distance,22,width()-22);
        const nextY=clamp(player.y+dy/gap*distance,height()*lane.min,height()*lane.max);
        const traveled=Math.hypot(nextX-player.x,nextY-player.y);
        moving=traveled>.02;
        if(moving){
          player.face=Math.abs(dx)>.8*Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");
          player.distance+=traveled;
          player.x=nextX;player.y=nextY;
          if (player.distance-lastStep>44){sound.play("step");lastStep=player.distance;}
        }
      }
      if(target && gap<=distance+.02){
        const arrived=target;
        player.face=arrived.place?"up":player.face;
        clearTarget();
        update();
        if (arrived.place) enter(arrived.place,arrived.opener);
      } else if(moving || directed || target) update();
      draw(moving);
    }
    requestAnimationFrame(step);
  }
  document.addEventListener("keydown",event=>{
    if(!running || blocked() || event.metaKey || event.ctrlKey || event.altKey) return;
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(keys[key]){
      event.preventDefault();
      heldKeys.add(key);
      if(!event.repeat && !target) {
        const [dx,dy]=move();
        player.face=dx ? (dx>0?"right":"left") : (dy>0?"down":"up");
      }
    } else if(key==="e" || (key==="Enter" && !event.target.closest("button,a"))){
      if(!event.repeat && nearby){event.preventDefault();enter(nearby,action);}
    }
  });
  document.addEventListener("keyup",event=>heldKeys.delete(event.key.length===1?event.key.toLowerCase():event.key));
  function stop() {
    heldKeys.clear();
    heldPointers.clear();
    groundPointer=null;
    controls.forEach(button=>{button.classList.remove("held");});
    clearTarget();
    if(running && !blocked()) update();
  }
  window.addEventListener("blur",stop);
  controls.forEach(button=>{
    const direction=button.dataset.direction;
    button.addEventListener("pointerdown",event=>{
      if(event.button!==0 || blocked() || !running) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      heldPointers.set(event.pointerId,{direction,start:player.distance});
      button.classList.add("held");
      if(target) clearTarget();
    });
    const release=event=>{
      const press=heldPointers.get(event.pointerId);
      if(!press) return;
      heldPointers.delete(event.pointerId);
      button.classList.remove("held");
      if(event.type==="pointerup" && !heldKeys.size && !heldPointers.size && player.distance-press.start<8){
        const [dx,dy]=vectors[direction];
        goTo(player.x+dx*28,player.y+dy*23);
      }
    };
    ["pointerup","pointercancel","lostpointercapture"].forEach(event=>button.addEventListener(event,release));
    button.addEventListener("click",event=>{
      if(event.detail || blocked() || !running) return;
      const [dx,dy]=vectors[direction];
      goTo(player.x+dx*34,player.y+dy*25);
    });
  });
  function onPavement(event) {
    const bounds=view.getBoundingClientRect();
    const x=event.clientX-bounds.left,y=event.clientY-bounds.top;
    return y>=height()*.70 && y<=height()*.93 && {x,y};
  }
  view.addEventListener("pointerdown",event=>{
    if (!running || blocked() || event.button!==0 || !event.isPrimary || event.target.closest("button") || !onPavement(event)) return;
    groundPointer={id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  view.addEventListener("pointermove",event=>{
    if (groundPointer?.id!==event.pointerId) return;
    const dx=event.clientX-groundPointer.x,dy=event.clientY-groundPointer.y;
    const gap=Math.hypot(dx,dy);
    if (!groundPointer.drag && gap>=12) {
      view.setPointerCapture(event.pointerId);
      groundPointer.drag=true;
      clearTarget();
    }
    if (groundPointer.drag) groundPointer.vector=gap>=7?[dx,dy]:[0,0];
  });
  for(const type of ["pointerup","pointercancel","lostpointercapture"])view.addEventListener(type,event=>{
    if (groundPointer?.id!==event.pointerId) return;
    if (groundPointer.drag) lastGroundDrag=performance.now();
    groundPointer=null;
  });
  view.addEventListener("click",event=>{
    if (!running || blocked() || !event.detail || event.target.closest("button") || performance.now()-lastGroundDrag<240) return;
    const point=onPavement(event);
    if (point) goTo(point.x+view.scrollLeft,point.y);
  });
  action.onclick=()=>{if(nearby && running && !blocked()) enter(nearby,action);};
  window.addEventListener("resize",resize);
  resize();
  draw(false);
  requestAnimationFrame(step);
  return {
    approach,stop,
    pause(){stop();running=false;},
    resume(percent){
      running=true;
      if (percent!==undefined) {player.x=width()*percent;player.y=height()*.821;}
      update();
      draw(false);
    },
    get camera(){return camera;},
    get x(){return player.x;}
  };
};
