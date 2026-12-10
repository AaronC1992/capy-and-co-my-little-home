import { describe, expect, it } from 'vitest'
import { DISCOVERY_IDS, DISCOVERY_STICKERS, discoveriesWith, secretRecipe } from './discoveries'
import { EMPTY_KITCHEN, isKitchenState, isPreparedServing } from './kitchen'
import type { DrinkServing, JellyServing, KitchenState } from './kitchen'
import { freshSave, loadGame, saveGame, STORAGE_KEY } from './storage'
import { FRESH_PICNIC, packPicnicItem, placePicnic, takePicnicItem } from './picnic'
import { isScene } from './photoBooth'
import { freshScene, placeSticker } from './photoBooth'

describe('discoveries', () => {
  it('stores each discovery once and recognizes both secret recipe combinations independently of flavor order', () => {
    expect(DISCOVERY_IDS).toHaveLength(44)
    const found = discoveriesWith(undefined, ['frog', 'stickers', 'frog'])
    expect(discoveriesWith(found, ['frog'])).toBe(found)
    expect(secretRecipe('muffins', ['carrot', 'apple', 'flour'])).toBe('bunny')
    expect(secretRecipe('cookies', ['chocolate', 'strawberry', 'strawberry'])).toBe('heart')
    expect(secretRecipe('cookies', ['apple', 'carrot'])).toBeUndefined()
    for (const kind of Object.values(DISCOVERY_STICKERS)) {
      expect(isScene(placeSticker(freshScene(), kind, { x: 100, y: 100 }))).toBe(true)
    }
  })

  it('keeps warm cocoa and fruit jelly valid in the kitchen and packed picnic after reloading', () => {
    const jelly: JellyServing = { kind: 'jelly', ingredients: ['strawberry'] }
    const cocoa: DrinkServing = { kind: 'drink', ingredients: ['milk', 'chocolate'], mix: 1, warm: true }
    const kitchen: KitchenState = { ...EMPTY_KITCHEN, nextId: 3, ready: [
      { id: 1, snack: jelly, position: { x: 672, y: 407 } },
      { id: 2, snack: cocoa, position: { x: 595, y: 407 } },
    ] }
    expect(isKitchenState(kitchen)).toBe(true)
    expect(isPreparedServing({ kind: 'drink', ingredients: ['milk', 'flour'], warm: true })).toBe(false)
    let saved: string | null = null
    const storage = { getItem: () => saved, setItem: (_key: string, text: string) => { saved = text } }
    const data = freshSave()
    data.home = { ...data.home, kitchen, discoveries: ['frog', 'recipes', 'picnic'], secretRecipes: ['bunny'], mouseTrail: 2 }
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, home: { ...data.home, picnic: { food: jelly, drink: cocoa } } }))
    const migrated = loadGame(storage)
    expect(migrated.error).toBeNull()
    expect(migrated.data.home.picnic?.contents.map(item => item.snack)).toEqual([jelly, cocoa])
    expect(saveGame(storage, migrated.data)).toBeNull()
    expect(loadGame(storage)).toEqual(migrated)
  })

  it('keeps several picnic servings with their carrier and serves individual cookies after opening', () => {
    const cookies = { kind: 'baked', recipe: 'cookies', ingredients: ['flour', 'egg'], pieces: [0, 2] } as const
    const tea = { kind: 'drink', ingredients: ['water'], warm: true, brew: 'tea' } as const
    const coffee = { ...tea, brew: 'coffee' } as const
    const packed = [cookies, tea, coffee].reduce(packPicnicItem, FRESH_PICNIC)
    const held = placePicnic(packed, 'kitchen', { x: 300, y: 200 }, 'mochi')
    expect(held.location).toEqual({ holder: 'mochi' })
    expect(takePicnicItem(held, 1, 2)).toBeNull()
    const ground = placePicnic(held, 'backyard', { x: 1230, y: 460 }, null)
    expect(ground.location).toEqual({ room: 'backyard', position: { x: 1230, y: 460 }, open: false })
    const picnic = { ...ground, location: { room: 'backyard', position: { x: 1230, y: 460 }, open: true } } as const
    const serving = takePicnicItem(picnic, 1, 2)
    expect(serving?.meal).toEqual({ ...cookies, pieces: [2] })
    expect(serving?.picnic.contents.map(item => item.snack)).toEqual([{ ...cookies, pieces: [0] }, tea, coffee])
    expect(takePicnicItem(serving!.picnic, 2)?.picnic.contents.map(item => item.id)).toEqual([1, 3])
  })
})
