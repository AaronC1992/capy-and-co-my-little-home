import { describe, expect, it } from 'vitest'
import { BATH_TAPS_OFF, bathTemperature, placeBathTowel, toggleBathTap } from './bath'

describe('bathtub taps', () => {
  it('mixes the two knobs and leaves the other one on when a knob is turned off', () => {
    const cold = toggleBathTap(BATH_TAPS_OFF, 'cold')
    const warm = toggleBathTap(cold, 'hot')
    const hot = toggleBathTap(warm, 'cold')
    expect([BATH_TAPS_OFF, cold, warm, hot, toggleBathTap(hot, 'hot')].map(bathTemperature))
      .toEqual([null, 'cold', 'warm', 'hot', null])
  })

  it('starts the faucet warm and shuts off both knobs in a single tap', () => {
    expect(bathTemperature(toggleBathTap(BATH_TAPS_OFF, 'faucet'))).toBe('warm')
    expect(toggleBathTap({ cold: true, hot: true }, 'faucet')).toEqual(BATH_TAPS_OFF)
    expect(toggleBathTap({ cold: false, hot: true }, 'faucet')).toEqual(BATH_TAPS_OFF)
  })
})

describe('hanging bath towels', () => {
  it('can go on separate areas or separate friends', () => {
    const hair = placeBathTowel({}, 'peach', 'mochi', 'hair')
    expect(placeBathTowel(hair, 'mint', 'mochi', 'body')).toEqual({
      peach: { recipient: 'mochi', area: 'hair' },
      mint: { recipient: 'mochi', area: 'body' },
    })
    expect(placeBathTowel(hair, 'mint', 'biscuit', 'hair')).toEqual({
      peach: { recipient: 'mochi', area: 'hair' },
      mint: { recipient: 'biscuit', area: 'hair' },
    })
  })

  it('returns the old towel to the rack when a new towel is put on the same area', () => {
    const hair = placeBathTowel({}, 'peach', 'mochi', 'hair')
    expect(placeBathTowel(hair, 'mint', 'mochi', 'hair')).toEqual({ mint: { recipient: 'mochi', area: 'hair' } })
  })
})
