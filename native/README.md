# Android and iOS apps

The store apps wrap the same web app with [Capacitor](https://capacitorjs.com). The web
build is bundled inside the app, so it works offline from the first launch.

| | |
|---|---|
| App ID (both stores) | `site.appempire.openruqyah` |
| Name | Open Ruqyah |
| Android | `android/`, min SDK 26, target SDK 37 |
| iOS | `ios/App`, iPhone only, iOS 16+, portrait, team 84JX7UWVW2, automatic signing |

## What differs from the web build

`vite.native.config.ts` builds into `dist-native/` with two changes:

- No service worker and no "new version" prompt. The files ship inside the app and
  updates come through the stores.
- `native/boot.ts` runs first: Android back button (goes back through pages, then
  leaves the app) and status bar icons that follow the app's theme setting.

Everything else (content, audio downloads, Ask) is the web app unchanged.

## Commands

```sh
npm run build:native              # web build into dist-native/, then cap sync
native/android-release.sh aab     # signed AAB for Google Play -> dist-store/
native/android-release.sh apk     # signed APK for testing
native/make-icons.sh              # app icons and launch screens from public/favicon.svg
```

iOS, on a Mac: `npm run build:native`, then open `ios/App/App.xcodeproj` in Xcode, or
archive with `xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release
-destination 'generic/platform=iOS' -archivePath build/App.xcarchive archive`.

## Releasing a new version

1. Raise `versionCode` and `versionName` in `android/app/build.gradle`, and
   `CURRENT_PROJECT_VERSION` and `MARKETING_VERSION` in `ios/App/App.xcodeproj/project.pbxproj`.
2. Run `npm run build:native` after any content or code change, so both apps carry it.

The Android upload key is not in the repo. `android-release.sh` reads it from
`~/.config/app-empire/openruqyah/android/keystore.env` (set `KEYDIR` to use another folder).
