#!/bin/sh
# Builds and signs dist/DereliTV.wgt with your Samsung certificate profile.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
. "$root/scripts/tizen-env.sh"
command -v tizen >/dev/null || { echo "tizen CLI not on PATH" >&2; exit 69; }
rm -rf "$root/app/.buildResult"
tizen build-web -e ".*" -e "*.md" -- "$root/app"
tizen package -t wgt -s "$PROFILE" -- "$root/app/.buildResult"
mkdir -p "$root/dist"
wgt=$(ls -t "$root/app/.buildResult"/*.wgt | head -1)
cp "$wgt" "$root/dist/DereliTV.wgt"
rm -rf "$root/app/.buildResult"
echo "Built dist/DereliTV.wgt"
