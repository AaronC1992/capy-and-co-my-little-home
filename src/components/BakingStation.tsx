import { Fragment, useEffect, useEffectEvent, useRef, useState } from 'react'
import { BAKING_TOOLS, BAKING_TOOL_LABELS } from '../game/bakingTools'
import type { BakingTool } from '../game/bakingTools'
import { SECRET_RECIPES } from '../game/discoveries'
import type { SecretRecipe } from '../game/discoveries'
import { BAKE_RECIPES, INGREDIENTS, RECIPES, bakingFlavors, canAddToBowl, canUseBakingTool, hasBatter, servingName } from '../game/kitchen'
import type { BakeStyle, Baking, BakingAddition, Ingredient, KitchenState, PanSoil, PrepAction, Recipe } from '../game/kitchen'
import { SoapBar } from './BathroomRoom'
import { BakingToolArt, CookieOutline, SunStamp } from './BakingToolArt'
import { PlayMoment, useMoment } from './DiscoveryPlay'
import { BakedArt, BakedShape, HEART_CAKE_OUTLINE, IngredientArt, PreparedArt } from './KitchenServing'
import { GelatinMold } from './GelatinStation'
import { Icon } from './Icon'
import { KitchenSink, SINK_CENTER_X } from './KitchenRoom'
import { Modal } from './Modal'
import { revealInRoom } from './RoomView'
import { ShelfItem } from './ShelfItems'
import { useTouchTap } from './useTouchTap'

const SHELF = [
  ['flour', 91, 269], ['sugar', 179, 269], ['chocolate', 623, 213],
] as const
const PAN_HOME: Record<Recipe, [number, number]> = {
  cake: [91, 332], 'heart-cake': [135, 332], cookies: [179, 332], muffins: [104, 387], bread: [166, 387],
}
const PAN_WORKTOP: [number, number] = [542, 297]
const PAN_POUR_POINT: Record<Recipe, readonly [number, number]> = { cake: [39, 25], 'heart-cake': [39, 24], cookies: [39, 28], muffins: [24, 34], bread: [39, 16] }
const BOWL_X = 391
const BATTER_POUR_TIME = 620
const RINSE_TIME = 1000
const PAN_SPACING = 55

function sinkPanX(index: number, count: number) {
  // A full row sits a little farther from the character's usual spot beside the counter.
  const center = count === 4 ? SINK_CENTER_X + 12 : SINK_CENTER_X
  const spacing = Math.min(PAN_SPACING, 182 / Math.max(1, count - 1))
  return center + (index - (count - 1) / 2) * spacing
}

function PanRinse({ running, onFinish }: { running: boolean; onFinish: () => void }) {
  const finish = useEffectEvent(() => { if (running) onFinish() })
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(finish, RINSE_TIME)
    return () => window.clearTimeout(timer)
  }, [running])
  return null
}

function BowlShape({ full, ingredients }: { full: boolean; ingredients: readonly Ingredient[] }) {
  return <>
    <path d="M7 18h68q-4 21-23 29H30Q12 41 7 18Z" fill="#c695ae" stroke="#866277" strokeWidth="2.6" />
    <ellipse cx="41" cy="17" rx="34" ry="10" fill={full ? '#ffe0a7' : '#e7c7d5'} stroke="#866277" strokeWidth="2.6" />
    {full && <path d="M22 17q8-5 20-4t17 5q-8 4-19 1" fill="none" stroke="#dba875" strokeWidth="2" strokeLinecap="round" />}
    {bakingFlavors(ingredients).map((ingredient, index) => <circle key={index} data-batter-flavor={ingredient}
      cx={22 + 9 * (index % 5) + (index >= 5 ? 4 : 0)} cy={index >= 5 ? 21 : 14.5} r="2.2" fill={INGREDIENTS[ingredient].color} />)}
    <path d="M17 31q19 9 48 0" fill="none" stroke="#e5b9cc" strokeWidth="3" strokeLinecap="round" />
  </>
}

export function BowlArt({ full = false, ingredients = [] }: { full?: boolean; ingredients?: readonly Ingredient[] }) {
  return <svg viewBox="0 0 82 55" aria-hidden="true">
    <ellipse cx="41" cy="47" rx="34" ry="5" fill="#8a644f" opacity=".25" />
    <BowlShape full={full} ingredients={ingredients} />
  </svg>
}

export function OvenArt({ phase, recipe = 'cake', ingredients, bakeStyle }: {
  phase: 'prep' | 'baking' | 'ready'; recipe?: Recipe; ingredients?: readonly Ingredient[]; bakeStyle?: BakeStyle
}) {
  return <svg viewBox="0 0 144 94" aria-hidden="true">
    <rect x="0" y="0" width="144" height="94" rx="8" fill="#d69a7f" stroke="#af755e" strokeWidth="2" />
    {[19, 39, 105, 125].map(x => <circle key={x} cx={x} cy="13" r="4.4" fill="#fff0d5" stroke="#a47c60" strokeWidth="1.4" />)}
    <rect x="61" y="9" width="22" height="8" rx="4" fill={phase === 'prep' ? '#8d6c60' : phase === 'baking' ? '#ffdb90' : '#d8e9ae'} />
    <rect x="13" y="28" width="118" height="55" rx="8" fill="#74544b" />
    {phase !== 'prep' && <g>
      <rect className="oven-glow" x="21" y="34" width="102" height="42" rx="5" fill="#f9ba71" />
      <path d="M22 73h100" stroke="#bc825e" strokeWidth="2" />
      <g transform="translate(72 62) scale(.73)"><g className="oven-rising"><BakedShape recipe={recipe} ingredients={ingredients} bakeStyle={bakeStyle} /></g></g>
      <path className="oven-heat" d="M43 61q-4-5 0-11t0-10m55 21q-4-5 0-11t0-10" stroke="#fff2c8" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>}
    <g className="oven-door">
      <path d="M13 78V33q0-5 5-5h108q5 0 5 5v45q0 5-5 5H18q-5 0-5-5Z M21 39v32q0 5 5 5h92q5 0 5-5V39q0-5-5-5H26q-5 0-5 5Z" fill="#ad7861" fillRule="evenodd" />
      {phase === 'prep' ? <><rect x="21" y="34" width="102" height="42" rx="5" fill="#68736a" /><path d="m35 70 23-29h13L49 70Zm22 0 24-29h6L64 70Z" fill="#aab4a3" /></> : null}
      <path d="M25 31h94" stroke="#ffe5be" strokeWidth="5" strokeLinecap="round" />
    </g>
  </svg>
}

export function PanArt({ recipe, full = false, soil, rinsing = false, sparkle = false, pouringIngredients, bakeStyle }: {
  recipe: Recipe; full?: boolean; soil?: PanSoil; rinsing?: boolean; sparkle?: boolean; pouringIngredients?: readonly Ingredient[]; bakeStyle?: BakeStyle
}) {
  const tin = '#a8bfba', rim = '#617e77', empty = '#809f9a', batter = '#f5ce96'
  const inside = full ? batter : empty
  const [pourX, pourY] = PAN_POUR_POINT[recipe]
  return <svg viewBox="0 0 78 55" aria-hidden="true" data-pan-soil={full ? undefined : soil ?? 'clean'}>
    <ellipse cx="39" cy="47" rx="32" ry="4" fill="#775d46" opacity=".22" />
    <g stroke={rim} strokeWidth="2.2" strokeLinejoin="round">
      {recipe === 'cake' ? <>
        <path d="M10 25h58v10q-1 12-29 12T10 35Z" fill={tin} />
        <ellipse cx="39" cy="25" rx="29" ry="13" fill={tin} />
        <ellipse cx="39" cy="25" rx="23" ry="9" fill={inside} />
      </> : recipe === 'heart-cake' ? <>
        <path d={HEART_CAKE_OUTLINE} transform="translate(39 32) scale(1.2 .82)" fill={tin} />
        <path d={HEART_CAKE_OUTLINE} transform="translate(39 25) scale(1.2 .82)" fill={tin} />
        <path d={HEART_CAKE_OUTLINE} transform="translate(39 25) scale(.95 .59)" fill={inside} />
      </> : recipe === 'bread' ? <>
        <path d="M8 20h62l-7 24H15Z" fill={tin} />
        <path d="M8 20 16 10h46l8 10Z" fill={tin} />
        <path d="m16 18 5-5h36l5 5Z" fill={inside} />
        <path d="M17 31h44" fill="none" stroke="#d6e4d8" strokeWidth="1.5" />
      </> : recipe === 'cookies' ? <>
        <path d="M11 16h56l8 22v5q0 4-5 4H8q-5 0-5-4v-5Z" fill={tin} />
        <path d="M11 16h56l8 21q0 4-5 4H8q-5 0-5-4Z" fill={tin} />
        <path d="M15 20h48l6 16H9Z" fill="#d5e1d9" strokeWidth="1.6" />
        {full && [23, 53].flatMap(x => [24, 33].map(y => <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          {bakeStyle?.cookieShape ? <g transform="scale(.51 .28)"><CookieOutline shape={bakeStyle.cookieShape} fill={batter} stroke="#b58257" width={2.5} /></g>
            : <ellipse rx="8" ry="3.5" fill={batter} stroke="#b58257" strokeWidth="1.2" />}
        </g>))}
      </> : <>
        <path d="m11 12 56 0 8 28q0 5-5 5H8q-5 0-5-5Z" fill={tin} />
        {[24, 54].flatMap(x => [22, 34].map(y => <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <ellipse rx="8" ry="5.2" fill={inside} />
          {full && bakeStyle?.muffinStamp && <g transform="scale(.44 .36)"><SunStamp /></g>}
        </g>))}
      </>}
    </g>
    {!full && soil === 'dirty' && <g fill="#845932" stroke="#725033" strokeWidth=".8">
      <path d="M20 23q-4 0-3 3t5 3q4 4 7 1 1-2-3-3-3 0-2-3 0-2-4-1Zm22 2q-4 2-2 4 1 2 5 0 5 1 6-3 1-2-3-2-2 3-6 1Zm11 9q-3 2 0 3 7 2 9-2-2-3-4-1Z" />
      <circle cx="34" cy="34" r="1.6" /><circle cx="29" cy="21" r="1.4" /><circle cx="58" cy="22" r="1.8" />
    </g>}
    {!full && soil === 'soapy' && <g className={rinsing ? 'pan-suds pan-suds-rinsing' : 'pan-suds'} fill="#f7fff4" stroke="#9ebeb5" strokeWidth="1.3">
      <path d="M17 29q-2-6 5-7 1-7 8-5 2-5 8-2 6-3 10 2 6-2 9 4 7-1 8 5t-6 7H23q-6-1-6-4Z" />
      <circle cx="24" cy="11" r="3.4" /><circle cx="50" cy="9" r="3.8" /><circle cx="62" cy="16" r="2.3" />
      <path d="M26 24q3-3 6-2m15 2q4-4 7-2" stroke="#c4ded0" fill="none" strokeLinecap="round" />
    </g>}
    {sparkle && <g className="pan-sparkle" fill="#fff8d7" stroke="#a28350" strokeWidth="1" strokeLinejoin="round">
      <path d="M19 23q-1-8-7-9 6-1 7-8 1 7 7 8-6 1-7 9Zm41-2q-1-5-6-6 5-1 6-6 1 5 6 6-5 1-6 6Z" />
    </g>}
    {pouringIngredients && <g className="batter-pour" transform={`translate(${pourX} ${pourY})`}>
      <path className="batter-pour-stream" d="M0-34q-3 13 0 34" pathLength="1" />
      <g transform="translate(0 -34)">
        <g className="batter-bowl-tilt"><g transform="translate(-7 -17)">
          <BowlShape full ingredients={pouringIngredients} />
        </g></g>
      </g>
    </g>}
  </svg>
}

function BookCover() {
  return <svg viewBox="0 0 64 49" aria-hidden="true">
    <path d="M7 40 13 8 51 3l8 32-8 7-38 5Z" fill="#e8bd94" stroke="#805e5c" strokeWidth="2" strokeLinejoin="round" />
    <path d="M7 40 15 34l42-6 2 7-8 7-37 5Z" fill="#fff0d4" stroke="#805e5c" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M10 39 15 8 51 3l7 29-9 4Z" fill="#bb8398" stroke="#805e5c" strokeWidth="2" strokeLinejoin="round" />
    <path d="m16 10-4 24m5 7 29-4" stroke="#f6d3df" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M28 15q4-5 8 0 4-6 8-2 3 4-7 13-11-5-9-11Z" fill="#fff0cc" />
    <path d="m44 39 0 8 4-4 4 2-1-8" fill="#8fa585" stroke="#687d67" strokeWidth="1.2" />
  </svg>
}

function RecipeBook({ baking, jelly, secrets, onClose }: { baking: Baking; jelly: KitchenState['jelly']; secrets: readonly SecretRecipe[]; onClose: () => void }) {
  const [page, setPage] = useState(0)
  const isJelly = page === RECIPES.length
  const extra = secrets[page - RECIPES.length - 1]
  const secret = extra && SECRET_RECIPES[extra]
  const recipe = secret ? secret.pan : RECIPES[page] ?? 'cake'
  const base = isJelly ? ['gelatin', 'water'] as const : BAKE_RECIPES[recipe].base
  const label = isJelly ? 'Jelly' : secret ? secret.label : BAKE_RECIPES[recipe].label
  const ideas = isJelly ? ['strawberry', 'orange', 'blueberries'] as const : secret ? secret.flavors : BAKE_RECIPES[recipe].ideas
  const titles = [...RECIPES.map(item => BAKE_RECIPES[item].label), 'Jelly', ...secrets.map(item => SECRET_RECIPES[item].label)]
  const added = isJelly ? jelly?.ingredients ?? [] : baking.ingredients
  return <Modal title="Recipe book" onClose={onClose}>
    <div className="recipe-book">
      <div key={page} className="recipe-spread" role="group" aria-label={'Recipe for ' + label}>
        <div className="recipe-page recipe-left">
          <h3>{label}</h3>
          <div className="recipe-result">{isJelly ? <PreparedArt snack={{ kind: 'jelly', ingredients: [ideas[0]] }} />
            : <BakedArt recipe={recipe} ingredients={secret ? ideas : [ideas[0]]} />}</div>
          <div className="recipe-flavors" aria-label="Ideas for optional flavors">
            {ideas.map(ingredient => <span key={ingredient} role="img" aria-label={INGREDIENTS[ingredient].label}><IngredientArt ingredient={ingredient} /></span>)}
          </div>
        </div>
        <div className="recipe-page">
          <div className="recipe-base" role="list" aria-label="Required ingredients">
            {base.map(ingredient => <span key={ingredient} role="listitem" aria-label={INGREDIENTS[ingredient].label}
              data-added={added.includes(ingredient)}><IngredientArt ingredient={ingredient} /></span>)}
          </div>
          {isJelly ? <div className="recipe-steps" role="img" aria-label="Mix gelatin and water in the mold, chill in the fridge, then take it out">
            <GelatinMold batch={{ phase: 'mixing', ingredients: ['gelatin', 'water'] }} /><Icon name="arrow" />
            <svg viewBox="0 0 60 62" aria-hidden="true">
              <rect x="14" y="3" width="32" height="55" rx="5" fill="#b7d0b4" stroke="#6e9284" strokeWidth="2" />
              <path d="M15 22h30m-25-11v6m0 12v12" fill="none" stroke="#6e9284" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <Icon name="arrow" /><PreparedArt snack={{ kind: 'jelly', ingredients: [] }} />
          </div> : <div className="recipe-steps" role="img" aria-label={'Mix in the bowl, pour into a ' + BAKE_RECIPES[recipe].pan.toLowerCase() + ', then bake'}>
            <BowlArt full /><Icon name="arrow" /><PanArt recipe={recipe} full /><Icon name="arrow" /><OvenArt phase="prep" />
          </div>}
        </div>
      </div>
      <div className="recipe-book-nav">
        <button className="round-button recipe-previous" type="button" aria-label="Previous recipe" disabled={page === 0} onClick={() => setPage(page - 1)}><Icon name="arrow" /></button>
        <div className="recipe-pages" role="group" aria-label="Recipe pages">
          {titles.map((item, index) => <button type="button" key={item} aria-label={item + ' page'}
            aria-pressed={index === page} onClick={() => setPage(index)}><span /></button>)}
        </div>
        <button className="round-button" type="button" aria-label="Next recipe" disabled={page === titles.length - 1} onClick={() => setPage(page + 1)}><Icon name="arrow" /></button>
      </div>
    </div>
  </Modal>
}

export function BakingStation({ baking, panSoil, jelly, hutchOpen, sinkRunning, selected, secrets = [], tools = [], onPick, onAdd, onPour, onClear, onOven, onGoBake, onOpenHutch, onToggleSink, onPanWork, onUseTool }: {
  baking: Baking
  panSoil: KitchenState['panSoil']
  jelly: KitchenState['jelly']
  hutchOpen: boolean
  sinkRunning: boolean
  selected: BakingAddition | null
  secrets?: readonly SecretRecipe[]
  tools?: readonly BakingTool[]
  onPick: (ingredient: Ingredient) => void
  onAdd: (addition: BakingAddition) => void
  onPour: (recipe: Recipe) => void
  onClear: () => void
  onOven: () => void
  onGoBake: () => void
  onOpenHutch: () => void
  onToggleSink: () => void
  onPanWork: (action: Extract<PrepAction, { type: 'scrub-pan' | 'rinse-pan' }>) => void
  onUseTool: (tool: BakingTool) => void
}) {
  const station = useRef<HTMLDivElement>(null)
  const [bookOpen, setBookOpen] = useState(false)
  const [bowlSelected, setBowlSelected] = useState(false)
  const [pouring, setPouring] = useState<Recipe | null>(null)
  const [panToPlace, setPanToPlace] = useState<Recipe | null>(null)
  const [sinkPans, setSinkPans] = useState<Recipe[]>([])
  const [liftedPans, setLiftedPans] = useState<Recipe[]>([])
  const [shinyPans, setShinyPans] = useState<Recipe[]>([])
  const [stamping, setStamping] = useState<BakingTool | null>(null)
  const stampMoment = useMoment()
  const ovenTap = useTouchTap(onOven)
  const phase = baking.phase
  const canPour = (recipe: Recipe) => phase === 'prep' && hasBatter(baking.ingredients, recipe)
  const batterReady = RECIPES.some(canPour)
  const bowlFull = phase === 'prep' && baking.ingredients.length > 0
  const bowlAccepts = selected !== null && canAddToBowl(baking, selected.ingredient)
  const selectedName = selected && INGREDIENTS[selected.ingredient].label
    + (typeof selected.fromBoard?.slice === 'number' ? ' slice' : '')
  const ovenRecipe = phase === 'prep' ? undefined : baking.recipe
  const [stampX, stampY] = phase === 'panned' ? PAN_WORKTOP : [BOWL_X, 301]
  const ovenPhase = phase === 'panned' ? 'prep' : phase
  const serving = phase === 'ready' ? servingName({ kind: 'baked', recipe: baking.recipe, ingredients: baking.ingredients }) : null
  const ovenLabel = serving ? 'Take out ' + serving : phase === 'baking' ? 'Oven baking' : 'Start oven'
  const pansInWater = sinkPans.filter(recipe => !liftedPans.includes(recipe))
  const rinsingPans = sinkRunning ? pansInWater.filter(recipe => panSoil?.[recipe] === 'soapy') : []
  const basinTap = useTouchTap(() => {
    if (panToPlace) placePan(panToPlace)
    else onToggleSink()
  })

  useEffect(() => {
    if (!pouring) return
    const timer = window.setTimeout(() => setPouring(null), BATTER_POUR_TIME)
    return () => window.clearTimeout(timer)
  }, [pouring])

  useEffect(() => {
    if (!shinyPans.length) return
    const timer = window.setTimeout(() => setShinyPans([]), 950)
    return () => window.clearTimeout(timer)
  }, [shinyPans])

  function placePan(recipe: Recipe) {
    setSinkPans(pans => pans.includes(recipe) ? pans : [...pans, recipe])
    setPanToPlace(null)
    setBowlSelected(false)
  }

  function putPanBack(recipe: Recipe) {
    setSinkPans(pans => pans.filter(pan => pan !== recipe))
    setLiftedPans(pans => pans.filter(pan => pan !== recipe))
    setShinyPans(pans => pans.includes(recipe) ? pans.filter(pan => pan !== recipe) : pans)
  }

  function scrubPans(recipes: readonly Recipe[] = pansInWater) {
    const ready = recipes.filter(recipe => pansInWater.includes(recipe) && panSoil?.[recipe] !== 'soapy')
    if (!ready.length) return
    setShinyPans(pans => pans.filter(pan => !ready.includes(pan)))
    for (const recipe of ready) onPanWork({ type: 'scrub-pan', recipe })
  }

  function dropSoap(target: Element | null) {
    const pan = target?.closest('.pan-in-sink')
    const recipe = sinkPans.find(item => pan?.getAttribute('data-item') === 'pan-' + item)
    if (recipe) scrubPans([recipe])
    else if (target?.closest('.kitchen-basin')) scrubPans()
  }

  function pour(recipe: Recipe) {
    if (!canPour(recipe)) return
    setBowlSelected(false)
    if (sinkPans.includes(recipe)) putPanBack(recipe)
    setPanToPlace(null)
    setPouring(recipe)
    onPour(recipe)
    revealInRoom(station.current?.querySelector('.baking-work-area') ?? null)
  }

  function closeBook() {
    setBookOpen(false)
    onGoBake()
    window.requestAnimationFrame(() => revealInRoom(station.current?.querySelector('.baking-work-area') ?? null))
  }

  function useTool(tool: BakingTool) {
    if (!canUseBakingTool(baking, tool)) return
    onUseTool(tool)
    setStamping(tool)
    stampMoment.play(850)
    const target = phase === 'panned' ? `.pan-filled[data-item="pan-${baking.recipe}"]` : '.baking-bowl'
    revealInRoom(station.current?.querySelector(target) ?? null)
  }

  return <div ref={station} className="baking-station" role="group" aria-label="Baking station">
    <div className="baking-work-area" aria-hidden="true" />
    {tools.length > 0 && <>
      <svg className="baking-tool-rack" viewBox="0 0 254 35" aria-hidden="true">
        <rect x="2" y="3" width="250" height="28" rx="9" fill="#d7b592" stroke="#b38c68" strokeWidth="2" />
        <path d="M12 8h229M12 27h229" stroke="#ead0a8" strokeWidth="2" strokeLinecap="round" />
        {BAKING_TOOLS.map((tool, index) => <circle key={tool} cx={31 + index * 48} cy="17" r="3.2" fill="#9b805f" />)}
      </svg>
      {BAKING_TOOLS.map((tool, index) => tools.includes(tool) && <ShelfItem key={tool}
        id={`baking-tool-${tool}`} label={BAKING_TOOL_LABELS[tool]} base={[50 + 48 * index, 82]}
        active={null} className="baking-tool" pressed={tool === 'muffin-stamp' ? !!baking.muffinStamp : baking.cookieShape === tool}
        enabled={canUseBakingTool(baking, tool)} onToggle={() => useTool(tool)} onDropTarget={target => {
          const zone = phase === 'prep' ? 'baking' : tool === 'muffin-stamp' ? 'pan-muffins' : 'pan-cookies'
          if (target?.closest(`[data-drop-zone="${zone}"]`)) useTool(tool)
        }}><BakingToolArt tool={tool} /></ShelfItem>)}
    </>}
    <button type="button" className="recipe-book-cover" aria-label="Open recipe book" aria-haspopup="dialog" onClick={() => setBookOpen(true)}><BookCover /></button>
    {bookOpen && <RecipeBook baking={baking} jelly={jelly} secrets={secrets} onClose={closeBook} />}
    {SHELF.map(([ingredient, x, y]) => <ShelfItem key={ingredient} id={'baking-' + ingredient} label={INGREDIENTS[ingredient].label}
      base={[x, y]} active={null} enabled className={ingredient === 'chocolate' ? 'baking-ingredient' : 'baking-ingredient hutch-pantry-item'}
      pressed={selected?.ingredient === ingredient && !selected.fromBoard}
      onToggle={() => onPick(ingredient)} onDropTarget={target => { if (target?.closest('[data-drop-zone="baking"]')) onAdd({ ingredient }) }}>
      <IngredientArt ingredient={ingredient} />
    </ShelfItem>)}
    <ShelfItem id="baking-bowl" active={null} enabled base={[BOWL_X, 301]} dropZone="baking"
      label={selectedName ? 'Add ' + selectedName + ' to the baking bowl' : 'Mixing bowl'}
      pressed={bowlSelected || bowlAccepts}
      className="baking-bowl"
      onToggle={() => {
        if (selected) onAdd(selected)
        else if (batterReady) {
          setBowlSelected(!bowlSelected)
          if (!bowlSelected || !hutchOpen) onOpenHutch()
        }
      }}
      onDragChange={dragging => { if (dragging && batterReady && !hutchOpen) onOpenHutch() }}
      onDropTarget={target => {
        const recipe = RECIPES.find(item => target?.closest('[data-drop-zone="pan-' + item + '"]'))
        if (recipe) pour(recipe)
      }}><BowlArt full={bowlFull} ingredients={bowlFull ? baking.ingredients : []} /></ShelfItem>
    {stamping && stampMoment.beat !== null && <PlayMoment key={stampMoment.beat} area={[stampX - 32, stampY - 69, 64, 65]} motion="bounce">
      <BakingToolArt tool={stamping} />
    </PlayMoment>}
    <button type="button" className="kitchen-basin" data-drop-zone="sink" data-pan-selected={panToPlace !== null}
      aria-label={panToPlace ? 'Put ' + BAKE_RECIPES[panToPlace].pan.toLowerCase() + ' in sink' : 'Kitchen sink basin'} {...basinTap} />
    {RECIPES.map(recipe => {
      if ((phase === 'baking' || phase === 'ready') && baking.recipe === recipe) return null
      const full = phase === 'panned' && baking.recipe === recipe
      const animating = full && pouring === recipe
      const sinkIndex = sinkPans.indexOf(recipe)
      const inSink = sinkIndex !== -1
      const inHutch = !full && !inSink
      if (inHutch && !hutchOpen) return null
      const base: [number, number] = full ? PAN_WORKTOP : inSink ? [sinkPanX(sinkIndex, sinkPans.length), 338]
        : PAN_HOME[recipe]
      const rinsing = rinsingPans.includes(recipe)
      const ready = !inSink && canPour(recipe)
      const soil = panSoil?.[recipe]
      const label = BAKE_RECIPES[recipe].pan
      return <Fragment key={recipe}>
        <PanRinse running={rinsing} onFinish={() => {
          setShinyPans(pans => pans.includes(recipe) ? pans : [...pans, recipe])
          onPanWork({ type: 'rinse-pan', recipe })
        }} />
        <ShelfItem id={'pan-' + recipe} base={base} active={null} enabled
          label={full ? 'Filled ' + label.toLowerCase() : inSink ? label + ' in sink' : label}
          className={'baking-pan' + (ready ? ' pan-ready' : '') + (full ? ' pan-filled' : '')
            + (inHutch ? ' pan-in-hutch' : '') + (inSink ? ' pan-in-sink' : '') + (animating ? ' pan-pouring' : '')}
          pressed={(ready && bowlSelected) || panToPlace === recipe} dropZone={'pan-' + recipe}
          onDragChange={inSink ? dragging => setLiftedPans(pans => dragging ? [...pans, recipe] : pans.filter(pan => pan !== recipe)) : undefined}
          onToggle={() => {
            if (full) onOven()
            else if (inSink) {
              if (panToPlace) placePan(panToPlace)
              else putPanBack(recipe)
            } else if (ready) pour(recipe)
            else if (panToPlace === recipe) setPanToPlace(null)
            else {
              setPanToPlace(recipe)
              revealInRoom(station.current?.querySelector('.kitchen-wash-area') ?? null)
            }
          }}
          onDropTarget={target => {
            if (full) {
              if (target?.closest('[data-drop-zone="oven"]')) onOven()
            } else if (target?.closest('.kitchen-basin, .pan-in-sink, .kitchen-faucet')) placePan(recipe)
            else if (target && inSink) putPanBack(recipe)
          }}>
          <PanArt recipe={recipe} full={full} soil={soil} rinsing={rinsing} sparkle={inSink && shinyPans.includes(recipe)} bakeStyle={baking}
            pouringIngredients={animating ? baking.ingredients : undefined} />
        </ShelfItem>
      </Fragment>
    })}
    <div className="kitchen-wash-area" aria-hidden="true" />
    <ShelfItem id="dish-soap" label="Dish soap bar" base={[1410, 288]} active={null} enabled className="kitchen-dish-soap"
      onToggle={() => scrubPans()} onDropTarget={dropSoap}>
      <SoapBar />
    </ShelfItem>
    <KitchenSink running={sinkRunning} panPositions={pansInWater.map(recipe => sinkPanX(sinkPans.indexOf(recipe), sinkPans.length))} onToggle={onToggleSink} />
    <button type="button" className="baking-oven" aria-label={ovenLabel} aria-disabled={phase === 'baking'} data-drop-zone="oven"
      data-oven-phase={ovenPhase} data-loaded={phase === 'panned'} {...ovenTap}>
      <OvenArt phase={ovenPhase} recipe={ovenRecipe} ingredients={baking.ingredients} bakeStyle={baking} />
      {phase === 'ready' && <span className="oven-ready-symbol"><Icon name="check" size={18} /></span>}
    </button>
    {(bowlFull || phase === 'panned') && <button type="button" className="kitchen-clear baking-clear" aria-label="Clear batter"
      onClick={() => { setBowlSelected(false); setPouring(null); onClear() }}><Icon name="reset" size={17} /></button>}
  </div>
}
