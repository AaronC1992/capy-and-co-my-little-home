import { HIDDEN_MAGNETS, LETTER_MAGNETS } from '../game/fridgeMagnets'
import type { MagnetPlacement } from '../game/fridgeMagnets'
import type { RoomId } from '../game/home'
import { PlayMoment, PlayTarget, useMoment } from './DiscoveryPlay'
import { LetterMagnetArt } from './LetterMagnetArt'

function HiddenLetter({ id, x, y, collected, onFind }: {
  id: number; x: number; y: number; collected: boolean; onFind: (id: number) => void
}) {
  const moment = useMoment()
  const letter = LETTER_MAGNETS[id]
  const icon = <svg viewBox="-21 -21 42 42" aria-hidden="true">
    <g transform={`rotate(${id % 2 ? 12 : -12})`}><LetterMagnetArt letter={letter} color={id} /></g>
  </svg>

  return <>
    {!collected && <PlayTarget box={[x - 21, y - 21, 42, 42]} label={`Collect letter ${letter}`} clue
      className="hidden-letter-magnet" onTap={() => {
        moment.play()
        onFind(id)
      }}>{icon}</PlayTarget>}
    {moment.beat !== null && <>
      <PlayMoment key={moment.beat} area={[x - 21, y - 30, 42, 42]} motion="float">{icon}</PlayMoment>
      <span className="sr-only" role="status">Letter {letter} added to the fridge</span>
    </>}
  </>
}

export function HiddenLetterMagnets({ room, moves, onFind }: {
  room: RoomId; moves: readonly MagnetPlacement[]; onFind: (id: number) => void
}) {
  const collected = new Set(moves.map(magnet => magnet.id))
  return <div className="shelf-stock discovery-stock hidden-letter-magnets" aria-label="Hidden letter magnets" role="group">
    {HIDDEN_MAGNETS.filter(magnet => magnet.room === room).map(({ id, x, y }) =>
      <HiddenLetter key={id} id={id} x={x} y={y} collected={collected.has(id)} onFind={onFind} />)}
  </div>
}
