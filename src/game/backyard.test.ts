import { describe, expect, it } from 'vitest'
import { backyardState, isBackyardState, nearbyWaterTarget, updateBackyard, YARD_LIMIT } from './backyard'

describe('backyard play', () => {
  it('requires watering to pick flowers and keeps separate ten-flower limits for each paw and the vase', () => {
    const pick = { type: 'pick-flower', bed: 'daisies' } as const
    const water = { type: 'water-bed', bed: 'daisies' } as const
    let yard = backyardState()
    expect(updateBackyard(yard, pick)).toBe(yard)
    const left = { friend: 'mochi', side: 'left' } as const
    const right = { friend: 'mochi', side: 'right' } as const

    for (const target of [left, right, 'vase'] as const) {
      for (let i = 0; i < YARD_LIMIT; i++) {
        if (!yard.beds.daisies) yard = updateBackyard(yard, water)
        yard = updateBackyard(yard, pick)
        const place = { type: 'place-flower', id: yard.loose[0].id, target } as const
        yard = updateBackyard(yard, place)
        expect(updateBackyard(yard, place)).toBe(yard)
      }
    }
    expect(yard.bouquets.mochi?.left).toHaveLength(10)
    expect(yard.bouquets.mochi?.right).toHaveLength(10)
    expect(yard.vase).toHaveLength(10)
    yard = updateBackyard(updateBackyard(yard, water), pick)
    for (const target of [left, right, 'vase'] as const) {
      expect(updateBackyard(yard, { type: 'place-flower', id: yard.loose[0].id, target })).toBe(yard)
    }
    const watered = updateBackyard(yard, { type: 'water-vase' })
    expect(watered.vaseWater).toBe(true)
    const released = updateBackyard(watered, { type: 'take-flower', source: right })
    expect(released.bouquets.mochi?.right).toHaveLength(9)
    expect(released.loose).toHaveLength(2)
    expect(isBackyardState(JSON.parse(JSON.stringify(released)))).toBe(true)
  })

  it('catches each firefly once at night and keeps the jar in one empty paw at a time', () => {
    let yard = backyardState()
    const first = { type: 'catch-firefly', id: 0 } as const
    expect(updateBackyard(yard, first)).toBe(yard)
    for (let id = 0; id < YARD_LIMIT; id++) yard = updateBackyard(yard, { type: 'catch-firefly', id }, true)
    expect(yard.fireflies).toHaveLength(10)
    expect(updateBackyard(yard, first, true)).toBe(yard)
    expect(updateBackyard(yard, { type: 'catch-firefly', id: 10 }, true)).toBe(yard)
    const target = { friend: 'mochi', side: 'right' } as const
    yard = updateBackyard(yard, { type: 'hold-jar', target })
    expect(yard.jar).toEqual(target)
    expect(isBackyardState(JSON.parse(JSON.stringify(yard)))).toBe(true)
    yard = updateBackyard(yard, { type: 'set-down-jar' })
    expect(yard.fireflies).toHaveLength(10)
    expect(yard.jar).toBeUndefined()
    expect(updateBackyard(yard, { type: 'release-fireflies' }).fireflies).toEqual([])
  })

  it('holds the watering can in a free paw and keeps nearby watering targets distinct', () => {
    const left = { friend: 'mochi', side: 'left' } as const
    const right = { friend: 'mochi', side: 'right' } as const
    let yard = updateBackyard(backyardState(), { type: 'hold-jar', target: left })
    yard = updateBackyard(yard, { type: 'hold-can', target: left })
    expect(yard.jar).toEqual(left)
    expect(yard.wateringCan).toEqual(right)
    expect(isBackyardState(JSON.parse(JSON.stringify(yard)))).toBe(true)
    expect(isBackyardState({ ...yard, wateringCan: left })).toBe(false)
    expect(updateBackyard(yard, { type: 'hold-jar', target: right })).toBe(yard)
    expect(updateBackyard(yard, { type: 'set-down-can' }).wateringCan).toBeUndefined()
    expect(nearbyWaterTarget({ x: 969, y: 422 })).toBe('daisies')
    expect(nearbyWaterTarget({ x: 1090, y: 424 })).toBe('tulips')
    expect(nearbyWaterTarget({ x: 1279, y: 424 })).toBe('vase')
    expect(nearbyWaterTarget({ x: 810, y: 450 })).toBeNull()
    expect(nearbyWaterTarget({ x: 969, y: 261 })).toBeNull()
  })
})
