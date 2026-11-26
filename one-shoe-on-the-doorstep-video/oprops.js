// ====================== props and sets carried over from Nobody Goes Outside (living room, street outside its window) ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const GLOW = (c0 = 'rgba(255,255,240,1)', c1 = 'rgba(255,220,120,0.55)') => new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, c0); r.addColorStop(0.22, c0); r.addColorStop(0.4, c1); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false });

// ---------- Milo's living room: door frames that cover the wall edges, the window, curtains, the pouf ----------
for (const s of [-1, 1]) box(0.7, 9.9, 1.0, WHITE, 391.5 + s * 2.6, 4.95, -8.1); box(6.0, 0.8, 1.0, WHITE, 391.5, 9.75, -8.1);
inDoor.position.x = 389.3; inDoor.scale.x = 4.4 / 4.8;
const WX0 = 398.5, WX1 = 409.5, WY0 = 3.3, WY1 = 9.3, WXC = 404;
for (const x of [WX0, WX1]) box(0.6, WY1 - WY0 + 0.6, 1.3, WHITE, x, (WY0 + WY1) / 2, -8.35); box(WX1 - WX0 + 1.4, 0.5, 1.7, WHITE, WXC, WY0 - 0.05, -8.3); box(WX1 - WX0 + 1.0, 0.6, 1.3, WHITE, WXC, WY1 + 0.1, -8.35);
// outside cladding of the same wall, so the window reads as a house wall from the street
{ const CL = { fab: 'planks', c: '#f6e7c8', bump: 1.5 }; const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.2, CL, (xa + xb) / 2, (ya + yb) / 2, -8.74);
  seg(394.4, WX0, -0.2, 23.4); seg(WX0, WX1, -0.2, WY0); seg(WX0, WX1, WY1, 23.4); seg(WX1, 420, -0.2, 23.4); seg(380, 388.6, -0.2, 23.4); seg(388.6, 394.4, 10.2, 23.4);
  const rf = box(44, 0.5, 6.6, { fab: 'roof', c: '#3f66b8', bump: 2.2 }, 400, 24.6, -11.9); rf.rotation.x = -0.45;
  box(WX1 - WX0 + 0.4, 0.6, 0.8, DARKWOOD, WXC, WY0 - 0.9, -9.2); for (let k = 0; k < 18; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), M(['#ff5d8f', '#ffd43b', '#ffffff'][k % 3])); b.position.set(WX0 + 0.5 + k * 0.6, WY0 - 0.5, -9.25); scene.add(b); } }
const BIRDH = new THREE.Group(); BIRDH.position.set(WXC + 9.5, 0, -13.2); scene.add(BIRDH); cyl(0.14, 5.2, '#5a3a22', 0, 2.35, 0, BIRDH, 8); box(1.5, 1.3, 1.3, { fab: 'planks', c: '#3f8fd6', bump: 1.2 }, 0, 5.6, 0, BIRDH);
for (const s of [-1, 1]) { const r = box(1.25, 0.16, 1.7, '#c0392b', s * 0.47, 6.55, 0, BIRDH); r.rotation.z = -s * 0.7; } { const h = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: '#15151c' })); h.rotation.y = PI; h.position.set(0, 5.75, -0.66); BIRDH.add(h); cyl(0.05, 0.5, '#5a3a22', 0, 5.2, -0.85, BIRDH, 6).rotation.x = PI / 2; }
const ROD = cyl(0.12, 13.4, '#5a3a22', WXC, WY1 + 1.0, -7.5, scene, 10); ROD.rotation.z = PI / 2;
const CURT = [-1, 1].map(s => { const m = rb(1, 6.9, 0.28, { fab: 'stripes', c: '#c8553d', c2: '#b84a34', n: 6 }, 0, WY1 + 0.9 - 3.45, -7.48, scene, 0.1); m.userData.s = s; return m; });
function curtains(k) { for (const m of CURT) { const w = lerp(1.5, 5.7, k); m.scale.x = w; m.position.x = WXC + m.userData.s * (6.2 - w / 2); } }   // k: 0 open .. 1 closed
const POUF = new THREE.Group(); scene.add(POUF); POUF.add(at(rbox(2.6, 0.52, 1.7, { fab: 'knit', c: '#d9a441' }, 0.2), 0, 0.26, 0));
// knitting for Grandma: needles and a growing scarf
const KNIT = new THREE.Group(); gran.body.add(KNIT); { const Y = { fab: 'knit', c: '#ff6f91' }; KNIT.add(at(rbox(1.0, 0.1, 1.3, Y, 0.04), 0, 0.57, 0.98), at(rbox(1.0, 1.15, 0.1, Y, 0.04), 0, 0.04, 1.66));
  const n1 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), -0.5, -0.9, 0.2, 0.3, 0, 0.6), n2 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), 0.5, -0.9, 0.2, 0.3, 0, -0.6); gran.aR.el.add(n1); gran.aL.el.add(n2); KNIT.userData.n = [n1, n2]; }

// ---------- the street outside Milo's window ----------
scene.traverse(m => { if (m.isMesh && m.material === OUTM) m.visible = false; });
{ const X = 391.5; box(200, 0.3, 90, TX.grass, 400, -0.4, -62); box(40, 0.3, 8.3, TX.grass, 418.5, -0.4, -12.85); box(8, 0.3, 8.3, TX.grass, 380.5, -0.4, -12.85);
  box(200, 0.3, 4.6, TX.walk, 400, -0.1, -19.1); box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -21.7); box(200, 0.12, 12, TX.asphalt, 400, -0.2, -28); for (let x = 303.5; x < 500; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, -0.13, -28).castShadow = false;
  for (const z of [-22.6, -33.4]) box(200, 0.02, 0.25, '#f1f1f1', 400, -0.13, z).castShadow = false;
  box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -34.3); box(200, 0.3, 4.2, TX.walk, 400, -0.1, -36.7); mailbox(X + 5.2, -18.2, '#ff8a1f'); lamp(X + 26, -20.4); lamp(X - 12, -20.4);
  for (const [hx, wall, roof, door] of [[X - 21, '#e9d8a6', '#5b4a8a', '#3f7d5a'], [X + 12.5, '#9fc5e8', '#4a5568', '#f4f1e8'], [X + 44, '#d9c2ef', '#7443e0', '#ffd43b']]) { const g = new THREE.Group(); g.position.set(hx, 0, -52); scene.add(g);
    box(18, 10, 12, { fab: 'planks', c: wall, bump: 1.5 }, 0, 5, 0, g); for (const s of [-1, 1]) { const r = box(12, 0.5, 14, { fab: 'roof', c: roof, bump: 2.2 }, s * 5, 12.9, 0, g); r.rotation.z = -s * 0.6; }
    { const sh = new THREE.Shape(); sh.moveTo(-9.2, 10); sh.lineTo(9.2, 10); sh.lineTo(0, 16.3); sh.closePath(); const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false }), M(wall, { roughness: 0.9 })); gb.position.z = -6; gb.castShadow = gb.receiveShadow = true; g.add(gb); }   // the gable wall: no gap between house and roof
    box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 3.2, 6.1, g); const sg = sign('WELCOME', 2.3, 1.5); sg.position.set(0, 4.7, 6.32); g.add(sg);
    for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, WIN, s * 5.4, 5.6, 6.18, g); } }
  for (const [x, z, s] of [[X - 34, -44, 1.3], [X - 4, -47, 1.2], [X + 28, -45, 1.3], [X + 58, -46, 1.2], [X - 10, -70, 1.5], [X + 26, -72, 1.4], [X + 60, -68, 1.5]]) tree(x, z, s);
  const r = rng(51); for (let i = 0; i < 46; i++) pine(X - 110 + i * 5 + r() * 2, -84 - r() * 16, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
const SUNM = GLOW(); const SUN1 = new THREE.Sprite(SUNM); SUN1.scale.setScalar(34); SUN1.position.set(431, 47, -160); scene.add(SUN1);

// ---------- the hallway that joins every house (x 553..567, running back along -z; the whole set sits far off at z + HZ0) ----------
// a label whose text is measured first, so it can never run past the border
function fitLabel(text, w, h, opts = {}) { const W2 = 1024, H2 = Math.round(1024 * h / w), g = document.createElement('canvas').getContext('2d'); g.font = '900 100px Cap, sans-serif'; const lines = text.split('\n'), mw = Math.max(...lines.map(l => g.measureText(l).width));
  return label(text, w, h, { ...opts, fs: Math.min(H2 / lines.length * 0.62, (W2 - 190) * 100 / mw) }); }
const HX = 560, HZ0 = 300, HALL = new THREE.Group(); HALL.position.z = HZ0; scene.add(HALL);
{ const WP = { fab: 'stripes', c: '#e8d9b0', c2: '#dfcf9f', n: 1, ratio: 0.5 }, H = HALL;
  box(14, 0.4, 84, { fab: 'planks', c: '#9a6a44', bump: 1.6 }, HX, -0.2, -26, H); box(5, 0.04, 84, { fab: 'fleece', c: '#a3262e' }, HX, 0.02, -26, H).castShadow = false;
  for (const s of [-1, 1]) { box(0.6, 15, 84, WP, HX + s * 7.3, 7.5, -26, H); box(0.3, 3.0, 84, { fab: 'planks', c: '#efe6d2', bump: 1.2 }, HX + s * 6.9, 1.5, -26, H); }
  box(14, 15, 0.6, WP, HX, 7.5, -68.3, H); box(15.2, 0.5, 84, '#efe6d2', HX, 15.25, -26, H).castShadow = false;
  const names = [['MILO', 1, -6, '#ff8a1f'], ['ZARA', -1, -6, '#8f5bff'], ['DASH', 1, -24, '#2a74f0'], ['GRANDMA', -1, -24, '#b06ad9'], ['MISTER PELL', 1, -42, '#3f7d5a'], ['MAILMAN', -1, -42, '#3f6fd1']];
  for (const [nm, s, z, col] of names) { box(0.3, 7.2, 3.8, { fab: 'planks', c: col, bump: 1.2 }, HX + s * 6.95, 3.6, z, H); for (const dz of [-2.15, 2.15]) box(0.5, 7.7, 0.5, WHITE, HX + s * 6.85, 3.85, z + dz, H); box(0.5, 0.5, 4.8, WHITE, HX + s * 6.85, 7.7, z, H);
    rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), HX + s * 6.7, 3.4, z + 1.3, H, 0.12);
    const pw = nm.length <= 4 ? 2.6 : nm.length <= 7 ? 3.6 : 4.4, px = HX + s * (6.8 - pw / 2); const pl = fitLabel(nm, pw, 0.95, { bg: '#fffdf2', fg: '#1b1b22', border: col }); pl.position.set(px, 8.9, z + 0.06); H.add(pl); box(pw + 0.1, 1.05, 0.1, DARKWOOD, px, 8.9, z, H); }
  for (const [txt, z, fg] of [['SCHOOL →', -15, '#2a74f0'], ['← BAKERY', -33, '#c2185b']]) { box(8.4, 2.2, 0.16, DARKWOOD, HX, 12.2, z, H); const l = fitLabel(txt, 8, 1.8, { bg: '#fffdf2', fg, border: fg }); l.position.set(HX, 12.2, z + 0.1); H.add(l); for (const dx of [-3.4, 3.4]) box(0.1, 1.9, 0.1, '#5b6478', HX + dx, 14.2, z, H); }
  for (const z of [-15, -33, -51]) for (const s of [-1, 1]) rb(0.5, 0.9, 0.5, LAMP, HX + s * 6.7, 9.6, z + 4.5, H, 0.15); }
const hallLights = [0, -22, -44].map(z => { const l = new THREE.PointLight('#ffd9a0', 0, 70, 1.4); l.position.set(HX, 11.5, z); HALL.add(l); return l; });
// the letter the mailman carries
const LETTER = new THREE.Group(); LETTER.position.set(0, -1.72, 0); LETTER.rotation.y = PI / 2; mail.aL.el.add(LETTER); LETTER.add(at(rbox(0.9, 1.3, 0.06, '#fffdf2', 0.02), 0, 0, 0), at(rbox(0.3, 0.3, 0.07, '#e03131', 0.02), 0.22, -0.4, 0));

// ---------- the end of the road: the sky is a painted wall (x = 190) ----------
const SKYX = 190, WALLS = [];
function paintSky(g, PW, PH, z0, z1, y0, y1) { const X = (z) => (z - z0) / (z1 - z0) * PW, Y = (y) => PH - (y - y0) / (y1 - y0) * PH, U = PW / (z1 - z0);
  const gr = g.createLinearGradient(0, Y(80), 0, Y(0)); gr.addColorStop(0, '#1463d6'); gr.addColorStop(0.55, '#5fb2f5'); gr.addColorStop(1, '#d6efff'); g.fillStyle = gr; g.fillRect(0, 0, PW, PH);
  const cloud = (z, y, s) => { for (const [dz, dy, r] of [[0, 0, 1.5], [1.7, -0.2, 1.15], [-1.7, -0.25, 1.1], [0.8, 0.8, 1.0], [-0.7, 0.7, 0.9], [3.0, -0.5, 0.75], [-2.9, -0.55, 0.7]]) { g.fillStyle = '#c3dcf5'; g.beginPath(); g.arc(X(z + dz * s), Y(y + (dy - 0.22) * s), r * s * U, 0, 7); g.fill(); }
    for (const [dz, dy, r] of [[0, 0, 1.5], [1.7, -0.2, 1.15], [-1.7, -0.25, 1.1], [0.8, 0.8, 1.0], [-0.7, 0.7, 0.9], [3.0, -0.5, 0.75], [-2.9, -0.55, 0.7]]) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X(z + dz * s), Y(y + dy * s), r * s * U, 0, 7); g.fill(); } };
  for (const [z, y, s] of [[-52, 44, 4.2], [-20, 30, 2.6], [30, 38, 3.4], [58, 22, 2.4], [-66, 18, 2.2], [12, 58, 4.4], [-34, 62, 3.2], [70, 60, 3.6], [9.6, 4.9, 1.05], [-27, 12, 1.5], [36, 11, 1.6]]) cloud(z, y, s);
  const hill = (base, amp, col, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, PH); for (let px = 0; px <= PW; px += 4) { const z = z0 + px / U; g.lineTo(px, Y(base + amp * Math.sin(z * 0.09 + ph) + amp * 0.5 * Math.sin(z * 0.23 + ph * 2) + Math.min(6, Math.abs(z) * 0.07))); } g.lineTo(PW, PH); g.closePath(); g.fill(); };
  hill(3.4, 0.9, '#57ad68', 0.4); hill(2.0, 0.6, '#45ad4c', 2.1);
  g.fillStyle = '#3b3f49'; g.beginPath(); g.moveTo(X(-6), Y(0)); g.lineTo(X(6), Y(0)); g.lineTo(X(0.35), Y(2.9)); g.lineTo(X(-0.35), Y(2.9)); g.closePath(); g.fill();                    // the road, painted on
  g.fillStyle = '#ffd43b'; for (const [ya, yb, w] of [[0.15, 0.75, 0.22], [1.1, 1.5, 0.14], [1.8, 2.05, 0.09], [2.3, 2.45, 0.05]]) g.fillRect(X(-w), Y(yb), 2 * w * U, (yb - ya) * U);
  g.strokeStyle = 'rgba(20,40,90,0.22)'; g.lineWidth = Math.max(1.5, U * 0.07); for (let z = Math.ceil(z0 / 8) * 8; z <= z1; z += 8) { g.beginPath(); g.moveTo(X(z + 4), 0); g.lineTo(X(z + 4), PH); g.stroke(); } for (let y = 8; y < y1; y += 8) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(PW, Y(y)); g.stroke(); }
  g.fillStyle = 'rgba(20,40,90,0.4)'; for (let z = Math.ceil(z0 / 8) * 8; z <= z1; z += 8) for (let y = 8; y < y1; y += 8) for (const [a, b] of [[3.6, 0.4], [4.4, 0.4], [3.6, -0.4], [4.4, -0.4]]) { g.beginPath(); g.arc(X(z + a), Y(y + b), U * 0.09, 0, 7); g.fill(); }
  const r = rng(77); g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = U * 0.25; for (let i = 0; i < 900; i++) { const z = z0 + r() * (z1 - z0), y = y0 + r() * (y1 - y0); if (i % 3) continue; g.beginPath(); g.moveTo(X(z), Y(y)); g.lineTo(X(z + 2 + r() * 3), Y(y + (r() - 0.5) * 0.3)); g.stroke(); } }
{ const mk = (pw, ph, z0, z1, y0, y1, dx) => { const t = canvasTex(pw, ph, (g) => paintSky(g, pw, ph, z0, z1, y0, y1)); const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, y1 - y0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 })); m.rotation.y = -PI / 2; m.position.set(SKYX + dx, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); WALLS.push(m); return m; };
  mk(2048, 1024, -100, 100, -10, 90, 0.3); const near = mk(4096, 2048, -32, 32, 0, 32, 0); near.material.polygonOffset = true; near.material.polygonOffsetFactor = -2; near.material.polygonOffsetUnits = -8; const bk = box(1, 100, 200, '#8a6f4d', SKYX + 0.9, 40, 0); bk.castShadow = false; WALLS.push(bk); }
// the little door in the corner of the sky
const ODX = SKYX - 0.2, ODZ = -15;
const ODOOR = new THREE.Group(); ODOOR.position.set(ODX, 0, ODZ); scene.add(ODOOR);
{ const t = canvasTex(256, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#9fd0f8'); gr.addColorStop(1, '#d6efff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512); g.fillStyle = '#57ad68'; g.fillRect(0, 300, 256, 212); g.fillStyle = '#ffffff'; for (const [x, y, r2] of [[80, 120, 44], [130, 104, 52], [182, 126, 40]]) { g.beginPath(); g.arc(x, y, r2, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(20,40,90,0.5)'; g.lineWidth = 6; g.strokeRect(22, 30, 212, 200); g.strokeRect(22, 262, 212, 220); });
  const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), side = M('#8fb8d8'); const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.4, 3.4), [side, face, side, side, side, side]); m.position.set(0, 3.2, 0); m.castShadow = m.receiveShadow = true; ODOOR.add(m);
  rb(0.34, 0.34, 0.34, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), -0.3, 3.1, 1.2, ODOOR, 0.14); }
for (const dz of [-1.95, 1.95]) WALLS.push(box(0.5, 6.9, 0.5, '#8a6f4d', ODX + 0.02, 3.45, ODZ + dz)); WALLS.push(box(0.5, 0.5, 4.4, '#8a6f4d', ODX + 0.02, 6.65, ODZ));
{ const s = sign('OUTSIDE', 3.6, 1.3, { fg: '#1b1b22' }); s.rotation.y = -PI / 2; s.position.set(ODX - 0.16, 8.0, ODZ); scene.add(s); WALLS.push(s); }
const CHILL = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.5), new THREE.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.9, fog: false })); CHILL.rotation.set(-PI / 2, 0, PI / 2); CHILL.position.set(ODX - 0.42, 0.02, ODZ); scene.add(CHILL);   // cold light leaking under the door
// ladder leaning on the sky, and the sun
const LZ = 2.4, LAD2 = new THREE.Group(); LAD2.position.set(187.94, 0.12, LZ); LAD2.rotation.z = -0.2; scene.add(LAD2);
for (const s of [-1, 1]) LAD2.add(at(rbox(0.2, 9.5, 0.2, WOOD, 0.05), 0, 4.75, s * 0.6)); for (let i = 0; i < 8; i++) LAD2.add(at(rbox(0.12, 0.12, 1.2, WOOD, 0.04), 0, 0.55 + i * 1.2, 0));
const ladX = (y) => 187.94 + (y - 0.12) * Math.tan(0.2);
const BULBP = new THREE.Vector3(187.6, 13.3, LZ);
const BULB = new THREE.Group(); BULB.position.copy(BULBP); scene.add(BULB);
const BULBM = M('#fff6c8', { emissive: '#ffe680', emissiveIntensity: 2.2, roughness: 0.3 });
{ const b = new THREE.Mesh(new THREE.SphereGeometry(1.05, 28, 20), BULBM); b.castShadow = false; BULB.add(b); const nk = cyl(0.5, 0.7, BULBM, 0, 1.15, 0, BULB, 20, 0.72); nk.castShadow = false;
  for (let i = 0; i < 4; i++) cyl(0.56, 0.16, M('#b9bcc6', { metalness: 0.8, roughness: 0.3 }), 0, 1.58 + i * 0.2, 0, BULB, 20); }
const SOCK = new THREE.Group(); SOCK.position.set(BULBP.x, BULBP.y + 2.75, BULBP.z); scene.add(SOCK); cyl(0.72, 0.9, '#2b2d42', 0, 0, 0, SOCK, 20); cyl(0.07, 80, '#2b2d42', 0, 40.4, 0, SOCK, 8).castShadow = false;
const SUN2 = new THREE.Sprite(SUNM); SUN2.scale.setScalar(11); SUN2.position.copy(BULBP); scene.add(SUN2);
// ---------- extra moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.hall = { ...MOODS.inside, hi: 1.5, si: 0 }; CLOUDCOL.hall = CLOUDCOL.inside;
MOODS.dark = { sky: skyTex([[0, '#03050c'], [1, '#0a1020']]), fog: '#070b16', far: 260, hs: '#4a5f9a', hg: '#10151f', hi: 0.42, sc: '#8fa6e0', si: 0.12, win: '#ffcf70', wi: 1.9, li: 2.4, ex: 1.0 }; CLOUDCOL.dark = ['#0c1222', 0.5];
const DYNP = [POUF, LAD2, BULB, ...CURT, ODOOR];
[walker, mail, gran, milo, zara, dash, mom].forEach(registerColliders);
// the end of the road (painted sky, its bulb, the little door) only exists on screen once the story reaches it
function skyWall(on) { WALLS.forEach(o => o.visible = on); ODOOR.visible = SOCK.visible = on; if (!on) BULB.visible = SUN2.visible = CHILL.visible = false; }
function oreset() { curtains(0); POUF.visible = false; KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); LETTER.visible = false; LAD2.visible = false; disguise(true); SUNM.opacity = 1; SUN1.visible = false; SUN2.visible = true; BULB.visible = true; BULB.position.copy(BULBP); BULB.rotation.set(0, 0, 0);
  BULBM.emissiveIntensity = 2.2; BULBM.color.set('#fff6c8'); ODOOR.position.set(ODX, 0, ODZ); ODOOR.rotation.set(0, 0, 0); CHILL.visible = true; hallLights.forEach(l => l.intensity = 0); }
