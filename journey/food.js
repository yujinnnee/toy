window.drawJourneyFood = (canvas, kind, remaining = 3, topping = 0) => {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.scale(width / 180, height / 140);
  let seed = 2701;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function oval(x,y,w,h,c,angle=0) {
    ctx.beginPath(); ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);
    ctx.fillStyle=c; ctx.fill();
  }
  function curve(c,w,x,y,x1,y1,x2,y2) {
    ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x1,y1,x2,y2);
    ctx.strokeStyle=c; ctx.lineWidth=w; ctx.lineCap="round"; ctx.stroke();
  }
  function gradient(y,h,first,last) {
    const g=ctx.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,first);g.addColorStop(1,last);
    return g;
  }
  function flecks(x,y,w,h,count,colors,wide=2,tall=1) {
    for(let i=0;i<count;i++) {
      const a=random()*Math.PI*2;
      const r=Math.sqrt(random());
      oval(x+Math.cos(a)*w*r,y+Math.sin(a)*h*r,wide*(.5+random()),tall*(.5+random()),colors[i%colors.length],random()*Math.PI);
    }
  }
  function rice(x,y,w,h,tint=false) {
    oval(x,y,w+2,h+2,"#a67a51");
    oval(x,y,w,h,gradient(y-h,h*2,tint?"#ecc79b":"#ffedcf",tint?"#b47b54":"#dcbf98"));
    flecks(x,y,w-3,h-3,160,tint?["#f1cea2","#b37e54","#e0aa80"]:["#fff4da","#eacaa4","#fff9ed","#d6b88e"],2.4,1.1);
  }
  function green(x,y) {
    oval(x,y,18,15,"#35522b",-.35);
    for(let i=0;i<10;i++){
      const px=x-15+random()*30, py=y-9+random()*18;
      oval(px,py,10,5,["#629950","#8da44d","#466d35","#65813a"][i%4],-.7+random());
      curve("#aac26f",.65,px-5,py+3,px,py-1,px+5,py-3);
    }
  }
  function meat(x,y,type) {
    const colors={
      tongue:["#e29d72","#a75639","#6b3a2b"],
      eel:["#ed984e","#973f24","#552921"],
      cutlet:["#ffc06a","#b86b34","#754127"],
      salmon:["#ffac80","#d46c5a","#7a483b"]
    }[type];
    ctx.save();ctx.translate(x,y);ctx.rotate(-.25);
    const cutlet=type==="cutlet", salmon=type==="salmon";
    const w=salmon?45:cutlet?42:49;
    const h=cutlet?15:12;
    ctx.beginPath();ctx.moveTo(-w,0);
    ctx.bezierCurveTo(-w+1,-h-8,w-15,-h-1,w-3,-h+4);
    ctx.quadraticCurveTo(w+13,4,w-9,h);
    ctx.bezierCurveTo(w-23,h+8,-w+10,h+6,-w,0);
    ctx.fillStyle=gradient(-h,h*2,colors[0],colors[1]);ctx.fill();
    ctx.strokeStyle=colors[2];ctx.lineWidth=1.5;ctx.stroke();
    if(cutlet) {
      flecks(0,0,w-5,h-2,85,["#ffcf79","#784727","#dfa14e","#ac5e2a"],1.6,1.2);
    } else if (salmon) {
      for(let i=-3;i<=3;i++)curve("#ffceb0",1.8,i*11-7,-11,i*10+4,0,i*10+19,10);
      curve("#6b5952",4,-w+5,4,2,17,w-8,8);
    } else {
      for(let i=-3;i<=3;i++)curve(type==="eel"?"#592a20":"#6d412c",2.4,i*12-6,-9,i*12+3,0,i*12+9,8);
      curve("#f5b181",1.2,-w+7,-3,-4,-15,w-5,-7);
      flecks(3,-2,w-9,h-6,28,["#9b5038","#ffc493","#f0ad72","#7a492f"],1.45,.8);
      flecks(19,-3,15,6,9,["#9cb669","#527743","#d6bf61"],2.05,.86);
    }
    ctx.restore();
  }
  function shrimp(x,y) {
    for(let i=0;i<9;i++){
      const a=i*.25-1.5;
      oval(x+Math.cos(a)*23,y+Math.sin(a)*16,10-i*.25,5.5, i%2?"#ef9d7b":"#ffcbab",a+1);
    }
    oval(x+17,y+16,9,4,"#b84d45",.45);
    oval(x+25,y+20,7,2.5,"#ff9676",.2);
  }
  function octopus(x,y) {
    curve("#8c3f55",16,x-19,y+10,x-8,y-19,x+25,y-5);
    curve("#d07e8c",10,x-18,y+9,x-4,y-15,x+25,y-5);
    for(let i=0;i<6;i++)oval(x-17+i*7,y+7-Math.sin(i*.37)*14,2.7,2.3,"#f7bfaa");
  }

  const slots = [[71,37],[111,70],[72,105]];
  if (kind==="takoyaki") {
    const balls=[[47,48],[90,44],[133,49],[47,90],[90,94],[133,88]];
    oval(90,76,80,57,"#402a2d");oval(90,73,76,51,"#9c543d");oval(90,74,69,45,"#e0a071");
    for(let i=0;i<remaining;i++){
      const [x,y]=balls[i];
      oval(x,y+4,18,17,"#90532a");
      oval(x,y,16.7,17,gradient(y-15,34,"#ffcf81","#a95a2c"));
      flecks(x,y,14,14,27,["#eaa04f","#794628","#ffda92"],1.35,1);
      if(topping>0) {
        curve("#6c3629",3.5,x-12,y-5,x,y-9,x+12,y+1);
        curve("#813d25",3.5,x-11,y+2,x,y-1,x+11,y+8);
      }
      if(topping>1)flecks(x,y-4,13,10,11,["#f6c5a0","#e7a778","#fbdeba","#82a355"],3.1,.92);
    }
  } else if (kind.startsWith("ramen")) {
    const broth=kind==="ramenMiso"?"#b76d32":kind==="ramenSalt"?"#e2b17c":"#8e532a";
    oval(90,73,72,55,"#342e35");oval(90,69,71,52,"#f1d4bc");oval(90,70,61,44,remaining?broth:"#cfb694");
    if(remaining){
      for(let i=0;i<remaining*12;i++){
        const x=49+random()*77,y=42+random()*55;
        curve(i%2?"#f2c78c":"#ffdc94",1.9,x-11,y,x-5,y+13,x+14,y-4);
      }
      if(remaining>1){meat(107,49,"tongue");green(123,83);}
      if(remaining>2){oval(57,53,17,13,"#fff0cb",-.6);oval(55,54,8,7,"#f6a53d");}
      flecks(101,76,35,25,30,["#c8944d","#f2b959"],1.2,.8);
    }
  } else {
    for(let i=0;i<remaining;i++){
      const [x,y]=slots[i];
      if(kind==="rice" || kind==="riceBrown") rice(x,y,31,22,kind==="riceBrown");
      else if(kind==="greens") green(x,y);
      else if(kind==="pickles") {
        for(let j=0;j<4;j++){
          oval(x-13+j*10,y,12,8,"#a76c28",-.45);
          oval(x-13+j*10,y-2,11,7,["#e7c36a","#f0d478","#dba949","#f4d380"][j],-.45);
        }
      } else if(kind==="egg") {
        oval(x,y,26,14,"#b87936",-.24);oval(x,y-3,25,13,"#f6c562",-.24);
        for(let j=0;j<4;j++)curve("#e39d48",1.2,x-14+j*9,y-12,x-8+j*8,y-6,x-7+j*7,y+6);
      } else if(kind==="seafood") {
        rice(x,y,33,22);
        shrimp(x-4,y+2);
        flecks(x+16,y+5,12,9,29,["#e87b42","#f19740","#af502e"],2.3,2.3);
      } else if (kind==="octopus") {
        rice(x,y,31,22,true);octopus(x,y-2);
      } else meat(x,y,kind);
    }
  }
  ctx.restore();
};
