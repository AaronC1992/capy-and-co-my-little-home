export const SEASONS = ['spring', 'summer', 'fall', 'winter'] as const
export type Season = typeof SEASONS[number]
export type Weather = 'clear' | 'cloudy' | 'rain' | 'storm' | 'snow'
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
  override?: Weather
  paused?: boolean
}

export type WeatherControl = 'day-night' | 'weather'

const DAY = 120_000
const SLOT = DAY / 2
const DUSK = 73_000
const NIGHT = 86_000
const DAYLIGHT = 16_000
const SEASON = DAY * 3
const YEAR = SEASON * SEASONS.length
const FORECAST = {
  spring: ['clear', 'rain', 'cloudy', 'rain', 'storm', 'clear'],
  summer: ['clear', 'cloudy', 'clear', 'storm', 'clear', 'rain'],
  fall: ['cloudy', 'rain', 'clear', 'storm', 'rain', 'cloudy'],
  winter: ['snow', 'snow', 'clear', 'cloudy', 'snow', 'clear'],
} as const satisfies Record<Season, readonly Weather[]>
const WEATHER_OPTIONS = ['clear', 'cloudy', 'rain', 'storm', 'snow'] as const

export function newWeatherClock(now: number, wasNight = false): WeatherClock {
  return { since: now, offset: wasNight ? NIGHT : 0, ...(wasNight ? { override: 'clear' } : {}) }
}

export function isWeatherClock(value: unknown): value is WeatherClock {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const { since, offset, override, paused } = value as Partial<WeatherClock>
  return typeof since === 'number' && Number.isSafeInteger(since) && since >= 0
    && typeof offset === 'number' && Number.isSafeInteger(offset) && offset >= 0 && offset < YEAR
    && (override === undefined || WEATHER_OPTIONS.some(weather => weather === override))
    && (paused === undefined || typeof paused === 'boolean')
}

function elapsedAt(clock: WeatherClock, now: number) {
  return clock.offset + (clock.paused ? 0 : Math.max(0, now - clock.since))
}

function activeOverride(clock: WeatherClock, elapsed: number) {
  return Math.floor(elapsed / SLOT) === Math.floor(clock.offset / SLOT) ? clock.override : undefined
}

export function pauseWeather(clock: WeatherClock, paused: boolean, now: number): WeatherClock {
  if (Boolean(clock.paused) === paused) return clock
  const elapsed = elapsedAt(clock, now)
  const override = activeOverride(clock, elapsed)
  return { since: now, offset: elapsed % YEAR, ...(override && { override }), ...(paused && { paused }) }
}

export function outsideAt(clock: WeatherClock, now: number): OutsideConditions & { nextChangeAt: number | null } {
  const elapsed = elapsedAt(clock, now)
  const withinYear = elapsed % YEAR
  const withinDay = withinYear % DAY
  const season = SEASONS[Math.floor(withinYear / SEASON)]
  const phase = withinDay < DAYLIGHT ? 'morning' : withinDay < DUSK ? 'day' : withinDay < NIGHT ? 'dusk' : 'night'
  const nextPhase = phase === 'morning' ? DAYLIGHT : phase === 'day' ? DUSK : phase === 'dusk' ? NIGHT : DAY
  const weather = activeOverride(clock, elapsed) ?? FORECAST[season][Math.floor((withinYear % SEASON) / SLOT)]
  const nextChangeAt = clock.paused ? null : Math.max(now, clock.since) + Math.min(nextPhase - withinDay, SLOT - elapsed % SLOT)
  return { season, phase, weather, nextChangeAt }
}

export function changeOutside(clock: WeatherClock, control: WeatherControl, now: number): WeatherClock {
  const offset = elapsedAt(clock, now) % YEAR
  const conditions = outsideAt(clock, now)
  const base = { since: now, ...(clock.paused && { paused: true }) }
  if (control === 'day-night') {
    const startOfDay = offset - offset % DAY
    if (conditions.phase !== 'night') return { ...base, offset: startOfDay + NIGHT, override: conditions.weather }
    const nextDay = (startOfDay + DAY) % YEAR
    return { ...base, offset: nextDay, ...(clock.paused || nextDay % SEASON ? { override: conditions.weather } : {}) }
  }
  const weather = WEATHER_OPTIONS[(WEATHER_OPTIONS.indexOf(conditions.weather) + 1) % WEATHER_OPTIONS.length]
  if (weather !== 'clear') return { ...base, offset, override: weather }

  // When the cloud cycle wraps past snow, start the next season at the same time of day.
  const nextSeason = (offset - offset % SEASON + SEASON) % YEAR
  return { ...base, offset: nextSeason + offset % DAY, override: weather }
}

export function fairOutside(conditions: OutsideConditions) {
  return conditions.season !== 'winter' && (conditions.weather === 'clear' || conditions.weather === 'cloudy')
}

export function firefliesOutside(conditions: OutsideConditions) {
  return conditions.phase === 'night' && fairOutside(conditions)
}
