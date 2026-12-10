import type { RoomId } from './home'
import type { CharacterId, Spot } from './model'
import { CHARACTERS } from './model'
import { isPreparedServing, MAX_READY_SERVINGS, takeServingPiece } from './kitchen'
import type { PreparedServing } from './kitchen'

export type PicnicItem = { id: number; snack: PreparedServing }
type PicnicGround = { room: RoomId; position: Spot; open: boolean }
export type Picnic = { contents: readonly PicnicItem[]; location: PicnicGround | { holder: CharacterId } }
export type PicnicDrop = (position: Spot, recipient: CharacterId | null) => void

export const PICNIC_FLOOR: Record<RoomId, number> = {
  kitchen: 411, 'living-room': 413, bedroom: 390, bathroom: 407, backyard: 345,
}

export const FRESH_PICNIC: Picnic = {
  contents: [], location: { room: 'kitchen', position: { x: 1256, y: 449 }, open: false },
}

export function placePicnic(picnic: Picnic, room: RoomId, position: Spot, holder: CharacterId | null): Picnic {
  if (holder) return { ...picnic, location: { holder } }
  return { ...picnic, location: { room, open: false, position: {
    x: Math.max(44, Math.min(1476, position.x)),
    y: Math.max(PICNIC_FLOOR[room] + 9, Math.min(512, position.y)),
  } } }
}

export function packPicnicItem(picnic: Picnic, snack: PreparedServing): Picnic {
  if (picnic.contents.length >= MAX_READY_SERVINGS) return picnic
  const id = (picnic.contents.at(-1)?.id ?? 0) + 1
  return { ...picnic, contents: [...picnic.contents, { id, snack }] }
}

export function takePicnicItem(picnic: Picnic, id: number, piece?: number) {
  if ('holder' in picnic.location || !picnic.location.open) return null
  const item = picnic.contents.find(entry => entry.id === id)
  const portion = item && takeServingPiece(item.snack, piece)
  if (!portion) return null
  return { meal: portion.meal, picnic: { ...picnic, contents: picnic.contents.flatMap(entry => {
    if (entry !== item) return [entry]
    return portion.remaining ? [{ ...entry, snack: portion.remaining }] : []
  }) } }
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

export function isPicnic(value: unknown): value is Picnic {
  if (!record(value) || !record(value.location) || !Array.isArray(value.contents) || value.contents.length > MAX_READY_SERVINGS) return false
  const { location } = value
  const placed = typeof location.room === 'string' && Object.hasOwn(PICNIC_FLOOR, location.room) &&
    typeof location.open === 'boolean' && record(location.position) &&
    typeof location.position.x === 'number' && location.position.x >= 44 && location.position.x <= 1476 &&
    typeof location.position.y === 'number' && location.position.y >= PICNIC_FLOOR[location.room as RoomId] + 9 && location.position.y <= 512
  return ('holder' in location ? CHARACTERS.some(friend => friend.id === location.holder) : placed) &&
    value.contents.every((item, index, items) => record(item) && typeof item.id === 'number' && Number.isSafeInteger(item.id)
      && item.id > (index ? items[index - 1].id : 0) && isPreparedServing(item.snack))
}

export function migratePicnic(value: unknown): Picnic | undefined {
  if (isPicnic(value)) return value
  if (!record(value) || Object.keys(value).some(key => key !== 'food' && key !== 'drink')) return undefined
  const { food, drink } = value
  if (food !== undefined && (!isPreparedServing(food) || food.kind === 'drink')) return undefined
  if (drink !== undefined && (!isPreparedServing(drink) || drink.kind !== 'drink')) return undefined
  return [food, drink].reduce<Picnic>((basket, snack) => snack ? packPicnicItem(basket, snack) : basket, FRESH_PICNIC)
}
