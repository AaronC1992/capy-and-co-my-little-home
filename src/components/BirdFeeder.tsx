import type { OutsideConditions } from '../game/weather'
import { fairOutside } from '../game/weather'
import { playArea, PlayTarget, useMoment } from './DiscoveryPlay'
import type { Discover } from './DiscoveryPlay'

const POST_X = 1266
const FEEDER = [POST_X - 54, 181, 69, 88] as const
const VISIT_TIME = 5200

function FeederArt({ fed }: { fed: boolean }) {
  return <svg viewBox="0 0 69 88" aria-hidden="true">
    <path d="M34 1v8L15 25m19-16 19 16" fill="none" stroke="#879183" strokeWidth="2" strokeLinecap="round" />
    <path d="M20 34v38h29V34Z" fill="#bc9c73" stroke="#886950" strokeWidth="2" />
    <path d="M24 38h21v32H24Z" fill="#dce2ca" stroke="#917b62" strokeWidth="1.4" />
    <path d="M27 43v19" stroke="#f6f0d7" strokeWidth="2" strokeLinecap="round" />
    {fed && <path d="M25 61q10-5 19 0v9H25Z" fill="#cfa367" />}
    <path d="M9 36 30 19q4-3 9 0l22 17-6 5-21-13-21 13Z" fill="#a77d61" stroke="#89624d" strokeWidth="2" strokeLinejoin="round" />
    <path d="m18 34 16-12 17 12m-25-4 8-6 8 6" fill="none" stroke="#d7ae86" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M16 69h39l5 5-5 7H16l-5-7Z" fill="#c99d70" stroke="#866649" strokeWidth="2" strokeLinejoin="round" />
    <path d="M13 74h44v6H13Z" fill="#deb78b" stroke="#987455" strokeWidth="1.5" />
    {fed && <path d="M24 72h.1m5-1h.1m7 1h.1m4-1h.1m5 1h.1" stroke="#9e794e" strokeWidth="2.8" strokeLinecap="round" />}
    <path d="M48 79h13" stroke="#866649" strokeWidth="3" strokeLinecap="round" />
  </svg>
}

function VisitingBird({ nocturnal }: { nocturnal: boolean }) {
  const cap = nocturnal ? '#a28778' : '#667d80'
  const wing = nocturnal ? '#ad8973' : '#81999a'
  const chest = nocturnal ? '#e0c4a1' : '#e4c9a8'
  return <svg className="discovery-overlay" viewBox="0 0 1520 520" aria-hidden="true">
    <g transform={`translate(${FEEDER[0] + 54} ${FEEDER[1] + 79})`}>
      <g className="feeder-bird-flight">
        <path className="feeder-bird-feet" d="M-3-4v4h-5m13-4v4H0" fill="none" stroke="#8f7057" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M8-17q10-1 19-7l-5 12-12 2" fill={cap} stroke="#6d7570" strokeWidth="1.7" strokeLinejoin="round" />
        <ellipse cx="1" cy="-14" rx="14" ry="11" fill={chest} stroke="#8e8070" strokeWidth="1.7" />
        <path d="M3-22q9-1 13 5-5 8-16 8-3-3 3-13Z" fill={wing} stroke="#697a75" strokeWidth="1.4" />
        <path d="M5-14q4 1 7-2m-11 5 4 1" fill="none" stroke="#b3bab0" strokeWidth="1.2" strokeLinecap="round" />
        <g className="feeder-bird-head">
          <path d={nocturnal ? 'M-22-24v-13l8 5h10l7-5v13c0 8-6 12-13 12s-12-5-12-12Z'
            : 'M-23-24c0-8 6-12 13-12 8 0 13 6 13 13 0 6-5 10-12 10-8 0-14-4-14-11Z'} fill={cap} stroke="#6d7570" strokeWidth="1.7" />
          {nocturnal ? <>
            <path d="M-20-25q0-7 6-7l4 4 4-4q7 0 7 7-1 8-11 8t-10-8Z" fill="#f2dcb4" />
            <path d="m-13-24 3-1 3 1-3 4Z" fill="#bc8959" />
            <circle cx="-15" cy="-26" r="2.1" fill="#514b45" /><circle cx="-5" cy="-26" r="2.1" fill="#514b45" />
          </> : <>
            <path d="M-21-21q7-7 15 1-2 5-8 5-5 0-7-6Z" fill="#f8e9cf" />
            <path d="m-21-25-8 4 8 3Z" fill="#c09569" stroke="#8f7257" strokeWidth="1.3" strokeLinejoin="round" />
            <circle cx="-15" cy="-26" r="2.3" fill="#414e4d" /><circle cx="-15.5" cy="-26.7" r=".7" fill="#fff5e4" />
          </>}
        </g>
        <g className="feeder-flight-wings">
          <path className="feeder-flapping-wing" d="M4-17Q5-30 21-41q-1 18-11 25Z" fill={wing} stroke="#697a75" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      </g>
    </g>
  </svg>
}

export function BirdFeeder({ outside, discover }: { outside: OutsideConditions; discover: Discover }) {
  const visit = useMoment()
  const available = fairOutside(outside)
  const feeding = available && visit.beat !== null
  return <>
    <svg className="discovery-overlay" viewBox="0 0 1520 520" aria-hidden="true">
      <g transform={`translate(${POST_X} 0)`}>
        <ellipse cy="386" rx="15" ry="4.5" fill="#788c66" opacity=".3" />
        <path d="M0 385V178c0-24-28-22-28-3q0 7 8 8" fill="none" stroke="#69786a" strokeWidth="5" strokeLinecap="round" />
        <path d="M-1 378V178c0-20-21-20-25-8" fill="none" stroke="#a2a995" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
    {available ? <PlayTarget box={FEEDER} label="Fill the bird feeder" onTap={() => {
      if (feeding) return
      visit.play(VISIT_TIME)
      discover('feeder', 'chime')
    }}><FeederArt fed={feeding} /></PlayTarget>
      : <div className="discovery-absolute bird-feeder-sheltered" style={playArea(FEEDER)} aria-hidden="true"><FeederArt fed={false} /></div>}
    {feeding && <VisitingBird key={visit.beat} nocturnal={outside.phase === 'night'} />}
  </>
}
