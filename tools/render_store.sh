#!/usr/bin/env bash
# Keep an episode's finished render between sessions, on its own branch render/<slug>
# (like publish/stage_media.sh does for media/<slug>), without touching main or the working tree.
# Each Idea Board worker is a fresh machine, and a full render takes about an hour (ideas/AUTOMATION.md).
#
#   tools/render_store.sh put <slug> <video.mp4>   store it (replaces the previous one)
#   tools/render_store.sh get <slug> <out.mp4>     fetch it back
#
# This is not publishing: the publish workflow only reads media/<slug>, which stage_media.sh writes after approval.
set -euo pipefail
cmd="${1:?usage: render_store.sh put|get <slug> <file>}"
slug="${2:?usage: render_store.sh put|get <slug> <file>}"
file="${3:?usage: render_store.sh put|get <slug> <file>}"
case "$slug" in *[!a-z0-9-]*) echo "slug must be lowercase letters, digits and dashes" >&2; exit 1;; esac
case "$cmd" in
  put)
    [ -f "$file" ] || { echo "no such file: $file" >&2; exit 1; }
    size=$(stat -c %s "$file")
    [ "$size" -lt 95000000 ] || { echo "file is over 95 MB; GitHub refuses files over 100 MB (re-encode it first)" >&2; exit 1; }
    blob=$(git hash-object -w "$file")
    tree=$(printf '100644 blob %s\tvideo.mp4\n' "$blob" | git mktree)
    commit=$(git -c user.name="${GIT_AUTHOR_NAME:-Claude}" -c user.email="${GIT_AUTHOR_EMAIL:-noreply@anthropic.com}" \
      commit-tree "$tree" -m "Render of $slug ($((size / 1024 / 1024)) MB)")
    # A new branch is pushed without --force (auto mode may refuse force pushes); only an existing
    # render/<slug> (a re-render) is replaced with --force.
    for i in 1 2 3 4; do
      if git ls-remote --exit-code origin "refs/heads/render/$slug" >/dev/null 2>&1; then force=--force; else force=; fi
      git -c push.negotiate=true push $force origin "$commit:refs/heads/render/$slug" && break; [ $i = 4 ] && exit 1; sleep 5
    done
    echo "render/$slug now holds $(basename "$file") ($size bytes)";;
  get)
    git fetch --depth 1 origin "refs/heads/render/$slug"
    git show FETCH_HEAD:video.mp4 > "$file"
    echo "$file: $(stat -c %s "$file") bytes from render/$slug";;
  *) echo "usage: render_store.sh put|get <slug> <file>" >&2; exit 1;;
esac
