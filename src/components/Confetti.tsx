import { useEffect, useRef } from 'react'

const COLORS = ['#F2C14E', '#FFE9A8', '#c8102e', '#E85D5D', '#1d7a4b', '#3FD0A0', '#ffffff']

/** Ráfaga de confeti y estrellas en canvas. Cambia `fire` para disparar otra ráfaga. */
export function Confetti({ fire, amount = 140, loop = false }: { fire: number; amount?: number; loop?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!fire) return
    const cv = ref.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    const w = cv.clientWidth
    const h = cv.clientHeight
    cv.width = w * dpr
    cv.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; va: number; c: string; star: boolean }
    const spawn = (n: number, fromTop = false): P[] =>
      Array.from({ length: n }, () => ({
        x: fromTop ? Math.random() * w : w / 2 + (Math.random() - 0.5) * 60,
        y: fromTop ? -20 : h * 0.45,
        vx: fromTop ? (Math.random() - 0.5) * 60 : (Math.random() - 0.5) * 520,
        vy: fromTop ? 60 + Math.random() * 90 : -260 - Math.random() * 420,
        r: 4 + Math.random() * 5,
        a: Math.random() * 6,
        va: (Math.random() - 0.5) * 10,
        c: COLORS[(Math.random() * COLORS.length) | 0],
        star: Math.random() < 0.25,
      }))
    let parts = spawn(amount)
    let raf = 0
    let last = performance.now()
    const start = last
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.clearRect(0, 0, w, h)
      if (loop && now - start < 5000 && Math.random() < 0.18) parts.push(...spawn(1, true))
      for (const p of parts) {
        p.vy += 520 * dt
        p.vx *= 0.99
        if (p.vy > 140) p.vy = 140 + (p.vy - 140) * 0.9
        p.x += p.vx * dt + Math.sin(p.a) * 0.6
        p.y += p.vy * dt
        p.a += p.va * dt
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.a)
        ctx.fillStyle = p.c
        if (p.star) {
          ctx.beginPath()
          for (let i = 0; i < 10; i++) {
            const rr = i % 2 ? p.r * 0.45 : p.r * 1.1
            const an = (Math.PI / 5) * i
            ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr)
          }
          ctx.closePath()
          ctx.fill()
        } else {
          ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2 + Math.abs(Math.sin(p.a)) * p.r * 0.6)
        }
        ctx.restore()
      }
      parts = parts.filter((p) => p.y < h + 30)
      if (parts.length) raf = requestAnimationFrame(tick)
      else ctx.clearRect(0, 0, w, h)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [fire, amount, loop])

  return <canvas ref={ref} className="confetti" aria-hidden="true" />
}
