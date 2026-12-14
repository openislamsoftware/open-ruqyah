#!/usr/bin/env bash
# Signed release build for Google Play.
#   native/android-release.sh aab    -> dist-store/open-ruqyah-<version>-<code>.aab
#   native/android-release.sh apk    -> dist-store/open-ruqyah-<version>-<code>.apk (testing)
# The upload key lives outside the repo, in ~/.config/app-empire/openruqyah/android/
# (KEYDIR to change). Back that folder up: Play can reset a lost upload key, but it takes days.
set -euo pipefail
cd "$(dirname "$0")/.."
MODE="${1:-aab}"
KEYDIR="${KEYDIR:-$HOME/.config/app-empire/openruqyah/android}"
[ -f "$KEYDIR/keystore.env" ] || { echo "No upload key in $KEYDIR" >&2; exit 1; }
set -a; . "$KEYDIR/keystore.env"; set +a
JDK="${JDK:-$HOME/.local/share/app-empire/jdk-21}"
[ -x "$JDK/bin/java" ] && export JAVA_HOME="$JDK" PATH="$JDK/bin:$PATH"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"

npm run build:native
VN=$(sed -n 's/.*versionName "\(.*\)"/\1/p' android/app/build.gradle)
VC=$(sed -n 's/.*versionCode \([0-9]*\)/\1/p' android/app/build.gradle)
mkdir -p dist-store
cd android
case "$MODE" in
  aab) ./gradlew --no-daemon -q bundleRelease; OUT="../dist-store/open-ruqyah-$VN-$VC.aab"; cp app/build/outputs/bundle/release/app-release.aab "$OUT" ;;
  apk) ./gradlew --no-daemon -q assembleRelease; OUT="../dist-store/open-ruqyah-$VN-$VC.apk"; cp app/build/outputs/apk/release/app-release.apk "$OUT" ;;
  *) echo "usage: $0 aab|apk" >&2; exit 2 ;;
esac
echo "Built ${OUT#../}"
