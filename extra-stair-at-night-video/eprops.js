// ====================== THE EMPTY CHAIR: the dinner table, the chair nobody sits in, Mister Pell's porch, the storm ======================
// ---------- the dinner table in Milo's living room (in front of the window) ----------
const TBX = 404, TZ = 3.0, TTOP = 2.3;                    // table centre and top height
const TBL = new THREE.Group(); TBL.position.set(TBX, 0, TZ); scene.add(TBL);
{ const WD = { fab: 'planks', c: '#8a5a34', bump: 1.4 }, CL = { fab: 'stripes', c: '#fffdf2', c2: '#f3d9d4', n: 8 };
  rb(12.4, 0.26, 4.6, WD, 0, TTOP - 0.13, 0, TBL, 0.06);                                         // the top
  box(11.6, 0.03, 1.4, CL, 0, TTOP + 0.015, 0.9, TBL).castShadow = false;                          // a runner down the middle
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb(0.42, TTOP - 0.26, 0.42, WD, sx * 5.75, (TTOP - 0.26) / 2, sz * 1.8, TBL, 0.05);
  for (const sz of [-1, 1]) box(11.1, 0.34, 0.14, WD, 0, TTOP - 0.43, sz * 1.8, TBL); for (const sx of [-1, 1]) box(0.14, 0.34, 3.2, WD, sx * 5.75, TTOP - 0.43, 0, TBL); }
// a dining chair; the sitter's hips sit 0.5 behind the seat centre. Local front = +z
const SEAT = 0.52;
function mkDchair(col) { const g = new THREE.Group(); scene.add(g); const WD = { fab: 'planks', c: '#7a4a2c', bump: 1.2 };
  rb(2.6, 0.18, 1.85, WD, 0, SEAT - 0.09, -0.42, g, 0.05); rb(2.4, 0.08, 1.65, { fab: 'knit', c: col }, 0, SEAT + 0.04, -0.38, g, 0.04);          // seat and cushion: they end before the shins hang down
  for (const sx of [-1, 1]) for (const sz of [-1.2, 0.35]) rb(0.22, SEAT - 0.18, 0.22, WD, sx * 1.18, (SEAT - 0.18) / 2, sz, g, 0.04);
  for (const sx of [-1, 1]) rb(0.24, 2.9, 0.24, WD, sx * 1.18, SEAT + 1.45, -1.25, g, 0.05);                                                    // back posts
  for (const y of [1.3, 1.95, 2.6]) rb(2.4, 0.32, 0.16, WD, 0, SEAT + y, -1.25, g, 0.05);                                                      // back rails, below the sitter's head
  return g; }
// seats: [x, z, ry] of the sitter's hips
const SEATS = { mom: [395.6, TZ, PI / 2], empty: [412.4, TZ, -PI / 2], milo: [399.7, TZ - 3.1, 0], mochi: [404, TZ - 3.1, 0], gran: [408.3, TZ - 3.1, 0] };
const EX = SEATS.empty[0], EZ = SEATS.empty[1];
const DCH = {}; for (const [k, col] of [['mom', '#2bb5a6'], ['empty', '#c8553d'], ['milo', '#ff8a1f'], ['mochi', '#ff9ec4'], ['gran', '#b06ad9']]) { DCH[k] = mkDchair(col); const [x, z, ry] = SEATS[k]; DCH[k].position.set(x, 0, z); DCH[k].rotation.y = ry; DCH[k].userData.home = [x, z, ry]; }
// a place setting: plate, mashed potatoes, peas, a glass of milk. Local: towards the diner = +z
// (review fix 2026-11-27: smooth, high-resolution food and dishes that never overlap; the owner found the old ones low quality and merging)
const lathe = (pts, seg, mat) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
const PLR = 0.72;                                          // plate radius: neighbouring plates keep at least 0.15 apart
const PLATEM = M('#fbfbf8', { roughness: 0.28 }), RIMM = M('#5b8fd9', { roughness: 0.35 });
const MASHM = M('#fff0c2', { roughness: 0.85 }), BUTM = M('#ffd84d', { roughness: 0.25, emissive: '#ffb300', emissiveIntensity: 0.08 });
const PEAMS = ['#5cbf3a', '#66c944', '#52b333'].map(c => M(c, { roughness: 0.38 }));
const GLASSM = M('#e6f4ff', { transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }), MILKM = M('#fcfcf7', { roughness: 0.3 });
function mkPlate(parent, y) { const g = new THREE.Group(); g.position.y = y; parent.add(g);
  g.add(lathe([[0, 0], [0.44, 0], [0.47, 0.012], [0.5, 0.035], [PLR - 0.04, 0.072], [PLR, 0.088], [PLR - 0.01, 0.1], [PLR - 0.05, 0.092], [0.5, 0.055], [0.47, 0.046], [0, 0.046]], 72, PLATEM));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(PLR - 0.075, 0.012, 8, 72), RIMM); rim.rotation.x = PI / 2; rim.position.y = 0.088; g.add(rim);   // a blue line on the rim, raised clear of the glaze
  return g; }
function mkMash(parent, x, z, r = 0.27, h = 0.22) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const pts = [[0, 0]]; for (let k = 0; k <= 14; k++) { const a = k / 14; pts.push([r * Math.cos(a * PI / 2) * (1 + 0.05 * Math.sin(k * 1.7)), h * Math.sin(a * PI / 2)]); }
  pts[pts.length - 1] = [0.06, h + 0.015]; pts.push([0.02, h + 0.06], [0, h + 0.065]);   // a soft swirl on top
  g.add(lathe(pts, 40, MASHM));
  { const b = at(rbox(0.13, 0.05, 0.13, BUTM, 0.02), 0.03, h + 0.02, 0.02, 0.18, 0.5, 0.12); b.castShadow = true; g.add(b); }
  return g; }
function mkPeas(parent, x, z, n = 19, seed = 17) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const r = rng(seed), got = [], R = 0.05, geo = new THREE.SphereGeometry(R, 18, 14);
  for (let tries = 0; got.length < n && tries < 4000; tries++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.15, px = Math.cos(a) * d * 0.95, pz = Math.sin(a) * d * 1.45;
    const layer = tries > 1500 ? 1 : 0, py = R + layer * R * 1.45; if (got.some(([qx, qy, qz]) => (qx - px) ** 2 + (qz - pz) ** 2 + (qy - py) ** 2 < (2.02 * R) ** 2)) continue;
    if (layer && (d > 0.09 || got.filter(([qx, qy, qz]) => qy < R * 1.1 && (qx - px) ** 2 + (qz - pz) ** 2 < (1.9 * R) ** 2).length < 2)) continue; got.push([px, py, pz]); }
  got.forEach(([px, py, pz], i) => { const m = new THREE.Mesh(geo, PEAMS[i % 3]); m.position.set(px, py, pz); m.castShadow = true; g.add(m); }); return g; }
function mkGlass(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const milkGeo = new THREE.CylinderGeometry(0.216, 0.198, 0.62, 48); milkGeo.translate(0, 0.31, 0); const milk = new THREE.Mesh(milkGeo, MILKM); milk.position.y = 0.062; milk.castShadow = true; g.add(milk);   // base at the glass floor; scale.y = how full
  const gl = lathe([[0, 0], [0.205, 0], [0.222, 0.012], [0.25, 0.86], [0.236, 0.865], [0.226, 0.86], [0.2, 0.055], [0, 0.055]], 48, GLASSM); gl.castShadow = false; gl.renderOrder = 2; g.add(gl);
  g.userData.milk = milk; return g; }
const milkLevel = (milk, m) => { milk.scale.y = Math.max(0.03, m); milk.visible = true; };
function mkPlace(full = true) { const g = new THREE.Group(); TBL.add(g);
  const plate = mkPlate(g, TTOP + 0.035);
  const pot = mkMash(plate, -0.2, 0.02, 0.245, 0.21); pot.position.y = 0.046;
  const peas = mkPeas(plate, 0.29, -0.01, 22); peas.position.y = 0.046;
  const glass = new THREE.Group(); glass.position.set(1.2, TTOP, 0.35); g.add(glass); const gw = mkGlass(glass, 0, 0, 0); const milk = gw.userData.milk;
  g.userData = { pot, peas, glass, milk, plate }; return g; }
const PLACE = {}; for (const k of Object.keys(SEATS)) { const p = mkPlace(); const [x, z, ry] = SEATS[k]; p.rotation.y = ry + PI; PLACE[k] = p;
  if (k === 'mom' || k === 'empty') p.position.set(Math.sign(x - TBX) * 5.4, 0, 0); else p.position.set((x - TBX) * 0.92, 0, -1.3); }
// a glass cover over the empty chair's plate at night, the salt shaker, the bowls in the middle
const DOME = new THREE.Mesh(new THREE.SphereGeometry(1.0, 24, 12, 0, TAU, 0, PI / 2), M('#e8f6ff', { transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1 })); DOME.scale.y = 0.75; TBL.add(DOME);
{ const k = cyl(0.12, 0.2, M('#d7dbe6', { metalness: 0.6, roughness: 0.3 }), 0, 0.78, 0, DOME, 10); k.scale.y = 1 / 0.75; }
const SALT = new THREE.Group(); TBL.add(SALT); cyl(0.2, 0.5, M('#ffffff', { roughness: 0.3 }), 0, TTOP + 0.25, 0, SALT, 14); { const c = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 8, 0, TAU, 0, PI / 2), M('#c0c6d4', { metalness: 0.7, roughness: 0.3 })); c.position.y = TTOP + 0.5; SALT.add(c); }
function mkBowl(x, z, R, H, col) { const b = new THREE.Group(); b.position.set(x, TTOP, z); TBL.add(b);
  b.add(lathe([[0, 0], [R * 0.55, 0], [R * 0.6, 0.03], [R * 0.9, H * 0.55], [R, H], [R - 0.05, H + 0.02], [R - 0.08, H], [R * 0.88, H * 0.6], [R * 0.5, 0.07], [0, 0.07]], 64, M(col, { roughness: 0.22 })));
  const lip = new THREE.Mesh(new THREE.TorusGeometry(R - 0.03, 0.022, 10, 64), M('#ffffff', { roughness: 0.3 })); lip.rotation.x = PI / 2; lip.position.y = H + 0.012; b.add(lip); return b; }
{ const b = mkBowl(-2.0, 0.95, 0.85, 0.5, '#3f66b8'); const m = mkMash(b, 0, 0, 0.6, 0.4); m.position.y = 0.24; }                                     // mashed potatoes
{ const b = mkBowl(2.0, 0.95, 0.72, 0.42, '#ffd43b'); const r = rng(9), geo = new THREE.SphereGeometry(0.07, 16, 12), got = [];                         // peas, heaped
  for (let tries = 0; got.length < 60 && tries < 2000; tries++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.5, px = Math.cos(a) * d, pz = Math.sin(a) * d, py = 0.34 + 0.12 * (1 - d / 0.5) + (r() < 0.3 ? 0.07 : 0);
    if (got.some(([qx, qy, qz]) => (qx - px) ** 2 + (qy - py) ** 2 + (qz - pz) ** 2 < 0.0196)) continue; got.push([px, py, pz]); }
  { const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.45, 0.24, 48), M('#3f8f2a', { roughness: 0.6 })); fill.position.y = 0.24; b.add(fill); }   // the peas below the top layer
  got.forEach(([px, py, pz], i) => { const m = new THREE.Mesh(geo, PEAMS[i % 3]); m.position.set(px, py, pz); m.castShadow = true; b.add(m); }); }
{ const c = new THREE.Group(); c.position.set(0, 0, 1.0); TBL.add(c); cyl(0.3, 0.2, M('#d9a441', { metalness: 0.6, roughness: 0.3 }), 0, TTOP + 0.1, 0, c, 14); cyl(0.12, 1.0, M('#fff6e0', { roughness: 0.6 }), 0, TTOP + 0.7, 0, c, 12);
  const fl = new THREE.Sprite(GLOW('rgba(255,250,220,1)', 'rgba(255,190,90,0.6)')); fl.scale.setScalar(0.7); fl.position.y = TTOP + 1.35; c.add(fl); TBL.userData.candle = fl; }
const tableLight = new THREE.PointLight('#ffc98a', 0, 40, 1.6); tableLight.position.set(TBX, 9, TZ + 2); scene.add(tableLight);
const roomLight = new THREE.PointLight('#ffe2bd', 0, 70, 1.2); roomLight.position.set(401, 17, 10); scene.add(roomLight);
const moonLight = new THREE.PointLight('#a8c0ff', 0, 60, 1.2); moonLight.position.set(404, 11, 2); scene.add(moonLight);
// a portrait of Grandpa on the wall, left of the window
const GPA = new THREE.Group(); GPA.position.set(396.2, 7.4, -7.55); scene.add(GPA); box(2.7, 3.3, 0.2, DARKWOOD, 0, 0, 0, GPA);   // covers the old frame on this spot completely
{ const t = canvasTex(256, 320, (g) => { g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#7a5a3a'; g.fillRect(60, 220, 136, 100); g.fillStyle = '#f0c9a5'; g.beginPath(); g.roundRect(70, 80, 116, 120, 24); g.fill();
    g.fillStyle = '#d9dbe3'; g.beginPath(); g.roundRect(64, 66, 128, 34, 14); g.fill(); g.fillStyle = '#1b1b22'; for (const x of [104, 152]) { g.beginPath(); g.ellipse(x, 136, 8, 11, 0, 0, 7); g.fill(); }
    g.fillStyle = '#d9dbe3'; g.beginPath(); g.ellipse(112, 170, 22, 9, -0.2, 0, 7); g.ellipse(144, 170, 22, 9, 0.2, 0, 7); g.fill(); g.strokeStyle = '#1b1b22'; g.lineWidth = 5; g.beginPath(); g.arc(128, 168, 18, 0.2 * PI, 0.8 * PI); g.stroke();
    g.fillStyle = 'rgba(90,60,30,0.18)'; g.fillRect(0, 0, 256, 320); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.75), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); p.position.z = 0.11; GPA.add(p); }
// the doorway to the hall, on the right-hand wall
const HALLD = new THREE.Group(); HALLD.position.set(415.95, 0, 14); scene.add(HALLD);
for (const s of [-1, 1]) box(0.5, 8.6, 0.6, WHITE, -0.05, 4.3, s * 2.35, HALLD); box(0.5, 0.6, 5.3, WHITE, -0.05, 8.9, 0, HALLD);
{ const d = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 8.6), new THREE.MeshBasicMaterial({ color: '#05070d' })); d.rotation.y = -PI / 2; d.position.set(-0.1, 4.3, 0); HALLD.add(d); }
// a blanket the kids hide under, and the cracker bag
const BLANKET = new THREE.Group(); scene.add(BLANKET); { const PL = { fab: 'plaid', c: '#3f66b8', d: '#1f3f8f', l: '#ffd43b', n: 3 }; BLANKET.add(at(rbox(7.2, 0.3, 2.6, PL, 0.14), 0, 0, -0.25), at(rbox(7.2, 2.7, 0.3, PL, 0.14), 0, -1.35, -1.4)); }
const CRACK = new THREE.Group(); CRACK.position.set(0, -0.95, 0.62); mochi.aL.el.add(CRACK); CRACK.add(at(rbox(0.8, 1.0, 0.32, { fab: 'fleece', c: '#e03131' }, 0.08), 0, 0, 0)); { const l = label('CRACKERS', 0.72, 0.3, { bg: '#ffd43b', fg: '#c81e1e' }); l.position.set(0, 0.12, 0.17); CRACK.add(l); }
// Grandma's robe: a fluffy pink layer over her shirt, with a belt
const ROBE = new THREE.Group(); gran.body.add(ROBE); ROBE.add(at(rbox(2.14, 2.06, 1.14, { fab: 'fleece', c: '#f7a8c4', bump: 1.6 }, 0.16), 0, 1.0, 0), at(rbox(2.18, 0.2, 1.18, { fab: 'fleece', c: '#d9668f' }, 0.06), 0, 0.5, 0), at(rbox(0.7, 1.9, 0.06, '#fff0f6', 0.03), 0, 1.05, 0.58));


// ---------- two small dining nooks: Zara's house and Dash's house (far off, x 600 and 640) ----------
function nook(x0, wall, trim, floorC, cols) { const g = { x: x0 };
  box(24, 0.4, 20, { fab: 'planks', c: floorC, bump: 1.5 }, x0, -0.16, 2);
  box(24, 16, 0.6, wall, x0, 8, -6.3); for (const s of [-1, 1]) box(0.6, 16, 20, wall, x0 + s * 12.3, 8, 3.7);
  box(24, 3.0, 0.2, trim, x0, 1.5, -5.92);
  // a window with a night view, fully enclosed by its frame
  box(7.0, 5.4, 0.5, WHITE, x0 + 4.6, 7.8, -5.9); { const t = canvasTex(256, 192, (c) => { const gr = c.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, '#0b1636'); gr.addColorStop(1, '#2a4a86'); c.fillStyle = gr; c.fillRect(0, 0, 256, 192); c.fillStyle = '#f4f7ff'; c.beginPath(); c.arc(190, 52, 20, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.8)'; const r = rng(x0); for (let i = 0; i < 40; i++) c.fillRect(r() * 256, r() * 120, 2, 2); c.fillStyle = '#16213f'; c.fillRect(0, 150, 256, 42); for (const [x, w, h] of [[10, 50, 40], [80, 60, 30], [160, 70, 45]]) { c.fillStyle = '#1d2a4d'; c.fillRect(x, 192 - h - 30, w, h); c.fillStyle = '#ffcf70'; c.fillRect(x + 12, 192 - h - 18, 10, 10); } });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 4.4), new THREE.MeshBasicMaterial({ map: t })); p.position.set(x0 + 4.6, 7.8, -5.62); scene.add(p); box(0.18, 4.4, 0.2, WHITE, x0 + 4.6, 7.8, -5.55); box(6.0, 0.18, 0.2, WHITE, x0 + 4.6, 7.8, -5.55); }
  // a picture and a ceiling lamp glow
  box(3.0, 2.4, 0.2, DARKWOOD, x0 - 5, 8.4, -5.9); box(2.6, 2.0, 0.1, cols[3], x0 - 5, 8.4, -5.76);
  const T = new THREE.Group(); T.position.set(x0, 0, 1.5); scene.add(T); const WD = { fab: 'planks', c: '#a8703a', bump: 1.4 };
  rb(6.4, 0.26, 4.4, WD, 0, TTOP - 0.13, 0, T, 0.06); for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb(0.4, TTOP - 0.26, 0.4, WD, sx * 2.8, (TTOP - 0.26) / 2, sz * 1.7, T, 0.05);
  for (const sz of [-1, 1]) box(5.2, 0.34, 0.14, WD, 0, TTOP - 0.43, sz * 1.7, T); for (const sx of [-1, 1]) box(0.14, 0.34, 3.0, WD, sx * 2.8, TTOP - 0.43, 0, T);
  g.seats = { a: [x0 - 4.9, 1.5, PI / 2], b: [x0, 1.5 - 3.0, 0], e: [x0 + 4.9, 1.5, -PI / 2] };
  for (const [k, [x, z, ry]] of Object.entries(g.seats)) { const c = mkDchair(cols[{ a: 0, b: 1, e: 2 }[k]]); c.position.set(x, 0, z); c.rotation.y = ry; const p = mkPlace(); T.add(p); p.rotation.y = ry + PI; if (k === 'b') p.position.set(0, 0, -1.25); else p.position.set(Math.sign(x - x0) * 2.4, 0, 0); }
  { const b = new THREE.Group(); b.position.set(-0.6, 0, 0.4); T.add(b); cyl(0.7, 0.45, M(cols[1], { roughness: 0.4 }), 0, TTOP + 0.22, 0, b, 24, 0.5); for (const [dx, dz, r] of [[0, 0, 0.45], [0.2, 0.15, 0.35]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), M('#e8a54a', { roughness: 0.8 })); m.scale.y = 0.6; m.position.set(dx, TTOP + 0.45, dz); b.add(m); } }
  g.light = new THREE.PointLight('#ffe2bd', 0, 50, 1.2); g.light.position.set(x0 + 2, 12, 8); scene.add(g.light); return g; }
const NOOKZ = nook(600, { fab: 'stripes', c: '#f3c9d9', c2: '#eeb9cd', n: 1, ratio: 0.5 }, { fab: 'planks', c: '#fff6f0', bump: 1.2 }, '#c08a5a', ['#b06ad9', '#f4f1e8', '#ff5d8f', '#a8d8ea']);
const NOOKD = nook(640, { fab: 'stripes', c: '#bfe0c8', c2: '#b0d6bb', n: 1, ratio: 0.5 }, { fab: 'planks', c: '#f4f1e8', bump: 1.2 }, '#8a6a4a', ['#2a74f0', '#f4f1e8', '#ffd43b', '#ffd9a0']);

// ---------- Mister Pell's house across the street: stoop, porch lamp, the can of beans ----------
const PH = { x: 404, z: -45.9 };
const STOOP = rb(5.2, 0.75, 2.6, { fab: 'concrete', c: '#b9bcc6' }, PH.x, 0.075, PH.z + 1.35, scene, 0.06);   // top at 0.45, set into the lawn
const PLAMPM = M('#fff3b0', { emissive: '#ffcf70', emissiveIntensity: 2.0 }); rb(0.6, 0.8, 0.5, PLAMPM, PH.x + 2.6, 7.3, PH.z + 0.3, scene, 0.12); box(0.8, 0.14, 0.7, '#2b2d42', PH.x + 2.6, 7.76, PH.z + 0.3);
const PGLOW = new THREE.Sprite(GLOW('rgba(255,245,210,1)', 'rgba(255,200,110,0.5)')); PGLOW.scale.setScalar(3.6); PGLOW.position.set(PH.x + 2.6, 7.3, PH.z + 0.7); scene.add(PGLOW);
const porchLight = new THREE.PointLight('#ffcf80', 0, 26, 1.5); porchLight.position.set(PH.x + 2.2, 7.0, PH.z + 2.5); scene.add(porchLight);
// the can (and its spoon) in Pell's hands; the lid is on at the door (his can opener is electric), off on the porch
// (review fix 2026-11-27: the owner saw Pell "not really eating" and the spoon and beans moving strangely; now the can is held upright and open,
//  and the spoon goes from the beans to his mouth: eatAt() below)
function mkCan() { const g = new THREE.Group(); const TIN = M('#c3c9d4', { metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide });
  g.add(lathe([[0, -0.43], [0.35, -0.43], [0.36, -0.41], [0.36, 0.4], [0.37, 0.42], [0.355, 0.43], [0.34, 0.41], [0.34, -0.4], [0, -0.4]], 40, TIN));   // an open tin with a rolled rim
  for (const y of [-0.3, 0.3]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.362, 0.012, 6, 40), TIN); r.rotation.x = PI / 2; r.position.y = y; g.add(r); }
  { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.372, 0.372, 0.46, 40, 1, true), M('#e07a2f', { roughness: 0.5 })); g.add(l); }
  const lab = label('BEANS', 0.52, 0.26, { bg: '#e07a2f', fg: '#fffdf2' }); lab.position.set(0, 0, 0.378); g.add(lab);
  const beans = new THREE.Group(); g.add(beans); beans.position.y = 0.3; { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.04, 40), M('#9a3f1c', { roughness: 0.35 })); beans.add(s); const r = rng(5), geo = new THREE.SphereGeometry(0.06, 12, 9);
    for (let i = 0; i < 22; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.27, m = new THREE.Mesh(geo, M(i % 2 ? '#c65a25' : '#b04a1e', { roughness: 0.3 })); m.scale.set(1.35, 0.6, 0.85); m.rotation.y = r() * PI; m.position.set(Math.cos(a) * d, 0.025, Math.sin(a) * d); beans.add(m); } }
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 40), TIN); lid.position.y = 0.415; g.add(lid);
  g.userData = { beans, lid }; return g; }
const CANH = mkCan(); CANH.position.set(0, -1.15, 0.42); walker.aL.el.add(CANH);
// the spoon, gripped through the middle of Pell's right fist; +z runs from the fist to the bowl (SPB, 1.35 out)
const SPN = 1.35; const SPOON = new THREE.Group(); SPOON.position.set(0, -0.85, 0); walker.aR.el.add(SPOON);
{ const SM = M('#e3e7ef', { metalness: 0.75, roughness: 0.22, side: THREE.DoubleSide }); SPOON.add(at(rbox(0.13, 0.06, 1.25, SM, 0.03), 0, 0, 0.48));
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 12, 0, TAU, PI / 2, PI / 2), SM); b.scale.set(1, 0.5, 1.35); b.position.set(0, 0.02, SPN); SPOON.add(b); }
const SPB = new THREE.Group(); SPB.position.set(0, 0.0, SPN); SPOON.add(SPB); const SPBM = [M('#c65a25', { roughness: 0.3 }), M('#b04a1e', { roughness: 0.3 })]; { const r = rng(8), geo = new THREE.SphereGeometry(0.055, 10, 8); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(geo, SPBM[i % 2]); m.scale.set(1.3, 0.6, 0.85); m.position.set((r() - 0.5) * 0.16, 0.0 + (i > 2 ? 0.04 : 0), (r() - 0.5) * 0.24); SPB.add(m); } }
// two-bone reach: the grip (gx, gy, gz in the forearm) goes to world point F. The elbow bends forward and never sharper than 0.8 rad
// (visual rule), so a point too close is met as near as the arm allows. The elbow points towards `pole` (body frame, x outwards for either
// arm, then up, forward), by default out and down, so the arm keeps clear of the body and the head.
const _rv = new THREE.Vector3(), _rf = new THREE.Vector3(), _rp = new THREE.Vector3(), _re = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x1 = new THREE.Vector3(), _x2 = new THREE.Vector3(), _rq = new THREE.Quaternion(), _rq2 = new THREE.Quaternion();
function reach(c, arm, F, grip = [0, -0.85, 0], pole = [0.8, -0.6, -0.1]) { const sh = arm.sh, body = sh.parent; body.updateWorldMatrix(true, false);
  _rf.copy(F); body.worldToLocal(_rf).sub(sh.position); const d = _rf.length(); const [gx, gy, gz] = grip;
  const v = (th) => _rv.set(gx, -1 + gy * Math.cos(th) + gz * Math.sin(th), -gy * Math.sin(th) + gz * Math.cos(th));
  let lo = 0, hi = 0.8; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (v(m).length() > d) lo = m; else hi = m; }
  const th = (lo + hi) / 2; arm.el.rotation.set(-th, 0, 0); v(th).normalize(); _rf.normalize();
  _re.set(_rv.x * _rv.y, -1 + _rv.y * _rv.y, _rv.z * _rv.y);   // the elbow's offset from the shoulder-grip line, at rest
  _re.normalize(); _rp.set(pole[0] * Math.sign(sh.position.x), pole[1], pole[2]); _rp.addScaledVector(_rf, -_rp.dot(_rf)).normalize();                       // where it should point
  _m1.makeBasis(_rv, _re, _x1.crossVectors(_rv, _re)); _m2.makeBasis(_rf, _rp, _x2.crossVectors(_rf, _rp)); _m2.multiply(_m1.transpose()); sh.quaternion.setFromRotationMatrix(_m2); }
// keep a held object upright, facing where the holder faces
function upright(o, c) { o.parent.updateWorldMatrix(true, false); o.parent.getWorldQuaternion(_rq); _rq2.setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.root.rotation.y); o.quaternion.copy(_rq.invert().multiply(_rq2)); }
// the point just in front of a character's mouth
function mouthAt(c) { const f = Object.values(c.faces).find(x => x.visible); const p = wpos(f), ry = c.root.rotation.y; return p.add(new THREE.Vector3(Math.sin(ry) * 0.3, -0.24, Math.cos(ry) * 0.3)); }
// Pell eats: u = phase of one spoonful (0 scoop in the dish, 0.2-0.45 up to the mouth, 0.45-0.62 at the mouth, 0.62-0.85 back down)
// dish = a world point in the food; the spoon's bowl follows it exactly, the fist follows the bowl
function eatAt(c, u, dish, o = {}) { u = ((u % 1) + 1) % 1; const ry = c.root.rotation.y, fw = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), sd = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry));
  const up = u < 0.2 ? 0 : u < 0.45 ? smooth((u - 0.2) / 0.25) : u < 0.62 ? 1 : u < 0.85 ? 1 - smooth((u - 0.62) / 0.23) : 0;
  const stir = u < 0.2 ? Math.sin(u / 0.2 * PI) : 0;
  c.neck.rotation.x = (o.nod ?? 0.12) * up - 0.06 * pulse(u, 0.6, 0.3);                     // he leans into the spoonful, then chews
  const M0 = mouthAt(c), D = dish.clone().add(new THREE.Vector3(0, -0.04 * stir, 0)).addScaledVector(fw, 0.05 * stir);
  const B = D.clone().lerp(M0, up); B.y += 0.35 * Math.sin(up * PI);                         // the bowl's path: an arc from the dish to the mouth
  const dDish = o.dirDish || [0.45, 0.85, -0.15], dMouth = o.dirMouth || [0.5, -0.45, 0.75];  // where the fist sits from the bowl: [side, up, forward]
  const dv = (a) => new THREE.Vector3().addScaledVector(sd, a[0]).add(new THREE.Vector3(0, a[1], 0)).addScaledVector(fw, a[2]).normalize();
  const dir = dv(dDish).lerp(dv(dMouth), up).normalize(); const F = B.clone().addScaledVector(dir, SPN);
  SPOON.visible = true; reach(c, c.aR, F, [0, -0.85, 0], o.pole); SPOON.position.set(0, -0.85, 0); SPOON.lookAt(B);
  SPOON.translateZ(Math.max(-0.35, Math.min(0.2, wpos(SPOON).distanceTo(B) - SPN)));          // the handle slides in the fist, so the bowl stops at the target and never goes into the face
  SPB.visible = u > 0.12 && u < 0.5; const fc = o.food || ['#c65a25', '#b04a1e']; SPBM[0].color.set(fc[0]); SPBM[1].color.set(fc[1]);                                                          // a spoonful: picked up in the dish, gone at the mouth
  face(c, u > 0.36 && u < 0.5 ? 'talk' : (o.f || 'flat'));
  return { B, F }; }
// drips from Pell's hat brim while he stands in the doorway
const DRIPS = [...Array(6)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.8 })); m.scale.y = 2.2; m.visible = false; scene.add(m); return m; });
// ---------- rain that only falls outside (never in the living room) ----------
const RN = 900, RAIN2 = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 1.9, 0.04), new THREE.MeshBasicMaterial({ color: '#b9c9ee', transparent: true, opacity: 0.5 }), RN); RAIN2.frustumCulled = false; RAIN2.visible = false; scene.add(RAIN2);
const rain2Seed = Array.from({ length: RN }, (_, i) => { const r = rng(i * 17 + 3); return [r(), r(), r(), 0.8 + r() * 0.5]; });
function rain2(t) { RAIN2.visible = true; const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.45));
  rain2Seed.forEach(([a, b, c, sp], i) => { const y = 30 - ((b * 32 + t * 30 * sp) % 32); const x = 372 + a * 66 + (30 - y) * 0.48, z = -9.6 - c * 48; m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)); RAIN2.setMatrixAt(i, m); }); RAIN2.instanceMatrix.needsUpdate = true; }
// ---------- moods for this story ----------
MOODS.evening = { ...MOODS.night, hs: '#a8b4e0', hi: 1.15, sc: '#9db8ff', si: 0.8, win: '#ffcf70', wi: 1.6, li: 2.2, ex: 1.08 }; CLOUDCOL.evening = CLOUDCOL.night;
MOODS.midnight = { ...MOODS.night, hs: '#7f9fe0', hi: 1.25, sc: '#9db8ff', si: 0.9, win: '#ffcf70', wi: 0.15, li: 2.0, ex: 1.12 }; CLOUDCOL.midnight = CLOUDCOL.night;
MOODS.stormin = { ...MOODS.storm, hi: 1.05, si: 0.7, win: '#1a2030', wi: 0.0, li: 0.0, ex: 1.08 }; CLOUDCOL.stormin = CLOUDCOL.storm;
MOODS.storm2 = { ...MOODS.storm, win: '#1a2030', wi: 0.0, li: 0.0 }; CLOUDCOL.storm2 = CLOUDCOL.storm;
[walker, gran, mochi].forEach(registerColliders);
// dinner as it is set on a normal evening
function ereset() { for (const k of Object.keys(DCH)) { const [x, z, ry] = DCH[k].userData.home; DCH[k].position.set(x, 0, z); DCH[k].rotation.set(0, ry, 0); DCH[k].visible = true; }
  for (const p of Object.values(PLACE)) { p.visible = true; p.userData.pot.visible = p.userData.peas.visible = true; milkLevel(p.userData.milk, 1); p.userData.glass.visible = true; p.userData.glass.position.set(1.2, TTOP, 0.35); p.userData.glass.rotation.set(0, 0, 0); if (p.userData.glass.parent !== p) p.add(p.userData.glass); }
  DOME.visible = false; SALT.position.set(-3.6, 0, 1.3); SALT.visible = true; tableLight.intensity = 0; roomLight.intensity = 0; NOOKZ.light.intensity = NOOKD.light.intensity = 0; moonLight.intensity = 0; TBL.userData.candle.visible = true; BLANKET.visible = false; CRACK.visible = false; HPLATE.visible = false; HGLASS.visible = false; ROBE.visible = false; CANH.visible = false; SPOON.visible = false; CANH.quaternion.identity(); CANH.position.set(0, -1.15, 0.42); SPOON.quaternion.identity(); CANH.userData.lid.visible = true; CANH.userData.beans.visible = false;
  porchLight.intensity = 0; PGLOW.visible = false; PLAMPM.emissiveIntensity = 0.0; RAIN2.visible = false; DRIPS.forEach(d => d.visible = false); WK.lad.visible = false; }

// the plate Mom carries (on top of her right fist) and the glass Pell drinks from (in his right fist); both kept level by holdLevel()
const HPW = new THREE.Group(); HPW.position.set(0, -0.86, 0); mom.aR.el.add(HPW); const HPLATE = mkPlace(); HPW.add(HPLATE); HPLATE.position.set(0, -TTOP + 0.52, 0.2); HPLATE.userData.glass.visible = false;
const HGW = new THREE.Group(); HGW.position.set(0, -0.86, 0); walker.aR.el.add(HGW); const HGLASS = mkGlass(HGW, 0, 0.1, 0.05);
function holdLevel(w, arm) { w.rotation.set(-(arm.sh.rotation.x + arm.el.rotation.x), 0, -(arm.sh.rotation.z + arm.el.rotation.z)); }
const PSIT = -0.12;                                       // Pell's soles on the stoop shot (set after measuring)
registerColliders(mom); registerColliders(walker);
// the spoon is not part of Pell's arm for the collision scan: it is meant to dip into the can and the plate (its clearance from his face is kept by eatAt)
for (const l of walker.links) l.parts = l.parts.filter(q => { let o = q.mesh; while (o && o !== SPOON) o = o.parent; return !o; });

DYNP.push(BLANKET, DOME, SALT, ...DRIPS);                // props that move or hide: the collision scan follows them
// the living room's fourth wall (z = 25), seen through the window from the street and behind close-ups; it steps aside for cameras beyond it
const FWALL = new THREE.Group(); scene.add(FWALL);
box(31, 23, 0.6, { fab: 'stripes', c: '#7fa79b', c2: '#76a094', n: 1, ratio: 0.5 }, 401, 11.5, 25.3, FWALL); box(30.4, 3.2, 0.2, { fab: 'planks', c: '#efe6d2', bump: 1.2 }, 401, 1.6, 24.9, FWALL); box(30.4, 0.25, 0.3, WHITE, 401, 3.3, 24.85, FWALL);
for (const [x, y, w, h, c] of [[392, 8.0, 2.4, 3.0, '#ffd9a0'], [404, 9.0, 4.2, 2.8, '#a8d8ea'], [411, 7.6, 2.0, 2.4, '#f7b7c8']]) { box(w + 0.4, h + 0.4, 0.2, DARKWOOD, x, y, 24.9, FWALL); box(w, h, 0.1, c, x, y, 24.78, FWALL); }
