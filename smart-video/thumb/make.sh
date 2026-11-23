#!/bin/bash
# Thumbnail: a still from the scene (via ../probe.js) composed with the title text in compose.html
set -e; cd "$(dirname "$0")/.."
node probe.js thumb/v.png "capEl.style.display='none'; smartReset(); cls(); chalk(['2 + 2', '= ?']); klass('shock'); for (const k of ['dash', 'milo', 'k2']) KID[k]().neck.rotation.y = 0.38; face(mochi, 'happy'); mochi.aR.sh.rotation.set(-2.85, 0, 0.2); mochi.aR.el.rotation.set(-0.1, 0, 0); allPapers('blank'); cam([612.2, 5.6, 8.0, 615.7, 5.3, -2.6, 50]); 1" 12 1080 1920
node thumb/compose.js
