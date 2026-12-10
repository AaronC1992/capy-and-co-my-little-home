import type { Spot } from './model'

export const LEGACY_FLOWERS = ['daisies', 'tulips', 'sunflowers'] as const
export type LegacyFlower = typeof LEGACY_FLOWERS[number]

export const GARDEN_FLOWERS = {
  daisies: { shape: 'daisy', petal: '#fff3cf', center: '#e6ac59', label: 'Cream daisy' },
  'pink-daisy': { shape: 'daisy', petal: '#f5adcb', center: '#e7ac59', label: 'Pink daisy' },
  tulips: { shape: 'tulip', petal: '#f3a491', center: '#b97668', label: 'Coral tulip' },
  'gold-tulip': { shape: 'tulip', petal: '#f6d58b', center: '#bf914f', label: 'Golden tulip' },
  sunflowers: { shape: 'sunflower', petal: '#f4cb62', center: '#aa7955', label: 'Sunflower' },
  pansy: { shape: 'pansy', petal: '#a897d3', center: '#6d5692', label: 'Purple pansy' },
  lavender: { shape: 'lavender', petal: '#c496cf', center: '#8d6aa8', label: 'Lavender' },
  poppy: { shape: 'poppy', petal: '#ed827b', center: '#6d4a54', label: 'Red poppy' },
  bluebell: { shape: 'bluebell', petal: '#93bce2', center: '#5f84ad', label: 'Bluebell' },
  cosmos: { shape: 'cosmos', petal: '#e293bb', center: '#edb65c', label: 'Rosy cosmos' },
} as const
export type FlowerId = keyof typeof GARDEN_FLOWERS
export type CutFlower = FlowerId | { flower: FlowerId; grownAt: number }
export type GardenBloom = number | { slot: number; grownAt: number }
export const FLOWER_LIFETIME = 30 * 60 * 1000

export const flowerKind = (flower: CutFlower) => typeof flower === 'string' ? flower : flower.flower
export const flowerGrownAt = (flower: CutFlower) => typeof flower === 'string' ? undefined : flower.grownAt
export const bloomSlot = (bloom: GardenBloom) => typeof bloom === 'number' ? bloom : bloom.slot
export const bloomGrownAt = (bloom: GardenBloom) => typeof bloom === 'number' ? undefined : bloom.grownAt

export function flowerWilted(grownAt: number | undefined, playTime: number) {
  return grownAt !== undefined && playTime - grownAt >= FLOWER_LIFETIME
}

export const GARDEN_PLOT = { x: 897, y: 256, width: 354, height: 122, soil: 88 }

type PlotPlant = readonly [flower: FlowerId, x: number, soil: number, height: number]

// The taller stems sit along the back edge. Slot order is saved as flowers are picked.
export const GARDEN_PLANTS = [
  ['daisies', 26, 86, 38],
  ['pansy', 46, 95, 26],
  ['tulips', 67, 83, 46],
  ['pink-daisy', 87, 94, 31],
  ['sunflowers', 106, 83, 52],
  ['gold-tulip', 127, 94, 35],
  ['daisies', 148, 90, 32],
  ['lavender', 169, 83, 49],
  ['tulips', 190, 92, 33],
  ['poppy', 210, 83, 47],
  ['sunflowers', 230, 95, 31],
  ['bluebell', 250, 83, 50],
  ['tulips', 270, 94, 32],
  ['sunflowers', 290, 84, 53],
  ['daisies', 312, 93, 32],
  ['cosmos', 330, 85, 41],
] as const satisfies readonly PlotPlant[]

export const GARDEN_SLOTS: readonly number[] = GARDEN_PLANTS.map((_, index) => index)

// Clip the sweep to the bed vertically before checking the plants under its path.
export function wateredGardenSlots(from: Spot, to: Spot): readonly number[] {
  const top = GARDEN_PLOT.y + 8, bottom = GARDEN_PLOT.y + GARDEN_PLOT.height
  const dy = to.y - from.y
  if (Math.max(from.y, to.y) < top || Math.min(from.y, to.y) > bottom) return []
  const entry = dy === 0 ? 0 : Math.max(0, (dy > 0 ? top - from.y : bottom - from.y) / dy)
  const exit = dy === 0 ? 1 : Math.min(1, (dy > 0 ? bottom - from.y : top - from.y) / dy)
  const firstX = from.x + (to.x - from.x) * entry
  const lastX = from.x + (to.x - from.x) * exit
  const radius = 12
  return GARDEN_SLOTS.filter(slot => {
    const x = GARDEN_PLOT.x + GARDEN_PLANTS[slot][1]
    return x >= Math.min(firstX, lastX) - radius && x <= Math.max(firstX, lastX) + radius
  })
}

export function isFlower(value: unknown): value is FlowerId {
  return typeof value === 'string' && Object.hasOwn(GARDEN_FLOWERS, value)
}
