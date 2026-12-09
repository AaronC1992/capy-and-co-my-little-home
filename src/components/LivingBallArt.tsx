import type { BallPose } from '../game/livingBall'

export function BallShape() {
  return <>
    <circle r="13.5" fill="#e9bd74" stroke="#ad7e49" strokeWidth="1.5" />
    <path d="M-12 5Q-1-5 10-8l2 4Q0 0-9 10Z" fill="#d89496" />
    <path d="M-8-8q4-4 8-3" stroke="#fff2c8" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M-10 8q8 7 17 1" stroke="#bf8b53" strokeWidth="1.6" opacity=".45" fill="none" />
  </>
}

export function BallPaws({ pose, fur, light }: { pose: BallPose; fur: string; light: string }) {
  return <g data-ball-pose={pose.kind} className={`ball-friend-${pose.kind}`} pointerEvents="none">
    {pose.kind === 'catch' ? <>
      <g transform="translate(250 381) scale(1.8)"><BallShape /></g>
      {[-1, 1].map(side => <g key={side} transform={`translate(${250 + side * 73} 398) scale(${-side} 1)`}>
        <path d="M-8 10q-17-10-9-23 7-11 22-8 12 3 25-2 14-5 16 6 2 13-15 21Q8 19-8 10Z" fill={fur} stroke="#89664e" strokeWidth="3" />
        <path d="M31-17q8-1 10 5m-13 1q7 0 10 5" fill="none" stroke={light} strokeWidth="2.8" strokeLinecap="round" />
      </g>)}
      <path d="M200 342v-12m-7 6h14m93 6v-12m-7 6h14" fill="none" stroke="#f5c780" strokeWidth="4" strokeLinecap="round" />
    </> : <g transform={`translate(${250 + pose.side * 80} 398) scale(${pose.side} 1)`}>
      {pose.kind === 'throw' ? <g className="ball-throwing-paw">
        <path d="M-12 5q-11-14 2-25 8-7 20-6l15-6q15-6 17 7 1 11-13 16l-17 10q-14 10-24 4Z" fill={fur} stroke="#89664e" strokeWidth="3" />
        <path d="M28-27q7-1 9 4m-13 3q7-1 9 5" fill="none" stroke={light} strokeWidth="3" strokeLinecap="round" />
      </g> : <g className="ball-pushing-paw">
        <path d="M-14-10Q-4-29 11-22 25-15 28 3l11 17q8 16-3 22-14 6-27-13-23-15-23-39Z" fill={fur} stroke="#89664e" strokeWidth="3" />
        <path d="M23 24q7-1 11 5m-15 3q7 0 10 6" fill="none" stroke={light} strokeWidth="3" strokeLinecap="round" />
      </g>}
    </g>}
  </g>
}
