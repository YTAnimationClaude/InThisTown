// ====================== RED: props ======================
const REDC = '#e8121e';
const RED = M(REDC, { roughness: 0.5, emissive: '#b00010', emissiveIntensity: 0.22 });
const REDK = (() => { const m = fabricMat({ fab: 'knit', c: REDC, bump: 1.6 }, 1.4, 1); m.emissive.set('#a8000c'); m.emissiveIntensity = 0.3; return m; })();
const REDFOG = new THREE.MeshBasicMaterial({ color: '#ff1525', fog: false });
function put(o, x, y, z, ry = 0, sc = 1) { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; }
const G = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const ball = (r, m, x, y, z, parent, sy = 1) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), typeof m === 'string' ? M(m, { roughness: 0.45 }) : m); b.position.set(x, y, z); b.scale.y = sy; b.castShadow = true; parent.add(b); return b; };

// ---------- fruit stall (in front of the bank): green apples, early tomatoes, no strawberries ----------
const STALL = G(3.5, 0, -12.6);
{ box(6.4, 0.24, 2.4, WOOD, 0, 2.3, 0, STALL); for (const dx of [-2.9, 2.9]) for (const dz of [-0.95, 0.95]) box(0.24, 2.18, 0.24, DARKWOOD, dx, 1.09, dz, STALL);
  for (const dx of [-3.0, 3.0]) box(0.22, 4.6, 0.22, DARKWOOD, dx, 4.72, -1.0, STALL);
  const aw = box(7.2, 0.24, 3.4, { fab: 'stripes', c: '#ffffff', c2: '#2f9d55', n: 3, dir: 'v' }, 0, 7.2, 0.25, STALL); aw.rotation.x = 0.28;
  const crate = (x, fruit) => { const c = G(x, 2.44, 0.1, STALL); c.rotation.x = 0.32; box(2.5, 0.12, 1.7, DARKWOOD, 0, 0.06, 0, c); for (const s of [-1, 1]) { box(2.5, 0.5, 0.1, WOOD, 0, 0.3, s * 0.8, c); box(0.1, 0.5, 1.5, WOOD, s * 1.2, 0.3, 0, c); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) fruit(c, -0.87 + i * 0.58, 0.46, -0.52 + j * 0.52, i * 3 + j); return c; };
  crate(-1.6, (c, x, y, z, k) => { ball(0.27, ['#5cc83c', '#74d44a', '#4fb834'][k % 3], x, y, z, c); box(0.05, 0.16, 0.05, '#5a3a22', x, y + 0.3, z, c); });
  crate(1.6, (c, x, y, z, k) => { ball(0.27, ['#cfe04a', '#b8d63e', '#e3e060'][k % 3], x, y, z, c, 0.8); box(0.2, 0.05, 0.2, '#2f8f3f', x, y + 0.22, z, c).rotation.y = k; });
  for (const [txt, x, fg] of [['APPLES', -1.6, '#2f7d32'], ['TOMATOES', 1.6, '#8a7a10']]) { const l = label(txt, 2.2, 0.56, { bg: '#fff6e6', fg, border: fg }); l.position.set(x, 1.85, 1.24); STALL.add(l); box(2.3, 0.66, 0.06, DARKWOOD, x, 1.85, 1.2, STALL); }
  const s = label('NO\nSTRAWBERRIES', 4.4, 1.7, { bg: '#fffdf2', fg: '#1f4f9e', border: '#1f4f9e' }); s.position.set(0, 5.15, -0.86); STALL.add(s); box(4.6, 1.9, 0.1, DARKWOOD, 0, 5.15, -0.93, STALL); }

// ---------- the yellow fire truck ----------
const TRUCK = G(0, 0, 0); TRUCK.visible = false; DYNP.push(TRUCK);
{ const Y = M('#ffd21f', { roughness: 0.35 }), Y2 = M('#f0b800', { roughness: 0.4 }), GL = M('#9fd8ff', { roughness: 0.1 });
  box(3.2, 4.0, 3.4, Y, -3.9, 2.9, 0, TRUCK); box(6.6, 2.7, 3.4, Y, 1.0, 2.25, 0, TRUCK); box(10, 0.5, 3.5, '#3b3f49', -0.6, 0.95, 0, TRUCK);
  box(0.12, 1.5, 2.8, GL, -5.52, 3.8, 0, TRUCK); for (const s of [-1, 1]) { box(1.8, 1.4, 0.1, GL, -4.0, 3.8, s * 1.72, TRUCK); box(6.6, 0.5, 0.06, '#ffffff', 1.0, 2.0, s * 1.72, TRUCK); box(1.5, 1.2, 0.08, Y2, 0.2, 3.0, s * 1.73, TRUCK); box(1.5, 1.2, 0.08, Y2, 2.2, 3.0, s * 1.73, TRUCK);
    const l = label('FIRE DEPT', 3.4, 0.8, { bg: '#ffd21f', fg: '#1b1b22' }); l.position.set(1.0, 1.25, s * 1.76); if (s < 0) l.rotation.y = PI; TRUCK.add(l); }
  for (const x of [-3.9, 1.2, 3.2]) for (const s of [-1, 1]) { const w = cyl(0.95, 0.7, '#1b1b22', x, 0.95, s * 1.45, TRUCK, 18); w.rotation.x = PI / 2; const h = cyl(0.42, 0.74, '#c9ced8', x, 0.95, s * 1.45, TRUCK, 12); h.rotation.x = PI / 2; }
  for (const s of [-1, 1]) box(6.8, 0.16, 0.16, '#c9ced8', 1.1, 4.1, s * 0.55, TRUCK); for (let i = 0; i < 9; i++) box(0.12, 0.12, 1.1, '#c9ced8', -2.0 + i * 0.78, 4.1, 0, TRUCK); for (const x of [-1.9, 4.3]) box(0.3, 0.5, 1.4, '#8d93a8', x, 3.8, 0, TRUCK);
  box(1.6, 0.3, 0.6, '#3b3f49', -3.9, 5.05, 0, TRUCK); for (const s of [-1, 1]) box(0.6, 0.36, 0.5, M('#2a74f0', { emissive: '#2a74f0', emissiveIntensity: 1.2 }), -3.9 + s * 0.45, 5.36, 0, TRUCK); box(0.3, 0.6, 3.0, '#c9ced8', -5.6, 1.4, 0, TRUCK); }

// ---------- the sign at town hall ----------
const NOSIGN = G(TH, 0, -13.4);
{ for (const dx of [-3.4, 3.4]) box(0.4, 7.8, 0.4, DARKWOOD, dx, 3.9, 0, NOSIGN); box(7.8, 5.2, 0.3, DARKWOOD, 0, 5.5, 0.02, NOSIGN);
  const a = label('NO RED', 7.2, 3.2, { bg: '#fffdf2', fg: '#1b1b22', border: '#1b1b22', fs: 205 }); a.position.set(0, 6.3, 0.19); NOSIGN.add(a);
  const b = label('EVER.', 7.2, 1.3, { bg: '#1b1b22', fg: '#ffd43b' }); b.position.set(0, 3.85, 0.19); NOSIGN.add(b); }

// ---------- Mister Pell's colour card (past his right hand; swatches only, so it reads at any angle) ----------
const CARD = new THREE.Group(); CARD.position.set(0, -1.44, 0); CARD.rotation.set(0, 0, PI); pell.aR.el.add(CARD);
{ CARD.add(box(1.0, 1.5, 0.05, '#fffdf2', 0, 0, 0, new THREE.Group()));
  const tex = canvasTex(400, 600, (g) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 400, 600); const tick = (y) => { g.strokeStyle = '#ffffff'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(150, y + 5); g.lineTo(190, y + 45); g.lineTo(262, y - 40); g.stroke(); };
    g.fillStyle = '#ff8a1f'; g.beginPath(); g.roundRect(50, 36, 300, 160, 24); g.fill(); tick(116); g.fillStyle = '#ff7fb6'; g.beginPath(); g.roundRect(50, 220, 300, 160, 24); g.fill(); tick(300);
    g.strokeStyle = '#3a3a48'; g.lineWidth = 12; g.setLineDash([26, 18]); g.beginPath(); g.roundRect(56, 410, 288, 150, 24); g.stroke(); g.setLineDash([]); g.lineWidth = 20; g.beginPath(); g.moveTo(160, 450); g.lineTo(240, 520); g.moveTo(240, 450); g.lineTo(160, 520); g.stroke(); });
  for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.5), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); p.position.z = s * 0.03; if (s < 0) p.rotation.y = PI; CARD.add(p); } CARD.visible = false; }
function cardP(k = 1, up = -2.75, out = 0.3, turn = 0) { pell.aR.sh.rotation.set(up * k, 0, out * k); pell.aR.el.rotation.set(0, 0, 0); CARD.visible = k > 0.2; CARD.rotation.set(0, turn, PI); }

// ---------- knitting: needles that click in front of Grandma; the work itself can be hidden ----------
const KNIT = G(); KNIT.visible = false; DYNP.push(KNIT);
{ const ST = M('#c9ced8', { metalness: 0.7, roughness: 0.3 }); KNIT.userData.n = [-1, 1].map(s => { const n = G(s * 0.34, 0, 0, KNIT); const c = cyl(0.05, 1.7, ST, 0, 0.35, 0, n, 8); const k = ball(0.1, ST, 0, 1.2, 0, n); n.rotation.z = s * 0.95; return n; });
  const w = at(rbox(1.2, 1.3, 0.14, REDK, 0.06), 0, -0.75, 0); KNIT.add(w); KNIT.userData.work = w; }
function knit(c, t, showWork = false, speed = 1) { c.aR.sh.rotation.set(-0.85, 0, 0.02); c.aL.sh.rotation.set(-0.85, 0, -0.02); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.72; c.body.updateWorldMatrix(true, false);
  const p = c.body.localToWorld(new THREE.Vector3(0, 0.62, 2.0)); KNIT.visible = true; KNIT.position.copy(p); KNIT.rotation.set(0, c.root.rotation.y, 0); KNIT.userData.n.forEach((n, i) => { n.rotation.z = (i ? 1 : -1) * (0.95 + sin(t * 11 * speed + i * 2) * 0.14); n.rotation.x = sin(t * 11 * speed + i) * 0.1; }); KNIT.userData.work.visible = showWork; }

// ---------- the old trunk in the hall (lid open, something glowing at the bottom) ----------
const TRUNK = G(397.2, 0, -5.6);
{ const BR = M('#d9a441', { metalness: 0.7, roughness: 0.35 }); box(4.0, 0.2, 2.2, DARKWOOD, 0, 0.1, 0, TRUNK); for (const s of [-1, 1]) { box(4.0, 1.8, 0.2, DARKWOOD, 0, 1.1, s * 1.0, TRUNK); box(0.2, 1.8, 1.8, DARKWOOD, s * 1.9, 1.1, 0, TRUNK); box(0.34, 2.0, 2.3, BR, s * 1.3, 1.1, 0, TRUNK); }
  const lid = G(0, 2.0, -1.1, TRUNK); lid.rotation.x = -1.87; box(4.0, 0.3, 2.2, DARKWOOD, 0, 0.15, 1.1, lid); for (const s of [-1, 1]) box(0.34, 0.36, 2.3, BR, s * 1.3, 0.15, 1.1, lid);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.7), new THREE.MeshBasicMaterial({ color: '#ffe9a8' })); glow.rotation.x = -PI / 2; glow.position.set(0, 0.5, 0); TRUNK.add(glow); TRUNK.userData.glow = glow;
  rb(0.5, 0.6, 0.12, BR, 0, 1.3, 1.12, TRUNK, 0.05); }
const TRUNKLIGHT = new THREE.PointLight('#ffd27a', 0, 14, 1.4); TRUNKLIGHT.position.set(397.2, 2.6, -5.6); scene.add(TRUNKLIGHT);

// ---------- scarves ----------
function mkScarf(mat, tailX = 0.36) { const g = new THREE.Group(); g.add(at(rbox(1.9, 0.46, 1.76, mat, 0.2), 0, 1.97, -0.02), at(rbox(0.72, 0.5, 0.3, mat, 0.12), tailX, 1.9, 0.78));
  const tail = new THREE.Group(); tail.position.set(tailX, 1.95, 0.6); tail.rotation.z = -0.06 * Math.sign(tailX); g.add(tail); g.userData.tail = tail; tail.add(at(rbox(0.66, 1.5, 0.16, mat, 0.06), 0, -0.75, 0));
  for (let i = 0; i < 4; i++) tail.add(at(rbox(0.1, 0.3, 0.1, mat, 0.03), -0.25 + i * 0.17, -1.62, 0)); g.visible = false; return g; }
const SCARF = mkScarf(REDK); mochi.body.add(SCARF);
const SCARF2 = mkScarf(fabricMat({ fab: 'stripes', c: '#7a4fe0', c2: '#ffd43b', n: 3, bump: 1.4 }, 1, 1.4)); mochi.body.add(SCARF2);
const SCARFD = mkScarf(REDK, -0.36); dash.body.add(SCARFD);
const FOLD = at(rbox(1.5, 0.36, 0.9, REDK, 0.12), 0, 0, 0); FOLD.visible = false; scene.add(FOLD); DYNP.push(FOLD);
const PILE = G(394.2, 0, 4.6); for (let i = 0; i < 6; i++) PILE.add(at(rbox(1.7, 0.3, 1.0, REDK, 0.1), (i % 2) * 0.1, 0.16 + i * 0.31, 0, 0, (i % 3 - 1) * 0.12, 0)); PILE.visible = false; DYNP.push(PILE);
const YARN = ball(0.5, REDK, 0, 0, 0, scene); YARN.visible = false; DYNP.push(YARN);
// red scarf on a hook beside each front door (the ending)
const HOOKS = [H_PELL, H_B, H_MILO].map(h => { const g = new THREE.Group(); const dx = h.x - h.g.position.x; g.position.set(dx - 3.0, 0, 6.0); h.g.add(g);
  rb(0.22, 0.22, 0.4, M('#d9a441', { metalness: 0.7, roughness: 0.3 }), 0, 5.55, 0.3, g, 0.08); g.add(at(rbox(0.6, 2.3, 0.2, REDK, 0.08), 0, 4.3, 0.36), at(rbox(0.66, 0.5, 0.3, REDK, 0.12), 0, 5.4, 0.4));
  const l = label('IN CASE', 1.5, 0.5, { bg: '#fffdf2', fg: '#1b1b22', border: '#1b1b22' }); l.position.set(0, 6.2, 0.34); g.add(l); box(1.6, 0.6, 0.08, '#d9c9a3', 0, 6.2, 0.28, g); g.visible = false; DYNP.push(g); return g; });

// ---------- Mochi's bedroom (far from town, x = 450) ----------
const BLANKET = G(449, 0, -1.2); NOCOLLIDE.push(BLANKET);
{ box(22, 0.4, 16, { fab: 'planks', c: '#8a6a4a', bump: 1.5 }, 450, -0.2, 0); box(22, 15, 0.6, { fab: 'stripes', c: '#5f5aa8', c2: '#58539e', n: 2, dir: 'v' }, 450, 7.5, -6.6); box(0.6, 15, 16, '#55509a', 439.2, 7.5, 0); box(0.6, 15, 16, '#55509a', 460.8, 7.5, 0);
  box(5.2, 4.8, 0.3, WHITE, 455.2, 8.4, -6.2); const sky = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.0), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#16234f'; g.fillRect(0, 0, 256, 256); const r = rng(9); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; g.fillRect(r() * 256, r() * 256, 2, 2); } g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(176, 84, 34, 0, 7); g.fill(); g.fillStyle = '#16234f'; g.beginPath(); g.arc(190, 74, 30, 0, 7); g.fill(); }) })); sky.position.set(455.2, 8.4, -6.03); scene.add(sky);
  box(0.16, 4.0, 0.12, WHITE, 455.2, 8.4, -5.98); box(4.4, 0.16, 0.12, WHITE, 455.2, 8.4, -5.98);
  box(5.4, 1.1, 8.8, WOOD, 449, 0.55, -1.6); box(5.4, 4.2, 0.4, WOOD, 449, 2.1, -6.1);                         // frame, headboard
  const soft = G(0, 0, 0); NOCOLLIDE.push(soft); rb(5.0, 0.8, 8.4, '#f4f1e8', 449, 1.5, -1.6, soft, 0.2); rb(3.4, 0.6, 1.8, '#ffffff', 449, 2.05, -4.8, soft, 0.25);
  rb(5.1, 2.3, 5.6, { fab: 'knit', c: '#8f7fe0' }, 0, 2.9, 1.3, BLANKET, 0.5); rb(5.14, 0.5, 0.9, { fab: 'fleece', c: '#f4f1e8' }, 0, 3.82, -1.3, BLANKET, 0.2);
  box(1.6, 2.6, 1.6, DARKWOOD, 445.0, 1.3, -5.4); cyl(0.5, 0.9, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 1.4 }), 445.0, 3.5, -5.4, scene, 16, 0.3); }
const BEDLIGHT = new THREE.PointLight('#ffc27a', 0, 30, 1.6); BEDLIGHT.position.set(446, 5, -3); scene.add(BEDLIGHT);

// ---------- the back way: gravel behind the bakery and the bank ----------
{ box(56, 0.1, 6.4, { fab: 'concrete', c: '#a89f8d', bump: 1.2 }, 20, 0.05, -35.4);
  for (const [x, txt, c] of [[8, 'BAKERY\nBACK DOOR', '#6b3f22'], [18.5, 'BANK\nBACK DOOR', '#27496d']]) { box(3.2, 6.2, 0.3, { fab: 'planks', c, bump: 1.2 }, x, 3.1, -32.12); box(3.8, 0.4, 0.5, WHITE, x, 6.4, -32.2); const l = label(txt, 3.2, 1.5, { bg: '#fffdf2', fg: '#1b1b22', border: '#1b1b22' }); l.rotation.y = PI; l.position.set(x, 7.7, -32.1); scene.add(l); box(3.4, 1.7, 0.1, DARKWOOD, x, 7.7, -32.04); }
  for (const [x, z] of [[1.5, -33.2], [3.2, -33.3], [24.2, -33.2]]) { cyl(0.7, 1.4, M('#7d8798', { metalness: 0.4, roughness: 0.5 }), x, 0.8, z, scene, 14); cyl(0.78, 0.14, M('#5b6478', { metalness: 0.4, roughness: 0.5 }), x, 1.57, z, scene, 14); }
  for (const [x, y, z] of [[13, 0.65, -33.3], [14.4, 0.65, -33.3], [29, 0.65, -33.2]]) box(1.3, 1.1, 1.3, WOOD, x, y, z);
}

// ---------- the mailman's letters ----------
const mkLetter = () => { const g = new THREE.Group(); g.add(box(0.95, 0.04, 0.62, '#fffdf2', 0, 0, 0, new THREE.Group())); const m = box(0.2, 0.012, 0.22, '#2a74f0', 0.28, 0.027, -0.14, g); m.castShadow = false; const a = box(0.4, 0.012, 0.05, '#8d93a8', -0.14, 0.027, 0.06, g); a.castShadow = false; return g; };
const LSTACK = new THREE.Group(); for (let i = 0; i < 4; i++) { const l = mkLetter(); l.position.set(0, i * 0.05, 0); l.rotation.y = (i % 2 ? 0.2 : -0.15); LSTACK.add(l); } LSTACK.visible = false; scene.add(LSTACK); NOCOLLIDE.push(LSTACK);
const LFALL = Array.from({ length: 6 }, () => { const l = mkLetter(); l.visible = false; scene.add(l); NOCOLLIDE.push(l); return l; });
{ box(0.4, 3.0, 0.4, '#5b6478', 28.2, 1.8, 10.2); rb(1.6, 1.5, 1.4, M('#2a74f0', { roughness: 0.4 }), 28.2, 3.9, 10.2, scene, 0.3); const l = label('MAIL', 1.2, 0.5, { bg: '#2a74f0', fg: '#ffffff' }); l.rotation.y = PI; l.position.set(28.2, 4.0, 9.47); scene.add(l); }

// ---------- the baker's pie on a tray ----------
const PIE = G(); PIE.visible = false; DYNP.push(PIE);
{ rb(2.02, 0.1, 1.3, M('#c9ced8', { metalness: 0.6, roughness: 0.35 }), 0, 0, 0, PIE, 0.04); cyl(0.6, 0.3, '#d9a05a', 0, 0.2, 0, PIE, 20, 0.74); cyl(0.66, 0.1, '#f0c988', 0, 0.38, 0, PIE, 20); for (let i = -1; i <= 1; i++) { box(1.2, 0.06, 0.1, '#c98a44', 0, 0.45, i * 0.3, PIE); box(0.1, 0.06, 1.2, '#c98a44', i * 0.3, 0.46, 0, PIE); } }
function carryPie(c) { c.aR.sh.rotation.set(-1.45, 0, 0); c.aL.sh.rotation.set(-1.45, 0, 0); c.aR.el.rotation.set(0, 0, 0); c.aL.el.rotation.set(0, 0, 0); c.body.updateWorldMatrix(true, false); PIE.visible = true; PIE.position.copy(c.body.localToWorld(new THREE.Vector3(0, 1.36, 2.5))); PIE.rotation.set(0, c.root.rotation.y, 0); }

// ---------- lanterns for the night in the fog; the little brother's mittens ----------
const HALO = new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, 'rgba(255,240,190,0.95)'); r.addColorStop(0.3, 'rgba(255,220,140,0.45)'); r.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, fog: false });
const LANT = Array.from({ length: 4 }, () => { const g = G(); box(0.5, 0.1, 0.5, '#2b2d42', 0, 0.36, 0, g); box(0.5, 0.1, 0.5, '#2b2d42', 0, -0.36, 0, g); box(0.34, 0.62, 0.34, new THREE.MeshBasicMaterial({ color: '#ffe9a8', fog: false }), 0, 0, 0, g).castShadow = false; box(0.06, 0.4, 0.06, '#2b2d42', 0, 0.6, 0, g); const h = new THREE.Sprite(HALO); h.scale.setScalar(4.2); g.add(h); g.visible = false; DYNP.push(g); return g; });
function lantern(i, c, lift = -1.35, wob = 0) { c.aR.sh.rotation.set(lift, 0, 0.12); c.aR.el.rotation.set(0, 0, 0); c.aR.el.updateWorldMatrix(true, false); const p = c.aR.el.localToWorld(new THREE.Vector3(0, -1.12, 0)); const l = LANT[i]; l.visible = true; l.position.set(p.x, p.y - 0.86, p.z); l.rotation.set(0, 0, wob); return l; }
const MITTS = [k1.aR, k1.aL].map(a => { const m = at(rbox(1.04, 0.5, 1.04, REDFOG, 0.16), 0, -0.86, 0); m.castShadow = false; a.el.add(m); m.visible = false; return m; });
const MITTGLOW = new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, 'rgba(255,40,50,0.8)'); r.addColorStop(0.4, 'rgba(255,40,50,0.28)'); r.addColorStop(1, 'rgba(255,40,50,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, fog: false });
MITTS.forEach(m => { const s = new THREE.Sprite(MITTGLOW); s.scale.setScalar(3.4); m.add(s); });

// ---------- sixty years ago: a half-painted door, a brush, and a wagon of red things leaving town ----------
const OLDDOOR = box(1.75, 6.6, 0.06, RED, 2.62, 3.3, 0.19, H_PELL.door); OLDDOOR.visible = false; DYNP.push(OLDDOOR); DYNP.push(H_PELL.sign);
const BRUSH = new THREE.Group(); BRUSH.position.set(0, -1.3, 0); painter.aL.el.add(BRUSH); BRUSH.add(at(rbox(0.16, 0.9, 0.16, WOOD, 0.05), 0, -0.1, 0), at(rbox(0.7, 0.5, 0.2, '#3f7d5a', 0.06), 0, -0.75, 0), at(rbox(0.74, 0.16, 0.24, '#c9ced8', 0.04), 0, -0.48, 0)); BRUSH.visible = false;
const BUCKET = G(); cyl(0.5, 1.0, M('#c9ced8', { metalness: 0.6, roughness: 0.4 }), 0, 0.5, 0, BUCKET, 16, 0.62); cyl(0.56, 0.06, '#3f7d5a', 0, 1.0, 0, BUCKET, 16); BUCKET.visible = false; DYNP.push(BUCKET);
const WAGON = G(); WAGON.visible = false; DYNP.push(WAGON);
{ box(6.4, 0.3, 3.4, WOOD, 0, 1.3, 0, WAGON); for (const s of [-1, 1]) { box(6.4, 1.0, 0.2, WOOD, 0, 1.9, s * 1.6, WAGON); box(0.2, 1.0, 3.0, WOOD, s * 3.1, 1.9, 0, WAGON); for (const x of [-2, 2]) { const w = cyl(0.95, 0.3, DARKWOOD, x, 0.95, s * 1.9, WAGON, 16); w.rotation.x = PI / 2; } }
  box(3.6, 0.2, 0.2, DARKWOOD, 4.9, 1.5, 0, WAGON); box(0.2, 0.2, 1.6, DARKWOOD, 6.6, 1.5, 0, WAGON);
  const oct = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.14, 8), RED); oct.rotation.set(PI / 2 - 0.35, 0, PI / 8); oct.position.set(-1.6, 3.2, -0.6); oct.castShadow = true; WAGON.add(oct); const sl = label('STOP', 2.0, 0.9, { bg: REDC, fg: '#ffffff' }); sl.rotation.x = -0.35; sl.position.set(-1.6, 3.23, -0.5); WAGON.add(sl);
  box(2.6, 4.6, 0.24, RED, 1.5, 3.6, -1.0, WAGON).rotation.x = -0.3; cyl(0.42, 1.3, RED, 0.4, 2.1, 0.7, WAGON, 12); ball(0.42, RED, 0.4, 2.75, 0.7, WAGON); rb(1.2, 1.0, 1.6, RED, 2.2, 1.95, 0.7, WAGON, 0.3); ball(0.34, RED, -2.4, 1.8, 0.9, WAGON); ball(0.34, RED, -1.7, 1.8, 1.0, WAGON); ball(0.34, RED, -2.1, 1.8, 0.3, WAGON); }
[mochi, dash, pell, painter, k1].forEach(registerColliders);

function propsReset() { TRUCK.visible = false; CARD.visible = false; KNIT.visible = false; TRUNKLIGHT.intensity = 0; BEDLIGHT.intensity = 0; SCARF.visible = false; SCARF2.visible = false; SCARFD.visible = false; FOLD.visible = false; PILE.visible = false; YARN.visible = false;
  HOOKS.forEach(h => h.visible = false); LSTACK.visible = false; LFALL.forEach(l => l.visible = false); PIE.visible = false; LANT.forEach(l => l.visible = false); MITTS.forEach(m => m.visible = false); OLDDOOR.visible = false; BRUSH.visible = false; BUCKET.visible = false; WAGON.visible = false;
  H_PELL.sign.visible = true; pell.hat.visible = true; }
