import { getCtx, getMaster } from './audio.ts'

/**
 * Música navideña instrumental sintetizada (sin archivos): «Noche de paz»
 * (F. X. Gruber, 1818, dominio público) en caja de música, con acompañamiento suave.
 * duck(true) baja el volumen mientras habla un personaje.
 */
const NOTE: Record<string, number> = {
  B3: 246.94, Bb4: 466.16, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G3: 196.0, C3: 130.81, F3: 174.61, A3: 220.0, D3: 146.83, E3: 164.81,
}
type Song = { melody: [string, number][]; bass: string[]; beat: number; bar: number }

// «Noche de paz» (Gruber, 1818) — [nota, duración en negras]
const SILENT: [string, number][] = [
  ['G4', 1.5], ['A4', 0.5], ['G4', 1], ['E4', 3],
  ['G4', 1.5], ['A4', 0.5], ['G4', 1], ['E4', 3],
  ['D5', 2], ['D5', 1], ['B4', 3],
  ['C5', 2], ['C5', 1], ['G4', 3],
  ['A4', 2], ['A4', 1], ['C5', 1.5], ['B4', 0.5], ['A4', 1],
  ['G4', 1.5], ['A4', 0.5], ['G4', 1], ['E4', 3],
  ['A4', 2], ['A4', 1], ['C5', 1.5], ['B4', 0.5], ['A4', 1],
  ['G4', 1.5], ['A4', 0.5], ['G4', 1], ['E4', 3],
  ['D5', 2], ['D5', 1], ['F5', 1.5], ['D5', 0.5], ['B4', 1],
  ['C5', 3], ['E5', 3],
  ['C5', 1.5], ['G4', 0.5], ['E4', 1], ['G4', 1.5], ['F4', 0.5], ['D4', 1],
  ['C4', 6],
]
// «Jingle Bells» (Pierpont, 1857), estribillo
const JINGLE: [string, number][] = [
  ['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['E4', 1], ['E4', 2],
  ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', 0.5], ['E4', 4],
  ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5], ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5],
  ['E4', 1], ['D4', 1], ['D4', 1], ['E4', 1], ['D4', 2], ['G4', 2],
  ['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['E4', 1], ['E4', 2],
  ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', 0.5], ['E4', 4],
  ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5], ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5],
  ['G4', 1], ['G4', 1], ['F4', 1], ['D4', 1], ['C4', 4],
]
// «Deck the Halls» (tradicional galés)
const DECK: [string, number][] = [
  ['G4', 1.5], ['F4', 0.5], ['E4', 1], ['D4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['C4', 1],
  ['D4', 0.5], ['E4', 0.5], ['F4', 0.5], ['D4', 0.5], ['E4', 1.5], ['D4', 0.5], ['C4', 1], ['B3', 1], ['C4', 2],
  ['G4', 1.5], ['F4', 0.5], ['E4', 1], ['D4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['C4', 1],
  ['D4', 0.5], ['E4', 0.5], ['F4', 0.5], ['D4', 0.5], ['E4', 1.5], ['D4', 0.5], ['C4', 1], ['B3', 1], ['C4', 2],
  ['D4', 1.5], ['E4', 0.5], ['F4', 1], ['D4', 1], ['E4', 1.5], ['F4', 0.5], ['G4', 1], ['D4', 1],
  ['E4', 0.5], ['F4', 0.5], ['G4', 1], ['A4', 0.5], ['B4', 0.5], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 2],
  ['G4', 1.5], ['F4', 0.5], ['E4', 1], ['D4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['C4', 1],
  ['A4', 0.5], ['A4', 0.5], ['A4', 0.5], ['A4', 0.5], ['G4', 1.5], ['F4', 0.5], ['E4', 1], ['D4', 1], ['C4', 2],
]
// «Campana sobre campana» (villancico tradicional andaluz, anónimo) en fa mayor
const A1: [string, number][] = [['F4', 0.5], ['F4', 0.5], ['F4', 0.5], ['F4', 0.5], ['E4', 0.5], ['F4', 0.5], ['G4', 0.5], ['E4', 0.5], ['C4', 2]]
const A2: [string, number][] = [['G4', 0.5], ['G4', 0.5], ['A4', 0.5], ['Bb4', 0.5], ['A4', 0.5], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F4', 2]]
const B: [string, number][] = [
  ['A4', 0.5], ['C5', 0.5], ['C5', 0.5], ['D5', 0.5], ['C5', 0.5], ['Bb4', 0.5], ['D5', 0.5], ['C5', 1.5],
  ['C5', 0.5], ['D5', 0.5], ['C5', 0.5], ['D5', 0.5], ['E5', 0.5], ['F5', 0.5], ['A4', 1],
  ['D5', 0.5], ['C5', 0.5], ['Bb4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F4', 1.5],
]
const C: [string, number][] = [
  ['A4', 0.5], ['Bb4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F4', 1],
  ['C5', 0.5], ['D5', 0.5], ['C5', 0.5], ['Bb4', 0.5], ['A4', 1],
  ['C5', 0.5], ['C5', 0.5], ['B4', 0.5], ['G4', 0.5], ['C5', 0.5], ['Bb4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F4', 2],
]
const CAMPANA: [string, number][] = [...A1, ...A2, ...A1, ...A2, ...B, ...C, ...C]

// Repertorio activo. (Los otros villancicos quedan disponibles por si se quieren volver a usar.)
const SONGS: Song[] = [
  { melody: CAMPANA, bass: ['F3', 'C3', 'C3', 'F3', 'F3', 'C3', 'C3', 'F3'], beat: 0.34, bar: 2 },
]
export const OTHER_SONGS: Song[] = [
  { melody: SILENT, bass: ['C3', 'C3', 'G3', 'C3', 'F3', 'C3', 'F3', 'C3', 'G3', 'C3', 'C3', 'C3', 'G3', 'G3', 'C3', 'C3'], beat: 0.52, bar: 3 },
  { melody: JINGLE, bass: ['C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'G3', 'G3', 'C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'G3', 'C3'], beat: 0.34, bar: 4 },
  { melody: DECK, bass: ['C3', 'C3', 'G3', 'C3', 'C3', 'C3', 'G3', 'C3', 'G3', 'C3', 'C3', 'G3', 'C3', 'C3', 'F3', 'C3'], beat: 0.36, bar: 4 },
]

let bus: GainNode | null = null
let timer: ReturnType<typeof setTimeout> | null = null
let playing = false
let songIdx = 0
let ducked = false
let silenced = false
let enabled = true
// Volumen de fondo: bajo para que la voz se escuche siempre por encima.
let base = 0.9
const DUCKED = 0.3
const KEY = 'arquibots-belen:musica'
try {
  enabled = window.localStorage.getItem(KEY) !== '0'
} catch {
  /* sin almacenamiento */
}

function bell(c: AudioContext, out: AudioNode, f: number, t: number, dur: number, vol: number) {
  for (const [mult, v] of [[1, 1], [2, 0.35], [3.01, 0.12]] as const) {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.value = f * mult
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol * v, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.6, dur * 1.6))
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + Math.max(0.7, dur * 1.7))
  }
}

function pad(c: AudioContext, out: AudioNode, f: number, t: number, dur: number) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'triangle'
  o.frequency.value = f
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(0.09, t + 0.25)
  g.gain.linearRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + dur + 0.05)
}

function scheduleLoop() {
  const c = getCtx()
  if (!c || !bus || !playing) return
  const song = SONGS[songIdx % SONGS.length]
  songIdx++
  const start = c.currentTime + 0.1
  let t = start
  for (const [n, d] of song.melody) {
    bell(c, bus, NOTE[n], t, d * song.beat, 0.16)
    t += d * song.beat
  }
  const bars = Math.ceil((t - start) / (song.bar * song.beat))
  for (let i = 0; i < bars; i++) {
    const n = song.bass[i % song.bass.length]
    pad(c, bus, NOTE[n], start + i * song.bar * song.beat, song.bar * song.beat)
  }
  // Pausa breve entre villancicos.
  const total = (t - start + 3 * song.beat) * 1000 + 1200
  timer = setTimeout(scheduleLoop, total - 150)
}

function target() {
  if (silenced) return 0.0001
  return ducked ? DUCKED : base
}

/**
 * Silencia la música por completo mientras habla la voz del TELÉFONO (Web Speech).
 * En varios Android la voz del sistema no se escucha o queda tapada si suena otra cosa.
 * Con audios MP3 basta con bajarla (duckMusic).
 */
export function silenceMusic(on: boolean) {
  silenced = on
  ramp(target(), on ? 0.2 : 0.8)
}

function ramp(to: number, secs: number) {
  const c = getCtx()
  if (!c || !bus) return
  const now = c.currentTime
  bus.gain.cancelScheduledValues(now)
  bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), now)
  bus.gain.exponentialRampToValueAtTime(Math.max(0.0001, to), now + secs)
}

export function isMusicEnabled() {
  return enabled
}

export function setMusicEnabled(on: boolean) {
  enabled = on
  try {
    window.localStorage.setItem(KEY, on ? '1' : '0')
  } catch {
    /* ignorado */
  }
  if (on) startMusic()
  else stopMusic()
}

/** Volumen base del fondo (0.9 en estaciones ≈ 15 dB por debajo de la voz; más alto en la celebración). */
export function setMusicLevel(level: number) {
  base = level
  if (!ducked) ramp(base, 1.2)
}

export function startMusic() {
  const c = getCtx()
  const master = getMaster()
  if (!enabled || !c || !master || playing || c.state !== 'running') return
  playing = true
  bus = c.createGain()
  bus.gain.setValueAtTime(0.0001, c.currentTime)
  bus.gain.exponentialRampToValueAtTime(target(), c.currentTime + 2)
  // Eco suave para dar ambiente.
  const delay = c.createDelay(1)
  delay.delayTime.value = 0.32
  const fb = c.createGain()
  fb.gain.value = 0.25
  bus.connect(master)
  bus.connect(delay)
  delay.connect(fb).connect(delay)
  delay.connect(master)
  scheduleLoop()
}

/** Baja la música mientras habla un personaje y la recupera suavemente al terminar. */
export function duckMusic(on: boolean) {
  ducked = on
  ramp(target(), on ? 0.35 : 1.4)
}

export function stopMusic() {
  const c = getCtx()
  playing = false
  if (timer) clearTimeout(timer)
  timer = null
  if (c && bus) {
    const b = bus
    b.gain.cancelScheduledValues(c.currentTime)
    b.gain.setValueAtTime(Math.max(0.0001, b.gain.value), c.currentTime)
    b.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.8)
    setTimeout(() => b.disconnect(), 1000)
  }
  bus = null
}
