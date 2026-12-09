import { describe, expect, it } from 'vitest'
import { changeOutside, firefliesOutside, isWeatherClock, newWeatherClock, outsideAt, pauseWeather } from './weather'

describe('the shared outside clock', () => {
  const start = 1_790_000_000_000

  it('moves through morning, day, rain, dusk, night and then the next morning without a room event', () => {
    const clock = newWeatherClock(start)
    const snapshots = [0, 16_000, 60_000, 73_000, 86_000, 120_000].map(offset => outsideAt(clock, start + offset))
    expect(snapshots.map(({ phase, weather }) => [phase, weather])).toEqual([
      ['morning', 'clear'], ['day', 'clear'], ['day', 'rain'], ['dusk', 'rain'], ['night', 'rain'], ['morning', 'cloudy'],
    ])
    expect(snapshots.map(({ nextChangeAt }) => nextChangeAt)).toEqual([16_000, 60_000, 73_000, 86_000, 120_000, 136_000].map(offset => start + offset))
  })

  it('holds time and weather in the yard, honors a manual cloud tap, and resumes from the same point indoors', () => {
    const arrived = start + 57_000
    const paused = pauseWeather(newWeatherClock(start), true, arrived)
    expect(outsideAt(paused, arrived)).toEqual({ season: 'spring', phase: 'day', weather: 'clear', nextChangeAt: null })
    expect(outsideAt(paused, arrived + 1_500_000)).toEqual(outsideAt(paused, arrived))
    const changed = changeOutside(paused, 'weather', arrived + 80_000)
    expect(outsideAt(changed, arrived + 1_500_000)).toMatchObject({ weather: 'cloudy', phase: 'day', nextChangeAt: null })
    const left = arrived + 1_500_000
    const resumed = pauseWeather(changed, false, left)
    expect(outsideAt(resumed, left + 2999)).toMatchObject({ weather: 'cloudy', nextChangeAt: left + 3000 })
    expect(outsideAt(resumed, left + 3000)).toMatchObject({ weather: 'rain', phase: 'day' })
  })

  it('keeps a backyard weather choice when using the moon at the end of a season', () => {
    const lastNight = start + 359_000
    let clock = pauseWeather(newWeatherClock(start), true, lastNight)
    clock = changeOutside(changeOutside(clock, 'weather', lastNight), 'weather', lastNight)
    expect(outsideAt(changeOutside(clock, 'day-night', lastNight), lastNight)).toMatchObject({
      phase: 'morning', season: 'summer', weather: 'rain', nextChangeAt: null,
    })
  })

  it('recurs through all four seasons and gives winter a snowy forecast', () => {
    const snapshots = Array.from({ length: 5 }, (_, index) => outsideAt(newWeatherClock(start), start + index * 360_000))
    expect(snapshots.map(({ season, weather }) => [season, weather])).toEqual([
      ['spring', 'clear'], ['summer', 'clear'], ['fall', 'cloudy'], ['winter', 'snow'], ['spring', 'clear'],
    ])
  })

  it('cycles clouds, rain, a storm and snow before crossing to the next season and its forecast', () => {
    let clock = newWeatherClock(start)
    for (const weather of ['cloudy', 'rain', 'storm', 'snow']) {
      clock = changeOutside(clock, 'weather', start + 1_000)
      expect(outsideAt(clock, start + 1_000)).toMatchObject({ season: 'spring', weather, phase: 'morning' })
    }
    clock = changeOutside(clock, 'weather', start + 1_000)
    expect(outsideAt(clock, start + 1_000)).toMatchObject({ season: 'summer', weather: 'clear', phase: 'morning' })
    expect(outsideAt(clock, start + 60_000)).toMatchObject({ season: 'summer', weather: 'cloudy', phase: 'day' })
  })

  it('reaches all four seasons from the backyard cloud without advancing the time of day', () => {
    let clock = pauseWeather(newWeatherClock(start, true), true, start)
    for (const season of ['summer', 'fall', 'winter', 'spring']) {
      for (let tap = 0; tap < 5; tap++) clock = changeOutside(clock, 'weather', start)
      expect(outsideAt(clock, start + 2_000_000)).toEqual({ season, weather: 'clear', phase: 'night', nextChangeAt: null })
      expect(isWeatherClock(clock)).toBe(true)
    }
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
