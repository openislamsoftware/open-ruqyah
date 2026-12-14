#!/usr/bin/env bash
# Makes the Android and iOS app icons and launch screens from public/favicon.svg.
# Needs rsvg-convert and ImageMagick. Run from the repo root: native/make-icons.sh
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=public/favicon.svg
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
GREEN='#1f5f4a'; PAPER='#f4f4f1'
# Full-bleed square (iOS rounds the corners itself; Play shapes the 512 icon itself).
sed 's/ rx="112"//' "$SRC" > "$T/square.svg"
# The mark alone, with room around it for Android's adaptive icon mask.
sed -e 's|<rect width="512" height="512" rx="112" fill="[^"]*"/>||' -e 's/viewBox="0 0 512 512"/viewBox="-38 -38 588 588"/' "$SRC" > "$T/mark.svg"
# Round icon for older Android launchers.
sed 's/<rect width="512" height="512" rx="112"/<circle cx="256" cy="256" r="256"/' "$SRC" > "$T/round.svg"
png() { rsvg-convert -w "$2" -h "$2" "$1" -o "$3"; }

# iOS
png "$T/square.svg" 1024 "$T/ios.png"
magick "$T/ios.png" -background "$GREEN" -alpha remove -alpha off ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png
for f in splash-2732x2732.png splash-2732x2732-1.png splash-2732x2732-2.png; do
  png "$SRC" 360 "$T/s.png"
  magick -size 2732x2732 "xc:$PAPER" "$T/s.png" -gravity center -composite ios/App/App/Assets.xcassets/Splash.imageset/$f
done

# Android
R=android/app/src/main/res
for d in mdpi:48 hdpi:72 xhdpi:96 xxhdpi:144 xxxhdpi:192; do
  n=${d%%:*}; s=${d##*:}; f=$((s * 9 / 4))
  png "$SRC" "$s" "$R/mipmap-$n/ic_launcher.png"
  png "$T/round.svg" "$s" "$R/mipmap-$n/ic_launcher_round.png"
  png "$T/mark.svg" "$f" "$R/mipmap-$n/ic_launcher_foreground.png"
done
for d in "$R"/drawable*/splash.png; do
  sz=$(magick identify -format '%wx%h' "$d"); w=${sz%x*}; h=${sz#*x}; m=$(( (w < h ? w : h) * 2 / 7 ))
  png "$SRC" "$m" "$T/s.png"
  magick -size "$sz" "xc:$PAPER" "$T/s.png" -gravity center -composite "$d"
done
sed -i "s|<color name=\"ic_launcher_background\">[^<]*</color>|<color name=\"ic_launcher_background\">$GREEN</color>|" "$R/values/ic_launcher_background.xml"
echo "Icons and launch screens made."
