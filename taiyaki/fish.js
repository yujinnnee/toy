window.paintTaiyaki = (canvas, stage, flavor) => {
  const ctx=canvas.getContext("2d");
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();
  ctx.scale(canvas.width/180,canvas.height/112);
  const shape=new Path2D("M14 60C15 43 32 24 55 20C76 15 102 24 122 43Q141 42 155 29Q161 23 167 27Q174 34 165 49L157 59L168 76Q174 89 164 90Q158 91 152 85Q137 77 122 74C107 86 92 91 71 89C60 97 48 96 46 86Q28 82 18 72Q13 68 14 60Z");
  function outline(fill,stroke,width) {
    ctx.fillStyle=fill;ctx.fill(shape);
    ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(shape);
  }
  function line(color,width,trace) {
    ctx.beginPath();trace();ctx.lineWidth=width;ctx.strokeStyle=color;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();
  }
  function ellipse(x,y,w,h,fill) {
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  }
  const empty=stage===0, baked=stage>=4;
  const gradient=ctx.createLinearGradient(0,24,0,93);
  const colors=empty?["#23242a","#484346","#22252a"]:baked?["#ffe2a0","#e5a450","#9e542c"]:["#fff1c5","#f2d394","#d1a76f"];
  colors.forEach((color,i)=>gradient.addColorStop(i/2,color));
  outline(gradient,empty?"#79757b":"#815338",empty?3:2.4);
  ctx.save();ctx.clip(shape);
  const edge=empty?"#65626a":baked?"#a96b3c":"#d7af75";
  const gleam=empty?"#302f37":baked?"#ffd996":"#fff2c5";
  for(let i=0;i<88;i++){
    const x=(i*97%153)+16,y=(i*79%89)+15;
    ellipse(x,y,.35+(i%4)*.2,.27+(i%3)*.15,i%2?gleam:edge);
  }
  line(gleam,2,()=>{ctx.moveTo(20,52);ctx.quadraticCurveTo(51,13,100,30);});
  line(edge,3,()=>{ctx.moveTo(58,27);ctx.quadraticCurveTo(83,56,60,84);});
  line(gleam,1.5,()=>{ctx.moveTo(56,30);ctx.quadraticCurveTo(78,57,58,82);});
  for(let row=0;row<4;row++){
    for(let col=0;col<3;col++){
      const x=80+col*12+(row%2)*5,y=38+row*12;
      line(edge,1.3,()=>{ctx.moveTo(x,y);ctx.quadraticCurveTo(x+9,y+4,x,y+8);});
    }
  }
  for(let j=0;j<4;j++)line(edge,1.6,()=>{ctx.moveTo(134,60);ctx.lineTo(159,41+j*12);});
  ellipse(43,46,5.8,5.8,edge);ellipse(42,45,2.5,2.2,gleam);
  line(edge,2,()=>{ctx.moveTo(19,63);ctx.quadraticCurveTo(27,69,34,64);});
  if(stage===2){
    const [light,dark]=flavor;
    const filling=ctx.createLinearGradient(60,36,94,77);
    filling.addColorStop(0,light);filling.addColorStop(1,dark);
    ellipse(83,57,33,19,dark);ellipse(82,54,32,17,filling);
    for(let i=0;i<24;i++)ellipse(57+i*17%49,44+i*11%21,1.7,.8,i%2?light:dark);
  }
  ctx.restore();ctx.restore();
};