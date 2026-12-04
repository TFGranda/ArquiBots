import { useEffect, useRef } from 'react'

/** Cielo nocturno de Belén: estrellas titilantes, polvo dorado y estrellas fugaces (canvas). */
export function Sky() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let raf = 0
    type Star = { x: number; y: number; r: number; p: number; s: number }
    type Dust = { x: number; y: number; r: number; v: number; d: number }
    let stars: Star[] = []
    let dust: Dust[] = []
    let shoot: { x: number; y: number; vx: number; vy: number; life: number } | null = null

    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1)
      w = cv.clientWidth
      h = cv.clientHeight
      cv.width = w * dpr
      cv.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round((w * h) / 2600)
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.8,
        r: Math.random() * 1.3 + 0.2,
        p: Math.random() * Math.PI * 2,
        s: 0.6 + Math.random() * 2,
      }))
      dust = Array.from({ length: 26 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2 + 0.6,
        v: 6 + Math.random() * 14,
        d: Math.random() * Math.PI * 2,
      }))
    }
    resize()
    window.addEventListener('resize', resize)

    let last = performance.now()
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) {
        const a = reduce ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(t * s.s + s.p))
        ctx.globalAlpha = a
        ctx.fillStyle = s.r > 1.2 ? '#FFE9A8' : '#ffffff'
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
      if (!reduce) {
        for (const d of dust) {
          d.y -= d.v * dt
          d.x += Math.sin(t + d.d) * 6 * dt
          if (d.y < -10) {
            d.y = h + 10
            d.x = Math.random() * w
          }
          ctx.globalAlpha = 0.35
          ctx.fillStyle = '#F2C14E'
          ctx.beginPath()
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
          ctx.fill()
        }
        if (!shoot && Math.random() < dt * 0.12) {
          shoot = { x: Math.random() * w * 0.7, y: Math.random() * h * 0.3, vx: 420, vy: 160, life: 0.9 }
        }
        if (shoot) {
          shoot.life -= dt
          shoot.x += shoot.vx * dt
          shoot.y += shoot.vy * dt
          const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - 80, shoot.y - 30)
          g.addColorStop(0, 'rgba(255,240,200,0.9)')
          g.addColorStop(1, 'rgba(255,240,200,0)')
          ctx.globalAlpha = Math.max(0, shoot.life)
          ctx.strokeStyle = g
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(shoot.x, shoot.y)
          ctx.lineTo(shoot.x - 80, shoot.y - 30)
          ctx.stroke()
          if (shoot.life <= 0) shoot = null
        }
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div className="sky" aria-hidden="true">
      <div className="sky-glow" />
      <canvas ref={ref} className="sky-canvas" />
      <svg className="sky-town" viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice">
        <path
          d="M0 120 L0 86 Q60 60 120 80 Q200 50 280 78 Q340 62 400 82 L400 120 Z"
          fill="#04140f"
        />
        <g fill="#062118">
          <rect x="40" y="70" width="34" height="30" />
          <path d="M36 72 L57 54 L78 72 Z" />
          <rect x="88" y="62" width="26" height="40" />
          <circle cx="101" cy="62" r="13" />
          <rect x="250" y="66" width="40" height="34" />
          <path d="M246 68 L270 48 L294 68 Z" />
          <rect x="300" y="74" width="28" height="26" />
          <rect x="330" y="58" width="16" height="42" />
          <circle cx="338" cy="58" r="9" />
        </g>
        <g fill="#F2C14E" opacity="0.8">
          <rect x="50" y="80" width="5" height="6" />
          <rect x="62" y="80" width="5" height="6" />
          <rect x="262" y="76" width="5" height="6" />
          <rect x="308" y="82" width="5" height="6" />
        </g>
        <g stroke="#0c3a2b" strokeWidth="1" opacity="0.7" fill="none">
          <path d="M150 104 h30 v-10 h20" />
          <circle cx="200" cy="94" r="2" fill="#3FD0A0" />
          <path d="M210 108 h24 v-8 h18" />
          <circle cx="252" cy="100" r="2" fill="#3FD0A0" />
        </g>
      </svg>
    </div>
  )
}
