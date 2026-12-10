import { useId } from 'react'
import type { CSSProperties } from 'react'
import type { DayPhase, OutsideConditions, Season } from '../game/weather'
import { outsidePrecipitation } from '../game/weather'
import { WindowBirdFlight } from './WindowBird'

export const SEASON_SCENERY = {
  spring: { far: '#b3cbb2', hills: '#99b99a', grass: '#aec58b', ground: '#d6d59b', hedge: '#a3bc7d', leaves: '#8cab72', light: '#a8bf82', veins: '#c3d69a' },
  summer: { far: '#b7cfab', hills: '#8cb076', grass: '#a5c57d', ground: '#daca83', hedge: '#92b266', leaves: '#74a16a', light: '#a0bc72', veins: '#bbd394' },
  fall: { far: '#c9b99c', hills: '#b7aa83', grass: '#c6b684', ground: '#e2c08b', hedge: '#b2a571', leaves: '#c58b65', light: '#e4aa70', veins: '#f4cc8b' },
  winter: { far: '#c2d2d9', hills: '#b4c8cc', grass: '#d9e8e8', ground: '#f1f1e6', hedge: '#c7d8d8', leaves: '#a4bdbe', light: '#e7efeb', veins: '#f7f8ef' },
} as const satisfies Record<Season, Record<string, string>>

type Box = readonly [x: number, y: number, width: number, height: number]

export const YARD_CLOUDS = [
  { control: 'weather', box: [67, 38, 130, 44], delay: -17 },
  { control: 'season', box: [346, 24, 98, 49], delay: -36 },
  { control: 'weather', box: [581, 21, 148, 44], delay: -52 },
  { control: 'season', box: [845, 50, 114, 54], delay: -70 },
  { control: 'weather', box: [1198, 29, 156, 46], delay: -94 },
] as const satisfies readonly { control: 'weather' | 'season'; box: Box; delay: number }[]
export type YardCloud = typeof YARD_CLOUDS[number]
export const YARD_ORB = [797, 86, 37] as const
export const YARD_HORIZON = 237
export const YARD_SKYLINE = [150, 111] as const
const WINDOW_SKYLINE = [95, 94] as const
const WINDOW_CLOUDS: readonly Box[] = [[18, 36, 72, 30], [100, 60, 56, 22], [167, 19, 65, 26]]
const CLOUD = 'M2 28Q2 21 14 20Q17 8 32 11Q42-1 59 4Q70 4 76 15Q93 13 98 24Q105 36 82 37H20Q-1 37 2 28Z'
const PUFFY_CLOUD = 'M20 44C9 44 3 39 4 32c1-8 8-12 16-12C22 9 31 5 40 7 47 0 59-1 67 5c6 4 9 9 10 15 11-2 23 4 24 13 1 8-6 11-19 11Z'

const SKIES = {
  morning: ['#bbcedd', '#ffe3c6'],
  day: ['#abd6df', '#e6ecda'],
  dusk: ['#a6a5c2', '#f1c3a4'],
  night: ['#354972', '#8792a9'],
} as const

function cloudTone({ phase, weather }: OutsideConditions) {
  const fill = phase === 'night' ? (weather === 'storm' ? '#687b97' : '#8d9eb3')
    : weather === 'storm' ? '#66768e' : weather === 'rain' ? '#9daab4'
      : weather === 'cloudy' ? '#c8d1d3' : '#fcf5e2'
  const opacity = weather === 'clear' ? (phase === 'night' ? .62 : .54) : .94
  return { fill, opacity }
}

export function YardCloudArt({ control, outside }: { control: YardCloud['control']; outside: OutsideConditions }) {
  return <svg viewBox={control === 'weather' ? '0 0 104 40' : '0 0 104 48'} preserveAspectRatio="none" aria-hidden="true">
    <path className="weather-clouds" d={control === 'weather' ? CLOUD : PUFFY_CLOUD} {...cloudTone(outside)} />
  </svg>
}

export function skyOrbs(phase: DayPhase, [x, y, radius]: readonly [number, number, number], [sunline, moonline]: readonly [number, number]) {
  const sunY = { morning: (y + sunline) * .5, day: y, dusk: sunline - radius * .23, night: sunline + radius * 1.1 }
  const moonBelow = moonline + radius * 1.35
  const moonY = { morning: moonBelow, day: moonBelow, dusk: moonline - radius * .25, night: y - radius * .24 }
  return {
    sun: { x: x + radius * (phase === 'morning' ? -.6 : phase === 'day' ? 0 : 1.35), y: sunY[phase] },
    moon: { x: x - radius * 3.4, y: moonY[phase] },
  }
}

export function OutdoorSky({ conditions, width, height, horizon, orb, clouds = [], skyline = WINDOW_SKYLINE }: {
  conditions: OutsideConditions; width: number; height: number; horizon: number
  orb: readonly [x: number, y: number, radius: number]; clouds?: readonly Box[]
  skyline?: readonly [number, number]
}) {
  const id = useId().replace(/:/g, '')
  const { phase, season, weather } = conditions
  const precipitation = outsidePrecipitation(conditions)
  const wet = precipitation !== null
  const sunnySummer = season === 'summer' && weather === 'clear' && (phase === 'morning' || phase === 'day')
  const [top, bottom] = phase === 'night' ? SKIES.night : precipitation === 'snow' ? ['#aac3d4', '#e7edeb']
    : weather === 'storm' ? ['#8996ab', '#c1beb5'] : wet || weather === 'cloudy' ? ['#a5bec7', '#dfded2']
      : sunnySummer ? ['#a6d6df', '#fff0c5'] : SKIES[phase]
  const [, , radius] = orb
  const { sun, moon } = skyOrbs(phase, orb, skyline)
  return <>
    <defs>
      <linearGradient id={`${id}-sky`} x2="0" y2="1">
        <stop className="weather-sky-tone" stopColor={top} /><stop className="weather-sky-tone" offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect width={width} height={height} fill={`url(#${id}-sky)`} />
    <svg width={width} height={horizon} viewBox={`0 0 ${width} ${horizon}`} overflow="hidden" aria-hidden="true">
      {conditions.rainbow && <g className="outdoor-rainbow" fill="none" opacity=".69" transform={`translate(${width * .68} ${horizon * 1.1}) scale(${width > 300 ? 3.2 : .95})`}>
        {['#e39498', '#f1be82', '#f1da8e', '#a1c499', '#a3c6dd', '#b9add3'].map((paint, i) => {
          const radius = 56 - i * 5
          return <path key={paint} d={`M${-radius} 0a${radius} ${radius} 0 0 1 ${2 * radius} 0`} stroke={paint} strokeWidth="5.5" />
        })}
      </g>}
      <g className="weather-stars" fill="#fff0c7" opacity={phase === 'night' && !wet ? '1' : '0'}>
        {Array.from({ length: width > 300 ? 24 : 9 }, (_, i) => <circle key={i} cx={12 + (i * 61) % (width - 16)}
          cy={11 + (i * 31) % (horizon * .51)} r={(i % 3 === 0 ? 2.1 : 1.3) * (width > 300 ? 1 : .81)} />)}
      </g>
      <g className="weather-orb" data-sky-orb="sun" style={{ transform: `translate(${sun.x}px, ${sun.y}px)` }} opacity={wet || weather === 'cloudy' ? '.59' : '1'}>
        <g transform={`scale(${radius / 37})`}>
          <circle r="51" fill="#fff1bc" opacity=".36" />
          {sunnySummer && <path d="M0-63v11m0 104v11M-63 0h11m104 0h11M-44-44l8 8m72 72 8 8m-88 0 8-8m72-72 8-8" stroke="#ffe7a1" strokeWidth="4" strokeLinecap="round" opacity=".72" />}
          <circle className="weather-sun-disc" r="37" fill={phase === 'dusk' || phase === 'night' ? '#f8ad78' : phase === 'morning' ? '#ffd3a0' : sunnySummer ? '#ffd687' : '#ffe6a3'} />
        </g>
      </g>
      <g className="weather-orb" data-sky-orb="moon" style={{ transform: `translate(${moon.x}px, ${moon.y}px)` }} opacity={wet ? '.68' : '1'}>
        <g transform={`scale(${radius / 37})`}>
          <circle r="48" fill="#f5edae" opacity=".17" />
          <path d="M11-34Q-13-25-12 0q3 28 34 29Q-6 46-28 24q-20-21-4-44 15-23 43-14Z" fill="#fff0c1" />
        </g>
      </g>
      {clouds.length > 0 && <g className="weather-clouds" {...cloudTone(conditions)}>
        {clouds.map(([x, y, width, height]) => <path key={x} d={CLOUD} transform={`translate(${x} ${y}) scale(${width / 100} ${height / 40})`} />)}
      </g>}
    </svg>
  </>
}

const RAIN = 'M16 1l-5 15m43-10-5 15m36-3-5 15M32 43l-6 17m46-19-5 16M8 75l-5 15m42-25-5 15m48-8-5 15m-16 7-5 16M23 103l-5 15'
const NEAR_RAIN = 'M25 7l-10 24m104-16-10 24m-44 18-11 27m100-18-10 26m-106 2-9 21'
const SNOW = [[10, 9, 2], [46, 22, 2.4], [81, 11, 1.7], [25, 53, 2.7], [72, 62, 2.1], [52, 85, 2.7], [91, 96, 1.8], [8, 106, 1.7], [43, 117, 1.8]]
const NEAR_SNOW = [[16, 21, 3.7], [127, 11, 4.5], [64, 75, 3.5], [151, 106, 4.9], [29, 107, 3.8]]
const WEATHER_DEPTHS = {
  far: { opacity: .37, pace: 1.7, scale: .82 },
  middle: { opacity: .8, pace: 1, scale: 1 },
  near: { opacity: .7, pace: .67, scale: 1 },
} as const
type WeatherDepth = keyof typeof WEATHER_DEPTHS

export function WeatherParticles({ conditions, width, height, depth = 'middle' }: {
  conditions: OutsideConditions; width: number; height: number; depth?: WeatherDepth
}) {
  const id = useId().replace(/:/g, '')
  const { season, weather } = conditions
  const precipitation = outsidePrecipitation(conditions)
  const rain = precipitation === 'rain'
  const leaves = season === 'fall' && !precipitation
  if (!precipitation && !leaves) return null
  const storm = weather === 'storm'

  const near = depth === 'near'
  const { opacity, pace, scale: depthScale } = WEATHER_DEPTHS[depth]
  const size = leaves ? 185 : 120
  const scale = (width < 300 ? .82 : 1) * depthScale
  const tile = near ? (leaves ? 246 : 174) : (leaves ? 152 : 96)
  const drift = leaves ? tile : 0
  const seconds = (rain ? (storm ? .56 : .88) : leaves ? 8.6 : storm ? 4.2 : 6.2) * pace
  const style = {
    '--fall-y': `${size * scale}px`, '--fall-x': `${drift * scale}px`,
    '--fall-duration': `${seconds}s`, '--fall-steps': Math.ceil(seconds * (rain ? 23 : 11)),
  } as CSSProperties
  return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="weather-particles"
    data-weather-depth={depth} overflow="hidden" aria-hidden="true">
    <defs>
      <pattern id={`${id}-air`} width={tile} height={size} patternUnits="userSpaceOnUse"
        patternTransform={`translate(${near ? 38 : depth === 'far' ? -24 : 0} 0) scale(${scale})`}>
        {rain ? <path d={near ? NEAR_RAIN : RAIN} fill="none" stroke={weather === 'storm' ? '#f0f4f8' : '#e4f4f6'}
          strokeWidth={near ? '3' : depth === 'far' ? '1.18' : weather === 'storm' ? '2' : '1.45'} strokeLinecap="round" />
          : leaves ? <g fill="#d0915b" stroke="#a37853" strokeWidth=".65">
            {near ? <path d="M31 50q8-19 24-13-1 13-24 13m9-3-12 6m137 53q13-6 21 4-7 10-21-4m11 3-15-4m-80 44q-2-17 13-22 10 13-13 22m4-8-6 12" />
              : <path d="M18 33q6-10 15-7-2 8-15 7m5-2-6 4M100 72q7-3 10 5-7 3-10-5m3 3-5-5M53 136q9-8 14-4-4 8-14 4m4-2-7 5" />}
          </g>
            : <g fill="#fffdf3" stroke="#f1f8f9" strokeWidth=".55">
              {(near ? NEAR_SNOW : SNOW).map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
              <path d={near ? 'M100 44v17m-7-13 14 9m-14 0 14-9' : 'M18 77v10m-4-7 8 4m-8 0 8-4m42-49v10m-4-7 8 4m-8 0 8-4'} />
            </g>}
      </pattern>
    </defs>
    {rain && storm && depth === 'middle' && <g transform={`translate(${width * .65} ${height * .15}) scale(${width > 300 ? 2.9 : 1})`}>
      <path className="weather-lightning" d="M12 0 0 18h9L4 31l18-20H12l6-11Z" fill="#f9efd0" stroke="#f6ebf7" strokeWidth="1" />
    </g>}
    <g className="weather-fall" data-fall={rain ? weather : precipitation ?? 'leaves'} style={style} opacity={opacity}>
      <rect x={-drift * scale} y={-size * scale} width={width + drift * scale} height={height + size * scale} fill={`url(#${id}-air)`} />
    </g>
  </svg>
}

export function WeatherWindow({ x, y, width, height, conditions, showBird = true }: {
  x: number; y: number; width: number; height: number; conditions: OutsideConditions; showBird?: boolean
}) {
  const palette = SEASON_SCENERY[conditions.season]
  const snowy = conditions.season === 'winter'
  const nocturnal = conditions.phase === 'night'
  return <svg x={x} y={y} width={width} height={height} viewBox="0 0 240 150" preserveAspectRatio="none" overflow="hidden"
    className="weather-window" data-window-season={conditions.season} data-window-weather={conditions.weather} aria-hidden="true">
    <OutdoorSky conditions={conditions} width={240} height={150} horizon={125} orb={[171, 40, 18]} clouds={WINDOW_CLOUDS} />
    <g className="outdoor-land">
      <path d="M0 107q45-32 96-14t83-5q31-20 61-7v70H0Z" fill={palette.far} />
      <path d="M0 123q49-26 101-12t87-1q31-13 52-1v41H0Z" fill={palette.hills} />
      <path d="M0 140q57-26 131-12t109-5v27H0Z" fill={snowy ? '#e9f2ef' : palette.ground} />
      <path d="M47 130q4-8 3-27h6q-1 17 5 25Z" fill="#a4866e" />
      <path d="M33 104q-9-11 5-15 3-15 16-12 12 0 15 11 16 5 7 16-15 8-43 0Z" fill={palette.leaves} />
      <path d="M38 92q2-12 16-14 10 0 15 10-13-4-20 3Z" fill={palette.light} />
    </g>
    {showBird && <WindowBirdFlight key={nocturnal ? 'night' : 'day'} nocturnal={nocturnal} aspectCorrection={(width / 240) / (height / 150)} />}
    <WeatherParticles conditions={conditions} width={240} height={150} />
  </svg>
}
