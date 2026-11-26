// ====================== THE CROSSING GUARD'S SIGN: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const GLOW = (c0 = 'rgba(255,255,240,1)', c1 = 'rgba(255,220,120,0.55)') => new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, c0); r.addColorStop(0.22, c0); r.addColorStop(0.4, c1); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false });
const SX = 84;                                                                   // the school crossing (x of its centre line)

// ---------- the school crossing: zebra stripes, planters with flowers, a bake-sale table, a bench ----------
for (let i = 0; i < 7; i++) box(1.1, 0.02, 9.6, '#f4f4f4', SX - 6 + i * 2, 0.135, 0).castShadow = false;
{ const s = label('SCHOOL', 3.4, 1.2, { bg: '#ffd43b', fg: '#1b1b22' }); s.rotation.x = -PI / 2; s.rotation.z = PI / 2; s.position.set(SX - 12, 0.14, 3); scene.add(s); s.receiveShadow = true; }
for (const px of [SX - 10, SX + 10]) { box(6, 1.0, 2, WOOD, px, 0.5, -17.5); box(5.6, 0.1, 1.6, { fab: 'concrete', c: '#5a3a22' }, px, 1.05, -17.5).castShadow = false; { const r = rng(px), col = px < SX ? ['#ff5d8f', '#ffd43b', '#ffffff'] : ['#b39dff', '#ffd43b', '#ff8a1f']; for (let i = 0; i < 16; i++) { const fx = px - 2.5 + (i % 8) * 0.7 + r() * 0.2, fz = -17.5 + (i < 8 ? -0.4 : 0.4); box(0.08, 0.8, 0.08, '#2f8f3f', fx, 1.5, fz).castShadow = false; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), M(col[i % 3])); b.position.set(fx, 2.0, fz); b.castShadow = true; scene.add(b); } } }
const BAKE = new THREE.Group(); BAKE.position.set(SX - 10, 0, -13); scene.add(BAKE);
{ box(6.4, 0.3, 2.4, '#f4f1e8', 0, 2.9, 0, BAKE); box(6.4, 1.4, 0.1, { fab: 'stripes', c: '#ffffff', c2: '#ff6f91', n: 6 }, 0, 2.1, 1.22, BAKE); for (const [dx, dz] of [[-2.9, -1], [2.9, -1], [-2.9, 1], [2.9, 1]]) box(0.22, 2.8, 0.22, '#8d93a8', dx, 1.4, dz, BAKE);
  const s = label('BAKE SALE', 4.6, 1.1, { bg: '#fffdf2', fg: '#c2185b', border: '#c2185b' }); s.position.set(0, 2.15, 1.3); BAKE.add(s);
  for (let i = 0; i < 9; i++) { const c = cyl(0.36, 0.12, M(['#c98a4b', '#7a4a2a', '#e8c07a'][i % 3], { roughness: 0.8 }), -2.4 + (i % 5) * 1.2 + (i > 4 ? 0.6 : 0), 3.12, i > 4 ? 0.45 : -0.35, BAKE, 14); c.castShadow = true; } }
const BENCH2 = new THREE.Group(); BENCH2.position.set(SX + 10, 0, -13); scene.add(BENCH2); box(4.4, 0.25, 1.3, WOOD, 0, 1.5, 0, BENCH2); box(4.4, 1.3, 0.22, WOOD, 0, 2.4, -0.6, BENCH2); for (const dx of [-1.8, 1.8]) box(0.25, 1.5, 1.3, '#2b2d42', dx, 0.75, 0, BENCH2);
const HOMEWORK = label('HOMEWORK\n2 + 2 = ?', 1.7, 1.2, { bg: '#fffdf2', fg: '#1b1b22' }); HOMEWORK.rotation.x = -PI / 2; HOMEWORK.position.set(SX + 9.5, 1.64, -12.9); scene.add(HOMEWORK);
// Mister Pell's hedge, in front of his fence
for (const [x0, x1] of [[160.6, 167], [173, 179.6]]) { rb(x1 - x0, 2.0, 1.6, { fab: 'knit', c: '#2c8f4a', bump: 2 }, (x0 + x1) / 2, 1.0, -13.1, scene, 0.4); for (let x = x0 + 0.8; x < x1; x += 1.6) bush(x, -13.1, 0.55, '#2f9d55'); }
// the road keeps going east, far past the school (the bus goes all the way down it)
{ box(420, 0.12, 12, TX.asphalt, 440, 0.06, 0); for (let x = 230; x < 650; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, 0.13, 0).castShadow = false;
  for (const z of [-6.25, 6.25]) box(420, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 440, 0.22, z); for (const z of [-8.6, 8.6]) box(420, 0.3, 4.2, TX.walk, 440, 0.15, z);
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(460, 400), new THREE.MeshStandardMaterial({ color: '#45ad4c', roughness: 0.95 })); gm.rotation.x = -PI / 2; gm.position.set(530, -0.01, -60); gm.receiveShadow = true; scene.add(gm);
  const r = rng(91); for (let i = 0; i < 90; i++) { const x = 200 + i * 5 + r() * 3, s = r() > 0.5 ? 1 : -1; pine(x, s * (16 + r() * 30), 1.1 + r() * 0.8, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
  for (const x of [196, 224, 252, 280]) lamp(x, -6.9); tree(206, -16, 1.3); tree(238, 17, 1.2); tree(262, -18, 1.4); }

// ---------- the sign: a pole and a red octagon that says STOP on both faces ----------
const SIGN = new THREE.Group(); scene.add(SIGN);
const SPOLE = cyl(0.13, 6.4, M('#c9ccd6', { metalness: 0.6, roughness: 0.35 }), 0, 3.2, 0, SIGN, 10);
const SPLATE = new THREE.Group(); SPLATE.position.y = 6.4 + 1.0; SIGN.add(SPLATE);
{ const red = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.14, 8), M('#d81b1b', { roughness: 0.4 })); red.rotation.set(PI / 2, PI / 8, 0); red.castShadow = true; SPLATE.add(red);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.1, 8), M('#ffffff')); rim.rotation.set(PI / 2, PI / 8, 0); SPLATE.add(rim);
  for (const s of [1, -1]) { const l = label('STOP', 1.56, 0.62, { bg: '#d81b1b', fg: '#ffffff' }); l.position.z = s * 0.11; l.rotation.y = s > 0 ? 0 : PI; SPLATE.add(l); } }
const SPLATEM = SPLATE.children[0];
// hold the sign in the right fist. k: 0 = carried low, 1 = lifted high. The pole is always upright and runs through the fist.
function holdSign(c, k = 0, o = {}) { const a = o.left ? c.aL : c.aR, sd = o.left ? -1 : 1; if (!c.floating) ground(c); a.sh.rotation.set(lerp(-0.55, -2.45, k), 0, sd * lerp(0.32, 0.16, k)); a.el.rotation.set(lerp(-0.62, -0.12, k), 0, 0);
  if (o.wobble) a.sh.rotation.x += o.wobble; if (!c.floating) ground(c); c.root.updateMatrixWorld(true); const h = wpos(o.left ? c.gripL : c.grip); const grip = lerp(o.low ?? 3.2, 3.0, k);
  SIGN.visible = true; SIGN.position.set(h.x, Math.max(h.y - grip, c.floating ? -99 : c.o.baseY + 0.03), h.z); SIGN.rotation.set(0, c.root.rotation.y + (o.turn ?? 0), 0); SIGN.scale.setScalar(1); return h; }
// the freeze: a ring of light that leaves the sign the moment it goes up
const RINGM = new THREE.MeshBasicMaterial({ color: '#fff6d0', transparent: true, opacity: 0.8, depthWrite: false, fog: false });
const RING = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 64), RINGM); scene.add(RING);
const RING2 = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 64), RINGM); scene.add(RING2);
function freezeRing(age, d = 0.9) { if (age < 0 || age > d) return; SPLATE.updateWorldMatrix(true, false); const k = age / d; RING.visible = RING2.visible = true;
  for (const [m, off] of [[RING, 0], [RING2, 0.18]]) { const kk = clamp(k - off); m.position.setFromMatrixPosition(SPLATE.matrixWorld); m.quaternion.setFromRotationMatrix(SPLATE.matrixWorld); m.scale.setScalar(1.3 + eo(kk) * 16); }
  RINGM.opacity = 0.85 * (1 - k); }

// ---------- rain that can stand still: drops anchored to the world around (cx, cz) ----------
const FRN = 900, FRAIN = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 1.05, 0.05), new THREE.MeshBasicMaterial({ color: '#d4e2fa', transparent: true, opacity: 0.75, fog: false }), FRN); FRAIN.frustumCulled = false; scene.add(FRAIN);
const frSeed = Array.from({ length: FRN }, (_, i) => { const r = rng(i * 17 + 3); return [r(), r(), r(), 0.85 + r() * 0.3]; });
function setFRain(cx, cz, te, w = 56, dz = 40) { FRAIN.visible = true; const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.18));
  frSeed.forEach(([a, b, c, sp], i) => { const y = 24 - ((b * 24 + te * 30 * sp) % 24); m.compose(new THREE.Vector3(cx + (a - 0.5) * w + y * 0.18, y, cz + (c - 0.5) * dz), q, new THREE.Vector3(1, 1, 1)); FRAIN.setMatrixAt(i, m); }); FRAIN.instanceMatrix.needsUpdate = true; }
const PUDDLE = []; // splash rings where the drops land
// ---------- a lightning bolt that can stand still ----------
const BOLT = (() => { const s = new THREE.Shape(); const P = [[0, 0], [1.6, -5], [0.2, -5.4], [2.4, -11], [0.6, -11.4], [3.2, -18], [-0.6, -10.6], [1.0, -10.2], [-1.4, -4.6], [0.2, -4.2], [-1.2, 0.2]]; s.moveTo(...P[0]); P.slice(1).forEach(p => s.lineTo(...p)); s.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: '#fffbe0', fog: false })); const g = new THREE.Group(); g.add(m); const gl = new THREE.Sprite(GLOW('rgba(255,255,230,0.9)', 'rgba(180,200,255,0.4)')); gl.scale.setScalar(20); gl.position.set(1, -9, -0.5); g.add(gl); scene.add(g); return g; })();

// ---------- bees ----------
const BEES = Array.from({ length: 6 }, () => { const g = new THREE.Group(); scene.add(g); g.add(at(rbox(0.62, 0.42, 0.42, M('#ffc61a', { roughness: 0.5 }), 0.12), 0, 0, 0));
  for (const x of [-0.1, 0.12]) g.add(at(rbox(0.09, 0.45, 0.45, '#1b1b22', 0.03), x, 0, 0)); g.add(at(rbox(0.18, 0.28, 0.3, '#1b1b22', 0.06), 0.36, 0.02, 0));
  const wm = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, side: THREE.DoubleSide, roughness: 0.2 });
  g.userData.w = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(0, 0.2, s * 0.1); g.add(p); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.34), wm); w.rotation.x = -PI / 2; w.position.z = s * 0.22; p.add(w); p.userData.s = s; return p; }); return g; });
function setBees(cx, cz, te, fl, sc = 1.4) { BEES.forEach((b, i) => { b.visible = true; const a = i * 1.05 + te * (0.7 + i * 0.13); b.position.set(cx - 2.4 + (i % 3) * 2.4 + sin(a) * 0.7, 2.3 + (i > 2 ? 0.9 : 0) + sin(te * 2.3 + i) * 0.3, cz + cos(a) * 0.5); b.rotation.set(0, -a + (i % 2) * PI, 0); b.scale.setScalar(sc);
  b.userData.w.forEach(p => { p.rotation.x = p.userData.s * (0.5 + 0.5 * sin(fl * 46 + i)); }); }); }

// ---------- the ball ----------
const BALL = new THREE.Mesh(new THREE.SphereGeometry(0.72, 24, 16), new THREE.MeshStandardMaterial({ roughness: 0.45, map: canvasTex(512, 256, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#1b1b22';
  for (const [x, y] of [[64, 128], [192, 60], [192, 196], [320, 128], [448, 60], [448, 196], [0, 20], [0, 236], [256, 0], [256, 256], [512, 20], [512, 236]]) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - PI / 2; g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); } g.fill(); } }) }));
BALL.castShadow = true; scene.add(BALL);

// ---------- ice cream ----------
const CONE = new THREE.Group(); scene.add(CONE); { const c = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.2, 14), M('#e0a458', { roughness: 0.7 })); c.rotation.x = PI; c.position.y = -0.3; c.castShadow = true; CONE.add(c); }
const SCOOP = new THREE.Group(); scene.add(SCOOP); { const s = new THREE.Mesh(new THREE.SphereGeometry(0.44, 18, 12), M('#ff9ec4', { roughness: 0.5 })); s.castShadow = true; SCOOP.add(s); for (const [x, y, z] of [[0.2, 0.4, 0.25], [-0.25, 0.35, 0.2], [0.05, 0.45, -0.25]]) SCOOP.add(at(rbox(0.1, 0.1, 0.22, ['#ffd43b', '#2a74f0', '#2f9d55'][Math.round(x * 10) % 3 < 0 ? 0 : Math.abs(Math.round(x * 10)) % 3], 0.04), x, y, z, 0.4, 0.6, 0)); }

// ---------- the mailman's bike (red, with a basket of letters) ----------
const BIKE = new THREE.Group(); scene.add(BIKE);
const BWHEELS = [-1.55, 1.55].map(x => { const g = new THREE.Group(); g.position.set(x, 1.15, 0); BIKE.add(g); const t = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.13, 10, 28), M('#1b1b22', { roughness: 0.8 })); t.castShadow = true; g.add(t);
  for (let k = 0; k < 4; k++) { const s = box(0.05, 2.0, 0.05, '#c9ccd6', 0, 0, 0, g); s.rotation.z = k * PI / 4; } cyl(0.14, 0.24, '#c9ccd6', 0, 0, 0, g, 10).rotation.x = PI / 2; return g; });
{ const R = M('#e03131', { roughness: 0.35, metalness: 0.2 }); const bar = (x0, y0, x1, y1, th = 0.14) => { const m = box(Math.hypot(x1 - x0, y1 - y0), th, th, R, (x0 + x1) / 2, (y0 + y1) / 2, 0, BIKE); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); };
  bar(-1.55, 1.15, -0.2, 1.15); bar(-0.2, 1.15, 1.2, 2.6); bar(-0.5, 2.6, 1.2, 2.6); bar(-0.2, 1.15, -0.5, 2.6); bar(-1.55, 1.15, -0.5, 2.6); bar(1.55, 1.15, 1.2, 2.6); bar(1.2, 2.6, 1.05, 3.2);
  box(0.16, 0.12, 1.5, '#1b1b22', 1.05, 3.25, 0, BIKE); box(0.8, 0.18, 0.42, '#3a2a1c', -0.55, 2.82, 0, BIKE);
  const bk = new THREE.Group(); bk.position.set(1.9, 2.55, 0); BIKE.add(bk); box(0.9, 0.1, 1.0, '#8a5a34', 0, -0.4, 0, bk); for (const [x, z, w, d] of [[0.45, 0, 0.08, 1.0], [-0.45, 0, 0.08, 1.0], [0, 0.5, 0.9, 0.08], [0, -0.5, 0.9, 0.08]]) box(w, 0.8, d, '#8a5a34', x, 0, z, bk);
  for (let i = 0; i < 4; i++) box(0.06, 0.8, 0.6, i % 2 ? '#fffdf2' : '#ffe8a3', -0.2 + i * 0.12, 0.25, 0, bk).rotation.z = (i - 1.5) * 0.12; }
function setBike(x, z, ry, lean, roll) { BIKE.visible = true; BIKE.position.set(x, 0.12, z); BIKE.rotation.set(0, ry, 0); BIKE.rotateX(lean); BWHEELS.forEach(w => w.rotation.z = -roll); }

// ---------- cupcakes on a café table outside the bakery, and the sneeze ----------
const CAFE = new THREE.Group(); CAFE.position.set(-1, 0, -13.6); scene.add(CAFE);
{ cyl(2.1, 0.22, M('#fffdf2', { roughness: 0.5 }), 0, 3.0, 0, CAFE, 28); cyl(0.2, 2.9, '#5b6478', 0, 1.45, 0, CAFE, 10); cyl(1.0, 0.16, '#5b6478', 0, 0.2, 0, CAFE, 20); cyl(1.2, 0.08, M('#ffffff', { roughness: 0.3 }), 0, 3.15, 0, CAFE, 24);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a) * 0.72, z = Math.sin(a) * 0.72; cyl(0.28, 0.4, M(['#ff8fc0', '#7fd1ff', '#ffd43b'][i % 3]), x, 3.38, z, CAFE, 12, 0.22);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 10), M(['#fff0f6', '#ffe3f0', '#fff6d6'][i % 3], { roughness: 0.6 })); f.scale.y = 0.75; f.position.set(x, 3.7, z); f.castShadow = true; CAFE.add(f);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), M('#e03131', { roughness: 0.3 })); ch.position.set(x, 3.98, z); CAFE.add(ch); } }
const SNEEZE = new THREE.Group(); scene.add(SNEEZE);
{ const r = rng(12), dm = new THREE.MeshStandardMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.85, roughness: 0.1, emissive: '#9fd8ff', emissiveIntensity: 0.25 });
  for (let i = 0; i < 46; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05 + r() * 0.08, 8, 6), dm); const u = r(), a = (r() - 0.5) * 1.3, b = (r() - 0.5) * 0.9; d.userData.p = [u, a, b]; SNEEZE.add(d); }
  const mist = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const rg = g.createRadialGradient(64, 64, 2, 64, 64, 62); rg.addColorStop(0, 'rgba(230,245,255,0.55)'); rg.addColorStop(1, 'rgba(230,245,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false })); mist.userData.mist = true; SNEEZE.add(mist); }
// the spray, k = how far it has travelled (0..1); it leaves the face along the group's +z
function setSneeze(x, y, z, ry, k) { SNEEZE.visible = true; SNEEZE.position.set(x, y, z); SNEEZE.rotation.set(0, ry, 0);
  SNEEZE.children.forEach(d => { if (d.userData.mist) { d.position.set(0, -0.2, 1.6 * k); d.scale.set(2.6 * k + 0.1, 1.6 * k + 0.1, 1); return; } const [u, a, b] = d.userData.p, L = 0.3 + u * 3.0 * k; d.position.set(Math.sin(a) * L * 0.6, Math.sin(b) * L * 0.4 - u * k * 0.5, L); d.scale.setScalar(k > 0.02 ? 1 : 0.01); }); }

// ---------- the bus (faces +x; origin on the road under its middle) ----------
const BUS = new THREE.Group(); scene.add(BUS); const BL = 22, BWD = 8, BFL = 2.6;
const BUSC = M('#1f9e8f', { roughness: 0.45 }), BUSW = M('#f4f1e8', { roughness: 0.5 }), BUSIN = M('#3a4152', { roughness: 0.8 });
const GLASS = new THREE.MeshStandardMaterial({ color: '#cfeeff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
const BWIN = []; // window openings along the left side (z < 0), x centres
{ const B = BUS, sx = (x0, x1, y0, y1, z, th, m) => box(x1 - x0, y1 - y0, th, m, (x0 + x1) / 2, (y0 + y1) / 2, z, B);
  box(BL, 1.0, BWD, BUSIN, 0, BFL - 0.5, 0, B);                                                     // floor slab
  for (const s of [-1, 1]) { sx(-BL / 2, BL / 2, 1.0, 5.1, s * (BWD / 2 - 0.15), 0.3, BUSC); sx(-BL / 2, BL / 2, 8.1, 10.0, s * (BWD / 2 - 0.15), 0.3, BUSW); box(BL + 0.1, 0.3, 0.34, '#ffd43b', 0, 4.4, s * (BWD / 2 - 0.13), B); }
  const xs = [-7.4, -3.9, -0.4, 3.1, 6.6]; BWIN.push(...xs);
  for (const s of [-1, 1]) { const ed = [-BL / 2, ...xs.flatMap(x => [x - 1.45, x + 1.45]), BL / 2 - 2.4]; for (let i = 0; i < ed.length; i += 2) sx(ed[i], ed[i + 1], 5.1, 8.1, s * (BWD / 2 - 0.15), 0.3, BUSW);
    for (const x of xs) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.0), GLASS); gl.position.set(x, 6.6, s * (BWD / 2 - 0.04)); B.add(gl); }
    sx(BL / 2 - 2.4, BL / 2, 5.1, 8.1, s * (BWD / 2 - 0.15), 0.3, BUSW); }
  box(BL + 0.3, 0.45, BWD + 0.3, '#e9eef5', 0, 10.2, 0, B); box(BL - 4, 0.6, BWD - 2, '#d7dbe6', -1, 10.6, 0, B);                                   // roof
  box(0.3, 9.0, BWD, BUSC, -BL / 2 + 0.15, 5.5, 0, B); box(0.32, 2.2, 5.6, M('#ff3b3b', { emissive: '#ff3b3b', emissiveIntensity: 0.15 }), -BL / 2 - 0.02, 3.2, 0, B);     // rear
  box(0.3, 3.8, BWD, BUSC, BL / 2 - 0.15, 3.0, 0, B); box(0.3, 1.2, BWD, BUSW, BL / 2 - 0.15, 9.4, 0, B); for (const s of [-1, 1]) box(0.3, 4.2, 0.5, BUSW, BL / 2 - 0.15, 6.9, s * (BWD / 2 - 0.25), B);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(BWD - 1.0, 4.0), GLASS); ws.rotation.y = PI / 2; ws.position.set(BL / 2 - 0.02, 6.9, 0); B.add(ws);
  const dest = label('FAR AWAY', 5.2, 0.9, { bg: '#1b1b22', fg: '#ffd43b' }); dest.rotation.y = PI / 2; dest.position.set(BL / 2 + 0.02, 9.4, 0); B.add(dest);
  for (const s of [-1, 1]) { box(0.3, 0.7, 1.2, M('#fff6c9', { emissive: '#fff6c9', emissiveIntensity: 0.5 }), BL / 2 + 0.02, 2.4, s * 2.8, B); }
  box(0.6, 0.8, BWD + 0.4, '#8d93a8', BL / 2 + 0.2, 1.1, 0, B); box(0.6, 0.8, BWD + 0.4, '#8d93a8', -BL / 2 - 0.2, 1.1, 0, B);
  const pipe = cyl(0.22, 1.0, '#5b6478', -BL / 2 - 0.4, 1.0, 2.6, B, 10); pipe.rotation.z = PI / 2;
  // seats: one row of single seats on each side, facing forward
  for (const x of [-7.4, -3.9, -0.4, 3.1]) for (const s of [-1, 1]) { box(1.0, 0.5, 2.4, { fab: 'fleece', c: '#c0392b' }, x + 0.05, BFL + 0.25, s * 1.4, B); box(0.3, 2.5, 2.4, { fab: 'fleece', c: '#c0392b' }, x - 1.0, BFL + 1.75, s * 1.4, B); }
  box(1.0, 0.5, 2.4, '#2b2d42', 7.2, BFL + 0.25, -1.4, B); box(0.3, 2.5, 2.4, '#2b2d42', 6.15, BFL + 1.75, -1.4, B);                                              // driver
  const wheel = cyl(0.75, 0.12, '#1b1b22', 9.5, 5.0, -1.4, B, 18); wheel.rotation.z = PI / 2 - 0.5; box(0.2, 1.4, 0.2, '#5b6478', 9.6, 4.2, -1.4, B); }
const BUSWHEELS = [[-6.8, 1], [-6.8, -1], [6.6, 1], [6.6, -1]].map(([x, s]) => { const g = new THREE.Group(); g.position.set(x, 1.45, s * (BWD / 2 + 0.05)); BUS.add(g); cyl(1.45, 0.8, M('#1b1b22', { roughness: 0.85 }), 0, 0, 0, g, 22).rotation.x = PI / 2;
  cyl(0.75, 0.84, M('#c9ccd6', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0, g, 6).rotation.x = PI / 2; return g; });
const SUITCASE = new THREE.Group(); scene.add(SUITCASE); { SUITCASE.add(at(rbox(1.7, 1.25, 0.7, { fab: 'fleece', c: '#c0392b', bump: 1 }, 0.12), 0, 0, 0)); for (const s of [-1, 1]) SUITCASE.add(at(rbox(0.1, 1.27, 0.72, '#8a2f2f', 0.03), s * 0.5, 0, 0));
  SUITCASE.add(at(rbox(0.7, 0.14, 0.14, '#3a2a1c', 0.05), 0, 0.72, 0)); const pk = label('TOMATO\nSEEDS', 0.72, 0.9, { bg: '#fff3d6', fg: '#c0392b', border: '#2f9d55' }); pk.position.set(-0.3, 0.02, 0.37); pk.rotation.z = 0.06; SUITCASE.add(pk);
  const t = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), M('#e03131', { roughness: 0.35 })); t.position.set(0.52, -0.3, 0.44); SUITCASE.add(t); }
const SMOKE = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + i * 0.12, 1), new THREE.MeshStandardMaterial({ color: '#c9ccd6', transparent: true, opacity: 0.8, roughness: 1, flatShading: true })); scene.add(m); return m; });
// puffs leave the tail pipe; te = time since leaving, frozen while the sign is up
function setSmoke(te) { BUS.updateMatrixWorld(true); const base = new THREE.Vector3(-BL / 2 - 0.9, 1.0, 2.6).applyMatrix4(BUS.matrixWorld);
  SMOKE.forEach((m, i) => { const a = ((te * 0.9 + i / SMOKE.length) % 1); m.visible = true; m.position.set(base.x - a * 5.5, base.y + a * 3.2 + sin(i * 2.1) * 0.3, base.z + sin(i * 1.7) * 0.8 * a); m.scale.setScalar(0.5 + a * 1.6); m.material.opacity = 0.85 * (1 - a * 0.7); }); }
// the pigeon over the roof
const PIGEON = new THREE.Group(); scene.add(PIGEON); { const G = M('#8d93a8', { roughness: 0.7 }); PIGEON.add(at(rbox(1.2, 0.6, 0.6, G, 0.2), 0, 0, 0), at(rbox(0.45, 0.45, 0.45, '#6a7088', 0.15), 0.7, 0.3, 0), at(rbox(0.2, 0.1, 0.12, '#ffb347', 0.03), 0.98, 0.26, 0), at(rbox(0.4, 0.14, 0.5, '#6a7088', 0.05), -0.75, 0.05, 0));
  for (const s of [-1, 1]) PIGEON.add(at(rbox(0.07, 0.08, 0.07, '#1b1b22', 0.02), 0.82, 0.38, s * 0.2));
  PIGEON.userData.w = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(0, 0.2, s * 0.25); PIGEON.add(p); p.add(at(rbox(0.8, 0.08, 1.4, '#a3a9bd', 0.04), 0, 0, s * 0.7)); p.userData.s = s; return p; }); }
function setPigeon(x, y, z, ry, fl) { PIGEON.visible = true; PIGEON.position.set(x, y, z); PIGEON.rotation.set(0, ry, 0); PIGEON.scale.setScalar(1.5); PIGEON.userData.w.forEach(p => p.rotation.x = p.userData.s * (-0.2 + 0.8 * sin(fl))); }
// place the bus: x along the road, wheels turned by distance; seats Miss Dot (with her suitcase) and the driver
const BUSZ = 2.6;
function setBus(x, o = {}) { BUS.visible = true; BUS.position.set(x, 0.12, o.z ?? BUSZ); BUS.rotation.set(0, 0, 0); BUSWHEELS.forEach(w => w.rotation.z = -(o.roll ?? x) / 1.45); BUS.updateMatrixWorld(true);
  if (o.dot !== false) { Fl(dot, x + 3.1, 4.25, (o.z ?? BUSZ) - 1.4, 0, PI / 2, 0); dot.neck.rotation.y = o.dotYaw ?? 0; sitP(dot, 1.5); dot.aR.sh.rotation.set(-0.55, 0, 0.12); dot.aL.sh.rotation.set(-0.55, 0, -0.12); dot.aR.el.rotation.x = dot.aL.el.rotation.x = -0.75;
    dot.root.updateMatrixWorld(true); const p = new THREE.Vector3(0, 3.14, 1.0).applyMatrix4(dot.root.matrixWorld); SUITCASE.visible = true; SUITCASE.position.copy(p); SUITCASE.rotation.set(0, PI / 2, 0); face(dot, o.dotFace || 'smile'); }
  if (o.driver !== false) { Fl(t2, x + 7.15, 4.25, (o.z ?? BUSZ) - 1.4, 0, PI / 2, 0); sitP(t2, 1.5); t2.aR.sh.rotation.set(-1.05, 0, 0.1); t2.aL.sh.rotation.set(-1.05, 0, -0.1); t2.aR.el.rotation.x = t2.aL.el.rotation.x = -0.6; face(t2, 'smile'); } }

// ---------- extra moods ----------
MOODS.sat = { ...MOODS.day, sc: '#ffe9cc', hs: '#b8d4ff', hi: 1.8, si: 3.3 }; CLOUDCOL.sat = CLOUDCOL.day;
const SUNM = GLOW(); const SUN1 = new THREE.Sprite(SUNM); SUN1.scale.setScalar(30); SUN1.position.set(420, 40, -150); scene.add(SUN1);
for (const c of [mochi, mail, gran, t1, dash]) { c.grip = new THREE.Object3D(); c.grip.position.set(0, -0.85, 0); c.aR.el.add(c.grip); }
const DYNP = [SPLATE, BUS, BIKE, SUITCASE, SCOOP, BALL, CAFE, BAKE, BENCH2];
[milo, mail, gran, zara, dash, mochi, mom, dot, t1, t2, k1, k2].forEach(registerColliders);
let oreset = function () { [SIGN, RING, RING2, FRAIN, BOLT, BALL, CONE, SCOOP, BIKE, SNEEZE, BUS, SUITCASE, PIGEON, ...BEES, ...SMOKE].forEach(o => o.visible = false); SUN1.visible = false;
  MVEST.visible = false; SIGN.scale.setScalar(1); BALL.rotation.set(0, 0, 0); SCOOP.rotation.set(0, 0, 0); }
// ---------- cars (face +x) ----------
function mkCar(col) { const g = new THREE.Group(); scene.add(g); const C = M(col, { roughness: 0.35 }), G2 = M('#9fd8ff', { roughness: 0.1, metalness: 0.2 });
  g.add(at(rbox(7.2, 1.7, 3.6, C, 0.35), 0, 1.55, 0), at(rbox(4.0, 1.6, 3.2, C, 0.4), -0.5, 3.1, 0), at(rbox(3.6, 1.15, 3.26, G2, 0.2), -0.5, 3.15, 0), at(rbox(0.2, 1.15, 2.7, G2, 0.05), 1.52, 3.12, 0));
  for (const s of [-1, 1]) g.add(at(rbox(0.25, 0.5, 0.9, M('#fff6c9', { emissive: '#fff6c9', emissiveIntensity: 0.4 }), 0.06), 3.55, 1.7, s * 1.2), at(rbox(0.6, 0.5, 3.8, '#8d93a8', 0.1), s * 3.6, 0.95, 0));
  g.userData.w = [[-2.3, 1], [2.3, 1], [-2.3, -1], [2.3, -1]].map(([x, s]) => { const w = new THREE.Group(); w.position.set(x, 0.8, s * 1.75); g.add(w); cyl(0.8, 0.5, '#1b1b22', 0, 0, 0, w, 18).rotation.x = PI / 2; cyl(0.38, 0.54, '#c9ccd6', 0, 0, 0, w, 6).rotation.x = PI / 2; return w; }); return g; }
const CARS = [mkCar('#ffc21a'), mkCar('#2a74f0'), mkCar('#e03131')];
function setCar(i, x, z = BUSZ, ry = 0) { const c = CARS[i]; c.visible = true; c.position.set(x, 0.12, z); c.rotation.set(0, ry, 0); c.userData.w.forEach(w => w.rotation.z = -x / 0.8); return c; }
DYNP.push(...CARS);
const _oreset = oreset; oreset = function () { _oreset(); CARS.forEach(c => c.visible = false); };
// ---------- falling leaves that can stand still, and Grandma's cookie ----------
const LEAVES = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.4), new THREE.MeshStandardMaterial({ color: ['#ff8a1f', '#e8b030', '#d9483b'][i % 3], side: THREE.DoubleSide, roughness: 0.7 })); m.castShadow = true; scene.add(m); return m; });
function setLeaves(cx, cz, te, top = 9) { LEAVES.forEach((m, i) => { m.visible = true; const r = rng(i * 7 + 1), a = r(), b = r(), c = r(); const y = top - ((b * top + te * 1.1) % top); m.position.set(cx + (a - 0.5) * 12 + sin(te * 1.3 + i) * 0.8, y + 0.3, cz + (c - 0.5) * 8); m.rotation.set(te * 2 + i, te * 1.4 + i * 2, te + i); }); }
const COOKIE = cyl(0.42, 0.13, M('#c98a4b', { roughness: 0.8 }), 0, 0, 0, scene, 16); for (const [x, z] of [[0.15, 0.1], [-0.18, 0.05], [0.02, -0.2]]) cyl(0.07, 0.04, '#4a2a16', x, 0.08, z, COOKIE, 6);
{ const _o = oreset; oreset = function () { _o(); LEAVES.forEach(m => m.visible = false); COOKIE.visible = false; }; }
FACEMAP.mail = (k) => k === 'stachetalk' ? k : (k === 'shock' || k === 'sad') ? 'stachesad' : 'stache';

// a hand's world position after the feet are put on the floor (so held props never lag the hand)
function handAt(c) { if (!c.floating) ground(c); c.root.updateMatrixWorld(true); return wpos(c.grip); }
const busPt = (lx, ly, lz) => new THREE.Vector3(BUS.position.x + lx, BUS.position.y + ly, BUS.position.z + lz);
