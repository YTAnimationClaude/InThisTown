// ====================== ONE HALL PASS: this story's props, the boy by the lockers, the notice board's poster, the hallway's dimming ======================
const OHP = [], OHS = [];                                                         // dynamic props (hidden every frame) / static hallway pieces
const ohs = (o) => { OHS.push(o); return o; };
const noC = (o) => { o.traverse(m => { m.userData.noCollide = true; }); return o; };
// ---------- the notice board: cork, the bake sale poster and a few notes. kind: new | y1994 | y1979 ----------
let POSTK = null;
function poster(kind = 'new') { if (POSTK === kind) return; POSTK = kind; const g = PCV.getContext('2d'), W2 = 1200, H2 = 800, r = rng(kind === 'new' ? 3 : kind === 'y1994' ? 5 : 8);
  g.setTransform(2, 0, 0, 2, 0, 0); const age = kind === 'new' ? 0 : kind === 'y1994' ? 1 : 2;
  g.fillStyle = ['#b98a5a', '#a87d50', '#8f6942'][age]; g.fillRect(0, 0, W2, H2); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,235,200' : '60,35,15'},${0.08 + r() * 0.12})`; g.fillRect(r() * W2, r() * H2, 3, 3); }
  const paperC = ['#fffdf6', '#f3e2a6', '#d9b77a'][age], inkC = ['#c2185b', '#a0522d', '#7a4a2a'][age];
  const pin = (x, y, c) => { g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.arc(x + 4, y + 5, 12, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(x - 4, y - 4, 4, 0, 7); g.fill(); };
  const note = (x, y, w, h, rot, lines, bg) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-w / 2 + 6, -h / 2 + 8, w, h); g.fillStyle = bg; g.fillRect(-w / 2, -h / 2, w, h);
    if (age) { g.fillStyle = `rgba(120,80,30,${0.12 * age})`; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse((r() - 0.5) * w, (r() - 0.5) * h, 10 + r() * 40, 6 + r() * 24, r() * 3, 0, 7); g.fill(); } }
    g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([t, s, c], i) => { g.fillStyle = c; g.font = `900 ${s}px Cap, sans-serif`; g.fillText(t, 0, -h / 2 + 18 + (i + 0.5) * (h - 36) / lines.length); }); g.restore(); pin(x, y - h / 2 + 14, ['#e03131', '#2a74f0', '#2f9d55'][Math.floor(r() * 3)]); };
  // side notes, older in every lap
  note(150, 210, 230, 250, -0.08, age === 2 ? [['FIRE', 46, inkC], ['DRILL', 46, inkC], ['1979', 40, '#1b1b22']] : age === 1 ? [['SPELLING', 34, inkC], ['BEE', 52, inkC], ['1994', 40, '#1b1b22']] : [['CHESS', 48, '#2a74f0'], ['CLUB', 48, '#2a74f0'], ['TUESDAY', 34, '#1b1b22']], paperC);
  note(1050, 230, 230, 230, 0.07, age === 2 ? [['ROLLER', 40, inkC], ['DISCO', 46, inkC], ['SAT.', 40, '#1b1b22']] : age === 1 ? [['LOST:', 40, inkC], ['WALKMAN', 38, inkC], ['ASK ME', 34, '#1b1b22']] : [['LOST:', 46, '#c81e1e'], ['RED', 46, '#c81e1e'], ['MITTEN', 40, '#1b1b22']], paperC);
  note(160, 600, 220, 200, 0.06, [['LUNCH', 42, '#1b1b22'], [age === 2 ? 'MEATLOAF' : age === 1 ? 'TACOS' : 'PIZZA', 40, inkC]], age ? paperC : '#fff3a8');
  // the bake sale poster in the middle (the big date is what changes)
  g.save(); g.translate(600, 410); g.rotate(age === 2 ? 0.05 : age === 1 ? -0.03 : 0); const w = 560, h = 640; g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); g.fillStyle = paperC; g.fillRect(-w / 2, -h / 2, w, h);
  if (age) { g.fillStyle = `rgba(110,70,25,${0.1 * age})`; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse((r() - 0.5) * w, (r() - 0.5) * h, 20 + r() * 60, 10 + r() * 30, r() * 3, 0, 7); g.fill(); } }
  if (age === 2) { g.fillStyle = ['#b98a5a', '#a87d50', '#8f6942'][age]; g.beginPath(); g.moveTo(w / 2, -h / 2); g.lineTo(w / 2 - 90, -h / 2); g.lineTo(w / 2, -h / 2 + 110); g.fill(); }   // a torn corner
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = inkC; g.font = '900 96px Cap, sans-serif'; g.fillText('BAKE', 0, -h / 2 + 90); g.fillText('SALE', 0, -h / 2 + 190);
  // a cupcake
  g.fillStyle = age ? '#b07a4a' : '#ff9ec4'; g.beginPath(); g.ellipse(0, -20, 92, 52, 0, PI, 0); g.fill(); g.fillStyle = age ? '#8a6038' : '#c98a4b'; g.beginPath(); g.moveTo(-84, -16); g.lineTo(84, -16); g.lineTo(60, 76); g.lineTo(-60, 76); g.closePath(); g.fill(); g.fillStyle = '#e03131'; g.beginPath(); g.arc(0, -76, 16, 0, 7); g.fill();
  g.fillStyle = '#1b1b22'; g.font = '900 62px Cap, sans-serif'; g.fillText('FRIDAY', 0, 150); g.fillStyle = age ? '#7a1f1f' : '#2a74f0'; g.font = '900 104px Cap, sans-serif'; g.fillText(['2026', '1994', '1979'][age], 0, 250); g.restore();
  pin(600, 410 - 640 / 2 + 20, '#ffd43b');
  g.setTransform(1, 0, 0, 1, 0, 0); PTX.needsUpdate = true; }
poster('new');
// ---------- the trophy case (north wall, x 702.6..711.4) ----------
{ const X0 = 702.6, X1 = 711.4, XC = (X0 + X1) / 2, ZB = -HZ, D = 1.6, YB = 1.4, YT = 8.2, ZF = ZB + D;
  ohs(box(X1 - X0, YB, D, DARKWOOD, XC, YB / 2, ZB + D / 2)); ohs(box(X1 - X0, 0.4, D, DARKWOOD, XC, YT + 0.2, ZB + D / 2));             // plinth, top
  for (const x of [X0 + 0.2, X1 - 0.2]) ohs(box(0.4, YT - YB, D, DARKWOOD, x, (YB + YT) / 2, ZB + D / 2));                                   // sides
  ohs(box(X1 - X0 - 0.8, YT - YB, 0.1, '#1f3f7a', XC, (YB + YT) / 2, ZB + 0.08));                                                          // blue felt back
  ohs(box(X1 - X0 - 0.8, 0.1, D - 0.3, M('#dfefff', { roughness: 0.05, metalness: 0.2 }), XC, 4.6, ZB + D / 2 - 0.05));                    // glass shelf
  const GOLD = M('#e8b923', { metalness: 0.85, roughness: 0.28 }), SILV = M('#cfd6e0', { metalness: 0.85, roughness: 0.25 });
  const cup = (x, y, s, mat) => { const pts = [[0, 0], [0.42, 0], [0.42, 0.16], [0.14, 0.24], [0.1, 0.62], [0.2, 0.7], [0.52, 0.9], [0.6, 1.5], [0.56, 1.5], [0.48, 0.95], [0.18, 0.78], [0, 0.78]].map(([a, b]) => new THREE.Vector2(a * s, b * s));
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), mat); m.position.set(x, y, ZB + D / 2 - 0.05); m.castShadow = true; scene.add(m); ohs(m);
    for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.26 * s, 0.05 * s, 8, 16, PI), mat); h.position.set(x + sx * 0.62 * s, y + 1.12 * s, ZB + D / 2 - 0.05); h.rotation.z = -sx * PI / 2; scene.add(h); ohs(h); } };
  cup(XC - 2.6, YB, 1.5, GOLD); cup(XC, YB, 2.2, GOLD); cup(XC + 2.6, YB, 1.4, SILV); cup(XC - 1.6, 4.65, 1.2, SILV); cup(XC + 1.4, 4.65, 1.3, GOLD);
  const pl = label('CHAMPIONS', 3.6, 0.7, { bg: '#e8b923', fg: '#1b1b22' }); pl.position.set(XC, YB + 0.5, ZF + 0.02); scene.add(pl); ohs(pl);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 - 0.8, YT - YB), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.3, depthWrite: false }));
  gl.position.set(XC, (YB + YT) / 2, ZF - 0.12); scene.add(gl); ohs(gl);
  const tl = label('TROPHIES', 4.4, 1.0, { bg: '#1f3f7a', fg: '#ffd43b' }); tl.position.set(XC, YT + 1.1, ZB + 0.32); scene.add(tl); ohs(tl); ohs(box(4.6, 1.2, 0.1, '#e8b923', XC, YT + 1.1, ZB + 0.25)); }
// ---------- the water fountain (north wall, x 716) ----------
{ const X = 716.0, ZB = -HZ, STEELF = M('#c3c9d4', { metalness: 0.75, roughness: 0.3 });
  ohs(box(2.6, 0.7, 1.7, STEELF, X, 3.5, ZB + 0.85)); ohs(box(2.2, 0.08, 1.3, M('#8d96a8', { metalness: 0.7, roughness: 0.25 }), X, 3.86, ZB + 0.95));
  ohs(box(0.5, 3.15, 0.5, STEELF, X, 1.575, ZB + 0.35)); ohs(rb(0.3, 0.4, 0.3, STEELF, X + 0.6, 4.1, ZB + 1.0, scene, 0.1)); ohs(rb(0.36, 0.36, 0.2, '#3a3d4d', X + 1.05, 3.6, ZB + 1.72, scene, 0.06));
  const s = sign('WATER', 2.4, 0.9, { fg: '#2a74f0' }); s.position.set(X, 6.4, ZB + 0.08); scene.add(s); ohs(s); }
// ---------- the lost and found under its sign (south wall, x 709): a crate, an old brown coat over the side ----------
{ const X = 709.0, Z = HZ - 1.1; ohs(box(3.4, 2.0, 1.8, { fab: 'planks', c: '#c98a4b', bump: 1.2 }, X, 1.0, Z));
  const coat = new THREE.Group(); coat.position.set(X, 5.0, HZ - 0.5); scene.add(coat); ohs(coat); const CO = { fab: 'knit', c: '#6b4a2a' }, CO2 = { fab: 'knit', c: '#5a3c22' };
  coat.add(at(rbox(0.3, 0.3, 0.5, M('#8d93a8', { metalness: 0.6, roughness: 0.3 }), 0.06), 0, 1.75, -0.3));                                              // the hook (local -z is the wall)
  coat.add(at(rbox(2.1, 2.9, 0.5, CO, 0.18), 0, 0.0, 0), at(rbox(1.3, 0.5, 0.56, CO2, 0.16), 0, 1.5, 0));                                                // body, collar
  for (const sx of [-1, 1]) coat.add(at(rbox(0.55, 2.4, 0.5, CO2, 0.18), sx * 1.25, 0.05, -0.02, 0, 0, sx * 0.06));                                      // sleeves
  for (const dy of [0.9, 0.2, -0.5]) coat.add(at(rbox(0.2, 0.2, 0.06, '#d9c9a3', 0.06), 0.25, dy, 0.27));
  coat.add(at(rbox(0.8, 0.5, 0.06, '#4b3220', 0.05), -0.5, -0.7, 0.27));                                                                              // a pocket
  coat.rotation.y = PI;
  ohs(rb(0.9, 0.9, 0.9, M('#e03131', { roughness: 0.5 }), X + 1.0, 2.45, Z + 0.1, scene, 0.4)); ohs(rb(0.8, 0.5, 0.4, { fab: 'knit', c: '#2a74f0' }, X - 0.9, 2.25, Z, scene, 0.15)); }
// ---------- two-bone arm reach with the 0.8 rad elbow limit (from The Empty Chair, eprops.js) ----------
const _rv = new THREE.Vector3(), _rf = new THREE.Vector3(), _rp = new THREE.Vector3(), _re = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x1 = new THREE.Vector3(), _x2 = new THREE.Vector3(), _rq = new THREE.Quaternion(), _rq2 = new THREE.Quaternion();
function reach(c, arm, F, grip = [0, -0.85, 0], pole = [0.8, -0.6, -0.1]) { const sh = arm.sh, body = sh.parent; body.updateWorldMatrix(true, false);
  _rf.copy(F); body.worldToLocal(_rf).sub(sh.position); const d = _rf.length(); const [gx, gy, gz] = grip;
  const v = (th) => _rv.set(gx, -1 + gy * Math.cos(th) + gz * Math.sin(th), -gy * Math.sin(th) + gz * Math.cos(th));
  let lo = 0, hi = 0.8; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (v(m).length() > d) lo = m; else hi = m; }
  const th = (lo + hi) / 2; arm.el.rotation.set(-th, 0, 0); v(th).normalize(); _rf.normalize();
  _re.set(_rv.x * _rv.y, -1 + _rv.y * _rv.y, _rv.z * _rv.y);   // the elbow's offset from the shoulder-grip line, at rest
  _re.normalize(); _rp.set(pole[0] * Math.sign(sh.position.x), pole[1], pole[2]); _rp.addScaledVector(_rf, -_rp.dot(_rf)).normalize();                       // where it should point
  _m1.makeBasis(_rv, _re, _x1.crossVectors(_rv, _re)); _m2.makeBasis(_rf, _rp, _x2.crossVectors(_rf, _rp)); _m2.multiply(_m1.transpose()); sh.quaternion.setFromRotationMatrix(_m2); }
// ---------- hall passes: paper cards. Held ones stand on the fist (bottom edge in the hand), facing where the holder faces ----------
const PASSTEX = {};
function passTex(name, year, aged, used = false) { const key = name + year + aged + used; if (PASSTEX[key]) return PASSTEX[key]; return PASSTEX[key] = canvasTex(512, 300, (g, W2, H2) => { const r = rng(name.length * 7 + (aged ? 3 : 1));
  g.fillStyle = aged ? '#e9c97a' : '#fff3a8'; g.fillRect(0, 0, W2, H2); if (aged) { for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(120,70,20,${0.05 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * W2, r() * H2, 10 + r() * 50, 6 + r() * 20, r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(110,70,30,0.45)'; g.lineWidth = 4; for (const [a, b, c, d] of [[W2 / 2, 0, W2 / 2 + 10, H2], [0, H2 / 2, W2, H2 / 2 - 8], [W2 / 4, 0, W2 / 4 - 6, H2], [W2 * 0.75, 0, W2 * 0.75 + 4, H2]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } }
  g.strokeStyle = aged ? '#8a5a2a' : '#c81e1e'; g.lineWidth = 12; g.strokeRect(10, 10, W2 - 20, H2 - 20); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = aged ? '#8a3a1a' : '#c81e1e'; g.font = '900 78px Cap, sans-serif'; g.fillText('HALL PASS', W2 / 2, 78);
  g.fillStyle = aged ? '#3a2a6a' : '#2a4ad0'; g.font = '900 70px Cap, sans-serif'; g.fillText(name, W2 / 2, 170); g.fillStyle = '#1b1b22'; g.font = '900 46px Cap, sans-serif'; g.fillText(year, W2 / 2, 240);
  if (used) { g.save(); g.translate(W2 * 0.72, H2 * 0.8); g.rotate(-0.22); g.strokeStyle = 'rgba(200,20,30,0.85)'; g.fillStyle = 'rgba(200,20,30,0.85)'; g.lineWidth = 12; g.strokeRect(-130, -50, 260, 100); g.font = '900 76px Cap, sans-serif'; g.fillText('USED', 0, 6); g.restore(); } }); }
function mkPass(name, year, aged = false, s = 1, used = false) { const g = new THREE.Group(); scene.add(g); OHP.push(g); const w = 1.3 * s, h = 0.76 * s;
  box(w, h, 0.03, aged ? '#e9c97a' : '#fff3a8', 0, 0, 0, g).castShadow = false; for (const side of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: passTex(name, year, aged, used), roughness: 0.75 })); m.position.z = side * 0.02; if (side < 0) m.rotation.y = PI; g.add(m); }
  g.userData.h = h; return noC(g); }
const P_MILO = mkPass('MILO', '2023'), P_PELL = mkPass('PELL', '1979', true), P_DASH = mkPass('DASH', '2023'), P_USED = mkPass('PELL', '1979', true, 1, true), P_BLANK = mkPass('YOUR NAME', ''), P_PIPU = mkPass('PIP', '2023', false, 1, true), P_STACK = [mkPass('ZARA', '2023'), mkPass('DASH', '2023'), mkPass('MOCHI', '2023'), mkPass('PIP', '2023')];
// hold a pass in a hand: its bottom edge sits in the fist, it faces the holder's facing (+ yaw), tilted back by `tilt`
function holdPass(c, P, arm = 'aR', yaw = 0, tilt = 0.15, d = 1.12, side = 0) { c.root.updateMatrixWorld(true); const h = handOf(c, arm, d); P.visible = true; P.rotation.set(-tilt, c.root.rotation.y + yaw, 0, 'YXZ');
  const up = new THREE.Vector3(0, 1, 0).applyEuler(P.rotation); P.position.copy(h).addScaledVector(up, P.userData.h / 2 - 0.12); if (side) P.position.addScaledVector(new THREE.Vector3(1, 0, 0).applyEuler(P.rotation), side); return P; }
// a pass lying flat (on a desk), text up and readable from +z... rot = yaw of the text's top
function layPass(P, x, y, z, rot = 0) { P.visible = true; P.rotation.set(-PI / 2, 0, rot); P.position.set(x, y + 0.02, z); return P; }
// ---------- Dash's lunchbox and the plastic sleeve ----------
const LBOX = new THREE.Group(); scene.add(LBOX); OHP.push(LBOX);
{ LBOX.add(at(rbox(1.9, 0.9, 1.2, M('#e03131', { roughness: 0.4 }), 0.1), 0, 0.45, 0)); const lid = new THREE.Group(); lid.position.set(0, 0.9, -0.6); LBOX.add(lid); lid.add(at(rbox(1.9, 0.14, 1.2, M('#c81e1e', { roughness: 0.4 }), 0.06), 0, 0.07, 0.6));
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 8, 16, PI), M('#2b2d42')); hd.position.set(0, 0.14, 0.6); lid.add(hd); LBOX.userData.lid = lid;
  const st = label('DASH', 1.0, 0.36, { bg: '#ffd43b', fg: '#1b1b22' }); st.position.set(0, 0.5, 0.605); LBOX.add(st); }
const SLEEVE = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.92, 0.08), new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, depthWrite: false })); scene.add(SLEEVE); OHP.push(SLEEVE); noC(SLEEVE);
// ---------- Milo's first-grade spelling test and a tissue ----------
const SPELL = new THREE.Group(); scene.add(SPELL); OHP.push(SPELL);
{ box(1.26, 0.03, 1.8, '#fffdf6', 0, 0, 0, SPELL); const t = canvasTex(360, 512, (g, W2, H2) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#1b1b22'; g.textAlign = 'center'; g.font = '900 34px Cap, sans-serif'; g.fillText('SPELLING', W2 / 2, 40);
    g.textAlign = 'left'; g.font = '900 24px Cap, sans-serif'; g.fillText('NAME:', 18, 84); g.fillStyle = '#2a4ad0'; g.font = HAND; g.fillText('MILO', 108, 82); ['CAT', 'DOG', 'SUN', 'HAT', 'RED', 'BIG', 'BUS'].forEach((w, i) => { g.fillStyle = '#1b1b22'; g.font = '900 24px Cap, sans-serif'; g.fillText(`${i + 1}.`, 18, 140 + i * 48); g.fillStyle = '#2a4ad0'; g.font = HAND; g.fillText(w, 70, 140 + i * 48); });
    const r = rng(4); g.fillStyle = '#d0021b'; for (const [x, y, s] of [[200, 200, 34], [240, 260, 22], [170, 300, 28], [260, 330, 16], [210, 400, 30], [150, 240, 12], [290, 210, 14]]) { g.beginPath(); g.ellipse(x, y, s, s * (0.8 + r() * 0.4), r() * 3, 0, 7); g.fill(); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.8), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); m.rotation.set(-PI / 2, 0, 0); m.position.y = 0.02; SPELL.add(m); }
const MTISSUE = at(rbox(0.55, 0.55, 0.08, '#ffffff', 0.05), 0, -1.22, 0.12); milo.aR.el.add(MTISSUE); { const d = at(rbox(0.2, 0.2, 0.02, '#d0021b', 0.02), 0.08, 0.06, 0.05); MTISSUE.add(d); } MTISSUE.visible = false; registerColliders(milo);
// ---------- Mister Pell's desk: his book (page forty-two), a napkin with half a sandwich ----------
const MATHBK = new THREE.Group(); scene.add(MATHBK); OHP.push(MATHBK);
{ for (const s of [-1, 1]) { const b = box(1.0, 0.08, 1.4, '#2a74f0', s * 0.52, 0.04, 0, MATHBK); b.rotation.z = -s * 0.08; const p = box(0.92, 0.06, 1.3, '#fffdf2', s * 0.5, 0.1, 0, MATHBK); p.rotation.z = -s * 0.08; }
  const n = label('42', 0.5, 0.36, { bg: '#fffdf2', fg: '#1b1b22' }); n.rotation.set(-PI / 2 + 0.0, 0, 0); n.position.set(0.5, 0.15, 0.4); MATHBK.add(n); }
const SANDW = new THREE.Group(); scene.add(SANDW); OHP.push(SANDW);
{ SANDW.add(at(rbox(1.5, 0.03, 1.5, '#ffffff', 0.01), 0, 0.015, 0)); const tri = new THREE.Shape(); tri.moveTo(-0.55, -0.45); tri.lineTo(0.55, -0.45); tri.lineTo(-0.55, 0.55); tri.closePath();
  const sl = (h, y, c) => { const g = new THREE.ExtrudeGeometry(tri, { depth: h, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.03, bevelSegments: 2 }); const m = new THREE.Mesh(g, M(c, { roughness: 0.8 })); m.rotation.x = -PI / 2; m.position.y = y; m.castShadow = true; SANDW.add(m); };
  sl(0.12, 0.06, '#f3d9a4'); sl(0.06, 0.22, '#7fc95a'); sl(0.08, 0.3, '#e9a46a'); sl(0.12, 0.42, '#f3d9a4'); }
// the teacher's chair behind his desk (facing the class, -z)
const TCHAIR = new THREE.Group(); scene.add(TCHAIR); OHP.push(TCHAIR); { const C = DARKWOOD; box(2.2, 0.22, 2.0, C, 0, 1.39, 0, TCHAIR); box(2.2, 2.6, 0.2, C, 0, 2.8, 0.95, TCHAIR); for (const sx of [-0.95, 0.95]) for (const sz of [-0.85, 0.85]) box(0.16, 1.28, 0.16, C, sx, 0.64, sz, TCHAIR); }
// ---------- the boy by the lockers: an old sweater, old corduroys, old canvas sneakers ----------
const oldboy = townie('oldboy', { skin: '#f0caa0', shirt: { fab: 'knit', c: '#8a6a3a' }, cuff: { fab: 'rib', c: '#6b4f2a' }, hem: { fab: 'rib', c: '#6b4f2a' }, pants: { fab: 'stripes', c: '#5a4632', c2: '#4b3a28', n: 8 }, shoes: '#e2dccb', sole: '#9a3a2a',
  shirtArt: (g) => { g.fillStyle = '#c9a25a'; g.fillRect(0, 70, 256, 18); g.fillRect(0, 108, 256, 10); },
  dress: ({ neck }) => hairBits(neck, '#a0522d', [[1.66, 0.62, 1.6, 0, 1.34, -0.02], [1.66, 1.0, 0.5, 0, 0.9, -0.58], [1.6, 0.34, 0.36, 0, 1.18, 0.64], [0.34, 0.8, 0.9, -0.84, 0.95, -0.1], [0.34, 0.8, 0.9, 0.84, 0.95, -0.1]]) });
oldboy.root.rotation.order = 'YXZ'; ALL.push(oldboy);
// sitting on the floor against the lockers, knees up, facing +z
function boyAt(f = 'sad', hands = 0, x = 731.4) { const c = oldboy; Fl(c, x, 1.32, -6.45, 0, 0, 0); for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.7; l.el.rotation.x = 1.62; } c.lR.sh.rotation.z = 0.1; c.lL.sh.rotation.z = -0.1;
  for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(lerp(-0.55, -1.25, hands), 0, s * lerp(0.42, 0.28, hands)); l.el.rotation.set(lerp(-0.6, -0.55, hands), 0, 0); } face(c, f); return c; }
// ---------- the hallway dims, lap after lap (k 0 = normal, 1 = nearly dark, fog closing in) ----------
const HALLFOG = new THREE.Color('#120f16');
function hallDim(k) { HLM.emissiveIntensity = 0.9 * (1 - 0.8 * k); HCM.emissiveIntensity = 0.55 * (1 - 0.85 * k); fillL.intensity *= 1 - 0.7 * k; hemi.intensity *= 1 - 0.6 * k; sun.intensity *= 1 - 0.55 * k;
  renderer.toneMappingExposure *= 1 - 0.42 * k; if (k > 0) { scene.fog.color.lerp(HALLFOG, Math.min(1, k * 1.6)); const far = 520 * (1 - k) ** 2 + 30; scene.fog.far = far; scene.fog.near = far * 0.12; } }
// ---------- static hallway pieces join the far-set layer; reset ----------
scene.updateMatrixWorld(true); for (const o of OHS) o.traverse(m => m.layers.set(2));
DYNP.push(...OHP);
function hallReset() { OHP.forEach(o => { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }); MTISSUE.visible = false; LBOX.userData.lid.rotation.x = 0; HLM.emissiveIntensity = 0.9; HCM.emissiveIntensity = 0.55; }
