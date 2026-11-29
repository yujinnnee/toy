const brushSizes={pressure:39,foam:46,sponge:43,rinse:46,air:43,towel:47,wax:49};
const cellSize=8;

function keepOnCar(ctx, mask) {
  ctx.globalCompositeOperation="destination-in";
  ctx.drawImage(mask,0,0);
  ctx.globalCompositeOperation="source-over";
}

function blot(ctx,x,y,r,style) {
  const rim=new Path2D();
  for(let i=0;i<22;i++){
    const a=i/22*Math.PI*2, reach=r*(.56+Math.random()*.46);
    const px=x+Math.cos(a)*reach, py=y+Math.sin(a)*reach*.62;
    if(i)rim.lineTo(px,py);
    else rim.moveTo(px,py);
  }
  rim.closePath();
  inkPath(ctx,rim,style.main,style.edge,1.2);
  ctx.fillStyle=style.fleck;
  for(let i=0;i<18;i++){
    const a=Math.random()*Math.PI*2, reach=r*(.42+Math.random());
    ctx.beginPath();
    ctx.ellipse(x+Math.cos(a)*reach,y+Math.sin(a)*reach*.7,.8+Math.random()*3.0,.7+Math.random()*1.6,a,0,Math.PI*2);
    ctx.fill();
  }
}

function drawDirt(car, cells) {
  const coarse=drawingSurface(), fine=drawingSurface();
  const mud=coarse.getContext("2d",{willReadFrequently:true}), dust=fine.getContext("2d",{willReadFrequently:true});
  const mudTone={main:"#9a693ae8",edge:"#805331ba",fleck:"#aa7849ce"};
  const dryTone={main:"#b08a5abf",edge:"#9870489e",fleck:"#9e7145ab"};
  const tireTone={main:"#a58159cc",edge:"#755d4ca8",fleck:"#d0b589af"};
  const birdTone={main:"#fff0cf",edge:"#e0c295c9",fleck:"#fff3d9df"};
  const panels=cells.filter(cell=>cell.part==="body");
  const low=panels.filter(cell=>cell.y>=184);
  const windows=cells.filter(cell=>cell.part==="glass");
  const tires=cells.filter(cell=>cell.part==="tire");
  const choose=group=>group[Math.floor(Math.random()*group.length)];
  for(const [group, child, tone, count, min, max] of [
    [low,mud,mudTone,9,22,43],
    [tires,mud,tireTone,5,14,29],
    [windows,mud,dryTone,3,13,23],
    [windows.concat(panels),mud,birdTone,3,8,14],
    [cells,dust,dryTone,27,5,14],
    [low,dust,dryTone,16,6,14]
  ]){
    for(let i=0;i<count;i++){
      const p=choose(group);
      blot(child,p.x,p.y,min+Math.random()*(max-min),tone);
    }
  }
  dust.fillStyle="#7f633d4a";
  for(let i=0;i<580;i++){
    const p=choose(i<370?low:cells);
    dust.fillRect(p.x+Math.random()*10-5,p.y+Math.random()*10-5,1+Math.random()*2,1.2);
  }
  keepOnCar(mud,car.mask);
  keepOnCar(dust,car.mask);
  return {coarse,fine};
}

function eraser(ctx,x,y,r) {
  const gradient=ctx.createRadialGradient(x,y,r-5,x,y,r+5);
  gradient.addColorStop(0,"#000");
  gradient.addColorStop(1,"#0000");
  inkPath(ctx,circle(x,y,r+5),gradient);
}

function rubOut(ctx,x,y,r) {
  ctx.globalCompositeOperation="destination-out";
  eraser(ctx,x,y,r);
  ctx.globalCompositeOperation="source-over";
}

function sprayFoam(ctx,x,y,r) {
  const base=ctx.createRadialGradient(x,y,8,x,y,r+5);
  base.addColorStop(0,"#f9fffd");
  base.addColorStop(.67,"#edfbfeee");
  base.addColorStop(1,"#e5f7fc00");
  inkPath(ctx,circle(x,y,r+5),base);
  for(let i=0;i<23;i++){
    const a=Math.random()*Math.PI*2, reach=(.12+Math.random()*.83)*r;
    const px=x+Math.cos(a)*reach,py=y+Math.sin(a)*reach;
    const s=2+Math.random()*8;
    inkPath(ctx,circle(px,py,s),i%3?"#f8fffae7":"#d5eff5e5","#a5ceda99",1.1);
    inkPath(ctx,circle(px-s*.26,py-s*.24,s*.26),"#fff");
  }
}

function sparkle(ctx,x,y,r,alpha) {
  ctx.save();
  ctx.translate(x,y);
  ctx.globalAlpha*=alpha;
  inkPath(ctx,`M0 ${-r} Q1 -1 ${r*.72} 0 Q1 1 0 ${r} Q-1 1 ${-r*.72} 0 Q-1 -1 0 ${-r}Z`,"#fcfff1");
  ctx.restore();
}

function makeWash(car) {
  const cells=[];
  const probe=car.mask.getContext("2d");
  let bodyCells=0;
  for(let y=58;y<325;y+=cellSize){
    for(let x=24;x<584;x+=cellSize){
      const part=probe.isPointInPath(car.tires,x,y)?"tire":
        probe.isPointInPath(car.glass,x,y)?"glass":
        probe.isPointInPath(car.body,x,y)?"body":null;
      if(!part)continue;
      if(part==="body")bodyCells++;
      cells.push({x,y,part,seed:Math.random(),wet:0,watered:false,coarse:false,fine:false,foam:false,foamed:false,washed:false,wax:false});
    }
  }
  const {coarse,fine}=drawDirt(car,cells);
  const mud=coarse.getContext("2d"),dust=fine.getContext("2d");
  const before=drawingSurface(), beforeCtx=before.getContext("2d");
  beforeCtx.drawImage(fine,0,0);
  beforeCtx.drawImage(coarse,0,0);
  const layers=[mud,dust].map(ctx=>ctx.getImageData(0,0,carWidth,carHeight).data);
  let coarseTotal=0, fineTotal=0;
  for(const cell of cells){
    const alpha=(cell.y*carWidth+cell.x)*4+3;
    cell.coarse=layers[0][alpha]>42;
    cell.fine=layers[1][alpha]>38;
    if(cell.coarse)coarseTotal++;
    if(cell.fine)fineTotal++;
  }

  const suds=drawingSurface(), foam=suds.getContext("2d");
  const foamMask=drawingSurface(), coverage=foamMask.getContext("2d");
  const scrubCanvas=drawingSurface(), scrub=scrubCanvas.getContext("2d");
  const outline=new Path2D();
  outline.addPath(car.body);
  outline.addPath(car.tires);

  function brush(tool,x,y) {
    const r=brushSizes[tool], isWater=tool==="pressure"||tool==="rinse", rr=r*r;
    let hits=0, newFoam=0, soaped=0, wetRemoved=0, waxed=0;
    for(const cell of cells){
      if((x-cell.x)**2+(y-cell.y)**2>rr)continue;
      hits++;
      if(isWater){
        cell.coarse=false;
        if(cell.foam)cell.washed=true;
        cell.foam=false;
        cell.wet=2;
        cell.watered=true;
      }else if(tool==="foam"){
        if(!cell.foam)newFoam++;
        cell.foam=true;
        cell.foamed=true;
        cell.washed=false;
      }else if(tool==="sponge" && cell.foam){
        cell.fine=false;
        soaped++;
      }else if(tool==="air" || tool==="towel"){
        const after=tool==="air"?Math.min(1,cell.wet):0;
        wetRemoved+=cell.wet-after;
        cell.wet=after;
      }else if(tool==="wax" && cell.part==="body" && !cell.foam && !cell.coarse && !cell.fine && cell.wet===0){
        if(!cell.wax)waxed++;
        cell.wax=true;
      }
    }
    if(!hits)return false;
    if(isWater){
      rubOut(mud,x,y,r);
      rubOut(foam,x,y,r);
      rubOut(coverage,x,y,r);
    }else if(tool==="foam" && newFoam){
      sprayFoam(foam,x,y,r);
      inkPath(coverage,circle(x,y,r+3),"#000");
    }else if(tool==="sponge" && soaped){
      const l=Math.max(0,Math.floor(x-r-6)),t=Math.max(0,Math.floor(y-r-6));
      const w=Math.min(carWidth-l,Math.ceil(2*r+13)),h=Math.min(carHeight-t,Math.ceil(2*r+13));
      scrub.clearRect(l,t,w,h);
      eraser(scrub,x,y,r);
      scrub.globalCompositeOperation="destination-in";
      scrub.drawImage(foamMask,l,t,w,h,l,t,w,h);
      scrub.globalCompositeOperation="source-over";
      dust.globalCompositeOperation="destination-out";
      dust.drawImage(scrubCanvas,l,t,w,h,l,t,w,h);
      dust.globalCompositeOperation="source-over";
      inkPath(foam,`M${x-r*.4} ${y+4} Q${x} ${y-11} ${x+r*.4} ${y-2}`,null,"#c4e6ee7a",2.1);
    }
    return isWater || tool==="foam" || soaped>0 || wetRemoved>0 || waxed>0;
  }

  function scores() {
    let coarseLeft=0,fineLeft=0,foamed=0,washed=0,wet=0,watered=0,wax=0,foamLeft=0;
    for(const cell of cells){
      coarseLeft+=Number(cell.coarse);
      fineLeft+=Number(cell.fine);
      foamed+=Number(cell.foamed);
      washed+=Number(cell.washed);
      wet+=cell.wet;
      watered+=Number(cell.watered);
      wax+=Number(cell.wax);
      foamLeft+=Number(cell.foam);
    }
    return [
      1-coarseLeft/Math.max(1,coarseTotal),
      Math.min(1,foamed/(cells.length*.88)),
      1-fineLeft/Math.max(1,fineTotal),
      (washed+(foamLeft===0?1:0))/Math.max(1,foamed+1),
      1-wet/Math.max(1,2*watered),
      Math.min(1,wax/(bodyCells*.87))
    ];
  }

  function paint(ctx,time,initial=false) {
    ctx.drawImage(car.art,0,0);
    ctx.save();
    ctx.clip(outline);
    if(initial){
      ctx.drawImage(before,0,0);
      ctx.restore();
      return;
    }
    ctx.drawImage(fine,0,0);
    ctx.drawImage(coarse,0,0);
    ctx.drawImage(suds,0,0);
    for(const cell of cells){
      const {x,y,seed}=cell;
      if(cell.foam){
        if(seed>.104)continue;
        const phase=(time*.00045+seed*32)%1;
        const slip=phase*22;
        inkPath(ctx,`M${x} ${y+1} Q${x+2} ${y+slip*.7} ${x+1} ${y+slip}`,null,"#eafafdcb",2.4);
        inkPath(ctx,circle(x+1,y+slip,2.1),"#f9fffbeb");
      }else if(cell.wet && seed<(cell.wet===2?.22:.13)){
        const phase=(time*.00059+seed*33)%1;
        const py=y+phase*(cell.wet===2?21:3);
        const size=cell.wet===2?2.15:1.2;
        inkPath(ctx,circle(x,py,size),"#7dc6ed93","#eefefeae",.75);
        if(cell.wet===2){
          inkPath(ctx,`M${x} ${py-1} Q${x-1} ${py-4} ${x} ${py-8}`,null,"#d2f7ff63",1.35);
        }
      }else if(cell.wax){
        ctx.fillStyle="#eafef219";
        ctx.fillRect(x-4,y-4,8,8);
        if(seed<.023){
          const phase=Math.sin(time*.003+seed*500);
          sparkle(ctx,x,y,4+seed*120,.27+.54*Math.max(0,phase));
        }
      }
    }
    ctx.restore();
  }

  return {brush,scores,paint};
}
