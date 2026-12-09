import { afterEach, describe, expect, it, vi } from 'vitest'
import { pickSong, SalonAudio, SOUND_GAPS } from './audio'
import type { RadioSong, Sound } from './audio'

class FakeParam {
  value = 0
  readonly levels: number[] = []
  setValueAtTime(value: number) { this.value = value; return this }
  linearRampToValueAtTime(value: number) { this.levels.push(value); return this }
  cancelScheduledValues() { return this }
}

class FakeNode {
  connect<T>(node: T) { return node }
  disconnect() {}
}

// Writes down every sound source it starts, with what it sounds like, so a test can hear what was played.
class FakeAudioContext {
  static last: FakeAudioContext
  currentTime = 0
  state: AudioContextState = 'running'
  destination = new FakeNode()
  started: string[] = []
  gains: { gain: FakeParam }[] = []
  filters: { type: string; frequency: FakeParam }[] = []
  sources: { onended: (() => void) | null; stoppedAt: number | null; playbackRate: FakeParam }[] = []
  constructor() { FakeAudioContext.last = this }
  createGain() {
    const node = Object.assign(new FakeNode(), { gain: new FakeParam() })
    this.gains.push(node)
    return node
  }
  createBiquadFilter() {
    const node = Object.assign(new FakeNode(), { type: '', frequency: new FakeParam() })
    this.filters.push(node)
    return node
  }
  createBufferSource() {
    const context = this
    const source = Object.assign(new FakeNode(), {
      buffer: null as { song?: string } | null,
      loop: false,
      playbackRate: new FakeParam(),
      onended: null as (() => void) | null,
      stoppedAt: null as number | null,
      start(at: number) {
        context.started.push(`${this.loop ? 'loop' : 'song'} ${this.buffer?.song} at ${at.toFixed(3)}`)
      },
      stop(at: number) { this.stoppedAt = at },
    })
    this.sources.push(source)
    return source
  }
  // A decoded song remembers which file it came from.
  async decodeAudioData(data: ArrayBuffer) { return { song: new TextDecoder().decode(data) } }
  async resume() { this.state = 'running' }
  async close() { this.state = 'closed' }
}

const SOUNDS = Object.keys(SOUND_GAPS) as Sound[]
const SONGS: RadioSong[] = [{ url: 'ukulele.mp3', gain: 0.5 }, { url: 'swing.mp3', gain: 0.25 }, { url: 'disco.mp3', gain: 0.4 }]
const songOf = (started: string) => SONGS.find(song => started.startsWith(`song ${song.url} `))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('salon sounds', () => {
  it('plays the imported salon recording for tool and character actions', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    const load = vi.fn(async (url: string) => new Response(url))
    vi.stubGlobal('fetch', load)
    const audio = new SalonAudio()
    for (const sound of ['brush', 'poke-left', 'shake', 'dress-up'] as const) await audio.play(sound)
    expect(load.mock.calls.map(([url]) => url)).toEqual(expect.arrayContaining([
      expect.stringMatching(/brush.*\.mp3/), expect.stringMatching(/poke-left.*\.mp3/),
      expect.stringMatching(/shake.*\.mp3/), expect.stringMatching(/dress-up.*\.mp3/),
    ]))
    expect(FakeAudioContext.last.started).toHaveLength(4)
    expect(FakeAudioContext.last.started.every(entry => entry.startsWith('song '))).toBe(true)
  })

  it('loads a separate recorded effect for every tool and action', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url)))
    const audio = new SalonAudio()
    const heard = new Map<Sound, string>()
    for (const sound of SOUNDS) {
      await audio.play(sound)
      const context = FakeAudioContext.last
      heard.set(sound, context.started.splice(0).join(' + '))
    }
    for (const sound of SOUNDS) expect(heard.get(sound), sound).not.toBe('')
    expect(new Set(heard.values()).size).toBe(SOUNDS.length)
    expect(heard.get('ribbit')).toMatch(/ribbit.*\.mp3/)
    expect(heard.get('quack')).toMatch(/quack.*\.mp3/)
  })

  it('plays melodies from one recorded note at different pitches without fetching it twice', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    const load = vi.fn(async (url: string) => new Response(url))
    vi.stubGlobal('fetch', load)
    const audio = new SalonAudio()
    await audio.playNotes([392, 784])
    const context = FakeAudioContext.last
    expect(context.started).toEqual([expect.stringMatching(/note.*\.mp3\S* at 0\.000/), expect.stringMatching(/note.*\.mp3\S* at 0\.130/)])
    expect(context.sources[1].playbackRate.value).toBeCloseTo(context.sources[0].playbackRate.value * 2)
    await audio.playNotes([659], true)
    expect(context.gains.at(-1)?.gain.value).toBeLessThan(context.gains[0].gain.value)
    expect(load).toHaveBeenCalledOnce()
  })

  it('lets the menu click play after room sounds stop and cancels action sounds when muted', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    let finish = (_response: Response) => {}
    const load = vi.fn(() => new Promise<Response>(resolve => { finish = resolve }))
    vi.stubGlobal('fetch', load)
    const audio = new SalonAudio()

    const opening = audio.play('pop')
    await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(1))
    audio.stopRoomCues()
    finish(new Response('pop'))
    await opening
    const context = FakeAudioContext.last
    expect(context.started).toEqual(['song pop at 0.000'])

    const frog = audio.play('ribbit')
    await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(2))
    audio.stopActionSounds()
    finish(new Response('ribbit'))
    await frog
    expect(context.started).toEqual(['song pop at 0.000'])
  })

  it('spaces out each sound so a held tool does not buzz, without holding up a different sound', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url)))
    const audio = new SalonAudio()
    await audio.play('blower')
    const context = FakeAudioContext.last
    const whoosh = context.started.length
    expect(whoosh).toBeGreaterThan(0)
    context.currentTime = SOUND_GAPS.blower / 2
    await audio.play('blower')
    expect(context.started).toHaveLength(whoosh)
    await audio.play('pop')
    expect(context.started.length).toBeGreaterThan(whoosh)
    const played = context.started.length
    context.currentTime = SOUND_GAPS.blower
    await audio.play('blower')
    expect(context.started).toHaveLength(played + whoosh)
  })
})

describe('living-room radio', () => {
  it('picks any song to start, then never the one that just played', () => {
    expect(pickSong(5, null, () => 0)).toBe(0)
    expect(pickSong(5, null, () => 0.999)).toBe(4)
    const next = new Set(Array.from({ length: 40 }, (_, step) => pickSong(5, 2, () => step / 40)))
    expect([...next].sort()).toEqual([0, 1, 3, 4])
    expect(pickSong(1, 0, () => 0.7)).toBe(0)
  })

  it('plays a song at its own level, moves on to a different song when it ends, and fades out when turned off', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url)))
    const onError = vi.fn()
    const audio = new SalonAudio()
    await audio.startRadio(SONGS, onError)
    const context = FakeAudioContext.last
    expect(context.started).toEqual([expect.stringMatching(/ at 0\.000$/)])
    const first = songOf(context.started[0])
    expect(first).toBeDefined()
    expect(context.gains.at(-1)?.gain.levels).toEqual([first?.gain])

    context.currentTime = 30
    context.sources[0].onended?.()
    await vi.waitFor(() => expect(context.started).toHaveLength(2))
    const second = songOf(context.started[1])
    expect(second).toBeDefined()
    expect(second).not.toBe(first)
    expect(context.started[1]).toMatch(/ at 30\.800$/)
    expect(context.gains.at(-1)?.gain.levels).toEqual([second?.gain])

    context.currentTime = 40
    audio.stopRadio()
    expect(context.gains.at(-1)?.gain.levels.at(-1)).toBe(0)
    expect(context.sources[1].stoppedAt).toBeCloseTo(40.32)
    context.sources[1].onended?.()
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(context.started).toHaveLength(2)
    expect(onError).not.toHaveBeenCalled()
  })

  it('stays quiet when turned off before a song finishes loading, and reports a song that cannot load', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    let finish = (_response: Response) => {}
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(resolve => { finish = resolve })))
    const onError = vi.fn()
    const audio = new SalonAudio()
    const loading = audio.startRadio(SONGS, onError)
    audio.stopRadio()
    finish(new Response('ukulele.mp3'))
    await loading
    expect(FakeAudioContext.last.started).toEqual([])

    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })))
    await audio.startRadio(SONGS, onError)
    expect(FakeAudioContext.last.started).toEqual([])
    expect(onError).toHaveBeenCalledOnce()
    expect(String(onError.mock.calls[0][0])).toContain('404')
  })

  it('does not count an interrupted load as a played song when choosing the next one', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.spyOn(Math, 'random').mockReturnValue(0)
    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url)))
    const onError = vi.fn()
    const audio = new SalonAudio()
    await audio.startRadio(SONGS, onError)
    const context = FakeAudioContext.last
    expect(songOf(context.started[0])).toBe(SONGS[0])

    let finish = (_response: Response) => {}
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(resolve => { finish = resolve })))
    const interrupted = audio.startRadio(SONGS, onError)
    audio.stopRadio()
    finish(new Response(SONGS[1].url))
    await interrupted

    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url)))
    await audio.startRadio(SONGS, onError)
    expect(context.started).toHaveLength(2)
    expect(songOf(context.started[1])).toBe(SONGS[1])
    expect(onError).not.toHaveBeenCalled()
  })

  it('waits for a gesture when autoplay is blocked, but surfaces unexpected audio failures', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    const audio = new SalonAudio()
    await audio.wake()
    const context = FakeAudioContext.last
    context.state = 'suspended'
    const resume = vi.spyOn(context, 'resume')
    const waiting = vi.spyOn(console, 'info').mockImplementation(() => {})
    const blocked = new DOMException('A gesture is required.', 'NotAllowedError')
    resume.mockRejectedValueOnce(blocked)
    await expect(audio.wake()).resolves.toBeUndefined()
    expect(waiting).toHaveBeenCalledWith('Game audio is waiting for a tap:', blocked)

    const failed = new Error('Audio device is unavailable.')
    resume.mockRejectedValueOnce(failed)
    await expect(audio.wake()).rejects.toBe(failed)
    await audio.wake()
    expect(context.state).toBe('running')

    const onError = vi.fn()
    await audio.startRadio([], onError)
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'The radio has no songs to play.' }))
  })

  it('cancels a loading blender loop when the blender is released and reuses the decoded audio', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    let finish = (_response: Response) => {}
    const fetchSound = vi.fn(() => new Promise<Response>(resolve => { finish = resolve }))
    vi.stubGlobal('fetch', fetchSound)
    const audio = new SalonAudio()
    const first = audio.startRoomLoop('blender')
    audio.stopRoomLoop('blender')
    finish(new Response('blender sample'))
    await first
    const context = FakeAudioContext.last
    expect(context.started).toEqual([])

    await audio.startRoomLoop('blender')
    expect(fetchSound).toHaveBeenCalledOnce()
    expect(context.started).toEqual(['loop blender sample at 0.000'])
    audio.stopRoomLoop('blender')
    expect(context.sources[0].stoppedAt).toBeCloseTo(.14)
  })

  it('changes the outdoor mix through a window without restarting a loop and fades it out when replaced', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url)))
    const audio = new SalonAudio()
    const loading = audio.startRoomLoop('weather-rain', { volume: 0, cutoff: 1150 })
    audio.setRoomLoopMix('weather-rain', { volume: .18, cutoff: 1150 })
    await loading

    const context = FakeAudioContext.last
    expect(context.started[0]).toMatch(/loop .*outside\/rain.*\.mp3/)
    expect(context.filters[0].type).toBe('lowpass')
    expect(context.filters[0].frequency.value).toBe(1150)
    expect(context.gains[0].gain.levels.at(-1)).toBeCloseTo(.49 * .18)

    context.currentTime = 3
    audio.setRoomLoopMix('weather-rain', { volume: 1, cutoff: 18000 })
    expect(context.started).toHaveLength(1)
    expect(context.gains[0].gain.levels.at(-1)).toBeCloseTo(.49)
    expect(context.filters[0].frequency.levels.at(-1)).toBe(18000)

    audio.stopRoomLoop('weather-rain')
    await audio.startRoomLoop('weather-storm', { volume: 1, cutoff: 18000 })
    expect(context.started[1]).toMatch(/loop .*outside\/storm.*\.mp3/)
    expect(context.gains[0].gain.levels.at(-1)).toBe(0)
    expect(context.sources[0].stoppedAt).toBeCloseTo(3.74)
  })
})
