// ====================== PULL UP THE MOON: the backyard, the rope, the hook in the sky, the hill and the moon ======================
const MXH = -24;                                   // Milo's house (Grandma lives with us)
const RX = MXH, RY = 3.2, PZ = -60;                // the pulling rope runs along z at x = RX, height RY, from the pulley post at z = PZ towards the house
const HOOK = new THREE.Vector3(RX, 136, -204);     // the hook in the sky the rope runs over
const MOONZ = -222, MOONR = 16, MOON_DOWN = -14, MOON_PEEK = 13.5, MOON_UP = 70;
const NOCOLL = [];                                 // ropes and glows: the collision checker skips them (hands grip the rope on purpose)

const GWIN = M('#ffcf70', { roughness: 0.12, emissive: '#ffcf70', emissiveIntensity: 1.6 });
// ---------- the backyard behind Milo's house: deck, back door, back windows, porch light ----------
{ const g = new THREE.Group(); g.position.set(MXH, 0, -26); scene.add(g); const bz = -6;                     // back wall at z = -32
  box(9.4, 0.5, 4.2, WOOD, 0, 0.95, bz - 2.0, g);                                                           // deck, top at 1.2
  for (const [i, yy] of [[0, 0.7], [1, 0.3]]) box(4.2, 0.4, 1, { fab: 'concrete', c: '#b9bcc6' }, 0, yy - 0.2 * 0 , bz - 4.6 - i * 0.9, g);
  for (const s of [-1, 1]) { box(0.3, 1.4, 0.3, WHITE, s * 4.4, 1.9, bz - 3.9, g); }
  box(9.0, 0.16, 0.12, WHITE, 0, 2.5, bz - 3.95, g); box(0.12, 0.16, 3.8, WHITE, -4.4, 2.5, bz - 2.0, g); box(0.12, 0.16, 3.8, WHITE, 4.4, 2.5, bz - 2.0, g);
  const bd = box(3.4, 6.4, 0.3, { fab: 'planks', c: '#ff8a1f', bump: 1.2 }, 0, 1.2 + 3.2, bz - 0.2, g);     // back door
  box(4.2, 0.45, 0.5, WHITE, 0, 7.75, bz - 0.2, g); for (const s of [-1, 1]) box(0.4, 6.6, 0.5, WHITE, s * 1.9, 4.5, bz - 0.2, g);
  rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), -1.2, 4.3, bz - 0.45, g, 0.12);
  for (const wx of [-5.4, 5.4]) { const wy = 6.4; box(3.5, 4.1, 0.3, WHITE, wx, wy, bz - 0.1, g); box(2.9, 3.5, 0.2, wx < 0 ? GWIN : WIN, wx, wy, bz - 0.22, g); box(0.16, 3.5, 0.24, WHITE, wx, wy, bz - 0.26, g); box(2.9, 0.16, 0.24, WHITE, wx, wy, bz - 0.26, g);
    for (const s of [-1, 1]) box(1.0, 4.1, 0.18, { fab: 'planks', c: '#3f66b8', bump: 1.5 }, wx + s * 2.35, wy, bz - 0.06, g); }
  rb(0.5, 0.7, 0.5, LAMP, 2.6, 6.2, bz - 0.35, g, 0.12); }
// back walls of the neighbours seen from the backyard: windows and a door each
function backSide(x, w, h, col, door) { const g = new THREE.Group(); g.position.set(x, 0, -32); scene.add(g);
  for (const wx of [-w / 2 + 3.3, w / 2 - 3.3]) { box(3.5, 4.1, 0.3, WHITE, wx, h * 0.58 + 0.6, -0.1, g); box(2.9, 3.5, 0.2, WIN, wx, h * 0.58 + 0.6, -0.22, g); box(0.16, 3.5, 0.24, WHITE, wx, h * 0.58 + 0.6, -0.26, g); }
  box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 0.8 + 3.2, -0.2, g); box(4.2, 0.45, 0.5, WHITE, 0, 7.35, -0.2, g); box(4.4, 0.4, 2.4, { fab: 'concrete', c: '#b9bcc6' }, 0, 0.4, -1.4, g); return g; }
backSide(-74, 17, 10, '#3f7d5a'); backSide(-50, 17, 10, '#f4f1e8');
{ const g = backSide(6, 18, 11, '#6b3f22'); } { const g = backSide(30, 16, 11, '#d9a441'); }
// a garden fence between the yards, and a few bushes
{ const sp = []; const fn = (x0, x1, z) => { for (let x = x0; x <= x1; x += 0.7) sp.push([x, z]); box(x1 - x0, 0.16, 0.12, WHITE, (x0 + x1) / 2, 1.5, z - 0.08); box(x1 - x0, 0.16, 0.12, WHITE, (x0 + x1) / 2, 0.7, z - 0.08); };
  fn(-62.5, -36.6, -36.2); fn(-11.4, 2, -36.2); const m = new THREE.Matrix4(), ps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 1.9, 0.1), M('#f4f1e8', { roughness: 0.8 }), sp.length); ps.castShadow = true;
  sp.forEach(([x, z], i) => { m.makeTranslation(x, 0.95, z); ps.setMatrixAt(i, m); }); scene.add(ps); }
bush(MXH - 8, -66, 1.2); bush(MXH + 9, -64, 1.0, '#2a8a52');

// ---------- the pulley post at the end of the yard, and Grandma's other rope ----------
const POST = new THREE.Group(); POST.position.set(RX, 0, PZ); scene.add(POST);
box(1.3, 1.9, 1.3, DARKWOOD, 0, 0.95, 0, POST); box(1.6, 0.3, 1.6, DARKWOOD, 0, 1.95, 0, POST);
for (const s of [-1, 1]) box(0.18, 3.0, 1.3, DARKWOOD, s * 0.44, 3.55, 0, POST); box(1.06, 0.3, 1.3, DARKWOOD, 0, 5.2, 0, POST);
const WR = 0.72, WHEEL = new THREE.Group(); WHEEL.position.set(0, RY + WR, 0); POST.add(WHEEL);                      // the rope runs under the wheel and up to the hook
{ const w = cyl(0.72, 0.4, M('#8d93a8', { metalness: 0.6, roughness: 0.35 }), 0, 0, 0, WHEEL, 28); w.rotation.z = PI / 2; const ax = cyl(0.12, 1.2, '#2b2d42', 0, 0, 0, WHEEL, 10); ax.rotation.z = PI / 2;
  for (let k = 0; k < 4; k++) { const sp = box(0.44, 0.1, 1.2, '#5b6478', 0, 0, 0, WHEEL); sp.rotation.x = k * PI / 4; } }
const GX = RX - 5, GZ = PZ + 0.5;                                                    // the golden rope: tied to its own small post, nobody talks about it
box(0.9, 2.4, 0.9, DARKWOOD, GX, 1.2, GZ); { const r = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 10, 24), M('#d9a441', { metalness: 0.7, roughness: 0.3 })); r.position.set(GX, 2.75, GZ); r.rotation.y = PI / 2; scene.add(r); }
const GOLDM = M('#f2b81f', { roughness: 0.55, emissive: '#7a4a00', emissiveIntensity: 0.25 });
for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.75 - k * 0.04, 0.12, 8, 28), GOLDM); t.rotation.x = PI / 2; t.position.set(GX - 1.4, 0.12 + k * 0.22, GZ + 0.6); t.castShadow = true; scene.add(t); NOCOLL.push(t); }
const GOLD_TOP = new THREE.Vector3(GX, 2.75, GZ), GOLD_SKY = new THREE.Vector3(GX - 175, 165, GZ - 150);

// ---------- ropes: polylines of cylinders with a twisted texture that scrolls when the rope moves ----------
const ROPET = canvasTex(64, 256, (g) => { g.fillStyle = '#e2cc95'; g.fillRect(0, 0, 64, 256); for (let k = -2; k < 10; k++) { g.fillStyle = k % 2 ? '#c9ad6e' : '#f0dfb0'; g.beginPath(); g.moveTo(0, k * 32); g.lineTo(64, k * 32 + 40); g.lineTo(64, k * 32 + 56); g.lineTo(0, k * 32 + 16); g.fill(); } });
ROPET.wrapS = ROPET.wrapT = THREE.RepeatWrapping;
function ropePool(n, r, mat) { return Array.from({ length: n }, () => { const t = mat.map ? mat.map.clone() : null; if (t) t.needsUpdate = true; const mm = mat.clone(); if (t) mm.map = t;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10, 1, true), mm); m.castShadow = true; m.visible = false; scene.add(m); NOCOLL.push(m);
  const j = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat); j.visible = false; scene.add(j); NOCOLL.push(j); return { m, j }; }); }
const ROPEM = M('#e2cc95', { roughness: 0.9, map: ROPET });
const RP = ropePool(40, 0.13, ROPEM), GP = ropePool(4, 0.1, GOLDM);
const _ra = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
// draw a polyline; `shift` (world units) slides the twist along it, so a pulled rope is seen to move
function drawPoly(pool, pts, shift = 0) { let acc = 0; pool.forEach((p, i) => { const a = pts[i], b = pts[i + 1]; p.m.visible = p.j.visible = !!(a && b); if (!(a && b)) return;
  _ra.subVectors(b, a); const len = _ra.length(); p.m.position.copy(a).addScaledVector(_ra, 0.5); p.m.scale.set(1, len, 1); p.m.quaternion.setFromUnitVectors(_up, _ra.normalize());
  if (p.m.material.map) { p.m.material.map.repeat.set(1, len / 0.9); p.m.material.map.offset.set(0, -(acc - shift) / 0.9); } acc += len; p.j.position.copy(b); p.j.visible = i < pts.length - 2; }); }

const COIL = new THREE.Group(); scene.add(COIL); for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.95 - (k % 2) * 0.08, 0.14, 8, 30), M('#d9c08a', { roughness: 0.9 })); t.rotation.x = PI / 2; t.position.y = 0.14 + k * 0.24; t.castShadow = true; COIL.add(t); NOCOLL.push(t); }
// ---------- the hook in the sky ----------
const HOOKG = new THREE.Group(); HOOKG.position.copy(HOOK); scene.add(HOOKG);
{ const im = M('#5b6478', { metalness: 0.8, roughness: 0.3, emissive: '#2c3a63', emissiveIntensity: 0.6, fog: false });
  const arc = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.9, 14, 40, PI * 1.25), im); arc.rotation.set(0, PI / 2, PI * 1.12); arc.position.y = -2.2; HOOKG.add(arc);
  const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 9, 14), im); shank.position.set(0, 5.4, -4.2); HOOKG.add(shank);
  const eye = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.6, 10, 24), im); eye.position.set(0, 11.2, -4.2); eye.rotation.y = PI / 2; HOOKG.add(eye);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 160, 8), im); chain.position.set(0, 92, -4.2); HOOKG.add(chain);
  const gl = new THREE.Sprite(GLOW('rgba(220,235,255,0.9)', 'rgba(140,170,255,0.25)')); gl.scale.setScalar(16); gl.position.set(0, 2, 2); HOOKG.add(gl); }
const HOOK_IN = new THREE.Vector3(RX, HOOK.y - 6.0, HOOK.z + 0.0);                     // where the rope rests in the hook's bend

// ---------- the hill the moon sleeps behind ----------
{ const hm = M('#2f7a46', { roughness: 1, flatShading: true }); const h = new THREE.Mesh(new THREE.SphereGeometry(46, 40, 20), hm); h.scale.set(1.5, 0.42, 1); h.position.set(RX, -2, -158); h.receiveShadow = true; scene.add(h);
  for (const [x, z, s] of [[-60, -150, 1.6], [-50, -142, 1.3], [8, -146, 1.5], [18, -152, 1.8], [-40, -128, 1.2], [-6, -125, 1.1]]) pine(x, z, s, '#195a3a'); }

// ---------- the moon ----------
const MOONT = canvasTex(1024, 512, (g) => { g.fillStyle = '#f3efd8'; g.fillRect(0, 0, 1024, 512); const r = rng(77);
  for (let i = 0; i < 70; i++) { const x = r() * 1024, y = 60 + r() * 392, s = 8 + r() * 46; const gr = g.createRadialGradient(x, y, s * 0.2, x, y, s); gr.addColorStop(0, 'rgba(170,165,150,0.75)'); gr.addColorStop(0.8, 'rgba(190,185,170,0.5)'); gr.addColorStop(1, 'rgba(255,255,240,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, s * 1.4, s, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(160,160,150,0.35)'; g.beginPath(); g.ellipse(r() * 1024, 120 + r() * 260, 90 + r() * 80, 50 + r() * 40, r(), 0, 7); g.fill(); } });
MOONT.wrapS = THREE.RepeatWrapping;
const MOONM = new THREE.MeshStandardMaterial({ color: '#fffbea', map: MOONT, emissive: '#fff6d6', emissiveMap: MOONT, emissiveIntensity: 1.05, roughness: 1, fog: false });
const MOON = new THREE.Group(); scene.add(MOON);
{ const s = new THREE.Mesh(new THREE.SphereGeometry(MOONR, 64, 40), MOONM); s.rotation.set(0.2, -1.2, 0.1); MOON.add(s); MOON.userData.ball = s;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.5, 10, 24), M('#8d93a8', { metalness: 0.7, roughness: 0.3, fog: false })); ring.position.y = MOONR + 1.2; ring.rotation.y = PI / 2; MOON.add(ring);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 1.0, 16), M('#8d93a8', { metalness: 0.7, roughness: 0.3, fog: false })); cap.position.y = MOONR - 0.1; MOON.add(cap); }
const MOONGLOW = new THREE.Sprite(GLOW('rgba(255,250,225,0.55)', 'rgba(200,215,255,0.22)')); MOONGLOW.scale.setScalar(110); scene.add(MOONGLOW);
const moonLight = new THREE.PointLight('#dfe8ff', 0, 400, 0.5); scene.add(moonLight);
// k: 0 asleep behind the hill .. 1 up in the sky; dx: how far it hangs off to the right ("a little bit crooked")
let moonK = 0;
function setMoon(y, dx = 0, tilt = 0) { MOON.position.set(RX + dx, y, MOONZ); MOON.rotation.set(0, 0, tilt); MOONGLOW.position.set(RX + dx, y, MOONZ - 2); moonK = Math.min(1, Math.max(0, (y - MOON_PEEK) / (MOON_UP - MOON_PEEK))); MOONGLOW.material.opacity = 0.25 + 0.75 * Math.min(1, Math.max(0, (y - MOON_DOWN) / (MOON_UP - MOON_DOWN))); }
const moonTop = () => new THREE.Vector3(0, MOONR + 1.2, 0).applyMatrix4(MOON.matrixWorld);

// ---------- porch lights out front, one per house, that come on one by one ----------
const PORCHGLOW = [H_PELL, H_B, H_MILO].map(h => { const s = new THREE.Sprite(GLOW('rgba(255,240,200,1)', 'rgba(255,200,110,0.5)')); s.scale.setScalar(5); s.position.set(h.x + 2.6, 6.4, h.fz + 0.75); scene.add(s); NOCOLL.push(s);
  const l = new THREE.PointLight('#ffc27a', 0, 26, 1.4); l.position.set(h.x + 2.6, 6.2, h.fz + 2.2); scene.add(l); return { s, l }; });
function porch(k) { PORCHGLOW.forEach((p, i) => { p.s.visible = k[i] > 0; p.s.material.opacity = k[i]; p.l.intensity = 30 * k[i]; }); }

// ---------- props in hands: Grandma's gloves (Mom wears them at the end), the tea, Zara's toothbrush, Mister Pell's sore nose ----------
const GLOVEM = { fab: 'fleece', c: '#7a4a2a', bump: 1.4 };
function gloves(c) { const g = []; for (const a of [c.aR, c.aL]) { const m = at(rbox(1.1, 0.48, 1.1, GLOVEM, 0.14), 0, -0.85, 0); a.el.add(m); const cf = at(rbox(1.16, 0.18, 1.16, { fab: 'rib', c: '#5a3018' }, 0.06), 0, -0.6, 0); a.el.add(cf); g.push(m, cf); } return g; }
const GLOVES = { gran: gloves(gran), mom: gloves(mom) };
const showGloves = (n, on) => GLOVES[n].forEach(m => m.visible = on);
const TEA = new THREE.Group(); gran.aR.el.add(TEA);
{ const pts = [[0, 0], [0.3, 0], [0.33, 0.05], [0.34, 0.6], [0.37, 0.64], [0.33, 0.66], [0.29, 0.62], [0.28, 0.08], [0, 0.08]].map(([x, y]) => new THREE.Vector2(x, y));
  const mug = new THREE.Mesh(new THREE.LatheGeometry(pts, 56), M('#e8f1ff', { roughness: 0.35 })); mug.castShadow = true; TEA.add(mug);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.285, 40), M('#9a5a2a', { roughness: 0.2 })); tea.rotation.x = -PI / 2; tea.position.y = 0.5; TEA.add(tea);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 10, 24, PI * 1.2), M('#e8f1ff', { roughness: 0.35 })); h.position.set(0.36, 0.34, 0); h.rotation.z = -PI * 0.6; TEA.add(h); }
TEA.position.set(0, -0.95, 0.72);
const BRUSH = new THREE.Group(); zara.aR.el.add(BRUSH);
{ BRUSH.add(at(rbox(0.12, 0.12, 1.5, M('#35c9f0', { roughness: 0.3 }), 0.05), 0, 0, 0.35)); BRUSH.add(at(rbox(0.14, 0.2, 0.36, '#ffffff', 0.04), 0, 0.14, 1.02)); }
BRUSH.position.set(0, -0.86, 0);
const SORE = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), M('#e8463a', { roughness: 0.4 })); SORE.position.set(0, 0.62, 0.8); walker.neck.add(SORE);
[gran, mom, zara, walker].forEach(registerColliders);

// ---------- the living room clock (for the morning nobody can find the sun) ----------
const CLK = new THREE.Group(); CLK.position.set(412.6, 8.4, -7.45); scene.add(CLK);
cyl(1.55, 0.24, '#fffdf2', 0, 0, 0, CLK, 40).rotation.x = PI / 2; { const rim = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.16, 10, 40), M('#5a3a22')); CLK.add(rim); }
for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; box(i % 3 ? 0.08 : 0.14, i % 3 ? 0.22 : 0.36, 0.04, '#1b1b22', Math.sin(a) * 1.25, Math.cos(a) * 1.25, 0.14, CLK).rotation.z = -a; }
const CLKH = new THREE.Group(); CLKH.position.z = 0.17; CLK.add(CLKH); box(0.16, 0.8, 0.04, '#1b1b22', 0, 0.36, 0, CLKH);
const CLKM = new THREE.Group(); CLKM.position.z = 0.21; CLK.add(CLKM); box(0.1, 1.15, 0.04, '#1b1b22', 0, 0.52, 0, CLKM);
function clockAt(h) { CLKH.rotation.z = -(h % 12) / 12 * TAU; CLKM.rotation.z = -(h % 1) * TAU; }

// ---------- night moods: no painted moon in the sky, the real one is a ball on a rope ----------
const NIGHTSTOPS = [[0, '#040818'], [0.6, '#0d1b44'], [1, '#203a72']];
MOODS.moonless = { ...MOODS.night, sky: skyTex(NIGHTSTOPS, 300, false), fog: '#122045', far: 700, hs: '#5a73c0', hg: '#1c2436', hi: 1.05, sc: '#7f9be0', si: 0.55, li: 2.4, ex: 1.05 }; CLOUDCOL.moonless = ['#26355e', 0.45];
MOODS.night = { ...MOODS.moonless, hs: '#8aa3e8', hg: '#26324a', hi: 1.5, sc: '#dbe6ff', si: 1.9 }; CLOUDCOL.night = ['#3a4f80', 0.55];
MOODS.eve = { ...MOODS.moonless, sky: skyTex([[0, '#0a1230'], [0.55, '#2a3a7a'], [0.85, '#c56a7a'], [1, '#f3a06b']], 120, false), fog: '#5a4a7a', hs: '#9a8ad0', hg: '#2a2a3a', hi: 1.2, sc: '#ffb48a', si: 1.4 }; CLOUDCOL.eve = ['#b98aa0', 0.7];
MOODS.rainnight = { ...MOODS.moonless, sky: skyTex([[0, '#0a1020'], [1, '#26324a']]), fog: '#1f2a40', far: 300, hi: 1.0, si: 0.9 }; CLOUDCOL.rainnight = ['#2a3550', 0.9];
MOODS.predawn = { ...MOODS.moonless, sky: skyTex([[0, '#0b1438'], [0.6, '#3a4f8f'], [1, '#e7a07a']], 90, false), fog: '#5d5f88', hs: '#9aa8e0', hg: '#2a3040', hi: 1.15, sc: '#ffcf9a', si: 1.2 }; CLOUDCOL.predawn = ['#8a8ab0', 0.7];
MOODS.inside = { ...MOODS.inside, hs: '#f2ecff', hg: '#6a5e58', hi: 1.75, sc: '#fff2e4', si: 2.1, ex: 1.04 };
// mood + the moon's own light: the higher it is, the brighter the yard
function md(name, k = moonK) { mood(name); if (name === 'night' || name === 'moonless') { const a = MOODS.moonless, b = MOODS.night, e = name === 'night' ? Math.max(0.35, k) : 0;
    hemi.intensity = lerp(a.hi, b.hi, e); sun.intensity = lerp(a.si, b.si, e); hemi.color.set(a.hs).lerp(new THREE.Color(b.hs), e); sun.color.set(a.sc).lerp(new THREE.Color(b.sc), e); }
  moonLight.intensity = 0; FILL.intensity = (name === 'night' || name === 'moonless' || name === 'rainnight' || name === 'predawn') ? 40 : (name === 'eve' ? 15 : 0); }
// a soft light that travels with the camera at night, so faces are never lost in the dark
const FILL = new THREE.PointLight('#c9d6ff', 0, 40, 1.2); scene.add(FILL);

function mreset() { setMoon(MOON_DOWN); porch([1, 1, 1]); showGloves('gran', false); showGloves('mom', false); TEA.visible = BRUSH.visible = SORE.visible = false; clockAt(7);
  RP.forEach(p => { p.m.visible = p.j.visible = false; }); GP.forEach(p => { p.m.visible = p.j.visible = false; }); drawPoly(GP, [GOLD_TOP, GOLD_SKY]); for (const h of [H_PELL, H_B, H_MILO]) h.door.rotation.y = 0; }
// two-bone reach: the grip (gx, gy, gz in the forearm) goes to world point F. The elbow bends forward and never sharper than 0.8 rad
// (visual rule), so a point too close is met as near as the arm allows. The elbow points towards `pole` (body frame, x outwards for either
// arm, then up, forward), by default out and down, so the arm keeps clear of the body and the head.
const _rv = new THREE.Vector3(), _rf = new THREE.Vector3(), _rp = new THREE.Vector3(), _re = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x1 = new THREE.Vector3(), _x2 = new THREE.Vector3(), _rq = new THREE.Quaternion(), _rq2 = new THREE.Quaternion();
function reach(c, arm, F, grip = [0, -0.85, 0], pole = [0.8, -0.6, -0.1]) { const sh = arm.sh, body = sh.parent; body.updateWorldMatrix(true, false);
  _rf.copy(F); body.worldToLocal(_rf).sub(sh.position); const d = _rf.length(); const [gx, gy, gz] = grip;
  const v = (th) => _rv.set(gx, -1 + gy * Math.cos(th) + gz * Math.sin(th), -gy * Math.sin(th) + gz * Math.cos(th));
  let lo = 0, hi = 0.8; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (v(m).length() > d) lo = m; else hi = m; }
  const th = (lo + hi) / 2; arm.el.rotation.set(-th, 0, 0); v(th).normalize(); _rf.normalize();
  _re.set(_rv.x * _rv.y, -1 + _rv.y * _rv.y, _rv.z * _rv.y);   // the elbow's offset from the shoulder-grip line, at rest
  _re.normalize(); _rp.set(pole[0] * Math.sign(sh.position.x), pole[1], pole[2]); _rp.addScaledVector(_rf, -_rp.dot(_rf)).normalize();                       // where it should point
  _m1.makeBasis(_rv, _re, _x1.crossVectors(_rv, _re)); _m2.makeBasis(_rf, _rp, _x2.crossVectors(_rf, _rp)); _m2.multiply(_m1.transpose()); sh.quaternion.setFromRotationMatrix(_m2); }
// keep a held object upright, facing where the holder faces
function upright(o, c) { o.parent.updateWorldMatrix(true, false); o.parent.getWorldQuaternion(_rq); _rq2.setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.root.rotation.y); o.quaternion.copy(_rq.invert().multiply(_rq2)); }
// the point just in front of a character's mouth
function mouthAt(c) { const f = Object.values(c.faces).find(x => x.visible); const p = wpos(f), ry = c.root.rotation.y; return p.add(new THREE.Vector3(Math.sin(ry) * 0.3, -0.24, Math.cos(ry) * 0.3)); }
