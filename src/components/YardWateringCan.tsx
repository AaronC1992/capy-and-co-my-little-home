import { useLayoutEffect, useRef } from 'react'
import { CHARACTERS } from '../game/model'
import type { BackyardAction, YardPaw, YardWatering } from '../game/backyard'
import { wateredGardenSlots } from '../game/garden'
import type { Spot } from '../game/model'
import { ShelfItem } from './ShelfItems'
import type { Carry } from './ShelfItems'

export function WateringCanShape() {
  return <g stroke="#608678" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
    <path d="M48 20q14-13 18-2 6 14-14 24l-3-6q13-6 12-14-1-5-10 0" fill="#96bba6" />
    <path d="M26 30 7 17 5 9 16 10l2 8 12 8" fill="#96bba6" />
    <path d="M20 27q1-6 8-8h18q7 2 8 9l-3 18H22Z" fill="#a8c8b0" />
    <ellipse cx="37" cy="20" rx="11" ry="3.5" fill="#638b7f" />
    <path d="M22 40q16 4 29-1l-1 7H23Z" fill="#81ab99" stroke="none" />
    <path d="M27 28q7-5 15-2" fill="none" stroke="#dcede0" strokeWidth="2" />
    <path d="M3 9q7-4 14 1l-1 4-12-1Z" fill="#e3c78e" stroke="#9b8560" strokeWidth="1.7" />
  </g>
}

export function waterDragPoint(carry: Carry, client = carry.client): Spot | null {
  const stage = carry.room.querySelector('.room-stage')
  if (!stage?.querySelector('.backyard-bed')) return null
  const box = stage.getBoundingClientRect()
  return { x: (client.x - box.left) / box.width * 1520, y: (client.y - box.top) / box.height * 520 }
}

export function SweepingWateringCan({ carry }: { carry: Carry }) {
  const point = waterDragPoint(carry)
  const pouring = point && wateredGardenSlots(point, point).length > 0
  const unit = carry.width / 70
  return <svg viewBox="0 0 70 54" style={{ overflow: 'visible' }} aria-hidden="true">
    {pouring ? <g transform={`translate(${carry.offset.x / unit - 8} ${carry.offset.y / unit - 28})`}>
      <g transform="rotate(-24 8 13)"><WateringCanShape /></g>
      <path className="backyard-water-stream" d="M6 13q-5 6-8 14m10-14q-1 7 0 16m2-16q4 7 6 13" fill="none"
        stroke="#99cdd8" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="2 5" />
    </g> : <WateringCanShape />}
  </svg>
}

export function HeldWateringCan({ name, paw, watering, onAction, onCarry }: {
  name: string; paw: YardPaw; watering?: YardWatering; onAction: (action: BackyardAction) => void
  onCarry?: (carry: Carry | null) => void
}) {
  const side = watering?.direction ?? paw.side
  const fur = CHARACTERS.find(friend => friend.id === paw.friend)!.fur
  const putDown = () => onAction({ type: 'set-down-can' })
  return <div className="held-water-layer" onPointerDown={event => event.stopPropagation()}>
    <ShelfItem id="held-watering-can" label={`Set down ${name}'s watering can`} base={[0, 0]}
      motion={{ left: paw.side === 'left' ? '29%' : '71%', top: '90%' }} active={null} enabled
      className="held-watering-can" onToggle={putDown} onUse={putDown}
      onCarry={onCarry} renderCarry={onCarry ? carry => <SweepingWateringCan carry={carry} /> : undefined}
      onDropTarget={(target, point) => {
        if (!target) return
        const resident = target.closest<HTMLElement>('[data-resident]')
        const friend = CHARACTERS.find(item => item.id === resident?.dataset.resident)?.id
        if (friend && resident) {
          const rect = resident.getBoundingClientRect()
          const side = point.x < rect.left + rect.width / 2 ? 'left' : 'right'
          onAction({ type: 'hold-can', target: { friend, side } })
        } else putDown()
      }}>
      <svg viewBox="0 0 70 50" aria-hidden="true">
        <g transform={side === 'right' ? 'translate(70 0) scale(-1 1)' : undefined}>
          {watering && <path data-held-water-arm="" fill="none" stroke={fur} strokeWidth="10" strokeLinecap="round" />}
          <g key={watering?.beat ?? 'standing'} className={watering ? 'held-water-tilt' : undefined}>
            <WateringCanShape />
            {watering && <ellipse cx="53" cy="24" rx="5.3" ry="4.5" fill={fur} stroke="#8b6955" strokeWidth="1" />}
            <circle data-held-water-spout="" cx="8" cy="13" r="1" opacity="0" />
          </g>
        </g>
      </svg>
    </ShelfItem>
  </div>
}

export function HeldWaterStream({ watering }: { watering: YardWatering }) {
  const stream = useRef<SVGPathElement>(null)
  const end = watering.end
  useLayoutEffect(() => {
    const path = stream.current
    const picture = path?.ownerSVGElement
    const stage = picture?.closest('.room-stage')
    if (!path || !picture || !stage) return
    const can = stage.querySelector<SVGSVGElement>('.room-resident .held-watering-can > svg')
    const spout = can?.querySelector<SVGCircleElement>('[data-held-water-spout]')
    const arm = can?.querySelector<SVGPathElement>('[data-held-water-arm]')
    const tilt = spout?.parentElement
    const roomMatrix = picture.getScreenCTM()
    const armMatrix = arm?.getScreenCTM()
    if (tilt instanceof SVGElement && roomMatrix && armMatrix) {
      const toRoom = roomMatrix.inverse().multiply(armMatrix)
      const nozzleAtRest = new DOMPoint(8, 13).matrixTransform(toRoom)
      const lift = Math.max(48, 31 + (nozzleAtRest.y - end.y + 15) / Math.hypot(toRoom.c, toRoom.d))
      tilt.style.setProperty('--held-water-lift', `-${lift}px`)
      const angle = -39 * Math.PI / 180
      const nozzleX = 53 - 45 * Math.cos(angle) + 11 * Math.sin(angle)
      const atTilt = new DOMPoint(nozzleX, 13).matrixTransform(toRoom)
      const aimX = end.x + (watering.direction === 'right' ? -16 : 16)
      const reach = (aimX - atTilt.x) / toRoom.a
      tilt.style.setProperty('--held-water-reach', `${Math.max(-65, Math.min(65, reach))}px`)
    }
    let frame = 0
    const followSpout = () => {
      const matrix = picture.getScreenCTM()
      const grip = spout?.getScreenCTM()
      if (matrix && grip && spout) {
        const start = new DOMPoint(spout.cx.baseVal.value, spout.cy.baseVal.value).matrixTransform(grip).matrixTransform(matrix.inverse())
        path.setAttribute('d', `M${start.x} ${start.y} Q${(start.x + end.x) / 2} ${start.y + 6} ${end.x} ${end.y}`)
        const armPosition = arm?.getScreenCTM()
        if (arm && armPosition) {
          const hand = new DOMPoint(53, 24).matrixTransform(grip).matrixTransform(armPosition.inverse())
          arm.setAttribute('d', `M53 24 Q${hand.x - 7} ${(hand.y + 24) / 2} ${hand.x} ${hand.y}`)
        }
      }
      frame = requestAnimationFrame(followSpout)
    }
    followSpout()
    return () => cancelAnimationFrame(frame)
  }, [end, watering.direction])

  return <svg className="held-yard-water" viewBox="0 0 1520 520" aria-hidden="true">
    <path ref={stream} className="backyard-water-stream" fill="none" stroke="#aee1e9" strokeWidth="3.8"
      strokeLinecap="round" strokeDasharray="2 6" />
    <g transform={`translate(${end.x} ${end.y})`} fill="none" stroke="#d5f4ed" strokeWidth="1.7" strokeLinecap="round">
      <ellipse rx="10" ry="3" /><path d="m-6-4-4-4m15 4 4-5" />
    </g>
  </svg>
}
