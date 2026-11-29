const stages=[
  {id:"subway",name:"지하철",tone:"#9adfd2",duration:25,base:20,rate:4.6,pressure:27,events:[
    {id:"train",name:"열차 주행",level:87,length:2.5,gap:1.8},
    {id:"announce",name:"안내 방송",level:68,length:2.05,gap:1.3},
    {id:"doors",name:"문 여닫는 소리",level:72,length:1.55,gap:1.5},
    {id:"train",name:"열차 주행",level:91,length:2.6,gap:1.45}
  ]},
  {id:"theater",name:"영화관",tone:"#ecb4ca",duration:25,base:13,rate:5.1,pressure:31,events:[
    {id:"action",name:"액션 장면",level:96,length:2.25,gap:1.9},
    {id:"laugh",name:"관객 웃음",level:68,length:1.68,gap:1.05},
    {id:"hush",name:"갑자기 정적",level:4,length:1.64,gap:.5},
    {id:"action",name:"액션 장면",level:90,length:1.95,gap:1.1}
  ]},
  {id:"office",name:"회의실",tone:"#d3e1a2",duration:26,base:10,rate:5.4,pressure:34,events:[
    {id:"talk",name:"상사의 발표",level:51,length:1.75,gap:1.65},
    {id:"clap",name:"박수 소리",level:86,length:1.54,gap:1.15},
    {id:"hush",name:"조용해진 회의실",level:5,length:1.05,gap:.54},
    {id:"cough",name:"짧은 기침",level:57,length:.86,gap:.8}
  ]},
  {id:"elevator",name:"엘리베이터",tone:"#ecd2ee",duration:24,base:8,rate:5.8,pressure:36,events:[
    {id:"chime",name:"층별 안내음",level:60,length:1.25,gap:1.58},
    {id:"doors",name:"문이 열리는 소리",level:74,length:1.4,gap:1.08},
    {id:"hush",name:"조용해진 객실",level:6,length:1.3,gap:.53},
    {id:"chime",name:"층별 안내음",level:56,length:1.10,gap:1.2}
  ]},
  {id:"library",name:"도서관",tone:"#bcdfbb",duration:24,base:4,rate:6.1,pressure:39,events:[
    {id:"paper",name:"책장 넘기는 소리",level:37,length:1.02,gap:1.36},
    {id:"chair",name:"의자 끄는 소리",level:72,length:1.3,gap:1.28},
    {id:"paper",name:"책장 넘기는 소리",level:33,length:1.06,gap:1.14},
    {id:"chair",name:"의자 끄는 소리",level:62,length:1.25,gap:1.54}
  ]}
];

function bound(value,min=0,max=100){return Math.max(min,Math.min(max,value));}
function smooth(from,to,value){
  const t=bound((value-from)/(to-from),0,1);
  return t*t*(3-2*t);
}

function newRound(stage,random=Math.random){
  const schedule=[];
  let at=0, index=0;
  while(at<stage.duration+1){
    const cue=stage.events[index%stage.events.length];
    at+=cue.gap+(random()-.5)*.48;
    const duration=cue.length+(random()-.5)*.15;
    schedule.push({...cue,start:at,end:at+duration});
    at+=duration;
    index++;
  }
  return {
    stage,schedule,elapsed:0,pressure:stage.pressure,score:0,
    cue:null,nextCue:0,noise:stage.base,puff:0,held:0,isHeld:false,
    cooling:0,forced:0,heard:0,emptyHold:false,result:null
  };
}

function setHold(round,pressed){
  if((round.result&&pressed)||round.isHeld===pressed)return;
  round.isHeld=pressed;
  if(pressed){
    round.held=0;
    round.emptyHold=false;
  }else{
    if(round.held>0)round.cooling=.22;
    round.held=0;
  }
}

function advance(round,dt){
  if(round.result)return;
  const {stage}=round;
  const elapsed=round.elapsed=Math.min(stage.duration,round.elapsed+dt);
  while(round.schedule[round.nextCue]?.end<=elapsed)round.nextCue++;
  const cue=round.schedule[round.nextCue];
  round.cue=cue?.start<=elapsed?cue:null;
  const bed=stage.base+Math.sin(elapsed*3.4)*Math.min(stage.base*.22,3);
  const swell=round.cue ? smooth(0,.19,elapsed-cue.start)*(1-smooth(0,.29,elapsed-(cue.end-.29))) : 0;
  const texture=cue?.id==="clap"||cue?.id==="laugh"?Math.sin(elapsed*23)*3.2:Math.sin(elapsed*10)*1.8;
  round.noise=bound(bed+((cue?.level??bed)-bed+texture)*swell);
  round.pressure=bound(round.pressure+stage.rate*dt);
  round.cooling=Math.max(0,round.cooling-dt);

  if(round.pressure>=100&&!round.forced){
    round.forced=.68;
    round.held=0;
  }
  const isForced=round.forced>0;
  round.puff=0;
  if(isForced){
    round.forced=Math.max(0,round.forced-dt);
    round.puff=94;
  }else if(round.isHeld&&round.cooling===0&&!round.emptyHold){
    if(round.pressure<=4)round.emptyHold=true;
    else{
      round.held+=dt;
      round.puff=bound(13+round.pressure*.085+35*round.held,0,96);
    }
  }

  if(round.puff>0){
    const drain=isForced?65:21+Math.min(21,round.held*17);
    const before=round.pressure;
    round.pressure=Math.max(0,round.pressure-drain*dt);
    if(round.puff>round.noise+1){
      round.heard+=dt*(.98+Math.min(1.45,(round.puff-round.noise)/27));
    }else{
      round.heard=Math.max(0,round.heard-dt*2.8);
      if(!isForced)round.score+=(before-round.pressure)*8.5;
    }
    if(round.heard>=.16){
      round.result=isForced?"overflow":"caught";
      return;
    }
  }else{
    round.heard=Math.max(0,round.heard-dt*2);
  }
  if(elapsed>=stage.duration){
    round.result="win";
    round.score+=175+Math.floor((100-round.pressure)*1.5);
  }
}
