class DigSound {
  constructor(){this.context=null;this.enabled=false;this.stage='soil';this.moving=0;this.lastDig=0;this.timer=null;}
  async toggle(){
    if(!this.context){
      const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;
      const c=this.context=new Audio();this.master=c.createGain();this.master.gain.value=0;this.master.connect(c.destination);
      this.buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const samples=this.buffer.getChannelData(0);let brown=0;
      for(let n=0;n<samples.length;n++){brown=(brown+(Math.random()*2-1)*.025)/1.02;samples[n]=brown*2;}
      const noise=c.createBufferSource();noise.buffer=this.buffer;noise.loop=true;this.filter=c.createBiquadFilter();this.filter.type='lowpass';this.filter.frequency.value=400;this.ambient=c.createGain();this.ambient.gain.value=.012;noise.connect(this.filter).connect(this.ambient).connect(this.master);noise.start();
      this.timer=setInterval(()=>this.ambience(),1500);
    }
    try{await this.context.resume();}catch{return false;}
    this.enabled=!this.enabled;this.apply();return this.enabled;
  }
  apply(){if(!this.context)return;const t=this.context.currentTime;this.master.gain.setTargetAtTime(this.enabled&&!document.hidden?.65:0,t,.18);const hot=['mantle','core'].includes(this.stage);this.filter.frequency.setTargetAtTime(hot?180:this.stage==='arrival'?700:380,t,.5);this.ambient.gain.setTargetAtTime(hot?.065:this.stage==='city'?.035:.016,t,.5);}
  setStage(stage){if(this.stage===stage)return;this.stage=stage;this.apply();}
  tone(frequency,duration=.2,volume=.025,type='sine',slide=frequency){
    if(!this.enabled||!this.context||document.hidden)return;const c=this.context,osc=c.createOscillator(),gain=c.createGain(),now=c.currentTime;
    osc.type=type;osc.frequency.setValueAtTime(frequency,now);osc.frequency.exponentialRampToValueAtTime(Math.max(25,slide),now+duration);gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(volume,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);osc.connect(gain).connect(this.master);osc.start();osc.stop(now+duration+.02);
  }
  rustle(duration=.12,volume=.11){
    if(!this.enabled||!this.context||document.hidden)return;const c=this.context,source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),now=c.currentTime;source.buffer=this.buffer;source.loop=true;filter.type='bandpass';filter.frequency.value=this.stage==='core'?300:1000;filter.Q.value=.6;gain.gain.setValueAtTime(volume,now);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);source.connect(filter).connect(gain).connect(this.master);source.start(now,Math.random());source.stop(now+duration+.02);
  }
  digging(speed){if(performance.now()-this.lastDig<170||speed<.3)return;this.lastDig=performance.now();this.rustle(.09,Math.min(.16,.035+speed*.02));}
  discover(){this.tone(660,.24,.025,'triangle');setTimeout(()=>this.tone(880,.32,.017,'sine'),95);}
  badge(){[261.6,329.6,392,523.2].forEach((f,n)=>setTimeout(()=>this.tone(f,.7,.018,'triangle'),n*130));}
  ambience(){
    if(!this.enabled||document.hidden)return;
    if(this.stage==='soil'&&Math.random()<.5)this.tone(950,.13,.006,'sine',1350);
    if(['cavern','return'].includes(this.stage)){this.tone(600+Math.random()*300,.12,.012,'sine',310);}
    if(this.stage==='city'&&Math.random()<.45)this.tone(90,.5,.006,'triangle',65);
    if(this.stage==='core')this.tone(130+Math.random()*80,.7,.008,'sine');
    if(this.stage==='arrival')this.tone(670,.25,.005,'sine',950);
  }
}
