// ====================== THE PUMPKINS CARVE THEIR OWN FACES: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };

// ---------- Milo's living room: door frame, the window, curtains, two poufs, sleeping bags ----------
for (const s of [-1, 1]) box(0.7, 9.9, 1.0, WHITE, 391.5 + s * 2.6, 4.95, -8.1); box(6.0, 0.8, 1.0, WHITE, 391.5, 9.75, -8.1);
inDoor.position.x = 389.3; inDoor.scale.x = 4.4 / 4.8;
const WX0 = 398.5, WX1 = 409.5, WY0 = 3.3, WY1 = 9.3, WXC = 404;
for (const x of [WX0, WX1]) box(0.6, WY1 - WY0 + 0.6, 1.3, WHITE, x, (WY0 + WY1) / 2, -8.35); box(WX1 - WX0 + 1.4, 0.5, 1.7, WHITE, WXC, WY0 - 0.05, -8.3); box(WX1 - WX0 + 1.0, 0.6, 1.3, WHITE, WXC, WY1 + 0.1, -8.35);
// outside cladding of the same wall, so the window reads as a house wall from the street
{ const CL = { fab: 'planks', c: '#f6e7c8', bump: 1.5 }; const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.2, CL, (xa + xb) / 2, (ya + yb) / 2, -8.74);
  seg(394.4, WX0, -0.2, 23.4); seg(WX0, WX1, -0.2, WY0); seg(WX0, WX1, WY1, 23.4); seg(WX1, 420, -0.2, 23.4); seg(380, 388.6, -0.2, 23.4); seg(388.6, 394.4, 10.2, 23.4);
  const rf = box(44, 0.5, 6.6, { fab: 'roof', c: '#3f66b8', bump: 2.2 }, 400, 24.6, -11.9); rf.rotation.x = -0.45; }
// the outside shelf under the window, where the pumpkin sits facing in
box(6.4, 0.36, 2.8, WOOD, WXC, 3.12, -10.22); for (const dx of [-2.6, 2.6]) { box(0.3, 1.5, 0.3, WOOD, WXC + dx, 2.19, -9.0); const br = box(0.26, 2.0, 0.26, WOOD, WXC + dx, 2.35, -9.8); br.rotation.x = -0.75; }
const BIRDH = new THREE.Group(); BIRDH.position.set(WXC + 9.5, 0, -13.2); scene.add(BIRDH); cyl(0.14, 5.2, '#5a3a22', 0, 2.35, 0, BIRDH, 8); box(1.5, 1.3, 1.3, { fab: 'planks', c: '#3f8fd6', bump: 1.2 }, 0, 5.6, 0, BIRDH);
for (const s of [-1, 1]) { const r = box(1.25, 0.16, 1.7, '#c0392b', s * 0.47, 6.55, 0, BIRDH); r.rotation.z = -s * 0.7; } { const h = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: '#15151c' })); h.rotation.y = PI; h.position.set(0, 5.75, -0.66); BIRDH.add(h); }
const ROD = cyl(0.12, 13.4, '#5a3a22', WXC, WY1 + 1.0, -7.5, scene, 10); ROD.rotation.z = PI / 2;
const CURT = [-1, 1].map(s => { const m = rb(1, 6.9, 0.28, { fab: 'stripes', c: '#c8553d', c2: '#b84a34', n: 6 }, 0, WY1 + 0.9 - 3.45, -7.48, scene, 0.1); m.userData.s = s; return m; });
function curtains(k) { for (const m of CURT) { const w = lerp(1.5, 5.7, k); m.scale.x = w; m.position.x = WXC + m.userData.s * (6.2 - w / 2); } }   // k: 0 open .. 1 closed
// the back wall of the living room, so shots through the window never see the sky behind the kids
{ const wallp = { fab: 'stripes', c: '#7fa79b', c2: '#76a094', n: 1, ratio: 0.5 }, wains = { fab: 'planks', c: '#efe6d2', bump: 1.2 };
  box(30.6, 23, 0.6, wallp, 401, 11.5, 14.6); box(30.6, 3.2, 0.2, wains, 401, 1.6, 14.2); box(30.6, 0.25, 0.3, WHITE, 401, 3.3, 14.15);
  for (const [x, y, w, h, c] of [[394, 8.4, 3.2, 2.4, '#ffd9a0'], [408, 8.8, 2.6, 3.2, '#a8d8ea']]) { box(w + 0.4, h + 0.4, 0.2, DARKWOOD, x, y, 14.15); box(w, h, 0.1, c, x, y, 14.0); }
  box(5, 7, 1.4, DARKWOOD, 401, 3.5, 13.4); for (const y of [2.2, 4.4, 6.6]) box(4.6, 0.2, 1.2, WOOD, 401, y, 13.3); const r = rng(9); for (let i = 0; i < 14; i++) { const sh = [2.3, 4.5][i % 2], h = 1.2 + r() * 0.6; box(0.3, h, 0.9, ['#c0392b', '#2a74f0', '#ffd43b', '#2f9d55', '#8f5bff'][i % 5], 399.2 + (i >> 1) * 0.55, sh + h / 2 + 0.01, 13.25); } }
const MZ = -5.1, MX = WXC + 2.45, ZX = WXC - 2.45;                                // where Milo and Zara sit, facing the window
const POUFS = [MX, ZX].map((x, i) => { const g = new THREE.Group(); scene.add(g); g.add(at(rbox(2.6, 0.52, 1.7, { fab: 'knit', c: i ? '#b06ad9' : '#d9a441' }, 0.2), 0, 0.26, 0)); g.position.set(x, 0, -4.28); return g; });
const BAGS = new THREE.Group(); scene.add(BAGS);
for (const [x, c, c2] of [[MX + 0.2, '#2a74f0', '#7fb2ff'], [ZX - 0.2, '#8f5bff', '#d3bfff']]) { BAGS.add(at(rbox(2.5, 0.28, 5.2, { fab: 'fleece', c }, 0.12), x, 0.14, 0.2), at(rbox(2.3, 0.32, 1.1, { fab: 'fleece', c: c2 }, 0.14), x, 0.3, 2.3)); }
{ const r = rng(12); for (let i = 0; i < 9; i++) { const w = at(rbox(0.5, 0.06, 0.26, ['#ffd43b', '#ff5d8f', '#2bb5a6', '#ff8a1f'][i % 4], 0.03), WXC - 5 + r() * 10, 0.07, -2.2 + r() * 5.5, 0, r() * 3, 0); w.castShadow = false; BAGS.add(w); } }
// knitting for Grandma
const KNIT = new THREE.Group(); gran.body.add(KNIT); { const Y = { fab: 'knit', c: '#ff6f91' }; KNIT.add(at(rbox(1.0, 0.1, 1.3, Y, 0.04), 0, 0.57, 0.98), at(rbox(1.0, 1.15, 0.1, Y, 0.04), 0, 0.04, 1.66));
  const n1 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), -0.5, -0.9, 0.2, 0.3, 0, 0.6), n2 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), 0.5, -0.9, 0.2, 0.3, 0, -0.6); gran.aR.el.add(n1); gran.aL.el.add(n2); KNIT.userData.n = [n1, n2]; }
// the wall clock (hands set per shot): h, m in hours / minutes
function clock(h, m = 0) { CLK.m.rotation.z = -m / 60 * TAU; CLK.h.rotation.z = -((h % 12) + m / 60) / 12 * TAU; }

// ---------- pumpkins: a ribbed squash with a stem; the face is painted into its colour and glow maps, feature by feature ----------
const PUMP_GEO = (() => { const W0 = 72, H0 = 40, g = new THREE.SphereGeometry(1, W0, H0), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const ph = Math.atan2(v.z, -v.x), s = Math.hypot(v.x, v.z), rib = Math.sqrt(0.5 + 0.5 * Math.cos(10 * (ph - PI / 2)));
    const r = 0.93 + 0.07 * rib; v.x *= r; v.z *= r; v.y = v.y * 0.78 - Math.sign(v.y) * 0.16 * Math.exp(-(s * s) / 0.04); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const n = g.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let row = 0; row <= H0; row++) { const i0 = row * (W0 + 1), i1 = i0 + W0; a.fromBufferAttribute(n, i0); b.fromBufferAttribute(n, i1); a.add(b).normalize(); n.setXYZ(i0, a.x, a.y, a.z); n.setXYZ(i1, a.x, a.y, a.z); }
  return g; })();
const PBASE = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), r = rng(31);
  g.fillStyle = '#f07c16'; g.fillRect(0, 0, 1024, 512);
  for (let k = 0; k <= 10; k++) { const x = (k / 10 + 0.025) * 1024 + 0.0 * 1024; const gr = g.createLinearGradient(x - 40, 0, x + 40, 0); gr.addColorStop(0, 'rgba(150,50,0,0)'); gr.addColorStop(0.5, 'rgba(150,50,0,0.45)'); gr.addColorStop(1, 'rgba(150,50,0,0)'); g.fillStyle = gr; g.fillRect(x - 40, 0, 80, 512); }
  for (let k = 0; k < 10; k++) { const x = (k / 10 + 0.075) * 1024; const gr = g.createLinearGradient(x - 30, 0, x + 30, 0); gr.addColorStop(0, 'rgba(255,190,90,0)'); gr.addColorStop(0.5, 'rgba(255,190,90,0.22)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(x - 30, 0, 60, 512); }
  const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, 'rgba(90,60,0,0.35)'); v.addColorStop(0.12, 'rgba(90,60,0,0)'); v.addColorStop(0.85, 'rgba(90,30,0,0)'); v.addColorStop(1, 'rgba(90,30,0,0.4)'); g.fillStyle = v; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 2500; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,220,150,0.12)' : 'rgba(120,40,0,0.12)'; g.fillRect(r() * 1024, r() * 512, 2, 3 + r() * 5); }
  return c; })();
// each face: groups of shapes, carved in order. Shapes are drawn around (x, y) in a 300 x 260 box around the front of the pumpkin
const circ = (r) => (g) => g.arc(0, 0, r, 0, TAU), ell = (rx, ry, a = 0) => (g) => g.ellipse(0, 0, rx, ry, a, 0, TAU);
const cres = (w, d1, d2) => (g) => { g.moveTo(-w, 0); g.quadraticCurveTo(0, d1, w, 0); g.quadraticCurveTo(0, d2, -w, 0); };
const poly = (...pts) => (g) => { g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); };
const FACES = {
  plain: [],
  classic: [[{ x: -60, y: -40, d: poly(0, -32, 32, 24, -32, 24) }, { x: 60, y: -40, d: poly(0, -32, 32, 24, -32, 24) }], [{ x: 0, y: 8, d: poly(0, -18, 20, 16, -20, 16) }], [{ x: 0, y: 56, d: poly(-100, -14, -60, 10, -30, -6, 0, 14, 30, -6, 60, 10, 100, -14, 70, 30, -70, 30) }]],
  mochi: [[{ x: -62, y: -50, d: circ(28) }, { x: 62, y: -50, d: circ(28) }],
    [{ x: 0, y: 14, d: cres(138, 150, 46), teeth: (g) => { for (const x of [-98, -60, -22, 16, 54, 92]) g.fillRect(x - 12, 0, 24, 30); for (const x of [-80, -41, -3, 35, 73]) g.fillRect(x - 12, 52, 24, 40); } }]],
  mom: [[{ x: -60, y: -44, d: cres(34, -44, -12) }, { x: 60, y: -44, d: cres(34, -44, -12) }], [{ x: 0, y: -78, d: poly(-5, -20, 5, -20, 4, 20, -4, 20) }],
    [{ x: 0, y: 42, d: cres(66, 70, 28) }]],
  milo: [[{ x: -60, y: -56, d: ell(20, 28) }, { x: 60, y: -56, d: ell(20, 28) }], [{ x: 0, y: 64, d: (g) => { g.moveTo(-84, 0); g.quadraticCurveTo(0, 52, 96, -34); g.quadraticCurveTo(0, 18, -84, 0); } }],
    [{ x: 0, y: 8, d: poly(0, -40, 40, 30, -40, 30) }]],
  theo: [[{ x: -58, y: -40, d: ell(20, 26) }, { x: 58, y: -46, d: ell(20, 28) }],
    [[-104, 4], [-84, 18], [-110, 24], [-90, -8], [-70, 6], [104, 2], [84, 16], [110, 22], [90, -10], [70, 4]].map(([x, y]) => ({ x, y, d: circ(5.5) })),
    [{ x: -58, y: -84, d: poly(-30, -5, 30, -5, 30, 5, -30, 5) }, { x: 60, y: -104, d: poly(-32, 8, 26, -16, 30, -6, -28, 18) }],
    [{ x: 0, y: 46, d: cres(96, 120, 34), teeth: (g) => { for (const x of [-66, -38, -10, 46]) g.fillRect(x - 11, 0, 22, 26); } }]],
  stache: [[{ x: -60, y: -52, d: circ(22) }, { x: 60, y: -52, d: circ(22) }], [{ x: -40, y: 22, d: ell(46, 17, -0.25) }, { x: 40, y: 22, d: ell(46, 17, 0.25) }], [{ x: 0, y: 74, d: ell(22, 12) }]],
  granny: [[{ x: -60, y: -40, d: circ(36), island: 25 }, { x: 60, y: -40, d: circ(36), island: 25 }, { x: 0, y: -44, d: poly(-26, -5, 26, -5, 26, 5, -26, 5) }],
    [{ x: -60, y: -40, d: circ(9) }, { x: 60, y: -40, d: circ(9) }], [{ x: 0, y: 50, d: cres(62, 66, 24) }]],
};
function drawPumpkin(g, emi, kind, ks, fade) {
  if (emi) { g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512); } else g.drawImage(PBASE, 0, 0);
  const groups = FACES[kind] || []; const skin = emi ? '#000' : '#e47414';
  groups.forEach((grp, gi) => { const k = smooth(ks ? (ks[gi] ?? 1) : 1); if (k <= 0.001) return;
    for (const sh of grp) { g.save(); g.translate(256 + sh.x, 250 + sh.y); g.scale(k, k); g.globalAlpha = 1 - fade;
      g.beginPath(); sh.d(g); if (!emi) { g.strokeStyle = '#ffd59a'; g.lineWidth = 9; g.lineJoin = 'round'; g.stroke(); } g.fillStyle = emi ? '#fff' : '#6a3008'; g.fill();
      if (sh.teeth || sh.island) { g.save(); g.beginPath(); sh.d(g); g.clip(); g.fillStyle = skin; if (sh.teeth) sh.teeth(g); if (sh.island) { g.beginPath(); g.arc(0, 0, sh.island, 0, TAU); g.fill(); }
        if (!emi) { g.strokeStyle = '#ffd59a'; g.lineWidth = 4; if (sh.island) { g.beginPath(); g.arc(0, 0, sh.island, 0, TAU); g.stroke(); } } g.restore(); }
      g.restore(); } }); }
const PUMPKINS = [];
function mkPumpkin(sc = 1) {
  const mk = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; return c; }, cm = mk(), ce = mk();
  const tm = new THREE.CanvasTexture(cm); tm.colorSpace = THREE.SRGBColorSpace; tm.anisotropy = 8; const te = new THREE.CanvasTexture(ce); te.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ map: tm, emissiveMap: te, emissive: '#ffa020', emissiveIntensity: 0, roughness: 0.55, bumpMap: tm, bumpScale: 0.6 });
  const g = new THREE.Group(); g.scale.setScalar(sc); scene.add(g); const body = new THREE.Mesh(PUMP_GEO, mat); body.castShadow = body.receiveShadow = true; g.add(body);
  const stem = cyl(0.12, 0.5, M('#5f6b2a', { roughness: 0.8 }), 0, 0.82, 0, g, 10, 0.17); stem.rotation.z = 0.25; stem.position.x = -0.06;
  let key = '';
  const P = { g, body, mat, glow: 0, set(kind, ks = null, glow = 0, fade = 0) { P.glow = glow; const k2 = kind + '|' + (ks ? ks.map(v => v.toFixed(3)).join(',') : '') + '|' + fade.toFixed(3);
    if (k2 !== key) { key = k2; drawPumpkin(cm.getContext('2d'), false, kind, ks, fade); drawPumpkin(ce.getContext('2d'), true, kind, ks, fade); tm.needsUpdate = true; te.needsUpdate = true; }
    mat.emissiveIntensity = glow * 0.42 * (0.88 + 0.12 * Math.sin(_T * 13.1) * Math.sin(_T * 7.7 + 1)); } };
  P.set('plain'); PUMPKINS.push(P); return P;
}
const PW = mkPumpkin(1.3);                                                       // our pumpkin on the window shelf
const PWPOS = [WXC, 4.28, -10.4];
const PT = [mkPumpkin(1), mkPumpkin(1), mkPumpkin(1)];                             // porch pumpkins in the town (mailman, Grandma, ours)
const PLIGHT = new THREE.PointLight('#ffa040', 0, 16, 1.6); scene.add(PLIGHT);
// the little curl of orange that peels off first
const PEEL = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.075, 8, 20, PI * 1.6), M('#f07c16', { roughness: 0.5 })); PEEL.castShadow = true; scene.add(PEEL);
// snoring z's over Zara's head
const ZZ = [0, 1, 2].map(i => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { g.font = '900 110px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#1b2450'; g.strokeText('z', 64, 60); g.fillStyle = '#e8eeff'; g.fillText('z', 64, 60); }), transparent: true, depthWrite: false })); scene.add(sp); return sp; });
function snore(c, t) { const h = new THREE.Vector3(); c.neck.getWorldPosition(h); ZZ.forEach((z, i) => { const u = ((t * 0.55 + i / 3) % 1); z.visible = true; z.position.set(h.x + 0.9 + u * 1.2, h.y + 2.4 + u * 2.4, h.z + 0.3); z.scale.setScalar(0.5 + u * 0.7); z.material.opacity = Math.sin(u * PI); }); }

// ---------- the street outside Milo's window: three houses across the road, the middle one empty ----------
scene.traverse(m => { if (m.isMesh && m.material === OUTM) m.visible = false; });
const DARKWIN = M('#2b3346', { roughness: 0.2 }), EMPTY = {};
{ const X = 391.5; box(200, 0.3, 90, TX.grass, 400, -0.4, -62); box(40, 0.3, 8.3, TX.grass, 418.5, -0.4, -12.85); box(8, 0.3, 8.3, TX.grass, 380.5, -0.4, -12.85);
  box(200, 0.3, 4.6, TX.walk, 400, -0.1, -19.1); box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -21.7); box(200, 0.12, 12, TX.asphalt, 400, -0.2, -28); for (let x = 303.5; x < 500; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, -0.13, -28).castShadow = false;
  for (const z of [-22.6, -33.4]) box(200, 0.02, 0.25, '#f1f1f1', 400, -0.13, z).castShadow = false;
  box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -34.3); box(200, 0.3, 4.2, TX.walk, 400, -0.1, -36.7); mailbox(X + 5.2, -18.2, '#ff8a1f'); lamp(X + 26, -20.4); lamp(X - 12, -20.4);
  for (const [hx, wall, roof, door, empty] of [[X - 21, '#e9d8a6', '#5b4a8a', '#3f7d5a'], [WXC, '#c9d3dc', '#4a5568', '#8d93a8', true], [X + 44, '#d9c2ef', '#7443e0', '#ffd43b']]) { const g = new THREE.Group(); g.position.set(hx, 0, -52); scene.add(g);
    box(18, 10, 12, { fab: 'planks', c: wall, bump: 1.5 }, 0, 5, 0, g); for (const s of [-1, 1]) { const r = box(12, 0.5, 14, { fab: 'roof', c: roof, bump: 2.2 }, s * 5, 12.9, 0, g); r.rotation.z = -s * 0.6; }
    { const sh = new THREE.Shape(); sh.moveTo(-9.2, 10); sh.lineTo(9.2, 10); sh.lineTo(0, 16.3); sh.closePath(); const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false }), M(wall, { roughness: 0.9 })); gb.position.z = -6; gb.castShadow = gb.receiveShadow = true; g.add(gb); }
    box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 3.2, 6.1, g);
    if (!empty) { const sg = sign('HAPPY\nHALLOWEEN', 2.3, 1.5); sg.position.set(0, 4.7, 6.32); g.add(sg); }
    for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, empty ? DARKWIN : WIN, s * 5.4, 5.6, 6.18, g); }
    if (empty) { for (const s of [-1, 1]) { const b = box(2.6, 0.3, 0.1, '#8a6f4d', s * 5.4, 5.6, 6.32, g); b.rotation.z = s * 0.5; } EMPTY.g = g; }
    else for (const s of [-1, 1]) { const pk = mkPumpkin(0.75); put(pk.g, hx + s * 2.6, 0.33, -45.2); pk.set(s > 0 ? 'stache' : 'classic', null, 0); pk.g.userData.town = true; } }
  for (const [x, z, s] of [[X - 34, -44, 1.3], [X - 4, -47, 1.2], [X + 28, -45, 1.3], [X + 58, -46, 1.2], [X - 10, -70, 1.5], [X + 26, -72, 1.4], [X + 60, -68, 1.5]]) tree(x, z, s);
  const r = rng(51); for (let i = 0; i < 46; i++) pine(X - 110 + i * 5 + r() * 2, -84 - r() * 16, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
// the yard sign in front of the empty house: FOR SALE, and SOLD once the van has come
const SALE = new THREE.Group(); SALE.position.set(WXC - 5.8, -0.25, -42.2); scene.add(SALE); box(0.22, 4.2, 0.22, '#f4f1e8', -1.3, 2.1, 0, SALE); box(0.22, 4.2, 0.22, '#f4f1e8', 1.3, 2.1, 0, SALE); box(2.9, 0.2, 0.22, '#f4f1e8', 0, 4.1, 0, SALE);
const SALE1 = sign('FOR\nSALE', 2.4, 1.6, { fg: '#c81e1e' }), SALE2 = sign('SOLD!', 2.4, 1.6, { fg: '#2f9d55', border: '#2f9d55' }); for (const s of [SALE1, SALE2]) { s.position.set(0, 2.9, 0.1); SALE.add(s); }

// ---------- the moving van (drives along the road outside the window; x = its back end) ----------
const VAN = new THREE.Group(); scene.add(VAN); const VDOOR = new THREE.Group(); const VIN = new THREE.Group();
{ const WH = M('#f4f4f4', { roughness: 0.45 }), BL = '#2a74f0', V = VAN, FL = 1.7;
  box(9, 0.3, 6, '#8d93a8', 4.5, FL - 0.15, 0, V); box(9, 0.3, 6.2, WH, 4.5, FL + 6.7, 0, V); for (const s of [-1, 1]) box(8.95, 6.7, 0.3, WH, 4.475, FL + 3.35, s * 2.85, V); box(0.4, 6.7, 6, WH, 8.8, FL + 3.35, 0, V);
  for (const s of [-1, 1]) { box(8.6, 0.7, 0.06, BL, 4.5, FL + 1.0, s * 3.03, V); const l = label('MOVING DAY', 7.6, 1.5, { bg: '#f4f4f4', fg: '#2a74f0' }); l.position.set(4.5, FL + 4.2, s * 3.04); l.rotation.y = s > 0 ? 0 : PI; V.add(l); }
  for (const s of [-1, 1]) box(0.3, 6.9, 0.36, '#c9cbd2', 0.15, FL + 3.35, s * 2.86, V); box(0.3, 0.4, 6, '#c9cbd2', 0.15, FL + 6.6, 0, V); box(0.4, 0.3, 6.2, '#3a3d4d', -0.1, FL - 0.35, 0, V);   // rear frame and bumper
  for (const s of [-1, 1]) rb(0.16, 0.5, 0.7, M('#ff3b3b', { emissive: '#ff2020', emissiveIntensity: 0.6 }), -0.02, FL + 0.6, s * 2.5, V, 0.05);
  rb(3.6, 4.6, 5.8, WH, 10.7, FL + 1.7, 0, V, 0.35); rb(3.0, 1.8, 5.84, M('#1b2232', { roughness: 0.15, metalness: 0.3 }), 11.2, FL + 2.9, 0, V, 0.2); box(0.3, 1.4, 6.2, '#3a3d4d', 12.55, FL - 0.2, 0, V);
  for (const s of [-1, 1]) rb(0.14, 0.6, 1.0, M('#fff6c8', { emissive: '#fff0a0', emissiveIntensity: 0.8 }), 12.5, FL + 0.6, s * 2.2, V, 0.05);
  V.userData.wheels = []; for (const x of [1.8, 3.6, 10.6]) for (const s of [-1, 1]) { const w = cyl(1.0, 0.8, '#1b1b22', x, 1.0, s * 2.7, V, 20); w.rotation.x = PI / 2; const hub = cyl(0.45, 0.84, '#b9bcc6', x, 1.0, s * 2.7, V, 14); hub.rotation.x = PI / 2; V.userData.wheels.push(w, hub); }
  // the roll-up door: slats that slide up into the roof
  VDOOR.position.set(0.2, FL, 0); V.add(VDOOR); for (let i = 0; i < 8; i++) box(0.16, 0.8, 5.5, i % 2 ? '#e6e7ea' : '#f4f4f4', 0, 0.42 + i * 0.82, 0, VDOOR); box(0.2, 0.18, 1.2, '#8d93a8', -0.05, 0.4, 0, VDOOR);
  // inside: boxes, a floor lamp, a bike
  V.add(VIN); const CB = { fab: 'fleece', c: '#c9945a', bump: 0.8 }, tape = '#e8d3a8';
  for (const [x, y, z, w, h, d] of [[3.2, 0, -1.4, 2.2, 1.8, 2.0], [3.4, 1.8, -1.3, 1.8, 1.5, 1.8], [5.6, 0, -1.6, 2.4, 2.2, 2.2], [5.7, 2.2, -1.5, 2.0, 1.6, 1.8], [7.4, 0, 0.6, 2.2, 2.4, 3.6], [7.5, 2.4, 0.9, 1.6, 1.3, 1.6]]) {
    VIN.add(at(rbox(w, h, d, CB, 0.06), x, FL + y + h / 2, z), at(rbox(w + 0.02, 0.06, 0.3, tape, 0.02), x, FL + y + h + 0.01, z)); }
  { const L0 = new THREE.Group(); L0.position.set(1.5, FL, -1.6); VIN.add(L0); cyl(0.45, 0.12, '#3a3d4d', 0, 0.06, 0, L0, 14); cyl(0.07, 4.2, '#3a3d4d', 0, 2.2, 0, L0, 8); cyl(0.5, 0.9, M('#fff0c8', { emissive: '#ffd98a', emissiveIntensity: 0.3 }), 0, 4.5, 0, L0, 16, 0.85); }
  { const B = new THREE.Group(); B.position.set(4.6, FL, 1.2); B.rotation.y = 0.9; VIN.add(B); const red = M('#e03131', { roughness: 0.35, metalness: 0.2 });
    for (const x of [-0.95, 0.95]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.1, 10, 28), M('#1b1b22')); t.position.set(x, 0.72, 0); B.add(t); }
    const bar = (x0, y0, x1, y1, r = 0.06) => { const l = Math.hypot(x1 - x0, y1 - y0), m = cyl(r, l, red, (x0 + x1) / 2, (y0 + y1) / 2, 0, B, 8); m.rotation.z = Math.atan2(x0 - x1, y1 - y0); };
    bar(-0.95, 0.72, 0, 0.72); bar(0, 0.72, -0.3, 1.55); bar(-0.3, 1.55, 0.75, 1.5); bar(0.75, 1.5, 0, 0.72); bar(0.95, 0.72, 0.8, 1.75); bar(-0.95, 0.72, -0.3, 1.55); box(0.5, 0.1, 0.24, '#1b1b22', -0.35, 1.68, 0, B); box(0.1, 0.1, 0.9, '#2b2d42', 0.8, 1.8, 0, B); }
}
const VLIGHT = new THREE.PointLight('#fff2d8', 0, 14, 1.2); VLIGHT.position.set(4, 6.4, 0); VAN.add(VLIGHT);
function van(x, z, open = 0, spin = 0) { VAN.visible = true; VLIGHT.intensity = 14 * open; VAN.position.set(x, -0.14, z); VAN.rotation.set(0, 0, 0); VDOOR.position.y = 1.7 + open * 6.5; VDOOR.scale.y = 1 - 0.9 * open; VAN.userData.wheels.forEach(w => w.rotation.y = spin); }

// ---------- moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.nightin = { ...MOODS.night, hs: '#7d8fd8', hg: '#2a2438', hi: 1.0, sc: '#9db8ff', si: 0.8, ex: 1.08 }; CLOUDCOL.nightin = CLOUDCOL.night;
MOODS.morning = { ...MOODS.day, sky: skyTex([[0, '#3f7fe0'], [0.55, '#9fd0f8'], [0.9, '#ffe7c4'], [1, '#fff3dc']]), fog: '#e4eef8', sc: '#fff0d0', si: 3.2 }; CLOUDCOL.morning = CLOUDCOL.day;
MOODS.morningin = { ...MOODS.morning, hs: '#ffeed8', hi: 2.1, ex: 1.04 }; CLOUDCOL.morningin = CLOUDCOL.day;
MOODS.duskt = { ...MOODS.dusk, hi: 1.5, si: 2.4 }; CLOUDCOL.duskt = CLOUDCOL.dusk;
function md(name, glowLamp = 0) { mood(name); lampLight.intensity = name === 'nightin' ? 38 : 0; }
const DYNP = [...POUFS, BAGS, CURT[0], CURT[1], ...PUMPKINS.map(p => p.g), PEEL, VAN, SALE];
[mail, gran, milo, zara, mochi, mom, theo].forEach(registerColliders);
function oreset() { curtains(0); POUFS.forEach(p => p.visible = false); BAGS.visible = false; KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); clock(9, 0);
  PUMPKINS.forEach(p => { if (!p.g.userData.town) p.g.visible = false; p.g.rotation.set(0, 0, 0); }); PW.g.position.set(...PWPOS); PLIGHT.intensity = 0; PEEL.visible = false; ZZ.forEach(z => z.visible = false);
  VAN.visible = false; SALE1.visible = true; SALE2.visible = false; WIN.emissiveIntensity = WIN.emissiveIntensity; }
