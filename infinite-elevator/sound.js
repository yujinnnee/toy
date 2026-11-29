function liftSound(button){
  let audio,master,noise,bed,ride,notesTimer,enabled=false,loading=false,wantedRoom=null,wantedRide=false;

  function initialise(){
    master=audio.createGain();
    master.gain.value=0;
    master.connect(audio.destination);
    noise=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate);
    const data=noise.getChannelData(0);
    let low=0;
    for(let i=0;i<data.length;i++){
      const white=Math.random()*2-1;
      low=(low+white*.09)/1.09;
      data[i]=white*.51+low*.49;
    }
  }

  function tone(from,to,length,gain,wait=0,type="sine"){
    if(!enabled)return;
    const at=audio.currentTime+wait;
    const voice=audio.createOscillator(),fade=audio.createGain();
    voice.type=type;
    voice.frequency.setValueAtTime(from,at);
    voice.frequency.exponentialRampToValueAtTime(to,at+length);
    fade.gain.setValueAtTime(.0001,at);
    fade.gain.exponentialRampToValueAtTime(gain,at+Math.min(.043,length*.37));
    fade.gain.exponentialRampToValueAtTime(.0001,at+length);
    voice.connect(fade).connect(master);
    voice.start(at);
    voice.stop(at+length+.02);
  }

  function motor(hz,volume,pitch,resonance){
    const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
    const at=audio.currentTime;
    source.buffer=noise;
    source.loop=true;
    filter.type="bandpass";
    filter.frequency.value=hz;
    filter.Q.value=resonance;
    gain.gain.value=0;
    gain.gain.setTargetAtTime(volume,at,.12);
    source.connect(filter).connect(gain).connect(master);
    const voices=[source];
    if(pitch){
      const hum=audio.createOscillator(), level=audio.createGain();
      hum.type="sine";
      hum.frequency.value=pitch;
      level.gain.value=.18;
      hum.connect(level).connect(gain);
      voices.push(hum);
    }
    for(const voice of voices)voice.start();
    return ()=>{
      gain.gain.setTargetAtTime(0,audio.currentTime,.032);
      for(const voice of voices)voice.stop(audio.currentTime+.22);
    };
  }

  function refresh(){
    if(bed)bed();
    if(ride)ride();
    bed=null;
    ride=null;
    clearInterval(notesTimer);
    if(!enabled)return;
    if(wantedRide){
      ride=motor(151,.25,49,.48);
      return;
    }
    if(!wantedRoom)return;
    const room=wantedRoom;
    const [hz,gain,pitch]=room.bed;
    bed=motor(hz,gain,pitch,room.id==="arcade"?1.8:.67);
    let beat=0;
    notesTimer=setInterval(()=>{
      const note=room.notes[beat++%room.notes.length];
      const quiet=["desert","moon","orbit","aquarium"].includes(room.id);
      tone(note,quiet?note*.91:note,.44,quiet?.015:.023,0,room.id==="arcade"?"triangle":"sine");
      if(room.id==="dinos"||room.id==="sakura")tone(note*1.5,note*1.8,.19,.019,.2);
    },2400+hz%1300);
  }

  button.onclick=async()=>{
    if(loading)return;
    if(enabled){
      enabled=false;
    }else{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      loading=true;
      try{
        audio ||= new Audio();
        await audio.resume();
        if(!master)initialise();
        enabled=true;
      }catch{
        enabled=false;
      }finally{
        loading=false;
      }
    }
    if(master)master.gain.setTargetAtTime(enabled?1:0,audio.currentTime,.042);
    refresh();
    button.setAttribute("aria-pressed",String(enabled));
    button.setAttribute("aria-label",enabled?"소리 끄기":"소리 켜기");
    drawLiftIcon(button.firstElementChild,enabled?"sound":"mute");
    if(enabled)tone(585,585,.13,.038);
  };
  return {
    set(room,moving){
      if(wantedRoom===room && wantedRide===moving)return;
      wantedRoom=room;
      wantedRide=moving;
      refresh();
    },
    key(){tone(495,485,.10,.043);},
    door(open){tone(open?138:173,open?184:107,.42,.075,0,"triangle");},
    chime(){
      tone(698,698,.53,.09);
      tone(1047,1047,.45,.058,.126);
    },
    touch(room){
      const foley=room.id==="arcade"||room.id==="toys"?"triangle":"sine";
      room.notes.forEach((hz,i)=>tone(hz,room.id==="cats"?hz*.85:hz,.23+i*.06,.054-i*.01,i*.083,foley));
    }
  };
}
