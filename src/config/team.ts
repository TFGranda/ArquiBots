import type { Beat } from './types.ts'

/**
 * Datos generales del equipo y del cierre de la experiencia.
 */
export const team = {
  name: 'Los ArquiBots de Belén',
  department: 'Arquitectura y Automatización',
  slogan: 'Diseñamos la esperanza, automatizamos la magia.',
  experience: 'La Ruta de Belén',
  subtitle: 'Navidad en producción',
  year: 2026,
  qrPhrase: 'Escanéame. Tenemos un incidente en Belén',

  /**
   * Fotografía grupal (ruta dentro de /public).
   * Para usar la foto real basta con REEMPLAZAR el archivo
   * public/images/equipo-navidad-2026.jpg por la foto del equipo (mismo nombre).
   * No hace falta tocar el código: la imagen conserva su proporción original.
   */
  groupPhoto: 'images/equipo-navidad-2026.jpg',
  groupPhotoAlt: 'Fotografía del equipo de Arquitectura y Automatización, Navidad 2026',

  /** Textos de la pantalla final. */
  finalTitle: '¡Feliz Navidad!',
  finalYear: 'Navidad 2026',
  finalBadge: 'MISSION ACCOMPLISHED',

  pipeline: [
    { label: 'Navegación estelar', status: 'SUCCESS' },
    { label: 'Comunicaciones', status: 'SUCCESS' },
    { label: 'Requerimientos', status: 'SUCCESS' },
    { label: 'Arquitectura', status: 'SUCCESS' },
    { label: 'Automatización e IA', status: 'SUCCESS' },
    { label: 'Presupuesto y recursos', status: 'SUCCESS' },
    { label: 'Integraciones e infraestructura', status: 'SUCCESS' },
    { label: 'QA y control de calidad', status: 'SUCCESS' },
    { label: 'Validación del usuario final', status: 'SUCCESS' },
  ],
}

/**
 * Personaje secreto. Solo aparece al completar las nueve estaciones.
 * No es una estación, no tiene QR y no se menciona en ninguna otra pantalla.
 */
export const burrito = {
  name: 'El Burrito de Belén',
  role: 'Infraestructura tradicional',
  voice: { pitch: 0.82, rate: 0.95, prefer: 'male' as const, robot: 0.3 },
  /** Monólogo: interrumpe la celebración. La última línea da paso a la fotografía. */
  monologo: [
    { text: '¡Un momentito! ¡Un momentito!', expression: 'dramatic', gesture: 'wave', tag: '[interrupting]' },
    { text: '¿Ya terminaron de felicitarse todos?', expression: 'sarcastic', gesture: 'idle' },
    { text: 'Nueve meses de planificación, inteligencia artificial, automatización, arquitectura, pruebas de calidad...', expression: 'neutral', gesture: 'explain' },
    { text: 'Tres Reyes Magos perdidos, un camello que no se conecta y ciento treinta y cinco ovejas que ni siquiera existen.', expression: 'sarcastic', gesture: 'explain' },
    { text: '¿Y saben quién llevó a María hasta Belén?', expression: 'neutral', gesture: 'idle', pauseBefore: 400 },
    { text: '¡YO!', expression: 'dramatic', gesture: 'present', punch: true, tag: '[proudly]' },
    { text: 'Sin internet, sin inteligencia artificial, sin licencia y sin presupuesto.', expression: 'proud', gesture: 'explain' },
    { text: 'Cuatro patas y sentido común.', expression: 'proud', gesture: 'present' },
    { text: 'El camello necesitaba una integración.', expression: 'sarcastic', gesture: 'explain', pauseBefore: 400 },
    { text: 'Yo funciono sin dependencias.', expression: 'proud', gesture: 'present' },
    { text: 'Y después de todo ese trabajo, ¿saben cuál fue mi bono navideño?', expression: 'frustrated', gesture: 'explain', tag: '[indignant]' },
    { text: '¡Un poquito de paja!', expression: 'dramatic', gesture: 'shrug', punch: true },
    { text: 'Eso sí, me dijeron que era un recurso crítico.', expression: 'tired', gesture: 'idle', tag: '[sighs]' },
    { text: 'Cuando pedí vacaciones, dejaron de decirlo.', expression: 'sarcastic', gesture: 'shrug', sfx: 'rimshot' },
    { text: 'Pero bueno, compañeros... fuera de bromas.', expression: 'happy', gesture: 'idle', pauseBefore: 800, tag: '[warmly]' },
    { text: 'No importa cuánta tecnología tengamos.', expression: 'happy', gesture: 'explain', tag: '[warmly]' },
    { text: 'Lo que realmente hace posible los grandes proyectos son las personas, el esfuerzo y el corazón que ponemos en cada uno de ellos.', expression: 'proud', gesture: 'present', tag: '[warmly]' },
    { text: 'Y hablando de personas...', expression: 'happy', gesture: 'idle', tag: '[smiling]' },
    { text: 'Les presento a los ArquiBots de carne y hueso.', expression: 'happy', gesture: 'point', tag: '[warmly]' },
  ] satisfies Beat[] as Beat[],
  /** Narración mientras aparece la fotografía. */
  foto: [
    { text: 'Somos Arquitectura y Automatización: una pieza de un equipo mucho más grande.', expression: 'proud', gesture: 'present', tag: '[warmly]' },
    { text: 'Gracias a todos los que, entre reuniones, tickets y mucho café, hacen que todo funcione cada día.', expression: 'happy', gesture: 'idle', tag: '[warmly]' },
    { text: 'De parte de todos Los ArquiBots de Belén, les deseamos una muy feliz Navidad y un 2027 lleno de bendiciones.', expression: 'proud', gesture: 'present', tag: '[warmly]' },
    { text: '¡Y que el próximo año sí me aprueben las vacaciones!', expression: 'sarcastic', gesture: 'shrug', pauseBefore: 600, tag: '[playfully]' },
  ] satisfies Beat[] as Beat[],
}
