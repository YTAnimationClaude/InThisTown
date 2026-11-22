// ====================== NOBODY EATS AFTER SUNDOWN: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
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
const ROD = cyl(0.12, 13.4, '#5a3a22', WXC, WY1 + 1.0, -7.5, scene, 10); ROD.rotation.z = PI / 2;
const CURT = [-1, 1].map(s => { const m = rb(1, 6.9, 0.28, { fab: 'stripes', c: '#c8553d', c2: '#b84a34', n: 6 }, 0, WY1 + 0.9 - 3.45, -7.48, scene, 0.1); m.userData.s = s; return m; });
function curtains(k) { for (const m of CURT) { const w = lerp(1.5, 5.7, k); m.scale.x = w; m.position.x = WXC + m.userData.s * (6.2 - w / 2); } }   // k: 0 open .. 1 closed
// ---------- the street outside Milo's window ----------
scene.traverse(m => { if (m.isMesh && m.material === OUTM) m.visible = false; });
{ const X = 391.5; box(200, 0.3, 90, TX.grass, 400, -0.4, -62); box(40, 0.3, 8.3, TX.grass, 418.5, -0.4, -12.85); box(8, 0.3, 8.3, TX.grass, 380.5, -0.4, -12.85);
  box(200, 0.3, 4.6, TX.walk, 400, -0.1, -19.1); box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -21.7); box(200, 0.12, 12, TX.asphalt, 400, -0.2, -28); for (let x = 303.5; x < 500; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, -0.13, -28).castShadow = false;
  for (const z of [-22.6, -33.4]) box(200, 0.02, 0.25, '#f1f1f1', 400, -0.13, z).castShadow = false;
  box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -34.3); box(200, 0.3, 4.2, TX.walk, 400, -0.1, -36.7); mailbox(X + 5.2, -18.2, '#ff8a1f'); lamp(X + 26, -20.4); lamp(X - 12, -20.4);
  for (const [hx, wall, roof, door] of [[X - 21, '#e9d8a6', '#5b4a8a', '#3f7d5a'], [X + 12.5, '#9fc5e8', '#4a5568', '#f4f1e8'], [X + 44, '#d9c2ef', '#7443e0', '#ffd43b']]) { const g = new THREE.Group(); g.position.set(hx, 0, -52); scene.add(g);
    box(18, 10, 12, { fab: 'planks', c: wall, bump: 1.5 }, 0, 5, 0, g); for (const s of [-1, 1]) { const r = box(12, 0.5, 14, { fab: 'roof', c: roof, bump: 2.2 }, s * 5, 12.9, 0, g); r.rotation.z = -s * 0.6; }
    box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 3.2, 6.1, g); const sg = sign('WELCOME', 2.3, 1.5); sg.position.set(0, 4.7, 6.32); g.add(sg);
    for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, WIN, s * 5.4, 5.6, 6.18, g); } }
  for (const [x, z, s] of [[X - 34, -44, 1.3], [X - 4, -47, 1.2], [X + 28, -45, 1.3], [X + 58, -46, 1.2], [X - 10, -70, 1.5], [X + 26, -72, 1.4], [X + 60, -68, 1.5]]) tree(x, z, s);
  const r = rng(51); for (let i = 0; i < 46; i++) pine(X - 110 + i * 5 + r() * 2, -84 - r() * 16, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
// ---------- small helpers ----------
const METAL = M('#aab2c0', { metalness: 0.75, roughness: 0.3 }), STEEL = { fab: 'rib', c: '#9aa3b5', bump: 2 };
const segs = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6), M('#2b2d42', { roughness: 0.6 })); m.castShadow = false; m.visible = false; scene.add(m); return m; });
function wire(i, a, b, r = 0.03) { const m = segs[i], d = new THREE.Vector3().subVectors(b, a), len = d.length(); m.visible = true; m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(r, len, r); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
const wp = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld); };
function mkClock(x, y, z, parent = scene) { const ck = new THREE.Group(); ck.position.set(x, y, z); parent.add(ck); cyl(1.3, 0.2, '#fffdf2', 0, 0, 0, ck, 28).rotation.x = PI / 2; ck.add(new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.13, 8, 28), M('#c0392b')));
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; box(0.07, i % 3 ? 0.14 : 0.26, 0.04, '#1b1b22', sin(a) * 1.05, cos(a) * 1.05, 0.12, ck).rotation.z = -a; }
  const mh = new THREE.Group(), hh = new THREE.Group(); ck.add(mh, hh); box(0.1, 1.0, 0.05, '#1b1b22', 0, 0.45, 0.15, mh); box(0.15, 0.7, 0.05, '#1b1b22', 0, 0.3, 0.19, hh); cyl(0.1, 0.1, '#c0392b', 0, 0, 0.2, ck, 10).rotation.x = PI / 2;
  ck.userData.set = (h, m = 0) => { mh.rotation.z = -m / 60 * TAU; hh.rotation.z = -(h + m / 60) / 12 * TAU; }; ck.userData.set(4, 30); return ck; }

// ====================== Milo's kitchen (x 685..715, back wall z = -8, floor y = 0) ======================
const KX = 700;
{ const tile = canvasTex(512, 512, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#f4ead2' : '#8fcabd'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); } });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(3.6, 2.6); box(36.6, 0.4, 26, '#d9c9a3', KX + 2.7, -0.21, 4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(36.2, 25.6), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.55 })); fl.rotation.x = -PI / 2; fl.position.set(KX + 2.7, 0.0, 4); fl.receiveShadow = true; scene.add(fl);
  const WP = { fab: 'stripes', c: '#ffe9c4', c2: '#fbdcae', n: 1, ratio: 0.5 }; box(36.6, 18, 0.6, WP, KX + 2.7, 9, -8.3); box(0.6, 18, 26, WP, KX - 15.6, 9, 4); box(0.6, 18, 26, WP, KX + 21, 9, 4);
  box(36.6, 0.5, 0.3, WHITE, KX + 2.7, 0.25, -7.9);
  // counter, cupboards
  const CAB = { fab: 'planks', c: '#f4f1e8', bump: 1.2 }; box(11, 3.2, 2.4, CAB, KX - 8.7, 1.6, -6.8); box(11.4, 0.3, 2.8, '#5b6478', KX - 8.7, 3.35, -6.7); box(11, 3.8, 1.5, CAB, KX - 8.7, 9.6, -7.25);
  for (const dx of [-3.67, 0, 3.67]) { box(3.3, 2.7, 0.06, M('#000000', { transparent: true, opacity: 0.1 }), KX - 8.7 + dx, 1.6, -5.58).castShadow = false; box(3.3, 3.3, 0.06, M('#000000', { transparent: true, opacity: 0.1 }), KX - 8.7 + dx, 9.6, -6.48).castShadow = false; rb(0.26, 0.26, 0.26, METAL, KX - 8.7 + dx + 1.2, 2.5, -5.45, scene, 0.1); } }
// padlocks that snap onto the cupboards
const PADS = [-3.67, 0, 3.67].map(dx => { const g = new THREE.Group(); g.position.set(KX - 8.7 + dx, 8.5, -6.34); scene.add(g); rb(0.62, 0.5, 0.2, M('#d9a441', { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, g, 0.08); const sh = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 8, 16, PI), METAL); sh.position.set(0, 0.25, 0); g.add(sh); return g; });
// the cookie jar that screws its own lid on
const JAR = new THREE.Group(); JAR.position.set(KX - 11.2, 3.5, -6.5); scene.add(JAR); { const gl = cyl(0.62, 1.2, M('#bfe9ff', { transparent: true, opacity: 0.3, roughness: 0.05 }), 0, 0.6, 0, JAR, 24); gl.castShadow = false;
  const r = rng(9); for (let i = 0; i < 7; i++) { const c = cyl(0.26, 0.09, '#b9793f', (r() - 0.5) * 0.5, 0.1 + i * 0.13, (r() - 0.5) * 0.5, JAR, 12); c.rotation.set(r() * 0.5, 0, r() * 0.5); } const l = label('COOKIES', 0.9, 0.3, { bg: '#fffdf2', fg: '#c2185b' }); l.position.set(0, 0.5, 0.63); JAR.add(l); }
const JLID = new THREE.Group(); JAR.add(JLID); cyl(0.68, 0.2, '#c0392b', 0, 0.1, 0, JLID, 24); cyl(0.16, 0.2, '#fffdf2', 0, 0.3, 0, JLID, 12); box(0.1, 0.22, 1.3, '#a02f22', 0, 0.1, 0, JLID);
// the fridge
const FRX = KX + 0.5, FRZ = -6.4, FRM = M('#dfe6ee', { roughness: 0.35, metalness: 0.15 });
const FR = new THREE.Group(); FR.position.set(FRX, 0, FRZ); scene.add(FR); box(4.6, 9.4, 2.6, FRM, 0, 4.7, 0, FR); box(4.9, 0.3, 2.9, '#9aa3b5', 0, 9.55, 0, FR);
const FRGLOW = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 9.1), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); FRGLOW.position.set(0, 4.7, 1.31); FR.add(FRGLOW);
const FRD = new THREE.Group(); FRD.position.set(2.3, 0, 1.32); FR.add(FRD); box(4.6, 9.4, 0.36, FRM, -2.3, 4.7, 0.18, FRD); box(4.64, 0.08, 0.4, '#9aa3b5', -2.3, 6.9, 0.18, FRD);
const HANDLE = new THREE.Group(); FRD.add(HANDLE); rb(0.34, 3.0, 0.34, METAL, -4.1, 4.1, 0.72, HANDLE, 0.12); for (const y of [2.9, 5.3]) rb(0.3, 0.3, 0.34, METAL, -4.1, y, 0.5, HANDLE, 0.08);
const STUBS = new THREE.Group(); FRD.add(STUBS); for (const y of [2.9, 5.3]) rb(0.3, 0.3, 0.2, METAL, -4.1, y, 0.44, STUBS, 0.06);
const LOCKED = label('LOCKED', 1.7, 0.56, { bg: '#1b1b22', fg: '#ff3b3b' }), UNLOCKED = label('OPEN', 1.7, 0.56, { bg: '#1b1b22', fg: '#5bff8a' }); for (const l of [LOCKED, UNLOCKED]) { l.position.set(-2.3, 8.1, 0.41); l.material = new THREE.MeshBasicMaterial({ map: l.material.map, fog: false }); FRD.add(l); } box(1.9, 0.76, 0.05, '#2b2d42', -2.3, 8.1, 0.36, FRD);
// ice dispenser: a little alcove that sticks out of the door
{ const cx = -1.45, cy = 3.95; box(1.9, 1.9, 0.04, '#2b2d42', cx, cy, 0.385, FRD); box(2.1, 0.2, 0.9, '#9aa3b5', cx, cy + 1.05, 0.83, FRD); box(2.1, 0.2, 0.9, '#9aa3b5', cx, cy - 1.05, 0.83, FRD); for (const s of [-1, 1]) box(0.2, 1.9, 0.9, '#9aa3b5', cx + s * 0.95, cy, 0.83, FRD);
  const l = label('ICE', 0.9, 0.3, { bg: '#9aa3b5', fg: '#1b1b22' }); l.position.set(cx, cy + 1.05, 1.285); FRD.add(l); }
const FRLEAK = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({ color: '#ff5fd0', transparent: true, opacity: 0.8, fog: false, map: canvasTex(64, 64, (g) => { const r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }) })); FRLEAK.rotation.x = -PI / 2; FRLEAK.position.set(FRX, 0.03, FRZ + 2.25); scene.add(FRLEAK);
const FRLIGHT = new THREE.PointLight('#ff7ad9', 0, 26, 1.5); FRLIGHT.position.set(FRX - 1.6, 4.5, FRZ + 3.2); scene.add(FRLIGHT);
const partyCol = (t) => new THREE.Color().setHSL((t * 0.9) % 1, 0.9, 0.62);
// kitchen rug, table, chairs, clock, window with its own little sunset
const KRUG = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.2), fabricMat({ fab: 'stripes', c: '#e76f51', c2: '#f4a261', n: 6 }, 1, 4)); KRUG.rotation.x = -PI / 2; KRUG.position.set(FRX - 1.4, 0.015, 1.45); KRUG.receiveShadow = true; scene.add(KRUG);
const TBX = KX + 11, TBZ = -1.6, CHX = 3.9; box(4.6, 0.3, 3.4, WOOD, TBX, 3.2, TBZ); for (const [dx, dz] of [[-1.7, -1.3], [1.7, -1.3], [-1.7, 1.3], [1.7, 1.3]]) box(0.3, 3.05, 0.3, DARKWOOD, TBX + dx, 1.525, TBZ + dz);
for (const s of [-1, 1]) { const cx = TBX + s * CHX; box(1.7, 0.3, 2.3, '#c0392b', cx + s * 0.3, 1.75, TBZ); box(0.3, 3.4, 2.3, '#c0392b', cx + s * 1.3, 3.3, TBZ); box(0.5, 1.5, 0.5, DARKWOOD, cx + s * 0.3, 0.85, TBZ); box(1.5, 0.12, 1.5, DARKWOOD, cx + s * 0.3, 0.06, TBZ); }
const PLATES = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(TBX + s * 1.25, 3.35, TBZ); scene.add(g); cyl(0.85, 0.08, '#ffffff', 0, 0.04, 0, g, 24); rb(0.7, 0.3, 0.5, '#f3d9a4', -0.1, 0.24, -0.15, g, 0.12); for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 1), M('#5fc253')); p.position.set(0.3 + (i % 2) * 0.2, 0.19, 0.1 + i * 0.1 - 0.2); g.add(p); } rb(0.5, 0.2, 0.3, '#c9793f', 0.1, 0.19, 0.35, g, 0.08); return g; });
const FORKS = {}; for (const c of [mail, dash]) { const f = new THREE.Group(); f.position.set(0, -1.05, 0.12); c.aR.el.add(f); f.add(at(rbox(0.08, 1.0, 0.08, METAL, 0.03), 0, -0.5, 0.45, 0.25), at(rbox(0.26, 0.3, 0.06, METAL, 0.02), 0, -1.08, 0.6, 0.25)); FORKS[c.o.name] = f; }
const KCLOCK = mkClock(TBX, 12.2, -7.85);
const KW = { x: TBX, y: 7.4, z: -7.96 };
{ for (const s of [-1, 1]) box(0.4, 5.2, 0.5, WHITE, KW.x + s * 2.9, KW.y, KW.z + 0.1); for (const s of [-1, 1]) box(6.2, 0.4, 0.5, WHITE, KW.x, KW.y + s * 2.4, KW.z + 0.1); box(0.2, 4.6, 0.3, WHITE, KW.x, KW.y, KW.z + 0.16); box(6.6, 0.3, 0.9, WHITE, KW.x, KW.y - 2.6, KW.z + 0.3); }
const KSKY = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.6), new THREE.MeshBasicMaterial({ color: '#7cc4ff', fog: false })); KSKY.position.set(KW.x, KW.y, KW.z - 0.02); scene.add(KSKY);
const KSUN = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28), new THREE.MeshBasicMaterial({ color: '#fff3b0', fog: false })); KSUN.position.set(KW.x + 1.1, KW.y, KW.z + 0.0); scene.add(KSUN);
const KMOON = new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ color: '#f4f7ff', fog: false, transparent: true })); KMOON.position.set(KW.x - 1.2, KW.y + 1.1, KW.z + 0.0); scene.add(KMOON);
const KHILL = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-2.8, -2.3); s.lineTo(-2.8, -1.0); s.quadraticCurveTo(-1.6, -0.2, -0.3, -1.1); s.quadraticCurveTo(1.2, -0.3, 2.8, -1.2); s.lineTo(2.8, -2.3); s.closePath(); return s; })()), new THREE.MeshBasicMaterial({ color: '#2f7d4f', fog: false })); KHILL.position.set(KW.x, KW.y, KW.z + 0.02); scene.add(KHILL);
const SKYC = [new THREE.Color('#7cc4ff'), new THREE.Color('#ff9a5c'), new THREE.Color('#0d1836')], HILLC = [new THREE.Color('#3f9a5a'), new THREE.Color('#5a4a52'), new THREE.Color('#0a1424')];
function kwin(k) { const i = Math.min(1, Math.floor(k)), u = Math.min(1, k - i); KSKY.material.color.copy(SKYC[i]).lerp(SKYC[i + 1], u); KHILL.material.color.copy(HILLC[i]).lerp(HILLC[i + 1], u); const s = Math.min(1, k); KSUN.position.y = KW.y + lerp(1.3, -1.9, s); KSUN.material.color.set(s > 0.5 ? '#ff7a2d' : '#fff3b0'); KSUN.visible = k < 1.02; KMOON.material.opacity = Math.max(0, k - 1); KMOON.visible = k > 1.02; }
const KMOONL = new THREE.PointLight('#9db8ff', 0, 40, 1.4); KMOONL.position.set(KW.x - 2, 9, -3); scene.add(KMOONL);
// things in hands
const HANDLE2 = new THREE.Group(); HANDLE2.position.set(0, -1.72, 0); dash.aL.el.add(HANDLE2); HANDLE2.add(at(rbox(0.34, 3.0, 0.34, METAL, 0.12), 0, 0, 0, 0, 0, PI / 2));
const STETH = new THREE.Group(); STETH.position.set(0, -1.14, 0); zara.aR.el.add(STETH); { const d = cyl(0.3, 0.14, METAL, 0, 0, 0, STETH, 18); }
const STNECK = new THREE.Group(); zara.body.add(STNECK); for (const s of [-1, 1]) STNECK.add(at(rbox(0.1, 0.9, 0.1, '#2b2d42', 0.04), s * 0.34, 1.62, 0.56, 0, 0, -s * 0.3)); STNECK.add(at(rbox(0.16, 0.16, 0.16, '#2b2d42', 0.05), 0, 1.2, 0.58));
const ICE = rbox(0.42, 0.42, 0.42, M('#bfe9ff', { transparent: true, opacity: 0.65, roughness: 0.05 }), 0.08); ICE.position.set(0, -1.3, 0); mochi.aR.el.add(ICE); const ICE2 = rbox(0.42, 0.42, 0.42, M('#bfe9ff', { transparent: true, opacity: 0.65, roughness: 0.05 }), 0.08); ICE2.position.set(0, -1.3, 0); dash.aR.el.add(ICE2);
const BUTTER = new THREE.Group(); BUTTER.position.set(0, -1.32, 0); gran.aR.el.add(BUTTER); { const G = M('#f2b632', { roughness: 0.25, metalness: 0.3 }); BUTTER.add(at(rbox(0.5, 0.36, 0.36, G, 0.14), 0, 0, 0)); for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 8), G); c.rotation.z = s * PI / 2; c.position.x = s * 0.4; BUTTER.add(c); } }
const FROD = new THREE.Group(); FROD.position.set(0, -0.9, 0.1); FROD.rotation.x = -1.15; dash.aR.el.add(FROD); FROD.add(at(rbox(0.1, 5.4, 0.1, '#6b4423', 0.04), 0, -2.4, 0), at(rbox(0.3, 0.4, 0.3, '#2b2d42', 0.08), 0, -0.4, 0.2));
const PILLOW = rbox(1.9, 1.3, 0.6, { fab: 'stripes', c: '#ffffff', c2: '#8fcabd', n: 5 }, 0.25); PILLOW.position.set(-0.3, -1.3, 0.75); dash.aL.el.add(PILLOW);
// ---------- sleepover: mats, pillows, blankets on the living-room floor ----------
const BEDS = [[397.0, '#3f66b8', '#ffd43b'], [401.6, '#c0392b', '#f4f1e8']].map(([x, c1, c2]) => { const g = new THREE.Group(); g.position.set(x, 0, -0.9); scene.add(g); rb(2.5, 0.5, 4.5, { fab: 'fleece', c: c1 }, 0, 0.25, 0.3, g, 0.15); rb(2.3, 0.26, 1.5, '#ffffff', 0, 0.13, -2.75, g, 0.1);
  const bl = rb(3.3, 0.18, 2.4, { fab: 'plaid', c: c1, d: '#1b1b22', l: c2, n: 2 }, 0, 2.04, 1.3, g, 0.08); g.userData.bl = bl; return g; });
// ---------- Grandma's purse (a real open bag) ----------
const BAGX = 394.2, BAGZ = 3.95, BAGY = 1.3;
box(2.6, BAGY, 1.5, DARKWOOD, BAGX, BAGY / 2, BAGZ);                                             // footstool
const BAG = new THREE.Group(); BAG.position.set(BAGX, BAGY, BAGZ); scene.add(BAG); { const P = { fab: 'fleece', c: '#8a2f6b' }; box(2.2, 0.12, 1.4, P, 0, 0.06, 0, BAG); box(2.2, 1.9, 0.12, P, 0, 1.0, 0.64, BAG); box(2.2, 0.55, 0.12, P, 0, 0.33, -0.64, BAG);   // the wall on the reaching side is low
  for (const s of [-1, 1]) box(0.12, 1.9, 1.16, P, s * 1.04, 1.0, 0, BAG); const h = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 8, 18, PI), M('#5a1f46')); h.position.set(0, 1.95, 0.64); BAG.add(h); rb(0.3, 0.3, 0.16, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 0, 1.5, 0.76, BAG, 0.08); }
const BFLAP = new THREE.Group(); BFLAP.position.set(0, 2.03, 0.72); BAG.add(BFLAP); box(2.36, 0.12, 1.5, { fab: 'fleece', c: '#742659' }, 0, 0, -0.75, BFLAP);
// ---------- sundown around town: shutters, the snack machine ----------
function shutter(x, yTop, z, w, h) { const g = new THREE.Group(); g.position.set(x, yTop, z); scene.add(g); box(w, h, 0.16, STEEL, 0, -h / 2, 0, g); box(w + 0.3, 0.4, 0.3, '#5b6478', x, yTop + 0.1, z); g.scale.y = 0.02; return g; }
const SHUT = [shutter(2.6, 6.85, -19.22, 7.6, 5.3), shutter(11, 6.85, -19.22, 3.9, 6.8)];
const SNACK = new THREE.Group(); SNACK.position.set(94, 0, -20.4); scene.add(SNACK); box(3.4, 6.8, 1.8, M('#d81b1b', { roughness: 0.4 }), 0, 3.4, 0, SNACK); box(2.4, 3.6, 0.06, '#15151c', -0.2, 4.4, 0.91, SNACK);
{ const cols = ['#ffd43b', '#5fc253', '#3fa7e0', '#ff8fc0', '#ff8a1f', '#b06ad9']; for (let i = 0; i < 9; i++) rb(0.5, 0.6, 0.12, cols[i % 6], -0.95 + (i % 3) * 0.75, 5.6 - Math.floor(i / 3) * 1.1, 0.96, SNACK, 0.05); const l = label('SNACKS', 2.6, 0.6, { bg: '#fffdf2', fg: '#d81b1b' }); l.position.set(0, 6.4, 0.91); SNACK.add(l); box(1.6, 0.7, 0.08, '#15151c', -0.2, 1.3, 0.91, SNACK); box(0.3, 0.9, 0.1, '#15151c', 1.25, 4.2, 0.91, SNACK); }
const SSH = new THREE.Group(); SSH.position.set(-0.2, 6.25, 1.06); SNACK.add(SSH); box(2.5, 3.7, 0.1, STEEL, 0, -1.85, 0, SSH); SSH.scale.y = 0.02;
// ---------- the bakery roof: a vent, a ladder, a donut, a little jelly ----------
const VENT = new THREE.Vector3(9.6, 12.2, -25.4); cyl(0.62, 1.5, METAL, VENT.x, VENT.y + 0.75, VENT.z, scene, 20); { const r = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 8, 24), METAL); r.rotation.x = PI / 2; r.position.set(VENT.x, VENT.y + 1.5, VENT.z); scene.add(r); const d = new THREE.Mesh(new THREE.CircleGeometry(0.56, 24), new THREE.MeshBasicMaterial({ color: '#07070c' })); d.rotation.x = -PI / 2; d.position.set(VENT.x, VENT.y + 1.51, VENT.z); scene.add(d); }
{ const g = new THREE.Group(); g.position.set(-4.1, 0, -22); g.rotation.z = -0.1; scene.add(g); for (const s of [-1, 1]) g.add(at(rbox(0.2, 13.4, 0.2, WOOD, 0.05), 0, 6.7, s * 0.6)); for (let i = 0; i < 11; i++) g.add(at(rbox(0.12, 0.12, 1.2, WOOD, 0.04), 0, 0.7 + i * 1.2, 0)); }
const DONUT = new THREE.Group(); scene.add(DONUT); { const d = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.26, 12, 24), M('#e8a45c', { roughness: 0.6 })); d.rotation.x = PI / 2; DONUT.add(d); const ic = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.2, 10, 24), M('#ff8fc0', { roughness: 0.35 })); ic.rotation.x = PI / 2; ic.position.y = 0.1; DONUT.add(ic); const j = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), M('#d81b3c', { roughness: 0.2 })); j.position.set(0.5, 0.05, 0); j.scale.set(1.4, 0.8, 1); DONUT.add(j); }
const JELLY = new THREE.Group(); scene.add(JELLY); const JB = Array.from({ length: 22 }, (_, i) => { const r = rng(i * 7 + 3); const m = new THREE.Mesh(new THREE.SphereGeometry(0.12 + r() * 0.14, 10, 8), M('#d81b3c', { roughness: 0.15 })); m.userData.v = [(r() - 0.5) * 5.5, 7 + r() * 6, (r() - 0.5) * 5.5]; JELLY.add(m); return m; });
function jelly(t) { JELLY.visible = t > 0; JB.forEach(m => { const [vx, vy, vz] = m.userData.v; m.position.set(VENT.x + vx * t, Math.max(12.32, VENT.y + 1.6 + vy * t - 9 * t * t), VENT.z + vz * t); m.scale.y = m.position.y <= 12.33 ? 0.3 : 1; }); }
// ---------- the envelope ----------
const ENV = new THREE.Group(); scene.add(ENV); box(1.5, 0.05, 1.0, '#fffdf2', 0, 0.025, 0, ENV); { const l = label('DASH +1', 1.4, 0.9, { bg: '#fffdf2', fg: '#1b1b22', border: '#c2185b' }); l.rotation.x = -PI / 2; l.position.y = 0.056; ENV.add(l); }

// ====================== inside the fridge (a set of its own, x = 800) ======================
const PX = 800; { const ICEW = M('#eef6ff', { roughness: 0.25 }); box(16, 0.4, 22, ICEW, PX, -0.2, 6); box(16, 14, 0.4, ICEW, PX, 7, -4.6); for (const s of [-1, 1]) box(0.4, 14, 22, ICEW, PX + s * 8.2, 7, 6);
  for (let i = 0; i < 9; i++) box(16, 0.12, 0.12, METAL, PX, 8.8, -4 + i * 1.0);
  rb(2.2, 2.6, 1.6, '#d9483b', PX - 5.6, 1.3, -3.2, scene, 0.3); { const l = label('JAM', 1.4, 0.7, { bg: '#fffdf2', fg: '#d9483b' }); l.position.set(PX - 5.6, 1.4, -2.38); scene.add(l); }
  rb(2.6, 1.7, 1.9, '#fffdf2', PX + 5.4, 0.85, -3.1, scene, 0.12); { const l = label('LEFTOVERS', 2.3, 0.6, { bg: '#fffdf2', fg: '#2a74f0' }); l.position.set(PX + 5.4, 0.9, -2.13); scene.add(l); }
  const r = rng(12); for (let i = 0; i < 14; i++) { const f = box(0.5, 0.5, 0.04, ['#ff5d8f', '#ffd43b', '#3fa7e0', '#5fc253', '#b06ad9'][i % 5], PX - 6.5 + i * 1.0, 7.6 - Math.abs(sin(i * 0.9)) * 0.5, -4.3); f.rotation.z = PI / 4; f.castShadow = false; } }
const faceP = (draw, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { g.lineCap = 'round'; g.strokeStyle = '#1b1b22'; g.fillStyle = '#1b1b22'; g.lineWidth = 12; draw(g); }), transparent: true })); return m; };
const eyesP = (g, y = 100, r = 16) => { for (const x of [84, 172]) { g.fillStyle = '#1b1b22'; g.beginPath(); g.ellipse(x, y, r, r * 1.5, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 4, y - 8, r * 0.36, r * 0.4, 0, 0, 7); g.fill(); } };
// the pickle
const PICKLE = new THREE.Group(); PICKLE.position.set(PX + 0.9, 0, 2.2); scene.add(PICKLE); { const GR = { fab: 'fleece', c: '#5f9e3a', bump: 3 }; PICKLE.add(at(rbox(1.0, 2.4, 1.0, GR, 0.46), 0, 1.2, 0)); const r = rng(5); for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), M('#4c8a2c')); const a = r() * TAU; b.position.set(cos(a) * 0.48, 0.4 + r() * 1.7, sin(a) * 0.48 - 0.05); PICKLE.add(b); }
  const f1 = faceP((g) => { g.fillStyle = '#1b1b22'; for (const x of [84, 172]) { g.beginPath(); g.ellipse(x, 104, 15, 15, 0, 0, PI); g.fill(); g.fillRect(x - 22, 94, 44, 10); } g.beginPath(); g.moveTo(100, 176); g.lineTo(156, 176); g.stroke(); }, 0.9, 0.9), f2 = faceP((g) => { g.fillStyle = '#1b1b22'; for (const x of [84, 172]) { g.beginPath(); g.ellipse(x, 104, 15, 15, 0, 0, PI); g.fill(); g.fillRect(x - 22, 94, 44, 10); } g.fillStyle = '#3a1016'; g.beginPath(); g.ellipse(128, 178, 22, 17, 0, 0, 7); g.fill(); }, 0.9, 0.9);
  for (const f of [f1, f2]) { f.position.set(0, 1.62, 0.505); PICKLE.add(f); } PICKLE.userData.f = [f1, f2];
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 4), M('#d81b1b', { roughness: 0.4 })); c.rotation.z = s * PI / 2; c.position.set(s * 0.26, 0.92, 0.56); c.scale.z = 0.5; PICKLE.add(c); } PICKLE.add(at(rbox(0.16, 0.18, 0.16, '#a01212', 0.05), 0, 0.92, 0.58)); }
// eggs with party hats
const EGGS = [[-3.4, -1.2, '#ff5d8f'], [-1.9, -2.4, '#3fa7e0'], [-4.4, -2.9, '#ffd43b']].map(([x, z, hc], i) => { const g = new THREE.Group(); g.position.set(PX + x, 0, z); scene.add(g); const e = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 18), M('#fffaf0', { roughness: 0.35 })); e.scale.set(1, 1.28, 1); e.position.y = 0.77; e.castShadow = true; g.add(e);
  const f = faceP((gg) => { eyesP(gg, 104, 15); gg.fillStyle = '#7a1f2b'; gg.beginPath(); gg.moveTo(96, 150); gg.quadraticCurveTo(128, 214, 160, 150); gg.closePath(); gg.fill(); }, 0.8, 0.8); f.position.set(0, 0.85, 0.6); g.add(f); const h = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 12), M(hc)); h.position.set(0, 1.82, 0); g.add(h); g.userData.x = PX + x; return g; });
// broccoli, doing the worm
const BROC = new THREE.Group(); BROC.position.set(PX + 3.5, 0, -1.0); scene.add(BROC); { const b = new THREE.Group(); BROC.add(b); BROC.userData.b = b; b.add(at(rbox(0.6, 1.5, 0.6, '#9fd08a', 0.2), 0, 0.75, 0)); for (const [x, y, z, r] of [[0, 1.9, 0, 0.75], [0.55, 1.6, 0.1, 0.5], [-0.55, 1.6, -0.1, 0.5], [0, 1.6, 0.5, 0.45]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), M('#2f9d55', { flatShading: true })); m.position.set(x, y, z); m.castShadow = true; b.add(m); }
  const f = faceP((gg) => { eyesP(gg, 110, 20); gg.beginPath(); gg.arc(128, 160, 44, 0.15 * PI, 0.85 * PI); gg.stroke(); }, 0.5, 0.5); f.position.set(0, 0.85, 0.31); b.add(f); }
// milk, the DJ
const MILK = new THREE.Group(); MILK.position.set(PX + 0.2, 0, -2.9); scene.add(MILK); { MILK.add(at(rbox(1.3, 1.9, 1.3, '#ffffff', 0.08), 0, 2.45, 0)); const top = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.7, 4), M('#ffffff')); top.rotation.y = PI / 4; top.position.y = 3.75; top.scale.z = 0.5; MILK.add(top); MILK.add(at(rbox(1.34, 0.6, 1.34, '#3fa7e0', 0.06), 0, 2.0, 0));
  const l = label('MILK', 1.0, 0.4, { bg: '#3fa7e0', fg: '#ffffff' }); l.position.set(0, 2.0, 0.68); MILK.add(l); const f = faceP((gg) => { gg.fillStyle = '#15151c'; gg.beginPath(); gg.roundRect(30, 70, 86, 50, 14); gg.roundRect(140, 70, 86, 50, 14); gg.fill(); gg.fillRect(110, 82, 36, 10); gg.beginPath(); gg.arc(128, 170, 36, 0.15 * PI, 0.85 * PI); gg.stroke(); }, 1.0, 1.0); f.position.set(0, 2.8, 0.66); MILK.add(f);
  const hp = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.09, 8, 20, PI), M('#2b2d42')); hp.position.y = 3.0; MILK.add(hp); for (const s of [-1, 1]) MILK.add(at(rbox(0.2, 0.5, 0.5, '#2b2d42', 0.08), s * 0.76, 2.9, 0));
  rb(4.2, 1.5, 1.6, '#2b2d42', 0, 0.75, 1.3, MILK, 0.1); MILK.userData.d = [-1, 1].map(s => { const d = cyl(0.7, 0.08, '#15151c', s * 1.1, 1.56, 1.3, MILK, 24); const c = cyl(0.2, 0.09, '#ff5d8f', s * 1.1, 1.57, 1.3, MILK, 12); box(0.06, 0.1, 0.6, '#fffdf2', 0, 0.01, 0.3, d); return d; }); }
const DISCO = new THREE.Group(); DISCO.position.set(PX - 0.6, 7.2, -0.8); scene.add(DISCO); { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), M('#e8edf5', { metalness: 0.95, roughness: 0.15, flatShading: true })); DISCO.add(b); DISCO.userData.b = b; cyl(0.04, 2.2, '#5b6478', 0, 2.0, 0, DISCO, 6); }
const PLIGHTS = [['#ff3fd0', -4.5], ['#3fe0ff', 4.5]].map(([c, x]) => { const l = new THREE.PointLight(c, 0, 30, 1.2); l.position.set(PX + x, 5.5, 3); scene.add(l); return l; });
const SLIT = [-1, 1].map(s => { const m = box(3, 12, 0.2, FRM, 0, 0, 0); m.userData.s = s; m.castShadow = false; return m; });
function party(t, cx, cy, cz, gap = 0.3) { EGGS.forEach((e, i) => { e.position.y = Math.abs(sin(t * 7 + i * 1.3)) * 0.7; e.rotation.z = sin(t * 7 + i) * 0.2; e.position.x = e.userData.x + sin(t * 3.5 + i * 2) * 0.35; });
  const b = BROC.userData.b; b.rotation.z = -1.25 + sin(t * 6) * 0.25; b.position.set(sin(t * 3) * 0.25, 0.55 + Math.abs(sin(t * 6)) * 0.5, 0); MILK.userData.d.forEach((d, i) => d.rotation.y = t * (i ? 5 : -4)); MILK.rotation.z = sin(t * 7) * 0.05; MILK.position.y = Math.abs(sin(t * 7)) * 0.12;
  DISCO.userData.b.rotation.y = t * 1.6; PLIGHTS.forEach((l, i) => l.intensity = 34 + 26 * sin(t * 7 + i * PI)); SLIT.forEach(m => { m.visible = true; m.position.set(cx + m.userData.s * (1.5 + gap), cy, cz); }); }
// ---------- extra moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.kn = { sky: skyTex([[0, '#050a1f'], [1, '#16264f']]), fog: '#0b1326', far: 300, hs: '#8fa4e6', hg: '#232c48', hi: 1.55, sc: '#9db8ff', si: 0.95, win: '#ffcf70', wi: 1.6, li: 2.2, ex: 1.1 }; CLOUDCOL.kn = CLOUDCOL.night;
MOODS.kdusk = { ...MOODS.dusk, hi: 1.7, hs: '#ffd9c0' }; CLOUDCOL.kdusk = CLOUDCOL.dusk;
MOODS.fridge = { sky: skyTex([[0, '#0a1020'], [1, '#16264f']]), fog: '#16264f', far: 300, hs: '#e8f4ff', hg: '#8fa4c8', hi: 1.5, sc: '#ffffff', si: 1.0, win: '#ffcf70', wi: 1, li: 1, ex: 1.05 }; CLOUDCOL.fridge = CLOUDCOL.night;
const DYNP = [FRD, JLID, ...PADS, ...BEDS, BFLAP, ...SHUT, SSH, ENV, ...PLATES, ...SLIT, ...CURT];
const NOCOL = [JELLY, ...segs, PICKLE, ...EGGS, BROC, MILK, DISCO, DONUT];
const BUTTER2 = BUTTER.clone(); BUTTER2.position.set(-0.55, 0.3, 0.15); BUTTER2.rotation.y = 0.5; BAG.add(BUTTER2);
for (const c of [milo, mom]) { const f = new THREE.Group(); f.position.set(0, -1.05, 0.12); c.aR.el.add(f); f.add(at(rbox(0.08, 1.0, 0.08, METAL, 0.03), 0, -0.5, 0.45, 0.25), at(rbox(0.26, 0.3, 0.06, METAL, 0.02), 0, -1.08, 0.6, 0.25)); FORKS[c.o.name] = f; }
[mail, gran, milo, zara, dash, mom, mochi, painter].forEach(registerColliders);
// bits that get in the way when lying down: Dash's backpack and cap brim, Milo's hood
const BEDHIDE = [...dash.body.children.filter(m => m.isMesh && m.position.z < -0.7), ...dash.neck.children.filter(m => m.isMesh && m.position.z < -0.9), ...milo.body.children.filter(m => m.isMesh && m.position.z < -0.4 && m.position.y > 1.5)];
// cookie-jar lid: k = 0 lying beside the jar, k = 1 screwed on
function lid(k) { const u = sm2(k); JLID.position.set(lerp(1.5, 0, sm2(k / 0.55)), lerp(-0.02, 1.2, sm2(k / 0.4)) + (k > 0.55 ? 0 : 0) + 0.5 * Math.sin(Math.min(1, k / 0.55) * PI), 0); JLID.rotation.y = k > 0.55 ? (k - 0.55) / 0.45 * 9 : 0; if (k >= 1) JLID.position.set(0, 1.2, 0); }
function sm2(k) { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }
function locked(on, clunk = 0) { LOCKED.visible = on; UNLOCKED.visible = !on; FR.position.x = FRX + clunk * 0.05; }
function freset() { curtains(0); PADS.forEach(p => { p.visible = true; p.scale.setScalar(1); }); lid(1); FRD.rotation.y = 0; HANDLE.visible = true; STUBS.visible = false; locked(true); FRGLOW.material.color.set('#ffffff'); FRLEAK.visible = false; FRLIGHT.intensity = 0; KMOONL.intensity = 0; kwin(2); KCLOCK.userData.set(9, 0);
  for (const o of [HANDLE2, STETH, STNECK, ICE, ICE2, BUTTER, FROD, PILLOW, DONUT, JELLY, ENV, BUTTER2, ...Object.values(FORKS), ...BEDS, ...PLATES, ...SLIT, ...segs]) o.visible = false; BUTTER2.visible = true; BEDHIDE.forEach(m => m.visible = true); BEDS.forEach(b => b.userData.bl.position.x = 0);
  BFLAP.rotation.x = 1.9; SHUT.forEach(s => s.scale.y = 1); SSH.scale.y = 1; PLIGHTS.forEach(l => l.intensity = 0); scene.userData.roomClock.rotation.z = -0.75 * TAU; DONUT.scale.set(1, 1, 1); DONUT.rotation.set(0, 0, 0); ENV.rotation.set(0, 0, 0); }
