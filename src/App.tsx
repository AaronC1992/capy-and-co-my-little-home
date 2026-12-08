import { lazy, Suspense, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { CHARACTERS, salonReducer } from './game/model'
import type { Blush, CharacterId, ClipKind, HandTool, Spot } from './game/model'
import type { ShelfEdit } from './game/shelfHair'
import { wholeHeadRinse } from './game/hairSprayer'
import { BACKYARD_MOCHI_START, homeReducer, ROOM_PLUSHIES, releasePlushies, residentsInRoom, wakeResident } from './game/home'
import type { HomeState, PlushieId } from './game/home'
import { backyardState, updateBackyard } from './game/backyard'
import type { BackyardAction } from './game/backyard'
import { changeOutside, firefliesOutside, newWeatherClock, outsideAt } from './game/weather'
import type { WeatherControl } from './game/weather'
import { BAKE_TIME, EMPTY_KITCHEN, isSmoothie, migrateKitchen } from './game/kitchen'
import type { PrepAction } from './game/kitchen'
import { danceAssignments, newDanceSeed } from './game/dances'
import { addPhoto, loadGame, SAVE_VERSION, saveGame } from './game/storage'
import type { StoragePort } from './game/storage'
import { SalonAudio } from './game/audio'
import type { Sound } from './game/audio'
import { RADIO_SONGS } from './game/radio'
import type { RoomCue, RoomLoop, RoomSound } from './game/roomSounds'
import { letHairDown, retieHair, styleHair } from './game/hairstyles'
import type { Hairstyle, HairTie } from './game/hairstyles'
import { castOf, freshScene, MAX_CAST } from './game/photoBooth'
import { Icon } from './components/Icon'
import { Studio } from './components/Studio'
import { Wardrobe } from './components/DressUpPanel'
import { WardrobeDoors } from './components/BedroomRoom'
import { ShowerHandle, ShowerWater } from './components/BathroomRoom'
import { Modal } from './components/Modal'
import { Settings } from './components/Settings'
import { CharacterRoster } from './components/CharacterRoster'
import { RoomResidents } from './components/RoomResidents'
import type { Dances, Holdings, Hugs, PondSwimmers, ResidentPicture, ResidentSurface, Servings } from './components/RoomResidents'
import { BathSupplies, RoomPlushies, SprayCans } from './components/ShelfItems'
import { KitchenItems } from './components/KitchenItems'
import { BackyardItems } from './components/BackyardItems'
import { LivingItems } from './components/LivingItems'
import { RoomLamps } from './components/RoomLamps'
import type { ShelfToolId } from './components/ShelfItems'
import { SprayPicker } from './components/SprayPicker'
import { BlushModal, MakeupPicker, NailModal } from './components/BeautyPopups'
import { UpdoPanel } from './components/Hairstyles'
import { directChange } from './game/makeupApply'
import type { MakeupChange, MakeupJob } from './game/makeupApply'
import type { Polish } from './game/nails'
import { addCan, dropCan, settleCan } from './game/sprayCans'
import type { SprayCan } from './game/sprayCans'
import type { ShelfFlutter } from './components/CarriedHairTool'
import { revealInRoom, RoomView } from './components/RoomView'
import { ActivityStatus, ROOM_LABELS, RoomNavigation } from './components/HouseholdHome'
import { useGraphics, usePageVisible } from './components/usePerformance'
import { usePwa } from './components/usePwa'

const Gallery = lazy(() => import('./components/Gallery').then((module) => ({ default: module.Gallery })))
const PhotoBooth = lazy(() => import('./components/PhotoBooth').then((module) => ({ default: module.PhotoBooth })))
const PlayGuide = lazy(() => import('./components/PlayGuide'))
const MEAL_TIME = 2300
const SMOOTHIE_SHIVER_TIME = 1050
const MODAL_TITLES = { roster: 'Character House Roster', wardrobe: 'Bedroom wardrobe', dresser: 'Bedroom dresser', spray: 'Choose a spray color', makeup: 'Pick your makeup.', nails: 'Paint those paws.', blush: 'Brush on some blush.', updos: 'Hair up, hair down.', gallery: 'A gallery of good hair days.', help: 'How to play', booth: 'Say capy!', settings: 'Make yourself comfortable.' }

const browserStorage: StoragePort = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
}

function returnYardJar(home: HomeState, friend: CharacterId): HomeState {
  const yard = home.backyard
  return yard?.jar?.friend === friend ? { ...home, backyard: updateBackyard(yard, { type: 'set-down-jar' }) } : home
}

function clockFor(home: HomeState, now: number) {
  return home.weatherClock ?? newWeatherClock(now, home.backyard?.night)
}

function roomSoundFailure(error: unknown) {
  console.warn('A household sound could not play:', error)
}

function useRoomLoop(audio: SalonAudio, loop: RoomLoop, playing: boolean) {
  useEffect(() => {
    if (!playing) return
    void audio.startRoomLoop(loop).catch(roomSoundFailure)
    return () => audio.stopRoomLoop(loop)
  }, [audio, loop, playing])
}

export default function App() {
  const graphics = useGraphics(browserStorage)
  const visible = usePageVisible()
  const pwa = usePwa()
  const [initial] = useState(() => loadGame(browserStorage))
  const [state, dispatch] = useReducer(salonReducer, { active: initial.data.active, looks: initial.data.looks, history: [] })
  const [photos, setPhotos] = useState(initial.data.photos)
  const [locations, setLocations] = useState(initial.data.locations)
  const [home, setHome] = useState<HomeState>(() => ({ ...initial.data.home, weatherClock: clockFor(initial.data.home, Date.now()) }))
  const [outsideNow, setOutsideNow] = useState(Date.now)
  const outside = outsideAt(clockFor(home, outsideNow), outsideNow)
  const nextOutsideChange = outside.nextChangeAt
  const firefliesOut = firefliesOutside(outside)
  const kitchen = useMemo(() => migrateKitchen(home.kitchen) ?? EMPTY_KITCHEN, [home.kitchen])
  const ovenEndsAt = kitchen.baking?.phase === 'baking' ? kitchen.baking.endsAt : null
  const fireplaceOn = home.fireplaceOn !== false
  const [blenderRunning, setBlenderRunning] = useState(false)
  const [sinkRunning, setSinkRunning] = useState(false)
  const [yardSwing, setYardSwing] = useState<{ rider: CharacterId | null; moving: boolean }>({ rider: null, moving: false })
  const [pondSwimmers, setPondSwimmers] = useState<PondSwimmers>({})
  const yard = useMemo(() => backyardState(home.backyard, home.backyardFlowers), [home.backyard, home.backyardFlowers])
  const [danceSeed, setDanceSeed] = useState(newDanceSeed)
  const [hugs, setHugs] = useState<Hugs>({})
  const [servings, setServings] = useState<Servings>({})
  const previousServings = useRef<Servings>({})
  const [sound, setSound] = useState(initial.data.sound)
  // Hands start empty: friends can be dragged until a hair tool or a clip is picked up.
  const [tool, setTool] = useState<HandTool | null>(null)
  const [shampooBeat, setShampooBeat] = useState(0)
  const [soapSource, setSoapSource] = useState<'soap-bar' | 'shampoo'>('soap-bar')
  const [shelfFlutter, setShelfFlutter] = useState<ShelfFlutter>(null)
  const [rinse, setRinse] = useState<{ recipient: CharacterId | null } | null>(null)
  const [color, setColor] = useState<string>('#b5a0d8')
  // Cans taken from the bathroom caddy stay for this visit only; they are not part of the saved game.
  const [cans, setCans] = useState<SprayCan[]>([])
  const [canInHand, setCanInHand] = useState<number | null>(null)
  const nextCan = useRef(1)
  // The makeup tool taken out of the beauty cabinet's case stays out for this visit. The polish bottle and blush brush always rest there,
  // loaded with the last polish and blush that were chosen.
  const [makeupJob, setMakeupJob] = useState<MakeupJob | null>(null)
  const [polish, setPolish] = useState<Polish | null>('Peony')
  const [blush, setBlush] = useState<Blush>('rosy')
  // The hair tie the updos use; null styles the hair without one.
  const [tie, setTie] = useState<HairTie | null>('scrunchie')
  const [clip, setClip] = useState<ClipKind | null>(null)
  const [modal, setModal] = useState<keyof typeof MODAL_TITLES | null>(null)
  const playArea = useRef<HTMLDivElement>(null)
  const placingClip = useRef(false)
  // The booth remembers its background, frame, stickers and words for the next picture.
  const [scene, setScene] = useState(freshScene)
  const [storageError, setStorageError] = useState(initial.error)
  const [audioError, setAudioError] = useState<string | null>(null)
  const [audio] = useState(() => new SalonAudio())
  const audibleRoom = sound && visible && modal === null
  useRoomLoop(audio, 'fire', audibleRoom && home.room === 'living-room' && fireplaceOn)
  useRoomLoop(audio, 'oven', audibleRoom && home.room === 'kitchen' && ovenEndsAt !== null)
  useRoomLoop(audio, 'blender', audibleRoom && home.room === 'kitchen' && blenderRunning)
  useRoomLoop(audio, 'kitchen-sink', audibleRoom && home.room === 'kitchen' && sinkRunning)
  useRoomLoop(audio, 'crickets', audibleRoom && home.room === 'backyard' && firefliesOut)
  const hugTimers = useRef(new Map<CharacterId, ReturnType<typeof setTimeout>>())
  const hugCount = useRef(0)
  const feedingTimers = useRef(new Map<CharacterId, ReturnType<typeof setTimeout>>())
  const residents = residentsInRoom(locations, home.room)
  // A toy stays on its shelf or pillow unless its holder is still in the same room.
  const holdings: Holdings = {}
  const heldBy: Partial<Record<PlushieId, CharacterId>> = {}
  for (const plush of ROOM_PLUSHIES[home.room]) {
    const holder = home.plushies?.[plush]
    if (holder && residents.includes(holder)) {
      holdings[holder] = plush
      heldBy[plush] = holder
    }
  }
  const dances: Dances = {}
  if (home.musicPlaying && home.room === 'living-room') {
    const assigned = danceAssignments(danceSeed)
    for (const id of residents) dances[id] = assigned[id]
  }
  const friend = CHARACTERS.find((item) => item.id === state.active)
  const look = friend ? state.looks[friend.id] : null
  // The camera works with nobody selected, so the booth always has a friend to start from.
  const boothHost: CharacterId = state.active ?? CHARACTERS[0].id
  const toolInHand = (home.room === 'bathroom' && tool !== null) || (home.room === 'bedroom' && clip !== null)
  const heldShelfTool = home.room !== 'bathroom' || !toolInHand ? null : tool === 'soap' ? soapSource
    : tool === 'wash' || tool === 'grow' || tool === 'curl' || tool === 'crimp' || tool === 'blower' || tool === 'brush' || tool === 'comb' || tool === 'snip' ? tool : null
  const heldCan = toolInHand && tool === 'color' && cans.some(can => can.id === canInHand) ? canInHand : null
  const save = useRef(initial.data)

  useEffect(() => {
    if (!visible) return
    const delay = Math.max(0, Math.min(60_000, nextOutsideChange - Date.now()))
    const timer = window.setTimeout(() => setOutsideNow(Date.now()), delay + 8)
    return () => window.clearTimeout(timer)
  }, [outsideNow, nextOutsideChange, visible])

  useEffect(() => {
    if (!heldShelfTool && heldCan === null) return
    const canvas = playArea.current?.querySelector<SVGSVGElement>('.studio-capy')
    canvas?.focus({ preventScroll: true })
    revealInRoom(canvas?.closest('.room-resident') ?? null)
  }, [heldShelfTool, heldCan])

  useEffect(() => {
    if (!rinse) return
    const timer = setTimeout(() => setRinse(null), 2800)
    return () => clearTimeout(timer)
  }, [rinse])

  useEffect(() => {
    if (modal || !placingClip.current) return
    placingClip.current = false
    const resident = playArea.current?.querySelector('.room-resident[data-selected="true"]')
    resident?.querySelector<SVGSVGElement>('.studio-capy')?.focus({ preventScroll: true })
    revealInRoom(resident ?? null)
  }, [modal])

  useEffect(() => () => {
    feedingTimers.current.forEach(timer => clearTimeout(timer))
    hugTimers.current.forEach(timer => clearTimeout(timer))
  }, [])

  useEffect(() => {
    save.current = { version: SAVE_VERSION, active: state.active, locations, home, looks: state.looks, photos, sound }
    const timer = setTimeout(() => {
      const error = saveGame(browserStorage, save.current)
      if (error) setStorageError(error)
    }, 250)
    return () => clearTimeout(timer)
  }, [state.active, locations, home, state.looks, photos, sound])

  useEffect(() => {
    const flush = () => {
      const error = saveGame(browserStorage, save.current)
      if (error) setStorageError(error)
    }
    const hidden = () => { if (document.visibilityState === 'hidden') flush() }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', hidden)
      void audio.dispose().catch((error: unknown) => console.warn('Could not close salon audio:', error))
    }
  }, [audio])

  function soundFailure(error: unknown) {
    console.warn('Salon sound is unavailable:', error)
    setSound(false)
    setAudioError('Sound could not start in this browser. The salon still works without it.')
  }

  function playSound(effect: Sound = 'chime') {
    if (sound) void audio.play(effect).catch(soundFailure)
  }

  function playRoomCue(cue: RoomCue) {
    if (audibleRoom) void audio.playRoomCue(cue).catch(roomSoundFailure)
  }

  useEffect(() => {
    const sounds: readonly RoomSound[] | null = home.room === 'living-room' ? ['fire', 'fire-light', 'fire-out']
      : home.room === 'kitchen' ? ['blender', 'chop', 'food', 'eat', 'sip', 'smoothie-shiver', 'pour', 'oven', 'oven-ready', 'kitchen-sink']
      : home.room === 'backyard' ? ['crickets'] : null
    if (!audibleRoom || !sounds) return
    void audio.prepareRoomSounds(sounds).catch(roomSoundFailure)
    const wake = () => { void audio.wake().catch(roomSoundFailure) }
    const events = ['pointerdown', 'pointerup', 'keydown'] as const
    for (const event of events) window.addEventListener(event, wake, true)
    return () => {
      for (const event of events) window.removeEventListener(event, wake, true)
      audio.stopRoomCues()
    }
  }, [audio, audibleRoom, home.room])

  useEffect(() => {
    const previous = previousServings.current
    previousServings.current = servings
    if (!audibleRoom || home.room !== 'kitchen') return
    const shivered = CHARACTERS.some(({ id }) => servings[id]?.phase === 'shiver' && servings[id] !== previous[id])
    if (shivered) void audio.playRoomCue('smoothie-shiver').catch(roomSoundFailure)
  }, [audio, audibleRoom, home.room, servings])

  useEffect(() => {
    if (ovenEndsAt === null) return
    const timer = window.setTimeout(() => {
      const now = Math.max(ovenEndsAt, Date.now())
      setHome(previous => homeReducer(previous, { type: 'prepare', action: { type: 'finish-baking', now } }, null))
      if (audibleRoom && home.room === 'kitchen' && now - ovenEndsAt < BAKE_TIME) void audio.playRoomCue('oven-ready').catch(roomSoundFailure)
    }, Math.max(0, ovenEndsAt - Date.now()))
    return () => window.clearTimeout(timer)
  }, [audio, audibleRoom, home.room, ovenEndsAt])

  function toggleSound() {
    setAudioError(null)
    if (!sound) void audio.play().catch(soundFailure)
    else audio.stopRoomCues()
    setSound(!sound)
  }

  function radioFailure(error: unknown) {
    console.warn('The radio could not play a song:', error)
    setAudioError('The radio songs could not play in this browser. Everyone can still dance.')
  }

  // The radio plays real songs while it is on, Sound is on and the game is on screen.
  useEffect(() => {
    if (!home.musicPlaying || !sound || !visible) return
    void audio.startRadio(RADIO_SONGS, radioFailure)
    // A saved radio can come back on before the first tap, and phones keep it quiet until one.
    const wake = () => { void audio.wake().catch(radioFailure) }
    const events = ['pointerdown', 'pointerup', 'keydown'] as const
    for (const event of events) window.addEventListener(event, wake, true)
    return () => {
      for (const event of events) window.removeEventListener(event, wake, true)
      audio.stopRadio()
    }
  }, [audio, home.musicPlaying, sound, visible])

  // The photo shoot starts with whoever is in the living room, the selected friend first; the booth lets the player change who is in it.
  function openBooth() {
    const inRoom = residentsInRoom(locations, 'living-room')
    const lead = state.active && inRoom.includes(state.active) ? state.active : inRoom[0] ?? boothHost
    const cast = [lead, ...inRoom.filter((id) => id !== lead)].slice(0, MAX_CAST).map((id) => ({ id }))
    setScene((previous) => ({ ...previous, cast }))
    setModal('booth')
  }

  function takePhoto() {
    const [lead, ...others] = castOf(scene, boothHost).map((member) => state.looks[member.id])
    setPhotos((previous) => addPhoto(previous, lead, `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, new Date().toISOString(), scene, others))
    setModal('gallery')
  }

  function changeRoom(room: typeof home.room) {
    if (room === home.room) return
    setSinkRunning(false)
    setYardSwing({ rider: null, moving: false })
    setPondSwimmers({})
    feedingTimers.current.forEach(timer => clearTimeout(timer))
    feedingTimers.current.clear()
    setServings({})
    setRinse(null)
    dispatch({ type: 'leaveRoom' })
    dispatch({ type: 'select', character: residentsInRoom(locations, room)[0] ?? null })
    setHome((previous) => homeReducer(previous, { type: 'room', room }, state.active))
    endAllHugs()
  }

  function endHug(character: CharacterId) {
    clearTimeout(hugTimers.current.get(character))
    hugTimers.current.delete(character)
    setHugs(previous => {
      const next = { ...previous }
      delete next[character]
      return next
    })
  }

  function endAllHugs() {
    hugTimers.current.forEach(timer => clearTimeout(timer))
    hugTimers.current.clear()
    setHugs({})
  }

  function letGoPlush(plush: PlushieId, to: CharacterId | null) {
    if (!ROOM_PLUSHIES[home.room].some(id => id === plush)) return
    if (to !== null && !residents.includes(to)) to = null
    if (to === null) {
      setHome(previous => homeReducer(previous, { type: 'release', plushie: plush }, null))
      return
    }
    const holder = to
    setHome(previous => homeReducer(previous, { type: 'hold', plushie: plush }, holder))
    playSound('pop')
    clearTimeout(hugTimers.current.get(holder))
    setHugs(previous => ({ ...previous, [holder]: ++hugCount.current }))
    hugTimers.current.set(holder, setTimeout(() => endHug(holder), 2400))
  }

  // The radio turns the music on or off for the whole living room; nobody needs to be selected.
  function toggleRadio() {
    if (home.room !== 'living-room') return
    if (!home.musicPlaying) {
      setDanceSeed(newDanceSeed())
      if (sound) void audio.wake().catch(radioFailure)
    }
    setHome(previous => homeReducer(previous, { type: 'music' }, state.active ?? null))
  }

  function toggleFireplace() {
    setHome(previous => homeReducer(previous, { type: 'fireplace' }, null))
    playRoomCue(fireplaceOn ? 'fire-out' : 'fire-light')
  }

  function endServing(recipient: CharacterId) {
    clearTimeout(feedingTimers.current.get(recipient))
    feedingTimers.current.delete(recipient)
    setServings(previous => {
      const next = { ...previous }
      delete next[recipient]
      return next
    })
  }

  function prepareFood(action: PrepAction) {
    setHome(previous => homeReducer(previous, { type: 'prepare', action }, null))
    switch (action.type) {
      case 'pour': case 'pour-batter': playRoomCue('pour'); break
      case 'chop': playRoomCue('chop'); break
      case 'plate-whole': case 'plate-slice': case 'finish-plate': case 'add-baking': case 'collect-baking': case 'load-board': case 'add':
        playRoomCue('food'); break
      case 'clear': case 'clear-board': case 'clear-baking': playSound('pop'); break
      case 'scrub-pan': playSound('soap'); break
      case 'rinse-pan': playSound('pop'); break
    }
  }

  function serve(id: number, recipient: CharacterId) {
    if (home.room !== 'kitchen' || !residents.includes(recipient)) return
    const snack = kitchen.ready.find(item => item.id === id)?.snack
    if (!snack) return
    setHome(previous => homeReducer(previous, { type: 'serve', id }, recipient))
    playRoomCue(snack.kind === 'drink' ? 'sip' : 'eat')
    clearTimeout(feedingTimers.current.get(recipient))
    setServings(previous => ({ ...previous, [recipient]: { phase: 'meal', snack, beat: (previous[recipient]?.beat ?? 0) + 1 } }))
    feedingTimers.current.set(recipient, setTimeout(() => {
      if (!isSmoothie(snack)) { endServing(recipient); return }
      setServings(previous => {
        const meal = previous[recipient]
        return meal?.phase === 'meal' ? { ...previous, [recipient]: { phase: 'shiver', beat: meal.beat } } : previous
      })
      feedingTimers.current.set(recipient, setTimeout(() => endServing(recipient), SMOOTHIE_SHIVER_TIME))
    }, MEAL_TIME))
  }

  function startShower(recipient: CharacterId | null) {
    if (home.room !== 'bathroom' || (recipient !== null && !residents.includes(recipient))) return
    if (recipient !== null) {
      dispatch({ type: 'select', character: recipient })
      dispatch({ type: 'air', edits: wholeHeadRinse(state.looks[recipient]), checkpoint: true })
      setTool(null)
    }
    setRinse({ recipient })
    playSound('wash')
  }

  function turnShowerHandle() {
    const room = playArea.current
    const stall = room?.querySelector('[data-shower-stall]')?.getBoundingClientRect()
    // The top center of the name tag is where the friend's feet meet the floor.
    const bathers = room && stall ? residents.filter(id => {
      const tag = room.querySelector(`[data-resident="${id}"] .resident-tag`)?.getBoundingClientRect()
      if (!tag) return false
      const x = (tag.left + tag.right) / 2
      return x >= stall.left && x <= stall.right && tag.top >= stall.top && tag.top <= stall.bottom
    }) : []
    startShower(bathers.find(id => id === state.active) ?? bathers[0] ?? null)
  }

  function workOnHair(recipient: CharacterId, edit: ShelfEdit, checkpoint: boolean) {
    if (home.room !== 'bathroom' || !residents.includes(recipient)) return
    dispatch({ type: 'select', character: recipient })
    switch (edit.tool) {
      case 'soap':
        dispatch({ type: 'style', tool: 'soap', strands: edit.strands, color, direction: 0, checkpoint })
        if (checkpoint) setShampooBeat(beat => beat + 1)
        break
      case 'curl':
        dispatch({ type: 'curl', edits: edit.edits, checkpoint })
        break
      case 'crimp':
        dispatch({ type: 'crimp', edits: edit.edits, checkpoint })
        break
      case 'grow': case 'snip':
        dispatch({ type: 'lengths', edits: edit.edits, checkpoint })
        break
      case 'brush': case 'comb':
        dispatch({ type: 'pose', locks: edit.locks, checkpoint })
        break
      case 'blower': case 'wash':
        dispatch({ type: 'air', edits: edit.edits, checkpoint })
        break
      case 'color':
        dispatch({ type: 'spray', edits: edit.edits, checkpoint })
        break
    }
    setTool(null)
    playSound(edit.tool)
  }

  function toggleShelfTool(id: ShelfToolId) {
    if (id === 'soap-bar' || id === 'shampoo') setSoapSource(id)
    setTool(heldShelfTool === id ? null : id === 'soap-bar' || id === 'shampoo' ? 'soap' : id)
  }

  // Choosing a color takes a new can out of the caddy. Only five stay out: a sixth sends the oldest away.
  function spawnCan(paint: string) {
    const added = addCan(cans, nextCan.current++, paint)
    setCans(added.cans)
    if (heldCan !== null && added.evicted.some(can => can.id === heldCan)) setTool(null)
    setModal(null)
    playSound('pop')
  }

  // Tapping a can (or pressing Enter on it) holds it for spraying with the capybara's own drag, tapping it again puts it down.
  function toggleCan(can: SprayCan) {
    if (heldCan === can.id) return setTool(null)
    setColor(can.paint)
    setCanInHand(can.id)
    setTool('color')
  }

  function pickMakeup(job: MakeupJob) {
    setMakeupJob(job)
    setModal(null)
    playSound('pop')
  }

  // The tool's own timer decides when makeup goes on (or comes off), so a friend's look only changes while it is held to their face.
  function applyMakeup(recipient: CharacterId, { slot, item }: MakeupChange) {
    if (home.room !== 'bathroom' || !residents.includes(recipient)) return
    dispatch({ type: 'select', character: recipient })
    dispatch({ type: 'wear', slot, item })
    playSound('pop')
  }

  // Without a hand to hold it there, Enter on the makeup tool does its job for the selected friend.
  function touchUpMakeup(recipient: CharacterId) {
    const change = makeupJob && directChange(makeupJob, state.looks[recipient])
    if (change) applyMakeup(recipient, change)
  }

  // A bottle brought to a friend, or Enter on it, opens the close-up where their nails are painted.
  function paintNails(recipient: CharacterId) {
    if (home.room !== 'bathroom' || !residents.includes(recipient)) return
    dispatch({ type: 'select', character: recipient })
    setModal('nails')
    playSound('pop')
  }

  // The blush brush works the same way: brought to a friend, or Enter on it, it opens the close-up where their cheeks are brushed.
  function brushBlush(recipient: CharacterId) {
    if (home.room !== 'bathroom' || !residents.includes(recipient)) return
    dispatch({ type: 'select', character: recipient })
    setModal('blush')
    playSound('pop')
  }

  // The mirror opens the updo picker for the selected friend; with nobody here it opens the roster instead.
  function openUpdos() {
    setModal(look ? 'updos' : 'roster')
    playSound('pop')
  }

  function putHairUp(style: Hairstyle) {
    if (!look) return
    dispatch({ type: 'hairstyle', ...styleHair(look, style, tie) })
    setModal(null)
    playSound()
  }

  function letDown() {
    if (!look) return
    dispatch({ type: 'hairstyle', ...letHairDown(look) })
    setModal(null)
    playSound('pop')
  }

  // Picking a tie also swaps the ties already in the hair, or takes them out for "no tie".
  function chooseTie(next: HairTie | null) {
    setTie(next)
    const retied = look && retieHair(look, next)
    if (!retied) return
    dispatch({ type: 'hairstyle', ...retied })
    playSound('pop')
  }

  function leavePond(character: CharacterId) {
    setPondSwimmers(previous => {
      if (!previous[character]) return previous
      const swimmers = { ...previous }
      delete swimmers[character]
      return swimmers
    })
  }

  function moveResident(character: CharacterId, position: Spot, surface: ResidentSurface) {
    if (surface === 'swing') {
      leavePond(character)
      setYardSwing({ rider: character, moving: true })
      playSound('boing')
      return
    }
    if (yardSwing.rider === character) setYardSwing({ rider: null, moving: false })
    if (surface && typeof surface === 'object') {
      setPondSwimmers(previous => ({ ...previous, [character]: surface.pond }))
      playSound('wash')
      return
    }
    leavePond(character)
    setHome(previous => homeReducer(previous, { type: 'move', position, bedSide: surface === 'shower' ? null : surface }, character))
    if (surface === 'shower') startShower(character)
    else if (rinse?.recipient === character) setRinse(null)
  }

  function chooseResident(character: CharacterId) {
    if (!residents.includes(character)) {
      const [from] = locations[character]
      if (character !== 'mochi' && from) {
        setHome(previous => {
          const home = from === 'bedroom' ? wakeResident(previous, character) : from === 'backyard' ? returnYardJar(previous, character) : previous
          return releasePlushies(home, character, from)
        })
      }
      setLocations(previous => ({ ...previous, [character]: character === 'mochi' ? [...previous.mochi, home.room] : [home.room] }))
    }
    if (state.active !== character) playSound()
    dispatch({ type: 'select', character })
    setModal(null)
  }

  function removeResident(character: CharacterId) {
    if (rinse?.recipient === character) setRinse(null)
    if (yardSwing.rider === character) setYardSwing({ rider: null, moving: false })
    leavePond(character)
    setHome(previous => {
      const next = home.room === 'bedroom' ? wakeResident(previous, character) : home.room === 'backyard' ? returnYardJar(previous, character) : previous
      return releasePlushies(next, character)
    })
    endHug(character)
    if (feedingTimers.current.has(character)) endServing(character)
    setLocations(previous => ({ ...previous, [character]: previous[character].filter(room => room !== home.room) }))
    if (state.active === character) {
      const next = residents.find(id => id !== character) ?? null
      dispatch({ type: 'select', character: next })
      if (!next) setHome(previous => ({ ...previous, activity: null }))
    }
    setModal(null)
  }

  function yardAction(action: BackyardAction) {
    const now = Date.now()
    setHome(previous => homeReducer(previous, { type: 'backyard', action,
      firefliesOut: action.type === 'catch-firefly' && firefliesOutside(outsideAt(clockFor(previous, now), now)) }, null))
  }

  function tapOutside(control: WeatherControl) {
    const now = Date.now()
    setOutsideNow(now)
    setHome(previous => ({ ...previous, weatherClock: changeOutside(clockFor(previous, now), control, now) }))
    playSound('chime')
  }

  const roomItems = home.room === 'kitchen' ? <KitchenItems active={state.active} kitchen={kitchen} sinkRunning={sinkRunning} onToggleSink={() => setSinkRunning(running => !running)}
    onPrepare={prepareFood} onServe={serve} onBlendRunning={setBlenderRunning} />
    : home.room === 'backyard' ? <BackyardItems yard={yard} outside={outside} active={state.active} rider={yardSwing.rider} swinging={yardSwing.moving}
      onSwing={() => { if (!yardSwing.moving) playSound('boing'); setYardSwing(swing => ({ ...swing, moving: !swing.moving })) }}
      onAction={yardAction} onOutside={tapOutside} onSound={playSound} />
    : home.room === 'bathroom' ? <><BathSupplies active={state.active} onWork={workOnHair} onFlutter={setShelfFlutter} looks={state.looks} graphics={graphics.quality} fps={graphics.fps}
      heldTool={heldShelfTool} onToggle={toggleShelfTool} onOpenSprays={() => setModal('spray')} onOpenUpdos={openUpdos}
      makeupJob={makeupJob} polish={polish} blush={blush} onOpenMakeup={() => setModal('makeup')}
      onMakeup={applyMakeup} onUseMakeup={touchUpMakeup} onPaintNails={paintNails} onBlush={brushBlush} />
      <ShowerHandle running={rinse !== null} onStart={turnShowerHandle} />{rinse && <ShowerWater />}</>
    : home.room === 'bedroom' ? <WardrobeDoors onOpen={furniture => setModal(look ? furniture : 'roster')} />
    : home.room === 'living-room' ? <LivingItems playing={home.musicPlaying} fireplaceOn={fireplaceOn} onFireplace={toggleFireplace} onRadio={toggleRadio} onCamera={openBooth} /> : null
  const furniture = <><RoomLamps room={home.room} off={home.lampsOff} onToggle={lamp => setHome(previous => homeReducer(previous, { type: 'lamp', lamp }, null))} />
    <RoomPlushies room={home.room} active={state.active} held={heldBy} onTake={letGoPlush} />{roomItems}</>
  // Above the friends, so a can stays within reach wherever it falls.
  const sprayCans = home.room === 'bathroom' && cans.length > 0 ? <SprayCans cans={cans} active={state.active} held={heldCan} looks={state.looks}
    graphics={graphics.quality} fps={graphics.fps} onWork={workOnHair} onFlutter={setShelfFlutter} onToggle={toggleCan}
    onDrop={(id, base) => setCans(previous => dropCan(previous, id, base))} onSettle={id => setCans(previous => settleCan(previous, id))} /> : null
  const serving = state.active ? servings[state.active] : undefined
  const activeRinse = state.active !== null && rinse?.recipient === state.active
  function renderResidents(picture?: ResidentPicture) {
    const mochiPosition = home.mochiPositions?.[home.room] ?? (home.room === 'backyard' ? BACKYARD_MOCHI_START : undefined)
    const positions = mochiPosition ? { ...home.positions, mochi: mochiPosition } : home.positions
    return <>{furniture}<RoomResidents active={state.active} residents={residents} looks={state.looks} positions={positions}
      movable={!toolInHand} onSelect={chooseResident} onMove={moveResident} picture={picture} servings={servings}
      backyard={home.room === 'backyard' ? yard : undefined} swingRider={yardSwing.rider} swingMoving={yardSwing.moving} onBackyardAction={yardAction}
      pondSwimmers={pondSwimmers}
      onLiftFromSwing={() => setYardSwing(swing => ({ ...swing, moving: false }))}
      sleepers={home.room === 'bedroom' ? home.sleepers : undefined} holdings={holdings} hugs={hugs} dances={dances} onLetGoPlush={(plush, _from, to) => letGoPlush(plush, to)} />
      {sprayCans}</>
  }

  return <div className="game" data-graphics={graphics.quality} data-low-power={graphics.fps === 30}>
    <header className="site-header">
      <a className="brand" href="./" aria-label="Capy &amp; Co. My Little Home">
        <span className="brand-mark"><svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M9 20C1 7 15 5 17 15m14 0C35 4 47 9 40 21" fill="#c6a77c" stroke="#56644c" strokeWidth="2" /><rect x="8" y="14" width="33" height="28" rx="12" fill="#dbbc93" stroke="#56644c" strokeWidth="2" /><path d="M16 29h17v8H16Z" fill="#ecd4ad" /><path d="M17 25h.1m15 0h.1m-12 7h.1m7 0h.1m-4 4h3" stroke="#56644c" strokeWidth="3" strokeLinecap="round" /><path d="M19 15c-5-8 4-11 5-4 1-9 10-7 6 2" fill="#99af8a" stroke="#56644c" strokeWidth="2" /></svg></span>
        <span>Capy <span className="brand-amp">&amp;</span> Co<span className="brand-period">.</span><small>My Little Home</small></span>
      </a>
      <nav aria-label="Studio navigation">
        <button className="nav-button sound-button" onClick={toggleSound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'} aria-pressed={sound}><Icon name={sound ? 'sound' : 'muted'} size={20} /><span>Sound {sound ? 'on' : 'off'}</span></button>
        <span className="nav-divider" />
        <button className="nav-button gallery-button" aria-label="My gallery" onClick={() => setModal('gallery')}><Icon name="gallery" size={20} /><span>My gallery</span>{photos.length > 0 && <span className="gallery-count">{photos.length}</span>}</button>
        <button className="nav-button settings-button" onClick={() => setModal('settings')} aria-label="Settings and install"><Icon name="settings" size={20} /><span>Settings</span></button>
        <button className="help-button" onClick={() => setModal('help')} aria-label="How to play" aria-haspopup="dialog"><Icon name="help" size={23} /></button>
      </nav>
    </header>
    <main className="main-shell">
      {(storageError || audioError) && <div className="error-banner" role="alert"><span>{storageError || audioError}</span><button className="round-button" aria-label="Dismiss message" onClick={() => { setStorageError(null); setAudioError(null) }}><Icon name="close" size={18} /></button></div>}
      <div className="house-navigation">
        <RoomNavigation room={home.room} onRoom={changeRoom} />
        <button className="room-button character-select" aria-haspopup="dialog" onClick={() => setModal('roster')}><Icon name="friends" size={28} />Character Select</button>
      </div>
      <div className="play-column" ref={playArea}>
        {!look ? <section className="studio-panel empty-room" aria-label={`Empty ${ROOM_LABELS[home.room].toLowerCase()}`}>
          <RoomView room={home.room} outside={outside} fireplaceOn={fireplaceOn}>{furniture}{sprayCans}</RoomView><p>No one is here yet.</p>
        </section> : <Studio key={home.room} look={look} tool={tool} color={color} clip={clip} dispatch={dispatch} onStyle={playSound} onPutDown={() => { if (home.room === 'bedroom') setClip(null); else setTool(null) }} canUndo={state.history.length > 0} graphics={graphics.quality} fps={graphics.fps} active={visible && modal === null} room={home.room} outside={outside} fireplaceOn={fireplaceOn} dance={dances[look.character]} holding={holdings[look.character]} hugBeat={hugs[look.character]} serving={serving} shampooBeat={shampooBeat} rinsing={activeRinse} shelfFlutter={shelfFlutter?.recipient === look.character ? shelfFlutter.offsets : undefined} renderResidents={renderResidents} />}
        {friend && look && <ActivityStatus home={home} resident={friend.id}
          rinseMessage={activeRinse ? `${friend.name} is rinsing under the shower!` : undefined} />}
      </div>
    </main>
    {modal && <Modal title={MODAL_TITLES[modal]} onClose={() => setModal(null)}><Suspense fallback={<p className="gallery-note" role="status">Opening your salon...</p>}>
      {modal === 'gallery' ? <Gallery photos={photos} onRemove={(id) => setPhotos((previous) => previous.filter((photo) => photo.id !== id))} onClose={() => setModal(null)} />
        : modal === 'roster' ? <CharacterRoster active={state.active} room={home.room} locations={locations} looks={state.looks} onChoose={chooseResident} onRemove={removeResident} />
        : (modal === 'wardrobe' || modal === 'dresser') && look && friend ? <Wardrobe furniture={modal} name={friend.name} look={look} clip={clip} onClip={kind => {
          setClip(kind)
          placingClip.current = kind !== null
          setModal(null)
        }} onWear={() => playSound('dress-up')} dispatch={dispatch} />
        : modal === 'spray' ? <SprayPicker onPick={spawnCan} />
        : modal === 'makeup' ? <MakeupPicker job={makeupJob} onPick={pickMakeup} />
        : modal === 'updos' && look ? <UpdoPanel tie={tie} onTie={chooseTie} onStyle={putHairUp} onLetDown={letDown} />
        : modal === 'nails' && look ? <NailModal look={look} color={polish} canUndo={state.history.length > 0} dispatch={dispatch} onColor={setPolish} onPaint={() => playSound('pop')} />
        : modal === 'blush' && look ? <BlushModal look={look} canUndo={state.history.length > 0} dispatch={dispatch} onBlush={item => {
          if (item !== 'none') setBlush(item)
          playSound('pop')
        }} />
        : modal === 'booth' ? <PhotoBooth looks={state.looks} active={boothHost} scene={scene} onScene={setScene} onSound={playSound} onSnap={takePhoto} />
        : modal === 'settings' ? <Settings graphics={graphics} pwa={pwa} />
        : <PlayGuide onClose={() => setModal(null)} />}
    </Suspense></Modal>}
  </div>
}
