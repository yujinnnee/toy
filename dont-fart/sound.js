function timingSound(button){
  let audio,bus,noise,voice,volume,filter,movement,enabled=false,loading=false;
  function build(){
    bus=audio.createGain();
    bus.gain.value=0;
    bus.connect(audio.destination);
    noise=audio.createBuffer(1,Math.floor(audio.sampleRate*3),audio.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    voice=audio.createOscillator();
    voice.type="sawtooth";
    filter=audio.createBiquadFilter();
    filter.type="lowpass";
    filter.frequency.value=290;
    volume=audio.createGain();
    volume.gain.value=0;
    voice.connect(filter).connect(volume).connect(bus);
    voice.start();
  }

  function tone(from,to,duration,gain,delay=0,shape="triangle"){
    if(!enabled)return;
    const at=audio.currentTime+delay;
    const note=audio.createOscillator(), fade=audio.createGain();
    note.type=shape;
    note.frequency.setValueAtTime(from,at);
    note.frequency.exponentialRampToValueAtTime(to,at+duration);
    fade.gain.setValueAtTime(.0001,at);
    fade.gain.exponentialRampToValueAtTime(gain,at+Math.min(.035,duration*.45));
    fade.gain.exponentialRampToValueAtTime(.0001,at+duration);
    note.connect(fade).connect(bus);
    note.start(at);
    note.stop(at+duration+.01);
  }

  function wash(hz,length,gain,delay=0,mode="bandpass",pitch=hz){
    if(!enabled)return;
    const time=audio.currentTime+delay;
    const source=audio.createBufferSource(),f=audio.createBiquadFilter(),fade=audio.createGain();
    source.buffer=noise;
    f.type=mode;
    f.frequency.setValueAtTime(hz,time);
    f.frequency.exponentialRampToValueAtTime(pitch,time+length);
    fade.gain.setValueAtTime(.0001,time);
    fade.gain.exponentialRampToValueAtTime(gain,time+Math.min(length*.4,.16));
    fade.gain.exponentialRampToValueAtTime(.0001,time+length);
    source.connect(f).connect(fade).connect(bus);
    source.start(time,Math.random()*.3);
    source.stop(time+length+.01);
  }

  function update(active,who,held,now){
    if(!enabled)return;
    if(active===0 && movement===0)return;
    movement=active;
    const at=audio.currentTime;
    if(!active){
      volume.gain.setTargetAtTime(0,at,.025);
      return;
    }
    const notes=[74,98,81,112,91];
    const pitch=notes[who]+Math.sin(now*13)*10+Math.sin(held*8)*12-active*.23;
    voice.frequency.setTargetAtTime(Math.max(34,pitch),at,.028);
    filter.frequency.setTargetAtTime(216+active*8,at,.04);
    volume.gain.setTargetAtTime(.019+active*.0009,at,.038);
  }

  button.onclick=async()=>{
    if(loading)return;
    if(enabled){
      update(0,0,0,0);
      enabled=false;
    }else{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      loading=true;
      try{
        audio ||= new Audio();
        await audio.resume();
        if(!bus)build();
        enabled=true;
      }catch{
        enabled=false;
      }finally{
        loading=false;
      }
    }
    if(bus)bus.gain.setTargetAtTime(enabled?1:0,audio.currentTime,.025);
    button.setAttribute("aria-pressed",String(enabled));
    button.setAttribute("aria-label",enabled?"소리 끄기":"소리 켜기");
    drawIcon(button.firstElementChild,enabled?"sound":"mute");
    if(enabled)tone(510,480,.13,.034);
  };

  return {
    update,
    cue(cue){
      const length=cue.end-cue.start;
      switch(cue.id){
        case "train":
          wash(330,length,.28,0,"lowpass",190);
          tone(63,44,length,.065,0,"sine");
          for(let i=0;i<5;i++)wash(410,.16,.075,.18+i*.41);
          break;
        case "announce":
          tone(660,620,.17,.056);
          tone(814,812,.18,.045,.15);
          for(let i=0;i<5;i++){
            tone(173+i*7,147,.21,.045,.4+i*.24);
            wash(1240,.18,.052,.4+i*.24,"bandpass",790);
          }
          break;
        case "doors":
          wash(510,length*.77,.15,0,"bandpass",310);
          tone(103,52,.24,.068,length*.53);
          wash(880,.13,.09,length*.59);
          break;
        case "action":
          wash(270,length,.35,0,"lowpass",180);
          tone(107,42,length*.88,.124,0,"triangle");
          wash(865,.56,.16,.25);
          wash(774,.65,.13,.82);
          break;
        case "laugh":
          for(let i=0;i<6;i++){
            tone(374+i%3*71,185,.16,.051,i*.17,"triangle");
            wash(1150,.14,.048,i*.175);
          }
          break;
        case "talk":
          for(let i=0;i<5;i++){
            tone(136+i%3*22,148,.26,.043,i*.24);
            wash(1150,.19,.029,i*.26,"bandpass",670);
          }
          break;
        case "clap":
          for(let i=0;i<11;i++)wash(1300+i%4*225,.109,.153,i*.125,"highpass",930);
          break;
        case "cough":
          wash(570,.34,.2,.02,"bandpass",330);
          wash(520,.33,.145,.37,"bandpass",300);
          break;
        case "chime":
          tone(659,659,.46,.082,0,"sine");
          tone(988,988,.51,.07,.22,"sine");
          break;
        case "paper":
          wash(1740,.46,.075,.06,"highpass",800);
          wash(1140,.23,.037,.49,"bandpass",730);
          break;
        case "chair":
          wash(525,length*.89,.166,0,"bandpass",370);
          tone(383,129,length*.78,.061,0,"triangle");
          break;
      }
    },
    finish(win){
      if(win){
        for(const [i,hz] of [489,612,727,979].entries())tone(hz,hz,.25,.068,i*.104,"sine");
      }else{
        tone(234,93,.32,.084);
        tone(168,65,.4,.078,.18);
      }
    }
  };
}
