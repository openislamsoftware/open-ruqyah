import { defineConfig, mergeConfig, type Plugin, type PluginOption, type UserConfig } from 'vite'
import { readFileSync } from 'node:fs'
import base from './vite.config'

// Build for the Android and iOS apps (Capacitor). The same app as the web
// build, with two changes:
// - no service worker: the files ship inside the app, and app updates come
//   from the store, so the "new version" prompt would only confuse;
// - native/boot.ts runs first (back button, status bar colours).

const flat = (list: PluginOption[] = []): PluginOption[] =>
  list.flatMap((p) => (Array.isArray(p) ? flat(p) : [p]))

const noServiceWorker: Plugin = {
  name: 'native-no-sw',
  resolveId: (id) => (id === 'virtual:pwa-register' ? '\0native-pwa-register' : null),
  load: (id) =>
    id === '\0native-pwa-register' ? 'export function registerSW() { return async () => {} }' : null,
}

const boot: Plugin = {
  name: 'native-boot',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html.replace('<script type="module" src="/src/main.tsx">', '<script type="module" src="/native/boot.ts"></script>\n    <script type="module" src="/src/main.tsx">'),
  },
}

// About shows the store version (android/app/build.gradle versionName), not package.json's.
const storeVersion = readFileSync(new URL('./android/app/build.gradle', import.meta.url), 'utf8').match(/versionName "([^"]+)"/)?.[1]

const cfg = base as UserConfig
const plugins = flat(cfg.plugins).filter(
  (p) => !(p && typeof p === 'object' && 'name' in p && String(p.name).startsWith('vite-plugin-pwa')),
)

export default mergeConfig(
  { ...cfg, plugins },
  defineConfig({
    plugins: [noServiceWorker, boot],
    ...(storeVersion ? { define: { __APP_VERSION__: JSON.stringify(storeVersion) } } : {}),
    build: { outDir: 'dist-native', emptyOutDir: true } }),
)
