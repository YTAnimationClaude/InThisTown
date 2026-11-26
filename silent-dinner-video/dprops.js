
// the letter the mailman carries
const LETTER = new THREE.Group(); LETTER.position.set(0, -1.72, 0); LETTER.rotation.y = PI / 2; mail.aL.el.add(LETTER); LETTER.add(at(rbox(0.9, 1.3, 0.06, '#fffdf2', 0.02), 0, 0, 0), at(rbox(0.3, 0.3, 0.07, '#e03131', 0.02), 0.22, -0.4, 0));

// ---------- extra moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.indusk = { ...MOODS.dusk, hs: '#ffe2bd', hg: '#8a6a52', hi: 2.1, si: 1.4, ex: 1.08 }; CLOUDCOL.indusk = CLOUDCOL.dusk;
MOODS.din = { sky: skyTex([[0, '#070b16'], [1, '#1a2538']]), fog: '#140f0c', far: 400, hs: '#ffe6c4', hg: '#c9a27a', hi: 2.3, sc: '#ffd9ae', si: 0.0, win: '#ffcf70', wi: 1.2, li: 2.2, ex: 1.1 }; CLOUDCOL.din = CLOUDCOL.inside;

// ---------- small shared props: tables, chairs, plates of peas, spoons ----------
const PEA = M('#62c74f', { roughness: 0.45 }), OLDPEA = M('#8c9a62', { roughness: 0.8 }), GRAVY = M('#7a4320', { roughness: 0.25 }), CHINA = M('#fbf8f0', { roughness: 0.3 });
const peaGeo = new THREE.IcosahedronGeometry(0.13, 1);
function pea(m = PEA, parent = scene) { const p = new THREE.Mesh(peaGeo, m); p.castShadow = true; parent.add(p); return p; }
// a chair for someone sitting at (px, pz), facing the table; (dx, dz) points away from the table
function chair(px, pz, dx, dz, o = {}) { const g = new THREE.Group(); g.position.set(px, 0, pz); g.rotation.y = Math.atan2(dx, dz); scene.add(g); const c = o.c || '#8a2f2f', H = o.back || 2.6;
  box(2.3, 0.3, 1.7, { fab: 'knit', c }, 0, 1.75, 0.6, g); box(2.3, H, 0.3, DARKWOOD, 0, 1.6 + H / 2, 1.6, g); box(0.5, 1.5, 0.5, DARKWOOD, 0, 0.85, 0.6, g); box(1.5, 0.12, 1.5, DARKWOOD, 0, 0.06, 0.6, g);
  if (o.crown) { box(2.9, 0.5, 0.4, '#d9a441', 0, 1.6 + H + 0.2, 1.6, g); for (const s of [-1, 0, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), M('#d9a441', { metalness: 0.6, roughness: 0.35 })); k.position.set(s * 1.1, 1.6 + H + 0.65, 1.6); g.add(k); } box(1.9, H - 1.2, 0.08, { fab: 'knit', c }, 0, 1.6 + H / 2 + 0.2, 1.43, g); }
  return g; }
function plate(x, z, parent = scene, n = 7) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); cyl(0.85, 0.08, CHINA, 0, 0, 0, g, 24); cyl(0.6, 0.1, '#ede6d6', 0, 0.01, 0, g, 24).castShadow = false;
  const r = rng(Math.floor(x * 13 + z * 7)); g.userData.peas = []; for (let i = 0; i < n; i++) { const p = pea(PEA, g); p.position.set((r() - 0.5) * 0.8, 0.17, (r() - 0.5) * 0.8); p.userData.p0 = p.position.clone(); g.userData.peas.push(p); }
  rb(0.6, 0.26, 0.45, '#f3e3b0', -0.18, 0.17, 0.25, g, 0.12); return g; }
const SPOONS = [];
function spoon(c) { const g = new THREE.Group(); g.position.set(0, -0.86, 0); c.aR.el.add(g); const m = M('#e3e7ee', { metalness: 0.3, roughness: 0.3 });
  g.add(at(rbox(0.11, 1.15, 0.08, m, 0.035), 0, -0.4, 0)); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), m); b.scale.set(1, 1.35, 0.42); b.position.set(0, -1.07, 0); g.add(b); g.visible = false; c.spoon = g; SPOONS.push(g); return g; }
[milo, mochi, mom, gran, walker].forEach(spoon);
// hold the spoon: k = 0 on the plate .. 1 at the mouth; the spoon sits in the closed fist
function eats(c, k, sp = true) { c.aR.sh.rotation.set(-1.35 - 0.45 * k, 0, 0.08); c.aR.el.rotation.set(-0.35 - 0.35 * k, 0, 0); c.aL.sh.rotation.set(-1.35, 0, -0.08); c.aL.el.rotation.set(-0.35, 0, 0); if (sp) { c.spoon.visible = true; c.spoon.rotation.set(-0.6 + 0.4 * k, 0, 0); } }

// ---------- Milo's family table in the living room (dinner on a weekday) ----------
const HTX = 407, HTZ = 1.6; box(6.4, 0.3, 4.0, WOOD, HTX, 3.2, HTZ); for (const [dx, dz] of [[-2.8, -1.6], [2.8, -1.6], [-2.8, 1.6], [2.8, 1.6]]) box(0.3, 3.05, 0.3, DARKWOOD, HTX + dx, 1.525, HTZ + dz);
const HSEAT = { mom: [HTX - 4.5, HTZ, -1, 0], milo: [HTX + 4.5, HTZ, 1, 0], mochi: [HTX, HTZ - 3.3, 0, -1] };
for (const k in HSEAT) { const [x, z, dx, dz] = HSEAT[k]; chair(x, z, dx, dz, { c: '#3f66b8' }); }
const HPLATES = [plate(HTX - 2.2, HTZ), plate(HTX + 2.2, HTZ), plate(HTX, HTZ - 1.2)]; HPLATES.forEach(p => p.position.y = 3.39);

// ====================== Grandma's dining room (x 683..717, back wall z = -9, ceiling y = 13) ======================
const GX = 700, GTZ = -1, CEIL = 13.0;
{ const WPAP = { fab: 'stripes', c: '#e9c9a5', c2: '#e2bf98', n: 1, ratio: 0.5 }, WAIN = { fab: 'planks', c: '#7a4a2e', bump: 1.4 };
  for (const [x, z] of [[691.5, -1.5], [708.5, -1.5], [691.5, 11.5], [708.5, 11.5]]) box(17, 0.4, 13, { fab: 'planks', c: '#8a5a38', bump: 1.6 }, x, -0.2, z);   // floor in four pieces
  box(34, 14, 0.6, WPAP, GX, 6.8, -9.3); box(0.6, 14, 27, WPAP, 683.7, 6.8, 4.2); box(0.6, 14, 27, WPAP, 716.3, 6.8, 4.2); box(34, 14, 0.6, WPAP, GX, 6.8, 18.0);
  box(34.4, 0.6, 28, '#f3ead8', GX, CEIL + 0.3, 4.2);                                                                       // the ceiling
  box(33.4, 3.4, 0.2, WAIN, GX, 1.7, -8.9); box(0.2, 3.4, 26.4, WAIN, 684.1, 1.7, 4.2); box(0.2, 3.4, 26.4, WAIN, 715.9, 1.7, 4.2); box(33.4, 3.4, 0.2, WAIN, GX, 1.7, 17.6);
  box(33.6, 0.3, 0.4, '#f6efe0', GX, 3.5, -8.85); box(0.4, 0.3, 26.4, '#f6efe0', 684.15, 3.5, 4.2); box(0.4, 0.3, 26.4, '#f6efe0', 715.85, 3.5, 4.2); box(33.6, 0.3, 0.4, '#f6efe0', GX, 3.5, 17.55);
  box(33.6, 0.5, 0.6, '#f6efe0', GX, CEIL - 0.25, -8.75); box(0.6, 0.5, 26.4, '#f6efe0', 684.25, CEIL - 0.25, 4.2); box(0.6, 0.5, 26.4, '#f6efe0', 715.75, CEIL - 0.25, 4.2); box(33.6, 0.5, 0.6, '#f6efe0', GX, CEIL - 0.25, 17.45);  // crown moulding
  // a night window on the back wall: painted view, frame, curtains
  const nt = canvasTex(256, 320, (g) => { const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#0c1433'); gr.addColorStop(1, '#2b3f73'); g.fillStyle = gr; g.fillRect(0, 0, 256, 320); const r = rng(9); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; g.fillRect(r() * 256, r() * 170, 2, 2); }
    g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(190, 60, 22, 0, 7); g.fill(); g.fillStyle = '#16203f'; g.fillRect(0, 230, 256, 90); for (const [x, w, h] of [[10, 80, 60], [110, 70, 80], [195, 60, 55]]) { g.fillStyle = '#1d2a52'; g.fillRect(x, 230 - h, w, h + 10); g.beginPath(); g.moveTo(x - 8, 230 - h); g.lineTo(x + w / 2, 200 - h); g.lineTo(x + w + 8, 230 - h); g.fill(); g.fillStyle = '#ffcf70'; g.fillRect(x + 14, 250 - h, 16, 18); g.fillRect(x + w - 30, 250 - h, 16, 18); } });
  const nw = new THREE.Mesh(new THREE.PlaneGeometry(4, 5), new THREE.MeshBasicMaterial({ map: nt, fog: false })); nw.position.set(688.5, 7.6, -8.86); scene.add(nw);
  for (const s of [-1, 1]) box(0.4, 5.8, 0.4, '#f6efe0', 688.5 + s * 2.2, 7.6, -8.8); for (const y of [4.9, 10.3]) box(4.8, 0.4, 0.5, '#f6efe0', 688.5, y, -8.78); box(0.16, 5, 0.2, '#f6efe0', 688.5, 7.6, -8.78); box(4, 0.16, 0.2, '#f6efe0', 688.5, 7.6, -8.78);
  for (const s of [-1, 1]) rb(1.3, 7.4, 0.3, { fab: 'stripes', c: '#9b2d3a', c2: '#8a2733', n: 5 }, 688.5 + s * 3.0, 7.4, -8.5, scene, 0.1);
  // sideboard with a vase and two candlesticks
  box(6.4, 3.2, 1.8, DARKWOOD, 709.5, 1.6, -7.9); box(6.8, 0.3, 2.1, '#5a3a22', 709.5, 3.35, -7.85); for (const dx of [-1.6, 1.6]) box(2.8, 2.4, 0.06, M('#000000', { transparent: true, opacity: 0.14 }), 709.5 + dx, 1.7, -6.98).castShadow = false;
  cyl(0.5, 1.4, M('#2a74f0', { roughness: 0.3 }), 711.2, 4.2, -7.9, scene, 16, 0.3); for (const [dx, c] of [[-0.25, '#ff5d8f'], [0.2, '#ffd43b'], [0, '#ffffff']]) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), M(c)); f.position.set(711.2 + dx, 5.2 + Math.abs(dx), -7.9); scene.add(f); }
  for (const dx of [-2.2, -0.9]) { cyl(0.12, 1.3, M('#d9a441', { metalness: 0.6, roughness: 0.3 }), 709.5 + dx, 4.15, -7.9, scene, 10); cyl(0.1, 0.8, '#fffdf2', 709.5 + dx, 5.2, -7.9, scene, 10); }
  // the china cabinet on the front wall (seen in reverse shots)
  box(7, 9, 1.6, DARKWOOD, 696, 4.5, 16.9); box(6.2, 4.6, 0.1, M('#bfe9ff', { transparent: true, opacity: 0.35, roughness: 0.05 }), 696, 6.3, 16.06).castShadow = false; for (let i = 0; i < 4; i++) cyl(0.6, 0.08, CHINA, 693.9 + i * 1.4, 5.0, 16.4, scene, 20).rotation.x = PI / 2;
  box(4.6, 8.2, 0.3, { fab: 'planks', c: '#6b3f22', bump: 1.2 }, 706, 4.1, 17.6); for (const s of [-1, 1]) box(0.5, 8.7, 0.6, '#f6efe0', 706 + s * 2.55, 4.35, 17.5); box(5.6, 0.5, 0.6, '#f6efe0', 706, 8.55, 17.5); rb(0.34, 0.34, 0.34, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 707.6, 4.1, 17.3, scene, 0.14);
  // rug under the table
  const rug = canvasTex(512, 256, (g) => { g.fillStyle = '#2f5d4a'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#e7c069'; g.lineWidth = 10; g.strokeRect(16, 16, 480, 224); g.lineWidth = 4; g.strokeRect(36, 36, 440, 184); g.fillStyle = '#3f7a60'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(96 + i * 80, 128, 24, 40, 0, 0, 7); g.fill(); } });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95 })); rm.rotation.x = -PI / 2; rm.position.set(GX, 0.06, GTZ); rm.receiveShadow = true; scene.add(rm); }
// Great-Grandpa's portrait: a stern old man with a white walrus moustache
{ const g = new THREE.Group(); g.position.set(GX, 8.4, -8.9); scene.add(g); box(4.6, 5.6, 0.3, M('#c9962e', { metalness: 0.55, roughness: 0.35 }), 0, 0, 0.02, g); box(3.9, 4.9, 0.1, '#5a3a22', 0, 0, 0.16, g);
  const pt = canvasTex(320, 400, (c) => { const gr = c.createRadialGradient(160, 170, 20, 160, 200, 260); gr.addColorStop(0, '#3f6b4f'); gr.addColorStop(1, '#16281f'); c.fillStyle = gr; c.fillRect(0, 0, 320, 400);
    c.fillStyle = '#2b2d42'; c.beginPath(); c.roundRect(40, 270, 240, 160, 30); c.fill(); c.fillStyle = '#f4f1e8'; c.beginPath(); c.moveTo(130, 270); c.lineTo(190, 270); c.lineTo(160, 330); c.closePath(); c.fill(); c.fillStyle = '#b8323a'; c.beginPath(); c.moveTo(134, 284); c.lineTo(160, 296); c.lineTo(134, 308); c.closePath(); c.moveTo(186, 284); c.lineTo(160, 296); c.lineTo(186, 308); c.closePath(); c.fill();
    c.fillStyle = '#e8c09a'; c.beginPath(); c.roundRect(82, 92, 156, 168, 34); c.fill(); c.fillStyle = '#eceef4'; c.beginPath(); c.roundRect(78, 74, 164, 44, 18); c.fill(); c.fillRect(74, 96, 22, 70); c.fillRect(224, 96, 22, 70);
    c.fillStyle = '#1b1b22'; for (const x of [126, 194]) { c.beginPath(); c.ellipse(x, 160, 9, 12, 0, 0, 7); c.fill(); } c.strokeStyle = '#eceef4'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(106, 134); c.lineTo(144, 142); c.moveTo(214, 134); c.lineTo(176, 142); c.stroke();
    c.fillStyle = '#f4f6fb'; c.beginPath(); c.ellipse(128, 214, 46, 22, -0.25, 0, 7); c.ellipse(192, 214, 46, 22, 0.25, 0, 7); c.fill(); c.fillStyle = '#d9a07a'; c.beginPath(); c.ellipse(160, 192, 14, 12, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 3; for (let i = 0; i < 160; i++) { const x = (i * 53) % 320, y = (i * 97) % 400; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + 2); c.stroke(); } });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 4.7), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.5 })); p.position.z = 0.24; g.add(p); }
// the chandelier: a brass ring with candle bulbs, and its light
const CHAND = new THREE.Group(); CHAND.position.set(GX - 1.6, CEIL, GTZ); scene.add(CHAND); cyl(0.05, 2.2, '#5b4a2a', 0, -1.1, 0, CHAND, 6); { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.1, 8, 28), M('#c9962e', { metalness: 0.6, roughness: 0.35 })); ring.rotation.x = PI / 2; ring.position.y = -2.3; CHAND.add(ring); }
const BULBM = M('#fff3c8', { emissive: '#ffd98a', emissiveIntensity: 2.0 }); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; cyl(0.09, 0.5, '#fffdf2', Math.cos(a) * 1.2, -2.0, Math.sin(a) * 1.2, CHAND, 8); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), BULBM); b.position.set(Math.cos(a) * 1.2, -1.66, Math.sin(a) * 1.2); CHAND.add(b); }
const dinLight = new THREE.PointLight('#ffd6a0', 0, 60, 1.3); dinLight.position.set(GX, 10.2, GTZ + 2); scene.add(dinLight);
const dinFill = new THREE.PointLight('#ffe8cc', 0, 50, 1.2); dinFill.position.set(GX, 8, GTZ + 12); scene.add(dinFill);
// the table: long, along x, with a white cloth
const GTW = 8.4, GTD = 4.4; box(GTW, 0.3, GTD, DARKWOOD, GX, 3.2, GTZ); for (const [dx, dz] of [[-3.8, -1.8], [3.8, -1.8], [-3.8, 1.8], [3.8, 1.8]]) box(0.36, 3.05, 0.36, DARKWOOD, GX + dx, 1.525, GTZ + dz);
box(GTW + 0.3, 0.06, GTD + 0.3, { fab: 'plaid', c: '#fbf8f0', d: '#d9d2c2', l: '#ffffff', n: 2 }, GX, 3.4, GTZ);
// who sits where: Grandma at the west end, Mochi at the east end (Great-Grandpa's chair), Mom at the back, Milo at the front
const SEAT = { gran: [GX - GTW / 2 - 1.3, GTZ, -1, 0], mochi: [GX + GTW / 2 + 1.3, GTZ, 1, 0], mom: [GX + 0.6, GTZ - GTD / 2 - 1.3, 0, -1], milo: [GX - 0.4, GTZ + GTD / 2 + 1.3, 0, 1] };
for (const k in SEAT) { const [x, z, dx, dz] = SEAT[k]; chair(x, z, dx, dz, k === 'mochi' ? { c: '#7b2d8f', back: 5.0, crown: true } : { c: '#8a2f2f' }); }
const GPL = { gran: plate(GX - GTW / 2 + 1.0, GTZ), mochi: plate(GX + GTW / 2 - 1.0, GTZ), mom: plate(GX + 0.6, GTZ - GTD / 2 + 1.0), milo: plate(GX - 0.4, GTZ + GTD / 2 - 1.0) };
Object.values(GPL).forEach(p => p.position.y = 3.47);
// a big bowl of peas and the gravy boat
const BOWL = new THREE.Group(); BOWL.position.set(GX + 1.5, 3.45, GTZ + 0.2); BOWL.scale.setScalar(0.55); scene.add(BOWL); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 12, 0, TAU, PI / 2, PI / 2), CHINA); b.scale.y = 0.7; b.position.y = 0.66; BOWL.add(b); const top = cyl(0.9, 0.06, PEA, 0, 0.56, 0, BOWL, 20); top.castShadow = false;
  const r = rng(3); for (let i = 0; i < 18; i++) { const p = pea(PEA, BOWL); const a = r() * TAU, d = r() * 0.75; p.position.set(Math.cos(a) * d, 0.62 + r() * 0.06, Math.sin(a) * d); } }
const BOAT = new THREE.Group(); const BOATP = new THREE.Vector3(GX - 3.2, 3.45, GTZ + 1.7); BOAT.position.copy(BOATP); BOAT.scale.setScalar(0.7); BOAT.rotation.y = -PI / 2; scene.add(BOAT);
const BOATB = new THREE.Group(); BOAT.add(BOATB); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.6, 18, 10, 0, TAU, PI / 2, PI / 2), CHINA); b.scale.set(1.6, 0.85, 0.85); b.position.y = 0.52; BOATB.add(b); cyl(0.5, 0.08, '#fbf8f0', 0, 0.04, 0, BOATB, 16);
  const gv = new THREE.Mesh(new THREE.CircleGeometry(0.56, 20), GRAVY); gv.rotation.x = -PI / 2; gv.scale.set(1.6, 0.85, 1); gv.position.y = 0.46; BOATB.add(gv); BOATB.userData.gv = gv;
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 14, PI * 1.2), CHINA); h.position.set(-1.0, 0.45, 0); h.rotation.z = 0.9; BOATB.add(h); const sp = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 10), CHINA); sp.rotation.z = -PI / 2 - 0.4; sp.position.set(1.05, 0.55, 0); BOATB.add(sp); }
// ---------- the ceiling: old green dots and a brown splat shaped like a duck, right above Great-Grandpa's chair ----------
const CX = GX + 4.6, CZ = GTZ;
function splatTex(col, duck) { return canvasTex(512, 512, (g) => { g.fillStyle = col; g.translate(256, 256);
  if (duck) { g.beginPath(); g.ellipse(-20, 40, 150, 92, 0.1, 0, 7); g.fill(); g.beginPath(); g.ellipse(-120, -10, 60, 36, -0.5, 0, 7); g.fill(); g.beginPath(); g.arc(80, -70, 68, 0, 7); g.fill(); g.beginPath(); g.moveTo(130, -86); g.lineTo(212, -64); g.lineTo(134, -40); g.closePath(); g.fill(); g.fillRect(60, -30, 60, 70); }
  else { g.beginPath(); g.arc(0, 0, 120, 0, 7); g.fill(); }
  const r = rng(duck ? 4 : 8); for (let i = 0; i < 14; i++) { const a = r() * TAU, d = 150 + r() * 80, s = 8 + r() * 18; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, s, 0, 7); g.fill(); g.lineWidth = s * 0.7; g.strokeStyle = col; g.beginPath(); g.moveTo(Math.cos(a) * d * 0.6, Math.sin(a) * d * 0.6); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); g.stroke(); }
  if (duck) { g.fillStyle = 'rgba(30,15,5,0.9)'; g.beginPath(); g.arc(95, -84, 12, 0, 7); g.fill(); } }); }
function ceilingDecal(tex, w, x, z, y = CEIL - 0.02) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.4, depthWrite: false })); m.rotation.x = PI / 2; m.position.set(x, y, z); scene.add(m); return m; }
const DUCK = ceilingDecal(splatTex('rgba(122,82,48,0.9)', true), 3.4, CX - 1.4, CZ - 1.6);
const NEWSPLAT = ceilingDecal(splatTex('#6b3a18', false), 2.6, CX + 1.3, CZ + 0.8, CEIL - 0.03);
const OLDDOTS = [], NEWDOTS = [];
{ const r = rng(21); for (let i = 0; i < 26; i++) { const p = pea(OLDPEA); p.scale.set(1, 0.35, 1); p.position.set(CX + (r() - 0.5) * 6, CEIL - 0.03, CZ + (r() - 0.5) * 5.4); OLDDOTS.push(p); }
  for (let i = 0; i < 28; i++) { const o = OLDDOTS[i % OLDDOTS.length], a = r() * TAU; const p = pea(PEA); p.scale.set(1, 0.6, 1); p.userData.to = new THREE.Vector3(o.position.x + Math.cos(a) * 0.45, CEIL - 0.06, o.position.z + Math.sin(a) * 0.45); p.userData.del = r() * 0.35; NEWDOTS.push(p); } }
// flying things: the gravy blob, a pea from Milo's nose, the pea that lands on Grandma's glasses, gravy in Mom's hair
const BLOB = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), GRAVY); BLOB.castShadow = true; scene.add(BLOB);
const GLASSPEA = pea(PEA); const GPEA = new THREE.Group(); gran.neck.add(GPEA); const gpea = pea(PEA, GPEA); gpea.scale.set(1.2, 1.2, 0.7); GPEA.position.set(-0.22, 0.81, 0.82);
const HANDPEA = pea(PEA, gran.aR.el); HANDPEA.scale.setScalar(1.3); HANDPEA.position.set(0, -1.12, 0.2);
const MOMGRAVY = new THREE.Group(); mom.neck.add(MOMGRAVY); { const g1 = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), GRAVY); g1.scale.set(1.2, 0.45, 1.1); g1.position.set(0.2, 1.68, 0.05); MOMGRAVY.add(g1); const g2 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), GRAVY); g2.scale.set(1.3, 0.4, 0.7); g2.position.set(-0.1, 1.58, 0.55); MOMGRAVY.add(g2); for (const [x, y, z, s] of [[-0.45, 1.3, 0.86, 1.0], [0.3, 1.24, 0.86, 1.25], [0.05, 1.36, 0.86, 0.8], [-0.82, 1.1, 0.5, 1.0]]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.13 * s, 10, 8), GRAVY); d.scale.set(1, 1.7, 0.6); d.position.set(x, y, z); MOMGRAVY.add(d); } }

// ====================== Mister Pell's kitchen nook (x 752..768, back wall z = -6) ======================
const PX = 760, PTZ = 0;
{ const WP = { fab: 'stripes', c: '#c9d7c2', c2: '#bfcfb7', n: 1, ratio: 0.5 }; box(16.4, 0.4, 16, { fab: 'planks', c: '#7a5a3c', bump: 1.5 }, PX, -0.2, 2); box(16.4, 13, 0.6, WP, PX, 6.3, -6.3); box(0.6, 13, 16, WP, 751.7, 6.3, 2); box(0.6, 13, 16, WP, 768.3, 6.3, 2); box(16.8, 0.6, 16.6, '#ece6da', PX, 12.6, 2);
  box(16, 3.2, 0.2, { fab: 'planks', c: '#5f7a5a', bump: 1.2 }, PX, 1.6, -5.9);
  const nt = canvasTex(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0c1433'); gr.addColorStop(1, '#24407a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const r = rng(12); for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; g.fillRect(r() * 256, r() * 160, 2, 2); } g.fillStyle = '#16203f'; g.fillRect(0, 196, 256, 60); g.fillStyle = '#1d2a52'; g.beginPath(); g.moveTo(30, 200); g.lineTo(90, 150); g.lineTo(150, 200); g.fill(); g.fillStyle = '#ffcf70'; g.fillRect(80, 176, 18, 16); });
  const nw = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: nt, fog: false })); nw.position.set(PX + 3.4, 7.2, -5.96); scene.add(nw);
  for (const s of [-1, 1]) { box(0.36, 4.1, 0.4, '#f4f1e8', PX + 3.4 + s * 1.88, 7.2, -5.85); box(4.1, 0.36, 0.4, '#f4f1e8', PX + 3.4, 7.2 + s * 1.88, -5.85); }
  box(0.14, 3.4, 0.2, '#f4f1e8', PX + 3.4, 7.2, -5.85); box(3.4, 0.14, 0.2, '#f4f1e8', PX + 3.4, 7.2, -5.85);
  const fr = new THREE.Group(); fr.position.set(PX - 3.6, 7.6, -5.95); scene.add(fr); box(2.4, 1.8, 0.14, DARKWOOD, 0, 0, 0, fr); const l = label('HOME', 2.0, 1.4, { bg: '#fffdf2', fg: '#3f7d5a' }); l.position.z = 0.08; fr.add(l);
  cyl(0.04, 3.4, '#2b2d42', PX, 10.9, PTZ - 1, scene, 6); cyl(0.9, 0.7, '#3f7d5a', PX, 9.0, PTZ - 1, scene, 16, 0.35); const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), BULBM); b.position.set(PX, 8.6, PTZ - 1); scene.add(b); }
box(3.8, 0.3, 2.6, WOOD, PX, 3.2, PTZ); for (const [dx, dz] of [[-1.6, -1.0], [1.6, -1.0], [-1.6, 1.0], [1.6, 1.0]]) box(0.3, 3.05, 0.3, DARKWOOD, PX + dx, 1.525, PTZ + dz);
const PSEAT = [PX, PTZ - 2.6]; chair(PSEAT[0], PSEAT[1], 0, -1, { c: '#3f7d5a' });
const SOUP = new THREE.Group(); SOUP.position.set(PX, 3.35, PTZ - 0.7); scene.add(SOUP); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.75, 18, 10, 0, TAU, PI / 2, PI / 2), M('#ffffff', { roughness: 0.3 })); b.scale.y = 0.75; b.position.y = 0.56; SOUP.add(b); const s = cyl(0.7, 0.04, '#e8822e', 0, 0.5, 0, SOUP, 20); s.castShadow = false; }
const pellLight = new THREE.PointLight('#ffd6a0', 0, 40, 1.4); pellLight.position.set(PX, 8.2, PTZ + 1); scene.add(pellLight);

// ---------- the town at dinner time: a dog, Pell's porch broom ----------
const DOG = new THREE.Group(); scene.add(DOG); const DOGJ = new THREE.Group(); const DOGT = new THREE.Group();
{ const fur = { fab: 'fleece', c: '#c98a4b', bump: 1.6 }, dark = { fab: 'fleece', c: '#7a4a25' }; DOG.add(at(rbox(1.2, 1.1, 2.4, fur, 0.3), 0, 1.6, 0)); for (const [x, z] of [[-0.38, 0.8], [0.38, 0.8], [-0.38, -0.8], [0.38, -0.8]]) DOG.add(at(rbox(0.38, 1.2, 0.38, fur, 0.12), x, 0.6, z));
  const head = new THREE.Group(); head.position.set(0, 2.3, 1.3); DOG.add(head); head.add(at(rbox(1.1, 1.0, 1.0, fur, 0.3), 0, 0.2, 0), at(rbox(0.7, 0.4, 0.8, fur, 0.14), 0, 0.02, 0.75), at(rbox(0.26, 0.2, 0.16, '#1b1b22', 0.08), 0, 0.2, 1.15));
  for (const s of [-1, 1]) { head.add(at(rbox(0.3, 0.7, 0.2, dark, 0.1), s * 0.62, 0.1, -0.1, 0, 0, s * 0.25)); const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), M('#1b1b22')); e.position.set(s * 0.26, 0.42, 0.5); head.add(e); }
  DOGJ.position.set(0, -0.15, 0.4); head.add(DOGJ); DOGJ.add(at(rbox(0.62, 0.18, 0.75, fur, 0.08), 0, -0.05, 0.35), at(rbox(0.4, 0.06, 0.5, '#d9485a', 0.03), 0, 0.05, 0.35));
  DOGT.position.set(0, 2.0, -1.2); DOG.add(DOGT); DOGT.add(at(rbox(0.22, 0.22, 1.0, fur, 0.1), 0, 0.2, -0.4, -0.7)); DOG.userData.head = head; }
const dogHouse = new THREE.Group(); dogHouse.position.set(-43.5, 0, -14.6); scene.add(dogHouse); box(3, 2.4, 3, { fab: 'planks', c: '#c0392b', bump: 1.4 }, 0, 1.2, 0, dogHouse); for (const s of [-1, 1]) { const r = box(2.3, 0.2, 3.4, '#5a3a22', s * 0.8, 3.0, 0, dogHouse); r.rotation.z = -s * 0.75; }
{ const h = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), new THREE.MeshBasicMaterial({ color: '#15151c' })); h.position.set(0, 0.85, 1.52); dogHouse.add(h); const l = label('REX', 1.4, 0.5, { bg: '#fffdf2', fg: '#c0392b' }); l.position.set(0, 2.05, 1.52); dogHouse.add(l); }
const BROOM = new THREE.Group(); walker.aR.el.add(BROOM); BROOM.position.set(0, -0.86, 0); BROOM.add(at(rbox(0.16, 6.2, 0.16, WOOD, 0.05), 0, -0.6, 0)); BROOM.add(at(rbox(1.3, 0.9, 0.36, { fab: 'knit', c: '#e3c88a' }, 0.08), 0, -4.0, 0));

const DYNP = [POUF, ...CURT, ...SPOONS, BOAT, BOATB, BLOB, DOG, CHAND];
[walker, mail, gran, milo, zara, dash, mom, mochi].forEach(registerColliders);
const NOSEPEA = pea(PEA, milo.neck); NOSEPEA.position.set(0, 0.72, 0.86);   // added after the colliders: a flying pea is not part of Milo
function oreset() { curtains(0); POUF.visible = false; LETTER.visible = false; disguise(false, false); SUNM.opacity = 1; SUN1.visible = false; SPOONS.forEach(s => s.visible = false);
  BOAT.position.copy(BOATP); BOAT.rotation.set(0, -PI / 2, 0); BOAT.scale.setScalar(0.7); BOATB.rotation.set(0, 0, 0); BLOB.visible = false; NOSEPEA.visible = false; GLASSPEA.visible = false; GPEA.visible = false; HANDPEA.visible = false; MOMGRAVY.visible = false; NEWSPLAT.visible = false;
  NEWDOTS.forEach(p => p.visible = false); for (const p of [...Object.values(GPL), ...HPLATES]) p.userData.peas.forEach(q => { q.position.copy(q.userData.p0); q.visible = true; }); DOG.visible = false; BROOM.visible = false;
  dinLight.intensity = 0; dinFill.intensity = 0; pellLight.intensity = 0; lampLight.intensity = 0; tintHead(mochi, 0, 0); CLOCK.visible = true; }
// Mochi's face goes red, then purple (k: 0 normal .. 1 red; p: 0 .. 1 purple)
const MHEAD = mochi.neck.children[0]; MHEAD.material = MHEAD.material.clone(); const MH0 = MHEAD.material.color.clone();
function tintHead(c, k, p) { MHEAD.material.color.copy(MH0).lerp(new THREE.Color('#ff6b6b'), k * 0.75).lerp(new THREE.Color('#a05ad8'), p * 0.8); }

// the town clock on the corner by the bakery: six o'clock
const CLOCK = new THREE.Group(); CLOCK.position.set(17, 0, -9.6); scene.add(CLOCK); cyl(0.22, 9.2, '#2b2d42', 0, 4.6, 0, CLOCK, 10); cyl(0.5, 0.6, '#2b2d42', 0, 0.3, 0, CLOCK, 12);
rb(3.0, 3.0, 1.0, '#2b2d42', 0, 10.4, 0, CLOCK, 0.3); for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(0, 10.4, s * 0.52); f.rotation.y = s > 0 ? 0 : PI; CLOCK.add(f); cyl(1.25, 0.06, '#fffdf2', 0, 0, 0, f, 28).rotation.x = PI / 2;
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; box(0.08, i % 3 ? 0.16 : 0.3, 0.04, '#1b1b22', Math.sin(a) * 1.02, Math.cos(a) * 1.02, 0.05, f).rotation.z = -a; }
  box(0.1, 0.95, 0.05, '#1b1b22', 0, 0.42, 0.08, f); box(0.14, 0.7, 0.05, '#1b1b22', 0, -0.3, 0.1, f); }
