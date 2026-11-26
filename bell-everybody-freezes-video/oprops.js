// ====================== WHEN THE BELL RINGS: props and sets ======================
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
    box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 3.2, 6.1, g); const sg = sign('STAY\nINSIDE', 2.3, 1.5); sg.position.set(0, 4.7, 6.32); g.add(sg);
    for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, WIN, s * 5.4, 5.6, 6.18, g); } }
  for (const [x, z, s] of [[X - 34, -44, 1.3], [X - 4, -47, 1.2], [X + 28, -45, 1.3], [X + 58, -46, 1.2], [X - 10, -70, 1.5], [X + 26, -72, 1.4], [X + 60, -68, 1.5]]) tree(x, z, s);
  const r = rng(51); for (let i = 0; i < 46; i++) pine(X - 110 + i * 5 + r() * 2, -84 - r() * 16, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
const SUNM = GLOW(); const SUN1 = new THREE.Sprite(SUNM); SUN1.scale.setScalar(34); SUN1.position.set(431, 47, -160); scene.add(SUN1);

function fitLabel(text, w, h, opts = {}) { const W2 = 1024, H2 = Math.round(1024 * h / w), g = document.createElement('canvas').getContext('2d'); g.font = '900 100px Cap, sans-serif'; const lines = text.split('\n'), mw = Math.max(...lines.map(l => g.measureText(l).width));
  return label(text, w, h, { ...opts, fs: Math.min(H2 / lines.length * 0.62, (W2 - 190) * 100 / mw) }); }
const LETTER = new THREE.Group(); LETTER.position.set(0, -1.72, 0); LETTER.rotation.y = PI / 2; mail.aL.el.add(LETTER); LETTER.add(at(rbox(0.9, 1.3, 0.06, '#fffdf2', 0.02), 0, 0, 0), at(rbox(0.3, 0.3, 0.07, '#e03131', 0.02), 0.22, -0.4, 0));

// ---------- the town square (south side of Main Street, x -24..24, z 10.7..40) ----------
const SQ = { x0: -24, x1: 24, z0: 10.7, z1: 40 };
{ const tiles = [];   // paved in tiles, never one huge plane (a single big floor dropped out for a frame once)
  for (let x = SQ.x0; x < SQ.x1; x += 12) for (let z = SQ.z0; z < SQ.z1 - 0.01; z += Math.min(12, SQ.z1 - z)) tiles.push(box(12, 0.3, Math.min(12, SQ.z1 - z), TX.plaza, x + 6, 0.15, z + Math.min(12, SQ.z1 - z) / 2));
  tiles.forEach(t => t.castShadow = false);
  const ring = new THREE.Mesh(new THREE.RingGeometry(5.2, 6.2, 40), M('#b9a27c', { roughness: 0.9 })); ring.rotation.x = -PI / 2; ring.position.set(2, 0.31, 25); scene.add(ring); }
// planters with round trees, benches, lamps around the square
function planter(x, z) { box(3, 1.2, 3, { fab: 'brick', c: '#b5523b', bump: 2 }, x, 0.9, z); box(2.6, 0.2, 2.6, '#5a3a22', x, 1.45, z); box(0.5, 3, 0.5, WOOD, x, 2.9, z); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), M('#37ab5f', { flatShading: true })); m.position.set(x, 5.3, z); m.castShadow = true; scene.add(m); }
for (const [x, z] of [[-21, 14], [21, 14], [-21, 36], [21, 36]]) planter(x, z);
function sbench(x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0.3, z); g.rotation.y = ry; scene.add(g); box(4.4, 0.25, 1.3, WOOD, 0, 1.5, 0, g); box(4.4, 1.3, 0.22, WOOD, 0, 2.4, -0.6, g); for (const dx of [-1.8, 1.8]) box(0.25, 1.5, 1.3, '#2b2d42', dx, 0.75, 0, g); return g; }
sbench(-18, 25, PI / 2); sbench(-18, 31, PI / 2); sbench(18, 31, -PI / 2);
for (const [x, z] of [[-23, 24], [23, 24]]) { cyl(0.3, 0.6, '#2b2d42', x, 0.9, z, scene, 10); cyl(0.16, 9.5, '#2b2d42', x, 5.3, z, scene, 10); box(1.0, 0.3, 1.0, '#2b2d42', x, 10.1, z); box(0.8, 0.22, 0.8, LAMP, x, 9.9, z); }
// hopscotch for Mochi
{ const hop = canvasTex(256, 512, (g) => { g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.fillStyle = '#ffffff'; g.font = '900 60px sans-serif'; g.textAlign = 'center'; [[64, 400], [64, 300], [0, 200], [128, 200], [64, 100], [0, 0], [128, 0]].forEach(([x, y], i) => { g.strokeRect(x + 6, y + 6, 116, 92); g.fillText(String(i + 1), x + 64, y + 72); }); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 8), new THREE.MeshStandardMaterial({ map: hop, transparent: true, color: '#ffb3d1' })); m.rotation.x = -PI / 2; m.rotation.z = PI / 2; m.position.set(10, 0.32, 33); scene.add(m); }
// the town hall closes the square to the south
{ const g = new THREE.Group(); g.position.set(0, 0, 47); scene.add(g); const ST2 = { fab: 'concrete', c: '#e9e2d0', bump: 1 };
  box(40, 15, 12, ST2, 0, 7.5, 0, g); box(42, 1.2, 13, '#c9bfa6', 0, 15.6, 0, g); box(14, 0.8, 4, '#c9bfa6', 0, 0.4, -7.6, g); box(14, 0.8, 2.6, '#c9bfa6', 0, 1.0, -6.9, g);
  for (const dx of [-6, -2, 2, 6]) cyl(0.7, 12, '#fffaf0', dx, 7.4, -7.4, g, 16); const pd = box(15, 1.2, 4.6, '#f4efe2', 0, 14, -7.4, g);
  const tri = new THREE.Shape(); tri.moveTo(-8, 0); tri.lineTo(8, 0); tri.lineTo(0, 3.6); tri.closePath(); const tm = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 4.6, bevelEnabled: false }), M('#f4efe2', { roughness: 0.9 })); tm.position.set(0, 14.6, -9.7); tm.castShadow = true; g.add(tm);
  box(4, 7, 0.3, { fab: 'planks', c: '#6b3f22', bump: 1.2 }, 0, 4.3, -6.1, g);
  for (const wx of [-16, -11, 11, 16]) for (const wy of [4.6, 10.6]) { box(3.4, 3.8, 0.3, WHITE, wx, wy, -6.05, g); box(2.8, 3.2, 0.2, WIN, wx, wy, -6.18, g); }
  const s = fitLabel('TOWN HALL', 10, 1.6, { bg: '#f4efe2', fg: '#3b3f55' }); s.position.set(0, 12.2, -9.75); s.rotation.y = PI; g.add(s); }
for (const [x, z, s] of [[-32, 46, 1.4], [32, 46, 1.3], [-40, 30, 1.2], [38, 28, 1.3], [-60, 40, 1.5], [60, 40, 1.4]]) tree(x, z, s);
{ const r = rng(77); for (let i = 0; i < 40; i++) pine(-100 + i * 5 + r() * 2, 62 + r() * 14, 1.1 + r() * 0.8, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
// the sandwich cart
const CART = new THREE.Group(); CART.position.set(13, 0.3, 19); CART.rotation.y = -PI / 2; scene.add(CART);
{ box(6, 3, 3, { fab: 'planks', c: '#ffd43b', bump: 1.2 }, 0, 2.4, 0, CART); box(6.4, 0.3, 3.4, WOOD, 0, 4.05, 0, CART); for (const dx of [-2.8, 2.8]) box(0.25, 4.6, 0.25, '#2b2d42', dx, 6.4, 1.4, CART);
  const aw = box(7, 0.35, 4, { fab: 'stripes', c: '#ffffff', c2: '#e03131', n: 3 }, 0, 8.8, 0.4, CART); aw.rotation.x = -0.18;
  for (const dx of [-2.2, 2.2]) { const w = cyl(0.8, 0.4, '#2b2d42', dx, 0.8, -1.6, CART, 16); w.rotation.x = PI / 2; }
  const s = fitLabel('SANDWICHES', 5.6, 1.1, { bg: '#ffffff', fg: '#e03131', border: '#e03131' }); s.position.set(0, 3.0, 1.52); CART.add(s);
  for (let i = 0; i < 3; i++) { const sw = new THREE.Group(); sw.position.set(-1.8 + i * 1.8, 4.5, 0.4); CART.add(sw); sw.add(at(rbox(1.4, 0.45, 0.6, '#e2a95b', 0.2), 0, 0, 0), at(rbox(1.5, 0.12, 0.66, '#5fbf4a', 0.04), 0, 0.02, 0)); } }
// ---------- the bell (a wooden belfry at the kerb, x = -13) ----------
const BX = -13, BZ = 13.6;
{ box(5.6, 0.7, 2.6, { fab: 'concrete', c: '#9a9da8', bump: 1 }, BX, 0.55, BZ); for (const dx of [-2.2, 2.2]) box(0.6, 11.6, 0.6, DARKWOOD, BX + dx, 6.7, BZ);
  box(5.4, 0.6, 0.8, DARKWOOD, BX, 11.9, BZ); for (const s of [-1, 1]) { const r = box(3.6, 0.3, 2.6, { fab: 'roof', c: '#7a4a3a', bump: 2 }, BX + s * 1.45, 13.3, BZ); r.rotation.z = -s * 0.62; }
  const tri = new THREE.Shape(); tri.moveTo(-2.7, 0); tri.lineTo(2.7, 0); tri.lineTo(0, 1.9); tri.closePath(); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), M('#5a3a22', { side: THREE.DoubleSide })); m.position.set(BX, 12.2, BZ + s * 0.45); scene.add(m); }
  const pl = sign('WHEN IT RINGS,\nFREEZE', 3.6, 1.5, { fg: '#1b1b22' }); pl.position.set(BX, 2.9, BZ - 1.05); pl.rotation.y = PI; scene.add(pl);
  for (const dx of [-2.2, 2.2]) { const b = box(0.9, 1.2, 0.9, DARKWOOD, BX + dx, 1.4, BZ); } }
const BELL = new THREE.Group(); BELL.position.set(BX, 11.4, BZ); scene.add(BELL);
{ const pts = [[0, 0.06], [0.4, 0.02], [0.66, -0.2], [0.76, -0.55], [0.8, -1.05], [0.9, -1.55], [1.1, -1.98], [1.36, -2.28], [1.44, -2.42], [1.3, -2.44]].map(([r, y]) => new THREE.Vector2(r, y));
  const bm = M('#c8902e', { metalness: 0.75, roughness: 0.32 }); const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), bm); b.material.side = THREE.DoubleSide; b.position.y = -0.1; b.castShadow = true; BELL.add(b);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.09, 8, 32), bm); lip.rotation.x = PI / 2; lip.position.y = -2.47; BELL.add(lip);
  box(0.36, 0.45, 0.36, '#2b2d42', 0, 0.12, 0, BELL); box(1.4, 0.3, 0.5, DARKWOOD, 0, 0.42, 0, BELL);
  const cl = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), M('#3a3d4d', { metalness: 0.6 })); cl.position.y = -2.25; BELL.add(cl); box(0.09, 1.9, 0.09, '#3a3d4d', 0, -1.25, 0, BELL); }
const ROPE = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 8), M('#e8d5a3', { roughness: 0.9 })); ROPE.castShadow = true; scene.add(ROPE);
// the rope hangs from the clapper down to a point (Grandma's hand, or its hook on the base)
function bellRope(p) { BELL.updateMatrixWorld(true); const a = new THREE.Vector3(0, -2.5, 0).applyMatrix4(BELL.matrixWorld), d = new THREE.Vector3().subVectors(p, a), len = d.length(); ROPE.visible = true; ROPE.position.copy(a).addScaledVector(d, 0.5); ROPE.scale.set(1, len, 1); ROPE.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
const HOOK = new THREE.Vector3(BX, 1.0, BZ - 0.2);
// a character's hand (end of the forearm), in world space
const handW = (c, side = 'aR') => { c.root.updateMatrixWorld(true); return new THREE.Vector3(0, -1.75, 0).applyMatrix4(c[side].el.matrixWorld); };
// ---------- Biscuit's lettuce patch (north side, between Milo's house and the bakery) ----------
{ box(8, 0.4, 6.4, { fab: 'concrete', c: '#6b4a2f', bump: 2 }, -8, 0.2, -16.6); const r = rng(12);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = -10.6 + i * 1.75, z = -14.6 - j * 1.9; for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45 + r() * 0.15, 0), M(k % 2 ? '#8fd16a' : '#6fbf4a', { flatShading: true })); m.position.set(x + (r() - 0.5) * 0.5, 0.75 + k * 0.08, z + (r() - 0.5) * 0.5); m.scale.y = 0.7; m.castShadow = true; scene.add(m); } }
  for (const x of [-12.3, -3.7]) for (let z = -13.4; z >= -19.8; z -= 0.7) box(0.3, 1.0, 0.12, WHITE, x, 0.5, z); box(0.12, 0.14, 6.6, WHITE, -12.3, 0.85, -16.6); box(0.12, 0.14, 6.6, WHITE, -3.7, 0.85, -16.6);
  const ps = sign("BISCUIT'S\nLETTUCE", 2.6, 1.4, { fg: '#2f7d4f' }); ps.position.set(-11.4, 2.6, -13.1); scene.add(ps); box(0.2, 2, 0.2, WOOD, -11.4, 1, -13.25); }
// ---------- Biscuit, Grandma's tortoise (length about 4.4, shell green with darker plates, a pink knitted scarf) ----------
const TORT = new THREE.Group(); scene.add(TORT); const TK = {};
{ const shellT = canvasTex(512, 256, (g) => { g.fillStyle = '#5f8f34'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#3d6420'; g.lineWidth = 10; g.fillStyle = '#6fa33c';
    for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) { const cx = i * 64 + (row % 2) * 32, cy = row * 64 + 20, R = 28; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + PI / 6; g.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); } g.closePath(); g.fill(); g.stroke(); } });
  const sh = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, PI / 2), new THREE.MeshStandardMaterial({ map: shellT, roughness: 0.6 })); sh.scale.set(1.55, 1.25, 2.05); sh.position.y = 0.75; sh.castShadow = true; TORT.add(sh);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.3, 28), M('#4a7228', { roughness: 0.7 })); rim.scale.set(1, 1, 2.12 / 1.62 * 1.0); rim.scale.z = 1.32; rim.position.y = 0.78; TORT.add(rim);
  const SK = { fab: 'fleece', c: '#9cb86a', bump: 1.2 };
  TK.neck = new THREE.Group(); TK.neck.position.set(0, 0.95, 1.95); TORT.add(TK.neck); TK.neck.add(at(rbox(0.75, 0.7, 1.0, SK, 0.3), 0, 0.1, 0.35));
  TK.head = new THREE.Group(); TK.head.position.set(0, 0.25, 0.95); TK.neck.add(TK.head); TK.head.add(at(rbox(1.0, 0.85, 1.05, SK, 0.4), 0, 0.15, 0.3));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), M('#15151c', { roughness: 0.3 })); e.position.set(s * 0.33, 0.38, 0.72); TK.head.add(e); const w = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M('#ffffff')); w.position.set(s * 0.31, 0.44, 0.85); TK.head.add(w); }
  TK.head.add(at(rbox(0.36, 0.05, 0.05, '#3d4a2a', 0.02), 0, -0.02, 0.83));
  const SC = { fab: 'knit', c: '#ff6f91' }; TK.neck.add(at(rbox(0.98, 0.34, 0.9, SC, 0.15), 0, 0.12, 0.5), at(rbox(0.46, 0.8, 0.1, SC, 0.04), 0.3, -0.3, 0.98, 0.15, 0, 0.12), at(rbox(0.48, 0.14, 0.12, { fab: 'knit', c: '#ffd43b' }, 0.03), 0.34, -0.72, 1.04, 0.15, 0, 0.12));
  TK.legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const g = new THREE.Group(); g.position.set(sx * 1.15, 0.75, sz * 1.25); TORT.add(g); g.add(at(rbox(0.6, 0.85, 0.66, SK, 0.25), 0, -0.32, 0)); return g; });
  TORT.add(at(rbox(0.25, 0.25, 0.5, SK, 0.1), 0, 0.6, -2.0, 0.4, 0, 0)); }
// t: walk phase (0..1 per step), look: head turn
function tortoise(x, z, ry = PI, ph = 0, o = {}) { TORT.visible = true; TORT.position.set(x, o.y ?? 0.12, z); TORT.rotation.set(0, ry, 0); TORT.scale.setScalar(o.s ?? 1);
  const k = sin(ph * TAU); TK.legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3 ? 1 : -1) * k * 0.35; }); TK.neck.rotation.set(o.nod ?? -0.05 + Math.abs(k) * 0.05, o.look ?? 0, 0); TK.neck.position.z = 1.95 + (o.out ?? 1) * 0.15; }
// walking that is mostly waiting: one step, a long pause, another step. Returns [distance, phase] after time t
function shuffle(t, step = 0.55, every = 2.4) { const n = Math.floor(t / every), u = Math.min(1, (t - n * every) / 0.9); return [(n + smooth(u)) * step, u < 1 ? u : 0]; }
// ---------- props held in the story ----------
const SANDW = new THREE.Group(); dash.body.add(SANDW);   // a big sub, along its own z axis (length 3.2)
{ SANDW.add(at(rbox(1.2, 0.3, 3.0, '#e2a95b', 0.14), 0, -0.16, 0), at(rbox(1.26, 0.08, 2.95, '#5fbf4a', 0.03), 0, 0.02, 0), at(rbox(1.2, 0.08, 2.8, '#e03131', 0.03), 0, 0.09, 0), at(rbox(1.24, 0.07, 2.9, '#ffd43b', 0.03), 0, 0.15, 0), at(rbox(1.2, 0.3, 3.0, '#eab56a', 0.14), 0, 0.33, 0)); }
const CAKE = new THREE.Group(); baker.body.add(CAKE);
{ cyl(1.15, 0.12, '#ffffff', 0, 0, 0, CAKE, 24); cyl(0.95, 0.75, M('#ffd1e3', { roughness: 0.5 }), 0, 0.44, 0, CAKE, 24); cyl(0.7, 0.55, M('#fff6e6', { roughness: 0.5 }), 0, 1.08, 0, CAKE, 24); const ch = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), M('#e03131', { roughness: 0.3 })); ch.position.y = 1.5; CAKE.add(ch); }
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
const DYNP = [POUF, ...CURT, TORT, BELL, ROPE];
[t1, mail, gran, milo, zara, dash, mom, mochi, baker, k1, k2, t2].forEach(registerColliders);
const _fd = FACEMAP.dash, _fg = FACEMAP.gran, _fm = FACEMAP.mail; FACEMAP.dash = (k) => k.startsWith('cool') ? k : _fd(k); FACEMAP.gran = (k) => k.startsWith('granny') ? k : _fg(k); FACEMAP.mail = (k) => k.startsWith('stache') ? k : _fm(k);
function oreset() { curtains(0); POUF.visible = false; KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); LETTER.visible = false; SUNM.opacity = 1; SUN1.visible = false;
  TORT.visible = false; SANDW.visible = false; CAKE.visible = false; BELL.rotation.set(0, 0, 0); bellRope(HOOK); }
