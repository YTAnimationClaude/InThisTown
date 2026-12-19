// ====================== HOME BEFORE DARK: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const GLOW = (c0 = 'rgba(255,255,240,1)', c1 = 'rgba(255,220,120,0.55)') => new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, c0); r.addColorStop(0.22, c0); r.addColorStop(0.4, c1); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false });
function fitLabel(text, w, h, opts = {}) { const W2 = 1024, H2 = Math.round(1024 * h / w), g = document.createElement('canvas').getContext('2d'); g.font = '900 100px Cap, sans-serif'; const lines = text.split('\n'), mw = Math.max(...lines.map(l => g.measureText(l).width));
  return label(text, w, h, { ...opts, fs: Math.min(H2 / lines.length * 0.62, (W2 - 190) * 100 / mw) }); }
// a group of meshes moved down by dy (everything built by f straight into the scene)
const sink = (dy, f) => { const n = scene.children.length; f(); for (let i = n; i < scene.children.length; i++) scene.children[i].position.y += dy; };
const GLASS = new THREE.MeshStandardMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.2, depthWrite: false });
const GY = -1.8;                                                                                   // the yard and the street sit lower than the house floor

// ---------- Milo's house: the living room's front wall, window and curtains ----------
for (const s of [-1, 1]) box(0.7, 9.9, 1.0, WHITE, 391.5 + s * 2.6, 4.95, -8.1); box(6.0, 0.8, 1.0, WHITE, 391.5, 9.75, -8.1);
inDoor.position.x = 389.3; inDoor.scale.x = 4.4 / 4.8;
const WX0 = 398.5, WX1 = 409.5, WY0 = 3.3, WY1 = 9.3, WXC = 404;
for (const x of [WX0, WX1]) box(0.6, WY1 - WY0 + 0.6, 1.3, WHITE, x, (WY0 + WY1) / 2, -8.35); box(WX1 - WX0 + 1.4, 0.5, 1.7, WHITE, WXC, WY0 - 0.05, -8.3); box(WX1 - WX0 + 1.0, 0.6, 1.3, WHITE, WXC, WY1 + 0.1, -8.35);
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0, WY1 - WY0), GLASS); g.position.set(WXC, (WY0 + WY1) / 2, -8.42); g.rotation.y = PI; scene.add(g); box(0.14, WY1 - WY0, 0.2, WHITE, WXC, (WY0 + WY1) / 2, -8.42); }
box(30.6, 23, 0.6, { fab: 'stripes', c: '#7fa79b', c2: '#76a094', n: 1, ratio: 0.5 }, 401, 11.5, 28.3);   // the living room's back wall (seen through the front window)
const ROD = cyl(0.12, 13.4, '#5a3a22', WXC, WY1 + 1.0, -7.5, scene, 10); ROD.rotation.z = PI / 2;
const CURT = [-1, 1].map(s => { const m = rb(1, 6.9, 0.28, { fab: 'stripes', c: '#c8553d', c2: '#b84a34', n: 6 }, 0, WY1 + 0.9 - 3.45, -7.48, scene, 0.1); m.userData.s = s; return m; });
function curtains(k) { for (const m of CURT) { const w = lerp(1.5, 5.7, k); m.scale.x = w; m.position.x = WXC + m.userData.s * (6.2 - w / 2); } }   // k: 0 open .. 1 closed
const POUF = new THREE.Group(); scene.add(POUF); POUF.add(at(rbox(2.6, 0.52, 1.7, { fab: 'knit', c: '#d9a441' }, 0.2), 0, 0.26, 0));

// ---------- Mochi's room, next to the living room (x 416.6 .. 437, front wall z = -8.3) ----------
const MW0 = 423, MW1 = 429, MWY0 = 2.6, MWY1 = 7.4, MWC = 426;
{ const wp = { fab: 'stripes', c: '#f7c6d9', c2: '#f2b8cf', n: 1, ratio: 0.5 };
  box(20.4, 0.4, 18.6, { fab: 'planks', c: '#b07a50', bump: 1.6 }, 426.8, -0.16, 0.85);
  const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.6, wp, (xa + xb) / 2, (ya + yb) / 2, -8.3);
  seg(416.6, MW0, 0, 23); seg(MW1, 437, 0, 23); seg(MW0, MW1, 0, MWY0); seg(MW0, MW1, MWY1, 23);
  box(0.6, 23, 18.6, wp, 437.3, 11.5, 0.85); box(20.4, 23, 0.6, wp, 426.8, 11.5, 10.45); box(20.4, 0.4, 18.6, '#fff3f8', 426.8, 15.2, 0.85);
  box(0.6, 23, 18.6, wp, 416.9, 11.5, 0.85);
  for (const x of [MW0, MW1]) box(0.5, MWY1 - MWY0 + 0.5, 1.2, WHITE, x, (MWY0 + MWY1) / 2, -8.35); box(MW1 - MW0 + 1.0, 0.45, 1.5, WHITE, MWC, MWY0 - 0.05, -8.3); box(MW1 - MW0 + 1.0, 0.45, 1.2, WHITE, MWC, MWY1 + 0.05, -8.35);
  box(0.14, MWY1 - MWY0, 0.16, WHITE, MWC, (MWY0 + MWY1) / 2, -8.45); box(MW1 - MW0, 0.14, 0.16, WHITE, MWC, (MWY0 + MWY1) / 2, -8.45);
  // bed against the right wall, nightlight, a star poster, the door in the back wall
  rb(9.0, 1.4, 6.0, { fab: 'planks', c: '#f4f1e8', bump: 1.2 }, 432.0, 0.7, 4.0, scene, 0.15); rb(8.6, 0.7, 5.6, { fab: 'fleece', c: '#ffffff' }, 432.0, 1.75, 4.0, scene, 0.25);
  rb(0.6, 3.4, 6.2, { fab: 'planks', c: '#f4f1e8', bump: 1.2 }, 436.75, 1.7, 4.0, scene, 0.2); rb(1.3, 0.6, 2.6, { fab: 'fleece', c: '#ffd9ec' }, 435.6, 2.38, 4.0, scene, 0.25);
  rb(4.0, 0.25, 5.4, { fab: 'knit', c: '#ff9ec4' }, 429.6, 2.2, 4.0, scene, 0.1);
  rb(1.2, 1.2, 1.2, DARKWOOD, 436.0, 0.6, 8.6, scene, 0.1); cyl(0.4, 0.7, M('#fff3b0', { emissive: '#ffd27a', emissiveIntensity: 1.6 }), 436.0, 1.55, 8.6, scene, 14, 0.25);
  { const p = canvasTex(256, 320, (g) => { g.fillStyle = '#25305a'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#ffd43b'; for (const [x, y, r] of [[70, 80, 26], [180, 130, 18], [110, 220, 30], [200, 260, 14], [40, 270, 12]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + cos(a) * rr, y + sin(a) * rr); } g.fill(); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.0), new THREE.MeshStandardMaterial({ map: p, roughness: 0.8 })); m.position.set(436.95, 8.4, 4.0); m.rotation.y = -PI / 2; scene.add(m); }
  box(4.4, 0.15, 3.4, { fab: 'knit', c: '#b39dff' }, 424, 0.09, -2).castShadow = false; }
const MDOOR = new THREE.Group(); MDOOR.position.set(419.4, 0, 10.1); scene.add(MDOOR); box(4.0, 8.6, 0.3, { fab: 'planks', c: '#ff9ec4', bump: 1.2 }, 2.0, 4.3, 0, MDOOR); rb(0.32, 0.32, 0.32, M('#ffd43b', { metalness: 0.7 }), 3.5, 4.2, -0.3, MDOOR, 0.12);
for (const s of [-1, 1]) box(0.5, 9.2, 0.7, WHITE, 421.4 + s * 2.3, 4.6, 10.0); box(5.1, 0.5, 0.7, WHITE, 421.4, 9.0, 10.0);
{ const s = label('MOCHI', 2.4, 0.9, { bg: '#fff6e6', fg: '#22c7b8' }); s.position.set(2.0, 6.6, -0.17); s.rotation.y = PI; MDOOR.add(s); }
const MGLASS = new THREE.Mesh(new THREE.PlaneGeometry(MW1 - MW0, MWY1 - MWY0), GLASS); MGLASS.position.set(MWC, (MWY0 + MWY1) / 2, -8.5); scene.add(MGLASS);
const mochiLight = new THREE.PointLight('#ffc27a', 0, 26, 1.6); mochiLight.position.set(435.4, 3.4, 7.6); scene.add(mochiLight);
const roomLight = new THREE.PointLight('#ffd9a8', 0, 60, 1.4); roomLight.position.set(400, 11, 0); scene.add(roomLight);

// ---------- coat hooks by the door and the family picture above them ----------
const HOOKX = [394.6, 395.65, 396.75, 397.85], HOOKY = 6.0, HOOKZ = -7.55;
box(4.3, 0.36, 0.22, DARKWOOD, 396.2, HOOKY + 0.3, -7.85);
const BRASS = M('#d9a441', { metalness: 0.7, roughness: 0.35 });
function coat(col, w, h, o = {}) { const g = new THREE.Group(); const C = { fab: 'fleece', c: col, bump: 1.4 };
  g.add(at(rbox(w, h, 0.42, C, 0.18), 0, -0.2 - h / 2, 0.08), at(rbox(w * 0.72, 0.36, 0.48, C, 0.15), 0, -0.32, 0.08));                       // body + shoulders
  for (const s of [-1, 1]) g.add(at(rbox(0.3, h * 0.78, 0.4, C, 0.13), s * (w / 2 + 0.06), -0.5 - h * 0.39, 0.08));                            // sleeves
  if (o.hood) g.add(at(rbox(w * 0.62, 0.7, 0.36, C, 0.16), 0, -0.4, -0.05));
  if (o.buttons) for (let i = 0; i < 3; i++) g.add(at(rbox(0.13, 0.13, 0.06, '#1b1b22', 0.04), 0, -0.9 - i * h * 0.26, 0.31));
  return g; }
const HOOKS = HOOKX.map((x) => { const g = new THREE.Group(); g.position.set(x, HOOKY, -7.75); scene.add(g); g.add(at(rbox(0.16, 0.5, 0.16, BRASS, 0.05), 0, 0.05, 0.1), at(rbox(0.16, 0.16, 0.42, BRASS, 0.05), 0, -0.18, 0.24)); return g; });
const COATS = [coat('#a4aab4', 1.05, 3.6, { buttons: true }), coat('#2bb5a6', 0.95, 2.7), coat('#ff9ec4', 0.75, 1.9, { hood: true }), coat('#ff8a1f', 0.85, 2.3, { hood: true })];
COATS.forEach((c, i) => { c.position.set(HOOKX[i], HOOKY - 0.05, HOOKZ); scene.add(c); });
// the family picture: Mom, Milo and Mochi (and the same picture without Milo)
function famTex(withMilo) { return canvasTex(384, 288, (g) => { g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, 384, 288); g.fillStyle = '#bfe3f7'; g.fillRect(14, 14, 356, 180); g.fillStyle = '#7cc47f'; g.fillRect(14, 194, 356, 80);
  const kid = (x, y, s, shirt, hair, skin) => { g.fillStyle = shirt; g.fillRect(x - 22 * s, y, 44 * s, 52 * s); g.fillStyle = skin; g.fillRect(x - 17 * s, y - 36 * s, 34 * s, 34 * s); g.fillStyle = hair; g.fillRect(x - 18 * s, y - 40 * s, 36 * s, 11 * s);
    g.fillStyle = '#1b1b22'; g.fillRect(x - 9 * s, y - 25 * s, 5 * s, 7 * s); g.fillRect(x + 4 * s, y - 25 * s, 5 * s, 7 * s); g.strokeStyle = '#1b1b22'; g.lineWidth = 2.5 * s; g.beginPath(); g.arc(x, y - 14 * s, 7 * s, 0.15 * PI, 0.85 * PI); g.stroke();
    g.fillStyle = '#2a2f4a'; g.fillRect(x - 20 * s, y + 52 * s, 18 * s, 40 * s); g.fillRect(x + 2 * s, y + 52 * s, 18 * s, 40 * s); };
  kid(190, 96, 1.5, '#2bb5a6', '#6b3f22', '#f2c79b'); if (withMilo) kid(96, 136, 1.05, '#ff8a1f', '#5b3a22', '#f2c79b'); kid(290, 150, 0.9, '#ff9ec4', '#2b2b2b', '#f6d2b0'); }); }
const FAM = new THREE.Group(); FAM.position.set(396.2, 10.4, -7.85); scene.add(FAM); box(3.4, 2.7, 0.2, DARKWOOD, 0, 0, 0, FAM);
const famA = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.3), new THREE.MeshStandardMaterial({ map: famTex(true), roughness: 0.7 })), famB = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.3), new THREE.MeshStandardMaterial({ map: famTex(false), roughness: 0.7, transparent: true }));
famA.position.z = 0.11; famB.position.z = 0.12; FAM.add(famA, famB);
// radio on the side table, mail slot on the front door
const RADIO = new THREE.Group(); RADIO.position.set(412.6, 3.23, -6.7); scene.add(RADIO); RADIO.add(at(rbox(2.4, 1.35, 0.95, { fab: 'planks', c: '#b0412e', bump: 1 }, 0.15), 0, 0.68, 0));
{ const gr = canvasTex(128, 128, (g) => { g.fillStyle = '#e9d8b0'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#8a6f4d'; for (let y = 10; y < 128; y += 14) for (let x = 10; x < 128; x += 14) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); } });
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.48, 24), new THREE.MeshStandardMaterial({ map: gr })); m.position.set(-0.45, 0.68, -0.49); m.rotation.y = PI; RADIO.add(m); }
const KNOB = cyl(0.2, 0.16, '#f4f1e8', 0.65, 0.68, -0.5, RADIO, 16); KNOB.rotation.x = PI / 2; RADIO.add(at(rbox(0.06, 1.6, 0.06, '#b9bcc6', 0.02), 0.8, 1.9, 0.1, 0, 0, -0.3));
const SLOT = new THREE.Group(); inDoor.add(SLOT); SLOT.add(at(rbox(1.6, 0.42, 0.1, BRASS, 0.05), 2.4, 3.6, -0.22), at(rbox(1.3, 0.12, 0.12, '#1b1b22', 0.02), 2.4, 3.6, -0.26));

// ---------- outside cladding of the front wall (x 380 .. 440), porch, steps, lamp, swing ----------
const CL = { fab: 'planks', c: '#f6e7c8', bump: 1.5 };
{ const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.2, CL, (xa + xb) / 2, (ya + yb) / 2, -8.74);
  seg(394.4, WX0, -0.2, 23.4); seg(WX0, WX1, -0.2, WY0); seg(WX0, WX1, WY1, 23.4); seg(WX1, MW0, -0.2, 23.4); seg(MW0, MW1, -0.2, MWY0); seg(MW0, MW1, MWY1, 23.4); seg(MW1, 440, -0.2, 23.4); seg(380, 388.6, -0.2, 23.4); seg(388.6, 394.4, 10.2, 23.4);
  box(60.4, 2.0, 0.5, { fab: 'brick', c: '#9a8f86', bump: 1.6 }, 410, GY + 0.8, -8.75);                                                         // foundation
  for (const x of [379.8, 440.2]) box(0.4, 25.4, 30, CL, x, GY + 12.7, 6.2);                                                                 // side walls
  const rf = box(62.5, 0.5, 6.6, { fab: 'roof', c: '#3f66b8', bump: 2.2 }, 410, 24.6, -11.9); rf.rotation.x = -0.45; box(62, 6, 28, { fab: 'roof', c: '#3f66b8', bump: 2.2 }, 410, 27.4, 6.4);
  box(WX1 - WX0 + 0.4, 0.6, 0.8, DARKWOOD, WXC, WY0 - 0.9, -9.2); for (let k = 0; k < 18; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), M(['#ff5d8f', '#ffd43b', '#ffffff'][k % 3])); b.position.set(WX0 + 0.6 + k * 0.58, WY0 - 0.42, -9.2); scene.add(b); }
  for (const s of [-1, 1]) box(0.9, MWY1 - MWY0 + 0.6, 0.2, { fab: 'planks', c: '#3f66b8', bump: 1.5 }, MWC + s * (3.6), (MWY0 + MWY1) / 2, -8.95); }
// porch deck and its lattice base, steps, posts and roof
box(28, 0.4, 6.5, { fab: 'planks', c: '#9a6a44', bump: 1.6 }, 397, -0.2, -11.9); box(27.4, 1.5, 6.1, { fab: 'planks', c: '#efe6d2', bump: 1.2 }, 397, -1.1, -11.9);
const STEP1 = -0.6, STEP2 = -1.2;
box(4.8, 1.2, 1.2, { fab: 'concrete', c: '#c9c2b2' }, 391.5, -1.2, -15.6); box(4.8, 0.6, 1.0, { fab: 'concrete', c: '#c9c2b2' }, 391.5, -1.5, -16.6);
for (const x of [383.4, 410.6]) box(0.5, 11.2, 0.5, WHITE, x, 5.6, -14.8);
{ const pr = box(28.6, 0.4, 7.2, { fab: 'roof', c: '#3f66b8', bump: 2.2 }, 397, 11.4, -12.0); pr.rotation.x = 0.1; box(28.2, 0.6, 0.3, WHITE, 397, 10.95, -15.2); }
for (const x of [383.4, 410.6]) for (let k = 0; k < 7; k++) box(0.14, 1.4, 0.14, WHITE, x, 0.7, -9.6 - k * 0.8);
for (let k = 0; k < 7; k++) box(0.14, 1.4, 0.14, WHITE, 384.1 + k * 0.6, 0.7, -14.8); for (let k = 0; k < 29; k++) box(0.14, 1.4, 0.14, WHITE, 394.4 + k * 0.56, 0.7, -14.8);
box(0.2, 0.2, 5.6, WHITE, 383.4, 1.45, -12.0); box(0.2, 0.2, 5.6, WHITE, 410.6, 1.45, -12.0); box(4.9, 0.2, 0.2, WHITE, 386.0, 1.45, -14.8); box(16.5, 0.2, 0.2, WHITE, 402.25, 1.45, -14.8);
// porch lamp, right of the door
const PLAMPM = M('#fff3b0', { emissive: '#ffcf6a', emissiveIntensity: 2.2 });
box(0.4, 0.9, 0.4, '#2b2d42', 395.6, 7.2, -8.95); rb(0.8, 1.1, 0.8, PLAMPM, 395.6, 6.5, -9.45, scene, 0.12); box(1.0, 0.22, 1.0, '#2b2d42', 395.6, 7.15, -9.45); box(1.0, 0.18, 1.0, '#2b2d42', 395.6, 5.9, -9.45);
const MOONF = new THREE.PointLight('#b4c4ff', 0, 44, 1.2); MOONF.position.set(396, 10, -22); scene.add(MOONF);   // moonlight fill on the porch at night
const PLIGHT = new THREE.PointLight('#ffc56a', 0, 34, 1.5); PLIGHT.position.set(395.6, 6.3, -10.4); scene.add(PLIGHT);
const PGLOW = new THREE.Sprite(GLOW('rgba(255,240,200,0.9)', 'rgba(255,200,110,0.35)')); PGLOW.scale.setScalar(3.4); PGLOW.position.set(395.6, 6.5, -9.9); scene.add(PGLOW);
function porchLight(on) { PLAMPM.emissiveIntensity = on ? 2.2 : 0.02; PLAMPM.color.set(on ? '#fff3b0' : '#8d8a7a'); PLIGHT.intensity = on ? 60 : 0; PGLOW.visible = !!on; }
// porch swing hanging from the porch roof, left of the door
const SWX = 385.9, SWZ = -10.6, SWY = 1.55;
const SWING = new THREE.Group(); SWING.position.set(SWX, 11.0, SWZ); scene.add(SWING);
{ const S = { fab: 'planks', c: '#c98a4b', bump: 1.4 }, ROPE = '#d8c7a0'; const seat = new THREE.Group(); seat.position.y = SWY - 11.0; SWING.add(seat); SWING.userData.seat = seat;
  seat.add(at(rbox(5.6, 0.3, 1.3, S, 0.08), 0, 0, 0.15), at(rbox(5.6, 1.6, 0.25, S, 0.08), 0, 0.95, 0.85, -0.15), at(rbox(0.25, 0.9, 1.3, S, 0.06), -2.7, 0.55, 0.15), at(rbox(0.25, 0.9, 1.3, S, 0.06), 2.7, 0.55, 0.15));
  for (const s of [-1, 1]) cyl(0.07, 11.0 - SWY - 0.15, ROPE, s * 2.7, (11.0 - SWY + 0.15) / 2, 0, seat, 6); }
// the chalk name on the sidewalk, written letter by letter
const CHALK = 'MILO'.split('').map((ch, i) => { const t = canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.font = '900 230px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillText(ch, 128, 138);
    g.globalCompositeOperation = 'destination-out'; const r = rng(30 + i); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 1 + r() * 2); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 1 })); m.rotation.x = -PI / 2; m.position.set(399.5 + i * 3.0, GY + 0.13, -19.0); m.visible = false; scene.add(m); return m; });

// ---------- the street in front of the house (all at GY) ----------
{ const gone = []; scene.traverse(m => { if (m.isMesh && m.material === OUTM) gone.push(m); }); gone.forEach(m => m.parent.remove(m)); }   // the old black backdrop: removed, also from the colliders
sink(GY, () => { const X = 391.5;
  box(200, 0.3, 90, TX.grass, 400, -0.2, -62); box(200, 0.3, 8.2, TX.grass, 400, -0.15, -12.7);
  box(200, 0.3, 4.6, TX.walk, 400, -0.05, -19.1); box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, 0.02, -21.7); box(200, 0.12, 12, TX.asphalt, 400, -0.06, -28); for (let x = 303.5; x < 500; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, 0.01, -28).castShadow = false;
  for (const z of [-22.6, -33.4]) box(200, 0.02, 0.25, '#f1f1f1', 400, 0.01, z).castShadow = false;
  box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, 0.02, -34.3); box(200, 0.3, 4.2, TX.walk, 400, -0.05, -36.7);
  for (let k = 0; k < 2; k++) rb(2.4, 0.16, 1.1, { fab: 'concrete', c: '#c9c2b2' }, 391.5 + (k % 2 ? 0.25 : -0.25), 0.08, -17.6 - k * 0.1, scene, 0.06);
  mailbox(416.5, -17.6, '#ff8a1f'); lamp(X + 30, -20.4); lamp(X - 16, -20.4); lamp(X + 22, -36.0); lamp(X - 26, -36.0);
  bush(381.5, -10.4, 1.0); bush(413.8, -10.0, 0.9, '#2a8a52'); bush(431.5, -10.2, 1.1); bush(437.5, -10.0, 0.9, '#2a8a52'); flowers(418.5, -9.9, 5, ['#ff5d8f', '#ffffff', '#ffd43b']);
  for (const [hx, wall, roof, door, sg] of [[X - 21, '#e9d8a6', '#5b4a8a', '#3f7d5a', 'WELCOME'], [X + 12.5, '#9fc5e8', '#4a5568', '#f4f1e8', 'HOME\nSWEET HOME'], [X + 44, '#d9c2ef', '#7443e0', '#ffd43b', 'WELCOME'], [X - 54, '#ffd6a5', '#8a3b2b', '#2a74f0', 'HOME BY\nDARK']]) { const g = new THREE.Group(); g.position.set(hx, 0, -52); scene.add(g);
    box(18, 10, 12, { fab: 'planks', c: wall, bump: 1.5 }, 0, 5, 0, g); for (const s of [-1, 1]) { const r = box(12, 0.5, 14, { fab: 'roof', c: roof, bump: 2.2 }, s * 5, 12.9, 0, g); r.rotation.z = -s * 0.6; }
    { const sh = new THREE.Shape(); sh.moveTo(-9.2, 10); sh.lineTo(9.2, 10); sh.lineTo(0, 16.3); sh.closePath(); const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false }), M(wall, { roughness: 0.9 })); gb.position.z = -6; gb.castShadow = true; g.add(gb); }
    box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 3.2, 6.1, g); const s2 = sign(sg, 2.3, 1.5); s2.position.set(0, 4.7, 6.32); g.add(s2);
    for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, WIN, s * 5.4, 5.6, 6.18, g); } }
  for (const [x, z, s] of [[X - 38, -44, 1.3], [X - 4, -47, 1.2], [X + 28, -45, 1.3], [X + 58, -46, 1.2], [X - 10, -70, 1.5], [X + 26, -72, 1.4], [X + 60, -68, 1.5], [X - 40, -70, 1.4]]) tree(x, z, s);
  const r = rng(51); for (let i = 0; i < 46; i++) pine(X - 110 + i * 5 + r() * 2, -84 - r() * 16, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c');
  for (let i = 0; i < 12; i++) pine(445 + r() * 30, -6 + i * 3.5, 1.1 + r() * 0.5); for (let i = 0; i < 12; i++) pine(352 + r() * 22, -6 + i * 3.5, 1.1 + r() * 0.5); });
const SUNM = GLOW(); const SUN1 = new THREE.Sprite(SUNM); SUN1.scale.setScalar(34); SUN1.position.set(431, 47, -160); scene.add(SUN1);
const SUNRISE = new THREE.Sprite(GLOW('rgba(255,250,225,1)', 'rgba(255,190,120,0.6)')); SUNRISE.scale.setScalar(40); scene.add(SUNRISE); SUNRISE.visible = false;

// ---------- Dash's room (x 588 .. 612, z 186 .. 206, floor y = 0): TV, beanbags, a window on the sunset ----------
const DX = 600, DZ = 196;
{ const wp = { fab: 'stripes', c: '#9cc3e6', c2: '#92badf', n: 1, ratio: 0.5 };
  box(24.6, 0.4, 21, { fab: 'planks', c: '#8a5a34', bump: 1.6 }, DX, -0.16, DZ);
  const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.6, wp, DX + (xa + xb) / 2, (ya + yb) / 2, DZ - 10.3);
  seg(-12.3, -5, 0, 18); seg(5, 12.3, 0, 18); seg(-5, 5, 0, 3); seg(-5, 5, 10, 18);
  for (const s of [-1, 1]) box(0.6, 18, 21, wp, DX + s * 12.3, 9, DZ); box(24.6, 0.4, 21, '#eef3fa', DX, 15.2, DZ);
  for (const x of [-5, 5]) box(0.5, 7.5, 1.0, WHITE, DX + x, 6.5, DZ - 10.3); box(10.9, 0.45, 1.3, WHITE, DX, 3.0, DZ - 10.2); box(10.9, 0.45, 1.0, WHITE, DX, 10.0, DZ - 10.3); box(0.14, 7, 0.2, WHITE, DX, 6.5, DZ - 10.35);
  // TV on a low cabinet against the right wall, game screen; posters; rug
  box(1.6, 1.8, 7, DARKWOOD, DX + 11.1, 0.9, DZ + 1); rb(0.5, 4.2, 7.2, '#1b1b22', DX + 11.25, 4.4, DZ + 1, scene, 0.12);
  box(7.4, 0.15, 6, { fab: 'knit', c: '#ffd43b' }, DX + 3, 0.08, DZ + 1).castShadow = false;
  { const p = label('LEVEL 99', 3.4, 2.2, { bg: '#2a74f0', fg: '#ffffff' }); p.position.set(DX - 11.95, 8, DZ + 2); p.rotation.y = PI / 2; scene.add(p); }
  // the view outside: rolling hills and a low sun
  const hills = canvasTex(1024, 256, (g) => { g.clearRect(0, 0, 1024, 256); const hill = (base, amp, col, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 256); for (let x = 0; x <= 1024; x += 8) g.lineTo(x, base - amp * Math.sin(x * 0.006 + ph) - amp * 0.4 * Math.sin(x * 0.017 + ph * 2)); g.lineTo(1024, 256); g.closePath(); g.fill(); };
    hill(150, 40, '#5b4a7a', 0.3); hill(185, 30, '#3d3560', 2.1); g.fillStyle = '#2b2540'; for (let i = 0; i < 9; i++) { const x = 60 + i * 110, w = 46, h = 30 + (i % 3) * 10; g.fillRect(x, 200 - h, w, h + 60); g.beginPath(); g.moveTo(x - 6, 200 - h); g.lineTo(x + w / 2, 200 - h - 22); g.lineTo(x + w + 6, 200 - h); g.fill(); } });
  const hm = new THREE.Mesh(new THREE.PlaneGeometry(160, 40), new THREE.MeshBasicMaterial({ map: hills, transparent: true, fog: false })); hm.position.set(DX, 6, DZ - 80); scene.add(hm); }
const DSUN = new THREE.Sprite(GLOW('rgba(255,245,210,1)', 'rgba(255,150,80,0.6)')); DSUN.scale.setScalar(26); DSUN.position.set(DX + 6, 14, DZ - 82); scene.add(DSUN);
const BEAN = [[DX - 1.5, DZ - 1.6, '#e03131'], [DX - 1.5, DZ + 3.2, '#2a74f0']].map(([x, z, c]) => rb(3.0, 1.3, 3.0, { fab: 'fleece', c }, x, 0.65, z, scene, 0.6));
const TVS = canvasTex(512, 384, (g) => { const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#3b9cff'); gr.addColorStop(1, '#a9e1ff'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384); g.fillStyle = '#2f9d55'; g.fillRect(0, 300, 512, 84);
  g.fillStyle = '#c07a3a'; for (const [x, y] of [[80, 220], [150, 180], [260, 230], [360, 150]]) g.fillRect(x, y, 70, 22); g.fillStyle = '#ff3b3b'; g.fillRect(380, 108, 26, 42); g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(452, 90, 22, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = '900 34px sans-serif'; g.fillText('LEVEL 99', 18, 44); });
const TVM = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 3.7), new THREE.MeshBasicMaterial({ map: TVS })); TVM.position.set(DX + 10.98, 4.4, DZ + 1); TVM.rotation.y = -PI / 2; scene.add(TVM);
const tvLight = new THREE.PointLight('#8fc6ff', 0, 30, 1.5); tvLight.position.set(DX + 8, 4.5, DZ + 1); scene.add(tvLight);
function pad(col) { const g = new THREE.Group(); g.add(at(rbox(1.3, 0.34, 0.62, col, 0.15), 0, 0, 0)); for (const s of [-1, 1]) g.add(at(rbox(0.42, 0.34, 0.6, col, 0.15), s * 0.6, -0.05, -0.18)); g.add(at(rbox(0.2, 0.08, 0.2, '#ffd43b', 0.04), 0.3, 0.2, 0), at(rbox(0.2, 0.08, 0.2, '#e03131', 0.04), -0.3, 0.2, 0.05)); return g; }

// ---------- the big hill (x 700 .. 820): a road climbing toward +x ----------
const HA = 0.12, HX0 = 700, HTOP = (x) => (x - HX0) * Math.tan(HA);
{ const rd = box(140, 0.4, 7, TX.asphalt, 770, 0, 0); rd.rotation.z = HA; rd.position.y = HTOP(770) - 0.2 / Math.cos(HA) + 0.0;
  const gr = box(160, 2, 80, TX.grass, 770, 0, 0); gr.rotation.z = HA; gr.position.y = HTOP(770) - 1.25; gr.position.z = -2;
  for (let x = 704; x < 838; x += 9) { box(3.2, 0.03, 0.35, '#ffd43b', x, HTOP(x) + 0.02, 0).rotation.z = HA; }
  for (let x = 706; x < 838; x += 4) box(0.22, 1.6, 0.22, WHITE, x, HTOP(x) + 0.6, -4.6); for (let x = 706; x < 838; x += 4) { const b = box(4.1, 0.18, 0.18, WHITE, x + 2, HTOP(x + 2) + 1.2, -4.6); b.rotation.z = HA; }
  for (const x of [716, 752, 788, 824]) { const y = HTOP(x); cyl(0.16, 9.5, '#2b2d42', x, y + 4.75, 4.6, scene, 10); box(0.18, 0.18, 2.2, '#2b2d42', x, y + 9.6, 3.6); box(1.0, 0.3, 1.3, '#2b2d42', x, y + 9.5, 2.6); box(0.8, 0.22, 1.0, LAMP, x, y + 9.3, 2.6); }
  for (let i = 0; i < 14; i++) pine(700 + i * 10 + (i % 3) * 2, -24 - (i % 4) * 6, 1.3 + (i % 3) * 0.3);
  const hills = canvasTex(2048, 256, (g) => { g.clearRect(0, 0, 2048, 256); const hill = (base, amp, col, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 256); for (let x = 0; x <= 2048; x += 8) g.lineTo(x, base - amp * Math.sin(x * 0.004 + ph) - amp * 0.4 * Math.sin(x * 0.011 + ph * 2)); g.lineTo(2048, 256); g.closePath(); g.fill(); };
    hill(120, 50, '#6a4f86', 0.9); hill(170, 34, '#4a3c6c', 2.4); g.fillStyle = '#3a3058'; for (let i = 0; i < 12; i++) { const x = 1100 + i * 60, w = 40, h = 24 + (i % 3) * 10; g.fillRect(x, 150 - h, w, h + 120); g.beginPath(); g.moveTo(x - 5, 150 - h); g.lineTo(x + w / 2, 150 - h - 18); g.lineTo(x + w + 5, 150 - h); g.fill(); } });
  const hm = new THREE.Mesh(new THREE.PlaneGeometry(600, 75), new THREE.MeshBasicMaterial({ map: hills, transparent: true, fog: false })); hm.position.set(770, 22, -200); scene.add(hm); }
const HSUN = new THREE.Sprite(GLOW('rgba(255,245,210,1)', 'rgba(255,140,70,0.6)')); HSUN.scale.setScalar(40); HSUN.position.set(800, 34, -206); scene.add(HSUN);

// ---------- the bike (rides with its rider: built around the rider's root, facing +z) ----------
function mkBike(col) { const B = new THREE.Group(), F = M(col, { roughness: 0.35, metalness: 0.3 }), T = M('#1b1b22', { roughness: 0.8 }), CH = M('#8d93a8', { metalness: 0.8, roughness: 0.3 });
  const bar = (a, b, r, m) => { const v = new THREE.Vector3().subVectors(b, a), l = v.length(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 10), m); c.position.copy(a).addScaledVector(v, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); c.castShadow = true; B.add(c); return c; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), RA = V(0, 0.55, -1.75), FA = V(0, 0.55, 2.05), CR = V(0, 0.6, 0.3), SEAT = V(0, 1.45, -0.6), HEAD = V(0, 2.05, 1.5), BARS = V(0, 3.14, 1.8);
  const wheels = [RA, FA].map(p => { const w = new THREE.Group(); w.position.copy(p); B.add(w); const t = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.17, 10, 32), T); t.rotation.y = PI / 2; w.add(t);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.04, 6, 28), CH); rim.rotation.y = PI / 2; w.add(rim); for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.42, 0.03), CH); s.rotation.x = k * PI / 6; w.add(s); } return w; });
  bar(RA, CR, 0.09, F); bar(RA, SEAT, 0.08, F); bar(SEAT.clone().add(V(0, -0.05, 0.15)), CR, 0.11, F); bar(SEAT.clone().add(V(0, -0.1, 0.2)), HEAD, 0.11, F); bar(CR, HEAD.clone().add(V(0, -0.35, 0.05)), 0.12, F); bar(HEAD, FA, 0.09, F); bar(HEAD, BARS, 0.08, CH);
  const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 10), CH); hb.rotation.z = PI / 2; hb.position.copy(BARS); B.add(hb); for (const s of [-1, 1]) { const g2 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 10), T); g2.rotation.z = PI / 2; g2.position.set(s * 1.05, BARS.y, BARS.z); B.add(g2); }
  B.add(at(rbox(0.6, 0.18, 1.0, T, 0.08), 0, SEAT.y + 0.1, SEAT.z));
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 20), CH); ring.rotation.z = PI / 2; ring.position.set(0.32, CR.y, CR.z); B.add(ring);
  const crank = new THREE.Group(); crank.position.copy(CR); B.add(crank); for (const s of [-1, 1]) { const arm = new THREE.Group(); arm.rotation.x = s > 0 ? 0 : PI; crank.add(arm); arm.add(at(rbox(0.08, 0.5, 0.12, CH, 0.03), s * 0.42, -0.25, 0)); const pd = at(rbox(0.5, 0.1, 0.32, T, 0.03), s * 0.62, -0.5, 0); arm.add(pd); }
  // the chain: two straight runs from the chainring to the rear sprocket, on the right side
  const chain = new THREE.Group(); B.add(chain); const CHM = M('#5b6170', { metalness: 0.6, roughness: 0.4 });
  for (const dy of [0.38, -0.38]) { const a = V(0.32, CR.y + dy, CR.z), b = V(0.32, RA.y + dy * 0.45, RA.z); const v = new THREE.Vector3().subVectors(b, a); const c = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, v.length()), CHM); c.position.copy(a).addScaledVector(v, 0.5); c.lookAt(b); chain.add(c); }
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 14), CH); sp.rotation.z = PI / 2; sp.position.set(0.32, RA.y, RA.z); B.add(sp);
  B.userData = { wheels, crank, chain, CR, SEAT, BARS }; B.visible = false; return B; }
const BIKE = mkBike('#2a74f0'), BIKE2 = mkBike('#ff5fa2');
// a scooter (rides with Dash)
const SCOOT = new THREE.Group(); { const T = M('#1b1b22'), CH = M('#b9bcc6', { metalness: 0.7, roughness: 0.3 }); SCOOT.add(at(rbox(0.9, 0.16, 3.0, '#2bb5a6', 0.06), 0, 0.42, 0.2));
  for (const z of [-1.4, 1.75]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.1, 8, 16), T); w.rotation.y = PI / 2; w.position.set(0, 0.36, z); SCOOT.add(w); }
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.6, 10), CH); st.position.set(0, 2.2, 1.95); st.rotation.x = -0.12; SCOOT.add(st); const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.9, 10), CH); hb.rotation.z = PI / 2; hb.position.set(0, 3.95, 2.15); SCOOT.add(hb); } SCOOT.visible = false;

// ---------- the vignette: someone else's family, being forgotten (x 700, z 300) ----------
const VX = 700, VZ = 300;
{ const wp = { fab: 'stripes', c: '#e8d9b0', c2: '#dfcf9f', n: 1, ratio: 0.5 };
  box(30, 0.4, 24, { fab: 'planks', c: '#9a6a44', bump: 1.6 }, VX, -0.16, VZ); box(12.4, 18, 0.6, wp, VX - 8.8, 9, VZ - 10.3); box(12.4, 18, 0.6, wp, VX + 8.8, 9, VZ - 10.3); box(5.2, 8.6, 0.6, wp, VX, 13.7, VZ - 10.3);
  for (const s of [-1, 1]) box(0.6, 18, 24, wp, VX + s * 15, 9, VZ); box(30, 0.4, 24, '#efe6d2', VX, 18.2, VZ);
  for (const s of [-1, 1]) box(0.6, 9.8, 1.0, WHITE, VX + s * 2.6, 4.9, VZ - 10.2); box(5.8, 0.6, 1.0, WHITE, VX, 9.7, VZ - 10.2);
  // the bedroom behind the door
  const bw = { fab: 'stripes', c: '#bfe3c7', c2: '#b2d9bb', n: 1, ratio: 0.5 }; box(16, 0.4, 14, { fab: 'planks', c: '#b07a50', bump: 1.6 }, VX, -0.16, VZ - 18); box(16, 14, 0.6, bw, VX, 7, VZ - 25); for (const s of [-1, 1]) box(0.6, 14, 14, bw, VX + s * 8, 7, VZ - 18); box(16, 0.4, 14.6, '#f4f7f2', VX, 10.2, VZ - 18.2); }
const VFRAME = new THREE.Group(); VFRAME.position.set(VX - 8, 8.6, VZ - 9.95); scene.add(VFRAME); box(4.2, 3.3, 0.2, DARKWOOD, 0, 0, 0, VFRAME);
function vfam(withKid) { return canvasTex(384, 288, (g) => { g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, 384, 288); g.fillStyle = '#ffe0b0'; g.fillRect(14, 14, 356, 180); g.fillStyle = '#d9a46b'; g.fillRect(14, 194, 356, 80);
  const p = (x, y, s, shirt, hair, skin) => { g.fillStyle = shirt; g.fillRect(x - 22 * s, y, 44 * s, 52 * s); g.fillStyle = skin; g.fillRect(x - 17 * s, y - 36 * s, 34 * s, 34 * s); g.fillStyle = hair; g.fillRect(x - 18 * s, y - 40 * s, 36 * s, 11 * s);
    g.fillStyle = '#1b1b22'; g.fillRect(x - 9 * s, y - 25 * s, 5 * s, 7 * s); g.fillRect(x + 4 * s, y - 25 * s, 5 * s, 7 * s); g.strokeStyle = '#1b1b22'; g.lineWidth = 2.5 * s; g.beginPath(); g.arc(x, y - 14 * s, 7 * s, 0.15 * PI, 0.85 * PI); g.stroke(); g.fillStyle = '#3b3f49'; g.fillRect(x - 20 * s, y + 52 * s, 18 * s, 40 * s); g.fillRect(x + 2 * s, y + 52 * s, 18 * s, 40 * s); };
  p(110, 90, 1.5, '#4a7bd0', '#3a2a1c', '#e8b98f'); p(240, 90, 1.5, '#d9483b', '#c0392b', '#f0c9a5'); if (withKid) p(320, 150, 0.9, '#ffd43b', '#c0392b', '#f0c9a5'); p(176, 160, 0.85, '#2f9d55', '#3a2a1c', '#e8b98f'); }); }
const vA = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.9), new THREE.MeshStandardMaterial({ map: vfam(true), roughness: 0.7 })), vB = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.9), new THREE.MeshStandardMaterial({ map: vfam(false), roughness: 0.7, transparent: true }));
vA.position.z = 0.11; vB.position.z = 0.12; VFRAME.add(vA, vB);
const VSIGN = new THREE.Group(); VSIGN.position.set(VX, 11.3, VZ - 9.92); scene.add(VSIGN); box(3.0, 1.2, 0.14, '#d9c9a3', 0, 0, 0, VSIGN);
const vsA = label("ROSE'S ROOM", 2.8, 1.0, { bg: '#fffdf2', fg: '#c2185b' }), vsB = label(' ', 2.8, 1.0, { bg: '#fffdf2', fg: '#c2185b' }); vsA.position.z = 0.08; vsB.position.z = 0.09; vsB.material.transparent = true; VSIGN.add(vsA, vsB);
const VBED = new THREE.Group(); scene.add(VBED); VBED.position.set(VX + 2, 0, VZ - 20); VBED.add(at(rbox(5, 1.3, 7, { fab: 'planks', c: '#f4f1e8', bump: 1.2 }, 0.15), 0, 0.65, 0), at(rbox(4.7, 0.6, 6.6, { fab: 'fleece', c: '#ffd43b' }, 0.25), 0, 1.6, 0), at(rbox(2.2, 0.5, 1.2, '#ffffff', 0.2), 0, 2.1, -2.6));
{ const ted = new THREE.Group(); ted.position.set(0.8, 1.9, -1.4); VBED.add(ted); ted.add(at(rbox(0.9, 1.0, 0.7, { fab: 'fleece', c: '#a8703a' }, 0.3), 0, 0.5, 0), at(rbox(0.8, 0.75, 0.7, { fab: 'fleece', c: '#a8703a' }, 0.3), 0, 1.35, 0)); for (const s of [-1, 1]) ted.add(at(rbox(0.3, 0.3, 0.2, { fab: 'fleece', c: '#a8703a' }, 0.1), s * 0.32, 1.75, 0)); }
const VBOX = new THREE.Group(); scene.add(VBOX); VBOX.position.set(VX + 2, 0, VZ - 20); for (const [x, y, z, w, h, d] of [[-1, 0.9, 0, 3, 1.8, 2.6], [1.6, 1.1, 0.4, 2.4, 2.2, 2.4], [0, 2.8, 0.2, 2.6, 1.6, 2.2], [-1.2, 0.7, -2.8, 2.2, 1.4, 2]]) { VBOX.add(at(rbox(w, h, d, { fab: 'planks', c: '#c9a26b', bump: 0.6 }, 0.05), x, y, z)); VBOX.add(at(rbox(w + 0.02, 0.06, 0.4, '#e8d9b0', 0.01), x, y + h / 2, z)); }

// ---------- the curb in town where a kid waits (line 3): a cap left behind ----------
const CAP = new THREE.Group(); scene.add(CAP); CAP.add(at(rbox(1.0, 0.45, 1.0, { fab: 'fleece', c: '#2f9d55' }, 0.2), 0, 0.22, 0), at(rbox(0.9, 0.08, 0.6, { fab: 'fleece', c: '#2f9d55' }, 0.03), 0, 0.05, 0.7)); CAP.visible = false;

// ---------- extra moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.indusk = { ...MOODS.dusk, hs: '#ffe2c4', hi: 1.9, ex: 1.05 }; CLOUDCOL.indusk = CLOUDCOL.dusk;
MOODS.innight = { ...MOODS.night, hs: '#ffd9b0', hg: '#4a3a30', hi: 1.15, sc: '#9db8ff', si: 0.5, ex: 1.08 }; CLOUDCOL.innight = CLOUDCOL.night;
MOODS.grey = { sky: skyTex([[0, '#1d2747'], [0.55, '#4a5578'], [1, '#9aa0b8']]), fog: '#5d6585', far: 320, hs: '#8f9cc8', hg: '#2a3040', hi: 1.05, sc: '#b8c4e8', si: 0.9, win: '#ffcf70', wi: 1.0, li: 1.6, ex: 1.02 }; CLOUDCOL.grey = ['#6a7396', 0.7];
MOODS.ingrey = { ...MOODS.grey, hs: '#c7c9e0', hg: '#3a3a48', hi: 1.4, ex: 1.06 }; CLOUDCOL.ingrey = CLOUDCOL.grey;
MOODS.flash = { ...MOODS.inside, hs: '#ffe2bd', hi: 1.7 }; CLOUDCOL.flash = CLOUDCOL.inside;
const DYNP = [POUF, ...CURT, SWING, inDoor, MDOOR, ...COATS, ...HOOKS, CAP, VBED, VBOX, RADIO];
[mail, gran, milo, zara, dash, mom, mochi, k1, k2].forEach(registerColliders);
// held and ridden props are attached after the colliders are registered: they ride with the character and are checked by eye in the stills
const CHALKS = new THREE.Group(); CHALKS.add(at(rbox(0.22, 0.22, 0.8, '#ffffff', 0.06), 0, 0, 0)); CHALKS.position.set(0, -1.15, 0.25); milo.aR.el.add(CHALKS);
const PADS = [pad('#3b3f49'), pad('#e03131')]; milo.body.add(PADS[0]); dash.body.add(PADS[1]);
milo.root.add(BIKE); zara.root.add(BIKE2); dash.root.add(SCOOT); [milo, zara, dash, mochi].forEach(c => c.root.rotation.order = 'YXZ');
// Mom's slippers (fluffy pink, over her shoes)
const SLIP = [mom.lR, mom.lL].map(l => { const s = at(rbox(1.12, 0.5, 1.3, { fab: 'fleece', c: '#ffb3c7', bump: 2 }, 0.22), 0, -0.12, 0.1); l.ft.add(s); return s; });
// laces trailing from k1's untied shoes
const LACES = [k1.lR, k1.lL].map((l, i) => { const g = new THREE.Group(); g.position.set(0.3, -0.05, 0.3); l.ft.add(g); g.add(at(rbox(0.07, 0.05, 1.0, '#ffffff', 0.02), 0, 0, 0.45), at(rbox(0.07, 0.05, 0.8, '#ffffff', 0.02), -0.25, 0, 0.35, 0, 0.5, 0)); return g; });
var ZK = 1.6;   // every camera sits ZK times farther from what it looks at (a shot can set ZK = 1 before its camera call)
function oreset() { ZK = 1.6; curtains(0); POUF.visible = false; SUNM.opacity = 1; SUN1.visible = false; SUNRISE.visible = false; porchLight(true); roomLight.intensity = 0; mochiLight.intensity = 0; tvLight.intensity = 0;
  CHALK.forEach(m => m.visible = false); CHALKS.visible = false; PADS.forEach(p => p.visible = false); BIKE.visible = BIKE2.visible = SCOOT.visible = false; SLIP.forEach(s => s.visible = false); LACES.forEach(l => l.visible = false); CAP.visible = false;
  COATS.forEach(c => c.visible = true); HOOKS.forEach(h => h.visible = true); famB.material.opacity = 0; famB.visible = false; vB.material.opacity = 0; vsB.material.opacity = 0; VBED.visible = true; VBOX.visible = false;
  inDoor.rotation.y = 0; MDOOR.rotation.y = 0; MDOOR.position.z = 10.1; KNOB.rotation.y = 0; SWING.rotation.x = 0; DSUN.position.y = 14; HSUN.position.y = 34;
  for (const b of [BIKE, BIKE2]) { b.userData.chain.visible = true; b.userData.chain.position.set(0, 0, 0); b.userData.chain.rotation.set(0, 0, 0); } }
// which hooks hang: 'all' (the end), 'three' (before), 'two' (forgotten)
function hooks(state) { const on = state === 'all' ? [1, 1, 1, 1] : state === 'three' ? [0, 1, 1, 1] : [0, 1, 1, 0]; on.forEach((v, i) => { HOOKS[i].visible = COATS[i].visible = !!v; }); famB.visible = state === 'two'; famB.material.opacity = state === 'two' ? 1 : 0; }
