import type { BathTap, BathTaps, BathTemperature } from '../game/bath'
import { PlayTarget } from './DiscoveryPlay'

const FIXTURE = { x: 480, y: 193 }
const FIXTURE_TRANSFORM = `translate(${FIXTURE.x} ${FIXTURE.y})`
const KNOB_Y = 57
const KNOBS = [
  { tap: 'hot', x: 21, color: '#d97563', shadow: '#9b534b', shine: '#ffc4a4', label: 'Hot water knob' },
  { tap: 'cold', x: 61, color: '#6cadd0', shadow: '#4c7f9d', shine: '#c5ecf4', label: 'Cold water knob' },
] as const
const WATER_COLORS = { cold: '#85ccea', warm: '#8ed3ca', hot: '#a5d9cc' }

export function BathtubFaucet() {
  return <g transform={FIXTURE_TRANSFORM}>
    <rect y="40" width="82" height="34" rx="17" fill="#bb9c70" stroke="#9e845c" strokeWidth="1.8" />
    <path d="M41 91V33q0-21 24-21 23 0 23 19v11" fill="none" stroke="#9e845c" strokeWidth="9" strokeLinecap="round" />
    <path d="M39 87V33q0-21 24-21 9 0 15 5" fill="none" stroke="#e1c18b" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="88" cy="42" rx="6.5" ry="3.5" fill="#bb9a6b" /><ellipse cx="88" cy="43" rx="4.4" ry="2" fill="#735d47" />
    {KNOBS.map(({ tap, x, color, shadow, shine }) => <g key={tap} transform={`translate(${x} ${KNOB_Y})`}>
      <circle r="16" fill="#dfc490" stroke="#a78961" strokeWidth="2" />
      <circle r="13" fill="#f1dbab" />
      <g className={`bath-knob-art bath-${tap}-art`}>
        <path d="M-4-12h8l3 5 5 3v8L7 7l-3 5h-8l-3-5-5-3v-8l5-3Z" fill={color} stroke={shadow} strokeWidth="1.6" strokeLinejoin="round" />
        <circle r="4.7" fill={shine} opacity=".82" /><path d="M-4-9h6" stroke={shine} strokeWidth="2" strokeLinecap="round" />
      </g>
    </g>)}
  </g>
}

export function BathtubControls({ taps, temperature, onTap }: {
  taps: BathTaps
  temperature: BathTemperature | null
  onTap: (tap: BathTap) => void
}) {
  return <>
    {temperature && <svg className="discovery-overlay" viewBox="0 0 1520 520" data-bath-flow="" data-bath-temperature={temperature} aria-hidden="true">
      <g transform={FIXTURE_TRANSFORM} fill="none">
        <path d="M88 45c-1 17 2 29 3 45" stroke={WATER_COLORS[temperature]} strokeWidth="8" strokeLinecap="round" />
        <path className="sink-stream-shine" d="M87 45c-1 17 2 29 3 45" stroke="#eafff7" strokeWidth="2.3" strokeLinecap="round" strokeDasharray="6 9" />
        <ellipse className="sink-ripple" cx="91" cy="91" rx="23" ry="5" stroke="#e5fff4" strokeWidth="1.6" />
        <ellipse className="sink-ripple sink-ripple-late" cx="91" cy="91" rx="23" ry="5" stroke="#e5fff4" strokeWidth="1.5" />
        <path className="bath-splash" d="M91 90q-3-8-9-7m10 7q5-7 10-5" stroke="#effff8" strokeWidth="2" strokeLinecap="round" />
        {taps.hot && <g opacity={temperature === 'warm' ? .6 : 1}>
          <path className="bath-steam" d="M99 79q7-6 0-12t1-11m11 24q6-5 1-10t1-11" stroke="#fff9e7" strokeWidth="3" strokeLinecap="round" />
        </g>}
      </g>
    </svg>}
    <PlayTarget box={[FIXTURE.x + 29, FIXTURE.y + 3, 69, 45]} label="Bath faucet" pressed={temperature !== null} onTap={() => onTap('faucet')} />
    {KNOBS.map(({ tap, x, label }) => <PlayTarget key={tap} box={[FIXTURE.x + x - 20, FIXTURE.y + KNOB_Y - 21, 40, 42]} label={label}
      className={`bath-${tap}-knob`} pressed={taps[tap]} onTap={() => onTap(tap)} />)}
  </>
}
