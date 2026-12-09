import { PUPPET_LABELS } from '../game/sockPuppets'
import type { PuppetHand, PuppetHands, SockPuppet } from '../game/sockPuppets'
import { useTouchTap } from './useTouchTap'

const FABRIC = {
  bunny: { sock: '#e6b2c4', edge: '#aa7890', cuff: '#d396ae', patch: '#ffe3dd', cheek: '#f0a4ae', seam: '#fff0e7' },
  bear: { sock: '#c7a47a', edge: '#926f56', cuff: '#af8967', patch: '#f4dcb3', cheek: '#da9f80', seam: '#fff0d9' },
}

export interface PuppetAppearance {
  hands: PuppetHands
  targets: boolean
  onTakeOff?: (puppet: SockPuppet) => void
}

export function SockPuppetArt({ kind }: { kind: SockPuppet }) {
  const { sock, edge, cuff, patch, cheek, seam } = FABRIC[kind]
  return <g stroke={edge} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
    {kind === 'bunny'
      ? <><path d="M-17-31q-13-21-7-27 7-5 15 8l7 16Zm16-6q-3-24 5-24 10 0 11 23Z" fill={sock} />
        <path d="m-19-51 9 16m17-18 2 14" stroke={patch} strokeWidth="3.5" /></>
      : <><circle cx="-17" cy="-36" r="10" fill={cuff} /><circle cx="11" cy="-39" r="10" fill={cuff} />
        <path d="M-22-36q3-6 9-2m20-1q3-5 8-2" stroke={patch} fill="none" strokeWidth="3" /></>}
    <path d="M-17 34q-5-13-4-28-11-13-7-29 5-18 24-20 17-2 28 9 11 14 2 23 6 7 3 15-4 11-19 10-2 9 2 20Z" fill={sock} />
    <path d="M-15-12q9-12 24-11 15 0 21 11 2 8-13 11-17 3-32-11Z" fill={patch} />
    <path className="sock-puppet-mouth" d="M-8-8q16 2 30-6-2 11-10 12-10 2-20-6Z" fill="#865c69" stroke="none" />
    <path d="M13-17q4-5 9-2 0 5-6 6Z" fill={cuff} />
    <circle cx="-11" cy="-26" r="3.4" fill="#634955" stroke={seam} strokeWidth="1.2" />
    <circle cx="8" cy="-29" r="3.4" fill="#634955" stroke={seam} strokeWidth="1.2" />
    <ellipse cx="-17" cy="-15" rx="4" ry="2.8" fill={cheek} stroke="none" />
    <path d="M-20 5q3 14 5 19m-7-41q-2-9 3-15m5 45 2 5m16 3 1 4" fill="none" stroke={seam} strokeWidth="1.6" strokeDasharray="2 3" />
    <path d="M-19 26q14 4 32 0l3 12q-15 5-34 0Z" fill={cuff} />
    <path d="m-12 29 2 10m5-10 2 11m6-11 2 10m5-11 3 10" fill="none" stroke={seam} strokeWidth="1.4" opacity=".8" />
  </g>
}

export function SockPuppetIcon({ kind }: { kind: SockPuppet }) {
  return <svg viewBox="-37 -65 74 110" aria-hidden="true"><SockPuppetArt kind={kind} /></svg>
}

function PuppetPaw({ kind, hand, fur, light, onTakeOff }: {
  kind: SockPuppet; hand: PuppetHand; fur: string; light: string; onTakeOff?: () => void
}) {
  const tap = useTouchTap<SVGGElement>(() => onTakeOff?.())
  return <g transform={hand === 'left' ? 'translate(177 358)' : 'translate(323 358) scale(-1 1)'}>
    <g className="sock-puppet-arm" data-puppet-hand={hand} data-worn-puppet={kind}>
      <path d="M1-2q-15 1-20 22l-13 24q-5 13 7 19 14 5 22-10L9 20Q14 1 1-2Z" fill={fur} stroke="#89664e" strokeWidth="3.2" />
      <path d="M-8 9q-6 10-11 25" fill="none" stroke={light} strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(-26 24) scale(.83)">
        <g className="worn-sock-puppet" role={onTakeOff ? 'button' : undefined} tabIndex={onTakeOff ? 0 : undefined}
          aria-label={onTakeOff ? `Take off the ${PUPPET_LABELS[kind].toLowerCase()}` : undefined}
          {...(onTakeOff && tap)}
          onPointerDown={onTakeOff && (event => { event.stopPropagation(); tap.onPointerDown?.(event) })}
          onClick={onTakeOff && (event => { event.stopPropagation(); tap.onClick?.(event) })}
          onKeyDown={onTakeOff && (event => {
            if (event.key !== 'Enter' && event.key !== ' ') return
            event.preventDefault()
            event.stopPropagation()
            onTakeOff()
          })}>
          <SockPuppetArt kind={kind} />
        </g>
      </g>
    </g>
  </g>
}

export function PuppetPlay({ hands, targets, fur, light, onTakeOff }: PuppetAppearance & { fur: string; light: string }) {
  const { left, right } = hands
  const routine = left && right ? 'duet' : left ?? right
  return <>
    {routine && <g key={`${left ?? ''}-${right ?? ''}`} data-puppet-routine={routine}>
      {left && <PuppetPaw kind={left} hand="left" fur={fur} light={light} onTakeOff={onTakeOff && (() => onTakeOff(left))} />}
      {right && <PuppetPaw kind={right} hand="right" fur={fur} light={light} onTakeOff={onTakeOff && (() => onTakeOff(right))} />}
    </g>}
    {targets && <g className="puppet-hand-targets" aria-hidden="true">
      <ellipse data-puppet-hand="left" data-drop-zone="puppet-hand" cx="156" cy="405" rx="43" ry="49" />
      <ellipse data-puppet-hand="right" data-drop-zone="puppet-hand" cx="344" cy="405" rx="43" ry="49" />
    </g>}
  </>
}
