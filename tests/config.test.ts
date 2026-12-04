import { describe, expect, it } from 'vitest'
import { getStation, rescanLines, stations } from '../src/config/stations.ts'
import { burrito, team } from '../src/config/team.ts'
import { readFileSync } from 'node:fs'

describe('configuración de estaciones', () => {
  it('tiene nueve estaciones con ids 01…09 únicos', () => {
    expect(stations.map((s) => s.id)).toEqual(['01', '02', '03', '04', '05', '06', '07', '08', '09'])
  })

  it('cada estación tiene historia con remate y al menos cinco chistes extra', () => {
    for (const s of stations) {
      expect(s.script.length, s.id).toBeGreaterThanOrEqual(5)
      expect(s.script.some((b) => b.punch), `remate en ${s.id}`).toBe(true)
      expect(s.extras.length, s.id).toBeGreaterThanOrEqual(5)
      expect(s.greeting && s.revisitGreeting && s.cta, s.id).toBeTruthy()
    }
  })

  it('no repite chistes entre estaciones', () => {
    const all = stations.flatMap((s) => s.extras.map((j) => j.punch.toLowerCase()))
    expect(new Set(all).size).toBe(all.length)
  })

  it('no referencia audios ni imágenes inexistentes por defecto', () => {
    for (const s of stations) {
      expect(s.audio?.main, s.id).toBeUndefined()
      expect(s.image, s.id).toBeUndefined()
      for (const j of s.extras) expect(j.audio).toBeUndefined()
    }
  })

  it('getStation normaliza el id', () => {
    expect(getStation('1')?.id).toBe('01')
    expect(getStation('09')?.character).toContain('Jesús')
    expect(getStation('10')).toBeUndefined()
    expect(getStation(null)).toBeUndefined()
  })

  it('incluye frases para escaneos repetidos y un pipeline de nueve etapas sin aprobaciones jerárquicas', () => {
    expect(rescanLines.length).toBeGreaterThanOrEqual(4)
    expect(team.pipeline).toHaveLength(9)
    expect(team.pipeline.every((p) => p.status === 'SUCCESS')).toBe(true)
  })

  it('la estación 09 es el Niño Jesús y no existe el Guardián del Portal', () => {
    expect(stations[8].character).toBe('El Niño Jesús')
    expect(stations[8].role).toBe('Usuario final')
    expect(JSON.stringify(stations)).not.toMatch(/Guardi[aá]n|Jefe del departamento/)
    expect(stations.find((s) => s.id === '08')?.role).toBe('QA y control de calidad')
  })

  it('el Burrito es secreto: no es estación ni aparece en textos de las estaciones', () => {
    expect(stations).toHaveLength(9)
    expect(JSON.stringify(stations)).not.toMatch(/burrito|burro/i)
    expect(burrito.monologo.length).toBeGreaterThan(10)
    expect(burrito.foto.length).toBeGreaterThan(1)
  })

  it('cada estación tiene exactamente seis chistes adicionales', () => {
    for (const s of stations) expect(s.extras, s.id).toHaveLength(6)
  })

  it('la fotografía grupal tiene un archivo reemplazable en public/', () => {
    expect(team.groupPhoto).toBe('images/equipo-navidad-2026.jpg')
    expect(() => readFileSync(`public/${team.groupPhoto}`)).not.toThrow()
  })

  it('incluye un manifest de voces válido y niveles de filtro robot entre 0 y 1', () => {
    const m = JSON.parse(readFileSync('public/audio/manifest.json', 'utf8'))
    expect(m).toHaveProperty('estaciones')
    for (const s of stations) {
      const r = s.voice.robot ?? 0
      expect(r).toBeGreaterThanOrEqual(0)
      expect(r).toBeLessThanOrEqual(1)
    }
  })
})
