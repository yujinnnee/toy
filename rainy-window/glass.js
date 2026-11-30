function canvasLayer(w=1,h=1){
  const layer=document.createElement("canvas");
  layer.width=w;
  layer.height=h;
  return layer;
}

function rainOnGlass(){
  const drops=[],trails=[];
  let width=1,height=1,counter=0,quiet=0,dry=0,merged=0;

  function newDrop(x,y,slide=0){
    const r=.55+Math.random()**2.1*2.15;
    drops.push({x,y,r,vy:slide,age:Math.random()*7,twist:Math.random()*7,lastX:x,lastY:y,forced:0,used:false});
  }
  function resize(w,h,goal){
    for(const d of drops){d.x*=w/width;d.y*=h/height;d.lastX=d.x;d.lastY=d.y;}
    trails.length=0;
    width=w;
    height=h;
    if(!drops.length){
      for(let i=0;i<goal;i++)newDrop(Math.random()*w,Math.random()*h,i%27===0?8+Math.random()*31:0);
    }
  }
  function poke(x,y){
    let best=null,gap=Infinity;
    for(const d of drops){
      const distance=Math.hypot(d.x-x,d.y-y);
      if(distance<d.r+10 && distance<gap){best=d;gap=distance;}
    }
    if(!best)return false;
    best.vy=Math.max(31,best.vy+24);
    best.forced=1.65;
    best.r=Math.max(2.25,best.r);
    return true;
  }
  function wipe(x,y,r){
    for(let i=drops.length-1;i>=0;i--){
      const d=drops[i];
      if(d.vy<2 && (d.x-x)**2+(d.y-y)**2<r*r*.62)drops.splice(i,1);
    }
    dry=.54;
  }

  function joinDrops(){
    const grid=new Map(), span=15;
    for(let i=0;i<drops.length;i++){
      const d=drops[i];
      const gx=Math.floor(d.x/span),gy=Math.floor(d.y/span);
      const key=(x,y)=>x+512*y;
      for(let x=-1;x<=1;x++){
        for(let y=-1;y<=1;y++){
          const others=grid.get(key(gx+x,gy+y));
          if(!others)continue;
          for(const p of others){
            if(p.used||d.used)continue;
            const gap=(d.x-p.x)**2+(d.y-p.y)**2;
            if(gap>(d.r+p.r)**2*.55 || (!d.vy&&!p.vy&&gap>(d.r+p.r)**2*.19))continue;
            const mass=d.r*d.r+p.r*p.r;
            d.x=(d.x*d.r*d.r+p.x*p.r*p.r)/mass;
            d.y=(d.y*d.r*d.r+p.y*p.r*p.r)/mass;
            d.r=Math.min(4.5,Math.sqrt(mass));
            d.vy=Math.max(d.vy,p.vy,d.r>3?8+d.r*2.9:0);
            d.forced=Math.max(d.forced,p.forced);
            p.used=true;
            merged++;
          }
        }
      }
      const location=key(gx,gy);
      if(!grid.has(location))grid.set(location,[]);
      grid.get(location).push(d);
    }
  }

  function step(dt,rain,reduced){
    quiet+=dt;
    dry=Math.max(0,dry-dt);
    if(!reduced){
      counter=Math.min(5,counter+dt*(1.1+rain.volume*4.6));
      if(!dry&&drops.length<rain.drops && counter>=1){
        const n=Math.min(5,Math.floor(counter));
        counter-=n;
        for(let i=0;i<n && drops.length<rain.drops;i++){
          const slide=Math.random()<.18;
          newDrop(Math.random()*width,slide?Math.random()*height*.34:Math.random()*height,slide?5+Math.random()*22:0);
        }
      }
      if(drops.length>rain.drops+7 && quiet>.067){
        const i=drops.findIndex(item=>item.r<2&&!item.vy);
        if(i>=0)drops.splice(i,1);
      }
    }
    for(let i=trails.length-1;i>=0;i--){
      trails[i].life-=dt;
      if(trails[i].life<=0)trails.splice(i,1);
    }
    for(const d of drops){
      d.age+=dt;
      if(reduced && d.forced<=0)continue;
      d.forced=Math.max(0,d.forced-dt);
      if(!d.vy&&d.r>2.6&&d.age>4&&Math.random()<dt*.063*rain.volume)d.vy=6+d.r*4;
      if(!d.vy)continue;
      d.vy=Math.min(167,d.vy+dt*(9+d.r*7));
      d.y+=d.vy*dt*(.72+.28*Math.sin(d.age*4.3+d.twist)**2+.09*Math.sin(d.age*9.1));
      d.x+=dt*(Math.sin(d.age*2.8+d.twist)*4.2+Math.sin(d.age*5.8+d.twist)*2);
      if(d.y-d.lastY>2.6){
        trails.push({x1:d.lastX,y1:d.lastY,x2:d.x,y2:d.y,width:clamp(d.r*.48,.55,1.7),life:8});
        d.lastX=d.x;
        d.lastY=d.y;
      }
    }
    if(quiet>.067){
      if(!reduced)joinDrops();
      quiet=0;
    }
    for(let i=drops.length-1;i>=0;i--){
      const d=drops[i];
      if(d.used||d.y>height+14||d.x<-12||d.x>width+12)drops.splice(i,1);
    }
    if(trails.length>1200)trails.splice(0,trails.length-1200);
  }

  function paint(ctx,out,shift,density){
    for(const trail of trails){
      const y1=trail.y1+shift,y2=trail.y2+shift;
      if(y2<-4||y1>height)continue;
      ctx.save();
      ctx.globalAlpha=.1*clamp(trail.life/4);
      ctx.lineCap="round";
      trace(ctx,`M${trail.x1} ${y1} L${trail.x2} ${y2}`,null,"#f4f7ef",trail.width);
      ctx.restore();
    }
    for(const drop of drops){
      const {x,r,vy}=drop,y=drop.y+shift;
      if(y<-10||y>height+10)continue;
      const wide=r*(.83+grain(drop.twist)*.15);
      const tall=r*(1.12+(vy>0?Math.min(.65,vy*.004):0));
      const shape=new Path2D();
      shape.moveTo(x,y-tall);
      shape.bezierCurveTo(x+wide*.72,y-tall*.95,x+wide,y-tall*.15,x+wide*.92,y+tall*.35);
      shape.bezierCurveTo(x+wide*.76,y+tall*1.13,x-wide*.82,y+tall*1.05,x-wide*.94,y+tall*.27);
      shape.bezierCurveTo(x-wide*1.06,y-tall*.38,x-wide*.53,y-tall*.98,x,y-tall);
      shape.closePath();
      if(r>1.15 && x>10 && x<width-10 && y>10 && y<height-10){
        ctx.save();
        ctx.clip(shape);
        ctx.globalAlpha=.38;
        const size=r*2.35;
        const sx=clamp(x-size*.5,0,width-size)*density;
        const sy=clamp(y-size*.5,0,height-size)*density;
        ctx.drawImage(out,sx,sy,size*density,size*density,x-wide,y-tall,wide*2,tall*2);
        ctx.restore();
      }
      ctx.save();
      ctx.fillStyle=gradient(ctx,y-tall,y+tall,["#f5f6ed18","#ffffff00","#34483b25"]);
      ctx.fill(shape);
      ctx.strokeStyle="#edf1e72d";
      ctx.lineWidth=.4;
      ctx.stroke(shape);
      if(r>1){
        trace(ctx,`M${x-wide*.65} ${y-tall*.1} Q${x-wide*.62} ${y-tall*.78} ${x} ${y-tall*.8}`,null,"#f7faf06b",.45);
      }
      ctx.restore();
    }
  }

  return {drops,resize,step,poke,wipe,paint,get merges(){return merged;}};
}

function makeGlass(canvas){
  const ctx=canvas.getContext("2d",{alpha:false});
  const outside=canvasLayer(), fog=canvasLayer(), blur=canvasLayer(), flecks=canvasLayer();
  let mask=canvasLayer(),width=1,height=1,density=1,painted=false,fade=0;
  const rain=rainOnGlass();
  const brush=canvasLayer(94,94), tip=brush.getContext("2d");
  const aura=tip.createRadialGradient(47,47,12,47,47,47);
  aura.addColorStop(0,"#000");
  aura.addColorStop(.60,"#000e");
  aura.addColorStop(.84,"#0006");
  aura.addColorStop(1,"#0000");
  tip.fillStyle=aura;
  tip.fillRect(0,0,94,94);

  function resize(w,h,dd,setting){
    if(w===width&&h===height&&dd===density)return;
    width=Math.max(1,w);
    height=Math.max(1,h);
    density=dd;
    for(const surface of [canvas,outside,fog,flecks]){
      surface.width=Math.round(width*density);
      surface.height=Math.round(height*density);
    }
    blur.width=Math.max(1,Math.round(width/6.9));
    blur.height=Math.max(1,Math.round(height/6.9));
    const resized=canvasLayer(canvas.width,canvas.height);
    if(painted)resized.getContext("2d").drawImage(mask,0,0,resized.width,resized.height);
    mask=resized;
    rain.resize(width,height,setting.drops);
    const dust=flecks.getContext("2d");
    dust.scale(density,density);
    for(let i=0;i<1280;i++){
      const x=grain(i+87)*width,y=grain(i*12.37+9)*height,s=grain(i*3.11+81);
      dust.fillStyle=i%2?"#dfebf746":"#758aa00f";
      dust.fillRect(x,y,s*.78+.25,s*.88+.25);
    }
  }

  function wipe(x,y,size){
    if(x<0||x>width||y<0||y>height)return;
    const erasure=mask.getContext("2d");
    erasure.setTransform(density,0,0,density,0,0);
    erasure.drawImage(brush,x-size,y-size,size*2,size*2);
    painted=true;
    rain.wipe(x,y,size);
  }

  function step(dt,setting,reduced){
    rain.step(dt,setting,reduced);
    if(!painted)return;
    fade+=dt;
    if(fade<.19)return;
    const marker=mask.getContext("2d");
    marker.save();
    marker.setTransform(1,0,0,1,0,0);
    marker.globalCompositeOperation="destination-out";
    marker.fillStyle=`rgba(0,0,0,${1-Math.exp(-fade/19.5)})`;
    marker.fillRect(0,0,mask.width,mask.height);
    marker.restore();
    fade=0;
  }

  function paint(view,time,setting,clock,flash,open,lit,cursor){
    const out=outside.getContext("2d");
    out.setTransform(density,0,0,density,0,0);
    out.lineCap="round";
    out.lineJoin="round";
    paintOutside(out,width,height,view,time,setting,clock,flash);
    const blurContext=blur.getContext("2d");
    blurContext.drawImage(outside,0,0,blur.width,blur.height);
    const matte=fog.getContext("2d");
    const shift=-height*windowLiftRatio*open, edge=height+shift;
    matte.setTransform(1,0,0,1,0,0);
    matte.clearRect(0,0,fog.width,fog.height);
    matte.imageSmoothingQuality="high";
    matte.drawImage(blur,0,0,fog.width,fog.height);
    matte.setTransform(density,0,0,density,0,0);
    matte.fillStyle=gradient(matte,0,height,["#e3ebe6a0","#c8d7cf4a","#d7e3dd4f","#dfe5dca6"]);
    matte.fillRect(0,0,width,height);
    matte.drawImage(flecks,0,0,width,height);
    if(painted){
      matte.globalCompositeOperation="destination-out";
      matte.drawImage(mask,0,shift,width,height);
      matte.globalCompositeOperation="source-over";
    }

    ctx.setTransform(density,0,0,density,0,0);
    ctx.drawImage(outside,0,0,width,height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0,0,width,edge);
    ctx.clip();
    ctx.drawImage(fog,0,0,width,height);
    ctx.lineJoin="round";
    ctx.lineCap="round";
    rain.paint(ctx,outside,shift,density);
    const glint=gradient(ctx,0,height,lit?["#fff1d923","#eef4ec09","#fffff400"]:["#dce5df14","#eef4ec05","#dde3df00"]);
    trace(ctx,`M${width*.07} 0 H${width*.185} L${width*.92} ${height*.77} H${width*.79}Z`,glint);
    if(cursor){
      ellipse(ctx,cursor.x,cursor.y,11,11,null,"#f8f4e5",1.4);
      ellipse(ctx,cursor.x,cursor.y,12.5,12.5,null,"#4b577d7a",.65);
    }
    ctx.restore();
  }

  function drawingOnly(){
    const result=canvasLayer(mask.width,mask.height);
    const ink=result.getContext("2d");
    ink.fillStyle="#54658c";
    ink.fillRect(0,0,result.width,result.height);
    ink.globalCompositeOperation="destination-in";
    ink.drawImage(mask,0,0);
    return result;
  }
  return {resize,wipe,step,paint,rain,drawingOnly,get mask(){return mask;}};
}
