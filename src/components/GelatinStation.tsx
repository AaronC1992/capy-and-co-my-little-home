import { canAddToJelly, canChillJelly, INGREDIENTS, jellyFruit } from '../game/kitchen'
import type { BakingAddition, GelatinBatch } from '../game/kitchen'
import { PlayTarget } from './DiscoveryPlay'
import { IngredientArt } from './KitchenServing'
import { ShelfItem } from './ShelfItems'

const CHILL_ZONE = '[data-discovery-zone="chill-jelly"]'

export function GelatinMold({ batch }: { batch?: GelatinBatch }) {
  const fruit = batch?.ingredients.find(jellyFruit)
  const ingredients = batch?.ingredients ?? []
  const filled = ingredients.includes('water')
  return <svg viewBox="0 0 80 51" aria-hidden="true">
    <ellipse cx="40" cy="43" rx="34" ry="5" fill="#745c47" opacity=".18" />
    <g stroke="#8f847b" strokeLinejoin="round" strokeWidth="2">
      <path d="M8 23q32-16 64 0l-7 16q-4 7-25 7t-25-7Z" fill="#bfbbb4" />
      <ellipse cx="40" cy="23" rx="33" ry="12" fill="#ede1cf" />
      <ellipse cx="40" cy="23" rx="27" ry="8" fill={filled ? fruit ? INGREDIENTS[fruit].color : ingredients.includes('gelatin') ? '#dd89aa' : '#91bdc8' : '#aba49d'} />
      <path d="M35 25l2-8h6l3 8q-5 3-11 0Z" fill="#d9d5c8" />
      <path d="m19 33 4 6m12-4 1 7m9-7-1 7m15-9-3 6" fill="none" stroke="#ece1d1" strokeLinecap="round" />
    </g>
    {batch?.ingredients.includes('gelatin') && !filled && <path d="M19 25q7-8 15 1Zm30 1q6-8 13-2Z" fill="#df8da7" />}
    {batch?.phase === 'ready' && <path d="m64 2 1.6 5.4L71 9l-5.4 1.4L64 16l-1.6-5.6L57 9l5.4-1.6Z" fill="#fff3ba" stroke="#ba965d" />}
  </svg>
}

export function GelatinStation({ batch, fridgeOpen, selection, onAdd, onChill, onCollect }: {
  batch?: GelatinBatch
  fridgeOpen: boolean
  selection: BakingAddition | null
  onAdd: (addition: BakingAddition) => void
  onChill: () => void
  onCollect: () => void
}) {
  const chilling = batch?.phase === 'chilling'
  const ready = batch?.phase === 'ready'
  const inFridge = chilling || ready
  const canChill = canChillJelly(batch)
  const accepts = !!selection && canAddToJelly(batch, selection.ingredient)
  return <div className="gelatin-station" data-can-chill={canChill} role="group" aria-label="Jelly station">
    {fridgeOpen && canChill && <PlayTarget box={[913, 344, 77, 43]} className="gelatin-fridge-spot"
      label="Chill jelly on the fridge shelf" dropZone="chill-jelly" onTap={onChill} />}
    {(!inFridge || fridgeOpen) && <ShelfItem id="gelatin-mold" base={inFridge ? [951, 387] : [1190, 232]} className={`gelatin-mold${chilling ? ' gelatin-chilling' : ''}`}
      label={ready ? 'Take out wobbly jelly' : chilling ? 'Jelly chilling' : canChill ? 'Jelly mold ready to chill' : 'Jelly mold'}
      active={null} enabled={!chilling} pressed={accepts || undefined} dropZone={inFridge ? undefined : 'gelatin'}
      onToggle={() => {
        if (selection && accepts) onAdd(selection)
        else if (ready) onCollect()
        else if (canChill) onChill()
      }}
      onDropTarget={target => {
        if (ready && !target?.closest('.cold-storage')) onCollect()
        else if (canChill && target?.closest(CHILL_ZONE)) onChill()
      }}><GelatinMold batch={batch} /></ShelfItem>}
    {!inFridge && !canChill && <div className="gelatin-mold-ingredients" aria-hidden="true">
      {(['gelatin', 'water'] as const).filter(ingredient => !batch?.ingredients.includes(ingredient)).map(ingredient =>
        <span key={ingredient}><IngredientArt ingredient={ingredient} /></span>)}
    </div>}
  </div>
}
