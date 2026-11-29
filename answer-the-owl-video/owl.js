// ====================== YOU MUST ANSWER THE OWL: the owl, the neighbours' windows, the feather, nightcap and earmuffs ======================
// ---------- the owl: a round grey owl with a pale face disc, big yellow eyes with lids, ear tufts; origin between its feet, facing +z ----------
const FEATHERTEX = (base, mark, n = 9) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.strokeStyle = mark; g.lineWidth = 5; const r = rng(3);
  for (let row = 0; row < n; row++) for (let k = 0; k < 7; k++) { const x = k * 40 + (row % 2) * 20 + (r() - 0.5) * 6, y = 14 + row * (240 / n); g.beginPath(); g.arc(x, y, 13, 0.15 * PI, 0.85 * PI); g.stroke(); } });
const OWLM = new THREE.MeshStandardMaterial({ map: FEATHERTEX('#8a8d93', 'rgba(50,52,60,0.45)'), roughness: 0.85 }), OWLDM = new THREE.MeshStandardMaterial({ map: FEATHERTEX('#6b6e75', 'rgba(35,36,44,0.5)', 7), roughness: 0.85 });
const OWLBM = new THREE.MeshStandardMaterial({ map: FEATHERTEX('#e2dccf', 'rgba(110,96,80,0.55)', 8), roughness: 0.9 }), DISCM = M('#ece6da', { roughness: 0.9 }), LIDM = M('#968c7d', { roughness: 0.9 });
const ball = (r, m, sx, sy, sz, x, y, z, parent) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
const OWL = (() => { const g = new THREE.Group(); g.rotation.order = 'YXZ'; scene.add(g); g.visible = false;
  const body = grp(g, 0, 0, 0); body.rotation.order = 'YXZ';
  const puff = grp(body, 0, 1.3, 0);                                                      // scaled when the feathers puff out
  ball(1, OWLM, 0.98, 1.18, 0.88, 0, 0, 0, puff); ball(1, OWLBM, 0.7, 0.9, 0.42, 0, -0.12, 0.5, puff);
  const head = grp(body, 0, 2.3, 0.02); head.rotation.order = 'YXZ';
  ball(1, OWLM, 1.06, 0.86, 0.9, 0, 0.62, 0, head);
  for (const s of [-1, 1]) { const tf = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.62, 8), OWLDM); tf.position.set(s * 0.62, 1.42, -0.02); tf.rotation.z = -s * 0.42; tf.castShadow = true; head.add(tf); }   // ear tufts
  const EYEY = M('#ffc61a', { roughness: 0.25, emissive: '#ffae00', emissiveIntensity: 0.45 }), PUP = M('#0c0c12', { roughness: 0.15 }), SHINE = M('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.7 });
  const eyes = [-1, 1].map(s => { ball(0.5, DISCM, 1, 1, 0.3, s * 0.42, 0.64, 0.72, head);                                           // the pale face disc around each eye
    const e = grp(head, s * 0.42, 0.66, 0.82); ball(0.3, EYEY, 1, 1, 0.45, 0, 0, 0, e); ball(0.18, PUP, 1, 1, 0.4, 0, 0, 0.08, e); ball(0.055, SHINE, 1, 1, 1, -0.07, 0.08, 0.15, e);
    const lid = grp(e, 0, 0.31, 0.03); ball(0.32, LIDM, 1, 1, 0.5, 0, -0.31, 0, lid); lid.visible = false; e.userData.lid = lid; return e; });
  const brows = [-1, 1].map(s => { const b = at(rbox(0.56, 0.12, 0.1, OWLDM, 0.05), s * 0.42, 1.06, 0.86, 0, 0, s * 0.22); head.add(b); return b; });
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 6), M('#6b5a45', { roughness: 0.4 })); bk.position.set(0, 0.36, 0.9); bk.rotation.set(PI + 0.3, 0, 0); bk.castShadow = true; head.add(bk);
  const jaw = grp(head, 0, 0.3, 0.86); jaw.add(at(rbox(0.2, 0.1, 0.26, '#3a2e22', 0.04), 0, -0.05, 0.08)); jaw.add(at(rbox(0.16, 0.04, 0.2, '#6e2a32', 0.02), 0, 0.01, 0.07));
  const wings = [-1, 1].map(s => { const w = grp(body, s * 0.88, 2.0, -0.05); w.rotation.order = 'ZXY'; ball(1, OWLDM, 0.24, 0.95, 0.62, s * 0.05, -0.82, -0.05, w); return w; });
  const tail = grp(body, 0, 0.55, -0.62); ball(1, OWLDM, 0.42, 0.14, 0.42, 0, 0, -0.2, tail); tail.rotation.x = -0.55;
  const feet = [-1, 1].map(s => { const f = grp(g, s * 0.34, 0, 0.3); for (const a of [-0.4, 0, 0.4]) f.add(at(rbox(0.11, 0.1, 0.36, '#c9a227', 0.04), sin(a) * 0.12, 0.05, 0.12, 0, a, 0)); return f; });
  return { g, body, puff, head, eyes, brows, jaw, wings, tail, feet, EYEY }; })();
function owlReset() { OWL.g.visible = false; OWL.g.scale.setScalar(1); OWL.g.rotation.set(0, 0, 0); OWL.body.position.set(0, 0, 0); OWL.body.rotation.set(0, 0, 0); OWL.puff.scale.set(1, 1, 1);
  OWL.head.rotation.set(0, 0, 0); OWL.head.position.set(0, 2.3, 0.02); OWL.eyes.forEach(e => { e.scale.setScalar(1); e.userData.lid.visible = false; }); OWL.jaw.rotation.x = 0;
  OWL.wings.forEach((w, i) => { w.rotation.set(0, 0, 0); }); OWL.feet.forEach((f, i) => { f.position.set(i ? 0.34 : -0.34, 0, 0.3); }); OWL.tail.rotation.x = -0.55; OWL.brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * 0.22; }); FEATHER.visible = false; }
// pose the owl. o: sc, look (head yaw), tilt (head roll), nod (head pitch), lid 0..1 (eyelids), eyes (eye scale), puff 1.., beak 0..1, fly 0..1, t (flap clock), lean (body pitch), stern (brows)
function owl(x, y, z, ry = 0, o = {}) { const w = OWL, sc = o.sc ?? 0.8; w.g.visible = true; w.g.position.set(x, y, z); w.g.rotation.set(0, ry, 0); w.g.scale.setScalar(sc);
  const t = o.t ?? _T, fly = o.fly ?? 0, breathe = o.still ? 0 : sin(t * 2.1) * 0.018;
  w.body.rotation.set((o.lean ?? 0) + fly * 0.25, 0, o.roll ?? 0); w.body.position.y = fly * 0.2;
  const pf = o.puff ?? 1; w.puff.scale.set(pf * (1 + breathe), pf * (1 + breathe * 0.6), pf * (1 + breathe)); w.head.position.y = 2.3 + (pf - 1) * 1.1; w.head.position.z = 0.02 + (o.crane ?? 0) * 0.5;
  w.head.rotation.set((o.nod ?? 0), o.look ?? 0, o.tilt ?? 0);
  const lid = Math.min(1, Math.max(0, o.lid ?? ((t % 4.3) < 0.14 && !o.still ? 1 : 0))); w.eyes.forEach(e => { e.scale.setScalar(o.eyes ?? 1); e.userData.lid.visible = lid > 0.02; e.userData.lid.scale.set(1.04, Math.max(0.02, lid), 1); });
  w.jaw.rotation.x = 0.75 * (o.beak ?? 0); w.brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * (0.22 + 0.3 * (o.stern ?? 0)); b.position.y = 1.06 + 0.3 * ((o.eyes ?? 1) - 1); });
  const flap = fly > 0 ? fly * (1.35 + sin(t * 15) * 0.75) : (o.ruffle ?? 0) * (0.3 + 0.25 * sin(t * 30));
  w.wings.forEach((wg, i) => { const s = i ? 1 : -1; wg.rotation.set(0, 0, s * flap); });
  w.tail.rotation.x = -0.55 + fly * 0.4; w.feet.forEach((f, i) => { f.position.z = 0.3 - fly * 0.2; f.position.y = (o.step ?? 0) * (i ? Math.max(0, sin(t * 9)) : Math.max(0, -sin(t * 9))) * 0.22; });
  return w; }
// the owl flying from a to b (u 0..1) with an arc; it faces where it goes
function owlFly(a, b, u, t, o = {}) { const k = smooth(Math.min(1, Math.max(0, u))), x = lerp(a[0], b[0], k), z = lerp(a[2], b[2], k), y = lerp(a[1], b[1], k) + sin(k * PI) * (o.arc ?? 1.5);
  return owl(x, y, z, o.ry ?? Math.atan2(b[0] - a[0], b[2] - a[2]), { fly: o.fly ?? 1, t, lean: 0.35, sc: o.sc ?? 0.8, ...o }); }
// the owl's head and beak in world space (for close-ups)
const owlHead = () => { OWL.head.updateWorldMatrix(true, false); return OWL.head.localToWorld(new THREE.Vector3(0, 0.62, 0.3)); };

// ---------- the feather it leaves behind ----------
const FEATHER = (() => { const sh = new THREE.Shape(); sh.moveTo(0, -0.62); sh.quadraticCurveTo(0.32, -0.2, 0.2, 0.42); sh.quadraticCurveTo(0.08, 0.66, 0, 0.7); sh.quadraticCurveTo(-0.14, 0.5, -0.2, 0.2); sh.quadraticCurveTo(-0.26, -0.2, 0, -0.62);
  const tex = canvasTex(128, 256, (g) => { g.fillStyle = '#d9d0c0'; g.fillRect(0, 0, 128, 256); g.strokeStyle = '#7c7266'; g.lineWidth = 5; for (let y = 30; y < 230; y += 26) { g.beginPath(); g.moveTo(10, y + 18); g.lineTo(64, y); g.lineTo(118, y + 18); g.stroke(); } g.strokeStyle = '#efe8da'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 256); g.stroke(); });
  const geo = new THREE.ShapeGeometry(sh, 12); geo.computeBoundingBox(); const uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + 0.35) / 0.7, (p.getY(i) + 0.62) / 1.32);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 })); m.castShadow = true; const g = new THREE.Group(); g.add(m); scene.add(g); g.visible = false; return g; })();

// ---------- the neighbours' windows (far off, x 900..990): a house wall with one open window, a lit room behind it ----------
// the owl perches on the outer sill (top y = WS.sill, z = 0.45); whoever answers stands in the room just behind it
const WS = { sill: 3.025, z: 0, mail: 900, pell: 935, gran: 970, first: 1005 };
const wsLights = [];
function winSet(X, o) { const W0 = 2.6, Y0 = 2.8, Y1 = 9.0, wall = { fab: 'planks', c: o.wall, bump: 1.5 }, paper = { fab: 'stripes', c: o.paper, c2: o.paper2, n: 1, ratio: 0.5 };
  // the outside wall around the opening
  box(12 - W0, 17, 0.6, wall, X - (12 + W0) / 2, 8.5, -0.3); box(12 - W0, 17, 0.6, wall, X + (12 + W0) / 2, 8.5, -0.3); box(2 * W0, Y0, 0.6, wall, X, Y0 / 2, -0.3); box(2 * W0, 17 - Y1, 0.6, wall, X, (17 + Y1) / 2, -0.3);
  for (const s of [-1, 1]) box(0.45, Y1 - Y0 + 0.45, 0.9, WHITE, X + s * (W0 + 0.22), (Y0 + Y1) / 2 + 0.2, 0); box(2 * W0 + 0.9, 0.45, 0.9, WHITE, X, Y1 + 0.22, 0);
  box(2 * W0 + 1.6, 0.35, 2.6, WHITE, X, Y0 + 0.05, -0.15);                                                                           // one sill through the wall: the owl's perch outside, a ledge inside
  for (const s of [-1, 1]) box(1.3, Y1 - Y0, 0.2, { fab: 'planks', c: o.shutter, bump: 1.5 }, X + s * (W0 + 1.2), (Y0 + Y1) / 2, 0.12);
  const eave = box(24.6, 0.7, 3.2, { fab: 'roof', c: o.roof, bump: 2.2 }, X, 17.2, 0.6); eave.rotation.x = 0.18; box(24, 1.6, 0.2, WOOD, X, 16.0, 0.12);
  rb(0.5, 0.7, 0.5, LAMP, X + 5.0, 11.6, 0.35, scene, 0.12); box(0.2, 0.5, 0.2, '#2b2d42', X + 5.0, 12.2, 0.2);
  box(30, 0.3, 24, TX.grass, X, -0.15, 12); bush(X - 6.5, 2.4, 1.0); bush(X + 7, 2.2, 0.9, '#2a8a52');
  // the room: floor, walls, ceiling, a lamp, a picture, a shelf
  box(12, 0.3, 10, { fab: 'planks', c: '#8a5a34', bump: 1.6 }, X, 0.15, -5.6); box(12, 0.3, 10, '#f4ecdc', X, 14.15, -5.6).castShadow = false;
  box(12, 14, 0.4, paper, X, 7, -10.4); for (const s of [-1, 1]) box(0.4, 14, 10, paper, X + s * 6.2, 7, -5.6);
  box(2.8, 2.2, 0.16, DARKWOOD, X - 2.6, 9.6, -10.12); box(2.4, 1.8, 0.1, o.pic, X - 2.6, 9.6, -10.0);
  box(4, 0.25, 1.2, DARKWOOD, X + 3, 6.6, -9.6); for (let i = 0; i < 5; i++) box(0.36, 1.1 + (i % 2) * 0.3, 0.8, ['#c0392b', '#2a74f0', '#ffd43b', '#2f9d55', '#7443e0'][i], X + 1.6 + i * 0.6, 7.3 + (i % 2) * 0.15, -9.6);
  cyl(0.9, 1.2, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 1.4 }), X + 4.6, 9.2, -8.6, scene, 16, 0.55); cyl(0.1, 2.6, DARKWOOD, X + 4.6, 7.4, -8.6, scene, 8); box(1.6, 6.2, 1.4, DARKWOOD, X + 4.6, 3.1, -8.6);
  const L1 = new THREE.PointLight('#ffc98a', 0, 26, 1.3); L1.position.set(X + 2.4, 9, -5); scene.add(L1); L1.userData.i = 36;
  const L2 = new THREE.PointLight('#c9d3ff', 0, 30, 1.2); L2.position.set(X + 2.5, 8, 8); scene.add(L2); L2.userData.i = 26;                                    // moonlight on the owl and the wall
  wsLights.push(L1, L2); return { X }; }
winSet(WS.mail, { wall: '#9fc5e8', shutter: '#27496d', roof: '#4a5568', paper: '#e9eef6', paper2: '#dfe6f2', pic: '#ffd9a0' });
winSet(WS.pell, { wall: '#e9d8a6', shutter: '#3f7d5a', roof: '#5b4a8a', paper: '#cfe3d4', paper2: '#c3dbca', pic: '#a8d8ea' });
winSet(WS.first, { wall: '#d9c2ef', shutter: '#7443e0', roof: '#4a5568', paper: '#fff1c9', paper2: '#f7e6b5', pic: '#f7b7c8' });
winSet(WS.gran, { wall: '#f6e7c8', shutter: '#3f66b8', roof: '#3f66b8', paper: '#f2d7e6', paper2: '#ecccdf', pic: '#c9e4a8' });
const wsOn = (on = 1) => wsLights.forEach(l => { l.intensity = on * l.userData.i; });
// the backdrop behind the window sets: a painted night with houses and trees, far behind
{ const nt = canvasTex(1024, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#060b22'); gr.addColorStop(0.75, '#16295c'); gr.addColorStop(1, '#22407a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512); const r = rng(19);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = 1.2 + r() * 2.4; g.fillRect(r() * 1024, r() * 330, s, s); }
    g.fillStyle = '#0a1430'; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 420 - 40 * Math.sin(x * 0.01) - 20 * Math.sin(x * 0.037)); g.lineTo(1024, 512); g.fill(); });
  const np = new THREE.Mesh(new THREE.PlaneGeometry(260, 100), new THREE.MeshBasicMaterial({ map: nt, fog: false })); np.position.set(955, 30, -60); scene.add(np);
  const nb = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshBasicMaterial({ map: nt, fog: false })); nb.rotation.y = PI; nb.position.set(955, 30, 70); scene.add(nb); }
// where a person stands to answer at window set X (facing the window, +z)
const ANS = (X) => [X, -2.3];

// ---------- the mailman's nightcap, Grandma's earmuffs ----------
const NIGHTCAP = new THREE.Group(); mail.neck.add(NIGHTCAP); { const C = { fab: 'stripes', c: '#3f6fd1', c2: '#f4f4f4', n: 4 }; NIGHTCAP.add(at(rbox(1.78, 0.5, 1.72, { fab: 'rib', c: '#f4f4f4' }, 0.15), 0, 1.5, 0));
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.82, 2.0, 12), fabricMat(C, 2, 2)); cone.position.set(0.25, 2.55, -0.15); cone.rotation.set(-0.35, 0, -0.5); cone.castShadow = true; NIGHTCAP.add(cone);
  const pom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), M('#ffffff')); pom.position.set(0.9, 3.25, -0.6); NIGHTCAP.add(pom); }
NIGHTCAP.visible = false;
const MAILCAP = mail.neck.children.filter(m => m.isMesh && ((Math.abs(m.position.y - 1.42) < 0.01 && Math.abs(m.position.z) < 0.01) || (Math.abs(m.position.y - 1.22) < 0.01 && Math.abs(m.position.z - 0.95) < 0.01) || (Math.abs(m.position.y - 1.45) < 0.01 && Math.abs(m.position.z - 0.8) < 0.01)));
function nightcap(on) { NIGHTCAP.visible = on; MAILCAP.forEach(m => { m.visible = !on; }); }
const MUFFS = new THREE.Group(); gran.neck.add(MUFFS); { const P = { fab: 'fleece', c: '#ff6f91', bump: 1.6 }; for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 12), fabricMat(P, 1, 1)); m.scale.set(0.6, 1, 1); m.position.set(s * 0.98, 0.78, -0.05); MUFFS.add(m); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.08, 8, 24, PI), M('#d94a7a')); band.position.set(0, 0.8, -0.05); MUFFS.add(band); }
MUFFS.visible = false;
registerColliders(mail); registerColliders(gran);

const PORCHL = new THREE.PointLight('#ffd27a', 0, 22, 1.5); PORCHL.position.set(-71.0, 6.6, -13.8); scene.add(PORCHL);
