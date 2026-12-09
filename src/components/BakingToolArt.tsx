import type { BakingTool, CookieCutter } from '../game/bakingTools'

const OUTLINES: Record<CookieCutter | 'round' | 'heart', string> = {
  round: 'M0-13C8-13 14-8 14 0S8 13 0 13-14 8-14 0-8-13 0-13Z',
  star: 'M0-15 4-6 14-5 7 2 9 12 0 7-9 12-7 2-14-5-4-6Z',
  flower: 'M0-8C-3-21 11-16 8-6 20-10 20 5 9 4 17 14 3 20 0 9-4 20-17 14-9 4-20 5-20-10-8-6-11-16 3-21 0-8Z',
  paw: 'M0-9C1-17 9-17 9-8 15-14 21-5 14 0 11 3 10 2 12 6 16 15 7 17 0 12-7 17-16 15-12 6-10 2-11 3-14 0-21-5-15-14-9-8-9-17-1-17 0-9Z',
  moon: 'M9-14C-1-12-6-4-2 3 1 9 8 9 14 5 10 15-3 17-10 10-22-2-8-19 9-14Z',
  heart: 'M0-7C-8-18-19-7-12 2-9 6-5 9 0 13 5 9 9 6 12 2 19-7 8-18 0-7Z',
}

export function CookieOutline({ shape, fill, stroke, width = 1.6 }: {
  shape: keyof typeof OUTLINES; fill: string; stroke: string; width?: number
}) {
  return <path d={OUTLINES[shape]} fill={fill} stroke={stroke} strokeWidth={width} strokeLinejoin="round" />
}

export function SunStamp({ color = '#aa704c' }: { color?: string }) {
  return <g fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round">
    <circle r="4.3" /><path d="M0-8v-1.5m0 17.5v1.5M-8 0h-1.5m17.5 0h1.5m-15-5.5-1-1m11.5 11.5 1 1m-11.5 0 1-1m10.5-10.5 1-1" />
  </g>
}

export function BakingToolArt({ tool }: { tool: BakingTool }) {
  return <svg viewBox="-22 -24 44 48" aria-hidden="true">
    <ellipse cy="19" rx="16" ry="3" fill="#81634e" opacity=".18" />
    {tool === 'muffin-stamp' ? <>
      <rect x="-5" y="-18" width="10" height="16" rx="5" fill="#d6a379" stroke="#916b53" strokeWidth="1.5" />
      <path d="M-15 6h30v5c0 8-30 8-30 0Z" fill="#d0a663" stroke="#917451" strokeWidth="1.4" />
      <ellipse cy="5" rx="15" ry="10" fill="#f4d59d" stroke="#917451" strokeWidth="1.6" />
      <g transform="translate(0 5) scale(1 .64)"><SunStamp color="#a38158" /></g>
    </> : <>
      <g transform="translate(0 3)"><CookieOutline shape={tool} fill="none" stroke="#748a86" width={5.8} /></g>
      <CookieOutline shape={tool} fill="none" stroke="#adbfbd" width={5.6} />
      <CookieOutline shape={tool} fill="none" stroke="#f6fcf5" width={2} />
    </>}
  </svg>
}
