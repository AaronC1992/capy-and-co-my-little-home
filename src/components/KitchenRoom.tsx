import type { OutsideConditions } from '../game/weather'
import { ColdStorageArt } from './ColdStorage'
import { WeatherWindow } from './OutsideArt'
import { useTouchTap } from './useTouchTap'

function HerbPot({ x, y, color = '#c78165' }: { x: number; y: number; color?: string }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M0-12q-1-18 6-36m-7 32q-4-10-13-17" fill="none" stroke="#698663" strokeWidth="2.5" />
    <path d="M2-32q-14 0-13-13 13-1 13 13Zm2-6q1-15 13-16 2 12-13 16ZM-7-25q-14 1-16-11 12-3 16 11Z" fill="#809d73" />
    <path d="M1-23q4-14 18-12-2 12-18 12ZM-9-28q-8-7-5-16 10 3 5 16Z" fill="#a2b984" />
    <path d="M-15-17h30L11-2q-10 4-22 0Z" fill={color} /><rect x="-17" y="-20" width="34" height="6" rx="2" fill={color} />
    <path d="M-12-13h24" stroke="#745845" strokeWidth="2" opacity=".36" />
  </g>
}

function CabinetDoor({ x, width }: { x: number; width: number }) {
  return <g transform={`translate(${x} 317)`}>
    <rect width={width} height="84" rx="4" fill="#92a995" stroke="#748e7f" strokeWidth="2" />
    <rect x="7" y="7" width={width - 14} height="70" rx="2" fill="#a7bba3" />
    <path d={`M${width / 2 - 9} 19h18`} stroke="#9b7750" strokeWidth="5" strokeLinecap="round" />
  </g>
}

function StoveCorner() {
  return <>
    <ellipse cx="145" cy="419" rx="99" ry="7" fill="#70624f" opacity=".14" />
    <rect x="56" y="124" width="159" height="281" rx="12" fill="#c39d79" stroke="#9d7d63" strokeWidth="2.5" />
    <rect x="65" y="136" width="141" height="137" rx="6" fill="#fff0d4" />
    <path d="M67 201h138m-139 70h140" stroke="#ad8669" strokeWidth="8" />
    <path d="M73 197h126m-126 70h126" stroke="#dfbe99" strokeWidth="3" />
    <path d="M78 169h36l-4 24H82Zm48 6h31l-4 18h-23Z" fill="#b9cbb0" stroke="#879e87" strokeWidth="2" />
    <path d="M78 170q18 6 36 0m12 5q15 5 31 0" fill="none" stroke="#edf4dd" strokeWidth="2" />
    <path d="M79 242h111l-5 24H84Z" fill="url(#k-gingham)" stroke="#a98967" strokeWidth="2" />
    <path d="M99 243q4-17 18-14 8-9 17 4 14-11 25-3l13 13" fill="#f3e7cd" stroke="#c9b298" strokeWidth="2" />
    <rect x="66" y="281" width="67" height="111" rx="5" fill="#a7bba3" stroke="#748e7f" strokeWidth="2" />
    <rect x="138" y="281" width="67" height="111" rx="5" fill="#a7bba3" stroke="#748e7f" strokeWidth="2" />
    <path d="M75 290h49v92H75Zm72 0h49v92h-49Z" fill="none" stroke="#c5d2b6" strokeWidth="2" />
    <circle cx="121" cy="332" r="4" fill="#a38058" /><circle cx="150" cy="332" r="4" fill="#a38058" />
    <path d="M67 399h137v14h-12l-4-6H82l-4 6H67Z" fill="#a38363" />
    <HerbPot x={155} y={123} color="#bd8677" />
    <circle cx="312" cy="153" r="34" fill="#ccae8c" /><circle cx="312" cy="150" r="33" fill="#fff7df" stroke="#ae815e" strokeWidth="5" />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d="M312 123v3" transform={`rotate(${i * 30} 312 150)`} stroke="#bca37d" strokeWidth="2" />)}
    <path d="M312 132v18l13 8" fill="none" stroke="#6b7567" strokeWidth="4" strokeLinecap="round" />
    <path className="clock-second-hand" d="M312 150v-24" stroke="#ca826d" strokeWidth="2" /><circle cx="312" cy="150" r="3" fill="#97704f" />

    <rect x="229" y="196" width="211" height="8" rx="3" fill="url(#k-oak)" />
    <path d="M239 204v10l12-10m163 0v10l12-10" fill="#bd946d" />

    <rect x="234" y="220" width="169" height="6" rx="3" fill="#a58963" />
    <g fill="none" stroke="#a58963" strokeWidth="3" strokeLinecap="round"><path d="M255 220q-5 12 3 12v18m32-30q-5 12 3 12v18m33-30q-5 12 3 12v18" /></g>
    <ellipse cx="258" cy="255" rx="6" ry="9" fill="#bb9370" /><path d="M286 247h14v14q-7 6-14 0Z" fill="#c19d78" />
    <path d="M324 249h10m-5-4v8" stroke="#918b76" strokeWidth="3" /><circle cx="329" cy="265" r="14" fill="#b8785d" /><circle cx="329" cy="265" r="10" fill="#cc9070" />

    <path d="M244 304h384v105H244Z" fill="#829888" /><path d="M251 407h370v6H251Z" fill="#797667" />
    <rect x="247" y="309" width="143" height="95" rx="5" fill="#d69a7f" />
    {[265, 283, 354, 372].map(x => <circle key={x} cx={x} cy="322" r="4.5" fill="#fff0d5" stroke="#a47c60" strokeWidth="1.5" />)}
    <rect x="260" y="337" width="116" height="56" rx="8" fill="#b97e65" /><rect x="268" y="344" width="100" height="41" rx="6" fill="#686f65" />
    <path d="M281 377l24-27h13l-24 27Zm22 0 23-26h6l-24 26Z" fill="#90988a" /><path d="M267 339h102" stroke="#f8dfba" strokeWidth="5" strokeLinecap="round" />
    <CabinetDoor x={399} width={104} /><CabinetDoor x={511} width={108} />
    <rect x="239" y="299" width="395" height="11" rx="4" fill="#b18c6c" /><rect x="239" y="296" width="395" height="7" rx="3" fill="#f3dcc0" />
    <path d="M259 295h31m30 0h46" stroke="#746f61" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M267 281q-6-21 7-21t11 18" fill="none" stroke="#798470" strokeWidth="4" />
    <path d="M286 282q7-2 11-9l5 1q-3 13-13 15Zm-22 8q2-18 10-19h5q9 0 13 19-1 6-14 6t-14-6Z" fill="#e9b65f" stroke="#bc955b" strokeWidth="2" />
    <path d="M269 272h16" stroke="#9e875f" strokeWidth="3" /><circle cx="277" cy="269" r="2.5" fill="#7e846d" />
    <rect x="426" y="144" width="239" height="103" rx="9" fill="#d5bc98" />
    <rect x="432" y="149" width="227" height="91" rx="5" fill="#fff2d6" />
    <path d="M442 162h207" stroke="#ead5ad" strokeWidth="2" />
    <rect x="427" y="190" width="236" height="8" rx="3" fill="url(#k-oak)" />
    <path d="M440 247v23l26-23m178 0v23l-26-23" fill="#bd946d" />
    <rect x="422" y="238" width="247" height="11" rx="4" fill="url(#k-oak)" />
    <path d="M428 239h235" stroke="#f2d8af" strokeWidth="2" />
    <ellipse cx="359" cy="474" rx="131" ry="7" fill="#786854" opacity=".15" />
    <path d="M239 447h12v26h-12Zm227 0h12v26h-12Z" fill="#a68665" />
    <rect x="229" y="437" width="258" height="12" rx="4" fill="url(#k-oak)" />
    <path d="M234 439h247" stroke="#f2d8af" strokeWidth="2" strokeLinecap="round" />
  </>
}

function BreakfastIsland({ outside }: { outside: OutsideConditions }) {
  return <>
    <path d="M673 237V151a68 68 0 0 1 136 0v86Z" fill="#fff4dd" stroke="#bb9773" strokeWidth="4" />
    <g clipPath="url(#k-window)">
      <WeatherWindow x={680} y={90} width={122} height={142} conditions={outside} />
      <path d="M741 87v145m-62-71h124" stroke="#fff4dd" strokeWidth="5" />
    </g>
    <rect x="665" y="232" width="152" height="9" rx="3" fill="url(#k-oak)" />
    <HerbPot x={785} y={232} />

    <ellipse cx="680" cy="442" rx="178" ry="8" fill="#897764" opacity=".15" />
    <path d="M518 346h13l-3 92h-9Zm310 0h13l-2 92h-9Z" fill="#ac8462" />
    <path d="M522 407l8-8h297l8 8v8H522Z" fill="#bf9871" /><path d="M529 405h297" stroke="#dbb888" strokeWidth="3" />
    <rect x="515" y="344" width="326" height="21" rx="4" fill="#c79b70" /><path d="M527 358h304" stroke="#b88c64" strokeWidth="2" />
    <path d="M503 340l16-25h318l17 25Z" fill="#edcba2" /><rect x="503" y="339" width="351" height="10" rx="4" fill="url(#k-oak)" />
    <path d="M704 328h68l2 27q-4 5-8 0-4 5-8 0-4 5-8 0-4 5-8 0-4 5-8 0-4 5-8 0-4 5-8 0-4 5-8 0l-7 1Z" fill="url(#k-gingham)" />
  </>
}

export const SINK_CENTER_X = 1254
const SINK_WELL = 'M1143 295h227q7 0 4 6l-10 23q-3 7-13 7h-192q-10 0-13-7l-10-23q-3-6 7-6Z'

function WashStation() {
  return <>
    <rect x="1123" y="101" width="200" height="86" rx="4" fill="#c5a37f" /><rect x="1129" y="106" width="188" height="76" rx="3" fill="#f2e3c9" />
    {[1160, 1216, 1272].map((x, i) => <g key={x}><circle cx={x} cy="148" r="23" fill="#fff7de" stroke="#c8b094" strokeWidth="2" />
      <circle cx={x} cy="148" r="17" fill="none" stroke={i === 1 ? '#c99376' : '#93aa94'} strokeWidth="2" />
      <path d={`M${x - 6} 155q-2-14 12-18 2 14-12 18Z`} fill={i === 1 ? '#d9ac8c' : '#b2c1a0'} /></g>)}
    <path d="M1128 165h190" stroke="#bda27e" strokeWidth="4" /><rect x="1117" y="180" width="213" height="8" rx="3" fill="url(#k-oak)" />
    <path d="M1125 231v15l15-15m184 0v15l15-15" fill="#b99777" />
    <rect x="1106" y="228" width="254" height="8" rx="4" fill="url(#k-oak)" stroke="#bc9a78" strokeWidth="1.5" />

    <rect x="1101" y="299" width="363" height="110" rx="5" fill="#839c8b" /><path d="M1109 409h347v5h-347Z" fill="#777667" />
    <CabinetDoor x={1110} width={78} /><CabinetDoor x={1195} width={87} /><CabinetDoor x={1289} width={78} /><CabinetDoor x={1374} width={81} />
    <rect x="1095" y="295" width="374" height="13" rx="4" fill="#bd9b7c" /><rect x="1095" y="292" width="374" height="8" rx="4" fill="#f6e2c6" />
    <path d="M1140 289h234q12 0 10 9l-11 28q-4 12-18 12h-197q-14 0-19-12l-10-28q-3-9 11-9Z" fill="#fff5df" stroke="#b1bcae" strokeWidth="2" />
    <path data-sink-well="" d={SINK_WELL} fill="#9dbbb1" stroke="#809c93" strokeWidth="2" />
    <path d="M1144 297h226l-8 20q-3-6-12-6h-189q-10 0-13 6Z" fill="#8faea5" />
    <ellipse cx="1254" cy="323" rx="10" ry="3" fill="#6f9188" stroke="#cdded0" strokeWidth="1.5" />
    <path d="M1288 291v-29q0-15-17-15t-17 15v6" fill="none" stroke="#ac8b61" strokeWidth="8" strokeLinecap="round" />
    <path d="M1286 263q0-13-15-13t-15 13" fill="none" stroke="#dfc69e" strokeWidth="2.5" strokeLinecap="round" />
    <path data-faucet-spout="" d="M1250 269h8" stroke="#957752" strokeWidth="4" strokeLinecap="round" />
    <path className="kitchen-faucet-handle" d="M1288 287v-8h12" fill="none" stroke="#b9996e" strokeWidth="4" strokeLinecap="round" />
    <g transform="translate(39 0)">
      <ellipse cx="1371" cy="293" rx="24" ry="4.5" fill="#ba977a" opacity=".45" />
      <path d="M1349 286h44l-4 7h-36Z" fill="#e5d0b3" stroke="#a9866d" strokeWidth="1.5" />
      <ellipse cx="1371" cy="286" rx="22" ry="5" fill="#fff0d6" stroke="#b6987c" strokeWidth="1.5" />
    </g>
    <path d="M1398 318h47" stroke="#977f63" strokeWidth="4" strokeLinecap="round" /><path d="M1402 316h32l3 55q-14 5-33 0Z" fill="url(#k-gingham)" />
    <HerbPot x={1451} y={291} color="#dfa377" />

    <rect x="1365" y="103" width="92" height="110" rx="3" fill="#b99371" /><rect x="1371" y="109" width="80" height="98" fill="#fff1d9" />
    <path d="M1389 176q14-4 28-35" fill="none" stroke="#859879" strokeWidth="3" />
    <path d="M1405 157q-16-2-15-15 14 2 15 15Zm9-12q0-15 15-17-1 13-15 17Z" fill="#94aa84" />
    <circle cx="1412" cy="164" r="9" fill="#db9b68" /><circle cx="1397" cy="174" r="8" fill="#edb87b" />
    <path d="M1395 191h32" stroke="#d0b894" strokeWidth="2" />
  </>
}

export function KitchenSink({ running, panPositions, onToggle }: { running: boolean; panPositions: readonly number[]; onToggle: () => void }) {
  const tap = useTouchTap(onToggle)
  const panUnderSpout = panPositions.includes(SINK_CENTER_X)
  const splashY = panUnderSpout ? 316 : 322
  const rippleWidth = panUnderSpout ? 13 : 26
  return <>
    {running && <svg className="kitchen-sink-water" viewBox="0 0 1520 520" aria-hidden="true">
      <defs><clipPath id="k-sink-splash"><path d={SINK_WELL} /></clipPath></defs>
      <g clipPath="url(#k-sink-splash)">
        <ellipse cx={SINK_CENTER_X} cy="326" rx="108" ry="8" fill="#bce1de" opacity=".25" />
        <ellipse cx={SINK_CENTER_X} cy={splashY} rx={rippleWidth - 2} ry="5" fill="#bce1de" opacity=".73" />
        <ellipse className="sink-ripple" cx={SINK_CENTER_X} cy={splashY} rx={rippleWidth} ry="5" fill="none" stroke="#f0fff4" strokeWidth="1.5" />
        <ellipse className="sink-ripple sink-ripple-late" cx={SINK_CENTER_X} cy={splashY} rx={rippleWidth - 2} ry="5" fill="none" stroke="#a5d5dc" strokeWidth="1.5" />
        {panPositions.filter(x => x !== SINK_CENTER_X).map(x => <ellipse key={x} className="sink-ripple" cx={x} cy="325" rx="22" ry="4"
          fill="none" stroke="#e2f6ef" strokeWidth="1.5" style={{ animationDelay: `${Math.abs(x - SINK_CENTER_X) / 210}s` }} />)}
        {[-8, 6, 10].map((x, index) => <circle key={x} className="sink-drop" cx={SINK_CENTER_X + x} cy={splashY - 3} r="2"
          fill="#d4fbf6" style={{ animationDelay: `${-.28 * index}s` }} />)}
      </g>
      <path data-sink-stream="" d={`M${SINK_CENTER_X} 271q-1 18 0 ${splashY - 271}`} fill="none" stroke="#90cdd8" strokeWidth="6" strokeLinecap="round" />
      <path className="sink-stream-shine" d={`M${SINK_CENTER_X} 272q-1 18 0 ${splashY - 273}`} fill="none" stroke="#e7ffff" strokeWidth="2" strokeLinecap="round" strokeDasharray="6 9" />
    </svg>}
    <button type="button" className="kitchen-faucet" aria-label="Kitchen faucet" aria-pressed={running} {...tap} />
  </>
}

// Drawn in the stock overlay's 1520 x 520 coordinates; shelf and island tops meet the bases in KitchenItems.
export function KitchenRoom({ outside }: { outside: OutsideConditions }) {
  return <>
    <defs>
      <linearGradient id="k-wall" x2="0" y2="1"><stop stopColor="#f4e4cb" /><stop offset="1" stopColor="#fff3db" /></linearGradient>
      <linearGradient id="k-oak" x2="0" y2="1"><stop stopColor="#d8b287" /><stop offset=".45" stopColor="#cba078" /><stop offset="1" stopColor="#b28b68" /></linearGradient>
      <pattern id="k-tiles" width="68" height="40" patternUnits="userSpaceOnUse"><rect width="68" height="40" fill="#eee7d7" />
        <path d="M0 0h68M0 20h68M34 0v20M0 20v20" fill="none" stroke="#fff8e9" strokeWidth="2" /></pattern>
      <pattern id="k-floor" width="136" height="42" patternUnits="userSpaceOnUse"><rect width="136" height="42" fill="#e5d7c2" /><path d="m0 21 68-21 68 21-68 21Z" fill="#d7c7b1" /></pattern>
      <pattern id="k-gingham" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff2db" /><path d="M2 0v8M0 2h8" stroke="#d9967e" strokeWidth="4" opacity=".62" /></pattern>
      <clipPath id="k-window"><path d="M680 232v-81a61 61 0 0 1 122 0v81Z" /></clipPath>
    </defs>
    <rect width="1520" height="415" fill="url(#k-wall)" />
    <rect y="205" width="1520" height="111" fill="url(#k-tiles)" /><path d="M0 203h1520M0 317h1520" stroke="#ddc9aa" strokeWidth="4" />
    <rect y="411" width="1520" height="109" fill="url(#k-floor)" /><path d="M0 407h1520" stroke="#c0ab91" strokeWidth="8" />
    <ellipse cx="1268" cy="461" rx="184" ry="17" fill="#c99f85" /><ellipse cx="1268" cy="461" rx="167" ry="12" fill="none" stroke="#ead2b1" strokeWidth="2" />
    <path d="M1128 461h280" stroke="#b78e75" strokeWidth="2" strokeDasharray="4 4" />
    <StoveCorner /><ColdStorageArt /><WashStation /><BreakfastIsland outside={outside} />
  </>
}
