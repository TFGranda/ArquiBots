import { motion } from 'framer-motion'
import { stations } from '../config/stations.ts'
import { team } from '../config/team.ts'
import { ArquiBot } from '../components/ArquiBot.tsx'
import { Btn, ProgressDots } from '../components/ui.tsx'
import { SoundCheck } from '../components/SoundCheck.tsx'
import { isComplete, type Progress } from '../lib/progress.ts'
import type { Route } from '../lib/router.ts'

export function HomeScreen({
  progress,
  go,
  demo,
  notFound,
  onReset,
}: {
  progress: Progress
  go: (r: Route) => void
  demo: boolean
  notFound?: string
  onReset: () => void
}) {
  const n = progress.visited.length
  const complete = isComplete(progress)
  return (
    <div className="screen home">
      <motion.p className="team-k" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        {team.name}
      </motion.p>
      <motion.h1 className="home-title" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }}>
        {team.experience}
        <span>{team.subtitle}</span>
      </motion.h1>

      {notFound && <div className="toast">La estación «{notFound}» no existe… todavía. Arquitectura lo está evaluando.</div>}

      <div className="home-bot">
        <motion.div className="bubble home-bubble" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.8, type: 'spring' }}>
          {n === 0 ? `${team.qrPhrase}.` : complete ? '¡Todo en producción! Pasa a ver el despliegue.' : `Vas ${n} de ${stations.length}. Todavía hay incidentes sueltos.`}
        </motion.div>
        <motion.div initial={{ y: -400 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 110, damping: 12, delay: 0.3 }}>
          <ArquiBot accessory="estrella" accent="#FFD166" expression={n === 0 ? 'happy' : 'proud'} gesture="wave" idle="flotar" title="ArquiBot de bienvenida" />
        </motion.div>
      </div>

      <ol className="steps">
        <li>
          <b>1</b> Busca los 9 códigos QR en los puestos del departamento.
        </li>
        <li>
          <b>2</b> Escanea, sube el volumen y escucha el incidente.
        </li>
        <li>
          <b>3</b> Completa tu Belén y despliega la Navidad a producción.
        </li>
      </ol>

      <ProgressDots visited={progress.visited} />
      <div className="row wrap center">
        <Btn variant="gold" onClick={() => go({ name: complete ? 'final' : 'belen' })}>
          {complete ? 'Ver el despliegue final' : `Mi Belén · ${n}/${stations.length}`}
        </Btn>
      </div>

      <SoundCheck />

      {demo && (
        <section className="demo">
          <p className="demo-k">Modo demo (para probar sin QR)</p>
          <div className="demo-grid">
            {stations.map((s) => (
              <button type="button" key={s.id} onClick={() => go({ name: 'station', id: s.id })} style={{ ['--c' as string]: s.accent }}>
                <b>{s.id}</b> {s.title}
              </button>
            ))}
          </div>
          <button type="button" className="link-btn" onClick={onReset}>
            Reiniciar mi recorrido
          </button>
        </section>
      )}

      <p className="foot">{team.slogan}</p>
    </div>
  )
}
