import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { BakingTool } from '../game/bakingTools'
import type { SecretRecipe } from '../game/discoveries'
import { EMPTY_BOWL, INGREDIENTS, MAX_INGREDIENTS, MIN_BLEND_TIME, bakingOnly, blenderDrink, blenderOnly, blendProgress, canAddToBowl, canAddToJelly, canChillJelly, canPlate, drinkColor, isPortionedBake, pourSpotTaken, servingName } from '../game/kitchen'
import type { BakingAddition, DrinkServing, Ingredient, KitchenState, PrepAction, Recipe, Station, WarmBrew } from '../game/kitchen'
import type { CharacterId, Spot } from '../game/model'
import { BakedPlatter } from './BakedPlatter'
import { BakingStation } from './BakingStation'
import { ColdStorage } from './ColdStorage'
import { GelatinStation } from './GelatinStation'
import { KitchenBrewing } from './KitchenBrewing'
import { KitchenHutch } from './KitchenHutch'
import type { Compartment, MagnetPlacement } from '../game/fridgeMagnets'
import { Icon } from './Icon'
import { BlenderArt, CuttingBoardArt, EmptyCupArt, IngredientArt, KnifeArt, PlateArt, PreparedArt, SliceArt } from './KitchenServing'
import type { Discover } from './DiscoveryPlay'
import { HiddenBakingTool } from './HiddenBakingTool'
import { revealInRoom } from './RoomView'
import { ShelfItem } from './ShelfItems'
import { useTouchTap } from './useTouchTap'

// Kitchen shelf and table positions use the room illustration's 1520 by 520 view box.
const PANTRY: readonly [Ingredient, number, number][] = [
  ['banana', 473, 163], ['orange', 548, 163], ['pineapple', 623, 163], ['apple', 473, 213], ['oats', 548, 213],
  ['gelatin', 135, 269],
]
const POUR_TIME = 840
const BOARD_X = 604
const SLICE_X = [BOARD_X - 42, BOARD_X + 6, BOARD_X + 54]
const BOARD_FOOD_Y = 337
type PickedSlice = { ingredient: Ingredient; slice: number }
type PickedFood = PickedSlice | { ingredient: Ingredient; slice: null }

type BlendInput = { pointer: number } | { key: string }
type BlendHold = { input: BlendInput; start: number; frame: number }

function BlenderControl({ ingredients, drink, pouring, selected, cupSelected, onAdd, onPour, onBlendRunning, onBlend }: {
  ingredients: readonly Ingredient[]
  drink: DrinkServing | null
  pouring: DrinkServing | null
  selected: Ingredient | null
  cupSelected: boolean
  onAdd: (ingredient: Ingredient) => void
  onPour: () => void
  onBlendRunning: (running: boolean) => void
  onBlend: (mix: number) => void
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
    if (elapsed >= MIN_BLEND_TIME) onBlend(blendProgress(elapsed))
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
    }}>
    <BlenderArt ingredients={pouring?.ingredients ?? ingredients} ready={ready}
      mix={pouring?.mix ?? mix ?? drink?.mix ?? null} bands={(pouring ?? drink)?.bands} />
    {canHold && <span className="blend-progress" aria-hidden="true" style={{ '--blend-progress': `${(mix ?? currentMix) * 100}%` } as CSSProperties} />}
  </button>
}

export function KitchenItems({ active, kitchen, sinkRunning, onToggleSink, onPrepare, onServe, onBlendRunning, secrets, tools, onFindTool, onPack, discover, magnets, onMoveMagnet }: {
  active: CharacterId | null
  kitchen: KitchenState
  sinkRunning: boolean
  onToggleSink: () => void
  onPrepare: (action: PrepAction) => void
  onServe: (id: number, recipient: CharacterId, piece?: number) => void
  onBlendRunning: (running: boolean) => void
  secrets: readonly SecretRecipe[] | undefined
  tools?: readonly BakingTool[]
  onFindTool: (tool: BakingTool) => void
  onPack: (id: number) => void
  discover: Discover
  magnets: readonly MagnetPlacement[]
  onMoveMagnet: (magnet: MagnetPlacement) => void
}) {
  const stock = useRef<HTMLDivElement>(null)
  const [selection, setSelection] = useState<Ingredient | 'cup' | PickedFood | null>(null)
  const [pour, setPour] = useState<{ id: number; drink: DrinkServing } | null>(null)
  const [hotPour, setHotPour] = useState<{ id: number; brew: WarmBrew } | null>(null)
  const [hutchOpen, setHutchOpen] = useState(false)
  const [chopBeat, setChopBeat] = useState(0)
  const [cold, setCold] = useState<Compartment | null>(null)
  const [bakeFocus, setBakeFocus] = useState(false)
  const [jiggle, setJiggle] = useState<{ id: number; beat: number } | null>(null)
  const pourTimer = useRef<number>(0)
  const hotTimer = useRef<number>(0)
  useEffect(() => () => {
    window.clearTimeout(pourTimer.current)
    window.clearTimeout(hotTimer.current)
  }, [])
  const selected = typeof selection === 'string' && selection !== 'cup' ? selection : null
  const pickedFood = typeof selection === 'object' ? selection : null
  const drink = blenderDrink(kitchen)
  const plateReady = kitchen.plate.length > 0
  const board = kitchen.board
  const baking = kitchen.baking ?? EMPTY_BOWL
  const bakingSelection = pickedFood ? { ingredient: pickedFood.ingredient, fromBoard: { slice: pickedFood.slice } }
    : selected ? { ingredient: selected } : null

  function pick(item: Ingredient | 'cup') {
    const next = selection === item ? null : item
    setSelection(next)
    if (!next) return
    const forJelly = next === 'gelatin' || (next === 'water' && kitchen.jelly && canAddToJelly(kitchen.jelly, next))
    const target = next === 'cup' ? '.kitchen-blender'
      : forJelly ? '.gelatin-mold'
      : bakingOnly(next) || (bakeFocus && canAddToBowl(baking, next)) ? '.baking-bowl'
        : blenderOnly(next) ? '.kitchen-blender' : '.kitchen-worktop'
    revealInRoom(stock.current?.querySelector(target) ?? null)
  }

  function openCold(compartment: Compartment) {
    const next = cold !== compartment ? compartment : null
    setCold(next)
    if (next) revealInRoom(stock.current?.querySelector('.cold-storage-location') ?? null)
  }

  function pickForBaking(ingredient: Ingredient) {
    setBakeFocus(true)
    const next = selection === ingredient ? null : ingredient
    setSelection(next)
    if (next) revealInRoom(stock.current?.querySelector('.baking-bowl') ?? null)
  }

  function addToBaking(addition: BakingAddition) {
    setSelection(null)
    if (!canAddToBowl(baking, addition.ingredient)) return
    setBakeFocus(true)
    onPrepare({ type: 'add-baking', ...addition })
    revealInRoom(stock.current?.querySelector('.baking-work-area') ?? null)
  }

  function pourBatter(recipe: Recipe) {
    setSelection(null)
    setBakeFocus(false)
    onPrepare({ type: 'pour-batter', recipe })
  }

  function useOven() {
    setSelection(null)
    if (baking.phase === 'ready') onPrepare({ type: 'collect-baking' })
    else if (baking.phase === 'panned') onPrepare({ type: 'start-baking', now: Date.now() })
  }

  function addToBlender(ingredient: Ingredient) {
    if (pour) return
    setBakeFocus(false)
    setSelection(null)
    if (!bakingOnly(ingredient) && kitchen.blender.length < MAX_INGREDIENTS) onPrepare({ type: 'add', station: 'blender', ingredient })
  }

  function loadBoard(ingredient: Ingredient) {
    if (!canPlate(ingredient)) return
    setBakeFocus(false)
    onPrepare({ type: 'load-board', ingredient })
    setSelection(null)
    setChopBeat(0)
  }

  function chop() {
    if (!board || board.slices !== null) return
    onPrepare({ type: 'chop' })
    setSelection(null)
    setChopBeat(previous => previous + 1)
  }

  function pickBoardFood(item: PickedFood) {
    if (pickedFood?.ingredient === item.ingredient && pickedFood.slice === item.slice) {
      setSelection(null)
      return
    }
    setSelection(item)
    const target = canAddToBowl(baking, item.ingredient) ? '.kitchen-food-targets' : '.kitchen-plate'
    revealInRoom(stock.current?.querySelector(target) ?? null)
  }

  function plateSlice(item: PickedSlice) {
    setSelection(null)
    if (kitchen.plate.length < MAX_INGREDIENTS && board?.ingredient === item.ingredient && board.slices?.includes(item.slice)) {
      onPrepare({ type: 'plate-slice', ...item })
    }
  }

  function plateWhole(ingredient: Ingredient, fromBoard = false) {
    setBakeFocus(false)
    setSelection(null)
    if (canPlate(ingredient) && kitchen.plate.length < MAX_INGREDIENTS) onPrepare({ type: 'plate-whole', ingredient, fromBoard })
  }

  function addToJelly(addition: BakingAddition) {
    if (!canAddToJelly(kitchen.jelly, addition.ingredient)) return
    setSelection(null)
    onPrepare({ type: 'add-jelly', ...addition })
  }

  function chillJelly() {
    if (!canChillJelly(kitchen.jelly)) return
    setSelection(null)
    setCold('fridge')
    onPrepare({ type: 'chill-jelly', now: Date.now() })
    revealInRoom(stock.current?.querySelector('.cold-storage-location') ?? null)
  }

  function brewDrink(brew: WarmBrew) {
    setSelection(null)
    setHotPour({ id: kitchen.nextId, brew })
    onPrepare({ type: 'brew', brew })
    discover('steam')
    hotTimer.current = window.setTimeout(() => setHotPour(null), POUR_TIME)
  }

  function dropIngredient(ingredient: Ingredient, target: Element | null) {
    if (target?.closest('[data-drop-zone="gelatin"]')) addToJelly({ ingredient })
    else if (target?.closest('[data-drop-zone="baking"]')) addToBaking({ ingredient })
    else if (target?.closest('[data-drop-zone="board"]')) loadBoard(ingredient)
    else if (target?.closest('.kitchen-plate')) plateWhole(ingredient)
    else if (target?.closest('.kitchen-blender')) addToBlender(ingredient)
  }

  function dropBoardFood(item: PickedFood, target: Element | null) {
    if (target?.closest('[data-drop-zone="gelatin"]')) addToJelly({ ingredient: item.ingredient, fromBoard: { slice: item.slice } })
    else if (target?.closest('[data-drop-zone="baking"]')) addToBaking({ ingredient: item.ingredient, fromBoard: { slice: item.slice } })
    else if (target?.closest('.kitchen-plate')) {
      if (item.slice === null) plateWhole(item.ingredient, true)
      else plateSlice(item)
    }
  }

  function pourDrink() {
    if (pour || !drink || pourSpotTaken(kitchen)) return
    revealInRoom(stock.current?.querySelector('.kitchen-worktop') ?? null)
    setSelection(null)
    setPour({ id: kitchen.nextId, drink })
    onPrepare({ type: 'pour' })
    pourTimer.current = window.setTimeout(() => setPour(null), POUR_TIME)
  }

  function tapPlate() {
    if (pickedFood) {
      if (pickedFood.slice === null) plateWhole(pickedFood.ingredient, true)
      else plateSlice(pickedFood)
    }
    else if (selected) plateWhole(selected)
    else if (plateReady) onPrepare({ type: 'finish-plate' })
  }

  function clear(station: Station) {
    if (station === 'blender' && pour) return
    onPrepare({ type: 'clear', station })
  }

  function moveServing(id: number, position: Spot, target: Element | null, wide = false) {
    if (target?.closest('[data-drop-zone="picnic-basket"]')) onPack(id)
    else if (!target?.closest('.kitchen-hutch, .pan-in-hutch')) onPrepare({ type: 'move-serving', id, position: {
      x: Math.max(wide ? 55 : 40, Math.min(wide ? 1465 : 1480, position.x)),
      y: Math.max(wide ? 85 : 72, Math.min(515, position.y)),
    } })
  }

  const plateTap = useTouchTap(tapPlate)
  return <div ref={stock} className="shelf-stock kitchen-stock" role="group" aria-label="Kitchen ingredients and preparation">
    <div className="kitchen-entry" aria-hidden="true" />
    {PANTRY.map(([ingredient, x, y]) => <ShelfItem key={ingredient} id={`ingredient-${ingredient}`} label={INGREDIENTS[ingredient].label}
      className={`kitchen-ingredient ${ingredient === 'gelatin' ? 'baking-only hutch-pantry-item' : 'platable'}`}
      base={[x, y]} active={null} enabled pressed={selected === ingredient}
      onToggle={() => pick(ingredient)} onDropTarget={target => dropIngredient(ingredient, target)}><IngredientArt ingredient={ingredient} /></ShelfItem>)}
    <KitchenHutch open={hutchOpen} onToggle={() => setHutchOpen(open => !open)} />
    <BakingStation baking={baking} panSoil={kitchen.panSoil} jelly={kitchen.jelly} hutchOpen={hutchOpen} sinkRunning={sinkRunning} selected={bakingSelection} secrets={secrets} tools={tools}
      onPick={pickForBaking} onAdd={addToBaking} onPour={pourBatter} onOven={useOven}
      onUseTool={tool => { setSelection(null); onPrepare({ type: 'use-baking-tool', tool }) }}
      onOpenHutch={() => {
        setHutchOpen(true)
        revealInRoom(stock.current?.querySelector('.hutch-latch') ?? null)
      }}
      onClear={() => onPrepare({ type: 'clear-baking' })} onGoBake={() => setBakeFocus(true)} onToggleSink={onToggleSink} onPanWork={onPrepare} />
    <ColdStorage open={cold} selected={selected} onOpen={openCold} onPick={pick} onDrop={dropIngredient}
      magnets={magnets} onMoveMagnet={onMoveMagnet} onPlayMagnet={() => discover('magnets', 'pop')} />
    <KitchenBrewing kitchen={kitchen} pouring={hotPour?.brew} onBrew={brewDrink} />
    <GelatinStation batch={kitchen.jelly} fridgeOpen={cold === 'fridge'} selection={bakingSelection} onAdd={addToJelly} onChill={chillJelly}
      onCollect={() => { onPrepare({ type: 'collect-jelly' }); discover('jelly', 'boing') }} />
    {cold === 'freezer' && <HiddenBakingTool room="kitchen" found={tools} onFind={onFindTool} />}
    <div className="kitchen-worktop" aria-hidden="true" />
    <div className="kitchen-food-targets" aria-hidden="true" />
    <div className="kitchen-cutting-area" data-drop-zone="board">
      <button type="button" className="kitchen-board" aria-label={selected ? `Put ${INGREDIENTS[selected].label} on the cutting board` : 'Cutting board'}
        onClick={() => { if (selected) loadBoard(selected) }}>
        <CuttingBoardArt />
      </button>
      {board && !board.slices && <ShelfItem id="whole-board-food" label={`Whole ${INGREDIENTS[board.ingredient].label} on the cutting board`}
        base={[BOARD_X, BOARD_FOOD_Y]} active={null} enabled className="kitchen-board-food" pressed={pickedFood?.slice === null}
        onToggle={() => pickBoardFood({ ingredient: board.ingredient, slice: null })}
        onDropTarget={target => dropBoardFood({ ingredient: board.ingredient, slice: null }, target)}>
        <IngredientArt ingredient={board.ingredient} />
      </ShelfItem>}
      {board?.slices?.map(slice => {
        const item = { ingredient: board.ingredient, slice }
        return <ShelfItem key={`${board.ingredient}-${slice}`} id={`slice-${slice}`} label={`${INGREDIENTS[board.ingredient].label} slice ${slice + 1}`}
          base={[SLICE_X[slice], BOARD_FOOD_Y]} active={null} enabled className="kitchen-slice" pressed={pickedFood?.slice === slice}
          onToggle={() => pickBoardFood(item)} onDropTarget={target => dropBoardFood(item, target)}>
          <SliceArt ingredient={board.ingredient} />
        </ShelfItem>
      })}
      {chopBeat > 0 && <div key={chopBeat} className="kitchen-chopping" aria-hidden="true"><KnifeArt /></div>}
    </div>
    <ShelfItem id="kitchen-knife" label="Kitchen knife" base={[537, 346]} active={null} enabled className="kitchen-knife"
      onToggle={chop} onDropTarget={target => { if (target?.closest('[data-drop-zone="board"]')) chop() }}>
      <KnifeArt resting />
    </ShelfItem>
    {board && <button type="button" className="kitchen-clear kitchen-clear-board" aria-label="Clear cutting board" onClick={() => {
      if (pickedFood) setSelection(null)
      onPrepare({ type: 'clear-board' })
      setChopBeat(0)
    }}><Icon name="reset" size={17} /></button>}
    <button type="button" className="kitchen-plate" data-drop-zone="plate" {...plateTap}
      aria-label={pickedFood ? pickedFood.slice === null ? `Add whole ${INGREDIENTS[pickedFood.ingredient].label} to the plate`
        : `Add ${INGREDIENTS[pickedFood.ingredient].label} slice to the plate`
        : selected && canPlate(selected) ? `Add whole ${INGREDIENTS[selected].label} to the plate` : plateReady ? 'Finish plate' : 'Snack plate'}>
      <PlateArt ingredients={kitchen.plate} whole={kitchen.plateWhole} />
      {plateReady && !selected && !pickedFood && <span className="plate-ready-symbol"><Icon name="check" size={15} /></span>}
    </button>
    <BlenderControl ingredients={kitchen.blender} drink={drink} pouring={pour?.drink ?? null} selected={selected && !bakingOnly(selected) ? selected : null} cupSelected={selection === 'cup'}
      onAdd={addToBlender} onPour={pourDrink} onBlendRunning={onBlendRunning} onBlend={mix => onPrepare({ type: 'blend', mix })} />
    {kitchen.ready.map(({ id, snack, position }) => {
      if (isPortionedBake(snack)) return <BakedPlatter key={id} id={`serving-${id}`} snack={snack} base={[position.x, position.y]}
        active={active} onServe={(recipient, piece) => onServe(id, recipient, piece)} onMove={(spot, target) => moveServing(id, spot, target, true)} />
      const filling = pour?.id === id || hotPour?.id === id
      const name = servingName(snack).toLowerCase()
      return <ShelfItem key={id} id={`serving-${id}`} label={filling ? 'Cup filling' : snack.kind === 'drink' ? `Cup of ${name}`
        : snack.kind === 'plate' ? 'Finished snack plate' : servingName(snack) + ' to serve'}
        className={`kitchen-serving ${snack.kind === 'drink' ? snack.brew ? 'kitchen-hot-cup' : 'kitchen-cup' : 'kitchen-food'}${filling ? ' kitchen-filling' : ''}`}
        base={[position.x, position.y]} active={active} enabled={!filling}
        onToggle={() => {
          if (snack.kind === 'jelly') {
            setJiggle(previous => ({ id, beat: (previous?.beat ?? 0) + 1 }))
            discover('jelly', 'boing')
          } else if (active) onServe(id, active)
        }}
        onDrop={(position, recipient, target) => {
          if (target?.closest('[data-drop-zone="picnic-basket"]')) onPack(id)
          else if (recipient) onServe(id, recipient)
          else moveServing(id, position, target)
        }}>
        <PreparedArt snack={snack} jiggle={jiggle?.id === id ? jiggle.beat : undefined} />
      </ShelfItem>
    })}
    <ShelfItem id="empty-cup" label="Empty cup" className="kitchen-empty-cup" base={[812, 406]} active={null} enabled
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
