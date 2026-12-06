import { BAKE_RECIPES, FIRST_RECIPE, INGREDIENTS, recipeIngredients } from '../game/kitchen'
import type { Baking, Ingredient, Recipe } from '../game/kitchen'
import { BakedArt, BakedShape, IngredientArt } from './KitchenServing'
import { revealInRoom } from './RoomView'
import { ShelfItem } from './ShelfItems'

const RECIPES = Object.keys(BAKE_RECIPES) as Recipe[]
const SHELF = [
  ['flour', 256, 198], ['sugar', 315, 198], ['egg', 373, 198],
  ['butter', 368, 251], ['chocolate', 413, 251],
] as const

export function BowlArt({ full = false }: { full?: boolean }) {
  return <svg viewBox="0 0 82 55" aria-hidden="true">
    <ellipse cx="41" cy="47" rx="34" ry="5" fill="#8a644f" opacity=".25" />
    <path d="M7 18h68q-4 21-23 29H30Q12 41 7 18Z" fill="#c695ae" stroke="#866277" strokeWidth="2.6" />
    <ellipse cx="41" cy="17" rx="34" ry="10" fill={full ? '#ffe0a7' : '#e7c7d5'} stroke="#866277" strokeWidth="2.6" />
    {full && <path d="M22 17q8-5 20-4t17 5q-8 4-19 1" fill="none" stroke="#dba875" strokeWidth="2" strokeLinecap="round" />}
    <path d="M17 31q19 9 48 0" fill="none" stroke="#e5b9cc" strokeWidth="3" strokeLinecap="round" />
  </svg>
}

export function OvenArt({ phase, recipe }: { phase: Baking['phase']; recipe: Recipe }) {
  return <svg viewBox="0 0 144 94" aria-hidden="true">
    <rect x="0" y="0" width="144" height="94" rx="8" fill="#d69a7f" stroke="#af755e" strokeWidth="2" />
    {[19, 39, 105, 125].map(x => <circle key={x} cx={x} cy="13" r="4.4" fill="#fff0d5" stroke="#a47c60" strokeWidth="1.4" />)}
    <rect x="61" y="9" width="22" height="8" rx="4" fill={phase === 'prep' ? '#8d6c60' : phase === 'baking' ? '#ffdb90' : '#d8e9ae'} />
    <rect x="13" y="28" width="118" height="55" rx="8" fill="#74544b" />
    {phase !== 'prep' && <g>
      <rect className="oven-glow" x="21" y="34" width="102" height="42" rx="5" fill="#f9ba71" />
      <path d="M22 73h100" stroke="#bc825e" strokeWidth="2" />
      <g transform="translate(72 62) scale(.73)"><g className="oven-rising"><BakedShape recipe={recipe} /></g></g>
      <path className="oven-heat" d="M43 61q-4-5 0-11t0-10m55 21q-4-5 0-11t0-10" stroke="#fff2c8" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>}
    <g className="oven-door">
      <path d="M13 78V33q0-5 5-5h108q5 0 5 5v45q0 5-5 5H18q-5 0-5-5Z M21 39v32q0 5 5 5h92q5 0 5-5V39q0-5-5-5H26q-5 0-5 5Z" fill="#ad7861" fillRule="evenodd" />
      {phase === 'prep' ? <><rect x="21" y="34" width="102" height="42" rx="5" fill="#68736a" /><path d="m35 70 23-29h13L49 70Zm22 0 24-29h6L64 70Z" fill="#aab4a3" /></> : null}
      <path d="M25 31h94" stroke="#ffe5be" strokeWidth="5" strokeLinecap="round" />
    </g>
  </svg>
}

export function BakingStation({ baking, selected, onPick, onAdd, onChoose, onOven }: {
  baking?: Baking
  selected: Ingredient | null
  onPick: (ingredient: Ingredient) => void
  onAdd: (ingredient: Ingredient) => void
  onChoose: (recipe: Recipe) => void
  onOven: () => void
}) {
  const recipe = baking?.recipe ?? FIRST_RECIPE
  const phase = baking?.phase ?? 'prep'
  const added = baking?.ingredients ?? []
  const needed = recipeIngredients(recipe)
  const loaded = added.length === needed.length
  const featured = needed.find(ingredient => ingredient === 'strawberry' || ingredient === 'blueberries' || ingredient === 'banana')
  const addLabel = selected ? `Add ${INGREDIENTS[selected].label} to the baking bowl` : 'Baking bowl'
  const ovenLabel = phase === 'baking' ? 'Oven baking' : phase === 'ready' ? `Take out ${BAKE_RECIPES[recipe].label}` : 'Start oven'

  function pantryItem(ingredient: Ingredient, base: [number, number], label: string) {
    return <ShelfItem key={ingredient} id={`baking-${ingredient}`} label={label} base={base} active={null} enabled
      className="baking-ingredient" pressed={selected === ingredient} onToggle={() => onPick(ingredient)}
      onDropTarget={target => { if (target?.closest('[data-drop-zone="baking"]')) onAdd(ingredient) }}>
      <IngredientArt ingredient={ingredient} />
    </ShelfItem>
  }

  return <div className="baking-station" role="group" aria-label="Baking station">
    <div className="baking-work-area" aria-hidden="true" />
    <button type="button" className="baking-shortcut" aria-label="Go to baking area" onClick={event => {
      revealInRoom(event.currentTarget.parentElement?.querySelector('.baking-work-area') ?? null)
    }}><BakedArt recipe="cake" /><span>Bake</span></button>
    {SHELF.map(([item, x, y]) => pantryItem(item, [x, y], INGREDIENTS[item].label))}
    {featured && pantryItem(featured, [414, 198], `${INGREDIENTS[featured].label} for baking`)}
    <button type="button" className="baking-bowl" data-drop-zone="baking" data-selected={!!selected && phase === 'prep' && needed.includes(selected)}
      aria-label={addLabel} onClick={() => { if (selected) onAdd(selected) }}><BowlArt full={added.length > 0} /></button>
    <button type="button" className="baking-oven" aria-label={ovenLabel} aria-disabled={phase === 'baking'} data-oven-phase={phase} data-loaded={loaded}
      onClick={onOven}><OvenArt phase={phase} recipe={recipe} />
      {phase !== 'prep' && <span className="oven-status" aria-hidden="true">{phase === 'baking' ? 'Baking…' : 'Ready!'}</span>}
    </button>
    <div className="baking-book" role="group" aria-label="Baking recipes">
      <div className="baking-recipes">{RECIPES.map(item => <button key={item} type="button" aria-label={BAKE_RECIPES[item].label}
        aria-pressed={recipe === item} disabled={phase !== 'prep'} onClick={() => onChoose(item)}><BakedArt recipe={item} /></button>)}</div>
      <div className="baking-checklist" role="list" aria-label={`Ingredients for ${BAKE_RECIPES[recipe].label}`}>
        {needed.map(item => <span key={item} role="listitem" data-added={added.includes(item)}
          aria-label={`${INGREDIENTS[item].label}${added.includes(item) ? ' added' : ''}`}><IngredientArt ingredient={item} /></span>)}
      </div>
    </div>
  </div>
}
