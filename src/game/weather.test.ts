import { describe, expect, it } from 'vitest'
import { changeOutside, firefliesOutside, isWeatherClock, newWeatherClock, outsideAt, outsidePrecipitation, pauseWeather } from './weather'

describe('the shared outside clock', () => {
  const start = 1_790_000_000_000

  it('completes a fifteen-minute day independently of the ten-minute forecast', () => {
    const clock = newWeatherClock(start)
    const snapshots = [0, 120_000, 547_499, 547_500, 599_999, 600_000, 645_000, 899_999, 900_000].map(offset => outsideAt(clock, start + offset))
    expect(snapshots.map(({ phase, weather }) => [phase, weather])).toEqual([
      ['morning', 'clear'], ['day', 'clear'], ['day', 'clear'], ['dusk', 'clear'], ['dusk', 'clear'], ['dusk', 'rain'],
      ['night', 'rain'], ['night', 'rain'], ['morning', 'rain'],
    ])
    expect(snapshots.map(({ nextChangeAt }) => nextChangeAt)).toEqual(
      [120_000, 547_500, 547_500, 600_000, 600_000, 645_000, 900_000, 900_000, 1_020_000].map(offset => start + offset),
    )
  })

  it('holds time and weather in the yard, honors a manual cloud tap, and resumes from the same point indoors', () => {
    const arrived = start + 597_000
    const paused = pauseWeather(newWeatherClock(start), true, arrived)
    expect(outsideAt(paused, arrived)).toEqual({ season: 'spring', phase: 'dusk', weather: 'clear', nextChangeAt: null })
    expect(outsideAt(paused, arrived + 1_500_000)).toEqual(outsideAt(paused, arrived))
    const changed = changeOutside(paused, 'weather', arrived + 80_000)
    expect(outsideAt(changed, arrived + 1_500_000)).toMatchObject({ weather: 'cloudy', phase: 'dusk', nextChangeAt: null })
    const left = arrived + 1_500_000
    const resumed = pauseWeather(changed, false, left)
    expect(outsideAt(resumed, left + 2999)).toMatchObject({ weather: 'cloudy', nextChangeAt: left + 3000 })
    expect(outsideAt(resumed, left + 3000)).toMatchObject({ weather: 'rain', phase: 'dusk' })
  })

  it('keeps a backyard weather choice when using the moon at the end of a season', () => {
    const lastNight = start + 3_599_000
    let clock = pauseWeather(newWeatherClock(start), true, lastNight)
    clock = changeOutside(changeOutside(clock, 'weather', lastNight), 'weather', lastNight)
    const morning = changeOutside(clock, 'day-night', lastNight)
    expect(outsideAt(morning, lastNight)).toMatchObject({
      phase: 'morning', season: 'spring', weather: 'rain', nextChangeAt: null,
    })
    expect(outsideAt(pauseWeather(morning, false, lastNight), lastNight + 1000)).toMatchObject({ phase: 'morning', season: 'summer' })
  })

  it('holds each season for one hour and gives winter a snowy forecast', () => {
    const clock = newWeatherClock(start)
    expect(outsideAt(clock, start + 3_599_999)).toMatchObject({ season: 'spring' })
    const snapshots = Array.from({ length: 5 }, (_, index) => outsideAt(clock, start + index * 3_600_000))
    expect(snapshots.map(({ season, weather }) => [season, weather])).toEqual([
      ['spring', 'clear'], ['summer', 'clear'], ['fall', 'cloudy'], ['winter', 'rain'], ['spring', 'clear'],
    ])
    expect(snapshots.map(outsidePrecipitation)).toEqual([null, null, null, 'snow', null])
  })

  it('cycles weather without advancing the season or delaying the next forecast', () => {
    let clock = newWeatherClock(start)
    for (const weather of ['cloudy', 'rain', 'storm']) {
      clock = changeOutside(clock, 'weather', start + 1_000)
      expect(outsideAt(clock, start + 1_000)).toMatchObject({ season: 'spring', weather, phase: 'morning' })
    }
    clock = changeOutside(clock, 'weather', start + 1_000)
    expect(outsideAt(clock, start + 1_000)).toMatchObject({ season: 'spring', weather: 'clear', phase: 'morning' })
    expect(outsideAt(clock, start + 600_000)).toMatchObject({ season: 'spring', weather: 'rain', phase: 'dusk' })
  })

  it('turns both rain and storms into snowfall only during winter', () => {
    let clock = pauseWeather(newWeatherClock(start), true, start)
    for (const season of ['spring', 'summer', 'fall', 'winter', 'spring']) {
      for (const weather of ['clear', 'cloudy', 'rain', 'storm']) {
        const conditions = outsideAt(clock, start)
        expect(conditions).toMatchObject({ season, weather })
        expect(outsidePrecipitation(conditions)).toBe(weather === 'clear' || weather === 'cloudy' ? null : season === 'winter' ? 'snow' : 'rain')
        clock = changeOutside(clock, 'weather', start)
      }
      clock = changeOutside(clock, 'season', start)
    }
  })

  it('reaches all four seasons one tap at a time while preserving the weather and time of day', () => {
    let clock = pauseWeather(newWeatherClock(start, true), true, start)
    clock = changeOutside(changeOutside(clock, 'weather', start), 'weather', start)
    for (const season of ['summer', 'fall', 'winter', 'spring']) {
      clock = changeOutside(clock, 'season', start)
      expect(outsideAt(clock, start + 2_000_000)).toEqual({ season, weather: 'rain', phase: 'night', nextChangeAt: null })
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
    expect(outsideAt(clock, start)).toMatchObject({ phase: 'morning', season: 'spring', weather: 'rain' })
  })

  it('starts morning from dusk or night and leaves the forecast on its usual schedule', () => {
    const clock = newWeatherClock(start)
    expect(changeOutside(clock, 'morning', start + 200_000)).toBe(clock)
    const dusk = start + 598_000
    const morning = changeOutside(clock, 'morning', dusk)
    expect(outsideAt(morning, dusk)).toEqual({ season: 'spring', phase: 'morning', weather: 'clear', nextChangeAt: dusk + 2000 })
    expect(outsideAt(morning, dusk + 2000)).toMatchObject({ phase: 'morning', weather: 'rain' })
    expect(outsideAt(changeOutside(clock, 'morning', start + 650_000), start + 650_000)).toMatchObject({ phase: 'morning', weather: 'rain' })
  })

  it('rejects malformed saved clocks and gives a future anchor a predictable reading', () => {
    for (const clock of [null, [], { since: -1, offset: 0 }, { since: start, offset: 14_400_000 },
      { since: start, offset: 0, dayOffset: 900_000 }, { since: start, offset: 0, override: 'windy' }]) {
      expect(isWeatherClock(clock)).toBe(false)
    }
    const clock = newWeatherClock(start)
    expect(isWeatherClock(clock)).toBe(true)
    expect(outsideAt(clock, start - 1000)).toEqual(outsideAt(clock, start))
  })
})
