// ====================== ONE LIE: props ======================
const HZROT = -PI / 2;
const GOLD = M('#ffd43b', { roughness: 0.45, metalness: 0.2 });
function mkTicket(w = 0.8, h = 1.35) { const g = new THREE.Group(); g.add(box(w, h, 0.04, GOLD, 0, 0, 0, new THREE.Group()));
  const vt = new THREE.Group(), hz = new THREE.Group(); g.add(vt, hz); hz.visible = false; g.userData.vt = vt; g.userData.hz = hz;
  for (const s of [1, -1]) { const l = label('ONE\nLIE', w * 0.92, h * 0.6, { bg: '#ffd43b', fg: '#6b3d00' }); l.position.set(0, -h * 0.14, s * 0.026); if (s < 0) l.rotation.y = PI; vt.add(l);
    const m = label('ONE LIE', h * 0.66, w * 0.62, { bg: '#ffd43b', fg: '#6b3d00' }); m.position.set(0, -h * 0.14, s * 0.026); m.rotation.set(0, s < 0 ? PI : 0, HZROT * s); hz.add(m); }
  const hole = new THREE.Group(); for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.12, 18), new THREE.MeshBasicMaterial({ color: '#15151c' })); m.position.set(0, h * 0.33, s * 0.03); if (s < 0) m.rotation.y = PI; hole.add(m); }
  hole.visible = false; g.add(hole); g.userData.hole = hole; g.visible = false; return g; }
// hand tickets: mounted past the right hand, text upright when the arm is raised
const TK = {}; for (const c of [milo, dash, zara, gran, t1, t2, k1, k2, painter, mom]) { const t = mkTicket(); t.position.set(0, -1.62, 0); t.rotation.set(0, 0, PI); c.aR.el.add(t); TK[c.o.name] = t; }
function show(c, k = 1, punched = false, out = 0.3) { c.aR.sh.rotation.set(-2.8 * k, 0, out * k); c.aR.el.rotation.set(0, 0, 0); const t = TK[c.o.name]; t.visible = k > 0.25; t.rotation.set(0, 0, PI); t.userData.hole.visible = punched; t.userData.vt.visible = true; t.userData.hz.visible = false; }
function offer(c, k = 1, punched = false) { c.aR.sh.rotation.set(-1.5 * k, 0, 0.04); c.aR.el.rotation.set(-0.06, 0, 0); const t = TK[c.o.name]; t.visible = k > 0.25; t.rotation.set(0, PI / 2, PI); t.userData.hole.visible = punched; t.userData.vt.visible = false; t.userData.hz.visible = true; }
// the mailman's hole punch, in his left hand
const punch = new THREE.Group(); punch.position.set(0, -1.15, 0); mail.aL.el.add(punch); { const SIL = M('#c9ced8', { metalness: 0.8, roughness: 0.25 });
  punch.userData.j = [at(rbox(0.14, 0.95, 0.3, SIL, 0.04), 0.16, -0.28, 0), at(rbox(0.14, 0.95, 0.3, SIL, 0.04), -0.16, -0.28, 0)]; punch.add(...punch.userData.j, at(rbox(0.56, 0.34, 0.36, '#e03131', 0.08), 0, 0.12, 0)); punch.visible = false; }
function punchP(k = 1, sq = 0, up = -1.5) { mail.aL.sh.rotation.set(up * k, 0, -0.04); mail.aL.el.rotation.set(-0.06, 0, 0); punch.visible = k > 0.25; punch.userData.j[0].position.x = 0.16 - sq * 0.1; punch.userData.j[1].position.x = -0.16 + sq * 0.1; }
// free tickets
const FTS = Array.from({ length: 8 }, () => { const t = mkTicket(); scene.add(t); return t; });
function ft(i, x, y, z, rx = 0, ry = 0, rz = 0, sc = 1, punched = false) { const t = FTS[i]; t.visible = true; t.position.set(x, y, z); t.rotation.set(rx, ry, rz); t.scale.setScalar(sc); t.userData.hole.visible = punched; return t; }
// Dash's hat
const dashHat = new THREE.Group(); dashHat.position.set(0, 1.86, 0); dash.neck.add(dashHat); rb(1.3, 0.9, 1.3, { fab: 'stripes', c: '#ffd43b', c2: '#e03131', n: 3 }, 0, 0.45, 0, dashHat, 0.12); rb(0.9, 0.8, 0.9, { fab: 'stripes', c: '#2a74f0', c2: '#ffffff', n: 3 }, 0, 1.3, 0, dashHat, 0.12); rb(0.5, 0.5, 0.5, '#2f9d55', 0, 1.95, 0, dashHat, 0.12);
const prop = new THREE.Group(); prop.position.set(0, 2.3, 0); dashHat.add(prop); rb(1.9, 0.08, 0.3, '#e03131', 0, 0, 0, prop, 0.03); rb(0.3, 0.08, 1.9, '#e03131', 0, 0, 0, prop, 0.03); dashHat.visible = false;
// Grandma's donut (left hand)
const granDonut = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.2, 8, 16), M('#ff8fc0', { roughness: 0.4 })); granDonut.position.set(0, -1.45, 0); granDonut.rotation.y = PI / 2; gran.aL.el.add(granDonut); granDonut.visible = false;
[milo, dash, zara, gran, t1, t2, k1, k2, painter, mom, mail].forEach(registerColliders);
// doghouse
const DOG = new THREE.Group(); scene.add(DOG); box(3.2, 2.4, 3.4, { fab: 'planks', c: '#c0392b', bump: 1.4 }, 0, 1.2, 0, DOG); for (const s of [-1, 1]) { const r = box(2.3, 0.3, 3.8, { fab: 'roof', c: '#4a3524', bump: 1.5 }, s * 0.86, 3.0, 0, DOG); r.rotation.z = -s * 0.75; }
{ const d = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.7), new THREE.MeshBasicMaterial({ color: '#07070c' })); d.position.set(0, 0.86, 1.71); DOG.add(d); const em = M('#ffffff', { emissive: '#ffe08a', emissiveIntensity: 2 });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), em); e.scale.z = 0.3; e.position.set(s * 0.3, 1.1, 1.74); DOG.add(e); } const l = label('REX', 1.3, 0.5, { bg: '#fff6e6', fg: '#c0392b' }); l.position.set(0, 2.05, 1.72); DOG.add(l); }
// tiny bank between the bakery and the sign shop
{ const g = new THREE.Group(); g.position.set(18.5, 0, -22.6); scene.add(g); box(5.6, 7, 4, { fab: 'concrete', c: '#cfd3dc', bump: 1 }, 0, 3.5, 0, g); box(6.2, 0.7, 4.6, '#8d93a8', 0, 7.35, 0, g); const l = label('BANK', 4.4, 1.2, { bg: '#1f3f8f', fg: '#ffd43b' }); l.position.set(0, 6.0, 2.02); g.add(l);
  const v = cyl(1.7, 0.3, M('#8d93a8', { metalness: 0.7, roughness: 0.3 }), 0, 2.9, 2.05, g, 28); v.rotation.x = PI / 2; const h = cyl(0.5, 0.3, M('#d9a441', { metalness: 0.8, roughness: 0.3 }), 0, 2.9, 2.3, g, 16); h.rotation.x = PI / 2; }
// picnic table with what is left of a cake
const CAKE = new THREE.Group(); scene.add(CAKE); box(3.4, 0.2, 2.2, WOOD, 0, 2.3, 0, CAKE); for (const dx of [-1.4, 1.4]) for (const dz of [-0.8, 0.8]) box(0.22, 2.2, 0.22, WOOD, dx, 1.1, dz, CAKE); cyl(1.0, 0.1, '#ffffff', 0, 2.46, 0, CAKE, 24);
rb(0.5, 0.42, 0.34, '#ff9ec4', 0.25, 2.72, 0.1, CAKE, 0.06, 0, 0.5); for (const [x, z] of [[-0.4, 0.3], [-0.2, -0.4], [0.5, -0.3], [-0.6, -0.1]]) rb(0.12, 0.08, 0.12, '#f3d9a4', x, 2.55, z, CAKE, 0.02);
// lunchbox with a ticket inside: open box (floor + four walls), lid hinged open at the back
const LUNCH = new THREE.Group(); scene.add(LUNCH); { const R = M('#e03131', { roughness: 0.45 }), R2 = M('#b82323', { roughness: 0.5 });
  box(2.1, 0.12, 1.4, R, 0, 0.06, 0, LUNCH); box(2.1, 1.0, 0.1, R, 0, 0.6, 0.65, LUNCH); box(2.1, 1.0, 0.1, R, 0, 0.6, -0.65, LUNCH); box(0.1, 1.0, 1.2, R, 1.0, 0.6, 0, LUNCH); box(0.1, 1.0, 1.2, R, -1.0, 0.6, 0, LUNCH);
  const lid = new THREE.Group(); lid.position.set(0, 1.12, -0.72); lid.rotation.x = -1.95; LUNCH.add(lid); box(2.1, 0.12, 1.4, R2, 0, 0, 0.7, lid); box(0.9, 0.16, 0.16, '#fff6e6', 0, 0.14, 0.7, lid);
  rb(0.8, 0.34, 0.8, '#f3d9a4', -0.5, 0.3, 0.1, LUNCH, 0.06); rb(0.82, 0.08, 0.82, '#7bc86c', -0.5, 0.5, 0.1, LUNCH, 0.03); rb(0.8, 0.2, 0.8, '#f3d9a4', -0.5, 0.64, 0.1, LUNCH, 0.06);
  const t = mkTicket(); t.visible = true; t.position.set(0.45, 1.2, -0.1); t.rotation.set(-0.3, 0, 0.06); LUNCH.add(t); }
// printing press, with a stack of fresh tickets
const PRESS = new THREE.Group(); scene.add(PRESS); box(3.6, 2.2, 2.2, DARKWOOD, 0, 1.1, 0, PRESS); box(3.0, 0.5, 1.8, '#3a3d4d', 0, 2.45, 0, PRESS); { const r = cyl(0.5, 2.6, M('#8d93a8', { metalness: 0.7, roughness: 0.3 }), 0, 3.2, 0, PRESS, 18); r.rotation.z = PI / 2; }
for (const s of [-1, 1]) box(0.25, 1.6, 0.4, '#3a3d4d', s * 1.5, 3.0, 0, PRESS); for (let i = 0; i < 7; i++) { const t = box(0.8, 0.05, 1.35, GOLD, 2.7, 0.33 + i * 0.06, 0.2, PRESS); t.rotation.y = (i % 3 - 1) * 0.12; } box(1.3, 0.3, 1.8, WOOD, 2.7, 0.15, 0.2, PRESS);
// broken vase
const VASE = new THREE.Group(); scene.add(VASE); { const r = rng(21); for (let i = 0; i < 9; i++) rb(0.3 + r() * 0.5, 0.08 + r() * 0.3, 0.3 + r() * 0.4, i % 3 ? '#3f7fd6' : '#f4f4f4', (r() - 0.5) * 2.6, 0.12, (r() - 0.5) * 1.8, VASE, 0.03, 0, r() * 3, r() * 0.4); }
// the dog
const DOGGY = new THREE.Group(); scene.add(DOGGY); { const BR = { fab: 'fleece', c: '#a8672f' }, DK = '#6b3d1a', BK = '#15151c'; const b = new THREE.Group(); DOGGY.add(b); DOGGY.userData.b = b;
  b.add(at(rbox(1.0, 0.9, 2.0, BR, 0.2), 0, 1.25, 0), at(rbox(1.06, 0.96, 0.16, '#e03131', 0.05), 0, 1.25, 0.82));
  const hd = grp(b, 0, 1.75, 1.0); hd.add(at(rbox(0.95, 0.9, 0.9, BR, 0.2), 0, 0.25, 0.25), at(rbox(0.55, 0.42, 0.5, '#d9a066', 0.12), 0, 0.1, 0.85), at(rbox(0.22, 0.16, 0.12, BK, 0.05), 0, 0.24, 1.12), at(rbox(0.46, 0.12, 0.42, '#ffffff', 0.03), 0, -0.19, 0.84));
  for (const s of [-1, 1]) { hd.add(at(rbox(0.22, 0.5, 0.3, DK, 0.08), s * 0.42, 0.55, 0.05, 0, 0, s * 0.25), at(rbox(0.3, 0.07, 0.05, BK, 0.02), s * 0.24, 0.6, 0.71, 0, 0, -s * 0.4)); const e = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), M(BK)); e.position.set(s * 0.24, 0.44, 0.71); hd.add(e); }
  DOGGY.userData.hd = hd; DOGGY.userData.legs = [[-0.32, 0.7], [0.32, 0.7], [-0.32, -0.7], [0.32, -0.7]].map(([x, z]) => { const l = grp(b, x, 0.9, z); l.add(at(rbox(0.32, 0.9, 0.32, BR, 0.1), 0, -0.45, 0), at(rbox(0.36, 0.2, 0.4, DK, 0.08), 0, -0.82, 0.03)); return l; });
  const tl = grp(b, 0, 1.6, -1.0); tl.add(at(rbox(0.2, 0.8, 0.2, DK, 0.08), 0, 0.35, -0.1, -0.5)); DOGGY.userData.tail = tl; DOGGY.scale.setScalar(1.3); DOGGY.visible = false; }
function dogRun(x, z, ry, t) { DOGGY.visible = true; const u = DOGGY.userData, g = sin(t * 18); DOGGY.position.set(x, 0.16 + Math.abs(g) * 0.4, z); DOGGY.rotation.set(0, ry, 0); u.b.rotation.x = g * 0.1; u.legs.forEach((l, i) => l.rotation.x = (i < 2 ? 1 : -1) * g * 0.85); u.tail.rotation.x = sin(t * 25) * 0.4; u.hd.rotation.x = -0.12 + sin(t * 22) * 0.12; }
// ---------- door frames that fully cover the wall edges (no coplanar faces), and a real street outside Milo's front door ----------
for (const s of [-1, 1]) box(0.7, 9.9, 1.0, WHITE, 391.5 + s * 2.6, 4.95, -8.1); box(6.0, 0.8, 1.0, WHITE, 391.5, 9.75, -8.1); box(4.7, 0.7, 0.9, WHITE, 412, 14.45, -8.1);
inDoor.position.x = 389.3; inDoor.scale.x = 4.4 / 4.8;
scene.traverse(m => { if (m.isMesh && m.material === OUTM) { m.position.set(400, 40, -150); m.scale.set(10, 5, 1); } });
{ const X = 391.5; box(160, 0.3, 90, TX.grass, 400, -0.4, -62);
  for (const s of [-1, 1]) box(0.45, 9, 0.45, WHITE, X + s * 6, 4.5, -16);
  box(160, 0.3, 4.6, TX.walk, 400, -0.1, -19.1); box(160, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -21.7); box(160, 0.12, 12, TX.asphalt, 400, -0.2, -28); for (let x = 339.5; x < 460; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, -0.13, -28).castShadow = false;
  for (const z of [-22.6, -33.4]) box(160, 0.02, 0.25, '#f1f1f1', 400, -0.13, z).castShadow = false;
  for (let i = 0; i < 7; i++) box(1.1, 0.02, 9.6, '#f4f4f4', X - 6 + i * 2, -0.125, -28).castShadow = false;
  box(160, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -34.3); box(160, 0.3, 4.2, TX.walk, 400, -0.1, -36.7); mailbox(X + 5.2, -18.2, '#ff8a1f'); lamp(X + 10, -20.4);
  const g = new THREE.Group(); g.position.set(X + 1, 0, -52); scene.add(g); box(18, 10, 12, { fab: 'planks', c: '#9fc5e8', bump: 1.5 }, 0, 5, 0, g); for (const s of [-1, 1]) { const r = box(12, 0.5, 14, { fab: 'roof', c: '#4a5568', bump: 2.2 }, s * 5, 12.9, 0, g); r.rotation.z = -s * 0.6; }
  box(3.4, 6.4, 0.3, { fab: 'planks', c: '#f4f1e8', bump: 1.2 }, 0, 3.2, 6.1, g); for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, WIN, s * 5.4, 5.6, 6.18, g); }
  for (const [x, z, s] of [[X - 16, -48, 1.3], [X + 15, -50, 1.4], [X - 26, -43, 1.1], [X + 26, -44, 1.2], [X - 6, -66, 1.5], [X + 8, -68, 1.4]]) tree(x, z, s); }
const DYNP = [DOG, DOGGY, CAKE, LUNCH, PRESS, VASE, ...FTS]; DOG.visible = false;
function propsReset() { for (const k in TK) TK[k].visible = false; punch.visible = false; FTS.forEach(t => t.visible = false); dashHat.visible = false; granDonut.visible = false; DOGGY.visible = false;
  DOG.position.set(-57.5, 0, -13.5); DOG.rotation.set(0, 0.5, 0); for (const g of [CAKE, LUNCH, PRESS, VASE]) g.visible = false; }
