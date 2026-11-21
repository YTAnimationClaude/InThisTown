// ====================== TOWN: world, props, extra actors, helpers ======================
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

// ---------- ground, road, sidewalks ----------
box(700, 1, 500, TX.grass, 60, -0.5, -40).castShadow = false;
box(520, 0.12, 12, TX.asphalt, 60, 0.06, 0);
for (let x = -190; x < 320; x += 8) box(3.4, 0.02, 0.5, '#ffd43b', x, 0.13, 0).castShadow = false;
box(520, 0.3, 4, TX.walk, 60, 0.15, -8); box(520, 0.3, 4, TX.walk, 60, 0.15, 8);
box(30, 0.3, 26, TX.plaza, 0, 0.16, -23);                     // plaza

// ---------- buildings ----------
function house(x, z, o = {}) {
  const w = o.w || 16, h = o.h || 10, d = o.d || 12, g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(w, h, d, o.wall || { fab: 'planks', c: '#f1e3c6', bump: 1.5 }, 0, h / 2, 0, g);
  if (!o.flat) { const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.8, o.roofH || 6, 4), fabricMat({ fab: 'roof', c: o.roof || '#b5523b', bump: 2 }, 6, 3)); roof.rotation.y = PI / 4; roof.scale.z = 1; roof.position.set(0, h + (o.roofH || 6) / 2, 0); roof.scale.set(1, 1, d / w * 1.05); roof.castShadow = true; g.add(roof); }
  else box(w + 1, 0.8, d + 1, o.roof || '#e8e8ee', 0, h + 0.4, 0, g);
  const fz = d / 2;
  box(3.2, 6, 0.3, o.door || '#7a4a2a', o.doorX || 0, 3, fz + 0.1, g); box(3.8, 0.4, 0.5, '#ffffff', o.doorX || 0, 6.2, fz + 0.15, g); cyl(0.2, 0.2, '#ffd43b', (o.doorX || 0) + 1.1, 3, fz + 0.3, g).rotation.x = PI / 2;
  box(5, 0.5, 2.4, TX.walk, o.doorX || 0, 0.25, fz + 1.2, g);
  for (const wx of o.windows || [-w / 2 + 3.4, w / 2 - 3.4]) { box(3.6, 3.6, 0.3, '#ffffff', wx, h * 0.6, fz + 0.05, g); box(3, 3, 0.2, M('#8fd0ff', { roughness: 0.15, emissive: '#3a78b8', emissiveIntensity: 0.25 }), wx, h * 0.6, fz + 0.2, g); box(0.2, 3, 0.25, '#ffffff', wx, h * 0.6, fz + 0.25, g); box(3, 0.2, 0.25, '#ffffff', wx, h * 0.6, fz + 0.25, g); }
  return g;
}
function tree(x, z, s = 1) { box(0.9 * s, 4 * s, 0.9 * s, '#7a4f2c', x, 2 * s, z); for (const [dx, dy, r] of [[0, 5.4, 2.6], [1.2, 4.3, 1.9], [-1.3, 4.6, 1.8]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), M('#2f9d55', { flatShading: true })); m.position.set(x + dx * s, dy * s, z); m.castShadow = true; scene.add(m); } }
function lamp(x, z) { cyl(0.22, 9.5, '#2b2d42', x, 4.75, z); box(1.6, 0.5, 1.0, '#2b2d42', x, 9.6, z + 0.3); box(1.1, 0.25, 0.7, M('#fff3b0', { emissive: '#fff3b0', emissiveIntensity: 0.8 }), x, 9.3, z + 0.3); }
house(-64, -24, { door: '#ff8a1f', roof: '#3f66b8' });                                           // Milo's house
house(-42, -24, { wall: { fab: 'planks', c: '#9fc5e8', bump: 1.5 }, roof: '#5b6478', door: '#f4f4f4' });
house(-22, -24, { wall: { fab: 'planks', c: '#d9c2ef', bump: 1.5 }, roof: '#7443e0', door: '#ffd43b' });
const bakery = house(24, -22, { wall: { fab: 'brick', c: '#f2a7b5', bump: 2 }, flat: true, h: 10.2, roof: '#fff6e6', door: '#6b3f22', windows: [-5, 5] });
{ const s = label('BAKERY', 9, 2.2, { bg: '#fff6e6', fg: '#c2185b', border: '#c2185b' }); s.position.set(24, 8.4, -15.8); scene.add(s); box(13, 0.5, 3, { fab: 'stripes', c: '#ffffff', c2: '#ff6f91', n: 2 }, 24, 6.6, -14.6).rotation.x = 0.35; }
house(46, -24, { wall: { fab: 'planks', c: '#bfe3b4', bump: 1.5 }, roof: '#2f7d4f' });
house(70, -26, { w: 28, h: 14, d: 12, wall: TX.brick, flat: true, roof: '#d7dbe6', door: '#2a74f0', windows: [-10, -5, 5, 10] });   // school (rear wall at z=-32)
{ const s = label('SCHOOL', 10, 2.4, { bg: '#ffffff', fg: '#2a74f0', border: '#2a74f0' }); s.position.set(70, 11.6, -19.8); scene.add(s); }
for (const x of [58, 64, 76, 82]) { box(3.6, 3.6, 0.3, '#ffffff', x, 8, -32.05); box(3, 3, 0.2, M('#8fd0ff', { roughness: 0.15 }), x, 8, -32.2); }   // rear windows
cyl(0.25, 22, '#d7dbe6', 84, 11, -42); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), M('#ffd43b', { roughness: 0.3, metalness: 0.4 })); b.position.set(84, 22.4, -42); scene.add(b); box(4.5, 2.8, 0.12, { fab: 'stripes', c: '#ffffff', c2: '#ff3b3b', n: 2 }, 86.4, 20, -42); }
for (const [x, z, s] of [[-78, -14, 1.2], [-52, -30, 1.4], [-32, -13, 1], [-12, -30, 1.3], [36, -13, 1.1], [56, -15, 1.2], [96, -20, 1.4], [100, -46, 1.6], [52, -50, 1.5], [-90, -30, 1.5], [-70, 18, 1.4], [-30, 20, 1.2], [10, 22, 1.5], [50, 19, 1.3], [90, 21, 1.4], [40, -52, 1.3], [88, -58, 1.5], [60, -62, 1.2], [-110, -20, 1.3], [120, -24, 1.5]]) tree(x, z, s);
for (const x of [-72, -40, -14, 40, 58]) lamp(x, -9.3);
// mailbox
{ box(0.5, 2.6, 0.5, '#6b4a2f', -52, 1.3, -8.6); box(1.5, 1.3, 2.2, '#2a74f0', -52, 3.1, -8.6); box(0.15, 0.9, 0.5, '#ff3b3b', -51.2, 3.6, -8.2); }

// ---------- clock tower (face at z = -34.9, centre y = 30) ----------
const CLOCK = { x: 0, y: 30, z: -34.9 };
box(10, 38, 10, { fab: 'brick', c: '#c9a36b', bump: 2 }, 0, 19, -40); box(11.4, 1.2, 11.4, '#8a6a3f', 0, 38.4, -40);
{ const roof = new THREE.Mesh(new THREE.ConeGeometry(8, 9, 4), fabricMat({ fab: 'roof', c: '#3f66b8', bump: 2 }, 5, 3)); roof.rotation.y = PI / 4; roof.position.set(0, 43.5, -40); roof.castShadow = true; scene.add(roof); }
box(4, 7, 0.4, '#6b4a2f', 0, 3.5, -34.9);
{ const face = cyl(4.4, 0.3, M('#fffdf2', { roughness: 0.5 }), 0, 30, -34.95, scene, 48); face.rotation.x = PI / 2; const rim = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.32, 10, 48), M('#8a6a3f')); rim.position.set(0, 30, -34.8); scene.add(rim);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, big = i % 3 === 0; const t = box(big ? 0.34 : 0.2, big ? 0.9 : 0.55, 0.1, '#2b2d42', Math.sin(a) * 3.7, 30 + Math.cos(a) * 3.7, -34.72); t.rotation.z = -a; t.castShadow = false; } }
const handM = new THREE.Group(), handH = new THREE.Group(); handM.position.set(0, 30, -34.55); handH.position.set(0, 30, -34.62); scene.add(handM, handH);
box(0.36, 4.3, 0.16, '#1b1b22', 0, 1.9, 0, handM); box(0.5, 2.7, 0.16, '#1b1b22', 0, 1.15, 0, handH); cyl(0.4, 0.4, '#ff3b3b', 0, 30, -34.5).rotation.x = PI / 2;
function setClock(min) { handM.rotation.z = -min / 60 * TAU; handH.rotation.z = -(min / 720) * TAU; }
// gear window under the face, with the jammed kite
const gearBox = new THREE.Group(); gearBox.position.set(0, 23.2, -34.9); scene.add(gearBox);
box(6.4, 3.6, 0.3, '#2b2118', 0, 0, 0.05, gearBox); box(7, 0.4, 0.6, '#8a6a3f', 0, 2, 0.2, gearBox); box(7, 0.4, 0.6, '#8a6a3f', 0, -2, 0.2, gearBox);
const gears = [[-1.5, 0, 1.25, '#d9a441'], [0.95, 0.35, 0.95, '#b9bcc6'], [2.35, -0.45, 0.6, '#d9a441']].map(([x, y, r, col]) => { const g = new THREE.Group(); g.position.set(x, y, 0.45); gearBox.add(g);
  const c = cyl(r, 0.3, M(col, { metalness: 0.6, roughness: 0.35 }), 0, 0, 0, g, 24); c.rotation.x = PI / 2; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; const t = box(r * 0.3, r * 0.34, 0.3, M(col, { metalness: 0.6, roughness: 0.35 }), Math.sin(a) * r * 1.08, Math.cos(a) * r * 1.08, 0, g); t.rotation.z = -a; } return g; });
const kite = new THREE.Group(); scene.add(kite);
{ const s = new THREE.Shape(); s.moveTo(0, 1.5); s.lineTo(1, 0); s.lineTo(0, -1.9); s.lineTo(-1, 0); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: '#ff2d2d', side: THREE.DoubleSide, roughness: 0.6 })); m.castShadow = true; kite.add(m);
  box(0.08, 3.4, 0.08, '#fff6e6', 0, -0.2, 0.03, kite); box(2, 0.08, 0.08, '#fff6e6', 0, 0, 0.03, kite); for (let i = 0; i < 4; i++) box(0.5, 0.22, 0.05, i % 2 ? '#ffd43b' : '#2a74f0', (i % 2 ? 0.2 : -0.2), -2.4 - i * 0.55, 0, kite).rotation.z = i % 2 ? 0.5 : -0.5; }

// ---------- fountain (centre 0,-19) ----------
{ const ring = cyl(8.6, 1.3, fabricMat(TX.stone, 12, 1), 0, 0.8, -19, scene, 40); const water = cyl(8, 0.2, M('#4db8ff', { roughness: 0.12, transparent: true, opacity: 0.82 }), 0, 1.3, -19, scene, 40); water.castShadow = false;
  cyl(1.0, 3.6, fabricMat(TX.stone, 3, 2), 0, 2.4, -19); cyl(2.2, 0.5, fabricMat(TX.stone, 4, 1), 0, 4.3, -19, scene, 24, 1.2); }
const drops = Array.from({ length: 26 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), M('#8fd6ff', { roughness: 0.1 })); scene.add(m); return m; });

// ---------- siren, sign ----------
cyl(0.25, 12, '#5b6478', 12, 6, -10.6);
const siren = new THREE.Group(); scene.add(siren); box(1.6, 0.5, 1.6, '#5b6478', 0, 0, 0, siren); const sirenLamp = cyl(0.65, 1.1, M('#ff2d2d', { emissive: '#ff2d2d', emissiveIntensity: 0.2, roughness: 0.2 }), 0, 0.8, 0, siren); cyl(0.7, 1.6, '#f4f4f4', 1.3, 0.2, 0, siren, 16, 0.25).rotation.z = PI / 2;
const noSign = new THREE.Group(); noSign.position.set(-10, 0, -10.6); scene.add(noSign); cyl(0.2, 5, '#5b6478', 0, 2.5, 0, noSign);
{ const s = label('NO\nFLOATING', 5.6, 3.6, { bg: '#ffffff', fg: '#d81b1b', border: '#d81b1b' }); s.position.set(0, 6.2, 0.12); noSign.add(s); box(5.8, 3.8, 0.2, '#d7dbe6', 0, 6.2, 0, noSign); }

// ---------- car, dog, soup, butterfly ----------
const car = new THREE.Group(); scene.add(car);
box(7, 1.6, 3.4, M('#ffc21a', { roughness: 0.35 }), 0, 1.3, 0, car); box(3.8, 1.5, 3.0, M('#ffc21a', { roughness: 0.35 }), -0.4, 2.8, 0, car); box(3.4, 1.0, 3.06, M('#9fd8ff', { roughness: 0.1 }), -0.4, 2.85, 0, car); box(0.3, 0.5, 2.6, '#fff6c9', 3.5, 1.5, 0, car);
for (const [x, z] of [[-2.2, 1.6], [2.2, 1.6], [-2.2, -1.6], [2.2, -1.6]]) cyl(0.75, 0.6, '#1b1b22', x, 0.75, z, car).rotation.x = PI / 2;
const dog = new THREE.Group(); scene.add(dog); const DOGC = '#c98a4b';
dog.add(at(rbox(2.4, 1.2, 1.1, { fab: 'fleece', c: DOGC }, 0.2), 0, 1.5, 0), at(rbox(1.1, 1.1, 1.1, { fab: 'fleece', c: DOGC }, 0.25), 1.5, 2.3, 0), at(rbox(0.7, 0.5, 0.7, '#f1dcc0', 0.15), 2.15, 2.1, 0), at(rbox(0.25, 0.25, 0.3, '#1b1b22', 0.08), 2.5, 2.25, 0),
  at(rbox(0.25, 0.7, 0.4, '#8a5a2b', 0.1), 1.3, 2.75, 0.5, 0, 0, 0.3), at(rbox(0.25, 0.7, 0.4, '#8a5a2b', 0.1), 1.3, 2.75, -0.5, 0, 0, 0.3), at(rbox(0.16, 0.16, 0.16, '#1b1b22', 0.05), 2.05, 2.45, 0.3), at(rbox(0.16, 0.16, 0.16, '#1b1b22', 0.05), 2.05, 2.45, -0.3));
const dogLegs = [[-0.8, 0.35], [0.8, 0.35], [-0.8, -0.35], [0.8, -0.35]].map(([x, z]) => { const g = grp(dog, x, 1.0, z); g.add(at(rbox(0.4, 1.0, 0.4, { fab: 'fleece', c: DOGC }, 0.1), 0, -0.5, 0)); return g; });
const dogTail = grp(dog, -1.2, 1.9, 0); dogTail.add(at(rbox(0.25, 0.9, 0.25, '#8a5a2b', 0.1), 0, 0.4, 0));
function setDog(x, y, z, ry, t, paddle = 1, rz = 0) { dog.visible = true; dog.position.set(x, y, z); dog.rotation.set(0, ry, rz); dogLegs.forEach((l, i) => l.rotation.z = sin(t * 9 + i * 1.6) * 0.7 * paddle); dogTail.rotation.x = sin(t * 14) * 0.6; }
const soup = new THREE.Group(); scene.add(soup);                // bowl at origin of group
{ const bowl = cyl(0.7, 0.8, M('#ffffff', { roughness: 0.25 }), 0, 0.4, 0, soup, 24, 1.3); cyl(1.2, 0.08, M('#ff7a2d', { roughness: 0.3 }), 0, 0.78, 0, soup, 24); }
const blobs = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2 + (i % 3) * 0.09, 14, 10), M('#ff7a2d', { roughness: 0.25 })); m.castShadow = true; soup.add(m); return m; });
function setSoup(x, y, z, lift, t) { soup.visible = true; soup.position.set(x, y, z); blobs.forEach((b, i) => { const a = i * 2.4; b.position.set(Math.sin(a) * 0.5 + sin(t * 1.3 + i) * 0.15 * lift, 0.8 + lift * (0.6 + i * 0.42) + sin(t * 2 + i * 1.7) * 0.1 * lift, cos(a) * 0.5); b.scale.setScalar(lift > 0.02 ? 1 : 0.01); }); }
const bfly = new THREE.Group(); scene.add(bfly); const wings = [-1, 1].map(s => { const g = grp(bfly, 0, 0, 0); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshStandardMaterial({ color: '#ffe14d', side: THREE.DoubleSide, emissive: '#b88a00', emissiveIntensity: 0.3 })); m.position.x = s * 0.38; g.add(m); return g; });
box(0.12, 0.7, 0.12, '#1b1b22', 0, 0, 0, bfly);
function setBfly(x, y, z, t) { bfly.visible = true; bfly.position.set(x + sin(t * 5) * 0.3, y + sin(t * 7) * 0.35, z); bfly.rotation.set(-0.6, sin(t * 2) * 0.5, 0); wings[0].rotation.y = 0.9 * sin(t * 30); wings[1].rotation.y = -0.9 * sin(t * 30); }

// ---------- interiors (far from town) ----------
const CLASS = { x: 300 }, HOME = { x: 400 };
{ box(34, 0.4, 20, TX.plankFloor, 300, -0.2, 0); box(34, 16, 0.6, '#f6efd9', 300, 8, -9); box(0.6, 16, 20, '#efe6cc', 283, 8, 0); box(0.6, 16, 20, '#efe6cc', 317, 8, 0);
  box(16, 6, 0.3, '#2f6b4f', 300, 8.5, -8.6); box(16.6, 0.5, 0.5, '#8a5a2b', 300, 5.3, -8.5); const s = label('12:00 = CLIP IN!', 12, 2.2, { bg: '#2f6b4f', fg: '#f4f4f4' }); s.position.set(300, 9, -8.4); scene.add(s);
  box(40, 0.4, 22, { fab: 'fleece', c: '#c96f6f' }, 400, -0.2, 0); box(40, 16, 0.6, { fab: 'stripes', c: '#f3e2c0', c2: '#e9d3a6', n: 1 }, 400, 8, -9); box(0.6, 16, 22, '#ecd9b0', 383, 8, 0); box(0.6, 16, 22, '#ecd9b0', 417, 8, 0);
  box(11, 2, 4, { fab: 'knit', c: '#4f8f6a' }, 396, 1, -6); box(11, 4.4, 1.2, { fab: 'knit', c: '#4f8f6a' }, 396, 2.6, -7.6); box(1.2, 3.2, 4, { fab: 'knit', c: '#3f7a58' }, 390.4, 1.6, -6); box(1.2, 3.2, 4, { fab: 'knit', c: '#3f7a58' }, 401.6, 1.6, -6);
  box(5, 0.3, 3.4, '#8a5a2b', 408, 3.2, -3); for (const [dx, dz] of [[-2.2, -1.4], [2.2, -1.4], [-2.2, 1.4], [2.2, 1.4]]) box(0.3, 3.1, 0.3, '#6b4423', 408 + dx, 1.55, -3 + dz);
  box(5, 4, 0.3, '#ffffff', 408, 9, -8.6); box(4.4, 3.4, 0.2, M('#8fd0ff', { emissive: '#8fd0ff', emissiveIntensity: 0.4 }), 408, 9, -8.5); }
const desks = [293, 300, 307].map(x => { const g = new THREE.Group(); g.position.set(x, 0, -1.5); scene.add(g); box(4.4, 0.3, 2.6, '#d9a441', 0, 3.0, 0, g); for (const [dx, dz] of [[-2, -1.1], [2, -1.1], [-2, 1.1], [2, 1.1]]) box(0.25, 2.9, 0.25, '#5b6478', dx, 1.45, dz, g); return g; });

// ---------- soft clouds ----------
{ const tex = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.5, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const rr = rng(5); for (let i = 0; i < 16; i++) { const cx = -260 + rr() * 640, cy = 70 + rr() * 80, cz = -260 - rr() * 120; for (let k = 0; k < 7; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); const s = 26 + rr() * 30; sp.scale.set(s * 1.5, s, 1); sp.position.set(cx + (rr() - 0.5) * 60, cy + (rr() - 0.5) * 12, cz); scene.add(sp); } } }

// ---------- extra actors ----------
const plainShirt = (c) => ({ fab: 'fleece', c });
function townie(name, o) { return makeChar({ name, faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat'], skin: SKIN[0], shoes: '#3a3d4d', sole: '#22242e', pants: F.darkJeans, ...o }); }
const gran = townie('gran', { skin: '#f4d3b5', faces: ['granny', 'grannyshock'], shirt: { fab: 'knit', c: '#b06ad9' }, cuff: { fab: 'rib', c: '#8a48b8' }, hem: { fab: 'rib', c: '#8a48b8' }, pants: { fab: 'stripes', c: '#5b6478', c2: '#6c7690', n: 4 }, shoes: '#8a5a2b',
  shirtArt: (g) => { for (const y of [50, 100, 150, 200]) button(g, 128, y, 8, '#fff6e6'); stitch(g, '#e3c4f5', (g) => { g.moveTo(110, 0); g.lineTo(110, 250); g.moveTo(146, 0); g.lineTo(146, 250); }); },
  dress: ({ neck }) => { hairBits(neck, '#d9dbe3', [[1.64, 0.5, 1.56, 0, 1.36, -0.02], [1.6, 0.9, 0.5, 0, 0.95, -0.58], [0.9, 0.9, 0.9, 0, 1.75, -0.35], [0.3, 0.7, 0.9, -0.8, 1.0, -0.1], [0.3, 0.7, 0.9, 0.8, 1.0, -0.1]]); } });
const mail = townie('mail', { skin: '#e8b98f', faces: ['stache', 'stachesad'], shirt: plainShirt('#3f6fd1'), cuff: { fab: 'rib', c: '#2a4f9e' }, pants: { fab: 'fleece', c: '#2b3f73' }, shoes: '#7a2f22', sole: '#3a1a12',
  shirtArt: (g) => { g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(112, 0, 32, 256); for (const y of [44, 96, 148, 200]) button(g, 128, y, 6, '#ffd43b'); g.fillStyle = '#ffd43b'; g.beginPath(); g.roundRect(160, 60, 54, 34, 6); g.fill(); g.fillStyle = '#2a4f9e'; g.font = '900 20px sans-serif'; g.fillText('MAIL', 163, 85);
    g.fillStyle = '#8a5a2b'; g.fillRect(40, 0, 26, 256); stitch(g, '#d9b98a', (g) => { g.moveTo(45, 0); g.lineTo(45, 256); g.moveTo(61, 0); g.lineTo(61, 256); }); },
  dress: ({ body, neck }) => { const cap = plainShirt('#2a4f9e'); neck.add(at(rbox(1.62, 0.55, 1.56, cap, 0.2), 0, 1.42, 0), at(rbox(1.5, 0.14, 0.8, cap, 0.06), 0, 1.22, 0.95), at(rbox(0.5, 0.3, 0.1, '#ffd43b', 0.04), 0, 1.45, 0.8));
    hairBits(neck, '#5b3a22', [[1.58, 0.45, 0.4, 0, 1.0, -0.56]]); body.add(at(rbox(1.5, 1.6, 0.7, { fab: 'knit', c: '#8a5a2b' }, 0.15), 0, 0.9, -0.88)); } });
for (const l of [mail.lR, mail.lL]) { l.ft.add(at(rbox(1.0, 0.92, 1.9, { fab: 'brick', c: '#a8432f', bump: 2.5 }, 0.08), 0, 0.17, 0.25)); for (const [dx, dz] of [[-0.2, 0.5], [0.22, 0.0], [-0.1, -0.35]]) l.ft.add(at(rbox(0.4, 0.16, 0.6, { fab: 'brick', c: '#c2553d' }, 0.04), dx, 0.6, 0.6 + dz, 0, dx * 3, 0)); }
registerColliders(mail);
const k1 = townie('k1', { skin: SKIN[2], shirt: { fab: 'stripes', c: '#2f9d55', c2: '#f4f4f4', n: 3 }, pants: F.jeans, legArt: jeansArt('#f2c36b'), shoes: '#f4f4f4', sole: '#e0e0e6', dress: ({ neck }) => hairBits(neck, '#241a14', [[1.64, 0.55, 1.58, 0, 1.36, -0.02], [1.6, 0.9, 0.5, 0, 0.92, -0.57], [0.5, 0.5, 0.5, -0.45, 1.7, 0.1], [0.5, 0.55, 0.5, 0.1, 1.76, -0.1], [0.5, 0.5, 0.5, 0.5, 1.68, 0.2]]) });
const k2 = townie('k2', { skin: SKIN[1], shirt: { fab: 'knit', c: '#ff6f91' }, cuff: { fab: 'rib', c: '#e04870' }, pants: { fab: 'fleece', c: '#5b6478' }, shoes: '#ffd43b', dress: ({ neck }) => hairBits(neck, '#c0392b', [[1.66, 0.6, 1.6, 0, 1.34, -0.02], [1.7, 1.6, 0.5, 0, 0.6, -0.62], [0.36, 1.2, 0.9, -0.84, 0.7, -0.1], [0.36, 1.2, 0.9, 0.84, 0.7, -0.1], [1.5, 0.4, 0.36, 0, 1.2, 0.64]]) });
const t1 = townie('t1', { skin: '#c68b5f', shirt: { fab: 'plaid', c: '#d9483b', d: '#6b1a12', l: '#ffe9a8', n: 2 }, cuff: { fab: 'rib', c: '#8a241a' }, pants: { fab: 'denim', c: '#4a5d8f' }, legArt: jeansArt('#e0b060'),
  shirtArt: (g) => { g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(112, 0, 32, 256); for (const y of [40, 92, 144, 196]) button(g, 128, y); }, dress: ({ neck }) => { hairBits(neck, '#3a2a1c', [[1.62, 0.5, 1.56, 0, 1.36, -0.02], [1.6, 0.8, 0.5, 0, 1.0, -0.56]]); neck.add(at(rbox(2.3, 0.14, 2.3, { fab: 'knit', c: '#e3c88a' }, 0.05), 0, 1.6, 0), at(rbox(1.5, 0.6, 1.5, { fab: 'knit', c: '#e3c88a' }, 0.2), 0, 1.9, 0)); } });
const t2 = townie('t2', { skin: '#f0c9a5', shirt: plainShirt('#f4f4f4'), pants: { fab: 'fleece', c: '#2b2d42' }, shoes: '#1b1b22', hem: { fab: 'rib', c: '#d7dbe6' },
  shirtArt: (g) => { g.fillStyle = '#d81b60'; g.beginPath(); g.moveTo(118, 0); g.lineTo(138, 0); g.lineTo(144, 150); g.lineTo(128, 172); g.lineTo(112, 150); g.closePath(); g.fill(); for (const y of [200, 232]) button(g, 128, y, 5, '#d7dbe6'); },
  dress: ({ neck }) => hairBits(neck, '#e8c36a', [[1.66, 0.6, 1.6, 0, 1.34, -0.02], [1.68, 1.3, 0.5, 0, 0.72, -0.6], [0.34, 1.0, 0.9, -0.84, 0.8, -0.1], [0.34, 1.0, 0.9, 0.84, 0.8, -0.1], [0.9, 0.4, 0.36, -0.3, 1.2, 0.64, 0, 0, 0.2], [0.7, 0.4, 0.36, 0.42, 1.2, 0.64, 0, 0, -0.2]]) });
const ALL = [milo, zara, dash, mochi, gran, mail, k1, k2, t1, t2];
ALL.forEach(c => { c.root.rotation.order = 'YXZ'; });
const FACEMAP = { dash: (k) => (k === 'shock' || k === 'sad') ? 'coolshock' : 'cool', mochi: (k) => ({ smile: 'cat', flat: 'cat', sad: 'shock' }[k] || k), mail: (k) => (k === 'shock' || k === 'sad') ? 'stachesad' : 'stache', gran: (k) => (k === 'shock' || k === 'sad') ? 'grannyshock' : 'granny' };
function face(c, k) { const f = FACEMAP[c.o.name]; k = f ? f(k) : k; setFace(c, c.faces[k] ? k : Object.keys(c.faces)[0]); }

// ---------- ropes ----------
const ropes = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 8), M('#e8d5a3', { roughness: 0.9 })); m.castShadow = true; scene.add(m); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 8, 16), M('#8d93a8', { metalness: 0.6, roughness: 0.3 })); ring.rotation.x = PI / 2; scene.add(ring); return { m, ring }; });
let ropeReq = [];
function rope(c, ax, az, ay = 0.3) { ropeReq.push({ c, a: new THREE.Vector3(ax, ay, az) }); }
function drawRopes() { ropes.forEach((r, i) => { const q = ropeReq[i]; r.m.visible = r.ring.visible = !!q; if (!q) return; q.c.root.updateMatrixWorld(true);
  const p = new THREE.Vector3(0, 0.25, -0.62).applyMatrix4(q.c.body.matrixWorld), d = new THREE.Vector3().subVectors(q.a, p), len = d.length();
  r.m.position.copy(p).addScaledVector(d, 0.5); r.m.scale.set(1, len, 1); r.m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); r.ring.position.copy(q.a); }); }

// ---------- actor placement and poses ----------
function A(c, x, z, ry = 0, y = 0.3) { c.root.visible = true; c.floating = false; c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.o.ry = ry; c.o.baseY = y; cast.push(c); idleP(c, _T); return c; }
function Fl(c, x, y, z, pitch = 0, yaw = 0, roll = 0) { // place floating, (x,y,z) = body centre
  c.root.visible = true; c.floating = true; c.root.rotation.set(pitch, yaw, roll); const off = new THREE.Vector3(0, 2.5, 0).applyEuler(c.root.rotation); c.root.position.set(x - off.x, y - off.y, z - off.z); cast.push(c); return c; }
let _T = 0;
function idleP(c, t) { const ph = (c.o.name.charCodeAt(0) + c.o.name.length * 3) % 7; const b = sin(t * 3.2 + ph); c.body.position.y = 2 + b * 0.035; c.neck.rotation.z = sin(t * 1.7 + ph) * 0.04; c.aR.sh.rotation.z = 0.1 + b * 0.03; c.aL.sh.rotation.z = -0.1 - b * 0.03; }
function walkP(c, t, f = 6, amp = 0.6) { const s = sin(t * f); c.lR.sh.rotation.x = s * amp; c.lL.sh.rotation.x = -s * amp; c.lR.el.rotation.x = Math.max(0, s) * amp * 1.3; c.lL.el.rotation.x = Math.max(0, -s) * amp * 1.3;
  c.aR.sh.rotation.x = -s * amp * 0.8; c.aL.sh.rotation.x = s * amp * 0.8; c.aR.el.rotation.x = c.aL.el.rotation.x = -0.35; c.air = Math.abs(cos(t * f)) * 0.07; }
function runP(c, t, f = 12) { walkP(c, t, f, 1.0); c.aR.el.rotation.x = c.aL.el.rotation.x = -1.3; c.body.rotation.x = 0.2; c.air = Math.abs(sin(t * f)) * 0.4; }
function hoverP(c, t, ph = 0) { c.lR.sh.rotation.x = sin(t * 2.2 + ph) * 0.2; c.lL.sh.rotation.x = -sin(t * 2.2 + ph) * 0.2; c.lR.el.rotation.x = 0.25; c.lL.el.rotation.x = 0.35;
  c.aR.sh.rotation.z = 0.95 + sin(t * 3 + ph) * 0.18; c.aL.sh.rotation.z = -0.95 + sin(t * 3 + ph + 1) * 0.18; c.aR.el.rotation.z = 0.25; c.aL.el.rotation.z = -0.25; }
function panicP(c, t, ph = 0) { c.lR.sh.rotation.x = sin(t * 11 + ph) * 0.55; c.lL.sh.rotation.x = -sin(t * 11 + ph) * 0.55; c.lR.el.rotation.x = 0.5; c.lL.el.rotation.x = 0.5;
  for (const l of [c.aR, c.aL]) { l.sh.rotation.x = -0.95 + sin(t * 20 + ph) * 0.05; l.el.rotation.x = -0.75; } c.neck.rotation.x = -0.35; c.body.rotation.z = sin(t * 13 + ph) * 0.04; }
function swimP(c, t, f = 1.5) { const p = (t * f) % 1, a = 0.5 - 0.5 * cos(p * TAU); for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.x = lerp(-2.85, -0.5, a); l.sh.rotation.z = s * (0.18 + sin(a * PI) * 0.9); l.el.rotation.x = -0.2; }
  for (const [l, s] of [[c.lR, 1], [c.lL, -1]]) { l.sh.rotation.z = s * sin(a * PI) * 0.45; l.sh.rotation.x = -sin(a * PI) * 0.3; l.el.rotation.x = sin(a * PI) * 0.9; } c.neck.rotation.x = -0.9; }
function backP(c, t) { c.aR.sh.rotation.x = -t * 5; c.aL.sh.rotation.x = -t * 5 + PI; c.aR.sh.rotation.z = 0.22; c.aL.sh.rotation.z = -0.22; c.lR.sh.rotation.x = sin(t * 12) * 0.35; c.lL.sh.rotation.x = -sin(t * 12) * 0.35; c.lR.el.rotation.x = 0.2; c.lL.el.rotation.x = 0.2; }
function hipsP(c) { c.aR.sh.rotation.z = 0.85; c.aR.el.rotation.z = -1.5; c.aL.sh.rotation.z = -0.85; c.aL.el.rotation.z = 1.5; }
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
