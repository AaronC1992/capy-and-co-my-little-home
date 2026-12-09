import { useId } from 'react'

const HOUR_MARKS = [
  { label: '12', x: 50, y: 67 },
  { label: '3', x: 67, y: 84 },
  { label: '6', x: 50, y: 101 },
  { label: '9', x: 33, y: 84 },
]

const CLOCK_CASE = 'M15 44 50 11 85 44v62l-8 8H23l-8-8Z'
const CLOCK_ROOF = 'M4 43 50 4l46 39-5 9L50 17 9 52Z'

export function CuckooClockArt({ time, chime = null }: { time?: Date; chime?: number | null }) {
  const id = useId()
  const minute = time?.getMinutes() ?? 10
  const hour = (time?.getHours() ?? 10) % 12
  return <g className="cuckoo-clock" stroke="none" strokeLinejoin="round">
    <defs>
      <linearGradient id={id + '-case'} x2="0" y2="1">
        <stop stopColor="#c79770" /><stop offset="1" stopColor="#a57355" />
      </linearGradient>
      <linearGradient id={id + '-brass'} x2="1" y2="1">
        <stop stopColor="#f4d9a1" /><stop offset=".57" stopColor="#dcb471" /><stop offset="1" stopColor="#b9884f" />
      </linearGradient>
    </defs>
    <g transform="translate(3 4)" fill="#7c5c49" opacity=".17">
      <path d={CLOCK_CASE} /><path d={CLOCK_ROOF} />
    </g>
    <g stroke="#8b6b53" strokeWidth="1.7" strokeLinecap="round">
      <path d="M28 106v27m44-27v18" strokeDasharray="2 2" />
      {[[28, 134], [72, 125]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>
        <path d="M0-2c7 1 7 12 0 17-7-5-7-16 0-17Z" fill="#9b7355" />
        <path d="m-4 2 4 3 4-3m-4 8 4-3m-8 0 4 3" fill="none" stroke="#d1ad83" strokeWidth="1.25" />
      </g>)}
    </g>
    <g transform="translate(50 109)">
      <g className="cuckoo-pendulum">
        <path d="M0 0v40" stroke="#a48155" strokeWidth="2.2" />
        <circle cy="42" r="9" fill={`url(#${id}-brass)`} stroke="#a27b4b" strokeWidth="1.5" />
        <path d="M-4 43q0-5 4-6" fill="none" stroke="#f9e1af" strokeWidth="1.45" strokeLinecap="round" />
      </g>
    </g>
    <path d={CLOCK_CASE} fill={`url(#${id}-case)`} stroke="#875b45" strokeWidth="2.3" />
    <path d="M21 48v54m8-55v53m40-53v53m10-52v54" stroke="#795640" strokeWidth="1" opacity=".33" />
    <path d="M14 105h72v6l-6 5H20l-6-5Z" fill="#8e6049" stroke="#744e3e" strokeWidth="1.6" />
    <path d="M17 107h66" stroke="#d0a07a" strokeWidth="1.45" />
    <path d={CLOCK_ROOF} fill="#825c4c" stroke="#684738" strokeWidth="2.3" />
    <path d="M9 45 50 10l41 35M14 37l4 5m6-14 4 5m6-14 4 5m24 0 4-5m6 14 4-5m6 14 4-5" stroke="#b88b71" strokeWidth="1.6" fill="none" />
    <circle cx="50" cy="83" r="27" fill="#815a44" stroke="#764e3c" strokeWidth="1.3" />
    <circle cx="50" cy="83" r="24" fill="#fbefd5" stroke={`url(#${id}-brass)`} strokeWidth="2.6" />
    <g fill="#705748">
      {HOUR_MARKS.map(({ label, x, y }) => <text key={label} x={x} y={y} textAnchor="middle" fontFamily="Georgia, serif" fontSize="7.4">{label}</text>)}
      {[1, 2, 4, 5, 7, 8, 10, 11].map(mark => <circle key={mark} cx="50" cy="64" r="1.05" transform={`rotate(${mark * 30} 50 83)`} />)}
    </g>
    <g stroke="#634c40" strokeLinecap="round">
      <path d="M50 85V74" strokeWidth="2.65" className="cuckoo-hour-hand" transform={`rotate(${hour * 30 + minute * .5} 50 83)`} />
      <path d="M50 86V70" strokeWidth="1.75" className="cuckoo-minute-hand" transform={`rotate(${minute * 6} 50 83)`} />
    </g>
    <circle cx="50" cy="83" r="2" fill="#bc9054" />
    <path d="M34 54V40a16 15 0 0 1 32 0v14Z" fill="#543a31" stroke="#714c39" strokeWidth="1.4" />
    <g key={chime} className={chime === null ? undefined : 'cuckoo-chiming'}>
      <g fill="#b98661" stroke="#76513d" strokeWidth="1.25">
        <g className="cuckoo-door cuckoo-door-left">
          <path d="M34 54V40q0-15 16-15v29Z" /><path d="M38 50V40q0-9 8-11v21Z" fill="#c99872" stroke="#a47656" />
          <circle cx="47.5" cy="44" r="1.4" fill="#f0cf92" stroke="none" />
        </g>
        <g className="cuckoo-door cuckoo-door-right">
          <path d="M50 25q16 0 16 15v14H50Z" /><path d="M54 29q8 2 8 11v10h-8Z" fill="#c99872" stroke="#a47656" />
          <circle cx="52.5" cy="44" r="1.4" fill="#f0cf92" stroke="none" />
        </g>
      </g>
      <g className="cuckoo-bird">
        <path d="m45 44-9-3 6 8Z" fill="#6f8b83" stroke="#4d665f" strokeWidth="1.05" />
        <path d="M41 47q2-6 10-7 0-6 6-7 7-1 8 6 0 9-7 13-10 4-17-5Z" fill="#86a39a" stroke="#4d665f" strokeWidth="1.05" />
        <path d="M57 50q-3-5 1-9 2-2 6-1-1 7-7 10Z" fill="#f2dbb3" />
        <path d="M44 46q6-4 11-2-4 6-11 2Z" fill="#5d8178" />
        <path className="cuckoo-beak" d="m64 38 6 2-6 2Z" fill="#eac275" stroke="#986d45" strokeWidth=".8" />
        <circle cx="60" cy="37.5" r="1.2" fill="#384942" />
      </g>
    </g>
    <path d="M31 54h38v4H31Z" fill="#9d6f52" stroke="#76513d" strokeWidth="1.1" />
    <path d="M22 74q-6-6 0-13 5 7 0 13Zm56 0q6-6 0-13-5 7 0 13Z" fill="#a8af87" stroke="#798362" strokeWidth="1.15" />
  </g>
}
