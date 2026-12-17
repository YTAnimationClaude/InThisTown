// ====================== EVERY ARGUMENT GOES TO COURT: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const GLOW = (c0 = 'rgba(255,255,240,1)', c1 = 'rgba(255,220,120,0.55)') => new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, c0); r.addColorStop(0.22, c0); r.addColorStop(0.4, c1); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false });

// ---------- Milo's living room: door frames that cover the wall edges, the window, curtains, the pouf ----------
for (const s of [-1, 1]) box(0.7, 9.9, 1.0, WHITE, 391.5 + s * 2.6, 4.95, -8.1); box(6.0, 0.8, 1.0, WHITE, 391.5, 9.75, -8.1);
inDoor.position.x = 389.3; inDoor.scale.x = 4.4 / 4.8;
const WX0 = 398.5, WX1 = 409.5, WY0 = 3.3, WY1 = 9.3, WXC = 404;
for (const x of [WX0, WX1]) box(0.6, WY1 - WY0 + 0.6, 1.3, WHITE, x, (WY0 + WY1) / 2, -8.35); box(WX1 - WX0 + 1.4, 0.5, 1.7, WHITE, WXC, WY0 - 0.05, -8.3); box(WX1 - WX0 + 1.0, 0.6, 1.3, WHITE, WXC, WY1 + 0.1, -8.35);
// outside cladding of the same wall, so the window reads as a house wall from the street
{ const CL = { fab: 'planks', c: '#f6e7c8', bump: 1.5 }; const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.2, CL, (xa + xb) / 2, (ya + yb) / 2, -8.74);
  seg(394.4, WX0, -0.2, 23.4); seg(WX0, WX1, -0.2, WY0); seg(WX0, WX1, WY1, 23.4); seg(WX1, 420, -0.2, 23.4); seg(380, 388.6, -0.2, 23.4); seg(388.6, 394.4, 10.2, 23.4);
  const rf = box(44, 0.5, 6.6, { fab: 'roof', c: '#3f66b8', bump: 2.2 }, 400, 24.6, -11.9); rf.rotation.x = -0.45;
  box(WX1 - WX0 + 0.4, 0.6, 0.8, DARKWOOD, WXC, WY0 - 0.9, -9.2); for (let k = 0; k < 18; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), M(['#ff5d8f', '#ffd43b', '#ffffff'][k % 3])); b.position.set(WX0 + 0.5 + k * 0.6, WY0 - 0.5, -9.25); scene.add(b); } }
const BIRDH = new THREE.Group(); BIRDH.position.set(WXC + 9.5, 0, -13.2); scene.add(BIRDH); cyl(0.14, 5.2, '#5a3a22', 0, 2.35, 0, BIRDH, 8); box(1.5, 1.3, 1.3, { fab: 'planks', c: '#3f8fd6', bump: 1.2 }, 0, 5.6, 0, BIRDH);
for (const s of [-1, 1]) { const r = box(1.25, 0.16, 1.7, '#c0392b', s * 0.47, 6.55, 0, BIRDH); r.rotation.z = -s * 0.7; } { const h = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: '#15151c' })); h.rotation.y = PI; h.position.set(0, 5.75, -0.66); BIRDH.add(h); cyl(0.05, 0.5, '#5a3a22', 0, 5.2, -0.85, BIRDH, 6).rotation.x = PI / 2; }
const ROD = cyl(0.12, 13.4, '#5a3a22', WXC, WY1 + 1.0, -7.5, scene, 10); ROD.rotation.z = PI / 2;
const CURT = [-1, 1].map(s => { const m = rb(1, 6.9, 0.28, { fab: 'stripes', c: '#c8553d', c2: '#b84a34', n: 6 }, 0, WY1 + 0.9 - 3.45, -7.48, scene, 0.1); m.userData.s = s; return m; });
function curtains(k) { for (const m of CURT) { const w = lerp(1.5, 5.7, k); m.scale.x = w; m.position.x = WXC + m.userData.s * (6.2 - w / 2); } }   // k: 0 open .. 1 closed
const POUF = new THREE.Group(); scene.add(POUF); POUF.add(at(rbox(2.6, 0.52, 1.7, { fab: 'knit', c: '#d9a441' }, 0.2), 0, 0.26, 0));
// knitting for Grandma: needles and a growing scarf
const KNIT = new THREE.Group(); gran.body.add(KNIT); { const Y = { fab: 'knit', c: '#ff6f91' }; KNIT.add(at(rbox(1.0, 0.1, 1.3, Y, 0.04), 0, 0.57, 0.98), at(rbox(1.0, 1.15, 0.1, Y, 0.04), 0, 0.04, 1.66));
  const n1 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), -0.5, -0.9, 0.2, 0.3, 0, 0.6), n2 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), 0.5, -0.9, 0.2, 0.3, 0, -0.6); gran.aR.el.add(n1); gran.aL.el.add(n2); KNIT.userData.n = [n1, n2]; }

// ---------- the street outside Milo's window ----------
scene.traverse(m => { if (m.isMesh && m.material === OUTM) m.visible = false; });
{ const X = 391.5; box(200, 0.3, 90, TX.grass, 400, -0.4, -62); box(40, 0.3, 8.3, TX.grass, 418.5, -0.4, -12.85); box(8, 0.3, 8.3, TX.grass, 380.5, -0.4, -12.85);
  box(200, 0.3, 4.6, TX.walk, 400, -0.1, -19.1); box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -21.7); box(200, 0.12, 12, TX.asphalt, 400, -0.2, -28); for (let x = 303.5; x < 500; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, -0.13, -28).castShadow = false;
  for (const z of [-22.6, -33.4]) box(200, 0.02, 0.25, '#f1f1f1', 400, -0.13, z).castShadow = false;
  box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -34.3); box(200, 0.3, 4.2, TX.walk, 400, -0.1, -36.7); mailbox(X + 5.2, -18.2, '#ff8a1f'); lamp(X + 26, -20.4); lamp(X - 12, -20.4);
  for (const [hx, wall, roof, door] of [[X - 21, '#e9d8a6', '#5b4a8a', '#3f7d5a'], [X + 12.5, '#9fc5e8', '#4a5568', '#f4f1e8'], [X + 44, '#d9c2ef', '#7443e0', '#ffd43b']]) { const g = new THREE.Group(); g.position.set(hx, 0, -52); scene.add(g);
    box(18, 10, 12, { fab: 'planks', c: wall, bump: 1.5 }, 0, 5, 0, g); for (const s of [-1, 1]) { const r = box(12, 0.5, 14, { fab: 'roof', c: roof, bump: 2.2 }, s * 5, 12.9, 0, g); r.rotation.z = -s * 0.6; }
    { const sh = new THREE.Shape(); sh.moveTo(-9.2, 10); sh.lineTo(9.2, 10); sh.lineTo(0, 16.3); sh.closePath(); const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false }), M(wall, { roughness: 0.9 })); gb.position.z = -6; gb.castShadow = gb.receiveShadow = true; g.add(gb); }   // the gable wall: no gap between house and roof
    box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 3.2, 6.1, g); const sg = sign('HELLO', 2.3, 1.5); sg.position.set(0, 4.7, 6.32); g.add(sg);
    for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, WIN, s * 5.4, 5.6, 6.18, g); } }
  for (const [x, z, s] of [[X - 34, -44, 1.3], [X - 4, -47, 1.2], [X + 28, -45, 1.3], [X + 58, -46, 1.2], [X - 10, -70, 1.5], [X + 26, -72, 1.4], [X + 60, -68, 1.5]]) tree(x, z, s);
  const r = rng(51); for (let i = 0; i < 46; i++) pine(X - 110 + i * 5 + r() * 2, -84 - r() * 16, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
const SUNM = GLOW(); const SUN1 = new THREE.Sprite(SUNM); SUN1.scale.setScalar(34); SUN1.position.set(431, 47, -160); scene.add(SUN1);

function fitLabel(text, w, h, opts = {}) { const W2 = 1024, H2 = Math.round(1024 * h / w), g = document.createElement('canvas').getContext('2d'); g.font = '900 100px Cap, sans-serif'; const lines = text.split('\n'), mw = Math.max(...lines.map(l => g.measureText(l).width));
  return label(text, w, h, { ...opts, fs: Math.min(H2 / lines.length * 0.62, (W2 - 190) * 100 / mw) }); }
// ---------- small helpers: turned shapes, two-bone reach, upright props (from empty-chair-for-anyone) ----------
const lathe = (pts, seg, mat) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
const _rv = new THREE.Vector3(), _rf = new THREE.Vector3(), _rp = new THREE.Vector3(), _re = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x1 = new THREE.Vector3(), _x2 = new THREE.Vector3(), _rq = new THREE.Quaternion(), _rq2 = new THREE.Quaternion();
// arm reaches so that its fist (grip point in forearm space) lands on world point F; elbow bend capped at 0.8 rad and pointing out and down
function reach(c, arm, F, grip = [0, -0.85, 0], pole = [0.8, -0.6, -0.1]) { const sh = arm.sh, body = sh.parent; body.updateWorldMatrix(true, false);
  _rf.copy(F); body.worldToLocal(_rf).sub(sh.position); const d = _rf.length(); const [gx, gy, gz] = grip;
  const v = (th) => _rv.set(gx, -1 + gy * Math.cos(th) + gz * Math.sin(th), -gy * Math.sin(th) + gz * Math.cos(th));
  let lo = 0, hi = 0.8; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (v(m).length() > d) lo = m; else hi = m; }
  const th = (lo + hi) / 2; arm.el.rotation.set(-th, 0, 0); v(th).normalize(); _rf.normalize();
  _re.set(_rv.x * _rv.y, -1 + _rv.y * _rv.y, _rv.z * _rv.y); _re.normalize(); _rp.set(pole[0] * Math.sign(sh.position.x), pole[1], pole[2]); _rp.addScaledVector(_rf, -_rp.dot(_rf)).normalize();
  _m1.makeBasis(_rv, _re, _x1.crossVectors(_rv, _re)); _m2.makeBasis(_rf, _rp, _x2.crossVectors(_rf, _rp)); _m2.multiply(_m1.transpose()); sh.quaternion.setFromRotationMatrix(_m2); }
function upright(o, c) { o.parent.updateWorldMatrix(true, false); o.parent.getWorldQuaternion(_rq); _rq2.setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.root.rotation.y); o.quaternion.copy(_rq.invert().multiply(_rq2)); }

// ---------- pie, plates, crumbs ----------
const PLR = 1.15;
const PLATEM = M('#fbfbf8', { roughness: 0.28 }), RIMM = M('#c8553d', { roughness: 0.35 });
function mkPlate(r = PLR) { const g = new THREE.Group();
  g.add(lathe([[0, 0], [r * 0.6, 0], [r * 0.64, 0.015], [r * 0.68, 0.045], [r - 0.05, 0.09], [r, 0.11], [r - 0.012, 0.125], [r - 0.06, 0.115], [r * 0.68, 0.07], [r * 0.64, 0.058], [0, 0.058]], 72, PLATEM));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r - 0.09, 0.014, 8, 72), RIMM); rim.rotation.x = PI / 2; rim.position.y = 0.112; g.add(rim); return g; }
const CRUSTM = M('#e2a54a', { roughness: 0.75 }), CRUST2 = M('#c9822e', { roughness: 0.8 }), FILLM = M('#b3122e', { roughness: 0.35, emissive: '#4a0010', emissiveIntensity: 0.12 });
const LATTICE = canvasTex(256, 256, (g) => { g.fillStyle = '#9e0f27'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e8ad55'; for (let k = 0; k < 4; k++) { g.fillRect(k * 64 + 10, 0, 34, 256); } g.fillStyle = 'rgba(232,173,85,0.96)'; for (let k = 0; k < 4; k++) g.fillRect(0, k * 64 + 10, 256, 34);
  g.fillStyle = 'rgba(120,60,10,0.25)'; for (let k = 0; k < 4; k++) { g.fillRect(k * 64 + 40, 0, 4, 256); g.fillRect(0, k * 64 + 40, 256, 4); } });
LATTICE.wrapS = LATTICE.wrapT = THREE.RepeatWrapping; LATTICE.repeat.set(1.6, 1.6);
const TOPM = new THREE.MeshStandardMaterial({ map: LATTICE, roughness: 0.7 });
// a wedge of pie (angle a, radius r) lying flat, its point at the origin; layers: crust, cherry filling, lattice top
function sector(r, a, h, a0 = 0) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.absarc(0, 0, r, a0, a0 + a, false); sh.lineTo(0, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 48 }); g.rotateX(-PI / 2); return g; }
function mkPie(r, a, a0 = 0) { const g = new THREE.Group(); const L = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  L(sector(r, a, 0.07, a0), CRUST2, 0); L(sector(r * 0.97, a, 0.2, a0), FILLM, 0.07); L(sector(r, a, 0.07, a0), [TOPM, CRUSTM], 0.27);
  if (a > 6) { const rim = new THREE.Mesh(new THREE.TorusGeometry(r - 0.05, 0.08, 10, 72), CRUSTM); rim.rotation.x = PI / 2; rim.position.y = 0.33; rim.castShadow = true; g.add(rim); }
  else { const rim = new THREE.Mesh(new THREE.TorusGeometry(r - 0.05, 0.08, 10, 48, a), CRUSTM); rim.rotation.set(-PI / 2, 0, a0); rim.position.y = 0.33; rim.castShadow = true; g.add(rim); }
  return g; }
const CRUMBM = [M('#e2a54a', { roughness: 0.8 }), M('#c9822e', { roughness: 0.8 }), M('#b3122e', { roughness: 0.4 })];
function crumbs(parent, n, rx, rz, seed, s = 1, y = 0) { const r = rng(seed); for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry((0.035 + r() * 0.05) * s, 0), CRUMBM[i % 5 === 0 ? 2 : i % 2]); c.position.set((r() - 0.5) * 2 * rx, y + 0.03 * s, (r() - 0.5) * 2 * rz); c.rotation.set(r() * 6, r() * 6, r() * 6); c.castShadow = false; parent.add(c); } }
// the last slice, on its plate
const SLICE = new THREE.Group(); scene.add(SLICE); SLICE.add(mkPlate()); { const p = mkPie(0.85, 0.75); p.position.set(-0.32, 0.06, 0.28); p.rotation.y = 0.2; SLICE.add(p); }
// exhibit A: the same plate, crumbs and a red smear (built at 1.35 so Zara can hold it on her fists; shown at 0.85 scale on the shelf to match the slice's plate)
const CRUMBPLATE = new THREE.Group(); scene.add(CRUMBPLATE); CRUMBPLATE.add(mkPlate(1.35)); crumbs(CRUMBPLATE, 46, 0.5, 0.5, 5, 0.95, 0.06);
{ const sm = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), M('#8e0f24', { roughness: 0.3 })); sm.rotation.x = -PI / 2; sm.scale.set(1.6, 0.7, 1); sm.position.set(0.12, 0.062, -0.1); CRUMBPLATE.add(sm); }
// the new pie: whole, then two halves on two plates
const WHOLE = new THREE.Group(); scene.add(WHOLE); { const tin = lathe([[0, 0], [1.05, 0], [1.2, 0.3], [1.26, 0.32], [1.2, 0.34], [1.05, 0.04], [0, 0.04]], 64, M('#b9bcc6', { metalness: 0.6, roughness: 0.35 })); WHOLE.add(tin); const p = mkPie(1.12, TAU - 0.001); p.position.y = 0.04; WHOLE.add(p); }
const HALVES = [0, 1].map(k => { const g = new THREE.Group(); scene.add(g); g.add(mkPlate(1.25)); const p = mkPie(1.05, PI, -PI / 2); p.position.set(-0.32, 0.06, 0); g.add(p); return g; });
// the ruler laid across the pie
const RULERTEX = canvasTex(1024, 64, (g) => { g.fillStyle = '#ffd43b'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#1b1b22'; for (let i = 0; i <= 60; i++) g.fillRect(8 + i * 16.8, 0, 3, i % 5 ? 18 : 32); g.font = '900 22px sans-serif'; for (let i = 0; i <= 12; i++) g.fillText(String(i), 4 + i * 84, 56); });
const RULER = new THREE.Group(); scene.add(RULER); { const t = canvasTex(1024, 64, (g) => { g.fillStyle = '#ffd43b'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#1b1b22'; for (let i = 0; i <= 60; i++) g.fillRect(8 + i * 16.8, 0, 3, i % 5 ? 18 : 32); g.font = '900 22px sans-serif'; for (let i = 0; i <= 12; i++) g.fillText(String(i), 4 + i * 84, 56); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 0.36), [M('#e0b400'), M('#e0b400'), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), M('#e0b400'), M('#e0b400'), M('#e0b400')]); m.castShadow = true; RULER.add(m); }

// ---------- Milo's kitchen corner: two shelves right of the window, the dining table ----------
const SHELFX = 413.2; for (const y of [5.4, 7.6]) { box(4.2, 0.22, 1.1, DARKWOOD, SHELFX, y, -7.45); for (const dx of [-1.7, 1.7]) box(0.22, 0.7, 0.8, DARKWOOD, SHELFX + dx, y - 0.45, -7.6); }
{ const jars = [['#ffd43b', 411.7, 5.51], ['#ff8a1f', 412.6, 5.51], ['#7fd9cf', 414.5, 5.51]]; for (const [c, x, y] of jars) { cyl(0.32, 0.8, M(c, { roughness: 0.4 }), x, y + 0.4, -7.5, scene, 20); cyl(0.34, 0.14, '#8a5a34', x, y + 0.87, -7.5, scene, 20); } }
const TBX = 404, TBZ = 0.6, TBY = 3.0;
box(6.4, 0.22, 3.6, { fab: 'planks', c: '#c08a55', bump: 1.2 }, TBX, TBY - 0.11, TBZ); for (const [dx, dz] of [[-2.9, -1.5], [2.9, -1.5], [-2.9, 1.5], [2.9, 1.5]]) box(0.3, TBY - 0.22, 0.3, DARKWOOD, TBX + dx, (TBY - 0.22) / 2, TBZ + dz);
{ const cl = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.2), M('#f4f1e8', { roughness: 0.9 })); cl.rotation.x = -PI / 2; cl.position.set(TBX, TBY + 0.005, TBZ); cl.receiveShadow = true; scene.add(cl); }

// ---------- the courthouse, next to the bakery (replaces the sign shop at x = 30) ----------
const STONE = { fab: 'concrete', c: '#ece4d2', bump: 0.8 }, STONE2 = { fab: 'concrete', c: '#f7f2e6', bump: 0.6 };
const CH = { x: 30, z: -26 };
{ const g = new THREE.Group(); g.position.set(CH.x, 0, CH.z); scene.add(g); const w = 20, h = 13, d = 12, fz = d / 2;
  box(w, h, d, STONE, 0, h / 2 + 1.5, 0, g); box(w + 1.2, 1.5, d + 1.2, STONE2, 0, 0.75, 0, g);
  for (let i = 0; i < 2; i++) box(12, 0.5 * (i + 1), (2 - i) * 1.2, STONE2, 0, 0.25 * (i + 1), fz + 2.8 + (2 - i) * 0.6, g);      // two front steps up to the porch
  box(12, 1.5, 3.0, STONE2, 0, 0.75, fz + 1.4, g);                                                                                     // porch slab
  for (const x of [-5.3, -3.0, 3.0, 5.3]) { cyl(0.62, 9.6, M('#f7f2e6', { roughness: 0.8 }), x, 1.5 + 4.8, fz + 2.3, g, 24); box(1.6, 0.5, 1.6, STONE2, x, 1.75, fz + 2.3, g); box(1.6, 0.5, 1.6, STONE2, x, 11.05, fz + 2.3, g); }
  box(12.6, 1.2, 3.6, STONE2, 0, 11.9, fz + 1.6, g);                                                                                   // the beam over the columns
  { const sh = new THREE.Shape(); sh.moveTo(-6.6, 0); sh.lineTo(6.6, 0); sh.lineTo(0, 3.0); sh.closePath(); const pd = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }), M('#f7f2e6', { roughness: 0.85 })); pd.position.set(0, 12.5, fz - 0.2); pd.castShadow = pd.receiveShadow = true; g.add(pd); }
  box(w + 0.8, 1.0, d + 0.8, STONE2, 0, h + 1.5 + 0.5, 0, g);
  const nm = label('COURTHOUSE', 11, 1.0, { bg: '#f7f2e6', fg: '#3b3f55' }); nm.position.set(0, 11.9, fz + 3.46); g.add(nm);
  for (const s of [-1, 1]) { box(2.0, 7.0, 0.3, { fab: 'planks', c: '#5a3a22', bump: 1.3 }, s * 1.02, 5.0, fz + 0.05, g); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), s * 0.35, 5, fz + 0.3, g, 0.12); }
  box(4.6, 0.6, 0.5, STONE2, 0, 8.8, fz + 0.15, g); for (const s of [-1, 1]) box(0.5, 7.4, 0.5, STONE2, s * 2.3, 5.1, fz + 0.15, g);
  for (const wx of [-7.6, 7.6]) for (const wy of [5.2, 10.2]) { box(2.8, 3.4, 0.3, STONE2, wx, wy, fz + 0.05, g); box(2.2, 2.8, 0.2, WIN, wx, wy, fz + 0.05, g); box(0.14, 2.8, 0.24, STONE2, wx, wy, fz + 0.2, g); }
  for (let k = 0; k < 3; k++) rb(2.4, 0.16, 1.2, { fab: 'concrete', c: '#c9c2b2' }, CH.x + (k % 2 ? 0.25 : -0.25), 0.08, CH.z + fz + 7.0 + k * 1.4, scene, 0.06);   // the path to the sidewalk
  mailbox(CH.x + 8.6, -10.9, '#3b3f55'); }

// ---------- the courtroom (far set: x 578..622, z -26..18, floor y = 0) ----------
const CX = 600, CT = { x0: 578, x1: 622, z0: -26, z1: 18, h: 20 };
const COURT = new THREE.Group(); scene.add(COURT);
const PANEL = { fab: 'planks', c: '#6b4325', bump: 1.4 }, PANEL2 = { fab: 'planks', c: '#7d5230', bump: 1.3 }, CWALL = { fab: 'stripes', c: '#efe3c8', c2: '#e8dabb', n: 1, ratio: 0.5 };
{ const G = COURT;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) box(11, 0.4, 11, { fab: 'planks', c: (i + j) % 2 ? '#9a6a44' : '#a37350', bump: 1.5 }, CT.x0 + 5.5 + i * 11, -0.2, CT.z0 + 5.5 + j * 11, G);   // tiled floor
  box(44.2, CT.h, 0.6, CWALL, CX, CT.h / 2, CT.z0 - 0.3, G); box(44.2, CT.h, 0.6, CWALL, CX, CT.h / 2, CT.z1 + 0.3, G);
  for (const x of [CT.x0 - 0.3, CT.x1 + 0.3]) box(0.6, CT.h, 44.2, CWALL, x, CT.h / 2, (CT.z0 + CT.z1) / 2, G);
  box(45.4, 0.6, 45.4, '#f4ecd8', CX, CT.h + 0.3, (CT.z0 + CT.z1) / 2, G);                                                          // ceiling
  // wainscot all round
  box(44, 4.0, 0.3, PANEL, CX, 2.0, CT.z0 + 0.15, G); for (const x of [CT.x0 + 0.15, CT.x1 - 0.15]) box(0.3, 4.0, 44, PANEL, x, 2.0, (CT.z0 + CT.z1) / 2, G); box(44, 4.0, 0.3, PANEL, CX, 2.0, CT.z1 - 0.15, G);
  box(44, 0.3, 0.5, PANEL2, CX, 4.1, CT.z0 + 0.25, G); for (const x of [CT.x0 + 0.25, CT.x1 - 0.25]) box(0.5, 0.3, 44, PANEL2, x, 4.1, (CT.z0 + CT.z1) / 2, G);
  // tall frosted windows on both side walls
  for (const z of [-14, -2, 10]) for (const s of [-1, 1]) { const x = s > 0 ? CT.x1 - 0.2 : CT.x0 + 0.2; box(0.3, 9.4, 4.4, STONE2, x, 11, z, G); box(0.3, 8.6, 3.6, WIN, x + s * 0.05, 11, z, G); box(0.36, 8.6, 0.2, STONE2, x - s * 0.1, 11, z, G); box(0.36, 0.2, 3.6, STONE2, x - s * 0.1, 11, z, G); }
  // the judge's platform, desk and chair
  box(22, 2.0, 8.0, PANEL, CX, 1.0, -21.6, G); box(22.2, 0.2, 8.2, PANEL2, CX, 2.1, -21.6, G);
  box(17, 4.9, 0.5, PANEL2, CX, 2.45, -17.25, G); box(17.6, 0.3, 2.6, PANEL, CX, 4.75, -18.3, G); for (const s of [-1, 1]) box(0.5, 2.6, 2.2, PANEL2, CX + s * 8.25, 3.3, -18.4, G);
  for (const dx of [-6, -2, 2, 6]) box(3.2, 3.3, 0.12, PANEL, CX + dx, 2.65, -16.97, G);
  box(3.4, 6.8, 0.6, { fab: 'fleece', c: '#7a1f2b', bump: 1.2 }, CX, 5.6, -24.3, G); box(3.4, 0.5, 2.6, { fab: 'fleece', c: '#7a1f2b' }, CX, 4.3, -23.4, G);       // tall red chair
  // steps up to the platform on its right side (x 611..614)
  for (let i = 0; i < 3; i++) box(1.1, 0.67 * (i + 1), 3.0, PANEL2, CX + 13.6 - i * 1.1, 0.335 * (i + 1), -19.6, G);
  // the seal and the name plate
  { const t = canvasTex(1024, 1024, (g) => { g.fillStyle = '#f7f2e6'; g.beginPath(); g.arc(512, 512, 500, 0, 7); g.fill(); g.strokeStyle = '#b8862b'; g.lineWidth = 40; g.beginPath(); g.arc(512, 512, 470, 0, 7); g.stroke(); g.lineWidth = 10; g.beginPath(); g.arc(512, 512, 330, 0, 7); g.stroke();
      g.fillStyle = '#3b3f55'; g.font = '900 104px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const arcText = (txt, r, a0, dir) => { const n = txt.length, step = 0.16; for (let i = 0; i < n; i++) { const a = a0 + dir * (i - (n - 1) / 2) * step; g.save(); g.translate(512 + r * Math.cos(a), 512 + r * Math.sin(a)); g.rotate(a + (dir > 0 ? PI / 2 : -PI / 2)); g.fillText(txt[i], 0, 0); g.restore(); } };
      arcText('TOWN', 400, -PI / 2, 1); arcText('COURT', 400, PI / 2, -1);
      g.strokeStyle = '#3b3f55'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(512, 300); g.lineTo(512, 700); g.moveTo(330, 380); g.lineTo(694, 380); g.moveTo(400, 700); g.lineTo(624, 700); g.stroke();
      g.lineWidth = 10; for (const x of [350, 674]) { g.beginPath(); g.moveTo(x, 380); g.lineTo(x - 70, 540); g.moveTo(x, 380); g.lineTo(x + 70, 540); g.stroke(); g.beginPath(); g.arc(x, 540, 76, 0, PI); g.stroke(); } });
    const m = new THREE.Mesh(new THREE.CircleGeometry(3.4, 64), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.position.set(CX, 12.4, CT.z0 + 0.05); G.add(m);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.18, 10, 64), M('#b8862b', { metalness: 0.6, roughness: 0.35 })); ring.position.set(CX, 12.4, CT.z0 + 0.1); G.add(ring); }
  { const pl = fitLabel('JUDGE MOM', 4.2, 0.9, { bg: '#f7f2e6', fg: '#3b3f55', border: '#b8862b' }); pl.position.set(CX, 3.3, -16.8); G.add(pl); }
  // the gavel block on the desk
  cyl(0.6, 0.12, M('#7d5230', { roughness: 0.55 }), CX + 1.62, 4.92, -18.0, G, 32);
  // the witness box on the left
  box(6, 1.0, 5, PANEL, CX - 13, 0.5, -15.6, G); box(6.2, 3.4, 0.4, PANEL2, CX - 13, 2.7, -13.3, G); box(0.4, 3.4, 4.6, PANEL2, CX - 15.9, 2.7, -15.6, G); box(0.4, 3.4, 4.6, PANEL2, CX - 10.1, 2.7, -15.6, G);
  box(6.6, 0.25, 0.7, PANEL, CX - 13, 4.5, -13.3, G); { const pl = fitLabel('WITNESS', 3.2, 0.8, { bg: '#f7f2e6', fg: '#3b3f55' }); pl.position.set(CX - 13, 3.0, -13.09); G.add(pl); }
  // two tables, and the exhibit table between them
  const table = (x, z, w, d) => { box(w, 0.22, d, PANEL2, x, 2.69, z, G); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.3, 2.58, 0.3, PANEL, x + sx * (w / 2 - 0.4), 1.29, z + sz * (d / 2 - 0.3), G); box(w - 0.6, 1.4, 0.12, PANEL, x, 1.9, z - d / 2 + 0.3, G); };
  table(CX - 5.5, -7.2, 6.5, 2.4); table(CX + 5.5, -7.2, 6.5, 2.4); table(CX, -11.2, 3.2, 2.2);
  { const cd = box(1.6, 0.56, 0.06, '#d9c9a3', CX + 0.2, 3.06, -10.45, G); cd.rotation.x = -0.35; const pl = fitLabel('EXHIBIT A', 1.5, 0.5, { bg: '#fffdf2', fg: '#b3122e', border: '#b3122e' }); pl.position.z = 0.05; cd.add(pl); }
  // the bar between the tables and the public
  for (const [xa, xb] of [[CT.x0 + 0.3, CX - 3], [CX + 3, CT.x1 - 0.3]]) { box(xb - xa, 0.3, 0.4, PANEL2, (xa + xb) / 2, 2.8, -1.2, G); box(xb - xa, 0.2, 0.3, PANEL2, (xa + xb) / 2, 0.4, -1.2, G); for (let x = xa + 0.4; x < xb; x += 1.0) box(0.16, 2.3, 0.16, PANEL, x, 1.55, -1.2, G); }
  // the public benches (people sit facing the judge, -z)
  for (const zs of [3.0, 7.6]) for (const [xa, xb] of [[580.6, 597], [603, 619.4]]) { box(xb - xa, 0.3, 1.85, PANEL2, (xa + xb) / 2, 1.75, zs + 1.12, G); box(xb - xa, 2.2, 0.3, PANEL2, (xa + xb) / 2, 3.0, zs + 2.2, G); box(xb - xa, 0.2, 0.42, PANEL, (xa + xb) / 2, 4.2, zs + 2.2, G);
    for (const x of [xa + 0.3, xb - 0.3]) box(0.3, 1.6, 1.7, PANEL, x, 0.8, zs + 1.12, G); }
  { const cp = box(5.4, 0.04, 30, { fab: 'fleece', c: '#9b1c2c', bump: 0.8 }, CX, 0.02, 2.5, G); cp.castShadow = false; for (const s of [-1, 1]) { const e = box(0.25, 0.05, 30, '#d9a441', CX + s * 2.55, 0.03, 2.5, G); e.castShadow = false; } }
  // hanging lamps
  for (const z of [-16, -4, 8]) for (const x of [CX - 10, CX + 10]) { cyl(0.05, 4, '#2b2d42', x, CT.h - 2, z, G, 6).castShadow = false; cyl(0.5, 0.9, LAMP, x, CT.h - 4.4, z, G, 16, 1.3).castShadow = false; }
}
const courtLights = [[-14, 13], [-2, 13], [10, 13]].map(([z, y]) => { const l = new THREE.PointLight('#ffe7c2', 0, 80, 1.3); l.position.set(CX, y, z); scene.add(l); return l; });
// the gavel, held in the judge's right fist (handle along the forearm's z, head at its end)
const GAVEL = new THREE.Group(); GAVEL.position.set(0, -0.85, 0); judge.aR.el.add(GAVEL);     // held like a hammer: the handle continues the forearm, the head stands across it
{ cyl(0.09, 1.3, M('#6b4325', { roughness: 0.5 }), 0, -0.5, 0, GAVEL, 12); const hd = new THREE.Group(); hd.position.y = -1.2; hd.rotation.x = PI / 2; GAVEL.add(hd); cyl(0.24, 0.9, M('#5a3a22', { roughness: 0.45 }), 0, 0, 0, hd, 20); for (const y of [-0.38, 0.38]) cyl(0.26, 0.08, M('#d9a441', { metalness: 0.7, roughness: 0.3 }), 0, y, 0, hd, 20); }
// crumbs on the judge's right sleeve, and the ones that fall when she bangs
const SLEEVEC = new THREE.Group(); judge.aR.el.add(SLEEVEC); crumbs(SLEEVEC, 16, 0.32, 0.05, 9, 1.2, 0); SLEEVEC.children.forEach(c => { c.position.set(c.position.x, -0.35 + c.position.z * 4, 0.49); });
const FALLC = new THREE.Group(); scene.add(FALLC); crumbs(FALLC, 3, 0.25, 0.1, 13, 1.4, 0);
// the trail of crumbs: exhibit table -> floor -> steps -> platform
const TRAIL = new THREE.Group(); scene.add(TRAIL);
{ const pts = []; for (let i = 0; i <= 26; i++) { const k = i / 26; pts.push([lerp(CX + 1.4, CX + 14.6, k), 0.02, lerp(-11.4, -18.4, k) + Math.sin(k * 9) * 0.3]); }
  for (let i = 0; i < 3; i++) pts.push([CX + 13.6 - i * 1.1, 0.67 * (i + 1) + 0.02, -19.2 + (i % 2) * 0.4]); for (let i = 0; i < 5; i++) pts.push([CX + 10.6 - i * 0.9, 2.22, -19.8 - i * 0.12]);
  const r = rng(31); for (const [x, y, z] of pts) for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05 + r() * 0.05, 0), CRUMBM[k === 2 ? 2 : k]); c.position.set(x + (r() - 0.5) * 0.4, y + 0.04, z + (r() - 0.5) * 0.4); c.castShadow = false; TRAIL.add(c); } }
// Mochi's crayon (in her fist) and her paper with a drawing; name cards on the tables
const CRAYON = new THREE.Group(); CRAYON.position.set(0, -0.85, 0); mochi.aR.el.add(CRAYON);
{ const b = cyl(0.15, 1.5, M('#e03131', { roughness: 0.5 }), 0, 0, 0, CRAYON, 16); b.rotation.x = PI / 2; const tip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 16), M('#e03131', { roughness: 0.5 })); tip.rotation.x = PI / 2; tip.position.z = 0.9; CRAYON.add(tip); const wr = cyl(0.16, 0.9, M('#fff6e6'), 0, 0, -0.1, CRAYON, 16); wr.rotation.x = PI / 2; }
const MPAPER = new THREE.Group(); scene.add(MPAPER); { const t = canvasTex(256, 330, (g) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 256, 330); g.strokeStyle = '#e03131'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(128, 150, 70, 0, 7); g.stroke(); g.beginPath(); g.moveTo(80, 120); g.lineTo(100, 140); g.moveTo(176, 120); g.lineTo(156, 140); g.stroke(); g.beginPath(); g.arc(128, 200, 30, 1.1 * PI, 1.9 * PI); g.stroke();
    g.font = '900 52px Cap, sans-serif'; g.fillStyle = '#e03131'; g.textAlign = 'center'; g.fillText('HIM', 128, 300); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); m.rotation.x = -PI / 2; m.position.y = 0.01; MPAPER.add(m); }
const NAMECARDS = new THREE.Group(); scene.add(NAMECARDS);
for (const [nm, x, col] of [['MILO', CX - 7.8, '#ff8a1f'], ['MOCHI', CX + 7.6, '#22c7b8']]) { const b = box(1.86, 0.66, 0.05, '#d9c9a3', x, 3.12, -6.3, NAMECARDS); b.rotation.x = -0.3; const pl = fitLabel(nm, 1.8, 0.6, { bg: '#fffdf2', fg: col, border: col }); pl.position.z = 0.045; b.add(pl); }
// the same ruler held up in Mom's right fist, along her forearm
const RULERH = new THREE.Group(); RULERH.position.set(0, -0.85, 0); mom.aR.el.add(RULERH); { const rt = RULERTEX.clone(); rt.rotation = PI / 2; rt.center.set(0.5, 0.5); rt.needsUpdate = true; const m = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.2, 0.06), [M('#e0b400'), M('#e0b400'), M('#e0b400'), M('#e0b400'), new THREE.MeshStandardMaterial({ map: rt, roughness: 0.5 }), new THREE.MeshStandardMaterial({ map: rt, roughness: 0.5 })]); m.position.y = -1.1; m.castShadow = true; RULERH.add(m); }
// Pell's tears, Grandma's umbrella
const TEARS = new THREE.Group(); walker.neck.add(TEARS); for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), M('#9fd8ff', { roughness: 0.1, emissive: '#5ab0ff', emissiveIntensity: 0.3 })); d.scale.y = 1.4; d.position.set(s * 0.44, 0.45, 0.74); TEARS.add(d); }
const UMB = new THREE.Group(); UMB.position.set(0, -0.85, 0); gran.aR.el.add(UMB);
{ cyl(0.06, 4.8, '#2b2d42', 0, 2.2, 0, UMB, 8); const c = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.1, 10, 1, true), M('#b06ad9', { roughness: 0.6, side: THREE.DoubleSide })); c.position.y = 4.6; c.castShadow = true; UMB.add(c); const tip = cyl(0.08, 0.4, '#2b2d42', 0, 5.3, 0, UMB, 8);
  const hk = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 16, PI), M('#2b2d42')); hk.position.set(0.22, -0.2, 0); hk.rotation.z = PI; UMB.add(hk); }
// a marble for the opening case ("even the small ones")
const MARBLE = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), M('#2a74f0', { roughness: 0.1, metalness: 0.1 })); scene.add(MARBLE);

// ---------- extra moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.court = { ...MOODS.inside, sky: MOODS.day.sky, fog: '#e9dcc0', far: 900, hs: '#fff1dc', hg: '#8a6a4a', hi: 2.3, sc: '#fff0d8', si: 1.6, win: '#f5fbff', wi: 0.9, li: 0.7, ex: 1.06 }; CLOUDCOL.court = CLOUDCOL.inside;
MOODS.evening = { ...MOODS.inside, sky: MOODS.dusk.sky, win: '#ffb36b', wi: 0.7, hi: 1.7, ex: 1.08 }; CLOUDCOL.evening = CLOUDCOL.dusk;
MOODS.midnight = { sky: MOODS.night.sky, fog: '#16264f', far: 300, hs: '#a9b8e8', hg: '#4a4058', hi: 1.75, sc: '#b8ccff', si: 1.6, win: '#2a3a66', wi: 0.4, li: 0.6, ex: 1.04 }; CLOUDCOL.midnight = CLOUDCOL.night;
const DYNP = [POUF, ...CURT, SLICE, CRUMBPLATE, WHOLE, ...HALVES, RULER, TRAIL, FALLC, MPAPER, MARBLE, NAMECARDS];
const NOCOLLIDE = [GAVEL, FALLC, TRAIL];
[walker, mail, gran, milo, zara, dash, mom, mochi, judge, k1, k2, t1, t2, painter].forEach(registerColliders);
function oreset() { curtains(0); POUF.visible = false; KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); disguise(false, false); SUNM.opacity = 1; SUN1.visible = false;
  for (const o of [NAMECARDS, SLICE, CRUMBPLATE, WHOLE, ...HALVES, RULER, RULERH, TRAIL, FALLC, MPAPER, MARBLE, GAVEL, SLEEVEC, CRAYON, TEARS, UMB]) o.visible = false; courtLights.forEach(l => l.intensity = 0); lampLight.intensity = 0; }
