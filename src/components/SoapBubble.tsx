import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

export interface FloatingBubble {
  id: number
  x: number
  y: number
  flight?: { duration: number; size: number; dx: number; dy: number; sway: number; lift: number }
}

// Backyard paths use the same scale as the room artwork, even when the view scrolls or resizes.
const sceneLength = (value: number) => `calc(${value} * 100cqh / 520)`

export function SoapBubble({ bubble, onGone, onPop }: {
  bubble: FloatingBubble; onGone: (id: number) => void; onPop: () => void
}) {
  const [popped, setPopped] = useState(false)
  const { id, x, y, flight } = bubble
  const lifetime = flight?.duration ?? 8000
  useEffect(() => {
    const timer = setTimeout(() => onGone(id), popped ? 240 : lifetime)
    return () => clearTimeout(timer)
  }, [id, popped, onGone, lifetime])

  const side = id % 2 ? 1 : -1
  const spread = 38 + (Math.floor(id / 2) % 3) * 17
  const style = flight ? {
    left: `${x}%`, top: `${y}%`, width: sceneLength(flight.size),
    '--flight-time': `${lifetime}ms`, '--bubble-x': sceneLength(flight.dx), '--bubble-y': sceneLength(flight.dy),
    '--bubble-sway': sceneLength(flight.sway), '--bubble-lift': sceneLength(flight.lift),
  } as CSSProperties : {
    left: `clamp(28px, calc(${x}% + ${side * spread - 24}px), calc(100% - 76px))`,
    top: `clamp(62px, calc(${y}% - ${54 + (id % 3) * 12}px), calc(100% - 54px))`,
  }
  const drift = flight ? 'yard-soap-bubble' : side < 0 ? 'drift-left' : ''
  return <button type="button" className={`soap-bubble ${drift}`} aria-label="Pop soap bubble" disabled={popped} style={style}
    onClick={() => { setPopped(true); onPop() }}>
    {popped ? <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" strokeLinecap="round" strokeWidth="3.5">
      <path d="m24 3 1 7m17 4-6 4m-2 23-3-7M6 33l7-3" stroke="#5498aa" />
      <path d="m9 8 6 6m28 15-7-2m-18 17 2-7" stroke="#c57fa1" />
    </svg> : <span aria-hidden="true" />}
  </button>
}
