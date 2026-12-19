// ====================== ONE SCREAM: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const GLOW = (c0 = 'rgba(255,255,240,1)', c1 = 'rgba(255,220,120,0.55)') => new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, c0); r.addColorStop(0.22, c0); r.addColorStop(0.4, c1); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false });
const noHit = (m) => { m.traverse(o => { o.userData.noCollide = true; }); return m; };
// ---------- Milo's living room: door frames that cover the wall edges, the window, curtains ----------
for (const s of [-1, 1]) box(0.7, 9.9, 1.0, WHITE, 391.5 + s * 2.6, 4.95, -8.1); box(6.0, 0.8, 1.0, WHITE, 391.5, 9.75, -8.1);
inDoor.position.x = 389.3; inDoor.scale.x = 4.4 / 4.8;
const WX0 = 398.5, WX1 = 409.5, WY0 = 3.3, WY1 = 9.3, WXC = 404;
for (const x of [WX0, WX1]) box(0.6, WY1 - WY0 + 0.6, 1.3, WHITE, x, (WY0 + WY1) / 2, -8.35); box(WX1 - WX0 + 1.4, 0.5, 1.7, WHITE, WXC, WY0 - 0.05, -8.3); box(WX1 - WX0 + 1.0, 0.6, 1.3, WHITE, WXC, WY1 + 0.1, -8.35);
{ const CL = { fab: 'planks', c: '#f6e7c8', bump: 1.5 }; const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.2, CL, (xa + xb) / 2, (ya + yb) / 2, -8.74);
  seg(394.4, WX0, -0.2, 23.4); seg(WX0, WX1, -0.2, WY0); seg(WX0, WX1, WY1, 23.4); seg(WX1, 420, -0.2, 23.4); seg(380, 388.6, -0.2, 23.4); seg(388.6, 394.4, 10.2, 23.4);
  const rf = box(44, 0.5, 6.6, { fab: 'roof', c: '#3f66b8', bump: 2.2 }, 400, 24.6, -11.9); rf.rotation.x = -0.45;
  box(WX1 - WX0 + 0.4, 0.6, 0.8, DARKWOOD, WXC, WY0 - 0.9, -9.2); for (let k = 0; k < 18; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), M(['#ff5d8f', '#ffd43b', '#ffffff'][k % 3])); b.position.set(WX0 + 0.5 + k * 0.6, WY0 - 0.5, -9.25); scene.add(b); } }
const BIRDH = new THREE.Group(); BIRDH.position.set(WXC + 9.5, 0, -13.2); scene.add(BIRDH); cyl(0.14, 5.2, '#5a3a22', 0, 2.35, 0, BIRDH, 8); box(1.5, 1.3, 1.3, { fab: 'planks', c: '#3f8fd6', bump: 1.2 }, 0, 5.6, 0, BIRDH);
for (const s of [-1, 1]) { const r = box(1.25, 0.16, 1.7, '#c0392b', s * 0.47, 6.55, 0, BIRDH); r.rotation.z = -s * 0.7; } { const h = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: '#15151c' })); h.rotation.y = PI; h.position.set(0, 5.75, -0.66); BIRDH.add(h); cyl(0.05, 0.5, '#5a3a22', 0, 5.2, -0.85, BIRDH, 6).rotation.x = PI / 2; }
const ROD = cyl(0.12, 13.4, '#5a3a22', WXC, WY1 + 1.0, -7.5, scene, 10); ROD.rotation.z = PI / 2;
const CURT = [-1, 1].map(s => { const m = rb(1, 6.9, 0.28, { fab: 'stripes', c: '#c8553d', c2: '#b84a34', n: 6 }, 0, WY1 + 0.9 - 3.45, -7.48, scene, 0.1); m.userData.s = s; return m; });
function curtains(k) { for (const m of CURT) { const w = lerp(1.5, 5.7, k); m.scale.x = w; m.position.x = WXC + m.userData.s * (6.2 - w / 2); } }   // k: 0 open .. 1 closed
// knitting for Grandma: needles and a growing scarf
const KNIT = new THREE.Group(); gran.body.add(KNIT); { const Y = { fab: 'knit', c: '#ff6f91' }; KNIT.add(at(rbox(1.0, 0.1, 1.3, Y, 0.04), 0, 0.57, 0.98), at(rbox(1.0, 1.15, 0.1, Y, 0.04), 0, 0.04, 1.66));
  const n1 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), -0.5, -0.9, 0.2, 0.3, 0, 0.6), n2 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), 0.5, -0.9, 0.2, 0.3, 0, -0.6); gran.aR.el.add(n1); gran.aL.el.add(n2); KNIT.userData.n = [n1, n2]; }
// ---------- the street outside the living-room window ----------
scene.traverse(m => { if (m.isMesh && m.material === OUTM) m.visible = false; });
{ const X = 391.5; box(200, 0.3, 90, TX.grass, 400, -0.4, -62); box(40, 0.3, 8.3, TX.grass, 418.5, -0.4, -12.85); box(8, 0.3, 8.3, TX.grass, 380.5, -0.4, -12.85);
  box(200, 0.3, 4.6, TX.walk, 400, -0.1, -19.1); box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -21.7); box(200, 0.12, 12, TX.asphalt, 400, -0.2, -28); for (let x = 303.5; x < 500; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, -0.13, -28).castShadow = false;
  for (const z of [-22.6, -33.4]) box(200, 0.02, 0.25, '#f1f1f1', 400, -0.13, z).castShadow = false;
  box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -34.3); box(200, 0.3, 4.2, TX.walk, 400, -0.1, -36.7); mailbox(X + 5.2, -18.2, '#ff8a1f'); lamp(X + 26, -20.4); lamp(X - 12, -20.4);
  for (const [hx, wall, roof, door] of [[X - 21, '#e9d8a6', '#5b4a8a', '#3f7d5a'], [X + 12.5, '#9fc5e8', '#4a5568', '#f4f1e8'], [X + 44, '#d9c2ef', '#7443e0', '#ffd43b']]) { const g = new THREE.Group(); g.position.set(hx, 0, -52); scene.add(g);
    box(18, 10, 12, { fab: 'planks', c: wall, bump: 1.5 }, 0, 5, 0, g); for (const s of [-1, 1]) { const r = box(12, 0.5, 14, { fab: 'roof', c: roof, bump: 2.2 }, s * 5, 12.9, 0, g); r.rotation.z = -s * 0.6; }
    { const sh = new THREE.Shape(); sh.moveTo(-9.2, 10); sh.lineTo(9.2, 10); sh.lineTo(0, 16.3); sh.closePath(); const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false }), M(wall, { roughness: 0.9 })); gb.position.z = -6; gb.castShadow = gb.receiveShadow = true; g.add(gb); }
    box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 3.2, 6.1, g); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 1.2, 3.1, 6.35, g, 0.12);
    for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, WIN, s * 5.4, 5.6, 6.18, g); } }
  for (const [x, z, s] of [[X - 34, -44, 1.3], [X - 4, -47, 1.2], [X + 28, -45, 1.3], [X + 58, -46, 1.2], [X - 10, -70, 1.5], [X + 26, -72, 1.4], [X + 60, -68, 1.5]]) tree(x, z, s);
  const r = rng(51); for (let i = 0; i < 46; i++) pine(X - 110 + i * 5 + r() * 2, -84 - r() * 16, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
const SUNM = GLOW(); const SUN1 = new THREE.Sprite(SUNM); SUN1.scale.setScalar(34); SUN1.position.set(431, 47, -160); scene.add(SUN1);
const V3w = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- story moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.aft = { ...MOODS.day, sky: skyTex([[0, '#2a6fd0'], [0.6, '#8cc4f2'], [1, '#ffe2b0']]), hs: '#ffe2bd', sc: '#ffd59a', si: 3.3, fog: '#f2dcc0' }; CLOUDCOL.aft = ['#fff0dc', 1];
MOODS.night = { ...MOODS.night, hi: 1.15, si: 1.4 };
MOODS.millin = { ...MOODS.aft, hs: '#d9c2a0', hg: '#3a2c20', hi: 0.55, si: 2.2, ex: 1.08 }; CLOUDCOL.millin = CLOUDCOL.aft;           // inside the old mill: dim, warm shafts
MOODS.bed = { ...MOODS.night, hs: '#6f8fe0', hg: '#141a2c', hi: 0.85, sc: '#a9c0ff', si: 1.6, ex: 1.1 }; CLOUDCOL.bed = CLOUDCOL.night;   // the bedroom at night, moonlight through the window
const NFILL = new THREE.PointLight('#c4d2ff', 0, 70, 1.0); scene.add(NFILL);

// ====================== THE OLD MILL at the edge of the woods (x 632..648, z -6..6; floor top y 0.4; the pit under it down to y -10) ======================
const MX = 640, MFY = 0.4, PITY = -10;
const OLDW = { fab: 'planks', c: '#86735e', bump: 2.0 }, OLDW2 = { fab: 'planks', c: '#6e5c4a', bump: 2.0 }, STONEW = { fab: 'brick', c: '#70747c', bump: 2.2 }, MUD = { fab: 'concrete', c: '#4a3a2a', bump: 2.5 };
// the field (grass with a hole for the mill and a trench for the mill race on its east side)
for (const [w, d, x, z] of [[112, 260, 576, -20], [16.6, 104, 640.3, 58], [16.6, 144, 640.3, -78], [110, 260, 707.4, -20]]) box(w, 0.4, d, TX.grass, x, -0.2, z);
{ box(4.6, 0.4, 260, '#2a2f36', 650.5, -7.2, -20); for (const x of [648.4, 652.6]) box(0.4, 7.2, 260, STONEW, x, -3.6, -20);                     // the race: a stone trench
  const wm = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 260), M('#2d5e7a', { roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.88 })); wm.rotation.x = -PI / 2; wm.position.set(650.5, -4.6, -20); scene.add(wm); }
// tall grass tufts and wild flowers over the field
{ const n = 2600, tf = new THREE.InstancedMesh(new THREE.ConeGeometry(0.18, 1.1, 4), M('#4cb84f', { roughness: 0.9 }), n); const r = rng(91), m = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let k = 0;
  while (k < n) { const x = 560 + r() * 170, z = -28 + r() * 110; if (x > 629 && x < 655 && z > -9 && z < 12) continue; const s = 0.5 + r() * 0.7; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.4, r() * 6, (r() - 0.5) * 0.4)); m.compose(V3w(x, 0.45 * s, z), q, V3w(s, s, s)); tf.setMatrixAt(k, m); col.setHSL(0.27 + r() * 0.06, 0.5, 0.3 + r() * 0.2); tf.setColorAt(k, col); k++; }
  tf.receiveShadow = true; scene.add(tf); const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.22, 0), M('#ffffff'), 500); for (let i = 0; i < 500; i++) { const x = 560 + r() * 170, z = -20 + r() * 100; if (x > 629 && x < 655 && z > -9 && z < 12) { m.makeTranslation(0, -5, 0); fl.setMatrixAt(i, m); continue; } m.makeTranslation(x, 0.7, z); fl.setMatrixAt(i, m); fl.setColorAt(i, col.set(['#ffd43b', '#ffffff', '#ff8fc0', '#b39dff'][i % 4])); } scene.add(fl); }
// the woods behind the mill
{ const r = rng(301); for (let i = 0; i < 90; i++) { const x = 560 + r() * 180, z = -22 - r() * 60; if (x > 626 && x < 656 && z > -30) continue; pine(x, z, 1.1 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#195a3a'); }
  for (let i = 0; i < 12; i++) tree(565 + r() * 170, 30 + r() * 60, 1.1 + r() * 0.4); }
// walls: weathered planks above ground, stone in the pit; door on the south side (x 633..639), a window on the south side (x 643..646), a window on the west side
{ const wall = (w, h, d, x, y, z, m = OLDW) => box(w, h, d, m, x, y, z);
  // pit (stone, inside the footprint, y -10..0)
  wall(16, 10, 0.5, MX, -5, -5.75, STONEW); wall(16, 10, 0.5, MX, -5, 5.75, STONEW); wall(0.5, 10, 11, 632.25, -5, 0, STONEW); wall(0.5, 10, 11, 647.75, -5, 0, STONEW); box(15, 0.4, 11, MUD, MX, PITY - 0.2, 0);
  const pw = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), M('#1f3a4a', { roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.8 })); pw.rotation.x = -PI / 2; pw.position.set(MX + 1.5, PITY + 0.12, -0.5); scene.add(pw);
  // above ground: south wall with the door and window openings
  wall(1.0, 10.4, 0.5, 632.5, 5.0, 5.75); wall(4.0, 10.4, 0.5, 641.0, 5.0, 5.75); wall(1.5, 10.4, 0.5, 647.25, 5.0, 5.75); wall(6.0, 3.2, 0.5, 636, 8.6, 5.75); wall(3.0, 3.6, 0.5, 644.5, 2.0, 5.75); wall(3.0, 3.6, 0.5, 644.5, 8.4, 5.75);
  wall(16, 10.4, 0.5, MX, 5.0, -5.75);                                                                                       // north
  wall(0.5, 10.4, 4.0, 632.25, 5.0, -3.75); wall(0.5, 10.4, 4.0, 632.25, 5.0, 3.75); wall(0.5, 3.6, 3.5, 632.25, 2.0, 0); wall(0.5, 3.6, 3.5, 632.25, 8.4, 0);   // west, window 3.8..6.6
  wall(0.5, 10.4, 11, 647.75, 5.0, 0);                                                                                     // east (the wheel side)
  // corner posts and a crooked frame around the door, covering the wall ends
  for (const [x, z] of [[631.95, 5.95], [648.05, 5.95], [631.95, -5.95], [648.05, -5.95]]) box(0.9, 11.2, 0.9, OLDW2, x, 4.8, z);
  for (const x of [632.7, 639.3]) box(0.7, 7.4, 0.9, OLDW2, x, 3.6, 5.85); box(7.4, 0.7, 0.9, OLDW2, 636, 7.2, 5.85);
  box(6.6, MFY, 5.35, OLDW, 636, MFY / 2, 8.175);                                                                           // a plank deck in front of the door, level with the floor
  for (const x of [642.7, 646.3]) box(0.5, 3.6, 0.8, OLDW2, x, 5.2, 5.85); box(4.1, 0.45, 0.8, OLDW2, 644.5, 3.6, 5.85); box(4.1, 0.45, 0.8, OLDW2, 644.5, 6.8, 5.85);
  for (const z of [-1.95, 1.95]) box(0.8, 3.6, 0.5, OLDW2, 632.15, 5.2, z); box(0.8, 0.45, 4.4, OLDW2, 632.15, 3.6, 0); box(0.8, 0.45, 4.4, OLDW2, 632.15, 6.8, 0);
  box(4.1, 0.2, 0.2, OLDW2, 644.5, 5.2, 5.9).rotation.z = 0.6;                                                              // a broken cross bar in the window
  // gable ends and the roof (two slopes; a few boards missing on the south slope let the light in)
  for (const x of [632.25, 647.75]) { const sh = new THREE.Shape(); sh.moveTo(-6, 0); sh.lineTo(6, 0); sh.lineTo(0, 5); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }), fabricMat(OLDW, 3, 2)); m.rotation.y = PI / 2; m.position.set(x - 0.25, 10.2, 0); m.castShadow = m.receiveShadow = true; scene.add(m); }
  const sl = Math.hypot(6.6, 5.2), ang = Math.atan2(5.2, 6.6), RF = { fab: 'roof', c: '#5d5048', bump: 2.4 };
  { const r = box(17.6, 0.4, sl + 0.4, RF, MX, 10.2 + 2.6, -3.3); r.rotation.x = -ang; }
  for (const [x0, x1] of [[631.2, 636.4], [638.0, 641.6], [643.2, 648.8]]) { const r = box(x1 - x0, 0.4, sl + 0.4, RF, (x0 + x1) / 2, 10.2 + 2.6, 3.3); r.rotation.x = ang; }   // gaps at x 636.4..638.0 and 641.6..643.2
  for (const [x, z] of [[637.2, 3.3], [642.4, 3.3]]) { const r = box(1.6, 0.4, 1.4, RF, x, 10.2 + 2.6 - 1.7, z + 2.15); r.rotation.x = ang; }                    // the gaps only open near the ridge
  box(18, 0.5, 0.6, OLDW2, MX, 15.4, 0);
  // the floor: planks running north-south, broken through in the middle (x 637.3..643.7, z about -2.3..2.0); no boards hang into the hole (the ladder, Milo's arm and the climbers need the room)
  const r = rng(77); for (let x = 632.75; x < 647.4; x += 1.0) { const inHole = x > 637.3 && x < 643.7, m = r() > 0.5 ? OLDW : OLDW2;
    if (!inHole) { box(0.94, 0.36, 11.0, m, x, MFY - 0.18, 0); continue; }
    const za = -2.3 + (r() - 0.5) * 0.5, zb = 2.2 + (r() - 0.5) * 0.4; box(0.94, 0.36, za + 5.5, m, x, MFY - 0.18, (-5.5 + za) / 2); box(0.94, 0.36, 5.5 - zb, m, x, MFY - 0.18, (zb + 5.5) / 2);
    const clr = false; if (r() > 0.4 && clr) { const b = box(0.9, 0.3, 1.3, m, x, MFY - 0.75, za + 0.45); b.rotation.x = 0.9; } if (r() > 0.5 && clr) { const b = box(0.9, 0.3, 1.1, m, x, MFY - 0.65, zb - 0.4); b.rotation.x = -0.8; } }
  for (const z of [-4.2, 4.0]) box(15, 0.6, 0.6, OLDW2, MX, -0.3, z);                                                             // joists
  // the old gear on the axle from the water wheel, in the pit
  const ax = cyl(0.45, 4.6, OLDW2, 645.9, -3.0, 0, scene, 12); ax.rotation.z = PI / 2;
  const gear = new THREE.Group(); gear.position.set(645.6, -3.0, 0); scene.add(gear); { const w = cyl(2.0, 0.6, OLDW2, 0, 0, 0, gear, 20); w.rotation.z = PI / 2; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; const t = box(0.6, 0.6, 0.5, OLDW, 0, Math.cos(a) * 2.2, Math.sin(a) * 2.2, gear); t.rotation.x = -a; } }
  // junk on the floor: sacks, a crate, an old grindstone
  for (const [x, z, ry] of [[645.4, -4.2, 0.3], [646.2, -2.6, -0.2], [634.4, -4.3, 0.1]]) rb(1.4, 1.3, 1.0, { fab: 'knit', c: '#c2a878' }, x, MFY + 0.65, z, scene, 0.35, 0, ry, 0);
  box(2.0, 1.6, 2.0, OLDW2, 646.0, MFY + 0.8, 4.0); { const gs = cyl(1.6, 0.7, '#8d8f96', 634.6, MFY + 0.35, 2.8, scene, 24); }
  // cobwebs in the corners (thin pale triangles)
  const webM = new THREE.MeshBasicMaterial({ color: '#e8e8f0', transparent: true, opacity: 0.35, side: THREE.DoubleSide });
  for (const [x, y, z, ry] of [[632.6, 9.6, -5.4, PI / 4], [647.4, 9.6, -5.4, -PI / 4], [647.4, 9.6, 5.4, -3 * PI / 4]]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.6, 0); sh.lineTo(0, -1.6); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), webM); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); }
}
const PATCH = new THREE.Group(); scene.add(PATCH); { const r = rng(12); for (let x = 637.75; x < 643.7; x += 1.0) box(0.94, 0.34, 5.2, r() > 0.5 ? OLDW : OLDW2, x, MFY - 0.17, -0.15, PATCH); } noHit(PATCH); PATCH.visible = false;
const EDGEP = new THREE.Group(); EDGEP.position.set(639.75, MFY - 0.17, 2.95); scene.add(EDGEP); for (let k = 0; k < 3; k++) { const p = box(0.92, 0.3, 1.8, k % 2 ? OLDW2 : OLDW, k * 1.0, 0, 0, EDGEP); p.userData.k = k; } noHit(EDGEP); EDGEP.visible = false;
function sag(k) { EDGEP.visible = true; EDGEP.children.forEach((p, i) => { p.rotation.x = k * (0.05 + 0.03 * i) * (1 + 0.2 * sin(i * 7)); p.position.y = -k * 0.06; }); }
// the water wheel in the race, turned by nothing for years
const WHEEL = new THREE.Group(); WHEEL.position.set(650.5, -1.4, -0.5); scene.add(WHEEL);
{ for (const s of [-0.75, 0.75]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.22, 8, 36), fabricMat(OLDW2, 3, 1)); rim.rotation.y = PI / 2; rim.position.x = s; rim.castShadow = true; WHEEL.add(rim); }
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; const p = box(1.7, 1.2, 0.18, OLDW, 0, Math.cos(a) * 4.3, Math.sin(a) * 4.3, WHEEL); p.rotation.x = -a; }
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; const sp = box(0.24, 8.6, 0.24, OLDW2, 0.75, 0, 0, WHEEL); sp.rotation.x = a; const sp2 = sp.clone(); sp2.position.x = -0.75; WHEEL.add(sp2); }
  const hub = cyl(0.7, 2.0, OLDW2, 0, 0, 0, WHEEL, 14); hub.rotation.z = PI / 2; }
// signs: the mill's own faded name, and the warning everybody knows
{ const s = label('OLD MILL', 6.4, 1.3, { bg: '#d9c9a3', fg: '#5a3a22', border: '#5a3a22' }); s.position.set(640.5, 9.0, 6.03); scene.add(s);
  const W1 = new THREE.Group(); W1.position.set(628.6, 0, 9.4); W1.rotation.y = 0.35; scene.add(W1); box(0.35, 4.6, 0.35, OLDW2, 0, 2.3, -0.1, W1);
  const s2 = sign('KEEP OUT\nROTTEN FLOOR', 4.2, 2.4); s2.position.set(0, 4.7, 0.18); W1.add(s2); }
// the door, hanging open on one hinge
const MDOOR = new THREE.Group(); MDOOR.position.set(633.15, MFY + 0.05, 6.4); MDOOR.rotation.y = -1.55; scene.add(MDOOR); box(3.6, 6.8, 0.25, OLDW2, 1.8, 3.4, 0, MDOOR).rotation.z = -0.03;
// light inside: warm shafts from the roof gaps and the window, a cold glow down in the pit
const MILL_L = new THREE.PointLight('#ffd9a0', 0, 34, 1.3); MILL_L.position.set(640, 8.5, 1.5); scene.add(MILL_L);
const PIT_L = new THREE.PointLight('#7fa8d8', 0, 16, 1.3); PIT_L.position.set(641, -4.5, 0.5); scene.add(PIT_L);
const SHAFTM = new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.11, depthWrite: false, side: THREE.DoubleSide, fog: false });
const SHAFTS = []; for (const [x, z] of [[637.2, 3.4], [642.4, 3.4]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.4, 13.5, 12, 1, true), SHAFTM); m.position.set(x, 6.4, z - 1.6); m.rotation.x = -0.25; scene.add(noHit(m)); SHAFTS.push(m); }

// ====================== MILO'S BEDROOM at night (x 890..910, z -8..14, y 0..12); the garden and the woods outside its window (x > 910) ======================
const BX0 = 890, BX1 = 910, BZ0 = -8, BZ1 = 14, BH = 12, BWZ = -3, BWY0 = 3.4, BWY1 = 8.6, BWZ0 = -5.4, BWZ1 = -0.6;   // window in the east wall, z -5.4..-0.6
const BDZ0 = 2.5, BDZ1 = 7.0;                                                                                                   // door in the west wall
{ const WP = { fab: 'stripes', c: '#3e5a8a', c2: '#45639a', n: 1, ratio: 0.5 }, SIDING = { fab: 'planks', c: '#f6e7c8', bump: 1.5 }, FL = { fab: 'planks', c: '#8a5e3c', bump: 1.6 };
  box(BX1 - BX0 + 1.4, 0.4, BZ1 - BZ0 + 1.4, FL, (BX0 + BX1) / 2, -0.2, (BZ0 + BZ1) / 2); box(BX1 - BX0 + 1.4, 0.4, BZ1 - BZ0 + 1.4, '#e8e4dc', (BX0 + BX1) / 2, BH + 0.2, (BZ0 + BZ1) / 2);
  const cz = (BZ0 + BZ1) / 2, D = BZ1 - BZ0;
  box(BX1 - BX0 + 1.4, BH, 0.5, WP, (BX0 + BX1) / 2, BH / 2, BZ0 - 0.25); box(BX1 - BX0 + 1.4, BH, 0.5, WP, (BX0 + BX1) / 2, BH / 2, BZ1 + 0.25);
  // east wall with the window opening
  box(0.5, BH, BWZ0 - BZ0 + 0.7, WP, BX1 + 0.25, BH / 2, (BZ0 - 0.7 + BWZ0) / 2); box(0.5, BH, BZ1 + 0.7 - BWZ1, WP, BX1 + 0.25, BH / 2, (BWZ1 + BZ1 + 0.7) / 2);
  box(0.5, BWY0, BWZ1 - BWZ0, WP, BX1 + 0.25, BWY0 / 2, BWZ); box(0.5, BH - BWY1, BWZ1 - BWZ0, WP, BX1 + 0.25, (BWY1 + BH) / 2, BWZ);
  // west wall with the door opening; the hall behind it
  box(0.5, BH, BDZ0 - BZ0 + 0.7, WP, BX0 - 0.25, BH / 2, (BZ0 - 0.7 + BDZ0) / 2); box(0.5, BH, BZ1 + 0.7 - BDZ1, WP, BX0 - 0.25, BH / 2, (BDZ1 + BZ1 + 0.7) / 2); box(0.5, BH - 8.6, BDZ1 - BDZ0, WP, BX0 - 0.25, (8.6 + BH) / 2, (BDZ0 + BDZ1) / 2);
  for (const z of [BDZ0 - 0.2, BDZ1 + 0.2]) box(0.9, 8.8, 0.5, WHITE, BX0 - 0.2, 4.4, z); box(0.9, 0.5, BDZ1 - BDZ0 + 0.9, WHITE, BX0 - 0.2, 8.8, (BDZ0 + BDZ1) / 2);
  box(8, 0.4, 12, FL, BX0 - 4.5, -0.2, (BDZ0 + BDZ1) / 2); box(8, BH, 0.4, '#d9c9a3', BX0 - 4.5, BH / 2, BDZ0 - 3); box(8, BH, 0.4, '#d9c9a3', BX0 - 4.5, BH / 2, BDZ1 + 3); box(0.4, BH, 12, '#d9c9a3', BX0 - 8.5, BH / 2, (BDZ0 + BDZ1) / 2);
  // window frame (encloses the wall edges), sill, mullions, glass
  for (const z of [BWZ0 - 0.15, BWZ1 + 0.15]) box(1.0, BWY1 - BWY0 + 0.9, 0.45, WHITE, BX1 + 0.2, (BWY0 + BWY1) / 2, z); for (const y of [BWY0 - 0.2, BWY1 + 0.2]) box(1.0, 0.45, BWZ1 - BWZ0 + 0.75, WHITE, BX1 + 0.2, y, BWZ);
  box(1.6, 0.25, BWZ1 - BWZ0 + 1.2, WHITE, BX1 - 0.25, BWY0 - 0.5, BWZ); box(0.18, BWY1 - BWY0, 0.18, WHITE, BX1 + 0.3, (BWY0 + BWY1) / 2, BWZ); box(0.18, 0.18, BWZ1 - BWZ0, WHITE, BX1 + 0.3, (BWY0 + BWY1) / 2 + 0.3, BWZ);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(BWZ1 - BWZ0, BWY1 - BWY0), new THREE.MeshStandardMaterial({ color: '#9fb6e0', roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.12, depthWrite: false })); gl.rotation.y = -PI / 2; gl.position.set(BX1 + 0.42, (BWY0 + BWY1) / 2, BWZ); scene.add(noHit(gl));
  // outside: siding on the walls, a roof, the garden, a fence, then the woods
  for (const [za, zb] of [[BZ0 - 0.8, BWZ0 - 0.6], [BWZ1 + 0.6, BZ1 + 0.8]]) box(0.3, BH + 0.4, zb - za, SIDING, BX1 + 0.65, BH / 2, (za + zb) / 2); box(0.3, BWY0 - 0.65, BWZ1 - BWZ0 + 1.2, SIDING, BX1 + 0.65, (BWY0 - 0.65) / 2, BWZ); box(0.3, BH + 0.4 - BWY1 - 0.65, BWZ1 - BWZ0 + 1.2, SIDING, BX1 + 0.65, (BWY1 + 0.65 + BH + 0.4) / 2, BWZ);
  const rf = box(9, 0.5, D + 3, { fab: 'roof', c: '#3f66b8', bump: 2.2 }, BX1 - 2.2, BH + 2.4, cz); rf.rotation.z = -0.55;
  box(120, 0.4, 160, TX.grass, BX1 + 60, -0.25, cz); box(1.2, 0.5, 14, DARKWOOD, BX1 + 1.4, 0.25, BWZ);                          // the lawn; a flower bed under the window
  for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 0), M(['#7a5aa8', '#4a6aa8', '#e8e8f0'][k % 3])); b.position.set(BX1 + 1.4, 0.8, BWZ - 6 + k * 1.3); scene.add(b); }
  { const m = new THREE.Matrix4(), ps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 1.9, 0.42), M('#f4f1e8', { roughness: 0.8 }), 115); ps.castShadow = true; for (let i = 0; i < 115; i++) { m.makeTranslation(BX1 + 22, 0.95, -40 + i * 0.7); ps.setMatrixAt(i, m); } scene.add(ps); } box(0.12, 0.16, 80, WHITE, BX1 + 22.08, 1.5, 0); box(0.12, 0.16, 80, WHITE, BX1 + 22.08, 0.7, 0);
  const r = rng(411); for (let i = 0; i < 70; i++) { const x = BX1 + 26 + r() * 60, z = -50 + r() * 100; pine(x, z, 1.2 + r() * 0.9, r() > 0.5 ? '#173f30' : '#1d4a38'); }
  tree(BX1 + 11, 24, 1.3); tree(BX1 + 16, -22, 1.4);
  // furniture: the bed (head at the north wall), a night table, a shelf, a rug, posters
  const BED = { fab: 'planks', c: '#c2803f', bump: 1.2 }; box(4.6, 1.4, 8.4, BED, 902.5, 0.7, -3.6); box(4.6, 4.2, 0.4, BED, 902.5, 2.1, -7.6); box(4.6, 2.4, 0.4, BED, 902.5, 1.2, 0.4);
  rb(4.2, 0.9, 7.6, { fab: 'fleece', c: '#f4f1e8' }, 902.5, 1.85, -3.6, scene, 0.25);                                              // mattress, top at y 2.3
  box(2.0, 2.6, 2.0, BED, 898.6, 1.3, -6.4); rb(0.9, 0.2, 0.9, '#2b2d42', 898.6, 2.7, -6.4, scene, 0.05); cyl(0.12, 1.2, '#2b2d42', 898.6, 3.3, -6.4, scene, 8); cyl(0.7, 0.8, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 0.05 }), 898.6, 4.2, -6.4, scene, 16, 0.4);
  box(5, 0.3, 1.2, BED, 895, 7.4, -7.3); for (const [x, c, h] of [[893.2, '#e03131', 1.4], [893.9, '#2a74f0', 1.2], [894.5, '#ffd43b', 1.5], [895.2, '#2f9d55', 1.3]]) box(0.5, h, 1.0, c, x, 7.55 + h / 2, -7.3);
  rb(1.0, 1.0, 1.0, '#ff8a1f', 896.6, 8.05, -7.3, scene, 0.3);
  const rug = canvasTex(512, 256, (g) => { g.fillStyle = '#2f5d8a'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#ffd43b'; g.lineWidth = 10; g.strokeRect(18, 18, 476, 220); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#ffd43b' : '#ff8a1f'; g.beginPath(); g.arc(60 + i * 49, 128, 14, 0, 7); g.fill(); } });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(6, 10), new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95 })); rm.rotation.x = -PI / 2; rm.position.set(905.6, 0.03, 0); rm.receiveShadow = true; scene.add(rm);
  const pst = (txt, w, h, bg, fg, x, y) => { const p = label(txt, w, h, { bg, fg, border: fg }); p.position.set(x, y, BZ0 + 0.03); scene.add(p); };
  pst('ROCKET\nCLUB', 2.6, 3.0, '#1b1b22', '#ffd43b', 907.0, 7.0); pst('GG', 2.2, 2.2, '#ff8a1f', '#ffffff', 894.0, 4.0); }
const BDOOR = new THREE.Group(); BDOOR.position.set(BX0 - 0.1, 0, BDZ0); scene.add(BDOOR); box(0.3, 8.4, BDZ1 - BDZ0 - 0.1, { fab: 'planks', c: '#f4f1e8', bump: 1.2 }, 0, 4.2, (BDZ1 - BDZ0) / 2, BDOOR); rb(0.36, 0.36, 0.36, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 0.3, 4.1, BDZ1 - BDZ0 - 0.6, BDOOR, 0.15);
const HALL_L = new THREE.PointLight('#ffc27a', 0, 30, 1.4); HALL_L.position.set(BX0 - 4.5, 7, (BDZ0 + BDZ1) / 2); scene.add(HALL_L);
const MOON_L = new THREE.PointLight('#a9c0ff', 0, 40, 1.2); MOON_L.position.set(BX1 + 6, 9, BWZ); scene.add(MOON_L);
// the blanket over Milo in bed (a soft slab above his legs and body)
const BLANKET = rb(4.4, 1.0, 5.4, { fab: 'knit', c: '#d9483b' }, 902.5, 3.2, -1.7, scene, 0.3); BLANKET.visible = false; noHit(BLANKET);   // a thick duvet: Milo lies under it
const PILLOW_BED = rb(3.0, 0.6, 1.6, { fab: 'fleece', c: '#ffffff' }, 902.5, 2.55, -6.4, scene, 0.28);

// ---------- the thing in the garden: very tall, very thin, dark; it bends to the window and taps ----------
const THINGM = M('#0a0d16', { roughness: 1 }), THING = new THREE.Group(); scene.add(THING);
const TH = {}, THL = { leg: 8, torso: 5.4, sh: 5.0, up: 3.6, fore: 3.2, fing: 1.2 }; { const g = THING; for (const x of [-0.55, 0.55]) box(0.5, THL.leg, 0.5, THINGM, x, THL.leg / 2, 0, g);
  TH.body = new THREE.Group(); TH.body.position.set(0, THL.leg, 0); g.add(TH.body); box(1.5, THL.torso, 0.75, THINGM, 0, THL.torso / 2, 0, TH.body);
  TH.head = new THREE.Group(); TH.head.position.set(0, THL.torso + 0.15, 0); TH.body.add(TH.head); rb(1.0, 1.45, 0.95, THINGM, 0, 0.72, 0, TH.head, 0.35);
  const eyeM = new THREE.MeshBasicMaterial({ color: '#dfe6ff', fog: false }); TH.eyes = []; for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), eyeM); e.position.set(s * 0.22, 0.85, 0.48); TH.head.add(e); TH.eyes.push(e); }
  TH.arms = [-1, 1].map(s => { const sh = new THREE.Group(); sh.position.set(s * 0.95, THL.sh, 0); TH.body.add(sh); box(0.3, THL.up, 0.3, THINGM, 0, -THL.up / 2, 0, sh); const el = new THREE.Group(); el.position.set(0, -THL.up, 0); sh.add(el); box(0.26, THL.fore, 0.26, THINGM, 0, -THL.fore / 2, 0, el);
    const fg = []; for (let k = 0; k < 3; k++) { const f = new THREE.Group(); f.position.set((k - 1) * 0.1, -THL.fore, 0); el.add(f); box(0.07, THL.fing, 0.07, THINGM, 0, -THL.fing / 2, 0, f); fg.push(f); } return { sh, el, fg }; }); }
noHit(THING); THING.visible = false;
// the thing in the garden facing the window, bent over; its right arm reaches so the middle finger's tip lands on the glass (tap 0..1: lifted .. touching)
function thingAt(o = {}) { THING.visible = true; if (o.far) { THING.position.set(o.x ?? BX1 + 17.5, 0, o.z ?? BWZ); THING.rotation.set(0, -PI / 2, 0); TH.body.rotation.set(0.05, 0, 0); TH.head.rotation.set(o.nod ?? 0, o.turn ?? 0, o.tilt ?? 0.12); TH.eyes.forEach(e => { e.visible = true; });
    TH.arms.forEach((a, i) => { a.sh.rotation.set(0.04, 0, (i ? -1 : 1) * 0.06); a.el.rotation.set(0.08, 0, 0); a.fg.forEach((f, k) => f.rotation.set(0.15, 0, (k - 1) * 0.15)); }); return; }
  const X = o.x ?? BX1 + 5.6, Z = o.z ?? BWZ + 0.1; THING.position.set(X, 0, Z); THING.rotation.set(0, -PI / 2, 0);
  const th = o.bend ?? 0.42; TH.body.rotation.set(th, 0, 0); TH.head.rotation.set(o.nod ?? 0.35, o.turn ?? 0, o.tilt ?? 0.15); TH.eyes.forEach(e => { e.visible = o.eyes ?? true; });
  const [l, r] = TH.arms; l.sh.rotation.set(0.05, 0, 0.1); l.el.rotation.set(0.1, 0, 0); l.fg.forEach((f, k) => f.rotation.set(0.2, 0, (k - 1) * 0.15));
  // planar two-bone IK in the thing's own frame: forward = toward the window (-x), up = y
  const Sy = THL.leg + THL.sh * Math.cos(th), Sf = THL.sh * Math.sin(th), lift = 0.55 * (1 - (o.tap ?? 1));
  const Tf = X - (BX1 + 0.5) - 0.0, Ty = (o.ty ?? 7.4) + lift; const dx = Tf - Sf, dy = Ty - Sy, d = Math.min(Math.hypot(dx, dy), THL.up + THL.fore + THL.fing - 0.05), L1 = THL.up, L2 = THL.fore + THL.fing;
  const base = Math.atan2(dx, -dy), cA = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), phi1 = base + cA, phi2 = base - Math.acos(Math.max(-1, Math.min(1, (L2 * L2 + d * d - L1 * L1) / (2 * L2 * d))));
  r.sh.rotation.set(-phi1 - th, 0, 0.02); r.el.rotation.set(-(phi2 - phi1), 0, 0); r.fg.forEach((f, k) => f.rotation.set(k === 1 ? 0 : 0.35 + 0.1 * k, 0, (k - 1) * 0.18)); }
// ---------- the scream: rings of sound rolling out from where it was spent ----------
const RINGM = []; const RINGS = Array.from({ length: 5 }, () => { const m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false, fog: false, side: THREE.DoubleSide }); RINGM.push(m);
  const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 64), m); r.visible = false; scene.add(noHit(r)); return r; });
// k: time since the scream started; centre, ring axis (normal), speed, max radius
function rings(k, c, nrm = V3w(0, 1, 0), sp = 9, max = 60, tube = 0.045) { RINGS.forEach((r, i) => { const a = k - i * 0.22; const R = 0.6 + a * sp; if (a < 0 || R > max) { r.visible = false; return; }
  if (Math.abs((r.userData.R || 0) - R) > 1e-3 || r.userData.tube !== tube) { r.geometry.dispose(); r.geometry = new THREE.TorusGeometry(R, tube * Math.max(1, Math.sqrt(R)), 6, 128); r.userData.R = R; r.userData.tube = tube; }
  r.visible = true; r.scale.setScalar(1); r.position.copy(c); r.quaternion.setFromUnitVectors(V3w(0, 0, 1), nrm.clone().normalize()); RINGM[i].opacity = 0.7 * (1 - R / max); }); }
// ---------- small props ----------
// a rabbit (white, blocky): hop phase p
const RAB = new THREE.Group(); scene.add(RAB); { const W0 = { fab: 'fleece', c: '#f4f4f4' }; rb(0.9, 0.8, 1.3, W0, 0, 0.5, 0, RAB, 0.3); const hd = new THREE.Group(); hd.position.set(0, 1.05, 0.65); RAB.add(hd); rb(0.75, 0.7, 0.7, W0, 0, 0, 0, hd, 0.25);
  for (const s of [-1, 1]) { rb(0.2, 0.85, 0.12, W0, s * 0.2, 0.7, -0.1, hd, 0.06, -0.2, 0, -s * 0.12); box(0.1, 0.55, 0.04, '#ffb3c7', s * 0.2, 0.7, -0.03, hd).rotation.set(-0.2, 0, -s * 0.12); box(0.12, 0.12, 0.04, '#15151c', s * 0.2, 0.08, 0.36, hd); }
  box(0.14, 0.1, 0.05, '#ff8fa3', 0, -0.08, 0.37, hd); const tl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), M('#ffffff')); tl.position.set(0, 0.6, -0.68); RAB.add(tl); RAB.userData.hd = hd; } RAB.visible = false; noHit(RAB);
function rabbit(x, z, ry, p = 0, sc = 1) { RAB.visible = true; RAB.position.set(x, Math.abs(sin(p * PI)) * 0.9 * sc, z); RAB.rotation.set(-0.25 * cos(p * PI), ry, 0); RAB.scale.setScalar(sc); }
// a very small spider
const SPIDER = new THREE.Group(); scene.add(SPIDER); { const K = M('#15151c', { roughness: 0.5 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), K); b.position.set(0, 0.14, -0.08); b.scale.z = 1.3; SPIDER.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), K); h.position.set(0, 0.12, 0.14); SPIDER.add(h);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const l = box(0.25, 0.025, 0.025, K, s * 0.16, 0.16, 0.12 - i * 0.09, SPIDER); l.rotation.set(0, s * (0.5 - i * 0.33), s * -0.5); const l2 = box(0.25, 0.025, 0.025, K, s * 0.33, 0.07, 0.12 - i * 0.09 + (0.5 - i * 0.33) * 0.0, SPIDER); l2.rotation.set(0, s * (0.5 - i * 0.33), s * 0.7); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); e.position.set(s * 0.045, 0.17, 0.22); SPIDER.add(e); } } SPIDER.visible = false; noHit(SPIDER);
// a ladder (rails 1.7 apart, rungs every 1.0) and a coil of rope
const LADDER = new THREE.Group(); scene.add(LADDER); { const LW = { fab: 'planks', c: '#c9a066', bump: 1 }; for (const s of [-1, 1]) box(0.26, 14, 0.26, LW, s * 0.85, 7, 0, LADDER); for (let y = 0.6; y < 14; y += 1.0) box(1.5, 0.16, 0.16, LW, 0, y, 0, LADDER); } LADDER.visible = false; noHit(LADDER);
const COIL = new THREE.Group(); scene.add(COIL); for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 8, 28), M('#e8d5a3', { roughness: 0.9 })); t.position.z = (i - 1.5) * 0.16; t.rotation.z = i * 0.4; t.castShadow = true; COIL.add(t); } COIL.visible = false; noHit(COIL);
const PILLOW = rb(2.3, 0.6, 1.5, { fab: 'fleece', c: '#ffffff' }, 0, 0, 0, scene, 0.28); PILLOW.visible = false; noHit(PILLOW);
// Mister Pell's bathrobe (a fluffy robe drawn over his shirt, front and back) and Grandma's slippers
const ROBE = new THREE.Group(); t1.body.add(ROBE); { const tx = canvasTex(256, 256, (g) => { g.fillStyle = '#7fb8e0'; g.fillRect(0, 0, 256, 256); const r = rng(9); for (let i = 0; i < 1600; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,40,80,0.1)'; g.fillRect(r() * 256, r() * 256, 3, 3); }
    g.fillStyle = '#d9483b'; g.fillRect(0, 0, 0, 0); g.fillStyle = '#f2f6fa'; g.beginPath(); g.moveTo(84, 0); g.lineTo(128, 120); g.lineTo(172, 0); g.lineTo(150, 0); g.lineTo(128, 84); g.lineTo(106, 0); g.closePath(); g.fill(); g.fillStyle = '#c68b5f'; g.beginPath(); g.moveTo(106, 0); g.lineTo(128, 84); g.lineTo(150, 0); g.closePath(); g.fill();
    g.fillStyle = '#3f6fb0'; g.fillRect(0, 150, 256, 22); g.fillRect(150, 150, 18, 80); g.fillRect(176, 150, 18, 66); g.strokeStyle = '#5f95c8'; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 120); g.lineTo(128, 256); g.stroke(); });
  const back = canvasTex(64, 64, (g) => { g.fillStyle = '#7fb8e0'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#3f6fb0'; g.fillRect(0, 37, 64, 6); });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 1.98), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95 })); f.position.set(0, 1, 0.53); ROBE.add(f); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 1.98), new THREE.MeshStandardMaterial({ map: back, roughness: 0.95 })); b.rotation.y = PI; b.position.set(0, 1, -0.53); ROBE.add(b);
  for (const s of [-1, 1]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.98), new THREE.MeshStandardMaterial({ map: back, roughness: 0.95 })); sd.rotation.y = s * PI / 2; sd.position.set(s * 1.03, 1, 0); ROBE.add(sd); } }
noHit(ROBE); ROBE.visible = false;
const SLIPM = M('#ff9ec4', { roughness: 1 }); const SLIPS = [gran.lR, gran.lL].map(l => { const g = new THREE.Group(); l.ft.add(g); const p = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), M('#ffe0ee', { roughness: 1 })); p.position.set(0, 0.22, 0.72); p.castShadow = true; g.add(p); g.visible = false; g.userData.shoe = l.ft.children[0]; g.userData.orig = l.ft.children[0].material; return g; });
function slippers(on) { SLIPS.forEach(g => { g.visible = on; g.userData.shoe.material = on ? SLIPM : g.userData.orig; }); }
// mud on Mochi after the pit
const MUDM = M('#5a4128', { roughness: 1 }); const MUDS = []; { const r = rng(5); const add = (p, x, y, z, w, h, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), MUDM); m.position.set(x, y, z); m.rotation.set(0, ry, (r() - 0.5) * 0.8); p.add(m); MUDS.push(m); };
  add(mochi.body, -0.45, 0.5, 0.53, 0.7, 0.45); add(mochi.body, 0.55, 1.3, 0.53, 0.45, 0.35); add(mochi.body, 0.2, 0.35, -0.53, 0.8, 0.5, PI);
  for (const l of [mochi.lR, mochi.lL]) { add(l.sh, 0, -0.75, 0.5, 0.6, 0.4); add(l.el, 0, -0.45, 0.49, 0.7, 0.5); }
  for (const l of [mochi.aR, mochi.aL]) add(l.el, 0, -0.5, 0.49, 0.6, 0.45); add(mochi.neck, 0.35, 0.35, 0.73, 0.3, 0.22); }
MUDS.forEach(m => { m.visible = false; m.userData.noCollide = true; });
const DYNP = [BDOOR, MDOOR];
[mail, gran, milo, zara, dash, mom, mochi, t1, t2, k1, k2].forEach(registerColliders);
function oreset() { curtains(0); KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); SUNM.opacity = 1; SUN1.visible = false; NFILL.intensity = 0;
  for (const o of [RAB, SPIDER, LADDER, COIL, PILLOW, ROBE, THING, BLANKET, PATCH, EDGEP, ...RINGS]) o.visible = false; slippers(false); MUDS.forEach(m => { m.visible = false; });
  MILL_L.intensity = 0; PIT_L.intensity = 0; HALL_L.intensity = 0; MOON_L.intensity = 0; SHAFTS.forEach(s => { s.visible = false; }); BDOOR.rotation.y = 0; }

