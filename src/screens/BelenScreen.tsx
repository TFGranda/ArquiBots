import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { stations } from '../config/stations.ts'
import { team } from '../config/team.ts'
import { BelenScene } from '../components/BelenScene.tsx'
import { Btn } from '../components/ui.tsx'
import { isComplete, type Progress } from '../lib/progress.ts'
import type { Route } from '../lib/router.ts'

export function BelenScreen({ progress, go, demo }: { progress: Progress; go: (r: Route) => void; demo: boolean }) {
  const [sel, setSel] = useState<string | null>(null)
  const complete = isComplete(progress)
  const n = progress.visited.length
  const pct = Math.round((n / stations.length) * 100)
  const s = sel ? stations.find((x) => x.id === sel) : undefined
  const selOn = s ? progress.visited.includes(s.id) : false

  return (
    <div className="screen belen-screen">
      <header className="topbar">
        <button type="button" className="pill" onClick={() => go({ name: 'home' })}>
          ← Inicio
        </button>
        <span className="tb-title">Mi Belén</span>
      </header>

      <section className="belen-head">
        <h1>Mi Belén</h1>
        <p>{complete ? 'Nacimiento completo. Listo para producción.' : `${n} de ${stations.length} ArquiBots desbloqueados`}</p>
        <div className="meter" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <motion.span initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }} />
        </div>
      </section>

      <BelenScene visited={progress.visited} complete={complete} onSlot={setSel} />

      <AnimatePresence mode="wait">
        {s && (
          <motion.div key={s.id} className="slot-info" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }}>
            <strong>
              Estación {s.id} · {s.title}
            </strong>
            <span>{selOn ? s.unlock.caption : `Pendiente. Busca el QR en el puesto de ${s.member}.`}</span>
            {(selOn || demo) && (
              <button type="button" className="link-btn" onClick={() => go({ name: 'station', id: s.id })}>
                {selOn ? 'Volver a escucharlo' : 'Abrir (modo demo)'}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {complete ? (
        <div className="row center">
          <Btn variant="gold" onClick={() => go({ name: 'final' })}>
            Desplegar a producción
          </Btn>
        </div>
      ) : null}

      <ul className="station-list">
        {stations.map((st) => {
          const on = progress.visited.includes(st.id)
          return (
            <li key={st.id} className={on ? 'on' : ''} style={{ ['--c' as string]: st.accent }}>
              <span className="sl-n">{st.id}</span>
              <span className="sl-t">
                <b>{on ? st.character : 'Personaje bloqueado'}</b>
                <small>{on ? `Estación de ${st.member}` : `Pendiente · puesto de ${st.member}`}</small>
              </span>
              <span className={`sl-s ${on ? 'ok' : ''}`}>{on ? 'SUCCESS' : 'PENDING'}</span>
            </li>
          )
        })}
      </ul>
      <p className="foot">
        {team.name} · {team.slogan}
      </p>
    </div>
  )
}
