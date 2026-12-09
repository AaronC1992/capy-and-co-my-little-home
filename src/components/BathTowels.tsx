import type { BathTowelArea, BathTowelId, BathTowels as TowelsInUse } from '../game/bath'
import type { CharacterId } from '../game/model'
import { BATH_TOWEL_IDS } from '../game/bath'
import { HangingTowelArt } from './BathTowelArt'
import { ShelfItem } from './ShelfItems'

const TOWEL_RACK = {
  peach: { label: 'Peach hanging towel', x: 381, bottom: 324, width: 62 },
  mint: { label: 'Mint hanging towel', x: 442, bottom: 299, width: 46 },
} as const

export function BathTowels({ active, worn, onWrap }: {
  active: CharacterId | null
  worn: TowelsInUse
  onWrap: (id: BathTowelId, recipient: CharacterId, area: BathTowelArea) => void
}) {
  return BATH_TOWEL_IDS.map(id => {
    if (worn[id]) return null
    const { label, x, bottom, width } = TOWEL_RACK[id]
    return <ShelfItem key={id} id={`hanging-towel-${id}`} label={label} base={[x, bottom]} active={active} enabled
      motion={{ width: `${width / 15.2}%` }} onUse={recipient => onWrap(id, recipient, 'hair')}
      onDropTarget={(hit, point) => {
        const canvas = hit?.closest<SVGSVGElement>('svg[data-resident-canvas]')
        const resident = canvas?.closest<HTMLElement>('[data-resident]')?.dataset.resident as CharacterId | undefined
        const matrix = canvas?.getScreenCTM()
        if (!resident || !matrix) return
        const local = new DOMPoint(point.x, point.y).matrixTransform(matrix.inverse())
        const hair = local.y < 343 || !!hit?.closest('.hair')
        onWrap(id, resident, hair ? 'hair' : 'body')
      }}><HangingTowelArt id={id} /></ShelfItem>
  })
}
