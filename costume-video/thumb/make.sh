#!/bin/bash
# Thumbnail: a still from the scene (via ../probe.js) composed with the title text in compose.html
set -e; cd "$(dirname "$0")/.."
node probe.js thumb/v.png "capEl.style.display='none'; costumeReset(); unshadow(); nite(MX + 2, -6, 90); fog(14, 70); fill(MX + 3, 6, 0, 38, '#ffb070'); A(milo, MX + 2.6, -4.6, 0.15, ROAD); pface('shock'); milo.aL.sh.rotation.set(0, 0, -0.12); milo.aR.sh.rotation.set(0, 0, 0.12); thing(MX - 2.4, -9.6, 0.3, WALK, 0, false, true); gran.aR.sh.rotation.set(-2.6, 0, 0.25); cam([MX + 3.6, 3.2, 5.4, MX + 1.2, 5.6, -5.4, 50]); 1" 60 1080 1920
node thumb/compose.js
