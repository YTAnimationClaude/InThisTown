#!/bin/bash
# Renders the whole video in 3 parallel segments, joins them and adds the audio mix.
set -e; cd "$(dirname "$0")"; W=${1:-1080}; H=${2:-1920}
N=$(python3 -c "import json,math;print(math.ceil(json.load(open('timeline.json'))['duration']*30))"); A=$((N/3)); B=$((2*N/3))
node render.js --w $W --h $H --from 0 --to $A --out seg0.mp4 & node render.js --w $W --h $H --from $A --to $B --out seg1.mp4 & node render.js --w $W --h $H --from $B --to $N --out seg2.mp4 & wait
printf "file seg0.mp4\nfile seg1.mp4\nfile seg2.mp4\n" > segs.txt
ffmpeg -y -v error -f concat -safe 0 -i segs.txt -i audio/mix.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart being_smart_is_against_the_rules.mp4
echo RENDER_COMPLETE
