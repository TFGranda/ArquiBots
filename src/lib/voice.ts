import type { VoiceProfile } from '../config/types.ts'
import { getCtx, getMaster, isMuted } from './audio.ts'

/**
 * Motor de voz con tres modos, en orden de preferencia:
 *  1. Audio pregrabado (MP3/OGG en /public) analizado con Web Audio API → boca sincronizada real.
 *  2. Web Speech API (voz del teléfono) → boca animada mientras habla + picos en cada palabra.
 *  3. Silencioso (solo subtítulos) → boca animada al ritmo de lectura estimado.
 *
 * getLevel() devuelve 0..1 y el robot lo lee en cada frame para mover la boca.
 */

const LATAM = ['es-mx', 'es-us', 'es-419', 'es-co', 'es-ar', 'es-cl', 'es-pe', 'es-ec', 'es-ve', 'es-uy', 'es-bo', 'es-py', 'es-gt', 'es-cr', 'es-pa', 'es-do', 'es-pr', 'es-hn', 'es-ni', 'es-sv', 'es-cu']
const FEMALE = /(paulina|m[oó]nica|sabina|helena|laura|marisol|elvira|dalia|paloma|francisca|esperanza|ang[eé]lica|lupe|catalina|camila|valentina|soledad|isabela|ximena|lucia|luc[ií]a|elena|carmen|female|mujer|femenin|sof[ií]a|renata|marina|beatriz)/i
const MALE = /(jorge|diego|juan|carlos|pablo|enrique|ra[uú]l|alvaro|[aá]lvaro|gonzalo|andr[eé]s|tom[aá]s|jos[eé]|miguel|male|hombre|masculin|alonso|gerardo|manuel|sergio|federico|santiago|emilio|dario|lorenzo)/i

let voices: SpeechSynthesisVoice[] = []
const synth: SpeechSynthesis | null = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null

function refreshVoices() {
  if (synth) voices = synth.getVoices()
}
if (synth) {
  refreshVoices()
  try {
    synth.addEventListener('voiceschanged', refreshVoices)
  } catch {
    /* Safari antiguo */
  }
}

export function speechAvailable() {
  return !!synth && typeof window.SpeechSynthesisUtterance !== 'undefined'
}

async function waitVoices(ms = 1200): Promise<void> {
  if (!synth || voices.length) return
  const start = Date.now()
  while (!voices.length && Date.now() - start < ms) {
    await new Promise((r) => setTimeout(r, 100))
    refreshVoices()
  }
}

function hash(s: string) {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

/** Elige una voz en español priorizando Latinoamérica y el género sugerido. */
export function pickVoice(profile: VoiceProfile, seed: string): SpeechSynthesisVoice | null {
  const es = voices.filter((v) => v.lang?.toLowerCase().replace('_', '-').startsWith('es'))
  if (!es.length) return null
  const lang = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-')
  const latam = es.filter((v) => LATAM.includes(lang(v)))
  const pool = latam.length ? latam : es
  let gendered = pool
  if (profile.prefer === 'female') gendered = pool.filter((v) => FEMALE.test(v.name) && !MALE.test(v.name))
  if (profile.prefer === 'male') gendered = pool.filter((v) => MALE.test(v.name))
  const final = gendered.length ? gendered : pool
  // Preferimos voces locales (menos latencia) y rotamos entre ellas para variar personajes.
  const local = final.filter((v) => v.localService)
  const list = local.length >= 2 ? local : final
  return list[hash(seed) % list.length]
}

type Mode = 'idle' | 'speech' | 'file' | 'silent'

class Speaker {
  private mode: Mode = 'idle'
  private burst = 0
  private startedAt = 0
  private analyser: AnalyserNode | null = null
  private buf: Uint8Array<ArrayBuffer> | null = null
  private audioEl: HTMLAudioElement | null = null
  private sources = new WeakMap<HTMLAudioElement, MediaElementAudioSourceNode>()
  private cancelFns: Array<() => void> = []
  /** true si el usuario eligió «solo subtítulos». */
  silent = false
  private lastCancel = 0
  private fails = 0
  /** Diagnóstico: última causa conocida de que no haya voz. */
  status: 'ok' | 'sin-voces' | 'no-inicia' | 'no-disponible' | 'desconocido' = 'desconocido'

  getLevel(): number {
    const now = performance.now()
    if (this.mode === 'file' && this.analyser && this.buf) {
      this.analyser.getByteTimeDomainData(this.buf)
      let sum = 0
      for (let i = 0; i < this.buf.length; i++) {
        const v = (this.buf[i] - 128) / 128
        sum += v * v
      }
      const rms = Math.sqrt(sum / this.buf.length)
      return Math.min(1, rms * 5)
    }
    if (this.mode === 'speech' || this.mode === 'silent') {
      const t = (now - this.startedAt) / 1000
      // Sílabas simuladas: mezcla de ondas a ~5-7 Hz con cierres periódicos.
      const syll = Math.abs(Math.sin(t * 17)) * 0.6 + Math.abs(Math.sin(t * 7.3 + 1)) * 0.4
      const gate = Math.sin(t * 2.1) > -0.85 ? 1 : 0.15
      this.burst *= 0.9
      return Math.min(1, (0.25 + syll * 0.6) * gate + this.burst * 0.4)
    }
    return 0
  }

  stop() {
    const fns = this.cancelFns
    this.cancelFns = []
    fns.forEach((f) => f())
    if (synth && (synth.speaking || synth.pending)) {
      try {
        synth.cancel()
        this.lastCancel = performance.now()
      } catch {
        /* ignorado */
      }
    }
    if (this.audioEl) {
      this.audioEl.pause()
    }
    this.mode = 'idle'
  }

  /** Permite reintentar la voz (p. ej. desde «Probar sonido»). */
  resetFailures() {
    this.fails = 0
  }

  /** Llamar dentro del toque del usuario: desbloquea la síntesis de voz en iOS. */
  primeSpeech() {
    if (!speechAvailable() || this.silent) return
    try {
      synth!.resume()
      // iOS necesita que la primera locución nazca dentro del toque.
      if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
        const u = new SpeechSynthesisUtterance(' ')
        u.volume = 0
        u.lang = 'es-MX'
        synth!.speak(u)
      }
    } catch {
      /* ignorado */
    }
  }

  /** Dice una línea. Resuelve al terminar (o al cancelar). Nunca rechaza. */
  async say(text: string, profile: VoiceProfile, seed: string): Promise<void> {
    const est = estimateMs(text, profile.rate)
    if (this.silent || isMuted()) return this.silentFor(est)
    if (this.fails >= 3) return this.silentFor(est)
    if (!speechAvailable()) {
      this.status = 'no-disponible'
      return this.silentFor(est)
    }
    await waitVoices()
    const voice = pickVoice(profile, seed)
    if (!voice && !voices.length) {
      this.status = 'sin-voces'
      return this.silentFor(est)
    }
    // Chrome descarta a veces una locución lanzada justo después de cancel().
    const since = performance.now() - this.lastCancel
    if (since < 250) await new Promise((r) => setTimeout(r, 250 - since))

    return new Promise<void>((resolve) => {
      let done = false
      let noStart: ReturnType<typeof setTimeout> | undefined
      const finish = () => {
        if (done) return
        done = true
        clearTimeout(safety)
        clearTimeout(noStart)
        this.mode = 'idle'
        resolve()
      }
      const u = new SpeechSynthesisUtterance(text)
      if (voice) u.voice = voice
      u.lang = voice?.lang ?? 'es-MX'
      u.pitch = profile.pitch
      u.rate = profile.rate
      u.volume = 1
      let started = false
      u.onstart = () => {
        started = true
        this.fails = 0
        this.status = 'ok'
        this.mode = 'speech'
        this.startedAt = performance.now()
      }
      u.onboundary = () => {
        started = true
        this.burst = 1
      }
      u.onend = finish
      u.onerror = finish
      // Algunos Android no disparan onend: plan B por tiempo estimado.
      const safety = setTimeout(finish, est * 1.8 + 2500)
      this.cancelFns.push(finish)
      this.mode = 'speech'
      this.startedAt = performance.now()
      // Si la voz no arranca (navegador o visor que la bloquea), seguimos con subtítulos.
      noStart = setTimeout(() => {
        if (started || done) return
        this.status = 'no-inicia'
        this.fails++
        try {
          synth!.cancel()
          this.lastCancel = performance.now()
        } catch {
          /* ignorado */
        }
        done = true
        clearTimeout(safety)
        this.silentFor(est).then(resolve)
      }, 5000)
      try {
        synth!.resume()
        synth!.speak(u)
      } catch {
        finish()
      }
    })
  }

  /** Sin voz: anima la boca durante el tiempo de lectura. */
  silentFor(ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.mode = 'silent'
      this.startedAt = performance.now()
      const t = setTimeout(() => {
        this.mode = 'idle'
        resolve()
      }, ms)
      this.cancelFns.push(() => {
        clearTimeout(t)
        this.mode = 'idle'
        resolve()
      })
    })
  }

  /**
   * Reproduce un audio pregrabado. Pasa por Web Audio para:
   *  - medir el volumen (boca sincronizada) y
   *  - aplicar el filtro «robot» (modulación en anillo + eco metálico corto).
   * onTime recibe el segundo actual para sincronizar subtítulos.
   * Resuelve con false si el archivo no se pudo reproducir (para usar el plan B).
   */
  playFile(url: string, onTime?: (sec: number, dur: number) => void, robot = 0): Promise<boolean> {
    return new Promise((resolve) => {
      const el = this.getAudioEl()
      el.src = url
      let settled = false
      const end = (ok: boolean) => {
        if (settled) return
        settled = true
        el.ontimeupdate = null
        el.onended = null
        el.onerror = null
        this.mode = 'idle'
        resolve(ok)
      }
      this.ensureChain(el)
      this.setRobot(robot)
      el.ontimeupdate = () => onTime?.(el.currentTime, el.duration || 0)
      el.onended = () => end(true)
      el.onerror = () => end(false)
      this.cancelFns.push(() => {
        el.pause()
        end(true)
      })
      this.mode = this.analyser ? 'file' : 'silent'
      this.startedAt = performance.now()
      el.muted = isMuted()
      el.play().catch(() => end(false))
    })
  }

  private robotNodes: { dry: GainNode; ring: GainNode; comb: GainNode; fb: GainNode; osc: OscillatorNode } | null = null

  private getAudioEl(): HTMLAudioElement {
    if (!this.audioEl) {
      this.audioEl = new Audio()
      this.audioEl.preload = 'auto'
      this.audioEl.setAttribute('playsinline', '')
    }
    return this.audioEl
  }

  /** Cadena Web Audio (una sola vez por elemento de audio). */
  private ensureChain(el: HTMLAudioElement) {
    const c = getCtx()
    const out = getMaster()
    if (!c || !out) return
    if (c.state !== 'running') void c.resume().catch(() => {})
    if (this.sources.has(el) || c.state !== 'running') return
    try {
      const src = c.createMediaElementSource(el)
      this.sources.set(el, src)
      this.analyser = c.createAnalyser()
      this.analyser.fftSize = 1024
      this.buf = new Uint8Array(new ArrayBuffer(this.analyser.fftSize))
      src.connect(this.analyser)
      const sink = c.createGain()
      sink.gain.value = 0
      this.analyser.connect(sink).connect(c.destination)

      // Bus de salida con un poco de realce de presencia.
      const bus = c.createBiquadFilter()
      bus.type = 'highpass'
      bus.frequency.value = 90
      const voiceGain = c.createGain()
      voiceGain.gain.value = 1.6 // compensa el volumen general de efectos (0.55)
      bus.connect(voiceGain).connect(out)

      // Seco
      const dry = c.createGain()
      src.connect(dry).connect(bus)
      // Modulación en anillo: timbre metálico de robot.
      const ring = c.createGain()
      const ringMod = c.createGain()
      ringMod.gain.value = 0
      const osc = c.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = 55
      osc.connect(ringMod.gain)
      osc.start()
      src.connect(ringMod).connect(ring).connect(bus)
      // Eco corto con realimentación: resonancia de «lata».
      const delay = c.createDelay(0.05)
      delay.delayTime.value = 0.011
      const fb = c.createGain()
      const comb = c.createGain()
      src.connect(delay)
      delay.connect(fb).connect(delay)
      delay.connect(comb).connect(bus)

      this.robotNodes = { dry, ring, comb, fb, osc }
    } catch {
      /* sin Web Audio: se reproduce sin análisis ni filtro */
    }
  }

  private setRobot(r: number) {
    const n = this.robotNodes
    if (!n) return
    const x = Math.max(0, Math.min(1, r))
    n.dry.gain.value = 1 - x * 0.55
    n.ring.gain.value = x * 0.75
    n.comb.gain.value = x * 0.45
    n.fb.gain.value = x * 0.55
    n.osc.frequency.value = 40 + x * 40
  }

  /** Desbloquea el elemento de audio dentro del toque (iOS). */
  primeAudioElement() {
    const el = this.getAudioEl()
    try {
      el.src = silentWav()
      el.muted = true
      el.play()
        .then(() => {
          el.pause()
          el.muted = isMuted()
        })
        .catch(() => {
          /* ignorado */
        })
    } catch {
      /* ignorado */
    }
  }
}

let silent: string | null = null
/** WAV silencioso de 0,1 s como blob: URL (sin archivos externos). */
function silentWav(): string {
  if (silent) return silent
  const n = 800
  const b = new ArrayBuffer(44 + n * 2)
  const v = new DataView(b)
  const w = (o: number, t: string) => [...t].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)))
  w(0, 'RIFF')
  v.setUint32(4, 36 + n * 2, true)
  w(8, 'WAVE')
  w(12, 'fmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, 8000, true)
  v.setUint32(28, 16000, true)
  v.setUint16(32, 2, true)
  v.setUint16(34, 16, true)
  w(36, 'data')
  v.setUint32(40, n * 2, true)
  silent = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))
  return silent
}

export function spanishVoices() {
  refreshVoices()
  return voices.filter((v) => v.lang?.toLowerCase().replace('_', '-').startsWith('es'))
}
export async function loadVoices() {
  await waitVoices(2000)
  return spanishVoices()
}

export function estimateMs(text: string, rate = 1) {
  // ~14 caracteres por segundo a velocidad 1, más un respiro.
  return Math.max(900, (text.length / 14 / Math.max(0.5, rate)) * 1000 + 250)
}

export const speaker = new Speaker()
