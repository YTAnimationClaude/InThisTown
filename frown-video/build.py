# Assembles scene.js = shared rig (../character-preview/scene.js, patched by rig.py) + town + story props + checker + shots
STORY = 'frown'
import sys
from rig import build_base
parts = ['town.js', 'props.js', 'collide.js', 'shots.js']
base = build_base(STORY)
open('scene_thumb.js' if len(sys.argv) > 1 else 'scene.js', 'w').write(base + '\n' + '\n'.join(open(p).read() for p in parts))
print('built', len(base.split('\n')) + sum(len(open(p).read().split('\n')) for p in parts), 'lines')
