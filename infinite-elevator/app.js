const $=id=>document.getElementById(id);
const cabin=$("cabin"), world=$("world"), canvas=$("world-fx"), ctx=canvas.getContext("2d");
const image=$("landscape"), action=$("interact"), note=$("discovery"), journal=$("journal");
const shutters=[...cabin.querySelectorAll(".door")];
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const audio=liftSound($("sound"));
const storage=journeyStore("toy.infinite-elevator.explored",[]);
const previous=storage.read();
const visited=new Set(Array.isArray(previous)?previous.filter(id=>allStops.some(stop=>stop.id===id)):[]);
const cache=new Map();
const keys=new Map();
const view={width:1,height:1,density:1,x:0,y:0,imageWidth:2,imageHeight:3};
let current=stops.find(room=>room.number==="1")||stops[0], shown=null, state="closed", destination=null, randomRide=false;
let enteredAt=0, activatedAt=-Infinity, count=0, noticeTimer=0, lastDraw=0;

for(const icon of document.querySelectorAll("[data-icon]"))drawLiftIcon(icon,icon.dataset.icon);
for(const room of [...stops].reverse()){
  const button=document.createElement("button");
  button.type="button";
  button.dataset.floor=room.number;
  button.textContent=room.number;
  button.setAttribute("aria-label",`${room.number}층 이동`);
  button.addEventListener("click",()=>travel(room));
  keys.set(room,button);
  $("floor-buttons").append(button);
}

function locked(){
  return state!=="closed"&&state!=="open";
}

function reveal(value){
  note.textContent=value;
  note.hidden=false;
  $("status").textContent=value;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>{note.hidden=true;},3250);
}

function readyWorld(room,highPriority=false){
  const ready=cache.get(room);
  if(ready)return ready;
  const backdrop=new Image();
  backdrop.decoding="async";
  backdrop.fetchPriority=highPriority?"high":"low";
  backdrop.src=`assets/${room.id}.webp`;
  const loading=backdrop.decode().then(()=>backdrop).catch(error=>{
    cache.delete(room);
    throw error;
  });
  cache.set(room,loading);
  return loading;
}

function showFloor(room,direction=""){
  $("floor").value=room.number;
  $("direction").textContent=direction;
}

function refresh(){
  cabin.dataset.state=state;
  world.inert=state!=="open";
  action.disabled=state!=="open";
  const lock=locked();
  for(const [room,button] of keys){
    button.disabled=lock;
    button.classList.toggle("destination",lock&&destination===room&&!randomRide);
    if(room===current)button.setAttribute("aria-current","location");
    else button.removeAttribute("aria-current");
  }
  $("open").disabled=state!=="closed";
  $("close").disabled=state!=="open";
  $("catalogue").disabled=lock;
  $("random").disabled=lock;
  $("random").classList.toggle("destination",lock&&randomRide);
  audio.set(state==="open"?current:null,state==="moving");
}

function phase(next){
  state=next;
  refresh();
}

const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));

async function slide(open){
  phase(open?"opening":"closing");
  audio.door(open);
  cabin.classList.toggle("opened",open);
  const transitions=shutters.flatMap(panel=>panel.getAnimations());
  await Promise.allSettled(transitions.map(animation=>animation.finished));
  phase(open?"open":"closed");
}

function markVisited(){
  if(visited.has(current.id))return;
  visited.add(current.id);
  storage.write([...visited]);
}

async function setExhibit(room,backdrop){
  if(shown===room)return;
  shown=room;
  count=0;
  world.classList.remove("crooked");
  activatedAt=-Infinity;
  enteredAt=performance.now();
  note.hidden=true;
  view.imageWidth=backdrop.naturalWidth;
  view.imageHeight=backdrop.naturalHeight;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  image.src=backdrop.src;
  image.alt=room.name;
  $("world-floor").textContent=room.number;
  $("world-name").textContent=room.name;
  $("interact-label").textContent=room.action;
  cabin.style.setProperty("--lighting",room.color);
  placeObject();
  await image.decode().catch(()=>{});
}

function itinerary(from,to){
  const origin=allStops.indexOf(from), target=allStops.indexOf(to);
  if(origin===target)return [];
  const stride=target>origin?1:-1;
  const steps=[];
  for(let i=origin+stride;i!==target+stride;i+=stride)steps.push(allStops[i]);
  return steps;
}

async function travel(room,random=false){
  if(locked()||(room===current&&state==="open"))return;
  const from=current, steps=itinerary(from,room);
  destination=room;
  randomRide=random;
  $("sign").textContent="층 버튼을 누르면 이동해요.";
  audio.key();
  const prepared=readyWorld(room,true).catch(()=>null);
  if(state==="open")await slide(false);
  phase(steps.length?"moving":"opening");
  if(steps.length){
    const direction=allStops.indexOf(room)>allStops.indexOf(from)?"▲":"▼";
    showFloor(from,direction);
    $("status").textContent="이동 중";
    const beat=motion.matches?40:Math.max(76,183-steps.length*4.6);
    for(const stop of steps){
      await pause(beat);
      showFloor(stop,direction);
    }
    await pause(motion.matches?30:145);
  }
  const backdrop=await prepared;
  if(!backdrop){
    showFloor(current);
    destination=null;
    randomRide=false;
    phase("closed");
    $("sign").textContent="풍경을 다시 불러와 주세요.";
    $("status").textContent="풍경을 불러오지 못했어요. 층 버튼을 다시 눌러 주세요.";
    return;
  }
  current=room;
  showFloor(current);
  await setExhibit(current,backdrop);
  if(steps.length)audio.chime();
  await slide(true);
  markVisited();
  destination=null;
  randomRide=false;
  refresh();
  $("status").textContent=`${current.number}층, ${current.name}에 도착했어요.`;
}

function randomStop(from,roll=Math.random){
  if(from!==hiddenStop && roll()<.04)return hiddenStop;
  const choices=stops.filter(room=>room!==from);
  return choices[Math.floor(roll()*choices.length)];
}

$("open").onclick=()=>travel(current);
$("close").onclick=()=>{
  if(state!=="open")return;
  note.hidden=true;
  slide(false);
};
$("random").onclick=()=>travel(randomStop(current),true);

action.onclick=()=>{
  if(state!=="open")return;
  activatedAt=performance.now();
  count++;
  if(current.id==="strange")world.classList.toggle("crooked",count%2===1);
  const undo=current.reset && count%2===0;
  reveal(undo?current.again:current.reply);
  $("interact-label").textContent=current.reset && count%2?current.reset:current.action;
  audio.touch(current);
};

$("catalogue").onclick=()=>{
  const rows=allStops.filter(room=>visited.has(room.id)).map(room=>{
    const row=document.createElement("li"),button=document.createElement("button");
    button.type="button";
    button.dataset.entry=room.id;
    const photo=document.createElement("img"), floor=document.createElement("strong"), name=document.createElement("span");
    photo.src=`assets/${room.id}.webp`;
    photo.alt="";
    photo.loading="lazy";
    floor.textContent=room.number;
    name.textContent=room.name;
    button.append(photo,floor,name);
    row.append(button);
    button.onclick=()=>{journal.close();travel(room);};
    return row;
  });
  $("entries").replaceChildren(...rows);
  $("journal-empty").hidden=rows.length>0;
  journal.showModal();
};

function placeObject(){
  if(!shown)return;
  const {width,height}=view;
  const [ax,ay]=shown.point;
  const {imageWidth:iw,imageHeight:ih}=view;
  const scale=Math.max(width/iw,height/ih);
  view.x=(width-iw*scale)/2+ax*iw*scale;
  view.y=(height-ih*scale)/2+ay*ih*scale;
  const center=Math.max(63,Math.min(width-63,view.x));
  action.style.setProperty("--object-x",`${center}px`);
  action.style.setProperty("--object-y",`${Math.max(66,Math.min(height-57,view.y))}px`);
}

function resize(){
  view.width=world.clientWidth;
  view.height=world.clientHeight;
  view.density=Math.min(devicePixelRatio||1,1.7);
  canvas.width=Math.max(1,Math.round(view.width*view.density));
  canvas.height=Math.max(1,Math.round(view.height*view.density));
  placeObject();
}

function render(now){
  requestAnimationFrame(render);
  if(!shown || (state!=="open" && state!=="opening") || now-lastDraw<30 || journal.open)return;
  lastDraw=now;
  const {width,height,density,x,y}=view;
  ctx.setTransform(density,0,0,density,0,0);
  ctx.clearRect(0,0,width,height);
  const time=motion.matches?0:(now-enteredAt)/1000;
  paintWorld(ctx,width,height,shown,x,y,time,(now-activatedAt)/1000,count);
}

image.addEventListener("load",placeObject);
new ResizeObserver(resize).observe(world);
resize();
refresh();
readyWorld(current).catch(()=>{});
requestAnimationFrame(render);
