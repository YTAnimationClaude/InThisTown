// ====================== EVERY KID CARRIES AN EGG: eggs, shells, chicks, the duckling, the hen, the bed, extra pupils ======================
const EGGP = [], EGG_C0 = scene.children.length;   // dynamic props, hidden every frame (eggReset); first scene child added here
const EGGH = 0.95, EGGR = 0.35, ESEG = 64, EPTS = 40;
// smooth egg profile, t = 0 (bottom) .. PI (top); a little wider below the middle
const eggPt = (t) => new THREE.Vector2(Math.max(0.0005, EGGR * Math.sin(t) * (1 + 0.1 * Math.cos(t))), EGGH * (1 - Math.cos(t)) / 2);
const eggRAt = (y) => { let best = 0; for (let i = 0; i <= 200; i++) { const p = eggPt(i / 200 * PI); if (Math.abs(p.y - y) < Math.abs(eggPt(best / 200 * PI).y - y)) best = i; } return eggPt(best / 200 * PI).x; };
function latheEgg(t0, t1, jag = 0) { const pts = []; for (let j = 0; j <= EPTS; j++) pts.push(eggPt(t0 + (t1 - t0) * j / EPTS)); const g = new THREE.LatheGeometry(pts, ESEG);
  if (jag) { const pos = g.attributes.position, rimJ = jag > 0 ? EPTS : 0; for (let i = 0; i <= ESEG; i++) { const k = i * (EPTS + 1) + rimJ, zig = ((i % 4) < 2 ? 1 : -1) * Math.abs(jag) * (0.6 + 0.4 * ((i * 7) % 3) / 2); pos.setY(k, pos.getY(k) + zig); } pos.needsUpdate = true; g.computeVertexNormals(); }
  return g; }
const SHELL = '#fbf5e6';
const ETEX = {};
// the shell texture: the owner's name in pencil (u = 0.5 faces -z of the egg group), and a crack across it (k = 0..1)
function eggTex(name, crack = 0) { const key = name + ':' + Math.round(crack * 20); if (ETEX[key]) return ETEX[key];
  return ETEX[key] = canvasTex(1024, 512, (g, W2, H2) => { g.fillStyle = SHELL; g.fillRect(0, 0, W2, H2); const r = rng(name.length * 13 + 7);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(150,120,80,${0.03 + r() * 0.05})`; g.beginPath(); g.arc(r() * W2, r() * H2, 1 + r() * 2.5, 0, 7); g.fill(); }
    if (name) { g.save(); g.translate(W2 / 2, H2 * 0.52); g.rotate(-0.06); g.fillStyle = '#5d6170'; g.font = '900 104px "Comic Sans MS", "Chalkboard SE", Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 0, 0); g.restore(); }
    if (crack > 0) { g.strokeStyle = '#4a3a2a'; g.lineWidth = 7; g.lineJoin = 'miter'; g.beginPath(); const x0 = W2 * 0.34, x1 = W2 * 0.66, n = 14, upto = Math.max(1, Math.round(n * crack));
      for (let i = 0; i <= upto; i++) { const x = x0 + (x1 - x0) * i / n, y = H2 * 0.5 + (i % 2 ? -15 : 13) + (i % 3) * 3; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      if (crack > 0.6) { g.lineWidth = 6; g.beginPath(); g.moveTo(W2 * 0.45, H2 * 0.47); g.lineTo(W2 * 0.43, H2 * 0.36); g.lineTo(W2 * 0.46, H2 * 0.3); g.moveTo(W2 * 0.57, H2 * 0.53); g.lineTo(W2 * 0.6, H2 * 0.64); g.stroke(); } } }); }
const EGG_WHOLE = latheEgg(0, PI), EGG_CUP = latheEgg(0, 0.56 * PI, 0.05), EGG_CAP = latheEgg(0.56 * PI, PI, -0.05);
const CUP_Y = eggPt(0.56 * PI).y;
function mkEgg(name) { const g = new THREE.Group(); scene.add(g); EGGP.push(g);
  const mat = new THREE.MeshStandardMaterial({ map: eggTex(name), roughness: 0.45 }), inner = new THREE.MeshStandardMaterial({ map: eggTex(name), roughness: 0.6, side: THREE.DoubleSide });
  const whole = new THREE.Mesh(EGG_WHOLE, mat), cup = new THREE.Mesh(EGG_CUP, inner), cap = new THREE.Mesh(EGG_CAP, inner);
  for (const m of [whole, cup, cap]) { m.castShadow = true; m.receiveShadow = true; m.rotation.y = PI; } // u = 0.5 now faces +z of the group
  const capG = new THREE.Group(); capG.position.y = CUP_Y; cap.position.y = -CUP_Y; capG.add(cap); g.add(whole, cup, capG);
  // the beak poking out of the crack
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.17, 16), M('#ff9f1a', { roughness: 0.5 })); beak.rotation.x = PI / 2; beak.position.set(0, EGGH * 0.52, EGGR * 0.98); g.add(beak);
  g.userData = { name, mat, inner, whole, cup, capG, beak }; g.traverse(m => { m.userData.noCollide = true; }); return g; }
// state: crack 0..1 (texture), open 0..1 (the cap lifts off and tumbles), beak 0..1
function eggSet(e, x, y, z, o = {}) { const u = e.userData; e.visible = true; e.position.set(x, y, z); e.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); e.scale.setScalar(o.s || 1);
  const open = o.open || 0; u.whole.visible = open <= 0; u.cup.visible = u.capG.visible = open > 0; const tex = eggTex(u.name, o.crack || 0); u.mat.map = tex; u.inner.map = tex;
  u.capG.position.set(open * 0.45 * (o.capDir ?? 1), CUP_Y + Math.min(open, 0.5) * 0.9 - Math.max(0, open - 0.5) * 1.1, open * 0.1); u.capG.rotation.set(0, 0, -open * 1.9 * (o.capDir ?? 1));
  u.capG.visible = open > 0 && open < (o.capGone ?? 2); u.beak.visible = (o.beak || 0) > 0 && open <= 0; u.beak.position.z = EGGR * (0.86 + 0.2 * (o.beak || 0)); return e; }
const EGG = {}; for (const [k, n] of [['milo', 'MILO'], ['zara', 'ZARA'], ['dash', 'DASH'], ['mochi', 'MOCHI'], ['k1', 'PIP'], ['k2', 'JUNE'], ['k3', 'OLI'], ['k4', 'BEA'], ['k5', 'SAM'], ['k6', 'RUBY'], ['x1', 'NOAH'], ['x2', 'IVY'], ['x3', 'LEO'], ['x4', 'MAE'], ['x5', 'FINN'], ['x6', 'ROSA']]) EGG[k] = mkEgg(n);
// an egg held in a closed fist: the fist grips the lower part, the top half shows above it (world up, whatever the arm does)
const HANDD = 0.86;                       // the fist's centre below the elbow
// placed after the frame's ground() pass (POST), so the fist is where it will be drawn; o.then(e) runs right after (hat, chick in the cup, ...)
const POST = [];
function held(c, arm, fn) { POST.push(() => fn(handOf(c, arm, HANDD))); }
function inFist(c, e, arm = 'aR', o = {}) { e.visible = true; held(c, arm, (h) => { const el = c[arm].el; el.updateWorldMatrix(true, false);
  const ax = new THREE.Vector3(0, -1, 0).transformDirection(el.matrixWorld); if (o.along === false) ax.set(0, 1, 0);
  const p = h.clone().addScaledVector(ax, -0.15 + (o.slide || 0)); eggSet(e, p.x + (o.dx || 0), p.y + (o.dy || 0), p.z + (o.dz || 0), o);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.root.rotation.y + (o.ry || 0)));
  e.quaternion.copy(q); if (o.then) o.then(e, ax); }); return e; }
// arm poses (elbows bend at most 0.8): cradle = fist in front of the chest, up = fist above the head, offer = straight out
const holdP = (c, arm = 'aR', k = 1, inw = 0.22) => { const l = c[arm], s = arm === 'aR' ? 1 : -1; l.sh.rotation.set(-1.15 * k, 0, -s * inw * k); l.el.rotation.set(-0.8 * k, 0, 0); };
const raiseP = (c, arm = 'aR', k = 1) => { const l = c[arm], s = arm === 'aR' ? 1 : -1; l.sh.rotation.set(-2.9 * k, 0, s * (0.1 + 0.15 * Math.sin(k * PI))); l.el.rotation.set(-0.12 * k, 0, 0); };
const offerP = (c, arm = 'aR', k = 1) => { const l = c[arm], s = arm === 'aR' ? 1 : -1; l.sh.rotation.set(-1.35 * k, 0, s * 0.05); l.el.rotation.set(-0.3 * k, 0, 0); };
const earP = (c, arm = 'aR') => { const l = c[arm], s = arm === 'aR' ? 1 : -1; l.sh.rotation.set(-2.35, 0, s * 0.45); l.el.rotation.set(-0.8, 0, 0); };
// both hands: the egg held between the two fists, gripped from the sides (arms forward, turned in until the fists are one egg apart)
function holdBoth(c, k = 1, up = 0, gap = 0.72) { const set = (w) => { for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(-1.45 * k - up, 0, s * 0.04 * k); l.el.rotation.set(0, 0, -s * w * k); } };
  // upper arms straight forward (clear of the chest), forearms bent inwards at the elbow (at most 0.8) until the fists are one egg apart
  let w = 0.6; for (let i = 0; i < 4; i++) { set(w); const a = handOf(c, 'aR', HANDD), b = handOf(c, 'aL', HANDD), d = a.distanceTo(b); w = Math.min(0.8, Math.max(0, w + (d - (0.98 + gap)) / 1.7)); } set(w); }
function inHands(c, e, o = {}) { e.visible = true; POST.push(() => { const a = handOf(c, 'aR', HANDD), b = handOf(c, 'aL', HANDD), m = a.add(b).multiplyScalar(0.5);
  eggSet(e, m.x + (o.dx || 0), m.y - EGGH * 0.42 + (o.dy || 0), m.z + (o.dz || 0), { ...o, ry: c.root.rotation.y + (o.ry || 0) }); if (o.then) o.then(e); }); return e; }
// ---------- Zara's knitted hat and scarf ----------
const KNITR = { fab: 'knit', c: '#e64980' }, KNITW = { fab: 'knit', c: '#fff0f6' };
function mkHat(s = 1) { const g = new THREE.Group(); scene.add(g); EGGP.push(g); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.27 * s, 40, 20, 0, TAU, 0, PI / 2), fabricMat(KNITR, 0.6, 0.4)); dome.castShadow = true; g.add(dome);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.265 * s, 0.05 * s, 12, 40), fabricMat(KNITW, 0.6, 0.2)); band.rotation.x = PI / 2; band.position.y = 0.02 * s; g.add(band);
  const pom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09 * s, 2), fabricMat(KNITW, 0.3, 0.3)); pom.position.y = 0.3 * s; g.add(pom); g.traverse(m => { m.userData.noCollide = true; }); return g; }
const HAT = mkHat(1), CHAT = mkHat(0.8);
const SCARF = new THREE.Group(); scene.add(SCARF); EGGP.push(SCARF); { const yR = EGGH * 0.36, r = eggRAt(yR); const t = new THREE.Mesh(new THREE.TorusGeometry(r + 0.03, 0.055, 12, 48), fabricMat(KNITR, 0.8, 0.2)); t.rotation.x = PI / 2; t.position.y = yR; SCARF.add(t);
  const tail = rbox(0.12, 0.34, 0.04, KNITR, 0.02); tail.position.set(0.12, yR - 0.16, r + 0.07); tail.rotation.z = 0.2; SCARF.add(tail); SCARF.traverse(m => { m.userData.noCollide = true; }); }
// dress an egg: hat on top, scarf round it (they follow the egg)
function eggDress(e, hat = true, scarf = true) { e.updateMatrixWorld(true); if (hat) { HAT.visible = true; HAT.position.copy(e.localToWorld(new THREE.Vector3(0, EGGH - 0.17, 0))); HAT.quaternion.copy(e.quaternion); }
  if (scarf) { SCARF.visible = true; SCARF.position.copy(e.position); SCARF.quaternion.copy(e.quaternion); SCARF.scale.copy(e.scale); } }
// ---------- chicks (origin between the feet; about 0.8 tall) ----------
const CHY = '#ffd93b', CHY2 = '#ffe98a', ORANGE = M('#ff9f1a', { roughness: 0.5 }), EYE = M('#15151c', { roughness: 0.2 });
const sph = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, seg = 32) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), typeof mat === 'string' ? M(mat, { roughness: 0.85 }) : mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; return m; };
const FLUFF = (c) => M(c, { roughness: 0.95 });
function mkBird(kind = 'chick') { const g = new THREE.Group(); scene.add(g); EGGP.push(g); const duck = kind === 'duck', hen = kind === 'hen';
  const col = hen ? '#9a5b2e' : duck ? '#ffe45c' : CHY, col2 = hen ? '#c98a52' : duck ? '#fff1a0' : CHY2, s = hen ? 1.9 : duck ? 1.2 : 1;
  const body = new THREE.Group(); body.position.y = 0.16 * s; g.add(body);
  body.add(sph(0.3 * s, FLUFF(col), 0, 0.26 * s, 0, 1, 0.92, duck ? 1.25 : 1.1), sph(0.2 * s, FLUFF(col2), 0, 0.2 * s, 0.12 * s, 1, 0.9, 1));
  const head = new THREE.Group(); head.position.set(0, 0.56 * s, (duck ? 0.2 : 0.1) * s); body.add(head); head.add(sph(0.2 * s, FLUFF(col), 0, 0, 0));
  for (const sx of [-1, 1]) { head.add(sph(0.034 * s, EYE, sx * 0.1 * s, 0.04 * s, 0.16 * s)); head.add(sph(0.011 * s, M('#ffffff'), sx * 0.104 * s, 0.055 * s, 0.19 * s, 1, 1, 1, 12)); }
  // beak: upper and lower halves (they open to peep, yawn or quack)
  const up = new THREE.Group(), lo = new THREE.Group(); up.position.set(0, -0.01 * s, 0.17 * s); lo.position.set(0, -0.02 * s, 0.17 * s); head.add(up, lo);
  if (duck) { up.add(at(rbox(0.26 * s, 0.05 * s, 0.24 * s, ORANGE, 0.024 * s), 0, 0.015 * s, 0.1 * s)); lo.add(at(rbox(0.22 * s, 0.04 * s, 0.2 * s, M('#f08a10', { roughness: 0.5 }), 0.018 * s), 0, -0.012 * s, 0.09 * s)); }
  else { const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.055 * s, 0.13 * s, 20), ORANGE); c1.rotation.x = PI / 2; c1.scale.y = 1; c1.position.set(0, 0.012 * s, 0.05 * s); c1.scale.set(1, 1, 0.5); up.add(c1);
    const c2 = c1.clone(); c2.position.set(0, -0.01 * s, 0.04 * s); c2.scale.set(0.85, 0.8, 0.4); lo.add(c2); }
  if (hen) { for (const [z, y, r] of [[0.06, 0.2, 0.05], [0.0, 0.23, 0.06], [-0.07, 0.2, 0.05]]) head.add(sph(r * s, M('#d9302c', { roughness: 0.6 }), 0, y * s, z * s)); head.add(sph(0.04 * s, M('#d9302c', { roughness: 0.6 }), 0, -0.1 * s, 0.17 * s, 1, 1.4, 1));
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16 * s, 0.4 * s, 20), FLUFF('#6b3a1c')); tail.position.set(0, 0.42 * s, -0.36 * s); tail.rotation.x = -0.7; tail.castShadow = true; body.add(tail); }
  const wings = []; for (const sx of [-1, 1]) { const w = new THREE.Group(); w.position.set(sx * 0.28 * s, 0.34 * s, 0); body.add(w); w.add(sph(0.12 * s, FLUFF(hen ? '#7a4422' : col), sx * 0.02 * s, -0.08 * s, -0.02 * s, 0.45, 1, 1.2)); wings.push(w); }
  const feet = new THREE.Group(); g.add(feet); for (const sx of [-1, 1]) { const f = new THREE.Group(); f.position.set(sx * 0.1 * s, 0, 0); feet.add(f); f.add(at(rbox(0.04 * s, 0.17 * s, 0.04 * s, ORANGE, 0.015 * s), 0, 0.085 * s, 0));
    if (duck) { const web = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * s, 0.13 * s, 0.025 * s, 3), ORANGE); web.rotation.y = PI; web.scale.set(1, 1, 1.2); web.position.set(0, 0.012 * s, 0.07 * s); f.add(web); }
    else for (const a of [-0.5, 0, 0.5]) { const toe = rbox(0.03 * s, 0.022 * s, 0.13 * s, ORANGE, 0.01 * s); toe.position.set(Math.sin(a) * 0.05 * s, 0.011 * s, Math.cos(a) * 0.05 * s); toe.rotation.y = a; f.add(toe); } }
  g.userData = { body, head, up, lo, wings, feet, s, kind }; g.traverse(m => { m.userData.noCollide = true; }); return g; }
// place a bird: o.peep (0..1 beak open), o.flap, o.bob, o.turn (head yaw), o.sit (feet hidden, body down), o.s scale
function bird(b, x, y, z, ry = 0, o = {}) { const u = b.userData; b.visible = true; b.position.set(x, y, z); b.rotation.set(o.rx || 0, ry, 0); b.scale.setScalar(o.s || 1);
  const pk = o.peep || 0; u.up.rotation.x = -0.35 * pk; u.lo.rotation.x = 0.55 * pk; u.head.rotation.set(o.nod || 0, o.turn || 0, o.tilt || 0);
  u.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (o.flap || 0); }); u.body.position.y = 0.16 * u.s * (o.sit ? 0.15 : 1) + (o.bob || 0); u.feet.visible = !o.sit; u.body.rotation.x = o.lean || 0; return b; }
const CHICK = Array.from({ length: 26 }, () => mkBird('chick')), DUCK = mkBird('duck'), HEN = mkBird('hen');
const peepK = (t, ph = 0, f = 5) => Math.max(0, Math.sin(t * f + ph * 2.3)) ** 6;      // short peeps
// ---------- Mister Pell's tray of eggs (a crate 2.0 wide, so his fists grip its two sides) ----------
const TRAY = new THREE.Group(); scene.add(TRAY); EGGP.push(TRAY); { const W0 = { fab: 'planks', c: '#c79a63', bump: 1 }; box(2.0, 0.12, 2.4, W0, 0, 0.06, 0, TRAY); for (const s of [-1, 1]) { box(2.0, 0.42, 0.12, W0, 0, 0.27, s * 1.14, TRAY); box(0.12, 0.42, 2.16, W0, s * 0.94, 0.27, 0, TRAY); }
  box(1.76, 0.1, 2.16, M('#c8b48e', { roughness: 0.95 }), 0, 0.17, 0, TRAY); TRAY.traverse(m => { m.userData.noCollide = true; }); }
const TRAYE = ['NOAH', 'IVY', 'LEO', 'MAE', 'FINN', 'ROSA'].map(n => mkEgg(n));
function tray(x, y, z, ry = 0, n = 6) { TRAY.visible = true; TRAY.position.set(x, y, z); TRAY.rotation.set(0, ry, 0); TRAY.updateMatrixWorld(true);
  for (let i = 0; i < 6; i++) { const e = TRAYE[i]; if (i >= n) { e.visible = false; continue; } const p = TRAY.localToWorld(new THREE.Vector3(i % 2 ? 0.43 : -0.43, 0.2, -0.75 + Math.floor(i / 2) * 0.75)); eggSet(e, p.x, p.y, p.z, { ry: ry }); } }
// Mister Pell carries the tray in both fists, gripping its sides
function pellTray(c, n = 6) { for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(-1.2, 0, s * 0.0); l.el.rotation.set(-0.3, 0, 0); }
  POST.push(() => { const a = handOf(c, 'aR', HANDD), b = handOf(c, 'aL', HANDD), m = a.add(b).multiplyScalar(0.5); tray(m.x, m.y - 0.3, m.z, c.root.rotation.y, n); }); return c; }
// a white egg cup (smooth turned shape with a foot, a stem and a bowl)
const EGGCUP = new THREE.Group(); scene.add(EGGCUP); EGGP.push(EGGCUP); { const pts = [[0, 0], [0.26, 0], [0.27, 0.03], [0.24, 0.06], [0.1, 0.1], [0.09, 0.2], [0.16, 0.26], [0.27, 0.36], [0.31, 0.47], [0.3, 0.5], [0.27, 0.49], [0.24, 0.38], [0.14, 0.29], [0, 0.28]].map(([r, y]) => new THREE.Vector2(r, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), M('#ffffff', { roughness: 0.3 })); m.castShadow = m.receiveShadow = true; EGGCUP.add(m); EGGCUP.traverse(o => { o.userData.noCollide = true; }); }
function cupEgg(e, x, y, z, ry = 0, o = {}) { EGGCUP.visible = true; EGGCUP.position.set(x, y, z); return eggSet(e, x, y + 0.24, z, { ry, ...o }); }
const HENS = [HEN, mkBird('hen'), mkBird('hen')];
// ---------- a bed in the house (x 406..416, z 14..19, headboard on the east wall), a nightstand, a window at night ----------
const BEDX = 409.6, BEDZ = 16.0, MATY = 2.15;
const BEDG = new THREE.Group(); scene.add(BEDG); { const BW = { fab: 'planks', c: '#b8835a', bump: 1.2 };
  box(9.0, 1.1, 5.0, BW, BEDX + 1.4, 0.75, BEDZ, BEDG); box(0.5, 5.2, 5.4, BW, 415.75, 2.6, BEDZ, BEDG); box(0.5, 2.6, 5.4, BW, 405.9, 1.3, BEDZ, BEDG);
  box(8.6, 0.85, 4.7, '#f4f1ea', BEDX + 1.45, 1.725, BEDZ, BEDG); }
const BLANKET = new THREE.Group(); scene.add(BLANKET); EGGP.push(BLANKET); const BLM = fabricMat({ fab: 'stripes', c: '#4f8fd6', c2: '#3f7fc6', n: 4 }, 3, 2);
{ const m = rbox(6.0, 0.3, 5.0, BLM, 0.12); m.position.set(0, 0, 0); BLANKET.add(m); BLANKET.traverse(o => { o.userData.noCollide = true; }); }
const PILLOW = new THREE.Group(); scene.add(PILLOW); { const m = rbox(1.5, 0.55, 3.9, { fab: 'fleece', c: '#ffffff' }, 0.25); PILLOW.add(m); PILLOW.position.set(414.6, MATY + 0.27, BEDZ); }
{ box(2.4, 2.6, 2.4, { fab: 'planks', c: '#b8835a', bump: 1.2 }, 414.6, 1.3, 20.2); cyl(0.4, 0.3, '#2b2d42', 414.6, 2.75, 20.2, scene, 16); cyl(0.08, 1.2, '#2b2d42', 414.6, 3.4, 20.2, scene, 8);
  const shade = cyl(0.7, 0.9, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 1.1 }), 414.6, 4.3, 20.2, scene, 24, 0.45); shade.castShadow = false;
  // window over the bed: night sky, a moon and stars
  const nt = canvasTex(512, 384, (g, W2, H2) => { const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#0b1636'); gr.addColorStop(1, '#2a4a8a'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2); const r = rng(3);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,230,${0.4 + r() * 0.6})`; g.fillRect(r() * W2, r() * H2 * 0.8, 3, 3); } g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(380, 110, 46, 0, 7); g.fill(); g.fillStyle = '#16264f'; g.beginPath(); g.arc(400, 96, 40, 0, 7); g.fill(); });
  const w = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.3), new THREE.MeshBasicMaterial({ map: nt, fog: false })); w.position.set(415.98, 9.2, BEDZ); w.rotation.y = -PI / 2; scene.add(w);
  for (const dz of [-2.35, 2.35]) box(0.4, 3.9, 0.36, WHITE, 415.85, 9.2, BEDZ + dz); for (const dy of [-1.8, 1.8]) box(0.4, 0.36, 5.06, WHITE, 415.85, 9.2 + dy, BEDZ); box(0.3, 3.3, 0.14, WHITE, 415.9, 9.2, BEDZ); }
const BEDLIGHT = new THREE.PointLight('#ffc27a', 0, 40, 1.4); BEDLIGHT.position.set(413.6, 5.4, 19.6); scene.add(BEDLIGHT);
// lie a character on the bed, face up, head on the pillow (towards +x)
function inBed(c, f = 'smile', dy = 0) { Fl(c, BEDX + 1.1, MATY + 0.8 + dy, BEDZ, -PI / 2, -PI / 2, 0); face(c, f); for (const l of [c.aR, c.aL]) l.sh.rotation.set(0, 0, (l === c.aR ? 1 : -1) * 0.06); BLANKET.visible = true; BLANKET.position.set(408.9, MATY + 1.35 + dy, BEDZ); return c; }
// sit up in bed, back against the pillow, legs under the blanket
function upInBed(c, f = 'smile') { Fl(c, 413.0, MATY + 1.02 + 0.02, BEDZ, 0, -PI / 2, 0); sitP(c, 0.0); for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.5; l.el.rotation.x = 0; } face(c, f); BLANKET.visible = true; BLANKET.position.set(409.4, MATY + 1.2, BEDZ); return c; }
// ---------- extra pupils for the assembly ----------
const k3 = townie('k3', { skin: SKIN[3], shirt: { fab: 'fleece', c: '#22c7b8' }, pants: { fab: 'denim', c: '#3f66b8' }, legArt: jeansArt('#f2c36b'), shoes: '#e03131', dress: ({ neck }) => hairBits(neck, '#e8c36a', [[1.64, 0.55, 1.58, 0, 1.36, -0.02], [1.6, 0.9, 0.5, 0, 0.92, -0.57]]) });
const k4 = townie('k4', { skin: SKIN[0], shirt: { fab: 'stripes', c: '#ffd43b', c2: '#ff8a1f', n: 3 }, pants: { fab: 'fleece', c: '#2b2d42' }, shoes: '#f4f4f4', dress: ({ neck }) => hairBits(neck, '#1b1b22', [[1.66, 0.6, 1.6, 0, 1.34, -0.02], [1.7, 1.4, 0.5, 0, 0.7, -0.62], [0.36, 1.0, 0.9, -0.84, 0.8, -0.1], [0.36, 1.0, 0.9, 0.84, 0.8, -0.1]]) });
const k5 = townie('k5', { skin: SKIN[1], shirt: { fab: 'knit', c: '#8a3fd1' }, cuff: { fab: 'rib', c: '#6a2fa8' }, pants: F.jeans, shoes: '#2a74f0', dress: ({ neck }) => hairBits(neck, '#5b3a22', [[1.64, 0.55, 1.58, 0, 1.36, -0.02], [1.6, 0.9, 0.5, 0, 0.92, -0.57], [0.5, 0.5, 0.5, 0.0, 1.72, 0.0]]) });
const k6 = townie('k6', { skin: SKIN[2], shirt: { fab: 'fleece', c: '#ff8a1f' }, pants: { fab: 'fleece', c: '#5b6478' }, shoes: '#ffd43b', dress: ({ neck }) => hairBits(neck, '#241a14', [[1.66, 0.6, 1.6, 0, 1.34, -0.02], [1.7, 1.6, 0.5, 0, 0.6, -0.62], [1.5, 0.4, 0.36, 0, 1.2, 0.64]]) });
ALL.push(k3, k4, k5, k6); [k3, k4, k5, k6].forEach(c => { c.root.rotation.order = 'YXZ'; });
// ---------- a banner over the school doors for the last day ----------
const BANNER = new THREE.Group(); scene.add(BANNER); EGGP.push(BANNER); { const t = canvasTex(1024, 256, (g, W2, H2) => { g.fillStyle = '#ffd43b'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#e03131'; for (let x = 0; x < W2; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 32, 26); g.lineTo(x + 64, 0); g.fill(); g.beginPath(); g.moveTo(x, H2); g.lineTo(x + 32, H2 - 26); g.lineTo(x + 64, H2); g.fill(); }
    g.fillStyle = '#1b1b22'; g.font = '900 140px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LAST DAY!', W2 / 2, H2 / 2 + 6); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide })); BANNER.add(m); for (const s of [-1, 1]) box(0.08, 0.08, 0.5, '#8d93a8', s * 3.1, 0.7, -0.25, BANNER); }
BANNER.position.set(84, 13.9, -20.4 + 0.3);
// ---------- reset, layers (static props here go on their far set's layer, like roll.js) ----------
DYNP.push(...EGGP);
scene.updateMatrixWorld(true);
{ const skip = new Set([...EGGP, ...ALL.map(c => c.root)]); for (const o of scene.children.slice(EGG_C0)) { if (skip.has(o) || o.isLight || !(o.isMesh || o.isGroup)) continue; const bb = new THREE.Box3().setFromObject(o); if (bb.isEmpty()) continue; const cx = (bb.min.x + bb.max.x) / 2, L = cx > 360 && cx < 432 ? 1 : cx >= 432 ? 2 : 3; o.traverse(m => m.layers.set(L)); } }
function eggReset() { EGGP.forEach(o => { o.visible = false; o.scale.setScalar(1); }); BEDLIGHT.intensity = 0; PILLOW.visible = true; }
// outdoors at the school the sun would light the kids from behind (they face the school): RELIGHT puts the key light behind the camera's left shoulder, as the classroom does
let RELIGHT = false;
function keyLight() { const d = camera.getWorldDirection(new THREE.Vector3()); d.y = 0; d.normalize(); const tp = sun.target.position; sun.position.set(tp.x - d.x * 10 + d.z * 7.5, 60, tp.z - d.z * 10 - d.x * 7.5); }   // steep, so the school's own shadow never reaches the rows
