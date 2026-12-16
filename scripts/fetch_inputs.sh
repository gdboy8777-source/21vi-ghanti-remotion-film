#!/usr/bin/env bash
# Downloads the private production inputs from Google Drive into ./inputs (git-ignored).
# File IDs come from repository secrets (never committed). Usage: scripts/fetch_inputs.sh [narration] [music] [style]
set -euo pipefail
mkdir -p inputs
dl() { # id out
  curl -fsSL --retry 4 --retry-delay 3 -o "$2" "https://drive.usercontent.google.com/download?id=$1&export=download&confirm=t"
  echo "fetched $2 ($(stat -c%s "$2") bytes)"
}
for what in "${@:-narration music}"; do
  case "$what" in
    narration) dl "$INPUT_NARRATION_ID" inputs/narration.wav ;;
    music)     dl "$INPUT_MUSIC_ID" inputs/music.mp3 ;;
    style)     dl "$INPUT_STYLE_ID" inputs/style.zip ;;
    script)    dl "$INPUT_SCRIPT_ID" inputs/script.txt ;;
  esac
done
