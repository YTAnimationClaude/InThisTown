# Assembles scene.js = the shared cast rig (character-preview/scene.js on main, patched) + town world + this story's world, props and shots.
# Refresh the rig first:  git fetch origin main && git show origin/main:character-preview/scene.js > /home/user/character-preview/scene.js
import os, sys
out = sys.argv[1] if len(sys.argv) > 1 else 'scene.js'; shots = sys.argv[2] if len(sys.argv) > 2 else 'shots.js'
RIG = next(p for p in ['/home/user/character-preview/scene.js', '../character-preview/scene.js'] if os.path.exists(p))
src = open(RIG).read().split('\n')
base = '\n'.join(src[:118] + src[134:355])
def rep(a, b, n=1):
    global base
    assert base.count(a) == n, (base.count(a), a[:60]); base = base.replace(a, b)
rep("stage.appendChild(renderer.domElement);", "stage.insertBefore(renderer.domElement, stage.firstChild);")
rep("new THREE.PerspectiveCamera(50, W / H, 0.1, 500)", "new THREE.PerspectiveCamera(50, W / H, 0.3, 1200)")
rep("scene.fog = new THREE.Fog('#bfe3fb', 70, 220);", "scene.fog = new THREE.Fog('#cfe9fb', 140, 520);")
rep("    case 'hair':", r"""    case 'brick': { g.fillStyle = 'rgba(235,225,210,0.75)'; b.fillStyle = '#404040'; for (let r0 = 0; r0 < 4; r0++) { const y = r0 * 64; g.fillRect(0, y, S, 5); b.fillRect(0, y, S, 5); for (let k = 0; k < 2; k++) { const x = k * 128 + (r0 % 2) * 64; g.fillRect(x, y, 5, 64); b.fillRect(x, y, 5, 64); } }
      for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`; g.fillRect((i % 2) * 128 + ((i >> 1) % 2) * 64 + 5, (i >> 1) * 64 + 5, 123, 59); } speckle(2500, 0.05); break; }
    case 'planks': both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.3 * k)})`; for (let y = 0; y < S; y += 64) c.fillRect(0, y, S, 4); }); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`; g.fillRect(r() * S, r() * S, 40 + r() * 80, 2); } speckle(1200, 0.04); break;
    case 'asphalt': speckle(9000, 0.09); break;
    case 'grass': speckle(5000, 0.06); for (let i = 0; i < 900; i++) { const x = r() * S, y = r() * S, l = r() > 0.5; g.strokeStyle = l ? 'rgba(190,255,150,0.22)' : 'rgba(0,60,20,0.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 8); g.stroke(); } break;
    case 'concrete': speckle(4000, 0.05); both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.22 * k)})`; c.fillRect(0, 0, S, 3); c.fillRect(0, 0, 3, S); }); break;
    case 'roof': both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.28 * k)})`; for (let y = 0, n = 0; y < S; y += 32, n++) { c.fillRect(0, y, S, 4); for (let x = (n % 2) * 32; x < S; x += 64) c.fillRect(x, y, 3, 32); } }); speckle(1500, 0.05); break;
    case 'hair':""")
rep("    if (kind === 'cat') {", r"""    const mouthO = (y = 172, rx = 15, ry = 20) => { g.fillStyle = '#5a1620'; g.beginPath(); g.ellipse(128, y, rx, ry, 0, 0, 7); g.fill(); };
    const brows = (dir) => { g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 66, 76 - dir * 8); g.lineTo(128 + s * 30, 76 + dir * 8); g.stroke(); } g.lineWidth = 9; };
    const shades = () => { g.fillStyle = '#15151c'; g.beginPath(); g.roundRect(36, 86, 84, 46, 14); g.roundRect(136, 86, 84, 46, 14); g.fill(); g.fillRect(110, 96, 36, 10); g.fillStyle = 'rgba(120,200,255,0.55)'; g.beginPath(); g.roundRect(46, 92, 30, 12, 6); g.roundRect(146, 92, 30, 12, 6); g.fill(); };
    const stache = () => { g.fillStyle = '#5b3a22'; g.beginPath(); g.ellipse(104, 160, 30, 13, -0.25, 0, 7); g.ellipse(152, 160, 30, 13, 0.25, 0, 7); g.fill(); };
    const specs = () => { g.lineWidth = 6; g.strokeStyle = '#3a3a48'; for (const x of [84, 172]) { g.beginPath(); g.arc(x, 110, 30, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(114, 108); g.lineTo(142, 108); g.stroke(); g.strokeStyle = '#1b1b22'; g.lineWidth = 9; };
    if (kind === 'shock') { eye(84, 106, 17, 27); eye(172, 106, 17, 27); brows(-1); mouthO(); }
    if (kind === 'sad') { eye(84, 114); eye(172, 114); brows(-1); g.beginPath(); g.arc(128, 196, 36, 1.2 * PI, 1.8 * PI); g.stroke(); }
    if (kind === 'flat') { g.fillStyle = '#1b1b22'; for (const x of [84, 172]) { g.beginPath(); g.ellipse(x, 116, 15, 15, 0, 0, PI); g.fill(); g.fillRect(x - 20, 108, 40, 8); } g.beginPath(); g.moveTo(98, 172); g.lineTo(158, 172); g.stroke(); }
    if (kind === 'coolshock') { shades(); mouthO(176, 14, 18); }
    if (kind === 'stache') { eye(84, 108, 13, 20); eye(172, 108, 13, 20); stache(); g.beginPath(); g.arc(128, 172, 22, 0.15 * PI, 0.85 * PI); g.stroke(); }
    if (kind === 'stachesad') { eye(84, 112, 13, 20); eye(172, 112, 13, 20); brows(-1); stache(); g.beginPath(); g.arc(128, 206, 22, 1.2 * PI, 1.8 * PI); g.stroke(); }
    if (kind === 'granny') { eye(84, 110, 10, 14); eye(172, 110, 10, 14); specs(); blush(); g.beginPath(); g.arc(128, 156, 34, 0.2 * PI, 0.8 * PI); g.stroke(); }
    if (kind === 'grannyshock') { eye(84, 108, 12, 18); eye(172, 108, 12, 18); specs(); mouthO(180, 13, 17); }
    if (kind === 'sleep') { for (const x of [84, 172]) { g.beginPath(); g.arc(x, 104, 16, 0.1 * PI, 0.9 * PI); g.stroke(); } g.beginPath(); g.arc(128, 168, 12, 0, 7); g.stroke(); }
    if (kind === 'grannysleep') { for (const x of [84, 172]) { g.beginPath(); g.arc(x, 104, 13, 0.1 * PI, 0.9 * PI); g.stroke(); } specs(); blush(); g.beginPath(); g.arc(128, 170, 10, 0, 7); g.stroke(); }
    if (kind === 'cat') {""")
rep("faces: ['smile', 'blink', 'happy']", "faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat']")
rep("faces: ['happy', 'smile', 'blink']", "faces: ['happy', 'smile', 'blink', 'shock', 'sad', 'flat']")
rep("faces: ['cool']", "faces: ['cool', 'coolshock']")
rep("faces: ['cat', 'blink']", "faces: ['cat', 'blink', 'shock', 'happy', 'sleep']")
rep("l.ft.rotation.set(-(l.sh.rotation.x + l.el.rotation.x), 0, -(l.sh.rotation.z + l.el.rotation.z));", "l.ft.rotation.set(Math.max(-0.6, Math.min(0.6, -(l.sh.rotation.x + l.el.rotation.x))), 0, -(l.sh.rotation.z + l.el.rotation.z));")
# ---- extra faces and fabrics these three stories need ----
rep("    if (kind === 'cat') {", r"""    if (kind === 'stacheshock') { eye(84, 106, 15, 24); eye(172, 106, 15, 24); brows(-1); stache(); mouthO(190, 12, 14); }
    if (kind === 'stachesleep') { for (const x of [84, 172]) { g.beginPath(); g.arc(x, 104, 14, 0.1 * PI, 0.9 * PI); g.stroke(); } stache(); g.beginPath(); g.arc(128, 186, 9, 0, 7); g.stroke(); }
    if (kind === 'coolsleep') { shades(); g.beginPath(); g.arc(128, 170, 11, 0, 7); g.stroke(); }
    if (kind === 'sadopen') { eye(84, 114); eye(172, 114); brows(-1); mouthO(190, 15, 13); }
    if (kind === 'cry') { eye(84, 114); eye(172, 114); brows(-1); g.beginPath(); g.arc(128, 200, 30, 1.2 * PI, 1.8 * PI); g.stroke(); g.fillStyle = '#6ec6ff'; for (const x of [84, 172]) { g.beginPath(); g.moveTo(x - 8, 140); g.quadraticCurveTo(x - 11, 182, x, 188); g.quadraticCurveTo(x + 11, 182, x + 8, 140); g.closePath(); g.fill(); } }
    if (extra) extra(g);
    if (kind === 'cat') {""")
rep("function faceTex(kind) {", "function faceTex(kind, extra) {")
rep("faces[k] = at(decal(faceTex(k), 1.3, 1.3), 0, 0.72, 0.715);", "faces[k] = at(decal(faceTex(k, o.faceExtra), 1.3, 1.3), 0, 0.72, 0.715);")
rep("faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat']", "faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'sleep']")
rep("faces: ['happy', 'smile', 'blink', 'shock', 'sad', 'flat']", "faces: ['happy', 'smile', 'blink', 'shock', 'sad', 'flat', 'sleep', 'cry', 'sadopen']")
rep("faces: ['cool', 'coolshock']", "faces: ['cool', 'coolshock', 'coolsleep']")
rep("    case 'hair':", r"""    case 'paper': { g.strokeStyle = 'rgba(90,50,10,0.16)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { let x = r() * S, y = r() * S; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); } speckle(4000, 0.04); break; }
    case 'hair':""")
if os.path.basename(os.getcwd()).startswith('paperbag'):   # this story gives Milo freckles
    rep("const milo = makeChar({ name: 'milo',", "const milo = makeChar({ name: 'milo', faceExtra: (g) => { g.fillStyle = 'rgba(160,95,55,0.8)'; for (const [x, y] of [[98, 138], [110, 146], [122, 138], [134, 146], [146, 138], [158, 146], [104, 152], [152, 152], [128, 133]]) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); } },")
old = open('../town-video/world.js').read().split('\n')
tail = '\n'.join(old[115:])
assert tail.startswith('// ---------- extra actors'), tail[:60]
def rept(a, b):
    global tail
    assert tail.count(a) == 1, (tail.count(a), a[:60]); tail = tail.replace(a, b)
rept("faces: ['granny', 'grannyshock']", "faces: ['granny', 'grannyshock', 'grannysleep']")
rept("faces: ['stache', 'stachesad']", "faces: ['stache', 'stachesad', 'stacheshock', 'stachesleep']")
i0 = tail.index("for (const l of [mail.lR, mail.lL]) { l.ft.add(at(rbox(1.0, 0.92, 1.9, { fab: 'brick'"); i1 = tail.index("\n", i0)
tail = tail[:i0] + tail[i1 + 1:]
rept("body.add(at(rbox(1.5, 1.6, 0.7, { fab: 'knit', c: '#8a5a2b' }, 0.15), 0, 0.9, -0.88));", "body.add(at(rbox(1.5, 1.5, 0.6, { fab: 'fleece', c: '#8a5a2b' }, 0.16), 0, 0.95, -0.83), at(rbox(1.56, 0.62, 0.66, { fab: 'fleece', c: '#a8703a' }, 0.14), 0, 1.42, -0.83), at(rbox(0.26, 0.3, 0.08, '#ffd43b', 0.03), 0, 1.12, -1.17), at(rbox(0.9, 0.5, 0.05, '#ffffff', 0.02), 0.1, 1.82, -0.8, 0, 0, 0.12), at(rbox(0.7, 0.4, 0.05, '#fff3c4', 0.02), -0.25, 1.8, -0.9, 0, 0, -0.1));")
parts = ['newworld.js', 'actors.js', 'story.js', 'collide.js']
world = '\n'.join(old[:17]) + "\nawait document.fonts.load('900 40px Cap');\n" + tail + '\n' + '\n'.join(open(p).read() for p in parts)
open(out, 'w').write(base + '\n' + world + '\n' + open(shots).read())
print('built', out, 'rig', RIG, len(base.split('\n')))
