// ====================== RIG: renderer, fabrics, faces, blocky characters, collision maths ======================
// Stand-alone replacement for character-preview/scene.js (which was never committed). build.py puts this first in scene.js.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const PI = Math.PI, sin = Math.sin;
const clamp01 = (k) => Math.min(1, Math.max(0, k));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => { k = clamp01(k); return k * k * (3 - 2 * k); };
const easeOut = (k) => { k = clamp01(k); return 1 - (1 - k) ** 3; };
function rng(seed) { let a = (Math.floor(seed) >>> 0) + 0x9e3779b9; return () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const QS = new URLSearchParams(location.search), W = +(QS.get('w') || 540), H = +(QS.get('h') || 960), SHADOW = +(QS.get('shadow') || 2048);
const stage = document.getElementById('stage'); stage.style.width = W + 'px'; stage.style.height = H + 'px';
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.insertBefore(renderer.domElement, stage.firstChild);
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#cfe9fb', 140, 520);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.3, 1200);
scene.add(new THREE.HemisphereLight('#9cc8ff', '#4f7a52', 1.9));
const sun = new THREE.DirectionalLight('#fff0d8', 3.5); sun.castShadow = true; sun.shadow.mapSize.set(SHADOW, SHADOW); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2.5; scene.add(sun, sun.target);

// ---------- textures and materials ----------
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.72, metalness: 0, ...o });
const FABC = new Map();
function fabricCanvas(spec) {
  const key = JSON.stringify([spec.fab, spec.c, spec.c2, spec.d, spec.l, spec.n, spec.ratio]); if (FABC.has(key)) return FABC.get(key);
  const S = 256, cv = document.createElement('canvas'), bv = document.createElement('canvas'); cv.width = cv.height = bv.width = bv.height = S; const g = cv.getContext('2d'), b = bv.getContext('2d');
  let hsh = 7; for (const ch of key) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0; const r = rng(hsh);
  g.fillStyle = spec.c || '#888888'; g.fillRect(0, 0, S, S); b.fillStyle = '#808080'; b.fillRect(0, 0, S, S);
  const speckle = (n, a) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, l = r() > 0.5, col = l ? '255,255,255' : '0,0,0'; g.fillStyle = `rgba(${col},${a})`; g.fillRect(x, y, 2, 2); b.fillStyle = `rgba(${col},${Math.min(1, a * 3)})`; b.fillRect(x, y, 2, 2); } };
  const both = (fn) => { fn(g, 1); fn(b, 3); };
  switch (spec.fab) {
    case 'fleece': speckle(9000, 0.045); for (let i = 0; i < 40; i++) { const x = r() * S, y = r() * S, s = 14 + r() * 30, gr = g.createRadialGradient(x, y, 1, x, y, s), c = r() > 0.5 ? '255,255,255' : '0,0,0'; gr.addColorStop(0, `rgba(${c},0.05)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); } break;
    case 'knit': both((c, k) => { c.strokeStyle = `rgba(0,0,0,${Math.min(1, 0.13 * k)})`; c.lineWidth = 3; c.lineCap = 'round'; for (let y = 0; y < S; y += 16) for (let x = 0; x < S; x += 16) { c.beginPath(); c.moveTo(x + 2, y + 2); c.lineTo(x + 8, y + 13); c.lineTo(x + 14, y + 2); c.stroke(); } }); speckle(2500, 0.04); break;
    case 'rib': both((c, k) => { for (let x = 0; x < S; x += 16) { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.16 * k)})`; c.fillRect(x, 0, 5, S); c.fillStyle = `rgba(255,255,255,${Math.min(1, 0.1 * k)})`; c.fillRect(x + 8, 0, 4, S); } }); speckle(1500, 0.03); break;
    case 'denim': g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 1.5; for (let i = -S; i < S; i += 5) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + S, S); g.stroke(); } speckle(7000, 0.05);
      for (let i = 0; i < 14; i++) { const x = r() * S, y = r() * S, s = 30 + r() * 50, gr = g.createRadialGradient(x, y, 1, x, y, s); gr.addColorStop(0, 'rgba(255,255,255,0.06)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); } break;
    case 'stripes': { const n = spec.n || 3, hh = S / n, ra = spec.ratio ?? 0.5; g.fillStyle = spec.c2 || '#ffffff'; for (let i = 0; i < n; i++) g.fillRect(0, i * hh + hh * (1 - ra) / 2, S, hh * ra); speckle(6000, 0.035); break; }
    case 'plaid': { const n = spec.n || 2, s = S / n; for (let i = 0; i < n; i++) { g.fillStyle = spec.d || '#000'; g.globalAlpha = 0.42; g.fillRect(i * s + s * 0.3, 0, s * 0.4, S); g.fillRect(0, i * s + s * 0.3, S, s * 0.4); g.globalAlpha = 1; g.fillStyle = spec.l || '#fff'; g.fillRect(i * s + s * 0.02, 0, 3, S); g.fillRect(0, i * s + s * 0.02, S, 3); g.fillRect(i * s + s * 0.9, 0, 2, S); g.fillRect(0, i * s + s * 0.9, S, 2); } speckle(5000, 0.035); break; }
    case 'brick': { g.fillStyle = 'rgba(235,225,210,0.75)'; b.fillStyle = '#404040'; for (let r0 = 0; r0 < 4; r0++) { const y = r0 * 64; g.fillRect(0, y, S, 5); b.fillRect(0, y, S, 5); for (let k = 0; k < 2; k++) { const x = k * 128 + (r0 % 2) * 64; g.fillRect(x, y, 5, 64); b.fillRect(x, y, 5, 64); } }
      for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`; g.fillRect((i % 2) * 128 + ((i >> 1) % 2) * 64 + 5, (i >> 1) * 64 + 5, 123, 59); } speckle(2500, 0.05); break; }
    case 'planks': both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.3 * k)})`; for (let y = 0; y < S; y += 64) c.fillRect(0, y, S, 4); }); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`; g.fillRect(r() * S, r() * S, 40 + r() * 80, 2); } speckle(1200, 0.04); break;
    case 'asphalt': speckle(9000, 0.09); break;
    case 'grass': speckle(5000, 0.06); for (let i = 0; i < 900; i++) { const x = r() * S, y = r() * S, l = r() > 0.5; g.strokeStyle = l ? 'rgba(190,255,150,0.22)' : 'rgba(0,60,20,0.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 8); g.stroke(); } break;
    case 'concrete': speckle(4000, 0.05); both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.22 * k)})`; c.fillRect(0, 0, S, 3); c.fillRect(0, 0, 3, S); }); break;
    case 'roof': both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.28 * k)})`; for (let y = 0, n = 0; y < S; y += 32, n++) { c.fillRect(0, y, S, 4); for (let x = (n % 2) * 32; x < S; x += 64) c.fillRect(x, y, 3, 32); } }); speckle(1500, 0.05); break;
    case 'hair': for (let i = 0; i < 90; i++) { const x = r() * S, w = 2 + r() * 5, l = r() > 0.5, a = 0.07 + r() * 0.14; g.fillStyle = `rgba(${l ? '255,220,170' : '0,0,0'},${a})`; g.fillRect(x, 0, w, S); b.fillStyle = `rgba(${l ? '255,255,255' : '0,0,0'},${Math.min(1, a * 2.5)})`; b.fillRect(x, 0, w, S); } break;
    case 'paper': { g.strokeStyle = 'rgba(90,50,10,0.16)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { let x = r() * S, y = r() * S; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); } b.drawImage(cv, 0, 0); b.globalCompositeOperation = 'saturation'; b.fillStyle = '#808080'; b.fillRect(0, 0, S, S); b.globalCompositeOperation = 'source-over'; speckle(5000, 0.04); break; }
    default: speckle(3000, 0.04);
  }
  const mk = (cnv, srgb) => { const t = new THREE.CanvasTexture(cnv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const out = { cv, bv, map: mk(cv, true), bump: mk(bv, false) }; FABC.set(key, out); return out;
}
const TILE = { fleece: 2, knit: 1.6, rib: 1, denim: 2, stripes: 2, plaid: 2, brick: 4, planks: 4, asphalt: 6, grass: 8, concrete: 4, roof: 4, hair: 1.5, paper: 3 };
function fabricMat(spec, ru = 1, rv = 1) { const f = fabricCanvas(spec), map = f.map.clone(), bump = f.bump.clone(); map.repeat.set(ru, rv); bump.repeat.set(ru, rv); map.needsUpdate = bump.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: spec.bump ?? 1, roughness: spec.rough ?? 0.88, metalness: 0 }); }
function matFor(m, w = 2, h = 2, d = 2) { if (typeof m === 'string') return M(m); if (m.isMaterial) return m; const t = TILE[m.fab] || 2; return h < Math.min(w, d) * 0.3 ? fabricMat(m, w / t, d / t) : fabricMat(m, Math.max(w, d) / t, h / t); }
// fabric with a drawing on top (art gets a 256 x 256 canvas covering the whole face of size fw x fh)
function artMat(spec, fw, fh, art) { if (typeof spec === 'string') spec = { fab: 'plain', c: spec }; const f = fabricCanvas(spec), t = TILE[spec.fab] || 2, ru = fw / t, rv = fh / t;
  const tex = canvasTex(512, 512, (g) => { g.save(); g.scale(512 / ru / 256, 512 / rv / 256); g.fillStyle = g.createPattern(f.cv, 'repeat'); g.fillRect(0, 0, 256 * ru + 2, 256 * rv + 2); g.restore(); g.save(); g.scale(2, 2); g.lineCap = 'round'; g.lineJoin = 'round'; art(g); g.restore(); });
  const bump = f.bump.clone(); bump.repeat.set(ru, rv); bump.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: tex, bumpMap: bump, bumpScale: spec.bump ?? 1, roughness: spec.rough ?? 0.88 }); }
function rbox(w, h, d, m, r = 0.1) { const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.max(0.004, Math.min(r, Math.min(w, h, d) / 2 - 0.002))), Array.isArray(m) ? m : matFor(m, w, h, d)); mesh.castShadow = mesh.receiveShadow = true; return mesh; }
function at(o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; }
function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }

// ---------- drawing helpers for clothes ----------
function button(g, x, y, r = 7, col = '#fff6e6') { g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(x + 1, y + 2, r + 1, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,0.35)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.3, y, r * 0.16, 0, 7); g.fill(); } }
function stitch(g, col, path) { g.save(); g.strokeStyle = col; g.lineWidth = 3; g.setLineDash([9, 7]); g.beginPath(); path(g); g.stroke(); g.restore(); }
const jeansArt = (col) => (g) => { stitch(g, col, (g) => { g.moveTo(226, 0); g.lineTo(226, 256); g.moveTo(30, 0); g.lineTo(30, 256); }); stitch(g, col, (g) => { g.moveTo(60, 18); g.quadraticCurveTo(120, 86, 200, 22); }); g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.ellipse(128, 170, 60, 70, 0, 0, 7); g.fill(); };
function hairBits(neck, col, bits) { for (const [w, h, d, x, y, z, rx = 0, ry = 0, rz = 0] of bits) neck.add(at(rbox(w, h, d, { fab: 'hair', c: col, bump: 1.6 }, Math.min(0.2, Math.min(w, h, d) * 0.42)), x, y, z, rx, ry, rz)); }
const SKIN = ['#f2cba8', '#e6ae82', '#b97a4e', '#7b4a2d'];
const F = { jeans: { fab: 'denim', c: '#3f66b8' }, darkJeans: { fab: 'denim', c: '#283355' }, dark: { fab: 'fleece', c: '#2b2d42' } };

// ---------- faces (256 x 256, covers the whole front of the head) ----------
function faceTex(kind, extra) { return canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#1b1b22'; g.lineWidth = 9;
    const eye = (x, y, rx = 13, ry = 19) => { g.fillStyle = '#1b1b22'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x + rx * 0.28, y - ry * 0.42, rx * 0.36, ry * 0.27, 0, 0, 7); g.fill(); };
    const blush = () => { g.fillStyle = 'rgba(255,105,125,0.42)'; for (const x of [56, 200]) { g.beginPath(); g.ellipse(x, 150, 21, 12, 0, 0, 7); g.fill(); } };
    const lash = () => { g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 64, 78); g.lineTo(128 + s * 44, 72); g.stroke(); } g.lineWidth = 9; };
    const grin = () => { g.fillStyle = '#7a1226'; g.beginPath(); g.moveTo(88, 154); g.lineTo(168, 154); g.quadraticCurveTo(164, 204, 128, 206); g.quadraticCurveTo(92, 204, 88, 154); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#ff7d93'; g.beginPath(); g.ellipse(128, 204, 24, 16, 0, 0, 7); g.fill(); g.restore(); g.lineWidth = 7; g.stroke(); g.lineWidth = 9; };
    if (kind === 'smile') { eye(84, 108); eye(172, 108); lash(); blush(); g.beginPath(); g.arc(128, 150, 34, 0.18 * PI, 0.82 * PI); g.stroke(); }
    if (kind === 'blink') { for (const x of [84, 172]) { g.beginPath(); g.arc(x, 102, 15, 0.1 * PI, 0.9 * PI); g.stroke(); } blush(); g.beginPath(); g.arc(128, 150, 34, 0.18 * PI, 0.82 * PI); g.stroke(); }
    if (kind === 'happy') { eye(84, 108); eye(172, 108); lash(); blush(); grin(); }
    if (kind === 'cool') { g.fillStyle = '#15151c'; g.beginPath(); g.roundRect(36, 86, 84, 46, 14); g.roundRect(136, 86, 84, 46, 14); g.fill(); g.fillRect(110, 96, 36, 10); g.fillStyle = 'rgba(120,200,255,0.55)'; g.beginPath(); g.roundRect(46, 92, 30, 12, 6); g.roundRect(146, 92, 30, 12, 6); g.fill(); g.beginPath(); g.arc(134, 158, 30, 0.12 * PI, 0.72 * PI); g.stroke(); }
    const mouthO = (y = 172, rx = 15, ry = 20) => { g.fillStyle = '#5a1620'; g.beginPath(); g.ellipse(128, y, rx, ry, 0, 0, 7); g.fill(); };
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
    if (kind === 'stacheshock') { eye(84, 106, 15, 24); eye(172, 106, 15, 24); brows(-1); stache(); mouthO(190, 12, 14); }
    if (kind === 'granny') { eye(84, 110, 10, 14); eye(172, 110, 10, 14); specs(); blush(); g.beginPath(); g.arc(128, 156, 34, 0.2 * PI, 0.8 * PI); g.stroke(); }
    if (kind === 'grannyshock') { eye(84, 108, 12, 18); eye(172, 108, 12, 18); specs(); mouthO(180, 13, 17); }
    if (kind === 'sleep') { for (const x of [84, 172]) { g.beginPath(); g.arc(x, 104, 16, 0.1 * PI, 0.9 * PI); g.stroke(); } g.beginPath(); g.arc(128, 168, 12, 0, 7); g.stroke(); }
    if (kind === 'grannysleep') { for (const x of [84, 172]) { g.beginPath(); g.arc(x, 104, 13, 0.1 * PI, 0.9 * PI); g.stroke(); } specs(); blush(); g.beginPath(); g.arc(128, 170, 10, 0, 7); g.stroke(); }
    if (kind === 'coolsleep') { shades(); g.beginPath(); g.arc(128, 170, 11, 0, 7); g.stroke(); }
    if (kind === 'sadopen') { eye(84, 114); eye(172, 114); brows(-1); mouthO(190, 15, 13); }
    if (kind === 'cry') { eye(84, 114); eye(172, 114); brows(-1); g.beginPath(); g.arc(128, 200, 30, 1.2 * PI, 1.8 * PI); g.stroke(); g.fillStyle = '#6ec6ff'; for (const x of [84, 172]) { g.beginPath(); g.moveTo(x - 8, 136); g.quadraticCurveTo(x - 11, 178, x, 184); g.quadraticCurveTo(x + 11, 178, x + 8, 136); g.closePath(); g.fill(); } }
    if (kind === 'cat') { eye(84, 112, 12, 16); eye(172, 112, 12, 16); blush(); g.lineWidth = 7; g.beginPath(); g.arc(114, 152, 14, 0.05 * PI, 0.95 * PI); g.stroke(); g.beginPath(); g.arc(142, 152, 14, 0.05 * PI, 0.95 * PI); g.stroke(); g.fillStyle = '#ff7d93'; g.beginPath(); g.ellipse(128, 146, 7, 5, 0, 0, 7); g.fill(); }
    if (extra) extra(g);
  }); }
function setFace(c, k) { for (const n in c.faces) c.faces[n].visible = n === k; }

// ---------- character: root > body (hips at y = 2) > neck/arms/legs; every limb is sh (shoulder or hip) > el (elbow or knee) [> ft] ----------
const HEAD = 1.5, HEADY = 0.75;
function makeChar(o) {
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const body = grp(root, 0, 2, 0), shirt = o.shirt || { fab: 'fleece', c: '#888' }, sleeve = o.sleeve || shirt, pants = o.pants || F.jeans, skin = o.skin || SKIN[0];
  const plain = matFor(shirt, 2, 2, 1), torso = rbox(2, 2, 1, o.shirtArt ? [plain, plain, plain, plain, artMat(shirt, 2, 2, o.shirtArt), plain] : plain, 0.16); body.add(at(torso, 0, 1, 0));
  if (o.hem) body.add(at(rbox(2.05, 0.3, 1.05, o.hem, 0.1), 0, 0.14, 0));
  const neck = grp(body, 0, 2, 0); neck.add(at(rbox(HEAD, HEAD, HEAD, M(skin, { roughness: 0.6 }), 0.3), 0, HEADY + 0.01, 0));
  const faces = {}; for (const k of o.faces || ['smile']) { const f = new THREE.Mesh(new THREE.PlaneGeometry(HEAD, HEAD), new THREE.MeshStandardMaterial({ map: faceTex(k, o.faceExtra), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); f.position.set(0, HEADY + 0.01, HEAD / 2 + 0.006); f.visible = false; neck.add(f); faces[k] = f; }
  const arm = (s) => { const sh = grp(body, s * 1.5, 1.78, 0); sh.add(at(rbox(0.94, 1.1, 0.94, sleeve, 0.14), 0, -0.33, 0)); const j = new THREE.Mesh(new THREE.SphereGeometry(0.455, 14, 10), matFor(sleeve, 1, 1, 1)); j.position.y = -0.88; j.castShadow = true; j.userData.joint = true; sh.add(j);
    const el = grp(sh, 0, -0.88, 0); el.add(at(rbox(0.93, 0.64, 0.93, sleeve, 0.14), 0, -0.32, 0)); if (o.cuff) el.add(at(rbox(0.99, 0.26, 0.99, o.cuff, 0.08), 0, -0.52, 0)); el.add(at(rbox(0.8, 0.44, 0.8, M(skin, { roughness: 0.6 }), 0.16), 0, -0.8, 0)); return { sh, el }; };
  const leg = (s) => { const sh = grp(body, s * 0.5, 0, 0); const tm = matFor(pants, 1, 1, 1); sh.add(at(rbox(0.96, 1.0, 0.96, o.legArt ? [tm, tm, tm, tm, artMat(pants, 0.96, 1, o.legArt), tm] : tm, 0.12), 0, -0.5, 0));
    const j = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10), matFor(o.shin || pants, 1, 1, 1)); j.position.y = -1; j.castShadow = true; j.userData.joint = true; sh.add(j);
    const el = grp(sh, 0, -1, 0); el.add(at(rbox(0.94, 0.7, 0.94, o.shin || pants, 0.12), 0, -0.35, 0)); if (o.legCuff) el.add(at(rbox(1.0, 0.24, 1.0, o.legCuff, 0.08), 0, -0.5, 0));
    const ft = grp(el, 0, -0.7, 0); ft.add(at(rbox(1.0, 0.42, 1.26, typeof (o.shoes || '#fff') === 'string' ? M(o.shoes || '#ffffff', { roughness: 0.5 }) : o.shoes, 0.14), 0, -0.07, 0.19), at(rbox(1.04, 0.13, 1.3, M(o.sole || '#e6e6ee', { roughness: 0.6 }), 0.05), 0, -0.235, 0.19)); return { sh, el, ft }; };
  const c = { o, root, body, neck, faces, aR: arm(1), aL: arm(-1), lR: leg(1), lL: leg(-1), air: 0, floating: false };
  if (o.dress) o.dress(c); setFace(c, Object.keys(faces)[0]); registerColliders(c); return c;
}
function resetPose(c) { c.body.position.set(0, 2, 0); c.body.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0, 0); c.air = 0; for (const l of [c.aR, c.aL, c.lR, c.lL]) { l.sh.rotation.set(0, 0, 0); l.el.rotation.set(0, 0, 0); if (l.ft) l.ft.rotation.set(0, 0, 0); } }
// keep the shoes flat and put the lowest point of the legs / hips on the ground (c.o.baseY), plus any hop (c.air)
const _gv = new THREE.Vector3();
function ground(c) { for (const l of [c.lR, c.lL]) l.ft.rotation.set(Math.max(-0.6, Math.min(0.6, -(l.sh.rotation.x + l.el.rotation.x))), 0, -(l.sh.rotation.z + l.el.rotation.z));
  c.root.position.y = c.o.baseY ?? 0; c.root.updateMatrixWorld(true); let lo = Infinity;
  for (const l of c.links) { if (!(l.name === 'body' || l.name.startsWith('leg'))) continue; for (const p of l.parts) { if (p.attached) continue; const { min, max } = p.lb; for (let i = 0; i < 8; i++) { _gv.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(p.mesh.matrixWorld); if (_gv.y < lo) lo = _gv.y; } } }
  c.root.position.y += (c.o.baseY ?? 0) - lo + (c.air || 0); }

// ---------- collision maths: oriented boxes + separating axes ----------
const MARGIN = 0.05;
function localBox(m) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); return { min: m.geometry.boundingBox.min.clone(), max: m.geometry.boundingBox.max.clone() }; }
function worldOBB(node, lb) { const mw = node.matrixWorld, c = new THREE.Vector3().addVectors(lb.min, lb.max).multiplyScalar(0.5).applyMatrix4(mw), u = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]; mw.extractBasis(u[0], u[1], u[2]);
  const e = [(lb.max.x - lb.min.x) / 2 * u[0].length(), (lb.max.y - lb.min.y) / 2 * u[1].length(), (lb.max.z - lb.min.z) / 2 * u[2].length()]; u.forEach(v => v.normalize()); return { c, u, e, r: Math.hypot(e[0], e[1], e[2]) }; }
const _t = new THREE.Vector3(), _ax = new THREE.Vector3();
function obbPenetration(a, b, margin = 0) { _t.subVectors(b.c, a.c); if (_t.length() > a.r + b.r) return 0; let best = Infinity;
  const test = (L) => { const ra = a.e[0] * Math.abs(a.u[0].dot(L)) + a.e[1] * Math.abs(a.u[1].dot(L)) + a.e[2] * Math.abs(a.u[2].dot(L)), rb = b.e[0] * Math.abs(b.u[0].dot(L)) + b.e[1] * Math.abs(b.u[1].dot(L)) + b.e[2] * Math.abs(b.u[2].dot(L)); const ov = ra + rb - Math.abs(_t.dot(L)) - margin; if (ov < best) best = ov; return ov > 0; };
  for (let i = 0; i < 3; i++) if (!test(a.u[i])) return 0; for (let i = 0; i < 3; i++) if (!test(b.u[i])) return 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { _ax.crossVectors(a.u[i], b.u[j]); if (_ax.lengthSq() < 1e-6) continue; _ax.normalize(); if (!test(_ax)) return 0; }
  return best; }
const DISTAL = { 'arm.upper': [0.42, -0.88, -0.5], 'arm.lower': [0.36, -1.02, -0.62], 'leg.upper': [0.44, -1.0, -0.55], 'leg.lower': [0.42, -0.7, -0.58] };
function registerColliders(c) { const L = (name, node, parent) => ({ name, node, parent, parts: [], distal: null }); const links = [L('body', c.body, null), L('head', c.neck, 'body')];
  for (const [n, l, k] of [['armR', c.aR, 'arm'], ['armL', c.aL, 'arm'], ['legR', c.lR, 'leg'], ['legL', c.lL, 'leg']]) { links.push(L(n + '.upper', l.sh, 'body'), L(n + '.lower', l.el, n + '.upper')); if (l.ft) links.push(L(n + '.foot', l.ft, n + '.lower'));
    for (const seg of ['upper', 'lower']) { const [hw, y0, y1] = DISTAL[k + '.' + seg]; links.find(x => x.name === n + '.' + seg).distal = { min: new THREE.Vector3(-hw, y0, -hw), max: new THREE.Vector3(hw, y1, hw) }; } }
  const by = new Map(links.map(l => [l.node, l])); const core = new Set(c.links ? c.links.flatMap(l => l.parts.filter(p => !p.attached).map(p => p.mesh)) : []), first = !c.links;
  c.root.traverse((m) => { if (!m.isMesh || m.userData.joint || m.geometry.type === 'PlaneGeometry' || m.geometry.type === 'CircleGeometry' || m.geometry.type === 'ShapeGeometry') return; let p = m.parent; while (p && !by.has(p)) p = p.parent; if (p) by.get(p).parts.push({ mesh: m, lb: localBox(m), attached: !first && !core.has(m) }); });
  c.links = links; return c; }

// ---------- the four friends ----------
const milo = makeChar({ name: 'milo', faceExtra: (g) => { g.fillStyle = 'rgba(160,95,55,0.8)'; for (const [x, y] of [[98, 136], [110, 144], [122, 136], [134, 144], [146, 136], [158, 144], [104, 150], [152, 150], [128, 131]]) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); } }, faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'sleep'], skin: '#f0c9a0', shirt: { fab: 'fleece', c: '#f58a1f' }, cuff: { fab: 'rib', c: '#e87a12' }, hem: { fab: 'rib', c: '#e87a12' }, pants: F.jeans, legArt: jeansArt('#f2c36b'), shoes: '#ffffff', sole: '#dfe3ee',
  shirtArt: (g) => { g.fillStyle = 'rgba(120,50,0,0.28)'; g.beginPath(); g.ellipse(128, 0, 46, 30, 0, 0, PI); g.fill(); stitch(g, '#ffd9a8', (g) => { g.ellipse(128, 0, 56, 40, 0, 0.08 * PI, 0.92 * PI); }); stitch(g, '#ffd9a8', (g) => { g.moveTo(14, 0); g.lineTo(14, 256); g.moveTo(242, 0); g.lineTo(242, 256); });
    g.strokeStyle = '#f4f1e8'; g.lineWidth = 6; for (const x of [106, 150]) { g.beginPath(); g.moveTo(x, 26); g.lineTo(x - (x < 128 ? 4 : -4), 120); g.stroke(); g.fillStyle = '#8d93a8'; g.beginPath(); g.arc(x, 26, 6, 0, 7); g.fill(); g.fillStyle = '#d7dbe6'; g.fillRect(x - (x < 128 ? 8 : 0), 112, 8, 16); }
    g.fillStyle = '#fff6e6'; g.font = '900 44px sans-serif'; g.textAlign = 'center'; g.fillText('GG', 128, 150); g.fillStyle = 'rgba(120,50,0,0.16)'; g.beginPath(); g.moveTo(66, 176); g.lineTo(190, 176); g.lineTo(206, 240); g.lineTo(50, 240); g.closePath(); g.fill(); stitch(g, '#ffd9a8', (g) => { g.moveTo(66, 176); g.lineTo(190, 176); g.lineTo(206, 240); g.lineTo(50, 240); g.closePath(); }); },
  dress: ({ body, neck }) => { body.add(at(rbox(1.5, 0.55, 0.5, { fab: 'fleece', c: '#f58a1f' }, 0.22), 0, 1.92, -0.44));
    hairBits(neck, '#7a4a25', [[1.66, 0.56, 1.6, 0, 1.33, -0.02], [1.62, 0.95, 0.5, 0, 0.95, -0.57], [0.56, 0.5, 0.56, -0.5, 1.52, 0.5, 0, 0, 0.15], [0.6, 0.52, 0.56, 0.02, 1.56, 0.52], [0.56, 0.5, 0.56, 0.52, 1.5, 0.48, 0, 0, -0.15], [0.5, 0.46, 0.5, -0.32, 1.8, 0.1, 0, 0, 0.2], [0.5, 0.5, 0.5, 0.12, 1.84, 0.02], [0.46, 0.44, 0.5, 0.5, 1.78, 0.08, 0, 0, -0.2]]);
    const HP = M('#1d2147', { roughness: 0.45 }); for (const s of [-1, 1]) { neck.add(at(rbox(0.22, 0.86, 0.8, HP, 0.1), s * 0.87, 0.72, 0), at(rbox(0.14, 0.7, 0.2, HP, 0.06), s * 0.9, 1.42, 0)); } neck.add(at(rbox(1.5, 0.14, 0.24, HP, 0.06), 0, 2.02, -0.3)); for (const s of [-1, 1]) neck.add(at(rbox(0.3, 0.14, 0.24, HP, 0.06), s * 0.84, 1.88, -0.16, 0.4, 0, -s * 0.9)); } });
const zara = makeChar({ name: 'zara', faces: ['happy', 'smile', 'blink', 'shock', 'sad', 'flat', 'sleep', 'cry', 'sadopen'], skin: '#f6d3b3', shirt: { fab: 'stripes', c: '#8f63ee', c2: '#b89cff', n: 6 }, cuff: { fab: 'rib', c: '#7446d8' }, hem: { fab: 'rib', c: '#f4f1f8' }, pants: { fab: 'fleece', c: '#f6d3b3', bump: 0.1, rough: 0.6 }, shin: { fab: 'stripes', c: '#ffffff', c2: '#ff7fb0', n: 5 }, shoes: '#ff5fa2', sole: '#ffffff',
  shirtArt: (g) => { g.fillStyle = '#6a3fd0'; g.beginPath(); g.ellipse(128, 0, 44, 22, 0, 0, PI); g.fill(); g.fillStyle = '#f6d3b3'; g.beginPath(); g.ellipse(128, 0, 34, 14, 0, 0, PI); g.fill();
    const star = (r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.45 : r; g.lineTo(128 + Math.cos(a) * q, 132 + Math.sin(a) * q); } g.closePath(); }; g.fillStyle = '#ffd43b'; star(46); g.fill(); g.strokeStyle = '#c99a12'; g.lineWidth = 4; g.stroke(); stitch(g, '#fff3b0', () => star(34)); },
  dress: ({ body, neck }) => { body.add(at(rbox(2.12, 0.5, 1.12, { fab: 'rib', c: '#f4f1f8' }, 0.12), 0, -0.02, 0));
    hairBits(neck, '#f2cf63', [[1.68, 0.6, 1.62, 0, 1.33, -0.02], [1.72, 1.9, 0.46, 0, 0.42, -0.6], [0.32, 1.16, 0.95, -0.84, 0.74, -0.1], [0.32, 1.16, 0.95, 0.84, 0.74, -0.1], [0.62, 0.42, 0.36, -0.46, 1.2, 0.66, 0, 0, 0.12], [0.6, 0.46, 0.36, 0.06, 1.2, 0.68], [0.5, 0.42, 0.36, 0.52, 1.2, 0.66, 0, 0, -0.14]]);
    const BOW = { fab: 'fleece', c: '#ff4f9a' }; neck.add(at(rbox(0.6, 0.46, 0.4, BOW, 0.14), -0.38, 1.86, 0.1, 0, 0, 0.35), at(rbox(0.6, 0.46, 0.4, BOW, 0.14), 0.38, 1.86, 0.1, 0, 0, -0.35), at(rbox(0.3, 0.32, 0.44, '#e03a80', 0.1), 0, 1.8, 0.1)); } });
const dash = makeChar({ name: 'dash', faces: ['cool', 'coolshock', 'coolsleep'], skin: '#8a5632', shirt: { fab: 'plaid', c: '#2f6fd6', d: '#12306e', l: '#ffd43b', n: 3 }, cuff: { fab: 'rib', c: '#1f4fa8' }, hem: { fab: 'fleece', c: '#3a2a1c' }, pants: F.darkJeans, legArt: jeansArt('#d9a441'), shoes: '#e03131', sole: '#ffffff',
  shirtArt: (g) => { g.fillStyle = '#8a5632'; g.beginPath(); g.moveTo(98, 0); g.lineTo(158, 0); g.lineTo(128, 40); g.closePath(); g.fill(); g.fillStyle = '#1f4fa8'; g.beginPath(); g.moveTo(76, 0); g.lineTo(100, 0); g.lineTo(128, 44); g.lineTo(112, 62); g.closePath(); g.fill(); g.beginPath(); g.moveTo(180, 0); g.lineTo(156, 0); g.lineTo(128, 44); g.lineTo(144, 62); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(116, 50, 24, 206); for (const y of [84, 132, 180]) button(g, 128, y, 6, '#fff6e6'); g.fillStyle = '#ffd43b'; g.beginPath(); g.roundRect(112, 226, 32, 24, 4); g.fill(); g.fillStyle = '#3a2a1c'; g.fillRect(120, 232, 16, 12); },
  dress: ({ neck }) => { hairBits(neck, '#1b1410', [[1.6, 0.9, 0.46, 0, 0.98, -0.57]]); const RED = { fab: 'fleece', c: '#e02626' }; neck.add(at(rbox(1.84, 0.5, 1.8, RED, 0.22), 0.06, 1.48, 0.02, 0, 0, -0.08), at(rbox(1.5, 0.3, 1.5, RED, 0.14), 0.02, 1.74, 0, 0, 0, -0.08), at(rbox(0.24, 0.2, 0.24, '#b81818', 0.08), 0, 1.92, 0), at(rbox(0.56, 0.2, 0.06, '#ffffff', 0.03), 0.1, 1.5, 0.93)); } });
const TEAL = { fab: 'fleece', c: '#19c2b4' };
const mochi = makeChar({ name: 'mochi', faces: ['cat', 'blink', 'shock', 'happy', 'sleep'], skin: '#f6d3b3', shirt: TEAL, cuff: { fab: 'rib', c: '#eef6f5' }, pants: TEAL, legCuff: { fab: 'rib', c: '#eef6f5' }, shoes: '#ffffff', sole: '#ffb3d0',
  shirtArt: (g) => { g.strokeStyle = '#d7dbe6'; g.lineWidth = 5; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 96); g.stroke(); g.setLineDash([]); g.fillStyle = '#c9ced8'; g.fillRect(122, 88, 12, 16);
    g.fillStyle = '#e9fbf8'; g.beginPath(); g.arc(128, 156, 54, 0, 7); g.fill(); stitch(g, '#8fd9d0', (g) => g.arc(128, 156, 46, 0, 7)); g.fillStyle = '#ff7fa8'; g.beginPath(); g.ellipse(128, 170, 20, 16, 0, 0, 7); g.fill(); for (const [x, y] of [[100, 150], [118, 132], [140, 132], [158, 150]]) { g.beginPath(); g.ellipse(x, y, 8, 10, 0, 0, 7); g.fill(); } },
  dress: ({ body, neck }) => { for (const [w, h, d, x, y, z] of [[1.72, 0.6, 1.66, 0, 1.34, -0.02], [1.72, 1.36, 0.42, 0, 0.74, -0.66], [0.2, 1.3, 1.2, -0.86, 0.74, -0.06], [0.2, 1.3, 1.2, 0.86, 0.74, -0.06]]) neck.add(at(rbox(w, h, d, TEAL, 0.18), x, y, z));
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.75, 4), matFor(TEAL, 1, 1, 1)); e.position.set(s * 0.52, 1.92, 0); e.rotation.y = PI / 4; e.scale.z = 0.55; e.castShadow = true; neck.add(e); const i = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 4), M('#ffa3c4')); i.position.set(s * 0.52, 1.86, 0.11); i.rotation.y = PI / 4; i.scale.z = 0.4; neck.add(i); }
    const tail = grp(body, 0, 0.35, -0.5); tail.add(at(rbox(0.3, 0.3, 0.8, TEAL, 0.13), 0, 0, -0.4), at(rbox(0.3, 0.9, 0.3, TEAL, 0.13), 0, 0.42, -0.86, -0.25), at(rbox(0.34, 0.34, 0.34, '#eef6f5', 0.14), 0, 0.92, -0.98)); body.userData.tail = tail; } });
