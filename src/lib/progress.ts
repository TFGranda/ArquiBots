import { stations } from '../config/stations.ts'

const KEY = 'arquibots-belen:progreso:v1'

export interface Progress {
  visited: string[]
  visits: Record<string, number>
  finaleSeen: boolean
  /** Ya vio la bienvenida a la ruta (una sola vez por teléfono). */
  welcomeSeen: boolean
}

const empty = (): Progress => ({ visited: [], visits: {}, finaleSeen: false, welcomeSeen: false })

// Respaldo en memoria si el navegador bloquea localStorage (modo privado, WebViews).
let memory: Progress = empty()

function sanitize(raw: unknown): Progress {
  if (!raw || typeof raw !== 'object') return empty()
  const r = raw as Partial<Progress>
  const valid = new Set(stations.map((s) => s.id))
  const visited = Array.isArray(r.visited) ? r.visited.filter((v) => typeof v === 'string' && valid.has(v)) : []
  const visits: Record<string, number> = {}
  if (r.visits && typeof r.visits === 'object') {
    for (const [k, v] of Object.entries(r.visits)) if (valid.has(k) && typeof v === 'number') visits[k] = v
  }
  // Quien ya había visitado estaciones (versión anterior) no necesita la bienvenida.
  const welcomeSeen = !!r.welcomeSeen || Object.keys(visits).length > 0
  return { visited: [...new Set(visited)], visits, finaleSeen: !!r.finaleSeen, welcomeSeen }
}

export function loadProgress(): Progress {
  try {
    const txt = window.localStorage.getItem(KEY)
    memory = txt ? sanitize(JSON.parse(txt)) : memory
  } catch {
    /* sin almacenamiento: seguimos en memoria */
  }
  return memory
}

export function saveProgress(p: Progress): void {
  memory = p
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* ignorado */
  }
}

/** Registra una visita (el escaneo cuenta aunque la historia no se termine). */
export function registerVisit(p: Progress, id: string): Progress {
  return { ...p, visits: { ...p.visits, [id]: (p.visits[id] ?? 0) + 1 } }
}

/** Desbloquea el personaje (al terminar la historia). */
export function unlockStation(p: Progress, id: string): Progress {
  if (p.visited.includes(id)) return p
  return { ...p, visited: [...p.visited, id] }
}

export function isComplete(p: Progress): boolean {
  return stations.every((s) => p.visited.includes(s.id))
}

export function resetProgress(): Progress {
  const e = empty()
  saveProgress(e)
  return e
}

export function pendingStations(p: Progress) {
  return stations.filter((s) => !p.visited.includes(s.id))
}
