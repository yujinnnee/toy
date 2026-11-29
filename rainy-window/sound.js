function rainySound(firstScene,firstRain){
  let audio,master,buffer,rainBed,natureBed,rainFilter,rainGain,hits,enabled=false,starting=false;
  let scene=firstScene,rain=firstRain,open=0,last=0;

  function noiseNode(hz,type,level,loop){
    const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
    source.buffer=buffer;
    source.loop=loop;
    filter.type=type;
    filter.frequency.value=hz;
    filter.Q.value=.57;
    gain.gain.value=level;
    source.connect(filter).connect(gain).connect(master);
    return {source,filter,gain};
  }

  function dust(hz,to,length,level,offset=0){
    if(!enabled)return;
    const when=audio.currentTime+offset;
    const {source,filter,gain}=noiseNode(hz,"bandpass",.0001,false);
    filter.frequency.setValueAtTime(hz,when);
    filter.frequency.exponentialRampToValueAtTime(to,when+length);
    gain.gain.setValueAtTime(.0001,when);
    gain.gain.exponentialRampToValueAtTime(level,when+Math.min(.089,length*.28));
    gain.gain.exponentialRampToValueAtTime(.0001,when+length);
    source.start(when,Math.random()*5);
    source.stop(when+length+.014);
  }

  function initialise(){
    master=audio.createGain();
    master.gain.value=0;
    master.connect(audio.destination);
    buffer=audio.createBuffer(1,audio.sampleRate*10,audio.sampleRate);
    const data=buffer.getChannelData(0);
    let pink=0,soft=0;
    for(let i=0;i<data.length;i++){
      const white=Math.random()*2-1;
      pink=(pink+white*.16)/1.16;
      soft=(soft+white*.028)/1.028;
      data[i]=white*.5+pink*.94+soft*.8;
    }
  }

  function environment(){
    const at=audio.currentTime;
    if(natureBed){
      natureBed.gain.gain.setTargetAtTime(0,at,.044);
      natureBed.source.stop(at+.22);
      natureBed.waves?.stop(at+.22);
    }
    const ocean=scene.id==="hotel",forest=scene.id==="forest";
    natureBed=noiseNode(scene.air,forest?"bandpass":"lowpass",0,true);
    natureBed.gain.gain.setTargetAtTime(ocean?.167:forest?.101:.074,at,.19);
    if(ocean||forest){
      const waves=audio.createOscillator(), tide=audio.createGain();
      waves.frequency.value=ocean?.159:.128;
      tide.gain.value=ocean?.126:.069;
      waves.connect(tide).connect(natureBed.gain.gain);
      waves.start();
      natureBed.waves=waves;
    }
    natureBed.source.start();
  }

  function activate(){
    const soft=noiseNode(900,"lowpass",0,true);
    rainBed=soft.source;rainFilter=soft.filter;rainGain=soft.gain;
    rainBed.start();
    environment();
    hits=setInterval(()=>{
      if(Math.random()>(.69+rain.volume*.21))return;
      const pitch=1050+Math.random()*1650;
      dust(pitch,pitch*.62,.115+Math.random()*.19,(.024+rain.volume*.047)*(.53+open*.56));
      if(rain.volume>.9 && Math.random()<.48){
        dust(pitch*1.08,pitch*.82,.13,.048*(.54+open*.45),.135);
      }
    },195);
  }

  return {
    get on(){return enabled;},
    async toggle(){
      if(starting)return enabled;
      if(enabled){
        const at=audio.currentTime;
        enabled=false;
        master.gain.setTargetAtTime(0,at,.045);
        rainBed.stop(at+.23);
        natureBed.source.stop(at+.23);
        natureBed.waves?.stop(at+.23);
        natureBed=null;
        clearInterval(hits);
        return false;
      }
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return false;
      starting=true;
      try{
        audio ||= new Audio();
        await audio.resume();
        if(!master)initialise();
        enabled=true;
        master.gain.setTargetAtTime(1,audio.currentTime,.13);
        activate();
      }catch{
        enabled=false;
      }finally{
        starting=false;
      }
      return enabled;
    },
    place(value){
      if(scene===value)return;
      scene=value;
      if(enabled)environment();
    },
    mix(nextRain,amount,t){
      rain=nextRain;
      open=amount;
      if(!enabled || t-last<.08)return;
      last=t;
      const now=audio.currentTime;
      rainFilter.frequency.setTargetAtTime(750+open*2790,now,.12);
      rainGain.gain.setTargetAtTime(rain.volume*(.235+open*.37),now,.14);
    },
    thunder(){
      dust(290,82,2.5,.26*(.61+open*.28),.62);
      dust(160,54,3.3,.288*(.63+open*.22),.88);
    }
  };
}
