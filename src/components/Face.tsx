import type { ReactNode } from 'react'
import type { Expression } from '../config/types.ts'

export const EYE = '#7DF9FF'

/** Ojos digitales del visor (coordenadas del visor de 400×560). */
export function Eyes({ expr }: { expr: Expression }) {
  const both = (fn: (side: -1 | 1) => ReactNode) => (
    <>
      <g transform="translate(160 148)">{fn(-1)}</g>
      <g transform="translate(240 148)">{fn(1)}</g>
    </>
  )
  switch (expr) {
    case 'happy':
      return both(() => <path d="M-17 6 Q0 -16 17 6" stroke={EYE} strokeWidth={8} fill="none" strokeLinecap="round" />)
    case 'proud':
      return (
        <>
          {both(() => <path d="M-17 4 Q0 -10 17 4" stroke={EYE} strokeWidth={8} fill="none" strokeLinecap="round" />)}
          <path d="M268 120 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#FFE08A" />
        </>
      )
    case 'surprised':
      return both(() => (
        <>
          <circle r={21} fill={EYE} />
          <circle cx={-7} cy={-8} r={5} fill="#fff" />
        </>
      ))
    case 'frustrated':
      return both((side) => <path d={side < 0 ? 'M-16 -8 L16 4 L16 12 Q0 20 -16 12 Z' : 'M16 -8 L-16 4 L-16 12 Q0 20 16 12 Z'} fill={EYE} />)
    case 'sarcastic':
      return both((side) =>
        side < 0 ? <rect x={-15} y={-2} width={30} height={10} rx={5} fill={EYE} /> : <rect x={-13} y={-17} width={28} height={32} rx={12} fill={EYE} transform="translate(5 0)" />,
      )
    case 'tired':
      return both(() => (
        <>
          <path d="M-16 2 L16 2 Q16 17 0 17 Q-16 17 -16 2 Z" fill={EYE} />
          <rect x={-18} y={-2} width={36} height={4} rx={2} fill={EYE} opacity={0.5} />
        </>
      ))
    case 'dramatic':
      return (
        <>
          {both(() => (
            <>
              <ellipse rx={18} ry={24} fill={EYE} />
              <circle cx={-6} cy={-9} r={6} fill="#fff" />
              <circle cx={6} cy={8} r={3} fill="#fff" />
            </>
          ))}
          <path className="ab-tear" d="M254 178 q-6 10 0 14 q6 -4 0 -14z" fill="#9FE7FF" />
        </>
      )
    default:
      return both(() => <rect x={-14} y={-19} width={28} height={38} rx={13} fill={EYE} />)
  }
}

export function Brows({ expr }: { expr: Expression }) {
  const cfg: Partial<Record<Expression, [number, number, number, number]>> = {
    // [yL, rotL, yR, rotR]
    surprised: [-40, 0, -40, 0],
    frustrated: [-30, 20, -30, -20],
    sarcastic: [-20, 0, -42, -10],
    tired: [-28, -10, -28, 10],
    dramatic: [-38, -18, -38, 18],
  }
  const c = cfg[expr]
  if (!c) return null
  return (
    <g fill={EYE}>
      <rect x={-15} y={-3} width={30} height={6} rx={3} transform={`translate(160 ${148 + c[0]}) rotate(${c[1]})`} />
      <rect x={-15} y={-3} width={30} height={6} rx={3} transform={`translate(240 ${148 + c[2]}) rotate(${c[3]})`} />
    </g>
  )
}

