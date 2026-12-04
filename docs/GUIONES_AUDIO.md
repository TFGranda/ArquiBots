# Guiones de audio · La Ruta de Belén

> Generado automáticamente desde `src/config/stations.ts` con `npm run guiones`.

Sirve para grabar las voces con integrantes del equipo o para generarlas con ElevenLabs u otra herramienta.
La aplicación funciona **sin** estos audios (usa la voz del teléfono). Si los agregas, la boca del robot se
sincroniza con el volumen real de la grabación.

## Cómo generar las voces con ElevenLabs (recomendado)

Todo está automatizado con `npm run voces`: genera **un MP3 por línea** (así la boca, las expresiones,
las pausas dramáticas y los remates quedan perfectamente sincronizados) y actualiza `public/audio/manifest.json`.
Las etiquetas entre corchetes ([sarcastic], [sighs], [whispers]…) son indicaciones de actuación para Eleven v3: el script las agrega automáticamente y NO se pronuncian.
Si cambia un texto o una voz, `npm run voces` regenera solo esas líneas; lo demás se conserva.
Los pasos están en el README, sección «Voces con ElevenLabs».

## Si prefieren grabarse ustedes

Graben cada línea en un archivo con el mismo nombre que generaría el script
(`public/audio/estacion-01/historia-01.mp3`, `extra-01-a.mp3` para la preparación y `extra-01-b.mp3` para el remate)
y ejecuten `npm run voces -- --manifest` para registrarlos. Formato: MP3 mono, 64–96 kbps, sin silencio al inicio.

---

## Estación 01 · La Estrella de Belén

- **Anfitrión de la estación:** Integrante 01
- **Rol ficticio del personaje:** Soporte técnico y navegación
- **Personalidad:** Sarcástica, ligeramente desesperada y expresiva
- **Casting de voz:** Voz femenina aguda, rápida, de influencer agotada. Mucho sarcasmo.
- **Archivos:** `public/audio/estacion-01/historia-NN.mp3` (una por línea)

**Saludo en pantalla (no se graba):** Hola. Soy la Estrella de Belén. ¿Tú también te perdiste?

### Historia principal

| # | Actuación | Texto |
|---|---|---|
| 1 | cansado, con suspiro `[sighs]` | Hola. Soy la Estrella de Belén. Navegación satelital desde antes de que existieran los satélites. |
| 2 | frustrado, entre dientes | Me asignaron tres Reyes Magos. ¡Tres! Cielo despejado, cero nubes, la ruta más obvia de la historia. |
| 3 | ⏸ pausa 0.7 s · sarcástico, seco, con media sonrisa | Y aun así... se perdieron. |
| 4 | frustrado, entre dientes | Uno dice que es problema de conexión, otro que es problema de infraestructura y el tercero me acaba de pedir evidencia. |
| 5 | sorprendido, subiendo el tono `[incredulous]` | Ahora quieren que les comparta mi ubicación por WhatsApp. En tiempo real. |
| 6 | ⏸ pausa 0.4 s · dramático, exagerado, casi teatral `[shouting]` | ¡YO SOY LA UBICACIÓN! |
| 7 | cansado, con suspiro `[sighs]` | Dos mil años de experiencia... para esto. |
| 8 | sarcástico, seco, con media sonrisa | Y Soporte me preguntó si ya probé apagarme y volverme a encender. |
| 9 | ⏸ pausa dramática · **REMATE** · dramático, exagerado, casi teatral | ¡Soy una estrella! ¡Si me apago, el incidente lo ve todo el planeta! |

### Chistes adicionales (aleatorios)

1. `extra-01-a/b.mp3` — Abrieron un ticket: «La estrella brilla demasiado». ⏸ **Lo cerraron como «funciona según lo esperado».** _( sarcástico, seco, con media sonrisa )_
2. `extra-02-a/b.mp3` — Me pidieron modo oscuro. ⏸ **Soy una estrella. Mi modo oscuro se llama «de día».** _( cansado, con suspiro )_
3. `extra-03-a/b.mp3` — Los Reyes juran que estaban siguiendo a la estrella. ⏸ **Revisé los logs: estaban siguiendo a un dron.** _( sorprendido, subiendo el tono )_
4. `extra-04-a/b.mp3` — Tengo un SLA de 99,99 por ciento. ⏸ **El 0,01 restante se llama «nublado».** _( orgulloso, pecho inflado )_
5. `extra-05-a/b.mp3` — Me pidieron recalcular la ruta evitando peajes. ⏸ **¿Peajes? ¡Vienen en camello!** _( dramático, exagerado, casi teatral )_
6. `extra-06-a/b.mp3` — Soporte nivel uno me escaló a nivel dos, y nivel dos a nivel tres. ⏸ **Yo ya estoy en el cielo. Más arriba no hay a quién escalar.** _( sarcástico, seco, con media sonrisa )_

---

## Estación 02 · El Ángel Gabriel

- **Anfitrión de la estación:** Integrante 02
- **Rol ficticio del personaje:** Comunicaciones y notificaciones
- **Personalidad:** Dramático, teatral y expresivo
- **Casting de voz:** Voz masculina teatral, de presentador de telenovela. Exagera las vocales.
- **Archivos:** `public/audio/estacion-02/historia-NN.mp3` (una por línea)

**Saludo en pantalla (no se graba):** ¡Saludos, humano! Tienes una notificación celestial sin leer.

### Historia principal

| # | Actuación | Texto |
|---|---|---|
| 1 | alegre, sonriente | ¡Saludos, humanos de Sistemas! Soy Gabriel, área de Comunicaciones y Notificaciones. |
| 2 | orgulloso, pecho inflado | Me encomendaron comunicar el anuncio más importante de la historia. |
| 3 | orgulloso, pecho inflado | Entrega inmediata, cero latencia y confirmación de lectura con luz celestial. ¡Perfecto! |
| 4 | ⏸ pausa 0.4 s · neutral, informativo | Pero me dijeron que faltaba enviar el correo formal... |
| 5 | cansado, con suspiro | Copiar a los involucrados, copiar a los que no están involucrados pero quieren enterarse, adjuntar evidencia y utilizar la plantilla institucional. |
| 6 | cansado, con suspiro `[resigned]` | Envié el correo. |
| 7 | ⏸ pausa 1.0 s · neutral, informativo | Me respondieron: Gabriel, por favor, no olvides copiar al gerente. |
| 8 | ⏸ pausa dramática · **REMATE** · dramático, exagerado, casi teatral `[incredulous]` | ¡Y yo que pensaba que venía de la máxima autoridad! |
| 9 | cansado, con suspiro `[sighs]` | Ahora tengo una reunión para revisar por qué el anuncio no siguió el procedimiento. |

### Chistes adicionales (aleatorios)

1. `extra-01-a/b.mp3` — Tengo alas, trompeta y aura divina. ⏸ **Y aun así me pidieron «responder a todos».** _( dramático, exagerado, casi teatral )_
2. `extra-02-a/b.mp3` — Mandé el anuncio con coro de trompetas. ⏸ **Seguridad lo marcó como correo sospechoso.** _( sorprendido, subiendo el tono )_
3. `extra-03-a/b.mp3` — Tengo tres mil correos sin leer. ⏸ **Todos se llaman «RE: RE: RV: URGENTE».** _( cansado, con suspiro )_
4. `extra-04-a/b.mp3` — Pedí vacaciones en el cielo. ⏸ **Me dijeron que primero deje la documentación actualizada.** _( frustrado, entre dientes )_
5. `extra-05-a/b.mp3` — Me pidieron que el anuncio fuera más ejecutivo. ⏸ **Ahora tiene cuarenta diapositivas.** _( sarcástico, seco, con media sonrisa )_
6. `extra-06-a/b.mp3` — Activé las notificaciones push para los pastores. ⏸ **Ahora reciben coros angelicales a las tres de la mañana.** _( orgulloso, pecho inflado )_

---

## Estación 03 · María

- **Anfitrión de la estación:** Integrante 03
- **Rol ficticio del personaje:** Negocio y requerimientos
- **Personalidad:** Directa, paciente, inteligente y elegantemente sarcástica
- **Casting de voz:** Voz femenina serena y firme. El sarcasmo es elegante, nunca gritado.
- **Archivos:** `public/audio/estacion-03/historia-NN.mp3` (una por línea)

**Saludo en pantalla (no se graba):** Hola. Antes de empezar: ¿leíste los requerimientos?

### Historia principal

| # | Actuación | Texto |
|---|---|---|
| 1 | neutral, informativo `[calm]` | Hola. Soy María, responsable de negocio y requerimientos. |
| 2 | alegre, sonriente | Gabriel me confirmó que el proyecto estaba aprobado. |
| 3 | neutral, informativo | Así que levanté mis requerimientos: una habitación cómoda, privacidad, buena ventilación y un lugar seguro para el bebé. |
| 4 | ⏸ pausa 0.6 s · neutral, informativo | ¿Qué me entregaron? |
| 5 | sarcástico, seco, con media sonrisa | Un pesebre. |
| 6 | ⏸ pausa 0.4 s · sorprendido, subiendo el tono | Con dos animales. |
| 7 | sorprendido, subiendo el tono `[incredulous]` | Pregunté por el aire acondicionado y José me señaló el hueco del techo. |
| 8 | sarcástico, seco, con media sonrisa | Ventilación natural, le dicen. |
| 9 | ⏸ pausa 1.0 s · neutral, informativo | Me dijeron que era la versión mínima viable. |
| 10 | ⏸ pausa dramática · **REMATE** · sarcástico, seco, con media sonrisa | ¡Menos mal que no pedí la versión económica! |
| 11 | alegre, sonriente `[warmly]` | Al final quedó precioso. |
| 12 | sarcástico, seco, con media sonrisa | Pero que conste en acta. |

### Chistes adicionales (aleatorios)

1. `extra-01-a/b.mp3` — El buey y la mula no estaban en el alcance. ⏸ **Llegaron como cambios no planificados.** _( sarcástico, seco, con media sonrisa )_
2. `extra-02-a/b.mp3` — Pedí una cuna. ⏸ **Me dieron un pesebre y me dijeron que era la cuna en versión MVP.** _( cansado, con suspiro )_
3. `extra-03-a/b.mp3` — Aprendí algo en este proyecto: ⏸ **la paciencia no es una virtud. Es un requisito no funcional.** _( orgulloso, pecho inflado )_
4. `extra-04-a/b.mp3` — Me preguntaron la fecha de entrega. Dije nueve meses. ⏸ **Me respondieron: ¿y no se puede en seis si le ponemos más recursos?** _( sorprendido, subiendo el tono )_
5. `extra-05-a/b.mp3` — Los criterios de aceptación estaban clarísimos. ⏸ **Lo que nunca estuvo claro es quién los leyó.** _( sarcástico, seco, con media sonrisa )_
6. `extra-06-a/b.mp3` — Pedí una reunión de quince minutos para alinear expectativas. ⏸ **Duró tres horas y salimos con más expectativas.** _( frustrado, entre dientes )_

---

## Estación 04 · José

- **Anfitrión de la estación:** Integrante 04
- **Rol ficticio del personaje:** Arquitectura de soluciones
- **Personalidad:** Técnico, perfeccionista, creativo y cansado
- **Casting de voz:** Voz masculina grave y cansada, de arquitecto que no duerme desde el sprint pasado.
- **Archivos:** `public/audio/estacion-04/historia-NN.mp3` (una por línea)

**Saludo en pantalla (no se graba):** Buenas. Si vienes a pedir un cambio pequeño, la fila es por allá.

### Historia principal

| # | Actuación | Texto |
|---|---|---|
| 1 | cansado, con suspiro `[tired]` | Buenas. José, Arquitectura de Soluciones. Carpintero de profesión, arquitecto por necesidad. |
| 2 | neutral, informativo | María pidió una habitación. Negocio quería comodidad. Finanzas aprobó cuatro tablas y un poco de paja. |
| 3 | orgulloso, pecho inflado | Diseñé una arquitectura abierta, sostenible, con ventilación natural y reutilización de componentes. |
| 4 | orgulloso, pecho inflado | Hice los planos, el diagrama de componentes y hasta contemplé alta disponibilidad de pastores. |
| 5 | alegre, sonriente | Comité de Arquitectura: aprobado. |
| 6 | ⏸ pausa 0.4 s · neutral, informativo | ¿Y saben qué me dijeron? |
| 7 | frustrado, entre dientes | Que lo querían para ayer. |
| 8 | ⏸ pausa dramática · **REMATE** · dramático, exagerado, casi teatral | ¡Ni siquiera había nacido Jesús y ya teníamos deuda técnica! |
| 9 | sarcástico, seco, con media sonrisa `[whispers]` | La puerta quedó para la fase dos. |
| 10 | sarcástico, seco, con media sonrisa `[whispers]` | Espero que QA no se dé cuenta. |

### Chistes adicionales (aleatorios)

1. `extra-01-a/b.mp3` — Me preguntaron por qué el pesebre no escala. ⏸ **Señores, es un pesebre. Escala hasta dos animales.** _( cansado, con suspiro )_
2. `extra-02-a/b.mp3` — La documentación existe. Está en mi cabeza. ⏸ **Alta disponibilidad no tiene, pero existe.** _( sarcástico, seco, con media sonrisa )_
3. `extra-03-a/b.mp3` — Me pidieron un diagrama sencillito. ⏸ **Les entregué cuarenta y siete cajitas y doscientas flechas. Sencillito, para Arquitectura.** _( orgulloso, pecho inflado )_
4. `extra-04-a/b.mp3` — Cuatro palabras que me quitan el sueño: ⏸ **«Solo es un cambio pequeño».** _( frustrado, entre dientes )_
5. `extra-05-a/b.mp3` — Mi patrón de diseño favorito ⏸ **se llama «funciona, no lo toques».** _( alegre, sonriente )_
6. `extra-06-a/b.mp3` — Construí todo con madera reciclada. ⏸ **En Sistemas le decimos reutilización de componentes.** _( orgulloso, pecho inflado )_

---

## Estación 05 · Los Pastores

- **Anfitrión de la estación:** Integrante 05
- **Rol ficticio del personaje:** Automatización e inteligencia artificial
- **Personalidad:** Entusiasta, innovador, optimista y progresivamente frustrado
- **Casting de voz:** Voz entusiasta y rápida, como vendedor de tutoriales. Se quiebra cuando algo falla.
- **Archivos:** `public/audio/estacion-05/historia-NN.mp3` (una por línea)

**Saludo en pantalla (no se graba):** ¡Hola, hola! ¿Quieres ver mi automatización? ¡Casi siempre funciona!

### Historia principal

| # | Actuación | Texto |
|---|---|---|
| 1 | alegre, sonriente `[excited]` | ¡Hola, hola! Somos los Pastores, área de Automatización e Inteligencia Artificial. |
| 2 | alegre, sonriente `[excited]` | Automaticé el conteo de ovejas para tener más tiempo libre. |
| 3 | orgulloso, pecho inflado | Instalé sensores, cámaras, un bot y una inteligencia artificial de visión. ¡Precioso! |
| 4 | orgulloso, pecho inflado | Tenemos doce ovejas. |
| 5 | sorprendido, subiendo el tono | La inteligencia artificial detectó ciento cuarenta y siete. |
| 6 | ⏸ pausa 0.4 s · sarcástico, seco, con media sonrisa | Resulta que también estaba contando las nubes. |
| 7 | frustrado, entre dientes | Le pedí que corrigiera el error y me respondió: tienes toda la razón. |
| 8 | ⏸ pausa 0.6 s · dramático, exagerado, casi teatral | ¡Pero volvió a contar ciento cuarenta y siete! |
| 9 | cansado, con suspiro `[sighs]` | Ahora trabajo ocho horas manteniendo la automatización que me iba a ahorrar cinco minutos. |
| 10 | ⏸ pausa dramática · **REMATE** · sarcástico, seco, con media sonrisa `[forced cheerfulness]` | ¡Transformación digital, señores! |

### Chistes adicionales (aleatorios)

1. `extra-01-a/b.mp3` — Le pedí a la IA que encontrara la oveja perdida. ⏸ **Me generó una oveja nueva. Muy bonita, pero no es la mía.** _( sorprendido, subiendo el tono )_
2. `extra-02-a/b.mp3` — Tenemos un bot que avisa cuando se escapa una oveja y otro que avisa cuando falla el primero. ⏸ **Y yo, que aviso cuando fallan los dos.** _( cansado, con suspiro )_
3. `extra-03-a/b.mp3` — Escribí un script de cinco líneas. ⏸ **Ahora tiene tres mil líneas, cuatro dependencias y una oveja de soporte.** _( frustrado, entre dientes )_
4. `extra-04-a/b.mp3` — Mi IA por fin aprendió a contar ovejas. ⏸ **Ahora no puede dormir.** _( sarcástico, seco, con media sonrisa )_
5. `extra-05-a/b.mp3` — El proceso automático corre todas las noches a las dos de la mañana. ⏸ **Las ovejas nunca fueron consultadas.** _( alegre, sonriente )_
6. `extra-06-a/b.mp3` — Automatizamos tanto que ya nadie sabe qué hace cada cosa. ⏸ **Ni siquiera las ovejas.** _( dramático, exagerado, casi teatral )_

---

## Estación 06 · Melchor

- **Anfitrión de la estación:** Integrante 06
- **Rol ficticio del personaje:** Presupuesto y recursos
- **Personalidad:** Elegante, negociador, ejecutivo y cómico
- **Casting de voz:** Voz masculina grave, elegante, de gerente financiero con traje caro.
- **Archivos:** `public/audio/estacion-06/historia-NN.mp3` (una por línea)

**Saludo en pantalla (no se graba):** Bienvenido, distinguido visitante. La entrada es gratuita. Por ahora.

### Historia principal

| # | Actuación | Texto |
|---|---|---|
| 1 | orgulloso, pecho inflado `[elegantly]` | Buenas, distinguido visitante. Melchor, Rey Mago, responsable de Presupuesto y Recursos. |
| 2 | orgulloso, pecho inflado | El plan original era majestuoso: oro, incienso y mirra. Regalos de nivel ejecutivo. |
| 3 | ⏸ pausa 0.4 s · sorprendido, subiendo el tono | Pero Finanzas nos recortó el presupuesto. |
| 4 | cansado, con suspiro | Solicitaron tres cotizaciones, un análisis de retorno de inversión y una justificación de por qué el oro no podía reemplazarse por algo más económico. |
| 5 | sarcástico, seco, con media sonrisa | Por poco llevamos una tarjeta de felicitación hecha en Canva. |
| 6 | sarcástico, seco, con media sonrisa | Con la plantilla gratuita. |
| 7 | alegre, sonriente `[relieved]` | Finalmente aprobaron los regalos. |
| 8 | neutral, informativo | Pero Gaspar necesitaba un camello nuevo. |
| 9 | ⏸ pausa 1.0 s · orgulloso, pecho inflado | Le dije que reiniciara el que tenía. |
| 10 | ⏸ pausa dramática · **REMATE** · dramático, exagerado, casi teatral | ¡Si eso funciona en Sistemas, también debería funcionar con los camellos! |

### Chistes adicionales (aleatorios)

1. `extra-01-a/b.mp3` — Pedí presupuesto para un camello nuevo. ⏸ **Me aprobaron uno de segunda mano con trescientos mil kilómetros.** _( cansado, con suspiro )_
2. `extra-02-a/b.mp3` — La mirra no tenía proveedor homologado. ⏸ **Así que llevamos mirra genérica.** _( sarcástico, seco, con media sonrisa )_
3. `extra-03-a/b.mp3` — Finanzas preguntó si el oro se podía pagar en doce cuotas. ⏸ **Les recordé que somos Reyes, no tarjeta de crédito.** _( orgulloso, pecho inflado )_
4. `extra-04-a/b.mp3` — Mi estrategia de negociación es sencilla: ⏸ **pido diez camellos para que me aprueben tres.** _( alegre, sonriente )_
5. `extra-05-a/b.mp3` — Me pidieron el retorno de inversión del incienso. ⏸ **Les dije: huele a éxito.** _( orgulloso, pecho inflado )_
6. `extra-06-a/b.mp3` — Para el próximo año pedí una partida para regalo sorpresa. ⏸ **Me la rechazaron por falta de detalle.** _( frustrado, entre dientes )_

---

## Estación 07 · Gaspar

- **Anfitrión de la estación:** Integrante 07
- **Rol ficticio del personaje:** Integraciones e infraestructura
- **Personalidad:** Confundido, técnico, ingenioso y ligeramente desesperado
- **Casting de voz:** Voz masculina insegura, habla rápido y técnico, como quien perdió la conexión.
- **Archivos:** `public/audio/estacion-07/historia-NN.mp3` (una por línea)

**Saludo en pantalla (no se graba):** Hola... ¿me escuchas? ¿Esto es producción o el ambiente de pruebas?

### Historia principal

| # | Actuación | Texto |
|---|---|---|
| 1 | sorprendido, subiendo el tono `[confused]` | Hola... ¿me escuchan? ¿Esto es producción o pruebas? |
| 2 | neutral, informativo | Soy Gaspar, Integraciones e Infraestructura. |
| 3 | cansado, con suspiro | Melchor no me aprobó un camello nuevo. Así que intenté integrar el que tenía con la Estrella de Belén. |
| 4 | alegre, sonriente | Me dijeron que era conectar y listo. Cero configuración. |
| 5 | ⏸ pausa 0.6 s · neutral, informativo | Resulta que la estrella funciona en la nube... |
| 6 | sorprendido, subiendo el tono | Y mi camello es infraestructura local. |
| 7 | sarcástico, seco, con media sonrisa | Servidor propio. Con joroba. |
| 8 | frustrado, entre dientes | Intenté conectarlo por Bluetooth y se emparejó con la mula. |
| 9 | cansado, con suspiro | Abrí un ticket. |
| 10 | frustrado, entre dientes | Arquitectura dice que es problema de integración. Integraciones dice que es infraestructura. |
| 11 | ⏸ pausa dramática · **REMATE** · sarcástico, seco, con media sonrisa | Y el camello dice que él solo fue contratado para caminar. |
| 12 | ⏸ pausa 0.4 s · cansado, con suspiro `[resigned]` | Al final llegamos preguntando el camino. |
| 13 | sarcástico, seco, con media sonrisa | Tecnología de última generación. |

### Chistes adicionales (aleatorios)

1. `extra-01-a/b.mp3` — El camello habla protocolo arena. La estrella habla protocolo luz. ⏸ **Todavía no existe una API entre los dos.** _( frustrado, entre dientes )_
2. `extra-02-a/b.mp3` — Instalé un balanceador de carga. ⏸ **El camello igual se niega a cargar más de dos regalos.** _( frustrado, entre dientes )_
3. `extra-03-a/b.mp3` — Me dijeron que el problema era de DNS. ⏸ **Siempre es DNS. Hasta en Belén es DNS.** _( cansado, con suspiro )_
4. `extra-04-a/b.mp3` — Tenemos alta disponibilidad: dos camellos. ⏸ **Uno activo y otro que siempre está descansando.** _( sarcástico, seco, con media sonrisa )_
5. `extra-05-a/b.mp3` — Migré el mapa a la nube. ⏸ **Ahora, para saber dónde estoy, necesito internet. En el desierto.** _( dramático, exagerado, casi teatral )_
6. `extra-06-a/b.mp3` — Me pidieron el diagrama de red. ⏸ **Es un camello, una estrella y mucha fe.** _( alegre, sonriente )_

---

## Estación 08 · Baltasar

- **Anfitrión de la estación:** Integrante 08
- **Rol ficticio del personaje:** QA y control de calidad
- **Personalidad:** Meticuloso, serio, obsesionado con las evidencias y las pruebas
- **Casting de voz:** Voz masculina seria y meticulosa, de auditor. Explota en el remate.
- **Archivos:** `public/audio/estacion-08/historia-NN.mp3` (una por línea)

**Saludo en pantalla (no se graba):** Alto ahí. Antes de saludarte necesito evidencia de que existes.

### Historia principal

| # | Actuación | Texto |
|---|---|---|
| 1 | neutral, informativo `[serious]` | Buenas. Baltasar, Rey Mago y responsable de QA. |
| 2 | neutral, informativo `[serious]` | Antes de saludarte, necesito evidencia de que existes. |
| 3 | orgulloso, pecho inflado | Llegué al pesebre para certificar el nacimiento. |
| 4 | orgulloso, pecho inflado | Pruebas unitarias, pruebas de integración, pruebas de humo... |
| 5 | sarcástico, seco, con media sonrisa | Bueno, de incienso. |
| 6 | ⏸ pausa 0.4 s · sorprendido, subiendo el tono | Encontré un defecto: el pesebre no tenía puerta. |
| 7 | neutral, informativo | José me dijo que era arquitectura abierta. |
| 8 | neutral, informativo | María dijo que nunca aprobó eso. |
| 9 | frustrado, entre dientes | Y los Pastores me entregaron evidencia de ciento cuarenta y siete ovejas cuando solamente había doce. |
| 10 | frustrado, entre dientes | Me pidieron que adjuntara más evidencia. |
| 11 | ⏸ pausa dramática · **REMATE** · dramático, exagerado, casi teatral | ¡Tengo cuarenta capturas de pantalla, tres videos y el testimonio de un pastor bajo juramento! |
| 12 | dramático, exagerado, casi teatral `[exasperated]` | ¡Y todavía me preguntan por qué QA no termina de certificar! |
| 13 | cansado, con suspiro `[resigned]` | Finalmente aprobaron la excepción de la puerta. |
| 14 | sarcástico, seco, con media sonrisa | Pendiente para la fase dos. |

### Chistes adicionales (aleatorios)

1. `extra-01-a/b.mp3` — Encontré un error en la estrella: ⏸ **brilla en producción, pero no en el ambiente de pruebas.** _( sorprendido, subiendo el tono )_
2. `extra-02-a/b.mp3` — Mi frase favorita es «en mi máquina funciona». ⏸ **Me da material para tres informes.** _( sarcástico, seco, con media sonrisa )_
3. `extra-03-a/b.mp3` — Hice una prueba de carga con quinientos pastores al mismo tiempo. ⏸ **Colapsó el buey.** _( dramático, exagerado, casi teatral )_
4. `extra-04-a/b.mp3` — No apruebo nada sin evidencia. Ni este chiste. ⏸ **Si te reíste, mándame la captura.** _( neutral, informativo )_
5. `extra-05-a/b.mp3` — Mi caso de prueba favorito: ¿qué pasa si llega un cuarto Rey Mago? ⏸ **Resultado: nadie lo había considerado.** _( orgulloso, pecho inflado )_
6. `extra-06-a/b.mp3` — Reporté treinta y siete defectos. ⏸ **Me pidieron bajarles la severidad para que el tablero se vea más bonito.** _( frustrado, entre dientes )_

---

## Estación 09 · El Niño Jesús

- **Anfitrión de la estación:** Integrante 09
- **Rol ficticio del personaje:** Usuario final
- **Personalidad:** Inocente, adorable, curioso, espontáneo y tierno
- **Casting de voz:** Voz infantil dulce, natural y expresiva. Evitar una voz artificial o chillona.
- **Archivos:** `public/audio/estacion-09/historia-NN.mp3` (una por línea)

**Saludo en pantalla (no se graba):** ¡Hola! ¿Todo este proyecto era por mí?

### Historia principal

| # | Actuación | Texto |
|---|---|---|
| 1 | alegre, sonriente `[cheerfully]` | ¡Hola! Soy Jesús. El usuario final de este proyecto. |
| 2 | sorprendido, subiendo el tono `[curious]` | Me han contado que estuvieron nueve meses planificando mi llegada. |
| 3 | sorprendido, subiendo el tono `[curious]` | Que tres Reyes Magos se perdieron, que una inteligencia artificial confundió ovejas con nubes y que José todavía tiene pendiente instalar una puerta. |
| 4 | ⏸ pausa 0.6 s · sorprendido, subiendo el tono | ¿Todo eso para recibirme? |
| 5 | alegre, sonriente `[sweetly]` | ¡Pero si yo solamente necesitaba una cunita y mucho amor! |
| 6 | ⏸ pausa 0.4 s · neutral, informativo | Por cierto... ¿a quién le reporto que mi cuna no tiene modo silencioso? |
| 7 | ⏸ pausa dramática · **REMATE** · alegre, sonriente `[playfully]` | ¡Cada vez que lloro se activa una alerta y vienen todos corriendo! |
| 8 | alegre, sonriente `[laughs softly]` | Gracias por preparar todo con tanto cariño. |
| 9 | orgulloso, pecho inflado `[warmly]` | Al final, lo más importante no fue la tecnología, sino que todos trabajaron juntos para hacer posible este momento. |
| 10 | alegre, sonriente `[warmly]` | ¡Ahora sí! Creo que podemos dar este proyecto por aprobado. |

### Chistes adicionales (aleatorios)

1. `extra-01-a/b.mp3` — Llevo cinco minutos en producción ⏸ **y ya quieren que califique mi experiencia.** _( sorprendido, subiendo el tono )_
2. `extra-02-a/b.mp3` — Me preguntaron si aceptaba los términos y condiciones. ⏸ **¡Acabo de nacer!** _( dramático, exagerado, casi teatral )_
3. `extra-03-a/b.mp3` — Mi primera palabra iba a ser mamá, ⏸ **pero aquí todos dicen que primero debo levantar un ticket.** _( sarcástico, seco, con media sonrisa )_
4. `extra-04-a/b.mp3` — Me instalaron un sistema de monitoreo. ⏸ **Se llama María y funciona las veinticuatro horas.** _( alegre, sonriente )_
5. `extra-05-a/b.mp3` — Dicen que soy el usuario final, ⏸ **pero nadie me invitó a validar los requerimientos.** _( sorprendido, subiendo el tono )_
6. `extra-06-a/b.mp3` — Mi sistema de autenticación es sencillo: ⏸ **si lloro, aparece mi mamá.** _( alegre, sonriente )_

---

## 🤫 PERSONAJE SECRETO · El Burrito de Belén

> No es una estación, no tiene QR y no se menciona en ninguna otra pantalla. Aparece solo al completar las nueve estaciones, después del pipeline, interrumpiendo la celebración con un rebuzno.

- **Rol ficticio:** Infraestructura tradicional
- **Casting de voz:** masculina, relajada, sarcástica y con excelente timing cómico. Rompe la cuarta pared.
- **Archivos:** `public/audio/secreto/monologo-NN.mp3` y `public/audio/secreto/foto-NN.mp3`

### Monólogo (interrumpe la celebración; la última línea abre la fotografía)

| # | Actuación | Texto |
|---|---|---|
| 1 | dramático, exagerado, casi teatral `[interrupting]` | ¡Un momentito! ¡Un momentito! |
| 2 | sarcástico, seco, con media sonrisa | ¿Ya terminaron de felicitarse todos? |
| 3 | neutral, informativo | Nueve meses de planificación, inteligencia artificial, automatización, arquitectura, pruebas de calidad... |
| 4 | sarcástico, seco, con media sonrisa | Tres Reyes Magos perdidos, un camello que no se conecta y ciento treinta y cinco ovejas que ni siquiera existen. |
| 5 | ⏸ pausa 0.4 s · neutral, informativo | ¿Y saben quién llevó a María hasta Belén? |
| 6 | ⏸ pausa dramática · **REMATE** · dramático, exagerado, casi teatral `[proudly]` | ¡YO! |
| 7 | orgulloso, pecho inflado | Sin internet, sin inteligencia artificial, sin licencia y sin presupuesto. |
| 8 | orgulloso, pecho inflado | Cuatro patas y sentido común. |
| 9 | ⏸ pausa 0.4 s · sarcástico, seco, con media sonrisa | El camello necesitaba una integración. |
| 10 | orgulloso, pecho inflado | Yo funciono sin dependencias. |
| 11 | frustrado, entre dientes `[indignant]` | Y después de todo ese trabajo, ¿saben cuál fue mi bono navideño? |
| 12 | ⏸ pausa dramática · **REMATE** · dramático, exagerado, casi teatral | ¡Un poquito de paja! |
| 13 | cansado, con suspiro `[sighs]` | Eso sí, me dijeron que era un recurso crítico. |
| 14 | sarcástico, seco, con media sonrisa | Cuando pedí vacaciones, dejaron de decirlo. |
| 15 | ⏸ pausa 0.8 s · alegre, sonriente `[warmly]` | Pero bueno, compañeros... fuera de bromas. |
| 16 | alegre, sonriente `[warmly]` | No importa cuánta tecnología tengamos. |
| 17 | orgulloso, pecho inflado `[warmly]` | Lo que realmente hace posible los grandes proyectos son las personas, el esfuerzo y el corazón que ponemos en cada uno de ellos. |
| 18 | alegre, sonriente `[smiling]` | Y hablando de personas... |
| 19 | alegre, sonriente `[warmly]` | Les presento a los ArquiBots de carne y hueso. |

### Narración durante la fotografía grupal

| # | Actuación | Texto |
|---|---|---|
| 1 | orgulloso, pecho inflado `[warmly]` | Somos Arquitectura y Automatización: una pieza de un equipo mucho más grande. |
| 2 | alegre, sonriente `[warmly]` | Gracias a todos los que, entre reuniones, tickets y mucho café, hacen que todo funcione cada día. |
| 3 | orgulloso, pecho inflado `[warmly]` | De parte de todos Los ArquiBots de Belén, les deseamos una muy feliz Navidad y un 2027 lleno de bendiciones. |
| 4 | ⏸ pausa 0.6 s · sarcástico, seco, con media sonrisa `[playfully]` | ¡Y que el próximo año sí me aprueben las vacaciones! |

Al terminar: rebuzno y risa suave (efecto sintetizado, no se graba).

---

## Cierre en pantalla

¡Feliz Navidad! · fotografía grupal (`public/images/equipo-navidad-2026.jpg`) · Los ArquiBots de Belén · Arquitectura y Automatización · Diseñamos la esperanza, automatizamos la magia. · Navidad 2026 · MISSION ACCOMPLISHED
