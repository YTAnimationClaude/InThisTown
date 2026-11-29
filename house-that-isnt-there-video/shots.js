// ====================== THE HOUSE THAT ISN'T THERE: shots cut on the narration's word timings ======================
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
// ---------- the mailbox: door knob and flag, and somebody working them with the right hand ----------
const knobHand = (k) => { MB.updateMatrixWorld(true); const a = 1.62 * k, ax = V3(1, 0, 0); const p = V3(0, 1.22, 0.14).applyAxisAngle(ax, a).add(MBD.position).applyMatrix4(MB.matrixWorld); return p.add(V3(0, 0, 0.55).applyAxisAngle(ax, a)); };
const BOXIN = V3(MBX, 3.97, MBZ + 1.75), BOXOUT = V3(MBX + 0.35, 4.95, MBZ + 2.25), BOXFRONT = V3(MBX + 0.2, 4.4, MBZ + 2.5);
// the hand holds the door by its top edge (from above when shut, at the far lip when open)
// the hand meets the door's top lip: in front of it when shut (a flick opens it), beyond the lip when it is open (lifting it shut)
const doorPt = (k, v) => { MB.updateMatrixWorld(true); return v.clone().applyAxisAngle(V3(1, 0, 0), 1.62 * k).add(MBD.position).applyMatrix4(MB.matrixWorld); };
const tipFront = () => doorPt(0, V3(0, 1.75, 0.85)), tipBeyond = (k) => doorPt(k, V3(0, 2.05, 0.45)), overLip = () => doorPt(1, V3(0, 2.2, -1.0));
const flagHand = (k) => mbFlagTip(k).add(V3(0.68, 0, 0));
// ev: { open, act, close, put: envelope going in, take: envelope coming out, flag: [t0, t1] (raised by Zara), flagUp }
function boxAct(c, T, ev) { A(c, MBX + 2.0, -9.2, PI + 0.5, SW); const arm = c.aR; const rest = handW(c, arm); const o = ev.open, a = ev.act, cl = ev.close ?? 1e9;
  let kd = 0, tg = null;
  if (T < o - 0.45) tg = null;
  else if (T < o) tg = rest.clone().lerp(tipFront(), sg(T, o - 0.45, o));
  else if (T < a) { kd = sg(T, o + 0.2, o + 0.6); const m = Math.max(o + 0.62, a - 0.32); tg = tipFront().lerp(BOXOUT, sg(T, o, o + 0.25)).lerp(BOXFRONT, sg(T, o + 0.62, m)).lerp(BOXIN, sg(T, m, a)); }
  else if (T < a + 0.3) { kd = 1; tg = BOXIN.clone(); }
  else if (T < cl) { kd = 1; const m = Math.max(a + 0.6, cl - 0.22); tg = BOXIN.clone().lerp(BOXFRONT, sg(T, a + 0.3, a + 0.45)).lerp(BOXOUT, sg(T, a + 0.45, a + 0.58)).lerp(overLip(), sg(T, a + 0.58, m)).lerp(tipBeyond(1), sg(T, m, cl)); }
  else if (T < cl + 0.5) { kd = 1 - 0.65 * sg(T, cl, cl + 0.5); tg = tipBeyond(kd); }
  else { kd = 0.35 * (1 - sg(T, cl + 0.5, cl + 0.7)); tg = tipBeyond(0.35).lerp(rest, sg(T, cl + 0.5, cl + 0.95)); }
  mbox(kd, ev.flag ? sg(T, ev.flag[0], ev.flag[1]) : (ev.flagUp ? 1 : 0));
  if (tg) reach(c, arm, tg);
  const hand = handW(c, arm), env = ev.put || ev.take;
  if (ev.put) { if (T < a + 0.15) holdAt(env, hand, T < o ? V3(0, -1, 0) : V3(0, 0, -1), T < o ? side(c) : V3(0, 1, 0)); else (ev.inside || INL).visible = true; }
  if (ev.take) { if (T < a + 0.1) (ev.inside || INL).visible = true; else { const k = sg(T, a + 0.3, a + 0.7); holdAt(env, hand, V3(0, 0, -1).lerp(side(c).negate(), k), V3(0, 1, 0).lerp(V3(0.2, 0.25, 1), k)); } }
  return hand; }
// Zara, standing on the grass beside the box, puts the little flag up by hand
function zaraFlag(T, f0, f1) { A(zara, -0.55, -13.75, -PI / 2, 0.08); const rest = handW(zara, zara.aR), kf = Math.min(0.75, sg(T, f0, f1));
  const tg = T < f0 - 0.4 ? null : T < f0 ? rest.lerp(flagHand(0), sg(T, f0 - 0.4, f0)) : T < f1 ? flagHand(kf) : flagHand(0.75).lerp(rest, sg(T, f1, f1 + 0.4)); if (tg) reach(zara, zara.aR, tg); face(zara, 'happy'); zara.neck.rotation.y = -0.12; zara.neck.rotation.x = -0.12; }
// ---------- moods and lighting helpers ----------
let nightOn = false; const night = () => { md('night'); nightOn = true; };
const dayAt = () => md('day');
function sunDawn() { md('dawn'); SUNR.visible = true; }
// ---------- the kids behind the hedge across the street (Milo's front yard, south side, facing the lot) ----------
const HZ = 14.0, HKX = { dash: 3.2, milo: 7.6, zara: 11.9 };
function hedgeKids(fz = 'smile', fm = 'smile', fd = 'smile', zaraIn = true) { A(dash, HKX.dash, HZ, PI, 0); A(milo, HKX.milo, HZ, PI, 0); if (zaraIn) A(zara, HKX.zara, HZ + 1.25, PI - 0.12, 0); face(dash, fd); face(milo, fm); face(zara, fz); }
function torchOn(c = milo, aim = 0) { c.aR.sh.rotation.set(-1.52 + aim * 0.06, 0, 0.12 + aim); c.aR.el.rotation.set(-0.05, 0, 0); holdTorch(c, c.aR); }
const zaraSleeps = () => { face(zara, 'sleep'); zara.root.rotation.z = -0.14; zara.body.rotation.z = -0.3; zara.neck.rotation.z = -0.3; zara.aR.sh.rotation.set(0.3, 0, 0.1); zara.aL.sh.rotation.set(0.05, 0, -0.25); };
const behind = (t, d, a = [9.4, 5.6, 20.5, 0, 3.4, -14, 46], b = [9.2, 5.5, 19.6, 0, 3.4, -14, 46]) => push(a, b, t, d);         // over the kids' shoulders, across the street to the lot
const fromLot = (t, d) => push([7.0, 5.0, -6.0, 7.3, 4.3, 12, 50], [7.0, 5.0, -5.0, 7.3, 4.3, 12, 50], t, d);   // from the lot, back at the three heads over the hedge
function watchCam(t, d) { const p = wpos(WTIME[0].parent.children[1]); const n = V3(0, 0, 1).transformDirection(WTIME[0].parent.matrixWorld); const D = 2.2 - 0.2 * sm(t / d); cam([p.x + n.x * D + 0.2, p.y + n.y * D, p.z + n.z * D, p.x, p.y, p.z, 34]); }
function liftWatch(c = milo) { c.aR.sh.rotation.set(-1.25, 0, 0.55); c.aR.el.rotation.set(-0.78, 0, 0); }
// ---------- the street in the morning ----------
const MAILX = (t, x0, v = 2.2) => x0 + t * v;
function mailWalks(x, t, z = -7.6, ry = -PI / 2, f = 'smile') { A(mail, x, z, ry, SW); walkP(mail, t, 4.6, 0.34); face(mail, f); const h = handW(mail, mail.aR); holdAt(ENV_TOWN, h, V3(0, -1, 0), side(mail)); return mail; }

// ======================================================================================================
// 0 In this town, the mailman delivers to a house that isn't there.
S(0, (t, d) => { dayAt(); shadowHalf = 40; const x = MAILX(t, 24); mailWalks(x, t, -7.6, -PI / 2); push([x - 7.6, 2.8, -1.6, x + 0.5, 4.2, -9, 44], [x - 7.2, 2.9, -1.8, x + 0.5, 4.2, -9, 44], t, d); });
S(0, (t, d) => { dayAt(); shadowHalf = 50; push([3.4, 5.2, 7.0, -2.6, 3.2, -18, 50], [3.0, 5.0, 5.4, -2.6, 3.2, -18, 50], t, d); }, 'house');
// 1 Number Thirteen, on our street. No house. No fence. Just an empty lot of grass, and one little mailbox, standing all by itself.
S(1, (t, d) => { dayAt(); push([MBX + 1.6, 4.0, -6.4, MBX, 3.9, MBZ, 34], [MBX + 1.2, 4.0, -7.4, MBX, 3.9, MBZ, 32], t, d, eo); });
S(1, (t, d) => { dayAt(); shadowHalf = 70; push([6, 19, 6, -6, 0, -22, 56], [6.5, 20, 7, -6, 0, -22, 56], t, d); }, 'No');
S(1, (t, d) => { dayAt(); shadowHalf = 40; push([10.5, 1.2, -27, -6, 3.0, -10.5, 50], [10.3, 1.4, -24.5, -6, 3.0, -10.5, 50], t, d); }, 'Just');
S(1, (t, d) => { dayAt(); push([MBX + 4.4, 1.6, -4.6, MBX, 4.4, MBZ, 40], [MBX + 4.8, 1.8, -5.6, MBX, 4.4, MBZ, 44], t, d); }, 'mailbox');
// 2 Every morning, the mailman opens it, puts in one letter, and closes it again. Very gently. Like somebody might be sleeping.
const EV2 = { open: WT(2, 'opens'), act: WT(2, 'letter') - 0.05, close: WT(2, 'closes') + 0.35, put: ENV_TOWN };
S(2, (t, d) => { dayAt(); shadowHalf = 40; const T = _T; if (T < EV2.open - 0.6) { const x = lerp(8, MBX + 2.0, sg(T, LN[2].start - 0.1, EV2.open - 0.6)); mailWalks(x, t, lerp(-7.6, -9.2, sg(T, LN[2].start, EV2.open - 0.6)), lerp(-PI / 2, -PI + 0.5, sg(T, EV2.open - 1.1, EV2.open - 0.6))); } else boxAct(mail, T, EV2); face(mail, 'smile');
  push([MBX + 10, 6.5, 3.5, MBX + 1, 3.5, -10.5, 46], [MBX + 9.4, 6.3, 2.6, MBX + 1, 3.5, -10.5, 46], t, d); });
S(2, (t, d) => { dayAt(); boxAct(mail, _T, EV2); face(mail, 'smile'); push([MBX - 3.6, 5.3, -6.2, MBX + 0.1, 3.8, -10.8, 36], [MBX - 3.3, 5.2, -6.6, MBX + 0.1, 3.8, -10.8, 34], t, d, eo); }, 'puts');
S(2, (t, d) => { dayAt(); boxAct(mail, _T, EV2); face(mail, 'smile'); mail.body.rotation.x = 0.06; push([MBX + 7.2, 5.4, -17.4, MBX + 0.6, 3.9, -9.8, 42], [MBX + 6.6, 5.3, -16.8, MBX + 0.6, 3.9, -9.8, 42], t, d); }, 'closes');
S(2, (t, d) => { dayAt(); boxAct(mail, _T, EV2); face(mail, 'smile'); mail.neck.rotation.x = 0.18; mail.neck.rotation.z = -0.12; mail.body.rotation.x = 0.06; push([MBX + 1.2, 4.9, -19.5, MBX + 1.4, 4.2, -9.4, 44], [MBX + 1.1, 4.9, -18.3, MBX + 1.4, 4.2, -9.4, 42], t, d); }, 'Like');
// 3 Morning, Thirteen. Lovely weather.
S(3, (t, d) => { dayAt(); boxAct(mail, _T, EV2); face(mail, 'smile'); mail.neck.rotation.x = 0.1; const h = headP(mail); push([h.x - 1.8, h.y + 0.2, h.z - 7.2, h.x, h.y - 0.1, h.z, 36], [h.x - 1.6, h.y + 0.15, h.z - 6.4, h.x, h.y - 0.1, h.z, 36], t, d); });
// 4 And by the next morning, the letter is always gone.
S(4, (t, d) => { sunDawn(); shadowHalf = 50; push([7.5, 3.2, -1.5, -3, 3.8, -16, 46], [7.0, 3.3, -2.6, -3, 3.8, -16, 46], t, d); });
S(4, (t, d) => { dayAt(); const T = _T; boxAct(mail, T, { open: WT(4, 'morning') - 0.1, act: 999 }); face(mail, 'shock'); mail.neck.rotation.x = 0.25; push([MBX - 1.4, 4.6, -7.0, MBX, 3.5, -11.4, 32], [MBX - 1.3, 4.5, -7.5, MBX, 3.5, -11.4, 30], t, d); }, 'letter');
// 5 I asked Mom who lives there.
const askMom = (t) => { A(mom, 411.2, -3.6, -PI / 2 + 0.45, 0); face(mom, 'smile'); A(milo, 405.8, -3.6, PI / 2 - 0.45, 0); face(milo, 'smile'); milo.aR.sh.rotation.set(-1.45, 0, 0.15); milo.air = Math.abs(sin(t * 7)) * 0.12; };
S(5, (t, d) => { md('inday'); SUN1.visible = true; askMom(t); push([408.5, 6.0, 9.6, 408.5, 4.2, -3.6, 56], [408.5, 5.9, 8.8, 408.5, 4.2, -3.6, 56], t, d); });
// 6 Nobody, sweetie. We just write to Number Thirteen. We always have.
S(6, (t, d) => { md('inday'); SUN1.visible = true; askMom(0); cu(mom, t, d, { dist: 7.2, yaw: 0.25, push: 0.5 }); });
S(6, (t, d) => { md('inday'); SUN1.visible = true; askMom(0); const k = ramp(t, 0.05, 0.4); reach(mom, mom.aL, wpos(mom.neck).add(fwd(mom).multiplyScalar(lerp(0.9, 1.75, k))).add(side(mom).multiplyScalar(-1.65)).add(V3(0, lerp(-1.7, -0.95, k), 0))); holdBelow(ENV_MOM, handW(mom, mom.aL).add(side(mom).multiplyScalar(0.64)), side(mom), fwd(mom));
  const p = ENV_MOM.position, f = fwd(mom); push([p.x + f.x * 4.4, p.y + 0.6, p.z + f.z * 4.4, p.x, p.y + 0.45, p.z, 40], [p.x + f.x * 3.9, p.y + 0.6, p.z + f.z * 3.9, p.x, p.y + 0.45, p.z, 40], t, d); }, 'write');
// 7 Grandma said the same thing. Except she winked.
function granKnits(t) { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.75 + sin(t * 10) * 0.05; gran.aL.el.rotation.x = -0.75 - sin(t * 10) * 0.05; face(gran, 'smile'); gran.neck.rotation.x = 0.1; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }
const tellGran = (t) => { granKnits(t); A(milo, 395.0, 5.0, -1.15, 0); face(milo, 'smile'); milo.aL.sh.rotation.set(-1.3, 0, -0.9); };
S(7, (t, d) => { md('inday'); SUN1.visible = true; tellGran(t); push([392.6, 5.6, 15.0, 392.0, 4.0, 3.4, 56], [392.4, 5.4, 14.0, 392.0, 4.0, 3.4, 56], t, d); });
S(7, (t, d) => { md('inday'); SUN1.visible = true; tellGran(t); gran.neck.rotation.x = -0.05; gran.neck.rotation.z = 0.1; if (_T > WT(7, 'winked') - 0.05 && _T < WT(7, 'winked') + 0.75) face(gran, 'wink'); cu(gran, t, d, { dist: 6.8, yaw: 0.35, push: 0.4 }); }, 'Except');
// 8 And mind your manners on that grass, dear.
S(8, (t, d) => { md('inday'); SUN1.visible = true; tellGran(t); gran.neck.rotation.x = -0.05; gran.aR.sh.rotation.set(-1.0, 0, 0.1); gran.aR.el.rotation.x = -0.6 + sin(t * 9) * 0.12; KNIT.userData.n[0].visible = false; cu(gran, t, d, { dist: 6.4, yaw: 0.2, push: 0.3, ty: -0.2 }); });
// 9 So Zara, Dash and I decided to find out. On Friday night, we hid behind the hedge across the street, with a flashlight and a lot of snacks.
const plotters = (t) => { A(zara, 3.0, -9.6, -PI / 2 - 0.3, SW); A(milo, 5.4, -7.7, -PI / 2, SW); A(dash, 7.8, -9.4, -PI / 2 + 0.3, SW); face(zara, 'flat'); face(milo, 'flat'); face(dash, 'smile'); milo.aR.sh.rotation.set(-1.5, 0, 0.1); zara.neck.rotation.y = 0.25; dash.neck.rotation.y = -0.3; };
S(9, (t, d) => { dayAt(); shadowHalf = 40; plotters(t); push([-5.0, 7.0, -21.0, 5.2, 3.8, -8.4, 44], [-4.7, 7.0, -20.5, 5.2, 3.8, -8.4, 44], t, d); });
S(9, (t, d) => { night(); shadowHalf = 60; mbox(0, 0); push([20, 16, 26, -1, 3, -14, 50], [18, 15, 24, -1, 3, -14, 50], t, d); }, 'Friday');
S(9, (t, d) => { night(); hedgeKids('smile', 'smile', 'smile'); for (const c of [zara, milo, dash]) c.neck.rotation.y = sin(t * 1.4 + c.o.name.length) * 0.25; fromLot(t, d); }, 'hid');
S(9, (t, d) => { night(); hedgeKids('happy', 'happy', 'smile'); const k = ramp(t, 0.05, 0.35); milo.aR.sh.rotation.set(lerp(-0.6, -1.52, k), 0, 0.12); milo.aR.el.rotation.set(-0.05, 0, 0); holdTorch(milo, milo.aR, t > 0.25); push([9.0, 7.6, 15.6, 6.4, 4.0, 8.5, 46], [9.0, 7.5, 15.4, 6.4, 4.0, 8.5, 46], t, d); }, 'flashlight');
S(9, (t, d) => { night(); hedgeKids('smile', 'smile', 'happy'); SNACKS.visible = true; for (const l of [dash.aR, dash.aL]) { l.sh.rotation.set(-0.55, 0, 0); l.el.rotation.set(-0.78, 0, 0); } cu(dash, t, d, { dist: 9.0, yaw: 0.35, ty: -1.0, up: -0.4, push: 0.6, fov: 40 }); }, 'snacks');
// 10 It's a raccoon. Raccoons can open anything. I read about it.
S(10, (t, d) => { night(); hedgeKids('talk', 'smile', 'smile'); zara.neck.rotation.y = 0.25; cu(zara, t, d, { dist: 6.6, yaw: -0.35, push: 0.4 }); });
// 11 Or a ghost. A ghost who's really into mail.
S(11, (t, d) => { night(); hedgeKids('flat', 'smile', 'smile'); dash.neck.rotation.y = -0.3; for (const l of [dash.aR, dash.aL]) { l.sh.rotation.set(-1.68 + sin(t * 9 + (l === dash.aR ? 0 : 1)) * 0.1, 0, 0); l.el.rotation.set(0, 0, 0); } cu(dash, t, d, { dist: 7.4, yaw: 0.3, push: 0.4 }); });
// 12 Ten o'clock. Eleven. Dash ate all the snacks. Zara fell asleep on my shoulder.
S(12, (t, d) => { night(); hedgeKids('flat', 'flat', 'smile'); liftWatch(); watchTime(_T < WT(12, 'Eleven') - 0.05 ? 0 : 1); watchCam(t, d); });
S(12, (t, d) => { night(); hedgeKids('flat', 'flat', 'happy'); WRAPS.visible = true; WRAPS.position.set(HKX.dash + 0.2, 0, HZ + 2.2); const s = sin(t * 14); dash.aR.sh.rotation.set(-2.35, 0, 0.15); dash.aR.el.rotation.set(-0.3, 0, 0); const h = handW(dash, dash.aR); CHIP.visible = true; CHIP.position.copy(h).add(V3(0, 0.55 + s * 0.06, 0)); CHIP.rotation.set(PI, PI + 0.2, s * 0.15); dash.neck.rotation.x = -0.35;
  CRUMBS.forEach((c, i) => { const u = ((t * 1.6 + i / 10) % 1); c.visible = true; c.position.set(h.x + (i % 3 - 1) * 0.15, h.y - 0.1 - u * 3.6, h.z - 0.3 + (i % 2) * 0.2); }); cu(dash, t, d, { dist: 9.6, yaw: 0.5, ty: -0.2, up: 0.6, push: 0.5, fov: 40 }); }, 'Dash');
S(12, (t, d) => { night(); hedgeKids('sleep', 'flat', 'smile'); zaraSleeps(); push([9.4, 5.2, 1.0, 9.3, 4.6, 13.6, 38], [9.4, 5.1, 1.8, 9.3, 4.6, 13.6, 38], t, d); }, 'Zara');
// 13 Then, at exactly midnight, the little red flag on the mailbox went up. All by itself.
const T13 = WT(13, 'went'), flagUp = (T) => sg(T, T13, T13 + 0.75);
S(13, (t, d) => { night(); hedgeKids('sleep', 'flat', 'smile'); zaraSleeps(); liftWatch(); watchTime(t < 0.35 ? 1 : 2); watchCam(t, d); });
S(13, (t, d) => { night(); mbox(0, flagUp(_T)); MBSPOT.intensity = 260; push([MBX + 4.6, 4.6, -6.5, MBX + 0.2, 3.9, MBZ - 0.4, 34], [MBX + 4.2, 4.5, -7.0, MBX + 0.2, 3.95, MBZ - 0.4, 32], t, d); }, 'little');
S(13, (t, d) => { night(); hedgeKids('shock', 'shock', 'shock'); zara.neck.rotation.x = 0.05; mbox(0, 1); torchOn(milo, -0.02); fromLot(t, d); }, 'All');
// 14 There was no wind. There was no raccoon.
S(14, (t, d) => { night(); shadowHalf = 50; mbox(0, 1); MBSPOT.intensity = 220; push([-14, 3.4, -4, 2, 4, -22, 46], [-13.4, 3.4, -4.6, 2, 4, -22, 46], t, d); });
S(14, (t, d) => { night(); hedgeKids('shock', 'shock', 'shock'); mbox(0, 1); torchOn(milo, -0.32 + 0.42 * sm(t / d)); push([11.6, 9.6, 19.5, 0, 1.5, -16, 50], [11.4, 9.5, 18.8, 0, 1.5, -16, 50], t, d); }, 'There', 1);
// 15 Okay. I'm going home now. Bye.
S(15, (t, d) => { night(); hedgeKids('shock', 'shock', 'shock'); mbox(0, 1); dash.neck.rotation.y = -0.4 * ramp(t, 0.4, 0.3); dash.root.rotation.y = PI - 0.25 * ramp(t, 0.6, 0.4); cu(dash, t, d, { dist: 7, yaw: 0.25, push: 0.4 }); });
// 16 Nobody went home. We just stared, until the sun came up, and the mailman came whistling down the street.
S(16, (t, d) => { night(); hedgeKids('flat', 'flat', 'flat'); mbox(0, 1); torchOn(milo, 0); fromLot(t, d); });
S(16, (t, d) => { sunDawn(); hedgeKids('flat', 'flat', 'flat'); mbox(0, 1); push([11.0, 8.6, 22.5, 0, 3.4, -16, 50], [10.8, 8.4, 21.6, 0, 3.4, -16, 50], t, d); }, 'sun');
S(16, (t, d) => { sunDawn(); shadowHalf = 40; mbox(0, 1); const x = MAILX(t, -14, 2.3); mailWalks(x, t, -7.6, PI / 2, 'whistle'); push([x + 9, 3.2, -3.2, x - 1, 4.6, -9, 42], [x + 8.4, 3.3, -3.5, x - 1, 4.6, -9, 42], t, d); }, 'mailman');
// 17 He opened the box, took out a letter, and put it in his satchel.
const EV17 = { open: WT(17, 'opened') + 0.05, act: WT(17, 'took') + 0.12, take: ENV_OUT, inside: INNEW, flagUp: true };
function satchelPut(T, t0) { const c = mail; const k = sg(T, t0, t0 + 0.55); const S0 = c.body.localToWorld(V3(1.05, 2.1 - 0.4 * k, 1.6 - 0.2 * k)); reach(c, c.aR, S0); const h = handW(c, c.aR); const env = ENV_OUT;
  if (T < t0 + 0.5) holdAt(env, h, V3(0, -1, 0), fwd(c), 1.3, 0.3); else { const y = 1.15 - 0.7 * sg(T, t0 + 0.5, t0 + 0.8); holdAt(env, c.body.localToWorld(V3(0.47, y + 0.35, 0.8)), V3(0, -1, 0), fwd(c), 1.3, 0); if (T > t0 + 0.8) env.visible = false; } }
S(17, (t, d) => { sunDawn(); boxAct(mail, _T, EV17); face(mail, 'whistle'); push([MBX - 4.6, 5.2, -19.0, MBX + 1.0, 3.9, -9.6, 44], [MBX - 4.2, 5.1, -18.2, MBX + 1.0, 3.9, -9.6, 44], t, d); });
S(17, (t, d) => { sunDawn(); boxAct(mail, _T, EV17); face(mail, 'smile'); const p = handW(mail, mail.aR); push([p.x - 2.4, p.y + 1.0, p.z + 1.8, p.x - 0.2, p.y, p.z - 0.3, 36], [p.x - 2.2, p.y + 0.9, p.z + 1.6, p.x - 0.2, p.y, p.z - 0.3, 36], t, d); }, 'took');
S(17, (t, d) => { sunDawn(); A(mail, MBX + 2.0, -8.6, 0.35, SW); mbox(0, 1); face(mail, 'smile'); mail.neck.rotation.x = 0.25; satchelPut(_T, WT(17, 'put')); const c = mail.body.localToWorld(V3(0.47, 0.9, 0.8)), f = fwd(mail); push([c.x + f.x * 4.6 + 0.8, c.y + 1.6, c.z + f.z * 4.6, c.x, c.y + 0.5, c.z, 40], [c.x + f.x * 4.2 + 0.8, c.y + 1.5, c.z + f.z * 4.2, c.x, c.y + 0.5, c.z, 40], t, d); }, 'put');
// 18 Outgoing mail. Thirteen writes back every Saturday.
const meetMail = (t) => { A(mail, -1.2, -8.6, PI / 2 - 0.2, SW); face(mail, 'smile'); A(milo, 3.6, -8.4, -PI / 2, SW); A(zara, 6.2, -12.2, -PI / 2 + 0.55, 0.08); A(dash, 6.6, -4.6, -PI / 2 - 0.55, 0.12); face(milo, 'shock'); face(zara, 'flat'); face(dash, 'flat'); mbox(0, 1); };
S(18, (t, d) => { sunDawn(); meetMail(t); cu(mail, t, d, { dist: 7.4, yaw: -0.35, push: 0.5 }); });
S(18, (t, d) => { sunDawn(); shadowHalf = 40; meetMail(t); mail.aL.sh.rotation.set(-1.25, 0, -0.35); mail.aL.el.rotation.set(-0.3, 0, 0); push([2.6, 12.5, 9.5, 2.8, 2.6, -8.4, 58], [2.6, 12.0, 8.8, 2.8, 2.6, -8.4, 58], t, d); }, 'Thirteen');
// 19 Writes back? To who?
S(19, (t, d) => { sunDawn(); meetMail(t); milo.neck.rotation.z = 0.12 * ramp(t, 0.5, 0.3); cu(milo, t, d, { dist: 7, yaw: 0.3, push: 0.4 }); });
// 20 To the town, son. Who else?
S(20, (t, d) => { sunDawn(); meetMail(t); face(milo, 'flat'); mail.aL.sh.rotation.set(0, 0, -0.9 * ramp(t, 0.1, 0.35)); mail.aL.el.rotation.set(-0.3 * ramp(t, 0.1, 0.35), 0, 0); cu(mail, t, d, { dist: 6.8, yaw: -0.25, push: 0.4 }); });
// 21 He tipped his cap and walked on, like that was a perfectly normal thing to say.
S(21, (t, d) => { sunDawn(); meetMail(t); face(milo, 'flat'); const k = pulse(t, 0.05, 0.9); const h = wpos(mail.neck); const tip = h.clone().add(V3(0, 1.0, 0)).add(fwd(mail).multiplyScalar(1.6)).add(side(mail).multiplyScalar(1.25)); const rest = handW(mail, mail.aR); reach(mail, mail.aR, rest.lerp(tip, Math.min(1, k * 1.5))); mail.neck.rotation.x = 0.15 * k;
  cu(mail, t, d, { dist: 7.6, yaw: -0.4, push: 0.4, ty: 0.2 }); });
S(21, (t, d) => { sunDawn(); shadowHalf = 50; meetMail(t); const x = -1.6 - t * 2.3; A(mail, x, -7.8, -PI / 2, SW); walkP(mail, t, 4.6, 0.34); face(mail, 'whistle'); for (const c of [milo, zara, dash]) face(c, 'flat'); zara.neck.rotation.y = 0.3;
  push([3, 5.5, 3, -6, 3.6, -8, 48], [2.6, 5.5, 2.6, -6, 3.6, -8, 48], t, d); }, 'walked');
// 22 That afternoon, we wrote our own letter. Zara did the spelling. Dash did the drawing. I did the question.
const writing = (t) => { A(zara, TBX - 2.2, TBZ + 2.85, PI, 0); A(dash, TBX + 3.2, TBZ + 2.85, PI, 0); A(milo, TBX + 5.6, TBZ - 0.2, -PI / 2, 0); face(zara, 'smile'); face(dash, 'happy'); face(milo, 'flat'); KIDP.visible = true;
  const zt = V3(TBX - 0.55 + sin(t * 7) * 0.18, TBY + 0.02, TBZ - 0.6 + Math.floor(t * 1.2 % 2) * 0.35); reach(zara, zara.aL, zt.clone().add(V3(0.2, 0.85, 0.45)), undefined, [0.1, -1, 0]); stick(PENCILO, zt, handW(zara, zara.aL).add(V3(0.0, 0.25, 0.1)));
  const dt = V3(TBX + 0.95 + sin(t * 5) * 0.2, TBY + 0.02, TBZ + 0.75 + cos(t * 5) * 0.15); reach(dash, dash.aR, dt.clone().add(V3(-0.1, 0.85, 0.45)), undefined, [0.1, -1, 0]); stick(CRAYON, dt, handW(dash, dash.aR).add(V3(0.0, 0.2, 0.1)));
  for (const c of [zara, dash]) { c.neck.rotation.x = 0.3; c.body.rotation.x = 0.1; } milo.neck.rotation.x = -0.25; milo.neck.rotation.z = 0.12 * sin(t * 2); };
S(22, (t, d) => { md('inday'); SUN1.visible = true; writing(t); push([TBX + 3.0, 11.6, TBZ - 9.6, TBX + 3.0, 2.6, TBZ + 1.2, 60], [TBX + 3.0, 11.3, TBZ - 9.3, TBX + 3.0, 2.6, TBZ + 1.2, 60], t, d); });
S(22, (t, d) => { md('inday'); SUN1.visible = true; writing(t); cu(zara, t, d, { dist: 6.6, yaw: 0.2, ty: -0.9, up: 0.6, push: 0.4 }); }, 'Zara');
S(22, (t, d) => { md('inday'); SUN1.visible = true; writing(t); push([TBX + 1.0, TBY + 3.5, TBZ + 1.9, TBX + 0.2, TBY, TBZ + 0.4, 40], [TBX + 0.9, TBY + 3.2, TBZ + 1.8, TBX + 0.2, TBY, TBZ + 0.4, 40], t, d); }, 'Dash');
S(22, (t, d) => { md('inday'); SUN1.visible = true; writing(t); milo.aR.sh.rotation.set(-0.9, 0, 0.1); milo.aR.el.rotation.set(-0.7, 0, 0); const h = handW(milo, milo.aR); stick(PENCILO, h.clone().add(V3(0, 0.95, 0)), h.clone().add(V3(0, -0.25, 0))); cu(milo, t, d, { dist: 6.6, yaw: -0.3, push: 0.5 }); }, 'I');
// 23 Dear Number Thirteen. Who are you?
S(23, (t, d) => { md('inday'); SUN1.visible = true; KIDP.visible = true; push([TBX + 0.2, TBY + 4.6, TBZ + 0.5, TBX + 0.2, TBY, TBZ + 0.05, 40], [TBX + 0.2, TBY + 4.3, TBZ + 0.45, TBX + 0.2, TBY, TBZ + 0.05, 40], t, d); });
// 24 We put it in the box, and we put the flag up. Then we ran.
const EV24 = { open: LN[24].start - 0.5, act: WT(24, 'box') + 0.05, close: WT(24, 'box') + 0.45, put: ENV_KIDS, inside: INL, flag: [WT(24, 'flag') + 0.05, WT(24, 'flag') + 0.55] };
const pals = () => { zaraFlag(_T, EV24.flag[0], EV24.flag[1]); A(dash, MBX + 3.4, -5.0, PI + 0.25, 0.12); face(dash, 'smile'); };
S(24, (t, d) => { md('aft'); boxAct(milo, _T, EV24); face(milo, 'flat'); pals(); push([MBX - 3.6, 5.3, -6.2, MBX + 0.1, 3.8, -10.8, 38], [MBX - 3.3, 5.2, -6.6, MBX + 0.1, 3.8, -10.8, 36], t, d); });
S(24, (t, d) => { md('aft'); boxAct(milo, _T, EV24); face(milo, 'happy'); pals(); push([MBX + 2.6, 5.4, -16.8, MBX + 0.7, 4.0, MBZ - 0.3, 36], [MBX + 2.4, 5.3, -16.2, MBX + 0.7, 4.0, MBZ - 0.3, 36], t, d); }, 'flag');
S(24, (t, d) => { md('aft'); shadowHalf = 50; mbox(0, 1); const k = t; for (const [c, x, z, ph] of [[milo, MBX + 0.5, -7, 0], [zara, MBX + 4.9, -6.6, 1], [dash, MBX + 9.3, -7.4, 2]]) { A(c, x - k * 0.6, z + k * 9.5, 0.06, ROADY(z + k * 9.5)); runP(c, t + ph); c.body.rotation.x = 0.1; for (const l of [c.lR, c.lL]) l.sh.rotation.x *= 0.8; face(c, 'shock'); }
  push([13, 4.6, -16, 0, 2.6, 0, 52], [13.4, 4.7, -16.8, 0, 2.6, 0, 52], t, d); }, 'ran');
// 25 I didn't sleep. Every time I closed my eyes, I saw that little red flag.
const bedroom = () => { md('bedroom'); bedLight.intensity = 90; };
S(25, (t, d) => { bedroom(); inBed(_T > WT(25, 'closed') && _T < WT(25, 'saw') - 0.05 ? 'sleep' : 'flat'); const h = wpos(milo.neck).add(V3(0, 0, -0.75)); push([h.x, h.y + 6.6, h.z + 1.8, h.x, h.y, h.z + 0.5, 44], [h.x, h.y + 6.0, h.z + 1.6, h.x, h.y, h.z + 0.5, 44], t, d); });
S(25, (t, d) => { md('dark'); mbox(0, 1); MBSPOT.intensity = 200; push([MBX + 3.6, 4.3, -7.6, MBX + 0.6, 4.0, MBZ - 0.5, 30], [MBX + 3.2, 4.25, -8.2, MBX + 0.6, 4.05, MBZ - 0.5, 28], t, d); }, 'saw');
// 26 In the morning, the flag was down. Our letter was gone. And in its place was a new one, in neat, old handwriting.
const EV26 = { open: WT(26, 'letter') - 0.25, act: WT(26, 'new') + 0.05, take: ENV_REPLY, inside: INNEW };
const morningKids = () => { A(zara, MBX + 5.2, -8.0, -PI / 2 - 0.4, SW); A(dash, MBX + 8.0, -9.0, -PI / 2 + 0.2, SW); face(zara, 'shock'); face(dash, 'shock'); };
S(26, (t, d) => { dayAt(); shadowHalf = 50; const x = lerp(5, MBX + 2.0, sm(t / d)); A(milo, x, -9.0, -PI / 2, SW); walkP(milo, t, 5, 0.34); A(zara, x + 3.6, -8.0, -PI / 2, SW); walkP(zara, t + 0.5, 5, 0.34); A(dash, x + 6.8, -8.6, -PI / 2, SW); walkP(dash, t + 1, 5, 0.34);
  push([MBX - 9, 5.0, -2.5, MBX + 4, 3.6, -9, 50], [MBX - 8.6, 5.0, -2.9, MBX + 4, 3.6, -9, 50], t, d); });
S(26, (t, d) => { dayAt(); boxAct(milo, _T, EV26); face(milo, 'shock'); morningKids(); push([MBX - 1.4, 4.6, -7.0, MBX, 3.5, -11.4, 32], [MBX - 1.3, 4.5, -7.5, MBX, 3.5, -11.4, 30], t, d); }, 'letter');
S(26, (t, d) => { dayAt(); morningKids(); mbox(1, 0); A(milo, MBX + 2.0, -8.8, 0.3, SW); face(milo, 'shock'); const k = ramp(t, 0, 0.35); reach(milo, milo.aL, wpos(milo.neck).add(fwd(milo).multiplyScalar(lerp(1.0, 1.75, k))).add(side(milo).multiplyScalar(-1.7)).add(V3(0, lerp(-1.7, -0.9, k), 0))); holdBelow(ENV_REPLY, handW(milo, milo.aL).add(side(milo).multiplyScalar(0.9)), side(milo), fwd(milo));
  const p = ENV_REPLY.position, f = fwd(milo); push([p.x + f.x * 3.8, p.y + 0.5, p.z + f.z * 3.8, p.x, p.y + 0.12, p.z, 34], [p.x + f.x * 3.4, p.y + 0.45, p.z + f.z * 3.4, p.x, p.y + 0.12, p.z, 34], t, d); }, 'new');
// 27 Read it. Read it!
S(27, (t, d) => { dayAt(); A(milo, MBX + 2.0, -9.2, PI + 0.5, SW); face(milo, 'shock'); reach(milo, milo.aR, wpos(milo.neck).add(fwd(milo).multiplyScalar(1.75)).add(side(milo).multiplyScalar(1.7)).add(V3(0, -1.2, 0))); holdAt(ENV_REPLY, handW(milo, milo.aR), side(milo).negate(), V3(0.2, 0.3, 1), 1.3, 0.3);
  A(zara, MBX + 5.4, -8.0, -0.5, SW); A(dash, MBX + 8.6, -7.6, -0.9, SW); face(zara, 'happy'); face(dash, 'happy'); zara.air = Math.abs(sin(t * 10)) * 0.3; dash.air = Math.abs(sin(t * 10 + 1.4)) * 0.3; cu(zara, t, d, { dist: 9.0, yaw: 0.1, push: 0.4, ty: -0.3, fov: 40 }); });
// 28 Dear Milo, Zara and Dash. I am the house you cannot see. I was here before the street was.
const RX = 0.8, RZ = -8.4, RTILT = 1.33;
function reads() { A(milo, RX, RZ, PI, SW); face(milo, 'flat'); milo.body.updateWorldMatrix(true, false); for (const [l, s] of [[milo.aR, 1], [milo.aL, -1]]) reach(milo, l, milo.body.localToWorld(V3(s * 1.5, 1.2, 1.85)));
  REPLY.visible = true; REPLY.position.copy(milo.body.localToWorld(V3(0, 1.25, 1.85))); REPLY.quaternion.copy(milo.root.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-RTILT, PI, 0, 'YXZ'))); milo.neck.rotation.x = 0.35; }
const listen = (fz = 'smile') => { A(zara, RX + 4.1, RZ - 0.6, PI - 0.5, SW); face(zara, fz); zara.neck.rotation.x = 0.15; };
const overShoulder = (t, d, ly = 0, D = 3.6) => { REPLY.updateMatrixWorld(true); const p = REPLY.localToWorld(V3(0, ly, 0)), n = V3(0, 0, 1).applyQuaternion(REPLY.quaternion), up = V3(0, 1, 0).applyQuaternion(REPLY.quaternion), c = p.clone().addScaledVector(n, D).addScaledVector(up, ly < 0 ? 1.1 : -0.35); camera.up.copy(up); push([c.x, c.y, c.z, p.x, p.y, p.z, 50], [c.x, c.y - 0.12, c.z, p.x, p.y, p.z, 50], t, d); };   // the camera's up follows the page, so the writing always reads upright
S(28, (t, d) => { dayAt(); reads(); listen(); cu(milo, t, d, { dist: 7.2, yaw: 0.35, push: 0.4, ty: -0.5 }); });
S(28, (t, d) => { dayAt(); reads(); listen(); overShoulder(t, d, 0.3, 3.5); }, 'house');
// 29 Nobody visits anymore. But every morning, somebody writes. That is how I know I am still here.
S(29, (t, d) => { dayAt(); reads(); listen('flat'); push([RX + 2.2, 5.6, RZ - 12.4, RX + 2.0, 4.0, RZ, 58], [RX + 2.1, 5.6, RZ - 11.6, RX + 2.0, 4.0, RZ, 58], t, d); });
S(29, (t, d) => { dayAt(); shadowHalf = 40; push([-1, 2.6, -8.0, 1.2, 3.6, -26, 50], [-0.6, 2.8, -9.6, 1.2, 3.6, -26, 50], t, d); }, 'That');
// 30 P.S. Please tell Dash to stop standing on my tulips.
S(30, (t, d) => { dayAt(); reads(); listen(); overShoulder(t, d, -0.6, 3.5); });
S(30, (t, d) => { dayAt(); reads(); listen('flat'); face(milo, 'flat'); milo.neck.rotation.x = 0.35 - 0.3 * ramp(t, 0.3, 0.4); cu(milo, t, d, { dist: 6.4, yaw: 0.1, push: 0.5, ty: -0.2 }); }, 'tulips');
// 31 We looked up. Dash was standing right in the middle of the empty grass.
const DX = 1.2, DZ = -19.0;
const lookUp2 = (f = 'shock') => { reads(); face(milo, f); milo.neck.rotation.x = -0.05; listen(f); zara.neck.rotation.x = -0.05; zara.neck.rotation.y = 0.18; };
const dashOnLot = (f = 'smile') => { A(dash, DX, DZ, 0.15, 0.08); face(dash, f); };
S(31, (t, d) => { dayAt(); lookUp2(); dashOnLot(); push([RX + 2.0, 5.0, RZ - 11.8, RX + 2.0, 4.4, RZ, 58], [RX + 2.0, 5.0, RZ - 11.0, RX + 2.0, 4.4, RZ, 58], t, d); });
S(31, (t, d) => { dayAt(); shadowHalf = 40; lookUp2(); dashOnLot(); dash.neck.rotation.y = sin(t * 1.5) * 0.2; push([RX + 2.6, 6.4, -1.6, DX, 3.4, DZ, 42], [RX + 2.6, 6.3, -2.6, DX, 3.4, DZ, 40], t, d); }, 'Dash');
// 32 What tulips? There is nothing here. See?
S(32, (t, d) => { dayAt(); lookUp2(); dashOnLot('smile'); spread(dash, 0.5 + 0.35 * ramp(t, 0.2, 0.4)); if (_T > WT(32, 'See') - 0.05) { dash.air = 0.3 * pulse(t, WT(32, 'See') - LN[32].start + 0.06, 0.35); } cu(dash, t, d, { dist: 8.6, yaw: -0.15, push: 0.4, ty: -0.6 }); });
// 33 And right above his head, a porch light switched on.
const T33 = WT(33, 'switched') + 0.1, plOn = (T) => (T > T33 ? 1 : 0) * (1 - 0.5 * pulse(T, T33 + 0.08, 0.12));
S(33, (t, d) => { dayAt(); lookUp2('flat'); dashOnLot('smile'); spread(dash, 0.5); push([DX + 0.6, 2.6, DZ + 8.6, DX, 5.8, DZ, 50], [DX + 0.6, 2.5, DZ + 7.6, DX, 6.2, DZ, 50], t, d); });
S(33, (t, d) => { dayAt(); dashOnLot('smile'); porchLight(plOn(_T)); push([DX + 0.3, 2.6, DZ + 8.4, PLX, 7.4, PLZ, 52], [DX + 0.3, 2.5, DZ + 7.6, PLX, 7.7, PLZ, 50], t, d); }, 'porch');
// 34 Dash stepped off the grass. Very, very carefully.
const tip = (c, t) => { walkP(c, t, 3.2, 0.5); spread(c, 0.85 + sin(t * 3.2) * 0.12); c.air = 0.12; };
const dashOff = (T) => { const k = sg(T, LN[34].start - 0.3, LN[34].end + 0.3), z = lerp(DZ, -10.2, k); A(dash, DX + 0.4 * k, z, 0.0, 0.08); tip(dash, T); face(dash, 'shock'); return z; };
S(34, (t, d) => { dayAt(); porchLight(1); lookUp2('shock'); const z = dashOff(_T); cam([DX + 8.6, 1.5, z + 5.4, DX - 0.6, 5.6, z - 3.5, 56]); });
S(34, (t, d) => { dayAt(); porchLight(1); const z = dashOff(_T); cam([DX + 6.2, 1.5, z + 5.0, DX, 1.1, z, 48]); }, 'Very');
// 35 Sorry. Sorry about the tulips.
S(35, (t, d) => { dayAt(); porchLight(1); A(dash, DX + 0.4, -9.4, PI, SW); face(dash, 'sad'); dash.body.rotation.x = 0.3 * ramp(t, 0.1, 0.3) * (1 - ramp(t, d - 0.35, 0.3)); dash.neck.rotation.x = 0.2; const h = headP(dash); push([h.x + 1.8, h.y + 0.6, h.z - 7.0, h.x, h.y - 0.4, h.z, 38], [h.x + 1.6, h.y + 0.5, h.z - 6.4, h.x, h.y - 0.4, h.z, 38], t, d); });
// 36 We write to Number Thirteen every Saturday now. And none of us has ever cut across that grass again.
const EV36 = { open: LN[36].start - 0.4, act: WT(36, 'Thirteen') + 0.2, close: WT(36, 'Saturday') - 0.1, put: ENV_KIDS, inside: INL, flag: [WT(36, 'now') - 0.1, WT(36, 'now') + 0.4] };
S(36, (t, d) => { md('aft'); porchLight(1, 0.6); boxAct(milo, _T, EV36); face(milo, 'smile'); zaraFlag(_T, EV36.flag[0], EV36.flag[1]); A(dash, MBX + 4.4, -5.0, PI + 0.4, 0.12); face(dash, 'smile');
  push([MBX - 4.0, 4.6, -1.8, MBX + 1.4, 4.4, -13, 46], [MBX - 3.6, 4.6, -2.6, MBX + 1.4, 4.4, -13, 46], t, d); });
S(36, (t, d) => { md('dusk'); shadowHalf = 70; porchLight(1); mbox(0, 1); const x0 = -5 + t * 1.6; [[milo, 0], [zara, -3.6], [dash, -7.2]].forEach(([c, dx], i) => { A(c, x0 + dx, -8.0, PI / 2, SW); walkP(c, t + i * 0.7, 4.8, 0.34); face(c, 'smile'); });
  push([11, 3.4, 2.5, -1.5, 6.4, -16, 54], [12, 3.8, 3.5, -1.5, 6.4, -16, 54], t, d); }, 'none');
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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom }, MILO_TALKS = new Set([19, 28, 29, 30]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', mom: 'talk', milo: 'talk', mailman: 'talk' };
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
  inDoor.rotation.y = 0; oreset(); MBSPOT.color.set('#fff3c4');
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull(); if (nightOn) { NFILL.position.copy(camera.position).add(V3(0, 4, 0)); NFILL.intensity = 22; NFILL.color.set('#a9bcff'); } nightOn = false;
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
