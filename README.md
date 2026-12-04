# La Ruta de Belén · Navidad en producción

**Los ArquiBots de Belén** — *Diseñamos la esperanza, automatizamos la magia.*

Experiencia web interactiva, pensada primero para el celular, para el concurso «Navidad con Identidad»: una miniserie de comedia tecnológica en **nueve estaciones**, cada una con su propio código QR. En cada una, un ArquiBot animado habla, gesticula y cuenta su versión del «proyecto Belén»; las historias se conectan entre sí con chistes recurrentes (los Reyes perdidos, la puerta del pesebre, las 147 ovejas, el camello obsoleto, la burocracia). Cada visita desbloquea un personaje en **Mi Belén**. Al completar las nueve se ejecuta el **Belén Deployment Pipeline**, llega la celebración… y un **personaje secreto** interrumpe antes de la fotografía del equipo.

| # | Personaje | Rol ficticio |
|---|---|---|
| 01 | La Estrella de Belén | Soporte técnico y navegación |
| 02 | El Ángel Gabriel | Comunicaciones y notificaciones |
| 03 | María | Negocio y requerimientos |
| 04 | José | Arquitectura de soluciones |
| 05 | Los Pastores | Automatización e inteligencia artificial |
| 06 | Melchor | Presupuesto y recursos |
| 07 | Gaspar | Integraciones e infraestructura |
| 08 | Baltasar | QA y control de calidad |
| 09 | El Niño Jesús | Usuario final |

Los roles son ficticios: cada integrante es simplemente **anfitrión** de su estación, sin relación con su cargo real ni jerarquías. El personaje secreto no es una estación, no tiene QR y no se menciona en ninguna pantalla antes del final (sus detalles están en `src/config/team.ts` y en `docs/GUIONES_AUDIO.md`).

- Sin backend, sin base de datos, sin registro y sin claves de API.
- Funciona en Android e iOS y se despliega como sitio estático (GitHub Pages, Netlify o cualquier hosting autorizado).
- El progreso se guarda en el navegador del visitante (`localStorage`).

---

## Requisitos

- Node.js **22.18 o superior** (los scripts leen la configuración TypeScript directamente).
- npm 10 o superior.

## Instalación y ejecución

```bash
npm install
npm run dev          # http://localhost:5173 (también accesible desde el celular en la misma red)
```

Para probar sin códigos QR, abre `http://localhost:5173/?demo=1`: el inicio muestra accesos directos a las nueve estaciones y un botón para reiniciar el recorrido.

| URL | Qué abre |
|---|---|
| `/?estacion=01` … `/?estacion=09` | La estación correspondiente (lo que abre cada QR) |
| `/?vista=belen` | Mi Belén (progreso y nacimiento) |
| `/?vista=final` | Experiencia final (solo con las 9 estaciones). La primera vez pide un toque («Ejecutar el despliegue»); si ya se vio, muestra directamente la escena final con «Ver el final de nuevo» y «Reiniciar la experiencia» |
| `/?demo=1` | Modo demo: accesos directos y botón para reiniciar |
| `/?reset=1` | Borra el progreso guardado en ese navegador |
| `#estacion-01`, `#belen`, `#final`, `#demo` | Variante con hash para visores que no conservan los parámetros |

Para compilar una versión de demostración con los accesos directos siempre visibles: `VITE_DEMO=1 npm run build`.

## Pruebas

```bash
npm test             # 24 pruebas: configuración, rutas, progreso, persistencia, sincronización
npm run build        # verificación de tipos + compilación de producción
```

Prueba de humo end-to-end opcional (Playwright para Python): recorre las nueve estaciones en un teléfono simulado, comprueba el desbloqueo, la persistencia y la experiencia final, y falla si aparece cualquier error de consola o recurso inexistente.

```bash
npm run build && npx vite preview --port 4173 &
pip install playwright && python -m playwright install chromium
python tests/e2e_smoke.py http://localhost:4173/ capturas
```

## Despliegue

### GitHub Pages (automático)

1. Sube el proyecto a un repositorio de GitHub.
2. En **Settings → Pages → Build and deployment**, elige **GitHub Actions**.
3. Cada `push` a `main` ejecuta `.github/workflows/deploy.yml`, que prueba, compila y publica.
4. La URL quedará como `https://<usuario>.github.io/<repositorio>/`.

### Cualquier hosting estático

```bash
npm run build
```

Sube el **contenido** de `dist/` tal como está. Las rutas son relativas (`base: './'`), así que funciona en la raíz del dominio o en una subcarpeta. La navegación usa parámetros (`?estacion=`), por lo que no se necesitan reglas de reescritura.

> Usa **HTTPS**: algunos navegadores móviles limitan el audio en sitios sin cifrar.

## Códigos QR

Cuando tengas la URL pública **real**:

```bash
npm run qr -- https://<usuario>.github.io/<repositorio>/
```

Se crea la carpeta `qr/` con:

- `estacion-01.png` … `estacion-09.png`: 2048 px, corrección de errores alta (H), aptos para imprimir.
- Los QR dependen solo de la URL y del número de estación: cambiar guiones, voces o la foto **no** obliga a reimprimirlos.
- `estacion-01.svg` … `estacion-09.svg`: vectoriales para imprenta.
- `carteles.html`: nueve carteles A5 listos para imprimir, con la frase «Escanéame. Tenemos un incidente en Belén», el nombre de la estación y el integrante.

El script rechaza URLs de ejemplo o locales para evitar imprimir QR que no funcionen. Para hacer pruebas en la red local: `npm run qr -- http://192.168.x.x:5173/ --permitir-local --salida=qr-prueba`.

## Personalización

Todo lo editable está centralizado en dos archivos:

### `src/config/stations.ts`: las nueve estaciones

| Campo | Para qué sirve |
|---|---|
| `member` | Integrante anfitrión de la estación (**hoy son provisionales**: «Integrante 01» … «Integrante 09») |
| `botName`, `title`, `character`, `role`, `personality` | Identidad del personaje |
| `accessory`, `accent` | Disfraz del robot (estrella, ángel, reyes, etc.) y su color de acento |
| `image` | Ruta opcional a una imagen propia (dentro de `public/`) que reemplaza al robot SVG |
| `voice` | `pitch`, `rate` y `prefer` (femenina/masculina) de la voz sintetizada |
| `audio` | Audio pregrabado opcional de la historia (ver más abajo) |
| `motion` | Animación en reposo (`flotar`, `rebote`, `balanceo`) y de entrada (`caida`, `teletransporte`, `deslizar`) |
| `greeting`, `revisitGreeting`, `cta` | Saludo, saludo al volver y texto del botón |
| `script` | La historia: cada línea con `expression`, `gesture`, `fx` (efecto visual), `sfx` (sonido), `pauseBefore` y `punch` (remate) |
| `extras` | Seis chistes adicionales por estación, elegidos sin repetirse con «Otro chisme de Belén» |
| `unlock` | Nombre y frase del personaje en Mi Belén |

Expresiones disponibles: `neutral`, `happy`, `surprised`, `frustrated`, `sarcastic`, `tired`, `proud`, `dramatic`.
Gestos: `idle`, `wave`, `explain`, `point`, `shrug`, `facepalm`, `celebrate`, `present`.

`rescanLines` contiene las frases que aparecen cuando alguien escanea la misma estación tres veces o más.

### `src/config/team.ts`: el equipo y el final

Nombre, departamento, eslogan, frase de los QR, etapas del pipeline, textos del cierre y el guion del personaje secreto (monólogo y narración de la foto).

### Fotografía grupal

Ruta definitiva: **`public/images/equipo-navidad-2026.jpg`**. Hoy contiene una imagen provisional (los nueve ArquiBots en el Belén). Para poner la foto real, **reemplaza ese archivo por la foto con el mismo nombre**: no hay que tocar código. Se muestra completa, con su proporción original y sin recortes, dentro de un marco dorado. Usen JPG de unos 1600–2400 px de ancho (menos de 1 MB) para que cargue rápido con datos móviles. Si el archivo faltara, se muestra un marco elegante en su lugar.

### El cierre, paso a paso

1. Pipeline con las nueve etapas → «NAVIDAD 2026 · DEPLOYMENT SUCCESSFUL».
2. Celebración: Belén completo, confeti y «Noche de paz» en caja de música (sintetizada, dominio público).
3. Pausa… rebuzno: la música baja y el personaje secreto entra desde un lateral, se acerca a la cámara en los remates y cuenta su monólogo.
4. En su última línea empieza la transición a la fotografía; sigue narrando mientras aparece.
5. Pantalla final: ¡Feliz Navidad!, foto, nombre del equipo, departamento, eslogan, Navidad 2026 y MISSION ACCOMPLISHED. Permanece hasta que el visitante decida salir. «Saltar al final» está disponible en todo momento.

## Voces

La aplicación elige sola la mejor opción disponible, línea por línea:

1. **MP3 generados con ElevenLabs** o grabados por el equipo. Pasan por un **filtro «robot»** (Web Audio API: modulación en anillo y un eco metálico corto) cuya intensidad se ajusta por personaje con `voice.robot` (0 = natural, 1 = muy metálico). La boca se mueve con el volumen real de la grabación.
2. **Voz del teléfono** (Web Speech API), si una línea no tiene MP3.
3. **Solo subtítulos**: el ícono del parlante activa este modo y el robot sigue gesticulando. El botón **«Probar sonido»** diagnostica en pantalla qué falla en un dispositivo.

### Voces con ElevenLabs (paso a paso)

La app publicada **nunca** llama a ElevenLabs ni contiene la clave: los MP3 se generan una sola vez en tu PC y se publican como archivos.

1. Crea una cuenta en elevenlabs.io y copia tu **API key** (Profile → API Keys).
2. En la raíz del proyecto crea el archivo **`.env.local`** con esta línea (está en `.gitignore`, no se sube):
   ```
   ELEVENLABS_API_KEY=tu_clave
   ```
3. En ElevenLabs, en **Voice Library**, busca una voz para cada personaje (el campo `buscar` de `scripts/voces-elevenlabs.json` trae sugerencias, incluida una voz dulce y natural para el Niño Jesús y la del personaje secreto, clave `burrito`) y agrégala con **Add to my voices**.
4. Ver las voces y su ID: `npm run voces -- --listar`. Escribe el nombre o el ID en el campo `voz` de cada estación en `scripts/voces-elevenlabs.json`.
5. Cuánto se va a gastar y qué está desactualizado: `npm run voces -- --estimar` (todo ≈ 13.500 caracteres).
6. Escucha una prueba antes de gastar más: `npm run voces -- --prueba=01` crea `public/audio/estacion-01/historia-01-prueba.mp3`.
7. Genera todo: `npm run voces`. Cada audio guarda una **huella** del texto, la etiqueta, la voz y el modelo en `manifest.json`: si después cambian un diálogo o la voz de un personaje, el script regenera **solo esas líneas** y conserva el resto, sin gastar créditos de más. Si se corta o se acaban los créditos, al volver a ejecutarlo continúa donde quedó. Los MP3 sin huella (grabaciones propias) nunca se sobrescriben. Para rehacer algo a la fuerza: `npm run voces -- --solo=03 --forzar` (también `--solo=burrito`).
8. `git push` o `npm run build`: los audios quedan en `public/audio/` y el `manifest.json` los registra.

El script usa el modelo **Eleven v3** y le agrega etiquetas de emoción según la expresión de cada línea (`[sarcastic]`, `[sighs]`, `[dramatically]`…). Para usar otro modelo: `--modelo=eleven_multilingual_v2` (sin etiquetas).

**Grabaciones propias:** guarden cada línea con los nombres que indica `docs/GUIONES_AUDIO.md` y ejecuten `npm run voces -- --manifest` para registrarlas (no necesita clave).

Los guiones con notas de actuación están en **[`docs/GUIONES_AUDIO.md`](docs/GUIONES_AUDIO.md)**. Regénéralos con `npm run guiones` si cambian los diálogos.

Los efectos de sonido (redoble, platillo, trombón triste, «boing», campanas, cámara, sello, ovejas…) se **sintetizan** con Web Audio API: no hay archivos que descargar.

## Cómo está hecho

```
src/
  config/          stations.ts · team.ts · types.ts   ← lo único que hace falta editar
  components/      ArquiBot (robot SVG articulado), Effects (efectos por línea),
                   BelenScene, Sky (cielo animado), Confetti, Subtitle, ui
  screens/         HomeScreen · StationScreen · BelenScreen · FinalScreen
  lib/             voice.ts (voz y sincronía de boca) · audio.ts (efectos sintetizados)
                   performance.ts (motor de actuación) · progress.ts · router.ts
scripts/           generate-qr.mjs · generate-voices.mjs · voces-elevenlabs.json · export-guiones.mjs
tests/             pruebas unitarias (Vitest) + e2e_smoke.py (Playwright)
docs/              GUIONES_AUDIO.md
```

- **React + Vite + TypeScript**; **Framer Motion** para transiciones, entradas y efectos.
- El robot es un **SVG articulado**: brazos con pivote en el hombro, cabeza con inclinación, parpadeo aleatorio, respiración, mirada, cejas LED, rubor y una boca que se deforma según el volumen. Se anima en un único `requestAnimationFrame` que escribe directamente en el DOM, sin re-renderizar React.
- Cada línea del guion cambia expresión, gesto, efecto visual y sonido. Antes del remate hay una pausa dramática con redoble y burbuja de «…», y después el robot se ríe.

## Limitaciones conocidas

- **No se adjuntó la imagen de referencia del ArquiBot**, así que los personajes son robots SVG originales que siguen la descripción: blanco, ojos digitales, acabado 3D, detalles rojo, verde y dorado. Si tienen la imagen, pueden ajustarse colores o proporciones, o usar `image` para reemplazar el SVG.
- **Los MP3 de voz se generan con su cuenta de ElevenLabs** (`npm run voces`). Mientras tanto se usa la voz del teléfono, cuya calidad depende del dispositivo. El filtro robot solo se aplica a los MP3.
- El visor de artefactos de Claude en navegadores de PC puede bloquear la voz del teléfono; en el sitio publicado y en celulares funciona.
- La foto grupal real todavía no está: el archivo actual es provisional.
- Con la voz del teléfono (sin MP3), el Niño Jesús y el personaje secreto usan tono y velocidad distintos, pero no suenan realmente infantil o cómico: para eso hacen falta los MP3.
- Si ElevenLabs no ofrece una voz infantil adecuada, pueden crearla con Voice Design o grabarla; la línea seguirá funcionando con la voz del teléfono mientras tanto.
- Algunos navegadores no informan dónde empieza cada palabra; en ese caso la boca se anima con un patrón silábico mientras la voz habla.
- El progreso vive en el navegador de cada visitante: en modo incógnito se pierde al cerrar.
- La experiencia necesita un primer toque («¿Qué pasó ahora?») para activar el sonido, porque los navegadores móviles bloquean la reproducción automática.
- Los QR **no se incluyen generados** porque todavía no existe la URL pública definitiva.
