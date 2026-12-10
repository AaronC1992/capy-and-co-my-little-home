import { CHARACTERS } from './model'
import type { CharacterId, Spot } from './model'
import { EMPTY_KITCHEN, isKitchenState, isPreparedServing, migrateKitchen, prepareKitchen, takeServingPiece } from './kitchen'
import type { KitchenState, PrepAction, PreparedServing } from './kitchen'
import { backyardState, isBackyardState, updateBackyard, yardVases } from './backyard'
import type { BackyardAction, BackyardState } from './backyard'
import { LEGACY_FLOWERS } from './garden'
import type { LegacyFlower } from './garden'
import { isWeatherClock } from './weather'
import type { WeatherClock } from './weather'
import { DISCOVERY_IDS, MOUSE_TRAIL, SECRET_RECIPE_IDS } from './discoveries'
import type { DiscoveryId, SecretRecipe } from './discoveries'
import { isPicnic } from './picnic'
import type { Picnic } from './picnic'
import { BAKING_TOOLS } from './bakingTools'
import type { BakingTool } from './bakingTools'
import { isMagnetLayout } from './fridgeMagnets'
import type { MagnetPlacement } from './fridgeMagnets'

export const ROOMS = ['living-room', 'bathroom', 'bedroom', 'kitchen', 'backyard'] as const
export type RoomId = typeof ROOMS[number]
export const ROOM_LAMPS = { 'living-room': ['floor', 'side-table'], bathroom: ['vanity'], bedroom: ['bedside'], kitchen: ['pendant'], backyard: [] } as const satisfies Record<RoomId, readonly string[]>
export type LampId = (typeof ROOM_LAMPS)[RoomId][number]
export type BedSide = 'left' | 'right'
export type ResidentRooms = Record<CharacterId, RoomId[]>

export function residentsInRoom(locations: ResidentRooms, room: RoomId): CharacterId[] {
  return CHARACTERS.filter(friend => locations[friend.id].includes(room)).map(friend => friend.id)
}

export const FOODS = ['apple-slices', 'berry-bowl', 'oat-bites', 'watermelon', 'carrot-sticks', 'cucumber-rounds'] as const
export const DRINKS = ['water', 'apple-juice', 'strawberry-smoothie'] as const
export const SNACKS = [...FOODS, ...DRINKS] as const
export type Snack = typeof SNACKS[number]
export type Drink = typeof DRINKS[number]
export type ServedSnack = Snack | PreparedServing
export const SNACK_LABELS: Record<Snack, string> = {
  'apple-slices': 'Apple slices', 'berry-bowl': 'Berry bowl', 'oat-bites': 'Oat bites',
  watermelon: 'Watermelon wedge', 'carrot-sticks': 'Carrot sticks', 'cucumber-rounds': 'Cucumber rounds',
  water: 'Cool water', 'apple-juice': 'Apple juice', 'strawberry-smoothie': 'Strawberry smoothie',
}

export function isDrink(snack: Snack): snack is Drink {
  return DRINKS.some(drink => drink === snack)
}

export interface ResidentNeeds {
  tummy: number
  clean: number
  rested: number
  joy: number
}

export const ROOM_PLUSHIES = { 'living-room': ['bear', 'bunny'], bedroom: ['sleepy-capy'], bathroom: [], kitchen: [], backyard: [] } as const satisfies Record<RoomId, readonly string[]>
export type PlushieId = (typeof ROOM_PLUSHIES)[RoomId][number]
export const PLUSHIES = Object.values(ROOM_PLUSHIES).flat()
export const PLUSHIE_LABELS: Record<PlushieId, string> = { bear: 'Teddy bear plushie', bunny: 'Bunny plushie', 'sleepy-capy': 'Sleepy capybara plushie' }
// Each unheld plushie rests in its own room. Held ones travel with their friend.
export type Plushies = Partial<Record<PlushieId, CharacterId>>
export const BACKYARD_MOCHI_START: Spot = { x: .535, y: 1 }
export const BATHROOM_MOCHI_START: Spot = { x: .635, y: .95 }

export interface HomeState {
  room: RoomId
  positions?: Partial<Record<CharacterId, Spot>>
  mochiPositions?: Partial<Record<RoomId, Spot>>
  // Left and right pillows, then the center if both pillows are taken. Empty slots keep other heads in place.
  sleepers?: (CharacterId | null)[]
  plushies?: Plushies
  lampsOff?: LampId[]
  kitchen?: KitchenState
  letterMagnets?: readonly MagnetPlacement[]
  fireplaceOn?: boolean
  curtainsClosed?: boolean
  backyardFlowers?: LegacyFlower[]
  backyard?: BackyardState
  weatherClock?: WeatherClock
  discoveries?: readonly DiscoveryId[]
  secretRecipes?: readonly SecretRecipe[]
  bakingTools?: readonly BakingTool[]
  picnic?: Picnic
  mouseTrail?: number
  musicPlaying: boolean
  snack: Snack | null
  activity: { kind: HomeActivity; resident: CharacterId; snack?: ServedSnack } | null
}

// Fractions of the available travel, not pixels: 1 puts the far edge of the resident's body and name tag at the room
// edge.
export function roomPosition(left: number, top: number, room: { width: number; height: number }, resident: { width: number; height: number }): Spot {
  const fraction = (offset: number, travel: number) => travel > 0 ? Math.max(0, Math.min(1, offset / travel)) : 0.5
  return { x: fraction(left, room.width - resident.width), y: fraction(top, room.height - resident.height) }
}

// Friends start near the middle of the panorama.
export const DEFAULT_POSITIONS: Record<CharacterId, Spot> = {
  mochi: { x: 0.5, y: 0.88 }, biscuit: { x: 0.35, y: 0.3 }, cocoa: { x: 0.65, y: 0.3 },
  matcha: { x: 0.21, y: 0.76 }, truffle: { x: 0.79, y: 0.76 },
}

// Rooms used to be half as wide. The old room is now the middle half of the new one, so a friend saved there stays
// beside the same furniture.
export function widenPositions(positions: HomeState['positions']): HomeState['positions'] {
  if (!positions) return positions
  return Object.fromEntries(Object.entries(positions).map(([id, spot]) => [id, { x: 0.25 + spot.x / 2, y: spot.y }]))
}

export type HomeActivity = 'toy' | 'music' | 'dance' | 'bath' | 'nap' | 'story' | 'prepare' | 'feed'

export const ORIGINAL_RESIDENTS = ['mochi', 'biscuit', 'cocoa'] as const satisfies readonly CharacterId[]
interface LegacyHomeState {
  room: RoomId
  musicPlaying: boolean
  snack: Snack | null
  needs: Record<typeof ORIGINAL_RESIDENTS[number], ResidentNeeds>
}

export type HomeAction =
  | { type: 'room'; room: RoomId }
  | { type: 'music' }
  | { type: 'fireplace' }
  | { type: 'curtains' }
  | { type: 'lamp'; lamp: LampId }
  | { type: 'hold'; plushie: PlushieId }
  | { type: 'release'; plushie: PlushieId }
  | { type: 'move'; position: Spot; bedSide: BedSide | null }
  | { type: 'feed'; snack: Snack }
  | { type: 'prepare'; action: PrepAction }
  | { type: 'serve'; id: number; piece?: number }
  | { type: 'backyard'; action: BackyardAction; firefliesOut?: boolean; playTime?: number }

const MAX_NEED = 5

export function freshHome(): HomeState {
  return {
    room: 'living-room',
    musicPlaying: false,
    snack: null,
    activity: null,
  }
}

export function isRoom(value: unknown): value is RoomId {
  return ROOMS.some((room) => room === value)
}

export function isSnack(value: unknown): value is Snack {
  return SNACKS.some((snack) => snack === value)
}

function isPositionMap(value: unknown, isKey: (key: string) => boolean) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const fraction = (n: unknown) => typeof n === 'number' && n >= 0 && n <= 1
  return Object.entries(value).every(([key, spot]: [string, unknown]) =>
    isKey(key) && !!spot && typeof spot === 'object' && 'x' in spot && fraction(spot.x) && 'y' in spot && fraction(spot.y))
}

export function isHomeState(value: unknown): value is HomeState {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const home = value as Record<string, unknown>
  if (Object.keys(home).some((key) => !['room', 'musicPlaying', 'snack', 'activity', 'positions', 'mochiPositions', 'sleepers', 'plushies', 'lampsOff', 'kitchen', 'letterMagnets', 'fireplaceOn', 'curtainsClosed', 'backyardFlowers', 'backyard', 'weatherClock', 'discoveries', 'secretRecipes', 'bakingTools', 'picnic', 'mouseTrail'].includes(key))) return false
  if (home.fireplaceOn !== undefined && typeof home.fireplaceOn !== 'boolean') return false
  if (home.curtainsClosed !== undefined && typeof home.curtainsClosed !== 'boolean') return false
  if (home.backyard !== undefined && !isBackyardState(home.backyard)) return false
  if (home.weatherClock !== undefined && !isWeatherClock(home.weatherClock)) return false
  if (home.discoveries !== undefined && !uniqueMembers(home.discoveries, DISCOVERY_IDS)) return false
  if (home.secretRecipes !== undefined && !uniqueMembers(home.secretRecipes, SECRET_RECIPE_IDS)) return false
  if (home.bakingTools !== undefined && !uniqueMembers(home.bakingTools, BAKING_TOOLS)) return false
  if (home.mouseTrail !== undefined && (typeof home.mouseTrail !== 'number' || !Number.isInteger(home.mouseTrail) || home.mouseTrail < 0 || home.mouseTrail > MOUSE_TRAIL.length)) return false
  if (home.picnic !== undefined && !isPicnic(home.picnic)) return false
  if (home.backyardFlowers !== undefined && (!Array.isArray(home.backyardFlowers)
    || !home.backyardFlowers.every(bed => LEGACY_FLOWERS.some(valid => valid === bed))
    || new Set(home.backyardFlowers).size !== home.backyardFlowers.length)) return false
  if (home.kitchen !== undefined && !isKitchenState(home.kitchen)) return false
  if (home.letterMagnets !== undefined && !isMagnetLayout(home.letterMagnets)) return false
  if (home.lampsOff !== undefined && (!Array.isArray(home.lampsOff)
    || !home.lampsOff.every(id => ROOMS.some(room => ROOM_LAMPS[room].some(lamp => lamp === id)))
    || new Set(home.lampsOff).size !== home.lampsOff.length)) return false
  if (home.plushies !== undefined) {
    if (!home.plushies || typeof home.plushies !== 'object' || Array.isArray(home.plushies)) return false
    const plushies = home.plushies as Record<string, unknown>
    if (!Object.entries(plushies).every(([id, holder]) => PLUSHIES.some(plushie => plushie === id)
      && CHARACTERS.some(friend => friend.id === holder))) return false
    const otherHolders = Object.values(plushies).filter(id => id !== 'mochi')
    if (new Set(otherHolders).size !== otherHolders.length
      || ROOMS.some(room => ROOM_PLUSHIES[room].filter(id => plushies[id] === 'mochi').length > 1)) return false
  }
  if (home.sleepers !== undefined) {
    if (!Array.isArray(home.sleepers) || home.sleepers.length > 3) return false
    const occupied = home.sleepers.filter(id => id !== null)
    if (new Set(occupied).size !== occupied.length || !occupied.every(id => CHARACTERS.some(friend => friend.id === id))) return false
  }
  if (home.positions !== undefined && !isPositionMap(home.positions, id => CHARACTERS.some(friend => friend.id === id))) return false
  if (home.mochiPositions !== undefined && !isPositionMap(home.mochiPositions, isRoom)) return false
  if (!isRoom(home.room) || typeof home.musicPlaying !== 'boolean'
    || (home.snack !== null && !isSnack(home.snack))
    || (home.activity !== null && !isHomeActivity(home.activity))) return false
  return true
}

function uniqueMembers(value: unknown, items: readonly string[]) {
  return Array.isArray(value) && value.length <= items.length && new Set(value).size === value.length
    && value.every(item => typeof item === 'string' && items.includes(item))
}

function isHomeActivity(value: unknown): value is HomeState['activity'] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const activity = value as Record<string, unknown>
  const snack = isSnack(activity.snack) || isPreparedServing(activity.snack)
  return ['toy', 'music', 'dance', 'bath', 'nap', 'story', 'prepare', 'feed'].includes(activity.kind as string)
    && CHARACTERS.some(({ id }) => id === activity.resident)
    && (activity.snack === undefined || snack)
    && (activity.kind !== 'feed' || snack)
}

export function isLegacyHomeState(value: unknown): value is LegacyHomeState {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const home = value as Record<string, unknown>
  if (Object.keys(home).some((key) => !['room', 'musicPlaying', 'snack', 'needs'].includes(key))) return false
  if (!isRoom(home.room) || typeof home.musicPlaying !== 'boolean'
    || (home.snack !== null && !isSnack(home.snack))
    || typeof home.needs !== 'object' || home.needs === null || Array.isArray(home.needs)) return false
  const needs = home.needs as Record<string, unknown>
  return ORIGINAL_RESIDENTS.every(id => {
    const resident = needs[id]
    if (typeof resident !== 'object' || resident === null || Array.isArray(resident)) return false
    const values = resident as Record<string, unknown>
    return ['tummy', 'clean', 'rested', 'joy'].every((key) => Number.isInteger(values[key]) && (values[key] as number) >= 0 && (values[key] as number) <= MAX_NEED)
  })
}

export function wakeResident(home: HomeState, resident: CharacterId): HomeState {
  if (!home.sleepers?.includes(resident)) return home
  return { ...home, sleepers: home.sleepers.map(id => id === resident ? null : id),
    activity: home.activity?.kind === 'nap' && home.activity.resident === resident ? null : home.activity }
}

export function normalizePlushies(home: HomeState): HomeState {
  if (!home.plushies) return home
  const plushies = { ...home.plushies }
  const localMochiToy = ROOM_PLUSHIES[home.room].find(plushie => plushies[plushie] === 'mochi')
  const mochiToy = localMochiToy ?? PLUSHIES.find(plushie => plushies[plushie] === 'mochi')
  const extras = PLUSHIES.filter(plushie => plushie !== mochiToy && plushies[plushie] === 'mochi')
  if (!extras.length) return home
  for (const extra of extras) delete plushies[extra]
  return { ...home, plushies }
}

export function plushieHeldBy(home: HomeState, resident: CharacterId): PlushieId | null {
  return PLUSHIES.find(plushie => home.plushies?.[plushie] === resident) ?? null
}

export function releasePlushies(home: HomeState, resident: CharacterId): HomeState {
  const held = plushieHeldBy(home, resident)
  if (!held) return home
  const plushies = { ...home.plushies }
  delete plushies[held]
  return { ...home, plushies,
    activity: home.activity?.kind === 'toy' && home.activity.resident === resident ? null : home.activity }
}

export function homeReducer(home: HomeState, action: HomeAction, resident: CharacterId | null): HomeState {
  if (action.type === 'fireplace') return home.room === 'living-room' ? { ...home, fireplaceOn: home.fireplaceOn === false } : home
  if (action.type === 'curtains') return home.room === 'living-room' ? { ...home, curtainsClosed: !home.curtainsClosed } : home
  if (action.type === 'room') return home.room === action.room ? home : { ...home, room: action.room, musicPlaying: action.room === 'living-room' && home.musicPlaying, activity: null }
  if (action.type === 'backyard') {
    const interaction = action.action
    const previous = backyardState(home.backyard, home.backyardFlowers)
    if (interaction.type === 'move-vase') {
      const source = yardVases(previous)[interaction.id]?.location
      if (!source || ('room' in source && source.room !== home.room)
        || ('room' in interaction.location && interaction.location.room !== home.room)) return home
    } else if (interaction.type === 'discard-flower' && 'target' in interaction.source) {
      const target = interaction.source.target
      if (typeof target !== 'object') {
        const location = yardVases(previous)[target === 'vase' ? 0 : target]?.location
        if (!location || ('room' in location && location.room !== home.room)) return home
      }
    } else if (home.room !== 'backyard' && interaction.type !== 'set-down-jar' && interaction.type !== 'set-down-can'
      && !(interaction.type === 'hold-can' && previous.wateringCan)
      && !(interaction.type === 'release-fireflies' && previous.jar)
      && !(interaction.type === 'take-flower' && typeof interaction.source === 'object')) return home
    const backyard = updateBackyard(previous, interaction, action.firefliesOut, action.playTime)
    return backyard === previous ? home : { ...home, backyard }
  }
  if (action.type === 'prepare') {
    if (home.room !== 'kitchen' && action.action.type !== 'finish-baking' && action.action.type !== 'finish-jelly') return home
    if (action.action.type === 'use-baking-tool' && !home.bakingTools?.includes(action.action.tool)) return home
    const previous = migrateKitchen(home.kitchen) ?? EMPTY_KITCHEN
    const kitchen = prepareKitchen(previous, action.action)
    return kitchen === previous ? home : { ...home, kitchen }
  }
  if (action.type === 'lamp') {
    if (!ROOM_LAMPS[home.room].some(id => id === action.lamp)) return home
    const off = home.lampsOff ?? []
    return { ...home, lampsOff: off.includes(action.lamp) ? off.filter(id => id !== action.lamp) : [...off, action.lamp] }
  }
  // The radio is a piece of furniture: anyone, or an empty room, can switch it.
  if (action.type === 'music') return home.room === 'living-room'
    ? { ...home, musicPlaying: !home.musicPlaying, activity: resident ? { kind: 'music', resident } : null }
    : home
  if (action.type === 'release') {
    const holder = home.plushies?.[action.plushie]
    return holder ? releasePlushies(home, holder) : home
  }
  if (resident === null) return home

  switch (action.type) {
    case 'hold': {
      const holder = home.plushies?.[action.plushie]
      if (holder === resident || (!holder && !ROOM_PLUSHIES[home.room].some(id => id === action.plushie))) return home
      // Swapping toys returns the old one to its shelf.
      const plushies: Plushies = { ...releasePlushies(home, resident).plushies, [action.plushie]: resident }
      return { ...home, plushies, activity: { kind: 'toy', resident } }
    }
    case 'move': {
      const moved = resident === 'mochi'
        ? { ...home, mochiPositions: { ...home.mochiPositions, [home.room]: action.position } }
        : { ...home, positions: { ...home.positions, [resident]: action.position } }
      if (home.room !== 'bedroom') return moved
      if (!action.bedSide) return wakeResident(moved, resident)
      const sleepers = Array.from({ length: 3 }, (_, i) => {
        const occupant = home.sleepers?.[i]
        return occupant === resident ? null : occupant ?? null
      })
      const near = action.bedSide === 'left' ? 0 : 1
      const slot = !sleepers[near] ? near : !sleepers[1 - near] ? 1 - near : 2
      if (sleepers[slot]) return moved
      sleepers[slot] = resident
      return { ...moved, sleepers, activity: { kind: 'nap', resident } }
    }
    case 'feed':
      if (home.room !== 'kitchen') return home
      return { ...home, snack: null, activity: { kind: 'feed', resident, snack: action.snack } }
    case 'serve': {
      if (home.room !== 'kitchen') return home
      const previous = migrateKitchen(home.kitchen)
      if (!previous) return home
      const serving = previous.ready.find(item => item.id === action.id)
      if (!serving) return home
      const result = takeServingPiece(serving.snack, action.piece)
      if (!result) return home
      const { meal, remaining } = result
      const ready = previous.ready.flatMap(item => item.id === serving.id ? (remaining ? [{ ...item, snack: remaining }] : []) : [item])
      return { ...home, kitchen: { ...previous, ready }, snack: null, activity: { kind: 'feed', resident, snack: meal } }
    }
  }
}
