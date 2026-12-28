#!/usr/bin/env bash
# Sync canonical branding assets from assets/branding/ into the packages.
#
#   assets/branding/svg/logo.svg    -> packages/landing/public/logo.svg + favicon.svg
#   assets/branding/svg/og.svg      -> packages/landing/public/og.png (1200x630)
#   assets/branding/svg/logo.svg    -> packages/landing/public/logo.png (512)
#   packages/landing/public/logo.svg-> packages/landing/public/favicon.ico (16/32/48/256)
#   assets/branding/svg/icon.svg    -> packages/extensions/browsers/typescript/public/icons/icon.svg
#   assets/branding/svg/icon.svg    -> packages/extensions/browsers/typescript/public/icons/{16,32,48,64,96,128}.png
#
# Requires rsvg-convert (librsvg); ImageMagick (magick) for favicon.ico.
# Each target is synced only when its package directory exists.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BRANDING_SVG="$REPO_ROOT/assets/branding/svg"
LANDING_PUBLIC="$REPO_ROOT/packages/landing/public"
EXT_ICONS="$REPO_ROOT/packages/extensions/browsers/typescript/public/icons"

command -v rsvg-convert >/dev/null 2>&1 || {
  echo "rsvg-convert is required but not installed" >&2
  echo "  macOS:  brew install librsvg" >&2
  exit 1
}

# --- Landing ----------------------------------------------------------------
if [ -d "$LANDING_PUBLIC" ]; then
  mkdir -p "$LANDING_PUBLIC"

  if [ -f "$BRANDING_SVG/logo.svg" ]; then
    cp "$BRANDING_SVG/logo.svg" "$LANDING_PUBLIC/logo.svg"
    cp "$BRANDING_SVG/logo.svg" "$LANDING_PUBLIC/favicon.svg"
    echo "copied logo.svg -> landing public/{logo,favicon}.svg"

    rsvg-convert -w 512 -h 512 -o "$LANDING_PUBLIC/logo.png" \
      "$BRANDING_SVG/logo.svg"
    echo "rendered logo.png (512)"
  fi

  if [ -f "$BRANDING_SVG/og.svg" ]; then
    cp "$BRANDING_SVG/og.svg" "$LANDING_PUBLIC/og.svg"
    rsvg-convert -w 1200 -h 630 -o "$LANDING_PUBLIC/og.png" \
      "$BRANDING_SVG/og.svg"
    echo "rendered og.png (1200x630)"
  fi

  if command -v magick >/dev/null 2>&1 && [ -f "$LANDING_PUBLIC/logo.svg" ]; then
    magick -background none "$LANDING_PUBLIC/logo.svg" \
      \( -clone 0 -resize 16x16 \) \
      \( -clone 0 -resize 32x32 \) \
      \( -clone 0 -resize 48x48 \) \
      \( -clone 0 -resize 256x256 \) \
      -delete 0 "$LANDING_PUBLIC/favicon.ico"
    echo "rendered favicon.ico (16/32/48/256)"
  elif [ -f "$LANDING_PUBLIC/logo.svg" ]; then
    echo "note: 'magick' not found — favicon.ico left unchanged" >&2
  fi
else
  echo "no packages/landing/public — skipping landing sync"
fi

# --- Browser extension --------------------------------------------------------
if [ -d "$EXT_ICONS" ]; then
  mkdir -p "$EXT_ICONS"

  if [ -f "$BRANDING_SVG/icon.svg" ]; then
    cp "$BRANDING_SVG/icon.svg" "$EXT_ICONS/icon.svg"
    for size in 16 32 48 64 96 128; do
      rsvg-convert -w "$size" -h "$size" -o "$EXT_ICONS/${size}x${size}.png" \
        "$BRANDING_SVG/icon.svg"
    done
    echo "rendered extension icons (16/32/48/64/96/128)"
  fi
else
  echo "no packages/extensions/browsers/typescript/public/icons — skipping extension sync"
fi
