// ====================== THREE WARNINGS: new sets and props ======================
// regions (shots.js regionOf): 'greyhill' x 1200..1700, 'gin' (the grey house inside) x 1700..2000, 'pond' x > 2000
const SNOWC = { fab: 'concrete', c: '#eef3fb', bump: 0.3 }, SNOWD = '#dfe8f5';
const GREYW = { fab: 'planks', c: '#8a90a2', bump: 1.4 }, GREYT = '#6c7286';
const WINY = new THREE.MeshBasicMaterial({ color: '#ffd36b', fog: false });
const mkPine = (x, y, z, s = 1, c = '#1b5a40') => { cyl(0.45 * s, 3 * s, '#4a3220', x, y + 1.5 * s, z, scene, 8); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry((3.4 - i * 0.7) * s, 4.2 * s, 7), M(c, { flatShading: true })); m.position.set(x, y + (3.6 + i * 2.5) * s, z); m.castShadow = true; scene.add(m);
  const cap = new THREE.Mesh(new THREE.ConeGeometry((3.4 - i * 0.7) * s * 0.62, 1.6 * s, 7), M('#f4f8ff', { flatShading: true })); cap.position.set(x, y + (3.6 + i * 2.5) * s + 1.5 * s, z); scene.add(cap); } };
const halo = (x, y, z, s = 4, a = 'rgba(255,240,200,0.9)', b = 'rgba(255,190,100,0.4)') => { const sp = new THREE.Sprite(GLOW(a, b)); sp.scale.setScalar(s); sp.position.set(x, y, z); scene.add(sp); return sp; };

// ---------- the grey house on the hill (x 1420 .. 1560), the hill climbing toward +x ----------
const HY = 14, HX0g = 1420, HX1g = 1500, HAg = Math.atan2(HY, HX1g - HX0g), hillY = (x) => clamp((x - HX0g) / (HX1g - HX0g), 0, 1) * HY;
box(420, 1, 300, SNOWC, 1500, -0.5, 0);
{ const L = Math.hypot(HX1g - HX0g, HY), r = box(L, 2, 40, SNOWC, (HX0g + HX1g) / 2, HY / 2 - 1 / Math.cos(HAg), 0); r.rotation.z = HAg;
  box(70, 2, 60, SNOWC, 1534, HY - 1, 0);
  const tr = box(L, 0.1, 5, { fab: 'concrete', c: '#9a8f86', bump: 1 }, (HX0g + HX1g) / 2, HY / 2 + 0.06 - 1 / Math.cos(HAg) + 1 / Math.cos(HAg), 0); tr.rotation.z = HAg; tr.position.y += 0.02; tr.castShadow = false;   // the path up
  for (let x = HX0g + 6; x < HX1g; x += 14) { for (const z of [-3.6, 3.6]) { const y = hillY(x); cyl(0.14, 6, '#2b2d42', x, y + 3, z, scene, 8); const lm = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffe08a', fog: false })); lm.position.set(x, y + 6.3, z); scene.add(lm); halo(x, y + 6.3, z, 3.6); } }
  for (let i = 0; i < 26; i++) { const r2 = rng(i * 7 + 3); const x = 1380 + r2() * 190, z = (r2() > 0.5 ? 1 : -1) * (10 + r2() * 60); if (x > 1500 && Math.abs(z) < 26) continue; mkPine(x, hillY(x), z, 1.1 + r2() * 0.8, r2() > 0.5 ? '#1b5a40' : '#17503a'); } }
const GH = new THREE.Group(); GH.position.set(1534, HY, 0); GH.rotation.y = -PI / 2; scene.add(GH);       // local +z = the front, facing -x (toward the path)
const GWY = 4;   // sill of the big windows
{ const w = 26, h = 16, d = 20, fz = d / 2;
  const wall = (ww, hh, x, y, z) => box(ww, hh, 0.001 + d, GREYW, x, y, 0, GH); void wall;
  box(w, h, d, GREYW, 0, h / 2, 0, GH);   // solid body; the doorway is a recess cut by drawing the frame and the bright hall on the front face
  box(w + 0.8, 0.8, d + 0.8, '#6c7286', 0, 0.4, 0, GH);
  const rh = 8, half = w / 2 + 1, sl = Math.hypot(half, rh), ang = Math.atan2(rh, half), roofM = { fab: 'roof', c: '#3b4256', bump: 2.2 };
  for (const s of [-1, 1]) { const r = box(sl + 0.3, 0.6, d + 2, roofM, s * half / 2, h + rh / 2, 0, GH); r.rotation.z = -s * ang; }
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, rh * (w / 2) / half); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), fabricMat(GREYW, w, rh)); m.position.set(0, h, s * (fz + 0.02)); if (s < 0) m.rotation.y = PI; m.castShadow = true; GH.add(m); }
  box(2, 6, 2, TX.brick, -6, h + 6, -4, GH); box(2.6, 0.5, 2.6, '#8d93a8', -6, h + 9.1, -4, GH);
  // front door (a hinged door in the front face) and the warm hall behind it
  const DW = 5.4, DH = 9;
  box(DW + 1.4, DH + 0.7, 0.4, '#5a6076', 0, DH / 2 + 0.35, fz + 0.2, GH);                                   // frame, standing proud of the wall
  const hall = new THREE.Mesh(new THREE.PlaneGeometry(DW, DH), new THREE.MeshBasicMaterial({ color: '#ffb86b', fog: false })); hall.position.set(0, DH / 2 + 0.35, fz + 0.45); GH.add(hall);
  GH.userData.hall = hall;
  const dr = new THREE.Group(); dr.position.set(-DW / 2, 0.35, fz + 0.62); GH.add(dr); box(DW, DH, 0.3, { fab: 'planks', c: '#4a3a30', bump: 1.2 }, DW / 2, DH / 2, 0, dr);
  rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), DW - 0.6, DH / 2 - 0.5, 0.3, dr, 0.12); GH.userData.door = dr;
  box(8, 0.5, 5, '#6c7286', 0, 0.25, fz + 2.6, GH); box(10, 0.5, 3, '#6c7286', 0, 0.0, fz + 5.5, GH);   // doorstep slabs
  // windows: two big lit ones each side, small ones above, and THE top window in the gable
  for (const wx of [-8.5, 8.5]) for (const wy of [4.5, 11.5]) { box(3.4, 3.6, 0.3, '#5a6076', wx, wy, fz + 0.1, GH); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.0), WINY); m.position.set(wx, wy, fz + 0.3); GH.add(m); box(0.16, 3.0, 0.1, '#5a6076', wx, wy, fz + 0.36, GH); box(2.8, 0.16, 0.1, '#5a6076', wx, wy, fz + 0.36, GH); }
  box(2.6, 3.4, 0.3, '#5a6076', 0, h + 3.0, fz + 0.1, GH); const tw = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.8), new THREE.MeshBasicMaterial({ color: '#fff0a0', fog: false })); tw.position.set(0, h + 3.0, fz + 0.3); GH.add(tw);
  GH.userData.topWin = tw; const th = new THREE.Sprite(GLOW('rgba(255,245,170,1)', 'rgba(255,200,90,0.45)')); th.scale.setScalar(11); th.position.set(0, h + 3.0, fz + 1.2); GH.add(th); GH.userData.topHalo = th;
  box(0.6, 0.6, 0.6, '#8d93a8', 0, 0, 0, GH).visible = false;
}
const GHL = new THREE.PointLight('#ffb35a', 0, 60, 1.3); GHL.position.set(1518, HY + 3.6, 0); scene.add(GHL);    // light from the open door onto the doorstep and the people
function ghDoor(k, lit = 1) { GH.userData.door.rotation.y = -1.7 * k; GHL.intensity = 80 * lit * k; GH.userData.hall.material.color.set(k > 0.05 ? '#ffb86b' : '#6a5a52'); }
function ghTop(on = true) { GH.userData.topWin.visible = GH.userData.topHalo.visible = on; }
const WORLDS = { gh: new THREE.Vector3(1534, HY, 0) };

// ---------- the grey house inside: the night kitchen (x 1876 .. 1924) ----------
const HX = 1900, HZ = 0;
{ box(60, 1, 70, { fab: 'planks', c: '#7a5a3c', bump: 1.6 }, HX, -0.5, HZ);
  box(60, 22, 1, { fab: 'brick', c: '#b9a58a', bump: 1.6 }, HX, 11, HZ - 22); box(60, 22, 1, { fab: 'brick', c: '#b9a58a', bump: 1.6 }, HX, 11, HZ + 32);
  box(1, 22, 54, { fab: 'brick', c: '#b9a58a', bump: 1.6 }, HX - 30, 11, HZ + 5); box(1, 22, 54, { fab: 'brick', c: '#b9a58a', bump: 1.6 }, HX + 30, 11, HZ + 5);
  box(61, 1, 55, '#4a3a30', HX, 22.5, HZ + 5);
  for (let x = -24; x <= 24; x += 12) box(1.2, 1.2, 54, DARKWOOD, HX + x, 21.4, HZ + 5);
  // ovens along the back wall
  for (const ox of [-18, 0, 18]) { box(11, 9, 5, TX.brick, HX + ox, 4.5, HZ - 19); box(11.6, 1, 5.6, '#6c7286', HX + ox, 9.4, HZ - 19); const mouth = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.6), new THREE.MeshBasicMaterial({ color: '#ff9a3c', fog: false })); mouth.position.set(HX + ox, 3.2, HZ - 16.45); scene.add(mouth);
    box(6.2, 0.4, 0.4, '#2b2d42', HX + ox, 5.2, HZ - 16.4); for (const s of [-1, 1]) box(0.4, 4.2, 0.4, '#2b2d42', HX + ox + s * 3, 3.1, HZ - 16.4); const fl = new THREE.PointLight('#ff9a3c', 70, 40, 1.4); fl.position.set(HX + ox, 4, HZ - 14); scene.add(fl);
    for (let i = 0; i < 3; i++) rb(2.0, 0.9, 1.1, M('#c98a4a', { roughness: 0.8 }), HX + ox - 2.4 + i * 2.4, 10.3 + 0.0, HZ - 19.8 + 0.2, scene, 0.4); }
  // long tables with loaves, flour sacks, baskets
  for (const tz of [-4, 6]) { box(34, 0.5, 4.2, WOOD, HX, 3.2, HZ + tz); for (const dx of [-15, 15]) for (const dz of [-1.5, 1.5]) box(0.5, 3.0, 0.5, DARKWOOD, HX + dx, 1.5, HZ + tz + dz);
    for (let i = 0; i < 9; i++) { const lf = rb(2.4, 1.1, 1.3, M(['#c98a4a', '#d9a05b', '#b97a3a'][i % 3], { roughness: 0.7 }), HX - 14 + i * 3.5, 4.0, HZ + tz + (i % 2 ? 0.7 : -0.7), scene, 0.5); lf.rotation.y = 0.2 * (i % 3 - 1); } }
  for (const [sx, sz] of [[-26, -12], [-26, -8], [26, -12], [26, -8]]) rb(3.4, 4.2, 2.6, M('#efe6d2', { roughness: 0.9 }), HX + sx, 2.1, HZ + sz, scene, 0.6);
  // lanterns on the right wall, every night worker's lantern on its hook
  for (let i = 0; i < 12; i++) { const lx = HX + 29.4, ly = 8 + (i % 3) * 3.2, lz = HZ - 12 + Math.floor(i / 3) * 6; box(0.4, 0.4, 0.4, '#2b2d42', lx - 0.2, ly + 0.9, lz); const lm = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.8), new THREE.MeshBasicMaterial({ color: '#ffe08a', fog: false })); lm.position.set(lx - 0.7, ly, lz); scene.add(lm); halo(lx - 1.2, ly, lz, 3.2); }
  // night window on the left wall
  for (const wz of [-8, 2, 12]) { box(0.6, 7, 4.2, '#5a6076', HX - 29.6, 11, HZ + wz); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.2), new THREE.MeshBasicMaterial({ color: '#16264f', fog: false })); m.rotation.y = PI / 2; m.position.set(HX - 29.25, 11, HZ + wz); scene.add(m); }
  const hl = new THREE.PointLight('#ffcf8a', 120, 90, 1.2); hl.position.set(HX, 17, HZ + 4); scene.add(hl); const hl2 = new THREE.PointLight('#ffcf8a', 60, 60, 1.3); hl2.position.set(HX, 12, HZ + 20); scene.add(hl2);
  for (const lx of [-14, 0, 14]) { cyl(0.05, 4.5, '#2b2d42', HX + lx, 20, HZ + 4, scene, 6); const lm = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffe08a', fog: false })); lm.position.set(HX + lx, 17.5, HZ + 4); scene.add(lm); halo(HX + lx, 17.5, HZ + 4, 5); }
  // the inside of the front door (the camera looks out through it): an open doorway to the snow
  box(5.6, 9, 0.4, '#16264f', HX, 4.5, HZ + 31.4); }
const baker = townie('baker', { skin: '#e8b98f', faces: ['stache', 'stachesad'], shirt: { fab: 'fleece', c: '#f7f4ec' }, cuff: { fab: 'rib', c: '#e0ddd2' }, pants: { fab: 'fleece', c: '#d7dbe6' }, shoes: '#2b2d42',
  shirtArt: (g) => { for (const y of [50, 100, 150, 200]) button(g, 128, y, 7, '#cfd3e0'); g.fillStyle = '#fff'; g.fillRect(40, 130, 176, 110); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(40, 130, 176, 4); },
  dress: ({ neck }) => { hairBits(neck, '#5b3a22', [[1.58, 0.45, 0.4, 0, 1.0, -0.56]]); const W = { fab: 'fleece', c: '#ffffff', bump: 1 }; neck.add(at(rbox(1.7, 0.4, 1.7, W, 0.12), 0, 1.5, 0), at(rbox(1.5, 1.2, 1.5, W, 0.3), 0, 2.15, 0)); } });
const officer = townie('officer', { skin: '#e8b98f', faces: ['stache', 'stachesad'], shirt: { fab: 'fleece', c: '#2f4a8a' }, cuff: { fab: 'rib', c: '#243a70' }, pants: { fab: 'fleece', c: '#1f2d52' }, shoes: '#15151c', sole: '#0e0e12',
  shirtArt: (g) => { g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(112, 0, 32, 256); for (const y of [44, 96, 148, 200]) button(g, 128, y, 6, '#ffd43b'); g.fillStyle = '#ffd43b'; g.beginPath(); g.moveTo(170, 50); g.lineTo(196, 50); g.lineTo(196, 80); g.lineTo(183, 92); g.lineTo(170, 80); g.closePath(); g.fill(); },
  dress: ({ neck }) => { const cap = { fab: 'fleece', c: '#1f2d52', bump: 1 }; hairBits(neck, '#3a2a1c', [[1.58, 0.45, 0.4, 0, 1.0, -0.56]]); neck.add(at(rbox(1.7, 0.6, 1.64, cap, 0.2), 0, 1.45, 0), at(rbox(1.5, 0.14, 0.8, cap, 0.06), 0, 1.22, 0.98), at(rbox(0.4, 0.34, 0.1, '#ffd43b', 0.04), 0, 1.45, 0.84)); } });
for (const c of [baker, officer]) { c.root.rotation.order = 'YXZ'; ALL.push(c); }
FACEMAP.officer = FACEMAP.baker = FACEMAP.mail;

// ---------- the pond (x 2300) ----------
const PX = 2300, PDZ = 0, PR = 15;
{ box(400, 1, 300, SNOWC, PX, -0.5, PDZ);
  for (let i = 0; i < 40; i++) { const r2 = rng(i * 13 + 9), a = r2() * TAU, rr = PR + 3 + r2() * 4; if (Math.abs(a - PI / 2) < 1.1) continue; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8 + r2() * 1.4, 1), M(SNOWD, { roughness: 1, flatShading: false })); m.scale.y = 0.5; m.position.set(PX + cos(a) * rr * 1.1, 0.2, PDZ + sin(a) * rr); scene.add(m); }
  const ice = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR, 0.3, 64), new THREE.MeshStandardMaterial({ color: '#b9e0f2', roughness: 0.12, metalness: 0.1, emissive: '#6fa8c8', emissiveIntensity: 0.18 })); ice.position.set(PX, 0.15, PDZ); ice.receiveShadow = true; scene.add(ice);
  for (const [a, r1] of [[0.6, 0.9], [2.4, 0.8], [3.9, 0.9], [5.3, 0.85]]) box(0.3, 0.05, 6 + r1 * 4, '#ffffff', PX + cos(a) * (PR - 5), 0.32, PDZ + sin(a) * (PR - 5), scene, a).castShadow = false;
  for (let i = 0; i < 22; i++) { const r2 = rng(i * 5 + 1), a = r2() * TAU; const x = PX + cos(a) * (PR + 18 + r2() * 40), z = PDZ + sin(a) * (PR + 18 + r2() * 40); mkPine(x, 0, z, 1.0 + r2() * 0.9, r2() > 0.5 ? '#1b5a40' : '#17503a'); }
  // the sign: on two posts at the pond's near edge (south, +z of the pond), facing the street (+z)
  const sg = new THREE.Group(); sg.position.set(PX + 8, 0, PDZ + PR + 3.0); scene.add(sg); for (const s of [-1, 1]) box(0.34, 5.2, 0.34, WOOD, s * 3.2, 2.6, 0, sg);
  box(7.6, 4.4, 0.3, '#fffdf2', 0, 4.2, 0, sg); box(7.8, 0.4, 0.34, '#c81e1e', 0, 6.5, 0, sg); box(7.8, 0.4, 0.34, '#c81e1e', 0, 1.9, 0, sg);
  const sl = fitLabel('NO RUNNING\nNO SHOUTING\nNEVER ON THE ICE', 7.0, 3.6, { bg: '#fffdf2', fg: '#c81e1e' }); sl.position.set(0, 4.2, 0.17); sg.add(sl); const sb = fitLabel('POND CLOSED', 7.0, 1.4, { bg: '#c81e1e', fg: '#ffffff' }); sb.position.set(0, 6.5, 0.2); sg.add(sb); sg.userData.s = sl; }
const SNOWBALL = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), M('#ffffff', { roughness: 0.95 })); SNOWBALL.userData.held = true; scene.add(SNOWBALL); SNOWBALL.visible = false;
const CRACK = new THREE.Group(); scene.add(CRACK); CRACK.visible = false; for (let i = 0; i < 7; i++) { const a = i * 0.9, c = box(0.22, 0.04, 2.4 + (i % 3) * 1.2, '#4a7c9a', 0, 0.34, 0, CRACK, a); c.castShadow = false; c.position.set(sin(a) * (1.4 + (i % 3) * 0.7), 0.34, cos(a) * (1.4 + (i % 3) * 0.7)); }

// ---------- the card and the stamp ----------
function cardTex(n) { return canvasTex(512, 320, (g) => { g.fillStyle = '#f6efd8'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#5a4a3a'; g.lineWidth = 8; g.strokeRect(10, 10, 492, 300); g.fillStyle = '#2b2d42'; g.font = '900 78px Cap, sans-serif'; g.textAlign = 'center'; g.fillText('MILO', 256, 96); g.font = '900 38px Cap, sans-serif'; g.fillStyle = '#5a4a3a'; g.fillText('WARNINGS', 256, 150);
  for (let i = 0; i < 3; i++) { const cx = 112 + i * 144, cy = 232; g.strokeStyle = '#8a7a6a'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, 52, 0, 7); g.stroke(); if (i < n) { g.fillStyle = '#d81b1b'; g.globalAlpha = 0.92; g.beginPath(); g.arc(cx, cy, 46, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff'; g.font = '900 54px Cap, sans-serif'; g.fillText(String(i + 1), cx, cy + 19); } } }); }
const CARDS = [2, 3].map(n => new THREE.MeshStandardMaterial({ map: cardTex(n), roughness: 0.7 }));
const CARD = new THREE.Group(); { const f = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.625), CARDS[0]); f.position.z = 0.04; CARD.add(f); CARD.userData.face = f; const b = box(2.7, 1.725, 0.06, '#f6efd8', 0, 0, 0, new THREE.Group()); CARD.add(b); }
CARD.visible = false; CARD.userData.held = true; scene.add(CARD);
const STAMP = new THREE.Group(); { STAMP.add(at(rbox(0.5, 0.5, 0.5, '#7a4a2a', 0.1), 0, 0.5, 0), at(rbox(0.8, 0.22, 0.8, '#d81b1b', 0.05), 0, 0.0, 0), at(rbox(0.22, 0.4, 0.22, '#5a3a22', 0.05), 0, 0.2, 0)); }
STAMP.visible = false; STAMP.userData.held = true; scene.add(STAMP);
function holdAt(o, c, l = c.aR, up = 0.62, fwd = 0, side = 0) { o.visible = true; const f = FIST(c, l), ry = c.root.rotation.y; o.position.copy(f).add(V3(sin(ry) * fwd + cos(ry) * side, up, cos(ry) * fwd - sin(ry) * side)); }
// a candle in a window, and a big lantern for Milo (attached to his left hand)
const CANDLE = new THREE.Group(); { CANDLE.add(at(rbox(0.5, 1.4, 0.5, '#fff6e6', 0.12), 0, 0.7, 0), at(rbox(0.9, 0.16, 0.9, '#d9a441', 0.06), 0, 0.08, 0)); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd36b', fog: false })); fl.scale.y = 1.5; fl.position.y = 1.65; CANDLE.add(fl); const h2 = new THREE.Sprite(GLOW('rgba(255,235,170,1)', 'rgba(255,170,70,0.4)')); h2.scale.setScalar(5); h2.position.y = 1.7; CANDLE.add(h2); CANDLE.userData.h = h2; }
CANDLE.position.set(WXC + 3.2, WY0 + 0.3, -9.2); scene.add(CANDLE); CANDLE.visible = false;
const LANT2 = LANT.clone(true); LANT2.position.set(0, -1.45, 0.1); milo.aL.el.add(LANT2); LANT2.visible = false; const LANT2L = LANT2.children.find(o => o.isPointLight); if (LANT2L) LANT2L.intensity = 0;
const LANT3 = LANT.clone(true); LANT3.visible = false; scene.add(LANT3);   // a lantern set down on a surface or carried by someone else (placed by hand)
DYNP.push(GH, CRACK, SNOWBALL, CARD, STAMP, CANDLE, LANT2, LANT3, baker.root);
function wreset() { ghDoor(0); ghTop(true); GHL.intensity = 0; CRACK.visible = false; SNOWBALL.visible = false; CARD.visible = false; STAMP.visible = false; CANDLE.visible = false; LANT2.visible = false; LANT3.visible = false; BENCH.visible = false; }

const BENCH = new THREE.Group(); { const g = BENCH; g.add(at(rbox(1.5, 0.3, 6, WOOD, 0.05), 0, 1.35, 0), at(rbox(0.3, 1.4, 6, WOOD, 0.05), -0.75, 2.2, 0)); for (const z of [-2.4, 2.4]) g.add(at(rbox(1.3, 1.2, 0.3, DARKWOOD, 0.05), 0, 0.6, z)); } BENCH.position.set(1510.8, HY, 0); scene.add(BENCH); BENCH.visible = false; DYNP.push(BENCH);
