import { lazy, Suspense, useEffect, useState } from 'react'
import { PLAIN_SCENE } from '../game/photoBooth'
import type { Photo } from '../game/storage'
import { playArea } from './DiscoveryPlay'
import { MANTEL_PHOTO } from './livingRoomLayout'

const MantelPhotoScene = lazy(() => import('./PhotoScene').then(module => ({ default: module.PhotoScene })))
const PHOTO_TIME = 15_000

export function MantelPhotos({ photos, running }: { photos: readonly Photo[]; running: boolean }) {
  const [index, setIndex] = useState(0)
  const count = photos.length

  useEffect(() => {
    if (!running || count < 2) return
    const timer = window.setInterval(() => setIndex(current => (current + 1) % count), PHOTO_TIME)
    return () => window.clearInterval(timer)
  }, [count, running])

  const photo = count ? photos[index % count] : undefined
  if (!photo) return null

  return <div className="mantel-photo" data-mantel-photo={photo.id} style={playArea(MANTEL_PHOTO)} aria-hidden="true">
    <Suspense fallback={null}>
      <MantelPhotoScene key={photo.id} look={photo.look} others={photo.others} scene={photo.scene ?? PLAIN_SCENE} />
    </Suspense>
  </div>
}
