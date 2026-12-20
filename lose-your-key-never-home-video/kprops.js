// ====================== LOSE YOUR KEY: keys, the cat flap, upstairs windows, Grandma's shed, Mister Pell's car, the park, the key tree ======================
const KEYGOLD = M('#f2c14e', { metalness: 0.45, roughness: 0.32, emissive: '#6b4a10', emissiveIntensity: 0.35 });
const IRON = M('#5d6170', { metalness: 0.5, roughness: 0.5, emissive: '#15161c', emissiveIntensity: 0.3 });
const STRING = M('#ff8a1f', { roughness: 0.9 }), RIBBON = M('#b8323a', { roughness: 0.85 });
// a key whose origin is the top of its bow (it hangs from there); s = size
function mkKey(mat, s = 1, old = false) { const g = new THREE.Group();
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.3 * s, (old ? 0.1 : 0.085) * s, 10, 24), mat); bow.position.y = -0.36 * s; g.add(bow);
  if (old) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.12 * s, 0.05 * s, 8, 16), mat); c.position.y = -0.36 * s; g.add(c); }
  g.add(at(rbox(0.16 * s, (old ? 1.5 : 1.05) * s, 0.12 * s, mat, 0.04 * s), 0, -(old ? 1.38 : 1.17) * s, 0));
  const ty = old ? -1.95 : -1.5; g.add(at(rbox(0.3 * s, 0.14 * s, 0.1 * s, mat, 0.03 * s), 0.18 * s, ty * s, 0), at(rbox(0.22 * s, 0.12 * s, 0.1 * s, mat, 0.03 * s), 0.14 * s, (ty + 0.25) * s, 0));
  if (old) g.add(at(rbox(0.34 * s, 0.1 * s, 0.14 * s, mat, 0.03 * s), 0, -0.7 * s, 0));
  return g; }
// a thin string from a to b (world or local points); returns the mesh, re-aimed by aimStr
function mkStr(mat = STRING, r = 0.035) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6), mat); m.castShadow = false; return m; }
function aimStr(m, a, b) { const d = new THREE.Vector3().subVectors(b, a), l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, Math.max(0.001, l), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- the key on a string round a kid's neck (rides with the body) ----------
function necklace(c, withKey = true) { const g = new THREE.Group(); c.body.add(g); const a = V3(-0.5, 2.02, 0.5), b = V3(0.5, 2.02, 0.5), p = V3(0, 1.12, 0.6);
  const s1 = mkStr(), s2 = mkStr(); aimStr(s1, a, p); aimStr(s2, b, p); g.add(s1, s2); const k = mkKey(KEYGOLD, 0.62); k.position.copy(p).add(V3(0, 0.02, 0.04)); g.add(k); g.userData.key = k; g.visible = false; return g; }
const NECK = necklace(milo), NECKM = necklace(mochi);
// the key Milo holds up by its string (placed in the world under his fist each frame)
const HELD = new THREE.Group(); scene.add(HELD); const HELDK = mkKey(KEYGOLD, 0.9); HELD.add(HELDK); const HELDS = mkStr(); HELD.add(HELDS); HELD.visible = false;
const FIST = (c, l = c.aR) => { l.el.updateWorldMatrix(true, false); return V3(0, -0.85, 0).applyMatrix4(l.el.matrixWorld); };
function holdKey(c, l = c.aR, len = 0.9, sway = 0) { HELD.visible = true; const f = FIST(c, l); HELD.position.set(0, 0, 0); aimStr(HELDS, f, f.clone().add(V3(sin(sway) * 0.12, -len, 0))); HELDK.position.copy(f).add(V3(sin(sway) * 0.12, -len, 0)); HELDK.rotation.set(0, 0.2, sin(sway) * 0.15); }
// a key lying on the sidewalk, that just goes (line 15)
const LOSTK = mkKey(KEYGOLD, 0.9); LOSTK.rotation.set(-PI / 2, 0, 0.6); scene.add(LOSTK); LOSTK.visible = false;
const LOSTMATS = []; LOSTK.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; LOSTMATS.push(m.material); } });
const lostFade = (k) => LOSTMATS.forEach(m => { m.opacity = 1 - k; });

// ---------- the cat flap in the front door ----------
{ const rm = []; inDoor.children.forEach(m => { if (m.isMesh && m.geometry.type === 'BoxGeometry' && Math.abs(m.geometry.parameters.width - 4.8) < 0.01 && Math.abs(m.geometry.parameters.height - 9.4) < 0.01) rm.push(m); }); rm.forEach(m => inDoor.remove(m));
  const DM = { fab: 'planks', c: '#ff8a1f', bump: 1.2 }; box(1.75, 9.4, 0.36, DM, 0.875, 4.7, 0, inDoor); box(1.75, 9.4, 0.36, DM, 3.925, 4.7, 0, inDoor); box(1.3, 0.3, 0.36, DM, 2.4, 0.15, 0, inDoor); box(1.3, 7.9, 0.36, DM, 2.4, 5.45, 0, inDoor);
  inDoor.children.forEach(m => { if (m.isMesh && m.geometry.type === 'BoxGeometry' && Math.abs(m.geometry.parameters.height - 3.6) < 0.01) { m.scale.y = 2.0 / 3.6; m.position.y = 3.5; } });
  for (const s of [-1, 1]) box(0.12, 1.42, 0.46, '#c96a12', 2.4 + s * 0.71, 0.9, 0, inDoor); box(1.54, 0.12, 0.46, '#c96a12', 2.4, 1.56, 0, inDoor); }
const FLAP = new THREE.Group(); FLAP.position.set(2.4, 1.48, 0); inDoor.add(FLAP); FLAP.add(at(rbox(1.24, 1.14, 0.1, M('#e8e2d0', { roughness: 0.5 }), 0.04), 0, -0.58, 0));
// the inside behind the flap glows a little at night
const FLAPGLOW = new THREE.PointLight('#ffc98a', 0, 9, 1.4); FLAPGLOW.position.set(391.5, 1.0, -6.5); scene.add(FLAPGLOW);

// ---------- upstairs windows on the front of the house, and their latches ----------
const UPX = [391.5, 404, 426], UPY = 15.6, UPWIN = M('#ffcf70', { emissive: '#ffcf70', emissiveIntensity: 0.9, roughness: 0.3 });
const UPDARK = M('#20283f', { roughness: 0.2, emissive: '#101628', emissiveIntensity: 0.4 });
const UPPANE = UPX.map(x => { box(4.2, 5.0, 0.36, WHITE, x, UPY, -8.98); const p = box(3.4, 4.2, 0.2, UPWIN, x, UPY, -9.12); box(0.16, 4.2, 0.12, WHITE, x, UPY, -9.27); box(3.4, 0.16, 0.12, WHITE, x, UPY, -9.27);
  box(4.6, 0.3, 0.7, WHITE, x, UPY - 2.6, -9.2); for (const s of [-1, 1]) box(1.0, 5.0, 0.18, { fab: 'planks', c: '#3f66b8', bump: 1.5 }, x + s * 2.75, UPY, -9.0); return p; });
function upLights(on) { UPPANE.forEach((p, i) => p.material = (on === true || (Array.isArray(on) && on[i])) ? UPWIN : UPDARK); }
// a twinkle where each window locks itself
const SPARK = () => new THREE.Sprite(GLOW('rgba(255,255,255,1)', 'rgba(255,230,160,0.6)'));
const LATCHSP = [[391.5, UPY - 1.9, -9.6], [404, UPY - 1.9, -9.6], [426, UPY - 1.9, -9.6], [WXC, WY0 + 0.3, -8.9], [MWC, MWY0 + 0.3, -9.0]].map(p => { const s = SPARK(); s.position.set(...p); s.scale.setScalar(0.01); s.visible = false; scene.add(s); return s; });
// the brass latch on the inside of the living room window (it turns by itself)
const LATCH = new THREE.Group(); LATCH.position.set(WXC, WY0 + 0.55, -8.15); scene.add(LATCH); LATCH.add(at(rbox(0.7, 0.3, 0.24, BRASS, 0.06), 0, 0, 0)); const LEVER = new THREE.Group(); LEVER.position.set(0, 0, 0.16); LATCH.add(LEVER); LEVER.add(at(rbox(0.16, 0.9, 0.12, BRASS, 0.05), 0, 0.42, 0));

// ---------- Grandma's shed, beside the house (front at z -16.2, floor at GY) ----------
const SHX = 452, SHZ = -12.0;
{ const g = new THREE.Group(); g.position.set(SHX, GY, SHZ); scene.add(g); const W = { fab: 'planks', c: '#8fbf9f', bump: 1.5 };
  box(9.4, 0.6, 8.4, { fab: 'concrete', c: '#9a9da8' }, 0, 0.3, 0, g); box(9, 6.4, 8, W, 0, 3.8, 0, g);
  for (const s of [-1, 1]) { const r = box(5.6, 0.4, 9.4, { fab: 'roof', c: '#b5523b', bump: 2.2 }, s * 2.35, 8.25, 0, g); r.rotation.z = -s * 0.62; }
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-4.5, 0); sh.lineTo(4.5, 0); sh.lineTo(0, 3.0); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }), fabricMat(W, 4, 4)); m.position.set(0, 7.0, s > 0 ? 3.7 : -4.0); m.castShadow = true; g.add(m); }
  box(2.9, 5.0, 0.3, { fab: 'planks', c: '#c0392b', bump: 1.2 }, -2.0, 3.1, -4.05, g); rb(0.28, 0.28, 0.28, M('#ffd43b', { metalness: 0.7 }), -0.9, 3.0, -4.3, g, 0.12);
  for (const s of [-1, 1]) box(0.3, 5.3, 0.4, WHITE, -2.0 + s * 1.6, 3.25, -4.05, g); box(3.5, 0.3, 0.4, WHITE, -2.0, 5.75, -4.05, g);
  box(2.8, 2.4, 0.3, WHITE, 2.1, 4.0, -4.05, g); box(2.3, 1.9, 0.2, M('#ffcf70', { emissive: '#ffcf70', emissiveIntensity: 0.8 }), 2.1, 4.0, -4.15, g); box(0.12, 1.9, 0.12, WHITE, 2.1, 4.0, -4.3, g);
  box(3.0, 0.5, 0.6, DARKWOOD, 2.1, 2.55, -4.4, g); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), M(['#ff5d8f', '#ffffff', '#b39dff'][k % 3])); b.position.set(1.1 + k * 0.5, 2.95, -4.4); g.add(b); }
  const s = label('GRAN', 2.2, 0.8, { bg: '#fff6e6', fg: '#8a48b8' }); s.position.set(-2.0, 6.35, -4.27); g.add(s);
  cyl(0.3, 2.6, '#5b6478', 3.2, 9.4, 1.5, g, 10); for (let k = 0; k < 3; k++) rb(1.6, 0.14, 1.0, { fab: 'concrete', c: '#c9c2b2' }, -2.0 + (k % 2 ? 0.2 : -0.2), 0.08, -5.0 - k * 1.3, g, 0.05); }
const SHEDL = new THREE.PointLight('#ffc27a', 0, 22, 1.5); SHEDL.position.set(SHX + 2.1, GY + 4.0, SHZ - 6.0); scene.add(SHEDL);

// ---------- Mister Pell's car, parked outside his own house across the street ----------
const CARX = 370.5, CARZ = -31.0, CARY = GY;
const CAR = new THREE.Group(); CAR.position.set(CARX, CARY, CARZ); scene.add(CAR);
{ const P = { fab: 'fleece', c: '#7fbf9a', bump: 0.6 }, DK = '#2b2d42', CH = M('#b9bcc6', { metalness: 0.6, roughness: 0.3 });
  for (const x of [-3.4, 3.4]) for (const z of [-2.45, 2.45]) { const w = cyl(0.95, 0.6, M('#1b1b22', { roughness: 0.85 }), x, 0.95, z, CAR, 20); w.rotation.x = PI / 2; const h = cyl(0.45, 0.64, CH, x, 0.95, z, CAR, 14); h.rotation.x = PI / 2; }
  box(10.4, 0.5, 5.0, P, 0, 1.25, 0, CAR);                                                            // floor pan
  for (const s of [-1, 1]) box(10.4, 2.2, 0.26, P, 0, 2.55, s * 2.37, CAR);                            // the two doors / sides
  box(2.8, 1.3, 4.48, P, 3.8, 2.8, 0, CAR); box(2.2, 1.1, 4.48, P, -4.1, 2.7, 0, CAR);                  // hood, trunk (between the sides)
  box(0.5, 0.7, 4.48, DK, 2.15, 3.55, 0, CAR);                                                         // dashboard
  for (const s of [-1, 1]) { box(0.24, 3.5, 0.24, P, 2.1, 5.35, s * 2.37, CAR); box(0.24, 3.5, 0.24, P, -3.1, 5.35, s * 2.37, CAR); }
  box(5.6, 0.34, 5.0, P, -0.5, 7.25, 0, CAR);                                                          // roof
  for (const s of [-1, 1]) { rb(0.2, 0.7, 1.0, M('#fff3b0', { emissive: '#ffe08a', emissiveIntensity: 0.6 }), 5.25, 2.6, s * 1.6, CAR, 0.08); rb(0.2, 0.5, 0.8, M('#e03131', { emissive: '#801010', emissiveIntensity: 0.4 }), -5.25, 2.6, s * 1.6, CAR, 0.08); }
  rb(0.3, 0.6, 4.8, CH, 5.35, 1.7, 0, CAR, 0.1); rb(0.3, 0.6, 4.8, CH, -5.35, 1.7, 0, CAR, 0.1);
  // the seat he lives on, a pillow, a blanket, a mug and newspapers
  box(2.4, 0.6, 4.4, { fab: 'knit', c: '#8a5a34' }, -0.2, 1.8, 0, CAR); box(0.5, 2.4, 4.4, { fab: 'knit', c: '#8a5a34' }, -1.7, 3.1, 0, CAR);
  rb(1.5, 0.5, 1.0, { fab: 'fleece', c: '#ffffff' }, -3.6, 3.9, 1.4, CAR, 0.2);
  rb(2.2, 0.36, 4.0, { fab: 'plaid', c: '#d9483b', d: '#6b1a12', l: '#ffe9a8', n: 2 }, -3.5, 3.45, 0, CAR, 0.12);
  const mug = cyl(0.26, 0.5, M('#ffffff'), 1.6, 7.67, -1.2, CAR, 14); for (let k = 0; k < 3; k++) rb(1.4, 0.12, 1.0, '#e9e4d6', -3.6, 3.7 + k * 0.13, -1.2, CAR, 0.02); }
const WHEEL = new THREE.Group(); WHEEL.position.set(1.45, 4.35, 0.15); CAR.add(WHEEL); { const t = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 8, 24), M('#1b1b22')); t.rotation.y = PI / 2; WHEEL.add(t); box(0.4, 0.16, 0.16, '#1b1b22', 0.3, -0.25, 0, WHEEL).rotation.z = 0.6; } WHEEL.rotation.z = 0.5;
const SALE = new THREE.Group(); SALE.position.set(-2.4, 4.6, 2.2); CAR.add(SALE); { const l = fitLabel('FOR\nSALE', 1.9, 1.6, { bg: '#fffdf2', fg: '#d81b1b', border: '#d81b1b' }); l.position.z = 0.04; SALE.add(l); box(1.9, 1.6, 0.06, '#fffdf2', 0, 0, 0, SALE); } SALE.visible = false;
const PELLSEAT = { x: CARX - 0.2, y: CARY + 2.1, z: CARZ + 0.15 };
HOOKS.forEach(h => scene.remove(h)); COATS.forEach(c => scene.remove(c));   // no coats by the door in this story

// ---------- the park in town (z 10 .. 26): a gravel path, a bench, bushes ----------
const PARKZ = 13.2;
box(120, 0.1, 3.0, { fab: 'concrete', c: '#d9c7a6', bump: 1 }, -10, 0.05, PARKZ);
const PBENCH = { x: -18, z: 16.4 }; box(4.4, 0.25, 1.3, WOOD, PBENCH.x, 1.5, PBENCH.z); box(4.4, 1.3, 0.22, WOOD, PBENCH.x, 2.4, PBENCH.z + 0.6); for (const dx of [-1.8, 1.8]) box(0.25, 1.5, 1.3, '#2b2d42', PBENCH.x + dx, 0.75, PBENCH.z);
bush(-9, 17.5, 1.1); bush(-28, 18.6, 1.2, '#2a8a52'); bush(6, 17.8, 1.0);
{ const s = sign('PARK', 2.6, 1.2, { fg: '#2f6b4f' }); s.position.set(-32, 3.2, 9.4); scene.add(s); box(0.25, 2.6, 0.25, WOOD, -32, 1.3, 9.25); }

// ---------- the key tree, deep in the woods (x 1000) ----------
const KX = 1000, KZ = 0;
{ box(260, 0.3, 260, { fab: 'grass', c: '#2f6b3a', bump: 1 }, KX, -0.15, KZ); const r = rng(77);
  for (let i = 0; i < 120; i++) { const a = r() * TAU, d = 24 + r() * 80; const x = KX + cos(a) * d, z = KZ + sin(a) * d; if (Math.abs(x - KX + 2) < 7 && z < KZ - 6) continue; pine(x, z, 1.1 + r() * 1.0, r() > 0.5 ? '#174a33' : '#1c5a3c'); }
  for (let i = 0; i < 30; i++) { const z = -10 - i * 4.5, x = KX - 7 - 12 * Math.sin(i * 0.4) + (i % 2 ? 9 : -9); if (Math.abs(x - KX) > 6 && Math.abs(x + (i % 2 ? 6 : -6) - KX + 2) > 7) pine(x + (i % 2 ? 6 : -6), z - 20, 1.0 + (i % 3) * 0.25, '#174a33'); }
  box(3.2, 0.06, 80, { fab: 'concrete', c: '#6f5a3d', bump: 1.5 }, KX - 2, 0.03, KZ - 48); }
const TRUNKM = { fab: 'planks', c: '#5a4632', bump: 2.4 };
cyl(1.5, 12, TRUNKM, KX, 6, KZ, scene, 14, 2.3).castShadow = true;
for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3, m = box(1.0, 0.8, 3.6, TRUNKM, KX + cos(a) * 2.2, 0.35, KZ + sin(a) * 2.2); m.rotation.y = -a + PI / 2; }
// branches: [angle round the trunk, height on the trunk, length, rise]; the low one (Milo's) is its own group
const BR = [[0.4, 9.5, 11, 0.38], [1.3, 10.5, 10, 0.5], [2.2, 9.0, 12, 0.32], [3.0, 11.0, 9, 0.55], [3.9, 9.8, 11, 0.4], [4.8, 10.8, 10, 0.46], [5.6, 9.2, 11.5, 0.34], [0.9, 12.0, 8, 0.7], [2.6, 12.4, 8, 0.72], [4.3, 12.2, 8.5, 0.66], [5.2, 12.0, 8, 0.7], [1.8, 8.2, 9, 0.24], [3.5, 8.0, 9.5, 0.22], [6.1, 8.6, 9.5, 0.28]];
const HANGS = [];   // [x, y, z, string length]
function branch(parent, x0, y0, z0, a, len, rise, r0, hang) { const p0 = V3(x0, y0, z0), p1 = p0.clone().add(V3(cos(a) * len * 0.55, len * 0.55 * rise, sin(a) * len * 0.55)), p2 = p1.clone().add(V3(cos(a + 0.25) * len * 0.45, len * 0.45 * rise * 0.5, sin(a + 0.25) * len * 0.45));
  for (const [a0, b0, rr] of [[p0, p1, r0], [p1, p2, r0 * 0.62]]) { const d = new THREE.Vector3().subVectors(b0, a0), l = d.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(rr * 0.75, rr, l + rr, 10), fabricMat(TRUNKM, 1, 4)); m.position.copy(a0).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); m.castShadow = true; parent.add(m); }
  if (hang) { const rr = rng(Math.floor(a * 100 + y0 * 7)); for (const [a0, b0] of [[p0, p1], [p1, p2]]) { const d = new THREE.Vector3().subVectors(b0, a0), n = Math.floor(d.length() / 0.5); for (let k = 1; k < n; k++) { const p = a0.clone().addScaledVector(d, k / n); if (p.distanceTo(p0) < 2.2) continue; HANGS.push([p.x + (rr() - 0.5) * 0.2, p.y - 0.25, p.z + (rr() - 0.5) * 0.2, 0.4 + rr() * 2.2]); } } }
  return p2; }
for (const [a, h, len, rise] of BR) branch(scene, KX + cos(a) * 1.2, h, KZ + sin(a) * 1.2, a, len, rise, 0.75, true);
// a few twigs off the big branches, also hung with keys
for (const [a, h, len, rise] of BR.slice(0, 7)) { const x = KX + cos(a) * (1.2 + len * 0.4), z = KZ + sin(a) * (1.2 + len * 0.4); branch(scene, x, h + len * 0.4 * rise, z, a + 0.9, 5, 0.3, 0.32, true); branch(scene, x, h + len * 0.4 * rise, z, a - 0.8, 5, 0.25, 0.3, true); }
// sparse dark leaves so it reads as a tree, not a coat rack
{ const r = rng(12); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 5 + r() * 8, m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + r() * 1.4, 1), M(r() > 0.5 ? '#2c5a38' : '#24502f', { flatShading: true })); m.position.set(KX + cos(a) * d, 14 + r() * 5, KZ + sin(a) * d); m.castShadow = true; scene.add(m); } }
// every lost key in town: strings and keys as instanced meshes, swaying
const NK = HANGS.length, KCOL = ['#f2c14e', '#d9dde6', '#c98a4b', '#e8b04a', '#b9bcc6', '#a8742f', '#f4d27a'];
const KBOW = new THREE.InstancedMesh(new THREE.TorusGeometry(0.22, 0.065, 8, 16).translate(0, -0.26, 0), M('#ffffff', { metalness: 0.45, roughness: 0.3, emissive: '#3a3020', emissiveIntensity: 0.5 }), NK);
const KSHAFT = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.72, 0.09).translate(0, -0.84, 0), KBOW.material, NK);
const KTEETH = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.1, 0.08).translate(0.13, -1.08, 0), KBOW.material, NK);
const KSTR = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 4).translate(0, -0.5, 0), M('#d8c7a0', { roughness: 0.9 }), NK);
[KBOW, KSHAFT, KTEETH, KSTR].forEach(m => { m.castShadow = false; m.frustumCulled = false; scene.add(m); });
{ const c = new THREE.Color(), r = rng(5); for (let i = 0; i < NK; i++) { c.set(KCOL[Math.floor(r() * KCOL.length)]); KBOW.setColorAt(i, c); KSHAFT.setColorAt(i, c); KTEETH.setColorAt(i, c); } }
function swayKeys(t, wind = 1) { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s1 = V3(1, 1, 1), sS = new THREE.Vector3();
  for (let i = 0; i < NK; i++) { const [x, y, z, L] = HANGS[i], ph = i * 1.37; e.set(sin(t * 1.3 + ph) * 0.09 * wind, ph, sin(t * 1.1 + ph * 0.7) * 0.11 * wind); q.setFromEuler(e); p.set(x, y, z);
    sS.set(1, L, 1); m.compose(p, q, sS); KSTR.setMatrixAt(i, m); const tip = V3(0, -L, 0).applyQuaternion(q).add(p); e.set(e.x, ph + sin(t * 0.9 + ph) * 0.5 * wind, e.z); q.setFromEuler(e); m.compose(tip, q, s1); KBOW.setMatrixAt(i, m); KSHAFT.setMatrixAt(i, m); KTEETH.setMatrixAt(i, m); }
  [KBOW, KSHAFT, KTEETH, KSTR].forEach(k => k.instanceMatrix.needsUpdate = true); }
swayKeys(0);
// glints among the keys
const GLINTS = Array.from({ length: 26 }, (_, i) => { const s = SPARK(); const h = HANGS[(i * 97) % NK]; s.position.set(h[0], h[1] - h[3] - 0.4, h[2]); s.userData.ph = i * 2.1; s.scale.setScalar(0.01); scene.add(s); return s; });
function glints(t, on = true) { GLINTS.forEach(s => { const k = Math.max(0, sin(t * 2.3 + s.userData.ph)); s.visible = on && k > 0.05; s.scale.setScalar(0.2 + 1.1 * k * k); }); }
// the low branch with Milo's key and Grandma's old key (pivot at the trunk; it lifts)
const LOWA = -2.05, LOWH = 7.6;                                                                          // pointing toward -z, a little -x
const LOW = new THREE.Group(); LOW.position.set(KX + cos(LOWA) * 1.6, LOWH, KZ + sin(LOWA) * 1.6); LOW.rotation.y = -LOWA; scene.add(LOW);   // local +x runs along the branch
{ const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, 6.4, 10), fabricMat(TRUNKM, 1, 4)); m.rotation.z = -PI / 2 + 0.05; m.position.set(3.1, 0.1, 0); m.castShadow = true; LOW.add(m); }
const LOWHANG = (d, L) => { const g = new THREE.Group(); g.position.set(d, -0.3, 0); LOW.add(g); const s = mkStr(M('#d8c7a0', { roughness: 0.9 }), 0.025); g.add(s); g.userData.s = s; g.userData.L = L; return g; };
const MYH = LOWHANG(5.8, 0.75), OLDH = LOWHANG(4.9, 1.15); MYH.userData.s.material = STRING;
const MYKEY = mkKey(KEYGOLD, 0.62), OLDKEY = mkKey(IRON, 0.75, true); scene.add(MYKEY, OLDKEY);
{ const b = new THREE.Group(); OLDKEY.add(b); for (const s of [-1, 1]) b.add(at(rbox(0.42, 0.26, 0.06, RIBBON, 0.05), s * 0.24, 0.02, 0.07, 0, 0, s * 0.4)); b.add(at(rbox(0.14, 0.16, 0.08, RIBBON, 0.04), 0, 0.02, 0.08)); for (const s of [-1, 1]) b.add(at(rbox(0.1, 0.5, 0.05, RIBBON, 0.03), s * 0.12, -0.24, 0.08, 0, 0, s * 0.25)); }
// the key's world place under its hang point (a = sway), or `free` = held elsewhere
function hangKey(k, h, t, ph, free = null) { h.updateWorldMatrix(true, false); const top = V3(0, 0, 0).applyMatrix4(h.matrixWorld), L = h.userData.L, sw = sin(t * 1.4 + ph) * 0.08;
  if (free) { k.position.copy(free); h.userData.s.visible = false; return; }
  const tip = top.clone().add(V3(sin(sw) * L, -cos(sw) * L, 0)); k.position.copy(tip); k.rotation.set(0, 2.05, sw); h.userData.s.visible = true;
  const inv = new THREE.Matrix4().copy(h.matrixWorld).invert(); aimStr(h.userData.s, V3(0, 0, 0), tip.clone().applyMatrix4(inv)); }
const KEYTREEL = new THREE.PointLight('#a9c4ff', 0, 70, 1.2); KEYTREEL.position.set(KX - 6, 22, KZ - 14); scene.add(KEYTREEL);
const TREEFILL = new THREE.PointLight('#c9d6ff', 0, 40, 1.3); TREEFILL.position.set(KX + 8, 10, KZ - 12); scene.add(TREEFILL);   // fill from the far side of the path

// ---------- the lantern Grandma carries, the flashlight Milo carries, the sandwich, Mochi's arm through the flap ----------
const LANT = new THREE.Group(); { const F = M('#2b2d42', { metalness: 0.5, roughness: 0.4 }); LANT.add(at(rbox(0.7, 0.14, 0.7, F, 0.04), 0, -0.55, 0), at(rbox(0.8, 0.16, 0.8, F, 0.04), 0, 0.5, 0), at(rbox(0.3, 0.2, 0.3, F, 0.04), 0, 0.68, 0));
  for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) LANT.add(at(rbox(0.08, 1.0, 0.08, F, 0.02), x, 0, z)); LANT.add(at(rbox(0.46, 0.8, 0.46, M('#fff1c2', { emissive: '#ffc35a', emissiveIntensity: 2.6 }), 0.1), 0, -0.02, 0));
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 6, 16, PI), F); hd.position.y = 0.72; LANT.add(hd); }
const LANTL = new THREE.PointLight('#ffb85a', 0, 34, 1.3); LANT.add(LANTL); const LANTG = new THREE.Sprite(GLOW('rgba(255,240,200,0.9)', 'rgba(255,180,90,0.35)')); LANTG.scale.setScalar(3.2); LANT.add(LANTG);
LANT.position.set(0, -1.45, 0.1); gran.aL.el.add(LANT); LANT.visible = false;
// the outside knob and keyhole of the front door, and the key that turns in it
rb(0.32, 0.32, 0.32, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 4.2, 4.6, -0.32, inDoor, 0.14); box(0.4, 0.7, 0.06, BRASS, 4.2, 3.85, -0.21, inDoor);
const LOCKKEY = new THREE.Group(); LOCKKEY.position.set(389.3 + 4.2 * 4.4 / 4.8, 3.75, -8.3); scene.add(LOCKKEY); { const k = mkKey(KEYGOLD, 0.62); k.rotation.x = -PI / 2; k.position.z = -1.05; LOCKKEY.add(k); } LOCKKEY.visible = false;
const TORCH = new THREE.Group(); { TORCH.add(at(rbox(0.36, 0.36, 1.3, M('#e03131', { roughness: 0.4 }), 0.12), 0, 0, 0.2), at(rbox(0.56, 0.56, 0.4, M('#2b2d42'), 0.1), 0, 0, 0.95), at(rbox(0.44, 0.44, 0.06, M('#fffbe6', { emissive: '#fff2c0', emissiveIntensity: 3 }), 0.05), 0, 0, 1.16));
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 20, 1, true).translate(0, -4.5, 0).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.position.z = 1.2; beam.rotation.y = PI; TORCH.add(beam); TORCH.userData.beam = beam;
  const sl = new THREE.SpotLight('#fff1c8', 0, 30, 0.42, 0.5, 1.2); sl.position.set(0, 0, 1.1); const tg = new THREE.Object3D(); tg.position.set(0, 0, 8); TORCH.add(sl, tg); sl.target = tg; TORCH.userData.light = sl; }
TORCH.position.set(0, -0.85, 0.35); TORCH.rotation.x = -PI / 2; milo.aR.el.add(TORCH); TORCH.visible = false;
function mkSandwich() { const g = new THREE.Group(); const B = { fab: 'fleece', c: '#f3dca2', bump: 0.8 }; g.add(at(rbox(0.95, 0.16, 0.95, B, 0.06), 0, 0.12, 0), at(rbox(0.95, 0.16, 0.95, B, 0.06), 0, -0.12, 0), at(rbox(0.9, 0.06, 0.9, M('#ffc93c'), 0.02), 0.05, 0, 0.05, 0, 0.25, 0)); return g; }
const SANDM = mkSandwich(); SANDM.position.set(0, -1.2, 0.1); mochi.aR.el.add(SANDM); SANDM.visible = false;   // in Mochi's hand
const SANDO = mkSandwich(); scene.add(SANDO); SANDO.visible = false;                                                // coming out of the flap / in Milo's lap
const SANDO2 = mkSandwich(); scene.add(SANDO2); SANDO2.visible = false;
const MARM = new THREE.Group(); scene.add(MARM); MARM.add(at(rbox(0.9, 0.9, 1.6, { fab: 'fleece', c: '#22c7b8', bump: 1.8 }, 0.12), 0, 0, 0.3), at(rbox(0.96, 0.26, 0.96, { fab: 'rib', c: '#eafffb' }, 0.07), 0, 0, -0.45), at(rbox(0.94, 0.8, 0.94, SKIN[3], 0.14), 0, 0, -0.95)); MARM.visible = false;
const BLANKET = new THREE.Group(); scene.add(BLANKET); BLANKET.add(at(rbox(3.0, 0.3, 2.6, { fab: 'plaid', c: '#3f66b8', d: '#1d3366', l: '#ffd43b', n: 2 }, 0.12), 0, 0, 0)); BLANKET.visible = false;
// the very long list (line 37): a paper strip from Milo's hands down to the ground and along it
const LISTTEX = canvasTex(256, 2048, (g) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 256, 2048); g.fillStyle = '#2a2f4a'; g.font = '900 30px Cap, sans-serif'; const n = ['MR PELL', 'MRS ODDS', 'THE BAKER', 'LITTLE TIM', 'DASH (2X)', 'THE MAYOR', 'ROSA', 'MR FINCH', 'AUNT JUNE', 'THE TWINS', 'MISS KAY', 'OLD BEN', 'JOJO', 'MR HALE', 'NAN LU', 'THE VET'];
  for (let i = 0; i < 40; i++) g.fillText((i + 1) + '. ' + n[i % n.length], 18, 60 + i * 50); });
const LIST = new THREE.Group(); scene.add(LIST); { const a = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 3.0), new THREE.MeshStandardMaterial({ map: LISTTEX, side: THREE.DoubleSide, roughness: 0.8 })); a.position.set(0, -1.5, 0); LIST.add(a);
  const t2x = LISTTEX.clone(); t2x.needsUpdate = true; t2x.repeat.set(1, 0.5); t2x.offset.set(0, 0); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 5.5), new THREE.MeshStandardMaterial({ map: t2x, side: THREE.DoubleSide, roughness: 0.8 })); b.rotation.x = -PI / 2; b.position.set(0, -3.05, 2.7); LIST.add(b); LIST.userData.b = b; } LIST.visible = false;

// ---------- Christmas: a tree in the living room, lights, and snow outside ----------
const XMAS = new THREE.Group(); XMAS.position.set(413.4, 0, 0.6); scene.add(XMAS);
{ cyl(0.35, 1.2, '#5a3a22', 0, 0.6, 0, XMAS, 8); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(2.6 - i * 0.55, 2.6, 9), M('#1f7a4a', { flatShading: true })); m.position.y = 2.2 + i * 1.6; m.castShadow = true; XMAS.add(m); }
  const r = rng(9); for (let i = 0; i < 26; i++) { const h = 1.4 + r() * 6.0, rad = (2.6 - (h - 1.2) * 0.33) * 0.85, a = r() * TAU, b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), M(['#e03131', '#ffd43b', '#2a74f0', '#ffffff'][i % 4], { emissive: ['#e03131', '#ffd43b', '#2a74f0', '#ffffff'][i % 4], emissiveIntensity: 0.9 })); b.position.set(cos(a) * rad, h, sin(a) * rad); XMAS.add(b); }
  const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), M('#ffd43b', { emissive: '#ffcc33', emissiveIntensity: 1.6 })); st.position.y = 8.3; XMAS.add(st); }
XMAS.visible = false;
const SNOW = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), 360); SNOW.frustumCulled = false; scene.add(SNOW); SNOW.visible = false;
const snowSeed = Array.from({ length: 360 }, (_, i) => { const r = rng(i * 13 + 3); return [r(), r(), r()]; });
function snow(t, cx, cz, w = 30, h = 18) { SNOW.visible = true; const m = new THREE.Matrix4(); snowSeed.forEach(([a, b, d], i) => { const y = h - ((b * h + t * 1.8) % h); m.makeTranslation(cx + (a - 0.5) * w + sin(t + i) * 0.3, GY + y, cz + (d - 0.5) * 14); SNOW.setMatrixAt(i, m); }); SNOW.instanceMatrix.needsUpdate = true; }
// the old photo inside: a little girl in front of this same house
const OLDPHOTO = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.0), new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvasTex(416, 320, (g) => { g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, 416, 320); g.fillStyle = '#cdbb94'; g.fillRect(12, 12, 392, 296);
  g.fillStyle = '#a89470'; g.fillRect(12, 230, 392, 78); g.fillStyle = '#efe2c4'; g.fillRect(60, 90, 300, 150); g.fillStyle = '#6e6250'; g.beginPath(); g.moveTo(40, 92); g.lineTo(210, 30); g.lineTo(380, 92); g.closePath(); g.fill();
  g.fillStyle = '#8a7a5e'; g.fillRect(185, 160, 46, 80); g.fillStyle = '#b9ad90'; g.fillRect(90, 120, 60, 50); g.fillRect(270, 120, 60, 50); g.fillRect(180, 100, 56, 40);
  g.fillStyle = '#7a6a8a'; g.fillRect(120, 214, 44, 56); g.fillStyle = '#f0d9b5'; g.fillRect(124, 180, 36, 34); g.fillStyle = '#5a4a3a'; g.fillRect(122, 176, 40, 10); g.fillRect(116, 184, 8, 30); g.fillRect(160, 184, 8, 30);
  g.fillStyle = '#3a3028'; g.fillRect(132, 192, 5, 6); g.fillRect(147, 192, 5, 6); g.fillStyle = '#4a4a52'; g.fillRect(124, 270, 14, 26); g.fillRect(146, 270, 14, 26);
  const vg = g.createRadialGradient(208, 160, 80, 208, 160, 260); vg.addColorStop(0, 'rgba(90,60,30,0)'); vg.addColorStop(1, 'rgba(90,60,30,0.45)'); g.fillStyle = vg; g.fillRect(0, 0, 416, 320); }) }));
OLDPHOTO.position.set(412.6, 8.4, -7.69); scene.add(OLDPHOTO);

// ---------- the town's signs, rewritten for this story ----------
const DYNK = [LOCKKEY, FLAP, LATCH, CAR, SALE, LOW, XMAS, BLANKET, SANDO, SANDO2, MARM, LIST, HELD, LOSTK, MYKEY, OLDKEY];
DYNP.push(...DYNK);
function kreset() { MYKEY.userData.held = OLDKEY.userData.held = LOCKKEY.userData.held = HELD.userData.held = MARM.userData.held = false; NECK.visible = NECKM.visible = false; NECK.userData.key.visible = true; NECKM.userData.key.visible = true; HELD.visible = false; LOSTK.visible = false; lostFade(0); FLAP.rotation.x = 0; FLAPGLOW.intensity = 0; upLights(false); LATCHSP.forEach(s => s.visible = false); LEVER.rotation.z = 0;
  SHEDL.intensity = 0; SALE.visible = false; LANT.visible = false; LANTL.intensity = 0; TORCH.visible = false; TORCH.userData.light.intensity = 0; SANDM.visible = SANDO.visible = SANDO2.visible = MARM.visible = BLANKET.visible = LIST.visible = false;
  XMAS.visible = false; SNOW.visible = false; LOW.rotation.set(0, -LOWA, 0); KEYTREEL.intensity = 0; TREEFILL.intensity = 0; GLINTS.forEach(s => s.visible = false); MYKEY.visible = OLDKEY.visible = false; MYH.visible = OLDH.visible = true; WHEEL.visible = true; LOCKKEY.visible = false; hooks('three'); }
