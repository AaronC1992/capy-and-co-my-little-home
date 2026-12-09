import blender from '../assets/sfx/blender.mp3'
import chop from '../assets/sfx/chop.mp3'
import crickets from '../assets/sfx/crickets.mp3'
import eat from '../assets/sfx/eat.mp3'
import fireLight from '../assets/sfx/fire-light.mp3'
import fireOut from '../assets/sfx/fire-out.mp3'
import fire from '../assets/sfx/fire.mp3'
import food from '../assets/sfx/food.mp3'
import kitchenSink from '../assets/sfx/kitchen-sink.mp3'
import ovenReady from '../assets/sfx/oven-ready.mp3'
import oven from '../assets/sfx/oven.mp3'
import pour from '../assets/sfx/pour.mp3'
import rooster from '../assets/sfx/rooster.mp3'
import sip from '../assets/sfx/sip.mp3'
import smoothieShiver from '../assets/sfx/smoothie-shiver.mp3'
import spring from '../assets/sfx/outside/spring.mp3'
import summer from '../assets/sfx/outside/summer.mp3'
import fall from '../assets/sfx/outside/fall.mp3'
import winter from '../assets/sfx/outside/winter.mp3'
import clear from '../assets/sfx/outside/clear.mp3'
import cloudy from '../assets/sfx/outside/cloudy.mp3'
import rain from '../assets/sfx/outside/rain.mp3'
import storm from '../assets/sfx/outside/storm.mp3'
import snow from '../assets/sfx/outside/snow.mp3'
import type { Season, Weather } from './weather'

export type OutdoorLoop = `season-${Season}` | `weather-${Weather}`

// Bundled foley and ambience, level-matched for the game.
const OUTDOOR_LOOPS = {
  'season-spring': { url: spring, gain: .43 },
  'season-summer': { url: summer, gain: .38 },
  'season-fall': { url: fall, gain: .42 },
  'season-winter': { url: winter, gain: .42 },
  'weather-clear': { url: clear, gain: .29 },
  'weather-cloudy': { url: cloudy, gain: .36 },
  'weather-rain': { url: rain, gain: .49 },
  'weather-storm': { url: storm, gain: .49 },
  'weather-snow': { url: snow, gain: .37 },
} satisfies Record<OutdoorLoop, { url: string; gain: number }>

export const ROOM_LOOPS = {
  ...OUTDOOR_LOOPS,
  blender: { url: blender, gain: .52 },
  oven: { url: oven, gain: .45 },
  fire: { url: fire, gain: .45 },
  'kitchen-sink': { url: kitchenSink, gain: .52 },
  'bath-faucet': { url: kitchenSink, gain: .32 },
  crickets: { url: crickets, gain: .38 },
}

export const ROOM_CUES = {
  chop: { url: chop, gain: .65 },
  eat: { url: eat, gain: .65 },
  'fire-light': { url: fireLight, gain: .68 },
  'fire-out': { url: fireOut, gain: .65 },
  food: { url: food, gain: .65 },
  'oven-ready': { url: ovenReady, gain: .72 },
  pour: { url: pour, gain: .68 },
  rooster: { url: rooster, gain: .57 },
  sip: { url: sip, gain: .68 },
  'smoothie-shiver': { url: smoothieShiver, gain: .7 },
}

export type RoomCue = keyof typeof ROOM_CUES
export type RoomLoop = keyof typeof ROOM_LOOPS
export type RoomSound = RoomCue | RoomLoop
