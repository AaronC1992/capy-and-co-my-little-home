import { playArea } from './DiscoveryPlay'
import { useTouchTap } from './useTouchTap'

export function KitchenHutch({ open, onToggle }: {
  open: boolean
  onToggle: () => void
}) {
  const tap = useTouchTap(onToggle)
  return <div className="kitchen-hutch" data-open={open} role="group" aria-label="Kitchen hutch">
    {open && <div className="hutch-interior" style={playArea([65, 280, 141, 113])} aria-hidden="true" />}
    <button type="button" className="hutch-latch" style={playArea(open ? [36, 280, 36, 113] : [65, 280, 70, 113])}
      aria-expanded={open} aria-label={open ? 'Close left hutch door' : 'Open left hutch door'} {...tap} />
    <button type="button" className="hutch-latch" style={playArea(open ? [200, 280, 36, 113] : [135, 280, 71, 113])}
      aria-expanded={open} aria-label={open ? 'Close right hutch door' : 'Open right hutch door'} {...tap} />
  </div>
}
