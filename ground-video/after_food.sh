#!/bin/bash
# waits for the food-video render to finish, then renders this video
cd "$(dirname "$0")"; while ! grep -q "RENDER_COMPLETE\|missing" ../food-video/render.log 2>/dev/null; do sleep 20; done
bash render_all.sh > render.log 2>&1
