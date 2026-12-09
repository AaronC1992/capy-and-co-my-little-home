export const STORY_PAGES = ['meadow', 'pond', 'moon garden'] as const
export type StoryPage = typeof STORY_PAGES[number]

const LEFT_PAGE = 'M86 88q-29-11-66-5L7 108q43-8 79 5Z'
const RIGHT_PAGE = 'M86 88q29-11 66-5l13 25q-43-8-79 5Z'

function Meadow() {
  return <>
    <circle cx="45" cy="40" r="12" fill="#f3d28e" stroke="#d3aa73" />
    <path d="M24 86V73Q40 48 64 62l26 10q26-32 58-7v21l-62 8Z" fill="#a7bd8d" stroke="#899e76" />
    <path d="M24 84q22-15 43-4t42-5q22-10 39-3v14l-62 8Z" fill="#c5cd94" stroke="#9bab7f" />
    <path d="M29 88q18-7 32-2m53 1q15-6 31-3" fill="none" stroke="#e2e4ad" strokeLinecap="round" />
    <g transform="translate(85 87)">
      <g className="storybook-bunny">
        <path d="M-13 1H9l3 5h-27Z" fill="#f1dfb8" stroke="#b7a084" />
        <circle cx="-15" cy="-11" r="7" fill="#fcf5e6" stroke="#a78c7a" />
        <path d="M-15-3q-2-17 12-22 16-4 19 16 0 9-14 10h-12q-4-1-5-4Z" fill="#f0dfc7" stroke="#a78c7a" />
        <path d="M-2-29q-10-10-6-25 5-5 10 3 5 9 5 19m-2 2q0-17 8-24 5-4 7 2 1 10-7 24" fill="#f0dfc7" stroke="#a78c7a" strokeLinecap="round" />
        <path d="M-3-49q0 8 5 15m14-15q-2 9-7 16" fill="none" stroke="#d7a6a8" strokeWidth="3" strokeLinecap="round" />
        <path d="M-4-30q4-7 14-5 9 2 11 11 1 9-11 10-13 1-17-6-2-7 3-10Z" fill="#f7e8d4" stroke="#a78c7a" />
        <circle cx="12" cy="-26" r="1.65" fill="#69554a" />
        <ellipse cx="13" cy="-20" rx="3.1" ry="1.9" fill="#e2adab" />
        <path d="m19-23 3 1-3 2M4-5q5-6 12-1" fill="none" stroke="#9a786a" strokeLinecap="round" />
      </g>
    </g>
    <g fill="#e8a7a6" stroke="#a38370" strokeWidth="1">
      <path d="M43 82v-8m-4-2q-4-5 2-5 2-6 5-1 5 1 3 5-2 4-6 3-3 2-4-2Z" />
      <path d="M126 80v-7m-5 0q-6-5 0-7 1-6 5-2 6-2 6 4 3 4-3 6-5 3-8-1Z" />
      <circle cx="43" cy="70" r="1.8" fill="#f6da92" stroke="none" />
      <circle cx="126" cy="69" r="2" fill="#f6da92" stroke="none" />
    </g>
  </>
}

function Pond() {
  return <>
    <path d="M22 85V72q24-17 55-11t71 3v22l-62 8Z" fill="#a2c3c3" stroke="#799c9c" />
    <path d="M23 84q21-11 41-6 32 9 58-3 15-4 26-1v12l-62 8Z" fill="#b5d3cb" stroke="#87abad" />
    <path d="M30 84q12-5 23-3m61 4q16-7 27-7" fill="none" stroke="#e3e9d8" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M38 78q-2-16-11-25m12 25q1-19 8-28m-8 28-13-10m108 14q-2-9 3-18" fill="none" stroke="#869c76" strokeWidth="2" strokeLinecap="round" />
    <path d="M25 54l-1-4m24 1 2-4" stroke="#b68472" strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="126" cy="81" rx="13" ry="4.5" fill="#92ab82" stroke="#819777" />
    <path d="m126 81 7-3 5 1Z" fill="#c5dbcc" />
    <g transform="translate(84 60) rotate(-12)">
      <g className="storybook-fish">
        <path d="M-11 2q-10 8-19 3l5-7-5-8q10-3 19 6Z" fill="#deb07f" stroke="#ad8266" />
        <path d="M-18 0q9-15 26-14 14 1 22 12Q20 10 4 11q-14 0-22-11Z" fill="#f0cb8e" stroke="#ad8266" />
        <path d="M-7 0q7-3 14 1-4 8-11 5Z" fill="#dca87e" stroke="#c89471" />
        <path d="M12-11q-2 5-1 10m-3-11q-2 4-1 7" fill="none" stroke="#fde2ad" strokeWidth="1.65" strokeLinecap="round" />
        <circle cx="20" cy="-4" r="2" fill="#62574f" />
        <path d="M24 0q2 2 5 0" fill="none" stroke="#ab7e63" strokeLinecap="round" />
      </g>
    </g>
    <g className="storybook-bubbles" fill="#e2f2e7" stroke="#9bbfbc">
      <circle cx="121" cy="49" r="3.8" /><circle cx="130" cy="39" r="2.8" /><circle cx="119" cy="33" r="2" />
    </g>
    <path d="M56 87q8-9 20-5 7-10 17-5 6 1 10 6 9-2 13 4-20-2-30 5-14-5-30-5Z" fill="#cddecf" stroke="#8eafae" />
  </>
}

function MoonGarden() {
  return <>
    <path d="M23 87V69q15-15 31-11 24-13 43-5 30-12 52 17v17l-63 7Z" fill="#a9a1bb" stroke="#9287a7" />
    <path d="M25 86q20-9 41-4 30 8 53-8 19-11 30 3v10l-63 7Z" fill="#c7b6c7" stroke="#ad9ab6" />
    <path d="M50 24q-8 15 8 21-13 5-20-6-5-11 12-15Z" fill="#f0d69b" stroke="#caab79" />
    <g fill="#f4dcaa">
      <circle cx="68" cy="41" r="1.6" /><circle cx="120" cy="52" r="1.6" /><circle cx="137" cy="44" r="2" />
    </g>
    <path d="M43 85 40 65m3 17q-10-1-13-9 9 0 13 9m0-4q1-10 9-14 0 10-9 14m81 5 6-25m-5 21q-9-2-9-11 8 1 9 11m2-7q3-8 10-8-2 7-10 8" fill="#aebd96" stroke="#8c9f80" strokeLinecap="round" />
    <g transform="translate(88 54) rotate(-12)">
      <g className="storybook-butterfly">
        <path className="storybook-wing storybook-wing-left" d="M0 7q-23 16-23 0 0-6 7-8-21-5-13-22Q-15-32 0-9Z" fill="#dfa7b1" stroke="#a78099" />
        <path className="storybook-wing storybook-wing-right" d="M0 7q23 16 23 0 0-6-7-8 21-5 13-22Q15-32 0-9Z" fill="#eac3b9" stroke="#a78099" />
        <path d="M0 12V-7m0 1-6-7m6 7 6-7" fill="none" stroke="#94788d" strokeWidth="2" strokeLinecap="round" />
      </g>
    </g>
    <path d="M66 86q10-6 16-4l5-4 6 5 11-3 6 7-24 6Z" fill="#b8c2a3" stroke="#9ca78a" />
  </>
}

export function StorybookArt({ page = null, animated = false, play = 0 }: {
  page?: StoryPage | null; animated?: boolean; play?: number
}) {
  return <g className={animated ? 'storybook-art storybook-animated' : 'storybook-art'} data-story-page={page ?? 'closed'}
    stroke="none" strokeWidth="1.25" strokeLinejoin="round">
    <ellipse cx="86" cy="111" rx={page ? 80 : 51} ry="4.1" fill="#6d6c60" opacity=".17" />
    {page === null ? <g>
      <path d="M38 100l99-4v9l-3 4-96 2Z" fill="#9b766d" stroke="#816960" />
      <path d="m43 100 91-4-2 9-89 3Z" fill="#f1dfbf" stroke="#b9a083" />
      <path d="m47 102 83-4m-83 7 81-4" stroke="#d4bd97" />
      <path d="m36 101 12-22 74-4 15 22-4 3-96 5Z" fill="#a38ca8" stroke="#836b8a" />
      <path d="m43 99 9-16 68-4 11 16Z" fill="#b8a3bb" stroke="#ceb9c4" />
      <path d="M87 83q-9 4-1 10-12 0-10-6 3-5 11-4Z" fill="#f7dea3" />
      <path d="M96 84v6m-3-3h6m-29 3h5m-2-2v4" stroke="#f0d5aa" strokeLinecap="round" />
      <path d="m108 101 8-1 6 10-6-2-4 4Z" fill="#d8a0a3" stroke="#b4878b" />
    </g> : <>
      <path d="M4 107q39-9 82 5 43-14 82-5l-1 5q-42-6-81 4-39-10-81-4Z" fill="#a08bab" stroke="#866f89" />
      <path d={LEFT_PAGE} fill="#fff1d5" stroke="#b99f80" />
      <path d={RIGHT_PAGE} fill="#f8e5c7" stroke="#b99f80" />
      <path d="M11 106q35-6 65 4m21 0q33-9 64-4" fill="none" stroke="#dabf99" strokeLinecap="round" />
      <g key={page} className="storybook-unfold">
        <g key={play} className="storybook-scene">
          {page === 'meadow' ? <Meadow /> : page === 'pond' ? <Pond /> : <MoonGarden />}
        </g>
      </g>
      <path d="M23 88q34-5 63 8 32-13 65-8m-65 8v16" fill="none" stroke="#cbb391" />
      <path d="M148 93l13 7-17 1Z" fill="#f5d69a" stroke="#bd9a69" />
      {animated && <g key={'turn-' + page} transform="translate(86 0)">
        <path className="storybook-turn" d="M0 88q29-11 66-5l13 25q-43-8-79 5Z" fill="#fff3d9" stroke="#cfb595" />
      </g>}
    </>}
  </g>
}
