import { useState } from 'react'
import type { CharacterId, Look, Spot } from '../game/model'
import type { OutsideConditions } from '../game/weather'
import { outsidePrecipitation } from '../game/weather'
import { PlayDrawing, PlayIcon } from './DiscoveryArt'
import type { PlayArt } from './DiscoveryArt'
import { playArea, PlayMoment, PlayTarget, SingleSurprise, useMoment } from './DiscoveryPlay'
import type { Discover } from './DiscoveryPlay'
import { PondPlay } from './PondPlay'
import { ShelfItem } from './ShelfItems'
import { BirdFeeder } from './BirdFeeder'

export type YardActivity = 'puddles' | 'leaves' | 'sprinkler' | 'petals'
export type YardPlay = (kind: YardActivity, friend: CharacterId) => void

const PUDDLES = [[457, 452, 133, 41], [789, 365, 115, 41]] as const
const LEAF_PILE = [1261, 454, 129, 49] as const
const SPRINKLER = [588, 431, 88, 54] as const
const SPRINKLER_REACH = [SPRINKLER[0] - 29, SPRINKLER[1] - 66, 151, 121] as const
const SNOW_BUILD = [594, 389, 105, 100] as const

export function FireflyFormation({ flies, origin }: { flies: number; origin: Spot }) {
  const amount = Math.min(flies, 10)
  return <svg className="discovery-overlay firefly-formation" viewBox="0 0 1520 520" aria-hidden="true">
    <g transform={`translate(${origin.x} ${origin.y})`}>
      {Array.from({ length: amount }, (_, i) => {
        const angle = i * Math.PI * 2 / amount
        const x = 38 * Math.sin(angle) ** 3
        const y = -86 - 2.3 * (13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle))
        return <g key={i} className="firefly-parade-light" style={{
          '--fly-x': x + 'px', '--fly-y': y + 'px', '--fly-out-x': x * 2.6 + 'px', '--fly-out-y': (y - 50 - (i % 3) * 14) + 'px',
        } as React.CSSProperties}>
          <circle r="7" fill="#ffe58d" opacity=".42" /><circle r="3" fill="#fff3ad" />
        </g>
      })}
    </g>
  </svg>
}

function SnowCapy({ discover }: { discover: Discover }) {
  const [base, setBase] = useState(false)
  const [head, setHead] = useState(false)
  const [carrot, setCarrot] = useState(false)
  const [scarf, setScarf] = useState(false)
  const [rolling, setRolling] = useState<'base' | 'head' | null>(null)
  const roll = useMoment()
  const wave = useMoment()
  const full = base && head
  const nose = base && head && carrot
  const clothes = base && head && scarf
  function place(which: 'base' | 'head' | 'carrot' | 'scarf') {
    if (which === 'base' || which === 'head') {
      setRolling(which)
      roll.play(1000)
      if (which === 'base') setBase(true)
      else setHead(true)
      if ((which === 'base' && head) || (which === 'head' && base)) discover('snowman', 'boing')
    } else if (full) {
      if (which === 'carrot') setCarrot(true)
      else setScarf(true)
      wave.play(1600)
      discover('snowman', 'chime')
    }
  }
  function drop(which: 'base' | 'head' | 'carrot' | 'scarf', target: Element | null) {
    if (target?.closest('[data-discovery-zone="snow-build"]')) place(which)
  }
  return <>
    <PlayTarget box={SNOW_BUILD} label={full ? 'Wave to the snow capybara' : 'Build a snow capybara here'} dropZone="snow-build" clue={!full} onTap={() => {
      if (full) { wave.play(1600); discover('snowman', 'chime') }
      else place(base ? 'head' : 'base')
    }}><svg viewBox="0 0 104 110" aria-hidden="true">
      <ellipse cx="52" cy="97" rx="45" ry="7" fill="#b8d0d0" opacity=".48" />
      {base && <ellipse cx="52" cy="79" rx="34" ry="24" fill="#fff8e2" stroke="#a2bfc2" strokeWidth="2" />}
      {head && <g transform={'translate(0 ' + (base ? 0 : 32) + ')'}>
        <circle cx="32" cy="32" r="8" fill="#e0efed" stroke="#a2bfc2" strokeWidth="2" />
        <circle cx="72" cy="32" r="8" fill="#e0efed" stroke="#a2bfc2" strokeWidth="2" />
        <ellipse cx="52" cy="50" rx="30" ry="25" fill="#f5f5e9" stroke="#a2bfc2" strokeWidth="2" />
        <circle cx="42" cy="49" r="2.7" fill="#6a6f73" /><circle cx="62" cy="49" r="2.7" fill="#6a6f73" />
        <path d="M45 61q7 5 14 0" fill="none" stroke="#a69184" strokeWidth="2" strokeLinecap="round" />
        {nose && <path d="m48 52 16 2-16 4Z" fill="#eda976" stroke="#af7e62" />}
      </g>}
      {clothes && <g transform="translate(52 77) scale(1.2)" stroke="#9f6c80"><PlayDrawing kind="scarf" /></g>}
      {full && <path key={wave.beat} className={wave.beat === null ? undefined : 'snow-capy-wave'} d="M79 76l16-22m-5 10-2-11m6 4 6-5"
        fill="none" stroke="#a27c63" strokeWidth="3" strokeLinecap="round" />}
    </svg></PlayTarget>
    {!base && <ShelfItem id="snowball-base" label="Roll the big snowball" enabled active={null} base={[518, 478]}
      className="discovery-shelf" onToggle={() => place('base')} onDropTarget={target => drop('base', target)}>
      <svg viewBox="0 0 50 48" aria-hidden="true"><circle cx="25" cy="26" r="20" fill="#f5f5ea" stroke="#a2bfc2" strokeWidth="2" /></svg>
    </ShelfItem>}
    {!head && <ShelfItem id="snowball-head" label="Roll the small snowball" enabled active={null} base={[562, 483]}
      className="discovery-shelf" onToggle={() => place('head')} onDropTarget={target => drop('head', target)}>
      <svg viewBox="0 0 50 48" aria-hidden="true"><circle cx="25" cy="29" r="15" fill="#f5f5ea" stroke="#a2bfc2" strokeWidth="2" /></svg>
    </ShelfItem>}
    {roll.beat !== null && <div key={roll.beat} className="snowball-roll" style={playArea([rolling === 'base' ? 512 : 553, 427, 49, 53])} aria-hidden="true">
      <svg viewBox="0 0 50 48"><circle cx="25" cy="26" r="18" fill="#f5f5ea" stroke="#a2bfc2" strokeWidth="2" />
        <path d="M11 26q3-10 13-13" fill="none" stroke="#d6e5e2" strokeWidth="3" /></svg>
    </div>}
    {full && !carrot && <ShelfItem id="snow-carrot" label="Carrot for the snow capybara" enabled active={null} base={[565, 487]}
      className="discovery-shelf" onToggle={() => place('carrot')} onDropTarget={target => drop('carrot', target)}><PlayIcon kind="carrot" /></ShelfItem>}
    {full && !scarf && <ShelfItem id="snow-scarf" label="Scarf for the snow capybara" enabled active={null} base={[731, 473]}
      className="discovery-shelf" onToggle={() => place('scarf')} onDropTarget={target => drop('scarf', target)}><PlayIcon kind="scarf" /></ShelfItem>}
  </>
}

function GardenSprinkler({ running }: { running: boolean }) {
  return <svg viewBox="0 0 88 54" aria-hidden="true">
    <ellipse cx="46" cy="46" rx="32" ry="5" fill="#73875e" opacity=".23" />
    <path d="M23 35q-6 13-19 11" fill="none" stroke="#688967" strokeWidth="6" strokeLinecap="round" />
    <path d="M10 42q7-1 11-7" fill="none" stroke="#a0ba83" strokeWidth="2" strokeLinecap="round" />
    <path d="M19 32h8v11h-8Z" fill="#c5935e" stroke="#98704c" strokeWidth="2" strokeLinejoin="round" />
    <path d="M23 38q-4 5 0 9h46q5-3 3-9M28 28l-3 10h42l4-7" fill="none"
      stroke="#5d897f" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="26" y="27" width="43" height="11" rx="4" fill="#a5c6af" stroke="#5d897f" strokeWidth="2" />
    <path d="M30 29q16-15 34 0" fill="none" stroke="#916c4a" strokeWidth="8" strokeLinecap="round" />
    <path d="M30 27q16-15 34 0" fill="none" stroke="#e6b46d" strokeWidth="5" strokeLinecap="round" />
    <path d="M33 24h.1m5-3h.1m7-2h.1m7 1h.1m6 3h.1" stroke="#98714e" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="65" cy="30" r="5" fill={running ? '#dcedaa' : '#e7c494'} stroke="#8f855a" strokeWidth="1.7" />
    <path d="M31 35h22m-29 9h41" fill="none" stroke="#dfecce" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
}

function SprinklerSpray() {
  return <>
    <div className="discovery-absolute" style={playArea(SPRINKLER_REACH)} data-discovery-zone="sprinkler" aria-hidden="true" />
    <svg className="discovery-overlay" viewBox="0 0 1520 520" aria-hidden="true">
      <g transform={`translate(${SPRINKLER[0]} ${SPRINKLER[1]})`}>
        <path className="sprinkler-water" d="M33 24Q0-74-29 17M38 21Q11-86-5 5M45 19Q42-99 45-5M52 20Q71-91 93 5M58 23Q96-70 118 19"
          fill="none" stroke="#b8e1dd" strokeWidth="3.2" strokeLinecap="round" strokeDasharray="4 7" />
        <path d="M-37 19q8 4 17 0m128 1q9 4 18-1m-87-21q6 3 12 0" fill="none" stroke="#cce7d9"
          strokeWidth="2.3" strokeLinecap="round" opacity=".8" />
      </g>
    </svg>
  </>
}

export function YardDiscoveries({ outside, discover, active, look, onPlay }: {
  outside: OutsideConditions; discover: Discover; active: CharacterId | null; look: Look | null; onPlay: YardPlay
}) {
  const [sprinkle, setSprinkle] = useState(false)
  const [leafJump, setLeafJump] = useState(0)
  const [puddle, setPuddle] = useState(0)
  const [fallenPetal, setFallenPetal] = useState(false)
  const shed = useMoment()
  const leaf = useMoment()
  const splash = useMoment()
  const petals = useMoment()
  const hat = useMoment()
  const visitors: readonly PlayArt[] = ['hedgehog', 'mouse-animal', 'chicks']
  const rain = outsidePrecipitation(outside) === 'rain'
  const snow = outside.season === 'winter'
  const summerSprinkler = outside.season === 'summer'
  function yardEffect(kind: YardActivity) {
    if (active) onPlay(kind, active)
    else discover(kind, kind === 'leaves' ? 'shake' : 'wash')
  }
  function wearPetal(recipient: CharacterId) {
    onPlay('petals', recipient)
    setFallenPetal(false)
    hat.play(1850)
  }
  return <div className="shelf-stock discovery-stock yard-discoveries" role="group" aria-label="Backyard discoveries">
    <PondPlay discover={discover} />
    <SingleSurprise id="snail" label="Turn over the round stone" box={[317, 442, 49, 43]} effectBox={[322, 428, 48, 54]}
      motion="crawl" discover={discover}><span className="discovery-stone" /></SingleSurprise>
    <BirdFeeder outside={outside} discover={discover} />
    <PlayTarget box={[1389, 269, 70, 82]} label="Open the rustling shed"
      className={shed.beat === null ? '' : 'shed-door-open'} onTap={() => {
      shed.play(3100)
      discover('shed', 'pop')
    }} />
    {shed.beat !== null && <PlayMoment key={'shed-' + shed.beat} area={[1399, 322, 48, 48]}
      kind={visitors[(shed.beat - 1) % visitors.length]} motion="scurry" travel={-255} drop={28} />}
    {rain && PUDDLES.map((box, index) => <PlayTarget key={box[0]} box={box} label="Jump in the puddle" dropZone="puddles" onTap={() => {
      setPuddle(index)
      splash.play(1150)
      yardEffect('puddles')
    }} />)}
    {rain && splash.beat !== null && <PlayMoment key={'splash-' + splash.beat} area={[PUDDLES[puddle][0] + 34, PUDDLES[puddle][1] - 32, 65, 69]}
      kind="puddles" motion="flash" />}
    {snow && <SnowCapy discover={discover} />}
    {outside.season === 'fall' && <PlayTarget box={LEAF_PILE} label="Jump into the leaves" dropZone="leaves" onTap={() => {
      setLeafJump(previous => previous + 1)
      leaf.play(2700)
      yardEffect('leaves')
    }}><svg viewBox="0 0 120 50" aria-hidden="true">
      <ellipse cx="60" cy="39" rx="52" ry="7" fill="#ac825f" opacity=".25" />
      {[23, 42, 59, 75, 94].map((x, index) => <g key={x} transform={'translate(' + x + ' ' + (31 - (2 - Math.abs(index - 2)) * 6) + ') rotate(' + (index * 27 - 45) + ') scale(.56)'}
        stroke="#a17d59" strokeWidth="2"><PlayDrawing kind="leaf" tone={['#cf9668', '#e6bc75', '#bd8064'][index % 3]} /></g>)}
    </svg></PlayTarget>}
    {leaf.beat !== null && <PlayMoment key={'leaf-' + leaf.beat} area={[1280, 411, 81, 84]} kind={leafJump % 3 === 0 ? 'hedgehog' : 'leaves'} motion="hop" />}
    {outside.season === 'spring' && <>
      <PlayTarget box={[348, 136, 48, 47]} label="Shake petals from the tree" onTap={() => {
        petals.play(3600)
        setFallenPetal(true)
        discover('petals', 'shake')
      }}><PlayIcon kind="petals" /></PlayTarget>
      {petals.beat !== null && <svg key={'petals-' + petals.beat} className="discovery-overlay" viewBox="0 0 1520 520" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => <g key={i} transform={'translate(' + (366 + i * 11) + ' ' + (159 + i % 4 * 13) + ')'}>
          <ellipse rx="5" ry="3" fill={i % 2 ? '#e4a9b2' : '#f5d8dd'} className="petal-shower" style={{ animationDelay: (i * 0.058) + 's' }} />
        </g>)}
      </svg>}
      {fallenPetal && <ShelfItem id="fallen-petal" label="Put a petal on a friend" className="discovery-shelf" base={[449, 406]}
        active={active} onToggle={() => { if (active) wearPetal(active) }} onUse={wearPetal}><PlayIcon kind="petals" /></ShelfItem>}
      {hat.beat !== null && <PlayMoment key={'hat-' + hat.beat} area={[420, 329, 53, 49]} kind="petals" motion="float" />}
    </>}
    {summerSprinkler && <>
      {sprinkle && <SprinklerSpray />}
      <PlayTarget box={SPRINKLER} label={sprinkle ? 'Turn off the sprinkler' : 'Turn on the sprinkler'} pressed={sprinkle}
        onTap={() => {
          setSprinkle(!sprinkle)
          if (!sprinkle) yardEffect('sprinkler')
        }}>
        <GardenSprinkler running={sprinkle} />
      </PlayTarget>
    </>}
    {outside.phase === 'night' && outside.weather === 'clear' &&
      <SingleSurprise id="owl" label="Tap the blinking eyes in the tree" box={[462, 185, 48, 52]} effectBox={[449, 181, 68, 84]}
      motion="peek" discover={discover} sound="owl"><svg viewBox="0 0 50 50" aria-hidden="true">
          <ellipse cx="25" cy="25" rx="14" ry="17" fill="#65665b" className="owl-hollow" />
          <path className="owl-eyes" d="M20 23h.1m10 0h.1" fill="none" stroke="#ffdf97" strokeWidth="5" strokeLinecap="round" />
        </svg></SingleSurprise>}
    {look && (look.shoes === 'rain-boots' || look.shoes === 'splash-boots') && rain && splash.beat !== null && <svg key={'prints-' + splash.beat}
      className="discovery-overlay boot-prints" viewBox="0 0 1520 520" aria-hidden="true">
      {[0, 1, 2, 3].map(i => <ellipse key={i} cx={PUDDLES[puddle][0] + 20 + i * 18} cy={PUDDLES[puddle][1] + 37 + i % 2 * 7}
        rx="6.5" ry="4" fill="#7daeb4" transform={'rotate(-18 ' + (PUDDLES[puddle][0] + 20 + i * 18) + ' ' + (PUDDLES[puddle][1] + 37 + i % 2 * 7) + ')'} />)}
    </svg>}
  </div>
}
