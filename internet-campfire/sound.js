function campAudio(levels,firstPlace){
  const buses=new Map();
  let context,master,tape,fireBed,natureBed,environmentTimer,place=firstPlace,enabled=false,starting=false;
  let nextCrackle=0,lastMix=0;

  function initialise(){
    master=context.createGain();
    master.gain.value=0;
    master.connect(context.destination);
    for(const [id] of channels){
      const node=context.createGain();
      node.gain.value=levels[id];
      node.connect(master);
      buses.set(id,node);
    }
    const sampleRate=context.sampleRate;
    tape=context.createBuffer(1,sampleRate*9,sampleRate);
    const data=tape.getChannelData(0);
    let pink=0, deep=0;
    for(let i=0;i<data.length;i++){
      const white=Math.random()*2-1;
      pink=(pink+white*.193)/1.193;
      deep=(deep+white*.019)/1.019;
      data[i]=white*.47+pink*.83+deep*.95;
    }
  }

  function sweep(id,from,to,seconds,amp,delay=0,shape="sine"){
    if(!enabled)return;
    const start=context.currentTime+delay;
    const voice=context.createOscillator(),fade=context.createGain();
    voice.type=shape;
    voice.frequency.setValueAtTime(from,start);
    voice.frequency.exponentialRampToValueAtTime(to,start+seconds);
    fade.gain.setValueAtTime(.0001,start);
    fade.gain.exponentialRampToValueAtTime(amp,start+Math.min(.048,seconds*.42));
    fade.gain.exponentialRampToValueAtTime(.0001,start+seconds);
    voice.connect(fade).connect(buses.get(id));
    voice.start(start);
    voice.stop(start+seconds+.014);
  }

  function rustle(id,from,to,length,amp,delay=0,filter="bandpass"){
    if(!enabled)return;
    const start=context.currentTime+delay, source=context.createBufferSource(),band=context.createBiquadFilter(),fade=context.createGain();
    source.buffer=tape;
    band.type=filter;
    band.frequency.setValueAtTime(from,start);
    band.frequency.exponentialRampToValueAtTime(to,start+length);
    band.Q.value=.58;
    fade.gain.setValueAtTime(.0001,start);
    fade.gain.exponentialRampToValueAtTime(amp,start+Math.min(length*.40,.15));
    fade.gain.exponentialRampToValueAtTime(.0001,start+length);
    source.connect(band).connect(fade).connect(buses.get(id));
    source.start(start,Math.random()*5);
    source.stop(start+length+.017);
  }

  function bed(id,hz,amp,type="lowpass",swell=0,period=1){
    const at=context.currentTime;
    const source=context.createBufferSource(), band=context.createBiquadFilter(),gain=context.createGain(), gate=context.createGain();
    source.buffer=tape;
    source.loop=true;
    band.type=type;
    band.frequency.value=hz;
    band.Q.value=.59;
    gate.gain.value=0;
    gate.gain.setTargetAtTime(1,at,.18);
    gain.gain.value=amp;
    source.connect(band).connect(gain).connect(gate).connect(buses.get(id));
    const stops=[source];
    if(swell){
      const lfo=context.createOscillator(),depth=context.createGain();
      lfo.type="sine";
      lfo.frequency.value=1/period;
      depth.gain.value=swell;
      lfo.connect(depth).connect(gain.gain);
      stops.push(lfo);
    }
    for(const node of stops)node.start();
    return {gain,stop(){
      const time=context.currentTime;
      gate.gain.setTargetAtTime(0,time,.046);
      for(const node of stops)node.stop(time+.23);
    }};
  }

  function stopNature(){
    natureBed?.stop();
    natureBed=null;
    clearInterval(environmentTimer);
  }

  function enterNature(){
    stopNature();
    if(!enabled)return;
    const {air,texture}=place;
    const mix={
      insects:[.095,"lowpass",.030,7.6],
      ripples:[.12,"lowpass",.065,5.9],
      snow:[.135,"lowpass",.075,8.6],
      waves:[.28,"lowpass",.24,6.4],
      sand:[.17,"bandpass",.98*.13,8.1],
      rain:[.25,"bandpass",.09,9.1]
    }[texture];
    natureBed=bed("nature",air,...mix);
    environmentTimer=setInterval(()=>{
      if(texture==="insects"){
        const hz=1100+Math.random()*680;
        for(let i=0;i<3;i++){
          sweep("nature",hz,hz*1.12,.12,.023,i*.118);
          rustle("nature",hz*1.6,hz*1.7,.08,.015,i*.118);
        }
      }else if(texture==="rain"){
        for(let i=0;i<5;i++){
          const hz=1100+Math.random()*1600;
          rustle("nature",hz,hz*.58,.16,.058,i*.17+Math.random()*.3,"highpass");
        }
      }else if(texture==="ripples"){
        rustle("nature",530,270,1.06,.093,0,"lowpass");
      }else if(texture==="snow" || texture==="sand"){
        rustle("nature",air*.83,air*1.48,1.24,.082,0,"bandpass");
      }
    },texture==="rain"?1030:2400);
  }

  const effects={
    match(){
      rustle("match",2650,750,.27,.33,0,"highpass");
      sweep("match",740,405,.15,.044,.08,"triangle");
    },
    kindle(){
      rustle("match",950,430,.66,.21,0,"lowpass");
      rustle("fire",2600,1850,.15,.16,.18,"highpass");
    },
    wood(){
      rustle("wood",480,225,.34,.38,0,"lowpass");
      sweep("wood",125,67,.28,.092,0,"triangle");
      rustle("wood",1180,910,.15,.22,.12);
    },
    fan(){
      rustle("fan",900,440,.45,.29,0,"bandpass");
      rustle("fan",610,410,.37,.17,.19,"bandpass");
    },
    water(){
      rustle("water",1740,980,1.09,.414,0,"bandpass");
      rustle("water",650,110,.65,.2,.08,"lowpass");
      rustle("water",3200,950,.76,.29,.15,"highpass");
    },
    skewer(){
      rustle("snack",1800,1280,.17,.13,0);
      sweep("snack",310,455,.14,.038);
    },
    bite(){
      rustle("snack",1240,700,.21,.19,0,"lowpass");
      rustle("snack",1740,865,.19,.12,.14);
    },
    pot(){
      sweep("kettle",892,791,.28,.056);
      rustle("kettle",690,480,.33,.11,.04);
    },
    boil(){
      rustle("kettle",880,1600,1.08,.096,0);
      sweep("kettle",771,823,.57,.023,.16);
    },
    pour(){
      rustle("cup",1150,870,1.12,.25,0,"bandpass");
      rustle("cup",650,900,.52,.17,.46);
    },
    sip(){
      rustle("cup",680,415,.44,.16,0);
      sweep("cup",200,155,.18,.041,.2);
    },
    lantern(){
      sweep("lantern",693,438,.16,.06,0,"triangle");
      rustle("lantern",2350,1500,.106,.13,.018);
    }
  };

  return {
    get on(){return enabled;},
    async toggle(){
      if(starting)return enabled;
      if(enabled){
        enabled=false;
        master.gain.setTargetAtTime(0,context.currentTime,.04);
        stopNature();
        fireBed?.stop();
        fireBed=null;
        return false;
      }
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return false;
      starting=true;
      try{
        context ||= new Audio();
        await context.resume();
        if(!master)initialise();
        enabled=true;
        master.gain.setTargetAtTime(1,context.currentTime,.07);
        fireBed=bed("fire",1100,0,"lowpass");
        enterNature();
      }catch{
        enabled=false;
      }finally{
        starting=false;
      }
      return enabled;
    },
    set(id,value){
      levels[id]=value;
      if(buses.has(id))buses.get(id).gain.setTargetAtTime(value,context.currentTime,.04);
    },
    place(next){
      if(place===next)return;
      place=next;
      enterNature();
    },
    rumble(heat,t){
      if(!enabled)return;
      if(t-lastMix>.09){
        lastMix=t;
        fireBed.gain.gain.setTargetAtTime(heat*.285,context.currentTime,.095);
      }
      if(heat<.12 || t<nextCrackle)return;
      nextCrackle=t+.15+Math.random()*.55/(.4+heat);
      const pitch=1430+Math.random()*2300;
      const amp=(.095+Math.random()*.25)*Math.min(1,heat+.15);
      rustle("fire",pitch,pitch*.51,.044+Math.random()*.102,amp,0,"highpass");
      if(Math.random()<.3)rustle("fire",480,190,.13,amp*.98,0,"lowpass");
    },
    play(id){effects[id]?.();}
  };
}
