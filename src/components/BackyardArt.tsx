import type { BackyardHolding } from '../game/backyard'
import { flowerGrownAt, flowerKind, flowerWilted, GARDEN_FLOWERS } from '../game/garden'
import type { CutFlower, FlowerId } from '../game/garden'
import type { Spot } from '../game/model'
import { GardenFlower } from './BackyardRoom'

export function FlowerHead({ flower }: { flower: FlowerId }) {
  const { shape, petal, center } = GARDEN_FLOWERS[flower]
  switch (shape) {
    case 'daisy':
      return <GardenFlower petal={petal} center={center} />
    case 'tulip':
      return <g stroke={center} strokeWidth="1.4" strokeLinejoin="round">
        <path d="M-10-8q4 0 6 5l4-9 5 9q1-4 5-6C13 4 7 9 0 9S-12 4-10-8Z" fill={petal} />
        <path d="M-8-4Q-2 6 5 6" fill="none" stroke="#fff0cf" strokeLinecap="round" />
      </g>
    case 'sunflower':
      return <g stroke="#b6884d" strokeWidth=".85">
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0-15Q6-11 2-5h-4Q-6-11 0-15Z" fill={petal} transform={`rotate(${i * 30})`} />)}
        <circle r="7.4" fill={center} />
        <path d="M-3-2h.1m3-2h.1m3 3h.1m-5 3h.1m4 1h.1" stroke="#e5bb78" strokeWidth="1.7" strokeLinecap="round" />
      </g>
    case 'pansy':
      return <g stroke={center} strokeWidth="1.2">
        <circle cx="-5" cy="-5" r="6.5" fill={petal} /><circle cx="5" cy="-5" r="6.5" fill={petal} />
        <path d="M0-3q-11-3-11 4 0 5 6 5 1 5 5 5t5-5q6 0 6-5 0-7-11-4Z" fill="#cfb9eb" />
        <path d="M-6 0 0 4 6 0M0 4v3" fill="none" strokeLinecap="round" />
        <circle cy="2" r="2.2" fill="#facd76" stroke="none" />
      </g>
    case 'lavender':
      return <g stroke={center} strokeWidth=".8">
        <path d="M0 5v-20" stroke="#688f63" strokeWidth="1.8" />
        {[-3, -8, -13, -18].map((y, i) => <g key={y} transform={`translate(0 ${y}) scale(${1 - i * .13})`}>
          <ellipse cx="-3.1" rx="3.6" ry="2.3" transform="rotate(26)" fill={petal} />
          <ellipse cx="3.1" rx="3.6" ry="2.3" transform="rotate(-26)" fill={i % 2 ? petal : '#ad82c5'} />
        </g>)}
      </g>
    case 'poppy':
      return <g>
        <path d="M0-8q8-7 12 1 3 5-3 7 4 7-4 11-4 1-6-3-6 5-10-1-4-5 1-8-4-7 2-9 5-3 8 2Z" fill={petal} stroke="#b96261" strokeWidth="1.2" />
        <path d="M-9-5q3 0 5 3m12-4q-4 1-5 3m-8 10 2-4m9 5L3 4" fill="none" stroke="#f6ac92" strokeWidth="1.2" strokeLinecap="round" />
        <circle r="4" fill={center} /><circle r="1.7" fill="#f5c879" />
      </g>
    case 'bluebell':
      return <g>
        <path d="M-1 7q-4-18 8-19m-9 9-7-1m8 7 8-2" fill="none" stroke="#688f63" strokeWidth="1.7" strokeLinecap="round" />
        {[[7, -9], [-8, -1], [7, 5]].map(([x, y]) => <g key={y} transform={`translate(${x} ${y}) rotate(${x > 0 ? -18 : 18})`}>
          <path d="M0-4Q4-4 4 1l2 4q-3 0-4 2L0 5l-2 2q-1-2-4-2l2-4q0-5 4-5Z" fill={petal} stroke={center} strokeWidth="1.1" />
          <path d="M1-1q2 1 2 4" fill="none" stroke="#dfecfa" strokeLinecap="round" />
        </g>)}
      </g>
    case 'cosmos':
      return <g stroke="#ae7092" strokeWidth=".8">
        {Array.from({ length: 8 }, (_, i) => <path key={i} d="M-1-3q-5-3-4-8l2-1 2 1 2-2 2 1 2-1q2 5-4 10Z"
          transform={`rotate(${i * 45})`} fill={petal} />)}
        <circle r="3.4" fill={center} />
      </g>
  }
}

export function BackyardSquirrel() {
  return <g stroke="#86583f" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
    <g className="backyard-squirrel-tail">
      <path d="M-9 4q-15 8-23-4-4-6-2-14 0-9-7-11 10-5 20 1 10 6 9 17 0 6 5 6Z" fill="#b97750" />
      <path d="M-13 3q-12 3-16-5-3-6-2-13-1-6-5-8 7 0 12 5 2 3 2 9 1 8 9 12Z" fill="#dfa379" stroke="none" />
    </g>
    <path className="backyard-squirrel-paw" d="m-10 5-7 5 5 1m24-7 7 5 4-1" fill="none" strokeWidth="2.8" />
    <path d="M-17 2q0-10 15-11 9-1 14 6 0 10-13 12-15 2-16-7Z" fill="#bc7e57" />
    <path d="M-10 6Q-3 8 8 2L6 6q-6 5-16 0Z" fill="#f0c59d" stroke="none" />
    <path d="M7-13q-4-8 1-12 6 1 6 9m0 2q0-8 5-8 4 3 0 9" fill="#c68b63" />
    <path d="M4-9q2-8 11-8 5 1 7 7l5 5Q24 2 13 2 5 2 4-9Z" fill="#cf9268" />
    <path d="M13 0q1-5 7-6 3-1 6 1-4 7-13 5Z" fill="#f5cfa7" stroke="none" />
    <circle cx="16.5" cy="-10" r="1.8" fill="#533e34" stroke="none" />
    <circle cx="17" cy="-10.6" r=".55" fill="#fff3d7" stroke="none" />
    <circle cx="25.5" cy="-5.5" r="1.5" fill="#765046" stroke="none" />
    <path className="backyard-squirrel-paw backyard-squirrel-paw-near" d="M-8 3q-2 5 3 8h5m9-9 3 7h5" fill="none" strokeWidth="2.7" />
  </g>
}

// The stems meet at the origin. They spread as more flowers are added, so the count stays visible.
export function FlowerBundle({ flowers, time = 0 }: { flowers: readonly CutFlower[]; time?: number }) {
  return <g>
    {flowers.map((flower, index) => {
      const kind = flowerKind(flower)
      const wilted = flowerWilted(flowerGrownAt(flower), time)
      const turn = index === 0 ? 0 : Math.ceil(index / 2) * (index % 2 ? -7 : 7)
      const height = 30 + (index % 3) * 7
      return <g key={index} transform={`rotate(${turn})`} data-flower-stem={kind} data-wilted={wilted || undefined}>
        <path d={wilted ? `M0 7Q-2 ${-height + 2} 8 ${-height + 9}M0 -11q-9-4-10 1 6 5 10 3`
          : `M0 7v-${height + 7}m0 ${height * .55}q-10-6-12-1 4 5 12 4`}
          fill="#a6bf7e" stroke="#688f63" strokeWidth="2" strokeLinecap="round" />
        <g transform={`translate(${wilted ? 8 : 0} ${wilted ? -height + 9 : -height}) rotate(${wilted ? 57 : 0}) scale(${flowers.length > 5 ? .64 : .85})`}
          data-wilted-head={wilted ? index : undefined}><FlowerHead flower={kind} /></g>
      </g>
    })}
  </g>
}

export function wiltedFlowerAtPoint(container: Element | null, point?: Spot): number | undefined {
  if (!point || !container) return
  let best: number | undefined
  let closest = Infinity
  for (const flower of container.querySelectorAll('[data-wilted-head]')) {
    const box = flower.getBoundingClientRect()
    if (point.x < box.left - 5 || point.x > box.right + 5 || point.y < box.top - 5 || point.y > box.bottom + 5) continue
    const distance = Math.hypot(point.x - box.left - box.width / 2, point.y - box.top - box.height / 2)
    if (distance < closest) {
      closest = distance
      best = Number(flower.getAttribute('data-wilted-head'))
    }
  }
  return best
}

export function FireflyJar({ flies, opening }: { flies: readonly number[]; opening?: number | null }) {
  return <g>
    <path d="M13 12h35v8q6 4 6 10v23q0 7-8 7H15q-8 0-8-7V30q0-6 6-10Z"
      fill={flies.length ? '#f9e4a8' : '#d7e8e3'} fillOpacity=".82" stroke="#769b8e" strokeWidth="2.2" />
    {flies.map((fly, index) => <g key={fly} transform={`translate(${20 + (index % 4) * 8} ${29 + Math.floor(index / 4) * 8 + (index % 2) * 3})`}>
      <g className="yard-jar-firefly" style={{ animationDelay: `${-fly * .21}s` }}>
        <circle r="5.2" fill="#ffe692" opacity=".66" /><ellipse rx="2.3" ry="2.7" fill="#e5a94f" /><circle cy="-1" r="1.35" fill="#fff8c6" />
      </g>
    </g>)}
    <ellipse cx="30.5" cy="13" rx="16" ry="3.6" fill="#b4cec0" stroke="#769b8e" strokeWidth="1.5" data-firefly-jar-mouth="" />
    <rect key={opening ?? 'closed'} x="10" y="9" width="41" height="11" rx="4" fill="#ba9270" stroke="#8f7156" strokeWidth="2"
      className={opening ? 'firefly-lid-opening' : undefined} data-jar-opening={opening ? true : undefined} />
  </g>
}

export function BackyardPawArt({ holding, fur, light, holdingPlush = false }: { holding: BackyardHolding; fur: string; light: string; holdingPlush?: boolean }) {
  return <g>
    {(['left', 'right'] as const).map((side, index) => {
      const flowers = holding.bouquets?.[side]
      const jar = holding.jarSide === side
      if (!jar && !flowers?.length) return null
      return <g key={side} transform={`translate(${index === 0 ? 155 : holdingPlush ? 277 : 345} 407)`} data-yard-paw={side}
        data-yard-held={jar ? 'jar' : flowers?.length}>
        {jar ? <g transform="translate(-36 -55) scale(1.18)"><FireflyJar flies={holding.fireflies} opening={holding.jarOpening} /></g>
          : <g transform={`rotate(${index === 0 ? -20 : 20}) scale(1.55)`}><FlowerBundle flowers={flowers ?? []} time={holding.flowerTime} /></g>}
        <ellipse cx={index === 0 ? 7 : -7} cy="5" rx="14" ry="10" fill={fur} stroke="#89664e" strokeWidth="2" />
        <path d={index === 0 ? 'M9 0q8 1 7 8m-12-5q4 1 3 7' : 'M-9 0q-8 1-7 8m12-5q-4 1-3 7'} fill="none" stroke={light} strokeWidth="2" strokeLinecap="round" />
      </g>
    })}
  </g>
}

export function SwingPaws({ fur, light }: { fur: string; light: string }) {
  return <g data-swing-grip="" stroke="#89664e" strokeWidth="3" strokeLinejoin="round">
    <path d="M172 409q-32-12-26-44 4-23 20-37l23 16q-20 28 9 39Zm156 0q32-12 26-44-4-23-20-37l-23 16q20 28-9 39Z" fill={fur} />
    {[-1, 1].map(side => <g key={side} transform={`translate(${250 + side * 71} 331)`}>
      <path d="M0-23v47" stroke="#aa805d" strokeWidth="8" strokeLinecap="round" />
      <path d="M-1-22v44" stroke="#f1d0a3" strokeWidth="2" strokeLinecap="round" />
      <ellipse rx="17" ry="15" fill={fur} />
      <path d="M-7-5q7-3 14-1m-12 6q6-2 12 0m-10 6q5-2 8-1" fill="none" stroke={light} strokeWidth="2.5" strokeLinecap="round" />
    </g>)}
  </g>
}

export function SwimmingPaws({ fur, light }: { fur: string; light: string }) {
  return <g data-swim-paddles="">
    {[-1, 1].map(side => <g key={side} transform={`translate(${250 + side * 96} 369) scale(${side} 1)`}>
      <g className={side === 1 ? 'yard-swim-paw yard-swim-paw-later' : 'yard-swim-paw'}>
        <path d="M-3-11q20-8 34 0 17 8 13 21-6 11-27 9L-3 12Z" fill={fur} stroke="#89664e" strokeWidth="3" />
        <path d="M27 3q7 0 10 5m-13 1q6 1 9 6" fill="none" stroke={light} strokeWidth="2.7" strokeLinecap="round" />
      </g>
    </g>)}
  </g>
}

export function SwimmingWater({ splash }: { splash: boolean }) {
  return <svg className="yard-swimmer-water" viewBox="0 0 500 520" aria-hidden="true" pointerEvents="none">
    <g fill="none" strokeLinecap="round" pointerEvents="none">
      <path d="M97 390q43 8 83 1t82 1q41 7 85-2 33-6 57 0" stroke="#c8ebe0" strokeWidth="7" />
      <ellipse className="yard-swim-ripple" cx="250" cy="400" rx="155" ry="20" stroke="#cfebdb" strokeWidth="4" />
      <ellipse className="yard-swim-ripple yard-swim-ripple-later" cx="250" cy="400" rx="170" ry="25" stroke="#a9dcd3" strokeWidth="3" />
    </g>
    {splash && <g className="yard-swim-splash" fill="#def2de" stroke="#79b1a7" strokeWidth="2.5" pointerEvents="none">
      <path d="M119 386q-15-5-20-18-4-11 4-14 8-2 16 32Zm262 0q15-5 20-18 4-11-4-14-8-2-16 32Z" />
      <circle cx="87" cy="377" r="7" /><circle cx="421" cy="371" r="6" />
    </g>}
  </svg>
}
