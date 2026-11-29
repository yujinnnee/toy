const carWidth = 600;
const carHeight = 346;
const wheels = [144, 456];

const paintColors = [
  {name:"옥빛 민트", top:"#d5f9df", mid:"#76d5ba", shade:"#40a99b"},
  {name:"바다 하늘", top:"#d7f0ff", mid:"#85bfee", shade:"#5b8fca"},
  {name:"살구 분홍", top:"#ffe3cc", mid:"#f3a392", shade:"#d57579"},
  {name:"레몬 크림", top:"#fff1bb", mid:"#f2cf76", shade:"#ce9c50"},
  {name:"포도 라벤더", top:"#f4e6ff", mid:"#c5a5e3", shade:"#9a78bc"},
  {name:"구름색", top:"#fffef1", mid:"#dae2ea", shade:"#a1b4c8"}
];

const carModels = [
  {
    name:"해치백",
    shell:"M30 210 Q31 187 56 177 L91 160 128 113 Q158 74 208 74 L298 74 Q341 77 369 111 L409 157 495 167 Q540 169 559 189 Q577 203 580 232 L577 263 Q574 279 550 288 L514 289 C511 244 489 220 458 220 C425 220 400 247 396 289 L204 289 C200 249 177 224 144 224 C109 224 86 250 84 288 L49 285 Q27 280 25 260Z",
    windows:[
      "M121 157 150 118 Q168 95 206 93 L231 94 231 157Z",
      "M245 94 292 94 Q331 96 351 124 L378 156 245 157Z",
      "M315 92 Q340 102 357 123 L388 155 406 155 368 112 Q346 89 315 92Z"
    ],
    seams:["M231 165 228 231 Q228 251 237 265","M382 164 Q366 195 365 247 L362 266","M111 163 104 212"]
  },
  {
    name:"쿠페",
    shell:"M29 221 Q31 192 72 181 L143 167 186 120 Q215 91 256 91 L307 93 Q349 96 382 132 L415 164 507 174 Q559 181 576 204 L583 237 580 265 Q573 282 549 289 L514 288 C511 244 489 221 458 221 C425 221 400 247 396 289 L204 289 C200 249 177 224 144 224 C109 224 86 251 84 288 L51 283 Q26 276 26 257Z",
    windows:[
      "M167 162 195 130 Q212 108 244 107 L239 160Z",
      "M254 107 302 108 Q331 110 355 136 L379 160 250 160Z",
      "M322 108 Q350 116 369 140 L389 160 407 161 376 132 Q351 108 322 108Z"
    ],
    seams:["M240 169 Q227 192 224 240 L225 266","M383 169 Q367 198 362 246 L358 268"]
  },
  {
    name:"SUV",
    shell:"M29 188 48 172 70 155 90 113 Q107 72 146 62 Q166 58 195 58 L313 59 Q355 61 377 84 L430 153 503 155 Q550 158 569 179 Q582 193 583 229 L579 264 Q571 285 548 290 L512 290 C510 241 486 215 458 215 C425 215 400 245 397 291 L204 291 C201 246 178 218 144 218 C109 218 85 247 83 288 L48 287 Q25 284 22 261 L24 211Z",
    windows:[
      "M91 153 112 113 Q128 85 153 82 L183 81 183 151Z",
      "M198 81 267 81 267 151 198 151Z",
      "M282 81 309 81 Q342 82 359 102 L396 150 282 151Z",
      "M328 77 Q353 81 372 106 L415 150 428 151 376 88 Q355 72 328 77Z"
    ],
    seams:["M184 159 181 217","M269 159 267 251 269 271","M398 158 Q382 185 380 235 L374 271"]
  }
];

function drawingSurface(width=carWidth,height=carHeight) {
  const canvas=document.createElement("canvas");
  canvas.width=width;
  canvas.height=height;
  return canvas;
}

function circle(x,y,r) {
  const path=new Path2D();
  path.arc(x,y,r,0,Math.PI*2);
  return path;
}

function inkPath(ctx,path,fill,stroke=null,weight=2) {
  const trace=typeof path==="string"?new Path2D(path):path;
  if(fill){ctx.fillStyle=fill;ctx.fill(trace);}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke(trace);}
}

function verticalPaint(ctx,y1,y2,...colors) {
  const fill=ctx.createLinearGradient(0,y1,0,y2);
  colors.forEach((color,i)=>fill.addColorStop(i/(colors.length-1),color));
  return fill;
}

function drawWheel(ctx,x,model) {
  const tire=verticalPaint(ctx,228,324,"#526675","#263844","#172b37");
  inkPath(ctx,circle(x,275,47),tire,"#203642",3.5);
  inkPath(ctx,circle(x,275,40),null,"#6b818b",1.3);
  ctx.save();
  ctx.translate(x,275);
  for(let i=0;i<26;i++){
    ctx.rotate(Math.PI*2/26);
    inkPath(ctx,"M39 0 43 -2",null,"#182d3a",2.1);
  }
  const rim=verticalPaint(ctx,-28,28,"#d6eee9","#7d9eaa","#d8e8e5");
  inkPath(ctx,circle(0,0,29),rim,"#253e4e",2.1);
  inkPath(ctx,circle(0,0,24),"#57717d","#d8e8e9",1.2);
  const spokes=model===1?6:5;
  for(let i=0;i<spokes;i++){
    ctx.rotate(Math.PI*2/spokes);
    inkPath(ctx,"M-3 5 -6 -20 Q-2 -23 4 -22 L4 5Z","#d8e6e6","#77949e",1.05);
  }
  inkPath(ctx,circle(0,0,8),"#d9e9e7","#394e58",1.7);
  inkPath(ctx,circle(0,0,2.4),"#536e7a");
  ctx.restore();
}

function makeCar(modelIndex,colorIndex) {
  const model=carModels[modelIndex], color=paintColors[colorIndex];
  const art=drawingSurface(), ctx=art.getContext("2d");
  const body=new Path2D(model.shell), glass=new Path2D(), tires=new Path2D();
  for(const window of model.windows)glass.addPath(new Path2D(window));
  for(const x of wheels)tires.addPath(circle(x,275,47));
  const outline=new Path2D();
  outline.addPath(body);
  outline.addPath(tires);
  const mask=drawingSurface(), maskCtx=mask.getContext("2d");
  maskCtx.fill(outline);

  ctx.lineCap="round";
  ctx.lineJoin="round";
  ctx.save();
  ctx.translate(299,311);
  ctx.scale(1,.107);
  const shadow=ctx.createRadialGradient(0,0,36,0,0,286);
  shadow.addColorStop(0,"#123f51a3");
  shadow.addColorStop(.65,"#24617158");
  shadow.addColorStop(1,"#2c647900");
  inkPath(ctx,circle(0,0,286),shadow);
  ctx.restore();

  const bodyPaint=verticalPaint(ctx,92,291,color.top,color.mid,color.mid,color.shade);
  inkPath(ctx,body,bodyPaint,"#244853",3.8);
  ctx.save();
  ctx.clip(body);
  inkPath(ctx,"M18 185 Q128 164 216 171 Q318 166 412 168 Q508 162 577 197 L590 209 Q508 192 423 194 L22 216Z","#ffffff47");
  inkPath(ctx,"M14 245 Q112 253 202 250 L396 253 Q492 256 591 230 L592 295 12 297Z","#1961792a");
  inkPath(ctx,"M34 217 Q125 202 225 206 L370 203 Q500 198 548 207",null,"#ffffff64",3.4);
  inkPath(ctx,"M41 273 81 274 M204 273 Q296 277 395 272 M511 276 558 270",null,"#ffffff78",2);
  inkPath(ctx,"M30 230 Q131 220 226 225 Q386 226 579 209",null,"#285c693f",1.3);
  ctx.restore();
  inkPath(ctx,glass,verticalPaint(ctx,76,159,"#bddfe2","#6998ac","#487c94"),"#284854",3);
  ctx.save();
  ctx.clip(glass);
  inkPath(ctx,"M84 109 Q180 108 280 114 Q349 118 431 130 L430 141 Q253 114 89 128Z","#dcf5f271");
  inkPath(ctx,"M181 77 194 77 149 160 125 161Z M315 79 333 81 287 160 263 162Z M368 91 375 95 338 159 330 161Z","#edf9ed6e");
  inkPath(ctx,"M75 150 Q191 145 279 152 Q352 155 428 147 L429 162 77 162Z","#244b613d");
  ctx.restore();
  for(const seam of model.seams)inkPath(ctx,seam,null,"#28596a7f",1.7);
  if(modelIndex!==1)inkPath(ctx,"M198 177 Q212 174 225 177 L224 181 198 182Z","#e9faf375","#2a66747d",1.2);
  inkPath(ctx,"M324 177 Q342 174 353 177 L350 182 324 183Z","#e9faf387","#2a66747d",1.3);
  inkPath(ctx,"M369 154 381 144 Q393 140 403 146 Q410 153 404 160 Q390 165 375 162Z",color.mid,"#2b5461",2);
  inkPath(ctx,"M379 150 Q393 144 401 149",null,"#f2fff0",2.4);

  inkPath(ctx,"M28 205 Q43 190 74 188 L89 194 Q83 206 62 212 L29 217Z","#9f555e","#344e61",2.1);
  inkPath(ctx,"M33 202 Q48 196 70 194 L65 200 31 211Z","#ff9b8e");
  inkPath(ctx,"M32 247 Q45 251 74 249 L79 266 39 266 26 257Z","#8199a5","#264b59",1.8);
  inkPath(ctx,"M485 185 Q536 179 557 194 L568 212 Q546 216 514 208 Q493 203 485 185Z",verticalPaint(ctx,186,214,"#fffceb","#d5f0ed","#93bbc8"),"#36596a",2.2);
  inkPath(ctx,"M494 190 Q523 186 548 194 L551 200 Q523 194 497 197Z","#fffbe3");
  inkPath(ctx,"M545 195 556 198 561 208 549 207Z","#f8c477");
  inkPath(ctx,"M540 225 Q572 219 581 217 L581 251 Q565 263 527 260 L520 246Z","#496a78","#294959",2.5);
  inkPath(ctx,"M535 243 Q558 241 579 231 M533 251 Q556 248 579 239",null,"#b1ccd2",1.6);
  inkPath(ctx,"M523 261 Q552 264 575 253 L573 265 Q554 279 521 277Z","#a4bac5","#345765",1.65);
  inkPath(ctx,"M545 260 567 256 566 265 544 269Z","#f0f2df","#46616d",1.4);
  inkPath(ctx,"M552 261 561 259",null,"#527777",1);
  for(const x of wheels){
    const arch=new Path2D();
    arch.ellipse(x,274,53,56,0,Math.PI,2*Math.PI);
    inkPath(ctx,arch,null,"#264651",modelIndex===2?7:3);
    drawWheel(ctx,x,modelIndex);
  }
  return {art, mask, body, glass, tires};
}

function paintIcon(canvas,name) {
  const ctx=canvas.getContext("2d"), edge="#28616a";
  ctx.setTransform(canvas.width/32,0,0,canvas.height/32,0,0);
  ctx.clearRect(0,0,32,32);
  ctx.lineCap="round";
  ctx.lineJoin="round";
  const draw=(path,fill=null,stroke=edge,weight=1.55)=>inkPath(ctx,path,fill,stroke,weight);
  const drop="M16 3 Q27 15 27 21 A11 11 0 0 1 5 21 Q5 15 16 3Z";
  switch(name){
    case "home":
      draw("M5 15 16 5 27 15 M9 13 9 26 23 26 23 13 M14 26 14 19 18 19 18 26",null,edge,2.1);break;
    case "mute":
    case "sound":
      draw("M4 12 10 12 16 7 16 25 10 20 4 20Z","#b5dad9");
      draw(name==="sound"?"M20 12 Q25 16 20 20 M23 8 Q31 16 23 24":"M21 12 28 20 M28 12 21 20",null,edge,1.9);break;
    case "key":
      draw("M27 9 A7 7 0 0 1 17 16 L10 24 5 24 5 20 9 20 9 16 13 16 14 13 A7 7 0 1 1 27 9Z","#b5e2d5");
      draw(circle(21,9,2.1),"#eaf8f2");break;
    case "compare":
      draw("M5 7 27 7 27 25 5 25Z","#d8efea");
      draw("M16 7 16 25Z","#83c2be",edge,2);draw("M9 16 12 14 M23 16 20 14");break;
    case "pressure":
      draw("M4 17 17 12 22 14 9 21Z","#78b5d9");
      draw("M7 19 12 18 13 25 9 28Z","#3f879e");
      draw("M22 10 28 7 M24 13 30 12 M24 17 29 19",null,"#5295be",1.8);break;
    case "foam":
      draw("M10 13 18 13 19 16 21 18 21 29 7 29 7 18 10 15Z","#a9dcd1");
      draw("M11 13 11 8 20 8 20 11 16 11 16 13Z","#f0fbf1");
      draw(circle(24,7,3.7),"#eefbff","#6aa3b8");draw(circle(28,14,2.2),"#eefbff","#6aa3b8");
      draw("M11 22 16 22",null,"#f7fff3",1.8);break;
    case "sponge":
      draw("M3 13 Q3 10 8 9 L24 6 Q28 7 29 12 L30 20 Q29 24 25 24 L9 28 Q4 28 3 24Z","#f4ca72");
      draw("M3 15 Q7 19 13 17 L29 13",null,"#a8784a");
      draw("M9 14 10 13 M15 12 17 11 M23 10 24 9 M10 22 12 21 M21 20 23 19",null,"#ad804c",1.8);break;
    case "rinse":
      draw(drop,"#88cced");draw("M10 20 Q10 24 14 25",null,"#fffefa",2.1);break;
    case "air":
      draw("M4 20 4 13 15 13 19 10 23 11 23 17 16 20 12 20 11 28 6 28 7 20Z","#a9aee0");
      draw("M26 10 30 8 M26 14 30 14 M26 18 30 20",null,"#6f83ae",1.75);break;
    case "towel":
      draw("M5 9 Q6 7 11 8 L24 6 Q27 7 27 11 L27 23 5 27 Q2 26 3 23Z","#efaeb0");
      draw("M7 12 24 9 M7 15 23 12 M7 21 22 18 M9 25 9 27 M13 24 13 26 M17 23 17 25 M21 22 21 24",null,"#a56774",1.1);break;
    case "wax":
      draw("M5 19 25 19 24 25 Q22 29 15 29 Q7 28 6 25Z","#f8ca86");
      draw("M5 20 Q3 18 5 16 Q14 12 25 16 Q27 17 25 20 Q15 23 5 20Z","#ffedb0");
      draw("M22 3 Q22 7 26 8 Q22 9 22 13 Q21 9 17 8 Q21 7 22 3Z","#fff6ca","#ae7850");break;
  }
}
