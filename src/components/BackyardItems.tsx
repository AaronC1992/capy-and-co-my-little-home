import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Sound } from '../game/audio'
import { BACKYARD_BEDS, YARD_LIMIT } from '../game/backyard'
import { ACORN_SIZE, placeYardAcorn, SQUIRREL_TRUNKS } from '../game/yardAcorn'
import type { AcornForage, SquirrelTree, YardAcorn } from '../game/yardAcorn'
import type { BackyardAction, BackyardBed, BackyardState, YardPaw } from '../game/backyard'
import type { CharacterId, Spot } from '../game/model'
import { CHARACTERS } from '../game/model'
import { fairOutside, firefliesOutside } from '../game/weather'
import type { OutsideConditions, WeatherControl } from '../game/weather'
import { BackyardSquirrel, FireflyJar, FlowerBundle, FLOWER_COLORS, FlowerHead } from './BackyardArt'
import { BackyardDuck } from './BackyardRoom'
import { skyOrbs, YARD_CLOUDS, YARD_ORB, YARD_SKYLINE } from './OutsideArt'
import { PlayDrawing } from './DiscoveryArt'
import { PlayMoment, useMoment } from './DiscoveryPlay'
import type { Discover } from './DiscoveryPlay'
import { FireflyFormation } from './YardDiscoveries'
import { revealInRoom, roomViewOf } from './RoomView'
import { ShelfItem } from './ShelfItems'
import { SoapBubble } from './SoapBubble'
import type { FloatingBubble } from './SoapBubble'
import { useTouchTap } from './useTouchTap'

const BEDS = {
  daisies: { center: 955, label: 'daisies' },
  tulips: { center: 1074, label: 'tulips' },
  sunflowers: { center: 1193, label: 'sunflowers' },
} satisfies Record<BackyardBed, { center: number; label: string }>
const BUBBLE_BLOWER_X = 710
const MAX_BUBBLES = 14
const JAR_X = 1395, JAR_BASE = 397
const FIREFLY_SPOTS = [[663, 204], [734, 282], [806, 222], [866, 173], [941, 243],
  [1012, 183], [1073, 263], [1152, 165], [1227, 244], [1324, 208]] as const

// Follow the trunks and the strip of grass between the pond and the fence.
const SQUIRREL_RUNS = {
  pond: {
    label: 'Pond tree', area: [0, 88, 225, 241], perch: [117, 238], time: 2300, west: false,
    hitShape: 'polygon(0 29%, 20% 19%, 29% 5%, 52% 0, 72% 12%, 87% 16%, 100% 31%, 100% 49%, 85% 63%, 62% 65%, 62% 87%, 68% 100%, 35% 100%, 39% 88%, 37% 65%, 14% 63%, 0 51%)',
    path: 'M113 219C111 248 105 274 113 293S151 302 170 302C230 302 251 286 306 289S397 293 427 300C451 306 455 278 451 251L450 220',
  },
  swing: {
    label: 'Swing tree', area: [319, 64, 234, 277], perch: [450, 239], time: 2300, west: true,
    hitShape: 'polygon(0 29%, 20% 20%, 27% 6%, 50% 0, 72% 12%, 87% 15%, 100% 30%, 100% 47%, 84% 60%, 66% 63%, 62% 85%, 66% 100%, 40% 100%, 44% 85%, 43% 62%, 18% 60%, 0 50%)',
    path: 'M450 220C453 257 456 284 443 297S391 290 347 290C287 287 241 288 196 297S124 313 113 294C104 278 113 247 113 219',
  },
  shed: {
    label: 'Shed tree', area: [1368, 52, 152, 307], perch: [1494, 251], time: 4500, west: true,
    hitShape: 'polygon(0 44%, 12% 34%, 39% 29%, 48% 16%, 73% 5%, 100% 0, 100% 100%, 78% 100%, 88% 86%, 88% 68%, 78% 63%, 54% 54%, 33% 49%, 0 52%)',
    path: 'M1498 236C1504 271 1497 314 1499 341S1489 372 1460 372C1381 378 1301 381 1260 356C1247 347 1235 316 1210 303C1149 275 1043 296 965 294S787 293 663 295C589 297 511 318 475 309C450 303 453 275 453 253L450 220',
  },
} as const satisfies Record<SquirrelTree, { label: string; area: readonly [number, number, number, number]; perch: readonly [number, number]; time: number; west: boolean; hitShape: string; path: string }>

function area(x: number, y: number, width: number, height: number): CSSProperties {
  return { left: `${x / 15.2}%`, top: `${y / 5.2}%`, width: `${width / 15.2}%`, height: `${height / 5.2}%` }
}

function WeatherCloud({ box, primary, onTap }: { box: typeof YARD_CLOUDS[number]; primary: boolean; onTap: () => void }) {
  const tap = useTouchTap(onTap)
  const [x, y, width, height] = box
  return <button className="backyard-control yard-weather-cloud" type="button" tabIndex={primary ? 0 : -1}
    style={area(x, y - 4, width, height + 8)} aria-label="Tap a cloud to change the weather"
    aria-description="The tap after snow starts the next season." {...tap} />
}

function SquirrelTreeButton({ tree, onTap }: { tree: SquirrelTree; onTap: (tree: SquirrelTree) => void }) {
  const tap = useTouchTap(() => onTap(tree))
  const route = SQUIRREL_RUNS[tree]
  const [x, y, width, height] = route.area
  return <button type="button" className="backyard-control backyard-tree" style={{ ...area(x, y, width, height), clipPath: route.hitShape }}
    aria-label={`${route.label}, play with the squirrel`} data-squirrel-tree={tree} {...tap} />
}

const SQUIRREL_APPROACH = 920
const SQUIRREL_EAT = 720
const SQUIRREL_RETURN = 635

function AcornShape() {
  return <g stroke="#846957" strokeWidth="1.7" strokeLinejoin="round"><PlayDrawing kind="acorn-nut" /></g>
}

function SquirrelForage({ forage, onFinish }: { forage: AcornForage; onFinish: () => void }) {
  const path = useRef<SVGPathElement>(null)
  const animal = useRef<SVGGElement>(null)
  const nut = useRef<SVGGElement>(null)
  const finish = useEffectEvent(onFinish)
  const { position, tree, startedAt } = forage
  const trunk = SQUIRREL_TRUNKS[tree]
  const [perchX, perchY] = SQUIRREL_RUNS[tree].perch
  const x = position.x, y = position.y - ACORN_SIZE / 2
  const side = x < trunk.x ? -1 : 1
  const targetX = x - side * 20, targetY = y + 5
  const footY = targetY < perchY ? perchY : Math.min(trunk.y - 12, targetY)
  const route = `M${perchX} ${perchY}Q${trunk.x} ${perchY + (footY - perchY) * .55} ${trunk.x} ${footY}Q${trunk.x + (targetX - trunk.x) * .56} ${targetY - 8} ${targetX} ${targetY}`

  useLayoutEffect(() => {
    if (!path.current) return
    const track = path.current
    const length = track.getTotalLength()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    function draw() {
      const elapsed = Math.max(0, Date.now() - startedAt)
      const afterArrival = elapsed - SQUIRREL_APPROACH
      const phase = afterArrival < 0 ? 'approach' : afterArrival < SQUIRREL_EAT ? 'eat' : 'return'
      const returning = Math.max(0, (afterArrival - SQUIRREL_EAT) / SQUIRREL_RETURN)
      const traveled = phase === 'approach' ? elapsed / SQUIRREL_APPROACH : Math.max(0, 1 - returning)
      const along = track.getPointAtLength(length * (reduced ? 1 : traveled))
      const nibble = phase === 'eat' && !reduced ? Math.sin(afterArrival / 54) : 0
      animal.current?.setAttribute('data-forage-phase', phase)
      animal.current?.setAttribute('transform', `translate(${along.x} ${along.y + nibble * 1.3}) scale(${phase === 'return' ? -side : side} 1)`)
      animal.current?.setAttribute('opacity', String(Math.min(1, elapsed / 125, Math.max(0, (1 - returning) * 5))))
      const held = phase === 'eat'
      const size = held ? .63 * Math.max(0, 1 - (afterArrival - 180) / 540) : .63
      nut.current?.setAttribute('opacity', phase === 'return' ? '0' : '1')
      nut.current?.setAttribute('transform', `translate(${x + (held ? side * 4 : 0)} ${y - (held ? 6 + nibble * 2 : 0)}) scale(${Math.min(.63, size)})`)
      if (returning >= 1) finish()
      else frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [route, startedAt, side, x, y])

  return <svg className="backyard-squirrel yard-land" data-squirrel-forage={tree} viewBox="0 0 1520 520" aria-hidden="true">
    <path ref={path} d={route} fill="none" />
    <g ref={animal}><BackyardSquirrel /></g>
    <g ref={nut} data-squirrel-food="" transform={`translate(${x} ${y}) scale(.63)`}><AcornShape /></g>
  </svg>
}

function SquirrelDash({ tree, reducedMotion, onFinish }: { tree: SquirrelTree; reducedMotion: boolean; onFinish: () => void }) {
  const motion = useRef<SVGAnimateMotionElement>(null)
  const route = SQUIRREL_RUNS[tree]

  useEffect(() => {
    const animation = motion.current
    if (!animation) {
      const timer = window.setTimeout(onFinish, 850)
      return () => window.clearTimeout(timer)
    }
    animation.addEventListener('endEvent', onFinish)
    animation.beginElement()
    return () => animation.removeEventListener('endEvent', onFinish)
  }, [onFinish])

  return <svg className="backyard-squirrel yard-land" viewBox="0 0 1520 520" aria-hidden="true">
    {reducedMotion ? <g transform={`translate(${route.perch.join(' ')})`}><BackyardSquirrel /></g>
      : <g className="backyard-squirrel-dash" style={{ animationDuration: `${route.time}ms` }}>
        <animateMotion ref={motion} begin="indefinite" dur={`${route.time}ms`} path={route.path} rotate="auto" fill="freeze" />
        <g transform={route.west ? 'scale(1 -1)' : undefined}><BackyardSquirrel /></g>
      </g>}
  </svg>
}

export function WateringCanShape() {
  return <g stroke="#608678" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
    <path d="M48 20q14-13 18-2 6 14-14 24l-3-6q13-6 12-14-1-5-10 0" fill="#96bba6" />
    <path d="M26 30 7 17 5 9 16 10l2 8 12 8" fill="#96bba6" />
    <path d="M20 27q1-6 8-8h18q7 2 8 9l-3 18H22Z" fill="#a8c8b0" />
    <ellipse cx="37" cy="20" rx="11" ry="3.5" fill="#638b7f" />
    <path d="M22 40q16 4 29-1l-1 7H23Z" fill="#81ab99" stroke="none" />
    <path d="M27 28q7-5 15-2" fill="none" stroke="#dcede0" strokeWidth="2" />
    <path d="M3 9q7-4 14 1l-1 4-12-1Z" fill="#e3c78e" stroke="#9b8560" strokeWidth="1.7" />
  </g>
}

export function BackyardSwing({ moving }: { moving: boolean }) {
  return <svg viewBox="0 0 170 218" aria-hidden="true">
    <ellipse className={moving ? 'backyard-swing-shadow swinging' : undefined} cx="85" cy="205" rx="48" ry="6" fill="#778d63" opacity=".28" />
    <g className={moving ? 'backyard-swing-seat swinging' : 'backyard-swing-seat'}>
      <path d="M51 7v125m68-125v125" stroke="#aa805d" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M50 11v117m68-117v117" stroke="#f1d0a3" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M44 136q2-7 10-8h63q8 1 11 8l-5 8H49Z" fill="#ca8e78" stroke="#9c6d5b" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M45 136q2-6 10-7h62q8 1 10 7Z" fill="#edb59a" stroke="#a8735d" strokeWidth="1.7" />
      <circle cx="52" cy="132" r="2.4" fill="#f6d7a7" /><circle cx="118" cy="132" r="2.4" fill="#f6d7a7" />
    </g>
    <path d="M46 7q5 7 10 0m58 0q5 7 10 0" fill="none" stroke="#a27d5e" strokeWidth="3" strokeLinecap="round" />
  </svg>
}

function DuckFamily({ east }: { east: boolean }) {
  return <svg viewBox="0 0 286 98" aria-hidden="true">
    <g transform="translate(99 58)">
      <g className="backyard-duck-swim" data-east={east}>
        <g transform={east ? undefined : 'scale(-1 1)'}>
          <path className="backyard-duck-wake" d="M-31 15q26 8 51 0m-94 8q26 5 47 0m-38-23 12 2" fill="none" stroke="#e6f6e5" strokeWidth="2" strokeLinecap="round" />
          <g className="backyard-duck-bob"><BackyardDuck /></g>
          <g transform="translate(-34 10) scale(.55)"><g className="backyard-duck-bob duckling-first"><BackyardDuck chick /></g></g>
          <g transform="translate(-57 12) scale(.47)"><g className="backyard-duck-bob duckling-second"><BackyardDuck chick /></g></g>
        </g>
      </g>
    </g>
  </svg>
}

export function BubbleBlowerArt({ puff = false }: { puff?: boolean }) {
  return <svg viewBox="0 0 74 74" aria-hidden="true">
    <ellipse cx="37" cy="68" rx="32" ry="4.8" fill="#729565" opacity=".29" />
    <path d="M10 51h54l-6 17H16Z" fill="#b98968" stroke="#8e6b4f" strokeWidth="2" />
    <ellipse cx="37" cy="51" rx="28" ry="6.5" fill="#ecd1a0" stroke="#a58062" strokeWidth="2" />
    <path d="M14 31q0-9 10-9h28q9 0 9 8v19q-1 7-11 7H24q-10 0-10-7Z" fill="#a6c7ca" stroke="#65888c" strokeWidth="2.5" />
    <path d="M16 44q20 6 43 0v6q-2 4-9 4H24q-8 0-8-5Z" fill="#89afb4" />
    <path d="M22 23q14-10 30 0" fill="none" stroke="#587b80" strokeWidth="3.5" strokeLinecap="round" />
    <ellipse cx="34" cy="24" rx="14" ry="8" fill="#f8dfab" stroke="#a28062" strokeWidth="2" />
    <ellipse cx="34" cy="23" rx="8" ry="4" fill="#739ea5" />
    <circle cx="46" cy="39" r="6.5" fill="#f3c08c" stroke="#a17959" strokeWidth="1.8" />
    <path d="M46 35v8m-4-4h8" stroke="#fff2cb" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M22 37h9m-9 5h7" stroke="#d9ece5" strokeWidth="2" strokeLinecap="round" />
    {puff && <g className="backyard-bubble-puff" fill="#e8faf1" stroke="#99bbb7" strokeWidth="1.3">
      <circle cx="22" cy="14" r="3" /><circle cx="33" cy="9" r="4.5" /><circle cx="44" cy="14" r="2.7" />
    </g>}
  </svg>
}

function FlowerBed({ bed, flowers, watering }: { bed: BackyardBed; flowers: number; watering: boolean }) {
  const { petal } = FLOWER_COLORS[bed]
  return <svg viewBox="0 0 102 106" aria-hidden="true">
    <ellipse cx="51" cy="94" rx="45" ry="7" fill="#769460" opacity=".26" />
    <path d="M8 76h86l-7 17H15Z" fill="#cca079" stroke="#956f55" strokeWidth="2.2" />
    <path d="M8 76l8-11h70l8 11Z" fill="#e5bb8b" stroke="#956f55" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M16 74l6-6h58l6 6Z" fill={flowers ? '#8e6a4e' : '#ae825c'} />
    <path d="M19 85q13 2 26 0m12 1q12 1 24-2" fill="none" stroke="#e2b993" strokeWidth="1.8" strokeLinecap="round" />
    {[28, 51, 74].map((x, index) => <g key={x} transform={`translate(${x} 71)`}>
      <g className={watering && index < flowers ? 'backyard-growing-plant' : undefined} style={{ animationDelay: `${index * 85}ms` }}>
        {index < flowers ? <>
          <path d={index === 1 ? 'M0 0q3-22 0-39' : 'M0 0q-3-19 0-30'} fill="none" stroke="#648a5e" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M0-10q-13 0-15-11 11 0 15 9m0-5q7-12 15-11-2 11-15 12" fill="#8eae6c" stroke="#76955f" strokeWidth="1" />
          <g transform={`translate(0 ${index === 1 ? -39 : -30}) scale(${index === 1 ? 1 : .79})`}><FlowerHead bed={bed} /></g>
        </> : <>
          <path d="M0 0v-16m0 10q-9 0-10-8 7 0 10 6m0-2q5-8 11-7-1 6-11 8" fill="#96b475" stroke="#769958" strokeWidth="1.7" strokeLinecap="round" />
          <ellipse cy="-17" rx="3.4" ry="4.9" fill={petal} stroke="#9b9470" strokeWidth="1.1" />
        </>}
      </g>
    </g>)}
    {watering && <g className="backyard-watering">
      <g transform="translate(26 -3) scale(.75)"><g className="backyard-can-tilt"><WateringCanShape /></g></g>
      <path className="backyard-water-stream" d="M30 15q-8 12-2 34m4-32q-5 15 8 35m-6-36q2 13 16 30" fill="none" stroke="#aedbe0" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="2 5" />
    </g>}
  </svg>
}

function GardenButton({ bed, flowers, water, canPicked, onUse }: {
  bed: BackyardBed; flowers: number; water: number | null; canPicked: boolean; onUse: (bed: BackyardBed) => void
}) {
  const tap = useTouchTap(() => onUse(bed))
  const { center, label } = BEDS[bed]
  return <button type="button" className="backyard-control backyard-bed" style={area(center - 51, 272, 102, 106)}
    data-backyard-bed={bed} data-blooming={flowers > 0} data-flower-count={flowers} data-watering={water !== null} data-drop-zone="backyard-bed"
    aria-label={canPicked ? `Water the ${label}` : flowers ? `Pick ${FLOWER_COLORS[bed].label.toLowerCase()}` : `${label} planter`} {...tap}>
    <FlowerBed key={water ?? 'resting'} bed={bed} flowers={flowers} watering={water !== null} />
  </button>
}

function GardenButterflies() {
  return <svg className="backyard-butterflies" viewBox="0 0 1520 520" aria-hidden="true">
    {([[990, 258, '#eab19e'], [1150, 231, '#e5ca7b']] as const).map(([x, y, color], index) => <g key={x} transform={`translate(${x} ${y})`}>
      <g className="backyard-butterfly-float" style={{ animationDelay: `${-3 * index}s` }}>
        <g className="backyard-butterfly-wings" fill={color} stroke="#a7806d" strokeWidth="1.2">
          <path d="M0 2q-5-12-13-8-5 4 1 9-4 5 1 7 7 2 11-8Z" /><path d="M0 2q5-12 13-8 5 4-1 9 4 5-1 7-7 2-11-8Z" />
        </g>
        <path d="M0-3v11m0-10-3-4m3 4 3-4" fill="none" stroke="#735f57" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </g>)}
  </svg>
}

function VaseArt({ flowers, watered, pouring }: { flowers: readonly BackyardBed[]; watered: boolean; pouring: boolean }) {
  return <svg viewBox="0 0 78 98" aria-hidden="true">
    <ellipse cx="40" cy="90" rx="24" ry="4" fill="#596e5b" opacity=".22" />
    <path d="M27 53h26l-4 13q15 10 10 18-2 6-19 7-14-1-19-7-5-9 10-18Z" fill={watered ? '#b8dadd' : '#e4e7d4'} fillOpacity=".88" stroke="#829f91" strokeWidth="2" />
    {watered && <path d="M24 76q16-4 32 0 7 9-8 12H34q-16-2-10-12Z" fill="#88baca" />}
    <ellipse cx="40" cy="53" rx="13" ry="3.4" fill="#dce9d8" stroke="#829f91" strokeWidth="1.8" />
    <g transform="translate(40 60) scale(.85)"><FlowerBundle flowers={flowers} /></g>
    <path d="M28 77q0-4 5-8" fill="none" stroke="#fff9df" strokeWidth="2" strokeLinecap="round" />
    {pouring && <g className="backyard-watering">
      <g transform="translate(42 3) scale(.58)"><g className="backyard-can-tilt"><WateringCanShape /></g></g>
      <path className="backyard-water-stream" d="M41 19q-7 12-2 31m5-30q-6 19-2 31" fill="none" stroke="#8fc6d6" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="2 5" />
    </g>}
  </svg>
}

function Firefly({ id, onCatch }: { id: number; onCatch: () => void }) {
  const tap = useTouchTap(onCatch)
  const [x, y] = FIREFLY_SPOTS[id]
  return <button type="button" className="yard-firefly backyard-control" style={area(x - 28, y - 28, 56, 56)}
    aria-label={`Catch firefly ${id + 1}`} {...tap}>
    <svg viewBox="0 0 56 56" aria-hidden="true"><g transform="translate(28 28)">
      <g className="yard-firefly-glow" style={{ animationDelay: `${-id * .33}s` }}>
        <circle r="12" fill="#ffe283" opacity=".28" /><ellipse cy="-2" rx="7" ry="3.2" fill="#ffeab5" opacity=".87" />
        <ellipse rx="3" ry="4.7" fill="#af953e" /><circle cy="2.2" r="3.5" fill="#fff6ad" />
      </g>
    </g></svg>
  </button>
}

export function BackyardItems({ yard, outside, active, rider, swinging, acorn, onAcorn, onSwing, onAction, onOutside, onSound, discover }: {
  yard: BackyardState; outside: OutsideConditions; active: CharacterId | null; rider: CharacterId | null; swinging: boolean
  acorn: YardAcorn; onAcorn: (acorn: YardAcorn) => void
  onSwing: () => void; onAction: (action: BackyardAction) => void; onOutside: (control: WeatherControl) => void; onSound: (sound: Sound) => void
  discover: Discover
}) {
  const items = useRef<HTMLDivElement>(null)
  const waterBeat = useRef(0)
  const bubbleId = useRef(0)
  const [ducksEast, setDucksEast] = useState(false)
  const [canPicked, setCanPicked] = useState(false)
  const [watering, setWatering] = useState<{ target: BackyardBed | 'vase'; beat: number } | null>(null)
  const [selectedFlower, setSelectedFlower] = useState<number | null>(null)
  const [bubbles, setBubbles] = useState<FloatingBubble[]>([])
  const [bubblePuff, setBubblePuff] = useState(0)
  const [squirrel, setSquirrel] = useState<{ tree: SquirrelTree; reducedMotion: boolean } | null>(null)
  const [acornPicked, setAcornPicked] = useState(false)
  const [flyShow, setFlyShow] = useState(0)
  const flashes = useMoment()
  const flowerVisitor = useMoment()
  const [visitedBed, setVisitedBed] = useState<BackyardBed>('daisies')
  const removeBubble = useCallback((id: number) => setBubbles(previous => previous.filter(bubble => bubble.id !== id)), [])
  const finishSquirrel = useCallback(() => setSquirrel(null), [])

  useEffect(() => {
    if (!watering) return
    const timer = window.setTimeout(() => setWatering(null), 1050)
    return () => window.clearTimeout(timer)
  }, [watering])

  function water(target: BackyardBed | 'vase') {
    setWatering({ target, beat: ++waterBeat.current })
    setCanPicked(false)
    onAction(target === 'vase' ? { type: 'water-vase' } : { type: 'water-bed', bed: target })
    onSound('watering-can')
    if (target !== 'vase' && fairOutside(outside) && outside.phase !== 'night') {
      setVisitedBed(target)
      flowerVisitor.play(4100)
      discover('flowers')
    }
  }

  const swingTap = useTouchTap(onSwing)
  const skyTap = useTouchTap(() => onOutside('day-night'))
  const night = outside.phase === 'night'
  const { sun, moon } = skyOrbs(outside.phase, YARD_ORB, YARD_SKYLINE)
  const vaseTap = useTouchTap(() => {
    if (canPicked) water('vase')
    else if (selectedFlower !== null) placeFlower(selectedFlower, 'vase')
    else onAction({ type: 'take-flower', source: 'vase' })
  })
  const lidTap = useTouchTap(() => {
    setFlyShow(yard.fireflies.length)
    flashes.play(3600)
    if (yard.fireflies.length === YARD_LIMIT) discover('firefly-show', 'chime')
    else onSound('pop')
    onAction({ type: 'release-fireflies' })
  })
  const duckTap = useTouchTap(() => {
    setDucksEast(previous => !previous)
    onSound('quack')
  })

  function tapTree(tree: SquirrelTree) {
    if (acorn.kind === 'foraging') return
    if (acornPicked) {
      const trunk = SQUIRREL_TRUNKS[tree]
      placeAcorn({ x: trunk.x, y: trunk.y + 18 }, tree)
      return
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setSquirrel(previous => previous ?? { tree, reducedMotion })
  }

  function placeAcorn(point: Spot, tree?: string) {
    if (acorn.kind !== 'placed') return
    setAcornPicked(false)
    const next = placeYardAcorn(point, Date.now(), tree)
    onAcorn(next)
    if (next.kind === 'foraging') {
      setSquirrel(null)
      discover('acorn', 'chime')
    }
  }

  const bubbleTap = useTouchTap(() => {
    const batch = Array.from({ length: 5 }, (_, index) => ({
      id: ++bubbleId.current,
      x: BUBBLE_BLOWER_X / 15.2 + (index - 2) * 1.85,
      y: 68 - index % 3 * 6,
    }))
    setBubbles(previous => [...previous, ...batch].slice(-MAX_BUBBLES))
    setBubblePuff(bubbleId.current)
    onSound('soap')
  })

  function placeFlower(id: number, target: YardPaw | 'vase') {
    setSelectedFlower(null)
    onAction({ type: 'place-flower', id, target })
    onSound('pop')
    if (target !== 'vase' && fairOutside(outside) && !night) {
      flowerVisitor.play(4100)
      discover('flowers')
    }
  }

  function dropPaw(target: Element | null, point: Spot): YardPaw | null {
    const hit = target?.closest<HTMLElement>('[data-resident]')
    if (!hit) return null
    const friend = CHARACTERS.find(character => character.id === hit.dataset.resident)?.id
    if (!friend) return null
    const bounds = hit.getBoundingClientRect()
    return { friend, side: point.x < bounds.left + bounds.width / 2 ? 'left' : 'right' }
  }

  function dropFlower(id: number, target: Element | null, point: Spot) {
    if (target?.closest('[data-drop-zone="yard-vase"]')) placeFlower(id, 'vase')
    else {
      const paw = dropPaw(target, point)
      if (paw) placeFlower(id, paw)
    }
  }

  function holdJar(friend: CharacterId) {
    const paws = yard.bouquets[friend]
    const side = !paws?.left?.length ? 'left' : 'right'
    if (paws?.[side]?.length) return
    onAction({ type: 'hold-jar', target: { friend, side } })
    revealInRoom(roomViewOf(items.current)?.querySelector(`[data-resident="${friend}"]`) ?? null)
  }

  return <>
    <div ref={items} className="shelf-stock backyard-items" role="group" aria-label="Backyard play" data-night={night}>
      <div className="backyard-entry" aria-hidden="true" />
      {squirrel && <SquirrelDash {...squirrel} onFinish={finishSquirrel} />}
      {acorn.kind === 'foraging' && <SquirrelForage forage={acorn} onFinish={() => onAcorn({ kind: 'eaten' })} />}
      {(['pond', 'swing', 'shed'] as const).map(tree => <SquirrelTreeButton key={tree} tree={tree} onTap={tapTree} />)}
      <button type="button" className="backyard-control yard-sky-switch" style={area(sun.x - 49, sun.y - 49, 98, 98)}
        aria-label="Sun, make it nighttime" disabled={night} aria-hidden={night || undefined} {...skyTap} />
      <button type="button" className="backyard-control yard-sky-switch" style={area(moon.x - 49, moon.y - 49, 98, 98)}
        aria-label="Moon, bring back daytime" disabled={!night} aria-hidden={!night || undefined} {...skyTap} />
      {YARD_CLOUDS.map((box, index) => <WeatherCloud key={box[0]} box={box} primary={index === 1} onTap={() => onOutside('weather')} />)}
      <button type="button" className="backyard-control backyard-ducks" style={area(63, 318, 286, 98)}
        aria-label="Play with the ducks" {...duckTap}><DuckFamily east={ducksEast} /></button>
      <button type="button" className="backyard-control backyard-swing" style={area(512, 169, 170, 218)}
        aria-label="Swing" aria-pressed={swinging} {...swingTap}><BackyardSwing key={rider ?? 'empty'} moving={swinging} /></button>
      <div className="yard-swing-zone" style={area(537, 222, 120, 136)} data-swing-seat="" aria-hidden="true" />
      <button type="button" className="backyard-control backyard-bubble-blower" style={area(BUBBLE_BLOWER_X - 37, 341, 74, 74)}
        aria-label="Blow bubbles" {...bubbleTap}><BubbleBlowerArt key={bubblePuff} puff={bubblePuff > 0} /></button>
      <div className="backyard-garden-area" aria-hidden="true" />
      <div className="backyard-garden" data-can-picked={canPicked}>
        {BACKYARD_BEDS.map(bed => <GardenButton key={bed} bed={bed} flowers={yard.beds[bed] ?? 0} canPicked={canPicked}
          water={watering?.target === bed ? watering.beat : null} onUse={bed => {
            if (canPicked) water(bed)
            else if (yard.beds[bed] && yard.loose.length < YARD_LIMIT) {
              onAction({ type: 'pick-flower', bed })
              onSound('pop')
            }
          }} />)}
      </div>
      <ShelfItem id="backyard-watering-can" label="Watering can" active={null} enabled base={[918, 427]} pressed={canPicked} className="backyard-watering-can"
        onToggle={() => {
          setSelectedFlower(null)
          setCanPicked(!canPicked)
          if (!canPicked) revealInRoom(items.current?.querySelector('.backyard-garden-area') ?? null)
        }} onDropTarget={target => {
          if (target?.closest('[data-drop-zone="yard-vase"]')) water('vase')
          else {
            const picked = target?.closest<HTMLElement>('[data-backyard-bed]')?.dataset.backyardBed
            const bed = BACKYARD_BEDS.find(item => item === picked)
            if (bed) water(bed)
          }
        }}>
        <svg viewBox="0 0 70 54" aria-hidden="true">
          <ellipse cx="36" cy="48" rx="26" ry="4.5" fill="#7b8864" opacity=".35" /><WateringCanShape />
        </svg>
      </ShelfItem>
      {yard.loose.map(({ id, bed }, index) => <ShelfItem key={id} id={`cut-flower-${id}`}
        label={`Picked ${FLOWER_COLORS[bed].label.toLowerCase()} ${index + 1}`} className="yard-flower"
        base={[935 + index % 5 * 65, index < 5 ? 472 : 504]} active={null} enabled pressed={id === selectedFlower}
        onToggle={() => { setSelectedFlower(selectedFlower === id ? null : id); setCanPicked(false) }}
        onDropTarget={(target, point) => dropFlower(id, target, point)}>
        <svg viewBox="-27 -50 54 62" aria-hidden="true"><FlowerBundle flowers={[bed]} /></svg>
      </ShelfItem>)}
      <button type="button" className="backyard-control yard-vase" style={area(1265, 308, 78, 98)}
        aria-label={`Flower vase, ${yard.vase.length} of ${YARD_LIMIT} flowers, ${yard.vaseWater ? 'with water' : 'empty of water'}`}
        data-drop-zone="yard-vase" data-vase-water={yard.vaseWater} {...vaseTap}>
        <VaseArt key={watering?.target === 'vase' ? watering.beat : 'resting'} flowers={yard.vase} watered={yard.vaseWater} pouring={watering?.target === 'vase'} />
      </button>
      {!yard.jar && <ShelfItem id="firefly-jar" label={`Firefly jar, ${yard.fireflies.length} of ${YARD_LIMIT} fireflies`} className="yard-jar"
        base={[JAR_X, JAR_BASE]} active={active} enabled onToggle={() => { if (active) holdJar(active) }}
        onDropTarget={(target, point) => {
          const paw = dropPaw(target, point)
          if (paw) onAction({ type: 'hold-jar', target: paw })
        }}>
        <svg viewBox="0 0 62 64" aria-hidden="true"><FireflyJar flies={yard.fireflies} /></svg>
      </ShelfItem>}
      {!yard.jar && yard.fireflies.length > 0 && <div className="yard-jar-lid" style={{ left: `${JAR_X / 15.2}%`, top: `${JAR_BASE / 5.2}%` }}>
        <button type="button" className="backyard-control yard-release" aria-label="Release fireflies" {...lidTap} />
      </div>}
      {!night && fairOutside(outside) && <GardenButterflies />}
      {flowerVisitor.beat !== null && <PlayMoment key={'flower-' + flowerVisitor.beat} area={[BEDS[visitedBed].center - 24, 271, 55, 62]}
        kind="butterfly" motion="float" />}
    </div>
    {acorn.kind === 'placed' && <div className="shelf-stock backyard-acorn-stock" onKeyDown={event => { if (event.key === 'Escape') setAcornPicked(false) }}>
      {acornPicked && <button type="button" className="yard-acorn-placement" data-pan-surface="" tabIndex={-1} aria-label="Set the acorn down"
        onClick={event => {
          if (!event.detail) return
          const bounds = event.currentTarget.getBoundingClientRect()
          const { clientX, clientY } = event
          const tree = document.elementsFromPoint(clientX, clientY).find(element => element.matches('[data-squirrel-tree]'))
          placeAcorn({ x: (clientX - bounds.left) / bounds.width * 1520, y: (clientY - bounds.top) / bounds.height * 520 + ACORN_SIZE / 2 },
            tree?.getAttribute('data-squirrel-tree') ?? undefined)
        }} />}
      <ShelfItem id="squirrel-acorn" label="Acorn for the squirrel" className="backyard-acorn" base={[acorn.position.x, acorn.position.y]}
        active={null} enabled pressed={acornPicked} onToggle={() => setAcornPicked(!acornPicked)}
        onDragChange={dragging => { if (dragging) setAcornPicked(false) }}
        onDrop={(point, _, target) => {
          const tree = target?.closest<HTMLElement>('[data-squirrel-tree]')?.dataset.squirrelTree
          placeAcorn(point, tree)
        }}>
        <svg viewBox="-22 -22 44 44" aria-hidden="true"><g transform="scale(.63)"><AcornShape /></g></svg>
      </ShelfItem>
    </div>}
    <div className="backyard-bubbles">{flashes.beat !== null && <FireflyFormation key={flashes.beat} flies={flyShow} />}{firefliesOutside(outside) && FIREFLY_SPOTS.map((_, id) => yard.fireflies.includes(id) ? null
      : <Firefly key={id} id={id} onCatch={() => { onAction({ type: 'catch-firefly', id }); onSound('chime') }} />)}
      {bubbles.map(bubble => <SoapBubble key={bubble.id} bubble={bubble}
      onGone={removeBubble} onPop={() => onSound('pop')} />)}</div>
  </>
}
