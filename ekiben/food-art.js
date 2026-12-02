// Hand-drawn ingredients, composed separately for each local specialty.
function ekibenArtwork(meal) {
  let seed = 173;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const ellipse = (x,y,rx,ry,fill,extra='') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
  const stroke = (d,color,width=1) => path(d,'none',`stroke="${color}" stroke-width="${width}" stroke-linecap="round"`);
  const rice = (x,y,w,h,brown=false) => {
    let art = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${brown?'#d7b786':'#ece0bd'}"/>`;
    for(let i=0;i<w*h/32;i++) {
      const px=x+3+random()*(w-6),py=y+3+random()*(h-6),a=random()*160-80;
      art+=ellipse(px,py,2.3+random(),1.1+random()*.5,brown?['#e9cca0','#c99e67','#f1d9b0'][i%3]:['#fff9e6','#f4e8c9','#e1d2ad'][i%3],`transform="rotate(${a} ${px} ${py})"`);
    }
    return art;
  };
  const roe = (x,y,w,h) => {
    let art='';
    for(let row=0;row<h/7;row++) for(let col=0;col<w/8;col++) {
      const px=x+col*8+(row%2)*3+random()*2,py=y+row*7+random()*2;
      art+=ellipse(px,py,4.3,3.8,'url(#roe)', 'stroke="#a74717" stroke-width=".6"')+ellipse(px-1.2,py-1.3,1.1,.8,'#ffe8a5');
    }
    return art;
  };
  const greens = (x,y) => {
    let art='';
    for(let i=0;i<18;i++) {
      const px=x+random()*30,py=y+random()*30;
      art+=ellipse(px,py,4,9,['#3c6541','#598147','#759554'][i%3],`transform="rotate(${random()*180} ${px} ${py})"`);
      art+=stroke(`M${px-2} ${py+5}l4 -10`,'#a1b174',.6);
    }
    return art;
  };
  const pickles = (x,y) => {
    let art='';
    for(let i=0;i<14;i++) {
      const px=x+random()*25,py=y+random()*18;
      art+=path(`M${px} ${py}l7 -3 4 5 -7 3Z`,['#9a4659','#c17583','#dd9c9b'][i%3]);
    }
    return art;
  };
  const mushroom = (x,y) => ellipse(x,y+3,15,11,'#553c28')+ellipse(x,y,15,10,'url(#mushroom)')+stroke(`M${x-8} ${y-4}l15 7m-13 1 12 -7`,'#e4c395',2);
  const carrot = (x,y) => path(`M${x} ${y-8}q6 -8 8 1 10 -1 5 7 6 7 -3 9 -1 9 -9 3 -8 5 -9 -4 -9 -3 -2 -10 -3 -8 5 -6Z`,'#e88b35')+ellipse(x,y+5,3,3,'#f8b65b');
  const egg = (x,y,w,h) => {
    let art='';
    for(let i=0;i<65;i++) {const px=x+random()*w,py=y+random()*h;art+=stroke(`M${px} ${py}l${4+random()*10} ${random()*4-2}`,i%3?'#f4cd58':'#ffe597',1.6);}
    return art;
  };
  const salmon = (x,y,w,h) => {
    let art='';
    for(let i=0;i<w*h/19;i++) {
      const px=x+random()*w,py=y+random()*h;
      art+=path(`M${px} ${py}l${4+random()*6} -2 3 3 -6 3Z`,['#e79974','#f5b28b','#d47b59','#f6c19c'][i%4]);
    }
    return art;
  };
  let parts;
  if(meal.id==='sendai') {
    let meat='';
    for(let i=0;i<6;i++) {
      const x=27+i*35,y=24+(i%2)*9;
      meat+=`<g transform="rotate(-16 ${x+20} ${y+39})">`+path(`M${x+3} ${y+8}Q${x+20} ${y-6} ${x+35} ${y+7}q8 12 4 30l-3 23q-9 17 -27 10 -13 -5 -11 -24Z`,'url(#beef)','stroke="#6c4131" stroke-width="1.5"');
      for(let j=0;j<5;j++)meat+=stroke(`M${x+5} ${y+15+j*10}q13 5 28 3`,'#653d2a',1.8)+stroke(`M${x+9} ${y+12+j*10}q10 4 22 2`,'#d6a178',.7);
      for(let j=0;j<25;j++){const px=x+7+random()*24,py=y+10+random()*49;meat+=ellipse(px,py,random()*1.9+.4,random()+.3,j%3?'#51382488':'#efd2a5aa');}
      meat+='</g>';
    }
    parts=[rice(15,18,238,166,true),meat,greens(263,30)+pickles(263,102)+carrot(282,157)];
  } else if(meal.id==='hokkaido') {
    let crab='';
    for(let i=0;i<185;i++){const x=31+random()*132,y=31+random()*146;crab+=stroke(`M${x} ${y}q9 -3 ${8+random()*15} ${random()*5-2}`,i%3?'#f8ded0':'#d36b58',2.4);}
    let clam='';
    for(let i=0;i<4;i++){const x=185+(i%2)*39,y=32+Math.floor(i/2)*36;clam+=path(`M${x-18} ${y+22}Q${x-25} ${y-11} ${x} ${y-5}q30 -10 17 28Q${x} ${y+9} ${x-18} ${y+22}`,'url(#clam)','stroke="#bb7f71" stroke-width="1"')+stroke(`M${x-12} ${y+16}q2 -17 12 -18m0 16q15 -13 11 -14`,'#f5d2c2',1.3);}
    parts=[rice(0,0,320,210)+crab,clam,roe(177,119,74,45)+greens(242,84)];
  } else if(meal.id==='unagi') {
    let eel='';
    for(let i=0;i<2;i++) {
      const y=27+i*66;
      eel+=path(`M18 ${y+10}Q43 ${y-5} 82 ${y+3}q45 -6 80 0t78 1q43 0 54 15l-3 28q-18 12 -49 5 -52 6 -88 0t-70 1q-38 1 -47 -15Z`,'url(#eel)','stroke="#50301c" stroke-width="1.7"');
      for(let j=0;j<26;j++){const x=27+j*10;eel+=stroke(`M${x} ${y+9}q-7 13 -1 35`,'#3d291b',2+random())+stroke(`M${x+3} ${y+12}q-3 12 -1 27`,'#e2a05a',1);}
      eel+=stroke(`M29 ${y+20}q56 -11 116 -3t123 5`,'#f4c47d99',2)+stroke(`M28 ${y+45}q70 8 133 1t106 0`,'#d1a96a',1);
      for(let j=0;j<55;j++){const px=24+random()*253,py=y+9+random()*32;eel+=ellipse(px,py,random()*2+.5,.8,j%3?'#e5ab5966':'#39251c');}
    }
    parts=[rice(10,14,298,181,true)+egg(15,140,246,42),eel,pickles(272,154)+greens(279,133)];
  } else if(meal.id==='katsu') {
    let cutlet='';
    for(let i=0;i<95;i++) {
      const x=18+random()*175,y=20+random()*115;
      cutlet+=stroke(`M${x} ${y}q8 -4 ${8+random()*10} ${random()*10-5}`,i%3?'#c8cf9b':'#e4e7bd',1.2);
    }
    for(let i=0;i<6;i++) {
      const x=22+i*28,y=28+(i<3?3-i*2:i*2-8);
      cutlet+=`<g transform="rotate(-7 ${x} 85)">`+path(`M${x} ${y+8}q12 -9 24 0l2 80q-11 8 -25 0Z`,'url(#crumb)','stroke="#95511f" stroke-width="1.5"')+path(`M${x+4} ${y+11}q8 -4 15 1l2 68q-9 4 -17 0Z`,'#f2d5b3');
      for(let j=0;j<65;j++){const px=x+random()*25,py=y+random()*85;cutlet+=ellipse(px,py,1.7,1.1,j%2?'#e6a94f':'#b47630');}
      cutlet+=path(`M${x+7} ${y+12}l12 1 1 62 -12 1Z`,'#f1d3be');
      for(let j=0;j<8;j++)cutlet+=stroke(`M${x+9} ${y+17+j*7}l8 2`,'#d9ad91',.5);
      cutlet+=stroke(`M${x+2} ${y+25}q7 3 7 10l-3 24`,'#704322',3.5)+'</g>';
    }
    let sesame='';for(let i=0;i<30;i++)sesame+=ellipse(239+random()*41,75+random()*28,1.2,.7,'#3e3a2b');
    parts=[cutlet,rice(217,14,90,180)+sesame,pickles(140,154)+greens(23,150)+path('M71 153l25 -8 17 27 -28 7Z','#cda362')+stroke('M76 154l25 19m-21-23 26 18','#ebd19b',2)];
  } else if(meal.id==='salmon') {
    parts=[rice(0,0,320,210)+salmon(14,20,185,168),roe(217,38,61,85),egg(205,138,54,34)+mushroom(279,161)+greens(270,111)];
  } else {
    let octopus='';
    for(let i=0;i<7;i++) {
      const x=55+(i%4)*51,y=43+Math.floor(i/4)*57;
      octopus+=`<g transform="rotate(${i*19-25} ${x} ${y})">`+path(`M${x-18} ${y-12}q13 -12 34 -2l4 23q-14 13 -36 1Z`,'url(#octopus)','stroke="#86473c" stroke-width="1.2"')+path(`M${x-12} ${y-9}q12 -6 22 1l1 15q-12 6 -22 -1Z`,'#f3d8c3');
      for(let j=0;j<3;j++)octopus+=ellipse(x-10+j*9,y+12,3.3,2.5,'#d9aa91','stroke="#9f6052" stroke-width=".8"');
      octopus+='</g>';
    }
    parts=[rice(0,0,320,210,true),octopus,greens(247,68)+mushroom(255,145)+carrot(227,164)];
  }
  const defs=`<defs>
    <linearGradient id="beef" x2="0.3" y2="1"><stop stop-color="#c79b73"/><stop offset=".5" stop-color="#956044"/><stop offset="1" stop-color="#b77b50"/></linearGradient>
    <linearGradient id="eel" x2=".7" y2="1"><stop stop-color="#965126"/><stop offset=".35" stop-color="#b57031"/><stop offset=".65" stop-color="#76401f"/><stop offset="1" stop-color="#b57a3e"/></linearGradient>
    <radialGradient id="roe" cx=".35" cy=".28"><stop stop-color="#ffc55a"/><stop offset=".6" stop-color="#e98426"/><stop offset="1" stop-color="#b94d17"/></radialGradient>
    <linearGradient id="clam" x2="0" y2="1"><stop stop-color="#bc5b61"/><stop offset=".35" stop-color="#e7a19c"/><stop offset="1" stop-color="#f9e8d3"/></linearGradient>
    <linearGradient id="crumb" x2=".3" y2="1"><stop stop-color="#edbe65"/><stop offset=".6" stop-color="#c48836"/><stop offset="1" stop-color="#a66a27"/></linearGradient>
    <radialGradient id="mushroom"><stop stop-color="#a38453"/><stop offset="1" stop-color="#60432b"/></radialGradient>
    <linearGradient id="octopus" x2=".4" y2="1"><stop stop-color="#c17d6a"/><stop offset="1" stop-color="#8b493d"/></linearGradient>
  </defs>`;
  return parts.map((part,index)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 210" preserveAspectRatio="none" aria-hidden="true">${defs.replaceAll('id="','id="'+meal.id+index+'-')}${part.replaceAll('url(#','url(#'+meal.id+index+'-')}</svg>`);
}
