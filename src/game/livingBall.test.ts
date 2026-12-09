import { describe, expect, it } from 'vitest'
import { BALL_FLOOR, ballContact, flightPoint, planBall } from './livingBall'
import type { BallFriend } from './livingBall'

const mochi: BallFriend = { id: 'mochi', left: 810, top: 140, width: 300, height: 360 }

describe('living room ball', () => {
  it('aims a low drag at the nearest paw and an elevated drag at the chest', () => {
    const roll = planBall(BALL_FLOOR, { x: 960, y: 463 }, [mochi], false)
    expect(roll).toEqual({ kind: 'roll', from: BALL_FLOOR, to: ballContact(mochi, 'roll', BALL_FLOOR), friend: 'mochi' })
    const toss = planBall(BALL_FLOOR, { x: 960, y: 288 }, [mochi], true)
    expect(toss).toEqual({ kind: 'throw', from: BALL_FLOOR, to: ballContact(mochi, 'throw', BALL_FLOOR), friend: 'mochi' })
    expect(ballContact(mochi, 'roll', { x: 800, y: 450 }).x).toBeLessThan(toss.to.x)
    expect(roll.to.x).toBeGreaterThan(toss.to.x)
  })

  it('meets the first friend along a low swipe and does not hit someone behind the ball', () => {
    const nearby: BallFriend = { ...mochi, id: 'cocoa', left: 962 }
    const farther: BallFriend = { ...mochi, left: 864 }
    const behind: BallFriend = { ...mochi, id: 'matcha', left: 1360 }
    const move = planBall(BALL_FLOOR, { x: 1216, y: 458 }, [farther, behind, nearby], false)
    expect(move).toMatchObject({ kind: 'roll', friend: 'cocoa' })
  })

  it('keeps misses inside the room and follows a high arc or a grounded return', () => {
    const miss = planBall(BALL_FLOOR, { x: -120, y: 100 }, [], true)
    expect(miss.to).toEqual({ x: 18, y: 414 })
    const feet = ballContact(mochi, 'roll', BALL_FLOOR)
    const bounce = flightPoint(BALL_FLOOR, feet, 'throw', .5)
    const rolling = flightPoint(feet, BALL_FLOOR, 'roll', .5)
    expect(bounce.y).toBeLessThan(390)
    expect(rolling.y).toBeGreaterThanOrEqual(Math.min(feet.y, BALL_FLOOR.y))
    expect(flightPoint(feet, BALL_FLOOR, 'roll', 1)).toEqual(BALL_FLOOR)
  })
})
