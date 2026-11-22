// Cast preview: four original blocky characters. window.renderAt(t) draws the frame at time t (seconds).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const q = new URLSearchParams(location.search);
const W = +q.get('w') || 540, H = +q.get('h') || 960, SHADOW = +q.get('shadow') || 2048;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const backOut = k => { k = clamp(k); const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const sin = Math.sin, PI = Math.PI;

// ---------- renderer ----------
const stage = document.getElementById('stage');
stage.style.width = W + 'px'; stage.style.height = H + 'px';
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
{ // sky gradient
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#1463d6'); gr.addColorStop(0.55, '#5fb2f5'); gr.addColorStop(1, '#d6efff');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t;
}
scene.fog = new THREE.Fog('#bfe3fb', 70, 220);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 500);
scene.add(new THREE.HemisphereLight('#9cc8ff', '#4f7a52', 1.9));
const sun = new THREE.DirectionalLight('#fff0d8', 3.5);
sun.position.set(-14, 26, 18); sun.target.position.set(0, 2, 0);
sun.castShadow = true; sun.shadow.mapSize.set(SHADOW, SHADOW);
sun.shadow.radius = 5; sun.shadow.blurSamples = 16; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
{ const c = sun.shadow.camera; c.left = -16; c.right = 16; c.top = 16; c.bottom = -16; c.near = 1; c.far = 90; c.updateProjectionMatrix(); }
scene.add(sun, sun.target);

// ---------- materials / helpers ----------
const M = (hex, o = {}) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.62, metalness: 0, ...o });
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Procedural fabrics: one 256px tile = one stud. Returns colour + bump canvases.
const fabCanvases = new Map(), fabMats = new Map();
function fabricCanvas(spec) {
  const key = JSON.stringify(spec); if (fabCanvases.has(key)) return fabCanvases.get(key);
  const S = 256, mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const col = mk(), bmp = mk(), g = col.getContext('2d'), b = bmp.getContext('2d'), r = rng(11);
  g.fillStyle = spec.c; g.fillRect(0, 0, S, S); b.fillStyle = '#808080'; b.fillRect(0, 0, S, S);
  const both = (fn) => { fn(g, 1); fn(b, 2.2); };
  const speckle = (n, a) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, l = r() > 0.5 ? 255 : 0, w = 1 + r() * 2; both((c, k) => { c.fillStyle = `rgba(${l},${l},${l},${Math.min(1, a * k)})`; c.fillRect(x, y, w, w); }); } };
  const diag = (step, a) => both((c, k) => { c.strokeStyle = `rgba(255,255,255,${a * k})`; c.lineWidth = 1.5; for (let i = -S; i < S; i += step) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + S, S); c.stroke(); } });
  const vlines = (step, w, a, light) => both((c, k) => { c.fillStyle = `rgba(${light ? '255,255,255' : '0,0,0'},${Math.min(1, a * k)})`; for (let x = 0; x < S; x += step) c.fillRect(x, 0, w, S); });
  switch (spec.fab) {
    case 'fleece': speckle(7000, 0.05); break;
    case 'denim': diag(8, 0.10); vlines(4, 1, 0.05, false); speckle(3000, 0.07); break;
    case 'plaid': { const n = spec.n || 2, cell = S / n;
      for (let k = 0; k < n; k++) { g.fillStyle = spec.d; g.globalAlpha = 0.5; g.fillRect(k * cell + cell * 0.08, 0, cell * 0.34, S); g.fillRect(0, k * cell + cell * 0.08, S, cell * 0.34); g.globalAlpha = 1;
        g.fillStyle = spec.l; g.fillRect(k * cell + cell * 0.68, 0, 3, S); g.fillRect(0, k * cell + cell * 0.68, S, 3);
        g.fillStyle = spec.d; g.fillRect(k * cell + cell * 0.82, 0, 5, S); g.fillRect(0, k * cell + cell * 0.82, S, 5); }
      diag(4, 0.05); speckle(2500, 0.04); break; }
    case 'stripes': { const n = spec.n || 3, hh = S / n; g.fillStyle = spec.c2; for (let k = 0; k < n; k++) g.fillRect(0, k * hh, S, hh * (spec.ratio || 0.5)); vlines(6, 2, 0.07, false); speckle(1500, 0.04); break; }
    case 'knit': both((c, k) => { c.strokeStyle = `rgba(0,0,0,${0.22 * k > 1 ? 1 : 0.22 * k})`; c.lineWidth = 3; c.lineCap = 'round'; for (let y = 0; y < S; y += 16) for (let x = 0; x < S; x += 16) { c.beginPath(); c.moveTo(x + 2, y + 2); c.lineTo(x + 8, y + 13); c.lineTo(x + 14, y + 2); c.stroke(); } }); speckle(1500, 0.04); break;
    case 'rib': vlines(16, 6, 0.2, false); vlines(16, 2, 0.12, true); speckle(1200, 0.04); break;
    case 'hair': for (let i = 0; i < 110; i++) { const x = r() * S, w = 1.5 + r() * 4, l = r() > 0.5 ? 255 : 0, a = 0.05 + r() * 0.1; both((c, k) => { c.fillStyle = `rgba(${l},${l},${l},${Math.min(1, a * k)})`; c.fillRect(x, 0, w, S); }); } break;
  }
  const out = { col, bmp }; fabCanvases.set(key, out); return out;
}
function fabricMat(spec, u, v) {
  u = Math.max(0.05, Math.round(u * 20) / 20); v = Math.max(0.05, Math.round(v * 20) / 20);
  const key = JSON.stringify(spec) + '|' + u + '|' + v; if (fabMats.has(key)) return fabMats.get(key);
  const { col, bmp } = fabricCanvas(spec);
  const mkT = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(u, v); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const m = new THREE.MeshStandardMaterial({ map: mkT(col, true), bumpMap: mkT(bmp, false), bumpScale: spec.bump ?? 1.4, roughness: spec.rough ?? 0.9 });
  fabMats.set(key, m); return m;
}
function matFor(x, w, h, d, o) {
  if (typeof x === 'string') return M(x, o);
  if (x && x.fab) return [fabricMat(x, d, h), fabricMat(x, d, h), fabricMat(x, w, d), fabricMat(x, w, d), fabricMat(x, w, h), fabricMat(x, w, h)];
  return x;
}
function rbox(w, h, d, hex, r = 0.1, o) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), matFor(hex, w, h, d, o));
  m.castShadow = true; m.receiveShadow = true; return m;
}
function at(m, x, y, z, rx = 0, ry = 0, rz = 0) { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; }
function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function decal(tex, w, h) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.receiveShadow = true; return m;
}

// ---------- studs ----------
function studTex(hex, rx, ry) {
  const t = canvasTex(128, 128, (g, S) => {
    const b = new THREE.Color(hex), sh = k => '#' + b.clone().multiplyScalar(k).getHexString();
    g.fillStyle = sh(1); g.fillRect(0, 0, S, S);
    g.strokeStyle = sh(0.9); g.lineWidth = 2; g.strokeRect(0, 0, S, S);
    // round stud with soft bevel
    g.fillStyle = sh(0.78); g.beginPath(); g.arc(S / 2 + 3, S / 2 + 4, 34, 0, 7); g.fill();
    g.fillStyle = sh(1.16); g.beginPath(); g.arc(S / 2 - 2, S / 2 - 2, 34, 0, 7); g.fill();
    g.fillStyle = sh(1.04); g.beginPath(); g.arc(S / 2, S / 2, 31, 0, 7); g.fill();
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
function studBlock(w, h, d, hex, x, z, ry = 0) {
  const top = new THREE.MeshStandardMaterial({ map: studTex(hex, w, d), roughness: 0.7 });
  const side = M('#' + new THREE.Color(hex).multiplyScalar(0.9).getHexString());
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, side, side, side]);
  m.position.set(x, h / 2, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; scene.add(m); (window.__blocks ||= []).push(m); return m;
}

// ---------- world ----------
{
  const g = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: studTex('#22b86c', 400, 400), roughness: 0.75 }));
  g.rotation.x = -PI / 2; g.receiveShadow = true; scene.add(g);
  studBlock(24, 0.5, 9, '#f2f4f8', 0, 0.6);
  var riser = studBlock(11.5, 4.2, 3.2, '#ffc93c', 0, -0.6); riser.visible = false;                       // white stage the cast stands on
  studBlock(10, 5, 4, '#ff5a5f', -11, -15, 0.2); studBlock(6, 8, 4, '#ffc93c', -4, -19); studBlock(8, 3.5, 4, '#4d9de0', 5, -16, -0.15);
  studBlock(7, 6.5, 4, '#9b5de5', 13, -18, -0.1); studBlock(30, 1.2, 6, '#1fa862', 0, -11);
  const tree = (x, z, s) => { const tr = at(rbox(0.7 * s, 3 * s, 0.7 * s, '#8a5a34', 0.1), x, 1.5 * s, z); const top = new THREE.Mesh(new THREE.IcosahedronGeometry(2 * s, 2), M('#3fd07f', { flatShading: true }));
    top.position.set(x, 4.2 * s, z); top.castShadow = true; scene.add(tr, top); };
  tree(-15, -7, 1.1); tree(16, -8, 1.3); tree(-20, -22, 1.6); tree(21, -24, 1.5);
  const cloud = (x, y, z, s) => { const c = M('#ffffff', { roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25 });
    for (const [dx, dy, w, h] of [[0, 0, 9, 2.4], [-2.5, 1.6, 5, 2.2], [2, 1.4, 4, 2]]) { const m = at(rbox(w * s, h * s, 3 * s, c, 0.9), x + dx * s, y + dy * s, z); m.castShadow = false; scene.add(m); } };
  cloud(-18, 26, -60, 1.3); cloud(14, 33, -70, 1.6); cloud(34, 22, -55, 1.1); cloud(-40, 34, -80, 1.8);
}

// ---------- faces ----------
function faceTex(kind) {
  return canvasTex(256, 256, (g) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    const eye = (x, y, rx = 15, ry = 24) => { g.fillStyle = '#1b1b22'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 4, y - 9, rx * 0.36, ry * 0.3, 0, 0, 7); g.fill(); };
    const blush = () => { g.fillStyle = 'rgba(255,110,120,0.35)'; for (const x of [56, 200]) { g.beginPath(); g.ellipse(x, 158, 20, 11, 0, 0, 7); g.fill(); } };
    g.strokeStyle = '#1b1b22'; g.lineWidth = 9;
    if (kind === 'smile') { eye(84, 112); eye(172, 112); g.beginPath(); g.arc(128, 150, 44, 0.2 * PI, 0.8 * PI); g.stroke(); }
    if (kind === 'blink') { for (const x of [84, 172]) { g.beginPath(); g.arc(x, 108, 16, 0.1 * PI, 0.9 * PI); g.stroke(); } g.beginPath(); g.arc(128, 150, 44, 0.2 * PI, 0.8 * PI); g.stroke(); }
    if (kind === 'happy') { eye(84, 110); eye(172, 110); blush(); g.fillStyle = '#7a1f2b'; g.beginPath(); g.moveTo(88, 158); g.quadraticCurveTo(128, 232, 168, 158); g.closePath(); g.fill();
      g.fillStyle = '#ff7b8a'; g.beginPath(); g.ellipse(128, 196, 20, 10, 0, 0, 7); g.fill(); g.strokeStyle = '#1b1b22'; g.lineWidth = 6;
      for (const x of [84, 172]) { g.beginPath(); g.moveTo(x - 16, 78); g.lineTo(x - 24, 68); g.moveTo(x + 14, 76); g.lineTo(x + 22, 64); g.stroke(); } }
    if (kind === 'cool') { g.fillStyle = '#15151c'; g.beginPath(); g.roundRect(36, 86, 84, 46, 14); g.roundRect(136, 86, 84, 46, 14); g.fill(); g.fillRect(110, 96, 36, 10);
      g.fillStyle = 'rgba(120,200,255,0.55)'; g.beginPath(); g.roundRect(46, 92, 30, 12, 6); g.roundRect(146, 92, 30, 12, 6); g.fill();
      g.beginPath(); g.moveTo(96, 176); g.quadraticCurveTo(140, 200, 172, 162); g.stroke(); }
    if (kind === 'cat') { eye(82, 112, 17, 22); eye(174, 112, 17, 22); blush(); g.lineWidth = 8;
      g.beginPath(); g.arc(110, 162, 18, 0.05 * PI, 0.95 * PI); g.stroke(); g.beginPath(); g.arc(146, 162, 18, 0.05 * PI, 0.95 * PI); g.stroke();
      g.fillStyle = '#ff8fa3'; g.beginPath(); g.moveTo(118, 150); g.lineTo(138, 150); g.lineTo(128, 162); g.closePath(); g.fill(); }
  });
}
function shirtTex(draw) { return canvasTex(512, 512, (g) => { g.scale(2, 2); g.lineCap = 'round'; g.lineJoin = 'round'; draw(g); }); }
// dashed stitching along a path built by fn(g)
function stitch(g, color, fn, lw = 2.2) { g.save(); g.strokeStyle = color; g.lineWidth = lw; g.setLineDash([7, 5]); g.beginPath(); fn(g); g.stroke(); g.restore(); }
function button(g, x, y, r = 7, c = '#f4f1e8') { g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.arc(x + 1, y + 2, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.45)'; for (const dx of [-2.2, 2.2]) { g.beginPath(); g.arc(x + dx, y, 1.3, 0, 7); g.fill(); } }
function jeansArt(thread) { return (g, side) => { // side: +1 = character's left leg (screen right)
  const X = (x) => side > 0 ? x : 256 - x;
  stitch(g, thread, (g) => { g.moveTo(X(20), 6); g.quadraticCurveTo(X(40), 92, X(236), 104); });           // front pocket
  stitch(g, thread, (g) => { g.moveTo(X(28), 6); g.quadraticCurveTo(X(50), 82, X(236), 92); });
  stitch(g, thread, (g) => { g.moveTo(X(232), 4); g.lineTo(X(232), 252); });                                // outer seam
  g.fillStyle = '#c9c2b2'; g.beginPath(); g.arc(X(226), 98, 6, 0, 7); g.fill();                              // rivet
  const f = g.createRadialGradient(128, 190, 6, 128, 190, 90); f.addColorStop(0, 'rgba(255,255,255,0.16)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 100, 256, 156); }; }

// ---------- character rig ----------
// Units: torso 2 x 2 x 1, limbs 1 x 2 x 1 split at elbow/knee, head 1.5 wide. Feet at y=0, faces +z.
// ---------- collision checking (oriented boxes, separating-axis test) ----------
const MARGIN = 0.05;                                          // allowance for rounded edges / resting contact
const _v = new THREE.Vector3(), _m3 = new THREE.Matrix3();
function localBox(mesh) { const g = mesh.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox;
  return { c: bb.getCenter(new THREE.Vector3()), h: bb.getSize(new THREE.Vector3()).multiplyScalar(0.5) }; }
function worldOBB(node, lb) { // -> {c, ax[3], h[3]}
  const e = node.matrixWorld.elements, c = lb.c.clone().applyMatrix4(node.matrixWorld);
  const ax = [new THREE.Vector3(e[0], e[1], e[2]), new THREE.Vector3(e[4], e[5], e[6]), new THREE.Vector3(e[8], e[9], e[10])];
  const h = [lb.h.x * ax[0].length(), lb.h.y * ax[1].length(), lb.h.z * ax[2].length()]; ax.forEach(a => a.normalize());
  return { c, ax, h, r: Math.hypot(h[0], h[1], h[2]) };
}
function obbPenetration(A, B, margin) { // returns overlap depth (>0 means interpenetrating), using shrunk boxes
  const d = _v.subVectors(B.c, A.c); if (d.length() > A.r + B.r) return 0;
  let min = Infinity;
  const test = (L) => { const l2 = L.lengthSq(); if (l2 < 1e-8) return true; const inv = 1 / Math.sqrt(l2);
    let ra = 0, rb = 0; for (let i = 0; i < 3; i++) { ra += Math.max(0, A.h[i] - margin) * Math.abs(A.ax[i].dot(L)); rb += Math.max(0, B.h[i] - margin) * Math.abs(B.ax[i].dot(L)); }
    const ov = (ra + rb - Math.abs(d.dot(L))) * inv; if (ov <= 0) return false; if (ov < min) min = ov; return true; };
  for (let i = 0; i < 3; i++) { if (!test(A.ax[i])) return 0; if (!test(B.ax[i])) return 0; }
  const c = new THREE.Vector3(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.crossVectors(A.ax[i], B.ax[j]); if (!test(c)) return 0; }
  return min;
}
const statics = [];                                           // world blocks characters must not sink into
function registerColliders(c) {
  const L = (name, node, parent, distal) => ({ name, node, parent, distal, parts: [] });
  const links = [L('body', c.body, null), L('head', c.neck, 'body')];
  for (const [n, l] of [['armR', c.aR], ['armL', c.aL]]) links.push(L(n + '.upper', l.sh, 'body', { c: new THREE.Vector3(0, -0.78, 0), h: new THREE.Vector3(0.48, 0.26, 0.48) }),
    L(n + '.lower', l.el, n + '.upper', { c: new THREE.Vector3(0, -0.76, 0), h: new THREE.Vector3(0.49, 0.26, 0.49) }));
  for (const [n, l] of [['legR', c.lR], ['legL', c.lL]]) links.push(L(n + '.upper', l.sh, 'body', { c: new THREE.Vector3(0, -0.78, 0), h: new THREE.Vector3(0.48, 0.26, 0.48) }),
    L(n + '.lower', l.el, n + '.upper', { c: new THREE.Vector3(0, -0.62, 0), h: new THREE.Vector3(0.47, 0.12, 0.47) }), L(n + '.foot', l.ft, n + '.lower'));
  const byNode = new Map(links.map(l => [l.node, l]));
  c.root.traverse((m) => { if (!m.isMesh || m.geometry.type === 'PlaneGeometry') return; let p = m.parent; while (p && !byNode.has(p)) p = p.parent; if (p) byNode.get(p).parts.push({ mesh: m, lb: localBox(m) }); });
  c.links = links; c.soles = []; c.root.traverse((m) => { if (m.userData.sole) c.soles.push(m); });
}
function charBoxes(c) { for (const l of c.links) { for (const p of l.parts) p.w = worldOBB(p.mesh, p.lb); if (l.distal) l.dw = worldOBB(l.node, l.distal); } }
function collisions() { // list every interpenetration in the current pose
  scene.updateMatrixWorld(true); const out = [], add = (a, b, d) => { if (d > 0.005) { const k = a + ' x ' + b; const e = out.find(o => o.pair === k); if (e) e.depth = Math.max(e.depth, d); else out.push({ pair: k, depth: d }); } };
  cast.forEach(charBoxes);
  const sw = statics.filter(s => s.visible).map(s => worldOBB(s, localBox(s)));
  cast.forEach((c, ci) => {
    const n = c.o.name;
    for (let i = 0; i < c.links.length; i++) for (let j = i + 1; j < c.links.length; j++) { const A = c.links[i], B = c.links[j];
      const child = A.parent === B.name ? A : B.parent === A.name ? B : null, par = child === A ? B : A;
      if (child) { if (child.dw) for (const p of par.parts) add(`${n}.${child.name}`, `${n}.${par.name}`, obbPenetration(child.dw, p.w, MARGIN)); continue; }
      for (const p of A.parts) for (const q of B.parts) add(`${n}.${A.name}`, `${n}.${B.name}`, obbPenetration(p.w, q.w, MARGIN)); }
    for (let cj = ci + 1; cj < cast.length; cj++) { const o = cast[cj];
      for (const A of c.links) for (const B of o.links) for (const p of A.parts) for (const q of B.parts) add(`${n}.${A.name}`, `${o.o.name}.${B.name}`, obbPenetration(p.w, q.w, MARGIN)); }
    for (const A of c.links) for (const p of A.parts) for (const s of sw) add(`${n}.${A.name}`, 'world', obbPenetration(p.w, s, MARGIN));
  });
  return out;
}
// keep feet flat and exactly on the floor (plus any deliberate air time)
function ground(c) {
  for (const l of [c.lR, c.lL]) l.ft.rotation.set(-(l.sh.rotation.x + l.el.rotation.x), 0, -(l.sh.rotation.z + l.el.rotation.z));
  c.root.position.y = 0; c.root.updateMatrixWorld(true); let min = Infinity;
  for (const s of c.soles) { const y = _v.set(0, -0.05, 0).applyMatrix4(s.matrixWorld).y; if (y < min) min = y; }
  c.root.position.y = c.o.baseY - min + c.air;
}

function makeChar(o) {
  const root = new THREE.Group(); scene.add(root);
  const body = grp(root, 0, 2.0, 0);                       // pivot at hips
  const torso = at(rbox(2, 2, 1, o.shirt, 0.12), 0, 1, 0); body.add(torso);
  if (o.shirtArt) body.add(at(decal(shirtTex(o.shirtArt), 1.9, 1.9), 0, 1, 0.505));
  const neck = grp(body, 0, 2.0, 0);
  const head = at(rbox(1.5, 1.42, 1.42, o.skin, 0.32), 0, 0.72, 0); neck.add(head);
  const faces = {}; for (const k of o.faces) { faces[k] = at(decal(faceTex(k), 1.3, 1.3), 0, 0.72, 0.715); faces[k].visible = false; neck.add(faces[k]); }
  const limb = (parent, x, y, colTop, colBot, endCol, leg) => {
    const sh = grp(parent, x, y, 0);
    sh.add(at(rbox(0.96, 1.04, 0.96, colTop, 0.12), 0, -0.5, 0));
    const el = grp(sh, 0, -1, 0);
    if (leg) el.add(at(rbox(0.94, 0.78, 0.94, colBot, 0.12), 0, -0.37, 0)); else el.add(at(rbox(0.94, 1.0, 0.94, colBot, 0.12), 0, -0.48, 0));
    let ft = null;
    if (!leg) { el.add(at(rbox(0.98, 0.34, 0.98, endCol, 0.12), 0, -0.85, 0)); if (o.cuff) el.add(at(rbox(1.03, 0.24, 1.03, o.cuff, 0.07), 0, -0.6, 0)); }
    else {
      ft = grp(el, 0, -0.7, 0);                              // ankle pivot; sole bottom is exactly 1.0 below the knee
      const sole = at(rbox(1.03, 0.1, 1.17, o.sole || '#ffffff', 0.04), 0, -0.25, 0.08); sole.userData.sole = true;
      ft.add(at(rbox(1.0, 0.36, 1.14, endCol, 0.12), 0, -0.1, 0.08), sole);
      if (o.shoeStripe) ft.add(at(rbox(1.02, 0.1, 0.5, o.shoeStripe, 0.03), 0, -0.08, 0.1));
      if (o.ankle) el.add(at(rbox(1.0, 0.2, 1.0, o.ankle, 0.07), 0, -0.56, 0));
      if (o.legArt) sh.add(at(decal(canvasTex(512, 512, (g) => { g.scale(2, 2); g.lineCap = 'round'; o.legArt(g, Math.sign(x)); }), 0.92, 1.0), 0, -0.5, 0.485));
    }
    return { sh, el, ft };
  };
  const aR = limb(body, 1.5, 1.92, o.sleeve || o.shirt, o.forearm || o.sleeve || o.shirt, o.skin);
  const aL = limb(body, -1.5, 1.92, o.sleeve || o.shirt, o.forearm || o.sleeve || o.shirt, o.skin);
  const lR = limb(root, 0.5, 2.0, o.pants, o.shin || o.pants, o.shoes, true);
  const lL = limb(root, -0.5, 2.0, o.pants, o.shin || o.pants, o.shoes, true);
  if (o.hem) body.add(at(rbox(2.05, 0.3, 1.05, o.hem, 0.08), 0, 0.13, 0));
  if (o.dress) o.dress({ root, body, neck, torso, aR, aL });
  const c = { root, body, neck, faces, aR, aL, lR, lL, o, air: 0 }; registerColliders(c); return c;
}
function setFace(c, k) { for (const n in c.faces) c.faces[n].visible = n === k; }
function resetPose(c) {
  c.root.position.y = 0; c.root.rotation.set(0, c.o.ry || 0, 0); c.root.scale.set(1, 1, 1);
  c.body.rotation.set(0, 0, 0); c.body.position.y = 2; c.neck.rotation.set(0, 0, 0);
  for (const l of [c.aR, c.aL, c.lR, c.lL]) { l.sh.rotation.set(0, 0, 0); l.el.rotation.set(0, 0, 0); if (l.ft) l.ft.rotation.set(0, 0, 0); }
  c.air = 0;
  c.aR.sh.rotation.z = 0.09; c.aL.sh.rotation.z = -0.09;
}

// ---------- the cast ----------
const hairBits = (neck, col, bits) => { const m = { fab: 'hair', c: col, bump: 2.2, rough: 0.75 }; for (const [w, h, d, x, y, z, rx = 0, ry = 0, rz = 0] of bits) neck.add(at(rbox(w, h, d, m, 0.14), x, y, z, rx, ry, rz)); };
const SKIN = ['#f2c79b', '#ffd9b8', '#8d5a3c', '#f6d2b0'];

const F = { hood: { fab: 'fleece', c: '#ff8a1f' }, hoodRib: { fab: 'rib', c: '#f07a12' }, jeans: { fab: 'denim', c: '#3f66b8' }, darkJeans: { fab: 'denim', c: '#2a2f4a' },
  zara: { fab: 'stripes', c: '#8f5bff', c2: '#cbb6ff', n: 3 }, zaraRib: { fab: 'rib', c: '#7443e0' }, skirt: { fab: 'rib', c: '#f7f7fb' }, sock: { fab: 'stripes', c: '#ffffff', c2: '#ff8fc0', n: 5 },
  plaid: { fab: 'plaid', c: '#2a74f0', d: '#0b2a6b', l: '#ffd84d', n: 2 }, plaidCuff: { fab: 'rib', c: '#12387f' }, pack: { fab: 'knit', c: '#ffcf33' },
  mochi: { fab: 'fleece', c: '#22c7b8', bump: 1.8 }, mochiRib: { fab: 'rib', c: '#eafffb' } };

const milo = makeChar({ name: 'milo', x: -7.5, skin: SKIN[0], shirt: F.hood, cuff: F.hoodRib, hem: F.hoodRib, pants: F.jeans, legArt: jeansArt('#f2c36b'), shoes: '#f4f4f4', sole: '#e9e9ee', shoeStripe: '#ff8a1f', faces: ['smile', 'blink', 'happy'],
  shirtArt: (g) => {
    g.fillStyle = 'rgba(60,20,0,0.35)'; g.beginPath(); g.ellipse(128, -6, 62, 40, 0, 0, 7); g.fill();                                   // neck opening
    stitch(g, '#ffc98a', (g) => g.ellipse(128, -6, 70, 48, 0, 0.1, PI - 0.1));
    g.fillStyle = 'rgba(120,50,0,0.22)'; g.beginPath(); g.moveTo(70, 150); g.lineTo(186, 150); g.lineTo(214, 226); g.lineTo(42, 226); g.closePath(); g.fill();   // kangaroo pocket
    stitch(g, '#ffc98a', (g) => { g.moveTo(74, 156); g.lineTo(182, 156); g.lineTo(206, 220); g.lineTo(50, 220); g.closePath(); });
    g.fillStyle = 'rgba(60,20,0,0.3)'; g.beginPath(); g.moveTo(46, 216); g.quadraticCurveTo(66, 180, 76, 158); g.lineTo(70, 150); g.lineTo(42, 226); g.fill();
    g.beginPath(); g.moveTo(210, 216); g.quadraticCurveTo(190, 180, 180, 158); g.lineTo(186, 150); g.lineTo(214, 226); g.fill();
    for (const [x0, x1] of [[104, 98], [152, 158]]) { g.fillStyle = '#8c8c96'; g.beginPath(); g.arc(x0, 30, 6, 0, 7); g.fill(); g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(x0, 30, 3, 0, 7); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x0 + 1, 34); g.lineTo(x1 + 2, 96); g.stroke();
      g.strokeStyle = '#fffaf0'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, 32); g.lineTo(x1, 94); g.stroke(); g.fillStyle = '#b9bcc6'; g.fillRect(x1 - 4, 92, 8, 14); }
    g.font = '900 50px sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(90,35,0,0.45)'; g.fillText('GG', 130, 137); g.fillStyle = '#fff6e6'; g.fillText('GG', 128, 134);
    stitch(g, '#ffc98a', (g) => { g.moveTo(6, 8); g.lineTo(6, 248); g.moveTo(250, 8); g.lineTo(250, 248); }, 1.8); },
  dress: ({ body, neck }) => {
    body.add(at(rbox(1.7, 0.7, 0.7, F.hood, 0.3), 0, 1.95, -0.5));                                                  // hood
    hairBits(neck, '#6b3f22', [[1.62, 0.55, 1.56, 0, 1.36, -0.02], [1.6, 1.0, 0.5, 0, 0.9, -0.56], [0.5, 0.45, 0.4, -0.5, 1.2, 0.62, 0, 0, 0.25], [0.6, 0.5, 0.4, 0.05, 1.24, 0.64, 0, 0, -0.1], [0.5, 0.42, 0.4, 0.55, 1.18, 0.6, 0, 0, -0.35],
      [0.4, 0.5, 0.4, -0.4, 1.72, 0.1, 0, 0, 0.4], [0.42, 0.56, 0.4, 0.1, 1.78, -0.1, 0, 0, -0.15], [0.4, 0.46, 0.4, 0.5, 1.68, 0.15, 0, 0, -0.5]]);
    const hp = M('#2b2d42', { roughness: 0.35 }); const band = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.09, 10, 28, PI), hp); band.position.set(0, 0.86, 0); band.castShadow = true; neck.add(band);
    for (const s of [-1, 1]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20), hp); at(cup, s * 0.86, 0.74, 0, 0, 0, PI / 2); cup.castShadow = true; neck.add(cup);
      const led = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.28, 16), M('#35e0ff', { emissive: '#35e0ff', emissiveIntensity: 0.9 })); at(led, s * 0.87, 0.74, 0, 0, 0, PI / 2); neck.add(led); }
  } });

const zara = makeChar({ name: 'zara', x: -2.5, skin: SKIN[1], shirt: F.zara, cuff: F.zaraRib, hem: F.zaraRib, pants: SKIN[1], shin: F.sock, shoes: '#ff5fa2', sole: '#ffffff', shoeStripe: '#ffffff', faces: ['happy', 'smile', 'blink'],
  shirtArt: (g) => {
    g.fillStyle = '#7443e0'; g.beginPath(); g.ellipse(128, -4, 66, 34, 0, 0, 7); g.fill(); g.fillStyle = SKIN[1]; g.beginPath(); g.ellipse(128, -8, 52, 24, 0, 0, 7); g.fill();   // rib collar
    const star = (r1, r2) => { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = -PI / 2 + i * PI / 5; g.lineTo(128 + r * Math.cos(a), 138 + r * Math.sin(a)); } g.closePath(); };
    g.fillStyle = 'rgba(40,10,90,0.35)'; g.save(); g.translate(3, 4); star(64, 28); g.fill(); g.restore();
    g.fillStyle = '#ffd84d'; star(62, 27); g.fill(); g.fillStyle = '#ffe98a'; star(40, 17); g.fill();
    g.save(); g.strokeStyle = '#b8860b'; g.lineWidth = 2.4; g.setLineDash([6, 5]); star(54, 23); g.stroke(); g.restore(); },
  dress: ({ body, neck }) => {
    hairBits(neck, '#ffd166', [[1.66, 0.6, 1.6, 0, 1.34, -0.02], [1.7, 2.9, 0.5, 0, 0.0, -0.62], [0.36, 2.0, 0.9, -0.84, 0.3, -0.1], [0.36, 2.0, 0.9, 0.84, 0.3, -0.1],
      [0.8, 0.42, 0.36, -0.36, 1.2, 0.64, 0, 0, 0.2], [0.8, 0.42, 0.36, 0.36, 1.2, 0.64, 0, 0, -0.2]]);
    const bow = { fab: 'fleece', c: '#ff4d8d' }; neck.add(at(rbox(0.5, 0.42, 0.24, bow, 0.1), -0.3, 1.82, 0.2, 0, 0, 0.5), at(rbox(0.5, 0.42, 0.24, bow, 0.1), 0.3, 1.82, 0.2, 0, 0, -0.5), at(rbox(0.26, 0.3, 0.3, '#e0356f', 0.1), 0, 1.76, 0.2));
    body.add(at(rbox(2.06, 0.4, 1.3, F.skirt, 0.1), 0, 0.06, 0));                                                 // pleated skirt
  } });

const dash = makeChar({ name: 'dash', x: 2.5, skin: SKIN[2], shirt: F.plaid, cuff: F.plaidCuff, pants: F.darkJeans, legArt: jeansArt('#d7a85a'), shoes: '#ff3b3b', sole: '#ffffff', shoeStripe: '#ffffff', faces: ['cool'],
  shirtArt: (g) => {
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(112, 0, 32, 232);                                             // placket
    stitch(g, '#cfe0ff', (g) => { g.moveTo(114, 0); g.lineTo(114, 232); g.moveTo(142, 0); g.lineTo(142, 232); }, 1.8);
    for (const y of [40, 86, 132, 178]) button(g, 128, y);
    g.fillStyle = '#0f3b8f'; g.strokeStyle = '#061c4d'; g.lineWidth = 3;                                              // collar
    for (const sx of [1, -1]) { g.beginPath(); g.moveTo(128, 30); g.lineTo(128 - sx * 70, 0); g.lineTo(128 - sx * 78, 26); g.lineTo(128 - sx * 30, 52); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = SKIN[2]; g.beginPath(); g.moveTo(98, 0); g.lineTo(158, 0); g.lineTo(128, 28); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,10,60,0.28)'; g.beginPath(); g.roundRect(160, 78, 52, 58, 6); g.fill();                    // chest pocket
    stitch(g, '#cfe0ff', (g) => g.roundRect(163, 81, 46, 52, 5), 1.8); g.fillStyle = 'rgba(0,10,60,0.35)'; g.beginPath(); g.moveTo(160, 78); g.lineTo(212, 78); g.lineTo(186, 98); g.closePath(); g.fill(); button(g, 186, 92, 4.5);
    for (const x of [20, 208]) { g.fillStyle = '#ffcf33'; g.fillRect(x, 0, 28, 232); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 24, 0, 6, 232);                // backpack straps
      stitch(g, '#b98600', (g) => { g.moveTo(x + 5, 0); g.lineTo(x + 5, 232); g.moveTo(x + 22, 0); g.lineTo(x + 22, 232); }, 1.8);
      g.fillStyle = '#3a3d4d'; g.beginPath(); g.roundRect(x - 2, 120, 32, 16, 4); g.fill(); g.fillStyle = '#8d93a8'; g.fillRect(x + 4, 124, 20, 8); }
    g.fillStyle = '#4a2d1a'; g.fillRect(0, 230, 256, 26); stitch(g, '#c9a15a', (g) => { g.moveTo(0, 235); g.lineTo(256, 235); g.moveTo(0, 251); g.lineTo(256, 251); }, 1.6);       // belt
    g.fillStyle = '#d9d9e0'; g.beginPath(); g.roundRect(110, 228, 36, 28, 4); g.fill(); g.fillStyle = '#4a2d1a'; g.fillRect(117, 234, 22, 16); g.fillStyle = '#d9d9e0'; g.fillRect(126, 238, 4, 8); },
  dress: ({ body, neck }) => {
    const cap = { fab: 'fleece', c: '#ff3b3b' }; neck.add(at(rbox(1.62, 0.6, 1.56, cap, 0.26), 0, 1.4, 0), at(rbox(1.3, 0.14, 0.9, cap, 0.06), 0, 1.2, -1.0, 0.12));   // backwards cap
    neck.add(at(rbox(0.5, 0.2, 0.1, '#fff', 0.04), 0, 1.4, 0.79), at(rbox(0.12, 0.12, 0.12, '#c62828', 0.05), 0, 1.72, 0));
    hairBits(neck, '#1c1410', [[1.58, 0.5, 0.4, 0, 0.98, -0.56], [0.2, 0.5, 0.9, -0.74, 1.0, -0.1], [0.2, 0.5, 0.9, 0.74, 1.0, -0.1]]);
    body.add(at(rbox(1.6, 1.7, 0.7, F.pack, 0.2), 0, 1.0, -0.82), at(rbox(1.0, 0.6, 0.2, { fab: 'knit', c: '#e0a800' }, 0.08), 0, 0.7, -1.2));                          // backpack
  } });

const mochi = makeChar({ name: 'mochi', x: 7.5, skin: SKIN[3], shirt: F.mochi, cuff: F.mochiRib, ankle: F.mochiRib, pants: F.mochi, shoes: '#ffffff', sole: '#ffb3c7', faces: ['cat', 'blink'],
  shirtArt: (g) => {
    g.strokeStyle = '#0f8f84'; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 74); g.stroke();                                   // zipper
    g.strokeStyle = '#d7dbe6'; g.lineWidth = 3; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 74); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#d7dbe6'; g.beginPath(); g.roundRect(121, 70, 14, 24, 5); g.fill(); g.fillStyle = '#0f8f84'; g.beginPath(); g.arc(128, 86, 3, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,70,64,0.3)'; g.beginPath(); g.ellipse(131, 164, 72, 78, 0, 0, 7); g.fill();
    g.fillStyle = '#eafffb'; g.beginPath(); g.ellipse(128, 160, 70, 76, 0, 0, 7); g.fill(); stitch(g, '#7fd9cf', (g) => g.ellipse(128, 160, 61, 67, 0, 0, 7), 2.4);
    g.fillStyle = '#ff8fa3'; g.beginPath(); g.ellipse(128, 176, 24, 19, 0, 0, 7); g.fill(); for (const [x, y] of [[98, 148], [128, 134], [158, 148]]) { g.beginPath(); g.ellipse(x, y, 10, 12, 0, 0, 7); g.fill(); }
    stitch(g, '#8ff0e4', (g) => { g.moveTo(6, 8); g.lineTo(6, 248); g.moveTo(250, 8); g.lineTo(250, 248); }, 1.8); },
  dress: ({ body, neck }) => {
    const h = F.mochi, hm = M('#22c7b8', { roughness: 0.9 }), inner = M('#ffb3c7');
    neck.add(at(rbox(1.7, 0.7, 1.62, h, 0.3), 0, 1.3, -0.03), at(rbox(1.7, 1.5, 0.5, h, 0.2), 0, 0.72, -0.6), at(rbox(0.22, 1.3, 1.0, h, 0.1), -0.82, 0.8, -0.1), at(rbox(0.22, 1.3, 1.0, h, 0.1), 0.82, 0.8, -0.1));
    for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.7, 4), hm); at(ear, s * 0.5, 1.92, 0, 0, PI / 4, -s * 0.18); ear.castShadow = true;
      const ein = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 4), inner); at(ein, s * 0.5, 1.88, 0.12, 0, PI / 4, -s * 0.18); neck.add(ear, ein); }
    const tail = grp(body, 0, 0.3, -0.5); tail.add(at(rbox(0.3, 0.3, 1.0, h, 0.14), 0, 0.1, -0.45, -0.5), at(rbox(0.3, 1.0, 0.3, h, 0.14), 0, 0.8, -0.95, 0.2), at(rbox(0.34, 0.4, 0.34, '#eafffb', 0.14), 0, 1.4, -0.86, 0.2));
    body.userData.tail = tail;
  } });

const cast = [milo, zara, dash, mochi];
const Z = [1.3, 0, 0, 1.3], RY = [0.32, 0.08, -0.08, -0.32];
// finale formation: two in front, two on a riser behind. order: milo, zara, dash, mochi
const FIN = [[-2.7, 0.5, 2.6, 0.12], [-2.75, 4.2, -0.6, 0.04], [2.75, 4.2, -0.6, -0.04], [2.7, 0.5, 2.6, -0.12]];
const CUT = 3.4;
function place(t) { cast.forEach((c, i) => { if (t < CUT) { c.root.position.set(c.o.x, 0.5, Z[i]); c.o.ry = RY[i]; c.o.baseY = 0.5; }
  else { const f = FIN[i]; c.root.position.set(f[0], f[1], f[2]); c.o.ry = f[3]; c.o.baseY = f[1]; } }); riser.visible = t >= CUT; }

// ---------- animation (pure functions of t) ----------
function idle(c, t, ph) {
  const b = sin(t * 3.2 + ph); c.body.position.y = 2 + b * 0.035; c.neck.rotation.z = sin(t * 1.7 + ph) * 0.05;
  c.aR.sh.rotation.z = 0.1 + b * 0.03; c.aL.sh.rotation.z = -0.1 - b * 0.03;
}
function jump(c, t, t0, hgt = 1.5) { // crouch, leap with arms up, land
  const k = seg(t, t0, t0 + 0.9); if (k <= 0 || k >= 1) return 0;
  const crouch = smooth(seg(k, 0, 0.2)) * (1 - smooth(seg(k, 0.2, 0.3))), air = seg(k, 0.25, 0.85), land = smooth(seg(k, 0.85, 0.92)) * (1 - smooth(seg(k, 0.92, 1)));
  const y = air > 0 && air < 1 ? 4 * air * (1 - air) * hgt : 0, bend = crouch * 0.8 + land * 0.55;
  c.air = y;
  for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -bend; l.el.rotation.x = bend * 1.9; }
  c.body.rotation.x = bend * 0.25;
  const up = smooth(seg(k, 0.18, 0.4)) * (1 - smooth(seg(k, 0.8, 1)));
  // arms go up along a forward arc (never sideways) so they cannot sweep through a neighbour
  for (const [l, sgn] of [[c.aR, 1], [c.aL, -1]]) { const r = l.sh.rotation, e = l.el.rotation;
    r.x = lerp(r.x, -2.85, up); r.y = lerp(r.y, 0, up); r.z = lerp(r.z, sgn * 0.2, up); e.x = lerp(e.x, -0.15, up); e.y = lerp(e.y, 0, up); e.z = lerp(e.z, 0, up); }
  const tuck = smooth(seg(air, 0.1, 0.4)) * (1 - smooth(seg(air, 0.6, 0.9)));
  c.lR.sh.rotation.x -= 0.4 * tuck; c.lR.el.rotation.x += 0.9 * tuck; c.lL.el.rotation.x += 0.5 * tuck;
  return up;
}

function animate(t) {
  place(t); cast.forEach(resetPose);
  cast.forEach((c, i) => { c.root.position.y = c.o.baseY; idle(c, t, i * 1.7); });

  // Milo: big wave
  { const c = milo, k = backOut(seg(t, 0.15, 0.55)) * (1 - smooth(seg(t, 2.3, 2.7)));
    c.aL.sh.rotation.z = -lerp(0.1, 2.45, k); c.aL.el.rotation.z = -k * (0.55 + sin(t * 13) * 0.5);
    c.neck.rotation.z = 0.14 * k; c.body.rotation.z = 0.05 * k; c.body.rotation.y = -0.12 * k;
    setFace(c, t > 0.3 && t < 2.6 ? 'happy' : (t % 2.3 > 2.15 ? 'blink' : 'smile')); }
  // Zara: bouncy cheer
  { const c = zara, on = smooth(seg(t, 1.2, 1.5)) * (1 - smooth(seg(t, 3.1, 3.4))), hop = Math.abs(sin((t - 1.2) * 7.5)) * on;
    c.air = hop * 0.55; for (const [l, sgn] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.x = (-2.8 + sin(t * 15) * 0.12) * on; l.sh.rotation.z = sgn * lerp(0.1, 0.24, on); l.el.rotation.x = -0.3 * on; }
    c.lR.sh.rotation.x = -hop * 0.5; c.lR.el.rotation.x = hop * 1.0; c.lL.el.rotation.x = hop * 0.4;
    c.neck.rotation.z = sin(t * 7.5) * 0.1 * on; setFace(c, on > 0.3 ? 'happy' : (t % 2.7 > 2.55 ? 'blink' : 'smile')); }
  // Dash: hands on hips, then points at camera
  { const c = dash, pt = backOut(seg(t, 2.0, 2.35)) * (1 - smooth(seg(t, 3.1, 3.4))), cr = 1 - pt;
    c.aL.sh.rotation.z = -0.8; c.aL.el.rotation.z = 1.55;
    c.aR.sh.rotation.set(-1.45 * pt, 0, lerp(0.8, 0.05, pt)); c.aR.el.rotation.z = -1.55 * cr;
    c.body.rotation.z = 0.05 * cr; c.body.rotation.y = -0.22 * pt; c.neck.rotation.x = sin(t * 4) * 0.05; c.neck.rotation.z = 0.08 * cr; setFace(c, 'cool'); }
  // Mochi: happy dance
  { const c = mochi, s = sin(t * 8), on = 1 - smooth(seg(t, 3.2, 3.45));
    c.body.rotation.z = s * 0.14 * on; c.neck.rotation.z = -s * 0.2 * on; c.air = Math.abs(sin(t * 8)) * 0.18 * on;
    c.aR.sh.rotation.set(-0.9 * on, 0, 0.5 * on); c.aR.el.rotation.x = (-1.1 + s * 0.6) * on; c.aL.sh.rotation.set(-0.9 * on, 0, -0.5 * on); c.aL.el.rotation.x = (-1.1 - s * 0.6) * on;
    c.lR.sh.rotation.z = Math.max(0, s) * 0.25 * on; c.lL.sh.rotation.z = Math.min(0, s) * 0.25 * on;
    c.body.userData.tail.rotation.y = sin(t * 6) * 0.5; setFace(c, t % 1.9 > 1.78 ? 'blink' : 'cat'); }

  // finale: everybody jumps, slightly staggered
  cast.forEach((c, i) => { const up = jump(c, t, 3.85 + i * 0.03, 1.5 + (i % 2) * 0.3); if (up > 0.3 && c.faces.happy) setFace(c, 'happy'); });

  cast.forEach(ground);

  // camera: close on Milo -> truck across the line -> pull back to a wide hero frame
  const P = (x, y, z) => new THREE.Vector3(x, y, z);
  const keys = [ // t, position, look-at, fov
    [0.0, P(-7.6, 3.9, 11.6), P(-8.4, 3.5, 1.3), 46], [1.15, P(-7.9, 3.8, 10.8), P(-8.3, 3.5, 1.3), 46],
    [1.8, P(-2.2, 3.8, 9.4), P(-2.5, 3.3, 0), 46], [2.5, P(2.8, 3.8, 9.4), P(2.5, 3.2, 0), 46],
    [3.2, P(8.0, 3.8, 10.4), P(7.4, 3.2, 1.3), 46], [CUT - 0.001, P(8.2, 3.8, 10.4), P(7.5, 3.2, 1.3), 46],
    [CUT, P(0.9, 3.6, 17.5), P(0, 5.6, 0.9), 54], [5.0, P(-0.3, 4.8, 20.5), P(0, 5.9, 0.9), 54],
  ];
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], k = t >= CUT ? easeOut(seg(t, a[0], b[0])) : smooth(seg(t, a[0], b[0]));
  camera.position.lerpVectors(a[1], b[1], k); camera.fov = lerp(a[3], b[3], k); camera.updateProjectionMatrix();
  camera.lookAt(P(0, 0, 0).lerpVectors(a[2], b[2], k));
}

statics.push(...window.__blocks);
window.renderAt = (t) => { animate(t); renderer.render(scene, camera); };
window.collisionsAt = (t) => { animate(t); return collisions(); };
window.renderAt(0);
window.__ready = true;
