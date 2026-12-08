import { useState } from 'react'
import type { CharacterId } from '../game/model'
import type { RoomId } from '../game/home'
import type { OutsideConditions } from '../game/weather'
import { PlayIcon } from './DiscoveryArt'
import type { PlayArt } from './DiscoveryArt'
import { playArea, PlayMoment, PlayTarget, useMoment } from './DiscoveryPlay'
import type { Discover, PlayBox } from './DiscoveryPlay'
import { ROOM_ICONS, ROOM_LABELS } from './HouseholdHome'
import { ShelfItem } from './ShelfItems'

export type FriendPlayKind = 'towel' | 'towel-off' | 'favorites' | 'greetings' | 'puddles' | 'big-splash' | 'leaves' | 'petals' | 'flowers' | 'sprinkler'
export type FriendPlays = Partial<Record<CharacterId, { kind: FriendPlayKind; beat: number; favorite?: boolean }>>
export type DreamKind = 'puddles' | 'recipes' | 'toy-play' | 'bath-duck' | 'dream' | 'flowers'

export function FriendDiscovery({ moment, dream, onTowelOff }: { moment?: FriendPlays[CharacterId]; dream?: DreamKind; onTowelOff?: () => void }) {
  const symbol = moment?.kind === 'big-splash' ? 'puddles' : moment?.kind === 'towel-off' ? 'star' : moment?.kind
  return <>
    {moment && symbol && <div key={moment.beat} className="friend-discovery-reaction" data-reaction={moment.kind}
      data-greeting={moment.kind === 'greetings' ? moment.beat % 3 : undefined} aria-hidden="true">
      <PlayIcon kind={symbol} />
      {moment.kind === 'greetings' && <PlayIcon className="friendly-second-heart" kind="heart" tone="#e0b1bd" />}
      {moment.favorite && <PlayIcon className="favorite-weather-heart" kind="heart" />}
      {moment.kind === 'greetings' && <svg viewBox="0 0 42 43" className="friend-waving-paw">
        <path d="M9 30q-6-10 0-17 4-4 10-3 9-5 14 1 7 2 4 11-4 15-18 15-6-1-10-7Z"
          fill="#ddbc9c" stroke="#98765d" strokeWidth="2" />
        <path d="m13 15 2 4m6-6 2 5m6-5 2 4" fill="none" stroke="#98765d" strokeWidth="2" strokeLinecap="round" />
      </svg>}
      {moment.kind === 'big-splash' && <div className="friend-wet-prints"><i /><i /><i /></div>}
    </div>}
    {moment?.kind === 'towel' && onTowelOff && <button className="remove-dress-up-towel" type="button" aria-label="Take off the towel turban"
      onPointerDown={event => event.stopPropagation()} onClick={event => { event.stopPropagation(); onTowelOff() }} />}
    {dream && <div className="friend-dream" aria-hidden="true">
      <PlayIcon kind={dream === 'puddles' ? 'fish' : dream === 'recipes' ? 'jelly' : dream} />
    </div>}
  </>
}

const WINDOWS = {
  'living-room': [478, 107, 110, 60], bathroom: [636, 85, 94, 53],
  kitchen: [702, 111, 79, 48], bedroom: [1100, 108, 161, 65], backyard: [1300, 176, 96, 65],
} as const satisfies Record<RoomId, PlayBox>
const MOUSE_STOPS = {
  'living-room': [1098, 405, 62, 54], kitchen: [216, 430, 86, 61], bathroom: [406, 427, 84, 62],
  bedroom: [1308, 408, 87, 58], backyard: [1452, 326, 66, 61],
} as const satisfies Record<RoomId, PlayBox>

export function TravelingVisitors({ room, outside, mouseHere, mouseNext, visitorHere, visitorNext, onMouse, onVisitor, onRoom }: {
  room: RoomId; outside: OutsideConditions; mouseHere: boolean; mouseNext: RoomId | null; visitorHere: boolean; visitorNext: RoomId | null
  onMouse: () => void; onVisitor: () => void; onRoom: (room: RoomId) => void
}) {
  const visitor = useMoment()
  const mouse = useMoment()
  const [mouseOpen, setMouseOpen] = useState(false)
  const [visitorClue, setVisitorClue] = useState<RoomId | null>(null)
  const [mouseClue, setMouseClue] = useState<RoomId | null>(null)
  const [lastVisitor, setLastVisitor] = useState<PlayArt>('visitors')
  const animal: PlayArt = outside.season === 'fall' ? 'leaf' : outside.phase === 'night' ? 'owl'
    : outside.season === 'spring' ? 'butterfly' : 'bird'
  const [wx, wy, ww, wh] = WINDOWS[room]
  const [mx, my, mw, mh] = MOUSE_STOPS[room]
  const mouseFinal = room === 'backyard'
  return <div className="shelf-stock discovery-stock traveling-discoveries">
    {visitorHere && <PlayTarget box={WINDOWS[room]} label={room === 'backyard' ? 'See where the window visitor lands' : 'Watch the visitor at this window'}
      onTap={() => {
        setLastVisitor(animal)
        visitor.play()
        setVisitorClue(visitorNext)
        onVisitor()
      }}><span className="window-visitor-clue"><PlayIcon kind={animal} /></span></PlayTarget>}
    {visitor.beat !== null && <PlayMoment key={'visitor-' + visitor.beat} area={[wx + 5, wy + 4, Math.min(ww, 59), wh - 7]}
      kind={lastVisitor} motion={room === 'backyard' ? 'hop' : 'dash'} travel={90} />}
    {visitorClue && <PlayTarget box={[wx + ww - 13, wy + wh - 10, 46, 43]} label={'Follow the visitor to the ' + ROOM_LABELS[visitorClue]} onTap={() => onRoom(visitorClue)}>
      <span className="room-trail-token">{ROOM_ICONS[visitorClue]}</span>
    </PlayTarget>}
    {mouseHere && <PlayTarget box={MOUSE_STOPS[room]} label={mouseFinal ? 'Open the tiny mouse home' : 'Follow tiny mouse paw prints'} onTap={() => {
      mouse.play(3600)
      if (mouseFinal) setMouseOpen(true)
      setMouseClue(mouseNext)
      onMouse()
    }}><svg viewBox="0 0 100 62" aria-hidden="true">
      {mouseFinal
        ? <g className="little-mouse-door"><path d="M27 56V29q0-26 25-26t25 26v27Z" fill="#b58e70" stroke="#846653" strokeWidth="3" />
          <path d="M36 53V29q0-17 16-17t16 17v24Z" fill="#e7bc95" /><circle cx="59" cy="40" r="3" fill="#a07e5d" /></g>
        : [16, 35, 55, 77].map((x, i) => <g key={x} className="mouse-prints" transform={'translate(' + x + ' ' + (49 - i * 9) + ') rotate(-25)'}>
          <ellipse rx="3.6" ry="2.6" fill="#b59479" /><circle cx="2" cy="-4" r="1.2" fill="#b59479" /><circle cx="-2" cy="-4" r="1.2" fill="#b59479" />
        </g>)}
    </svg></PlayTarget>}
    {mouseOpen && <svg className="discovery-absolute" style={playArea([mx - 62, my - 43, 109, 76])} viewBox="0 0 109 76" aria-hidden="true">
      <path d="M8 73V32q0-28 43-28t43 28v41Z" fill="#b99377" stroke="#826955" strokeWidth="2.5" />
      <ellipse cx="45" cy="64" rx="30" ry="8" fill="#ddad9c" /><path d="M61 42h22v22H61Z" fill="#eec694" />
      <circle cx="62" cy="28" r="11" fill="#cad4bd" stroke="#ebd0a9" strokeWidth="3" />
      <path d="M19 62v-9h22v9m-17-9v-5h14v5" fill="#aabaaa" stroke="#849b8b" strokeWidth="2" />
    </svg>}
    {mouse.beat !== null && <PlayMoment key={'mouse-' + mouse.beat} area={[mx + 5, my + 3, Math.min(mw, 61), mh]} kind="mouse-animal" motion={mouseFinal ? 'peek' : 'dash'} travel={-145} />}
    {mouseClue && <PlayTarget box={[mx + 22, my - 33, 47, 42]} label={'Follow the mouse to the ' + ROOM_LABELS[mouseClue]} onTap={() => onRoom(mouseClue)}>
      <span className="room-trail-token">{ROOM_ICONS[mouseClue]}</span>
    </PlayTarget>}
  </div>
}

const TOYS = ['bear', 'bunny', 'toy-play'] as const
const TOY_NAMES = { bear: 'Teddy bear', bunny: 'Bunny', 'toy-play': 'Sleepy capybara' } as const
type Toy = typeof TOYS[number]
type ToySpot = 'toy-bed' | 'toy-swing' | 'toy-picnic' | 'toy-parade'
const STATIONS = {
  'toy-bed': { box: [799, 271, 63, 58], label: 'Tuck a toy under the quilt', art: 'dream' },
  'toy-swing': { box: [531, 277, 64, 52], label: 'Give a toy a swing', art: 'star' },
  'toy-picnic': { box: [1237, 426, 59, 46], label: 'Sit a toy at the picnic', art: 'picnic' },
  'toy-parade': { box: [871, 433, 185, 59], label: 'Line the toys up for a parade', art: 'parade' },
} as const satisfies Record<ToySpot, { box: PlayBox; label: string; art: PlayArt }>

export function ToyAdventures({ room, discover }: { room: 'bedroom' | 'backyard'; discover: Discover }) {
  const [toy, setToy] = useState<Toy | null>(null)
  const [seated, setSeated] = useState<Partial<Record<ToySpot, Toy>>>({})
  const [parade, setParade] = useState<Toy[]>([])
  const march = useMoment()
  const stations: ToySpot[] = room === 'bedroom' ? ['toy-bed', 'toy-parade'] : ['toy-swing', 'toy-picnic']
  const base = room === 'bedroom' ? [518, 473] : [127, 472]

  function place(spot: ToySpot, chosen: Toy | null) {
    if (spot === 'toy-parade') {
      const nextToy = chosen ?? TOYS.find(item => !parade.includes(item))
      if (!nextToy || parade.includes(nextToy)) return
      const line = [...parade, nextToy]
      setParade(line)
      if (line.length === TOYS.length) { march.play(3300); discover('parade', 'chime') }
      else discover('toy-play', 'pop')
    } else {
      setSeated(previous => ({ ...previous, [spot]: chosen ?? (previous[spot] ? undefined : 'bear') }))
      discover('toy-play', 'boing')
    }
    setToy(null)
  }

  return <div className="shelf-stock discovery-stock toy-adventures" role="group" aria-label="Plushie adventures">
    {TOYS.map((item, index) => <ShelfItem key={item} id={'travel-' + item} label={TOY_NAMES[item] + ' adventure toy'} active={null}
      base={[base[0] + index * 40, base[1]]} className="discovery-shelf travel-toy" enabled pressed={toy === item}
      onToggle={() => setToy(toy === item ? null : item)}
      onDropTarget={target => {
        const zone = target?.closest<HTMLElement>('[data-discovery-zone]')?.dataset.discoveryZone
        const spot = stations.find(candidate => candidate === zone)
        if (spot) place(spot, item)
      }}><PlayIcon kind={item} /></ShelfItem>)}
    {stations.map(spot => {
      const { box, label, art } = STATIONS[spot]
      return <PlayTarget key={spot} box={box} label={label} dropZone={spot} clue={toy !== null}
        className={'toy-landing ' + spot} onTap={() => {
          if (spot === 'toy-parade' && parade.length === TOYS.length) { march.play(3300); discover('parade', 'chime') }
          else place(spot, toy)
        }}>
        {spot === 'toy-parade' ? <span className="toy-line">
          {parade.map((item, index) => <span className={march.beat === null ? undefined : 'toy-marching'} key={item + march.beat}
            style={{ animationDelay: (index * .16) + 's' }}><PlayIcon kind={item} /></span>)}
        </span> : seated[spot] ? <PlayIcon kind={seated[spot]} className={spot === 'toy-swing' ? 'swing-plush' : 'seat-plush'} />
          : toy && <PlayIcon className="toy-spot-mark" kind={art} />}
      </PlayTarget>
    })}
  </div>
}
