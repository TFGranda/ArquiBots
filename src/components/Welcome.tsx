import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { stations } from '../config/stations.ts'
import { team } from '../config/team.ts'
import { unlockAudio } from '../lib/audio.ts'
import { startMusic } from '../lib/music.ts'
import { speaker } from '../lib/voice.ts'
import { ArquiBot } from './ArquiBot.tsx'
import { StarIcon } from './ui.tsx'

/**
 * Bienvenida a la ruta (solo texto y música). Aparece una vez por teléfono,
 * en la primera estación que escanee el visitante, sea cual sea.
 */
const LINES = [
  { k: 'presenta', text: `${team.name} presentan…` },
  { k: 'titulo', text: '' },
  { k: 'nueve', text: 'Nueve estaciones. Nueve incidentes. Un solo despliegue.' },
  { k: 'instrucciones', text: 'Escanea cada QR, desbloquea a los personajes y completa tu Belén.' },
]
const STEP_MS = [2600, 3800, 3400, 3800]

export function Welcome({ onDone }: { onDone: () => void }) {
  // -1 = esperando el primer toque (necesario para activar la música en móviles)
  const [step, setStep] = useState(-1)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const begin = () => {
    speaker.primeSpeech()
    speaker.primeAudioElement()
    void unlockAudio().then(startMusic)
    setStep(0)
    let t = 0
    STEP_MS.forEach((ms, i) => {
      t += ms
      timers.current.push(setTimeout(() => setStep(i + 1), t))
    })
  }

  const skip = () => {
    timers.current.forEach(clearTimeout)
    setStep(LINES.length)
  }

  const final = step >= LINES.length

  return (
    <motion.div className="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.6 } }}>
      <div className="welcome-glow" />

      {step === -1 && (
        <motion.div className="welcome-gate" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <motion.div className="welcome-star" animate={{ rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}>
            <StarIcon size={64} />
          </motion.div>
          <p className="welcome-k">{team.experience}</p>
          <button type="button" className="cta" onClick={begin}>
            <span className="cta-ring" />
            <StarIcon size={18} />
            <span>Entrar a Belén</span>
          </button>
          <p className="hint">Sube el volumen</p>
        </motion.div>
      )}

      {step >= 0 && !final && (
        <div className="welcome-stage">
          <AnimatePresence mode="wait">
            <motion.div
              key={LINES[step].k}
              className={`welcome-line line-${LINES[step].k}`}
              initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
              transition={{ duration: 0.8 }}
            >
              {LINES[step].k === 'titulo' ? (
                <h1>
                  {team.experience}
                  <span>{team.subtitle}</span>
                </h1>
              ) : (
                <p>{LINES[step].text}</p>
              )}
            </motion.div>
          </AnimatePresence>
          <button type="button" className="link-btn welcome-skip" onClick={skip}>
            Saltar
          </button>
        </div>
      )}

      {final && (
        <motion.div className="welcome-final" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
          <motion.div className="welcome-star lit" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 10 }}>
            <StarIcon size={56} />
          </motion.div>
          <h2>{team.experience}</h2>
          <div className="welcome-bots">
            {stations.map((s, i) => (
              <motion.div key={s.id} className="welcome-bot" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.12 }}>
                <ArquiBot accessory={s.accessory} accent={s.accent} expression="happy" idle="flotar" mini title={s.character} />
              </motion.div>
            ))}
          </div>
          <p className="welcome-slogan">{team.slogan}</p>
          <motion.button
            type="button"
            className="cta"
            onClick={onDone}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.6 }}
          >
            <span className="cta-ring" />
            <StarIcon size={18} />
            <span>Iniciar la ruta</span>
          </motion.button>
        </motion.div>
      )}
    </motion.div>
  )
}
