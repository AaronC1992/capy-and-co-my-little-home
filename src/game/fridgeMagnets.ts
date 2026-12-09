import type { Spot } from './model'
import type { RoomId } from './home'

export const COLD_DOORS = {
  freezer: { x: 851, y: 121, width: 235, height: 80 },
  fridge: { x: 851, y: 204, width: 235, height: 203 },
} as const
export type Compartment = keyof typeof COLD_DOORS
export type MagnetPlacement = Spot & { id: number; door: Compartment }

export const LETTER_MAGNETS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZAADEEHILMMNNOORSTU'
export const MAGNET_SIZE = 29
export const MAGNET_INSET = Math.ceil(MAGNET_SIZE / 2)
const FRIDGE_COLUMNS = [879, 905, 931, 957, 983, 1009, 1035, 1061]

function titleMagnets(): MagnetPlacement[] {
  const unused = new Set(Array.from(LETTER_MAGNETS, (_, id) => id))
  return ['MY', 'LITTLE', 'HOME'].flatMap((word, row) => Array.from(word, (letter, column) => {
    const id = [...unused].find(candidate => LETTER_MAGNETS[candidate] === letter)!
    unused.delete(id)
    return { id, door: 'fridge', x: 951 + (column - (word.length - 1) / 2) * 24, y: 246 + row * 26 }
  }))
}

const STARTING_MAGNETS = titleMagnets()
const STARTING_IDS = new Set(STARTING_MAGNETS.map(magnet => magnet.id))
const HUNT_IDS = Array.from(LETTER_MAGNETS, (_, id) => id).filter(id => !STARTING_IDS.has(id))

const HIDING_SPOTS: readonly (readonly [room: RoomId, x: number, y: number])[] = [
  ['living-room', 118, 187], ['living-room', 237, 263], ['living-room', 494, 318], ['living-room', 805, 130],
  ['living-room', 967, 381], ['living-room', 1124, 158], ['living-room', 1481, 165],
  ['bathroom', 113, 374], ['bathroom', 235, 119], ['bathroom', 390, 140], ['bathroom', 457, 365],
  ['bathroom', 605, 338], ['bathroom', 1365, 167],
  ['bedroom', 157, 98], ['bedroom', 269, 417], ['bedroom', 473, 352], ['bedroom', 615, 223],
  ['bedroom', 959, 359], ['bedroom', 1240, 376], ['bedroom', 1435, 275],
  ['kitchen', 112, 94], ['kitchen', 315, 214], ['kitchen', 541, 281], ['kitchen', 780, 230],
  ['kitchen', 1190, 130], ['kitchen', 1420, 182],
  ['backyard', 58, 337], ['backyard', 275, 310], ['backyard', 348, 246], ['backyard', 746, 232],
  ['backyard', 1000, 241], ['backyard', 1454, 218],
]

export const HIDDEN_MAGNETS = HIDING_SPOTS.map(([room, x, y], index) => ({ id: HUNT_IDS[index], room, x, y }))

// Fill the blank space beneath the words first, then use the edges and the gaps between the rows.
const COLLECTION_SPOTS = [324, 350, 376, 220, 298, 272, 246].flatMap(y =>
  FRIDGE_COLUMNS.filter(x => x > 879 || y > 285).map(x => ({ x, y })),
)

export function magnetsWithMoves(moves: readonly MagnetPlacement[]): MagnetPlacement[] {
  const moved = new Set(moves.map(({ id }) => id))
  return [...STARTING_MAGNETS.filter(({ id }) => !moved.has(id)), ...moves]
}

export function placeMagnet(moves: readonly MagnetPlacement[], magnet: MagnetPlacement): MagnetPlacement[] {
  const bounds = COLD_DOORS[magnet.door]
  const x = Math.round(Math.max(bounds.x + MAGNET_INSET, Math.min(magnet.x, bounds.x + bounds.width - MAGNET_INSET)))
  const y = Math.round(Math.max(bounds.y + MAGNET_INSET, Math.min(magnet.y, bounds.y + bounds.height - MAGNET_INSET)))
  return [...moves.filter(({ id }) => id !== magnet.id), { ...magnet, x, y }]
}

export function collectMagnet(moves: readonly MagnetPlacement[], id: number): readonly MagnetPlacement[] {
  if (!HUNT_IDS.includes(id) || moves.some(magnet => magnet.id === id)) return moves
  const onFridge = magnetsWithMoves(moves).filter(magnet => magnet.door === 'fridge')
  let landing = COLLECTION_SPOTS[0]
  let widestGap = -1
  for (const spot of COLLECTION_SPOTS) {
    const gap = Math.min(...onFridge.map(magnet => Math.max(Math.abs(magnet.x - spot.x), Math.abs(magnet.y - spot.y))))
    if (gap >= 25) {
      landing = spot
      break
    }
    if (gap > widestGap) {
      landing = spot
      widestGap = gap
    }
  }
  return placeMagnet(moves, { ...landing, id, door: 'fridge' })
}

function isMagnet(value: unknown): value is MagnetPlacement {
  if (typeof value !== 'object' || value === null) return false
  const { id, door, x, y } = value as Partial<MagnetPlacement>
  if (typeof id !== 'number' || !Number.isInteger(id) || id < 0 || id >= LETTER_MAGNETS.length
    || (door !== 'fridge' && door !== 'freezer') || typeof x !== 'number' || typeof y !== 'number') return false
  const bounds = COLD_DOORS[door]
  return x >= bounds.x + MAGNET_INSET && x <= bounds.x + bounds.width - MAGNET_INSET
    && y >= bounds.y + MAGNET_INSET && y <= bounds.y + bounds.height - MAGNET_INSET
}

export function isMagnetLayout(value: unknown): value is MagnetPlacement[] {
  return Array.isArray(value) && value.length <= LETTER_MAGNETS.length && value.every(isMagnet)
    && new Set(value.map(({ id }) => id)).size === value.length
}
