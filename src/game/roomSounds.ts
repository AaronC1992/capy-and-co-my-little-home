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
import rain from '../assets/sfx/outside/rain.mp3'
import storm from '../assets/sfx/outside/storm.mp3'

export type OutdoorLoop = 'weather-rain' | 'weather-storm'

// Bundled foley and ambience, level-matched for the game.
export const ROOM_LOOPS = {
  'weather-rain': { url: rain, gain: .49 },
  'weather-storm': { url: storm, gain: .49 },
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
