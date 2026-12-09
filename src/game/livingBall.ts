import type { CharacterId, Spot } from './model'

export const BALL_BASKET: Spot = { x: 1466, y: 355 }
export const BALL_FLOOR: Spot = { x: 1419, y: 448 }
export const BALL_ROOM = { width: 1520, height: 520 }
export type BallMove = 'throw' | 'roll' | 'drop'
export type BallPose = { kind: 'catch' | 'roll' | 'throw'; side: -1 | 1 }
export type BallReaction = BallPose & { friend: CharacterId }
export interface BallFriend {
  id: CharacterId
  left: number
  top: number
  width: number
  height: number
}

export interface BallPlan {
  kind: 'throw' | 'roll'
  from: Spot
  to: Spot
  friend?: CharacterId
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const center = (friend: BallFriend) => friend.left + friend.width / 2

export function ballContact(friend: BallFriend, kind: 'throw' | 'roll', origin: Spot): Spot {
  if (kind === 'throw') return { x: center(friend), y: friend.top + friend.height * .733 }
  const side = origin.x < center(friend) ? -1 : 1
  return { x: clamp(center(friend) + side * friend.width * .222, 17, 1503), y: clamp(friend.top + friend.height * .886, 60, 502) }
}

export function ballFloor(point: Spot) {
  return { x: clamp(point.x, 18, 1502), y: clamp(point.y, 414, 502) }
}

export function planBall(from: Spot, pointer: Spot, friends: readonly BallFriend[], lifted: boolean): BallPlan {
  const direct = friends.find(friend => Math.abs(pointer.x - center(friend)) <= friend.width * .29 + 10
    && pointer.y >= friend.top + friend.height * .17 && pointer.y <= friend.top + friend.height * .95 + 15)
  const kind = direct ? pointer.y < direct.top + direct.height * .813 ? 'throw' : 'roll' : lifted ? 'throw' : 'roll'
  if (direct) return { kind, from, to: ballContact(direct, kind, from), friend: direct.id }

  const dx = pointer.x - from.x
  const reach = Math.sign(dx) * clamp(Math.abs(dx) * .75, 50, 185)
  const to = ballFloor({ x: pointer.x + reach, y: pointer.y })
  const travel = to.x - from.x
  let closest: BallFriend | undefined
  let closestFraction = Infinity
  for (const friend of friends) {
    if (Math.abs(travel) < 12) break
    const contact = ballContact(friend, kind, from)
    const fraction = (contact.x - from.x) / travel
    if (fraction < .02 || fraction > 1.07 || fraction >= closestFraction) continue
    const projected = from.y + (pointer.y - from.y) * Math.min(1, fraction * 1.35)
    const height = kind === 'roll' ? ballFloor({ x: 0, y: projected }).y : projected
    const tolerance = kind === 'roll' ? 43 : 72
    if (Math.abs(contact.y - height) > tolerance) continue
    closest = friend
    closestFraction = fraction
  }
  return closest ? { kind, from, to: ballContact(closest, kind, from), friend: closest.id } : { kind, from, to }
}

export function flightPoint(from: Spot, to: Spot, kind: BallMove, progress: number) {
  const t = clamp(progress, 0, 1)
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  const arc = kind === 'throw' ? clamp(distance * .22, 30, 102) : kind === 'drop' ? 24 : 0
  const glide = kind === 'roll' ? 1 - (1 - t) ** 1.65 : t
  return {
    x: from.x + (to.x - from.x) * glide,
    y: from.y + (to.y - from.y) * glide - 4 * arc * t * (1 - t),
  }
}
