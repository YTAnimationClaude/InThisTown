// ====================== THE SAME GAME OF TAG: props and sets ======================
const TDYN = [];                                                   // props that move or hide: the collision check re-reads them every frame
// ---------- hedges along the front of Milo's house and the house next door (they replace the picket fences there) ----------
const LEAFA = M('#2c8f4a', { flatShading: true, roughness: 0.85 }), LEAFB = M('#247a3f', { flatShading: true, roughness: 0.85 }), LEAFC = M('#37a35a', { flatShading: true, roughness: 0.85 });
const HEDGE_Z = -12.3;
function hedge(x0, x1, z = HEDGE_Z, h = 4.0, seed = 1) { const g = new THREE.Group(); scene.add(g); const r = rng(seed);
  box(x1 - x0, h - 0.7, 1.0, { fab: 'fleece', c: '#2a7f43', bump: 2.6 }, (x0 + x1) / 2, (h - 0.7) / 2, z, g);
  for (let x = x0 + 0.45; x <= x1 - 0.4; x += 0.85) for (const [dy, dz, rr] of [[h - 0.7, 0, 0.7], [h * 0.42, 0.3, 0.55], [h * 0.42, -0.3, 0.55], [h * 0.75, 0.3, 0.5], [h * 0.75, -0.3, 0.5]]) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rr * (0.88 + r() * 0.24), 0), [LEAFA, LEAFB, LEAFC][Math.floor(r() * 3)]); m.position.set(x + (r() - 0.5) * 0.25, dy + (r() - 0.5) * 0.2, z + dz); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; g.add(m); }
  return g; }
hedge(-34.2, -32.9, HEDGE_Z, 4.5, 3); const MOMHOLE = hedge(-32.9, -27.7, HEDGE_Z, 4.5, 4); hedge(-27.7, -26.4, HEDGE_Z, 4.5, 5);    // Milo's: the middle part is the one Mom goes through
hedge(-18.6, -13.6, HEDGE_Z, 4.5, 6);
hedge(-60.0, -52.4, HEDGE_Z, 4.0, 7); hedge(-47.6, -40.0, HEDGE_Z, 4.0, 8);                                                       // the house next door
TDYN.push(MOMHOLE);
// leaves that fly when Mom bursts through
const LEAVES = Array.from({ length: 36 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16 + (i % 3) * 0.06, 0), [LEAFA, LEAFB, LEAFC][i % 3]); m.visible = false; scene.add(m); return m; });
function burst(t, x = -30.3) { MOMHOLE.visible = t < 0; if (t < 0) return; const r = rng(9); LEAVES.forEach((m, i) => { const a = r() * TAU, sp = 2 + r() * 4, vy = 3 + r() * 5, vz = 2 + r() * 4, tt = Math.min(t, 2.5);
  const y = 2.0 + r() * 1.6 + vy * tt - 4.9 * tt * tt; m.visible = y > 0.05; m.position.set(x + Math.cos(a) * sp * tt * 0.6, Math.max(0.05, y), HEDGE_Z + 0.3 + vz * tt); m.rotation.set(t * 5 + i, t * 3, 0); }); }

// ---------- Mister Pell's picket gate, standing open into his yard ----------
const GATE = new THREE.Group(); GATE.position.set(-76.0, 0, -11.75); GATE.rotation.y = PI; scene.add(GATE);
for (let k = 0; k < 5; k++) box(0.42, 1.8, 0.1, M('#f4f1e8', { roughness: 0.8 }), 0.45 + k * 0.72, 0.95, 0, GATE); for (const y of [0.6, 1.4]) box(3.5, 0.16, 0.12, WHITE, 1.85, y, -0.08, GATE);
for (const x of [-76.3, -71.7]) { box(0.45, 2.3, 0.45, WHITE, x, 1.15, -11.45); box(0.6, 0.2, 0.6, WHITE, x, 2.35, -11.45); }

// ---------- a blue mailbox on the grass across the street (the mailman is chased around it) ----------
const MBX = -30, MBZ = 15.6;
box(0.5, 2.0, 0.5, '#2b2d42', MBX - 0.8, 1.0, MBZ - 0.6); box(0.5, 2.0, 0.5, '#2b2d42', MBX + 0.8, 1.0, MBZ - 0.6); box(0.5, 2.0, 0.5, '#2b2d42', MBX - 0.8, 1.0, MBZ + 0.6); box(0.5, 2.0, 0.5, '#2b2d42', MBX + 0.8, 1.0, MBZ + 0.6);
rb(2.4, 2.6, 2.0, M('#2a5fd0', { roughness: 0.4 }), MBX, 3.3, MBZ, scene, 0.25); { const c = cyl(1.2, 2.0, M('#2a5fd0', { roughness: 0.4 }), MBX, 4.6, MBZ, scene, 20); c.rotation.x = PI / 2; c.scale.set(1, 1, 0.55); }
box(1.2, 0.16, 0.1, '#1b1b22', MBX, 4.1, MBZ - 1.02); { const l = label('MAIL', 1.9, 0.7, { bg: '#2a5fd0', fg: '#ffffff' }); l.position.set(MBX, 3.0, MBZ - 1.02); l.rotation.y = PI; scene.add(l); const l2 = label('MAIL', 1.9, 0.7, { bg: '#2a5fd0', fg: '#ffffff' }); l2.position.set(MBX, 3.0, MBZ + 1.02); scene.add(l2); }

// ---------- Mister Pell's groceries: a paper bag hanging from his fist, bananas and a loaf on top ----------
const BAG = new THREE.Group(); t1.aL.el.add(BAG); BAG.position.set(0, -1.02, 0);
{ const KR = { fab: 'planks', c: '#c9a06a', bump: 0.6 }; BAG.add(at(rbox(1.15, 1.25, 0.85, KR, 0.06), 0, -1.0, 0), at(rbox(1.18, 0.14, 0.88, '#a8804a', 0.03), 0, -0.42, 0));
  for (const s of [-1, 1]) BAG.add(at(rbox(0.08, 0.42, 0.08, '#8a6a3f', 0.03), 0, -0.2, s * 0.26, s * 0.55, 0, 0));
  BAG.add(at(rbox(0.42, 1.0, 0.42, { fab: 'planks', c: '#e0a050', bump: 0.8 }, 0.16), -0.33, -0.55, -0.2, 0.25, 0, 0.3));
  for (const [dx, rz] of [[0.2, -0.45], [0.36, -0.25], [0.52, -0.05]]) BAG.add(at(rbox(0.22, 0.9, 0.22, M('#ffd43b', { roughness: 0.5 }), 0.09), dx, -0.62, 0.22, -0.2, 0, rz)); }
BAG.visible = false; registerColliders(t1);
// ---------- the mailman's letters, thrown in the air ----------
const LETTERS = Array.from({ length: 9 }, (_, i) => { const g = new THREE.Group(); g.add(at(rbox(0.95, 0.62, 0.05, '#fffdf2', 0.02), 0, 0, 0), at(rbox(0.22, 0.22, 0.06, i % 2 ? '#e03131' : '#2a74f0', 0.02), 0.28, 0.14, 0)); g.visible = false; scene.add(g); TDYN.push(g); return g; });
function throwLetters(t, x, y, z, dir = 1) { const r = rng(17); LETTERS.forEach((g, i) => { const vx = (r() - 0.5) * 5, vy = 6 + r() * 4, vz = (r() - 0.3) * 3 * dir, tt = Math.max(0, t);
  const yy = y + vy * tt - 3.2 * tt * tt; g.visible = t > 0 && yy > 0.2; g.position.set(x + vx * tt, Math.max(0.2, yy), z + vz * tt); g.rotation.set(tt * (3 + i), tt * (2 + i * 0.5), tt * 4); }); }

// ---------- a dog ----------
const DOG = new THREE.Group(); scene.add(DOG); const DOGC = '#c98a4b'; TDYN.push(DOG);
DOG.add(at(rbox(2.4, 1.2, 1.1, { fab: 'fleece', c: DOGC }, 0.2), 0, 1.5, 0), at(rbox(1.1, 1.1, 1.1, { fab: 'fleece', c: DOGC }, 0.25), 1.5, 2.3, 0), at(rbox(0.7, 0.5, 0.7, '#f1dcc0', 0.15), 2.15, 2.1, 0), at(rbox(0.25, 0.25, 0.3, '#1b1b22', 0.08), 2.5, 2.25, 0),
  at(rbox(0.25, 0.7, 0.4, '#8a5a2b', 0.1), 1.3, 2.75, 0.5, 0, 0, 0.3), at(rbox(0.25, 0.7, 0.4, '#8a5a2b', 0.1), 1.3, 2.75, -0.5, 0, 0, 0.3), at(rbox(0.16, 0.16, 0.16, '#1b1b22', 0.05), 2.05, 2.45, 0.3), at(rbox(0.16, 0.16, 0.16, '#1b1b22', 0.05), 2.05, 2.45, -0.3), at(rbox(0.5, 0.1, 0.3, '#ff6f91', 0.04), 2.3, 1.85, 0));
const DOGLEGS = [[-0.8, 0.35], [0.8, 0.35], [-0.8, -0.35], [0.8, -0.35]].map(([x, z]) => { const g = grp(DOG, x, 1.0, z); g.add(at(rbox(0.4, 1.0, 0.4, { fab: 'fleece', c: DOGC }, 0.1), 0, -0.5, 0)); return g; });
const DOGTAIL = grp(DOG, -1.2, 1.9, 0); DOGTAIL.add(at(rbox(0.25, 0.9, 0.25, '#8a5a2b', 0.1), 0, 0.4, 0));
function setDog(x, z, ry, t, run = 1) { DOG.visible = true; DOG.position.set(x, Math.abs(sin(t * 14)) * 0.35 * run, z); DOG.rotation.set(0, ry, 0); DOGLEGS.forEach((l, i) => l.rotation.z = sin(t * 14 + (i % 2) * PI) * 0.8 * run); DOGTAIL.rotation.x = sin(t * 18) * 0.5; }

// ---------- fifty years ago: a moving truck and a pickup ----------
function wheel(g, x, z, r = 0.95) { const w = cyl(r, 0.6, '#1b1b22', x, r, z, g, 18); w.rotation.x = PI / 2; const hub = cyl(0.4, 0.64, '#b9bcc6', x, r, z, g, 12); hub.rotation.x = PI / 2; }
const TRUCK = new THREE.Group(); scene.add(TRUCK); TDYN.push(TRUCK);
{ const g = TRUCK; box(9.6, 6.4, 4.6, { fab: 'planks', c: '#f4f1e8', bump: 0.6 }, -1.6, 4.4, 0, g); box(9.64, 0.9, 4.64, '#e07a2e', -1.6, 5.6, 0, g);
  box(3.6, 3.8, 4.4, M('#e07a2e', { roughness: 0.45 }), 4.8, 3.1, 0, g); box(1.4, 1.6, 4.0, M('#9fd8ff', { roughness: 0.1 }), 6.0, 4.0, 0, g); box(0.3, 0.8, 4.0, '#fff3b0', 6.62, 2.0, 0, g); box(11.6, 0.6, 4.2, '#2b2d42', 0.4, 1.0, 0, g);
  for (const x of [-4.6, -2.4, 4.6]) for (const z of [-2.0, 2.0]) wheel(g, x, z); }
const PICKUP = new THREE.Group(); scene.add(PICKUP); TDYN.push(PICKUP);
{ const g = PICKUP, C = M('#3f8fd6', { roughness: 0.4 }); box(3.6, 3.2, 4.2, C, 2.8, 2.9, 0, g); box(1.3, 1.4, 3.9, M('#9fd8ff', { roughness: 0.1 }), 3.9, 3.6, 0, g); box(2.2, 1.6, 4.2, C, 5.6, 2.1, 0, g); box(0.3, 0.7, 3.8, '#fff3b0', 6.74, 2.2, 0, g);
  box(6.4, 0.5, 4.2, C, -2.2, 1.6, 0, g); for (const s of [-1, 1]) box(6.4, 1.4, 0.3, C, -2.2, 2.5, s * 1.95, g); box(0.3, 1.4, 4.2, C, -5.25, 2.5, 0, g); box(10.2, 0.5, 4.0, '#2b2d42', 0.8, 1.0, 0, g);
  box(2.0, 1.6, 1.8, { fab: 'planks', c: '#c9a06a', bump: 0.5 }, 0.0, 2.65, 1.0, g); box(1.6, 1.2, 1.4, { fab: 'planks', c: '#b98a5a', bump: 0.5 }, 0.0, 4.05, 1.0, g);
  for (const x of [-3.4, 4.4]) for (const z of [-2.0, 2.0]) wheel(g, x, z, 0.9); }
const BOXES = new THREE.Group(); scene.add(BOXES); TDYN.push(BOXES);                                                // boxes waiting on the sidewalk
for (const [x, y, z, s] of [[0, 0.8, 0, 1.6], [1.8, 0.7, 0.3, 1.4], [0.8, 2.2, 0.1, 1.2], [-1.6, 0.6, -0.2, 1.2]]) box(s, s, s, { fab: 'planks', c: '#c9a06a', bump: 0.5 }, x, y, z, BOXES);
const PDECK = 2.1;                                                                                                 // pickup bed floor height
// where a kid sits in the back of the pickup
function pickupSeat(c, t, x, f = 'sad') { A(c, x - 2.9, 0.2, PI / 2, PDECK - 0.3); sitP(c, 1.45); face(c, f); c.aR.sh.rotation.set(-2.6 + sin(t * 9) * 0.25, 0, 0.35); c.aR.el.rotation.set(-0.3, 0, 0); return c; }

// ---------- the evening light of fifty years ago, and the street lamp mood for the night ----------
MOODS.past = { ...MOODS.dusk, sky: skyTex([[0, '#6b5aa0'], [0.45, '#e2876a'], [0.8, '#ffc27a'], [1, '#ffe2a8']]), hi: 1.6, si: 2.9, sc: '#ffbe80', ex: 1.02 }; CLOUDCOL.past = ['#ffd2b0', 0.9];
MOODS.sunset = { ...MOODS.dusk, hi: 1.55, si: 2.8, ex: 1.03 }; CLOUDCOL.sunset = CLOUDCOL.dusk;
DYNP.push(...TDYN);
const PORCHL = new THREE.PointLight('#ffd9a0', 0, 40, 1.4); PORCHL.position.set(-71.4, 7.2, -12.6); scene.add(PORCHL);
function treset() { PORCHL.intensity = 0; BAG.visible = false; MOMHOLE.visible = true; LEAVES.forEach(m => m.visible = false); LETTERS.forEach(g => g.visible = false); DOG.visible = false; TRUCK.visible = false; PICKUP.visible = false; BOXES.visible = false; board.visible = true; }
