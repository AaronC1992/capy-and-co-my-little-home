import type { ReactNode } from 'react'
import type { DiscoveryId } from '../game/discoveries'
import { BackyardDuck, GardenFlower } from './BackyardRoom'
import { WindowBird } from './WindowBird'
import { CuckooClockArt } from './CuckooClockArt'
import { StorybookArt } from './StorybookArt'
import { LetterMagnetArt } from './LetterMagnetArt'
import { SockPuppetArt } from './SockPuppetArt'

export type PlayArt = DiscoveryId | 'bird' | 'mouse-animal' | 'hedgehog' | 'butterfly' | 'bunny' | 'bear' | 'sleepy-capy' | 'train' | 'top' | 'carrot' | 'hat' | 'scarf' | 'star' | 'leaf' | 'heart' | 'note' | 'acorn-nut' | 'chicks' | 'penguin'

export function PlayDrawing({ kind, tone }: { kind: PlayArt; tone?: string }): ReactNode {
  switch (kind) {
    case 'cushions': return <><rect x="-24" y="-19" width="48" height="38" rx="13" fill={tone ?? '#bdca9e'} /><path d="M-16-11q16 5 32 0m-32 22q16-5 32 0" stroke="#f5edd8" strokeDasharray="2 4" fill="none" /></>
    case 'mouse':
    case 'mouse-animal': return <><path d="M-14 8q-18 13-15 3 1-5 5-4" fill="none" stroke="#b5838b" /><ellipse cx="-4" cy="5" rx="18" ry="12" fill="#bca9a3" /><circle cx="3" cy="-8" r="8" fill="#e7bcc0" /><path d="M1-4q7-7 23 7-9 12-23 6Z" fill="#d2bcb6" /><circle cx="13" cy="0" r="1.8" fill="#5e4c42" stroke="none" /><circle cx="24" cy="4" r="2" fill="#bd7e87" /></>
    case 'bird':
    case 'feeder': return <><path d="M-25 5l11 2q-1-9 8-13 9-12 19-5l5 7 8 2-9 6q-4 15-18 15-11-1-15-8Z" fill={tone ?? '#97bdc4'} /><ellipse cx="-3" cy="7" rx="10" ry="5" fill="#f3e9ce" /><path d="M17-4l10 2-10 6" fill="#e6ad70" /><circle cx="12" cy="-5" r="1.7" fill="#584844" stroke="none" /></>
    case 'clock': return <g transform="translate(-18 -29) scale(.36)"><CuckooClockArt /></g>
    case 'visitors': return <WindowBird />
    case 'butterfly':
    case 'flowers': return <><path d="M0 6Q-26 3-22-13-15-24 0-6q15-18 22-7Q26 3 0 6 20 15 12 21 5 23 0 11q-5 12-12 10-8-6 12-15Z" fill={tone ?? '#eeb7c4'} /><path d="M0 13V-7m0 0-5-7m5 7 5-7" fill="none" /><circle cx="-13" cy="-7" r="2.5" fill="#f9df98" /><circle cx="13" cy="-7" r="2.5" fill="#f9df98" /></>
    case 'bunny':
    case 'shadows':
      return <><ellipse cx="-8" cy="-14" rx="6" ry="15" transform="rotate(-12 -8 -14)" fill={tone ?? '#ecd7cd'} /><ellipse cx="8" cy="-14" rx="6" ry="15" transform="rotate(12 8 -14)" fill={tone ?? '#ecd7cd'} /><ellipse cy="5" rx="19" ry="16" fill={tone ?? '#ecd7cd'} /><path d="M-8 3h.1m16 0h.1" strokeWidth="3" /><path d="M-3 9h6l-3 3Z" fill="#d493a0" /><path d="M-11 11h-3m25 0h3" stroke="#e69d9f" strokeWidth="2" /></>
    case 'puppets': return <><g transform="translate(-14 5) rotate(-9) scale(.47)"><SockPuppetArt kind="bunny" /></g>
      <g transform="translate(13 6) rotate(9) scale(.47)"><SockPuppetArt kind="bear" /></g></>
    case 'bear':
    case 'laundry': return <><circle cx="-12" cy="-9" r="8" fill="#c89b72" /><circle cx="12" cy="-9" r="8" fill="#c89b72" /><ellipse cy="5" rx="18" ry="16" fill="#ca9f79" /><ellipse cy="11" rx="9" ry="6" fill="#edcea8" /><path d="M-7 2h.1m14 0h.1M-1 9h2" strokeWidth="3" /></>
    case 'sleepy-capy': return <><circle cx="-14" cy="-9" r="6" fill="#c89b72" /><circle cx="14" cy="-9" r="6" fill="#c89b72" /><rect x="-21" y="-10" width="42" height="32" rx="12" fill={tone ?? '#ca9f79'} /><ellipse cy="11" rx="14" ry="7" fill="#edcea8" /><path d="M-12 1q3 3 6 0m12 0q3 3 6 0m-16 7h.1m8 0h.1" fill="none" strokeWidth="2.5" /><path d="M-4 13q4 4 8 0" fill="none" /></>
    case 'penguin': return <><path d="M-12 3q-14 10-10 15 2 2 10-5m24-10q14 10 10 15-2 2-10-5" fill="#6f879b" /><ellipse cy="21" rx="16" ry="4.5" fill="#eeb779" /><ellipse rx="15" ry="22" fill="#6f879b" /><path d="M0-8q-12-9-12 8 0 15 12 17Q12 16 12 0 12-17 0-8Z" fill="#f6f0da" /><path d="M-7-4h.1m14 0h.1" strokeWidth="2.6" /><path d="M-4 0h8L0 5Z" fill="#edab68" /></>
    case 'owl': return <><path d="M-18-1-21-21-7-15Q0-18 7-15L21-21 18-1q4 24-18 25Q-22 23-18-1Z" fill="#ac8c8f" /><path d="M-13 9q13-8 26 0-2 13-13 14-11-1-13-14Z" fill="#ddc2ae" /><circle cx="-8" cy="-4" r="7" fill="#f5e6c6" /><circle cx="8" cy="-4" r="7" fill="#f5e6c6" /><path d="M-8-4h.1m16 0h.1" strokeWidth="3.1" /><path d="M-3 2h6l-3 5Z" fill="#dda46e" /></>
    case 'frog': return <><path d="M-23 13q2-12 9-7m37 7q-2-12-9-7" stroke="#83a174" strokeWidth="6" /><circle cx="-10" cy="-7" r="8" fill="#abc98e" /><circle cx="10" cy="-7" r="8" fill="#abc98e" /><ellipse cy="5" rx="20" ry="13" fill="#9dbc80" /><path d="M-10-9h.1m20 0h.1" strokeWidth="3" /><path d="M-8 6q8 8 16 0" fill="none" /></>
    case 'fish': return <><path d="M-14 0-28-9v18Z" fill="#deb37a" /><path d="M-16 0q21-23 42 0-21 23-42 0Z" fill="#edc58e" /><path d="M-4-6q-7-9 0-12l12 7m-6 14q-6 4 1 7l8-9" fill="#dca87c" /><circle cx="15" cy="-3" r="2" fill="#64514b" stroke="none" /></>
    case 'snail': return <><path d="M-23 13q3-2 9-1l20-3 4-10q2-4 7-3 7 1 5 13-2 7-13 8h-29Z" fill="#96bc98" /><circle cx="-4" cy="1" r="13" fill="#e3b586" /><path d="M2 5q-9 7-12-2-1-7 6-7 4 0 3 4" fill="none" /><path d="M14-3 11-11m8 7 5-9" fill="none" /><circle cx="17" cy="2" r="1.3" fill="#5d5046" stroke="none" /></>
    case 'shed':
    case 'hedgehog': return <><path d="M-25 7q-4-11 2-13l1-8 6 2 5-8 7 4 6-6 5 8 6-1 1 13 12 10-13 9h-23Z" fill="#ae825f" /><path d="M-3 10q2-16 11-15l16 11q-3 9-14 10H3Z" fill="#e9c6a3" /><path d="M11 4h.1m13 3h.1" strokeWidth="3" /><path d="m-19-4 3-5m2 13 4-8m4 1 3-7" stroke="#e2b78b" /></>
    case 'magnets': return <>
      <g transform="translate(-16 4) rotate(-14) scale(.83)"><LetterMagnetArt letter="A" color={0} /></g>
      <g transform="translate(0 -7) rotate(7) scale(.83)"><LetterMagnetArt letter="B" color={3} /></g>
      <g transform="translate(17 4) rotate(14) scale(.83)"><LetterMagnetArt letter="C" color={1} /></g>
    </>
    case 'bath-duck': return <BackyardDuck />
    case 'chicks': return <>{[-17, 6, 23].map((x, i) => <g key={x} transform={`translate(${x} ${i * -3}) scale(${i === 2 ? .52 : .39})`}><BackyardDuck chick /></g>)}</>
    case 'boat':
    case 'pictures': return <><path d="M-25 5h50l-9 12h-32Z" fill="#d9af91" /><path d="M-4-24v28m0-26-16 24h16ZM-2-19 16 2H-2Z" fill={tone ?? '#f7e8bd'} /><path d="M-28 21q7-3 14 0t14 0 14 0 14 0" stroke="#92b9be" fill="none" /></>
    case 'curtains': return <><rect x="-23" y="-20" width="46" height="41" rx="3" fill="#dfebd8" /><path d="M-23-20H-1l-12 21 5 20h-15ZM23-20H1l12 21-5 20h15Z" fill="#9eb49a" /><path d="M-27-23h54m-49 25h11m22 0h11" stroke="#c29a75" strokeWidth="3" /></>
    case 'rug':
    case 'spoons':
    case 'note': return <><path d="M-11 13v-30l27-5V9m-27-21 27-5" fill="none" stroke={tone ?? '#9882b1'} strokeWidth="4" /><ellipse cx="-18" cy="14" rx="8" ry="5" fill={tone ?? '#bca9ce'} /><ellipse cx="9" cy="10" rx="8" ry="5" fill={tone ?? '#bca9ce'} /></>
    case 'train': return <><path d="M-26 5h52v9h-52Z" fill="#97b7ad" /><path d="M-23 4v-20h19V4m4 0v-9h20v9m-7-9v-11h7v11" fill="#d29ca0" /><rect x="-20" y="-12" width="12" height="10" rx="2" fill="#f8e7ca" /><path d="M-25-17H-2m12 1h13" stroke="#9175a2" strokeWidth="4" /><circle cx="-14" cy="15" r="6" fill="#756a60" /><circle cx="13" cy="15" r="6" fill="#756a60" /></>
    case 'top': return <><path d="M0-21v13m-22 2q22-14 44 0-2 8-22 23Q-20 2-22-6Z" fill="#b4afd4" /><path d="M-19-2q19 9 38 0m-29 10q10 4 20 0" fill="none" stroke="#edbe7e" strokeWidth="4" /></>
    case 'toy-basket':
    case 'picnic': return <><path d="M-12-4q-3-20 12-20T12-4" fill="none" stroke="#a48164" strokeWidth="4" /><path d="M-24-3h48l-5 24h-38Z" fill="#d4aa7d" /><path d="M-21 4h42m-40 7h38m-30-13 2 23m26-23-2 23m-11-23v23" stroke="#a68562" fill="none" /><path d="M-25-5h50v6h-50Z" fill="#e9c694" /></>
    case 'recipes':
    case 'jelly': return <><ellipse cy="17" rx="26" ry="6" fill="#d7e8e2" /><path d="M-20 15Q-24 3-16-12q6-7 16-4 10-3 16 4 8 15 4 27-20 9-40 0Z" fill={tone ?? '#e99bb4'} fillOpacity=".85" /><path d="M-14 9q-2-9 3-14m7 17 1-14m9 14L5-2m9 11q2-9-3-14" fill="none" stroke="#ffe4e8" strokeWidth="2" /></>
    case 'steam': return <><path d="M14 4q18-7 13 5-1 9-13 8" fill="none" stroke="#9e8cab" strokeWidth="3" /><path d="M-20 0h36l-3 17q-14 8-30 0Z" fill="#b7a9cf" /><path d="M-9-5q7-5 1-9-5-4-1-9M4-5q7-5 1-9-5-4-1-9" fill="none" stroke={tone ?? '#d4a3b6'} strokeWidth="2.5" /></>
    case 'mirror': return <><ellipse rx="22" ry="28" fill="#dbb68e" /><ellipse rx="17" ry="23" fill="#d2e8e5" /><path d="M-10 8 8-15m-13 29 15-20" stroke="#fff9e5" strokeWidth="3" /></>
    case 'animal-bubbles': return <><circle cx="-10" cy="-6" r="8" fill="#b2d9db" /><circle cx="10" cy="-6" r="8" fill="#e4bfda" /><circle cy="7" r="15" fill="#cde6e2" /><path d="M-8 1q-5 4-3 9" fill="none" stroke="#fff" strokeWidth="3" /><circle cx="7" cy="11" r="2" fill="#f6cf9d" stroke="none" /></>
    case 'towel': return <><path d="M-23 8q0-25 14-29 25-8 30 16l1 13Q1 17-23 8Z" fill="#d3a9c1" /><path d="M-17 7 6-17q9 4 10 12L-6 11m14-1 11-12" fill="none" stroke="#f0d6dd" strokeWidth="3" /></>
    case 'story': return <g transform="translate(-29 -23) scale(.34)"><StorybookArt page="meadow" /></g>
    case 'album': return <><path d="M0-17q-12-6-23-1v36q11-5 23 1 12-6 23-1v-36q-11-5-23 1Z" fill="#ead4aa" /><path d="M0-17v36m-17-30 10 1m-10 6 10 1m14 0 10-1m-10 7 10-1" fill="none" stroke="#b58b72" strokeWidth="2" /><path d="m0-11 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#d7a5ae" /></>
    case 'canopy':
    case 'star':
    case 'stickers': return <path d="M0-25 7-9 25-7 12 5 16 24 0 15-16 24-12 5-25-7-7-9Z" fill={tone ?? '#f3d483'} />
    case 'dream': return <><path d="M18-17q-9 8-5 18 4 11 15 10-12 16-28 7-16-9-8-24 7-12 26-11Z" fill="#f6d486" /><circle cx="-19" cy="-12" r="4" fill="#ebbad5" /><circle cx="-24" cy="4" r="2.5" fill="#ebbad5" /></>
    case 'acorn':
    case 'acorn-nut': return <><path d="M-12-5h24q5 8 0 15L0 23-12 10q-5-7 0-15Z" fill="#d0a071" /><path d="M-15-3q0-14 15-14T15-3Z" fill="#aa795a" /><path d="M0-16q-2-7 5-8m-12 14h.1m8-1h.1m6 3h.1" fill="none" stroke="#e0bc89" strokeWidth="2" /></>
    case 'firefly-show': return <><circle r="17" fill="#ffe28b" opacity=".55" stroke="none" /><ellipse rx="6" ry="8" fill="#f7d77d" /><path d="M0 1q-8 3-10-4-1-5 10 0 11-5 10 0-2 7-10 4Z" fill="#f8fae7" /><circle cy="-4" r="2.6" fill="#d59466" stroke="none" /></>
    case 'puddles':
    case 'sprinkler': return <><ellipse cy="12" rx="26" ry="8" fill="#a9cfd4" /><path d="M0-23q-19 21-9 27 9 7 18-1 9-7-9-26Z" fill="#bcdde1" /><path d="M-17 13q11-5 22-2m-23-9-5-5m40 5 5-5" fill="none" stroke="#f5f9e9" strokeWidth="2.5" /></>
    case 'rainbow': return <g fill="none" strokeLinecap="butt"><path d="M-24 13a24 24 0 0 1 48 0" stroke="#de9e9d" strokeWidth="5" /><path d="M-18 13a18 18 0 0 1 36 0" stroke="#f0cf8f" strokeWidth="5" /><path d="M-12 13a12 12 0 0 1 24 0" stroke="#9ebf9c" strokeWidth="5" /><path d="M-6 13a6 6 0 0 1 12 0" stroke="#9abccf" strokeWidth="5" /></g>
    case 'snowman': return <><ellipse cy="12" rx="20" ry="14" fill="#f1f3ec" /><circle cx="-10" cy="-13" r="5" fill="#e4efe9" /><circle cx="10" cy="-13" r="5" fill="#e4efe9" /><ellipse cy="-6" rx="15" ry="13" fill="#f4f4ef" /><path d="M-5-7h.1m10 0h.1" strokeWidth="2.7" /><path d="M-11 6q11 7 22 0l1 6q-15 7-24 0Z" fill="#bda3ca" /><path d="M-2-2 8 1-2 3Z" fill="#f0ac78" /></>
    case 'leaves':
    case 'leaf': return <><path d="M-22 13q-1-23 39-32-2 30-24 36-7 1-15-4Z" fill={tone ?? '#dba16f'} /><path d="m-25 20 31-30m-19 19 1-13m7 6 13-1" fill="none" /></>
    case 'petals': return <GardenFlower petal={tone ?? '#efb6bb'} />
    case 'heart':
    case 'favorites':
    case 'greetings': return <path d="M0 21C-42-6-16-29 0-13 16-29 42-6 0 21Z" fill={tone ?? '#e8a4ad'} />
    case 'carrot': return <><path d="M-8-6q-6 8 1 27Q7 12 12-1Z" fill="#eaa66f" /><path d="m3-4 2-15m1 15 11-12m-9 12 14-1" stroke="#91ae79" strokeWidth="4" /><path d="m-6 4 6 3m-6 5 4 2" /></>
    case 'hat': return <><path d="M-18 9q1-21 18-22Q17-12 18 9Zm-5 0h46v6h-46Z" fill="#ae9cc4" /><circle cy="-15" r="4" fill="#e8bdcb" /></>
    case 'scarf': return <><path d="M-21-9q19 7 42-1v9q-22 8-42 0ZM7 0h10v21l-3-3-3 3-4-3Z" fill="#c990a6" /><path d="M8 9h8m-8 5h8" stroke="#eac1c7" /></>
  }
}

export function PlayIcon({ kind, tone, className }: { kind: PlayArt; tone?: string; className?: string }) {
  return <svg className={className} viewBox="-32 -32 64 64" aria-hidden="true" focusable="false">
    <g stroke="#846957" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><PlayDrawing kind={kind} tone={tone} /></g>
  </svg>
}
