# Assembles scene.js = cast/rig/fabric code from the cast preview (patched) + world.js + shots.js
src = open('../character-preview/scene.js').read().split('\n')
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
    if (kind === 'talk') { eye(84, 110); eye(172, 110); mouthO(174, 17, 15); }
    if (kind === 'stachetalk') { eye(84, 108, 13, 20); eye(172, 108, 13, 20); mouthO(186, 17, 16); stache(); }
    if (kind === 'stachewhistle') { eye(84, 108, 13, 20); eye(172, 108, 13, 20); mouthO(184, 8, 9); stache(); }
    if (kind === 'stachejoy') { for (const x of [84, 172]) { g.beginPath(); g.arc(x, 112, 15, 1.1 * PI, 1.9 * PI); g.stroke(); } stache(); g.beginPath(); g.arc(128, 168, 24, 0.15 * PI, 0.85 * PI); g.stroke(); }
    if (kind === 'grannywink') { eye(84, 110, 10, 14); g.beginPath(); g.arc(172, 104, 13, 0.1 * PI, 0.9 * PI); g.stroke(); specs(); blush(); g.beginPath(); g.arc(128, 156, 34, 0.2 * PI, 0.8 * PI); g.stroke(); }
    if (kind === 'scream') { g.lineWidth = 10; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 62, 92); g.lineTo(128 + s * 34, 108); g.lineTo(128 + s * 62, 122); g.stroke(); } g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 70, 66); g.lineTo(128 + s * 32, 80); g.stroke(); } g.lineWidth = 9; mouthO(182, 36, 46); g.fillStyle = '#e8627a'; g.beginPath(); g.ellipse(128, 210, 22, 12, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(104, 138, 48, 9); }
    if (kind === 'cat') {""")
rep("faces: ['smile', 'blink', 'happy']", "faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'talk', 'sleep', 'scream']")
rep("faces: ['happy', 'smile', 'blink']", "faces: ['happy', 'smile', 'blink', 'shock', 'sad', 'flat', 'talk', 'sleep']")
rep("faces: ['cool']", "faces: ['cool', 'coolshock']")
rep("faces: ['cat', 'blink']", "faces: ['cat', 'blink', 'shock', 'happy', 'sleep']")
rep("l.ft.rotation.set(-(l.sh.rotation.x + l.el.rotation.x), 0, -(l.sh.rotation.z + l.el.rotation.z));", "l.ft.rotation.set(Math.max(-0.6, Math.min(0.6, -(l.sh.rotation.x + l.el.rotation.x))), 0, -(l.sh.rotation.z + l.el.rotation.z));")
old = open('../town-video/world.js').read().split('\n')
tail = '\n'.join(old[115:])
assert tail.startswith('// ---------- extra actors'), tail[:60]
assert tail.count("faces: ['granny', 'grannyshock']") == 1
tail = tail.replace("faces: ['granny', 'grannyshock']", "faces: ['granny', 'grannyshock', 'grannysleep', 'grannywink']")
for a, b in [("faces: ['stache', 'stachesad']", "faces: ['stache', 'stachesad', 'stachetalk', 'stachewhistle', 'stachejoy']"),
             ("mail: (k) => (k === 'shock' || k === 'sad') ? 'stachesad' : 'stache'", "mail: (k) => ({ shock: 'stachesad', sad: 'stachesad', talk: 'stachetalk', whistle: 'stachewhistle', joy: 'stachejoy', happy: 'stachejoy' }[k] || 'stache')"),
             ("g.fillStyle = '#8a5a2b'; g.fillRect(40, 0, 26, 256); stitch(g, '#d9b98a', (g) => { g.moveTo(45, 0); g.lineTo(45, 256); g.moveTo(61, 0); g.lineTo(61, 256); });", ""),
             ("gran: (k) => (k === 'shock' || k === 'sad') ? 'grannyshock' : 'granny'", "gran: (k) => ({ shock: 'grannyshock', sad: 'grannyshock', wink: 'grannywink', sleep: 'grannysleep' }[k] || 'granny')")]:
    assert tail.count(a) == 1, a; tail = tail.replace(a, b)
townie_faces = "faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat'], skin: SKIN[0]"
assert tail.count(townie_faces) == 1
tail = tail.replace(townie_faces, "faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'talk'], skin: SKIN[0]")
i0 = tail.index("for (const l of [mail.lR, mail.lL]) { l.ft.add(at(rbox(1.0, 0.92, 1.9, { fab: 'brick'"); i1 = tail.index("\n", i0)
tail = tail[:i0] + tail[i1 + 1:]
bag = "body.add(at(rbox(1.5, 1.6, 0.7, { fab: 'knit', c: '#8a5a2b' }, 0.15), 0, 0.9, -0.88));"
assert tail.count(bag) == 1
tail = tail.replace(bag, "const LEA = { fab: 'fleece', c: '#8a5a2b' }, LEA2 = { fab: 'fleece', c: '#6e4520' }; body.add(at(rbox(0.95, 0.95, 0.46, LEA, 0.14), 0.47, 0.58, 0.76), at(rbox(0.9, 0.5, 0.05, '#fffdf2', 0.02), 0.5, 1.06, 0.72, 0, 0, 0.1), at(rbox(0.8, 0.45, 0.05, '#fff3c4', 0.02), 0.42, 1.04, 0.8, 0, 0, -0.08), at(rbox(0.99, 0.42, 0.5, LEA2, 0.12), 0.47, 0.9, 0.79, -0.18), at(rbox(0.24, 0.2, 0.06, '#ffd43b', 0.03), 0.47, 0.74, 1.04), at(rbox(0.2, 2.15, 0.06, LEA2, 0.03), -0.05, 1.42, 0.54, 0, 0, 0.98));")
import re as _re
def clone(first, last, old, nm, var, faces):
    t = '\n'.join(src[first - 1:last]); head = f"const {old} = makeChar({{ name: '{old}'"; assert t.startswith(head), t[:60]
    t = f"const {var} = makeChar({{ name: '{nm}'" + t[len(head):]; t = _re.sub(r"faces: \[[^\]]*\]", "faces: " + faces, t, count=1); return t
clones = '\n'.join([clone(280, 300, 'milo', 'spare', 'spare', "['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'talk', 'sleep', 'scream']"),
  clone(338, 354, 'mochi', 'spareM', 'spareM', "['cat', 'blink', 'shock', 'happy', 'sleep']"), clone(302, 314, 'zara', 'spareZ', 'spareZ', "['happy', 'smile', 'blink', 'shock', 'sad', 'flat', 'talk', 'sleep']")])
world = '\n'.join(old[:17]) + "\nawait document.fonts.load('900 40px Cap');\n" + tail + '\n' + clones + '\n' + open('newworld.js').read() + '\n' + open('actors.js').read() + '\n' + open('oprops.js').read() + '\n' + open('sprops.js').read() + '\n' + open('collide.js').read()
open('scene.js', 'w').write(base + '\n' + world + '\n' + open('shots_head.js').read() + '\n' + open('story.js').read() + '\n' + open('shots_tail.js').read())
import os
if os.path.exists('thumbpose.js'): open('scene_thumb.js', 'w').write(open('scene.js').read() + open('thumbpose.js').read())
print('built', len(base.split('\n')))
