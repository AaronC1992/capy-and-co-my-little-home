import { useCallback, useEffect, useState } from 'react'
import { nextFlowerWilt } from '../game/backyard'
import type { BackyardState } from '../game/backyard'

export function useFlowerClock(yard: BackyardState) {
  const [clock] = useState(() => ({
    played: yard.playTime ?? 0,
    since: typeof document !== 'undefined' && document.hidden ? null : performance.now(),
  }))
  const read = useCallback(() => Math.floor(clock.played + (clock.since === null ? 0 : performance.now() - clock.since)), [clock])
  const [time, setTime] = useState(clock.played)
  const [running, setRunning] = useState(clock.since !== null)
  const next = nextFlowerWilt(yard, time)

  useEffect(() => {
    function visibility() {
      if (document.hidden) {
        clock.played = read()
        clock.since = null
      } else {
        clock.since ??= performance.now()
      }
      setTime(read())
      setRunning(!document.hidden)
    }
    document.addEventListener('visibilitychange', visibility)
    return () => document.removeEventListener('visibilitychange', visibility)
  }, [clock, read])

  useEffect(() => {
    if (!running || next === undefined) return
    const timer = window.setTimeout(() => setTime(read()), Math.max(1, next - read() + 1))
    return () => window.clearTimeout(timer)
  }, [next, read, running, time])

  return { time, read }
}
