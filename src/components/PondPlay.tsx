import { useState } from 'react'
import type { CSSProperties } from 'react'
import { PlayTarget, SingleSurprise, useMoment } from './DiscoveryPlay'
import type { Discover, PlayBox } from './DiscoveryPlay'

const FROG_TRIP = 3900
const LILY_PADS = [
  { box: [44, 350, 61, 54], label: 'Tap the twitching lily pad', water: [76, 381], bank: [108, 480] },
  { box: [310, 356, 65, 54], label: 'Tap the right lily pad', water: [339, 385], bank: [413, 443] },
] as const satisfies readonly { box: PlayBox; label: string; water: readonly [number, number]; bank: readonly [number, number] }[]
type LilyPad = typeof LILY_PADS[number]

function PondFrog({ pad }: { pad: LilyPad }) {
  const [x, y] = pad.water
  const [bankX, bankY] = pad.bank
  const timing = { '--frog-time': `${FROG_TRIP}ms`, '--frog-x': `${bankX - x}px`, '--frog-y': `${bankY - y}px` } as CSSProperties
  return <svg className="discovery-overlay pond-frog-scene" viewBox="0 0 1520 520" style={timing} aria-hidden="true">
    <g transform={`translate(${x} ${y})`}>
      {[false, true].map(returning => <g key={returning ? 'in' : 'out'} className={`pond-frog-splash ${returning ? 'pond-frog-splash-return' : ''}`}>
        <ellipse rx="26" ry="7" fill="none" stroke="#dbf4de" strokeWidth="2" />
        <path d="M-21-4q-13-7-12-14 8 0 12 14ZM21-4q13-7 12-14-8 0-12 14ZM-2-10q-5-9 0-14 5 5 0 14Z" fill="#e4f6df" />
        <circle cx="-13" cy="-14" r="2" fill="#e4f6df" /><circle cx="15" cy="-15" r="2" fill="#e4f6df" />
      </g>)}
    </g>
    <ellipse className="pond-frog-shadow" cx={bankX} cy={bankY + 1} rx="24" ry="5" fill="#737a50" />
    <g transform={`translate(${x} ${y})`}>
      <g className="pond-frog-trip" data-pond-frog="">
        <g stroke="#648359" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M-10-12q-20-9-16 7 1 6 18 5m18-12q20-9 16 7-1 6-18 5" fill="#82a674" />
          <path d="M-20-21q0-7 5-11 0-10 8-9 6 0 7 7 3-7 9-7 8 0 8 9 5 5 4 13-2 15-21 16-20 0-20-18Z" fill="#a3be7c" />
          <ellipse className="pond-frog-throat" cy="-10" rx="11" ry="7" fill="#f4dfa3" stroke="#a7aa75" strokeWidth="1.1" />
          <path d="M-9-19q9 6 18 0" stroke="#5d7653" fill="none" strokeLinecap="round" />
          <path d="M-13-10q-5 3-3 9h10m13-9q5 3 4 9h9" fill="#b0c786" strokeLinecap="round" />
        </g>
        <g className="pond-frog-eyes" fill="#4c5b44"><circle cx="-7" cy="-31" r="2.3" /><circle cx="8" cy="-31" r="2.3" /></g>
        <g fill="#e4ac90"><ellipse cx="-12" cy="-21" rx="3.1" ry="1.8" /><ellipse cx="13" cy="-21" rx="3.1" ry="1.8" /></g>
        <path className="pond-frog-wave" d="M12-12q8-7 9-17m0 0-2-5m2 5 4-4" fill="none" stroke="#648359" strokeWidth="3.1" strokeLinecap="round" />
      </g>
    </g>
  </svg>
}

export function PondPlay({ discover }: { discover: Discover }) {
  const moment = useMoment()
  const [selectedPad, setSelectedPad] = useState<LilyPad>(LILY_PADS[0])
  return <>
    {LILY_PADS.map(pad => <PlayTarget key={pad.label} box={pad.box} label={pad.label} onTap={() => {
      setSelectedPad(pad)
      moment.play(FROG_TRIP)
      discover('frog', 'ribbit')
    }} />)}
    {moment.beat !== null && <PondFrog key={moment.beat} pad={selectedPad} />}
    <SingleSurprise id="fish" label="Tap the shadow in the pond" box={[238, 402, 55, 43]} effectBox={[237, 386, 59, 56]}
      motion="hop" travel={60} discover={discover} sound="wash"><span className="fish-shadow" /></SingleSurprise>
  </>
}
