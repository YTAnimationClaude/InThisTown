// ====================== THE HUNDRED-YEAR SOUP: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo(Math.min(1, Math.max(0, (t - t0) / d)));
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(Math.min(1, t / d))));
FACEMAP.baker = (k) => k === 'talk' ? 'stachetalk' : (k === 'shock' || k === 'sad') ? 'stachesad' : 'stache';
FACEMAP.mail = (k) => k === 'stachetalk' ? k : (k === 'shock' || k === 'sad') ? 'stachesad' : 'stache';
const pell = t1;

// ---------- hands ----------
const _qa = new THREE.Quaternion();
// a held prop: placed relative to the fist in world terms (offset and rotation), carried by the hand so it never lags
function holdW(g, c, side, off, rot = [0, 0, 0]) { const el = side === 'R' ? c.aR.el : c.aL.el; g.visible = true; el.updateWorldMatrix(true, false); el.getWorldQuaternion(_qa); const qi = _qa.clone().invert();
  g.position.set(0, -0.85, 0).add(new THREE.Vector3(...off).applyQuaternion(qi)); g.quaternion.copy(qi).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot, 'YXZ'))); }
// two-bone reach (from The Empty Chair): the grip goes to world point F; the elbow bends forward, never sharper than 0.8 rad, and points out and down
const _rv = new THREE.Vector3(), _rf = new THREE.Vector3(), _rp = new THREE.Vector3(), _re = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x1 = new THREE.Vector3(), _x2 = new THREE.Vector3();
const _Z = new THREE.Vector3(0, 0, 1), _Y0 = new THREE.Vector3(0, 1, 0);
function reach(c, side, F, grip = [0, -0.85, 0], pole = [0.8, -0.6, -0.1], out = 0.12) { const arm = side === 'R' ? c.aR : c.aL, sh = arm.sh, body = sh.parent; body.updateWorldMatrix(true, false);
  _rf.copy(F); body.worldToLocal(_rf).sub(sh.position); const d = _rf.length(); const [gx, gy, gz] = grip;
  const v = (th) => _rv.set(gx, -1 + gy * Math.cos(th) + gz * Math.sin(th), -gy * Math.sin(th) + gz * Math.cos(th));
  let lo = 0, hi = 0.8; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (v(m).length() > d) lo = m; else hi = m; }
  const th = (lo + hi) / 2; arm.el.rotation.set(-th, 0, 0); v(th).normalize(); _rf.normalize();
  _re.set(_rv.x * _rv.y, -1 + _rv.y * _rv.y, _rv.z * _rv.y); _re.normalize(); _rp.set(pole[0] * Math.sign(sh.position.x), pole[1], pole[2]); _rp.addScaledVector(_rf, -_rp.dot(_rf)).normalize();
  _m1.makeBasis(_rv, _re, _x1.crossVectors(_rv, _re)); _m2.makeBasis(_rf, _rp, _x2.crossVectors(_rf, _rp)); _m2.multiply(_m1.transpose()); sh.quaternion.setFromRotationMatrix(_m2);
  if (out) { const sg = Math.sign(sh.position.x); sh.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(_Z, sg * out)).premultiply(new THREE.Quaternion().setFromAxisAngle(_Y0, sg * out * 1.6)); } }       // a little outward, so the upper arm keeps clear of the chest
function fistW(c, side) { const el = side === 'R' ? c.aR.el : c.aL.el; el.updateWorldMatrix(true, false); return new THREE.Vector3(0, -0.85, 0).applyMatrix4(el.matrixWorld); }
const fwd = (c) => new THREE.Vector3(Math.sin(c.root.rotation.y), 0, Math.cos(c.root.rotation.y));
const rgt = (c) => new THREE.Vector3(Math.cos(c.root.rotation.y), 0, -Math.sin(c.root.rotation.y));     // the side of the character's aR arm
function mouthAt(c) { const f = Object.values(c.faces).find(x => x.visible); const p = wpos(f); return p.addScaledVector(fwd(c), 0.3).add(new THREE.Vector3(0, -0.24, 0)); }
// a point given relative to a character: forward, to his right, and a height above the floor
const rel = (c, f, r, y) => { const p = c.root.position; return new THREE.Vector3(p.x, y, p.z).addScaledVector(fwd(c), f).addScaledVector(rgt(c), r); };
// place g (a child of the forearm) so that its origin is at world point P with world rotation q
function holdQ(g, c, side, P, q) { const el = side === 'R' ? c.aR.el : c.aL.el; g.visible = true; el.updateWorldMatrix(true, false); el.getWorldQuaternion(_qa); g.position.copy(el.worldToLocal(P.clone())); g.quaternion.copy(_qa.invert()).multiply(q); }
const _Y = new THREE.Vector3(0, 1, 0), _bm = new THREE.Matrix4();

// ---------- places ----------
const SW = -9.25, SWY = 0.3;
const town = () => { mood('day'); shadowHalf = 40; LUNCH.visible = false; lunchLight.intensity = 0; };
const lunch = (m = 'lunch') => { mood(m); shadowHalf = 30; lunchLight.intensity = m === 'lunch' ? 22 : 14; };
const stand = (c, x, z, ry, f = 'smile', y = 0) => { A(c, x, z, ry, y); face(c, f); return c; };
const walkS = (c, x, z, ry, f = 'smile') => stand(c, x, z, ry, f, SWY);
const look = (c, yaw = 0, pitch = 0) => { c.neck.rotation.y = yaw; c.neck.rotation.x = pitch; };
const lookAtP = (c, P) => { const h = headP(c), ry = c.root.rotation.y; const dx = P.x - h.x, dz = P.z - h.z; let yaw = Math.atan2(dx, dz) - ry; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); c.neck.rotation.y = clamp(yaw, -0.9, 0.9); c.neck.rotation.x = clamp(-Math.atan2(P.y - h.y, Math.hypot(dx, dz)), -0.6, 0.6); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// a tool (child group of the scene) held at fist F, its +z axis pointing at world point P
function aimTool(g, F, P) { g.visible = true; g.position.copy(F); g.lookAt(P); }
// eat one spoonful with the spoon in the right fist: u = phase (0 scoop in the dish, 0.2-0.45 up to the mouth, 0.45-0.62 at the mouth, back down)
function eatAt(c, u, dish, o = {}) { u = ((u % 1) + 1) % 1; const sp = HSPOON[c.o.name], fw = fwd(c), sd = rgt(c);
  const up = u < 0.2 ? 0 : u < 0.45 ? sm((u - 0.2) / 0.25) : u < 0.62 ? 1 : u < 0.85 ? 1 - sm((u - 0.62) / 0.23) : 0, stir = u < 0.2 ? Math.sin(u / 0.2 * PI) : 0;
  c.neck.rotation.x = (o.nod ?? 0.12) * up - 0.06 * pulse(u, 0.6, 0.3);
  const M0 = mouthAt(c), D = dish.clone().add(V(0, -0.03 * stir, 0)).addScaledVector(fw, 0.06 * stir);
  const B = D.clone().lerp(M0, up); B.y += 0.35 * Math.sin(up * PI);
  const dDish = o.dirDish || [0.45, 0.85, -0.15], dMouth = o.dirMouth || [0.75, -0.4, 0.55];
  const dv = (a) => new THREE.Vector3().addScaledVector(sd, a[0]).add(V(0, a[1], 0)).addScaledVector(fw, a[2]).normalize();
  const dir = dv(dDish).lerp(dv(dMouth), up).normalize(); const F = B.clone().addScaledVector(dir, SPL);
  sp.visible = true; reach(c, 'R', F, [0, -0.85, 0], o.pole || [0.9, -0.5, -0.1], o.out ?? 0.3); sp.position.set(0, -0.85, 0); sp.lookAt(B);
  sp.translateZ(Math.max(-0.35, Math.min(0.2, wpos(sp).distanceTo(B) - SPL)));
  sp.userData.full.visible = u > 0.12 && u < 0.5; sp.userData.full.material = o.newSoup ? NEWSOUPM : SOUPTOPM;
  if (!o.keepFace) face(c, u > 0.36 && u < 0.5 ? (o.open || 'shock') : (o.f || 'happy'));
  return { B, F }; }
const bowlP = (pl, dy = 0) => { const b = pl.userData.bowl; b.updateWorldMatrix(true, false); return new THREE.Vector3(0, b.userData.soup.position.y + dy, 0).applyMatrix4(b.matrixWorld); };
// ---------- the lunchroom: who sits where, and what the hands do ----------
const T1 = TABLES[0], T2 = TABLES[1];
const SEATS = { milo: seatAt(0, 813.4, -1), dash: DASHSEAT, zara: seatAt(0, 822.6, -1), mochi: seatAt(0, 813.4, 1), k1: seatAt(0, 818, 1), k2: seatAt(0, 822.6, 1),
  gran: seatAt(1, 823.6, -1), k3: seatAt(1, 811.4, -1), k4: seatAt(1, 816, -1), k5: seatAt(1, 808.4, 1) };
const ACT = { milo, dash, zara, mochi, k1, k2, gran, k3, k4, k5, k6 };
function seat(names, f = 'smile') { for (const n of names) sitAt(ACT[n], SEATS[n], f); }
// everyone at the first table eats, each at their own pace
function lunchEat(t, names, o = {}) { names.forEach((n, i) => { if (!HSPOON[n]) return; PL[n].userData.spoon.visible = false; eatAt(ACT[n], t * (o.rate || 0.42) + i * 0.37, bowlP(PL[n], 0.02), { f: o.f || 'happy' }); }); }
const grab = (c, side, F, pole = [0.9, -0.5, -0.1]) => reach(c, side, F, [0, -0.85, 0], pole, 0);
// the cook on the stool behind the pot, stirring one-handed with the paddle (the arms are too short for two hands on one shaft)
const COOKZ = PZ - 3.95;
function cookStir(t, o = {}) { const c = cook; stand(c, PX, COOKZ, 0, o.f || 'smile', STOOLB_TOP); const w = o.w ?? 1.8, a = t * w + (o.ph || 0);
  const H = V(PX + 1.15 + 0.1 * Math.cos(a), 5.15 + 0.06 * Math.sin(a), PZ - 2.85 + 0.08 * Math.sin(a)), yaw = -0.36 + 0.32 * Math.sin(a), dir = V(Math.sin(yaw) * 0.67, -0.74, Math.cos(yaw) * 0.67).normalize();
  PADDLE.visible = true; PADDLE.position.copy(H).addScaledVector(dir, -0.3); PADDLE.lookAt(H.clone().add(dir)); grab(c, 'R', H, [0.9, -0.4, -0.2]); look(c, -0.15, 0.35);
  c.aL.sh.rotation.set(0.08, 0, -0.08); c.aL.el.rotation.set(-0.1, 0, 0); return H.clone().addScaledVector(dir, PADL - 0.3); }
// the cook pours a bucket into the pot from the stool: k = 0 upright .. 1 tipped
function cookPour(t, k) { const c = cook; stand(c, PX, COOKZ, 0, 'happy', STOOLB_TOP); const P = V(PX, 4.35, PZ - 2.3); BUCKET.visible = true; BUCKET.position.copy(P); BUCKET.rotation.set(1.15 * sm(k), 0, 0);
  BUCKET.updateWorldMatrix(true, false); for (const [s, side] of [[1, 'R'], [-1, 'L']]) { const H = V(s * 1.1, 1.0, 0).applyMatrix4(BUCKET.matrixWorld); grab(c, side, H, [0.9, -0.5, -0.2]); }
  look(c, 0, 0.45); const lip = V(0, 1.22, 0.68).applyMatrix4(BUCKET.matrixWorld), on = k > 0.55; STREAM.visible = on; BUCKET.userData.water.visible = k < 0.85;
  if (on) { const L = lip.y - soupLevel; STREAM.position.set(lip.x, (lip.y + soupLevel) / 2, lip.z + 0.25); STREAM.scale.set(1, L, 1); } return lip; }
// one of the cook's drops (carrots, the onion) falling into the pot: k 0 at the top .. 1 in the soup
function drop(i, x, z, k, y0 = 6.2) { const d = DROPS[i]; d.visible = k < 1.05; const y = lerp(y0, soupLevel - 0.25, k * k); d.position.set(x, y, z); d.rotation.set(k * 3 + i, i, k * 2); return y; }
function splash(x, z, k, s = 1) { SPLASH.forEach((m, i) => { const a = i / SPLASH.length * TAU + 0.4, v = 1.2 + (i % 4) * 0.45; m.visible = k > 0 && k < 1; const u = k * 0.9; m.position.set(x + Math.cos(a) * v * u * s, soupLevel + (2.8 * u - 3.4 * u * u) * s * (0.7 + (i % 3) * 0.2) + 0.05, z + Math.sin(a) * v * u * s); }); }
// Dash on the stool in front of the pot, the giant ladle in his right fist; Q = where the ladle's cup should be
const DSTOOLZ = PZ + PR + 1.15;
function dashLadle(Q, o = {}) { const c = dash; STOOLF.visible = true; STOOLF.position.set(PX - 0.3, 0, DSTOOLZ); stand(c, PX - 0.3, DSTOOLZ, PI, o.f || 'cool', STOOLF_TOP);
  const sh = wpos(c.aR.sh), F = sh.clone().add(V(0.35, 0.2, -1.35)); grab(c, 'R', F, [0.9, -0.5, 0.1]); const G = fistW(c, 'R');
  LADLE.visible = true; LADLE.position.copy(G); LADLE.lookAt(Q); c.aL.sh.rotation.set(-0.3, 0, -0.1);
  look(c, 0, o.pitch ?? 0.45); LADLECUP.updateWorldMatrix(true, false); return wpos(LADLECUP); }
// pointing: the arm straight along the line from the shoulder to P
function pointAt(c, side, P) { const sh = wpos(side === 'R' ? c.aR.sh : c.aL.sh), F = sh.clone().addScaledVector(P.clone().sub(sh).normalize(), 1.82); grab(c, side, F, [0.9, -0.6, -0.1]); }
// cheering: both fists pumping up and down
function cheer(c, t, ph = 0, f = 'laugh') { const k = 0.55 + 0.45 * Math.sin(t * 9 + ph); armsUpP(c, k, 0); c.body.position.y += 0.08 * Math.max(0, Math.sin(t * 9 + ph)); face(c, f); }
const standF = (c, x, z, ry, f) => stand(c, x, z, ry, f, 0);
const faceTo = (x, z, px, pz) => Math.atan2(px - x, pz - z);
// a held bowl in both hands in front of the chest
function holdBowl(c, B, f = 0.0) { B.visible = true; const R = B.userData.R, fw = 0.95 + R; const p = rel(c, fw, 0, 3.25 + f); B.position.copy(p); B.rotation.set(0, c.root.rotation.y, 0);
  grab(c, 'R', rel(c, fw, R * 0.95 + 0.37, 3.25 + B.userData.H * 0.6 + f), [0.9, -0.6, -0.1]); grab(c, 'L', rel(c, fw, -(R * 0.95 + 0.37), 3.25 + B.userData.H * 0.6 + f), [0.9, -0.6, -0.1]); }
// the open note held in both hands at chest height, facing out (or towards the holder: o.read)
function holdNote(c, f = 0) { NOTEOPEN.visible = true; const p = rel(c, 1.3, 0, 4.3 + f); NOTEOPEN.position.copy(p); NOTEOPEN.rotation.set(0.3, c.root.rotation.y + PI, 0, 'YXZ');
  grab(c, 'R', rel(c, 1.25, 1.05, 4.2 + f), [0.9, -0.6, -0.1]); grab(c, 'L', rel(c, 1.25, -1.05, 4.2 + f), [0.9, -0.6, -0.1]); }
// the crowd round Dash's place at the first table (standing behind the benches), all facing him
function crowdT1(t, f = 'happy', who = ['k3', 'k4', 'k5', 'k6', 'milo', 'zara', 'mochi', 'k1', 'k2']) { const pos = { k3: [807.6, 10.8], k4: [811.2, 10.4], milo: [821.4, 10.8], zara: [828.4, 12.4],
    k6: [805.6, 22.7], mochi: [810.6, 22.7], k1: [815.5, 22.7], k2: [821.0, 22.7], k5: [826.0, 22.7] };
  for (const n of who) { const [x, z] = pos[n]; standF(ACT[n], x, z, faceTo(x, z, DASHX, 14.4), f); } return pos; }
// the whole school round the pot (Thursday and Friday)
function crowdPot(f = 'shock', who = ['milo', 'zara', 'mochi', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6']) { const pos = { zara: [821.0, 9.9], milo: [831.0, 9.9], mochi: [820.4, 5.6], k1: [831.6, 5.6], k2: [822.6, 1.75], k3: [829.4, 1.75], k4: [816.6, 8.0], k5: [835.4, 8.0], k6: [835.8, 3.4] };
  for (const n of who) { const [x, z] = pos[n]; standF(ACT[n], x, z, faceTo(x, z, PX, PZ), f); look(ACT[n], 0, 0.25); } return pos; }

// ======================================================================================================
// 0 In this town, the school has served the same soup for a hundred years.
S(0, (t, d) => { town(); for (const [c, x, z0, ph] of [[milo, 81.6, -13.0, 0], [zara, 86.4, -12.2, 1.3], [k3, 84.0, -9.6, 2.1]]) { walkS(c, x, z0 - t * 1.2, PI, 'happy'); walkP(c, t + ph, 4.4, 0.35); }
  push([84, 6.6, 8, 84, 6.6, -26, 50], [84, 7.0, 3.5, 84, 7.0, -26, 48], t, d); });
S(0, (t, d) => { lunch(); soup(3.45); steam(t); cookStir(t, { f: 'happy' }); push([826, 7.6, 21, 826, 4.6, 5, 46], [826, 7.2, 17.5, 826, 4.6, 5, 44], t, d); }, 'soup');
// 1 Nobody ever empties the pot. Every morning, the cook just tops it up.
S(1, (t, d) => { lunch(); soup(3.45); steam(t); cookStir(t, { f: 'smile', ph: 1 }); push([836.5, 6.4, 12.5, 825.5, 4.6, 5.0, 44], [835.5, 6.6, 11.5, 825.5, 4.6, 5.0, 42], t, d); });
S(1, (t, d) => { lunch(); soup(3.45); steam(t); cookPour(t, ramp(t, 0.2, 0.9)); cam([833.5, 7.6, 14.5, 825.5, 4.6, 5.2, 44]); }, 'every');
// 2 A bucket of water. A few carrots. A whole onion, if it's Monday.
S(2, (t, d) => { lunch(); soup(3.45); steam(t, 0.6); cookPour(t, 1); push([826.4, 9.6, 13.2, 826, 3.4, 6.2, 46], [826.4, 9.2, 12.4, 826, 3.4, 6.2, 44], t, d); }, 'bucket');
S(2, (t, d) => { lunch(); soup(3.45); steam(t, 0.6); stand(cook, PX, COOKZ, 0, 'happy', STOOLB_TOP); grab(cook, 'R', V(PX + 1.0, 5.0, PZ - 2.3), [0.9, -0.4, -0.2]); look(cook, 0, 0.45);
  [[PX + 0.4, PZ - 1.0, 0.0], [PX - 0.5, PZ - 0.6, 0.22], [PX + 0.9, PZ - 0.2, 0.42]].forEach(([x, z, t0], i) => { const k = clamp((t - t0) / 0.55); if (t > t0) { drop(i, x, z, k, 5.0); splash(x, z, (t - t0 - 0.55) / 0.45, 0.4); } });
  cam([826.4, 9.4, 12.6, 826, 3.6, 6.2, 44]); }, 'carrots');
S(2, (t, d) => { lunch(); soup(3.45); steam(t, 0.6); stand(cook, PX, COOKZ, 0, 'laugh', STOOLB_TOP); grab(cook, 'L', V(PX - 1.0, 5.0, PZ - 2.3), [0.9, -0.4, -0.2]); look(cook, 0, 0.45);
  const k = clamp(t / 0.6); drop(3, PX, PZ - 0.4, k, 5.0); splash(PX, PZ - 0.4, (t - 0.6) / 0.6, 1.0); push([829, 5.4, 12.2, 826, 4.2, 6.2, 44], [829, 5.2, 11.6, 826, 4.2, 6.2, 42], t, d); }, 'onion');
// 3 So every kid eats the same soup their grandparents ate. And their grandparents' grandparents.
S(3, (t, d) => { lunch(); dayCard(0); seat(['milo', 'dash', 'zara', 'mochi', 'k1', 'k2', 'k3', 'k4', 'k5'], 'happy'); lunchEat(t, ['milo', 'dash', 'zara']); push([829, 12.5, 33, 818, 3.6, 15, 50], [828, 12, 31, 818, 3.6, 15, 48], t, d); });
S(3, (t, d) => { lunch(); push([816.6, 8.4, 7.8, 816.6, 8.5, 0, 42], [816.6, 8.5, 6.6, 816.6, 8.5, 0, 40], t, d); }, 'and');
// 4 Grandma still comes in every Friday for a bowl.
S(4, (t, d) => { lunch(); dayCard(4); seat(['gran', 'k3', 'k4'], 'happy'); PL.gran.userData.spoon.visible = false; eatAt(gran, t * 0.45 + 0.1, bowlP(PL.gran, 0.02), { f: 'happy' });
  push([823.6, 7.6, 37.2, 822.6, 4.2, 26, 46], [823.6, 7.2, 35.6, 822.6, 4.2, 26, 44], t, d); });
// 5 Same as when I was seven. I'd know that soup anywhere.
S(5, (t, d) => { lunch(); dayCard(4); seat(['gran', 'k4'], 'happy'); face(gran, 'granny'); cu(gran, t, d, { dist: 7.6, yaw: 0.25, push: 0.5, ty: -0.3 }); });
// 6 The pot is so big, the cook stirs it with a boat paddle.
S(6, (t, d) => { lunch(); soup(3.45); steam(t); cookStir(t, { f: 'happy', w: 2.2 }); push([832.2, 9.6, 12.8, 825.8, 4.2, 5.4, 46], [831.6, 9.3, 12.0, 825.8, 4.2, 5.4, 44], t, d); });
// 7 Some kids say there is a roller skate down there. Nobody has ever seen the bottom.
S(7, (t, d) => { lunch(); soup(3.45); steam(t); for (const [c, x, f] of [[k3, PX - 2.1, 'shock'], [k4, PX + 2.5, 'happy']]) { standF(c, x, PZ + PR + 1.0, PI, f); look(c, 0, 0.35); }
  look(k3, -0.5 * ramp(t, 0.3), 0.2); look(k4, 0.45 * ramp(t, 0.1), 0.25); push([829.8, 6.2, 1.6, 826.6, 4.6, 10.6, 46], [829.6, 6.0, 2.2, 826.6, 4.6, 10.6, 44], t, d); });
S(7, (t, d) => { lunch(); soup(3.45); steam(t); push([826.2, 11.4, 8.6, 826, 0, 6.4, 44], [826.2, 9.6, 7.9, 826, 0, 6.5, 42], t, d); }, 'nobody');
// 8 Then, one Monday, Dash put down his spoon.
S(8, (t, d) => { lunch(); dayCard(0); seat(['milo', 'dash', 'zara'], 'happy'); lunchEat(t, ['milo', 'zara']); const k = ramp(t, 0.5, 0.9); DPLACE.userData.spoon.visible = k >= 1;
  if (k < 1) { const D = bowlP(DPLACE, 0.02), R = V(DASHX + 0.95, TTOP + 0.15, DPLACE.position.z + 0.25); eatAt(dash, 0.1 * (1 - k), D.lerp(R, k), { f: 'cool' }); }
  face(dash, 'cool'); look(dash, 0, 0.2); push([818.6, 6.0, 22.8, 818, 4.4, 13.6, 40], [818.6, 5.8, 21.4, 818, 4.4, 13.6, 38], t, d); });
// 9 I'm going to finish it.
const DSTAND = [824.4, 10.7]; const DRY = faceTo(DSTAND[0], DSTAND[1], PX, PZ);
S(9, (t, d) => { lunch(); dayCard(0); seat(['milo', 'zara'], 'shock'); standF(dash, DSTAND[0], DSTAND[1], DRY, 'cool'); DPLACE.userData.spoon.visible = true;
  const h = headP(dash), ry = DRY + 0.2; push([h.x + Math.sin(ry) * 6.4, h.y + 0.2, h.z + Math.cos(ry) * 6.4, h.x, h.y, h.z, 38], [h.x + Math.sin(ry) * 5.6, h.y + 0.15, h.z + Math.cos(ry) * 5.6, h.x, h.y, h.z, 38], t, d); });
// 10 He said it the way other people say they're going to climb a mountain.
S(10, (t, d) => { lunch(); soup(3.45); steam(t, 1.4); seat(['milo', 'zara'], 'shock'); standF(dash, DSTAND[0], DSTAND[1], DRY, 'cool'); look(dash, 0, -0.1); const h = headP(dash);
  push([819.6, 2.4, 6.6, h.x, h.y + 0.3, h.z, 50], [819.9, 2.2, 6.9, h.x, h.y + 0.5, h.z, 50], t, d); });
// 11 Dash. That soup is older than the town hall.
S(11, (t, d) => { lunch(); seat(['milo', 'zara'], 'flat'); standF(dash, DSTAND[0], DSTAND[1], DRY, 'cool'); zara.root.rotation.y += 0.35; look(zara, 0.25, -0.05); face(zara, 'flat'); cu(zara, t, d, { dist: 7.0, yaw: 0.45, push: 0.4, ty: -0.2 }); });
// 12 Then it deserves a rest.
S(12, (t, d) => { lunch(); seat(['milo', 'zara'], 'flat'); standF(dash, DSTAND[0], DSTAND[1], DRY, 'cool'); look(dash, 0.25, 0); zara.root.rotation.y += 0.35; look(zara, 0.25, -0.05); cu(dash, t, d, { dist: 6.6, yaw: 0.35, push: 0.5 }); });
// 13 The cook looked at Dash. Then at the pot. Then he gave Dash the biggest bowl in the kitchen.
S(13, (t, d, w) => { lunch(); soup(3.45); steam(t); stand(cook, PX, COOKZ, 0, 'smile', STOOLB_TOP); standF(dash, DSTAND[0], DSTAND[1], DRY, 'cool');
  const tp = w('pot'); lookAtP(cook, t < tp - 0.3 ? headP(dash) : V(PX, soupLevel, PZ)); face(cook, t < tp - 0.3 ? 'smile' : 'flat');
  const h = headP(cook); cam([h.x + 2.2, h.y + 0.6, h.z + 9.5, h.x, h.y - 0.6, h.z, 40]); });
S(13, (t, d) => { lunch(); soup(3.45); const CK = [817.2, 10.2], DK = [821.6, 10.6]; stand(cook, CK[0], CK[1], faceTo(CK[0], CK[1], DK[0], DK[1]) - 0.4, 'laugh'); BIGBOWLH.userData.fill(0.9); holdBowl(cook, BIGBOWLH, 0.04 * Math.sin(t * 4));
  standF(dash, DK[0], DK[1], faceTo(DK[0], DK[1], CK[0], CK[1]) + 0.4, 'cool'); look(dash, -0.3, 0.25); cam([819.4, 9.6, 22.4, 819.4, 4.0, 10.4, 58]); }, 'gave');
// 14 On Monday, he had seconds. On Tuesday, he had thirds.
const bigEat = (t, rate = 0.8, f = 'happy') => { DPLACE.visible = false; BIGBOWL.visible = true; BIGBOWL.position.set(DASHX, TTOP, T1.z - (TW / 2 - 1.25)); BIGBOWL.rotation.set(0, 0, 0); sitAt(dash, DASHSEAT, 'cool');
  const B = BIGBOWL; B.updateWorldMatrix(true, false); const P = V(0, B.userData.soup.position.y + 0.02, -0.3).applyMatrix4(B.matrixWorld); eatAt(dash, t * rate, P, { f, open: 'shock' }); };
S(14, (t, d) => { lunch(); dayCard(0); seat(['milo', 'zara'], 'happy'); BIGBOWL.userData.fill(0.7); stack(2); bigEat(t, 0.9); look(milo, 0.5, 0.1); look(zara, -0.2, 0.1);
  push([811.0, 8.8, 27.5, 815.4, 5.6, 12.0, 46], [811.6, 8.6, 26.2, 815.4, 5.6, 12.0, 44], t, d); });
S(14, (t, d) => { lunch(); dayCard(1); seat(['milo', 'zara'], 'shock'); BIGBOWL.userData.fill(0.55); stack(7); bigEat(t, 1.0); look(milo, 0.5, 0.1); look(zara, -0.2, 0.1);
  push([824.6, 8.4, 26.4, 818.4, 5.4, 12.0, 46], [824.0, 8.2, 25.2, 818.4, 5.4, 12.0, 44], t, d); }, 'tuesday');
// 15 By Wednesday, he was on his tenth bowl, and his stack of empty bowls was taller than Mochi.
S(15, (t, d) => { lunch(); dayCard(2); BANNER.visible = true; seat(['zara'], 'shock'); BIGBOWL.userData.fill(0.45); stack(26); bigEat(t, 1.2); look(zara, -0.2, 0.1);
  push([819.6, 6.4, 22.4, 818, 4.6, 13.6, 44], [819.4, 6.2, 21.2, 818, 4.6, 13.6, 42], t, d); });
S(15, (t, d) => { lunch(); dayCard(2); BANNER.visible = true; BIGBOWL.userData.fill(0.4); stack(STACKN); bigEat(t, 1.2); standF(mochi, 812.8, 11.0, PI / 2, 'happy'); look(mochi, 0, -0.55);
  push([817.6, 4.0, 2.6, 814.1, 3.9, 11.0, 58], [817.4, 4.2, 3.2, 814.1, 4.1, 11.0, 58], t, d); }, 'stack');
// 16 That's taller than me!
S(16, (t, d) => { lunch(); BANNER.visible = true; BIGBOWL.userData.fill(0.4); stack(STACKN); bigEat(t, 1.2); standF(mochi, 812.8, 11.0, PI / 2, 'happy'); look(mochi, -0.35, -0.5);
  push([818.6, 3.4, 8.0, 812.8, 5.0, 11.0, 46], [818.2, 3.5, 8.2, 812.8, 5.0, 11.0, 44], t, d); });
// 17 Kids came from every classroom to watch. The whole lunchroom started chanting.
S(17, (t, d) => { lunch(); dayCard(2); BANNER.visible = true; BIGBOWL.userData.fill(0.35); stack(STACKN); bigEat(t, 1.2); crowdT1(t, 'happy'); push([833, 13.2, 33, 818, 3.4, 15, 50], [832, 12.8, 31.5, 818, 3.4, 15, 48], t, d); });
S(17, (t, d) => { lunch(); dayCard(2); BANNER.visible = true; BIGBOWL.userData.fill(0.32); stack(STACKN); bigEat(t, 1.4); crowdT1(t, 'laugh'); ['k3', 'k4', 'milo', 'zara', 'mochi', 'k1', 'k2', 'k5', 'k6'].forEach((n, i) => cheer(ACT[n], t, i * 1.1));
  cam([806.0, 12.6, 4.6, 818, 4.4, 17.5, 52]); }, 'chanting');
// 18 Dash! Dash! Dash!
S(18, (t, d) => { lunch(); BANNER.visible = true; BIGBOWL.userData.fill(0.3); stack(STACKN); bigEat(t, 1.4); crowdT1(t, 'laugh'); ['k3', 'k4', 'milo', 'zara', 'mochi', 'k1', 'k2', 'k5', 'k6'].forEach((n, i) => cheer(ACT[n], t, i * 1.1)); face(zara, 'laugh');
  cu(zara, t, d, { dist: 8.0, yaw: 0.35, push: 0.4, ty: 0.2 }); });
// 19 Mister Pell said it was a waste of good soup. Then he came every day at noon, just to check.
S(19, (t, d) => { lunch(); soup(2.9); steam(t); const P0 = [830.8, 10.8]; standF(pell, P0[0], P0[1], faceTo(P0[0], P0[1], PX, PZ), 'flat'); look(pell, 0.35 * Math.sin(t * 5) * (1 - ramp(t, 1.5)), 0.1); face(pell, 'flat');
  cu(pell, t, d, { dist: 8.4, yaw: 0.25, push: 0.5, up: 0.9, ty: -0.4 }); });
S(19, (t, d) => { lunch(); soup(2.6); steam(t, 0.7); standF(pell, PX, PZ + PR + 0.95, PI, 'shock'); look(pell, 0, 0.3 * ramp(t, 0.1, 0.5)); cam([PX + 0.5, 4.3, PZ - 2.2, PX, 4.9, PZ + PR + 0.9, 46]); }, 'noon');
// 20 The cook stopped topping it up. He just held his paddle and watched the soup go down.
S(20, (t, d) => { lunch(); soup(2.5); steam(t, 0.6); const CK = [PX + 4.3, PZ + 2.6], ry = faceTo(CK[0], CK[1], PX, PZ); stand(cook, CK[0], CK[1], ry, 'flat');
  const B = rel(cook, 1.15, 1.05, 0.05); PADDLE.visible = true; PADDLE.position.copy(B).add(V(0, PADL - 0.05, 0)); PADDLE.lookAt(B); grab(cook, 'R', V(B.x, 3.9, B.z), [0.9, -0.5, -0.1]); look(cook, 0, 0.3);
  push([824.6, 5.8, 5.2, 830.3, 4.6, 9.2, 46], [825.0, 5.7, 5.6, 830.3, 4.6, 9.2, 44], t, d); });
S(20, (t, d) => { lunch(); soup(lerp(2.4, 1.85, sm(clamp(t / d)))); steam(t, 0.5); cam([826.2, 10.0, 8.8, 826, 0.4, 6.4, 46]); }, 'watched');
// 21 Inside the pot, it left rings. One for every year. Like a tree.
S(21, (t, d) => { lunch(); soup(1.7); steam(t, 0.3); const a = 1.7 + 0.25 * sm(clamp(t / d)); cam([PX + Math.cos(a) * 0.4, 3.3, PZ + Math.sin(a) * 0.4, PX + Math.cos(a + PI) * 2.8, 2.6, PZ + Math.sin(a + PI) * 2.8, 54]); });
// 22 Halfway down, Grandma pointed at one of the rings.
const RG = V(PX - 0.2, PFL + RING_GRAN * (PRIM - PFL) + 0.6, PZ - PRI + 0.05);
S(22, (t, d) => { lunch(); dayCard(2); soup(1.7); STOOLF.visible = true; STOOLF.position.set(PX + 0.4, 0, DSTOOLZ); stand(gran, PX + 0.4, DSTOOLZ, PI, 'granny', STOOLF_TOP); look(gran, 0, 0.4); pointAt(gran, 'R', RG); crowdPot('happy', ['milo', 'zara']);
  push([834.4, 7.2, 1.6, 826.4, 3.8, 9.6, 48], [834.0, 7.0, 2.2, 826.4, 3.8, 9.6, 46], t, d); });
// 23 That one is the year I was seven.
S(23, (t, d) => { lunch(); soup(1.7); STOOLF.visible = true; STOOLF.position.set(PX + 0.4, 0, DSTOOLZ); stand(gran, PX + 0.4, DSTOOLZ, PI, 'granny', STOOLF_TOP); look(gran, 0, 0.35); pointAt(gran, 'R', RG); face(gran, 'granny');
  const h = headP(gran); cam([PX - 0.4, 6.4, PZ - 2.4, h.x, h.y - 0.3, h.z, 42]); });
// 24 Near the bottom, the rings went purple. That was the year somebody added beets.
S(24, (t, d) => { lunch(); soup(0.82); const k = sm(clamp(t / d)); cam([PX + 0.3, lerp(3.3, 2.3, k), PZ + 1.6, PX - 0.4, lerp(2.2, 0.95, k), PZ - PRI, 50]); });
// 25 On Thursday, the ladle went clonk.
S(25, (t, d, w) => { lunch(); dayCard(3); BANNER.visible = true; soup(0.8); const tc = w('clonk'), k = sm(clamp(t / tc)); const Q = V(PX - 0.2, lerp(3.2, PFL + 0.42, k), PZ - 0.2);
  dashLadle(Q, { f: 'cool' }); crowdPot('happy', ['zara', 'mochi', 'k1']); const sh = t > tc && t < tc + 0.25 ? Math.sin((t - tc) * 80) * 0.06 : 0;
  cam([836.4 + sh, 6.8, 7.4, 825.8 + sh, 3.6, 8.8, 46]); });
// 26 Was that... the bottom?
S(26, (t, d) => { lunch(); dayCard(3); soup(0.8); dashLadle(V(PX - 0.2, PFL + 0.42, PZ - 0.2), { f: 'shock', pitch: 0.25 }); face(dash, 'shock'); crowdPot('shock', ['zara', 'milo']);
  const h = headP(dash); cam([h.x - 1.4, h.y + 0.1, h.z - 6.6, h.x, h.y - 0.2, h.z, 40]); });
// 27 Or the roller skate.
S(27, (t, d) => { lunch(); dayCard(3); soup(0.8); dashLadle(V(PX - 0.2, PFL + 0.42, PZ - 0.2), { f: 'shock', pitch: 0.25 }); crowdPot('flat', ['zara', 'milo']); zara.root.rotation.y += 0.3; look(zara, 0.15, 0.05); face(zara, 'flat');
  cu(zara, t, d, { dist: 6.8, yaw: 0.5, push: 0.3, ty: -0.2 }); });
// 28 Nobody breathed.
S(28, (t, d) => { lunch(); dayCard(3); soup(0.8); dashLadle(V(PX - 0.2, PFL + 0.42, PZ - 0.2), { f: 'shock', pitch: 0.3 }); crowdPot('shock'); cam([826, 13.2, 20.5, 826, 2.6, 5.5, 58]); });
// 29 On Friday, the whole school squeezed in. Dash scraped up the very last spoonful, and ate it slowly, like a king.
S(29, (t, d) => { lunch(); dayCard(4); BANNER.visible = true; soup(0.68); dashLadle(V(PX - 0.2, PFL + 0.42, PZ - 0.2), { f: 'cool' }); crowdPot('happy'); standF(gran, 814.8, 9.6, faceTo(814.8, 9.6, PX, PZ), 'granny'); standF(pell, 837.7, 16.2, faceTo(837.7, 16.2, PX, PZ), 'flat');
  standF(painter, 811.4, 10.8, faceTo(811.4, 10.8, PX, PZ), 'happy'); push([826, 13.3, 21.5, 826, 2.4, 5.0, 60], [826, 13.2, 20.5, 826, 2.4, 5.0, 58], t, d); });
S(29, (t, d) => { lunch(); dayCard(4); soup(PFL + 0.03); const a = 1.2 + t * 2.4; const Q = V(PX + 0.8 * Math.cos(a), PFL + 0.42, PZ + 0.2 + 0.45 * Math.sin(a)); dashLadle(Q, { f: 'cool' }); LADLECUP.userData.soup.visible = true;
  cam([826.3, 10.2, 8.4, 826, 0.5, 6.3, 44]); }, 'scraped');
S(29, (t, d) => { lunch(); dayCard(4); BANNER.visible = true; soup(PFL + 0.02); stack(STACKN); DPLACE.visible = true; DBOWL.userData.fill(0.06); sitAt(dash, DASHSEAT, 'cool'); DPLACE.userData.spoon.visible = false;
  eatAt(dash, 0.18 + 0.6 * sm(clamp(t / (d - 0.2))), bowlP(DPLACE, 0.01), { f: 'happy', open: 'shock' }); crowdT1(t, 'shock'); standF(gran, 829.8, 19.4, faceTo(829.8, 19.4, DASHX, 14.4), 'granny');
  push([816.8, 6.6, 22.2, 818, 4.6, 13.6, 46], [817.0, 6.4, 21.0, 818, 4.6, 13.6, 44], t, d); }, 'ate');
// 30 Then the ladle came up out of the pot with something stuck to it.
S(30, (t, d) => { lunch(); dayCard(4); soup(PFL); const k = sm(clamp(t / (d * 0.8))); const Q = V(PX - 0.2, lerp(PFL + 0.42, 5.4, k), lerp(PZ - 0.2, PZ + 1.4, k)); dashLadle(Q, { f: 'shock', pitch: lerp(0.45, 0.1, k) }); NOTE.visible = true;
  crowdPot('shock', ['zara', 'milo']); cam([830.6, 4.9, 3.4, 825.8, lerp(2.6, 4.6, k), 8.0, 50]); });
// 31 A little yellow note, folded very small. From the very first school cook.
S(31, (t, d) => { lunch(); dayCard(4); soup(PFL); const Q = V(PX - 0.2, 5.4, PZ + 1.4); const C = dashLadle(Q, { f: 'shock', pitch: 0.1 }); NOTE.visible = true; crowdPot('shock', ['zara', 'milo']); potLight.intensity = 30; potLight.position.set(C.x + 0.6, C.y - 2.2, C.z - 0.8);
  push([C.x + 1.5, C.y - 1.1, C.z - 1.6, C.x, C.y - 0.45, C.z, 36], [C.x + 1.25, C.y - 0.95, C.z - 1.3, C.x, C.y - 0.45, C.z, 34], t, d); });
// 32 Dash peeled it off and read it out loud.
const DN = [PX - 0.3, 11.4];
S(32, (t, d) => { lunch(); dayCard(4); soup(PFL); standF(dash, DN[0], DN[1], 0, 'cool'); holdNote(dash); look(dash, 0, 0.3); crowdPot('shock', ['zara', 'milo', 'k2', 'k3']);
  cam([824.4, 6.6, 20.4, 825.7, 4.6, 11.4, 44]); });
// 33 Finally. Now wash it.   (he turns the note round so everyone can see it)
S(33, (t, d) => { lunch(); soup(PFL); standF(dash, DN[0], DN[1], 0, 'cool'); look(dash, 0, 0.1); crowdPot('shock', ['zara', 'milo']); holdNote(dash, -0.1); NOTEOPEN.rotation.set(-0.12, 0, 0, 'YXZ'); grab(dash, 'R', rel(dash, 1.3, 1.14, 3.5)); grab(dash, 'L', rel(dash, 1.3, -1.14, 3.5));
  NOTEOPEN.updateWorldMatrix(true, false); const N = wpos(NOTEOPEN); push([N.x + 0.25, N.y - 0.1, N.z + 4.6, N.x, N.y - 0.55, N.z, 40], [N.x + 0.25, N.y - 0.15, N.z + 4.2, N.x, N.y - 0.55, N.z, 40], t, d); });
// 34 Nobody cheered. Dash looked at the note. Then at the pot. For a long time.
S(34, (t, d) => { lunch(); dayCard(4); soup(PFL); standF(dash, DN[0], DN[1], 0, 'cool'); holdNote(dash); look(dash, 0, 0.3); crowdPot('flat'); stand(cook, PX, COOKZ, 0, 'flat', STOOLB_TOP);
  cam([826, 13.2, 20.5, 826, 2.8, 6.0, 58]); });
S(34, (t, d, w) => { lunch(); soup(PFL); const tp = w('pot'), k = ramp(t, tp - 0.3, 0.6); standF(dash, DN[0], DN[1], -0.55 * k, 'cool'); holdNote(dash, -0.7); grab(dash, 'R', rel(dash, 1.25, 1.2, 3.5)); grab(dash, 'L', rel(dash, 1.25, -1.2, 3.5)); look(dash, -0.85 * k, lerp(0.45, 0.05, k));
  const h = headP(dash); cam([h.x - 2.4, h.y + 0.1, h.z + 6.4, h.x, h.y - 0.5, h.z, 40]); }, 'looked');
// 35 Then he rolled up his sleeves.
S(35, (t, d) => { lunch(); soup(PFL); const P = [820.4, 9.4], ry = faceTo(P[0], P[1], PX, PZ); standF(dash, P[0], P[1], ry, 'cool'); SOAPB.visible = true; SOAPB.position.copy(rel(dash, 1.0, -2.7, 0)); SOAPB.rotation.set(0, 0, 0);
  grab(dash, 'R', rel(dash, 1.2, 1.25, 3.1 + 0.9 * ramp(t, 0.2, 0.5)), [0.9, -0.6, -0.1]); SPONGE.visible = true; SPONGE.position.copy(fistW(dash, 'R')).add(V(0, 0.12, 0)); SPONGE.rotation.set(0, ry, 0);
  cam([826.4, 5.0, 12.2, 820.4, 4.2, 9.4, 44]); });
// 36 It took him the whole weekend. By Monday, you could see your face in the bottom.
S(36, (t, d) => { lunch('lunchdusk'); soup(PFL); A(dash, PX, PZ, 0.4 + Math.sin(t * 1.4) * 0.5, PFL + 0.01); face(dash, 'cool'); const a = dash.root.rotation.y + 0.95;
  const W1 = V(PX + Math.sin(a) * 2.05, 3.3 + 0.3 * Math.sin(t * 9), PZ + Math.cos(a) * 2.05); grab(dash, 'R', W1, [0.9, -0.6, -0.1]); SPONGE.visible = true; SPONGE.position.copy(fistW(dash, 'R')); SPONGE.rotation.set(0, a, 0);
  SOAPB.visible = true; SOAPB.position.set(PX - 3.6, 0, PZ + PR + 1.2); FOAM.forEach(f => f.visible = true); cam([833.6, 9.4, 15.2, PX, 3.0, PZ, 44]); });
S(36, (t, d) => { lunch(); soup(PFL, { shiny: true }); sparkle(t, true); potLight.intensity = 60; for (const [c, x, z, f] of [[dash, PX - 0.2, PZ + PR + 1.15, 'cool']]) { standF(c, x, z, faceTo(x, z, PX, PZ), f); look(c, 0, 0.55); }
  push([PX + 0.3, PFL + 0.5, PZ - 1.4, PX - 0.2, 4.9, PZ + PR + 0.9, 62], [PX + 0.3, PFL + 0.7, PZ - 1.2, PX - 0.2, 4.9, PZ + PR + 0.9, 60], t, d); }, 'monday');
// 37 The next Friday, there was a brand new soup. Grandma tried one spoonful.
S(37, (t, d) => { lunch(); dayCard(4); soup(3.45, { newSoup: true }); steam(t); cookStir(t, { f: 'happy' }); push([826, 7.6, 20, 826, 4.6, 5, 46], [826, 7.3, 17.6, 826, 4.6, 5, 44], t, d); });
S(37, (t, d) => { lunch(); dayCard(4); seat(['gran', 'k3', 'k4'], 'happy'); PL.gran.userData.bowl.userData.soup.material = NEWSOUPM; PL.gran.userData.spoon.visible = false; eatAt(gran, 0.05 + 0.75 * sm(clamp(t / d)), bowlP(PL.gran, 0.02), { f: 'granny', open: 'grannyshock', newSoup: true });
  standF(dash, 828.6, 24.0, faceTo(828.6, 24.0, 823.6, 25.1), 'happy'); standF(milo, 829.0, 28.6, faceTo(829.0, 28.6, 823.6, 25.1), 'happy'); push([823.0, 6.8, 36.4, 823.4, 4.4, 25.2, 46], [823.0, 6.6, 34.8, 823.4, 4.4, 25.2, 44], t, d); }, 'grandma');
// 38 Hm. Give it a hundred years.
S(38, (t, d) => { lunch(); seat(['gran', 'k4'], 'flat'); PL.gran.userData.bowl.userData.soup.material = NEWSOUPM; face(gran, t > d - 0.9 ? 'granny' : 'grannysleep');
  cu(gran, t, d, { dist: 7.6, yaw: 0.2, push: 0.7, ty: -0.3 }); });
// ---------- per-frame driver ----------
const capEl = document.getElementById('cap');
const WORDS = LINES.flatMap(l => l.words);
function caption(t) {
  let cur = null; for (const w of WORDS) { if (w.s <= t + 1e-4) cur = w; else break; }
  const idx = cur ? WORDS.indexOf(cur) : -1, next = WORDS[idx + 1];
  if (!cur || (t > cur.e + 0.45 && (!next || next.s - cur.e > 0.5))) { capEl.style.display = 'none'; return; }
  const txt = cur.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if (!txt) { capEl.style.display = 'none'; return; }
  const f = Math.round((t - cur.s) * 30), sc = [0.8, 1.1, 1.06][f] || 1;
  capEl.style.display = 'block'; capEl.textContent = txt; capEl.style.fontSize = (W * 0.092) + 'px'; capEl.style.webkitTextStroke = (W * 0.02) + 'px #101018';
  capEl.style.textShadow = `0 ${W * 0.006}px ${W * 0.012}px rgba(0,0,0,0.55)`; capEl.style.transform = `translate(-50%,-50%) scale(${sc})`;
}
// whoever is speaking nods on each word and opens their mouth
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => pell, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mailman: 'stachetalk', mochi: 'happy' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (the kitchen) must never show up on the horizon of the old town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false;
  oreset(); wreset(); sreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  skyWall(false);
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull();
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(false, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
window.DBG = (s) => eval(s);
