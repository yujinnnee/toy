function ink(ctx,d,fill,stroke=null,width=1.4){
  const path=new Path2D(d);
  if(fill){ctx.fillStyle=fill;ctx.fill(path);}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(path);}
}

function oval(ctx,x,y,rx,ry,fill,stroke=null,width=1){
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}

function rect(ctx,x,y,w,h,r,fill,stroke=null,width=1){
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}

function shade(ctx,from,to,tones){
  const gradient=ctx.createLinearGradient(0,from,0,to);
  tones.forEach((tone,i)=>gradient.addColorStop(i/(tones.length-1),tone));
  return gradient;
}

function fract(n){return n-Math.floor(n);}
function mix(n){return fract(Math.sin(n*319.17+23.968)*17192.77);}

function glow(ctx,x,y,r,tone,fade=1){
  if(!fade)return;
  ctx.save();
  ctx.globalAlpha*=fade;
  const lamp=ctx.createRadialGradient(x,y,0,x,y,r);
  lamp.addColorStop(0,tone);
  lamp.addColorStop(1,`${tone.slice(0,7)}00`);
  oval(ctx,x,y,r,r,lamp);
  ctx.restore();
}

function star(ctx,x,y,s,color,alpha=1){
  ctx.save();
  ctx.translate(x,y);
  ctx.globalAlpha*=alpha;
  ink(ctx,`M0 ${-s} Q1 -1 ${s*.72} 0 Q1 1 0 ${s} Q-1 1 ${-s*.72} 0 Q-1 -1 0 ${-s}Z`,color);
  ctx.restore();
}

function spread(ctx,x,y,t,age,color,number=13,radius=88){
  if(age>2.35)return;
  const p=Math.max(0,age/2.35);
  for(let i=0;i<number;i++){
    const angle=i*2.4+mix(i),r=(18+radius*p)*(.3+mix(i+64)*.69);
    const size=(2.2+mix(i+96)*4.3)*Math.max(.2,1-p);
    star(ctx,x+Math.cos(angle)*r,y+Math.sin(angle)*r-age*13,size,color,(1-p)*(.55+.45*Math.sin(t*2+i)**2));
  }
}

function drawLiftIcon(canvas,name){
  const ctx=canvas.getContext("2d");
  ctx.setTransform(canvas.width/25,0,0,canvas.height/25,0,0);
  ctx.clearRect(0,0,25,25);
  ctx.lineJoin="round";
  ctx.lineCap="round";
  const color=["home","mute","sound"].includes(name)?"#f4e5b9":"#425455";
  const line=(d,size=1.8)=>ink(ctx,d,null,color,size);
  switch(name){
    case "home":
      line("M3 11 12.5 3 22 11 M6 9 V21 H19 V9 M10 21 V15 H15 V21");break;
    case "mute":
    case "sound":
      line("M3 10 H8 L13 5 V20 L8 16 H3Z");
      line(name==="mute"?"M17 9 22 16 M22 9 17 16":"M16 9 Q21 12.5 16 16 M19 6 Q26 12.5 19 19");break;
    case "open":
    case "close":
      line("M12.5 5 V20",1.4);
      line(name==="open"?"M9 7 3 12.5 9 18 M16 7 22 12.5 16 18":"M3 7 9 12.5 3 18 M22 7 16 12.5 22 18");break;
    case "random":
      line("M4 7 H7 Q10 7 12 12.5 T18 18 H21 M4 18 H7 Q10 18 12 12.5 T18 7 H21 M18 4 22 7 18 10 M18 15 22 18 18 21",1.7);break;
    case "book":
      line("M5 4 H20 V20 H7 A2 2 0 0 1 7 16 H20 M5 4 A2 2 0 0 0 3 6 V18 M8 8 H16 M8 11 H14");break;
  }
}

function fish(ctx,x,y,size,side,color,phase){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(side*size,size);
  const kick=Math.sin(phase)*4;
  ink(ctx,`M-17 -2 Q-26 ${-16+kick} -35 ${-14+kick} L-33 13 Q-23 12 -17 5Z`,"#a3cddba8","#30617a",1.3);
  ink(ctx,"M-18 0 Q-11 -13 7 -12 Q20 -11 26 0 Q17 12 0 12 Q-12 11 -18 0Z",
    shade(ctx,-12,12,[color,"#8ee2e3","#4987af"]),"#265872",1.35);
  ink(ctx,"M-9 -10 Q-3 -19 9 -14 L6 -9Z","#c0f1edb8","#578ea9",.95);
  ink(ctx,"M7 -8 Q2 0 8 7 M-1 -7 Q-7 0 -1 7",null,"#e9fde199",1.15);
  oval(ctx,16,-2,2.7,2.8,"#182f41","#d6edf7",.65);
  ctx.restore();
}

function aquarium(ctx,w,h,x,y,t,age){
  const colors=["#f2d9a2","#abede3","#ddc8ff","#9fcee8","#f9a89a"];
  for(let i=0;i<13;i++){
    const pace=19+mix(i+32)*24,side=i%3===0?-1:1;
    const turn=fract((t*pace+i*53)/(w+139));
    let fx=side===1?turn*(w+139)-69:w-turn*(w+139)+69;
    let fy=h*(.25+.48*mix(i*7.9+14))+Math.sin(t*.9+i)*9;
    if(age<3.75){
      const pull=.72*Math.sin(Math.min(1,age/3.75)*Math.PI);
      fx+=pull*(x+Math.sin(i*1.5)*48-fx);
      fy+=pull*(y+Math.cos(i)*63-fy);
    }
    fish(ctx,fx,fy,.39+mix(i+81)*.58,side,colors[i%colors.length],t*9+i);
  }
  for(let i=0;i<12;i++){
    const b=fract(mix(i*19.73)-t*(.058+mix(i+902)*.064));
    const bx=w*mix(i+80)+Math.sin(b*16+i)*5;
    const r=1.7+mix(i+77)*3.9;
    oval(ctx,bx,h*b,r,r,"#b3ddea24","#c4eeed9c",.8);
  }
  if(age<2.5){
    for(let i=0;i<16;i++)oval(ctx,x+(mix(i+6)-.5)*(38+age*35),y-24+age*42+mix(i+2)*46,2.1,2.1,"#f6db9cad");
  }
}

function cat(ctx,x,y,u,t,age){
  const p=age<2.65;
  ctx.save();
  ctx.translate(x,y+Math.sin(t*1.5)*1.8);
  ctx.scale(u,u);
  oval(ctx,1,14,52,13,"#674d4b44");
  const lean=p?Math.sin(age*2.25)*7:Math.sin(t)*1.3;
  ink(ctx,`M26 1 Q65 15 68 ${-7+lean} Q71 ${-19+lean} 63 ${-15+lean} Q58 -11 55 -2 Q50 4 29 -5Z`,
    "#d79570","#855e57",1.9);
  ink(ctx,"M-31 4 Q-26 -29 -8 -32 Q18 -40 37 -20 Q46 -6 39 8 Q32 18 -13 17 Q-36 18 -36 11Z",
    shade(ctx,-32,18,["#f0b788","#db936a","#f3c8a2"]),"#845f59",2.2);
  ink(ctx,"M9 -26 Q13 -18 17 -15 M20 -25 Q24 -17 27 -15 M28 -20 Q32 -14 35 -12",null,"#aa745d",2.2);
  oval(ctx,26,11,12,5,"#f5d1aa","#996f61",1.4);
  oval(ctx,-21,13,13,5,"#fff0d6","#996f61",1.5);
  ctx.save();
  ctx.translate(-16,-17);
  ctx.rotate(p?-.11*Math.sin(age*2.3):0);
  ink(ctx,"M-29 -14 -30 -41 Q-28 -46 -23 -42 L-7 -30 Q3 -32 15 -29 L29 -40 Q36 -42 34 -34 L31 -13 Q37 11 17 17 Q-2 25 -19 15 Q-38 10 -29 -14Z",
    shade(ctx,-42,18,["#e9a67a","#f4c68f","#ffead1"]),"#825c57",2);
  ink(ctx,"M-25 -34 -13 -27 -24 -20Z M29 -33 23 -23 16 -27Z","#eea4a0");
  ink(ctx,"M-15 -30 Q-12 -20 -9 -19 M0 -30 Q0 -22 5 -20 M13 -28 Q15 -23 19 -22",null,"#ba7d62",2);
  const blink=p || Math.sin(t*1.3)>.993;
  if(blink)ink(ctx,"M-18 -4 Q-13 1 -8 -4 M11 -4 Q16 1 21 -4",null,"#55464d",1.9);
  else{
    oval(ctx,-13,-4,2.9,3.45,"#564b4e");
    oval(ctx,16,-4,2.9,3.45,"#564b4e");
    oval(ctx,-13.8,-5.3,.75,.76,"#fff4e2");
    oval(ctx,15.1,-5.2,.75,.76,"#fff4e2");
  }
  oval(ctx,1,4,4,2.5,"#c68584");
  ink(ctx,"M1 6 Q-3 13 -8 9 M1 6 Q4 13 10 9 M-24 5 -33 2 M-24 9 -33 10 M27 5 35 2 M27 9 35 10",null,"#815a62",.85);
  ctx.restore();
  ctx.restore();
  if(p){
    for(let i=0;i<4;i++){
      const k=fract(age*.57+i*.22),hue=i%2?"#ffadab":"#ffdfb3";
      ctx.save();
      ctx.translate(x+(i-1.5)*18*u,y-24*u-k*67*u);
      ctx.scale(u,u);
      ctx.globalAlpha=(1-k)*.95;
      ink(ctx,"M0 6 Q-11 -1 -7 -5 Q-4 -9 0 -4 Q4 -9 8 -5 Q12 -1 0 6Z",hue,"#bb777e",.7);
      ctx.restore();
    }
  }
}

function falling(ctx,w,h,t,age,petals){
  const number=petals?27:50;
  for(let i=0;i<number;i++){
    const seed=mix(i*17.77);
    const gust=age<2.8?Math.sin(age/2.8*Math.PI)*67:0;
    const y=fract(mix(i*7.3)+t*(.055+seed*.11))*h;
    const x=fract(mix(i*7.918)+t*(.019+seed*.045))*w+Math.sin(t*1.4+i)*12+gust*(seed-.25);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(t*(petals?.94:.3)+i);
    ctx.globalAlpha=.47+seed*.42;
    if(petals){
      const s=.55+seed*.69;
      ctx.scale(s,s);
      ink(ctx,"M0 -5 Q4 -7 6 -4 Q9 2 0 7 Q-5 3 -5 -2 Q-4 -6 0 -5Z",i%3?"#fcc2cf":"#fff1e9","#cd88ab",.55);
    }else{
      const s=.83+seed*2.03;
      oval(ctx,0,0,s,s,"#f8fffb");
    }
    ctx.restore();
  }
}

function planet(ctx,x,y,u,t,age){
  const px=x+Math.sin(t*.25)*32*u, py=y+Math.sin(t*.45)*9*u;
  ctx.save();
  ctx.translate(px,py);
  ctx.scale(u,u);
  glow(ctx,0,0,69,"#8aaff96a",.8);
  ctx.save();
  ctx.rotate(-.21);
  oval(ctx,0,0,66,16,null,"#b6a7e29f",4);
  oval(ctx,0,0,72,20,null,"#bcbcf0ab",1.4);
  oval(ctx,0,0,76,23,null,"#908bd29f",2.1);
  ctx.restore();
  oval(ctx,0,0,43,43,shade(ctx,-43,43,["#ffd4ba","#caa7da","#777cbf","#414f91"]),"#c2ccf6",.9);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0,0,42.5,42.5,0,0,Math.PI*2);
  ctx.clip();
  ink(ctx,"M-67 -15 Q6 -21 60 -1 M-60 -5 Q6 -9 62 7 M-52 11 Q5 3 71 25",null,"#f3cebf88",7);
  ink(ctx,"M-62 23 Q7 14 58 29 M-60 36 Q12 26 50 37",null,"#7776b6",4.8);
  ctx.restore();
  ctx.save();
  ctx.rotate(-.21);
  for(const [rx,ry,width,color] of [[66,16,4,"#e2cbf2b9"],[72,20,1.4,"#bcbcf0"],[76,23,2.2,"#a4a3f0"]]){
    ctx.beginPath();
    ctx.ellipse(0,0,rx,ry,0,0,Math.PI);
    ctx.lineWidth=width;
    ctx.strokeStyle=color;
    ctx.stroke();
  }
  ctx.restore();
  if(age<2.75){
    const s=55+age*15,opacity=Math.max(0,1-age/2.75);
    ctx.globalAlpha=opacity;
    ctx.setLineDash([5,6]);
    oval(ctx,0,0,s,s,null,"#a8f0ff",1.5);
    ctx.setLineDash([]);
    ink(ctx,`M${-s} 0 h14 M${s} 0 h-14 M0 ${-s} v15 M0 ${s} v-15`,null,"#b9f8ff",1.75);
  }
  ctx.restore();
}

function ferris(ctx,x,y,r,t,bright){
  const dark="#665880", rim=bright?"#f6c4d9":"#b18db6";
  ctx.save();
  ctx.translate(x,y);
  glow(ctx,0,0,r*1.45,"#d490c642",bright?.8:.32);
  ink(ctx,`M${-r*.54} ${r*1.16} L-7 -4 H7 L${r*.54} ${r*1.16} M${-r*.44} ${r*.9} H${r*.44}`,
    null,"#514055",4.7);
  oval(ctx,0,0,r,r,null,dark,5);
  oval(ctx,0,0,r*.965,r*.965,null,rim,1.8);
  oval(ctx,0,0,r*.817,r*.817,null,bright?"#e1a7be":"#866e9d",1.85);
  const palette=["#ffb6b3","#ffdfa4","#b4ece5","#b7c8ff","#e4bafa"];
  for(let i=0;i<10;i++){
    const a=t*.27+i*Math.PI/5,dx=Math.cos(a)*r,dy=Math.sin(a)*r;
    ink(ctx,`M0 0 L${dx} ${dy}`,null,bright?"#fbcee198":"#766889",1.35);
    if(bright){
      for(let j=1;j<4;j++)oval(ctx,dx*j/4,dy*j/4,1.35,1.35,palette[(i+j)%palette.length]);
    }
    const size=Math.max(8,r*.112);
    ink(ctx,`M${dx} ${dy} v${size*.46}`,null,"#dbbdce",1.45);
    rect(ctx,dx-size*.57,dy+size*.45,size*1.14,size*.8,2,bright?palette[i%palette.length]:"#927499","#53415f",1.55);
    rect(ctx,dx-size*.33,dy+size*.58,size*.66,size*.32,1.1,bright?"#fff1cc":"#442e59");
  }
  oval(ctx,0,0,r*.125,r*.125,bright?"#ffdcaa":"#9b83ac","#5c4969",2);
  oval(ctx,0,0,r*.052,r*.052,bright?"#fff5cb":"#dfbcd5");
  ctx.restore();
}

function dinosaur(ctx,x,y,u,t,age,side){
  ctx.save();
  ctx.translate(x,y+Math.sin(t*4.4)*2.4*u);
  ctx.scale(side*u,u);
  oval(ctx,-7,12,58,10,"#28514e47");
  const shin=Math.sin(t*6.1)*7;
  ink(ctx,`M-26 -19 Q${-24+shin} 4 ${-39+shin} 9 H-50 Q-49 5 -38 0 L-42 -15Z M14 -23 Q${21-shin} -5 ${16-shin} 8 H8 L9 -4 -2 -17Z`,
    "#547f67","#33545c",1.7);
  ink(ctx,"M-43 -19 Q-17 -37 17 -28 Q29 -25 37 -31 Q44 -45 46 -60 Q47 -82 58 -90 Q69 -96 76 -87 Q86 -85 84 -77 Q83 -71 70 -70 Q65 -71 63 -67 Q58 -34 49 -15 Q43 1 9 3 Q-28 9 -48 -9 Q-64 -10 -84 -22 Q-64 -20 -43 -19Z",
    shade(ctx,-89,8,["#91c786","#72a170","#56866d"]),"#345460",2.1);
  ink(ctx,"M55 -63 Q58 -72 64 -75 M49 -47 Q52 -50 54 -56 M-33 -12 Q-6 0 26 -9",null,"#bed297a3",2);
  ink(ctx,`M-15 -12 Q${-17-shin} 5 ${-25-shin} 12 H-36 Q-34 7 -27 2 L-30 -8Z M35 -14 Q${37+shin} 6 ${30+shin} 12 H19 Q24 5 23 -3 L23 -11Z`,
    "#80a77a","#45615d",1.65);
  oval(ctx,71,-83,3.15,3.15,"#324457");
  oval(ctx,71.7,-84.2,1.05,1.05,"#eaf5d7");
  ink(ctx,age<2.5?"M72 -75 Q79 -72 82 -77":"M74 -75 81 -76",null,"#41615d",1.05);
  for(let i=0;i<6;i++)oval(ctx,-26+i*8,-19+Math.sin(i)*3,2.5,1.8,"#b8cb92ac");
  ctx.restore();
}

function ghost(ctx,x,y,u,color,t,age,i){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(u,u);
  ctx.rotate(Math.sin(t*1.7+i)*(age<3?.33:.13));
  glow(ctx,0,4,42,color,.43);
  ink(ctx,"M-25 17 Q-34 7 -29 -16 Q-23 -36 0 -37 Q25 -36 29 -17 Q33 0 29 18 Q27 22 22 18 Q14 10 8 19 Q0 28 -7 18 Q-14 10 -22 19 Q-25 23 -25 17Z",
    shade(ctx,-39,21,["#fff7f0",color,"#b1cbe8bd"]),"#b6a1d9",1.65);
  oval(ctx,-10,-10,3.1,5,"#554f77");
  oval(ctx,10,-10,3.15,5,"#554f77");
  oval(ctx,-17,-2,3.8,2.2,"#eca8c4");
  oval(ctx,17,-2,3.8,2.2,"#eca8c4");
  ink(ctx,"M-5 -1 Q0 7 5 -1",null,"#7d658a",1.65);
  ctx.restore();
}

function alienFlower(ctx,x,y,u,t,age,count){
  if(!count)return;
  const blooming=Math.min(1,age*1.65);
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(u,u);
  glow(ctx,0,0,60,"#fff4d0",.28);
  ctx.rotate(Math.sin(t)*.05);
  for(let i=0;i<6;i++){
    ctx.save();
    ctx.rotate(i*Math.PI/3);
    const size=11+blooming*32;
    ink(ctx,`M0 3 Q${-size*.63} ${-size*.45} 0 ${-size} Q${size*.64} ${-size*.52} 0 3Z`,
      shade(ctx,-size,4,["#fdf2d7",i%2?"#e9d6ee":"#f1d9c9"]),"#baaaca",1.15);
    ctx.restore();
  }
  oval(ctx,0,0,7.5,7.5,"#fae8a1","#c59d83",1.1);
  ctx.restore();
  spread(ctx,x,y-10*u,t,age,"#fff2be",12,43);
}

function arcadeCRT(ctx,x,y,u,t,age,count){
  if(!count)return;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(u,u);
  glow(ctx,0,0,50,"#d184f78a",.76);
  rect(ctx,-32,-20,64,41,5,"#172e55","#aeb3fa",1.4);
  for(let row=0;row<12;row++){
    ctx.fillStyle=row%2?"#5c89d94e":"#38579f40";
    ctx.fillRect(-29,-17+row*3,58,1);
  }
  for(let i=0;i<8;i++){
    const px=mix(i+8)*55-27,py=fract(mix(i*31)+t*.36)*34-17;
    ctx.fillStyle=i%2?"#91eac5":"#f9d3f2";
    ctx.fillRect(px,py,1.5,1.8);
  }
  ctx.translate(Math.sin(t*2.4)*17,4);
  ink(ctx,"M0 -11 3 -5 3 3 8 8 4 10 0 6 -4 10 -8 8 -3 3 -3 -5Z","#e8b1fa","#cfeaff",1);
  rect(ctx,-2,-3,4,5,1,"#76cbe5");
  ink(ctx,"M-2 8 0 14 2 8Z","#f9e3a3");
  ctx.restore();
}

function bottle(ctx,x,y,u,t,age){
  if(age>3.2)return;
  const rise=Math.min(1,age*2.5)*40, alpha=Math.min(1,(3.2-age)*2.8);
  ctx.save();
  ctx.translate(x,y-rise*u);
  ctx.rotate(Math.sin(age*2.8)*.14);
  ctx.scale(u,u);
  ctx.globalAlpha=alpha;
  glow(ctx,0,0,39,"#dffdbc7d",.9);
  ink(ctx,"M-7 -20 H7 V-10 Q16 -6 16 5 V25 Q16 29 10 29 H-10 Q-16 29 -16 24 V5 Q-16 -6 -7 -10Z",
    shade(ctx,-20,29,["#eefcd3","#bbdf96","#6fb785"]),"#558c7a",1.75);
  rect(ctx,-8,-24,16,7,2,"#e1f1c6","#6d9580",1.2);
  rect(ctx,-15,0,30,15,2,"#fff2bf","#c4d391",.75);
  oval(ctx,0,7,6,5,"#9dca7f","#5d9b73",.8);
  for(let i=0;i<4;i++)oval(ctx,-6+mix(i+3)*12,fract(t*.3+mix(i))*26-7,1.5,1.5,"#ffffffa0");
  ctx.restore();
}

function candle(ctx,x,y,u,t,age,count){
  const lit=count%2===0;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(u,u);
  rect(ctx,-4,-14,8,21,2,"#f5b0be","#a96585",1.1);
  ink(ctx,"M-3 -10 3 -13 M-3 -4 3 -7 M-3 2 3 -1",null,"#fff1c4",1.35);
  ink(ctx,"M0 -14 V-18",null,"#685271",1.0);
  if(lit){
    glow(ctx,0,-24,26,"#fff1a3ae",.85);
    ink(ctx,`M0 -17 Q-9 -20 ${Math.sin(t*7)*2} -34 Q10 -23 0 -17Z`,"#ffdb84","#e6987c",.8);
    oval(ctx,0,-22,2.4,4.9,"#fff1b5");
  }else if(age<3){
    ctx.globalAlpha=(1-age/3)*.71;
    ink(ctx,`M0 -19 Q-13 ${-28-age*6} 1 ${-37-age*8} T-4 ${-53-age*8}`,null,"#fff4f4",2.55+age*.72);
  }
  ctx.restore();
}

function prints(ctx,x,y,u,count){
  for(let i=0;i<Math.min(count*3,18);i++){
    const j=i%9,side=i%2?1:-1;
    const dx=x+(side*(12+mix(i)*7)+(i>=9?29:-15))*u,dy=y+(35-j*8+(i>=9?8:0))*u;
    ctx.save();
    ctx.translate(dx,dy);
    ctx.rotate(side*.2+j*.09);
    ctx.scale(u,u);
    rect(ctx,-4,-8,8,13,3,"#555976b2","#e1dbe47a",1.1);
    ink(ctx,"M-3 -5 3 -5 M-3 -2 3 -2 M-3 2 3 2",null,"#bdc4d89c",.85);
    ctx.restore();
  }
}

function paintWorld(ctx,w,h,room,x,y,t,age,count){
  const u=Math.min(w/252,h/433);
  const light=Math.max(0,1-age/2.45);
  ctx.lineCap="round";
  ctx.lineJoin="round";
  switch(room.id){
    case "aquarium":
      aquarium(ctx,w,h,x,y,t,age);
      break;
    case "lab": {
      glow(ctx,x,y,78*u,"#a18dffb5",.26+light*.69);
      for(let i=0;i<19;i++){
        const fy=fract(mix(i)+t*(.16+mix(i+73)*.17));
        const bx=x+Math.sin(fy*5+i)*(17+light*9)*u;
        const r=(1.1+mix(i+8)*2.8)*u;
        oval(ctx,bx,y+(32-fy*72)*u,r,r,i%2?"#c1a5ffbd":"#dcf6ffba");
      }
      spread(ctx,x,y,t,age,"#f0cffb",11,66*u);
      break;
    }
    case "mart":
      bottle(ctx,x,y,u,t,age);
      spread(ctx,x,y-20*u,t,age,"#fff4bd",9,61*u);
      break;
    case "cats":
      cat(ctx,x,y,u,t,age);
      break;
    case "toys":
      if(light){
        glow(ctx,x,y,70*u,"#ffe5a4",light*.71);
        const r=(16+Math.sin(age*11)*3)*u;
        oval(ctx,x,y,r,r*.86,"#ffedb78a","#fdf1c0",1.2);
        for(let i=0;i<8;i++)star(ctx,x+Math.cos(i*Math.PI/4+age)*r*2.1,y+Math.sin(i*Math.PI/4+age)*r*2.1,4*u,"#fff6bc",light);
      }
      spread(ctx,x,y,t,age,"#fbd67f",12,76*u);
      break;
    case "arcade":
      arcadeCRT(ctx,x,y,u*1.91,t,age,count);
      spread(ctx,x,y,t,age,"#f4c7ef",8,57*u);
      break;
    case "sakura":
      falling(ctx,w,h,t,age,true);
      break;
    case "swiss":
      falling(ctx,w,h,t,age,false);
      glow(ctx,x,y,78*u,"#ffdb91d9",light*.86);
      if(light)spread(ctx,x,y,t,age,"#fff4c8",9,58*u);
      break;
    case "desert":
      if(light){
        glow(ctx,x,y,76*u,"#fee8aab4",light);
        const r=(18+age*8)*u;
        oval(ctx,x,y,r,r*.56,null,"#ffe19ee6",1.45);
        for(let i=0;i<6;i++)star(ctx,x+Math.cos(i*1.22)*r*.83,y+Math.sin(i*1.22)*r*.46,4*u,"#fff1b5",light);
      }
      break;
    case "cloud":
      alienFlower(ctx,x,y,u,t,age,count);
      break;
    case "sweets":
      candle(ctx,x,y,u,t,age,count);
      break;
    case "orbit":
      planet(ctx,x,y,u,t,age);
      break;
    case "dinos": {
      const v=Math.sin(t*.47),px=x+v*w*.21;
      dinosaur(ctx,px,y,u*(.79+Math.sin(t*.35)*.08),t,age,Math.cos(t*.47)>0?1:-1);
      if(light)star(ctx,px+28*u,y-72*u,6*u,"#f8f1a8",light);
      break;
    }
    case "fair":
      ferris(ctx,x,y,Math.min(w*.383,103*u),t,count%2>0);
      break;
    case "strange":
      if(light){
        ctx.save();
        ctx.globalAlpha=light*.21;
        const drift=ctx.createLinearGradient(0,h*.25,w,h*.69);
        const pulse=.42+.27*Math.sin(age*4);
        drift.addColorStop(0,"#e1a3ff");
        drift.addColorStop(pulse,"#6de3e3");
        drift.addColorStop(1,"#e1a3ff");
        ctx.fillStyle=drift;
        ctx.fillRect(0,0,w,h);
        ctx.restore();
        for(let i=0;i<3;i++)oval(ctx,x,y,24+age*27+i*11,16+age*23+i*6,null,"#f6dfefb8",1.2);
      }
      spread(ctx,x,y,t,age,"#efdaf9",17,80*u);
      break;
    case "ghost": {
      const tones=["#e9dcff","#d9faf4","#ffe1e9"];
      for(let i=0;i<3;i++){
        const gx=x+(i-1)*52*u+Math.sin(t*(age<3?2.4:.75)+i*2.3)*16*u;
        const gy=y+Math.sin(t*1.6+i)*13*u-((i%2)*62+11)*u;
        ghost(ctx,gx,gy,(i%2?.7:.89)*u,tones[i],t,age,i);
      }
      spread(ctx,x,y-28*u,t,age,"#ffde9b",17,87*u);
      break;
    }
    case "moon":
      prints(ctx,x,y,u,count);
      spread(ctx,x,y,t,age,"#f8ecdc",8,40*u);
      break;
    default:
      glow(ctx,x,y,50*u,room.color,.21+light*.64);
      spread(ctx,x,y,t,age,"#fff0b9",23,87*u);
  }
}
