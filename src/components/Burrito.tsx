import { useEffect, useId, useRef } from 'react'
import type { Expression } from '../config/types.ts'
import { mouthPath } from '../lib/shapes.ts'
import { Brows, Eyes } from './Face.tsx'

/**
 * El Burrito de Belén: burrito robótico secreto.
 * Orejas largas con movimiento propio, parpadeo, cabeza viva y boca sincronizada con la voz.
 */
export function Burrito({
  expression = 'neutral',
  level,
  laugh = false,
  className = '',
}: {
  expression?: Expression
  level?: () => number
  laugh?: boolean
  className?: string
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const id = (n: string) => `${n}-${uid}`
  const root = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const earL = useRef<SVGGElement>(null)
  const earR = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const mouth = useRef<SVGPathElement>(null)
  const tail = useRef<SVGPathElement>(null)
  const live = useRef({ expression, level, laugh })
  live.current = { expression, level, laugh }

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const t0 = last
    const cur = { tilt: 0, earL: -8, earR: 8, mouth: 0, y: 0 }
    let nextBlink = last + 1800
    let blinkStart = -1
    let nextFlick = last + 2500
    let flickStart = -1
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const amp = reduce ? 0.3 : 1

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = (now - t0) / 1000
      const L = live.current
      const k = Math.min(1, dt * 8)
      const lv = L.level ? Math.min(1, L.level()) : 0

      // Cuerpo: respiración y risa.
      let y = Math.sin(t * 1.6) * 4 * amp
      if (L.laugh) y -= Math.abs(Math.sin(t * 14)) * 6 * amp
      root.current?.setAttribute('transform', `translate(0 ${y.toFixed(2)})`)

      // Cabeza: mira a los lados cuando cuenta cosas, asiente al hablar.
      let tilt = Math.sin(t * 0.9) * 3 * amp
      if (L.expression === 'sarcastic') tilt += 8
      if (L.expression === 'tired') tilt -= 6
      if (L.expression === 'neutral') tilt += Math.sin(t * 1.7) * 7 * amp // miradas hacia los lados
      if (L.expression === 'dramatic') tilt += Math.sin(t * 4) * 4 * amp
      cur.tilt += (tilt - cur.tilt) * k
      const nod = lv * 4
      head.current?.setAttribute('transform', `translate(0 ${nod.toFixed(2)}) rotate(${cur.tilt.toFixed(2)} 200 300)`)

      // Orejas: posición según emoción + movimiento natural + sacudida ocasional.
      let base = 12
      if (L.expression === 'tired') base = 48
      else if (L.expression === 'surprised' || L.expression === 'dramatic') base = 0
      else if (L.expression === 'frustrated') base = 30
      else if (L.expression === 'happy' || L.expression === 'proud') base = 6
      if (flickStart < 0 && now > nextFlick) flickStart = now
      let flick = 0
      if (flickStart >= 0) {
        const p = (now - flickStart) / 380
        flick = p < 1 ? Math.sin(p * Math.PI * 2) * 16 : 0
        if (p >= 1) {
          flickStart = -1
          nextFlick = now + 2200 + Math.random() * 3000
        }
      }
      const sway = Math.sin(t * 2.2) * 3 * amp
      cur.earL = cur.earL + ((-base - sway - lv * 6) - cur.earL) * k
      cur.earR = cur.earR + ((base + sway + lv * 6) - cur.earR) * k
      earL.current?.setAttribute('transform', `rotate(${(cur.earL - flick).toFixed(2)} 150 84)`)
      earR.current?.setAttribute('transform', `rotate(${(cur.earR + flick * 0.4).toFixed(2)} 250 84)`)

      // Parpadeo
      if (blinkStart < 0 && now > nextBlink) blinkStart = now
      let bs = 1
      if (blinkStart >= 0) {
        const p = (now - blinkStart) / 150
        bs = p < 1 ? 1 - Math.sin(p * Math.PI) * 0.92 : 1
        if (p >= 1) {
          blinkStart = -1
          nextBlink = now + 1600 + Math.random() * 3200
        }
      }
      eyes.current?.setAttribute('transform', `translate(0 148) scale(1 ${bs.toFixed(3)}) translate(0 -148)`)

      // Boca
      cur.mouth += (lv - cur.mouth) * Math.min(1, dt * 22)
      const mo = L.laugh && lv < 0.05 ? 0.35 + Math.abs(Math.sin(t * 16)) * 0.3 : cur.mouth
      mouth.current?.setAttribute('d', mouthPath(L.expression, mo))

      tail.current?.setAttribute('transform', `rotate(${(Math.sin(t * 3) * 12).toFixed(1)} 268 420)`)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <svg className={`arquibot burrito ${className}`} viewBox="0 -40 400 560" role="img" aria-label="Burrito robótico">
      <defs>
        <radialGradient id={id('shell')} cx="0.35" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#e9eef2" />
          <stop offset="1" stopColor="#aab7c2" />
        </radialGradient>
        <linearGradient id={id('visor')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c2a3a" />
          <stop offset="1" stopColor="#06141d" />
        </linearGradient>
        <filter id={id('neon')} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <ellipse cx="200" cy="505" rx="110" ry="13" fill="#000" opacity="0.35" />
      <g ref={root}>
        {/* Cola */}
        <path ref={tail} d="M268 420 Q312 432 318 472" stroke="#9aa8b4" strokeWidth="8" fill="none" strokeLinecap="round" />
        {/* Patas traseras */}
        <rect x="128" y="420" width="30" height="66" rx="12" fill="#c3ccd4" />
        <rect x="242" y="420" width="30" height="66" rx="12" fill="#c3ccd4" />
        {/* Cuerpo */}
        <rect x="112" y="300" width="176" height="150" rx="66" fill={`url(#${id('shell')})`} stroke="#a3b0bc" strokeWidth="1.5" />
        <rect x="156" y="350" width="88" height="44" rx="14" fill={`url(#${id('visor')})`} />
        <text x="200" y="379" textAnchor="middle" fontFamily="ui-monospace, monospace" fontWeight="800" fontSize="15" fill="#7DF9FF">
          4×4
        </text>
        {/* Patas delanteras */}
        <rect x="160" y="420" width="32" height="74" rx="13" fill={`url(#${id('shell')})`} stroke="#a3b0bc" strokeWidth="1.5" />
        <rect x="208" y="420" width="32" height="74" rx="13" fill={`url(#${id('shell')})`} stroke="#a3b0bc" strokeWidth="1.5" />
        <rect x="156" y="484" width="40" height="14" rx="6" fill="#5b6672" />
        <rect x="204" y="484" width="40" height="14" rx="6" fill="#5b6672" />

        <g ref={head}>
          {/* Orejas */}
          <g ref={earL}>
            <path d="M136 92 Q96 6 116 -34 Q150 -20 166 84 Z" fill={`url(#${id('shell')})`} stroke="#a3b0bc" strokeWidth="1.5" />
            <path d="M142 80 Q114 14 124 -16 Q146 -2 156 78 Z" fill="#c9b8c4" opacity="0.7" />
          </g>
          <g ref={earR}>
            <path d="M264 92 Q304 6 284 -34 Q250 -20 234 84 Z" fill={`url(#${id('shell')})`} stroke="#a3b0bc" strokeWidth="1.5" />
            <path d="M258 80 Q286 14 276 -16 Q254 -2 244 78 Z" fill="#c9b8c4" opacity="0.7" />
          </g>
          {/* Cabeza */}
          <rect x="92" y="56" width="216" height="236" rx="82" fill={`url(#${id('shell')})`} stroke="#a3b0bc" strokeWidth="1.5" />
          <path d="M170 60 Q200 40 230 60 Q216 74 200 66 Q184 74 170 60 Z" fill="#5b6672" />
          <rect x="112" y="92" width="176" height="128" rx="48" fill={`url(#${id('visor')})`} />
          <g filter={`url(#${id('neon')})`}>
            <g ref={eyes}>
              <Eyes expr={expression} />
            </g>
            <Brows expr={expression} />
          </g>
          {/* Hocico */}
          <ellipse cx="200" cy="262" rx="82" ry="50" fill="#dfe5ea" stroke="#a3b0bc" strokeWidth="1.5" />
          <ellipse cx="176" cy="250" rx="9" ry="6" fill="#4a5560" />
          <ellipse cx="224" cy="250" rx="9" ry="6" fill="#4a5560" />
          <path ref={mouth} transform="translate(200 282) scale(0.85)" d={mouthPath(expression, 0)} fill="#2f3a45" stroke="#2f3a45" strokeWidth="4" strokeLinejoin="round" />
          {/* Bufanda */}
          <path d="M128 292 Q200 318 272 292 L276 310 Q200 338 124 310 Z" fill="#c8102e" />
          <path d="M132 300 Q200 324 268 300" stroke="#1d7a4b" strokeWidth="4" fill="none" />
          <g transform="rotate(10 250 318)">
            <rect x="240" y="312" width="22" height="52" rx="6" fill="#c8102e" />
            <rect x="240" y="330" width="22" height="5" fill="#1d7a4b" />
            <rect x="240" y="344" width="22" height="5" fill="#1d7a4b" />
          </g>
        </g>
      </g>
    </svg>
  )
}
