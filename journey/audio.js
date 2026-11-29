window.journeyAudio = (toggle, ambience) => {
  let ctx, scene, bed, timer, enabled = false;

  function tone(hz, duration, volume = .12, type = "sine", delay = 0, end = hz) {
    if (!enabled) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const time = ctx.currentTime + delay;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(hz, time);
    oscillator.frequency.exponentialRampToValueAtTime(end, time + duration);
    gain.gain.setValueAtTime(.001, time);
    gain.gain.exponentialRampToValueAtTime(volume, time + .012);
    gain.gain.exponentialRampToValueAtTime(.001, time + duration);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(time);
    oscillator.stop(time + duration);
  }

  const sounds = {
    click: [[560,.10,.08,"triangle"]],
    step: [[127,.07,.033,"triangle",0,63]],
    sizzle: [[390,.18,.05,"sawtooth",0,190],[570,.1,.034,"triangle",.08,376]],
    ready: [[620,.17,.09,"triangle"],[825,.2,.081,"sine",.13],[1010,.26,.07,"sine",.25]],
    coin: [[1420,.18,.13,"sine"],[2180,.24,.08,"sine",.045]],
    bill: [[120,.16,.12,"triangle",0,240]],
    vend: [[96,.5,.15,"triangle",0,64],[520,.12,.12,"sine",.42],[780,.25,.1,"sine",.54]],
    paper: [[280,.16,.08,"sawtooth",0,140]],
    bite: [[280,.11,.12,"triangle",0,120],[405,.1,.09,"sine",.06]],
    photo: [[125,.06,.13,"square"],[220,.1,.09,"triangle",.09]],
    gacha: [[440,.2],[659,.2,.10,"triangle",.12],[880,.28,.1,"sine",.24]],
    ramen: [[335,.18],[500,.16,.08,"triangle",.12]],
    shop: [[680,.13],[906,.24,.08,"sine",.09]],
    boat: [[128,.48,.09,"triangle",0,96]],
    sauce: [[420,.2,.12,"sine",0,160]]
  };

  function clearBed() {
    if (bed) bed.stop();
    bed = null;
    clearInterval(timer);
  }

  function setScene(next) {
    scene = next;
    clearBed();
    if (!enabled || !scene) return;
    const train = scene === "train";
    const rain = scene === "rain";
    const water = scene === "water" || scene === "boat";
    const source = ctx.createBufferSource();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let sample = 0;
    for (let i = 0; i < data.length; i++) {
      const noise = Math.random() * 2 - 1;
      sample = (sample + noise * .05) / 1.05;
      const wave = .7 + Math.sin(i / data.length * Math.PI * 4) * .22;
      data[i] = rain ? sample * .45 + noise * .16 : water ? (sample * .77 + noise * .065) * wave : sample;
    }
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = train ? 245 : rain ? 2850 : water ? 960 : 730;
    const volume = ctx.createGain();
    volume.gain.value = train ? .37 : rain ? .32 : .22;
    source.buffer = buffer;
    source.loop = true;
    source.connect(filter).connect(volume).connect(ctx.destination);
    source.start();
    bed = source;
    timer = setInterval(() => {
      if (train) {
        tone(92,.085,.055,"triangle",0,42);
        tone(80,.09,.044,"triangle",.13,41);
      } else if (rain) {
        tone(690 + Math.random() * 530,.095,.023,"sine",0,440);
      } else if (scene === "boat") {
        tone(98,.62,.035,"triangle",0,74);
      } else if (water) {
        tone(245 + Math.random() * 115,.18,.014,"sine",0,145);
      } else {
        tone(120 + Math.random() * 100,.45,.018,"triangle",0,110);
      }
    }, train ? 640 : 2100);
  }

  toggle.addEventListener("click", async () => {
    if (enabled) {
      enabled = false;
      clearBed();
    } else {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      ctx ||= new AudioContext();
      await ctx.resume();
      enabled = true;
      setScene(scene ?? ambience);
      tone(620, .14);
    }
    toggle.setAttribute("aria-pressed", String(enabled));
    toggle.dataset.on = String(enabled);
    toggle.setAttribute("aria-label", enabled ? "소리 끄기" : "소리 켜기");
  });
  return { play(name) { sounds[name]?.forEach(args => tone(...args)); }, setScene };
};

window.journeyStore = (key, fallback) => ({
  read() {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  write(value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Keep the current session playable. */ }
  }
});
