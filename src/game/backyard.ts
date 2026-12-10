import { CHARACTERS } from './model'
import type { CharacterId, Spot } from './model'
import type { RoomId } from './home'
import { bloomGrownAt, bloomSlot, FLOWER_LIFETIME, flowerGrownAt, flowerKind, flowerWilted, GARDEN_PLANTS, GARDEN_PLOT, GARDEN_SLOTS, isFlower, LEGACY_FLOWERS } from './garden'
import type { CutFlower, FlowerId, GardenBloom, LegacyFlower } from './garden'

export type PawSide = 'left' | 'right'
export type YardPaw = { friend: CharacterId; side: PawSide }
export type VaseTarget = 'vase' | number
export type WaterTarget = 'garden' | VaseTarget
export type YardWatering = { target: WaterTarget; end: Spot; beat: number; carrier?: YardPaw; direction?: PawSide }
export const WATERING_TIME = 1050
export const GARDEN_CENTER = GARDEN_PLOT.x + GARDEN_PLOT.width / 2

export const VASE_SHAPES = ['Flower vase', 'Round peach vase', 'Tall blue vase', 'Lilac pitcher vase', 'Scalloped green vase'] as const
export const VASE_STAND: Spot = { x: 1304, y: 399 }
export type VaseLocation = { room: RoomId; position: Spot } | { holder: CharacterId }
export type FlowerVase = { location: VaseLocation; flowers: readonly CutFlower[]; water: boolean }
export type YardFlowerTarget = YardPaw | VaseTarget
export type WiltedFlower = { slot: number } | { id: number } | { target: YardFlowerTarget; index: number }

export function vaseTarget(id: number): VaseTarget {
  return id === 0 ? 'vase' : id
}

export function yardVases(state: BackyardState): readonly FlowerVase[] {
  return state.vases ?? [{ location: { room: 'backyard', position: VASE_STAND }, flowers: state.vase, water: state.vaseWater }]
}

export function vaseOpening(id: number, position: Spot): Spot {
  return { x: position.x, y: position.y - ([37, 34, 47, 40, 41][id] ?? 37) }
}

export function waterTargetSpot(state: BackyardState, target: WaterTarget, nearX = GARDEN_CENTER): Spot | undefined {
  if (target === 'garden') return {
    x: Math.max(GARDEN_PLOT.x + 24, Math.min(GARDEN_PLOT.x + GARDEN_PLOT.width - 24, nearX)),
    y: GARDEN_PLOT.y + GARDEN_PLOT.soil,
  }
  const id = target === 'vase' ? 0 : target
  const location = yardVases(state)[id]?.location
  if (location && 'room' in location && location.room === 'backyard') return vaseOpening(id, location.position)
}

export function nearbyWaterTarget(feet: Spot, state = backyardState()): WaterTarget | null {
  let nearest: WaterTarget | null = null
  let distance = Infinity
  for (const target of ['garden', ...yardVases(state).map((_, id) => vaseTarget(id))] as const) {
    const spot = waterTargetSpot(state, target, feet.x)
    if (!spot) continue
    const { x, y } = spot
    const across = Math.abs(x - feet.x), down = feet.y - y
    if (across > 92 || down < -24 || down > 125) continue
    const score = Math.hypot(across, (down - 54) * .42)
    if (score < distance) { nearest = target; distance = score }
  }
  return nearest
}

type LooseFlower = { id: number; bed: FlowerId; position?: Spot; grownAt?: number }
export type YardBouquets = Partial<Record<PawSide, readonly CutFlower[]>>
export type BackyardHolding = { bouquets?: YardBouquets; jarSide?: PawSide; fireflies: readonly number[]; flowerTime: number; jarOpening?: number | null }

export const YARD_LIMIT = 10
const LEGACY_BED_SIZE = 3

// Leave room for a swimmer's paws and wake between the banks.
export function pondLanding(point: Spot): Spot {
  return {
    x: Math.max(58, Math.min(337, point.x)),
    y: Math.max(381, Math.min(427, point.y)),
  }
}

export interface BackyardState {
  // Legacy saves kept their own day and night just for the backyard.
  night?: boolean
  // Older saves store growth and picks per planter.
  beds: Partial<Record<LegacyFlower, number>>
  picked?: Partial<Record<LegacyFlower, readonly number[]>>
  garden?: readonly GardenBloom[]
  playTime?: number
  loose: readonly LooseFlower[]
  nextFlower: number
  bouquets: Partial<Record<CharacterId, YardBouquets>>
  vase: readonly CutFlower[]
  vaseWater: boolean
  vases?: readonly FlowerVase[]
  fireflies: readonly number[]
  jar?: YardPaw
  wateringCan?: YardPaw
}

export type BackyardAction =
  | { type: 'water-garden'; slots: readonly number[] }
  | { type: 'pick-flower'; slot: number; position?: Spot; target?: YardFlowerTarget }
  | { type: 'discard-flower'; source: WiltedFlower }
  | { type: 'place-flower'; id: number; target: YardFlowerTarget; position?: Spot }
  | { type: 'move-flower'; id: number; position: Spot }
  | { type: 'take-flower'; source: YardFlowerTarget; position?: Spot }
  | { type: 'water-vase'; target?: VaseTarget }
  | { type: 'move-vase'; id: number; location: VaseLocation }
  | { type: 'catch-firefly'; id: number }
  | { type: 'release-fireflies' }
  | { type: 'hold-jar'; target: YardPaw }
  | { type: 'set-down-jar' }
  | { type: 'hold-can'; target: YardPaw }
  | { type: 'set-down-can' }

const EMPTY_BACKYARD: BackyardState = {
  beds: {}, loose: [], nextFlower: 1, bouquets: {}, vase: [], vaseWater: false, fireflies: [],
}

export function backyardState(state?: BackyardState, grown: readonly LegacyFlower[] = []): BackyardState {
  if (state) return state
  return grown.length ? { ...EMPTY_BACKYARD, beds: Object.fromEntries(grown.map(bed => [bed, LEGACY_BED_SIZE])) } : EMPTY_BACKYARD
}

function samePaw(paw: YardPaw, other?: YardPaw) {
  return paw.friend === other?.friend && paw.side === other.side
}

export function gardenPlacement({ x, y }: Spot): Spot {
  return { x: Math.max(38, Math.min(1482, x)), y: Math.max(100, Math.min(514, y)) }
}

function addLoose(state: BackyardState, flower: CutFlower, position?: Spot): BackyardState {
  return { ...state, loose: [...state.loose, { id: state.nextFlower, bed: flowerKind(flower), grownAt: flowerGrownAt(flower),
    ...(position && { position: gardenPlacement(position) }) }],
    nextFlower: state.nextFlower + 1 }
}

export function gardenBlooms(state: BackyardState): readonly GardenBloom[] {
  if (state.garden) return state.garden
  return LEGACY_FLOWERS.flatMap(flower => {
    const slots = GARDEN_SLOTS.filter(slot => GARDEN_PLANTS[slot][0] === flower)
    const picked = state.picked?.[flower]
    return picked ? slots.filter((_, index) => !picked.includes(index)) : slots.slice(0, state.beds[flower] ?? 0)
  })
}

export function startFlowerAges(state: BackyardState, time: number): BackyardState {
  const start = (flower: CutFlower): CutFlower => typeof flower === 'string' ? { flower, grownAt: time } : flower
  const garden = gardenBlooms(state).map(bloom => typeof bloom === 'number' ? { slot: bloom, grownAt: time } : bloom)
  const loose = state.loose.map(flower => flower.grownAt === undefined ? { ...flower, grownAt: time } : flower)
  const bouquets = Object.fromEntries(Object.entries(state.bouquets).map(([friend, paws]) => [friend, {
    ...(paws.left && { left: paws.left.map(start) }), ...(paws.right && { right: paws.right.map(start) }),
  }]))
  const vases = state.vases?.map(vase => ({ ...vase, flowers: vase.flowers.map(start) }))
  return { ...state, garden, loose, bouquets, vase: state.vase.map(start), ...(vases && { vases }) }
}

export function nextFlowerWilt(state: BackyardState, time: number): number | undefined {
  const inPaws = Object.values(state.bouquets).flatMap(paws => [...paws.left ?? [], ...paws.right ?? []])
  const inVases = yardVases(state).flatMap(vase => vase.flowers)
  const grownTimes = [
    ...gardenBlooms(state).map(bloomGrownAt), ...state.loose.map(flower => flower.grownAt),
    ...inPaws.map(flowerGrownAt), ...inVases.map(flowerGrownAt),
  ]
  let soonest: number | undefined
  for (const grownAt of grownTimes) {
    if (grownAt === undefined) continue
    const deadline = grownAt + FLOWER_LIFETIME
    if (deadline > time && (soonest === undefined || deadline < soonest)) soonest = deadline
  }
  return soonest
}

function withVases(state: BackyardState, vases: readonly FlowerVase[]): BackyardState {
  return { ...state, vases, vase: vases[0].flowers, vaseWater: vases[0].water }
}

function changeVase(state: BackyardState, target: VaseTarget, change: (vase: FlowerVase) => FlowerVase) {
  const id = target === 'vase' ? 0 : target
  const vases = yardVases(state)
  const vase = vases[id]
  if (!vase) return state
  const next = change(vase)
  return next === vase ? state : withVases(state, vases.map((item, index) => index === id ? next : item))
}

function changeFlowers(state: BackyardState, target: YardFlowerTarget, flowers: readonly CutFlower[]) {
  if (typeof target !== 'object') return changeVase(state, target, vase => ({ ...vase, flowers }))
  return { ...state, bouquets: { ...state.bouquets, [target.friend]: { ...state.bouquets[target.friend], [target.side]: flowers } } }
}

function flowersAt(state: BackyardState, target: YardFlowerTarget) {
  return typeof target === 'object' ? state.bouquets[target.friend]?.[target.side] ?? []
    : yardVases(state)[target === 'vase' ? 0 : target]?.flowers
}

function addFlower(state: BackyardState, target: YardFlowerTarget, flower: CutFlower): BackyardState {
  const flowers = flowersAt(state, target)
  if (!flowers || flowers.length >= YARD_LIMIT || (typeof target === 'object' &&
    (samePaw(target, state.jar) || samePaw(target, state.wateringCan)))) return state
  return changeFlowers(state, target, [...flowers, flower])
}

function discardFlower(state: BackyardState, source: WiltedFlower, time: number): BackyardState {
  if ('slot' in source) {
    const garden = gardenBlooms(state)
    const bloom = garden.find(item => bloomSlot(item) === source.slot)
    return bloom !== undefined && flowerWilted(bloomGrownAt(bloom), time)
      ? { ...state, garden: garden.filter(item => bloomSlot(item) !== source.slot) } : state
  }
  if ('id' in source) {
    const loose = state.loose.find(item => item.id === source.id)
    return loose && flowerWilted(loose.grownAt, time)
      ? { ...state, loose: state.loose.filter(item => item.id !== source.id) } : state
  }
  const flowers = flowersAt(state, source.target)
  const flower = flowers?.[source.index]
  return flowers && flower && flowerWilted(flowerGrownAt(flower), time)
    ? changeFlowers(state, source.target, flowers.filter((_, index) => index !== source.index)) : state
}

function moveVase(state: BackyardState, id: number, location: VaseLocation): BackyardState {
  const vases = yardVases(state)
  if (!vases[id] || ('holder' in location &&
    vases.some((vase, index) => index !== id && 'holder' in vase.location && vase.location.holder === location.holder))) return state
  const next = vases.map((vase, index) => index === id ? {
    ...vase, location: 'room' in location ? { ...location, position: gardenPlacement(location.position) } : location,
  } : vase)
  const leftStand = 'holder' in location || location.room !== 'backyard' ||
    Math.hypot(location.position.x - VASE_STAND.x, location.position.y - VASE_STAND.y) >= 38
  if (leftStand && id === vases.length - 1 && next.length < VASE_SHAPES.length) {
    next.push({ location: { room: 'backyard', position: VASE_STAND }, flowers: [], water: false })
  }
  return withVases(state, next)
}

export function updateBackyard(state: BackyardState, action: BackyardAction, firefliesOut = false, time = 0): BackyardState {
  switch (action.type) {
    case 'water-garden': {
      const garden = gardenBlooms(state)
      const requested = new Set(action.slots)
      const planted = new Set(garden.map(bloomSlot))
      const newBlooms = GARDEN_SLOTS.filter(slot => requested.has(slot) && !planted.has(slot)).map(slot => ({ slot, grownAt: time }))
      return newBlooms.length ? { ...state, garden: [...garden, ...newBlooms] } : state
    }
    case 'pick-flower': {
      const blooming = gardenBlooms(state)
      const pickedBloom = blooming.find(bloom => bloomSlot(bloom) === action.slot)
      if (pickedBloom === undefined || flowerWilted(bloomGrownAt(pickedBloom), time)) return state
      const flower = { flower: GARDEN_PLANTS[action.slot][0], grownAt: bloomGrownAt(pickedBloom) ?? time }
      const placed = action.target === undefined ? state : addFlower(state, action.target, flower)
      if (placed === state && state.nextFlower === Number.MAX_SAFE_INTEGER) return state
      const picked = { ...placed, garden: blooming.filter(bloom => bloomSlot(bloom) !== action.slot) }
      return placed === state ? addLoose(picked, flower, action.position) : picked
    }
    case 'discard-flower':
      return discardFlower(state, action.source, time)
    case 'place-flower': {
      const flower = state.loose.find(item => item.id === action.id)
      if (!flower || flowerWilted(flower.grownAt, time)) return state
      const placed = addFlower(state, action.target, { flower: flower.bed, grownAt: flower.grownAt ?? time })
      if (placed !== state) return { ...placed, loose: state.loose.filter(item => item.id !== action.id) }
      return action.position ? updateBackyard(state, { type: 'move-flower', id: action.id, position: action.position }) : state
    }
    case 'move-flower':
      return { ...state, loose: state.loose.map(flower => flower.id === action.id
        ? { ...flower, position: gardenPlacement(action.position) } : flower) }
    case 'take-flower': {
      const flowers = flowersAt(state, action.source)
      const flower = flowers?.at(-1)
      if (!flowers || !flower) return state
      const wilted = flowerWilted(flowerGrownAt(flower), time)
      if (!wilted && state.nextFlower === Number.MAX_SAFE_INTEGER) return state
      const cleared = changeFlowers(state, action.source, flowers.slice(0, -1))
      return wilted ? cleared : addLoose(cleared, flower, action.position)
    }
    case 'water-vase': return changeVase(state, action.target ?? 'vase', vase => vase.water ? vase : { ...vase, water: true })
    case 'move-vase': return moveVase(state, action.id, action.location)
    case 'catch-firefly':
      return firefliesOut && boundedCount(action.id, YARD_LIMIT - 1) && !state.fireflies.includes(action.id)
        ? { ...state, fireflies: [...state.fireflies, action.id] } : state
    case 'release-fireflies': return state.fireflies.length ? { ...state, fireflies: [] } : state
    case 'hold-jar':
      return state.bouquets[action.target.friend]?.[action.target.side]?.length || samePaw(action.target, state.jar) || samePaw(action.target, state.wateringCan)
        ? state : { ...state, jar: action.target }
    case 'hold-can': {
      const first = action.target
      const other: YardPaw = { friend: first.friend, side: first.side === 'left' ? 'right' : 'left' }
      const paw = [first, other].find(target => !state.bouquets[target.friend]?.[target.side]?.length && !samePaw(target, state.jar))
      return !paw || samePaw(paw, state.wateringCan) ? state : { ...state, wateringCan: paw }
    }
    case 'set-down-jar': {
      if (!state.jar) return state
      const { jar: _, ...rest } = state
      return rest
    }
    case 'set-down-can': {
      if (!state.wateringCan) return state
      const { wateringCan: _, ...rest } = state
      return rest
    }
  }
}

const isBed = (value: unknown): value is LegacyFlower => LEGACY_FLOWERS.some(bed => bed === value)
const isFriend = (value: unknown): value is CharacterId => CHARACTERS.some(friend => friend.id === value)
const isSide = (value: unknown): value is PawSide => value === 'left' || value === 'right'
const record = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value)
const boundedCount = (value: unknown, max: number): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max
const isPlayTime = (value: unknown) => boundedCount(value, Number.MAX_SAFE_INTEGER)
const isCutFlower = (value: unknown): value is CutFlower => isFlower(value) || (record(value) && isFlower(value.flower) && isPlayTime(value.grownAt))
const flowerList = (value: unknown): value is CutFlower[] => Array.isArray(value) && value.length <= YARD_LIMIT && value.every(isCutFlower)
const isGardenBloom = (value: unknown): value is GardenBloom => boundedCount(value, GARDEN_SLOTS.length - 1)
  || (record(value) && boundedCount(value.slot, GARDEN_SLOTS.length - 1) && isPlayTime(value.grownAt))
const isSpot = (value: unknown) => record(value) && typeof value.x === 'number' && Number.isFinite(value.x)
  && typeof value.y === 'number' && Number.isFinite(value.y) && value.x >= 38 && value.x <= 1482 && value.y >= 100 && value.y <= 514
const isVase = (value: unknown): value is FlowerVase => record(value) && flowerList(value.flowers) && typeof value.water === 'boolean'
  && record(value.location) && ('holder' in value.location ? isFriend(value.location.holder)
    : typeof value.location.room === 'string' && ['living-room', 'bathroom', 'bedroom', 'kitchen', 'backyard'].includes(value.location.room)
    && isSpot(value.location.position))

export function isBackyardState(value: unknown): value is BackyardState {
  if (!record(value)) return false
  const { night, beds, garden, loose, nextFlower, bouquets, vase, vaseWater, vases, fireflies, jar, wateringCan, playTime } = value
  if ((night !== undefined && typeof night !== 'boolean') || typeof vaseWater !== 'boolean' || !flowerList(vase)) return false
  if (vases !== undefined) {
    if (!Array.isArray(vases) || !vases.length || vases.length > VASE_SHAPES.length || !vases.every(isVase)) return false
    const holders = vases.flatMap(({ location }) => 'holder' in location ? [location.holder] : [])
    if (new Set(holders).size !== holders.length) return false
  }
  if (garden !== undefined && (!Array.isArray(garden) || garden.length > GARDEN_SLOTS.length ||
    !garden.every(isGardenBloom) || new Set(garden.map(bloomSlot)).size !== garden.length)) return false
  if (playTime !== undefined && !isPlayTime(playTime)) return false
  if (!record(beds) || !Object.entries(beds).every(([bed, count]) => isBed(bed) && boundedCount(count, LEGACY_BED_SIZE))) return false
  if (value.picked !== undefined && (!record(value.picked) || !Object.entries(value.picked).every(([bed, slots]) =>
    isBed(bed) && Array.isArray(slots) && slots.length === LEGACY_BED_SIZE - Number(beds[bed]) &&
    slots.every(slot => boundedCount(slot, LEGACY_BED_SIZE - 1)) && new Set(slots).size === slots.length))) return false
  if (!boundedCount(nextFlower, Number.MAX_SAFE_INTEGER) || nextFlower < 1 || !Array.isArray(loose)
    || !loose.every(item => record(item) && boundedCount(item.id, nextFlower - 1) && item.id > 0 && isFlower(item.bed)
      && (item.position === undefined || isSpot(item.position)) && (item.grownAt === undefined || isPlayTime(item.grownAt)))
    || new Set(loose.map(item => item.id)).size !== loose.length) return false
  if (!record(bouquets) || !Object.entries(bouquets).every(([friend, paws]) => isFriend(friend) && record(paws)
    && Object.entries(paws).every(([side, flowers]) => isSide(side) && flowerList(flowers)))) return false
  if (!Array.isArray(fireflies) || fireflies.length > YARD_LIMIT || !fireflies.every(id => boundedCount(id, YARD_LIMIT - 1))
    || new Set(fireflies).size !== fireflies.length) return false
  for (const tool of [jar, wateringCan]) {
    if (tool === undefined) continue
    if (!record(tool) || !isFriend(tool.friend) || !isSide(tool.side)) return false
    const paws = bouquets[tool.friend]
    const held = record(paws) ? paws[tool.side] : undefined
    if (Array.isArray(held) && held.length) return false
  }
  return !record(jar) || !record(wateringCan) || jar.friend !== wateringCan.friend || jar.side !== wateringCan.side
}
