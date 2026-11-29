const ink="#484052";
const mutedInk="#5b4c62";
const costumes=[
  {skin:"#f6c9ac",shade:"#e9a785",hair:"#463e50",light:"#6c5870",shirt:"#ffd06d",trim:"#e29361",pants:"#6b6991",shoe:"#fff5db",cut:"round"},
  {skin:"#e8ac82",shade:"#d58e70",hair:"#58445b",light:"#806580",shirt:"#7dcebc",trim:"#5aa6a3",pants:"#677e92",shoe:"#e8f7e9",cut:"waves"},
  {skin:"#f9d2b7",shade:"#eab190",hair:"#4f5667",light:"#747989",shirt:"#f4a9a7",trim:"#d77882",pants:"#717ba3",shoe:"#f9eddc",cut:"split"},
  {skin:"#b67964",shade:"#a56255",hair:"#42384c",light:"#655169",shirt:"#acaae2",trim:"#8689c4",pants:"#586779",shoe:"#e9eedc",cut:"puffs"},
  {skin:"#f1ba9b",shade:"#da947d",hair:"#805153",light:"#aa6b60",shirt:"#f7dc93",trim:"#bda06b",pants:"#5f7f92",shoe:"#faf0d7",cut:"waves"},
  {skin:"#f4cbb1",shade:"#e4ad95",hair:"#52676f",light:"#768594",shirt:"#8cb6e0",trim:"#6489ac",pants:"#6b6287",shoe:"#f5efd9",cut:"split"}
];

const crowds=[
  [[.13,.82,.82,1,"phone"],[.76,.77,.84,2,"bag"],[.92,.87,.74,3,"phones"]],
  [[.12,.83,.84,4,"popcorn"],[.76,.80,.86,3,"popcorn"],[.94,.90,.71,2,"drink"]],
  [[.15,.83,.85,5,"paper"],[.76,.77,.87,1,"paper"],[.94,.86,.73,4,"mug"]],
  [[.09,.84,.84,1,"bag"],[.26,.79,.75,3,"phones"],[.77,.76,.82,4,"phone"],[.94,.87,.76,2,"bag"]],
  [[.13,.84,.85,3,"book"],[.76,.78,.87,5,"book"],[.94,.87,.73,1,"paper"]]
];

function trace(ctx,d,fill,stroke=null,weight=2.2){
  const path=new Path2D(d);
  if(fill){ctx.fillStyle=fill;ctx.fill(path);}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke(path);}
}

function oval(ctx,x,y,rx,ry,fill,stroke=null,weight=1.8){
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();}
}

function box(ctx,x,y,w,h,r,fill,stroke=null,weight=1.7){
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();}
}

function gradient(ctx,top,bottom,tones){
  const color=ctx.createLinearGradient(0,top,0,bottom);
  tones.forEach((tone,i)=>color.addColorStop(i/(tones.length-1),tone));
  return color;
}

function type(ctx,word,x,y,size,tone,weight=800){
  ctx.fillStyle=tone;
  ctx.font=`${weight} ${size}px Dongdong, "Malgun Gothic", sans-serif`;
  ctx.fillText(word,x,y);
}

function softShadow(ctx,x,y,width,alpha=.42){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(1,.19);
  const fill=ctx.createRadialGradient(0,0,width*.22,0,0,width);
  fill.addColorStop(0,`rgba(62,46,80,${alpha})`);
  fill.addColorStop(.72,`rgba(62,46,80,${alpha*.43})`);
  fill.addColorStop(1,"#4b3f5900");
  oval(ctx,0,0,width,width,fill);
  ctx.restore();
}

function drawIcon(canvas,name){
  const ctx=canvas.getContext("2d");
  ctx.setTransform(canvas.width/28,0,0,canvas.height/28,0,0);
  ctx.clearRect(0,0,28,28);
  ctx.lineCap="round";
  ctx.lineJoin="round";
  if(name==="home"){
    trace(ctx,"M4 13 14 4 24 13 M7 11 V23 H21 V11 M12 23 V17 H16 V23",null,ink,2);
  }else if(name==="puff"){
    trace(ctx,"M3 16 Q2 12 7 11 Q6 7 11 6 Q15 4 18 8 Q24 6 25 12 Q28 17 22 20 Q20 24 15 21 Q11 25 8 21 Q4 22 3 16Z","#fff6d3",ink,1.6);
    trace(ctx,"M5 15 10 15 M18 13 23 12 M9 18 14 18",null,"#b5958d",1.25);
  }else{
    trace(ctx,"M4 10 H9 L15 5 V23 L9 18 H4Z","#e7dbc6",ink,1.7);
    trace(ctx,name==="mute"?"M19 10 25 18 M25 10 19 18":"M18 10 Q23 14 18 18 M21 6 Q28 14 21 22",null,ink,1.85);
  }
}

function accessory(ctx,kind,c){
  if(kind==="phone"){
    ctx.save();
    ctx.translate(27,-104);
    ctx.rotate(-.27);
    box(ctx,-8,-13,18,30,4,"#57637e",ink,1.8);
    box(ctx,-5,-9,12,19,2,"#91c6d0");
    trace(ctx,"M-4 4 3 -5 6 -5",null,"#dce7e2",1);
    oval(ctx,-8,9,5.7,4.4,c.skin,ink,1.3);
    ctx.restore();
  }else if(kind==="book"||kind==="paper"){
    trace(ctx,"M-60 -99 Q-46 -108 -24 -100 Q-10 -107 4 -102 L0 -74 Q-11 -76 -24 -69 Q-44 -76 -57 -73Z",
      kind==="book"?"#a3c9be":"#fff0ce",ink,1.9);
    trace(ctx,"M-55 -101 Q-45 -107 -24 -99 Q-10 -106 4 -104 L2 -79 Q-11 -82 -24 -74 Q-44 -81 -54 -78Z","#fff6dd","#686077",1.3);
    trace(ctx,"M-24 -97 -24 -75 M-49 -96 Q-38 -98 -31 -93 M-48 -90 Q-36 -93 -32 -88 M-17 -96 Q-7 -100 -2 -98 M-16 -89 Q-7 -94 -2 -92",null,"#b59992",.87);
    oval(ctx,-58,-84,5.6,4.7,c.skin,ink,1.2);
  }else if(kind==="popcorn"){
    trace(ctx,"M19 -104 Q20 -111 27 -106 Q29 -114 36 -108 Q39 -111 43 -103 L47 -96 18 -96Z","#fff1bd",ink,1.65);
    trace(ctx,"M18 -99 H47 L42 -72 H23Z","#ffe4d4",ink,1.7);
    trace(ctx,"M22 -97 27 -74 32 -74 30 -98Z M37 -98 35 -73 40 -74 43 -98Z","#e97c8a");
    oval(ctx,45,-82,5.3,4.4,c.skin,ink,1.25);
  }else if(kind==="drink"||kind==="mug"){
    box(ctx,29,-105,21,18,5,kind==="mug"?"#ffe5a3":"#a8caea",ink,1.4);
    trace(ctx,"M50 -102 Q61 -103 58 -94 Q56 -89 51 -91",null,ink,1.9);
    if(kind==="drink")trace(ctx,"M41 -105 43 -117 48 -120",null,"#d17e8d",1.9);
    oval(ctx,30,-94,5,4.1,c.skin,ink,1.3);
  }else if(kind==="bag"){
    trace(ctx,"M23 -119 Q36 -103 50 -76",null,"#68576f",4.9);
    box(ctx,34,-88,29,24,6,"#c7a5d3",ink,1.9);
    trace(ctx,"M36 -80 Q46 -75 61 -79",null,"#896e9d",1.45);
    oval(ctx,49,-78,2.4,2.3,"#f1d99d");
  }
}

function hair(ctx,c){
  if(c.cut==="puffs"){
    oval(ctx,-43,-210,24,27,c.hair,ink,2.6);
    oval(ctx,44,-210,24,27,c.hair,ink,2.6);
    trace(ctx,"M-33 -225 Q-45 -239 -54 -221 M36 -231 Q48 -239 57 -223",null,c.light,2.65);
  }
  trace(ctx,"M-63 -166 Q-78 -226 -38 -245 Q-7 -262 20 -246 Q68 -238 67 -182 Q65 -150 51 -143 H-52Z",c.hair,ink,2.7);
}

function fringe(ctx,c){
  const style=c.cut==="split"?"M-61 -182 Q-69 -222 -40 -239 Q-14 -255 4 -239 Q28 -252 49 -229 Q69 -209 61 -179 Q40 -179 30 -212 Q17 -209 4 -228 Q-22 -203 -42 -206 Q-50 -195 -61 -182Z":
    c.cut==="waves"?"M-61 -182 Q-73 -216 -49 -232 Q-35 -250 -12 -245 Q15 -261 36 -239 Q69 -227 63 -184 Q54 -187 48 -204 Q30 -195 11 -216 Q-4 -199 -24 -210 Q-35 -197 -48 -205 Q-55 -196 -61 -182Z":
    "M-62 -181 Q-70 -224 -38 -242 Q-8 -254 6 -249 Q44 -251 62 -216 Q69 -197 62 -179 Q55 -182 49 -198 Q22 -197 10 -216 Q-9 -196 -26 -206 Q-39 -195 -53 -199Z";
  trace(ctx,style,c.hair,ink,2.3);
  trace(ctx,"M-53 -215 Q-42 -235 -19 -239 M11 -240 Q25 -239 37 -229",null,c.light,3);
}

function sweat(ctx,x,y,size){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  trace(ctx,"M1 -12 Q2 -4 7 3 Q11 10 3 13 Q-6 15 -7 7 Q-6 0 1 -12Z","#9ce3f2","#5c8da7",1.55);
  trace(ctx,"M-3 3 Q-5 8 -1 9",null,"#f5fff9",1.45);
  ctx.restore();
}

function person(ctx,x,y,scale,costume,options){
  const c=costumes[costume], {heat,peek,kind,phase,hero,release,won}=options;
  const sway=hero ? Math.sin(phase*(heat>.67?10:3))*(heat>.67?4:1.05) : Math.sin(phase*2.4+costume)*1.45;
  softShadow(ctx,x,y,66*scale,hero ? .43 : .33);
  ctx.save();
  ctx.translate(x+sway*scale,y);
  ctx.scale(scale,scale);
  if(hero && heat>.67)ctx.rotate(sway*.015);

  trace(ctx,"M-46 -65 Q-24 -74 0 -61 Q23 -72 47 -65 L45 -16 H13 L2 -45 -11 -16 H-44Z",c.pants,ink,2.6);
  trace(ctx,"M-35 -52 -36 -25 M29 -52 30 -25",null,"#d2bbd557",2.1);
  trace(ctx,"M-43 -24 -44 -15 Q-59 -11 -60 -1 Q-59 5 -44 5 H-16 Q-9 2 -12 -12 L-13 -24Z",c.shoe,ink,2.2);
  trace(ctx,"M13 -23 13 -12 Q10 2 19 5 H49 Q61 4 60 -3 Q59 -12 45 -15 L44 -23Z",c.shoe,ink,2.2);
  trace(ctx,"M-58 0 H-14 M16 0 H58 M-45 -10 L-36 -9 M36 -9 47 -10",null,"#88798b",1.5);

  trace(ctx,"M-46 -143 Q-70 -135 -72 -107 L-67 -83 Q-60 -73 -52 -82 L-46 -118Z",c.shirt,ink,2.1);
  trace(ctx,"M46 -143 Q69 -135 71 -107 L66 -83 Q59 -74 51 -82 L46 -118Z",c.shirt,ink,2.1);
  trace(ctx,"M-54 -146 Q-35 -156 0 -153 Q36 -157 54 -144 L56 -79 Q55 -57 42 -57 H-42 Q-56 -60 -56 -79Z",
    gradient(ctx,-150,-60,[c.shirt,c.shirt,c.trim]),ink,2.8);
  trace(ctx,"M-23 -145 Q-10 -131 0 -131 Q15 -131 24 -146",null,c.trim,3.3);
  trace(ctx,"M-48 -67 Q0 -62 48 -68",null,"#fff5dd62",1.85);
  if(hero){
    trace(ctx,"M-25 -112 C-24 -102 -30 -98 -39 -86 Q-12 -77 0 -86 Q13 -77 39 -86 C31 -97 25 -101 25 -112Z","#f5ac65",c.trim,1.65);
    trace(ctx,"M-34 -86 Q0 -82 33 -87",null,"#ffe4a6",1.55);
    trace(ctx,"M-17 -132 -15 -117 M17 -132 15 -118",null,"#fff1c0",2.35);
    oval(ctx,-15,-116,2.6,2.4,c.trim);
    oval(ctx,15,-117,2.6,2.4,c.trim);
  }else{
    trace(ctx,"M-42 -135 -34 -79 M39 -135 36 -84",null,"#fff0e145",1.7);
  }
  if(hero){
    const palm=release?3:heat*9;
    trace(ctx,`M-65 -106 Q-62 -91 -48 -89 L${-32+palm} -95 Q-20 -99 -25 -106 Q-29 -111 -36 -109 L-49 -104`,c.skin,ink,2);
    trace(ctx,`M65 -106 Q62 -91 48 -89 L${32-palm} -95 Q20 -99 25 -106 Q29 -111 36 -109 L49 -104`,c.skin,ink,2);
    trace(ctx,"M-37 -104 -32 -103 M37 -104 32 -103",null,c.shade,1.55);
  }else if(kind!=="phone"&&kind!=="paper"&&kind!=="book"){
    oval(ctx,-61,-85,8,10,c.skin,ink,1.9);
    oval(ctx,61,-85,8,10,c.skin,ink,1.9);
  }
  accessory(ctx,kind,c);

  hair(ctx,c);
  oval(ctx,-62,-176,10,13,c.shade,ink,2);
  oval(ctx,62,-176,10,13,c.shade,ink,2);
  const cheek="M-61 -191 Q-65 -227 -40 -238 Q-6 -254 30 -236 Q65 -221 62 -185 Q69 -148 44 -138 Q8 -118 -31 -136 Q-66 -145 -61 -191Z";
  trace(ctx,cheek,gradient(ctx,-232,-136,[c.skin,c.skin,c.shade]),ink,2.75);
  const blush=hero ? .24+heat*.7 : Math.abs(peek)>.86 ? .63 : .29;
  ctx.save();
  if(hero){
    ctx.globalAlpha=heat*.36;
    trace(ctx,cheek,gradient(ctx,-230,-136,["#f4a1ac00","#f1959b","#ea7b83"]));
  }
  ctx.globalAlpha=blush;
  oval(ctx,-40,-162,12+heat*4,7+heat*3,"#e97982");
  oval(ctx,40,-162,12+heat*4,7+heat*3,"#e97982");
  ctx.restore();
  fringe(ctx,c);

  if(kind==="phones"){
    trace(ctx,"M-58 -185 Q-60 -243 0 -247 Q58 -244 58 -185",null,"#8c77b2",5.2);
    box(ctx,-67,-190,13,22,5,"#bcaddf",ink,1.6);
    box(ctx,54,-190,13,22,5,"#bcaddf",ink,1.6);
  }
  const blink=!hero && Math.sin(phase*1.6+costume*3.7)>.991;
  const eyeShift=hero?Math.sin(phase*1.2)*1.5:peek*4.15;
  const eyesWide=Math.abs(peek)>.76;
  if(won){
    trace(ctx,"M-34 -179 Q-24 -192 -15 -178 M15 -178 Q24 -192 34 -178",null,ink,3.3);
  }else if(blink||hero&&heat>.86&&!release){
    trace(ctx,"M-34 -182 Q-23 -177 -15 -184 M15 -184 Q24 -178 34 -182",null,ink,3.4);
  }else{
    for(const u of [-23,23]){
      oval(ctx,u,-181,eyesWide?11:9,eyesWide?12:9,"#fff8e8",ink,1.65);
      oval(ctx,u+eyeShift,-181.5,4.4,6,ink);
      oval(ctx,u+eyeShift-.9,-183,1.45,1.57,"#fffaf0");
    }
  }
  if(costume===2||costume===5){
    box(ctx,-36,-191,26,21,6,null,"#71657f",2.0);
    box(ctx,10,-191,26,21,6,null,"#71657f",2.0);
    trace(ctx,"M-10 -181 Q0 -185 10 -181 M-37 -182 -55 -185 M37 -182 55 -185",null,"#71657f",1.65);
  }
  if(eyesWide&&!hero){
    trace(ctx,"M-34 -200 Q-25 -207 -15 -200 M15 -201 Q23 -208 34 -201",null,ink,3.25);
  }else if(hero&&heat>.55){
    trace(ctx,"M-35 -199 -15 -191 M15 -191 35 -199",null,ink,3.3);
  }else{
    trace(ctx,"M-34 -197 Q-27 -202 -16 -198 M16 -198 Q27 -202 34 -197",null,ink,2.7);
  }
  trace(ctx,"M-3 -172 Q-1 -176 2 -172",null,"#a47875",1.6);
  if(won){
    trace(ctx,"M-13 -162 Q0 -155 13 -162 Q10 -145 0 -145 Q-10 -145 -13 -162Z","#a45269",ink,1.5);
    trace(ctx,"M-8 -151 Q0 -156 8 -150",null,"#f29999",2.4);
  }else if(eyesWide || hero&&release){
    oval(ctx,0,-158,hero?6:7,hero?5.5:7,"#5f4058");
    trace(ctx,"M-3 -155 Q0 -157 3 -155",null,"#e99191",1.56);
  }else if(hero&&heat>.43){
    trace(ctx,"M-11 -158 Q-7 -162 -3 -158 T5 -158 T12 -158",null,ink,2.4);
  }else{
    trace(ctx,"M-6 -158 Q0 -160 6 -158",null,"#694b60",2.1);
  }
  if(hero&&heat>.51){
    const drop=.75+Math.sin(phase*5)*.09;
    sweat(ctx,53,-205,drop);
    if(heat>.76)sweat(ctx,-55,-183,.64);
  }
  ctx.restore();
}

function puff(ctx,x,y,power,phase){
  const rise=(Math.sin(phase*11)+1)*.5;
  ctx.save();
  ctx.translate(x+rise*11,y-rise*5);
  ctx.globalAlpha=.54+power*.43-rise*.12;
  trace(ctx,"M-12 5 Q-28 2 -22 -10 Q-19 -17 -9 -16 Q-6 -27 8 -24 Q16 -23 18 -16 Q32 -13 31 -2 Q31 11 18 11 Q10 19 0 12Z","#fff6d9","#a58c9f",2.05);
  trace(ctx,"M-26 3 H-35 M4 -8 H-3 M23 6 L32 7",null,"#a58c9f",1.75);
  ctx.restore();
}

function notice(ctx,x,y,n){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(n%2===0?.15:-.2);
  trace(ctx,"M-12 -19 Q-13 -28 0 -27 Q13 -27 14 -18 Q16 -10 7 -7 L9 0 -2 -7 Q-12 -7 -12 -19Z","#fff5d9","#8e7080",1.8);
  type(ctx,"?",-4.8,-12.5,17,"#a6576f",900);
  ctx.restore();
}

function paintScene(ctx,w,h,index,round,phase){
  const scale=Math.min(w/600,h/443);
  ctx.lineCap="round";
  ctx.lineJoin="round";
  ctx.save();
  ctx.scale(scale,scale);
  w/=scale;
  h/=scale;
  const cast=crowds[index];
  const fail=round.result && round.result!=="win";
  const glance=round.puff>round.noise*.75 ? .26 : 0;
  const attention=fail?1:Math.max(glance,Math.min(.92,round.heard*5.75));
  for(const [n,[x,y,size,costume,kind]] of cast.entries()){
    person(ctx,w*x,h*y,size,costume,{
      heat:0,peek:(x<.5?1:-1)*attention,kind,phase,hero:false,release:false,won:false
    });
    if(attention>.68&&n%2===0)notice(ctx,w*x+(x<.5?28:-22),h*y-244*size,n);
  }
  const hot=round.pressure/100;
  const hx=w*.49, hy=h*.887;
  if(round.puff||fail)puff(ctx,hx+87,hy-62,fail?1:round.puff/100,phase);
  person(ctx,hx,hy,1.27,0,{heat:fail ? .98 : hot,peek:0,kind:"",phase,hero:true,release:!!round.puff,won:round.result==="win"});
  if(fail){
    trace(ctx,`M${hx+87} ${hy-254} l15 -13 M${hx+93} ${hy-241} l19 -3`,null,"#da896e",3.4);
  }
  ctx.restore();
}

function paintResult(canvas,won){
  const ctx=canvas.getContext("2d"),w=296,h=210;
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  ctx.clearRect(0,0,w,h);
  ctx.lineCap="round";
  ctx.lineJoin="round";
  let d="";
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18,r=i%2?81:103;
    d+=`${i===0?"M":"L"}${148+Math.cos(a)*r} ${104+Math.sin(a)*r*.88}`;
  }
  trace(ctx,d+"Z",won?"#d6eed1":"#f8d6be",won?"#a9c8aa":"#eba58d",1.4);
  person(ctx,148,200,.69,0,{heat:won ? .22 : .98,peek:0,kind:"",phase:0,hero:true,release:false,won});
  if(won){
    for(const [x,y] of [[72,89],[224,71],[233,141]])trace(ctx,`M${x} ${y-9} q1 8 7 9 -7 1 -7 9 -1 -8 -7 -9 7 -1 7 -9Z`,"#f7cf6f","#a98473",1.05);
  }else{
    notice(ctx,83,83,1);
    notice(ctx,216,98,2);
    puff(ctx,211,153,.9,0);
  }
}
