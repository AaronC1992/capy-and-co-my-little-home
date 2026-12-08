import { describe, expect, it } from 'vitest'
import { changeOutside, firefliesOutside, isWeatherClock, newWeatherClock, outsideAt } from './weather'

describe('the shared outside clock', () => {
  const start = 1_790_000_000_000

  it('moves through morning, day, rain, dusk, night and then the next morning without a room event', () => {
    const clock = newWeatherClock(start)
    const snapshots = [0, 16_000, 60_000, 73_000, 86_000, 120_000].map(offset => outsideAt(clock, start + offset))
    expect(snapshots.map(({ phase, weather }) => [phase, weather])).toEqual([
      ['morning', 'clear'], ['day', 'clear'], ['day', 'rain'], ['dusk', 'rain'], ['night', 'rain'], ['morning', 'cloudy'],
    ])
    expect(snapshots.map(({ nextChangeAt }) => nextChangeAt - start)).toEqual([16_000, 60_000, 73_000, 86_000, 120_000, 136_000])
  })

  it('recurs through all four seasons and gives winter a snowy forecast', () => {
    const snapshots = Array.from({ length: 5 }, (_, index) => outsideAt(newWeatherClock(start), start + index * 360_000))
    expect(snapshots.map(({ season, weather }) => [season, weather])).toEqual([
      ['spring', 'clear'], ['summer', 'clear'], ['fall', 'cloudy'], ['winter', 'snow'], ['spring', 'clear'],
    ])
  })

  it('cycles clouds, rain, a storm and snow on cloud taps, then resumes the forecast next slot', () => {
    let clock = newWeatherClock(start)
    for (const weather of ['cloudy', 'rain', 'storm', 'snow', 'clear']) {
      clock = changeOutside(clock, 'weather', start + 1_000)
      expect(outsideAt(clock, start + 1_000)).toMatchObject({ season: 'spring', weather, phase: 'morning' })
    }
    expect(outsideAt(clock, start + 60_000).weather).toBe('rain')
    expect(outsideAt(clock, start + 1_440_000).weather).toBe('clear')
  })

  it('keeps the current weather when skipping to night and lets the moon start the next day', () => {
    let clock = newWeatherClock(start, true)
    expect(firefliesOutside(outsideAt(clock, start))).toBe(true)
    clock = changeOutside(clock, 'weather', start)
    clock = changeOutside(clock, 'weather', start)
    expect(firefliesOutside(outsideAt(clock, start))).toBe(false)
    clock = changeOutside(clock, 'day-night', start)
    expect(outsideAt(clock, start)).toMatchObject({ phase: 'morning', weather: 'rain' })
    for (let tap = 0; tap < 4; tap++) clock = changeOutside(clock, 'day-night', start)
    expect(outsideAt(clock, start)).toMatchObject({ phase: 'morning', season: 'summer', weather: 'clear' })
  })

  it('rejects malformed saved clocks and gives a future anchor a predictable reading', () => {
    for (const clock of [null, [], { since: -1, offset: 0 }, { since: start, offset: 1_440_000 }, { since: start, offset: 0, override: 'windy' }]) {
      expect(isWeatherClock(clock)).toBe(false)
    }
    const clock = newWeatherClock(start)
    expect(isWeatherClock(clock)).toBe(true)
    expect(outsideAt(clock, start - 1000)).toEqual(outsideAt(clock, start))
  })
})
