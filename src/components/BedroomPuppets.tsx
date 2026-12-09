import { useState } from 'react'
import type { CSSProperties } from 'react'
import type { CharacterId, Spot } from '../game/model'
import { PUPPET_FLOOR, PUPPET_LABELS, SOCK_PUPPETS } from '../game/sockPuppets'
import type { PuppetHand, SockPuppet, SockPuppets } from '../game/sockPuppets'
import { PlayTarget, useMoment } from './DiscoveryPlay'
import type { Discover } from './DiscoveryPlay'
import { ShelfItem } from './ShelfItems'
import { SockPuppetIcon } from './SockPuppetArt'

export function BedroomPuppets({ active, puppets, discover, onRelease, onEquip, onPlace, onDrag }: {
  active: CharacterId | null
  puppets: SockPuppets
  discover: Discover
  onRelease: () => void
  onEquip: (puppet: SockPuppet, friend: CharacterId, hand?: PuppetHand) => void
  onPlace: (puppet: SockPuppet, position: Spot | null) => void
  onDrag: (dragging: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  const [jumping, setJumping] = useState<readonly SockPuppet[]>([])
  const launch = useMoment()

  function toggleDrawer() {
    setOpen(!open)
    if (open) return
    const tuckedAway = SOCK_PUPPETS.filter(id => !puppets[id])
    if (tuckedAway.length) {
      setJumping(tuckedAway)
      launch.play(1250)
      onRelease()
    }
    discover('puppets')
  }

  function dropPuppet(id: SockPuppet, hit: Element | null, point: Spot) {
    const target = hit?.closest<SVGElement>('[data-puppet-hand]')
    const hand = target?.dataset.puppetHand
    const friend = target?.closest<HTMLElement>('[data-resident]')?.dataset.resident as CharacterId | undefined
    if (friend && (hand === 'left' || hand === 'right')) {
      onEquip(id, friend, hand)
      return
    }
    if (open && hit?.closest('[data-discovery-zone="puppet-drawer"]')) {
      onPlace(id, null)
      return
    }
    const stage = hit?.closest('.room-stage')?.getBoundingClientRect()
    if (!stage?.width || !stage.height) return
    onPlace(id, {
      x: Math.max(34, Math.min(1486, (point.x - stage.left) / stage.width * 1520)),
      y: Math.max(423, Math.min(510, (point.y - stage.top) / stage.height * 520 + 18)),
    })
  }

  return <div className="shelf-stock discovery-stock bedroom-puppets" role="group" aria-label="Sock puppets">
    <PlayTarget box={[1053, 342, 167, open ? 65 : 49]} label={open ? 'Close the sock puppet drawer' : 'Open the sock puppet drawer'}
      className="puppet-drawer-toggle" pressed={open} dropZone="puppet-drawer" clue={!puppets.bunny && !puppets.bear && !open} onTap={toggleDrawer} />
    {SOCK_PUPPETS.map((id, index) => {
      const place = puppets[id]
      if (place?.kind !== 'floor') return null
      const { x, y } = place.position
      const canJump = launch.beat !== null && jumping.includes(id) && place.position === PUPPET_FLOOR[id]
      const motion = {
        '--puppet-jump-x': `calc(100cqh * ${1092 + index * 60 - x} / 520)`,
        '--puppet-jump-y': `calc(100cqh * ${373 - y} / 520)`,
        '--puppet-jump-delay': `${index * 150 + 180}ms`,
        '--puppet-floor-tilt': id === 'bunny' ? '-50deg' : '52deg',
      } as CSSProperties
      return <ShelfItem key={id} id={`sock-puppet-${id}`} label={PUPPET_LABELS[id]} base={[x, y]} active={active} enabled
        className={`sock-puppet-floor${canJump ? ' sock-puppet-jumping' : ''}`} motion={motion} onDragChange={onDrag}
        onDropTarget={(hit, point) => dropPuppet(id, hit, point)} onUse={friend => onEquip(id, friend)}>
        <SockPuppetIcon kind={id} />
      </ShelfItem>
    })}
  </div>
}
