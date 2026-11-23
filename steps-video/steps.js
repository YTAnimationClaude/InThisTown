// ====================== A MILLION STEPS: props ======================
LF.visible = false; DYNP.push(LF); board.visible = false;                                   // the previous story's crate and notice board are not in this one
// ---------- shoe counters: a small display on everybody's right toe, redrawn only when its number changes ----------
function ctrDraw(o, n) { if (o.val === n) return; o.val = n; const g = o.g, W2 = 256, H2 = 96; g.fillStyle = '#07140e'; g.fillRect(0, 0, W2, H2); g.strokeStyle = '#33443c'; g.lineWidth = 6; g.strokeRect(3, 3, W2 - 6, H2 - 6);
  const txt = n.toLocaleString('en-US'); let fs = 78; g.font = `900 ${fs}px Cap, sans-serif`; const mw = g.measureText(txt).width; if (mw > W2 - 30) fs *= (W2 - 30) / mw; g.font = `900 ${fs}px Cap, sans-serif`;
  g.fillStyle = n === 0 ? '#ff5252' : n <= 999 ? '#ffb02e' : '#7dffb0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W2 / 2, H2 / 2 + fs * 0.06); o.tex.needsUpdate = true; }
function mkCtr() { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const g = new THREE.Group(); g.add(at(rbox(1.0, 0.46, 0.22, '#23252e', 0.06), 0, 0, 0)); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.34), new THREE.MeshBasicMaterial({ map: tex, fog: false })); p.position.z = 0.116; g.add(p);
  g.position.set(0, 0.06, 0.7); g.rotation.x = -0.95; return { grp: g, tex, g: cv.getContext('2d'), val: -1 }; }
const CBASE = { milo: 912440, zara: 870412, dash: 500003, mochi: 998412, gran: 212, mail: 430118, t1: 0, t2: 612904, k1: 990120, k2: 985004, mom: 655310, painter: 590777 };
const CTR = {};
// a small bird that has made itself at home on Mister Pell's hat
{ const B = '#4aa3ff', g = new THREE.Group(); g.position.set(0.3, 2.2, 0.15); g.rotation.y = 0.5; t1.neck.add(g); g.add(at(rbox(0.5, 0.42, 0.62, B, 0.16), 0, 0.24, 0), at(rbox(0.36, 0.36, 0.36, B, 0.12), 0, 0.56, 0.22), at(rbox(0.12, 0.1, 0.22, '#ffb02e', 0.03), 0, 0.54, 0.47), at(rbox(0.18, 0.1, 0.42, '#2a74f0', 0.04), 0, 0.3, -0.42, 0.4));
  for (const s of [-1, 1]) g.add(at(rbox(0.07, 0.07, 0.05, '#15151c', 0.02), s * 0.13, 0.62, 0.39)); }
for (const c of ALL) { const o = mkCtr(); c.lR.ft.add(o.grp); CTR[c.o.name] = o; ctrDraw(o, CBASE[c.o.name] ?? 700000); registerColliders(c); }
const ctr = (c, n) => ctrDraw(CTR[c.o.name], Math.max(0, Math.round(n)));
const ctrPos = (c) => { const g = CTR[c.o.name].grp; g.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(g.matrixWorld); };
// Grandma's shoes, left by the door (same shoe as the rig's, with her counter)
const GSHOES = new THREE.Group(); scene.add(GSHOES); const GCTR = mkCtr();
for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * 0.64, 0.3, 0); f.rotation.y = -s * 0.1; GSHOES.add(f); f.add(at(rbox(1.0, 0.36, 1.14, '#8a5a2b', 0.12), 0, -0.1, 0.08), at(rbox(1.03, 0.1, 1.17, '#22242e', 0.04), 0, -0.25, 0.08), at(rbox(0.72, 0.1, 0.62, '#3a2415', 0.05), 0, 0.06, -0.12));
  if (s > 0) f.add(GCTR.grp); }
box(3.4, 0.06, 2.2, { fab: 'knit', c: '#cfe3d6' }, 0, 0.03, 0.15, GSHOES).castShadow = false;
// ---------- wagon (origin on the ground under the middle of the bed, front = +z) ----------
const WAGON = new THREE.Group(); scene.add(WAGON); { const R = M('#e03131', { roughness: 0.45 }), R2 = M('#c22626', { roughness: 0.5 });
  box(2.3, 0.2, 3.0, R, 0, 0.75, 0, WAGON); for (const s of [-1, 1]) { box(0.2, 0.65, 3.4, R2, s * 1.25, 0.97, 0, WAGON); box(2.3, 0.65, 0.2, R2, 0, 0.97, s * 1.6, WAGON); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = cyl(0.5, 0.3, '#1b1b22', sx * 1.52, 0.5, sz * 1.05, WAGON, 18); w.rotation.z = PI / 2; const h = cyl(0.2, 0.34, '#f4f4f4', sx * 1.52, 0.5, sz * 1.05, WAGON, 12); h.rotation.z = PI / 2; } }
const WH = cyl(0.07, 1, '#2b2d42', 0, 0, 0, scene, 8), WG = at(rbox(0.9, 0.16, 0.16, '#2b2d42', 0.06), 0, 0, 0); scene.add(WG);
const WFLOOR = 0.85;                                                                          // top of the wagon bed above its origin
// place the wagon; the handle runs from its front to just short of `hand` (a world position), or rests forward on the ground side
function wagon(x, y, z, ry, hand) { WAGON.visible = WH.visible = WG.visible = true; WAGON.position.set(x, y, z); WAGON.rotation.set(0, ry, 0); const e = new THREE.Euler(0, ry, 0), p = new THREE.Vector3(0, 0.8, 1.72).applyEuler(e).add(WAGON.position);
  const q = hand ? hand.clone().add(p.clone().sub(hand).normalize().multiplyScalar(0.78)) : new THREE.Vector3(0, 0.45, 4.1).applyEuler(e).add(WAGON.position); const d = q.clone().sub(p), len = d.length();
  WH.position.copy(p).addScaledVector(d, 0.5); WH.scale.set(1, len, 1); WH.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); WG.position.copy(q); WG.rotation.set(0, ry, 0); }
// someone riding in the wagon: sitting on the bed, legs straight out
function ride(c, x, y, z, ry) { const e = new THREE.Euler(0, ry, 0), p = new THREE.Vector3(0, WFLOOR + 1.18, -0.72).applyEuler(e); Fl(c, x + p.x, y + p.y, z + p.z, 0, ry, 0); for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.5; l.el.rotation.x = 0.08; } return c; }
// the puller walks ahead of the wagon with the left arm reaching back; returns the hand position for the handle
function puller(c, x, y, z, ry, t, f = 5, amp = 0.4) { const e = new THREE.Euler(0, ry, 0), p = new THREE.Vector3(1.5, 0, 4.9).applyEuler(e); A(c, x + p.x, z + p.z, ry, y); walkP(c, t, f, amp); c.aL.sh.rotation.set(0.85, 0, -0.05); c.aL.el.rotation.set(0, 0, 0); c.aR.sh.rotation.x *= 0.6;
  ground(c); c.aL.el.updateWorldMatrix(true, false); return c.aL.el.localToWorld(new THREE.Vector3(0, -0.85, 0)); }
// ---------- bus stop (movable: it travels with Mister Pell) ----------
const BUS = new THREE.Group(); scene.add(BUS); cyl(0.14, 7.6, '#8d93a8', 0, 3.8, 0, BUS, 10); cyl(0.5, 0.2, '#5b6478', 0, 0.1, 0, BUS, 14); box(2.8, 2.6, 0.34, '#1f4fa8', 0, 6.5, 0, BUS); box(1.9, 0.9, 0.34, '#d9c9a3', 0, 4.5, 0, BUS);
for (const s of [1, -1]) { const l = label('BUS\nSTOP', 2.6, 2.4, { bg: '#2a74f0', fg: '#ffffff', border: '#ffffff' }); l.position.set(0, 6.5, s * 0.18); const tt = label('NEXT BUS 9:15', 1.8, 0.8, { bg: '#fffdf2', fg: '#1b1b22' }); tt.position.set(0, 4.5, s * 0.18); if (s < 0) { l.rotation.y = PI; tt.rotation.y = PI; } BUS.add(l, tt); }
const BUSHOME = [-43.6, 0.3, -9.9];
// ---------- town notice outside the hall ----------
{ const g = new THREE.Group(); g.position.set(74, 0, -12.4); scene.add(g); for (const dx of [-1.9, 1.9]) box(0.2, 6.3, 0.2, DARKWOOD, dx, 3.15, 0, g); box(5.0, 3.6, 0.3, DARKWOOD, 0, 7.5, 0, g); const l = label('TOWN RULES\nNO SHARING STEPS\nNO SPARE STEPS\nNO REFUNDS', 4.6, 3.2, { bg: '#fffdf2', fg: '#c81e1e', border: '#c81e1e' }); l.position.set(0, 7.5, 0.16); g.add(l); }
// ---------- the square: paving, low benches, string lights, the band's drum ----------
box(25, 0.34, 8.75, TX.plaza, 56, 0.17, -15.125); const SQY = 0.34, SEAT = SQY + 0.52;
function lowBench(x, z, ry, len) { const g = new THREE.Group(); g.position.set(x, SQY, z); g.rotation.y = ry; scene.add(g); box(len, 0.2, 1.3, WOOD, 0, 0.42, 0, g); for (const dx of [-len / 2 + 0.6, len / 2 - 0.6]) box(0.3, 0.32, 1.1, '#2b2d42', dx, 0.16, 0, g); }
lowBench(46.3, -14.4, PI / 2, 7.6); lowBench(65.7, -14.4, -PI / 2, 7.6); lowBench(51.6, -17.0, 0, 4.6);
// sit on something whose top is at `top`: thighs level, shins down, feet flat on the ground below
function sitOn(c, x, z, ry, top = SEAT) { Fl(c, x, top + 1.02, z, 0, ry, 0); sitP(c, 1.5); c.aR.sh.rotation.z = 0.03; c.aL.sh.rotation.z = -0.03; if (c === zara) { ZSKIRT.scale.z = 0.7; ZSKIRT.position.z = -0.12; } return c; }
const ZSKIRT = zara.body.children.find(m => m.isMesh && Math.abs(localBox(m).h.z - 0.65) < 0.01 && Math.abs(localBox(m).h.y - 0.2) < 0.01);
const BULBM = ['#ffd27a', '#ff9ec4', '#9ad8ff', '#b6f59a'].map(c => M(c, { emissive: c, emissiveIntensity: 0.3, roughness: 0.4 })), WIRE = M('#2b2d42');
function stringLights(a, b, sag = 1.5, n = 11) { let prev = null; for (let i = 0; i <= n; i++) { const k = i / n, p = new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), k); p.y -= sag * 4 * k * (1 - k);
    if (prev) { const d = p.clone().sub(prev), w = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, d.length(), 5), WIRE); w.position.copy(prev).addScaledVector(d, 0.5); w.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); scene.add(w); }
    if (i > 0 && i < n) { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), BULBM[i % 4]); bl.position.set(p.x, p.y - 0.26, p.z); scene.add(bl); } prev = p; } }
const LP = [[44.4, 9.2, -9.6], [67.6, 9.2, -9.6]], HP = [[47.4, 11.4, -19.3], [64.6, 11.4, -19.3]];
for (const [x, , z] of LP) { cyl(0.16, 9.2, '#2b2d42', x, 4.6, z, scene, 10); cyl(0.4, 0.3, '#2b2d42', x, 0.45, z, scene, 10); }
stringLights(LP[0], LP[1], 1.3, 13); stringLights(LP[0], HP[1], 1.6, 15); stringLights(LP[1], HP[0], 1.6, 15); stringLights(LP[0], HP[0], 1.0, 7); stringLights(LP[1], HP[1], 1.0, 7);
const danceLight = new THREE.PointLight('#ffc98a', 0, 70, 1.3); danceLight.position.set(56, 8.5, -11); scene.add(danceLight);
const roadLight = new THREE.PointLight('#ffd9a8', 0, 60, 1.3); roadLight.position.set(56, 9, 2); scene.add(roadLight);
const fillL = new THREE.PointLight('#cfd8ff', 0, 50, 1.2); scene.add(fillL); const porchL = new THREE.PointLight('#ffc27a', 0, 40, 1.4); porchL.position.set(-21.6, 6.0, -18.2); scene.add(porchL);
const fill = (x, y, z, i = 40, col = '#cfd8ff') => { fillL.position.set(x, y, z); fillL.intensity = i; fillL.color.set(col); };
function lights(k, dl = 70) { BULBM.forEach(m => { m.emissiveIntensity = 0.15 + 2.6 * k; }); danceLight.intensity = dl * k; roadLight.intensity = dl * 0.8 * k; }
const DRUM = new THREE.Group(); DRUM.position.set(56, SQY, -16.6); scene.add(DRUM); cyl(0.95, 1.0, M('#c0392b', { roughness: 0.4 }), 0, 1.75, 0, DRUM, 24); cyl(0.99, 0.12, '#fff6e6', 0, 2.3, 0, DRUM, 24); cyl(0.99, 0.12, '#d9a441', 0, 1.2, 0, DRUM, 24); for (const a of [0.5, 2.6, 4.7]) box(0.14, 1.2, 0.14, '#2b2d42', Math.cos(a) * 0.6, 0.6, Math.sin(a) * 0.6, DRUM);
// ---------- Grandma's chair on Milo's porch ----------
const PCX = -20.6, PCZ = -18.05, PSEAT = 1.2 + 0.52;
{ const g = new THREE.Group(); g.position.set(PCX, 1.2, PCZ); scene.add(g); box(2.3, 0.2, 1.08, WHITE, 0, 0.3, -0.08, g); box(2.1, 0.12, 0.92, { fab: 'knit', c: '#b06ad9' }, 0, 0.46, -0.08, g).castShadow = false; box(2.3, 2.1, 0.2, WHITE, 0, 1.25, -0.72, g);
  for (const dx of [-0.95, 0.95]) for (const dz of [-0.45, 0.3]) box(0.2, 0.2, 0.2, WHITE, dx, 0.1, dz, g); }
// ---------- small things: tea, letters, the sum Milo worked out on the floor ----------
const CUP = new THREE.Group(); scene.add(CUP); cyl(0.52, 0.07, '#ffffff', 0, 0.035, 0, CUP, 20); cyl(0.26, 0.42, '#ffffff', 0, 0.28, 0, CUP, 18, 0.34); cyl(0.3, 0.03, '#b5651d', 0, 0.48, 0, CUP, 18).castShadow = false; CUP.add(at(rbox(0.1, 0.26, 0.26, '#ffffff', 0.04), 0.42, 0.28, 0));
function mkLetter() { const g = new THREE.Group(); g.add(at(rbox(1.0, 0.66, 0.05, '#fffdf2', 0.02), 0, 0, 0)); for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.24), new THREE.MeshBasicMaterial({ color: '#e03131' })); m.position.set(0.32, 0.14, s * 0.03); if (s < 0) m.rotation.y = PI; g.add(m);
    const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.05), new THREE.MeshBasicMaterial({ color: '#8d93a8' })); ln.position.set(-0.15, -0.08, s * 0.03); if (s < 0) ln.rotation.y = PI; g.add(ln); } scene.add(g); return g; }
const LETTERS = [mkLetter(), mkLetter(), mkLetter()];
const MATHP = new THREE.Group(); scene.add(MATHP); box(4.4, 0.04, 5.4, '#fffdf2', 0, 0.02, 0, MATHP).castShadow = false; { const l = label('212 STEPS\nKITCHEN = 30\nMAILBOX = 44\nONE WEEK', 4.2, 5.2, { bg: '#fffdf2', fg: '#1b1b22' }); l.rotation.x = -PI / 2; l.position.y = 0.045; MATHP.add(l); }
const onHand = (c, o, arm = 'aR', lift = 0.58) => { c[arm].el.updateWorldMatrix(true, false); const p = c[arm].el.localToWorld(new THREE.Vector3(0, -0.85, 0)); o.visible = true; o.position.set(p.x, p.y + lift, p.z); return o; };
const STEPP = [GSHOES, WAGON, WH, WG, BUS, CUP, MATHP, ...LETTERS]; DYNP.push(...STEPP);
function stepsReset() { STEPP.forEach(o => { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }); WH.scale.set(1, 1, 1); BUS.visible = true; BUS.position.set(...BUSHOME); ctrDraw(GCTR, 212); for (const c of ALL) ctrDraw(CTR[c.o.name], CBASE[c.o.name] ?? 700000); lights(0); fillL.intensity = 0; porchL.intensity = 0; ZSKIRT.scale.z = 1; ZSKIRT.position.z = 0; }

// far-away sets (Milo's hall, the classroom) are drawn only while the camera is inside them: from town they showed up as boxes on the horizon
scene.updateMatrixWorld(true);
for (const o of scene.children) { if (!(o.isMesh || o.isGroup) || ALL.some(c => c.root === o)) continue; const bb = new THREE.Box3().setFromObject(o); if (bb.isEmpty()) continue; const cx = (bb.min.x + bb.max.x) / 2, L = cx > 330 && cx < 470 ? 1 : cx > 500 ? 2 : 0; if (L) o.traverse(m => m.layers.set(L)); }
function farSets() { const x = camera.position.x; camera.layers.set(0); if (x > 330 && x < 470) camera.layers.enable(1); if (x > 500) camera.layers.enable(2); }
