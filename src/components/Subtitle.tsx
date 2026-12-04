import { AnimatePresence, motion } from 'framer-motion'
import { estimateMs } from '../lib/voice.ts'

/** Subtítulo sincronizado: las palabras aparecen al ritmo aproximado de la voz. */
export function Subtitle({ speaker, text, k, rate = 1, punch = false }: { speaker: string; text?: string; k: number; rate?: number; punch?: boolean }) {
  const words = text ? text.split(/\s+/) : []
  const total = text ? estimateMs(text, rate) / 1000 : 0
  const step = words.length ? Math.min(0.18, (total * 0.8) / words.length) : 0
  return (
    <div className="subtitle" aria-live="polite">
      <div className="subtitle-name">{speaker}</div>
      <AnimatePresence mode="wait">
        {text && (
          <motion.p
            key={k}
            className={`subtitle-text ${punch ? 'is-punch' : ''}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
          >
            {words.map((w, i) => (
              <motion.span key={i} initial={{ opacity: 0.18 }} animate={{ opacity: 1 }} transition={{ delay: i * step, duration: 0.2 }}>
                {w}{' '}
              </motion.span>
            ))}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
