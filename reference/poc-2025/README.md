# 2025 chart generator sample

This proof of concept updates the supplied Illustrator SVG while preserving its original vector artwork, palette, textures, labels, and layout.

The included example uses:

- Mathematics, 2025: `21.5%`
- Tech, 2025: `15.2%`
- Years shown: `2015–2025`

## Run the sample

Requirements: Python 3.10 or newer.

```bash
python -m pip install -r requirements.txt

python generate_2025_sample.py \
  --template sample.svg \
  --fonts-dir fonts \
  --output my-chart.svg \
  --math-2025 21.5 \
  --tech-2025 15.2
```

Open `my-chart.svg` in Chrome, Illustrator, or another SVG viewer.

## Export a PNG

If Inkscape is installed:

```bash
inkscape my-chart.svg \
  --export-type=png \
  --export-filename=my-chart.png \
  --export-width=1684
```

## Package contents

- `generate_2025_sample.py` — working generator
- `sample.svg` — original template supplied for this test
- `fonts/` — required fonts, embedded into each generated SVG
- `expected-output/` — the verified SVG and PNG produced from the sample command

## Current proof-of-concept limitations

The national-average values and several year-specific Hebrew labels are currently fixed in the script because only two sample 2025 data values were requested. The production version should receive all variable fields from the 2025 CSV and generate one chart per local authority.

