const igloo=document.getElementById('igloo');
const $=id=>document.getElementById(id);
const finlandScene=new FinlandScene(igloo),finlandSound=new FinlandSound();
const settings=$('settings-dialog'),bookDialog=$('book-dialog');
let preferences={weather:'aurora',automatic:false,lightOn:true,fireOn:true,curtains:false,volumes:{...finlandSound.volumes}};
try{const saved=JSON.parse(localStorage.getItem('toy-finland-night-v1'));if(saved&&typeof saved==='object')preferences={...preferences,...saved,volumes:{...preferences.volumes,...saved.volumes}};}catch{}
delete preferences.blanket;
let automaticTimer=null,toastTimer=null,glassStart=null,glassPrevious=null;
const assets={forest:new Image(),interior:$('interior'),duvet:$('duvet')};assets.forest.src='assets/forest.webp';
const assetsReady=Promise.all(Object.values(assets).map(image=>image.decode().then(()=>true).catch(()=>false)));
function savePreferences(){try{localStorage.setItem('toy-finland-night-v1',JSON.stringify(preferences));}catch{}}
function toast(text,duration=3400){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,duration);}
function selectWeather(id,save=true){
  const weather=FINLAND_WEATHER.find(item=>item.id===id)||FINLAND_WEATHER[1];preferences.weather=weather.id;finlandScene.setWeather(weather);finlandSound.setWeather(weather.wind);
  $('scene-label').textContent=weather.label;$('scene-clock').textContent=weather.clock+' · LAPLAND';
  document.querySelectorAll('[data-weather-choice]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.weatherChoice===weather.id)));
  if(save)savePreferences();restartAutomatic();
}
function restartAutomatic(){clearTimeout(automaticTimer);automaticTimer=null;if(preferences.automatic&&!document.hidden)automaticTimer=setTimeout(()=>{const index=FINLAND_WEATHER.findIndex(item=>item.id===preferences.weather);selectWeather(FINLAND_WEATHER[(index+1)%FINLAND_WEATHER.length].id);},90000);}
$('weather-options').replaceChildren(...FINLAND_WEATHER.map(weather=>{const button=document.createElement('button');button.type='button';button.dataset.weatherChoice=weather.id;button.textContent=weather.id==='aurora'?'오로라 가득한 밤':weather.label;button.setAttribute('aria-pressed',String(weather.id===preferences.weather));button.addEventListener('click',()=>{selectWeather(weather.id);finlandSound.click();});return button;}));
function applyLights(){igloo.classList.toggle('lights-off',!preferences.lightOn);finlandScene.lightOn=preferences.lightOn;$('lamp').setAttribute('aria-pressed',String(preferences.lightOn));$('lamp').setAttribute('aria-label',preferences.lightOn?'협탁 조명 끄기':'협탁 조명 켜기');}
function applyFire(){igloo.classList.toggle('fire-off',!preferences.fireOn);finlandScene.fireOn=preferences.fireOn;finlandSound.setFire(preferences.fireOn);$('fireplace').setAttribute('aria-pressed',String(preferences.fireOn));$('fireplace').setAttribute('aria-label',preferences.fireOn?'벽난로 끄기':'벽난로 켜기');}
function applyCurtains(){igloo.classList.toggle('curtains-closed',preferences.curtains);$('curtains').setAttribute('aria-pressed',String(preferences.curtains));$('curtains').setAttribute('aria-label',preferences.curtains?'커튼 열기':'커튼 닫기');}
$('lamp').addEventListener('click',()=>{preferences.lightOn=!preferences.lightOn;applyLights();finlandSound.click();savePreferences();toast(preferences.lightOn?'다시, 따뜻한 불빛.':'불을 낮추면 하늘이 조금 더 선명해져요.');});
$('fireplace').addEventListener('click',()=>{preferences.fireOn=!preferences.fireOn;applyFire();finlandSound.click();savePreferences();toast(preferences.fireOn?'장작에 다시 작은 불이 붙었어요.':'불을 쉬게 하고, 숲의 소리에 귀 기울여요.');});
$('curtains').addEventListener('click',()=>{preferences.curtains=!preferences.curtains;applyCurtains();finlandSound.cloth();savePreferences();});
$('cocoa').addEventListener('click',()=>{
  if(finlandScene.sips>=6){finlandScene.sips=0;toast('코코아를 따뜻하게 다시 채웠어요.');}
  else{finlandScene.sips++;finlandSound.drink();toast(finlandScene.sips===6?'마지막 한 모금. 컵을 누르면 다시 채울 수 있어요.':['달콤한 코코아가 천천히 온기를 전해요.','잠깐 눈을 감고, 따뜻한 한 모금.','창밖은 차갑고, 두 손은 따뜻해요.'][(finlandScene.sips-1)%3]);}
  $('cocoa').setAttribute('aria-label',finlandScene.sips>=6?'코코아 다시 채우기':'따뜻한 코코아 한 모금 마시기');finlandScene.drawRoom();
});
$('book').addEventListener('click',()=>{bookDialog.showModal();finlandSound.cloth();});$('book-close').addEventListener('click',()=>bookDialog.close());
function skyView(open){
  if(open&&preferences.curtains){toast('커튼을 열면 하늘을 더 가까이 볼 수 있어요.');return;}
  finlandScene.skyView=open;igloo.classList.toggle('sky-view',open);$('sky-exit').hidden=!open;$('intro-hint').hidden=true;
  $('glass').setAttribute('aria-label',open?'하늘 감상 중, 문질러 습기 닦기':'유리 천장: 눌러 하늘 확대, 손가락으로 문질러 습기 닦기');
  if(open)$('sky-exit').focus({preventScroll:true});else $('glass').focus({preventScroll:true});
}
const glass=$('glass');
glass.addEventListener('pointerdown',event=>{if(event.button!==0&&event.pointerType==='mouse')return;const box=glass.getBoundingClientRect();glassStart={x:event.clientX,y:event.clientY,id:event.pointerId,moved:false};glassPrevious={x:event.clientX-box.left,y:event.clientY-box.top};glass.setPointerCapture(event.pointerId);});
glass.addEventListener('pointermove',event=>{
  if(!glassStart||event.pointerId!==glassStart.id)return;
  const box=glass.getBoundingClientRect(),point={x:event.clientX-box.left,y:event.clientY-box.top};
  if(Math.hypot(event.clientX-glassStart.x,event.clientY-glassStart.y)>7)glassStart.moved=true;
  if(glassStart.moved){finlandScene.wipe(point.x,point.y,glassPrevious);$('intro-hint').hidden=true;}
  glassPrevious=point;
});
glass.addEventListener('pointerup',event=>{if(!glassStart||event.pointerId!==glassStart.id)return;const tapped=!glassStart.moved;glassStart=null;glassPrevious=null;if(tapped&&!finlandScene.skyView)skyView(true);});
glass.addEventListener('pointercancel',()=>{glassStart=null;glassPrevious=null;});glass.addEventListener('lostpointercapture',()=>{glassStart=null;glassPrevious=null;});
glass.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();if(!finlandScene.skyView)skyView(true);}});
$('sky-exit').addEventListener('click',()=>skyView(false));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&finlandScene.skyView&&!settings.open&&!bookDialog.open)skyView(false);});
$('settings-open').addEventListener('click',()=>settings.showModal());$('settings-close').addEventListener('click',()=>settings.close());
$('auto-weather').checked=Boolean(preferences.automatic);$('auto-weather').addEventListener('change',event=>{preferences.automatic=event.target.checked;savePreferences();restartAutomatic();});
async function toggleSound(){
  const enabled=await finlandSound.toggle();$('mute').setAttribute('aria-pressed',String(!enabled));$('mute').setAttribute('aria-label',enabled?'전체 음소거':'소리 켜기');$('panel-mute').textContent=enabled?'전체 음소거':'소리 켜기';$('sound-mark').setAttribute('d',enabled?'M15 9q4 3 0 6m2-9q7 6 0 12':'m16 9 5 6m0-6-5 6');
}
$('mute').addEventListener('click',toggleSound);$('panel-mute').addEventListener('click',toggleSound);
document.querySelectorAll('[data-volume]').forEach(input=>{
  const saved=Number(preferences.volumes[input.dataset.volume]);input.value=Number.isFinite(saved)?Math.max(0,Math.min(100,saved*100)):input.value;finlandSound.volume(input.dataset.volume,Number(input.value)/100);
  input.addEventListener('input',()=>{const volume=Number(input.value)/100;finlandSound.volume(input.dataset.volume,volume);preferences.volumes[input.dataset.volume]=volume;savePreferences();});
});
async function createPostcard(){
  if(!(await assetsReady).every(Boolean))throw Error('아직 풍경을 준비하고 있어요. 잠시 후 다시 눌러주세요.');
  const canvas=document.createElement('canvas'),width=1200,height=Math.round(width*igloo.clientHeight/igloo.clientWidth);canvas.width=width;canvas.height=height;const c=canvas.getContext('2d'),sky=finlandScene.skyView;
  finlandScene.aurora.render(finlandScene.time);finlandScene.drawOutside(0);finlandScene.drawRoom();
  c.save();if(sky){c.translate(width*.5,height*.3);c.scale(1.22,1.22);c.translate(-width*.5,-height*.3);}
  c.filter=preferences.weather==='morning'?'brightness(1.65) saturate(.7)':preferences.weather==='dawn'?'brightness(1.1) saturate(.7)':'none';c.drawImage(assets.forest,0,0,width,height);c.filter='none';c.save();c.globalCompositeOperation='screen';c.globalAlpha=preferences.lightOn?.9:1;c.drawImage(finlandScene.aurora.canvas,0,0,width,height);c.restore();
  if(finlandScene.weather.day){c.save();c.globalCompositeOperation='screen';c.globalAlpha=finlandScene.weather.day*.55;const dawn=c.createLinearGradient(0,0,0,height);dawn.addColorStop(0,'#788eaf');dawn.addColorStop(.65,'#d6c4b4');dawn.addColorStop(1,'#d5dde0');c.fillStyle=dawn;c.fillRect(0,0,width,height);c.restore();}
  c.drawImage(finlandScene.outside,0,0,width,height);c.restore();
  if(!sky){
    if(preferences.curtains){c.fillStyle='#4c5970';c.fillRect(0,height*.02,width,height*.73);for(let x=0;x<width;x+=24){const fold=c.createLinearGradient(x,0,x+24,0);fold.addColorStop(0,'#344258');fold.addColorStop(.5,'#677186');fold.addColorStop(1,'#344258');c.fillStyle=fold;c.fillRect(x,height*.02,24,height*.73);}}
    c.filter=preferences.lightOn?(preferences.fireOn?'none':'brightness(.85)'):(preferences.fireOn?'brightness(.45) saturate(.78)':'brightness(.38) saturate(.78)');c.drawImage(assets.interior,0,0,width,height);c.filter='none';
    c.save();c.globalAlpha=preferences.lightOn?.8:.4;c.drawImage(finlandScene.fog,0,0,width,height*.77);c.restore();c.drawImage(finlandScene.effects,0,0,width,height);
    c.save();const x=width*.08,y=height*.162,w=width*.84,h=height*.9;
    c.beginPath();c.moveTo(x+w*.2,y);c.lineTo(x+w*.8,y);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();c.clip();
    c.filter=preferences.lightOn?'none':'brightness(.65) saturate(.8)';c.drawImage(assets.duvet,x,y,w,h);c.restore();
  }
  c.fillStyle='#e7e6d2b3';c.font=Math.round(width*.018)+'px Georgia';c.textAlign='center';c.fillText('A NIGHT IN FINLAND  ·  67° N',width*.5,height*.972);
  return canvas;
}
$('camera').addEventListener('click',async()=>{
  const button=$('camera');button.disabled=true;
  try{
    const canvas=await createPostcard();const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('사진을 준비하지 못했어요. 다시 눌러주세요.');
    const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='a-night-in-finland-'+preferences.weather+'.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);$('flash').classList.remove('flash-on');void $('flash').offsetWidth;$('flash').classList.add('flash-on');finlandSound.click();toast('지금의 하늘을 사진으로 담았어요.');
  }catch(error){toast(error.message);}finally{button.disabled=false;}
});
document.addEventListener('visibilitychange',()=>{finlandSound.apply();restartAutomatic();});
applyLights();applyFire();applyCurtains();selectWeather(preferences.weather,false);
setTimeout(()=>$('intro-hint').style.opacity='0',8500);setTimeout(()=>$('intro-hint').hidden=true,10500);
