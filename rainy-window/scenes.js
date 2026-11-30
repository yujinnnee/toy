const windowLiftRatio=.9;
const scenes=[
  {id:"japan",image:"japan-quiet.webp",name:"일본의 조용한 주택가",air:465,tone:"#b5aa88",mist:"#b8c6bf"},
  {id:"newyork",image:"newyork-quiet.webp",name:"뉴욕의 밤거리",air:320,tone:"#ad9878",mist:"#aebdc0"},
  {id:"seoul",image:"seoul-quiet.webp",name:"서울의 아파트 단지",air:405,tone:"#b1ab92",mist:"#bac8c4"},
  {id:"europe",image:"europe-quiet.webp",name:"유럽의 작은 골목",air:530,tone:"#bea17d",mist:"#c2c9bd"},
  {id:"forest",image:"forest-quiet.webp",name:"숲속 오두막",air:880,tone:"#849984",mist:"#b3c6bd"},
  {id:"hotel",image:"hotel-quiet.webp",name:"바다가 보이는 호텔",air:680,tone:"#a5b5b0",mist:"#c7d3cf"},
  {id:"tokyo",image:"tokyo-quiet.webp",name:"비 오는 도쿄 골목",air:365,tone:"#ac937b",mist:"#b3c3c0"},
  {id:"year-end",image:"year-end.webp",name:"연말의 작은 거리",air:480,tone:"#b5a389",mist:"#c1c8c3"}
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
