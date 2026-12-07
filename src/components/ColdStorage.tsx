import { INGREDIENTS, bakingOnly, canPlate } from '../game/kitchen'
import type { Ingredient } from '../game/kitchen'
import { IngredientArt } from './KitchenServing'
import { ShelfItem } from './ShelfItems'

export type Compartment = 'fridge' | 'freezer'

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

function Snowflake({ x, y }: { x: number; y: number }) {
  return <path d="M0-7V7m-6-10 12 6m0-6-12 6" transform={`translate(${x} ${y})`} fill="none" stroke="#4b7984" strokeWidth="1.9" strokeLinecap="round" />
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
      <rect x="851" y="121" width="235" height="80" rx="16" fill="#add0ca" stroke="#709a90" strokeWidth="2" />
      <path d="M860 142q0-13 13-13h190" fill="none" stroke="#e2f0dd" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="870" y="168" width="46" height="9" rx="4.5" fill="#7d9280" stroke="#607b72" />
      <circle cx="1055" cy="150" r="13" fill="#e7f4ea" /><Snowflake x={1055} y={150} />
    </g>
    <g className="cold-door cold-fridge-door">
      <rect x="851" y="204" width="235" height="203" rx="16" fill="#b3cbb2" stroke="#7c9b86" strokeWidth="2" />
      <path d="M860 232q0-18 16-18h189" fill="none" stroke="#e3ecd2" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="870" y="229" width="9" height="48" rx="4.5" fill="#748976" stroke="#607b72" />
      <g transform="translate(977 246) rotate(7)">
        <rect width="47" height="38" rx="4" fill="#fff4da" stroke="#a7b09a" /><circle cx="24" cy="2" r="4" fill="#d58d81" />
        <path d="M9 27q7-10 14-3 8-13 15 3Z" fill="#a4b58b" /><circle cx="31" cy="13" r="4" fill="#f2c37b" />
      </g>
      <path d="M872 384h31m-31 7h31" stroke="#95ad94" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  </g>
}

export function ColdStorage({ open, selected, onOpen, onPick, onDrop }: {
  open: Compartment | null
  selected: Ingredient | null
  onOpen: (compartment: Compartment) => void
  onPick: (ingredient: Ingredient) => void
  onDrop: (ingredient: Ingredient, target: Element | null) => void
}) {
  return <div className="cold-storage" data-open={open ?? 'closed'} role="group" aria-label="Cold ingredients">
    <div className="cold-storage-location" aria-hidden="true" />
    {(['freezer', 'fridge'] as const).map(compartment => <button key={compartment} type="button"
      className={`cold-door-button cold-${compartment}-button`} aria-label={`${open === compartment ? 'Close' : 'Open'} ${compartment === 'fridge' ? 'fridge' : 'freezer'}`}
      aria-expanded={open === compartment} onClick={() => onOpen(compartment)}>
      {open === compartment && <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#eaf4df" stroke="#779384" /><path d="m9 7 5 5-5 5" fill="none" stroke="#547163" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
    </button>)}
    {open && <div role="group" aria-label={open === 'fridge' ? 'Fridge shelves' : 'Freezer shelf'}>
      {STOCK[open].map(([ingredient, x, y]) => <ShelfItem key={ingredient} id={`ingredient-${ingredient}`} label={INGREDIENTS[ingredient].label}
        className={`kitchen-ingredient cold-ingredient${canPlate(ingredient) ? ' platable' : bakingOnly(ingredient) ? ' baking-only' : ''}`} base={[x, y]} active={null} enabled pressed={selected === ingredient}
        onToggle={() => onPick(ingredient)} onDropTarget={target => onDrop(ingredient, target)}><IngredientArt ingredient={ingredient} /></ShelfItem>)}
    </div>}
  </div>
}
