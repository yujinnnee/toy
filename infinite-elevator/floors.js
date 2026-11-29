const stops=[
  {id:"aquarium",number:"B2",name:"심해 수족관",action:"물고기 먹이 주기",reply:"빛나는 물고기들이 먹이를 따라 모여들었어요.",point:[.48,.58],color:"#58cbd8",bed:[420,.078,67],notes:[392,587,784]},
  {id:"lab",number:"B1",name:"비밀 연구소",action:"표본 깨우기",reply:"유리관 속 작은 입자들이 진동하기 시작했어요.",point:[.51,.57],color:"#c497fb",bed:[550,.061,92],notes:[272,407,548]},
  {id:"mart",number:"1",name:"일본 편의점",action:"멜론 소다 꺼내기",reply:"차가운 멜론 소다를 꺼냈어요.",point:[.53,.47],color:"#9fdcab",bed:[390,.046,120],notes:[587,740,932]},
  {id:"cats",number:"2",name:"고양이 카페",action:"고양이 쓰다듬기",reply:"고양이가 눈을 감고 골골거려요.",point:[.52,.66],color:"#dfa879",bed:[270,.043,52],notes:[165,220,293]},
  {id:"toys",number:"3",name:"장난감 가게",action:"로봇 태엽 감기",reply:"태엽을 감자 로봇의 가슴에 불이 들어왔어요.",point:[.51,.58],color:"#f3c575",bed:[740,.039,108],notes:[493,659,880]},
  {id:"arcade",number:"4",name:"2000년대 오락실",action:"오락기 켜기",reply:"오래된 오락기에서 픽셀 우주선이 출발해요.",point:[.50,.384],color:"#f58ac3",bed:[910,.049,55],notes:[330,494,660]},
  {id:"sakura",number:"5",name:"벚꽃이 핀 일본 거리",action:"벚꽃잎 살짝 흔들기",reply:"분홍 꽃잎이 바람을 타고 흩어져요.",point:[.53,.52],color:"#f6b8cd",bed:[1120,.075,0],notes:[659,784,1047]},
  {id:"swiss",number:"6",name:"눈 내리는 스위스 마을",action:"랜턴 밝히기",reply:"따뜻한 불빛이 눈송이에 번져요.",point:[.51,.478],color:"#b9cef4",bed:[760,.077,0],notes:[440,587,698]},
  {id:"desert",number:"7",name:"끝없는 사막",action:"오래된 돌 살펴보기",reply:"모래 아래 새겨진 별자리가 반짝 보여요.",point:[.50,.598],color:"#f1b77d",bed:[340,.079,0],notes:[277,370,554]},
  {id:"cloud",number:"8",name:"구름 위의 정원",action:"구름꽃 피우기",reply:"작은 구름꽃이 활짝 피었어요.",point:[.50,.53],color:"#d6d7fa",bed:[1430,.044,0],notes:[587,880,1175]},
  {id:"sweets",number:"9",name:"디저트 왕국",action:"케이크 초 불기",reset:"촛불 다시 켜기",reply:"촛불이 꺼지고 가느다란 연기가 올라가요.",again:"케이크 위에 다시 작은 불빛이 켜졌어요.",point:[.5,.342],color:"#f5aab6",bed:[610,.039,98],notes:[523,659,784]},
  {id:"orbit",number:"10",name:"우주 정거장",action:"행성 스캔하기",reply:"관측창에 고리를 두른 행성의 윤곽이 떠올라요.",point:[.5,.43],color:"#8bb7ff",bed:[230,.063,60],notes:[262,523,784]},
  {id:"dinos",number:"11",name:"공룡이 사는 숲",action:"공룡 부르기",reply:"긴 목을 든 공룡이 고개를 돌려 인사해요.",point:[.51,.68],color:"#9ad287",bed:[900,.092,0],notes:[147,196,294]},
  {id:"fair",number:"12",name:"심야 놀이공원",action:"관람차 조명 켜기",reset:"관람차 조명 끄기",reply:"관람차가 알록달록한 불빛으로 반짝여요.",again:"조명이 꺼지고 관람차는 조용히 돌아갑니다.",point:[.5,.53],color:"#e8a8d8",bed:[520,.042,81],notes:[330,392,494]},
  {id:"strange",number:"13",name:"정체불명의 공간",action:"떠 있는 구체 만지기",reply:"구체에 닿자 주변의 색과 방향이 뒤틀려요.",point:[.50,.488],color:"#daa7f8",bed:[640,.057,72],notes:[294,415,622]},
  {id:"ghost",number:"14",name:"작은 유령들의 파티",action:"유령과 춤추기",reply:"작은 유령들이 빙글 돌며 인사해요.",point:[.5,.65],color:"#c2b4f4",bed:[750,.044,83],notes:[440,554,739]},
  {id:"moon",number:"15",name:"달 표면",action:"발자국 남기기",reply:"달의 고운 먼지에 발자국이 남았어요.",point:[.5,.77],color:"#c5cad8",bed:[180,.035,44],notes:[220,330,440]}
];

const hiddenStop={
  id:"secret",number:"??",name:"별빛 수집실",action:"별빛 병 열기",reply:"유리병을 열자 수집한 별빛이 천천히 떠올라요.",
  point:[.50,.555],color:"#efd996",bed:[1170,.038,48],notes:[784,1047,1568]
};
const allStops=[...stops,hiddenStop];
