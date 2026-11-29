// ====================== STICKLER TOWN ======================
const hemi = scene.children.find(o => o.isHemisphereLight);
const WOOD = { fab: 'planks', c: '#8a5a34', bump: 1.6 }, WHITE = { fab: 'planks', c: '#f4f1e8', bump: 1.2 }, DARKWOOD = { fab: 'planks', c: '#5a3a22', bump: 1.6 };
const WIN = M('#8fd0ff', { roughness: 0.12, emissive: '#8fd0ff', emissiveIntensity: 0.1 });      // all window glass (recoloured per mood)
const LAMP = M('#fff3b0', { emissive: '#ffe08a', emissiveIntensity: 0.3 });
function rb(w, h, d, m, x, y, z, parent = scene, r = 0.1, rx = 0, ry = 0, rz = 0) { const o = at(rbox(w, h, d, m, r), x, y, z, rx, ry, rz); parent.add(o); return o; }
function signLabel(text, w, h, o = {}) { const fg = o.fg || '#c81e1e'; const t = canvasTex(768, Math.round(768 * h / w), (g, W2, H2) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, W2, H2); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(16, 16, W2 - 32, H2 - 32);
    const lines = text.split('\n'); let fs = (H2 - 110) / lines.length / 1.1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${fs}px Cap, sans-serif`; const mw = Math.max(...lines.map(l => g.measureText(l).width)); if (mw > W2 - 120) fs *= (W2 - 120) / mw;
    g.font = `900 ${fs}px Cap, sans-serif`; g.fillStyle = fg; lines.forEach((l, i) => g.fillText(l, W2 / 2, H2 / 2 + (i - (lines.length - 1) / 2) * fs * 1.12 + fs * 0.04)); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); }
function sign(text, w, h, o = {}) { const g = new THREE.Group(); const p = signLabel(text, w, h, o); p.position.z = 0.09; g.add(p); box(w + 0.16, h + 0.16, 0.14, o.back || '#d9c9a3', 0, 0, 0, g); return g; }

// ---------- ground with big-scale colour variation ----------
{ const t = canvasTex(1024, 1024, (g) => { g.fillStyle = '#45ad4c'; g.fillRect(0, 0, 1024, 1024); const r = rng(21);
    for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, s = 30 + r() * 110; const gr = g.createRadialGradient(x, y, 2, x, y, s); const c = r() > 0.5 ? '90,200,90' : '30,120,50'; gr.addColorStop(0, `rgba(${c},0.35)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
    for (let i = 0; i < 26000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(200,255,160,0.16)' : 'rgba(0,50,10,0.16)'; g.fillRect(r() * 1024, r() * 1024, 2, 4); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6.4, 7); const m = new THREE.Mesh(new THREE.PlaneGeometry(640, 700), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.rotation.x = -PI / 2; m.position.set(-20, 0, -80); m.receiveShadow = true; scene.add(m); }
// road, markings, kerbs, sidewalks
box(420, 0.12, 12, TX.asphalt, 20, 0.06, 0);
for (let x = -180; x < 220; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, 0.13, 0).castShadow = false;
for (const z of [-5.6, 5.6]) box(420, 0.02, 0.25, '#f1f1f1', 20, 0.13, z).castShadow = false;
for (const z of [-6.25, 6.25]) box(420, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 20, 0.22, z);
for (const z of [-8.6, 8.6]) box(420, 0.3, 4.2, TX.walk, 20, 0.15, z);
for (let i = 0; i < 7; i++) box(1.1, 0.02, 9.6, '#f4f4f4', -6 + i * 2, 0.135, 0).castShadow = false;      // crosswalk
for (const x of [-58, 18, 70]) { const m = cyl(1.1, 0.04, M('#2a2d36', { metalness: 0.5, roughness: 0.5 }), x, 0.14, 2.4, scene, 20); m.castShadow = false; }
box(60, 0.1, 5, { fab: 'concrete', c: '#8a6f4d', bump: 1.5 }, -120, 0.05, 0);                              // dirt track into the woods

// ---------- vegetation ----------
const tuftGeo = new THREE.ConeGeometry(0.16, 0.9, 4), tufts = new THREE.InstancedMesh(tuftGeo, M('#3fb650', { roughness: 0.9 }), 5200); tufts.receiveShadow = true; scene.add(tufts);
{ const r = rng(7), m = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let n = 0;
  while (n < 5200) { const x = -110 + r() * 250, z = r() > 0.25 ? -11 - r() * 34 : 11 + r() * 16; if ((x > 98 && x < 134 && z < -8 && z > -36) || (x > -4 && x < 40 && z > -21) || (x > 79.4 && x < 88.6 && z < -10.8 && z > -23)) continue; const s = 0.35 + r() * 0.5; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5));
    m.compose(new THREE.Vector3(x, 0.4 * s, z), q, new THREE.Vector3(s, s, s)); tufts.setMatrixAt(n, m); col.setHSL(0.32 + r() * 0.05, 0.55, 0.3 + r() * 0.2); tufts.setColorAt(n, col); n++; } }
function bush(x, z, s = 1, col = '#2c8f4a') { for (const [dx, dy, dz, r] of [[0, 0.9, 0, 1.2], [0.9, 0.7, 0.2, 0.9], [-0.8, 0.75, -0.1, 0.95]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), M(col, { flatShading: true })); m.position.set(x + dx * s, dy * s, z + dz * s); m.castShadow = true; scene.add(m); } }
function flowers(x, z, w, col) { const r = rng(Math.floor(x * 7 + z * 13)); for (let i = 0; i < Math.round(w * 2.2); i++) { const fx = x + (r() - 0.5) * w, fz = z + (r() - 0.5) * 0.9; box(0.07, 0.7, 0.07, '#2f8f3f', fx, 0.35, fz).castShadow = false; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), M(col[i % col.length])); b.position.set(fx, 0.8, fz); scene.add(b); } }
function tree(x, z, s = 1) { box(0.9 * s, 4.4 * s, 0.9 * s, WOOD, x, 2.2 * s, z); for (const [dx, dy, dz, r, c] of [[0, 6, 0, 2.7, '#2f9d55'], [1.4, 4.9, 0.3, 2.0, '#27884a'], [-1.4, 5.1, -0.2, 1.9, '#37ab5f'], [0.2, 7.6, 0.2, 1.7, '#3fb968']]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), M(c, { flatShading: true })); m.position.set(x + dx * s, dy * s, z + dz * s); m.castShadow = true; scene.add(m); } }
function pine(x, z, s = 1, c = '#1f6b45') { cyl(0.45 * s, 3 * s, '#5a3a22', x, 1.5 * s, z, scene, 8); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry((3.4 - i * 0.7) * s, 4.2 * s, 7), M(c, { flatShading: true })); m.position.set(x, (3.6 + i * 2.5) * s, z); m.castShadow = true; scene.add(m); } }
{ const r = rng(33); for (let i = 0; i < 70; i++) { const x = -165 + r() * 68, z = -62 + r() * 96; if (Math.abs(z) < 10 && x > -150) continue; pine(x, z, 1 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#195a3a'); }
  for (let i = 0; i < 60; i++) pine(-90 + i * 4.4 + r() * 2, -58 - r() * 22, 1.1 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c');
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(70 + r() * 50, 20, 12), M(i % 2 ? '#3f9a5a' : '#57ad68', { roughness: 1 })); m.scale.y = 0.3; m.position.set(-240 + i * 70, -6, -200 - r() * 60); scene.add(m); } }
for (const [x, z, s] of [[-60, -14, 1.1], [-34, -36, 1.4], [-84, 16, 1.3], [-40, 18, 1.2], [0, 20, 1.4], [44, 17, 1.2], [92, 19, 1.3], [128, -40, 1.4], [134, -14, 1.2]]) tree(x, z, s);

// ---------- street furniture ----------
function lamp(x, z) { cyl(0.3, 0.6, '#2b2d42', x, 0.6, z, scene, 10); cyl(0.16, 9.5, '#2b2d42', x, 5, z, scene, 10); box(0.18, 0.18, 2.2, '#2b2d42', x, 9.6, z + 1); box(1.0, 0.3, 1.3, '#2b2d42', x, 9.5, z + 2); box(0.8, 0.22, 1.0, LAMP, x, 9.3, z + 2); }
for (const x of [-84, -58, -34, -6, 18, 42, 68, 96]) lamp(x, -6.9);
function hydrant(x, z) { cyl(0.42, 1.3, M('#e03131', { roughness: 0.35 }), x, 0.95, z, scene, 12); cyl(0.5, 0.25, M('#c92a2a'), x, 0.42, z, scene, 12); const c = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), M('#e03131', { roughness: 0.35 })); c.position.set(x, 1.6, z); scene.add(c); cyl(0.16, 1.2, M('#c92a2a'), x, 1.1, z, scene, 8).rotation.z = PI / 2; }
hydrant(-30, -7);
function mailbox(x, z, col = '#2a74f0') { box(0.35, 2.6, 0.35, WOOD, x, 1.3, z); rb(1.2, 1.1, 2.0, M(col, { roughness: 0.4 }), x, 3.0, z, scene, 0.3); box(0.12, 0.8, 0.4, '#ff3b3b', x + 0.66, 3.4, z + 0.4); }
function stopSign(x, z) { cyl(0.14, 7.6, '#8d93a8', x, 3.8, z, scene, 8); const m = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.14, 8), M('#d81b1b')); m.rotation.set(PI / 2, PI / 8, 0); m.position.set(x, 7, z + 0.26); scene.add(m); const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.1, 8), M('#ffffff')); rim.rotation.set(PI / 2, PI / 8, 0); rim.position.set(x, 7, z + 0.22); scene.add(rim); const l = label('STOP', 2.2, 1, { bg: '#d81b1b', fg: '#ffffff' }); l.position.set(x, 7, z + 0.345); scene.add(l); }
stopSign(-9.5, -7);
function bench(x, z) { box(4.4, 0.25, 1.3, WOOD, x, 1.5, z); box(4.4, 1.3, 0.22, WOOD, x, 2.4, z - 0.6); for (const dx of [-1.8, 1.8]) box(0.25, 1.5, 1.3, '#2b2d42', x + dx, 0.75, z); }
bench(-40, -9.4);
// picket fences: one instanced mesh
const picketSpots = []; function fence(x0, x1, z) { for (let x = x0; x <= x1; x += 0.7) picketSpots.push([x, z]); box(x1 - x0, 0.16, 0.12, WHITE, (x0 + x1) / 2, 1.5, z - 0.08); box(x1 - x0, 0.16, 0.12, WHITE, (x0 + x1) / 2, 0.7, z - 0.08); }

// ---------- houses ----------
function house(x, o = {}) {
  const w = o.w || 17, h = o.h || 10, d = o.d || 12, SD = o.south ? -1 : 1, z = -26 * SD, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.south ? PI : 0; scene.add(g); const fz = d / 2, trim = o.trim || WHITE, dx = o.doorX ?? 0;
  box(w, h, d, o.wall, 0, h / 2 + 0.6, 0, g); box(w + 0.4, 0.8, d + 0.4, { fab: 'concrete', c: '#9a9da8' }, 0, 0.4, 0, g);        // walls on a foundation
  const rh = o.roofH || 6.5, half = w / 2 + 1, sl = Math.hypot(half, rh), ang = Math.atan2(rh, half), roofM = { fab: 'roof', c: o.roof || '#7a4a3a', bump: 2.2 };
  for (const s of [-1, 1]) { const r = box(sl + 0.3, 0.5, d + 2, roofM, s * half / 2, h + 0.6 + rh / 2, 0, g); r.rotation.z = -s * ang; }
  const under = 0.25 * sl / half, ev = rh / half - under; box(w, ev, d, o.wall, 0, h + 0.6 + ev / 2, 0, g);                              // wall carried up to the underside of the eaves
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, ev); sh.lineTo(w / 2, ev); sh.lineTo(0, rh - under); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), fabricMat(o.wall, 4, 4)); m.material.side = THREE.DoubleSide; m.position.set(0, h + 0.6, s * (fz + 0.01)); g.add(m);
    box(1.6, 1.6, 0.2, trim, 0, h + 2.4, s * (fz + 0.06), g); box(1.2, 1.2, 0.22, WIN, 0, h + 2.4, s * (fz + 0.1), g); }
  if (o.chimney !== false) { box(1.8, 5, 1.8, TX.brick, w * 0.28, h + rh * 0.75, -1.5, g); box(2.2, 0.4, 2.2, '#8d93a8', w * 0.28, h + rh * 0.75 + 2.6, -1.5, g); }
  // porch
  const pw = o.porchW || 8; box(pw, 0.5, 4, WOOD, dx, 0.95, fz + 2, g); for (const [i, yy] of [[0, 0.3], [1, 0.7]]) box(4.2, 0.4, 1, { fab: 'concrete', c: '#b9bcc6' }, dx, yy, fz + 5.2 - i * 0.9, g);
  for (const s of [-1, 1]) { box(0.45, 6.6, 0.45, trim, dx + s * (pw / 2 - 0.4), 4.5, fz + 3.6, g); box(0.2, 0.2, 3.6, trim, dx + s * (pw / 2 - 0.4), 2.6, fz + 1.9, g); for (let k = 0; k < 4; k++) box(0.14, 1.4, 0.14, trim, dx + s * (pw / 2 - 0.4), 1.9, fz + 0.7 + k * 0.85, g); }
  const pr = box(pw + 1.2, 0.4, 5, roofM, dx, 8.0, fz + 2.1, g); pr.rotation.x = 0.16; box(pw + 0.6, 0.5, 0.3, trim, dx, 7.5, fz + 3.6, g);
  rb(0.5, 0.7, 0.5, LAMP, dx + 2.6, 6.4, fz + 0.3, g, 0.12);                                                                        // porch lamp
  // door
  const door = new THREE.Group(); door.position.set(dx - 1.75, 1.2, fz + 0.12); g.add(door);
  box(3.5, 6.6, 0.3, { fab: 'planks', c: o.door || '#c0392b', bump: 1.2 }, 1.75, 3.3, 0, door); for (const [px, py, ph] of [[0.95, 4.9, 2.4], [2.55, 4.9, 2.4], [0.95, 1.9, 2.6], [2.55, 1.9, 2.6]]) box(1.15, ph, 0.08, M('#000000', { transparent: true, opacity: 0.16 }), px, py, 0.17, door).castShadow = false;
  rb(0.32, 0.32, 0.32, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 3.1, 3.2, 0.3, door, 0.14); box(1.3, 0.22, 0.06, M('#d9a441', { metalness: 0.6, roughness: 0.4 }), 1.75, 2.6, 0.18, door);
  box(4.3, 0.5, 0.5, trim, dx, 8.05, fz + 0.15, g); for (const s of [-1, 1]) box(0.4, 6.9, 0.5, trim, dx + s * 1.95, 4.6, fz + 0.15, g);
  let sg = null; if (o.sign !== null) { sg = sign(o.sign || 'WELCOME', 2.3, 1.5); sg.position.set(1.75, 4.9, 0.24); door.add(sg); }
  box(3.2, 0.04, 2, { fab: 'knit', c: '#8a6f4d' }, dx, 1.185, fz + 1.5, g).castShadow = false;                                                    // doormat
  // windows with shutters and flower boxes
  for (const wx of o.windows || [-w / 2 + 3.3, w / 2 - 3.3]) { const wy = h * 0.58 + 0.6; box(3.5, 4.1, 0.3, trim, wx, wy, fz + 0.05, g); box(2.9, 3.5, 0.2, WIN, wx, wy, fz + 0.18, g); box(0.16, 3.5, 0.24, trim, wx, wy, fz + 0.2, g); box(2.9, 0.16, 0.24, trim, wx, wy, fz + 0.2, g);
    for (const s of [-1, 1]) box(1.0, 4.1, 0.18, { fab: 'planks', c: o.shutter || '#2f5d8a', bump: 1.5 }, wx + s * 2.35, wy, fz + 0.1, g); box(3.9, 0.3, 0.7, trim, wx, wy - 2.2, fz + 0.3, g);
    box(3.3, 0.6, 0.7, DARKWOOD, wx, wy - 2.7, fz + 0.45, g); for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 0), M(['#ff5d8f', '#ffd43b', '#ff8a1f'][k % 3])); b.position.set(wx - 1.3 + k * 0.52, wy - 2.25, fz + 0.5); g.add(b); } }
  if (o.number) { const n = label(String(o.number), 1.1, 0.7, { bg: '#1b1b22', fg: '#ffd43b' }); n.position.set(dx - 3, 6.9, fz + 0.36); g.add(n); }
  // yard: stone path, bushes, flowers, fence, mailbox
  for (let k = 0; k < 4; k++) rb(2.4, 0.16, 1.2, { fab: 'concrete', c: '#c9c2b2' }, x + dx + (k % 2 ? 0.25 : -0.25), 0.08, z + SD * (fz + 6.6 + k * 1.6), scene, 0.06);
  bush(x - w / 2 + 1.5, z + SD * (fz + 1.6), 1.1); bush(x + w / 2 - 1.5, z + SD * (fz + 1.6), 1.0, '#2a8a52'); flowers(x - w / 2 + 4.6, z + SD * (fz + 1.2), 3.4, o.flowers || ['#ff5d8f', '#ffffff', '#ffd43b']); flowers(x + w / 2 - 4.6, z + SD * (fz + 1.2), 3.4, o.flowers || ['#b39dff', '#ffffff', '#ff8a1f']);
  if (o.fence !== false) { fence(x - w / 2 - 2, x + dx - 2.2, -11.4 * SD); fence(x + dx + 2.2, x + w / 2 + 2, -11.4 * SD); }
  mailbox(x + dx + 4.4, -10.9 * SD, o.box || '#2a74f0');
  return { g, door, sign: sg, fz: z + SD * fz, x: x + dx };
}
const H_PELL = house(-74, { wall: { fab: 'planks', c: '#e9d8a6', bump: 1.5 }, roof: '#5b4a8a', door: '#3f7d5a', shutter: '#3f7d5a', sign: null, number: 3 });
const H_B = house(-50, { wall: { fab: 'planks', c: '#9fc5e8', bump: 1.5 }, roof: '#4a5568', door: '#f4f1e8', shutter: '#27496d', number: 5, box: '#e03131', sign: 'WELCOME' });
const H_MILO = house(-24, { wall: { fab: 'planks', c: '#f6e7c8', bump: 1.5 }, roof: '#3f66b8', door: '#ff8a1f', shutter: '#3f66b8', number: 7, sign: null, box: '#ff8a1f', porchW: 12.4 });
const H_C = house(170, { wall: TX.brick, roof: '#3b3f49', door: '#27496d', shutter: '#f4f1e8', number: 13, flowers: ['#ffffff', '#ff5d8f'] });
// south side of the street (it used to be an empty field in every shot that looked that way)
house(-62, { south: true, wall: { fab: 'planks', c: '#f2c6c0', bump: 1.5 }, roof: '#6b4a3a', door: '#2f6b8a', shutter: '#2f6b8a', number: 4, sign: null, box: '#2f9d55' });
house(-22, { south: true, wall: { fab: 'planks', c: '#cfe3c0', bump: 1.5 }, roof: '#7a3f3f', door: '#f4f1e8', shutter: '#7a3f3f', number: 6, sign: null, box: '#ffd43b' });
house(66, { south: true, wall: { fab: 'planks', c: '#e6d3f0', bump: 1.5 }, roof: '#4a5568', door: '#8a3fd1', shutter: '#5b4a8a', number: 10, sign: null, box: '#8a3fd1' });
house(108, { south: true, wall: { fab: 'planks', c: '#ffe2a8', bump: 1.5 }, roof: '#3f7d5a', door: '#c0392b', shutter: '#3f7d5a', number: 12, sign: null, box: '#c0392b' });
for (const [x, z, s] of [[12, 27, 1.3], [30, 25, 1.1], [-42, 30, 1.2], [88, 30, 1.2], [128, 22, 1.3], [-86, 30, 1.2]]) tree(x, z, s);
for (const [x, z, s] of [[6, 21, 1.2], [22, 22, 1.0], [38, 23, 1.3], [48, 27, 1.1]]) bush(x, z, s, '#2a8a52');
{ const r = rng(51); for (let i = 0; i < 46; i++) pine(-100 + i * 5.2 + r() * 2.4, 46 + r() * 18, 1.1 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
const miloSign = sign('NO\nMONSTERS', 2.3, 1.5); scene.add(miloSign);                                                               // Milo's door sign is free-flying
const MILO_DOOR = new THREE.Vector3(-24, 6.1, -19.62);
{ const m = new THREE.Matrix4(), ps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 1.9, 0.1), M('#f4f1e8', { roughness: 0.8 }), picketSpots.length); ps.castShadow = true;
  picketSpots.forEach(([x, z], i) => { m.makeTranslation(x, 0.95, z); ps.setMatrixAt(i, m); }); scene.add(ps); }
// bakery and sign shop
function shop(x, o) { const g = new THREE.Group(); g.position.set(x, 0, -26); scene.add(g); const w = o.w || 18, h = 11;
  box(w, h, 12, o.wall, 0, h / 2, 0, g); box(w + 0.8, 1.2, 12.8, o.trim, 0, h + 0.6, 0, g); box(w + 0.2, 1.4, 0.4, o.trim, 0, 0.7, 6.1, g);
  box(7.2, 5, 0.3, WHITE, -3.4, 4.2, 6.05, g); box(6.6, 4.4, 0.2, WIN, -3.4, 4.2, 6.2, g); box(3.5, 6.6, 0.3, { fab: 'planks', c: o.door, bump: 1.2 }, 5, 3.3, 6.12, g); box(2.4, 2.4, 0.1, WIN, 5, 4.8, 6.3, g); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 6.3, 3.2, 6.4, g, 0.12);
  const aw = box(w - 1, 0.4, 3.4, { fab: 'stripes', c: '#ffffff', c2: o.stripe, n: 2 }, 0, 7.6, 7.6, g); aw.rotation.x = 0.4; const s = label(o.name, 10, 2.2, { bg: o.signBg || '#fff6e6', fg: o.signFg, border: o.signFg }); s.position.set(0, 9.6, 6.25); g.add(s);
  const ds = sign(o.doorSign, 2.3, 1.5); ds.position.set(5, 5.1, 6.45); g.add(ds); return g; }
const BAKERY = shop(6, { wall: { fab: 'brick', c: '#f2a7b5', bump: 2 }, trim: '#fff6e6', door: '#6b3f22', stripe: '#ff6f91', name: 'BAKERY', signFg: '#c2185b', doorSign: 'FRESH\nDONUTS' });
const SIGNSHOP = shop(30, { wall: { fab: 'planks', c: '#2f4858', bump: 1.5 }, trim: '#d9a441', door: '#d9a441', stripe: '#d9a441', name: 'SIGNS', signBg: '#1b1b22', signFg: '#ffd43b', doorSign: 'OPEN', w: 16 });
// donut shelf in the bakery window
const donuts = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.2, 8, 16), M(['#ff8fc0', '#7a4a2a', '#fff6e6', '#ffd43b'][i % 4], { roughness: 0.4 })); m.position.set(6 - 5.9 + (i % 4) * 1.6, 3 + Math.floor(i / 4) * 1.6, -19.55); scene.add(m); return m; });
box(6.4, 0.2, 0.9, WOOD, 2.6, 2.4, -19.6); box(6.4, 0.2, 0.9, WOOD, 2.6, 4.0, -19.6);
for (let i = 0; i < 5; i++) { const s = sign(['FOR SALE', 'WET PAINT', 'BEWARE', 'STOP', 'CLOSED'][i], 2.2, 1.4); s.position.set(23.6 + (i % 3) * 2.5, 3 + Math.floor(i / 3) * 1.8, -19.5); s.scale.setScalar(0.8); scene.add(s); }
// school + recess yard
const SCLK = {};   // the tower clock's hands (Walk Backwards: Mister Pell is eleven minutes late)
{ const g = new THREE.Group(); g.position.set(84, 0, -28); scene.add(g); const CAP = '#d7dbe6', F = 6, BLUE = { fab: 'planks', c: '#2a74f0', bump: 1.2 }, CONC = { fab: 'concrete', c: '#b9bcc6', bump: 1 };
  box(30, 14, 12, TX.brick, 0, 7, 0, g); box(30.6, 0.8, 12.6, { fab: 'concrete', c: '#9a9da8' }, 0, 0.4, 0, g); box(31, 1, 13, CAP, 0, 14.5, 0, g);
  // classroom windows: three per wing on two floors, white frames, sills, glazing bars
  for (const wx of [-13, -9.5, -6, 6, 9.5, 13]) for (const wy of [4.7, 10.3]) { box(2.8, 3.9, 0.3, WHITE, wx, wy, F + 0.02, g); box(2.2, 3.3, 0.2, WIN, wx, wy, F + 0.14, g); box(0.14, 3.3, 0.14, WHITE, wx, wy, F + 0.24, g); box(2.2, 0.14, 0.14, WHITE, wx, wy, F + 0.24, g); box(3.1, 0.26, 0.7, CAP, wx, wy - 2.06, F + 0.3, g); }
  for (const sx of [-1, 1]) for (const wz of [-3.2, 0.3, 3.8]) for (const wy of [4.7, 10.3]) { box(0.3, 3.9, 2.8, WHITE, sx * 15.02, wy, wz, g); box(0.2, 3.3, 2.2, WIN, sx * 15.14, wy, wz, g); box(0.14, 3.3, 0.14, WHITE, sx * 15.24, wy, wz, g); box(0.14, 0.14, 2.2, WHITE, sx * 15.24, wy, wz, g); box(0.7, 0.26, 3.1, CAP, sx * 15.3, wy - 2.06, wz, g); }   // side windows
  // entrance tower with steps, double doors, the name, a clock and a pointed roof
  box(7.4, 21, 7, TX.brick, 0, 10.5, F - 2.2, g); box(8.2, 0.7, 7.8, CAP, 0, 21.35, F - 2.2, g); const TF = F + 1.3;
  { const rf = new THREE.Mesh(new THREE.ConeGeometry(5.5, 4.6, 4), M('#3b5ea8', { roughness: 0.6, flatShading: true })); rf.rotation.y = PI / 4; rf.position.set(0, 24.0, F - 2.2); rf.castShadow = true; g.add(rf); cyl(0.08, 1.6, '#8d93a8', 0, 27.0, F - 2.2, g, 6); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), M('#ffd43b', { metalness: 0.7, roughness: 0.3 })); bl.position.set(0, 27.9, F - 2.2); g.add(bl); }
  box(7.6, 0.8, 1.6, CONC, 0, 0.4, TF + 0.8, g); box(8.6, 0.4, 1.2, CONC, 0, 0.2, TF + 2.1, g);
  box(7.6, 0.8, 0.9, CONC, 0, 0.4, TF + 2.05, g);   // the top step made deeper, so Mister Pell can stand on it clear of the doors (egg-to-school)
  box(5.6, 7.4, 0.24, '#1b2a4a', 0, 4.5, TF + 0.02, g); for (const sx of [-1, 1]) { box(2.5, 7.0, 0.3, BLUE, sx * 1.32, 4.3, TF + 0.14, g); box(1.5, 2.3, 0.1, WIN, sx * 1.32, 6.0, TF + 0.3, g); rb(0.24, 0.9, 0.24, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), sx * 0.36, 4.0, TF + 0.38, g, 0.1); box(0.5, 7.9, 0.7, WHITE, sx * 3.05, 4.75, TF + 0.2, g); }
  box(6.6, 0.6, 0.7, WHITE, 0, 8.4, TF + 0.2, g); box(6.9, 0.5, 2.6, CAP, 0, 9.0, TF + 1.1, g);
  box(6.6, 2.0, 0.2, WHITE, 0, 11.4, TF + 0.06, g); { const sl = label('SCHOOL', 6.2, 1.6, { bg: '#ffffff', fg: '#2a74f0', border: '#2a74f0' }); sl.position.set(0, 11.4, TF + 0.18); g.add(sl); }
  { const ck = new THREE.Group(); ck.position.set(0, 16.9, TF + 0.02); g.add(ck); const f = cyl(1.5, 0.2, '#fffdf2', 0, 0, 0, ck, 28); f.rotation.x = PI / 2; const rim = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.14, 8, 28), M('#2a74f0')); rim.position.z = 0.06; ck.add(rim); SCLK.m = grp(ck, 0, 0, 0.14); box(0.12, 1.1, 0.06, '#1b1b22', 0, 0.5, 0, SCLK.m); SCLK.h = grp(ck, 0, 0, 0.17); box(0.16, 0.8, 0.06, '#1b1b22', 0, 0.36, 0, SCLK.h); }
  // flagpole on the lawn, path to the street
  cyl(0.13, 13, M('#c9cbd2', { metalness: 0.5, roughness: 0.4 }), 9.6, 6.5, 14.2, g, 10); cyl(0.5, 0.3, CONC, 9.6, 0.15, 14.2, g, 12); box(2.6, 1.6, 0.08, M('#e03131', { roughness: 0.7 }), 11.0, 11.8, 14.2, g); { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), M('#ffd43b', { metalness: 0.7, roughness: 0.3 })); bl.position.set(9.6, 13.1, 14.2); g.add(bl); }
  box(8, 0.2, 11, TX.walk, 0, 0.1, 11, g); }
const YARD = { x: 116, z: -22 };
box(34, 0.12, 26, { fab: 'concrete', c: '#d9b98a', bump: 1 }, YARD.x, 0.06, YARD.z); fence(100, 133, -8.9);
{ const hop = canvasTex(256, 512, (g) => { g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.fillStyle = '#ffffff'; g.font = '900 60px sans-serif'; g.textAlign = 'center'; [[64, 400], [64, 300], [0, 200], [128, 200], [64, 100], [0, 0], [128, 0]].forEach(([x, y], i) => { g.strokeRect(x + 6, y + 6, 116, 92); g.fillText(String(i + 1), x + 64, y + 72); }); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 8), new THREE.MeshStandardMaterial({ map: hop, transparent: true })); m.rotation.x = -PI / 2; m.position.set(106, 0.14, -16); scene.add(m);
  for (const s of [-1, 1]) { box(0.3, 9, 0.3, '#e03131', 124 + s * 3.4, 4.5, -30); } box(7.4, 0.3, 0.3, '#e03131', 124, 9, -30); for (const dx of [-1.6, 1.6]) { box(0.08, 6.2, 0.08, '#5b6478', 124 + dx - 0.6, 5.9, -30); box(0.08, 6.2, 0.08, '#5b6478', 124 + dx + 0.6, 5.9, -30); box(1.5, 0.16, 0.7, '#2b2d42', 124 + dx, 2.8, -30); }
  box(5, 0.5, 5, WOOD, 128, 0.25, -14); box(4.4, 0.2, 4.4, '#f3e2a9', 128, 0.5, -14); const sl = box(1.6, 0.2, 7, M('#ffd43b', { roughness: 0.3 }), 110, 2.6, -31); sl.rotation.x = 0.6; box(2, 5, 2, '#2a74f0', 110, 2.5, -34.6); }

// ---------- sky, moods, weather ----------
function skyTex(stops, stars = 0) { const t = canvasTex(512, 1024, (g) => { const gr = g.createLinearGradient(0, 0, 0, 1024); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024); const r = rng(4);
  for (let i = 0; i < stars; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = 1 + r() * 2.2; g.fillRect(r() * 512, r() * 620, s, s); }
  if (stars) { const mg = g.createRadialGradient(380, 150, 10, 380, 150, 120); mg.addColorStop(0, 'rgba(220,235,255,0.5)'); mg.addColorStop(1, 'rgba(220,235,255,0)'); g.fillStyle = mg; g.fillRect(240, 10, 280, 280); g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(380, 150, 44, 0, 7); g.fill(); g.fillStyle = 'rgba(180,195,225,0.6)'; for (const [x, y, s] of [[365, 138, 9], [396, 165, 7], [384, 128, 5]]) { g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); } } }); return t; }
const MOODS = {
  day: { sky: skyTex([[0, '#1463d6'], [0.55, '#5fb2f5'], [1, '#d6efff']]), fog: '#cfe9fb', far: 520, hs: '#9cc8ff', hg: '#4f7a52', hi: 1.9, sc: '#fff0d8', si: 3.5, win: '#8fd0ff', wi: 0.1, li: 0.2, ex: 1 },
  dusk: { sky: skyTex([[0, '#2b2f77'], [0.5, '#c25a7a'], [0.85, '#ffb36b'], [1, '#ffd9a0']]), fog: '#d99a8a', far: 420, hs: '#b9a0e0', hg: '#5a5a52', hi: 1.3, sc: '#ffb070', si: 2.6, win: '#ffd27a', wi: 1.0, li: 1.2, ex: 1 },
  night: { sky: skyTex([[0, '#050a1f'], [0.6, '#0f1f4a'], [1, '#24407a']], 260), fog: '#16264f', far: 300, hs: '#5f7fd0', hg: '#1a2438', hi: 0.95, sc: '#9db8ff', si: 1.25, win: '#ffcf70', wi: 1.6, li: 2.2, ex: 1.05 },
  storm: { sky: skyTex([[0, '#070b16'], [0.6, '#1a2538'], [1, '#33435e']]), fog: '#1c2940', far: 190, hs: '#6f86b8', hg: '#1a2230', hi: 0.8, sc: '#a8bce8', si: 0.85, win: '#ffcf70', wi: 1.6, li: 2.2, ex: 1.05 },
  inside: { sky: skyTex([[0, '#070b16'], [1, '#1a2538']]), fog: '#141a2a', far: 400, hs: '#ffe2bd', hg: '#6a5646', hi: 2.0, sc: '#ffd9ae', si: 2.3, win: '#33435e', wi: 0.5, li: 2.2, ex: 1.12 },
  rain: { sky: skyTex([[0, '#5d6b80'], [0.6, '#8794a8'], [1, '#aeb8c6']]), fog: '#93a0b3', far: 230, hs: '#c3cde0', hg: '#4c5a55', hi: 1.55, sc: '#cdd6e6', si: 1.2, win: '#ffd9a0', wi: 0.9, li: 0.8, ex: 1 },
  hallow: { sky: skyTex([[0, '#1a1040'], [0.5, '#5a2a7a'], [0.82, '#ff8a3c'], [1, '#ffc46b']], 90), fog: '#7a4a78', far: 380, hs: '#c9a0e8', hg: '#4a3a52', hi: 1.3, sc: '#ffb070', si: 2.3, win: '#ffd27a', wi: 1.2, li: 1.5, ex: 1 },
  dawn: { sky: skyTex([[0, '#4a78d6'], [0.55, '#f7b7c8'], [0.85, '#ffd9a0'], [1, '#fff1d0']]), fog: '#f3cfd0', far: 460, hs: '#ffd0d8', hg: '#5f7a5a', hi: 1.7, sc: '#ffd0a0', si: 3.0, win: '#ffe2a0', wi: 0.5, li: 0.4, ex: 1 },
};
let flashK = 0;
function mood(name, flash = 0) { const m = MOODS[name]; scene.background = m.sky; scene.fog.color.set(m.fog); scene.fog.near = m.far * 0.25; scene.fog.far = m.far; hemi.color.set(m.hs); hemi.groundColor.set(m.hg); hemi.intensity = m.hi + flash * 3.5;
  sun.color.set(m.sc); sun.intensity = m.si + flash * 4; WIN.color.set(m.win); WIN.emissive.set(m.win); WIN.emissiveIntensity = m.wi; LAMP.emissiveIntensity = m.li; renderer.toneMappingExposure = m.ex + flash * 0.5; flashK = flash; CLOUDM.color.set(CLOUDCOL[name][0]); CLOUDM.opacity = CLOUDCOL[name][1]; lampLight.intensity = name === 'inside' ? 55 : 0; }
const RAIN = 520, rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 1.7, 0.035), new THREE.MeshBasicMaterial({ color: '#b9c9ee', transparent: true, opacity: 0.55, fog: false }), RAIN); rain.frustumCulled = false; scene.add(rain);
const rainSeed = Array.from({ length: RAIN }, (_, i) => { const r = rng(i * 31 + 5); return [r(), r(), r(), 0.8 + r() * 0.5]; });
function setRain(on, t) { rain.visible = on; if (!on) return; const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.32)), f = new THREE.Vector3(), c = camera.position; camera.getWorldDirection(f);
  rainSeed.forEach(([a, b, d, sp], i) => { const y = 26 - ((b * 30 + t * 34 * sp) % 30), x = (a - 0.5) * 44 + (26 - y) * 0.33, dist = 3 + d * 30; const p = new THREE.Vector3(c.x + f.x * dist + x * (f.z !== 0 ? Math.abs(f.z) : 1), c.y + y - 13, c.z + f.z * dist + x * -f.x); m.compose(p, q, new THREE.Vector3(1, 1, 1)); rain.setMatrixAt(i, m); }); rain.instanceMatrix.needsUpdate = true; }

// ---------- Milo's house interior (x 386..416, back wall z = -8, floor y = 0) ----------
const OUTM = new THREE.MeshBasicMaterial({ color: '#0b1326', fog: false });
const IN = { x0: 386, x1: 416, door: 391.5, stairX: 400, landY: 7.5 };
{ const wallp = { fab: 'stripes', c: '#7fa79b', c2: '#76a094', n: 1, ratio: 0.5 }, wains = { fab: 'planks', c: '#efe6d2', bump: 1.2 };
  box(34, 0.4, 40, { fab: 'planks', c: '#9a6a44', bump: 1.6 }, 401, -0.16, 8);
  const wallSeg = (xa, xb, ya, yb) => { box(xb - xa, yb - ya, 0.6, wallp, (xa + xb) / 2, (ya + yb) / 2, -8.3).rotation.z = 0; };
  wallSeg(386, 389.1, 0, 23); wallSeg(389.1, 393.9, 9.4, 23); wallSeg(393.9, 410.2, 0, 23); wallSeg(410.2, 413.8, 14.2, 23); wallSeg(410.2, 413.8, 0, 7.5); wallSeg(413.8, 416, 0, 23);
  box(0.6, 23, 40, wallp, 385.7, 11.5, 8); box(0.6, 23, 40, wallp, 416.3, 11.5, 8);
  box(2.9, 3.2, 0.2, wains, 387.55, 1.6, -7.95); box(6.0, 3.2, 0.2, wains, 396.95, 1.6, -7.95); box(0.2, 3.2, 20, wains, 386.1, 1.6, 0); box(6.1, 0.25, 0.3, WHITE, 396.95, 3.3, -7.9); box(0.3, 0.25, 20, WHITE, 386.15, 3.3, 0);
  // door frame + outside
  for (const s of [-1, 1]) box(0.5, 9.8, 0.9, WHITE, 391.5 + s * 2.65, 4.9, -8.1); box(5.8, 0.6, 0.9, WHITE, 391.5, 9.7, -8.1); box(14, 0.5, 8, WOOD, 391.5, -0.25, -12.5); box(40, 30, 0.5, OUTM, 400, 12, -24);
  // rug, console table, frames, clock, coat rack, armchair, lamp
  const rug = canvasTex(512, 256, (g) => { g.fillStyle = '#a3262e'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#e7c069'; g.lineWidth = 10; g.strokeRect(18, 18, 476, 220); g.lineWidth = 4; g.strokeRect(38, 38, 436, 180); g.fillStyle = '#c9414a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(86 + i * 68, 128, 22, 44, 0, 0, 7); g.fill(); } });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(13, 6.5), new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95 })); rm.rotation.x = -PI / 2; rm.position.set(394.5, 0.07, -0.5); rm.receiveShadow = true; scene.add(rm);
  box(4.6, 0.25, 1.5, DARKWOOD, 403, 3.1, 1.3); for (const dx of [-2, 2]) box(0.25, 3, 0.25, DARKWOOD, 403 + dx, 1.5, 1.3); rb(1.3, 0.24, 0.9, '#ffffff', 403, 3.36, 1.55, scene, 0.03); rb(0.14, 0.14, 0.7, '#1b1b22', 403, 3.3, 0.82, scene, 0.05, 0, PI / 2);
  [[395.2, 7.6, 2, 2.6, '#ffd9a0'], [398.2, 8.2, 2.6, 2, '#a8d8ea'], [395.4, 10.9, 1.8, 1.8, '#f7b7c8'], [398.4, 11.2, 2.2, 2.6, '#c9e4a8']].forEach(([x, y, w, h, c]) => { box(w + 0.4, h + 0.4, 0.2, DARKWOOD, x, y, -7.9); box(w, h, 0.1, c, x, y, -7.78); });
  const ck = new THREE.Group(); ck.position.set(404.6, 12.2, -7.85); scene.add(ck); cyl(1.2, 0.2, '#fffdf2', 0, 0, 0, ck, 24).rotation.x = PI / 2; const rim = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.12, 8, 24), M('#8a5a34')); ck.add(rim); box(0.1, 1.0, 0.06, '#1b1b22', 0, 0.45, 0.14, ck); box(0.14, 0.7, 0.06, '#1b1b22', 0.02, 0.32, 0.16, ck);
  cyl(0.12, 7, DARKWOOD, 387.4, 3.5, -6.6, scene, 8); cyl(0.7, 0.2, DARKWOOD, 387.4, 0.1, -6.6, scene, 12); rb(1.3, 2.6, 0.5, { fab: 'fleece', c: '#d9a441' }, 387.6, 5.2, -6.4, scene, 0.2);
  rb(5.4, 1.9, 1.45, { fab: 'knit', c: '#7b4b8f' }, 389.6, 0.95, 1.93, scene, 0.3); rb(5.4, 5.6, 1.0, { fab: 'knit', c: '#7b4b8f' }, 389.6, 2.8, 0.75, scene, 0.3); for (const s of [-1, 1]) rb(0.9, 3.3, 1.45, { fab: 'knit', c: '#6a3f7c' }, 389.6 + s * 2.75, 1.65, 1.93, scene, 0.3);
  box(1.8, 0.2, 1.8, DARKWOOD, 387.6, 2.6, 5.4); cyl(0.14, 2.5, DARKWOOD, 387.6, 1.3, 5.4, scene, 8); cyl(0.12, 1.6, '#d9a441', 387.6, 3.5, 5.4, scene, 8); cyl(1.0, 1.3, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 1.3 }), 387.6, 4.9, 5.4, scene, 16, 0.6);
  // staircase rising to the right, landing, Mochi's door
  for (let i = 0; i < 5; i++) { const x = 400 + i * 1.6, h = 1.5 * (i + 1); box(1.6, h, 4.7, DARKWOOD, x + 0.8, h / 2, -5.65); box(1.62, 0.04, 2.2, { fab: 'fleece', c: '#a3262e' }, x + 0.8, h + 0.0, -5.65).castShadow = false; box(0.16, 3.0, 0.16, WHITE, x + 0.8, h + 1.5, -3.2); }
  const hr = box(8.9, 0.22, 0.26, DARKWOOD, 404.0, 7.6, -3.2); hr.rotation.z = Math.atan2(1.5, 1.6);
  box(8, 7.5, 4.7, DARKWOOD, 412, 3.75, -5.65); box(8, 0.04, 2.2, { fab: 'fleece', c: '#a3262e' }, 412, 7.5, -5.65).castShadow = false; box(8, 0.22, 0.26, DARKWOOD, 412, 10.6, -3.2); for (let k = 0; k < 5; k++) box(0.16, 3.0, 0.16, WHITE, 408.6 + k * 1.8, 9.0, -3.2);
  for (const s of [-1, 1]) box(0.4, 7, 0.8, WHITE, 412 + s * 2.0, 11, -8.1); box(4.4, 0.5, 0.8, WHITE, 412, 14.45, -8.1); }
const inDoor = new THREE.Group(); inDoor.position.set(389.1, 0, -8.0); scene.add(inDoor); box(4.8, 9.4, 0.36, { fab: 'planks', c: '#ff8a1f', bump: 1.2 }, 2.4, 4.7, 0, inDoor); rb(0.36, 0.36, 0.36, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 4.2, 4.5, 0.32, inDoor, 0.15);
for (const [px, py, ph] of [[1.3, 6.9, 3.4], [3.5, 6.9, 3.4], [1.3, 2.6, 3.6], [3.5, 2.6, 3.6]]) box(1.6, ph, 0.08, M('#000000', { transparent: true, opacity: 0.16 }), px, py, 0.2, inDoor).castShadow = false;
const mochiDoor = new THREE.Group(); mochiDoor.position.set(410.2, 7.5, -8.0); scene.add(mochiDoor); box(3.6, 6.7, 0.3, { fab: 'planks', c: '#ff9ec4', bump: 1.2 }, 1.8, 3.35, 0, mochiDoor); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7 }), 3.1, 3.2, 0.28, mochiDoor, 0.12);
{ const s = label('MOCHI', 2.2, 0.8, { bg: '#fff6e6', fg: '#22c7b8' }); s.position.set(1.8, 5.2, 0.17); mochiDoor.add(s); }
const lampLight = new THREE.PointLight('#ffc27a', 0, 60, 1.6); lampLight.position.set(388.6, 6, 5.6); scene.add(lampLight);

// ---------- the Stickler ----------
const ST = (() => { const BK = { fab: 'fleece', c: '#0d0e14', bump: 2.5, rough: 1 }, root = new THREE.Group(); scene.add(root); root.rotation.order = 'YXZ';
  const limb = (parent, x, y, z, l1, l2, th) => { const a = grp(parent, x, y, z); a.add(at(rbox(th, l1, th, BK, 0.12), 0, -l1 / 2, 0)); const b = grp(a, 0, -l1, 0); b.add(at(rbox(th * 0.85, l2, th * 0.85, BK, 0.1), 0, -l2 / 2, 0)); return { a, b, l1, l2 }; };
  const lR = limb(root, 0.55, 5.2, 0, 2.7, 2.5, 0.55), lL = limb(root, -0.55, 5.2, 0, 2.7, 2.5, 0.55);
  for (const l of [lR, lL]) { l.f = grp(l.b, 0, -2.5, 0); l.f.add(at(rbox(0.7, 0.35, 1.1, BK, 0.1), 0, 0.175, 0.12)); }
  const spine = grp(root, 0, 5.2, 0); spine.add(at(rbox(1.7, 3.8, 1.0, BK, 0.25), 0, 1.9, 0), at(rbox(2.3, 0.7, 1.1, BK, 0.25), 0, 3.5, 0));
  const aR = limb(spine, 1.35, 3.6, 0, 3.0, 3.0, 0.42), aL = limb(spine, -1.35, 3.6, 0, 3.0, 3.0, 0.42);
  for (const a of [aR, aL]) { a.h = grp(a.b, 0, -3.0, 0); for (const [fx, fr] of [[-0.22, 0.25], [0, 0], [0.22, -0.25]]) a.h.add(at(rbox(0.13, 1.1, 0.13, BK, 0.05), fx, -0.5, 0, 0, 0, fr)); }
  const neck = grp(spine, 0, 3.85, 0); neck.add(at(rbox(0.5, 0.9, 0.5, BK, 0.15), 0, 0.3, 0)); const head = grp(neck, 0, 0.7, 0); head.add(at(rbox(1.5, 1.5, 1.4, BK, 0.35), 0, 0.7, 0));
  const eyeM = M('#eaf4ff', { emissive: '#cfe6ff', emissiveIntensity: 2.4 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), eyeM); e.position.set(s * 0.36, 0.78, 0.68); head.add(e); const sp = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 20), M('#d9a441', { metalness: 0.8, roughness: 0.3 })); sp.position.set(s * 0.36, 0.78, 0.74); head.add(sp); }
  head.add(at(rbox(0.16, 0.035, 0.035, M('#d9a441', { metalness: 0.8 }), 0.01), 0, 0.78, 0.74));
  for (const s of [-1, 1]) { head.add(at(rbox(0.14, 1.5, 0.14, BK, 0.05), s * 0.5, 2.0, -0.1, 0, 0, -s * 0.35), at(rbox(0.11, 0.8, 0.11, BK, 0.04), s * 0.95, 2.5, -0.1, 0, 0, -s * 1.1), at(rbox(0.1, 0.7, 0.1, BK, 0.04), s * 0.5, 2.9, -0.1, 0, 0, s * 0.4)); }
  const page = new THREE.Group(); aR.h.add(page); page.position.set(0, -2.5, 0); page.add(box(2.0, 2.6, 0.03, '#fffdf2', 0, 0, 0, new THREE.Group())); const pf = label('READ THE\nOTHER SIDE', 2.0, 2.6, { bg: '#fffdf2', fg: '#1b1b22' }); pf.position.z = 0.03; const pb = label('READ THE\nOTHER SIDE', 2.0, 2.6, { bg: '#fffdf2', fg: '#1b1b22' }); pb.rotation.y = PI; pb.position.z = -0.03; page.add(pf, pb); page.visible = false;
  const part = (name, node, parent) => ({ name, node, parent, parts: [] });
  const links = [part('body', spine, null), part('head', neck, 'body'), part('armR.upper', aR.a, 'body'), part('armR.lower', aR.b, 'armR.upper'), part('armR.hand', aR.h, 'armR.lower'), part('page', page, 'armR.hand'),
    part('armL.upper', aL.a, 'body'), part('armL.lower', aL.b, 'armL.upper'), part('armL.hand', aL.h, 'armL.lower'), part('legR.upper', lR.a, 'body'), part('legR.lower', lR.b, 'legR.upper'), part('legR.foot', lR.f, 'legR.lower'),
    part('legL.upper', lL.a, 'body'), part('legL.lower', lL.b, 'legL.upper'), part('legL.foot', lL.f, 'legL.lower')];
  const byNode = new Map(links.map(l => [l.node, l])); root.traverse((m) => { if (!m.isMesh || m.geometry.type === 'PlaneGeometry') return; let p = m.parent; while (p && !byNode.has(p)) p = p.parent; if (p) byNode.get(p).parts.push({ mesh: m, lb: localBox(m) }); });
  return { root, spine, neck, head, aR, aL, lR, lL, page, eyeM, links, o: { name: 'stickler' } }; })();
// place and pose the Stickler. p = { bend, walk (phase), armR:[shX, shZ, elX], armL, head:[x,y], crouch }
function stick(x, y, z, ry, p = {}) { const s = ST; s.root.visible = true; s.root.position.set(x, y, z); s.root.rotation.set(0, ry, p.lean || 0); s.spine.rotation.set(p.bend || 0, p.twist || 0, 0); s.neck.rotation.set(-(p.bend || 0) * 0.55 + (p.head ? p.head[0] : 0), p.head ? p.head[1] : 0, p.head ? (p.head[2] || 0) : 0);
  const w = p.walk, c = p.crouch || 0; for (const [l, sg] of [[s.lR, 1], [s.lL, -1]]) { const sw = w === undefined ? 0 : sin(w + (sg > 0 ? 0 : PI)); l.a.rotation.x = -sw * 0.5 - c * 0.9; l.b.rotation.x = Math.max(0, sw) * 0.7 + 0.12 + c * 1.8; l.f.rotation.x = -(l.a.rotation.x + l.b.rotation.x); }
  if (p.legR) { s.lR.a.rotation.x = p.legR[0]; s.lR.b.rotation.x = p.legR[1]; s.lR.f.rotation.x = -(p.legR[0] + p.legR[1]) * 0.6; }
  const ar = p.armR || [0.1 + (w === undefined ? 0 : sin(w + PI) * 0.35), 0.03, -0.35], al = p.armL || [0.1 + (w === undefined ? 0 : sin(w) * 0.35), -0.03, -0.35];
  s.aR.a.rotation.set(ar[0], 0, ar[1]); s.aR.b.rotation.set(ar[2], 0, 0); s.aL.a.rotation.set(al[0], 0, al[1]); s.aL.b.rotation.set(al[2], 0, 0); s.page.visible = !!p.page; s.page.rotation.set(0, p.pageFlip || 0, PI); s.root.position.y = (x > 380 && y < 0.05 ? 0.05 : y) - 5.2 * (1 - Math.cos(0.9 * c)); }

// ---------- papers Milo holds up ----------
const papers = ['GO AWAY', 'STOP', 'READ THE\nOTHER SIDE'].map(txt => { const g = new THREE.Group(); const f = label(txt, 1.7, 2.2, { bg: '#fffdf2', fg: '#1b1b22' }); f.position.z = 0.03; const b = label(txt === 'STOP' || txt === 'GO AWAY' ? ' ' : txt, 1.7, 2.2, { bg: '#fffdf2', fg: '#1b1b22' }); b.rotation.y = PI; b.position.z = -0.03;
  g.add(f, b); g.add(box(1.7, 2.2, 0.03, '#fffdf2', 0, 0, 0, new THREE.Group())); g.visible = false; milo.body.add(g); return g; });
registerColliders(milo);
function holdUp(k, n) { // Milo lifts sheet n above his head with both hands (k = 0..1); the sheet sits between his hands, in front of his hair
  armsUpP(milo, k); for (const l of [milo.aR, milo.aL]) l.sh.rotation.x = lerp(0, -2.65, k); papers.forEach((p, i) => { p.visible = i === n && k > 0.3; p.position.set(0, lerp(2.2, 4.75, k), 1.0); }); }
// ---------- story props ----------
const newSigns = [H_PELL, H_B, H_C].map(h => { const g = sign('READ THE\nOTHER SIDE', 2.3, 1.5, { fg: '#1b1b22', border: '#1b1b22' }); g.position.set(1.75, 4.9, 0.24); g.visible = false; h.door.add(g); return { g, old: h.sign }; });
const miloNewSign = sign('READ THE\nOTHER SIDE', 2.3, 1.5, { fg: '#1b1b22', border: '#1b1b22' }); miloNewSign.position.copy(MILO_DOOR); miloNewSign.visible = false; scene.add(miloNewSign);
const board = new THREE.Group(); board.position.set(106, 0, -28); scene.add(board); box(7.4, 4.4, 0.3, DARKWOOD, 0, 4.2, 0, board); for (const dx of [-3, 3]) box(0.3, 2.2, 0.3, DARKWOOD, dx, 1.1, 0, board);
{ const l = label('LOST SOMETHING?\nCHECK THE BOX', 6.8, 3.8, { bg: '#2f6b4f', fg: '#f4f4f4' }); l.position.set(0, 4.2, 0.17); board.add(l); }
const coins = new THREE.Group(); coins.position.set(31.2, 0.3, -12.6); scene.add(coins); { const r = rng(8); for (let i = 0; i < 26; i++) { const c = cyl(0.42, 0.14, M('#ffd43b', { metalness: 0.8, roughness: 0.25 }), (r() - 0.5) * 2.2, 0.1 + i * 0.07 + r() * 0.3, (r() - 0.5) * 1.6, coins, 14); c.rotation.set(r() * 0.6, 0, r() * 0.6); } }
const padlock = new THREE.Group(); padlock.position.set(-79.2, 6.4, -19.4); scene.add(padlock); rb(1.3, 1.1, 0.4, M('#d9a441', { metalness: 0.7, roughness: 0.3 }), 0, -0.3, 0.2, padlock, 0.12); { const sh = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.11, 8, 16, PI), M('#8d93a8', { metalness: 0.8, roughness: 0.3 })); sh.position.set(0, 0.25, 0.2); padlock.add(sh); for (const a of [0.45, -0.45]) { const c = box(4.6, 0.22, 0.14, M('#8d93a8', { metalness: 0.7, roughness: 0.4 }), 0, 0, 0.05, padlock); c.rotation.z = a; } }
const tablePaper = new THREE.Group(); tablePaper.position.set(403, 3.53, 1.5); scene.add(tablePaper); { const f = label('READ THE\nOTHER SIDE', 1.7, 2.2, { bg: '#fffdf2', fg: '#1b1b22' }); f.rotation.x = -PI / 2; f.position.y = 0.02; const b = label('READ THE\nOTHER SIDE', 1.7, 2.2, { bg: '#fffdf2', fg: '#1b1b22' }); b.rotation.set(PI / 2, 0, PI); b.position.y = -0.02; tablePaper.add(f, b); tablePaper.userData.front = f; tablePaper.userData.back = b; }
const mochiGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 6.7), new THREE.MeshBasicMaterial({ color: '#ffd9ec', fog: false })); mochiGlow.position.set(412, 10.85, -8.5); scene.add(mochiGlow);
const stairY = (x) => 1.5 * Math.min(5, Math.max(0, Math.ceil((x - 400) / 1.6 - 1e-6)));
const STAIRZ = -5.65;
// position on the stairs for a continuous step index f (0 = floor in front, 1..5 = steps; 5 is level with the landing): rise first, then move forward
function stairPath(f) { f = Math.min(5, Math.max(0, f)); const i = Math.floor(f), u = f - i, up = smooth(Math.min(1, u / 0.45)), fw = smooth(Math.max(0, (u - 0.45) / 0.55)); return [399.2 + 1.6 * i + 1.6 * fw, 1.5 * i + 1.56 * up - 0.06 * fw, u]; }

// glowing eyes behind Mr. Pell's window (the Stickler is inside): a prop, so nothing passes through the wall
const pellEyes = new THREE.Group(); pellEyes.position.set(-79.2, 6.4, -19.74); scene.add(pellEyes); box(2.9, 3.5, 0.06, '#05060c', 0, 0, 0, pellEyes).castShadow = false;
for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), ST.eyeM); e.scale.z = 0.3; e.position.set(sx * 0.36, 0.55, 0.06); pellEyes.add(e); const sp = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 20), M('#d9a441', { metalness: 0.8, roughness: 0.3 })); sp.position.set(sx * 0.36, 0.55, 0.09); pellEyes.add(sp); }
box(0.16, 3.5, 0.08, WHITE, 0, 0, 0.05, pellEyes); box(2.9, 0.16, 0.08, WHITE, 0, 0, 0.05, pellEyes);
