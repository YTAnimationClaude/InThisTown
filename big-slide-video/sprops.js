// ====================== THE BIG SLIDE: the park, the slide into the clouds, flashlights and story props ======================
const SDYN = [], NOCOLL = [];                                      // SDYN: props that move or hide (re-read by the collision check); NOCOLL: shapes whose bounding box is not their shape (proxies stand in)
// ---------- the park, south of the street ----------
const TWX = 0, TWZ = 64, TWH = 112;                                // the tower's centre and height (its top is lost in the clouds)
const HR = 7.2, TR = 2.2, PITCH = 18, HY0 = 4.5;                   // the tube: helix radius, tube radius, rise per turn, height where the helix begins
const SMOUTH = new THREE.Vector3(TWX + HR, 2.6, 54);                // the end of the slide (it faces north, toward the street)
const SBX = 7.2, SBZ = 47.5;                                       // the sandbox in front of the mouth (x 1.2..13.2, z 43..52)
box(4, 0.1, 32, TX.walk, SBX, 0.05, 27);                           // path from the street to the sandbox
box(26, 0.1, 3.6, TX.walk, -6, 0.05, 41.2);                        // cross path past the swings
// a lawn of mown grass under the tower (slightly lighter)
{ const m = cyl(30, 0.04, M('#5cbf5a', { roughness: 0.95 }), TWX, 0.02, TWZ - 4, scene, 48); m.castShadow = false; NOCOLL.push(m); }
// ---------- the tower: four posts, braces, the ladder on the north face ----------
const TOWER = new THREE.Group(); scene.add(TOWER);
const STEEL = M('#e03131', { roughness: 0.45 }), STEEL2 = M('#c92a2a', { roughness: 0.5 }), RUNG = M('#d7dbe6', { roughness: 0.4, metalness: 0.3 });
for (const [dx, dz] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) box(0.7, TWH, 0.7, STEEL, TWX + dx, TWH / 2, TWZ + dz, TOWER);
for (let y = 7; y < TWH; y += 7) { box(4.3, 0.36, 0.36, STEEL2, TWX, y, TWZ + 1.8, TOWER); box(0.36, 0.36, 4.3, STEEL2, TWX - 1.8, y, TWZ, TOWER); box(0.36, 0.36, 4.3, STEEL2, TWX + 1.8, y, TWZ, TOWER); }
const LADZ = TWZ - 2.45;                                           // the ladder's plane, just outside the north posts
for (const s of [-1, 1]) box(0.28, TWH, 0.28, RUNG, TWX + s * 1.05, TWH / 2, LADZ, TOWER);
for (let y = 1.1; y < TWH; y += 1.1) box(2.1, 0.18, 0.18, RUNG, TWX, y, LADZ, TOWER);
for (let y = 3.5; y < TWH; y += 7) for (const s of [-1, 1]) box(0.24, 0.24, 0.62, RUNG, TWX + s * 1.05, y, LADZ + 0.44, TOWER);   // ladder brackets to the posts
// ---------- the tube: a helix around the tower, then a short run north to the mouth ----------
const SPTS = [SMOUTH.clone(), new THREE.Vector3(TWX + HR, 3.0, 57.5), new THREE.Vector3(TWX + HR, 3.6, 60.8)];
for (let a = 0; HY0 + PITCH * a / TAU < TWH + 4; a += 0.2) SPTS.push(new THREE.Vector3(TWX + HR * Math.cos(a), HY0 + PITCH * a / TAU, TWZ + HR * Math.sin(a)));
const SCURVE = new THREE.CatmullRomCurve3(SPTS);
const TUBEM = M('#ffc61a', { roughness: 0.35, side: THREE.DoubleSide, emissive: '#8a6000', emissiveIntensity: 0.35 });
const TUBE = new THREE.Group(); scene.add(TUBE); SDYN.push(TUBE);
{ const m = new THREE.Mesh(new THREE.TubeGeometry(SCURVE, 1400, TR, 20, false), TUBEM); m.castShadow = m.receiveShadow = true; TUBE.add(m); NOCOLL.push(m);
  // bright rings every few units, so the curve reads
  const L = SCURVE.getLength(); for (let s = 3; s < L; s += 5.5) { const u = s / L, p = SCURVE.getPointAt(u), tg = SCURVE.getTangentAt(u); const r = new THREE.Mesh(new THREE.TorusGeometry(TR + 0.04, 0.16, 6, 28), M('#ff6b1a', { roughness: 0.4 })); r.position.copy(p); r.lookAt(p.clone().add(tg)); r.castShadow = true; TUBE.add(r); NOCOLL.push(r); }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(TR, 0.3, 10, 36), M('#ff6b1a', { roughness: 0.4 })); rim.position.copy(SMOUTH); TUBE.add(rim); NOCOLL.push(rim);
  // invisible boxes inside the lowest turn and a half, so the collision check knows where the tube is
  for (let s = 2.4; s < 130; s += 1.6) { const u = s / L, p = SCURVE.getPointAt(u), tg = SCURVE.getTangentAt(u); const b = new THREE.Mesh(new THREE.BoxGeometry(TR * 1.35, TR * 1.35, 1.7), M('#000000')); b.position.copy(p); b.lookAt(p.clone().add(tg)); b.visible = false; TUBE.add(b); } }
// the lip the slide ends on, and its legs
{ const lip = box(4.2, 0.22, 2.6, TUBEM, SBX, 0.74, 52.9, TUBE); lip.rotation.x = -0.12; }
// struts from the tower to the tube, on the diagonals
for (let a = PI / 4; HY0 + PITCH * a / TAU < TWH; a += PI / 2) { const y = HY0 + PITCH * a / TAU - 1.6, r0 = 2.3, r1 = 5.75, rc = (r0 + r1) / 2; const b = box(r1 - r0, 0.36, 0.36, STEEL2, TWX + rc * Math.cos(a), y, TWZ + rc * Math.sin(a), TOWER); b.rotation.y = -a; }
// legs under the lowest part of the tube
for (const z of [57.5, 61]) { const y = z < 59 ? 3.0 : 3.6; box(0.5, y - TR + 0.2, 0.5, STEEL2, SBX + 1.3, (y - TR + 0.2) / 2, z); box(0.5, y - TR + 0.2, 0.5, STEEL2, SBX - 1.3, (y - TR + 0.2) / 2, z); }
// ---------- the rope across the bottom of the ladder, and the sign ----------
const ROPEZ = TWZ - 4.6, ROPEY = 1.55;
for (const s of [-1, 1]) { cyl(0.26, 2.4, M('#f4f1e8'), TWX + s * 2.6, 1.2, ROPEZ, scene, 12); const k = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8), M('#e03131')); k.position.set(TWX + s * 2.6, 2.5, ROPEZ); k.castShadow = true; scene.add(k); }
const ROPE = new THREE.Group(); scene.add(ROPE); SDYN.push(ROPE);
{ const pts = [-2.6, -1.3, 0, 1.3, 2.6].map(x => new THREE.Vector3(TWX + x, 2.2 - (1 - (x / 2.6) ** 2) * (2.2 - ROPEY), ROPEZ)); for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[i + 1], d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, d.length(), 8), M(i % 2 ? '#f4f1e8' : '#e03131')); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; ROPE.add(m); } }
const SLIDESIGN = new THREE.Group(); SLIDESIGN.position.set(TWX - 5.2, 0, ROPEZ - 0.2); SLIDESIGN.rotation.y = PI; scene.add(SLIDESIGN);
cyl(0.16, 4.6, '#5b6478', 0, 2.3, -0.12, SLIDESIGN, 8);
{ const s = sign('NO SLIDING.\nWE MEAN IT.', 3.6, 2.3, { fg: '#c81e1e', border: '#c81e1e' }); s.position.set(0, 4.9, 0.05); SLIDESIGN.add(s); }
// ---------- swings, benches, lamps, trees ----------
const SWX = -17, SWZ = 50;
for (const s of [-1, 1]) for (const dz of [-1, 1]) { const b = box(0.36, 9.2, 0.36, M('#2a74f0', { roughness: 0.4 }), SWX + s * 5.4, 4.4, SWZ + dz * 1.3); b.rotation.x = -dz * 0.15; }
box(11.4, 0.4, 0.4, M('#2a74f0', { roughness: 0.4 }), SWX, 8.9, SWZ);
const SWINGS = [-2.4, 2.4].map((dx, i) => { const g = new THREE.Group(); g.position.set(SWX + dx, 8.7, SWZ); scene.add(g); SDYN.push(g); for (const s of [-1, 1]) box(0.08, 6.4, 0.08, '#8d93a8', s * 0.9, -3.2, 0, g); box(2.2, 0.22, 1.0, M(i ? '#ffd43b' : '#2f9d55', { roughness: 0.5 }), 0, -6.5, 0, g); return g; });
function swing(t) { SWINGS.forEach((g, i) => { g.rotation.x = sin(t * 1.6 + i * 2) * 0.12; }); }
bench(22, 46); bench(-8, 38);
for (const [x, z] of [[-10.5, 58], [19, 52]]) lamp(x, z);
tree(-10, 49.5, 1.2);
for (const [x, z, s] of [[-31, 42, 1.5], [-36, 64, 1.6], [-30, 86, 1.5], [-10, 96, 1.7], [16, 97, 1.5], [36, 84, 1.6], [40, 62, 1.5], [33, 40, 1.4], [-24, 30, 1.2], [24, 30, 1.3], [-46, 52, 1.6], [50, 50, 1.5], [-48, 78, 1.7], [52, 76, 1.6], [0, 112, 1.8], [-22, 110, 1.6], [26, 112, 1.7]]) tree(x, z, s);
for (const [x, z] of [[-26, 46], [28, 44], [-30, 74], [32, 72]]) bush(x, z, 1.2);
// ---------- the clouds the ladder disappears into ----------
{ const rr = rng(77); for (let i = 0; i < 110; i++) { const r = 44 * Math.sqrt(rr()), a = rr() * TAU, sp = new THREE.Sprite(CLOUDM), s = 20 + rr() * 22; sp.scale.set(s * 1.5, s, 1); sp.position.set(TWX + Math.cos(a) * r, 66 + rr() * 34, TWZ + Math.sin(a) * r * 0.9); scene.add(sp); } }
{ const rr = rng(78); for (let i = 0; i < 16; i++) { const sp = new THREE.Sprite(CLOUDM), s = 26 + rr() * 12; sp.scale.set(s * 1.4, s, 1); sp.position.set(TWX + (rr() - 0.5) * 8, 70 + i * 3, TWZ + (rr() - 0.5) * 8); scene.add(sp); } }
// ---------- a very surprised bird on a perch beside the ladder ----------
const PERCH = { x: TWX - 3.1, y: 31.2, z: LADZ + 0.3 };
box(2.6, 0.22, 0.22, '#5a3a22', TWX - 2.6, PERCH.y, LADZ + 0.3);
const BIRD = new THREE.Group(); scene.add(BIRD); SDYN.push(BIRD);
{ const BLU = { fab: 'fleece', c: '#4aa3ff' }; BIRD.add(at(rbox(0.9, 0.8, 1.1, BLU, 0.25), 0, 0.5, 0), at(rbox(0.7, 0.66, 0.66, BLU, 0.22), 0, 1.05, 0.25), at(rbox(0.26, 0.18, 0.36, '#ffb020', 0.05), 0, 0.98, 0.7));
  for (const s of [-1, 1]) { BIRD.add(at(rbox(0.26, 0.28, 0.06, '#ffffff', 0.06), s * 0.17, 1.2, 0.59), at(rbox(0.1, 0.12, 0.05, '#111', 0.03), s * 0.17, 1.2, 0.63)); }
  BIRD.add(at(rbox(0.5, 0.2, 0.5, '#3a7fd0', 0.06), 0, 0.42, -0.65, 0.5, 0, 0)); }
const BWING = [-1, 1].map(s => { const g = grp(BIRD, s * 0.45, 0.7, 0); g.add(at(rbox(0.12, 0.6, 0.8, '#3a7fd0', 0.05), s * 0.06, -0.2, 0)); return g; });
function bird(t, fly = 0) { BIRD.visible = true; const f = clamp(fly); BIRD.position.set(PERCH.x - f * 6, PERCH.y + 0.1 + f * 4, PERCH.z - f * 3); BIRD.rotation.set(0, -2.2 - f * 0.8, 0); BIRD.scale.setScalar(1.5); BWING.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.2 + (fly > 0 ? 0.9 * Math.abs(sin(t * 28)) : 0)); }); }
// ---------- flashlights: a black torch in the fist, a soft beam ----------
const BEAMM = new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
function mkTorch(beam = 9) { const g = new THREE.Group(); const body = cyl(0.2, 1.2, M('#2b2d42', { roughness: 0.4 }), 0, -0.05, 0, g, 12); const head = cyl(0.32, 0.4, M('#3a3d4d', { roughness: 0.35 }), 0, -0.8, 0, g, 14, 0.22);
  const lens = cyl(0.27, 0.05, M('#fffbe6', { emissive: '#fff2c0', emissiveIntensity: 1.6 }), 0, -1.02, 0, g, 14); lens.castShadow = false;
  const b = new THREE.Mesh(new THREE.ConeGeometry(beam * 0.24, beam, 20, 1, true), BEAMM); b.position.set(0, -1.05 - beam / 2, 0); b.castShadow = false; b.renderOrder = 5; g.add(b); g.userData.beam = b; return g; }
const TORCHES = Array.from({ length: 7 }, () => { const g = mkTorch(); g.visible = false; return g; });
// in the right fist; it points along the forearm
function torch(c, n, side = 'aR', beam = true) { const g = TORCHES[n]; c[side].el.add(g); g.position.set(0, -0.78, 0.18); g.rotation.set(0, 0, 0); g.visible = true; g.userData.beam.visible = beam; return g; }
const NIGHTL = [0, 1].map(() => { const l = new THREE.PointLight('#fff1c4', 0, 46, 1.4); scene.add(l); return l; });
const TUBEL = new THREE.PointLight('#fff1c4', 0, 34, 1.2); scene.add(TUBEL);
// ---------- Grandma's lawn chair ----------
const CHAIR = new THREE.Group(); scene.add(CHAIR); SDYN.push(CHAIR);
{ const AL = M('#c9ccd6', { metalness: 0.5, roughness: 0.35 }), WEB = { fab: 'stripes', c: '#2bb5a6', c2: '#ffffff', n: 3 };
  CHAIR.add(at(rbox(2.4, 0.14, 1.0, WEB, 0.04), 0, 0.42, -0.1));                           // seat
  const bk = at(rbox(2.4, 2.8, 0.14, WEB, 0.04), 0, 1.75, -0.78); bk.rotation.x = -0.2; CHAIR.add(bk);
  for (const s of [-1, 1]) { CHAIR.add(at(rbox(0.12, 0.12, 1.1, AL, 0.03), s * 1.24, 0.34, -0.1)); for (const z of [-0.6, 0.35]) CHAIR.add(at(rbox(0.12, 0.36, 0.12, AL, 0.03), s * 1.24, 0.17, z)); CHAIR.add(at(rbox(0.12, 3.0, 0.12, AL, 0.03), s * 1.24, 1.62, -0.86, -0.2, 0, 0)); } }
// ---------- the mailman's sandwiches (a plate of triangles held out on his left hand) ----------
const SANDW = new THREE.Group(); mail.aL.el.add(SANDW); SANDW.position.set(0, -1.0, 0.62); SANDW.rotation.x = 1.45;
{ SANDW.add(at(rbox(2.0, 0.1, 1.6, '#ffffff', 0.04), 0, 0, 0)); for (const [x, z, r] of [[-0.45, 0.1, 0.4], [0.45, -0.1, -0.5]]) { const s = new THREE.Group(); s.position.set(x, 0.1, z); s.rotation.y = r; SANDW.add(s);
    s.add(at(rbox(0.9, 0.16, 0.9, '#f3d9a0', 0.05), 0, 0.08, 0), at(rbox(0.95, 0.08, 0.95, '#4caf50', 0.03), 0, 0.2, 0), at(rbox(0.9, 0.1, 0.9, '#f6a6b2', 0.03), 0, 0.29, 0), at(rbox(0.9, 0.16, 0.9, '#f3d9a0', 0.05), 0, 0.42, 0)); } }
SANDW.visible = false;
// ---------- crumbs on Dash's shirt (only at the very end) ----------
const CRUMBS = new THREE.Group(); dash.body.add(CRUMBS); { const r = rng(4); for (let i = 0; i < 14; i++) CRUMBS.add(at(rbox(0.12 + r() * 0.1, 0.1 + r() * 0.08, 0.08, r() > 0.5 ? '#d9a75a' : '#b98545', 0.03), (r() - 0.5) * 1.5, 0.3 + r() * 1.4, 0.55)); }
CRUMBS.visible = false;
// ---------- moods for this story ----------
MOODS.past = { ...MOODS.dusk, sky: skyTex([[0, '#6b5aa0'], [0.45, '#e2876a'], [0.8, '#ffc27a'], [1, '#ffe2a8']]), hi: 1.6, si: 2.9, sc: '#ffbe80', ex: 1.02 }; CLOUDCOL.past = ['#ffd2b0', 0.9];
MOODS.after = { ...MOODS.day, sky: skyTex([[0, '#2a64c8'], [0.55, '#7cb8ee'], [1, '#ffe6b8']]), sc: '#ffd9a8', si: 3.1, hi: 1.7 }; CLOUDCOL.after = ['#fff3e0', 1];
DYNP.push(...SDYN);
function sreset() { SAND.forEach(m => m.visible = false); TUBE.position.set(0, 0, 0); BIRD.visible = false; TORCHES.forEach(g => { g.visible = false; scene.add(g); }); NIGHTL.forEach(l => l.intensity = 0); TUBEL.intensity = 0; CHAIR.visible = false; SANDW.visible = false; CRUMBS.visible = false; swing(_T); }
// ---------- the sandbox in front of the slide's mouth ----------
{ const FR = { fab: 'planks', c: '#c98a4b', bump: 1.4 }; box(12.6, 0.5, 0.6, FR, SBX, 0.25, 43.0); box(12.6, 0.5, 0.6, FR, SBX, 0.25, 51.3); box(0.6, 0.5, 8.9, FR, SBX - 6.0, 0.25, 47.15); box(0.6, 0.5, 8.9, FR, SBX + 6.0, 0.25, 47.15);
  box(11.4, 0.36, 7.7, { fab: 'concrete', c: '#ead08f', bump: 1.2 }, SBX, 0.18, 47.15); }
const SANDY = 0.36;
// a red bucket and a spade in the sand, flat on the ground so they read from above
{ const b = cyl(0.5, 0.9, M('#e03131', { roughness: 0.4 }), SBX + 5.0, SANDY + 0.45, 50.4, scene, 14, 0.62); box(1.5, 0.12, 0.6, M('#2a74f0'), SBX - 4.0, SANDY + 0.06, 44.6).rotation.y = 0.6; }
// sand that sprays up when Dash lands
const SAND = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), M('#ead08f')); m.visible = false; scene.add(m); return m; });
function spray(t, x, z) { const r = rng(5); SAND.forEach((m, i) => { const a = r() * TAU, sp = 2 + r() * 3, vy = 4 + r() * 4, tt = Math.max(0, t); const y = SANDY + vy * tt - 9 * tt * tt; m.visible = t > 0 && y > SANDY; m.position.set(x + Math.cos(a) * sp * tt, y, z + Math.sin(a) * sp * tt); }); }
