import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { DISCOVERIES, DISCOVERY_IDS } from '../game/discoveries'
import type { DiscoveryId } from '../game/discoveries'
import type { Sound } from '../game/audio'
import { PlayDrawing, PlayIcon } from './DiscoveryArt'
import type { PlayArt } from './DiscoveryArt'
import { useTouchTap } from './useTouchTap'
import { WindowBirdFlight } from './WindowBird'
import { CuckooClockArt } from './CuckooClockArt'
import { STORY_PAGES, StorybookArt } from './StorybookArt'

export type Discover = (id: DiscoveryId, sound?: Sound) => void
export type PlayBox = readonly [x: number, y: number, width: number, height: number]
export const playArea = ([x, y, width, height]: PlayBox): CSSProperties => ({
  left: (x / 15.2) + '%', top: (y / 5.2) + '%', width: (width / 15.2) + '%', height: (height / 5.2) + '%',
})

export function useMoment() {
  const [beat, setBeat] = useState<number | null>(null)
  const sequence = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return { beat, play: (duration = 2600) => {
    clearTimeout(timer.current)
    setBeat(++sequence.current)
    timer.current = setTimeout(() => setBeat(null), duration)
  } }
}

export function PlayTarget({ box, label, onTap, children, clue, pressed, dropZone, className = '' }: {
  box: PlayBox; label: string; onTap: () => void; children?: ReactNode; clue?: boolean; pressed?: boolean
  dropZone?: string; className?: string
}) {
  const tap = useTouchTap(onTap)
  return <button type="button" className={'discovery-target ' + className} style={playArea(box)} aria-label={label}
    aria-pressed={pressed} data-discovery-zone={dropZone} {...tap}>
    {children}{clue && <svg viewBox="0 0 16 16" className="discovery-clue" aria-hidden="true" focusable="false">
      <path d="M8 1.2Q8.9 7.1 14.8 8 8.9 8.9 8 14.8 7.1 8.9 1.2 8 7.1 7.1 8 1.2Z"
        fill="#fff1c3" stroke="#b59767" strokeWidth=".8" strokeLinejoin="round" />
    </svg>}
  </button>
}

export type PlayMotion = 'hop' | 'peek' | 'float' | 'dash' | 'crawl' | 'scurry' | 'twirl' | 'bounce' | 'flash' | 'loop' | 'fall'

export function PlayMoment({ area, kind, motion = 'peek', tone, travel, drop, children }: {
  area: PlayBox; kind?: PlayArt; motion?: PlayMotion; tone?: string; travel?: number; drop?: number; children?: ReactNode
}) {
  const style = {
    ...playArea(area),
    ...(travel !== undefined && { '--play-travel': travel + '%' }),
    ...(drop !== undefined && { '--play-drop': drop + '%' }),
  } as CSSProperties
  return <div className={'play-moment play-' + motion} style={style} aria-hidden="true">
    {kind && <PlayIcon kind={kind} tone={tone} className={motion === 'scurry' && (travel ?? 0) < 0 ? 'scurry-left' : undefined} />}{children}
  </div>
}

export function SingleSurprise({ id, box, effectBox = box, kind, motion, label, marker, styleTone, discover, sound, onPlay, travel, children }: {
  id: DiscoveryId; box: PlayBox; effectBox?: PlayBox; kind?: PlayArt; motion?: PlayMotion; label?: string; marker?: PlayArt
  styleTone?: string; discover: Discover; sound?: Sound; onPlay?: () => void; travel?: number; children?: ReactNode
}) {
  const moment = useMoment()
  return <>
    <PlayTarget box={box} label={label ?? DISCOVERIES[id]} clue={!marker} onTap={() => {
      discover(id, sound)
      moment.play(motion === 'crawl' ? 4000 : 2650)
      onPlay?.()
    }}>{marker && <PlayIcon kind={marker} />}{children}</PlayTarget>
    {moment.beat !== null && <PlayMoment key={moment.beat} area={effectBox} kind={kind ?? id} motion={motion} tone={styleTone} travel={travel} />}
  </>
}

const REPLAY_ART: Partial<Record<DiscoveryId, PlayArt>> = {
  cushions: 'mouse-animal', 'toy-basket': 'train', curtains: 'curtains',
  recipes: 'bunny', 'firefly-show': 'firefly-show', album: 'star',
}
const REPLAY_MOTION: Partial<Record<DiscoveryId, PlayMotion>> = {
  cushions: 'dash', pictures: 'dash', shadows: 'float', rug: 'float', 'toy-basket': 'loop',
  magnets: 'bounce', spoons: 'float', steam: 'float', picnic: 'peek',
  'bath-duck': 'bounce', 'animal-bubbles': 'flash', boat: 'dash', laundry: 'peek',
  dream: 'float', canopy: 'fall', puppets: 'peek',
  frog: 'hop', fish: 'hop', snail: 'crawl', acorn: 'peek', feeder: 'hop',
  'firefly-show': 'float', shed: 'dash', flowers: 'float', puddles: 'flash', rainbow: 'peek',
  leaves: 'hop', petals: 'fall', sprinkler: 'flash', owl: 'peek', mouse: 'dash',
}
const RETIRED_DISCOVERIES = new Set<DiscoveryId>(['bath-duck', 'animal-bubbles', 'boat', 'laundry', 'spoons'])

export function DiscoveryBook({ found, onPlay }: { found: readonly DiscoveryId[]; onPlay: (sound: Sound) => void }) {
  const [replay, setReplay] = useState<{ id: DiscoveryId; beat: number; storyPage: number } | null>(null)
  return <div className="discovery-book">
    <div className="discovery-replay" role="img" aria-label={replay ? DISCOVERIES[replay.id] : 'Pictures of your discoveries'}>
      <svg viewBox="0 0 200 86" aria-hidden="true">
        <path d="M0 65q42-22 100-6 61-19 100 4v23H0Z" fill="#dce2bb" />
        {replay?.id === 'visitors'
          ? <svg key={replay.beat} width="200" height="86" viewBox="0 0 240 150" preserveAspectRatio="none" overflow="hidden">
            <WindowBirdFlight aspectCorrection={(200 / 240) / (86 / 150)} />
          </svg>
          : replay?.id === 'clock'
          ? <g key={replay.beat} transform="translate(75 3) scale(.5)"><CuckooClockArt chime={replay.beat} /></g>
          : replay?.id === 'story'
          ? <g key={replay.beat} transform="translate(40 3) scale(.7)">
            <StorybookArt page={STORY_PAGES[replay.storyPage]} animated />
          </g>
          : <g key={replay?.beat} className={'album-picture play-' + (replay ? REPLAY_MOTION[replay.id] ?? 'bounce' : 'still')}>
            <g transform="translate(100 44) scale(1.15)" stroke="#846957" strokeWidth="1.7" strokeLinejoin="round">
              <PlayDrawing kind={replay ? REPLAY_ART[replay.id] ?? replay.id : 'album'} />
            </g>
          </g>}
        {replay?.id === 'firefly-show' && <path className="album-picture play-flash" d="M100 60q-61-36-24-39 14 0 24 14 23-28 36-12 13 15-36 37Z" fill="none" stroke="#eed58b" strokeWidth="4" strokeDasharray="1 5" strokeLinecap="round" />}
      </svg>
    </div>
    <div className="discovery-tiles">
      {DISCOVERY_IDS.filter(id => !RETIRED_DISCOVERIES.has(id) || found.includes(id)).map(id => <button key={id} type="button" className="discovery-tile" disabled={!found.includes(id)}
        aria-label={found.includes(id) ? 'Replay ' + DISCOVERIES[id] : 'Undiscovered picture'} onClick={() => {
          setReplay(previous => ({
            id, beat: (previous?.beat ?? 0) + 1,
            storyPage: id === 'story' && previous?.id === 'story' ? (previous.storyPage + 1) % STORY_PAGES.length : 0,
          }))
          if (id !== 'puppets') onPlay(id === 'clock' ? 'cuckoo' : 'chime')
        }}><PlayIcon kind={found.includes(id) ? REPLAY_ART[id] ?? id : 'star'} /></button>)}
    </div>
  </div>
}
