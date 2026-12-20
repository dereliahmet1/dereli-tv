#!/bin/sh
# Installs dist/DereliTV.wgt on the TV (Developer Mode must be on) and starts it.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
. "$root/scripts/tizen-env.sh"
[ -f "$root/dist/DereliTV.wgt" ] || { echo "Run scripts/build.sh first." >&2; exit 66; }
sdb connect "$TV"
tizen install-permit -s "$TV"
tizen install -s "$TV" -n DereliTV.wgt -- "$root/dist"
tizen run -s "$TV" -p "$APP_ID"
