import { useId, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { ROOMS } from '../game/home'
import type { PreparedServing } from '../game/kitchen'
import { createLook } from '../game/model'
import { POLISHES } from '../game/nails'
import { BowlArt, OvenArt } from './BakingStation'
import { PolishBottle } from './BathroomRoom'
import { Capybara } from './Capybara'
import { ROOM_ICONS } from './HouseholdHome'
import { Icon } from './Icon'
import { BakedArt, BlenderArt, CuttingBoardArt, DrinkArt, EmptyCupArt, IngredientArt, KnifeArt, PlateArt, SliceArt } from './KitchenServing'
import { CameraArt } from './LivingItems'
import { NailPlate, PawPad, PolishBrush } from './NailArt'
import { OutfitIcon } from './Outfit'
import { PlushIcon } from './Plushies'

const MOCHI = createLook('mochi')
const BISCUIT = createLook('biscuit')
const DRESSED = { ...MOCHI, outfit: 'party' } as const
const BRUSHED = { ...MOCHI, hair: MOCHI.hair.map(lock => ({ ...lock, bendX: 40, bendY: 13, flow: 1 })) }
const PICNIC = { kind: 'plate', ingredients: ['apple', 'blueberries'] } as const
const SMOOTHIE = { kind: 'drink', ingredients: ['strawberry', 'blueberries', 'ice'], mix: .36 } as const

const LESSONS = [
  { id: 'rooms', label: 'Look around', icon: <span>{ROOM_ICONS['living-room']}</span>, caption: 'Tap a room. Swipe the wall or floor to see more.' },
  { id: 'friends', label: 'Friends', icon: <Icon name="friends" size={25} />, caption: 'Tap the friends button. Pick a friend to play here.' },
  { id: 'move', label: 'Move', icon: <Icon name="arrow" size={25} />, caption: 'Pick up a friend and drag them to a new spot.' },
  { id: 'hair', label: 'Hair', icon: <Icon name="brush" size={26} />, caption: 'Drag the brush from its rack through Mochi’s hair.' },
  { id: 'dress', label: 'Dress up', icon: <OutfitIcon outfit="party" />, caption: 'Tap the wardrobe. Tap an outfit to try it on.' },
  { id: 'paws', label: 'Paint paws', icon: <PolishBottle color={POLISHES.Peony} />, caption: 'Drag nail polish to a friend. Pick a color and paint a nail.' },
  { id: 'snack', label: 'Make a plate', icon: <PlateArt ingredients={PICNIC.ingredients} />, caption: 'Put food on the board. Drag the knife over it to chop. Drag slices to the plate and tap Finish.' },
  { id: 'blend', label: 'Blend a drink', icon: <DrinkArt drink={SMOOTHIE} />, caption: 'Hold the blender to mix. Drag an empty cup to the blender when you’re ready to pour.' },
  { id: 'bake', label: 'Bake a treat', icon: <BakedArt recipe="cookies" />, caption: 'Match the recipe pictures. Drag ingredients into the bowl, tap the oven, then tap again when your treat is ready.' },
  { id: 'cuddle', label: 'Toys', icon: <PlushIcon plush="bear" />, caption: 'Drag a teddy to a friend for a cuddle.' },
  { id: 'photo', label: 'Pictures', icon: <Icon name="camera" size={24} />, caption: 'Tap the camera. Tap Snap! to save your picture.' },
] as const

type Lesson = typeof LESSONS[number]['id']
type Point = readonly [number, number]

function Gesture({ from, to = from, delay = 0, hold = false, children }: { from: Point; to?: Point; delay?: number; hold?: boolean; children?: ReactNode }) {
  const arrow = useId()
  const [x, y] = from
  const [endX, endY] = to
  const drag = x !== endX || y !== endY
  const style = { '--guide-x': `${endX - x}px`, '--guide-y': `${endY - y}px`, animationDelay: `${delay}s` } as CSSProperties
  return <>
    {drag && <>
      <defs><marker id={arrow} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto">
        <path d="m1 1 7 4-7 4" fill="none" stroke="#486a5d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </marker></defs>
      <path d={`M${x} ${y}L${endX} ${endY}`} fill="none" stroke="#486a5d" strokeWidth="3" strokeDasharray="5 5" markerEnd={`url(#${arrow})`} />
    </>}
    <g transform={`translate(${x} ${y})`}>
      <circle className="guide-touch-ring" r="12" fill="#fff8e5" fillOpacity=".6" stroke="#486a5d" strokeWidth="2.5" style={style} />
      {hold && <circle className="guide-hold-ring" r="16" fill="none" stroke="#468b6c" strokeWidth="3" pathLength="1" strokeDasharray="1" style={style} />}
      <g className={drag ? 'guide-drag' : hold ? undefined : 'guide-tap'} style={style}>
        {children}
        <path d="M-3 19V3C-3-2 3-2 3 3v9c1-3 6-3 7 0 2-2 6-1 7 2 4-2 7 1 7 5v8c0 6-3 11-8 14H4c-5-5-11-13-13-17-2-5 3-8 6-5Z"
          fill="#fff4db" stroke="#614d41" strokeWidth="2" strokeLinejoin="round" />
      </g>
    </g>
  </>
}

function Item({ x, y, size, children }: { x: number; y: number; size: number; children: ReactNode }) {
  return <svg x={x} y={y} width={size} height={size} viewBox="0 0 48 48">{children}</svg>
}

function Friend({ look = MOCHI, x = 50, y = 28, holding, eating }: {
  look?: typeof MOCHI; x?: number; y?: number; holding?: 'bear'; eating?: PreparedServing
}) {
  return <Capybara x={x} y={y} width="120" height="150" viewBox="115 58 270 426" look={look}
    graphics="low" mood="happy" holding={holding} eating={eating} aria-hidden="true" />
}

function GuideFrame({ children }: { children: ReactNode }) {
  return <svg className="guide-frame" viewBox="0 0 220 196" aria-hidden="true">
    <path d="M0 148h220v48H0Z" fill="#fffaf2" opacity=".58" /><path d="M0 148h220" stroke="#fffaf2" strokeWidth="4" />
    {children}
  </svg>
}

function Shelf() {
  return <path d="M18 116h75v8H18Zm9 8h8v13h-8Zm49 0h8v13h-8Z" fill="#c69a73" stroke="#a57c61" strokeWidth="1.5" />
}

function Illustration({ lesson }: { lesson: Lesson }) {
  switch (lesson) {
    case 'rooms':
      return <>
        <GuideFrame>
          <rect x="11" y="16" width="198" height="51" rx="11" fill="#fffaf2" />
          {ROOMS.map((room, index) => <g key={room} transform={`translate(${17 + index * 48} 21)`}>
            <rect width="42" height="39" rx="8" fill={index === 0 ? '#e0eadc' : '#f7f0e6'} />
            <text x="21" y="28" fontSize="22" textAnchor="middle">{ROOM_ICONS[room]}</text>
          </g>)}
          <Friend y={48} /><Gesture from={[36, 42]} />
        </GuideFrame>
        <GuideFrame>
          <g className="guide-panorama">
            <rect x="6" y="16" width="61" height="76" rx="18" fill="#cde5e7" stroke="#bd9f7c" strokeWidth="5" />
            <path d="M36 18v70M8 55h56" stroke="#bd9f7c" strokeWidth="3" />
            <path d="M45 151v-28q0-15 17-15h99q15 0 15 15v28Z" fill="#daa5a5" stroke="#b98181" strokeWidth="2.5" />
            <rect x="33" y="129" width="155" height="29" rx="12" fill="#ebc1b5" stroke="#b98181" strokeWidth="2.5" />
            <Item x={137} y={37} size={112}><CameraArt /></Item>
          </g>
          <Gesture from={[164, 159]} to={[60, 159]} delay={0.45} />
        </GuideFrame>
      </>
    case 'friends':
      return <>
        <GuideFrame>
          <rect x="60" y="28" width="94" height="62" rx="14" fill="#fffaf2" stroke="#a1b493" strokeWidth="2" />
          <Item x={80} y={31} size={53}><Icon name="friends" size={48} /></Item>
          <Friend y={68} /><Gesture from={[116, 65]} />
        </GuideFrame>
        <GuideFrame>
          <rect x="24" y="32" width="172" height="106" rx="14" fill="#fffaf2" stroke="#a1b493" strokeWidth="2" />
          <Friend x={13} y={1} /><Friend x={87} y={1} look={BISCUIT} />
          <Gesture from={[146, 89]} delay={0.45} />
        </GuideFrame>
      </>
    case 'move':
      return <>
        <GuideFrame>
          <ellipse cx="56" cy="153" rx="32" ry="8" fill="#d3e5c7" />
          <Gesture from={[56, 126]} to={[147, 126]}>
            <Friend x={-60} y={-108} />
          </Gesture>
        </GuideFrame>
        <GuideFrame>
          <ellipse cx="147" cy="153" rx="32" ry="8" fill="#d3e5c7" />
          <Friend x={87} y={18} />
          <Item x={158} y={35} size={31}><Icon name="sparkles" size={48} /></Item>
        </GuideFrame>
      </>
    case 'hair':
      return <>
        <GuideFrame>
          <Shelf /><Friend x={92} y={24} />
          <Gesture from={[51, 103]} to={[150, 61]}>
            <Item x={-18} y={-40} size={39}><Icon name="brush" size={48} /></Item>
          </Gesture>
        </GuideFrame>
        <GuideFrame>
          <Friend x={49} look={BRUSHED} />
          <Item x={154} y={29} size={32}><Icon name="sparkles" size={48} /></Item>
        </GuideFrame>
      </>
    case 'dress':
      return <>
        <GuideFrame>
          <rect x="26" y="36" width="83" height="113" rx="9" fill="#debfa5" stroke="#a9826e" strokeWidth="3" />
          <rect x="35" y="46" width="29" height="91" rx="10" fill="#ebcfb8" stroke="#bf9b81" strokeWidth="2" />
          <rect x="70" y="46" width="29" height="91" rx="10" fill="#ebcfb8" stroke="#bf9b81" strokeWidth="2" />
          <circle cx="57" cy="96" r="3" fill="#997655" /><circle cx="77" cy="96" r="3" fill="#997655" />
          <rect x="126" y="49" width="72" height="69" rx="12" fill="#fffaf2" stroke="#a1b493" strokeWidth="2" />
          <Item x={130} y={47} size={64}><OutfitIcon outfit="party" /></Item>
          <Gesture from={[61, 96]} /><Gesture from={[163, 92]} delay={0.6} />
        </GuideFrame>
        <GuideFrame>
          <Friend look={DRESSED} /><Item x={153} y={66} size={30}><Icon name="sparkles" size={48} /></Item>
        </GuideFrame>
      </>
    case 'paws':
      return <>
        <GuideFrame>
          <Shelf /><Friend x={94} y={31} />
          <Gesture from={[52, 98]} to={[149, 111]}>
            <Item x={-18} y={-38} size={38}><PolishBottle color={POLISHES.Peony} /></Item>
          </Gesture>
        </GuideFrame>
        <GuideFrame>
          <g transform="translate(107 58) scale(.86)">
            <PawPad paw="Left fingers" fur="#c69b74" light="#e9c4a0" />
            <g transform="translate(-47 17)"><NailPlate color={null} /></g>
            <g transform="translate(0 5)"><NailPlate color="Peony" /></g>
            <g transform="translate(47 17)"><NailPlate color={null} /></g>
          </g>
          <g transform="translate(108 62)"><PolishBrush color="Peony" /></g>
          <Gesture from={[138, 32]} delay={0.5} />
        </GuideFrame>
      </>
    case 'snack':
      return <>
        <GuideFrame>
          <Item x={63} y={60} size={147}><CuttingBoardArt /></Item>
          <Item x={105} y={77} size={63}><IngredientArt ingredient="apple" /></Item>
          <Gesture from={[49, 72]} to={[130, 107]}>
            <Item x={-31} y={-39} size={62}><KnifeArt /></Item>
          </Gesture>
        </GuideFrame>
        <GuideFrame>
          <Item x={10} y={63} size={105}><CuttingBoardArt /></Item>
          <Item x={106} y={76} size={101}><PlateArt ingredients={['apple']} /></Item>
          <Item x={33} y={87} size={52}><SliceArt ingredient="apple" /></Item>
          <Gesture from={[70, 102]} to={[155, 120]} delay={1.4}>
            <Item x={-26} y={-27} size={52}><SliceArt ingredient="apple" /></Item>
          </Gesture>
          <Gesture from={[161, 122]} delay={2.9} />
        </GuideFrame>
      </>
    case 'blend':
      return <>
        <GuideFrame>
          <Item x={105} y={34} size={94}><BlenderArt ingredients={['blueberries', 'ice']} ready /></Item>
          <Shelf />
          <Gesture from={[49, 102]} to={[153, 65]}>
            <Item x={-25} y={-39} size={50}><IngredientArt ingredient="strawberry" /></Item>
          </Gesture>
          <Gesture from={[147, 113]} delay={1.55} hold />
        </GuideFrame>
        <GuideFrame>
          <Item x={23} y={32} size={105}><BlenderArt ingredients={SMOOTHIE.ingredients} mix={SMOOTHIE.mix} /></Item>
          <Item x={95} y={77} size={74}><DrinkArt drink={SMOOTHIE} /></Item>
          <Gesture from={[174, 123]} to={[108, 111]} delay={2.45}>
            <Item x={-27} y={-39} size={52}><EmptyCupArt /></Item>
          </Gesture>
        </GuideFrame>
      </>
    case 'bake':
      return <>
        <GuideFrame>
          <rect x="30" y="22" width="160" height="51" rx="9" fill="#fff3db" stroke="#bd947a" strokeWidth="2" />
          <Item x={34} y={29} size={36}><IngredientArt ingredient="flour" /></Item>
          <Item x={73} y={29} size={36}><IngredientArt ingredient="butter" /></Item>
          <Item x={111} y={29} size={36}><IngredientArt ingredient="sugar" /></Item>
          <Item x={149} y={29} size={36}><IngredientArt ingredient="chocolate" /></Item>
          <Item x={108} y={78} size={84}><BowlArt full /></Item>
          <Gesture from={[57, 112]} to={[148, 117]}>
            <Item x={-26} y={-40} size={51}><IngredientArt ingredient="chocolate" /></Item>
          </Gesture>
        </GuideFrame>
        <GuideFrame>
          <Item x={17} y={28} size={133}><OvenArt phase="ready" recipe="cookies" /></Item>
          <Gesture from={[84, 94]} delay={1.6} />
          <Item x={143} y={87} size={67}><BakedArt recipe="cookies" /></Item>
        </GuideFrame>
      </>
    case 'cuddle':
      return <>
        <GuideFrame>
          <Shelf /><Friend x={94} y={31} />
          <Gesture from={[52, 100]} to={[145, 111]}>
            <Item x={-24} y={-34} size={48}><PlushIcon plush="bear" /></Item>
          </Gesture>
        </GuideFrame>
        <GuideFrame>
          <Friend holding="bear" />
          <Item x={151} y={55} size={31}><Icon name="heart" size={48} /></Item>
        </GuideFrame>
      </>
    case 'photo':
      return <>
        <GuideFrame>
          <Item x={6} y={35} size={111}><CameraArt /></Item><Friend x={94} y={28} />
          <Gesture from={[62, 68]} />
        </GuideFrame>
        <GuideFrame>
          <rect x="56" y="14" width="108" height="135" rx="9" fill="#fffaf2" stroke="#b4a4c5" strokeWidth="2.5" />
          <rect x="65" y="23" width="90" height="104" rx="6" fill="#e1d8ef" />
          <Capybara x="76" y="29" width="68" height="92" look={DRESSED} viewBox="105 45 290 440" graphics="low" mood="happy" />
          <rect x="89" y="152" width="42" height="32" rx="9" fill="#6c8368" />
          <g color="#fffaf2"><Item x={97} y={155} size={26}><Icon name="camera" size={48} /></Item></g>
          <Gesture from={[115, 156]} delay={0.6} />
        </GuideFrame>
      </>
  }
}

export default function PlayGuide({ onClose }: { onClose: () => void }) {
  const [lesson, setLesson] = useState<(typeof LESSONS)[number]>(LESSONS[0])
  const [replay, setReplay] = useState(0)
  return <div className="play-guide">
    <div className="guide-topics" role="group" aria-label="Things to try">
      {LESSONS.map(item => <button key={item.id} type="button" className="guide-topic" aria-pressed={lesson.id === item.id}
        onClick={() => { setLesson(item); setReplay(value => value + 1) }}>
        <span className="guide-topic-art" aria-hidden="true">{item.icon}</span>{item.label}
      </button>)}
    </div>
    <figure className={`guide-demo guide-${lesson.id}`}>
      <div className="guide-storyboard" key={`${lesson.id}-${replay}`}>
        <Illustration lesson={lesson.id} />
        <span className="guide-next" aria-hidden="true"><Icon name="arrow" size={21} /></span>
      </div>
      <figcaption className="guide-caption">
        <span aria-live="polite">{lesson.caption}</span>
        <button className="round-button guide-replay" type="button" aria-label="Watch again" onClick={() => setReplay(value => value + 1)}>
          <Icon name="reset" size={20} />
        </button>
      </figcaption>
    </figure>
    <button className="primary-button guide-done" type="button" onClick={onClose}>Let’s play <Icon name="arrow" size={19} /></button>
    <details className="guide-grownups">
      <summary>For grown-ups</summary>
      <p>Use Tab to focus a control and Enter or Space to use it. Use the arrow keys on the room to look around, or on a friend’s name to move them. Press Escape to close Help.</p>
      <p>Looks and pictures stay in this browser. Download favorites before clearing browser data.</p>
    </details>
  </div>
}
