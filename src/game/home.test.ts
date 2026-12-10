import { describe, expect, it } from 'vitest'
import { freshHome, homeReducer, isHomeState, plushieHeldBy, releasePlushies, roomPosition, SNACKS } from './home'
import { DANCES, danceAssignments } from './dances'
import { CHARACTERS } from './model'
import { bloomSlot, GARDEN_SLOTS } from './garden'
import { BAKE_RECIPES, BAKE_TIME, BLEND_TIME, BREW_SPOTS, CHILL_TIME, EMPTY_KITCHEN, MAX_BAKING_FLAVORS, MAX_INGREDIENTS, MAX_READY_SERVINGS, POUR_SPOT, bakingFlavors, blendProgress, blenderDrink, drinkBandColors, drinkColor, isKitchenState, isSmoothie, prepareKitchen, servingName } from './kitchen'
import type { Recipe } from './kitchen'

describe('household rooms and activities', () => {
  it('serves a mixed plate of whole foods and slices and clears that plate’s cut state', () => {
    const first = prepareKitchen({ ...EMPTY_KITCHEN, plate: ['carrot'] }, { type: 'plate-whole', ingredient: 'apple' })
    expect(first.plateWhole).toEqual([1])
    expect(prepareKitchen(first, { type: 'plate-whole', ingredient: 'egg' })).toBe(first)
    expect(prepareKitchen(first, { type: 'plate-whole', ingredient: 'milk' })).toBe(first)
    const finished = prepareKitchen(first, { type: 'finish-plate' })
    expect(finished.plate).toEqual([])
    expect(finished.plateWhole).toBeUndefined()
    expect(finished.ready[0].snack).toEqual({ kind: 'plate', ingredients: ['carrot', 'apple'], whole: [1] })
    expect(isKitchenState(finished)).toBe(true)
    expect(isKitchenState({ ...first, plateWhole: [2] })).toBe(false)
    const loaded = prepareKitchen(EMPTY_KITCHEN, { type: 'load-board', ingredient: 'apple' })
    const whole = prepareKitchen(loaded, { type: 'plate-whole', ingredient: 'apple', fromBoard: true })
    expect(whole.board).toBeUndefined()
    expect(whole.plateWhole).toEqual([0])
  })

  it('uses frozen fruit to chill smoothies and still mixes its color into the drink', () => {
    const drink = { kind: 'drink', ingredients: ['frozen-mango', 'frozen-blueberries'], mix: 1 } as const
    expect(isSmoothie(drink)).toBe(true)
    expect(servingName(drink)).toBe('Smoothie')
    expect(drinkColor(drink.ingredients)).toBe('rgb(163, 145, 150)')
  })

  it('brews both hot drinks and frees an appliance when its cup moves away', () => {
    const tea = { type: 'brew', brew: 'tea' } as const
    let kitchen = prepareKitchen(EMPTY_KITCHEN, tea)
    expect(kitchen.ready[0].position).toEqual(BREW_SPOTS.tea)
    expect(prepareKitchen(kitchen, tea)).toBe(kitchen)
    kitchen = prepareKitchen(kitchen, { type: 'brew', brew: 'coffee' })
    const position = { x: 585, y: 400 }
    kitchen = prepareKitchen(kitchen, { type: 'move-serving', id: 1, position })
    kitchen = prepareKitchen(kitchen, tea)
    expect(kitchen.ready.map(({ snack }) => servingName(snack))).toEqual(['Tea', 'Coffee', 'Tea'])
    expect(kitchen.ready.map(item => item.position)).toEqual([position, BREW_SPOTS.coffee, BREW_SPOTS.tea])
    expect(isKitchenState(JSON.parse(JSON.stringify(kitchen)))).toBe(true)
  })

  it('requires gelatin and water, chills between room changes, and uses the chosen fruit', () => {
    let kitchen = prepareKitchen(EMPTY_KITCHEN, { type: 'add-jelly', ingredient: 'gelatin' })
    expect(prepareKitchen(kitchen, { type: 'chill-jelly', now: 200 })).toBe(kitchen)
    expect(prepareKitchen(kitchen, { type: 'add-baking', ingredient: 'gelatin' })).toBe(kitchen)
    kitchen = prepareKitchen(kitchen, { type: 'add-jelly', ingredient: 'water' })
    kitchen = prepareKitchen(kitchen, { type: 'load-board', ingredient: 'strawberry' })
    kitchen = prepareKitchen(kitchen, { type: 'chop' })
    kitchen = prepareKitchen(kitchen, { type: 'add-jelly', ingredient: 'strawberry', fromBoard: { slice: 1 } })
    expect(kitchen.board?.slices).toEqual([0, 2])
    kitchen = prepareKitchen(kitchen, { type: 'chill-jelly', now: 200 })
    expect(isKitchenState(JSON.parse(JSON.stringify(kitchen)))).toBe(true)
    expect(prepareKitchen(kitchen, { type: 'finish-jelly', now: 199 + CHILL_TIME })).toBe(kitchen)
    expect(prepareKitchen(kitchen, { type: 'collect-jelly' })).toBe(kitchen)
    const home = homeReducer({ ...freshHome(), kitchen }, { type: 'prepare', action: { type: 'finish-jelly', now: 200 + CHILL_TIME } }, null)
    const collected = prepareKitchen(home.kitchen!, { type: 'collect-jelly' })
    expect(collected.ready[0].snack).toEqual({ kind: 'jelly', ingredients: ['strawberry'] })
    expect(collected.jelly).toBeUndefined()
  })
  it('keeps the fireplace and curtains set when changing rooms without a resident', () => {
    const house = freshHome()
    const out = homeReducer(house, { type: 'fireplace' }, null)
    expect(out.fireplaceOn).toBe(false)
    const closed = homeReducer(out, { type: 'curtains' }, null)
    const kitchen = homeReducer(closed, { type: 'room', room: 'kitchen' }, null)
    expect(homeReducer(kitchen, { type: 'fireplace' }, null)).toBe(kitchen)
    expect(homeReducer(kitchen, { type: 'curtains' }, null)).toBe(kitchen)
    const back = homeReducer(kitchen, { type: 'room', room: 'living-room' }, null)
    expect(back.fireplaceOn).toBe(false)
    expect(back.curtainsClosed).toBe(true)
    expect(homeReducer(back, { type: 'fireplace' }, null).fireplaceOn).toBe(true)
    expect(homeReducer(back, { type: 'curtains' }, null).curtainsClosed).toBe(false)
  })

  it.each(Object.keys(BAKE_RECIPES) as Recipe[])('pours the base and chosen toppings into the %s pan before baking', recipe => {
    const start = { type: 'start-baking', now: 4000 } as const
    const pour = { type: 'pour-batter', recipe } as const
    const ingredients = [...BAKE_RECIPES[recipe].base, 'apple', 'carrot'] as const
    let kitchen = EMPTY_KITCHEN
    expect(prepareKitchen(kitchen, start)).toBe(kitchen)
    expect(prepareKitchen(kitchen, pour)).toBe(kitchen)
    expect(prepareKitchen(kitchen, { type: 'add-baking', ingredient: 'water' })).toBe(kitchen)
    expect(prepareKitchen(kitchen, { type: 'add', station: 'blender', ingredient: 'flour' })).toBe(kitchen)
    for (const ingredient of ingredients) kitchen = prepareKitchen(kitchen, { type: 'add-baking', ingredient })
    expect(prepareKitchen(kitchen, { type: 'add-baking', ingredient: ingredients[0] })).toBe(kitchen)
    expect(prepareKitchen(kitchen, start)).toBe(kitchen)
    kitchen = prepareKitchen(kitchen, pour)
    expect(kitchen.baking).toEqual({ recipe, phase: 'panned', ingredients })
    expect(prepareKitchen(kitchen, { type: 'add-baking', ingredient: 'chocolate' })).toBe(kitchen)
    expect(isKitchenState(kitchen)).toBe(true)
    kitchen = prepareKitchen(kitchen, start)
    expect(kitchen.baking).toEqual({ recipe, phase: 'baking', ingredients, endsAt: start.now + BAKE_TIME })
    expect(prepareKitchen(kitchen, { type: 'collect-baking' })).toBe(kitchen)
    expect(prepareKitchen(kitchen, { type: 'finish-baking', now: start.now + BAKE_TIME - 1 })).toBe(kitchen)
    const house = homeReducer({ ...freshHome(), kitchen }, { type: 'prepare', action: { type: 'finish-baking', now: start.now + BAKE_TIME } }, null)
    expect(house.kitchen?.baking?.phase).toBe('ready')
    const plated = prepareKitchen(house.kitchen!, { type: 'collect-baking' })
    expect(plated.baking).toBeUndefined()
    expect(plated.panSoil).toEqual({ [recipe]: 'dirty' })
    expect(plated.ready[0].snack).toEqual({ kind: 'baked', recipe, ingredients })
    expect(servingName(plated.ready[0].snack)).toBe(`Apple and carrot ${BAKE_RECIPES[recipe].label.toLowerCase()}`)
    expect(prepareKitchen(plated, { type: 'collect-baking' })).toBe(plated)
    expect(isKitchenState(plated)).toBe(true)
  })
  it('lets a dirty pan bake again and washes only the pan that was soaped and rinsed', () => {
    const recipe = 'cake'
    const kitchen = { ...EMPTY_KITCHEN, panSoil: { [recipe]: 'dirty', muffins: 'dirty' } } as const
    const rinse = { type: 'rinse-pan', recipe } as const
    const scrub = { type: 'scrub-pan', recipe } as const
    expect(prepareKitchen(kitchen, rinse)).toBe(kitchen)

    const batter = { ...kitchen, baking: { phase: 'prep', ingredients: [...BAKE_RECIPES[recipe].base] } } as const
    const panned = prepareKitchen(batter, { type: 'pour-batter', recipe })
    expect(panned.baking?.phase).toBe('panned')
    expect(prepareKitchen(panned, scrub)).toBe(panned)
    expect(prepareKitchen(panned, { type: 'start-baking', now: 1000 }).baking?.phase).toBe('baking')
    expect(prepareKitchen(panned, { type: 'clear-baking' }).panSoil?.cake).toBe('dirty')

    const soapy = prepareKitchen(kitchen, scrub)
    expect(soapy.panSoil).toEqual({ cake: 'soapy', muffins: 'dirty' })
    expect(prepareKitchen(soapy, scrub)).toBe(soapy)
    expect(isKitchenState(JSON.parse(JSON.stringify(soapy)))).toBe(true)
    expect(prepareKitchen(soapy, rinse).panSoil).toEqual({ muffins: 'dirty' })
    expect(isKitchenState({ ...kitchen, panSoil: { cake: 'clean' } })).toBe(false)
    expect(isKitchenState(EMPTY_KITCHEN)).toBe(true)
  })
  it('transfers individual board slices to the bowl and counts repeated flavors separately from staples', () => {
    const load = { type: 'load-board', ingredient: 'strawberry' } as const
    const firstSlice = { type: 'add-baking', ingredient: 'strawberry', fromBoard: { slice: 0 } } as const
    let kitchen = prepareKitchen(EMPTY_KITCHEN, load)
    expect(prepareKitchen(kitchen, firstSlice)).toBe(kitchen)
    kitchen = prepareKitchen(kitchen, { type: 'chop' })
    expect(prepareKitchen(kitchen, { ...firstSlice, ingredient: 'apple' })).toBe(kitchen)
    kitchen = prepareKitchen(kitchen, firstSlice)
    expect(kitchen.board?.slices).toEqual([1, 2])
    expect(prepareKitchen(kitchen, firstSlice)).toBe(kitchen)
    for (const slice of [1, 2]) kitchen = prepareKitchen(kitchen, { ...firstSlice, fromBoard: { slice } })
    expect(kitchen.board).toBeUndefined()

    const addChocolate = { type: 'add-baking', ingredient: 'chocolate' } as const
    for (let i = 3; i < MAX_BAKING_FLAVORS; i++) kitchen = prepareKitchen(kitchen, addChocolate)
    expect(prepareKitchen(kitchen, addChocolate)).toBe(kitchen)
    kitchen = prepareKitchen(prepareKitchen(kitchen, load), { type: 'chop' })
    expect(prepareKitchen(kitchen, firstSlice)).toBe(kitchen)
    expect(kitchen.board?.slices).toEqual([0, 1, 2])

    for (const ingredient of BAKE_RECIPES.cake.base) kitchen = prepareKitchen(kitchen, { type: 'add-baking', ingredient })
    kitchen = prepareKitchen(kitchen, { type: 'pour-batter', recipe: 'cake' })
    expect(kitchen.baking?.phase).toBe('panned')
    const ingredients = kitchen.baking!.ingredients
    expect(bakingFlavors(ingredients)).toEqual(['strawberry', 'strawberry', 'strawberry', ...Array(7).fill('chocolate')])
    expect(servingName({ kind: 'baked', recipe: 'cake', ingredients })).toBe('Strawberry and chocolate cake')
    expect(isKitchenState(kitchen)).toBe(true)
  })
  it('can plate one slice and consumes only the chosen dish when serving', () => {
    let home = homeReducer(freshHome(), { type: 'room', room: 'kitchen' }, null)
    home = homeReducer(home, { type: 'prepare', action: { type: 'load-board', ingredient: 'apple' } }, null)
    expect(homeReducer(home, { type: 'prepare', action: { type: 'finish-plate' } }, null)).toBe(home)
    home = homeReducer(home, { type: 'prepare', action: { type: 'chop' } }, null)
    home = homeReducer(home, { type: 'prepare', action: { type: 'plate-slice', ingredient: 'apple', slice: 1 } }, null)
    home = homeReducer(home, { type: 'prepare', action: { type: 'finish-plate' } }, null)
    home = homeReducer(home, { type: 'prepare', action: { type: 'add', station: 'blender', ingredient: 'strawberry' } }, null)
    home = homeReducer(home, { type: 'prepare', action: { type: 'add', station: 'blender', ingredient: 'ice' } }, null)
    expect(homeReducer(home, { type: 'serve', id: 2 }, 'mochi')).toBe(home)
    home = homeReducer(home, { type: 'prepare', action: { type: 'blend', mix: .25 } }, null)
    expect(home.kitchen?.blender).toEqual(['strawberry', 'ice'])
    expect(home.kitchen?.ready).toHaveLength(1)
    home = homeReducer(home, { type: 'prepare', action: { type: 'pour' } }, null)
    expect(homeReducer(home, { type: 'serve', id: 2 }, null)).toBe(home)
    expect(home.kitchen?.blender).toEqual([])
    const served = homeReducer(home, { type: 'serve', id: 2 }, 'mochi')
    expect(served.activity).toEqual({ kind: 'feed', resident: 'mochi', snack: { kind: 'drink', ingredients: ['strawberry', 'ice'], mix: .25 } })
    expect(served.kitchen?.ready).toMatchObject([{ id: 1, snack: { kind: 'plate', ingredients: ['apple'] } }])
    expect(homeReducer(served, { type: 'serve', id: 2 }, 'biscuit')).toBe(served)
    const plated = homeReducer(served, { type: 'serve', id: 1 }, 'biscuit')
    expect(plated.activity).toEqual({ kind: 'feed', resident: 'biscuit', snack: { kind: 'plate', ingredients: ['apple'] } })
    expect(plated.kitchen).toEqual({ ...EMPTY_KITCHEN, nextId: 3, board: { ingredient: 'apple', slices: [0, 2] } })
    expect(isHomeState(plated)).toBe(true)
  })

  it('chops food into individual slices and keeps the last slice on the board when the plate is full', () => {
    for (const ingredient of ['water', 'ice', 'milk'] as const) {
      expect(prepareKitchen(EMPTY_KITCHEN, { type: 'load-board', ingredient })).toBe(EMPTY_KITCHEN)
    }
    const staging = { ...EMPTY_KITCHEN, plate: Array.from({ length: 8 }, () => 'apple' as const) }
    const raw = prepareKitchen(staging, { type: 'load-board', ingredient: 'cucumber' })
    const slice = { type: 'plate-slice', ingredient: 'cucumber', slice: 2 } as const
    expect(prepareKitchen(raw, slice)).toBe(raw)
    const chopped = prepareKitchen(raw, { type: 'chop' })
    const plated = prepareKitchen(chopped, slice)
    expect(plated.board?.slices).toEqual([0, 1])
    expect(prepareKitchen(plated, slice)).toBe(plated)
    const full = prepareKitchen(plated, { ...slice, slice: 0 })
    expect(full.plate).toHaveLength(MAX_INGREDIENTS)
    expect(prepareKitchen(full, { ...slice, slice: 1 })).toBe(full)
    expect(full.board?.slices).toEqual([1])
    expect(isKitchenState(full)).toBe(true)
    expect(isKitchenState({ ...full, plate: ['water'] })).toBe(false)
  })

  it('can blend a single ingredient and accepts repeats up to ten ingredients', () => {
    const apple = { type: 'add', station: 'blender', ingredient: 'apple' } as const
    const single = prepareKitchen(EMPTY_KITCHEN, apple)
    expect(prepareKitchen(single, { type: 'blend', mix: 0 })).toBe(single)
    const blended = prepareKitchen(single, { type: 'blend', mix: .5 })
    expect(prepareKitchen(blended, { type: 'pour' }).ready[0].snack.ingredients).toEqual(['apple'])
    let full = blended
    for (let index = 1; index < MAX_INGREDIENTS; index++) full = prepareKitchen(full, apple)
    expect(full.blender).toHaveLength(MAX_INGREDIENTS)
    expect(full.blend?.bands).toHaveLength(MAX_INGREDIENTS)
    expect(prepareKitchen(full, apple)).toBe(full)
    expect(isKitchenState(full)).toBe(true)
    expect(prepareKitchen(full, { type: 'clear', station: 'blender' })).toMatchObject({ blender: [], blend: null })
  })

  it('keeps ten placed servings in the room and replaces only the oldest on the eleventh', () => {
    let kitchen = EMPTY_KITCHEN
    for (let index = 0; index <= MAX_READY_SERVINGS; index++) {
      if (index % 2 === 0) {
        kitchen = prepareKitchen({ ...kitchen, plate: ['orange', 'banana'] }, { type: 'finish-plate' })
      } else {
        kitchen = prepareKitchen({ ...kitchen, blender: ['grapes', 'milk'] }, { type: 'blend', mix: .5 })
        kitchen = prepareKitchen(kitchen, { type: 'pour' })
        kitchen = prepareKitchen(kitchen, { type: 'move-serving', id: index + 1, position: { x: 1000 + index * 45, y: 500 } })
      }
    }
    expect(kitchen.ready.map(item => item.id)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
    expect(kitchen.ready.filter(item => item.snack.kind === 'drink')).toHaveLength(5)
    expect(kitchen.ready.at(-1)?.snack.kind).toBe('plate')
    expect(kitchen.blender).toEqual([])
    expect(kitchen.plate).toEqual([])
    expect(isKitchenState(kitchen)).toBe(true)
  })

  it('resumes mixing in the jar and preserves existing colors when adding another ingredient', () => {
    const initial = { ...EMPTY_KITCHEN, blender: ['strawberry', 'blueberries'] } as const
    expect(prepareKitchen(initial, { type: 'pour' })).toBe(initial)
    const brief = prepareKitchen(initial, { type: 'blend', mix: .2 })
    const mixed = prepareKitchen(brief, { type: 'blend', mix: .8 })
    expect(mixed.blend?.mix).toBe(1)
    expect(mixed.ready).toEqual([])
    const added = prepareKitchen(mixed, { type: 'add', station: 'blender', ingredient: 'orange' })
    const withIce = prepareKitchen(added, { type: 'add', station: 'blender', ingredient: 'ice' })
    expect(withIce.blender).toEqual(['strawberry', 'blueberries', 'orange', 'ice'])
    const drink = blenderDrink(withIce)!
    expect(drink.mix).toBe(0)
    const bands = drinkBandColors(drink.ingredients, drink.mix!, drink.bands)
    expect(bands.slice(0, 2)).toEqual(['rgb(151, 78, 156)', 'rgb(151, 78, 156)'])
    expect(bands[2]).toBe('rgb(250, 146, 45)')
    const poured = prepareKitchen(withIce, { type: 'pour' })
    expect(poured.ready[0]).toMatchObject({ position: POUR_SPOT, snack: drink })
    expect(poured.blend).toBeNull()
    expect(poured.blender).toEqual([])
    expect(isKitchenState(poured)).toBe(true)
    const next = prepareKitchen({ ...poured, blender: ['apple', 'ice'] }, { type: 'blend', mix: .4 })
    expect(prepareKitchen(next, { type: 'pour' })).toBe(next)
    const freed = prepareKitchen(next, { type: 'move-serving', id: 1, position: { x: 990, y: 432 } })
    expect(prepareKitchen(freed, { type: 'pour' }).ready).toHaveLength(2)
  })

  it('keeps reds red, mixes red and blue to purple, and leaves distinct bands when held briefly', () => {
    const ingredients = ['strawberry', 'blueberries', 'ice'] as const
    const channels = (color: string) => color.slice(4, -1).split(', ').map(Number)
    const [red, singleGreen] = channels(drinkColor(['apple']))
    const [deeperRed, deeperGreen] = channels(drinkColor(['apple', 'apple', 'strawberry', 'apple']))
    expect(deeperRed - deeperGreen).toBeGreaterThan(red - singleGreen)
    const [weightedRed, , weightedBlue] = channels(drinkColor(['strawberry', 'strawberry', 'strawberry', 'blueberries']))
    expect(weightedRed).toBeGreaterThan(weightedBlue)
    expect(drinkColor(ingredients)).toBe('rgb(151, 78, 156)')
    expect(drinkColor(['blueberries', 'strawberry'])).toBe(drinkColor(ingredients))
    expect(new Set(drinkBandColors(ingredients, blendProgress(250))).size).toBe(2)
    expect(new Set(drinkBandColors(ingredients, blendProgress(BLEND_TIME + 100)))).toEqual(new Set([drinkColor(ingredients)]))
    expect(servingName({ kind: 'drink', ingredients })).toBe('Smoothie')
    expect(servingName({ kind: 'drink', ingredients: ['banana', 'milk'] })).toBe('Milkshake')
    expect(servingName({ kind: 'drink', ingredients: ['water', 'orange'] })).toBe('Juice')
  })
  it('uses the travel left after the entire resident fits, including at the edges', () => {
    const room = { width: 500, height: 300 }, resident = { width: 200, height: 100 }
    expect(roomPosition(150, 50, room, resident)).toEqual({ x: 0.5, y: 0.25 })
    expect(roomPosition(490, -5, room, resident)).toEqual({ x: 1, y: 0 })
    expect(roomPosition(0, 0, resident, resident)).toEqual({ x: 0.5, y: 0.5 })
  })
  it('starts in the living room without need meters or timed survival state', () => {
    const home = freshHome()
    expect(home.room).toBe('living-room')
    expect(home.musicPlaying).toBe(false)
    expect(home.snack).toBeNull()
    expect(home.activity).toBeNull()
    expect(home).not.toHaveProperty('needs')
  })

  it('switches among five rooms and turns off a playing radio when leaving the living room', () => {
    const home = freshHome()
    const music = homeReducer(home, { type: 'music' }, 'mochi')
    expect(music.musicPlaying).toBe(true)
    expect(home.musicPlaying).toBe(false)
    const kitchen = homeReducer(music, { type: 'room', room: 'kitchen' }, 'mochi')
    expect(kitchen.room).toBe('kitchen')
    expect(kitchen.musicPlaying).toBe(false)
    expect(homeReducer(kitchen, { type: 'room', room: 'bedroom' }, 'mochi').room).toBe('bedroom')
    expect(homeReducer(kitchen, { type: 'room', room: 'bathroom' }, 'mochi').room).toBe('bathroom')
    expect(homeReducer(kitchen, { type: 'room', room: 'backyard' }, 'mochi').room).toBe('backyard')
    expect(homeReducer(kitchen, { type: 'room', room: 'living-room' }, 'mochi').room).toBe('living-room')
  })
  it('keeps backyard flowers in bloom and allows watering in an empty backyard', () => {
    const home = freshHome()
    const water = { type: 'backyard', action: { type: 'water-garden', slots: GARDEN_SLOTS } } as const
    expect(homeReducer(home, water, null)).toBe(home)
    const backyard = homeReducer(home, { type: 'room', room: 'backyard' }, null)
    const blooming = homeReducer(backyard, water, null)
    expect(blooming.backyard?.garden?.map(bloomSlot)).toEqual(GARDEN_SLOTS)
    expect(homeReducer(blooming, water, null)).toBe(blooming)
    expect(homeReducer(blooming, { type: 'room', room: 'bedroom' }, null).backyard?.garden?.map(bloomSlot)).toEqual(GARDEN_SLOTS)
    expect(isHomeState({ ...blooming, backyardFlowers: ['tulips', 'tulips'] })).toBe(false)
    expect(isHomeState({ ...blooming, backyardFlowers: ['roses'] })).toBe(false)
  })

  it('lets the radio be switched by anyone, only in the living room', () => {
    const home = freshHome()
    const on = homeReducer(home, { type: 'music' }, 'mochi')
    expect(on).toMatchObject({ musicPlaying: true, activity: { kind: 'music', resident: 'mochi' } })
    expect(homeReducer(on, { type: 'music' }, 'mochi').musicPlaying).toBe(false)
    expect(homeReducer(home, { type: 'music' }, null).musicPlaying).toBe(true)
    const kitchen = homeReducer(home, { type: 'room', room: 'kitchen' }, null)
    expect(homeReducer(kitchen, { type: 'music' }, 'mochi')).toBe(kitchen)
  })

  it('switches lamps independently in empty rooms without changing the radio or forgetting other rooms', () => {
    const playing = homeReducer(freshHome(), { type: 'music' }, null)
    const dark = homeReducer(homeReducer(playing, { type: 'lamp', lamp: 'floor' }, null), { type: 'lamp', lamp: 'side-table' }, null)
    expect(dark).toMatchObject({ lampsOff: ['floor', 'side-table'], musicPlaying: true })
    const bedroom = homeReducer(dark, { type: 'room', room: 'bedroom' }, null)
    expect(homeReducer(bedroom, { type: 'lamp', lamp: 'floor' }, null)).toBe(bedroom)
    const night = homeReducer(bedroom, { type: 'lamp', lamp: 'bedside' }, null)
    expect(isHomeState(JSON.parse(JSON.stringify(night)))).toBe(true)
    const back = homeReducer(night, { type: 'room', room: 'living-room' }, null)
    expect(homeReducer(back, { type: 'lamp', lamp: 'floor' }, null).lampsOff).toEqual(['side-table', 'bedside'])
    for (const lampsOff of ['floor', ['unknown'], ['floor', 'floor']]) expect(isHomeState({ ...night, lampsOff })).toBe(false)
  })

  it('gives each plushie to one friend at a time and each friend one plushie', () => {
    const home = freshHome()
    const mochi = homeReducer(home, { type: 'hold', plushie: 'bear' }, 'mochi')
    expect(mochi.plushies).toEqual({ bear: 'mochi' })
    expect(mochi.activity).toEqual({ kind: 'toy', resident: 'mochi' })
    expect(plushieHeldBy(mochi, 'mochi')).toBe('bear')
    expect(homeReducer(mochi, { type: 'hold', plushie: 'bear' }, 'mochi')).toBe(mochi)
    expect(homeReducer(mochi, { type: 'hold', plushie: 'bear' }, 'cocoa').plushies).toEqual({ bear: 'cocoa' })
    expect(homeReducer(mochi, { type: 'hold', plushie: 'bunny' }, 'mochi').plushies).toEqual({ bunny: 'mochi' })
    const both = homeReducer(mochi, { type: 'hold', plushie: 'bunny' }, 'biscuit')
    expect(both.plushies).toEqual({ bear: 'mochi', bunny: 'biscuit' })
    expect(isHomeState(JSON.parse(JSON.stringify(both)))).toBe(true)
    expect(homeReducer(home, { type: 'hold', plushie: 'bear' }, null)).toBe(home)
    const kitchen = homeReducer(home, { type: 'room', room: 'kitchen' }, null)
    expect(homeReducer(kitchen, { type: 'hold', plushie: 'bear' }, 'mochi')).toBe(kitchen)
  })

  it('puts a plushie back when it is let go or its friend leaves', () => {
    const both = homeReducer(homeReducer(freshHome(), { type: 'hold', plushie: 'bear' }, 'mochi'), { type: 'hold', plushie: 'bunny' }, 'biscuit')
    const released = homeReducer(both, { type: 'release', plushie: 'bear' }, null)
    expect(released.plushies).toEqual({ bunny: 'biscuit' })
    expect(released.activity).toEqual({ kind: 'toy', resident: 'biscuit' })
    expect(homeReducer(released, { type: 'release', plushie: 'bear' }, null)).toBe(released)
    expect(releasePlushies(both, 'biscuit').plushies).toEqual({ bear: 'mochi' })
    expect(releasePlushies(both, 'cocoa')).toBe(both)
    expect(releasePlushies(released, 'biscuit').activity).toBeNull()
  })

  it('shares carried plushies across rooms and leaves other shelved toys in place', () => {
    const living = homeReducer(freshHome(), { type: 'hold', plushie: 'bear' }, 'mochi')
    const take = { type: 'hold', plushie: 'sleepy-capy' } as const
    expect(homeReducer(living, take, 'cocoa')).toBe(living)
    const bedroom = homeReducer(living, { type: 'room', room: 'bedroom' }, null)
    expect(homeReducer(bedroom, { type: 'hold', plushie: 'bear' }, 'cocoa').plushies).toEqual({ bear: 'cocoa' })
    expect(homeReducer(bedroom, { type: 'hold', plushie: 'bunny' }, 'cocoa')).toBe(bedroom)
    const first = homeReducer(bedroom, take, 'cocoa')
    const napping = homeReducer(first, { type: 'move', bedSide: 'left', position: { x: .4, y: .8 } }, 'truffle')
    const shared = homeReducer(napping, take, 'truffle')
    expect(shared.sleepers).toEqual(['truffle', null, null])
    expect(shared.plushies).toEqual({ bear: 'mochi', 'sleepy-capy': 'truffle' })
    expect(plushieHeldBy(shared, 'cocoa')).toBeNull()
    expect(homeReducer(shared, { type: 'release', plushie: 'sleepy-capy' }, null).plushies).toEqual({ bear: 'mochi' })
  })

  it('rejects plushie saves that cannot happen', () => {
    const save = (plushies: unknown) => isHomeState({ ...freshHome(), plushies })
    expect(save({ bear: 'mochi', bunny: 'cocoa' })).toBe(true)
    expect(save({})).toBe(true)
    expect(save({ bear: 'mochi', bunny: 'mochi' })).toBe(false)
    expect(save({ bear: 'stranger' })).toBe(false)
    expect(save({ rattle: 'mochi' })).toBe(false)
    expect(save([])).toBe(false)
  })

  it('keeps Mochi’s position and nap in each room and carries the current plushie along', () => {
    const holdBear = homeReducer(freshHome(), { type: 'hold', plushie: 'bear' }, 'mochi')
    const bedroom = homeReducer(holdBear, { type: 'room', room: 'bedroom' }, 'mochi')
    expect(plushieHeldBy(bedroom, 'mochi')).toBe('bear')
    const nap = homeReducer(bedroom, { type: 'move', bedSide: 'left', position: { x: .4, y: .8 } }, 'mochi')
    const cozy = homeReducer(nap, { type: 'hold', plushie: 'sleepy-capy' }, 'mochi')
    const kitchen = homeReducer(cozy, { type: 'room', room: 'kitchen' }, 'mochi')
    const moved = homeReducer(kitchen, { type: 'move', bedSide: null, position: { x: .7, y: 1 } }, 'mochi')
    expect(moved.mochiPositions).toEqual({ bedroom: { x: .4, y: .8 }, kitchen: { x: .7, y: 1 } })
    expect(moved.sleepers).toEqual(['mochi', null, null])
    expect(moved.plushies).toEqual({ 'sleepy-capy': 'mochi' })
    expect(isHomeState(moved)).toBe(true)
    expect(releasePlushies(moved, 'mochi').plushies).toEqual({})
  })

  it('uses only found baking tools, keeps them through baking, and serves just the chosen piece', () => {
    const prepare = (home: ReturnType<typeof freshHome>, action: Parameters<typeof prepareKitchen>[1]) =>
      homeReducer(home, { type: 'prepare', action }, null)
    let home = homeReducer(freshHome(), { type: 'room', room: 'kitchen' }, null)
    expect(prepare(home, { type: 'use-baking-tool', tool: 'star' })).toBe(home)
    home = { ...home, bakingTools: ['star', 'paw'] }
    home = prepare(home, { type: 'use-baking-tool', tool: 'star' })
    for (const ingredient of [...BAKE_RECIPES.cookies.base, 'strawberry', 'chocolate'] as const) {
      home = prepare(home, { type: 'add-baking', ingredient })
    }
    expect(home.kitchen?.baking?.cookieShape).toBe('star')
    home = prepare(home, { type: 'pour-batter', recipe: 'cookies' })
    home = prepare(home, { type: 'use-baking-tool', tool: 'paw' })
    home = prepare(home, { type: 'start-baking', now: 4200 })
    expect(prepare(home, { type: 'use-baking-tool', tool: 'star' })).toBe(home)
    home = prepare(home, { type: 'finish-baking', now: 4200 + BAKE_TIME })
    home = prepare(home, { type: 'collect-baking' })
    const { id, position, snack } = home.kitchen!.ready[0]
    expect(snack).toMatchObject({ recipe: 'cookies', cookieShape: 'paw' })
    const eat = (piece: number) => homeReducer(home, { type: 'serve', id, piece }, 'mochi')
    home = eat(2)
    expect(home.activity).toMatchObject({ kind: 'feed', snack: { cookieShape: 'paw', pieces: [2] } })
    expect(home.kitchen!.ready).toEqual([{ id, position, snack: { ...snack, pieces: [0, 1, 3] } }])
    expect(eat(2)).toBe(home)
    for (const piece of [3, 0, 1]) home = eat(piece)
    expect(home.kitchen!.ready).toEqual([])
  })

  it('hands every friend a different dance, reshuffled by the seed', () => {
    expect(DANCES.length).toBeGreaterThanOrEqual(5)
    const seen = new Set<string>()
    for (let seed = 1; seed <= 40; seed++) {
      const moves = Object.values(danceAssignments(seed))
      expect(new Set(moves).size).toBe(CHARACTERS.length)
      expect(danceAssignments(seed)).toEqual(danceAssignments(seed))
      seen.add(JSON.stringify(danceAssignments(seed)))
    }
    expect(seen.size).toBeGreaterThan(5)
    expect(new Set(Object.values(danceAssignments(7))).size).toBe(CHARACTERS.length)
  })

  it('serves the dropped portion to its recipient even with a different snack in an older save', () => {
    const kitchen = homeReducer(freshHome(), { type: 'room', room: 'kitchen' }, 'biscuit')
    const fed = homeReducer({ ...kitchen, snack: 'oat-bites' }, { type: 'feed', snack: 'berry-bowl' }, 'biscuit')
    expect(fed.snack).toBeNull()
    expect(fed.activity).toEqual({ kind: 'feed', resident: 'biscuit', snack: 'berry-bowl' })
    expect(fed).not.toHaveProperty('needs')
  })

  it('still accepts older bathroom saves whose last activity was a bubble bath', () => {
    expect(isHomeState({ ...freshHome(), room: 'bathroom', activity: { kind: 'bath', resident: 'cocoa' } })).toBe(true)
  })

  it('only tucks in the friend moved onto a bedroom mattress and wakes them independently', () => {
    const drop = { type: 'move', bedSide: 'right', position: { x: .5, y: .8 } } as const
    const home = freshHome()
    expect(homeReducer(home, drop, 'mochi').sleepers).toBeUndefined()
    const bedroom = homeReducer(home, { type: 'room', room: 'bedroom' }, null)
    const first = homeReducer(bedroom, drop, 'cocoa')
    expect(first.sleepers).toEqual([null, 'cocoa', null])
    const both = homeReducer(homeReducer(first, drop, 'mochi'), drop, 'mochi')
    expect(both.sleepers).toEqual(['mochi', 'cocoa', null])
    const full = homeReducer(both, drop, 'biscuit')
    expect(full.sleepers).toEqual(['mochi', 'cocoa', 'biscuit'])
    const waiting = homeReducer(full, drop, 'truffle')
    expect(waiting.sleepers).toEqual(full.sleepers)
    expect(waiting.positions?.truffle).toEqual(drop.position)
    const vacancy = homeReducer(waiting, { ...drop, bedSide: null }, 'cocoa')
    expect(homeReducer(vacancy, drop, 'truffle').sleepers).toEqual(['mochi', 'truffle', 'biscuit'])
    expect(both.activity).toEqual({ kind: 'nap', resident: 'mochi' })
    expect(isHomeState(JSON.parse(JSON.stringify(both)))).toBe(true)
    const woke = homeReducer(both, { ...drop, bedSide: null }, 'mochi')
    expect(woke.sleepers).toEqual([null, 'cocoa', null])
    expect(woke.activity).toBeNull()
    expect(isHomeState({ ...woke, sleepers: ['unknown'] })).toBe(false)
  })

  it('serves every shelf item without preparation, only in an occupied kitchen', () => {
    const home = freshHome()
    const kitchen = homeReducer(home, { type: 'room', room: 'kitchen' }, 'mochi')
    for (const snack of SNACKS) {
      const feed = { type: 'feed', snack } as const
      expect(homeReducer(home, feed, 'mochi')).toBe(home)
      expect(homeReducer(kitchen, feed, null)).toBe(kitchen)
      const served = homeReducer(kitchen, feed, 'mochi')
      expect(served).toMatchObject({ snack: null, activity: { kind: 'feed', resident: 'mochi', snack } })
      expect(isHomeState(served)).toBe(true)
    }
  })
})
