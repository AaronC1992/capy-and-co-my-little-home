import type { Spot } from './model'

export const SQUIRREL_TRUNKS = {
  pond: { x: 105, y: 328 },
  swing: { x: 441, y: 340 },
  shed: { x: 1507, y: 362 },
} as const
export type SquirrelTree = keyof typeof SQUIRREL_TRUNKS
export type AcornForage = { kind: 'foraging'; position: Spot; tree: SquirrelTree; startedAt: number }
export type YardAcorn = { kind: 'placed'; position: Spot } | AcornForage | { kind: 'eaten' }

export const ACORN_SIZE = 44
export const FRESH_ACORN: YardAcorn = { kind: 'placed', position: { x: 443, y: 427 } }

export function placeYardAcorn(point: Spot, now: number, onTree?: string): YardAcorn {
  const position = { x: Math.max(24, Math.min(1496, point.x)), y: Math.max(ACORN_SIZE, Math.min(518, point.y)) }
  let near: SquirrelTree | undefined
  let closest = 1
  for (const tree of Object.keys(SQUIRREL_TRUNKS) as SquirrelTree[]) {
    if (tree === onTree) return { kind: 'foraging', position, tree, startedAt: now }
    const base = SQUIRREL_TRUNKS[tree]
    const distance = Math.hypot((position.x - base.x) / 86, (position.y - ACORN_SIZE / 2 - base.y) / 63)
    if (distance <= closest) {
      near = tree
      closest = distance
    }
  }
  return near ? { kind: 'foraging', position, tree: near, startedAt: now } : { kind: 'placed', position }
}
