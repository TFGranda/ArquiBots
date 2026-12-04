#!/usr/bin/env node
/**
 * Genera los 9 códigos QR (PNG + SVG) y una hoja de carteles imprimible.
 *
 * Uso:
 *   npm run qr -- https://tu-usuario.github.io/arquibots-belen/
 *   (o)  QR_BASE_URL=https://... npm run qr
 *
 * Salida: carpeta qr/
 *   estacion-01.png … estacion-09.png  (2048 px, corrección de errores alta)
 *   estacion-01.svg … estacion-09.svg  (vectorial, ideal para imprenta)
 *   carteles.html                       (abre e imprime: un cartel por estación)
 *
 * Requiere Node 22.18 o superior (lee la configuración TypeScript directamente).
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import QRCode from 'qrcode'
import { stations } from '../src/config/stations.ts'
import { team } from '../src/config/team.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const allowLocal = args.includes('--permitir-local')
const outArg = args.find((a) => a.startsWith('--salida='))
const outDir = outArg ? outArg.slice('--salida='.length) : join(root, 'qr')
const base = args.find((a) => !a.startsWith('--')) ?? process.env.QR_BASE_URL

function fail(msg) {
  console.error(`\n✗ ${msg}\n\nEjemplo:\n  npm run qr -- https://tu-usuario.github.io/arquibots-belen/\n`)
  process.exit(1)
}

if (!base) fail('Falta la URL pública donde está publicada la aplicación.')
let url
try {
  url = new URL(base)
} catch {
  fail(`«${base}» no es una URL válida.`)
}
if (!/^https?:$/.test(url.protocol)) fail('La URL debe empezar con https:// (o http://).')
const host = url.hostname.toLowerCase()
if (/(^|\.)example\.(com|org|net)$/.test(host) || /tu-usuario|ejemplo|placeholder/.test(host + url.pathname)) {
  fail('Esa URL parece de ejemplo. Usa la URL real del sitio publicado para no imprimir QR que no funcionan.')
}
if ((host === 'localhost' || host.startsWith('127.') || host.startsWith('192.168.')) && !allowLocal) {
  fail('La URL es local: los teléfonos de los visitantes no podrán abrirla. (Para pruebas usa --permitir-local)')
}
if (url.protocol === 'http:' && !allowLocal) console.warn('⚠ La URL usa http://. Algunos teléfonos mostrarán advertencias; se recomienda https://.')

// Normaliza: conserva la ruta base y reemplaza cualquier query previa.
url.search = ''
url.hash = ''
if (!url.pathname.endsWith('/') && !url.pathname.endsWith('.html')) url.pathname += '/'

const COLOR = { dark: '#04261b', light: '#ffffff' }
await mkdir(outDir, { recursive: true })

const cards = []
for (const s of stations) {
  const target = new URL(url)
  target.searchParams.set('estacion', s.id)
  const link = target.toString()
  const opts = { errorCorrectionLevel: 'H', margin: 2, color: COLOR }
  await QRCode.toFile(join(outDir, `estacion-${s.id}.png`), link, { ...opts, width: 2048 })
  const svg = await QRCode.toString(link, { ...opts, type: 'svg' })
  await writeFile(join(outDir, `estacion-${s.id}.svg`), svg)
  cards.push({ s, link, svg })
  console.log(`✓ Estación ${s.id} → ${link}`)
}

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Carteles QR · ${esc(team.name)}</title>
<style>
  @page { size: A5 portrait; margin: 0 }
  * { box-sizing: border-box }
  body { margin: 0; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; background: #ddd }
  .card { width: 148mm; height: 210mm; margin: 0 auto 8mm; page-break-after: always; background: radial-gradient(120% 70% at 50% 0%, #0b4a36, #03140f 70%); color: #fffdf6; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 12mm 10mm; text-align: center; -webkit-print-color-adjust: exact; print-color-adjust: exact }
  .k { font: 800 10pt/1 ui-monospace, monospace; letter-spacing: .2em; color: #f2c14e; text-transform: uppercase }
  h1 { margin: 4mm 0 0; font-size: 28pt; line-height: 1.05 }
  h1 small { display: block; font-size: 13pt; color: #ffe9a8; margin-top: 2mm }
  .phrase { font-size: 17pt; font-weight: 800; color: #ffe9a8; margin: 0 }
  .qr { background: #fff; border-radius: 6mm; padding: 4mm; width: 92mm; height: 92mm; box-shadow: 0 0 0 1.5mm #f2c14e }
  .qr svg { width: 100%; height: 100% }
  .who { font-size: 11pt; color: #cfe }
  .foot { font-size: 9pt; color: #9fc2b4 }
  .url { font: 7pt ui-monospace, monospace; color: #9fc2b4; word-break: break-all }
  @media print { body { background: none } .card { margin: 0 } }
</style></head><body>
${cards
  .map(
    ({ s, link, svg }) => `<section class="card">
  <div><div class="k">Incidente #${s.id} · ${esc(team.experience)}</div>
  <h1>${esc(s.title)}<small>Estación ${s.id}</small></h1></div>
  <div class="qr">${svg}</div>
  <p class="phrase">«${esc(team.qrPhrase)}»</p>
  <div class="who">Estación de ${esc(s.member)}</div>
  <div><div class="foot">${esc(team.name)} · ${esc(team.slogan)}</div><div class="url">${esc(link)}</div></div>
</section>`,
  )
  .join('\n')}
</body></html>`
await writeFile(join(outDir, 'carteles.html'), html)
console.log(`\n✓ Listo: ${stations.length} QR en PNG y SVG + carteles.html en ${outDir}`)
