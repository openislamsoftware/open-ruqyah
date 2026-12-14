// Runs before the app in the Android and iOS builds only (vite.native.config.ts).
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { App } from '@capacitor/app'

const root = document.documentElement
root.classList.add('native', `native-${Capacitor.getPlatform()}`)

// Status bar icons follow the app's own theme setting (Settings > Appearance),
// not only the phone's.
const dark = () => {
  const t = root.getAttribute('data-theme')
  if (t === 'dark') return true
  if (t === 'light') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}
let last: boolean | null = null
const syncBars = () => {
  const d = dark()
  if (d === last) return
  last = d
  // "Dark" means light icons, for a dark background.
  SystemBars.setStyle({ style: d ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {})
}
syncBars()
new MutationObserver(syncBars).observe(root, { attributes: true, attributeFilter: ['data-theme'] })
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncBars)

// Android back button: go back through the app's pages, then leave the app.
App.addListener('backButton', ({ canGoBack }) => {
  if (canGoBack) history.back()
  else App.exitApp()
})
