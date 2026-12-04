import { useCallback, useEffect, useRef, useState } from 'react'
import type { Beat, Joke, VoiceProfile } from '../config/types.ts'
import { playSfx } from './audio.ts'
import { duckMusic, silenceMusic } from './music.ts'
import { speaker } from './voice.ts'

/**
 * Calcula el segundo de inicio de cada línea cuando hay audio pregrabado.
 * Usa los cues configurados si existen; si no, reparte la duración según la longitud del texto
 * (incluyendo las pausas dramáticas).
 */
export function computeCues(beats: Beat[], duration: number, cues?: number[]): number[] {
  if (cues && cues.length === beats.length) return cues
  const weights = beats.map((b) => b.text.length + (b.pauseBefore ?? 0) / 60 + (b.punch ? 15 : 0))
  const total = weights.reduce((a, b) => a + b, 0) || 1
  const starts: number[] = []
  let acc = 0
  for (const w of weights) {
    starts.push((acc / total) * duration)
    acc += w
  }
  return starts
}

export function jokeToBeats(j: Joke): Beat[] {
  const beats: Beat[] = []
  if (j.setup) beats.push({ text: j.setup, expression: 'neutral', gesture: 'explain', fx: j.fx })
  beats.push({
    text: j.punch,
    expression: j.expression,
    gesture: j.gesture,
    fx: j.setup ? undefined : j.fx,
    sfx: j.sfx,
    punch: true,
  })
  return beats
}

export interface PerfState {
  beat: Beat | null
  /** Cambia en cada línea; útil como key de animaciones. */
  key: number
  /** Pausa dramática antes del remate. */
  suspense: boolean
  /** Reacción tras el remate. */
  laugh: boolean
}

const idle: PerfState = { beat: null, key: 0, suspense: false, laugh: false }

export function usePerformance(station: { id: string; voice: VoiceProfile }) {
  const [state, setState] = useState<PerfState>(idle)
  const token = useRef(0)

  const stop = useCallback(() => {
    token.current++
    speaker.stop()
    silenceMusic(false)
    duckMusic(false)
    setState((s) => ({ ...s, suspense: false, laugh: false }))
  }, [])

  useEffect(() => () => stop(), [stop])

  const run = useCallback(
    async (
      beats: Beat[],
      opts: { audio?: string; cues?: number[]; bigPunch?: boolean; lines?: (string | undefined)[]; onBeat?: (i: number) => void } = {},
    ): Promise<boolean> => {
      speaker.stop()
      const my = ++token.current
      const alive = () => token.current === my
      duckMusic(true)
      try {
        return await play()
      } finally {
        // Solo recupera la música si nadie empezó otra narración.
        if (token.current === my) duckMusic(false)
      }

      async function play(): Promise<boolean> {
      const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
      let k = Date.now()
      const show = (b: Beat, extra: Partial<PerfState> = {}) => setState({ beat: b, key: ++k, suspense: false, laugh: false, ...extra })

      if (opts.audio) {
        let current = -1
        const ok = await speaker.playFile(opts.audio, (t, dur) => {
          if (!alive() || !dur) return
          const starts = computeCues(beats, dur, opts.cues)
          let idx = 0
          for (let i = 0; i < starts.length; i++) if (t >= starts[i]) idx = i
          if (idx !== current) {
            current = idx
            const b = beats[idx]
            show(b)
            if (b.sfx) playSfx(b.sfx)
          }
        }, station.voice.robot ?? 0)
        if (!alive()) return false
        if (ok) {
          setState((s) => ({ ...s, laugh: true }))
          await wait(900)
          return alive()
        }
        // Si el archivo falla, seguimos con la voz sintetizada.
      }

      for (let i = 0; i < beats.length; i++) {
        const b = beats[i]
        if (!alive()) return false
        if (b.punch) {
          setState((s) => ({ ...s, suspense: true, laugh: false }))
          if (opts.bigPunch && b.sfx !== 'drumroll') playSfx('drumroll')
          await wait(Math.max(opts.bigPunch ? 1300 : 750, b.pauseBefore ?? 0))
        } else if (b.pauseBefore) {
          await wait(b.pauseBefore)
        }
        if (!alive()) return false
        show(b)
        opts.onBeat?.(i)
        if (b.sfx && !b.punch) playSfx(b.sfx)
        const line = opts.lines?.[i]
        const played = line ? await speaker.playFile(line, undefined, station.voice.robot ?? 0) : false
        if (!alive()) return false
        if (!played) {
          silenceMusic(true)
          try {
            await speaker.say(b.text, station.voice, station.id)
          } finally {
            silenceMusic(false)
          }
        }
        if (!alive()) return false
        if (b.punch) {
          playSfx(b.sfx ?? 'rimshot')
          setState((s) => ({ ...s, laugh: true }))
          await wait(1000)
        } else {
          await wait(200)
        }
      }
      return alive()
      }
    },
    [station],
  )

  const reset = useCallback(() => setState(idle), [])

  return { state, run, stop, reset }
}
