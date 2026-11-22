#!/usr/bin/env bash
# One-time setup of a headless Chromium on a machine without root: downloads the missing shared libraries
# (apt-get download + dpkg -x, no install) and prints the environment to use with scripts/visual/*.mjs.
set -euo pipefail
LIBS="${CHROMIUM_LIBS_DIR:-$HOME/.cache/chromium-libs}"
mkdir -p "$LIBS/debs"
if [ ! -e "$LIBS/usr/lib/x86_64-linux-gnu/libatk-1.0.so.0" ]; then
  (cd "$LIBS/debs" && apt-get download libatk1.0-0t64 libatk-bridge2.0-0t64 libatspi2.0-0t64 libxcomposite1 libxdamage1 \
    libxfixes3 libxrandr2 libgbm1 libasound2t64 libxi6 >/dev/null)
  for d in "$LIBS"/debs/*.deb; do dpkg -x "$d" "$LIBS"; done
fi
SHELL_BIN=$(ls -d "$HOME"/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | tail -1)
export LD_LIBRARY_PATH="$LIBS/usr/lib/x86_64-linux-gnu"
if ldd "$SHELL_BIN" | grep -q "not found"; then echo "Still missing libraries:" >&2; ldd "$SHELL_BIN" | grep "not found" >&2; exit 1; fi
echo "export LD_LIBRARY_PATH=$LD_LIBRARY_PATH"
echo "export CHROME_EXE=$SHELL_BIN"
