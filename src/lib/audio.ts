/* Synthesized sound. No assets, no download: every cue is built from
   oscillators and filtered noise at play time. */

export type Sfx =
  | 'ui' | 'card' | 'attack' | 'hit' | 'bigHit' | 'block'
  | 'heal' | 'draw' | 'infinite' | 'ascend' | 'win' | 'lose' | 'turn'

const KEY = 'cc_muted_v1'

function storedMuted(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

let muted = storedMuted()
let ctx: AudioContext | null = null
let master: GainNode | null = null
let analyser: AnalyserNode | null = null
let noiseBuffer: AudioBuffer | null = null
let music: (() => void) | null = null

function outputLevel(): number {
  if (!analyser) return 0
  const buf = new Float32Array(analyser.fftSize)
  analyser.getFloatTimeDomainData(buf)
  let sum = 0
  for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
  return Math.sqrt(sum / buf.length)
}

function makeNoise(c: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer
  const len = Math.floor(c.sampleRate * 0.7)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  noiseBuffer = buf
  return buf
}

/** Must be called from a user gesture before anything is audible. */
export function initAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  }
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  ctx = new Ctor()
  master = ctx.createGain()
  master.gain.value = muted ? 0 : 1
  analyser = ctx.createAnalyser()
  analyser.fftSize = 2048
  analyser.smoothingTimeConstant = 0.6
  master.connect(analyser)
  analyser.connect(ctx.destination)

  if ((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV) {
    window.__ccAudio = { level: outputLevel, state: () => ctx?.state }
  }
  return ctx
}

export function isMuted(): boolean {
  return muted
}

export function setMuted(next: boolean): void {
  muted = next
  try {
    localStorage.setItem(KEY, next ? '1' : '0')
  } catch {
    /* storage can be unavailable; the mute still applies this session */
  }
  if (ctx && master) master.gain.setTargetAtTime(next ? 0 : 1, ctx.currentTime, 0.05)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('cc:sound', { detail: next }))
  }
}

export function toggleMuted(): boolean {
  setMuted(!muted)
  return muted
}

interface ToneOpts {
  type?: OscillatorType
  gain?: number
  slideTo?: number
  delay?: number
  attack?: number
  detune?: number
}

function tone(freq: number, dur: number, opts: ToneOpts = {}) {
  if (!ctx || !master || muted) return
  const t0 = ctx.currentTime + (opts.delay ?? 0)
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = opts.type ?? 'sine'
  osc.frequency.setValueAtTime(freq, t0)
  if (opts.detune) osc.detune.setValueAtTime(opts.detune, t0)
  if (opts.slideTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.slideTo), t0 + dur)
  }
  const peak = Math.max(0.0003, opts.gain ?? 0.15)
  const attack = opts.attack ?? 0.006
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.exponentialRampToValueAtTime(peak, t0 + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(gain)
  gain.connect(master)
  osc.start(t0)
  osc.stop(t0 + dur + 0.03)
}

function noise(
  dur: number,
  opts: { gain?: number; freq?: number; type?: BiquadFilterType; slideTo?: number; delay?: number } = {},
) {
  if (!ctx || !master || muted) return
  const t0 = ctx.currentTime + (opts.delay ?? 0)
  const src = ctx.createBufferSource()
  src.buffer = makeNoise(ctx)
  const filter = ctx.createBiquadFilter()
  filter.type = opts.type ?? 'bandpass'
  filter.frequency.setValueAtTime(opts.freq ?? 1400, t0)
  filter.Q.value = 0.9
  if (opts.slideTo) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.slideTo), t0 + dur)
  }
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(opts.gain ?? 0.12, t0)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(filter)
  filter.connect(gain)
  gain.connect(master)
  src.start(t0)
  src.stop(t0 + dur + 0.02)
}

export function playSfx(name: Sfx): void {
  if (!ctx || !master || muted) return
  switch (name) {
    case 'ui':
      tone(720, 0.05, { type: 'triangle', gain: 0.05 })
      break
    case 'card':
      noise(0.14, { gain: 0.09, freq: 2600, type: 'highpass' })
      tone(300, 0.12, { type: 'triangle', gain: 0.06 })
      break
    case 'attack':
      tone(240, 0.26, { type: 'sawtooth', gain: 0.09, slideTo: 70 })
      noise(0.2, { gain: 0.07, freq: 900, slideTo: 300 })
      break
    case 'hit':
      tone(130, 0.24, { gain: 0.3, slideTo: 48 })
      noise(0.18, { gain: 0.15, freq: 1300, slideTo: 400 })
      break
    case 'bigHit':
      tone(95, 0.5, { gain: 0.36, slideTo: 32 })
      tone(60, 0.55, { gain: 0.26, slideTo: 28 })
      noise(0.4, { gain: 0.2, freq: 900, slideTo: 160, type: 'lowpass' })
      break
    case 'block':
      tone(1100, 0.09, { type: 'square', gain: 0.05 })
      noise(0.07, { gain: 0.09, freq: 4200, type: 'highpass' })
      break
    case 'heal':
      ;[523.25, 659.25, 783.99].forEach((f, i) =>
        tone(f, 0.3, { gain: 0.06, delay: i * 0.06 }),
      )
      break
    case 'draw':
      tone(880, 0.08, { type: 'triangle', gain: 0.05 })
      tone(1174.66, 0.09, { gain: 0.03, delay: 0.05 })
      break
    case 'infinite':
      ;[880, 1320, 1760].forEach((f, i) => tone(f, 1.1, { gain: 0.07, delay: i * 0.05 }))
      tone(220, 1.2, { gain: 0.05 })
      break
    case 'ascend':
      ;[55, 82.41, 110, 164.81, 220, 329.63].forEach((f, i) =>
        tone(f, 3.2, { gain: 0.09 / (1 + i * 0.35), delay: i * 0.12, attack: 0.4 }),
      )
      noise(2.6, { gain: 0.045, freq: 6000, type: 'highpass' })
      break
    case 'win':
      ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, 0.5, { gain: 0.1, delay: i * 0.13 }),
      )
      break
    case 'lose':
      ;[392, 329.63, 261.63, 196].forEach((f, i) =>
        tone(f, 0.6, { type: 'triangle', gain: 0.08, delay: i * 0.16 }),
      )
      break
    case 'turn':
      noise(0.45, { gain: 0.045, freq: 500, slideTo: 2400 })
      break
  }
}

/**
 * Ambient bed: a mid-register pad, a whisper of air, and a slow pentatonic
 * bell motif. Kept above 100 Hz so laptop and phone speakers can reproduce it.
 */
export function startMusic(): void {
  const c = initAudio()
  if (!c || !master || music) return

  const bus = c.createGain()
  bus.gain.value = 0.0001
  const lowpass = c.createBiquadFilter()
  lowpass.type = 'lowpass'
  lowpass.frequency.value = 900
  lowpass.Q.value = 0.5
  lowpass.connect(bus)
  bus.connect(master)

  // A minor-ish stack: root, fifth, octave, twelfth. The upper voices carry.
  const oscs = [110, 164.81, 220, 329.63].map((freq, i) => {
    const osc = c.createOscillator()
    osc.type = i % 2 === 0 ? 'triangle' : 'sine'
    osc.frequency.value = freq
    osc.detune.value = (i - 1.5) * 6
    const gain = c.createGain()
    gain.gain.value = 0.2 / (1 + i * 0.45)
    osc.connect(gain)
    gain.connect(lowpass)
    osc.start()
    return osc
  })

  // slow four-chord drift (Am – F – C – G) so the pad is music, not a drone
  const chords = [
    [110, 164.81, 220, 329.63],
    [87.31, 130.81, 174.61, 261.63],
    [130.81, 196, 261.63, 392],
    [98, 146.83, 196, 293.66],
  ]
  let chord = 0
  const drift = window.setInterval(() => {
    chord = (chord + 1) % chords.length
    const notes = chords[chord]
    oscs.forEach((osc, i) => osc.frequency.setTargetAtTime(notes[i], c.currentTime, 1.8))
  }, 9000)

  // breathing filter so the pad never sits completely still
  const lfo = c.createOscillator()
  lfo.frequency.value = 0.05
  const lfoGain = c.createGain()
  lfoGain.gain.value = 220
  lfo.connect(lfoGain)
  lfoGain.connect(lowpass.frequency)
  lfo.start()

  // air: looped noise through a band pass, barely there
  const air = c.createBufferSource()
  air.buffer = makeNoise(c)
  air.loop = true
  const airFilter = c.createBiquadFilter()
  airFilter.type = 'bandpass'
  airFilter.frequency.value = 1400
  airFilter.Q.value = 0.4
  const airGain = c.createGain()
  airGain.gain.value = 0.035
  air.connect(airFilter)
  airFilter.connect(airGain)
  airGain.connect(bus)
  air.start()

  // slow bell motif walking a pentatonic scale
  const scale = [220, 261.63, 293.66, 329.63, 392, 440, 523.25]
  let step = 3
  const ring = () => {
    const freq = scale[Math.max(0, Math.min(scale.length - 1, step))]
    tone(freq, 2.8, { gain: 0.075, attack: 0.04 })
    tone(freq * 2, 1.9, { gain: 0.022, attack: 0.02 })
    step += Math.random() < 0.5 ? 1 : -1
    if (step < 1) step = 2
    if (step > 5) step = 4
  }
  const first = window.setTimeout(ring, 1400)
  const motif = window.setInterval(ring, 7000)

  bus.gain.linearRampToValueAtTime(0.34, c.currentTime + 2.5)

  music = () => {
    const t = c.currentTime
    bus.gain.cancelScheduledValues(t)
    bus.gain.linearRampToValueAtTime(0.0001, t + 0.9)
    window.clearTimeout(first)
    window.clearInterval(motif)
    window.clearInterval(drift)
    oscs.forEach((o) => o.stop(t + 1))
    lfo.stop(t + 1)
    air.stop(t + 1)
    window.setTimeout(() => {
      bus.disconnect()
      lowpass.disconnect()
    }, 1300)
    music = null
  }
}

export function stopMusic(): void {
  music?.()
}

declare global {
  interface Window {
    /** Dev-only audio meter, used to verify the graph is producing signal. */
    __ccAudio?: { level: () => number; state: () => string | undefined }
  }
}
