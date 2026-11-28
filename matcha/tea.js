const host=document.getElementById("bowl");
const zone=document.getElementById("whisk-zone");
const garnish=document.getElementById("sweet");
const action=document.getElementById("next");
const hint=document.getElementById("hint");
const data=journeyStore("toy.matcha.served",[]);
const memory=data.read();
const served=new Set(Array.isArray(memory)?memory:[]);
const audio=journeyAudio(document.querySelector(".sound"),null);
const sweets=[
  {id:"dango",label:"삼색 당고"},
  {id:"daifuku",label:"딸기 다이후쿠"},
  {id:"sakura",label:"벚꽃 화과자"}
];
const steps={
  scoop:["말차 가루 덜기","찻사발에 말차를 한 숟갈 담아요.","말차 가루 담기"],
  water:["물 붓기","따뜻한 물을 조금 부어요.","따뜻한 물 붓기"],
  whisk:["차선으로 젓기","찻사발 안에서 손가락이나 마우스를 좌우로 움직여요.","차선 젓기"],
  pick:["곁들임 고르기","부드러운 말차에 곁들일 작은 과자를 골라요."],
  serve:["말차 한 상","따뜻할 때 한 모금 마셔 보세요.","말차 맛보기"],
  done:["잘 마셨습니다","오늘 만든 찻상을 기록에 담았어요.","새 찻상 준비하기"]
};
let stage="scoop";
let foam=0;
let selected=null;
let holding=null;
let whiskX=.5;
let lastSound=0;

function ellipse(ctx,x,y,w,h,fill,stroke,width=1) {
  ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
function curve(ctx,color,width,start,control,end) {
  ctx.beginPath();ctx.moveTo(...start);ctx.quadraticCurveTo(...control,...end);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap="round";ctx.stroke();
}
function gradient(ctx,y,y2,...colors){
  const g=ctx.createLinearGradient(0,y,0,y2);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
function paintBowl() {
  const ctx=host.getContext("2d");
  ctx.clearRect(0,0,680,423);ctx.save();ctx.scale(2,2);
  const x=stage==="serve"||stage==="done"?136:170;
  ellipse(ctx,x,158,102,18,"#423b333d");
  ellipse(ctx,x,146,88,20,gradient(ctx,126,164,"#c48f75","#8c6d5f"),"#795e55",2);
  ctx.save();ctx.translate(x,0);
  ctx.beginPath();ctx.moveTo(-101,87);ctx.bezierCurveTo(-100,110,-66,149,-45,152);ctx.bezierCurveTo(-21,169,40,160,49,153);ctx.bezierCurveTo(70,149,99,112,101,87);ctx.closePath();
  ctx.fillStyle=gradient(ctx,88,164,"#f7bd9e","#de9e8f","#ad796e");ctx.fill();
  ctx.lineWidth=2.4;ctx.strokeStyle="#916f65";ctx.stroke();
  for(let i=-4;i<=4;i++){
    curve(ctx,"#f3c6a891",1.5,[i*18-4,105],[i*17,133],[i*10+3,153]);
  }
  ctx.restore();
  ellipse(ctx,x,86,102,59,"#ffd8ad","#997867",2.5);
  ellipse(ctx,x,86,93,51,gradient(ctx,35,140,"#c98f77","#fde4b5"),"#cf9b7d",1.5);
  if(stage==="water"){
    ellipse(ctx,x,103,35,13,"#76894a");
    for(let i=0;i<97;i++){
      const angle=i*2.39996, r=Math.sqrt(i/97);
      ellipse(ctx,x+Math.cos(angle)*41*r,102+Math.sin(angle)*15*r,1.25+(i%4)*.32,.57+(i%3)*.21,["#65764a","#97a75b","#a9ab67","#7e8c4d"][i%4]);
    }
  }
  if(["whisk","pick","serve"].includes(stage)){
    ellipse(ctx,x,96,84,39,gradient(ctx,58,140,"#a6b167","#809b55","#5f804e"),"#687d4f",1.2);
    curve(ctx,"#dbe2a686",1.9,[x-76,95],[x-46,69],[x-11,67]);
    for(let i=0;i<Math.round(foam*1.55);i++){
      const angle=i*2.39996, r=Math.sqrt(i/158);
      const width=1+(i*321%9)/3;
      const cx=x+Math.cos(angle)*78*r, cy=97+Math.sin(angle)*35*r;
      ellipse(ctx,cx,cy,width,width*.61,i%3?"#d3dc8bb3":"#b9ca79");
      if(i%5===0)ellipse(ctx,cx-.7,cy-.4,width*.32,width*.21,"#f4e8b2");
    }
  }
  if(stage==="whisk"){
    const wx=135+whiskX*70;
    ctx.save();ctx.translate(wx,71);ctx.rotate(.22+(whiskX-.5)*.56);
    curve(ctx,"#815c4b",11,[0,-52],[0,-28],[0,-9]);
    curve(ctx,"#e2b274",8,[0,-52],[0,-28],[0,-9]);
    for(let i=-5;i<=5;i++){
      curve(ctx,i%2?"#c79458":"#e7bd80",1.65,[i*.42,-13],[i*6.6,18],[i*3.2,32]);
    }
    curve(ctx,"#7e5e51",3,[-4,-13],[0,-9],[4,-13]);ctx.restore();
  }
  if(stage==="done"){
    curve(ctx,"#eec5a6",2,[x-31,112],[x-4,124],[x+30,111]);
  }
  ctx.restore();
}

function paintSweet(canvas,id){
  const ctx=canvas.getContext("2d");
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();ctx.scale(canvas.width/115,canvas.height/88);
  ellipse(ctx,58,56,49,29,"#966c6052");
  ellipse(ctx,58,51,48,28,"#fff0cd","#b68e79",1.8);
  ellipse(ctx,58,51,40,22,"#f9e0bb","#d6ab90",.8);
  if(id==="dango"){
    curve(ctx,"#9d735e",4,[27,65],[55,53],[90,27]);
    for(let i=0;i<3;i++){
      const x=43+i*16,y=52-i*9;
      const [hi,lo]=[["#c3d390","#78955c"],["#fff2d7","#ded4b1"],["#f8c2bc","#d4919c"]][i];
      ellipse(ctx,x,y,11.7,10.7,gradient(ctx,y-10,y+11,hi,lo),"#a78379");
      ellipse(ctx,x-3,y-4,3.5,1.5,"#fffbdf80");
    }
  } else if(id==="daifuku"){
    ellipse(ctx,59,53,26,17,gradient(ctx,35,66,"#fffbed","#e7ceb1"),"#b08b80",1.3);
    ctx.beginPath();ctx.moveTo(43,51);ctx.bezierCurveTo(43,40,56,25,59,30);ctx.bezierCurveTo(69,36,78,42,75,51);ctx.bezierCurveTo(72,63,43,65,43,51);ctx.fillStyle=gradient(ctx,29,61,"#fbad9e","#da6878");ctx.fill();ctx.strokeStyle="#b96171";ctx.stroke();
    for(let i=0;i<18;i++)ellipse(ctx,51+i*11%19,39+i*7%17,.65,1.09,"#ffe2a2");
    ellipse(ctx,60,50,6,8,"#ef9692");
  } else{
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5;
      const x=58+Math.cos(a)*11,y=47+Math.sin(a)*10;
      ellipse(ctx,x,y,10,10,gradient(ctx,y-10,y+10,"#ffd5c8","#db9baf"),"#c58e9e",.9);
    }
    ellipse(ctx,58,47,8,7,"#ffddc0");
    for(let i=0;i<7;i++)ellipse(ctx,54+i*5%9,44+i*3%7,1.3,1.1,"#e5aa70");
  }
  ctx.restore();
}

function update() {
  const [title,copy,label]=steps[stage];
  document.getElementById("step-title").textContent=title;
  hint.textContent=copy;
  document.getElementById("foam").hidden=stage!=="whisk";
  document.getElementById("progress").value=foam;
  zone.hidden=stage!=="whisk";
  document.getElementById("sweet-picker").hidden=stage!=="pick";
  garnish.hidden=stage!=="serve";
  if(selected && !garnish.hidden)paintSweet(garnish,selected);
  action.hidden=!label;
  action.textContent=label||"";
  paintBowl();
}
function stir(amount) {
  if(stage!=="whisk")return;
  foam=Math.min(100,foam+amount);
  if (performance.now()-lastSound>260){audio.play("sauce");lastSound=performance.now();}
  document.getElementById("progress").value=foam;
  if(foam===100){
    audio.play("ready");holding=null;zone.classList.remove("grabbed");
    stage="pick";update();
    document.querySelector(".sweet-choice").focus({preventScroll:true});
  } else paintBowl();
}
zone.addEventListener("pointerdown",event=>{
  if(event.button!==0 || holding || stage!=="whisk")return;
  holding={id:event.pointerId,x:event.clientX};
  zone.setPointerCapture(event.pointerId);
  zone.classList.add("grabbed");
});
zone.addEventListener("pointermove",event=>{
  if(holding?.id!==event.pointerId)return;
  const area=zone.getBoundingClientRect();
  const dx=Math.min(44,Math.abs(event.clientX-holding.x));
  holding.x=event.clientX;
  if(event.clientX<area.left || event.clientX>area.right || event.clientY<area.top || event.clientY>area.bottom) return;
  whiskX=Math.max(0,Math.min(1,(event.clientX-area.left)/area.width));
  stir(dx*.19);
});
for(const event of ["pointerup","pointercancel","lostpointercapture"])zone.addEventListener(event,e=>{
  if(holding?.id===e.pointerId){holding=null;zone.classList.remove("grabbed");}
});
action.onclick=()=>{
  if(stage==="scoop"){audio.play("paper");stage="water";}
  else if(stage==="water"){audio.play("bill");stage="whisk";}
  else if(stage==="whisk"){whiskX=1-whiskX;stir(14);return;}
  else if(stage==="serve"){
    audio.play("bite");
    served.add(selected);data.write([...served]);stage="done";
  } else if(stage==="done"){selected=null;foam=0;whiskX=.5;stage="scoop";}
  update();
};
for(const sweet of sweets) {
  const button=document.createElement("button");
  button.type="button";button.className="sweet-choice";
  const canvas=document.createElement("canvas");
  canvas.width=230;canvas.height=176;
  button.append(canvas,sweet.label);
  paintSweet(canvas,sweet.id);
  button.onclick=()=>{
    if(stage!=="pick")return;
    selected=sweet.id;stage="serve";audio.play("shop");update();action.focus({preventScroll:true});
  };
  document.getElementById("sweet-picker").append(button);
}
document.getElementById("notebook").onclick=()=>{
  const list=document.getElementById("record");
  list.replaceChildren();
  for (const sweet of sweets) {
    const row=document.createElement("li");
    const picture=document.createElement("canvas");
    picture.width=115;picture.height=88;
    const seen=served.has(sweet.id);
    paintSweet(picture,sweet.id);
    picture.style.opacity=seen?"1":".38";
    row.append(picture,sweet.label,seen?"맛봤어요":"아직 준비 중");
    list.append(row);
  }
  document.getElementById("book").showModal();
};
update();