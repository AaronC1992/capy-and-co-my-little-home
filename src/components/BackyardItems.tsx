import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Sound } from '../game/audio'
import { gardenBlooms, GARDEN_CENTER, vaseTarget, YARD_LIMIT } from '../game/backyard'
import { ACORN_SIZE, placeYardAcorn, SQUIRREL_TRUNKS } from '../game/yardAcorn'
import type { AcornForage, SquirrelTree, YardAcorn } from '../game/yardAcorn'
import type { BackyardAction, BackyardState, WaterTarget, YardFlowerTarget, YardPaw, YardWatering } from '../game/backyard'
import { flowerWilted, GARDEN_FLOWERS } from '../game/garden'
import type { CharacterId, Spot } from '../game/model'
import { CHARACTERS } from '../game/model'
import { fairOutside, firefliesOutside } from '../game/weather'
import type { OutsideConditions, WeatherControl } from '../game/weather'
import { BackyardSquirrel, FireflyJar } from './BackyardArt'
import { BackyardDuck } from './BackyardRoom'
import { skyOrbs, YardCloudArt, YARD_CLOUDS, YARD_ORB, YARD_SKYLINE } from './OutsideArt'
import type { YardCloud } from './OutsideArt'
import { PlayDrawing } from './DiscoveryArt'
import { PlayMoment, useMoment } from './DiscoveryPlay'
import type { Discover } from './DiscoveryPlay'
import { revealInRoom } from './RoomView'
import { ShelfItem } from './ShelfItems'
import type { Carry } from './ShelfItems'
import { useTouchTap } from './useTouchTap'
import { SweepingWateringCan, WateringCanShape } from './YardWateringCan'
import { BackyardBubbleMachine } from './BackyardBubbleMachine'
import { RoomVases, vaseAt } from './FlowerVases'
import type { VaseDrop } from './FlowerVases'
import { GardenPlot, LooseFlowerArt } from './GardenPlot'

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

function YardCloudControl({ cloud, outside, onTap }: {
  cloud: YardCloud; outside: OutsideConditions; onTap: () => void
}) {
  const tap = useTouchTap(onTap)
  const { control, box: [x, y, width, height], delay } = cloud
  return <button className="backyard-control yard-cloud-control" type="button"
    style={{ ...area(x, y, width, height), '--cloud-delay': `${delay}s` } as CSSProperties}
    data-yard-cloud={control} aria-label={control === 'weather' ? 'Long cloud' : 'Puffy cloud'} {...tap}>
    <YardCloudArt control={control} outside={outside} />
  </button>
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

export function BackyardItems({ yard, time, outside, rider, swinging, acorn, onAcorn, onSwing, onAction, onOutside, onSound, discover, watering, onWater, onSweep,
  onMoveVase, onReleaseJar, jarOpening, releasedFlies }: {
  yard: BackyardState; time: number; outside: OutsideConditions; rider: CharacterId | null; swinging: boolean
  acorn: YardAcorn; onAcorn: (acorn: YardAcorn) => void
  onSwing: () => void; onAction: (action: BackyardAction) => void; onOutside: (control: WeatherControl) => void; onSound: (sound: Sound) => void
  discover: Discover
  watering: YardWatering | null
  onWater: (target: WaterTarget, nearX?: number) => void
  onSweep: (carry: Carry | null) => void
  onMoveVase: VaseDrop
  onReleaseJar: (origin: Spot) => void
  jarOpening?: number
  releasedFlies?: readonly number[]
}) {
  const items = useRef<HTMLDivElement>(null)
  const [ducksEast, setDucksEast] = useState(false)
  const [canPicked, setCanPicked] = useState(false)
  const [selectedFlower, setSelectedFlower] = useState<number | null>(null)
  const [squirrel, setSquirrel] = useState<{ tree: SquirrelTree; reducedMotion: boolean } | null>(null)
  const [acornPicked, setAcornPicked] = useState(false)
  const flowerVisitor = useMoment()
  const [visitedGardenX, setVisitedGardenX] = useState(GARDEN_CENTER)
  const finishSquirrel = useCallback(() => setSquirrel(null), [])

  const visitWateredGarden = useEffectEvent((x: number) => {
    if (fairOutside(outside) && outside.phase !== 'night') {
      setVisitedGardenX(x)
      flowerVisitor.play(4100)
      discover('flowers')
    }
  })
  useEffect(() => {
    if (watering?.target === 'garden') visitWateredGarden(watering.end.x)
  }, [watering])

  function water(target: WaterTarget, nearX?: number) {
    setCanPicked(false)
    onWater(target, nearX)
  }

  const swingTap = useTouchTap(onSwing)
  const skyTap = useTouchTap(() => onOutside('day-night'))
  const night = outside.phase === 'night'
  const { sun, moon } = skyOrbs(outside.phase, YARD_ORB, YARD_SKYLINE)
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

  function placeFlower(id: number, target: YardFlowerTarget, position?: Spot) {
    setSelectedFlower(null)
    onAction({ type: 'place-flower', id, target, position })
    onSound('pop')
    visitFriend(target)
  }

  function visitFriend(target?: YardFlowerTarget) {
    if (typeof target === 'object' && fairOutside(outside) && !night) {
      flowerVisitor.play(4100)
      discover('flowers')
    }
  }

  function dropPaw(target: Element | null, point: Spot): YardPaw | null {
    const hit = target?.closest<HTMLElement>('[data-resident]')
    if (!hit) return null
    const friend = CHARACTERS.find(character => character.id === hit.dataset.resident)?.id
    if (!friend) return null
    const paw = target?.closest<HTMLElement>('[data-drop-zone="yard-paw"]')?.dataset.side
    const bounds = hit.getBoundingClientRect()
    return { friend, side: paw === 'left' || paw === 'right' ? paw : point.x < bounds.left + bounds.width / 2 ? 'left' : 'right' }
  }

  function flowerTarget(target: Element | null, point: Spot): YardFlowerTarget | undefined {
    return vaseAt(target) ?? dropPaw(target, point) ?? undefined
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
      {YARD_CLOUDS.map(cloud => <YardCloudControl key={cloud.delay} cloud={cloud} outside={outside} onTap={() => onOutside(cloud.control)} />)}
      <button type="button" className="backyard-control backyard-ducks" style={area(63, 318, 286, 98)}
        aria-label="Play with the ducks" {...duckTap}><DuckFamily east={ducksEast} /></button>
      <button type="button" className="backyard-control backyard-swing" style={area(512, 169, 170, 218)}
        aria-label="Swing" aria-pressed={swinging} {...swingTap}><BackyardSwing key={rider ?? 'empty'} moving={swinging} /></button>
      <div className="yard-swing-zone" style={area(537, 222, 120, 136)} data-swing-seat="" aria-hidden="true" />
      <GardenPlot blooms={gardenBlooms(yard)} time={time} canPicked={canPicked} water={watering?.target === 'garden' ? watering : null}
        onWater={nearX => water('garden', nearX)} onSnap={() => onSound('pop')}
        onWilted={slot => onAction({ type: 'discard-flower', source: { slot } })}
        onPick={(slot, position, hit, point) => {
          setSelectedFlower(null)
          const target = flowerTarget(hit, point)
          onAction({ type: 'pick-flower', slot, position, target })
          visitFriend(target)
        }} />
      {!yard.wateringCan && <ShelfItem id="backyard-watering-can" label="Watering can" active={null} enabled base={[1408, 474]} pressed={canPicked} className="backyard-watering-can"
        onCarry={onSweep} renderCarry={carry => <SweepingWateringCan carry={carry} />}
        onDragChange={dragging => { if (dragging) { setCanPicked(false); setSelectedFlower(null) } }}
        onToggle={() => {
          setSelectedFlower(null)
          setCanPicked(!canPicked)
          if (!canPicked) revealInRoom(items.current?.querySelector('.backyard-bed') ?? null)
        }} onDropTarget={(target, point) => {
          const vase = vaseAt(target)
          if (vase !== undefined) water(vase)
          else {
            const paw = dropPaw(target, point)
            if (paw) {
              setCanPicked(false)
              setSelectedFlower(null)
              onAction({ type: 'hold-can', target: paw })
            }
          }
        }}>
        <svg viewBox="0 0 70 54" aria-hidden="true">
          <ellipse cx="36" cy="48" rx="26" ry="4.5" fill="#7b8864" opacity=".35" /><WateringCanShape />
        </svg>
      </ShelfItem>}
      {yard.loose.map(({ id, bed, position, grownAt }, index) => {
        const wilted = flowerWilted(grownAt, time)
        return <ShelfItem key={id} id={`cut-flower-${id}`}
          label={`${wilted ? 'Remove wilted' : 'Picked'} ${GARDEN_FLOWERS[bed].label.toLowerCase()} ${index + 1}`} className="yard-flower"
          base={position ? [position.x, position.y] : [935 + index % 5 * 65, index < 5 ? 472 : 504]}
          active={null} enabled pressed={!wilted && id === selectedFlower}
          onToggle={() => {
            setCanPicked(false)
            setSelectedFlower(wilted || selectedFlower === id ? null : id)
            if (wilted) onAction({ type: 'discard-flower', source: { id } })
          }}
          onDrop={wilted ? undefined : (position, _, hit, point) => {
            const target = flowerTarget(hit, point)
            if (target !== undefined) placeFlower(id, target, position)
            else onAction({ type: 'move-flower', id, position })
          }}>
          <LooseFlowerArt flower={bed} grownAt={grownAt} time={time} />
        </ShelfItem>
      })}
      <RoomVases yard={yard} room="backyard" time={time} onDrop={onMoveVase} watering={watering} onTap={(id, position, wilted) => {
        const target = vaseTarget(id)
        if (canPicked) water(target)
        else if (wilted !== undefined) onAction({ type: 'discard-flower', source: { target, index: wilted } })
        else if (selectedFlower !== null && yard.loose.some(flower => flower.id === selectedFlower && !flowerWilted(flower.grownAt, time))) {
          placeFlower(selectedFlower, target)
        }
        else onAction({ type: 'take-flower', source: target, position: { x: position.x + (position.x > 1430 ? -49 : 49), y: position.y + 12 } })
      }} />
      {!yard.jar && <ShelfItem id="firefly-jar" label={`Firefly jar, ${yard.fireflies.length} of ${YARD_LIMIT} fireflies`} className="yard-jar"
        base={[JAR_X, JAR_BASE]} active={null} enabled onToggle={() => onReleaseJar({ x: JAR_X, y: JAR_BASE - 44 })}
        onDropTarget={(target, point) => {
          const paw = dropPaw(target, point)
          if (paw) onAction({ type: 'hold-jar', target: paw })
        }}>
        <svg viewBox="0 0 62 64" aria-hidden="true"><FireflyJar flies={yard.fireflies} opening={jarOpening} /></svg>
      </ShelfItem>}
      {!night && fairOutside(outside) && <GardenButterflies />}
      {flowerVisitor.beat !== null && <PlayMoment key={'flower-' + flowerVisitor.beat} area={[visitedGardenX - 23, 233, 46, 52]}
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
    <div className="backyard-bubbles">{firefliesOutside(outside) && FIREFLY_SPOTS.map((_, id) => yard.fireflies.includes(id) || releasedFlies?.includes(id) ? null
      : <Firefly key={id} id={id} onCatch={() => { onAction({ type: 'catch-firefly', id }); onSound('chime') }} />)}
    </div>
    <BackyardBubbleMachine onSound={onSound} />
  </>
}
