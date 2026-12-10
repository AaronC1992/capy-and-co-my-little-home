import { useRef, useState } from 'react'
import { brewSpotTaken } from '../game/kitchen'
import type { KitchenState, WarmBrew } from '../game/kitchen'
import { PlayTarget } from './DiscoveryPlay'
import { HotCupArt } from './KitchenServing'
import { revealInRoom } from './RoomView'
import { ShelfItem } from './ShelfItems'

const STATIONS = ['tea', 'coffee'] as const

export function BrewingArt() {
  return <>
    <g className="tea-kettle" strokeLinecap="round" strokeLinejoin="round">
      <path d="M261 274v-15q0-17 16-17t17 17l-1 12" fill="none" stroke="#716858" strokeWidth="5" />
      <path d="M290 272q8 5 13-7l5 1q-2 16-14 17Z" fill="#edbd77" stroke="#a78556" strokeWidth="2" />
      <path d="M256 284q1-12 10-18h22q11 4 11 17 0 10-22 11-21 0-21-10Z" fill="#edbd77" stroke="#a78556" strokeWidth="2" />
      <path d="M266 266q2-7 11-7t11 7Z" fill="#f6d397" stroke="#a78556" strokeWidth="2" />
      <path d="M277 259v-4m-14 24q0-6 5-9" fill="none" stroke="#fff0c5" strokeWidth="2.5" />
      <path d="M272 286q0-7 7-7 0 7-7 7Zm0 1 6-6" fill="#8ea675" stroke="#6f8764" strokeWidth="1" />
    </g>
    <g stroke="#a46b64" strokeWidth="2" strokeLinejoin="round">
      <path d="M435 238h59v53h-15v-36h-44Z" fill="#bc8277" />
      <path d="M426 238q0-13 13-13h42q13 0 13 13v9h-68Z" fill="#daa499" />
      <path d="M434 238h46m6 17v31" fill="none" stroke="#f3c7ac" strokeWidth="2" strokeLinecap="round" />
      <path d="M451 247h20v5h-4v5h-12v-5h-4Z" fill="#8c6a61" />
      <path d="M433 293q0-5 5-5h53q5 0 5 5v4h-63Z" fill="#b67d72" />
      <path d="M440 291h38" stroke="#f4c8b0" strokeWidth="1.5" strokeLinecap="round" />
      <circle className="coffee-lamp" cx="483" cy="235" r="3.5" fill="#f2db9a" />
    </g>
  </>
}

export function KitchenBrewing({ kitchen, pouring, onBrew }: {
  kitchen: KitchenState
  pouring: WarmBrew | undefined
  onBrew: (brew: WarmBrew) => void
}) {
  const station = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState<WarmBrew | null>(null)

  function selectCup(brew: WarmBrew) {
    const next = selected === brew ? null : brew
    setSelected(next)
    if (next) revealInRoom(station.current?.querySelector(`[data-brew-zone="${next}"] button`) ?? null)
  }

  function brewCup(brew: WarmBrew) {
    if (pouring || brewSpotTaken(kitchen, brew)) return
    setSelected(null)
    onBrew(brew)
  }

  return <div ref={station} className="kitchen-brewing" data-pouring={pouring} role="group" aria-label="Coffee and tea station">
    {STATIONS.map(brew => {
      const tea = brew === 'tea'
      const blocked = brewSpotTaken(kitchen, brew)
      if (brew === pouring) return null
      return <ShelfItem key={brew} id={`empty-${brew}-cup`} label={tea ? 'Empty teacup' : 'Empty coffee cup'}
        base={[tea ? 91 : 179, 198]} active={null} enabled={!blocked && !pouring} className="kitchen-hot-cup hutch-pantry-item"
        pressed={selected === brew && !blocked} onToggle={() => selectCup(brew)}
        onDropTarget={target => { if (target?.closest(`[data-brew-zone="${brew}"]`)) brewCup(brew) }}>
        <HotCupArt brew={brew} />
      </ShelfItem>
    })}
    {STATIONS.map(brew => {
      const tea = brew === 'tea'
      return <div key={brew} data-brew-zone={brew} data-drop-zone={`brew-${brew}`}>
        <PlayTarget box={tea ? [248, 240, 92, 57] : [426, 223, 70, 74]}
          className="brew-appliance" pressed={selected === brew}
          label={tea ? 'Tea kettle' : 'Coffee maker'} onTap={() => { if (selected === brew) brewCup(brew) }} />
      </div>
    })}
    {pouring && <svg viewBox="0 0 1520 520" className="kitchen-pour-stream hot-pour" aria-hidden="true">
      <path d={pouring === 'tea' ? 'M312 264q5 1 6 9' : 'M461 256q-1 7 1 13'}
        stroke={pouring === 'tea' ? '#c28152' : '#825641'} strokeWidth="3.8" strokeLinecap="round" fill="none" />
    </svg>}
  </div>
}
