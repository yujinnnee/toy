class FinlandSound {
  constructor(){this.context=null;this.muted=true;this.fireOn=true;this.weatherWind=.35;this.volumes={wind:.32,fire:.38,cloth:.45,drink:.4,room:.22};this.channels={};this.crackleTimer=null;}
  async start(){
    if(!this.context){
      const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;
      this.context=new Audio();const c=this.context;
      this.master=c.createGain();this.master.gain.value=0;this.master.connect(c.destination);
      for(const name of Object.keys(this.volumes)){const gain=c.createGain();gain.gain.value=this.volumes[name];gain.connect(this.master);this.channels[name]=gain;}
      this.noiseBuffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate);const samples=this.noiseBuffer.getChannelData(0);let brown=0;
      for(let n=0;n<samples.length;n++){brown=(brown+(Math.random()*2-1)*.025)/1.015;samples[n]=brown*3.1;}
      const cross=1024;for(let n=0;n<cross;n++){const mix=n/cross;samples[samples.length-cross+n]=samples[samples.length-cross+n]*(1-mix)+samples[n]*mix;}
      const wind=c.createBufferSource();wind.buffer=this.noiseBuffer;wind.loop=true;const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=650;this.windGain=c.createGain();this.windGain.gain.value=.08;wind.connect(filter).connect(this.windGain).connect(this.channels.wind);wind.start();
      const room=c.createOscillator();room.type='sine';room.frequency.value=88;const roomGain=c.createGain();roomGain.gain.value=.009;room.connect(roomGain).connect(this.channels.room);room.start();
      this.crackleTimer=setInterval(()=>{if(!this.muted&&this.fireOn&&!document.hidden&&Math.random()<.35)this.noise('fire',.02+Math.random()*.09,.07,800+Math.random()*1200);},230);
    }
    try{await this.context.resume();return true;}catch{return false;}
  }
  async toggle(){if(!await this.start())return false;this.muted=!this.muted;this.apply();return !this.muted;}
  apply(){if(!this.context)return;const c=this.context,t=c.currentTime;this.master.gain.setTargetAtTime(this.muted||document.hidden?0:.6,t,.16);for(const [key,gain] of Object.entries(this.channels))gain.gain.setTargetAtTime(this.volumes[key],t,.12);this.windGain.gain.setTargetAtTime(.035+this.weatherWind*.14,t,.8);}
  volume(name,value){if(name in this.volumes){this.volumes[name]=Math.max(0,Math.min(1,value));this.apply();}}
  setWeather(wind){this.weatherWind=wind;this.apply();}
  setFire(on){this.fireOn=on;}
  noise(channel,duration,volume,frequency){
    if(!this.context||this.muted)return;const c=this.context,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noiseBuffer;s.loop=true;f.type='bandpass';f.frequency.value=frequency;f.Q.value=.6;const now=c.currentTime;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(volume,now+.015);g.gain.exponentialRampToValueAtTime(.0001,now+duration);s.connect(f).connect(g).connect(this.channels[channel]);s.start(now,Math.random());s.stop(now+duration+.03);
  }
  cloth(){this.noise('cloth',.32,.14,1350);}
  drink(){
    if(!this.context||this.muted)return;this.noise('drink',.35,.15,700);const c=this.context,osc=c.createOscillator(),gain=c.createGain(),now=c.currentTime;osc.frequency.setValueAtTime(180,now);osc.frequency.exponentialRampToValueAtTime(95,now+.28);gain.gain.setValueAtTime(.025,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.3);osc.connect(gain).connect(this.channels.drink);osc.start();osc.stop(now+.32);
  }
  click(){this.noise('cloth',.06,.045,1500);}
}
