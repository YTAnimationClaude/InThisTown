// ====================== THE MAYOR IS A DOG: dogs, the town hall, its hallway of photos, Mister Pell's yard and porch ======================
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// ---------- two-bone arm reach (from empty-chair-for-anyone, eprops.js): the grip in the forearm goes to world point F, elbow never sharper than 0.8 rad ----------
const _rv = new THREE.Vector3(), _rf = new THREE.Vector3(), _rp = new THREE.Vector3(), _re = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x1 = new THREE.Vector3(), _x2 = new THREE.Vector3(), _rq = new THREE.Quaternion(), _rq2 = new THREE.Quaternion();
function reach(c, arm, F, grip = [0, -0.85, 0], pole = [0.8, -0.6, -0.1]) { const sh = arm.sh, body = sh.parent; body.updateWorldMatrix(true, false);
  _rf.copy(F); body.worldToLocal(_rf).sub(sh.position); const d = _rf.length(); const [gx, gy, gz] = grip;
  const v = (th) => _rv.set(gx, -1 + gy * Math.cos(th) + gz * Math.sin(th), -gy * Math.sin(th) + gz * Math.cos(th));
  let lo = 0, hi = 0.8; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (v(m).length() > d) lo = m; else hi = m; }
  const th = (lo + hi) / 2; arm.el.rotation.set(-th, 0, 0); v(th).normalize(); _rf.normalize();
  _re.set(_rv.x * _rv.y, -1 + _rv.y * _rv.y, _rv.z * _rv.y);
  _re.normalize(); _rp.set(pole[0] * Math.sign(sh.position.x), pole[1], pole[2]); _rp.addScaledVector(_rf, -_rp.dot(_rf)).normalize();
  _m1.makeBasis(_rv, _re, _x1.crossVectors(_rv, _re)); _m2.makeBasis(_rf, _rp, _x2.crossVectors(_rf, _rp)); _m2.multiply(_m1.transpose()); sh.quaternion.setFromRotationMatrix(_m2); }
const handW = (arm, y = -0.85) => { arm.el.updateWorldMatrix(true, false); return arm.el.localToWorld(V3(0, y, 0)); };
// things placed after the cast is grounded (dogs in arms, leashes, held papers)
let POST = [];
const after = (fn) => POST.push(fn);

// ---------- Mister Pell's straw hat (the clue in every photo) ----------
const HEADTOP = 1.43, STRAWF = { fab: 'knit', c: '#e3c88a' };
function strawHat(parent) { const g = new THREE.Group(); const sm2 = fabricMat(STRAWF, 3, 1); cyl(1.2, 0.12, sm2, 0, 0.17, 0, g, 30); cyl(0.8, 0.66, sm2, 0, 0.52, 0, g, 24, 0.74); cyl(0.82, 0.2, M('#8a2f2f'), 0, 0.33, 0, g, 24);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); if (parent) parent.add(g); return g; }
const PHAT = strawHat(pell.neck); PHAT.position.set(0, HEADTOP, 0);

// ---------- dogs ----------
// one blocky dog: torso pivots at the hip, legs hang from it; o = { fur, dark, muzzle, spot: 'L' | 'R' | null, grey (0..1), patches, ears: 'flop' }
const DOGS = [];
function makeDog(o = {}) {
  const fur = { fab: 'fleece', c: o.fur || '#a8672f' }, dark = { fab: 'fleece', c: o.dark || '#6b3d1a' }, BK = '#15151c';
  const muzC = new THREE.Color(o.muzzle || '#e2b27c'); if (o.grey) muzC.lerp(new THREE.Color('#d9d9d9'), o.grey); const muz = { fab: 'fleece', c: '#' + muzC.getHexString() };
  const g = new THREE.Group(); scene.add(g); g.visible = false; const LEG = o.leg || 0.95;
  const hip = grp(g, 0, 0.25 + LEG + 0.11, 0); const d = { g, hip, LEG, o, parts: [] };
  hip.add(at(rbox(1.3, 1.15, 2.55, fur, 0.32), 0, 0.12, 0.95));                                          // body, centre 0.95 ahead of the hip
  hip.add(at(rbox(0.95, 0.75, 0.24, muz, 0.1), 0, 0.02, 2.2));                                           // pale chest
  if (o.patches) for (const [x, y, z, w, h, dd] of o.patches) hip.add(at(rbox(w, h, dd, BK, 0.08), x, y, z));
  const nk = grp(hip, 0, 0.55, 2.05); d.nk = nk;                                                         // neck pivot
  const hd = grp(nk, 0, 0.25, 0.1); d.hd = hd;
  hd.add(at(rbox(1.2, 1.08, 1.05, fur, 0.3), 0, 0.42, 0.25));                                            // head
  hd.add(at(rbox(0.66, 0.46, 0.62, muz, 0.16), 0, 0.2, 0.98));                                           // snout
  hd.add(at(rbox(0.3, 0.22, 0.16, BK, 0.07), 0, 0.38, 1.3));                                             // nose
  if (o.eyePatch) hd.add(at(rbox(0.46, 0.42, 0.08, BK, 0.06), o.eyePatch * 0.27, 0.66, 0.76));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), M(BK, { roughness: 0.25 })); e.scale.z = 0.5; e.position.set(s * 0.27, 0.64, 0.8); hd.add(e);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), M('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.4 })); gl.position.set(s * 0.27 + 0.035, 0.68, 0.85); hd.add(gl);
    if (o.grey) hd.add(at(rbox(0.26, 0.07, 0.08, '#d9d9d9', 0.03), s * 0.27, 0.84, 0.8, 0, 0, -s * 0.15)); }               // grey eyebrows on the old dog
  const jaw = grp(hd, 0, 0.0, 0.72); jaw.add(at(rbox(0.52, 0.14, 0.52, muz, 0.06), 0, -0.02, 0.26)); d.jaw = jaw;
  const tongue = at(rbox(0.3, 0.06, 0.3, '#ff7a9a', 0.03), 0, 0.06, 0.28); jaw.add(tongue); d.tongue = tongue;
  d.ears = [-1, 1].map(s => { const e = grp(hd, s * 0.6, 0.86, 0.2); e.add(at(rbox(0.22, 0.88, 0.56, dark, 0.1), s * 0.02, -0.4, 0));
    if ((o.spot === 'L' && s === -1) || (o.spot === 'R' && s === 1)) e.add(at(rbox(0.08, 0.36, 0.34, BK, 0.04), s * 0.12, -0.42, 0.02));
    e.rotation.z = s * 0.12; return e; });
  d.legs = [[-0.4, 1.85], [0.4, 1.85], [-0.4, 0.05], [0.4, 0.05]].map(([x, z], i) => { const l = grp(hip, x, -0.25, z); const ln = grp(l, 0, 0, 0);
    ln.add(at(rbox(0.42, LEG, 0.42, fur, 0.12), 0, -LEG / 2, 0)); ln.add(at(rbox(0.48, 0.22, 0.58, i < 2 ? muz : dark, 0.08), 0, -LEG, 0.06)); l.userData.ln = ln; return l; });
  d.tail = grp(hip, 0, 0.5, -0.3); d.tail.add(at(rbox(0.22, 0.95, 0.22, dark, 0.08), 0, 0.42, 0)); d.tail.rotation.x = -0.65;
  d.collar = at(rbox(1.0, 0.24, 1.0, o.collar || '#e03131', 0.1), 0, 0.12, 0.05); nk.add(d.collar);
  // the mayor's medal (on the chest) and top hat (on the head)
  d.medal = new THREE.Group(); hip.add(d.medal); d.medal.position.set(0, -0.05, 2.36); { const gold = M('#ffd43b', { metalness: 0.75, roughness: 0.3 }); const disc = cyl(0.26, 0.08, gold, 0, 0, 0, d.medal, 24); disc.rotation.x = PI / 2;
    const st = new THREE.Mesh(new THREE.CircleGeometry(0.14, 5), M('#c81e1e')); st.position.z = 0.045; d.medal.add(st); for (const s of [-1, 1]) d.medal.add(at(rbox(0.1, 0.62, 0.06, '#2a74f0', 0.03), s * 0.2, 0.32, -0.04, 0, 0, s * 0.45)); }
  d.hat = new THREE.Group(); hd.add(d.hat); d.hat.position.set(0, 0.96, 0.18); d.hat.rotation.z = -0.12; { const k = M('#1b1b22', { roughness: 0.5 }); cyl(0.5, 0.06, k, 0, 0.03, 0, d.hat, 24); cyl(0.34, 0.6, k, 0, 0.36, 0, d.hat, 24); cyl(0.35, 0.12, M('#c81e1e'), 0, 0.12, 0, d.hat, 24); }
  d.official = (on, hat = on) => { d.medal.visible = on; d.hat.visible = hat; };
  d.official(false);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  DOGS.push(d); return d;
}
const _db = new THREE.Box3();
// pose and place a dog. p = { mode: 'stand' | 'walk' | 'sit' | 'lie', t, wag (0..1), head: [pitch, yaw], tilt, jaw (0..1), sc (scale), gy (ground height) }
function dogAt(d, x, z, ry, p = {}) {
  const { g, hip, legs } = d, mode = p.mode || 'stand', t = p.t ?? _T, sc = p.sc ?? d.o.sc ?? 1; g.visible = true; g.scale.setScalar(sc); g.position.set(x, 0, z); g.rotation.set(0, ry, 0);
  hip.rotation.set(0, 0, 0); hip.position.y = 0.25 + d.LEG + 0.11; legs.forEach(l => { l.rotation.set(0, 0, 0); l.userData.ln.scale.y = 1; l.userData.ln.rotation.set(0, 0, 0); });
  d.nk.rotation.set(0, 0, 0); d.hd.rotation.set(p.head?.[0] ?? 0, p.head?.[1] ?? 0, p.tilt ?? 0); d.jaw.rotation.x = 0.55 * (p.jaw ?? 0); d.tongue.visible = (p.jaw ?? 0) > 0.15;
  const breathe = sin(t * 2.4) * 0.015; hip.position.y += breathe;
  if (mode === 'walk') { const f = p.f ?? 9, s = sin(t * f); legs.forEach((l, i) => l.rotation.x = ((i === 0 || i === 3) ? 1 : -1) * s * 0.55); hip.position.y += Math.abs(cos(t * f)) * 0.06; d.hd.rotation.x += sin(t * f * 2) * 0.03; }
  if (mode === 'sit') { const a = 0.78; hip.rotation.x = -a; legs.forEach((l, i) => { if (i < 2) l.rotation.x = a; else { l.rotation.x = -0.9; l.userData.ln.rotation.x = 0; } }); d.nk.rotation.x = a * 0.75; }
  if (mode === 'lie') { legs.forEach((l, i) => { l.rotation.x = i < 2 ? -1.5 : -1.35; }); d.nk.rotation.x = p.chin ?? 0.25; d.tail.rotation.x = -1.45; }
  else d.tail.rotation.x = -0.65;
  d.tail.rotation.z = sin(t * (p.wagF ?? 14)) * 0.55 * (p.wag ?? 0.5);
  d.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = s * (0.12 + Math.abs(sin(t * 5 + i)) * 0.03 * (mode === 'walk' ? 3 : 1)); e.rotation.x = -(d.hd.rotation.x + d.nk.rotation.x + hip.rotation.x) * 0.6; });
  // ground: the lowest point of the dog touches gy
  g.updateMatrixWorld(true); _db.setFromObject(g, true); g.position.y += (p.gy ?? 0) - _db.min.y;
  if (mode === 'sit') { // front paws down to the ground too
    for (const i of [0, 1]) { const l = legs[i]; l.updateWorldMatrix(true, false); const top = l.getWorldPosition(V3(0, 0, 0)).y, need = top - (p.gy ?? 0) - 0.11 * sc; l.userData.ln.scale.y = Math.max(0.6, need / (d.LEG * sc)); } }
  return d;
}
const dogHead = (d, fw = 0.9, up = 0.45) => { d.hd.updateWorldMatrix(true, false); return d.hd.localToWorld(V3(0, up, fw)); };
const dogEar = (d, s = 1) => { const e = d.ears[s > 0 ? 1 : 0]; e.updateWorldMatrix(true, false); return e.localToWorld(V3(s * 0.15, -0.3, 0)); };
const dogBack = (d, k = 0.5) => { d.hip.updateWorldMatrix(true, false); return d.hip.localToWorld(V3(0, 0.75, lerp(0.1, 1.9, k))); };
const dogNeck = (d) => { d.nk.updateWorldMatrix(true, false); return d.nk.localToWorld(V3(0, 0.12, 0.6)); };
// the old mayor, Biscuit the Ninth: grey nose, spot on his left ear
const BISCUIT = makeDog({ spot: 'L', grey: 0.75 });
// Noodle, Mochi's puppy: white with black patches, a black eye patch, big head
const NOODLE = makeDog({ fur: '#f6f3ee', dark: '#2a2a30', muzzle: '#ffffff', leg: 0.75, collar: '#2a74f0', eyePatch: 1, patches: [[0.4, 0.55, 0.6, 0.6, 0.12, 0.9], [-0.3, 0.45, 1.5, 0.7, 0.2, 0.6]] });
NOODLE.hd.scale.setScalar(1.3); NOODLE.o.sc = 0.62;
// the other look-alike Biscuits only live in the photos
const dogsReset = () => DOGS.forEach(d => { d.g.visible = false; d.official(false); });

// leash from a hand to a dog's collar (a thin strap)
const LEASH = Array.from({ length: 2 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), M('#c81e1e', { roughness: 0.6 })); m.castShadow = true; m.visible = false; scene.add(m); return m; });
function leash(k, a, b, sag = 0.4) { const m = LEASH[k]; m.visible = true; const dv = V3().subVectors(b, a), len = dv.length(); m.position.copy(a).addScaledVector(dv, 0.5); m.position.y -= sag * 0.3; m.scale.set(1, len, 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), dv.normalize()); }

// ---------- photo textures: every mayor photo from 1984 to 2025, nine look-alike dogs ----------
const TENURE = [[1984, 'L'], [1989, 'R'], [1993, 'L'], [1998, 'R'], [2003, 'L'], [2007, 'R'], [2012, 'L'], [2017, 'R'], [2021, 'L']];
const dogOf = (yr) => { let k = 0; for (let i = 0; i < TENURE.length; i++) if (yr >= TENURE[i][0]) k = i; return k; };
function photoTex(yr, o = {}) { const k = dogOf(yr), side = TENURE[k][1], age = (2026 - yr) / 42;
  return canvasTex(320, 400, (g, W2, H2) => {
    const bgs = ['#8fb8d8', '#c9a0c4', '#9fd0a8', '#e8c27a', '#a8b8e8', '#e8a0a0', '#b0d8e0', '#d8c8a0', '#a0c8f0'];
    g.fillStyle = bgs[(yr * 7) % bgs.length]; g.fillRect(0, 0, W2, H2); const gr = g.createRadialGradient(160, 170, 40, 160, 190, 260); gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0.2)'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2);
    // shoulders, medal ribbon
    g.fillStyle = '#a8672f'; g.beginPath(); g.roundRect(70, 300, 180, 140, 40); g.fill(); g.fillStyle = '#e2b27c'; g.beginPath(); g.roundRect(118, 300, 84, 80, 24); g.fill();
    g.strokeStyle = '#2a74f0'; g.lineWidth = 12; g.beginPath(); g.moveTo(118, 300); g.lineTo(160, 352); g.lineTo(202, 300); g.stroke(); g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(160, 360, 20, 0, 7); g.fill(); g.fillStyle = '#c81e1e'; g.beginPath(); g.arc(160, 360, 9, 0, 7); g.fill();
    // ears, head, snout
    for (const s of [-1, 1]) { g.fillStyle = '#6b3d1a'; g.beginPath(); g.roundRect(160 + s * 108 - 30, 118, 60, 136, 24); g.fill();
      if ((side === 'L' && s === -1) || (side === 'R' && s === 1)) { g.fillStyle = '#15151c'; g.beginPath(); g.ellipse(160 + s * 114, 200, 20, 30, 0, 0, 7); g.fill(); } }
    g.fillStyle = '#a8672f'; g.beginPath(); g.roundRect(80, 100, 160, 150, 40); g.fill();
    const mz = age < 0.15 ? '#d6cbbf' : '#e2b27c'; g.fillStyle = mz; g.beginPath(); g.roundRect(118, 186, 84, 74, 22); g.fill();
    g.fillStyle = '#15151c'; g.beginPath(); g.roundRect(142, 190, 36, 24, 10); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.arc(160 + s * 36, 164, 10, 0, 7); g.fill(); }
    g.strokeStyle = '#15151c'; g.lineWidth = 5; g.beginPath(); g.arc(160, 228, 18, 0.15 * PI, 0.85 * PI); g.stroke();
    // top hat
    g.fillStyle = '#1b1b22'; g.fillRect(120, 82, 80, 14); g.fillRect(134, 30, 52, 56); g.fillStyle = '#c81e1e'; g.fillRect(134, 70, 52, 10);
    // the straw hat, peeking into the bottom right corner (someone standing just out of the picture)
    if (o.hat !== false) { g.fillStyle = '#e3c88a'; g.beginPath(); g.ellipse(300, 378, 70, 20, -0.15, 0, 7); g.fill(); g.beginPath(); g.roundRect(262, 318, 70, 58, 16); g.fill(); g.fillStyle = '#8a2f2f'; g.fillRect(262, 352, 70, 12);
      g.strokeStyle = 'rgba(150,110,50,0.6)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(266 + i * 11, 322); g.lineTo(266 + i * 11, 350); g.stroke(); } }
    // age: old photos go sepia and fade
    if (age > 0.45) { const id = g.getImageData(0, 0, W2, H2), a = id.data, s = Math.min(1, (age - 0.45) * 2.2); for (let i = 0; i < a.length; i += 4) { const l = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11; a[i] = lerp(a[i], l * 1.08 + 18, s); a[i + 1] = lerp(a[i + 1], l * 0.92 + 8, s); a[i + 2] = lerp(a[i + 2], l * 0.72, s); } g.putImageData(id, 0, 0); }
    g.fillStyle = `rgba(255,240,210,${0.1 + age * 0.15})`; g.fillRect(0, 0, W2, H2);
  });
}
// a framed photo with a year plate under it; facing +z in its own frame
function framedPhoto(yr, parent, o = {}) { const g = new THREE.Group(); parent.add(g); const W0 = o.w || 2.4, H0 = W0 * 1.25;
  box(W0 + 0.5, H0 + 0.5, 0.2, { fab: 'planks', c: o.frame || '#7a4f2c', bump: 0.6 }, 0, 0, 0.1, g); box(W0 + 0.12, H0 + 0.12, 0.08, '#f6f0e0', 0, 0, 0.22, g);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(W0, H0), new THREE.MeshStandardMaterial({ map: photoTex(yr, o), roughness: 0.6 })); p.position.z = 0.27; g.add(p);
  const pl = label(String(yr), 1.1, 0.42, { bg: '#d9a441', fg: '#2b1d0e' }); pl.position.set(0, -H0 / 2 - 0.62, 0.06); g.add(pl); box(1.2, 0.5, 0.06, '#8a6a2a', 0, -H0 / 2 - 0.62, 0.02, g);
  return g; }

// ---------- the town hall (replaces the sign shop; front steps face the street) ----------
const TH = { x: 31, z: -30, front: -22.6, stepTop: 2.1 };
const TOWNHALL = new THREE.Group(); TOWNHALL.position.set(TH.x, 0, TH.z); scene.add(TOWNHALL);
{ const g = TOWNHALL, STONE = { fab: 'concrete', c: '#efe7d6', bump: 0.8 }, TRIM = { fab: 'concrete', c: '#fbf7ee', bump: 0.6 }, w = 24, h = 13, d = 14;
  box(w, h, d, STONE, 0, h / 2, 0, g); box(w + 1, 1.0, d + 1, TRIM, 0, h + 0.5, 0, g);
  // portico: steps, floor, four columns, beam with the name, pediment
  for (let i = 0; i < 3; i++) box(16 - i * 0.01, 0.7, 6.8 - i * 1.7, { fab: 'concrete', c: i % 2 ? '#d9d2c2' : '#e3dccc', bump: 0.8 }, 0, 0.35 + i * 0.7, 7 + 3.4 - i * 0.85 + 0.01 * i, g);
  for (const s of [-1, -0.36, 0.36, 1]) { cyl(0.62, 9.2, fabricMat(TRIM, 1, 3), s * 6.6, 2.1 + 4.6, 9.3, g, 20); box(1.6, 0.4, 1.6, TRIM, s * 6.6, 2.3, 9.3, g); box(1.6, 0.4, 1.6, TRIM, s * 6.6, 11.1, 9.3, g); }
  box(16, 1.6, 4.0, TRIM, 0, 12.1, 9.0, g);
  { const sh = new THREE.Shape(); sh.moveTo(-8.4, 0); sh.lineTo(8.4, 0); sh.lineTo(0, 3.4); sh.closePath(); const pd = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 4.2, bevelEnabled: false }), fabricMat(TRIM, 4, 2)); pd.position.set(0, 12.9, 6.9); pd.castShadow = pd.receiveShadow = true; g.add(pd); }
  const nm = label('TOWN HALL', 11, 1.25, { bg: '#fbf7ee', fg: '#2b3f73' }); nm.position.set(0, 12.1, 11.03); g.add(nm);
  // doors, windows
  box(5.4, 7.6, 0.4, '#fbf7ee', 0, 2.1 + 3.8, 7.05, g); box(4.6, 7.0, 0.3, { fab: 'planks', c: '#4a2e1a', bump: 1.2 }, 0, 2.1 + 3.5, 7.15, g); box(0.1, 6.8, 0.1, '#2b1d0e', 0, 2.1 + 3.5, 7.33, g);
  for (const s of [-1, 1]) rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), s * 0.45, 5.4, 7.4, g, 0.12);
  for (const wx of [-9.6, 9.6]) for (const wy of [4.4, 9.2]) { box(3.0, 3.6, 0.3, '#fbf7ee', wx, wy, 7.05, g); box(2.4, 3.0, 0.2, WIN, wx, wy, 7.2, g); box(0.14, 3.0, 0.24, '#fbf7ee', wx, wy, 7.25, g); }
  // flag on the roof
  cyl(0.12, 7, '#d7dbe6', 0, h + 1 + 3.5 + 3.4, 2, g, 8); { const f = label('', 2.6, 1.6, { bg: '#2a74f0', fg: '#ffffff' }); f.position.set(1.4, h + 1 + 6, 2); f.material.side = THREE.DoubleSide; g.add(f); const pw = canvasTex(256, 160, (q) => { q.fillStyle = '#2a74f0'; q.fillRect(0, 0, 256, 160); q.fillStyle = '#ffd43b'; for (const [x, y] of [[70, 56], [110, 104], [150, 56], [190, 104]]) { q.beginPath(); q.ellipse(x, y, 14, 18, 0, 0, 7); q.fill(); } q.beginPath(); q.ellipse(130, 92, 30, 26, 0, 0, 7); q.fill(); }); f.material.map = pw; f.material.needsUpdate = true; }
  // plaza in front, planters
  box(26, 0.12, 12.2, { fab: 'concrete', c: '#d6d0c2', bump: 1 }, 0, 0.06, 13.4 + 0.1, g);
  for (const s of [-1, 1]) { box(2.4, 1.2, 2.4, '#b9bcc6', s * 10.6, 0.6, 12.6, g); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 1), M('#2c8f4a', { flatShading: true })); b.position.set(s * 10.6, 1.9, 12.6); b.castShadow = true; g.add(b); }
}
// the mayor's things on the top step: a cushion, a water bowl, a low desk with today's law
const MCUSH = new THREE.Group(); scene.add(MCUSH); MCUSH.add(at(rbox(3.4, 0.45, 2.6, { fab: 'knit', c: '#c81e1e' }, 0.2), 0, 0.225, 0)); for (const s of [-1, 1]) for (const t of [-1, 1]) MCUSH.add(at(rbox(0.16, 0.5, 0.16, '#ffd43b', 0.05), s * 1.6, 0.25, t * 1.2));
const BOWL = new THREE.Group(); scene.add(BOWL); { const pts = []; for (let i = 0; i <= 10; i++) { const a = i / 10; pts.push(new THREE.Vector2(0.5 + 0.2 * a, 0.42 * a)); } pts.push(new THREE.Vector2(0.6, 0.42), new THREE.Vector2(0.55, 0.06), new THREE.Vector2(0.0, 0.06));
  const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), M('#2a74f0', { roughness: 0.35, side: THREE.DoubleSide })); b.castShadow = true; BOWL.add(b); const w = new THREE.Mesh(new THREE.CircleGeometry(0.56, 40), M('#8fd6ff', { roughness: 0.1 })); w.rotation.x = -PI / 2; w.position.y = 0.3; BOWL.add(w);
  const t = label('MAYOR', 0.9, 0.26, { bg: '#2a74f0', fg: '#ffffff' }); t.position.set(0, 0.22, 0.66); t.rotation.x = -0.45; BOWL.add(t); }
// a law on paper, with a paw print (o.text, o.paw 0..1 how much of the print shows)
function lawTex(lines, paw = true, muddy = false) { return canvasTex(400, 520, (g, W2, H2) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, W2, H2); g.strokeStyle = '#d9a441'; g.lineWidth = 10; g.strokeRect(14, 14, W2 - 28, H2 - 28);
  g.fillStyle = '#2b3f73'; g.textAlign = 'center'; g.font = '900 44px Cap, sans-serif'; g.fillText(lines[0], W2 / 2, 92); g.font = '900 64px Cap, sans-serif'; for (let i = 1; i < lines.length; i++) g.fillText(lines[i], W2 / 2, 120 + i * 74);
  if (paw) { g.fillStyle = muddy ? '#6b4423' : '#2b1d0e'; const cx = 270, cy = 410; g.beginPath(); g.ellipse(cx, cy, 44, 36, 0, 0, 7); g.fill(); for (const [dx, dy] of [[-48, -48], [-17, -70], [17, -70], [48, -48]]) { g.beginPath(); g.ellipse(cx + dx, cy + dy, 15, 19, 0, 0, 7); g.fill(); }
    if (muddy) for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(cx + (Math.sin(i * 7.3) * 80), cy + Math.cos(i * 3.1) * 55, 3 + (i % 3) * 2, 0, 7); g.fill(); } } }); }
function paper(tex, w = 1.6, parent = scene) { const g = new THREE.Group(); parent.add(g); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 1.3), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide })); p.castShadow = true; g.add(p); g.userData.p = p; return g; }
const DESK = new THREE.Group(); scene.add(DESK); box(3.2, 0.24, 1.9, DARKWOOD, 0, 1.3, 0, DESK); for (const [dx, dz] of [[-1.4, -0.75], [1.4, -0.75], [-1.4, 0.75], [1.4, 0.75]]) box(0.22, 1.2, 0.22, DARKWOOD, dx, 0.6, dz, DESK);
const LAWD = paper(lawTex(['LAW No. 417', 'NO SQUIRRELS', 'ON MAIN ST.'], false), 1.4, DESK); LAWD.rotation.x = -PI / 2; LAWD.position.set(-0.3, 1.43, 0.05);
const PAWSTAMP = paper(lawTex(['LAW No. 417', 'NO SQUIRRELS', 'ON MAIN ST.'], true), 1.4, DESK); PAWSTAMP.rotation.x = -PI / 2; PAWSTAMP.position.set(-0.3, 1.44, 0.05);
// the very first law of Mayor Noodle
const LAW1 = paper(lawTex(['LAW No. 1', 'MORE', 'WALKS'], true, true), 1.4, DESK); LAW1.rotation.x = -PI / 2; LAW1.position.set(-0.3, 1.45, 0.05);
const LAW1A = paper(lawTex(['LAW No. 1', 'MORE', 'WALKS'], false), 1.4, DESK); LAW1A.rotation.x = -PI / 2; LAW1A.position.set(-0.3, 1.45, 0.05);

// ---------- the hallway of mayor photos (far set: x 594..606, z +4 .. -68) ----------
const HALL = new THREE.Group(); scene.add(HALL); const HX = 600, HL = 66;
{ const g = HALL, WALLP = { fab: 'stripes', c: '#e9dfc8', c2: '#e2d6bb', n: 1, ratio: 0.5 }, WAIN = { fab: 'planks', c: '#7a4f2c', bump: 1.2 };
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) box(6, 0.3, 6, (i + j) % 2 ? '#d9cbb0' : '#8a5a34', HX - 3 + j * 6, -0.15, 3 - i * 6, g);                // tiled floor (checkered, never one big plane)
  for (const s of [-1, 1]) { box(0.5, 13, HL + 6, WALLP, HX + s * 6.25, 6.5, -HL / 2 + 1, g); box(0.2, 3, HL + 6, WAIN, HX + s * 5.92, 1.5, -HL / 2 + 1, g); box(0.3, 0.3, HL + 6, '#5a3a22', HX + s * 5.85, 3.05, -HL / 2 + 1, g); }
  box(12.5, 0.5, HL + 6, M('#f4efe2', { emissive: '#f4efe2', emissiveIntensity: 0.55 }), HX, 13.2, -HL / 2 + 1, g); box(13, 13, 0.5, WALLP, HX, 6.5, -HL - 2.2, g); box(13, 13, 0.5, WALLP, HX, 6.5, 4.2, g);
  for (let z = 0; z > -HL; z -= 8) { const l = box(3.4, 0.16, 1.2, M('#fff7da', { emissive: '#fff1c4', emissiveIntensity: 1.2 }), HX, 12.86, z - 2, g); l.castShadow = false; }
  for (let k = 0; k < 6; k++) { const r = box(3.2, 0.04, 9.5, { fab: 'knit', c: '#8a1f2b' }, HX, 0.03, -4 - k * 11, g); r.castShadow = false; }
  // 42 photos: the oldest at the doors (z = 0), the newest at the far end; left wall = even years from 1984, right wall = the next
  HALL.userData.photos = [];
  for (let i = 0; i < 42; i++) { const yr = 1984 + i, s = i % 2 ? 1 : -1, z = -2 - Math.floor(i / 2) * 3.05; const p = framedPhoto(yr, g); p.position.set(HX + s * 5.98, 6.6, z); p.rotation.y = -s * PI / 2; HALL.userData.photos.push({ yr, g: p, x: HX + s * 5.7, z, s }); }
  // a bench to sit on at the far end, under a window
  box(4.4, 0.3, 1.4, DARKWOOD, HX, 1.6, -HL + 0.5, g); for (const dx of [-1.8, 1.8]) box(0.3, 1.5, 1.2, DARKWOOD, HX + dx, 0.75, -HL + 0.5, g);
}
const photoAt = (yr) => HALL.userData.photos[yr - 1984];

// ---------- Mister Pell's back yard (far set around x = 800): tall fence along z = +6 with a knothole, the shed, the back of his house ----------
const YD = new THREE.Group(); scene.add(YD); const YX = 800, FZ = 6;
const KNOT = { x: YX - 4.2, y: 4.95 };
{ const g = YD, BOARD = { fab: 'planks', c: '#9a6a44', bump: 1.4 };
  box(200, 0.3, 160, TX.grass, YX, -0.15, -20, g);
  // tall fence: boards 0.9 wide, 9 tall, along x; one board has the knothole, the gate stands open beside it
  for (let x = YX - 24; x <= YX + 24; x += 0.92) { if (x > YX + 1.4 && x < YX + 7.6) continue; const h = 9 + ((Math.round(x * 3) % 3) - 1) * 0.12; const tone = new THREE.Color('#9a6a44').offsetHSL(0, 0, ((Math.round(x * 7) % 5) - 2) * 0.015);
    if (Math.abs(x - KNOT.x) < 0.46) { const bc = { fab: 'planks', c: '#' + tone.getHexString(), bump: 1.4 }; box(0.86, KNOT.y - 0.22, 0.22, bc, x, (KNOT.y - 0.22) / 2, FZ, g); box(0.86, h - KNOT.y - 0.22, 0.22, bc, x, KNOT.y + 0.22 + (h - KNOT.y - 0.22) / 2, FZ, g); box(0.29, 0.44, 0.22, bc, x - 0.285, KNOT.y, FZ, g); box(0.29, 0.44, 0.22, bc, x + 0.285, KNOT.y, FZ, g);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 20), M('#5a3a22')); ring.position.set(x, KNOT.y, FZ + 0.12); g.add(ring); const ring2 = ring.clone(); ring2.position.z = FZ - 0.12; g.add(ring2); continue; }
    box(0.86, h, 0.22, { fab: 'planks', c: '#' + tone.getHexString(), bump: 1.4 }, x, h / 2, FZ, g); }
  for (const y of [1.6, 7.4]) box(48.4, 0.4, 0.3, '#6b4423', YX, y, FZ - 0.28, g);
  // the gate (two leaves, open into the yard)
  YD.userData.gate = []; for (const s of [-1, 1]) { const gt = new THREE.Group(); gt.position.set(YX + 4.5 + s * 3.1, 0, FZ - 0.05); g.add(gt); for (let k = 0; k < 3; k++) box(0.86, 8.6, 0.2, BOARD, -s * (0.45 + k * 0.92), 4.4, 0, gt); box(2.8, 0.3, 0.2, '#6b4423', -s * 1.38, 2, -0.2, gt); YD.userData.gate.push({ gt, s }); }
  // side fences (lower, so the yard reads as closed)
  for (const s of [-1, 1]) for (let z = FZ - 1; z > -14; z -= 0.92) box(0.22, 6, 0.86, BOARD, YX + s * 24, 3, z, g);
  // the back of the house: wall, back door, steps, two windows
  const W2 = { fab: 'planks', c: '#e9d8a6', bump: 1.5 }; box(40, 12, 1, W2, YX - 2, 6, -16, g); box(42, 0.8, 1.6, { fab: 'concrete', c: '#9a9da8' }, YX - 2, 0.4, -16, g);
  const rf = box(44, 0.5, 9, { fab: 'roof', c: '#5b4a8a', bump: 2.2 }, YX - 2, 14.2, -19, g); rf.rotation.x = 0.55;
  box(3.6, 6.8, 0.3, { fab: 'planks', c: '#3f7d5a', bump: 1.2 }, YX + 6, 3.4 + 0.8, -15.4, g); for (const s of [-1, 1]) box(0.4, 7.4, 0.5, WHITE, YX + 6 + s * 2.0, 4.5, -15.4, g); box(4.4, 0.4, 0.5, WHITE, YX + 6, 8.2, -15.4, g);
  for (let i = 0; i < 2; i++) box(4.6, 0.4, 1.4 - i * 0.5, { fab: 'concrete', c: '#b9bcc6' }, YX + 6, 0.2 + i * 0.4, -14.8 + i * 0.25, g);
  for (const wx of [YX - 12, YX - 1]) { box(3.6, 4, 0.3, WHITE, wx, 6.6, -15.4, g); box(3, 3.4, 0.2, WIN, wx, 6.6, -15.3, g); box(3.8, 0.3, 0.6, WHITE, wx, 4.5, -15.2, g); }
  // the shed (right side), its front wall facing the yard (-x) with nine collars
  const SHX = YX + 15, SHZ = -6; box(7, 8, 9, BOARD, SHX + 3.5, 4, SHZ, g); { const r1 = box(9, 0.4, 10, { fab: 'roof', c: '#4a3524', bump: 1.5 }, SHX + 3.3, 8.8, SHZ, g); r1.rotation.z = 0.25; }
  box(0.3, 6.4, 3.2, { fab: 'planks', c: '#6b8f4a', bump: 1.2 }, SHX - 0.12, 3.6, SHZ + 2.6, g);
  YD.userData.collars = [];
  { const rail = box(0.3, 0.4, 7.2, DARKWOOD, SHX - 0.15, 6.7, SHZ - 1.4, g); for (let i = 0; i < 9; i++) { const z = SHZ - 4.6 + i * 0.8, c = new THREE.Group(); c.position.set(SHX - 0.32, 6.5, z); g.add(c);
    const hook = cyl(0.05, 0.4, '#8d93a8', 0, 0.12, 0, c, 6); hook.rotation.z = PI / 2;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 8, 20), M(['#e03131', '#2a74f0', '#2f9d55', '#ff8a1f', '#7443e0', '#e03131', '#22c7b8', '#ffd43b', '#c81e1e'][i], { roughness: 0.6 })); ring.rotation.y = PI / 2; ring.position.set(-0.08, -0.22, 0); ring.scale.set(1, 1.15, 1); c.add(ring);
    const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20), M('#ffd43b', { metalness: 0.7, roughness: 0.35 })); tag.rotation.z = PI / 2; tag.position.set(-0.12, -0.72, 0); c.add(tag);
    const n = label(String(i + 1), 0.3, 0.3, { bg: '#ffd43b', fg: '#2b1d0e' }); n.position.set(-0.155, -0.72, 0); n.rotation.y = -PI / 2; c.add(n); YD.userData.collars.push(c); } }
  // a dog bed, a crate to sit on, a bowl, flowers, trees behind
  box(4.6, 0.3, 3.2, { fab: 'knit', c: '#3f6fd1' }, YX, 0.15, -3, g); for (const [dx, dz, w, dd] of [[0, -1.5, 4.6, 0.4], [-2.2, 0, 0.4, 3.2], [2.2, 0, 0.4, 3.2]]) box(w, 0.7, dd, { fab: 'knit', c: '#2a4f9e' }, YX + dx, 0.35, -3 + dz, g);
  YD.userData.crate = box(1.3, 0.52, 1.7, BOARD, YX - 4.75, 0.26, -2.6, g);
  for (const [x, z, s] of [[YX - 30, -22, 1.4], [YX + 30, -24, 1.3], [YX - 8, -30, 1.6], [YX + 14, -32, 1.5], [YX - 24, 14, 1.3], [YX + 22, 16, 1.4], [YX + 40, 2, 1.5], [YX - 40, 0, 1.5]]) { const t0 = scene.children.length; tree(x, z, s); for (const o of scene.children.slice(t0)) g.add(o); }
  { const t0 = scene.children.length; flowers(YX - 14, -14.4, 8, ['#ff5d8f', '#ffd43b', '#ffffff']); bush(YX - 20, -13.6, 1.2); bush(YX + 12, -13.4, 1.1); for (const o of scene.children.slice(t0)) g.add(o); }
  // the alley outside the fence, where the kids stand
  box(60, 0.12, 8, { fab: 'concrete', c: '#8a6f4d', bump: 1.5 }, YX, 0.06, FZ + 6, g);
  { const t0 = scene.children.length; for (let i = 0; i < 18; i++) pine(YX - 50 + i * 6 + (i % 3), FZ + 22 + (i % 2) * 5, 1.3, i % 2 ? '#1f6b45' : '#236f4c'); for (const o of scene.children.slice(t0)) g.add(o); }
}
const gate = (k) => YD.userData.gate.forEach(({ gt, s }) => { gt.rotation.y = s * 1.6 * k; });
const BRUSH = new THREE.Group(); pell.aR.el.add(BRUSH); BRUSH.position.set(0, -0.95, 0.1); BRUSH.add(at(rbox(0.3, 0.3, 1.2, '#c0392b', 0.1), 0, 0, 0.1), at(rbox(0.5, 0.2, 0.9, DARKWOOD, 0.06), 0, -0.2, 0.75)); for (let i = 0; i < 12; i++) BRUSH.add(at(rbox(0.06, 0.2, 0.06, '#f4efe2', 0.02), -0.18 + (i % 3) * 0.18, -0.38, 0.45 + Math.floor(i / 3) * 0.2));
// an old photo Pell holds: the first Biscuit and young Pell
const OLDPHOTO = new THREE.Group(); pell.aR.el.add(OLDPHOTO); OLDPHOTO.position.set(0, -1.05, 0.55); OLDPHOTO.rotation.set(-PI / 2, 0, PI); { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.36), (() => { const tx = photoTex(1984, { hat: false }); return new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: '#ffffff', emissiveIntensity: 0.45, side: THREE.DoubleSide, roughness: 0.7 }); })()); p.position.z = 0.02; OLDPHOTO.add(p); OLDPHOTO.add(at(rbox(1.22, 1.5, 0.03, '#f6f0e0', 0.02), 0, 0, 0)); }
// the knothole view: a dark ring around the frame (the inside of the fence board)
const HOLE = document.createElement('div'); HOLE.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:none;background:radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 0, rgba(0,0,0,0) 36%, rgba(58,36,18,0.96) 39%, #2a1a0c 46%, #120b05 70%)';
document.getElementById('stage').insertBefore(HOLE, document.getElementById('cap'));

// ---------- Mister Pell's porch: a rocking chair and the mayor's cushion ----------
const ROCK = new THREE.Group(); scene.add(ROCK); { const W0 = DARKWOOD; box(3.2, 0.2, 1.5, W0, 0, 0.4, -0.45, ROCK); box(3.2, 3.4, 0.26, W0, 0, 2.0, -1.28, ROCK); for (const s of [-1, 1]) { box(0.22, 0.32, 0.22, W0, s * 1.45, 0.16, 0.2, ROCK); box(0.22, 0.32, 0.22, W0, s * 1.45, 0.16, -1.1, ROCK); const r = box(0.22, 0.14, 2.6, W0, s * 1.45, 0.07, -0.45, ROCK); }
  box(3.0, 0.1, 1.4, { fab: 'knit', c: '#d9a441' }, 0, 0.55, -0.45, ROCK); }
const PCUSH = new THREE.Group(); scene.add(PCUSH); PCUSH.add(at(rbox(3.6, 0.5, 2.8, { fab: 'knit', c: '#c81e1e' }, 0.24), 0, 0.25, 0)); { const t = label('RETIRED MAYOR', 3.0, 0.4, { bg: '#ffd43b', fg: '#2b3f73' }); t.position.set(0, 0.25, 1.42); PCUSH.add(t); }
// a low coffee table in Milo's living room
const CTABLE = new THREE.Group(); scene.add(CTABLE); box(3.6, 0.24, 2.2, DARKWOOD, 0, 1.38, 0, CTABLE); for (const [dx, dz] of [[-1.55, -0.85], [1.55, -0.85], [-1.55, 0.85], [1.55, 0.85]]) box(0.24, 1.26, 0.24, DARKWOOD, dx, 0.63, dz, CTABLE);

const SEATP = new THREE.Group(); scene.add(SEATP); SEATP.add(at(rbox(2.4, 0.26, 1.4, { fab: 'knit', c: '#3f6fd1' }, 0.1), 0, 0.13, 0));                 // a folded blanket Pell sits on
// ---------- the ceremony: a lectern, the speech scroll, the board with nine collars ----------
const LECT = new THREE.Group(); scene.add(LECT); box(2.6, 4.0, 1.6, { fab: 'planks', c: '#5a3a22', bump: 1.2 }, 0, 2.0, 0, LECT); { const tp = box(3.0, 0.24, 2.0, { fab: 'planks', c: '#4a2e1a', bump: 1.2 }, 0, 4.1, 0.05, LECT); const s = label('MAYOR', 2.0, 0.6, { bg: '#2b3f73', fg: '#ffd43b' }); s.position.set(0, 2.9, 0.81); LECT.add(s); }
const SCROLL = new THREE.Group(); scene.add(SCROLL);                                                // the speech: a paper strip unrolled downward from a roll (k = how far)
const SCR = { roll: cyl(0.18, 1.5, M('#f3ead2'), 0, 0, 0, SCROLL, 16), strip: new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1), new THREE.MeshStandardMaterial({ map: canvasTex(256, 768, (g) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 256, 768); g.fillStyle = '#9aa0b4'; for (let y = 60; y < 760; y += 26) g.fillRect(24, y, 160 + ((y * 13) % 50), 9); g.fillStyle = '#2b3f73'; g.font = '900 30px Cap, sans-serif'; g.textAlign = 'center'; g.fillText('MY FELLOW', 128, 40); }), side: THREE.DoubleSide, roughness: 0.8 })) };
SCR.roll.rotation.z = PI / 2; SCROLL.add(SCR.strip);
function scrollK(k, bite = 0) { // k: unrolled length (0..3.2); bite: how much has been eaten from the bottom
  const L0 = Math.max(0.02, k - bite); SCR.strip.scale.y = L0; SCR.strip.position.y = -L0 / 2 - 0.15; SCR.strip.material.map.repeat.set(1, Math.min(1, L0 / 3.2)); SCR.strip.material.map.offset.set(0, 1 - Math.min(1, L0 / 3.2)); }
const NINEB = new THREE.Group(); scene.add(NINEB); { box(5.4, 3.4, 0.25, { fab: 'planks', c: '#2f4858', bump: 1.2 }, 0, 5.2, 0, NINEB); for (const s of [-1, 1]) { const l = box(0.22, 5.4, 0.22, DARKWOOD, s * 2.2, 2.7, -0.4, NINEB); l.rotation.x = 0.12; }
  const t = label('ALL NINE BISCUITS', 5.0, 0.6, { bg: '#2f4858', fg: '#ffd43b' }); t.position.set(0, 6.45, 0.14); NINEB.add(t);
  for (let i = 0; i < 9; i++) { const c = new THREE.Group(); c.position.set(-2.1 + i * 0.525, 5.3, 0.2); NINEB.add(c); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 18), M(['#e03131', '#2a74f0', '#2f9d55', '#ff8a1f', '#7443e0', '#e03131', '#22c7b8', '#ffd43b', '#c81e1e'][i])); ring.scale.y = 1.15; c.add(ring);
    const tag = cyl(0.15, 0.04, M('#ffd43b', { metalness: 0.7, roughness: 0.35 }), 0, -0.42, 0.02, c, 18); tag.rotation.x = PI / 2; const n = label(String(i + 1), 0.24, 0.24, { bg: '#ffd43b', fg: '#2b1d0e' }); n.position.set(0, -0.42, 0.05); c.add(n); } }

// ---------- Milo's living room extras: the dog book, a shoe, a sock, the homework ----------
const BOOK = new THREE.Group(); scene.add(BOOK); { const pg = canvasTex(512, 320, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#d8cbb0'; g.fillRect(254, 0, 4, 320); g.fillStyle = '#2b3f73'; g.textAlign = 'center'; g.font = '900 34px Cap, sans-serif'; g.fillText('HOW LONG', 128, 70); g.fillText('DO DOGS', 128, 110); g.fillText('LIVE?', 128, 150);
    g.fillStyle = '#c81e1e'; g.font = '900 46px Cap, sans-serif'; g.fillText('12-15', 384, 120); g.font = '900 34px Cap, sans-serif'; g.fillText('YEARS', 384, 165); g.fillStyle = '#a8672f'; g.beginPath(); g.roundRect(330, 200, 108, 80, 20); g.fill(); g.fillStyle = '#6b3d1a'; g.fillRect(318, 206, 22, 52); g.fillRect(428, 206, 22, 52); g.fillStyle = '#15151c'; g.beginPath(); g.arc(366, 232, 6, 0, 7); g.arc(402, 232, 6, 0, 7); g.fill(); g.fillStyle = '#9aa0b4'; for (let y = 190; y < 300; y += 22) g.fillRect(40, y, 170, 8); });
  const cv = box(3.4, 0.14, 2.2, '#2f6b4f', 0, 0.07, 0, BOOK); const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), new THREE.MeshStandardMaterial({ map: pg, roughness: 0.85 })); p.rotation.x = -PI / 2; p.position.y = 0.16; BOOK.add(p); }
const SHOE = new THREE.Group(); scene.add(SHOE); SHOE.add(at(rbox(0.9, 0.5, 1.7, '#f4f4f4', 0.18), 0, 0.3, 0), at(rbox(0.94, 0.14, 1.74, '#e9e9ee', 0.05), 0, 0.07, 0), at(rbox(0.92, 0.12, 0.7, '#ff8a1f', 0.04), 0, 0.4, 0.2));
const SOCK = new THREE.Group(); scene.add(SOCK); SOCK.add(at(rbox(0.5, 0.16, 1.4, { fab: 'stripes', c: '#ffffff', c2: '#2a74f0', n: 4 }, 0.06), 0, 0.08, 0), at(rbox(0.5, 0.16, 0.6, { fab: 'stripes', c: '#ffffff', c2: '#2a74f0', n: 4 }, 0.06), 0.25, 0.08, 0.85, 0, 0.9, 0));
const HOMEWORK = paper(canvasTex(300, 390, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 300, 390); g.fillStyle = '#2a74f0'; for (let y = 60; y < 390; y += 28) g.fillRect(0, y, 300, 2); g.fillStyle = '#c81e1e'; g.fillRect(36, 0, 3, 390); g.fillStyle = '#2b2d42'; g.font = '900 40px Cap, sans-serif'; g.fillText('HOMEWORK', 46, 46); g.font = '700 26px sans-serif'; for (let i = 0; i < 6; i++) g.fillText(`${i + 3} x ${i + 4} = ${(i + 3) * (i + 4)}`, 50, 100 + i * 46);
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(300, 210); for (let i = 0; i <= 10; i++) g.lineTo(300 - (i % 2 ? 70 : 40) - i * 4, 210 + i * 18); g.lineTo(300, 390); g.closePath(); g.fill(); }), 1.3);
HOMEWORK.userData.p.material.transparent = true; HOMEWORK.userData.p.material.alphaTest = 0.5;

// show only the far set the camera is in (each far set never sees the others)
const FARSETS = [[HALL, 560, 640], [YD, 720, 900]];
function setsFor() { const x = camera.position.x; for (const [g, a, b] of FARSETS) g.visible = x > a && x < b; }
const DYNP = [TOWNHALL, MCUSH, BOWL, DESK, ROCK, PCUSH, SEATP, CTABLE, LECT, SCROLL, NINEB, BOOK, SHOE, SOCK, HOMEWORK, OLDPHOTO, BRUSH, HALL, YD, ...DOGS.map(d => d.g), ...LEASH];
function propsReset() { [MCUSH, BOWL, DESK, ROCK, PCUSH, SEATP, CTABLE, LECT, SCROLL, NINEB, BOOK, SHOE, SOCK, HOMEWORK, OLDPHOTO, BRUSH].forEach(o => { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); });
  LAWD.visible = true; PAWSTAMP.visible = false; LAW1.visible = false; LAW1A.visible = false; LEASH.forEach(l => l.visible = false); dogsReset(); gate(0); HOLE.style.display = 'none'; PHAT.visible = true; PHAT.position.set(0, HEADTOP, 0); PHAT.rotation.set(0, 0, 0); }
