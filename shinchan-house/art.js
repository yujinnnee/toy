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
  const {ctx,shape,oval,box,line,shade}=pencil(canvas,124,140);
  const side=face==="left"||face==="right",back=face==="up";
  const bounce=phase?Math.abs(Math.sin(phase))*2.8:0;
  const kick=Math.sin(phase)*(side?9.8:5.8);
  oval(61,123,32,7,"#76534055");
  ctx.save();
  if(face==="left"){ctx.translate(124,0);ctx.scale(-1,1);}
  ctx.translate(0,-bounce);
  [[48,100],[72,100]].forEach(([x,y],i)=>{
    const swing=kick*(i?1:-1);
    line([[x,y],[x+swing*.72,113]],"#624752",10);
    line([[x,y],[x+swing*.72,112]],"#ffbf9e",6.5);
    oval(x+swing+(side?4:0),117,8.3,4.2,"#fff0cc","#6d4f50");
    line([[x+swing-3,117],[x+swing+4,117]],"#e19b86",1.1);
  });
  box(39,86,45,18,5,shade(86,21,["#ffe6a5","#e8b956"]));
  line([[60,94],[61,103]],"#b38959",1.4);
  const swing=kick*.49;
  line([[41,69],[34+swing,84],[34+swing,90]],"#644453",10);
  line([[41,68],[34+swing,84]],"#cf635f",6.5);
  oval(34+swing,90,4.2,4.7,"#ffcbab","#745052");
  shape(shade(64,31,["#ec8073","#c95360"]),()=>{
    ctx.moveTo(44,61);ctx.quadraticCurveTo(34,62,36,83);ctx.quadraticCurveTo(38,92,60,94);
    ctx.quadraticCurveTo(85,94,86,83);ctx.quadraticCurveTo(85,63,76,61);ctx.closePath();
  });
  if(!back)line([[51,66],[62,70],[76,65]],"#ffd2a0",3);
  line([[80,68],[88-swing,83],[88-swing,89]],"#644453",10);
  line([[80,68],[88-swing,83]],"#eb7a74",7);
  oval(88-swing,89,4.2,4.7,"#ffcbab","#745052");
  shape("#3c343d",()=>{
    ctx.moveTo(29,49);ctx.quadraticCurveTo(20,24,42,13);ctx.quadraticCurveTo(56,5,72,14);
    ctx.quadraticCurveTo(96,14,96,39);ctx.quadraticCurveTo(91,61,65,64);ctx.quadraticCurveTo(40,65,29,49);
  });
  if(!back){
    shape("#ffcdad",()=>{
      ctx.moveTo(30,39);ctx.quadraticCurveTo(35,34,47,34);ctx.quadraticCurveTo(54,28,66,28);
      ctx.quadraticCurveTo(84,31,90,39);
      ctx.quadraticCurveTo(94,45,side?99:92,51);
      ctx.quadraticCurveTo(92,66,62,67);ctx.quadraticCurveTo(37,66,31,56);ctx.quadraticCurveTo(26,51,30,39);
    });
    const x=side?76:48;
    line([[x-7,41],[x-1,37],[x+6,39]],"#443738",4.6);
    if(!side)line([[65,39],[71,36],[77,40]],"#443738",4.6);
    oval(x,47,2.5,blink?.6:3.4,"#47353e");
    if(!side)oval(72,47,2.5,blink?.6:3.4,"#47353e");
    oval(side?86:40,55,4.1,2.1,"#f69c95");
    if(!side)oval(81,55,4.1,2.1,"#f69c95");
    shape(null,()=>ctx.arc(side?84:61,54,4,0.12,Math.PI-.12),"#b96b70",1.7);
    if(side)oval(52,48,4.5,6,"#ffcbab","#8b5a59");
  }else{
    line([[39,29],[52,22],[62,22]],"#71606a",2.3);
    line([[56,59],[73,60]],"#634c55",1.35);
  }
  ctx.restore();
}

function paintHouseDog(canvas,phase=0,cheer=false) {
  const {ctx,shape,oval,line,shade}=pencil(canvas,120,100);
  const rise=cheer?Math.abs(Math.sin(phase))*8:Math.sin(phase)*1.6;
  const fur=shade(27,50,["#fff9e6","#e9d5bb"]);
  oval(60,84,39,6,"#80565755");
  ctx.translate(0,-rise);
  line([[34,62],[22,58],[15,48+Math.sin(phase)*3]],"#66525a",7.5);
  line([[34,62],[22,58],[15,48+Math.sin(phase)*3]],"#fff7df",5.1);
  oval(51,64,31,17,fur,"#65515a");
  [[29,76],[47,78],[67,78],[82,75]].forEach(([x,y])=>oval(x,y,6.3,7.2,"#fff2d8","#69535a"));
  shape("#fff4db",()=>{
    ctx.moveTo(52,53);ctx.quadraticCurveTo(43,38,55,32);ctx.quadraticCurveTo(59,20,72,26);
    ctx.quadraticCurveTo(81,18,94,27);ctx.quadraticCurveTo(106,28,109,41);
    ctx.quadraticCurveTo(111,49,104,55);ctx.quadraticCurveTo(98,67,74,66);ctx.quadraticCurveTo(55,65,52,53);
  },"#5f4e58");
  oval(61,45,8,10,"#f0d9c0","#6d5960");
  oval(82,44,2,cheer?1:2.7,"#574550");
  oval(98,45,2,cheer?1:2.7,"#574550");
  oval(91,51,4,2.4,"#68515a");
  shape(null,()=>ctx.arc(90,54,4,.1,Math.PI-.1),"#8b5d66",1.45);
  oval(76,54,3.7,1.6,"#ecaaa2");
  line([[69,64],[83,67],[93,65]],"#d07f84",2.8);
  oval(84,68,2.2,2.1,"#e4b75d","#93664f");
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