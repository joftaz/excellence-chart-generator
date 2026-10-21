#!/usr/bin/env sh
set -eu

python3 generate_2025_sample.py \
  --template sample.svg \
  --fonts-dir fonts \
  --output my-chart.svg \
  --math-2025 21.5 \
  --tech-2025 15.2

if command -v inkscape >/dev/null 2>&1; then
  inkscape my-chart.svg \
    --export-type=png \
    --export-filename=my-chart.png \
    --export-width=1684
  printf '%s\n' 'Created my-chart.svg and my-chart.png'
else
  printf '%s\n' 'Created my-chart.svg (install Inkscape to export PNG)'
fi
