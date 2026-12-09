import type { CharacterId, Spot } from './model'

export const SOCK_PUPPETS = ['bunny', 'bear'] as const
export type SockPuppet = (typeof SOCK_PUPPETS)[number]
export type PuppetHand = 'left' | 'right'
export type PuppetPlacement = { kind: 'floor'; position: Spot } | { kind: 'worn'; friend: CharacterId; hand: PuppetHand }
export type SockPuppets = Partial<Record<SockPuppet, PuppetPlacement>>
export type PuppetHands = Partial<Record<PuppetHand, SockPuppet>>

export const PUPPET_LABELS = { bunny: 'Bunny sock puppet', bear: 'Bear sock puppet' } satisfies Record<SockPuppet, string>
export const PUPPET_FLOOR = { bunny: { x: 1060, y: 455 }, bear: { x: 1170, y: 466 } } satisfies Record<SockPuppet, Spot>

export function releaseSockPuppets(puppets: SockPuppets): SockPuppets {
  const next = { ...puppets }
  for (const id of SOCK_PUPPETS) next[id] ??= { kind: 'floor', position: PUPPET_FLOOR[id] }
  return next
}

export function putOnSockPuppet(puppets: SockPuppets, id: SockPuppet, friend: CharacterId, hand?: PuppetHand): SockPuppets {
  if (puppets[id]?.kind !== 'floor') return puppets
  const occupied = puppetHands(puppets, friend)
  const side = hand ?? (occupied.left ? 'right' : 'left')
  const previous = occupied[side]
  const next: SockPuppets = { ...puppets, [id]: { kind: 'worn', friend, hand: side } }
  if (previous) next[previous] = { kind: 'floor', position: PUPPET_FLOOR[previous] }
  return next
}

export function puppetHands(puppets: SockPuppets, friend: CharacterId): PuppetHands {
  const hands: PuppetHands = {}
  for (const id of SOCK_PUPPETS) {
    const placed = puppets[id]
    if (placed?.kind === 'worn' && placed.friend === friend) hands[placed.hand] = id
  }
  return hands
}
