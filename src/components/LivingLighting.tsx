import { useId } from 'react'
import type { LampId } from '../game/home'

const LIGHT_POOLS = [
  { id: 'floor', cx: 328, cy: 245, rx: 325, ry: 249 },
  { id: 'side-table', cx: 1132, cy: 312, rx: 243, ry: 208 },
  { id: 'fire', cx: 1320, cy: 361, rx: 314, ry: 212 },
] as const

export function LivingLighting({ closed, fireplaceOn, lampsOff = [] }: {
  closed: boolean; fireplaceOn: boolean; lampsOff?: readonly LampId[]
}) {
  const id = useId().replace(/:/g, '')
  const pools = LIGHT_POOLS.map(({ id, ...ellipse }) => ({
    id, ellipse, lit: id === 'fire' ? fireplaceOn : !lampsOff.includes(id),
  }))

  return <svg className="living-room-lighting" data-curtains-closed={closed} viewBox="0 0 1520 520" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={`${id}-falloff`}>
        <stop stopColor="#000" stopOpacity=".98" />
        <stop offset=".38" stopColor="#000" stopOpacity=".72" />
        <stop offset=".71" stopColor="#000" stopOpacity=".26" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-lamp`}>
        <stop stopColor="#ffe7a3" stopOpacity=".28" /><stop offset="1" stopColor="#ffe7a3" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-fire`}>
        <stop stopColor="#ffc176" stopOpacity=".4" /><stop offset=".47" stopColor="#f3a15d" stopOpacity=".24" />
        <stop offset="1" stopColor="#ed9a5e" stopOpacity="0" />
      </radialGradient>
      <mask id={`${id}-shadow`} maskUnits="userSpaceOnUse" x="0" y="0" width="1520" height="520">
        <rect width="1520" height="520" fill="#fff" />
        {pools.map(pool => <ellipse key={pool.id} {...pool.ellipse} className="living-light-source"
          data-lit={pool.lit} fill={`url(#${id}-falloff)`} />)}
      </mask>
    </defs>
    <rect width="1520" height="520" fill="#282338" fillOpacity=".82" mask={`url(#${id}-shadow)`} />
    {pools.map(pool => <ellipse key={pool.id} {...pool.ellipse} data-light-source={pool.id} data-lit={pool.lit}
      className="living-light-source" fill={`url(#${id}-${pool.id === 'fire' ? 'fire' : 'lamp'})`} />)}
  </svg>
}
