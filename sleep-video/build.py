# Assembles scene.js = rig.js (renderer, fabrics, faces, characters) + town world + this story's world, props and shots.
# The original rig (character-preview/scene.js) was never committed, so rig.js in this folder replaces it.
import sys
out = sys.argv[1] if len(sys.argv) > 1 else 'scene.js'; shots = sys.argv[2] if len(sys.argv) > 2 else 'shots.js'
base = open('rig.js').read()
old = open('../town-video/world.js').read().split('\n')
tail = '\n'.join(old[115:])
assert tail.startswith('// ---------- extra actors'), tail[:60]
def rep(a, b):
    global tail
    assert tail.count(a) == 1, (tail.count(a), a[:60]); tail = tail.replace(a, b)
rep("faces: ['granny', 'grannyshock']", "faces: ['granny', 'grannyshock', 'grannysleep']")
rep("faces: ['stache', 'stachesad']", "faces: ['stache', 'stachesad', 'stacheshock', 'stachesleep']")
i0 = tail.index("for (const l of [mail.lR, mail.lL]) { l.ft.add(at(rbox(1.0, 0.92, 1.9, { fab: 'brick'"); i1 = tail.index("\n", i0)
tail = tail[:i0] + tail[i1 + 1:]
rep("body.add(at(rbox(1.5, 1.6, 0.7, { fab: 'knit', c: '#8a5a2b' }, 0.15), 0, 0.9, -0.88));", "body.add(at(rbox(1.5, 1.5, 0.6, { fab: 'fleece', c: '#8a5a2b' }, 0.16), 0, 0.95, -0.83), at(rbox(1.56, 0.62, 0.66, { fab: 'fleece', c: '#a8703a' }, 0.14), 0, 1.42, -0.83), at(rbox(0.26, 0.3, 0.08, '#ffd43b', 0.03), 0, 1.12, -1.17), at(rbox(0.9, 0.5, 0.05, '#ffffff', 0.02), 0.1, 1.82, -0.8, 0, 0, 0.12), at(rbox(0.7, 0.4, 0.05, '#fff3c4', 0.02), -0.25, 1.8, -0.9, 0, 0, -0.1));")
parts = ['newworld.js', 'actors.js'] + [p for p in ['props.js', 'props2.js', 'story.js'] if __import__('os').path.exists(p)] + ['collide.js']
world = '\n'.join(old[:17]) + "\nawait document.fonts.load('900 40px Cap');\n" + tail + '\n' + '\n'.join(open(p).read() for p in parts)
open(out, 'w').write(base + '\n' + world + '\n' + open(shots).read())
print('built', out, len(base.split('\n')), parts)
