import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent, ReactNode } from 'react'
import { CHARACTERS } from '../game/model'
import type { CharacterId, Look, Looks, Spot } from '../game/model'
import type { BallPose, BallReaction } from '../game/livingBall'
import { BATH_RINSE_TIME, BATH_SOAP_DELAY, BATH_TOWEL_IDS } from '../game/bath'
import type { BathRinsePhase, BathTemperature, BathTowelId, BathTowels } from '../game/bath'
import { puppetHands } from '../game/sockPuppets'
import type { SockPuppet, SockPuppets } from '../game/sockPuppets'
import { isBald } from '../game/hairLayout'
import { DEFAULT_POSITIONS, PLUSHIE_LABELS, roomPosition } from '../game/home'
import type { BedSide, HomeState, PlushieId, ServedSnack } from '../game/home'
import type { DanceId } from '../game/dances'
import { Capybara } from './Capybara'
import { TuckedIn } from './BedroomRoom'
import type { BackyardPose, BathAppearance, BubbleSide } from './Capybara'
import type { PuppetAppearance } from './SockPuppetArt'
import type { BackyardAction, BackyardHolding, BackyardState, FlowerVase, YardPaw, YardWatering } from '../game/backyard'
import { pondLanding, vaseTarget, yardVases } from '../game/backyard'
import { flowerGrownAt, flowerWilted } from '../game/garden'
import { SwimmingWater, wiltedFlowerAtPoint } from './BackyardArt'
import { FriendDiscovery } from './HouseDiscoveries'
import type { DreamKind, FriendPlays } from './HouseDiscoveries'
import type { YardActivity } from './YardDiscoveries'
import type { PicnicDrop } from '../game/picnic'
import { HeldPicnicBasket } from './PicnicBasket'
import { HeldFlowerVase } from './FlowerVases'
import type { VaseDrop } from './FlowerVases'
import { heldSpot, PlushIcon } from './Plushies'
import { revealInRoom, roomViewOf, trackRoomEdge } from './RoomView'
import { ShelfItem } from './ShelfItems'
import { HeldWateringCan } from './YardWateringCan'
import type { Carry } from './ShelfItems'

// A carried friend leans back from the way they're carried, up to this many degrees, and settles upright once the
// finger rests. Setting them down plays a landing squash this long, in milliseconds.
const MAX_LEAN = 14
const LEAN_PER_SPEED = 10
const LEAN_SETTLE = 120
const LANDING_TIME = 480
// A speech bubble switches sides only once its friend is this far (a share of the window's width) past the middle.
const SIDE_MARGIN = 0.04

// Draws the selected friend's live picture, told whether the friend is being carried and which side of their head
// has room for a speech bubble.
export type ResidentPicture = (carried: boolean, bubbleSide: BubbleSide, sleeping: boolean, backyard?: BackyardPose, ballPose?: BallPose, bath?: BathAppearance, puppets?: PuppetAppearance) => ReactNode
export type ResidentSurface = BedSide | 'shower' | 'swing' | 'bath' | { pond: Spot } | { yardPlay: YardActivity } | null
export type PondSwimmers = Partial<Record<CharacterId, Spot>>
export type Serving = { phase: 'meal'; snack: ServedSnack; beat: number } | { phase: 'shiver'; beat: number }
export type Servings = Partial<Record<CharacterId, Serving>>
// Who is holding which plush, which friends are in the middle of a hug (by hug number), and who is dancing to which dance.
export type Holdings = Partial<Record<CharacterId, PlushieId>>
export type Hugs = Partial<Record<CharacterId, number>>
export type Dances = Partial<Record<CharacterId, DanceId>>
// A held plush let go of on a friend (to), or anywhere else (null), or taken with the keyboard.
export type LetGoPlush = (plush: PlushieId, from: CharacterId, to: CharacterId | null) => void

interface ResidentProps {
  look: Look
  name: string
  selected: boolean
  // Friends can't be moved while a tool or clip is in hand, so brushing or decorating never drags them away.
  movable: boolean
  position: Spot
  onSelect: (id: CharacterId) => void
  onMove: (id: CharacterId, spot: Spot, surface: ResidentSurface, feet?: Spot) => void
  picture?: ResidentPicture
  serving?: Servings[CharacterId]
  pillow?: number
  holding?: PlushieId
  hugBeat?: number
  dance?: DanceId
  chosen: CharacterId | null
  onLetGoPlush?: LetGoPlush
  onDropPicnic?: PicnicDrop
  heldVase?: { id: number; vase: FlowerVase; friend: typeof CHARACTERS[number]; onDrop: VaseDrop }
  backyardHolding?: BackyardHolding
  swingRider?: boolean
  swingMoving?: boolean
  pondPosition?: Spot
  bath?: BathAppearance
  puppets?: PuppetAppearance
  onBathRinse?: (id: CharacterId) => void
  onLiftFromSwing?: () => void
  onBackyardAction?: (action: BackyardAction) => void
  onReleaseJar?: (origin: Spot) => void
  wateringCan?: YardPaw
  yardWatering?: YardWatering
  flowerTime: number
  onSweepGarden?: (carry: Carry | null) => void
  play?: FriendPlays[CharacterId]
  ballPose?: BallPose
  dream?: DreamKind
}

function RoomResident({ look, name, selected, movable, position, onSelect, onMove, picture, serving, pillow, holding, hugBeat, dance, chosen, onLetGoPlush, onDropPicnic, heldVase,
  backyardHolding, swingRider, swingMoving, pondPosition, bath, puppets, onBathRinse, onLiftFromSwing, onBackyardAction, wateringCan, yardWatering,
  flowerTime, onSweepGarden, onReleaseJar, play, ballPose, dream }: ResidentProps) {
  const frame = useRef<HTMLDivElement>(null)
  const hold = useRef<{ id: number; start: Spot; grab: Spot; client: Spot; moved: boolean; fromSeat: boolean; last: { x: number; time: number } } | null>(null)
  const suppressClick = useRef(false)
  const [preview, setPreview] = useState<Spot | null>(null)
  const [lean, setLean] = useState(0)
  const [landing, setLanding] = useState(false)
  const [side, setSide] = useState<BubbleSide | null>(null)
  const [rinse, setRinse] = useState<BathRinsePhase>()
  const settling = useRef<ReturnType<typeof setTimeout> | null>(null)
  const landed = useRef<ReturnType<typeof setTimeout> | null>(null)
  const edgeScroll = useRef<(() => void) | null>(null)
  // Set when the keyboard moves this friend, so the room follows them even if they aren't the one selected.
  const follow = useRef(false)
  useEffect(() => () => {
    if (settling.current) clearTimeout(settling.current)
    if (landed.current) clearTimeout(landed.current)
    edgeScroll.current?.()
  }, [])
  const { x, y } = preview ?? position
  const carried = preview !== null
  const tucked = !carried && pillow !== undefined
  const seated = !carried && swingRider === true
  const swimming = !carried && pondPosition !== undefined
  const bathPose = carried ? undefined : bath?.pose
  const bathing = bathPose !== undefined
  const soapyBath = Boolean(onBathRinse) && bathing && look.hair.some(strand => strand.soapy && !isBald(strand.length))
  const bathRinse = bathing ? rinse : undefined
  const rinseHair = useEffectEvent(() => onBathRinse?.(look.character))
  useEffect(() => {
    if (!soapyBath || rinse) return
    const timer = setTimeout(() => setRinse('dive'), BATH_SOAP_DELAY)
    return () => clearTimeout(timer)
  }, [soapyBath, rinse])
  useEffect(() => {
    if (!bathing) {
      setRinse(undefined)
      return
    }
    if (!rinse) return
    const timer = setTimeout(() => {
      if (rinse === 'dive') {
        rinseHair()
        setRinse('rise')
      } else setRinse(undefined)
    }, BATH_RINSE_TIME[rinse])
    return () => clearTimeout(timer)
  }, [bathing, rinse])
  // A bubble on the side of the head nearer the window's edge would be cut off, so it goes on the side facing the
  // middle of what's on screen. Before the friend has been measured, guess from where they stand in the room.
  const bubbleSide: BubbleSide = side ?? (x > 0.5 ? 'left' : 'right')

  const measureSide = useCallback(() => {
    const view = roomViewOf(frame.current)
    if (!view || !frame.current) return
    const box = frame.current.getBoundingClientRect(), edge = view.getBoundingClientRect()
    if (!edge.width) return
    const offset = (box.left + box.right - edge.left - edge.right) / 2 / edge.width
    if (Math.abs(offset) > SIDE_MARGIN) setSide(offset > 0 ? 'left' : 'right')
    else setSide(current => current ?? (offset > 0 ? 'left' : 'right'))
  }, [])
  useLayoutEffect(measureSide, [x, y, bathing, measureSide])
  useEffect(() => {
    const view = roomViewOf(frame.current)
    if (!view) return
    view.addEventListener('scroll', measureSide, { passive: true })
    addEventListener('resize', measureSide)
    return () => {
      view.removeEventListener('scroll', measureSide)
      removeEventListener('resize', measureSide)
    }
  }, [measureSide])

  // Keep the selected friend (or one moved with the keyboard) in view when they're chosen or moved.
  useEffect(() => {
    if (hold.current || !(selected || follow.current)) return
    follow.current = false
    if (roomViewOf(frame.current)?.querySelector('.bath-supplies [data-held="true"]')) return
    revealInRoom(frame.current)
  }, [selected, x, y, tucked, seated, swimming, pondPosition, bathing])

  // Where the carried friend lands if let go with the finger at `client`.
  function destination(client: Spot, grab: Spot) {
    const box = frame.current!.getBoundingClientRect(), area = frame.current!.parentElement!.getBoundingClientRect()
    return roomPosition(client.x - grab.x - area.left, client.y - grab.y - area.top, area, box)
  }

  // The standing picture is larger than the bed and pond poses, so line it up with the player's grab once it is laid out.
  useLayoutEffect(() => {
    const drag = hold.current
    if (!carried || !drag?.fromSeat || !frame.current) return
    const box = frame.current.getBoundingClientRect()
    drag.fromSeat = false
    drag.grab = { x: box.width / 2, y: box.height * .45 }
    setPreview(destination(drag.client, drag.grab))
  }, [carried])

  function place(spot: Spot, point: Spot, previousFeet?: Spot) {
    const element = frame.current!
    const view = roomViewOf(element), bed = view?.querySelector('[data-nap-surface]')?.getBoundingClientRect()
    const inside = (box: DOMRect, at = point) => at.x >= box.left && at.x <= box.right && at.y >= box.top && at.y <= box.bottom
    const tub = view?.querySelector<SVGPathElement>('[data-bath-tub]')
    const tubMatrix = tub?.getScreenCTM()
    if (view && tub && tubMatrix && inside(view.getBoundingClientRect()) &&
      tub.isPointInFill(new DOMPoint(point.x, point.y).matrixTransform(tubMatrix.inverse()))) {
      onMove(look.character, spot, 'bath')
      return
    }
    const pond = view?.querySelector<SVGPathElement>('[data-pond-water]')
    const pondMatrix = pond?.getScreenCTM()
    if (view && pond && pondMatrix && inside(view.getBoundingClientRect())) {
      const inRoom = new DOMPoint(point.x, point.y).matrixTransform(pondMatrix.inverse())
      if (pond.isPointInFill(inRoom)) {
        onMove(look.character, spot, { pond: pondLanding(inRoom) })
        return
      }
    }
    const swing = view?.querySelector('[data-swing-seat]')?.getBoundingClientRect()
    if (view && swing && inside(view.getBoundingClientRect()) && inside(swing)) {
      onMove(look.character, spot, 'swing')
      return
    }
    const stage = wateringCan && pond ? view?.querySelector('.room-stage')?.getBoundingClientRect() : undefined
    let feet: Spot | undefined
    if (stage?.width && element.parentElement) {
      const box = element.getBoundingClientRect(), area = element.parentElement.getBoundingClientRect()
      const tag = element.querySelector('.resident-tag')?.getBoundingClientRect()
      const unit = stage.width / 1520
      feet = {
        x: (area.left + spot.x * (area.width - box.width) + box.width / 2 - stage.left) / unit,
        y: (area.top + spot.y * (area.height - box.height) + box.height - (tag?.height ?? 0) - stage.top) / unit,
      }
    }
    if (view && inside(view.getBoundingClientRect())) {
      const yardPlay = (['puddles', 'leaves', 'sprinkler'] as const).find(kind =>
        Array.from(view.querySelectorAll(`[data-discovery-zone="${kind}"]`)).some(zone => inside(zone.getBoundingClientRect())))
      if (yardPlay) {
        onMove(look.character, spot, { yardPlay }, feet)
        return
      }
    }
    const stall = view?.querySelector('[data-shower-stall]')?.getBoundingClientRect()
    if (view && stall && inside(view.getBoundingClientRect()) && inside(stall) && !(previousFeet && inside(stall, previousFeet))) {
      const head = view.querySelector('[data-shower-head]')!.getBoundingClientRect()
      const box = element.getBoundingClientRect(), area = element.parentElement!.getBoundingClientRect()
      const tag = element.querySelector<HTMLElement>('.resident-tag')!
      // Land on the pan under the nozzle. Small lateral offsets let two friends share the stream.
      const center = head.left + head.width / 2
      const x = Math.max(center - head.width, Math.min(center + head.width, point.x))
      onMove(look.character, roomPosition(x - box.width / 2 - area.left,
        stall.bottom - 2 - box.height + tag.offsetHeight - area.top, area, box), 'shower')
      return
    }
    if (bed && inside(bed) && view && inside(view.getBoundingClientRect())) {
      // Remember a standing place at the foot of the bed for a keyboard wake-up.
      const box = element.getBoundingClientRect(), area = element.parentElement!.getBoundingClientRect()
      onMove(look.character, roomPosition(point.x - box.width / 2 - area.left,
        bed.bottom + bed.height * .6 - box.height - area.top, area, box), point.x < bed.left + bed.width / 2 ? 'left' : 'right')
    } else onMove(look.character, spot, null, feet)
  }

  function stopEdgeScroll() {
    edgeScroll.current?.()
    edgeScroll.current = null
  }

  // While a friend is carried, holding them near the side of the window they're being carried toward slides the room
  // along, so they can be taken anywhere in it. The friend stays under the finger as the room moves.
  function startEdgeScroll() {
    if (edgeScroll.current !== null) return
    const view = roomViewOf(frame.current)
    if (view) edgeScroll.current = trackRoomEdge(view, () => hold.current, () => {
      const drag = hold.current
      if (drag) setPreview(destination(drag.client, drag.grab))
    })
  }

  function cancel() {
    const moved = Boolean(hold.current?.moved)
    suppressClick.current = moved
    hold.current = null
    stopEdgeScroll()
    setPreview(null)
    setLean(0)
    if (settling.current) clearTimeout(settling.current)
    if (!moved) return
    // Back on the floor, wherever the friend was let go (or where they started, if the drag was interrupted).
    if (landed.current) clearTimeout(landed.current)
    setLanding(true)
    landed.current = setTimeout(() => setLanding(false), LANDING_TIME)
  }

  // Only the friend themself picks them up; the name tag just chooses them. The artwork reacts to presses only where
  // the friend is drawn, so the empty corners of the picture never grab anyone.
  function start(event: PointerEvent<HTMLDivElement>) {
    if (!movable || !event.isPrimary || event.button !== 0 || hold.current || !(event.target instanceof Element)) return
    if (event.target.closest('.resident-tag')) return
    const box = event.currentTarget.getBoundingClientRect()
    hold.current = { id: event.pointerId, start: { x: event.clientX, y: event.clientY }, grab: { x: event.clientX - box.left, y: event.clientY - box.top }, client: { x: event.clientX, y: event.clientY }, moved: false, fromSeat: tucked || seated || swimming || bathing, last: { x: event.clientX, time: event.timeStamp } }
    suppressClick.current = false
    // Hold on to the press so the drag keeps hearing it past the friend's outline. The live canvas usually captures
    // its own presses first; otherwise the friend's button (keeping a tap a click) or the frame does.
    let holder: Element | null = event.target
    while (holder && holder !== event.currentTarget && !holder.hasPointerCapture(event.pointerId)) holder = holder.parentElement
    if (holder === event.currentTarget) (event.target.closest('button') ?? event.currentTarget).setPointerCapture(event.pointerId)
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const drag = hold.current
    if (!drag || drag.id !== event.pointerId) return
    if (!drag.moved) {
      if (Math.hypot(event.clientX - drag.start.x, event.clientY - drag.start.y) < 8) return
      drag.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
      if (seated) onLiftFromSwing?.()
      // Picked up again before the last landing finished: lift off straight away.
      if (landed.current) clearTimeout(landed.current)
      setLanding(false)
      startEdgeScroll()
    }
    event.stopPropagation()
    drag.client = { x: event.clientX, y: event.clientY }
    // Swing back from the direction of travel, smoothed so a jittery finger doesn't shake the friend.
    const elapsed = event.timeStamp - drag.last.time
    if (elapsed > 0) {
      const target = Math.max(-MAX_LEAN, Math.min(MAX_LEAN, (event.clientX - drag.last.x) / elapsed * LEAN_PER_SPEED))
      setLean(current => current * 0.6 + target * 0.4)
    }
    drag.last = { x: event.clientX, time: event.timeStamp }
    if (settling.current) clearTimeout(settling.current)
    settling.current = setTimeout(() => setLean(0), LEAN_SETTLE)
    setPreview(drag.fromSeat ? position : destination(drag.client, drag.grab))
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const drag = hold.current
    if (!drag || drag.id !== event.pointerId) return
    if (drag.moved) {
      event.stopPropagation()
      const point = { x: event.clientX, y: event.clientY }
      place(destination(point, drag.grab), point)
    }
    cancel()
  }

  // Being carried lifts the friend inside the frame. The frame itself stays put on the floor with their shadow, ring and
  // name tag, so the drag keeps measuring the same box.
  const backyard = backyardHolding ? { holding: backyardHolding, swingSeat: seated, swimming } : undefined
  const playingBall = !carried && !tucked ? ballPose : undefined
  const bathArt = bath && { ...bath, pose: bathPose, rinse: bathRinse }
  const puppetArt = puppets && !tucked && !seated && !swimming && !bathing && !playingBall
    ? { ...puppets, targets: puppets.targets && !carried } : undefined
  const art = picture ? picture(carried, bubbleSide, tucked, backyard, playingBall, bathArt, puppetArt) : <Capybara look={look} graphics="low" carried={carried} sleeping={tucked} backyard={backyard} ballPose={playingBall} bath={bathArt} puppets={puppetArt} data-resident-canvas=""
    bubbleSide={bubbleSide} eating={serving?.phase === 'meal' ? serving.snack : undefined} eatBeat={serving?.beat} shivering={serving?.phase === 'shiver'}
    holding={holding} hugBeat={hugBeat} dance={dance} aria-hidden="true" />
  const body = <>
    <span className="resident-shadow" />
    <span className="resident-lift"><span className="resident-swing" style={{ '--lean': `${lean.toFixed(1)}deg` } as CSSProperties}>
      {tucked ? <TuckedIn pillow={pillow}>{art}</TuckedIn> : art}
      {swimming && <SwimmingWater splash={landing} />}
    </span></span>
    {bathPose && <svg className="bath-seat-ripples" viewBox="0 0 152 15" aria-hidden="true">
      <path d="M5 7q15 3 27 0m-13 5q32 3 59 0m-13-6q23 4 47 0m-3 6q17 2 35-1" fill="none" stroke="#e0f4ec" strokeWidth="2" strokeLinecap="round" />
    </svg>}
    {bathRinse && <svg key={bathRinse} className="bath-rinse-water" viewBox="0 0 132 48" aria-hidden="true">
      <ellipse className="bath-rinse-wave" cx="66" cy="33" rx="56" ry="8" fill="none" stroke="#e8fff7" strokeWidth="2" />
      {bathRinse === 'dive' ? <g className="bath-rinse-bubbles" fill="#dbfcf4" stroke="#84b6ad" strokeWidth="1.4">
        <circle cx="56" cy="28" r="4.8" /><circle cx="72" cy="26" r="3.5" /><circle cx="82" cy="32" r="2.7" />
      </g> : <g className="bath-rinse-splash" fill="#d6f9f2" stroke="#86b9b1" strokeWidth="1.3" strokeLinecap="round">
        <path d="M27 26q-10-10-7-14 3-3 9 11Zm80-2q1-10 6-12 4-1 1 5l-5 7Z" />
        <path d="M18 34q9-7 19-3m57 0q12-3 21 3" fill="none" stroke="#e8fff7" strokeWidth="2.6" />
      </g>}
    </svg>}
    {landing && !tucked && !swimming && !bathPose && <span className="resident-dust" />}
    <FriendDiscovery moment={!carried && !tucked ? play : undefined} dream={tucked ? dream ?? 'dream' : undefined} />
  </>

  // The frame is only as big as the friend's body and name tag; the picture's empty margins hang outside it, so a
  // friend can reach every edge of the room without leaving it. Split the space around the frame without
  // transforming it: all name tags can layer above all artwork.
  return <div className="resident-slot" data-tucked={tucked} data-on-swing={seated || undefined} data-swing-moving={seated && swingMoving || undefined}
    data-swimming={swimming || undefined} data-bath-pose={bathPose} data-bath-rinse={bathRinse} style={{
      gridTemplate: `${y}fr auto ${1 - y}fr / ${x}fr auto ${1 - x}fr`,
      ...(pondPosition && { '--pond-x': `${pondPosition.x / 15.2}%`, '--pond-y': `${pondPosition.y / 5.2}%` }),
      ...(bathRinse && { '--bath-rinse-time': `${BATH_RINSE_TIME[bathRinse]}ms` }),
    } as CSSProperties}>
    <div ref={frame} data-resident={look.character} data-selected={selected} data-movable={movable} data-moving={carried} data-landing={landing && !tucked} className="room-resident"
      data-watering-direction={yardWatering?.direction}
      data-holding-watering-can={wateringCan?.side}
      style={tucked ? { left: `${pillow / 1520 * 100}%` } : undefined}
      onPointerDown={start} onPointerMoveCapture={move} onPointerUpCapture={finish}
      onPointerCancel={event => { if (hold.current?.id === event.pointerId) cancel() }}
      onLostPointerCapture={event => {
        // Moving capture from the artwork to this frame ends a poke, not the resident drag.
        if (hold.current?.id === event.pointerId && !event.currentTarget.hasPointerCapture(event.pointerId)) cancel()
      }}
      onClickCapture={event => {
        if (event.target instanceof Element && event.target.closest('.bath-towel-tie, .worn-sock-puppet, .held-picnic-layer, .held-water-layer, .held-vase-layer')) return
        if (suppressClick.current && event.detail) event.stopPropagation()
      }}>
      {picture ? <div className="resident-art">{body}</div>
        : <button className="resident-art" aria-label={`Choose ${name} in the room`} onClick={() => onSelect(look.character)}>{body}</button>}
      {/* The held plush's handle sits beside the artwork, not in it, so it can be its own button. */}
      {holding && <div className="held-plush-layer" onPointerDown={event => event.stopPropagation()}>
        <ShelfItem id={`held-${holding}`} label={`${PLUSHIE_LABELS[holding]}, held by ${name}`} base={[0, 0]} active={chosen}
          className={`held-plush-grab held-plush-${holding}`} motion={tucked ? { left: '76%', top: '88%' } : { left: `${heldSpot(holding).x / 500 * 100}%`, top: `${heldSpot(holding).y / 520 * 100}%` }}
          onUse={recipient => onLetGoPlush?.(holding, look.character, recipient === look.character ? null : recipient)}
          onLetGo={recipient => { if (recipient !== look.character) onLetGoPlush?.(holding, look.character, recipient) }}><PlushIcon plush={holding} /></ShelfItem>
      </div>}
      {onDropPicnic && <HeldPicnicBasket name={name} onDrop={onDropPicnic} />}
      {heldVase && <HeldFlowerVase {...heldVase} time={flowerTime}
        onWilt={index => onBackyardAction?.({ type: 'discard-flower', source: { target: vaseTarget(heldVase.id), index } })} />}
      {wateringCan && onBackyardAction && <HeldWateringCan name={name} paw={wateringCan} watering={yardWatering} onAction={onBackyardAction} onCarry={onSweepGarden} />}
      {backyardHolding && !tucked && !seated && !swimming && !carried && <div className="yard-paw-layer" data-with-plush={holding !== undefined}>
        {(['left', 'right'] as const).map(side => {
          const flowers = backyardHolding.bouquets?.[side] ?? []
          const count = flowers.length
          const wilted = flowers.findIndex(flower => flowerWilted(flowerGrownAt(flower), flowerTime))
          const jar = backyardHolding.jarSide === side
          if (wateringCan?.side === side) return null
          if (!count && !jar) return <span key={side} className="yard-paw-target" data-side={side} data-drop-zone="yard-paw" aria-hidden="true" />
          return <button key={side} className="yard-paw-button" type="button" data-side={side} data-drop-zone="yard-paw"
            data-jar-held={jar || undefined} data-wilted-paw={wilted >= 0 || undefined}
            aria-label={jar ? backyardHolding.fireflies.length ? `Release fireflies from ${name}'s jar` : `Set down ${name}'s firefly jar`
              : wilted >= 0 ? `Remove a wilted flower from ${name}'s ${side} paw`
              : `Take a flower from ${name}'s ${side} paw, ${count} held`}
            onPointerDown={event => { suppressClick.current = false; event.stopPropagation() }}
            onClick={event => {
              const source = { friend: look.character, side }
              if (jar) {
                if (backyardHolding.jarOpening) return
                const mouth = frame.current?.querySelector('[data-firefly-jar-mouth]')?.getBoundingClientRect()
                const stage = frame.current?.closest('.room-stage')?.getBoundingClientRect()
                if (backyardHolding.fireflies.length && mouth && stage && onReleaseJar) {
                  onReleaseJar({ x: (mouth.left + mouth.width / 2 - stage.left) * 1520 / stage.width,
                    y: (mouth.top + mouth.height / 2 - stage.top) * 520 / stage.height })
                } else onBackyardAction?.({ type: 'set-down-jar' })
              }
              else if (wilted < 0) onBackyardAction?.({ type: 'take-flower', source })
              else {
                const bouquet = frame.current?.querySelector(`[data-yard-paw="${side}"]`) ?? null
                const index = wiltedFlowerAtPoint(bouquet, { x: event.clientX, y: event.clientY }) ?? wilted
                onBackyardAction?.({ type: 'discard-flower', source: { target: source, index } })
              }
            }} />
        })}
      </div>}
      <button className="resident-tag" aria-description={movable ? tucked ? 'Sleeping. Drag out of bed or press an arrow key to get up.'
        : bathPose ? 'In the bath. Drag out of the tub or press an arrow key to get out.'
        : swimming ? 'Swimming. Drag out of the pond or press an arrow key to get out.' : 'Tap to choose. Use the arrow keys to move.' : 'Tap to choose. Put down the tool or clip to move.'}
        onClick={() => onSelect(look.character)}
        onKeyDown={event => {
          const offsets: Record<string, Spot> = { ArrowLeft: { x: -16, y: 0 }, ArrowRight: { x: 16, y: 0 }, ArrowUp: { x: 0, y: -16 }, ArrowDown: { x: 0, y: 16 } }
          const offset = offsets[event.key]
          if (!offset || !movable || !frame.current) return
          event.preventDefault()
          follow.current = true
          if (tucked || seated || swimming || bathPose) {
            if (!event.repeat) onMove(look.character, position, null)
            return
          }
          const area = frame.current.parentElement!.getBoundingClientRect(), box = frame.current.getBoundingClientRect()
          const next = roomPosition(box.left - area.left + offset.x, box.top - area.top + offset.y, area, box)
          place(next, { x: area.left + next.x * (area.width - box.width) + box.width / 2,
            y: area.top + next.y * (area.height - box.height) + box.height - event.currentTarget.offsetHeight },
          { x: box.left + box.width / 2, y: box.bottom - event.currentTarget.offsetHeight })
        }}>{name}</button>
    </div>
  </div>
}

export function RoomResidents({ active, residents, looks, positions, movable, onSelect, onMove, picture, servings, sleepers = [], holdings, hugs, dances, onLetGoPlush, picnicHolder, onDropPicnic, onMoveVase, yardWatering, flowerTime = 0, onSweepGarden, onReleaseJar, jarOpening,
  backyard, backyardDropTargets = true, swingRider, swingMoving, pondSwimmers, bather, bathTemperature, towels, sockPuppets, draggingPuppet, onTakeOffPuppet, onTakeOffTowel, onBathRinse, onLiftFromSwing, onBackyardAction, friendPlays, ballReaction, dreams }: {
  active: CharacterId | null
  residents: CharacterId[]
  looks: Looks
  positions: HomeState['positions']
  movable: boolean
  onSelect: ResidentProps['onSelect']
  onMove: ResidentProps['onMove']
  // The live studio canvas, drawn for the selected friend in place of their plain picture.
  picture?: ResidentPicture
  servings?: Servings
  sleepers?: HomeState['sleepers']
  holdings?: Holdings
  hugs?: Hugs
  dances?: Dances
  onLetGoPlush?: LetGoPlush
  picnicHolder?: CharacterId
  onDropPicnic?: PicnicDrop
  onMoveVase?: VaseDrop
  yardWatering?: YardWatering | null
  flowerTime?: number
  onSweepGarden?: ResidentProps['onSweepGarden']
  onReleaseJar?: ResidentProps['onReleaseJar']
  jarOpening?: number
  backyard?: BackyardState
  backyardDropTargets?: boolean
  swingRider?: CharacterId | null
  swingMoving?: boolean
  pondSwimmers?: PondSwimmers
  bather?: CharacterId | null
  bathTemperature?: BathTemperature | null
  towels?: BathTowels
  sockPuppets?: SockPuppets
  draggingPuppet?: boolean
  onTakeOffPuppet?: (id: SockPuppet) => void
  onTakeOffTowel?: (id: BathTowelId) => void
  onBathRinse?: ResidentProps['onBathRinse']
  onLiftFromSwing?: () => void
  onBackyardAction?: ResidentProps['onBackyardAction']
  friendPlays?: FriendPlays
  ballReaction?: BallReaction | null
  dreams?: Partial<Record<CharacterId, DreamKind>>
}) {
  const pillows = [620, 796, 708]
  const vases = backyard ? yardVases(backyard) : []
  return <div className="room-residents">{CHARACTERS.filter(friend => residents.includes(friend.id)).map(friend => {
    const hairTowel = BATH_TOWEL_IDS.find(id => towels?.[id]?.recipient === friend.id && towels[id].area === 'hair')
    const bodyTowel = BATH_TOWEL_IDS.find(id => towels?.[id]?.recipient === friend.id && towels[id].area === 'body')
    const pose = bather === friend.id ? bathTemperature ?? 'still' : undefined
    const hands = sockPuppets ? puppetHands(sockPuppets, friend.id) : {}
    const vaseId = vases.findIndex(({ location }) => 'holder' in location && location.holder === friend.id)
    return <RoomResident key={friend.id} name={friend.name} selected={friend.id === active} movable={movable}
      position={positions?.[friend.id] ?? DEFAULT_POSITIONS[friend.id]} look={looks[friend.id]} onSelect={onSelect} onMove={onMove}
      picture={friend.id === active ? picture : undefined} serving={servings?.[friend.id]} pillow={pillows[sleepers.indexOf(friend.id)]}
      backyardHolding={backyard && (backyardDropTargets || backyard.jar?.friend === friend.id || backyard.bouquets[friend.id]?.left?.length || backyard.bouquets[friend.id]?.right?.length)
        ? { bouquets: backyard.bouquets[friend.id], jarSide: backyard.jar?.friend === friend.id ? backyard.jar.side : undefined,
          fireflies: backyard.fireflies, flowerTime, jarOpening } : undefined}
      swingRider={swingRider === friend.id} swingMoving={swingMoving} onLiftFromSwing={onLiftFromSwing} onBackyardAction={onBackyardAction}
      wateringCan={backyard?.wateringCan?.friend === friend.id ? backyard.wateringCan : undefined}
      yardWatering={yardWatering?.carrier?.friend === friend.id ? yardWatering : undefined}
      flowerTime={flowerTime} onSweepGarden={onSweepGarden} onReleaseJar={onReleaseJar}
      pondPosition={pondSwimmers?.[friend.id]} play={friendPlays?.[friend.id]} ballPose={ballReaction?.friend === friend.id ? ballReaction : undefined}
      bath={pose || hairTowel || bodyTowel ? { pose, hairTowel, bodyTowel, onTakeOffTowel } : undefined}
      puppets={hands.left || hands.right || draggingPuppet ? { hands, targets: Boolean(draggingPuppet), onTakeOff: onTakeOffPuppet } : undefined}
      onBathRinse={onBathRinse}
      onDropPicnic={picnicHolder === friend.id ? onDropPicnic : undefined}
      heldVase={onMoveVase && vaseId >= 0 ? { id: vaseId, vase: vases[vaseId], friend, onDrop: onMoveVase } : undefined}
      dream={dreams?.[friend.id]}
      holding={holdings?.[friend.id]} hugBeat={hugs?.[friend.id]} dance={dances?.[friend.id]} chosen={active} onLetGoPlush={onLetGoPlush} />
  })}</div>
}
