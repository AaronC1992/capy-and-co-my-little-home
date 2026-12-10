import { useCallback, useEffect, useRef, useState } from 'react'
import type { Sound } from '../game/audio'
import { playArea } from './DiscoveryPlay'
import { SoapBubble } from './SoapBubble'
import type { FloatingBubble } from './SoapBubble'
import { useTouchTap } from './useTouchTap'

const MACHINE = [673, 341, 74, 74] as const
const NOZZLE_X = MACHINE[0] + 34
const NOZZLE_Y = MACHINE[1] + 23
const MAX_BUBBLES = 96
const EMIT_EVERY = 390

function yardBubble(id: number): FloatingBubble {
  // Cycle through a six-by-five grid in a staggered order so each burst fans out across the yard.
  const destination = id * 13 % 30
  const x = 54 + destination % 6 * 282 + (id * 29 % 73 - 36)
  const y = 36 + Math.floor(destination / 6) * 109 + (id * 23 % 43 - 21)
  return {
    id, x: NOZZLE_X / 15.2, y: NOZZLE_Y / 5.2,
    flight: {
      duration: 9200 + id % 7 * 460,
      size: 19 + id * 7 % 26,
      dx: x - NOZZLE_X,
      dy: y - NOZZLE_Y,
      sway: (id % 2 ? 1 : -1) * (12 + id % 5 * 3),
      lift: 24 + id % 6 * 5,
    },
  }
}

export function BubbleBlowerArt({ running = false }: { running?: boolean }) {
  return <svg viewBox="0 0 74 74" aria-hidden="true">
    <ellipse cx="37" cy="68" rx="32" ry="4.8" fill="#729565" opacity=".29" />
    <path d="M10 51h54l-6 17H16Z" fill="#b98968" stroke="#8e6b4f" strokeWidth="2" />
    <ellipse cx="37" cy="51" rx="28" ry="6.5" fill="#ecd1a0" stroke="#a58062" strokeWidth="2" />
    <path d="M14 31q0-9 10-9h28q9 0 9 8v19q-1 7-11 7H24q-10 0-10-7Z" fill="#a6c7ca" stroke="#65888c" strokeWidth="2.5" />
    <path d="M16 44q20 6 43 0v6q-2 4-9 4H24q-8 0-8-5Z" fill="#89afb4" />
    <path d="M22 23q14-10 30 0" fill="none" stroke="#587b80" strokeWidth="3.5" strokeLinecap="round" />
    <ellipse cx="34" cy="24" rx="14" ry="8" fill="#f8dfab" stroke="#a28062" strokeWidth="2" />
    <ellipse cx="34" cy="23" rx="8" ry="4" fill="#739ea5" />
    <circle cx="46" cy="39" r="6.5" fill={running ? '#d8e6a9' : '#f3c08c'} stroke={running ? '#819259' : '#a17959'} strokeWidth="1.8" />
    <path d="M46 35v8m-4-4h8" stroke="#fff2cb" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M22 37h9m-9 5h7" stroke="#d9ece5" strokeWidth="2" strokeLinecap="round" />
  </svg>
}

export function BackyardBubbleMachine({ onSound }: { onSound: (sound: Sound) => void }) {
  const [running, setRunning] = useState(false)
  const [bubbles, setBubbles] = useState<FloatingBubble[]>([])
  const sequence = useRef(0)
  const emit = useCallback((count: number) => {
    const batch = Array.from({ length: count }, () => yardBubble(++sequence.current))
    setBubbles(previous => [...previous, ...batch].slice(-MAX_BUBBLES))
  }, [])
  const remove = useCallback((id: number) => setBubbles(previous => previous.filter(bubble => bubble.id !== id)), [])

  useEffect(() => {
    if (!running) return
    const interval = window.setInterval(() => { if (!document.hidden) emit(3) }, EMIT_EVERY)
    return () => window.clearInterval(interval)
  }, [running, emit])

  const tap = useTouchTap(() => {
    setRunning(!running)
    if (!running) {
      emit(5)
      onSound('soap')
    }
  })

  return <>
    <div className="backyard-bubbles">
      {bubbles.map(bubble => <SoapBubble key={bubble.id} bubble={bubble} onGone={remove} onPop={() => onSound('pop')} />)}
    </div>
    <div className="shelf-stock backyard-bubble-controls">
      <button type="button" className="backyard-control backyard-bubble-blower" style={playArea(MACHINE)}
        aria-label={running ? 'Turn off bubble machine' : 'Blow bubbles'} aria-pressed={running} {...tap}>
        <BubbleBlowerArt running={running} />
      </button>
    </div>
  </>
}
