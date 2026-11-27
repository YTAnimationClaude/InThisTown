// ====================== YOU PAY WITH JOKES: this story's sets ======================
// ---------- moods ----------
MOODS.eve = { ...MOODS.dusk, si: 2.4, hi: 1.25, li: 1.4, wi: 1.1 }; CLOUDCOL.eve = CLOUDCOL.dusk;
MOODS.morn = { ...MOODS.dawn, si: 3.3, hi: 1.85 }; CLOUDCOL.morn = CLOUDCOL.dawn;
MOODS.shop = { ...MOODS.day, hs: '#fff1dc', hg: '#8a7356', hi: 2.25, si: 2.6, sc: '#fff3e0', ex: 1.05 }; CLOUDCOL.shop = CLOUDCOL.day;
const SHOPL = new THREE.PointLight('#ffe2b0', 0, 46, 1.3); scene.add(SHOPL);
function md(name) { mood(name); SHOPL.intensity = name === 'shop' ? 60 : 0; }

// ---------- Mister Pell's shop on the high street (x = 30): a display window with the bike, the door ----------
const PS = { x: 30, z: -26 };
const GLASS = new THREE.MeshStandardMaterial({ color: '#cfeeff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false });
function bike(parent, x, y, z, col = '#e03131') { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const R = 1.0, wy = R + 0.12, FR = M(col, { roughness: 0.35, metalness: 0.3 }), DK = M('#2b2d42', { roughness: 0.5 });
  for (const wx of [-1.45, 1.45]) { const w = new THREE.Mesh(new THREE.TorusGeometry(R, 0.12, 10, 32), M('#1b1b22', { roughness: 0.8 })); w.position.set(wx, wy, 0); w.castShadow = true; g.add(w);
    for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.9, 0.04), M('#c9ccd6', { metalness: 0.7, roughness: 0.3 })); s.position.set(wx, wy, 0); s.rotation.z = k / 6 * PI; g.add(s); }
    cyl(0.14, 0.18, '#c9ccd6', wx, wy, 0, g, 10).rotation.x = PI / 2; }
  const bar = (x0, y0, x1, y1, r = 0.09, m = FR) => { const d = Math.hypot(x1 - x0, y1 - y0), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 10), m); c.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); c.rotation.z = Math.atan2(x0 - x1, y1 - y0); c.castShadow = true; g.add(c); return c; };
  const BB = [-0.1, wy - 0.05], SEAT = [-0.55, wy + 1.35], HEAD = [0.95, wy + 1.25];
  bar(...BB, ...SEAT); bar(...BB, ...HEAD); bar(SEAT[0] + 0.05, SEAT[1] - 0.15, HEAD[0], HEAD[1]); bar(...BB, -1.45, wy); bar(SEAT[0], SEAT[1] - 0.1, -1.45, wy); bar(HEAD[0], HEAD[1] + 0.05, 1.45, wy, 0.08);
  bar(HEAD[0], HEAD[1], 1.05, wy + 1.75, 0.07, DK); const hb = cyl(0.07, 1.2, DK, 1.05, wy + 1.75, 0, g, 8); hb.rotation.x = PI / 2; for (const s of [-1, 1]) { const gr = cyl(0.1, 0.32, '#1b1b22', 1.05, wy + 1.75, s * 0.52, g, 8); gr.rotation.x = PI / 2; }
  bar(SEAT[0], SEAT[1], SEAT[0] - 0.05, SEAT[1] + 0.3, 0.06, DK); g.add(at(rbox(0.9, 0.18, 0.42, '#1b1b22', 0.08), SEAT[0] - 0.1, SEAT[1] + 0.38, 0));
  const ch = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 6, 16), DK); ch.position.set(BB[0], BB[1], 0.12); g.add(ch); return g; }
{ const g = new THREE.Group(); g.position.set(PS.x, 0, PS.z); scene.add(g); const WALL = { fab: 'brick', c: '#3f7d5a', bump: 2 }, TRIM = '#fff6e6', w = 16, h = 11;
  box(w, h, 9.6, WALL, 0, h / 2, -1.2, g);                                                                                                       // the building, front face recessed to z = 3.6
  box(1, h, 2.4, WALL, -7.5, h / 2, 4.8, g); box(7.2, 1.4, 2.4, WALL, -3.4, 0.7, 4.8, g); box(7.2, 4.6, 2.4, WALL, -3.4, 8.7, 4.8, g); box(7.8, h, 2.4, WALL, 4.1, h / 2, 4.8, g);   // facade around the display window
  box(7.2, 5.0, 0.1, { fab: 'stripes', c: '#fff3d6', c2: '#ffe9bf', n: 6 }, -3.4, 3.9, 3.7, g); box(7.2, 0.12, 2.3, { fab: 'planks', c: '#a8703a', bump: 1 }, -3.4, 1.46, 4.8, g);   // the display: papered back, wooden floor
  box(w + 0.8, 1.2, 12.8, TRIM, 0, h + 0.6, 0, g); box(w + 0.2, 1.4, 0.4, TRIM, 0, 0.7, 6.1, g);
  for (const x of [-7.0, 0.2]) box(0.4, 5.4, 0.3, TRIM, x, 3.9, 6.15, g); for (const y of [1.45, 6.4]) box(7.6, 0.4, 0.3, TRIM, -3.4, y, 6.15, g);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 4.7), GLASS); gl.position.set(-3.4, 3.92, 5.98); g.add(gl);
  box(3.5, 6.6, 0.3, { fab: 'planks', c: '#d9a441', bump: 1.2 }, 5, 3.3, 6.12, g); box(2.4, 2.4, 0.1, WIN, 5, 4.8, 6.3, g); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 6.3, 3.2, 6.4, g, 0.12);
  const aw = box(w - 1, 0.4, 3.4, { fab: 'stripes', c: '#ffffff', c2: '#2f9d55', n: 2 }, 0, 7.6, 7.6, g); aw.rotation.x = 0.4;
  const nm = label("PELL'S SHOP", 10, 2.2, { bg: '#fff6e6', fg: '#1f6b45', border: '#1f6b45' }); nm.position.set(0, 9.6, 6.25); g.add(nm);
  const ds = sign('JOKES\nONLY', 2.3, 1.5, { fg: '#1f6b45' }); ds.position.set(5, 5.1, 6.45); g.add(ds);
  bike(g, -3.6, 1.52, 4.7); const tag = sign('BIKE:\n1 REALLY\nGOOD JOKE', 1.9, 1.7, { fg: '#c81e1e' }); tag.position.set(-6.0, 2.75, 5.45); tag.rotation.y = 0.25; g.add(tag); box(0.12, 1.2, 0.12, DARKWOOD, -6.0, 2.0, 5.4, g);
  const dl = new THREE.PointLight('#ffe2a8', 14, 9, 1.5); dl.position.set(-3.4, 5.6, 5.0); g.add(dl); }
box(18, 0.3, 9.0, { fab: 'concrete', c: '#d6cfc2', bump: 0.8 }, PS.x, 0.15, -15.2);                                                             // the paved forecourt
for (const x of [22.4, 37.6]) { rb(1.6, 1.4, 1.6, { fab: 'concrete', c: '#9a9da8' }, x, 1.0, -17.6, scene, 0.1); bush(x, -17.6, 0.55, '#2f9d55'); }

// ---------- inside the shop (far off at x = 640; front wall z = 12, the counter across the middle) ----------
const SX = 640, SFZ = 12, SBZ = -12, CTR = { x: 641, z: -4.0, top: 3.1 }, PELLP = { x: 641, z: -7.0 };
{ for (let ix = 0; ix < 7; ix++) for (let iz = 0; iz < 6; iz++) box(4, 0.3, 4, (ix + iz) % 2 ? '#e9dcc4' : '#b9cfc2', 628 + ix * 4, -0.15, -10 + iz * 4);   // tiled floor
  const WP = { fab: 'stripes', c: '#f6e7c8', c2: '#efdcb8', n: 1, ratio: 0.5 }, H = 13;
  box(29.2, H, 0.6, WP, SX, H / 2, SBZ - 0.3); for (const s of [-1, 1]) box(0.6, H, 24.6, WP, SX + s * 14.3, H / 2, 0);
  const fw = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.6, WP, (xa + xb) / 2, (ya + yb) / 2, SFZ + 0.3);
  fw(625.4, 629.5, 0, H); fw(629.5, 633.5, 7.6, H); fw(633.5, 637, 0, H); fw(637, 651, 0, 2.4); fw(637, 651, 8.4, H); fw(651, 654.6, 0, H);
  for (const [x, z, w2, d2] of [[SX, SBZ + 0.15, 28, 0.3], [SX, SFZ - 0.15, 28, 0.3]]) box(w2, 0.6, d2, '#8a5a34', x, 0.3, z);                       // skirting
  // the door (glass, closed) and the big window, both looking out at the street
  for (const x of [629.3, 633.7]) box(0.5, 7.9, 0.9, WHITE, x, 3.95, SFZ + 0.3); box(4.9, 0.5, 0.9, WHITE, 631.5, 7.85, SFZ + 0.3);
  for (const x of [629.75, 633.25]) box(0.36, 7.5, 0.22, '#3f7d5a', x, 3.75, SFZ + 0.3); for (const y of [0.25, 3.0, 7.3]) box(3.2, 0.36, 0.22, '#3f7d5a', 631.5, y, SFZ + 0.3);
  for (const [y, hh] of [[1.6, 2.4], [5.15, 3.8]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, hh), GLASS); p.position.set(631.5, y, SFZ + 0.3); scene.add(p); }
  rb(0.24, 0.24, 0.5, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 633.0, 3.6, SFZ - 0.0, scene, 0.08);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 8, 0, TAU, 0, PI / 2), M('#d9a441', { metalness: 0.8, roughness: 0.25 })); bell.position.set(631.5, 7.05, SFZ - 0.35); scene.add(bell);
  for (const x of [637, 651]) box(0.5, 6.6, 0.9, WHITE, x, 5.4, SFZ + 0.3); for (const y of [2.4, 8.4]) box(14.5, 0.5, 0.9, WHITE, 644, y, SFZ + 0.3); box(14.5, 0.3, 1.4, WHITE, 644, 2.5, SFZ - 0.2); box(0.3, 6.0, 0.4, WHITE, 644, 5.4, SFZ + 0.3);
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), GLASS); p.position.set(644, 5.4, SFZ + 0.3); scene.add(p); }
  // back wall shelves: cans, boxes, loaves, jars
  const r = rng(808); for (const y of [2.0, 4.4, 6.8]) box(27, 0.25, 1.6, WOOD, SX, y, SBZ + 0.8); for (const x of [627.2, 633.6, 640, 646.4, 652.8]) box(0.3, 7.8, 1.6, WOOD, x, 3.9, SBZ + 0.8);
  for (const y of [2.125, 4.525, 6.925]) for (let x = 627.9; x < 652.5; ) { const k = r(), gap = 0.18;
    if (Math.abs(x - 633.6) < 0.5 || Math.abs(x - 640) < 0.5 || Math.abs(x - 646.4) < 0.5) { x += 0.6; continue; }
    if (k < 0.35) { const c = ['#e03131', '#2a74f0', '#ffd43b', '#2f9d55'][Math.floor(r() * 4)]; cyl(0.34, 0.86, M(c, { roughness: 0.4, metalness: 0.3 }), x + 0.34, y + 0.43, SBZ + 0.8, scene, 14); x += 0.68 + gap; }
    else if (k < 0.65) { const c = ['#ff8a1f', '#b06ad9', '#22c7b8', '#ff5d8f'][Math.floor(r() * 4)]; rb(0.95, 1.4, 0.8, c, x + 0.48, y + 0.7, SBZ + 0.8, scene, 0.06); rb(0.75, 0.4, 0.04, '#fffdf2', x + 0.48, y + 0.8, SBZ + 1.22, scene, 0.02); x += 0.95 + gap; }
    else if (k < 0.85) { rb(1.4, 0.72, 0.85, { fab: 'fleece', c: '#c98a45' }, x + 0.7, y + 0.37, SBZ + 0.8, scene, 0.32); x += 1.4 + gap; }
    else { cyl(0.38, 0.9, M('#f2f2f2', { transparent: true, opacity: 0.7, roughness: 0.1 }), x + 0.38, y + 0.45, SBZ + 0.8, scene, 14); cyl(0.4, 0.2, '#e03131', x + 0.38, y + 1.0, SBZ + 0.8, scene, 14); x += 0.76 + gap; } }
  // the price board above the shelves
  box(11.6, 4.8, 0.3, DARKWOOD, CTR.x, 10.3, SBZ + 0.15); { const l = label('PRICES\nBREAD = 1 KNOCK-KNOCK\nMILK = 1 PUN\nTURKEY = 1 DUCK JOKE', 11, 4.3, { bg: '#24402f', fg: '#fffdf2' }); l.position.set(CTR.x, 10.3, SBZ + 0.31); scene.add(l); }
  // the fridge in the back corner
  box(4.2, 9.0, 3.0, '#e9edf2', 651.6, 4.5, -9.3); const ft = canvasTex(256, 512, (g) => { g.fillStyle = '#d8f2ff'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#9cc9e0'; for (const y of [150, 300, 440]) g.fillRect(0, y, 256, 10);
    for (const [y, c] of [[150, '#ffffff'], [300, '#ffd43b'], [440, '#ff8fc0']]) for (let x = 24; x < 240; x += 44) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y - 92, 30, 92, 8); g.fill(); g.fillStyle = '#2a74f0'; g.fillRect(x + 6, y - 112, 18, 22); g.fillStyle = c; } });
  const fd = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 7.6), new THREE.MeshStandardMaterial({ map: ft, emissive: '#cfeeff', emissiveIntensity: 0.55, emissiveMap: ft, roughness: 0.2 })); fd.position.set(651.6, 4.7, -7.78); scene.add(fd);
  box(0.2, 3, 0.25, '#b9bcc6', 649.95, 4.7, -7.68); box(4.2, 0.8, 0.2, '#b9bcc6', 651.6, 8.6, -7.72);
  // the counter, the bread basket, the price card, the bell
  box(12, 2.8, 2.4, { fab: 'planks', c: '#8a5a34', bump: 1.4 }, CTR.x, 1.4, CTR.z); box(12.4, 0.3, 2.8, { fab: 'concrete', c: '#f1ece0', bump: 0.6 }, CTR.x, CTR.top - 0.15, CTR.z);
  box(11.2, 0.25, 0.12, '#d9a441', CTR.x, 2.2, CTR.z + 1.24);
  rb(2.2, 0.8, 1.5, { fab: 'knit', c: '#c9a66b' }, 636.4, CTR.top + 0.4, CTR.z + 0.2, scene, 0.2);
  for (let i = 0; i < 5; i++) { const b = cyl(0.22, 2.6, M('#d89a4e', { roughness: 0.7 }), 635.6 + i * 0.4, CTR.top + 1.2, CTR.z + 0.2 + (i % 2 ? 0.25 : -0.25), scene, 10); b.rotation.z = 0.35 - i * 0.12; }
  const pc = sign('BREAD:\n1 KNOCK-KNOCK', 2.2, 1.3, { fg: '#1f6b45' }); pc.position.set(637.9, CTR.top + 0.85, CTR.z + 0.9); pc.rotation.x = -0.12; scene.add(pc); box(0.1, 0.4, 0.5, DARKWOOD, 637.9, CTR.top + 0.2, CTR.z + 0.7);
}
box(11.6, 0.6, 3.4, { fab: 'planks', c: '#6b4528', bump: 1.4 }, CTR.x, 0.3, -7.2);   // the step Mister Pell stands on behind the counter
// the till: its drawer opens toward Mister Pell, its little screen faces the customer
const TILL = new THREE.Group(); TILL.position.set(CTR.x, CTR.top, CTR.z - 0.3); scene.add(TILL);
TILL.add(at(rbox(2.0, 1.2, 1.7, { fab: 'concrete', c: '#c0392b', bump: 0.4 }, 0.12), 0, 0.6, 0), at(rbox(1.7, 0.18, 0.9, '#2b2d42', 0.05), 0, 1.25, -0.25, -0.25, 0, 0));
for (let i = 0; i < 9; i++) TILL.add(at(rbox(0.36, 0.14, 0.24, '#f4f1e8', 0.04), -0.5 + (i % 3) * 0.5, 1.37 + Math.floor(i / 3) * 0.06, -0.5 + Math.floor(i / 3) * 0.24, -0.25, 0, 0));
TILL.add(at(rbox(1.5, 0.62, 0.12, '#2b2d42', 0.04), 0, 0.62, 0.86));
const TDRAW = at(rbox(1.8, 0.4, 1.5, '#d9a441', 0.05), 0, 0.3, -0.05); TILL.add(TDRAW);
const SCR = { idle: label('- - -', 1.3, 0.48, { bg: '#123320', fg: '#56f08a' }), paid: label('PAID', 1.3, 0.48, { bg: '#123320', fg: '#56f08a' }) };
for (const k in SCR) { SCR[k].position.set(0, 0.62, 0.93); TILL.add(SCR[k]); }
function till(open = 0, paid = false) { TDRAW.position.z = -0.05 - 0.6 * sm(open); SCR.idle.visible = !paid; SCR.paid.visible = paid; }
// the crate of apples by the door, and the apples that spill out of it
const CRATE = new THREE.Group(); scene.add(CRATE); const CRATEP = { x: 637.67, z: 5.52 }, CRY = -0.625;   // just right of Dash's way to the door; it tips away from him
{ const W = { fab: 'planks', c: '#c08a52', bump: 1.4 }; CRATE.add(at(rbox(2.6, 0.16, 1.9, W, 0.03), 0, 0.08, 0)); for (const s of [-1, 1]) { CRATE.add(at(rbox(2.6, 1.1, 0.12, W, 0.03), 0, 0.6, s * 0.89), at(rbox(0.12, 1.1, 1.9, W, 0.03), s * 1.24, 0.6, 0)); }
  const st = label('APPLES', 1.6, 0.5, { bg: '#c08a52', fg: '#5a2a12' }); st.position.set(0, 0.7, 0.96); CRATE.add(st); }
const APM = M('#d7263d', { roughness: 0.45 }), APLEAF = M('#2f9d55');
const APPLES = Array.from({ length: 22 }, (_, i) => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), APM); a.castShadow = true; g.add(a); g.add(at(rbox(0.05, 0.16, 0.05, '#5a3a22', 0.02), 0, 0.32, 0), at(rbox(0.16, 0.04, 0.09, APLEAF, 0.02), 0.09, 0.33, 0)); scene.add(g); return g; });
const APIN = APPLES.map((_, i) => { const layer = Math.floor(i / 12), j = i % 12; return [-0.9 + (j % 4) * 0.6 + layer * 0.3, 0.46 + layer * 0.5, -0.55 + Math.floor(j / 4) * 0.55 + layer * 0.27]; });
let apOut = null;      // where each apple ends up on the floor, picked once so they never roll into anybody
function apples(tip = 0, spill = -1) { CRATE.visible = true; const a = (PI / 2) * sm(tip), off = new THREE.Vector3();   // the crate tips over its +x edge (kicked from the door side)
  off.set(1.3 - 1.3 * Math.cos(a), 1.3 * Math.sin(a), 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), CRY); CRATE.rotation.set(0, CRY, -a); CRATE.position.set(CRATEP.x + off.x, off.y, CRATEP.z + off.z);
  if (!apOut) { const r = rng(77), keep = [[643.6, 3.6], [648.4, 3.4], [645.0, 8.0], [649.8, 8.4]], out = [];
    const seg = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - ax - dx * u, z - az - dz * u); };
    const near = (x, z) => keep.some(([a, b]) => Math.hypot(x - a, z - b) < 1.9) || seg(x, z, 635.4, 3.6, 632.6, 6.4) < 2.6;
    for (let i = 0; i < APPLES.length; i++) { let x, z, n = 0; do { const a = r() * TAU, d = 2.4 + r() * 7.0; x = CRATEP.x + 1.5 + Math.cos(a) * d; z = CRATEP.z + Math.sin(a) * d * 0.75; n++; }
      while ((near(x, z) || x < 629 || x > 652 || z < 0.5 || z > 11.2 || keep.some(([a, b]) => seg(a, b, CRATEP.x + 1.5, CRATEP.z, x, z) < 1.3)) && n < 400); out.push([x, z, r() * 0.35]); } apOut = out; }
  APPLES.forEach((g, i) => { g.visible = true; const [ix, iy, iz] = APIN[i]; const local = new THREE.Vector3(ix, iy, iz).applyEuler(CRATE.rotation).add(CRATE.position);
    if (spill < 0) { g.position.copy(local); g.rotation.set(0, i, 0); return; } const [ox, oz, dl] = apOut[i], u = clamp((spill - dl) / 0.9), e = eo(u);
    g.position.set(lerp(local.x, ox, e), Math.max(0.3, lerp(local.y, 0.3, e) + Math.sin(u * PI) * 0.5 * (1 - u)), lerp(local.z, oz, e)); g.rotation.set(spill * 7 + i, 0, spill * 5); }); }
function noApples() { CRATE.visible = false; APPLES.forEach(a => a.visible = false); }
// two apples in change, on the counter
const CHANGE = [0, 1].map(i => { const g = APPLES[0].clone(true); g.position.set(639.2 + i * 0.7, CTR.top + 0.3, CTR.z + 0.7); g.rotation.y = i * 2; scene.add(g); return g; });
// the side shelf by the door that Dash grabs for
{ const X = 627.3; box(1.6, 7.0, 0.25, WOOD, X, 3.5, 3.0); box(1.6, 7.0, 0.25, WOOD, X, 3.5, 9.4); for (const y of [0.4, 2.6, 4.8, 6.9]) box(1.6, 0.25, 6.6, WOOD, X, y, 6.2);
  const r = rng(91); for (const y of [0.525, 2.725, 4.925]) for (let z = 3.6; z < 8.9; z += 0.8) { if (r() < 0.25) continue; cyl(0.32, 0.8, M(['#ff8a1f', '#22c7b8', '#e03131', '#ffd43b'][Math.floor(r() * 4)], { roughness: 0.4, metalness: 0.3 }), X, y + 0.4, z, scene, 12); } }
// the street outside the shop's door and window
{ const Z0 = SFZ + 0.6; box(90, 0.3, 4.6, TX.walk, SX, -0.15, Z0 + 2.3); box(90, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, SX, 0.0, Z0 + 4.85); box(90, 0.12, 12, TX.asphalt, SX, -0.2, Z0 + 11.1);
  for (let x = SX - 44; x < SX + 46; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, -0.13, Z0 + 11.1).castShadow = false; box(90, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, SX, 0.0, Z0 + 17.35); box(90, 0.3, 4.2, TX.walk, SX, -0.15, Z0 + 19.7);
  box(140, 0.3, 90, TX.grass, SX, -0.45, Z0 + 66); lamp(SX - 2, Z0 + 3.4); hydrant(SX + 12, Z0 + 3.4);
  for (const [hx, wall, roof, door] of [[SX - 22, '#9fc5e8', '#4a5568', '#f4f1e8'], [SX + 2, '#f2a7b5', '#7a4a3a', '#3f7d5a'], [SX + 26, '#d9c2ef', '#7443e0', '#ffd43b']]) { const g = new THREE.Group(); g.position.set(hx, 0, Z0 + 34); g.rotation.y = PI; scene.add(g);
    box(18, 10, 12, { fab: 'planks', c: wall, bump: 1.5 }, 0, 5, 0, g); for (const s of [-1, 1]) { const rf = box(12, 0.5, 14, { fab: 'roof', c: roof, bump: 2.2 }, s * 5, 12.9, 0, g); rf.rotation.z = -s * 0.6; }
    { const sh = new THREE.Shape(); sh.moveTo(-9.2, 10); sh.lineTo(9.2, 10); sh.lineTo(0, 16.3); sh.closePath(); const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false }), M(wall, { roughness: 0.9 })); gb.position.z = -6; g.add(gb); }
    box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 3.2, 6.1, g); for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, WIN, s * 5.4, 5.6, 6.18, g); } }
  for (const [x, z, s] of [[SX - 34, Z0 + 28, 1.2], [SX + 14, Z0 + 27, 1.1], [SX + 40, Z0 + 29, 1.3], [SX - 10, Z0 + 52, 1.5], [SX + 30, Z0 + 54, 1.4]]) tree(x, z, s);
  const r = rng(52); for (let i = 0; i < 30; i++) pine(SX - 70 + i * 5 + r() * 2, Z0 + 64 + r() * 14, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }

// ---------- props held or shown ----------
// Mister Pell's shop apron
t1.body.add(at(rbox(1.7, 1.9, 0.08, { fab: 'fleece', c: '#2f8f5a' }, 0.04), 0, 0.9, 0.54), at(rbox(0.9, 0.5, 0.05, { fab: 'fleece', c: '#277a4c' }, 0.03), 0, 0.55, 0.6));
// Dash's baguette and Mochi's lollipop: gripped in the fist, standing up out of it (arm forward, forearm level)
const BAG = new THREE.Group(); dash.aR.el.add(BAG); { const b = cyl(0.26, 3.0, M('#d89a4e', { roughness: 0.7 }), 0, 0, 0.7, BAG, 12); b.rotation.x = PI / 2; for (let k = 0; k < 3; k++) { const s = box(0.06, 0.4, 0.2, '#f3d9a0', 0, 0.22, 0.0 + k * 0.7, BAG); s.rotation.x = 0.6; s.castShadow = false; } }
BAG.position.set(0, -0.86, 0);
const LOLLY = new THREE.Group(); mochi.aR.el.add(LOLLY); { const s = cyl(0.06, 1.5, '#fffdf2', 0, 0, 0.6, LOLLY, 8); s.rotation.x = PI / 2;
  const sw = canvasTex(256, 256, (g) => { g.fillStyle = '#ff5d8f'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = '#fff6e6'; g.lineWidth = 22; g.beginPath(); for (let a = 0; a < 6 * PI; a += 0.1) { const rr = 8 + a * 6.2; g.lineTo(128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr); } g.stroke(); });
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 28), [M('#ff5d8f'), new THREE.MeshStandardMaterial({ map: sw, roughness: 0.3 }), new THREE.MeshStandardMaterial({ map: sw, roughness: 0.3 })]); d.position.set(0, 0, 1.55); LOLLY.add(d); }
LOLLY.position.set(0, -0.86, 0);
// Grandma's turkey, on a plate
const TURKEY = new THREE.Group(); scene.add(TURKEY); { cyl(1.3, 0.12, '#fffdf2', 0, 0.06, 0, TURKEY, 28); const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), M('#b8682d', { roughness: 0.5 })); b.scale.set(1.05, 0.62, 0.85); b.position.y = 0.62; b.castShadow = true; TURKEY.add(b);
  for (const s of [-1, 1]) { const l = cyl(0.2, 0.9, M('#a85a24', { roughness: 0.5 }), s * 0.7, 0.75, 0.55, TURKEY, 10); l.rotation.set(1.1, 0, s * 0.35); const k = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), M('#fffdf2')); k.position.set(s * 0.86, 0.98, 0.95); TURKEY.add(k); } }
const DYNP = [CRATE, TILL, ...CHANGE, TURKEY, POUF, ...CURT];
[mail, gran, milo, zara, dash, mom, mochi, t1, t2, k1, k2].forEach(registerColliders);
