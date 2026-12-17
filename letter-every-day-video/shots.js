// ====================== EVERYONE GETS A LETTER: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const sg = (T, a, b) => sm((T - a) / (b - a));
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const spread = (c, a = 1.45) => { c.aR.sh.rotation.set(0, 0, a); c.aL.sh.rotation.set(0, 0, -a); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(t / d)));
function md(name) { mood(name); }
const SW = 0.3;                                                                        // sidewalk height
// ---------- arms that reach for a point (two-bone, elbow bend limited to 0.8 rad, elbow outward) ----------
const _rv = new THREE.Vector3(), _rf = new THREE.Vector3(), _rp = new THREE.Vector3(), _re = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x1 = new THREE.Vector3(), _x2 = new THREE.Vector3();
function reach(c, arm, F, grip = [0, -0.85, 0], pole = [0.8, -0.6, -0.1]) { const sh = arm.sh, body = sh.parent; body.updateWorldMatrix(true, false);
  _rf.copy(F); body.worldToLocal(_rf).sub(sh.position); const d = _rf.length(); const [gx, gy, gz] = grip;
  const v = (th) => _rv.set(gx, -1 + gy * Math.cos(th) + gz * Math.sin(th), -gy * Math.sin(th) + gz * Math.cos(th));
  let lo = 0, hi = 0.8; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (v(m).length() > d) lo = m; else hi = m; }
  const th = (lo + hi) / 2; arm.el.rotation.set(-th, 0, 0); v(th).normalize(); _rf.normalize();
  _re.set(_rv.x * _rv.y, -1 + _rv.y * _rv.y, _rv.z * _rv.y); _re.normalize(); _rp.set(pole[0] * Math.sign(sh.position.x), pole[1], pole[2]); _rp.addScaledVector(_rf, -_rp.dot(_rf)).normalize();
  _m1.makeBasis(_rv, _re, _x1.crossVectors(_rv, _re)); _m2.makeBasis(_rf, _rp, _x2.crossVectors(_rf, _rp)); _m2.multiply(_m1.transpose()); sh.quaternion.setFromRotationMatrix(_m2); }
const handW = (c, arm) => { arm.el.updateWorldMatrix(true, false); return arm.el.localToWorld(new THREE.Vector3(0, -0.85, 0)); };
const fwd = (c) => V3(sin(c.root.rotation.y), 0, cos(c.root.rotation.y)), side = (c) => V3(cos(c.root.rotation.y), 0, -sin(c.root.rotation.y));
// an envelope or sheet held in a fist: one end inside the fist, the long side along dir, its face along nrm
const _bx = new THREE.Vector3(), _by = new THREE.Vector3(), _bz = new THREE.Vector3(), _bm = new THREE.Matrix4();
function holdBelow(o, grip, X, Z, h = 0.84, inFist = 0.2) { holdAt(o, grip, X, Z, 0, 0); _by.crossVectors(_bz, _bx); o.position.copy(grip).addScaledVector(_by, h / 2 - inFist); return o; }  // gripped by its bottom edge, upright
function holdAt(o, hand, dir, nrm, len = 1.3, inFist = 0.3) { _bx.copy(dir).normalize(); _bz.copy(nrm).addScaledVector(_bx, -nrm.dot(_bx)).normalize(); _by.crossVectors(_bz, _bx); _bm.makeBasis(_bx, _by, _bz);
  o.visible = true; o.quaternion.setFromRotationMatrix(_bm); o.position.copy(hand).addScaledVector(_bx, len / 2 - inFist); return o; }

// ---------- camera orbiting a target: yaw from +z toward +x, pitch up, distance ----------
function orbit(T, yaw, pitch, dist, fov = 40) { return [T.x + sin(yaw) * cos(pitch) * dist, T.y + sin(pitch) * dist, T.z + cos(yaw) * cos(pitch) * dist, T.x, T.y, T.z, fov]; }
const orb = (T, yaw, pitch, d0, d1, fov, t, d, f = sm) => push(orbit(T, yaw, pitch, d0, fov), orbit(T, yaw, pitch, d1, fov), t, d, f);
// a point relative to someone's neck: forward, to their right (the aR side), up
const relP = (c, fw, sd, dy) => wpos(c.neck).addScaledVector(fwd(c), fw).addScaledVector(side(c), sd).add(V3(0, dy, 0));
// ---------- places ----------
let rainOn = false, nightOn = false;
const dayAt = () => md('day'), night = () => { md('night'); nightOn = true; };
const NZ = -8.6, PY = 1.2, MHX = 48;                                                 // north sidewalk, porch height, the mailman's house (No. 17)
const PEX = -74;                                                                      // Mister Pell's house (No. 7)
const STONE = 0.16;                                                                   // garden-path stones
// a letter held while walking: hanging from the right fist
function carry(c, env) { holdAt(env, handW(c, c.aR), V3(0, -1, 0), side(c)); }
function mailWalks(x, t, z = -7.6, ry = -PI / 2, f = 'smile', env = ENVS_FRIEND[0]) { A(mail, x, z, ry, SW); walkP(mail, t, 4.6, 0.34); face(mail, f); if (env) carry(mail, env); return mail; }
// a letter pushed into a house's mailbox (front face at z -9.9, slot at y 3.15) by c, standing on the sidewalk facing it
function boxPut(c, bx, T, t0, tp, env) { const rest = handW(c, c.aR), slot = V3(bx - 0.15, 3.15, -9.45), pre = V3(bx - 0.15, 3.35, -9.05);
  let tg = null; if (T >= t0 && T < tp - 0.25) tg = rest.clone().lerp(pre, sg(T, t0, tp - 0.25)); else if (T >= tp - 0.25 && T < tp) tg = pre.clone().lerp(slot, sg(T, tp - 0.25, tp)); else if (T >= tp && T < tp + 0.25) tg = slot.clone(); else if (T >= tp + 0.25) tg = slot.clone().lerp(rest, sg(T, tp + 0.25, tp + 0.7));
  if (tg) reach(c, c.aR, tg); const h = handW(c, c.aR);
  if (T < tp - 0.02) { if (T < t0 + 0.2) carry(c, env); else holdAt(env, h, V3(0, 0, -1), V3(0, 1, 0), 1.3, 0.25); } return h; }
// hold an envelope or sheet up in front of the chest, face toward the viewer (out) or toward the holder (in)
function showEnv(c, env, o = {}) { const f = fwd(c), s = side(c), hp = wpos(c.neck), arm = o.arm || (o.inward ? c.aR : c.aL), sg_ = arm === c.aR ? 1 : -1;
  const P = hp.clone().addScaledVector(f, o.fw ?? 1.5).addScaledVector(s, sg_ * (o.sd ?? 1.68)).add(V3(0, o.dy ?? -1.1, 0)); reach(c, arm, P); const h = handW(c, arm);
  const dir = o.dir || (o.inward ? s.clone().negate() : s.clone()); holdAt(env, h, dir, o.inward ? f.clone().negate() : f.clone(), o.len ?? 1.3, o.inFist ?? 0.25); return h; }
// two hands at the bottom corners of a sheet held upright (reading it, or showing it)
function holdSheet(c, sh, o = {}) { const f = fwd(c), s = side(c), hp = wpos(c.neck); const sc = o.sc ?? 0.8, w = 2.0 * sc, h = 2.5 * sc;
  const mid = hp.clone().addScaledVector(f, o.fw ?? 1.55).addScaledVector(s, o.sd ?? 0).add(V3(0, o.dy ?? -1.35, 0)); reach(c, c.aR, mid.clone().addScaledVector(s, w * 0.42)); reach(c, c.aL, mid.clone().addScaledVector(s, -w * 0.42));
  const g = handW(c, c.aR).add(handW(c, c.aL)).multiplyScalar(0.5); sh.scale.setScalar(sc); const nrm = o.out ? f.clone() : f.clone().negate(); const X = o.out ? s.clone() : s.clone().negate();
  holdBelow(sh, g, X, nrm, h, 0.18); return g; }
// one hand at a bottom corner of a sheet (reading it: right hand; showing it: left hand), the sheet beside the hand toward the middle
function holdSheet1(c, sh, o = {}) { const f = fwd(c), s = side(c), hp = wpos(c.neck), out = !!o.out, arm = out ? c.aL : c.aR, sgn = out ? -1 : 1, sc = o.sc ?? 0.7, w = 2.0 * sc, h = 2.5 * sc;
  reach(c, arm, hp.clone().addScaledVector(f, o.fw ?? 1.35).addScaledVector(s, sgn * (o.sd ?? 1.68)).add(V3(0, o.dy ?? -1.5, 0))); const g = handW(c, arm); const X = out ? s.clone() : s.clone().negate(), Z = out ? f.clone() : f.clone().negate();
  sh.scale.setScalar(sc); holdAt(sh, g, X, Z, 0, 0); const Y = Z.clone().cross(X); sh.position.addScaledVector(X, w / 2 - 0.15).addScaledVector(Y, h / 2 - 0.2); return g; }
// sitting at the living-room table
const seat = { mom: [400.95, -0.65, 0], gran: [405.15, -0.65, 0], pell: [398.35, 2.4, PI / 2], mochi: [407.85, 2.3, -PI / 2] };
function sitAt(c, k) { const [x, z, ry] = seat[k]; Fl(c, x, 2.88, z, 0, ry, 0); sitP(c, 1.5); }
const TOP = TBY + 0.02;
// writing: the fist hovers over the paper, the pencil runs from the fist down to the paper
function writeAt(c, arm, P, t, tool, sp = 1) { const f = fwd(c), s = side(c); const w = s.clone().multiplyScalar(sin(t * 9 * sp) * 0.18).addScaledVector(f, cos(t * 13 * sp) * 0.08); const H = P.clone().add(w).add(V3(0, 0.78, 0)).addScaledVector(f, -0.25); reach(c, arm, H); const h = handW(c, arm);
  stick(tool, P.clone().add(w).add(V3(0, 0.02, 0)), h.clone().add(V3(0, 0.45, 0)).addScaledVector(f, -0.35)); return h; }
function flat(o, x, z, ry = 0, sc = 1, y = TOP) { o.visible = true; o.position.set(x, y, z); o.rotation.set(-PI / 2, 0, ry); o.scale.setScalar(sc); return o; }
// the bench where the kids lay out the letters
const BNX = -44, BNY = 1.64, BNZ = -9.4;
function benchLetters() { const L = [[ENVS_FRIEND[0], -1.55, 0.12, 0.08], [ENV_BANK, -0.8, -0.18, -0.12], [ENVS_FRIEND[1], -0.05, 0.14, 0.1], [ENV_BILL, 0.7, -0.2, -0.06], [ENVS_FRIEND[2], 1.45, 0.1, 0.12], [ENVS_FRIEND[3], 0.35, -0.02, -0.18]];
  L.forEach(([e, dx, dz, r], i) => flat(e, BNX + dx, BNZ + dz, r, 1, BNY + 0.02 + i * 0.033)); }
const benchKids = (fm = 'flat', fz = 'flat', fd = 'flat') => { A(milo, BNX, -7.35, PI, SW); A(zara, BNX + 4.15, -8.4, PI - 0.5, SW); A(dash, BNX - 4.7, -8.0, PI + 0.35, SW); for (const c of [milo, zara, dash]) c.neck.rotation.x = 0.32; face(milo, fm); face(zara, fz); face(dash, fd); ksat(true, true, 1); };
// Mister Pell's porch
const pellStep = () => { A(t1, PEX, -18.1, 0, PY); }, PS = { sc: 0.7, dy: -1.45 };
const doorGap = () => { H_7.door.updateMatrixWorld(true); return H_7.door.localToWorld(V3(2.12, 3.35, 0.78)); };
// the mailman's porch and path
const kidsPath = (fm = 'flat', fz = 'flat', fd = 'flat') => { A(milo, MHX, -13.3, PI, STONE); A(zara, MHX + 2.9, -11.95, PI, 0); A(dash, MHX - 2.9, -11.95, PI, 0); face(milo, fm); face(zara, fz); face(dash, fd); };
const mailPorch = (ry = 0) => { A(mail, MHX, -17.3, ry, PY); };
// the mailbox at the end of his path; he stands beside it, facing it, the right hand at its mouth
const MBSTAND = [MHX + 1.0, -11.95];
function stuff(T, t0, t1, every = 0.62) { const k = ((T - t0) % every) / every; const top = relP(mail, 1.25, 1.75, -1.35), mouth = MBMOUTH.clone().add(V3(0.25, 0.05, -0.55));
  const tg = k < 0.45 ? top.clone().lerp(mouth, sm(k / 0.45)) : mouth.clone().lerp(top, sm((k - 0.45) / 0.55)); reach(mail, mail.aR, tg); const h = handW(mail, mail.aR);
  const e = ENV_ALL[Math.floor((T - t0) / every) % ENV_ALL.length]; if (k < 0.5) holdAt(e, h, V3(1, 0, 0), V3(0, 1, 0), 1.3, 0.3); return Math.min(46, 6 + Math.floor((T - t0) / every) * 2); }

// ======================================================================================================
// 0 In this town, everyone gets a letter. Every single day.
S(0, (t, d) => { dayAt(); shadowHalf = 40; const x = 31 - t * 2.2; mailWalks(x, t); push([x - 7.6, 2.8, -1.6, x + 0.5, 4.2, -9, 44], [x - 7.2, 2.9, -1.8, x + 0.5, 4.2, -9, 44], t, d); });
const P0 = WT(0, 'single') + 0.05;
S(0, (t, d) => { dayAt(); shadowHalf = 40; A(mail, 5.75, -8.3, PI, SW); face(mail, 'whistle'); boxPut(mail, 4.4, _T, WT(0, 'Every', 1) + 0.05, P0, ENVS_FRIEND[3]); orb(V3(4.3, 3.8, -9.1), 2.0, 0.22, 9.0, 8.4, 42, t, d); }, 'Every', 1);
// 1 Every morning, the mailman comes down our street, and every house gets one. No matter what.
S(1, (t, d) => { dayAt(); shadowHalf = 60; const x = 12.4 - t * 2.0; mailWalks(x, t, -7.6, -PI / 2, 'whistle'); push([-16, 12, 9, 14, 2.5, -11, 48], [-15, 11.5, 8.4, 14, 2.5, -11, 48], t, d); });
const P1 = WT(1, 'gets') + 0.1;
S(1, (t, d) => { dayAt(); A(mail, 29.75, -8.3, PI, SW); face(mail, 'smile'); boxPut(mail, 28.4, _T, WT(1, 'house') - 0.1, P1, ENVS_FRIEND[4]); orb(V3(28.3, 3.5, -9.4), 2.15, 0.2, 5.6, 5.0, 36, t, d); }, 'house');
S(1, (t, d) => { md('rain'); rainOn = true; shadowHalf = 40; const x = -16 - t * 2.0; mailWalks(x, t, -7.6, -PI / 2, 'smile', ENVS_FRIEND[2]); mail.neck.rotation.x = 0.15; push([x - 6.5, 3.6, -2.4, x + 0.3, 4.2, -9.4, 42], [x - 6.2, 3.6, -2.6, x + 0.3, 4.2, -9.4, 42], t, d); }, 'No');
// 2 Mom gets one. Grandma gets one. My little sister Mochi gets one, and she can't even read.
S(2, (t, d) => { dayAt(); A(mom, -0.9, 17.3, PI, PY); face(mom, 'happy'); showEnv(mom, ENV_BANK); mom.neck.rotation.x = 0.12; orb(V3(-0.6, 4.8, 17.3), PI + 0.22, 0.04, 9.0, 8.4, 40, t, d); });
S(2, (t, d) => { dayAt(); A(gran, 2.2, 17.0, PI - 0.25, PY); face(gran, 'smile'); showEnv(gran, ENV_BILL, { fw: 1.7, dy: -0.4 }); gran.neck.rotation.x = -0.1; orb(V3(2.0, 5.0, 17.0), PI - 0.2, 0.05, 8.6, 8.0, 40, t, d); }, 'Grandma');
const mochiReads = () => { A(mochi, 0.3, 13.6, PI, STONE); face(mochi, 'smile'); showEnv(mochi, ENVS_FRIEND[0], { arm: mochi.aR, dir: side(mochi).negate(), sd: 1.65, dy: -0.85, fw: 1.4 }); mochi.neck.rotation.x = 0.22; };
S(2, (t, d) => { dayAt(); mochiReads(); mochi.neck.rotation.z = sin(t * 1.6) * 0.12; orb(V3(0.3, 4.0, 13.6), PI + 0.15, 0.12, 7.8, 7.2, 40, t, d); }, 'Mochi');
// 3 It says I'm a good girl.
S(3, (t, d) => { dayAt(); mochiReads(); mochi.neck.rotation.x = 0.05; cu(mochi, t, d, { dist: 6.0, yaw: 0.25, push: 0.5, ty: -0.3 }); });
// 4 Even Mister Pell gets one. And nobody writes to Mister Pell.
const P4 = WT(4, 'gets') + 0.15, HAND4 = V3(PEX - 0.85, 3.55, -10.65);
function pellGate(T) { A(t1, PEX + 0.55, -12.95, 0, STONE); A(mail, PEX + 0.6, -9.0, PI, SW); face(t1, 'happy'); face(mail, 'smile'); const env = ENVS_FRIEND[0];
  if (T < P4) { reach(mail, mail.aR, handW(mail, mail.aR).lerp(HAND4, sg(T, LN[4].start - 0.2, P4 - 0.35))); holdAt(env, handW(mail, mail.aR), V3(0, 0, -1), V3(1, 0, 0)); if (T > P4 - 0.5) reach(t1, t1.aL, handW(t1, t1.aL).lerp(HAND4.clone().add(V3(0, 0, -1.0)), sg(T, P4 - 0.5, P4))); }
  else { reach(t1, t1.aL, HAND4.clone().add(V3(0, 0, -1.0)).lerp(relP(t1, 1.2, -1.5, -1.3), sg(T, P4 + 0.1, P4 + 0.6))); holdAt(env, handW(t1, t1.aL), side(t1), fwd(t1)); } }
S(4, (t, d) => { dayAt(); shadowHalf = 40; pellGate(_T); orb(V3(PEX + 0.3, 4.0, -10.6), PI / 2 - 0.4, 0.1, 10.5, 9.8, 44, t, d); });
S(4, (t, d) => { dayAt(); pellGate(_T); t1.neck.rotation.x = 0.15; cu(t1, t, d, { dist: 7.0, yaw: -0.3, push: 0.6, ty: -0.4 }); }, 'nobody');
// 5 Ha! Another one!
S(5, (t, d) => { dayAt(); A(t1, PEX + 0.55, -12.95, 0, STONE); face(t1, 'happy'); const k = ramp(t, 0.05, 0.3); reach(t1, t1.aL, relP(t1, 0.9, -1.8, lerp(-0.6, 1.4, k) + sin(t * 14) * 0.15 * k)); holdAt(ENVS_FRIEND[0], handW(t1, t1.aL), V3(0, 1, 0).lerp(side(t1), 0.3), fwd(t1)); t1.air = Math.abs(sin(t * 9)) * 0.25 * k; cu(t1, t, d, { dist: 8.2, yaw: -0.2, push: 0.5, ty: 0.2 }); });
// 6 Then, one Monday, the mailman didn't come.
S(6, (t, d) => { dayAt(); A(milo, -1.8, 8.0, PI / 2 - 0.15, SW); A(mochi, 0.5, 9.6, PI / 2 + 0.1, SW); face(milo, 'flat'); face(mochi, 'smile'); for (const c of [milo, mochi]) c.neck.rotation.y = 0.15 + sin(t * 1.2 + c.o.name.length) * 0.15; orb(V3(-1.0, 3.9, 8.8), PI / 2 + 0.6, 0.08, 10.5, 9.8, 42, t, d); });
S(6, (t, d) => { dayAt(); shadowHalf = 80; push([-10, 3.2, 1.2, 60, 4.4, -2.5, 28], [-10, 3.3, 1.2, 60, 4.4, -2.5, 27], t, d); }, 'didn\'t');
// 7 We found him on his porch, wrapped in a scarf, with a very red nose.
S(7, (t, d) => { dayAt(); shadowHalf = 40; sick(true); mailPorch(); face(mail, 'sad'); kidsPath('shock', 'flat', 'flat'); orb(V3(MHX, 3.8, -14.8), 0.05, 0.55, 13.0, 12.0, 46, t, d); });
S(7, (t, d) => { dayAt(); sick(true); mailPorch(); face(mail, 'sad'); reach(mail, mail.aL, relP(mail, 1.3, -1.68, -1.5)); cu(mail, t, d, { dist: 9.2, yaw: 0.2, push: 0.6, ty: -0.9, up: -0.4 }); }, 'wrapped');
S(7, (t, d) => { dayAt(); sick(true); mailPorch(); face(mail, 'sad'); reach(mail, mail.aL, relP(mail, 1.3, -1.68, -1.5)); mail.neck.rotation.x = 0.06 * sin(t * 3); cu(mail, t, d, { dist: 4.9, yaw: 0.1, push: 0.4, ty: -0.05, fov: 30 }); }, 'red');
// 8 The route. Somebody has to do the route.
S(8, (t, d) => { dayAt(); sick(true); mailPorch(); face(mail, 'sad'); reach(mail, mail.aL, relP(mail, 1.3, -1.68, -1.5)); mail.aR.sh.rotation.set(-0.5 - 0.25 * sin(t * 3), 0, 0.2); cu(mail, t, d, { dist: 6.8, yaw: -0.3, push: 0.5, ty: -0.3 }); });
// 9 Every house. Every day. Promise me.
function satOut(T) { mailSat(false); const P = relP(mail, 1.75, 1.5, -0.7); reach(mail, mail.aR, P); const h = handW(mail, mail.aR); HSAT.visible = true; HSAT.position.copy(h).add(V3(0, 0.25, 0)); HSAT.rotation.set(0, 0, 0); }
S(9, (t, d) => { dayAt(); sick(true); mailPorch(); face(mail, 'sad'); satOut(_T); reach(mail, mail.aL, relP(mail, 1.3, -1.68, -1.5)); orb(V3(MHX + 0.3, 4.6, -16.0), 0.35, -0.05, 9.0, 8.4, 44, t, d); });
function miloHoldsSat(T, upside = 0, shake = 0) { reach(milo, milo.aR, relP(milo, 1.3, 1.5 + shake, lerp(-0.9, 0.7, upside))); const g = handW(milo, milo.aR);
  HSAT.visible = true; HSAT.rotation.set(0, milo.root.rotation.y, upside > 0.5 ? PI : 0); HSAT.position.copy(g).add(V3(0, upside > 0.5 ? -1.98 : 0.25, 0)); }
S(9, (t, d) => { dayAt(); kidsPath('flat', 'flat', 'flat'); mailSat(false); miloHoldsSat(_T); for (const c of [milo, zara, dash]) c.neck.rotation.x = -0.3; milo.neck.rotation.x = -0.3 + 0.12 * pulse(t, 0.25, 0.4); push([MHX + 1.8, 7.8, -19.4, MHX - 0.2, 3.4, -12.6, 46], [MHX + 1.7, 7.7, -19.1, MHX - 0.2, 3.4, -12.6, 46], t, d); }, 'Promise');
// 10 So Zara, Dash and I took over. Zara read the addresses. Dash did the running. I carried the satchel, which was much heavier than it looked.
function zaraClip(open = 0.6) { const f = fwd(zara), s = side(zara), hp = wpos(zara.neck); const P = hp.clone().addScaledVector(f, 1.0).addScaledVector(s, 1.8).add(V3(0, -1.4, 0)); reach(zara, zara.aR, P); CLIP.scale.setScalar(0.62); const X = s.clone().negate(), Z = f.clone().negate().lerp(V3(0, 1, 0), open).normalize();
  holdAt(CLIP, handW(zara, zara.aR), X, Z, 0, 0); const Y = Z.clone().cross(X); CLIP.position.addScaledVector(X, 0.5).addScaledVector(Y, 0.55); }
function walkers(x, t, z = -7.6) { A(zara, x, z, -PI / 2, SW); A(milo, x + 2.7, z, -PI / 2, SW); A(dash, x + 5.4, z, -PI / 2, SW); for (const [c, ph] of [[zara, 0], [milo, 1.3], [dash, 2.2]]) walkP(c, t + ph, 5, 0.35); zaraClip(); ksat(true, true, 1); face(zara, 'smile'); face(milo, 'smile'); face(dash, 'smile'); }
S(10, (t, d) => { dayAt(); shadowHalf = 40; const x = 18 - t * 2.0; walkers(x, t); orb(V3(x + 2.6, 3.6, -8.8), -PI / 2 + 0.45, 0.12, 12.5, 12.0, 44, t, d); });
S(10, (t, d) => { dayAt(); const x = 8 - t * 2.0; walkers(x, t); zara.neck.rotation.x = 0.3; cu(zara, t, d, { dist: 6.4, yaw: -0.45, push: 0.5, ty: -0.6 }); }, 'Zara', 1);
const P10 = WT(10, 'running') + 0.35;
S(10, (t, d) => { dayAt(); shadowHalf = 40; const T = _T, t0 = WT(10, 'Dash', 1) - 0.05; if (T < P10 - 0.6) { const x = lerp(-12.5, -18.25, sg(T, t0, P10 - 0.6)); A(dash, x, -7.4, -PI / 2, SW); runP(dash, t); carry(dash, ENVS_FRIEND[2]); }
  else if (T < P10 + 0.5) { A(dash, -18.25, -8.3, PI, SW); boxPut(dash, -19.6, T, P10 - 0.6, P10, ENVS_FRIEND[2]); } else { const x = lerp(-18.25, -25, sg(T, P10 + 0.5, P10 + 1.6)); A(dash, x, -7.4, -PI / 2, SW); runP(dash, t); }
  face(dash, 'smile'); orb(V3(-18.8, 3.5, -9.0), PI - 0.5, 0.16, 9.5, 9.0, 44, t, d); }, 'Dash', 1);
S(10, (t, d) => { dayAt(); const x = -2 - t * 0.9; A(milo, x, -8.1, -PI / 2, SW); walkP(milo, t, 3.2, 0.25); milo.body.rotation.x = 0.3; milo.neck.rotation.x = -0.15; ksat(true, true, 1); face(milo, 'sad'); for (const l of [milo.aR, milo.aL]) l.sh.rotation.x += 0.15;
  orb(V3(x, 3.5, -8.1), -0.75, 0.06, 8.2, 7.6, 40, t, d); }, 'I', 1);
// 11 Number seven. Number nine. Mister Pell!
S(11, (t, d) => { dayAt(); const x = -56 - t * 1.4; walkers(x, t); zara.neck.rotation.x = 0.25; cu(zara, t, d, { dist: 6.6, yaw: -0.5, push: 0.4, ty: -0.6 }); });
S(11, (t, d) => { dayAt(); shadowHalf = 40; A(zara, PEX + 2.4, -9.5, PI - 0.1, SW); A(milo, PEX - 0.6, -8.0, PI, SW); A(dash, PEX - 3.95, -9.5, PI + 0.1, SW); zaraClip(); ksat(true, true, 1); pointP(zara, -1.9); face(zara, 'happy'); face(milo, 'smile'); face(dash, 'smile');
  for (const c of [milo, dash]) c.neck.rotation.x = -0.2; orb(V3(PEX, 4.8, -14), 0.25, 0.18, 15.5, 14.5, 46, t, d); }, 'Pell');
// 12 That's when we noticed. Half the letters had the same handwriting. Neat, curly, and blue.
S(12, (t, d) => { dayAt(); shadowHalf = 40; benchKids(); benchLetters(); orb(V3(BNX, 3.5, -8.3), PI, 0.34, 10.4, 9.9, 44, t, d); });
S(12, (t, d) => { dayAt(); benchLetters(); push([BNX, 5.6, -7.6, BNX, BNY, -9.35, 36], [BNX, 5.3, -7.8, BNX, BNY, -9.35, 34], t, d); }, 'Half');
S(12, (t, d) => { dayAt(); benchLetters(); push([BNX - 0.5, 4.0, -8.2, BNX - 0.6, BNY, -9.3, 28], [BNX - 0.6, 3.8, -8.3, BNX - 0.7, BNY, -9.3, 26], t, d, eo); }, 'Neat');
// 13 And every single one was signed, A Friend.
S(13, (t, d) => { dayAt(); benchKids('flat', 'flat', 'flat'); benchLetters(); zara.neck.rotation.x = 0.1; holdSheet1(zara, SHEET_HOBB, { out: true, sc: 0.8, dy: -1.4, fw: 1.0, sd: 1.8 }); const c = SHEET_HOBB.localToWorld(V3(0.25, -0.1, 0)), f = fwd(zara);
  push([c.x + f.x * 2.6, c.y + 0.1, c.z + f.z * 2.6, c.x, c.y, c.z, 34], [c.x + f.x * 2.2, c.y + 0.1, c.z + f.z * 2.2, c.x, c.y, c.z, 32], t, d); });
// 14 Who is A Friend? A Friend has a lot of free time.
S(14, (t, d) => { dayAt(); benchKids('flat', 'flat', 'flat'); benchLetters(); dash.neck.rotation.x = 0; dash.neck.rotation.y = 0.35; const k = ramp(t, 0.1, 0.3); for (const [l, s] of [[dash.aR, 1], [dash.aL, -1]]) { l.sh.rotation.set(-0.35 * k, 0, s * (0.09 + 0.45 * k)); l.el.rotation.set(-0.6 * k, 0, 0); }
  cu(dash, t, d, { dist: 7.6, yaw: 0.5, push: 0.5, ty: -0.5 }); });
// 15 We gave Mister Pell his letter, and he read it right there on the step.
const P15 = WT(15, 'letter') + 0.1, HAND15 = V3(PEX - 1.85, 3.75, -16.1);
S(15, (t, d) => { dayAt(); shadowHalf = 40; pellStep(); A(milo, PEX - 0.2, -14.6, PI, 0.5); A(zara, PEX + 4.9, -13.3, PI, 0); A(dash, PEX - 3.9, -12.6, PI + 0.25, 0); face(t1, 'smile'); face(milo, 'happy'); face(zara, 'smile'); face(dash, 'smile'); ksat(true, true, 1); zaraClip(0.2);
  const T = _T, env = ENVS_FRIEND[0]; if (T < P15) { reach(milo, milo.aR, handW(milo, milo.aR).lerp(HAND15, sg(T, LN[15].start, P15 - 0.3))); holdAt(env, handW(milo, milo.aR), V3(0, 0, -1), V3(1, 0, 0)); if (T > P15 - 0.5) reach(t1, t1.aL, handW(t1, t1.aL).lerp(HAND15.clone().add(V3(0, 0, -1.05)), sg(T, P15 - 0.5, P15))); }
  else { reach(t1, t1.aL, HAND15.clone().add(V3(0, 0, -1.05)).lerp(relP(t1, 1.2, -1.5, -1.4), sg(T, P15 + 0.1, P15 + 0.6))); holdAt(env, handW(t1, t1.aL), side(t1), fwd(t1)); }
  orb(V3(PEX - 0.3, 4.2, -15.6), 0.5, 0.2, 12.5, 11.8, 44, t, d); });
S(15, (t, d) => { dayAt(); pellStep(); face(t1, 'smile'); holdSheet1(t1, SHEET_PELL, PS); t1.neck.rotation.x = 0.28; orb(V3(PEX, 5.0, -18.1), 0.3, 0.05, 8.0, 7.4, 40, t, d); }, 'read');
// 16 Dear Mister Pell. Your tomatoes are the best on the street. From, a friend.
S(16, (t, d) => { dayAt(); pellStep(); face(t1, 'smile'); holdSheet1(t1, SHEET_PELL, PS); t1.neck.rotation.x = 0.28; cu(t1, t, d, { dist: 6.6, yaw: 0.2, push: 0.4, ty: -0.7 }); });
S(16, (t, d) => { dayAt(); pellStep(); face(t1, 'smile'); holdSheet1(t1, SHEET_PELL, PS); t1.neck.rotation.x = 0.28; const c = SHEET_PELL.localToWorld(V3(0, 0.05, 0)), h = headP(t1);
  const f = fwd(t1); push([h.x + f.x * 0.85, h.y - 0.6, h.z + f.z * 0.85, c.x, c.y, c.z, 42], [h.x + f.x * 0.95, h.y - 0.65, h.z + f.z * 0.95, c.x, c.y, c.z, 40], t, d); }, 'tomatoes');
S(16, (t, d) => { dayAt(); pellStep(); face(t1, 'happy'); holdSheet1(t1, SHEET_PELL, { ...PS, dy: -1.3 }); t1.neck.rotation.x = 0.05; cu(t1, t, d, { dist: 5.6, yaw: -0.2, push: 0.3, ty: -0.2 }); }, 'From');
// 17 He smiled for a really long time. Then he stuck it on his door, next to about a hundred others.
S(17, (t, d) => { dayAt(); pellStep(); face(t1, 'happy'); holdSheet1(t1, SHEET_PELL, { ...PS, dy: -1.75, fw: 1.2 }); t1.neck.rotation.x = -0.05; cu(t1, t, d, { dist: 6.2, yaw: 0.05, push: 1.2, ty: -0.1 }); });
const P17 = WT(17, 'door') + 0.05;
S(17, (t, d) => { dayAt(); shadowHalf = 40; const T = _T, gap = doorGap(); A(t1, gap.x - 1.45, -17.45, PI, PY); face(t1, 'happy'); const rest = relP(t1, 1.0, -1.5, -1.4);
  const tg = T < P17 ? rest.clone().lerp(gap.clone().add(V3(0, -0.3, 0.45)), sg(T, P17 - 0.7, P17)) : gap.clone().add(V3(0, -0.3, 0.45)).lerp(rest, sg(T, P17 + 0.35, P17 + 0.8)); reach(t1, t1.aL, tg);
  PNEW.scale.setScalar(0.4); if (T < P17) holdBelow(PNEW, handW(t1, t1.aL), V3(1, 0, 0), V3(0, 0, 1), 1.0, 0.12); else { PNEW.visible = true; PNEW.position.copy(gap); PNEW.quaternion.set(0, 0, 0, 1); PNEW.rotation.z = 0.06; }
  orb(gap.clone().add(V3(-0.6, 0, 0)), 0.62, 0.08, 9.6, 9.0, 40, t, d); }, 'stuck');
S(17, (t, d) => { dayAt(); shadowHalf = 40; A(t1, PEX + 1.8, -17.9, PI + 0.55, PY); face(t1, 'happy'); PNEW.scale.setScalar(0.4); PNEW.visible = true; PNEW.position.copy(doorGap()); PNEW.quaternion.set(0, 0, 0, 1); PNEW.rotation.z = 0.06;
  orb(V3(PEX - 0.2, 4.6, -19.3), 0.06, 0.05, 8.5, 12.0, 42, t, d); }, 'hundred');
// 18 Zara held one up next to the mailman's route list.
function zaraCompare(lift = 1) { A(zara, PEX, -12.6, 0, STONE); const f = fwd(zara), s = side(zara), hp = wpos(zara.neck);
  reach(zara, zara.aL, hp.clone().addScaledVector(f, 1.0).addScaledVector(s, -1.8).add(V3(0, -1.4, 0))); CLIP.scale.setScalar(0.62); holdBelow(CLIP, handW(zara, zara.aL), s, f, 2.7 * 0.62, 0.18); CLIP.position.addScaledVector(s, 0.55);
  const E = ENVS_FRIEND[1]; E.visible = true; E.quaternion.copy(CLIP.quaternion); E.rotateZ(-0.12); E.position.copy(CLIP.position).addScaledVector(f, 0.06 + 0.02 * lift).add(V3(0, -0.45, 0)).addScaledVector(s, 0.25); E.scale.setScalar(0.85); }
S(18, (t, d) => { dayAt(); zaraCompare(ramp(t, 0.05, 0.5)); face(zara, 'flat'); const c = CLIP.position.clone().lerp(wpos(zara.neck), 0.35); push([c.x + 0.4, c.y + 0.3, c.z + 5.6, c.x, c.y, c.z, 40], [c.x + 0.4, c.y + 0.3, c.z + 5.0, c.x, c.y, c.z, 40], t, d); });
// 19 Same loops. Same blue ink. It's him.
S(19, (t, d) => { dayAt(); zaraCompare(1); face(zara, 'flat'); const c = CLIP.position.clone(); push([c.x + 0.2, c.y + 0.2, c.z + 3.2, c.x, c.y, c.z, 36], [c.x + 0.2, c.y + 0.2, c.z + 2.7, c.x, c.y, c.z, 36], t, d); });
S(19, (t, d) => { dayAt(); zaraCompare(1 - ramp(t, 0.0, 0.3)); face(zara, 'shock'); cu(zara, t, d, { dist: 6.4, yaw: 0.2, push: 0.5, ty: -0.2 }); }, 'him');
// 20 The mailman had been writing to everybody that nobody else wrote to. Every day. For years.
S(20, (t, d) => { md('aft'); shadowHalf = 90; push([-34, 22, 17, 6, 0, -14, 52], [-31, 20.5, 15.5, 6, 0, -14, 52], t, d); });
function mailWrites(t, n = 1) { md('innight'); tLight.intensity = 30; sitAt(mail, 'mom'); face(mail, 'smile'); mail.neck.rotation.x = 0.4; mailSat(false); const P = V3(seat.mom[0] + 1.3, TOP, 1.25);
  flat(BLANK, P.x - 0.2, P.z + 0.3, 0.1, 0.55); writeAt(mail, mail.aR, P, t, PEN3, 0.8); 
  PILE.visible = true; PILE.position.set(403.0, TOP, 1.2); PILE.scale.set(1, n, 1); }
S(20, (t, d) => { mailWrites(t); orb(V3(401.2, 4.7, -0.4), -0.45, 0.25, 9.4, 8.8, 40, t, d); }, 'Every', 1);
S(20, (t, d) => { mailWrites(t, 1.4 + 2.2 * sm(t / d)); orb(V3(402.6, TOP + 0.9, 1.2), -0.35, 0.4, 6.4, 5.6, 36, t, d); }, 'years');
// 21 We finished the route at sunset, and the satchel was empty.
function tired(x, t, ry = PI / 2) { A(zara, x, -7.6, ry, SW); A(milo, x - 2.7, -7.6, ry, SW); A(dash, x - 5.4, -7.6, ry, SW); for (const [c, ph] of [[zara, 0], [milo, 1.3], [dash, 2.2]]) { walkP(c, t + ph, 3.6, 0.28); c.neck.rotation.x = 0.15; face(c, 'flat'); } ksat(true, false, 1); zaraClip(0.2); }
S(21, (t, d) => { md('sunset'); shadowHalf = 50; const x = 30 + t * 1.2; tired(x, t); orb(V3(x - 2.4, 3.6, -8.7), 0.7, 0.1, 11.5, 11.0, 44, t, d); });
S(21, (t, d) => { md('sunset'); A(milo, 40, -7.6, PI / 2, SW); ksat(true, false, 1); face(milo, 'flat'); milo.neck.rotation.x = 0.45; milo.root.updateMatrixWorld(true); const p = KSAT.localToWorld(V3(0, 0.2, 0));
  orb(p, PI / 2 + 0.25, 1.1, 4.4, 3.9, 36, t, d); }, 'satchel');
// 22 Wait. Who writes to the mailman?
const stopKids = (fm = 'flat', fz = 'flat', fd = 'shock') => { A(milo, 40.5, -8.6, PI / 2 + 0.45, SW); A(zara, 49.3, -8.6, -PI / 2 - 0.35, SW); A(dash, 44.6, -7.6, 0.05, SW); ksat(true, false, 1); face(milo, fm); face(zara, fz); face(dash, fd); };
S(22, (t, d) => { md('sunset'); stopKids(); zaraClip(0.2); dash.neck.rotation.y = 0.2 * sin(t * 2); cu(dash, t, d, { dist: 6.8, yaw: 0.15, push: 0.5, ty: -0.2 }); });
// 23 We looked in the satchel. We looked in every pocket. Nothing. Not one letter, ever.
S(23, (t, d) => { md('sunset'); stopKids('flat', 'flat', 'flat'); ksat(false); miloHoldsSat(_T, 1, sin(t * 16) * 0.25); milo.neck.rotation.x = -0.35; orb(V3(40.5, 5.0, -8.6), PI / 2 + 0.45, 0.08, 9.6, 9.0, 44, t, d); });
S(23, (t, d) => { md('sunset'); stopKids('flat', 'flat', 'flat'); zaraClip(0.2); for (const [l, s] of [[dash.aR, 1], [dash.aL, -1]]) reach(dash, l, dash.body.localToWorld(V3(s * 1.55, -0.05, 0.25 + 0.08 * sin(t * 10 + s)))); dash.neck.rotation.x = 0.4;
  cu(dash, t, d, { dist: 8.6, yaw: 0.35, push: 0.4, ty: -1.2 }); }, 'pocket');
S(23, (t, d) => { md('sunset'); shadowHalf = 50; A(milo, MHX - 2.3, -9.55, 0, SW); A(zara, MHX, -8.0, 0, SW); A(dash, MHX + 2.3, -9.55, 0, SW); ksat(true, false, 1); for (const c of [milo, zara, dash]) { face(c, 'sad'); c.neck.rotation.x = 0.2; } zaraClip(0.0);
  push([MHX + 0.4, 4.2, 1.6, MHX + 0.4, 5.4, -14, 44], [MHX + 0.4, 4.2, 0.6, MHX + 0.4, 5.4, -14, 44], t, d); }, 'Nothing');
// 24 So that night, we knocked on every door on our street.
const knockAt = (c, hx, T, t0, li = 0) => { A(c, hx + 1.6, -17.75, PI, PY); PORCHL[li].position.set(hx + 1.6, 7.2, -15.6); PORCHL[li].intensity = 60; if (c === zara) hx -= 0.2; const k = T > t0 ? Math.max(0, sin((T - t0) * 15)) : 0; reach(c, c.aR, V3(hx - 0.2, 4.35, -19.25 + 0.35 * (1 - k))); };
S(24, (t, d) => { night(); shadowHalf = 40; knockAt(milo, -50, _T, WT(24, 'knocked') - 0.05); face(milo, 'flat'); ksat(false); orb(V3(-49.4, 4.6, -18.4), -0.5, 0.1, 7.6, 7.0, 42, t, d); });
S(24, (t, d) => { night(); shadowHalf = 60; knockAt(milo, -50, _T, LN[24].start, 0); knockAt(zara, -24, _T, LN[24].start + 0.2, 1); knockAt(dash, 0, _T, LN[24].start + 0.1, 2); face(zara, 'flat'); face(dash, 'flat');
  orb(V3(-25, 4.5, -18), 1.0, 0.1, 31, 29, 46, t, d); }, 'every');
// 25 Mom wrote a letter. Grandma wrote four pages. Mister Pell drew a tomato on his envelope.
function table(t, who = { mom: 1, gran: 1, pell: 1, mochi: 1 }) { md('innight'); tLight.intensity = 30;
  if (who.mom) { sitAt(mom, 'mom'); face(mom, 'smile'); mom.neck.rotation.x = 0.4; const P = V3(seat.mom[0] + 1.25, TOP, 1.2); flat(BLANK, P.x - 0.15, P.z + 0.3, PI + 0.12, 0.55); writeAt(mom, mom.aR, P, t, PENCILO); }
  if (who.gran) { sitAt(gran, 'gran'); face(gran, 'smile'); gran.neck.rotation.x = 0.4; const P = V3(seat.gran[0] + 1.2, TOP + 0.08, 1.2); GRANP.forEach((g, i) => flat(g, seat.gran[0] - 0.3 + i * 0.35 + (i === 3 ? 0.75 : 0), 1.45 - i * 0.05, PI - 0.25 + i * 0.12, 0.55, TOP + i * 0.022)); writeAt(gran, gran.aR, P, t + 1, PEN2, 1.3); }
  if (who.pell) { sitAt(t1, 'pell'); face(t1, 'smile'); t1.neck.rotation.x = 0.35; flat(ENV_PELL, 400.1, 1.5, -PI / 2 + 0.08, 1); const P = V3(399.95, TOP + 0.03, 1.2); writeAt(t1, t1.aR, P, t + 2, CRAY2, 0.7); }
  if (who.mochi) { sitAt(mochi, 'mochi'); mochi.body.userData.tail.visible = false; face(mochi, 'happy'); mochi.neck.rotation.x = 0.4; flat(DRAW1, 405.8, 3.3, PI / 2 - 0.06, 0.62); const P = V3(406.1, TOP + 0.02, 3.6); writeAt(mochi, mochi.aR, P, t + 3, CRAYON, 1.5); } }
S(25, (t, d) => { table(t); orb(V3(403, 4.4, 1.0), 0.05, 0.3, 12.5, 11.8, 46, t, d); });
S(25, (t, d) => { table(t); const h = headP(gran); push([h.x + 1.0, h.y + 0.6, h.z + 5.6, h.x - 0.2, h.y - 1.0, h.z + 1.0, 40], [h.x + 0.9, h.y + 0.5, h.z + 5.2, h.x - 0.2, h.y - 1.0, h.z + 1.0, 40], t, d); }, 'Grandma');
S(25, (t, d) => { table(t, { mom: 1, gran: 1, pell: 0, mochi: 1 }); flat(ENV_PELL, 400.1, 1.5, -PI / 2 + 0.08, 1); CRAY2.visible = true; CRAY2.position.set(400.0, TOP + 0.1, 2.35); CRAY2.rotation.set(0, 0, PI / 2 - 0.3); push([399.0, 5.9, 1.5, 400.1, TOP, 1.5, 32], [399.1, 5.6, 1.5, 400.1, TOP, 1.5, 32], t, d); }, 'Pell');
// 26 Mochi drew a picture of the mailman. It was mostly mustache.
S(26, (t, d) => { table(t); cu(mochi, t, d, { dist: 7.4, yaw: 0.65, push: 0.5, ty: -0.8, up: 0.8 }); });
S(26, (t, d) => { table(t, { mochi: 0 }); flat(DRAW1, 405.8, 3.3, PI / 2 - 0.06, 0.62); push([407.0, 6.6, 3.3, 405.75, TOP, 3.3, 32], [406.9, 6.3, 3.3, 405.75, TOP, 3.3, 32], t, d); }, 'mostly');
// 27 In the morning, the mailman was better. We gave him back his satchel, and he nearly fell over.
S(27, (t, d) => { dayAt(); shadowHalf = 40; mailPorch(); mailSat(false); face(mail, 'happy'); armsUpP(mail, 0.7 + 0.3 * sin(t * 2)); mail.air = 0; push([MHX + 1.0, 4.0, -10.6, MHX, 5.4, -17.3, 46], [MHX + 0.9, 4.0, -11.2, MHX, 5.4, -17.3, 46], t, d); });
function miloBig(lift = 1) { reach(milo, milo.aR, relP(milo, 1.35, 1.5, lerp(-1.0, -0.1, lift))); const g = handW(milo, milo.aR); HBIG.visible = true; HBIG.rotation.set(0, milo.root.rotation.y, 0); HBIG.position.copy(g).add(V3(0, 0.25, 0)); }
S(27, (t, d) => { dayAt(); shadowHalf = 40; kidsPath('happy', 'happy', 'happy'); miloBig(ramp(t, 0.1, 0.5)); for (const c of [milo, zara, dash]) c.neck.rotation.x = -0.25; push([MHX + 1.8, 7.8, -19.4, MHX - 0.2, 3.4, -12.6, 46], [MHX + 1.7, 7.7, -19.1, MHX - 0.2, 3.4, -12.6, 46], t, d); }, 'gave');
S(27, (t, d) => { dayAt(); shadowHalf = 40; mailPorch(); BIGSAT.visible = true; mailSat(false); face(mail, 'shock'); const k = ramp(t, 0.05, 0.35); mail.body.rotation.z = -0.3 * k + 0.08 * sin(t * 7) * k; mail.body.rotation.x = -0.1 * k;
  for (const [l, s] of [[mail.aR, 1], [mail.aL, -1]]) { l.sh.rotation.set(-0.4 + sin(t * 12 + s) * 0.6, 0, s * (0.4 + 0.22 * k)); l.el.rotation.set(-0.3, 0, 0); } mail.lL.sh.rotation.z = -0.25 * k; mail.lR.sh.rotation.z = 0.05;
  orb(V3(MHX, 4.4, -17.3), 0.15, 0.05, 9.6, 9.0, 44, t, d); }, 'nearly');
// 28 Goodness. Who are all these for?
S(28, (t, d) => { dayAt(); mailPorch(); BIGSAT.visible = true; mailSat(false); face(mail, 'shock'); mail.body.rotation.z = -0.06; showEnv(mail, ENV_KIDS, { fw: 1.5, dy: -1.0 }); mail.neck.rotation.x = 0.15; cu(mail, t, d, { dist: 7.2, yaw: 0.2, push: 0.5, ty: -0.5 }); });
// 29 Read the addresses.
S(29, (t, d) => { dayAt(); kidsPath('happy', 'happy', 'happy'); zara.neck.rotation.x = -0.25; zara.root.rotation.y = PI - 0.1; cu(zara, t, d, { dist: 6.0, yaw: -0.25, push: 0.4, ty: 0.1, up: -0.4 }); });
// 30 He read the first one. Then the second one. Then he stopped reading, and just held them for a while.
const readCam = (env, t, d) => { const c = env.localToWorld(V3(0, 0, 0)), h = headP(mail), T = c.clone().lerp(h, 0.2); orb(T, 0.12, 0.05, 6.2, 5.6, 38, t, d); };
S(30, (t, d) => { dayAt(); mailPorch(); BIGSAT.visible = true; mailSat(false); face(mail, 'smile'); mail.neck.rotation.x = 0.3; showEnv(mail, ENV_KIDS, { arm: mail.aR, dir: side(mail), fw: 1.5, dy: -0.85, inFist: 0.1 }); ENV_KIDS.position.addScaledVector(side(mail), -0.95).addScaledVector(fwd(mail), 0.5); readCam(ENV_KIDS, t, d); });
S(30, (t, d) => { dayAt(); mailPorch(); BIGSAT.visible = true; mailSat(false); face(mail, 'smile'); mail.neck.rotation.x = 0.35; showEnv(mail, ENV_GRAN, { arm: mail.aR, dir: side(mail), fw: 1.5, dy: -0.85, inFist: 0.1 }); ENV_GRAN.position.addScaledVector(side(mail), -0.95).addScaledVector(fwd(mail), 0.5); readCam(ENV_GRAN, t, d); }, 'second');
S(30, (t, d) => { dayAt(); mailPorch(); BIGSAT.visible = true; mailSat(false); face(mail, 'joy'); mail.neck.rotation.x = 0.12; const C = wpos(mail.neck).addScaledVector(fwd(mail), 1.6).add(V3(0, -0.95, 0));
  reach(mail, mail.aR, C.clone().addScaledVector(side(mail), 1.9)); reach(mail, mail.aL, C.clone().addScaledVector(side(mail), -1.9)); [ENV_KIDS, ENV_GRAN, ENV_PELL].forEach((e, i) => { holdAt(e, C.clone().addScaledVector(side(mail), -0.65 + i * 0.05).add(V3(0, 0.1 + i * 0.12, 0.05 + i * 0.03)), side(mail), fwd(mail), 1.3, 0); e.rotation.z += (i - 1) * 0.1; });
  cu(mail, t, d, { dist: 8.0, yaw: 0.1, push: 1.6, ty: -0.5 }); }, 'stopped');
// 31 And then he did what a mailman does.
S(31, (t, d) => { dayAt(); shadowHalf = 40; BIGSAT.visible = true; mailSat(false); const k = sg(t, 0.2, d); const z = lerp(-16.6, -9.6, k), y = stepY(z); A(mail, MHX + 0.1, z, 0, y); if (k > 0 && k < 1) walkP(mail, t, 4.2, 0.35); face(mail, 'smile');
  if (t < 0.6) { mail.aR.sh.rotation.set(-2.6, 0, 0.35); mail.aR.el.rotation.set(-0.7, 0, 0); }
  push([MHX - 3.4, 3.0, -4.8, MHX + 0.1, 4.6, -13.5, 44], [MHX - 3.2, 3.0, -4.6, MHX + 0.1, 4.6, -12.0, 44], t, d); });
// 32 He walked all the way up his own garden path, and he delivered every single one to his own mailbox.
function stepY(z) { const a = z - 0.95, b = z + 0.95, on = (lo, hi) => a < hi && b > lo; return on(-99, -16.0) ? PY : on(-16.2, -15.2) ? 0.9 : on(-15.3, -14.3) ? 0.5 : on(-10.7, 99) ? SW : STONE; }
const watchers = () => { A(milo, MHX - 6.2, -7.8, 2.5, SW); A(zara, MHX - 9.5, -9.2, 2.2, SW); A(dash, MHX - 4.7, -9.6, 2.8, SW); for (const c of [milo, zara, dash]) face(c, 'happy'); };
S(32, (t, d) => { dayAt(); shadowHalf = 40; BIGSAT.visible = true; mailSat(false); watchers(); const T = _T, ta = LN[32].start, tb = WT(32, 'delivered') - 0.3; const k = sg(T, ta, tb);
  const x = lerp(MHX + 0.1, MBSTAND[0], sg(T, tb - 0.8, tb)), z = lerp(-9.0, MBSTAND[1], k); A(mail, x, z, k < 0.85 ? PI : lerp(PI, PI / 2, sg(T, tb - 0.7, tb)), z < -10.7 ? STONE : SW); if (k < 1) { walkP(mail, T, 3.0, 0.3); mail.body.rotation.z = 0.12 * sin(T * 1.5); } face(mail, 'smile');
  orb(V3(MHX - 0.8, 3.8, -10.6), 0.7, 0.16, 12.5, 12.0, 44, t, d); });
const T32 = WT(32, 'delivered') - 0.1;
S(32, (t, d) => { dayAt(); shadowHalf = 40; BIGSAT.visible = true; mailSat(false); A(mail, MBSTAND[0], MBSTAND[1], PI / 2, STONE); face(mail, 'happy'); mbFill(stuff(_T, T32, 99)); orb(V3(MBX - 1.2, 3.6, -12.4), 0.45, 0.12, 9.4, 8.8, 42, t, d); }, 'delivered');
S(32, (t, d) => { dayAt(); shadowHalf = 40; BIGSAT.visible = true; mailSat(false); A(mail, MBSTAND[0], MBSTAND[1], PI / 2, STONE); face(mail, 'happy'); mbFill(stuff(_T, T32, 99)); orb(V3(MBX - 0.9, 2.6, -12.8), PI / 2 + 0.55, 0.22, 8.6, 8.0, 42, t, d); }, 'mailbox');
// 33 Morning, me. Lots of mail today.
S(33, (t, d) => { dayAt(); BIGSAT.visible = true; mailSat(false); A(mail, MBSTAND[0], MBSTAND[1], PI / 2 + 0.25, STONE); face(mail, 'happy'); mbFill(46); mail.aR.sh.rotation.set(-0.35, 0, 0.25);
  const h = headP(mail); orb(h.clone().lerp(MBMOUTH, 0.4), 1.2, 0.1, 9.0, 8.4, 40, t, d); });
// 34 Now he gets a letter every morning too. Most of them are from Mochi. They're still mostly mustache.
const P34 = WT(34, 'Most') + 0.2;
S(34, (t, d) => { dayAt(); shadowHalf = 40; mbFill(12); const T = _T; A(mochi, MBSTAND[0] + 0.2, -11.35, PI / 2, SW); face(mochi, 'happy'); const mouth = MBMOUTH.clone().add(V3(0.2, 0.05, 0)), rest = relP(mochi, 0.6, 1.75, -1.6);
  const tg = T < P34 ? rest.clone().lerp(mouth, sg(T, P34 - 0.9, P34)) : mouth.clone().lerp(rest, sg(T, P34 + 0.3, P34 + 0.8)); reach(mochi, mochi.aR, tg); if (T < P34 + 0.05) holdAt(ENV_KIDS, handW(mochi, mochi.aR), V3(1, 0, 0), V3(0, 1, 0), 1.3, 0.3);
  mochi.air = 0.18 * sg(T, P34 - 0.9, P34 - 0.5) * (1 - sg(T, P34 + 0.3, P34 + 0.6)); orb(V3(MBX - 1.2, 3.4, -12.6), 0.5, 0.15, 9.0, 8.4, 44, t, d); });
S(34, (t, d) => { dayAt(); A(mail, MHX + 0.2, -12.4, PI / 4, STONE); mbFill(12); face(mail, 'happy'); holdSheet1(mail, DRAW2, { out: true, sc: 0.7, dy: -0.9, fw: 1.3 }); mail.neck.rotation.y = 0.2;
  const h = headP(mail), D = DRAW2.localToWorld(V3(0, 0, 0)), T = h.clone().add(D).multiplyScalar(0.5); orb(T.clone().lerp(D, 0.2), PI / 4 + 0.1, 0.04, 8.2, 7.6, 40, t, d); }, 'They\'re');
shots.sort((a, b) => a.t - b.t); shots[0].t = 0;
function ROADY(z) { return Math.abs(z) < 6.0 ? 0.12 : Math.abs(z) < 6.5 ? 0.45 : SW; }

// ---------- per-frame driver ----------
const capEl = document.getElementById('cap');
const WORDS = LINES.flatMap(l => l.words);
function caption(t) {
  let cur = null; for (const w of WORDS) { if (w.s <= t + 1e-4) cur = w; else break; }
  const idx = cur ? WORDS.indexOf(cur) : -1, next = WORDS[idx + 1];
  if (!cur || (t > cur.e + 0.45 && (!next || next.s - cur.e > 0.5))) { capEl.style.display = 'none'; return; }
  const txt = cur.w.toLowerCase().replace(/[^a-z0-9'\-.]/g, '').replace(/\.$/, ''); if (!txt) { capEl.style.display = 'none'; return; }
  const f = Math.round((t - cur.s) * 30), sc = [0.8, 1.1, 1.06][f] || 1;
  capEl.style.display = 'block'; capEl.textContent = txt; capEl.style.fontSize = (W * 0.092) + 'px'; capEl.style.webkitTextStroke = (W * 0.02) + 'px #101018';
  capEl.style.textShadow = `0 ${W * 0.006}px ${W * 0.012}px rgba(0,0,0,0.55)`; capEl.style.transform = `translate(-50%,-50%) scale(${sc})`;
}
// whoever is speaking nods on each word and opens their mouth
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom, pell: () => t1 }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', mom: 'talk', milo: 'talk', mailman: 'talk', pell: 'talk', mochi: 'happy' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (the living room, its window street, the bedroom) must never show up on the horizon of the town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  camera.up.set(0, 1, 0);
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  inDoor.rotation.y = 0; oreset(); rainOn = false;
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull(); if (nightOn) { NFILL.position.copy(camera.position).add(V3(0, 4, 0)); NFILL.intensity = 22; NFILL.color.set('#a9bcff'); } nightOn = false;
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(rainOn, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.__ev = (s) => eval(s);
window.renderAt(0);
window.__ready = true;
