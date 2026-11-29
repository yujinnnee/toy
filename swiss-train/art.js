function illustration(canvas,width,height){
  const ctx=canvas.getContext("2d");
  ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  ctx.clearRect(0,0,width,height);
  ctx.lineJoin="round";
  ctx.lineCap="round";
  return ctx;
}

function silhouette(ctx,d,fill,edge=null,weight=1.5){
  const path=new Path2D(d);
  if(fill){ctx.fillStyle=fill;ctx.fill(path);}
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=weight;ctx.stroke(path);}
}

function ellipse(ctx,x,y,rx,ry,fill,stroke=null,width=1){
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}

function rectangle(ctx,x,y,w,h,r,fill,stroke=null,weight=1){
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();}
}

function colors(ctx,y1,y2,tones){
  const paint=ctx.createLinearGradient(0,y1,0,y2);
  tones.forEach((tone,index)=>paint.addColorStop(index/(tones.length-1),tone));
  return paint;
}

function label(ctx,value,x,y,font,tone){
  ctx.font=font;
  ctx.fillStyle=tone;
  ctx.fillText(value,x,y);
}

function propShadow(ctx,x,y,rx,ry){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(1,ry/rx);
  const blur=ctx.createRadialGradient(0,0,rx*.22,0,0,rx);
  blur.addColorStop(0,"#231f21a6");
  blur.addColorStop(.69,"#30252472");
  blur.addColorStop(1,"#30252400");
  ellipse(ctx,0,0,rx,rx,blur);
  ctx.restore();
}

function drawTicket(canvas){
  const ctx=illustration(canvas,180,100);
  propShadow(ctx,90,83,84,12);
  rectangle(ctx,8,16,161,67,5,"#c7b7a4","#735963",1.2);
  rectangle(ctx,8,12,162,67,5,colors(ctx,12,79,["#fff8e2","#f7edcf","#ebdbc0"]),"#987574",1.3);
  rectangle(ctx,8,12,162,12,[5,5,0,0],"#a73747");
  label(ctx,"R H Ä T I S C H E   R E I S E",17,20,"bold 6px sans-serif","#fff3df");
  label(ctx,"BERNINA",17,44,"bold 19px Georgia","#4b4b54");
  label(ctx,"ALBULA   ·   PANORAMA",17,55,"bold 6.8px sans-serif","#8b4348");
  label(ctx,"F E N S T E R P L A T Z",17,68,"bold 6px sans-serif","#5e6670");
  ctx.save();
  ctx.setLineDash([1.5,2.8]);
  silhouette(ctx,"M120 27 120 76",null,"#9c827c",1);
  ctx.restore();
  silhouette(ctx,"M129 48 144 33 153 42 160 36 165 48Z","#a4b6a5","#7b948c",.7);
  silhouette(ctx,"M129 48 144 33 148 38 145 37 143 40 141 38Z","#fff6df");
  ctx.fillStyle="#7f7179";
  for(const [i,w] of [1,1.8,1.1,2.5,1,2.8,1.4,2.1,1,1.7,2.5].entries())ctx.fillRect(129+i*3.1,58,w,10);
  ellipse(ctx,120,79,3.1,2.2,"#b9a397");
}

function drawCoffee(canvas,remaining){
  const ctx=illustration(canvas,160,120);
  propShadow(ctx,81,104,70,14);
  ellipse(ctx,78,91,65,19,colors(ctx,72,112,["#f3f9ee","#c4d6d8","#99adb7"]),"#58707c",1.7);
  ellipse(ctx,77,87,44,10,"#94aeb67a","#738e98",1.4);
  silhouette(ctx,"M110 39 C151 27 152 73 113 76 L115 66 C138 64 140 43 114 49Z","#a1c3c9","#435967",2);
  silhouette(ctx,"M113 44 C132 37 143 47 134 59",null,"#e9f0e8",2);
  silhouette(ctx,"M31 38 39 75 C44 93 69 101 94 94 Q111 89 115 76 L123 38Z",
    colors(ctx,40,94,["#80a7b3","#537d91","#315268"]),"#495f6b",1.8);
  silhouette(ctx,"M42 54 Q49 80 61 83",null,"#d8e9ea57",4);
  ellipse(ctx,77,38,46,18,colors(ctx,20,57,["#f0f0db","#c6d9db","#f4f4e7"]),"#425d6c",1.8);
  ellipse(ctx,77,39,39,13.3,"#a7ae9e","#87918d",1);
  if(remaining>0){
    const level=(5-remaining)*1.15;
    ellipse(ctx,77,40+level,38-level*.8,12.2-level*.67,colors(ctx,30+level,53,["#8e5b43","#4c302b","#7c513e"]));
    ellipse(ctx,75,40+level,32-level,9.4-level*.6,null,"#dcc393b3",1.1);
    silhouette(ctx,`M58 ${39+level} Q71 ${34+level} 85 ${38+level} Q93 ${41+level} 86 ${44+level}`,null,"#e5d2a68c",.9);
    ellipse(ctx,62,37+level,5.6,1.1,"#f6ddb457");
  }else{
    ellipse(ctx,77,42,29,8,"#bfc7b7","#82594180",1.4);
    ellipse(ctx,83,45,4.8,1.6,"#8e66586e");
  }
  silhouette(ctx,"M104 102 126 90 Q143 84 146 90 Q144 96 130 97 L110 106Z","#cad9d9","#74919e",1);
  silhouette(ctx,"M128 92 Q138 88 143 90",null,"#f6faf0",1.2);
}

function drawChocolate(canvas,remaining){
  const ctx=illustration(canvas,175,110);
  propShadow(ctx,85,92,79,11);
  silhouette(ctx,"M11 36 27 25 159 24 169 38 163 90 19 94 9 87Z","#d1b6a3","#784854",1.1);
  silhouette(ctx,"M14 41 98 35 106 42 105 83 20 91 9 83Z",colors(ctx,37,94,["#d55766","#a93c49","#7c313f"]),"#75323f",1.4);
  silhouette(ctx,"M18 45 91 39 95 74 20 84Z",null,"#efc7a595",1.1);
  silhouette(ctx,"M26 56 33 55 33 49 40 48 40 55 46 54 46 61 40 62 40 69 33 70 33 63 26 64Z","#fff4dc");
  label(ctx,"SUISSE",52,61,"bold 10px Georgia","#fff1db");
  label(ctx,"CHOCOLAT",50,72,"bold 5.8px sans-serif","#f4d3b6");
  silhouette(ctx,"M94 36 103 26 160 22 169 37 166 83 105 86 112 74 101 66 107 55Z",
    colors(ctx,20,90,["#e1e9db","#a7bbc0","#e3e5cd","#a0b2bb"]),"#8196a0",1);
  silhouette(ctx,"M104 35 116 30 113 41 M111 76 129 79 143 73 M149 29 162 33 164 68 M116 65 108 61",null,"#f9f4deaa",1.25);
  for(let i=0;i<6;i++){
    if(i>=remaining)continue;
    const x=110+(i%3)*16,y=58-Math.floor(i/3)*17;
    rectangle(ctx,x,y+3,16,15,2.7,"#4e2a29","#57322d",1);
    rectangle(ctx,x,y,15,14,2.8,colors(ctx,y,y+14,["#a56849","#754438"]),"#58322d",1);
    rectangle(ctx,x+3,y+2,8,8,1.1,null,"#c28765",.8);
    silhouette(ctx,`M${x+5} ${y+8} l2 -3 3 3`,null,"#d09a70",.65);
  }
}

function drawCamera(canvas){
  const ctx=illustration(canvas,175,112);
  propShadow(ctx,88,91,78,14);
  silhouette(ctx,"M12 74 Q-2 94 25 98 Q110 108 163 84 Q175 75 159 67",null,"#623f43",4.6);
  silhouette(ctx,"M12 74 Q1 92 26 95 Q106 105 164 82",null,"#a36c5d",1.4);
  rectangle(ctx,15,35,145,52,9,colors(ctx,34,88,["#7e9495","#344c55","#293f49"]),"#3c4450",1.8);
  rectangle(ctx,15,28,145,28,7,colors(ctx,26,52,["#fbf6dc","#b2c2bd","#e0ded2"]),"#687d81",1.6);
  rectangle(ctx,16,49,144,32,6,"#334b58");
  rectangle(ctx,33,19,18,10,3,"#77858a","#4a5a63",1.2);
  rectangle(ctx,125,19,21,13,3,"#859392","#555f62",1.2);
  silhouette(ctx,"M62 29 66 17 99 16 105 29Z","#c8cec2","#667980",1.5);
  rectangle(ctx,67,24,32,13,3,"#415964","#627e86",1.15);
  rectangle(ctx,73,26,21,7,1.5,"#99c5c9","#354d55",1);
  rectangle(ctx,22,42,24,11,2,"#4f6978","#8496a0",1.1);
  label(ctx,"ALPINE",24,48,"bold 5px sans-serif","#d9e1d9");
  ellipse(ctx,87,63,29,27,colors(ctx,39,90,["#a4afa9","#50646a","#7e8c8c"]),"#22343c",2);
  ellipse(ctx,87,63,23,22,"#344955","#c0c8c1",1.38);
  ellipse(ctx,87,63,17,15,colors(ctx,47,79,["#8bc5bd","#385872","#182f46"]),"#788b91",1.4);
  ellipse(ctx,84,60,8.3,6.5,"#80b5c387");
  ellipse(ctx,82,57.3,4,2.9,"#d6f1e1b5");
  ellipse(ctx,94,69,3,2.55,"#95b29b87");
  rectangle(ctx,136,37,12,6,1.5,"#af6e6b","#735458",1);
  for(let x=23;x<48;x+=4)silhouette(ctx,`M${x} 58 l14 17`,null,"#a6b7b42a",.8);
  for(let x=120;x<149;x+=4)silhouette(ctx,`M${x} 56 l12 18`,null,"#a6b7b42a",.8);
}

function drawIcon(canvas,name){
  const ctx=illustration(canvas,24,24);
  const line=(d,stroke="#eff8ed",width=1.55)=>silhouette(ctx,d,null,stroke,width);
  const sun="#fff2ba", blue="#d4eefd";
  switch(name){
    case "home":
      line("M3 11 12 3 21 11 M5.5 9.5 V20 H18.5 V9.5 M10 20 V14 H14 V20");break;
    case "sound":
    case "mute":
      line("M3 9 H7 L12 5 V19 L7 15 H3 Z");
      line(name==="mute"?"M16 9 21 15 M21 9 16 15":"M15 9 Q19 12 15 15 M18 6 Q24 12 18 18");break;
    case "expand":
      line("M9 4 H4 V9 M15 4 H20 V9 M20 15 V20 H15 M4 15 V20 H9");break;
    case "shrink":
      line("M4 9 H9 V4 M20 9 H15 V4 M15 20 V15 H20 M9 20 V15 H4");break;
    case "sun":
    case "clear":
      ellipse(ctx,12,12,3.8,3.8,null,sun,1.55);
      line("M12 3 V5 M12 19 V21 M3 12 H5 M19 12 H21 M5.5 5.5 7 7 M17 17 18.5 18.5 M5.5 18.5 7 17 M17 7 18.5 5.5",sun);break;
    case "dusk":
      line("M6 13 A6 6 0 1 1 18 13 M3 14 H21 M6 18 H18 M10 21 H14","#ffd0a7");break;
    case "moon":
      silhouette(ctx,"M15 3 Q9 9 15 15 Q17 17 21 16 Q17 23 9 20 Q3 18 4 11 Q5 4 15 3Z","#f4f0bf");break;
    case "rain":
      line("M5 14 Q2 13 3 10 Q3 7 7 7 Q9 3 13 5 Q17 5 17 9 Q21 9 21 12 Q20 14 16 14Z",blue);
      line("M8 17 6 20 M13 17 11 20 M18 17 16 20",blue);break;
    case "snow":
      line("M12 3 V21 M4.2 7.5 19.8 16.5 M19.8 7.5 4.2 16.5 M9 5 12 8 15 5 M9 19 12 16 15 19 M5 11 8.4 10 M15.6 14 19 13 M5 13 8.4 14 M15.6 10 19 11",blue);break;
    case "tunnel":
      line("M3 20 V12 A9 9 0 1 1 21 12 V20 M7 20 V12 A5 5 0 1 1 17 12 V20 M10 17 9 21 M14 17 15 21","#f2c68f");break;
  }
}
