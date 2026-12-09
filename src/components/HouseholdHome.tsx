import { ROOMS, SNACK_LABELS } from '../game/home'
import { servingName } from '../game/kitchen'
import type { HomeState, RoomId } from '../game/home'
import { CHARACTERS } from '../game/model'
import type { CharacterId } from '../game/model'
import { useTouchTap } from './useTouchTap'

export const ROOM_LABELS: Record<RoomId, string> = {
  'living-room': 'Living room',
  bathroom: 'Bathroom',
  bedroom: 'Bedroom',
  kitchen: 'Kitchen',
  backyard: 'Backyard',
}

export const ROOM_ICONS: Record<RoomId, string> = {
  'living-room': '🛋️', bathroom: '🛁', bedroom: '🛏️', kitchen: '🍽️', backyard: '🌳',
}

export function RoomNavigation({ room, onRoom }: { room: RoomId; onRoom: (room: RoomId) => void }) {
  return <nav className="room-navigation" aria-label="Rooms in the house">
    {ROOMS.map(item => <RoomButton key={item} room={item} current={room === item} onRoom={onRoom} />)}
  </nav>
}

function RoomButton({ room, current, onRoom }: { room: RoomId; current: boolean; onRoom: (room: RoomId) => void }) {
  const tap = useTouchTap(() => onRoom(room))
  return <button type="button" className="room-button" aria-current={current ? 'page' : undefined} aria-pressed={current} {...tap}>
    <span className="room-button-icon" aria-hidden="true">{ROOM_ICONS[room]}</span>
    <span>{ROOM_LABELS[room]}</span>
  </button>
}

export function ActivityStatus({ home, resident, rinseMessage }: {
  home: HomeState
  resident: CharacterId
  rinseMessage?: string
}) {
  const activeCharacter = home.activity?.kind === 'feed' || home.activity?.kind === 'nap' || home.activity?.resident === resident
    ? CHARACTERS.find(character => character.id === home.activity?.resident)?.name : null
  const messages = activeCharacter && home.activity ? {
    toy: home.sleepers?.includes(home.activity.resident) ? `${activeCharacter} is snuggling the plushie.` : `${activeCharacter} is hugging the plushie!`,
    music: home.musicPlaying ? 'The radio is playing. Everyone is dancing!' : 'The radio is off.',
    dance: `${activeCharacter} is dancing to the music!`,
    bath: null,
    nap: home.sleepers?.includes(home.activity.resident) ? `${activeCharacter} is tucked in for a nap.` : `${activeCharacter} had a cozy nap.`,
    story: null,
    prepare: null,
    feed: home.activity.snack && `${activeCharacter} enjoyed ${typeof home.activity.snack === 'string' ? SNACK_LABELS[home.activity.snack] : `their ${servingName(home.activity.snack).toLowerCase()}`}!`,
  }[home.activity.kind] : null
  return <p className="activity-status" role="status">{rinseMessage ?? messages}</p>
}
