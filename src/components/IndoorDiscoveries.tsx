import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import type { CharacterId } from '../game/model'
import type { BathTap, BathTaps, BathTemperature, BathTowelArea, BathTowelId, BathTowels as TowelsInUse } from '../game/bath'
import { BathtubControls } from './Bathtub'
import { BathTowels } from './BathTowels'
import { PlayDrawing, PlayIcon } from './DiscoveryArt'
import { playArea, PlayMoment, PlayTarget, SingleSurprise, useMoment } from './DiscoveryPlay'
import type { Discover, PlayBox } from './DiscoveryPlay'
import { CuckooClockArt } from './CuckooClockArt'
import { STORY_PAGES, StorybookArt } from './StorybookArt'
import type { StoryPage } from './StorybookArt'
import { CLOSED_CURTAINS, CURTAIN_SIDES, RUG_NOTES, RUG_NOTE_Y } from './livingRoomLayout'

export type PlayNotes = (notes: readonly number[], soft?: boolean) => void

const SOFA_CUSHIONS = [[790, 286, 63, 64], [859, 308, 51, 44], [961, 291, 62, 64]] as const

function SofaCushionButton({ box, number, onLift }: { box: PlayBox; number: number; onLift: () => void }) {
  const lift = useMoment()
  return <PlayTarget box={box} label={'Lift sofa cushion ' + number}
    className={`sofa-cushion-button-${number}${lift.beat === null ? '' : ' cushion-lifting'}`}
    onTap={() => {
      if (lift.beat !== null) return
      lift.play(900)
      onLift()
    }} />
}

function WallCuckooClock({ discover }: { discover: Discover }) {
  const [time, setTime] = useState(() => new Date())
  const cuckoo = useMoment()
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    function updateClock() {
      const now = new Date()
      setTime(now)
      timer = setTimeout(updateClock, 60_000 - now.getTime() % 60_000)
    }
    updateClock()
    return () => clearTimeout(timer)
  }, [])

  return <PlayTarget box={[682, 33, 100, 164]} label="Tap the wall clock to hear the cuckoo" className="wall-cuckoo-clock" onTap={() => {
    cuckoo.play(1650)
    discover('clock', 'cuckoo')
  }}>
    <svg viewBox="0 0 100 164" aria-hidden="true" focusable="false">
      <CuckooClockArt time={time} chime={cuckoo.beat} />
    </svg>
  </PlayTarget>
}

export function LivingDiscoveries({ discover, notes, fireLit, lampsOff, curtainsClosed, onCurtains, onMouse }: {
  discover: Discover; notes: PlayNotes; fireLit: boolean; lampsOff: boolean
  curtainsClosed: boolean; onCurtains: () => void; onMouse: () => void
}) {
  const [toy, setToy] = useState(0)
  const mouse = useMoment()
  const toyMoment = useMoment()
  const rug = useMoment()
  const [noteX, setNoteX] = useState(RUG_NOTES[0].x)
  const shadows = useMoment()
  const [shadow, setShadow] = useState(false)
  const toys = ['bunny', 'top', 'train'] as const
  return <div className="shelf-stock discovery-stock" aria-label="Living room discoveries" role="group">
    {SOFA_CUSHIONS.map((box, index) => <SofaCushionButton key={box[0]} box={box} number={index + 1}
      onLift={() => {
        if (index === 2) { mouse.play(2800); discover('cushions', 'boing'); onMouse() }
        else notes([415], true)
      }} />)}
    {mouse.beat !== null && <PlayMoment key={mouse.beat} area={[970, 305, 48, 54]}
      kind="mouse-animal" motion="scurry" travel={-345} drop={103} />}
    <WallCuckooClock discover={discover} />
    <SingleSurprise id="pictures" label="Tap the landscape painting" box={[855, 91, 112, 74]} effectBox={[872, 113, 45, 47]}
      kind="boat" motion="dash" discover={discover} />
    <SingleSurprise id="pictures" label="Tap the flower painting" box={[798, 172, 50, 51]} effectBox={[803, 170, 43, 46]}
      kind="petals" motion="bounce" discover={discover} />
    {(curtainsClosed ? [...CURTAIN_SIDES, CLOSED_CURTAINS] : CURTAIN_SIDES).map(box =>
      <PlayTarget key={box[0]} box={box} label={curtainsClosed ? 'Open the curtains' : 'Close the curtains'}
        pressed={curtainsClosed} onTap={onCurtains} className="curtain-control" />)}
    {fireLit && lampsOff && <PlayTarget box={[1246, 91, 152, 111]} label="Look for the fireplace shadow" clue onTap={() => {
      setShadow(!shadow)
      shadows.play(2600)
      discover('shadows', 'chime')
    }} />}
    {fireLit && lampsOff && shadows.beat !== null && <PlayMoment key={'shadow-' + shadows.beat} area={[1260, 65, 120, 146]}
      kind={shadow ? 'shadows' : 'sleepy-capy'} tone="#8c746b" motion="float" />}
    {RUG_NOTES.map(({ x, pitch }, index) => <PlayTarget key={x} box={[x - 21, RUG_NOTE_Y - 19, 42, 38]}
      label={'Play rug note ' + (index + 1)} className="living-rug-note"
      onTap={() => { setNoteX(x); rug.play(980); notes([pitch]); discover('rug') }} />)}
    {rug.beat !== null && <PlayMoment key={'rug-' + rug.beat} area={[noteX - 24, RUG_NOTE_Y - 41, 48, 59]} kind="note" motion="float" />}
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
      aria-label="Wipe off the mirror" onClick={onClear}><PlayIcon kind="towel" /></button>
  </>
}

export function BathDiscoveries({ discover, shower, active, taps, temperature, onTap, towels, onWrap }: {
  discover: Discover; shower: boolean; active: CharacterId | null
  taps: BathTaps; temperature: BathTemperature | null; onTap: (tap: BathTap) => void
  towels: TowelsInUse; onWrap: (id: BathTowelId, recipient: CharacterId, area: BathTowelArea) => void
}) {
  const [ripples, setRipples] = useState(false)
  const fog = useMoment()
  const [cleared, setCleared] = useState<number | null>(null)
  const previousSteam = useRef({ shower: false, bath: false })
  useEffect(() => {
    const previous = previousSteam.current
    if ((shower && !previous.shower) || (taps.hot && !previous.bath)) fog.play(45_000)
    previousSteam.current = { shower, bath: taps.hot }
  })

  return <div className="shelf-stock discovery-stock" role="group" aria-label="Bathroom discoveries">
    {ripples && <svg className="discovery-overlay" viewBox="0 0 1520 520" aria-hidden="true">
      <path className="bath-ripples" d="M540 282q39-11 88-4t74-2 90 7m-214 4q55 8 106 1t80-1" stroke="#e8f7e7" fill="none" strokeWidth="2.4" />
    </svg>}
    <PlayTarget box={[526, 271, 267, 30]} label="Tap the bath water to make waves" onTap={() => setRipples(true)} />
    <BathtubControls taps={taps} temperature={temperature} onTap={onTap} />
    <BathTowels active={active} worn={towels} onWrap={onWrap} />
    {fog.beat !== null && cleared !== fog.beat && <FoggyMirror key={'mirror-' + fog.beat} discover={discover} onClear={() => setCleared(fog.beat)} />}
  </div>
}

const STORY_NOTES: Record<StoryPage, readonly number[]> = {
  meadow: [523, 659, 784],
  pond: [392, 523, 587],
  'moon garden': [440, 659, 880],
}

function BedroomStorybook({ discover, notes }: { discover: Discover; notes: PlayNotes }) {
  const [pageIndex, setPageIndex] = useState(-1)
  const [play, setPlay] = useState(0)
  const page = STORY_PAGES[pageIndex] ?? null
  const pageLabel = page === null ? 'Open the pop-up storybook'
    : pageIndex === STORY_PAGES.length - 1 ? 'Close the pop-up storybook' : 'Turn a page of the pop-up storybook'

  return <>
    <svg viewBox="0 0 172 116" className="discovery-absolute bedroom-storybook"
      style={playArea([1114, 217, 148, 100])} aria-hidden="true" focusable="false">
      <StorybookArt page={page} animated play={play} />
    </svg>
    <PlayTarget box={page === null ? [1142, 279, 99, 41] : [1117, 294, 142, 25]}
      label={pageLabel} clue={page === null} onTap={() => {
        setPageIndex(current => current + 1 === STORY_PAGES.length ? -1 : current + 1)
        discover('story', 'pop')
      }} />
    {page !== null && <PlayTarget box={[1127, 235, 124, 58]} label={`Play with the pop-up ${page}`} onTap={() => {
      setPlay(current => current + 1)
      notes(STORY_NOTES[page], true)
    }} />}
  </>
}

export function BedroomDiscoveries({ discover, notes }: { discover: Discover; notes: PlayNotes }) {
  const canopy = useMoment()
  return <div className="shelf-stock discovery-stock" aria-label="Bedroom discoveries" role="group">
    <BedroomStorybook discover={discover} notes={notes} />
    <PlayTarget box={[640, 93, 150, 51]} label="Sway the bed canopy" clue onTap={() => { canopy.play(); discover('canopy', 'chime') }}
      className={canopy.beat === null ? 'canopy-control' : 'canopy-control canopy-playing'} />
    {canopy.beat !== null && <PlayMoment key={canopy.beat} area={[684, 106, 48, 58]} kind="star" motion="fall" />}
  </div>
}
