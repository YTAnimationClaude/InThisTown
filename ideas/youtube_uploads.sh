#!/usr/bin/env bash
# Print every video on this channel's YouTube: one line per video,
#   UPLOAD <tab> id <tab> date <tab> privacy <tab> length <tab> title
# The date is in UTC (e.g. 2026-11-27T18:00:00Z): convert it to Europe/Berlin before comparing it with a posting slot.
# For a scheduled video it is the release time (publishAt), otherwise the time it went public.
# It runs the publishing workflow in its read-only "uploads" mode (nothing is posted) and reads the log.
# If the run does not start or finish in time (or is cancelled), it tries once more with longer waits.
#   ideas/youtube_uploads.sh            (repository taken from the git remote)
#   ideas/youtube_uploads.sh owner/repo
set -euo pipefail
repo="${1:-$(git remote get-url origin | sed -E 's#.*github.com[:/]##; s#\.git$##')}"
wf=$(gh api "repos/$repo/actions/workflows" --jq '.workflows[] | select(.name=="Publish videos") | .id')
runs="repos/$repo/actions/workflows/$wf/runs?event=workflow_dispatch&per_page=1"

attempt() {  # $1 = polls while waiting for the run to start (4 s each), $2 = polls while it runs (5 s each)
  local before run job out
  before=$(gh api "$runs" --jq '.workflow_runs[0].id // 0')
  gh api -X POST "repos/$repo/actions/workflows/$wf/dispatches" -f ref=main -f 'inputs[mode]=uploads' >/dev/null
  run=$before
  for _ in $(seq 1 "$1"); do sleep 4; run=$(gh api "$runs" --jq '.workflow_runs[0].id // 0'); [ "$run" != "$before" ] && break; done
  [ "$run" = "$before" ] && { echo "The uploads run did not start." >&2; return 1; }
  for _ in $(seq 1 "$2"); do [ "$(gh api "repos/$repo/actions/runs/$run" --jq .status)" = completed ] && break; sleep 5; done
  [ "$(gh api "repos/$repo/actions/runs/$run" --jq .status)" = completed ] || { echo "The uploads run $run did not finish in time." >&2; return 1; }
  job=$(gh api "repos/$repo/actions/runs/$run/jobs" --jq '.jobs[0].id')
  out=$(gh api "repos/$repo/actions/jobs/$job/logs" | grep -E "UPLOAD|videos$|not set up|ERROR" | sed -E 's/^[0-9TZ:.-]+ //' || true)
  [ -n "$out" ] || { echo "The uploads run $run printed no list (conclusion: $(gh api "repos/$repo/actions/runs/$run" --jq .conclusion))." >&2; return 1; }
  printf '%s\n' "$out"
}

attempt 30 60 || { echo "Trying once more with longer waits ..." >&2; sleep 30; attempt 60 120; } || {
  echo "The uploads list could not be read; try again in a few minutes." >&2; exit 1; }
