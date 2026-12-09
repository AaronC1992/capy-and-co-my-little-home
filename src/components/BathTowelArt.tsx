import type { BathTowelArea, BathTowelId } from '../game/bath'
import { useTouchTap } from './useTouchTap'

const FABRIC = {
  peach: { fill: '#e6ac99', edge: '#bd8375', fold: '#cc9183', stripe: '#fff0d6' },
  mint: { fill: '#b5caba', edge: '#819f8e', fold: '#98b3a2', stripe: '#f8efd9' },
}

export function HangingTowelArt({ id }: { id: BathTowelId }) {
  const { fill, edge, fold, stripe } = FABRIC[id]
  return <svg viewBox="0 0 62 103" aria-hidden="true">
    <path d="M1 3q30-4 60 0v96q-11 5-26 1-15 4-34 0Z" fill={fill} stroke={edge} strokeWidth="1.6" />
    <path d="M7 8v82m46-81v84M13 8v61" stroke={fold} strokeWidth="2.5" strokeLinecap="round" />
    <path d="M3 82q30 3 56-1M3 91q30 3 56-1" fill="none" stroke={stripe} strokeWidth="3" />
  </svg>
}

export function WornTowelArt({ id, area, onTakeOff }: { id: BathTowelId; area: BathTowelArea; onTakeOff?: () => void }) {
  const { fill, edge, fold, stripe } = FABRIC[id]
  const hair = area === 'hair'
  const tap = useTouchTap<SVGGElement>(() => onTakeOff?.())
  return <g className="worn-bath-towel" data-worn-towel={area}>
    {hair ? <>
      <path d="M153 224q-20-24-9-47 1-37 37-57 39-24 98-17 47 2 65 36 29 20 9 78l-10 22q-54-10-99-5-59 7-91-10Z"
        fill={fill} stroke={edge} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M150 177q29 20 71 25 49 6 102-24 16-10 20-30m-188 60q38 17 92 17 50 1 98-23m-151-75q-23 19-19 37"
        fill="none" stroke={fold} strokeWidth="5" strokeLinecap="round" />
      <path d="M158 184q30 23 83 23 45 0 90-28M172 143q20-24 53-28" fill="none" stroke={stripe} strokeWidth="4" strokeLinecap="round" />
    </> : <>
      <path d="M152 352q24-22 47-15 50 13 123 0 21-4 28 20l14 87q-2 26-95 30-68 4-128-15-11-4-9-14Z"
        fill={fill} stroke={edge} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M148 429q68 25 144 4 22-6 39-18l2 44m-174-97q64 25 162 3-18 18-42 21"
        fill="none" stroke={fold} strokeWidth="5" strokeLinecap="round" />
      <path d="M145 448q74 29 188 6m-191 1q72 28 183 8" fill="none" stroke={stripe} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M230 369q39 2 70-7l-13 46q-28 12-60 7Z" fill={fill} stroke={edge} strokeWidth="3" strokeLinejoin="round" />
      <path d="M239 378q24 3 44-4" fill="none" stroke={stripe} strokeWidth="3.5" strokeLinecap="round" />
    </>}
    <g className="bath-towel-tie" transform={hair ? 'translate(246 138)' : 'translate(311 397)'}
      role={onTakeOff ? 'button' : undefined} tabIndex={onTakeOff ? 0 : undefined}
      aria-label={onTakeOff ? hair ? 'Take off the hair towel' : 'Take off the body towel' : undefined}
      {...(onTakeOff && tap)}
      onPointerDown={onTakeOff && (event => { event.stopPropagation(); tap.onPointerDown?.(event) })}
      onClick={onTakeOff && (event => { event.stopPropagation(); tap.onClick?.(event) })}
      onKeyDown={onTakeOff && (event => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        event.stopPropagation()
        onTakeOff()
      })}>
      <ellipse rx="35" ry="23" fill="transparent" />
      <path d="M-3-3Q-22-23-29-14-39 8-21 13-11 15-2 6 7 15 20 14 37 11 30-11 22-22 3-4Z"
        fill={fill} stroke={edge} strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M-7-1-22-7m29 6 16-8" stroke={stripe} strokeWidth="3.5" strokeLinecap="round" />
      <rect x="-9" y="-9" width="18" height="19" rx="6" fill={fold} stroke={edge} strokeWidth="2.8" />
    </g>
  </g>
}
