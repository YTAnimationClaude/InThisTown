// ====================== THE EXTRA NAME: roll-call book, the back desk's pencil, clock, lunch, dinner ======================
const ROLLP = [], ROLLS = [];   // dynamic props (reset every frame) / static props added here (put on their far-set layer below)
const keepS = (o) => { ROLLS.push(o); return o; };
// ---------- the big green roll-call book, open on Mister Pell's desk; read from his side (he faces -z) ----------
const PGW = 1.7, PGH = 2.3, REGP = [606.9, 2.725, 5.45];
const REG = new THREE.Group(); REG.position.set(...REGP); scene.add(REG); ROLLP.push(REG);
{ const G = { fab: 'fleece', c: '#1f6b45' }; box(PGW * 2 + 0.3, 0.12, PGH + 0.24, G, 0, 0.06, 0, REG); for (const s of [-1, 1]) box(PGW - 0.04, 0.18, PGH - 0.04, '#fbf6e6', s * PGW / 2, 0.21, 0, REG); box(0.16, 0.06, PGH + 0.24, '#174f33', 0, 0.15, 0, REG); }
const REGTX = {};
const INK = '#1d2f7a', HANDF = (s) => `900 ${s}px Cap, sans-serif`;
function pageTex(key, draw) { if (REGTX[key]) return REGTX[key]; return REGTX[key] = canvasTex(370, 500, (g, W2, H2) => { g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, W2, H2); g.strokeStyle = 'rgba(80,120,200,0.35)'; g.lineWidth = 2; for (let y = 120; y < H2; y += 58) { g.beginPath(); g.moveTo(16, y + 20); g.lineTo(W2 - 16, y + 20); g.stroke(); }
  g.strokeStyle = 'rgba(220,60,60,0.45)'; g.beginPath(); g.moveTo(W2 - 86, 90); g.lineTo(W2 - 86, H2); g.stroke(); g.textBaseline = 'middle'; draw(g, W2, H2); }); }
const tickAt = (g, x, y, k = 1) => { g.strokeStyle = '#1f8a3f'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 18, y); g.lineTo(x - 18 + 12 * Math.min(1, k * 2), y + 12 * Math.min(1, k * 2)); if (k > 0.5) g.lineTo(x - 6 + 26 * (k - 0.5) * 2, y + 12 - 34 * (k - 0.5) * 2); g.stroke(); };
// left page: the names (day 2 has no MILO); n ticks drawn
function regLeft(day, n) { const names = day === 3 ? ['ZARA', 'DASH', 'MILO', 'MOCHI', 'PIP', 'JUNE', 'DUCK'] : day === 2 ? ['ZARA', 'DASH', 'MOCHI', 'PIP', 'JUNE'] : ['ZARA', 'DASH', 'MILO', 'MOCHI', 'PIP', 'JUNE'], nn = Math.floor(n), fr = n - nn;
  return pageTex(`L${day}:${nn}:${fr.toFixed(1)}`, (g, W2) => { g.fillStyle = '#1f6b45'; g.textAlign = 'center'; g.font = HANDF(46); g.fillText('ROLL CALL', W2 / 2, 52);
    g.textAlign = 'left'; g.fillStyle = INK; names.forEach((nm, i) => { const y = 120 + i * 58; g.font = HANDF(40); g.fillText(nm, 26, y); if (i < nn) tickAt(g, W2 - 44, y, 1); else if (i === nn && fr > 0) tickAt(g, W2 - 44, y, fr); }); }); }
// right page: NELL AVERY (mark: '' | 'A' | tick fraction) and, on day 2, MILO
function regRight(day, mark, milo = false) { return pageTex(`R${day}:${mark}:${milo}`, (g, W2) => { if (day === 3) return; g.textAlign = 'left'; g.fillStyle = INK; g.font = HANDF(40); g.fillText('NELL AVERY', 26, 120);
    if (mark === 'A') { g.fillStyle = '#c81e1e'; g.font = HANDF(48); g.textAlign = 'center'; g.fillText('A', W2 - 44, 122); } else if (typeof mark === 'number' && mark > 0) tickAt(g, W2 - 44, 120, mark);
    if (milo) { g.fillStyle = INK; g.textAlign = 'left'; g.font = HANDF(40); g.fillText('MILO', 26, 178); } }); }
const BLANK = pageTex('blank', () => {});
const pagePlane = (parent, x, y, flip = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(PGW - 0.1, PGH - 0.1), new THREE.MeshStandardMaterial({ map: BLANK, roughness: 0.9 })); m.rotation.set(flip ? PI / 2 : -PI / 2, 0, flip ? PI : 0); m.position.set(x, y, 0); m.userData.noCollide = true; parent.add(m); return m; };
const REGL = pagePlane(REG, -PGW / 2, 0.305), REGR = pagePlane(REG, PGW / 2, 0.305);
// the turning leaf: hinged on the spine, lies on the right page (angle 0) or on the left page (angle PI)
const LEAF = new THREE.Group(); LEAF.position.set(0, 0.32, 0); REG.add(LEAF); box(PGW - 0.06, 0.006, PGH - 0.06, '#fbf6e6', PGW / 2, 0.005, 0, LEAF);
const LEAFF = pagePlane(LEAF, PGW / 2, 0.012), LEAFB = pagePlane(LEAF, PGW / 2, -0.002, true);
REG.traverse(m => { m.userData.noCollide = true; });
// state of the book: day, ticks on the left page, Nell's mark, leaf angle 0..1 (1 = turned)
function reg(o = {}) { REG.visible = true; REGL.material.map = regLeft(o.day || 1, o.ticks ?? 0); REGR.material.map = regRight(o.day || 1, o.mark ?? '', !!o.milo); LEAF.rotation.z = PI * smooth(Math.min(1, Math.max(0, o.leaf ?? 0))); LEAF.visible = (o.leaf ?? 0) < 1.01; }
// Mister Pell's pen (in his right fist)
const PEN = new THREE.Group(); t1.aR.el.add(PEN); PEN.position.set(0, -1.38, 0.1); cyl(0.045, 0.62, '#1d2f7a', 0, -0.05, 0, PEN, 8); cyl(0.045, 0.14, '#d7dbe6', 0, -0.43, 0, PEN, 8, 0.008); PEN.visible = false;
// ---------- pencils (lying flat, sharp end towards +x) ----------
function mkPencil(s = 1) { const g = new THREE.Group(); scene.add(g); const p = new THREE.Group(); p.rotation.z = -PI / 2; g.add(p); cyl(0.09 * s, 1.3 * s, '#ffc61a', 0, 0, 0, p, 6); cyl(0.09 * s, 0.26 * s, '#f3c9a0', 0, 0.78 * s, 0, p, 6, 0.025 * s); cyl(0.026 * s, 0.07 * s, '#2b2d42', 0, 0.94 * s, 0, p, 6, 0.004);
  cyl(0.095 * s, 0.12 * s, M('#c9cbd2', { metalness: 0.6, roughness: 0.3 }), 0, -0.71 * s, 0, p, 10); cyl(0.09 * s, 0.18 * s, '#ff8fb0', 0, -0.86 * s, 0, p, 10); g.traverse(m => { m.userData.noCollide = true; }); ROLLP.push(g); return g; }
const NPEN = mkPencil(1.15), OPEN = mkPencil(1.15), ZPEN = mkPencil(0.9);
const deskPencil = (p, k, dx = 0, ry = 0.35) => { const [x, z] = SEATS[k]; p.visible = true; p.position.set(x + dx, DESKY + 0.11, z + 1.65); p.rotation.set(0, ry, 0); return p; };
// ---------- the classroom clock (front wall, right of the board) ----------
const CLK = new THREE.Group(); CLK.position.set(631.4, 14.2, 9.98); CLK.rotation.y = PI; scene.add(CLK); keepS(CLK);
{ const f = cyl(1.35, 0.2, '#fffdf2', 0, 0, 0, CLK, 32); f.rotation.x = PI / 2; const rim = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.13, 8, 32), M('#2a74f0')); rim.position.z = 0.06; rim.castShadow = true; CLK.add(rim);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, l = i % 3 ? 0.14 : 0.28; const tk = box(0.08, l, 0.04, '#1b1b22', sin(a) * (1.1 - l / 2), cos(a) * (1.1 - l / 2), 0.12, CLK); tk.rotation.z = -a; } }
const hand = (len, th, col, z) => { const g = new THREE.Group(); g.position.z = z; CLK.add(g); box(th, len, 0.04, col, 0, len / 2 - 0.12, 0, g); return g; };
const CLKH = hand(0.66, 0.13, '#1b1b22', 0.15), CLKM = hand(0.98, 0.09, '#1b1b22', 0.19), CLKS = hand(1.05, 0.04, '#e03131', 0.23); rb(0.16, 0.16, 0.08, '#e03131', 0, 0, 0.26, CLK, 0.05);
function clock(h, m, s) { CLKS.rotation.z = -s / 60 * TAU; CLKM.rotation.z = -(m + s / 60) / 60 * TAU; CLKH.rotation.z = -((h % 12) + m / 60) / 12 * TAU; }
// ---------- lunch in the yard: a bench, Dash's bag, a milk carton ----------
const BENCHP = [116, -17.6];
{ const n = scene.children.length; bench(BENCHP[0], BENCHP[1]); scene.children.slice(n).forEach(keepS); }
const BAG = new THREE.Group(); scene.add(BAG); ROLLP.push(BAG); rb(1.5, 1.25, 0.7, { fab: 'fleece', c: '#2a74f0' }, 0, 0.62, 0, BAG, 0.22); rb(1.2, 0.5, 0.2, { fab: 'fleece', c: '#1f55b8' }, 0, 0.5, 0.42, BAG, 0.08); box(0.8, 0.12, 0.12, '#1b1b22', 0, 1.3, 0, BAG);
const MILK = new THREE.Group(); scene.add(MILK); ROLLP.push(MILK); box(0.62, 0.8, 0.62, '#ffffff', 0, 0, 0, MILK); { const r = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.34, 4), M('#2a74f0')); r.rotation.y = PI / 4; r.position.y = 0.57; MILK.add(r); box(0.64, 0.28, 0.64, '#2a74f0', 0, 0.06, 0, MILK); }
MILK.traverse(m => { m.userData.noCollide = true; });
// ---------- dinner table in Milo's house ----------
const TBL = [404, 9.5], TBLY = 3.0;
{ const n = scene.children.length; box(8, 0.26, 3.8, DARKWOOD, TBL[0], TBLY - 0.13, TBL[1]); for (const dx of [-3.6, 3.6]) for (const dz of [-1.5, 1.5]) box(0.3, TBLY - 0.26, 0.3, DARKWOOD, TBL[0] + dx, (TBLY - 0.26) / 2, TBL[1] + dz);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.4), new THREE.MeshStandardMaterial({ map: canvasTex(256, 128, (g) => { g.fillStyle = '#fff6e6'; g.fillRect(0, 0, 256, 128); g.fillStyle = 'rgba(224,49,49,0.35)'; for (let i = 0; i < 256; i += 32) { g.fillRect(i, 0, 16, 128); g.fillRect(0, i / 2, 256, 8); } }), roughness: 0.9 }));
  cl.rotation.x = -PI / 2; cl.position.set(TBL[0], TBLY + 0.012, TBL[1]); cl.userData.noCollide = true; scene.add(cl); scene.children.slice(n).forEach(keepS); }
const mkPlate = () => { const g = new THREE.Group(); scene.add(g); ROLLP.push(g); cyl(0.78, 0.07, '#ffffff', 0, 0.035, 0, g, 24); cyl(0.5, 0.075, '#e8eef7', 0, 0.04, 0, g, 24); g.traverse(m => { m.userData.noCollide = true; }); return g; };
const PLATES = [mkPlate(), mkPlate(), mkPlate(), mkPlate()];
const PLATEX = [-3.0, 0, 3.0];
// ---------- Grandma's knitting (from Nobody Goes Outside) ----------
const KNIT = new THREE.Group(); gran.body.add(KNIT); { const Y = { fab: 'knit', c: '#ff6f91' }; KNIT.add(at(rbox(1.0, 0.1, 1.3, Y, 0.04), 0, 0.57, 0.98), at(rbox(1.0, 1.15, 0.1, Y, 0.04), 0, 0.04, 1.66));
  const n1 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), -0.5, -0.9, 0.2, 0.3, 0, 0.6), n2 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), 0.5, -0.9, 0.2, 0.3, 0, -0.6); gran.aR.el.add(n1); gran.aL.el.add(n2); KNIT.userData.n = [n1, n2]; }
// ---------- reset, layers ----------
DYNP.push(...ROLLP);
const CANVAS = renderer.domElement;
function rollReset() { ROLLP.forEach(o => { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }); PEN.visible = false; KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); CANVAS.style.filter = ''; clock(8, 0, 0);
  if (typeof EASEL !== 'undefined') EASEL.visible = false; }
scene.updateMatrixWorld(true);
for (const o of ROLLS) { const bb = new THREE.Box3().setFromObject(o); if (bb.isEmpty()) continue; const cx = (bb.min.x + bb.max.x) / 2, L = cx > 360 && cx < 432 ? 1 : cx >= 432 ? 2 : 3; o.traverse(m => m.layers.set(L)); }
