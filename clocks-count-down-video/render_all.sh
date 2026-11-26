#!/bin/bash
# Renders the whole video in 12 chunks (3 at a time), joins them and adds the audio mix.
# A chunk that finished leaves chunks/cNN.done, so re-running after an interruption only redoes unfinished chunks.
set -e; cd "$(dirname "$0")"; W=${1:-1080}; H=${2:-1920}; K=12; OUT=every_clock_is_counting_down.mp4
N=$(python3 -c "import json,math;print(math.ceil(json.load(open('timeline.json'))['duration']*30))"); mkdir -p chunks
worker() { for ((i=$1; i<K; i+=3)); do c=$(printf "chunks/c%02d" $i); [ -f $c.done ] && continue; node render.js --w $W --h $H --from $((N*i/K)) --to $((N*(i+1)/K)) --out $c.mp4 && touch $c.done; done; }
worker 0 & worker 1 & worker 2 & wait
: > segs.txt; for ((i=0; i<K; i++)); do c=$(printf "chunks/c%02d" $i); [ -f $c.done ] || { echo "missing $c"; exit 1; }; echo "file $c.mp4" >> segs.txt; done
ffmpeg -y -v error -f concat -safe 0 -i segs.txt -i audio/mix.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $OUT
echo RENDER_COMPLETE
