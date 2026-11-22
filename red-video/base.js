// ====================== BASE RIG: renderer, fabrics, faces, blocky characters, collision helpers ======================
// Rebuilt for this folder (the original character-preview/scene.js was never committed). Everything a story needs from
// the rig is defined here: makeChar(), the four kids, fabric/face textures, resetPose/ground/setFace and the OBB checker.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const QS = new URLSearchParams(location.search), W = +(QS.get('w') || 540), H = +(QS.get('h') || 960), SHADOW = +(QS.get('shadow') || 2048);
const PI = Math.PI, sin = Math.sin;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); }, easeOut = (k) => { k = clamp(k); return 1 - (1 - k) ** 3; };
function rng(seed) { let s = (Math.floor(seed) >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const shade = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();

// ---------- renderer, scene, camera, lights ----------
const stage = document.getElementById('stage'); stage.style.width = W + 'px'; stage.style.height = H + 'px';
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
stage.insertBefore(renderer.domElement, stage.firstChild);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#5fb2f5'); scene.fog = new THREE.Fog('#cfe9fb', 140, 520);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.3, 1200);
scene.add(new THREE.HemisphereLight('#9cc8ff', '#4f7a52', 1.9));
const sun = new THREE.DirectionalLight('#fff0d8', 3.5); sun.castShadow = true; sun.shadow.mapSize.set(SHADOW, SHADOW); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2.2; scene.add(sun, sun.target);
const MAXANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

// ---------- canvas textures ----------
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXANISO; return t; }
function M(c, o = {}) { return new THREE.MeshStandardMaterial({ color: c, roughness: 0.72, ...o }); }

// ---------- fabrics: a colour canvas (g) and a bump canvas (b), 256 px tiles ----------
const FABC = new Map();
function fabricCanvases(o) {
  const key = JSON.stringify([o.fab, o.c, o.c2, o.d, o.l, o.n, o.ratio, o.dir]); if (FABC.has(key)) return FABC.get(key);
  const S = 256, cc = document.createElement('canvas'), bc = document.createElement('canvas'); cc.width = cc.height = bc.width = bc.height = S;
  const g = cc.getContext('2d'), b = bc.getContext('2d'), r = rng(hashStr(key));
  g.fillStyle = o.c || '#ffffff'; g.fillRect(0, 0, S, S); b.fillStyle = '#8c8c8c'; b.fillRect(0, 0, S, S);
  const speckle = (n, a) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, l = r() > 0.5, s = 1 + r() * 1.6; g.fillStyle = l ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; g.fillRect(x, y, s, s); b.fillStyle = l ? `rgba(255,255,255,${Math.min(1, a * 4)})` : `rgba(0,0,0,${Math.min(1, a * 4)})`; b.fillRect(x, y, s, s); } };
  const both = (fn) => { fn(g, 1); fn(b, 3); };
  switch (o.fab) {
    case 'fleece': speckle(11000, 0.07); for (let i = 0; i < 500; i++) { const x = r() * S, y = r() * S; b.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)'; b.beginPath(); b.arc(x, y, 2 + r() * 3, 0, 7); b.fill(); } break;
    case 'knit': both((c, k) => { c.strokeStyle = `rgba(0,0,0,${Math.min(1, 0.16 * k)})`; c.lineWidth = 3; for (let x = 0; x < S; x += 16) for (let y = 0; y < S; y += 12) { c.beginPath(); c.moveTo(x + 2, y + 1); c.lineTo(x + 8, y + 10); c.lineTo(x + 14, y + 1); c.stroke(); } c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.1 * k)})`; for (let x = 0; x < S; x += 16) c.fillRect(x - 1, 0, 2, S); }); speckle(2500, 0.04); break;
    case 'rib': both((c, k) => { for (let x = 0; x < S; x += 16) { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.22 * k)})`; c.fillRect(x, 0, 6, S); c.fillStyle = `rgba(255,255,255,${Math.min(1, 0.1 * k)})`; c.fillRect(x + 9, 0, 3, S); } }); speckle(1500, 0.04); break;
    case 'denim': both((c, k) => { c.strokeStyle = `rgba(255,255,255,${Math.min(1, 0.07 * k)})`; c.lineWidth = 1.5; for (let i = -S; i < S; i += 6) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + S, S); c.stroke(); } }); speckle(7000, 0.06);
      { const gr = g.createLinearGradient(0, 0, S, 0); gr.addColorStop(0, 'rgba(0,0,0,0.12)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.1)'); gr.addColorStop(1, 'rgba(0,0,0,0.12)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); } break;
    case 'stripes': { const n = o.n || 2, ratio = o.ratio ?? 0.5, p = S / n; g.fillStyle = o.c2 || '#ffffff'; for (let i = 0; i < n; i++) { if (o.dir === 'v') g.fillRect(i * p, 0, p * ratio, S); else g.fillRect(0, i * p, S, p * ratio); }
      both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.06 * k)})`; for (let x = 0; x < S; x += 8) c.fillRect(x, 0, 2, S); }); speckle(2500, 0.035); break; }
    case 'plaid': { const n = o.n || 2, p = S / n; for (let i = 0; i < n; i++) { g.fillStyle = o.d || 'rgba(0,0,0,0.4)'; g.globalAlpha = 0.55; g.fillRect(i * p + p * 0.12, 0, p * 0.3, S); g.fillRect(0, i * p + p * 0.12, S, p * 0.3); g.globalAlpha = 1; g.fillStyle = o.l || '#ffffff'; g.fillRect(i * p + p * 0.7, 0, p * 0.05, S); g.fillRect(0, i * p + p * 0.7, S, p * 0.05); }
      both((c, k) => { c.strokeStyle = `rgba(0,0,0,${Math.min(1, 0.05 * k)})`; c.lineWidth = 1.5; for (let i = -S; i < S; i += 7) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + S, S); c.stroke(); } }); speckle(2500, 0.04); break; }
    case 'brick': { g.fillStyle = 'rgba(235,225,210,0.75)'; b.fillStyle = '#404040'; for (let r0 = 0; r0 < 4; r0++) { const y = r0 * 64; g.fillRect(0, y, S, 5); b.fillRect(0, y, S, 5); for (let k = 0; k < 2; k++) { const x = k * 128 + (r0 % 2) * 64; g.fillRect(x, y, 5, 64); b.fillRect(x, y, 5, 64); } }
      for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`; g.fillRect((i % 2) * 128 + ((i >> 1) % 2) * 64 + 5, (i >> 1) * 64 + 5, 123, 59); } speckle(2500, 0.05); break; }
    case 'planks': both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.3 * k)})`; for (let y = 0; y < S; y += 64) c.fillRect(0, y, S, 4); }); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`; g.fillRect(r() * S, r() * S, 40 + r() * 80, 2); } speckle(1200, 0.04); break;
    case 'asphalt': speckle(9000, 0.09); break;
    case 'grass': speckle(5000, 0.06); for (let i = 0; i < 900; i++) { const x = r() * S, y = r() * S, l = r() > 0.5; g.strokeStyle = l ? 'rgba(190,255,150,0.22)' : 'rgba(0,60,20,0.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 8); g.stroke(); } break;
    case 'concrete': speckle(4000, 0.05); both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.22 * k)})`; c.fillRect(0, 0, S, 3); c.fillRect(0, 0, 3, S); }); break;
    case 'roof': both((c, k) => { c.fillStyle = `rgba(0,0,0,${Math.min(1, 0.28 * k)})`; for (let y = 0, n = 0; y < S; y += 32, n++) { c.fillRect(0, y, S, 4); for (let x = (n % 2) * 32; x < S; x += 64) c.fillRect(x, y, 3, 32); } }); speckle(1500, 0.05); break;
    case 'hair': both((c, k) => { for (let i = 0; i < 150; i++) { const x = r() * S, w = 1.5 + r() * 4; c.fillStyle = r() > 0.45 ? `rgba(0,0,0,${Math.min(1, (0.06 + r() * 0.12) * k)})` : `rgba(255,255,255,${Math.min(1, (0.05 + r() * 0.1) * k)})`; c.fillRect(x, 0, w, S); } }); break;
    default: speckle(3000, 0.04);
  }
  const v = { cc, bc }; FABC.set(key, v); return v;
}
const FTILE = { planks: 1.6, brick: 1.0, roof: 2.2, concrete: 1.4, asphalt: 4, grass: 4, fleece: 2, knit: 1.6, rib: 1.2, denim: 2, stripes: 2, plaid: 2, hair: 1.4 };
function texOf(cv, rx, ry, srgb) { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = MAXANISO; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
function fabricMat(o, rx = 1, ry = 1) { const { cc, bc } = fabricCanvases(o); return new THREE.MeshStandardMaterial({ map: texOf(cc, rx, ry, true), bumpMap: texOf(bc, rx, ry, false), bumpScale: 1.25 * (o.bump ?? 1), roughness: o.rough ?? 0.88 }); }
function matFor(m, w = 1, h = 1, d = 1) { if (typeof m === 'string') return M(m); if (m.isMaterial || Array.isArray(m)) return m; const T = FTILE[m.fab] || 2; const [a, b] = h <= Math.min(w, d) ? [w, d] : [Math.max(w, d), h]; return fabricMat(m, Math.max(0.2, a / T), Math.max(0.2, b / T)); }
// one face of a body part: a fabric tile with art drawn on top (art works in a 256 x 256 space)
function artMat(o, art) { if (typeof o === 'string') { if (!art) return M(o); return new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (g) => { g.fillStyle = o; g.fillRect(0, 0, 512, 512); g.scale(2, 2); art(g); }), roughness: 0.72 }); }
  const { cc, bc } = fabricCanvases(o); const map = canvasTex(512, 512, (g) => { g.drawImage(cc, 0, 0, 512, 512); g.scale(2, 2); art(g); });
  return new THREE.MeshStandardMaterial({ map, bumpMap: texOf(bc, 1, 1, false), bumpScale: 1.6 * (o.bump ?? 1), roughness: o.rough ?? 0.88 }); }

// ---------- building blocks ----------
function rbox(w, h, d, m, r = 0.1) { const rr = Math.max(0.005, Math.min(r, Math.min(w, h, d) / 2 - 0.001)); const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, rr), matFor(m, w, h, d)); mesh.castShadow = mesh.receiveShadow = true; return mesh; }
function at(o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; }
function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
// art helpers for shirts and jeans
function stitch(g, col, path) { g.save(); g.strokeStyle = col; g.lineWidth = 3; g.setLineDash([9, 7]); g.lineCap = 'butt'; g.beginPath(); path(g); g.stroke(); g.restore(); }
function button(g, x, y, r = 7, col = '#fff6e6') { g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(x + 1, y + 2, r + 1, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,0.45)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.3, y, r * 0.16, 0, 7); g.fill(); } }
const jeansArt = (col = '#f2c36b') => (g) => { stitch(g, col, (g) => { g.moveTo(30, 0); g.quadraticCurveTo(40, 70, 128, 78); g.moveTo(226, 0); g.lineTo(226, 256); }); g.fillStyle = col; g.beginPath(); g.arc(34, 14, 5, 0, 7); g.fill(); };
function hairBits(parent, col, list) { const out = []; for (const [w, h, d, x, y, z, rx = 0, ry = 0, rz = 0] of list) { const m = at(rbox(w, h, d, { fab: 'hair', c: col, bump: 1.4 }, Math.min(w, h, d) * 0.36), x, y, z, rx, ry, rz); parent.add(m); out.push(m); } return out; }
const SKIN = ['#f0c8a0', '#d9a074', '#8a5230'];
const F = { jeans: { fab: 'denim', c: '#2f5fc0' }, darkJeans: { fab: 'denim', c: '#27314f' }, hoodie: { fab: 'fleece', c: '#ff8a1f' }, teal: { fab: 'fleece', c: '#1cc4b4' } };

// ---------- faces: one transparent plane per expression on the front of the head ----------
function faceTex(kind) { return canvasTex(512, 512, (g) => { g.scale(2, 2); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#1b1b22'; g.lineWidth = 9;
    const eye = (x, y, rx = 13, ry = 20) => { g.fillStyle = '#1b1b22'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - rx * 0.22, y - ry * 0.42, rx * 0.36, 0, 7); g.fill(); g.beginPath(); g.arc(x + rx * 0.3, y + ry * 0.32, rx * 0.15, 0, 7); g.fill(); };
    const blush = () => { g.fillStyle = 'rgba(255,110,125,0.5)'; for (const x of [56, 200]) { g.beginPath(); g.ellipse(x, 150, 18, 10, 0, 0, 7); g.fill(); } };
    const lashes = () => { g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 52, 80); g.lineTo(128 + s * 44, 86); g.moveTo(128 + s * 34, 80); g.lineTo(128 + s * 38, 86); g.stroke(); } g.lineWidth = 9; };
    const closed = (y = 110, r0 = 15) => { for (const x of [84, 172]) { g.beginPath(); g.arc(x, y - 8, r0, 0.12 * PI, 0.88 * PI); g.stroke(); } };
    const openMouth = (y = 150, w = 32, dp = 1) => { g.fillStyle = '#6a1020'; g.beginPath(); g.moveTo(128 - w, y); g.lineTo(128 + w, y); g.bezierCurveTo(128 + w, y + 30 * dp, 128 + w * 0.5, y + 40 * dp, 128, y + 40 * dp); g.bezierCurveTo(128 - w * 0.5, y + 40 * dp, 128 - w, y + 30 * dp, 128 - w, y); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#ff7f95'; g.beginPath(); g.ellipse(128, y + 40 * dp, w * 0.5, 13 * dp, 0, 0, 7); g.fill(); g.restore(); };
    const tears = () => { g.fillStyle = 'rgba(120,200,255,0.95)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 44, 132); g.quadraticCurveTo(128 + s * 56, 160, 128 + s * 46, 170); g.quadraticCurveTo(128 + s * 34, 160, 128 + s * 44, 132); g.fill(); } };
    if (kind === 'smile') { eye(84, 108); eye(172, 108); blush(); g.beginPath(); g.arc(128, 148, 30, 0.16 * PI, 0.84 * PI); g.stroke(); }
    if (kind === 'blink') { closed(); blush(); g.beginPath(); g.arc(128, 148, 30, 0.16 * PI, 0.84 * PI); g.stroke(); }
    if (kind === 'happy') { eye(84, 108); eye(172, 108); blush(); openMouth(); }
    if (kind === 'cool') { g.fillStyle = '#15151c'; g.beginPath(); g.roundRect(36, 86, 84, 46, 14); g.roundRect(136, 86, 84, 46, 14); g.fill(); g.fillRect(110, 96, 36, 10); g.fillStyle = 'rgba(120,200,255,0.55)'; g.beginPath(); g.roundRect(46, 92, 30, 12, 6); g.roundRect(146, 92, 30, 12, 6); g.fill(); g.beginPath(); g.arc(134, 150, 30, 0.12 * PI, 0.72 * PI); g.stroke(); }
    const mouthO = (y = 172, rx = 15, ry = 20) => { g.fillStyle = '#5a1620'; g.beginPath(); g.ellipse(128, y, rx, ry, 0, 0, 7); g.fill(); };
    const brows = (dir) => { g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 66, 76 - dir * 8); g.lineTo(128 + s * 30, 76 + dir * 8); g.stroke(); } g.lineWidth = 9; };
    const shades = () => { g.fillStyle = '#15151c'; g.beginPath(); g.roundRect(36, 86, 84, 46, 14); g.roundRect(136, 86, 84, 46, 14); g.fill(); g.fillRect(110, 96, 36, 10); g.fillStyle = 'rgba(120,200,255,0.55)'; g.beginPath(); g.roundRect(46, 92, 30, 12, 6); g.roundRect(146, 92, 30, 12, 6); g.fill(); };
    const stache = () => { g.fillStyle = '#5b3a22'; g.beginPath(); g.ellipse(104, 160, 30, 13, -0.25, 0, 7); g.ellipse(152, 160, 30, 13, 0.25, 0, 7); g.fill(); };
    const specs = () => { g.lineWidth = 6; g.strokeStyle = '#3a3a48'; for (const x of [84, 172]) { g.beginPath(); g.arc(x, 110, 30, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(114, 108); g.lineTo(142, 108); g.stroke(); g.strokeStyle = '#1b1b22'; g.lineWidth = 9; };
    if (kind === 'shock') { eye(84, 106, 17, 27); eye(172, 106, 17, 27); brows(-1); mouthO(); }
    if (kind === 'sad') { eye(84, 114); eye(172, 114); brows(-1); g.beginPath(); g.arc(128, 196, 36, 1.2 * PI, 1.8 * PI); g.stroke(); }
    if (kind === 'cry') { closed(118, 15); brows(-1); tears(); g.beginPath(); g.arc(128, 204, 34, 1.2 * PI, 1.8 * PI); g.stroke(); }
    if (kind === 'wince') { g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 62, 100); g.lineTo(128 + s * 30, 112); g.lineTo(128 + s * 62, 122); g.stroke(); } g.lineWidth = 9; blush(); g.beginPath(); g.moveTo(100, 172); g.quadraticCurveTo(110, 162, 119, 172); g.quadraticCurveTo(128, 182, 137, 172); g.quadraticCurveTo(146, 162, 156, 172); g.stroke(); }
    if (kind === 'flat') { g.fillStyle = '#1b1b22'; for (const x of [84, 172]) { g.beginPath(); g.ellipse(x, 116, 15, 15, 0, 0, PI); g.fill(); g.fillRect(x - 20, 108, 40, 8); } g.beginPath(); g.moveTo(98, 172); g.lineTo(158, 172); g.stroke(); }
    if (kind === 'grin') { eye(84, 104, 13, 16); eye(172, 104, 13, 16); brows(-0.6); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(84, 148, 88, 34, 14); g.fill(); g.lineWidth = 6; g.stroke(); g.lineWidth = 3; g.beginPath(); for (const x of [106, 128, 150]) { g.moveTo(x, 150); g.lineTo(x, 180); } g.moveTo(88, 165); g.lineTo(168, 165); g.stroke(); g.lineWidth = 9; }
    if (kind === 'coolshock') { shades(); mouthO(176, 14, 18); }
    if (kind === 'coolsad') { shades(); g.beginPath(); g.arc(128, 196, 30, 1.2 * PI, 1.8 * PI); g.stroke(); }
    if (kind === 'coolgrin') { shades(); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(88, 150, 80, 30, 13); g.fill(); g.lineWidth = 6; g.stroke(); g.lineWidth = 3; g.beginPath(); for (const x of [108, 128, 148]) { g.moveTo(x, 152); g.lineTo(x, 178); } g.stroke(); g.lineWidth = 9; }
    if (kind === 'stache') { eye(84, 108, 13, 20); eye(172, 108, 13, 20); stache(); g.beginPath(); g.arc(128, 172, 22, 0.15 * PI, 0.85 * PI); g.stroke(); }
    if (kind === 'stachesad') { eye(84, 112, 13, 20); eye(172, 112, 13, 20); brows(-1); stache(); g.beginPath(); g.arc(128, 206, 22, 1.2 * PI, 1.8 * PI); g.stroke(); }
    if (kind === 'stacheshock') { eye(84, 106, 15, 24); eye(172, 106, 15, 24); brows(-1); stache(); mouthO(190, 12, 14); }
    if (kind === 'granny') { eye(84, 110, 10, 14); eye(172, 110, 10, 14); specs(); blush(); g.beginPath(); g.arc(128, 156, 34, 0.2 * PI, 0.8 * PI); g.stroke(); }
    if (kind === 'grannyshock') { eye(84, 108, 12, 18); eye(172, 108, 12, 18); specs(); mouthO(180, 13, 17); }
    if (kind === 'grannysad') { eye(84, 112, 10, 14); eye(172, 112, 10, 14); specs(); brows(-1); g.beginPath(); g.arc(128, 204, 30, 1.22 * PI, 1.78 * PI); g.stroke(); }
    if (kind === 'sleep') { for (const x of [84, 172]) { g.beginPath(); g.arc(x, 104, 16, 0.1 * PI, 0.9 * PI); g.stroke(); } g.beginPath(); g.arc(128, 168, 12, 0, 7); g.stroke(); }
    if (kind === 'grannysleep') { for (const x of [84, 172]) { g.beginPath(); g.arc(x, 104, 13, 0.1 * PI, 0.9 * PI); g.stroke(); } specs(); blush(); g.beginPath(); g.arc(128, 170, 10, 0, 7); g.stroke(); }
    const pbrow = (dir) => { g.strokeStyle = '#c3c6cf'; g.lineWidth = 13; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 68, 86 - dir * 9); g.lineTo(128 + s * 30, 86 + dir * 9); g.stroke(); } g.strokeStyle = '#1b1b22'; g.lineWidth = 9; };
    const peyes = (y = 116, ry = 13) => { eye(84, y, 10, ry); eye(172, y, 10, ry); g.lineWidth = 4; g.strokeStyle = 'rgba(90,50,30,0.45)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 44, y + 20, 15, 0.2 * PI, 0.8 * PI); g.stroke(); } g.strokeStyle = '#1b1b22'; g.lineWidth = 9; };
    const smallO = (y = 178, rx = 13, ry = 11) => { g.fillStyle = '#5a1620'; g.beginPath(); g.ellipse(128, y, rx, ry, 0, 0, 7); g.fill(); };
    if (kind === 'pell') { peyes(); pbrow(0.9); g.beginPath(); g.arc(128, 200, 28, 1.27 * PI, 1.73 * PI); g.stroke(); }
    if (kind === 'pelltalk') { peyes(); pbrow(0.9); smallO(180, 14, 11); }
    if (kind === 'pellsoft') { peyes(); pbrow(-0.25); g.beginPath(); g.arc(128, 154, 26, 0.22 * PI, 0.78 * PI); g.stroke(); }
    if (kind === 'pellsofttalk') { peyes(); pbrow(-0.25); smallO(174, 14, 11); }
    if (kind === 'pellshock') { peyes(112, 17); pbrow(-1); mouthO(184, 13, 16); }
    if (kind === 'pellsad') { peyes(120); pbrow(-1); g.beginPath(); g.arc(128, 206, 30, 1.22 * PI, 1.78 * PI); g.stroke(); }
    if (kind === 'pellsadtalk') { peyes(120); pbrow(-1); smallO(184, 13, 10); }
    if (kind === 'pellgrin') { peyes(112); pbrow(0.9); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(86, 152, 84, 32, 13); g.fill(); g.lineWidth = 6; g.stroke(); g.lineWidth = 3; g.beginPath(); for (const x of [107, 128, 149]) { g.moveTo(x, 154); g.lineTo(x, 182); } g.moveTo(90, 168); g.lineTo(166, 168); g.stroke(); g.lineWidth = 9; }
    if (kind === 'stachetalk') { eye(84, 108, 13, 20); eye(172, 108, 13, 20); stache(); smallO(186, 13, 10); }
    if (kind === 'stachesadtalk') { eye(84, 112, 13, 20); eye(172, 112, 13, 20); brows(-1); stache(); smallO(188, 13, 10); }
    if (kind === 'grannytalk') { eye(84, 110, 10, 14); eye(172, 110, 10, 14); specs(); blush(); smallO(170, 14, 11); }
    if (kind === 'grannysadtalk') { eye(84, 112, 10, 14); eye(172, 112, 10, 14); specs(); brows(-1); smallO(184, 13, 10); }
    if (kind === 'cattalk') { eye(84, 108, 12, 17); eye(172, 108, 12, 17); blush(); g.fillStyle = '#ff7f95'; g.beginPath(); g.moveTo(121, 140); g.lineTo(135, 140); g.lineTo(128, 149); g.closePath(); g.fill(); smallO(166, 13, 11); }
    if (kind === 'catsadtalk') { eye(84, 114, 12, 17); eye(172, 114, 12, 17); brows(-1); blush(); smallO(180, 12, 10); }
    if (kind === 'cooltalk') { shades(); smallO(168, 15, 12); }
    if (kind === 'sadtalk') { eye(84, 114); eye(172, 114); brows(-1); smallO(182, 13, 10); }
    const catMouth = (y = 150) => { g.fillStyle = '#ff7f95'; g.beginPath(); g.moveTo(121, y - 10); g.lineTo(135, y - 10); g.lineTo(128, y - 1); g.closePath(); g.fill(); g.lineWidth = 6; g.beginPath(); g.arc(115, y, 13, 0.05 * PI, 0.95 * PI); g.stroke(); g.beginPath(); g.arc(141, y, 13, 0.05 * PI, 0.95 * PI); g.stroke(); g.lineWidth = 9; };
    if (kind === 'cat') { eye(84, 108, 12, 17); eye(172, 108, 12, 17); blush(); catMouth(); }
    if (kind === 'catsad') { eye(84, 114, 12, 17); eye(172, 114, 12, 17); brows(-1); blush(); g.lineWidth = 7; g.beginPath(); g.arc(128, 186, 26, 1.2 * PI, 1.8 * PI); g.stroke(); g.lineWidth = 9; }
    if (kind === 'catcry') { closed(118, 14); brows(-1); blush(); tears(); g.lineWidth = 7; g.beginPath(); g.arc(128, 192, 26, 1.2 * PI, 1.8 * PI); g.stroke(); g.lineWidth = 9; }
  }); }
const FACETEX = {};
function faceMesh(kind) { const t = FACETEX[kind] ||= faceTex(kind); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.renderOrder = 2; return m; }

// ---------- character ----------
// Proportions (units): legs 2.0 (hip at y = 2), torso 2 x 2 x 1, head 1.5 cube on top, arms 2.0 from the shoulder pivot.
// c = { o, root, body, neck, aR/aL { sh, el }, lR/lL { sh, el, ft }, faces, links }.  aR / lR are on +x.
const ALLCHARS = [];
function makeChar(o) {
  const c = { o, air: 0, floating: false }; const root = new THREE.Group(); root.rotation.order = 'YXZ'; scene.add(root); c.root = root;
  const skin = o.skin || SKIN[0], shirt = o.shirt || F.hoodie, pants = o.pants || F.jeans, sleeve = o.sleeve || shirt;
  const cuff = o.cuff === null ? null : (o.cuff || (shirt.fab ? { fab: 'rib', c: shade(shirt.c, 0.86) } : shirt)), hem = o.hem === null ? null : (o.hem || (shirt.fab ? { fab: 'rib', c: shade(shirt.c, 0.86) } : null));
  // torso
  const body = grp(root, 0, 2, 0); c.body = body;
  const sideM = matFor(shirt, 1, 2, 1), frontM = o.shirtArt ? artMat(shirt, o.shirtArt) : matFor(shirt, 2, 2, 1), backM = o.backArt ? artMat(shirt, o.backArt) : matFor(shirt, 2, 2, 1);
  const torso = at(rbox(2, 2, 1, [sideM, sideM, sideM, sideM, frontM, backM], 0.14), 0, 1, 0); body.add(torso);
  if (hem) body.add(at(rbox(2.06, o.hemH || 0.34, 1.04, hem, 0.08), 0, (o.hemH || 0.34) / 2 - 0.02, 0));
  // head
  const neck = grp(body, 0, 2, 0); c.neck = neck; const head = at(rbox(1.5, 1.5, 1.5, M(skin, { roughness: 0.62 }), 0.26), 0, 0.75, 0); neck.add(head); c.head = head;
  c.faces = {}; for (const k of o.faces || ['smile']) { const f = faceMesh(k); f.position.set(0, 0.75, 0.756); f.visible = false; neck.add(f); c.faces[k] = f; } Object.values(c.faces)[0].visible = true;
  // arms
  const arm = (s) => { const sh = grp(body, s * 1.54, 1.72, 0), el = grp(sh, 0, -1.0, 0);
    sh.add(at(rbox(0.98, 1.26, 0.98, matFor(sleeve, 1, 1.26, 1), 0.13), 0, -0.37, 0));
    const fore = o.shortSleeve ? M(skin, { roughness: 0.62 }) : matFor(sleeve, 1, 0.7, 1); el.add(at(rbox(0.98, 0.7, 0.98, fore, 0.13), 0, -0.33, 0));
    if (cuff && !o.shortSleeve) el.add(at(rbox(1.04, 0.2, 1.04, cuff, 0.06), 0, -0.66, 0));
    el.add(at(rbox(0.9, 0.36, 0.9, M(skin, { roughness: 0.62 }), 0.12), 0, -0.86, 0)); return { sh, el }; };
  c.aR = arm(1); c.aL = arm(-1);
  // legs hang from the root (not the torso), so the idle bob and torso leans do not move the feet
  const leg = (s) => { const sh = grp(root, s * 0.5, 2, 0), el = grp(sh, 0, -1.0, 0), ft = grp(el, 0, -0.72, 0);
    const upM = o.thigh || pants, upSide = matFor(upM, 1, 1, 1), upFront = o.legArt && !o.thigh ? artMat(pants, o.legArt) : upSide;
    sh.add(at(rbox(0.98, 1.14, 0.98, [upSide, upSide, upSide, upSide, upFront, upSide], 0.11), 0, -0.45, 0));
    el.add(at(rbox(0.98, 0.7, 0.98, matFor(o.shin || pants, 1, 0.7, 1), 0.11), 0, -0.33, 0));
    if (o.ankle) el.add(at(rbox(1.0, 0.2, 1.04, o.ankle, 0.06), 0, -0.56, 0));
    ft.add(at(rbox(0.93, 0.42, 1.36, M(o.shoes || '#f4f4f4', { roughness: 0.5 }), 0.14), 0, -0.03, 0.17), at(rbox(0.96, 0.12, 1.44, M(o.sole || '#f4f4f4', { roughness: 0.6 }), 0.05), 0, -0.22, 0.17)); return { sh, el, ft }; };
  c.lR = leg(1); c.lL = leg(-1);
  if (o.dress) o.dress({ c, root, body, neck, head, aR: c.aR, aL: c.aL, lR: c.lR, lL: c.lL });
  const B = (x0, y0, z0, x1, y1, z1) => new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));
  const L = (name, node, parent, distal) => ({ name, node, parent, distal, parts: [] });
  c.links = [L('body', body, null, null), L('head', neck, 'body', B(-0.75, 0.42, -0.75, 0.75, 1.5, 0.75))];
  for (const [n, a] of [['armR', c.aR], ['armL', c.aL]]) c.links.push(L(n + '.upper', a.sh, 'body', B(-0.49, -1.0, -0.49, 0.49, -0.42, 0.49)), L(n + '.lower', a.el, n + '.upper', B(-0.49, -1.04, -0.49, 0.49, -0.53, 0.49)));
  for (const [n, l] of [['legR', c.lR], ['legL', c.lL]]) c.links.push(L(n + '.upper', l.sh, 'body', B(-0.49, -1.02, -0.49, 0.49, -0.6, 0.49)), L(n + '.lower', l.el, n + '.upper', B(-0.49, -0.68, -0.49, 0.49, -0.53, 0.49)), L(n + '.foot', l.ft, n + '.lower', null));
  registerColliders(c); ALLCHARS.push(c); return c;
}
function registerColliders(c) { const byNode = new Map(c.links.map(l => [l.node, l])); c.links.forEach(l => { l.parts = []; });
  c.root.traverse((m) => { if (!m.isMesh || m.geometry.type === 'PlaneGeometry' || m.userData.ghost) return; let p = m.parent; while (p && !byNode.has(p)) p = p.parent; if (p) byNode.get(p).parts.push({ mesh: m, lb: localBox(m) }); }); }
function setFace(c, k) { for (const n in c.faces) c.faces[n].visible = n === k; }
function resetPose(c) { c.body.position.set(0, 2, 0); c.body.rotation.set(0, 0, 0); c.neck.rotation.set(0, 0, 0); c.root.scale.setScalar(1); c.air = 0;
  for (const a of [c.aR, c.aL]) { a.sh.rotation.set(0, 0, 0); a.el.rotation.set(0, 0, 0); } for (const l of [c.lR, c.lL]) { l.sh.rotation.set(0, 0, 0); l.el.rotation.set(0, 0, 0); l.ft.rotation.set(0, 0, 0); } }
// keeps both feet flat and drops the character so its lowest sole rests on the floor (o.baseY), plus any hop (c.air)
const _gv = new THREE.Vector3();
function ground(c) { for (const l of [c.lR, c.lL]) l.ft.rotation.set(Math.max(-0.6, Math.min(0.6, -(l.sh.rotation.x + l.el.rotation.x))), 0, -(l.sh.rotation.z + l.el.rotation.z));
  c.root.position.y = 0; c.root.updateMatrixWorld(true); let low = Infinity;
  for (const l of [c.lR, c.lL]) for (const x of [-0.46, 0.46]) for (const z of [-0.5, 0.86]) { _gv.set(x, -0.28, z).applyMatrix4(l.ft.matrixWorld); if (_gv.y < low) low = _gv.y; }
  c.root.position.y = (c.o.baseY ?? 0.3) - low + (c.air || 0); }

// ---------- collision helpers: oriented boxes + separating-axis test ----------
const MARGIN = 0.02;
function localBox(m) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone(); }
function worldOBB(o, lb) { const e = o.matrixWorld.elements, ax = [new THREE.Vector3(e[0], e[1], e[2]), new THREE.Vector3(e[4], e[5], e[6]), new THREE.Vector3(e[8], e[9], e[10])];
  const sc = ax.map(a => a.length()); ax.forEach((a, i) => a.divideScalar(sc[i] || 1)); const h = [(lb.max.x - lb.min.x) / 2 * sc[0], (lb.max.y - lb.min.y) / 2 * sc[1], (lb.max.z - lb.min.z) / 2 * sc[2]];
  return { c: new THREE.Vector3((lb.max.x + lb.min.x) / 2, (lb.max.y + lb.min.y) / 2, (lb.max.z + lb.min.z) / 2).applyMatrix4(o.matrixWorld), ax, h, r: Math.hypot(h[0], h[1], h[2]) }; }
const _d = new THREE.Vector3(), _ax = new THREE.Vector3();
function obbPenetration(A, B, margin = 0) { _d.subVectors(B.c, A.c); if (_d.length() > A.r + B.r) return 0; let min = Infinity;
  const test = (ax) => { const l = ax.lengthSq(); if (l < 1e-8) return true; const inv = 1 / Math.sqrt(l); let ra = 0, rb = 0; for (let i = 0; i < 3; i++) { ra += A.h[i] * Math.abs(A.ax[i].dot(ax)); rb += B.h[i] * Math.abs(B.ax[i].dot(ax)); }
    const ov = (ra + rb - Math.abs(_d.dot(ax))) * inv; if (ov <= 0) return false; if (ov < min) min = ov; return true; };
  for (let i = 0; i < 3; i++) { if (!test(A.ax[i])) return 0; if (!test(B.ax[i])) return 0; }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { _ax.crossVectors(A.ax[i], B.ax[j]); if (!test(_ax)) return 0; }
  return Math.max(0, min - margin); }

// ---------- the four kids ----------
const HAIRCAP = [1.64, 0.55, 1.58, 0, 1.36, -0.02];
const milo = makeChar({ name: 'milo', faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'cry', 'grin', 'sadtalk', 'wince'], skin: SKIN[0], shirt: F.hoodie, pants: F.jeans, legArt: jeansArt('#f2c36b'), shoes: '#ffffff', sole: '#e6e8ee',
  shirtArt: (g) => { g.fillStyle = 'rgba(120,50,0,0.35)'; g.beginPath(); g.ellipse(128, 0, 46, 30, 0, 0, PI); g.fill(); stitch(g, '#ffe2b8', (g) => { g.ellipse(128, 0, 56, 40, 0, 0, PI); g.moveTo(12, 0); g.lineTo(12, 256); g.moveTo(244, 0); g.lineTo(244, 256); });
    g.strokeStyle = '#e8e2d6'; g.lineWidth = 6; g.lineCap = 'round'; for (const [x0, x1] of [[110, 104], [146, 152]]) { g.beginPath(); g.moveTo(x0, 30); g.lineTo(x1, 104); g.stroke(); g.fillStyle = '#9aa0ae'; g.beginPath(); g.arc(x0, 28, 6, 0, 7); g.fill(); }
    g.fillStyle = '#f1ead9'; g.font = '900 44px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('GG', 128, 148);
    g.fillStyle = 'rgba(120,50,0,0.22)'; g.beginPath(); g.moveTo(78, 166); g.lineTo(178, 166); g.lineTo(200, 226); g.lineTo(56, 226); g.closePath(); g.fill(); stitch(g, '#ffe2b8', (g) => { g.moveTo(78, 166); g.lineTo(178, 166); g.lineTo(200, 226); g.lineTo(56, 226); g.closePath(); }); },
  dress: ({ neck, body }) => { hairBits(neck, '#6b3a1c', [HAIRCAP, [1.6, 0.9, 0.5, 0, 0.98, -0.57], [0.52, 0.46, 0.46, -0.52, 1.3, 0.62, 0.12, 0, 0.12], [0.58, 0.5, 0.46, 0.02, 1.32, 0.64, 0.12, 0, 0], [0.52, 0.46, 0.46, 0.54, 1.3, 0.62, 0.12, 0, -0.12], [0.5, 0.46, 0.5, -0.46, 1.74, 0.1, 0, 0, 0.2], [0.52, 0.5, 0.52, 0.04, 1.8, -0.05], [0.5, 0.46, 0.5, 0.5, 1.72, 0.12, 0, 0, -0.2]]);
    for (const s of [-1, 1]) neck.add(at(rbox(0.26, 0.86, 0.72, M('#1f2147', { roughness: 0.4 }), 0.12), s * 0.88, 0.72, -0.04));
    body.add(at(rbox(1.5, 0.46, 0.4, F.hoodie, 0.18), 0, 1.86, -0.62)); } });
const zara = makeChar({ name: 'zara', faces: ['happy', 'smile', 'blink', 'shock', 'sad', 'flat', 'cry', 'grin', 'sadtalk'], skin: '#f6d2b0', shirt: { fab: 'stripes', c: '#7a4fe0', c2: '#b9a2f2', n: 5 }, cuff: { fab: 'rib', c: '#6a3fd0' }, hem: { fab: 'rib', c: '#f4f4f4' }, hemH: 0.46,
  pants: { fab: 'fleece', c: '#f4f4f4' }, thigh: '#f6d2b0', shin: { fab: 'stripes', c: '#ff6fae', c2: '#ffffff', n: 4 }, shoes: '#ff5fa8', sole: '#ffffff',
  shirtArt: (g) => { g.fillStyle = '#6a3fd0'; g.beginPath(); g.ellipse(128, 0, 44, 22, 0, 0, PI); g.fill(); g.save(); g.translate(128, 132); g.rotate(-0.1); g.fillStyle = '#ffd43b'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r0 = i % 2 ? 22 : 50; g.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); } g.closePath(); g.fill(); stitch(g, '#b8860b', (g) => { for (let i = 0; i < 11; i++) { const a = -PI / 2 + i * PI / 5, r0 = i % 2 ? 17 : 41; g.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); } }); g.restore(); },
  dress: ({ neck }) => { hairBits(neck, '#e8c36a', [[1.66, 0.6, 1.6, 0, 1.34, -0.02], [1.7, 1.46, 0.46, 0, 0.75, -0.64], [0.26, 1.1, 0.86, -0.9, 0.84, -0.18], [0.26, 1.1, 0.86, 0.9, 0.84, -0.18], [0.78, 0.42, 0.36, -0.38, 1.2, 0.66, 0, 0, 0.16], [0.78, 0.42, 0.36, 0.38, 1.2, 0.66, 0, 0, -0.16]]);
    const bow = { fab: 'fleece', c: '#ff3d8b' }; neck.add(at(rbox(0.62, 0.5, 0.34, bow, 0.12), -0.4, 1.86, -0.05, 0, 0, 0.35), at(rbox(0.62, 0.5, 0.34, bow, 0.12), 0.4, 1.86, -0.05, 0, 0, -0.35), at(rbox(0.3, 0.34, 0.4, bow, 0.1), 0, 1.8, -0.05)); } });
const DASHCAP = STORY === 'red' ? '#ff7a1a' : '#e62e2e', DASHSHOE = STORY === 'red' ? '#ffd43b' : '#e62e2e';
const dash = makeChar({ name: 'dash', faces: ['cool', 'coolshock', 'coolsad', 'coolgrin', 'cooltalk', 'sad', 'cry', 'sadtalk'], skin: SKIN[2], shirt: { fab: 'plaid', c: '#2f7df0', d: '#123a8c', l: '#ffd43b', n: 3 }, cuff: { fab: 'rib', c: '#1f4fae' }, hem: null,
  pants: F.darkJeans, legArt: jeansArt('#c9a35a'), shoes: DASHSHOE, sole: '#ffffff',
  shirtArt: (g) => { g.fillStyle = SKIN[2]; g.beginPath(); g.moveTo(98, 0); g.lineTo(158, 0); g.lineTo(128, 40); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(118, 36, 20, 190); for (const y of [70, 120, 170]) button(g, 128, y, 6, '#ffd43b');
    g.fillStyle = '#6b4a2f'; g.fillRect(0, 226, 256, 22); g.fillStyle = '#d9a441'; g.fillRect(114, 222, 28, 30); g.fillStyle = '#6b4a2f'; g.fillRect(120, 228, 16, 18); },
  dress: ({ neck }) => { const cap = { fab: 'fleece', c: DASHCAP }; neck.add(at(rbox(1.64, 0.56, 1.6, cap, 0.22), 0, 1.4, -0.02), at(rbox(1.46, 0.14, 0.78, cap, 0.06), 0, 1.2, 0.98), at(rbox(0.56, 0.22, 0.08, '#f4f4f4', 0.03), 0, 1.44, 0.79), at(rbox(0.22, 0.14, 0.22, cap, 0.06), 0, 1.72, -0.02));
    hairBits(neck, '#1c1410', [[1.58, 0.5, 0.42, 0, 0.92, -0.57]]); } });
const mochi = makeChar({ name: 'mochi', faces: ['cat', 'blink', 'shock', 'happy', 'sleep', 'catsad', 'catcry', 'grin', 'cattalk', 'catsadtalk'], skin: SKIN[0], shirt: F.teal, pants: F.teal, cuff: { fab: 'stripes', c: '#ffffff', c2: '#9fe3da', n: 6, dir: 'v' }, ankle: { fab: 'stripes', c: '#ffffff', c2: '#9fe3da', n: 6, dir: 'v' }, hem: null, shoes: '#ffffff', sole: '#ff9ec4',
  shirtArt: (g) => { stitch(g, '#bff3ec', (g) => { g.moveTo(12, 0); g.lineTo(12, 256); g.moveTo(244, 0); g.lineTo(244, 256); }); g.fillStyle = '#b7bcc8'; for (let y = 0; y < 86; y += 7) g.fillRect(125, y, 6, 4); g.fillStyle = '#9aa0ae'; g.beginPath(); g.roundRect(122, 84, 12, 16, 4); g.fill();
    g.fillStyle = '#dff3ef'; g.beginPath(); g.arc(128, 158, 56, 0, 7); g.fill(); stitch(g, '#7fcfc4', (g) => { g.arc(128, 158, 48, 0, 7); }); g.fillStyle = '#ff7f95'; g.beginPath(); g.ellipse(128, 174, 24, 19, 0, 0, 7); g.fill(); for (const [x, y] of [[98, 148], [128, 134], [158, 148]]) { g.beginPath(); g.ellipse(x, y, 10, 12, 0, 0, 7); g.fill(); } },
  dress: ({ neck, body }) => { neck.add(at(rbox(1.72, 0.62, 1.68, F.teal, 0.26), 0, 1.36, -0.03), at(rbox(1.72, 1.3, 0.4, F.teal, 0.18), 0, 0.78, -0.74), at(rbox(0.2, 1.2, 1.2, F.teal, 0.09), -0.86, 0.76, -0.2), at(rbox(0.2, 1.2, 1.2, F.teal, 0.09), 0.86, 0.76, -0.2));
    for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.62, 4), matFor(F.teal, 1, 1, 1)); ear.castShadow = true; at(ear, s * 0.52, 1.94, -0.05, 0, PI / 4, 0); neck.add(ear); const inn = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 4), M('#ff9ec4')); at(inn, s * 0.52, 1.9, 0.07, 0, PI / 4, 0); neck.add(inn); }
    const tail = grp(body, 0, 0.42, -0.5); tail.add(at(rbox(0.3, 0.3, 0.9, F.teal, 0.13), 0, 0, -0.42), at(rbox(0.34, 0.34, 0.4, { fab: 'fleece', c: '#ffffff' }, 0.14), 0, 0.06, -0.94)); body.userData.tail = tail; } });
