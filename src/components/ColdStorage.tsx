import type { CSSProperties } from 'react'
import { INGREDIENTS, bakingOnly, canPlate } from '../game/kitchen'
import type { Ingredient } from '../game/kitchen'
import { COLD_DOORS } from '../game/fridgeMagnets'
import type { Compartment, MagnetPlacement } from '../game/fridgeMagnets'
import { FridgeMagnets } from './FridgeMagnets'
import { IngredientArt } from './KitchenServing'
import { ShelfItem } from './ShelfItems'
import { useTouchTap } from './useTouchTap'

const STOCK: Record<Compartment, readonly [Ingredient, number, number][]> = {
  fridge: [
    ['milk', 883, 250], ['water', 945, 250], ['egg', 1007, 250],
    ['butter', 883, 296], ['strawberry', 945, 296], ['blueberries', 1007, 296],
    ['grapes', 883, 342], ['watermelon', 945, 342], ['cucumber', 1007, 342],
    ['carrot', 883, 387],
  ],
  freezer: [
    ['ice', 876, 193], ['frozen-blueberries', 929, 193], ['frozen-strawberries', 982, 193], ['frozen-mango', 1035, 193],
  ],
}

export function ColdStorageArt() {
  return <g>
    <ellipse cx="967" cy="420" rx="113" ry="8" fill="#6a7162" opacity=".18" />
    <path d="M864 405h210v13h-13l-3-8H879l-3 8h-12Z" fill="#777966" />
    <rect x="849" y="119" width="241" height="291" rx="18" fill="#8aa79a" stroke="#699089" strokeWidth="2.5" />
    <rect x="858" y="128" width="222" height="71" rx="8" fill="#abd2d5" stroke="#587c85" strokeWidth="2.2" />
    <rect x="858" y="206" width="222" height="193" rx="8" fill="#c2dad0" stroke="#688c85" strokeWidth="2.2" />
    <path d="M869 135h164l24 58H866Zm0 77h169l24 181H866Z" fill="#f0fbec" opacity=".52" />
    <path d="M867 194h203m-203 57h203m-203 46h203m-203 46h203m-203 45h203" stroke="#80a8a6" strokeWidth="4" />
    <path d="M869 192h196m-196 57h196m-196 46h196m-196 46h196m-196 45h196" stroke="#eef8ec" strokeWidth="2.2" />
    <g className="cold-door cold-freezer-door">
      <rect {...COLD_DOORS.freezer} rx="16" fill="#add0ca" stroke="#709a90" strokeWidth="2" />
      <path d="M860 142q0-13 13-13h190" fill="none" stroke="#e2f0dd" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="870" y="168" width="46" height="9" rx="4.5" fill="#7d9280" stroke="#607b72" />
    </g>
    <g className="cold-door cold-fridge-door">
      <rect {...COLD_DOORS.fridge} rx="16" fill="#b3cbb2" stroke="#7c9b86" strokeWidth="2" />
      <path d="M860 232q0-18 16-18h189" fill="none" stroke="#e3ecd2" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="870" y="229" width="9" height="48" rx="4.5" fill="#748976" stroke="#607b72" />
      <path d="M872 384h31m-31 7h31" stroke="#95ad94" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  </g>
}

function ColdDoorButton({ compartment, expanded, toggle }: {
  compartment: Compartment; expanded: boolean; toggle: () => void
}) {
  const tap = useTouchTap(toggle)
  const { x, y, width, height } = COLD_DOORS[compartment]
  const style = {
    right: `${(1520 - x - width) / 15.2}%`, top: `${y / 5.2}%`, height: `${height / 5.2}%`, '--cold-door-width': `${width / 15.2}%`,
  } as CSSProperties
  return <button type="button" className={`cold-door-button cold-${compartment}-button`}
    aria-label={`${expanded ? 'Close' : 'Open'} ${compartment}`} aria-expanded={expanded} style={style} data-magnet-door={compartment} {...tap} />
}

export function ColdStorage({ open, selected, onOpen, onPick, onDrop, magnets, onMoveMagnet, onPlayMagnet }: {
  open: Compartment | null
  selected: Ingredient | null
  onOpen: (compartment: Compartment) => void
  onPick: (ingredient: Ingredient) => void
  onDrop: (ingredient: Ingredient, target: Element | null) => void
  magnets: readonly MagnetPlacement[]
  onMoveMagnet: (magnet: MagnetPlacement) => void
  onPlayMagnet: () => void
}) {
  return <div className="cold-storage" data-open={open ?? 'closed'} role="group" aria-label="Cold ingredients">
    <div className="cold-storage-location" aria-hidden="true" />
    <ColdDoorButton compartment="freezer" expanded={open === 'freezer'} toggle={() => onOpen('freezer')} />
    <ColdDoorButton compartment="fridge" expanded={open === 'fridge'} toggle={() => onOpen('fridge')} />
    <FridgeMagnets open={open} moves={magnets} onPlace={onMoveMagnet} onPlay={onPlayMagnet} />
    {open && <div role="group" aria-label={open === 'fridge' ? 'Fridge shelves' : 'Freezer shelf'}>
      {STOCK[open].map(([ingredient, x, y]) => <ShelfItem key={ingredient} id={`ingredient-${ingredient}`} label={INGREDIENTS[ingredient].label}
        className={`kitchen-ingredient cold-ingredient${canPlate(ingredient) ? ' platable' : bakingOnly(ingredient) ? ' baking-only' : ''}`} base={[x, y]} active={null} enabled pressed={selected === ingredient}
        onToggle={() => onPick(ingredient)} onDropTarget={target => onDrop(ingredient, target)}><IngredientArt ingredient={ingredient} /></ShelfItem>)}
    </div>}
  </div>
}
