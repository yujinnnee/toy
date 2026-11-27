'use strict'

let audio
const notes = {
  coin: [1050, 1490],
  turn: [190, 270, 330, 430],
  drop: [350, 210, 280],
  open: [523, 659, 784],
  secret: [523, 659, 784, 1047, 1318],
}

function playSound(kind) {
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume().catch(() => {})
    notes[kind].forEach((frequency, index) => {
      if (!audio) return
      const start = audio.currentTime + index * .065
      const tone = audio.createOscillator()
      const volume = audio.createGain()
      tone.type = kind === 'turn' ? 'triangle' : 'sine'
      tone.frequency.value = frequency
      volume.gain.setValueAtTime(.001, start)
      volume.gain.exponentialRampToValueAtTime(.12, start + .012)
      volume.gain.exponentialRampToValueAtTime(.001, start + .13)
      tone.connect(volume).connect(audio.destination)
      tone.start(start)
      tone.stop(start + .14)
    })
  } catch {
    // Audio support is optional.
  }
}
