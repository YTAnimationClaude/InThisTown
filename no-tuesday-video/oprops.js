// ====================== THERE IS NO TUESDAY: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const GLOW = (c0 = 'rgba(255,255,240,1)', c1 = 'rgba(255,220,120,0.55)') => new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, c0); r.addColorStop(0.22, c0); r.addColorStop(0.4, c1); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false });
const noHit = (m) => { m.traverse(o => { o.userData.noCollide = true; }); return m; };
// handwriting: the house writes in a neat old italic, the kids in a round print
for (const [f, fam, st, wt] of [['nunito-latin-600-italic', 'Ink', 'italic', '600'], ['nunito-latin-700-normal', 'Kid', 'normal', '700']]) { const ff = new FontFace(fam, `url(node_modules/@fontsource/nunito/files/${f}.woff2)`, { style: st, weight: wt }); await ff.load(); document.fonts.add(ff); }

// ---------- Milo's living room: door frames that cover the wall edges, the window, curtains ----------
for (const s of [-1, 1]) box(0.7, 9.9, 1.0, WHITE, 391.5 + s * 2.6, 4.95, -8.1); box(6.0, 0.8, 1.0, WHITE, 391.5, 9.75, -8.1);
inDoor.position.x = 389.3; inDoor.scale.x = 4.4 / 4.8;
const WX0 = 398.5, WX1 = 409.5, WY0 = 3.3, WY1 = 9.3, WXC = 404;
for (const x of [WX0, WX1]) box(0.6, WY1 - WY0 + 0.6, 1.3, WHITE, x, (WY0 + WY1) / 2, -8.35); box(WX1 - WX0 + 1.4, 0.5, 1.7, WHITE, WXC, WY0 - 0.05, -8.3); box(WX1 - WX0 + 1.0, 0.6, 1.3, WHITE, WXC, WY1 + 0.1, -8.35);
{ const CL = { fab: 'planks', c: '#f6e7c8', bump: 1.5 }; const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.2, CL, (xa + xb) / 2, (ya + yb) / 2, -8.74);
  seg(394.4, WX0, -0.2, 23.4); seg(WX0, WX1, -0.2, WY0); seg(WX0, WX1, WY1, 23.4); seg(WX1, 420, -0.2, 23.4); seg(380, 388.6, -0.2, 23.4); seg(388.6, 394.4, 10.2, 23.4);
  const rf = box(44, 0.5, 6.6, { fab: 'roof', c: '#3f66b8', bump: 2.2 }, 400, 24.6, -11.9); rf.rotation.x = -0.45;
  box(WX1 - WX0 + 0.4, 0.6, 0.8, DARKWOOD, WXC, WY0 - 0.9, -9.2); for (let k = 0; k < 18; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), M(['#ff5d8f', '#ffd43b', '#ffffff'][k % 3])); b.position.set(WX0 + 0.5 + k * 0.6, WY0 - 0.5, -9.25); scene.add(b); } }
const BIRDH = new THREE.Group(); BIRDH.position.set(WXC + 9.5, 0, -13.2); scene.add(BIRDH); cyl(0.14, 5.2, '#5a3a22', 0, 2.35, 0, BIRDH, 8); box(1.5, 1.3, 1.3, { fab: 'planks', c: '#3f8fd6', bump: 1.2 }, 0, 5.6, 0, BIRDH);
for (const s of [-1, 1]) { const r = box(1.25, 0.16, 1.7, '#c0392b', s * 0.47, 6.55, 0, BIRDH); r.rotation.z = -s * 0.7; } { const h = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: '#15151c' })); h.rotation.y = PI; h.position.set(0, 5.75, -0.66); BIRDH.add(h); cyl(0.05, 0.5, '#5a3a22', 0, 5.2, -0.85, BIRDH, 6).rotation.x = PI / 2; }
const ROD = cyl(0.12, 13.4, '#5a3a22', WXC, WY1 + 1.0, -7.5, scene, 10); ROD.rotation.z = PI / 2;
const CURT = [-1, 1].map(s => { const m = rb(1, 6.9, 0.28, { fab: 'stripes', c: '#c8553d', c2: '#b84a34', n: 6 }, 0, WY1 + 0.9 - 3.45, -7.48, scene, 0.1); m.userData.s = s; return m; });
function curtains(k) { for (const m of CURT) { const w = lerp(1.5, 5.7, k); m.scale.x = w; m.position.x = WXC + m.userData.s * (6.2 - w / 2); } }   // k: 0 open .. 1 closed
// ---------- the street outside the living-room window ----------
scene.traverse(m => { if (m.isMesh && m.material === OUTM) m.visible = false; });
{ const X = 391.5; box(200, 0.3, 90, TX.grass, 400, -0.4, -62); box(40, 0.3, 8.3, TX.grass, 418.5, -0.4, -12.85); box(8, 0.3, 8.3, TX.grass, 380.5, -0.4, -12.85);
  box(200, 0.3, 4.6, TX.walk, 400, -0.1, -19.1); box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -21.7); box(200, 0.12, 12, TX.asphalt, 400, -0.2, -28); for (let x = 303.5; x < 500; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, -0.13, -28).castShadow = false;
  for (const z of [-22.6, -33.4]) box(200, 0.02, 0.25, '#f1f1f1', 400, -0.13, z).castShadow = false;
  box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -34.3); box(200, 0.3, 4.2, TX.walk, 400, -0.1, -36.7); mailbox(X + 5.2, -18.2, '#ff8a1f'); lamp(X + 26, -20.4); lamp(X - 12, -20.4);
  for (const [hx, wall, roof, door] of [[X - 21, '#e9d8a6', '#5b4a8a', '#3f7d5a'], [X + 12.5, '#9fc5e8', '#4a5568', '#f4f1e8'], [X + 44, '#d9c2ef', '#7443e0', '#ffd43b']]) { const g = new THREE.Group(); g.position.set(hx, 0, -52); scene.add(g);
    box(18, 10, 12, { fab: 'planks', c: wall, bump: 1.5 }, 0, 5, 0, g); for (const s of [-1, 1]) { const r = box(12, 0.5, 14, { fab: 'roof', c: roof, bump: 2.2 }, s * 5, 12.9, 0, g); r.rotation.z = -s * 0.6; }
    { const sh = new THREE.Shape(); sh.moveTo(-9.2, 10); sh.lineTo(9.2, 10); sh.lineTo(0, 16.3); sh.closePath(); const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false }), M(wall, { roughness: 0.9 })); gb.position.z = -6; gb.castShadow = gb.receiveShadow = true; g.add(gb); }
    box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 3.2, 6.1, g); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 1.2, 3.1, 6.35, g, 0.12);
    for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, WIN, s * 5.4, 5.6, 6.18, g); } }
  for (const [x, z, s] of [[X - 34, -44, 1.3], [X - 4, -47, 1.2], [X + 28, -45, 1.3], [X + 58, -46, 1.2], [X - 10, -70, 1.5], [X + 26, -72, 1.4], [X + 60, -68, 1.5]]) tree(x, z, s);
  const r = rng(51); for (let i = 0; i < 46; i++) pine(X - 110 + i * 5 + r() * 2, -84 - r() * 16, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
const SUNM = GLOW(); const SUN1 = new THREE.Sprite(SUNM); SUN1.scale.setScalar(34); SUN1.position.set(431, 47, -160); scene.add(SUN1);

// ---------- paper: envelopes and letters, drawn on canvas ----------
const INK = '#1d2a5a', OLD = '#f1e2bd', PENCIL = '#3b3d48';
function agedPaper(g, W, H, base = OLD) { g.fillStyle = base; g.fillRect(0, 0, W, H); const r = rng(W + H); for (let i = 0; i < 18; i++) { const x = r() * W, y = r() * H, s = 20 + r() * 70, gr = g.createRadialGradient(x, y, 2, x, y, s); gr.addColorStop(0, 'rgba(150,110,50,0.12)'); gr.addColorStop(1, 'rgba(150,110,50,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, 2 * s, 2 * s); }
  const e = g.createLinearGradient(0, 0, W, 0); e.addColorStop(0, 'rgba(120,80,30,0.18)'); e.addColorStop(0.08, 'rgba(120,80,30,0)'); e.addColorStop(0.92, 'rgba(120,80,30,0)'); e.addColorStop(1, 'rgba(120,80,30,0.18)'); g.fillStyle = e; g.fillRect(0, 0, W, H); }
function writeLines(g, lines, x, y, lh, font, color, o = {}) { g.font = font; g.fillStyle = color; g.textBaseline = 'alphabetic'; g.textAlign = o.align || 'left'; const r = rng(lines.length * 17 + 3);
  lines.forEach((l, i) => { if (!o.wobble) { g.fillText(l, x + (o.indent && o.indent[i] || 0), y + i * lh); return; } let cx = x + (o.indent && o.indent[i] || 0); for (const ch of l) { g.save(); g.translate(cx, y + i * lh + (r() - 0.5) * o.wobble); g.rotate((r() - 0.5) * 0.12); g.fillText(ch, 0, 0); g.restore(); cx += g.measureText(ch).width * 1.02; } }); }
// an envelope: one thin box, the address on its front face, the flap on the back
function mkEnv(draw, o = {}) { const paper = o.paper || '#fffdf2';
  const front = canvasTex(512, 332, (g, W, H) => { if (o.aged) agedPaper(g, W, H, paper); else { g.fillStyle = paper; g.fillRect(0, 0, W, H); } g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
    if (o.stamp !== false) { g.fillStyle = o.stampC || '#e03131'; g.fillRect(W - 112, 24, 82, 96); g.strokeStyle = '#fffdf2'; g.lineWidth = 5; g.setLineDash([6, 5]); g.strokeRect(W - 108, 28, 74, 88); g.setLineDash([]); g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(W - 71, 72, 18, 0, 7); g.fill(); } draw(g, W, H); });
  const back = canvasTex(256, 166, (g, W, H) => { if (o.aged) agedPaper(g, W, H, paper); else { g.fillStyle = paper; g.fillRect(0, 0, W, H); } g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(4, 4); g.lineTo(W / 2, H * 0.62); g.lineTo(W - 4, 4); g.stroke();
    if (o.seal) { g.fillStyle = '#a3262e'; g.beginPath(); g.arc(W / 2, H * 0.6, 22, 0, 7); g.fill(); g.fillStyle = '#c9414a'; g.font = '900 22px Cap'; g.textAlign = 'center'; g.fillText('13', W / 2, H * 0.6 + 8); } });
  const side = M(paper, { roughness: 0.85 }); const m = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.84, 0.03), [side, side, side, side, new THREE.MeshStandardMaterial({ map: front, roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: back, roughness: 0.8 })]);
  m.castShadow = true; m.receiveShadow = true; const g = new THREE.Group(); g.add(m); g.visible = false; scene.add(g); return noHit(g); }
const addr = (lines, font = 'italic 600 54px Ink', col = INK, y0 = 160, lh = 62) => (g) => writeLines(g, lines, 70, y0, lh, font, col);
const ENV_TOWN = mkEnv(addr(['Number 9', 'Our Street']));                                                     // the letter the mailman carries on Wednesday

// ---------- Number 13 is the town's duck pond: a mown lot, a pond with a stone rim, reeds, lily pads, a bench facing the water ----------
{ const t = canvasTex(256, 256, (g) => { g.fillStyle = '#4cb253'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(25,95,35,0.2)'; g.fillRect(0, 0, 128, 256); const r = rng(9); for (let i = 0; i < 5000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(210,255,170,0.18)' : 'rgba(0,60,15,0.18)'; g.fillRect(r() * 256, r() * 256, 2, 4); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); const m = new THREE.Mesh(new THREE.BoxGeometry(24, 0.16, 23.25), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.position.set(0, 0, -22.375); m.receiveShadow = true; scene.add(m); }
const PX = 0, PZ = -24.5, PRX = 8.0, PRZ = 5.2, WATERY = 0.16;                                     // pond centre and radii
{ const wt = canvasTex(512, 512, (g) => { const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, '#2f7fc4'); gr.addColorStop(0.75, '#3a93d4'); gr.addColorStop(1, '#5fb0d8'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    const r = rng(12); g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = 60 + r() * 392, y = 60 + r() * 392, w = 20 + r() * 50; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y - 6, x + w / 2, y); g.stroke(); } });
  const w = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.12, metalness: 0.15 })); w.rotation.x = -PI / 2; w.scale.set(PRX, PRZ, 1); w.position.set(PX, WATERY, PZ); w.receiveShadow = true; scene.add(w);
  const bank = new THREE.Mesh(new THREE.CircleGeometry(1, 72), M('#6b5a3a', { roughness: 1 })); bank.rotation.x = -PI / 2; bank.scale.set(PRX + 0.9, PRZ + 0.9, 1); bank.position.set(PX, 0.1, PZ); bank.receiveShadow = true; scene.add(bank);
  const r = rng(17); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + r() * 0.05; const s = 0.8 + r() * 0.4; const st = rb(1.3 * s, 0.55 * s, 0.95 * s, M(['#9aa3b5', '#b3b9c6', '#8a919f'][i % 3], { roughness: 0.9 }), PX + Math.cos(a) * (PRX + 0.45), 0.22, PZ + Math.sin(a) * (PRZ + 0.45), scene, 0.25); st.rotation.y = -a + PI / 2; }
  for (const [x, z, rr] of [[-3.5, -23.2, 0.7], [-2.4, -26.0, 0.55], [3.2, -26.5, 0.65], [4.6, -23.0, 0.5], [0.6, -27.6, 0.6]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(rr, 20, 0.4, TAU - 0.5), M('#3f9a4a', { roughness: 0.7 })); p.rotation.x = -PI / 2; p.position.set(x, WATERY + 0.02, z); scene.add(p); }
  for (let i = 0; i < 16; i++) { const x = PX - PRX + 0.2 + r() * 2.2, z = PZ - PRZ * 0.4 - r() * 1.8, h = 2.2 + r() * 1.4; cyl(0.06, h, '#3f8f3a', x, h / 2, z, scene, 5); if (i % 2 === 0) cyl(0.16, 0.7, '#6b4226', x, h + 0.2, z, scene, 8); }
  for (let i = 0; i < 12; i++) { const x = PX + PRX - 1.6 + r() * 2.0, z = PZ - PRZ * 0.2 - r() * 2.4, h = 2.0 + r() * 1.2; cyl(0.06, h, '#3f8f3a', x, h / 2, z, scene, 5); if (i % 3 === 0) cyl(0.16, 0.7, '#6b4226', x, h + 0.2, z, scene, 8); }
  const ps = sign('TOWN\nPOND', 2.6, 1.9, { fg: '#2a74f0' }); ps.position.set(-8.6, 3.0, -13.0); scene.add(ps); box(0.3, 2.2, 0.3, WOOD, -8.6, 1.05, -13.15); }
// a bench built as a group: seat, backrest behind it (local -z), so it can face any way
function pbench(x, z, ry = 0, L = 6.8) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(L, 0.25, 1.3, WOOD, 0, 1.5, 0, g); box(L, 1.3, 0.22, WOOD, 0, 2.4, -0.6, g); for (const dx of [-L / 2 + 0.5, L / 2 - 0.5]) box(0.25, 1.5, 1.3, '#2b2d42', dx, 0.75, 0, g); return g; }
const BENCHES = { pond: [2.6, -15.2, PI], bakery: [57, -9.7, 0], green: [-44, -9.7, 0], school: [78.5, -14.0, 0] };   // [x, z, ry]: the seat faces +z rotated by ry
for (const b of Object.values(BENCHES)) pbench(...b);
// ---------- ducks: mallards (green heads) and a plain brown one, Gerald, who bites ----------
const ORANGE = M('#ff9f1a', { roughness: 0.5 }), EYE = M('#15151c', { roughness: 0.2 });
const sph = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, seg = 32) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), typeof mat === 'string' ? M(mat, { roughness: 0.85 }) : mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; return m; };
function mkDuck(kind = 'mallard') { const g = new THREE.Group(); scene.add(g); const s = 1.0, brown = kind === 'brown';
  const col = brown ? '#9a6a3e' : '#c9c3b6', col2 = brown ? '#c4945e' : '#7a3f26', headC = brown ? '#8a5a32' : '#1f7a4a';
  const body = new THREE.Group(); body.position.y = 0.16; g.add(body);
  body.add(sph(0.52, M(col, { roughness: 0.9 }), 0, 0.42, 0, 1, 0.72, 1.45), sph(0.36, M(col2, { roughness: 0.9 }), 0, 0.46, 0.42, 1, 0.9, 0.9));
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 16), M(brown ? '#6b4423' : '#f4f1e8', { roughness: 0.8 })); tail.position.set(0, 0.62, -0.72); tail.rotation.x = -2.2; tail.castShadow = true; body.add(tail); if (!brown) body.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.025, 6, 12, PI * 1.5), M('#1b1b22')), 0, 0.82, -0.84, 0, PI / 2, 0));
  const neck = new THREE.Group(); neck.position.set(0, 0.62, 0.55); body.add(neck); if (!brown) neck.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 24), M('#ffffff')), 0, 0.12, 0, PI / 2, 0, 0));
  neck.add(sph(0.17, M(headC, { roughness: 0.6 }), 0, 0.22, 0, 1, 1.3, 1));
  const head = new THREE.Group(); head.position.set(0, 0.48, 0.05); neck.add(head); head.add(sph(0.26, M(headC, { roughness: brown ? 0.8 : 0.35 }), 0, 0, 0, 1, 1, 1.1));
  for (const sx of [-1, 1]) { head.add(sph(0.05, EYE, sx * 0.19, 0.06, 0.12)); head.add(sph(0.016, M('#ffffff'), sx * 0.21, 0.08, 0.15, 1, 1, 1, 12)); }
  const up = new THREE.Group(), lo = new THREE.Group(); up.position.set(0, -0.03, 0.24); lo.position.set(0, -0.05, 0.24); head.add(up, lo);
  up.add(at(rbox(0.2, 0.07, 0.34, ORANGE, 0.03), 0, 0.02, 0.14)); lo.add(at(rbox(0.17, 0.05, 0.28, M('#f08a10', { roughness: 0.5 }), 0.022), 0, -0.012, 0.12));
  const wings = []; for (const sx of [-1, 1]) { const w = new THREE.Group(); w.position.set(sx * 0.42, 0.55, -0.05); body.add(w); w.add(sph(0.22, M(brown ? '#7a4f2a' : '#8d8a84', { roughness: 0.85 }), sx * 0.04, -0.06, -0.06, 0.4, 0.75, 1.6)); if (!brown) w.add(sph(0.08, M('#2a5bd6', { roughness: 0.4 }), sx * 0.08, -0.02, -0.2, 0.4, 0.5, 1.4)); wings.push(w); }
  const feet = new THREE.Group(); g.add(feet); for (const sx of [-1, 1]) { const f = new THREE.Group(); f.position.set(sx * 0.18, 0, 0.05); feet.add(f); f.add(at(rbox(0.07, 0.26, 0.07, ORANGE, 0.025), 0, 0.13, 0));
    const web = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 3), ORANGE); web.rotation.y = PI; web.scale.set(1, 1, 1.2); web.position.set(0, 0.018, 0.1); f.add(web); }
  g.userData = { body, head, neck, up, lo, wings, feet }; g.visible = false; return noHit(g); }
// o.peep (0..1 beak open), o.flap, o.turn (head yaw), o.nod, o.swim (feet hidden, body low on the water), o.peck (0..1 head down), o.s scale
function duck(b, x, y, z, ry = 0, o = {}) { const u = b.userData; b.visible = true; b.position.set(x, y, z); b.rotation.set(0, ry, 0); b.scale.setScalar(o.s || 1);
  const pk = o.peep || 0; u.up.rotation.x = -0.3 * pk; u.lo.rotation.x = 0.5 * pk; u.head.rotation.set(o.nod || 0, o.turn || 0, o.tilt || 0); u.neck.rotation.x = 1.1 * (o.peck || 0);
  u.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (o.flap || 0); }); u.body.position.y = o.swim ? -0.28 : 0.16; u.feet.visible = !o.swim; u.body.rotation.x = o.lean || 0; return b; }
const DUCKS = [mkDuck('mallard'), mkDuck('mallard'), mkDuck('mallard'), mkDuck('mallard'), mkDuck('brown')], GERALD = mkDuck('mallard');
// ducks paddling on the pond: each on its own slow loop
function pondDucks(T, n = 5) { DUCKS.slice(0, n).forEach((d, i) => { const a = T * (0.12 + i * 0.02) * (i % 2 ? 1 : -1) + i * 1.3, rx = PRX * (0.35 + 0.1 * (i % 3)), rz = PRZ * (0.35 + 0.1 * (i % 2));
  duck(d, PX + Math.cos(a) * rx, WATERY, PZ + Math.sin(a) * rz, -a + (i % 2 ? 0 : PI), { swim: true, s: 1.25, nod: Math.sin(T * 2 + i) * 0.1 }); }); }
// breadcrumbs: small, pale, thrown in arcs
const CRUMBS = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), M('#f2d49b', { roughness: 0.9 })); m.scale.y = 0.6; scene.add(m); m.visible = false; return noHit(m); });
function crumbs(from, T, t0, n = 6, seed = 1) { const r = rng(seed); for (let i = 0; i < n; i++) { const k = (T - t0 - i * 0.05) / 0.9, m = CRUMBS[(i + seed) % CRUMBS.length]; const tx = PX + (r() - 0.5) * 6, tz = -19.6 - r() * 2.2;
    if (k < 0) continue; const kk = Math.min(1, k); m.visible = true; m.position.set(lerp(from.x, tx, kk), lerp(from.y, WATERY + 0.08, kk) + Math.sin(kk * PI) * 1.4, lerp(from.z, tz, kk)); } }

// ---------- the bakery (Number 17) and its opening days; the school's timetable board ----------
{ const b = label('BAKERY', 8, 1.6, { bg: '#fff3c4', fg: '#a3262e', border: '#a3262e' }); b.position.set(48, 9.9, -19.72); scene.add(b); box(8.3, 1.9, 0.18, DARKWOOD, 48, 9.9, -19.86);
  const h = sign('OPEN\nMON  WED  THU\nFRI  SAT', 4.2, 3.6, { fg: '#a3262e' }); h.position.set(53.6, 3.85, -12.4); scene.add(h); for (const dx of [-1.7, 1.7]) box(0.26, 2.4, 0.26, DARKWOOD, 53.6 + dx, 1.0, -12.55);
  const sc = sign('SCHOOL DAYS\nMON  WED  THU\nFRI', 4.6, 3.4, { fg: '#2a74f0' }); sc.position.set(93.2, 3.8, -14.2); scene.add(sc); for (const dx of [-1.9, 1.9]) box(0.26, 2.4, 0.26, DARKWOOD, 93.2 + dx, 1.0, -14.35); }
// ---------- the kitchen calendar on the living-room wall: no Tuesday column ----------
const CALTEX = canvasTex(640, 860, (g, W, H) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H); const sk = g.createLinearGradient(0, 40, 0, 330); sk.addColorStop(0, '#7cc4f5'); sk.addColorStop(1, '#d6efff'); g.fillStyle = sk; g.fillRect(24, 40, W - 48, 300);
  g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(470, 130, 48, 0, 7); g.fill(); g.fillStyle = '#4caf50'; g.beginPath(); g.moveTo(24, 340); g.quadraticCurveTo(200, 190, 380, 300); g.quadraticCurveTo(500, 230, W - 24, 280); g.lineTo(W - 24, 340); g.fill();
  g.fillStyle = '#3f8f3a'; g.beginPath(); g.moveTo(24, 340); g.quadraticCurveTo(300, 260, W - 24, 330); g.lineTo(W - 24, 340); g.fill();
  for (let i = 0; i < 9; i++) { g.fillStyle = '#5a5f6e'; g.beginPath(); g.arc(60 + i * 65, 22, 9, 0, 7); g.fill(); }
  const days = ['MON', 'WED', 'THU', 'FRI', 'SAT', 'SUN'], cw = (W - 40) / 6; g.textAlign = 'center'; g.textBaseline = 'middle';
  days.forEach((d, i) => { g.fillStyle = i === 5 ? '#e03131' : '#1b1b22'; g.font = '900 34px Cap'; g.fillText(d, 20 + cw * (i + 0.5), 392); });
  g.strokeStyle = '#c9ccd6'; g.lineWidth = 3; for (let r0 = 0; r0 <= 4; r0++) { g.beginPath(); g.moveTo(20, 425 + r0 * 105); g.lineTo(W - 20, 425 + r0 * 105); g.stroke(); } for (let c = 0; c <= 6; c++) { g.beginPath(); g.moveTo(20 + c * cw, 425); g.lineTo(20 + c * cw, 845); g.stroke(); }
  let n = 1; g.font = '800 46px Cap'; for (let r0 = 0; r0 < 4; r0++) for (let c = 0; c < 6; c++) { g.fillStyle = c === 5 ? '#e03131' : '#3a3d4d'; g.fillText(String(n++), 20 + cw * (c + 0.5), 477 + r0 * 105); } });
const CAL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.76, 0.05), [M('#fffdf6'), M('#fffdf6'), M('#fffdf6'), M('#fffdf6'), new THREE.MeshStandardMaterial({ map: CALTEX, roughness: 0.75 }), M('#fffdf6')]); CAL.position.set(395.9, 8.4, -7.86); CAL.castShadow = true; scene.add(CAL);
cyl(0.09, 0.12, '#5a5f6e', 395.9, 10.42, -7.88, scene, 8).rotation.x = PI / 2;                                                                       // the nail
// ---------- Milo's mailbox (Number 14, across the street from the pond): a door and a little flag ----------
const MBX = -3.4, MBZ = 9.9, MB = new THREE.Group(); MB.position.set(MBX, 0.3, MBZ); MB.rotation.y = PI; scene.add(MB);
const MBC = M('#e07a2a', { roughness: 0.42, metalness: 0.25 }), MBC2 = M('#e07a2a', { roughness: 0.42, metalness: 0.25, side: THREE.DoubleSide }), CREAM = '#fff3c4';
const archShape = () => { const sh = new THREE.Shape(); sh.moveTo(-0.66, 0); sh.lineTo(0.66, 0); sh.lineTo(0.66, 0.79); sh.absarc(0, 0.79, 0.66, 0, PI, false); sh.lineTo(-0.66, 0); return sh; };
box(0.4, 3.1, 0.4, WOOD, 0, 1.55, 0, MB); box(1.0, 0.14, 2.0, WOOD, 0, 3.17, 0, MB); box(1.32, 0.08, 2.3, MBC, 0, 3.28, 0, MB);
for (const s of [-1, 1]) box(0.07, 0.75, 2.3, MBC, s * 0.625, 3.695, 0, MB);
{ const a = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 2.3, 32, 1, true, PI / 2, PI), MBC2); a.rotation.x = PI / 2; a.position.set(0, 4.07, 0); a.castShadow = a.receiveShadow = true; MB.add(a);
  const bk = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(), { depth: 0.07, bevelEnabled: false, curveSegments: 16 }), MBC); bk.position.set(0, 3.28, -1.22); bk.castShadow = true; MB.add(bk); }
const MBD = new THREE.Group(); MBD.position.set(0, 3.28, 1.15); MB.add(MBD);
{ const d = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(), { depth: 0.07, bevelEnabled: false, curveSegments: 16 }), MBC); d.castShadow = d.receiveShadow = true; MBD.add(d);
  rb(0.2, 0.2, 0.16, M('#d9a441', { metalness: 0.7, roughness: 0.3 }), 0, 1.22, 0.14, MBD, 0.07); const n = label('14', 0.92, 0.6, { bg: '#e07a2a', fg: CREAM }); n.material.polygonOffset = true; n.material.polygonOffsetFactor = -2; n.position.set(0, 0.52, 0.09); MBD.add(n); }
{ const n = label('14', 1.4, 0.62, { bg: '#e07a2a', fg: CREAM }); n.material.polygonOffset = true; n.material.polygonOffsetFactor = -2; n.rotation.y = -PI / 2; n.position.set(-0.68, 3.72, 0.1); MB.add(n); }
{ const n = label('14', 1.0, 0.5, { bg: '#e07a2a', fg: CREAM }); n.material.polygonOffset = true; n.material.polygonOffsetFactor = -2; n.rotation.y = PI / 2; n.position.set(0.68, 3.74, 0.5); MB.add(n); }
const MBF = new THREE.Group(); MBF.position.set(0.77, 3.6, -0.78); MB.add(MBF);
{ const FM = M('#e03131', { roughness: 0.35 }); box(0.06, 0.12, 1.36, FM, 0, 0, 0.6, MBF); box(0.06, 0.52, 0.64, FM, 0, 0.2, 1.06, MBF); const b = cyl(0.1, 0.16, M('#b9bcc6', { metalness: 0.7, roughness: 0.3 }), 0.73, 3.6, -0.78, MB, 12); b.rotation.z = PI / 2; }
// letters waiting inside the box (seen when the little door is open)
// door 0 shut .. 1 open; flag 0 down .. 1 up
const DOOROPEN = 1.62;
function mbox(door = 0, flag = 0) { MBD.rotation.x = DOOROPEN * door; MBF.rotation.x = -PI / 2 * flag; }
const mbDoorEdge = (k) => { MB.updateMatrixWorld(true); const a = DOOROPEN * k; return new THREE.Vector3(0, Math.cos(a) * 1.45, Math.sin(a) * 1.45).add(MBD.position).applyMatrix4(MB.matrixWorld); };
const mbFlagTip = (k) => { MB.updateMatrixWorld(true); const a = -PI / 2 * k, v = new THREE.Vector3(0, 0.2, 1.06).applyAxisAngle(new THREE.Vector3(1, 0, 0), a); return v.add(MBF.position).applyMatrix4(MB.matrixWorld); };
// the sandwich: two slices of bread with cheese, lettuce and tomato, cut in half; long side along x (as holdAt expects)
function mkSandwich() { const g = new THREE.Group(); const BR = M('#f2d49b', { roughness: 0.95 }), CR = M('#b5793a', { roughness: 0.9 });
  for (const [y, m] of [[0.0, BR], [0.32, BR]]) { g.add(at(rbox(1.1, 0.14, 0.82, m, 0.05), 0, y, 0)); g.add(at(rbox(1.14, 0.1, 0.86, CR, 0.04), 0, y - 0.02, 0)); }
  g.add(at(rbox(1.18, 0.05, 0.9, M('#5fbf4a', { roughness: 0.8 }), 0.02), 0, 0.1, 0), at(rbox(1.06, 0.05, 0.8, M('#ffc83a', { roughness: 0.6 }), 0.02), 0, 0.15, 0), at(rbox(0.9, 0.06, 0.7, M('#e8483b', { roughness: 0.5 }), 0.02), 0, 0.21, 0));
  const w = new THREE.Group(); w.add(g); g.position.set(0, -0.16, 0); w.visible = false; scene.add(w); return noHit(w); }
const SANDW = mkSandwich(), INSAND = mkSandwich(); SANDW.scale.setScalar(0.62); MB.add(INSAND); INSAND.position.set(0, 3.62, 0.0); INSAND.rotation.set(0, PI / 2, 0); INSAND.scale.setScalar(0.62);
// Milo's watch: 10:00, 11:00, 11:59
const WATCH = new THREE.Group(); WATCH.position.set(0, -0.6, 0); milo.aR.el.add(WATCH); box(1.08, 0.17, 1.08, '#1b1b22', 0, 0, 0, WATCH); box(0.66, 0.4, 0.1, '#2b2d42', 0, 0, 0.58, WATCH);
const WTIME = ['10:00', '11:00', '11:59'].map(s => { const t = canvasTex(256, 128, (g) => { g.fillStyle = '#c7f0a8'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#14301a'; g.font = '900 96px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 70); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.3), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.position.set(0, 0, 0.64); m.rotation.z = PI; WATCH.add(m); return m; });
function watchTime(i) { WTIME.forEach((m, k) => m.visible = k === i); }

// ---------- Milo's bedroom (x 430..450) for the night he cannot sleep ----------
const BRX = 440, BEDX = 437.5, BEDZ = -4.0, BEDY = 2.2;                                       // BEDY: height of Milo's spine when he lies in bed
{ box(20, 0.4, 18, { fab: 'planks', c: '#8a6a4a', bump: 1.6 }, BRX, -0.2, 0); const wp = { fab: 'stripes', c: '#3d5a8a', c2: '#36507d', n: 1, ratio: 0.5 };
  box(21.2, 16, 0.6, wp, BRX, 8, -8.3); box(0.6, 16, 18, wp, BRX - 10.3, 8, 0); box(0.6, 16, 18, wp, BRX + 10.3, 8, 0); box(21.2, 0.6, 18, '#e8e2d0', BRX, 16.3, 0);
  const nt = canvasTex(256, 320, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#060b22'); gr.addColorStop(1, '#1d3264'); g.fillStyle = gr; g.fillRect(0, 0, W, H); const r = rng(3); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; g.fillRect(r() * W, r() * H * 0.6, 2, 2); }
    g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(186, 70, 26, 0, 7); g.fill(); g.fillStyle = '#0b1126'; g.beginPath(); g.moveTo(0, 250); g.lineTo(60, 205); g.lineTo(120, 250); g.lineTo(150, 230); g.lineTo(210, 190); g.lineTo(256, 225); g.lineTo(256, 320); g.lineTo(0, 320); g.fill(); g.fillStyle = '#ffcf70'; g.fillRect(40, 262, 18, 22); g.fillRect(196, 240, 16, 20); });
  const wpl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 5.6), new THREE.MeshBasicMaterial({ map: nt, fog: false, polygonOffset: true, polygonOffsetFactor: -2 })); wpl.position.set(BRX + 5, 8.4, -7.96); scene.add(wpl);
  for (const s of [-1, 1]) { box(0.4, 6.4, 0.5, WHITE, BRX + 5 + s * 2.5, 8.4, -7.8); box(5.4, 0.4, 0.5, WHITE, BRX + 5, 8.4 + s * 3.0, -7.8); } box(0.16, 5.6, 0.3, WHITE, BRX + 5, 8.4, -7.85); box(4.6, 0.16, 0.3, WHITE, BRX + 5, 8.4, -7.85);
  box(4.9, 1.0, 7.2, DARKWOOD, BEDX, 0.5, BEDZ - 0.2); box(4.9, 3.6, 0.35, DARKWOOD, BEDX, 1.8, BEDZ - 3.98); rb(4.5, 0.65, 4.75, { fab: 'fleece', c: '#e9e3d3' }, BEDX, 1.325, BEDZ + 0.925, scene, 0.12); rb(3.0, 0.32, 1.85, '#ffffff', BEDX, 1.16, BEDZ - 2.5, scene, 0.14);
  noHit(rb(4.8, 1.5, 4.3, { fab: 'stripes', c: '#ff8a1f', c2: '#ffb36b', n: 5 }, BEDX, 2.4, BEDZ + 1.25, scene, 0.6));                                      // the quilt, tucked round him
  box(2.2, 2.2, 2.0, DARKWOOD, BEDX - 4.0, 1.1, BEDZ - 2.6); cyl(0.4, 0.3, '#d9a441', BEDX - 4.0, 2.35, BEDZ - 2.6, scene, 14); cyl(0.1, 1.2, '#d9a441', BEDX - 4.0, 3.0, BEDZ - 2.6, scene, 8); cyl(0.7, 0.9, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 0.4 }), BEDX - 4.0, 3.9, BEDZ - 2.6, scene, 16, 0.45);
  const pst = label('SPACE\nCAMP', 3.0, 3.6, { bg: '#1b1b3a', fg: '#ffd43b', border: '#ffd43b' }); pst.position.set(BRX - 7, 8.5, -7.97); pst.material.polygonOffset = true; pst.material.polygonOffsetFactor = -2; scene.add(pst);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), M('#7b4b8f', { roughness: 0.95 })); rug.rotation.x = -PI / 2; rug.position.set(BEDX + 5.5, 0.03, BEDZ + 4); rug.receiveShadow = true; scene.add(rug); }
const bedLight = new THREE.PointLight('#9db8ff', 0, 30, 1.2); bedLight.position.set(BRX + 5, 9, -5); scene.add(bedLight);
const MILOHOOD = milo.body.children.find(o => o.isMesh && Math.abs(o.position.z + 0.5) < 0.01 && o.position.y > 1.9);
function inBed(f = 'flat') { Fl(milo, BEDX, BEDY, BEDZ, -PI / 2, 0, 0); if (MILOHOOD) MILOHOOD.visible = false; face(milo, f); }

// the bedroom window by day (the night picture sits just behind it)
const WDAY = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 5.6), new THREE.MeshBasicMaterial({ fog: false, map: canvasTex(256, 320, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6fb3f0'); gr.addColorStop(1, '#d9eefc'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff'; for (const [x, y, r] of [[60, 70, 26], [88, 62, 30], [118, 72, 22], [190, 120, 20], [214, 114, 24]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = '#4caf50'; g.beginPath(); g.moveTo(0, 250); g.lineTo(60, 215); g.lineTo(120, 250); g.lineTo(150, 232); g.lineTo(210, 200); g.lineTo(256, 228); g.lineTo(256, 320); g.lineTo(0, 320); g.fill();
  g.fillStyle = '#e9d8a6'; g.fillRect(30, 262, 50, 40); g.fillStyle = '#5b4a8a'; g.beginPath(); g.moveTo(24, 262); g.lineTo(55, 238); g.lineTo(86, 262); g.fill(); }) }));
WDAY.position.set(BRX + 5, 8.4, -7.92); WDAY.visible = false; scene.add(WDAY);
// ---------- the sun coming up behind the houses ----------
const SUNR = new THREE.Sprite(GLOW('rgba(255,250,230,1)', 'rgba(255,190,120,0.6)')); SUNR.scale.setScalar(46); SUNR.position.set(70, 22, -300); scene.add(SUNR);

// ---------- extra moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.aft = { ...MOODS.day, sky: skyTex([[0, '#2a6fd0'], [0.6, '#8cc4f2'], [1, '#ffe2b0']]), hs: '#ffe2bd', sc: '#ffd59a', si: 3.3, fog: '#f2dcc0' }; CLOUDCOL.aft = ['#fff0dc', 1];
MOODS.inaft = { ...MOODS.inday, sc: '#ffcf8a', hs: '#ffe2bd' }; CLOUDCOL.inaft = CLOUDCOL.day;
MOODS.dark = { sky: skyTex([[0, '#03050c'], [1, '#0a1020']]), fog: '#070b16', far: 260, hs: '#4a5f9a', hg: '#10151f', hi: 0.42, sc: '#8fa6e0', si: 0.12, win: '#ffcf70', wi: 1.9, li: 2.4, ex: 1.0 }; CLOUDCOL.dark = ['#0c1222', 0.5];
MOODS.bedroom = { ...MOODS.night, hs: '#8aa0e0', hg: '#2a2840', hi: 1.25, si: 0.5 }; CLOUDCOL.bedroom = CLOUDCOL.night;
MOODS.night = { ...MOODS.night, hi: 1.15, si: 1.4 };
MOODS.tue = { ...MOODS.day, sky: skyTex([[0, '#5d86c9'], [0.55, '#b9d2ee'], [1, '#eef3f8']]), fog: '#e3ebf3', hs: '#dfe8f5', sc: '#fff6e8', si: 3.0, ex: 1.0 }; CLOUDCOL.tue = ['#ffffff', 0.85];
MOODS.intue = { ...MOODS.inday, sc: '#e8f0ff', hs: '#e8eef8', hi: 2.0 }; CLOUDCOL.intue = CLOUDCOL.day;
const NFILL = new THREE.PointLight('#c4d2ff', 0, 70, 1.0); scene.add(NFILL);
const MBSPOT = new THREE.SpotLight('#fff3c4', 0, 60, 0.18, 0.6, 1.0); MBSPOT.position.set(MBX + 2, 8.6, 2.0); MBSPOT.target.position.set(MBX, 3.9, MBZ); scene.add(MBSPOT, MBSPOT.target);
const DYNP = [MBD, MBF, INSAND];
// the mailman's satchel rides up onto his lap when he sits (it would sit inside his thigh)
const SATCH = mail.body.children.filter(o => o.isMesh && o.position.z > 0.7); SATCH.forEach(o => { o.userData.y0 = o.position.y; });
const satchelUp = (k) => SATCH.forEach(o => { o.position.y = o.userData.y0 + 0.55 * k; });
[mail, milo, zara, dash, mom, mochi, k1, k2, t1, t2].forEach(registerColliders);
function oreset() { curtains(0); SUNM.opacity = 1; SUN1.visible = false; SUNR.visible = false; mbox(0, 0); INSAND.visible = false;
  for (const o of [ENV_TOWN, SANDW, ...CRUMBS, ...DUCKS, GERALD]) o.visible = false; watchTime(-1); WDAY.visible = false; bedLight.intensity = 0; NFILL.intensity = 0; MBSPOT.intensity = 0;
  if (MILOHOOD) MILOHOOD.visible = true; satchelUp(0); }
