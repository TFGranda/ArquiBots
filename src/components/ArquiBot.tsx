import { useEffect, useId, useRef } from 'react'
import type { Accessory, Expression, Gesture } from '../config/types.ts'
import { mouthPath, starPath } from '../lib/shapes.ts'
import { Brows, EYE, Eyes } from './Face.tsx'

/**
 * ArquiBot: robot navideño articulado en SVG.
 * Todas las animaciones continuas (respiración, brazos, cabeza, parpadeo, boca)
 * se calculan en un único requestAnimationFrame y se escriben directamente en el DOM,
 * sin re-renderizar React: fluido incluso en teléfonos modestos.
 */
export interface ArquiBotProps {
  accessory: Accessory
  accent: string
  expression?: Expression
  gesture?: Gesture
  /** Fuente de volumen 0..1 para mover la boca (voz). */
  level?: () => number
  idle?: 'flotar' | 'rebote' | 'balanceo'
  suspense?: boolean
  laugh?: boolean
  glitch?: boolean
  /** Versión pequeña para «Mi Belén» (sin brazos animados por gesto). */
  mini?: boolean
  className?: string
  title?: string
}

const VISOR = '#06141d'

const CHEST: Record<Accessory, string> = {
  estrella: 'GPS',
  gabriel: 'PUSH',
  maria: 'PO',
  jose: 'ARQ',
  pastores: 'IA',
  melchor: '$$$',
  gaspar: 'API',
  baltasar: 'QA',
  guardian: 'GO',
  jesus: 'v1.0',
}

const HEAD_TILT: Record<Expression, number> = {
  neutral: 0,
  happy: 4,
  surprised: -4,
  frustrated: -2,
  sarcastic: 9,
  tired: 8,
  proud: -7,
  dramatic: 0,
}



function pose(g: Gesture, t: number): [number, number] {
  const s = Math.sin
  switch (g) {
    case 'wave':
      return [12, -140 + 24 * s(t * 9)]
    case 'explain':
      return [22 + 16 * s(t * 3.2), -22 - 16 * s(t * 3.2 + 2)]
    case 'point':
      return [10 + 2 * s(t * 2), -92 + 3 * s(t * 2.4)]
    case 'shrug':
      return [58 + 4 * s(t * 4), -58 - 4 * s(t * 4)]
    case 'facepalm':
      return [12, 160 + 3 * s(t * 5)]
    case 'celebrate':
      return [150 + 12 * s(t * 8), -150 - 12 * s(t * 8 + 1)]
    case 'present':
      return [62 + 5 * s(t * 2), -62 - 5 * s(t * 2)]
    default:
      return [10 + 3 * s(t * 1.6), -10 - 3 * s(t * 1.6 + 1)]
  }
}

export function ArquiBot({
  accessory,
  accent,
  expression = 'neutral',
  gesture = 'idle',
  level,
  idle = 'flotar',
  suspense = false,
  laugh = false,
  glitch = false,
  mini = false,
  className = '',
  title,
}: ArquiBotProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const id = (n: string) => `${n}-${uid}`

  const root = useRef<SVGGElement>(null)
  const shadow = useRef<SVGEllipseElement>(null)
  const body = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const armL = useRef<SVGGElement>(null)
  const armR = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const mouth = useRef<SVGPathElement>(null)
  const wingL = useRef<SVGGElement>(null)
  const wingR = useRef<SVGGElement>(null)
  const spin = useRef<SVGGElement>(null)
  const sheep = useRef<SVGGElement>(null)
  const bulb = useRef<SVGGElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  // Valores vivos leídos desde el bucle de animación.
  const live = useRef({ expression, gesture, level, idle, suspense, laugh, mini })
  live.current = { expression, gesture, level, idle, suspense, laugh, mini }

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const t0 = last + Math.random() * 5000
    const cur = { l: 10, r: -10, tilt: 0, hy: 0, mouth: 0 }
    let nextBlink = last + 1500 + Math.random() * 2500
    let blinkStart = -1
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    // Solo animamos lo que está en pantalla, y las versiones pequeñas a ~30 fps.
    let visible = true
    let io: IntersectionObserver | undefined
    if (svgRef.current && 'IntersectionObserver' in window) {
      io = new IntersectionObserver((e) => (visible = e[0]?.isIntersecting ?? true), { rootMargin: '80px' })
      io.observe(svgRef.current)
    }
    const minStep = live.current.mini ? 1000 / 30 : 0

    const frame = (now: number) => {
      if (!visible || now - last < minStep) {
        raf = requestAnimationFrame(frame)
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = (now - t0) / 1000
      const L = live.current
      const amp = reduce ? 0.3 : 1
      const k = Math.min(1, dt * 9)

      // --- cuerpo / idle ---
      let y = 0
      let rot = 0
      let sq = 1
      if (L.idle === 'flotar') y = Math.sin(t * 1.8) * 9 * amp
      else if (L.idle === 'rebote') {
        const b = Math.abs(Math.sin(t * 2.6))
        y = -b * 12 * amp
        sq = 1 - (1 - b) * 0.025 * amp
      } else rot = Math.sin(t * 1.3) * 2.2 * amp
      if (L.laugh) {
        y += -Math.abs(Math.sin(t * 14)) * 6 * amp
        rot += Math.sin(t * 20) * 1.2 * amp
      }
      root.current?.setAttribute('transform', `translate(0 ${y.toFixed(2)}) rotate(${rot.toFixed(2)} 200 470)`)
      shadow.current?.setAttribute('rx', (95 + y * 1.4).toFixed(1))
      const breathe = 1 + Math.sin(t * 2.2) * 0.012 * amp
      body.current?.setAttribute('transform', `translate(200 420) scale(${(1 / breathe).toFixed(4)} ${(breathe * sq).toFixed(4)}) translate(-200 -420)`)

      // --- brazos ---
      const [tl, tr] = L.mini ? pose('idle', t) : L.suspense ? [8, -8] : pose(L.gesture, t)
      cur.l += (tl - cur.l) * k
      cur.r += (tr - cur.r) * k
      armL.current?.setAttribute('transform', `rotate(${cur.l.toFixed(2)} 122 298)`)
      armR.current?.setAttribute('transform', `rotate(${cur.r.toFixed(2)} 278 298)`)

      // --- cabeza ---
      let tt = HEAD_TILT[L.expression] + Math.sin(t * 1.1) * 2 * amp
      if (L.expression === 'dramatic') tt += Math.sin(t * 3) * 5 * amp
      if (L.expression === 'frustrated') tt += Math.sin(t * 22) * 1.2 * amp
      if (L.gesture === 'shrug' && !L.mini) tt += 6
      if (L.suspense) tt = -3 + Math.sin(t * 6) * 1
      const lv = L.level ? L.level() : 0
      cur.tilt += (tt - cur.tilt) * k
      const hy = (L.expression === 'tired' ? 6 : L.expression === 'surprised' ? -5 : 0) - lv * 3
      cur.hy += (hy - cur.hy) * k
      head.current?.setAttribute('transform', `translate(0 ${cur.hy.toFixed(2)}) rotate(${cur.tilt.toFixed(2)} 200 250)`)

      // --- parpadeo ---
      if (blinkStart < 0 && now > nextBlink) blinkStart = now
      let bs = 1
      if (blinkStart >= 0) {
        const p = (now - blinkStart) / 140
        bs = p < 1 ? 1 - Math.sin(p * Math.PI) * 0.92 : 1
        if (p >= 1) {
          blinkStart = -1
          nextBlink = now + (Math.random() < 0.2 ? 180 : 1800 + Math.random() * 3200)
        }
      }
      const glance = L.suspense ? 0 : Math.sin(t * 0.7) > 0.93 ? 6 : Math.sin(t * 0.53) > 0.95 ? -6 : 0
      eyes.current?.setAttribute('transform', `translate(${glance} 148) scale(1 ${bs.toFixed(3)}) translate(0 -148)`)

      // --- boca ---
      const target = Math.min(1, lv)
      cur.mouth += (target - cur.mouth) * Math.min(1, dt * 22)
      const mo = L.laugh && lv < 0.05 ? 0.35 + Math.abs(Math.sin(t * 16)) * 0.3 : cur.mouth
      mouth.current?.setAttribute('d', mouthPath(L.expression, mo))

      // --- extras de accesorios ---
      const flap = Math.sin(t * 3) * 7 * amp
      wingL.current?.setAttribute('transform', `rotate(${(-flap).toFixed(2)} 132 300)`)
      wingR.current?.setAttribute('transform', `rotate(${(-flap).toFixed(2)} 132 300)`)
      spin.current?.setAttribute('transform', `rotate(${((t * 25) % 360).toFixed(1)} 200 20)`)
      sheep.current?.setAttribute('transform', `translate(0 ${(-Math.abs(Math.sin(t * 3.4)) * 8 * amp).toFixed(2)})`)
      bulb.current?.setAttribute('opacity', (L.suspense ? (Math.sin(t * 18) > 0 ? 1 : 0.35) : 0.75 + Math.sin(t * 3) * 0.25).toFixed(2))

      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
    }
  }, [])

  const hideAntenna = ['gabriel', 'maria', 'jose', 'pastores', 'melchor', 'gaspar', 'baltasar'].includes(accessory)
  const baby = accessory === 'jesus'
  const showBlush = baby || expression === 'happy' || expression === 'proud' || laugh

  return (
    <svg
      ref={svgRef}
      className={`arquibot ${glitch ? 'is-glitch' : ''} ${mini ? 'is-mini' : ''} ${className}`}
      viewBox="0 -40 400 560"
      role="img"
      aria-label={title ?? 'ArquiBot'}
    >
      <defs>
        <radialGradient id={id('shell')} cx="0.35" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#eef3f7" />
          <stop offset="1" stopColor="#b8c6d3" />
        </radialGradient>
        <linearGradient id={id('visor')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c2a3a" />
          <stop offset="1" stopColor={VISOR} />
        </linearGradient>
        <linearGradient id={id('gold')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE9A8" />
          <stop offset="0.5" stopColor="#F2C14E" />
          <stop offset="1" stopColor="#B7862A" />
        </linearGradient>
        <radialGradient id={id('glow')}>
          <stop offset="0" stopColor={accent} stopOpacity="0.9" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <filter id={id('neon')} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <ellipse ref={shadow} cx="200" cy="500" rx="95" ry="13" fill="#000" opacity="0.35" />

      {accessory === 'pastores' && (
        <g ref={sheep}>
          <Sheep />
        </g>
      )}

      {baby && (
        <g>
          <ellipse cx="200" cy="300" rx="190" ry="170" fill={`url(#${id('glow')})`} opacity="0.55" />
          <circle cx="200" cy="208" r="118" fill="none" stroke={`url(#${id('gold')})`} strokeWidth="4" opacity="0.55" />
        </g>
      )}
      <g ref={root}>
      <g transform={baby ? 'translate(50 96) scale(0.75)' : undefined}>
        {/* Capa trasera: alas y capas */}
        {accessory === 'gabriel' && (
          <g>
            <g ref={wingL}>
              <Wing />
            </g>
            <g transform="translate(400 0) scale(-1 1)">
              <g ref={wingR}>
                <Wing />
              </g>
            </g>
          </g>
        )}
        {(accessory === 'melchor' || accessory === 'guardian') && (
          <path
            d="M124 262 Q84 380 96 472 L304 472 Q316 380 276 262 Z"
            fill={accessory === 'melchor' ? '#a3192b' : '#0e5a43'}
            stroke={`url(#${id('gold')})`}
            strokeWidth="5"
          />
        )}

        <g ref={body}>
          {/* Piernas */}
          <rect x="160" y="404" width="32" height="50" rx="14" fill={`url(#${id('shell')})`} />
          <rect x="208" y="404" width="32" height="50" rx="14" fill={`url(#${id('shell')})`} />
          <rect x="146" y="446" width="52" height="24" rx="12" fill={`url(#${id('shell')})`} stroke="#9fb0bf" strokeWidth="1.5" />
          <rect x="202" y="446" width="52" height="24" rx="12" fill={`url(#${id('shell')})`} stroke="#9fb0bf" strokeWidth="1.5" />
          <rect x="150" y="462" width="44" height="5" rx="2.5" fill={accent} opacity="0.8" />
          <rect x="206" y="462" width="44" height="5" rx="2.5" fill={accent} opacity="0.8" />

          {/* Torso */}
          <rect x="116" y="250" width="168" height="170" rx="64" fill={`url(#${id('shell')})`} stroke="#a9b9c7" strokeWidth="1.5" />
          <ellipse cx="160" cy="290" rx="26" ry="14" fill="#fff" opacity="0.7" />
          <rect x="156" y="300" width="88" height="54" rx="15" fill={`url(#${id('visor')})`} stroke={accent} strokeOpacity="0.5" strokeWidth="2" />
          <text x="200" y="334" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontWeight="800" fontSize="19" fill={accent} filter={mini ? undefined : `url(#${id('neon')})`}>
            {CHEST[accessory]}
          </text>
          <g className="ab-leds">
            <circle cx="176" cy="372" r="4" fill="#E23D4B" />
            <circle cx="192" cy="372" r="4" fill="#3FD07A" />
            <circle cx="208" cy="372" r="4" fill="#F2C14E" />
            <circle cx="224" cy="372" r="4" fill="#E23D4B" />
          </g>

          {/* Bufanda o corbatín */}
          {baby ? null : accessory === 'guardian' ? (
            <g transform="translate(200 272)">
              <path d="M0 0 L-26 -14 L-26 14 Z M0 0 L26 -14 L26 14 Z" fill="#c8102e" />
              <circle r="7" fill="#9e0c24" />
            </g>
          ) : (
            <g>
              <path d="M146 256 Q200 280 254 256 L258 272 Q200 298 142 272 Z" fill="#c8102e" />
              <path d="M150 262 Q200 284 250 262" stroke="#1d7a4b" strokeWidth="4" fill="none" />
              <g transform="rotate(-12 232 276)">
                <rect x="222" y="272" width="22" height="50" rx="6" fill="#c8102e" />
                <rect x="222" y="288" width="22" height="5" fill="#1d7a4b" />
                <rect x="222" y="302" width="22" height="5" fill="#1d7a4b" />
              </g>
            </g>
          )}
        </g>

        {/* Cabeza */}
        <g ref={head}>
          <rect x="184" y="232" width="32" height="30" rx="8" fill="#c9d5df" />
          {!hideAntenna && (
            <g>
              <line x1="200" y1="62" x2="200" y2="26" stroke="#cfd8e0" strokeWidth="6" strokeLinecap="round" />
              {accessory === 'estrella' ? (
                <g ref={spin}>
                  <circle cx="200" cy="20" r="46" fill={`url(#${id('glow')})`} />
                  <path d={starPath(200, 20, 34, 14)} fill={`url(#${id('gold')})`} stroke="#fff3c4" strokeWidth="2" />
                </g>
              ) : accessory === 'guardian' ? (
                <g ref={bulb}>
                  <circle cx="200" cy="14" r="30" fill={`url(#${id('glow')})`} />
                  <rect x="186" y="-4" width="28" height="34" rx="6" fill="#FFD27A" stroke={`url(#${id('gold')})`} strokeWidth="4" />
                  <rect x="190" y="-12" width="20" height="8" rx="3" fill={`url(#${id('gold')})`} />
                </g>
              ) : (
                <g ref={bulb}>
                  <circle cx="200" cy="22" r="24" fill={`url(#${id('glow')})`} />
                  <circle cx="200" cy="22" r="10" fill={accent} />
                </g>
              )}
            </g>
          )}
          <circle cx="88" cy="152" r="22" fill={`url(#${id('shell')})`} stroke="#a9b9c7" strokeWidth="1.5" />
          <circle cx="312" cy="152" r="22" fill={`url(#${id('shell')})`} stroke="#a9b9c7" strokeWidth="1.5" />
          <circle cx="88" cy="152" r="11" fill="none" stroke={`url(#${id('gold')})`} strokeWidth="5" />
          <circle cx="312" cy="152" r="11" fill="none" stroke={`url(#${id('gold')})`} strokeWidth="5" />
          <rect x="88" y="58" width="224" height="190" rx="72" fill={`url(#${id('shell')})`} stroke="#a9b9c7" strokeWidth="1.5" />
          <ellipse cx="140" cy="84" rx="34" ry="14" fill="#fff" opacity="0.85" transform="rotate(-18 140 84)" />
          <rect x="112" y="92" width="176" height="128" rx="48" fill={`url(#${id('visor')})`} />
          <rect x="112" y="92" width="176" height="128" rx="48" fill="none" stroke={accent} strokeOpacity="0.35" strokeWidth="2" />
          <path d="M132 108 Q170 98 214 102" stroke="#fff" strokeOpacity="0.18" strokeWidth="6" fill="none" strokeLinecap="round" />
          <g className="ab-face" filter={mini ? undefined : `url(#${id('neon')})`}>
            <g transform={baby ? 'translate(200 150) scale(1.18) translate(-200 -150)' : undefined}>
              <g ref={eyes}>
                <Eyes expr={suspense ? 'neutral' : expression} />
              </g>
            </g>
            <Brows expr={suspense ? 'neutral' : expression} />
            <path ref={mouth} transform="translate(200 192)" d={mouthPath(expression, 0)} fill={EYE} fillOpacity="0.85" stroke={EYE} strokeWidth="4" strokeLinejoin="round" />
          </g>
          {showBlush && (
            <g fill="#FF7A9A" opacity="0.45">
              <ellipse cx="136" cy="186" rx="12" ry="7" />
              <ellipse cx="264" cy="186" rx="12" ry="7" />
            </g>
          )}
          <HeadAccessory accessory={accessory} gold={`url(#${id('gold')})`} glow={`url(#${id('glow')})`} />
        </g>

        {accessory === 'pastores' && <path d="M116 488 L116 262 Q116 222 144 222 Q168 222 166 248" stroke="#8a5a2b" strokeWidth="9" fill="none" strokeLinecap="round" />}
        {/* Brazos (encima para poder tocarse la cara) */}
        <g ref={armL}>
          <Arm x={105} accent={accent} shell={`url(#${id('shell')})`} />
        </g>
        <g ref={armR}>
          <Arm x={261} accent={accent} shell={`url(#${id('shell')})`} />
          <HandItem accessory={accessory} gold={`url(#${id('gold')})`} />
        </g>
      </g>
      </g>
      {baby && <Manger gold={`url(#${id('gold')})`} />}
    </svg>
  )
}

function Arm({ x, accent, shell }: { x: number; accent: string; shell: string }) {
  const cx = x + 17
  return (
    <>
      <rect x={x} y={288} width={34} height={106} rx={17} fill={shell} stroke="#a9b9c7" strokeWidth="1.5" />
      <rect x={x + 2} y={340} width={30} height={7} rx={3.5} fill={accent} opacity="0.85" />
      <circle cx={cx} cy={398} r={19} fill={shell} stroke="#a9b9c7" strokeWidth="1.5" />
    </>
  )
}


/** Pesebre con manta para el Niño Jesús (ArquiBot bebé). */
function Manger({ gold }: { gold: string }) {
  return (
    <g>
      <path d="M96 470 L66 508 M110 470 L136 508 M304 470 L334 508 M290 470 L264 508" stroke="#5a3a1c" strokeWidth="9" strokeLinecap="round" />
      <path d="M68 368 L332 368 L306 474 L94 474 Z" fill="#8a5a2b" stroke="#5a3a1c" strokeWidth="3" />
      <path d="M78 400 H322 M86 432 H314" stroke="#6b4423" strokeWidth="3" />
      <g stroke="#E9C46A" strokeWidth="4" strokeLinecap="round">
        <path d="M76 368 l-8 -14 M98 366 l2 -16 M128 368 l-6 -12 M272 368 l6 -14 M302 366 l-2 -16 M324 368 l8 -12" />
      </g>
      <path d="M92 346 Q200 318 308 346 L322 392 Q200 414 78 392 Z" fill="#FFF6E0" stroke={gold} strokeWidth="3" />
      <path d="M100 360 Q200 338 300 360" stroke="#F2C14E" strokeWidth="2" strokeDasharray="5 6" fill="none" opacity="0.8" />
      <path d="M200 372 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" fill="#F2C14E" />
    </g>
  )
}

function Wing() {
  return (
    <g>
      <path
        d="M134 292 C 84 226, 16 222, 4 262 C 26 272, 34 292, 22 314 C 50 316, 62 336, 50 358 C 86 360, 114 340, 136 328 Z"
        fill="#ffffff"
        stroke="#F2C14E"
        strokeWidth="3"
      />
      <path d="M120 300 C 90 280, 50 270, 22 276 M120 314 C 90 306, 60 306, 36 320 M122 326 C 100 330, 80 338, 64 352" stroke="#e7d9a8" strokeWidth="3" fill="none" />
    </g>
  )
}

function Sheep() {
  return (
    <g transform="translate(0 392)">
      <rect x="20" y="62" width="7" height="22" rx="3" fill="#2b2f3a" />
      <rect x="54" y="62" width="7" height="22" rx="3" fill="#2b2f3a" />
      <g fill="#f6f6f2" stroke="#d9d9cf" strokeWidth="1.5">
        <circle cx="26" cy="44" r="18" />
        <circle cx="46" cy="34" r="20" />
        <circle cx="64" cy="46" r="18" />
        <circle cx="36" cy="58" r="16" />
        <circle cx="56" cy="60" r="16" />
      </g>
      <rect x="70" y="30" width="28" height="30" rx="11" fill="#2b2f3a" />
      <circle cx="80" cy="42" r="3.5" fill={EYE} />
      <circle cx="90" cy="42" r="3.5" fill={EYE} />
      <text x="44" y="104" textAnchor="middle" fontSize="11" fontFamily="ui-monospace, monospace" fill="#cfe" opacity="0.8">
        oveja_47
      </text>
    </g>
  )
}

function HeadAccessory({ accessory, gold, glow }: { accessory: Accessory; gold: string; glow: string }) {
  switch (accessory) {
    case 'gabriel':
      return (
        <g className="ab-halo">
          <ellipse cx="200" cy="30" rx="80" ry="26" fill={glow} opacity="0.6" />
          <ellipse cx="200" cy="30" rx="60" ry="12" fill="none" stroke={gold} strokeWidth="8" />
        </g>
      )
    case 'maria':
      return (
        <g>
          <path
            d="M78 170 Q70 36 200 34 Q330 36 322 170 L334 312 Q300 290 298 170 Q298 74 200 72 Q102 74 102 170 Q100 290 66 312 Z"
            fill="#a9d4f5"
            stroke={gold}
            strokeWidth="4"
          />
          <path d="M120 52 Q200 30 280 52" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="5" fill="none" />
        </g>
      )
    case 'jose':
      return (
        <g>
          <path d="M108 92 Q108 24 200 22 Q292 24 292 92 Z" fill={gold} />
          <rect x="94" y="84" width="212" height="16" rx="8" fill="#C9962F" />
          <rect x="190" y="24" width="20" height="62" rx="6" fill="#FFE9A8" opacity="0.7" />
          <text x="200" y="74" textAnchor="middle" fontSize="16" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#6b4a12">
            ARQ
          </text>
        </g>
      )
    case 'pastores':
      return (
        <g>
          <path d="M84 150 Q80 36 200 36 Q320 36 316 150 L304 160 Q306 70 200 68 Q94 70 96 160 Z" fill="#e9d8b4" stroke="#c7b07f" strokeWidth="2" />
          <path d="M96 92 Q200 56 304 92 L300 106 Q200 72 100 106 Z" fill="#1d7a4b" />
          <path d="M310 140 Q330 210 318 262" stroke="#e9d8b4" strokeWidth="16" fill="none" strokeLinecap="round" />
        </g>
      )
    case 'melchor':
      return (
        <g>
          <path d="M128 76 L122 22 L158 50 L200 6 L242 50 L278 22 L272 76 Z" fill={gold} stroke="#B7862A" strokeWidth="2" />
          <rect x="124" y="64" width="152" height="16" rx="5" fill="#C9962F" />
          <circle cx="200" cy="72" r="6" fill="#c8102e" />
          <circle cx="164" cy="72" r="5" fill="#1d7a4b" />
          <circle cx="236" cy="72" r="5" fill="#1d7a4b" />
          <circle cx="122" cy="22" r="6" fill="#FFE9A8" />
          <circle cx="200" cy="6" r="7" fill="#FFE9A8" />
          <circle cx="278" cy="22" r="6" fill="#FFE9A8" />
        </g>
      )
    case 'gaspar':
      return (
        <g>
          <path d="M106 96 Q92 26 200 20 Q308 26 294 96 Q250 72 200 74 Q150 72 106 96 Z" fill="#1f8a5b" stroke="#145c3d" strokeWidth="2" />
          <path d="M118 70 Q200 40 282 70 M126 50 Q200 26 274 50" stroke="#145c3d" strokeWidth="4" fill="none" />
          <path d="M206 50 Q236 -6 214 -24" stroke="#fff6dc" strokeWidth="9" fill="none" strokeLinecap="round" />
          <circle cx="200" cy="56" r="12" fill={gold} />
          <circle cx="200" cy="56" r="6" fill="#c8102e" />
        </g>
      )
    case 'baltasar':
      return (
        <g>
          <path d="M138 72 Q138 14 200 12 Q262 14 262 72 Z" fill="#b3202e" />
          <path d="M132 78 L132 40 L156 58 L178 34 L200 56 L222 34 L244 58 L268 40 L268 78 Z" fill={gold} stroke="#B7862A" strokeWidth="2" />
          <circle cx="200" cy="8" r="8" fill={gold} />
          <circle cx="200" cy="68" r="6" fill="#1d7a4b" />
        </g>
      )
    default:
      return null
  }
}

function HandItem({ accessory, gold }: { accessory: Accessory; gold: string }) {
  switch (accessory) {
    case 'estrella':
      return (
        <g transform="translate(278 432)">
          <path d="M0 34 C -18 12 -20 2 -20 -6 A20 20 0 0 1 20 -6 C 20 2 18 12 0 34 Z" fill="#E23D4B" stroke="#fff" strokeWidth="2" />
          <circle cy="-6" r="7" fill="#fff" />
        </g>
      )
    case 'gabriel':
      return (
        <g>
          <path d="M270 404 L294 452" stroke={gold} strokeWidth="9" strokeLinecap="round" />
          <path d="M286 440 L318 470 Q300 488 280 476 Z" fill={gold} />
        </g>
      )
    case 'maria':
      return (
        <g transform="translate(252 396)">
          <rect width="50" height="62" rx="7" fill="#F7EEDB" stroke="#C9962F" strokeWidth="2" />
          <rect x="16" y="-6" width="18" height="10" rx="3" fill="#C9962F" />
          <text x="25" y="22" textAnchor="middle" fontSize="11" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#6b4a12">
            REQ
          </text>
          <rect x="8" y="30" width="34" height="4" rx="2" fill="#bba67a" />
          <rect x="8" y="40" width="26" height="4" rx="2" fill="#bba67a" />
          <path d="M8 50 l4 4 8 -8" stroke="#1d7a4b" strokeWidth="3" fill="none" />
        </g>
      )
    case 'jose':
      return (
        <g>
          <rect x="246" y="390" width="70" height="20" rx="10" fill="#2f6fb3" />
          <ellipse cx="316" cy="400" rx="6" ry="10" fill="#cfe3ff" />
          <path d="M256 396 h40 M256 404 h30" stroke="#cfe3ff" strokeWidth="2" />
        </g>
      )
    case 'melchor':
      return (
        <g transform="translate(250 398)">
          <rect width="56" height="38" rx="6" fill={gold} stroke="#8a611c" strokeWidth="2" />
          <path d="M0 12 H56" stroke="#8a611c" strokeWidth="2" />
          <circle cx="28" cy="22" r="5" fill="#c8102e" />
        </g>
      )
    case 'gaspar':
      return (
        <g>
          <path d="M278 414 C 300 450, 246 462, 270 494" stroke="#2b2f3a" strokeWidth="6" fill="none" strokeLinecap="round" />
          <rect x="260" y="490" width="20" height="18" rx="3" fill="#dfe6ec" stroke="#2b2f3a" strokeWidth="2" />
          <circle cx="270" cy="500" r="3" fill="#3FD07A" />
        </g>
      )
    case 'baltasar':
      return (
        <g>
          <path d="M282 408 L298 434" stroke="#6b4a12" strokeWidth="8" strokeLinecap="round" />
          <circle cx="310" cy="452" r="20" fill="#bdf3ff" fillOpacity="0.35" stroke={gold} strokeWidth="6" />
          <path d="M300 444 q6 -6 14 -2" stroke="#fff" strokeWidth="3" fill="none" />
        </g>
      )
    case 'guardian':
      return (
        <g>
          <circle cx="278" cy="420" r="11" fill="none" stroke={gold} strokeWidth="6" />
          <rect x="275" y="430" width="6" height="40" fill={gold} />
          <rect x="281" y="452" width="12" height="5" fill={gold} />
          <rect x="281" y="462" width="9" height="5" fill={gold} />
        </g>
      )
    default:
      return null
  }
}
