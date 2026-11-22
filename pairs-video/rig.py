# The shared character rig: character-preview/scene.js (cast, fabrics, faces, collision helpers) with the same patches the
# earlier videos apply, plus the extra expressions these stories need. Nothing in character-preview/ is modified.
import os
RIG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'character-preview', 'scene.js')

FABS = r"""    case 'brick': { g.fillStyle = 'rgba(235,225,210,0.75)'; b.fillStyle = '#404040'; for (let r0 = 0; r0 < 4; r0++) { const y = r0 * 64; g.fillRect(0, y, S, 5); b.fillRect(0, y, S, 5); for (let k = 0; k < 2; k++) { const x = k * 128 + (r0 % 2) * 64; g.fillRect(x, y, 5, 64); b.fillRect(x, y, 5, 64); } }
      for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`; g.fillRect((i % 2) * 128 + ((i >> 1) % 2) * 64 + 5, (i >> 1) * 64 + 5, 123, 59); } speckle(2500, 0.05); break; }
    case 'planks': both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.3 * k)})`; for (let y = 0; y < S; y += 64) c.fillRect(0, y, S, 4); }); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`; g.fillRect(r() * S, r() * S, 40 + r() * 80, 2); } speckle(1200, 0.04); break;
    case 'asphalt': speckle(9000, 0.09); break;
    case 'grass': speckle(5000, 0.06); for (let i = 0; i < 900; i++) { const x = r() * S, y = r() * S, l = r() > 0.5; g.strokeStyle = l ? 'rgba(190,255,150,0.22)' : 'rgba(0,60,20,0.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 8); g.stroke(); } break;
    case 'concrete': speckle(4000, 0.05); both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.22 * k)})`; c.fillRect(0, 0, S, 3); c.fillRect(0, 0, 3, S); }); break;
    case 'roof': both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.28 * k)})`; for (let y = 0, n = 0; y < S; y += 32, n++) { c.fillRect(0, y, S, 4); for (let x = (n % 2) * 32; x < S; x += 64) c.fillRect(x, y, 3, 32); } }); speckle(1500, 0.05); break;
    case 'hair':"""

# expressions: the first block is the earlier videos' set, verbatim; the second block is new for these stories
FACES = r"""    const mouthO = (y = 172, rx = 15, ry = 20) => { g.fillStyle = '#5a1620'; g.beginPath(); g.ellipse(128, y, rx, ry, 0, 0, 7); g.fill(); };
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
    const closed = (y = 110, r0 = 15) => { for (const x of [84, 172]) { g.beginPath(); g.arc(x, y - 8, r0, 0.12 * PI, 0.88 * PI); g.stroke(); } };
    const tears = () => { g.fillStyle = 'rgba(120,200,255,0.95)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 44, 132); g.quadraticCurveTo(128 + s * 56, 160, 128 + s * 46, 170); g.quadraticCurveTo(128 + s * 34, 160, 128 + s * 44, 132); g.fill(); } };
    const smallO = (y = 178, rx = 13, ry = 11) => { g.fillStyle = '#5a1620'; g.beginPath(); g.ellipse(128, y, rx, ry, 0, 0, 7); g.fill(); };
    const teeth = (x0 = 84, y0 = 148, w = 88, h = 34) => { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x0, y0, w, h, 14); g.fill(); g.lineWidth = 6; g.stroke(); g.lineWidth = 3; g.beginPath(); for (const k of [0.25, 0.5, 0.75]) { g.moveTo(x0 + w * k, y0 + 2); g.lineTo(x0 + w * k, y0 + h - 2); } g.moveTo(x0 + 4, y0 + h / 2); g.lineTo(x0 + w - 4, y0 + h / 2); g.stroke(); g.lineWidth = 9; };
    const catNose = () => { g.fillStyle = '#ff8fa3'; g.beginPath(); g.moveTo(118, 150); g.lineTo(138, 150); g.lineTo(128, 162); g.closePath(); g.fill(); };
    const pbrow = (dir) => { g.strokeStyle = '#c3c6cf'; g.lineWidth = 13; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 68, 86 - dir * 9); g.lineTo(128 + s * 30, 86 + dir * 9); g.stroke(); } g.strokeStyle = '#1b1b22'; g.lineWidth = 9; };
    const peyes = (y = 116, ry = 13) => { eye(84, y, 10, ry); eye(172, y, 10, ry); g.lineWidth = 4; g.strokeStyle = 'rgba(90,50,30,0.45)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 44, y + 20, 15, 0.2 * PI, 0.8 * PI); g.stroke(); } g.strokeStyle = '#1b1b22'; g.lineWidth = 9; };
    if (kind === 'cry') { closed(118, 15); brows(-1); tears(); g.beginPath(); g.arc(128, 204, 34, 1.2 * PI, 1.8 * PI); g.stroke(); }
    if (kind === 'wince') { g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 62, 100); g.lineTo(128 + s * 30, 112); g.lineTo(128 + s * 62, 122); g.stroke(); } g.lineWidth = 9; blush(); g.beginPath(); g.moveTo(100, 172); g.quadraticCurveTo(110, 162, 119, 172); g.quadraticCurveTo(128, 182, 137, 172); g.quadraticCurveTo(146, 162, 156, 172); g.stroke(); }
    if (kind === 'grin') { eye(84, 104, 13, 16); eye(172, 104, 13, 16); brows(-0.6); teeth(); }
    if (kind === 'talk') { eye(84, 112); eye(172, 112); smallO(176, 17, 14); }
    if (kind === 'sadtalk') { eye(84, 114); eye(172, 114); brows(-1); smallO(182, 13, 10); }
    if (kind === 'coolsad') { shades(); g.beginPath(); g.arc(128, 196, 30, 1.2 * PI, 1.8 * PI); g.stroke(); }
    if (kind === 'coolgrin') { shades(); teeth(88, 150, 80, 30); }
    if (kind === 'cooltalk') { shades(); smallO(170, 15, 12); }
    if (kind === 'stacheshock') { eye(84, 106, 15, 24); eye(172, 106, 15, 24); brows(-1); stache(); mouthO(190, 12, 14); }
    if (kind === 'stachetalk') { eye(84, 108, 13, 20); eye(172, 108, 13, 20); stache(); smallO(186, 13, 10); }
    if (kind === 'stachesadtalk') { eye(84, 112, 13, 20); eye(172, 112, 13, 20); brows(-1); stache(); smallO(188, 13, 10); }
    if (kind === 'stachegrin') { eye(84, 104, 13, 16); eye(172, 104, 13, 16); brows(-0.6); teeth(88, 176, 80, 28); stache(); }
    if (kind === 'grannysad') { eye(84, 112, 10, 14); eye(172, 112, 10, 14); specs(); brows(-1); g.beginPath(); g.arc(128, 204, 30, 1.22 * PI, 1.78 * PI); g.stroke(); }
    if (kind === 'grannytalk') { eye(84, 110, 10, 14); eye(172, 110, 10, 14); specs(); blush(); smallO(170, 14, 11); }
    if (kind === 'grannysadtalk') { eye(84, 112, 10, 14); eye(172, 112, 10, 14); specs(); brows(-1); smallO(184, 13, 10); }
    if (kind === 'grannygrin') { eye(84, 108, 10, 12); eye(172, 108, 10, 12); specs(); brows(-0.6); teeth(88, 152, 80, 30); }
    if (kind === 'pell') { peyes(); pbrow(0.9); g.beginPath(); g.arc(128, 200, 28, 1.27 * PI, 1.73 * PI); g.stroke(); }
    if (kind === 'pelltalk') { peyes(); pbrow(0.9); smallO(180, 14, 11); }
    if (kind === 'pellsoft') { peyes(); pbrow(-0.25); g.beginPath(); g.arc(128, 154, 26, 0.22 * PI, 0.78 * PI); g.stroke(); }
    if (kind === 'pellsofttalk') { peyes(); pbrow(-0.25); smallO(174, 14, 11); }
    if (kind === 'pellshock') { peyes(112, 17); pbrow(-1); mouthO(184, 13, 16); }
    if (kind === 'pellsad') { peyes(120); pbrow(-1); g.beginPath(); g.arc(128, 206, 30, 1.22 * PI, 1.78 * PI); g.stroke(); }
    if (kind === 'pellsadtalk') { peyes(120); pbrow(-1); smallO(184, 13, 10); }
    if (kind === 'pellgrin') { peyes(112); pbrow(0.9); teeth(86, 152, 84, 32); }
    if (kind === 'cattalk') { eye(82, 112, 17, 22); eye(174, 112, 17, 22); blush(); catNose(); smallO(180, 13, 11); }
    if (kind === 'catsad') { eye(82, 116, 17, 22); eye(174, 116, 17, 22); brows(-1); blush(); catNose(); g.lineWidth = 8; g.beginPath(); g.arc(128, 204, 26, 1.2 * PI, 1.8 * PI); g.stroke(); g.lineWidth = 9; }
    if (kind === 'catsadtalk') { eye(82, 116, 17, 22); eye(174, 116, 17, 22); brows(-1); blush(); catNose(); smallO(184, 12, 10); }
    if (kind === 'catcry') { closed(120, 15); brows(-1); blush(); tears(); catNose(); g.lineWidth = 8; g.beginPath(); g.arc(128, 206, 26, 1.2 * PI, 1.8 * PI); g.stroke(); g.lineWidth = 9; }
    if (kind === 'catgrin') { eye(82, 106, 15, 17); eye(174, 106, 15, 17); brows(-0.6); blush(); teeth(90, 152, 76, 30); }
    if (kind === 'cat') {"""

def build_base(story):
    src = open(RIG).read().split('\n')
    base = '\n'.join(src[:118] + src[134:355])
    def rep(a, b, n=1):
        nonlocal base
        assert base.count(a) == n, (base.count(a), a[:60]); base = base.replace(a, b)
    rep("stage.appendChild(renderer.domElement);", "stage.insertBefore(renderer.domElement, stage.firstChild);")
    rep("new THREE.PerspectiveCamera(50, W / H, 0.1, 500)", "new THREE.PerspectiveCamera(50, W / H, 0.3, 1200)")
    rep("scene.fog = new THREE.Fog('#bfe3fb', 70, 220);", "scene.fog = new THREE.Fog('#cfe9fb', 140, 520);")
    rep("    case 'hair':", FABS)
    rep("    if (kind === 'cat') {", FACES)
    rep("faces: ['smile', 'blink', 'happy']", "faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'cry', 'grin', 'talk', 'sadtalk', 'wince']")
    rep("faces: ['happy', 'smile', 'blink']", "faces: ['happy', 'smile', 'blink', 'shock', 'sad', 'flat', 'cry', 'grin', 'talk', 'sadtalk']")
    rep("faces: ['cool']", "faces: ['cool', 'coolshock', 'coolsad', 'coolgrin', 'cooltalk', 'sad', 'cry', 'sadtalk']")
    rep("faces: ['cat', 'blink']", "faces: ['cat', 'blink', 'shock', 'happy', 'sleep', 'catsad', 'catcry', 'catgrin', 'cattalk', 'catsadtalk']")
    rep("l.ft.rotation.set(-(l.sh.rotation.x + l.el.rotation.x), 0, -(l.sh.rotation.z + l.el.rotation.z));", "l.ft.rotation.set(Math.max(-0.6, Math.min(0.6, -(l.sh.rotation.x + l.el.rotation.x))), 0, -(l.sh.rotation.z + l.el.rotation.z));")
    if story == 'red':   # the Red story's town has no red in it: Dash's cap and shoes change colour for this one video
        rep("const cap = { fab: 'fleece', c: '#ff3b3b' };", "const cap = { fab: 'fleece', c: '#ff8a1f' };")
        rep("shoes: '#ff3b3b', sole: '#ffffff', shoeStripe: '#ffffff', faces: ['cool'", "shoes: '#ffd43b', sole: '#ffffff', shoeStripe: '#ffffff', faces: ['cool'")
        rep("at(rbox(0.12, 0.12, 0.12, '#c62828', 0.05), 0, 1.72, 0)", "at(rbox(0.12, 0.12, 0.12, '#e0700f', 0.05), 0, 1.72, 0)")
    return "const STORY = '%s';\n" % story + base
