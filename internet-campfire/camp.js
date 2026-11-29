const locations=[
  {id:"forest",name:"깊은 숲속",air:480,texture:"insects"},
  {id:"lake",name:"별이 가득한 호숫가",air:470,texture:"ripples"},
  {id:"snow",name:"눈 내리는 산속",air:390,texture:"snow"},
  {id:"shore",name:"파도 소리 해변",air:680,texture:"waves"},
  {id:"desert",name:"사막의 밤",air:530,texture:"sand"},
  {id:"rain",name:"비 오는 캠핑장",air:1230,texture:"rain"}
];

const channels=[
  ["fire","장작 타는 소리",.72],["nature","배경 자연음",.69],["match","성냥",.52],
  ["wood","장작 넣기",.57],["fan","부채",.52],["water","물 뿌리기",.57],
  ["snack","마시멜로",.43],["kettle","주전자와 끓는 물",.55],
  ["cup","따르기와 마시기",.5],["lantern","랜턴",.5]
];

const logPositions=[
  [-24,-6,-.20],[9,-10,.23],[-4,-22,-.31],[19,-22,.39],[-13,-34,.26],[12,-44,-.30]
];

function limit(value,min=0,max=1){return Math.max(min,Math.min(max,value));}
function approach(value,target,dt,speed){return target+(value-target)*Math.exp(-dt*speed);}

function newCamp(){
  return {
    logs:[0,1,2].map(slot=>({slot,left:1,fall:0})),
    lit:false,heat:0,coal:0,wet:0,boost:0,
    matchAge:Infinity,waterAge:Infinity,fanAge:Infinity,
    auto:false,autoWait:0,lantern:false,lanternLight:0,
    marsh:null,kettle:"off",boil:0,pourAge:0,mug:0,sipAge:Infinity
  };
}

function fuel(camp){return camp.logs.reduce((total,log)=>total+log.left,0);}

function addWood(camp){
  const slot=logPositions.findIndex((_,index)=>!camp.logs.some(log=>log.slot===index));
  if(slot<0)return false;
  camp.logs.push({slot,left:1,fall:.57});
  camp.wet*=.68;
  return true;
}

function strike(camp){
  camp.matchAge=0;
}

function kindle(camp){
  if(camp.lit)return "burning";
  if(camp.matchAge>=9.2)return "match";
  if(!camp.logs.length)return "wood";
  if(camp.wet>.62)return "wet";
  camp.matchAge=Infinity;
  camp.lit=true;
  camp.heat=Math.max(camp.heat,.068);
  return "lit";
}

function fanFire(camp){
  camp.fanAge=0;
  if(camp.lit)camp.boost=Math.min(1.54,camp.boost+.53);
}

function quench(camp){
  const warm=camp.lit || camp.heat>.035;
  camp.waterAge=0;
  camp.wet=1;
  camp.lit=false;
  camp.coal*=.39;
  camp.boost=0;
  camp.matchAge=Infinity;
  return warm;
}

function marshmallow(camp){
  if(!camp.marsh){
    camp.marsh={toast:0,eaten:0};
    return "skewered";
  }
  if(camp.marsh.toast>=.8 && !camp.marsh.eaten){
    camp.marsh.eaten=.48;
    return "eaten";
  }
  return "warming";
}

function useKettle(camp){
  if(camp.kettle==="off"||camp.kettle==="empty"){
    camp.kettle="heat";
    camp.boil=0;
    return "filled";
  }
  if(camp.kettle==="boiling"){
    camp.kettle="pour";
    camp.pourAge=0;
    return "pour";
  }
  return camp.kettle;
}

function drink(camp){
  if(!camp.mug||camp.sipAge<.35||camp.kettle==="pour")return false;
  camp.mug--;
  camp.sipAge=0;
  return true;
}

function advanceCamp(camp,dt){
  const events=[];
  camp.matchAge+=dt;
  camp.waterAge+=dt;
  camp.fanAge+=dt;
  camp.sipAge+=dt;
  camp.autoWait=Math.max(0,camp.autoWait-dt);
  camp.boost*=Math.exp(-dt*.59);
  camp.wet=Math.max(0,camp.wet-dt*.145);
  camp.lanternLight=approach(camp.lanternLight,Number(camp.lantern),dt,5.1);
  if(camp.lanternLight<.002)camp.lanternLight=0;
  for(const log of camp.logs)log.fall=Math.max(0,log.fall-dt);

  if(camp.lit && camp.auto && fuel(camp)<1.12 && !camp.autoWait && addWood(camp)){
    camp.autoWait=8;
    events.push("autoWood");
  }
  if(camp.lit){
    const available=fuel(camp);
    const desired=(.12+.7*limit(available/2.55)+camp.boost*.21)*(1-camp.wet*.47);
    camp.heat=approach(camp.heat,Math.min(1.19,desired),dt,camp.heat>.3?1.35:.9);
    const burn=dt*(.009+.020*camp.heat+.005*camp.boost);
    const log=camp.logs[0];
    if(log){
      log.left=Math.max(0,log.left-burn);
      if(!log.left)camp.logs.shift();
    }
    camp.coal=approach(camp.coal,.34+camp.heat*.48,dt,.29);
    if(!camp.logs.length){
      camp.lit=false;
      events.push("spent");
    }
  }else{
    camp.heat=approach(camp.heat,0,dt,camp.waterAge<3?5.5:1.15);
    camp.coal=approach(camp.coal,0,dt,camp.waterAge<4?1.5:.069);
    if(camp.heat<.004)camp.heat=0;
    if(camp.coal<.005)camp.coal=0;
  }

  if(camp.marsh){
    if(camp.marsh.eaten){
      camp.marsh.eaten-=dt;
      if(camp.marsh.eaten<=0)camp.marsh=null;
    }else{
      const before=camp.marsh.toast;
      camp.marsh.toast=limit(before+Math.max(0,camp.heat-.16)*dt*.245);
      if(before<.8&&camp.marsh.toast>=.8)events.push("toasted");
    }
  }
  if(camp.kettle==="heat"){
    camp.boil=limit(camp.boil+(Math.max(0,camp.heat-.12)*.216-(camp.heat<.12?.016:0))*dt);
    if(camp.boil>=1){
      camp.kettle="boiling";
      events.push("boiled");
    }
  }else if(camp.kettle==="boiling"&&camp.heat<.15){
    camp.boil=Math.max(.55,camp.boil-dt*.014);
    if(camp.boil<.81)camp.kettle="heat";
  }else if(camp.kettle==="pour"){
    camp.pourAge+=dt;
    if(camp.pourAge>=1.22){
      camp.mug=3;
      camp.kettle="empty";
      camp.boil=0;
      events.push("poured");
    }
  }
  return events;
}
