#!/usr/bin/env bash
# Genera il sito nella cartella indicata (se non si dice niente: ../_site).
# Serve Python 3 e Node. La prima volta: npm ci
set -e
cd "$(dirname "$0")"
OUT="${1:-../_site}"
mkdir -p "$OUT"
cp -r statici/. "$OUT"/
npx esbuild scena.js --bundle --minify --format=iife --outfile="$OUT/5-scena.js" --log-level=warning
SG_OUT="$OUT" python persone.py
node --check "$OUT/5.js"
echo "Sito generato in $OUT"
