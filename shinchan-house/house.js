const houseRooms = {
  front: {
    ko:"집 앞", jp:"家の前", tint:"#6483ad", floor:[83,95], neighbors:["entry","street"],
    spots:[
      {door:"entry",label:"현관으로",pin:[75,64],foot:[77,83],gate:[67,57,90,83.5]},
      {door:"street",label:"골목으로",pin:[86,93],foot:[84,93]}
    ]
  },
  yard: {
    ko:"마당", jp:"庭", tint:"#4b875b", neighbors:["living"],
    spots:[
      {id:"dog",label:"흰둥이",pin:[41,74],foot:[43,88]},
      {door:"living",label:"거실 미닫이문",pin:[75,63],foot:[77,81]}
    ]
  },
  entry: {
    ko:"현관", jp:"玄関", tint:"#478cac", neighbors:["front","living","kitchen"],
    spots:[
      {id:"shoes",label:"작은 신발",pin:[19,84],foot:[23,86]},
      {id:"phone",label:"집 전화기",pin:[83,37],foot:[76,82]},
      {door:"living",label:"거실로",pin:[37,44],foot:[36,82]},
      {door:"kitchen",label:"부엌으로",pin:[54,30],foot:[54,81]},
      {door:"front",label:"집 앞으로",pin:[76,94],foot:[79,93]}
    ]
  },
  living: {
    ko:"거실", jp:"居間", tint:"#87a170", neighbors:["entry","kitchen","yard"],
    spots:[
      {id:"tv",label:"텔레비전",pin:[16,39],foot:[22,83]},
      {id:"snack",label:"초코비",pin:[87,80],foot:[83,86]},
      {door:"yard",label:"마당으로",pin:[53,42],foot:[49,80]},
      {door:"entry",label:"현관으로",pin:[18,94],foot:[16,93]},
      {door:"kitchen",label:"부엌으로",pin:[86,93],foot:[87,93]}
    ]
  },
  kitchen: {
    ko:"부엌", jp:"台所", tint:"#709b92", neighbors:["entry","living","tatami"],
    spots:[
      {id:"curry",label:"카레 냄비",pin:[20,43],foot:[26,81]},
      {id:"fridge",label:"냉장고 메모",pin:[83,42],foot:[77,81]},
      {door:"entry",label:"현관으로",pin:[17,93],foot:[17,93]},
      {door:"living",label:"거실로",pin:[47,94],foot:[46,92]},
      {door:"tatami",label:"다다미방으로",pin:[81,88],foot:[82,91]}
    ]
  },
  tatami: {
    ko:"다다미방", jp:"和室", tint:"#ab8292", neighbors:["kitchen"],
    spots:[
      {id:"toys",label:"장난감 바구니",pin:[25,71],foot:[27,84]},
      {id:"futon",label:"접어 둔 이불",pin:[82,56],foot:[74,81]},
      {door:"kitchen",label:"부엌으로",pin:[80,93],foot:[79,93]}
    ]
  },
  street: {
    ko:"집 앞 골목", jp:"路地", tint:"#557eab", neighbors:["front"],
    spots:[
      {id:"car",label:"아빠 자동차",pin:[43,56],foot:[46,85]},
      {door:"front",label:"집 앞으로",pin:[87,49],foot:[82,82]}
    ]
  }
};

const houseFinds = {
  dog:"흰둥이와 공놀이",
  shoes:"나란히 놓인 신발",
  phone:"전화기에 남은 메모",
  tv:"텔레비전 채널 돌리기",
  snack:"별 모양 초코비",
  curry:"보글보글 카레",
  fridge:"냉장고 쪽지",
  toys:"장난감 정리",
  futon:"다다미에 이불 펴기",
  car:"집 앞 초록 자동차"
};

function moveAroundHouse({stage,player,target,onNearby,onArrive,blocked}) {
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const vectors={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
  const keys={ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right",ArrowUp:"up",w:"up",ArrowDown:"down",s:"down"};
  const pressed=new Set();
  const fingers=new Map();
  const position={x:47,y:91,face:"up"};
  let spots=[],floor=[79,95],gateSpot,goal=null,walked=0,recentStep=0,priorTime,rendered="";
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const bounds=()=>({width:Math.max(1,stage.clientWidth),height:Math.max(1,stage.clientHeight)});
  let lastNear;
  function gateAt(x,y) {
    if(!gateSpot)return;
    const [left,top,right,bottom]=gateSpot.gate;
    if(x>=left && x<=right && y>=top && y<=bottom)return gateSpot;
  }
  function near() {
    const {width,height}=bounds();
    return spots.map(spot=>[spot,Math.hypot((spot.foot[0]-position.x)*width/100,(spot.foot[1]-position.y)*height/100)])
      .sort((a,b)=>a[1]-b[1]).find(([,distance])=>distance <= 32)?.[0] || null;
  }
  function update(force=false) {
    player.style.left=position.x+"%";
    player.style.top=position.y+"%";
    player.style.setProperty("--depth",(position.y-80)/14);
    const current=near();
    if(current!==lastNear || force){
      lastNear=current;
      onNearby(current);
    }
  }
  function clear() {goal=null;target.hidden=true;}
  function go(x,y,spot) {
    if(blocked())return;
    goal={x:clamp(x,7,93),y:clamp(y,...floor),spot};
    target.style.left=goal.x+"%";
    target.style.top=goal.y+"%";
    target.hidden=false;
  }
  function walkTo(spot) {
    if(blocked())return;
    if(!spot.gate && near()===spot && !goal) {onArrive(spot);return;}
    go(...spot.foot,spot);
  }
  function stop() {
    clear();pressed.clear();fingers.clear();
    for(const button of document.querySelectorAll(".direction.held"))button.classList.remove("held");
  }
  function place(roomSpots,x,y,face,walkable=[79,95]) {
    stop();
    spots=roomSpots;
    gateSpot=spots.find(spot=>spot.gate);
    floor=walkable;
    position.x=x;position.y=clamp(y,...floor);
    position.face=face;
    update(true);
  }
  function paint(now,moving) {
    const phase=moving&&!reduced.matches?walked/7.1:0;
    const blink=!moving&&!reduced.matches&&now%5100>4950;
    const key=`${position.face}:${Math.floor(phase*7)}:${blink}`;
    if(key!==rendered){
      rendered=key;
      paintHouseVisitor(player,position.face,phase,blink);
    }
  }
  function step(now) {
    const dt=Math.min(.045,(now-(priorTime||now))/1000);
    priorTime=now;
    let moving=false;
    if(!blocked()){
      const {width,height}=bounds();
      const plane=new Set([...pressed].map(key=>keys[key]));
      fingers.forEach(item=>plane.add(item.direction));
      let dx=Number(plane.has("right"))-Number(plane.has("left"));
      let dy=Number(plane.has("down"))-Number(plane.has("up"));
      if(dx||dy)clear();
      if(goal){dx=(goal.x-position.x)*width/100;dy=(goal.y-position.y)*height/100;}
      const gap=Math.hypot(dx,dy);
      if(gap){
        const distance=dt*165;
        const arrival=goal && gap<=distance;
        const nextX=arrival?goal.x:clamp(position.x+dx/gap*distance/width*100,7,93);
        const nextY=arrival?goal.y:clamp(position.y+dy/gap*distance/height*100,...floor);
        moving=nextX!==position.x||nextY!==position.y;
        if(moving){
          position.face=Math.abs(dx)>Math.abs(dy)*.85?(dx>0?"right":"left"):(dy>0?"down":"up");
          walked+=Math.hypot((nextX-position.x)*width/100,(nextY-position.y)*height/100);
          position.x=nextX;position.y=nextY;
          if(walked-recentStep>39){onFootstep();recentStep=walked;}
          update();
        }
        const enteredGate=moving && gateAt(nextX,nextY);
        if(enteredGate || arrival){
          const destination=enteredGate || goal.spot;
          clear();
          if(destination)onArrive(destination);
        }
      }else if(goal){
        const destination=goal.spot;
        clear();
        if(destination)onArrive(destination);
      }
    }
    paint(now,moving);
    requestAnimationFrame(step);
  }
  let onFootstep=()=>{};
  document.addEventListener("keydown",event=>{
    if(blocked()||event.ctrlKey||event.altKey||event.metaKey)return;
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(keys[key]){
      event.preventDefault();pressed.add(key);
    }else if((key==="e" || (key==="Enter"&&!event.target.closest("button,a"))) && !event.repeat){
      const current=near();
      if(current){event.preventDefault();onArrive(current);}
    }
  });
  document.addEventListener("keyup",event=>pressed.delete(event.key.length===1?event.key.toLowerCase():event.key));
  window.addEventListener("blur",stop);
  window.addEventListener("resize",()=>update(true));
  stage.addEventListener("click",event=>{
    if(blocked()||event.target.closest("button"))return;
    const rect=stage.getBoundingClientRect();
    const x=(event.clientX-rect.left)/rect.width*100;
    const y=(event.clientY-rect.top)/rect.height*100;
    const entrance=gateAt(x,y);
    if(entrance)walkTo(entrance);
    else if(y>74)go(x,y);
  });
  document.querySelectorAll(".direction").forEach(button=>{
    const direction=button.dataset.direction;
    button.addEventListener("pointerdown",event=>{
      if(blocked()||event.button!==0)return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      fingers.set(event.pointerId,{direction,start:walked});
      button.classList.add("held");
      clear();
    });
    ["pointerup","pointercancel","lostpointercapture"].forEach(type=>button.addEventListener(type,event=>{
      const finger=fingers.get(event.pointerId);
      if(!finger)return;
      fingers.delete(event.pointerId);
      button.classList.remove("held");
      if(type==="pointerup" && walked-finger.start<7 && !fingers.size && !pressed.size){
        const [dx,dy]=vectors[direction];
        go(position.x+dx*6,position.y+dy*4);
      }
    }));
    button.addEventListener("click",event=>{
      if(event.detail||blocked())return;
      const [dx,dy]=vectors[direction];
      go(position.x+dx*6,position.y+dy*4);
    });
  });
  requestAnimationFrame(step);
  return {place,walkTo,near,stop,setFootstep(fn){onFootstep=fn;}};
}
