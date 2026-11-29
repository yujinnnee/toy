const scenes=[
  {id:"japan",name:"일본의 조용한 주택가",road:[.833,.827],walk:[.700,.707],traffic:.72,air:465},
  {id:"newyork",name:"뉴욕의 밤거리",road:[.846,.823],walk:[.769,.750],traffic:1,air:320},
  {id:"seoul",name:"서울의 아파트 단지",road:[.833,.846],walk:[.723,.719],traffic:.85,air:405},
  {id:"europe",name:"유럽의 작은 골목",road:null,walk:[.706,.648],traffic:.64,air:530},
  {id:"forest",name:"숲속 오두막",road:null,walk:[.771,.870],traffic:.42,air:880},
  {id:"hotel",name:"바다가 보이는 호텔",road:null,walk:[.735,.783],traffic:.50,air:680},
  {id:"tokyo",name:"비 오는 도쿄의 네온 거리",road:[.849,.816],walk:[.740,.688],traffic:1.12,air:365}
];
const rainfall=[
  {id:"light",name:"약한 비",drops:59,lines:37,volume:.52},
  {id:"normal",name:"보통 비",drops:91,lines:64,volume:.76},
  {id:"heavy",name:"폭우",drops:139,lines:118,volume:1},
  {id:"thunder",name:"천둥을 동반한 비",drops:157,lines:140,volume:1.13}
];
const times=[
  {id:"day",name:"낮"},{id:"evening",name:"저녁"},{id:"night",name:"밤"}
];

function clamp(value,min=0,max=1){return Math.max(min,Math.min(max,value));}
function decay(now,target,seconds,speed){return target+(now-target)*Math.exp(-seconds*speed);}
