const travelerStyle = { coat:"#f0838b", shade:"#c75e78", accent:"#ffdcad", hair:"#4b374e", skin:"#ffceb3", bag:"#92caad", hat:"straw", pants:"#49697a" };
const streetStyles = [
  {coat:"#74a693",shade:"#527b79",accent:"#f4d9a3",hair:"#603d48",skin:"#db9f84",bag:"#edd0a1",hat:"bob",pants:"#455b70"},
  {coat:"#cc9d64",shade:"#a87353",accent:"#f8dbb5",hair:"#48384a",skin:"#f4c5a4",bag:"#8d748f",hat:"beanie",pants:"#535174",glasses:true},
  {coat:"#948db8",shade:"#686890",accent:"#f9d8b8",hair:"#392c48",skin:"#ffd2b0",bag:"#cf879e",hat:"long",pants:"#59577d"},
  {coat:"#b85d6c",shade:"#923c58",accent:"#f4bc91",hair:"#69484b",skin:"#eeb495",bag:"#75ad9d",hat:"cap",pants:"#3e536c"},
  {coat:"#6b8eac",shade:"#4d6582",accent:"#ffd695",hair:"#34354e",skin:"#cf9277",bag:"#dad5ae",hat:"cap",pants:"#455777"},
  {coat:"#d49a90",shade:"#a96572",accent:"#ebd6bb",hair:"#754851",skin:"#ffcfb3",bag:"#9eb49c",hat:"long",pants:"#666483"}
];
const dotonboriPeople = [
  {id:"mio",jp:"澪",ko:"미오",role:"카메라를 든 산책객",x:19.2,foot:.834,style:streetStyles[1],pose:"photo",
   words:"강물에 비친 파란 간판까지 담으면 도톤보리다운 사진이 돼요. 글리코상 앞까지 걸어 볼래요?",action:"글리코상으로 걷기",destination:"glico"},
  {id:"haru",jp:"春",ko:"하루",role:"저녁 장사를 마친 동네 사람",x:51.6,foot:.84,style:streetStyles[0],pose:"wave",
   words:"이 시간엔 라멘집에서 나오는 따뜻한 김이 골목까지 퍼져요. 한 그릇 먹고 천천히 걸어요.",action:"라멘집 쪽으로 걷기",destination:"ramen"},
  {id:"ren",jp:"蓮",ko:"렌",role:"리버크루즈 안내원",x:86.1,foot:.831,style:streetStyles[4],pose:"wave",
   words:"노란 관람차 옆 다자에몬바시 선착장에서 출발해요. 낮은 다리 뒤로 네온이 한꺼번에 펼쳐지는 순간이 좋아요.",action:"선착장으로 걷기",destination:"pier"}
];

function paintDotonboriPerson(canvas, look, {face="down", phase=0, moving=false, pose="", blink=false}={}) {
  const ctx=canvas.getContext("2d");
  const back=face==="up", side=face==="left"||face==="right";
  const outline="#36283f";
  const skin=look.skin;
  const kick=moving?Math.sin(phase)*(side?8:5):0;
  ctx.setTransform(canvas.width/112,0,0,canvas.height/130,0,0);
  ctx.clearRect(0,0,112,130);
  ctx.lineCap="round";
  ctx.lineJoin="round";

  function shape(color, border, trace, weight=2.15) {
    ctx.beginPath();
    trace();
    if(color){ctx.fillStyle=color;ctx.fill();}
    if(border){ctx.lineWidth=weight;ctx.strokeStyle=border;ctx.stroke();}
  }
  const oval=(x,y,a,b,color,border)=>shape(color,border,()=>ctx.ellipse(x,y,a,b,0,0,Math.PI*2));
  const line=(points,color,weight)=>shape(null,color,()=>{
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point=>ctx.lineTo(...point));
  },weight);
  oval(56,115,31,7,"#31264257");
  ctx.save();
  if(face==="left"){ctx.translate(112,0);ctx.scale(-1,1);}
  ctx.translate(0,moving?-Math.abs(Math.sin(phase))*2.4:0);
  [[47,87],[63,87]].forEach(([x,y],i)=>{
    const d=kick*(i?1:-1), lift=moving ? Math.max(0,Math.sin(phase+(i?Math.PI:0)))*3 : 0;
    line([[x,y],[x+d*.45,100-lift],[x+d,108-lift]],outline,11.4);
    line([[x,y],[x+d*.45,101-lift],[x+d,106-lift]],look.pants,7.7);
    oval(x+d+(side?3:0),109-lift,side?8.8:7.1,4.6,"#fff1c8",outline);
    line([[x+d-3,110-lift],[x+d+3,110-lift]],"#cfab86",1.5);
  });
  const hand=k=>k*(side?.64:.34);
  line([[38,66],[30+hand(kick),80],[31+hand(kick),86]],outline,11);
  line([[38,66],[30+hand(kick),80]],look.shade,7.6);
  oval(31+hand(kick),85,4.5,4.9,skin,outline);
  const fabric=ctx.createLinearGradient(36,61,73,94);
  fabric.addColorStop(0,look.coat);
  fabric.addColorStop(1,look.shade);
  shape(fabric,outline,()=>{
    ctx.moveTo(46,56);ctx.quadraticCurveTo(32,58,34,83);ctx.quadraticCurveTo(34,90,52,92);
    ctx.quadraticCurveTo(73,94,76,83);ctx.quadraticCurveTo(76,60,64,55);ctx.closePath();
  });
  if(!back){
    line([[53,67],[54,89]],"#fff0c668",1.65);
    line([[42,75],[47,75],[47,80]],"#59394f80",1.35);
  }
  line([[43,63],[53,68],[65,62]],look.accent,4.8);
  if(!back)line([[45,64],[57,77],[66,84]],"#69494c",2.15);
  const bx=back?43:side?34:62;
  shape(look.bag,outline,()=>ctx.roundRect(bx,back?69:77,back?25:16,back?19:12,4),1.75);
  line([[bx+3,back?73:81],[bx+10,back?73:81]],"#fff5d1",1.55);
  if(back)line([[bx+10,78],[bx+10,83]],look.shade,1.25);
  const wave=!back&&pose==="wave";
  const camera=!back&&pose==="photo";
  const arm=wave?[[72,68],[82,69],[85,53]]:camera?[[72,68],[77,64],[69,53]]:[[71,66],[77-hand(kick),80],[76-hand(kick),85]];
  line(arm,outline,11.4);
  line(arm.slice(0,2),look.coat,8.2);
  oval(...arm[2],4.7,5.2,skin,outline);
  if(look.hat==="long"||look.hat==="bob"){
    shape(look.hair,outline,()=>ctx.roundRect(34,28,43,36,11));
    line([[36,51],[34,60],[39,64]],look.hair,5);
  }
  oval(56,39,23,22,look.hair,outline);
  if(!back){
    oval(side?63:56,43,side?17:20,15.8,skin,outline);
    if(look.hat==="bob"||look.hat==="long"){
      shape(look.hair,null,()=>{
        ctx.moveTo(36,37);ctx.quadraticCurveTo(41,18,65,26);ctx.quadraticCurveTo(75,29,77,36);
        ctx.quadraticCurveTo(61,39,55,32);ctx.quadraticCurveTo(47,42,36,42);ctx.closePath();
      });
      line([[43,31],[53,28],[59,27]],"#f4b0a433",1.35);
    }
    const eyeX=side?71:48;
    oval(eyeX,43,2,blink?.65:2.8,outline);
    if(!side)oval(64,43,2,blink?.65:2.8,outline);
    if(look.glasses){
      shape(null,"#644352",()=>ctx.roundRect(eyeX-5,39,10,8,3),1.2);
      if(!side){shape(null,"#644352",()=>ctx.roundRect(59,39,10,8,3),1.2);line([[53,42],[59,42]],"#644352",1);}
    }
    oval(side?75:43,49,3.4,1.75,"#e98e96b0");
    if(!side)oval(69,49,3.4,1.75,"#e98e96b0");
    shape(null,"#9d5963",()=>ctx.arc(side?73:56,48,3.1,.16,Math.PI-.16),1.55);
    if(side)oval(54,45,4.3,5.2,skin,outline);
  }
  if(look.hat==="straw"){
    shape("#fff0c7",outline,()=>{
      ctx.moveTo(26,30);ctx.quadraticCurveTo(29,23,36,25);ctx.bezierCurveTo(36,-2,78,0,77,25);
      ctx.quadraticCurveTo(91,24,89,31);ctx.quadraticCurveTo(85,39,56,35);ctx.quadraticCurveTo(26,39,26,30);
    });
    line([[39,23],[55,27],[74,23]],look.shade,4.2);
    shape(null,"#fff9e4",()=>{ctx.moveTo(45,13);ctx.quadraticCurveTo(50,8,59,8);},2.4);
  }else if(look.hat==="beanie"){
    shape(look.coat,outline,()=>{
      ctx.moveTo(38,35);ctx.quadraticCurveTo(32,14,53,12);ctx.quadraticCurveTo(78,12,77,32);
      ctx.quadraticCurveTo(56,38,38,35);
    });
    line([[39,32],[56,33],[76,30]],look.accent,3);
    oval(57,12,5.5,5,look.accent,outline);
  }else if(look.hat==="cap"){
    shape(look.coat,outline,()=>{
      ctx.moveTo(36,32);ctx.quadraticCurveTo(36,15,58,15);ctx.quadraticCurveTo(78,17,78,32);
      ctx.quadraticCurveTo(56,36,36,32);
    });
    line([[38,33],[60,35],[side?88:77,32]],outline,4.2);
    oval(56,24,4.2,4,look.accent);
  }
  if(camera){
    shape("#365565",outline,()=>ctx.roundRect(61,49,17,12,2),1.6);
    oval(69,54,4.2,4.2,look.bag,"#fff0bd");
  }
  ctx.restore();
}

function populateDotonboriStreet({world,view,container,talk,canInteract}) {
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const walkers = [
    [8,16,.803,11,0,2],[14,4,.862,12,1,7],[22,35,.815,12,5,3],[36,25,.852,12,3,7],
    [40,53,.791,12,4,2],[46,33,.859,14,2,6],[58,71,.813,13,1,4],[65,54,.862,11,0,2],
    [74,86,.804,12,3,5],[77,91,.868,13,5,8],[96,88,.807,9,1,2],[90,98,.842,10,2,5]
  ];
  function add(style, contact) {
    const actor=document.createElement(contact?"button":"span");
    actor.className=contact?"street-person contact":"street-person passersby";
    const canvas=document.createElement("canvas");
    canvas.width=112;
    canvas.height=130;
    canvas.setAttribute("aria-hidden","true");
    actor.append(canvas);
    if(contact){
      actor.type="button";
      actor.dataset.contact=contact.id;
      actor.setAttribute("aria-label",`${contact.ko}에게 인사하기`);
      const label=document.createElement("span");
      label.className="contact-name";
      label.textContent=contact.ko;
      actor.append(label);
      actor.onclick=()=>talk(contact,actor);
    }
    container.append(actor);
    paintDotonboriPerson(canvas,style,{pose:contact?.pose});
    return {actor,canvas,style,contact,renderKey:""};
  }
  const crowd=walkers.map(([start,end,foot,seconds,index,offset])=>({
    ...add(streetStyles[index]), start,end,foot,seconds,offset
  }));
  const contacts=dotonboriPeople.map(person=>add(person.style,person));
  let painted=-Infinity;
  function step(now) {
    if(now-painted>=66 && !container.closest("[hidden]")){
      painted=now;
      const width=world.clientWidth,left=view.scrollLeft,right=left+view.clientWidth;
      const reduced=motion.matches;
      const t=now/1000;
      for(const person of [...crowd,...contacts]){
        const {actor,canvas,style,contact}=person;
        let x, foot, face="down", pose="", phase=0,moving=false;
        if(contact){
          ({x,foot,pose}=contact);
        }else{
          const {start,end,seconds,offset}=person;
          const cycle=(t+offset)%(seconds*2+4);
          const forward=cycle<seconds+2;
          const elapsed=cycle-(forward?0:seconds+2);
          const progress=reduced?.44:Math.min(1,elapsed/seconds);
          const easing=progress*progress*(3-2*progress);
          x=forward?start+(end-start)*easing:end+(start-end)*easing;
          foot=person.foot+(reduced?0:Math.sin(t*.55+offset)*.008);
          moving=!reduced&&elapsed<seconds;
          face=moving?((forward?end-start:start-end)>0?"right":"left"):"down";
          pose=!moving&&offset%3===0?"photo":"";
          phase=t*8+offset;
        }
        const screenX=x*width/100;
        const visible=screenX>=left-55&&screenX<=right+55;
        if(contact)actor.tabIndex=visible&&canInteract()?0:-1;
        actor.style.left=x+"%";
        actor.style.top=foot*100+"%";
        actor.style.zIndex=String(Math.round(foot*1000)+(contact?1:0));
        if(!visible)continue;
        const blink=!reduced&&(t+(contact?contact.x:person.offset))%5.1<.16;
        const key=`${face}/${pose}/${moving?Math.floor(phase*2):"still"}/${blink}`;
        if(key!==person.renderKey){
          person.renderKey=key;
          paintDotonboriPerson(canvas,style,{face,phase,moving,pose,blink});
        }
      }
    }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
