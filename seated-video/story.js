// ====================== NOBODY STANDS: props ======================
const TAU2 = PI * 2, SEAT = 0.56, TH = 56;
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
// ---------- town hall (x = 56) ----------
{ const g = new THREE.Group(); g.position.set(TH, 0, -27.5); scene.add(g); const ST1 = { fab: 'concrete', c: '#e9e3d3', bump: 1 }, ST2 = '#cfc8b6';
  box(22, 12, 12, ST1, 0, 6.6, 0, g); box(23, 0.6, 13, ST2, 0, 0.3, 0, g); box(24, 1, 14.6, ST2, 0, 13.1, 0.3, g);
  for (const s of [-1, 1]) { const r = box(13.6, 0.6, 15, { fab: 'roof', c: '#7a3b2e', bump: 2 }, s * 5.9, 16.1, 0.3, g); r.rotation.z = -s * 0.42; }
  for (const zz of [7.55, -6.9]) { const sh = new THREE.Shape(); sh.moveTo(-11.6, 0); sh.lineTo(11.6, 0); sh.lineTo(0, 5.1); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), fabricMat(ST1, 4, 2)); m.material.side = THREE.DoubleSide; m.position.set(0, 13.6, zz); g.add(m); }
  for (const dx of [-8.6, -3.2, 3.2, 8.6]) { cyl(0.62, 10.6, '#ffffff', dx, 6.2, 7.6, g, 16); box(1.7, 0.5, 1.7, ST2, dx, 0.85, 7.6, g); box(1.7, 0.5, 1.7, ST2, dx, 11.75, 7.6, g); }
  box(21.4, 0.6, 3.6, ST2, 0, 0.3, 7.8, g); box(21.4, 0.9, 3.6, ST1, 0, 12.45, 7.8, g);
  const l = label('TOWN HALL', 11, 1.5, { bg: '#e9e3d3', fg: '#3a2f25' }); l.position.set(0, 12.45, 9.62); g.add(l);
  box(4.6, 7.6, 0.4, { fab: 'planks', c: '#5a3a22', bump: 1.4 }, 0, 4.4, 6.1, g); rb(0.36, 0.36, 0.36, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 1.5, 4.2, 6.4, g, 0.14);
  for (const dx of [-7.2, 7.2]) { box(3.4, 4.6, 0.3, WHITE, dx, 6, 6.02, g); box(2.8, 4.0, 0.2, WIN, dx, 6, 6.15, g); }
  const ck = cyl(1.35, 0.2, '#fffdf2', 0, 15.5, 7.62, g, 28); ck.rotation.x = PI / 2; box(0.12, 0.95, 0.06, '#1b1b22', 0, 15.9, 7.76, g); box(0.65, 0.12, 0.06, '#1b1b22', 0.28, 15.5, 7.76, g); }
function clearTufts(test) { const m = new THREE.Matrix4(), q = new THREE.Vector3(); for (let i = 0; i < tufts.count; i++) { tufts.getMatrixAt(i, m); q.setFromMatrixPosition(m); if (test(q.x, q.z)) { m.makeScale(0, 0, 0); tufts.setMatrixAt(i, m); } } tufts.instanceMatrix.needsUpdate = true; }
clearTufts((x, z) => Math.abs(x - TH) < 13 && z < -10.8 && z > -36);

// ---------- things to sit on ----------
function chairBase(g, DK) { cyl(0.13, 0.2, DK, 0, 0.22, -0.04, g, 10); for (const a of [PI / 4, -PI / 4]) rb(1.0, 0.1, 0.18, DK, 0, 0.14, -0.04, g, 0.04, 0, a); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), DK); w.position.set(sx * 0.36, 0.1, -0.04 + sz * 0.36); w.castShadow = true; g.add(w); } }
function mkChair(col, kind = 'kid') { const g = new THREE.Group(), FAB = { fab: 'fleece', c: col }, DK = M('#2b2d42', { roughness: 0.5 }); scene.add(g); g.visible = false;
  if (kind === 'rocker') { const WD = { fab: 'planks', c: '#a86b3c', bump: 1.2 };
    rb(1.96, 0.24, 1.0, WD, 0, 0.44, -0.04, g, 0.06); rb(1.9, 0.2, 0.44, { fab: 'knit', c: '#e36f8f' }, 0, 0.66, -0.3, g, 0.09);
    for (let i = 0; i < 5; i++) rb(0.28, 1.8, 0.16, WD, -0.8 + i * 0.4, 1.58, -0.7, g, 0.05); rb(2.1, 0.28, 0.22, WD, 0, 2.54, -0.7, g, 0.08);
    for (const s of [-1, 1]) { rb(0.18, 0.16, 2.7, WD, s * 1.14, 0.3, 0.1, g, 0.06); rb(0.16, 0.2, 0.9, WD, s * 1.06, 0.42, -0.04, g, 0.05);
      for (const z of [-0.9, 1.1]) { const w = cyl(0.28, 0.14, DK, s * 1.32, 0.28, z, g, 16); w.rotation.z = PI / 2; const h = cyl(0.1, 0.16, M('#ffd43b', { metalness: 0.6, roughness: 0.3 }), s * 1.32, 0.28, z, g, 10); h.rotation.z = PI / 2; } }
    return g; }
  rb(1.96, 0.24, 1.0, FAB, 0, 0.44, -0.04, g, 0.1); rb(1.9, 0.2, 0.44, FAB, 0, 0.66, -0.3, g, 0.09); chairBase(g, DK);
  if (kind === 'kid') { rb(1.9, 1.62, 0.22, FAB, 0, 1.49, -0.7, g, 0.1); rb(0.3, 0.4, 0.12, DK, 0, 0.55, -0.66, g, 0.04); }
  if (kind === 'mail') { rb(0.3, 0.14, 1.1, DK, 0, 0.42, -0.95, g, 0.05); rb(0.22, 1.5, 0.14, DK, 0, 1.1, -1.42, g, 0.05); rb(1.7, 1.0, 0.2, FAB, 0, 2.1, -1.42, g, 0.1); }
  return g; }
const CH = { milo: mkChair('#ff8a1f'), zara: mkChair('#b06ad9', 'stool'), dash: mkChair('#2a74f0', 'stool'), mom: mkChair('#22b8a8'), k1: mkChair('#2f9d55'), k2: mkChair('#ff6f91'), t2: mkChair('#d9a441'), painter: mkChair('#e03131'), mail: mkChair('#3a3d4d', 'mail'), gran: mkChair('#a86b3c', 'rocker') };
// Mochi's wagon: floor top at 0.5, she sits with her legs straight out
const WAGON = new THREE.Group(); scene.add(WAGON); { const R = M('#e03131', { roughness: 0.4 }), DK = M('#2b2d42', { roughness: 0.5 });
  rb(2.5, 0.2, 3.6, R, 0, 0.4, 0.9, WAGON, 0.06); for (const s of [-1, 1]) rb(0.14, 0.5, 3.6, R, s * 1.25, 0.74, 0.9, WAGON, 0.05); for (const z of [-0.9, 2.7]) rb(2.64, 0.5, 0.14, R, 0, 0.74, z, WAGON, 0.05);
  for (const s of [-1, 1]) for (const z of [-0.2, 2.0]) { const w = cyl(0.3, 0.16, DK, s * 1.42, 0.3, z, WAGON, 16); w.rotation.z = PI / 2; const h = cyl(0.12, 0.18, '#ffffff', s * 1.42, 0.3, z, WAGON, 10); h.rotation.z = PI / 2; }
  rb(0.1, 0.1, 1.9, DK, 0, 0.75, 3.6, WAGON, 0.04, -0.45); rb(0.7, 0.12, 0.12, DK, 0, 1.18, 4.44, WAGON, 0.05); }
// dust puffs behind fast chairs (sprites: never part of the collision scan)
const PUFFM = new THREE.SpriteMaterial({ map: CLOUDM.map, color: '#e9dcc0', transparent: true, depthWrite: false, opacity: 0.8 });
const PUFFS = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(PUFFM); scene.add(s); return s; });
function puffs(x, y, z, dx, t, n = 8, sc = 1) { for (let i = 0; i < n; i++) { const k = ((t * 1.6 + i / n) % 1), p = PUFFS[i]; p.visible = true; p.position.set(x - dx * (0.6 + k * 5), y + 0.5 + k * 1.3 + sin(i * 2.4) * 0.3, z + sin(i * 1.7) * 0.5); p.scale.setScalar((0.8 + k * 2.2) * sc * (1 - k * 0.3)); } }

// ---------- signs ----------
function standSign(x, z, txt, col = '#d81b1b') { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); cyl(0.12, 4.4, '#8d93a8', 0, 2.2, 0, g, 8); const s = sign(txt, 2.9, 2.5, { fg: col, back: '#d7dbe6' }); s.position.set(0, 3.4, 0.14); g.add(s); return g; }
const NOSTAND = [[-15.4, -11.0], [13.2, -11.0], [43.5, -11.0]].map(([x, z]) => standSign(x, z, 'NO\nSTANDING\nANY TIME'));
const OKSTAND = [[-15.4, -11.0], [13.2, -11.0], [43.5, -11.0]].map(([x, z]) => standSign(x, z, 'STANDING\nIS FINE\nNOW', '#2f9d55'));
const LAWSIGN = new THREE.Group(); LAWSIGN.position.set(36.9, 0, -12.8); scene.add(LAWSIGN); for (const dx of [-1.8, 1.8]) box(0.3, 3.0, 0.3, DARKWOOD, dx, 1.5, 0, LAWSIGN); box(5.0, 4.0, 0.3, DARKWOOD, 0, 4.4, 0, LAWSIGN);
{ const l = label('TOWN LAW No. 1\nTHE MAYOR\nMUST BE THE\nTALLEST IN TOWN', 4.6, 3.6, { bg: '#fffdf2', fg: '#3a2f25', border: '#b9a77c' }); l.position.set(0, 4.4, 0.17); LAWSIGN.add(l); }
// tall plank fence between Milo's yard and the bakery (top at 5.5), with a hedge next to it
const FENCE = { x: -8.3, z: -11.6, top: 5.5 };
{ const P = { fab: 'planks', c: '#b98a5a', bump: 1.6 }; for (let i = 0; i < 12; i++) { const h = 5.3 + (i % 2) * 0.2; box(0.78, h, 0.24, P, FENCE.x - 4.51 + i * 0.82, h / 2, FENCE.z); } box(9.9, 0.3, 0.34, DARKWOOD, FENCE.x, 1.2, FENCE.z - 0.06); box(9.9, 0.3, 0.34, DARKWOOD, FENCE.x, 4.2, FENCE.z - 0.06); }
clearTufts((x, z) => Math.abs(x - FENCE.x) < 6 && z < -10.9 && z > -13);
clearTufts((x, z) => Math.abs(x - 36.9) < 3.4 && z < -10.9 && z > -14);
// kite
const KITE = new THREE.Group(); scene.add(KITE); { const s = new THREE.Shape(); s.moveTo(0, 1.5); s.lineTo(1, 0); s.lineTo(0, -1.9); s.lineTo(-1, 0); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: '#ff2d2d', side: THREE.DoubleSide, roughness: 0.6 })); m.castShadow = true; KITE.add(m);
  box(0.08, 3.4, 0.08, '#fff6e6', 0, -0.2, 0.05, KITE); box(2, 0.08, 0.08, '#fff6e6', 0, 0, 0.05, KITE); for (let i = 0; i < 4; i++) box(0.5, 0.22, 0.05, i % 2 ? '#ffd43b' : '#2a74f0', (i % 2 ? 0.2 : -0.2), -2.4 - i * 0.55, 0, KITE).rotation.z = i % 2 ? 0.5 : -0.5; }
// school yard: a hoop on the ground and one very tall sunflower
const HOOP = new THREE.Group(); HOOP.position.set(113, 0.12, -24); scene.add(HOOP); box(3.2, 2.2, 0.2, '#ffffff', 0, 1.9, -0.5, HOOP); box(1.3, 0.9, 0.06, '#e03131', 0, 1.6, -0.38, HOOP); box(1.1, 0.7, 0.07, '#ffffff', 0, 1.6, -0.375, HOOP); box(0.3, 0.9, 0.3, '#5b6478', 0, 0.45, -0.5, HOOP);
{ const r = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.07, 8, 24), M('#ff6a1f', { roughness: 0.4 })); r.rotation.x = PI / 2; r.position.set(0, 1.2, 0.45); r.castShadow = true; HOOP.add(r); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU2, n = box(0.04, 0.9, 0.04, '#ffffff', Math.cos(a) * 0.6, 0.76, 0.45 + Math.sin(a) * 0.6, HOOP); n.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); n.castShadow = false; } }
const BALL = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 14), M('#e8762c', { roughness: 0.6 })); BALL.castShadow = true; scene.add(BALL);
const SUNF = new THREE.Group(); SUNF.position.set(119, 0.12, -21); scene.add(SUNF); cyl(0.22, 9.4, '#2f8f3f', 0, 4.7, 0, SUNF, 8); for (const [y, s] of [[2.6, 1], [4.4, -1], [6.2, 1]]) rb(1.9, 0.12, 0.9, '#37a04a', s * 1.0, y, 0, SUNF, 0.05, 0, 0, s * 0.35);
{ const hd = grp(SUNF, 0, 9.6, 0.25); hd.rotation.x = 0.5; const c = cyl(1.25, 0.4, { fab: 'brick', c: '#6b3d1a' }.c, 0, 0, 0, hd, 20); c.rotation.x = PI / 2; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU2; rb(0.62, 1.3, 0.14, '#ffd21f', Math.sin(a) * 1.75, Math.cos(a) * 1.75, -0.05, hd, 0.06, 0, 0, -a); } SUNF.userData.hd = hd; }

// ---------- the mayor ----------
const ORANGE = M('#f58a1f', { roughness: 0.5 }), GW = { fab: 'fleece', c: '#f7f7f2' };
function mkSash(w, h, txt = true) { const g = new THREE.Group(); g.add(at(rbox(w, h, 0.06, { fab: 'fleece', c: '#d81b1b' }, 0.02), 0, 0, 0)); for (const s of [-1, 1]) g.add(at(rbox(w, 0.05, 0.065, '#ffd43b', 0.01), 0, s * (h / 2 - 0.04), 0)); if (txt) { const l = label('MAYOR', w * 0.82, h * 0.62, { bg: '#d81b1b', fg: '#ffd43b' }); l.position.z = 0.04; g.add(l); } return g; }
const GOOSE = new THREE.Group(); scene.add(GOOSE); { const u = GOOSE.userData, b = grp(GOOSE, 0, 2.1, 0); u.b = b; b.add(at(rbox(1.3, 1.25, 2.1, GW, 0.5), 0, 0, -0.1), at(rbox(0.7, 0.4, 0.7, GW, 0.16), 0, 0.35, -1.2, 0.5));
  u.legs = [-1, 1].map(s => { const l = grp(GOOSE, s * 0.32, 1.62, -0.05); l.add(at(rbox(0.16, 1.5, 0.16, ORANGE, 0.05), 0, -0.76, 0), at(rbox(0.56, 0.1, 0.74, ORANGE, 0.04), 0, -1.56, 0.2)); return l; });
  u.wings = [-1, 1].map(s => { const w = grp(b, s * 0.7, 0.42, 0.1); w.add(at(rbox(0.14, 0.86, 1.7, { fab: 'fleece', c: '#e9e9e2' }, 0.06), s * 0.04, -0.38, -0.25)); return w; });
  const nk = grp(b, 0, 0.42, 0.72); u.nk = nk; nk.add(at(rbox(0.44, 2.4, 0.44, GW, 0.2), 0, 1.1, 0)); const hd = grp(nk, 0, 2.3, 0); u.hd = hd; hd.add(at(rbox(0.64, 0.58, 0.84, GW, 0.22), 0, 0.2, 0.14), at(rbox(0.38, 0.14, 0.62, ORANGE, 0.05), 0, 0.2, 0.8));
  const jaw = grp(hd, 0, 0.1, 0.5); jaw.add(at(rbox(0.32, 0.1, 0.56, M('#e2700f', { roughness: 0.5 }), 0.04), 0, -0.02, 0.28)); u.jaw = jaw;
  u.brows = []; for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), M('#15151c', { roughness: 0.2 })); e.position.set(s * 0.2, 0.3, 0.55); e.scale.z = 0.5; hd.add(e); const br = at(rbox(0.34, 0.09, 0.08, '#15151c', 0.03), s * 0.2, 0.47, 0.58, 0, 0, -s * 0.5); hd.add(br); u.brows.push(br); }
  const sash = grp(b, 0, 0, 0); u.sash = sash; const f = mkSash(1.5, 0.5); f.position.set(0, 0.0, 0.985); f.rotation.z = 0.5; sash.add(f); for (const s of [-1, 1]) { const sd = mkSash(1.9, 0.5, false); sd.position.set(s * 0.685, -s * 0.36, 0); sd.rotation.set(0, PI / 2, 0); sash.add(sd); } const bk = mkSash(1.5, 0.5, false); bk.position.set(0, 0, -1.185); bk.rotation.z = -0.5; sash.add(bk);
  const hat = grp(hd, 0, 0.5, 0.1); u.hat = hat; const br = cyl(0.72, 0.06, { fab: 'knit', c: '#e3c88a' }.c, 0, 0, 0, hat, 20); cyl(0.36, 0.34, '#e3c88a', 0, 0.2, 0, hat, 16, 0.32); cyl(0.37, 0.1, '#e03131', 0, 0.09, 0, hat, 16); hat.visible = false; const held = grp(hd, 0, 0.1, 1.05); const hs = mkSash(1.7, 0.42); hs.rotation.z = PI / 2; hs.position.y = -0.85; held.add(hs); held.visible = false; u.held = held; GOOSE.visible = false; }
// pose the goose: o = { walk (phase), angry (0..1), flap (0..1), neck (extra pitch), look (head yaw), honk (0..1), sash, hat, swim }
function goose(x, y, z, ry, o = {}) { const u = GOOSE.userData, w = o.walk, s = w === undefined ? 0 : sin(w), a = o.angry || 0; GOOSE.visible = true; GOOSE.position.set(x, y + (w === undefined ? 0 : Math.abs(Math.cos(w)) * 0.12), z); GOOSE.rotation.set(0, ry, s * 0.1);
  u.legs[0].rotation.x = s * 0.6; u.legs[1].rotation.x = -s * 0.6; u.legs.forEach(l => l.visible = !o.swim); u.b.rotation.x = -0.12 + a * 0.3; const np = 0.12 - a * 0.3 + a * 0.95 + (o.neck || 0); u.nk.rotation.set(np, 0, s * 0.08); u.hd.rotation.set(-np - (-0.12 + a * 0.3) + (o.nod || 0), o.look || 0, 0);
  const fl = o.flap || 0; u.wings[0].rotation.z = -0.05 - fl * 1.1; u.wings[1].rotation.z = 0.05 + fl * 1.1; u.jaw.rotation.x = (o.honk || 0) * 0.5; u.brows.forEach((b) => { b.visible = a > 0.3; }); u.sash.visible = o.sash !== false; u.hat.visible = !!o.hat; u.held.visible = !!o.held; return GOOSE; }
// a sash lying on the ground, and one for Milo to wear
const SASHG = new THREE.Group(); scene.add(SASHG); { const f = mkSash(2.2, 0.6); f.rotation.x = -PI / 2; f.position.y = 0.04; SASHG.add(f); const b = mkSash(1.5, 0.6, false); b.rotation.set(-PI / 2, 0, -0.9); b.position.set(0.9, 0.035, 0.7); SASHG.add(b); }
const MSASH = new THREE.Group(); milo.body.add(MSASH); { const f = mkSash(2.5, 0.46); f.position.set(0, 1.0, 0.535); f.rotation.z = -0.72; MSASH.add(f); const b = mkSash(2.5, 0.46, false); b.position.set(0, 1.0, -0.535); b.rotation.z = 0.72; MSASH.add(b); MSASH.visible = false; }
// election, 1987
const PODIUM = new THREE.Group(); scene.add(PODIUM); box(2.6, 2.2, 2.6, { fab: 'planks', c: '#8a5a34', bump: 1.6 }, 0, 1.1, 0, PODIUM); { const l = label('VOTE\nGOOSE', 2.3, 1.7, { bg: '#fffdf2', fg: '#1f3f8f', border: '#d81b1b' }); l.position.set(0, 1.1, 1.31); PODIUM.add(l);
  for (const s of [-1, 1]) box(0.2, 10.4, 0.2, DARKWOOD, s * 3.2, 5.2, -1.6, PODIUM); const bn = label('ELECTION DAY\n1987', 6, 2.2, { bg: '#fffdf2', fg: '#d81b1b', border: '#1f3f8f' }); bn.position.set(0, 9.2, -1.48); PODIUM.add(bn); box(6.2, 2.4, 0.1, '#ffffff', 0, 9.2, -1.56, PODIUM); }
// the mayor's desk, letters, postcard
const DESK = new THREE.Group(); scene.add(DESK); box(5.4, 0.3, 2.8, DARKWOOD, 0, 1.75, 0, DESK); box(5.0, 1.6, 0.2, DARKWOOD, 0, 0.8, 1.1, DESK); for (const s of [-1, 1]) box(0.3, 1.6, 2.4, DARKWOOD, s * 2.4, 0.8, 0, DESK);
{ const l = label('MAYOR MILO', 3.4, 0.7, { bg: '#ffd43b', fg: '#3a2f25' }); l.position.set(0, 0.95, 1.21); DESK.add(l); }
const ENV = (w = 0.95, h = 0.62) => { const g = new THREE.Group(); g.add(at(rbox(w, 0.05, h, '#fffdf2', 0.02), 0, 0, 0)); const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: ENVT, roughness: 0.7 })); f.rotation.x = -PI / 2; f.position.y = 0.03; g.add(f); return g; };
const ENVT = canvasTex(256, 168, (g) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 256, 168); g.strokeStyle = '#c9c2b2'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 96); g.lineTo(256, 0); g.stroke(); g.fillStyle = '#e03131'; g.fillRect(204, 14, 36, 44); g.fillStyle = '#8d93a8'; for (const y of [104, 124]) g.fillRect(60, y, 120, 7); });
const PILE = new THREE.Group(); scene.add(PILE); { const r = rng(9); for (let i = 0; i < 46; i++) { const e = ENV(); const k = i / 46, rad = 1.5 * (1 - k * 0.8); e.position.set((r() - 0.5) * 2 * rad, 0.04 + k * 1.5 + r() * 0.03, (r() - 0.5) * 1.2 * rad); e.rotation.set((r() - 0.5) * 0.25, r() * 6, (r() - 0.5) * 0.25); PILE.add(e); } }
const FLY = Array.from({ length: 10 }, () => { const e = ENV(); scene.add(e); return e; });
const HANDL = ENV(1.0, 0.66); HANDL.position.set(0, -1.12, 0.3); HANDL.rotation.set(1.2, 0, 0); mail.aR.el.add(HANDL);
function paper(w, h, draw) { const g = new THREE.Group(), t = canvasTex(768, Math.round(768 * h / w), draw); const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); f.position.z = 0.02; g.add(f, at(rbox(w, h, 0.03, '#fffdf2', 0.01), 0, 0, 0)); scene.add(g); return g; }
const LET_PELL = paper(2.6, 3.2, (g, W2, H2) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#1b1b22'; g.textAlign = 'center'; g.font = '900 70px Cap, sans-serif'; g.fillText('DEAR MAYOR,', W2 / 2, 150); g.font = '900 170px Cap, sans-serif'; g.fillStyle = '#c81e1e'; g.fillText('BAN', W2 / 2, 400); g.fillText('WHEELS.', W2 / 2, 590); g.fillStyle = '#1b1b22'; g.font = '900 64px Cap, sans-serif'; g.fillText('- MISTER PELL', W2 / 2 + 60, 820); });
const LET_MOCHI = paper(2.6, 3.2, (g, W2, H2) => { g.fillStyle = '#fff6fb'; g.fillRect(0, 0, W2, H2); g.textAlign = 'center'; const cols = ['#e03131', '#2a74f0', '#2f9d55', '#ff8a1f', '#b06ad9', '#19c2b4']; const word = (txt, y, fs) => { g.font = `900 ${fs}px Cap, sans-serif`; let x = W2 / 2 - g.measureText(txt).width / 2; g.textAlign = 'left'; [...txt].forEach((ch, i) => { g.save(); g.translate(x, y + sin(i * 2.3) * 12); g.rotate(sin(i * 1.7) * 0.12); g.fillStyle = cols[i % 6]; g.fillText(ch, 0, 0); g.restore(); x += g.measureText(ch).width; }); };
  word('NO', 220, 190); word('MORE', 400, 190); word('BEDTIME', 580, 150); g.fillStyle = '#ff7fa8'; g.beginPath(); g.ellipse(560, 800, 56, 44, 0, 0, 7); g.fill(); for (const [x, y] of [[484, 740], [530, 700], [592, 700], [638, 740]]) { g.beginPath(); g.ellipse(x, y, 22, 26, 0, 0, 7); g.fill(); } g.fillStyle = '#19c2b4'; g.font = '900 70px Cap, sans-serif'; g.textAlign = 'left'; g.fillText('MOCHI', 90, 830); });
const PCARD = paper(3.4, 2.3, (g, W2, H2) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, W2, H2); g.strokeStyle = '#b9a77c'; g.lineWidth = 5; g.beginPath(); g.moveTo(W2 * 0.56, 40); g.lineTo(W2 * 0.56, H2 - 40); g.stroke(); g.fillStyle = '#2a74f0'; g.fillRect(W2 - 150, 36, 110, 130); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(W2 - 95, 112, 30, 22, 0, 0, 7); g.fill(); g.fillRect(W2 - 82, 62, 12, 50); g.fillStyle = '#f58a1f'; g.fillRect(W2 - 72, 60, 26, 10);
  g.fillStyle = '#8d93a8'; for (const y of [250, 310, 370]) g.fillRect(W2 * 0.61, y, W2 * 0.32, 6); g.fillStyle = '#3a2f25'; g.font = '900 40px Cap, sans-serif'; g.textAlign = 'left'; g.fillText('MAYOR MILO', W2 * 0.61, 240); g.fillText('TOWN HALL', W2 * 0.61, 300); g.fillStyle = '#1b1b22'; g.font = '900 118px Cap, sans-serif'; g.textAlign = 'center'; g.save(); g.translate(W2 * 0.285, H2 * 0.58); g.rotate(-0.08); g.fillText('HONK.', 0, 0); g.restore(); });
// the pond (past the school yard)
const POND = { x: 150, z: -23.5 }; { const w = cyl(9, 0.08, M('#3fa7e0', { roughness: 0.08, metalness: 0.1 }), POND.x, 0.05, POND.z, scene, 40); w.castShadow = false; const r = rng(31); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU2 + r() * 0.1; rb(1.5 + r() * 0.9, 0.5 + r() * 0.3, 1.2 + r() * 0.6, { fab: 'concrete', c: i % 2 ? '#b9bcc6' : '#a3a7b3' }, POND.x + Math.cos(a) * 9.3, 0.2, POND.z + Math.sin(a) * 9.3, scene, 0.2, 0, r() * 3); }
  for (let i = 0; i < 16; i++) { const a = 3.4 + r() * 2.4, d = 7.4 + r() * 1.2; cyl(0.06, 2.6 + r() * 1.4, '#3f8f4f', POND.x + Math.cos(a) * d, 1.4, POND.z + Math.sin(a) * d, scene, 6); const c = cyl(0.16, 0.7, '#6b4423', POND.x + Math.cos(a) * d, 2.8 + r() * 0.5, POND.z + Math.sin(a) * d, scene, 8); }
  for (const [dx, dz, s] of [[-3.5, -3, 1], [2.5, -4.5, 0.8], [4.5, 2, 1.1]]) { const p = cyl(0.9 * s, 0.05, '#3fae4a', POND.x + dx, 0.11, POND.z + dz, scene, 14); p.castShadow = false; } }
clearTufts((x, z) => Math.hypot(x - POND.x, z - POND.z) < 11);
const POND_SIGN = sign('THE POND', 3.2, 1.2, { fg: '#2a74f0' }); POND_SIGN.position.set(POND.x - 10.5, 2.4, POND.z + 8.5); scene.add(POND_SIGN); box(0.25, 2.0, 0.25, WOOD, POND.x - 10.5, 1.0, POND.z + 8.44);
const SASHH = new THREE.Group(); { const h = mkSash(1.8, 0.44); h.rotation.z = PI / 2; h.position.y = -0.9; SASHH.add(h); } SASHH.position.set(0, -1.05, 0.1); milo.aR.el.add(SASHH); SASHH.visible = false;
const ZSKIRT = zara.body.children.find(o => o.isMesh && Math.abs(o.position.y - 0.06) < 0.01);   // pleated skirt: tucked in a little when she sits
const DYNP = [...Object.values(CH), WAGON, KITE, BALL, GOOSE, SASHG, PODIUM, DESK, PILE, ...FLY, LET_PELL, LET_MOCHI, PCARD, ...NOSTAND, ...OKSTAND];
[milo, mail].forEach(registerColliders);
function storyReset() { for (const o of [...Object.values(CH), WAGON, KITE, BALL, GOOSE, SASHG, PODIUM, DESK, PILE, ...FLY, LET_PELL, LET_MOCHI, PCARD, ...OKSTAND]) o.visible = false; NOSTAND.forEach(s => s.visible = true); PUFFS.forEach(p => p.visible = false); MSASH.visible = false; SASHH.visible = false; SASHH.rotation.x = 0; ZSKIRT.scale.z = 1; HANDL.visible = false; SUNF.userData.hd.rotation.x = 0.5; renderer.domElement.style.filter = ''; }
