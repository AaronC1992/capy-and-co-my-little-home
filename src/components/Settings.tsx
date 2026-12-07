import { isGraphicsChoice } from '../game/performance'
import type { useGraphics } from './usePerformance'
import type { usePwa } from './usePwa'

export function Settings({ graphics, pwa }: { graphics: ReturnType<typeof useGraphics>; pwa: ReturnType<typeof usePwa> }) {
  return <div className="settings-content">
    <section>
      <h3>Graphics &amp; battery</h3>
      <label htmlFor="graphics-quality">Graphics quality</label>
      <select id="graphics-quality" value={graphics.settings.quality} onChange={(event) => {
        if (isGraphicsChoice(event.target.value)) graphics.update({ ...graphics.settings, quality: event.target.value })
      }}>
        <option value="auto">Auto (matches your device)</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High (default)</option>
      </select>
      <p role="status">Using {graphics.quality} graphics at up to {graphics.fps} FPS.</p>
      <label className="check-setting"><input type="checkbox" checked={graphics.settings.limitFps || graphics.quality === 'low'} disabled={graphics.quality === 'low'} onChange={(event) => graphics.update({ ...graphics.settings, limitFps: event.target.checked })} />30 FPS mode (save power)</label>
      {graphics.error && <p className="inline-error" role="alert">{graphics.error}</p>}
    </section>
    <section>
      <h3>Install &amp; play offline</h3>
      <p role="status">{pwa.status}</p>
      {pwa.canInstall && <button className="primary-button" onClick={() => void pwa.install()}>Install game</button>}
      {pwa.installed && <p>The game is installed.</p>}
      {pwa.error && <p className="inline-error" role="alert">{pwa.error}</p>}
    </section>
  </div>
}
