import { BAKING_TOOL_LABELS } from '../game/bakingTools'
import type { BakingTool } from '../game/bakingTools'
import type { RoomId } from '../game/home'
import { BakingToolArt } from './BakingToolArt'
import { PlayMoment, PlayTarget, useMoment } from './DiscoveryPlay'
import type { PlayBox } from './DiscoveryPlay'

const HIDING_PLACES: Record<RoomId, { tool: BakingTool; box: PlayBox; label: string }> = {
  'living-room': { tool: 'paw', box: [1097, 459, 52, 46], label: 'Peek under the rug corner' },
  bathroom: { tool: 'star', box: [552, 209, 48, 42], label: 'Look behind the folded washcloth' },
  bedroom: { tool: 'moon', box: [1290, 289, 47, 50], label: 'Look in the story nook' },
  backyard: { tool: 'flower', box: [1334, 280, 49, 53], label: 'Peek beside the shed planter' },
  kitchen: { tool: 'muffin-stamp', box: [890, 116, 49, 43], label: 'Look behind the freezer frost' },
}

export function HiddenBakingTool({ room, found, onFind }: {
  room: RoomId; found?: readonly BakingTool[]; onFind: (tool: BakingTool) => void
}) {
  const { tool, box, label } = HIDING_PLACES[room]
  const moment = useMoment()
  const [x, y, width] = box
  return <>
    {!found?.includes(tool) && <PlayTarget box={box} label={label} className="hidden-baking-tool" onTap={() => {
      moment.play(1900)
      onFind(tool)
    }}><svg viewBox="0 0 44 44" aria-hidden="true">
      <path d="M28 24q0 7 6 7-6 0-6 7 0-7-6-7 6 0 6-7Z" fill="#fff2c3" stroke="#b29869" strokeWidth="1.2" />
    </svg></PlayTarget>}
    {moment.beat !== null && <PlayMoment key={moment.beat} area={[x + width / 2 - 33, y - 55, 66, 67]} motion="bounce">
      <BakingToolArt tool={tool} />
    </PlayMoment>}
    {moment.beat !== null && <span role="status" className="sr-only">{BAKING_TOOL_LABELS[tool]} found</span>}
  </>
}
