# Assembles scene.js = rig (base.js) + town + story props + collision checker + shots
STORY = 'red'
parts = ['base.js', 'town.js', 'props.js', 'collide.js', 'shots.js']
open('scene.js', 'w').write("const STORY = '%s';\n" % STORY + '\n'.join(open(p).read() for p in parts))
print('built', sum(len(open(p).read().split('\n')) for p in parts), 'lines')
