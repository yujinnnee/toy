const digRandom=seed=>{let n=(seed*9301+49297)%233280;return ()=>{n=(n*9301+49297)%233280;return n/233280;};};
function digTerrain(y,route){
  if(y<0||y>WORLD_END)return {id:'sky',colors:['#89bac4','#b6d8ce','#74a9b9']};
  if(y>24400)return route.type==='ocean'?{id:'ocean',colors:['#297f93','#4eafba','#1d5c7d']}:{id:'upper-soil',colors:['#78634d','#a1895e','#5a5145']};
  if(y>22000)return route.type==='ocean'?{id:'deep-ocean',colors:['#163b59','#235c73','#112d48']}:{id:'return-soil',colors:['#6d7960','#919c76','#4b5d51']};
  if(y>19800)return {id:'return-cave',colors:['#284a4e','#3d6a67','#1d383f']};
  if(y>17400)return {id:'return-fossil',colors:['#63576c','#887384','#494152']};
  if(y>=14700)return {id:'return-mantle',colors:['#4d3c53','#775269','#342e43']};
  return digStageAt(y);
}
function digDrawSprite(ctx,item,t=0,scale=1){
  ctx.save();ctx.scale(scale,scale);ctx.imageSmoothingEnabled=false;
  const type=item.art||item;
  const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const line=(x,y,x2,y2,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='square';ctx.beginPath();ctx.moveTo(Math.round(x),Math.round(y));ctx.lineTo(Math.round(x2),Math.round(y2));ctx.stroke();};
  const box=(x,y,w,h,c,edge='#33434a')=>{r(x,y,w,h,edge);r(x+2,y+2,w-4,h-4,c);};
  const circle=(x,y,radius,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(Math.round(x),Math.round(y),radius,0,Math.PI*2);ctx.fill();};
  const poly=(points,c)=>{ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));ctx.closePath();ctx.fill();};
  const star=(x,y,c='#e3d99e')=>{ctx.save();ctx.globalAlpha=.45+.55*Math.sin(t*2+x*.1+y*.2)**2;r(x-2,y,5,1,c);r(x,y-2,1,5,c);ctx.restore();};
  const flower=(x,y,c='#7eb8b2')=>{r(x-3,y-3,7,7,c);r(x-5,y-1,11,3,c);r(x,y,2,2,'#e8d696');};
  const plant=(x,y)=>{r(x-4,y-6,9,7,'#b68463');r(x,y-21,2,16,'#729271');r(x-7,y-19,8,4,'#8eab78');r(x+2,y-15,7,4,'#6e966d');};
  const lamp=(x,y)=>{line(x,y,x,y-21,'#70878a',2);r(x-9,y-24,18,4,'#c4c3a1');r(x-6,y-20,12,2,'#efda9e');};
  const mug=(x,y)=>{r(x,y,8,9,'#ded2ae');r(x+8,y+2,3,5,'#ad9e86');r(x+1,y,6,2,'#896652');if(Math.sin(t*1.1)>.2)r(x+3,y-7,1,4,'#d4d9c18a');};
  const book=(x,y)=>{box(x,y,18,11,'#d8cba6','#9c8b72');r(x+8,y+2,1,7,'#b1a486');};
  const person=(x,y,color='#9ea9a4')=>{r(x+2,y,10,3,'#4a4853');r(x,y+3,14,9,'#4a4853');r(x+3,y+5,10,9,'#ddb59b');r(x+5,y+9,1,2,'#3f424c');r(x+10,y+9,1,2,'#3f424c');r(x+1,y+15,14,16,color);r(x+3,y+31,4,9,'#4e5961');r(x+10,y+31,4,9,'#4e5961');r(x-2,y+17,3,11,color);r(x+15,y+17,3,11,color);};
  const mole=(x,y)=>{r(x,y,16,16,'#967b69');r(x-3,y+3,22,9,'#967b69');r(x+3,y-7,13,11,'#b09880');r(x+11,y-4,7,5,'#c9ab8f');r(x+7,y-5,2,2,'#393b43');r(x-3,y+13,8,3,'#c9ad93');r(x+12,y+13,8,3,'#c9ad93');};
  const room=(wall='#907a62',floor='#9a805f',w=128,h=88)=>{box(-w/2,-h/2,w,h,'#2b343b','#5b625c');r(-w/2+5,-h/2+5,w-10,h-22,wall);r(-w/2+5,h/2-21,w-10,16,floor);for(let x=-w/2+8;x<w/2-7;x+=17)r(x,h/2-20,1,14,'#5a534c44');r(-w/2+6,-h/2+5,2,h-13,'#dfd4ac33');};
  const cabinet=(x,y,w=36)=>{box(x,y,w,24,'#967f67','#5d5554');r(x+3,y+3,w-6,3,'#b4a080');r(x+w/2,y+8,1,13,'#6d6258');};
  const gem=(x,y,c='#83c6d3',s=1)=>{poly([[x-9*s,y+9*s],[x-10*s,y-9*s],[x,y-23*s],[x+10*s,y-8*s],[x+8*s,y+9*s]],c);poly([[x,y-23*s],[x+10*s,y-8*s],[x+8*s,y+9*s],[x,y+5*s]],'#d2eff08a');line(x,y-20*s,x,y+5*s,'#d9f0e1',s);};
  const stone=(x,y,s=1,c='#798187')=>{poly([[x-21*s,y+7*s],[x-17*s,y-10*s],[x-4*s,y-17*s],[x+15*s,y-9*s],[x+23*s,y+7*s],[x+9*s,y+15*s],[x-10*s,y+13*s]],c);line(x-12*s,y-7*s,x+3*s,y-12*s,'#c7c3ad66',2);line(x+9*s,y-5*s,x+16*s,y+5*s,'#333d4a66',2);};
  const fish=(x,y,c='#abbcc1',s=1)=>{r(x-10*s,y-4*s,18*s,9*s,c);poly([[x+7*s,y],[x+16*s,y-8*s],[x+16*s,y+8*s]],c);r(x-8*s,y-2*s,2*s,2*s,'#273e52');};
  switch(type){
    case 'roots': case 'fern':
      for(let n=0;n<7;n++){const x=(n-3)*9;line(0,-32,x,-6,'#c1a17b',3);line(x,-6,x+(n%2?13:-13),18,'#a18365',2);line(x,-6,x-5,9,'#d2b18a');}if(type==='fern')for(let n=0;n<5;n++)line(-15+n*7,-25,-34+n*7,-39,'#85a17c',3);break;
    case 'worm':
      for(let n=0;n<22;n++){const x=n*3-31,y=Math.sin(n*.5+t)*8;box(x,y,6,7,n%2?'#ce9c8d':'#ba857b','#976e68');}r(31,0,2,2,'#41454b');break;
    case 'ants':
      box(-52,-37,104,74,'#715440','#9c7955');for(const [x,y] of [[-24,-16],[25,12],[-23,24],[22,-26]]){circle(x,y,12,'#3f3b36');}line(-24,-16,25,12,'#403b36',6);line(-23,24,22,-26,'#403b36',6);for(let n=0;n<4;n++){const x=-22+((t*5+n*13)%50),y=-17+(x+22)*.55;circle(x,y,2,'#ad9270');r(x-1,y-3,2,2,'#b5a17f');}break;
    case 'coin':circle(0,0,15,'#8d7959');circle(0,-1,12,'#c5b075');circle(0,-1,9,'#ae9764');r(-4,-8,2,13,'#eddda3');r(-6,-5,4,2,'#eddda3');star(12,-15);break;
    case 'bone':r(-22,-4,44,8,'#d7d1ad');for(const x of [-23,23]){box(x-5,-10,10,10,'#e4dfbb','#9c987e');box(x-5,0,10,10,'#e4dfbb','#9c987e');}break;
    case 'mole':room('#a08a6e');box(-48,-24,24,30,'#bda783','#74695a');box(8,-12,36,29,'#8c9e81','#65765f');mole(15,-22);book(17,-11);plant(-40,26);lamp(46,15);break;
    case 'cafe':room('#b19570','#94745a',140,96);box(-55,-35,110,13,'#5c786b','#465e57');r(-48,-31,27,2,'#d8c89e');r(-15,-31,35,2,'#d8c89e');r(30,-31,17,2,'#d8c89e');cabinet(-55,4,110);mole(-2,-13);mug(-41,-5);mug(31,-5);plant(51,-7);r(-43,34,11,6,'#5e685e');r(30,34,11,6,'#5e685e');break;
    case 'pipe':box(-48,-15,96,28,'#7a9795','#47595b');r(-45,-12,90,5,'#b2c3b4');for(const x of [-29,21]){box(x,-20,9,38,'#819d97','#4b6561');r(x+3,-16,2,30,'#b7c7b7');}r(-10,11,3,13,'#a1c9c4');circle(-8,27+Math.sin(t*2)*3,2,'#95c8c7');break;
    case 'sewer':room('#46595b','#42616a',144,86);box(-57,-19,34,42,'#233d49','#82908b');for(let n=0;n<5;n++)r(-54+n*6,-15,2,33,'#687d78');r(-63,23,126,8,'#619292');for(let n=0;n<7;n++)r(-59+n*18+Math.sin(t)*3,26,11,1,'#bdd4bb77');break;
    case 'parking':room('#667577','#687274',150,94);r(-64,-32,128,4,'#b7c3b3');r(-58,17,103,2,'#d3ccb1');for(let n=0;n<4;n++)r(-59+n*32,4,2,22,'#c6cbb4');box(-48,-4,40,14,'#a1b0a3','#485e62');box(-38,-13,21,11,'#6a858b','#49606a');circle(-40,11,4,'#283c49');circle(-17,11,4,'#283c49');circle(42,16,5,'#8eaaa4');circle(57,16,5,'#8eaaa4');line(43,15,51,4,'#c29f77',2);line(51,4,56,15,'#c29f77',2);break;
    case 'subway':{
      room('#3d515a','#596a6a',210,98);r(-99,25,198,2,'#acb7aa');r(-99,35,198,3,'#37474e');for(let n=0;n<18;n++)r(-96+n*12,30,3,9,'#77817b');ctx.save();ctx.beginPath();ctx.rect(-99,-43,198,79);ctx.clip();const trainX=(t*33)%390-260;for(let n=0;n<4;n++){const x=trainX+n*64;box(x,-22,61,45,'#bfcbbe','#526c71');r(x+2,8,57,5,'#729996');for(let k=0;k<3;k++)box(x+6+k*17,-15,12,17,'#6f959e','#536b73');r(x+25,-18,2,36,'#718780');circle(x+12,25,4,'#273c48');circle(x+49,25,4,'#273c48');}ctx.restore();break;}
    case 'cellar':room('#79694f','#8a7357');box(-47,-28,41,53,'#394347','#b0a17d');r(-27,-25,2,46,'#665b4f');r(-36,-4,4,4,'#bfa471');cabinet(8,-6,45);for(let n=0;n<4;n++){box(12+n*9,-22,7,14,'#a8ad8e','#647a6c');r(13+n*9,-24,5,3,'#c1b282');}r(13,25,31,6,'#c4a777');break;
    case 'radio':box(-32,-21,64,43,'#a28c69','#5c5754');box(-26,-15,28,26,'#80765e','#706951');for(let n=0;n<6;n++)r(-23,-11+n*4,22,1,'#b1a17a');box(9,-14,16,9,'#b6c4ac','#6c7f78');circle(15,10,5,'#d4c6a0');line(-21,-23,-11,-45,'#a6b7ac',2);if(Math.sin(t*2)>.2){r(40,-20,3,13,'#d8d5a9');r(43,-20,6,2,'#d8d5a9');}break;
    case 'lab':room('#658384','#7c9291',148,104);cabinet(-61,9,122);for(let n=0;n<3;n++){box(-55+n*29,-24,24,26,'#86bdb5','#486e76');r(-51+n*29,-20,16,12,'#b9d1aa');r(-48+n*29,-16,9,2,'#6b9c8d');}r(38,-22,16,17,'#a5be90');r(35,-18,22,8,'#a5be90');r(40,-18,3,6,'#3f5b5d');r(48,-18,3,6,'#3f5b5d');r(38,-3,17,19,'#c7d1b5');line(40,-23,38,-34,'#a5be90',2);star(37,-36);box(-5,22,31,12,'#d0c6ac','#6e7b72');break;
    case 'pottery':poly([[-16,-28],[16,-28],[12,-14],[25,0],[22,23],[-22,23],[-25,0],[-12,-14]],'#b58a61');r(-16,-30,32,5,'#d0ad7b');r(-18,2,36,3,'#785b4e');r(-19,11,38,3,'#886750');for(let n=0;n<6;n++)r(-15+n*6,-5,3,3,'#dfbc87');break;
    case 'dino-bones':
      for(let n=0;n<8;n++){circle(-40+n*10,Math.sin(n*.5)*7,4,'#d1c7a0');if(n>1&&n<7){line(-37+n*10,3,-35+n*10,22,'#c6bb94',3);line(-37+n*10,-2,-32+n*10,-18,'#c6bb94',3);}}box(-57,-15,23,16,'#d0c59f','#9d987a');r(-53,-11,5,4,'#655f52');r(-44,-11,4,4,'#655f52');line(18,7,30,31,'#c9bd94',4);line(30,31,45,31,'#c9bd94',3);break;
    case 'ammonite':stone(0,0,1.3,'#8e8b76');ctx.strokeStyle='#dacba0';ctx.lineWidth=4;ctx.beginPath();for(let n=0;n<100;n++){const a=n*.2,rad=n*.19;const x=Math.cos(a)*rad,y=Math.sin(a)*rad;n?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();break;
    case 'ruins':room('#8b7b60','#a4936c',150,95);for(const x of [-48,5,44]){r(x,-20,12,45,'#b3a481');r(x-3,-25,18,6,'#c8b998');r(x-3,24,18,5,'#807764');r(x+3,-17,2,37,'#ded0a344');}poly([[-57,-29],[0,-44],[62,-29]],'#b09d77');star(-16,-5,'#d8bf85');break;
    case 'mummy':room('#8f7757','#9e865d');box(-27,-35,54,74,'#aa8c59','#6a5a4d');poly([[-16,-27],[15,-27],[20,-7],[14,32],[-14,32],[-20,-7]],'#d9c9a0');for(let n=0;n<10;n++)line(-15,-19+n*5,15,-17+n*5,'#b8a780');r(-8,-16,6,2,'#6e6d60');r(5,-16,6,2,'#6e6d60');r(32,-3,13,11,'#d5cba5');r(35,1,7,1,'#8b8a73');break;
    case 'treasure':box(-36,-15,72,41,'#95744e','#574d49');box(-36,-28,72,23,'#b39a5d','#6e5d46');for(const x of [-25,18])r(x,-25,7,48,'#d4bd7c');box(-5,-9,10,15,'#d3c48b','#6b6650');r(-1,-5,3,5,'#5d624c');star(32,-33);star(-40,-7);break;
    case 'dinosaur':room('#658b74','#81976a',150,102);plant(-56,31);plant(58,31);r(-25,-9,54,28,'#91ad82');r(17,-25,14,34,'#91ad82');r(20,-32,28,17,'#9bb887');r(43,-26,4,4,'#3f5d56');r(-23,17,9,17,'#86a17a');r(13,17,9,17,'#86a17a');poly([[-22,7],[-51,-2],[-42,10],[-23,15]],'#8aa77b');for(let n=0;n<5;n++)poly([[-22+n*10,-8],[-18+n*10,-18],[-13+n*10,-8]],'#c5c789');break;
    case 'passage':room('#5a554b','#7f7159',138,95);box(-52,-26,32,58,'#292f34','#a18b65');r(-49,-23,26,52,'#344249');r(11,-6,34,23,'#bda77b');r(15,0,25,2,'#6e7765');r(15,6,19,2,'#6e7765');line(17,28,41,28,'#c7b17e',2);line(38,25,42,28,'#c7b17e',2);break;
    case 'groundwater':stone(0,3,1.5,'#4a6870');for(let n=0;n<6;n++)r(-20+n*7,-17,3,30+Math.sin(t*2+n)*8,'#8ac7c588');r(-30,30,63,7,'#81bcb5');r(-20,33,33,1,'#cce4c2');break;
    case 'cavern':room('#253f4d','#45646c',160,106);for(let n=0;n<8;n++){poly([[-74+n*20,-47],[-65+n*20,-13-(n%3)*6],[-57+n*20,-47]],'#4f6d76');poly([[-75+n*20,45],[-69+n*20,21-(n%3)*7],[-59+n*20,45]],'#3b5763');}circle(-17,5,2,'#b5d4c0');break;
    case 'stalactite':for(let n=0;n<5;n++){const x=-37+n*18;poly([[x-9,-40],[x+9,-40],[x,-4+(n%3)*14]],'#92b7b2');poly([[x-8,40],[x+7,40],[x+1,19-(n%2)*14]],'#658e91');}circle(0,12+((t*12)%23),2,'#a7d7d1');break;
    case 'quartz': case 'return-quartz':gem(-23,16,type==='quartz'?'#8dc9d1':'#baadd6',.9);gem(1,9,type==='quartz'?'#add9dc':'#9a9ed0',1.3);gem(27,23,'#86bfc9',.8);star(-15,-25);star(28,-6);break;
    case 'lake':room('#2c4c58','#4e8a91',150,100);r(-67,3,134,36,'#5c9c9f');for(let n=0;n<7;n++)r(-63+n*19+Math.sin(t+n)*3,9+(n%3)*9,12,1,'#b4d7c38a');gem(-46,-2,'#99cbd2',.6);gem(43,-3,'#8ac1ce',.8);for(let n=0;n<6;n++)r(-48+n*18,34,2,3,'#abc7bc66');break;
    case 'mushroom':case 'return-mushroom':
      for(const [x,y,s] of [[-27,17,.8],[0,4,1.3],[30,21,.65]]){r(x-3*s,y-18*s,6*s,26*s,type==='mushroom'?'#a5c4b5':'#b4afc6');r(x-17*s,y-22*s,34*s,11*s,type==='mushroom'?'#7ebfc0':'#a18ac2');r(x-12*s,y-29*s,24*s,8*s,type==='mushroom'?'#a8d9ce':'#c3addd');for(let n=0;n<4;n++)r(x-10*s+n*7*s,y-23*s,3*s,3*s,'#dae7bf');}break;
    case 'axolotl':r(-24,-4,46,19,'#d3b0b7');r(-32,-12,27,24,'#e2c3c4');r(-26,-4,3,3,'#655d6c');r(-13,-4,3,3,'#655d6c');r(-22,4,6,1,'#b08594');for(const x of [-36,-4])for(let n=0;n<3;n++)line(x,-8+n*7,x+(x<0?-9:9),-13+n*10,'#bb869b',3);r(-14,15,7,8,'#bd9ca8');r(14,15,7,8,'#bd9ca8');poly([[20,1],[48,-8],[40,5],[19,13]],'#c4a9b3');break;
    case 'cat':room('#4b4d59','#6d6265',174,105);r(-62,-2,112,34,'#b2a195');r(-52,-17,76,22,'#c5b0a0');poly([[-60,-13],[-49,-38],[-36,-17]],'#b7a294');poly([[-16,-17],[-3,-38],[5,-12]],'#b7a294');r(-44,-7,10,2,'#69606b');r(-20,-7,10,2,'#69606b');r(-29,3,5,3,'#b78d8e');r(-54,30,27,5,'#a08f89');r(16,28,28,6,'#a08f89');line(46,15,72,12+Math.sin(t)*2,'#b2a195',9);if(Math.sin(t*.8)>.1){r(53,-31,3,3,'#c4c0b2');r(58,-37,6,2,'#c4c0b2');r(65,-43,8,2,'#c4c0b2');}break;
    case 'kingdom':room('#5a696b','#687b71',158,111);for(const x of [-55,-29,28,53]){box(x-9,-8,18,43,'#a2aca0','#5d7671');for(let n=0;n<3;n++)r(x-8+n*6,-14,4,9,'#a2aca0');r(x-3,4,5,9,'#485e63');}box(-19,2,38,34,'#b3b9a2','#6c7c6e');person(-7,-7,'#a896a0');r(-5,-13,9,6,'#d2bd7a');r(-6,-17,3,6,'#d2bd7a');r(1,-18,3,6,'#d2bd7a');r(7,-17,3,6,'#d2bd7a');star(0,-33);break;
    case 'granite':stone(0,0,1.6,'#8c8a89');for(let n=0;n<42;n++){const x=((n*37)%57)-28,y=((n*19)%36)-17;r(x,y,3,2,['#c2b8a1','#626e78','#a9959b'][n%3]);}break;
    case 'olivine':stone(0,10,1.3,'#5e7165');gem(-13,1,'#9daa7a',.85);gem(14,7,'#b8bb86',.6);star(12,-23);break;
    case 'diamond':stone(0,8,1.6,'#605b68');poly([[-19,-11],[-11,-22],[11,-22],[20,-11],[0,14]],'#a9d7de');poly([[-19,-11],[0,-10],[0,14]],'#d5e9dc');line(-11,-22,0,14,'#73b1c1');line(11,-22,0,14,'#73b1c1');star(24,-22);break;
    case 'hot-rock':stone(0,0,1.7,'#8e5e52');line(-20,-12,-4,3,'#dc9b5e',3);line(-4,3,8,-5,'#d78353',3);line(-4,3,1,21,'#efb774',3);break;
    case 'magma':room('#5a3b42','#a7593f',157,99);poly([[-71,10],[-41,2],[-11,11],[21,2],[72,10],[72,38],[-71,38]],'#d98b45');for(let n=0;n<9;n++)r(-64+n*16+Math.sin(t+n)*3,16+(n%3)*6,13,2,'#f6c970');stone(-38,-9,.6,'#754845');stone(47,-15,.5,'#714546');break;
    case 'gacha':box(-27,-40,54,81,'#9e7176','#4b4b59');box(-23,-35,46,41,'#6f9ba4','#4b6470');for(let n=0;n<9;n++){circle(-15+(n%3)*15,-25+Math.floor(n/3)*12,6,['#d7bd83','#8eafb2','#bda0bc'][n%3]);}circle(0,19,10,'#c4b497');r(-2,11,4,15,'#5c6770');box(-15,31,30,8,'#34434c','#787681');star(30,-39);break;
    case 'metal':case 'nickel':case 'return-gem':
      if(type==='return-gem'){gem(-14,12,'#b99cc4',1);gem(17,17,'#8ca6bf',.8);star(18,-21);break;}
      for(let n=0;n<5;n++){const x=-35+n*18,y=Math.sin(t+n)*5;circle(x,y,11,'#e7b459');circle(x-3,y-3,5,'#ffe0a0');}r(-41,15,86,3,'#c88845');break;
    case 'old-flag':line(-15,35,-15,-39,'#d2bf91',3);poly([[-13,-36],[29,-31],[22,-11],[-13,-16]],'#9ba69c');r(-6,-29,16,2,'#d9cfa9');r(-6,-24,21,2,'#d9cfa9');line(1,13,27,31,'#9c866a',3);box(19,24,14,14,'#a4aca4','#6c776e');break;
    case 'heart':circle(0,0,45,'#c0853d');circle(0,0,36,'#e9bc63');circle(0,0,25,'#f7dd94');for(let n=0;n<8;n++){const a=n*Math.PI/4+t*.12;star(Math.cos(a)*50,Math.sin(a)*45,'#ffebae');}box(-17,-7,34,15,'#b78b4d','#976637');r(-10,-2,20,3,'#f5d99a');break;
    case 'core-crystal':for(let n=0;n<5;n++){ctx.save();ctx.rotate(n*Math.PI*2/5+t*.05);gem(0,13,'#f0c579',1);ctx.restore();}star(0,-2,'#fff2bd');break;
    case 'meteorite':stone(0,1,1.45,'#797b87');for(const [x,y] of [[-8,-4],[9,4],[-14,9]]){circle(x,y,4,'#525d70');r(x-2,y-2,2,2,'#a0a7b3');}star(-31,-14,'#c4bfdf');break;
    case 'opal':stone(0,6,1.4,'#857b8d');gem(0,0,'#b5c8cc',1.1);for(let n=0;n<7;n++)r(-7+(n*7)%15,-13+n*4,8,3,['#b2cebb','#d7b6cf','#c4c78c','#96b8cf'][n%4]);break;
    case 'trilobite':stone(0,0,1.5,'#8b7b77');poly([[-10,-24],[9,-24],[17,-10],[15,17],[0,26],[-15,17],[-17,-10]],'#beb39a');for(let n=0;n<9;n++)line(-13,-13+n*4,13,-13+n*4,'#7e7c70');line(0,-21,0,20,'#d6c5a1',3);break;
    case 'shell':stone(0,4,1.4,'#7c8a85');poly([[-27,5],[-20,-17],[-4,-28],[16,-24],[28,-6],[15,17],[-8,20]],'#c4b6a0');for(let n=0;n<7;n++)line(-4,18,-23+n*8,-13-(n>3?4:0),'#918a82');break;
    case 'postcard':box(-33,-22,66,45,'#ded2ad','#8e8c79');box(-28,-17,28,32,'#8aa5a3','#b6b697');r(-23,0,18,10,'#748d78');circle(-9,-10,4,'#dfcba0');r(8,-12,16,2,'#8f9682');r(8,-4,18,2,'#8f9682');r(8,4,12,2,'#8f9682');break;
    case 'sea-vent':poly([[-34,27],[-28,-3],[-15,-7],[-13,29]],'#4b727c');poly([[4,30],[8,-26],[24,-31],[32,31]],'#5b8187');for(let n=0;n<12;n++){const y=26-((t*8+n*11)%84);circle(18+Math.sin(t+n)*6,y,3,'#8fb1b66b');}r(-40,29,80,4,'#6f8d86');break;
    case 'angler':fish(0,3,'#789ba6',1.8);line(-8,-5,-6,-32,'#8caeb5',2);line(-6,-32,-26,-38,'#8caeb5',2);circle(-28,-36,5,'#e4db9e');circle(-28,-36,10,'#d8d99322');r(-17,0,7,3,'#d2ddc7');break;
    case 'jelly':for(let n=0;n<3;n++){const x=-34+n*34,y=Math.sin(t+n)*5+(n%2)*15;circle(x,y,13,'#a5bbcf99');r(x-13,y,26,8,'#b7c8d288');for(let k=0;k<4;k++)line(x-9+k*6,y+6,x-8+k*6+Math.sin(t*2+k)*3,y+30,'#c7cbd4aa');}break;
    case 'whale':r(-45,-14,83,32,'#739ba8');r(-39,-21,65,13,'#7fa7b0');r(-35,16,61,6,'#b4c6c4');poly([[31,-7],[58,-25],[49,0],[61,17],[32,10]],'#7096a6');r(-35,-9,4,4,'#2f5163');line(-38,9,-20,12,'#c8d3c3');poly([[-10,9],[7,33],[12,10]],'#668b9d');break;
    case 'fish':for(let n=0;n<5;n++)fish(-37+n*19,Math.sin(t+n)*9,['#c8c5a2','#9bc4c5','#bdd2bd'][n%3],.7);break;
    case 'tile':box(-28,-28,56,56,'#d3cfaa','#8b9e90');box(-23,-23,46,46,'#8bafb8','#628a96');poly([[0,-20],[20,0],[0,20],[-20,0]],'#ddc78a');flower(0,0,'#81a4a8');break;
    case 'well':room('#9d997a','#8a886d',126,105);box(-34,-33,68,66,'#5e6c70','#bab89a');circle(0,-1,26,'#b6d6cb');circle(10,-12,6,'#f1d594');r(-31,21,62,11,'#858b7b');for(let n=0;n<5;n++)r(-28+n*13,23,1,8,'#bdbd9d');break;
    case 'kiwi':r(-20,-11,35,26,'#a2987d');circle(11,-15,12,'#b3a489');r(17,-18,3,3,'#474e50');line(21,-12,51,-6,'#cbb48f',3);r(-14,15,3,10,'#776f61');r(4,15,3,10,'#776f61');break;
    case 'bell':poly([[-12,-21],[12,-21],[18,12],[-18,12]],'#d4bd80');r(-21,12,42,5,'#baa068');circle(0,18,5,'#827959');box(-6,-29,12,10,'#b5a477','#7e785d');line(-8,-19,-12,8,'#e6d49b',2);break;
    default:stone(0,0,1.3);
  }
  ctx.restore();
}

class DigWorld {
  constructor(canvas,route){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.route=route;this.position=0;this.rotation=0;this.time=0;this.moving=0;this.cache=new Map();this.particles=[];this.resize();}
  resize(){this.width=320;this.height=Math.max(320,Math.round(this.canvas.clientHeight/Math.max(1,this.canvas.clientWidth)*320));this.canvas.width=320;this.canvas.height=this.height;this.ctx.imageSmoothingEnabled=false;this.anchor=this.height*.48;}
  setRoute(route){this.route=route;this.cache.clear();}
  project(x,y){const dx=x-160,dy=y-this.position,c=Math.cos(this.rotation),s=Math.sin(this.rotation);return {x:160+dx*c-dy*s,y:this.anchor+dx*s+dy*c};}
  chunk(index){
    const key=this.route.id+':'+index;if(this.cache.has(key))return this.cache.get(key);
    const canvas=document.createElement('canvas');canvas.width=320;canvas.height=320;const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;const rnd=digRandom(index+1729);
    for(let row=0;row<320;row+=8){const info=digTerrain(index*320+row,this.route);c.fillStyle=info.colors[0];c.fillRect(0,row,320,8);if(info.id==='sky')continue;
      for(let n=0;n<24;n++){c.fillStyle=info.colors[n%2+1];const x=Math.floor(rnd()*320),y=row+Math.floor(rnd()*8);c.globalAlpha=.15+rnd()*.4;c.fillRect(x,y,1+Math.floor(rnd()*4),1+Math.floor(rnd()*2));}c.globalAlpha=1;
      if(row%32===0){c.strokeStyle=info.colors[2]+'66';c.beginPath();for(let x=0;x<=320;x+=8){const y=row+Math.sin(x*.026+index*.7)*4;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
    }
    const terrain=digTerrain(index*320+160,this.route);
    if(!['sky','ocean','deep-ocean'].includes(terrain.id)){
      for(let n=0;n<9;n++){const x=Math.round(rnd()*320),y=Math.round(rnd()*320),w=6+rnd()*14;c.fillStyle=terrain.colors[2];c.beginPath();c.moveTo(x-w,y);c.lineTo(x-w*.7,y-6);c.lineTo(x+w*.5,y-7);c.lineTo(x+w,y+2);c.lineTo(x+2,y+8);c.closePath();c.fill();c.fillStyle=terrain.colors[1]+'88';c.fillRect(x-w*.4,y-4,w,2);}
      if(terrain.id==='soil')for(let n=0;n<4;n++){c.strokeStyle='#c1a17488';c.lineWidth=2;c.beginPath();let x=rnd()*320,y=rnd()*320;c.moveTo(x,y);for(let k=0;k<5;k++){x+=rnd()*24-12;y+=12;c.lineTo(x,y);}c.stroke();}
      if(['cavern','return-cave'].includes(terrain.id)){
        c.fillStyle=terrain.id==='cavern'?'#193441':'#1d3e43';c.beginPath();c.moveTo(62,0);for(let y=0;y<=320;y+=16)c.lineTo(47+Math.sin((index*320+y)*.015)*18,y);c.lineTo(320,320);for(let y=320;y>=0;y-=16)c.lineTo(270+Math.sin((index*320+y)*.017+2)*17,y);c.closePath();c.fill();
        for(let n=0;n<4;n++){const x=n<2?n*29:270+(n-2)*28;c.fillStyle=n%2?terrain.colors[1]:terrain.colors[2];c.beginPath();c.moveTo(x,0);c.lineTo(x+12,30+rnd()*65);c.lineTo(x+27,0);c.fill();c.beginPath();c.moveTo(x,320);c.lineTo(x+10,267-rnd()*18);c.lineTo(x+28,320);c.fill();}
        for(let n=0;n<8;n++){c.fillStyle='#8cb9b51d';c.fillRect(55+rnd()*210,rnd()*320,2,2);}
      }
    }
    if(['ocean','deep-ocean'].includes(terrain.id)){
      for(let n=0;n<4;n++){const x=n<2?n*24:280+(n-2)*21,y=30+rnd()*240;c.strokeStyle=n%2?'#597c8177':'#9a829055';c.lineWidth=3;c.beginPath();c.moveTo(x,y+35);c.lineTo(x+3,y-12);c.moveTo(x+3,y+16);c.lineTo(x-12,y+2);c.moveTo(x+3,y+4);c.lineTo(x+13,y-10);c.stroke();}
    }
    this.cache.set(key,canvas);if(this.cache.size>22)this.cache.delete(this.cache.keys().next().value);return canvas;
  }
  render(position,t,moving=0){
    this.position=Math.max(0,Math.min(WORLD_END,position));this.time=t;this.moving+=(moving-this.moving)*.15;
    const q=Math.max(0,Math.min(1,(position-12300)/1400));this.rotation=(q*q*(3-2*q))*Math.PI;
    const c=this.ctx,h=this.height;c.clearRect(0,0,320,h);c.fillStyle='#243b49';c.fillRect(0,0,320,h);
    c.save();c.translate(160,this.anchor);c.rotate(this.rotation);c.translate(-160,-this.position);
    const lower=Math.floor((position-h-400)/320),upper=Math.ceil((position+h+400)/320);
    for(let row=lower;row<=upper;row++)for(let col=-3;col<4;col++)c.drawImage(this.chunk(row),col*320,row*320);
    this.drawEnvironment(c,position,t);
    if(position<h+200)this.drawPark(c,t);
    if(position>WORLD_END-h-900)this.drawArrival(c,t);
    for(const item of DIG_FINDS){if(item.routeType&&item.routeType!==this.route.type||Math.abs(item.y-position)>h+180)continue;c.save();c.translate(item.x,item.y);if(item.y>WORLD_CENTER)c.rotate(Math.PI);digDrawSprite(c,item,t);c.restore();}
    c.restore();
    this.drawExplorer(c,t);
    if(this.route.type==='ocean'&&position>WORLD_END-3){c.fillStyle='#62b5bc';c.fillRect(148,this.anchor+23,25,8);c.strokeStyle='#d1e7cd';c.lineWidth=1;c.beginPath();c.ellipse(160,this.anchor+23,17+Math.sin(t)*2,3,0,0,Math.PI*2);c.stroke();}
    this.drawDust(c,t);
    const stage=digStageAt(position);
    if(['mantle','core'].includes(stage.id)||position>14700&&position<17000){c.save();c.globalAlpha=.04+Math.sin(t*1.4)*.015;c.fillStyle=stage.id==='core'?'#ffe392':'#df8e71';c.fillRect(0,0,320,h);c.restore();}
  }
  drawEnvironment(c,y,t){
    const stage=digStageAt(y),h=this.height;const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    if(y>10&&y<WORLD_END-300){
      c.save();c.fillStyle='#17293630';c.beginPath();c.moveTo(139,y-h-300);for(let a=y-h-300;a<y+h+300;a+=20)c.lineTo(139+Math.sin(a*.008)*3,a);for(let a=y+h+300;a>y-h-300;a-=20)c.lineTo(182+Math.sin(a*.008)*3,a);c.closePath();c.fill();c.restore();
    }
    if(stage.id==='city'){
      for(let n=Math.floor((y-h)/360);n<Math.ceil((y+h)/360);n++){const wy=n*360+90;if(wy<1800||wy>3900)continue;r(10,wy,8,116,'#71827b');r(304,wy,8,116,'#546f75');for(let x=0;x<320;x+=36){r(x,wy+123,28,3,'#8f9383');r(x+3,wy+126,22,2,'#3c4b52');}}
      if(Math.abs(y-2770)<h){r(0,2704,320,124,'#273e49');r(0,2704,320,6,'#84918a');r(0,2820,320,5,'#9c9e8c');for(let x=0;x<320;x+=29){r(x,2710,20,1,'#68808044');r(x+11,2730,17,1,'#68808044');r(x,2806,17,1,'#68808044');}r(0,2814,320,2,'#5f777b');}
    }
    if(stage.id==='cavern'||y>17400&&y<22000){
      for(let n=0;n<19;n++){const x=(n*71)%320,wy=Math.floor((y-h)/400)*400+((n*193)%Math.ceil(h*2+600));if(wy<6100||wy>8600&&wy<17400)continue;const drop=wy+((t*23+n*27)%160);r(x,drop,1,4,'#9bc4c288');if(Math.sin(t+n)>.94){r(x-3,drop+7,7,1,'#c1d6c35a');}}
    }
    if(stage.id==='mantle'||y>14700&&y<17400){
      for(let n=0;n<5;n++){const x=35+n*63+Math.sin(t*.7+n)*2;const base=Math.floor(y/240)*240+(n%2)*170;c.save();c.strokeStyle='#ce7a5660';c.lineWidth=2;c.beginPath();c.moveTo(x,base-200);for(let a=0;a<18;a++)c.lineTo(x+Math.sin(a*.8+n)*9,base-200+a*25);c.stroke();c.restore();}
      if(stage.id==='mantle')for(const side of [25,291]){c.save();for(const [width,color] of [[13,'#8f483a'],[7,'#ce7744'],[2,'#efbf6d']]){c.strokeStyle=color;c.lineWidth=width;c.beginPath();for(let wy=y-h-100;wy<y+h+100;wy+=6){const wx=side+Math.sin(wy*.01)*16+Math.sin(wy*.025+t*.2)*3;wy===y-h-100?c.moveTo(wx,wy):c.lineTo(wx,wy);}c.stroke();}c.restore();}
      for(let n=0;n<10;n++){const x=(n*43)%320,wy=y-100+((t*16+n*47)%320);r(x+Math.sin(t+n)*3,wy,2,3,'#f1bd7644');}
    }
    if(stage.id==='core'){
      for(let n=0;n<16;n++){c.strokeStyle=n%2?'#edb95b44':'#9b592f55';c.lineWidth=15+n%3*3;c.beginPath();c.ellipse(160,13000,75+n*51,58+n*130,.13*Math.sin(t*.1),0,Math.PI*2);c.stroke();}
      for(let n=0;n<10;n++){const a=t*.15+n*1.7,wx=160+Math.sin(a)*110,wy=13000+Math.cos(a*.8)*1350;c.save();c.strokeStyle=['#f7cf7855','#f4aa5c77','#a6663a99'][n%3];c.lineWidth=9+n%3*5;c.beginPath();for(let k=0;k<25;k++){const x=wx+Math.sin(k*.3+a)*45,yy=wy-200+k*18;k?c.lineTo(x,yy):c.moveTo(x,yy);}c.stroke();c.restore();}
      const glow=c.createRadialGradient(160,13000,20,160,13000,800);glow.addColorStop(0,'#fff0acaa');glow.addColorStop(.5,'#e7a34244');glow.addColorStop(1,'#e7a34200');c.fillStyle=glow;c.fillRect(-640,12200,1600,1600);
    }
    if(this.route.type==='ocean'&&y>22000){
      for(let n=0;n<8;n++){const x=(n*43+t*1.4)%330,yy=y+((n*127+t*12)%800)-400;c.strokeStyle='#b4d8d33b';c.lineWidth=1;c.beginPath();c.arc(x,yy,1+n%3,0,Math.PI*2);c.stroke();}
      if(y>24400){c.save();c.globalAlpha=.04;for(let n=0;n<5;n++){c.fillStyle='#d1ecd3';c.beginPath();c.moveTo(n*75-50,WORLD_END);c.lineTo(n*75-90,24400);c.lineTo(n*75-30,24400);c.closePath();c.fill();}c.restore();}
    }
  }
  tree(c,x,y,size=1,color='#527e66'){
    c.save();c.translate(x,y);c.scale(size,size);c.fillStyle='#78664e';c.fillRect(-4,-37,8,40);for(let n=0;n<4;n++){c.fillStyle=n%2?color:'#6f946d';c.beginPath();c.moveTo(-28+n*4,-21-n*14);c.lineTo(0,-55-n*11);c.lineTo(28-n*4,-21-n*14);c.closePath();c.fill();}c.restore();
  }
  drawPark(c,t){
    const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    const sky=c.createLinearGradient(0,-650,0,20);sky.addColorStop(0,'#6eaabd');sky.addColorStop(1,'#bdd9c5');c.fillStyle=sky;c.fillRect(-900,-1000,2120,1020);
    for(let n=0;n<7;n++){const x=(n*84+t*1.4)%600-140,yy=-280-(n%3)*91;r(x,yy,45,9,'#e2e7ce');r(x+9,yy-7,26,8,'#e2e7ce');}
    for(let n=0;n<9;n++){const x=n*47-31;r(x,-65-(n%3)*12,37,67+(n%3)*12,'#8caeaa');r(x+6,-47-(n%3)*12,5,8,'#c0d1b6');r(x+19,-47-(n%3)*12,5,8,'#c0d1b6');}
    r(-900,-6,2120,29,'#7fa36b');r(-900,16,2120,10,'#56794d');r(-900,25,2120,6,'#b69c6b');
    for(let n=0;n<74;n++){const x=(n*43)%350-15;r(x,-5-(n%3)*3,2,6,'#557f52');if(n%9===0)r(x,-8,3,3,n%2?'#e3c7a1':'#d1cb87');}
    this.tree(c,274,-4,1.1);this.tree(c,30,-14,.65,'#5e8b6a');
    r(48,-29,64,6,'#b39772');r(48,-21,64,4,'#b39772');r(48,-10,64,5,'#886e57');r(55,-5,4,12,'#4d675b');r(103,-5,4,12,'#4d675b');r(213,-31,3,38,'#816e55');r(192,-45,46,19,'#d6ca9b');c.fillStyle='#627760';c.font='9px Dig,sans-serif';c.fillText(this.route.origin==='서울'?'공원':this.route.origin==='오클랜드'?'PARK':'PARQUE',198,-32);
    r(125,-3,72,4,'#424d42');r(132,1,58,15,'#65543e');
  }
  drawArrival(c,t){
    const end=WORLD_END;const sky=c.createLinearGradient(0,end,0,end+900);sky.addColorStop(0,this.route.type==='ocean'?'#a5d2cf':'#c4d9bc');sky.addColorStop(1,'#79b4c6');c.fillStyle=sky;c.fillRect(-1000,end,2320,1500);
    c.fillStyle='#f0ddaa';c.beginPath();c.arc(72,end+220,20,0,Math.PI*2);c.fill();
    for(let n=0;n<7;n++){const x=(n*75+t*1.2)%650-140,yy=end+145+(n%3)*92;c.fillStyle='#e6e7c9';c.fillRect(x,yy,45,7);c.fillRect(x+8,yy+6,29,5);}
    if(this.route.type==='ocean'){
      const ocean=c.createLinearGradient(0,end-1600,0,end);ocean.addColorStop(0,'#226781');ocean.addColorStop(1,'#62b5bc');c.fillStyle=ocean;c.fillRect(-900,end-1600,2120,1600);
      for(let n=0;n<26;n++){const yy=end-4-n*24,x=((n*83+t*(n%2?4:-4))%580)-140;c.fillStyle=n%3?'#bbded18a':'#e3ecce';c.fillRect(x,yy,24+n%4*12,1+n%3);}
      c.fillStyle='#d5e5ca';c.fillRect(-900,end-1,2120,3);
      for(let n=0;n<3;n++){const x=40+n*97,yy=end+83+Math.sin(t*.6+n)*8;c.strokeStyle='#6d969b';c.beginPath();c.moveTo(x-7,yy);c.lineTo(x,yy+3);c.lineTo(x+7,yy);c.stroke();}
    }else{
      c.fillStyle=this.route.type==='spain'?'#9eaf78':'#85ad78';c.beginPath();c.moveTo(-900,end);for(let x=-900;x<=1220;x+=20)c.lineTo(x,end+24+Math.sin(x*.014)*13);c.lineTo(1220,end);c.fill();
      c.fillStyle=this.route.type==='spain'?'#a58d61':'#7b9962';c.fillRect(-900,end-500,2120,500);c.fillStyle=this.route.type==='spain'?'#9cb16f':'#96b875';c.fillRect(-900,end-6,2120,13);
      c.save();c.translate(0,end);c.rotate(Math.PI);
      if(this.route.type==='spain'){
        this.tree(c,-54,-4,.6,'#83956b');this.tree(c,-282,-4,.55,'#85956a');c.fillStyle='#e4d9b3';c.fillRect(-107,-57,43,55);c.fillStyle='#ae8466';c.beginPath();c.moveTo(-113,-55);c.lineTo(-84,-75);c.lineTo(-59,-55);c.fill();c.fillStyle='#7d9c9c';c.fillRect(-96,-45,9,14);c.fillRect(-80,-45,9,14);c.fillStyle='#8d8062';c.fillRect(-91,-22,12,20);
      }else{
        for(let n=0;n<3;n++){const x=-50-n*92;c.fillStyle='#e6dfc4';c.fillRect(x,-14,26,13);c.fillRect(x-3,-11,32,7);c.fillStyle='#747d6c';c.fillRect(x+24,-11,8,9);c.fillRect(x+4,-1,3,7);c.fillRect(x+19,-1,3,7);}
        this.tree(c,-283,-2,.6,'#5d8b6c');
      }
      c.restore();
    }
  }
  drawExplorer(c,t){
    const y=this.anchor+(this.position>25300?Math.sin(t*1.6)*2:0),x=160;
    c.save();c.translate(x,y);
    let rotation=this.rotation;if(this.position>13700){const p=Math.min(1,(this.position-13700)/1200);rotation=Math.PI+(p*p*(3-2*p))*Math.PI;}
    c.rotate(rotation);
    const step=this.moving>.2?Math.sin(t*9)*2:0,swim=this.route.type==='ocean'&&this.position>21900;
    if(this.position>80&&this.position<24400){const light=c.createRadialGradient(0,-12,4,0,-12,97);light.addColorStop(0,'#f6df9d15');light.addColorStop(1,'#f6df9d00');c.fillStyle=light;c.fillRect(-98,-110,196,196);}
    const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
    r(-8,-29,17,4,'#384b52');r(-11,-25,23,13,'#dfba91');r(-8,-24,17,13,'#e8c4a0');r(-10,-24,4,7,'#5b514c');r(-4,-20,2,3,'#3e4b4e');r(5,-20,2,3,'#3e4b4e');r(0,-13,3,1,'#b98773');
    r(-12,-30,25,7,'#dcc687');r(-8,-36,17,7,'#ead799');r(-13,-24,27,3,'#ad9865');r(6,-32,6,6,'#e9e5bf');r(8,-31,3,3,'#f9f0cf');
    r(-9,-9,19,23,'#76aeb0');r(-7,-8,15,3,'#a9d3c4');r(-8,12,7,13+Math.round(step),'#435f70');r(2,12,7,13-Math.round(step),'#435f70');r(-10,24+Math.round(step),10,4,'#394c5a');r(2,24-Math.round(step),10,4,'#394c5a');
    r(-13,-5,5,17,'#6c989c');r(-13,10,5,5,'#ddb58d');r(10,-5,5,14,'#6c989c');r(11,8,5,5,'#ddb58d');r(-13,-4,5,13,'#c29e70');r(-15,-2,3,11,'#9c805e');
    if(swim){r(-11,-6,23,14,'#cfad72');r(-8,-5,2,12,'#f1d59a');r(6,-5,2,12,'#f1d59a');c.strokeStyle='#c8e1d095';c.lineWidth=1;c.beginPath();c.arc(0,-22,20,0,Math.PI*2);c.stroke();}
    else{c.save();c.translate(16,9);c.rotate(-.4+this.moving*Math.sin(t*8)*.35);r(-1,-3,3,29,'#bd9c72');r(-8,23,16,12,'#91a9a6');r(-5,35,10,4,'#b9c6b2');r(-7,-8,14,3,'#937d62');r(-7,-5,3,5,'#937d62');r(4,-5,3,5,'#937d62');c.restore();}
    c.restore();
  }
  drawDust(c,t){
    if(this.moving<.1||this.position<20||this.position>24400)return;
    c.save();for(let n=0;n<13;n++){const phase=(t*1.5+n*.13)%1,a=n*2.4,x=160+Math.cos(a)*phase*33,y=this.anchor+25+phase*16-Math.sin(phase*Math.PI)*20;c.fillStyle=['#b8a482','#9f8c75','#d0b68a66'][n%3];c.fillRect(Math.round(x),Math.round(y),2+n%2,2+n%2);}c.restore();
  }
}
