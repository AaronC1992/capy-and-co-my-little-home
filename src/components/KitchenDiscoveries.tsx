import { useState } from 'react'
import type { Picnic } from '../game/discoveries'
import type { Ingredient } from '../game/kitchen'
import { PlayIcon } from './DiscoveryArt'
import { PlayMoment, PlayTarget, useMoment } from './DiscoveryPlay'
import type { Discover } from './DiscoveryPlay'
import type { PlayNotes } from './IndoorDiscoveries'

export function KitchenDiscoveries({ batter, picnic, discover, notes, make, pack }: {
  batter: Ingredient | null; picnic: Picnic | undefined
  discover: Discover; notes: PlayNotes; make: (kind: 'make-jelly' | 'warm-drink', ingredient?: Ingredient) => void; pack: () => void
}) {
  const [bowl, setBowl] = useState(0)
  const song = useMoment()
  return <>
    {[1164, 1210, 1256].map((x, index) => <PlayTarget key={x} box={[x, 192, 43, 47]} label={'Tap spoon on dish ' + (index + 1)}
      onTap={() => {
        setBowl(index)
        song.play(850)
        notes([[523, 659, 880][index]], batter !== null)
        discover('spoons')
      }}><svg viewBox="0 0 46 43" aria-hidden="true">
        <path d="M8 24h31q-4 14-15 14T8 24Z" fill={['#a9c3b3', '#d9aaaa', '#b0b7d0'][index]} stroke="#8d7973" strokeWidth="1.7" />
        <path d="m31 4-8 20" stroke="#b28d67" strokeWidth="4" strokeLinecap="round" /><ellipse cx="30" cy="8" rx="4" ry="6" fill="#d0ad85" />
      </svg></PlayTarget>)}
    {song.beat !== null && <PlayMoment key={song.beat} area={[1171 + bowl * 46, 160, 34, 44]} kind="note" motion="float" />}
    <PlayTarget box={[1107, 172, 48, 54]} label="Make wobbly jelly" dropZone="jelly" onTap={() => make('make-jelly')}>
      <PlayIcon kind="jelly" />
    </PlayTarget>
    <PlayTarget box={[1304, 191, 55, 51]} label="Make a warm drink" dropZone="warm-drink" onTap={() => make('warm-drink')}>
      <PlayIcon kind="steam" />
    </PlayTarget>
    <PlayTarget box={[1221, 390, 74, 65]} label="Pack food and a drink for a picnic" dropZone="picnic" onTap={pack}
      pressed={Boolean(picnic?.food || picnic?.drink)} className="picnic-pack">
      <PlayIcon kind="picnic" />
      {picnic?.food && <span className="basket-food"><PlayIcon kind="jelly" /></span>}
      {picnic?.drink && <span className="basket-drink"><PlayIcon kind="steam" /></span>}
    </PlayTarget>
  </>
}
