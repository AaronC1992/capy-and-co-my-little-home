import { BAKING_TOOL_LABELS } from '../game/bakingTools'
import { bakedPieces } from '../game/kitchen'
import type { PortionedBake } from '../game/kitchen'
import type { CharacterId, Spot } from '../game/model'
import { BakedPieceArt, BakedPlatterArt } from './KitchenServing'
import { ShelfItem } from './ShelfItems'

export function BakedPlatter({ id, snack, base, active, onServe, onMove, compact = false }: {
  id: string; snack: PortionedBake; base: [number, number]; active: CharacterId | null
  onServe: (recipient: CharacterId, piece: number) => void
  onMove?: (position: Spot, target: Element | null) => void
  compact?: boolean
}) {
  const [x, y] = base
  const column = compact ? 16 : 23
  const rows = compact ? [37, 14] : [46, 21]
  const name = snack.cookieShape ? BAKING_TOOL_LABELS[snack.cookieShape].replace(' cutter', '')
    : snack.muffinStamp ? 'Sunshine muffin' : snack.recipe === 'cookies' ? 'Cookie' : 'Muffin'
  return <div role="group" aria-label={`Platter of ${snack.recipe}`}>
    <ShelfItem id={id} label={`Move platter of ${snack.recipe}`} base={base} active={null} enabled={!!onMove} className="baked-serving-platter"
      onToggle={() => {}} onDrop={onMove ? (position, _, target) => onMove(position, target) : undefined}>
      <BakedPlatterArt />
    </ShelfItem>
    {bakedPieces(snack).map(piece => <ShelfItem key={piece} id={`${id}-piece-${piece}`} label={`${name} ${piece + 1}`}
      base={[x + (piece % 2 ? column : -column), y - rows[piece < 2 ? 0 : 1]]} active={active} enabled={active !== null}
      className="baked-serving-piece" onToggle={() => { if (active) onServe(active, piece) }} onUse={recipient => onServe(recipient, piece)}>
      <BakedPieceArt snack={snack} piece={piece} />
    </ShelfItem>)}
  </div>
}
