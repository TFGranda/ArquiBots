import { motion } from 'framer-motion'
import { stations } from '../config/stations.ts'
import { ArquiBot } from './ArquiBot.tsx'

/** Posición de cada personaje en el nacimiento (porcentajes del escenario). */
const SLOTS: Record<string, { x: number; y: number; w: number; z: number }> = {
  '01': { x: 50, y: 2, w: 20, z: 1 },
  '02': { x: 15, y: 10, w: 24, z: 2 },
  '03': { x: 28, y: 37, w: 23, z: 4 },
  '04': { x: 72, y: 37, w: 23, z: 4 },
  '05': { x: 11, y: 50, w: 24, z: 5 },
  '06': { x: 19, y: 71, w: 24, z: 6 },
  '07': { x: 81, y: 71, w: 24, z: 6 },
  '08': { x: 89, y: 50, w: 22, z: 5 },
  '09': { x: 50, y: 51, w: 30, z: 7 },
}

export function BelenScene({ visited, onSlot, complete }: { visited: string[]; onSlot?: (id: string) => void; complete: boolean }) {
  // El establo se construye cuando José (Arquitectura) entra al Belén.
  const portal = visited.includes('04')
  const baby = visited.includes('09')
  return (
    <div className={`belen ${complete ? 'is-complete' : ''}`}>
      <svg className="belen-bg" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <radialGradient id="belen-warm" cx="0.5" cy="0.62" r="0.5">
            <stop offset="0" stopColor="#FFD27A" stopOpacity={complete ? 0.7 : portal ? 0.35 : 0.12} />
            <stop offset="1" stopColor="#FFD27A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="150" cy="250" rx="150" ry="150" fill="url(#belen-warm)" />
        {/* Suelo */}
        <path d="M0 330 Q150 300 300 330 L300 400 L0 400 Z" fill="#0b2a1f" />
        <path d="M40 336 l10 -8 M70 330 l6 -10 M230 330 l8 -10 M262 338 l10 -8" stroke="#C9962F" strokeWidth="2" opacity="0.6" />
        {/* Establo: plano azul si el Portal no está desbloqueado */}
        {portal ? (
          <g>
            <path d="M58 150 L150 88 L242 150 Z" fill="#5a3a1c" stroke="#C9962F" strokeWidth="3" />
            <path d="M66 148 L150 94 L234 148" stroke="#e9d8b4" strokeWidth="5" fill="none" opacity="0.7" />
            <rect x="74" y="148" width="12" height="170" fill="#6b4a26" />
            <rect x="214" y="148" width="12" height="170" fill="#6b4a26" />
            <rect x="86" y="300" width="128" height="18" fill="#8a6234" opacity="0.6" />
          </g>
        ) : (
          <g stroke="#7fb3ff" strokeWidth="1.5" fill="none" strokeDasharray="5 5" opacity="0.7">
            <path d="M58 150 L150 88 L242 150 Z" />
            <rect x="74" y="148" width="12" height="170" />
            <rect x="214" y="148" width="12" height="170" />
            <text x="150" y="136" textAnchor="middle" fontSize="10" fill="#7fb3ff" stroke="none" fontFamily="ui-monospace, monospace">
              PORTAL EN CONSTRUCCIÓN
            </text>
          </g>
        )}
        {/* Pesebre (vacío hasta que llega el usuario final) */}
        {!baby && (
        <g transform="translate(150 268)">
          <path d="M-34 0 L34 0 L26 26 L-26 26 Z" fill="none" stroke="#7fb3ff" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M-30 26 L-38 44 M30 26 L38 44" stroke="#7fb3ff" strokeWidth="3" strokeDasharray="4 4" />
        </g>
        )}
      </svg>

      {stations.map((s) => {
        const slot = SLOTS[s.id]
        const on = visited.includes(s.id)
        return (
          <button
            type="button"
            key={s.id}
            className={`slot ${on ? 'on' : 'off'}`}
            style={{ left: `${slot.x}%`, top: `${slot.y}%`, width: `${slot.w}%`, zIndex: slot.z, ['--c' as string]: s.accent }}
            onClick={() => onSlot?.(s.id)}
            aria-label={on ? `${s.character}: desbloqueado` : `Estación ${s.id}: pendiente`}
          >
            {on ? (
              <motion.div initial={{ scale: 0, y: -30 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
                <ArquiBot accessory={s.accessory} accent={s.accent} expression="happy" idle={s.motion.idle} mini title={s.character} />
              </motion.div>
            ) : (
              <div className="slot-ghost">
                <span>{s.id}</span>
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
