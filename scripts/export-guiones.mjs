#!/usr/bin/env node
/**
 * Exporta los guiones de audio (docs/GUIONES_AUDIO.md) desde src/config/stations.ts.
 * Úsalo después de cambiar diálogos:  npm run guiones
 */
import { writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stations } from '../src/config/stations.ts'
import { burrito, team } from '../src/config/team.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const DIR = {
  neutral: 'neutral, informativo',
  happy: 'alegre, sonriente',
  surprised: 'sorprendido, subiendo el tono',
  frustrated: 'frustrado, entre dientes',
  sarcastic: 'sarcástico, seco, con media sonrisa',
  tired: 'cansado, con suspiro',
  proud: 'orgulloso, pecho inflado',
  dramatic: 'dramático, exagerado, casi teatral',
}

const CAST = {
  '01': 'Voz femenina aguda, rápida, de influencer agotada. Mucho sarcasmo.',
  '02': 'Voz masculina teatral, de presentador de telenovela. Exagera las vocales.',
  '03': 'Voz femenina serena y firme. El sarcasmo es elegante, nunca gritado.',
  '04': 'Voz masculina grave y cansada, de arquitecto que no duerme desde el sprint pasado.',
  '05': 'Voz entusiasta y rápida, como vendedor de tutoriales. Se quiebra cuando algo falla.',
  '06': 'Voz masculina grave, elegante, de gerente financiero con traje caro.',
  '07': 'Voz masculina insegura, habla rápido y técnico, como quien perdió la conexión.',
  '08': 'Voz masculina seria y meticulosa, de auditor. Explota en el remate.',
  '09': 'Voz infantil dulce, natural y expresiva. Evitar una voz artificial o chillona.',
}

let md = `# Guiones de audio · ${team.experience}

> Generado automáticamente desde \`src/config/stations.ts\` con \`npm run guiones\`.

Sirve para grabar las voces con integrantes del equipo o para generarlas con ElevenLabs u otra herramienta.
La aplicación funciona **sin** estos audios (usa la voz del teléfono). Si los agregas, la boca del robot se
sincroniza con el volumen real de la grabación.

## Cómo generar las voces con ElevenLabs (recomendado)

Todo está automatizado con \`npm run voces\`: genera **un MP3 por línea** (así la boca, las expresiones,
las pausas dramáticas y los remates quedan perfectamente sincronizados) y actualiza \`public/audio/manifest.json\`.
Las etiquetas entre corchetes ([sarcastic], [sighs], [whispers]…) son indicaciones de actuación para Eleven v3: el script las agrega automáticamente y NO se pronuncian.
Si cambia un texto o una voz, \`npm run voces\` regenera solo esas líneas; lo demás se conserva.
Los pasos están en el README, sección «Voces con ElevenLabs».

## Si prefieren grabarse ustedes

Graben cada línea en un archivo con el mismo nombre que generaría el script
(\`public/audio/estacion-01/historia-01.mp3\`, \`extra-01-a.mp3\` para la preparación y \`extra-01-b.mp3\` para el remate)
y ejecuten \`npm run voces -- --manifest\` para registrarlos. Formato: MP3 mono, 64–96 kbps, sin silencio al inicio.

---
`

for (const s of stations) {
  md += `\n## Estación ${s.id} · ${s.title}\n\n`
  md += `- **Anfitrión de la estación:** ${s.member}\n- **Rol ficticio del personaje:** ${s.role}\n- **Personalidad:** ${s.personality}\n`
  md += `- **Casting de voz:** ${CAST[s.id] ?? s.personality}\n`
  md += `- **Archivos:** \`public/audio/estacion-${s.id}/historia-NN.mp3\` (una por línea)\n\n`
  md += `**Saludo en pantalla (no se graba):** ${s.greeting}\n\n`
  md += `### Historia principal\n\n| # | Actuación | Texto |\n|---|---|---|\n`
  s.script.forEach((b, i) => {
    const pause = b.punch ? '⏸ pausa dramática · **REMATE** · ' : b.pauseBefore ? `⏸ pausa ${(b.pauseBefore / 1000).toFixed(1)} s · ` : ''
    const tag = b.tag ? ` \`${b.tag}\`` : ''
    md += `| ${i + 1} | ${pause}${DIR[b.expression]}${tag} | ${b.text.replace(/\|/g, '/')} |\n`
  })
  md += `\n### Chistes adicionales (aleatorios)\n\n`
  s.extras.forEach((j, i) => {
    md += `${i + 1}. \`extra-${String(i + 1).padStart(2, '0')}-a/b.mp3\` — ${j.setup ? `${j.setup} ⏸ ` : ''}**${j.punch}** _( ${DIR[j.expression]} )_\n`
  })
  md += '\n---\n'
}

md += `\n## 🤫 PERSONAJE SECRETO · ${burrito.name}\n\n`
md += `> No es una estación, no tiene QR y no se menciona en ninguna otra pantalla. Aparece solo al completar las nueve estaciones, después del pipeline, interrumpiendo la celebración con un rebuzno.\n\n`
md += `- **Rol ficticio:** ${burrito.role}\n- **Casting de voz:** masculina, relajada, sarcástica y con excelente timing cómico. Rompe la cuarta pared.\n`
md += `- **Archivos:** \`public/audio/secreto/monologo-NN.mp3\` y \`public/audio/secreto/foto-NN.mp3\`\n\n`
for (const [title, part] of [['Monólogo (interrumpe la celebración; la última línea abre la fotografía)', 'monologo'], ['Narración durante la fotografía grupal', 'foto']]) {
  md += `### ${title}\n\n| # | Actuación | Texto |\n|---|---|---|\n`
  burrito[part].forEach((b, i) => {
    const pause = b.punch ? '⏸ pausa dramática · **REMATE** · ' : b.pauseBefore ? `⏸ pausa ${(b.pauseBefore / 1000).toFixed(1)} s · ` : ''
    const tag = b.tag ? ` \`${b.tag}\`` : ''
    md += `| ${i + 1} | ${pause}${DIR[b.expression]}${tag} | ${b.text} |\n`
  })
  md += '\n'
}
md += `Al terminar: rebuzno y risa suave (efecto sintetizado, no se graba).\n\n---\n\n`
md += `## Cierre en pantalla\n\n${team.finalTitle} · fotografía grupal (\`public/${team.groupPhoto}\`) · ${team.name} · ${team.department} · ${team.slogan} · ${team.finalYear} · ${team.finalBadge}\n`

await writeFile(join(root, 'docs', 'GUIONES_AUDIO.md'), md)
console.log('✓ docs/GUIONES_AUDIO.md actualizado')
