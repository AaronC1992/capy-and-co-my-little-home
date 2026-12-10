import { useId, useRef } from 'react'
import type { CSSProperties } from 'react'
import type { CharacterId, Spot } from '../game/model'
import { CHARACTERS } from '../game/model'
import { isPortionedBake, servingName } from '../game/kitchen'
import { PICNIC_FLOOR } from '../game/picnic'
import type { Picnic, PicnicDrop } from '../game/picnic'
import type { RoomId } from '../game/home'
import { BakedPlatter } from './BakedPlatter'
import { playArea } from './DiscoveryPlay'
import { PreparedArt } from './KitchenServing'
import { ShelfItem } from './ShelfItems'

function HamperArt({ open = false, packed = false }: { open?: boolean; packed?: boolean }) {
  const pattern = useId()
  return <svg viewBox="0 0 104 83" data-hamper-open={open} aria-hidden="true">
    <defs>
      <pattern id={pattern} width="16" height="10" patternUnits="userSpaceOnUse">
        <rect width="16" height="10" fill="#d7a96f" />
        <path d="M0 3h16M0 8h16M4 0v3m8 0v5m-8 0v2" stroke="#a3764f" strokeWidth="1.15" />
        <path d="M1 1h5m3 4h5M1 9h6" stroke="#f2cc93" strokeWidth="1.1" strokeLinecap="round" />
      </pattern>
    </defs>
    <ellipse cx="52" cy="77" rx="44" ry="5" fill="#664b3a" opacity=".18" />
    <path d="M27 39q1-28 25-28t25 28" fill="none" stroke="#8f603f" strokeWidth="7" strokeLinecap="round" />
    <path d="M27 35q2-24 25-24t25 24" fill="none" stroke="#dca86d" strokeWidth="3.4" strokeLinecap="round" />
    <path d="M10 45 18 69q2 8 11 9h46q9-1 11-9l8-24Z" fill={`url(#${pattern})`} stroke="#8f6548" strokeWidth="2.6" />
    <path d="M21 70q31 8 62 0" fill="none" stroke="#efc488" strokeWidth="2" />
    <ellipse cx="52" cy="45" rx="42" ry="11" fill="#985b52" stroke="#8f6548" strokeWidth="2" />
    <path d="M14 45q38 16 76 0v6q-38 16-76 0Z" fill="#f4d3c1" />
    <path d="M17 47q35 13 70 0m-57 5v6m14-3v6m16-6v6m14-9v6" fill="none" stroke="#c77d77" strokeWidth="2" />
    {open && <path d="M17 44q-4-6 1-12m57 8q5-7 8-17" fill="none" stroke="#8f603f" strokeWidth="3" strokeLinecap="round" />}
    <g className="picnic-hamper-lid">
      <path d="M9 43q0-10 12-13 32-9 63 0 11 3 11 13-3 9-43 9T9 43Z" fill={`url(#${pattern})`} stroke="#8f6548" strokeWidth="2.5" />
      <path d="M13 41q39 12 78 0M19 32q33-7 66 0" fill="none" stroke="#f1c58b" strokeWidth="2" />
      <path d="M29 29q-5 9-3 20m48-20q5 9 3 20" stroke="#936447" strokeWidth="4" fill="none" />
      <rect x="47" y="44" width="10" height="10" rx="2" fill={packed ? '#f5d695' : '#dfb873'} stroke="#9b6d47" strokeWidth="1.6" />
      <path d="M50 48h4" stroke="#fff0c5" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  </svg>
}

function Blanket() {
  const check = useId()
  return <svg className="picnic-blanket" viewBox="0 0 330 105" aria-hidden="true" preserveAspectRatio="none">
    <defs>
      <pattern id={check} width="26" height="26" patternUnits="userSpaceOnUse">
        <rect width="26" height="26" fill="#fff0db" />
        <path d="M6.5 0v26M0 6.5h26" stroke="#d98582" strokeWidth="13" opacity=".66" />
      </pattern>
    </defs>
    <path d="M25 8h280l22 85H3Z" fill="#65483b" opacity=".15" transform="translate(0 5)" />
    <path d="M26 5h278l21 86H5Z" fill={`url(#${check})`} stroke="#b47e6c" strokeWidth="2" strokeLinejoin="round" />
    <path d="M18 84h294m-282-72h270" fill="none" stroke="#fff3de" strokeWidth="2" opacity=".8" />
    <path d={Array.from({ length: 34 }, (_, i) => `M${9 + i * 9.45} 92l-1 7`).join(' ')}
      fill="none" stroke="#f3d3b1" strokeWidth="3" strokeLinecap="round" />
  </svg>
}

export function PicnicBasket({ picnic, room, active, onDrop, onToggle, onServe }: {
  picnic: Picnic; room: RoomId; active: CharacterId | null; onDrop: PicnicDrop
  onToggle: () => void; onServe: (id: number, recipient: CharacterId, piece?: number) => void
}) {
  const { location, contents } = picnic
  if ('holder' in location || location.room !== room) return null
  const { position: { x, y }, open } = location
  const center = x + (x > 760 ? -195 : 195)
  const bottom = Math.min(515, Math.max(PICNIC_FLOOR[room] + 90, y + 36))
  const top = Math.max(PICNIC_FLOOR[room], bottom - 102)
  return <div className="shelf-stock picnic-stock" role="group" aria-label="Picnic basket and blanket">
    {open && <>
      <div className="picnic-blanket-area" style={playArea([center - 165, top, 330, bottom - top])}><Blanket /></div>
      <div className="picnic-spread" role="group" aria-label="Picnic food and drinks">
        {contents.map(({ id, snack }, i) => {
          const row = Math.floor(i / 5)
          const inRow = Math.min(5, contents.length - row * 5)
          const spotX = center + (i % 5 - (inRow - 1) / 2) * 58
          const spotY = contents.length <= 5 ? bottom - 20 : row ? bottom - 7 : top + 46
          const base: [number, number] = [spotX, spotY]
          return <div key={id} className="picnic-place" style={{ '--picnic-slide': `calc(${(x - spotX) / 520} * 100cqh)`, '--picnic-delay': (i * 32) + 'ms' } as CSSProperties}>
            {isPortionedBake(snack) ? <BakedPlatter compact id={`picnic-${id}`} snack={snack} base={base} active={active}
              onServe={(friend, piece) => onServe(id, friend, piece)} />
              : <ShelfItem id={`picnic-${id}`} label={`Share ${servingName(snack).toLowerCase()}`} base={base}
                active={active} enabled={active !== null} className={snack.kind === 'drink' ? 'picnic-drink' : 'picnic-serving'}
                onToggle={() => { if (active) onServe(id, active) }} onUse={friend => onServe(id, friend)}><PreparedArt snack={snack} /></ShelfItem>}
          </div>
        })}
      </div>
    </>}
    <ShelfItem id="picnic-basket" label={open ? 'Close picnic basket' : 'Open picnic basket'} base={[x, y]} active={null} enabled
      className="picnic-basket" dropZone="picnic-basket" pressed={open} onToggle={onToggle} onDrop={onDrop}
      renderCarry={() => <HamperArt packed={contents.length > 0} />}><HamperArt open={open} packed={contents.length > 0} /></ShelfItem>
  </div>
}

export function HeldPicnicBasket({ name, onDrop }: { name: string; onDrop: PicnicDrop }) {
  const grip = useRef<HTMLDivElement>(null)

  function setDown(point?: Spot, target?: Element | null) {
    const layer = grip.current
    const stage = layer?.closest('.room-stage')
    const owner = layer?.closest<HTMLElement>('.room-resident')
    if (!stage || !owner || (point && !target)) return
    const recipient = target?.closest<HTMLElement>('.room-resident')?.dataset.resident
    if (recipient && recipient === owner.dataset.resident) return
    const room = stage.getBoundingClientRect()
    const body = owner.getBoundingClientRect()
    const feet = owner.querySelector('.resident-tag')?.getBoundingClientRect().top ?? body.bottom
    const unit = room.width / 1520
    const beside = body.right + 49 * unit < room.right - 44 * unit ? body.right + 49 * unit : body.left - 49 * unit
    const client = point ?? { x: beside, y: feet }
    onDrop({ x: (client.x - room.left) / unit, y: (client.y - room.top) / unit + (point ? 23 : 10) },
      CHARACTERS.find(friend => friend.id === recipient)?.id ?? null)
  }

  return <div ref={grip} className="held-picnic-layer" onPointerDown={event => event.stopPropagation()}>
    <ShelfItem id="held-picnic-basket" label={`Set down ${name}'s picnic basket`} base={[0, 0]} motion={{ left: '82%', top: '80%' }}
      active={null} enabled className="held-picnic-basket" dropZone="picnic-basket" onToggle={() => setDown()} onUse={() => setDown()}
      onDropTarget={(target, point) => setDown(point, target)}><HamperArt /></ShelfItem>
  </div>
}
