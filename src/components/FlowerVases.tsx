import { useId, useRef } from 'react'
import { VASE_SHAPES, YARD_LIMIT, vaseOpening, vaseTarget, yardVases } from '../game/backyard'
import type { BackyardState, FlowerVase, VaseTarget, YardWatering } from '../game/backyard'
import { flowerGrownAt, flowerWilted } from '../game/garden'
import type { RoomId } from '../game/home'
import { CHARACTERS } from '../game/model'
import type { CharacterId, Spot } from '../game/model'
import { FlowerBundle, wiltedFlowerAtPoint } from './BackyardArt'
import { ShelfItem } from './ShelfItems'
import { WateringCanShape } from './YardWateringCan'

export type VaseDrop = (id: number, position: Spot, recipient: CharacterId | null) => void

const CERAMICS = [
  { body: 'M27 59h24l-3 10q15 10 10 18-3 5-19 5t-19-6q-4-7 10-17Z', rim: 12, fill: '#d5e4d5', edge: '#779c8e', shine: 'M28 81q0-5 6-8' },
  { body: 'M28 62h22v6c18 3 23 20 7 23q-18 5-36 0C5 87 10 71 28 68Z', rim: 11, fill: '#eab6a0', edge: '#aa7969', shine: 'M20 82q1-6 9-9m-3 15q13 4 26 0' },
  { body: 'M30 49h18v11c0 7 10 10 9 23q0 9-12 9H33q-12 0-12-9c-1-13 9-16 9-23Z', rim: 9, fill: '#a9ccdc', edge: '#668c9e', shine: 'M30 68q-5 9-4 16m23-5v6' },
  { body: 'M24 56l8 4h20l-3 10q7 6 7 16l-3 6H25l-3-6q0-10 7-16Z', rim: 13, fill: '#d6bdda', edge: '#927aa1', shine: 'M31 74q-4 5-3 11m4 3h14', handle: 'M51 65c25-7 26 19 5 19' },
  { body: 'M18 55q4 4 8 0 5 5 10 0 4 5 9 0 5 4 9 0l4 1-5 16q2 9-5 14v6H30v-6q-7-5-5-14Z', rim: 20, fill: '#bacc9c', edge: '#82956e', shine: 'M29 65q0 13 6 16m12-15q0 8-4 13' },
] as const

export function vaseAt(element: Element | null): VaseTarget | undefined {
  const item = element?.closest<HTMLElement>('[data-drop-zone="yard-vase"]')?.dataset.item
  return item ? vaseTarget(Number(item.slice('flower-vase-'.length))) : undefined
}

function vaseLabel(id: number, vase: FlowerVase) {
  return `${VASE_SHAPES[id]}, ${vase.flowers.length} of ${YARD_LIMIT} flowers, ${vase.water ? 'with water' : 'empty of water'}`
}

function VaseArt({ id, vase, pouring, friend, time }: {
  id: number; vase: FlowerVase; pouring?: boolean; friend?: typeof CHARACTERS[number]; time: number
}) {
  const shape = CERAMICS[id]
  const clip = useId()
  const neck = vaseOpening(id, { x: 0, y: 96 }).y
  return <svg viewBox="0 0 78 96" aria-hidden="true">
    <defs><clipPath id={clip}><path d={shape.body} /></clipPath></defs>
    {!friend && <ellipse cx="39" cy="92" rx="24" ry="3.5" fill="#596e5b" opacity=".18" />}
    {'handle' in shape && <path d={shape.handle} fill="none" stroke={shape.edge} strokeWidth="4" strokeLinecap="round" />}
    <path d={shape.body} fill={shape.fill} stroke={shape.edge} strokeWidth="2" strokeLinejoin="round" />
    {vase.water && <path d="M9 77q30-9 60 0v17H9Z" fill="#82bacb" opacity=".65" clipPath={`url(#${clip})`} />}
    <ellipse cx="39" cy={neck} rx={shape.rim} ry="3.6" fill={vase.water ? '#a4d0d5' : shape.fill} stroke={shape.edge} strokeWidth="1.8" />
    <g transform={`translate(39 ${neck + 1}) scale(.85)`}><FlowerBundle flowers={vase.flowers} time={time} /></g>
    <path d={shape.shine} fill="none" stroke="#fff6dd" strokeWidth="2" strokeLinecap="round" opacity=".85" />
    {friend && <g>
      <path d="M64 73q-10-8-14-2-4 7 6 12 7 4 11-4" fill={friend.fur} stroke="#89664e" strokeWidth="1.5" />
      <path d="M56 73q-3 1-3 4m7-2q-3 2-2 5" fill="none" stroke={friend.light} strokeWidth="1.4" strokeLinecap="round" />
    </g>}
    {pouring && <g className="backyard-watering">
      <g transform="translate(41 3) scale(.58)"><g className="backyard-can-tilt"><WateringCanShape /></g></g>
      <path className="backyard-water-stream" d={`M42 16q-9 14-4 ${neck - 17}m7-${neck - 18}q-5 14-4 ${neck - 18}`}
        fill="none" stroke="#8fc6d6" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="2 5" />
    </g>}
  </svg>
}

export function RoomVases({ yard, room, time, onDrop, onTap, watering }: {
  yard: BackyardState; room: RoomId; time: number; onDrop: VaseDrop
  onTap: (id: number, position: Spot, wilted?: number) => void; watering?: YardWatering | null
}) {
  return <div className={room === 'backyard' ? 'yard-vases' : 'shelf-stock room-vases'}>{yardVases(yard).map((vase, id) => {
    const location = vase.location
    if (!('room' in location) || location.room !== room) return null
    const { position } = location
    const pour = watering?.target === vaseTarget(id) && !watering.carrier && watering
    return <ShelfItem key={id} id={`flower-vase-${id}`} label={vaseLabel(id, vase)} base={[position.x, position.y]}
      active={null} enabled className="yard-vase" dropZone="yard-vase" onDrop={(point, friend) => onDrop(id, point, friend)}
      onToggle={point => {
        const container = point ? document.elementFromPoint(point.x, point.y) : null
        const wilted = wiltedFlowerAtPoint(container, point) ?? vase.flowers.findIndex(flower => flowerWilted(flowerGrownAt(flower), time))
        onTap(id, position, wilted < 0 ? undefined : wilted)
      }}>
      <VaseArt key={pour ? pour.beat : 'resting'} id={id} vase={vase} pouring={!!pour} time={time} />
    </ShelfItem>
  })}</div>
}

export function HeldFlowerVase({ id, vase, friend, time, onDrop, onWilt }: {
  id: number; vase: FlowerVase; friend: typeof CHARACTERS[number]; time: number; onDrop: VaseDrop; onWilt: (index: number) => void
}) {
  const grip = useRef<HTMLDivElement>(null)

  function setDown(point?: Spot, target?: Element | null) {
    const stage = grip.current?.closest('.room-stage')
    const owner = grip.current?.closest('.room-resident')
    if (!stage || !owner || (point && !target) || target?.closest('.room-resident') === owner) return
    const resident = target?.closest<HTMLElement>('.room-resident')?.dataset.resident
    const bounds = stage.getBoundingClientRect()
    const body = owner.getBoundingClientRect()
    const unit = bounds.width / 1520
    const feet = owner.querySelector('.resident-tag')?.getBoundingClientRect().top ?? body.bottom
    const beside = body.left - 37 * unit > bounds.left ? body.left - 37 * unit : body.right + 37 * unit
    const client = point ?? { x: beside, y: feet }
    onDrop(id, { x: (client.x - bounds.left) / unit, y: (client.y - bounds.top) / unit + (point ? 30 : 0) },
      CHARACTERS.find(character => character.id === resident)?.id ?? null)
  }

  return <div ref={grip} className="held-vase-layer" onPointerDown={event => event.stopPropagation()}>
    <ShelfItem id={`flower-vase-${id}`} label={`Set down ${friend.name}'s ${vaseLabel(id, vase).toLowerCase()}`}
      base={[0, 0]} motion={{ left: '17%', top: '87%' }} active={null} enabled className="held-flower-vase" dropZone="yard-vase"
      onToggle={point => {
        const wilted = wiltedFlowerAtPoint(grip.current, point)
        if (wilted === undefined) setDown()
        else onWilt(wilted)
      }} onUse={() => setDown()} onDropTarget={(target, point) => setDown(point, target)}
      renderCarry={() => <VaseArt id={id} vase={vase} time={time} />}>
      <VaseArt id={id} vase={vase} friend={friend} time={time} />
    </ShelfItem>
  </div>
}
