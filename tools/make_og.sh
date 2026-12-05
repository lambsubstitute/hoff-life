#!/bin/sh
# Renders tools/og.html to og.png (the link preview) with headless Chrome. Run from the game folder while the preview server is up on port 8814.
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1200,630 --virtual-time-budget=3000 --screenshot="$PWD/og.png" http://localhost:8814/tools/og.html
