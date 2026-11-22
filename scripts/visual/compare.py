#!/usr/bin/env python3
"""Pixel diff + side-by-side crops of a screenshot against a Figma export.

Usage: compare.py <mine.png> <figma.png> <out-prefix> [x0 y0 x1 y1 ...]
Prints the mean difference and the share of strongly different pixels; writes <out-prefix>-<n>.png
(Figma left, mine right) for every given box. Requires: pillow numpy.
"""
import sys

import numpy as np
from PIL import Image, ImageChops

mine_path, figma_path, prefix, *box = sys.argv[1:]
mine = Image.open(mine_path).convert("RGB")
figma = Image.open(figma_path).convert("RGB")
w = min(mine.width, figma.width)
h = min(mine.height, figma.height)
diff = np.array(ImageChops.difference(mine.crop((0, 0, w, h)), figma.crop((0, 0, w, h))).convert("L"))
print(f"sizes mine={mine.size} figma={figma.size}; mean diff {diff.mean():.2f}; pixels >40: {(diff > 40).mean() * 100:.2f}%")

nums = [int(v) for v in box]
for n in range(0, len(nums) - 3, 4):
    b = tuple(nums[n : n + 4])
    pair = Image.new("RGB", ((b[2] - b[0]) * 2 + 20, b[3] - b[1]), "red")
    pair.paste(figma.crop(b), (0, 0))
    pair.paste(mine.crop(b), (b[2] - b[0] + 20, 0))
    out = f"{prefix}-{n // 4}.png"
    pair.save(out)
    print("wrote", out)
