function ink(ctx,d,fill,stroke=null,weight=1.5){
  const path=new Path2D(d);
  if(fill){ctx.fillStyle=fill;ctx.fill(path);}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke(path);}
}
function oval(ctx,x,y,rx,ry,fill,stroke=null,weight=1){
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();}
}
function rect(ctx,x,y,w,h,r,fill,stroke=null,weight=1){
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();}
}
function ramp(ctx,y1,y2,tones){
  const fill=ctx.createLinearGradient(0,y1,0,y2);
  tones.forEach((tone,i)=>fill.addColorStop(i/(tones.length-1),tone));
  return fill;
}
function tint(a,b,k){
  return `rgb(${a.map((part,i)=>Math.round(part+(b[i]-part)*k)).join(",")})`;
}
function fraction(n){return n-Math.floor(n);}
function seed(n){return fraction(Math.sin(n*197.819+19.767)*19382.9381);}
function noise(n){
  const i=Math.floor(n), t=fraction(n), weight=t*t*(3-2*t);
  return seed(i)*(1-weight)+seed(i+1)*weight;
}
function glow(ctx,x,y,rx,ry,color,opacity=1){
  if(opacity<=0)return;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(1,ry/rx);
  ctx.globalAlpha*=opacity;
  const fill=ctx.createRadialGradient(0,0,0,0,0,rx);
  fill.addColorStop(0,color);
  fill.addColorStop(1,color.slice(0,7)+"00");
  oval(ctx,0,0,rx,rx,fill);
  ctx.restore();
}
function shadow(ctx,x,y,rx,ry,opacity=.55){glow(ctx,x,y,rx,ry,"#121824",opacity);}

function campLayout(width,height){
  const u=Math.min(width/444,height/525);
  const x=width*.502,y=height*.795;
  return {
    width,height,u,x,y,
    lantern:[x-151*u,y+16*u],
    mug:[x+139*u,y+47*u],
    kettle:[x+92*u,y-15*u],
    marsh:[x-64*u,y-67*u]
  };
}

function toolIcon(canvas,name){
  const ctx=canvas.getContext("2d");
  ctx.setTransform(canvas.width/32,0,0,canvas.height/32,0,0);
  ctx.clearRect(0,0,32,32);
  ctx.lineCap="round";
  ctx.lineJoin="round";
  const cream="#f5dfb4",stroke="#ad937e";
  const draw=(d,fill=null,edge=cream,w=1.6)=>ink(ctx,d,fill,edge,w);
  switch(name){
    case "home":
      draw("M5 14 16 5 27 14 M8 12 V26 H24 V12 M13 26 V18 H19 V26");break;
    case "mute":
    case "sound":
      draw("M5 12 H11 L17 7 V25 L11 20 H5Z","#c1a991");
      draw(name==="mute"?"M22 12 28 20 M28 12 22 20":"M21 12 Q25 16 21 20 M24 8 Q31 16 24 24");break;
    case "mountain":
      draw("M3 24 12 9 17 17 21 11 29 24Z","#71889b");
      draw("M8 16 12 9 15 14 12 14 10 17Z","#eee4cf",null);break;
    case "auto":
      draw("M16 3 Q25 13 25 20 Q25 28 16 29 Q7 28 7 20 Q7 15 12 11 Q12 16 15 16 Q18 12 16 3Z","#eda476");
      draw("M16 16 Q21 21 21 24 Q19 28 16 28 Q12 28 12 24 Q12 20 16 16Z","#ffe1a1",null);break;
    case "match":
      draw("M7 27 20 12",null,"#efd6a0",3.1);
      oval(ctx,21,10,3.7,5.4,"#d98779","#f2b696",1.2);
      draw("M25 4 27 2 M28 9 H31 M16 4 15 1",null,"#f1c885",1.4);break;
    case "wood":
      draw("M5 14 20 7 Q26 5 28 11 L29 18 Q27 21 24 22 L10 28Z","#ae795e");
      draw("M10 16 23 10 M10 23 25 15",null,"#e3ab77",1.2);
      oval(ctx,8.5,21,5.2,6.4,"#e7b780","#7e685e",1.3);
      oval(ctx,8.6,21,2.65,3.65,null,"#a07b61",.8);break;
    case "fan":
      draw("M16 24 Q7 20 4 10 Q5 5 12 5 Q16 3 21 5 Q29 5 29 11 Q24 20 16 24Z","#a0bcae");
      draw("M16 25 9 10 M16 24 15 7 M16 24 23 9",null,"#6d8586",1.2);
      draw("M16 22 16 29",null,"#f1d39c",2.2);break;
    case "water":
      draw("M10 9 25 9 22 27 H12Z","#8db4d0");
      draw("M10 13 Q3 11 5 17 Q6 20 10 20 M11 11 Q17 15 25 11",null,"#e1e9d5",1.5);
      draw("M23 4 Q26 0 29 5 Q30 8 26 8 Q22 8 23 4Z","#b6e7ed",null);break;
    case "snack":
      draw("M5 29 23 11",null,"#e6ba85",2.75);
      rect(ctx,13,5,15,14,4,"#ffead4",stroke,1.25);
      draw("M15 8 23 8 M22 15 26 14",null,"#ceaf96",1.13);break;
    case "kettle":
      draw("M11 11 Q7 2 16 2 Q26 2 22 11 M5 13 2 10 Q1 17 7 19",null,"#d3b48b",1.65);
      draw("M8 15 Q10 8 20 10 Q28 12 28 22 Q27 28 17 29 Q8 28 6 23 Q6 18 8 15Z","#7aaea0");
      draw("M10 12 Q15 8 21 10 M13 8 H19 M8 24 Q18 27 24 23",null,"#f5dfb4",1.2);break;
    case "lantern":
      draw("M11 8 Q10 2 16 2 Q22 2 21 8",null,"#ead1a0",1.5);
      draw("M9 9 H23 L25 12 H7Z","#cba474");
      rect(ctx,10,12,12,12,2,"#f2d698","#cfad80",1.35);
      draw("M9 24 H23 L25 27 H7Z","#ca9f76");
      draw("M16 15 Q19 18 16 22 Q12 21 16 15Z","#e5916b",null);break;
  }
}

function stone(ctx,x,y,s,phase,heat){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate((seed(phase+4)-.5)*.58);
  ctx.scale(s*(.86+seed(phase+89)*.29),s*(.81+seed(phase+96)*.35));
  const hot=Math.min(1,heat)*.55;
  const warmth=limit(heat*1.23);
  const top=tint([130,147,157],[173,138,121],warmth);
  const base=tint([65,86,107],[101,93,106],warmth);
  ink(ctx,"M-21 -1 Q-20 -9 -9 -12 Q0 -17 12 -12 Q19 -9 22 -2 Q21 7 14 11 Q-5 15 -15 9 Q-20 6 -21 -1Z",ramp(ctx,-14,12,[top,base,"#394453"]),"#364150",1.65);
  ink(ctx,"M-17 -6 Q-8 -14 4 -12 Q10 -13 15 -8 L8 -5 -1 -6 -12 -4Z","#a5a5a288");
  ink(ctx,"M-15 4 -9 6 -5 4 6 6 M9 9 16 6",null,"#a5a5a14d",1.15);
  if(hot){
    ctx.globalAlpha=hot;
    ink(ctx,"M-13 -6 Q-2 -12 10 -9 M12 -7 17 -4",null,"#ffbe91",1.75);
  }
  ctx.restore();
}

function stoneRing(ctx,heat,front){
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7, sy=Math.sin(a);
    if((sy>=-.15)!==front)continue;
    const x=Math.cos(a)*(111+seed(i)*6),y=sy*32+9;
    stone(ctx,x,y,.79+seed(i*3)*.34,i,heat*(sy<0?1:.86));
  }
}

function warmWood(ctx,x,y,angle,width,depth,burn,phase,heat){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  const L=width/2,D=depth/2;
  const char=limit((burn-.11)/.74),split=char>.49;
  const top=tint([189,137,105],[105,76,70],char);
  const mid=tint([150,103,71],[70,57,69],char);
  const deep=tint([105,74,67],[48,44,57],char);
  ink(ctx,`M${-L} 0 Q${-L+2} ${-D} ${-L+11} ${-D+1} Q0 ${-D-4} ${L-5} ${-D} Q${L+8} -5 ${L-2} ${D-2} Q0 ${D+3} ${-L+7} ${D-1} Q${-L-5} 7 ${-L} 0Z`,
    ramp(ctx,-D,D,[top,mid,deep]),"#473b44",1.85);
  for(let i=0;i<7;i++){
    const iy=-D+3+i*(depth-5)/8;
    const wave=(1-seed(i*7+phase))*4.1;
    ink(ctx,`M${-L+10} ${iy} Q${-L*.47} ${iy-wave} -7 ${iy+1} Q${L*.38} ${iy+wave} ${L-4} ${iy}`,
      null,split?(i%2?"#99818447":"#2e283497"):(i%2?"#e5a67870":"#694b479f"),1.0+seed(i+phase)*.92);
  }
  oval(ctx,-L+4,0,D*.65,D*.94,split?"#b78a71":"#d9a979","#75594f",1.35);
  oval(ctx,-L+4,0,D*.46,D*.69,null,split?"#845e56":"#b27c5e",1.05);
  oval(ctx,-L+3,0,D*.25,D*.43,null,"#a9775e",.88);
  ink(ctx,`M${-L+1} ${-D*.65} l3 ${D*.4} -2 3 2 ${D*.42}`,null,"#94705b",.9);
  if(heat>.09 && burn>.08){
    for(let i=0;i<5;i++){
      const dx=(seed(i+phase)-.5)*width*.77;
      const dy=(seed(i*3+phase)-.5)*depth*.6;
      ctx.globalAlpha=.14+heat*.61*(.56+noise(phase+i*5)*.44);
      ink(ctx,`M${dx} ${dy+4} l5 -4 7 1 4 -3`,null,split?"#fb9161":"#ebab6c",1.15);
    }
  }
  ctx.restore();
}

const outerFlame=["#ffac5500","#ee63316f","#f37c3cce","#f99b4cf1","#ffb964ed","#fabc6900"];
const midFlame=["#ffdf8300","#ffb5534f","#ffc35eb8","#ffd487e8","#ffe5a1f0","#ffdb8f00"];
const coreFlame=["#fff0a502","#ffde7e5f","#ffe8a2c9","#fff0b8ee","#fff2b0ed","#fff0ad00"];

function flameTongue(ctx,x,y,length,wide,t,seedValue,wind,palette){
  const left=[],right=[],steps=25;
  const flow=t*(1.9+seed(seedValue)*.9);
  for(let j=0;j<=steps;j++){
    const p=j/steps;
    const sway=(noise(flow*1.8-p*4.6+seedValue*12)-.5)*28*p+
      Math.sin(t*4.7-p*8.5+seedValue)*wide*.48*p+wind*p*p*38;
    const edge=wide*Math.pow(1-p,.84)*(.27+.74*Math.sin(p*Math.PI)**.48)*
      (.71+.48*noise(flow-p*5+seedValue*16));
    const cx=x+sway;
    left.push([cx-edge,y-length*p]);
    right.push([cx+edge*(.92+(noise(flow*1.2+seedValue+p*3)-.5)*.45),y-length*p]);
  }
  ctx.beginPath();
  ctx.moveTo(...left[0]);
  for(const points of [left,right.reverse()]){
    for(let j=1;j<points.length;j++){
      const prev=points[j-1],next=points[j];
      ctx.quadraticCurveTo(prev[0],prev[1],(prev[0]+next[0])/2,(prev[1]+next[1])/2);
    }
  }
  ctx.closePath();
  const fill=ctx.createLinearGradient(0,y-length,0,y);
  const offsets=[0,.19,.44,.73,.914,1];
  palette.forEach((color,i)=>fill.addColorStop(offsets[i],color));
  ctx.fillStyle=fill;
  ctx.fill();
}

function paintFlame(ctx,t,heat,wind){
  if(heat<.009)return;
  const energy=Math.min(1.23,heat);
  const size=45+154*energy;
  ctx.save();
  ctx.globalAlpha=Math.min(1,energy*2.25);
  glow(ctx,wind*20,-size*.36,97,size*.88,"#fc8a4385",.62);
  glow(ctx,2,-10,83,31,"#ffc264a0",.81);
  for(let i=0;i<9;i++){
    const a=seed(i*3+15);
    const spread=(i-4)*12.1;
    const base=1-(i%3)*3;
    const rise=size*(.57+.42*(1-Math.abs(i-4)/5)+noise(t*3+i*5)*.32);
    ctx.globalAlpha=Math.min(.97,energy*(1.56+a*.33));
    flameTongue(ctx,spread,base,rise,18+a*12,t,i+2,wind,outerFlame);
  }
  for(let i=0;i<7;i++){
    const a=seed(i*18), rise=size*(.4+.34*a+.21*noise(t*3.7+i*18));
    ctx.globalAlpha=Math.min(.81,energy*1.72);
    flameTongue(ctx,(i-3)*10.6,5-i%3*4,rise,12+a*10,t+.2,i+21,wind*.92,midFlame);
  }
  for(let i=0;i<9;i++){
    const flick=fraction(t*(.72+seed(i+112)*.47)+seed(i+798));
    const curl=(1-flick)*(26+seed(i)*22);
    const dx=(seed(i+442)-.5)*(69-29*flick)+wind*flick*27;
    ctx.globalAlpha=Math.sin(flick*Math.PI)*energy*.25;
    flameTongue(ctx,dx,-size*(.22+.53*flick),curl,4+seed(i+57)*6,t,i+82,wind,midFlame);
  }
  for(let i=0;i<4;i++){
    const a=seed(i*5+14);
    const rise=size*(.24+.31*a+.21*noise(t*4+i*3));
    ctx.globalAlpha=Math.min(.77,energy*1.64);
    flameTongue(ctx,(i-1.5)*12.9,6-i%3*3,rise,10+a*8.5,t+.8,i+44,wind*.61,coreFlame);
  }
  for(let i=0;i<3;i++){
    const lift=fraction(t*.9+seed(i+56)), wisp=size*(.15+seed(i+55)*.19);
    ctx.globalAlpha=Math.sin(lift*Math.PI)*energy*.43;
    flameTongue(ctx,(i-1)*22+wind*lift*29,-size*(.62+lift*.45),wisp,5+seed(i+9)*5,t,i+72,wind,outerFlame);
  }
  ctx.restore();
}

function makeParticles(){
  const sparks=[],smoke=[],drops=[];
  let sparkCarry=0,smokeCarry=0;
  return {
    water(){
      for(let i=0;i<36;i++){
        const angle=Math.random()*Math.PI;
        drops.push({x:(Math.random()-.5)*61,y:-Math.random()*44-6,vx:Math.cos(angle)*110,vy:-(22+Math.random()*96),life:.35+Math.random()*.48,size:1.2+Math.random()*2.5});
      }
    },
    advance(camp,dt){
      const forced=camp.waterAge<1.6;
      sparkCarry+=dt*camp.heat*(16+camp.boost*20);
      smokeCarry+=dt*(camp.heat*.96+camp.coal*.31+(forced?8*(1-camp.waterAge/1.6):0));
      while(sparkCarry>=1){
        sparkCarry--;
        sparks.push({x:(Math.random()-.5)*97,y:-9-Math.random()*27,vx:(Math.random()-.5)*39+camp.boost*19,vy:-33-Math.random()*101,life:.38+Math.random()*1.43,size:.65+Math.random()*2.35});
      }
      while(smokeCarry>=1){
        smokeCarry--;
        const steam=forced;
        const total=steam?1.4+Math.random()*1.1:2.85+Math.random()*1.75;
        smoke.push({x:(Math.random()-.5)*54,y:steam?-17:-71-Math.random()*48,vx:(Math.random()-.5)*12+camp.boost*15,
          vy:-(steam?39:25)-Math.random()*34,life:total,total,size:15+Math.random()*18,steam});
      }
      for(const [items,gravity] of [[sparks,23],[smoke,3],[drops,350]]){
        for(let i=items.length-1;i>=0;i--){
          const p=items[i];
          p.life-=dt;
          if(p.life<=0 || (items===drops&&p.y>7)){items.splice(i,1);continue;}
          p.x+=p.vx*dt;
          p.y+=p.vy*dt;
          p.vy+=gravity*dt;
        }
      }
    },
    paint(ctx,kind,t){
      if(kind==="smoke"){
        for(const p of smoke){
          const age=1-p.life/p.total;
          const rx=p.size*(.63+age*1.39);
          glow(ctx,p.x+Math.sin(t*1.4+p.size)*age*24,p.y,rx,rx*.57,p.steam?"#e5e0d8":"#9a9baf",Math.sin(age*Math.PI)*(p.steam?.24:.066));
        }
      }else if(kind==="spark"){
        for(const p of sparks){
          const a=limit(p.life*1.8)*(.48+noise(t*13+p.size)*.51);
          glow(ctx,p.x,p.y,p.size*3.5,p.size*3.5,"#ffad66",a*.59);
          ctx.save();
          ctx.globalAlpha=a;
          ink(ctx,`M${p.x-p.vx*.027} ${p.y-p.vy*.037} L${p.x} ${p.y}`,null,"#ffb47f",p.size*.67);
          oval(ctx,p.x,p.y,p.size*.58,p.size*.69,p.size>1.65?"#ffdd9c":"#ffc381");
          ctx.restore();
        }
      }else{
        for(const p of drops){
          ctx.save();
          ctx.globalAlpha=limit(p.life*2.2);
          ink(ctx,`M${p.x-p.vx*.019} ${p.y-p.vy*.017} L${p.x} ${p.y}`,null,"#acd5e7",p.size*.8);
          ctx.restore();
        }
      }
    }
  };
}

function paintPit(ctx,camp,t,particles){
  const beat=.92+noise(t*4.1)*.16;
  const heat=camp.heat*beat;
  shadow(ctx,0,17,149,42,.75);
  oval(ctx,0,12,111,32,ramp(ctx,-10,35,["#404450","#342c38","#28323f"]),"#4e5160",1.1);
  glow(ctx,0,4,97,36,"#dd6936b5",Math.max(heat*.61,camp.coal*.44));
  for(let i=0;i<38;i++){
    const x=(seed(i*4.1)-.5)*172, y=(seed(i+407)-.5)*37+10;
    const size=1.3+seed(i+801)*4.8;
    oval(ctx,x,y,size,size*.52,i%3?"#47404d":"#645555");
    if(camp.coal>.08){
      const glowLevel=camp.coal*(.18+noise(t*2+i*8)*.67);
      glow(ctx,x,y,size*2.2,size,"#f48c51",glowLevel);
      if(i%3)oval(ctx,x-1,y,size*.46,.9,`rgba(251,136,76,${glowLevel})`);
    }
  }
  stoneRing(ctx,heat,false);
  function putLog(log){
    const [x,y,angle]=logPositions[log.slot];
    const fall=(log.fall/.57)**1.6;
    const size=Math.sqrt(log.left);
    ctx.save();
    if(log.left<.14)ctx.globalAlpha=.38+log.left*4.43;
    warmWood(ctx,x+fall*77,y-fall*121,angle+fall*1.2,(114+seed(log.slot+8)*23)*(.68+.32*size),13+7*size,1-log.left,log.slot+24,heat);
    ctx.restore();
  }
  const frontLog=heat>.12?camp.logs.find(log=>log.slot===0&&!log.fall):null;
  const stack=[...camp.logs].sort((a,b)=>(a.fall>0)-(b.fall>0)||a.slot-b.slot);
  for(const log of stack)if(log!==frontLog)putLog(log);
  particles?.paint(ctx,"smoke",t);
  paintFlame(ctx,t,heat,camp.boost*.32);
  if(frontLog)putLog(frontLog);
  particles?.paint(ctx,"spark",t);
  if(camp.fanAge<1.2){
    ctx.save();
    ctx.globalAlpha=Math.min(1,camp.fanAge/.07,(1.2-camp.fanAge)/.18)*.42;
    for(let i=0;i<6;i++){
      const travel=fraction(camp.fanAge*3+i*.17);
      const dx=-88+travel*72, y=-32+i*6+travel*12;
      ink(ctx,`M${dx} ${y} q12 1 23 5`,null,"#cbdde0",1.25);
    }
    ctx.restore();
  }
  stoneRing(ctx,heat,true);
  if(camp.fanAge<1.2){
    ctx.save();
    ctx.globalAlpha=Math.min(1,camp.fanAge/.07,(1.2-camp.fanAge)/.18);
    // Pivot at the handle; the fan head points inward toward the logs.
    ctx.translate(-170,-38);
    ctx.rotate(1.9+Math.sin(t*22)*.2);
    ctx.translate(0,-43);
    shadow(ctx,3,34,28,7,.4);
    ink(ctx,"M-4 0 -4 43 Q0 49 4 43 V0Z",ramp(ctx,0,46,["#e6c48f","#b48b5e"]),"#735c48",1.5);
    ink(ctx,"M0 17 Q-31 7-36-20 Q-40-44-15-49 Q0-57 15-49 Q40-44 36-20 Q31 7 0 17Z",
      ramp(ctx,-52,17,["#c3d8b7","#92b4a2","#6e998b"]),"#496e69",2);
    for(let rib=0;rib<7;rib++){
      const angle=-Math.PI*.92+rib*Math.PI*.14;
      const x=Math.cos(angle)*32,y=-18+Math.sin(angle)*30;
      ink(ctx,`M0 15 Q${x*.4} -9 ${x} ${y}`,null,"#e6d5a0",1.1);
    }
    ink(ctx,"M-29 -29 Q-22-46-9-45 M-23 -16 Q-5-23 12-17 T29-19",null,"#e0e8c7",1.3);
    oval(ctx,0,15,4,2.4,"#dfc28e","#887956",1);
    ctx.restore();
  }
  particles?.paint(ctx,"water",t);
}

function paintLantern(ctx,x,y,u,brightness,t){
  ctx.save();ctx.translate(x,y);ctx.scale(u,u);
  shadow(ctx,1,19,43,11,.57);
  glow(ctx,1,-16,74,84,"#ffbe777f",brightness);
  ink(ctx,"M-13 -48 Q-16 -63 0 -66 Q16 -63 13 -47",null,"#b4ac9b",2.5);
  ink(ctx,"M-13 -41 -20 -25 V8 Q-17 15 -13 14 H17 Q21 9 20 2 V-25 L13 -42Z",ramp(ctx,-41,14,["#726d66","#46545f","#465562"]),"#333745",1.8);
  rect(ctx,-15,-42,30,52,7,ramp(ctx,-42,10,brightness>.05?["#f4e2aa","#efc388","#b77759"]:["#778695","#4f6479","#526673"]),"#635f63",1.35);
  rect(ctx,-20,-46,40,8,3,"#9c8c76","#514e54",1.4);
  rect(ctx,-22,8,44,9,4,"#8e7d69","#51494d",1.6);
  ink(ctx,"M-12 -38 -10 6 M13 -38 11 6 M-11 -31 10 -35",null,"#dee0bc9a",1.5);
  if(brightness>.01){
    const flick=.84+noise(t*4)*.17;
    glow(ctx,0,-12,20,23,"#fff1b0",brightness*flick*.69);
    ink(ctx,`M0 -3 Q-9 -7 ${Math.sin(t*5)*2} -26 Q11 -8 0 -3Z`,"#ffdc8d","#d98f62",.9);
    oval(ctx,0,-10,3.1,5.5,"#fff3c4");
  }else ink(ctx,"M0 -3 V-13",null,"#aaa79b",1.3);
  ctx.restore();
}

function paintMug(ctx,x,y,u,camp,t){
  ctx.save();ctx.translate(x,y);ctx.scale(u,u);
  if(camp.sipAge<.62)ctx.translate(0,-Math.sin(camp.sipAge/.62*Math.PI)*14);
  shadow(ctx,1,16,36,8,.56);
  ink(ctx,"M16 -13 Q34 -20 35 -6 Q33 7 18 6 L19 1 Q29 0 30 -6 Q29 -12 18 -8Z","#a0b8bd","#586f7e",1.55);
  ink(ctx,"M-22 -13 -17 11 Q-15 20 0 20 Q16 20 19 11 L22 -13Z",ramp(ctx,-14,22,["#9dbdbe","#6896a6","#527289"]),"#3f5c70",1.8);
  ellipseRim(ctx,camp.mug);
  ink(ctx,"M-14 4 Q-9 15 1 15",null,"#b2cbca6f",1.7);
  if(camp.mug)steamLines(ctx,-2,-18,t,.47);
  ctx.restore();
}

function ellipseRim(ctx,amount){
  oval(ctx,0,-13,22,8,"#c5d7cc","#506575",1.55);
  oval(ctx,0,-12.5,18,4.8,amount?"#926852":"#819b9e","#6c7e81",.8);
  if(amount)oval(ctx,0,-12.1+(3-amount)*.75,16.5-(3-amount)*.9,4-(3-amount)*.39,"#80594d","#e3c898a5",.8);
}

function steamLines(ctx,x,y,t,strength){
  for(let i=0;i<3;i++){
    const f=fraction(t*(.43+i*.08)+i*.31), drift=Math.sin(t*2+i)*4;
    ctx.save();
    ctx.globalAlpha=strength*Math.sin(f*Math.PI);
    ink(ctx,`M${x+i*5-5} ${y-f*24} q${9+drift} -10 0 -19 t-2 -14`,null,"#edf3e9",1.65+f*.83);
    ctx.restore();
  }
}

function paintKettle(ctx,x,y,u,camp,t){
  const pour=camp.kettle==="pour"?Math.sin(Math.min(1,camp.pourAge/1.22)*Math.PI):0;
  ctx.save();ctx.translate(x+pour*24*u,y+pour*9*u);ctx.rotate(pour*.53);ctx.scale(u,u);
  shadow(ctx,0,19,47,10,.58);
  ink(ctx,"M-24 -21 Q-32 -47 0 -54 Q32 -50 26 -22",null,"#3b4b57",6.2);
  ink(ctx,"M-23 -24 Q-29 -48 0 -50 Q30 -47 23 -24",null,"#aa9476",2.45);
  ink(ctx,"M24 -11 Q32 -14 40 -31 L51 -28 Q45 -6 29 3Z",ramp(ctx,-31,5,["#aeb8a7","#678b84","#365968"]),"#3f5260",1.8);
  ink(ctx,"M-22 -20 Q-12 -33 5 -29 Q28 -27 33 -8 Q36 9 19 17 Q6 23 -17 17 Q-34 13 -34 -3 Q-35 -12 -22 -20Z",
    ramp(ctx,-30,21,["#9ab9a6","#729e92","#486d72","#39586c"]),"#425968",2);
  oval(ctx,0,-26,24,7,"#a4beb3","#5a7679",1.65);
  oval(ctx,0,-30.5,8,4.5,"#ddc7a0","#7a736d",1.15);
  ink(ctx,"M-28 -6 Q-24 8 -13 11 M-17 -22 Q-4 -27 12 -25",null,"#c9e3d184",1.8);
  if(camp.boil>.29 && camp.kettle!=="pour")steamLines(ctx,24,-30,t,camp.boil*.61);
  ctx.restore();
}

function paintMarsh(ctx,x,y,u,marsh,t){
  const eaten=marsh.eaten>0?Math.sin(marsh.eaten/.48*Math.PI):0;
  ctx.save();ctx.translate(x-eaten*31*u,y+Math.sin(t*2.2)*1.8*u-eaten*25*u);ctx.scale(u,u);
  ctx.rotate(-.58-eaten*.34);
  ink(ctx,"M-147 0 H8",null,"#634d44",5.5);
  ink(ctx,"M-146 -1 H10",null,"#d5a77a",2.65);
  ink(ctx,"M-140 -1 H-29 M-24 -1 H6",null,"#f2c194",.8);
  if(!marsh.eaten || marsh.eaten>.24){
    const toast=marsh.toast;
    const tone=toast<.31?["#fff0d4","#f3dfc1","#bfa998"]:toast<.71?["#ffe4b2","#dfa879","#ad816e"]:["#ffdfae","#c48862","#966c5e"];
    rect(ctx,-11,-13,37,26,7,ramp(ctx,-13,13,tone),"#9d7880",1.4);
    oval(ctx,21,0,7.6,12.1,toast>.65?"#e6a977":"#f2d8b8","#b8937b",1);
    if(toast>.29){
      for(let i=0;i<7;i++)oval(ctx,-7+seed(i+5)*32,-9+seed(i+7)*18,1.1+seed(i+9)*2.25,1.15,"#8d5c4d6d");
    }
    ink(ctx,"M-7 -8 Q2 -12 13 -8",null,"#fff2d5bb",1.3);
  }
  ctx.restore();
}

function matchstick(ctx,x,y,u,t){
  ctx.save();ctx.translate(x,y);ctx.scale(u,u);ctx.rotate(-.79);
  ink(ctx,"M-34 5 H22",null,"#805f55",5.5);
  ink(ctx,"M-33 4 H22",null,"#e7c296",2.8);
  oval(ctx,23,4,5.5,3.5,"#ad695c","#ddb099",.8);
  ctx.translate(23,-1);ctx.rotate(.79);
  glow(ctx,0,-6,21,25,"#ff903b9d",.82);
  flameTongue(ctx,0,-2,17+noise(t*5)*7,5.4,t,26,.04,midFlame);
  ctx.restore();
}

function weather(ctx,w,h,where,t){
  if(where.id==="snow" || where.id==="rain"){
    const snow=where.id==="snow";
    for(let i=0;i<(snow?52:73);i++){
      const d=seed(i*11+2), y=fraction(seed(i+70)+t*(snow?.037+d*.069:.66+d*.85))*h;
      const x=fraction(seed(i*5.2+8)+t*(snow?.024:.23)*(.6+d))*w+Math.sin(t+i)*8;
      ctx.save();
      ctx.globalAlpha=(snow?.35:.24)+d*(snow?.55:.34);
      if(snow)oval(ctx,x,y,.72+d*1.8,.72+d*1.8,"#ecf6fb");
      else ink(ctx,`M${x-5-d*6} ${y-13-d*19} L${x} ${y}`,null,"#a4d2ef",.65+d*.75);
      ctx.restore();
    }
  }else if(where.id==="forest"){
    for(let i=0;i<15;i++){
      const x=w*seed(i+214)+Math.sin(t*.76+i)*14, y=h*(.49+seed(i*12.7)*.25)+Math.cos(t*.85+i*2)*8;
      const a=.38*Math.sin(t*1.74+i*3)**2;
      glow(ctx,x,y,5+seed(i+65)*5,5+seed(i+65)*5,"#cce99e",a);
    }
  }else if(where.id==="shore" || where.id==="lake"){
    for(let i=0;i<15;i++){
      const d=seed(i*25),x=w*seed(i+631), y=h*(.46+d*.152);
      const a=Math.sin(t*(where.id==="shore"?1.1:.54)+i)**4*.21;
      ctx.save();ctx.globalAlpha=a;
      ink(ctx,`M${x} ${y} q${w*.085} -1 ${w*.176*seed(i+666)} 1`,null,"#b5dbf1",.65);
      ctx.restore();
    }
  }else{
    for(let i=0;i<14;i++){
      const x=fraction(seed(i+51)+t*.072)*w, y=h*(.71+seed(i*7.436)*.13);
      glow(ctx,x,y,7,1.4,"#cf9b8f",.13*Math.sin(t+i)**2);
    }
  }
}

function shooting(ctx,w,h,star,t){
  if(!star)return;
  const f=limit((t-star.at)/1.68);
  if(f===1)return;
  const x=w*(star.x+f*.57), y=h*(star.y+f*.108);
  const light=Math.sin(f*Math.PI)**.61;
  ctx.save();ctx.globalAlpha=light;
  const fill=ctx.createLinearGradient(x-w*.25,y-h*.047,x,y);
  fill.addColorStop(0,"#c1ddff00");
  fill.addColorStop(1,"#f2f5ee");
  ink(ctx,`M${x-w*.25} ${y-h*.047} Q${x-w*.09} ${y-10} ${x} ${y}`,null,fill,1.7);
  glow(ctx,x,y,11,11,"#fff1ce",.63);
  oval(ctx,x,y,1.9,1.9,"#fffae1");
  ctx.restore();
}

function paintCamp(ctx,view,where,camp,particles,t,star,drag){
  const {x,y,u,width,height,lantern,mug,kettle,marsh}=view;
  ctx.lineCap="round";
  ctx.lineJoin="round";
  weather(ctx,width,height,where,t);
  shooting(ctx,width,height,star,t);
  const light=camp.heat*(.84+noise(t*4.4)*.28);
  glow(ctx,x,y-71*u,255*u,196*u,"#f57c395d",light*.89);
  glow(ctx,x,y+3*u,192*u,77*u,"#f6a561a0",Math.max(light*.81,camp.coal*.2));
  glow(ctx,lantern[0],lantern[1]-21*u,112*u,110*u,"#fdc4856f",camp.lanternLight*.61);
  ctx.save();ctx.translate(x,y);ctx.scale(u,u);
  warmWood(ctx,-139,46,-.22,48,14,0,2,light*.64);
  warmWood(ctx,-129,55,.08,44,14,0,4,light*.64);
  paintPit(ctx,camp,t,particles);
  ctx.restore();
  paintLantern(ctx,...lantern,u,camp.lanternLight,t);
  if(camp.marsh)paintMarsh(ctx,...marsh,u,camp.marsh,t);
  paintMug(ctx,...mug,u,camp,t);
  if(camp.kettle!=="off"){
    paintKettle(ctx,...kettle,u,camp,t);
    if(camp.kettle==="pour"){
      const tilt=Math.sin(Math.min(1,camp.pourAge/1.22)*Math.PI);
      const tx=kettle[0]+(41+tilt*12)*u,ty=kettle[1]+5*u;
      ctx.save();ctx.globalAlpha=tilt*.85;
      ink(ctx,`M${tx} ${ty} Q${mug[0]+u*10} ${(ty+mug[1])/2} ${mug[0]} ${mug[1]-12*u}`,null,"#e9c396",2.5*u);
      ctx.restore();
    }
  }
  if(drag?.kind==="wood"){
    ctx.save();ctx.translate(drag.x,drag.y);ctx.scale(u,u);
    warmWood(ctx,0,0,-.23,110,21,0,3,.14);
    ctx.restore();
  }else if(camp.matchAge<9.2){
    const tip=drag?.kind==="match"?[drag.x,drag.y]:[x-102*u,y-31*u];
    matchstick(ctx,...tip,u,t);
  }
}
