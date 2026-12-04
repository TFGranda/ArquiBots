import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { stations } from '../config/stations.ts'
import { burrito, team } from '../config/team.ts'
import { BelenScene } from '../components/BelenScene.tsx'
import { Burrito } from '../components/Burrito.tsx'
import { Confetti } from '../components/Confetti.tsx'
import { Subtitle } from '../components/Subtitle.tsx'
import { Btn, MusicToggle, ProgressDots, SoundIcon, StarIcon } from '../components/ui.tsx'
import { asset } from '../lib/asset.ts'
import { playSfx, unlockAudio } from '../lib/audio.ts'
import { duckMusic, setMusicLevel, startMusic, stopMusic } from '../lib/music.ts'
import { usePerformance } from '../lib/performance.ts'
import { isComplete, resetProgress, type Progress } from '../lib/progress.ts'
import type { Route } from '../lib/router.ts'
import { speaker } from '../lib/voice.ts'
import { burritoAudio } from '../lib/voiceManifest.ts'

type Stage = 'ready' | 'pipeline' | 'celebrate' | 'burrito' | 'photo' | 'end'

const ZOOM_LINES = new Set(['¡YO!', '¡Un poquito de paja!'])

export function FinalScreen({
  progress,
  setProgress,
  go,
  demo,
  muted,
  toggleMute,
}: {
  progress: Progress
  setProgress: (p: Progress) => void
  go: (r: Route) => void
  demo: boolean
  muted: boolean
  toggleMute: () => void
}) {
  const complete = isComplete(progress) || demo
  // Si ya vio el cierre, se muestra la escena final sin repetir todo automáticamente.
  const [stage, setStage] = useState<Stage>(() => (progress.finaleSeen && !demo ? 'end' : 'ready'))
  const [step, setStep] = useState(-1)
  const [boom, setBoom] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const run = useRef(0)
  const perf = usePerformance({ id: 'burrito', voice: burrito.voice })
  const progRef = useRef(progress)
  progRef.current = progress
  const total = team.pipeline.length

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms))

  const markSeen = useCallback(() => {
    if (!progRef.current.finaleSeen && !demo) setProgress({ ...progRef.current, finaleSeen: true })
  }, [demo, setProgress])

  useEffect(
    () => () => {
      clearTimers()
      setMusicLevel(0.9)
      speaker.stop()
    },
    [],
  )

  const burritoShow = async (my: number) => {
    const alive = () => run.current === my
    playSfx('rebuzno')
    duckMusic(true)
    setStage('burrito')
    await new Promise((r) => setTimeout(r, 1500))
    if (!alive()) return
    const mono = burrito.monologo
    const ok = await perf.run(mono, {
      lines: burritoAudio('monologo'),
      onBeat: (i) => {
        setZoom(ZOOM_LINES.has(mono[i].text))
        if (i === mono.length - 1) setStage('photo')
      },
    })
    setZoom(false)
    if (!ok || !alive()) return
    const ok2 = await perf.run(burrito.foto, { lines: burritoAudio('foto') })
    if (!ok2 || !alive()) return
    playSfx('rebuzno')
    setMusicLevel(1.0)
    duckMusic(false)
    setStage('end')
    markSeen()
  }

  const start = () => {
    // Toque del visitante: habilita audio y voz en móviles.
    speaker.primeSpeech()
    speaker.primeAudioElement()
    void unlockAudio().then(startMusic)
    speaker.stop()
    clearTimers()
    const my = ++run.current
    setConfirmReset(false)
    setZoom(false)
    setStep(-1)
    setStage('pipeline')
    window.scrollTo(0, 0)
    for (let i = 0; i <= total; i++) {
      later(800 + i * 700, () => {
        if (run.current !== my) return
        setStep(i)
        if (i < total) playSfx('pop')
        else {
          playSfx('fanfare')
          later(900, () => {
            if (run.current !== my) return
            setStage('celebrate')
            setBoom((b) => b + 1)
            startMusic()
            setMusicLevel(1.6) // un poco más alta en la celebración
            window.scrollTo(0, 0)
            // El visitante cree que terminó… y entonces:
            later(5200, () => {
              if (run.current === my) void burritoShow(my)
            })
          })
        }
      })
    }
  }

  const skip = () => {
    run.current++
    clearTimers()
    perf.stop()
    setZoom(false)
    setMusicLevel(1.0)
    duckMusic(false)
    setStage('end')
    markSeen()
    window.scrollTo(0, 0)
  }

  const doReset = () => {
    stopMusic()
    speaker.stop()
    setProgress(resetProgress())
    go({ name: 'home' })
  }

  if (!complete) {
    return (
      <div className="screen final-locked">
        <div className="locked-card">
          <h1>Despliegue bloqueado</h1>
          <p>El pipeline necesita las nueve estaciones. Te faltan {stations.length - progress.visited.length}.</p>
          <Btn variant="gold" onClick={() => go({ name: 'belen' })}>
            Ver Mi Belén
          </Btn>
        </div>
      </div>
    )
  }

  const { state } = perf
  const talking = stage === 'burrito' || stage === 'photo'
  const showPhoto = stage === 'photo' || stage === 'end'

  return (
    <div className={`screen final stage-${stage}`}>
      <header className="topbar">
        <button type="button" className="pill" onClick={() => go({ name: 'belen' })}>
          ← Mi Belén
        </button>
        <div className="tb-right">
          <MusicToggle />
          {(stage === 'pipeline' || stage === 'celebrate' || talking) && (
            <button type="button" className="pill" onClick={skip}>
              Saltar al final
            </button>
          )}
          <button type="button" className="icon-btn" onClick={toggleMute} aria-label={muted ? 'Activar sonido' : 'Silenciar'}>
            <SoundIcon off={muted} />
          </button>
        </div>
      </header>

      {stage === 'ready' && (
        <section className="ready">
          <p className="team-k">Nueve de nueve estaciones</p>
          <h1>Todo listo para producción</h1>
          <ProgressDots visited={stations.map((s) => s.id)} />
          <BelenScene visited={stations.map((s) => s.id)} complete />
          <button type="button" className="cta deploy-cta" onClick={start}>
            <span className="cta-ring" />
            <StarIcon size={20} />
            <span>Ejecutar el despliegue</span>
          </button>
          <p className="hint">Sube el volumen: es el gran final</p>
        </section>
      )}

      {stage === 'pipeline' && (
        <section className="pipeline">
          <div className="pl-head">
            <span className="pl-dot r" />
            <span className="pl-dot y" />
            <span className="pl-dot g" />
            <span className="pl-name">belen-deployment-pipeline · #{team.year}</span>
          </div>
          <h2>BELÉN DEPLOYMENT PIPELINE</h2>
          <ol>
            {team.pipeline.map((st, i) => {
              const s = step > i ? 'done' : step === i ? 'run' : 'wait'
              return (
                <li key={st.label} className={s}>
                  <span className="pl-ico">{s === 'done' ? '✓' : s === 'run' ? <span className="spin" /> : '·'}</span>
                  <span className="pl-label">
                    {String(i + 1).padStart(2, '0')} · {st.label}
                  </span>
                  <span className="pl-status">{s === 'done' ? st.status : s === 'run' ? 'RUNNING' : 'QUEUED'}</span>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {(stage === 'celebrate' || stage === 'burrito') && (
        <motion.section className="deployed" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <motion.div className="banner" initial={{ scale: 0.3, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 180, damping: 12 }}>
            <StarIcon size={26} />
            <h1>
              NAVIDAD {team.year}
              <span>DEPLOYMENT SUCCESSFUL</span>
            </h1>
          </motion.div>
          <BelenScene visited={stations.map((s) => s.id)} complete />
        </motion.section>
      )}

      <AnimatePresence>
        {showPhoto && (
          <motion.section key="photo" className="photo-scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4 }}>
            <div className="lights" aria-hidden="true">
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} style={{ animationDelay: `${(i % 5) * 0.35}s` }} />
              ))}
            </div>
            <motion.h1 className="photo-title" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}>
              {team.finalTitle}
            </motion.h1>
            <motion.figure className="photo-frame" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, duration: 1.2, ease: [0.2, 0.9, 0.3, 1] }}>
              <TeamPhoto />
            </motion.figure>
            <motion.div className="photo-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>
              <strong>{team.name}</strong>
              <span>{team.department}</span>
              <em>{team.slogan}</em>
              <span className="photo-year">{team.finalYear}</span>
              <span className="photo-badge">{team.finalBadge}</span>
            </motion.div>
            {stage === 'end' && (
              <div className="end-actions">
                <div className="row wrap center">
                  <Btn variant="gold" onClick={start}>
                    Ver el final de nuevo
                  </Btn>
                  <Btn onClick={() => go({ name: 'belen' })}>Mi Belén</Btn>
                </div>
                {!demo &&
                  (confirmReset ? (
                    <div className="reset-confirm">
                      <span>Se borrará tu recorrido en este teléfono.</span>
                      <button type="button" className="link-btn danger" onClick={doReset}>
                        Sí, reiniciar
                      </button>
                      <button type="button" className="link-btn" onClick={() => setConfirmReset(false)}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="link-btn" onClick={() => setConfirmReset(true)}>
                      Reiniciar la experiencia
                    </button>
                  ))}
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* El Burrito: entra desde un lateral cuando nadie lo espera */}
      <AnimatePresence>
        {(stage === 'burrito' || stage === 'photo' || stage === 'end') && (
          <motion.div
            key="burrito"
            className={`burrito-wrap ${stage === 'burrito' ? 'is-center' : 'is-corner'} ${zoom ? 'is-zoom' : ''}`}
            initial={{ x: '120vw', rotate: 8 }}
            animate={{ x: 0, rotate: 0 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 90, damping: 14 }}
          >
            <Burrito expression={talking ? (state.beat?.expression ?? 'neutral') : 'happy'} level={() => speaker.getLevel()} laugh={state.laugh && talking} />
          </motion.div>
        )}
      </AnimatePresence>

      {talking && state.beat && (
        <div className="final-sub">
          <Subtitle speaker={burrito.name} text={state.beat.text} k={state.key} rate={burrito.voice.rate} punch={state.beat.punch} />
        </div>
      )}

      <Confetti fire={boom} amount={150} loop />
    </div>
  )
}

/** Fotografía grupal: el archivo se reemplaza sin tocar código. Si falta, se muestra un marco elegante. */
function TeamPhoto() {
  const [failed, setFailed] = useState(false)
  if (failed || !team.groupPhoto) {
    return (
      <div className="photo-fallback">
        <StarIcon size={40} />
        <span>{team.name}</span>
      </div>
    )
  }
  return <img src={asset(team.groupPhoto)} alt={team.groupPhotoAlt} onError={() => setFailed(true)} />
}
