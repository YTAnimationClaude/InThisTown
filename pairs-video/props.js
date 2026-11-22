// ====================== PAIRS: props ======================
function put(o, x, y, z, ry = 0, sc = 1) { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; }
const G = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const ball = (r, m, x, y, z, parent, sy = 1) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), typeof m === 'string' ? M(m, { roughness: 0.45 }) : m); b.position.set(x, y, z); b.scale.y = sy; b.castShadow = true; parent.add(b); return b; };
const STEEL = M('#8d93a8', { metalness: 0.6, roughness: 0.35 });

// ---------- a bench for two (in front of the bakery) and a bicycle for two ----------
const BX = 30, BZ = -9.7;                                      // bench centre; sitters at BX -/+ 2.35
{ const g = G(BX, 0.3, BZ); box(9.8, 0.3, 1.4, WOOD, 0, 1.2, 0, g); box(9.8, 1.5, 0.24, WOOD, 0, 2.3, -0.78, g); for (const dx of [-4.75, 0, 4.75]) { box(0.3, 1.06, 1.4, '#2b2d42', dx, 0.53, 0, g); box(0.3, 0.8, 1.5, '#2b2d42', dx, 1.76, -0.02, g); }
  rb(4.0, 0.12, 1.3, { fab: 'fleece', c: '#2a74f0' }, -2.35, 1.4, 0, g, 0.05); rb(4.0, 0.12, 1.3, { fab: 'fleece', c: '#ffd43b' }, 2.35, 1.4, 0, g, 0.05);
  for (const [dx, n] of [[-2.35, '1'], [2.35, '2']]) { const l = label(n, 0.9, 0.9, { bg: '#fffdf2', fg: '#1b1b22', border: '#1b1b22' }); l.position.set(dx, 2.45, -0.65); g.add(l); } }
const BENCHSEAT = 0.3 + 1.46;
const BIKE = G(-22, 0.13, 4.9); DYNP.push(BIKE);
{ const TL = M('#19b5a5', { roughness: 0.35, metalness: 0.3 }), BK = M('#1b1b22', { roughness: 0.7 });
  for (const x of [-3.0, 3.0]) { const w = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.13, 10, 28), BK); w.position.set(x, 1.13, 0); w.castShadow = true; BIKE.add(w); const h = cyl(0.16, 0.3, STEEL, x, 1.13, 0, BIKE, 10); h.rotation.x = PI / 2; for (let k = 0; k < 4; k++) { const sp = box(1.9, 0.04, 0.04, STEEL, x, 1.13, 0, BIKE); sp.rotation.z = k * PI / 4; sp.castShadow = false; } }
  box(6.0, 0.16, 0.16, TL, 0, 1.2, 0, BIKE); box(5.2, 0.16, 0.16, TL, -0.3, 2.3, 0, BIKE); for (const [x, rz] of [[-2.7, -0.25], [-0.2, 0.3], [2.3, 0.3]]) box(0.16, 1.6, 0.16, TL, x, 1.9, 0, BIKE).rotation.z = rz; box(0.16, 1.9, 0.16, TL, 2.75, 2.05, 0, BIKE).rotation.z = 0.25;
  for (const x of [-2.5, -0.1]) { rb(0.9, 0.22, 0.5, BK, x, 2.85, 0, BIKE, 0.1); box(0.12, 0.5, 0.12, STEEL, x, 2.55, 0, BIKE); }
  for (const x of [0.75, 2.5]) { box(0.12, 0.8, 0.12, STEEL, x, 2.9, 0, BIKE); box(0.12, 0.12, 1.5, STEEL, x, 3.3, 0, BIKE); for (const s of [-1, 1]) rb(0.2, 0.2, 0.4, BK, x, 3.3, s * 0.75, BIKE, 0.08); }
  for (const x of [-1.3, 1.2]) { const c = cyl(0.34, 0.1, '#ffd43b', x, 1.2, 0.14, BIKE, 14); c.rotation.x = PI / 2; } box(0.1, 1.1, 0.1, STEEL, -1.3, 0.62, 0.5, BIKE).rotation.x = -0.5; }

// ---------- the crosswalk: two push buttons, far apart, and one walk light across the road ----------
const PB = [-4.0, 4.0].map((x, i) => { const g = G(x, 0.3, -7.1); cyl(0.13, 4.6, STEEL, 0, 2.3, 0, g, 10); rb(0.9, 1.3, 0.6, M('#ffd43b', { roughness: 0.4 }), 0, 3.75, 0, g, 0.1);
  const btn = [1, -1].map(s => { const b = cyl(0.26, 0.14, M('#f4f4f4', { roughness: 0.3, metalness: 0.3 }), 0, 3.6, s * 0.34, g, 16); b.rotation.x = PI / 2; return b; });
  for (const s of [1, -1]) { const l = label(i ? 'PUSH\n2 OF 2' : 'PUSH\n1 OF 2', 0.8, 0.44, { bg: '#1b1b22', fg: '#ffd43b' }); l.position.set(0, 4.14, s * 0.31); if (s < 0) l.rotation.y = PI; g.add(l); }
  const pl = label('TAKES TWO', 2.2, 0.6, { bg: '#fffdf2', fg: '#1b1b22', border: '#1b1b22' }); pl.position.set(0, 5.1, 0.06); g.add(pl); const pl2 = label('TAKES TWO', 2.2, 0.6, { bg: '#fffdf2', fg: '#1b1b22', border: '#1b1b22' }); pl2.rotation.y = PI; pl2.position.set(0, 5.1, -0.06); g.add(pl2); box(2.3, 0.7, 0.08, '#d9c9a3', 0, 5.1, 0, g); return { g, btn }; });
const SIG = G(6.8, 0.3, 7.1);
const SIGM = { wait: new THREE.MeshBasicMaterial({ color: '#ff8a1f' }), walk: new THREE.MeshBasicMaterial({ color: '#1f3d2a' }) };
{ cyl(0.16, 7.2, STEEL, 0, 3.6, 0, SIG, 10); rb(1.9, 3.5, 0.9, '#2b2d42', 0, 8.0, 0, SIG, 0.14); box(2.1, 0.2, 1.3, '#2b2d42', 0, 9.85, -0.2, SIG);
  const hand = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), SIGM.wait); hand.rotation.y = PI; hand.position.set(0, 8.8, -0.47); SIG.add(hand); const walk = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), SIGM.walk); walk.rotation.y = PI; walk.position.set(0, 7.2, -0.47); SIG.add(walk);
  const icon = (txt, y) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.5), new THREE.MeshBasicMaterial({ map: canvasTex(256, 96, (g) => { g.clearRect(0, 0, 256, 96); g.fillStyle = '#101018'; g.font = '900 64px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 52); }), transparent: true })); l.rotation.y = PI; l.position.set(0, y, -0.49); SIG.add(l); };
  icon('WAIT', 8.8); icon('WALK', 7.2); }
function signal(green) { SIGM.wait.color.set(green ? '#4a2a10' : '#ff8a1f'); SIGM.walk.color.set(green ? '#3cff7a' : '#1f3d2a'); }

// ---------- a hedge, and a hat that is definitely not hiding behind it ----------
const HEDGE = G(-17, 0.3, -8.0); NOCOLLIDE.push(HEDGE);
{ rb(4.4, 3.2, 1.4, { fab: 'grass', c: '#2c8f4a', bump: 2 }, 0, 1.6, 0, HEDGE, 0.3); for (const [dx, dy, r] of [[-1.5, 3.2, 0.7], [0.0, 3.3, 0.8], [1.5, 3.15, 0.65]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), M('#2f9d55', { flatShading: true })); m.position.set(dx, dy, 0); m.scale.y = 0.6; m.castShadow = true; HEDGE.add(m); } }
const mkHat = () => { const g = new THREE.Group(); const straw = { fab: 'knit', c: '#e3c88a' }; g.add(at(rbox(2.3, 0.14, 2.3, straw, 0.05), 0, 0, 0), at(rbox(1.5, 0.6, 1.5, straw, 0.2), 0, 0.3, 0), at(rbox(1.54, 0.16, 1.54, '#5a3a22', 0.05), 0, 0.14, 0)); return g; };
const PHAT = mkHat(); PHAT.visible = false; scene.add(PHAT); NOCOLLIDE.push(PHAT);

// ---------- Milo's lunchbox: one on the road, one in his left hand ----------
const mkLunch = () => { const g = new THREE.Group(); g.add(at(rbox(1.5, 1.0, 0.7, M('#2a74f0', { roughness: 0.4 }), 0.12), 0, 0.5, 0), at(rbox(1.56, 0.16, 0.76, M('#ffd43b', { roughness: 0.4 }), 0.05), 0, 0.72, 0), at(rbox(0.7, 0.14, 0.2, '#f4f4f4', 0.05), 0, 1.12, 0)); for (const s of [-1, 1]) g.add(at(rbox(0.12, 0.2, 0.2, '#f4f4f4', 0.04), s * 0.3, 1.02, 0));
  for (const s of [1, -1]) { const l = label('MILO', 0.9, 0.34, { bg: '#fffdf2', fg: '#1b1b22' }); l.position.set(0, 0.36, s * 0.36); if (s < 0) l.rotation.y = PI; g.add(l); } return g; };
const LUNCH = mkLunch(); LUNCH.visible = false; scene.add(LUNCH); DYNP.push(LUNCH);
const LUNCHH = mkLunch(); LUNCHH.position.set(0, -2.18, 0); LUNCHH.rotation.y = PI / 2; milo.aL.el.add(LUNCHH); LUNCHH.visible = false;
const LUNCHP = mkLunch(); LUNCHP.position.set(0, -2.18, 0); LUNCHP.rotation.y = PI / 2; pell.aR.el.add(LUNCHP); LUNCHP.visible = false;

// ---------- Zara's room (x = 450): bed, blanket, ice pack, tissues ----------
const BLANKET = G(449, 0, -1.2); NOCOLLIDE.push(BLANKET);
const ICE = at(rbox(1.3, 0.4, 0.9, { fab: 'fleece', c: '#8fd0ff' }, 0.16), 449, 3.98, -4.9); scene.add(ICE); NOCOLLIDE.push(ICE);
{ box(22, 0.4, 16, { fab: 'planks', c: '#8a6a4a', bump: 1.5 }, 450, -0.2, 0); box(22, 15, 0.6, { fab: 'stripes', c: '#f2a7c8', c2: '#eb9bbf', n: 2, dir: 'v' }, 450, 7.5, -6.6); box(0.6, 15, 16, '#e894b8', 439.2, 7.5, 0); box(0.6, 15, 16, '#e894b8', 460.8, 7.5, 0);
  box(5.2, 4.8, 0.3, WHITE, 455.2, 8.4, -6.2); const sky = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.0), new THREE.MeshBasicMaterial({ color: '#9fd4ff' })); sky.position.set(455.2, 8.4, -6.03); scene.add(sky); box(0.16, 4.0, 0.12, WHITE, 455.2, 8.4, -5.98); box(4.4, 0.16, 0.12, WHITE, 455.2, 8.4, -5.98);
  const st = label('★', 1.6, 1.6, { bg: '#7a4fe0', fg: '#ffd43b' }); st.position.set(446.2, 9.4, -6.28); scene.add(st); box(1.9, 1.9, 0.1, WHITE, 446.2, 9.4, -6.34);
  box(5.4, 1.1, 8.8, WHITE, 449, 0.55, -1.6); box(5.4, 4.2, 0.4, WHITE, 449, 2.1, -6.1);
  const soft = G(0, 0, 0); NOCOLLIDE.push(soft); rb(5.0, 0.8, 8.4, '#f4f1e8', 449, 1.5, -1.6, soft, 0.2); rb(3.4, 0.6, 1.8, '#ffffff', 449, 2.05, -4.8, soft, 0.25);
  rb(5.1, 2.3, 5.6, { fab: 'knit', c: '#b79cf2' }, 0, 2.9, 1.3, BLANKET, 0.5); rb(5.14, 0.5, 0.9, { fab: 'fleece', c: '#f4f1e8' }, 0, 3.82, -1.3, BLANKET, 0.2);
  box(1.8, 2.6, 1.8, WHITE, 444.8, 1.3, -5.3); rb(1.1, 0.6, 0.7, { fab: 'fleece', c: '#8fd0ff' }, 444.8, 2.9, -5.3, scene, 0.1); rb(0.5, 0.3, 0.06, '#ffffff', 444.8, 3.3, -5.3, scene, 0.02); }
const BEDLIGHT = new THREE.PointLight('#ffe2c0', 0, 34, 1.5); BEDLIGHT.position.set(452, 7, 2); scene.add(BEDLIGHT);

// ---------- a school corridor (x = 480): the bathroom door and the place where partners wait ----------
{ box(20, 0.4, 14, { fab: 'concrete', c: '#d9d4c4', bump: 0.6 }, 480, -0.2, 0); box(20, 14, 0.6, '#bfe3b4', 480, 7, -5.3); box(20, 3.4, 0.2, { fab: 'concrete', c: '#8fb8a0', bump: 0.6 }, 480, 1.7, -4.9);
  box(4.6, 8.4, 0.3, { fab: 'planks', c: '#2a74f0', bump: 1.2 }, 478, 4.2, -4.86); for (const s of [-1, 1]) box(0.4, 8.8, 0.5, WHITE, 478 + s * 2.5, 4.4, -4.8); box(5.4, 0.5, 0.5, WHITE, 478, 8.75, -4.8); rb(0.34, 0.34, 0.34, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 479.7, 4.1, -4.6, scene, 0.14);
  const l = label('BATHROOM', 3.4, 0.9, { bg: '#fffdf2', fg: '#1b1b22', border: '#1b1b22' }); l.position.set(478, 6.6, -4.68); scene.add(l); const o = label('ONE AT\nA TIME', 2.0, 1.1, { bg: '#ffd43b', fg: '#1b1b22' }); o.position.set(478, 5.0, -4.68); scene.add(o);
  const w = label('PARTNERS\nWAIT HERE', 3.6, 1.8, { bg: '#fffdf2', fg: '#2a74f0', border: '#2a74f0' }); w.position.set(483.2, 7.4, -4.76); scene.add(w); box(3.8, 2.0, 0.1, '#d9c9a3', 483.2, 7.4, -4.84);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.2), new THREE.MeshStandardMaterial({ map: canvasTex(440, 320, (g) => { g.clearRect(0, 0, 440, 320); g.strokeStyle = '#ffd43b'; g.lineWidth = 26; g.setLineDash([40, 24]); g.strokeRect(20, 20, 400, 280); }), transparent: true })); fl.rotation.x = -PI / 2; fl.position.set(483.2, 0.03, -1.6); scene.add(fl); }

// ---------- detention (x = 300): two low desks side by side, a board, two sandwiches ----------
const DESKX = [297.7, 302.3], DESKZ = 1.75, STOOL = 0.52;
{ box(30, 0.4, 20, TX.plankFloor, 300, -0.2, 0); box(30, 16, 0.6, '#f6efd9', 300, 8, -7); box(0.6, 16, 20, '#efe6cc', 285, 8, 0); box(0.6, 16, 20, '#efe6cc', 315, 8, 0);
  box(13, 5.4, 0.3, '#2f6b4f', 300, 8.6, -6.6); box(13.6, 0.5, 0.5, WOOD, 300, 5.75, -6.5); box(13.6, 0.4, 0.4, WOOD, 300, 11.45, -6.55);
  const b = label('DETENTION', 11, 2.0, { bg: '#2f6b4f', fg: '#f4f4f4' }); b.position.set(300, 9.5, -6.43); scene.add(b); const b2 = label('( bring a partner )', 9, 1.1, { bg: '#2f6b4f', fg: '#ffe9a8' }); b2.position.set(300, 7.4, -6.43); scene.add(b2);
  const ck = G(309.5, 12.6, -6.6); cyl(1.2, 0.2, '#fffdf2', 0, 0, 0, ck, 24).rotation.x = PI / 2; const rim = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.12, 8, 24), M('#8a5a34')); ck.add(rim); box(0.1, 1.0, 0.06, '#1b1b22', 0, 0.45, 0.14, ck); box(0.14, 0.7, 0.06, '#1b1b22', 0.3, 0.1, 0.16, ck).rotation.z = -1.2;
  for (const x of DESKX) { box(2.2, STOOL, 1.5, WOOD, x, STOOL / 2, -0.25); box(4.3, 0.2, 2.0, '#d9a441', x, 1.78, DESKZ + 0.35); for (const dx of [-2.0, 2.0]) box(0.2, 1.68, 1.9, '#5b6478', x + dx, 0.84, DESKZ + 0.35); } }
const mkSandwich = () => { const g = new THREE.Group(); g.add(at(rbox(1.0, 0.16, 0.9, '#e8c07a', 0.05), 0, 0.08, 0), at(rbox(1.04, 0.1, 0.94, '#58c23a', 0.03), 0, 0.2, 0), at(rbox(0.96, 0.1, 0.86, '#ffd43b', 0.03), 0, 0.29, 0), at(rbox(1.0, 0.16, 0.9, '#e8c07a', 0.05), 0, 0.42, 0)); g.add(at(rbox(1.5, 0.04, 1.3, '#fffdf2', 0.01), 0, -0.02, 0)); g.visible = false; scene.add(g); DYNP.push(g); return g; };
const SAND = [mkSandwich(), mkSandwich()];
// first-day banner over the school door, a test paper for Milo, two porch chairs for Mister Pell
const BANNER = G(84, 8.9, -21.2); { const l = label('FIRST DAY!  FIND YOUR PARTNER', 9.6, 1.1, { bg: '#ffd43b', fg: '#1b1b22' }); l.position.z = 0.08; BANNER.add(l); box(9.8, 1.3, 0.1, '#1b1b22', 0, 0, 0, BANNER); } BANNER.visible = false; DYNP.push(BANNER);
const PAPER = new THREE.Group(); PAPER.position.set(0, -1.75, 0); PAPER.rotation.set(0, 0, PI); milo.aR.el.add(PAPER); { PAPER.add(box(1.5, 1.9, 0.04, '#fffdf2', 0, 0, 0, new THREE.Group())); for (const s of [1, -1]) { const l = label('SPELLING\nTEST\nTODAY', 1.4, 1.8, { bg: '#fffdf2', fg: '#1b1b22', border: '#2a74f0' }); l.position.z = s * 0.03; if (s < 0) l.rotation.y = PI; PAPER.add(l); } PAPER.visible = false; }
const PCH = [-1.3, 1.3].map(dx => { const g = G(-74 + dx, 1.2, -17.9); box(2.3, 0.26, 1.7, WOOD, 0, 1.3, 0, g); box(2.3, 2.6, 0.24, WOOD, 0, 2.6, -0.86, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.22, 1.2, 0.22, DARKWOOD, sx * 1.0, 0.6, sz * 0.7, g); return g; });
const PCHSEAT = 1.2 + 1.43;
rb(1.3, 0.3, 1.0, { fab: 'knit', c: '#b06ad9' }, -74 + 1.3, 1.2 + 1.58, -17.9, scene, 0.1);                      // a cushion on the empty chair
[milo, pell].forEach(registerColliders);

function propsReset() { PHAT.visible = false; LUNCH.visible = false; LUNCHH.visible = false; LUNCHP.visible = false; BEDLIGHT.intensity = 0; SAND.forEach(s => s.visible = false); signal(false); pell.hat.visible = true; BANNER.visible = false; PAPER.visible = false; PB.forEach(p => p.btn.forEach((b, i) => b.position.z = (i ? -1 : 1) * 0.34)); BIKE.visible = true; }
