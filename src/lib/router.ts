import { useEffect, useState } from 'react'

export type Route =
  | { name: 'home'; notFound?: string }
  | { name: 'station'; id: string }
  | { name: 'belen' }
  | { name: 'final' }

/** Rutas por parámetros de consulta: funcionan en cualquier hosting estático (GitHub Pages incluido). */
export function parseRoute(search: string, validIds: string[], hash = ''): Route {
  // Alternativa con #estacion-01, #belen, #final para visores que solo conservan el hash.
  const h = hash.replace(/^#/, '')
  if (h && !/[?&](estacion|vista)=/.test(search)) {
    const m = /^estacion-(\d{1,2})$/.exec(h)
    if (m) search = `?estacion=${m[1]}`
    else if (h === 'belen' || h === 'final') search = `?vista=${h}`
  }
  const q = new URLSearchParams(search)
  const est = q.get('estacion')
  if (est !== null) {
    const id = est.trim().padStart(2, '0')
    return validIds.includes(id) ? { name: 'station', id } : { name: 'home', notFound: est }
  }
  const vista = q.get('vista')
  if (vista === 'belen') return { name: 'belen' }
  if (vista === 'final') return { name: 'final' }
  return { name: 'home' }
}

export function routeToSearch(r: Route): string {
  switch (r.name) {
    case 'station':
      return `?estacion=${r.id}`
    case 'belen':
      return '?vista=belen'
    case 'final':
      return '?vista=final'
    default:
      return ''
  }
}

export function useRoute(validIds: string[]) {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.search, validIds, window.location.hash))
  useEffect(() => {
    const on = () => setRoute(parseRoute(window.location.search, validIds, window.location.hash))
    window.addEventListener('popstate', on)
    window.addEventListener('hashchange', on)
    return () => {
      window.removeEventListener('popstate', on)
      window.removeEventListener('hashchange', on)
    }
  }, [validIds])

  const go = (r: Route) => {
    try {
      const url = window.location.pathname + routeToSearch(r)
      window.history.pushState({}, '', url)
    } catch {
      /* visores embebidos: navegamos sin tocar la URL */
    }
    setRoute(r)
    window.scrollTo(0, 0)
  }
  return { route, go }
}
