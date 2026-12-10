import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { PLUSHIE_LABELS, ROOM_PLUSHIES } from '../game/home'
import type { PlushieId, Plushies, RoomId } from '../game/home'
import { CHARACTERS } from '../game/model'
import type { Blush, CharacterId, Looks, Spot } from '../game/model'
import type { GraphicsQuality } from '../game/performance'
import { paintName } from '../game/sprayCans'
import type { SprayCan } from '../game/sprayCans'
import { CarriedHairTool, SinkBottle } from './CarriedHairTool'
import type { ShelfFlutter, WorkHair } from './CarriedHairTool'
import type { ShelfHairTool } from '../game/shelfHair'
import type { MakeupJob } from '../game/makeupApply'
import { POLISHES } from '../game/nails'
import type { Polish } from '../game/nails'
import { PlushIcon } from './Plushies'
import { BEAUTY, COLOR_CADDY, PolishBottle, ShampooBottle, SoapBar } from './BathroomRoom'
import { CarriedMakeup, MakeupApplied } from './CarriedMakeup'
import type { ApplyMakeup, MakeupCompletion } from './CarriedMakeup'
import { makeupLabel, MakeupToolIcon } from './Makeup'
import { Icon } from './Icon'
import { revealInRoom, roomViewOf, trackRoomEdge } from './RoomView'

const STORAGE_TOOLS = [
  { id: 'grow', label: 'Grow', x: 104 },
  { id: 'curl', label: 'Curl', x: 154 },
  { id: 'crimp', label: 'Crimp', x: 204 },
  { id: 'blower', label: 'Blow-dry', x: 254 },
] as const
const VANITY_TOOLS = [
  { id: 'brush', label: 'Brush', x: 836 },
  { id: 'comb', label: 'Comb', x: 888 },
  { id: 'snip', label: 'Scissors', x: 940 },
] as const
export type ShelfToolId = typeof STORAGE_TOOLS[number]['id'] | typeof VANITY_TOOLS[number]['id'] | 'wash' | 'soap-bar' | 'shampoo'
// The vanity mirror, a press target for the updo picker.
const MIRROR = { x: 965, y: 73, width: 133, height: 161 }
const pressBox = ({ x, y, width, height }: { x: number; y: number; width: number; height: number }): CSSProperties =>
  ({ left: `${x / 1520 * 100}%`, top: `${y / 520 * 100}%`, width: `${width / 1520 * 100}%`, height: `${height / 520 * 100}%` })

export interface Carry {
  id: number
  pointerType: string
  room: HTMLElement
  start: Spot
  client: Spot
  moved: boolean
  offset: Spot
  width: number
  height: number
  stop: () => void
  pausePanning: (paused: boolean) => void
}

// A tool can also be let go of anywhere in the room (`onDrop`, with its base in picture units) instead of being used on a friend.
// `onLetGo` instead hears every carry that moved, with the friend it ended on (or null), for things a friend can hold.
export function ShelfItem({ id, label, base: [x, y], active, enabled = active !== null, onUse, onToggle, onDrop, onDropTarget, onLetGo, onSettle, onDragChange, onCarry, pressed, className, motion, dropZone, dropUses = true, children, renderCarry }: {
  id: string; label: string; base: [number, number]; active: CharacterId | null
  children: ReactNode; enabled?: boolean; pressed?: boolean; renderCarry?: (carry: Carry) => ReactNode
  className?: string; motion?: CSSProperties; onDrop?: (base: Spot, recipient: CharacterId | null, target: Element | null, client: Spot) => void
  onLetGo?: (recipient: CharacterId | null) => void; onSettle?: () => void
  onDropTarget?: (target: Element | null, point: Spot) => void
  onDragChange?: (dragging: boolean) => void
  onCarry?: (carry: Carry | null) => void
  dropZone?: string
  // Hands-on tools finish their work while held on a friend, so letting go on one must not use them up; only the keyboard path does.
  dropUses?: boolean
} & ({ onUse: (recipient: CharacterId) => void; onToggle?: (point?: Spot) => void } | { onUse?: never; onToggle: (point?: Spot) => void })) {
  const held = useRef<Carry | null>(null)
  const [preview, setPreview] = useState<Carry | null>(null)
  useEffect(() => () => { held.current?.stop() }, [])

  function putBack() {
    if (held.current?.moved) {
      onDragChange?.(false)
      onCarry?.(null)
    }
    held.current?.stop()
    held.current = null
    setPreview(null)
  }

  const holding = !!preview
  useEffect(() => {
    if (!holding) return
    const hide = () => { if (document.hidden) putBack() }
    window.addEventListener('blur', putBack)
    document.addEventListener('visibilitychange', hide)
    return () => { window.removeEventListener('blur', putBack); document.removeEventListener('visibilitychange', hide) }
  }, [holding])

  function pickUp(event: PointerEvent<HTMLButtonElement>) {
    if (!enabled || held.current || !event.isPrimary || event.button !== 0) return
    const button = event.currentTarget, view = roomViewOf(button)
    if (!view) return
    const box = button.getBoundingClientRect(), start = { x: event.clientX, y: event.clientY }
    button.focus({ preventScroll: true })
    button.setPointerCapture(event.pointerId)
    // A reachable drop target or an in-progress makeup application should stay put at the room's edge.
    let panningPaused = false
    const canPan = ({ x, y }: Spot) => !panningPaused && (!!onCarry || !onDropTarget || !document.elementFromPoint(x, y)?.closest('[data-drop-zone]'))
    const carry = { id: event.pointerId, pointerType: event.pointerType, room: view, start, client: start, moved: false, offset: { x: start.x - box.left, y: start.y - box.top },
      pausePanning: (paused: boolean) => { panningPaused = paused },
      width: box.width, height: box.height, stop: trackRoomEdge(view, () => held.current, () => {
        if (onCarry && held.current?.moved) {
          onCarry(held.current)
          setPreview({ ...held.current })
        }
      }, canPan) }
    held.current = carry
    setPreview(carry)
  }

  function drop(event: PointerEvent<HTMLButtonElement>) {
    const carry = held.current
    if (!carry || carry.id !== event.pointerId) return
    // Capture delivers pointerup to the shelf button, not the painted friend under the pointer.
    const hit = document.elementFromPoint(event.clientX, event.clientY)
    const target = hit?.closest<HTMLElement>('.room-resident')
    const recipient = target && roomViewOf(target) === carry.room
      ? CHARACTERS.find(friend => friend.id === target.dataset.resident) : undefined
    const stock = event.currentTarget.closest<HTMLElement>('.shelf-stock')
    if (carry.moved) onCarry?.({ ...carry, client: { x: event.clientX, y: event.clientY } })
    putBack()
    if (onDropTarget && carry.moved) onDropTarget(roomViewOf(hit) === carry.room ? hit : null, { x: event.clientX, y: event.clientY })
    else if (onLetGo) { if (carry.moved) onLetGo(recipient?.id ?? null) }
    else if (onDrop && carry.moved) {
      const view = carry.room.getBoundingClientRect(), shelf = stock?.getBoundingClientRect()
      const inside = event.clientX >= view.left && event.clientX <= view.right && event.clientY >= view.top && event.clientY <= view.bottom
      // The carried can's base, in the picture's own 1520-wide units; letting go outside the room puts it back.
      if (shelf && inside) {
        const unit = shelf.width / 1520
        onDrop({ x: (event.clientX - carry.offset.x + carry.width / 2 - shelf.left) / unit, y: (event.clientY - carry.offset.y + carry.height - shelf.top) / unit },
          recipient?.id ?? null, roomViewOf(hit) === carry.room ? hit : null, { x: event.clientX, y: event.clientY })
      }
    } else if (onToggle && !carry.moved && hit === event.currentTarget && Math.hypot(event.clientX - carry.start.x, event.clientY - carry.start.y) < 6) {
      onToggle({ x: event.clientX, y: event.clientY })
    } else if (recipient && dropUses) onUse?.(recipient.id)
  }

  return <>
    <button type="button" className={className ? `shelf-item ${className}` : 'shelf-item'} data-item={id} data-held={!!preview} data-drop-zone={dropZone}
      style={{ left: `${x / 1520 * 100}%`, top: `${y / 520 * 100}%`, ...motion }} disabled={!enabled}
      aria-label={label} aria-pressed={pressed}
      onAnimationEnd={event => { if (event.target === event.currentTarget && event.animationName === 'can-fall') onSettle?.() }}
      onPointerDown={pickUp}
      onPointerMove={event => {
        if (held.current?.id !== event.pointerId) return
        const client = { x: event.clientX, y: event.clientY }
        const carry = { ...held.current, client, moved: held.current.moved || Math.hypot(client.x - held.current.start.x, client.y - held.current.start.y) >= 6 }
        if (carry.moved && !held.current.moved) onDragChange?.(true)
        held.current = carry
        setPreview(carry)
        if (carry.moved) onCarry?.(carry)
      }}
      onPointerUp={drop}
      onLostPointerCapture={event => { if (held.current?.id === event.pointerId) putBack() }}
      onPointerCancel={event => { if (held.current?.id === event.pointerId) putBack() }}
      onKeyDown={event => { if (event.key === 'Escape' && held.current) putBack() }}
      onClick={event => {
        // Keyboard and assistive activation use the item's tap action.
        if (event.detail !== 0 || !enabled || held.current) return
        if (active) revealInRoom(roomViewOf(event.currentTarget)?.querySelector('.room-resident[data-selected="true"]') ?? null)
        if (onToggle) onToggle()
        else if (active) onUse?.(active)
      }}>{children}</button>
    {preview && createPortal(<div aria-hidden="true" className="carried-item" style={{ left: preview.client.x - preview.offset.x,
      top: preview.client.y - preview.offset.y, width: preview.width }}>{preview.moved && renderCarry ? renderCarry(preview) : children}</div>, document.body)}
  </>
}

const PLUSH_REST: Record<PlushieId, [number, number]> = { bear: [531, 349], bunny: [1492, 384], 'sleepy-capy': [597, 316] }

export function RoomPlushies({ room, active, held, onTake }: {
  room: RoomId; active: CharacterId | null; held: Plushies; onTake: (plush: PlushieId, recipient: CharacterId) => void
}) {
  const toys = ROOM_PLUSHIES[room]
  if (!toys.length) return null
  return <div className={room === 'bedroom' ? 'shelf-stock pillow-toy' : 'shelf-stock'} role="group" aria-label="Plushies">
    {toys.map(plush => held[plush] ? null : <ShelfItem key={plush} id={`plush-${plush}`} label={PLUSHIE_LABELS[plush]} base={PLUSH_REST[plush]} active={active}
      className={`plush-slot plush-slot-${plush}`} onUse={recipient => onTake(plush, recipient)}><PlushIcon plush={plush} /></ShelfItem>)}
  </div>
}

export function BathSupplies({ active, onWork, onFlutter, looks, graphics, fps, onToggle, heldTool, onOpenSprays, onOpenUpdos, makeupJob, polish, blush, onOpenMakeup, onMakeup, onUseMakeup, onPaintNails, onBlush }: {
  active: CharacterId | null; onWork: WorkHair; onFlutter: (value: ShelfFlutter) => void
  looks: Looks; graphics: GraphicsQuality; fps: number
  onToggle: (tool: ShelfToolId) => void; heldTool: ShelfToolId | null; onOpenSprays: () => void; onOpenUpdos: () => void
  // The beauty cabinet: the makeup tool taken out of the case, the polish in the bottle (the remover when null), and the blush the brush is loaded with.
  makeupJob: MakeupJob | null; polish: Polish | null; blush: Blush
  onOpenMakeup: () => void; onMakeup: ApplyMakeup
  onUseMakeup: (recipient: CharacterId) => void; onPaintNails: (recipient: CharacterId) => void; onBlush: (recipient: CharacterId) => void
}) {
  const [makeupDone, setMakeupDone] = useState<MakeupCompletion | null>(null)
  useEffect(() => {
    if (!makeupDone) return
    const timer = window.setTimeout(() => setMakeupDone(null), 760)
    return () => window.clearTimeout(timer)
  }, [makeupDone])
  const carryTool = (tool: ShelfHairTool, art: ReactNode, flat = false) => (carry: Carry) =>
    <CarriedHairTool tool={tool} flat={flat} room={carry.room} client={carry.client} touch={carry.pointerType === 'touch'} looks={looks} graphics={graphics} fps={fps}
      onWork={onWork} onFlutter={onFlutter}>{art}</CarriedHairTool>
  return <div className="shelf-stock bath-supplies" role="group" aria-label="Bath supplies">
    {makeupDone && <MakeupApplied {...makeupDone} />}
    <div className="storage-shelf" role="group" aria-label="Storage shelf">
      {STORAGE_TOOLS.map(({ id, label, x }) => {
        const art = <Icon name={id} size={24} style={{ height: 'auto', color: '#705f52' }} />
        return <ShelfItem key={id} id={id} label={label} base={[x, 231]} active={active}
          onToggle={() => onToggle(id)} pressed={heldTool === id} renderCarry={carryTool(id, art)}>{art}</ShelfItem>
      })}
      <button type="button" className="wardrobe-door color-dispenser" aria-label="Color spray cans" aria-haspopup="dialog" onClick={onOpenSprays} style={pressBox(COLOR_CADDY)} />
    </div>
    <div className="beauty-cabinet" role="group" aria-label="Beauty cabinet">
      <button type="button" className="wardrobe-door color-dispenser" aria-label="Makeup case" aria-haspopup="dialog" onClick={onOpenMakeup} style={pressBox(BEAUTY.makeupCase)} />
      <ShelfItem id="blush-brush" label="Blush brush" base={[...BEAUTY.blushDish]} active={active} className="beauty-slot blush-slot" onUse={onBlush}>
        <MakeupToolIcon job={{ kind: 'apply', slot: 'blush', item: blush }} />
      </ShelfItem>
      <ShelfItem id="polish-bottle" label={polish ? `${polish} nail polish` : 'Polish remover'} base={[...BEAUTY.bottleDish]} active={active}
        className="beauty-slot polish-slot" onUse={onPaintNails}><PolishBottle color={polish && POLISHES[polish]} /></ShelfItem>
      {makeupJob && <ShelfItem id="makeup-tool" label={makeupLabel(makeupJob)} base={[...BEAUTY.toolDish]} active={active} className="beauty-slot"
        dropUses={false} onUse={onUseMakeup} renderCarry={carry => <CarriedMakeup job={makeupJob} room={carry.room} client={carry.client}
          touch={carry.pointerType === 'touch'} looks={looks} fps={fps} onApply={onMakeup} onComplete={setMakeupDone} onContact={carry.pausePanning} />}>
        <MakeupToolIcon job={makeupJob} /></ShelfItem>}
    </div>
    <button type="button" className="wardrobe-door updo-mirror" aria-label="Mirror: updos and hair ties" aria-haspopup="dialog" onClick={onOpenUpdos} style={pressBox(MIRROR)} />
    <div className="vanity-tools" role="group" aria-label="Styling tools by the sink">
      {VANITY_TOOLS.map(({ id, label, x }) => {
        const art = <Icon name={id} size={24} style={{ height: 'auto', color: '#705f52' }} />
        return <ShelfItem key={id} id={id} label={label} base={[x, 234]} active={active}
          onToggle={() => onToggle(id)} pressed={heldTool === id} renderCarry={carryTool(id, art)}>{art}</ShelfItem>
      })}
    </div>
    <ShelfItem id="soap-bar" label="Soap bar" base={[738, 281]} active={active} enabled className="bath-soap-slot"
      onToggle={() => onToggle('soap-bar')} pressed={heldTool === 'soap-bar'}
      renderCarry={carry => <div className="carried-bath-soap" style={{ left: carry.offset.x, top: carry.offset.y }}>
        {carryTool('soap', <SoapBar />, true)(carry)}
      </div>}><SoapBar /></ShelfItem>
    <ShelfItem id="wash" label="Water spray bottle" base={[916, 295]} active={active} onToggle={() => onToggle('wash')} pressed={heldTool === 'wash'}
      renderCarry={carryTool('wash', <SinkBottle />)}>
      <SinkBottle />
    </ShelfItem>
    <ShelfItem id="shampoo" label="Shampoo" base={[1366, 260]} active={active} onToggle={() => onToggle('shampoo')} pressed={heldTool === 'shampoo'}
      renderCarry={carryTool('soap', <ShampooBottle />)}><ShampooBottle /></ShelfItem>
  </div>
}

// Cans from the caddy fall to the floor, and stay wherever the player lets go of them. Their layer sits above the
// friends so a can is never hidden behind (or blocked by) someone standing in front of the cabinet.
export function SprayCans({ cans, active, held, looks, graphics, fps, onWork, onFlutter, onToggle, onDrop, onSettle }: {
  cans: readonly SprayCan[]; active: CharacterId | null; held: number | null
  looks: Looks; graphics: GraphicsQuality; fps: number; onWork: WorkHair; onFlutter: (value: ShelfFlutter) => void
  onToggle: (can: SprayCan) => void; onDrop: (id: number, base: Spot) => void; onSettle: (id: number) => void
}) {
  return <div className="shelf-stock bath-supplies spray-cans" role="group" aria-label="Spray cans">
    {cans.map(can => {
      const art = <Icon name="color" paint={can.paint} size={24} style={{ height: 'auto', color: '#705f52' }} />
      const falling = can.fall > 0
      const motion = falling ? {
        '--fall': can.fall, '--shift': can.shift, '--tilt': `${can.id % 2 ? 18 : -18}deg`,
        '--fall-time': `${Math.min(.8, .22 + Math.sqrt(can.fall) * .022).toFixed(2)}s`,
      } as CSSProperties : undefined
      return <ShelfItem key={`${can.id}-${can.drops}`} id={`color-${can.id}`} label={`${paintName(can.paint)} spray can`} base={[can.x, can.y]}
        active={active} className={falling ? 'spray-can falling' : 'spray-can'} motion={motion} pressed={held === can.id}
        onToggle={() => onToggle(can)} onDrop={base => onDrop(can.id, base)} onSettle={() => onSettle(can.id)}
        renderCarry={carry => <CarriedHairTool tool="color" paint={can.paint} room={carry.room} client={carry.client} looks={looks}
          graphics={graphics} fps={fps} onWork={onWork} onFlutter={onFlutter}>{art}</CarriedHairTool>}>{art}</ShelfItem>
    })}
  </div>
}
