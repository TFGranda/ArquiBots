import type { Sfx } from '../config/types.ts'

/**
 * Contexto de audio compartido + efectos de sonido sintetizados.
 * Todos los efectos se generan con osciladores y ruido: no hay archivos que descargar.
 */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let muted = false

export function getCtx(): AudioContext | null {
  if (ctx) return ctx
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.55
    master.connect(ctx.destination)
  } catch {
    ctx = null
  }
  return ctx
}

export function getMaster(): GainNode | null {
  getCtx()
  return master
}

/** Debe llamarse dentro de un gesto del usuario (toque) para desbloquear el audio en iOS/Android. */
export async function unlockAudio(): Promise<void> {
  const c = getCtx()
  if (!c) return
  try {
    if (c.state !== 'running') await c.resume()
    // Buffer silencioso: truco clásico para iOS Safari.
    const b = c.createBuffer(1, 1, 22050)
    const s = c.createBufferSource()
    s.buffer = b
    s.connect(c.destination)
    s.start(0)
  } catch {
    /* ignorado */
  }
}

export function setMuted(m: boolean) {
  muted = m
  if (master) master.gain.value = m ? 0 : 0.55
}
export const isMuted = () => muted

// ---------- utilidades de síntesis ----------
function tone(
  c: AudioContext,
  { type = 'sine', from, to, start = 0, dur, vol = 0.4 }: { type?: OscillatorType; from: number; to?: number; start?: number; dur: number; vol?: number },
) {
  const o = c.createOscillator()
  const g = c.createGain()
  const t = c.currentTime + start
  o.type = type
  o.frequency.setValueAtTime(from, t)
  if (to) o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(master!)
  o.start(t)
  o.stop(t + dur + 0.05)
  return o
}

let noiseBuf: AudioBuffer | null = null
function noise(c: AudioContext, { start = 0, dur, vol = 0.3, hp = 0, lp = 0 }: { start?: number; dur: number; vol?: number; hp?: number; lp?: number }) {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const s = c.createBufferSource()
  s.buffer = noiseBuf
  let node: AudioNode = s
  if (hp) {
    const f = c.createBiquadFilter()
    f.type = 'highpass'
    f.frequency.value = hp
    node.connect(f)
    node = f
  }
  if (lp) {
    const f = c.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = lp
    node.connect(f)
    node = f
  }
  const g = c.createGain()
  const t = c.currentTime + start
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  node.connect(g).connect(master!)
  s.start(t)
  s.stop(t + dur + 0.05)
}

/** Reproduce un efecto. Devuelve la duración aproximada en ms. */
export function playSfx(name: Sfx): number {
  // No creamos el contexto aquí: solo suena después del primer toque del usuario.
  const c = ctx
  if (!c || !master || muted || c.state !== 'running') return 0
  switch (name) {
    case 'boing': {
      const o = tone(c, { type: 'sine', from: 140, to: 520, dur: 0.45, vol: 0.5 })
      const lfo = c.createOscillator()
      const lg = c.createGain()
      lfo.frequency.value = 18
      lg.gain.value = 60
      lfo.connect(lg).connect(o.frequency)
      lfo.start()
      lfo.stop(c.currentTime + 0.5)
      return 500
    }
    case 'trombone': {
      const notes = [392, 370, 349, 311]
      notes.forEach((f, i) => tone(c, { type: 'sawtooth', from: f, to: i === 3 ? f * 0.92 : f, start: i * 0.32, dur: i === 3 ? 0.9 : 0.3, vol: 0.16 }))
      return 1900
    }
    case 'rimshot': {
      tone(c, { type: 'sine', from: 180, to: 60, dur: 0.18, vol: 0.6 })
      tone(c, { type: 'sine', from: 160, to: 55, start: 0.16, dur: 0.18, vol: 0.6 })
      noise(c, { start: 0.42, dur: 0.6, vol: 0.28, hp: 6000 })
      return 1050
    }
    case 'chime':
      ;[784, 988, 1175, 1568].forEach((f, i) => tone(c, { type: 'triangle', from: f, start: i * 0.08, dur: 0.6, vol: 0.18 }))
      return 900
    case 'sparkle':
      for (let i = 0; i < 8; i++) tone(c, { type: 'sine', from: 1800 + Math.random() * 1600, start: i * 0.05, dur: 0.25, vol: 0.08 })
      return 650
    case 'error':
      tone(c, { type: 'square', from: 220, start: 0, dur: 0.16, vol: 0.14 })
      tone(c, { type: 'square', from: 165, start: 0.2, dur: 0.3, vol: 0.14 })
      return 550
    case 'whoosh':
      noise(c, { dur: 0.5, vol: 0.25, hp: 900, lp: 5000 })
      return 500
    case 'pop':
      tone(c, { type: 'sine', from: 600, to: 1200, dur: 0.08, vol: 0.35 })
      return 100
    case 'drumroll':
      for (let i = 0; i < 18; i++) noise(c, { start: i * 0.045, dur: 0.06, vol: 0.12 + i * 0.008, lp: 2500 })
      noise(c, { start: 0.85, dur: 0.6, vol: 0.3, hp: 5000 })
      return 1300
    case 'camera':
      noise(c, { dur: 0.05, vol: 0.5, hp: 2000 })
      noise(c, { start: 0.09, dur: 0.12, vol: 0.35, hp: 1200 })
      tone(c, { type: 'sine', from: 2600, start: 0.02, dur: 0.15, vol: 0.06 })
      return 300
    case 'stamp':
      tone(c, { type: 'sine', from: 110, to: 40, dur: 0.3, vol: 0.8 })
      noise(c, { dur: 0.12, vol: 0.3, lp: 800 })
      return 350
    case 'coins':
      for (let i = 0; i < 5; i++) {
        tone(c, { type: 'square', from: 988, start: i * 0.09, dur: 0.07, vol: 0.06 })
        tone(c, { type: 'square', from: 1319, start: i * 0.09 + 0.06, dur: 0.2, vol: 0.06 })
      }
      return 700
    case 'baa': {
      const o = tone(c, { type: 'sawtooth', from: 330, to: 300, dur: 0.7, vol: 0.13 })
      const lfo = c.createOscillator()
      const lg = c.createGain()
      lfo.frequency.value = 22
      lg.gain.value = 25
      lfo.connect(lg).connect(o.frequency)
      lfo.start()
      lfo.stop(c.currentTime + 0.75)
      return 750
    }
    case 'fanfare':
      ;[523, 659, 784, 1047].forEach((f, i) => tone(c, { type: 'sawtooth', from: f, start: i * 0.14, dur: i === 3 ? 0.9 : 0.16, vol: 0.12 }))
      ;[523, 659, 784].forEach((f) => tone(c, { type: 'triangle', from: f, start: 0.56, dur: 0.9, vol: 0.1 }))
      return 1500
    case 'notify':
      tone(c, { type: 'sine', from: 1319, dur: 0.15, vol: 0.25 })
      tone(c, { type: 'sine', from: 1760, start: 0.14, dur: 0.35, vol: 0.25 })
      return 500
    case 'rebuzno': {
      // «¡Hiii-haaa!»: dos tonos alternados con filtro de formante.
      const f = c.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.value = 1100
      f.Q.value = 1.2
      f.connect(master)
      const seq: [number, number, number][] = [
        [720, 980, 0.26],
        [300, 260, 0.34],
        [760, 1020, 0.24],
        [290, 240, 0.42],
      ]
      let t = c.currentTime
      for (const [a, b, d] of seq) {
        const o = c.createOscillator()
        const g = c.createGain()
        o.type = 'sawtooth'
        o.frequency.setValueAtTime(a, t)
        o.frequency.linearRampToValueAtTime(b, t + d)
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(0.5, t + 0.03)
        g.gain.exponentialRampToValueAtTime(0.0001, t + d)
        o.connect(g).connect(f)
        o.start(t)
        o.stop(t + d + 0.02)
        t += d + 0.03
      }
      return 1400
    }
    case 'powerdown':
      tone(c, { type: 'sawtooth', from: 900, to: 50, dur: 0.9, vol: 0.12 })
      return 950
  }
  return 0
}
