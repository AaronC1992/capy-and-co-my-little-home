import { describe, expect, it } from 'vitest'
import { backyardState, gardenBlooms, isBackyardState, nearbyWaterTarget, nextFlowerWilt, startFlowerAges, updateBackyard, VASE_STAND, waterTargetSpot, yardVases, YARD_LIMIT } from './backyard'
import { bloomSlot, FLOWER_LIFETIME, GARDEN_FLOWERS, GARDEN_PLANTS, GARDEN_SLOTS, wateredGardenSlots } from './garden'
import { freshHome, homeReducer } from './home'

describe('backyard play', () => {
  const waterAll = { type: 'water-garden', slots: GARDEN_SLOTS } as const

  it('picks the flower the player pulled and places it directly at the drop destination', () => {
    let yard = updateBackyard(backyardState(), waterAll)
    const position = { x: 1010, y: 460 }
    yard = updateBackyard(yard, { type: 'pick-flower', slot: 11, position })
    expect(gardenBlooms(yard).map(bloomSlot)).toEqual(GARDEN_SLOTS.filter(slot => slot !== 11))
    expect(yard.loose).toEqual([{ id: 1, bed: 'bluebell', position, grownAt: 0 }])
    const target = { friend: 'mochi', side: 'left' } as const
    yard = updateBackyard(yard, { type: 'pick-flower', slot: 5, position, target })
    expect(yard.loose).toHaveLength(1)
    expect(yard.bouquets.mochi?.left).toEqual([{ flower: 'gold-tulip', grownAt: 0 }])
    yard = updateBackyard(yard, { type: 'move-flower', id: 1, position: { x: 430, y: 410 } })
    expect(yard.loose[0].position).toEqual({ x: 430, y: 410 })
    expect(isBackyardState(JSON.parse(JSON.stringify(yard)))).toBe(true)
    expect(gardenBlooms(updateBackyard(yard, waterAll)).map(bloomSlot).sort((a, b) => a - b)).toEqual(GARDEN_SLOTS)
  })

  it('shows the unpicked blooms from older planters and grows every flower in the mixed garden together', () => {
    const legacy = { ...backyardState(), beds: { tulips: 2, daisies: 1 }, picked: { tulips: [1] } }
    expect(isBackyardState(legacy)).toBe(true)
    expect(gardenBlooms(legacy)).toEqual([0, 2, 12])
    const garden = updateBackyard(legacy, waterAll)
    expect(new Set(gardenBlooms(garden).map(bloom => GARDEN_PLANTS[bloomSlot(bloom)][0]))).toEqual(new Set(Object.keys(GARDEN_FLOWERS)))
    expect(isBackyardState({ ...garden, garden: [1, 1] })).toBe(false)
  })

  it('grows only the sprouts along the watering path and gives each bloom its own time', () => {
    const from = { x: 918, y: 312 }, to = { x: 965, y: 312 }
    expect(wateredGardenSlots({ ...from, y: 415 }, { ...to, y: 415 })).toEqual([])
    const slots = wateredGardenSlots(from, to)
    expect(slots).toEqual([0, 1, 2])
    let yard = updateBackyard(backyardState(), { type: 'water-garden', slots }, false, 2000)
    yard = updateBackyard(yard, { type: 'water-garden', slots: [2, 3] }, false, 6000)
    expect(gardenBlooms(yard)).toEqual([...slots.map(slot => ({ slot, grownAt: 2000 })), { slot: 3, grownAt: 6000 }])
    const clear = { type: 'discard-flower', source: { slot: 2 } } as const
    expect(updateBackyard(yard, clear, false, 2000 + FLOWER_LIFETIME - 1)).toBe(yard)
    const clearedAt = 2000 + FLOWER_LIFETIME
    expect(nextFlowerWilt(yard, clearedAt)).toBe(6000 + FLOWER_LIFETIME)
    yard = updateBackyard(yard, clear, false, clearedAt)
    yard = updateBackyard(yard, { type: 'water-garden', slots: [2] }, false, clearedAt)
    expect(gardenBlooms(yard).at(-1)).toEqual({ slot: 2, grownAt: clearedAt })
  })

  it('preserves flower ages through picking and refilling a vase, and removes only the wilted flower tapped', () => {
    let yard = startFlowerAges({ ...backyardState(), vase: ['daisies'] }, 50)
    yard = updateBackyard(yard, { type: 'water-garden', slots: [11] }, false, 500)
    yard = updateBackyard(yard, { type: 'pick-flower', slot: 11 }, false, 550)
    yard = updateBackyard(yard, { type: 'place-flower', id: 1, target: 'vase' }, false, 1000)
    expect(yard.vase).toEqual([{ flower: 'daisies', grownAt: 50 }, { flower: 'bluebell', grownAt: 500 }])
    expect(nextFlowerWilt(yard, 1000)).toBe(FLOWER_LIFETIME + 50)
    const clear = { type: 'discard-flower', source: { target: 'vase', index: 0 } } as const
    yard = updateBackyard(yard, clear, false, FLOWER_LIFETIME + 50)
    expect(yard.vase).toEqual([{ flower: 'bluebell', grownAt: 500 }])
    expect(nextFlowerWilt(yard, FLOWER_LIFETIME + 50)).toBe(FLOWER_LIFETIME + 500)
    expect(yard.loose).toEqual([])
    expect(isBackyardState(JSON.parse(JSON.stringify(yard)))).toBe(true)
  })

  it('keeps a legacy bouquet, spawns five vases in order, and saves each vase in the room where it was placed', () => {
    const home = { ...freshHome(), room: 'backyard' as const, backyard: {
      ...backyardState(undefined, ['daisies']), vase: ['sunflowers'] as const, vaseWater: true,
    } }
    let next = homeReducer(home, { type: 'backyard', action: { type: 'move-vase', id: 0, location: { holder: 'mochi' } } }, null)
    expect(yardVases(next.backyard!)).toHaveLength(2)
    expect(waterTargetSpot(next.backyard!, 'vase')).toBeUndefined()
    next = homeReducer(next, { type: 'room', room: 'bedroom' }, null)
    const position = { x: 620, y: 310 }
    next = homeReducer(next, { type: 'backyard', action: { type: 'move-vase', id: 0, location: { room: 'bedroom', position } } }, null)
    expect(yardVases(next.backyard!)[0]).toEqual({ location: { room: 'bedroom', position }, flowers: ['sunflowers'], water: true })
    next = homeReducer(next, { type: 'room', room: 'backyard' }, null)
    let yard = next.backyard!
    expect(yardVases(yard)[1].location).toEqual({ room: 'backyard', position: VASE_STAND })
    expect(nearbyWaterTarget({ x: 1290, y: 421 }, yard)).toBe(1)
    yard = updateBackyard(yard, { type: 'pick-flower', slot: 0, target: 1 })
    for (let id = 1; id <= 4; id++) {
      yard = updateBackyard(yard, { type: 'move-vase', id, location: { room: 'backyard', position: { x: 550 + id * 80, y: 480 } } })
    }
    expect(yardVases(yard)).toHaveLength(5)
    expect(yardVases(yard)[1]).toMatchObject({ water: false, flowers: [{ flower: 'daisies', grownAt: 0 }] })
    expect(isBackyardState(JSON.parse(JSON.stringify(yard)))).toBe(true)
  })

  it('requires watering to pick flowers and keeps separate ten-flower limits for each paw and the vase', () => {
    const pick = { type: 'pick-flower', slot: 0 } as const
    const water = { type: 'water-garden', slots: [0] } as const
    let yard = backyardState()
    expect(updateBackyard(yard, pick)).toBe(yard)
    const left = { friend: 'mochi', side: 'left' } as const
    const right = { friend: 'mochi', side: 'right' } as const

    for (const target of [left, right, 'vase'] as const) {
      for (let i = 0; i < YARD_LIMIT; i++) {
        if (!gardenBlooms(yard).some(bloom => bloomSlot(bloom) === pick.slot)) yard = updateBackyard(yard, water)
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
    expect(nearbyWaterTarget({ x: 969, y: 422 })).toBe('garden')
    expect(nearbyWaterTarget({ x: 1090, y: 424 })).toBe('garden')
    expect(nearbyWaterTarget({ x: 1218, y: 424 })).toBe('garden')
    expect(waterTargetSpot(yard, 'garden', 1218)?.x).toBe(1218)
    expect(nearbyWaterTarget({ x: 1279, y: 424 })).toBe('vase')
    expect(nearbyWaterTarget({ x: 810, y: 450 })).toBeNull()
    expect(nearbyWaterTarget({ x: 969, y: 261 })).toBeNull()
  })
})
