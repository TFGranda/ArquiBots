import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import type { Fx } from '../config/types.ts'
import { Confetti } from './Confetti.tsx'

/** Efectos visuales ligados a cada línea de la historia. */
export function Effects({ fx, k }: { fx?: Fx; k: number }) {
  return (
    <div className="fx-layer" aria-hidden="true">
      <AnimatePresence mode="wait">
        {fx && (
          <motion.div
            key={`${fx}-${k}`}
            className="fx-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
          >
            {render(fx, k)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Card({ children, side = 'left', tone = 'gold' }: { children: ReactNode; side?: 'left' | 'right' | 'center'; tone?: 'gold' | 'red' | 'green' | 'blue' }) {
  const from = side === 'left' ? -60 : side === 'right' ? 60 : 0
  return (
    <motion.div
      className={`fx-card fx-${side} tone-${tone}`}
      initial={{ x: from, y: side === 'center' ? -30 : 0, opacity: 0, rotate: side === 'left' ? -4 : 4 }}
      animate={{ x: 0, y: 0, opacity: 1, rotate: side === 'left' ? -2 : side === 'right' ? 2 : 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
    >
      {children}
    </motion.div>
  )
}

function Check({ d = 0 }: { d?: number }) {
  return (
    <motion.svg viewBox="0 0 20 20" className="fx-check" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: d, type: 'spring' }}>
      <circle cx="10" cy="10" r="9" fill="#1d7a4b" />
      <path d="M5.5 10.5 l3 3 6 -7" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </motion.svg>
  )
}

function Counter({ to, ms = 1800, pad = 3 }: { to: number; ms?: number; pad?: number }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms)
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, ms])
  return <>{String(n).padStart(pad, '0')}</>
}

function Stamp({ text, tone = 'red', delay = 0.6 }: { text: string; tone?: 'red' | 'green' | 'gold'; delay?: number }) {
  return (
    <motion.div
      className={`fx-stamp stamp-${tone}`}
      initial={{ scale: 3, opacity: 0, rotate: -25 }}
      animate={{ scale: 1, opacity: 1, rotate: -12 }}
      transition={{ delay, type: 'spring', stiffness: 400, damping: 16 }}
    >
      {text}
    </motion.div>
  )
}

function render(fx: Fx, k: number): ReactNode {
  switch (fx) {
    case 'gps':
      return (
        <Card side="left" tone="green">
          <div className="fx-title">Ubicación en tiempo real</div>
          <div className="fx-map">
            <svg viewBox="0 0 160 90">
              <path d="M0 30 H160 M0 60 H160 M40 0 V90 M100 0 V90" stroke="#2c6b55" strokeWidth="1" />
              <path d="M10 80 Q60 20 150 12" stroke="#F2C14E" strokeWidth="2" strokeDasharray="4 4" fill="none" />
              {[0, 1, 2].map((i) => (
                <motion.circle
                  key={i}
                  r="4"
                  fill={['#F2C14E', '#E85D5D', '#3FD0A0'][i]}
                  initial={{ cx: 20, cy: 70 }}
                  animate={{ cx: [20, 40 + i * 30, 10 + i * 50, 140 - i * 60], cy: [70, 40 - i * 10, 85 - i * 20, 20 + i * 25] }}
                  transition={{ duration: 3, repeat: Infinity, repeatType: 'mirror' }}
                />
              ))}
              <motion.g initial={{ y: -40 }} animate={{ y: 0 }} transition={{ type: 'spring', delay: 0.2 }}>
                <path d="M150 12 c-6 -8 -6 -12 0 -16 c6 4 6 8 0 16z" fill="#E23D4B" />
              </motion.g>
            </svg>
          </div>
          <div className="fx-small">Reyes Magos: 3 · Desviados: 3</div>
        </Card>
      )
    case 'reboot':
      return (
        <Card side="right" tone="red">
          <motion.svg viewBox="0 0 40 40" className="fx-icon" animate={{ rotate: 360 }} transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}>
            <path d="M20 6 v14" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
            <path d="M12 11 a12 12 0 1 0 16 0" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
          </motion.svg>
          <div className="fx-title">Reiniciando estrella…</div>
          <div className="fx-bar">
            <motion.span initial={{ width: '0%' }} animate={{ width: '97%' }} transition={{ duration: 2.5 }} />
          </div>
          <div className="fx-small">Tiempo estimado: 2.000 años</div>
        </Card>
      )
    case 'mail':
      return (
        <>
          {Array.from({ length: 7 }).map((_, i) => (
            <motion.svg
              key={i}
              viewBox="0 0 40 28"
              className="fx-envelope"
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
              animate={{ x: (i - 3) * 55, y: -160 - (i % 3) * 50, opacity: [0, 1, 1, 0], scale: 1, rotate: (i - 3) * 12 }}
              transition={{ duration: 2.2, delay: i * 0.18 }}
            >
              <rect width="40" height="28" rx="4" fill="#fff" />
              <path d="M2 3 L20 16 L38 3" stroke="#c8102e" strokeWidth="2.5" fill="none" />
            </motion.svg>
          ))}
          <Card side="right" tone="gold">
            <div className="fx-chip">Para: María</div>
            <div className="fx-chip">CC: Todos</div>
            <div className="fx-chip">CCO: Los curiosos</div>
            <div className="fx-chip">Adjunto: evidencia.pdf</div>
          </Card>
        </>
      )
    case 'request':
      return (
        <Card side="left" tone="blue">
          <div className="fx-title">REQ-0001 · Hospedaje</div>
          <ul className="fx-list">
            <li>Habitación cómoda</li>
            <li>Privacidad</li>
            <li>Buena ventilación</li>
            <li>Lugar seguro para el bebé</li>
          </ul>
          <Stamp text="VERSIÓN MVP" tone="gold" delay={1.2} />
        </Card>
      )
    case 'blueprint':
      return (
        <Card side="left" tone="blue">
          <div className="fx-title">Plano: Pesebre v1.0</div>
          <svg viewBox="0 0 160 100" className="fx-blueprint">
            <motion.path
              d="M20 90 V45 L80 12 L140 45 V90 Z M60 90 V60 H100 V90 M80 12 V2"
              stroke="#cfe3ff"
              strokeWidth="2"
              fill="none"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2 }}
            />
          </svg>
          <div className="fx-small">
            Puerta: fase dos · Deuda técnica: $<Counter to={9999} ms={3000} pad={4} />
          </div>
        </Card>
      )
    case 'sheep':
      return (
        <Card side="right" tone="green">
          <div className="fx-title">IA de visión · conteo</div>
          <div className="fx-big">
            <Counter to={147} ms={2600} />
          </div>
          <div className="fx-small">ovejas detectadas (12 reales, 135 nubes)</div>
          <Stamp text="zzz…" tone="green" delay={2.2} />
        </Card>
      )
    case 'budget':
      return (
        <>
          {Array.from({ length: 9 }).map((_, i) => (
            <motion.div
              key={i}
              className="fx-coin"
              initial={{ y: -40, x: (i - 4) * 34, opacity: 0 }}
              animate={{ y: 380, opacity: [0, 1, 1, 0], rotate: 540 }}
              transition={{ duration: 1.8, delay: i * 0.12, ease: 'easeIn' }}
            />
          ))}
          <Card side="right" tone="red">
            <div className="fx-title">Presupuesto navideño</div>
            <div className="fx-bar big">
              <motion.span initial={{ width: '100%' }} animate={{ width: '12%' }} transition={{ duration: 1.6, delay: 0.5 }} />
            </div>
            <div className="fx-small">
              Oro · Incienso · Mirra → <b>Tarjeta digital</b>
            </div>
          </Card>
        </>
      )
    case 'cloud':
      return (
        <Card side="center" tone="blue">
          <div className="fx-row">
            <svg viewBox="0 0 60 40" className="fx-icon">
              <path d="M15 34 a10 10 0 0 1 0 -20 a14 14 0 0 1 27 -2 a10 10 0 0 1 3 22 z" fill="#cfe3ff" />
              <text x="30" y="28" textAnchor="middle" fontSize="8" fill="#0c2a3a">NUBE</text>
            </svg>
            <motion.svg viewBox="0 0 80 20" className="fx-link" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <path d="M2 10 H78" stroke="#F2C14E" strokeWidth="3" strokeDasharray="6 5" />
              <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.9, type: 'spring' }} style={{ originX: '40px', originY: '10px' }}>
                <circle cx="40" cy="10" r="9" fill="#c8102e" />
                <path d="M35 5 L45 15 M45 5 L35 15" stroke="#fff" strokeWidth="2.5" />
              </motion.g>
            </motion.svg>
            <svg viewBox="0 0 60 40" className="fx-icon">
              <path d="M8 34 V22 Q8 12 18 12 Q22 4 30 10 Q38 4 42 12 Q52 12 52 22 V34" fill="#d9a066" />
              <text x="30" y="30" textAnchor="middle" fontSize="7" fill="#3b2410">LOCAL</text>
            </svg>
          </div>
          <div className="fx-small">Estrella ↔ Camello: INCOMPATIBLE</div>
        </Card>
      )
    case 'bug':
      return (
        <Card side="right" tone="red">
          <svg viewBox="0 0 40 40" className="fx-icon">
            <ellipse cx="20" cy="22" rx="9" ry="12" fill="#c8102e" />
            <circle cx="20" cy="9" r="5" fill="#c8102e" />
            <path d="M11 16 L4 12 M11 22 H3 M11 28 L4 32 M29 16 L36 12 M29 22 H37 M29 28 L36 32" stroke="#c8102e" strokeWidth="2.5" />
          </svg>
          <div className="fx-title">BUG-001 · Severidad: crítica</div>
          <div className="fx-small">«El pesebre no tiene puerta»</div>
          <Stamp text="DEFECTO CRÍTICO" tone="red" delay={0.5} />
        </Card>
      )
    case 'camera':
      return (
        <>
          <motion.div className="fx-flash" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.9, 0, 0.8, 0, 0.7, 0] }} transition={{ duration: 1.2 }} />
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="fx-polaroid"
              initial={{ y: 200, opacity: 0, rotate: 0 }}
              animate={{ y: 0, opacity: 1, rotate: (i - 1) * 10 }}
              transition={{ delay: 0.3 + i * 0.25, type: 'spring' }}
              style={{ left: `${18 + i * 24}%` }}
            >
              <div className="ph" />
              <span>evidencia_{String(i + 1).padStart(2, '0')}.png</span>
            </motion.div>
          ))}
        </>
      )
    case 'checklist':
      return (
        <Card side="left" tone="green">
          <div className="fx-title">Plan de pruebas</div>
          {['Unitarias', 'Integración', 'Humo (incienso)', 'Regresión'].map((t, i) => (
            <div className="fx-check-row" key={t}>
              <Check d={0.3 + i * 0.4} /> {t}
            </div>
          ))}
        </Card>
      )
    case 'timeline':
      return (
        <Card side="center" tone="gold">
          <div className="fx-title">Proyecto Belén · 9 meses</div>
          <div className="fx-bar big">
            <motion.span initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 2.6 }} />
          </div>
          <div className="fx-small">
            Reuniones: <Counter to={487} ms={2600} /> · Reyes perdidos: 3 · Puertas: 0
          </div>
        </Card>
      )
    case 'stars':
      return (
        <>
          {Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * Math.PI * 2
            return (
              <motion.svg
                key={i}
                viewBox="0 0 20 20"
                className="fx-star"
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{ x: Math.cos(a) * 160, y: Math.sin(a) * 160 - 60, scale: [0, 1.2, 0.8], opacity: [1, 1, 0] }}
                transition={{ duration: 1.8, delay: (i % 4) * 0.08 }}
              >
                <path d="M10 0 L12.4 7.6 L20 10 L12.4 12.4 L10 20 L7.6 12.4 L0 10 L7.6 7.6 Z" fill="#FFE08A" />
              </motion.svg>
            )
          })}
        </>
      )
    case 'calendar':
      return (
        <Card side="center" tone="red">
          <div className="fx-cal">
            <div className="fx-cal-top">LUNES</div>
            <div className="fx-cal-day">08:00</div>
          </div>
          <div className="fx-title">Revisión de pendientes</div>
          <div className="fx-small">Asistencia: obligatoria · Café: recomendado</div>
        </Card>
      )
    case 'confetti':
      return <Confetti fire={k} amount={90} />
    case 'glitch':
      return <div className="fx-glitch" />
  }
}
