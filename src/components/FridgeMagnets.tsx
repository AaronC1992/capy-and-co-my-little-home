import { useLayoutEffect, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { COLD_DOORS, LETTER_MAGNETS, MAGNET_INSET, MAGNET_SIZE, magnetsWithMoves } from '../game/fridgeMagnets'
import type { Compartment, MagnetPlacement } from '../game/fridgeMagnets'
import type { Spot } from '../game/model'
import { playArea } from './DiscoveryPlay'
import { LetterMagnetArt } from './LetterMagnetArt'
import { roomViewOf } from './RoomView'
import { ShelfItem } from './ShelfItems'

const ARROWS: Record<string, Spot | undefined> = {
  ArrowLeft: { x: -8, y: 0 }, ArrowRight: { x: 8, y: 0 }, ArrowUp: { x: 0, y: -8 }, ArrowDown: { x: 0, y: 8 },
}

export function FridgeMagnets({ open, moves, onPlace, onPlay }: {
  open: Compartment | null; moves: readonly MagnetPlacement[]
  onPlace: (magnet: MagnetPlacement) => void; onPlay: () => void
}) {
  const boards = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<number | null>(null)
  const magnets = magnetsWithMoves(moves)
  useLayoutEffect(() => {
    if (pendingFocus.current === null) return
    boards.current?.querySelector<HTMLElement>(`[data-item="letter-magnet-${pendingFocus.current}"]`)?.focus({ preventScroll: true })
    pendingFocus.current = null
  }, [moves])

  function drop(magnet: MagnetPlacement, target: Element | null, point: Spot) {
    const door = target?.closest<HTMLElement>('[data-magnet-door]')?.dataset.magnetDoor
    if ((door !== 'fridge' && door !== 'freezer') || door === open) return
    const matrix = roomViewOf(target)?.querySelector<SVGSVGElement>('.salon-room')?.getScreenCTM()
    if (!matrix) return
    const { x, y } = new DOMPoint(point.x, point.y).matrixTransform(matrix.inverse())
    onPlace({ id: magnet.id, door, x, y })
    onPlay()
  }

  function nudge(event: KeyboardEvent, magnet: MagnetPlacement) {
    const offset = ARROWS[event.key]
    if (!offset || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const next = { ...magnet, x: magnet.x + offset.x, y: magnet.y + offset.y }
    const bounds = COLD_DOORS[magnet.door]
    const otherDoor = magnet.door === 'fridge' ? 'freezer' : 'fridge'
    const crossesSeam = magnet.door === 'fridge' ? next.y < bounds.y + MAGNET_INSET
      : next.y > bounds.y + bounds.height - MAGNET_INSET
    if (crossesSeam && open !== otherDoor) {
      const other = COLD_DOORS[otherDoor]
      next.door = otherDoor
      next.y = otherDoor === 'freezer' ? other.y + other.height - MAGNET_INSET : other.y + MAGNET_INSET
      pendingFocus.current = magnet.id
    }
    onPlace(next)
  }

  return <div ref={boards} role="group" aria-label="Letter magnets" aria-description="Drag the magnets or use arrow keys to move them.">
    {(['freezer', 'fridge'] as const).map(door => {
      const { x, y, width, height } = COLD_DOORS[door]
      return <div key={door} className="cold-magnet-board" data-magnet-door={door} data-open={open === door}
        style={playArea([x, y, width, height])}>
        {magnets.filter(magnet => magnet.door === door).map(magnet => <span key={magnet.id} onKeyDown={event => nudge(event, magnet)}>
          <ShelfItem id={`letter-magnet-${magnet.id}`} label={`Letter ${LETTER_MAGNETS[magnet.id]} magnet`}
            base={[magnet.x, magnet.y]} active={null} enabled={open !== door} className="fridge-letter-magnet"
            motion={{ left: `${(magnet.x - x) / width * 100}%`, top: `${(magnet.y - y) / height * 100}%`,
              width: `max(28px, ${MAGNET_SIZE / width * 100}%)` }}
            onToggle={onPlay} onDropTarget={(target, point) => drop(magnet, target, point)}>
            <svg viewBox="-16 -16 32 32" aria-hidden="true">
              <LetterMagnetArt letter={LETTER_MAGNETS[magnet.id]} color={magnet.id} />
            </svg>
          </ShelfItem>
        </span>)}
      </div>
    })}
  </div>
}
