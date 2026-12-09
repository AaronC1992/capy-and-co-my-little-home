export function WindowBird() {
  return <g stroke="#566474" strokeWidth="1.15" strokeLinejoin="round">
    <path className="window-bird-wing window-bird-wing-far" d="M4 0Q-4-14-13-16q0 10 9 19Z" fill="#8194a3" />
    <path d="M-9 0-23-5l4 5-5 3 16 2Z" fill="#667c8e" />
    <path d="M-14 1q5-6 14-5l4-3q6-5 11 0l2 4 5 2-6 2q-2 6-10 7-9 2-20-7Z" fill="#7894a3" />
    <path d="M-11 2q10 3 16-2 6-4 11 0-1 7-10 8-9 2-17-6Z" fill="#efdcbc" stroke="none" />
    <path d="m16-3 6 2-6 2Z" fill="#dba773" />
    <path className="window-bird-wing" d="M5-2Q-5-14-21-15q4 11 16 15l5 3Z" fill="#607e92" />
    <circle cx="12" cy="-5" r="1.35" fill="#3f4d5a" stroke="none" />
  </g>
}

function WindowOwl() {
  return <g stroke="#564655" strokeWidth="1.15" strokeLinejoin="round">
    <path className="window-bird-wing window-bird-wing-far" d="M4 2Q-9-21-21-19q-3 5 3 12l-3-1Q-14 3 1 8Z" fill="#9a7d85" />
    <path d="M-10-1-25-3l3 5-3 4 15 1Z" fill="#806777" />
    <path d="M-16 2q5-7 14-7 1-4 5-7l1-6 6 4q4-1 8 0l5-3-1 7q4 6 0 12-5 8-17 8-14 1-21-8Z" fill="#a38188" />
    <path d="M-9 5q8 2 14-2 7-4 16-2-5 9-16 9-8 0-14-5Z" fill="#d9b9a4" stroke="none" />
    <path className="window-bird-wing" d="M4 0Q-3-16-18-18q-5-1-9 2 2 6 9 9l-5-1q3 6 11 9l-4 .5q6 6 14 6 5 0 6-7.5Z" fill="#8b6c7b" />
    <path d="M15-8q-4-5-8-2-5 4-1 10 5 5 10 0 5 2 8-3 2-5-2-7-3-2-7 2Z" fill="#efdbc1" />
    <circle cx="10" cy="-5" r="2.4" fill="#453a4b" stroke="#d8ab6e" /><circle cx="21" cy="-5.5" r="1.7" fill="#453a4b" stroke="none" />
    <path d="M14-2l5-1-1 4Z" fill="#dfab70" strokeWidth=".8" />
  </g>
}

export function WindowBirdFlight({ aspectCorrection = 1, nocturnal = false }: { aspectCorrection?: number; nocturnal?: boolean }) {
  return <g className="window-bird-flight" data-window-bird={nocturnal ? 'owl' : 'bird'} transform="translate(-30 68)">
    <g transform={`scale(1 ${aspectCorrection})`}>{nocturnal ? <WindowOwl /> : <WindowBird />}</g>
  </g>
}
