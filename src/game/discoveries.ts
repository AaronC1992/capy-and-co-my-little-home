import type { CharacterId } from './model'
import type { Ingredient, PreparedServing, Recipe } from './kitchen'

export const DISCOVERIES = {
  cushions: 'Cushion mouse', clock: 'Cuckoo clock', pictures: 'Living paintings', curtains: 'Curtain play',
  shadows: 'Fireplace shadows', rug: 'Musical rug', 'toy-basket': 'Toy basket surprise',
  recipes: 'Secret recipe shapes', penguin: 'Freezer penguin', magnets: 'Fridge magnets',
  spoons: 'Spoon music', steam: 'Rainbow steam', jelly: 'Wobbly jelly', picnic: 'Backyard picnic',
  mirror: 'Foggy mirror', 'bath-duck': 'Wind-up bath duck', 'animal-bubbles': 'Animal bubbles',
  boat: 'Paper boat', towel: 'Towel turban', laundry: 'Laundry peekaboo',
  story: 'Pop-up storybook', dream: 'Dream bubbles', projector: 'Star projector',
  canopy: 'Canopy star', puppets: 'Sock puppets', parade: 'Toy parade',
  frog: 'Lily-pad frog', fish: 'Pond fish', snail: 'Snail under a stone', acorn: 'Squirrel snack',
  feeder: 'Bird feeder', 'firefly-show': 'Firefly release show', shed: 'Secret shed visitors', flowers: 'Flower visitors',
  puddles: 'Puddle jumps', rainbow: 'Rainbow after the rain', snowman: 'Snow capybara',
  leaves: 'Autumn leaf pile', petals: 'Spring petals', sprinkler: 'Summer sprinkler', owl: 'Nighttime owl',
  mouse: 'Tiny mouse home', 'toy-play': 'Plushie adventures', greetings: 'Friend greetings',
  favorites: 'Personal favorites', stickers: 'Secret photo stickers', album: 'Discovery book', visitors: 'Window visitors',
} as const
export type DiscoveryId = keyof typeof DISCOVERIES
export const DISCOVERY_IDS = Object.keys(DISCOVERIES) as DiscoveryId[]

export const DISCOVERY_STICKERS = {
  frog: 'secret-frog', penguin: 'secret-penguin', owl: 'secret-owl', mouse: 'secret-mouse',
  snail: 'secret-snail', fish: 'secret-fish', shed: 'secret-hedgehog',
} as const

export const SECRET_RECIPES = {
  bunny: { pan: 'muffins', flavors: ['apple', 'carrot'], label: 'Bunny muffins' },
  heart: { pan: 'cookies', flavors: ['strawberry', 'chocolate'], label: 'Heart cookies' },
} as const satisfies Record<string, { pan: Recipe; flavors: readonly Ingredient[]; label: string }>
export type SecretRecipe = keyof typeof SECRET_RECIPES
export const SECRET_RECIPE_IDS = Object.keys(SECRET_RECIPES) as SecretRecipe[]

export function secretRecipe(recipe: Recipe, ingredients: readonly Ingredient[]): SecretRecipe | undefined {
  return SECRET_RECIPE_IDS.find(id => {
    const secret = SECRET_RECIPES[id]
    return secret.pan === recipe && secret.flavors.every(flavor => ingredients.includes(flavor))
  })
}

export const FAVORITE_FLAVORS: Record<CharacterId, Ingredient> = {
  mochi: 'strawberry', biscuit: 'apple', cocoa: 'chocolate', matcha: 'cucumber', truffle: 'blueberries',
}

export interface Picnic {
  food?: PreparedServing
  drink?: PreparedServing
}

export const MOUSE_TRAIL = ['kitchen', 'bathroom', 'bedroom', 'backyard'] as const

export function discoveriesWith(found: readonly DiscoveryId[] | undefined, ids: readonly DiscoveryId[]) {
  let result = found ?? []
  for (const id of ids) if (!result.includes(id)) result = [...result, id]
  return result
}
