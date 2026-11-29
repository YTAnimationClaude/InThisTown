// ====================== THE EXTRA STEP: Milo's stairwell (12 steps by day, 13 at night), the kitchen now and long ago, Milo's bedroom ======================
// everything sits beyond x = 880, so farCull() hides it from the town cameras
const KX0 = 886, KX1 = 916, KZ0 = -2, KZ1 = 26, WH = 24;            // kitchen inner walls and wall height
const SX0 = 886, SX1 = 892, STX = 889, SZB = -24, LH = 11, RUN = 1.6; // stair width, back wall of the stairwell, landing height, tread depth
const FLOORY = 0.04;                                                  // top of the kitchen floor
const KG = { now: new THREE.Group(), old: new THREE.Group() }; scene.add(KG.now, KG.old);
// a repeating canvas pattern as a material sized to a surface (u, v in world units, tile = units per repeat)
const _patC = new Map();
function patMat(key, draw, u, v, tile = 4, o = {}) { if (!_patC.has(key)) { const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d'), 256); _patC.set(key, c); }
  const t = new THREE.CanvasTexture(_patC.get(key)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(u / tile, v / tile); t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, roughness: o.rough ?? 0.85, ...(o.emissive ? { emissive: o.emissive, emissiveIntensity: o.ei ?? 0.2 } : {}) }); }
const drawFlowers = (g, S) => { g.fillStyle = '#f6ecd0'; g.fillRect(0, 0, S, S); const r = rng(41);
  for (let i = 0; i < 9; i++) { const x = (i % 3) * S / 3 + S / 6 + ((i / 3 | 0) % 2) * S / 6, y = (i / 3 | 0) * S / 3 + S / 6; g.fillStyle = '#7fae5a'; g.beginPath(); g.ellipse(x + 10, y + 12, 9, 4, 0.6, 0, 7); g.ellipse(x - 10, y + 12, 9, 4, -0.6, 0, 7); g.fill();
    g.fillStyle = '#f2b821'; for (let k = 0; k < 5; k++) { const a = k * TAU / 5; g.beginPath(); g.arc(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 6.5, 0, 7); g.fill(); } g.fillStyle = '#d0661f'; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); }
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(120,90,40,${r() * 0.06})`; g.fillRect(r() * S, r() * S, 2, 2); } };
const drawChecker = (g, S) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#a8352c' : '#efe2c4'; g.fillRect(i * S / 2, j * S / 2, S / 2, S / 2); }
  const r = rng(9); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.07})`; g.fillRect(r() * S, r() * S, 2, 2); } g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, S, 2); g.fillRect(0, 0, 2, S); g.fillRect(0, S / 2, S, 2); g.fillRect(S / 2, 0, 2, S); };
const drawCloth = (g, S) => { g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, S, S); g.fillStyle = 'rgba(196,40,46,0.55)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 32, S); g.fillRect(0, i * 64, S, 32); } };

// ---------- walls, floors, wainscot: one set for now, one for long ago ----------
function kitchenShell(G, W, wain, rail, floor, base) { const bw = (w, h, d, x, y, z) => box(w, h, d, W(w, h, d), x, y, z, G);
  box(31.4, 0.4, 51.6, floor, 901, -0.16, 1, G);                                                                    // floor (top at FLOORY)
  bw(0.6, WH, 51.2, 885.7, WH / 2, 1.0); bw(0.6, WH, 29.2, 916.3, WH / 2, 12); bw(31.2, WH, 0.6, 901, WH / 2, 26.3);
  // back wall of the kitchen with the window opening (x 902..908, y 5..10.5)
  bw(9.4, WH, 0.6, 897.3, WH / 2, -2.3); bw(8.6, WH, 0.6, 912.3, WH / 2, -2.3); bw(6, 5, 0.6, 905, 2.5, -2.3); bw(6, WH - 10.5, 0.6, 905, (WH + 10.5) / 2, -2.3);
  // the stairwell: partition on its right (door to Milo's room at the top), back wall with a small window (x 887.6..890.4, y 14..19)
  bw(0.6, WH, 21.8, 892.3, WH / 2, -8.9); bw(0.6, WH, 1.4, 892.3, WH / 2, -23.9); bw(0.6, LH + 0.1, 3.4, 892.3, (LH + 0.1) / 2, -21.5); bw(0.6, WH - 19.6, 3.4, 892.3, (WH + 19.6) / 2, -21.5);
  bw(2.2, WH, 0.6, 886.5, WH / 2, -24.3); bw(2.2, WH, 0.6, 891.5, WH / 2, -24.3); bw(2.8, 14, 0.6, 889, 7, -24.3); bw(2.8, WH - 19, 0.6, 889, (WH + 19) / 2, -24.3);
  // wainscot and rail (pushed 0.05 into the walls: never coplanar)
  box(0.2, 3.0, 24.0, wain, 886.05, 1.5, 14.0, G); box(0.2, 3.0, 24.0, wain, 915.95, 1.5, 14.0, G); box(30, 3.0, 0.2, wain, 901, 1.5, 25.95, G);
  box(0.3, 0.25, 24.0, rail, 886.1, 3.1, 14.0, G); box(0.3, 0.25, 24.0, rail, 915.9, 3.1, 14.0, G); box(30, 0.25, 0.3, rail, 901, 3.1, 25.9, G);
  // window frame (encloses the opening; sill sticks out)
  box(6.6, 0.4, 0.9, base, 905, 4.9, -1.75, G); box(6.6, 0.4, 0.8, base, 905, 10.6, -2.15, G); for (const s of [-1, 1]) box(0.4, 6.0, 0.8, base, 905 + s * 3.1, 7.75, -2.15, G);
  box(0.16, 5.5, 0.3, base, 905, 7.75, -2.3, G); box(6.0, 0.16, 0.3, base, 905, 7.75, -2.3, G);
  // stairwell window frame
  box(3.2, 0.3, 0.8, base, 889, 13.95, -24.1, G); box(3.2, 0.3, 0.8, base, 889, 19.05, -24.1, G); for (const s of [-1, 1]) box(0.3, 5.4, 0.8, base, 889 + s * 1.45, 16.5, -24.1, G); box(0.12, 5.0, 0.3, base, 889, 16.5, -24.3, G);
  // door frame at the top of the stairs (Milo's room) and its door, ajar a hair
  for (const zz of [-23.15, -19.85]) box(0.9, 8.6, 0.3, base, 892.3, LH + 4.3, zz, G); box(0.9, 0.4, 3.6, base, 892.3, LH + 8.5, -21.5, G);
  // the front wall's door to the hallway
  box(4.4, 8.8, 0.3, base, 896, 4.4, 25.95, G); box(3.8, 8.4, 0.3, { fab: 'planks', c: G === KG.old ? '#5a3a22' : '#ff8a1f', bump: 1.2 }, 896, 4.3, 25.75, G); rb(0.34, 0.34, 0.34, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 897.4, 4.2, 25.5, G, 0.15);
}
const NOWWALL = { fab: 'stripes', c: '#a9cbd6', c2: '#b9d6df', n: 1, ratio: 0.5 }, NOWWAIN = { fab: 'planks', c: '#f4f1e8', bump: 1.1 };
kitchenShell(KG.now, () => NOWWALL, NOWWAIN, '#ffffff', { fab: 'planks', c: '#c99a66', bump: 1.4 }, '#ffffff');
const OLDWALL = (u, v) => patMat('flowers', drawFlowers, u, v, 3.2);
kitchenShell(KG.old, (w, h, d) => OLDWALL(Math.max(w, d), h), { fab: 'planks', c: '#6b4a2e', bump: 1.6 }, '#4a3020', patMat('checker', drawChecker, 31.4, 51.6, 4), '#7a5636');
const DOORUP = new THREE.Group(); DOORUP.position.set(892.35, LH + 0.12, -23.0); scene.add(DOORUP); box(0.25, 8.0, 3.0, { fab: 'planks', c: '#3f66b8', bump: 1.2 }, 0, 4.0, 1.5, DOORUP); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7 }), -0.25, 4.0, 2.6, DOORUP, 0.12);
{ const s = label('MILO', 1.8, 0.7, { bg: '#fff6e6', fg: '#ff8a1f' }); s.rotation.y = -PI / 2; s.position.set(-0.15, 6.4, 1.5); DOORUP.add(s); }

// ---------- the stairs: 12 by day, 13 at night (the extra one at the bottom, darker and older); long ago all old wood ----------
const STM = { riser: { fab: 'planks', c: '#efe6d2', bump: 1.1 }, tread: { fab: 'planks', c: '#b07a4a', bump: 1.5 }, xr: { fab: 'planks', c: '#4a3626', bump: 2.2 }, xt: { fab: 'planks', c: '#3a281b', bump: 2.4 },
  oldr: { fab: 'planks', c: '#6b4a2e', bump: 1.8 }, oldt: { fab: 'planks', c: '#7a5232', bump: 1.8 } };
// zf = front of the bottom step; step k (1 = bottom) spans z [zf - k*RUN, zf - (k-1)*RUN], its tread top at k*r + 0.12
const stairGeo = (n) => ({ n, r: LH / n, zf: RUN * (n - 12) });
function mkStairs(n, rM, tM, xM) { const g = new THREE.Group(); scene.add(g); const { r, zf } = stairGeo(n);
  for (let k = 1; k <= n; k++) { const z1 = zf - (k - 1) * RUN, z0 = z1 - RUN, ex = xM && k === 1; box(6.2, k * r + 0.2, RUN, ex ? xM[0] : rM, STX, (k * r - 0.2) / 2, (z0 + z1) / 2, g); box(6.2, 0.12, RUN + 0.1, ex ? xM[1] : tM, STX, k * r + 0.06, (z0 + z1) / 2 + 0.05, g); }
  box(6.2, LH + 0.2, 4.8, rM, STX, (LH - 0.2) / 2, -21.6, g); box(6.2, 0.12, 4.9, tM, STX, LH + 0.06, -21.65, g); return g; }
const STD = mkStairs(12, STM.riser, STM.tread), STN = mkStairs(13, STM.riser, STM.tread, [STM.xr, STM.xt]), STO = mkStairs(13, STM.oldr, STM.oldt);
{ const c = box(7.4, 0.4, 27.4, '#f4f1e8', STX, WH + 0.2, -11.3); c.castShadow = false; }   // the stairwell's ceiling (lets the sun through)
const XSTEP = [STN.children[0], STN.children[1]];
// a thin warm line of light under the extra step's nose: something on the other side
const XGLOW = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.1), new THREE.MeshBasicMaterial({ color: '#ffb060', transparent: true, opacity: 0.0, fog: false })); XGLOW.position.set(STX, FLOORY + 0.06, 1.61); STN.add(XGLOW);
// the step index under a z on the stairs (n steps): tread top height
function stepTop(n, z) { const { r, zf } = stairGeo(n); if (z > zf) return FLOORY; const k = Math.min(n, Math.ceil((zf - z) / RUN - 1e-6)); return k * r + 0.12; }
// handrail on the left wall following the slope
{ const th = Math.atan2(LH, 12 * RUN), L = Math.hypot(LH, 12 * RUN) + 1.2; for (const [G, col] of [[KG.now, '#8a5a34'], [KG.old, '#4a3020']]) { const rl = cyl(0.15, L, col, 886.55, 3.6 + LH / 2, -12 * RUN / 2, G, 10); rl.rotation.x = -(PI / 2 - th);
    for (let i = 0; i <= 4; i++) { const zz = -1.2 - i * 4.2, yy = 3.6 + (-zz / (12 * RUN)) * LH; box(0.55, 0.14, 0.14, col, 886.2, yy - 0.2, zz, G); } } }
// a night light on the landing, a picture on the stair wall
const NLIGHT = cyl(0.25, 0.45, M('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 1.6 }), 886.25, LH + 1.4, -22.6, KG.now, 14); NLIGHT.rotation.z = PI / 2;
box(2.6, 2.2, 0.2, '#5a3a22', 886.15, 15.2, -9.0, KG.now, PI / 2); box(2.2, 1.8, 0.1, '#ffd9a0', 886.3, 15.2, -9.0, KG.now, PI / 2);
box(2.4, 3.0, 0.2, '#3a2a1c', 886.15, 15.8, -12.5, KG.old, PI / 2); box(2.0, 2.6, 0.1, '#d9c9a3', 886.3, 15.8, -12.5, KG.old, PI / 2);

// ---------- the views out of the two windows ----------
function viewTex(kind) { return canvasTex(512, 512, (g) => { const night = kind.includes('night'), old = kind.startsWith('old'), dawn = kind.includes('dawn');
  const gr = g.createLinearGradient(0, 0, 0, 512); if (night) { gr.addColorStop(0, '#060c24'); gr.addColorStop(1, '#22406f'); } else if (dawn) { gr.addColorStop(0, '#7d8aa6'); gr.addColorStop(0.7, '#b9c0cc'); gr.addColorStop(1, '#d9d4cc'); } else { gr.addColorStop(0, '#3b8ee8'); gr.addColorStop(1, '#bfe3fb'); }
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512); const r = rng(old ? 5 : 3);
  if (night) { for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; const s = 1.5 + r() * 2; g.fillRect(r() * 512, r() * 300, s, s); } g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(370, 110, 38, 0, 7); g.fill(); g.fillStyle = '#c9d3ea'; g.beginPath(); g.arc(358, 100, 7, 0, 7); g.arc(385, 124, 6, 0, 7); g.fill(); }
  if (!night && !dawn) { g.fillStyle = 'rgba(255,255,255,0.9)'; for (const [x, y] of [[110, 90], [330, 140]]) { g.beginPath(); g.ellipse(x, y, 70, 22, 0, 0, 7); g.ellipse(x + 40, y - 14, 40, 22, 0, 0, 7); g.fill(); } }
  const hill = night ? '#122244' : dawn ? '#6f7a72' : '#4e9a4e', tree = night ? '#0c1830' : dawn ? '#57625a' : '#2f7a43';
  g.fillStyle = hill; g.beginPath(); g.moveTo(0, 380); g.quadraticCurveTo(160, 330, 300, 372); g.quadraticCurveTo(420, 400, 512, 350); g.lineTo(512, 512); g.lineTo(0, 512); g.fill();
  g.fillStyle = tree; for (const [x, s] of [[60, 1.2], [210, 0.9], [450, 1.1]]) { g.beginPath(); g.arc(x, 340 - 40 * s, 46 * s, 0, 7); g.fill(); g.fillRect(x - 6, 340, 12, 60); }
  if (!old) { g.fillStyle = night ? '#1a2a50' : '#e8d9b8'; g.fillRect(150, 395, 120, 70); g.fillStyle = night ? '#ffcf70' : '#8fd0ff'; g.fillRect(170, 410, 24, 22); g.fillRect(228, 410, 24, 22); g.fillStyle = night ? '#101c3a' : '#b5523b'; g.beginPath(); g.moveTo(140, 397); g.lineTo(210, 350); g.lineTo(280, 397); g.fill(); }
  g.fillStyle = night ? '#0e1a34' : dawn ? '#8a8478' : '#f4f1e8'; for (let x = 0; x < 512; x += 26) g.fillRect(x, 440, 14, 72); g.fillRect(0, 462, 512, 10); }); }
const VIEWS = Object.fromEntries(['nownight', 'nowday', 'oldnight', 'olddawn'].map(k => [k, viewTex(k)]));
const VIEWM = new THREE.MeshBasicMaterial({ map: VIEWS.nownight, fog: false });
const KVIEW = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), VIEWM); KVIEW.position.set(905, 7.75, -5.5); scene.add(KVIEW);
const SVIEW = new THREE.Mesh(new THREE.PlaneGeometry(8, 9), VIEWM); SVIEW.position.set(889, 16.5, -27); scene.add(SVIEW);
const DAWNK = { k: 0 };   // 0..1: the old window going grey (blends the view's colour)

// ---------- the kitchen now: fridge, counters, sink, cupboards, the table, a hanging lamp ----------
{ const G = KG.now, CAB = { fab: 'planks', c: '#7fa79b', bump: 1.1 }, TOP = '#e9e4da';
  rb(3.8, 8.8, 3.6, M('#f4f6fa', { roughness: 0.35 }), 914.0, 4.44, 0.0, G, 0.3); box(0.05, 0.08, 3.4, '#c9ced8', 912.08, 5.6, 0.0, G); for (const y of [3.6, 7.4]) rb(0.18, 1.4, 0.18, M('#c9ced8', { metalness: 0.6, roughness: 0.3 }), 912.0, y, 0.9, G, 0.08);
  { const d = label('MOCHI', 1.4, 1.1, { bg: '#ffffff', fg: '#ff5d8f' }); d.rotation.y = -PI / 2; d.position.set(912.04, 6.6, -0.6); G.add(d); } { const d = label('★', 0.7, 0.7, { bg: '#ffd43b', fg: '#ff8a1f' }); d.rotation.y = -PI / 2; d.position.set(912.04, 4.2, -0.9); G.add(d); }
  box(19.6, 3.0, 2.3, CAB, 902.0, 1.5, -0.85, G); box(20.0, 0.3, 2.6, TOP, 902.0, 3.15, -0.75, G);
  for (let i = 0; i < 6; i++) { box(2.9, 2.3, 0.08, CAB, 893.7 + i * 3.25, 1.6, 0.33, G); rb(0.5, 0.12, 0.12, '#d9dbe3', 893.7 + i * 3.25, 2.3, 0.42, G, 0.05); }
  box(4.0, 0.12, 1.6, '#9aa3b5', 905, 3.27, -0.9, G); cyl(0.12, 1.4, M('#c9ced8', { metalness: 0.7, roughness: 0.25 }), 905, 3.9, -1.75, G, 10); { const sp = cyl(0.1, 1.1, M('#c9ced8', { metalness: 0.7, roughness: 0.25 }), 905, 4.55, -1.25, G, 10); sp.rotation.x = PI / 2; }
  box(7.6, 3.6, 1.8, CAB, 897.2, 8.8, -1.15, G); for (const dx of [-1.9, 1.9]) box(3.6, 3.3, 0.08, CAB, 897.2 + dx, 8.8, -0.2, G); box(3.4, 3.6, 1.8, CAB, 910.0, 8.8, -1.15, G);
  rb(1.6, 1.1, 1.2, M('#e03131', { roughness: 0.4 }), 894.2, 3.85, -1.0, G, 0.25); for (const dx of [-0.35, 0.35]) box(0.3, 0.06, 0.8, '#1b1b22', 894.2 + dx, 4.42, -1.0, G);   // toaster
  { const k = lathe([[0, 0], [0.62, 0], [0.7, 0.5], [0.62, 1.1], [0.3, 1.3], [0, 1.32]], 32, M('#2a74f0', { roughness: 0.3, metalness: 0.2 })); k.position.set(898.4, 3.3, -1.0); G.add(k); }
  for (const [x, c] of [[908.6, '#ff8a1f'], [909.2, '#ffd43b'], [908.9, '#e03131']]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), M(c, { roughness: 0.5 })); f.position.set(x, 3.6, -1.1 + (x - 908.9)); G.add(f); }
  { const p = lathe([[0, 0], [0.45, 0], [0.55, 0.7], [0.5, 0.72], [0, 0.72]], 24, M('#c8553d')); p.position.set(905.0, 5.1, -1.7); G.add(p); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), M('#2f9d55')); l.position.set(905 + Math.cos(i * 1.3) * 0.3, 6.0 + (i % 2) * 0.3, -1.7 + Math.sin(i * 1.3) * 0.2); G.add(l); } }
  // a wall clock and a calendar
  { const ck = new THREE.Group(); ck.position.set(915.95, 10.5, 14); ck.rotation.y = -PI / 2; G.add(ck); const f = cyl(1.1, 0.2, '#fffdf2', 0, 0, 0, ck, 28); f.rotation.x = PI / 2; const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 8, 28), M('#2a74f0')); ck.add(rim); box(0.1, 0.8, 0.06, '#1b1b22', 0, 0.35, 0.14, ck); box(0.1, 0.55, 0.06, '#1b1b22', 0.22, -0.12, 0.14, ck).rotation.z = 1.1; }
  // the table and two chairs (Milo faces +x, Grandma faces -x)
}
const KT = { x: 903, z: 10 }, KTOP = 2.3, KSEATS = { milo: [898.3, 10, PI / 2], gran: [907.7, 10, -PI / 2] };
function mkKTable(G, wood, cloth) { const T = new THREE.Group(); T.position.set(KT.x, 0, KT.z); G.add(T);
  rb(7.0, 0.26, 4.2, wood, 0, KTOP - 0.13, 0, T, 0.06); for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb(0.42, KTOP - 0.26, 0.42, wood, sx * 3.1, (KTOP - 0.26) / 2, sz * 1.65, T, 0.05);
  for (const sz of [-1, 1]) box(5.8, 0.34, 0.14, wood, 0, KTOP - 0.43, sz * 1.65, T); for (const sx of [-1, 1]) box(0.14, 0.34, 3.0, wood, sx * 3.1, KTOP - 0.43, 0, T);
  if (cloth) box(4.4, 0.03, 4.0, cloth, 0, KTOP + 0.015, 0, T).castShadow = false; return T; }
const KTN = mkKTable(KG.now, { fab: 'planks', c: '#e9e1cf', bump: 1.0 }, null), KTO = mkKTable(KG.old, { fab: 'planks', c: '#7a5232', bump: 1.8 }, patMat('cloth', drawCloth, 4.4, 4.0, 1.6));
for (const [G, cols] of [[KG.now, ['#ff8a1f', '#b06ad9']], [KG.old, ['#a8703a', '#a8703a']]]) ['milo', 'gran'].forEach((k, i) => { const ch = mkDchair(cols[i]); G.add(ch); const [x, z, ry] = KSEATS[k]; ch.position.set(x, 0, z); ch.rotation.y = ry; });
// a lamp hanging over the table now; an oil lamp on the table long ago
// (no hanging lamp: from the low close-ups its bulb read as a floating egg)
const OILLAMP = new THREE.Group(); OILLAMP.position.set(KT.x - 0.4, KTOP + 0.03, KT.z - 1.6); KG.old.add(OILLAMP);
{ const brass = M('#c9973a', { metalness: 0.75, roughness: 0.3 }); const base = lathe([[0, 0], [0.5, 0], [0.52, 0.08], [0.3, 0.2], [0.42, 0.55], [0.36, 0.72], [0.16, 0.8], [0, 0.8]], 32, brass); OILLAMP.add(base);
  const glass = lathe([[0.2, 0.8], [0.36, 1.15], [0.3, 1.5], [0.17, 1.8], [0.17, 2.2], [0, 2.2]], 32, new THREE.MeshStandardMaterial({ color: '#fff6e0', transparent: true, opacity: 0.35, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false })); glass.castShadow = false; OILLAMP.add(glass);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), M('#fff1b0', { emissive: '#ffb347', emissiveIntensity: 3 })); fl.scale.set(1, 2.0, 1); fl.position.y = 1.15; fl.castShadow = false; OILLAMP.add(fl); OILLAMP.userData.flame = fl; }

// ---------- long ago: the black wood stove (fire inside), the icebox, the dry sink, the dresser with plates, a calendar ----------
const STOVE = new THREE.Group(); STOVE.position.set(913.8, 0, 8.0); KG.old.add(STOVE);       // front faces -x
const FIRE = {};
{ const IRON = M('#1d1f26', { roughness: 0.55, metalness: 0.5 }), NICK = M('#b8bcc8', { metalness: 0.8, roughness: 0.3 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb(0.4, 0.8, 0.4, IRON, sx * 1.6, 0.4, sz * 1.7, STOVE, 0.08);
  rb(4.2, 2.6, 4.2, IRON, 0, 2.0, 0, STOVE, 0.12); rb(4.5, 0.25, 4.5, IRON, 0, 3.35, 0, STOVE, 0.06); rb(4.1, 0.18, 0.2, NICK, -0.05, 3.2, 2.2, STOVE, 0.05); rb(0.2, 0.18, 4.1, NICK, -2.2, 3.2, 0, STOVE, 0.05);
  for (const sz of [-1, 1]) { const p = cyl(0.8, 0.06, IRON, -0.6, 3.49, sz * 1.05, STOVE, 24); p.castShadow = false; }
  // the firebox door with a grate: the fire shows through it
  const fd = new THREE.Group(); fd.position.set(-2.11, 1.95, 0.6); STOVE.add(fd); rb(0.12, 1.5, 1.9, IRON, 0, 0, 0, fd, 0.04);
  const ft = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 90, 6, 64, 80, 70); gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.35, '#ffb02e'); gr.addColorStop(0.7, '#e2461a'); gr.addColorStop(1, '#3a0c04'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  FIRE.m = new THREE.MeshBasicMaterial({ map: ft, fog: false }); const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.95), FIRE.m); fp.rotation.y = -PI / 2; fp.position.set(-0.07, 0.02, 0); fd.add(fp);
  for (let i = 0; i < 4; i++) box(0.05, 1.0, 0.09, IRON, -0.09, 0.02, -0.5 + i * 0.33, fd); box(0.05, 0.09, 1.4, IRON, -0.09, 0.02, 0, fd);
  rb(0.16, 0.16, 0.5, NICK, -0.15, 0.55, 0.65, fd, 0.06);
  // oven door, nameplate, the stovepipe into the wall
  rb(0.12, 1.3, 1.6, IRON, -2.11, 1.95, -1.15, STOVE, 0.04); rb(0.16, 0.14, 1.0, NICK, -2.2, 2.4, -1.15, STOVE, 0.05);
  cyl(0.45, 8.0, IRON, 0.9, 7.5, 0, STOVE, 16); { const e = cyl(0.45, 1.6, IRON, 1.6, 11.5, 0, STOVE, 16); e.rotation.z = PI / 2; }
  rb(0.3, 3.9, 4.2, IRON, 1.95, 5.35, 0, STOVE, 0.06); rb(4.6, 0.3, 4.6, IRON, 0, 7.3, 0.2, STOVE, 0.06); rb(4.4, 0.06, 0.1, NICK, 0, 7.45, 2.45, STOVE, 0.03); }   // the warming shelf above
// the pot on the stove (local to the stove: left front plate)
const POT = new THREE.Group(); POT.position.set(-1.3, 3.52, 1.05); STOVE.add(POT);
const POTM = M('#2a4f9e', { roughness: 0.35 });
{ const p = lathe([[0, 0], [0.82, 0], [0.9, 0.08], [0.92, 0.95], [0.98, 1.02], [0.94, 1.06], [0.84, 1.0], [0.84, 0.1], [0, 0.1]], 48, POTM); POT.add(p); const h = rb(0.22, 0.12, 0.9, POTM, 0, 0.85, -1.3, POT, 0.05); }
const POTMILK = new THREE.Mesh(new THREE.CircleGeometry(0.83, 48), M('#fbf7ee', { roughness: 0.4 })); POTMILK.rotation.x = -PI / 2; POTMILK.position.y = 0.72; POT.add(POTMILK);
{ const t = canvasTex(256, 256, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(120,70,40,0.35)'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); for (let a = 0; a < 9; a += 0.1) { const r = 10 + a * 12; g.lineTo(128 + Math.cos(a + i * 1.57) * r, 128 + Math.sin(a + i * 1.57) * r); } g.stroke(); } }); POTMILK.material.map = t; }
const STOOL = new THREE.Group(); STOOL.position.set(910.7, 0, 10.5); KG.old.add(STOOL); { const WD = { fab: 'planks', c: '#9a6a3c', bump: 1.6 }; rb(2.6, 0.22, 2.2, WD, 0, 0.93, 0, STOOL, 0.05); for (const sx of [-1, 1]) box(0.22, 0.9, 1.9, WD, sx * 1.05, 0.45, 0, STOOL); box(1.9, 0.22, 0.16, WD, 0, 0.42, 0.85, STOOL); }   // the girl's step stool
// icebox where the fridge stands now
{ const OAK = { fab: 'planks', c: '#9a6a3c', bump: 1.6 }, BR = M('#c9973a', { metalness: 0.75, roughness: 0.3 }); rb(3.6, 6.2, 3.4, OAK, 914.0, 3.1, 0.0, KG.old, 0.12);
  for (const y of [1.8, 4.6]) { box(0.1, 2.2, 2.8, { fab: 'planks', c: '#7a5232', bump: 1.6 }, 912.17, y, 0, KG.old); rb(0.16, 0.5, 0.18, BR, 912.05, y + 0.3, 1.0, KG.old, 0.05); for (const dz of [-1.1, 0.9]) rb(0.14, 0.18, 0.45, BR, 912.05, y + 0.7, dz, KG.old, 0.05); } }
// dry sink with an enamel basin under the window, a dresser with plates on the left
{ const G = KG.old, WD = { fab: 'planks', c: '#8a5a34', bump: 1.6 }; box(9.0, 3.0, 2.3, WD, 905, 1.5, -0.85, G); box(9.4, 0.3, 2.6, '#6b4a2e', 905, 3.15, -0.75, G);
  const bs = lathe([[0, 0], [0.9, 0], [1.4, 0.55], [1.5, 0.62], [1.42, 0.62], [0.85, 0.08], [0, 0.08]], 48, M('#f4f6f8', { roughness: 0.3 })); bs.position.set(905, 3.3, -0.9); G.add(bs);
  box(6.6, 9.0, 2.0, WD, 896.3, 4.5, -1.0, G); box(6.9, 0.3, 2.4, '#6b4a2e', 896.3, 9.15, -0.95, G); for (const y of [5.4, 7.3]) box(6.2, 0.18, 1.5, '#6b4a2e', 896.3, y, -0.9, G);
  const PL = M('#f4f8ff', { roughness: 0.35 }); for (const y of [5.5, 7.4]) for (let i = 0; i < 4; i++) { const p = cyl(0.62, 0.08, PL, 894.1 + i * 1.45, y + 0.68, -0.55, G, 32); p.rotation.x = PI / 2 - 0.18; const b = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.05, 6, 32), M('#2a5fb8')); b.position.set(894.1 + i * 1.45, y + 0.68, -0.5); b.rotation.x = -0.18; G.add(b); }
  for (let i = 0; i < 3; i++) box(1.9, 1.7, 0.08, WD, 894.2 + i * 2.1, 1.9, 0.05, G); for (let i = 0; i < 3; i++) rb(0.3, 0.3, 0.2, '#c9973a', 894.2 + i * 2.1, 2.1, 0.12, G, 0.08);
  // jars on a shelf by the stove, a broom, checked curtains
  box(0.4, 0.2, 5.0, '#6b4a2e', 915.85, 8.2, 15.0, G); for (let i = 0; i < 4; i++) { const j = lathe([[0, 0], [0.45, 0], [0.48, 0.9], [0.38, 1.05], [0, 1.05]], 24, M(['#e8d9b8', '#d98a4e', '#c94f4f', '#e8d9b8'][i], { roughness: 0.4 })); j.position.set(915.4, 8.3, 13.2 + i * 1.2); G.add(j); }
  for (const s of [-1, 1]) box(1.4, 5.4, 0.12, patMat('cloth', drawCloth, 1.4, 5.4, 1.2), 905 + s * 3.7, 7.6, -1.6, G); box(8.6, 0.16, 0.16, '#4a3020', 905, 10.4, -1.6, G); }
// the calendar: the year long ago
{ const c = label('MARCH\n1956', 2.6, 2.2, { bg: '#fffdf2', fg: '#a8352c', border: '#a8352c' }); c.rotation.y = -PI / 2; c.position.set(915.9, 8.3, 4.5); KG.old.add(c); box(0.06, 2.4, 2.8, '#a8352c', 915.97, 8.3, 4.5, KG.old); }

// ---------- mugs, marshmallows, the jar, the checkers board, the wooden spoon ----------
function mkMug(col) { const g = new THREE.Group(); const m = M(col, { roughness: 0.35 });
  g.add(lathe([[0, 0], [0.4, 0], [0.42, 0.04], [0.44, 0.95], [0.41, 0.97], [0.38, 0.93], [0.37, 0.09], [0, 0.09]], 48, m));
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.07, 10, 24, PI * 1.2), m); h.position.set(0.44, 0.5, 0); h.rotation.z = -PI * 0.6; h.castShadow = true; g.add(h);
  const coc = new THREE.Mesh(new THREE.CircleGeometry(0.375, 40), M('#6b3a1e', { roughness: 0.3 })); coc.rotation.x = -PI / 2; coc.position.y = 0.85; g.add(coc);
  g.userData.mm = [0, 1].map(i => { const mm = rb(0.26, 0.2, 0.26, '#ffffff', 0.06); mm.position.set(i ? 0.13 : -0.12, 0.93, i ? -0.08 : 0.1); mm.rotation.y = i * 0.7; mm.visible = false; g.add(mm); return mm; });
  g.userData.heart = (() => { const hm = label('♥', 0.34, 0.34, { bg: col, fg: '#e03131', fs: 600 }); hm.position.set(0, 0.5, 0.445); g.add(hm); return hm; })();
  scene.add(g); return g; }
const MUG = mkMug('#ffd43b'), MUG2 = mkMug('#5aa0e6');
const HMUGW = new THREE.Group(); HMUGW.position.set(0, -0.86, 0); milo.aR.el.add(HMUGW); const HMUG = mkMug('#ffd43b'); HMUGW.add(HMUG); HMUG.position.set(0.0, -0.45, 0.5); HMUG.rotation.y = PI / 2; HMUG.userData.mm.forEach(m => m.visible = true); HMUGW.visible = false;
const JAR = new THREE.Group(); scene.add(JAR); { JAR.add(lathe([[0, 0], [0.5, 0], [0.52, 1.1], [0.44, 1.2], [0, 1.2]], 32, new THREE.MeshStandardMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false })));
  const r = rng(3); for (let i = 0; i < 9; i++) { const m = rb(0.24, 0.2, 0.24, '#ffffff', 0.06); m.position.set((r() - 0.5) * 0.5, 0.15 + (i / 3 | 0) * 0.24, (r() - 0.5) * 0.5); JAR.add(m); } cyl(0.5, 0.18, '#c94f4f', 0, 1.27, 0, JAR, 24); }
const CHECK = new THREE.Group(); scene.add(CHECK); { const t = canvasTex(256, 256, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#1b1b22' : '#c94f4f'; g.fillRect(i * 32, j * 32, 32, 32); } });
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 2.0), [M('#5a3a22'), M('#5a3a22'), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), M('#5a3a22'), M('#5a3a22'), M('#5a3a22')]); b.position.y = 0.04; b.castShadow = b.receiveShadow = true; CHECK.add(b);
  for (let i = 0; i < 10; i++) { const p = cyl(0.1, 0.07, i % 2 ? '#f4f1e8' : '#e03131', -0.875 + (i % 4) * 0.5 + ((i / 4 | 0) % 2) * 0.25, 0.12, -0.875 + (i / 4 | 0) * 0.25 + (i % 2) * 1.25, CHECK, 16); p.castShadow = false; } }
// the wooden spoon, held in the girl's right fist (kept upright with upright())
const SPOONG = new THREE.Group(); SPOONG.position.set(0, -0.85, 0);
{ const wd = M('#c8955a', { roughness: 0.7 }); cyl(0.07, 2.3, wd, 0, -0.7, 0, SPOONG, 8); const bw = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), wd); bw.scale.set(1, 0.4, 1.5); bw.position.set(0, -1.8, 0); SPOONG.add(bw); }

// ---------- Milo's bedroom (x 950..968) ----------
const BR = { x0: 950, x1: 968, z0: -6, z1: 12 };
const BEDT = 2.4;   // mattress top
{ const G = new THREE.Group(); scene.add(G); const wall = { fab: 'stripes', c: '#3f66b8', c2: '#4a72c4', n: 1, ratio: 0.5 };
  box(19, 0.4, 19, { fab: 'planks', c: '#b98a5a', bump: 1.4 }, 959, -0.16, 3, G); box(0.6, 16, 19, wall, 949.7, 8, 3, G); box(19, 16, 0.6, wall, 959, 8, -6.3, G); box(0.6, 16, 19, wall, 968.3, 8, 3, G);
  // window on the back wall (x 959..964, y 6..11) with the night view behind
  // bed: headboard at the left wall, mattress x 950.6..958.6, z 0..4
  box(0.5, 5.0, 4.6, { fab: 'planks', c: '#5a3a22', bump: 1.4 }, 950.45, 2.5, 2.0, G); box(8.2, 1.4, 4.4, { fab: 'planks', c: '#7a4a2c', bump: 1.4 }, 954.6, 0.9, 2.0, G); for (const zz of [0.05, 3.95]) box(0.4, 2.0, 0.4, '#5a3a22', 958.6, 1.0, zz, G);
  rb(7.9, 0.85, 4.1, { fab: 'knit', c: '#f4f1e8' }, 954.6, 2.0, 2.0, G, 0.25); rb(1.5, 0.55, 3.2, { fab: 'knit', c: '#ffffff' }, 951.35, 2.6, 2.0, G, 0.25);
  // nightstand, lamp, a rocket poster, a rug
  box(2.4, 2.6, 2.2, { fab: 'planks', c: '#c8955a', bump: 1.4 }, 951.6, 1.3, -3.6, G); cyl(0.35, 1.2, '#2a74f0', 951.6, 3.2, -3.6, G, 12); const lsh = cyl(0.7, 1.0, M('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 0.0 }), 951.6, 4.2, -3.6, G, 20, 0.45); BR.lamp = lsh;
  const pst = label('TO THE\nMOON', 3.2, 4.0, { bg: '#1b1b3a', fg: '#ffd43b' }); pst.position.set(955.5, 8.8, -5.98); G.add(pst);
  const rg = new THREE.Mesh(new THREE.CircleGeometry(3.5, 40), M('#ff8a1f', { roughness: 0.95 })); rg.rotation.x = -PI / 2; rg.position.set(961, 0.06, 5); rg.receiveShadow = true; G.add(rg);
  box(0.25, 9, 4.2, { fab: 'planks', c: '#f4f1e8', bump: 1.2 }, 968.05, 4.5, 7, G);
  BR.g = G; }
// the blanket over Milo's legs while he sits up (a hollow tent: it never touches his legs)
const BLK = new THREE.Group(); scene.add(BLK); { const Q = { fab: 'plaid', c: '#2a74f0', d: '#12387f', l: '#ffd43b', n: 2 }; BLK.add(at(rbox(5.6, 0.22, 4.2, Q, 0.1), 0, 0, 0)); for (const s of [-1, 1]) BLK.add(at(rbox(5.6, 0.9, 0.2, Q, 0.08), 0, -0.5, s * 2.0)); BLK.add(at(rbox(0.2, 0.9, 4.2, Q, 0.08), 2.75, -0.5, 0)); }

// ---------- the girl: Milo's age, a nightgown, two brown braids with purple bows, and round glasses ----------
const NIGHTG = { fab: 'fleece', c: '#efe6ff' };
const girl = townie('girl', { skin: '#f4d3b5', faces: ['granny', 'grannyshock'], shirt: NIGHTG, cuff: { fab: 'rib', c: '#b06ad9' }, hem: { fab: 'rib', c: '#d9c6f2' }, pants: NIGHTG, shin: '#f4d3b5', shoes: '#b06ad9', sole: '#8a48b8',
  shirtArt: (g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(128, 0, 70, 40, 0, 0, PI); g.fill(); stitch(g, '#b06ad9', (g) => g.ellipse(128, 0, 62, 32, 0, 0, PI), 2.4); for (const y of [60, 100, 140]) button(g, 128, y, 7, '#b06ad9');
    g.fillStyle = '#d9c6f2'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(20 + (i * 53) % 220, 170 + (i * 37) % 80, 5, 0, 7); g.fill(); } },
  dress: ({ neck }) => { const HC = '#7a4a2a'; hairBits(neck, HC, [[1.64, 0.5, 1.56, 0, 1.36, -0.02], [1.6, 0.9, 0.5, 0, 0.95, -0.58], [0.32, 1.1, 0.34, -0.74, 0.55, -0.5], [0.32, 1.1, 0.34, 0.74, 0.55, -0.5]]);
    const bow = { fab: 'fleece', c: '#b06ad9' }; for (const s of [-1, 1]) neck.add(at(rbox(0.5, 0.3, 0.24, bow, 0.08), s * 0.74, 0.05, -0.5, 0, 0, s * 0.4)); } });
registerColliders(girl); girl.aR.el.add(SPOONG); girl.root.rotation.order = 'YXZ'; ALL.push(girl);
FACEMAP.girl = FACEMAP.gran;
// Milo's socks for the night (the shoes come off)
const SOCKS = [milo.lR, milo.lL].map(l => { const s = at(rbox(1.04, 0.4, 1.18, { fab: 'rib', c: '#cfd6e6' }, 0.12), 0, -0.1, 0.08); s.visible = false; l.ft.add(s); return s; });
registerColliders(milo);
function socks(on) { for (const l of [milo.lR, milo.lL]) l.ft.children.forEach(m => { if (SOCKS.includes(m)) m.visible = on; else if (!m.userData.sole) m.visible = !on; }); }

// ---------- lights and moods of the house ----------
const KL = { moon: new THREE.PointLight('#9fb6ff', 0, 60, 1.2), fire: new THREE.PointLight('#ff8a3a', 0, 46, 1.3), lamp: new THREE.PointLight('#ffc070', 0, 40, 1.4), pend: new THREE.PointLight('#ffe2b0', 0, 70, 1.1),
  night: new THREE.PointLight('#ffd9a0', 0, 22, 1.6), xs: new THREE.PointLight('#ffb060', 0, 12, 1.6), stair: new THREE.PointLight('#ffe2bd', 0, 50, 1.2), bed: new THREE.PointLight('#a8c0ff', 0, 40, 1.2), blamp: new THREE.PointLight('#ffd27a', 0, 26, 1.5) };
KL.moon.position.set(905, 9, 2); KL.fire.position.set(911.0, 4.2, 9.6); KL.lamp.position.set(KT.x - 0.4, 4.4, KT.z - 1.6); KL.pend.position.set(KT.x, 12.5, KT.z); KL.night.position.set(887.5, LH + 2.0, -22.4); KL.xs.position.set(889.3, 0.35, 2.5); KL.stair.position.set(889, 17, -8);
KL.bed.position.set(961, 9, -3); KL.blamp.position.set(951.8, 5.2, -2.6); Object.values(KL).forEach(l => scene.add(l));
Object.assign(MOODS, {
  kday: { sky: MOODS.day.sky, fog: '#cfe9fb', far: 520, hs: '#fff3e0', hg: '#8a7a66', hi: 2.1, sc: '#fff3dd', si: 2.6, win: '#8fd0ff', wi: 0.1, li: 0.2, ex: 1.05 },
  keve: { sky: MOODS.night.sky, fog: '#16264f', far: 520, hs: '#ffe2bd', hg: '#6a5646', hi: 1.5, sc: '#ffd9ae', si: 1.0, win: '#ffcf70', wi: 1.6, li: 2.2, ex: 1.08 },
  knight: { sky: MOODS.night.sky, fog: '#16264f', far: 520, hs: '#7a94de', hg: '#1a2438', hi: 0.9, sc: '#9db8ff', si: 0.55, win: '#ffcf70', wi: 1.6, li: 2.2, ex: 1.12 },
  kold: { sky: MOODS.night.sky, fog: '#16264f', far: 520, hs: '#ffe9d2', hg: '#3a2a1e', hi: 1.0, sc: '#ffd2a0', si: 0.45, win: '#ffcf70', wi: 1.6, li: 2.2, ex: 1.0 },
  kdawn: { sky: MOODS.dawn.sky, fog: '#c8cdd6', far: 520, hs: '#d6dcea', hg: '#5a5650', hi: 1.3, sc: '#e0e6f2', si: 1.1, win: '#ffe2a0', wi: 0.5, li: 0.4, ex: 1.05 } });
Object.assign(CLOUDCOL, { kday: CLOUDCOL.day, keve: CLOUDCOL.night, knight: CLOUDCOL.night, kold: CLOUDCOL.night, kdawn: CLOUDCOL.dawn });
// era: 'now' or 'old'; stairs: 12 (day), 13 (night, the extra dark step) or 'old'
function era(e, steps) { KG.now.visible = e === 'now'; KG.old.visible = e === 'old'; STD.visible = steps === 12; STN.visible = steps === 13; STO.visible = steps === 'old'; DOORUP.visible = e === 'now'; }
// the lighting of each moment in the house
function kmood(name, t = 0) { Object.values(KL).forEach(l => { l.intensity = 0; }); KL.fire.position.set(911.0, 4.2, 9.6); BR.lamp.material.emissiveIntensity = 0; XGLOW.material.opacity = 0; OILLAMP.userData.flame.scale.set(1, 2, 1);
  const m = { day: 'kday', eve: 'keve', night: 'knight', old: 'kold', dawn: 'kdawn', bednight: 'knight', bedday: 'kdawn' }[name]; mood(m);
  if (name === 'day') { VIEWM.map = VIEWS.nowday; era('now', 12); KL.stair.intensity = 30; }
  if (name === 'eve') { VIEWM.map = VIEWS.nownight; era('now', 13); KL.pend.intensity = 80; KL.stair.intensity = 70; KL.night.intensity = 18; }
  if (name === 'night') { VIEWM.map = VIEWS.nownight; era('now', 13); KL.moon.intensity = 70; KL.night.intensity = 26; KL.stair.intensity = 18; KL.xs.intensity = 10 + 3 * sin(t * 3.1); }
  if (name === 'old' || name === 'dawn') { VIEWM.map = name === 'old' ? VIEWS.oldnight : VIEWS.olddawn; era('old', 'old'); const f = 1 + 0.12 * sin(t * 13) + 0.08 * sin(t * 31 + 1);
    KL.fire.intensity = 50 * f; KL.lamp.intensity = 32 * (1 + 0.04 * sin(t * 23)); OILLAMP.userData.flame.scale.set(1, 2 + 0.15 * sin(t * 17), 1); FIRE.m.color.setScalar(0.85 + 0.15 * f); if (name === 'dawn') { KL.moon.color.set('#d6dcea'); KL.moon.intensity = 60; } }
  if (name === 'night') KL.moon.color.set('#9fb6ff');
  if (name === 'bednight') { VIEWM.map = VIEWS.nownight; KL.bed.intensity = 55; KL.blamp.intensity = 22; BR.lamp.material.emissiveIntensity = 0.9; }
  if (name === 'bedday') { KL.bed.color.set('#e8ecf6'); KL.bed.intensity = 70; } else KL.bed.color.set('#a8c0ff');
  VIEWM.needsUpdate = true; }
// the bedroom window view (a plane behind an opening in the back wall)
const BVIEW = new THREE.Mesh(new THREE.PlaneGeometry(7, 6), new THREE.MeshBasicMaterial({ map: VIEWS.nownight, fog: false })); BVIEW.position.set(961.5, 8.5, -5.95); scene.add(BVIEW);
box(5.6, 0.35, 0.3, '#f4f1e8', 961.5, 11.1, -5.92); box(5.6, 0.45, 0.6, '#f4f1e8', 961.5, 5.9, -5.8); for (const s of [-1, 1]) box(0.35, 5.6, 0.3, '#f4f1e8', 961.5 + s * 2.65, 8.5, -5.92); box(0.16, 5.0, 0.2, '#f4f1e8', 961.5, 8.5, -5.85); box(5.0, 0.16, 0.2, '#f4f1e8', 961.5, 8.5, -5.85);
BVIEW.scale.set(0.72, 0.84, 1);
// which props show; called every frame before the shot
const SDYN = [KG.now, KG.old, STD, STN, STO, MUG, MUG2, JAR, CHECK, BLK, DOORUP];
function sreset() { HMUGW.visible = false; XSTEP.forEach(m => { m.position.y = m.userData.y0 ??= m.position.y; }); MUG.visible = MUG2.visible = JAR.visible = CHECK.visible = BLK.visible = false; SPOONG.visible = false; MUG.userData.mm.forEach(m => { m.visible = false; m.position.y = 0.93; }); MUG2.userData.mm.forEach(m => m.visible = false);
  MUG.rotation.set(0, 0, 0); MUG2.rotation.set(0, 0, 0); if (MUG.parent !== scene) scene.add(MUG); socks(false); POTMILK.material.color.set('#fbf7ee'); POTMILK.rotation.z = 0; }
