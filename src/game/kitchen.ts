import type { Spot } from './model'

export const INGREDIENTS = {
  apple: { label: 'Apple', color: '#ed494b' },
  blueberries: { label: 'Blueberries', color: '#4667e5' },
  strawberry: { label: 'Strawberry', color: '#e73552' },
  watermelon: { label: 'Watermelon', color: '#f35c65' },
  carrot: { label: 'Carrot', color: '#f79540' },
  cucumber: { label: 'Cucumber', color: '#7acb83' },
  oats: { label: 'Oats', color: '#dac592' },
  water: { label: 'Water jug', color: '#d6ebf1' },
  banana: { label: 'Banana', color: '#f8d45e' },
  orange: { label: 'Orange', color: '#fa922d' },
  grapes: { label: 'Grapes', color: '#9653c4' },
  pineapple: { label: 'Pineapple', color: '#f8c440' },
  milk: { label: 'Milk', color: '#fff5e9' },
  ice: { label: 'Ice cubes', color: '#e0f1fa' },
  flour: { label: 'Flour', color: '#fff0d8' },
  sugar: { label: 'Sugar', color: '#f9dfdb' },
  egg: { label: 'Egg', color: '#dfac83' },
  butter: { label: 'Butter', color: '#f8d87f' },
  chocolate: { label: 'Baking chocolate bar', color: '#92634e' },
  'frozen-blueberries': { label: 'Frozen blueberries', color: '#4667e5' },
  'frozen-strawberries': { label: 'Frozen strawberries', color: '#e73552' },
  'frozen-mango': { label: 'Frozen mango', color: '#ffbb46' },
} as const

export type Ingredient = keyof typeof INGREDIENTS
const BATTER_BASE = ['flour', 'egg', 'milk', 'butter'] as const
const SWEET_BATTER = [...BATTER_BASE, 'sugar'] as const
export const BAKE_RECIPES = {
  cake: { label: 'Cake', pan: 'Cake pan', base: SWEET_BATTER, ideas: ['apple', 'strawberry', 'carrot'] },
  cookies: { label: 'Cookies', pan: 'Cookie pan', base: SWEET_BATTER, ideas: ['chocolate', 'carrot', 'oats'] },
  muffins: { label: 'Muffins', pan: 'Muffin pan', base: SWEET_BATTER, ideas: ['blueberries', 'banana', 'chocolate'] },
  bread: { label: 'Bread', pan: 'Loaf pan', base: BATTER_BASE, ideas: ['banana', 'apple', 'oats'] },
} as const satisfies Record<string, { label: string; pan: string; base: readonly Ingredient[]; ideas: readonly Ingredient[] }>
export type Recipe = keyof typeof BAKE_RECIPES
export type PanSoil = 'dirty' | 'soapy'
export type Baking = { ingredients: readonly Ingredient[] } & (
  { phase: 'prep' } | { phase: 'panned' | 'ready'; recipe: Recipe } | { phase: 'baking'; recipe: Recipe; endsAt: number }
)
export type Station = 'plate' | 'blender'
type ColorBand = readonly number[]
type Blend = { mix: number; bands?: readonly ColorBand[] }
export type DrinkServing = { kind: 'drink'; ingredients: readonly Ingredient[]; mix?: number; bands?: readonly ColorBand[]; warm?: boolean }
export type BakedServing = { kind: 'baked'; recipe: Recipe; ingredients: readonly Ingredient[] }
export type PlateServing = { kind: 'plate'; ingredients: readonly Ingredient[]; whole?: readonly number[] }
export type JellyServing = { kind: 'jelly'; ingredients: readonly Ingredient[] }
export type PreparedServing = PlateServing | DrinkServing | BakedServing | JellyServing
export type ReadyServing = { id: number; snack: PreparedServing; position: Spot }
type CuttingBoard = { ingredient: Ingredient; slices: readonly number[] | null }
export type BakingAddition = { ingredient: Ingredient; fromBoard?: { slice: number | null } }

export interface KitchenState {
  plate: readonly Ingredient[]
  plateWhole?: readonly number[]
  blender: readonly Ingredient[]
  blend: Blend | null
  board?: CuttingBoard
  baking?: Baking
  panSoil?: Partial<Record<Recipe, PanSoil>>
  ready: readonly ReadyServing[]
  nextId: number
}

export type PrepAction = { type: 'add'; station: 'blender'; ingredient: Ingredient }
  | { type: 'load-board'; ingredient: Ingredient }
  | { type: 'chop' }
  | { type: 'plate-slice'; ingredient: Ingredient; slice: number }
  | { type: 'plate-whole'; ingredient: Ingredient; fromBoard?: boolean }
  | { type: 'clear-board' }
  | { type: 'clear'; station: Station }
  | { type: 'finish-plate' }
  | { type: 'blend'; mix: number }
  | { type: 'pour' }
  | { type: 'move-serving'; id: number; position: Spot }
  | ({ type: 'add-baking' } & BakingAddition)
  | { type: 'pour-batter'; recipe: Recipe }
  | { type: 'clear-baking' }
  | { type: 'start-baking'; now: number }
  | { type: 'finish-baking'; now: number }
  | { type: 'collect-baking' }
  | { type: 'make-jelly' | 'warm-drink'; ingredient?: Ingredient }
  | { type: 'scrub-pan' | 'rinse-pan'; recipe: Recipe }

export const MAX_INGREDIENTS = 10
export const MAX_BAKING_FLAVORS = 10
export const MAX_READY_SERVINGS = 10
export const BLEND_TIME = 2200
export const MIN_BLEND_TIME = 100
export const BAKE_TIME = 5600
export const EMPTY_BOWL: Baking = { phase: 'prep', ingredients: [] }
export const RECIPES = Object.keys(BAKE_RECIPES) as Recipe[]
export const EMPTY_KITCHEN: KitchenState = { plate: [], blender: [], blend: null, ready: [], nextId: 1 }
export const POUR_SPOT: Spot = { x: 775, y: 339 }

const SERVING_SPOTS: readonly Spot[] = [
  { x: 672, y: 407 }, { x: 595, y: 407 }, { x: 1100, y: 298 }, { x: 1137, y: 434 }, { x: 1410, y: 434 },
  { x: 935, y: 450 }, { x: 1011, y: 451 }, { x: 689, y: 457 }, { x: 760, y: 458 }, { x: 830, y: 459 },
]

export function blenderOnly(ingredient: Ingredient): boolean {
  return ingredient === 'water' || ingredient === 'milk' || ingredient === 'ice'
}

export function bakingOnly(ingredient: Ingredient): boolean {
  return ingredient === 'flour' || ingredient === 'sugar' || ingredient === 'egg' || ingredient === 'butter' || ingredient === 'chocolate'
}

export function frozenFruit(ingredient: Ingredient): boolean {
  return ingredient === 'frozen-blueberries' || ingredient === 'frozen-strawberries' || ingredient === 'frozen-mango'
}

const JELLY_FRUIT: readonly Ingredient[] = ['apple', 'blueberries', 'strawberry', 'watermelon', 'banana', 'orange', 'grapes', 'pineapple']
export const jellyFruit = (ingredient: Ingredient) => JELLY_FRUIT.includes(ingredient)

export function canPlate(ingredient: Ingredient): boolean {
  return !blenderOnly(ingredient) && !bakingOnly(ingredient)
}

function bakingStaple(ingredient: Ingredient) {
  const staples: readonly Ingredient[] = SWEET_BATTER
  return staples.includes(ingredient)
}

export function bakingFlavors(ingredients: readonly Ingredient[]): Ingredient[] {
  return ingredients.filter(ingredient => !bakingStaple(ingredient))
}

function bakeable(ingredient: Ingredient) {
  return ingredient !== 'water' && ingredient !== 'ice'
}

export function canAddToBowl(baking: Baking, ingredient: Ingredient) {
  return baking.phase === 'prep' && bakeable(ingredient) && (bakingStaple(ingredient)
    ? !baking.ingredients.includes(ingredient)
    : bakingFlavors(baking.ingredients).length < MAX_BAKING_FLAVORS)
}

export function hasBatter(ingredients: readonly Ingredient[], recipe: Recipe) {
  return BAKE_RECIPES[recipe].base.every(ingredient => ingredients.includes(ingredient))
}

function spotTaken(ready: readonly ReadyServing[], spot: Spot) {
  return ready.some(item => Math.abs(item.position.x - spot.x) < 48 && Math.abs(item.position.y - spot.y) < 34)
}

function retainedServings(kitchen: KitchenState) {
  return kitchen.ready.slice(-(MAX_READY_SERVINGS - 1))
}

export function blenderDrink(kitchen: KitchenState): DrinkServing | null {
  return kitchen.blend && { kind: 'drink', ingredients: kitchen.blender, ...kitchen.blend }
}

export function pourSpotTaken(kitchen: KitchenState) {
  return spotTaken(retainedServings(kitchen), POUR_SPOT)
}

function setOutServing(kitchen: KitchenState, snack: PreparedServing, position: Spot): KitchenState {
  const ready = [...retainedServings(kitchen), { id: kitchen.nextId, snack, position }]
  return { ...kitchen, ready, nextId: kitchen.nextId + 1 }
}

function withoutSlice(board: CuttingBoard, slice: number): CuttingBoard | undefined {
  const slices = board.slices?.filter(piece => piece !== slice)
  return slices?.length ? { ...board, slices } : undefined
}

export function prepareKitchen(kitchen: KitchenState, action: PrepAction): KitchenState {
  const baking = kitchen.baking ?? EMPTY_BOWL
  switch (action.type) {
    case 'add': {
      const { ingredient } = action
      if (kitchen.blender.length >= MAX_INGREDIENTS || bakingOnly(ingredient)) return kitchen
      if (kitchen.blend && addsColor(ingredient)) {
        const colored = kitchen.blender.some(addsColor) ? mixedBands(kitchen.blender, kitchen.blend.mix, kitchen.blend.bands) : []
        return { ...kitchen, blender: [...kitchen.blender, ingredient], blend: { mix: 0, bands: [...colored, rgb(INGREDIENTS[ingredient].color)] } }
      }
      return { ...kitchen, blender: [...kitchen.blender, ingredient] }
    }
    case 'load-board':
      return !canPlate(action.ingredient) ? kitchen : { ...kitchen, board: { ingredient: action.ingredient, slices: null } }
    case 'chop':
      return kitchen.board?.slices === null ? { ...kitchen, board: { ...kitchen.board, slices: [0, 1, 2] } } : kitchen
    case 'plate-slice': {
      const board = kitchen.board
      if (board?.ingredient !== action.ingredient || !board.slices?.includes(action.slice) || kitchen.plate.length >= MAX_INGREDIENTS) return kitchen
      return { ...kitchen, plate: [...kitchen.plate, action.ingredient], board: withoutSlice(board, action.slice) }
    }
    case 'plate-whole': {
      if (!canPlate(action.ingredient) || kitchen.plate.length >= MAX_INGREDIENTS) return kitchen
      if (action.fromBoard && (kitchen.board?.ingredient !== action.ingredient || kitchen.board.slices !== null)) return kitchen
      return { ...kitchen, ...(action.fromBoard && { board: undefined }), plate: [...kitchen.plate, action.ingredient],
        plateWhole: [...(kitchen.plateWhole ?? []), kitchen.plate.length] }
    }
    case 'clear-board':
      return kitchen.board ? { ...kitchen, board: undefined } : kitchen
    case 'finish-plate': {
      if (!kitchen.plate.length) return kitchen
      const retained = retainedServings(kitchen)
      const position = SERVING_SPOTS.find(spot => !spotTaken(retained, spot)) ?? SERVING_SPOTS[0]
      const snack: PlateServing = { kind: 'plate', ingredients: kitchen.plate, ...(kitchen.plateWhole && { whole: kitchen.plateWhole }) }
      return setOutServing({ ...kitchen, plate: [], plateWhole: undefined }, snack, position)
    }
    case 'blend':
      return !kitchen.blender.length || !Number.isFinite(action.mix) || action.mix <= 0 || action.mix > 1
        ? kitchen : { ...kitchen, blend: { ...kitchen.blend, mix: Math.min(1, (kitchen.blend?.mix ?? 0) + action.mix) } }
    case 'pour': {
      const drink = blenderDrink(kitchen)
      return !drink || pourSpotTaken(kitchen) ? kitchen : setOutServing({ ...kitchen, blender: [], blend: null }, drink, POUR_SPOT)
    }
    case 'add-baking': {
      const { ingredient, fromBoard } = action
      if (!canAddToBowl(baking, ingredient)) return kitchen
      const batch = { ...baking, ingredients: [...baking.ingredients, ingredient] }
      if (!fromBoard) return { ...kitchen, baking: batch }
      const board = kitchen.board
      const { slice } = fromBoard
      if (board?.ingredient !== ingredient || (slice === null ? board.slices !== null : !board.slices?.includes(slice))) return kitchen
      return { ...kitchen, baking: batch, board: slice === null ? undefined : withoutSlice(board, slice) }
    }
    case 'pour-batter':
      return baking.phase === 'prep' && hasBatter(baking.ingredients, action.recipe)
        ? { ...kitchen, baking: { phase: 'panned', recipe: action.recipe, ingredients: baking.ingredients } } : kitchen
    case 'clear-baking':
      if (baking.phase === 'panned') {
        return { ...kitchen, baking: undefined, panSoil: { ...kitchen.panSoil, [baking.recipe]: 'dirty' } }
      }
      return baking.phase === 'prep' && baking.ingredients.length > 0 ? { ...kitchen, baking: undefined } : kitchen
    case 'start-baking':
      return baking.phase === 'panned' && validTime(action.now)
        ? { ...kitchen, baking: { ...baking, phase: 'baking', endsAt: action.now + BAKE_TIME } } : kitchen
    case 'finish-baking':
      return baking.phase === 'baking' && validTime(action.now) && action.now >= baking.endsAt
        ? { ...kitchen, baking: { recipe: baking.recipe, ingredients: baking.ingredients, phase: 'ready' } } : kitchen
    case 'collect-baking': {
      if (baking.phase !== 'ready') return kitchen
      const retained = retainedServings(kitchen)
      const position = [{ x: 426, y: 345 }, { x: 481, y: 345 }, ...SERVING_SPOTS].find(spot => !spotTaken(retained, spot)) ?? SERVING_SPOTS[0]
      return setOutServing({ ...kitchen, baking: undefined, panSoil: { ...kitchen.panSoil, [baking.recipe]: 'dirty' } },
        { kind: 'baked', recipe: baking.recipe, ingredients: baking.ingredients }, position)
    }
    case 'make-jelly':
    case 'warm-drink': {
      const retained = retainedServings(kitchen)
      const position = SERVING_SPOTS.find(spot => !spotTaken(retained, spot)) ?? SERVING_SPOTS[0]
      const ingredient = action.ingredient
      if (action.type === 'make-jelly') {
        return setOutServing(kitchen, { kind: 'jelly', ingredients: ingredient && jellyFruit(ingredient) ? [ingredient] : [] }, position)
      }
      const flavor: Ingredient = ingredient && (jellyFruit(ingredient) || ingredient === 'chocolate') ? ingredient : 'chocolate'
      return setOutServing(kitchen, { kind: 'drink', ingredients: ['milk', flavor], mix: 1, warm: true }, position)
    }
    case 'scrub-pan':
    case 'rinse-pan': {
      const { recipe } = action
      if (baking.phase !== 'prep' && baking.recipe === recipe) return kitchen
      const soil = kitchen.panSoil?.[recipe]
      if (action.type === 'scrub-pan') {
        return soil === 'soapy' ? kitchen : { ...kitchen, panSoil: { ...kitchen.panSoil, [recipe]: 'soapy' } }
      }
      if (soil !== 'soapy') return kitchen
      const panSoil = { ...kitchen.panSoil }
      delete panSoil[recipe]
      return { ...kitchen, panSoil }
    }
    case 'move-serving':
      if (!validPosition(action.position) || !kitchen.ready.some(item => item.id === action.id)) return kitchen
      return { ...kitchen, ready: kitchen.ready.map(item => item.id === action.id ? { ...item, position: action.position } : item) }
    case 'clear':
      if (kitchen[action.station].length === 0) return kitchen
      return action.station === 'blender' ? { ...kitchen, blender: [], blend: null } : { ...kitchen, plate: [], plateWhole: undefined }
  }
}

export function blendProgress(elapsed: number): number {
  return Math.max(0, Math.min(1, elapsed / BLEND_TIME))
}

export function isSmoothie(snack: PreparedServing): boolean {
  return snack.kind === 'drink' && snack.ingredients.some(ingredient => ingredient === 'ice' || frozenFruit(ingredient)) && snack.ingredients.some(addsColor)
}

export function servingName(snack: PreparedServing): string {
  if (snack.kind === 'plate') return 'Snack plate'
  if (snack.kind === 'jelly') return 'Wobbly jelly'
  if (snack.kind === 'baked') {
    const name = BAKE_RECIPES[snack.recipe].label
    const flavors = [...new Set(bakingFlavors(snack.ingredients))]
    if (!flavors.length) return name
    const names = flavors.map(ingredient => ingredient === 'chocolate' ? 'chocolate' : INGREDIENTS[ingredient].label.toLowerCase())
    const flavored = `${new Intl.ListFormat('en', { type: 'conjunction' }).format(names)} ${name.toLowerCase()}`
    return flavored.charAt(0).toUpperCase() + flavored.slice(1)
  }
  if (snack.warm) return snack.ingredients.includes('chocolate') ? 'Hot cocoa' : 'Warm fruit milk'
  if (snack.ingredients.every(ingredient => ingredient === 'water' || ingredient === 'ice')) return 'Ice water'
  if (isSmoothie(snack)) return 'Smoothie'
  return snack.ingredients.includes('milk') ? 'Milkshake' : 'Juice'
}

function rgb(hex: string): readonly number[] {
  return [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16))
}

function addsColor(ingredient: Ingredient) {
  return ingredient !== 'water' && ingredient !== 'ice'
}

function drinkColors(ingredients: readonly Ingredient[]): readonly (readonly number[])[] {
  const colored = ingredients.filter(addsColor)
  return colored.length ? colored.map(ingredient => rgb(INGREDIENTS[ingredient].color)) : [rgb(INGREDIENTS.water.color)]
}

function average(colors: readonly (readonly number[])[]): number[] {
  return [0, 1, 2].map(index => colors.reduce((sum, color) => sum + color[index], 0) / colors.length)
}

function blendedColor(colors: readonly ColorBand[]): ColorBand {
  const base = average(colors)
  const loud = colors.filter(color => Math.max(...color) - Math.min(...color) > 34)
  // Nearby colors reinforce one another. Each ingredient still contributes its own weight to the average.
  const strength = loud.length ? Math.max(...loud.map(color => loud.filter(other =>
    Math.hypot(color[0] - other[0], color[1] - other[1], color[2] - other[2]) <= 55).length)) : 0
  const concentration = Math.min(.4, Math.max(0, strength - 1) * .044) * (strength / colors.length)
  const gray = .2126 * base[0] + .7152 * base[1] + .0722 * base[2]
  return base.map(channel => Math.max(0, Math.min(255, (channel + (channel - gray) * concentration) * (1 - concentration * .4))))
}

function cssColor(channels: readonly number[]): string {
  return `rgb(${channels.map(channel => Math.round(channel)).join(', ')})`
}

function mixedBands(ingredients: readonly Ingredient[], mix: number, previous?: readonly ColorBand[]): ColorBand[] {
  const colors = drinkColors(ingredients)
  const mixed = blendedColor(colors)
  const amount = mix ** 1.6
  return (previous ?? colors).map(color => color.map((channel, index) => channel + (mixed[index] - channel) * amount))
}

export function drinkBandColors(ingredients: readonly Ingredient[], mix: number, previous?: readonly ColorBand[]): string[] {
  return mixedBands(ingredients, mix, previous).map(cssColor)
}

export function drinkColor(ingredients: readonly Ingredient[]): string {
  return cssColor(blendedColor(drinkColors(ingredients)))
}

function isIngredient(value: unknown): value is Ingredient {
  return typeof value === 'string' && Object.hasOwn(INGREDIENTS, value)
}

function ingredientList(value: unknown, station: Station): value is Ingredient[] {
  return Array.isArray(value) && (value.length <= MAX_INGREDIENTS
    // Earlier blenders accepted every distinct pantry ingredient. Those saved batches can still be poured.
    || (station === 'blender' && value.length <= 14 && new Set(value).size === value.length && !value.some(frozenFruit)))
    && value.every(item => isIngredient(item) && (station === 'plate' ? canPlate(item) : !bakingOnly(item)))
}

function validBoard(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const { ingredient, slices } = value as Record<string, unknown>
  return isIngredient(ingredient) && canPlate(ingredient)
    && (slices === null || (Array.isArray(slices) && slices.length > 0 && slices.length <= 3
      && new Set(slices).size === slices.length && slices.every(slice => slice === 0 || slice === 1 || slice === 2)))
}

function validPosition(value: unknown): value is Spot {
  if (!value || typeof value !== 'object') return false
  const spot = value as Record<string, unknown>
  return typeof spot.x === 'number' && spot.x >= 0 && spot.x <= 1520
    && typeof spot.y === 'number' && spot.y >= 0 && spot.y <= 520
}

function validBlend(value: unknown, ingredients: readonly Ingredient[]) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !ingredients.length) return false
  const blend = value as Record<string, unknown>
  return typeof blend.mix === 'number' && blend.mix >= 0 && blend.mix <= 1
    && (blend.bands === undefined || (Array.isArray(blend.bands) && blend.bands.length === drinkColors(ingredients).length
      && blend.bands.every(color => Array.isArray(color) && color.length === 3 && color.every(channel => typeof channel === 'number' && channel >= 0 && channel <= 255))))
}

function validTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function validWhole(value: unknown, count: number) {
  return value === undefined || (Array.isArray(value) && new Set(value).size === value.length
    && value.every(index => Number.isInteger(index) && index >= 0 && index < count))
}

function isRecipe(value: unknown): value is Recipe {
  return typeof value === 'string' && Object.hasOwn(BAKE_RECIPES, value)
}

function validBatter(ingredients: unknown): ingredients is Ingredient[] {
  return Array.isArray(ingredients) && ingredients.length <= MAX_BAKING_FLAVORS + SWEET_BATTER.length
    && ingredients.every((ingredient, index) => isIngredient(ingredient) && bakeable(ingredient)
      && (!bakingStaple(ingredient) || ingredients.indexOf(ingredient) === index))
    && bakingFlavors(ingredients).length <= MAX_BAKING_FLAVORS
}

function validBaking(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const { recipe, ingredients, phase, endsAt } = value as Record<string, unknown>
  if (!validBatter(ingredients)) return false
  if (phase === 'prep') return true
  return isRecipe(recipe) && hasBatter(ingredients, recipe)
    && (phase === 'panned' || phase === 'ready' || (phase === 'baking' && validTime(endsAt)))
}

export function isKitchenState(value: unknown): value is KitchenState {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const kitchen = value as Record<string, unknown>
  return ingredientList(kitchen.plate, 'plate') && ingredientList(kitchen.blender, 'blender')
    && validWhole(kitchen.plateWhole, kitchen.plate.length)
    && (kitchen.board === undefined || validBoard(kitchen.board))
    && (kitchen.baking === undefined || validBaking(kitchen.baking))
    && (kitchen.panSoil === undefined || (kitchen.panSoil !== null && typeof kitchen.panSoil === 'object'
      && !Array.isArray(kitchen.panSoil) && Object.entries(kitchen.panSoil).every(([recipe, soil]) =>
        isRecipe(recipe) && (soil === 'dirty' || soil === 'soapy'))))
    && (kitchen.blend === null || validBlend(kitchen.blend, kitchen.blender))
    && typeof kitchen.nextId === 'number' && Number.isSafeInteger(kitchen.nextId) && kitchen.nextId > 0
    && Array.isArray(kitchen.ready) && kitchen.ready.length <= MAX_READY_SERVINGS
    && kitchen.ready.every((entry, index, ready) => entry && typeof entry === 'object'
      && Number.isSafeInteger(entry.id) && entry.id > 0 && entry.id < (kitchen.nextId as number)
      && (index === 0 || entry.id > ready[index - 1].id) && validPosition(entry.position) && isPreparedServing(entry.snack))
}

export function isPreparedServing(value: unknown): value is PreparedServing {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const dish = value as Record<string, unknown>
  if (dish.kind === 'baked') return isRecipe(dish.recipe) && validBatter(dish.ingredients) && dish.ingredients.length > 0
  if (dish.kind === 'jelly') return Array.isArray(dish.ingredients) && dish.ingredients.length <= 1 && dish.ingredients.every(ingredient => JELLY_FRUIT.includes(ingredient))
  if (dish.kind === 'drink' && dish.warm === true) {
    return Array.isArray(dish.ingredients) && dish.ingredients.length === 2 && dish.ingredients[0] === 'milk'
      && (dish.ingredients[1] === 'chocolate' || JELLY_FRUIT.includes(dish.ingredients[1]))
      && (dish.mix === undefined ? dish.bands === undefined : validBlend(dish, dish.ingredients))
  }
  return (dish.kind === 'drink' || dish.kind === 'plate')
    && ingredientList(dish.ingredients, dish.kind === 'drink' ? 'blender' : 'plate') && dish.ingredients.length > 0
    && (dish.kind !== 'plate' || validWhole(dish.whole, dish.ingredients.length))
    && (dish.kind !== 'drink' || dish.warm === undefined || dish.warm === false)
    && (dish.kind !== 'drink' || (dish.mix === undefined && dish.bands === undefined) || validBlend(dish, dish.ingredients))
}

export function migrateKitchen(value: unknown, legacyBake = false): KitchenState | null {
  if (legacyBake && value && typeof value === 'object' && 'baking' in value && value.baking && typeof value.baking === 'object') {
    const { recipe, ingredients, phase, endsAt } = value.baking as Record<string, unknown>
    if (isRecipe(recipe) && validBatter(ingredients)) {
      const batch = phase === 'prep' ? { phase, ingredients }
        : { phase, recipe, endsAt, ingredients: [...new Set([...ingredients, ...BAKE_RECIPES[recipe].base])] }
      const migrated = { ...value, baking: batch }
      if (isKitchenState(migrated)) return migrated
    }
  }
  if (isKitchenState(value)) return value
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const old = value as Record<string, unknown>
  if (!ingredientList(old.plate, 'plate') || !ingredientList(old.blender, 'blender')) return null
  const kitchen = { ...EMPTY_KITCHEN, plate: old.plate, blender: old.blender }
  if (Array.isArray(old.ready)) {
    const ready = old.ready.map((entry, index) => ({ ...entry, position: SERVING_SPOTS[index] }))
    const placed = { ...kitchen, ready, nextId: old.nextId }
    return isKitchenState(placed) ? placed : null
  }
  if (typeof old.blended !== 'boolean' || (old.blended && !old.blender.length)) return null
  return old.blended ? { ...kitchen, blend: { mix: 1 } } : kitchen
}

