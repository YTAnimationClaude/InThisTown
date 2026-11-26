// ====================== EVERY CLOCK IS COUNTING DOWN: countdown clocks, the tower, chairs, the hill, the comet ======================
const CDYN = [];                                    // props that move or appear per shot (the collision checker re-reads them every frame)
const NOCOLL = new Set();                           // meshes the collision checker must ignore (the hill's curved surface, glows)
// ---------- a number plate whose text can change; textures are cached per text ----------
const PLATES = {};
function plateTex(txt, fg = '#ffd43b', bg = '#16161e') { const k = txt + fg + bg; if (PLATES[k]) return PLATES[k];
  return PLATES[k] = canvasTex(1024, 320, (g, W2, H2) => { g.fillStyle = bg; g.fillRect(0, 0, W2, H2); g.strokeStyle = fg; g.lineWidth = 16; g.strokeRect(14, 14, W2 - 28, H2 - 28);
    let fs = 200; g.font = `900 ${fs}px Cap, sans-serif`; const mw = g.measureText(txt).width; if (mw > W2 - 120) fs *= (W2 - 120) / mw;
    g.font = `900 ${fs}px Cap, sans-serif`; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W2 / 2, H2 / 2 + fs * 0.05); }); }
// ---------- a clock with hands that run backwards, and its countdown plate below ----------
function mkClock(r, o = {}) {
  const g = new THREE.Group(), faceM = M(o.face || '#fffdf2', { roughness: 0.5, emissive: '#fff2c0', emissiveIntensity: 0 });
  const fc = cyl(r, 0.2, faceM, 0, 0, 0, g, 40); fc.rotation.x = PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.08, 10, 40), M(o.rim || '#8a5a34', { roughness: 0.5 })); rim.position.z = 0.04; rim.castShadow = true; g.add(rim);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, big = i % 3 === 0; const t = box(r * (big ? 0.09 : 0.05), r * (big ? 0.22 : 0.13), 0.06, '#2b2d42', Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8, 0.13, g); t.rotation.z = -a; t.castShadow = false; }
  const hm = new THREE.Group(), hh = new THREE.Group(); hm.position.z = 0.2; hh.position.z = 0.15; g.add(hm, hh);
  box(r * 0.07, r * 0.9, 0.05, '#1b1b22', 0, r * 0.4, 0, hm).castShadow = false; box(r * 0.11, r * 0.58, 0.05, '#1b1b22', 0, r * 0.25, 0, hh).castShadow = false;
  const cap = cyl(r * 0.08, 0.14, '#c0392b', 0, 0, 0.24, g, 12); cap.rotation.x = PI / 2;
  const pw = o.pw || r * 2.2, ph = pw * 0.3125, py = -(r * 1.12 + ph / 2);
  box(pw + 0.2, ph + 0.2, 0.2, o.rim || '#8a5a34', 0, py, -0.02, g);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: plateTex('14 DAYS'), roughness: 0.6, emissive: '#ffffff', emissiveMap: plateTex('14 DAYS'), emissiveIntensity: 0.15 }));
  plate.position.set(0, py, 0.09); g.add(plate);
  return { g, hm, hh, plate, faceM, r, py, ph };
}
// t: seconds; rate: turns per second of the minute hand (backwards = counter-clockwise); txt: the plate
function runClock(ck, t, txt, rate = 0.18, glow = 0) { ck.hm.rotation.z = 1.1 + t * rate * TAU; ck.hh.rotation.z = 2.3 + t * rate * TAU / 12; if (txt !== undefined) { const tx = plateTex(txt); ck.plate.material.map = tx; ck.plate.material.emissiveMap = tx; }
  ck.faceM.emissiveIntensity = glow; ck.plate.material.emissiveIntensity = 0.15 + glow * 0.9; }

// ---------- the kitchen clock (above Milo's living-room window) ----------
const KCK = mkClock(1.35, { pw: 3.4 }); KCK.g.position.set(404, 14.0, -7.82); scene.add(KCK.g);
// ---------- the bakery clock, standing on the bakery roof ----------
const BCK = mkClock(1.5, { pw: 3.6, rim: '#c2185b' }); BCK.g.position.set(1.2, 15.9, -19.9); scene.add(BCK.g);
for (const dx of [-1.2, 1.2]) box(0.3, 2.6, 0.3, '#c2185b', 1.2 + dx, 13.0, -20.05);
// ---------- the clock tower (used twice: in town, and far below the hill) ----------
function mkTower(x, z, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry || 0; scene.add(g); const BR = { fab: 'brick', c: '#c9a36b', bump: 2 };
  box(8, 30, 8, BR, 0, 15, 0, g); box(9.2, 1.0, 9.2, '#8a6a3f', 0, 30.5, 0, g); box(8.6, 0.8, 8.6, '#8a6a3f', 0, 0.4, 0, g);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 8, 4), fabricMat({ fab: 'roof', c: '#3f66b8', bump: 2 }, 5, 3)); roof.rotation.y = PI / 4; roof.position.set(0, 35, 0); roof.castShadow = true; g.add(roof);
  const ck = mkClock(3.2, { pw: 6.4 }); ck.g.position.set(0, 23.6, 4.03); g.add(ck.g);
  box(3.2, 5.2, 0.3, { fab: 'planks', c: '#6b4a2f', bump: 1.2 }, -1.8, 2.6 + 0.8, 4.08, g); box(3.8, 0.4, 0.5, '#8a6a3f', -1.8, 6.2, 4.1, g);
  for (const s of [-1, 1]) for (const y of [10.5, 15]) { box(1.4, 2.4, 0.3, '#2b2118', s * 2.3, y, 4.05, g); box(1.8, 0.3, 0.5, '#8a6a3f', s * 2.3, y - 1.35, 4.1, g); }
  let wheel = null; if (o.wheel) { wheel = new THREE.Group(); wheel.position.set(2.4, 3.95, 4.35); g.add(wheel); const W = M('#6b4a2f', { roughness: 0.6 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.13, 8, 28), W); ring.castShadow = true; wheel.add(ring); for (let i = 0; i < 4; i++) { const sp = box(0.14, 2.3, 0.12, W, 0, 0, 0, wheel); sp.rotation.z = i * PI / 4; } const hub = cyl(0.3, 0.5, '#2b2d42', 0, 0, -0.05, wheel, 12); hub.rotation.x = PI / 2;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, k = cyl(0.12, 0.6, '#d9a441', Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0, wheel, 8); k.rotation.z = a + PI / 2; } }
  return { g, ck, wheel }; }
const TOWER = mkTower(-9.3, -32, { wheel: true }); TOWER.g.updateMatrixWorld(true);
const TFACE = new THREE.Vector3(-9.3, 23.6, -27.9), TPLATE = new THREE.Vector3(-9.3, 23.6 + TOWER.ck.py, -27.9), TWHEEL = new THREE.Vector3(-9.3 + 2.4, 3.95, -27.65);

// ---------- chairs (seat top 0.5 above the floor; origin on the floor under the sitter's hips, facing +z) ----------
function mkChair(col, col2 = '#ffffff') { const g = new THREE.Group(), FR = M('#b9bcc6', { metalness: 0.5, roughness: 0.4 }), CL = { fab: 'stripes', c: col, c2: col2, n: 3 };
  box(2.5, 0.16, 1.95, CL, 0, 0.42, -0.5, g); for (const [dx, dz] of [[-1.15, -1.35], [1.15, -1.35], [-1.15, 0.35], [1.15, 0.35]]) box(0.14, 0.34, 0.14, FR, dx, 0.17, dz, g);
  const bk = box(2.5, 2.7, 0.16, CL, 0, 1.75, -1.62, g); bk.rotation.x = -0.12; for (const s of [-1, 1]) { const p = box(0.14, 3.1, 0.14, FR, s * 1.3, 1.55, -1.62, g); p.rotation.x = -0.12; }
  return g; }
const CHAIRCOL = [['#e03131', '#ffffff'], ['#2a74f0', '#ffffff'], ['#2f9d55', '#ffffff'], ['#ffd43b', '#ff8a1f'], ['#8f5bff', '#ffffff'], ['#ff8a1f', '#ffffff'], ['#22c7b8', '#ffffff']];
// a sofa (for the mailman); origin on the floor under the centre of the seat
function mkSofa() { const g = new THREE.Group(), C = { fab: 'knit', c: '#8f3b3b' }, C2 = { fab: 'knit', c: '#a84848' };
  g.add(at(rbox(5.8, 0.34, 2.0, C, 0.15), 0, 0.2, -0.62), at(rbox(5.8, 2.8, 0.7, C, 0.25), 0, 1.4, -1.95)); for (const s of [-1, 1]) g.add(at(rbox(0.6, 1.3, 2.6, C, 0.2), s * 3.25, 0.75, -0.95));
  for (const s of [-1, 1]) g.add(at(rbox(2.6, 0.12, 1.7, C2, 0.05), s * 1.35, 0.43, -0.6)); for (const [dx, dz] of [[-2.9, -2.1], [2.9, -2.1], [-2.9, 0.2], [2.9, 0.2]]) box(0.25, 0.2, 0.25, '#3a2a1c', dx, 0.08, dz, g);
  g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return g; }
// carried props, fixed to a character's body (they move with the walk bob); upside down above the head, resting on both hands
const CARRY = {};
function carryProp(c, key, obj, y, z = 0.35) { const g = new THREE.Group(); g.add(obj); g.position.set(0, y, z); g.visible = false; c.body.add(g); (CARRY[c.o.name] ||= {})[key] = g; return g; }
const upside = (o, dy = 0) => { o.rotation.z = PI; o.position.y = dy; return o; };
const flipChair = (col, col2) => { const ch = mkChair(col, col2); return upside(ch, 0); };
// pose: both arms up, hands a little forward, holding what sits on them
function carryP(c, t, k = 1, out = 0.02) { for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(lerp(0, -2.8, k) + sin(t * 4.4) * 0.03, 0, s * out * k); l.el.rotation.set(-0.1 * k, 0, 0); } }
const CARRYOUT = { pell: 0.14, painter: 0.12 };

// ---------- the hill (its own set, far west of town at x = -600), the town below it, and the comet ----------
const HILL = new THREE.Group(); scene.add(HILL);
const HX0 = -600, HZ0 = 0, HTOP = 20, HR0 = 27, HR1 = 112;
const hillY = (x, z) => { const r = Math.hypot(x - HX0, z - HZ0), t = Math.min(1, Math.max(0, (r - HR0) / (HR1 - HR0))); return HTOP * (1 - t * t * (3 - 2 * t)); };
{ const pts = []; for (let i = 0; i <= 60; i++) { const r = HR1 + 2 - i * (HR1 + 2) / 60; pts.push(new THREE.Vector2(r, hillY(HX0 + r, HZ0) - 0.02)); } pts.push(new THREE.Vector2(0, HTOP - 0.02));
  const t = canvasTex(1024, 1024, (g) => { g.fillStyle = '#3f9e4a'; g.fillRect(0, 0, 1024, 1024); const r = rng(9); for (let i = 0; i < 22000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(200,255,160,0.18)' : 'rgba(0,50,10,0.18)'; g.fillRect(r() * 1024, r() * 1024, 2, 5); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 10);
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.position.set(HX0, 0, HZ0); m.receiveShadow = true; HILL.add(m); NOCOLL.add(m);
  const gt = canvasTex(512, 512, (g) => { g.fillStyle = '#3a8f45'; g.fillRect(0, 0, 512, 512); const r = rng(12); for (let i = 0; i < 9000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(200,255,160,0.15)' : 'rgba(0,50,10,0.15)'; g.fillRect(r() * 512, r() * 512, 2, 4); } });
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(40, 40); const gm = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.95 })); gm.rotation.x = -PI / 2; gm.position.set(HX0, -0.05, HZ0 + 60); gm.receiveShadow = true; HILL.add(gm); }
// grass tufts on the hill, so feet on the slope sit in grass
{ const N = 2600, tf = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 0.9, 4), M('#3fb650', { roughness: 0.9 }), N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), r = rng(17);
  for (let n = 0; n < N; n++) { const a = r() * TAU, rr = Math.sqrt(r()) * HR1, x = HX0 + Math.cos(a) * rr, z = HZ0 + Math.sin(a) * rr, s = 0.4 + r() * 0.5; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5));
    m.compose(new THREE.Vector3(x, hillY(x, z) + 0.36 * s, z), q, new THREE.Vector3(s, s, s)); tf.setMatrixAt(n, m); col.setHSL(0.32 + r() * 0.05, 0.55, 0.3 + r() * 0.2); tf.setColorAt(n, col); }
  tf.receiveShadow = true; HILL.add(tf); NOCOLL.add(tf); }
// pines all round the foot of the hill, and the town below it (toward +z)
const hpine = (x, z, s, c) => { const g = new THREE.Group(); g.position.set(x, 0, z); HILL.add(g); cyl(0.45 * s, 3 * s, '#5a3a22', 0, 1.5 * s, 0, g, 8); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry((3.4 - i * 0.7) * s, 4.2 * s, 7), M(c, { flatShading: true })); m.position.set(0, (3.6 + i * 2.5) * s, 0); m.castShadow = true; g.add(m); } };
{ const r = rng(61); for (let i = 0; i < 120; i++) { const a = r() * TAU, rr = HR1 + 8 + r() * 90, x = HX0 + Math.cos(a) * rr, z = HZ0 + Math.sin(a) * rr; if (z > HZ0 + 90 && Math.abs(x - HX0) < 95) continue; hpine(x, z, 1.2 + r() * 1.2, r() > 0.5 ? '#1f6b45' : '#236f4c'); } }
const TOWN_LIT = [];                                 // one window material per house, so the lights can go out one by one
{ const r = rng(71); const cols = [['#e9d8a6', '#5b4a8a'], ['#9fc5e8', '#4a5568'], ['#f6e7c8', '#3f66b8'], ['#d9c2ef', '#7443e0'], ['#f2a7b5', '#fff6e6'], ['#bfe3b4', '#2f7d4f']];
  const spots = []; for (let i = 0; i < 26; i++) { const x = HX0 - 80 + (i % 9) * 20 + (r() - 0.5) * 6, z = HZ0 + 128 + Math.floor(i / 9) * 24 + (r() - 0.5) * 6; if (Math.abs(x - HX0) < 9 && z < HZ0 + 160) continue; spots.push([x, z]); }
  spots.forEach(([x, z], i) => { const [wc, rc] = cols[i % cols.length], g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = (r() - 0.5) * 0.3; HILL.add(g);
    box(12, 8, 10, { fab: 'planks', c: wc, bump: 1.5 }, 0, 4, 0, g); const rf = new THREE.Mesh(new THREE.ConeGeometry(9, 5, 4), M(rc, { roughness: 0.8 })); rf.rotation.y = PI / 4; rf.scale.z = 0.85; rf.position.y = 10.5; rf.castShadow = true; g.add(rf);
    const wm = M('#ffcf70', { emissive: '#ffcf70', emissiveIntensity: 1.6, roughness: 0.3 }); TOWN_LIT.push({ m: wm, i });
    for (const s of [-1, 1]) for (const zz of [-5.06, 5.06]) box(2.4, 2.4, 0.16, wm, s * 3, 4.6, zz, g); }); }
const HTOWER = mkTower(HX0, HZ0 + 150, { ry: PI }); HTOWER.g.removeFromParent(); HILL.add(HTOWER.g);
function townLights(k) { TOWN_LIT.forEach(({ m, i }) => { const on = (i * 0.37) % 1 >= k; m.emissiveIntensity = on ? 1.6 : 0; m.color.set(on ? '#ffcf70' : '#2a3350'); }); }
// the chairs in a row at the top, and the sofa (all facing +z, toward the town and the comet)
const ROWX = { mail: -18.4, pell: -11.6, mom: -7.0, mochi: -2.6, milo: 1.8, gran: 5.9, zara: 10.5, dash: 14.9 }, ROWZ = 0;
const ROW = new THREE.Group(); HILL.add(ROW); CDYN.push(ROW);
const ROWCH = {}; Object.entries(ROWX).forEach(([n, x], i) => { const o = n === 'mail' ? mkSofa() : mkChair(...CHAIRCOL[i % CHAIRCOL.length]); o.position.set(HX0 + x, hillY(HX0 + x, HZ0 + ROWZ), HZ0 + ROWZ); ROW.add(o); ROWCH[n] = o; });
const THERMOS = new THREE.Group(); HILL.add(THERMOS); CDYN.push(THERMOS); cyl(0.42, 1.6, M('#d81b1b', { roughness: 0.35 }), 0, 0.8, 0, THERMOS, 14); cyl(0.36, 0.5, M('#d7dbe6', { metalness: 0.6, roughness: 0.3 }), 0, 1.85, 0, THERMOS, 14);
THERMOS.position.set(HX0 + ROWX.gran + 2.0, HTOP, HZ0 - 2.5);
// the comet: a bright head and a long tail, painted on two camera-facing planes far up in the sky
const COMET = new THREE.Group(); scene.add(COMET);
{ const tail = canvasTex(1024, 256, (g) => { const gr = g.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(190,225,255,0.35)'); gr.addColorStop(0.92, 'rgba(235,248,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 128 - 10); g.quadraticCurveTo(600, 30, 1024, 128 - 22); g.lineTo(1024, 128 + 22); g.quadraticCurveTo(600, 226, 0, 128 + 10); g.closePath(); g.fill();
    const g2 = g.createLinearGradient(0, 0, 1024, 0); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(1, 'rgba(255,255,255,0.9)'); g.fillStyle = g2; g.beginPath(); g.moveTo(80, 128); g.quadraticCurveTo(700, 104, 1024, 120); g.lineTo(1024, 136); g.quadraticCurveTo(700, 152, 80, 128); g.fill(); });
  const tm = new THREE.Mesh(new THREE.PlaneGeometry(120, 28), new THREE.MeshBasicMaterial({ map: tail, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); tm.position.x = -60; COMET.add(tm);
  const head = new THREE.Sprite(GLOW('rgba(255,255,255,1)', 'rgba(170,215,255,0.6)')); head.material.fog = false; head.material.depthWrite = false; head.scale.setScalar(22); COMET.add(head); COMET.userData.head = head; }
COMET.visible = false;
// place the comet: k = 0..1 across the sky; it always faces the camera, tail trailing up-left on screen
function comet(k, glow = 1) { COMET.visible = true; COMET.position.set(HX0 + 40 - k * 150, 108 + sin(k * PI) * 20, HZ0 + 280); COMET.quaternion.copy(camera.quaternion); COMET.rotateZ(-0.38); COMET.scale.setScalar(glow); }
// a tear for Mister Pell
const TEAR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), M('#bfe6ff', { roughness: 0.05, emissive: '#7fb8ff', emissiveIntensity: 0.6 })); TEAR.scale.set(0.8, 1.3, 0.6); walker.neck.add(TEAR); TEAR.visible = false; NOCOLL.add(TEAR);
// the chalkboard Zara does the math on (in the living room, facing +z)
const BOARDP = { x: 398.4, z: -3.2 };
const CHALK = ['1 DAY', '- BREAKFAST', '- SCHOOL', '- DINNER', '- SNACK', '= TONIGHT, 9:00'];
const BOARDT = {}; function boardTex(n) { return BOARDT[n] ||= canvasTex(1024, 768, (g, W2, H2) => { g.fillStyle = '#24543f'; g.fillRect(0, 0, W2, H2); const r = rng(3); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`; g.fillRect(r() * W2, r() * H2, 30 + r() * 120, 3); }
  g.textAlign = 'left'; g.textBaseline = 'middle'; for (let i = 0; i < n; i++) { const last = i === 5; g.font = `900 ${last ? 104 : 98}px Cap, sans-serif`; g.fillStyle = last ? '#ffd43b' : '#f4f4f4'; g.fillText(CHALK[i], 60, 76 + i * 122); } }); }
const BOARD = new THREE.Group(); BOARD.position.set(BOARDP.x, 0, BOARDP.z); scene.add(BOARD); CDYN.push(BOARD);
{ box(8.8, 6.4, 0.3, DARKWOOD, 0, 6.5, 0, BOARD); for (const s of [-1, 1]) { const l = box(0.3, 9.8, 0.3, DARKWOOD, s * 4.0, 4.8, -0.5, BOARD); l.rotation.x = 0.1; } box(8.4, 0.25, 0.6, DARKWOOD, 0, 3.25, 0.35, BOARD);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 5.8), new THREE.MeshStandardMaterial({ map: boardTex(0), roughness: 0.9 })); p.position.set(0, 6.5, 0.16); BOARD.add(p); BOARD.userData.p = p; }
function chalk(n) { BOARD.userData.p.material.map = boardTex(n); }
// snacks around Dash, and the cookie in his hand
const SNACKS = new THREE.Group(); scene.add(SNACKS); CDYN.push(SNACKS);
{ const r = rng(44); const cols = ['#e03131', '#ffd43b', '#2a74f0', '#ff8a1f', '#2f9d55', '#ff6f91'];
  for (let i = 0; i < 9; i++) { const a = -0.6 + i * 0.5 + (r() - 0.5) * 0.2, d = 2.9 + r() * 0.9; const b = box(0.9 + r() * 0.5, 1.2 + r() * 0.6, 0.45, M(cols[i % 6], { roughness: 0.5 }), Math.sin(a) * d, 0.75, Math.cos(a) * d * 0.7 + 0.6, SNACKS); b.rotation.set(0, r() * 2, i % 3 === 0 ? 1.45 : 0); if (i % 3 === 0) b.position.y = 0.26; }
  for (let i = 0; i < 7; i++) { const a = r() * TAU, d = 2.4 + r() * 1.8; const w = box(0.7, 0.04, 0.5, M(cols[(i + 2) % 6], { roughness: 0.4 }), Math.sin(a) * d, 0.03, Math.cos(a) * d, SNACKS); w.rotation.y = r() * 3; w.castShadow = false; } }
const COOKIE = cyl(0.36, 0.12, M('#c98a4b', { roughness: 0.8 }), 0, -1.08, 0.38, dash.aR.el, 16); COOKIE.rotation.x = PI / 2; for (let i = 0; i < 4; i++) { const ch = box(0.08, 0.08, 0.04, '#4a2a14', -0.15 + (i % 2) * 0.28, -0.12 + Math.floor(i / 2) * 0.22, 0.07, COOKIE); ch.rotation.x = -PI / 2; } COOKIE.visible = false; NOCOLL.add(COOKIE);
// cereal on the kitchen table
const BOWL = new THREE.Group(); BOWL.position.set(406.4, 3.33, -1.95); scene.add(BOWL); cyl(0.55, 0.55, M('#ffffff', { roughness: 0.3 }), 0, 0.3, 0, BOWL, 20, 0.85); cyl(0.78, 0.06, M('#fff6e0'), 0, 0.56, 0, BOWL, 20);
{ const r = rng(2); for (let i = 0; i < 9; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.045, 6, 10), M(['#ff8a1f', '#ffd43b', '#e03131'][i % 3])); o.position.set((r() - 0.5) * 1.0, 0.62, (r() - 0.5) * 1.0); o.rotation.x = PI / 2; BOWL.add(o); } }
// Grandma's blanket over her knees (on the hill), and the rolled blanket Mom carries
const LAPB = new THREE.Group(); gran.body.add(LAPB); LAPB.add(at(rbox(2.4, 0.22, 1.9, { fab: 'plaid', c: '#c0392b', d: '#5a1a12', l: '#ffe9a8', n: 2 }, 0.08), 0, -0.02 + 0.5, 1.15)); LAPB.visible = false;
const ROLL = new THREE.Group(); { const rl = cyl(0.62, 3.6, fabricMat({ fab: 'plaid', c: '#2a74f0', d: '#0b2a6b', l: '#ffd84d', n: 2 }, 2, 1), 0, 0, 0, ROLL, 16); rl.rotation.z = PI / 2; }
// what everybody carries up the hill: chairs held upright above the head (the seat rests on both raised hands, the chair legs pass beside the head)
const CHY = 3.52;                                     // body height of a carried chair's origin (its seat bottom sits on the hands' tops)
[[milo, 3], [zara, 4], [dash, 1], [mochi, 6], [mom, 5], [t2, 2], [k1, 5], [k2, 3], [painter, 1]].forEach(([c, i]) => { const ch = mkChair(...CHAIRCOL[i]); if (c === painter) ch.scale.x = 1.25; carryProp(c, 'chair', ch, CHY); });
{ const two = new THREE.Group(), a = mkChair(...CHAIRCOL[2]), b = mkChair(...CHAIRCOL[0]); b.position.set(0, 0.5, -0.1); two.add(a, b); two.scale.x = 1.3; carryProp(walker, 'chairs', two, CHY); }
carryProp(mail, 'sofa', mkSofa(), CHY + 0.24, 0.2);
{ const th = new THREE.Group(); cyl(0.3, 1.0, M('#d81b1b', { roughness: 0.35 }), 0, 0.5, 0, th, 14); cyl(0.25, 0.4, M('#d7dbe6', { metalness: 0.6, roughness: 0.3 }), 0, 1.2, 0, th, 14); th.position.set(0, -2.12, 0.05); th.visible = false; gran.aR.el.add(th); CARRY.gran = { thermos: th }; }
{ const g = new THREE.Group(); g.add(ROLL); g.position.set(0, 0.95, 1.5); g.visible = false; mom.body.add(g); CARRY.mom.roll = g; }
MOODS.hill = { ...MOODS.night, hs: '#8aa6ec', hi: 1.45, sc: '#b8ccff', si: 1.7, ex: 1.12 }; CLOUDCOL.hill = CLOUDCOL.night;
MOODS.lit = { ...MOODS.night, sky: skyTex([[0, '#0d1d4d'], [0.6, '#2a4a8a'], [1, '#5577b8']], 260), hs: '#9fb8f0', hi: 1.75, sc: '#e6f2ff', si: 2.1, ex: 1.14 }; CLOUDCOL.lit = CLOUDCOL.night;
function cprReset() { COMET.visible = false; ROW.visible = false; THERMOS.visible = false; TEAR.visible = false; BOARD.visible = false; SNACKS.visible = false; COOKIE.visible = false; LAPB.visible = false; townLights(0);
  for (const n in CARRY) for (const k in CARRY[n]) CARRY[n][k].visible = false; for (const ck of [KCK, BCK, TOWER.ck, HTOWER.ck]) runClock(ck, 0, undefined, 0, 0); }
// Zara's pleated skirt is soft cloth: when she sits it lies over her thighs, so it is not a solid part for the collision check
{ const sk = zara.links[0].parts.findIndex(p => { const g = p.mesh.geometry; g.computeBoundingBox(); const sz = g.boundingBox.getSize(new THREE.Vector3()); return Math.abs(sz.x - 2.06) < 0.02 && Math.abs(sz.y - 0.4) < 0.02; }); if (sk >= 0) zara.links[0].parts.splice(sk, 1); }
