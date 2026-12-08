#!/bin/sh
# Renders the PNG icons from assets/*.svg. Needs rsvg-convert (brew install librsvg).
# The PNGs are committed, so a normal build does not need this.
set -eu
cd "$(dirname "$0")/.."

mkdir -p src/icons
for size in 16 32 48 64 96 128 256 512; do
	rsvg-convert -w $size -h $size assets/logo.svg -o "src/icons/icon-$size.png"
done

app=safari-app/AdSkipper/AdSkipper
for size in 16 32 128 256 512; do
	rsvg-convert -w $size -h $size assets/app-icon.svg -o "$app/Assets.xcassets/AppIcon.appiconset/mac-icon-$size@1x.png"
	rsvg-convert -w $((size * 2)) -h $((size * 2)) assets/app-icon.svg -o "$app/Assets.xcassets/AppIcon.appiconset/mac-icon-$size@2x.png"
done
rsvg-convert -w 256 -h 256 assets/app-icon.svg -o "$app/Resources/Icon.png"
echo "Icons written"
