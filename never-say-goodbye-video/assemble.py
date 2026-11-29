# shots.js = header (word timing helpers) + story.js (helpers) + gshots.js (the shots) + driver
hdr, tail = open('shots_head.js').read(), open('shots_tail.js').read()
open('shots.js', 'w').write(hdr + '\n' + open('story.js').read() + '\n' + open('gshots.js').read() + '\n' + tail)
