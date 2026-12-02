const expedition=document.getElementById('expedition');
const $=id=>document.getElementById(id);
const scrollZone=$('scroll-zone');
let memory={route:'seoul',position:0,found:[],badges:[],run:{furthest:0,center:false,arrived:false,discoveries:[]},journeys:{}};
try{const saved=JSON.parse(localStorage.getItem('toy-dig-through-earth-v1'));if(saved&&typeof saved==='object')memory={...memory,...saved};}catch{}
if(!Array.isArray(memory.found))memory.found=[];if(!Array.isArray(memory.badges))memory.badges=[];
if(!memory.run||typeof memory.run!=='object')memory.run={};memory.run={furthest:0,center:false,arrived:false,discoveries:[],...memory.run};if(!Array.isArray(memory.run.discoveries))memory.run.discoveries=[];
if(!memory.journeys||typeof memory.journeys!=='object')memory.journeys={};
let currentRoute=DIG_ROUTES.find(route=>route.id===memory.route)||DIG_ROUTES[0];
const found=new Set(memory.found.filter(id=>DIG_FINDS.some(item=>item.id===id))),badges=new Set(memory.badges);
const renderer=new DigWorld($('world'),currentRoute),sound=new DigSound();
let position=0,lastPosition=0,lastFrame=-1,lastHud=-1,lastSaved=-1,lastSoundPosition=0,moving=0,noticeTimer,selectedCategory='전체',focusBeforeDiscovery=null,helperShown=false;
const activeHotspots=new Map();
function persist(){memory.route=currentRoute.id;memory.position=position;memory.found=[...found];memory.badges=[...badges];try{localStorage.setItem('toy-dig-through-earth-v1',JSON.stringify(memory));}catch{}}
function notify(text,duration=4300){$('notice').textContent=text;$('notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,duration);}
function formatDepth(km){if(km<1)return {value:Math.round(km*1000).toLocaleString('ko-KR'),unit:'m'};return {value:km.toLocaleString('ko-KR',{maximumFractionDigits:km<100?1:0}),unit:'km'};}
function coordinateText(point){return `${Math.abs(point.lat).toFixed(3)}°${point.lat<0?'S':'N'}  ${Math.abs(point.lon).toFixed(3)}°${point.lon<0?'W':'E'}`;}
function layerAt(y){if(y<50)return '작은 동네 공원';if(y>WORLD_END-2)return currentRoute.arrival;if(y>24400)return currentRoute.type==='ocean'?'햇빛이 비치는 바다':'반대편의 뿌리';if(y>22000)return currentRoute.type==='ocean'?'반대편 심해':'반대편의 얕은 지각';if(y>19800)return '반대편의 초록 동굴';if(y>17400)return '반대편 화석층';if(y>14700)return '반대편 맨틀';if(y>12450&&y<13550)return '지구 중심 · 내핵';return digStageAt(y).layer;}
function temperatureAt(y){if(y<20)return 18;if(y>=WORLD_END)return currentRoute.type==='ocean'?19:22;const stage=digStageAt(y),p=(y-stage.start)/(stage.end-stage.start);if(stage.id==='core')return Math.round(6000-Math.min(1,Math.abs(y-WORLD_CENTER)/1700)*2300);if(stage.id==='return'){const depth=digDepthAt(y);return Math.round(12+3688*Math.pow(depth/2890,.7));}return Math.round(stage.temp[0]+(stage.temp[1]-stage.temp[0])*p);}
function drawEarthMap(){
  const c=$('earth-map').getContext('2d');c.clearRect(0,0,80,80);c.imageSmoothingEnabled=false;
  for(const [radius,color] of [[30,'#6a9d9b'],[27,'#7a7960'],[24,'#a8734d'],[16,'#d59a4c'],[9,'#f3d889']]){c.fillStyle=color;c.beginPath();c.arc(40,40,radius,0,Math.PI*2);c.fill();}
  c.strokeStyle='#e3ddba6b';c.lineWidth=1;c.beginPath();c.moveTo(40,9);c.lineTo(40,71);c.stroke();
  const depth=digDepthAt(position),physical=position<WORLD_CENTER?depth/EARTH_RADIUS_KM:2-depth/EARTH_RADIUS_KM,y=10+physical*30;
  c.fillStyle='#243c48';c.fillRect(36,y-4,9,9);c.fillStyle='#f8e8b3';c.fillRect(38,y-2,5,5);c.fillStyle='#fffcdf';c.fillRect(39,y-1,2,2);
  $('earth-map').setAttribute('aria-label',position<WORLD_CENTER?'지구 중심을 향해 내려가는 중':'지구 반대편을 향해 올라가는 중');
}
function updateHud(){
  const depth=formatDepth(digDepthAt(position)),stage=digStageAt(position),index=DIG_STAGES.indexOf(stage),percent=Math.round(position/WORLD_END*100);
  $('depth').replaceChildren(document.createTextNode(depth.value),Object.assign(document.createElement('span'),{textContent:' '+depth.unit}));
  $('depth-label').textContent=position>WORLD_CENTER?'반대편 지표까지 깊이':'현재 깊이';$('stratum').textContent=layerAt(position);
  const distance=Math.max(0,EARTH_RADIUS_KM-digDepthAt(position));$('center-distance').textContent=(position<WORLD_CENTER?'중심까지 ':'중심에서 ')+distance.toLocaleString('ko-KR',{maximumFractionDigits:0})+' km'+(position>=WORLD_CENTER?' ↑':'');
  $('direction-label').textContent=position<30?'지표면':position<WORLD_CENTER?'중심을 향해 ↓':position<WORLD_END-2?'반대편으로 ↑':'반대편 도착';
  $('temperature').textContent='≈ '+temperatureAt(position).toLocaleString('ko-KR')+'°C';
  $('found-count').textContent=found.size+' / '+DIG_FINDS.length;$('progress-fill').style.width=position/WORLD_END*100+'%';$('progress-text').textContent=percent+'%';document.querySelector('.progress-line').setAttribute('aria-valuenow',String(percent));
  $('stage-caption').textContent=String(index+1).padStart(2,'0')+' / 08 · '+stage.label;expedition.dataset.stage=position<30?'surface':stage.id;
  $('start-note').hidden=position>220;$('start-note').style.opacity=String(Math.max(0,1-position/220));
  $('arrival-note').hidden=position<WORLD_END-2;
  $('arrival-title').textContent=currentRoute.arrival+'에 도착했어요';$('arrival-copy').textContent=currentRoute.type==='ocean'?'물 위로 고개를 내미니, 새로운 하늘이 펼쳐집니다.':'땅 밖으로 나오니, 낯설고 다정한 풍경이 기다립니다.';
  drawEarthMap();sound.setStage(stage.id);
}
function updateHotspots(){
  const visible=new Set(),sx=expedition.clientWidth/320,sy=expedition.clientHeight/renderer.height;
  for(const item of DIG_FINDS){
    if(item.routeType&&item.routeType!==currentRoute.type||Math.abs(item.y-position)>renderer.height+150)continue;
    const point=renderer.project(item.x,item.y);if(point.x<-55||point.x>375||point.y<40||point.y>renderer.height-50)continue;
    visible.add(item.id);let button=activeHotspots.get(item.id);
    if(!button){button=document.createElement('button');button.type='button';button.className='discovery-hotspot'+(item.category==='숨겨진 공간'||item.art==='subway'?' large':'');button.dataset.find=item.id;button.addEventListener('click',()=>openDiscovery(item));$('discoveries').append(button);activeHotspots.set(item.id,button);}
    button.style.left=point.x*sx+'px';button.style.top=point.y*sy+'px';button.classList.toggle('discovered',found.has(item.id));button.setAttribute('aria-label',found.has(item.id)?item.title+' 다시 살펴보기':'반짝이는 '+item.category+' 살펴보기');
  }
  for(const [id,button] of activeHotspots){if(!visible.has(id)){button.remove();activeHotspots.delete(id);}}
}
function registerMilestones(){
  memory.run.furthest=Math.max(Number(memory.run.furthest)||0,position);
  if(position>=WORLD_CENTER&&!memory.run.center){
    memory.run.center=true;badges.add('center');$('core-flash').classList.remove('active');void $('core-flash').offsetWidth;$('core-flash').classList.add('active');notify('지구 중심에 도착했어요. 「지구의 심장」 배지를 간직합니다. 이제 반대편을 향해 올라가요.',5600);sound.badge();persist();
  }
  if(position>=WORLD_END-2&&!memory.run.arrived){
    memory.run.arrived=true;badges.add('antipode');memory.journeys[currentRoute.id]={completed:true,arrival:currentRoute.arrival};notify('새로운 하늘을 만났어요. 지구 반대편 도착!',4200);sound.badge();persist();
  }
  if(position>450&&!found.size&&!helperShown){helperShown=true;notify('반짝이는 물건이나 작은 방을 눌러보세요. 흙 묻은 탐험 노트에 기록할 수 있어요.');}
}
function openDiscovery(item){
  focusBeforeDiscovery=document.activeElement;if($('catalog-dialog').open)$('catalog-dialog').close();
  const isNew=!found.has(item.id);found.add(item.id);if(!memory.run.discoveries.includes(item.id))memory.run.discoveries.push(item.id);persist();
  $('discovery-category').textContent=item.category.toUpperCase()+(item.category==='숨겨진 공간'||item.category==='이상한 발견물'?' · 상상 속 발견':'');
  $('discovery-title').textContent=item.title;$('discovery-description').textContent=item.description;const depth=formatDepth(digDepthAt(item.y));$('discovery-location').textContent=(item.y>WORLD_CENTER?'반대편 · ':'내려가는 길 · ')+depth.value+' '+depth.unit;
  $('discovery-saved').textContent=isNew?'✦ 새로운 발견을 도감에 기록했어요.':'이전에 만났던 발견이에요. 다시 보니 반갑네요.';
  const c=$('discovery-art').getContext('2d');c.clearRect(0,0,280,180);c.save();c.translate(140,95);digDrawSprite(c,item,performance.now()/1000,Math.min(1.45,item.category==='숨겨진 공간'?1.4:1.6));c.restore();
  if(!$('discovery-dialog').open)$('discovery-dialog').showModal();if(isNew)sound.discover();updateHud();updateHotspots();
}
$('discovery-close').addEventListener('click',()=>$('discovery-dialog').close());$('discovery-dialog').addEventListener('close',()=>{if(focusBeforeDiscovery?.isConnected)focusBeforeDiscovery.focus({preventScroll:true});});
function renderCatalog(){
  $('catalog-summary').textContent=`발견한 흔적 ${found.size} / ${DIG_FINDS.length} · 아직 만나지 못한 것들은 실루엣으로 남겨두었어요.`;
  $('catalog-tabs').replaceChildren(...DIG_CATEGORIES.map(category=>{const button=document.createElement('button');button.type='button';button.textContent=category;button.setAttribute('aria-pressed',String(category===selectedCategory));button.addEventListener('click',()=>{selectedCategory=category;renderCatalog();});return button;}));
  $('catalog-list').replaceChildren(...DIG_FINDS.filter(item=>selectedCategory==='전체'||item.category===selectedCategory).map(item=>{
    const owned=found.has(item.id),button=document.createElement('button');button.type='button';button.className='catalog-entry';button.disabled=!owned;button.setAttribute('aria-label',owned?item.title:'아직 발견하지 못한 '+item.category);
    const canvas=document.createElement('canvas');canvas.width=150;canvas.height=100;canvas.setAttribute('aria-hidden','true');const c=canvas.getContext('2d');c.translate(75,52);digDrawSprite(c,item,0,item.category==='숨겨진 공간'?.8:1);
    const text=document.createElement('span');text.textContent=owned?item.title:'???';button.append(canvas,text);button.addEventListener('click',()=>openDiscovery(item));return button;
  }));
}
$('catalog-open').addEventListener('click',()=>{renderCatalog();$('catalog-dialog').showModal();});$('catalog-close').addEventListener('click',()=>$('catalog-dialog').close());
function openJourney(){
  const opposite=antipode(currentRoute.lat,currentRoute.lon);$('journey-summary').replaceChildren();
  const title=document.createElement('p');title.className='journey-route';title.textContent=currentRoute.origin+' → '+currentRoute.arrival;
  const stats=document.createElement('p');stats.className='journey-stats';stats.textContent=`${coordinateText(opposite)}\n이번 여정에서 ${memory.run.discoveries.length}개의 발견 앞에 멈췄어요. 전체 여정 ${Math.round(position/WORLD_END*100)}% · 지구 지름 약 12,742 km`;stats.style.whiteSpace='pre-line';$('journey-summary').append(title,stats);
  $('journey-stages').replaceChildren(...DIG_STAGES.map((stage,index)=>{
    const row=document.createElement('div');row.className='journey-stop'+(memory.run.furthest>=stage.start?' passed':'');
    const item=DIG_FINDS.find(find=>find.y>=stage.start&&find.y<stage.end&&(!find.routeType||find.routeType===currentRoute.type))||DIG_FINDS[0];
    const canvas=document.createElement('canvas');canvas.width=100;canvas.height=80;canvas.setAttribute('aria-hidden','true');const c=canvas.getContext('2d');c.translate(50,43);digDrawSprite(c,item,0,item.category==='숨겨진 공간'?.55:.75);
    const copy=document.createElement('div'),heading=document.createElement('b'),note=document.createElement('small');heading.textContent=String(index+1).padStart(2,'0')+' · '+stage.label;note.textContent=stage.id==='arrival'&&currentRoute.type!=='ocean'?'뿌리 너머에서 새로운 땅의 햇빛을 만났어요.':stage.blurb;copy.append(heading,note);row.append(canvas,copy);return row;
  }));
  $('badges').replaceChildren(...[['center','◈','지구의 심장'],['antipode','◎','반대편의 하늘']].map(([id,mark,label])=>{const card=document.createElement('div');card.className='badge'+(badges.has(id)?'':' locked');const icon=document.createElement('span');icon.textContent=mark;card.append(icon,document.createTextNode(label));return card;}));
  $('journey-dialog').showModal();
}
$('journey-open').addEventListener('click',openJourney);$('results-open').addEventListener('click',openJourney);$('journey-close').addEventListener('click',()=>$('journey-dialog').close());
function openRoutes(){if($('journey-dialog').open)$('journey-dialog').close();$('route-options').replaceChildren(...DIG_ROUTES.map(route=>{
  const button=document.createElement('button');button.type='button';button.className='route-choice';button.setAttribute('aria-pressed',String(route.id===currentRoute.id));const name=document.createElement('b');name.textContent=route.origin+' · '+route.country;
  const note=document.createElement('small');note.textContent=route.description;const point=document.createElement('span');point.textContent='도착 · '+route.arrival+' / '+coordinateText(antipode(route.lat,route.lon));button.append(name,note,point);button.addEventListener('click',()=>startRoute(route));return button;
  }));$('geography-source').href=currentRoute.source;$('route-dialog').showModal();
}
$('route-open').addEventListener('click',openRoutes);$('change-route').addEventListener('click',openRoutes);$('route-close').addEventListener('click',()=>$('route-dialog').close());
function startRoute(route){
  currentRoute=route;memory.run={furthest:0,center:false,arrived:false,discoveries:[]};memory.position=0;position=lastPosition=0;helperShown=false;renderer.setRoute(route);$('origin-label').textContent=route.origin+' · '+route.country;
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();scrollZone.scrollTop=0;renderer.render(0,0,0);updateHud();updateHotspots();persist();
}
$('restart').addEventListener('click',()=>startRoute(currentRoute));
$('sound').addEventListener('click',async()=>{const enabled=await sound.toggle();$('sound').setAttribute('aria-pressed',String(enabled));$('sound').setAttribute('aria-label',enabled?'탐험 소리 끄기':'탐험 소리 켜기');});
scrollZone.addEventListener('scroll',()=>{const range=scrollZone.scrollHeight-scrollZone.clientHeight;position=range?Math.max(0,Math.min(WORLD_END,scrollZone.scrollTop/range*WORLD_END)):0;if(position>WORLD_END-2)position=WORLD_END;registerMilestones();},{passive:true});
const resizeObserver=new ResizeObserver(()=>{const ratio=position/WORLD_END;$('scroll-spacer').style.height=(expedition.clientHeight+SCROLL_DISTANCE)+'px';renderer.resize();scrollZone.scrollTop=ratio*SCROLL_DISTANCE;renderer.render(position,performance.now()/1000,0);updateHotspots();});resizeObserver.observe(expedition);
function animate(ms){
  requestAnimationFrame(animate);if(document.hidden||ms-lastFrame<50)return;
  const delta=Math.abs(position-lastPosition);moving=Math.min(3,delta*.12);lastPosition=position;lastFrame=ms;
  const t=matchMedia('(prefers-reduced-motion: reduce)').matches?0:ms/1000;renderer.render(position,t,moving);updateHotspots();if(moving>.2&&Math.abs(position-lastSoundPosition)>3){sound.digging(moving);lastSoundPosition=position;}
  if(ms-lastHud>110){updateHud();lastHud=ms;}
  if(ms-lastSaved>900){persist();lastSaved=ms;}
}
document.addEventListener('visibilitychange',()=>{sound.apply();persist();});window.addEventListener('pagehide',persist);
$('origin-label').textContent=currentRoute.origin+' · '+currentRoute.country;
const restoredPosition=Math.max(0,Math.min(WORLD_END,Number(memory.position)||0));position=lastPosition=restoredPosition;
$('scroll-spacer').style.height=(expedition.clientHeight+SCROLL_DISTANCE)+'px';scrollZone.scrollTop=restoredPosition/WORLD_END*SCROLL_DISTANCE;
renderer.render(position,0,0);updateHud();updateHotspots();requestAnimationFrame(animate);
