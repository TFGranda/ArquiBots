import { asset } from './asset.ts'

/**
 * Índice de audios generados por `npm run voces` (public/audio/manifest.json).
 * Estructura:
 * {
 *   "estaciones": {
 *     "01": { "historia": ["audio/estacion-01/historia-01.mp3", …],
 *             "extras": [["audio/estacion-01/extra-01-a.mp3", "audio/estacion-01/extra-01-b.mp3"], …] }
 *   },
 *   "burrito": { "monologo": ["audio/secreto/monologo-01.mp3", …], "foto": [ … ] }
 * }
 * Una entrada vacía ("") significa que esa línea no tiene audio y se dice con la voz del teléfono.
 */
export interface VoiceManifest {
  estaciones?: Record<string, { historia?: string[]; extras?: string[][] }>
  burrito?: { monologo?: string[]; foto?: string[] }
  /** Huella de texto/voz de cada audio generado (la usa `npm run voces` para regenerar solo lo cambiado). */
  huellas?: Record<string, string>
}

let manifest: VoiceManifest = {}
let loaded: Promise<VoiceManifest> | null = null

export function loadManifest(): Promise<VoiceManifest> {
  if (!loaded) {
    loaded = fetch(asset('audio/manifest.json'), { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : {}))
      .then((m: VoiceManifest) => (manifest = m && typeof m === 'object' ? m : {}))
      .catch(() => (manifest = {}))
  }
  return loaded
}

const url = (p?: string) => (p ? asset(p) : undefined)

export function storyAudio(stationId: string): (string | undefined)[] {
  return (manifest.estaciones?.[stationId]?.historia ?? []).map(url)
}

export function jokeAudio(stationId: string, jokeIndex: number): (string | undefined)[] {
  return (manifest.estaciones?.[stationId]?.extras?.[jokeIndex] ?? []).map(url)
}

export function burritoAudio(part: 'monologo' | 'foto'): (string | undefined)[] {
  return (manifest.burrito?.[part] ?? []).map(url)
}

export function hasRecordedVoices(): boolean {
  return Object.values(manifest.estaciones ?? {}).some((e) => (e.historia ?? []).some(Boolean))
}
