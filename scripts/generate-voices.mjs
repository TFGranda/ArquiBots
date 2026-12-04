#!/usr/bin/env node
/**
 * Genera las voces de los ArquiBots con ElevenLabs (se ejecuta UNA vez, en tu PC).
 * La aplicación publicada nunca llama a ElevenLabs ni contiene tu clave: solo reproduce los MP3.
 *
 * 1) Crea el archivo .env.local en la raíz del proyecto con:
 *      ELEVENLABS_API_KEY=tu_clave
 *    (.env.local está en .gitignore: no se sube a GitHub)
 * 2) Elige una voz por personaje en scripts/voces-elevenlabs.json
 * 3) npm run voces -- --estimar        → cuenta los caracteres (créditos) sin gastar nada
 *    npm run voces -- --listar         → muestra las voces de tu cuenta con su ID
 *    npm run voces -- --prueba=01      → genera solo la primera línea de la estación 01 (o --prueba=burrito)
 *    npm run voces                     → genera lo que falta y lo DESACTUALIZADO (texto, voz o modelo cambiados);
 *                                        lo que no cambió se conserva y no gasta créditos
 *    npm run voces -- --manifest       → solo registra los MP3 existentes (p. ej. grabaciones propias)
 *
 * Opciones: --solo=01,05,burrito  --sin-extras  --forzar (regenera todo)  --modelo=eleven_multilingual_v2
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stations } from '../src/config/stations.ts'
import { burrito } from '../src/config/team.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const audioDir = join(root, 'public', 'audio')
const args = process.argv.slice(2)
const flag = (n) => args.includes(`--${n}`)
const opt = (n) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1]

// ---------- configuración ----------
function readEnvLocal() {
  const f = join(root, '.env.local')
  if (!existsSync(f)) return {}
  return Object.fromEntries(
    readFileSync(f, 'utf8')
      .split(/\r?\n/)
      .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/))
      .filter(Boolean)
      .map((m) => [m[1], m[2].replace(/^["']|["']$/g, '')]),
  )
}
const env = { ...readEnvLocal(), ...process.env }
const KEY = env.ELEVENLABS_API_KEY
const BASE = env.ELEVENLABS_BASE_URL || 'https://api.elevenlabs.io'
const cfg = JSON.parse(readFileSync(join(root, 'scripts', 'voces-elevenlabs.json'), 'utf8'))
const MODEL = opt('modelo') || cfg.modelo || 'eleven_v3'
const V3 = MODEL.includes('v3')
const only = opt('solo')?.split(',').map((x) => x.padStart(2, '0'))

// Etiquetas de emoción de Eleven v3 según la expresión del robot.
const TAG = {
  neutral: '',
  happy: '[cheerfully]',
  surprised: '[surprised]',
  frustrated: '[frustrated]',
  sarcastic: '[sarcastic]',
  tired: '[sighs]',
  proud: '[proudly]',
  dramatic: '[dramatically]',
}

function lineText(text, expression, tag) {
  if (!V3) return text
  return `${tag ?? TAG[expression] ?? ''} ${text}`.trim()
}

/** Huella: si cambia el texto, la etiqueta, la voz o el modelo, el audio queda desactualizado. */
function fingerprint(job) {
  const voz = (cfg.estaciones?.[job.voiceKey]?.voz || '').trim()
  return createHash('sha1').update(`${MODEL}|${voz}|${job.text}`).digest('hex').slice(0, 16)
}

// ---------- lista de trabajos ----------
function buildJobs() {
  const jobs = []
  for (const s of stations) {
    if (only && !only.includes(s.id)) continue
    const dir = `audio/estacion-${s.id}`
    s.script.forEach((b, i) => {
      jobs.push({ voiceKey: s.id, file: `${dir}/historia-${String(i + 1).padStart(2, '0')}.mp3`, text: lineText(b.text, b.expression, b.tag), raw: b.text })
    })
    if (!flag('sin-extras')) {
      s.extras.forEach((j, i) => {
        const n = String(i + 1).padStart(2, '0')
        if (j.setup) jobs.push({ voiceKey: s.id, file: `${dir}/extra-${n}-a.mp3`, text: lineText(j.setup, 'neutral'), raw: j.setup })
        jobs.push({ voiceKey: s.id, file: `${dir}/extra-${n}-b.mp3`, text: lineText(j.punch, j.expression), raw: j.punch })
      })
    }
  }
  if (!only || only.includes('burrito')) {
    for (const part of ['monologo', 'foto']) {
      burrito[part].forEach((b, i) => {
        jobs.push({ voiceKey: 'burrito', file: `audio/secreto/${part}-${String(i + 1).padStart(2, '0')}.mp3`, text: lineText(b.text, b.expression, b.tag), raw: b.text })
      })
    }
  }
  for (const j of jobs) j.hash = fingerprint(j)
  return jobs
}

// ---------- API ----------
async function api(path, init = {}) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const r = await fetch(BASE + path, { ...init, headers: { 'xi-api-key': KEY, ...(init.headers || {}) } })
    if (r.status === 429 || r.status >= 500) {
      const wait = attempt * 4000
      console.warn(`  … ElevenLabs respondió ${r.status}; reintento en ${wait / 1000}s`)
      await new Promise((res) => setTimeout(res, wait))
      continue
    }
    if (r.status === 401) throw new Error('Clave de ElevenLabs inválida (401). Revisa ELEVENLABS_API_KEY en .env.local')
    if (!r.ok) {
      const body = await r.text()
      if (/quota|credits/i.test(body)) throw new Error('Se acabaron los créditos de ElevenLabs. Lo ya generado quedó guardado; vuelve a ejecutar cuando tengas créditos.')
      throw new Error(`ElevenLabs ${r.status}: ${body.slice(0, 300)}`)
    }
    return r
  }
  throw new Error('ElevenLabs no respondió después de varios intentos.')
}

async function listVoices() {
  const r = await api('/v1/voices')
  const { voices = [] } = await r.json()
  return voices
}

async function resolveVoices(keys) {
  const voices = await listVoices()
  const map = {}
  const missing = []
  for (const key of keys) {
    const entry = cfg.estaciones?.[key] ?? {}
    const want = (entry.voz || '').trim()
    if (!want) {
      missing.push(`${key} · ${entry.personaje ?? key} (sugerencia: ${entry.buscar ?? 'voz en español'})`)
      continue
    }
    const v = voices.find((x) => x.voice_id === want) || voices.find((x) => x.name?.toLowerCase() === want.toLowerCase())
    map[key] = v?.voice_id || want // si no está en la lista, se intenta como ID directo
  }
  if (missing.length) {
    throw new Error(`Falta elegir voz para:\n  - ${missing.join('\n  - ')}\nEdita scripts/voces-elevenlabs.json (campo "voz").`)
  }
  return map
}

async function synth(voiceId, text) {
  const settings = V3 ? { stability: 0.5, similarity_boost: 0.75 } : { stability: 0.35, similarity_boost: 0.8, style: 0.45, use_speaker_boost: true }
  const r = await api(`/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_96`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: MODEL, voice_settings: settings }),
  })
  return Buffer.from(await r.arrayBuffer())
}

// ---------- manifest ----------
const manifestPath = join(audioDir, 'manifest.json')
function readManifest() {
  try {
    return JSON.parse(readFileSync(manifestPath, 'utf8'))
  } catch {
    return {}
  }
}
const oldHashes = readManifest().huellas ?? {}
const newHashes = { ...oldHashes }

/** Estado de una línea: ok | falta | desactualizado | manual (grabación sin huella: se conserva). */
function status(job) {
  if (!existsSync(join(root, 'public', job.file))) return 'falta'
  const h = oldHashes[job.file]
  if (!h) return 'manual'
  return h === job.hash ? 'ok' : 'desactualizado'
}

async function writeManifest() {
  const exists = (rel) => existsSync(join(root, 'public', rel))
  const keep = (f) => (exists(f) ? f : '')
  const m = { estaciones: {}, burrito: { monologo: [], foto: [] }, huellas: {} }
  for (const s of stations) {
    const dir = `audio/estacion-${s.id}`
    const historia = s.script.map((_, i) => keep(`${dir}/historia-${String(i + 1).padStart(2, '0')}.mp3`))
    const extras = s.extras.map((j, i) => {
      const n = String(i + 1).padStart(2, '0')
      return (j.setup ? [`${dir}/extra-${n}-a.mp3`, `${dir}/extra-${n}-b.mp3`] : [`${dir}/extra-${n}-b.mp3`]).map(keep)
    })
    if (historia.some(Boolean) || extras.flat().some(Boolean)) m.estaciones[s.id] = { historia, extras }
  }
  for (const part of ['monologo', 'foto']) {
    m.burrito[part] = burrito[part].map((_, i) => keep(`audio/secreto/${part}-${String(i + 1).padStart(2, '0')}.mp3`))
    if (!m.burrito[part].some(Boolean)) m.burrito[part] = []
  }
  const used = new Set([...Object.values(m.estaciones).flatMap((e) => [...e.historia, ...e.extras.flat()]), ...m.burrito.monologo, ...m.burrito.foto].filter(Boolean))
  for (const f of used) if (newHashes[f]) m.huellas[f] = newHashes[f]
  await mkdir(audioDir, { recursive: true })
  await writeFile(manifestPath, JSON.stringify(m, null, 2) + '\n')
  return used.size
}

// ---------- principal ----------
const jobs = buildJobs()

if (flag('manifest')) {
  const n = await writeManifest()
  console.log(`✓ manifest.json actualizado (${n} audios encontrados)`)
  process.exit(0)
}

const needs = (j) => flag('forzar') || ['falta', 'desactualizado'].includes(status(j))

if (flag('estimar')) {
  const by = { ok: 0, falta: 0, desactualizado: 0, manual: 0 }
  for (const j of jobs) by[status(j)]++
  const pending = jobs.filter(needs)
  const chars = pending.reduce((a, j) => a + j.text.length, 0)
  const total = jobs.reduce((a, j) => a + j.text.length, 0)
  console.log(`Líneas: ${jobs.length}`)
  console.log(`  ✓ al día: ${by.ok} · ✗ faltan: ${by.falta} · ↻ desactualizadas: ${by.desactualizado} · ● grabaciones manuales (se conservan): ${by.manual}`)
  for (const j of jobs.filter((x) => status(x) === 'desactualizado')) console.log(`    ↻ ${j.file}  «${j.raw.slice(0, 60)}»`)
  console.log(`Caracteres a generar ≈ ${chars.toLocaleString('es')} (todo ≈ ${total.toLocaleString('es')})`)
  console.log('En ElevenLabs, 1 carácter ≈ 1 crédito con los modelos multilingual/v3 (revisa tu plan).')
  process.exit(0)
}

if (!KEY) {
  console.error('\n✗ Falta ELEVENLABS_API_KEY. Crea el archivo .env.local en la raíz con:\n  ELEVENLABS_API_KEY=tu_clave\n')
  process.exit(1)
}

try {
  if (flag('listar')) {
    const voices = await listVoices()
    console.log(`\nVoces en tu cuenta (${voices.length}):\n`)
    for (const v of voices) {
      const l = v.labels || {}
      console.log(`  ${v.voice_id}  ${v.name}  ${[l.gender, l.accent, l.age, l.language].filter(Boolean).join(' · ')}`)
    }
    console.log('\nCopia el nombre o el ID en scripts/voces-elevenlabs.json\n')
    process.exit(0)
  }

  const test = opt('prueba')
  const testKey = test && (test === 'burrito' ? 'burrito' : test.padStart(2, '0'))
  const todo = test ? jobs.filter((j) => j.voiceKey === testKey).slice(0, 1) : jobs.filter(needs)
  if (!todo.length) {
    const n = await writeManifest()
    console.log(`\n✓ Todo está al día: no hace falta generar nada (manifest con ${n} audios).\n`)
    process.exit(0)
  }
  const voices = await resolveVoices([...new Set(todo.map((j) => j.voiceKey))])

  console.log(`\nModelo: ${MODEL} · líneas a generar: ${todo.length} · caracteres ≈ ${todo.reduce((a, j) => a + j.text.length, 0)}\n`)
  let done = 0
  for (const j of todo) {
    const voiceId = voices[j.voiceKey]
    const out = join(root, 'public', test ? j.file.replace('.mp3', '-prueba.mp3') : j.file)
    await mkdir(dirname(out), { recursive: true })
    process.stdout.write(`  [${++done}/${todo.length}] ${j.file}  «${j.raw.slice(0, 50)}${j.raw.length > 50 ? '…' : ''}» `)
    const mp3 = await synth(voiceId, j.text)
    await writeFile(out, mp3)
    if (!test) newHashes[j.file] = j.hash
    console.log('✓')
  }
  if (test) {
    console.log(`\n✓ Prueba lista en public/${todo[0]?.file.replace('.mp3', '-prueba.mp3')}. Escúchala; si te gusta, ejecuta npm run voces\n`)
  } else {
    const n = await writeManifest()
    console.log(`\n✓ Listo. manifest.json registra ${n} audios. Ejecuta npm run build (o haz push) para publicarlos.\n`)
  }
} catch (e) {
  if (!opt('prueba')) await writeManifest().catch(() => {}) // guarda lo generado hasta el corte
  console.error(`\n✗ ${e.message}\n`)
  process.exit(1)
}
