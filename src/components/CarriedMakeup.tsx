import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { MakeupStroke } from '../game/makeupApply'
import type { MakeupAim, MakeupChange, MakeupJob } from '../game/makeupApply'
import { CHARACTERS, STAGE } from '../game/model'
import type { CharacterId, Looks, Spot } from '../game/model'
import { makeupTip, MakeupToolShapes } from './Makeup'
import { Icon } from './Icon'

export type ApplyMakeup = (recipient: CharacterId, change: MakeupChange) => void
export type MakeupCompletion = { at: Spot; stage: HTMLElement }

const REACH = 60
const BADGE_RADIUS = 21
const CENTER = 22

function feedbackPosition(probe: Spot, finger: Spot, bounds: DOMRect): Spot {
  const above = Math.min(finger.y, probe.y) - 31
  const y = above >= bounds.top + BADGE_RADIUS ? above : Math.max(finger.y, probe.y) + 42
  return {
    x: Math.max(bounds.left + BADGE_RADIUS, Math.min(bounds.right - BADGE_RADIUS, probe.x)),
    y: Math.min(bounds.bottom - BADGE_RADIUS, y),
  }
}

export function MakeupApplied({ at, stage }: MakeupCompletion) {
  return createPortal(<div className="makeup-done-badge" style={{ left: at.x, top: at.y }} aria-hidden="true"><Icon name="check" size={23} /></div>, stage)
}

// The timer sits above the finger, and the check moves with the room when the player lets go.
export function CarriedMakeup({ job, room, client, touch, looks, fps, onApply, onComplete, onContact }: {
  job: MakeupJob; room: HTMLElement; client: Spot; touch: boolean; looks: Looks; fps: number; onApply: ApplyMakeup
  onComplete: (completion: MakeupCompletion) => void
  onContact: (contact: boolean) => void
}) {
  const svg = useRef<SVGSVGElement>(null)
  const badge = useRef<SVGSVGElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const latest = useRef({ client, looks, onApply, onComplete, fps })
  useLayoutEffect(() => { latest.current = { client, looks, onApply, onComplete, fps } })
  const [tipX, tipY] = makeupTip(job)
  useLayoutEffect(() => {
    const sessions = new Map<CharacterId, MakeupStroke>()
    let frame: number, last = -Infinity
    // Frames update the element directly so the tool never has to re-render while it works.
    const show = (progress: number, at?: Spot) => {
      svg.current?.toggleAttribute('data-applying', !!at)
      badge.current?.toggleAttribute('data-active', !!at)
      if (at && badge.current) {
        badge.current.style.left = `${at.x}px`
        badge.current.style.top = `${at.y}px`
      }
      ring.current?.setAttribute('stroke-dashoffset', String(1 - progress))
    }
    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      const { client, looks, onApply, onComplete, fps } = latest.current
      if (now - last < 1000 / fps - 1) return
      last = now
      const matrix = svg.current?.getScreenCTM(), bounds = room.getBoundingClientRect()
      if (!matrix || document.hidden || client.x < bounds.left || client.x > bounds.right || client.y < bounds.top || client.y > bounds.bottom) {
        sessions.clear()
        onContact(false)
        show(0)
        return
      }
      const probe = new DOMPoint(tipX, tipY).matrixTransform(matrix)
      let best: { id: CharacterId; stroke: MakeupStroke; aim: MakeupAim } | null = null
      const idle: MakeupStroke[] = []
      for (const { id } of CHARACTERS) {
        const canvas = room.querySelector<SVGSVGElement>(`[data-resident="${id}"] .resident-swing > svg`)
        const picture = canvas?.getScreenCTM()
        if (!picture) { sessions.delete(id); continue }
        const at = probe.matrixTransform(picture.inverse())
        if (at.x < -REACH || at.x > STAGE.width + REACH || at.y < -REACH || at.y > STAGE.height + REACH) { sessions.delete(id); continue }
        let stroke = sessions.get(id)
        if (!stroke) {
          stroke = new MakeupStroke(job, now)
          sessions.set(id, stroke)
        }
        const extraReach = touch ? Math.min(24, 8 / Math.hypot(picture.a, picture.b)) : 0
        const aim = stroke.aim(at, looks[id], extraReach)
        if (aim && (!best || aim.distance < best.aim.distance)) {
          if (best) idle.push(best.stroke)
          best = { id, stroke, aim }
        } else idle.push(stroke)
      }
      // Only the friend the tip is closest to is worked on; anyone else's clock stops.
      for (const stroke of idle) stroke.hold(null, now)
      onContact(!!best)
      if (!best) { show(0); return }
      const { progress, change } = best.stroke.hold(best.aim, now)
      const position = feedbackPosition(probe, client, bounds)
      if (change) {
        show(0)
        const stage = room.querySelector<HTMLElement>('.room-stage')
        if (stage) {
          const stageBox = stage.getBoundingClientRect()
          onComplete({ stage, at: { x: position.x - stageBox.left, y: position.y - stageBox.top } })
        }
        onApply(best.id, change)
      } else show(progress, position)
    }
    frame = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(frame); onContact(false) }
  }, [room, job, tipX, tipY, touch, onContact])

  return <>
    <svg ref={svg} className={touch ? 'carried-makeup-touch' : undefined} viewBox="0 0 24 24" aria-hidden="true" overflow="visible">
      <MakeupToolShapes job={job} />
      <circle className="makeup-tip-mark" cx={tipX} cy={tipY} r="3" fill="none" stroke="#fffcf2" strokeWidth="1.3" />
    </svg>
    {createPortal(<svg ref={badge} className="makeup-progress-badge" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx={CENTER} cy={CENTER} r="20" fill="#fff7e9" stroke="#8b7468" strokeWidth="1.3" />
      <circle cx={CENTER} cy={CENTER} r="15.5" fill="none" stroke="#dddcbd" strokeWidth="4" />
      <circle ref={ring} cx={CENTER} cy={CENTER} r="15.5" fill="none" stroke="#5e885e" strokeWidth="4" strokeLinecap="round"
        transform="rotate(-90 22 22)" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
      <path d="M22 15q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7Z" fill="#75956c" />
    </svg>, document.body)}
  </>
}
