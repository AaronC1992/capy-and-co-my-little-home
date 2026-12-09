import type { OutsideConditions, Season } from '../game/weather'
import { OutdoorSky, SEASON_SCENERY, WeatherParticles, WeatherWindow, YARD_CLOUDS, YARD_HORIZON, YARD_ORB, YARD_SKYLINE } from './OutsideArt'

export function GardenFlower({ petal, center = '#e8ad60' }: { petal: string; center?: string }) {
  return <g stroke="#987151" strokeWidth=".8">
    {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cy="-7.4" rx="4.2" ry="6.3" transform={`rotate(${i * 360 / 7})`} fill={petal} />)}
    <circle r="4.7" fill={center} />
    <circle cx="-1.2" cy="-1.3" r="1.3" fill="#ffedbb" stroke="none" />
  </g>
}

export function BackyardDuck({ chick = false }: { chick?: boolean }) {
  const feathers = chick ? '#f7d686' : '#fff1d5'
  return <g stroke="#9d815b" strokeWidth="1.5" strokeLinejoin="round">
    <path d="M-17 1q-6-2-8-7 7 4 14 4l11-1q5-3 5-8a10 10 0 0 1 20 0q0 5-5 8 2 5-2 11-5 6-19 6-15-1-16-13Z" fill={feathers} />
    <path d="M-9 2q7 5 16 0-1 7-9 7-6-1-7-7Z" fill={chick ? '#ecc074' : '#ead6a4'} strokeWidth="1" />
    <path d="M22-10q8-2 11 2-3 4-11 3Z" fill="#e9a664" stroke="#a87951" />
    <circle cx="17" cy="-12" r="1.6" fill="#635247" stroke="none" />
    <ellipse cx="17" cy="-6.5" rx="2.8" ry="1.6" fill="#e6aa8f" stroke="none" />
  </g>
}

function ShadeTree({ x, y, scale, season }: { x: number; y: number; scale: number; season: Season }) {
  const palette = SEASON_SCENERY[season]
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx="4" cy="3" rx="76" ry="10" fill="#67865b" opacity=".23" />
    <path d="M-24 5q24-15 20-53l-4-91h32l-5 90q-2 38 23 53-34 10-66 1Z" fill="#b98965" stroke="#8d6b52" strokeWidth="2.5" />
    <path d="M8-80q-7-38-42-56m50 39q11-22 44-37M6-46q0 27-11 43" fill="none" stroke="#8d6b52" strokeWidth="6" strokeLinecap="round" />
    <g className="backyard-canopy" fill={palette.leaves} stroke={season === 'fall' ? '#9c785d' : season === 'winter' ? '#829b99' : '#658a64'} strokeWidth="2">
      <path d="M-101-123q-27-28-7-62 14-23 44-23 7-48 61-49 43-3 62 31 46-7 65 29 16 26 1 49-11 26-55 25-33 30-77 16-60 15-94-16Z" />
      <path d="M-98-172q12-31 42-25 15-47 54-44 31-1 48 29 38-10 60 19 13 19 6 32-15-20-45-12-21-23-53-13-29-9-52 15-41-13-60-1Z" fill={palette.light} stroke="none" />
      <path d="M-72-178q11-9 21-7m70-38q14 1 21 10m41 58q12-4 20 2m-142 17q13-8 25-4" fill="none" stroke={palette.veins} strokeWidth="3" strokeLinecap="round" />
    </g>
  </g>
}

function BackyardFence({ season }: { season: Season }) {
  return <g stroke="#c9a686" strokeWidth="2">
    <path d="M0 225h1520v9H0Zm0 32h1520v8H0Z" fill="#e3bd96" />
    {Array.from({ length: 44 }, (_, i) => <path key={i} d={`M${i * 36 - 10} 277v-62l9-8 10 8v62Z`} fill={i % 5 === 1 ? '#efd4ae' : '#f5dfb9'} />)}
    <path d="M0 278q108-11 203 0t196 0q99-9 202 0t220 0q180-8 300 0t399 0v18H0Z" fill={SEASON_SCENERY[season].hedge} stroke="none" />
  </g>
}

function Pond() {
  return <>
    <path d="M0 386q30-55 104-64 42-8 79 0 79-45 163-18 58 19 65 64 26 53-37 83-63 35-164 28-153 8-210-38Z" fill="#83aa76" opacity=".55" />
    <path d="M0 381q38-47 110-54 42-5 77 3 82-42 154-18 47 16 57 55 25 49-32 77-59 30-153 24-150 8-213-37Z" fill="#d1c39b" stroke="#87966f" strokeWidth="3" />
    <path data-pond-water="" d="M0 390q33-42 109-50 44-4 82 6 76-44 143-22 46 16 52 52 19 37-29 60-57 27-151 21-143 7-206-35Z" fill="url(#yard-water)" stroke="#81a892" strokeWidth="2.5" />
    <path className="backyard-pond-glints" d="M32 406q20 7 54 5m31 20q28 4 50 0m70-67q28-9 51-6m21 61q30-2 45-15m-180-43q-16-3-26 0" fill="none" stroke="#e8f7de" strokeWidth="2.5" strokeLinecap="round" opacity=".7" />
    <g stroke="#9a9c83" strokeWidth="1.8" fill="#c7c4ad">
      <path d="M43 351q-10-8 2-15l18-2q11 0 12 11-9 10-32 6Zm46-16q2-12 19-9l21 4q3 6-6 8-26 4-34-3Zm244 112q-2-9 13-14l15-3q16 0 17 7-7 10-23 12Z" />
      <path d="M197 463q0-12 16-13l16 2q10 5 3 11-18 7-35 0Zm-30 2q-3-7 11-9 13 0 14 8-8 7-25 1Z" />
    </g>
    <g className="pond-lily" fill="#97b777" stroke="#76996e" strokeWidth="1.6">
      <path d="M65 387q-17-7-5-15 14-9 36 1l-15 8 19 2q-13 11-35 4Z" />
      <g transform="translate(72 373) scale(.68 .54)"><GardenFlower petal="#eeb0ad" /></g>
    </g>
    <path className="pond-lily pond-lily-right" d="M325 390q-10-9 4-14 17-6 28 4l-12 5 15 4q-11 8-35 1Z"
      fill="#97b777" stroke="#76996e" strokeWidth="1.6" />
    {[22, 82, 392].map((x, i) => <g key={x} transform={`translate(${x} ${i === 0 ? 373 : i === 1 ? 446 : 385})`} fill="none" strokeLinecap="round">
      <path d="M0 4q3-21-5-39m10 39q-4-20 7-42m-1 39q5-19 19-26m-30 27q-6-15-16-19" stroke="#7b9f68" strokeWidth="3" />
      <path d="m-5-35-2-9m19 6 3-12" stroke="#9b7650" strokeWidth="4.5" />
    </g>)}
  </>
}

function SwingFrame() {
  const cordLeft = 500, cordRight = 694, tieY = 164, sag = 18
  const cordY = (x: number) => {
    const t = (x - cordLeft) / (cordRight - cordLeft)
    return tieY + 4 * sag * t * (1 - t)
  }
  const pennants = ['#e2a484', '#e5bd72', '#9fbf9f', '#d3a3af', '#d9c07f']
  return <>
    <ellipse cx="595" cy="401" rx="149" ry="14" fill="#9a986d" opacity=".24" />
    <path d="M474 395l42-225h13l-32 226Zm254 1-42-226h-13l33 226Z" fill="#ac805c" stroke="#8b694f" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="m457 393 50-225h19l-47 228Zm283 0-50-225h-19l47 228Z" fill="#ce9f71" stroke="#936c52" strokeWidth="2.8" strokeLinejoin="round" />
    <path d="m474 324 25 5m189 0 32-5" stroke="#a87959" strokeWidth="6" strokeLinecap="round" />
    <path d="M499 170h197" stroke="#8f684e" strokeWidth="17" strokeLinecap="round" />
    <path d="M499 166h197" stroke="#dfb683" strokeWidth="12" strokeLinecap="round" />
    <path d="M511 166h174" stroke="#edc997" strokeWidth="2.5" strokeLinecap="round" />
    <g className="backyard-flags" strokeLinejoin="round" strokeLinecap="round">
      {pennants.map((fill, index) => {
        const left = 513 + index * 36
        const right = left + 24
        const middle = (left + right) / 2
        return <path key={fill} className="backyard-pennant" style={{ animationDelay: `${-index * .43}s` }}
          d={`M${left} ${cordY(left)}L${right} ${cordY(right)}L${middle} ${cordY(middle) + 20}Z`}
          fill={fill} stroke="#af8b6d" strokeWidth="1.5" />
      })}
      <path className="backyard-flag-cord" d={`M${cordLeft} ${tieY}Q${(cordLeft + cordRight) / 2} ${tieY + 2 * sag} ${cordRight} ${tieY}`}
        fill="none" stroke="#a07b59" strokeWidth="2.4" />
      <path d="M500 160q-4 5 1 10m193-10q4 5-1 10" fill="none" stroke="#a07b59" strokeWidth="2.3" />
    </g>
  </>
}

function PottingShed({ outside, snowy }: { outside: OutsideConditions; snowy: boolean }) {
  return <>
    <ellipse cx="1397" cy="372" rx="115" ry="12" fill="#768b64" opacity=".27" />
    <path d="M1291 250l84-75 104 70v104q-76 22-188 0Z" fill="#e5ba91" stroke="#a88265" strokeWidth="3" />
    <path d="M1374 176l114 42 20 46-33-11Z" fill="#ab7768" stroke="#8c655c" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M1275 252l93-83q5-3 10 0l111 83-17 8-98-73-85 76Z" fill="#d69f89" stroke="#9e7162" strokeWidth="2.5" strokeLinejoin="round" />
    {snowy && <path d="m1280 247 88-81q6-4 12 1l105 79q4 4 0 7-8-5-16-5l-94-70-87 76q-12 3-8-7Z" fill="#f4f6ec" stroke="#d0dfdf" strokeWidth="2" />}
    <path d="M1298 262h168m-168 16h169m-169 17h169m-169 17h169m-169 17h169m-169 17h169" stroke="#cb9f7c" strokeWidth="2" />
    <rect x="1313" y="267" width="60" height="59" rx="4" fill="#f9e6c1" stroke="#a98363" strokeWidth="2.5" />
    <WeatherWindow x={1320} y={274} width={46} height={43} conditions={outside} showBird={false} /><path d="M1343 274v43m-23-22h46" stroke="#f8e8c9" strokeWidth="3" />
    <path d="M1309 319h69l-4 14h-61Z" fill="#b78970" stroke="#936e5a" strokeWidth="2" />
    {[1320, 1333, 1347, 1361, 1370].map((x, i) => <g key={x} transform={`translate(${x} ${316 - (i % 2) * 4}) scale(.41)`}><GardenFlower petal={i % 2 ? '#f4d597' : '#e9b0ac'} /></g>)}
    <path d="M1391 349v-68q0-9 8-9h47q8 0 8 9v68Z" fill="#665448" stroke="#97775e" strokeWidth="2.5" />
    <path d="M1397 346v-63q0-5 5-5h41v68Z" fill="#4e443c" />
    <path d="M1392 347q26-17 61-8v10h-61Z" fill="#90745b" />
    <path d="M1383 354h80l10 8h-98Z" fill="#c9bc9f" stroke="#a79b82" strokeWidth="2" />
    <g transform="translate(1454 0)">
      <g className="potting-shed-door">
        <path d="M-63 349v-68q0-9 8-9h47q8 0 8 9v68Z" fill="#9fba9a" stroke="#77927e" strokeWidth="2.5" />
        <path d="M-55 282h47v60h-47Zm14 0v60m17-60v60" fill="none" stroke="#c1d0ac" strokeWidth="2.5" />
        <ellipse cx="-52" cy="313" rx="3.7" ry="4.3" fill="#e5be7e" stroke="#8e775c" strokeWidth="1.5" />
        <path d="M-4 284v7m0 41v7" stroke="#728878" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </g>
  </>
}

const MEADOW_FLOWERS = [[20, 479], [86, 487], [155, 479], [284, 491], [400, 471], [433, 404], [751, 482],
  [851, 487], [930, 463], [1023, 480], [1122, 464], [1238, 444], [1337, 439], [1435, 426], [1490, 478]] as const

export function BackyardRoom({ outside }: { outside: OutsideConditions }) {
  const { season, weather } = outside
  const palette = SEASON_SCENERY[season]
  const snowy = season === 'winter' || weather === 'snow'
  const rainy = weather === 'rain' || weather === 'storm'
  const meadowPetals = season === 'summer' ? ['#f9d570', '#f8de89', '#f1b66d'] : ['#f5e8c5', '#eab7ac', '#eaca81']
  return <>
    <defs>
      <linearGradient id="yard-grass" x2="0" y2="1"><stop stopColor={snowy ? '#d9e8e8' : palette.grass} /><stop offset="1" stopColor={snowy ? '#f1f1e6' : palette.ground} /></linearGradient>
      <linearGradient id="yard-water" x2="0" y2="1"><stop stopColor="#9bc9c5" /><stop offset="1" stopColor="#82b3af" /></linearGradient>
      <pattern id="yard-meadow-pattern" width="76" height="55" patternUnits="userSpaceOnUse">
        <path d="M12 32q-1-5-4-6m4 6 4-5m40-14q-1-5-4-7m4 7 4-5m3 41-3-4m3 4 4-4" fill="none" stroke="#729778" strokeOpacity=".22" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="24" cy="10" r="1.3" fill="#fff1c8" opacity=".6" /><circle cx="36" cy="44" r="1.5" fill="#fff1c8" opacity=".55" />
      </pattern>
    </defs>
    <OutdoorSky conditions={outside} width={1520} height={520} horizon={YARD_HORIZON} orb={YARD_ORB} clouds={YARD_CLOUDS} skyline={YARD_SKYLINE} />
    <WeatherParticles conditions={outside} width={1520} height={265} depth="far" />
    <g className="yard-land">
    <path d="M0 204q87-87 218-76 113 5 223 85 98-121 257-100 112 7 229 99 112-111 266-82 151 9 327 93v103H0Z" fill={palette.far} />
    <path d="M0 236q95-57 198-36 62 12 153 3 109-69 254-27 42 18 146 21 144-61 297-21 124 48 244 25 132-26 228 3v116H0Z" fill={palette.hills} />
    <path d="M0 245q108-32 255-5 110-42 229-6 110-24 244 7 107-24 207-4 133-41 241-6 149-21 344-1v289H0Z" fill="url(#yard-grass)" />
    <BackyardFence season={season} />
    <rect y="294" width="1520" height="226" fill="url(#yard-meadow-pattern)" opacity={snowy ? '.28' : '1'} />
    <path d="M1519 385q-117-11-192-1-83 11-168 11-145 3-249 31-96 25-60 94h-212q42-73 188-105 154-35 284-37 177 0 223-15 49-12 187-2Z" fill={snowy ? '#d7dfd9' : '#ead5a4'} stroke={snowy ? '#c0d0cd' : '#c9bd8b'} strokeWidth="2" />
    <path d="M856 435q138-46 360-47m50-7q87-16 172-8" fill="none" stroke="#f3e1b6" strokeWidth="3" strokeLinecap="round" strokeDasharray="24 16 8 20" />
    {snowy && <path d="M455 461q32-20 75-7t71 9q18 15-63 15-95 1-83-17Zm317-94q31-13 68-4t44 3q24 13-35 16-91-1-77-15Zm509 93q30-12 45-4t37 1q27 10-22 15-64 5-60-12Z" fill="#f8f8ef" stroke="#deebea" strokeWidth="2" />}
    {rainy && <g fill="#98bdc0" stroke="#83a9a4" strokeWidth="2">
      <path d="M467 465q24-18 65-13 48 5 48 15 0 10-55 10-56 2-58-12Zm334-86q21-12 62-7 43 7 30 16-19 12-67 6-31-3-25-15Z" />
      <path className="weather-puddle-ring" d="M489 465q12-4 34 0 19 6-2 7-24 2-32-7Zm340-81q12-4 28-1 25 7 0 8-25 1-28-7Z" fill="none" stroke="#e1eeee" strokeWidth="2" />
    </g>}
    <ShadeTree x={105} y={328} scale={.92} season={snowy ? 'winter' : season} />
    <ShadeTree x={441} y={340} scale={1.07} season={snowy ? 'winter' : season} />
    <ShadeTree x={1507} y={362} scale={1.2} season={snowy ? 'winter' : season} />
    <PottingShed outside={outside} snowy={snowy} />
    <Pond />
    <SwingFrame />
    <ellipse cx="1359" cy="429" rx="78" ry="8" fill="#799265" opacity=".25" />
    <path d="M1280 395h157v14h-157Zm7 13h11v20h-11Zm132 0h11v20h-11Z" fill="#b98b69" stroke="#947053" strokeWidth="2" />
    <rect x="1276" y="389" width="166" height="11" rx="4" fill="#e6c69a" stroke="#a47e5b" strokeWidth="2" />
    <path d="M896 505l6-61h333l7 61Z" fill="#d1ac7b" stroke="#a98762" strokeWidth="2" strokeLinejoin="round" />
    <path d="M907 498l6-47h312l6 47Z" fill="#e9ce9d" /><path d="M910 475h320" stroke="#c5a77b" opacity=".8" strokeWidth="1.5" />
    {!snowy && MEADOW_FLOWERS.map(([x, y], i) => <g key={x} transform={`translate(${x} ${y}) scale(${i % 2 ? .48 : .64})`}>
      <path d="M0 9v19m0-8q-12-12-16-5 6 9 16 7m0 0q8-12 14-7-7 8-14 8" fill="#98ad70" stroke="#7a985e" strokeWidth="2" strokeLinecap="round" />
      <GardenFlower petal={meadowPetals[i % 3]} />
    </g>)}
    </g>
    <WeatherParticles conditions={outside} width={1520} height={520} />
  </>
}
