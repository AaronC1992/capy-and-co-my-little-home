import type { Tool } from './model'
import woodNote from '../assets/salon/note.mp3?url&no-inline'
import { ROOM_CUES, ROOM_LOOPS } from './roomSounds'
import type { RoomCue, RoomLoop, RoomSound } from './roomSounds'

// Every tool has its own little sound; the rest are for dressing up, taking pictures, the capybara being poked
// or tickled, and everything else.
export type Sound = Tool | 'pop' | 'shutter' | 'chime' | 'poke-left' | 'poke-right' | 'sneeze' | 'boing' | 'giggle' | 'shake' | 'dress-up' | 'quack' | 'ribbit' | 'cuckoo' | 'owl' | 'watering-can'
const SALON_SAMPLES = import.meta.glob<string>('../assets/salon/*.mp3', { eager: true, query: '?url&no-inline', import: 'default' })
// The measured fundamental of the recorded wooden note, used to keep the existing melodies in tune.
const WOOD_NOTE_HZ = 526.4

// A song for the living-room radio: where its file is, and the gain that brings it to the radio's level.
export interface RadioSong {
  readonly url: string
  readonly gain: number
}

const SONG_FADE = 0.3
const SONG_GAP = 0.8
const AMBIENCE_FADE = .72
const ROOM_ASSETS = { ...ROOM_CUES, ...ROOM_LOOPS }
type PlayingAudio = { source: AudioBufferSourceNode; gain: GainNode }
type RoomLoopMix = { volume: number; cutoff: number }
type RoomLoopRequest = { mix?: RoomLoopMix; playing?: PlayingAudio & { filter?: BiquadFilterNode } }

function fadeAudioParam(param: AudioParam, target: number, now: number, length: number) {
  const from = param.value
  param.cancelScheduledValues(now)
  param.setValueAtTime(from, now)
  param.linearRampToValueAtTime(target, now + length)
}

// Picks any song to start, then never the one that just played, so the radio always changes tune.
export function pickSong(count: number, previous: number | null, random: () => number = Math.random): number {
  if (count < 2 || previous === null || previous < 0 || previous >= count) return Math.min(count - 1, Math.floor(random() * count))
  const index = Math.min(count - 2, Math.floor(random() * (count - 1)))
  return index >= previous ? index + 1 : index
}

// The shortest gap between two of the same sound, in seconds, so a held or dragged tool hums along instead of buzzing.
export const SOUND_GAPS: Record<Sound, number> = {
  brush: 0.22,
  comb: 0.23,
  snip: 0.14,
  grow: 0.29,
  curl: 0.37,
  crimp: 0.36,
  soap: 0.26,
  wash: 0.3,
  blower: 0.36,
  color: 0.24,
  pop: 0.06,
  shutter: 0.3,
  chime: 0.09,
  'poke-left': 0.48,
  'poke-right': 0.48,
  sneeze: 1.15,
  boing: 0.38,
  giggle: 0.9,
  shake: 0.67,
  'dress-up': 0.1,
  quack: 0.42,
  ribbit: 0.48,
  cuckoo: 0.75,
  owl: 1.1,
  'watering-can': .56,
}

export class SalonAudio {
  private context: AudioContext | null = null
  private heard = new Map<Sound, number>()
  // Counts radio stops, so a song that finishes loading after the radio was turned off stays quiet.
  private radioTurn = 0
  private song: PlayingAudio | null = null
  private lastSong: number | null = null
  private roomBuffers = new Map<string, Promise<AudioBuffer>>()
  private roomLoops = new Map<RoomLoop, RoomLoopRequest>()
  private roomShots = new Set<AudioBufferSourceNode>()
  private roomTurn = 0
  private actionShots = new Set<AudioBufferSourceNode>()
  private actionTurn = 0

  async play(sound: Sound = 'chime'): Promise<void> {
    const turn = this.actionTurn
    await this.wake()
    const context = this.context
    if (context?.state !== 'running' || turn !== this.actionTurn) return
    const now = context.currentTime
    const last = this.heard.get(sound)
    if (last !== undefined && now - last < SOUND_GAPS[sound]) return
    const url = SALON_SAMPLES[`../assets/salon/${sound}.mp3`]
    if (!url) throw new Error(`A game sound is missing (${sound}).`)
    this.heard.set(sound, now)
    try {
      const buffer = await this.loadRoomSound(context, url)
      if (this.context !== context || this.actionTurn !== turn || this.heard.get(sound) !== now) return
      this.heard.set(sound, context.currentTime)
      this.playSample(context, buffer, .8, this.actionShots)
    } catch (error) {
      if (this.context !== context || this.actionTurn !== turn || this.heard.get(sound) !== now) return
      this.heard.delete(sound)
      throw error
    }
  }

  // Re-pitch the recording so every note shares the same instrument and keeps its original place in the tune.
  async playNotes(pitches: readonly number[], soft = false) {
    const turn = this.actionTurn
    await this.wake()
    const context = this.context
    if (context?.state !== 'running' || turn !== this.actionTurn) return
    const buffer = await this.loadRoomSound(context, woodNote)
    if (this.context !== context || turn !== this.actionTurn) return
    const now = context.currentTime
    pitches.forEach((pitch, index) => this.playSample(context, buffer, soft ? .38 : .6, this.actionShots, now + index * .13, pitch / WOOD_NOTE_HZ))
  }

  async wake(): Promise<void> {
    if (typeof AudioContext === 'undefined') throw new Error('This browser does not support Web Audio.')
    this.context ??= new AudioContext()
    const context = this.context
    if (context.state !== 'suspended') return
    try {
      await context.resume()
    } catch (error) {
      if (this.context !== context) return
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        console.info('Game audio is waiting for a tap:', error)
      } else throw error
    }
  }

  private loadRoomSound(context: AudioContext, url: string): Promise<AudioBuffer> {
    const cached = this.roomBuffers.get(url)
    if (cached) return cached
    const loading = (async () => {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`A room sound could not load (${response.status}).`)
      return context.decodeAudioData(await response.arrayBuffer())
    })()
    this.roomBuffers.set(url, loading)
    void loading.catch(() => { if (this.roomBuffers.get(url) === loading) this.roomBuffers.delete(url) })
    return loading
  }

  async prepareRoomSounds(sounds: readonly RoomSound[]) {
    if (typeof AudioContext === 'undefined') return
    const context = this.context ??= new AudioContext()
    await Promise.all(sounds.map(sound => this.loadRoomSound(context, ROOM_ASSETS[sound].url)))
  }

  async playRoomCue(cue: RoomCue) {
    const turn = this.roomTurn
    await this.wake()
    const context = this.context
    if (!context || turn !== this.roomTurn) return
    const { url, gain: level } = ROOM_CUES[cue]
    const buffer = await this.loadRoomSound(context, url)
    if (this.context !== context || turn !== this.roomTurn) return
    this.playSample(context, buffer, level)
  }

  private playSample(context: AudioContext, buffer: AudioBuffer, level: number, shots = this.roomShots, at = context.currentTime, rate = 1) {
    const source = context.createBufferSource()
    const gain = context.createGain()
    gain.gain.value = level
    source.buffer = buffer
    source.playbackRate.value = rate
    source.connect(gain).connect(context.destination)
    shots.add(source)
    source.onended = () => { shots.delete(source); source.disconnect(); gain.disconnect() }
    source.start(at)
  }

  async startRoomLoop(loop: RoomLoop, mix?: RoomLoopMix) {
    if (this.roomLoops.has(loop) || typeof AudioContext === 'undefined') return
    const request: RoomLoopRequest = { mix }
    this.roomLoops.set(loop, request)
    const context = this.context ??= new AudioContext()
    const { url, gain: level } = ROOM_LOOPS[loop]
    try {
      const buffer = await this.loadRoomSound(context, url)
      if (this.context !== context || this.roomLoops.get(loop) !== request) return
      const source = context.createBufferSource()
      const gain = context.createGain()
      const now = context.currentTime
      const currentMix = request.mix
      const filter = currentMix ? context.createBiquadFilter() : undefined
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(level * (currentMix?.volume ?? 1), now + (currentMix ? AMBIENCE_FADE : .14))
      source.buffer = buffer
      source.loop = true
      if (filter && currentMix) {
        filter.type = 'lowpass'
        filter.frequency.value = currentMix.cutoff
        source.connect(filter).connect(gain)
      } else source.connect(gain)
      gain.connect(context.destination)
      source.onended = () => { source.disconnect(); filter?.disconnect(); gain.disconnect() }
      request.playing = { source, gain, filter }
      source.start(now)
    } catch (error) {
      if (this.roomLoops.get(loop) !== request) return
      this.roomLoops.delete(loop)
      throw error
    }
  }

  setRoomLoopMix(loop: RoomLoop, mix: RoomLoopMix) {
    const request = this.roomLoops.get(loop)
    if (!request) return
    request.mix = mix
    if (!request.playing || !this.context) return
    const { gain, filter } = request.playing
    const now = this.context.currentTime
    fadeAudioParam(gain.gain, ROOM_LOOPS[loop].gain * mix.volume, now, AMBIENCE_FADE)
    if (filter) fadeAudioParam(filter.frequency, mix.cutoff, now, AMBIENCE_FADE)
  }

  stopRoomLoop(loop: RoomLoop) {
    const request = this.roomLoops.get(loop)
    this.roomLoops.delete(loop)
    if (!request?.playing || !this.context) return
    const { source, gain } = request.playing
    const now = this.context.currentTime
    const fade = request.mix ? AMBIENCE_FADE : .12
    fadeAudioParam(gain.gain, 0, now, fade)
    source.stop(now + fade + .02)
  }

  stopRoomCues() {
    this.roomTurn += 1
    for (const source of this.roomShots) source.stop()
    this.roomShots.clear()
  }

  // Opening a menu stops the room ambience. The click that opened it can still finish playing.
  stopActionSounds() {
    this.actionTurn += 1
    this.heard.clear()
    for (const source of this.actionShots) source.stop()
    this.actionShots.clear()
  }

  // Plays random songs back to back until stopRadio. Resolves once the first song is queued or has failed.
  startRadio(songs: readonly RadioSong[], onError: (error: unknown) => void): Promise<void> {
    this.stopRadio()
    return this.nextSong(this.radioTurn, songs, onError, 0)
  }

  stopRadio(): void {
    this.radioTurn += 1
    const song = this.song
    const context = this.context
    this.song = null
    if (!song || !context) return
    const now = context.currentTime
    const level = song.gain.gain
    level.cancelScheduledValues(now)
    level.setValueAtTime(level.value, now)
    level.linearRampToValueAtTime(0, now + SONG_FADE)
    song.source.stop(now + SONG_FADE + 0.02)
  }

  async dispose(): Promise<void> {
    const context = this.context
    this.context = null
    this.heard.clear()
    this.roomBuffers.clear()
    this.roomLoops.clear()
    this.roomShots.clear()
    this.roomTurn += 1
    this.actionShots.clear()
    this.actionTurn += 1
    this.radioTurn += 1
    this.song = null
    if (context && context.state !== 'closed') await context.close()
  }

  private async nextSong(turn: number, songs: readonly RadioSong[], onError: (error: unknown) => void, delay: number): Promise<void> {
    try {
      if (!songs.length) throw new Error('The radio has no songs to play.')
      if (typeof AudioContext === 'undefined') throw new Error('This browser does not support Web Audio.')
      const context = this.context ??= new AudioContext()
      // Before the first tap the song is queued silently; wake() lets it play.
      if (context.state === 'suspended') void this.wake().catch(error => {
        if (turn === this.radioTurn) onError(error)
      })
      const index = pickSong(songs.length, this.lastSong)
      const response = await fetch(songs[index].url)
      if (!response.ok) throw new Error(`A radio song could not load (${response.status}).`)
      const buffer = await context.decodeAudioData(await response.arrayBuffer())
      if (turn !== this.radioTurn || this.context !== context) return
      const source = context.createBufferSource()
      source.buffer = buffer
      const gain = context.createGain()
      const start = context.currentTime + delay
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(songs[index].gain, start + 0.05)
      source.connect(gain).connect(context.destination)
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
        if (this.song?.source !== source) return
        this.song = null
        void this.nextSong(turn, songs, onError, SONG_GAP)
      }
      this.song = { source, gain }
      source.start(start)
      this.lastSong = index
    } catch (error) {
      if (turn === this.radioTurn) onError(error)
    }
  }
}
