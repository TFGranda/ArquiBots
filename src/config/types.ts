// Tipos de la configuración. Si solo quieres cambiar textos, nombres o audios,
// edita src/config/stations.ts y src/config/team.ts; este archivo no hace falta tocarlo.

export type Expression =
  | 'neutral'
  | 'happy'
  | 'surprised'
  | 'frustrated'
  | 'sarcastic'
  | 'tired'
  | 'proud'
  | 'dramatic'

export type Gesture =
  | 'idle'
  | 'wave'
  | 'explain'
  | 'point'
  | 'shrug'
  | 'facepalm'
  | 'celebrate'
  | 'present'

/** Efectos de sonido sintetizados con Web Audio API (no requieren archivos). */
export type Sfx =
  | 'boing'
  | 'trombone'
  | 'rimshot'
  | 'chime'
  | 'error'
  | 'whoosh'
  | 'pop'
  | 'drumroll'
  | 'camera'
  | 'stamp'
  | 'coins'
  | 'baa'
  | 'fanfare'
  | 'notify'
  | 'powerdown'
  | 'sparkle'
  | 'rebuzno'

/** Efectos visuales alrededor del robot. */
export type Fx =
  | 'gps'
  | 'reboot'
  | 'mail'
  | 'request'
  | 'blueprint'
  | 'sheep'
  | 'budget'
  | 'cloud'
  | 'bug'
  | 'camera'
  | 'checklist'
  | 'timeline'
  | 'stars'
  | 'calendar'
  | 'confetti'
  | 'glitch'

export type Accessory =
  | 'estrella'
  | 'gabriel'
  | 'maria'
  | 'jose'
  | 'pastores'
  | 'melchor'
  | 'gaspar'
  | 'baltasar'
  | 'guardian'
  | 'jesus'

/** Una línea de la historia: texto + actuación. */
export interface Beat {
  text: string
  expression: Expression
  gesture?: Gesture
  fx?: Fx
  sfx?: Sfx
  /** Pausa dramática (ms) antes de decir esta línea. */
  pauseBefore?: number
  /** Marca el remate: pausa con redoble y efecto de risa. */
  punch?: boolean
  /**
   * Etiqueta de actuación para ElevenLabs v3 (no se pronuncia), p. ej. '[whispers]' o '[laughs]'.
   * Si falta, se deduce de la expresión.
   */
  tag?: string
}

/** Chiste adicional: preparación opcional + remate. */
export interface Joke {
  setup?: string
  punch: string
  expression: Expression
  gesture?: Gesture
  fx?: Fx
  sfx?: Sfx
  /** Audio pregrabado opcional, p. ej. 'audio/estacion-01/extra-1.mp3' (dentro de /public). */
  audio?: string
}

export interface VoiceProfile {
  /** Tono para Web Speech API (0.1 – 2). */
  pitch: number
  /** Velocidad para Web Speech API (0.5 – 1.6 recomendado). */
  rate: number
  /** Preferencia al elegir entre las voces en español del dispositivo. */
  prefer: 'female' | 'male' | 'any'
  /**
   * Intensidad del filtro «robot» aplicado a los audios MP3 (0 = voz natural, 1 = muy metálica).
   * No afecta a la voz del teléfono: el navegador no permite procesarla.
   */
  robot?: number
}

export interface Station {
  /** '01' … '09'. Es el valor de ?estacion= en la URL. */
  id: string
  /** Nombre del integrante del equipo (provisional hasta tener los definitivos). */
  member: string
  /** Nombre robótico que aparece en la placa. */
  botName: string
  /** Personaje de Belén. */
  character: string
  /** Nombre de la estación. */
  title: string
  role: string
  personality: string
  accessory: Accessory
  /** Color de acento del personaje (antena, pecho, brillos). */
  accent: string
  /** Imagen opcional que reemplaza al robot SVG (ruta dentro de /public). */
  image?: string
  voice: VoiceProfile
  /** Audio pregrabado opcional de la historia principal (ruta dentro de /public). */
  audio?: {
    main?: string
    /** Segundo de inicio de cada línea del guion. Si falta, se reparte por longitud de texto. */
    cues?: number[]
  }
  motion: {
    idle: 'flotar' | 'rebote' | 'balanceo'
    entrance: 'caida' | 'teletransporte' | 'deslizar'
  }
  greeting: string
  revisitGreeting: string
  /** Texto del botón que inicia la historia. */
  cta: string
  script: Beat[]
  extras: Joke[]
  unlock: {
    /** Nombre corto en «Mi Belén». */
    label: string
    caption: string
  }
}
