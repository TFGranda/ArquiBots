import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useState } from 'react'
import { getStation, stations } from './config/stations.ts'
import { Sky } from './components/Sky.tsx'
import { setMuted } from './lib/audio.ts'
import { loadProgress, resetProgress, saveProgress, type Progress } from './lib/progress.ts'
import { useRoute } from './lib/router.ts'
import { speaker } from './lib/voice.ts'
import { loadManifest } from './lib/voiceManifest.ts'
import { BelenScreen } from './screens/BelenScreen.tsx'
import { FinalScreen } from './screens/FinalScreen.tsx'
import { HomeScreen } from './screens/HomeScreen.tsx'
import { StationScreen } from './screens/StationScreen.tsx'

const IDS = stations.map((s) => s.id)
const MUTE_KEY = 'arquibots-belen:silencio'

function readFlag(key: string) {
  try {
    return window.localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

const params = new URLSearchParams(window.location.search)
const DEMO = params.get('demo') === '1' || window.location.hash === '#demo' || import.meta.env.VITE_DEMO === '1'
if (params.get('reset') === '1') resetProgress()
void loadManifest()

export default function App() {
  const { route, go } = useRoute(IDS)
  const [progress, setProgressState] = useState<Progress>(() => loadProgress())
  const [muted, setMutedState] = useState(() => {
    const m = readFlag(MUTE_KEY)
    setMuted(m)
    speaker.silent = m
    return m
  })

  const setProgress = useCallback((p: Progress) => {
    saveProgress(p)
    setProgressState(p)
  }, [])

  const toggleMute = () => {
    const m = !muted
    setMutedState(m)
    setMuted(m)
    speaker.silent = m
    if (m) speaker.stop()
    try {
      window.localStorage.setItem(MUTE_KEY, m ? '1' : '0')
    } catch {
      /* ignorado */
    }
  }

  const key = route.name === 'station' ? `st-${route.id}` : route.name

  let screen
  if (route.name === 'station') {
    const st = getStation(route.id)!
    screen = <StationScreen station={st} progress={progress} setProgress={setProgress} go={go} muted={muted} toggleMute={toggleMute} />
  } else if (route.name === 'belen') {
    screen = <BelenScreen progress={progress} go={go} demo={DEMO} />
  } else if (route.name === 'final') {
    screen = <FinalScreen progress={progress} setProgress={setProgress} go={go} demo={DEMO} muted={muted} toggleMute={toggleMute} />
  } else {
    screen = <HomeScreen progress={progress} go={go} demo={DEMO} notFound={route.notFound} onReset={() => setProgress(resetProgress())} />
  }

  return (
    <>
      <Sky />
      <AnimatePresence mode="wait">
        <motion.main key={key} className="app" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
          {screen}
        </motion.main>
      </AnimatePresence>
    </>
  )
}
