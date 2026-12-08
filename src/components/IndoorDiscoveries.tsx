import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import type { CharacterId } from '../game/model'
import { PlayDrawing, PlayIcon } from './DiscoveryArt'
import { playArea, PlayMoment, PlayTarget, SingleSurprise, useMoment } from './DiscoveryPlay'
import type { Discover } from './DiscoveryPlay'
import { ShelfItem } from './ShelfItems'
import { useTouchTap } from './useTouchTap'

export type PlayNotes = (notes: readonly number[], soft?: boolean) => void

export function LivingDiscoveries({ discover, notes, fireLit, lampsOff, onMouse }: {
  discover: Discover; notes: PlayNotes; fireLit: boolean; lampsOff: boolean; onMouse: () => void
}) {
  const [curtains, setCurtains] = useState(false)
  const [cushion, setCushion] = useState(0)
  const [toy, setToy] = useState(0)
  const mouse = useMoment()
  const toyMoment = useMoment()
  const rug = useMoment()
  const [note, setNote] = useState(0)
  const shadows = useMoment()
  const [shadow, setShadow] = useState(false)
  const toys = ['bunny', 'top', 'train'] as const
  const cushionSpots = [[795, 289, 55, 60], [857, 305, 53, 49], [965, 293, 55, 61]] as const
  return <div className="shelf-stock discovery-stock" aria-label="Living room discoveries" role="group">
    {cushionSpots.map((box, index) => <PlayTarget key={box[0]} box={box} label={'Lift sofa cushion ' + (index + 1)}
      onTap={() => {
        setCushion(index)
        mouse.play()
        if (index === 2) { discover('cushions', 'boing'); onMouse() }
        else notes([415], true)
      }}>
      <PlayIcon key={cushion === index ? mouse.beat : 0} kind="cushions" tone={['#b4c5a1', '#e8c27a', '#f4e6cd'][index]}
        className={cushion === index && mouse.beat !== null ? 'cushion-flip' : index === 2 ? 'cushion-twitch' : undefined} />
    </PlayTarget>)}
    {cushion === 2 && mouse.beat !== null && <PlayMoment key={'sofa-' + mouse.beat} area={[947, 354, 65, 57]} kind="mouse-animal" motion="dash" travel={-295} />}
    <SingleSurprise id="clock" label="Tap the clock to hear the cuckoo" box={[170, 245, 54, 62]} effectBox={[178, 220, 49, 50]}
      kind="bird" discover={discover} onPlay={() => notes([880, 698, 880])} />
    <SingleSurprise id="pictures" label="Tap the landscape painting" box={[855, 91, 112, 74]} effectBox={[872, 113, 45, 47]}
      kind="boat" motion="dash" discover={discover} />
    <SingleSurprise id="pictures" label="Tap the flower painting" box={[798, 172, 50, 51]} effectBox={[803, 170, 43, 46]}
      kind="petals" motion="bounce" discover={discover} />
    {[390, 630].map(x => <PlayTarget key={x} box={[x, 161, 43, 80]} label={curtains ? 'Open the curtains' : 'Close the curtains'}
      pressed={curtains} clue onTap={() => { setCurtains(!curtains); discover('curtains', 'shake') }} className="curtain-control" />)}
    {fireLit && lampsOff && <PlayTarget box={[1246, 91, 152, 111]} label="Look for the fireplace shadow" clue onTap={() => {
      setShadow(!shadow)
      shadows.play(2600)
      discover('shadows', 'chime')
    }} />}
    {fireLit && lampsOff && shadows.beat !== null && <PlayMoment key={'shadow-' + shadows.beat} area={[1260, 65, 120, 146]}
      kind={shadow ? 'shadows' : 'toy-play'} tone="#8c746b" motion="float" />}
    {[542, 634, 726, 818, 910, 1002].map((x, index) => <PlayTarget key={x} box={[x, 463, 52, 42]} label={'Play rug note ' + (index + 1)}
      onTap={() => { setNote(index); rug.play(980); notes([[392, 440, 494, 523, 587, 659][index]]); discover('rug') }} />)}
    {rug.beat !== null && <PlayMoment key={'rug-' + rug.beat} area={[544 + note * 92, 433, 48, 59]} kind="note" motion="float" />}
    <PlayTarget box={[1440, 372, 75, 49]} label="Look inside the toy basket" clue onTap={() => {
      setToy(previous => previous + 1)
      toyMoment.play(3850)
      discover('toy-basket', 'boing')
    }} />
    {toyMoment.beat !== null && (toy % 3 === 1 ? <div className="discovery-absolute jack-in-box" style={playArea([1411, 372, 75, 86])} key={'jack-' + toyMoment.beat}>
      <svg viewBox="-32 -44 64 75" aria-hidden="true">
        <path d="M-23-1H23v25h-46Z" fill="#c99caa" stroke="#9b747f" strokeWidth="2" />
        <g className="jack-spring"><path d="M-2 5 6 1-7-3 6-8-3-12" stroke="#9f7d8e" strokeWidth="2" fill="none" />
          <g transform="translate(0 -22) scale(.58)" stroke="#9f7d8e" strokeWidth="2"><PlayDrawing kind="bunny" /></g>
        </g>
        <path d="M-24-2h48v6h-48Z" fill="#edd0af" stroke="#9b747f" strokeWidth="2" />
      </svg>
    </div> : <PlayMoment key={'toy-' + toyMoment.beat} area={[1399, 371, 76, 72]}
      kind={toys[(toy - 1) % toys.length]} motion={toy % 3 === 0 ? 'loop' : 'twirl'} travel={-645} />)}
  </div>
}

const FOG_BOX = [965, 74, 132, 160] as const
function FoggyMirror({ discover, onClear }: { discover: Discover; onClear: () => void }) {
  const [lines, setLines] = useState<string[]>([])
  const grip = useRef<number | null>(null)
  const tap = useTouchTap(onClear)
  function draw(event: PointerEvent<SVGSVGElement>, first: boolean) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = Math.max(0, Math.min(132, (event.clientX - bounds.left) * 132 / bounds.width))
    const y = Math.max(0, Math.min(160, (event.clientY - bounds.top) * 160 / bounds.height))
    const point = (first ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + (first ? 'l.1.1' : '')
    setLines(previous => first ? [...previous.slice(-19), point]
      : [...previous.slice(0, -1), (previous.at(-1) ?? '') + ((previous.at(-1)?.length ?? 0) > 3600 ? '' : point)])
  }
  return <>
    <svg className="fog-mirror" style={playArea(FOG_BOX)} viewBox="0 0 132 160" preserveAspectRatio="none" aria-label="Draw in the foggy mirror"
      role="button" tabIndex={0} onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setLines(['M72 84l48 2', 'M72 104q28 27 49-5']); discover('mirror', 'pop') }
      }} onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return
        grip.current = event.pointerId
        event.currentTarget.setPointerCapture(event.pointerId)
        draw(event, true)
        discover('mirror', 'wash')
      }} onPointerMove={event => { if (grip.current === event.pointerId) draw(event, false) }}
      onLostPointerCapture={() => { grip.current = null }} onPointerUp={() => { grip.current = null }}>
      <defs><mask id="mirror-fog-cut">
        <rect width="132" height="160" rx="53" fill="white" />
        {lines.map((d, i) => <path key={i} d={d} fill="none" stroke="black" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />)}
      </mask></defs>
      <g transform="translate(89 99)" className={lines.length ? 'mirror-winks' : undefined}>
        <path d="M-14 0h4m19 0q4-4 8 0M-8 8q8 7 16 0" fill="none" stroke="#76978e" strokeWidth="3" strokeLinecap="round" />
      </g>
      <rect width="132" height="160" rx="53" fill="#e7efdd" opacity=".94" mask="url(#mirror-fog-cut)" />
      <path d="M22 51q-8 11-5 28m91 10q8 7 7 21" fill="none" stroke="#b5d6cf" strokeWidth="3" strokeLinecap="round" />
    </svg>
    <button type="button" className="discovery-target fog-clear" style={playArea([1051, 202, 43, 39])}
      aria-label="Wipe off the mirror" {...tap}><PlayIcon kind="towel" /></button>
  </>
}

export function BathDiscoveries({ discover, shower, onTowel, active }: {
  discover: Discover; shower: boolean; onTowel: (id: CharacterId) => void; active: CharacterId | null
}) {
  const [water, setWater] = useState(false)
  const [hasBoat, setHasBoat] = useState(false)
  const [hasDuck, setHasDuck] = useState(false)
  const [bob, setBob] = useState(0)
  const [bubble, setBubble] = useState<number[]>([])
  const [foamSet, setFoamSet] = useState(0)
  const fog = useMoment()
  const peek = useMoment()
  const popped = useMoment()
  const [lastPopped, setLastPopped] = useState(0)
  const [cleared, setCleared] = useState<number | null>(null)
  const showerWasOn = useRef(false)
  useEffect(() => {
    if (shower && !showerWasOn.current) fog.play(45_000)
    showerWasOn.current = shower
  })

  function launch(thing: 'duck' | 'boat') {
    setWater(true)
    if (thing === 'duck') setHasDuck(true)
    else setHasBoat(true)
    setBob(n => n + 1)
    discover(thing === 'duck' ? 'bath-duck' : 'boat', thing === 'duck' ? 'quack' : 'wash')
  }
  const tubDrop = (other: Element | null, thing: 'duck' | 'boat') => {
    if (other?.closest('[data-discovery-zone="tub"]')) launch(thing)
  }

  return <div className="shelf-stock discovery-stock" role="group" aria-label="Bathroom discoveries">
    {water && <svg className="discovery-overlay" viewBox="0 0 1520 520" aria-hidden="true">
      <ellipse cx="660" cy="284" rx="149" ry="14" fill="#add5d0" />
      <path className="bath-ripples" d="M540 282q39-11 88-4t74-2 90 7m-214 4q55 8 106 1t80-1" stroke="#e8f7e7" fill="none" strokeWidth="2.4" />
      {hasBoat && <g key={'boat' + bob} transform="translate(623 270) scale(.7)"><g className="tub-boat"><PlayDrawing kind="boat" /></g></g>}
      {hasDuck && <g key={'duck' + bob} transform="translate(685 268) scale(.72)"><g className="tub-duck"><PlayDrawing kind="bath-duck" /></g></g>}
    </svg>}
    <PlayTarget box={[526, 253, 243, 36]} label="Tap the bath water to make waves" dropZone="tub"
      onTap={() => { setWater(true); setBob(n => n + 1) }} />
    <PlayTarget box={[770, 213, 58, 54]} label={water ? 'Turn off the bath tap' : 'Turn on the bath tap'} pressed={water} clue
      onTap={() => { setWater(!water); setBob(n => n + 1) }} />
    <ShelfItem id="wind-up-duck" label="Wind-up bath duck" enabled active={null} base={[529, 270]} className="discovery-shelf"
      onToggle={() => launch('duck')} onDropTarget={target => tubDrop(target, 'duck')}><PlayIcon kind="bath-duck" /></ShelfItem>
    <ShelfItem id="paper-boat" label="Paper boat" enabled active={null} base={[487, 287]} className="discovery-shelf"
      onToggle={() => launch('boat')} onDropTarget={target => tubDrop(target, 'boat')}><PlayIcon kind="boat" /></ShelfItem>
    <PlayTarget box={[488, 315, 59, 61]} label="Make animal bubbles" onTap={() => {
      setWater(true)
      setFoamSet(n => n + 1)
      setBubble([0, 1, 2])
      discover('animal-bubbles', 'soap')
    }}><PlayIcon kind="animal-bubbles" /></PlayTarget>
    {bubble.map(index => <PlayTarget key={foamSet + '-' + index} box={[574 + index * 62, 199 - index % 2 * 19, 49, 48]}
      label="Pop the animal bubble" className="animal-bubble-target" onTap={() => {
        setBubble(previous => previous.filter(item => item !== index))
        setLastPopped(index)
        popped.play(820)
        discover('animal-bubbles', 'pop')
      }}><PlayIcon kind="animal-bubbles" /></PlayTarget>)}
    {popped.beat !== null && <PlayMoment key={'bubble-' + popped.beat} area={[570 + lastPopped * 62, 190, 56, 54]} motion="flash">
      <svg viewBox="0 0 56 54" aria-hidden="true" fill="#d9eee6" stroke="#9dc0c0">
        <circle cx="25" cy="13" r="5" /><circle cx="37" cy="30" r="6" /><circle cx="17" cy="34" r="4" /><circle cx="21" cy="22" r="3" />
      </svg>
    </PlayMoment>}
    <ShelfItem id="towel-turban" label="Towel turban" active={active} className="discovery-shelf" base={[416, 403]}
      onToggle={() => { if (active) onTowel(active) }} onUse={onTowel}><PlayIcon kind="towel" /></ShelfItem>
    <PlayTarget box={[296, 348, 68, 70]} label="Peek in the laundry basket" onTap={() => { peek.play(); discover('laundry', 'giggle') }}>
      <PlayIcon kind="toy-basket" />
      <span className="laundry-ears" />
    </PlayTarget>
    {peek.beat !== null && <PlayMoment key={'laundry-' + peek.beat} area={[300, 310, 57, 58]} kind="bear" motion="peek" />}
    {fog.beat !== null && cleared !== fog.beat && <FoggyMirror key={'mirror-' + fog.beat} discover={discover} onClear={() => setCleared(fog.beat)} />}
  </div>
}

export function BedroomDiscoveries({ discover, notes }: { discover: Discover; notes: PlayNotes }) {
  const [page, setPage] = useState<number | null>(null)
  const [stars, setStars] = useState<number | null>(null)
  const [puppet, setPuppet] = useState(0)
  const [puppetsOpen, setPuppetsOpen] = useState(false)
  const popup = useMoment()
  const canopy = useMoment()
  const answer = useMoment()
  const animals = ['bunny', 'fish', 'butterfly'] as const
  const outlines = ['M45 81 29 49 38 38 58 65 78 65 95 38 106 43 94 81 107 103 86 112 55 110 36 99Z',
    'M33 86 65 53 99 61 116 45 116 94 99 83 73 103 49 101Z',
    'M32 104 46 73 52 74 66 48 76 56 96 80 103 80 116 106Z']
  return <div className="shelf-stock discovery-stock" aria-label="Bedroom discoveries" role="group">
    <PlayTarget box={[1127, 281, 85, 41]} label="Turn a page of the pop-up storybook" clue onTap={() => {
      setPage(previous => ((previous ?? -1) + 1) % animals.length)
      popup.play(2300)
      discover('story', 'pop')
    }} />
    {page !== null && <PlayTarget box={[1120, 225, 98, 64]} label="Play with the pop-up picture" onTap={() => {
      popup.play(2300); notes([587, 740])
    }}><svg viewBox="0 0 98 64" className="story-pop-up" aria-hidden="true">
      <path d="M2 49q23-9 47 0 22-9 47 0L87 62q-18-6-38 0-21-6-38 0Z" fill="#fff1d6" stroke="#a78b76" />
      <path d={page === 1 ? 'M14 44q17-23 34-13 10-12 32 11l-5 10H18Z' : 'M18 45q3-15 12-22 13-19 25 4 12-12 25 17L51 56Z'}
        fill={['#a9c1a0', '#a3cbd2', '#c7adcb'][page]} />
      {page === 2 && <path d="M15 49V29h7v4h6v-4h7v20Zm49 0V25h7v5h6v-5h7v24Z" fill="#e7bcc8" stroke="#ac8da4" strokeWidth="1.6" />}
      <g transform="translate(52 31) scale(.73)" stroke="#866957" strokeWidth="1.7"><g key={popup.beat} className={popup.beat === null ? undefined : 'play-bounce'}>
        <PlayDrawing kind={animals[page]} />
      </g></g>
    </svg></PlayTarget>}
    <PlayTarget box={[914, 249, 58, 55]} label="Turn on the star projector" onTap={() => {
      setStars(previous => ((previous ?? -1) + 1) % outlines.length)
      discover('projector', 'chime')
    }}><PlayIcon kind="projector" /></PlayTarget>
    {stars !== null && <PlayTarget box={[680, 53, 236, 125]} label="See another constellation" onTap={() => {
      setStars((stars + 1) % outlines.length); notes([523, 659, 784])
    }}><svg className="projected-stars" viewBox="0 0 150 125" aria-hidden="true">
      <path d={outlines[stars]} fill="none" stroke="#c39c71" strokeWidth="2" opacity=".55" />
      {outlines[stars].match(/\d+ \d+/g)?.map(point => {
        const [x, y] = point.split(' ')
        return <circle cx={x} cy={y} key={point} r="3.6" fill="#ffe8a3" stroke="#cba17d" />
      })}
    </svg></PlayTarget>}
    <PlayTarget box={[640, 93, 150, 51]} label="Sway the bed canopy" clue onTap={() => { canopy.play(); discover('canopy', 'chime') }}
      className={canopy.beat === null ? 'canopy-control' : 'canopy-control canopy-playing'} />
    {canopy.beat !== null && <PlayMoment key={canopy.beat} area={[684, 106, 48, 58]} kind="star" motion="fall" />}
    <PlayTarget box={[1062, 365, 132, 28]} label="Open the sock puppet drawer" pressed={puppetsOpen} clue
      onTap={() => { setPuppetsOpen(!puppetsOpen); discover('puppets', 'pop') }} />
    {puppetsOpen && [0, 1].map(index => <PlayTarget key={index} box={[1061 + 77 * index, 332, 61, 61]} label={'Play sock puppet ' + (index + 1)}
      onTap={() => { setPuppet(1 - index); answer.play(1450); notes(index === 0 ? [659, 586] : [466, 523]) }}>
      <PlayIcon key={puppet === index ? answer.beat : 0} kind={index === 0 ? 'bunny' : 'bear'}
        className={puppet === index && answer.beat !== null ? 'play-bounce' : undefined} />
    </PlayTarget>)}
  </div>
}
