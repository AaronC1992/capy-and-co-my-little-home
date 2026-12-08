import type { ReactNode } from 'react'
import type { Shoes } from '../game/model'

type Pair = Exclude<Shoes, 'none'>

export const SHOE_LABELS: Record<Pair, string> = {
  runners: 'Mint runners', 'high-tops': 'Starlight high-tops', 'rain-boots': 'Puddle boots',
  'trail-boots': 'Trail boots', flats: 'Ribbon flats', slippers: 'Bunny slippers', clogs: 'Garden clogs',
  'daisy-sandals': 'Daisy sandals', 'sea-sandals': 'Sea glass sandals', 'flip-flops': 'Sunset flip-flops',
  'splash-boots': 'Blue splash rain boots', 'snow-boots': 'Fleece snow boots', 'maple-boots': 'Maple lace-up boots',
  'petal-sneakers': 'Petal sneakers', 'palm-sandals': 'Palm sandals',
}

// One left shoe, toe pointing outwards. Its reflection fits the right foot.
const ART: Record<Pair, { sole: string; upper: ReactNode; footbed?: string }> = {
  runners: { sole: '#ffedd1', upper: <>
    <path d="M-29 3q0-10 13-13l11-11 10 6q7 4 19-3l4 20q-24 8-57 1Z" fill="#84cdbd" />
    <path d="m-12-6 9-6 13 5 14-6" fill="none" stroke="#fff5d9" strokeWidth="4" />
    <path d="m-10-12 7 3m-3-8 7 3" stroke="#477d79" />
  </> },
  'high-tops': { sole: '#f9e7e5', upper: <>
    <path d="M-29 3q0-9 13-13l8-7 2-15 27 2 5 33q-27 7-55 0Z" fill="#9584c4" />
    <path d="M-28 1q2-8 11-9l6 12Z" fill="#fff1dc" />
    <path d="m8-22 2 4 5 1-4 3 1 5-4-3-5 2 2-5-3-3 5-1Z" fill="#ffdd86" strokeWidth="1" />
    <path d="m-10-13 7 2m-5-8 7 2" stroke="#fff1dc" />
  </> },
  'rain-boots': { sole: '#bd8256', upper: <>
    <path d="M-30 3q0-11 15-14l5-21 32 1 3 34q-27 7-55 0Z" fill="#f5cb59" />
    <path d="m-11-34 34 1-1 7-34-1Z" fill="#ed9a55" />
    <path d="M6-21q-8 9-2 11 8 2 2-11Z" fill="#83c7d3" strokeWidth="1.4" />
    <path d="M-23-2q2-4 8-5" fill="none" stroke="#fff4bb" />
  </> },
  'trail-boots': { sole: '#8c6759', upper: <>
    <path d="M-30 2q0-10 14-13l9-17 26-1 8 30q-29 9-57 1Z" fill="#c88c61" />
    <path d="m-6-28 24-2 3 7-27 2Z" fill="#829879" />
    <path d="m-10-15 13-4-9 10 13-4" fill="none" stroke="#ffdfa0" strokeWidth="3" />
    <path d="m13-13 3 12" stroke="#9a654e" />
  </> },
  flats: { sole: '#ca9598', upper: <>
    <path d="M-30 2q3-14 18-14Q5 0 23-15l4 17q-32 9-57 0Z" fill="#eda9b8" />
    <path d="M-12-9q-15-12-15-2t15 2q7-16 13-10t-13 10Z" fill="#c65e88" />
    <circle cx="-12" cy="-9" r="3" fill="#ffe5ad" />
  </> },
  slippers: { sole: '#ceacb6', upper: <>
    <path d="M-30 2q-3-18 13-20 11-4 21 8 12 3 19-7l4 19q-28 8-57 0Z" fill="#f6dce1" />
    <path d="M-18-15q-11-18-5-20 6-1 10 18m3 0q-3-20 4-20 6 1 2 22" fill="#f6dce1" />
    <path d="m-21-29 5 9m11-10-1 9" stroke="#e7a9b4" />
    <circle cx="-21" cy="-8" r="2" fill="#644d50" stroke="none" /><circle cx="-12" cy="-8" r="2" fill="#644d50" stroke="none" />
    <path d="m-19-4 5 0-2.5 3Z" fill="#cb8295" stroke="none" />
  </> },
  clogs: { sole: '#93a984', upper: <>
    <path d="M-30 2q0-18 17-20 12-2 22 8l13 4 4 9q-28 7-56-1Z" fill="#b6d688" />
    <path d="M6-11q11 2 16-10l3 4Q18-3 7-5Z" fill="#87b49c" />
    <path d="M-18-9h1m7-4h1m-2 8h1" stroke="#62826b" strokeWidth="3.8" />
    <circle cx="7" cy="-8" r="2.4" fill="#ffe4a3" />
  </> },
  'daisy-sandals': { sole: '#d4a576', footbed: '#f5dfb4', upper: <>
    <path d="M-27 0q5-17 18-20l5 6Q-18-9-21 2Z" fill="#f4b66e" />
    <path d="M-8-19q16 3 29-6l3 6Q9-9-7-12Z" fill="#f4b66e" />
    <path d="M-12-17q-8-6-9 0-1 4 6 4-3 7 2 7 4 0 4-6 7 3 8-2 0-4-7-4 3-7-2-7-4 0-2 8Z" fill="#fff7df" strokeWidth="1.3" />
    <circle cx="-11" cy="-15" r="2.7" fill="#e8a545" strokeWidth="1" />
  </> },
  'sea-sandals': { sole: '#8ba9a1', footbed: '#f5dfc4', upper: <>
    <path d="M-27-1q3-11 12-17l5 5Q-20-6-21 2Z" fill="#81cabb" />
    <path d="M-4-21q11 4 25 0l3 5q-16 6-29 1Z" fill="#6bb8bb" />
    <path d="M-15-16q7-4 13-4l2 5-11 4Z" fill="#a1ddd0" />
    <rect x="8" y="-22" width="8" height="7" rx="2" fill="#f6d67e" strokeWidth="1.5" />
  </> },
  'flip-flops': { sole: '#e79592', footbed: '#f8c4a7', upper: <>
    <path d="M-27 1q3-12 14-15 16-2 36 11l-1 6Q4-9-12-8-19-8-22 3Z" fill="#f28c9b" />
    <circle cx="-12" cy="-12" r="4" fill="#ffdf83" strokeWidth="1.4" />
  </> },
  'splash-boots': { sole: '#526d81', upper: <>
    <path d="M-29 2q0-10 14-13l5-19 32 1 4 31q-31 8-55 0Z" fill="#87bccd" />
    <path d="M-11-32h34v7h-35Z" fill="#6e9bad" />
    <path d="M-27-2q13 1 17-4t14 0 20-3" fill="none" stroke="#fff2d5" strokeWidth="3.5" />
    <circle cx="8" cy="-18" r="3" fill="#fde095" strokeWidth="1.1" />
  </> },
  'snow-boots': { sole: '#6d7093', upper: <>
    <path d="M-30 2q-1-12 14-15l5-18 33-2 4 35q-31 7-56 0Z" fill="#9e9ac9" />
    <path d="M-12-31q-1-5 4-5 5-3 11-1 5-2 12-1 8-2 9 4l-1 7q-4 4-9 2-7 3-13 1-8 3-14 0Z" fill="#fff3da" />
    <path d="M8-22v14m-6-11 12 8m0-8L2-11" stroke="#f7ede7" strokeWidth="2" />
    <path d="m-20 0 1 3m8-3 1 3m8-3 1 3" stroke="#867eab" strokeWidth="2" />
  </> },
  'maple-boots': { sole: '#755d58', upper: <>
    <path d="M-30 2q0-11 14-14l6-15 30-3 6 32q-29 9-56 0Z" fill="#b8785e" />
    <path d="M-9-27l29-3 2 7-32 3Z" fill="#d4a36c" />
    <path d="M-8-18l11 1-12 4 12 1-12 5" fill="none" stroke="#f6d69a" strokeWidth="2.5" />
    <path d="M11-16q10-3 9 7-7 3-9-7Z" fill="#ebbd80" strokeWidth="1.35" />
  </> },
  'petal-sneakers': { sole: '#fff0da', upper: <>
    <path d="M-29 2q-1-10 13-14l9-9 12 5q11 2 18-1l4 19q-25 7-56 0Z" fill="#baaad5" />
    <path d="M-29 0q3-8 12-10l5 13Z" fill="#f1e6d9" />
    <path d="m-9-14 7 2m-11 2 7 2" stroke="#fff0db" />
    <path d="M11-9q-5-7-8-3t4 4q-3 5 1 6t3-4q5 5 7 1t-4-4q2-5-1-6t-2 6Z" fill="#f8d6bb" strokeWidth="1.15" />
    <circle cx="11" cy="-9" r="2" fill="#e7b667" stroke="none" />
  </> },
  'palm-sandals': { sole: '#a68363', footbed: '#efcf9d', upper: <>
    <path d="M-26 3q4-13 16-20l5 5Q-18-1-20 4ZM-13-16q20 3 34-6l3 5Q8-5-11-10Z" fill="#799f80" />
    <path d="M0-16q7-3 13-1l1 5q-8 1-15 2Z" fill="#efc885" strokeWidth="1.4" />
    <path d="M-16-5q5-2 10 1" fill="none" stroke="#e0ddb4" strokeWidth="2" />
  </> },
}

function ShoeArt({ pair, empty = false }: { pair: Pair; empty?: boolean }) {
  const { upper, sole, footbed } = ART[pair]
  return <g stroke="#705958" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
    {empty && footbed && <path d="M-29 3q-2-13 14-20 15-9 37-7l5 26q-24 9-56 1Z" fill={footbed} />}
    {upper}
    <path d="M-30 1q25 6 56-1l2 5q-4 5-30 6-21 1-28-5Z" fill={sole} />
  </g>
}

export function ShoeIcon({ pair }: { pair: Pair }) {
  return <svg className="wearable-icon" viewBox="-64 -40 128 55" aria-hidden="true" focusable="false">
    <g transform="translate(-31 0)"><ShoeArt pair={pair} empty /></g>
    <g transform="translate(31 0) scale(-1 1)"><ShoeArt pair={pair} empty /></g>
  </svg>
}

export function WornShoes({ pair }: { pair: Pair }) {
  return <g data-shoes={pair} pointerEvents="none" aria-hidden="true">
    <g className="foot foot-left"><g transform="translate(182 464)"><ShoeArt pair={pair} /></g></g>
    <g className="foot foot-right"><g transform="translate(318 464) scale(-1 1)"><ShoeArt pair={pair} /></g></g>
  </g>
}
