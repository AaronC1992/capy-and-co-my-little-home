import { describe, expect, it } from 'vitest'
import { FRESH_ACORN, placeYardAcorn, SQUIRREL_TRUNKS } from './yardAcorn'

describe('the backyard acorn', () => {
  it('keeps a drop away from trees exactly where it lands and inside the yard', () => {
    const place = { x: 856, y: 487 }
    expect(placeYardAcorn(place, 100)).toEqual({ kind: 'placed', position: place })
    expect(placeYardAcorn({ x: 848, y: 720 }, 100)).toEqual({ kind: 'placed', position: { x: 848, y: 518 } })
    expect(placeYardAcorn({ x: 443, y: 427 }, 100)).toEqual(FRESH_ACORN)
  })

  it('attracts the matching squirrel near each trunk while preserving the acorn drop position', () => {
    for (const [tree, trunk] of Object.entries(SQUIRREL_TRUNKS)) {
      const position = { x: trunk.x - 30, y: trunk.y + 28 }
      expect(placeYardAcorn(position, 123)).toEqual({ kind: 'foraging', tree, position, startedAt: 123 })
    }
  })

  it('counts a drop directly on the canopy even when it is far above the trunk base', () => {
    const position = { x: 433, y: 121 }
    expect(placeYardAcorn(position, 456, 'swing')).toEqual({ kind: 'foraging', position, tree: 'swing', startedAt: 456 })
    expect(placeYardAcorn(position, 456)).toEqual({ kind: 'placed', position })
  })

  it('judges how close the visible acorn is to the tree, including the front edge of the bank', () => {
    const position = { x: 407, y: 416 }
    expect(placeYardAcorn(position, 123)).toEqual({ kind: 'foraging', tree: 'swing', position, startedAt: 123 })
  })
})
