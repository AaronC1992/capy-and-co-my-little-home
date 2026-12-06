import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { BAKE_RECIPES, FIRST_RECIPE, INGREDIENTS, MAX_INGREDIENTS, MIN_BLEND_TIME, bakingOnly, blenderDrink, blenderOnly, blendProgress, drinkColor, nextBakingIngredient, pourSpotTaken, recipeIngredients, servingName } from '../game/kitchen'
import type { DrinkServing, Ingredient, KitchenState, PrepAction, Recipe, Station } from '../game/kitchen'
import type { CharacterId } from '../game/model'
import { BakingStation } from './BakingStation'
import { Icon } from './Icon'
import { BakedArt, BlenderArt, CuttingBoardArt, DrinkArt, EmptyCupArt, IngredientArt, KnifeArt, PlateArt, SliceArt } from './KitchenServing'
import { revealInRoom } from './RoomView'
import { ShelfItem } from './ShelfItems'

// Kitchen shelf and table positions use the room illustration's 1520 by 520 view box.
const PLACES: Partial<Record<Ingredient, [number, number]>> = {
  watermelon: [473, 242], carrot: [548, 242], cucumber: [623, 242],
  banana: [473, 192], orange: [548, 192], pineapple: [623, 192],
  apple: [883, 250], blueberries: [953, 250], strawberry: [1023, 250],
  milk: [883, 198], water: [953, 198], ice: [1023, 198],
  grapes: [953, 311], oats: [475, 296],
}
const PANTRY = Object.entries(PLACES) as [Ingredient, [number, number]][]
const POUR_TIME = 840
const SLICE_X = [540, 600, 660]
type PickedSlice = { ingredient: Ingredient; slice: number }

type BlendInput = { pointer: number } | { key: string }
type BlendHold = { input: BlendInput; start: number; frame: number }

function BlenderControl({ ingredients, drink, pouring, selected, cupSelected, onAdd, onPour, onBlendRunning, onBlend, onHint }: {
  ingredients: readonly Ingredient[]
  drink: DrinkServing | null
  pouring: DrinkServing | null
  selected: Ingredient | null
  cupSelected: boolean
  onAdd: (ingredient: Ingredient) => void
  onPour: () => void
  onBlendRunning: (running: boolean) => void
  onBlend: (mix: number) => void
  onHint: (notice: string) => void
}) {
  const hold = useRef<BlendHold | null>(null)
  const ignoreClick = useRef(false)
  const [mix, setMix] = useState<number | null>(null)
  const ready = ingredients.length > 0
  const canHold = ready && !selected && !cupSelected && !pouring
  const currentMix = drink?.mix ?? 0

  function stop() {
    const current = hold.current
    if (!current) return null
    cancelAnimationFrame(current.frame)
    hold.current = null
    setMix(null)
    onBlendRunning(false)
    return current
  }

  useEffect(() => {
    const cancel = () => { stop() }
    const hide = () => { if (document.hidden) cancel() }
    window.addEventListener('blur', cancel)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('blur', cancel)
      document.removeEventListener('visibilitychange', hide)
      if (hold.current) {
        cancelAnimationFrame(hold.current.frame)
        onBlendRunning(false)
      }
      hold.current = null
    }
  }, [])

  function start(input: BlendInput) {
    const current = { input, start: performance.now(), frame: 0 }
    hold.current = current
    setMix(currentMix)
    onBlendRunning(true)
    function paint(now: number) {
      if (hold.current !== current) return
      const progress = Math.min(1, currentMix + blendProgress(now - current.start))
      setMix(progress)
      if (progress < 1) current.frame = requestAnimationFrame(paint)
    }
    current.frame = requestAnimationFrame(paint)
  }

  function finish() {
    const current = stop()
    if (!current) return
    const elapsed = performance.now() - current.start
    if (elapsed < MIN_BLEND_TIME) onHint('Hold the blender a little longer to mix.')
    else onBlend(blendProgress(elapsed))
  }

  function matchesPointer(pointer: number) {
    const input = hold.current?.input
    return input && 'pointer' in input && input.pointer === pointer
  }

  return <button type="button" className="kitchen-blender" data-drop-zone="blender" data-mixing={mix !== null} data-pouring={!!pouring}
    data-mix={mix ?? drink?.mix}
    aria-label={pouring ? 'Blender pouring' : cupSelected ? 'Pour into cup' : selected ? `Add ${INGREDIENTS[selected].label} to the blender` : ready ? 'Hold to blend' : 'Blender'}
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return
      ignoreClick.current = false
      if (!canHold || hold.current) return
      event.currentTarget.setPointerCapture(event.pointerId)
      ignoreClick.current = true
      start({ pointer: event.pointerId })
    }}
    onPointerUp={event => { if (matchesPointer(event.pointerId)) finish() }}
    onPointerCancel={event => { if (matchesPointer(event.pointerId)) stop() }}
    onLostPointerCapture={event => { if (matchesPointer(event.pointerId)) stop() }}
    onKeyDown={event => {
      if (event.key === 'Escape') { stop(); return }
      if (!canHold || (event.key !== ' ' && event.key !== 'Enter')) return
      event.preventDefault()
      if (!event.repeat && !hold.current) start({ key: event.key })
    }}
    onKeyUp={event => {
      const input = hold.current?.input
      if (!input || !('key' in input) || input.key !== event.key) return
      event.preventDefault()
      finish()
    }}
    onBlur={() => { stop() }}
    onClick={event => {
      if (event.detail > 0 && ignoreClick.current) { ignoreClick.current = false; return }
      if (pouring) return
      if (cupSelected) onPour()
      else if (selected) onAdd(selected)
      else onHint(drink ? 'Hold to mix more, or bring an empty cup.' : ready ? 'Hold the blender to mix the drink.' : 'Add an ingredient to the blender.')
    }}>
    <BlenderArt ingredients={pouring?.ingredients ?? ingredients} ready={ready}
      mix={pouring?.mix ?? mix ?? drink?.mix ?? null} bands={(pouring ?? drink)?.bands} />
    {canHold && <span style={{ '--blend-progress': `${(mix ?? currentMix) * 100}%` } as CSSProperties}>
      {mix === null ? drink ? 'Hold to remix' : 'Hold to blend' : mix === 1 ? 'Mixed' : 'Mixing'}
    </span>}
  </button>
}

export function KitchenItems({ active, kitchen, onPrepare, onServe, onBlendRunning }: {
  active: CharacterId | null
  kitchen: KitchenState
  onPrepare: (action: PrepAction) => void
  onServe: (id: number, recipient: CharacterId) => void
  onBlendRunning: (running: boolean) => void
}) {
  const stock = useRef<HTMLDivElement>(null)
  const [selection, setSelection] = useState<Ingredient | 'cup' | PickedSlice | null>(null)
  const [notice, setNotice] = useState('')
  const [pour, setPour] = useState<{ id: number; drink: DrinkServing } | null>(null)
  const [chopBeat, setChopBeat] = useState(0)
  const pourTimer = useRef<number>(0)
  const plateTouch = useRef<{ id: number; x: number; y: number } | null>(null)
  const handledPlateTap = useRef(false)
  useEffect(() => () => window.clearTimeout(pourTimer.current), [])
  const selected = typeof selection === 'string' && selection !== 'cup' ? selection : null
  const pickedSlice = typeof selection === 'object' ? selection : null
  const drink = blenderDrink(kitchen)
  const plateReady = kitchen.plate.length > 0
  const board = kitchen.board
  const baking = kitchen.baking ?? { recipe: FIRST_RECIPE, phase: 'prep' as const, ingredients: [] }

  function pick(item: Ingredient | 'cup') {
    setNotice('')
    const next = selection === item ? null : item
    setSelection(next)
    if (next) revealInRoom(stock.current?.querySelector(next === 'cup' || blenderOnly(next) ? '.kitchen-blender' : bakingOnly(next) ? '.baking-bowl' : '.kitchen-worktop') ?? null)
  }

  function pickForBaking(ingredient: Ingredient) {
    setSelection(selection === ingredient ? null : ingredient)
    setNotice('Tap the bowl or drag an ingredient into it.')
  }

  function addToBaking(ingredient: Ingredient) {
    if (baking.phase !== 'prep') { setNotice('The oven has a batch inside.'); return }
    if (!nextBakingIngredient(baking, ingredient)) {
      setNotice(baking.ingredients.includes(ingredient) ? 'That ingredient is already in the bowl.' : 'Match the ingredients pictured on the recipe.')
      setSelection(null)
      return
    }
    onPrepare({ type: 'add-baking', ingredient })
    setSelection(null)
    setNotice(baking.ingredients.length + 1 === recipeIngredients(baking.recipe).length ? 'The bowl is ready. Tap the oven!' : 'Add the rest of the ingredients pictured on the recipe.')
  }

  function chooseRecipe(recipe: Recipe) {
    if (recipe === baking.recipe) return
    onPrepare({ type: 'choose-recipe', recipe })
    setSelection(null)
    setNotice(`Match the pictures to bake ${BAKE_RECIPES[recipe].label.toLowerCase()}.`)
  }

  function useOven() {
    if (baking.phase === 'baking') return
    if (baking.phase === 'ready') {
      onPrepare({ type: 'collect-baking' })
      setSelection(null)
      setNotice('Share the freshly baked treat with a friend.')
      return
    }
    if (baking.ingredients.length !== recipeIngredients(baking.recipe).length) {
      setNotice('Add the ingredients pictured on the recipe to the bowl first.')
      return
    }
    setSelection(null)
    onPrepare({ type: 'start-baking', now: Date.now() })
    setNotice('')
  }

  function addToBlender(ingredient: Ingredient) {
    if (pour) return
    if (kitchen.blender.length >= MAX_INGREDIENTS) {
      setSelection(null)
      setNotice('The blender is full. Mix and pour, or clear it.')
      return
    }
    onPrepare({ type: 'add', station: 'blender', ingredient })
    setSelection(null)
    setNotice(`${kitchen.blender.length + 1}/${MAX_INGREDIENTS} in the blender. Hold it to mix.`)
  }

  function loadBoard(ingredient: Ingredient) {
    if (blenderOnly(ingredient) || bakingOnly(ingredient)) { setNotice(bakingOnly(ingredient) ? 'Use that ingredient in the baking bowl.' : 'Use that ingredient in the blender.'); return }
    onPrepare({ type: 'load-board', ingredient })
    setSelection(null)
    setChopBeat(0)
    setNotice('Bring the knife to the board to chop.')
  }

  function chop() {
    if (!board) { setNotice('Put some food on the cutting board first.'); return }
    if (board.slices !== null) { setNotice('Drag a slice to the plate.'); return }
    onPrepare({ type: 'chop' })
    setSelection(null)
    setChopBeat(previous => previous + 1)
    setNotice('Drag the slices you want onto the plate.')
  }

  function pickSlice(item: PickedSlice) {
    if (pickedSlice?.ingredient === item.ingredient && pickedSlice.slice === item.slice) {
      setSelection(null)
      setNotice('')
      return
    }
    setSelection(item)
    setNotice('Tap the plate.')
    revealInRoom(stock.current?.querySelector('.kitchen-plate') ?? null)
  }

  function plateSlice(item: PickedSlice) {
    if (kitchen.plate.length >= MAX_INGREDIENTS) {
      setSelection(null)
      setNotice('The plate is full. Finish it or clear it.')
      return
    }
    if (board?.ingredient !== item.ingredient || !board.slices?.includes(item.slice)) return
    onPrepare({ type: 'plate-slice', ...item })
    setSelection(null)
    setNotice(`${kitchen.plate.length + 1}/${MAX_INGREDIENTS} on the plate. Tap it when you’re ready.`)
  }

  function dropIngredient(ingredient: Ingredient, target: Element | null) {
    if (target?.closest('[data-drop-zone="baking"]')) addToBaking(ingredient)
    else if (target?.closest('[data-drop-zone="board"]')) loadBoard(ingredient)
    else if (target?.closest('.kitchen-plate')) {
      setNotice('Chop the food on the cutting board first.')
      revealInRoom(stock.current?.querySelector('.kitchen-board') ?? null)
    }
    else if (target?.closest('.kitchen-blender')) addToBlender(ingredient)
    else if (target?.closest('.room-resident')) setNotice('Make a plate or blend a drink first.')
  }

  function mix(amount: number) {
    onPrepare({ type: 'blend', mix: amount })
    setNotice('Mix again, add an ingredient, or bring an empty cup.')
  }

  function pourDrink() {
    if (pour) return
    if (!drink) { setNotice('Blend the ingredients before adding a cup.'); return }
    if (pourSpotTaken(kitchen)) { setNotice('Move the filled cup beside the blender first.'); return }
    revealInRoom(stock.current?.querySelector('.kitchen-worktop') ?? null)
    setSelection(null)
    setPour({ id: kitchen.nextId, drink })
    onPrepare({ type: 'pour' })
    setNotice('Pick up the filled cup to serve it or set it down.')
    pourTimer.current = window.setTimeout(() => setPour(null), POUR_TIME)
  }

  function tapPlate() {
    if (pickedSlice) plateSlice(pickedSlice)
    else if (selected) {
      setNotice('Chop the food on the cutting board first.')
      revealInRoom(stock.current?.querySelector('.kitchen-board') ?? null)
    }
    else if (plateReady) {
      setSelection(null)
      onPrepare({ type: 'finish-plate' })
      setNotice('Pick up the snack plate to serve it or set it down.')
    } else setNotice('Add a slice to the plate.')
  }

  function clear(station: Station) {
    if (station === 'blender' && pour) return
    onPrepare({ type: 'clear', station })
    setNotice('')
  }

  return <div ref={stock} className="shelf-stock kitchen-stock" role="group" aria-label="Kitchen ingredients and preparation">
    <div className="kitchen-hint" role="status">
      {notice || (selection === 'cup' || (selected && blenderOnly(selected)) ? 'Tap the blender.' : selected ? 'Bring the ingredient to a station.'
        : baking.phase === 'ready' ? 'Your treat is ready! Tap the oven to take it out.' : baking.phase === 'baking' ? 'Watch your treat rise in the oven.'
          : 'Chop a snack, blend a drink, or bake a treat.')}
    </div>
    {PANTRY.map(([ingredient, position]) => <ShelfItem key={ingredient} id={`ingredient-${ingredient}`} label={INGREDIENTS[ingredient].label} className="kitchen-ingredient"
      base={position} active={null} enabled pressed={selected === ingredient}
      onToggle={() => pick(ingredient)} onDropTarget={target => dropIngredient(ingredient, target)}><IngredientArt ingredient={ingredient} /></ShelfItem>)}
    <BakingStation baking={baking} selected={selected} onPick={pickForBaking} onAdd={addToBaking} onChoose={chooseRecipe} onOven={useOven} />
    <div className="kitchen-worktop" aria-hidden="true" />
    <div className="kitchen-cutting-area" data-drop-zone="board">
      <button type="button" className="kitchen-board" aria-label={selected ? `Put ${INGREDIENTS[selected].label} on the cutting board` : 'Cutting board'}
        onClick={() => selected ? loadBoard(selected) : setNotice(board ? 'Bring the knife to the board to chop.' : 'Put a food on the cutting board.')}>
        <CuttingBoardArt />
      </button>
      {board && !board.slices && <div className="kitchen-board-food"><IngredientArt ingredient={board.ingredient} /></div>}
      {board?.slices?.map(slice => {
        const item = { ingredient: board.ingredient, slice }
        return <ShelfItem key={`${board.ingredient}-${slice}`} id={`slice-${slice}`} label={`${INGREDIENTS[board.ingredient].label} slice ${slice + 1}`}
          base={[SLICE_X[slice], 330]} active={null} enabled className="kitchen-slice" pressed={pickedSlice?.slice === slice}
          onToggle={() => pickSlice(item)} onDropTarget={target => { if (target?.closest('.kitchen-plate')) plateSlice(item) }}>
          <SliceArt ingredient={board.ingredient} />
        </ShelfItem>
      })}
      {chopBeat > 0 && <div key={chopBeat} className="kitchen-chopping" aria-hidden="true"><KnifeArt /></div>}
    </div>
    <ShelfItem id="kitchen-knife" label="Kitchen knife" base={[670, 281]} active={null} enabled className="kitchen-knife"
      onToggle={chop} onDropTarget={target => { if (target?.closest('[data-drop-zone="board"]')) chop() }}>
      <KnifeArt />
    </ShelfItem>
    {board && <button type="button" className="kitchen-clear kitchen-clear-board" aria-label="Clear cutting board" onClick={() => {
      if (pickedSlice) setSelection(null)
      onPrepare({ type: 'clear-board' })
      setChopBeat(0)
      setNotice('')
    }}><Icon name="reset" size={17} /></button>}
    <button type="button" className="kitchen-plate" data-drop-zone="plate"
      onPointerDown={event => {
        if (!event.isPrimary) return
        handledPlateTap.current = false
        if (event.pointerType === 'touch') plateTouch.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
      }}
      onPointerUp={event => {
        const touch = plateTouch.current
        if (touch?.id !== event.pointerId) return
        plateTouch.current = null
        if (Math.hypot(event.clientX - touch.x, event.clientY - touch.y) >= 6
          || !event.currentTarget.contains(document.elementFromPoint(event.clientX, event.clientY))) return
        // A tap right after dropping a slice may arrive without a browser-generated click.
        handledPlateTap.current = true
        tapPlate()
      }}
      onPointerCancel={event => { if (plateTouch.current?.id === event.pointerId) plateTouch.current = null }}
      onClick={event => {
        if (event.detail === 0 || !handledPlateTap.current) tapPlate()
        handledPlateTap.current = false
      }}
      aria-label={pickedSlice ? `Add ${INGREDIENTS[pickedSlice.ingredient].label} slice to the plate` : plateReady ? 'Finish plate' : 'Snack plate'}>
      <PlateArt ingredients={kitchen.plate} />
      {plateReady && !selected && !pickedSlice && <span>Finish · {kitchen.plate.length}/{MAX_INGREDIENTS}</span>}
    </button>
    <BlenderControl ingredients={kitchen.blender} drink={drink} pouring={pour?.drink ?? null} selected={selected && !bakingOnly(selected) ? selected : null} cupSelected={selection === 'cup'}
      onAdd={addToBlender} onPour={pourDrink} onBlendRunning={onBlendRunning} onBlend={mix} onHint={setNotice} />
    {kitchen.ready.map(({ id, snack, position }) => {
      const filling = pour?.id === id
      const name = servingName(snack).toLowerCase()
      return <ShelfItem key={id} id={`serving-${id}`} label={filling ? 'Cup filling' : snack.kind === 'drink' ? `Cup of ${name}` : snack.kind === 'baked' ? servingName(snack) + ' to serve' : 'Finished snack plate'}
        className={`kitchen-serving ${snack.kind === 'drink' ? 'kitchen-cup' : 'kitchen-food'}${filling ? ' kitchen-filling' : ''}`}
        base={[position.x, position.y]} active={active} enabled={!filling}
        onToggle={() => { if (active) onServe(id, active); else setNotice('Bring a friend here to share it.') }}
        onDrop={(position, recipient) => {
          if (recipient) onServe(id, recipient)
          else onPrepare({ type: 'move-serving', id, position: {
            x: Math.max(40, Math.min(1480, position.x)),
            y: Math.max(72, Math.min(515, position.y)),
          } })
        }}>
        {snack.kind === 'drink' ? <DrinkArt drink={snack} /> : snack.kind === 'baked' ? <BakedArt recipe={snack.recipe} /> : <PlateArt ingredients={snack.ingredients} />}
      </ShelfItem>
    })}
    <ShelfItem id="empty-cup" label="Empty cup" className="kitchen-empty-cup" base={[1023, 310]} active={null} enabled
      pressed={selection === 'cup'} onToggle={() => pick('cup')} onDropTarget={target => { if (target?.closest('.kitchen-blender')) pourDrink() }}>
      <EmptyCupArt />
    </ShelfItem>
    {pour && <svg className="kitchen-pour-stream" viewBox="0 0 1520 520" aria-hidden="true">
      <path d="M762 278Q777 290 775 320" fill="none" stroke={drinkColor(pour.drink.ingredients)} strokeWidth="6" strokeLinecap="round" />
    </svg>}
    {kitchen.plate.length > 0 && <button type="button" className="kitchen-clear kitchen-clear-plate" aria-label="Clear snack plate" onClick={() => clear('plate')}><Icon name="reset" size={17} /></button>}
    {kitchen.blender.length > 0 && <button type="button" className="kitchen-clear kitchen-clear-blender" aria-label="Clear blender" onClick={() => clear('blender')}><Icon name="reset" size={17} /></button>}
  </div>
}
