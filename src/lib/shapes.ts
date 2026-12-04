import type { Expression } from '../config/types.ts'

const SMILE: Record<Expression, number> = {
  neutral: 2,
  happy: 10,
  surprised: 0,
  frustrated: -8,
  sarcastic: 3,
  tired: -3,
  proud: 7,
  dramatic: -5,
}

/** Boca digital: se deforma según la expresión y la apertura (0..1). */
export function mouthPath(expr: Expression, open: number) {
  const w = expr === 'surprised' ? 26 : 46
  const o = expr === 'surprised' ? Math.max(open, 0.45) : open
  const s = SMILE[expr] * 1.4
  const yl = expr === 'sarcastic' ? 3 : expr === 'proud' ? -1 : 0
  const yr = expr === 'sarcastic' ? -7 : expr === 'proud' ? -4 : 0
  const top = s - o * 6
  const bot = s + 4 + o * 34
  return `M ${-w / 2} ${yl} Q 0 ${top.toFixed(1)} ${w / 2} ${yr} Q 0 ${bot.toFixed(1)} ${-w / 2} ${yl} Z`
}

export function starPath(cx: number, cy: number, R: number, r: number, n = 5) {
  let d = ''
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 === 0 ? R : r
    const a = (Math.PI / n) * i - Math.PI / 2
    d += `${i === 0 ? 'M' : 'L'}${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)} `
  }
  return d + 'Z'
}
