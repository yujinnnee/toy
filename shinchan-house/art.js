function pencil(canvas,width,height) {
  const ctx=canvas.getContext("2d");
  ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  ctx.clearRect(0,0,width,height);
  ctx.lineCap="round";
  ctx.lineJoin="round";
  const ink="#524149";
  function shape(fill,trace,stroke=ink,weight=2.2){
    ctx.beginPath();trace();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();}
  }
  return {
    ctx,shape,
    oval(x,y,a,b,fill,stroke=null){shape(fill,()=>ctx.ellipse(x,y,a,b,0,0,Math.PI*2),stroke);},
    box(x,y,w,h,r,fill,stroke=ink){shape(fill,()=>ctx.roundRect(x,y,w,h,r),stroke);},
    line(points,color=ink,weight=2){shape(null,()=>{ctx.moveTo(...points[0]);points.slice(1).forEach(point=>ctx.lineTo(...point));},color,weight);},
    shade(y,h,colors){
      const g=ctx.createLinearGradient(0,y,0,y+h);
      colors.forEach((tone,i)=>g.addColorStop(i/(colors.length-1),tone));
      return g;
    }
  };
}

function paintHouseVisitor(canvas,face,phase,blink) {
  const {ctx,shape,oval,line}=pencil(canvas,124,140);
  const side=face==="left"||face==="right";
  const back=face==="up";
  const lift=phase?Math.abs(Math.sin(phase))*2.7:0;
  const kick=Math.sin(phase)*(side?9.5:5.5);
  const ink="#4d3339", hair="#131115", skin="#f7bfa3", shirt="#ef2036";
  oval(62,131,33,5.5,"#352d552e");
  ctx.save();
  if(face==="left"){ctx.translate(124,0);ctx.scale(-1,1);}
  ctx.translate(0,-lift);

  for(const [i,x] of [48,77].entries()){
    const stride=kick*(i?1:-1);
    const footX=x+stride;
    const kneeX=x+stride*.32;
    const footY=126-Math.max(0,stride)*.24;
    const toe=side?4:i*4-2;
    const leg=[[x,106],[kneeX,116],[footX,footY]];
    line(leg,ink,10.2);
    line(leg,skin,7.5);
    line([[footX,footY-2],[footX,footY]],"#fff9db",7.5);
    oval(footX+toe,footY+3,9,3.7,"#ffe671",ink);
  }
  shape("#fff08c",()=>{
    ctx.moveTo(36,94);ctx.quadraticCurveTo(63,90,92,92);ctx.lineTo(92,109);
    ctx.quadraticCurveTo(86,114,66,112);ctx.lineTo(63,108);ctx.lineTo(59,113);
    ctx.quadraticCurveTo(49,116,35,112);ctx.quadraticCurveTo(36,103,36,94);
    ctx.closePath();
  },ink,1.45);
  const swing=kick*.52;
  for(const [shoulder,wrist] of [[34,33+swing],[90,91-swing]]){
    const arm=[[shoulder,70],[(shoulder+wrist)/2,83],[wrist,93]];
    line(arm,ink,10);
    line(arm,skin,8);
    oval(wrist,93,4.2,4.4,skin,ink);
  }
  shape(shirt,()=>{
    ctx.moveTo(41,55);ctx.quadraticCurveTo(31,57,27,69);ctx.lineTo(30,80);
    ctx.lineTo(39,76);ctx.quadraticCurveTo(39,90,35,101);
    ctx.quadraticCurveTo(47,103,61,100);ctx.quadraticCurveTo(75,96,91,96);
    ctx.quadraticCurveTo(87,85,86,77);ctx.lineTo(95,80);ctx.lineTo(98,69);
    ctx.quadraticCurveTo(98,58,83,55);ctx.closePath();
  },ink,1.5);

  ctx.translate(13,5);
  ctx.scale(.79,.73);
  if(back){
    shape(skin,()=>{
      ctx.moveTo(20,48);ctx.quadraticCurveTo(14,42,10,51);ctx.quadraticCurveTo(4,65,15,70);
      ctx.quadraticCurveTo(30,77,61,76);ctx.quadraticCurveTo(94,77,108,71);
      ctx.quadraticCurveTo(120,63,114,52);ctx.quadraticCurveTo(109,45,103,49);ctx.closePath();
    },ink,1.45);
    shape(hair,()=>{
      ctx.moveTo(19,49);ctx.bezierCurveTo(18,26,36,10,61,9);ctx.bezierCurveTo(90,9,106,26,106,53);
      ctx.quadraticCurveTo(102,67,62,69);ctx.quadraticCurveTo(22,69,19,49);
    },ink,1.45);
    ctx.restore();
    return;
  }

  if(side){
    ctx.translate(8,0);
    ctx.scale(.92,1);
  }
  shape(hair,()=>{
    ctx.moveTo(21,49);ctx.bezierCurveTo(23,26,33,13,52,9);
    ctx.bezierCurveTo(78,4,96,9,106,33);ctx.bezierCurveTo(112,42,114,55,113,62);
    ctx.quadraticCurveTo(79,75,29,62);ctx.closePath();
  },ink,1.4);
  shape(skin,()=>{
    ctx.moveTo(5,54);ctx.bezierCurveTo(5,42,16,34,24,33);
    ctx.bezierCurveTo(31,24,35,15,47,11);ctx.quadraticCurveTo(65,10,83,17);
    ctx.bezierCurveTo(94,22,101,32,105,51);
    ctx.bezierCurveTo(110,47,117,51,120,59);ctx.bezierCurveTo(124,68,120,75,115,77);
    ctx.bezierCurveTo(107,80,98,77,86,78);ctx.bezierCurveTo(75,78,56,81,43,81);
    ctx.bezierCurveTo(31,81,20,81,13,75);ctx.quadraticCurveTo(4,69,5,54);
  },ink,1.55);

  shape(hair,()=>{
    ctx.moveTo(27,14);ctx.bezierCurveTo(34,9,41,7,47,10);
    ctx.bezierCurveTo(53,13,60,20,56,24);ctx.bezierCurveTo(52,28,45,20,40,18);
    ctx.bezierCurveTo(35,18,29,26,25,22);ctx.quadraticCurveTo(22,19,27,14);
  },null);
  shape(hair,()=>{
    ctx.moveTo(65,17);ctx.bezierCurveTo(71,11,79,8,84,12);
    ctx.bezierCurveTo(90,14,100,19,95,24);ctx.bezierCurveTo(91,27,83,21,79,18);
    ctx.bezierCurveTo(74,18,69,25,64,24);ctx.quadraticCurveTo(59,22,65,17);
  },null);
  const leftEye=side?48:40.5;
  const rightEye=side?81:74.5;
  shape(null,()=>{
    ctx.moveTo(leftEye-16,33);ctx.bezierCurveTo(leftEye-11,18,leftEye+9,16,leftEye+14,32);
    ctx.moveTo(rightEye-14,32);ctx.bezierCurveTo(rightEye-8,16,rightEye+9,18,rightEye+16,35);
  },ink,1.25);
  if(blink){
    shape(null,()=>{
      ctx.moveTo(leftEye-10,42);ctx.quadraticCurveTo(leftEye,36,leftEye+10,42);
      ctx.moveTo(rightEye-10,42);ctx.quadraticCurveTo(rightEye,36,rightEye+10,42);
    },hair,2.6);
  }else{
    oval(leftEye,41.1,13.5,12,hair);
    oval(rightEye,41.1,12.7,12.2,hair);
    oval(leftEye+(side?2:1),40.4,4.8,4.35,"#fffdf6");
    oval(rightEye+(side?2:0),40.4,4.5,4.3,"#fffdf6");
  }
  const mouth=side?77:36;
  shape(null,()=>{ctx.moveTo(mouth-2.7,77);ctx.quadraticCurveTo(mouth,74.6,mouth+2.5,76);},ink,1.25);
  ctx.restore();
}

function paintHouseDog(canvas,phase=0,running=false) {
  const {ctx,shape,oval,line}=pencil(canvas,120,100);
  const ink="#4c4650",white="#fffdf8",subtle="#f0edf0";
  oval(62,88,31,5,"#4b3d582a");
  const jump=running?Math.abs(Math.sin(phase))*6:0;
  const earWag=Math.sin(phase)*(running?5:1.6);
  const legs=Math.sin(phase)*(running?4.6:0);
  ctx.save();
  ctx.translate(running?3:0,-jump);
  if(running){ctx.translate(60,55);ctx.rotate(.13);ctx.translate(-60,-55);}
  shape(white,()=>{
    ctx.moveTo(77,72);ctx.bezierCurveTo(87,65,95,70,96,76);ctx.quadraticCurveTo(96,85,87,85);
    ctx.quadraticCurveTo(84,87,79,82);ctx.quadraticCurveTo(87,79,84,75);ctx.closePath();
  },ink,1.7);
  shape(white,()=>{
    ctx.moveTo(48,52);ctx.quadraticCurveTo(39,61,40,69);
    ctx.quadraticCurveTo(37,72,36+legs,79);ctx.bezierCurveTo(35+legs,87,45,88,50,82);
    ctx.quadraticCurveTo(55,84,58,80);ctx.quadraticCurveTo(60,84,64,82);
    ctx.bezierCurveTo(71,87,84-legs,85,79-legs,78);ctx.quadraticCurveTo(87,73,79,69);
    ctx.quadraticCurveTo(81,62,74,53);ctx.closePath();
  },ink,1.75);
  line([[53+legs,72],[50+legs,81]],ink,1.4);
  line([[66-legs,73],[65-legs,82]],ink,1.4);
  shape(subtle,()=>{ctx.moveTo(49,61);ctx.quadraticCurveTo(50,68,61,71);ctx.lineTo(72,62);ctx.closePath();},null);
  shape("#399bc7",()=>{
    ctx.moveTo(47,55);ctx.quadraticCurveTo(57,61,75,56);ctx.lineTo(74,62);
    ctx.quadraticCurveTo(61,67,48,61);ctx.closePath();
  },ink,1.35);

  shape(white,()=>{
    ctx.moveTo(32,24);ctx.bezierCurveTo(23,15,15,13+earWag,8,17+earWag);
    ctx.bezierCurveTo(5,20+earWag,10,24+earWag,15,24+earWag);
    ctx.quadraticCurveTo(22,22+earWag,30,30);ctx.closePath();
  },ink,1.75);
  shape(white,()=>{
    ctx.moveTo(91,24);ctx.bezierCurveTo(100,16,109,18-earWag,115,22-earWag);
    ctx.bezierCurveTo(118,26-earWag,115,29-earWag,111,28-earWag);
    ctx.quadraticCurveTo(103,25-earWag,95,31);ctx.closePath();
  },ink,1.75);
  shape(white,()=>{
    ctx.moveTo(28,35);ctx.quadraticCurveTo(27,27,34,24);
    ctx.quadraticCurveTo(36,19,44,20);ctx.quadraticCurveTo(47,16,54,19);
    ctx.quadraticCurveTo(59,16,66,20);ctx.quadraticCurveTo(72,18,77,22);
    ctx.quadraticCurveTo(84,21,88,26);ctx.quadraticCurveTo(96,28,97,36);
    ctx.quadraticCurveTo(101,46,94,51);ctx.quadraticCurveTo(91,58,79,58);
    ctx.quadraticCurveTo(69,63,58,59);ctx.quadraticCurveTo(43,62,36,55);
    ctx.quadraticCurveTo(26,51,28,35);
  },ink,1.8);
  shape(null,()=>{ctx.moveTo(40,32);ctx.quadraticCurveTo(44,28,48,31);},ink,.9);
  shape(null,()=>{ctx.moveTo(77,32);ctx.quadraticCurveTo(81,29,85,33);},ink,.9);
  oval(running?48:44,38,1.7,2,"#29272e");
  oval(running?84:82,39,1.7,2,"#29272e");
  shape(null,()=>{ctx.moveTo(59,48);ctx.quadraticCurveTo(62,47,64,49);ctx.quadraticCurveTo(67,47,69,49);}, "#29272e",2.65);
  if(running){
    line([[37,45],[37,47]],"#f0a8a9",1.6);line([[40,45],[40,47]],"#f0a8a9",1.6);
    oval(85,46,2.4,1.5,"#ffc9c3");
  }
  ctx.restore();
}


function paintHouseChocobi(canvas) {
  const {ctx,shape,oval,line}=pencil(canvas,140,190);
  const ink="#242815",green="#9dcc20",rim="#50751e",pink="#ef316b";
  function panel(points,fill,stroke=ink,width=1.8) {
    shape(fill,()=>{
      ctx.moveTo(...points[0]);
      points.slice(1).forEach(point=>ctx.lineTo(...point));
      ctx.closePath();
    },stroke,width);
  }
  panel([[15,28],[39,15],[94,15],[117,28],[117,153],[96,172],[42,172],[15,153]],green,rim,4);
  panel([[18,30],[40,18],[94,18],[114,30],[114,151],[95,169],[43,169],[18,151]],green,ink);
  panel([[19,30],[41,18],[94,18],[114,30],[103,35],[29,35]],"#a8d631",ink,1.5);
  panel([[19,31],[25,37],[25,150],[42,163],[95,163],[112,150],[114,151],[95,169],[43,169],[18,151]],
    "#75aa26",null);
  line([[21,38],[21,143]],"#d6ea70",1.35);
  line([[108,38],[108,148]],"#80b52b",1.15);
  oval(66.5,28,4.7,4.7,"#fffde8");

  for(const [x,y,a,b] of [[22,85,7,9],[24,93,6,8],[30,138,7,6],[105,101,7,8],[104,111,6,6],[106,131,5,7]]){
    oval(x,y,a,b,"#fedb63",ink);
    oval(x-1.5,y-1.5,a*.44,b*.37,"#fff1a4");
  }

  // The four hand-lettered katakana strokes follow the angled package art.
  const print="#241d17";
  line([[33,52],[48,42],[53,44]],print,5.2);
  line([[34,64],[62,60]],print,6.0);
  shape(null,()=>{ctx.moveTo(48,53);ctx.quadraticCurveTo(50,70,42,80);},print,5.8);
  line([[56,73],[66,72],[66,83],[55,86]],print,4.4);
  line([[56,79],[66,77]],print,3.5);
  line([[67,55],[81,59],[77,74],[65,71]],print,4.8);
  line([[89,52],[86,68],[91,76],[96,80],[103,75]],print,5.4);
  line([[86,69],[101,62]],print,5.35);
  line([[98,51],[102,54]],print,3.85);
  line([[104,51],[108,54]],print,3.85);

  shape(pink,()=>{
    ctx.moveTo(53,136);ctx.quadraticCurveTo(60,132,77,135);
    ctx.quadraticCurveTo(83,143,83,150);ctx.quadraticCurveTo(91,150,95,158);
    ctx.quadraticCurveTo(98,163,94,164);ctx.lineTo(83,164);ctx.lineTo(82,161);
    ctx.lineTo(70,161);ctx.lineTo(69,165);ctx.lineTo(55,165);ctx.lineTo(53,161);
    ctx.quadraticCurveTo(43,163,39,159);ctx.quadraticCurveTo(39,155,47,153);
    ctx.quadraticCurveTo(48,143,53,136);
  },ink);
  shape("#d91456",()=>{
    ctx.moveTo(76,142);ctx.quadraticCurveTo(80,151,91,153);
    ctx.lineTo(94,158);ctx.lineTo(88,158);ctx.quadraticCurveTo(76,151,76,142);
  },null);
  shape(pink,()=>{
    ctx.moveTo(49,112);ctx.quadraticCurveTo(47,108,50,105);
    ctx.quadraticCurveTo(54,98,63,102);ctx.quadraticCurveTo(69,96,78,102);
    ctx.quadraticCurveTo(86,103,87,110);ctx.quadraticCurveTo(91,115,90,126);
    ctx.quadraticCurveTo(94,131,88,137);ctx.quadraticCurveTo(76,146,55,141);
    ctx.quadraticCurveTo(34,139,29,129);ctx.quadraticCurveTo(27,123,33,119);
    ctx.quadraticCurveTo(39,120,43,116);ctx.quadraticCurveTo(43,112,49,112);
  },ink,2);
  oval(58,105,9.2,7.4,"#fff5da",ink);
  oval(74,104,9.1,7.4,"#fff5da",ink);
  line([[51,104],[60,107],[66,107]],ink,1.75);
  line([[68,106],[76,104],[82,102]],ink,1.75);
  oval(60,106.5,1.55,1.95,ink);
  oval(73,106,1.55,1.95,ink);
  line([[47,118],[52,118]],ink,2.1);
  shape("#fff7df",()=>{
    ctx.moveTo(33,125);ctx.quadraticCurveTo(55,123,74,120);
    ctx.quadraticCurveTo(84,119,84,127);ctx.quadraticCurveTo(85,135,74,135);
    ctx.lineTo(36,135);ctx.quadraticCurveTo(32,132,33,125);
  },ink,2);
  line([[44,125],[45,135]],ink,1.7);
  line([[55,124],[56,135]],ink,1.7);
  line([[65,123],[67,134]],ink,1.7);
  line([[75,122],[77,133]],ink,1.7);
  line([[54,146],[57,152],[53,156]],ink,1.45);
  line([[72,148],[74,152],[70,154]],ink,1.45);
}

function paintHouseCurry(canvas,amount,time) {
  const {ctx,shape,oval,line,shade}=pencil(canvas,230,153);
  oval(115,124,92,15,"#8d674d41");
  oval(41,80,26,11,"#a95d5c","#754a50");
  oval(189,80,26,11,"#a95d5c","#754a50");
  shape(shade(60,70,["#df8672","#ab545e"]),()=>{
    ctx.moveTo(29,66);ctx.lineTo(34,113);ctx.quadraticCurveTo(44,135,115,135);
    ctx.quadraticCurveTo(183,135,196,113);ctx.lineTo(201,66);ctx.closePath();
  });
  oval(115,67,88,38,"#d39075","#784b54");
  oval(115,66,81,33,shade(37,65,["#b07a42","#865436","#ba744a"]),"#623d45");
  for(let i=0;i<29;i++){
    const angle=i*2.399+time*.002;
    const radius=Math.sqrt(i/29);
    const x=115+Math.cos(angle)*70*radius;
    const y=65+Math.sin(angle)*26*radius;
    oval(x,y,2+(i%4),1.4+(i%3)*.7,["#f4ad6e","#e3cb82","#9e7754","#ffdf96"][i%4]);
  }
  const tip=115+Math.cos(time*.0025)*23;
  line([[tip,67],[152,52],[185,21]],"#6c464a",8);
  line([[tip,67],[152,52],[185,21]],"#deb17e",5);
  oval(tip,67,9,4,"#e8bd87","#80554b");
  for(let i=0;i<3;i++){
    const x=72+i*39;
    shape(null,()=>{ctx.moveTo(x,44);ctx.quadraticCurveTo(x+9,36,x,29);ctx.quadraticCurveTo(x-8,20,x+4,12);},
      `rgba(255,246,211,${(.22+i*.12+amount*.003).toFixed(2)})`,2.5);
  }
}

function paintHouseTV(canvas,index,time) {
  const {ctx,shape,oval,box,line,shade}=pencil(canvas,210,114);
  const bob=Math.sin(time/380)*3;
  if(index===0){
    box(0,0,210,114,0,shade(0,114,["#e9f2cf","#bdd7b6"]),null);
    oval(154,35,23,21,"#e5a855");
    shape("#a7be89",()=>{
      ctx.moveTo(0,91);ctx.lineTo(42,47);ctx.lineTo(82,93);ctx.lineTo(127,59);ctx.lineTo(171,90);ctx.lineTo(210,68);ctx.lineTo(210,114);ctx.lineTo(0,114);
    },null);
    line([[42,47],[60,71],[49,69],[39,74],[29,65]],"#f8edcb",2.5);
    oval(65+bob,101,56,10,"#8eac84");
  } else if(index===1) {
    box(0,0,210,114,0,shade(0,114,["#aa799a","#684d82"]),null);
    for(let i=0;i<16;i++){
      const x=(i*31)%210,y=(i*17)%113;
      line([[x-3,y],[x+3,y]],"#ffecb4",1.3);
      line([[x,y-3],[x,y+3]],"#ffecb4",1.3);
    }
    const y=42+bob;
    shape("#ed8d76",()=>{ctx.moveTo(99,y);ctx.quadraticCurveTo(81,y+25,64,y+39);ctx.lineTo(112,y+31);ctx.lineTo(124,y);ctx.closePath();});
    line([[102,y+20],[94,y+41],[86,y+48]],"#284e69",8);
    line([[116,y+22],[131,y+41],[143,y+45]],"#284e69",8);
    box(99,y+1,22,28,7,"#5db8ac");
    line([[119,y+8],[147,y-11],[155,y-18]],"#fedc95",8);
    oval(111,y-6,16,15,"#f3cca1","#684861");
    line([[99,y-8],[121,y-8]],"#528388",6);
    oval(109,y+13,4,4,"#fff1bb");
  } else {
    box(0,0,210,114,0,shade(0,114,["#f2d7b9","#e0a68e"]),null);
    oval(105,95,58,14,"#986a63");
    oval(105,83,53,16,"#9cb191");
    oval(105,81,39,11,"#e7c385");
    oval(106,79,31,9,"#aa705c");
    for(let i=0;i<3;i++){
      shape(null,()=>{ctx.moveTo(82+i*25,62);ctx.quadraticCurveTo(86+i*25,52,82+i*25+bob,41);},"#fff0d1",2.5);
    }
  }
}

function paintHouseToy(canvas,index) {
  const {ctx,shape,oval,box,line,shade}=pencil(canvas,90,65);
  oval(46,55,34,5,"#865e5842");
  if(index===0){
    box(14,30,62,20,7,shade(30,20,["#f28e7d","#b86669"]));
    shape("#f0927b",()=>{ctx.moveTo(24,30);ctx.lineTo(34,18);ctx.lineTo(56,18);ctx.lineTo(66,30);ctx.closePath();});
    box(37,21,16,9,2,"#bbd8c8","#966e72");
    oval(29,50,8,8,"#56475e","#654559");oval(62,50,8,8,"#56475e","#654559");
    oval(29,50,3,3,"#f6d7a0");oval(62,50,3,3,"#f6d7a0");
  }else if(index===1){
    box(19,35,26,22,4,"#7db6ae");box(43,35,26,22,4,"#eba776");box(32,13,27,24,4,"#d98c9c");
    line([[39,23],[52,23]],"#fff2bb",2.6);
  }else{
    box(28,24,34,23,5,"#83b699");
    box(33,9,24,17,6,"#add1aa");
    line([[46,9],[46,4]],"#646567",2);
    oval(46,4,2.5,2.5,"#e38b84");
    oval(40,17,1.7,1.8,"#5d5363");oval(50,17,1.7,1.8,"#5d5363");
    line([[32,46],[29,55],[36,55]],"#75677a",5);line([[58,46],[61,55],[54,55]],"#75677a",5);
    line([[27,31],[20,41]],"#859c82",5);line([[63,31],[71,40]],"#859c82",5);
    oval(45,34,4,4,"#f8cf91");
  }
}
