import type { CharacterId } from './model'

export type BathTemperature = 'cold' | 'warm' | 'hot'
export type BathPose = BathTemperature | 'still'
export type BathRinsePhase = 'dive' | 'rise'
export type BathTap = 'cold' | 'hot' | 'faucet'
export type BathTaps = { hot: boolean; cold: boolean }

export const BATH_TAPS_OFF: BathTaps = { hot: false, cold: false }
export const BATH_SOAP_DELAY = 5_000
export const BATH_RINSE_TIME = { dive: 860, rise: 460 } satisfies Record<BathRinsePhase, number>

export function bathTemperature(taps: BathTaps): BathTemperature | null {
  return taps.hot ? taps.cold ? 'warm' : 'hot' : taps.cold ? 'cold' : null
}

export function toggleBathTap(taps: BathTaps, tap: BathTap): BathTaps {
  if (tap === 'faucet') return taps.hot || taps.cold ? BATH_TAPS_OFF : { hot: true, cold: true }
  return { ...taps, [tap]: !taps[tap] }
}

export const BATH_TOWEL_IDS = ['peach', 'mint'] as const
export type BathTowelId = (typeof BATH_TOWEL_IDS)[number]
export type BathTowelArea = 'hair' | 'body'
export type BathTowels = Partial<Record<BathTowelId, { recipient: CharacterId; area: BathTowelArea }>>

export function placeBathTowel(towels: BathTowels, id: BathTowelId, recipient: CharacterId, area: BathTowelArea): BathTowels {
  const next = { ...towels, [id]: { recipient, area } }
  for (const other of BATH_TOWEL_IDS) {
    if (other !== id && towels[other]?.recipient === recipient && towels[other]?.area === area) delete next[other]
  }
  return next
}
