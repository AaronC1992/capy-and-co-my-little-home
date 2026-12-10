import { CHARACTERS } from './model'
import type { CharacterId, Spot } from './model'

export const BACKYARD_BEDS = ['daisies', 'tulips', 'sunflowers'] as const
export type BackyardBed = typeof BACKYARD_BEDS[number]
export type PawSide = 'left' | 'right'
export type YardPaw = { friend: CharacterId; side: PawSide }
export type WaterTarget = BackyardBed | 'vase'
export type YardWatering = { target: WaterTarget; beat: number; carrier?: YardPaw; direction?: PawSide }
export const WATERING_TIME = 1050
export const WATER_TARGETS: Record<WaterTarget, Spot> = {
  daisies: { x: 955, y: 342 }, tulips: { x: 1074, y: 342 },
  sunflowers: { x: 1193, y: 342 }, vase: { x: 1305, y: 361 },
}

export function nearbyWaterTarget(feet: Spot): WaterTarget | null {
  let nearest: WaterTarget | null = null
  let distance = Infinity
  for (const target of [...BACKYARD_BEDS, 'vase'] as const) {
    const { x, y } = WATER_TARGETS[target]
    const across = Math.abs(x - feet.x), down = feet.y - y
    if (across > 92 || down < -24 || down > 125) continue
    const score = Math.hypot(across, (down - 54) * .42)
    if (score < distance) { nearest = target; distance = score }
  }
  return nearest
}

type FlowerTray = { id: number; bed: BackyardBed }
export type YardBouquets = Partial<Record<PawSide, readonly BackyardBed[]>>
export type BackyardHolding = { bouquets?: YardBouquets; jarSide?: PawSide; fireflies: readonly number[] }

export const YARD_LIMIT = 10
export const FLOWERS_PER_BED = 3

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
  beds: Partial<Record<BackyardBed, number>>
  loose: readonly FlowerTray[]
  nextFlower: number
  bouquets: Partial<Record<CharacterId, YardBouquets>>
  vase: readonly BackyardBed[]
  vaseWater: boolean
  fireflies: readonly number[]
  jar?: YardPaw
  wateringCan?: YardPaw
}

export type BackyardAction =
  | { type: 'water-bed'; bed: BackyardBed }
  | { type: 'pick-flower'; bed: BackyardBed }
  | { type: 'place-flower'; id: number; target: YardPaw | 'vase' }
  | { type: 'take-flower'; source: YardPaw | 'vase' }
  | { type: 'water-vase' }
  | { type: 'catch-firefly'; id: number }
  | { type: 'release-fireflies' }
  | { type: 'hold-jar'; target: YardPaw }
  | { type: 'set-down-jar' }
  | { type: 'hold-can'; target: YardPaw }
  | { type: 'set-down-can' }

const EMPTY_BACKYARD: BackyardState = {
  beds: {}, loose: [], nextFlower: 1, bouquets: {}, vase: [], vaseWater: false, fireflies: [],
}

export function backyardState(state?: BackyardState, grown: readonly BackyardBed[] = []): BackyardState {
  if (state) return state
  return grown.length ? { ...EMPTY_BACKYARD, beds: Object.fromEntries(grown.map(bed => [bed, FLOWERS_PER_BED])) } : EMPTY_BACKYARD
}

function samePaw(paw: YardPaw, other?: YardPaw) {
  return paw.friend === other?.friend && paw.side === other.side
}

function addLoose(state: BackyardState, bed: BackyardBed): BackyardState {
  return { ...state, loose: [...state.loose, { id: state.nextFlower, bed }], nextFlower: state.nextFlower + 1 }
}

function trayHasSpace(state: BackyardState) {
  return state.loose.length < YARD_LIMIT && state.nextFlower < Number.MAX_SAFE_INTEGER
}

function changeFlowers(state: BackyardState, target: YardPaw | 'vase', flowers: readonly BackyardBed[]) {
  if (target === 'vase') return { ...state, vase: flowers }
  return { ...state, bouquets: { ...state.bouquets, [target.friend]: { ...state.bouquets[target.friend], [target.side]: flowers } } }
}

function flowersAt(state: BackyardState, target: YardPaw | 'vase') {
  return target === 'vase' ? state.vase : state.bouquets[target.friend]?.[target.side] ?? []
}

export function updateBackyard(state: BackyardState, action: BackyardAction, firefliesOut = false): BackyardState {
  switch (action.type) {
    case 'water-bed':
      return state.beds[action.bed] === FLOWERS_PER_BED ? state : { ...state, beds: { ...state.beds, [action.bed]: FLOWERS_PER_BED } }
    case 'pick-flower': {
      const count = state.beds[action.bed] ?? 0
      if (!count || !trayHasSpace(state)) return state
      return addLoose({ ...state, beds: { ...state.beds, [action.bed]: count - 1 } }, action.bed)
    }
    case 'place-flower': {
      const flower = state.loose.find(item => item.id === action.id)
      const flowers = flowersAt(state, action.target)
      if (!flower || flowers.length >= YARD_LIMIT || (action.target !== 'vase' &&
        (samePaw(action.target, state.jar) || samePaw(action.target, state.wateringCan)))) return state
      return changeFlowers({ ...state, loose: state.loose.filter(item => item.id !== action.id) }, action.target, [...flowers, flower.bed])
    }
    case 'take-flower': {
      const flowers = flowersAt(state, action.source)
      const bed = flowers.at(-1)
      return !bed || !trayHasSpace(state) ? state : addLoose(changeFlowers(state, action.source, flowers.slice(0, -1)), bed)
    }
    case 'water-vase': return state.vaseWater ? state : { ...state, vaseWater: true }
    case 'catch-firefly':
      return firefliesOut && boundedCount(action.id, YARD_LIMIT - 1) && !state.fireflies.includes(action.id)
        ? { ...state, fireflies: [...state.fireflies, action.id] } : state
    case 'release-fireflies': return state.fireflies.length ? { ...state, fireflies: [] } : state
    case 'hold-jar':
      return flowersAt(state, action.target).length || samePaw(action.target, state.jar) || samePaw(action.target, state.wateringCan)
        ? state : { ...state, jar: action.target }
    case 'hold-can': {
      const first = action.target
      const other: YardPaw = { friend: first.friend, side: first.side === 'left' ? 'right' : 'left' }
      const paw = [first, other].find(target => !flowersAt(state, target).length && !samePaw(target, state.jar))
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

const isBed = (value: unknown): value is BackyardBed => BACKYARD_BEDS.some(bed => bed === value)
const isFriend = (value: unknown): value is CharacterId => CHARACTERS.some(friend => friend.id === value)
const isSide = (value: unknown): value is PawSide => value === 'left' || value === 'right'
const record = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value)
const boundedCount = (value: unknown, max: number): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max
const flowerList = (value: unknown): value is BackyardBed[] => Array.isArray(value) && value.length <= YARD_LIMIT && value.every(isBed)

export function isBackyardState(value: unknown): value is BackyardState {
  if (!record(value)) return false
  const { night, beds, loose, nextFlower, bouquets, vase, vaseWater, fireflies, jar, wateringCan } = value
  if ((night !== undefined && typeof night !== 'boolean') || typeof vaseWater !== 'boolean' || !flowerList(vase)) return false
  if (!record(beds) || !Object.entries(beds).every(([bed, count]) => isBed(bed) && boundedCount(count, FLOWERS_PER_BED))) return false
  if (!boundedCount(nextFlower, Number.MAX_SAFE_INTEGER) || nextFlower < 1 || !Array.isArray(loose) || loose.length > YARD_LIMIT
    || !loose.every(item => record(item) && boundedCount(item.id, nextFlower - 1) && item.id > 0 && isBed(item.bed))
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
