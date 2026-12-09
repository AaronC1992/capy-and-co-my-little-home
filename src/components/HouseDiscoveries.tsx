import { useState } from 'react'
import type { CharacterId } from '../game/model'
import type { RoomId } from '../game/home'
import { PlayIcon } from './DiscoveryArt'
import { playArea, PlayMoment, PlayTarget, useMoment } from './DiscoveryPlay'
import type { PlayBox } from './DiscoveryPlay'
import { ROOM_ICONS, ROOM_LABELS } from './HouseholdHome'

export type FriendPlayKind = 'favorites' | 'greetings' | 'puddles' | 'big-splash' | 'leaves' | 'petals' | 'flowers' | 'sprinkler'
export type FriendPlays = Partial<Record<CharacterId, { kind: FriendPlayKind; beat: number; favorite?: boolean }>>
export type DreamKind = 'puddles' | 'recipes' | 'sleepy-capy' | 'boat' | 'dream' | 'flowers'

export function FriendDiscovery({ moment, dream }: { moment?: FriendPlays[CharacterId]; dream?: DreamKind }) {
  const symbol = moment?.kind === 'big-splash' ? 'puddles' : moment?.kind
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
    {dream && <div className="friend-dream" aria-hidden="true">
      <PlayIcon kind={dream === 'puddles' ? 'fish' : dream === 'recipes' ? 'jelly' : dream} />
    </div>}
  </>
}

const MOUSE_STOPS = {
  'living-room': [1098, 405, 62, 54], kitchen: [216, 430, 86, 61], bathroom: [406, 427, 84, 62],
  bedroom: [1308, 408, 87, 58], backyard: [1452, 326, 66, 61],
} as const satisfies Record<RoomId, PlayBox>

export function MouseTrail({ room, mouseHere, mouseNext, onMouse, onRoom }: {
  room: RoomId; mouseHere: boolean; mouseNext: RoomId | null
  onMouse: () => void; onRoom: (room: RoomId) => void
}) {
  const mouse = useMoment()
  const [mouseOpen, setMouseOpen] = useState(false)
  const [mouseClue, setMouseClue] = useState<RoomId | null>(null)
  const [mx, my, mw, mh] = MOUSE_STOPS[room]
  const mouseFinal = room === 'backyard'
  return <div className="shelf-stock discovery-stock">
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
    {mouse.beat !== null && <PlayMoment key={'mouse-' + mouse.beat} area={[mx + 5, my + 3, Math.min(mw, 61), mh]}
      kind="mouse-animal" motion={mouseFinal ? 'peek' : 'scurry'} travel={-145} />}
    {mouseClue && <PlayTarget box={[mx + 22, my - 33, 47, 42]} label={'Follow the mouse to the ' + ROOM_LABELS[mouseClue]} onTap={() => onRoom(mouseClue)}>
      <span className="room-trail-token">{ROOM_ICONS[mouseClue]}</span>
    </PlayTarget>}
  </div>
}
