import type { CapacitorConfig } from '@capacitor/cli'

// Store apps for Android and iOS. The web build is bundled into the app
// (dist-native/, made by `npm run build:native`), so it works offline from the
// first launch. See native/README.md.
const config: CapacitorConfig = {
  appId: 'site.appempire.openruqyah',
  appName: 'Open Ruqyah',
  webDir: 'dist-native',
  backgroundColor: '#f4f4f1',
  android: { allowMixedContent: false },
  ios: { contentInset: 'never', scrollEnabled: true },
  plugins: {
    SystemBars: { insetsHandling: 'native', initialViewportFitValueHint: 'cover' },
  },
}

export default config
