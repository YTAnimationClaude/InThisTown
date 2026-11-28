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
// the town hall closes the square to the south, up SIXTEEN steps (rise 0.5, run 1.1) on a stone podium
const STEP = { n: 16, rise: 0.5, run: 1.1, z0: 40.0, y0: 0.3, w: 16 };
const STEPZ1 = STEP.z0 + STEP.n * STEP.run, TOPY = STEP.y0 + STEP.n * STEP.rise;        // podium front z 57.6, top y 8.3
// floor height on the stairs at z (x inside the stair width), y of the square elsewhere
function stairY(z) { if (z < STEP.z0) return STEP.y0; if (z >= STEPZ1) return TOPY; return STEP.y0 + (Math.floor((z - STEP.z0) / STEP.run) + 1) * STEP.rise; }
const HALLST = { fab: 'concrete', c: '#e9e2d0', bump: 1 };
{ const sh = new THREE.Shape(); sh.moveTo(0, 0); for (let i = 0; i < STEP.n; i++) { sh.lineTo(i * STEP.run, (i + 1) * STEP.rise); sh.lineTo((i + 1) * STEP.run, (i + 1) * STEP.rise); } sh.lineTo(STEP.n * STEP.run, 0); sh.closePath();
  const sm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: STEP.w, bevelEnabled: false }), M('#e4dccb', { roughness: 0.85 })); sm.rotation.y = -PI / 2; sm.position.set(STEP.w / 2, STEP.y0, STEP.z0); sm.castShadow = sm.receiveShadow = true; scene.add(sm);
  // stone nosing strips on each tread edge (slightly proud of the riser and the tread, never coplanar)
  for (let i = 0; i < STEP.n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(STEP.w - 0.1, 0.14), new THREE.MeshStandardMaterial({ color: '#cfc5b0', roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.rotation.x = -PI / 2; m.position.set(0, STEP.y0 + (i + 1) * STEP.rise + 0.012, STEP.z0 + i * STEP.run + 0.07); m.receiveShadow = true; scene.add(m); }
  // sloped cheek walls with a cap on each side
  const ch = new THREE.Shape(); ch.moveTo(-0.6, 0); ch.lineTo(-0.6, 1.9); ch.lineTo(STEP.n * STEP.run, STEP.n * STEP.rise + 1.9); ch.lineTo(STEP.n * STEP.run, 0); ch.closePath();
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(ch, { depth: 1.0, bevelEnabled: false }), M('#d8cfba', { roughness: 0.85 })); m.rotation.y = -PI / 2; m.position.set(s * (STEP.w / 2 + 0.5) + 0.5, STEP.y0, STEP.z0); m.castShadow = m.receiveShadow = true; scene.add(m);
    const L = Math.hypot(STEP.n * STEP.run + 0.6, STEP.n * STEP.rise), cap = box(1.3, 0.3, L, '#f4efe2', s * (STEP.w / 2 + 0.5), STEP.y0 + 1.9 + STEP.n * STEP.rise / 2 + 0.1, STEP.z0 - 0.6 + (STEP.n * STEP.run + 0.6) / 2); cap.rotation.x = -Math.atan2(STEP.n * STEP.rise, STEP.n * STEP.run + 0.6);
    box(1.6, 3.2, 1.6, '#f4efe2', s * (STEP.w / 2 + 0.5), STEP.y0 + 1.6, STEP.z0 - 0.9); const urn = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), M('#37ab5f', { flatShading: true })); urn.position.set(s * (STEP.w / 2 + 0.5), STEP.y0 + 3.9, STEP.z0 - 0.9); urn.castShadow = true; scene.add(urn); }
  for (let i = 0; i < STEP.n; i++) { const zf = STEP.z0 + i * STEP.run, hh = (i + 1) * STEP.rise; const m = box(STEP.w, hh, STEPZ1 - zf, '#ffffff', 0, STEP.y0 + hh / 2, (zf + STEPZ1) / 2); m.visible = false; }
  box(44, TOPY - STEP.y0, 15, HALLST, 0, (TOPY + STEP.y0) / 2, STEPZ1 + 7.5);                                    // podium
  for (const s of [-1, 1]) box(13.4, 1.4, 0.8, '#f4efe2', s * (STEP.w / 2 + 1 + 6.7), TOPY + 0.7, STEPZ1 + 0.5);   // low parapet either side of the stairs
}
{ const g = new THREE.Group(); g.position.set(0, TOPY, STEPZ1 + 8.4); scene.add(g); const ST2 = HALLST;
  box(40, 15, 12, ST2, 0, 7.5, 0, g); box(42, 1.2, 13, '#c9bfa6', 0, 15.6, 0, g);
  for (const dx of [-6, -2, 2, 6]) { cyl(0.7, 12, '#fffaf0', dx, 7.4, -7.4, g, 16); box(1.8, 0.6, 1.8, '#f4efe2', dx, 0.3, -7.4, g); }
  box(15, 1.2, 4.6, '#f4efe2', 0, 14, -7.4, g);
  const tri = new THREE.Shape(); tri.moveTo(-8, 0); tri.lineTo(8, 0); tri.lineTo(0, 3.6); tri.closePath(); const tm = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 4.6, bevelEnabled: false }), M('#f4efe2', { roughness: 0.9 })); tm.position.set(0, 14.6, -9.7); tm.castShadow = true; g.add(tm);
  box(5, 8, 0.3, { fab: 'planks', c: '#6b3f22', bump: 1.2 }, 0, 4.0, -6.1, g); box(6, 0.6, 0.6, '#f4efe2', 0, 8.3, -6.2, g); for (const s of [-1, 1]) box(0.6, 8, 0.6, '#f4efe2', s * 2.8, 4.0, -6.2, g);
  for (const s of [-1, 1]) rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), s * 0.5, 4.0, -6.35, g, 0.12);
  for (const wx of [-16, -11, 11, 16]) for (const wy of [4.6, 10.6]) { box(3.4, 3.8, 0.3, WHITE, wx, wy, -6.05, g); box(2.8, 3.2, 0.2, WIN, wx, wy, -6.18, g); }
  const s = fitLabel('TOWN HALL', 10, 1.6, { bg: '#f4efe2', fg: '#3b3f55' }); s.position.set(0, 12.2, -9.75); s.rotation.y = PI; g.add(s); }
// the notice board at the foot of the stairs: the rule as everybody knows it
const NOTICE = new THREE.Group(); NOTICE.position.set(-12.2, 0.3, 37.6); NOTICE.rotation.y = 0.35; scene.add(NOTICE);
{ for (const dx of [-1.9, 1.9]) box(0.3, 5.2, 0.3, DARKWOOD, dx, 2.6, 0, NOTICE); box(4.6, 3.0, 0.3, DARKWOOD, 0, 4.0, 0, NOTICE);
  const l = fitLabel('ON TUESDAYS\nGROWN-UPS HOP', 4.1, 2.5, { bg: '#fffdf2', fg: '#c81e1e', border: '#c81e1e' }); l.position.set(0, 4.0, -0.16); l.rotation.y = PI; NOTICE.add(l); }
for (const [x, z, s] of [[-32, 46, 1.4], [32, 46, 1.3], [-40, 30, 1.2], [38, 28, 1.3], [-60, 40, 1.5], [60, 40, 1.4], [-30, 62, 1.5], [31, 63, 1.4]]) tree(x, z, s);
{ const r = rng(77); for (let i = 0; i < 40; i++) pine(-100 + i * 5 + r() * 2, 84 + r() * 14, 1.1 + r() * 0.8, r() > 0.5 ? '#1f6b45' : '#236f4c'); }

// ---------- inside the town hall (x 580..620, z -24..24, floor y = 0): the glass case in the middle, the founders on the wall ----------
const HI = { x: 600, x0: 580, x1: 620, z0: -24, z1: 24, h: 18 };
{ const fl = canvasTex(512, 512, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#e8dcc4' : '#6a4e3a'; g.fillRect(i * 64, j * 64, 64, 64); } });
  for (let x = HI.x0; x < HI.x1; x += 10) for (let z = HI.z0; z < HI.z1; z += 12) { const m = new THREE.Mesh(new THREE.BoxGeometry(10, 0.3, 12), new THREE.MeshStandardMaterial({ map: fl, roughness: 0.5 })); m.position.set(x + 5, -0.15, z + 6); m.receiveShadow = true; scene.add(m); }
  const carpet = canvasTex(128, 512, (g) => { g.fillStyle = '#9e1f2c'; g.fillRect(0, 0, 128, 512); g.fillStyle = '#e7c069'; g.fillRect(8, 0, 8, 512); g.fillRect(112, 0, 8, 512); });
  const cp = new THREE.Mesh(new THREE.PlaneGeometry(6, 44), new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.95 })); cp.rotation.x = -PI / 2; cp.position.set(HI.x, 0.03, 1); cp.receiveShadow = true; scene.add(cp);
  const WALLI = { fab: 'planks', c: '#e9dcc0', bump: 0.8 };
  box(40.6, HI.h, 0.6, WALLI, HI.x, HI.h / 2, HI.z1 + 0.3); box(0.6, HI.h, 48.6, WALLI, HI.x0 - 0.3, HI.h / 2, 0); box(0.6, HI.h, 48.6, WALLI, HI.x1 + 0.3, HI.h / 2, 0);
  // back wall (the entrance, z = -24) with a door gap 6 wide
  box(17.5, HI.h, 0.6, WALLI, HI.x0 + 8.75 - 0.3, HI.h / 2, HI.z0 - 0.3); box(17.5, HI.h, 0.6, WALLI, HI.x1 - 8.75 + 0.3, HI.h / 2, HI.z0 - 0.3); box(5.6, HI.h - 9, 0.6, WALLI, HI.x, 9 + (HI.h - 9) / 2, HI.z0 - 0.3);
  for (const s of [-1, 1]) box(0.5, 9.2, 0.9, '#6b3f22', HI.x + s * 2.95, 4.6, HI.z0 - 0.3); box(6.7, 0.5, 0.9, '#6b3f22', HI.x, 9.2, HI.z0 - 0.3);
  for (const s of [-1, 1]) { box(2.75, 8.9, 0.3, { fab: 'planks', c: '#6b3f22', bump: 1.2 }, HI.x + s * 1.4, 4.45, HI.z0 - 0.3); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), HI.x + s * 0.5, 4.4, HI.z0 + 0.0, scene, 0.12); }   // the double doors, shut
  const ceil = box(41, 0.6, 49, '#f4efe2', HI.x, HI.h + 0.3, 0); ceil.castShadow = false;
  box(40.4, 1.4, 0.4, '#a87a4e', HI.x, 1.0, HI.z1 - 0.2); box(0.4, 1.4, 48, '#a87a4e', HI.x0 + 0.2, 1.0, 0); box(0.4, 1.4, 48, '#a87a4e', HI.x1 - 0.2, 1.0, 0);   // skirting
  // tall frosted windows on both side walls
  for (const s of [-1, 1]) for (const wz of [-14, -4, 6, 16]) { box(0.3, 8.4, 4.0, WHITE, HI.x + s * 19.85, 9.5, wz); box(0.2, 7.8, 3.4, M('#f5fbff', { emissive: '#e8f4ff', emissiveIntensity: 0.9 }), HI.x + s * 19.7, 9.5, wz); }
  for (const s of [-1, 1]) for (const cz of [-12, 0, 12]) { cyl(0.8, HI.h, '#fffaf0', HI.x + s * 12, HI.h / 2, cz, scene, 20); box(2.2, 0.7, 2.2, '#efe6d2', HI.x + s * 12, 0.35, cz); box(2.2, 0.7, 2.2, '#efe6d2', HI.x + s * 12, HI.h - 0.35, cz); }
  // the founders: a big framed painting on the far wall
  const art = canvasTex(1024, 640, (g) => { const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#8fb7c9'); gr.addColorStop(0.7, '#d8c99a'); gr.addColorStop(1, '#7a8f4a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
    g.fillStyle = 'rgba(70,90,50,0.8)'; g.fillRect(0, 520, 1024, 120);
    [[260, '#5b3a22', '#2f4858', '#c68b5f', 'tall'], [512, '#7b4b8f', '#3a2f25', '#f0c9a5', 'bonnet'], [764, '#2f5d8a', '#2b2d42', '#e8b98f', 'beard']].forEach(([x, coat, hat, skin, k]) => {
      g.fillStyle = '#2b2d42'; g.fillRect(x - 70, 430, 60, 120); g.fillRect(x + 10, 430, 60, 120); g.fillStyle = coat; g.fillRect(x - 90, 250, 180, 190); g.fillRect(x - 130, 255, 40, 160); g.fillRect(x + 90, 255, 40, 160);
      g.fillStyle = skin; g.fillRect(x - 65, 130, 130, 120); g.fillStyle = '#1b1b22'; g.beginPath(); g.arc(x - 28, 180, 9, 0, 7); g.arc(x + 28, 180, 9, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#1b1b22'; g.beginPath(); g.arc(x, 205, 24, 0.2 * PI, 0.8 * PI); g.stroke();
      g.fillStyle = hat; if (k === 'tall') { g.fillRect(x - 90, 118, 180, 18); g.fillRect(x - 55, 40, 110, 80); } else if (k === 'bonnet') { g.beginPath(); g.ellipse(x, 140, 92, 52, 0, PI, 2 * PI); g.fill(); } else { g.fillRect(x - 70, 110, 140, 24); g.fillStyle = '#8a6a4a'; g.beginPath(); g.moveTo(x - 60, 215); g.lineTo(x + 60, 215); g.lineTo(x, 300); g.closePath(); g.fill(); } });
    g.strokeStyle = 'rgba(60,40,20,0.16)'; g.lineWidth = 2; const rr = rng(31); for (let i = 0; i < 18; i++) { g.beginPath(); g.moveTo(rr() * 1024, rr() * 640); g.lineTo(rr() * 1024, rr() * 640); g.stroke(); } });
  box(17.6, 11.6, 0.4, '#b8862e', HI.x, 10.6, HI.z1 - 0.25); const pm = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.MeshStandardMaterial({ map: art, roughness: 0.8 })); pm.rotation.y = PI; pm.position.set(HI.x, 10.6, HI.z1 - 0.47); scene.add(pm);
  const pl = fitLabel('THE FOUNDERS', 6, 0.9, { bg: '#b8862e', fg: '#2b1d0e' }); pl.rotation.y = PI; pl.position.set(HI.x, 3.9, HI.z1 - 0.47); scene.add(pl); box(6.4, 1.2, 0.3, '#8a6420', HI.x, 3.9, HI.z1 - 0.2);
  // two velvet-rope posts
  for (const dx of [-5.5, 5.5]) for (const dz of [-4.5, 4.5]) { cyl(0.22, 3, M('#d9a441', { metalness: 0.7, roughness: 0.3 }), HI.x + dx, 1.5, dz, scene, 12); cyl(0.6, 0.2, M('#d9a441', { metalness: 0.7, roughness: 0.3 }), HI.x + dx, 0.1, dz, scene, 16); }
}
const hallLight = new THREE.PointLight('#ffe7c2', 0, 70, 1.4); hallLight.position.set(HI.x, 15, -6); scene.add(hallLight);
// the case: a wooden plinth, the paper lying on a gently sloped bed (rises toward +z), a glass box in a brass frame
const CASE = { x: HI.x, z: 0, top: 2.4, w: 3.4, d: 3.9 };
const RULES = canvasTex(1000, 1300, (g) => { g.fillStyle = '#efdcb0'; g.fillRect(0, 0, 1000, 1300); const r = rng(9);
  for (let i = 0; i < 70; i++) { const x = r() * 1000, y = r() * 1300, s = 40 + r() * 160; const gr = g.createRadialGradient(x, y, 2, x, y, s); gr.addColorStop(0, 'rgba(150,100,40,0.18)'); gr.addColorStop(1, 'rgba(150,100,40,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, 2 * s, 2 * s); }
  g.strokeStyle = 'rgba(120,80,30,0.55)'; g.lineWidth = 10; g.strokeRect(28, 28, 944, 1244);
  const ink = '#5a3416'; g.fillStyle = ink; g.textAlign = 'center'; g.font = '900 112px Cap, sans-serif'; g.fillText('TOWN RULES', 500, 160); g.font = '900 44px Cap, sans-serif'; g.fillStyle = 'rgba(90,52,22,0.8)'; g.fillText('BY THE FOUNDERS, 1876', 500, 225);
  g.strokeStyle = 'rgba(90,52,22,0.32)'; g.lineWidth = 9; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const y = 300 + k * 46; g.beginPath(); g.moveTo(90, y); for (let x = 90; x < 760 + (k % 2) * 140; x += 26) g.lineTo(x + 13, y + (r() - 0.5) * 10); g.stroke(); }
  g.textAlign = 'left'; g.fillStyle = 'rgba(90,52,22,0.72)'; g.font = '900 58px Cap, sans-serif'; g.fillText('6. BE NICE TO THE DUCKS', 80, 540);
  g.fillStyle = ink; g.font = '900 80px Cap, sans-serif'; g.fillText('7. EVERY GROWN-UP', 80, 680); const hx = 80; g.fillText('MUST HOP', hx, 790); const w = g.measureText('MUST HOP').width;
  g.fillStyle = 'rgba(90,52,22,0.2)'; g.fillText('E', hx + w + 4, 790); const ew = g.measureText('E').width;
  const sm = g.createRadialGradient(hx + w + 4 + ew / 2, 762, 6, hx + w + 4 + ew / 2, 762, 70); sm.addColorStop(0, 'rgba(110,70,30,0.5)'); sm.addColorStop(0.6, 'rgba(120,80,35,0.36)'); sm.addColorStop(1, 'rgba(120,80,35,0)'); g.fillStyle = sm; g.beginPath(); g.ellipse(hx + w + 4 + ew / 2, 760, 84, 62, -0.3, 0, 7); g.fill();
  g.fillStyle = ink; g.fillText('ON TUESDAYS', hx, 900);
  g.fillStyle = '#3a1f0a'; g.font = '900 80px Cap, sans-serif'; g.fillText('8. KIDS TO BED', 80, 1060); g.fillText('AT SIX', 80, 1165); });
const RULEPOS = { smudge: [(80 + 375 + 30) / 1000, 760 / 1300], r7: [0.42, 0.6], r8: [0.3, 0.86], title: [0.5, 0.13] };   // texture spots (u, v from the top) for cameras
const CASEG = new THREE.Group(); CASEG.position.set(CASE.x, 0, CASE.z); scene.add(CASEG); const BED = 0.12;   // bed slope (rad)
{ box(CASE.w, CASE.top - 0.2, CASE.d, { fab: 'planks', c: '#5a3a22', bump: 1.4 }, 0, (CASE.top - 0.2) / 2, 0, CASEG); box(CASE.w + 0.4, 0.4, CASE.d + 0.4, '#7a4a2a', 0, CASE.top - 0.2, 0, CASEG); box(CASE.w + 0.3, 0.35, CASE.d + 0.3, '#3f2a18', 0, 0.18, 0, CASEG);
  const BEDG = new THREE.Group(); BEDG.position.set(0, CASE.top + 0.1, 0); BEDG.rotation.x = -BED; CASEG.add(BEDG); box(CASE.w - 0.3, 0.2, CASE.d - 0.3, { fab: 'knit', c: '#3d1f4f' }, 0, 0, 0, BEDG);
  const pp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.38), new THREE.MeshStandardMaterial({ map: RULES, roughness: 0.85 })); pp.rotation.set(-PI / 2, 0, PI); pp.position.set(0, 0.105, 0); BEDG.add(pp); CASEG.userData.paper = pp;
  const GL = new THREE.MeshPhysicalMaterial({ color: '#dff4ff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0, depthWrite: false }); const gb = new THREE.Mesh(new THREE.BoxGeometry(CASE.w - 0.12, 1.06, CASE.d - 0.12), GL); gb.position.set(0, CASE.top + 0.55, 0); gb.castShadow = false; CASEG.add(gb); CASEG.userData.glass = gb;
  const BR = M('#d9a441', { metalness: 0.75, roughness: 0.3 }), H2 = 1.1, yT = CASE.top + H2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.14, H2, 0.14, BR, sx * (CASE.w / 2 - 0.07), CASE.top + H2 / 2, sz * (CASE.d / 2 - 0.07), CASEG);
  for (const sz of [-1, 1]) box(CASE.w, 0.14, 0.14, BR, 0, yT - 0.07, sz * (CASE.d / 2 - 0.07), CASEG); for (const sx of [-1, 1]) box(0.14, 0.14, CASE.d - 0.28, BR, sx * (CASE.w / 2 - 0.07), yT - 0.07, 0, CASEG);
  const tag = fitLabel('PLEASE DO NOT TOUCH', 2.6, 0.38, { bg: '#d9a441', fg: '#2b1d0e' }); tag.position.set(0, CASE.top - 0.2, -(CASE.d / 2 + 0.23)); tag.rotation.y = PI; CASEG.add(tag); }
// world point on the paper for texture spot (u, v): u across 0..1 (x), v down 0..1 (from the far edge, +z, toward the viewer at -z)
function paperAt(u, v) { const p = new THREE.Vector3((u - 0.5) * 2.6, (0.5 - v) * 3.38, 0); CASEG.updateMatrixWorld(true); return p.applyMatrix4(CASEG.userData.paper.matrixWorld); }
MOODS.hall = { ...MOODS.inside, sky: MOODS.day.sky, fog: '#e9dcc0', far: 900, hs: '#fff1dc', hg: '#8a6a4a', hi: 2.3, sc: '#fff0d8', si: 1.4, win: '#f5fbff', wi: 0.9, li: 0.6, ex: 1.08 }; CLOUDCOL.hall = CLOUDCOL.inside;
// Mom's coffee mug (held by the handle in her right fist, kept upright; the coffee shows inside)
const MUG = new THREE.Group(); mom.aR.el.add(MUG); MUG.position.set(0, -1.78, 0);
{ const prof = [[0, 0], [0.36, 0], [0.4, 0.04], [0.42, 0.7], [0.36, 0.7], [0.34, 0.08], [0, 0.08]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), M('#ffffff', { roughness: 0.35, side: THREE.DoubleSide })); body.position.set(0, -0.3, 0.62); body.castShadow = true; MUG.add(body);
  const cof = new THREE.Mesh(new THREE.CircleGeometry(0.345, 40), M('#4a2a14', { roughness: 0.2 })); cof.rotation.x = -PI / 2; cof.position.set(0, -0.3 + 0.6, 0.62); MUG.add(cof);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.425, 0.418, 0.14, 48, 1, true), M('#2bb5a6')); band.position.set(0, -0.3 + 0.42, 0.62); MUG.add(band);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 24, PI), M('#ffffff', { roughness: 0.35 })); hd.rotation.set(0, PI / 2, -PI / 2); hd.position.set(0, -0.3 + 0.35, 0.22); MUG.add(hd); }
const _rq = new THREE.Quaternion(), _rq2 = new THREE.Quaternion();
function upright(o, c) { o.parent.updateWorldMatrix(true, false); o.parent.getWorldQuaternion(_rq); _rq2.setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.root.rotation.y); o.quaternion.copy(_rq.invert().multiply(_rq2)); }
// Grandma's doctor's note, a card held up in her right fist
const NOTE = new THREE.Group(); gran.aR.el.add(NOTE); NOTE.position.set(0, -1.75, 0);
{ const t = canvasTex(256, 320, (g) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#e03131'; g.fillRect(104, 40, 48, 140); g.fillRect(58, 86, 140, 48); g.fillStyle = '#6a7080'; for (let i = 0; i < 4; i++) g.fillRect(40, 214 + i * 24, 176 - (i % 2) * 50, 8); });
  const c = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.15, 0.03), [M('#fffdf2'), M('#fffdf2'), M('#fffdf2'), M('#fffdf2'), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), M('#fffdf2')]); c.position.set(0, 0.34, 0.2); NOTE.add(c); }

const BX = -13, BZ = 13.6;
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
const DYNP = [POUF, ...CURT, TORT, BELL, ROPE, CASEG];
[t1, mail, gran, milo, zara, dash, mom, mochi, baker, k1, k2, t2, mayor, t3, t4, t5].forEach(registerColliders);
const _fd = FACEMAP.dash, _fg = FACEMAP.gran, _fm = FACEMAP.mail; FACEMAP.dash = (k) => k.startsWith('cool') ? k : _fd(k); FACEMAP.gran = (k) => k.startsWith('granny') ? k : _fg(k); FACEMAP.mail = (k) => k.startsWith('stache') ? k : _fm(k);
function oreset() { curtains(0); POUF.visible = false; KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); LETTER.visible = false; SUNM.opacity = 1; SUN1.visible = false;
  TORT.visible = false; SANDW.visible = false; CAKE.visible = false; BELL.rotation.set(0, 0, 0); bellRope(HOOK); BELL.visible = false; ROPE.visible = false; MUG.visible = false; NOTE.visible = false; hallLight.intensity = 0; }
