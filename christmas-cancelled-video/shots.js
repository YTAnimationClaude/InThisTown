// ====================== CHRISTMAS WAS CANCELLED: shots cut on the narration's word timings ======================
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
const dayAt = () => md('day');
const NZ = -8.6, SSZ = 8.6, PEX = -74, PY = 1.2;                                                            // north and south sidewalks (y = SW)
const MOUTHP = (c) => headP(c).addScaledVector(fwd(c), 0.8).add(V3(0, -0.35, 0));
// a crowd runner along a line
const runner = (c, x, z, ry, t, ph = 0, f = 'shock', y = SW) => { A(c, x, z, ry, y); walkP(c, t + ph, 11, 0.72); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.75; c.body.rotation.x = 0.15; c.air = Math.abs(sin((t + ph) * 11)) * 0.3; face(c, f); return c; };
const RZ = -4.4;   // the runners' lane in the road
// clapping: both hands come together in front of the chest and part again, never touching
const DOWN = [0.25, -1, 0], STRAIGHT = [0, -1, 0];   // Zara's long hair: her elbows point straight down, or the upper arm turns into it
function clap(c, t, ph = 0) { const k = 0.5 + 0.5 * sin(t * 13 + ph); for (const [l, sg_] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(-1.05, sg_ * (0.62 + 0.32 * k), sg_ * 0.12); l.el.rotation.set(-0.78, 0, 0); } }
let snowSp = 0, snowClip = null; const snowy = (sp = 1, clip = null) => { snowSp = sp; snowClip = clip; };
const walker = (c, x, z, ry, t, ph = 0, f = 'smile', y = SW, sp = 6.5, amp = 0.45) => { A(c, x, z, ry, y); walkP(c, t + ph, sp, amp); face(c, f); return c; };
const shSide = (c, arm) => Math.sign(arm.sh.position.x);                                    // +1 / -1: which side of the body this arm hangs on (local x)
const armP = (c, arm, fw, out, dy) => wpos(c.neck).addScaledVector(fwd(c), fw).addScaledVector(side(c), out * shSide(c, arm)).add(V3(0, dy, 0));   // a point on this arm's side
// a bell held by its strap: the strap's top end in the fist, hanging straight down (shake: swing)
function wide(c, arm, P, m = 1.55) { const N = wpos(c.neck), s = side(c).multiplyScalar(shSide(c, arm)), l = P.clone().sub(N).dot(s); m += Math.max(0, P.y - N.y + 1.3) * 0.45; return l < m ? P.clone().addScaledVector(s, m - l) : P; }   // keeps a reaching hand clear of the body
function bellIn(c, arm, P, shake = 0) { P = wide(c, arm, P, c === zara ? 1.4 : 1.55); reach(c, arm, P, undefined, c === zara ? STRAIGHT : DOWN); const g = handW(c, arm); SBELL.visible = true; SBELL.position.copy(g).add(V3(0, 0.05, 0)); SBELL.rotation.set(sin(shake) * 0.35, c.root.rotation.y, cos(shake * 1.3) * 0.2 * Math.min(1, Math.abs(shake))); }
// Zara's flashlight in her fist, pointing at T
function flashIn(c, arm, P, T, on = 1, m = 1.6) { if (c === zara) m = Math.min(m, 1.4); P = wide(c, arm, P, m); reach(c, arm, P, undefined, c === zara ? STRAIGHT : DOWN); const g = handW(c, arm); const dir = T.clone().sub(g).normalize(); holdAt(FLASH, g, dir, V3(0, 1, 0), 0, 0.35); FBEAM.intensity = 160 * on; FCONE.visible = on > 0; }
// the newspaper held up in both fists by its bottom edge, facing the holder
function paperIn(c, fw = 1.55, dy = -1.25, tilt = 0.25) { const C = wpos(c.neck).addScaledVector(fwd(c), fw).add(V3(0, dy, 0)); const L = C.clone().addScaledVector(side(c), 0.62), R = C.clone().addScaledVector(side(c), -0.62);
  const pa = shSide(c, c.aR) > 0 ? [L, R] : [R, L]; reach(c, c.aR, pa[0], undefined, DOWN); reach(c, c.aL, pa[1], undefined, DOWN); const gR = handW(c, c.aR), gL = handW(c, c.aL), mid = gR.clone().lerp(gL, 0.5);
  const X = gL.clone().sub(gR).normalize(); if (X.dot(side(c)) < 0) X.negate(); const N = fwd(c).negate().add(V3(0, tilt, 0)); holdAt(PAPER, mid, X, N, 0, 0); const up = new THREE.Vector3().crossVectors(N.clone().addScaledVector(X, -N.dot(X)).normalize(), X);
  PAPER.position.copy(mid).addScaledVector(up, 0.86); PAPER.rotateZ(PI); }
// ---------- places ----------
const SH = (h) => V3(h.x, h.y, h.z);
const OSH = (c, back, sd, up) => headP(c).addScaledVector(fwd(c), -back).addScaledVector(side(c), sd).add(V3(0, up, 0));   // over someone's shoulder
const STY = (z) => Math.max(0, Math.min(9.75, 0.75 * (Math.floor((z + 3.4) / 0.85 + 0.5) + 1) + 0.02));                    // the cellar stairs' height at z
const LR = { x: 401.6, z: -3.58 };                                                              // Grandma's armchair by the living-room window
const granSits = (t, knit = true) => { Fl(gran, LR.x, 2.88, LR.z, 0, 0, 0); sitP(gran, 1.5); face(gran, 'smile'); gran.neck.rotation.x = 0.18;
  if (knit) { gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.75 + sin(t * 10) * 0.06; gran.aL.el.rotation.x = -0.75 - sin(t * 10) * 0.06; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); } };
const LAP = () => wpos(gran.body).add(V3(0, -0.25, 1.35));                                     // on Grandma's lap, between her knees and her hands
const bellOnLap = () => { const P = LAP(); SBELL.visible = true; SBELL.position.set(P.x - 0.55, P.y + 0.12, P.z + 0.1); SBELL.rotation.set(0, 0, PI / 2 + 0.15); };
const inLiving = () => { md('inday'); snowy(0.7, (p) => p.z < -9.2); };
const cellar = (bulb = 1) => { md('cellar'); CEL_L.intensity = 26 * bulb; STAIR_L.intensity = 14; shadowHalf = 18; };
const barnIn = () => { md('barnin'); barnDoors(1); BARN_L.intensity = 22; BSHAFT.visible = true; chainShow('cut'); shadowHalf = 22; snowy(0.6, (p) => p.z > 2.6); };
const hillNight = () => { md('snownight'); nightOn = true; snowy(0.8); scene.userData.TOWNL.visible = true; shadowHalf = 30; };
const TOP = V3(TH.x, TH.stepTop, TH.z + 9.7);                                                 // the top step, between the middle columns
const PRESP = V3(TH.x, TH.stepTop, TH.z + 9.7);
const CRZ = TH.z + 15.2, T1Y = 1.4, T1Z = TH.z + 11.25, T0Y = 0.7, T0Z = TH.z + 13.0, PLY = 0.12;                // the lower steps and the plaza
// the morning crowd: grown-ups and kids on the steps and round the stump, all facing the doors
function crowd(f = 'shock', t = 0, clapK = 0) { const L = [[t1, TH.x - 9.4, CRZ, PLY, 0.2], [mom, TH.x + 9.4, CRZ, PLY, -0.25], [mail, TH.x - 12.2, TH.z + 19.0, 0.21, 0.45], [t2, TH.x + 13.8, TH.z + 18.0, PLY, -0.45],
    [k1, TH.x - 4.6, TH.z + 19.6, 0.21, 0.2], [k2, TH.x + 4.6, TH.z + 19.6, 0.21, -0.2], [dash, TH.x - 4.6, CRZ, PLY, 0.05], [zara, TH.x + 4.6, CRZ, PLY, -0.05]];
  L.forEach(([c, x, z, y, r], i) => { A(c, x, z, PI + r, y); face(c, f); if (clapK && c !== zara && c !== t1) clap(c, t, i * 1.3); }); }
// Grandma on the middle step at the present
const granAtPresent = (f = 'smile') => { A(gran, TH.x, T1Z, PI, T1Y); face(gran, f); };
const granBack = (f = 'shock') => { A(gran, TH.x, TH.z + 20.0, PI, 0.21); face(gran, f); };
const presOn = () => { put(PRES, PRESP.x, PRESP.y, PRESP.z, 0.1); };
// the flashback: the barn in 1976
const oldBarn = (night = false) => { md(night ? 'oldnight' : 'old'); chainShow('whole'); if (night) { DOORGLOW.visible = true; nightOn = true; snowy(0.7); } shadowHalf = 34; };

// ======================================================================================================
// 0 In this town, Christmas was cancelled fifty years ago. And nobody will say why.
S(0, (t, d) => { md('snowdusk'); snowy(0.8); shadowHalf = 70; push([-46, 22, 30, 10, 3, -14, 50], [-40, 19, 26, 10, 3, -14, 50], t, d); });
S(0, (t, d) => { md('snowdusk'); snowy(0.8); A(milo, 4.0, SSZ, PI, SW); face(milo, 'flat'); milo.neck.rotation.x = -0.12; cu(milo, t, d, { dist: 8.4, yaw: 0.25, push: 0.7, ty: -0.3 }); }, 'fifty');
S(0, (t, d) => { md('snowdusk'); snowy(0.8); A(milo, 4.0, SSZ, PI, SW); face(milo, 'flat'); milo.neck.rotation.y = -0.15 * ramp(t, 0.2, 0.5); cu(milo, t, d, { dist: 8.4, yaw: -0.05, push: 0.5, ty: -0.15, fov: 34 }); }, 'nobody');
// 1 No lights. No trees. No presents. December twenty-fifth is just a normal school day.
S(1, (t, d) => { md('snowdusk'); snowy(0.8); shadowHalf = 60; push([-70, 7, 3.5, -10, 5, -18, 46], [-64, 7, 3.0, -10, 5, -18, 46], t, d); });
S(1, (t, d) => { md('snowdusk'); snowy(0.8); push([TH.x + 3.4, 2.3, TH.z + 21.6, TH.x, 1.0, TH.z + 16, 44], [TH.x + 3.0, 2.2, TH.z + 21.0, TH.x, 1.0, TH.z + 16, 44], t, d); }, 'trees');
S(1, (t, d) => { inLiving(); A(mochi, 396.5, 2.4, -0.6, 0); face(mochi, 'sad'); mochi.neck.rotation.x = 0.25; push([392.0, 6.2, 13.0, 398.0, 2.0, -2.0, 50], [392.6, 6.0, 12.2, 398.0, 2.0, -2.0, 50], t, d); }, 'presents');
S(1, (t, d) => { inLiving(); push([410.2, 6.3, 3.4, 415.8, 5.0, 3.2, 48], [410.6, 6.3, 3.3, 415.8, 5.0, 3.2, 48], t, d); }, 'December');
S(1, (t, d) => { md('snow'); snowy(1); shadowHalf = 40; bags(true); const x = 54.8 + t * 2.4; walker(k1, x, NZ + 1.0, PI / 2, t, 0, 'flat'); walker(k2, x - 3.4, NZ + 1.0, PI / 2, t, 1.3, 'flat'); walker(dash, x - 6.8, NZ + 1.0, PI / 2, t, 0.6, 'flat'); walker(zara, x - 10.2, NZ + 0.8, PI / 2, t, 2.0, 'flat');
  push([x - 15, 4.4, -1.5, x + 4, 3.2, -9.5, 50], [x - 14.4, 4.3, -1.7, x + 4.6, 3.2, -9.5, 50], t, d); }, 'school');
// 2 And if you ask a grown-up why, they go quiet. Every single one of them.
S(2, (t, d) => { md('snow'); snowy(0.8); A(milo, -12.0, NZ + 0.3, -PI / 2 + 0.2, SW); face(milo, 'smile'); milo.neck.rotation.x = -0.18; A(t1, -15.0, NZ - 0.2, PI / 2 - 0.2, SW); face(t1, 'smile'); t1.neck.rotation.x = 0.15; orb(V3(-13.5, 3.8, NZ), -0.25, 0.1, 13, 12, 46, t, d); });
S(2, (t, d) => { md('snow'); snowy(0.8); A(t1, -15.0, NZ - 0.2, PI / 2 - 0.2, SW); face(t1, 'flat'); t1.neck.rotation.y = -0.5 * ramp(t, 0.2, 0.6); t1.neck.rotation.x = 0.1; cu(t1, t, d, { dist: 6.0, yaw: 0.0, push: 0.4, ty: 0 }); }, 'quiet');
S(2, (t, d) => { md('snow'); snowy(0.8); A(t2, 30, SSZ, PI - 0.3, SW); face(t2, 'flat'); t2.neck.rotation.y = 0.45 * ramp(t, 0.1, 0.4); cu(t2, t, d, { dist: 6.0, yaw: 0.0, push: 0.3, ty: 0 }); }, 'Every');
S(2, (t, d) => { md('snow'); snowy(0.8); A(gran, -30, SSZ, PI + 0.3, SW); face(gran, 'sad'); gran.neck.rotation.y = -0.5 * ramp(t, 0.1, 0.5); gran.neck.rotation.x = 0.2; cu(gran, t, d, { dist: 6.0, yaw: 0.0, push: 0.3, ty: 0 }); }, 'them');
// 3 Eat your breakfast, Milo.
const momTalk = (t) => { A(mom, 410.5, -4.2, -0.55, 0); face(mom, 'smile'); const k = ramp(t, 0.2, 0.35); mom.aR.sh.rotation.set(-1.5 * k, 0, 0.45 * k); mom.aR.el.rotation.set(-0.3 * k, 0, 0); };
S(3, (t, d) => { inLiving(); momTalk(t); A(milo, 405.5, 0.8, 2.2, 0); face(milo, 'flat'); cu(mom, t, d, { dist: 8.0, yaw: 0.5, push: 0.5, ty: -0.4 }); });
// 4 Even the mailman, who talks about everything, changes the subject.
const MX0 = -26;
S(4, (t, d) => { md('snow'); snowy(0.9); A(mail, MX0, SSZ, PI / 2 + 0.4, SW); face(mail, 'talk'); const k = sin(t * 5); mail.aL.sh.rotation.set(-1.1 + 0.25 * k, 0, -0.3); mail.aL.el.rotation.set(-0.4, 0, 0); mail.neck.rotation.x = -0.05 * k;
  A(t2, MX0 + 4.4, SSZ - 0.4, -PI / 2 - 0.3, SW); face(t2, 'smile'); orb(V3(MX0 + 1.6, 3.8, SSZ), PI + 0.25, 0.1, 12.5, 11.8, 46, t, d); });
S(4, (t, d) => { md('snow'); snowy(0.9); A(mail, MX0, SSZ, PI / 2 + 0.4, SW); face(mail, 'shock'); A(milo, MX0 + 3.0, SSZ - 0.6, -PI / 2 - 0.5, SW); face(milo, 'smile'); milo.neck.rotation.x = -0.12; mail.neck.rotation.x = -0.5 * ramp(t, 0.3, 0.5); orb(V3(MX0 + 1.5, 3.8, SSZ), PI - 0.15, 0.08, 11.5, 11.0, 46, t, d); }, 'changes');
// 5 Lovely snow this year! Very lovely snow.
S(5, (t, d) => { md('snow'); snowy(1); A(mail, MX0, SSZ, PI / 2 + 0.4, SW); face(mail, 'joy'); mail.neck.rotation.x = -0.45; reach(mail, mail.aR, wide(mail, mail.aR, armP(mail, mail.aR, 1.3, 1.2, -0.4), 1.3), undefined, DOWN); cu(mail, t, d, { dist: 7.0, yaw: 0.15, push: 0.5, ty: -0.1, up: -0.3 }); });
S(5, (t, d) => { md('snow'); snowy(1); A(mail, MX0, SSZ, PI / 2 + 0.4, SW); face(mail, 'joy'); mail.neck.rotation.x = -0.5 + sin(t * 2) * 0.05; reach(mail, mail.aR, wide(mail, mail.aR, armP(mail, mail.aR, 1.3, 1.2, -0.4), 1.3), undefined, DOWN); A(milo, MX0 + 3.0, SSZ - 0.6, -PI / 2 - 0.5, SW); face(milo, 'flat');
  orb(V3(MX0 + 1.5, 4.0, SSZ), PI + 0.35, 0.12, 12, 11.4, 46, t, d); }, 'Very');
// 6 So on the twenty-fourth, Zara and I snuck down into the basement of the town hall.
const HTX = TH.x + 12.2, HTZ = TH.z + 1.5;
S(6, (t, d) => { md('snownight'); nightOn = true; snowy(0.8); shadowHalf = 50; push([TH.x - 22, 6, TH.z + 44, TH.x, 9, TH.z, 46], [TH.x - 19, 5.6, TH.z + 41, TH.x, 9, TH.z, 46], t, d); });
const sneak = (c, x, z, ry, t, ph) => { A(c, x, z, ry, 0.13); walkP(c, t + ph, 5, 0.3); c.body.rotation.x = 0.22; c.neck.rotation.x = -0.15; c.aR.el.rotation.x = c.aL.el.rotation.x = -0.6; };
S(6, (t, d) => { md('snownight'); nightOn = true; snowy(0.8); const z = HTZ + 5.5 - t * 1.3; sneak(zara, HTX + 0.8, z, PI, t, 0); face(zara, 'flat'); flashIn(zara, zara.aR, armP(zara, zara.aR, 1.1, 0.75, -1.7), V3(HTX, 0, z - 8), 1); sneak(milo, HTX + 0.5, z + 2.9, PI, t, 1.4); face(milo, 'flat');
  push([HTX + 0.8, 4.0, z - 7.5, HTX + 0.7, 3.4, z + 1.4, 46], [HTX + 0.8, 3.9, z - 7.0, HTX + 0.7, 3.4, z + 1.4, 46], t, d); }, 'Zara');
S(6, (t, d) => { md('snownight'); nightOn = true; snowy(0.8); hatchOpen(sg(t, 0.05, d * 0.7)); A(zara, HTX + 1.1, HTZ + 3.6, PI + 0.12, 0); face(zara, 'flat'); flashIn(zara, zara.aR, armP(zara, zara.aR, 1.2, 0.7, -1.5), V3(HTX, 0, HTZ), 1); A(milo, HTX + 0.4, HTZ + 6.6, PI, 0); face(milo, 'shock');
  push([HTX + 0.8, 8.0, HTZ - 7.5, HTX + 0.4, 1.8, HTZ + 3.0, 46], [HTX + 0.8, 7.6, HTZ - 7.0, HTX + 0.4, 1.8, HTZ + 3.0, 46], t, d); }, 'basement');
// 7 That's where this town keeps everything it doesn't want to talk about.
S(7, (t, d) => { cellar(0.4); const z = lerp(3.6, -2.6, sg(t, 0, d)); A(zara, 630.15, z, PI, STY(z + 0.6)); walkP(zara, t, 4, 0.05); face(zara, 'flat'); flashIn(zara, zara.aL, armP(zara, zara.aL, 1.4, 0.6, -1.2), V3(640, 2, -6), 1, 1.3);
  push([639.0, 4.0, -6.4, 630.0, 5.2, 1.4, 52], [638.6, 3.9, -6.0, 630.0, 4.4, 0.4, 52], t, d); });
S(7, (t, d) => { cellar(0.4); A(zara, 636.0, 2.0, PI + 0.2 - 0.5 * sg(t, 0, d), 0); face(zara, 'flat'); flashIn(zara, zara.aR, armP(zara, zara.aR, 1.3, 0.6, -1.1), V3(lerp(634, 645, sg(t, 0, d)), 4.4, -7.0), 1); A(milo, 633.4, 5.8, PI + 0.35, 0); face(milo, 'flat');
  push([636.6, 5.4, 7.6, 641.0, 3.6, -6.8, 48], [637.0, 5.2, 7.2, 641.0, 3.6, -6.8, 48], t, d); }, 'everything');
S(7, (t, d) => { cellar(0.4); FBEAM.intensity = 0; push([638.0, 4.6, 2.6, 643.6, 3.4, -7.2, 46], [638.4, 4.5, 2.2, 643.6, 3.4, -7.2, 46], t, d); }, 'talk');
// 8 Milo. Come and look at this.
const zaraAtBox = (t, look = 0) => { A(zara, 643.4, -0.4, PI + 0.15, 0); face(zara, 'talk'); zara.body.rotation.x = 0.25; zara.neck.rotation.y = look; flashIn(zara, zara.aR, armP(zara, zara.aR, 1.3, 0.55, -1.2), V3(643.2, 0.6, -2.6), 1); };
S(8, (t, d) => { cellar(0.5); zaraAtBox(t, -0.2 * (1 - ramp(t, d * 0.6, 0.4))); motes(V3(643.2, 1.6, -2.4), t); cu(zara, t, d, { dist: 8.6, yaw: -0.35, push: 0.5, ty: -0.8, up: 0.6 }); });
// 9 In a box under fifty years of dust, she had found two things.
S(9, (t, d) => { cellar(0.5); zaraAtBox(t); face(zara, 'flat'); motes(V3(643.2, 1.4, -2.6), t, 1.8); FCONE.visible = false; FBEAM.intensity = 22; inBox(); push([643.0, 5.4, -5.6, 643.2, 0.7, -2.6, 46], [643.0, 5.1, -5.3, 643.2, 0.7, -2.6, 44], t, d); });
// 10 A sleigh bell. And half of an old newspaper, with the headline torn away.
S(10, (t, d) => { cellar(0.5); A(zara, 643.4, -0.4, PI + 0.15, 0); face(zara, 'shock'); FBEAM.intensity = 0; const k = sg(t, 0, 0.55); bellIn(zara, zara.aL, armP(zara, zara.aL, lerp(1.3, 1.7, k), 0.5, lerp(-1.6, -0.2, k)), t * 3 * k); CEL_L.intensity = 30;
  const h = headP(zara), b = SBELL.position.clone().add(V3(0, -1.0, 0)), m = h.clone().lerp(b, 0.6); push([m.x - 2.0, m.y + 0.2, m.z - 7.0, m.x, m.y, m.z, 40], [m.x - 1.8, m.y + 0.2, m.z - 6.4, m.x, m.y, m.z, 40], t, d); });
const inBox = () => { SBELL.visible = true; SBELL.position.set(642.75, 0.95, -2.2); SBELL.rotation.set(0, 0, PI / 2); SBELL.rotateOnWorldAxis(V3(0, 1, 0), 0.8); PAPER.visible = true; PAPER.scale.setScalar(0.7); PAPER.position.set(642.9, 0.66, -2.75); PAPER.rotation.set(-PI / 2, 0, 0.25); };
const paperShot = () => { inBox(); SBELL.visible = false; FCONE.visible = false; FBEAM.intensity = 0; CEL_L.intensity = 34; };
const miloPaper = () => { PAPER.scale.setScalar(1); A(milo, 641.0, 0.6, PI - 0.25, 0); face(milo, 'flat'); milo.neck.rotation.x = 0.2; paperIn(milo, 1.65, -0.9, 0.2); };
S(10, (t, d) => { cellar(0.6); paperShot(); motes(V3(643.0, 1.2, -2.6), t, 1.4); push([643.3, 3.9, -0.7, 642.9, 0.66, -2.75, 42], [643.2, 3.6, -0.9, 642.9, 0.66, -2.75, 40], t, d); }, 'newspaper');
// 11 Only one line was left. Children seen leaving the old barn on Hollow Hill.
S(11, (t, d) => { cellar(0.7); paperShot(); push([643.0, 2.8, -1.75, 643.0, 0.66, -2.72, 40], [643.0, 2.6, -1.85, 643.0, 0.66, -2.72, 40], t, d); });
S(11, (t, d) => { cellar(0.6); A(milo, 641.0, 0.6, 0.95, 0); face(milo, 'shock'); milo.neck.rotation.y = -0.25 * ramp(t, 0.1, 0.4); A(zara, 643.9, -0.2, -0.95, 0); face(zara, 'shock'); zara.neck.rotation.y = 0.25 * ramp(t, 0.1, 0.4);
  orb(V3(642.4, 4.5, 0.2), 0.05, 0.06, 9.5, 8.8, 44, t, d); }, 'Hollow');
// 12 So we went to the barn.
S(12, (t, d) => { md('snow'); snowy(0.9); shadowHalf = 40; const z = 26 - t * 1.6; walker(milo, HX - 2.4, z, PI, t, 0, 'flat', 0, 5.2, 0.5); walker(zara, HX + 2.0, z + 1.2, PI, t, 1.2, 'flat', 0, 5.2, 0.5); push([HX + 3, 1.0, z + 22, HX, 6, -8, 50], [HX + 3, 1.2, z + 20.6, HX, 6, -8, 50], t, d); });
// 13 The big doors had been chained shut from the outside. And somebody had cut the chain.
S(13, (t, d) => { md('snow'); snowy(0.9); chainShow('cut'); A(milo, HX - 3.8, 7.4, PI + 0.25, 0); face(milo, 'flat'); A(zara, HX + 3.6, 7.8, PI - 0.25, 0); face(zara, 'flat'); push([HX + 0.8, 7.4, 19.0, HX, 3.6, 1.5, 44], [HX + 0.6, 7.0, 17.6, HX, 3.6, 1.5, 44], t, d); });
S(13, (t, d) => { md('snow'); snowy(0.6); chainShow('cut'); push([HX + 2.6, 2.4, 6.4, HX + 0.3, 1.6, 2.6, 40], [HX + 2.3, 2.2, 5.9, HX + 0.3, 1.5, 2.6, 40], t, d); }, 'somebody');
// 14 Inside, there was a cage. Built out of fence posts and old Christmas lights. Big enough for a grown man.
S(14, (t, d) => { barnIn(); A(milo, HX - 2.4, 0.2, PI, 0.37); face(milo, 'shock'); A(zara, HX + 2.4, 0.5, PI, 0.37); face(zara, 'shock'); push([HX + 0.4, 5.2, 8.6, HX, 4.0, -9, 50], [HX + 0.4, 5.0, 7.4, HX, 4.0, -9, 50], t, d); });
S(14, (t, d) => { barnIn(); push([HX - 5.4, 5.2, -2.6, HX - 3.4, 4.4, -6.2, 42], [HX - 5.2, 5.0, -2.9, HX - 3.4, 4.4, -6.4, 40], t, d); }, 'fence');
S(14, (t, d) => { barnIn(); push([HX - 0.6, 1.1, 1.8, HX + 0.2, 5.4, -9.0, 58], [HX - 0.5, 1.1, 1.2, HX + 0.2, 5.8, -9.0, 58], t, d); }, 'Big');
// 15 Who builds a cage on Christmas?
S(15, (t, d) => { barnIn(); A(zara, HX - 2.3, -3.0, PI / 2 - 0.2, 0.37); face(zara, 'sad'); A(milo, HX + 2.6, -3.2, -PI / 2 + 0.3, 0.37); face(milo, 'flat'); cu(zara, t, d, { dist: 8.0, yaw: -0.7, push: 0.5, ty: -0.4 }); });
// 16 Carved in the beam above it, there was a name. June, age nine.
S(16, (t, d) => { barnIn(); A(milo, HX + 3.0, -1.6, PI, 0.37); face(milo, 'flat'); milo.neck.rotation.x = -0.6 * ramp(t, 0.1, 0.6); const k = sg(t, 0, d); push([HX - 2.6, 2.6, 2.2, HX + 0.4, lerp(4.4, 8.4, k), -7.0, 50], [HX - 2.4, 2.8, 1.8, HX + 0.2, lerp(4.4, 8.6, k), -8.0, 46], t, d); });
S(16, (t, d) => { barnIn(); push([HX + 0.3, 6.9, 1.4, HX, 8.6, -8.56, 50], [HX + 0.2, 7.0, 0.8, HX, 8.6, -8.56, 50], t, d); }, 'June');
// 17 I knew that name. It's my grandma's.
S(17, (t, d) => { barnIn(); A(milo, HX - 2.0, -2.4, PI / 2 - 0.2, 0.37); face(milo, 'flat'); milo.neck.rotation.x = 0.15; cu(milo, t, d, { dist: 7.2, yaw: 0.3, push: 0.5, ty: -0.3, up: 0.2 }); });
S(17, (t, d) => { barnIn(); A(milo, HX - 2.0, -2.4, PI / 2 - 0.2, 0.37); face(milo, 'shock'); milo.neck.rotation.x = -0.1; cu(milo, t, d, { dist: 6.6, yaw: 0.15, push: 0.3, ty: -0.1, fov: 34 }); }, 'grandma');
// 18 Grandma was knitting by the window when I put the sleigh bell in her lap.
S(18, (t, d) => { inLiving(); granSits(t); push([LR.x + 1.5, 6.4, LR.z + 16, LR.x, 4.4, LR.z - 2, 46], [LR.x + 1.3, 6.0, LR.z + 14.6, LR.x, 4.4, LR.z - 2, 46], t, d); });
S(18, (t, d) => { inLiving(); granSits(t * 0.3); face(gran, 'smile'); const k = sg(t, 0.05, d * 0.7); A(milo, LR.x + 0.9, LR.z + 5.6, PI, 0); face(milo, 'flat'); milo.body.rotation.x = 0.3 * k; milo.neck.rotation.x = 0.3;
  const P = LAP(); if (k < 0.98) bellIn(milo, milo.aR, armP(milo, milo.aR, 1.3, 0.4, -1.4).lerp(V3(P.x - 0.4, P.y + 1.75, P.z + 0.25), k), 0); else { bellOnLap(); reach(milo, milo.aR, wide(milo, milo.aR, V3(P.x - 0.4, P.y + 1.75, P.z + 0.25)), undefined, DOWN); }
  orb(V3(LR.x + 0.2, 3.6, LR.z + 2.4), -0.75, 0.15, 10.5, 9.8, 44, t, d); }, 'bell');
// 19 She didn't go quiet. She went white.
S(19, (t, d) => { inLiving(); granSits(0, false); bellOnLap(); face(gran, 'shock'); gran.aR.sh.rotation.set(-0.45, 0, 0.15); gran.aL.sh.rotation.set(-0.45, 0, -0.15); cu(gran, t, d, { dist: 7.6, yaw: 0.1, push: 0.6, ty: -0.4 }); });
S(19, (t, d) => { inLiving(); granSits(0, false); bellOnLap(); face(gran, 'shock'); hemi.intensity *= 0.8; gran.aR.sh.rotation.set(-0.45, 0, 0.15); gran.aL.sh.rotation.set(-0.45, 0, -0.15); cu(gran, t, d, { dist: 6.6, yaw: 0.0, push: 0.4, ty: -0.1, fov: 34 }); }, 'white');
// 20 We only wanted Christmas to last forever, dear.
S(20, (t, d) => { inLiving(); granSits(0, false); bellOnLap(); face(gran, 'sad'); gran.neck.rotation.x = 0.35; gran.aR.sh.rotation.set(-0.45, 0, 0.15); gran.aL.sh.rotation.set(-0.45, 0, -0.15); cu(gran, t, d, { dist: 6.4, yaw: -0.3, push: 0.4, ty: -0.2 }); });
// 21 Fifty years ago, the kids of this town built a trap. And on Christmas Eve, it worked.
S(21, (t, d) => { oldBarn(); const z = 7.5 + t * 3.6; runner(k1, HX - 3.0, z + 1.0, 0, t, 0, 'happy', 0); runner(k2, HX + 3.0, z - 1.0, 0, t, 1.2, 'happy', 0); push([HX + 9, 3.4, 30, HX, 5, -2, 46], [HX + 8.4, 3.4, 28.6, HX, 5, -2, 46], t, d); });
S(21, (t, d) => { oldBarn(true); push([HX + 1.2, 3.6, 15.0, HX, 4.4, 2.0, 44], [HX + 0.9, 3.8, 12.8, HX, 4.2, 2.0, 42], t, d); }, 'Christmas');
// 22 He was never angry. He just looked so very sad.
S(22, (t, d) => { inLiving(); granSits(0, false); bellOnLap(); face(gran, 'sad'); gran.neck.rotation.x = 0.4; gran.aR.sh.rotation.set(-0.45, 0, 0.15); gran.aL.sh.rotation.set(-0.45, 0, -0.15); cu(gran, t, d, { dist: 5.6, yaw: 0.3, push: 0.4, ty: -0.1 }); });
S(22, (t, d) => { inLiving(); granSits(0, false); bellOnLap(); face(gran, 'sad'); gran.neck.rotation.x = 0.45; gran.aR.sh.rotation.set(-0.45, 0, 0.15); gran.aL.sh.rotation.set(-0.45, 0, -0.15); const P = LAP(); push([P.x + 1.6, P.y + 2.8, P.z + 3.6, P.x + 0.2, P.y, P.z, 40], [P.x + 1.4, P.y + 2.6, P.z + 3.2, P.x + 0.2, P.y, P.z, 40], t, d); }, 'sad');
// 23 By morning, the cage was empty. And he never came back. Not to anyone.
S(23, (t, d) => { md('old'); barnDoors(0.35); BARN_L.intensity = 14; BSHAFT.visible = true; chainShow('cut'); push([HX + 5.0, 4.0, 1.6, HX, 3.4, -9, 46], [HX + 4.6, 3.9, 0.6, HX, 3.4, -9, 46], t, d); });
S(23, (t, d) => { md('old'); barnDoors(0.35); chainShow('cut'); shadowHalf = 40; push([HX - 6, 2.0, 34, HX, 7, -6, 46], [HX - 5.6, 2.2, 36, HX, 7, -6, 48], t, d); }, 'never');
S(23, (t, d) => { inLiving(); granSits(0, false); bellOnLap(); face(gran, 'sad'); gran.neck.rotation.x = 0.1; gran.aR.sh.rotation.set(-0.45, 0, 0.15); gran.aL.sh.rotation.set(-0.45, 0, -0.15); cu(gran, t, d, { dist: 6.6, yaw: -0.05, push: 0.4, ty: -0.1, fov: 34 }); }, 'anyone');
// 24 The grown-ups were so ashamed, they cancelled Christmas themselves.
const felled = () => { md('old'); snowy(0.5); shadowHalf = 40; xtree('felled'); [[t1, TH.x - 9.5, TH.z + 22.0, 0.35], [t2, TH.x - 4.0, TH.z + 22.5, -0.1], [mail, TH.x + 1.6, TH.z + 22.2, -0.35], [mom, TH.x - 14.6, TH.z + 21.6, 0.6]].forEach(([c, x, z, r]) => { A(c, x, z, PI + r, SW); face(c, 'sad'); c.neck.rotation.x = 0.5; }); };
S(24, (t, d) => { felled(); push([TH.x + 10, 9, TH.z + 38, TH.x - 6, 2.4, TH.z + 18, 46], [TH.x + 9, 8.4, TH.z + 36.4, TH.x - 6, 2.4, TH.z + 18, 46], t, d); });
S(24, (t, d) => { felled(); orb(V3(TH.x - 4, 3.6, TH.z + 22), PI - 0.45, 0.62, 16, 15.2, 54, t, d); }, 'cancelled');
// 25 That night, we carried the bell up Hollow Hill. Me, Zara, Dash and Mochi.
const KIDS = () => [[milo, -4.4], [zara, -0.9], [dash, 3.2], [mochi, 7.6]];
S(25, (t, d) => { hillNight(); const z = 30 - t * 1.4; KIDS().forEach(([c, dx], i) => walker(c, HX + dx * 1.3, z + Math.abs(dx) * 0.4, PI, t, i * 0.9, 'flat', 0, 5.5, 0.45)); bellIn(milo, milo.aL, armP(milo, milo.aL, 1.1, 0.75, -1.5), t * 1.5);
  push([HX + 2, 2.2, z - 11, HX, 3.6, z + 4, 52], [HX + 2, 2.0, z - 10, HX, 3.6, z + 4, 52], t, d); });
S(25, (t, d) => { hillNight(); KIDS().forEach(([c, dx], i) => { A(c, HX + dx * 1.3, 22 + Math.abs(dx) * 0.4, PI, 0); face(c, 'smile'); }); bellIn(milo, milo.aL, armP(milo, milo.aL, 1.1, 0.75, -1.5), 0);
  const k = sg(t, 0, d); push([HX + lerp(-6.4, 6.2, k), 4.4, 13.2, HX + lerp(-6.0, 6.0, k), 4.0, 22.4, 44], [HX + lerp(-6.2, 6.6, k), 4.4, 13.0, HX + lerp(-5.8, 6.4, k), 4.0, 22.4, 44], t, d); }, 'Zara');
// 26 We didn't wish for anything. We just rang it. Once each.
const hilltop = (ringer, t, armUp = 1) => { KIDS().forEach(([c, dx], i) => { A(c, HX + dx * 1.2, 24 + Math.abs(dx) * 0.3, 0, 0); face(c, 'flat'); c.neck.rotation.x = -0.25; }); const c = ringer;
  bellIn(c, c.aR, armP(c, c.aR, lerp(1.0, 1.6, armUp), 0.55, lerp(-1.4, 1.2, armUp)), t * 14 * armUp); face(c, 'happy'); };
S(26, (t, d) => { hillNight(); KIDS().forEach(([c, dx], i) => { A(c, HX + dx * 1.2, 24 + Math.abs(dx) * 0.3, 0, 0); face(c, 'flat'); c.neck.rotation.x = -0.3; }); bellIn(milo, milo.aL, armP(milo, milo.aL, 1.1, 0.75, -1.5), 0); push([HX + 1.0, 2.0, 14.0, HX, 7.0, 40, 54], [HX + 1.0, 2.0, 13.2, HX, 7.2, 40, 54], t, d); });
S(26, (t, d) => { hillNight(); hilltop(milo, t, ramp(t, 0.05, 0.35)); const h = headP(milo); push([h.x - 1.6, h.y - 1.8, h.z + 6.2, h.x + 0.2, h.y + 0.6, h.z, 44], [h.x - 1.4, h.y - 1.7, h.z + 5.6, h.x + 0.2, h.y + 0.7, h.z, 44], t, d); }, 'rang');
S(26, (t, d) => { hillNight(); const r = t < d * 0.5 ? zara : dash; hilltop(r, t, ramp(t % (d * 0.5), 0.02, 0.25)); orb(V3(HX, 4.2, 24.6), 0.12, 0.02, 12.5, 12.0, 50, t, d); }, 'Once');
// 27 Sorry about the cage, Santa!
S(27, (t, d) => { hillNight(); hilltop(mochi, t, ramp(t, 0.02, 0.3)); face(mochi, 'happy'); mochi.neck.rotation.x = -0.5; const h = headP(mochi); push([h.x - 2.4, h.y - 1.2, h.z + 5.6, h.x + 0.3, h.y + 0.5, h.z, 44], [h.x - 2.2, h.y - 1.2, h.z + 5.0, h.x + 0.3, h.y + 0.6, h.z, 44], t, d); });
S(27, (t, d) => { hillNight(); hilltop(mochi, t + 1, 1); face(mochi, 'happy'); mochi.neck.rotation.x = -0.5; push([HX - 2.0, 1.2, 17.0, HX, 18, 60, 56], [HX - 2.0, 1.2, 16.6, HX, 20, 60, 56], t, d); }, 'Santa');
// 28 In the morning, the whole town was standing on the town hall steps.
S(28, (t, d) => { md('xmorn'); shadowHalf = 50; crowd('shock'); granBack(); A(milo, TH.x - 5.2, T1Z + 0.2, PI + 0.15, T1Y); face(milo, 'shock'); A(mochi, TH.x + 5.6, T1Z + 0.2, PI - 0.15, T1Y); face(mochi, 'shock'); presOn();
  push([TH.x + 6, 15, TH.z + 42, TH.x, 3.0, TH.z + 13, 46], [TH.x + 5.4, 14, TH.z + 39, TH.x, 3.0, TH.z + 13, 46], t, d); });
// 29 There was exactly one present. Wrapped in red, with a little tag.
S(29, (t, d) => { md('xmorn'); crowd('shock'); granBack(); A(milo, TH.x - 5.2, T1Z + 0.2, PI + 0.15, T1Y); face(milo, 'shock'); A(mochi, TH.x + 5.6, T1Z + 0.2, PI - 0.15, T1Y); face(mochi, 'shock'); presOn();
  push([TH.x + 0.6, 4.8, TH.z + 15.2, PRESP.x, PRESP.y + 0.7, PRESP.z, 44], [TH.x + 0.5, 4.6, TH.z + 14.6, PRESP.x, PRESP.y + 0.7, PRESP.z, 42], t, d); });
S(29, (t, d) => { md('xmorn'); presOn(); push([PRESP.x + 0.5, PRESP.y + 1.0, PRESP.z + 2.6, PRESP.x + 0.1, PRESP.y + 0.55, PRESP.z + 0.65, 40], [PRESP.x + 0.4, PRESP.y + 0.9, PRESP.z + 2.2, PRESP.x + 0.1, PRESP.y + 0.55, PRESP.z + 0.65, 38], t, d); }, 'tag');
// 30 To June. Who built a very good trap.
S(30, (t, d) => { md('xmorn'); presOn(); const tg = wpos(PRES.userData.tag); push([tg.x + 0.08, tg.y + 0.05, tg.z + 1.35, tg.x, tg.y, tg.z, 34], [tg.x + 0.06, tg.y + 0.04, tg.z + 1.2, tg.x, tg.y, tg.z, 34], t, d); });
// 31 Grandma opened it right there in the snow. Her hands were shaking.
function granOpens(k, shake) { granAtPresent('shock'); gran.root.position.x = PRESP.x - side(gran).x * shSide(gran, gran.aR) * 0.75; gran.body.rotation.x = 0.12; gran.neck.rotation.x = 0.4; gran.neck.rotation.y = -0.25; presOn(); PRESLID.position.y = 0.95 + 0.9 * k; PRESLID.position.z = 0.5 * k; PRESLID.rotation.x = 0.25 * k;
  PRES.updateMatrixWorld(true); const c = PRESLID.localToWorld(V3(0, 0.05, 0)); const j = V3(sin(shake * 37) * 0.03, sin(shake * 29) * 0.03, 0);   // one hand lifts the lid by its middle; the other trembles at her side
  reach(gran, gran.aR, c.clone().addScaledVector(side(gran), shSide(gran, gran.aR) * 0.9).add(j), undefined, DOWN); gran.aL.sh.rotation.set(sin(shake * 31) * 0.04, 0, -0.1); gran.aL.el.rotation.set(-0.3, 0, 0); }
S(31, (t, d) => { md('xmorn'); crowd('shock'); granOpens(sg(t, 0.2, d * 0.8), t); A(milo, TH.x - 5.2, T1Z + 0.2, PI + 0.15, T1Y); face(milo, 'shock'); A(mochi, TH.x + 5.6, T1Z + 0.2, PI - 0.15, T1Y); face(mochi, 'shock'); push([TH.x - 6.0, 17.0, TH.z + 24.0, TH.x, 2.4, TH.z + 10.8, 40], [TH.x - 5.6, 16.2, TH.z + 23.0, TH.x, 2.4, TH.z + 10.8, 40], t, d); });
S(31, (t, d) => { md('xmorn'); granOpens(1, t); const c = wpos(PRESLID); push([c.x + 1.1, c.y + 2.0, c.z - 3.0, c.x + 0.7, c.y + 0.7, c.z + 0.8, 64], [c.x + 1.1, c.y + 1.9, c.z - 2.9, c.x + 0.7, c.y + 0.7, c.z + 0.8, 62], t, d); }, 'hands');
// 32 Inside was a tiny wooden cage. With its little door wide open.
function granHolds(k = 1, f = 'shock') { granAtPresent(f); gran.root.rotation.y = 0; gran.neck.rotation.x = 0.35; presOn(); PRESLID.position.set(0.0, 0.0, 1.1); PRESLID.rotation.set(PI / 2 - 0.2, 0, 0); PRESLID.position.y = 0.32;
  reach(gran, gran.aR, armP(gran, gran.aR, 2.0, 1.5, -1.3 + 0.3 * k), undefined, DOWN); const g = handW(gran, gran.aR);   // the tiny cage sits on her fist, held out for everyone to see
  TCAGE.visible = true; TCAGE.position.copy(g).add(V3(0, 0.24, 0)); TCAGE.rotation.set(0, gran.root.rotation.y + 0.5, 0); TCAGE.scale.setScalar(1); gran.aL.sh.rotation.set(-0.3, 0, -0.15); }
S(32, (t, d) => { md('xmorn'); crowd('shock'); granHolds(ramp(t, 0.1, 0.6)); A(milo, TH.x - 5.2, T1Z + 0.2, PI + 0.15, T1Y); face(milo, 'shock'); A(mochi, TH.x + 5.6, T1Z + 0.2, PI - 0.15, T1Y); face(mochi, 'happy');
  const h = headP(gran); push([h.x - 1.4, h.y + 0.2, h.z + 6.8, h.x, h.y - 0.9, h.z, 44], [h.x - 1.2, h.y + 0.1, h.z + 6.2, h.x, h.y - 0.9, h.z, 44], t, d); });
S(32, (t, d) => { md('xmorn'); granHolds(1); const P = TCAGE.position; push([P.x - 0.4, P.y + 1.0, P.z + 2.6, P.x, P.y + 0.4, P.z, 38], [P.x - 0.35, P.y + 0.9, P.z + 2.3, P.x, P.y + 0.4, P.z, 38], t, d); }, 'little');
// 33 She laughed so hard she cried. And then everyone did.
S(33, (t, d) => { md('xmorn'); crowd('shock'); granHolds(1, 'happy'); gran.neck.rotation.x = -0.15 + sin(t * 14) * 0.06; gran.body.rotation.x = -0.05 + sin(t * 14) * 0.02; A(milo, TH.x - 5.2, T1Z + 0.2, PI + 0.15, T1Y); face(milo, 'happy'); A(mochi, TH.x + 5.6, T1Z + 0.2, PI - 0.15, T1Y); face(mochi, 'happy');
  const h = headP(gran); push([h.x + 1.2, h.y + 0.1, h.z + 6.0, h.x, h.y - 0.4, h.z, 40], [h.x + 1.0, h.y, h.z + 5.4, h.x, h.y - 0.4, h.z, 40], t, d); });
S(33, (t, d) => { md('xmorn'); crowd('happy', t, 1); granHolds(1, 'happy'); gran.neck.rotation.x = -0.15 + sin(t * 14) * 0.06; A(milo, TH.x - 5.2, T1Z + 0.2, PI + 0.15, T1Y); face(milo, 'happy'); A(mochi, TH.x + 5.6, T1Z + 0.2, PI - 0.15, T1Y); face(mochi, 'happy');
  push([TH.x - 9, 7.6, TH.z + 30, TH.x, 3.6, TH.z + 13, 50], [TH.x - 8.4, 7.2, TH.z + 28.6, TH.x, 3.6, TH.z + 13, 50], t, d); }, 'everyone');
// 34 Christmas came back that year. And now, every Christmas Eve, we leave the barn doors wide open. Just in case.
S(34, (t, d) => { md('snownight'); nightOn = true; snowy(0.8); xlights(true); xtree('up'); shadowHalf = 70; push([TH.x + 12, 7.5, 3.5, TH.x - 2, 5, TH.z + 8, 50], [TH.x + 10.6, 7.0, 2.4, TH.x - 2, 5, TH.z + 8, 50], t, d); });
S(34, (t, d) => { hillNight(); barnDoors(1); chainShow('cut'); LANTM.emissiveIntensity = 1.6; BARN_L.intensity = 40; CAGE.userData.bulbs.forEach(m => { m.emissiveIntensity = 1.4; }); push([HX + 3, 3.6, 16, HX, 4.0, -6, 44], [HX + 3.6, 3.8, 19, HX, 4.0, -6, 46], t, d); }, 'every');
S(34, (t, d) => { hillNight(); barnDoors(1); chainShow('cut'); LANTM.emissiveIntensity = 1.6; BARN_L.intensity = 40; CAGE.userData.bulbs.forEach(m => { m.emissiveIntensity = 1.4; }); push([HX + 14, 6, 52, HX, 5, -4, 46], [HX + 20, 9, 70, HX, 5, -4, 46], t, d + 1.5); }, 'Just');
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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom, pell: () => t1 }, MILO_TALKS = new Set(), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', mom: 'talk', milo: 'talk', mailman: 'talk', pell: 'talk', mochi: 'happy' };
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
  inDoor.rotation.y = 0; oreset(); rainOn = false; snowSp = 0; snowClip = null; FCONE.visible = true;
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull(); if (nightOn) { NFILL.position.copy(camera.position).add(V3(0, 4, 0)); NFILL.intensity = 22; NFILL.color.set('#a9bcff'); } nightOn = false;
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(rainOn, t); setSnow(snowSp > 0, t, snowSp, snowClip); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.__ev = (s) => eval(s);
window.renderAt(0);
window.__ready = true;
