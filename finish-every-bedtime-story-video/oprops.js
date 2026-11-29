// ====================== YOU MUST FINISH EVERY BEDTIME STORY: props and sets ======================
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

// ====================== MOCHI AND MILO'S BEDROOM (far off at x 790..812, z 388..404): two beds, a window on the night ======================
const BR = { x: 801, z0: 388, z1: 404, x0: 789, x1: 813, ceil: 13.5, top: 2.25 };
const BEDS = { mochi: 795.2, milo: 806.8 };
{ const WP = { fab: 'stripes', c: '#3d4f86', c2: '#384a80', n: 1, ratio: 0.5 };
  box(26, 0.4, 20, { fab: 'planks', c: '#8a5a34', bump: 1.6 }, BR.x, -0.2, 396); box(26, 0.4, 20, '#f4ecdc', BR.x, BR.ceil + 0.2, 396).castShadow = false;
  const bw = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.5, WP, (xa + xb) / 2, (ya + yb) / 2, BR.z0 - 0.25); bw(BR.x0, 798.4, 0, BR.ceil); bw(803.6, BR.x1, 0, BR.ceil); bw(798.4, 803.6, 0, 5.2); bw(798.4, 803.6, 10.4, BR.ceil);
  for (const x of [798.25, 803.75]) box(0.4, 5.6, 0.8, WHITE, x, 7.8, BR.z0 - 0.1); box(5.9, 0.4, 0.8, WHITE, 801, 10.6, BR.z0 - 0.1); box(6.4, 0.35, 1.3, WHITE, 801, 5.05, BR.z0 + 0.1); box(0.16, 5.2, 0.3, WHITE, 801, 7.8, BR.z0 - 0.3); box(5.2, 0.16, 0.3, WHITE, 801, 7.8, BR.z0 - 0.3);
  for (const s of [-1, 1]) box(0.5, BR.ceil, 20, WP, s < 0 ? BR.x0 - 0.25 : BR.x1 + 0.25, BR.ceil / 2, 396); box(26, BR.ceil, 0.5, WP, BR.x, BR.ceil / 2, BR.z1 + 0.5);
  box(25.8, 1.0, 0.2, '#efe6d2', BR.x, 0.5, BR.z0 + 0.06).castShadow = false;
  const nt = canvasTex(1024, 1024, (g) => { const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#060b22'); gr.addColorStop(0.7, '#14275a'); gr.addColorStop(1, '#22407a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); const r = rng(12);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = 1.5 + r() * 3; g.fillRect(r() * 1024, r() * 760, s, s); }
    g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(300, 300, 70, 0, 7); g.fill(); g.fillStyle = 'rgba(150,160,180,0.85)'; for (const [x, y, rr] of [[600, 420, 90], [700, 400, 110], [800, 430, 85], [690, 470, 100]]) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
    g.fillStyle = '#0a1430'; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 880 - 60 * Math.sin(x * 0.006) - 30 * Math.sin(x * 0.02)); g.lineTo(1024, 1024); g.fill(); });
  const np = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: nt, fog: false })); np.position.set(801, 8, BR.z0 - 9); scene.add(np);
  for (const s of [-1, 1]) rb(1.2, 6.2, 0.3, { fab: 'stripes', c: '#ffd9a0', c2: '#f7c98a', n: 5 }, 801 + s * 3.4, 7.6, BR.z0 + 0.35, scene, 0.1);
  const rug = canvasTex(512, 256, (g) => { g.fillStyle = '#2f9d8f'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#ffd43b'; g.lineWidth = 12; g.strokeRect(20, 20, 472, 216); g.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(70 + i * 62, 128, 16, 0, 7); g.fill(); } });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(6, 9), new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95 })); rm.rotation.x = -PI / 2; rm.position.set(801, 0.03, 397.5); rm.receiveShadow = true; scene.add(rm);
  box(2.6, 2.4, 2.0, DARKWOOD, 801, 1.2, BR.z0 + 1.4); cyl(0.5, 0.25, '#d9a441', 801, 2.53, BR.z0 + 1.4, scene, 16); cyl(0.1, 1.2, '#d9a441', 801, 3.2, BR.z0 + 1.4, scene, 8); cyl(0.8, 1.0, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 1.4 }), 801, 4.2, BR.z0 + 1.4, scene, 16, 0.5);
  // pictures on the wall: a little dragon Mochi drew, and a rocket
  const dr = canvasTex(256, 256, (g) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 256, 256); g.lineWidth = 8; g.strokeStyle = '#2f9d55'; g.fillStyle = '#7ed36b'; g.beginPath(); g.ellipse(120, 150, 62, 42, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(186, 108, 30, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1b1b22'; g.beginPath(); g.arc(194, 100, 6, 0, 7); g.fill(); g.strokeStyle = '#ff8a1f'; g.beginPath(); g.moveTo(90, 112); g.lineTo(110, 70); g.lineTo(130, 112); g.stroke(); });
  const rk = canvasTex(256, 256, (g) => { g.fillStyle = '#a8d8ea'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(128, 120, 34, 80, 0, 0, 7); g.fill(); g.fillStyle = '#e03131'; g.beginPath(); g.moveTo(94, 160); g.lineTo(70, 220); g.lineTo(110, 190); g.fill(); g.beginPath(); g.moveTo(162, 160); g.lineTo(186, 220); g.lineTo(146, 190); g.fill(); g.fillStyle = '#2a74f0'; g.beginPath(); g.arc(128, 110, 16, 0, 7); g.fill(); });
  [[791.6, 8.5, 2.2, 2.6, dr], [810.2, 8.2, 2.6, 2.0, rk]].forEach(([x, y, w, h, tx]) => { box(w + 0.4, h + 0.4, 0.2, DARKWOOD, x, y, BR.z0 + 0.1); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7 })); p.position.set(x, y, BR.z0 + 0.25); scene.add(p); });
  for (const [nm, x] of [['mochi', BEDS.mochi], ['milo', BEDS.milo]]) { const z0 = BR.z0 + 0.5;
    box(5.0, 4.6, 0.4, DARKWOOD, x, 2.3, z0); box(5.0, 2.2, 0.4, DARKWOOD, x, 1.1, z0 + 8.4); for (const s of [-1, 1]) box(0.3, 0.9, 8.0, DARKWOOD, x + s * 2.35, 1.0, z0 + 4.2);
    const mt = box(4.4, 0.8, 8.0, '#f4f1e8', x, 1.85, z0 + 4.2); SOFT.push(mt); } }
const BLANKET = {}, PILLOW = {};
for (const [nm, x, col] of [['mochi', BEDS.mochi, '#ff9ec4'], ['milo', BEDS.milo, '#5f8fe0']]) {
  const p = rb(3.2, 0.5, 1.5, '#ffffff', x, BR.top + 0.18, BR.z0 + 1.55, scene, 0.22); SOFT.push(p); PILLOW[nm] = p;
  const b = rb(4.7, 1.5, 6.0, { fab: 'knit', c: col, bump: 1.4 }, x, BR.top + 0.7, BR.z0 + 5.6, scene, 0.3); SOFT.push(b); BLANKET[nm] = b; }
const bedLight = new THREE.PointLight('#ffc27a', 0, 40, 1.4); bedLight.position.set(801, 6.5, BR.z0 + 3); scene.add(bedLight);
const fillLight = new THREE.PointLight('#9fb4ff', 0, 40, 1.2); fillLight.position.set(803, 9, 400); scene.add(fillLight);
function blanket(nm, zHead, h = 1.5) { const b = BLANKET[nm], zEnd = BR.z0 + 8.6; b.visible = true; b.scale.z = (zEnd - zHead) / 6.0; b.position.z = (zEnd + zHead) / 2; b.scale.y = h / 1.5; b.position.y = BR.top - 0.05 + h / 2; }
// Mom's reading chair between the beds, facing Mochi (toward -x)
const MCH = mkDchair('#2bb5a6'); MCH.position.set(800.6, 0, 392.4); MCH.rotation.y = -PI / 2 + 0.5;

// ====================== THE STORYBOOKS ======================
const PW = 1.62, PH = 2.05;                                   // one page of the picture book
const PAPER = '#fffaf0';
// draws the little dragon the way the book's artist draws him (flat, cheerful); s = scale, flip = facing left
function drawPip(g, x, y, s = 1, o = {}) { g.save(); g.translate(x, y); g.scale(o.flip ? -s : s, s); g.lineWidth = 6; g.strokeStyle = '#2b6b2f'; g.lineJoin = 'round';
  g.fillStyle = '#ffb35c'; g.beginPath(); g.moveTo(-20, -40); g.lineTo(-62, -96); g.lineTo(-40, -58); g.lineTo(-80, -70); g.closePath(); g.fill(); g.stroke();                       // wing
  g.fillStyle = '#6cc75b'; g.beginPath(); g.moveTo(-60, 10); g.quadraticCurveTo(-130, 20, -150, -20); g.lineTo(-120, 0); g.quadraticCurveTo(-100, 10, -60, -10); g.fill(); g.stroke();    // tail
  g.fillStyle = '#ff9f43'; g.beginPath(); g.moveTo(-158, -26); g.lineTo(-132, -34); g.lineTo(-140, -6); g.closePath(); g.fill();
  g.fillStyle = '#6cc75b'; g.beginPath(); g.ellipse(0, 0, 70, 50, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#d8ee8a'; g.beginPath(); g.ellipse(18, 14, 40, 30, 0, 0, 7); g.fill();
  for (const lx of [-40, 34]) { g.fillStyle = '#6cc75b'; g.beginPath(); g.roundRect(lx, 30, 26, 34, 8); g.fill(); g.stroke(); }
  g.fillStyle = '#6cc75b'; g.beginPath(); g.ellipse(64, -56, 44, 38, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(100, -46, 30, 20, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff1c4'; for (const hx of [44, 72]) { g.beginPath(); g.moveTo(hx, -88); g.lineTo(hx - 10, -116); g.lineTo(hx + 8, -90); g.fill(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(70, -64, 15, 0, 7); g.fill(); g.fillStyle = '#1b1b22'; g.beginPath(); g.arc(75, -63, 8, 0, 7); g.fill();
  if (o.mouth) { g.fillStyle = '#5a1620'; g.beginPath(); g.ellipse(104, -34, 14, 9, 0, 0, 7); g.fill(); }
  g.fillStyle = '#ff9f43'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-40 + i * 22, -46 + i * 0); g.lineTo(-30 + i * 22, -66); g.lineTo(-20 + i * 22, -46); g.fill(); }
  g.restore(); }
// one page: a picture (fn) and a line of text, a page number
function pageTex(num, text, pic, o = {}) { return canvasTex(512, 670, (g, W2, H2) => { g.fillStyle = o.bg || PAPER; g.fillRect(0, 0, W2, H2); const r = rng(num * 7 + 3);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(120,90,40,${0.02 + r() * 0.03})`; g.fillRect(r() * W2, r() * H2, 3, 3); }
    if (pic) { g.save(); g.translate(0, o.picY ?? 196); pic(g, W2, H2); g.restore(); }
    if (text) { g.fillStyle = '#2b2440'; g.textAlign = 'center'; const lines = text.split('\n'); let fs = o.fs || 56; g.font = `900 ${fs}px Cap, sans-serif`; const mw = Math.max(...lines.map(l => g.measureText(l).width)); if (mw > W2 - 60) { fs *= (W2 - 60) / mw; g.font = `900 ${fs}px Cap, sans-serif`; }
      const y0 = o.ty ?? (pic ? 64 + (lines.length - 1) * fs * 0.575 + fs * 0.4 : 300); lines.forEach((l, i) => g.fillText(l, W2 / 2, y0 + i * fs * 1.15 - (lines.length - 1) * fs * 0.575)); }
    if (num) { g.fillStyle = '#8a7a66'; g.font = '900 34px Cap, sans-serif'; g.textAlign = 'center'; g.fillText(String(num), W2 / 2, H2 - 22); } }); }
const SKYPIC = (top = '#bfe3fb', bot = '#fff6dc') => (g, W2) => { const gr = g.createLinearGradient(0, 30, 0, 430); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.beginPath(); g.roundRect(30, 30, W2 - 60, 400, 24); g.fill(); };
const PAGES = {
  p6: pageTex(6, 'PIP LOOKED\nIN THE PANTRY.', (g, W2) => { SKYPIC('#ffe3b0', '#fff6dc')(g, W2); g.fillStyle = '#c98a4b'; g.fillRect(70, 120, 380, 280); g.fillStyle = '#8a5a34'; for (const y of [200, 290]) g.fillRect(70, y, 380, 14); drawPip(g, 260, 340, 1.05); }),
  p7: pageTex(7, 'PIP WAS VERY,\nVERY HUNGRY.', (g, W2) => { SKYPIC('#ffd9e6', '#fff6dc')(g, W2); drawPip(g, 230, 300, 1.25, { mouth: true }); g.fillStyle = '#ffffff'; g.strokeStyle = '#2a74f0'; g.lineWidth = 6; g.beginPath(); g.ellipse(390, 380, 64, 22, 0, 0, 7); g.fill(); g.stroke(); }),
  p8: pageTex(8, 'PIP FOUND\nA CAVE.', (g, W2) => { SKYPIC('#bfe3fb', '#e8f4d8')(g, W2); g.fillStyle = '#8d93a8'; g.beginPath(); g.moveTo(40, 430); g.quadraticCurveTo(250, 40, 470, 430); g.fill(); g.fillStyle = '#2b2d42'; g.beginPath(); g.ellipse(300, 400, 90, 80, 0, PI, TAU); g.fill(); drawPip(g, 160, 360, 0.9); }),
  p9: pageTex(9, 'PIP MADE\nA FRIEND.', (g, W2) => { SKYPIC('#bfe3fb', '#e8f4d8')(g, W2); drawPip(g, 200, 330, 1.0); g.fillStyle = '#ffd43b'; g.beginPath(); g.ellipse(380, 210, 40, 30, 0, 0, 7); g.fill(); g.fillStyle = '#ff8a1f'; g.beginPath(); g.moveTo(418, 205); g.lineTo(446, 214); g.lineTo(418, 222); g.fill(); g.fillStyle = '#1b1b22'; g.beginPath(); g.arc(396, 200, 6, 0, 7); g.fill(); }),
  p11: pageTex(11, '', (g, W2) => { SKYPIC('#ffb36b', '#ffe8c8')(g, W2); g.fillStyle = '#7a6aa8'; g.beginPath(); g.moveTo(30, 430); g.lineTo(140, 230); g.lineTo(230, 360); g.lineTo(330, 180); g.lineTo(482, 430); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(330, 180); g.lineTo(300, 236); g.lineTo(360, 236); g.fill(); drawPip(g, 300, 120, 0.5, { flip: true }); }),
  p12: pageTex(12, 'AND PIP FLEW\nFAR AWAY,\nOVER THE\nMOUNTAINS,\nAND HE NEVER\nCAME BACK.', null, { fs: 58, ty: 250 }),
  blank: pageTex(0, '', null),
};
// the cover (front, right board) and the back of the book
const COVER = canvasTex(512, 670, (g, W2, H2) => { g.fillStyle = '#2a74f0'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#ffd43b'; g.fillRect(0, 0, W2, 18); g.fillRect(0, H2 - 18, W2, 18);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = '900 64px Cap, sans-serif'; g.fillText('PIP', W2 / 2, 110); g.font = '900 46px Cap, sans-serif'; g.fillText('THE LITTLE', W2 / 2, 170); g.fillText('DRAGON', W2 / 2, 222);
  g.fillStyle = '#ffe3b0'; g.beginPath(); g.arc(W2 / 2, 420, 150, 0, 7); g.fill(); drawPip(g, 250, 460, 1.15); });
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

// ---------- the phone book (Mister Pell) and the counting-sheep book ----------
const PHONEC = canvasTex(512, 670, (g, W2, H2) => { g.fillStyle = '#ffd43b'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#1b1b22'; g.textAlign = 'center'; g.font = '900 80px Cap, sans-serif'; g.fillText('PHONE', W2 / 2, 250); g.fillText('BOOK', W2 / 2, 340); g.font = '900 40px Cap, sans-serif'; g.fillText('A TO Z', W2 / 2, 420); });
PAGES.z1 = pageTex(0, '', (g, W2) => { g.translate(0, -196); g.fillStyle = '#2b2440'; g.font = '900 34px Cap, sans-serif'; const nm = ['ZACHS', 'ZAMORA', 'ZANE', 'ZAPPA', 'ZEBEDEE', 'ZELLER', 'ZENO', 'ZIEGLER', 'ZIGGY', 'ZILLA', 'ZIMM']; nm.forEach((n, i) => { g.textAlign = 'left'; g.fillText(n, 50, 70 + i * 52); g.textAlign = 'right'; g.fillText(String(2000 + i * 137), W2 - 50, 70 + i * 52); }); }, { bg: '#f4efd8' });
PAGES.z2 = pageTex(0, '', (g, W2) => { g.translate(0, -196); g.fillStyle = '#2b2440'; g.font = '900 46px Cap, sans-serif'; ['ZIMMER', 'ZOOK', 'ZUBROWSKI'].forEach((n, i) => { g.textAlign = 'left'; g.fillText(n, 46, 110 + i * 82); g.textAlign = 'right'; g.fillText(String(4417 + i * 291), W2 - 46, 110 + i * 82); });
  g.fillStyle = '#c2185b'; g.textAlign = 'center'; g.font = '900 72px Cap, sans-serif'; g.fillText('THE END', W2 / 2, 520); }, { bg: '#f4efd8' });
const PBOOK = mkBook({ w: 1.62, h: 2.05, th: 0.06, blk: 0.32, board: '#ffd43b', cover: PHONEC }); PBOOK.g.visible = false; SOFT.push(PBOOK.g);
const SHEEPC = canvasTex(512, 670, (g, W2, H2) => { g.fillStyle = '#7a5bd9'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = '900 58px Cap, sans-serif'; g.fillText('COUNTING', W2 / 2, 120); g.fillText('SHEEP', W2 / 2, 190); });
PAGES.s1 = pageTex(99, '99 SHEEP...', (g, W2) => { SKYPIC('#0f1f4a', '#3a4f80')(g, W2); g.fillStyle = '#ffffff'; for (const [x, y] of [[140, 330], [260, 300], [380, 340]]) { g.beginPath(); g.ellipse(x, y, 54, 36, 0, 0, 7); g.fill(); } });
PAGES.s2 = pageTex(100, '100 SHEEP.\nGOOD NIGHT!', (g, W2) => { SKYPIC('#0f1f4a', '#3a4f80')(g, W2); g.fillStyle = '#fff6a0'; g.beginPath(); g.arc(380, 120, 40, 0, 7); g.fill(); });
const SBOOK = mkBook({ board: '#7a5bd9', cover: SHEEPC }); SBOOK.g.visible = false; DYNP.push(SBOOK.g);
const BOOKGLOW = new THREE.Sprite(GLOW('rgba(255,250,220,1)', 'rgba(255,220,140,0.45)')); BOOKGLOW.visible = false; scene.add(BOOKGLOW);
// a book lying open on the floor or a table (spine along x)
function bookFlat(b, x, y, z, ry = 0, open = 0.97) { b.g.visible = true; b.g.position.set(x, y + 0.12, z); b.g.rotation.order = 'YXZ'; b.g.rotation.set(-PI / 2, ry, 0); bookSet(b, open, ['blank', 'blank']); }

// ---------- the crayon page Milo makes: the new ending ----------
const CRAYONPAGE = canvasTex(512, 670, (g, W2, H2) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W2, H2); const r = rng(5);
  const scrawl = (txt, x, y, fs, col) => { g.font = `900 ${fs}px Cap, sans-serif`; g.textAlign = 'center'; for (let k = 0; k < 3; k++) { g.fillStyle = col; g.globalAlpha = 0.45; g.fillText(txt, x + (r() - 0.5) * 3, y + (r() - 0.5) * 3); } g.globalAlpha = 1; };
  scrawl('AND THE', W2 / 2, 80, 58, '#e03131'); scrawl('DRAGON', W2 / 2, 145, 70, '#2f9d55'); scrawl('STAYED FOR', W2 / 2, 210, 56, '#2a74f0'); scrawl('BREAKFAST.', W2 / 2, 272, 60, '#ff8a1f');
  g.strokeStyle = '#8a5a34'; g.lineWidth = 10; g.beginPath(); g.moveTo(60, 470); g.lineTo(452, 470); g.stroke(); g.beginPath(); g.moveTo(90, 470); g.lineTo(90, 560); g.moveTo(420, 470); g.lineTo(420, 560); g.stroke();
  g.fillStyle = '#ffffff'; g.strokeStyle = '#2a74f0'; g.lineWidth = 5; for (const x of [150, 360]) { g.beginPath(); g.ellipse(x, 460, 46, 12, 0, 0, 7); g.fill(); g.stroke(); }
  drawPip(g, 250, 380, 0.85); scrawl('THE END', W2 / 2, 640, 50, '#b06ad9'); });
const CPAGE = new THREE.Group(); { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.7), pmat(CRAYONPAGE)); p.position.z = 0.004; CPAGE.add(p); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.7), M('#f4efe2')); b.rotation.y = PI; CPAGE.add(b); }
CPAGE.visible = false; scene.add(CPAGE); SOFT.push(CPAGE);
// crayons: a box and loose ones; one in Milo's right fist
const CRAYC = ['#e03131', '#2f9d55', '#2a74f0', '#ff8a1f', '#b06ad9', '#ffd43b'];
function mkCrayon(col) { const g = new THREE.Group(); const m = M(col, { roughness: 0.55 }); const b = cyl(0.07, 0.62, m, 0, 0, 0, g, 16); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 16), m); tip.position.y = 0.39; g.add(tip);
  cyl(0.074, 0.36, M('#f4f1e8', { roughness: 0.7 }), 0, -0.05, 0, g, 16); return g; }
const CRAYBOX = new THREE.Group(); scene.add(CRAYBOX); { const bx = canvasTex(256, 128, (g) => { g.fillStyle = '#ffd43b'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#2f9d55'; g.fillRect(0, 84, 256, 44); g.fillStyle = '#e03131'; g.font = '900 46px Cap, sans-serif'; g.textAlign = 'center'; g.fillText('CRAYONS', 128, 62); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.55, 0.5), [M('#ffd43b'), M('#ffd43b'), M('#ffd43b'), M('#ffd43b'), new THREE.MeshStandardMaterial({ map: bx }), M('#ffd43b')]); m.position.y = 0.275; m.castShadow = true; CRAYBOX.add(m);
  CRAYC.forEach((c, i) => { const k = mkCrayon(c); k.position.set(-0.45 + i * 0.18, 0.62, 0); CRAYBOX.add(k); }); }
CRAYBOX.visible = false;
const LOOSE = [mkCrayon('#2f9d55'), mkCrayon('#e03131')]; LOOSE.forEach(k => { scene.add(k); k.visible = false; SOFT.push(k); });

// ====================== THE KITCHEN (far off at x 836..866, z 380..404): counters, fridge, the table ======================
const K = { x0: 836, x1: 866, z0: 380, z1: 410, ceil: 13.5 };
const KITCH = {};
function nightSky(seed = 12) { return canvasTex(1024, 1024, (g) => { const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#060b22'); gr.addColorStop(0.7, '#14275a'); gr.addColorStop(1, '#22407a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); const r = rng(seed);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = 1.5 + r() * 3; g.fillRect(r() * 1024, r() * 760, s, s); }
  g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(700, 260, 64, 0, 7); g.fill(); g.fillStyle = '#0a1430'; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 820 - 70 * Math.sin(x * 0.007) - 30 * Math.sin(x * 0.021)); g.lineTo(1024, 1024); g.fill();
  for (let i = 0; i < 14; i++) { const x = r() * 1024, y = 760 + r() * 120; g.fillStyle = '#122040'; g.fillRect(x, y, 60, 90); g.fillStyle = '#ffcf70'; g.fillRect(x + 18, y + 24, 14, 16); } }); }
function daySky() { return canvasTex(1024, 1024, (g) => { const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#5fb2f5'); gr.addColorStop(0.7, '#cfe9fb'); gr.addColorStop(1, '#fff1d0'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); const r = rng(3);
  g.fillStyle = 'rgba(255,255,255,0.85)'; for (const [x, y, rr] of [[260, 260, 70], [330, 240, 90], [400, 270, 60], [760, 380, 60], [820, 360, 80]]) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  g.fillStyle = '#4f9a5a'; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 820 - 70 * Math.sin(x * 0.007) - 30 * Math.sin(x * 0.021)); g.lineTo(1024, 1024); g.fill();
  for (let i = 0; i < 12; i++) { const x = r() * 1024, y = 770 + r() * 100; g.fillStyle = ['#f6e7c8', '#9fc5e8', '#f2a7b5'][i % 3]; g.fillRect(x, y, 60, 80); g.fillStyle = '#7a4a3a'; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 30, y - 30); g.lineTo(x + 66, y); g.fill(); } }); }
const KWIN = { x0: 847.4, x1: 854.6, y0: 5.4, y1: 10.4 };
const KSKY = { night: new THREE.MeshBasicMaterial({ map: nightSky(21), fog: false }), day: new THREE.MeshBasicMaterial({ map: daySky(), fog: false }) };
const KSKYP = new THREE.Mesh(new THREE.PlaneGeometry(30, 26), KSKY.night); KSKYP.position.set(851, 8, K.z0 - 9); scene.add(KSKYP);
{ const WP = { fab: 'stripes', c: '#f3e6c4', c2: '#eedcb3', n: 1, ratio: 0.5 }, TRIM = WHITE;
  // checker floor, laid as tiles of boxes (no single huge plane)
  const ft = canvasTex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e9e3d6' : '#c96f6f'; g.fillRect(i * 64, j * 64, 64, 64); } });
  const fm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.55 });
  for (let x = K.x0; x < K.x1; x += 6) for (let z = K.z0; z < K.z1; z += 6) { const m = new THREE.Mesh(new THREE.BoxGeometry(6, 0.4, 6), fm); m.position.set(x + 3, -0.2, z + 3); m.receiveShadow = true; scene.add(m); }
  box(K.x1 - K.x0, 0.4, K.z1 - K.z0, '#fbf6ea', (K.x0 + K.x1) / 2, K.ceil + 0.2, (K.z0 + K.z1) / 2).castShadow = false;
  const bw = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.5, WP, (xa + xb) / 2, (ya + yb) / 2, K.z0 - 0.25);
  bw(K.x0, KWIN.x0, 0, K.ceil); bw(KWIN.x1, K.x1, 0, K.ceil); bw(KWIN.x0, KWIN.x1, 0, KWIN.y0); bw(KWIN.x0, KWIN.x1, KWIN.y1, K.ceil);
  for (const x of [KWIN.x0 - 0.15, KWIN.x1 + 0.15]) box(0.4, KWIN.y1 - KWIN.y0 + 0.4, 0.8, TRIM, x, (KWIN.y0 + KWIN.y1) / 2, K.z0 - 0.1); box(KWIN.x1 - KWIN.x0 + 0.7, 0.4, 0.8, TRIM, 851, KWIN.y1 + 0.2, K.z0 - 0.1);
  box(0.16, KWIN.y1 - KWIN.y0, 0.3, TRIM, 851, (KWIN.y0 + KWIN.y1) / 2, K.z0 - 0.3); box(KWIN.x1 - KWIN.x0, 0.16, 0.3, TRIM, 851, (KWIN.y0 + KWIN.y1) / 2, K.z0 - 0.3);
  // left wall with the doorway to the hall (z 386..391), right wall, front wall
  const lw = (za, zb, ya, yb) => box(0.5, yb - ya, zb - za, WP, K.x0 - 0.25, (ya + yb) / 2, (za + zb) / 2); lw(K.z0, 386, 0, K.ceil); lw(391, K.z1 + 0.5, 0, K.ceil); lw(386, 391, 8.6, K.ceil);
  for (const z of [385.85, 391.15]) box(0.7, 8.6, 0.3, TRIM, K.x0 - 0.05, 4.3, z); box(0.7, 0.3, 5.6, TRIM, K.x0 - 0.05, 8.75, 388.5);
  box(0.5, K.ceil, K.z1 - K.z0 + 1, WP, K.x1 + 0.25, K.ceil / 2, (K.z0 + K.z1) / 2); box(K.x1 - K.x0 + 1, K.ceil, 0.5, WP, (K.x0 + K.x1) / 2, K.ceil / 2, K.z1 + 0.5);
  // the hall beyond the doorway: a dark floor, a wall, the foot of the stairs
  box(8, 0.4, 12, { fab: 'planks', c: '#6b4a32', bump: 1.4 }, K.x0 - 4.5, -0.2, 388.5); box(0.5, K.ceil, 12, '#5a6a8a', K.x0 - 8.5, K.ceil / 2, 388.5); box(8, K.ceil, 0.5, '#5a6a8a', K.x0 - 4.5, K.ceil / 2, 382.3); box(8, K.ceil, 0.5, '#5a6a8a', K.x0 - 4.5, K.ceil / 2, 394.7);
  for (let i = 0; i < 5; i++) box(3.6, 1.0, 1.4, { fab: 'planks', c: '#8a5a34', bump: 1.2 }, K.x0 - 6.4, 0.5 + i * 1.0, 383.6 + i * 1.4).scale.y = 1;
  box(K.x1 - K.x0 - 0.2, 1.0, 0.2, '#e8dcc0', (K.x0 + K.x1) / 2, 0.5, K.z0 + 0.06).castShadow = false;
  // counters along the back wall, with the sink under the window and the stove on the left
  const CAB = { fab: 'planks', c: '#5fa8a0', bump: 1.1 }, TOP = { fab: 'concrete', c: '#f4f1e8', bump: 0.6 };
  box(21.6, 2.8, 2.6, CAB, 847.2, 1.4, K.z0 + 1.3); box(22.0, 0.25, 2.9, TOP, 847.2, 2.92, K.z0 + 1.45);
  for (let i = 0; i < 6; i++) { box(3.3, 2.3, 0.08, { fab: 'planks', c: '#6fbab2', bump: 1.0 }, 838.4 + i * 3.6, 1.45, K.z0 + 2.64); rb(0.5, 0.12, 0.12, M('#d7dbe6', { metalness: 0.7, roughness: 0.3 }), 838.4 + i * 3.6, 2.25, K.z0 + 2.72, scene, 0.05); }
  box(4.2, 0.12, 1.8, M('#c3c9d4', { metalness: 0.7, roughness: 0.3 }), 851, 3.05, K.z0 + 1.3);                                                  // sink
  { const tap = new THREE.Group(); tap.position.set(851, 3.05, K.z0 + 0.45); scene.add(tap); const TM = M('#d7dbe6', { metalness: 0.8, roughness: 0.25 }); cyl(0.1, 1.3, TM, 0, 0.65, 0, tap, 12); const sp = cyl(0.08, 0.8, TM, 0, 1.3, 0.35, tap, 12); sp.rotation.x = PI / 2; }
  box(4.0, 0.2, 2.6, M('#2b2d42', { roughness: 0.4 }), 840.2, 3.12, K.z0 + 1.35); for (const [dx, dz] of [[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6]]) { const b = cyl(0.55, 0.06, M('#4a4d5c', { roughness: 0.5 }), 840.2 + dx, 3.25, K.z0 + 1.35 + dz, scene, 24); b.castShadow = false; }
  box(5.4, 1.2, 2.4, M('#c3c9d4', { metalness: 0.6, roughness: 0.35 }), 840.2, 9.6, K.z0 + 1.2);                                                // stove hood
  box(10.6, 3.0, 1.6, CAB, 842.5, 10.3, K.z0 + 0.8); box(8.4, 3.0, 1.6, CAB, 860.3, 10.3, K.z0 + 0.8);                                              // upper cabinets
  for (const x of [839.9, 845.1, 857.9, 862.7]) box(2.4, 2.6, 0.08, { fab: 'planks', c: '#6fbab2', bump: 1.0 }, x, 10.3, K.z0 + 1.62);
  // the fridge (right of the counters) with drawings held on by magnets
  rb(4.4, 9.4, 3.0, M('#f4f6fb', { roughness: 0.3 }), 861.6, 4.7, K.z0 + 1.6, scene, 0.3); box(4.2, 0.08, 0.1, '#c9cfdc', 861.6, 6.3, K.z0 + 3.12); for (const y of [3.6, 7.8]) rb(0.18, 1.6, 0.25, M('#c3c9d4', { metalness: 0.7, roughness: 0.3 }), 859.9, y, K.z0 + 3.25, scene, 0.08);
  const drawn = (bg, fn) => { const t = canvasTex(256, 320, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 256, 320); g.lineWidth = 9; g.lineCap = 'round'; fn(g); }); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); };
  [[860.6, 8.0, -0.06, drawn('#ffffff', (g) => { g.strokeStyle = '#ffd43b'; g.beginPath(); g.arc(128, 110, 50, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(128 + Math.cos(a) * 64, 110 + Math.sin(a) * 64); g.lineTo(128 + Math.cos(a) * 92, 110 + Math.sin(a) * 92); g.stroke(); } g.strokeStyle = '#2f9d55'; g.beginPath(); g.moveTo(10, 280); g.lineTo(246, 280); g.stroke(); })],
   [862.8, 7.6, 0.08, drawn('#fff6e0', (g) => { g.strokeStyle = '#e03131'; g.beginPath(); g.moveTo(60, 260); g.lineTo(60, 140); g.lineTo(128, 70); g.lineTo(196, 140); g.lineTo(196, 260); g.closePath(); g.stroke(); g.strokeStyle = '#2a74f0'; g.strokeRect(100, 190, 50, 70); })],
   [861.4, 4.6, 0.04, drawn('#ffffff', (g) => { g.strokeStyle = '#ff5d8f'; for (const x of [80, 176]) { g.beginPath(); g.arc(x, 120, 40, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, 160); g.lineTo(x, 260); g.stroke(); } })]].forEach(([x, y, r, m]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), m); p.position.set(x, y, K.z0 + 3.13); p.rotation.z = r; scene.add(p); const mg = sph(0.1, M('#e03131', { roughness: 0.3 }), x, y + 0.8, K.z0 + 3.2, 1, 1, 0.5); scene.add(mg); });
  // wall clock and a calendar
  { const ck = canvasTex(256, 256, (g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#e03131'; g.stroke(); g.fillStyle = '#1b1b22'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 4, 8, 8); } });
    const c = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), new THREE.MeshStandardMaterial({ map: ck, roughness: 0.5 })); c.position.set(K.x1 - 0.02, 9.6, 396); c.rotation.y = -PI / 2; scene.add(c); }
  const pend = new THREE.Group(); pend.position.set(851, K.ceil, 392); scene.add(pend); cyl(0.05, 2.4, '#2b2d42', 0, -1.2, 0, pend, 8); const sh = cyl(0.3, 1.0, M('#ff8a1f', { roughness: 0.5 }), 0, -2.8, 0, pend, 24, 1.3); sh.material.side = THREE.DoubleSide;
  const bulb = sph(0.32, M('#fff6dc', { emissive: '#ffe2a0', emissiveIntensity: 0.0 }), 0, -3.3, 0, 1, 1, 1, pend); KITCH.bulb = bulb; }
// ---------- the kitchen table (as in the empty-chair episode) and five chairs ----------
const TBX = 851, TZ = 392, TTOP = 2.3;
const TBL = new THREE.Group(); TBL.position.set(TBX, 0, TZ); scene.add(TBL);
{ const WD = { fab: 'planks', c: '#b98a5a', bump: 1.4 };
  rb(12.4, 0.26, 4.6, WD, 0, TTOP - 0.13, 0, TBL, 0.06);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb(0.42, TTOP - 0.26, 0.42, WD, sx * 5.75, (TTOP - 0.26) / 2, sz * 1.8, TBL, 0.05);
  for (const sz of [-1, 1]) box(11.1, 0.34, 0.14, WD, 0, TTOP - 0.43, sz * 1.8, TBL); for (const sx of [-1, 1]) box(0.14, 0.34, 3.2, WD, sx * 5.75, TTOP - 0.43, 0, TBL); }
const SEATS = { mom: [842.6, TZ, PI / 2], pip: [859.4, TZ, -PI / 2], milo: [846.7, TZ - 3.1, 0], mochi: [851, TZ - 3.1, 0], gran: [855.3, TZ - 3.1, 0] };
const DCH = {}; for (const [k, col] of [['mom', '#2bb5a6'], ['pip', '#7ed36b'], ['milo', '#ff8a1f'], ['mochi', '#ff9ec4'], ['gran', '#b06ad9']]) { DCH[k] = mkDchair(col, '#7a4a2c'); const [x, z, ry] = SEATS[k]; DCH[k].position.set(x, 0, z); DCH[k].rotation.y = ry; DCH[k].userData.home = [x, z, ry]; }
// tableware: smooth turned shapes (lesson 2026-11-27): plates with rims, bowls with walls and floors, milk inside the glass walls
const PLR = 0.72;
const PLATEM = M('#fbfbf8', { roughness: 0.28 }), RIMM = M('#5b8fd9', { roughness: 0.35 }), MILKM = M('#fcfcf7', { roughness: 0.3 });
const GLASSM = M('#e6f4ff', { transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
function mkPlate(parent, y = 0) { const g = new THREE.Group(); g.position.y = y; parent.add(g);
  g.add(lathe([[0, 0], [0.44, 0], [0.47, 0.012], [0.5, 0.035], [PLR - 0.04, 0.072], [PLR, 0.088], [PLR - 0.01, 0.1], [PLR - 0.05, 0.092], [0.5, 0.055], [0.47, 0.046], [0, 0.046]], 72, PLATEM));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(PLR - 0.075, 0.012, 8, 72), RIMM); rim.rotation.x = PI / 2; rim.position.y = 0.088; g.add(rim); return g; }
// cereal: little rings, packed so none overlap, floating on milk inside a bowl
const RINGCOL = ['#e8a33d', '#d98a2b', '#f0b955', '#e03131', '#ffd43b', '#2f9d55'].map(c => M(c, { roughness: 0.6 }));
const ringGeo = new THREE.TorusGeometry(0.075, 0.032, 10, 22);
function ringsIn(parent, n, R, y, seed = 3, colorful = true, h = 0) { const r = rng(seed), got = []; for (let tries = 0; got.length < n && tries < 3000; tries++) { const a = r() * TAU, d = Math.sqrt(r()) * R, px = Math.cos(a) * d, pz = Math.sin(a) * d, py = y + (h ? r() * h * (1 - d / R) : 0);
    if (got.some(([qx, qy, qz]) => (qx - px) ** 2 + (qz - pz) ** 2 + ((qy - py) * 2) ** 2 < 0.034)) continue; got.push([px, py, pz]); }
  got.forEach(([px, py, pz], i) => { const m = new THREE.Mesh(ringGeo, RINGCOL[colorful ? i % RINGCOL.length : i % 3]); m.position.set(px, py, pz); m.rotation.set(PI / 2 + (r() - 0.5) * 0.6, 0, r() * 3); m.castShadow = true; parent.add(m); }); }
function mkBowl(parent, R = 0.5, H = 0.36, col = '#ff9ec4', fill = true, seed = 3) { const b = new THREE.Group(); parent.add(b);
  b.add(lathe([[0, 0], [R * 0.55, 0], [R * 0.6, 0.03], [R * 0.9, H * 0.55], [R, H], [R - 0.04, H + 0.02], [R - 0.07, H], [R * 0.88, H * 0.6], [R * 0.5, 0.07], [0, 0.07]], 64, M(col, { roughness: 0.22 })));
  const lip = new THREE.Mesh(new THREE.TorusGeometry(R - 0.035, 0.02, 10, 64), M('#ffffff', { roughness: 0.3 })); lip.rotation.x = PI / 2; lip.position.y = H + 0.01; b.add(lip);
  if (fill) { const mk = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.86, R * 0.7, 0.04, 48), MILKM); mk.position.y = H * 0.72; b.add(mk); ringsIn(b, 26, R * 0.68, H * 0.72 + 0.035, seed); }
  return b; }
function mkGlass(parent, x, y, z, col = MILKM) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const geo = new THREE.CylinderGeometry(0.216, 0.198, 0.62, 48); geo.translate(0, 0.31, 0); const milk = new THREE.Mesh(geo, col); milk.position.y = 0.062; g.add(milk);
  const gl = lathe([[0, 0], [0.205, 0], [0.222, 0.012], [0.25, 0.86], [0.236, 0.865], [0.226, 0.86], [0.2, 0.055], [0, 0.055]], 48, GLASSM); gl.castShadow = false; gl.renderOrder = 2; g.add(gl); return g; }
const BOWLC = { milo: '#ff8a1f', mochi: '#ff9ec4', gran: '#b06ad9', mom: '#2bb5a6', pip: '#7ed36b' };
// breakfast places (local +z toward the diner)
function mkPlace(k, i) { const g = new THREE.Group(); TBL.add(g); const pl = mkPlate(g, TTOP + 0.002); const bw = mkBowl(pl, 0.5, 0.36, BOWLC[k], true, 5 + i * 7); bw.position.y = 0.046;
  mkGlass(g, 1.05, TTOP, 0.25, M(i % 2 ? '#ffb84d' : '#fcfcf7', { roughness: 0.3 })); g.userData = { bw }; return g; }
const PLACE = {}; ['milo', 'mochi', 'gran', 'mom'].forEach((k, i) => { const p = mkPlace(k, i); const [x, z, ry] = SEATS[k]; p.rotation.y = ry + PI; PLACE[k] = p;
  if (k === 'mom') p.position.set(-5.2, 0, 0); else p.position.set(x - TBX, 0, -1.25); });
// the fifth plate (Pip's): Mom brings it; it lands at his place; then his own bowl is the cereal bucket
const PIPPLATE = new THREE.Group(); scene.add(PIPPLATE); mkPlate(PIPPLATE, 0); PIPPLATE.visible = false; SOFT.push(PIPPLATE);
const BUCKET = new THREE.Group(); scene.add(BUCKET); { const R = 0.85, H = 1.25; BUCKET.add(lathe([[0, 0], [R * 0.82, 0], [R * 0.84, 0.03], [R, H], [R - 0.05, H + 0.02], [R - 0.07, H], [R * 0.8, 0.06], [0, 0.06]], 64, M('#e03131', { roughness: 0.35, side: THREE.DoubleSide })));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R - 0.03, 0.04, 10, 64), M('#ffffff', { roughness: 0.3 })); rim.rotation.x = PI / 2; rim.position.y = H; BUCKET.add(rim);
  const lb = canvasTex(512, 128, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#e03131'; g.font = '900 88px Cap, sans-serif'; g.textAlign = 'center'; g.fillText('CEREAL', 256, 98); });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.95, R * 0.87, 0.5, 64, 1, true, -0.9, 1.8), new THREE.MeshStandardMaterial({ map: lb, roughness: 0.5 })); band.position.y = 0.62; band.scale.set(1.012, 1, 1.012); BUCKET.add(band);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.08, R - 0.1, 0.06, 48), M('#d98a2b', { roughness: 0.7 })); fill.position.y = H - 0.18; BUCKET.add(fill); ringsIn(BUCKET, 60, R - 0.14, H - 0.14, 31, true, 0.25);
  { const hd = new THREE.Mesh(new THREE.TorusGeometry(R * 0.95, 0.035, 8, 48, PI), M('#c3c9d4', { metalness: 0.6, roughness: 0.3 })); hd.position.y = H; hd.rotation.y = PI / 2; BUCKET.add(hd); } }
BUCKET.visible = false;
// a jug of milk and a toast rack in the middle (morning)
const MID = new THREE.Group(); TBL.add(MID); { const j = lathe([[0, 0], [0.42, 0], [0.45, 0.05], [0.45, 0.95], [0.32, 1.25], [0.3, 1.4], [0, 1.4]], 48, M('#ffffff', { roughness: 0.3 })); j.position.set(-1.2, TTOP, 0.3); MID.add(j);
  const tr = new THREE.Group(); tr.position.set(1.4, TTOP, 0.2); MID.add(tr); box(1.4, 0.08, 0.7, M('#c3c9d4', { metalness: 0.6, roughness: 0.3 }), 0, 0.04, 0, tr); for (let i = 0; i < 4; i++) rb(0.1, 0.9, 0.62, { fab: 'concrete', c: '#e0a45a', bump: 0.6 }, -0.5 + i * 0.33, 0.5, 0, tr, 0.06); }

// ---------- the midnight mess: the cereal box on its side, spilled rings, banana peels, half a loaf, the napkins ----------
const CBOX = new THREE.Group(); scene.add(CBOX);                     // local: lying on its back... the open top faces +x; bottom at y = 0
{ const ft = canvasTex(512, 720, (g, W2, H2) => { g.fillStyle = '#ffd43b'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#e03131'; g.fillRect(0, 0, W2, 150); g.fillStyle = '#ffffff'; g.font = '900 96px Cap, sans-serif'; g.textAlign = 'center'; g.fillText('CRUNCHY', W2 / 2, 110);
    g.fillStyle = '#e03131'; g.font = '900 150px Cap, sans-serif'; g.fillText("O's", W2 / 2, 330); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(W2 / 2, 540, 170, 90, 0, 0, 7); g.fill(); g.fillStyle = '#e8a33d'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(150 + (i % 3) * 100, 500 + Math.floor(i / 3) * 40, 26, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(150 + (i % 3) * 100, 500 + Math.floor(i / 3) * 40, 10, 0, 7); g.fill(); g.fillStyle = '#e8a33d'; } });
  const FM = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.6, side: THREE.DoubleSide }), SIDE = M('#ffd43b', { roughness: 0.6, side: THREE.DoubleSide }), IN = M('#d6c7a2', { roughness: 0.9, side: THREE.DoubleSide });
  const L0 = 2.2, Wd = 1.5, Dp = 0.55;                                  // length (along x, from the bottom end at x = -L0 to the open end at x = 0), width (z), depth (y)
  const pl = (w, h, m, x, y, z, rx, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.castShadow = true; CBOX.add(p); return p; };
  pl(L0, Wd, FM, -L0 / 2, Dp, 0, -PI / 2, 0).rotation.z = PI / 2;        // the front face looks up
  pl(L0, Wd, IN, -L0 / 2, 0.01, 0, -PI / 2, 0);                         // the back, on the table
  pl(L0, Dp, SIDE, -L0 / 2, Dp / 2, Wd / 2, 0, 0); pl(L0, Dp, SIDE, -L0 / 2, Dp / 2, -Wd / 2, 0, PI);
  pl(Dp, Wd, SIDE, -L0, Dp / 2, 0, -PI / 2, -PI / 2).rotation.set(0, -PI / 2, 0);       // closed bottom end
  { const e = new THREE.Mesh(new THREE.PlaneGeometry(Wd, Dp), SIDE); e.position.set(-L0, Dp / 2, 0); e.rotation.y = -PI / 2; CBOX.add(e); }
  const flap = pl(0.6, Wd, SIDE, 0.28, Dp + 0.08, 0, -PI / 2, 0); flap.rotation.set(-PI / 2, 0.35, PI / 2); CBOX.userData = { L0, Wd, Dp }; }
CBOX.visible = false;
const SPILL = new THREE.Group(); TBL.add(SPILL); ringsIn(SPILL, 44, 1.7, TTOP + 0.035, 77, false); SPILL.position.set(-1.6, 0, 0.4); SPILL.visible = false;
const FLOORSPILL = new THREE.Group(); scene.add(FLOORSPILL); ringsIn(FLOORSPILL, 30, 2.2, 0.035, 91, false); FLOORSPILL.position.set(848, 0, 396); FLOORSPILL.visible = false;
function mkPeel() { const g = new THREE.Group(); const YM = M('#ffd84d', { roughness: 0.45 }), BR = M('#6b4a2a', { roughness: 0.6 }); const stem = cyl(0.08, 0.36, BR, 0, 0.36, 0, g, 12); stem.rotation.z = 0.5;
  sph(0.17, YM, 0, 0.2, 0, 1, 0.9, 1, g);
  for (let i = 0; i < 4; i++) { const h = new THREE.Group(); h.rotation.y = i * 1.57 + 0.3; g.add(h); const p = sph(0.5, YM, 0.5, 0.05, 0, 1, 0.08, 0.32, h); p.rotation.z = -0.12; sph(0.06, BR, 0.98, 0.02, 0, 1, 0.6, 1, h); } return g; }
const PEELS = [mkPeel(), mkPeel()]; PEELS.forEach((p, i) => { TBL.add(p); p.position.set(2.6 + i * 0.9, TTOP + 0.02, 1.2 - i * 0.6); p.rotation.y = i * 2; p.visible = false; });
const LOAF = new THREE.Group(); TBL.add(LOAF); { const CR = { fab: 'concrete', c: '#c98a4b', bump: 0.8 }; LOAF.add(at(rbox(1.3, 0.9, 1.0, CR, 0.4), 0, 0.45, 0)); const cut = at(rbox(0.06, 0.78, 0.88, M('#f6e3b8', { roughness: 0.9 }), 0.03), 0.64, 0.43, 0); LOAF.add(cut);
  for (const [y, z] of [[0.7, 0.2], [0.4, -0.25], [0.2, 0.3]]) LOAF.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), M('#f6e3b8', { roughness: 0.9 })), 0.66, y, z)); } LOAF.position.set(-4.4, TTOP, -0.6); LOAF.rotation.y = 0.5; LOAF.visible = false;
const NAPH = new THREE.Group(); TBL.add(NAPH); { const MT = M('#c3c9d4', { metalness: 0.6, roughness: 0.3 }); box(1.0, 0.1, 0.5, MT, 0, 0.05, 0, NAPH); for (const s of [-1, 1]) { const a = box(0.06, 0.8, 0.5, MT, s * 0.32, 0.45, 0, NAPH); a.rotation.z = s * 0.06; }
  for (let i = 0; i < 4; i++) { const n = box(0.04, 0.85, 0.8, M('#ffffff', { roughness: 0.9 }), -0.15 + i * 0.1, 0.52, 0, NAPH); n.castShadow = false; } } NAPH.position.set(4.6, TTOP, -0.9); NAPH.visible = false;
// the napkin hanging out of Pip's mouth
const NAPKIN = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62, 4, 4), M('#ffffff', { roughness: 0.9, side: THREE.DoubleSide })); { const p = NAPKIN.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 6) * 0.04 + p.getY(i) * p.getY(i) * 0.3); NAPKIN.geometry.computeVertexNormals(); } NAPKIN.visible = false;
const PUFFS = [...Array(5)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: CLOUDM.map, color: '#d7dbe6', transparent: true, depthWrite: false, opacity: 0.8 })); s.visible = false; scene.add(s); return s; });

// ====================== MISTER PELL'S LIVING ROOM (far off at x 878..902, z 386..402): the armchair, the lamp ======================
const PN = { x: 890, x0: 878, x1: 902, z0: 386, z1: 402, ceil: 13.5 };
const PNSKY = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ map: nightSky(44), fog: false })); PNSKY.position.set(897, 8, PN.z0 - 8); scene.add(PNSKY);
{ const WP = { fab: 'stripes', c: '#3f6b55', c2: '#386049', n: 1, ratio: 0.5 };
  box(24, 0.4, 16, { fab: 'planks', c: '#7a5236', bump: 1.6 }, PN.x, -0.2, 394); box(24, 0.4, 16, '#efe6d2', PN.x, PN.ceil + 0.2, 394).castShadow = false;
  const bw = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.5, WP, (xa + xb) / 2, (ya + yb) / 2, PN.z0 - 0.25); bw(PN.x0, 894.5, 0, PN.ceil); bw(899.5, PN.x1, 0, PN.ceil); bw(894.5, 899.5, 0, 5.4); bw(894.5, 899.5, 10.2, PN.ceil);
  for (const x of [894.35, 899.65]) box(0.4, 5.2, 0.8, WHITE, x, 7.8, PN.z0 - 0.1); box(5.7, 0.4, 0.8, WHITE, 897, 10.4, PN.z0 - 0.1); box(6.0, 0.35, 1.2, WHITE, 897, 5.25, PN.z0 + 0.1); box(0.16, 4.8, 0.3, WHITE, 897, 7.8, PN.z0 - 0.3);
  for (const s of [-1, 1]) rb(1.1, 6.0, 0.3, { fab: 'stripes', c: '#c0392b', c2: '#a83226', n: 4 }, 897 + s * 3.2, 7.7, PN.z0 + 0.35, scene, 0.1);
  for (const s of [-1, 1]) box(0.5, PN.ceil, 17, WP, s < 0 ? PN.x0 - 0.25 : PN.x1 + 0.25, PN.ceil / 2, 394); box(25, PN.ceil, 0.5, WP, PN.x, PN.ceil / 2, PN.z1 + 0.5);
  box(23.8, 1.0, 0.2, '#e8dcc0', PN.x, 0.5, PN.z0 + 0.06).castShadow = false;
  const rug = canvasTex(512, 384, (g) => { g.fillStyle = '#8a2f2f'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#e3c88a'; g.lineWidth = 14; g.strokeRect(24, 24, 464, 336); g.strokeStyle = '#d9a441'; g.lineWidth = 6; g.strokeRect(56, 56, 400, 272); g.fillStyle = '#e3c88a'; g.beginPath(); g.ellipse(256, 192, 90, 60, 0, 0, 7); g.fill(); });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(10, 7.5), new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95 })); rm.rotation.x = -PI / 2; rm.position.set(PN.x, 0.03, 395.5); rm.receiveShadow = true; scene.add(rm);
  // a bookshelf full of books on the left
  box(5.2, 9.0, 1.4, DARKWOOD, 881.4, 4.5, PN.z0 + 0.7); const r = rng(8); for (let sh = 0; sh < 4; sh++) { box(4.8, 0.2, 1.2, WOOD, 881.4, 1.0 + sh * 2.1, PN.z0 + 0.8); let x = 879.2; while (x < 883.4) { const w = 0.25 + r() * 0.2, h = 1.2 + r() * 0.5; box(w, h, 0.9, ['#c0392b', '#2a74f0', '#ffd43b', '#2f9d55', '#b06ad9', '#e8dcc0'][Math.floor(r() * 6)], x + w / 2, 1.1 + sh * 2.1 + h / 2, PN.z0 + 0.9); x += w + 0.04; } }
  // a portrait of a dog over the chair
  const pt = canvasTex(256, 320, (g) => { g.fillStyle = '#e3c88a'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#8a5a34'; g.beginPath(); g.ellipse(128, 180, 70, 90, 0, 0, 7); g.fill(); g.fillStyle = '#5a3a22'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 66, 150, 24, 56, s * 0.3, 0, 7); g.fill(); } g.fillStyle = '#1b1b22'; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 26, 160, 9, 0, 7); g.fill(); } g.beginPath(); g.arc(128, 200, 14, 0, 7); g.fill(); });
  box(3.0, 3.6, 0.2, '#d9a441', 889.4, 9.6, PN.z0 + 0.1); { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.2), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.7 })); p.position.set(889.4, 9.6, PN.z0 + 0.22); scene.add(p); } }
// the armchair: seat cushion top at 0.56 like a dining chair, so the same sitting pose fits; arms clear of the sitter's arms
const ARMC = new THREE.Group(); ARMC.position.set(890, 0, 391.2); scene.add(ARMC);
{ const UP = { fab: 'knit', c: '#b5523b', bump: 1.4 }, UP2 = { fab: 'knit', c: '#9a4330', bump: 1.4 };
  rb(5.8, 0.36, 2.6, UP2, 0, 0.26, -0.35, ARMC, 0.12); rb(4.4, 0.22, 2.2, UP, 0, 0.47, -0.3, ARMC, 0.1);
  rb(5.8, 4.4, 0.9, UP2, 0, 2.4, -1.75, ARMC, 0.35); rb(3.8, 3.0, 0.4, UP, 0, 2.5, -1.15, ARMC, 0.18);
  for (const s of [-1, 1]) { rb(0.55, 1.9, 2.9, UP2, s * 2.6, 0.95, -0.4, ARMC, 0.2); rb(0.75, 0.4, 3.0, UP, s * 2.6, 1.95, -0.35, ARMC, 0.18); } }
const ARMSEAT = [890, 391.7, 0];
// the floor lamp (its light goes out on "Good night") and a side table with a clock
const PLAMPM = M('#fff3d0', { emissive: '#ffd27a', emissiveIntensity: 1.2, side: THREE.DoubleSide });
{ const g = new THREE.Group(); g.position.set(893.8, 0, 389.8); scene.add(g); cyl(0.7, 0.16, '#2b2d42', 0, 0.08, 0, g, 20); cyl(0.07, 7.6, '#2b2d42', 0, 3.9, 0, g, 10); const sh = cyl(0.75, 1.3, PLAMPM, 0, 8.2, 0, g, 24, 1.25); sh.castShadow = false;
  box(1.9, 2.2, 1.9, DARKWOOD, 886.3, 1.1, 390.2); const ck = canvasTex(128, 128, (g) => { g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = '#1b1b22'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 14); g.moveTo(64, 64); g.lineTo(60, 26); g.stroke(); });
  const c = cyl(0.42, 0.24, M('#c0392b', { roughness: 0.4 }), 886.3, 2.66, 390.2, scene, 24); c.rotation.x = PI / 2; const f = new THREE.Mesh(new THREE.CircleGeometry(0.36, 32), new THREE.MeshStandardMaterial({ map: ck })); f.position.set(886.3, 2.66, 390.33); scene.add(f); }
const pellLamp = new THREE.PointLight('#ffcf8a', 0, 36, 1.4); pellLamp.position.set(893.2, 7.4, 391.2); scene.add(pellLamp);
const pellFill = new THREE.PointLight('#9fb4ff', 0, 40, 1.2); pellFill.position.set(890, 9, 401); scene.add(pellFill);

// ====================== PIP, the little dragon ======================
// local: origin on the floor under the hips, facing +z. Parts: body (pivots at the hips), head on the neck, jaw, wings, tail, four legs
const PIPMATS = { g: M('#5cc45a', { roughness: 0.42 }), b: M('#d8ee8a', { roughness: 0.5 }), o: M('#ff9f43', { roughness: 0.4 }), c: M('#fff1c4', { roughness: 0.4 }), k: M('#1b1b22', { roughness: 0.2 }), w: M('#ffffff', { roughness: 0.2 }), m: M('#7a2632', { roughness: 0.6 }), wing: M('#ffb86b', { roughness: 0.5, side: THREE.DoubleSide }) };
const PIP = { g: new THREE.Group() }; scene.add(PIP.g);
{ const P = PIP, G = PIPMATS;
  P.body = grp(P.g, 0, 0.72, -0.5);                                                                       // hip pivot
  P.torso = sph(0.75, G.g, 0, 0.3, 0.5, 1.0, 0.88, 1.32, P.body); sph(0.6, G.b, 0, 0.16, 0.78, 0.88, 0.82, 1.05, P.body);
  for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 12), G.o); sp.position.set(0, 0.93 - Math.abs(i - 1.5) * 0.05, 1.0 - i * 0.36); sp.rotation.x = -0.25; P.body.add(sp); }
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.36, 0.8, 20), G.g); nk.position.set(0, 0.82, 1.18); nk.rotation.x = 0.55; P.body.add(nk);
  P.head = grp(P.body, 0, 1.05, 1.42); const H = P.head;                                                // head pivot (the top of the neck)
  H.add(at(rbox(1.04, 0.88, 0.94, G.g, 0.36), 0, 0.3, 0.15)); H.add(at(rbox(0.78, 0.44, 0.62, G.g, 0.2), 0, 0.12, 0.66));
  for (const s of [-1, 1]) { sph(0.055, G.k, s * 0.15, 0.24, 0.97, 1, 0.7, 0.6, H); const hn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.4, 14), G.c); hn.position.set(s * 0.28, 0.82, -0.08); hn.rotation.set(-0.5, 0, s * -0.25); H.add(hn);
    const fr = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 4), G.o); fr.position.set(s * 0.56, 0.36, -0.02); fr.rotation.set(0, 0, s * -1.2); H.add(fr); }
  P.eyes = []; P.shut = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.27, 0.42, 0.55); H.add(e); sph(0.2, G.w, 0, 0, 0, 1, 1.1, 0.55, e); sph(0.12, G.k, s * 0.02, -0.01, 0.07, 1, 1.1, 0.5, e); sph(0.045, G.w, s * -0.03, 0.05, 0.13, 1, 1, 0.5, e); P.eyes.push(e);
    const lid = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 20, PI), G.k); lid.position.set(s * 0.27, 0.42, 0.62); lid.rotation.z = PI; H.add(lid); P.shut.push(lid); }
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 8), G.w); f.position.set(s * 0.18, -0.12, 0.88); f.rotation.x = PI; H.add(f); }          // two little fangs
  P.jaw = grp(H, 0, -0.08, 0.32); P.jaw.add(at(rbox(0.7, 0.16, 0.64, G.b, 0.07), 0, -0.04, 0.3)); const inner = at(rbox(0.6, 0.06, 0.55, G.m, 0.03), 0, 0.05, 0.3); P.jaw.add(inner);
  P.wings = []; for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.15, 0.55); sh.lineTo(0.95, 0.85); sh.quadraticCurveTo(0.8, 0.45, 0.95, 0.25); sh.quadraticCurveTo(0.6, 0.25, 0.62, 0.02); sh.quadraticCurveTo(0.3, 0.12, 0, 0);
    const w = new THREE.Group(); w.position.set(s * 0.42, 0.85, 0.7); P.body.add(w); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 16), G.wing); m.scale.set(s, 1, 1); m.rotation.x = -PI / 2 + 0.2; m.castShadow = true; w.add(m);
    P.wings.push(w); }
  P.tail = []; let par = P.body, pos = [0, 0.25, -0.15]; for (let i = 0; i < 5; i++) { const t = grp(par, ...pos); const r0 = 0.3 - i * 0.05, r1 = r0 - 0.05; const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 0.6, 16), G.g); c.rotation.x = PI / 2; c.position.z = -0.28; c.castShadow = true; t.add(c);
    sph(r0 * 1.02, G.g, 0, 0, 0, 1, 1, 1, t); if (i < 4) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 10), G.o); sp.position.set(0, r0 * 0.9, -0.28); t.add(sp); } P.tail.push(t); par = t; pos = [0, 0, -0.56]; }
  { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.5, 4), G.o); tip.scale.set(1, 1, 0.35); tip.rotation.set(-PI / 2, 0, 0); tip.position.z = -0.78; P.tail[4].add(tip); }
  P.legs = {}; const leg = (nm, x, y, z) => { const l = grp(P.body, x, y, z); l.add(at(rbox(0.42, 0.72, 0.46, G.g, 0.18), 0, -0.3, 0)); for (const dx of [-0.13, 0, 0.13]) { const cl = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 8), G.c); cl.position.set(dx, -0.64, 0.25); cl.rotation.x = PI / 2; l.add(cl); } P.legs[nm] = l; };
  leg('fr', 0.42, -0.02, 1.0); leg('fl', -0.42, -0.02, 1.0); leg('br', 0.5, 0.02, 0.05); leg('bl', -0.5, 0.02, 0.05);
  P.g.traverse(m => { if (m.isMesh) m.castShadow = true; }); }
PIP.g.visible = false; DYNP.push(PIP.g);
// pose Pip. o: x,y,z, ry (world), sit (0..1: hips down, chest up), head [pitch, yaw], jaw 0..1, flap, tail sway, lift (front legs up), eyes 'open'|'shut'|'happy', fade 0..1 opacity
function pip(o = {}) { const P = PIP; P.g.visible = true; P.g.position.set(o.x, o.y || 0, o.z); P.g.rotation.set(0, o.ry || 0, 0); const t = _T;
  const sit = o.sit || 0, crouch = o.crouch || 0; P.body.position.set(0, 0.72 - crouch * 0.42, -0.5); P.body.rotation.set(-0.95 * sit + (o.pitch || 0), 0, o.roll || 0);
  const hp = o.head || [0, 0]; P.head.rotation.set(0.95 * sit - (o.pitch || 0) + hp[0] + Math.sin(t * 2.1) * 0.03, hp[1], 0);
  P.jaw.rotation.x = 0.55 * (o.jaw || 0);
  const fl = o.flap ?? 0; P.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.set(0, 0, o.curl ? s * -0.1 : s * (0.25 + fl * (0.5 + 0.5 * Math.sin(t * 22)))); });
  const sw = o.sway ?? 1; P.tail.forEach((s, i) => { s.rotation.set(o.curl ? (i === 0 ? 0.42 : 0.02) : (i === 0 ? 0.35 - sit * 0.6 : -0.08), (o.curl ? o.curl * 0.62 : Math.sin(t * 2.6 - i * 0.7) * 0.16 * sw), 0); });
  const lift = o.lift || 0; for (const nm of ['fr', 'fl']) P.legs[nm].rotation.set(0.95 * sit - lift * 1.1 - crouch * 1.2, 0, 0);
  for (const nm of ['br', 'bl']) P.legs[nm].rotation.set(sit ? 0.95 * sit - 1.45 * sit : -crouch * 1.1, 0, 0);
  const shut = o.eyes === 'shut'; P.eyes.forEach(e => { e.visible = !shut; e.scale.y = o.eyes === 'happy' ? 0.55 : 1; }); P.shut.forEach(l => l.visible = shut);
  const op = o.fade ?? 1; for (const m of Object.values(PIPMATS)) { m.transparent = op < 1; m.opacity = op; m.depthWrite = true; } return P; }
// Pip's head position in the world (for cameras)
const pipHead = () => { PIP.g.updateMatrixWorld(true); return PIP.head.localToWorld(new THREE.Vector3(0, 0.3, 0.3)); };
const pipMouth = () => { PIP.g.updateMatrixWorld(true); return PIP.head.localToWorld(new THREE.Vector3(0, 0.02, 0.98)); };
function puff(k, at0) { if (k <= 0 || k >= 1) return; PUFFS.forEach((s, i) => { const u = clamp(k * 1.4 - i * 0.08); if (u <= 0) return; s.visible = true; s.material.opacity = 0.85 * (1 - u); s.scale.setScalar(0.35 + u * 1.1 + i * 0.08); s.position.set(at0.x + Math.sin(i * 2.3) * 0.25 * u, at0.y + u * 1.4 + i * 0.05, at0.z + Math.cos(i * 1.7) * 0.25 * u); }); }

// ====================== the parrot (Dash's) and the sheep (from the counting book) ======================
const PARROT = { g: new THREE.Group() }; scene.add(PARROT.g);
{ const R = M('#e03131', { roughness: 0.4 }), B = M('#2a74f0', { roughness: 0.4 }), Y = M('#ffd43b', { roughness: 0.4 }), Kk = M('#1b1b22', { roughness: 0.3 }), Wt = M('#ffffff', { roughness: 0.3 }), P = PARROT;
  P.body = grp(P.g, 0, 0.55, 0); sph(0.34, R, 0, 0, 0, 1, 1.35, 0.95, P.body); const hd = sph(0.28, R, 0, 0.5, 0.08, 1, 1, 1, P.body);
  for (const s of [-1, 1]) { sph(0.1, Wt, s * 0.17, 0.56, 0.18, 0.5, 1, 1, P.body); sph(0.05, Kk, s * 0.21, 0.57, 0.21, 0.5, 1, 1, P.body); }
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 14), Y); bk.position.set(0, 0.44, 0.38); bk.rotation.x = PI / 2 + 0.6; P.body.add(bk);
  P.wings = []; for (const s of [-1, 1]) { const w = grp(P.body, s * 0.3, 0.2, 0); const m = sph(0.24, B, s * 0.08, -0.25, -0.05, 0.35, 1.3, 0.8, w); P.wings.push(w); sph(0.12, Y, s * 0.1, -0.55, -0.08, 0.3, 0.9, 0.7, w); }
  for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.75), [B, R, Y][i]); f.position.set((i - 1) * 0.09, -0.45, -0.38); f.rotation.x = 0.9; P.body.add(f); }
  for (const s of [-1, 1]) { const ft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.22), M('#8d93a8')); ft.position.set(s * 0.13, -0.5, 0.05); P.body.add(ft); }
  P.g.traverse(m => { if (m.isMesh) m.castShadow = true; }); }
PARROT.g.visible = false;
function parrot(x, y, z, ry, flap = 0, t = _T) { const P = PARROT; P.g.visible = true; P.g.position.set(x, y, z); P.g.rotation.set(0, ry, 0); P.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.set(0, 0, s * flap * (0.6 + 0.6 * Math.sin(t * 30))); }); P.body.rotation.x = -0.1 * flap; }
function mkSheep() { const g = new THREE.Group(); scene.add(g); const Wt = M('#fbfbf8', { roughness: 0.9, flatShading: true }), Dk = M('#3a3a48', { roughness: 0.5 }); const body = grp(g, 0, 1.0, 0);
  for (const [x, y, z, r] of [[0, 0, 0, 0.62], [0.32, 0.12, 0.35, 0.42], [-0.32, 0.12, 0.35, 0.42], [0.3, 0.1, -0.4, 0.44], [-0.3, 0.1, -0.4, 0.44], [0, 0.32, 0, 0.45], [0, 0.05, 0.6, 0.38], [0, 0.05, -0.65, 0.38]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), Wt); m.position.set(x, y, z); body.add(m); }
  const hd = grp(body, 0, 0.2, 0.85); hd.add(at(rbox(0.46, 0.55, 0.5, Dk, 0.18), 0, 0, 0.1)); for (const s of [-1, 1]) { hd.add(at(rbox(0.3, 0.1, 0.16, Dk, 0.04), s * 0.32, 0.15, 0.02, 0, 0, s * -0.4)); sph(0.07, M('#ffffff'), s * 0.12, 0.08, 0.36, 1, 1, 0.5, hd); sph(0.035, M('#1b1b22'), s * 0.12, 0.08, 0.39, 1, 1, 0.5, hd); }
  const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), Wt); top.position.set(0, 0.3, 0.05); hd.add(top);
  const legs = []; for (const [x, z] of [[0.28, 0.42], [-0.28, 0.42], [0.28, -0.42], [-0.28, -0.42]]) { const l = grp(body, x, -0.4, z); l.add(at(rbox(0.16, 0.62, 0.16, Dk, 0.05), 0, -0.3, 0)); legs.push(l); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.visible = false; return { g, body, hd, legs }; }
const SHEEP = [mkSheep(), mkSheep(), mkSheep()];
function sheep(i, x, z, ry, walk = 0, sc = 1, y = 0) { const s = SHEEP[i]; s.g.visible = true; s.g.position.set(x, y, z); s.g.rotation.set(0, ry, 0); s.g.scale.setScalar(sc); const t = _T * 7 + i;
  s.legs.forEach((l, k) => l.rotation.x = walk * Math.sin(t + (k === 0 || k === 3 ? 0 : PI)) * 0.5); s.body.position.y = 1.0 + walk * Math.abs(Math.sin(t)) * 0.06; s.hd.rotation.set(Math.sin(_T * 1.3 + i) * 0.1, Math.sin(_T * 0.9 + i) * 0.2, 0); }

// ====================== moods, colliders, reset ======================
MOODS.bed = { ...MOODS.night, hs: '#7f96d8', hg: '#2a2438', hi: 1.15, si: 0.2, ex: 1.08 }; CLOUDCOL.bed = CLOUDCOL.night;
MOODS.knight = { ...MOODS.night, hs: '#8fa6e8', hg: '#2a2438', hi: 1.25, si: 0.15, win: '#ffcf70', wi: 0.4, ex: 1.1 }; CLOUDCOL.knight = CLOUDCOL.night;
MOODS.kmorning = { ...MOODS.dawn, hs: '#fff0dc', hg: '#8a6a4a', hi: 2.1, si: 2.4, ex: 1.04 }; CLOUDCOL.kmorning = CLOUDCOL.dawn;
MOODS.pnight = { ...MOODS.night, hs: '#7f96d8', hg: '#2a2438', hi: 1.05, si: 0.15, ex: 1.1 }; CLOUDCOL.pnight = CLOUDCOL.night;
MOODS.morning = { ...MOODS.dawn, hi: 1.85, si: 3.1, ex: 1.02 }; CLOUDCOL.morning = CLOUDCOL.dawn;
const kLight = new THREE.PointLight('#ffc98a', 0, 44, 1.4); kLight.position.set(846, 9.2, 386); scene.add(kLight);           // the light under the stove hood, left on at night
const kMoon = new THREE.PointLight('#a8c0ff', 0, 50, 1.2); kMoon.position.set(856, 10, 400); scene.add(kMoon);
const kRoom = new THREE.PointLight('#ffe2bd', 0, 60, 1.2); kRoom.position.set(851, 11.5, 395); scene.add(kRoom);
const kSun = new THREE.PointLight('#fff1d0', 0, 60, 1.0); kSun.position.set(851, 9, 383); scene.add(kSun);
[walker, gran, milo, dash, mom, mochi].forEach(registerColliders);
// the crayon in Milo's right fist (added after his colliders, so it may touch the paper)
const HCRAY = mkCrayon('#ff8a1f'); HCRAY.position.set(0, -0.86, 0.3); HCRAY.rotation.x = PI / 2 + 0.5; milo.aR.el.add(HCRAY); HCRAY.visible = false;
NAPKIN.visible = false; PIP.jaw.add(NAPKIN); NAPKIN.position.set(0.12, -0.3, 0.62); NAPKIN.rotation.set(0.3, 0.4, 0);
DYNP.push(CBOX, LOAF, NAPH, BUCKET, PARROT.g, ...SHEEP.map(s => s.g), CRAYBOX);
function oreset() { [BOOK, PBOOK, SBOOK].forEach(b => { b.g.visible = false; b.g.scale.setScalar(1); }); BOOKGLOW.visible = false; CPAGE.visible = false; CRAYBOX.visible = false; LOOSE.forEach(k => k.visible = false); HCRAY.visible = false;
  bedLight.intensity = 0; fillLight.intensity = 0; kLight.intensity = 0; kMoon.intensity = 0; kRoom.intensity = 0; kSun.intensity = 0; pellLamp.intensity = 0; pellFill.intensity = 0; PLAMPM.emissiveIntensity = 1.2; KITCH.bulb.material.emissiveIntensity = 0;
  for (const nm in BLANKET) { BLANKET[nm].scale.set(1, 1, 1); BLANKET[nm].position.y = BR.top + 0.7; BLANKET[nm].position.z = BR.z0 + 5.6; }
  for (const k of Object.keys(DCH)) { const [x, z, ry] = DCH[k].userData.home; DCH[k].position.set(x, 0, z); DCH[k].rotation.set(0, ry, 0); DCH[k].visible = true; }
  for (const p of Object.values(PLACE)) p.visible = false; MID.visible = false; PIPPLATE.visible = false; BUCKET.visible = false; KSKYP.material = KSKY.night;
  CBOX.visible = false; SPILL.visible = false; FLOORSPILL.visible = false; PEELS.forEach(p => p.visible = false); LOAF.visible = false; NAPH.visible = false; NAPKIN.visible = false; PUFFS.forEach(s => s.visible = false);
  PIP.g.visible = false; PARROT.g.visible = false; SHEEP.forEach(s => s.g.visible = false); GREY.visible = false; WK.straw.visible = true; WK.fed.visible = false; WK.lad.visible = false; WK.hand.visible = false; WK.handStraw.visible = false; }

// a camera looking straight at a plane (a page, a cover): the plane's own up is the screen's up, so text reads level
function planeCam(m, dist, fov = 34, off = [0, 0]) { m.updateWorldMatrix(true, false); const q = new THREE.Quaternion(); m.getWorldQuaternion(q); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(q), up = new THREE.Vector3(0, 1, 0).applyQuaternion(q), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
  const c = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld).addScaledVector(rt, off[0]).addScaledVector(up, off[1]); camera.up.copy(up); cam([c.x + n.x * dist, c.y + n.y * dist, c.z + n.z * dist, c.x, c.y, c.z, fov]); }

const camFill = new THREE.PointLight('#fff2e0', 0, 26, 1.6); scene.add(camFill); let camFillK = 0;

function holdClosed(c, b, o = {}) { c.aR.sh.rotation.set(o.sh ?? -0.75, 0, 0.12); c.aR.el.rotation.set(o.el ?? -0.55, 0, 0); c.aR.sh.quaternion.setFromEuler(c.aR.sh.rotation); const f = fist(c, 'aR'); const ry = c.root.rotation.y;
  b.g.visible = true; bookSet(b, 0); b.g.rotation.order = 'YXZ'; b.g.rotation.set(0, ry - PI / 2, 0); const fw = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), sd = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry));
  b.g.position.copy(f).addScaledVector(fw, 0.1).addScaledVector(sd, -0.05); b.g.position.y += b.h / 2 - 0.25;
  b.g.position.addScaledVector(fw, -b.w / 2); }
