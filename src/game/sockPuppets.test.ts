import { expect, it } from 'vitest'
import { PUPPET_FLOOR, puppetHands, putOnSockPuppet, releaseSockPuppets } from './sockPuppets'

it('releases each puppet once and assigns the two toys to separate hands', () => {
  const floor = releaseSockPuppets({})
  const bunny = putOnSockPuppet(floor, 'bunny', 'mochi')
  const both = putOnSockPuppet(bunny, 'bear', 'mochi')
  expect(puppetHands(both, 'mochi')).toEqual({ left: 'bunny', right: 'bear' })
  expect(releaseSockPuppets(both)).toEqual(both)
  expect(putOnSockPuppet(both, 'bunny', 'cocoa')).toBe(both)
})

it('sets the displaced puppet on the floor when the player picks an occupied hand', () => {
  const bunny = putOnSockPuppet(releaseSockPuppets({}), 'bunny', 'mochi', 'right')
  const bear = putOnSockPuppet(bunny, 'bear', 'mochi', 'right')
  expect(puppetHands(bear, 'mochi')).toEqual({ right: 'bear' })
  expect(bear.bunny).toEqual({ kind: 'floor', position: PUPPET_FLOOR.bunny })
})
