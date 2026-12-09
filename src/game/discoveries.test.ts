import { describe, expect, it } from 'vitest'
import { DISCOVERY_IDS, DISCOVERY_STICKERS, discoveriesWith, secretRecipe } from './discoveries'
import { EMPTY_KITCHEN, isKitchenState, isPreparedServing, prepareKitchen } from './kitchen'
import { freshSave, loadGame, saveGame } from './storage'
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
    const kitchen = prepareKitchen(prepareKitchen(EMPTY_KITCHEN, { type: 'make-jelly', ingredient: 'strawberry' }), { type: 'warm-drink' })
    expect(isKitchenState(kitchen)).toBe(true)
    const [jelly, cocoa] = kitchen.ready.map(item => item.snack)
    expect(jelly).toEqual({ kind: 'jelly', ingredients: ['strawberry'] })
    expect(cocoa).toEqual({ kind: 'drink', ingredients: ['milk', 'chocolate'], mix: 1, warm: true })
    expect(isPreparedServing({ kind: 'drink', ingredients: ['milk', 'flour'], warm: true })).toBe(false)
    let saved: string | null = null
    const storage = { getItem: () => saved, setItem: (_key: string, text: string) => { saved = text } }
    const data = freshSave()
    data.home = { ...data.home, discoveries: ['frog', 'recipes', 'picnic'], secretRecipes: ['bunny'], mouseTrail: 2, picnic: { food: jelly, drink: cocoa } }
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
  })
})
