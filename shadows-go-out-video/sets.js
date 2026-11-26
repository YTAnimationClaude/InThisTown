// ====================== YOUR SHADOW GOES OUT: this story's sets ======================
// ---------- moods: evening at six, a moonlit night (the moon is a real object in the east, never painted on the sky), morning ----------
function starTex(stops, stars) { return canvasTex(512, 1024, (g) => { const gr = g.createLinearGradient(0, 0, 0, 1024); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024); const r = rng(9);
  for (let i = 0; i < stars; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = 1 + r() * 2.2; g.fillRect(r() * 512, r() * 640, s, s); } }); }
MOODS.eve = { ...MOODS.dusk, si: 2.2, hi: 1.15, li: 1.6, wi: 1.3 }; CLOUDCOL.eve = CLOUDCOL.dusk;
MOODS.nite = { ...MOODS.night, sky: starTex([[0, '#050a1f'], [0.6, '#0f1f4a'], [1, '#2a4a8a']], 320), hs: '#8fa8e8', hi: 1.6, si: 1.7, sc: '#c4d4ff', ex: 1.1 }; CLOUDCOL.nite = CLOUDCOL.night;
MOODS.hill = { ...MOODS.nite, fog: '#1a2c58', far: 420, hi: 1.5, si: 1.6 };
const FILL = new THREE.PointLight('#c8d8ff', 0, 40, 1.2); scene.add(FILL);  // moonlight on the kids' faces at the rocks
CLOUDCOL.hill = CLOUDCOL.night;
MOODS.morn = { ...MOODS.dawn, si: 3.2, hi: 1.8 }; CLOUDCOL.morn = CLOUDCOL.dawn;
MOODS.sunroom = { ...MOODS.day, hs: '#ffeed8', hi: 1.25, si: 4.6, ex: 1.04 }; CLOUDCOL.sunroom = CLOUDCOL.day;
MOODS.lamps = { ...MOODS.inside, hi: 2.3, ex: 1.15 }; CLOUDCOL.lamps = CLOUDCOL.inside;
const MOON = new THREE.Group(); scene.add(MOON); MOON.position.set(560, 95, -40);
{ const halo = new THREE.Sprite(GLOW('rgba(220,232,255,0.9)', 'rgba(150,180,255,0.25)')); halo.scale.setScalar(260); MOON.add(halo);
  const disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.fillStyle = 'rgba(170,185,215,0.55)';
    for (const [x, y, r] of [[96, 100, 22], [160, 150, 28], [120, 176, 14], [170, 84, 12], [78, 158, 10]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }), fog: false, depthWrite: false }));
  disc.scale.setScalar(96); MOON.add(disc); }
const NIGHTS = new Set(['nite', 'hill']);
// every shot sets its mood through md(): the moon only rises at night
function md(name, flash = 0) { mood(name, flash); MOON.visible = NIGHTS.has(name); FILL.intensity = 0; if (NIGHTS.has(name)) clockAt(21 * 60 + 12); }

// ---------- the street clock outside Milo's house (its minute hand moves) ----------
const CLOCK = { x: -13, z: -6.85, y: 9.6 };
const clockHands = [];
{ const g = new THREE.Group(); g.position.set(CLOCK.x, 0.3, CLOCK.z); scene.add(g); cyl(0.24, 0.7, '#2b2d42', 0, 0.35, 0, g, 12); cyl(0.16, 8.6, '#2b2d42', 0, 4.6, 0, g, 12);
  const faceT = canvasTex(512, 512, (c) => { c.fillStyle = '#fffdf2'; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.fillStyle = '#1b1b22'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 64px Cap, sans-serif';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; c.fillText(String(i), 256 + Math.sin(a) * 190, 256 - Math.cos(a) * 190); } for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r0 = i % 5 ? 232 : 222; c.fillRect(256 + Math.sin(a) * r0 - 3, 256 - Math.cos(a) * r0 - 3, 6, 6); } });
  for (const s of [1, -1]) { const f = new THREE.Group(); f.position.set(0, CLOCK.y - 0.3, 0); f.rotation.y = s > 0 ? 0 : PI; g.add(f);
    cyl(1.75, 0.5, '#2b2d42', 0, 0, 0, f, 32).rotation.x = PI / 2; const ring = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.14, 8, 32), M('#d9a441', { metalness: 0.7, roughness: 0.3 })); ring.position.z = 0.28; f.add(ring);
    const fc = new THREE.Mesh(new THREE.CircleGeometry(1.55, 40), new THREE.MeshStandardMaterial({ map: faceT, roughness: 0.6, emissive: '#fff3c4', emissiveIntensity: 0.05, emissiveMap: faceT })); fc.position.z = 0.26; f.add(fc);
    const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = mh.position.z = 0.3; f.add(hh, mh); box(0.16, 0.85, 0.05, '#1b1b22', 0, 0.38, 0, hh); box(0.11, 1.25, 0.05, '#1b1b22', 0, 0.58, 0.04, mh);
    const pin = cyl(0.12, 0.1, '#d9a441', 0, 0, 0.36, f, 12); pin.rotation.x = PI / 2; clockHands.push({ hh, mh, s, fc }); } }
// time in minutes past midnight
function clockAt(min) { for (const c of clockHands) { c.mh.rotation.z = -c.s * (min % 60) / 60 * TAU; c.hh.rotation.z = -c.s * (min / 60 % 12) / 12 * TAU; } }

// ---------- the hill at the end of the road (a plateau, top at y = 9) ----------
const HILL = { x: 262, z: -20, top: 9, r: 33.5 };
const HILLM = M('#3a8f47', { roughness: 0.95 });
{ const t = canvasTex(1024, 1024, (g) => { g.fillStyle = '#3f9a4b'; g.fillRect(0, 0, 1024, 1024); const r = rng(61); for (let i = 0; i < 200; i++) { const x = r() * 1024, y = r() * 1024, s = 30 + r() * 120; const gr = g.createRadialGradient(x, y, 2, x, y, s); const c = r() > 0.5 ? '90,190,90' : '25,105,45'; gr.addColorStop(0, `rgba(${c},0.35)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
    for (let i = 0; i < 24000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(200,255,160,0.14)' : 'rgba(0,50,10,0.16)'; g.fillRect(r() * 1024, r() * 1024, 2, 4); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3); HILLM.map = t; HILLM.color.set('#ffffff'); }
const HILLS = [];
{ const m = new THREE.Mesh(new THREE.CylinderGeometry(HILL.r + 0.5, 74, HILL.top, 72, 1, false), HILLM); m.position.set(HILL.x, HILL.top / 2 - 0.02, HILL.z); m.receiveShadow = true; scene.add(m); HILLS.push(m);
  const tt = HILLM.map.clone(); tt.repeat.set(4, 4); tt.needsUpdate = true; const top = new THREE.Mesh(new THREE.CircleGeometry(HILL.r + 0.6, 72), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.95 })); top.rotation.x = -PI / 2; top.position.set(HILL.x, HILL.top + 0.01, HILL.z); top.receiveShadow = true; scene.add(top); HILLS.push(top);
  const r = rng(71); for (let i = 0; i < 26; i++) { const a = -PI * 0.62 + i / 25 * PI * 1.24 + (r() - 0.5) * 0.06, rr = 72 + r() * 8; const x = Math.min(297, HILL.x + Math.cos(a) * rr), z = HILL.z + Math.sin(a) * rr; pine(x, z, 1.5 + r() * 0.6, r() > 0.5 ? '#1f6b45' : '#195a3a'); } }
const hillY = (x, z) => { const d = Math.hypot(x - HILL.x, z - HILL.z); return d <= HILL.r ? HILL.top : d >= 74 ? 0 : HILL.top * (74 - d) / (74 - HILL.r); };
// rocks at the west rim the kids hide behind
const ROCKS = [[236.2, -24.8, 3.0, 2.6, 2.6], [236.4, -29.6, 2.4, 2.0, 2.2], [235.4, -20.2, 2.0, 1.5, 1.8]].map(([x, z, w, h, d], i) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), M(i % 2 ? '#6d7487' : '#7c8396', { flatShading: true, roughness: 0.9 })); m.scale.set(w, h, d); m.position.set(x, HILL.top + h * 0.45, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; });
// a hand-painted sign at the foot of the road
{ const g = new THREE.Group(); g.position.set(176, 0.3, -9.4); scene.add(g); box(0.3, 4.6, 0.3, WOOD, 0, 2.3, 0, g); const s = sign('HILL →', 3.4, 1.2, { fg: '#1b1b22' }); s.position.set(0.6, 4.0, 0.2); g.add(s); }

// ---------- far silhouettes for the crowd on the hill (cheap flat cut-outs, always turned to the camera) ----------
function silTex(kind) { return canvasTex(128, 300, (g) => { g.fillStyle = '#000'; const R = (x, y, w, h) => g.fillRect(x, y, w, h);
  R(40, 40, 48, 44); R(30, 88, 68, 88); R(12, 92, 18, 82); R(98, 92, 18, 82); R(34, 176, 28, 112); R(66, 176, 28, 112);
  if (kind === 1) { R(24, 26, 80, 10); R(40, 8, 48, 22); } if (kind === 2) { R(50, 22, 28, 22); R(36, 40, 10, 40); R(82, 40, 10, 40); } }); }
const SILM = [0, 1, 2].map(k => new THREE.MeshBasicMaterial({ map: silTex(k), alphaTest: 0.5, side: THREE.DoubleSide, color: '#000000' }));
const SILN = 64, SILS = SILM.map(m => { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.3, 5.4), m, SILN); im.frustumCulled = false; im.visible = false; scene.add(im); return im; });
const silSeed = SILS.map((_, k) => Array.from({ length: SILN }, (_, i) => { const r = rng(k * 977 + i * 13 + 3); let a, d; do { a = r() * TAU; d = Math.sqrt(r()) * (HILL.r - 2.5); } while (HILL.x + Math.cos(a) * d < 258); return { x: HILL.x + Math.cos(a) * d, z: HILL.z + Math.sin(a) * d, ph: r() * TAU, sp: 0.6 + r() * 0.8, sc: 0.9 + r() * 0.22, dir: r() * TAU, amp: 1 + r() * 3 }; }));
// still: 0 = moving, 1 = frozen. line: optional, put them in a line up the slope instead
let crowdReq = null; function crowd(t, still = 0, line = false) { crowdReq = [t, still, line]; }
function crowdDraw(t, still = 0, line = false) { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = camera.position;
  SILS.forEach((im, k) => { im.visible = true; silSeed[k].forEach((s, i) => { let x, z, y;
    if (line) { if (k > 0 || i >= 14) { im.setMatrixAt(i, m.makeScale(0, 0, 0)); return; } const u = (i / 14 + t * 0.02) % 1; x = 190 + u * 40; z = -9 - u * 6.5 + (i % 2) * 1.2; y = hillY(x, z); }
    else { const w = (1 - still) * s.amp * sin(t * 0.5 * s.sp + s.ph); x = s.x + Math.cos(s.dir) * w; z = s.z + Math.sin(s.dir) * w; y = HILL.top; }
    if (Math.hypot(x - c.x, z - c.z) < 9) { im.setMatrixAt(i, m.makeScale(0, 0, 0)); return; }
    const bob = line || !still ? Math.abs(sin(t * 5 * s.sp + s.ph)) * 0.12 : 0; e.set(0, Math.atan2(c.x - x, c.z - z), 0); q.setFromEuler(e); m.compose(new THREE.Vector3(x, y + 2.7 * s.sc + bob, z), q, new THREE.Vector3(s.sc, s.sc, 1)); im.setMatrixAt(i, m); }); im.instanceMatrix.needsUpdate = true; }); }

// ---------- Milo's bedroom (far off at x = 640): every lamp switched on ----------
const BR = { x: 640, z: 0 };
const BRL = [];
{ const X = BR.x, Z = BR.z, wallp = { fab: 'stripes', c: '#8fb8e0', c2: '#84aed8', n: 1, ratio: 0.5 };
  box(22, 0.4, 22, { fab: 'planks', c: '#b98a5a', bump: 1.5 }, X, -0.2, Z); box(22, 16, 0.6, wallp, X, 8, Z - 11); box(0.6, 16, 22, wallp, X - 11, 8, Z); box(0.6, 16, 22, wallp, X + 11, 8, Z); box(22.6, 0.6, 22.6, '#f4f1e8', X, 16.2, Z);
  // the bed against the back wall: headboard, frame, mattress (top y = 2.6), pillow
  box(7.4, 5.2, 0.5, { fab: 'planks', c: '#3f66b8', bump: 1.2 }, X, 2.6, Z - 10.4); box(7.4, 1.6, 10.6, { fab: 'planks', c: '#3f66b8', bump: 1.2 }, X, 0.8, Z - 4.9); rb(7.0, 1.0, 10.2, '#f4f1e8', X, 2.1, Z - 4.9, scene, 0.3);
  rb(4.4, 0.42, 1.8, '#ffffff', X, 2.81, Z - 8.85, scene, 0.2);
  // window with curtains drawn, a poster, a rug
  box(6, 5, 0.3, WHITE, X + 6, 9, Z - 10.6); box(6.8, 0.4, 0.5, DARKWOOD, X + 6, 11.8, Z - 10.4); for (const s of [-1, 1]) rb(3.3, 5.6, 0.3, { fab: 'stripes', c: '#ff8a1f', c2: '#f07a12', n: 5 }, X + 6 + s * 1.55, 8.9, Z - 10.1, scene, 0.1);
  { const p = label('SPACE\nCAMP', 3.2, 4.2, { bg: '#1b2a5c', fg: '#ffd43b' }); p.position.set(X - 6, 9.5, Z - 10.68); scene.add(p); box(3.5, 4.5, 0.08, DARKWOOD, X - 6, 9.5, Z - 10.74).castShadow = false; }
  const rug = new THREE.Mesh(new THREE.CircleGeometry(4, 40), M('#ff6f91', { roughness: 0.95 })); rug.rotation.x = -PI / 2; rug.position.set(X + 3, 0.03, Z + 3); scene.add(rug);
  // the lamps: bedside, desk, floor, a ceiling light, a night light
  const glow = (c) => M(c, { emissive: c, emissiveIntensity: 1.6, roughness: 0.4 });
  box(2.2, 2.6, 2.2, DARKWOOD, X - 5.2, 1.3, Z - 9.2); cyl(0.5, 0.25, '#2b2d42', X - 5.2, 2.72, Z - 9.2, scene, 14); cyl(0.12, 1.6, '#2b2d42', X - 5.2, 3.6, Z - 9.2, scene, 8); cyl(0.6, 1.1, glow('#ffe08a'), X - 5.2, 4.7, Z - 9.2, scene, 16, 1.0);
  box(4.4, 0.3, 2.4, DARKWOOD, X + 7.6, 3.4, Z - 4); for (const [dx, dz] of [[-2, -1], [2, -1], [-2, 1], [2, 1]]) box(0.25, 3.25, 0.25, DARKWOOD, X + 7.6 + dx, 1.62, Z - 4 + dz); cyl(0.4, 0.2, '#e03131', X + 8.6, 3.65, Z - 4.4, scene, 12);
  const arm = box(0.14, 1.8, 0.14, '#e03131', X + 8.6, 4.5, Z - 4.4); arm.rotation.z = 0.3; cyl(0.25, 0.7, glow('#fff3b0'), X + 8.1, 5.4, Z - 4.4, scene, 12, 0.55);
  cyl(0.6, 0.2, '#2b2d42', X + 8.6, 0.1, Z + 5.5, scene, 14); cyl(0.12, 7, '#2b2d42', X + 8.6, 3.6, Z + 5.5, scene, 8); cyl(1.0, 1.4, glow('#ffd9a0'), X + 8.6, 7.6, Z + 5.5, scene, 18, 0.65);
  cyl(1.4, 0.5, glow('#fffdf2'), X, 15.6, Z - 2, scene, 24); rb(0.6, 0.6, 0.3, glow('#9fe8ff'), X - 10.5, 1.4, Z + 2, scene, 0.15);
  for (const [x, y, z, i] of [[X - 5.2, 4.6, Z - 7.6, 30], [X + 8, 5.2, Z - 3.4, 22], [X + 7.6, 7.3, Z + 4.6, 34], [X, 13.5, Z - 1, 40]]) { const l = new THREE.PointLight('#ffd9a0', 0, 40, 1.5); l.position.set(x, y, z); l.userData.i = i; scene.add(l); BRL.push(l); } }
// the blanket: a raised quilt over the sleeper, with sides down to the mattress
const QUILT = new THREE.Group(); scene.add(QUILT);
{ const Q = { fab: 'plaid', c: '#2f9d55', d: '#1d6b3a', l: '#bff3c9', n: 3 }; QUILT.add(at(rbox(5.6, 0.28, 6.4, Q, 0.12), 0, 0, 0), at(rbox(0.26, 1.5, 6.4, Q, 0.1), -2.75, -0.7, 0), at(rbox(0.26, 1.5, 6.4, Q, 0.1), 2.75, -0.7, 0), at(rbox(5.6, 1.5, 0.26, Q, 0.1), 0, -0.7, 3.1)); }
function bedroom(on) { BRL.forEach(l => l.intensity = on ? l.userData.i : 0); }

// ---------- the school's front wall and gate (wall face at z = -11.4) ----------
const SWZ = -11.4;
{ const PL = { fab: 'concrete', c: '#efe3c8', bump: 1 }, CAP = { fab: 'brick', c: '#b5523b', bump: 2 };
  for (const [xa, xb] of [[58, 80.2], [87.8, 99]]) { box(xb - xa, 8.2, 0.8, PL, (xa + xb) / 2, 4.1, SWZ - 0.4); box(xb - xa + 0.3, 0.5, 1.1, CAP, (xa + xb) / 2, 8.45, SWZ - 0.4); }
  for (const x of [79.4, 88.6]) { box(1.6, 10.2, 1.6, CAP, x, 5.1, SWZ - 0.4); box(2.0, 0.5, 2.0, '#d7dbe6', x, 10.45, SWZ - 0.4); const b = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 10), M('#d7dbe6')); b.position.set(x, 11.2, SWZ - 0.4); scene.add(b); }
  const arch = label('SCHOOL', 7.6, 1.3, { bg: '#2a74f0', fg: '#ffffff' }); arch.position.set(84, 10.6, SWZ + 0.02); scene.add(arch); box(7.8, 1.5, 0.3, '#1b4fb8', 84, 10.6, SWZ - 0.2);
  for (const s of [-1, 1]) { const gate = new THREE.Group(); gate.position.set(84 + s * 3.6, 0.2, SWZ - 0.6); gate.rotation.y = -s * 1.35; scene.add(gate);
    for (let k = 0; k < 6; k++) box(0.12, 4.6, 0.12, '#2b2d42', -s * (0.3 + k * 0.62), 2.4, 0, gate); for (const y of [0.4, 4.4]) box(3.6, 0.16, 0.12, '#2b2d42', -s * 1.85, y, 0, gate); } }
const DYNP = [POUF, ...CURT, QUILT];
[mail, gran, milo, zara, dash, mom].forEach(registerColliders);
// the porch lamp really lights the front yard in the evening (the fake shadows on the lawn fall away from it)
const PORCHL = new THREE.PointLight('#ffd9a0', 0, 34, 1.4); PORCHL.position.set(-21.4, 6.0, -18.6); scene.add(PORCHL);
