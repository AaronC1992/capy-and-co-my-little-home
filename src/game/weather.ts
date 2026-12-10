export const SEASONS = ['spring', 'summer', 'fall', 'winter'] as const
export type Season = typeof SEASONS[number]
const WEATHER_OPTIONS = ['clear', 'cloudy', 'rain', 'storm'] as const
export type Weather = typeof WEATHER_OPTIONS[number]
export type DayPhase = 'morning' | 'day' | 'dusk' | 'night'

export interface OutsideConditions {
  season: Season
  weather: Weather
  phase: DayPhase
  rainbow?: boolean
}

export const SPRING_MORNING: OutsideConditions = { season: 'spring', weather: 'clear', phase: 'morning' }

export interface WeatherClock {
  since: number
  offset: number
  dayOffset?: number
  override?: Weather
  paused?: boolean
}

export type WeatherControl = 'day-night' | 'morning' | 'weather' | 'season'

const LEGACY_DAY = 120_000
const DAY = 15 * 60_000
const SLOT = 10 * 60_000
const DAYLIGHT = 120_000
const DUSK = 547_500
const NIGHT = 645_000
const SEASON = SLOT * 6
const YEAR = SEASON * SEASONS.length
const FORECAST = {
  spring: ['clear', 'rain', 'cloudy', 'rain', 'storm', 'clear'],
  summer: ['clear', 'cloudy', 'clear', 'storm', 'clear', 'rain'],
  fall: ['cloudy', 'rain', 'clear', 'storm', 'rain', 'cloudy'],
  winter: ['rain', 'rain', 'clear', 'cloudy', 'rain', 'clear'],
} as const satisfies Record<Season, readonly Weather[]>

export function outsidePrecipitation({ season, weather }: OutsideConditions): 'rain' | 'snow' | null {
  if (weather === 'clear' || weather === 'cloudy') return null
  return season === 'winter' ? 'snow' : 'rain'
}

export function newWeatherClock(now: number, wasNight = false): WeatherClock {
  return { since: now, offset: 0, dayOffset: wasNight ? NIGHT : 0 }
}

export function isWeatherClock(value: unknown): value is WeatherClock {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const { since, offset, dayOffset, override, paused } = value as Partial<WeatherClock>
  return typeof since === 'number' && Number.isSafeInteger(since) && since >= 0
    && typeof offset === 'number' && Number.isSafeInteger(offset) && offset >= 0 && offset < YEAR
    && (dayOffset === undefined || (Number.isSafeInteger(dayOffset) && dayOffset >= 0 && dayOffset < DAY))
    && (override === undefined || WEATHER_OPTIONS.some(weather => weather === override))
    && (paused === undefined || typeof paused === 'boolean')
}

function passedSinceAnchor(clock: WeatherClock, now: number) {
  return clock.paused ? 0 : Math.max(0, now - clock.since)
}

function scaleLegacyTime(elapsed: number) {
  return Math.floor(elapsed % LEGACY_DAY * DAY / LEGACY_DAY)
}

function timeOfDay(clock: WeatherClock, now: number) {
  return ((clock.dayOffset ?? scaleLegacyTime(clock.offset)) + passedSinceAnchor(clock, now)) % DAY
}

function activeOverride(clock: WeatherClock, elapsed: number) {
  return Math.floor(elapsed / SLOT) === Math.floor(clock.offset / SLOT) ? clock.override : undefined
}

function rebaseClock(clock: WeatherClock, now: number): WeatherClock {
  const elapsed = clock.offset + passedSinceAnchor(clock, now)
  const override = activeOverride(clock, elapsed)
  return {
    since: Math.max(now, clock.since),
    offset: elapsed % YEAR,
    dayOffset: timeOfDay(clock, now),
    ...(override && { override }),
    ...(clock.paused && { paused: true }),
  }
}

export function migrateWeatherClock(clock: WeatherClock, now: number, shortForecast: boolean): WeatherClock {
  const elapsed = clock.offset + passedSinceAnchor(clock, now)
  const current = { ...rebaseClock(clock, now), dayOffset: scaleLegacyTime(elapsed) }
  if (!shortForecast) return current
  const oldSlotLength = LEGACY_DAY / 2
  const oldSlot = Math.floor(elapsed / oldSlotLength)
  current.offset = (oldSlot % (YEAR / SLOT)) * SLOT + elapsed % LEGACY_DAY
  delete current.override
  if (oldSlot === Math.floor(clock.offset / oldSlotLength) && clock.override) current.override = clock.override
  return current
}

export function pauseWeather(clock: WeatherClock, paused: boolean, now: number): WeatherClock {
  if (Boolean(clock.paused) === paused) return clock
  return { ...rebaseClock(clock, now), paused }
}

export function outsideAt(clock: WeatherClock, now: number): OutsideConditions & { nextChangeAt: number | null } {
  const elapsed = clock.offset + passedSinceAnchor(clock, now)
  const withinYear = elapsed % YEAR
  const withinDay = timeOfDay(clock, now)
  const season = SEASONS[Math.floor(withinYear / SEASON)]
  const phase = withinDay < DAYLIGHT ? 'morning' : withinDay < DUSK ? 'day' : withinDay < NIGHT ? 'dusk' : 'night'
  const nextPhase = phase === 'morning' ? DAYLIGHT : phase === 'day' ? DUSK : phase === 'dusk' ? NIGHT : DAY
  const weather = activeOverride(clock, elapsed) ?? FORECAST[season][Math.floor((withinYear % SEASON) / SLOT)]
  const nextChangeAt = clock.paused ? null : Math.max(now, clock.since) + Math.min(nextPhase - withinDay, SLOT - elapsed % SLOT)
  return { season, phase, weather, nextChangeAt }
}

export function changeOutside(clock: WeatherClock, control: WeatherControl, now: number): WeatherClock {
  const conditions = outsideAt(clock, now)
  const base = rebaseClock(clock, now)
  if (control === 'morning') {
    return conditions.phase === 'night' || conditions.phase === 'dusk' ? { ...base, dayOffset: 0 } : clock
  }
  if (control === 'day-night') {
    return { ...base, dayOffset: conditions.phase === 'night' ? 0 : NIGHT }
  }
  if (control === 'season') {
    const nextSeason = (base.offset - base.offset % SEASON + SEASON) % YEAR
    return { ...base, offset: nextSeason, override: conditions.weather }
  }
  const weather = WEATHER_OPTIONS[(WEATHER_OPTIONS.indexOf(conditions.weather) + 1) % WEATHER_OPTIONS.length]
  return { ...base, override: weather }
}

export function fairOutside(conditions: OutsideConditions) {
  return conditions.season !== 'winter' && (conditions.weather === 'clear' || conditions.weather === 'cloudy')
}

export function firefliesOutside(conditions: OutsideConditions) {
  return conditions.phase === 'night' && fairOutside(conditions)
}
