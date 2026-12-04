import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { rescanLines, stations } from '../config/stations.ts'
import type { Station } from '../config/types.ts'
import { ArquiBot } from '../components/ArquiBot.tsx'
import { Confetti } from '../components/Confetti.tsx'
import { Effects } from '../components/Effects.tsx'
import { Subtitle } from '../components/Subtitle.tsx'
import { SoundCheck } from '../components/SoundCheck.tsx'
import { Welcome } from '../components/Welcome.tsx'
import { Btn, MusicToggle, ProgressDots, SoundIcon, StarIcon } from '../components/ui.tsx'
import { startMusic } from '../lib/music.ts'
import { playSfx, unlockAudio } from '../lib/audio.ts'
import { jokeToBeats, usePerformance } from '../lib/performance.ts'
import { isComplete, registerVisit, unlockStation, type Progress } from '../lib/progress.ts'
import type { Route } from '../lib/router.ts'
import { speaker } from '../lib/voice.ts'
import { asset } from '../lib/asset.ts'
import { jokeAudio, storyAudio } from '../lib/voiceManifest.ts'

type Phase = 'welcome' | 'intro' | 'greet' | 'story' | 'unlocked' | 'after' | 'joke'


function shuffle<T>(a: T[]): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

const AFTER_LINES = ['¿Quieres otro chisme? Tengo material para todo el año.', 'Todavía me quedan incidentes sin documentar.', 'Pregunta lo que quieras. Bueno, casi.']

export function StationScreen({
  station,
  progress,
  setProgress,
  go,
  muted,
  toggleMute,
}: {
  station: Station
  progress: Progress
  setProgress: (p: Progress) => void
  go: (r: Route) => void
  muted: boolean
  toggleMute: () => void
}) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [boom, setBoom] = useState(0)
  const [visits, setVisits] = useState(0)
  const perf = usePerformance(station)
  const progRef = useRef(progress)
  progRef.current = progress

  // Registrar la visita una sola vez por estación.
  const introTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const runIntro = () => {
    setPhase('intro')
    if (introTimer.current) clearTimeout(introTimer.current)
    introTimer.current = setTimeout(() => setPhase('greet'), 2000)
  }

  useEffect(() => {
    const needsWelcome = !progRef.current.welcomeSeen
    const p = registerVisit(progRef.current, station.id)
    setProgress(p)
    setVisits(p.visits[station.id] ?? 1)
    perf.reset()
    if (needsWelcome) setPhase('welcome')
    else runIntro()
    return () => {
      if (introTimer.current) clearTimeout(introTimer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [station.id])

  const greeting = useMemo(() => {
    if (visits >= 3) return rescanLines[(visits - 3) % rescanLines.length]
    if (visits === 2) return station.revisitGreeting
    return station.greeting
  }, [visits, station])

  const jokes = useMemo(() => shuffle(station.extras), [station])
  const jokeIdx = useRef(0)
  const afterLine = useMemo(() => AFTER_LINES[Math.floor(Math.random() * AFTER_LINES.length)], [])

  const already = progress.visited.includes(station.id)

  const finishWelcome = () => {
    setProgress({ ...progRef.current, welcomeSeen: true })
    runIntro()
  }

  const finishStory = () => {
    const wasNew = !progRef.current.visited.includes(station.id)
    const p = unlockStation(progRef.current, station.id)
    setProgress(p)
    if (wasNew) {
      setPhase('unlocked')
      playSfx('chime')
      setBoom((b) => b + 1)
    } else setPhase('after')
  }

  const prime = () => {
    // Importante: síncrono dentro del toque para que iOS permita la voz.
    speaker.resetFailures()
    speaker.primeSpeech()
    speaker.primeAudioElement()
    void unlockAudio().then(startMusic)
  }

  const startStory = async () => {
    prime()
    setPhase('story')
    const done = await perf.run(station.script, {
      audio: station.audio?.main ? asset(station.audio.main) : undefined,
      cues: station.audio?.cues,
      bigPunch: true,
      lines: storyAudio(station.id),
    })
    if (done) finishStory()
  }

  const skip = () => {
    perf.stop()
    finishStory()
  }

  const nextJoke = async () => {
    prime()
    const j = jokes[jokeIdx.current % jokes.length]
    jokeIdx.current++
    setPhase('joke')
    const orig = station.extras.indexOf(j)
    const files = jokeAudio(station.id, orig)
    // El audio del chiste viene como [preparación, remate]; si no hay preparación, solo [remate].
    const lines = j.setup ? files : [files[files.length - 1]]
    const done = await perf.run(jokeToBeats(j), { audio: j.audio ? asset(j.audio) : undefined, lines })
    if (done) setPhase('after')
  }

  const stopJoke = () => {
    perf.stop()
    setPhase('after')
  }

  const { state } = perf
  const speaking = phase === 'story' || phase === 'joke'
  const expression = speaking ? (state.beat?.expression ?? 'neutral') : phase === 'greet' ? (visits >= 2 ? 'sarcastic' : 'happy') : phase === 'intro' ? 'neutral' : 'happy'
  const gesture = speaking ? (state.beat?.gesture ?? 'idle') : phase === 'greet' ? 'wave' : phase === 'unlocked' ? 'celebrate' : 'idle'

  const pending = stations.filter((s) => !progress.visited.includes(s.id) && s.id !== station.id)
  const next = pending.find((s) => s.id > station.id) ?? pending[0]
  const complete = isComplete(progress)

  const entrance = {
    caida: { initial: { y: -520, opacity: 1 }, animate: { y: 0, opacity: 1 }, transition: { type: 'spring' as const, stiffness: 120, damping: 11 } },
    teletransporte: { initial: { scale: 0.1, opacity: 0, filter: 'brightness(4)' }, animate: { scale: 1, opacity: 1, filter: 'brightness(1)' }, transition: { duration: 0.9, ease: [0.2, 1.4, 0.4, 1] as const } },
    deslizar: { initial: { x: 320, rotate: 12, opacity: 0 }, animate: { x: 0, rotate: 0, opacity: 1 }, transition: { type: 'spring' as const, stiffness: 90, damping: 13 } },
  }[station.motion.entrance]

  return (
    <div className="screen station" style={{ ['--accent' as string]: station.accent }}>
      <header className="topbar">
        <div className="tb-left">
          <span className="inc">INC-2026-{station.id}</span>
          <span className="tb-title">{station.title}</span>
        </div>
        <div className="tb-right">
          <MusicToggle />
          <button type="button" className="icon-btn" onClick={toggleMute} aria-label={muted ? 'Activar sonido' : 'Solo subtítulos'}>
            <SoundIcon off={muted} />
          </button>
          <button type="button" className="pill" onClick={() => go({ name: 'belen' })}>
            <StarIcon size={14} /> Mi Belén {progress.visited.length}/{stations.length}
          </button>
        </div>
      </header>

      <div className="stage">
        <div className="stage-halo" />
        <AnimatePresence>
          {phase !== 'intro' && phase !== 'welcome' && (
            <motion.div className="bot-wrap" key="bot" initial={entrance.initial} animate={entrance.animate} transition={entrance.transition}>
              {station.motion.entrance === 'teletransporte' && <div className="tele-rings" />}
              {station.image ? (
                <img className="bot-img" src={asset(station.image)} alt={station.character} />
              ) : (
                <ArquiBot
                  accessory={station.accessory}
                  accent={station.accent}
                  expression={expression}
                  gesture={gesture}
                  level={() => speaker.getLevel()}
                  idle={station.motion.idle}
                  suspense={state.suspense && speaking}
                  laugh={state.laugh && speaking}
                  glitch={speaking && (state.beat?.fx === 'glitch' || state.beat?.fx === 'reboot')}
                  title={station.character}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {speaking && <Effects fx={state.beat?.fx} k={state.key} />}

        <AnimatePresence>
          {phase === 'greet' && (
            <motion.div className="bubble" key="greet" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ delay: 0.7, type: 'spring' }}>
              {greeting}
            </motion.div>
          )}
          {phase === 'after' && (
            <motion.div className="bubble" key="after" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
              {afterLine}
            </motion.div>
          )}
          {speaking && state.suspense && (
            <motion.div className="bubble dots-bubble" key="sus" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
              <span />
              <span />
              <span />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="nameplate">
          <strong>{station.botName}</strong>
          <span>
            Estación de {station.member}
          </span>
        </div>
      </div>

      <div className="panel">
        {speaking ? (
          <>
            <Subtitle speaker={station.character} text={state.beat?.text} k={state.key} rate={station.voice.rate} punch={state.beat?.punch} />
            <div className="row">
              <button type="button" className="link-btn" onClick={phase === 'story' ? skip : stopJoke}>
                {phase === 'story' ? 'Saltar historia' : 'Detener'}
              </button>
            </div>
          </>
        ) : phase === 'greet' ? (
          <motion.div className="cta-wrap" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1 }}>
            <button type="button" className="cta" onClick={startStory}>
              <span className="cta-ring" />
              <SoundIcon off={muted} />
              <span>{station.cta}</span>
            </button>
            <p className="hint">{muted ? 'Modo solo subtítulos activado' : 'Sube el volumen: este robot tiene mucho que decir'}</p>
            <SoundCheck compact />
            {already && <p className="hint ok">Ya desbloqueaste a {station.unlock.label} en tu Belén.</p>}
          </motion.div>
        ) : phase === 'after' ? (
          <motion.div className="after" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className="row wrap">
              <Btn variant="primary" onClick={nextJoke}>
                Otro chisme de Belén
              </Btn>
              <Btn onClick={startStory}>Reproducir nuevamente</Btn>
            </div>
            {complete ? (
              <button type="button" className="next-card done" onClick={() => go({ name: 'final' })}>
                <span className="nc-k">Las nueve estaciones listas</span>
                <span className="nc-t">Ver el despliegue a producción</span>
              </button>
            ) : next ? (
              <button type="button" className="next-card" onClick={() => go({ name: 'belen' })}>
                <span className="nc-k">Siguiente incidente sugerido</span>
                <span className="nc-t">
                  Estación {next.id} · {next.title}
                </span>
                <span className="nc-s">Busca su QR en el puesto de {next.member}</span>
              </button>
            ) : null}
          </motion.div>
        ) : phase === 'intro' || phase === 'welcome' ? (
          <div className="panel-spacer" />
        ) : null}
      </div>

      <AnimatePresence>{phase === 'welcome' && <Welcome key="welcome" onDone={finishWelcome} />}</AnimatePresence>

      <AnimatePresence>
        {phase === 'intro' && (
          <motion.div className="intro" key="intro" exit={{ opacity: 0, scale: 1.1, transition: { duration: 0.5 } }}>
            <motion.div className="intro-ring" initial={{ scale: 0.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8 }} />
            <motion.p className="intro-k" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              Escaneo recibido · conectando con Belén
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
              Incidente #{station.id}
            </motion.h1>
            <motion.p className="intro-t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
              {station.title}
            </motion.p>
            <div className="intro-bar">
              <motion.span initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1.8, ease: 'easeInOut' }} />
            </div>
          </motion.div>
        )}

        {phase === 'unlocked' && (
          <motion.div className="unlock" key="unlock" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="unlock-card" initial={{ scale: 0.5, y: 60 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }}>
              <p className="unlock-k">Personaje desbloqueado</p>
              <div className="unlock-bot">
                <ArquiBot accessory={station.accessory} accent={station.accent} expression="happy" gesture="celebrate" idle="rebote" title={station.character} />
              </div>
              <h2>{station.unlock.label}</h2>
              <p className="unlock-c">{station.unlock.caption}</p>
              <ProgressDots visited={progress.visited} current={station.id} />
              <p className="unlock-p">
                {progress.visited.length} de {stations.length} personajes en tu Belén
              </p>
              <div className="row wrap">
                {complete ? (
                  <Btn variant="gold" onClick={() => go({ name: 'final' })}>
                    ¡Desplegar a producción!
                  </Btn>
                ) : (
                  <Btn variant="gold" onClick={() => go({ name: 'belen' })}>
                    Ver Mi Belén
                  </Btn>
                )}
                <Btn onClick={() => setPhase('after')}>Seguir aquí</Btn>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <Confetti fire={boom} />
    </div>
  )
}
