// ====================== KIDS PUT THE GROWN-UPS TO BED AT SEVEN: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const GLOW = (c0 = 'rgba(255,255,240,1)', c1 = 'rgba(255,220,120,0.55)') => new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, c0); r.addColorStop(0.22, c0); r.addColorStop(0.4, c1); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false });
const SOFT = [];                       // soft things the collision checker ignores: blankets, pillows, paper, books held in the hands
const DYNP = [];                       // solid props that move or hide: checked only while visible
const Y_UP = new THREE.Vector3(0, 1, 0);
const GREY = new THREE.Group(); scene.add(GREY);   // (kept for the shared far-set culling)
// a label whose text is measured first, so it can never run past the border
function fitLabel(text, w, h, opts = {}) { const W2 = 1024, H2 = Math.round(1024 * h / w), g = document.createElement('canvas').getContext('2d'); g.font = '900 100px Cap, sans-serif'; const lines = text.split('\n'), mw = Math.max(...lines.map(l => g.measureText(l).width));
  return label(text, w, h, { ...opts, fs: Math.min(H2 / lines.length * 0.62, (W2 - 190) * 100 / mw) }); }
const fist = (c, arm = 'aR') => { if (!c.floating) ground(c); c[arm].el.updateWorldMatrix(true, false); return c[arm].el.localToWorld(new THREE.Vector3(0, -0.86, 0)); };
const _wp = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const lathe = (pts, seg, mat) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
const sph = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, parent) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 22), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m; };

// ---------- two-bone reach (from the empty-chair episode): the grip (in the forearm) goes to world point F; elbow never sharper than 0.8 rad ----------
const _rv = new THREE.Vector3(), _rf = new THREE.Vector3(), _rp = new THREE.Vector3(), _re = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x1 = new THREE.Vector3(), _x2 = new THREE.Vector3(), _rq = new THREE.Quaternion(), _rq2 = new THREE.Quaternion();
function reach(c, arm, F, grip = [0, -0.85, 0], pole = [0.8, -0.6, -0.1]) { const sh = arm.sh, body = sh.parent; body.updateWorldMatrix(true, false);
  _rf.copy(F); body.worldToLocal(_rf).sub(sh.position); const d = _rf.length(); const [gx, gy, gz] = grip;
  const v = (th) => _rv.set(gx, -1 + gy * Math.cos(th) + gz * Math.sin(th), -gy * Math.sin(th) + gz * Math.cos(th));
  let lo = 0, hi = 0.8; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (v(m).length() > d) lo = m; else hi = m; }
  const th = (lo + hi) / 2; arm.el.rotation.set(-th, 0, 0); v(th).normalize(); _rf.normalize();
  _re.set(_rv.x * _rv.y, -1 + _rv.y * _rv.y, _rv.z * _rv.y); _re.normalize(); _rp.set(pole[0] * Math.sign(sh.position.x), pole[1], pole[2]); _rp.addScaledVector(_rf, -_rp.dot(_rf)).normalize();
  _m1.makeBasis(_rv, _re, _x1.crossVectors(_rv, _re)); _m2.makeBasis(_rf, _rp, _x2.crossVectors(_rf, _rp)); _m2.multiply(_m1.transpose()); sh.quaternion.setFromRotationMatrix(_m2); }

// ---------- a dining chair (from the empty-chair episode); the sitter's hips sit 0.5 behind the seat centre. Local front = +z ----------
const SEAT = 0.52;
function mkDchair(col, wood = '#7a4a2c') { const g = new THREE.Group(); scene.add(g); const WD = { fab: 'planks', c: wood, bump: 1.2 };
  rb(2.6, 0.18, 1.85, WD, 0, SEAT - 0.09, -0.42, g, 0.05); rb(2.4, 0.08, 1.65, { fab: 'knit', c: col }, 0, SEAT + 0.04, -0.38, g, 0.04);
  for (const sx of [-1, 1]) for (const sz of [-1.2, 0.35]) rb(0.22, SEAT - 0.18, 0.22, WD, sx * 1.18, (SEAT - 0.18) / 2, sz, g, 0.04);
  for (const sx of [-1, 1]) rb(0.24, 2.9, 0.24, WD, sx * 1.18, SEAT + 1.45, -1.25, g, 0.05);
  for (const y of [1.3, 1.95, 2.6]) rb(2.4, 0.32, 0.16, WD, 0, SEAT + y, -1.25, g, 0.05);
  return g; }

// ====================== MOM'S ROOM (far off at x 789..813, z 388..404): the double bed, a lamp, a window on the night ======================
const BR = { x: 801, z0: 388, z1: 404, x0: 789, x1: 813, ceil: 13.5, top: 2.25 };
const BED = { x: 794.4, w: 7.6, mom: 796.3, other: 792.5 };          // Mom sleeps on the side nearer the reading chair
const LAMPSHADE = M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 1.4 });
{ const WP = { fab: 'stripes', c: '#5a4a86', c2: '#544480', n: 1, ratio: 0.5 };
  box(26, 0.4, 20, { fab: 'planks', c: '#8a5a34', bump: 1.6 }, BR.x, -0.2, 396); box(26, 0.4, 20, '#f4ecdc', BR.x, BR.ceil + 0.2, 396).castShadow = false;
  const bw = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.5, WP, (xa + xb) / 2, (ya + yb) / 2, BR.z0 - 0.25); bw(BR.x0, 798.4, 0, BR.ceil); bw(803.6, BR.x1, 0, BR.ceil); bw(798.4, 803.6, 0, 5.2); bw(798.4, 803.6, 10.4, BR.ceil);
  for (const x of [798.25, 803.75]) box(0.4, 5.6, 0.8, WHITE, x, 7.8, BR.z0 - 0.1); box(5.9, 0.4, 0.8, WHITE, 801, 10.6, BR.z0 - 0.1); box(6.4, 0.35, 1.3, WHITE, 801, 5.05, BR.z0 + 0.1); box(0.16, 5.2, 0.3, WHITE, 801, 7.8, BR.z0 - 0.3); box(5.2, 0.16, 0.3, WHITE, 801, 7.8, BR.z0 - 0.3);
  for (const s of [-1, 1]) box(0.5, BR.ceil, 20, WP, s < 0 ? BR.x0 - 0.25 : BR.x1 + 0.25, BR.ceil / 2, 396); box(26, BR.ceil, 0.5, WP, BR.x, BR.ceil / 2, BR.z1 + 0.5);
  box(25.8, 1.0, 0.2, '#efe6d2', BR.x, 0.5, BR.z0 + 0.06).castShadow = false;
  const nt = canvasTex(1024, 1024, (g) => { const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#060b22'); gr.addColorStop(0.7, '#14275a'); gr.addColorStop(1, '#22407a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); const r = rng(12);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = 1.5 + r() * 3; g.fillRect(r() * 1024, r() * 760, s, s); }
    g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(300, 300, 70, 0, 7); g.fill();
    g.fillStyle = '#0a1430'; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 900 - 50 * Math.sin(x * 0.006) - 20 * Math.sin(x * 0.02)); g.lineTo(1024, 1024); g.fill();
    for (let i = 0; i < 9; i++) { const x = 60 + i * 110; g.fillStyle = '#0c1838'; g.fillRect(x, 760 + (i % 3) * 20, 70, 200); g.beginPath(); g.moveTo(x - 10, 762 + (i % 3) * 20); g.lineTo(x + 35, 720 + (i % 3) * 20); g.lineTo(x + 80, 762 + (i % 3) * 20); g.fill(); if (i % 2) { g.fillStyle = '#ffcf70'; g.fillRect(x + 22, 800 + (i % 3) * 20, 22, 26); } } });
  const np = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: nt, fog: false })); np.position.set(801, 8, BR.z0 - 9); scene.add(np);
  for (const s of [-1, 1]) rb(1.2, 6.2, 0.3, { fab: 'stripes', c: '#c9b8f0', c2: '#b9a6e6', n: 5 }, 801 + s * 3.4, 7.6, BR.z0 + 0.35, scene, 0.1);
  const rug = canvasTex(512, 256, (g) => { g.fillStyle = '#7a5bd9'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#ffd43b'; g.lineWidth = 12; g.strokeRect(20, 20, 472, 216); g.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(70 + i * 62, 128, 16, 0, 7); g.fill(); } });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(6, 9), new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95 })); rm.rotation.x = -PI / 2; rm.position.set(805.5, 0.03, 397.5); rm.rotation.z = PI / 2; rm.receiveShadow = true; scene.add(rm);
  // the nightstand and its lamp (Mochi switches it off)
  box(2.6, 2.4, 2.0, DARKWOOD, 801, 1.2, BR.z0 + 1.4); cyl(0.5, 0.25, '#d9a441', 801, 2.53, BR.z0 + 1.4, scene, 16); cyl(0.1, 1.2, '#d9a441', 801, 3.2, BR.z0 + 1.4, scene, 8); cyl(0.8, 1.0, LAMPSHADE, 801, 4.2, BR.z0 + 1.4, scene, 16, 0.5);
  rb(0.5, 0.3, 0.4, '#2b2d42', 801.95, 2.55, BR.z0 + 2.0, scene, 0.05);                                                     // the lamp's switch
  // a wardrobe and a dresser with a mirror on the right
  box(4.6, 9.0, 2.2, { fab: 'planks', c: '#b07a4a', bump: 1.4 }, 810.2, 4.5, BR.z0 + 1.2); box(0.1, 8.4, 0.1, '#5a3a22', 810.2, 4.6, BR.z0 + 2.33); for (const s of [-1, 1]) rb(0.18, 0.9, 0.18, '#d9a441', 810.2 + s * 0.4, 4.8, BR.z0 + 2.4, scene, 0.06);
  // pictures: Mochi's drawing of the family, and a sunflower
  const fam = canvasTex(256, 256, (g) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(210, 46, 26, 0, 7); g.fill(); g.lineWidth = 7; g.lineCap = 'round';
    for (const [x, h, c] of [[64, 120, '#2bb5a6'], [128, 84, '#ff8a1f'], [186, 70, '#22c7b8']]) { g.strokeStyle = '#1b1b22'; g.fillStyle = '#f2c79b'; g.beginPath(); g.arc(x, 236 - h - 22, 18, 0, 7); g.fill(); g.stroke(); g.fillStyle = c; g.fillRect(x - 16, 236 - h, 32, h * 0.6); g.beginPath(); g.moveTo(x - 8, 236 - h * 0.4); g.lineTo(x - 12, 236); g.moveTo(x + 8, 236 - h * 0.4); g.lineTo(x + 12, 236); g.stroke(); }
    g.fillStyle = '#2f9d55'; g.fillRect(0, 238, 256, 18); });
  const sf = canvasTex(256, 256, (g) => { g.fillStyle = '#a8d8ea'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#2f9d55'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 250); g.lineTo(128, 130); g.stroke(); g.fillStyle = '#ffc61a'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.ellipse(128 + Math.cos(a) * 46, 100 + Math.sin(a) * 46, 22, 12, a, 0, 7); g.fill(); } g.fillStyle = '#6b3f22'; g.beginPath(); g.arc(128, 100, 32, 0, 7); g.fill(); });
  [[791.4, 8.6, 2.4, 2.4, fam], [806.0, 8.4, 2.2, 2.2, sf]].forEach(([x, y, w, h, tx]) => { box(w + 0.4, h + 0.4, 0.2, DARKWOOD, x, y, BR.z0 + 0.1); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 })); p.position.set(x, y, BR.z0 + 0.25); scene.add(p); });
  // the double bed: headboard, footboard, rails, one mattress
  const z0 = BR.z0 + 0.5; box(BED.w + 0.6, 5.2, 0.4, DARKWOOD, BED.x, 2.6, z0); box(BED.w + 0.6, 2.2, 0.4, DARKWOOD, BED.x, 1.1, z0 + 8.4); for (const s of [-1, 1]) box(0.3, 0.9, 8.0, DARKWOOD, BED.x + s * (BED.w / 2 + 0.15), 1.0, z0 + 4.2);
  const mt = box(BED.w, 0.8, 8.0, '#f4f1e8', BED.x, 1.85, z0 + 4.2); SOFT.push(mt); }
const PILLOW = {};
for (const [nm, x] of [['mom', BED.mom], ['other', BED.other]]) { const p = rb(3.2, 0.5, 1.5, '#ffffff', x, BR.top + 0.18, BR.z0 + 1.55, scene, 0.22); SOFT.push(p); PILLOW[nm] = p; }
const QUILT = rb(BED.w + 0.3, 1.5, 6.0, { fab: 'knit', c: '#7a5bd9', bump: 1.4 }, BED.x, BR.top + 0.7, BR.z0 + 5.6, scene, 0.3); SOFT.push(QUILT);
const bedLight = new THREE.PointLight('#ffc27a', 0, 40, 1.4); bedLight.position.set(801, 6.5, BR.z0 + 3); scene.add(bedLight);
const fillLight = new THREE.PointLight('#9fb4ff', 0, 40, 1.2); fillLight.position.set(803, 9, 400); scene.add(fillLight);
// the quilt from zHead to the foot of the bed; h = its thickness (lumpy over the decoy)
function quilt(zHead, h = 1.5, lift = 0) { const b = QUILT, zEnd = BR.z0 + 8.6; b.visible = true; b.scale.set(1, h / 1.5, (zEnd - zHead) / 6.0); b.position.z = (zEnd + zHead) / 2; b.position.y = BR.top - 0.05 + h / 2; b.rotation.set(lift, 0, 0); }
// the reading chair beside the bed, facing Mom's side (toward -x)
const MCH = mkDchair('#2bb5a6'); MCH.position.set(801.2, 0, 396.6); MCH.rotation.y = -PI / 2 - 0.45;
// the decoy: three pillows in a row under the quilt and a mop on Mom's pillow for hair
const DECOY = new THREE.Group(); scene.add(DECOY); DECOY.visible = false;
{ [[392.0, 0.9], [394.2, 1.0], [396.4, 0.85]].forEach(([z, s], i) => { const p = rb(2.6 * s, 1.0, 2.0, '#ffffff', BED.mom + (i % 2 ? 0.2 : -0.15), BR.top + 0.5, z, DECOY, 0.45); p.rotation.y = (i - 1) * 0.12; });
  const stick = cyl(0.13, 7.5, M('#c98a4b', { roughness: 0.5 }), 0, 0, 0, DECOY, 12); stick.rotation.x = PI / 2; stick.position.set(BED.mom + 0.1, BR.top + 0.75, 394.0);
  const MOPM = M('#e9e2cf', { roughness: 0.95 }), MOPD = M('#cfc6ae', { roughness: 0.95 }); const r = rng(8);
  cyl(0.42, 0.5, M('#2a74f0'), BED.mom + 0.1, BR.top + 0.75, 390.2, DECOY, 16).rotation.x = PI / 2;                       // the mop's blue collar
  const C0 = new THREE.Vector3(BED.mom + 0.1, BR.top + 0.62, 390.5), Y1 = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 56; i++) { const ph = -1.35 + 2.7 * (i / 55) + (r() - 0.5) * 0.12, len = (0.85 + r() * 0.4) * (1 + 0.6 * Math.abs(Math.sin(ph))), dip = 0.05 + r() * 0.2; const dir = new THREE.Vector3(Math.sin(ph), -dip, -Math.cos(ph)).normalize();
    const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, len, 6), i % 3 ? MOPM : MOPD); s2.castShadow = true; s2.quaternion.setFromUnitVectors(Y1, dir); s2.position.copy(C0).addScaledVector(dir, len / 2 + 0.2); s2.position.y += (i % 2) * 0.07; DECOY.add(s2); } }
SOFT.push(DECOY);
// lumps in the quilt over the decoy (shown with it, before the corner is lifted)
const LUMPS = new THREE.Group(); scene.add(LUMPS); LUMPS.visible = false; { const QM = fabricMat({ fab: 'knit', c: '#7a5bd9', bump: 1.4 }, 2, 2); [[BED.mom - 0.1, 390.6, 1.25, 0.55], [BED.mom + 0.2, 392.6, 1.4, 0.7], [BED.mom - 0.2, 394.6, 1.3, 0.6], [BED.mom + 0.1, 396.4, 1.1, 0.45]].forEach(([x, z, r, h]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 18), QM); m.scale.set(1.25, h, 1.0); m.position.set(x, BR.top + 1.75, z); m.castShadow = m.receiveShadow = true; LUMPS.add(m); }); } SOFT.push(LUMPS);

// ====================== THE STORYBOOKS ======================
const PW = 1.62, PH = 2.05;                                   // one page of the picture book
const PAPER = '#fffaf0';
// one page: a picture (fn) and a line of text, a page number
function pageTex(num, text, pic, o = {}) { return canvasTex(512, 670, (g, W2, H2) => { g.fillStyle = o.bg || PAPER; g.fillRect(0, 0, W2, H2); const r = rng(num * 7 + 3);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(120,90,40,${0.02 + r() * 0.03})`; g.fillRect(r() * W2, r() * H2, 3, 3); }
    if (pic) { g.save(); g.translate(0, o.picY ?? 196); pic(g, W2, H2); g.restore(); }
    if (text) { g.fillStyle = '#2b2440'; g.textAlign = 'center'; const lines = text.split('\n'); let fs = o.fs || 56; g.font = `900 ${fs}px Cap, sans-serif`; const mw = Math.max(...lines.map(l => g.measureText(l).width)); if (mw > W2 - 60) { fs *= (W2 - 60) / mw; g.font = `900 ${fs}px Cap, sans-serif`; }
      const y0 = o.ty ?? (pic ? 64 + (lines.length - 1) * fs * 0.575 + fs * 0.4 : 300); lines.forEach((l, i) => g.fillText(l, W2 / 2, y0 + i * fs * 1.15 - (lines.length - 1) * fs * 0.575)); }
    if (num) { g.fillStyle = '#8a7a66'; g.font = '900 34px Cap, sans-serif'; g.textAlign = 'center'; g.fillText(String(num), W2 / 2, H2 - 22); } }); }
const SKYPIC = (top = '#bfe3fb', bot = '#fff6dc') => (g, W2) => { const gr = g.createLinearGradient(0, 30, 0, 430); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.beginPath(); g.roundRect(30, 30, W2 - 60, 400, 24); g.fill(); };
// ---------- the bedtime book Milo reads to Mom, and Mom's own chapter book ----------
const drawBear = (g, x, y, s = 1, o = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#a8703a'; g.strokeStyle = '#5a3a22'; g.lineWidth = 6;
  for (const ex of [-46, 46]) { g.beginPath(); g.arc(ex, -62, 22, 0, 7); g.fill(); g.stroke(); }
  g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e3c08a'; g.beginPath(); g.ellipse(0, 26, 30, 22, 0, 0, 7); g.fill(); g.fillStyle = '#1b1b22'; g.beginPath(); g.ellipse(0, 14, 10, 7, 0, 0, 7); g.fill();
  g.lineWidth = 5; g.strokeStyle = '#1b1b22'; if (o.sleep) { for (const ex of [-26, 26]) { g.beginPath(); g.arc(ex, -12, 10, 0.1 * PI, 0.9 * PI); g.stroke(); } } else { g.fillStyle = '#1b1b22'; for (const ex of [-26, 26]) { g.beginPath(); g.arc(ex, -14, 8, 0, 7); g.fill(); } }
  if (o.yawn) { g.fillStyle = '#5a1620'; g.beginPath(); g.ellipse(0, 44, 14, 18, 0, 0, 7); g.fill(); }
  if (o.cap) { g.fillStyle = '#3f66b8'; g.beginPath(); g.moveTo(-60, -50); g.quadraticCurveTo(10, -140, 90, -100); g.lineTo(40, -40); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(92, -100, 14, 0, 7); g.fill(); }
  g.restore(); };
const PAGES = {
  b1: pageTex(1, 'ONCE THERE WAS\nA SLEEPY BEAR.', (g, W2) => { SKYPIC('#1d2f6a', '#3a4f80')(g, W2); g.fillStyle = '#fff6a0'; g.beginPath(); g.arc(400, 110, 34, 0, 7); g.fill(); drawBear(g, 230, 300, 1.1); }),
  b2: pageTex(2, 'HE YAWNED\nA BIG YAWN.', (g, W2) => { SKYPIC('#1d2f6a', '#3a4f80')(g, W2); drawBear(g, 250, 290, 1.25, { yawn: true }); }),
  b3: pageTex(3, 'AND HE WENT\nTO SLEEP.', (g, W2) => { SKYPIC('#0f1f4a', '#2a3f70')(g, W2); drawBear(g, 250, 300, 1.15, { sleep: true, cap: true }); g.fillStyle = '#ffffff'; g.font = '900 48px Cap, sans-serif'; g.fillText('Z', 380, 150); g.font = '900 34px Cap, sans-serif'; g.fillText('Z', 420, 110); }),
  n1: pageTex(0, '', (g) => { g.translate(0, -196); g.fillStyle = '#4a4458'; for (let i = 0; i < 15; i++) { g.fillRect(50, 70 + i * 36, 412 - (i % 4 === 3 ? 140 : 0), 12); } }, { bg: '#f7f2e4' }),
  n2: pageTex(0, '', (g) => { g.translate(0, -196); g.fillStyle = '#2b2440'; g.font = '900 44px Cap, sans-serif'; g.textAlign = 'center'; g.fillText('CHAPTER 12', 256, 90); g.fillStyle = '#4a4458'; for (let i = 0; i < 12; i++) g.fillRect(50, 150 + i * 36, 412 - (i % 5 === 4 ? 160 : 0), 12); }, { bg: '#f7f2e4' }),
  blank: pageTex(0, '', null),
};
const COVER = canvasTex(512, 670, (g, W2, H2) => { g.fillStyle = '#2a3f8f'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#ffd43b'; g.fillRect(0, 0, W2, 18); g.fillRect(0, H2 - 18, W2, 18);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = '900 60px Cap, sans-serif'; g.fillText('THE SLEEPY', W2 / 2, 120); g.fillText('BEAR', W2 / 2, 190);
  g.fillStyle = '#3a54a8'; g.beginPath(); g.arc(W2 / 2, 430, 150, 0, 7); g.fill(); g.fillStyle = '#fff6a0'; g.beginPath(); g.arc(W2 / 2 + 110, 320, 26, 0, 7); g.fill(); drawBear(g, 256, 450, 1.2, { sleep: true, cap: true }); });
const NOVELC = canvasTex(512, 670, (g, W2, H2) => { g.fillStyle = '#2f7d5a'; g.fillRect(0, 0, W2, H2); g.strokeStyle = '#f2d16b'; g.lineWidth = 10; g.strokeRect(30, 30, W2 - 60, H2 - 60);
  g.fillStyle = '#f2d16b'; g.textAlign = 'center'; g.font = '900 64px Cap, sans-serif'; g.fillText('THE', W2 / 2, 200); g.fillText('MIDNIGHT', W2 / 2, 280); g.fillText('GARDEN', W2 / 2, 360); g.beginPath(); g.arc(W2 / 2, 500, 50, 0, 7); g.fill(); g.fillStyle = '#2f7d5a'; g.beginPath(); g.arc(W2 / 2 + 22, 490, 44, 0, 7); g.fill(); });
const BACKC = canvasTex(256, 335, (g, W2, H2) => { g.fillStyle = '#2a74f0'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#ffd43b'; g.fillRect(0, 0, W2, 9); g.fillRect(0, H2 - 9, W2, 9); });
const pmat = (tx) => new THREE.MeshStandardMaterial({ map: tx, roughness: 0.75, side: THREE.FrontSide });
// a picture book: two halves hinged at the spine (local x = 0); half.rotation.y opens it. Local: pages face +z when open flat, top = +y
function mkBook(o = {}) { const w = o.w || PW, h = o.h || PH, th = o.th || 0.07, blk = o.blk || 0.05; const g = new THREE.Group(); scene.add(g); const CV = M(o.board || '#2a74f0', { roughness: 0.5 });
  const half = (s) => { const hg = new THREE.Group(); g.add(hg); const pg = new THREE.Group(); hg.add(pg);
    rb(w + 0.04, h + 0.06, th, CV, s * (w / 2 + 0.02), 0, -th / 2 - blk, pg, 0.02);                       // board
    box(w - 0.04, h - 0.04, blk, PAPER, s * (w / 2), 0, -blk / 2, pg).castShadow = false;                 // the page block
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.06), pmat(PAGES.blank)); face.position.set(s * w / 2, 0, 0.006); pg.add(face);
    const out = new THREE.Mesh(new THREE.PlaneGeometry(w, h + 0.04), pmat(s > 0 ? (o.cover || COVER) : BACKC)); out.rotation.y = PI; out.position.set(s * (w / 2 + 0.02), 0, -th - blk - 0.004); pg.add(out);
    return { hg, face, out }; };
  const R = half(1), L = half(-1);
  // the page that turns: pivots on the spine
  const fp = new THREE.Group(); g.add(fp); const ff = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.06), pmat(PAGES.blank)); ff.position.set(w / 2, 0, 0.012); fp.add(ff);
  const fb = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.06), pmat(PAGES.blank)); fb.rotation.y = PI; fb.position.set(w / 2, 0, 0.008); fp.add(fb); fp.visible = false;
  box(0.08, h + 0.06, th + blk, CV, 0, 0, -(th + blk) / 2, g);                                            // spine
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return { g, R, L, fp, ff, fb, w, h }; }
// open: 0 closed .. 1 flat; spread [left tex, right tex]; turn: 0..1 the right page turning over to the left (front = old right, back = new left)
function bookSet(b, open = 0.92, spread = ['blank', 'blank'], turn = -1, next = null) { const a = (1 - open) * PI / 2;
  b.R.hg.rotation.y = -a; b.L.hg.rotation.y = a; b.L.face.material.map = PAGES[spread[0]] || spread[0]; b.R.face.material.map = PAGES[spread[1]] || spread[1];
  if (turn >= 0 && turn <= 1 && next) { b.fp.visible = true; b.fp.rotation.y = -a - (PI - 2 * a) * smooth(turn); b.ff.material.map = PAGES[spread[1]] || spread[1]; b.fb.material.map = PAGES[next[0]] || next[0];
    b.R.face.material.map = PAGES[next[1]] || next[1]; if (turn > 0.5) b.L.face.material.map = PAGES[spread[0]] || spread[0]; } else b.fp.visible = false; }
const BOOK = mkBook(); BOOK.g.visible = false; SOFT.push(BOOK.g);
// hold an open book in front of a reader: both hands on the outer edges; dist forward, up from the shoulders, tilt back toward the eyes
const _bq = new THREE.Quaternion(), _be = new THREE.Euler();
function holdBook(c, b, o = {}) { const ry = c.root.rotation.y + (o.yaw || 0); c.root.updateMatrixWorld(true);
  const sh = _wp(c.aR.sh).add(_wp(c.aL.sh)).multiplyScalar(0.5); const fw = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), sd = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry));
  const ctr = sh.clone().addScaledVector(fw, o.dist ?? 1.75); ctr.y += o.up ?? -0.35; b.g.visible = true; b.g.position.copy(ctr);
  b.g.rotation.set(0, 0, 0); b.g.rotation.order = 'YXZ'; b.g.rotation.y = ry + PI + (o.spin || 0); b.g.rotation.x = -(o.tilt ?? 0.75);   // pages face up toward the reader
  b.g.updateMatrixWorld(true); const half = b.w * Math.cos((1 - (o.open ?? 0.92)) * PI / 2) + 0.08;
  for (const [arm, s] of [[c.aR, 1], [c.aL, -1]]) { if (o.free === s) continue; const p = new THREE.Vector3(-s * half, o.gy ?? -0.25, -0.05).applyMatrix4(b.g.matrixWorld);   // book local -x is the reader's right? (the reader faces -z of the book)
    reach(c, arm, p, [0, -0.85, 0], [0.9, -0.5, -0.2]); } return ctr; }

const NOVEL = mkBook({ board: '#2f7d5a', cover: NOVELC, blk: 0.22 }); NOVEL.g.visible = false; SOFT.push(NOVEL.g);
const pov = (c) => { c.root.visible = false; };
// ====================== THE PLAYGROUND beside the school (x 100..133, z -36..-9) ======================
const MET = (c) => M(c, { metalness: 0.35, roughness: 0.4 });
const GRIPS = [];                                                     // bars the hands close around (swing chains, handles, rails): left out of the collision check
// sand, laid in tiles (a large single floor drops out)
for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) box(4.06, 0.1, 3.7, { fab: 'concrete', c: (i + j) % 2 ? '#dcc192' : '#d8bb8a', bump: 1.2 }, 102.6 + i * 4.06, 0.05, -11.45 - j * 3.7).castShadow = false;
// the front fence with a gate gap at 100.6..104.5
{ const m = new THREE.Matrix4(), xs = []; for (let x = 105.5; x <= 133; x += 0.7) xs.push(x); const ps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 1.9, 0.1), M('#f4f1e8', { roughness: 0.8 }), xs.length); ps.castShadow = true;
  xs.forEach((x, i) => { m.makeTranslation(x, 0.95, -8.95); ps.setMatrixAt(i, m); }); scene.add(ps); box(27.8, 0.16, 0.12, WHITE, 119.2, 1.5, -9.03); box(27.8, 0.16, 0.12, WHITE, 119.2, 0.7, -9.03);
  for (const x of [99.9, 105.0]) { box(0.5, 8.2, 0.5, WHITE, x, 4.1, -8.95); rb(0.62, 0.3, 0.62, WHITE, x, 8.3, -8.95, scene, 0.1); } }
{ const s = sign('PLAYGROUND', 4.8, 1.4, { fg: '#2a74f0' }); s.position.set(102.45, 7.35, -8.75); scene.add(s); box(5.1, 0.2, 0.2, WHITE, 102.45, 6.55, -8.95); }
// two park lamps (lit at night)
const PARKL = [];
for (const [x, z] of [[99.0, -11.8], [131.4, -27]]) { cyl(0.28, 0.5, '#2b2d42', x, 0.25, z, scene, 10); cyl(0.14, 8.2, '#2b2d42', x, 4.3, z, scene, 10); const head = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), LAMP); head.position.set(x, 8.9, z); scene.add(head);
  cyl(0.85, 0.2, '#2b2d42', x, 9.6, z, scene, 16); const pl = new THREE.PointLight('#ffd9a0', 0, 34, 1.3); pl.position.set(x, 8.2, z); scene.add(pl); PARKL.push(pl); }
// bushes along the front: Milo hides behind the one by the gate
bush(101.6, -12.9, 1.4, '#2a8a52'); bush(134.0, -19.5, 1.2); bush(133.5, -34, 1.4, '#2c8f4a'); bush(99.6, -33.5, 1.3);
// ---------- the swing set: a tall A-frame, two swings (Mom's is the one at x 118.4) ----------
const SW = { y: 11.2, z: -31, L: 9.4, xs: [118.4, 123.6] };
{ const F = MET('#e03131'); box(11.8, 0.42, 0.42, F, 121, SW.y, SW.z); for (const x of [115.2, 126.8]) for (const s of [-1, 1]) { const leg = box(0.36, 11.9, 0.36, F, x, SW.y / 2, SW.z + s * 1.75); leg.rotation.x = s * 0.31; } for (const x of [115.2, 126.8]) box(0.26, 0.26, 3.4, F, x, 3.2, SW.z); }
const SWING = SW.xs.map((x) => { const g = new THREE.Group(); g.position.set(x, SW.y, SW.z); scene.add(g); const CH = MET('#9aa3b8');
  for (const s of [-1, 1]) { const c = cyl(0.07, SW.L - 0.1, CH, s * 1.55, -(SW.L - 0.1) / 2, 0, g, 8); GRIPS.push(c); const hk = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 16), CH); hk.position.set(s * 1.55, -0.1, 0); g.add(hk); GRIPS.push(hk); }
  const seat = rb(3.4, 0.22, 1.2, { fab: 'rib', c: '#2b2d42' }, 0, -SW.L, 0, g, 0.08); DYNP.push(seat); return g; });
// world point of a swing's local point (x along the bar, y down the chains)
function swingPt(i, lx, ly, lz = 0) { const g = SWING[i]; g.updateMatrixWorld(true); return new THREE.Vector3(lx, ly, lz).applyMatrix4(g.matrixWorld); }
// ---------- the seesaw: plank along x, pivot at its middle ----------
const SS = { x: 114.5, z: -18.5, y: 1.9 };
{ const F = MET('#2a74f0'); const b1 = box(0.4, 1.9, 1.6, F, SS.x, 0.95, SS.z); b1.rotation.z = 0; box(1.6, 0.3, 2.4, F, SS.x, 0.15, SS.z); }
const SSP = new THREE.Group(); SSP.position.set(SS.x, SS.y, SS.z); scene.add(SSP);
{ const plank = rb(12.4, 0.3, 0.5, { fab: 'planks', c: '#ffd43b', bump: 1 }, 0, 0.15, 0, SSP, 0.08); DYNP.push(plank); cyl(0.18, 1.8, MET('#2b2d42'), 0, 0, 0, SSP, 12).rotation.x = PI / 2;
  for (const s of [-1, 1]) { const post = box(0.16, 1.9, 0.16, MET('#e03131'), s * 4.0, 1.25, 0, SSP); GRIPS.push(post); const bar = box(0.14, 0.14, 2.7, MET('#e03131'), s * 4.0, 2.2, 0, SSP); GRIPS.push(bar);  } }
const ssPt = (lx, ly, lz = 0) => { SSP.updateMatrixWorld(true); return new THREE.Vector3(lx, ly, lz).applyMatrix4(SSP.matrixWorld); };
// ---------- the merry-go-round ----------
const MG = { x: 126.5, z: -15.6, top: 0.75, r: 3.4 };
cyl(0.9, 0.3, MET('#5b6478'), MG.x, 0.15, MG.z, scene, 24);
const MGR = new THREE.Group(); MGR.position.set(MG.x, 0, MG.z); scene.add(MGR);
{ const disc = cyl(MG.r, 0.36, M('#ff8a1f', { roughness: 0.5 }), 0, MG.top - 0.18, 0, MGR, 48); DYNP.push(disc); const rim = new THREE.Mesh(new THREE.TorusGeometry(MG.r, 0.09, 8, 64), MET('#c25a10')); rim.rotation.x = PI / 2; rim.position.y = MG.top - 0.1; MGR.add(rim);
  for (let k = 0; k < 6; k++) { const w = new THREE.Mesh(new THREE.CircleGeometry(MG.r - 0.2, 24, k * PI / 3, PI / 6), M(k % 2 ? '#ffd43b' : '#ff8a1f', { roughness: 0.5 })); w.rotation.x = -PI / 2; w.position.y = MG.top + 0.004; MGR.add(w); SOFT.push(w); }
  const RM = MET('#2a74f0'); const post = cyl(0.2, 2.6, RM, 0, MG.top + 1.3, 0, MGR, 12); DYNP.push(post);
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3, rg = new THREE.Group(); rg.rotation.y = a; MGR.add(rg); const bar = box(0.14, 0.14, 2.9, RM, 0, MG.top + 2.4, 1.75, rg); GRIPS.push(bar); const up = box(0.14, 2.4, 0.14, RM, 0, MG.top + 1.2, 3.15, rg); GRIPS.push(up); } }
// ---------- the slide: a tower with a ladder at the back, the chute running toward the street ----------
const SL = { x: 104.5, z: -29, top: 7.0, z1: -18.2, y1: 0.9 };
const SLANG = Math.atan2(SL.top - SL.y1, SL.z1 - (SL.z + 1.6));
{ const F = MET('#2f9d55'); for (const sx of [-2.25, 2.25]) for (const sz of [-1.45, 1.45]) box(0.3, SL.top + 8.2, 0.3, F, SL.x + sx, (SL.top + 8.2) / 2, SL.z + sz);
  box(4.8, 0.3, 3.3, { fab: 'planks', c: '#8a5a34', bump: 1.2 }, SL.x, SL.top - 0.15, SL.z); const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.0, 4), M('#ffd43b', { roughness: 0.5 })); roof.rotation.y = PI / 4; roof.scale.z = 0.72; roof.position.set(SL.x, SL.top + 9.2, SL.z); roof.castShadow = true; scene.add(roof);
  for (const sx of [-2.25, 2.25]) { const r1 = box(0.14, 0.14, 3.0, F, SL.x + sx, SL.top + 1.3, SL.z); GRIPS.push(r1); }
  box(4.5, 0.14, 0.14, F, SL.x, SL.top + 1.3, SL.z - 1.45);
  const lad = new THREE.Group(); lad.position.set(SL.x, 0, SL.z - 1.6); lad.rotation.x = -0.22; scene.add(lad); for (const s of [-1, 1]) box(0.22, SL.top + 0.6, 0.22, MET('#2b2d42'), s * 0.9, (SL.top + 0.6) / 2, -0.8, lad); for (let i = 0; i < 7; i++) box(1.8, 0.14, 0.14, MET('#2b2d42'), 0, 0.8 + i * 0.95, -0.8, lad);
  // the chute: a tilted trough
  const z0 = SL.z + 1.6, len = Math.hypot(SL.top - SL.y1, SL.z1 - z0), ch = new THREE.Group(); ch.position.set(SL.x, SL.top - 0.05, z0); ch.rotation.x = SLANG; scene.add(ch);
  const bed = rb(2.4, 0.16, len, M('#ffd43b', { roughness: 0.25, metalness: 0.1 }), 0, -0.08, len / 2, ch, 0.05); for (const s of [-1, 1]) rb(0.16, 0.7, len, M('#ffb800', { roughness: 0.3 }), s * 1.28, 0.27, len / 2, ch, 0.06);
  const run = rb(2.4, 0.16, 1.8, M('#ffd43b', { roughness: 0.25 }), SL.x, SL.y1 - 0.13, SL.z1 + 0.85, scene, 0.05); for (const s of [-1, 1]) rb(0.16, 0.7, 1.8, M('#ffb800', { roughness: 0.3 }), SL.x + s * 1.28, SL.y1 + 0.22, SL.z1 + 0.85, scene, 0.06);
  for (const s of [-1, 1]) box(0.24, SL.y1, 0.24, F, SL.x + s * 1.1, SL.y1 / 2 - 0.1, SL.z1 + 1.5);
  const mid = new THREE.Vector3(0, -0.2, len / 2).applyMatrix4(ch.updateMatrixWorld(true) || ch.matrixWorld); for (const s of [-1, 1]) box(0.24, mid.y, 0.24, F, SL.x + s * 1.0, mid.y / 2, mid.z); }
// a point on the chute surface: s = 0 at the top lip .. 1 at the bottom, then the flat run-out to s = 1.15
function chutePt(s) { const z0 = SL.z + 1.6; if (s <= 1) return new THREE.Vector3(SL.x, lerp(SL.top, SL.y1, s), lerp(z0, SL.z1, s)); return new THREE.Vector3(SL.x, SL.y1, SL.z1 + (s - 1) / 0.15 * 1.6); }
GRIPS.forEach(g => SOFT.push(g));
// every solid part of the moving toys is checked where it is in each frame
{ const soft = new Set(GRIPS); for (const g of [SSP, MGR, ...SWING]) g.traverse(m => { if (m.isMesh && !soft.has(m)) DYNP.push(m); }); }

// ====================== the clock tower on the school ======================
const CLK = { x: 84, y: 18.3, z: -24.42 };
{ box(6.2, 7.4, 6.2, TX.brick, 84, 18.4, -27.6); box(6.8, 0.6, 6.8, '#d7dbe6', 84, 22.3, -27.6); const rf = new THREE.Mesh(new THREE.ConeGeometry(4.9, 4.2, 4), M('#3f66b8', { roughness: 0.6 })); rf.rotation.y = PI / 4; rf.position.set(84, 24.7, -27.6); rf.castShadow = true; scene.add(rf);
  const ft = canvasTex(512, 512, (g) => { g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.lineWidth = 18; g.strokeStyle = '#1b1b22'; g.stroke(); g.fillStyle = '#1b1b22'; g.font = '900 66px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; g.fillText(String(i), 256 + Math.sin(a) * 186, 256 - Math.cos(a) * 186); } });
  const fm = new THREE.Mesh(new THREE.CircleGeometry(2.4, 48), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.5, emissive: '#fff2c8', emissiveIntensity: 0.15, emissiveMap: ft })); fm.position.set(CLK.x, CLK.y, CLK.z); scene.add(fm);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.16, 10, 48), M('#d9a441', { metalness: 0.6, roughness: 0.35 })); rim.position.set(CLK.x, CLK.y, CLK.z + 0.04); scene.add(rim); }
const HANDS = {}; for (const [k, len, w, z] of [['h', 1.3, 0.24, 0.06], ['m', 1.95, 0.16, 0.1]]) { const g = new THREE.Group(); g.position.set(CLK.x, CLK.y, CLK.z + z); scene.add(g); const b = box(w, len, 0.05, '#1b1b22', 0, len / 2 - 0.2, 0, g); b.castShadow = false; HANDS[k] = g; }
{ const c = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), M('#d9a441', { metalness: 0.6 })); c.position.set(CLK.x, CLK.y, CLK.z + 0.14); scene.add(c); }
function setClockTo(h, m) { HANDS.m.rotation.z = -m / 60 * TAU; HANDS.h.rotation.z = -((h % 12) + m / 60) / 12 * TAU; }

// ====================== moods, lights, colliders, reset ======================
MOODS.dusk7 = { ...MOODS.dusk, hi: 1.5, si: 2.4, ex: 1.03, win: '#ffd27a', wi: 1.2, li: 1.4 }; CLOUDCOL.dusk7 = CLOUDCOL.dusk;
MOODS.park = { ...MOODS.night, hs: '#7591e0', hg: '#2a3048', hi: 1.35, sc: '#b8ccff', si: 1.7, ex: 1.1, li: 2.6 }; CLOUDCOL.park = CLOUDCOL.night;
MOODS.bed = { ...MOODS.night, hs: '#7f96d8', hg: '#2a2438', hi: 1.15, si: 0.2, ex: 1.08 }; CLOUDCOL.bed = CLOUDCOL.night;
MOODS.dark = { ...MOODS.night, hs: '#6f86c8', hg: '#1e1c2c', hi: 0.95, si: 0.15, ex: 1.08 }; CLOUDCOL.dark = CLOUDCOL.night;
[walker, gran, milo, dash, mom, mochi, zara, mail, dad].forEach(registerColliders);
DYNP.push(WK.handStraw);
function oreset() { [BOOK, NOVEL].forEach(b => { b.g.visible = false; b.g.scale.setScalar(1); }); DECOY.visible = false; LUMPS.visible = false;
  bedLight.intensity = 0; fillLight.intensity = 0; LAMPSHADE.emissiveIntensity = 1.4; PARKL.forEach(l => l.intensity = 0); quilt(BR.z0 + 2.6, 1.5);
  WK.straw.visible = true; WK.cap.visible = false; WK.handStraw.visible = false; setClockTo(7, 0);
  SWING.forEach(g => g.rotation.set(0, 0, 0)); SSP.rotation.set(0, 0, 0); MGR.rotation.set(0, 0, 0); }

// a camera looking straight at a plane (a page, a cover): the plane's own up is the screen's up, so text reads level
function planeCam(m, dist, fov = 34, off = [0, 0]) { m.updateWorldMatrix(true, false); const q = new THREE.Quaternion(); m.getWorldQuaternion(q); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(q), up = new THREE.Vector3(0, 1, 0).applyQuaternion(q), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
  const c = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld).addScaledVector(rt, off[0]).addScaledVector(up, off[1]); camera.up.copy(up); cam([c.x + n.x * dist, c.y + n.y * dist, c.z + n.z * dist, c.x, c.y, c.z, fov]); }
const camFill = new THREE.PointLight('#fff2e0', 0, 26, 1.6); scene.add(camFill); let camFillK = 0;
