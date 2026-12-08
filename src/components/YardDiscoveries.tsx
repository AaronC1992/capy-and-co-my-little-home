import { useState } from 'react'
import type { CharacterId, Look } from '../game/model'
import type { Picnic } from '../game/discoveries'
import type { OutsideConditions } from '../game/weather'
import { fairOutside } from '../game/weather'
import { PlayDrawing, PlayIcon } from './DiscoveryArt'
import type { PlayArt } from './DiscoveryArt'
import { playArea, PlayMoment, PlayTarget, SingleSurprise, useMoment } from './DiscoveryPlay'
import type { Discover } from './DiscoveryPlay'
import { PreparedArt } from './KitchenServing'
import type { PlayNotes } from './IndoorDiscoveries'
import { ShelfItem } from './ShelfItems'

export type YardActivity = 'puddles' | 'leaves' | 'sprinkler' | 'petals'
export type YardPlay = (kind: YardActivity, friend: CharacterId) => void

const PUDDLES = [[457, 452, 133, 41], [789, 365, 115, 41]] as const
const LEAF_PILE = [1261, 454, 129, 49] as const
const SPRINKLER = [854, 320, 87, 72] as const
const SNOW_BUILD = [594, 389, 105, 100] as const

export function FireflyFormation({ flies }: { flies: number }) {
  const amount = Math.min(flies, 10)
  return <svg className="discovery-overlay firefly-formation" viewBox="0 0 1520 520" aria-hidden="true">
    <g transform="translate(1394 355)">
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

function PicnicPlay({ basket, friend, serve, discover }: {
  basket: Picnic | undefined; friend: CharacterId | null; serve: (course: keyof Picnic, friend: CharacterId) => void; discover: Discover
}) {
  const [open, setOpen] = useState(false)
  const ready = Boolean(basket?.food || basket?.drink)
  return <>
    {open && <svg style={playArea([1129, 379, 154, 62])} viewBox="0 0 154 62" className="discovery-absolute picnic-blanket" aria-hidden="true">
      <path d="M24 4h107l20 55H4Z" fill="#e5b3ab" stroke="#bd8d85" strokeWidth="2.4" />
      <path d="M19 16h116m-120 13h126m-131 16h136M42 4 30 59M68 4l-4 55M88 4l4 55m23-55 10 55" fill="none" stroke="#f6dccc" strokeWidth="6" />
    </svg>}
    <PlayTarget box={[1193, 378, 63, 52]} label={open ? 'Close picnic basket' : 'Open picnic basket'} pressed={open} dropZone="toy-picnic"
      onTap={() => { setOpen(!open); if (!open && ready) discover('picnic', 'pop') }}>
      <PlayIcon kind="picnic" />
    </PlayTarget>
    {open && (['food', 'drink'] as const).map((course, index) => {
      const snack = basket?.[course]
      return snack && <ShelfItem key={course} id={'picnic-' + course} label={course === 'food' ? 'Share picnic food' : 'Share picnic drink'}
        base={[1158 + index * 107, 435]} active={friend} enabled={friend !== null} className="discovery-shelf picnic-serving"
        onToggle={() => { if (friend) serve(course, friend) }} onUse={recipient => serve(course, recipient)}><PreparedArt snack={snack} /></ShelfItem>
    })}
  </>
}

export function YardDiscoveries({ outside, discover, active, look, picnic, onPicnic, onPlay, notes }: {
  outside: OutsideConditions; discover: Discover; active: CharacterId | null; look: Look | null; picnic?: Picnic
  onPicnic: (course: keyof Picnic, id: CharacterId) => void; onPlay: YardPlay
  notes: PlayNotes
}) {
  const [shedVisitor, setShedVisitor] = useState(0)
  const [sprinkle, setSprinkle] = useState(false)
  const [leafJump, setLeafJump] = useState(0)
  const [puddle, setPuddle] = useState(0)
  const [bird, setBird] = useState(0)
  const [fallenPetal, setFallenPetal] = useState(false)
  const shed = useMoment()
  const leaf = useMoment()
  const splash = useMoment()
  const feeding = useMoment()
  const petals = useMoment()
  const hat = useMoment()
  const visitors: readonly PlayArt[] = ['hedgehog', 'mouse-animal', 'chicks']
  const rain = outside.weather === 'rain' || outside.weather === 'storm'
  const snow = outside.season === 'winter' || outside.weather === 'snow'
  const birdTone = outside.phase === 'morning' ? '#aabbd7' : outside.phase === 'dusk' ? '#bda694' : '#d3aa88'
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
    <SingleSurprise id="frog" label="Tap the twitching lily pad" box={[43, 357, 56, 45]} effectBox={[72, 348, 49, 45]}
      motion="hop" travel={450} discover={discover} sound="boing"><span className="discovery-lily" /></SingleSurprise>
    <SingleSurprise id="fish" label="Tap the shadow in the pond" box={[309, 373, 56, 46]} effectBox={[308, 355, 66, 64]}
      motion="hop" discover={discover} sound="wash"><span className="fish-shadow" /></SingleSurprise>
    <SingleSurprise id="snail" label="Turn over the round stone" box={[317, 442, 49, 43]} effectBox={[322, 428, 48, 54]}
      motion="crawl" discover={discover}><span className="discovery-stone" /></SingleSurprise>
    {fairOutside(outside) && <PlayTarget box={[1086, 195, 64, 67]} label="Fill the bird feeder" onTap={() => {
      setBird(previous => previous + 1)
      feeding.play(3800)
      discover('feeder', 'chime')
    }}><svg viewBox="0 0 60 68" aria-hidden="true">
      <path d="M30 2v15" stroke="#8f7c64" strokeWidth="2" />
      <path d="M15 30v27h31V30Z" fill="#d9b58d" stroke="#a18367" strokeWidth="2" />
      <path d="M9 32 30 16l22 16Z" fill="#c7938a" stroke="#9c726b" strokeWidth="2" />
      <ellipse cx="30" cy="43" rx="9" ry="7" fill="#8b7358" /><path d="M12 57h37" stroke="#9a785a" strokeWidth="4" strokeLinecap="round" />
      {feeding.beat !== null && [24, 28, 32, 36].map((x, index) => <ellipse key={x} cx={x} cy={48 - index % 2 * 2} rx="1.8" ry="1" fill="#f1cf89" />)}
    </svg></PlayTarget>}
    {feeding.beat !== null && <PlayMoment key={'feeder-' + feeding.beat} area={[1088, 210, 58, 50]} kind={outside.phase === 'night' ? 'owl' : 'bird'}
      tone={bird % 2 === 0 ? '#98bac8' : birdTone} motion="peek" />}
    <PlayTarget box={[1381, 267, 78, 55]} label="Open the rustling shed" clue onTap={() => {
      setShedVisitor(previous => previous + 1)
      shed.play(3500)
      discover('shed', 'pop')
    }} />
    {shed.beat !== null && <div className="shed-visitor-door" style={playArea([1391, 278, 63, 72])} aria-hidden="true" />}
    {shed.beat !== null && <PlayMoment key={'shed-' + shed.beat} area={[1392, 317, 65, 64]}
      kind={visitors[(shedVisitor - 1) % visitors.length]} motion="dash" travel={-165} />}
    {rain && PUDDLES.map((box, index) => <PlayTarget key={box[0]} box={box} label="Jump in the puddle" dropZone="puddles" onTap={() => {
      setPuddle(index)
      splash.play(1150)
      yardEffect('puddles')
    }} />)}
    {rain && splash.beat !== null && <PlayMoment key={'splash-' + splash.beat} area={[PUDDLES[puddle][0] + 34, PUDDLES[puddle][1] - 32, 65, 69]}
      kind="puddles" motion="flash" />}
    {snow && <SnowCapy discover={discover} />}
    {outside.season === 'fall' && !snow && <PlayTarget box={LEAF_PILE} label="Jump into the leaves" dropZone="leaves" onTap={() => {
      setLeafJump(previous => previous + 1)
      leaf.play(2700)
      yardEffect('leaves')
    }}><svg viewBox="0 0 120 50" aria-hidden="true">
      <ellipse cx="60" cy="39" rx="52" ry="7" fill="#ac825f" opacity=".25" />
      {[23, 42, 59, 75, 94].map((x, index) => <g key={x} transform={'translate(' + x + ' ' + (31 - (2 - Math.abs(index - 2)) * 6) + ') rotate(' + (index * 27 - 45) + ') scale(.56)'}
        stroke="#a17d59" strokeWidth="2"><PlayDrawing kind="leaf" tone={['#cf9668', '#e6bc75', '#bd8064'][index % 3]} /></g>)}
    </svg></PlayTarget>}
    {leaf.beat !== null && <PlayMoment key={'leaf-' + leaf.beat} area={[1280, 411, 81, 84]} kind={leafJump % 3 === 0 ? 'hedgehog' : 'leaves'} motion="hop" />}
    {outside.season === 'spring' && !snow && <>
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
    {outside.season === 'summer' && !snow && <PlayTarget box={SPRINKLER} label={sprinkle ? 'Turn off the sprinkler' : 'Turn on the sprinkler'}
      dropZone={sprinkle ? 'sprinkler' : undefined} pressed={sprinkle} onTap={() => {
        setSprinkle(!sprinkle)
        if (!sprinkle) yardEffect('sprinkler')
      }}><svg viewBox="0 0 105 77" aria-hidden="true">
        {sprinkle && <path className="sprinkler-water" d="M52 64Q17-6 5 54M52 64q-14-75-21-44M52 64q12-70 30-52M52 64q36-59 49-22" fill="none"
          stroke="#b8e1dd" strokeWidth="3.3" strokeLinecap="round" strokeDasharray="4 6" />}
        <path d="M39 69h29l-3-7H43Z" fill="#8ab3b3" stroke="#648c90" strokeWidth="1.8" /><circle cx="53" cy="60" r="4" fill="#edc98c" />
      </svg></PlayTarget>}
    {outside.phase === 'night' && outside.weather === 'clear' &&
      <SingleSurprise id="owl" label="Tap the blinking eyes in the tree" box={[462, 185, 48, 52]} effectBox={[449, 181, 68, 84]}
      motion="peek" discover={discover} onPlay={() => notes([320, 275, 320], true)}><svg viewBox="0 0 50 50" aria-hidden="true">
          <ellipse cx="25" cy="25" rx="14" ry="17" fill="#65665b" className="owl-hollow" />
          <path className="owl-eyes" d="M20 23h.1m10 0h.1" fill="none" stroke="#ffdf97" strokeWidth="5" strokeLinecap="round" />
        </svg></SingleSurprise>}
    <PicnicPlay basket={picnic} friend={active} serve={onPicnic} discover={discover} />
    {look && (look.shoes === 'rain-boots' || look.shoes === 'splash-boots') && rain && splash.beat !== null && <svg key={'prints-' + splash.beat}
      className="discovery-overlay boot-prints" viewBox="0 0 1520 520" aria-hidden="true">
      {[0, 1, 2, 3].map(i => <ellipse key={i} cx={PUDDLES[puddle][0] + 20 + i * 18} cy={PUDDLES[puddle][1] + 37 + i % 2 * 7}
        rx="6.5" ry="4" fill="#7daeb4" transform={'rotate(-18 ' + (PUDDLES[puddle][0] + 20 + i * 18) + ' ' + (PUDDLES[puddle][1] + 37 + i % 2 * 7) + ')'} />)}
    </svg>}
  </div>
}
