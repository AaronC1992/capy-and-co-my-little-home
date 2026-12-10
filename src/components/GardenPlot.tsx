import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import type { YardWatering } from '../game/backyard'
import { bloomGrownAt, bloomSlot, flowerWilted, GARDEN_FLOWERS, GARDEN_PLANTS, GARDEN_PLOT } from '../game/garden'
import type { FlowerId, GardenBloom } from '../game/garden'
import type { Spot } from '../game/model'
import { FlowerBundle, FlowerHead } from './BackyardArt'
import { roomViewOf, trackRoomEdge } from './RoomView'
import { WateringCanShape } from './YardWateringCan'

type FlowerPull = { slot: number; stretch: Spot; snapped: boolean }
type FlowerGrip = FlowerPull & { pointer: number; start: Spot; client: Spot; unit: number; wilted: boolean; stop: () => void }
const LOOSE_FLOWER_WIDTH = 54
const LOOSE_FLOWER_HEIGHT = 62
const BLOOM_IN_LOOSE_FLOWER = 20
const PULL_DISTANCE = 29

export function LooseFlowerArt({ flower, grownAt, time }: { flower: FlowerId; grownAt?: number; time?: number }) {
  return <svg viewBox="-27 -50 54 62" aria-hidden="true">
    <FlowerBundle flowers={[grownAt === undefined ? flower : { flower, grownAt }]} time={time} />
  </svg>
}

export function GardenPlotArt({ blooms, water, pull, time = 0 }: {
  blooms: readonly GardenBloom[]; water?: YardWatering | null; pull?: FlowerPull | null; time?: number
}) {
  const waterX = (water?.end.x ?? GARDEN_PLOT.x) - GARDEN_PLOT.x
  const planted = new Map(blooms.map(bloom => [bloomSlot(bloom), bloomGrownAt(bloom)]))
  return <svg viewBox="0 0 354 122" aria-hidden="true">
    <ellipse cx="177" cy="114" rx="171" ry="7" fill="#69815f" opacity=".23" />
    <path d="M11 95h332l-8 18H19Z" fill="#c89871" stroke="#90684e" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M20 105h313m-277 4h33m24-6h44m53 7h28m41-8h26" fill="none" stroke="#bb8966" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M7 98 19 78h316l12 20v5H7Z" fill="#e5bc92" stroke="#956f55" strokeWidth="2.3" strokeLinejoin="round" />
    <path d="M17 97l8-14q152-4 304 0l8 14Z" fill={blooms.length ? '#946d51' : '#ad8061'} />
    <path d="M8 98h338" fill="none" stroke="#fae1b8" strokeWidth="1.6" />
    <circle cx="25" cy="108" r="1.5" fill="#9e775e" /><circle cx="329" cy="108" r="1.5" fill="#9e775e" />
    {GARDEN_PLANTS.map(([flower, x, soil, height], slot) => {
      const pulled = pull?.slot === slot ? pull : null
      const blooming = planted.has(slot) && !pulled?.snapped
      const wilted = blooming && flowerWilted(planted.get(slot), time)
      const dx = wilted ? 8 : pulled?.stretch.x ?? 0
      const dy = wilted ? 9 : pulled?.stretch.y ?? 0
      const tip = -height + dy
      const scale = soil < 89 ? .91 : .76
      return <g key={slot} transform={`translate(${x} ${soil})`} data-plot-flower={flower} data-flower-slot={slot} data-grown={blooming} data-wilted={wilted || undefined}>
        <g className={blooming && !wilted ? 'backyard-growing-plant' : undefined}>
          {blooming ? <>
            <path d={`M0 0Q${dx * .35 + (slot % 2 ? 4 : -4)} ${tip * .5} ${dx} ${tip}`} fill="none" stroke="#648a5e" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M0-8q-9 0-12-9 8 0 12 7m0-4q6-10 12-8-1 8-12 10" transform={`translate(${dx * .45} ${dy * .5})`}
              fill="#91ad6f" stroke="#75945e" strokeWidth="1" />
            <g transform={`translate(${dx} ${tip}) rotate(${wilted ? 52 : 0}) scale(${scale})`}><FlowerHead flower={flower} /></g>
          </> : <>
            <path d="M0 0v-12m0 8q-6-1-8-6 5-1 8 4m0-1q3-7 8-6-1 5-8 7" fill="#97ad72" stroke="#759259" strokeWidth="1.5" strokeLinecap="round" />
            <ellipse cy="-14" rx="2.7" ry="3.9" fill={GARDEN_FLOWERS[flower].petal} stroke="#9b8968" strokeWidth=".9" />
          </>}
        </g>
        {pulled?.snapped && <path className="yard-flower-snap" d="M-9-17l-5-4m14 3v-7m9 8 5-4" stroke="#fff2c5" strokeWidth="2.2" strokeLinecap="round" />}
      </g>
    })}
    {water && !water.carrier && <g key={water.beat} transform={`translate(${waterX} 0)`}>
      <g className="backyard-watering">
        <g transform="translate(-5 17) scale(.75)"><g className="backyard-can-tilt"><WateringCanShape /></g></g>
        <path className="backyard-water-stream" d="M-1 36q-10 18-20 41m22-39q-6 19-8 48m10-47q1 19 9 41" fill="none" stroke="#aedbe0" strokeWidth="2.7" strokeLinecap="round" strokeDasharray="2 5" />
      </g>
    </g>}
  </svg>
}

export function GardenPlot({ blooms, time, water, canPicked, onWater, onSnap, onPick, onWilted }: {
  blooms: readonly GardenBloom[]; time: number; water: YardWatering | null; canPicked: boolean
  onWater: (x?: number) => void; onSnap: () => void; onWilted: (slot: number) => void
  onPick: (slot: number, position: Spot, target: Element | null, client: Spot) => void
}) {
  const held = useRef<FlowerGrip | null>(null)
  const [pull, setPull] = useState<FlowerGrip | null>(null)
  useEffect(() => () => held.current?.stop(), [])

  function reset() {
    held.current?.stop()
    held.current = null
    setPull(null)
  }

  function grab(event: PointerEvent<HTMLButtonElement>) {
    if (canPicked || held.current || !event.isPrimary || event.button !== 0) return
    const button = event.currentTarget
    const view = roomViewOf(button)
    if (!view) return
    const box = button.getBoundingClientRect()
    const unit = box.width / GARDEN_PLOT.width
    const start = { x: event.clientX, y: event.clientY }
    const localX = (start.x - box.left) / unit, localY = (start.y - box.top) / unit
    let picked: GardenBloom | undefined
    let nearest = 25
    for (const bloom of blooms) {
      const [, x, soil, height] = GARDEN_PLANTS[bloomSlot(bloom)]
      const wilted = flowerWilted(bloomGrownAt(bloom), time)
      const distance = Math.hypot(x + (wilted ? 8 : 0) - localX, soil - height + (wilted ? 9 : 0) - localY)
      if (distance <= nearest) {
        picked = bloom
        nearest = distance
      }
    }
    if (picked === undefined) return
    button.setPointerCapture(event.pointerId)
    const grip = { pointer: event.pointerId, start, client: start, slot: bloomSlot(picked), snapped: false,
      wilted: flowerWilted(bloomGrownAt(picked), time), stretch: { x: 0, y: 0 }, unit,
      stop: trackRoomEdge(view, () => held.current, undefined, () => held.current?.snapped === true) }
    held.current = grip
    setPull(grip)
  }

  function tug(event: PointerEvent<HTMLButtonElement>) {
    const grip = held.current
    if (!grip || grip.pointer !== event.pointerId || grip.wilted) return
    const client = { x: event.clientX, y: event.clientY }
    const dx = client.x - grip.start.x, dy = client.y - grip.start.y
    const distance = Math.hypot(dx, dy)
    const threshold = Math.max(16, PULL_DISTANCE * grip.unit)
    const snapped = grip.snapped || distance >= threshold
    if (snapped && !grip.snapped) onSnap()
    const resistance = Math.min(1, distance / threshold) * .75
    const next = { ...grip, client, snapped, stretch: { x: dx / grip.unit * resistance, y: dy / grip.unit * resistance } }
    held.current = next
    setPull(next)
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    const grip = held.current
    if (!grip || grip.pointer !== event.pointerId) return
    reset()
    if (grip.wilted && Math.hypot(event.clientX - grip.start.x, event.clientY - grip.start.y) < 10) {
      onWilted(grip.slot)
      return
    }
    const stage = event.currentTarget.closest('.room-stage')
    if (!grip.snapped || !stage) return
    const bounds = stage.getBoundingClientRect()
    const client = { x: event.clientX, y: event.clientY }
    const unit = bounds.width / 1520
    const hit = document.elementFromPoint(client.x, client.y)
    onPick(grip.slot, {
      x: (client.x - bounds.left) / unit,
      y: (client.y - bounds.top) / unit + LOOSE_FLOWER_HEIGHT - BLOOM_IN_LOOSE_FLOWER,
    }, roomViewOf(hit) === roomViewOf(stage) ? hit : null, client)
  }

  function cancel(event: PointerEvent<HTMLButtonElement>) {
    if (held.current?.pointer === event.pointerId) reset()
  }

  const { x, y, width, height } = GARDEN_PLOT
  const flower = pull?.snapped ? GARDEN_PLANTS[pull.slot][0] : null
  return <>
    <button type="button" className="backyard-control backyard-bed" style={{ left: `${x / 15.2}%`, top: `${y / 5.2}%`,
      width: `${width / 15.2}%`, height: `${height / 5.2}%` }}
      data-blooming={blooms.length > 0} data-flower-count={blooms.length}
      data-flower-pull={pull && !pull.wilted ? pull.snapped ? 'snapped' : 'stretching' : undefined}
      data-can-picked={canPicked} data-watering={water !== null} data-drop-zone="backyard-bed"
      aria-label={canPicked ? 'Water the flower garden' : 'Flower garden'}
      aria-description={blooms.length > 0 && !canPicked ? 'Press the up arrow to pick a flower.' : undefined}
      onPointerDown={grab} onPointerMove={tug} onPointerUp={release}
      onPointerCancel={cancel} onLostPointerCapture={cancel} onClick={event => {
        if (!canPicked) return
        const box = event.currentTarget.getBoundingClientRect()
        const drySlot = GARDEN_PLANTS.findIndex((_, slot) => !blooms.some(bloom => bloomSlot(bloom) === slot))
        onWater(event.detail ? x + (event.clientX - box.left) / box.width * width
          : drySlot < 0 ? undefined : x + GARDEN_PLANTS[drySlot][1])
      }}
      onKeyDown={event => {
        if (event.key === 'Escape') reset()
        const bloom = blooms.at(-1)
        if (event.key !== 'ArrowUp' || bloom === undefined || canPicked) return
        event.preventDefault()
        const slot = bloomSlot(bloom)
        if (flowerWilted(bloomGrownAt(bloom), time)) {
          onWilted(slot)
          return
        }
        onSnap()
        onPick(slot, { x: x + GARDEN_PLANTS[slot][1], y: 422 }, null, { x: 0, y: 0 })
      }}>
      <GardenPlotArt blooms={blooms} water={water} pull={pull} time={time} />
    </button>
    {pull && flower && createPortal(<div className="carried-item" data-yanked-flower={flower} aria-hidden="true" style={{
      left: pull.client.x - LOOSE_FLOWER_WIDTH * pull.unit / 2, top: pull.client.y - BLOOM_IN_LOOSE_FLOWER * pull.unit,
      width: LOOSE_FLOWER_WIDTH * pull.unit,
    }}><LooseFlowerArt flower={flower} /></div>, document.body)}
  </>
}
