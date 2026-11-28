// ====================== YOU MUST NEVER LET GO OF YOUR BALLOON: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const GLOW = (c0 = 'rgba(255,255,240,1)', c1 = 'rgba(255,220,120,0.55)') => new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, c0); r.addColorStop(0.22, c0); r.addColorStop(0.4, c1); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false });
const SOFT = [];                       // soft things the collision checker ignores: balloons, strings, tags, blankets, pillows
const DYNP = [];                       // solid props that move or hide: checked only while visible
const Y_UP = new THREE.Vector3(0, 1, 0);
// a label whose text is measured first, so it can never run past the border
function fitLabel(text, w, h, opts = {}) { const W2 = 1024, H2 = Math.round(1024 * h / w), g = document.createElement('canvas').getContext('2d'); g.font = '900 100px Cap, sans-serif'; const lines = text.split('\n'), mw = Math.max(...lines.map(l => g.measureText(l).width));
  return label(text, w, h, { ...opts, fs: Math.min(H2 / lines.length * 0.62, (W2 - 190) * 100 / mw) }); }
// two-sided card (a tag on a string): text on both faces, a thin white body between them
function card(text, w, h, o = {}) { const g = new THREE.Group(); const f = fitLabel(text, w, h, o); f.position.z = 0.016; const b = fitLabel(text, w, h, o); b.rotation.y = PI; b.position.z = -0.016; g.add(f, b, at(rbox(w, h, 0.026, o.bg || '#fffdf2', 0.01), 0, 0, 0)); g.traverse(m => { if (m.isMesh) m.castShadow = false; }); return g; }

// ---------- balloons: a teardrop body on a knot; the string is drawn separately from the hand to the knot ----------
const STRM = M('#f4f4f4', { roughness: 0.6 }), strGeo = new THREE.CylinderGeometry(0.028, 0.028, 1, 6); strGeo.translate(0, 0.5, 0);
function mkStr() { const m = new THREE.Mesh(strGeo, STRM); m.castShadow = false; m.visible = false; scene.add(m); SOFT.push(m); return m; }
function strBetween(m, a, b) { const d = new THREE.Vector3().subVectors(b, a), l = Math.max(0.01, d.length()); m.visible = true; m.position.copy(a); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(Y_UP, d.divideScalar(l)); }
function mkBalloon(col, o = {}) { const g = new THREE.Group(); const mat = o.map ? new THREE.MeshStandardMaterial({ map: o.map, roughness: o.rough ?? 0.22 }) : M(col, { roughness: o.rough ?? 0.22 });
  const knotM = M(col, { roughness: o.rough ?? 0.22 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.82, 40, 28), mat); body.scale.set(1, 1.2, 1); body.position.y = 1.08; body.castShadow = true; if (o.map) body.rotation.y = -PI / 2; g.add(body);
  const nk = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.42, 20), knotM); nk.rotation.x = PI; nk.position.y = 0.2; nk.castShadow = true; g.add(nk);
  const kt = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.05, 8, 16), knotM); kt.rotation.x = PI / 2; kt.position.y = 0.0; g.add(kt);
  if (o.squash) body.scale.set(o.squash[0], o.squash[1], o.squash[0]);
  g.visible = false; scene.add(g); SOFT.push(g); return { g, body, s: mkStr(), col }; }
// Sunny: Mochi's yellow balloon with a smile drawn on it in marker
const SUNNYMAP = canvasTex(1024, 512, (g) => { g.fillStyle = '#ffd43b'; g.fillRect(0, 0, 1024, 512); g.strokeStyle = '#1b1b22'; g.fillStyle = '#1b1b22'; g.lineCap = 'round'; g.lineWidth = 16;
  for (const x of [452, 572]) { g.beginPath(); g.ellipse(x, 214, 16, 26, 0, 0, 7); g.fill(); } g.beginPath(); g.arc(512, 250, 92, 0.18 * PI, 0.82 * PI); g.stroke(); });
const BAL = { milo: mkBalloon('#2a74f0'), zara: mkBalloon('#2fbf57'), dashR: mkBalloon('#e03131'), dashY: mkBalloon('#ffd43b'), sunny: mkBalloon('#ffd43b', { map: SUNNYMAP }),
  k1: mkBalloon('#ff8a1f'), k2: mkBalloon('#ff6f91'), k3: mkBalloon('#b06ad9'), grey: mkBalloon('#b3b8c1', { rough: 0.7, squash: [0.9, 1.02] }) };
const fist = (c, arm = 'aR') => { if (!c.floating) ground(c); c[arm].el.updateWorldMatrix(true, false); return c[arm].el.localToWorld(new THREE.Vector3(0, -0.86, 0)); };
const wristP = (c, arm = 'aR') => { if (!c.floating) ground(c); c[arm].el.updateWorldMatrix(true, false); return c[arm].el.localToWorld(new THREE.Vector3(0, -0.6, 0)); };
// the balloon floats at the end of a taut string from point a, pulled along dir (swaying a little)
function floatB(b, a, dir, len = 3.4, t = 0, ph = 0, sway = 0.06) { const d = dir.clone().normalize(); d.x += sin(t * 1.7 + ph) * sway; d.z += sin(t * 1.3 + ph * 2) * sway; d.normalize();
  const k = a.clone().addScaledVector(d, len); b.g.visible = true; b.g.position.copy(k); b.g.quaternion.setFromUnitVectors(Y_UP, d); b.g.rotateY(sin(t * 0.9 + ph) * 0.25); strBetween(b.s, a, k); return k; }
// pull direction of a character's balloon: up, out to the holding side and a little forward, turned with the character
function pull(c, arm = 'aR', out = 0.3, fwd = 0.22) { const s = arm === 'aR' ? 1 : -1; return new THREE.Vector3(s * out, 1, fwd).applyAxisAngle(Y_UP, c.root.rotation.y); }
// a character holds their balloon: the string comes out of the closed fist
function holdB(c, b, t, o = {}) { const arm = o.arm || 'aR', s = arm === 'aR' ? 1 : -1; if (!o.keep) { c[arm].sh.rotation.set(o.sh ?? -0.55, 0, s * (o.z ?? 0.14)); c[arm].el.rotation.set(o.el ?? -0.4, 0, 0); }
  return floatB(b, fist(c, arm), pull(c, arm, o.out, o.fwd), o.len ?? 3.4, t, o.ph ?? c.o.name.length, o.sway ?? 0.06); }
// a free balloon: knot at k, the string hanging below it
function freeB(b, k, t, ph = 0, hang = 3.4, tilt = 0) { b.g.visible = true; b.g.position.copy(k); b.g.rotation.set(sin(t * 1.4 + ph) * 0.08, sin(t * 0.7 + ph) * 0.4, tilt + sin(t * 1.1 + ph) * 0.08); strBetween(b.s, k.clone().add(new THREE.Vector3(sin(t * 2.1 + ph) * 0.35 + tilt * 1.5, -hang, sin(t * 1.6 + ph) * 0.25)), k); }
// a string loop tied round a wrist (the balloon is tied on at night)
const BANDS = Array.from({ length: 3 }, () => { const m = at(rbox(1.06, 0.14, 1.06, '#ffffff', 0.05), 0, 0, 0); m.castShadow = false; m.visible = false; scene.add(m); SOFT.push(m); return m; });
function band(i, c, arm = 'aR', y = -0.6) { const m = BANDS[i]; c[arm].el.add(m); m.position.set(0, y, 0); m.rotation.set(0, 0, 0); m.visible = true; }
// tags on strings: the one that came back, and Mochi's note
const TAG = card('THANK YOU.\nOURS ARE ALL\nGREY UP HERE.', 1.7, 1.15, { bg: '#f3ecd8', fg: '#3a3550' }); TAG.visible = false; scene.add(TAG); SOFT.push(TAG);
const NOTE = card('FOR GRANDPA\nLOVE, MOCHI', 1.5, 1.05, { bg: '#fffdf2', fg: '#e8590c' }); NOTE.visible = false; scene.add(NOTE); SOFT.push(NOTE);
// hang a card on string s, a fraction f of the way from a to b
function tagOn(cd, a, b, f = 0.18, ry = 0, sw = 0) { const p = a.clone().lerp(b, f); cd.visible = true; cd.position.set(p.x, p.y - 0.62, p.z); cd.rotation.set(0, ry + sw, 0); }

// ---------- the grey cloud: one cloud that sits still in the sky (moved per scene, so it is in view of each set) ----------
const GREYM = new THREE.SpriteMaterial({ map: CLOUDM.map, color: '#9aa1ad', transparent: true, depthWrite: false, fog: false, opacity: 0.97 });
const GREY = new THREE.Group(); scene.add(GREY);
{ const r = rng(19); for (const [dx, dy, s] of [[0, 0, 1.0], [-0.55, -0.1, 0.8], [0.6, -0.12, 0.85], [-0.25, 0.3, 0.75], [0.3, 0.28, 0.7], [-1.0, -0.22, 0.55], [1.05, -0.2, 0.6], [0.05, -0.32, 0.9]]) { const sp = new THREE.Sprite(GREYM); sp.position.set(dx * 30, dy * 30, r() * 0.5); sp.scale.set(s * 46, s * 30, 1); GREY.add(sp); } }
function greyAt(x, y, z, sc = 1, op = 0.97) { GREY.visible = true; GREY.position.set(x, y, z); GREY.scale.setScalar(sc); GREYM.opacity = op; }
// extra white clouds over the fair and the hill
{ const rr = rng(23); for (let i = 0; i < 12; i++) { const cx = i % 2 ? 420 + rr() * 140 : 700 + rr() * 140, cy = 90 + rr() * 70, cz = -300 - rr() * 120; for (let k = 0; k < 7; k++) { const sp = new THREE.Sprite(CLOUDM); const s = 26 + rr() * 30; sp.scale.set(s * 1.5, s, 1); sp.position.set(cx + (rr() - 0.5) * 60, cy + (rr() - 0.5) * 12, cz); scene.add(sp); } } }

// ---------- THE FAIR (x 560..660, z -60..20): ring toss booth, big top tent, ferris wheel, candy cart, bunting ----------
const FX = 600;
for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) box(50, 0.1, 50, TX.grass, 425 + i * 50, -0.05, -175 + j * 50).castShadow = false;   // tiled grass, so no single huge plane can drop out
box(70, 0.04, 30, { fab: 'concrete', c: '#c9a878', bump: 1.2 }, FX, 0.02, -6).castShadow = false;                                       // trodden fairground
{ const r = rng(61), m = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); const N = 2600, ft = new THREE.InstancedMesh(tuftGeo, M('#3fb650', { roughness: 0.9 }), N); ft.receiveShadow = true; scene.add(ft); let n = 0;
  while (n < N) { const x = FX - 120 + r() * 240, z = -110 + r() * 150; if (x > FX - 37 && x < FX + 37 && z > -23 && z < 11) continue; if (Math.hypot(x - FX, z + 150) < 62) continue; const s = 0.35 + r() * 0.5; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5));
    m.compose(new THREE.Vector3(x, 0.4 * s, z), q, new THREE.Vector3(s, s, s)); ft.setMatrixAt(n, m); col.setHSL(0.32 + r() * 0.05, 0.55, 0.3 + r() * 0.2); ft.setColorAt(n, col); n++; } }
// the ring toss booth (counter front at z = -8.0, pegs behind it, Mister Pell's place at the right)
const BOOTH = new THREE.Group(); BOOTH.position.set(FX, 0, -10); scene.add(BOOTH);
{ const B = BOOTH, RED = { fab: 'planks', c: '#c0392b', bump: 1.4 }, CRM = { fab: 'planks', c: '#fff3d6', bump: 1.2 };
  box(11, 8.4, 0.4, RED, 0, 4.2, -3.2, B); for (const s of [-1, 1]) box(0.4, 8.4, 5.2, RED, s * 5.3, 4.2, -0.6, B);
  box(10.2, 2.4, 1.2, CRM, 0, 1.2, 1.4, B); box(10.6, 0.25, 1.6, DARKWOOD, 0, 2.52, 1.45, B);                                                   // counter, top at 2.65
  for (let k = 0; k < 6; k++) box(1.2, 2.2, 0.06, k % 2 ? '#ffd43b' : '#2a74f0', -4.25 + k * 1.7, 1.2, 2.03, B).castShadow = false;              // painted counter front
  box(4.9, 0.9, 2.8, DARKWOOD, -2.25, 3.05, -1.4, B); box(4.9, 2.6, 0.3, DARKWOOD, -2.25, 1.3, -0.15, B);                                         // the peg stand, top at 3.5 (Mister Pell stands to its right)
  const PEGC = ['#e03131', '#ffd43b', '#2a74f0', '#2f9d55', '#ff8a1f', '#b06ad9'];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { cyl(0.11, 0.9, '#f4f1e8', -3.95 + i * 1.3, 3.95, -2.4 + j * 0.9, B, 10); const tp = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), M(PEGC[(i + j) % 6])); tp.position.set(-3.95 + i * 1.3, 4.45, -2.4 + j * 0.9); B.add(tp); }
  box(10.4, 0.25, 1.1, DARKWOOD, 0, 6.0, -2.55, B);                                                                                              // prize shelf
  const bear = (x, y, z, col, s = 1) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); B.add(g); const F2 = { fab: 'fleece', c: col, bump: 2 };
    g.add(at(rbox(1.0, 1.1, 0.8, F2, 0.38), 0, 0.55, 0), at(rbox(0.9, 0.8, 0.75, F2, 0.36), 0, 1.45, 0)); for (const sx of [-1, 1]) g.add(at(rbox(0.3, 0.3, 0.2, F2, 0.12), sx * 0.34, 1.9, 0));
    const fc = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshStandardMaterial({ map: canvasTex(128, 96, (c) => { c.fillStyle = '#1b1b22'; for (const xx of [36, 92]) { c.beginPath(); c.arc(xx, 34, 9, 0, 7); c.fill(); } c.fillStyle = '#5a3a22'; c.beginPath(); c.ellipse(64, 66, 16, 12, 0, 0, 7); c.fill(); }), transparent: true })); fc.position.set(0, 1.45, 0.39); g.add(fc); return g; };
  [['#c98b5a', -4.2], ['#ff9ec4', -2.5], ['#8fd0ff', -0.8], ['#c98b5a', 0.9], ['#b3e6a1', 2.6]].forEach(([c, x]) => bear(x, 6.13, -2.55, c, 0.95));
  bear(4.2, 6.13, -2.55, '#ffd43b', 1.3);
  for (const s of [-1, 1]) box(0.4, 9.8, 0.4, WHITE, s * 5.3, 4.9, 2.1, B);
  const aw = box(11.8, 0.3, 3.0, { fab: 'stripes', c: '#ffffff', c2: '#e03131', n: 3 }, 0, 9.0, 1.3, B); aw.rotation.x = 0.22;
  box(8.2, 2.2, 0.3, DARKWOOD, 0, 11.0, -0.4, B); const sl = fitLabel('RING TOSS', 7.8, 1.8, { bg: '#ffd43b', fg: '#c0392b', border: '#c0392b' }); sl.position.set(0, 11.0, -0.24); B.add(sl);
  const pr = sign('3 RINGS\n1 TICKET', 2.6, 1.7, { fg: '#1b1b22' }); pr.position.set(4.0, 7.3, -2.95); B.add(pr);
  box(11, 0.4, 5.6, RED, 0, 8.6, -0.6, B); }
// rings: in Mochi's hand, then flying, then on a peg
const RINGM = M('#ff5d8f', { roughness: 0.35 }); const RINGS = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 10, 28), i ? M(['#ff5d8f', '#22c7b8', '#ffd43b'][i - 1], { roughness: 0.35 }) : RINGM); m.castShadow = true; m.visible = false; scene.add(m); SOFT.push(m); return m; });
const PEGWIN = new THREE.Vector3(FX - 1.35, 3.62, -11.5);                                                                                         // the peg Mochi rings: (i 2, j 1) of the stand; the ring rests on the stand
// big top tent
{ const T = new THREE.Group(); T.position.set(FX - 26, 0, -36); scene.add(T);
  const st = (n, a, b) => canvasTex(1024, 256, (g) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 1024 / n, 0, 1024 / n + 1, 256); } });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 8, 48, 1, true), new THREE.MeshStandardMaterial({ map: st(24, '#e03131', '#fff3d6'), roughness: 0.85, side: THREE.DoubleSide })); wall.position.y = 4; wall.castShadow = wall.receiveShadow = true; T.add(wall);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(11.2, 8.5, 48, 1, true), new THREE.MeshStandardMaterial({ map: st(24, '#e03131', '#fff3d6'), roughness: 0.85, side: THREE.DoubleSide })); roof.position.y = 12.2; roof.castShadow = true; T.add(roof);
  box(4.2, 6, 0.3, '#3a1a12', 0, 3, 10.05, T); cyl(0.14, 4.5, '#5a3a22', 0, 18.6, 0, T, 8); const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), new THREE.MeshStandardMaterial({ color: '#ffd43b', side: THREE.DoubleSide })); fl.position.set(1.15, 20.1, 0); T.add(fl);
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, p = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.1, 4), M(k % 2 ? '#ffd43b' : '#2a74f0')); p.rotation.x = PI; p.position.set(Math.sin(a) * 10.6, 7.6, Math.cos(a) * 10.6); T.add(p); } }
// ferris wheel (turns slowly)
const FW = new THREE.Group(); FW.position.set(FX + 30, 0, -52); scene.add(FW); const WHEEL = new THREE.Group(); WHEEL.position.y = 18; FW.add(WHEEL); const GOND = [];
{ const STEEL = M('#f4f1e8', { metalness: 0.3, roughness: 0.5 });
  for (const s of [-1, 1]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(14, 0.32, 8, 72), STEEL); rim.position.z = s * 1.1; WHEEL.add(rim); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, sp = box(0.24, 14, 0.24, STEEL, Math.sin(a) * 7, Math.cos(a) * 7, s * 1.1, WHEEL); sp.rotation.z = -a; } }
  cyl(0.9, 3.0, '#8d93a8', 0, 0, 0, WHEEL, 16).rotation.x = PI / 2;
  for (const s of [-1, 1]) for (const sx of [-1, 1]) { const lg = box(0.7, 19.4, 0.7, '#8d93a8', sx * 4.6, 9.2, s * 2.2, FW); lg.rotation.z = sx * 0.25; }
  for (let k = 0; k < 12; k++) { const g = new THREE.Group(); WHEEL.add(g); g.add(at(rbox(2.0, 1.7, 1.7, M(['#e03131', '#ffd43b', '#2a74f0', '#2f9d55', '#ff8a1f', '#b06ad9'][k % 6]), 0.3), 0, -1.6, 0), at(rbox(2.2, 0.2, 1.9, '#f4f1e8', 0.05), 0, -0.7, 0)); GOND.push(g); } }
function wheel(t) { const a = t * 0.09; WHEEL.rotation.z = a; GOND.forEach((g, k) => { const b = k / 12 * TAU; g.position.set(Math.sin(b) * 14, Math.cos(b) * 14, 0); g.rotation.z = -a; }); }
// cotton candy cart
{ const C = new THREE.Group(); C.position.set(FX - 14, 0, -4); scene.add(C); box(4.4, 2.6, 2.4, { fab: 'planks', c: '#ff9ec4', bump: 1.2 }, 0, 2.0, 0, C); for (const s of [-1, 1]) { cyl(0.7, 0.3, '#2b2d42', s * 1.6, 0.7, 1.25, C, 16).rotation.x = PI / 2; cyl(0.7, 0.3, '#2b2d42', s * 1.6, 0.7, -1.25, C, 16).rotation.x = PI / 2; }
  for (const s of [-1, 1]) box(0.2, 4, 0.2, WHITE, s * 2.0, 5.2, 1.0, C); const cr = box(5.0, 0.3, 3.0, { fab: 'stripes', c: '#ffffff', c2: '#ff6f91', n: 3 }, 0, 7.3, 0.3, C); cr.rotation.x = 0.15;
  for (let k = 0; k < 5; k++) { cyl(0.05, 1.3, '#f4f1e8', -1.6 + k * 0.8, 3.95, 0.2, C, 6); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 2), M(k % 2 ? '#8fd0ff' : '#ffb3d9', { roughness: 1 })); f.position.set(-1.6 + k * 0.8, 4.9, 0.2); C.add(f); }
  const l = fitLabel('COTTON CANDY', 4.0, 0.9, { bg: '#fffdf2', fg: '#c2185b' }); l.position.set(0, 2.4, 1.22); C.add(l); }
// bunting on poles across the front of the fair
{ const poles = [[FX - 24, 4], [FX - 8, 6], [FX + 8, 6], [FX + 24, 4]]; for (const [x, z] of poles) { cyl(0.2, 11, '#f4f1e8', x, 5.5, z, scene, 10); const b = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), M('#ffd43b')); b.position.set(x, 11.2, z); scene.add(b); }
  const tri = new THREE.Shape(); tri.moveTo(-0.45, 0); tri.lineTo(0.45, 0); tri.lineTo(0, -0.9); tri.closePath(); const tg = new THREE.ShapeGeometry(tri);
  for (let p = 0; p < poles.length - 1; p++) { const [x0, z0] = poles[p], [x1, z1] = poles[p + 1]; for (let k = 1; k < 14; k++) { const u = k / 14, m = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ color: ['#e03131', '#ffd43b', '#2a74f0', '#2f9d55', '#ff8a1f'][k % 5], side: THREE.DoubleSide }));
      m.position.set(lerp(x0, x1, u), 10.6 - Math.sin(u * PI) * 1.6, lerp(z0, z1, u)); m.lookAt(m.position.x + (z1 - z0), m.position.y, m.position.z - (x1 - x0)); scene.add(m); } } }
// woods and hills round the fair, so no camera there sees an empty edge
{ const r = rng(71); for (let i = 0; i < 56; i++) { const a = r() * TAU, d = 62 + r() * 40, x = FX + Math.cos(a) * d, z = -20 + Math.sin(a) * d * 0.9; if (Math.hypot(x - FX, z + 150) < 66) continue; if (r() > 0.45) tree(x, z, 1.1 + r() * 0.6); else pine(x, z, 1 + r() * 0.8, r() > 0.5 ? '#1f6b45' : '#195a3a'); }
  for (const [x, z, s] of [[FX - 44, -30, 1.3], [FX + 46, -26, 1.2], [FX - 40, 8, 1.2], [FX + 42, 10, 1.3], [FX + 14, -38, 1.1]]) tree(x, z, s);
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(80 + r() * 40, 20, 12), M(i % 2 ? '#3f9a5a' : '#57ad68', { roughness: 1 })); m.scale.y = 0.28; m.position.set(FX - 260 + i * 90, -6, -300 - r() * 40); scene.add(m); } }

// ---------- THE BIG HILL (behind the fair): a low dome; Grandpa's telescope at the top ----------
const HILL = { x: FX, z: -150, r: 60, h: 18 };
const hillY = (x, z) => { const d = Math.hypot(x - HILL.x, z - HILL.z) / HILL.r; return d >= 1 ? 0 : HILL.h * Math.sqrt(1 - d * d); };
{ const m = new THREE.Mesh(new THREE.SphereGeometry(HILL.r, 160, 80), fabricMat(TX.grass, 40, 40)); m.scale.y = HILL.h / HILL.r; m.position.set(HILL.x, 0, HILL.z); m.receiveShadow = true; scene.add(m);
  const r = rng(91), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), N = 1400, ft = new THREE.InstancedMesh(tuftGeo, M('#3fb650', { roughness: 0.9 }), N); ft.receiveShadow = true; scene.add(ft);
  for (let n = 0; n < N; n++) { let x, z; do { x = HILL.x + (r() - 0.5) * 110; z = HILL.z + (r() - 0.5) * 110; } while (Math.hypot(x - HILL.x, z - HILL.z) > 54 || Math.hypot(x - HILL.x, z - HILL.z) < 9); const s = 0.35 + r() * 0.45; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.4, r() * 6, (r() - 0.5) * 0.4));
    mm.compose(new THREE.Vector3(x, hillY(x, z) + 0.3 * s - 0.08, z), q, new THREE.Vector3(s, s, s)); ft.setMatrixAt(n, mm); col.setHSL(0.31 + r() * 0.05, 0.5, 0.32 + r() * 0.18); ft.setColorAt(n, col); }
  for (const [dx, dz, s] of [[-30, 8, 1.1], [26, 14, 1.2], [-18, -28, 1.0], [34, -18, 1.1]]) { const x = HILL.x + dx, z = HILL.z + dz, y = hillY(x, z); const n0 = scene.children.length; tree(x, z, s); scene.children.slice(n0).forEach(o => { o.position.y += y - 0.3; }); } }
// the telescope: brass tube on a wooden tripod, aimed up at the sky to the north
const TEL = new THREE.Group(); scene.add(TEL); const TUBE = new THREE.Group(); TEL.add(TUBE);
{ const BR = M('#c9a227', { metalness: 0.75, roughness: 0.3 }), WD = { fab: 'planks', c: '#7a4a2a', bump: 1.2 };
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + PI, lg = box(0.16, 5.6, 0.16, WD, Math.sin(a) * 0.9, 2.62, Math.cos(a) * 0.9, TEL); lg.rotation.set(Math.cos(a) * -0.33, 0, Math.sin(a) * 0.33); }
  cyl(0.32, 0.3, '#5a3a22', 0, 5.3, 0, TEL, 14); TUBE.position.y = 5.55;
  const tb = cyl(0.26, 3.6, BR, 0, 0.5, 0, TUBE, 24, 0.2); tb.rotation.x = 0; cyl(0.34, 0.5, BR, 0, 2.2, 0, TUBE, 24); cyl(0.12, 0.5, '#2b2d42', 0, -1.4, 0, TUBE, 14); cyl(0.16, 0.16, BR, 0, -1.1, 0, TUBE, 14);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), M('#9fd0ff', { roughness: 0.05, metalness: 0.3 })); lens.rotation.x = -PI / 2; lens.position.y = 2.46; TUBE.add(lens); }
TEL.visible = false; DYNP.push(TEL);
// aim: elev from horizontal; yaw = direction the objective points (0 = -z)
function telescope(x, z, yaw = 0, elev = 0.55) { TEL.visible = true; TEL.position.set(x, hillY(x, z) - 0.05, z); TEL.rotation.set(0, yaw, 0); TUBE.rotation.set(-(PI / 2 - elev), 0, 0); }
const eyepiece = () => { TUBE.updateWorldMatrix(true, false); return TUBE.localToWorld(new THREE.Vector3(0, -1.65, 0)); };

// ---------- MOCHI AND MILO'S BEDROOM (far off at x 790..812, z 388..404): two beds, a window on the night ----------
const BR = { x: 801, z0: 388, z1: 404, x0: 789, x1: 813, ceil: 13.5, top: 2.25 };
const BEDS = { mochi: 795.2, milo: 806.8 };
{ const WP = { fab: 'stripes', c: '#3d4f86', c2: '#384a80', n: 1, ratio: 0.5 };
  box(26, 0.4, 20, { fab: 'planks', c: '#8a5a34', bump: 1.6 }, BR.x, -0.2, 396); box(26, 0.4, 20, '#f4ecdc', BR.x, BR.ceil + 0.2, 396).castShadow = false;
  // back wall with a window (x 798.4..803.6, y 5.2..10.4)
  const bw = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.5, WP, (xa + xb) / 2, (ya + yb) / 2, BR.z0 - 0.25); bw(BR.x0, 798.4, 0, BR.ceil); bw(803.6, BR.x1, 0, BR.ceil); bw(798.4, 803.6, 0, 5.2); bw(798.4, 803.6, 10.4, BR.ceil);
  for (const x of [798.25, 803.75]) box(0.4, 5.6, 0.8, WHITE, x, 7.8, BR.z0 - 0.1); box(5.9, 0.4, 0.8, WHITE, 801, 10.6, BR.z0 - 0.1); box(6.4, 0.35, 1.3, WHITE, 801, 5.05, BR.z0 + 0.1); box(0.16, 5.2, 0.3, WHITE, 801, 7.8, BR.z0 - 0.3); box(5.2, 0.16, 0.3, WHITE, 801, 7.8, BR.z0 - 0.3);
  for (const s of [-1, 1]) box(0.5, BR.ceil, 20, WP, s < 0 ? BR.x0 - 0.25 : BR.x1 + 0.25, BR.ceil / 2, 396); box(26, BR.ceil, 0.5, WP, BR.x, BR.ceil / 2, BR.z1 + 0.5);
  box(25.8, 1.0, 0.2, '#efe6d2', BR.x, 0.5, BR.z0 + 0.06).castShadow = false;
  // the night outside the window: a painted sky well behind the glass
  const nt = canvasTex(1024, 1024, (g) => { const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#060b22'); gr.addColorStop(0.7, '#14275a'); gr.addColorStop(1, '#22407a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); const r = rng(12);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = 1.5 + r() * 3; g.fillRect(r() * 1024, r() * 760, s, s); }
    g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(300, 300, 70, 0, 7); g.fill(); g.fillStyle = 'rgba(150,160,180,0.85)'; for (const [x, y, rr] of [[600, 420, 90], [700, 400, 110], [800, 430, 85], [690, 470, 100]]) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
    g.fillStyle = '#0a1430'; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 880 - 60 * Math.sin(x * 0.006) - 30 * Math.sin(x * 0.02)); g.lineTo(1024, 1024); g.fill(); });
  const np = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: nt, fog: false })); np.position.set(801, 8, BR.z0 - 9); scene.add(np);
  // curtains, rug, frames, nightstand with a lamp
  for (const s of [-1, 1]) rb(1.2, 6.2, 0.3, { fab: 'stripes', c: '#ffd9a0', c2: '#f7c98a', n: 5 }, 801 + s * 3.4, 7.6, BR.z0 + 0.35, scene, 0.1);
  const rug = canvasTex(512, 256, (g) => { g.fillStyle = '#2f9d8f'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#ffd43b'; g.lineWidth = 12; g.strokeRect(20, 20, 472, 216); g.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(70 + i * 62, 128, 16, 0, 7); g.fill(); } });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(6, 9), new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95 })); rm.rotation.x = -PI / 2; rm.position.set(801, 0.03, 396); rm.receiveShadow = true; scene.add(rm);
  box(2.6, 2.4, 2.0, DARKWOOD, 801, 1.2, BR.z0 + 1.4); cyl(0.5, 0.25, '#d9a441', 801, 2.53, BR.z0 + 1.4, scene, 16); cyl(0.1, 1.2, '#d9a441', 801, 3.2, BR.z0 + 1.4, scene, 8); cyl(0.8, 1.0, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 1.4 }), 801, 4.2, BR.z0 + 1.4, scene, 16, 0.5);
  [[791.6, 8.5, 2.2, 2.6, '#ffd9a0'], [810.2, 8.2, 2.6, 2.0, '#a8d8ea']].forEach(([x, y, w, h, c]) => { box(w + 0.4, h + 0.4, 0.2, DARKWOOD, x, y, BR.z0 + 0.1); box(w, h, 0.1, c, x, y, BR.z0 + 0.22); });
  // the beds: frame, mattress, pillow, blanket (mattress top at BR.top)
  for (const [nm, x, col] of [['mochi', BEDS.mochi, '#ff9ec4'], ['milo', BEDS.milo, '#5f8fe0']]) { const z0 = BR.z0 + 0.5;
    box(5.0, 4.6, 0.4, DARKWOOD, x, 2.3, z0); box(5.0, 2.2, 0.4, DARKWOOD, x, 1.1, z0 + 8.4); for (const s of [-1, 1]) box(0.3, 0.9, 8.0, DARKWOOD, x + s * 2.35, 1.0, z0 + 4.2);
    const mt = box(4.4, 0.8, 8.0, '#f4f1e8', x, 1.85, z0 + 4.2); SOFT.push(mt); } }
const BLANKET = {}, PILLOW = {};
for (const [nm, x, col] of [['mochi', BEDS.mochi, '#ff9ec4'], ['milo', BEDS.milo, '#5f8fe0']]) {
  const p = rb(3.2, 0.5, 1.5, '#ffffff', x, BR.top + 0.18, BR.z0 + 1.55, scene, 0.22); SOFT.push(p); PILLOW[nm] = p;
  const b = rb(4.7, 1.5, 6.0, { fab: 'knit', c: col, bump: 1.4 }, x, BR.top + 0.7, BR.z0 + 5.6, scene, 0.3); SOFT.push(b); BLANKET[nm] = b; }
const bedLight = new THREE.PointLight('#ffc27a', 0, 40, 1.4); bedLight.position.set(801, 6.5, BR.z0 + 3); scene.add(bedLight);
const fillLight = new THREE.PointLight('#9fb4ff', 0, 40, 1.2); fillLight.position.set(803, 9, 400); scene.add(fillLight);            // moonlight fill from the room's front, so faces read
// blanket coverage: where it starts (toward the head) and its height; a lying body sits under it
function blanket(nm, zHead, h = 1.5) { const b = BLANKET[nm], zEnd = BR.z0 + 8.6; b.visible = true; b.scale.z = (zEnd - zHead) / 6.0; b.position.z = (zEnd + zHead) / 2; b.scale.y = h / 1.5; b.position.y = BR.top - 0.05 + h / 2; }

// ---------- the porch: where the grey balloon is tied (Milo's house, right-hand porch rail) ----------
const RAIL = new THREE.Vector3(-18.0, 2.62, -16.05);                   // the tie on the front face of the right porch post, at rail height
const TIE = at(rbox(0.5, 0.28, 0.5, '#d7dbe6', 0.06), 0, 0, 0); scene.add(TIE); TIE.visible = false; SOFT.push(TIE);

// ---------- extra moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.bed = { ...MOODS.night, hs: '#7f96d8', hg: '#2a2438', hi: 1.15, si: 0.2, ex: 1.08 }; CLOUDCOL.bed = CLOUDCOL.night;
MOODS.morning = { ...MOODS.dawn, hi: 1.85, si: 3.1, ex: 1.02 }; CLOUDCOL.morning = CLOUDCOL.dawn;
MOODS.fair = { ...MOODS.day, hi: 2.0, si: 3.6 }; CLOUDCOL.fair = CLOUDCOL.day;
[walker, mail, gran, milo, zara, dash, mom, mochi].forEach(registerColliders);
function oreset() { for (const b of Object.values(BAL)) { b.g.visible = false; b.s.visible = false; b.g.scale.setScalar(1); } BANDS.forEach(m => m.visible = false); TAG.visible = NOTE.visible = false; RINGS.forEach(r => r.visible = false);
  GREY.visible = false; TEL.visible = false; TIE.visible = false; disguise(false, false); WK.hand.visible = false; WK.handStraw.visible = false; bedLight.intensity = 0; fillLight.intensity = 0; SUN1.visible = false;
  for (const nm in BLANKET) { BLANKET[nm].scale.set(1, 1, 1); BLANKET[nm].position.y = BR.top + 0.7; BLANKET[nm].position.z = BR.z0 + 5.6; } wheel(_T); }
const SUNM = GLOW(); const SUN1 = new THREE.Sprite(SUNM); SUN1.scale.setScalar(34); SUN1.visible = false; scene.add(SUN1);
