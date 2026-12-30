#!/usr/bin/env bash
# Wait for the latest Actions run (or RUN_ID as $1) to finish; if green, download
# the final MP4 + contact sheet from the rolling GitHub Release "latest" into out/.
set -euo pipefail
cd "$(dirname "$0")/.."
REPO="$(gh repo view --json nameWithOwner -q .nameWithOwner)"
RUN="${1:-$(gh run list -L 1 --json databaseId --jq '.[0].databaseId')}"
echo "watching run $RUN: https://github.com/$REPO/actions/runs/$RUN"
if ! gh run watch "$RUN" --exit-status --interval 15 >/dev/null 2>&1; then
  echo "RUN NOT GREEN: $(gh run view "$RUN" --json conclusion --jq .conclusion)"
  gh run view "$RUN" --log-failed 2>/dev/null | tail -60 || true
  exit 1
fi
mkdir -p out
gh release download latest -R "$REPO" -p chetyre_goda_final.mp4 -p final_contact_sheet.png -D out --clobber
ls -la out/chetyre_goda_final.mp4 out/final_contact_sheet.png
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames -of default=nw=1 out/chetyre_goda_final.mp4 2>/dev/null | head -12 || true
