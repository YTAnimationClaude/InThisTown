// ====================== THERE IS NO TUESDAY: shots cut on the narration's word timings ======================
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
// ---------- the mailbox at Milo's gate (turned to face the street): door, flag, and a hand working them ----------
const mbW = (x, y, z) => { MB.updateMatrixWorld(true); return MB.localToWorld(V3(x, y, z)); };
const doorPt = (k, v) => { MB.updateMatrixWorld(true); return v.clone().applyAxisAngle(V3(1, 0, 0), DOOROPEN * k).add(MBD.position).applyMatrix4(MB.matrixWorld); };
const tipFront = () => doorPt(0, V3(0, 1.75, 0.85)), tipBeyond = (k) => doorPt(k, V3(0, 2.05, 0.45)), overLip = () => doorPt(1, V3(0, 2.2, -1.0));
const INTO = () => V3(0, 0, -1).applyQuaternion(MB.quaternion);
// ev: { open, act, close, put: the sandwich going in }
function boxAct(c, T, ev) { const st = mbW(2.0, 0, 2.4); A(c, st.x, st.z, MB.rotation.y + PI + 0.5, SW); const arm = c.aR; const rest = handW(c, arm); const o = ev.open, a = ev.act, cl = ev.close ?? 1e9;
  const BOXIN = mbW(0, 3.97, 1.75), BOXOUT = mbW(0.35, 4.95, 2.25), BOXFRONT = mbW(0.2, 4.4, 2.5); let kd = 0, tg = null;
  if (T < o - 0.45) tg = null;
  else if (T < o) tg = rest.clone().lerp(tipFront(), sg(T, o - 0.45, o));
  else if (T < a) { kd = sg(T, o + 0.2, o + 0.6); const m = Math.max(o + 0.62, a - 0.32); tg = tipFront().lerp(BOXOUT, sg(T, o, o + 0.25)).lerp(BOXFRONT, sg(T, o + 0.62, m)).lerp(BOXIN, sg(T, m, a)); }
  else if (T < a + 0.3) { kd = 1; tg = BOXIN.clone(); }
  else if (T < cl) { kd = 1; const m = Math.max(a + 0.6, cl - 0.22); tg = BOXIN.clone().lerp(BOXFRONT, sg(T, a + 0.3, a + 0.45)).lerp(BOXOUT, sg(T, a + 0.45, a + 0.58)).lerp(overLip(), sg(T, a + 0.58, m)).lerp(tipBeyond(1), sg(T, m, cl)); }
  else if (T < cl + 0.5) { kd = 1 - 0.65 * sg(T, cl, cl + 0.5); tg = tipBeyond(kd); }
  else { kd = 0.35 * (1 - sg(T, cl + 0.5, cl + 0.7)); const away = tipBeyond(0.35).addScaledVector(fwd(c), -1.0); tg = T < cl + 0.75 ? tipBeyond(0.35).lerp(away, sg(T, cl + 0.5, cl + 0.75)) : away.lerp(rest, sg(T, cl + 0.75, cl + 1.1)); }
  mbox(kd, ev.flagUp ? 1 : 0);
  if (tg) reach(c, arm, tg);
  const hand = handW(c, arm);
  if (ev.put) { if (T < a + 0.15) holdAt(ev.put, hand, T < o ? fwd(c) : INTO(), side(c), 0.7, 0.12); else INSAND.visible = true; }
  return hand; }
// ---------- moods ----------
let nightOn = false; const night = () => { md('night'); nightOn = true; };
const dayAt = () => md('day'), tue = () => md('tue');
const bedroom = () => { md('bedroom'); bedLight.intensity = 90; nightOn = true; };
// ---------- street life on a normal day: two grown-ups on the sidewalks, two kids running along the road ----------
const wrapX = (x0, v, T, span = 90) => x0 + (((T * v) % span) + span) % span;
// (lanes: a grown-up along the north edge of the road, the two kids side by side mid-road, another grown-up on the north sidewalk
//  between the lamps; nobody's path crosses another's, a lamp, a bench, a hedge or a mailbox)
function busy(T, o = {}) { const sk = o.skip || [];
  if (!sk.includes(t1)) { A(t1, 70 - (((T * 1.9) % 100) + 100) % 100, -4.8, -PI / 2, 0.12); walkP(t1, T, 4.4, 0.34); face(t1, 'smile'); }
  if (!sk.includes(t2)) { A(t2, 10 - (((T * 1.6) % 44) + 44) % 44, -9.15, -PI / 2, SW); walkP(t2, T + 0.4, 4.4, 0.34); face(t2, 'happy'); }
  const kx = wrapX(-40, 3.4, T + 7, 110);
  if (!sk.includes(k1)) { A(k1, kx, -0.2, PI / 2, 0.12); runP(k1, T); face(k1, 'happy'); }
  if (!sk.includes(k2)) { A(k2, kx + 0.6, 4.6, PI / 2, 0.12); runP(k2, T + 0.3); face(k2, 'happy'); } }
// ---------- sitting on a bench: [x, z, ry]; dx along the seat; the sitter faces the way the seat does ----------
function sitOn(c, b, dx, f = 'smile', lean = 0) { const [x, z, ry] = b; const cx = x + cos(ry) * dx + sin(ry) * 0.22, cz = z - sin(ry) * dx + cos(ry) * 0.22;
  Fl(c, cx, 2.64, cz, 0, ry, 0); sitP(c, 1.5); c.body.rotation.x = -lean;  c.aR.sh.rotation.z = 0.12; c.aL.sh.rotation.z = -0.12; face(c, f); if (c === mail) satchelUp(1); }
const benchCam = (b, t, d, o = {}) => { const [x, z, ry] = b, D = o.dist ?? 12.5, fx = sin(ry), fz = cos(ry), cx = x + cos(ry) * (o.dx ?? 0), cz = z - sin(ry) * (o.dx ?? 0); const yaw = o.yaw ?? 0.25;
  const px = cx + (fx * Math.cos(yaw) + fz * Math.sin(yaw)) * D, pz = cz + (fz * Math.cos(yaw) - fx * Math.sin(yaw)) * D; push([px, o.y ?? 5.2, pz, cx, o.ty ?? 4.0, cz, o.fov ?? 52], [px - fx * 0.8, (o.y ?? 5.2) - 0.1, pz - fz * 0.8, cx, o.ty ?? 4.0, cz, o.fov ?? 52], t, d); };
const PB = BENCHES.pond, MILO_DX = -2.2, MAIL_DX = 2.2;
// ---------- the street on Tuesday: the mailman meets Milo in the road ----------
const MEET = { milo: [-1.6, 2.6], mail: [2.0, 0.4] }, RY_MILO = Math.atan2(3.6, -2.2), RY_MAIL = Math.atan2(-3.6, 2.2);
const meet = (fm = 'shock', fl = 'smile') => { A(milo, ...MEET.milo, RY_MILO, 0.12); A(mail, ...MEET.mail, RY_MAIL, 0.12); face(milo, fm); face(mail, fl); };
const meetWide = (t, d) => push([-7.6, 6.8, -13.0, 0.2, 3.4, 1.5, 54], [-7.2, 6.7, -12.2, 0.2, 3.4, 1.5, 54], t, d);
// ---------- Milo's living room ----------
const MOMX = 401.0, MILOX = 396.6, RZ0 = -3.6;
const kitchenTalk = () => { A(mom, MOMX, RZ0, -PI / 2 + 0.45, 0); A(milo, MILOX, RZ0, PI / 2 - 0.45, 0); face(mom, 'smile'); face(milo, 'flat'); };
const momSleeps = (t) => { Fl(mom, 389.6, 2.88, 2.5, 0, 0, 0); sitP(mom, 1.5); face(mom, 'sleep'); mom.neck.rotation.z = 0.32; mom.neck.rotation.x = 0.18 + sin(t * 1.3) * 0.03; mom.aR.sh.rotation.set(-0.35, 0, 0.15); mom.aL.sh.rotation.set(-0.35, 0, -0.15); };
const mochiSleeps = (t) => { Fl(mochi, 396.4, 1.4, 0.6, -PI / 2, 0, 0); face(mochi, 'sleep'); if (mochi.body.userData.tail) mochi.body.userData.tail.visible = false; mochi.neck.rotation.z = 0.25; mochi.aR.sh.rotation.z = 0.5; mochi.aL.sh.rotation.z = -0.35; mochi.lR.sh.rotation.z = 0.12; mochi.body.position.y = 2 + sin(t * 2.4) * 0.02; };
// ---------- Milo's bedroom ----------
const WINX = BRX + 5, WIN0 = [WINX - 0.4, -5.0];
const atWindow = (f = 'flat', out = false) => { A(milo, ...WIN0, out ? PI - 0.25 : 0.3, 0); face(milo, f); };
function liftWatch(c = milo) { c.aR.sh.rotation.set(-1.25, 0, 0.55); c.aR.el.rotation.set(-0.78, 0, 0); }
function watchCam(t, d) { const p = wpos(WTIME[0].parent.children[1]); const n = V3(0, 0, 1).transformDirection(WTIME[0].parent.matrixWorld); const D = 2.2 - 0.2 * sm(t / d); cam([p.x + n.x * D + 0.2, p.y + n.y * D, p.z + n.z * D, p.x, p.y, p.z, 34]); }
// ---------- the walk past the school, Wednesday ----------
const SKX = 84.6, SKZ = -9.0, DKX = 88.4, DKZ = -9.2;
const schoolKids = (fm = 'smile', fd = 'flat') => { A(milo, SKX, SKZ, 0.7, SW); A(dash, DKX, DKZ, -0.7, SW); face(milo, fm); face(dash, fd); };
const MAILX = (t, x0, v = 2.2) => x0 + t * v;
function mailWalks(x, t, z = 8.4, ry = -PI / 2, f = 'smile', env = true) { A(mail, x, z, ry, SW); walkP(mail, t, 4.6, 0.34); face(mail, f); if (env) { const h = handW(mail, mail.aR); holdAt(ENV_TOWN, h, V3(0, -1, 0), side(mail)); } return mail; }
function capTouch(c, k) { k = Math.min(1, k); const h = wpos(c.neck); const tip = h.clone().add(V3(0, 1.25, 0)).add(fwd(c).multiplyScalar(1.75)).add(side(c).multiplyScalar(-1.1)), mid = h.clone().add(V3(0, 0.6, 0)).add(fwd(c).multiplyScalar(1.9)).add(side(c).multiplyScalar(-2.3));
  const rest = handW(c, c.aL); reach(c, c.aL, k < 0.5 ? rest.lerp(mid, sm(k * 2)) : mid.lerp(tip, sm(k * 2 - 1))); }

// ======================================================================================================
// 0 In this town, the week skips straight from Monday to Wednesday.
S(0, (t, d) => { dayAt(); shadowHalf = 60; busy(_T); push([-24, 14, 16, 12, 2.0, -10, 50], [-22, 13.5, 15, 12, 2.0, -10, 50], t, d); });
S(0, (t, d) => { dayAt(); busy(_T, { skip: [t1] }); A(milo, 47.2, -8.2, 0.25, SW); face(milo, 'flat'); milo.neck.rotation.z = 0.12 * ramp(t, 0.2, 0.4); cu(milo, t, d, { dist: 8.2, yaw: 0.2, push: 0.6 }); }, 'Monday');
// 1 Every calendar goes Monday, Wednesday, Thursday. So does the bakery sign. So does the school timetable.
S(1, (t, d) => { md('inday'); SUN1.visible = true; push([395.9, 8.4, 0.4, 395.9, 8.4, -7.8, 46], [395.9, 8.4, -0.4, 395.9, 8.4, -7.8, 46], t, d, eo); });
S(1, (t, d) => { dayAt(); shadowHalf = 40; push([53.6, 4.6, -0.6, 53.6, 3.9, -12.4, 44], [53.6, 4.5, -1.6, 53.6, 3.9, -12.4, 44], t, d, eo); }, 'bakery');
S(1, (t, d) => { dayAt(); shadowHalf = 40; push([93.2, 4.6, -1.8, 93.2, 3.9, -14.2, 44], [93.2, 4.5, -2.8, 93.2, 3.9, -14.2, 44], t, d, eo); }, 'school');
// 2 Nobody remembers a Tuesday. Nobody even says the word.
S(2, (t, d) => { dayAt(); shadowHalf = 50; busy(_T, { skip: [k1, k2] }); A(zara, 21.0, -9.2, 0.4, SW); A(dash, 26.6, -9.0, -0.5, SW); face(zara, 'happy'); face(dash, 'happy'); push([14, 5.6, 6, 24, 3.2, -10, 50], [14.6, 5.5, 5.4, 24, 3.2, -10, 50], t, d); });
S(2, (t, d) => { dayAt(); busy(_T, { skip: [t1] }); A(milo, 47.2, -8.2, 0.25, SW); face(milo, 'flat'); milo.neck.rotation.y = sin(t * 2.2) * 0.3; cu(milo, t, d, { dist: 7.4, yaw: -0.2, push: 0.5 }); }, 'even');
// 3 I asked Mom what happened to it.
S(3, (t, d) => { md('inday'); SUN1.visible = true; kitchenTalk(); milo.aR.sh.rotation.set(-1.5, 0, 0.1); push([398.8, 6.4, 9.6, 398.8, 5.0, -4.5, 56], [398.8, 6.3, 8.8, 398.8, 5.0, -4.5, 56], t, d); });
// 4 Tuesday? Sweetie, there's no such day. Now go brush your teeth.
S(4, (t, d) => { md('inday'); SUN1.visible = true; kitchenTalk(); face(mom, 'happy'); mom.neck.rotation.z = -0.1; cu(mom, t, d, { dist: 7.2, yaw: 0.25, push: 0.5 }); });
S(4, (t, d) => { md('inday'); SUN1.visible = true; kitchenTalk(); pointP(mom, -1.3); mom.aR.sh.rotation.y = 0.4; face(milo, 'sad'); push([398.8, 5.6, 7.8, 398.8, 4.6, -4.0, 54], [398.8, 5.5, 7.2, 398.8, 4.6, -4.0, 54], t, d); }, 'brush');
// 5 Zara had a theory.
const triad = (fz = 'smile', fm = 'smile', fd = 'smile') => { A(zara, 17.4, -8.9, 0.75, SW); A(milo, 21.6, -9.5, 0.0, SW); A(dash, 26.9, -8.9, -0.75, SW); face(zara, fz); face(milo, fm); face(dash, fd); };
S(5, (t, d) => { dayAt(); shadowHalf = 40; triad('happy'); push([21.6, 6.4, 7.6, 21.6, 3.6, -9, 56], [21.6, 6.3, 6.8, 21.6, 3.6, -9, 56], t, d); });
// 6 Somebody forgot to write it down once. And then everybody forgot it was ever there.
S(6, (t, d) => { dayAt(); triad('talk'); zara.aL.sh.rotation.set(-1.2, 0, -0.3 - sin(t * 5) * 0.1); cu(zara, t, d, { dist: 7.0, yaw: -0.3, push: 0.5 }); });
S(6, (t, d) => { dayAt(); triad('happy'); spread(zara, 0.3 + 0.15 * ramp(t, 0.1, 0.4)); push([21.6, 5.4, 6.4, 21.6, 3.6, -9, 56], [21.6, 5.4, 5.8, 21.6, 3.6, -9, 56], t, d); }, 'everybody');
// 7 Or a giant ate it. Giants love Tuesdays.
S(7, (t, d) => { dayAt(); triad('flat', 'smile', 'happy'); cu(dash, t, d, { dist: 7.4, yaw: 0.3, push: 0.4 }); });
S(7, (t, d) => { dayAt(); triad('flat', 'happy', 'happy'); armsUpP(dash, ramp(t, 0.05, 0.35), 0.2); dash.air = 0.25 * pulse(t, 0.1, 0.4); cu(dash, t, d, { dist: 9.2, yaw: 0.35, push: 0.4, ty: 0.4, fov: 40 }); }, 'Giants');
// 8 I had a plan. On Monday night, I would stay awake past midnight, and see what happened.
S(8, (t, d) => { dayAt(); triad('flat', 'happy', 'smile'); milo.neck.rotation.x = 0.1; cu(milo, t, d, { dist: 6.6, yaw: 0.1, push: 0.6 }); });
S(8, (t, d) => { night(); shadowHalf = 60; push([10, 6.5, -18, -1, 6, 22, 52], [9.4, 6.5, -17, -1, 6, 22, 52], t, d); }, 'Monday');
S(8, (t, d) => { bedroom(); atWindow('flat', true); push([WINX - 4.0, 5.6, 4.8, WINX - 0.6, 4.6, -5.0, 54], [WINX - 3.8, 5.5, 4.2, WINX - 0.6, 4.6, -5.0, 54], t, d); }, 'stay');
// 9 Ten o'clock. Eleven o'clock. Eleven fifty-nine.
S(9, (t, d) => { bedroom(); atWindow('flat'); liftWatch(); watchTime(0); watchCam(t, d); });
S(9, (t, d) => { bedroom(); A(milo, WINX - 2.0 + sin(t * 1.4) * 1.6, -2.6, PI / 2 + (cos(t * 1.4) > 0 ? 0 : PI), 0); walkP(milo, t, 4.2, 0.3); face(milo, 'flat'); push([WINX - 2.0, 10.6, 8.0, WINX - 2.0, 2.4, -3.0, 52], [WINX - 2.0, 10.4, 7.5, WINX - 2.0, 2.4, -3.0, 52], t, d); }, 'Eleven', 0);
S(9, (t, d) => { bedroom(); atWindow('flat'); liftWatch(); watchTime(2); watchCam(t, d); }, 'Eleven', 1);
// 10 My eyes were so heavy. I pinched my arm, I counted sheep backwards, and I did not blink.
S(10, (t, d) => { bedroom(); atWindow('flat'); milo.neck.rotation.x = 0.12 + 0.1 * sin(t * 1.5); cu(milo, t, d, { dist: 6.2, yaw: 0.15, push: 0.5 }); });
S(10, (t, d) => { bedroom(); atWindow('flat'); const T0 = WT(10, 'pinched') + 0.2; face(milo, _T > T0 ? 'shock' : 'flat'); milo.neck.rotation.x = -0.12 * pulse(_T, T0, 0.35); milo.air = 0.18 * pulse(_T, T0, 0.3); cu(milo, t, d, { dist: 7.0, yaw: -0.3, push: 0.5 }); }, 'pinched');
S(10, (t, d) => { bedroom(); atWindow('flat', true); milo.neck.rotation.z = 0.12 * sin(t * 2.2); push([WINX - 1.0, 4.6, 5.0, WINX - 0.4, 4.5, -5.0, 50], [WINX - 0.9, 4.6, 4.4, WINX - 0.4, 4.5, -5.0, 50], t, d); }, 'counted');
S(10, (t, d) => { bedroom(); atWindow('shock'); cu(milo, t, d, { dist: 5.0, yaw: 0.05, push: 0.9 }); }, 'blink');
// 11 And then, it was morning.
const TM = WT(11, 'morning');
S(11, (t, d) => { const day = _T > TM - 0.05; if (day) { md('intue'); WDAY.visible = true; } else bedroom(); atWindow('shock', true); milo.neck.rotation.y = day ? 0.15 : 0; push([WINX - 4.6, 5.6, 6.6, WINX - 0.6, 5.4, -6.0, 56], [WINX - 4.4, 5.5, 6.0, WINX - 0.6, 5.4, -6.0, 56], t, d); });
// 12 The house was quiet. Mom was asleep in her armchair. Mochi was asleep on the rug. Even the clock had stopped.
S(12, (t, d) => { md('intue'); A(milo, 400.6, 6.6, -PI / 2 - 0.6, 0); face(milo, 'flat'); momSleeps(_T); mochiSleeps(_T); push([400.0, 8.8, 16.0, 393.2, 2.6, 1.0, 54], [399.6, 8.6, 15.3, 393.2, 2.6, 1.0, 54], t, d); });
S(12, (t, d) => { md('intue'); momSleeps(_T); cu(mom, t, d, { dist: 6.6, yaw: 0.3, push: 0.4, ty: -0.4 }); }, 'Mom');
S(12, (t, d) => { md('intue'); mochiSleeps(_T); momSleeps(_T); const h = wpos(mochi.neck); push([h.x + 1.2, h.y + 5.6, h.z + 3.4, h.x, h.y, h.z + 0.6, 46], [h.x + 1.1, h.y + 5.0, h.z + 3.0, h.x, h.y, h.z + 0.6, 46], t, d); }, 'Mochi');
S(12, (t, d) => { md('intue'); push([404, 12.2, -3.2, 404, 12.3, -7.8, 46], [404, 12.2, -3.8, 404, 12.3, -7.8, 46], t, d, eo); }, 'clock');
// 13 Outside, the whole street was empty. No neighbours. No kids. Nobody.
S(13, (t, d) => { tue(); shadowHalf = 50; A(milo, 0.0, 13.5, PI, 0.16); face(milo, 'flat'); milo.neck.rotation.y = sin(t * 1.2) * 0.35; push([9.0, 5.2, -5.0, 0, 3.6, 12.5, 54], [8.4, 5.1, -4.4, 0, 3.6, 12.5, 54], t, d); });
S(13, (t, d) => { tue(); shadowHalf = 50; push([46, 4.6, 2.0, 52, 3.4, -12, 50], [45.4, 4.6, 1.6, 52, 3.4, -12, 50], t, d); }, 'No', 0);
S(13, (t, d) => { tue(); shadowHalf = 50; push([86, 6.0, 4.0, 86, 5.2, -20, 50], [86, 5.9, 3.0, 86, 5.2, -20, 50], t, d); }, 'No', 1);
S(13, (t, d) => { tue(); shadowHalf = 80; A(milo, 0.4, 1.2, PI - 0.4, 0.12); face(milo, 'sad'); milo.neck.rotation.y = sin(t * 1.1) * 0.35; push([0.4, 34, 7, 0.4, 0, 0.6, 46], [0.4, 40, 8, 0.4, 0, 0.6, 46], t, d); }, 'Nobody');
// 14 Then I heard somebody whistling.
S(14, (t, d) => { tue(); A(milo, 0.4, 1.2, PI - 0.4, 0.12); face(milo, 'shock'); milo.neck.rotation.y = -0.6 * ramp(t, 0.35, 0.4); cu(milo, t, d, { dist: 6.6, yaw: 0.0, push: 0.5 }); });
// 15 It was the mailman, strolling right down the middle of the road.
const mailX15 = (T) => lerp(30, MEET.mail[0], sg(T, LN[15].start - 0.4, LN[16].start + 0.2));
S(15, (t, d) => { tue(); shadowHalf = 50; const x = mailX15(_T); A(mail, x, 0, -PI / 2, 0.12); walkP(mail, _T, 4.6, 0.34); face(mail, 'whistle'); push([x - 9, 1.6, 5.0, x + 1, 4.2, 0, 44], [x - 8.4, 1.7, 4.6, x + 1, 4.2, 0, 44], t, d); });
S(15, (t, d) => { tue(); shadowHalf = 60; const x = mailX15(_T); A(mail, x, 0, -PI / 2, 0.12); walkP(mail, _T, 4.6, 0.34); face(mail, 'whistle'); A(milo, ...MEET.milo, RY_MILO, 0.12); face(milo, 'shock'); push([-8, 6.4, 9, 8, 3, -1, 52], [-7.6, 6.2, 8.4, 8, 3, -1, 52], t, d); }, 'middle');
// 16 Well, well. Good morning, Milo. You're up.
S(16, (t, d) => { tue(); meet('shock', 'happy'); cu(mail, t, d, { dist: 7.2, yaw: 0.6, push: 0.5 }); });
// 17 Where is everybody? What day is it?
S(17, (t, d) => { tue(); meet('shock', 'smile'); spread(milo, 0.5 + 0.4 * ramp(t, 0.1, 0.4)); cu(milo, t, d, { dist: 7.0, yaw: -0.6, push: 0.4 }); });
// 18 Tuesday, son. My day.
S(18, (t, d) => { tue(); meet('shock', 'happy'); mail.neck.rotation.x = -0.08; cu(mail, t, d, { dist: 6.6, yaw: 0.65, push: 0.4 }); });
// 19 Your day?
S(19, (t, d) => { tue(); shadowHalf = 40; meet('shock', 'happy'); push([-8.4, 6.4, -12.6, 0.2, 3.6, 1.5, 50], [-8.0, 6.3, -11.9, 0.2, 3.6, 1.5, 50], t, d); });
// 20 He sat down on a bench, and patted the seat next to him.
const pat = (T, t0) => { const k = sg(T, t0 - 0.2, t0 + 0.1); const seat = (() => { const [x, z, ry] = PB, dx = -0.4; return V3(x + cos(ry) * dx + sin(ry) * 0.25, 2.05 + 0.18 * Math.abs(sin((T - t0) * 9)) * (T > t0 ? 1 : 0), z - sin(ry) * dx + cos(ry) * 0.25); })();
  const rest = handW(mail, mail.aL); reach(mail, mail.aL, rest.lerp(seat, k)); };
S(20, (t, d) => { tue(); shadowHalf = 40; sitOn(mail, PB, MAIL_DX, 'smile'); A(milo, PB[0] + 4.4, -15.6, -PI / 2 - 0.2, 0.08); face(milo, 'flat'); pat(_T, WT(20, 'patted'));
  push([3.7, 6.0, -32.0, 3.7, 3.2, -15.0, 50], [3.7, 5.9, -31.0, 3.7, 3.2, -15.0, 50], t, d); });
// 21 Six days a week, I bring this town every letter, every parcel, every birthday card.
const benchPair = (fm = 'smile', fl = 'smile') => { sitOn(mail, PB, MAIL_DX, fl); sitOn(milo, PB, MILO_DX, fm); mail.neck.rotation.y = -0.2; milo.neck.rotation.y = 0.3; };
S(21, (t, d) => { tue(); benchPair('smile', 'smile'); mail.aR.sh.rotation.set(-0.9, 0, 0.25 + sin(t * 4) * 0.08); cu(mail, t, d, { dist: 7.0, yaw: 0.2, push: 0.4, ty: -0.3 }); });
S(21, (t, d) => { tue(); shadowHalf = 40; benchPair('happy', 'smile'); benchCam(PB, t, d, { dist: 13, yaw: 0.2 }); }, 'birthday');
// 22 So once a week, the town sleeps in, and I get one quiet day.
S(22, (t, d) => { tue(); benchPair('smile', 'smile'); cu(mail, t, d, { dist: 6.8, yaw: -0.25, push: 0.4, ty: -0.3 }); });
S(22, (t, d) => { tue(); shadowHalf = 50; pondDucks(_T); benchPair('smile', 'happy'); push([PB[0], 4.6, -30, PB[0], 3.4, -15, 50], [PB[0], 4.6, -28.8, PB[0], 3.4, -15, 50], t, d); }, 'quiet');
// 23 He leaned back, closed his eyes, and let out the longest sigh I have ever heard.
S(23, (t, d) => { tue(); const k = ramp(t, 0.1, 0.7); sitOn(mail, PB, MAIL_DX, _T > WT(23, 'closed') ? 'sleep' : 'smile', 0.18 * k); sitOn(milo, PB, MILO_DX, 'smile'); milo.neck.rotation.y = 0.35;
  mail.neck.rotation.x = -0.15 * k; mail.body.scale.y = 1 + 0.03 * pulse(_T, WT(23, 'sigh') - 0.2, 1.4); cu(mail, t, d, { dist: 7.4, yaw: 0.15, push: 0.4, ty: -0.3 }); });
S(23, (t, d) => { tue(); shadowHalf = 40; sitOn(mail, PB, MAIL_DX, 'sleep', 0.18); sitOn(milo, PB, MILO_DX, 'happy'); milo.neck.rotation.y = 0.35; pondDucks(_T); benchCam(PB, t, d, { dist: 13, yaw: -0.25 }); }, 'sigh');
// 24 So that's what we did. We sat on every bench in town. Every single one. He knew which ones got the best sun.
const BB = BENCHES.bakery, BS = BENCHES.school, BG = BENCHES.green;
S(24, (t, d) => { tue(); shadowHalf = 40; sitOn(mail, BB, 2.2, 'happy'); sitOn(milo, BB, -2.2, 'happy'); benchCam(BB, t, d, { dist: 13, yaw: 0.2, ty: 4.4, y: 5.4 }); });
S(24, (t, d) => { tue(); shadowHalf = 40; sitOn(mail, BS, 2.2, 'smile'); sitOn(milo, BS, -2.2, 'smile'); mail.neck.rotation.y = -0.3; milo.neck.rotation.y = 0.3; benchCam(BS, t, d, { dist: 13.5, yaw: -0.3, ty: 4.6, y: 5.6 }); }, 'every', 0);
S(24, (t, d) => { tue(); shadowHalf = 40; sitOn(mail, PB, MAIL_DX, 'happy'); sitOn(milo, PB, MILO_DX, 'happy'); pondDucks(_T); push([PB[0] + 7, 11, -28, PB[0], 2.4, -15, 50], [PB[0] + 6.4, 10.5, -27, PB[0], 2.4, -15, 50], t, d); }, 'Every', 1);
S(24, (t, d) => { md('aft'); shadowHalf = 40; sitOn(mail, BG, 2.2, 'sleep', 0.12); sitOn(milo, BG, -2.2, 'sleep'); benchCam(BG, t, d, { dist: 13, yaw: 0.0 }); }, 'knew');
// 25 We fed the ducks at the pond. They all knew him by name, and he knew all of theirs.
const T25 = LN[25].start;
const feed = (T) => { benchPair('happy', 'happy'); const ph = ((T - T25) % 1.6) / 1.6; milo.aL.sh.rotation.set(lerp(-0.4, -1.7, Math.min(1, ph * 3)), 0, -0.15); milo.aL.el.rotation.set(-0.3, 0, 0); };
S(25, (t, d) => { tue(); shadowHalf = 40; feed(_T); pondDucks(_T); crumbs(handW(milo, milo.aL), _T, T25 + 0.35, 6, 1); crumbs(handW(milo, milo.aL), _T, T25 + 1.95, 6, 7); push([PB[0] - 3, 8.4, -30, PB[0], 2.0, -17.5, 50], [PB[0] - 2.8, 8.2, -29, PB[0], 2.0, -17.5, 50], t, d); });
S(25, (t, d) => { tue(); shadowHalf = 40; benchPair('smile', 'happy'); mail.neck.rotation.x = 0.2; DUCKS.slice(0, 4).forEach((dk, i) => { const k = sg(_T, WT(25, 'knew') - 0.4 + i * 0.25, WT(25, 'knew') + 1.2 + i * 0.25); duck(dk, lerp(PB[0] - 3 + i * 2, PB[0] + 0.8 + (i - 1.5) * 1.3, k), WATERY, lerp(-25, -20.4, k), 0.0, { swim: true, s: 1.25, nod: sin(_T * 3 + i) * 0.15 }); });
  push([PB[0] + 9, 6.2, -25.5, PB[0], 1.4, -19.5, 50], [PB[0] + 8.4, 6.0, -25.0, PB[0], 1.4, -19.5, 50], t, d); }, 'knew', 0);
// 26 That one's Gerald. He bites.
const GX = PB[0] + 2.1, GZ = -18.0;
const gerald = (T, bite = 0) => duck(GERALD, GX + 0.2 * sin(T * 1.3), 0.1, GZ, 0.15 + 0.3 * sin(T * 0.9), { s: 1.35, peep: bite, nod: -0.2 * bite, turn: 0.2 * sin(T * 2) });
S(26, (t, d) => { tue(); shadowHalf = 40; benchPair('smile', 'happy'); mail.aR.sh.rotation.set(-1.25, 0, 0.1); mail.aR.el.rotation.set(-0.1, 0, 0); mail.neck.rotation.x = 0.25; gerald(_T); push([GX + 8.5, 3.2, -20.5, GX - 2.0, 2.4, -16.4, 48], [GX + 8.0, 3.2, -20.2, GX - 2.0, 2.4, -16.4, 48], t, d); });
S(26, (t, d) => { tue(); const k = ramp(t, 0.05, 0.25); benchPair('shock', 'smile'); for (const l of [milo.lR, milo.lL]) { l.sh.rotation.x = -1.5 - 0.22 * k; l.el.rotation.x = 1.5 - 0.7 * k; } gerald(_T, 0.6 + 0.4 * sin(t * 18) * (t < 0.9 ? 1 : 0)); GERALD.position.z += 0.25 * k;
  push([GX + 7.6, 2.6, -21.2, GX - 0.4, 1.7, -16.8, 46], [GX + 7.2, 2.6, -20.9, GX - 0.4, 1.7, -16.8, 46], t, d); }, 'bites');
// 27 At sunset, he walked me home, and stopped at our gate.
const T27 = (T) => sg(T, LN[27].start - 0.3, WT(27, 'stopped') + 0.1);
const walkHome = (T) => { const k = T27(T), x = lerp(24, 0.6, k); A(mail, x, 7.6, -PI / 2, SW); A(milo, x + 3.4, 8.0, -PI / 2, SW); if (k < 1) { walkP(mail, T, 4.4, 0.34); walkP(milo, T + 0.3, 4.8, 0.34); } face(mail, 'smile'); face(milo, 'smile'); };
S(27, (t, d) => { md('dusk'); shadowHalf = 60; walkHome(_T); const x = mail.root.position.x; push([x - 11, 4.4, -1.0, x - 1.6, 3.6, 8.2, 50], [x - 10.6, 4.3, -1.2, x - 1.6, 3.6, 8.2, 50], t, d); });
const gate = (fm = 'smile', fl = 'smile') => { A(mail, 1.4, 7.45, -0.5, SW); A(milo, 0.0, 9.75, PI, SW); face(mail, fl); face(milo, fm); };
S(27, (t, d) => { md('dusk'); shadowHalf = 40; gate(); push([-4.0, 5.6, -0.4, 0.2, 4.2, 9.0, 48], [-3.7, 5.5, 0.2, 0.2, 4.2, 9.0, 48], t, d); }, 'stopped');
// 28 Can you keep a secret, Milo? If everybody knew, they'd all want Tuesday back.
S(28, (t, d) => { md('dusk'); gate('smile', 'smile'); mail.neck.rotation.x = 0.12; cu(mail, t, d, { dist: 6.6, yaw: 1.0, push: 0.4 }); });
S(28, (t, d) => { md('dusk'); gate('flat', 'happy'); mail.neck.rotation.x = 0.12; cu(mail, t, d, { dist: 6.8, yaw: -0.9, push: 0.4 }); }, 'Tuesday');
// 29 I promised. That night, I fell asleep the second my head touched the pillow.
S(29, (t, d) => { md('dusk'); gate('happy', 'smile'); milo.neck.rotation.x = 0.25 * pulse(t, 0.1, 0.5); cu(milo, t, d, { dist: 6.2, yaw: 0.9, push: 0.4 }); });
S(29, (t, d) => { bedroom(); inBed('sleep'); const h = wpos(milo.neck).add(V3(0, 0, -0.75)); push([h.x, h.y + 6.6, h.z + 1.8, h.x, h.y, h.z + 0.5, 44], [h.x, h.y + 6.0, h.z + 1.6, h.x, h.y, h.z + 0.5, 44], t, d); }, 'night');
// 30 When I woke up, it was Wednesday. Neighbours, kids, noise. Like nothing had happened.
S(30, (t, d) => { md('inday'); WDAY.visible = true; inBed(_T > LN[30].start + 0.25 ? 'shock' : 'sleep'); const h = wpos(milo.neck).add(V3(0, 0, -0.75)); push([h.x, h.y + 6.6, h.z + 1.8, h.x, h.y, h.z + 0.5, 44], [h.x, h.y + 6.0, h.z + 1.6, h.x, h.y, h.z + 0.5, 44], t, d); });
S(30, (t, d) => { dayAt(); shadowHalf = 60; busy(_T); A(gran, -14, -9.0, 0.3, SW); face(gran, 'smile'); push([-20, 9, 14, -2, 2.4, -6, 54], [-18.6, 8.6, 13, -2, 2.4, -6, 54], t, d); }, 'Neighbours');
S(30, (t, d) => { md('inday'); SUN1.visible = true; A(mom, 399.0, -4.6, 0.25, 0); face(mom, 'happy'); A(mochi, 402.4, -3.0, -0.4, 0); face(mochi, 'happy'); mochi.air = Math.abs(sin(t * 8)) * 0.5; push([400.0, 6.8, 9.6, 400.0, 5.4, -4.5, 56], [400.0, 6.7, 8.8, 400.0, 5.4, -4.5, 56], t, d); }, 'Like');
// 31 Outside school, Dash gave me a funny look.
S(31, (t, d) => { dayAt(); shadowHalf = 50; schoolKids('smile', 'flat'); dash.neck.rotation.z = -0.15; push([86.4, 5.4, 4.0, 86.6, 4.2, -12, 56], [86.4, 5.3, 3.2, 86.6, 4.2, -12, 56], t, d); });
// 32 Hey. What did you do yesterday?
S(32, (t, d) => { dayAt(); schoolKids('smile', 'flat'); dash.neck.rotation.z = -0.15; cu(dash, t, d, { dist: 6.8, yaw: 0.3, push: 0.4 }); });
// 33 Yesterday? There was no yesterday.
S(33, (t, d) => { dayAt(); schoolKids('happy', 'flat'); cu(milo, t, d, { dist: 6.4, yaw: -0.3, push: 0.5 }); });
// 34 Across the street, the mailman was on his round. He didn't look up. He just touched his cap.
const mailX34 = (T) => 92 - (T - LN[34].start) * 1.4;
S(34, (t, d) => { dayAt(); shadowHalf = 60; schoolKids('smile', 'flat'); milo.neck.rotation.y = -0.5; dash.neck.rotation.y = 0.6; mailWalks(mailX34(_T), _T, 8.4, -PI / 2, 'smile'); push([80.0, 6.5, -19.0, 89.5, 3.6, 8.4, 50], [80.4, 6.4, -18.5, 89.5, 3.6, 8.4, 50], t, d); });
S(34, (t, d) => { dayAt(); shadowHalf = 40; const T0 = WT(34, 'touched'); mailWalks(mailX34(_T), _T, 8.4, -PI / 2, 'smile'); capTouch(mail, pulse(_T, T0 - 0.1, 1.0) * 1.8); cu(mail, t, d, { dist: 8.0, yaw: -0.15, push: 0.3, up: 0.4 }); }, 'touched');
// 35 And now, every Monday night, I leave a sandwich in our mailbox. Tuesdays are long, and Gerald eats everything.
const EV35 = { open: WT(35, 'leave') - 0.3, act: WT(35, 'sandwich') + 0.25, close: WT(35, 'mailbox') + 0.4, put: SANDW };
S(35, (t, d) => { night(); MBSPOT.intensity = 160; boxAct(milo, _T, EV35); face(milo, 'smile'); push([-7.0, 5.6, 13.4, -4.4, 4.0, 8.4, 46], [-6.8, 5.5, 13.0, -4.4, 4.0, 8.4, 44], t, d); });
S(35, (t, d) => { night(); shadowHalf = 50; MBSPOT.intensity = 160; mbox(0, 0); A(milo, -0.4, 7.9, -0.9, SW); face(milo, 'happy');
  push([-12, 6.0, -6.0, -2, 3.4, 9.5, 50], [-11.4, 5.9, -5.4, -2, 3.4, 9.5, 50], t, d); }, 'Tuesdays');
S(35, (t, d) => { night(); MBSPOT.intensity = 160; const p = mbW(0, 0, 0); duck(GERALD, p.x + 0.4, SW, p.z - 2.0, 0.15, { s: 1.35, nod: -0.55 + 0.05 * sin(t * 3), turn: 0.15 * sin(t * 1.7), peep: 0.4 * pulse(t, 1.0, 0.3) });
  push([p.x + 5.2, 2.4, p.z - 3.4, p.x + 0.4, 3.0, p.z - 1.0, 50], [p.x + 4.8, 2.4, p.z - 3.3, p.x + 0.4, 3.0, p.z - 1.0, 50], t, d); }, 'Gerald');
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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom }, MILO_TALKS = new Set([17, 19, 33]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', mom: 'talk', milo: 'talk', mailman: 'talk' };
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
  inDoor.rotation.y = 0; oreset(); MBSPOT.color.set('#fff3c4'); ALL.forEach(c => { c.body.scale.set(1, 1, 1); c.root.rotation.order = 'XYZ'; });
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull(); if (nightOn) { NFILL.position.copy(camera.position).add(V3(0, 4, 0)); NFILL.intensity = 22; NFILL.color.set('#a9bcff'); } nightOn = false;
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(false, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t); window.SHOTI = shots.map(s => s.i);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
