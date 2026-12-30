#!/usr/bin/env bash
# Wait for the qa job of the latest run (or RUN_ID as $1) to finish and download the QA frames
# artifact into preview_cloud/. Exits non-zero if QA failed (with the failing log tail).
set -euo pipefail
cd "$(dirname "$0")/.."
RUN="${1:-$(gh run list -L 1 --json databaseId --jq '.[0].databaseId')}"
REPO="$(gh repo view --json nameWithOwner -q .nameWithOwner)"
echo "waiting for qa job of run $RUN: https://github.com/$REPO/actions/runs/$RUN"
for _ in $(seq 1 120); do
  out="$(gh run view "$RUN" --json status,conclusion,jobs)"
  read -r st concl jobid <<<"$(echo "$out" | jq -r '.jobs[] | select(.name=="qa") | "\(.status) \(.conclusion // "-") \(.databaseId)"' | head -1)"
  if [ "${st:-}" = "completed" ]; then
    echo "qa job: $concl"
    rm -rf preview_cloud && mkdir -p preview_cloud
    gh run download "$RUN" -n chetyre-goda-qa-frames -D preview_cloud || true
    if [ "$concl" != "success" ]; then
      echo "--- QA log tail ---"
      gh run view "$RUN" --job "$jobid" --log 2>/dev/null | tail -50 || true
      exit 1
    fi
    echo "QA OK -> preview_cloud/"
    exit 0
  fi
  sleep 10
done
echo "timeout waiting for qa job of run $RUN"
exit 1
