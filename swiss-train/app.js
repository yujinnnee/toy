const $=id=>document.getElementById(id);
const cabin=$("carriage"), vista=$("vista"), ctx=vista.getContext("2d",{alpha:false});
const route=$("route"), compactMotion=matchMedia("(prefers-reduced-motion: reduce)");
const timeOptions=[["낮","sun"],["노을","dusk"],["밤","moon"]];
const weatherOptions=[["맑음","clear"],["눈","snow"],["비","rain"]];
const clock={dusk:0,night:0}, weather={snow:0,rain:0};
const rail=railSound($("sound"));
let distance=0,time=0,playing=!compactMotion.matches;
let zoomed=false,timeIndex=0,weatherIndex=0,coffee=5,chocolate=6;
let lastTick=0,lastStop=-1,flight=null,toastTimer,flash=null;

for(const icon of document.querySelectorAll("[data-icon]"))drawIcon(icon,icon.dataset.icon);
drawTicket($("ticket").firstElementChild);
drawCamera($("camera").firstElementChild);
drawCoffee($("coffee").firstElementChild,coffee);
drawChocolate($("chocolate").firstElementChild,chocolate);

const routeButtons=stops.map((stop,index)=>{
  const row=document.createElement("li"), button=document.createElement("button");
  button.type="button";
  button.className="stop";
  button.dataset.stop=stop.id;
  let thumbnail;
  if(stop.src){
    thumbnail=document.createElement("img");
    thumbnail.src=stop.src;
    thumbnail.alt="";
  }else{
    thumbnail=document.createElement("span");
    thumbnail.className="tunnel-thumb";
    thumbnail.setAttribute("aria-hidden","true");
    const icon=document.createElement("canvas");
    icon.width=48;
    icon.height=48;
    drawIcon(icon,"tunnel");
    thumbnail.append(icon);
  }
  const name=document.createElement("span"), here=document.createElement("small");
  name.textContent=stop.name;
  button.append(thumbnail,name,here);
  button.onclick=()=>{
    if(index!==routeMoment(distance).index)jumpTo(index);
    route.close();
  };
  row.append(button);
  $("stops").append(row);
  return {button,here};
});

function updateStop(moment){
  if(lastStop===moment.index)return;
  lastStop=moment.index;
  $("segment").textContent=moment.stop.name;
  vista.setAttribute("aria-label",`${moment.stop.name}의 창밖 풍경`);
  routeButtons.forEach(({button,here},index)=>{
    const current=index===lastStop;
    if(current)button.setAttribute("aria-current","location");
    else button.removeAttribute("aria-current");
    here.textContent=current?"지금 여기":"";
  });
}

function notify(message){
  const toast=$("toast");
  toast.textContent=message;
  $("announcement").textContent=message;
  toast.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{toast.hidden=true;},2150);
}

function tapProp(element,keyframes){
  if(compactMotion.matches)return;
  element.getAnimations().forEach(animation=>animation.cancel());
  element.animate(keyframes,{duration:430,easing:"cubic-bezier(.23,.7,.23,1)",composite:"add"});
}

$("coffee").onclick=()=>{
  if(!coffee)return;
  const cup=$("coffee");
  coffee--;
  tapProp(cup,[{transform:"translate(0,0) rotate(0deg)"},{transform:"translate(-3px,-7px) rotate(-9deg)",offset:.46},{transform:"translate(0,0) rotate(0deg)"}]);
  drawCoffee(cup.firstElementChild,coffee);
  cup.disabled=coffee===0;
  cup.setAttribute("aria-label",coffee?`커피 한 모금 마시기, ${coffee}모금 남음`:"커피를 다 마셨어요");
  notify(coffee?`커피 ${coffee}모금 남음`:"커피를 다 마셨어요.");
  rail.tick(410);
};

$("chocolate").onclick=()=>{
  if(!chocolate)return;
  const bar=$("chocolate");
  chocolate--;
  tapProp(bar,[{transform:"translateY(0)"},{transform:"translateY(-4px)",offset:.38},{transform:"translateY(0)"}]);
  drawChocolate(bar.firstElementChild,chocolate);
  bar.disabled=chocolate===0;
  bar.setAttribute("aria-label",chocolate?`초콜릿 한 조각 먹기, ${chocolate}조각 남음`:"초콜릿을 다 먹었어요");
  notify(chocolate?`초콜릿 ${chocolate}조각 남음`:"초콜릿을 다 먹었어요.");
  rail.tick(535);
};

$("window").onclick=()=>{
  zoomed=!zoomed;
  cabin.classList.toggle("zoomed",zoomed);
  const button=$("window");
  button.setAttribute("aria-pressed",String(zoomed));
  button.setAttribute("aria-label",zoomed?"창가 좌석으로 돌아가기":"창밖 풍경 크게 보기");
  drawIcon(button.querySelector("canvas"),zoomed?"shrink":"expand");
  $("props").inert=zoomed;
};

$("ticket").onclick=()=>{
  updateStop(routeMoment(distance));
  route.showModal();
};

function updatePlay(){
  $("play").textContent=playing?"여행 일시 정지":"여행 다시 재생";
}

$("play").onclick=()=>{
  playing=!playing;
  updatePlay();
  route.close();
  notify(playing?"여행을 다시 시작했어요.":"여행을 잠시 멈췄어요.");
};

compactMotion.addEventListener("change",event=>{
  if(event.matches){
    playing=false;
    updatePlay();
  }
});

function setOption(button,option,description){
  const [name,icon]=option;
  button.lastElementChild.textContent=name;
  button.setAttribute("aria-label",`${description}, 현재 ${name}`);
  drawIcon(button.firstElementChild,icon);
}

$("time").onclick=()=>{
  timeIndex=(timeIndex+1)%timeOptions.length;
  setOption($("time"),timeOptions[timeIndex],"시간대 바꾸기");
};
$("weather").onclick=()=>{
  weatherIndex=(weatherIndex+1)%weatherOptions.length;
  setOption($("weather"),weatherOptions[weatherIndex],"날씨 바꾸기");
};

function jumpTo(index){
  if(!compactMotion.matches && vista.width>1 && vista.height>1){
    const still=document.createElement("canvas");
    still.width=vista.width;
    still.height=vista.height;
    still.getContext("2d").drawImage(vista,0,0);
    flight={still,start:performance.now(),shade:Number(cabin.style.getPropertyValue("--cabin-dim"))||0};
  }
  const stop=stops[index], beginning=distance-distance%tripLength;
  distance=beginning+stop.start+stop.seconds*.18;
  updateStop(routeMoment(distance));
}

function makePostcard(stop){
  const photo=document.createElement("canvas");
  const width=1040, frame=32, picture=width-frame*2, tall=Math.round(picture*vista.height/vista.width);
  photo.width=width;
  photo.height=tall+148;
  const card=photo.getContext("2d");
  card.fillStyle="#f6f2e7";
  card.fillRect(0,0,photo.width,photo.height);
  card.drawImage(vista,frame,frame,picture,tall);
  card.fillStyle="#a84352";
  card.fillRect(frame,tall+63,48,48);
  card.fillStyle="#fffdf1";
  card.fillRect(frame+21,tall+73,7,28);
  card.fillRect(frame+10,tall+84,28,7);
  label(card,"SWISS TRAIN",frame+70,tall+83,"bold 26px Trebuchet MS, sans-serif","#26414a");
  label(card,stop.photo,frame+71,tall+111,"21px Georgia, serif","#59696b");
  return photo.toDataURL("image/jpeg",.93);
}

$("camera").onclick=()=>{
  const {stop}=routeMoment(distance);
  if(stop.image && !stop.image.naturalWidth){
    notify("풍경을 불러오고 있어요.");
    return;
  }
  try{
    const link=document.createElement("a");
    link.href=makePostcard(stop);
    link.download=`swiss-train-${stop.id}-${Date.now()}.jpg`;
    document.body.append(link);
    link.click();
    link.remove();
    notify("여행 사진을 담았어요.");
    rail.tick(880);
    if(!compactMotion.matches){
      const overlay=$("flash");
      flash?.cancel();
      overlay.hidden=false;
      flash=overlay.animate([{opacity:.31},{opacity:0}],{duration:250,easing:"ease-out"});
      flash.onfinish=()=>{overlay.hidden=true;};
    }
  }catch{
    notify("웹 주소에서 열면 사진을 저장할 수 있어요.");
  }
};

function resize(){
  const density=Math.min(devicePixelRatio||1,1.75);
  const w=Math.max(1,Math.round(vista.clientWidth*density));
  const h=Math.max(1,Math.round(vista.clientHeight*density));
  if(vista.width!==w)vista.width=w;
  if(vista.height!==h)vista.height=h;
}

function easeSetting(current,target,dt){
  if(Math.abs(current-target)<.003 || compactMotion.matches)return target;
  return current+(target-current)*Math.min(1,dt*3.45);
}

function drawRide(now){
  requestAnimationFrame(drawRide);
  if(now-lastTick<27)return;
  const dt=Math.min(.09,(now-(lastTick||now))/1000);
  lastTick=now;
  if(playing){
    distance+=dt;
    time+=dt;
  }
  clock.dusk=easeSetting(clock.dusk,Number(timeIndex===1),dt);
  clock.night=easeSetting(clock.night,Number(timeIndex===2),dt);
  weather.snow=easeSetting(weather.snow,Number(weatherIndex===1),dt);
  weather.rain=easeSetting(weather.rain,Number(weatherIndex===2),dt);
  const moment=routeMoment(distance);
  updateStop(moment);
  const dark=tunnelShade(moment);
  let cabinDim=.1*clock.dusk+.37*clock.night+.085*weather.rain+dark*.54;
  renderJourney(ctx,vista.width,vista.height,distance,time,clock,weather,moment,zoomed);
  if(flight){
    const mix=1-smooth(0,.84,(now-flight.start)/1000);
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.globalAlpha=mix;
    ctx.drawImage(flight.still,0,0,vista.width,vista.height);
    ctx.restore();
    cabinDim=cabinDim*(1-mix)+flight.shade*mix;
    if(mix===0)flight=null;
  }
  const sway=playing && !compactMotion.matches?Math.sin(time*4.3)*.53+Math.sin(time*10.7)*.19:0;
  cabin.style.setProperty("--cabin-dim",String(Math.min(.75,cabinDim)));
  cabin.style.setProperty("--sway",`${sway.toFixed(2)}px`);
  rail.mix(playing,Math.min(1,dark+(flight?.shade||0)*.18),weather.rain,now);
}

function railSound(button){
  let context,train,wind,windFilter,master,enabled=false,starting=false,lastMix=0;
  function loop(seconds,gain,filterType,frequency,fill){
    const rate=context.sampleRate, buffer=context.createBuffer(1,Math.floor(seconds*rate),rate);
    const data=buffer.getChannelData(0);
    fill(data,rate);
    const source=context.createBufferSource(), filter=context.createBiquadFilter(), stage=context.createGain();
    source.buffer=buffer;
    source.loop=true;
    filter.type=filterType;
    filter.frequency.value=frequency;
    stage.gain.value=gain;
    source.connect(filter).connect(stage).connect(master);
    source.start();
    return {stage,filter};
  }
  function build(){
    master=context.createGain();
    master.gain.value=0;
    master.connect(context.destination);
    train=loop(8,.22,"lowpass",280,(data,rate)=>{
      let low=0;
      for(let i=0;i<data.length;i++){
        const t=i/rate,n=Math.random()*2-1;
        low=(low+n*.073)/1.073;
        const joint=fract(t*1.5);
        const beat=Math.exp(-28*joint)+.56*Math.exp(-32*fract(joint+.84));
        const rolling=Math.sin(t*48*Math.PI*2)*.055+Math.sin(t*78*Math.PI*2)*.024;
        data[i]=low*.87+rolling*(.48+beat*.61)+n*beat*.19;
      }
    }).stage;
    const breeze=loop(11,.092,"bandpass",830,(data,rate)=>{
      let smoothNoise=0;
      for(let i=0;i<data.length;i++){
        const white=Math.random()*2-1;
        smoothNoise=(smoothNoise+white*.16)/1.16;
        const swell=.57+Math.sin(i/rate*Math.PI*2/11)*.19+Math.sin(i/rate*Math.PI*4/11)*.12;
        data[i]=(white*.31+smoothNoise*.69)*swell;
      }
    });
    wind=breeze.stage;
    windFilter=breeze.filter;
  }
  button.onclick=async()=>{
    if(starting)return;
    if(!enabled){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      starting=true;
      try{
        context ||= new Audio();
        await context.resume();
        if(!master)build();
        enabled=true;
      }catch{
        enabled=false;
      }finally{
        starting=false;
      }
    }else enabled=false;
    if(master)master.gain.setTargetAtTime(enabled?1:0,context.currentTime,.035);
    button.setAttribute("aria-pressed",String(enabled));
    button.setAttribute("aria-label",enabled?"소리 끄기":"소리 켜기");
    drawIcon(button.firstElementChild,enabled?"sound":"mute");
  };
  return {
    mix(moving,dark,rain,now){
      if(!enabled || now-lastMix<92)return;
      lastMix=now;
      const t=context.currentTime;
      train.gain.setTargetAtTime(moving?.23+dark*.075:.015,t,.12);
      wind.gain.setTargetAtTime(moving ? (.13+rain*.065)*(1-dark*.87) : .005,t,.16);
      windFilter.frequency.setTargetAtTime(740+rain*490-dark*255,t,.12);
    },
    tick(frequency){
      if(!enabled)return;
      const source=context.createOscillator(), fade=context.createGain(), now=context.currentTime;
      source.type="triangle";
      source.frequency.setValueAtTime(frequency,now);
      source.frequency.exponentialRampToValueAtTime(frequency*.48,now+.08);
      fade.gain.setValueAtTime(.027,now);
      fade.gain.exponentialRampToValueAtTime(.0001,now+.092);
      source.connect(fade).connect(master);
      source.start(now);
      source.stop(now+.1);
    }
  };
}

updatePlay();
resize();
new ResizeObserver(resize).observe(vista);
requestAnimationFrame(drawRide);
