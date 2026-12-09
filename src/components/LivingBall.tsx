import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import type { Sound } from '../game/audio'
import { BALL_BASKET, BALL_FLOOR, BALL_ROOM, ballContact, ballFloor, flightPoint, planBall } from '../game/livingBall'
import type { BallFriend, BallMove, BallPlan, BallReaction } from '../game/livingBall'
import { CHARACTERS } from '../game/model'
import type { CharacterId, Spot } from '../game/model'
import { BallShape } from './LivingBallArt'
import { revealInRoom, roomViewOf, trackRoomEdge } from './RoomView'

interface Flight {
  kind: BallMove
  from: Spot
  to: Spot
  friend?: CharacterId
  next?: Flight
}

interface BallDrag {
  id: number
  start: Spot
  client: Spot
  moved: boolean
  stop: () => void
}

function roomPoint(box: DOMRect, point: Spot): Spot {
  return { x: (point.x - box.left) / box.width * BALL_ROOM.width, y: (point.y - box.top) / box.height * BALL_ROOM.height }
}

function roomFriends(layer: HTMLElement): BallFriend[] {
  const box = layer.getBoundingClientRect()
  const friends = layer.parentElement?.querySelectorAll<HTMLElement>('.room-resident:not([data-moving="true"])') ?? []
  return Array.from(friends).flatMap(resident => {
    const friend = CHARACTERS.find(({ id }) => id === resident.dataset.resident)
    const art = resident.querySelector('.resident-art')?.getBoundingClientRect()
    if (!friend || !art) return []
    const start = roomPoint(box, { x: art.left, y: art.top })
    const end = roomPoint(box, { x: art.right, y: art.bottom })
    return [{ id: friend.id, left: start.x, top: start.y, width: end.x - start.x, height: end.y - start.y }]
  })
}

function BallFlight({ flight, onLand }: { flight: Flight; onLand: (flight: Flight) => void }) {
  const ball = useRef<SVGGElement>(null)
  const shade = useRef<SVGEllipseElement>(null)
  const land = useEffectEvent(onLand)
  useLayoutEffect(() => {
    const { from, to, kind } = flight
    const distance = Math.hypot(to.x - from.x, to.y - from.y)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reduce ? 100 : kind === 'drop' ? 330 : Math.max(280, Math.min(1250, 240 + distance * (kind === 'roll' ? 1.8 : .84)))
    const started = performance.now()
    const direction = Math.sign(to.x - from.x) || 1
    let frame: number
    function draw(now: number) {
      const progress = Math.max(0, Math.min(1, (now - started) / duration))
      const p = flightPoint(from, to, kind, progress)
      const degrees = kind === 'roll' ? (p.x - from.x) * 4 : progress * direction * 290
      ball.current?.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${degrees})`)
      shade.current?.setAttribute('cx', String(p.x))
      shade.current?.setAttribute('cy', String(kind === 'roll' ? p.y + 12 : Math.max(421, from.y + (to.y - from.y) * progress + 13)))
      if (progress < 1) frame = requestAnimationFrame(draw)
      else land(flight)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [flight])
  return <svg className="living-ball-visual" data-ball-motion={flight.kind} viewBox="0 0 1520 520" aria-hidden="true">
    <ellipse ref={shade} cx={flight.from.x} cy={flight.from.y + 12} rx="16" ry="4" fill="#80634e" opacity=".25" />
    <g ref={ball} transform={`translate(${flight.from.x} ${flight.from.y})`}><BallShape /></g>
  </svg>
}

function BallAim({ plan }: { plan: BallPlan }) {
  const { from, to, kind, friend } = plan
  const dots = Array.from({ length: 11 }, (_, index) => flightPoint(from, to, kind, (index + 1) / 12))
  return <svg className="living-ball-visual living-ball-guide" viewBox="0 0 1520 520" aria-hidden="true">
    {dots.map((dot, index) => <circle key={index} cx={dot.x} cy={dot.y} r={2 + index / 10} />)}
    <circle cx={to.x} cy={to.y} r="20" className={friend ? 'living-ball-guide-target' : undefined} />
  </svg>
}

export function LivingBall({ active, onPlay, onSound }: {
  active: CharacterId | null; onPlay: (reaction: BallReaction | null) => void; onSound: (sound: Sound) => void
}) {
  const layer = useRef<HTMLDivElement>(null)
  const drag = useRef<BallDrag | null>(null)
  const [rest, setRest] = useState(BALL_BASKET)
  const [aim, setAim] = useState<BallPlan | null>(null)
  const [flight, setFlight] = useState<Flight | null>(null)
  const [exchange, setExchange] = useState<{ friend: CharacterId; caught: boolean; from: Spot; contact: Spot } | null>(null)
  const inBasket = rest === BALL_BASKET
  const busy = flight !== null || exchange !== null
  const finishExchange = useEffectEvent((move: NonNullable<typeof exchange>) => {
    setExchange(null)
    if (!move.caught) {
      onSound('pop')
      setFlight({ kind: 'roll', from: move.contact, to: ballFloor(move.from) })
      return
    }
    const friend = layer.current && roomFriends(layer.current).find(item => item.id === move.friend)
    const from = friend ? ballContact(friend, 'throw', move.from) : move.contact
    onPlay({ friend: move.friend, kind: 'throw', side: move.from.x < from.x ? -1 : 1 })
    onSound('boing')
    setFlight({ kind: 'throw', from, to: move.from })
  })

  function cancelDrag() {
    drag.current?.stop()
    drag.current = null
    setAim(null)
  }

  useEffect(() => {
    function hide() { if (document.hidden) cancelDrag() }
    window.addEventListener('blur', cancelDrag)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('blur', cancelDrag)
      document.removeEventListener('visibilitychange', hide)
      drag.current?.stop()
      onPlay(null)
    }
  }, [onPlay])

  useEffect(() => {
    if (!exchange) return
    const timer = window.setTimeout(() => finishExchange(exchange), exchange.caught ? 870 : 330)
    return () => clearTimeout(timer)
  }, [exchange])

  function aimAt(point: Spot) {
    if (!layer.current) return null
    const end = roomPoint(layer.current.getBoundingClientRect(), point)
    const friends = roomFriends(layer.current)
    const hit = document.elementFromPoint(point.x, point.y)?.closest<HTMLElement>('.room-resident')?.dataset.resident
    const foreground = friends.findIndex(friend => friend.id === hit)
    if (foreground > 0) friends.unshift(...friends.splice(foreground, 1))
    const lifted = end.y < rest.y - 32
    const plan = planBall(rest, end, friends, lifted)
    return inBasket && plan.kind === 'roll' ? planBall(BALL_FLOOR, end, friends, false) : plan
  }

  function start(plan: BallPlan) {
    onSound(plan.kind === 'throw' ? 'boing' : 'pop')
    const move: Flight = plan
    setFlight(inBasket && plan.kind === 'roll' ? { kind: 'drop', from: BALL_BASKET, to: BALL_FLOOR, next: move } : move)
  }

  function land(move: Flight) {
    if (move.next) { setFlight(move.next); return }
    const friend = layer.current && roomFriends(layer.current).find(item => item.id === move.friend)
    if (friend && move.kind !== 'drop') {
      const current = ballContact(friend, move.kind, move.from)
      if (Math.hypot(current.x - move.to.x, current.y - move.to.y) <= 52) {
        const caught = move.kind === 'throw'
        onPlay({ friend: friend.id, kind: caught ? 'catch' : 'roll', side: move.from.x < friend.left + friend.width / 2 ? -1 : 1 })
        setExchange({ friend: friend.id, caught, from: move.from, contact: current })
        setRest(current)
        setFlight(null)
        if (caught) onSound('pop')
        return
      }
    }
    const grounded = move.to === BALL_BASKET ? BALL_BASKET : ballFloor(move.to)
    if (move.kind === 'throw' && Math.hypot(grounded.x - move.to.x, grounded.y - move.to.y) > 10) {
      setFlight({ kind: 'drop', from: move.to, to: grounded })
      return
    }
    setRest(grounded)
    setFlight(null)
    onPlay(null)
  }

  function nudge() {
    const to = inBasket ? BALL_FLOOR : ballFloor({ x: rest.x + (rest.x > 750 ? -36 : 36), y: rest.y })
    onSound('boing')
    setFlight({ kind: 'drop', from: rest, to })
  }

  function sendToActive(thrown: boolean) {
    if (busy) return
    const friend = layer.current && roomFriends(layer.current).find(item => item.id === active)
    if (!friend) { nudge(); return }
    revealInRoom(layer.current?.parentElement?.querySelector('.room-resident[data-selected="true"]') ?? null)
    const kind = thrown ? 'throw' : 'roll'
    const from = !thrown && inBasket ? BALL_FLOOR : rest
    start({ kind, from, to: ballContact(friend, kind, from), friend: friend.id })
  }

  function pickUp(event: PointerEvent<HTMLButtonElement>) {
    const view = roomViewOf(event.currentTarget)
    if (!view || busy || drag.current || !event.isPrimary || event.button !== 0) return
    const point = { x: event.clientX, y: event.clientY }
    event.currentTarget.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture(event.pointerId)
    const carry = { id: event.pointerId, start: point, client: point, moved: false, stop: () => {} }
    carry.stop = trackRoomEdge(view, () => drag.current?.moved ? drag.current : null, () => setAim(aimAt(carry.client)))
    drag.current = carry
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    const carry = drag.current
    if (!carry || carry.id !== event.pointerId) return
    const point = { x: event.clientX, y: event.clientY }
    const plan = carry.moved ? aimAt(point) : null
    cancelDrag()
    if (plan) start(plan)
    else nudge()
  }

  const label = inBasket ? 'Ball in the toy basket' : 'Living room ball'
  return <div ref={layer} className="shelf-stock living-ball-layer">
    {aim && <BallAim plan={aim} />}
    {flight && <BallFlight flight={flight} onLand={land} />}
    <button type="button" data-item="living-ball" className="living-ball-control" data-basket={inBasket} data-busy={busy}
      data-ball-aim={aim?.kind} data-ball-hidden={!!flight || !!exchange?.caught} aria-disabled={busy} aria-label={label}
      aria-description="Drag low to roll or up to throw. Enter rolls to the selected friend. Shift and Enter throws."
      style={{ left: `${rest.x / 15.2}%`, top: `${rest.y / 5.2}%` }}
      onPointerDown={pickUp}
      onPointerMove={event => {
        const carry = drag.current
        if (!carry || carry.id !== event.pointerId) return
        carry.client = { x: event.clientX, y: event.clientY }
        if (carry.moved || Math.hypot(carry.client.x - carry.start.x, carry.client.y - carry.start.y) >= 6) {
          carry.moved = true
          setAim(aimAt(carry.client))
        }
      }} onPointerUp={release}
      onPointerCancel={event => { if (drag.current?.id === event.pointerId) cancelDrag() }}
      onLostPointerCapture={event => { if (drag.current?.id === event.pointerId) cancelDrag() }}
      onKeyDown={event => {
        if (event.key === 'Escape' && drag.current) { cancelDrag(); return }
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        if (!event.repeat) sendToActive(event.shiftKey)
      }} onClick={event => { if (event.detail === 0) sendToActive(event.shiftKey) }}>
      <svg viewBox="-17 -17 34 34" aria-hidden="true"><BallShape /></svg>
    </button>
  </div>
}
