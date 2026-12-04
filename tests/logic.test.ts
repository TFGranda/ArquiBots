import { beforeEach, describe, expect, it } from 'vitest'
import { computeCues, jokeToBeats } from '../src/lib/performance.ts'
import { isComplete, loadProgress, pendingStations, registerVisit, resetProgress, saveProgress, unlockStation } from '../src/lib/progress.ts'
import { parseRoute, routeToSearch } from '../src/lib/router.ts'
import { mouthPath } from '../src/lib/shapes.ts'
import { stations } from '../src/config/stations.ts'
import type { Beat } from '../src/config/types.ts'

const IDS = stations.map((s) => s.id)

describe('rutas por QR', () => {
  it('abre la estación correcta con ?estacion=NN', () => {
    expect(parseRoute('?estacion=03', IDS)).toEqual({ name: 'station', id: '03' })
    expect(parseRoute('?estacion=7', IDS)).toEqual({ name: 'station', id: '07' })
  })
  it('estación inexistente vuelve al inicio con aviso', () => {
    expect(parseRoute('?estacion=99', IDS)).toEqual({ name: 'home', notFound: '99' })
  })
  it('vistas Mi Belén y final', () => {
    expect(parseRoute('?vista=belen', IDS)).toEqual({ name: 'belen' })
    expect(parseRoute('?vista=final', IDS)).toEqual({ name: 'final' })
    expect(parseRoute('', IDS)).toEqual({ name: 'home' })
  })
  it('acepta la variante con hash', () => {
    expect(parseRoute('', IDS, '#estacion-05')).toEqual({ name: 'station', id: '05' })
    expect(parseRoute('', IDS, '#belen')).toEqual({ name: 'belen' })
    expect(parseRoute('?estacion=02', IDS, '#belen')).toEqual({ name: 'station', id: '02' })
  })
  it('ida y vuelta', () => {
    for (const id of IDS) expect(parseRoute(routeToSearch({ name: 'station', id }), IDS)).toEqual({ name: 'station', id })
  })
})

describe('progreso', () => {
  beforeEach(() => {
    localStorage.clear()
    resetProgress()
  })

  it('persiste en localStorage y sobrevive a una recarga', () => {
    let p = loadProgress()
    p = unlockStation(registerVisit(p, '04'), '04')
    saveProgress(p)
    const again = loadProgress()
    expect(again.visited).toEqual(['04'])
    expect(again.visits['04']).toBe(1)
  })

  it('no duplica personajes y permite cualquier orden', () => {
    let p = loadProgress()
    for (const id of ['09', '01', '01', '05']) p = unlockStation(p, id)
    expect(p.visited).toEqual(['09', '01', '05'])
    expect(pendingStations(p)).toHaveLength(6)
  })

  it('se completa con las nueve estaciones', () => {
    let p = loadProgress()
    for (const id of [...IDS].reverse()) p = unlockStation(p, id)
    expect(isComplete(p)).toBe(true)
  })

  it('la bienvenida se muestra una sola vez y no a quien ya tenía recorrido', () => {
    expect(loadProgress().welcomeSeen).toBe(false)
    localStorage.setItem('arquibots-belen:progreso:v1', '{"visited":["03"],"visits":{"03":1}}')
    expect(loadProgress().welcomeSeen).toBe(true)
  })

  it('ignora datos corruptos', () => {
    localStorage.setItem('arquibots-belen:progreso:v1', '{"visited":["01","zz",5],"visits":{"01":2,"x":1}}')
    const p = loadProgress()
    expect(p.visited).toEqual(['01'])
    expect(p.visits).toEqual({ '01': 2 })
    localStorage.setItem('arquibots-belen:progreso:v1', 'no es json')
    expect(() => loadProgress()).not.toThrow()
  })
})

describe('sincronización', () => {
  const beats: Beat[] = [
    { text: 'uno dos tres', expression: 'neutral' },
    { text: 'cuatro cinco seis siete', expression: 'happy', pauseBefore: 600 },
    { text: 'remate', expression: 'dramatic', punch: true },
  ]
  it('reparte subtítulos en orden creciente dentro de la duración', () => {
    const c = computeCues(beats, 20)
    expect(c[0]).toBe(0)
    expect(c[1]).toBeGreaterThan(c[0])
    expect(c[2]).toBeGreaterThan(c[1])
    expect(c[2]).toBeLessThan(20)
  })
  it('respeta cues manuales', () => {
    expect(computeCues(beats, 20, [0, 5, 12])).toEqual([0, 5, 12])
  })
  it('convierte un chiste en preparación + remate', () => {
    const b = jokeToBeats({ setup: 'A', punch: 'B', expression: 'sarcastic' })
    expect(b).toHaveLength(2)
    expect(b[1].punch).toBe(true)
  })
  it('la boca se abre con el volumen', () => {
    const closed = mouthPath('neutral', 0)
    const open = mouthPath('neutral', 1)
    expect(closed).not.toEqual(open)
    expect(open).toMatch(/^M /)
  })
})
