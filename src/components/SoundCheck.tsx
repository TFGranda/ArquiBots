import { useState } from 'react'
import { getCtx, isMuted, playSfx, unlockAudio } from '../lib/audio.ts'
import { loadVoices, pickVoice, speaker, speechAvailable } from '../lib/voice.ts'

/** Botón de diagnóstico: reproduce un efecto y una frase y explica qué está fallando. */
export function SoundCheck({ compact = false }: { compact?: boolean }) {
  const [msg, setMsg] = useState<string>('')
  const [busy, setBusy] = useState(false)

  const run = async () => {
    if (busy) return
    setBusy(true)
    speaker.primeSpeech()
    await unlockAudio()
    speaker.resetFailures()
    const notes: string[] = []
    if (isMuted()) notes.push('Está activado «solo subtítulos»: toca el ícono del parlante para activar el sonido.')
    const ctx = getCtx()
    if (ctx?.state === 'running') {
      playSfx('chime')
      notes.push('Efectos de sonido: activos.')
    } else notes.push('Efectos de sonido: el navegador no permitió el audio.')
    if (!speechAvailable()) {
      notes.push('Este navegador no tiene voz sintetizada. Se verán solo subtítulos; para voz real agreguen los MP3.')
    } else {
      const es = await loadVoices()
      if (!es.length) notes.push('No hay voces en español instaladas en este dispositivo. Instálalas en Ajustes → Texto a voz, o usen MP3 grabados.')
      else {
        const v = pickVoice({ pitch: 1, rate: 1, prefer: 'any' }, 'prueba')
        notes.push(`Voces en español: ${es.length}. Probando con «${v?.name ?? es[0].name}»…`)
        setMsg(notes.join(' '))
        const wasSilent = speaker.silent
        speaker.silent = false
        await speaker.say('Probando, probando. Navidad en producción.', { pitch: 1, rate: 1, prefer: 'any' }, 'prueba')
        speaker.silent = wasSilent
        notes.pop()
        notes.push(
          speaker.status === 'ok'
            ? `Voz: funciona (${es.length} voces en español).`
            : 'La voz no arrancó: este navegador o visor la bloquea. Ábrelo directamente en Chrome, Edge o Safari, o usen MP3 grabados.',
        )
      }
    }
    setMsg(notes.join(' '))
    setBusy(false)
  }

  return (
    <div className={`soundcheck ${compact ? 'compact' : ''}`}>
      <button type="button" className="link-btn" onClick={run} disabled={busy}>
        {busy ? 'Probando sonido…' : compact ? '¿No escuchas nada? Probar sonido' : 'Probar sonido'}
      </button>
      {msg && <p className="soundcheck-msg">{msg}</p>}
    </div>
  )
}
