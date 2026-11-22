// ====================== TOWN: helpers, street, houses, shops, moods, interior, actors, poses, camera ======================
// Assembled from the earlier videos' world files (copied here, not shared) and adapted: palette switch, no story leftovers.
await document.fonts.load('900 40px Cap');
const TAU = PI * 2, cos = Math.cos;
let cast = [];                                               // actors active in the current frame (used by the collision checker)
function box(w, h, d, m, x, y, z, parent = scene, ry = 0) {  // plain box, y = centre
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matFor(m, w, h, d)); mesh.position.set(x, y, z); mesh.rotation.y = ry;
  mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function cyl(r, h, m, x, y, z, parent = scene, seg = 20, r2 = r) { const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, seg), typeof m === 'string' ? M(m) : m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh; }
function label(text, w, h, opts = {}) { // text plane
  const t = canvasTex(1024, Math.round(1024 * h / w), (g, W2, H2) => { g.fillStyle = opts.bg || '#ffd43b'; g.fillRect(0, 0, W2, H2); if (opts.border) { g.strokeStyle = opts.border; g.lineWidth = 28; g.strokeRect(14, 14, W2 - 28, H2 - 28); }
    g.fillStyle = opts.fg || '#1b1b22'; g.textAlign = 'center'; g.textBaseline = 'middle'; const lines = text.split('\n'), fs = opts.fs || Math.min(H2 / lines.length * 0.62, W2 / Math.max(...lines.map(l => l.length)) * 1.5);
    g.font = `900 ${fs}px Cap, sans-serif`; lines.forEach((l, i) => g.fillText(l, W2 / 2, H2 / 2 + (i - (lines.length - 1) / 2) * fs * 1.08)); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); return m;
}
const TX = { grass: { fab: 'grass', c: '#3fae4a', bump: 1 }, asphalt: { fab: 'asphalt', c: '#3b3f49', bump: 1 }, walk: { fab: 'concrete', c: '#c9cbd2', bump: 0.8 }, brick: { fab: 'brick', c: '#b5523b', bump: 2 },
  plankFloor: { fab: 'planks', c: '#b98a5a', bump: 1.5 }, plaza: { fab: 'brick', c: '#d9c7a6', bump: 1.2 }, stone: { fab: 'concrete', c: '#9aa3b5', bump: 1 } };
// palette: the Red story's town has no red in it anywhere (STORY is set by build.py)
const NORED = STORY === 'red';
const PAL = NORED ? { hydrant: '#ffd43b', hydrant2: '#e0b020', flag: '#ffd43b', stop: '#2a74f0', swing: '#2a74f0', door: '#3f7d5a', signFg: '#1f4f9e', bakeryFg: '#8a3fc0', box5: '#2f9d55', rug: '#27496d', rug2: '#3f6d9a', brick: '#c9a36b', plaid: '#2f9d55', plaidD: '#145a2c', plaidCuff: '#1f7a3f', beret: '#2a74f0', k2hair: '#5b3a22', cross: '#2f9d55', dot: '#8a4fe0' }
  : { hydrant: '#e03131', hydrant2: '#c92a2a', flag: '#ff3b3b', stop: '#d81b1b', swing: '#e03131', door: '#c0392b', signFg: '#c81e1e', bakeryFg: '#c2185b', box5: '#e03131', rug: '#a3262e', rug2: '#c9414a', brick: '#b5523b', plaid: '#d9483b', plaidD: '#6b1a12', plaidCuff: '#8a241a', beret: '#c81e1e', k2hair: '#c0392b', cross: '#e03131', dot: '#e03131' };
TX.brick.c = PAL.brick;
const NOCOLLIDE = [];                                         // scenery groups the checker ignores (soft things: hedges, fog)
const DYNP = [];                                              // groups that move or hide between frames (the collision checker re-reads them)
const hemi = scene.children.find(o => o.isHemisphereLight);
const WOOD = { fab: 'planks', c: '#8a5a34', bump: 1.6 }, WHITE = { fab: 'planks', c: '#f4f1e8', bump: 1.2 }, DARKWOOD = { fab: 'planks', c: '#5a3a22', bump: 1.6 };
const WIN = M('#8fd0ff', { roughness: 0.12, emissive: '#8fd0ff', emissiveIntensity: 0.1 });      // all window glass (recoloured per mood)
const LAMP = M('#fff3b0', { emissive: '#ffe08a', emissiveIntensity: 0.3 });
function rb(w, h, d, m, x, y, z, parent = scene, r = 0.1, rx = 0, ry = 0, rz = 0) { const o = at(rbox(w, h, d, m, r), x, y, z, rx, ry, rz); parent.add(o); return o; }
function signLabel(text, w, h, o = {}) { const fg = o.fg || PAL.signFg; const t = canvasTex(768, Math.round(768 * h / w), (g, W2, H2) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, W2, H2); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(16, 16, W2 - 32, H2 - 32);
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
  while (n < 5200) { const x = -110 + r() * 250, z = r() > 0.25 ? -11 - r() * 34 : 11 + r() * 16; if ((x > 98 && x < 134 && z < -8 && z > -36) || (x > -4 && x < 46 && z > -21) || (x > -8 && x < 48 && z < -31.5 && z > -40) || (x > 44 && x < 68 && z > -22)) continue; const s = 0.35 + r() * 0.5; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5));
    m.compose(new THREE.Vector3(x, 0.4 * s, z), q, new THREE.Vector3(s, s, s)); tufts.setMatrixAt(n, m); col.setHSL(0.32 + r() * 0.05, 0.55, 0.3 + r() * 0.2); tufts.setColorAt(n, col); n++; } }
function bush(x, z, s = 1, col = '#2c8f4a') { for (const [dx, dy, dz, r] of [[0, 0.9, 0, 1.2], [0.9, 0.7, 0.2, 0.9], [-0.8, 0.75, -0.1, 0.95]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), M(col, { flatShading: true })); m.position.set(x + dx * s, dy * s, z + dz * s); m.castShadow = true; scene.add(m); } }
function flowers(x, z, w, col) { const r = rng(Math.floor(x * 7 + z * 13)); for (let i = 0; i < Math.round(w * 2.2); i++) { const fx = x + (r() - 0.5) * w, fz = z + (r() - 0.5) * 0.9; box(0.07, 0.7, 0.07, '#2f8f3f', fx, 0.35, fz).castShadow = false; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), M(col[i % col.length])); b.position.set(fx, 0.8, fz); scene.add(b); } }
function tree(x, z, s = 1) { box(0.9 * s, 4.4 * s, 0.9 * s, WOOD, x, 2.2 * s, z); for (const [dx, dy, dz, r, c] of [[0, 6, 0, 2.7, '#2f9d55'], [1.4, 4.9, 0.3, 2.0, '#27884a'], [-1.4, 5.1, -0.2, 1.9, '#37ab5f'], [0.2, 7.6, 0.2, 1.7, '#3fb968']]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), M(c, { flatShading: true })); m.position.set(x + dx * s, dy * s, z + dz * s); m.castShadow = true; scene.add(m); } }
function pine(x, z, s = 1, c = '#1f6b45') { cyl(0.45 * s, 3 * s, '#5a3a22', x, 1.5 * s, z, scene, 8); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry((3.4 - i * 0.7) * s, 4.2 * s, 7), M(c, { flatShading: true })); m.position.set(x, (3.6 + i * 2.5) * s, z); m.castShadow = true; scene.add(m); } }
{ const r = rng(33); for (let i = 0; i < 70; i++) { const x = -165 + r() * 68, z = -62 + r() * 96; if (Math.abs(z) < 10 && x > -150) continue; pine(x, z, 1 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#195a3a'); }
  for (let i = 0; i < 60; i++) pine(-90 + i * 4.4 + r() * 2, -58 - r() * 22, 1.1 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c');
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(70 + r() * 50, 20, 12), M(i % 2 ? '#3f9a5a' : '#57ad68', { roughness: 1 })); m.scale.y = 0.3; m.position.set(-240 + i * 70, -6, -200 - r() * 60); scene.add(m); } }
for (const [x, z, s] of [[-60, -14, 1.1], [-34, -36, 1.4], [42, -13.5, 1], [66, -14, 1.1], [-84, 16, 1.3], [-40, 18, 1.2], [0, 20, 1.4], [44, 17, 1.2], [92, 19, 1.3], [128, -40, 1.4], [134, -14, 1.2]]) tree(x, z, s);

// ---------- street furniture ----------
function lamp(x, z) { cyl(0.3, 0.6, '#2b2d42', x, 0.6, z, scene, 10); cyl(0.16, 9.5, '#2b2d42', x, 5, z, scene, 10); box(0.18, 0.18, 2.2, '#2b2d42', x, 9.6, z + 1); box(1.0, 0.3, 1.3, '#2b2d42', x, 9.5, z + 2); box(0.8, 0.22, 1.0, LAMP, x, 9.3, z + 2); }
for (const x of [-84, -58, -34, -6, 18, 42, 68, 96]) lamp(x, -6.9);
function hydrant(x, z) { cyl(0.42, 1.3, M(PAL.hydrant, { roughness: 0.35 }), x, 0.95, z, scene, 12); cyl(0.5, 0.25, M(PAL.hydrant2), x, 0.42, z, scene, 12); const c = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), M(PAL.hydrant, { roughness: 0.35 })); c.position.set(x, 1.6, z); scene.add(c); cyl(0.16, 1.2, M(PAL.hydrant2), x, 1.1, z, scene, 8).rotation.z = PI / 2; }
hydrant(-30, -7); hydrant(60, -7);
function mailbox(x, z, col = '#2a74f0') { box(0.35, 2.6, 0.35, WOOD, x, 1.3, z); rb(1.2, 1.1, 2.0, M(col, { roughness: 0.4 }), x, 3.0, z, scene, 0.3); box(0.12, 0.8, 0.4, PAL.flag, x + 0.66, 3.4, z + 0.4); }
function stopSign(x, z) { cyl(0.14, 7.6, '#8d93a8', x, 3.8, z, scene, 8); const m = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.14, 8), M(PAL.stop)); m.rotation.set(PI / 2, PI / 8, 0); m.position.set(x, 7, z + 0.26); scene.add(m); const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.1, 8), M('#ffffff')); rim.rotation.set(PI / 2, PI / 8, 0); rim.position.set(x, 7, z + 0.22); scene.add(rim); const l = label('STOP', 2.2, 1, { bg: PAL.stop, fg: '#ffffff' }); l.position.set(x, 7, z + 0.345); scene.add(l); }
stopSign(-9.5, -7);
function bench(x, z) { box(4.4, 0.25, 1.3, WOOD, x, 1.5, z); box(4.4, 1.3, 0.22, WOOD, x, 2.4, z - 0.6); for (const dx of [-1.8, 1.8]) box(0.25, 1.5, 1.3, '#2b2d42', x + dx, 0.75, z); }
bench(-40, -9.4); bench(50, -9.4);
// picket fences: one instanced mesh
const picketSpots = []; function fence(x0, x1, z) { for (let x = x0; x <= x1; x += 0.7) picketSpots.push([x, z]); box(x1 - x0, 0.16, 0.12, WHITE, (x0 + x1) / 2, 1.5, z - 0.08); box(x1 - x0, 0.16, 0.12, WHITE, (x0 + x1) / 2, 0.7, z - 0.08); }

// ---------- houses ----------
function house(x, o = {}) {
  const w = o.w || 17, h = o.h || 10, d = o.d || 12, z = -26, g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const fz = d / 2, trim = o.trim || WHITE, dx = o.doorX ?? 0;
  box(w, h, d, o.wall, 0, h / 2 + 0.6, 0, g); box(w + 0.4, 0.8, d + 0.4, { fab: 'concrete', c: '#9a9da8' }, 0, 0.4, 0, g);        // walls on a foundation
  const rh = o.roofH || 6.5, half = w / 2 + 1, sl = Math.hypot(half, rh), ang = Math.atan2(rh, half), roofM = { fab: 'roof', c: o.roof || '#7a4a3a', bump: 2.2 };
  for (const s of [-1, 1]) { const r = box(sl + 0.3, 0.5, d + 2, roofM, s * half / 2, h + 0.6 + rh / 2, 0, g); r.rotation.z = -s * ang; }
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, rh * (w / 2) / half); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), fabricMat(o.wall, 4, 4)); m.material.side = THREE.DoubleSide; m.position.set(0, h + 0.6, s * (fz + 0.01)); g.add(m);
    box(1.6, 1.6, 0.2, trim, 0, h + 2.4, s * (fz + 0.06), g); box(1.2, 1.2, 0.22, WIN, 0, h + 2.4, s * (fz + 0.1), g); }
  if (o.chimney !== false) { box(1.8, 5, 1.8, TX.brick, w * 0.28, h + rh * 0.75, -1.5, g); box(2.2, 0.4, 2.2, '#8d93a8', w * 0.28, h + rh * 0.75 + 2.6, -1.5, g); }
  // porch
  const pw = o.porchW || 8; box(pw, 0.5, 4, WOOD, dx, 0.95, fz + 2, g); for (const [i, yy] of [[0, 0.3], [1, 0.7]]) box(4.2, 0.4, 1, { fab: 'concrete', c: '#b9bcc6' }, dx, yy, fz + 5.2 - i * 0.9, g);
  for (const s of [-1, 1]) { box(0.45, 6.6, 0.45, trim, dx + s * (pw / 2 - 0.4), 4.5, fz + 3.6, g); box(0.2, 0.2, 3.6, trim, dx + s * (pw / 2 - 0.4), 2.6, fz + 1.9, g); for (let k = 0; k < 4; k++) box(0.14, 1.4, 0.14, trim, dx + s * (pw / 2 - 0.4), 1.9, fz + 0.7 + k * 0.85, g); }
  const pr = box(pw + 1.2, 0.4, 5, roofM, dx, 8.0, fz + 2.1, g); pr.rotation.x = 0.16; box(pw + 0.6, 0.5, 0.3, trim, dx, 7.5, fz + 3.6, g);
  rb(0.5, 0.7, 0.5, LAMP, dx + 2.6, 6.4, fz + 0.3, g, 0.12);                                                                        // porch lamp
  // door
  const door = new THREE.Group(); door.position.set(dx - 1.75, 1.2, fz + 0.12); g.add(door);
  box(3.5, 6.6, 0.3, { fab: 'planks', c: o.door || PAL.door, bump: 1.2 }, 1.75, 3.3, 0, door); for (const [px, py, ph] of [[0.95, 4.9, 2.4], [2.55, 4.9, 2.4], [0.95, 1.9, 2.6], [2.55, 1.9, 2.6]]) box(1.15, ph, 0.08, M('#000000', { transparent: true, opacity: 0.16 }), px, py, 0.17, door).castShadow = false;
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
  for (let k = 0; k < 4; k++) rb(2.4, 0.16, 1.2, { fab: 'concrete', c: '#c9c2b2' }, x + dx + (k % 2 ? 0.25 : -0.25), 0.08, z + fz + 6.6 + k * 1.6, scene, 0.06);
  bush(x - w / 2 + 1.5, z + fz + 1.6, 1.1); bush(x + w / 2 - 1.5, z + fz + 1.6, 1.0, '#2a8a52'); flowers(x - w / 2 + 4.6, z + fz + 1.2, 3.4, o.flowers || ['#ff5d8f', '#ffffff', '#ffd43b']); flowers(x + w / 2 - 4.6, z + fz + 1.2, 3.4, o.flowers || ['#b39dff', '#ffffff', '#ff8a1f']);
  if (o.fence !== false) { fence(x - w / 2 - 2, x + dx - 2.2, -11.4); fence(x + dx + 2.2, x + w / 2 + 2, -11.4); }
  mailbox(x + dx + 4.4, -10.9, o.box || '#2a74f0');
  return { g, door, sign: sg, fz: z + fz, x: x + dx };
}
const H_PELL = house(-74, { wall: { fab: 'planks', c: '#e9d8a6', bump: 1.5 }, roof: '#5b4a8a', door: '#3f7d5a', shutter: '#3f7d5a', sign: 'GO AWAY', number: 3 });
const H_B = house(-50, { wall: { fab: 'planks', c: '#9fc5e8', bump: 1.5 }, roof: '#4a5568', door: '#f4f1e8', shutter: '#27496d', number: 5, box: PAL.box5, sign: 'WELCOME' });
const H_MILO = house(-24, { wall: { fab: 'planks', c: '#f6e7c8', bump: 1.5 }, roof: '#3f66b8', door: '#ff8a1f', shutter: '#3f66b8', number: 7, sign: null, box: '#ff8a1f', porchW: 12.4 });
const H_C = house(170, { wall: TX.brick, roof: '#3b3f49', door: '#27496d', shutter: '#f4f1e8', number: 13, flowers: ['#ffffff', '#ff5d8f'] });
                                                               // Milo's door sign is free-flying
const MILO_DOOR = new THREE.Vector3(-24, 6.1, -19.62);
{ const m = new THREE.Matrix4(), ps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 1.9, 0.1), M('#f4f1e8', { roughness: 0.8 }), picketSpots.length); ps.castShadow = true;
  picketSpots.forEach(([x, z], i) => { m.makeTranslation(x, 0.95, z); ps.setMatrixAt(i, m); }); scene.add(ps); }
// bakery and sign shop
function shop(x, o) { const g = new THREE.Group(); g.position.set(x, 0, -26); scene.add(g); const w = o.w || 18, h = 11;
  box(w, h, 12, o.wall, 0, h / 2, 0, g); box(w + 0.8, 1.2, 12.8, o.trim, 0, h + 0.6, 0, g); box(w + 0.2, 1.4, 0.4, o.trim, 0, 0.7, 6.1, g);
  box(7.2, 5, 0.3, WHITE, -3.4, 4.2, 6.05, g); box(6.6, 4.4, 0.2, WIN, -3.4, 4.2, 6.2, g); box(3.5, 6.6, 0.3, { fab: 'planks', c: o.door, bump: 1.2 }, 5, 3.3, 6.12, g); box(2.4, 2.4, 0.1, WIN, 5, 4.8, 6.3, g); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 6.3, 3.2, 6.4, g, 0.12);
  const aw = box(w - 1, 0.4, 3.4, { fab: 'stripes', c: '#ffffff', c2: o.stripe, n: 2 }, 0, 7.6, 7.6, g); aw.rotation.x = 0.4; const s = label(o.name, 10, 2.2, { bg: o.signBg || '#fff6e6', fg: o.signFg, border: o.signFg }); s.position.set(0, 9.6, 6.25); g.add(s);
  const ds = sign(o.doorSign, 2.3, 1.5); ds.position.set(5, 5.1, 6.45); g.add(ds); return g; }
const BAKERY = shop(6, { wall: { fab: 'brick', c: '#f2a7b5', bump: 2 }, trim: '#fff6e6', door: '#6b3f22', stripe: '#ff6f91', name: 'BAKERY', signFg: PAL.bakeryFg, doorSign: 'FRESH\nDONUTS' });
const SIGNSHOP = shop(30, { wall: { fab: 'planks', c: '#2f4858', bump: 1.5 }, trim: '#d9a441', door: '#d9a441', stripe: '#d9a441', name: 'SIGNS', signBg: '#1b1b22', signFg: '#ffd43b', doorSign: 'OPEN', w: 16 });
// donut shelf in the bakery window
const donuts = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.2, 8, 16), M(['#ff8fc0', '#7a4a2a', '#fff6e6', '#ffd43b'][i % 4], { roughness: 0.4 })); m.position.set(6 - 5.9 + (i % 4) * 1.6, 3 + Math.floor(i / 4) * 1.6, -19.55); scene.add(m); return m; });
box(6.4, 0.2, 0.9, WOOD, 2.6, 2.4, -19.6); box(6.4, 0.2, 0.9, WOOD, 2.6, 4.0, -19.6);
for (let i = 0; i < 5; i++) { const s = sign(['FOR SALE', 'WET PAINT', 'BEWARE', 'STOP', 'CLOSED'][i], 2.2, 1.4); s.position.set(23.6 + (i % 3) * 2.5, 3 + Math.floor(i / 3) * 1.8, -19.5); s.scale.setScalar(0.8); scene.add(s); }
// school + recess yard
{ const g = new THREE.Group(); g.position.set(84, 0, -28); scene.add(g); box(30, 14, 12, TX.brick, 0, 7, 0, g); box(31, 1, 13, '#d7dbe6', 0, 14.5, 0, g); box(5, 7.4, 0.4, { fab: 'planks', c: '#2a74f0' }, 0, 3.7, 6.1, g); box(6, 0.8, 1.6, '#d7dbe6', 0, 8, 6.6, g);
  for (const wx of [-11, -6, 6, 11]) for (const wy of [4.5, 10]) { box(3.6, 3.4, 0.3, WHITE, wx, wy, 6.02, g); box(3, 2.8, 0.2, WIN, wx, wy, 6.15, g); }
  const s = label('SCHOOL', 9, 2.2, { bg: '#ffffff', fg: '#2a74f0', border: '#2a74f0' }); s.position.set(0, 11.6, 6.3); g.add(s); const ds = sign('SCHOOL', 2.3, 1.5); ds.position.set(0, 5, 6.4); g.add(ds); box(8, 0.2, 11, TX.walk, 0, 0.1, 11, g); }
const YARD = { x: 116, z: -22 };
box(34, 0.12, 26, { fab: 'concrete', c: '#d9b98a', bump: 1 }, YARD.x, 0.06, YARD.z); fence(100, 133, -8.9);
{ const hop = canvasTex(256, 512, (g) => { g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.fillStyle = '#ffffff'; g.font = '900 60px sans-serif'; g.textAlign = 'center'; [[64, 400], [64, 300], [0, 200], [128, 200], [64, 100], [0, 0], [128, 0]].forEach(([x, y], i) => { g.strokeRect(x + 6, y + 6, 116, 92); g.fillText(String(i + 1), x + 64, y + 72); }); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 8), new THREE.MeshStandardMaterial({ map: hop, transparent: true })); m.rotation.x = -PI / 2; m.position.set(106, 0.14, -16); scene.add(m);
  for (const s of [-1, 1]) { box(0.3, 9, 0.3, PAL.swing, 124 + s * 3.4, 4.5, -30); } box(7.4, 0.3, 0.3, PAL.swing, 124, 9, -30); for (const dx of [-1.6, 1.6]) { box(0.08, 6.2, 0.08, '#5b6478', 124 + dx - 0.6, 5.9, -30); box(0.08, 6.2, 0.08, '#5b6478', 124 + dx + 0.6, 5.9, -30); box(1.5, 0.16, 0.7, '#2b2d42', 124 + dx, 2.8, -30); }
  box(5, 0.5, 5, WOOD, 128, 0.25, -14); box(4.4, 0.2, 4.4, '#f3e2a9', 128, 0.5, -14); const sl = box(1.6, 0.2, 7, M('#ffd43b', { roughness: 0.3 }), 110, 2.6, -31); sl.rotation.x = 0.6; box(2, 5, 2, '#2a74f0', 110, 2.5, -34.6); }
// ---------- town hall (x = 56) and the little bank between the bakery and the sign shop ----------
const TH = 56;
{ const g = new THREE.Group(); g.position.set(TH, 0, -27.5); scene.add(g); const ST1 = { fab: 'concrete', c: '#e9e3d3', bump: 1 }, ST2 = '#cfc8b6';
  box(22, 12, 12, ST1, 0, 6.6, 0, g); box(23, 0.6, 13, ST2, 0, 0.3, 0, g); box(24, 1, 14.6, ST2, 0, 13.1, 0.3, g);
  for (const s of [-1, 1]) { const r = box(13.6, 0.6, 15, { fab: 'roof', c: NORED ? '#5b6478' : '#7a3b2e', bump: 2 }, s * 5.9, 16.1, 0.3, g); r.rotation.z = -s * 0.42; }
  for (const zz of [7.55, -6.9]) { const sh = new THREE.Shape(); sh.moveTo(-11.6, 0); sh.lineTo(11.6, 0); sh.lineTo(0, 5.1); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), fabricMat(ST1, 4, 2)); m.material.side = THREE.DoubleSide; m.position.set(0, 13.6, zz); g.add(m); }
  for (const dx of [-8.6, -3.2, 3.2, 8.6]) { cyl(0.62, 10.6, '#ffffff', dx, 6.2, 7.6, g, 16); box(1.7, 0.5, 1.7, ST2, dx, 0.85, 7.6, g); box(1.7, 0.5, 1.7, ST2, dx, 11.75, 7.6, g); }
  box(21.4, 0.6, 3.6, ST2, 0, 0.3, 7.8, g); box(21.4, 0.9, 3.6, ST1, 0, 12.45, 7.8, g);
  const l = label('TOWN HALL', 11, 1.5, { bg: '#e9e3d3', fg: '#3a2f25' }); l.position.set(0, 12.45, 9.62); g.add(l);
  box(4.6, 7.6, 0.4, { fab: 'planks', c: '#5a3a22', bump: 1.4 }, 0, 4.4, 6.1, g); rb(0.36, 0.36, 0.36, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 1.5, 4.2, 6.4, g, 0.14);
  for (const dx of [-7.2, 7.2]) { box(3.4, 4.6, 0.3, WHITE, dx, 6, 6.02, g); box(2.8, 4.0, 0.2, WIN, dx, 6, 6.15, g); }
  const ck = cyl(1.35, 0.2, '#fffdf2', 0, 15.5, 7.62, g, 28); ck.rotation.x = PI / 2; box(0.12, 0.95, 0.06, '#1b1b22', 0, 15.9, 7.76, g); box(0.65, 0.12, 0.06, '#1b1b22', 0.28, 15.5, 7.76, g); }
{ const g = new THREE.Group(); g.position.set(18.5, 0, -26.3); scene.add(g); box(5.6, 7, 11.4, { fab: 'concrete', c: '#cfd3dc', bump: 1 }, 0, 3.5, 0, g); box(6.2, 0.7, 12, '#8d93a8', 0, 7.35, 0, g); const l = label('BANK', 4.4, 1.2, { bg: '#1f3f8f', fg: '#ffd43b' }); l.position.set(0, 6.0, 5.73); g.add(l);
  const v = cyl(1.7, 0.3, M('#8d93a8', { metalness: 0.7, roughness: 0.3 }), 0, 2.9, 5.75, g, 28); v.rotation.x = PI / 2; const h = cyl(0.5, 0.3, M('#d9a441', { metalness: 0.8, roughness: 0.3 }), 0, 2.9, 6.0, g, 16); h.rotation.x = PI / 2; }
// ---------- sky, moods, weather ----------
function skyTex(stops, stars = 0) { const t = canvasTex(512, 1024, (g) => { const gr = g.createLinearGradient(0, 0, 0, 1024); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024); const r = rng(4);
  for (let i = 0; i < stars; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = 1 + r() * 2.2; g.fillRect(r() * 512, r() * 620, s, s); }
  if (stars) { const mg = g.createRadialGradient(380, 150, 10, 380, 150, 120); mg.addColorStop(0, 'rgba(220,235,255,0.5)'); mg.addColorStop(1, 'rgba(220,235,255,0)'); g.fillStyle = mg; g.fillRect(240, 10, 280, 280); g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(380, 150, 44, 0, 7); g.fill(); g.fillStyle = 'rgba(180,195,225,0.6)'; for (const [x, y, s] of [[365, 138, 9], [396, 165, 7], [384, 128, 5]]) { g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); } } }); return t; }
const MOODS = {
  day: { sky: skyTex([[0, '#1463d6'], [0.55, '#5fb2f5'], [1, '#d6efff']]), fog: '#cfe9fb', far: 520, hs: '#a9cdfa', hg: '#8f8a72', hi: 1.9, sc: '#fff0d8', si: 3.5, win: '#8fd0ff', wi: 0.1, li: 0.2, ex: 1 },
  dusk: { sky: skyTex([[0, '#2b2f77'], [0.5, '#c25a7a'], [0.85, '#ffb36b'], [1, '#ffd9a0']]), fog: '#d99a8a', far: 420, hs: '#b9a0e0', hg: '#5a5a52', hi: 1.3, sc: '#ffb070', si: 2.6, win: '#ffd27a', wi: 1.0, li: 1.2, ex: 1 },
  night: { sky: skyTex([[0, '#050a1f'], [0.6, '#0f1f4a'], [1, '#24407a']], 260), fog: '#16264f', far: 300, hs: '#5f7fd0', hg: '#1a2438', hi: 0.95, sc: '#9db8ff', si: 1.25, win: '#ffcf70', wi: 1.6, li: 2.2, ex: 1.05 },
  storm: { sky: skyTex([[0, '#070b16'], [0.6, '#1a2538'], [1, '#33435e']]), fog: '#1c2940', far: 190, hs: '#6f86b8', hg: '#1a2230', hi: 0.8, sc: '#a8bce8', si: 0.85, win: '#ffcf70', wi: 1.6, li: 2.2, ex: 1.05 },
  inside: { sky: skyTex([[0, '#070b16'], [1, '#1a2538']]), fog: '#141a2a', far: 400, hs: '#ffe2bd', hg: '#6a5646', hi: 2.0, sc: '#ffd9ae', si: 2.3, win: '#33435e', wi: 0.5, li: 2.2, ex: 1.12 },
  rain: { sky: skyTex([[0, '#5d6b80'], [0.6, '#8794a8'], [1, '#aeb8c6']]), fog: '#93a0b3', far: 230, hs: '#c3cde0', hg: '#4c5a55', hi: 1.55, sc: '#cdd6e6', si: 1.2, win: '#ffd9a0', wi: 0.9, li: 0.8, ex: 1 },
  fog: { sky: skyTex([[0, '#aab2bd'], [1, '#c3c9d1']]), fog: '#b9c0c9', far: 46, hs: '#d3d9e2', hg: '#6a726c', hi: 1.5, sc: '#dfe5ee', si: 0.5, win: '#ffe2a0', wi: 0.9, li: 0.9, ex: 1 },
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
{ const wallp = { fab: 'stripes', c: '#7fa79b', c2: '#76a094', n: 2, ratio: 0.5, dir: 'v' }, wains = { fab: 'planks', c: '#efe6d2', bump: 1.2 };
  box(34, 0.4, 40, { fab: 'planks', c: '#9a6a44', bump: 1.6 }, 401, -0.16, 8);
  const wallSeg = (xa, xb, ya, yb) => { box(xb - xa, yb - ya, 0.6, wallp, (xa + xb) / 2, (ya + yb) / 2, -8.3).rotation.z = 0; };
  wallSeg(386, 389.1, 0, 23); wallSeg(389.1, 393.9, 9.4, 23); wallSeg(393.9, 410.2, 0, 23); wallSeg(410.2, 413.8, 14.2, 23); wallSeg(410.2, 413.8, 0, 7.5); wallSeg(413.8, 416, 0, 23);
  box(0.6, 23, 40, wallp, 385.7, 11.5, 8); box(0.6, 23, 40, wallp, 416.3, 11.5, 8);
  box(2.9, 3.2, 0.2, wains, 387.55, 1.6, -7.95); box(6.0, 3.2, 0.2, wains, 396.95, 1.6, -7.95); box(0.2, 3.2, 20, wains, 386.1, 1.6, 0); box(6.1, 0.25, 0.3, WHITE, 396.95, 3.3, -7.9); box(0.3, 0.25, 20, WHITE, 386.15, 3.3, 0);
  // door frame + outside
  for (const s of [-1, 1]) box(0.5, 9.8, 0.9, WHITE, 391.5 + s * 2.65, 4.9, -8.1); box(5.8, 0.6, 0.9, WHITE, 391.5, 9.7, -8.1); box(14, 0.5, 8, WOOD, 391.5, -0.25, -12.5); box(40, 30, 0.5, OUTM, 400, 12, -24);
  // rug, console table, frames, clock, coat rack, armchair, lamp
  const rug = canvasTex(512, 256, (g) => { g.fillStyle = PAL.rug; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#e7c069'; g.lineWidth = 10; g.strokeRect(18, 18, 476, 220); g.lineWidth = 4; g.strokeRect(38, 38, 436, 180); g.fillStyle = PAL.rug2; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(86 + i * 68, 128, 22, 44, 0, 0, 7); g.fill(); } });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(13, 6.5), new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95 })); rm.rotation.x = -PI / 2; rm.position.set(394.5, 0.07, -0.5); rm.receiveShadow = true; scene.add(rm);
  box(4.6, 0.25, 1.5, DARKWOOD, 403, 3.1, 1.3); for (const dx of [-2, 2]) box(0.25, 3, 0.25, DARKWOOD, 403 + dx, 1.5, 1.3); rb(1.3, 0.24, 0.9, '#ffffff', 403, 3.36, 1.55, scene, 0.03); rb(0.14, 0.14, 0.7, '#1b1b22', 403, 3.3, 0.82, scene, 0.05, 0, PI / 2);
  [[395.2, 7.6, 2, 2.6, '#ffd9a0'], [398.2, 8.2, 2.6, 2, '#a8d8ea'], [395.4, 10.9, 1.8, 1.8, '#f7b7c8'], [398.4, 11.2, 2.2, 2.6, '#c9e4a8']].forEach(([x, y, w, h, c]) => { box(w + 0.4, h + 0.4, 0.2, DARKWOOD, x, y, -7.9); box(w, h, 0.1, c, x, y, -7.78); });
  const ck = new THREE.Group(); ck.position.set(404.6, 12.2, -7.85); scene.add(ck); cyl(1.2, 0.2, '#fffdf2', 0, 0, 0, ck, 24).rotation.x = PI / 2; const rim = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.12, 8, 24), M('#8a5a34')); ck.add(rim); box(0.1, 1.0, 0.06, '#1b1b22', 0, 0.45, 0.14, ck); box(0.14, 0.7, 0.06, '#1b1b22', 0.02, 0.32, 0.16, ck);
  cyl(0.12, 7, DARKWOOD, 387.4, 3.5, -6.6, scene, 8); cyl(0.7, 0.2, DARKWOOD, 387.4, 0.1, -6.6, scene, 12); rb(1.3, 2.6, 0.5, { fab: 'fleece', c: '#d9a441' }, 387.6, 5.2, -6.4, scene, 0.2); rb(1.5, 0.5, 1.5, { fab: 'fleece', c: '#3f6fd1' }, 387.4, 7.2, -6.6, scene, 0.2); rb(1.1, 0.5, 1.1, { fab: 'fleece', c: '#3f6fd1' }, 387.4, 7.6, -6.6, scene, 0.2);
  rb(5.4, 1.9, 1.45, { fab: 'knit', c: '#7b4b8f' }, 389.6, 0.95, 1.93, scene, 0.3); rb(5.4, 5.6, 1.0, { fab: 'knit', c: '#7b4b8f' }, 389.6, 2.8, 0.75, scene, 0.3); for (const s of [-1, 1]) rb(0.9, 3.3, 1.45, { fab: 'knit', c: '#6a3f7c' }, 389.6 + s * 2.75, 1.65, 1.93, scene, 0.3);
  box(1.8, 0.2, 1.8, DARKWOOD, 387.6, 2.6, 5.4); cyl(0.14, 2.5, DARKWOOD, 387.6, 1.3, 5.4, scene, 8); cyl(0.12, 1.6, '#d9a441', 387.6, 3.5, 5.4, scene, 8); cyl(1.0, 1.3, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 1.3 }), 387.6, 4.9, 5.4, scene, 16, 0.6);
  // staircase rising to the right, landing, Mochi's door
  for (let i = 0; i < 5; i++) { const x = 400 + i * 1.6, h = 1.5 * (i + 1); box(1.6, h, 4.7, DARKWOOD, x + 0.8, h / 2, -5.65); box(1.62, 0.04, 2.2, { fab: 'fleece', c: PAL.rug }, x + 0.8, h + 0.0, -5.65).castShadow = false; box(0.16, 3.0, 0.16, WHITE, x + 0.8, h + 1.5, -3.2); }
  const hr = box(8.9, 0.22, 0.26, DARKWOOD, 404.0, 7.6, -3.2); hr.rotation.z = Math.atan2(1.5, 1.6);
  box(8, 7.5, 4.7, DARKWOOD, 412, 3.75, -5.65); box(8, 0.04, 2.2, { fab: 'fleece', c: PAL.rug }, 412, 7.5, -5.65).castShadow = false; box(8, 0.22, 0.26, DARKWOOD, 412, 10.6, -3.2); for (let k = 0; k < 5; k++) box(0.16, 3.0, 0.16, WHITE, 408.6 + k * 1.8, 9.0, -3.2);
  for (const s of [-1, 1]) box(0.4, 7, 0.8, WHITE, 412 + s * 2.0, 11, -8.1); box(4.4, 0.5, 0.8, WHITE, 412, 14.45, -8.1); }
const inDoor = new THREE.Group(); inDoor.position.set(389.1, 0, -8.0); scene.add(inDoor); box(4.8, 9.4, 0.36, { fab: 'planks', c: '#ff8a1f', bump: 1.2 }, 2.4, 4.7, 0, inDoor); rb(0.36, 0.36, 0.36, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 4.2, 4.5, 0.32, inDoor, 0.15);
for (const [px, py, ph] of [[1.3, 6.9, 3.4], [3.5, 6.9, 3.4], [1.3, 2.6, 3.6], [3.5, 2.6, 3.6]]) box(1.6, ph, 0.08, M('#000000', { transparent: true, opacity: 0.16 }), px, py, 0.2, inDoor).castShadow = false;
const mochiDoor = new THREE.Group(); mochiDoor.position.set(410.2, 7.5, -8.0); scene.add(mochiDoor); box(3.6, 6.7, 0.3, { fab: 'planks', c: '#ff9ec4', bump: 1.2 }, 1.8, 3.35, 0, mochiDoor); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7 }), 3.1, 3.2, 0.28, mochiDoor, 0.12);
{ const s = label('MOCHI', 2.2, 0.8, { bg: '#fff6e6', fg: '#22c7b8' }); s.position.set(1.8, 5.2, 0.17); mochiDoor.add(s); }
const lampLight = new THREE.PointLight('#ffc27a', 0, 60, 1.6); lampLight.position.set(388.6, 6, 5.6); scene.add(lampLight);
// ---------- extra actors ----------
const plainShirt = (c) => ({ fab: 'fleece', c });
function townie(name, o) { return makeChar({ name, faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'cry', 'grin', 'talk', 'sadtalk'], skin: SKIN[0], shoes: '#3a3d4d', sole: '#22242e', pants: F.darkJeans, ...o }); }
const gran = townie('gran', { skin: '#f4d3b5', faces: ['granny', 'grannyshock', 'grannysleep', 'grannysad', 'grannytalk', 'grannysadtalk', 'grannygrin'], shirt: { fab: 'knit', c: '#b06ad9' }, cuff: { fab: 'rib', c: '#8a48b8' }, hem: { fab: 'rib', c: '#8a48b8' }, pants: { fab: 'stripes', c: '#5b6478', c2: '#6c7690', n: 4, dir: 'v' }, shoes: '#8a5a2b',
  shirtArt: (g) => { for (const y of [50, 100, 150, 200]) button(g, 128, y, 8, '#fff6e6'); stitch(g, '#e3c4f5', (g) => { g.moveTo(110, 0); g.lineTo(110, 250); g.moveTo(146, 0); g.lineTo(146, 250); }); },
  dress: ({ neck }) => { hairBits(neck, '#d9dbe3', [[1.64, 0.5, 1.56, 0, 1.36, -0.02], [1.6, 0.9, 0.5, 0, 0.95, -0.58], [0.9, 0.9, 0.9, 0, 1.75, -0.35], [0.3, 0.7, 0.9, -0.8, 1.0, -0.1], [0.3, 0.7, 0.9, 0.8, 1.0, -0.1]]); } });
const mail = townie('mail', { skin: '#e8b98f', faces: ['stache', 'stachesad', 'stacheshock', 'stachetalk', 'stachesadtalk', 'stachegrin'], shirt: plainShirt('#3f6fd1'), cuff: { fab: 'rib', c: '#2a4f9e' }, pants: { fab: 'fleece', c: '#2b3f73' }, shoes: '#5a3a22', sole: '#2e1d10',
  shirtArt: (g) => { g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(112, 0, 32, 256); for (const y of [44, 96, 148, 200]) button(g, 128, y, 6, '#ffd43b'); g.fillStyle = '#ffd43b'; g.beginPath(); g.roundRect(160, 60, 54, 34, 6); g.fill(); g.fillStyle = '#2a4f9e'; g.font = '900 20px sans-serif'; g.fillText('MAIL', 163, 85);
    g.fillStyle = '#8a5a2b'; g.fillRect(40, 0, 26, 256); stitch(g, '#d9b98a', (g) => { g.moveTo(45, 0); g.lineTo(45, 256); g.moveTo(61, 0); g.lineTo(61, 256); }); },
  dress: ({ body, neck }) => { const cap = plainShirt('#2a4f9e'); neck.add(at(rbox(1.62, 0.55, 1.56, cap, 0.2), 0, 1.42, 0), at(rbox(1.5, 0.14, 0.8, cap, 0.06), 0, 1.22, 0.95), at(rbox(0.5, 0.3, 0.1, '#ffd43b', 0.04), 0, 1.45, 0.8));
    hairBits(neck, '#5b3a22', [[1.58, 0.45, 0.4, 0, 1.0, -0.56]]); body.add(at(rbox(1.5, 1.5, 0.6, { fab: 'fleece', c: '#8a5a2b' }, 0.16), 0, 0.95, -0.83), at(rbox(1.56, 0.62, 0.66, { fab: 'fleece', c: '#a8703a' }, 0.14), 0, 1.42, -0.83), at(rbox(0.26, 0.3, 0.08, '#ffd43b', 0.03), 0, 1.12, -1.17), at(rbox(0.9, 0.5, 0.05, '#ffffff', 0.02), 0.1, 1.82, -0.8, 0, 0, 0.12), at(rbox(0.7, 0.4, 0.05, '#fff3c4', 0.02), -0.25, 1.8, -0.9, 0, 0, -0.1)); } });
registerColliders(mail);
const k1 = townie('k1', { skin: SKIN[2], shirt: { fab: 'stripes', c: '#2f9d55', c2: '#f4f4f4', n: 3 }, pants: F.jeans, legArt: jeansArt('#f2c36b'), shoes: '#f4f4f4', sole: '#e0e0e6', dress: ({ neck }) => hairBits(neck, '#241a14', [[1.64, 0.55, 1.58, 0, 1.36, -0.02], [1.6, 0.9, 0.5, 0, 0.92, -0.57], [0.5, 0.5, 0.5, -0.45, 1.7, 0.1], [0.5, 0.55, 0.5, 0.1, 1.76, -0.1], [0.5, 0.5, 0.5, 0.5, 1.68, 0.2]]) });
const k2 = townie('k2', { skin: SKIN[1], shirt: { fab: 'knit', c: '#ff6f91' }, cuff: { fab: 'rib', c: '#e04870' }, pants: { fab: 'fleece', c: '#5b6478' }, shoes: '#ffd43b', dress: ({ neck }) => hairBits(neck, PAL.k2hair, [[1.66, 0.6, 1.6, 0, 1.34, -0.02], [1.7, 1.2, 0.5, 0, 0.82, -0.62], [0.3, 0.9, 0.9, -0.82, 0.86, -0.1], [0.3, 0.9, 0.9, 0.82, 0.86, -0.1], [1.5, 0.4, 0.36, 0, 1.2, 0.64]]) });
const t1 = townie('t1', { skin: '#c68b5f', shirt: { fab: 'knit', c: '#e0a030' }, cuff: { fab: 'rib', c: '#b87f1c' }, pants: { fab: 'denim', c: '#4a5d8f' }, legArt: jeansArt('#e0b060'),
  shirtArt: (g) => { g.fillStyle = '#b87f1c'; g.beginPath(); g.ellipse(128, 0, 46, 22, 0, 0, PI); g.fill(); }, dress: ({ neck }) => { hairBits(neck, '#3a2a1c', [[1.62, 0.5, 1.56, 0, 1.36, -0.02], [1.6, 0.8, 0.5, 0, 1.0, -0.56], [1.2, 0.34, 0.34, -0.1, 1.24, 0.66, 0, 0, 0.1]]); } });
const t2 = townie('t2', { skin: '#f0c9a5', shirt: plainShirt('#f4f4f4'), pants: { fab: 'fleece', c: '#2b2d42' }, shoes: '#1b1b22', hem: { fab: 'rib', c: '#d7dbe6' },
  shirtArt: (g) => { g.fillStyle = '#d81b60'; g.beginPath(); g.moveTo(118, 0); g.lineTo(138, 0); g.lineTo(144, 150); g.lineTo(128, 172); g.lineTo(112, 150); g.closePath(); g.fill(); for (const y of [200, 232]) button(g, 128, y, 5, '#d7dbe6'); },
  dress: ({ neck }) => hairBits(neck, '#e8c36a', [[1.66, 0.6, 1.6, 0, 1.34, -0.02], [1.68, 1.3, 0.5, 0, 0.72, -0.6], [0.3, 0.9, 0.9, -0.82, 0.86, -0.1], [0.3, 0.9, 0.9, 0.82, 0.86, -0.1], [0.9, 0.4, 0.36, -0.3, 1.2, 0.64, 0, 0, 0.2], [0.7, 0.4, 0.36, 0.42, 1.2, 0.64, 0, 0, -0.2]]) });
// Mister Pell: straw hat (removable), plaid shirt, braces, grey hair and heavy grey brows
const pell = townie('pell', { skin: '#d9a57a', faces: ['pell', 'pelltalk', 'pellsoft', 'pellsofttalk', 'pellshock', 'pellsad', 'pellsadtalk', 'pellgrin'], shirt: { fab: 'plaid', c: PAL.plaid, d: PAL.plaidD, l: '#ffe9a8', n: 2 }, cuff: { fab: 'rib', c: PAL.plaidCuff }, hem: null, pants: { fab: 'denim', c: '#6b5846' }, shoes: '#3a2a1c', sole: '#1f1610',
  shirtArt: (g) => { g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(112, 0, 32, 256); for (const y of [40, 92, 144, 196]) button(g, 128, y); g.fillStyle = '#5a3a22'; g.fillRect(52, 0, 22, 256); g.fillRect(182, 0, 22, 256); g.fillStyle = '#d9a441'; g.fillRect(50, 150, 26, 12); g.fillRect(180, 150, 26, 12); },
  dress: ({ neck }) => { hairBits(neck, '#c9ccd4', [[1.6, 0.8, 0.5, 0, 0.98, -0.57], [0.2, 0.7, 0.9, -0.8, 0.98, -0.12], [0.2, 0.7, 0.9, 0.8, 0.98, -0.12]]); const hat = grp(neck, 0, 0, 0); const straw = { fab: 'knit', c: '#e3c88a' };
    hat.add(at(rbox(2.3, 0.14, 2.3, straw, 0.05), 0, 1.6, 0), at(rbox(1.5, 0.6, 1.5, straw, 0.2), 0, 1.9, 0), at(rbox(1.54, 0.16, 1.54, '#5a3a22', 0.05), 0, 1.74, 0)); neck.userData.hat = hat; neck.add(at(rbox(1.56, 0.2, 1.52, { fab: 'hair', c: '#c9ccd4' }, 0.08), 0, 1.5, -0.02)); } });
pell.hat = pell.neck.userData.hat;
// the baker: tall white hat, apron
const baker = townie('baker', { skin: SKIN[1], shirt: { fab: 'fleece', c: '#f4f1e8' }, cuff: { fab: 'rib', c: '#d7dbe6' }, hem: null, pants: { fab: 'stripes', c: '#5b6478', c2: '#8a93a8', n: 6, dir: 'v' }, shoes: '#2b2d42', sole: '#15161f',
  shirtArt: (g) => { g.fillStyle = '#ffb3c7'; g.beginPath(); g.roundRect(48, 60, 160, 200, 14); g.fill(); g.fillRect(70, 0, 14, 70); g.fillRect(172, 0, 14, 70); stitch(g, '#ffffff', (g) => { g.roundRect(58, 70, 140, 190, 10); }); g.fillStyle = '#ff8fb0'; g.beginPath(); g.roundRect(92, 150, 72, 60, 8); g.fill(); },
  dress: ({ neck }) => { hairBits(neck, '#3a2418', [[1.6, 0.9, 0.5, 0, 0.95, -0.57], [0.5, 0.5, 0.5, 0, 0.5, -0.9]]); const wh = { fab: 'fleece', c: '#ffffff' }; neck.add(at(rbox(1.62, 0.5, 1.58, wh, 0.14), 0, 1.4, -0.02), at(rbox(1.3, 0.9, 1.3, wh, 0.2), 0, 1.95, -0.02), at(rbox(1.7, 0.6, 1.66, wh, 0.28), 0, 2.5, -0.02)); } });
const ALL = [milo, zara, dash, mochi, gran, mail, k1, k2, t1, t2, pell, baker];
ALL.forEach(c => { c.root.rotation.order = 'YXZ'; });
const FACEMAP = { dash: (k) => ({ shock: 'coolshock', sad: 'coolsad', cry: 'cry', grin: 'coolgrin', nosun: 'sad', talk: 'cooltalk', sadtalk: 'coolsad' }[k] || 'cool'), mochi: (k) => ({ smile: 'cat', flat: 'cat', sad: 'catsad', cry: 'catcry', talk: 'cattalk', sadtalk: 'catsadtalk', grin: 'catgrin' }[k] || k), mail: (k) => ({ shock: 'stacheshock', sad: 'stachesad', cry: 'stachesad', talk: 'stachetalk', sadtalk: 'stachesadtalk', grin: 'stachegrin' }[k] || 'stache'), pell: (k) => ({ smile: 'pell', flat: 'pell', talk: 'pelltalk', happy: 'pellsoft', softtalk: 'pellsofttalk', shock: 'pellshock', sad: 'pellsad', cry: 'pellsad', sadtalk: 'pellsadtalk', grin: 'pellgrin' }[k] || 'pell'), gran: (k) => ({ shock: 'grannyshock', sad: 'grannysad', cry: 'grannysad', sleep: 'grannysleep', talk: 'grannytalk', sadtalk: 'grannysadtalk', grin: 'grannygrin' }[k] || 'granny') };
function face(c, k) { const f = FACEMAP[c.o.name]; k = f ? f(k) : k; if (k === 'talk' && !c.faces.talk) k = 'happy'; setFace(c, c.faces[k] ? k : Object.keys(c.faces)[0]); }

const mom = townie('mom', { skin: SKIN[0], shirt: { fab: 'fleece', c: '#2bb5a6' }, pants: { fab: 'fleece', c: '#2bb5a6' }, shoes: '#ffffff', sole: '#d7dbe6',
  shirtArt: (g) => { g.fillStyle = SKIN[0]; g.beginPath(); g.moveTo(92, 0); g.lineTo(164, 0); g.lineTo(128, 46); g.closePath(); g.fill(); stitch(g, '#bff3ec', (g) => { g.moveTo(88, 0); g.lineTo(128, 52); g.lineTo(168, 0); }); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(158, 78, 52, 30, 5); g.fill(); g.fillStyle = PAL.cross; g.fillRect(180, 82, 8, 22); g.fillRect(173, 89, 22, 8); g.fillStyle = 'rgba(0,60,55,0.25)'; g.beginPath(); g.roundRect(40, 160, 70, 60, 6); g.fill(); },
  dress: ({ neck }) => hairBits(neck, '#6b3f22', [[1.64, 0.55, 1.58, 0, 1.36, -0.02], [1.6, 1.0, 0.5, 0, 0.9, -0.57], [0.95, 0.95, 0.95, 0, 1.2, -0.95], [0.9, 0.4, 0.36, -0.32, 1.2, 0.64, 0, 0, 0.2], [0.7, 0.4, 0.36, 0.4, 1.2, 0.64, 0, 0, -0.2]]) });
const painter = townie('painter', { skin: '#e8b98f', shirt: { fab: 'fleece', c: '#f4f1e8' }, cuff: { fab: 'rib', c: '#d7dbe6' }, pants: { fab: 'denim', c: '#3f66b8' }, legArt: jeansArt('#f2c36b'), shoes: '#8a5a2b',
  shirtArt: (g) => { for (const [x, y, r, c] of [[60, 70, 16, PAL.dot], [180, 120, 22, '#2a74f0'], [110, 180, 18, '#ffd43b'], [200, 210, 12, '#2f9d55'], [70, 150, 10, '#ff8a1f']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.strokeStyle = '#ffd43b'; g.lineWidth = 9; g.beginPath(); g.arc(128, 0, 62, 0.15 * PI, 0.85 * PI); g.stroke(); g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(128, 66, 15, 0, 7); g.fill(); },
  dress: ({ neck }) => { hairBits(neck, '#2b2d42', [[1.6, 0.4, 0.4, 0, 1.0, -0.56]]); neck.add(at(rbox(1.9, 0.5, 1.8, { fab: 'fleece', c: PAL.beret }, 0.22), 0.15, 1.55, 0, 0, 0, -0.12), at(rbox(0.2, 0.3, 0.2, PAL.beret, 0.08), 0.15, 1.9, 0)); } });
ALL.push(mom, painter); [mom, painter].forEach(c => { c.root.rotation.order = 'YXZ'; });
// soft clouds with one shared material so moods can tint them
const CLOUDM = new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.5, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, fog: false });
{ const rr = rng(5); for (let i = 0; i < 18; i++) { const cx = -300 + rr() * 720, cy = 80 + rr() * 80, cz = -280 - rr() * 120; for (let k = 0; k < 7; k++) { const sp = new THREE.Sprite(CLOUDM); const s = 26 + rr() * 30; sp.scale.set(s * 1.5, s, 1); sp.position.set(cx + (rr() - 0.5) * 60, cy + (rr() - 0.5) * 12, cz); scene.add(sp); } } }
const CLOUDCOL = { day: ['#ffffff', 1], dusk: ['#ffc0b0', 0.9], night: ['#3a4f80', 0.55], storm: ['#2a3550', 0.9], inside: ['#2a3550', 0.5], dawn: ['#ffe0e6', 0.95], rain: ['#7d8798', 0.95], fog: ['#c9ced6', 0.0] };

// ---------- actor placement and poses ----------
function A(c, x, z, ry = 0, y = 0.3) { c.root.visible = true; c.floating = false; c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.o.ry = ry; c.o.baseY = y; cast.push(c); idleP(c, _T); return c; }
function Fl(c, x, y, z, pitch = 0, yaw = 0, roll = 0) { // place floating, (x,y,z) = body centre
  c.root.visible = true; c.floating = true; c.root.rotation.set(pitch, yaw, roll); const off = new THREE.Vector3(0, 2.5, 0).applyEuler(c.root.rotation); c.root.position.set(x - off.x, y - off.y, z - off.z); cast.push(c); return c; }
let _T = 0;
function idleP(c, t) { const ph = (c.o.name.charCodeAt(0) + c.o.name.length * 3) % 7; const b = sin(t * 3.2 + ph); c.body.position.y = 2 + b * 0.035; c.neck.rotation.z = sin(t * 1.7 + ph) * 0.04; c.aR.sh.rotation.z = 0.1 + b * 0.03; c.aL.sh.rotation.z = -0.1 - b * 0.03; }
function walkP(c, t, f = 6, amp = 0.6) { const s = sin(t * f); c.lR.sh.rotation.x = s * amp; c.lL.sh.rotation.x = -s * amp; c.lR.el.rotation.x = Math.max(0, s) * amp * 1.3; c.lL.el.rotation.x = Math.max(0, -s) * amp * 1.3;
  c.aR.sh.rotation.x = -s * amp * 0.8; c.aL.sh.rotation.x = s * amp * 0.8; c.aR.el.rotation.x = c.aL.el.rotation.x = -0.35; c.air = Math.abs(cos(t * f)) * 0.07; }
function runP(c, t, f = 12) { walkP(c, t, f, c === zara ? 0.8 : 1.0);   // Zara's skirt: a full stride would lift her thighs into it
  c.aR.el.rotation.x = c.aL.el.rotation.x = -1.3; c.body.rotation.x = 0.2; c.air = Math.abs(sin(t * f)) * 0.4; }
function hoverP(c, t, ph = 0) { c.lR.sh.rotation.x = sin(t * 2.2 + ph) * 0.2; c.lL.sh.rotation.x = -sin(t * 2.2 + ph) * 0.2; c.lR.el.rotation.x = 0.25; c.lL.el.rotation.x = 0.35;
  c.aR.sh.rotation.z = 0.95 + sin(t * 3 + ph) * 0.18; c.aL.sh.rotation.z = -0.95 + sin(t * 3 + ph + 1) * 0.18; c.aR.el.rotation.z = 0.25; c.aL.el.rotation.z = -0.25; }
function panicP(c, t, ph = 0) { c.lR.sh.rotation.x = sin(t * 11 + ph) * 0.55; c.lL.sh.rotation.x = -sin(t * 11 + ph) * 0.55; c.lR.el.rotation.x = 0.5; c.lL.el.rotation.x = 0.5;
  for (const l of [c.aR, c.aL]) { l.sh.rotation.x = -0.95 + sin(t * 20 + ph) * 0.05; l.el.rotation.x = -0.75; } c.neck.rotation.x = -0.35; c.body.rotation.z = sin(t * 13 + ph) * 0.04; }
function swimP(c, t, f = 1.5) { const p = (t * f) % 1, a = 0.5 - 0.5 * cos(p * TAU); for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.x = lerp(-2.85, -0.5, a); l.sh.rotation.z = s * (0.18 + sin(a * PI) * 0.9); l.el.rotation.x = -0.2; }
  for (const [l, s] of [[c.lR, 1], [c.lL, -1]]) { l.sh.rotation.z = s * sin(a * PI) * 0.45; l.sh.rotation.x = -sin(a * PI) * 0.3; l.el.rotation.x = sin(a * PI) * 0.9; } c.neck.rotation.x = -0.9; }
function backP(c, t) { c.aR.sh.rotation.x = -t * 5; c.aL.sh.rotation.x = -t * 5 + PI; c.aR.sh.rotation.z = 0.22; c.aL.sh.rotation.z = -0.22; c.lR.sh.rotation.x = sin(t * 12) * 0.35; c.lL.sh.rotation.x = -sin(t * 12) * 0.35; c.lR.el.rotation.x = 0.2; c.lL.el.rotation.x = 0.2; }
function armsUpP(c, k = 1, w = 0) { for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.x = lerp(l.sh.rotation.x, -2.85 + w, k); l.sh.rotation.z = lerp(l.sh.rotation.z, s * 0.22, k); l.el.rotation.set(-0.2 * k, 0, 0); } }
function reachP(c, k = 1, shake = 0) { for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(-1.5 * k + shake, 0, s * 0.06); l.el.rotation.set(-0.08, 0, 0); } }
function sitP(c, knee = 1.5) { for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.5; l.el.rotation.x = knee; } }
function pointP(c, up = -1.5) { c.aR.sh.rotation.set(up, 0, 0.1); c.aR.el.rotation.set(-0.05, 0, 0); }
function lookUp(c, a = 0.5) { c.neck.rotation.x = -a; }

// ---------- camera ----------
const mixv = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
let shadowHalf = 26;
function cam(v) { camera.position.set(v[0], v[1], v[2]); camera.fov = v[6] || 46; camera.updateProjectionMatrix(); camera.lookAt(v[3], v[4], v[5]);
  sun.target.position.set(v[3], 0, v[5]); sun.position.set(v[3] - 30, 60, v[5] + 36); const c = sun.shadow.camera; c.left = -shadowHalf; c.right = shadowHalf; c.top = shadowHalf; c.bottom = -shadowHalf; c.near = 1; c.far = 220; c.updateProjectionMatrix(); }

