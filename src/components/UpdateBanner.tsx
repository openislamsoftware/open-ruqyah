import { useEffect, useState } from 'preact/hooks'
import { registerSW } from 'virtual:pwa-register'
import { Check } from './Icons'

// Tells the user when the app is ready to use offline, and when a new version is
// ready. Updates wait for the user, so nothing changes in the middle of reading.

let updateSW: ((reload?: boolean) => Promise<void>) | null = null

export function UpdateBanner() {
  const [needRefresh, setNeedRefresh] = useState(false)
  const [offlineReady, setOfflineReady] = useState(false)

  useEffect(() => {
    if (updateSW || import.meta.env.DEV) return
    updateSW = registerSW({
      onNeedRefresh: () => setNeedRefresh(true),
      onOfflineReady: () => setOfflineReady(true),
    })
  }, [])

  useEffect(() => {
    if (!offlineReady) return
    const t = setTimeout(() => setOfflineReady(false), 6000)
    return () => clearTimeout(t)
  }, [offlineReady])

  if (needRefresh) {
    return (
      <div class="toast" role="status">
        <span>A new version is ready.</span>
        <button class="btn btn-quiet" onClick={() => setNeedRefresh(false)}>
          Later
        </button>
        <button class="btn btn-primary" onClick={() => updateSW?.(true)}>
          Update
        </button>
      </div>
    )
  }
  if (offlineReady) {
    return (
      <div class="toast" role="status">
        <span class="toast-icon">
          <Check size={14} />
        </span>
        <span>Available offline. The app now works without internet.</span>
      </div>
    )
  }
  return null
}
