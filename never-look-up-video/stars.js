// ====================== NEVER LOOK UP: the hill, the telescope, the stars that make a face, the starlight, the star over the roof ======================
const NOCOLL = [];                                 // glows, star sprites, light pools: the collision checker skips them
const HX = -24, HZ = -100, HR = 40, HSY = 0.4, HY0 = -4;   // the hill behind Milo's house: a flattened dome, top at y = 12
const hillY = (x, z) => { const r2 = HR * HR - (x - HX) ** 2 - (z - HZ) ** 2; return r2 > 0 ? HY0 + HSY * Math.sqrt(r2) : 0; };
{ const t = canvasTex(512, 512, (g) => { g.fillStyle = '#2f7a46'; g.fillRect(0, 0, 512, 512); const r = rng(61); for (let i = 0; i < 9000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(170,240,150,0.18)' : 'rgba(0,40,10,0.2)'; g.fillRect(r() * 512, r() * 512, 2, 4); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10);
  const h = new THREE.Mesh(new THREE.SphereGeometry(HR, 72, 36, 0, TAU, 0, PI / 2), new THREE.MeshStandardMaterial({ map: t, color: '#ffffff', roughness: 1 })); h.scale.set(1, HSY, 1); h.position.set(HX, HY0, HZ); h.receiveShadow = true; scene.add(h);
  for (const [x, z, s] of [[HX - 30, HZ - 22, 1.6], [HX + 31, HZ - 18, 1.5], [HX - 36, HZ + 6, 1.3], [HX + 36, HZ + 10, 1.4], [HX - 18, HZ - 36, 1.8], [HX + 16, HZ - 38, 1.7]]) pine(x, z, s, '#195a3a');
  // a few rocks near the top, flat on the ground so they read from above
  for (const [dx, dz, s] of [[5.5, 2.5, 0.8], [-8, 4.5, 0.6], [2.5, -6.5, 0.7]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), M('#8d93a8', { flatShading: true, roughness: 1 })); m.scale.y = 0.55; m.position.set(HX + dx, hillY(HX + dx, HZ + dz) + 0.15, HZ + dz); m.castShadow = true; scene.add(m); } }

// ---------- painted windows: the top half of every front window is painted black ----------
const PAINT = M('#07080c', { roughness: 0.55 });
for (const h of [H_PELL, H_B, H_MILO, H_C]) for (const wx of [-17 / 2 + 3.3, 17 / 2 - 3.3]) box(2.9, 1.72, 0.03, PAINT, wx, 6.4 + 0.87, 6 + 0.295, h.g).castShadow = false;
box(10.9, 2.95, 0.04, PAINT, 404, 7.8, -8.55).castShadow = false;           // the living-room window too

// ---------- wide hats for the grown-ups ("as wide as umbrellas") ----------
function wideHat(c, col, band = '#1b1b22', w = 4.6) { const g = new THREE.Group(); const fm = { fab: 'fleece', c: col, bump: 1.2 };
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.12, 48), fabricMat(fm, 4, 4)); brim.position.y = 1.74; brim.castShadow = true; g.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.95, 0.62, 32), fabricMat(fm, 2, 1)); crown.position.y = 2.08; crown.castShadow = true; g.add(crown);
  const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.965, 0.975, 0.2, 32), M(band)); bd.position.y = 1.9; g.add(bd); c.neck.add(g); g.visible = false; return g; }
const HATS = { t1: wideHat(t1, '#6b4a2f', '#e3c88a'), t2: wideHat(t2, '#3b3f5c', '#d81b60'), mom: wideHat(mom, '#2b5f73', '#f4f1e8', 3.8), gran: wideHat(gran, '#4a3a5c', '#b06ad9', 4.2), pell: wideHat(walker, '#20222c', '#8a2f2f', 5.0) };
const t1Straw = t1.neck.children.filter(o => o.isMesh && o.position.y >= 1.59);          // t1's own straw hat, swapped for the wide one
function hats(on) { for (const k in HATS) HATS[k].visible = on; t1Straw.forEach(o => o.visible = !on); WK.straw.visible = !on; }

// ---------- Zara's telescope: a white tube on a tripod, with a birthday bow ----------
const TEL = new THREE.Group(); scene.add(TEL); const TELTUBE = new THREE.Group(); TELTUBE.position.y = 3.0; TEL.add(TELTUBE);
{ const wm = M('#f4f6fb', { roughness: 0.3 }), nm = M('#27496d', { roughness: 0.35 }), mm = M('#8d93a8', { metalness: 0.6, roughness: 0.35 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 10), mm); leg.position.set(Math.sin(a) * 0.62, 1.48, Math.cos(a) * 0.62); leg.rotation.set(Math.cos(a) * -0.42, 0, Math.sin(a) * 0.42); leg.castShadow = true; TEL.add(leg); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 16), mm); hub.position.y = 2.95; TEL.add(hub);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 3.0, 32), wm); tube.rotation.x = PI / 2; tube.position.z = 0.4; tube.castShadow = true; TELTUBE.add(tube);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.5, 32), nm); lens.rotation.x = PI / 2; lens.position.z = 1.9; TELTUBE.add(lens);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), M('#7fb2ff', { roughness: 0.05, metalness: 0.3, emissive: '#2a4f9e', emissiveIntensity: 0.4 })); glass.position.z = 2.16; TELTUBE.add(glass);
  const ep = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 16), nm); ep.rotation.x = PI / 2; ep.position.set(0, 0.24, -1.15); TELTUBE.add(ep);
  const fd = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 12), wm); fd.rotation.x = PI / 2; fd.position.set(0, 0.42, 0.9); TELTUBE.add(fd); }
const BOW = new THREE.Group(); TELTUBE.add(BOW); BOW.position.set(0, 0.37, 0.2);
{ const bm = M('#e03131', { roughness: 0.45 }); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 10, 20), bm); l.position.set(s * 0.2, 0.12, 0); l.rotation.set(0, PI / 2, s * 0.5); BOW.add(l); }
  const k = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), bm); k.position.y = 0.05; BOW.add(k); const rib = new THREE.Mesh(new THREE.TorusGeometry(0.375, 0.04, 8, 32), bm); rib.position.y = -0.37; rib.rotation.y = PI / 2; BOW.add(rib); }
// place the telescope: on ground height y, turned ry, tube pitched up by `tilt`
function telescope(x, z, ry, tilt = 0.5, y = null) { put(TEL, x, y ?? hillY(x, z), z, ry); TELTUBE.rotation.set(-tilt, 0, 0); }
const telEye = () => { TEL.updateMatrixWorld(true); return new THREE.Vector3(0, 0.24, -1.45).applyMatrix4(TELTUBE.matrixWorld); };
const telBody = () => { TEL.updateMatrixWorld(true); return new THREE.Vector3(0, 0, 0.2).applyMatrix4(TELTUBE.matrixWorld); };

// ---------- the stars ----------
const STARTEX = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 1, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, 'rgba(255,255,255,0.95)'); r.addColorStop(0.3, 'rgba(210,225,255,0.35)'); r.addColorStop(1, 'rgba(160,190,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const STARM = new THREE.SpriteMaterial({ map: STARTEX, transparent: true, depthWrite: false, fog: false, color: '#ffffff' });
const PUPM = new THREE.SpriteMaterial({ map: STARTEX, transparent: true, depthWrite: false, fog: false, color: '#fff6d8' });
// a sky full of small stars: a dome that travels with the camera
const SKYDOME = new THREE.Group(); scene.add(SKYDOME);
{ const n = 2600, pos = new Float32Array(n * 3), r = rng(91); for (let i = 0; i < n; i++) { const u = r(), v = 0.03 + r() * 0.97, th = u * TAU, ph = Math.acos(v); pos.set([Math.sin(ph) * Math.cos(th) * 900, Math.cos(ph) * 900, Math.sin(ph) * Math.sin(th) * 900], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pm = new THREE.PointsMaterial({ map: STARTEX, size: 7 * W / 1080, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false, color: '#dfe8ff', opacity: 0.9 });
  const p = new THREE.Points(g, pm); p.frustumCulled = false; SKYDOME.add(p); SKYDOME.userData.m = pm; }
// the face: stars laid out in its own plane (x right, y up, looking along +z), each with a scattered "book" position to start from
const FACE = new THREE.Group(); scene.add(FACE); const FSTARS = [];
{ const r = rng(17), add = (x, y, s = 1, pupil = 0) => { const sp = new THREE.Sprite(pupil ? PUPM : STARM); sp.userData = { fx: x, fy: y, bx: (r() - 0.5) * 260, by: (r() - 0.5) * 230, s, pupil }; FACE.add(sp); FSTARS.push(sp); NOCOLL.push(sp); return sp; };
  for (const ex of [-38, 38]) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; add(ex + Math.cos(a) * 17, 24 + Math.sin(a) * 15, 1 + (i % 3 === 0 ? 0.35 : 0)); }   // two big round groups
  for (let i = 0; i <= 18; i++) { const u = i / 18, x = lerp(-56, 56, u); add(x, -30 - 26 * Math.sin(u * PI), 1.05 + (i % 4 === 0 ? 0.35 : 0)); }                       // a long curve underneath
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU; add(Math.cos(a) * 96, 2 + Math.sin(a) * 104, 0.6); }                                                            // the faint edge of the face
  for (const ex of [-38, 38]) for (const [dx, dy, s] of [[0, 0, 2.6], [3.2, 1.8, 1.2], [-2.6, 2.2, 1.0]]) add(ex + dx, 24 + dy, s, 1); }                               // the eyes' bright pupils
// sky({at, look, yaw, size, form (0 scattered .. 1 face), k (brightness), pupil: [x, y] in -1..1}) : place the face in the sky for this frame
let SKYF = null;
function sky(o) { SKYF = o; }
function drawSky() { SKYDOME.position.copy(camera.position); if (!SKYF) { FACE.visible = false; return; } const o = SKYF; FACE.visible = true;
  FACE.position.set(...o.at); FACE.lookAt(...(o.look || [camera.position.x, camera.position.y, camera.position.z])); FACE.rotateY(o.yaw || 0); FACE.rotateZ(o.roll || 0); FACE.scale.setScalar(o.size || 1);
  const f = sm(clamp01(o.form ?? 1)), k = o.k ?? 1, [px, py] = o.pupil || [0, 0], tw = o.tw ?? 1;
  FSTARS.forEach((s, i) => { const u = s.userData; let x = lerp(u.bx, u.fx, f), y = lerp(u.by, u.fy, f); if (u.pupil) { x += px * 8 * f; y += py * 7 * f; }
    s.position.set(x, y, 0); const twk = 1 + 0.18 * tw * sin(_T * (2.3 + (i % 7) * 0.7) + i); s.scale.setScalar((u.pupil ? 4.2 : 5.2) * u.s * twk * (u.pupil ? lerp(0.4, 1, f) : 1)); });
  STARM.opacity = k; PUPM.opacity = k * clamp01(f * 1.4 - 0.2); }
// the starlight: a pale pool of light that slides over the ground where the face is looking
const SPOT = new THREE.SpotLight('#cfe0ff', 0, 260, 0.075, 0.85, 0.6); SPOT.castShadow = false; scene.add(SPOT, SPOT.target);
function starlight(x, y, z, k = 1, from = [0, 160, 40]) { SPOT.intensity = 70 * k; SPOT.position.set(x + from[0], y + from[1], z + from[2]); SPOT.target.position.set(x, y, z); }
// the one star that came down and stays over Milo's roof
const LOW = new THREE.Sprite(new THREE.SpriteMaterial({ map: STARTEX, transparent: true, depthWrite: false, fog: false, color: '#fff8e6' })); LOW.scale.setScalar(4.0); LOW.position.set(-24, 25.5, -26); scene.add(LOW); NOCOLL.push(LOW);
const LOWHALO = new THREE.Sprite(GLOW('rgba(230,240,255,0.55)', 'rgba(170,200,255,0.18)')); LOWHALO.scale.setScalar(9); LOWHALO.position.copy(LOW.position); scene.add(LOWHALO); NOCOLL.push(LOWHALO);
const LOWLIGHT = new THREE.PointLight('#d6e4ff', 0, 60, 1.1); LOWLIGHT.position.set(-24, 22, -24); scene.add(LOWLIGHT);
function lowStar(on, k = 1) { LOW.visible = LOWHALO.visible = on; LOW.material.opacity = k; LOWHALO.material.opacity = 0.9 * k; LOWLIGHT.intensity = on ? 40 * k : 0; }

// ---------- night moods ----------
const NIGHTSTOPS = [[0, '#040818'], [0.6, '#0d1b44'], [1, '#203a72']];
MOODS.moonless = { ...MOODS.night, sky: skyTex(NIGHTSTOPS, 0, false), fog: '#122045', far: 700, hs: '#6a83d0', hg: '#1c2436', hi: 1.25, sc: '#8fa9e8', si: 0.7, li: 2.4, ex: 1.05 }; CLOUDCOL.moonless = ['#26355e', 0.25];
MOODS.hill = { ...MOODS.moonless, sky: skyTex([[0, '#02040e'], [0.6, '#081236'], [1, '#18306a']], 0, false), fog: '#0d1838', far: 800, hs: '#6a83d0', hg: '#16202e', hi: 1.1, sc: '#a8bfff', si: 0.6 }; CLOUDCOL.hill = ['#1a2546', 0.15];
MOODS.eve = { ...MOODS.moonless, sky: skyTex([[0, '#0a1230'], [0.55, '#2a3a7a'], [0.85, '#c56a7a'], [1, '#f3a06b']], 0, false), fog: '#5a4a7a', hs: '#a99ae0', hg: '#2a2a3a', hi: 1.5, sc: '#ffb48a', si: 1.6, win: '#ffcf70', wi: 1.2 }; CLOUDCOL.eve = ['#b98aa0', 0.7];
MOODS.inside = { ...MOODS.inside, hs: '#f2ecff', hg: '#6a5e58', hi: 1.75, sc: '#fff2e4', si: 2.1, ex: 1.04 };
const FILL = new THREE.PointLight('#c9d6ff', 0, 40, 1.2); scene.add(FILL);              // a soft light that travels with the camera at night, so faces are never lost
let SKYDOME_ON = true;
function md(name) { mood(name); const night = name === 'moonless' || name === 'hill'; FILL.intensity = night ? 46 : (name === 'eve' ? 18 : 0); SKYDOME.visible = night; SKYDOME.userData.m.opacity = name === 'hill' ? 0.95 : 0.55; }

function mreset() { TEL.visible = false; BOW.visible = false; SKYF = null; SPOT.intensity = 0; lowStar(false); hats(false); }
// two-bone reach: the grip (gx, gy, gz in the forearm) goes to world point F. The elbow bends forward and never sharper than 0.8 rad
// (visual rule), so a point too close is met as near as the arm allows. The elbow points towards `pole` (body frame, x outwards for either
// arm, then up, forward), by default out and down, so the arm keeps clear of the body and the head.
const _rv = new THREE.Vector3(), _rf = new THREE.Vector3(), _rp = new THREE.Vector3(), _re = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x1 = new THREE.Vector3(), _x2 = new THREE.Vector3();
function reach(c, arm, F, grip = [0, -0.85, 0], pole = [0.8, -0.6, -0.1]) { const sh = arm.sh, body = sh.parent; body.updateWorldMatrix(true, false);
  _rf.copy(F); body.worldToLocal(_rf).sub(sh.position); const d = _rf.length(); const [gx, gy, gz] = grip;
  const v = (th) => _rv.set(gx, -1 + gy * Math.cos(th) + gz * Math.sin(th), -gy * Math.sin(th) + gz * Math.cos(th));
  let lo = 0, hi = 0.8; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (v(m).length() > d) lo = m; else hi = m; }
  const th = (lo + hi) / 2; arm.el.rotation.set(-th, 0, 0); v(th).normalize(); _rf.normalize();
  _re.set(_rv.x * _rv.y, -1 + _rv.y * _rv.y, _rv.z * _rv.y);
  _re.normalize(); _rp.set(pole[0] * Math.sign(sh.position.x), pole[1], pole[2]); _rp.addScaledVector(_rf, -_rp.dot(_rf)).normalize();
  _m1.makeBasis(_rv, _re, _x1.crossVectors(_rv, _re)); _m2.makeBasis(_rf, _rp, _x2.crossVectors(_rf, _rp)); _m2.multiply(_m1.transpose()); sh.quaternion.setFromRotationMatrix(_m2); }
// ---------- the town's own sign about the rule ----------
{ const g = sign('AFTER DARK\nEYES DOWN', 4.4, 2.6, { fg: '#1b2a6b' }); g.position.set(-44, 6.4, -10.1); scene.add(g); cyl(0.14, 7.8, '#8d93a8', -44, 3.9, -10.32, scene, 8); }
H_PELL.sign.visible = false; { const g = sign('EYES\nDOWN', 2.3, 1.5, { fg: '#1b2a6b' }); g.position.set(1.75, 4.9, 0.24); H_PELL.door.add(g); }
