import { motion } from 'framer-motion'
import { useState, type ReactNode } from 'react'
import { isMusicEnabled, setMusicEnabled } from '../lib/music.ts'
import { stations } from '../config/stations.ts'

export function SoundIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M4 9 h4 l5 -4 v14 l-5 -4 h-4 z" fill="currentColor" />
      {off ? (
        <path d="M16 9 l5 6 M21 9 l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M16 8.5 q3 3.5 0 7 M18.5 6 q5 6 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
      )}
    </svg>
  )
}

export function StarIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden="true">
      <path d="M10 0 L12.4 7.6 L20 10 L12.4 12.4 L10 20 L7.6 12.4 L0 10 L7.6 7.6 Z" fill="currentColor" />
    </svg>
  )
}

export function Btn({
  children,
  onClick,
  variant = 'ghost',
  icon,
  className = '',
}: {
  children: ReactNode
  onClick: () => void
  variant?: 'primary' | 'ghost' | 'gold'
  icon?: ReactNode
  className?: string
}) {
  return (
    <motion.button
      type="button"
      className={`btn btn-${variant} ${className}`}
      onClick={onClick}
      whileTap={{ scale: 0.94 }}
      whileHover={{ y: -2 }}
    >
      {icon && <span className="btn-icon">{icon}</span>}
      <span>{children}</span>
    </motion.button>
  )
}

export function ProgressDots({ visited, current }: { visited: string[]; current?: string }) {
  return (
    <div className="dots" aria-label={`${visited.length} de ${stations.length} estaciones`}>
      {stations.map((s) => (
        <span key={s.id} className={`dot ${visited.includes(s.id) ? 'on' : ''} ${current === s.id ? 'cur' : ''}`} style={{ ['--c' as string]: s.accent }} />
      ))}
    </div>
  )
}

/** Activa o desactiva el villancico de fondo (se recuerda en el teléfono). */
export function MusicToggle() {
  const [on, setOn] = useState(isMusicEnabled())
  return (
    <button
      type="button"
      className={`icon-btn ${on ? '' : 'is-off'}`}
      onClick={() => {
        setMusicEnabled(!on)
        setOn(!on)
      }}
      aria-label={on ? 'Quitar música de fondo' : 'Poner música de fondo'}
      title={on ? 'Quitar música de fondo' : 'Poner música de fondo'}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M9 17.5a2.5 2.5 0 1 1-2-2.45V5l11-2v11.5a2.5 2.5 0 1 1-2-2.45V6.2L9 7.5z" fill="currentColor" />
        {!on && <path d="M4 4 L20 20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}
      </svg>
    </button>
  )
}
