#!/bin/bash
# Thumbnail: two stills from the scene (via ../probe.js) composed with the title text in compose.html
set -e; cd "$(dirname "$0")/.."
node probe.js thumb/v.png "capEl.style.display='none'; mood('inside'); talk(0, 'shock', 'granny'); milo.neck.rotation.set(0.28, 0.5, 0); gran.neck.rotation.set(0, 0.3, 0); cam([392.9, 5.5, 14.6, 392.0, 4.9, 3.4, 52]); 1" 58 1080 1920
node probe.js thumb/c.png "capEl.style.display='none'; mood('inside'); talk(0, 'shock', 'granny'); ctr(gran, 212); shoeCam(gran, 0, 1, { dist: 3.3, yaw: 0.2, el: 0.75, push: 0 }); 1" 58 1080 1080
node thumb/compose.js
