import { afterEach, describe, expect, it, vi } from 'vitest'
import { addPhoto, freshSave, isLook, loadGame, MAX_PHOTOS, SAVE_VERSION, saveGame, STORAGE_KEY } from './storage'
import type { StoragePort } from './storage'
import { createLook, HAIR_GROUP_COUNT, MAX_CLIPS, STRAND_COUNT } from './model'
import { HAIR_SHAPE_LIMIT, MAX_LENGTH, MIN_LENGTH } from './hairLayout'
import { brushNail } from './nails'
import { freshScene, placeSticker } from './photoBooth'
import type { Scene } from './photoBooth'
import { freshHome, homeReducer, residentsInRoom, ROOMS } from './home'
import type { RoomId } from './home'
import { BAKE_RECIPES, EMPTY_KITCHEN, INGREDIENTS, bakingOnly, frozenFruit } from './kitchen'
import type { Ingredient } from './kitchen'
import { backyardState } from './backyard'
import { changeOutside, newWeatherClock, outsideAt } from './weather'
import { collectMagnet, HIDDEN_MAGNETS, LETTER_MAGNETS, magnetsWithMoves, placeMagnet } from './fridgeMagnets'

function memoryStorage(): StoragePort {
  const entries = new Map<string, string>()
  return { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => { entries.set(key, value) } }
}
function threeFriendSave() {
  const save = freshSave()
  const { mochi, biscuit, cocoa } = save.looks
  const locations: Record<'mochi' | 'biscuit' | 'cocoa', RoomId | null> = { mochi: 'living-room', biscuit: null, cocoa: null }
  return { ...save, version: 8, home: freshHome(), looks: { mochi, biscuit, cocoa }, locations }
}
afterEach(() => vi.restoreAllMocks())

describe('local persistence', () => {
  it('removes retired discoveries while keeping other discoveries, held plushies and saved photos', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.home.plushies = { bear: 'mochi' }
    data.photos = [{
      id: 'penguin-picture', look: data.looks.mochi, createdAt: '2026-01-01T00:00:00.000Z',
      scene: placeSticker(freshScene(), 'secret-penguin', { x: 40, y: 48 }),
    }]
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, home: { ...data.home, discoveries: ['toy-play', 'frog', 'parade', 'projector', 'penguin'] } }))
    expect(loadGame(storage)).toEqual({ data: { ...data, home: { ...data.home, discoveries: ['frog'] } }, error: null })
  })

  it('restores the plush from Mochi’s saved room when an older save has two', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.home.room = 'bedroom'
    data.home.plushies = { bear: 'mochi', 'sleepy-capy': 'mochi', bunny: 'cocoa' }
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage).data.home.plushies).toEqual({ 'sleepy-capy': 'mochi', bunny: 'cocoa' })
  })

  it('saves the shared forecast and still loads an older backyard with its own night flag', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.home.backyard = { ...backyardState(), night: true, fireflies: [2] }
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
    const now = 1_790_000_000_000
    data.home.weatherClock = changeOutside(newWeatherClock(now, true), 'weather', now)
    expect(saveGame(storage, data)).toBeNull()
    const loaded = loadGame(storage)
    expect(loaded).toEqual({ data, error: null })
    expect(outsideAt(loaded.data.home.weatherClock!, now + 1_000)).toMatchObject({ phase: 'night', weather: 'cloudy' })
  })

  it('moves a version 17 forecast to the slower clock without changing the current conditions', () => {
    const storage = memoryStorage()
    const now = 1_790_000_000_000
    vi.spyOn(Date, 'now').mockReturnValue(now)
    const data = freshSave()
    data.home.weatherClock = { since: now - 10_000, offset: 1_035_000, override: 'rain' }
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, version: 17 }))
    const loaded = loadGame(storage)
    expect(loaded.error).toBeNull()
    expect(loaded.data.version).toBe(SAVE_VERSION)
    const clock = loaded.data.home.weatherClock!
    expect(outsideAt(clock, now)).toMatchObject({ season: 'fall', phase: 'dusk', weather: 'rain' })
    expect(outsideAt(clock, now + 120_000)).toMatchObject({ season: 'fall', phase: 'night', weather: 'rain' })
    expect(saveGame(storage, loaded.data)).toBeNull()
    expect(loadGame(storage)).toEqual(loaded)
  })

  it('drops an old manual snow override while keeping the saved season and room', () => {
    const storage = memoryStorage()
    const now = 1_790_000_000_000
    const data = freshSave()
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, home: { ...data.home, room: 'backyard',
      weatherClock: { since: now, offset: 3_600_000, dayOffset: 710_000, paused: true, override: 'snow' },
    } }))
    const loaded = loadGame(storage)
    expect(loaded.error).toBeNull()
    expect(loaded.data.home.room).toBe('backyard')
    expect(loaded.data.home.weatherClock?.override).toBeUndefined()
    expect(outsideAt(loaded.data.home.weatherClock!, now)).toMatchObject({ season: 'summer', phase: 'night', weather: 'clear' })
  })

  it('keeps the phase and forecast of a paused save from before the fifteen-minute day', () => {
    const storage = memoryStorage()
    const now = 1_790_000_000_000
    vi.spyOn(Date, 'now').mockReturnValue(now)
    const data = freshSave()
    data.home.weatherClock = { since: now - 60_000, offset: 689_000, override: 'cloudy', paused: true }
    storage.setItem(STORAGE_KEY, JSON.stringify(data))
    const loaded = loadGame(storage)
    const clock = loaded.data.home.weatherClock!
    expect(loaded.error).toBeNull()
    expect(clock).toMatchObject({ offset: 689_000, dayOffset: 667_500 })
    expect(outsideAt(clock, now)).toEqual({ season: 'spring', phase: 'night', weather: 'cloudy', nextChangeAt: null })
    expect(saveGame(storage, loaded.data)).toBeNull()
    expect(loadGame(storage)).toEqual(loaded)
  })

  it('starts with the house title and saves rearranged and collected letter magnets', () => {
    const storage = memoryStorage()
    const data = freshSave()
    const title = magnetsWithMoves([])
    const rows = [...new Set(title.map(({ y }) => y))].map(y =>
      title.filter(magnet => magnet.y === y).map(({ id }) => LETTER_MAGNETS[id]).join(''),
    )
    expect(rows).toEqual(['MY', 'LITTLE', 'HOME'])
    expect(title.every(magnet => magnet.door === 'fridge')).toBe(true)

    const firstMove = placeMagnet([], { id: 0, door: 'fridge', x: 933, y: 376 })
    data.home.letterMagnets = placeMagnet(firstMove, { id: 0, door: 'freezer', x: 838, y: 173 })

    expect(saveGame(storage, data)).toBeNull()
    const loaded = loadGame(storage)
    expect(loaded).toEqual({ data, error: null })
    const moved = loaded.data.home.letterMagnets ?? []
    expect(magnetsWithMoves(moved).filter(({ id }) => id === 0)).toEqual([{ id: 0, door: 'freezer', x: 866, y: 173 }])
    expect(collectMagnet(moved, 0)).toBe(moved)
    const found = HIDDEN_MAGNETS.reduce((moves, { id }) => collectMagnet(moves, id), moved)
    const fullSet = magnetsWithMoves(found)
    expect(new Set(fullSet.map(({ id }) => id)).size).toBe(LETTER_MAGNETS.length)
    expect(new Set(fullSet.map(({ id }) => LETTER_MAGNETS[id])).size).toBe(26)
    expect(fullSet.filter(magnet => magnet.door === 'fridge')).toHaveLength(LETTER_MAGNETS.length - 1)
    data.home.letterMagnets = found
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
  })
  it('keeps unfinished plates and blended drinks across reload with their original ingredients', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.home.kitchen = { plate: ['carrot', 'carrot'], plateWhole: [0], board: { ingredient: 'carrot', slices: [2] }, blender: ['orange', 'orange', 'water'], blend: { mix: .55 },
      ready: [{ id: 1, snack: { kind: 'drink', ingredients: ['blueberries', 'oats'], mix: .3 }, position: { x: 940, y: 321 } }], nextId: 2 }
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
  })
  it('retains a version 12 batch that used more than ten distinct ingredients', () => {
    const storage = memoryStorage()
    const old = freshSave()
    const blender = (Object.keys(INGREDIENTS) as Ingredient[]).filter(ingredient => !bakingOnly(ingredient) && !frozenFruit(ingredient))
    old.home.kitchen = { plate: ['carrot'], blender, blend: { mix: .6 }, ready: [], nextId: 1 }
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...old, version: 12 }))
    expect(loadGame(storage)).toEqual({ data: old, error: null })
  })
  it('keeps kitchen progress and living-room settings after a reload', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.home.fireplaceOn = false
    data.home.curtainsClosed = true
    data.home.kitchen = { ...EMPTY_KITCHEN, nextId: 2,
      baking: { recipe: 'cookies', ingredients: [...BAKE_RECIPES.cookies.base, 'chocolate', 'carrot', 'chocolate', 'chocolate', 'carrot', 'chocolate'], phase: 'panned' },
      ready: [{ id: 1, snack: { kind: 'baked', recipe: 'bread', ingredients: [...BAKE_RECIPES.bread.base, 'banana', 'banana'] }, position: { x: 420, y: 350 } }] }
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
  })
  it('sets out previously stored hutch servings and preserves pan soil', () => {
    const storage = memoryStorage()
    const data = freshSave()
    const ready = [
      { id: 1, snack: { kind: 'drink', ingredients: ['water'], warm: true, brew: 'coffee' }, position: { x: 99, y: 333 }, shelf: 0 },
      { id: 2, snack: { kind: 'plate', ingredients: ['apple'] }, position: { x: 677, y: 405 } },
      { id: 3, snack: { kind: 'baked', recipe: 'cookies', ingredients: [...BAKE_RECIPES.cookies.base], pieces: [1, 3] },
        position: { x: 172, y: 333 }, shelf: 1 },
    ]
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, home: { ...data.home,
      kitchen: { ...EMPTY_KITCHEN, ready, nextId: 4, panShelf: { bread: 2 }, panSoil: { bread: 'dirty' } },
    } }))
    const loaded = loadGame(storage)
    expect(loaded.error).toBeNull()
    const kitchen = loaded.data.home.kitchen!
    expect(kitchen.ready.map(item => [item.id, item.snack])).toEqual(ready.map(item => [item.id, item.snack]))
    expect(kitchen.ready[1]).toEqual(ready[1])
    for (const item of [kitchen.ready[0], kitchen.ready[2]]) {
      expect(item).not.toHaveProperty('shelf')
      expect(item.position.x).toBeGreaterThan(500)
      expect(item.position).not.toEqual(ready[1].position)
    }
    expect(kitchen).not.toHaveProperty('panShelf')
    expect(kitchen.panSoil).toEqual({ bread: 'dirty' })
    expect(saveGame(storage, loaded.data)).toBeNull()
    expect(loadGame(storage)).toEqual(loaded)
  })
  it('carries an older recipe already in the oven through the baking update', () => {
    const storage = memoryStorage()
    const data = freshSave()
    const ingredients = ['flour', 'egg', 'sugar', 'strawberry']
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, version: 15, home: { ...data.home,
      kitchen: { ...EMPTY_KITCHEN, baking: { recipe: 'cake', phase: 'baking', ingredients, endsAt: 450000 } },
    } }))
    const loaded = loadGame(storage)
    expect(loaded.error).toBeNull()
    expect(loaded.data.home.kitchen?.baking).toEqual({ recipe: 'cake', phase: 'baking', endsAt: 450000,
      ingredients: [...ingredients, 'milk', 'butter'] })
  })
  it('keeps the version 10 drink in the blender and preserves the in-progress plate', () => {
    const storage = memoryStorage()
    const previous = freshSave()
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...previous, version: 10,
      home: { ...previous.home, kitchen: { plate: ['carrot'], blender: ['water', 'strawberry'], blended: true } } }))
    expect(loadGame(storage)).toMatchObject({ error: null, data: { version: SAVE_VERSION, home: {
      kitchen: { plate: ['carrot'], blender: ['water', 'strawberry'], blend: { mix: 1 }, nextId: 1, ready: [] },
    } } })
  })
  it('sets drinks and food from the version 11 tray down in the room', () => {
    const storage = memoryStorage()
    const previous = freshSave()
    const ready = [{ id: 2, snack: { kind: 'drink', ingredients: ['apple', 'blueberries'], mix: .3 } },
      { id: 3, snack: { kind: 'plate', ingredients: ['carrot', 'cucumber'] } }]
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...previous, version: 11,
      home: { ...previous.home, kitchen: { plate: [], blender: ['milk'], ready, nextId: 4 } } }))
    const loaded = loadGame(storage)
    expect(loaded.error).toBeNull()
    expect(loaded.data.home.kitchen).toMatchObject({ blender: ['milk'], blend: null, ready, nextId: 4 })
    expect(loaded.data.home.kitchen?.ready[0].position).not.toEqual(loaded.data.home.kitchen?.ready[1].position)
  })
  it('starts with Mochi in all five rooms and sound on when storage is empty', () => {
    expect(loadGame(memoryStorage())).toEqual({ data: freshSave(), error: null })
    expect(freshSave().sound).toBe(true)
    for (const room of ROOMS) expect(residentsInRoom(freshSave().locations, room)).toEqual(['mochi'])
    expect(freshSave().home).toMatchObject(freshHome())
  })
  it('adds Mochi to the new yard in an existing save and preserves later backyard removals and flowers', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.locations.mochi = ['bedroom']
    data.locations.cocoa = ['kitchen']
    const ingredients = [...BAKE_RECIPES.cake.base, 'strawberry', 'strawberry', 'chocolate'] as const
    data.home.kitchen = { ...EMPTY_KITCHEN, baking: { phase: 'panned', recipe: 'cake', ingredients } }
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, version: 16 }))
    const migrated = loadGame(storage)
    expect(migrated.error).toBeNull()
    expect(migrated.data.locations).toEqual({ ...data.locations, mochi: ['bedroom', 'backyard'] })
    expect(migrated.data.home.kitchen).toEqual(data.home.kitchen)

    migrated.data.locations.mochi = ['bedroom']
    migrated.data.home.backyardFlowers = ['sunflowers', 'daisies']
    migrated.data.home.room = 'backyard'
    migrated.data.active = null
    expect(saveGame(storage, migrated.data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data: migrated.data, error: null })
  })
  it('moves the former kitchen starting spot beside the fridge and keeps the player’s other placements', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.home.mochiPositions = { kitchen: { x: .55, y: 1 }, bedroom: { x: .15, y: .45 } }
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, version: 14 }))
    expect(loadGame(storage).data.home.mochiPositions).toEqual({ ...freshSave().home.mochiPositions, bedroom: { x: .15, y: .45 } })
    data.home.mochiPositions.kitchen = { x: .6, y: .8 }
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, version: 14 }))
    expect(loadGame(storage).data.home.mochiPositions).toEqual(data.home.mochiPositions)
  })
  it('migrates existing saves to the active friend and safely repairs invalid household IDs', () => {
    const storage = memoryStorage()
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...threeFriendSave(), version: 3, active: 'cocoa', household: undefined, home: undefined }))
    const migrated = loadGame(storage)
    expect(migrated.error).toBeNull()
    expect(migrated.data).toMatchObject({ version: SAVE_VERSION, active: 'cocoa', locations: { cocoa: ['living-room'], biscuit: [], mochi: [] }, home: { room: 'living-room' } })

    storage.setItem(STORAGE_KEY, JSON.stringify({ ...threeFriendSave(), version: 4, active: 'missing', household: ['missing', 'biscuit', 'biscuit'] }))
    const repaired = loadGame(storage)
    expect(repaired.error).toBeNull()
    expect(repaired.data).toMatchObject({ active: 'biscuit', locations: { biscuit: ['living-room'], mochi: [], cocoa: [] } })

    storage.setItem(STORAGE_KEY, JSON.stringify({ ...threeFriendSave(), version: 4, active: 'cocoa', household: [] }))
    expect(loadGame(storage).data.locations).toEqual({ mochi: [], biscuit: [], cocoa: ['living-room'], matcha: [], truffle: [] })
  })
  it('places a version 6 household in its last room without moving away friends or resetting looks, and keeps positions beside the same furniture in the wider room', () => {
    const storage = memoryStorage()
    const previous = threeFriendSave()
    previous.active = 'cocoa'
    previous.home.room = 'bedroom'
    previous.home.positions = { cocoa: { x: 0.25, y: 1 } }
    previous.looks.cocoa.outfit = 'wizard'
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...previous, version: 6, household: ['mochi', 'cocoa'], locations: undefined }))
    expect(loadGame(storage)).toMatchObject({
      error: null,
      data: { version: SAVE_VERSION, active: 'cocoa', locations: { mochi: ['bedroom'], cocoa: ['bedroom'], biscuit: [] }, home: { ...previous.home, positions: { cocoa: { x: 0.375, y: 1 } } }, looks: previous.looks },
    })
  })
  it('moves version 7 room positions into the middle half of the wider rooms', () => {
    const storage = memoryStorage()
    const previous = threeFriendSave()
    previous.home.positions = { mochi: { x: 0, y: 0.4 }, cocoa: { x: 1, y: 0 } }
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...previous, version: 7 }))
    expect(loadGame(storage)).toMatchObject({ error: null, data: { version: SAVE_VERSION, home: { positions: { mochi: { x: 0.25, y: 0.4 }, cocoa: { x: 0.75, y: 0 } } } } })
  })
  it('adds two unplaced friends to a three-friend save without changing its looks, photos, rooms or positions', () => {
    const storage = memoryStorage(), old = threeFriendSave()
    old.home.room = 'bedroom'
    old.home.positions = { biscuit: { x: 0.12, y: 0.81 } }
    old.active = 'biscuit'
    old.locations.biscuit = 'bedroom'
    old.looks.biscuit.hat = 'crown'
    old.photos = addPhoto([], old.looks.biscuit, 'keepsake', '2026-01-01T12:00:00Z')
    old.sound = false
    storage.setItem(STORAGE_KEY, JSON.stringify(old))
    const { data, error } = loadGame(storage)
    expect(error).toBeNull()
    expect(data).toEqual({ ...old, version: SAVE_VERSION, locations: { mochi: ['living-room'], biscuit: ['bedroom'], cocoa: [], matcha: [], truffle: [] },
      looks: { ...old.looks, matcha: createLook('matcha'), truffle: createLook('truffle') } })
    data.locations.matcha = data.locations.truffle = ['bedroom']
    data.active = 'matcha'
    data.looks.matcha.hair[0].color = '#ab1234'
    data.looks.truffle.hat = 'party'
    expect(saveGame(storage, data)).toBeNull()
    const next = loadGame(storage)
    expect(next).toEqual({ data, error: null })
    expect(next.data.looks.truffle.hair[0].color).toBe(createLook('truffle').hair[0].color)
    expect(next.data.looks.matcha.hat).toBe('none')
  })
  it('preserves occupied and empty rooms from before Mochi could appear in several rooms', () => {
    const storage = memoryStorage()
    const old = { ...freshSave(), version: 9, active: null, home: { ...freshHome(), room: 'kitchen' },
      locations: { mochi: 'bedroom', biscuit: null, cocoa: 'bathroom', matcha: 'bathroom', truffle: null } }
    storage.setItem(STORAGE_KEY, JSON.stringify(old))
    const { data, error } = loadGame(storage)
    expect(error).toBeNull()
    expect(data).toEqual({ ...old, version: SAVE_VERSION, locations: { mochi: ['bedroom'], biscuit: [], cocoa: ['bathroom'], matcha: ['bathroom'], truffle: [] } })
  })
  it('rejects missing original records in old saves and incomplete five-friend saves', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const storage = memoryStorage(), old = threeFriendSave(), current = freshSave()
    for (const bad of [
      { ...old, looks: { ...old.looks, cocoa: undefined } }, { ...old, locations: { ...old.locations, biscuit: undefined } },
      { ...current, looks: old.looks }, { ...current, locations: old.locations },
      { ...current, looks: { ...current.looks, matcha: current.looks.truffle } },
    ]) {
      storage.setItem(STORAGE_KEY, JSON.stringify(bad))
      expect(loadGame(storage).error).not.toBeNull()
    }
  })
  it('migrates version 5 activity meters away while retaining room and snack state', () => {
    const storage = memoryStorage()
    const previous = threeFriendSave()
    const home = {
      room: 'kitchen',
      musicPlaying: false,
      snack: 'berry-bowl',
      needs: {
        mochi: { tummy: 1, clean: 2, rested: 3, joy: 4 },
        biscuit: { tummy: 1, clean: 2, rested: 3, joy: 4 },
        cocoa: { tummy: 1, clean: 2, rested: 3, joy: 4 },
      },
    }
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...previous, version: 5, home }))
    expect(loadGame(storage)).toMatchObject({
      error: null,
      data: { version: SAVE_VERSION, locations: { mochi: ['kitchen'] }, home: { room: 'kitchen', snack: 'berry-bowl', activity: null } },
    })
    expect(loadGame(storage).data.home).not.toHaveProperty('needs')
  })
  it('preserves looks when removing the last friend and placing them in another room after reload', () => {
    const storage = memoryStorage()
    const data = freshSave()
    const look = data.looks.mochi
    look.outfit = 'wizard'
    look.nails = look.nails.map((finish, i) => i === 0 ? 'Sky' : finish)
    look.hair[3].curl = 0.65
    data.locations.mochi = ['bathroom', 'bedroom', 'kitchen']
    data.active = null
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
    const next = loadGame(storage).data
    next.home.room = 'living-room'
    next.locations.mochi.push('living-room')
    next.active = 'mochi'
    expect(saveGame(storage, next)).toBeNull()
    expect(loadGame(storage).data.looks).toEqual(data.looks)
    expect(loadGame(storage).data.locations).toEqual(next.locations)
  })
  it('rejects broken room assignments instead of treating a missing map as an empty house', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const storage = memoryStorage()
    const valid = freshSave().locations
    for (const locations of [undefined, [], { mochi: ['kitchen'] }, { ...valid, biscuit: ['attic'] }, { ...valid, other: [] },
      { ...valid, mochi: ['kitchen', 'kitchen'] }, { ...valid, biscuit: ['kitchen', 'bedroom'] }]) {
      storage.setItem(STORAGE_KEY, JSON.stringify({ ...freshSave(), locations }))
      expect(loadGame(storage).error).not.toBeNull()
    }
  })
  it('restores independent room positions by resident ID and rejects invalid positions', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.locations.cocoa = ['bedroom']
    data.home.positions = { mochi: { x: 1, y: 0 }, cocoa: { x: 0.2, y: 0.8 } }
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
    for (const positions of [{ cocoa: { x: -0.5, y: 1 } }, { cocoa: { x: 0.5 } }, { unknown: { x: 0.1, y: 0 } }]) {
      storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, home: { ...data.home, positions } }))
      expect(loadGame(storage).error).not.toBeNull()
    }
  })
  it('preserves polished nails and jewelry in pictures, and opens older looks with bare nails', () => {
    const data = freshSave()
    const storage = memoryStorage()
    const look = data.looks.mochi
    const tip = { x: 0, y: 10 }
    const design = brushNail('Rose', tip, tip, 3, 'Sky')
    look.nails = look.nails.map((_, i) => i === 3 ? 'Clover' : i === 13 ? design : null)
    look.necklace = 'locket'
    look.bracelet = 'heart'
    data.photos = addPhoto([], look, 'nails', '2026-01-01T12:00:00Z')
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
    const { nails, necklace, bracelet, ...older } = look
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, looks: { ...data.looks, mochi: older } }))
    const loaded = loadGame(storage)
    expect(loaded.error).toBeNull()
    expect(loaded.data.looks.mochi).toEqual(createLook('mochi'))
    expect(loaded.data.photos[0].look).toMatchObject({ nails, necklace, bracelet })
    for (const bad of [{ nails: [null] }, { nails: nails.map(() => 'not polish') }, { nails: nails.map(() => ({ pixels: '.' })) }, { nails: nails.map(() => ({ pixels: 'z'.repeat(68 * 80) })) }, { bracelet: 'locket' }, { necklace: 'bangle' }]) expect(isLook({ ...look, ...bad })).toBe(false)
  })
  it('round-trips every friend, selection, gallery and sound setting', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.active = 'cocoa'
    data.locations.cocoa = ['kitchen']
    data.sound = false
    data.home = homeReducer(homeReducer(freshHome(), { type: 'room', room: 'kitchen' }, 'cocoa'), { type: 'feed', snack: 'oat-bites' }, 'cocoa')
    Object.assign(data.looks.cocoa, { hat: 'crown', glasses: 'stars', headband: 'kitty', clips: [{ kind: 'heart', x: 290, y: 150, strand: 4, step: 10 }, { kind: 'butterfly', x: 250, y: 400 }] })
    data.looks.cocoa.hair[5] = { ...data.looks.cocoa.hair[5], bendX: 70, bendY: -45, soapy: true, wetness: 0.4, curl: 0.65, shape: Array.from({ length: 48 }, (_, slot) => slot / 3 - 5) }
    data.photos = addPhoto([], data.looks.cocoa, 'photo-1', '2026-01-01T12:00:00Z')
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage).data).toEqual(data)
  })
  it.each([{ version: 1, soap: false }, { version: 1, soap: true }, { version: 2, soap: true }])('expands old hair and photos without losing styles, including saves made during hot reload: %o', ({ version, soap }) => {
    const storage = memoryStorage()
    const legacy = { ...threeFriendSave(), version }
    for (const look of Object.values(legacy.looks)) look.hair = look.hair.slice(0, HAIR_GROUP_COUNT)
    legacy.looks.mochi.hair[3].flow = -0.75
    if (soap) legacy.looks.mochi.hair[3] = { ...legacy.looks.mochi.hair[3], soapy: true, bendX: 50, bendY: -30 }
    legacy.photos = addPhoto([], legacy.looks.mochi, 'legacy', '2026-01-01T12:00:00Z')
    // Back then each friend wore one accessory, with no hats, glasses or clips.
    const stored = JSON.parse(JSON.stringify(legacy))
    const worn: Record<string, string> = { mochi: 'flower', biscuit: 'crown', cocoa: 'none' }
    for (const look of [...Object.values<Record<string, unknown>>(stored.looks), stored.photos[0].look]) {
      for (const key of ['hat', 'glasses', 'headband', 'clips']) delete look[key]
      look.accessory = worn[look.character as string]
    }
    storage.setItem(STORAGE_KEY, JSON.stringify(stored))
    const { data, error } = loadGame(storage)
    expect(error).toBeNull()
    expect(data.version).toBe(SAVE_VERSION)
    expect(data.looks.mochi.hair).toHaveLength(65)
    expect(data.looks.mochi).toMatchObject({ hat: 'none', glasses: 'none', headband: 'none', clips: [{ kind: 'daisy', x: 312, y: 186 }] })
    expect(data.photos[0].look.clips).toEqual(data.looks.mochi.clips)
    expect(data.looks.biscuit).toMatchObject({ hat: 'crown', clips: [] })
    expect(data.looks.cocoa).toMatchObject({ hat: 'none', clips: [] })
    expect(data.looks.mochi).not.toHaveProperty('accessory')
    for (let index = 3; index < STRAND_COUNT; index += HAIR_GROUP_COUNT) {
      expect(data.looks.mochi.hair[index]).toEqual(legacy.looks.mochi.hair[3])
      expect(data.photos[0].look.hair[index]).toEqual(legacy.looks.mochi.hair[3])
      expect(data.looks.mochi.hair[index]).not.toBe(data.photos[0].look.hair[index])
    }
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage).data).toEqual(data)
  })
  it.each([
    { strands: 13, curl: true, expected: 0.4 }, { strands: 13, curl: false, expected: 0 },
    { strands: 65, curl: true, expected: 0.4 }, { strands: 65, curl: false, expected: 0 },
  ])('opens saves from when curls were only on or off, as $strands strands with curl $curl', ({ strands, curl, expected }) => {
    const storage = memoryStorage()
    const legacy = JSON.parse(JSON.stringify({ ...threeFriendSave(), version: strands === 13 ? 1 : 2 }))
    for (const look of Object.values<{ hair: { curl: unknown }[] }>(legacy.looks)) {
      look.hair = look.hair.slice(0, strands)
      for (const strand of look.hair) strand.curl = curl
    }
    const photo = JSON.parse(JSON.stringify(legacy.looks.mochi))
    legacy.photos = [{ id: 'old', look: photo, createdAt: '2026-01-01T12:00:00Z' }]
    storage.setItem(STORAGE_KEY, JSON.stringify(legacy))
    const { data, error } = loadGame(storage)
    expect(error).toBeNull()
    expect(data.looks.mochi.hair).toHaveLength(STRAND_COUNT)
    expect(data.looks.cocoa.hair.every((strand) => strand.curl === expected)).toBe(true)
    expect(data.photos[0].look.hair.every((strand) => strand.curl === expected)).toBe(true)
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage).data).toEqual(data)
  })
  it('keeps hair that was cut right down to the scalp, so a shaved look survives a reload', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.looks.mochi.hair[5] = { length: MIN_LENGTH, color: '#eb9c95', curl: 0, flow: 0.3 }
    data.looks.mochi.hair[6] = { ...data.looks.mochi.hair[6], length: -0.1 }
    data.looks.mochi.hair[7] = { ...data.looks.mochi.hair[7], length: MAX_LENGTH }
    data.photos = addPhoto([], data.looks.mochi, 'shaved', '2026-01-01T12:00:00Z')
    expect(isLook(data.looks.mochi)).toBe(true)
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
  })
  it('keeps the outfit and shoes each friend and each saved picture is wearing through a reload', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.looks.cocoa.outfit = 'wizard'
    data.looks.cocoa.shoes = 'high-tops'
    data.looks.mochi.outfit = 'fairy'
    data.photos = addPhoto([], data.looks.cocoa, 'photo-1', '2026-01-01T12:00:00Z')
    data.looks.cocoa.outfit = 'tutu'
    data.looks.cocoa.shoes = 'flats'
    expect(saveGame(storage, data)).toBeNull()
    const loaded = loadGame(storage)
    expect(loaded).toEqual({ data, error: null })
    expect(loaded.data.looks.mochi.outfit).toBe('fairy')
    expect(loaded.data.looks.cocoa.outfit).toBe('tutu')
    expect(loaded.data.photos[0].look.outfit).toBe('wizard')
    expect(loaded.data.photos[0].look.shoes).toBe('high-tops')
  })
  it('opens saves from before dress-up in the original cozy cape, in looks and saved pictures', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.photos = addPhoto([], data.looks.mochi, 'old', '2026-01-01T12:00:00Z')
    const legacy = JSON.parse(JSON.stringify(data))
    for (const look of [...Object.values<{ outfit?: string; shoes?: string }>(legacy.looks), legacy.photos[0].look]) {
      delete look.outfit
      delete look.shoes
    }
    expect(JSON.stringify(legacy)).not.toContain('outfit')
    storage.setItem(STORAGE_KEY, JSON.stringify(legacy))
    const loaded = loadGame(storage)
    expect(loaded).toEqual({ data, error: null })
    expect(Object.values(loaded.data.looks).every((look) => look.outfit === 'cozy')).toBe(true)
    expect(loaded.data.photos[0].look.outfit).toBe('cozy')
    expect(loaded.data.photos[0].look.shoes).toBe('none')
    expect(isLook({ ...loaded.data.photos[0].look, shoes: 'unknown-pair' })).toBe(false)
  })
  it('rejects an outfit that does not exist, in both looks and saved pictures', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    for (const outfit of ['', 'pirate', 'Cozy', 7, null, {}]) {
      const corrupted = { ...createLook('mochi'), outfit }
      expect(isLook(corrupted)).toBe(false)
      const storage = memoryStorage()
      storage.setItem(STORAGE_KEY, JSON.stringify({ ...freshSave(), photos: [{ id: 'bad', look: corrupted, createdAt: '2026-01-01T12:00:00Z' }] }))
      expect(loadGame(storage).error).not.toBeNull()
      storage.setItem(STORAGE_KEY, JSON.stringify({ ...freshSave(), looks: { ...freshSave().looks, mochi: corrupted } }))
      expect(loadGame(storage).error).not.toBeNull()
    }
  })
  it('rejects malformed or out-of-bounds poses and lather in both looks and saved pictures', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    for (const invalid of [{ bendX: 96 }, { bendY: -66 }, { bendY: null }, { bendX: '50' }, { soapy: 'yes' }, { wetness: 2 }, { wetness: -0.1 }, { wetness: 'wet' },
      { curl: 1.5 }, { curl: -0.2 }, { curl: '0.5' }, { curl: null }, { curl: Number.NaN }, { length: MIN_LENGTH - 0.01 }, { length: MAX_LENGTH + 0.01 },
      { shape: [1, 2] }, { shape: null }, { shape: new Array(48).fill(HAIR_SHAPE_LIMIT + 1) }, { shape: new Array(48).fill('1') }, { shape: new Array(48).fill(null) }]) {
      const look = createLook('mochi')
      const corrupted = { ...look, hair: look.hair.map((strand, i) => i === 5 ? { ...strand, ...invalid } : strand) }
      expect(isLook(corrupted)).toBe(false)
      const storage = memoryStorage()
      storage.setItem(STORAGE_KEY, JSON.stringify({
        ...freshSave(), photos: [{ id: 'bad', look: corrupted, createdAt: '2026-01-01T12:00:00Z' }],
      }))
      expect(loadGame(storage).error).not.toBeNull()
    }
  })
  it.each(['bad JSON', '{"version":99}', '{"version":1}'])('reports malformed saves: %s', (text) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const storage = memoryStorage()
    storage.setItem(STORAGE_KEY, text)
    expect(loadGame(storage).error).toMatch(/could not be opened/)
  })
  it('keeps dipped tips, fades, rainbow and glitter through a reload, and rejects broken ones', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const storage = memoryStorage()
    const data = freshSave()
    const hair = data.looks.biscuit.hair
    hair[2] = { ...hair[2], color: '#abcdef', tip: '#f0d878' }
    hair[3] = { ...hair[3], tip: '#9fcb8b', fade: true, glitter: true }
    hair[4] = { ...hair[4], rainbow: true, spray: [null, '#8cbfc4', null, '#b39ddb'], glitterMask: [false, true] }
    data.photos = addPhoto([], data.looks.biscuit, 'fancy', '2026-01-01T12:00:00Z')
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
    for (const invalid of [{ tip: 'gold' }, { tip: 7 }, { tip: null }, { fade: 'yes' }, { rainbow: 1 }, { glitter: 'on' },
      { spray: ['url(#x)'] }, { glitterMask: [1] }, { spray: new Array(300).fill('#abcdef') }]) {
      const look = createLook('mochi')
      expect(isLook({ ...look, hair: look.hair.map((strand, i) => i === 5 ? { ...strand, ...invalid } : strand) })).toBe(false)
    }
  })
  it('rejects hats, glasses, headbands and clips that do not exist, too many clips, and half-migrated looks', () => {
    const look = createLook('mochi')
    expect(isLook(look)).toBe(true)
    const clip = { kind: 'bow', x: 300, y: 170 }
    for (const invalid of [{ hat: 'sombrero' }, { glasses: 'telescope' }, { headband: 7 }, { hat: undefined }, { clips: undefined }, { clips: {} },
      { clips: Array.from({ length: MAX_CLIPS + 1 }, () => clip) }, { clips: [{ ...clip, kind: 'sticker' }] }, { clips: [{ ...clip, y: 9999 }] },
      { clips: [{ ...clip, strand: 2 }] }, { clips: [{ ...clip, strand: 2, step: 99 }] }, { accessory: 'crown' }]) {
      expect(isLook({ ...look, ...invalid })).toBe(false)
    }
    const { hat: _hat, glasses: _glasses, headband: _headband, clips: _clips, ...old } = look
    expect(isLook({ ...old, accessory: 'cherries' })).toBe(true)
    expect(isLook({ ...old, accessory: 'monocle' })).toBe(false)
    expect(isLook({ ...old, accessory: 'cherries', placed: {} })).toBe(false)
  })
  it('keeps where the hat, glasses and headband were moved, and rejects spots for things not worn or off the picture', () => {
    const look = { ...createLook('mochi'), hat: 'crown' as const, glasses: 'round' as const }
    const placed = { hat: { x: 300, y: 120 }, glasses: { x: 250, y: 180 } }
    expect(isLook({ ...look, placed })).toBe(true)
    for (const invalid of [{ headband: { x: 250, y: 150 } }, { outfit: { x: 250, y: 150 } }, { hat: { x: 300 } }, { hat: { x: 300, y: 9999 } }, { hat: [300, 120] }, []]) {
      expect(isLook({ ...look, placed: invalid })).toBe(false)
    }
    const storage = memoryStorage()
    const data = freshSave()
    data.looks.mochi = { ...look, placed }
    data.photos = addPhoto([], data.looks.mochi, 'moved', '2026-01-01T12:00:00Z')
    expect(saveGame(storage, data)).toBeNull()
    const loaded = loadGame(storage).data
    expect(loaded).toEqual(data)
    expect(loaded.looks.mochi.placed).not.toBe(placed)
    expect(data.photos[0].look.placed).not.toBe(placed)
    expect(loaded.looks.cocoa).not.toHaveProperty('placed')
  })
  it('keeps makeup and lashes through a reload, opens older saves bare-faced, and rejects makeup that does not exist', () => {
    const look = { ...createLook('mochi'), lashes: 'rainbow' as const, eyeshadow: 'lilac' as const, blush: 'freckles' as const, lipstick: 'coral' as const }
    for (const invalid of [{ lashes: 'crown' }, { eyeshadow: 'Pink' }, { blush: 7 }, { lipstick: null }]) expect(isLook({ ...look, ...invalid })).toBe(false)
    const storage = memoryStorage()
    const data = freshSave()
    data.looks.mochi = look
    data.photos = addPhoto([], look, 'glam', '2026-01-01T12:00:00Z')
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
    const older = JSON.parse(JSON.stringify(data))
    for (const saved of [...Object.values<Record<string, unknown>>(older.looks), older.photos[0].look]) for (const slot of ['lashes', 'eyeshadow', 'blush', 'lipstick']) delete saved[slot]
    storage.setItem(STORAGE_KEY, JSON.stringify(older))
    const loaded = loadGame(storage)
    expect(loaded.error).toBeNull()
    expect([...Object.values(loaded.data.looks), loaded.data.photos[0].look].every((saved) => saved.lashes === 'none' && saved.eyeshadow === 'none' && saved.blush === 'none' && saved.lipstick === 'none')).toBe(true)
  })
  it('rejects invalid hair lengths, colors and mismatched characters', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const look = createLook('mochi')
    expect(isLook({ ...look, hair: [] })).toBe(false)
    look.hair[0].length = Infinity
    expect(isLook(look)).toBe(false)
    look.hair[0].length = 0.5
    look.hair[0].color = 'url(https://example.com)'
    expect(isLook(look)).toBe(false)
    const save = freshSave()
    save.looks.mochi = createLook('cocoa')
    const storage = memoryStorage()
    storage.setItem(STORAGE_KEY, JSON.stringify(save))
    expect(loadGame(storage).error).not.toBeNull()
  })
  it('handles blocked storage and quota failures without losing in-memory play', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const blocked: StoragePort = { getItem: () => { throw new Error('Denied') }, setItem: () => { throw new Error('Quota') } }
    expect(loadGame(blocked).data.looks.mochi.hair).toHaveLength(STRAND_COUNT)
    expect(loadGame(blocked).error).not.toBeNull()
    expect(saveGame(blocked, freshSave())).toMatch(/storage is full or unavailable/)
  })
  it('rejects invalid saved room activities instead of restoring unsafe counters or unknown rooms', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const storage = memoryStorage()
    const game = freshSave()
    for (const home of [
      { ...game.home, room: 'attic' },
      { ...game.home, musicPlaying: 'yes' },
      { ...game.home, activity: { kind: 'eat', resident: 'mochi' } },
      { ...game.home, needs: { mochi: { tummy: 99 } } },
      { ...game.home, snack: 'candy-bar' },
    ]) {
      storage.setItem(STORAGE_KEY, JSON.stringify({ ...game, home }))
      expect(loadGame(storage).error).toMatch(/could not be opened/)
    }
  })
  it('snapshots a look so later styling cannot change a saved picture', () => {
    const look = createLook('mochi')
    look.hair[0] = { ...look.hair[0], bendX: 45, bendY: 30, soapy: true }
    const photos = addPhoto([], look, '1', '2026-01-01T12:00:00Z')
    look.hair[0].color = '#000000'
    look.hair[0].bendX = 0
    look.hair[0].soapy = false
    look.hat = 'tophat'
    look.clips.push({ kind: 'star', x: 100, y: 100 })
    expect(photos[0].look.hair[0].color).not.toBe('#000000')
    expect(photos[0].look.hat).toBe('none')
    expect(photos[0].look.clips).toEqual([])
    expect(photos[0].look.hair[0]).toMatchObject({ bendX: 45, bendY: 30, soapy: true })
  })
  it('keeps only the 12 most recent pictures in newest-first order', () => {
    let photos = freshSave().photos
    for (let i = 0; i < 20; i++) photos = addPhoto(photos, createLook('biscuit'), String(i), '2026-01-01T12:00:00Z')
    expect(photos).toHaveLength(MAX_PHOTOS)
    expect(photos[0].id).toBe('19')
    expect(photos.at(-1)?.id).toBe('8')
  })
  it('keeps the photo booth scene with its picture, unchanged by later booth play, and rejects broken scenes', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const storage = memoryStorage()
    const data = freshSave()
    const booth: Scene = { background: 'beach', frame: 'polaroid', face: 'giggle', stickers: [{ kind: 'star', x: 62, y: 62 }] }
    data.photos = addPhoto(addPhoto([], data.looks.mochi, 'plain', '2026-01-01T12:00:00Z'), data.looks.mochi, 'booth', '2026-01-02T12:00:00Z', booth)
    booth.stickers.push({ kind: 'paw', x: 10, y: 10 })
    booth.background = 'stars'
    const scene = { background: 'beach', frame: 'polaroid', face: 'giggle', stickers: [{ kind: 'star', x: 62, y: 62 }] }
    expect(data.photos[0].scene).toEqual(scene)
    expect('scene' in data.photos[1]).toBe(false)
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
    for (const invalid of [{ background: 'moon' }, { stickers: [{ kind: 'star', x: 9999, y: 0 }] }, { stickers: null }]) {
      storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, photos: [{ ...data.photos[0], scene: { ...scene, ...invalid } }] }))
      expect(loadGame(storage).error).not.toBeNull()
    }
  })
  it('keeps the rest of a group with its picture, unchanged by later styling, and rejects a broken group', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const storage = memoryStorage()
    const data = freshSave()
    const friend = createLook('cocoa')
    const group: Scene = { background: 'stars', frame: 'film', face: 'happy', stickers: [{ kind: 'crown', x: 90, y: 50, size: 1.5, turn: 30, flip: true }], filter: 'cool', effect: 'bokeh', caption: 'Us', captionStyle: 'pill', cast: [{ id: 'mochi' }, { id: 'cocoa', face: 'giggle' }] }
    data.photos = addPhoto(addPhoto([], data.looks.mochi, 'solo', '2026-01-01T12:00:00Z', { ...group, cast: [{ id: 'mochi' }] }), data.looks.mochi, 'group', '2026-01-02T12:00:00Z', group, [friend])
    group.cast?.push({ id: 'biscuit' })
    group.stickers[0].size = 2
    friend.hat = 'tophat'
    friend.hair[0].color = '#000000'
    expect(data.photos[0].scene?.cast).toEqual([{ id: 'mochi' }, { id: 'cocoa', face: 'giggle' }])
    expect(data.photos[0].scene?.stickers[0]).toEqual({ kind: 'crown', x: 90, y: 50, size: 1.5, turn: 30, flip: true })
    expect(data.photos[0].others).toHaveLength(1)
    expect(data.photos[0].others?.[0]).not.toBe(friend)
    expect(data.photos[0].others?.[0].hat).toBe('none')
    expect(data.photos[0].others?.[0].hair[0].color).not.toBe('#000000')
    expect('others' in data.photos[1]).toBe(false)
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
    const other = data.photos[0].others![0]
    for (const others of [[{ ...other, hat: 'nonsense' }], [{}], 'cocoa', [other, other, other]]) {
      storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, photos: [{ ...data.photos[0], others }] }))
      expect(loadGame(storage).error, JSON.stringify(others).slice(0, 40)).not.toBeNull()
    }
  })
})
