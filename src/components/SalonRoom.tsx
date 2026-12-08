import type { RoomId } from '../game/home'
import { SPRING_MORNING } from '../game/weather'
import type { OutsideConditions } from '../game/weather'
import { BackyardRoom } from './BackyardRoom'
import { BathroomRoom } from './BathroomRoom'
import { BedroomRoom } from './BedroomRoom'
import { KitchenRoom } from './KitchenRoom'
import { LivingRoom } from './LivingRoom'

export function SalonRoom({ room = 'living-room', outside = SPRING_MORNING }: { room?: RoomId; outside?: OutsideConditions }) {
  return <svg className="salon-room" data-room={room} data-season={outside.season} data-phase={outside.phase} data-weather={outside.weather} viewBox="0 0 1520 520" aria-hidden="true">
    {room === 'backyard' ? <BackyardRoom outside={outside} /> : room === 'kitchen' ? <KitchenRoom outside={outside} />
      : room === 'bedroom' ? <BedroomRoom outside={outside} /> : room === 'bathroom' ? <BathroomRoom outside={outside} /> : <LivingRoom outside={outside} />}
  </svg>
}
