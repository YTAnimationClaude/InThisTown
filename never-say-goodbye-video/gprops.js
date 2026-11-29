// ====================== NEVER SAY GOODBYE: the pop, the homework, the broccoli, the leaf blower, the castle, the pie ======================
// ---------- the pop: a puff of cloud and a ring of sparkles where something was ----------
const PUFFT = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.55, 'rgba(255,250,235,0.75)'); r.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const START = canvasTex(128, 128, (g) => { g.fillStyle = '#fff6b0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, rr = i % 2 ? 16 : 62; g.lineTo(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr); } g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 64, 14, 0, 7); g.fill(); });
const POPS = [0, 1].map(() => { const g = new THREE.Group(); scene.add(g); g.visible = false;
  const pm = new THREE.SpriteMaterial({ map: PUFFT, transparent: true, depthWrite: false }), sm2 = new THREE.SpriteMaterial({ map: START, transparent: true, depthWrite: false });
  const puffs = [[0, 0, 0, 1.0], [0.55, 0.25, 0.1, 0.7], [-0.5, 0.3, -0.1, 0.75], [0.15, 0.6, 0.2, 0.65], [-0.2, -0.25, 0.3, 0.6], [0.3, -0.2, -0.3, 0.6]].map(([x, y, z, s]) => { const sp = new THREE.Sprite(pm); sp.userData = { x, y, z, s }; g.add(sp); return sp; });
  const stars = [...Array(8)].map((_, i) => { const sp = new THREE.Sprite(sm2); const a = i * TAU / 8 + 0.3; sp.userData = { a, y: (i % 3 - 1) * 0.35 }; g.add(sp); return sp; });
  return { g, pm, sm2, puffs, stars }; });
// show pop n at world point p, k seconds after it went off, size s
function popFx(n, p, k, s = 1) { const P = POPS[n]; if (k < 0 || k > 0.7) { P.g.visible = false; return; } P.g.visible = true; P.g.position.copy(p);
  const e = eo(Math.min(1, k / 0.32)); P.pm.opacity = k < 0.05 ? 1 : Math.max(0, 1 - (k - 0.05) / 0.6); P.sm2.opacity = Math.max(0, 1 - k / 0.55);
  for (const sp of P.puffs) { const u = sp.userData; sp.position.set(u.x * s * (0.4 + e), u.y * s * (0.4 + e), u.z * s * (0.4 + e)); sp.scale.setScalar(s * u.s * (0.5 + 1.3 * e)); }
  for (const sp of P.stars) { const u = sp.userData, r = s * (0.3 + 1.7 * e); sp.position.set(Math.cos(u.a) * r, u.y * s + 0.25 * s * e, Math.sin(u.a) * r * 0.6); sp.scale.setScalar(s * 0.45 * (1 - 0.5 * e)); sp.material.rotation = k * 4; } }

// ---------- the homework on the table: a stack of sheets for each kid, and their pencils (the pencils stay) ----------
const HWT = canvasTex(256, 330, (g) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 256, 330); g.fillStyle = '#c81e1e'; g.fillRect(26, 0, 3, 330); g.fillStyle = '#9cc3ea'; for (let y = 64; y < 330; y += 22) g.fillRect(0, y, 256, 2);
  g.fillStyle = '#1b1b22'; g.font = '900 34px Cap, sans-serif'; g.fillText('MATH', 40, 46); g.font = '700 17px Cap, sans-serif'; const pr = ['7 x 8 =', '36 - 19 =', '12 + 29 =', '9 x 6 =', '81 / 9 =', '45 + 37 =', '6 x 7 =', '100 - 58 =', '8 x 4 =', '63 / 7 =', '27 + 18 ='];
  pr.forEach((q, i) => g.fillText((i + 1) + ')  ' + q, 40, 80 + i * 22)); });
const HWM = new THREE.MeshStandardMaterial({ map: HWT, roughness: 0.8 }), PAPM = M('#fffdf6', { roughness: 0.85 });
function mkSheets(parent, x, z, ry) { const g = new THREE.Group(); g.position.set(x, TTOP, z); g.rotation.y = ry; parent.add(g);
  [[0.0, -0.18, 0.1], [0.12, 0.1, -0.06], [0.0, 0.0, 0]].forEach(([dx, dz, r], i) => { const s = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.022, 1.6), i === 2 ? [PAPM, PAPM, HWM, PAPM, PAPM, PAPM] : PAPM); s.position.set(dx, 0.02 + i * 0.026, dz); s.rotation.y = r; s.castShadow = s.receiveShadow = true; g.add(s); });
  return g; }
function mkPencil(parent, x, z, ry) { const g = new THREE.Group(); g.position.set(x, TTOP + 0.07, z); g.rotation.set(0, ry, 0); parent.add(g);
  const b = cyl(0.065, 1.1, M('#ffd43b', { roughness: 0.4 }), 0, 0, 0, g, 6); b.rotation.z = PI / 2; const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 12), M('#f2d2a9')); tip.rotation.z = -PI / 2; tip.position.x = 0.67; g.add(tip);
  const lead = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.08, 8), M('#2b2d42')); lead.rotation.z = -PI / 2; lead.position.x = 0.81; g.add(lead); const er = cyl(0.068, 0.16, M('#ff8fa3'), -0.63, 0, 0, g, 12); er.rotation.z = PI / 2; return g; }
// the kids sit on the window side of the table (seats milo and mochi); local z of their places = -1.3
const HOMEW = [mkSheets(TBL, SEATS.milo[0] - TBX + 0.3, -0.75, 0.12), mkSheets(TBL, SEATS.mochi[0] - TBX - 0.3, -0.75, -0.1)];
const PENCILS = [mkPencil(TBL, SEATS.milo[0] - TBX - 1.0, -0.3, 0.5), mkPencil(TBL, SEATS.mochi[0] - TBX + 1.0, -0.3, -0.4)];
// Milo's school bag on the floor beside his chair, unzipped and empty: a rounded backpack with a front pocket, straps and a grab loop
const BAG = new THREE.Group(); BAG.position.set(395.7, 0.06, -1.1); BAG.rotation.y = 0.55; scene.add(BAG);
{ const BL = { fab: 'fleece', c: '#2a74f0', bump: 1.4 }, DK = { fab: 'fleece', c: '#1f4fa8', bump: 1.2 };
  BAG.add(at(rbox(1.6, 1.9, 0.95, BL, 0.42), 0, 0.95, 0));                                                   // the body
  BAG.add(at(rbox(1.15, 0.85, 0.3, DK, 0.18), 0, 0.62, 0.55)); BAG.add(at(rbox(0.9, 0.05, 0.04, '#d9a441', 0.02), 0, 1.02, 0.71));   // front pocket and its zip
  BAG.add(at(rbox(0.22, 0.3, 0.08, '#ffd43b', 0.04), 0.32, 0.98, 0.73));                                      // zip pull
  for (const s of [-1, 1]) BAG.add(at(rbox(0.26, 1.5, 0.14, DK, 0.06), s * 0.45, 0.95, -0.55));               // shoulder straps on the back
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 20, PI), M('#1f4fa8')); loop.position.set(0, 1.86, -0.15); BAG.add(loop);
  const mouth = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 24), M('#0b1430', { roughness: 1 })); mouth.scale.set(1.25, 1, 0.55); mouth.position.set(0, 1.86, 0.05); BAG.add(mouth);   // the open top: nothing inside
  for (const s of [-1, 1]) BAG.add(at(rbox(1.3, 0.08, 0.1, '#d9a441', 0.03), 0, 1.84, s * 0.32));          // the open zip, both sides
  BAG.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); }

// ---------- a plate of broccoli between the kids ----------
const BROC = new THREE.Group(); TBL.add(BROC); BROC.position.set((SEATS.milo[0] + SEATS.mochi[0]) / 2 - TBX, 0, -0.35);
{ mkPlate(BROC, TTOP + 0.035); const ST2 = M('#9ccc65', { roughness: 0.6 }), HD = ['#2e7d32', '#388e3c', '#33873a'].map(c => M(c, { roughness: 0.75 })), geo = new THREE.SphereGeometry(0.11, 18, 14);
  [[-0.22, -0.12, 0.3], [0.2, -0.16, -0.4], [0.02, 0.2, 0.9], [-0.3, 0.22, 1.9], [0.32, 0.18, 2.6]].forEach(([x, z, r], i) => { const f = new THREE.Group(); f.position.set(x, TTOP + 0.09, z); f.rotation.set(0.35 * Math.cos(r), r, 0.35 * Math.sin(r)); BROC.add(f);
    const st = cyl(0.07, 0.34, ST2, 0, 0.12, 0, f, 16, 0.09); const rr = rng(40 + i);
    for (let k = 0; k < 9; k++) { const a = k * TAU / 9 + rr(), d = k ? 0.1 + rr() * 0.05 : 0; const b = new THREE.Mesh(geo, HD[k % 3]); b.position.set(Math.cos(a) * d, 0.34 + (k ? 0 : 0.06) + rr() * 0.03, Math.sin(a) * d); b.scale.setScalar(0.9 + rr() * 0.3); b.castShadow = true; f.add(b); } }); }
// the dinner things on the table (two bowls and the candle), so the afternoon table can be cleared
const TBLDINNER = TBL.children.filter(o => o.isGroup && ((Math.abs(Math.abs(o.position.x) - 2) < 0.01 && Math.abs(o.position.z - 0.95) < 0.01) || (o.position.x === 0 && o.position.y === 0 && Math.abs(o.position.z - 1.0) < 0.01)));

// ---------- Mister Pell's leaf blower, held by its top handle in his right fist; leaves on his lawn ----------
const BLOW = new THREE.Group(); BLOW.position.set(0, -0.88, 0); walker.aR.el.add(BLOW);
const BLOWB = new THREE.Group(); BLOW.add(BLOWB);
{ const OR = M('#ff8a1f', { roughness: 0.4 }), DK = M('#2b2d42', { roughness: 0.5 });
  const h = cyl(0.13, 1.0, DK, 0, 0, 0, BLOWB, 16); h.rotation.x = PI / 2;                                       // the grip, through the fist
  for (const z of [-0.45, 0.45]) cyl(0.1, 0.5, DK, 0, -0.27, z, BLOWB, 12);                                       // the handle's legs
  BLOWB.add(at(rbox(0.95, 1.0, 1.7, OR, 0.25), 0, -0.98, 0.05));                                                  // the motor
  { const c = cyl(0.42, 0.3, DK, 0.5, -0.98, -0.1, BLOWB, 24); c.rotation.z = PI / 2; }                          // the intake
  const tube = new THREE.Group(); tube.position.set(0, -1.15, 0.85); tube.rotation.x = 0.42; BLOWB.add(tube);    // the tube, forward and down
  { const t1 = cyl(0.24, 2.6, OR, 0, 0, 1.3, tube, 24, 0.2); t1.rotation.x = PI / 2; const t2 = cyl(0.2, 0.3, DK, 0, 0, 2.7, tube, 24); t2.rotation.x = PI / 2; }
  BLOW.userData.tip = new THREE.Object3D(); BLOW.userData.tip.position.set(0, 0, 2.85); tube.add(BLOW.userData.tip); }
const LEAVES = new THREE.Group(); scene.add(LEAVES);
{ const geo = new THREE.CircleGeometry(0.22, 12); geo.scale(1, 1.5, 1); const cols = ['#e8590c', '#f08c00', '#d9480f', '#fab005', '#c92a2a'].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, side: THREE.DoubleSide }));
  const r = rng(77); for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(geo, cols[i % 5]); m.castShadow = true; m.userData = { a: r(), b: r(), c: r(), d: r(), gx: (r() - 0.5) * 9, gz: (r() - 0.5) * 5, gr: r() * TAU }; LEAVES.add(m); } }
// leaves: blow = 1 while the blower runs, settle = seconds since it popped (they drift down); origin = the lawn in front of Pell
function leaves(t, cx, cz, gy, tip, dir, blow, settle) { LEAVES.visible = true; LEAVES.children.forEach((m, i) => { const u = m.userData; const restX = cx + u.gx, restZ = cz + u.gz;
    if (blow) { const ph = (t * (0.55 + u.a * 0.5) + u.b) % 1, d = 0.6 + ph * 7.5; const x = tip.x + dir.x * d + (u.c - 0.5) * 2.2 * ph, z = tip.z + dir.z * d + (u.d - 0.5) * 2.6 * ph, y = Math.max(gy + 0.05, tip.y + 0.2 + sin(ph * PI) * (1.2 + u.c * 2.4) - ph * 0.6);
      m.position.set(x, y, z); m.rotation.set(t * 7 * u.a + i, t * 5 * u.b, t * 6 * u.c); }
    else { const k = Math.min(1, settle / (1.2 + u.a)); const ph = ((settle > 0 ? 0 : t) * 0.6 + u.b) % 1, d = 0.6 + ph * 7.5; const sx = tip.x + dir.x * d + (u.c - 0.5) * 2.2 * ph, sz = tip.z + dir.z * d + (u.d - 0.5) * 2.6 * ph, sy = tip.y + 0.2 + sin(ph * PI) * (1.2 + u.c * 2.4);
      if (settle > 0) { m.position.set(lerp(sx, restX * 0.3 + sx * 0.7, k), lerp(sy, gy + 0.03 + i * 0.0004, sm(k)), lerp(sz, restZ * 0.3 + sz * 0.7, k)); m.rotation.set(lerp(u.a * 6, -PI / 2, k), u.gr, lerp(u.c * 6, 0, k)); }
      else { m.position.set(restX, gy + 0.03 + i * 0.0004, restZ); m.rotation.set(-PI / 2, 0, u.gr); } } }); }

// ---------- muddy footprints from the front door, a fly, the wall clock ----------
const MUDM = new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 1, transparent: true, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -2 });
const PRINTS = new THREE.Group(); scene.add(PRINTS);
{ const sole = new THREE.CircleGeometry(0.3, 16); sole.scale(0.75, 1.25, 1); const heel = new THREE.CircleGeometry(0.2, 14);
  for (let i = 0; i < 9; i++) { const k = i / 8, x = lerp(392.2, 398.8, k) + (i % 2 ? 0.35 : -0.35), z = lerp(-7.0, -4.6, k) + (i % 2 ? -0.15 : 0.15), a = Math.atan2(6.6, 2.4);
    const g = new THREE.Group(); g.position.set(x, 0.052, z); g.rotation.set(-PI / 2, 0, a + PI / 2); PRINTS.add(g); const s = new THREE.Mesh(sole, MUDM); s.position.y = 0.2; const h = new THREE.Mesh(heel, MUDM); h.position.y = -0.38; g.add(s, h); } }
const FLY = new THREE.Group(); scene.add(FLY); FLY.scale.setScalar(1.7);
{ const BK = M('#15151c', { roughness: 0.4 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), BK); b.scale.set(1, 0.85, 1.45); FLY.add(b); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), BK); hd.position.z = 0.15; FLY.add(hd);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), M('#a61e4d')); e.position.set(s * 0.045, 0.02, 0.19); FLY.add(e); }
  FLY.userData.w = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.06, 0.07, 0); FLY.add(g); const w = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), new THREE.MeshStandardMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); w.scale.set(0.6, 1, 1); w.rotation.x = -PI / 2; w.position.set(s * 0.1, 0, -0.08); g.add(w); return g; }); }
function flyAt(x, y, z, t) { FLY.visible = true; FLY.position.set(x + sin(t * 3.1) * 0.5 + sin(t * 7.3) * 0.12, y + sin(t * 4.7) * 0.25, z + cos(t * 2.6) * 0.4); FLY.rotation.y = t * 2.2; FLY.userData.w.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.3 + 0.6 * Math.abs(sin(t * 70))); }); }
const WCLOCK = scene.children.find(o => o.isGroup && Math.abs(o.position.x - 404) < 0.01 && Math.abs(o.position.y - 12.4) < 0.01 && Math.abs(o.position.z + 7.85) < 0.01);

// ---------- Mochi's castle of blocks on the rug, the mess around it, and the new castle (with a moat and a flag) ----------
const BLK = ['#e03131', '#2a74f0', '#ffd43b', '#2f9d55', '#ff8a1f', '#b06ad9', '#22c7b8'].map(c => M(c, { roughness: 0.45 })), BGEO = new THREE.BoxGeometry(0.62, 0.62, 0.62);
const blk = (parent, x, y, z, ci, ry = 0, s = 1) => { const m = new THREE.Mesh(BGEO, BLK[ci % BLK.length]); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const RUGY = 0.04, CAX = 395.0, CAZ = 11.0;                 // on the open floor between the table and the fourth wall
function mkCastle(R, tower, wall, seed, big) { const g = new THREE.Group(); g.position.set(CAX, RUGY, CAZ); scene.add(g); const r = rng(seed); let ci = 0;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { for (let h = 0; h < tower; h++) blk(g, sx * R, 0.31 + h * 0.62, sz * R, ci++); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.8, 4), BLK[(ci++) % 7]); cap.rotation.y = PI / 4; cap.position.set(sx * R, tower * 0.62 + 0.4, sz * R); cap.castShadow = true; g.add(cap); }
  const n = Math.round(R / 0.62 * 2) - 1;
  for (let i = 1; i < n; i++) { const p = -R + i * (2 * R / n); for (let h = 0; h < wall; h++) for (const [x, z] of [[p, -R], [p, R], [-R, p], [R, p]]) { if (z === R && Math.abs(x) < 0.4 && h < wall - 1) continue; blk(g, x, 0.31 + h * 0.62, z, ci++); } }
  if (big) { for (let h = 0; h < tower + 2; h++) blk(g, 0, 0.31 + h * 0.62, 0, ci++, 0, 1.25); const pole = cyl(0.05, 1.6, M('#5a3a22'), 0, (tower + 2) * 0.775 + 0.75, 0, g, 8);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), new THREE.MeshStandardMaterial({ map: canvasTex(128, 80, (c) => { c.fillStyle = '#ff5d8f'; c.fillRect(0, 0, 128, 80); c.fillStyle = '#fff'; c.font = '900 52px Cap, sans-serif'; c.textAlign = 'center'; c.fillText('M', 64, 60); }), side: THREE.DoubleSide, roughness: 0.6 }));
    fl.position.set(0.48, (tower + 2) * 0.775 + 1.25, 0); g.add(fl); g.userData.flag = fl; }
  return g; }
const CASTLE = mkCastle(1.25, 4, 2, 3, false);
const MESS = new THREE.Group(); scene.add(MESS); { const r = rng(12); let n = 0; for (let i = 0; i < 90 && n < 34; i++) { const x = 389.0 + r() * 13, z = 7.2 + r() * 8.6; if (Math.hypot(x - CAX, z - CAZ) < 2.3 || Math.hypot(x - 399.6, z - 7.6) < 2.2) continue; blk(MESS, x, RUGY + 0.31, z, i, r() * TAU); n++; } }
const CASTLE2 = mkCastle(1.6, 6, 3, 5, true);
const MOAT = new THREE.Mesh(new THREE.RingGeometry(2.8, 3.55, 72), new THREE.MeshStandardMaterial({ color: '#4dabf7', roughness: 0.15, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -4 })); MOAT.rotation.x = -PI / 2; MOAT.position.set(CAX, RUGY + 0.03, CAZ); scene.add(MOAT);
const MOATRIM = [2.8, 3.55].map(r => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 8, 72), M('#1c7ed6', { roughness: 0.3 })); m.rotation.x = PI / 2; m.position.set(CAX, RUGY + 0.05, CAZ); scene.add(m); return m; });

// ---------- Grandma's cherry pie: carried flat on her right hand, then on the table ----------
function mkPie() { const g = new THREE.Group();
  g.add(lathe([[0, 0], [0.62, 0], [0.66, 0.03], [0.8, 0.26], [0.86, 0.28], [0.84, 0.31], [0.76, 0.29], [0.62, 0.06], [0, 0.06]], 64, M('#e9ecef', { roughness: 0.25 })));            // the dish
  const crustM = M('#e8b05c', { roughness: 0.7 }), cherM = M('#b3132a', { roughness: 0.25 });
  g.add(lathe([[0, 0.24], [0.6, 0.24], [0.74, 0.27], [0.8, 0.31], [0.78, 0.36], [0.7, 0.36], [0, 0.34]], 64, cherM));                                                                     // the filling
  const rimc = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.07, 12, 64), crustM); rimc.rotation.x = PI / 2; rimc.position.y = 0.35; g.add(rimc);
  for (const [a, rot] of [[-0.42, 0], [0, 0], [0.42, 0], [-0.42, PI / 2], [0, PI / 2], [0.42, PI / 2]]) { const L2 = 2 * Math.sqrt(0.74 ** 2 - a * a); const s = at(rbox(L2, 0.07, 0.16, crustM, 0.03), 0, 0.39 + (rot ? 0.03 : 0), 0); const w = new THREE.Group(); w.rotation.y = rot; s.position.z = a; w.add(s); g.add(w); }
  const geo = new THREE.SphereGeometry(0.07, 14, 10); for (const [x, z] of [[-0.21, -0.21], [0.21, 0.21], [-0.21, 0.21], [0.21, -0.21], [0.55, 0.2], [-0.5, -0.25]]) { const c = new THREE.Mesh(geo, cherM); c.position.set(x, 0.38, z); g.add(c); }
  g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return g; }
const PIEW = new THREE.Group(); PIEW.position.set(0, -0.86, 0); gran.aR.el.add(PIEW); const PIEH = mkPie(); PIEW.add(PIEH); PIEH.position.set(0, 0.2, 0.25);
const PIET = mkPie(); PIET.position.set(3.85, TTOP + 0.002, 0.85); TBL.add(PIET);

// ---------- a painting of Grandma's uncle's train, where the empty-chair story had Grandpa's portrait ----------
const TRAINPIC = new THREE.Group(); TRAINPIC.position.copy(GPA.position); scene.add(TRAINPIC); box(2.7, 3.3, 0.2, DARKWOOD, 0, 0, 0, TRAINPIC);
{ const t = canvasTex(256, 320, (g) => { const sk = g.createLinearGradient(0, 0, 0, 200); sk.addColorStop(0, '#7cc4f5'); sk.addColorStop(1, '#d9f0ff'); g.fillStyle = sk; g.fillRect(0, 0, 256, 320); g.fillStyle = '#5fae4f'; g.beginPath(); g.ellipse(70, 250, 160, 70, 0, 0, 7); g.ellipse(230, 260, 140, 60, 0, 0, 7); g.fill();
    g.fillStyle = '#7a5a3a'; g.fillRect(0, 222, 256, 8); g.fillStyle = '#3a2a1c'; for (let x = 4; x < 256; x += 16) g.fillRect(x, 228, 8, 5);
    g.fillStyle = '#c81e1e'; g.fillRect(40, 168, 130, 50); g.fillRect(120, 140, 50, 30); g.fillStyle = '#2b2d42'; g.fillRect(62, 140, 18, 30); g.fillRect(36, 214, 140, 6); g.fillStyle = '#ffd43b'; g.fillRect(132, 148, 26, 14);
    g.fillStyle = '#1b1b22'; for (const x of [62, 104, 148]) { g.beginPath(); g.arc(x, 220, 14, 0, 7); g.fill(); } g.fillStyle = '#e9ecef'; for (const [x, y, r] of [[72, 118, 14], [86, 92, 18], [108, 66, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#2f6b4f'; g.fillRect(180, 176, 60, 46); g.fillStyle = '#ffd43b'; g.fillRect(190, 186, 16, 14); g.fillRect(214, 186, 16, 14); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.9), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); p.position.z = 0.11; TRAINPIC.add(p); }

DYNP.push(...Object.values(PLACE), BAG, LEAVES, PRINTS, FLY, CASTLE, MESS, CASTLE2, MOAT, ...MOATRIM, ...HOMEW, ...PENCILS, BROC, PIET, TRAINPIC);
// the leaf blower is part of Pell's arm for the scan; the tube may point at the ground (it never reaches it)
// ---------- reset for every frame ----------
function greset() { POPS.forEach(p => p.g.visible = false); HOMEW.forEach(h => h.visible = false); PENCILS.forEach(p => p.visible = false); BAG.visible = false; BROC.visible = false; BLOW.visible = false; LEAVES.visible = false;
  PRINTS.visible = false; FLY.visible = false; CASTLE.visible = false; MESS.visible = false; CASTLE2.visible = false; MOAT.visible = false; MOATRIM.forEach(m => m.visible = false); PIEW.visible = false; PIET.visible = false;
  GPA.visible = false; TRAINPIC.visible = true; if (WCLOCK) WCLOCK.visible = true; TBLDINNER.forEach(o => o.visible = true); }
// ---------- the hall behind the doorway on the right-hand wall (it was a black opening): wallpaper, a runner, a picture, a warm light ----------
HALLD.children.filter(o => o.isMesh && o.geometry.type === 'PlaneGeometry').forEach(o => o.visible = false);
const HALLSET = new THREE.Group(); scene.add(HALLSET);
{ const HW = { fab: 'stripes', c: '#e9c98f', c2: '#e2c085', n: 1, ratio: 0.5 };
  box(10.4, 0.4, 7.2, { fab: 'planks', c: '#9a6a44', bump: 1.6 }, 421.6, -0.16, 14, HALLSET); box(10.4, 12, 0.4, HW, 421.6, 6, 10.2, HALLSET); box(10.4, 12, 0.4, HW, 421.6, 6, 17.8, HALLSET); box(0.4, 12, 7.2, HW, 426.6, 6, 14, HALLSET); box(10.4, 0.4, 7.2, '#f4f1e8', 421.6, 11.4, 14, HALLSET);
  box(9.6, 0.03, 2.2, { fab: 'stripes', c: '#3f66b8', c2: '#2f56a8', n: 6 }, 421.8, 0.055, 14, HALLSET).castShadow = false;
  box(0.2, 3.0, 2.4, DARKWOOD, 426.3, 6.4, 14, HALLSET); box(0.1, 2.6, 2.0, '#f7b7c8', 426.18, 6.4, 14, HALLSET);
  const hl = new THREE.PointLight('#ffd9a0', 40, 26, 1.4); hl.position.set(421.6, 9.5, 14); HALLSET.add(hl); HALLSET.userData.light = hl; }
// the right-hand wall with a real opening for the hall doorway (the old wall was solid behind a black panel)
const RWALL0 = scene.children.find(o => o.isMesh && Math.abs(o.position.x - 416.3) < 0.01 && Math.abs(o.position.z - 8) < 0.01); RWALL0.visible = false; RWALL0.geometry = new THREE.BoxGeometry(0.01, 0.01, 0.01);
const RW2 = new THREE.Group(); scene.add(RW2);
{ const wallp = { fab: 'stripes', c: '#7fa79b', c2: '#76a094', n: 1, ratio: 0.5 }, z0 = 14 - 2.1, z1 = 14 + 2.1;
  box(0.6, 23, z0 + 12, wallp, 416.3, 11.5, (-12 + z0) / 2, RW2); box(0.6, 23, 28 - z1, wallp, 416.3, 11.5, (z1 + 28) / 2, RW2); box(0.6, 23 - 8.6, z1 - z0, wallp, 416.3, 8.6 + (23 - 8.6) / 2, 14, RW2);
  box(0.2, 3.2, z0 + 12 - 0.2, { fab: 'planks', c: '#efe6d2', bump: 1.2 }, 415.95, 1.6, (-12 + z0) / 2 - 0.1, RW2); box(0.2, 3.2, 28 - z1 - 0.2, { fab: 'planks', c: '#efe6d2', bump: 1.2 }, 415.95, 1.6, (z1 + 28) / 2 + 0.1, RW2); }
