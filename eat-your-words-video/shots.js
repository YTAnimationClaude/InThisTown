// ====================== EAT YOUR WORDS: shots cut on the narration's word timings ======================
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
// eat one letter: u = 0 held low, 0.25..0.45 up to the mouth, 0.45..0.75 at the mouth (a bite, chewing), then back down. The letter faces forward.
// place g (a child of the forearm) so that its origin is at world point P with world rotation q
function holdQ(g, c, side, P, q) { const el = side === 'R' ? c.aR.el : c.aL.el; g.visible = true; el.updateWorldMatrix(true, false); el.getWorldQuaternion(_qa); g.position.copy(el.worldToLocal(P.clone())); g.quaternion.copy(_qa.invert()).multiply(q); }
const _Y = new THREE.Vector3(0, 1, 0), _bm = new THREE.Matrix4();
// eat one letter: u = 0 held low and upright, 0.25..0.45 up to the side of the face, 0.45..0.75 its end at the lips (a bite, chewing), then back down.
// The elbow may not bend past 0.8 rad, so the fist stays beside the face and the letter reaches across from the fist to the mouth.
function munch(c, H, L, ch, u, o = {}) { setHeld(L, ch); const side = o.side || 'R', sg = side === 'R' ? 1 : -1, fw = fwd(c), sd = rgt(c).multiplyScalar(sg);
  const k = u < 0.25 ? 0 : u < 0.45 ? sm((u - 0.25) / 0.2) : u < 0.75 ? 1 : 1 - sm((u - 0.75) / 0.25);
  const M0 = mouthAt(c), Flow = M0.clone().addScaledVector(fw, 0.9).addScaledVector(sd, 0.95).addScaledVector(_Y, -0.95), Fhi = M0.clone().addScaledVector(sd, 0.95).addScaledVector(fw, 0.4).addScaledVector(_Y, -0.55);
  reach(c, side, Flow.lerp(Fhi, k), [0, -0.85, 0], [1.0, -0.35, 0.0]); const F = fistW(c, side);
  const U = _Y.clone().lerp(M0.clone().sub(F).normalize(), k).normalize(), n0 = fw.clone().multiplyScalar(0.85).addScaledVector(sd, 0.5 * k), n = n0.addScaledVector(U, -n0.dot(U)).normalize(), r = new THREE.Vector3().crossVectors(U, n);
  const q = new THREE.Quaternion().setFromRotationMatrix(_bm.makeBasis(r, U, n)); holdQ(H, c, side, F.clone().addScaledVector(U, 0.12 + 3.5 * L.pitch), q);
  const chew = k > 0.9 && u > 0.47; if (!o.keepFace) face(c, chew ? (((u - 0.47) * 11) % 1 < 0.5 ? (o.open || 'talk') : (o.chew || 'sad')) : (o.f || 'flat')); }

// ---------- places ----------
const SW = -9.25, SWY = 0.3;
const town = () => { mood('day'); shadowHalf = 40; };
const kit = (m = 'kitchen') => { mood(m); kLight.intensity = m === 'knight' ? 46 : m === 'kdusk' ? 30 : 16; shadowHalf = 22; };
const stand = (c, x, z, ry, f = 'smile', y = 0) => { A(c, x, z, ry, y); face(c, f); return c; };
const walkS = (c, x, z, ry, f = 'smile') => stand(c, x, z, ry, f, SWY);
const look = (c, yaw = 0, pitch = 0) => { c.neck.rotation.y = yaw; c.neck.rotation.x = pitch; };
const SEAT = { milo: [KX, 146.4, 0], mochi: [695.2, 149.4, PI / 2], mom: [704.8, 149.4, -PI / 2] };
function sitAt(c, seat, f = 'smile') { const [x, z, ry] = seat; if (c.body.userData.tail) c.body.userData.tail.visible = false; Fl(c, x, 2.905, z, 0, ry, 0); sitP(c, 1.5); face(c, f); c.aR.sh.rotation.set(-0.1, 0, 0.1); c.aL.sh.rotation.set(-0.1, 0, -0.1); return c; }
// sitting on the floor, knees up
function floorSit(c, x, z, ry, f = 'happy') { Fl(c, x, 1.16, z, 0, ry, 0); if (c.body.userData.tail) c.body.userData.tail.visible = false; for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.5; l.el.rotation.x = 0.12; } face(c, f); return c; }
const trayOn = (T, x, y, z, ry = 0) => { T.visible = true; T.position.set(x, y, z); T.rotation.set(0, ry, 0); };
const MEANT = [KX, KTOP, 149.0];                        // the crackers in front of Milo at the table
const KINDT = [698.4, KTOP, 150.7];                     // Grandma's cookies in front of Mochi
// how many of Milo's crackers are left: the letters in order Y O U ' R E S U C H A B A B Y, eaten one after another
const MEANORD = "YOU'RESUCHABABY";
const meanLeft = (n) => lettersShow(MEAN, (i) => i >= n);
// the oven's tray slides out: k 0 inside .. 1 on the counter in front of the oven
const ovenTray = (T, k) => trayOn(T, OVX, KTOP + 0.02, lerp(OVIN.z, 145.0, sm(k)), -PI / 2);
const ovenCam = (t, d, a = [702.4, 7.0, 154.0, OVX - 0.4, 6.4, OVF, 46], b = [702.8, 6.9, 153.0, OVX - 0.4, 6.4, OVF, 46]) => push(a, b, t, d);
const dingAt = (t, t0, s = 3.2) => { const k = (t - t0) / 1.1; if (k > 0 && k < 1) { ding(k, OVX, 10.4, OVF + 0.9, s); return 1; } return 0; };

// ======================================================================================================
// 0 In this town, you have to eat your words.
S(0, (t, d) => { town(); walkS(t2, -4 + t * 1.3, SW, PI / 2, 'smile'); walkP(t2, t, 4.2, 0.3); walkS(k1, 14 - t * 1.1, SW + 0.6, -PI / 2, 'smile'); walkP(k1, t, 4.6, 0.3);
  push([7.5, 6.2, 16, 6, 7.2, -20, 50], [7.2, 6.4, 11.5, 6, 7.4, -20, 48], t, d); });
S(0, (t, d) => { town(); walkS(t2, 8.0, SW, 0.15, 'flat'); munch(t2, HT2, HL_T2, 'W', 0.3 + Math.min(0.4, t * 0.5), { chew: 'sad' }); cu(t2, t, d, { dist: 6.8, yaw: 0.25, push: 0.4, ty: -0.3 }); }, 'eat');
// 1 Say something mean, and a minute later, the nearest oven goes ding.
S(1, (t, d) => { town(); walkS(k2, 20.0, SW, PI / 2 - 0.45, 'talk'); walkS(k1, 24.6, SW + 0.2, -PI / 2 + 0.45, 'sad'); pointArm(k2, 'R', headP(k1).add(new THREE.Vector3(0, -0.8, 0)));
  face(k2, (t * 6) % 1 < 0.5 ? 'talk' : 'happy'); look(k1, 0, 0.2); push([21.6, 5.2, 2.4, 21.7, 3.9, SW, 56], [21.6, 5.0, 1.6, 21.7, 3.9, SW, 54], t, d); });
S(1, (t, d, wt) => { kit(); oven(0, ramp(t, 0.0, 0.8), dingAt(t, wt('ding') + 0.05)); ovenCam(t, d); }, 'oven');
// 2 Inside, there is a tray of crackers. One for every letter you said. Grey, lumpy, and still warm.
S(2, (t, d) => { kit(); oven(ramp(t, 0.1, 0.9), 0.7); ovenTray(TRAY0, 0); push([707.4, 6.4, 151.0, OVX, 3.6, OVF - 1.0, 40], [707.7, 6.2, 150.0, OVX, 3.6, OVF - 1.0, 40], t, d); });
S(2, (t, d) => { kit(); oven(1, 0.5); ovenTray(TRAY0, 1); push([706.2, 8.0, 145.0, OVX, KTOP, 145.0, 36], [706.6, 7.6, 145.0, OVX, KTOP, 145.0, 36], t, d); }, 'One');
S(2, (t, d) => { kit(); oven(1, 0.5); ovenTray(TRAY0, 1); push([707.8, 4.9, 145.4, OVX + 0.1, KTOP + 0.05, 145.0, 30], [708.1, 4.75, 145.3, OVX + 0.1, KTOP + 0.05, 145.0, 30], t, d); }, 'Grey');
// 3 And you have to eat every single one. They taste like burnt socks.
S(3, (t, d) => { town(); walkS(k2, 20.0, SW, 0.2, 'flat'); walkS(k1, 24.4, SW + 0.2, -0.4, 'smile'); look(k1, -0.5, 0); munch(k2, HK2, HL_K2, ['Y', 'O', 'U'][Math.min(2, Math.floor(t / 1.1))], (t / 1.1) % 1, { chew: 'sad' });
  push([20.6, 5.0, 0.8, 21.4, 4.2, SW, 46], [20.6, 4.9, 0.0, 21.4, 4.2, SW, 46], t, d); });
S(3, (t, d) => { town(); walkS(k2, 20.0, SW, 0.2, 'sad'); munch(k2, HK2, HL_K2, 'S', 0.55 + t * 0.1, { chew: 'sad' }); cu(k2, t, d, { dist: 5.6, yaw: 0.2, push: 0.3, ty: -0.25 }); }, 'burnt');
// 4 So people here are very polite. The mailman says good morning to everybody. Twice.
function wave(c, side, t, k = 1) { const l = side === 'R' ? c.aR : c.aL, s = side === 'R' ? 1 : -1; l.sh.rotation.set(-0.35 * k, 0, s * (2.5 * k)); l.el.rotation.set(0, 0, s * 0.5 * Math.sin(t * 9) * k); }
S(4, (t, d) => { town(); walkS(t2, 36, SW, 0.35, 'happy'); wave(t2, 'R', t); walkS(k1, 42.5, SW + 0.4, -0.3, 'happy'); wave(k1, 'L', t + 1); walkS(gran, 46.5, SW, -0.6, 'smile');
  push([41, 6.0, 9.0, 41, 4.0, SW, 52], [41, 5.9, 8.0, 41, 4.0, SW, 52], t, d); });
S(4, (t, d) => { town(); const x = 30 + t * 1.9; walkS(mail, x, SW + 0.4, PI / 2, 'smile'); walkP(mail, t, 4.4, 0.3); const k = pulse(t, 0.2, 1.4); wave(mail, 'R', t, Math.min(1, k * 1.6)); look(mail, -0.5, 0);
  walkS(t2, 37.6, SW - 0.3, -0.7, 'happy'); push([x + 2.0, 5.4, 3.0, x + 2.6, 4.0, SW, 46], [x + 3.4, 5.4, 3.0, x + 3.6, 4.0, SW, 46], t, d); }, 'mailman');
S(4, (t, d) => { town(); walkS(mail, 37.0, SW + 0.4, -PI / 2 - 0.3, 'smile'); wave(mail, 'R', t, Math.min(1, ramp(t, 0.05, 0.25))); look(mail, -0.2, 0); walkS(t2, 33.6, SW - 0.2, PI / 2 - 0.4, 'shock');
  push([35.4, 5.0, 2.2, 35.3, 4.2, SW, 54], [35.4, 5.0, 1.8, 35.3, 4.2, SW, 54], t, d); }, 'Twice');
// 5 Except Mister Pell. Mister Pell buys his jam by the bucket, just to get them down.
const PB = [49.0, 2.62, -8.65];
function pellBench(t, u) { Fl(pell, PB[0], PB[1], PB[2], 0, 0, 0); sitP(pell, 1.5); trayOn(JAM, 51.9, 1.625, -9.45); pell.aL.sh.rotation.set(-0.2, 0, -0.1);
  // the cracker goes into the bucket, then up to his mouth
  const dip = u < 0.3 ? sm(u / 0.3) : u < 0.45 ? 1 : 0; if (dip > 0 && u < 0.45) { setHeld(HL_PELL, 'G'); reach(pell, 'R', new THREE.Vector3(51.9, 4.3 - 0.3 * dip, -9.4)); const F = fistW(pell, 'R'); holdQ(HPELL, pell, 'R', F.clone().add(new THREE.Vector3(0, -0.62, 0)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, PI))); face(pell, 'flat'); }
  else munch(pell, HPELL, HL_PELL, 'G', 0.25 + (u - 0.45) / 0.55 * 0.75, { chew: 'sad' }); }
S(5, (t, d) => { town(); pellBench(t, Math.min(1, t / d)); push([45.8, 4.4, -0.6, 49.8, 3.6, -9.0, 44], [46.2, 4.4, -1.4, 49.8, 3.6, -9.0, 44], t, d); });
S(5, (t, d) => { town(); pellBench(t, Math.min(1, 0.1 + t / (d * 1.2))); push([52.8, 4.8, -3.2, 50.8, 3.0, -9.0, 40], [52.5, 4.7, -3.7, 50.8, 3.1, -9.0, 40], t, d); }, 'bucket');

// ---------- the kitchen: Mochi draws Milo ----------
function mochiDraws(t, f = 'happy', yaw = 0) { sitAt(mochi, SEAT.mochi, f); trayOn(DRAW_TABLE, 697.6, KTOP + 0.012, 149.4); DRAW_TABLE.rotation.order = 'YXZ'; DRAW_TABLE.rotation.set(-PI / 2, yaw, 0); look(mochi, 0, 0.45);
  reach(mochi, 'R', new THREE.Vector3(697.3 + 0.18 * Math.sin(t * 7), KTOP + 1.05, 148.5 + 0.15 * Math.cos(t * 5))); const F = fistW(mochi, 'R'); holdQ(HCRAY, mochi, 'R', F.clone().add(new THREE.Vector3(0.05, -0.42, 0.0)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.12))); }
// 6 Last Tuesday, Mochi drew a picture of me. She gave me a nose like a potato.
S(6, (t, d) => { kit(); mochiDraws(t, 'happy', 2.36); stand(milo, 702.2, 154.6, -2.5, 'smile'); look(milo, 0, 0.3); push([701.4, 6.6, 146.0, 697.0, 4.0, 150.0, 46], [701.0, 6.5, 146.4, 697.0, 4.0, 150.0, 46], t, d); });
S(6, (t, d) => { kit(); mochiDraws(t); push([697.6, 6.6, 151.4, 697.6, KTOP, 149.4, 24], [697.6, 6.2, 151.1, 697.6, KTOP, 149.4, 24], t, d); }, 'nose');
// 7 It's you! Do you like it?   (Mochi holds the drawing up to Milo)
function showDraw(c, H, C, ry) { const rt = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry)); const R = C.clone().addScaledVector(rt, 0.95).add(new THREE.Vector3(0, -0.5, 0)), Lp = C.clone().addScaledVector(rt, -0.95).add(new THREE.Vector3(0, -0.5, 0));
  reach(c, 'R', R, [0, -0.85, 0], [1.0, -0.5, 0], 0.2); reach(c, 'L', Lp, [0, -0.85, 0], [1.0, -0.5, 0], 0.2); const f = fistW(c, 'R'); holdW(H, c, 'R', [C.x - f.x, C.y - f.y, C.z - f.z], [0, ry, 0]); }
// the drawing faces the way `ry` points (its picture side), centred at C
function mochiShows(f = 'happy', k = 1) { stand(mochi, 697.6, 154.4, 0.9, f); const C = rel(mochi, 1.9, 0, 3.9 * k + 2.6 * (1 - k)); showDraw(mochi, HDRAW_M, C, 0.9); }
S(7, (t, d) => { kit(); mochiShows('happy', ramp(t, 0, 0.4)); stand(milo, 701.4, 156.4, -2.2, 'smile'); look(milo, 0, 0.15); push([696.6, 5.0, 160.0, 698.2, 4.4, 154.0, 40], [696.8, 4.9, 159.2, 698.2, 4.4, 154.0, 40], t, d); });
// 8 I should have said thank you. Instead, I said this.
S(8, (t, d) => { kit(); mochiShows('happy'); stand(milo, 701.4, 156.4, -2.2, 'flat'); look(milo, 0.1, 0.12); cu(milo, t, d, { dist: 6.6, yaw: -0.75, push: 0.4 }); });
// 9 That's a baby drawing. You're such a baby.   (Milo says it, on screen)
S(9, (t, d) => { kit(); mochiShows('happy'); stand(milo, 701.4, 156.4, -2.2, 'flat'); look(milo, 0.05, 0.12); pointArm(milo, 'R', rel(mochi, 0.6, 0, 3.4));
  push([696.2, 8.2, 152.6, 701.4, 5.0, 156.4, 44], [696.5, 8.1, 152.8, 701.4, 5.0, 156.4, 44], t, d); });
S(9, (t, d) => { kit(); mochiShows('sad', 1 - ramp(t, 0.15, 0.6) * 0.8); look(mochi, 0, 0.1); cu(mochi, t, d, { dist: 6.4, yaw: 0.35, push: 0.4, ty: -0.3 }); }, 'such');
// 10 Mochi didn't cry. She just looked at the oven.
S(10, (t, d) => { kit(); stand(mochi, 697.6, 154.4, 0.9, 'sad'); look(mochi, 0, 0.12); cu(mochi, t, d, { dist: 6.0, yaw: 0.25, push: 0.3, ty: -0.2 }); });
S(10, (t, d) => { kit(); stand(mochi, 697.6, 154.4, 0.9 + 1.4 * ramp(t, 0.05, 0.5), 'sad'); stand(milo, 701.4, 156.4, -2.2, 'flat'); look(milo, 1.0 * ramp(t, 0.4, 0.5), 0);
  push([694.6, 6.6, 159.4, 704.0, 4.6, 147.0, 50], [694.9, 6.5, 158.8, 704.0, 4.6, 147.0, 50], t, d); }, 'looked');
S(10, (t, d) => { kit(); oven(0, ramp(t, 0.0, 0.6)); ovenCam(t, d); }, 'oven');
// 11 Ding.
S(11, (t, d) => { kit(); oven(0, 1, dingAt(t, 0.05) ? 1 : 0); dingAt(t, 0.05, 4.4); stand(milo, 701.4, 156.4, -2.2 + 1.2, 'shock'); stand(mochi, 697.6, 154.4, 2.3, 'flat');
  push([694.0, 9.0, 159.0, 706.0, 6.0, 145.0, 54], [694.2, 8.8, 158.6, 706.0, 6.0, 145.0, 54], t, d); });
// 12 Milo. Oven. Now.
S(12, (t, d) => { kit(); stand(mom, 693.2, 154.6, 1.2, 'flat'); pointArm(mom, 'R', new THREE.Vector3(OVX, 4.6, OVF + 1)); cu(mom, t, d, { dist: 7.4, yaw: -0.45, push: 0.5, tx: 0.6 }); });
// 13 Mom pulled out the tray. Fourteen crackers. You're such a baby. Even the little apostrophe.
function momPulls(t, k) { stand(mom, 707.5, 145.6, PI / 2, 'flat'); MITTS[0].visible = true; oven(1, 0.5); ovenTray(TRAYM1, k);
  const z = TRAYM1.position.z; reach(mom, 'R', new THREE.Vector3(709.25, KTOP + 0.85, Math.max(144.3, z - 0.3)), [0, -0.85, 0], [1.0, -0.4, 0]); look(mom, 0, 0.15); }
S(13, (t, d) => { kit(); momPulls(t, ramp(t, 0.2, 1.1)); stand(milo, 702.4, 154.8, 2.6, 'flat'); push([710.8, 5.6, 150.6, 707.9, 4.6, 145.0, 44], [710.8, 5.55, 150.0, 707.9, 4.6, 145.0, 44], t, d); });
S(13, (t, d) => { kit(); trayOn(TRAYM1, ...MEANT); push([KX, 9.2, 153.4, KX, KTOP, 149.05, 34], [KX, 8.9, 153.1, KX, KTOP, 149.05, 34], t, d); }, 'Fourteen');
S(13, (t, d) => { kit(); trayOn(TRAYM1, ...MEANT); const p = wpos(TRAYM1).add(new THREE.Vector3(0.18, 0, -0.52)); push([p.x + 0.1, p.y + 2.9, p.z + 2.4, p.x, p.y + 0.05, p.z + 0.2, 28], [p.x + 0.1, p.y + 2.6, p.z + 2.1, p.x, p.y + 0.05, p.z + 0.2, 28], t, d); }, 'apostrophe');
// 14 Do you know how long it takes to eat a whole sentence? All evening.
function miloEats(t, n, ch, u, f = 'flat') { sitAt(milo, SEAT.milo, f); trayOn(TRAYM1, ...MEANT); meanLeft(n); munch(milo, HMILO, HL_MILO, ch, u, { chew: 'sad', f }); }
S(14, (t, d) => { kit(); miloEats(t, 1, 'Y', 0.15 + t * 0.25); push([KX + 1.6, 5.6, 157.6, KX, 4.2, 147.8, 40], [KX + 1.4, 5.5, 156.6, KX, 4.2, 147.8, 40], t, d); });
S(14, (t, d) => { kit(t > 0.6 ? 'kdusk' : 'kitchen'); clockAt(5.5 + 2.5 * sm(t / d)); push([707.2, 9.4, 154.8, 709, 9.6, KF, 34], [707.6, 9.5, 155.6, 709, 9.6, KF, 34], t, d); }, 'All');
// 114 Chew, Milo. Every letter.
S(114, (t, d) => { kit('kdusk'); miloEats(t, 5, 'R', 0.55, 'flat'); stand(mom, 705.6, 145.4, -1.0, 'flat'); look(mom, 0.1, 0.25); push([696.4, 5.6, 156.8, 701.6, 4.4, 147.4, 50], [696.8, 5.5, 156.0, 701.6, 4.4, 147.4, 50], t, d); });
// 15 The S tasted like a sock. The B tasted like two socks. And the Y had pointy bits.
S(15, (t, d) => { kit('kdusk'); miloEats(t, 7, 'S', 0.35 + t * 0.3); cu(milo, t, d, { dist: 6.2, yaw: 0.0, push: 0.3, ty: -0.25 }); });
S(15, (t, d) => { kit('kdusk'); miloEats(t, 12, 'B', 0.35 + t * 0.3); cu(milo, t, d, { dist: 6.6, yaw: -0.75, push: 0.3, ty: -0.3 }); }, 'B');
S(15, (t, d) => { kit('kdusk'); miloEats(t, 15, 'Y', 0.4 + t * 0.25, 'sad'); cu(milo, t, d, { dist: 5.4, yaw: 0.25, push: 0.3, ty: -0.25 }); }, 'Y');
// 16 And the whole time, Mochi didn't say a word. Her drawing was in the bin.
S(16, (t, d) => { kit('kdusk'); sitAt(mochi, SEAT.mochi, 'sad'); look(mochi, 0, 0.4); miloEats(t, 15, 'Y', 0.9); HMILO.visible = false;
  push([702.6, 6.0, 151.8, 696.2, 4.6, 149.4, 40], [702.2, 5.9, 151.6, 696.2, 4.6, 149.4, 40], t, d); });
S(16, (t, d) => { kit('kdusk'); trayOn(BALL, 692.6, 2.32, 145.2); push([694.6, 5.6, 149.4, 692.6, 2.2, 145.2, 32], [694.4, 5.3, 148.8, 692.6, 2.2, 145.2, 32], t, d); }, 'drawing');
// 17 Then Grandma came in, took the drawing out of the bin, and smoothed it flat.
S(17, (t, d) => { kit('kdusk'); const k = ramp(t, 0.3, 0.7); stand(gran, 694.6, 145.8, -PI / 2 - 0.35, 'smile'); look(gran, 0, 0.45); const P = new THREE.Vector3(692.6, 2.6 + 1.3 * k, 145.3);
  reach(gran, 'L', P, [0, -0.85, 0], [1.0, -0.4, 0], 0.45); const F = fistW(gran, 'L'); trayOn(BALL, F.x, F.y - 0.32, F.z); sitAt(mochi, SEAT.mochi, 'sad'); push([690.2, 6.6, 144.2, 694.0, 4.0, 145.8, 50], [690.4, 6.5, 144.3, 694.0, 4.0, 145.8, 50], t, d); });
function granSmooths(t) { stand(gran, 698.4, 153.7, PI, 'smile'); look(gran, 0, 0.45); trayOn(DRAW_TABLE, 697.5, KTOP + 0.012, 151.4); DRAW_TABLE.rotation.set(-PI / 2, 0, 0);
  const s = Math.sin(t * 5); reach(gran, 'R', new THREE.Vector3(697.4 + 0.3 * s, KTOP + 0.6, 151.6), [0, -0.85, 0], [1.0, -0.4, 0]); }
S(17, (t, d) => { kit('kdusk'); granSmooths(t); push([697.0, 8.0, 147.4, 697.6, 3.9, 152.4, 44], [697.1, 7.8, 147.8, 697.6, 3.9, 152.4, 44], t, d); }, 'smoothed');
// 18 Well. What a lovely drawing.
S(18, (t, d) => { kit('kdusk'); stand(gran, 698.6, 154.3, PI + 0.5, 'smile'); showDraw(gran, HDRAW_G, rel(gran, 1.9, 0, 4.6), PI + 0.5); look(gran, 0, 0.1);
  sitAt(mochi, SEAT.mochi, 'flat'); look(mochi, 0.9, -0.1); cu(gran, t, d, { dist: 7.8, yaw: -0.35, push: 0.4, ty: -0.3 }); });
// 19 Ding.
S(19, (t, d) => { kit('kdusk'); oven(0, 1, dingAt(t, 0.05) ? 1 : 0); dingAt(t, 0.05, 3.0); stand(gran, 698.4, 155.2, PI + 1.2, 'smile'); sitAt(mochi, SEAT.mochi, 'shock'); look(mochi, 1.2, -0.1); stand(milo, 701.6, 154.8, 2.2, 'shock');
  push([693.4, 9.4, 158.6, 704.6, 5.0, 146.0, 56], [693.6, 9.2, 158.2, 704.6, 5.0, 146.0, 56], t, d); });
// 20 This time the tray was gold. Cookies, warm and sweet, spelling every word she'd said.
S(20, (t, d) => { kit('kdusk'); oven(ramp(t, 0.0, 0.7), 1); ovenTray(TRAYK, ramp(t, 0.5, 1.2)); push([706.4, 6.6, 151.4, OVX, 3.6, 144.4, 42], [706.7, 6.4, 150.6, OVX, 3.6, 144.4, 42], t, d); });
S(20, (t, d) => { kit('kdusk'); trayOn(TRAYK, ...KINDT); push([KINDT[0], 9.8, 155.4, KINDT[0], KTOP, 150.75, 32], [KINDT[0], 9.5, 155.1, KINDT[0], KTOP, 150.75, 32], t, d); }, 'Cookies');
S(20, (t, d) => { kit('kdusk'); trayOn(TRAYK, ...KINDT); lettersShow(KIND, (i) => i !== 7); sitAt(mochi, SEAT.mochi, 'happy'); munch(mochi, HMOCHI, HL_MOCHI, 'L', 0.3 + t * 0.35, { chew: 'happy', f: 'happy', open: 'shock' });
  cu(mochi, t, d, { dist: 6.4, yaw: -0.3, push: 0.4, ty: -0.3 }); }, 'spelling');
// 21 Kind words bake too, dear. Nobody ever mentions that part.
S(21, (t, d) => { kit('kdusk'); stand(gran, 698.6, 154.3, PI + 0.9, 'smile'); look(gran, 0.2, 0.05); cu(gran, t, d, { dist: 7.0, yaw: 0.3, push: 0.4 }); });
// 22 So I took a big breath.
S(22, (t, d) => { kit('kdusk'); stand(milo, 701.6, 154.8, -1.6, 'flat'); const b = pulse(t, 0.2, 1.0); milo.neck.rotation.x = -0.15 * b; milo.aR.sh.rotation.z = 0.1 + 0.25 * b; milo.aL.sh.rotation.z = -0.1 - 0.25 * b; cu(milo, t, d, { dist: 6.2, yaw: -0.2, push: 0.5 }); });
// 23 Mochi, I'm sorry. Your drawing is the best ... and...   (Milo says it, on screen)
function apology(t) { stand(milo, 698.9, 154.6, -1.2, 'flat'); sitAt(mochi, SEAT.mochi, 'flat'); look(mochi, 0.9, -0.15); look(milo, 0, 0.1); const g = Math.sin(t * 2.2);
  milo.aR.sh.rotation.set(-0.9 - 0.3 * g, 0, 0.45); milo.aR.el.rotation.set(-0.5, 0, 0); milo.aL.sh.rotation.set(-0.9 + 0.3 * g, 0, -0.45); milo.aL.el.rotation.set(-0.5, 0, 0); }
S(23, (t, d) => { kit('kdusk'); apology(t); cu(milo, t, d, { dist: 9.4, yaw: -0.1, push: 0.6, ty: -0.9 }); });
S(23, (t, d) => { kit('kdusk'); apology(t); face(mochi, 'happy'); cu(mochi, t, d, { dist: 6.2, yaw: 0.45, push: 0.3, ty: -0.2 }); }, 'funniest');
S(23, (t, d) => { kit('kdusk'); apology(t); cu(milo, t, d, { dist: 7.0, yaw: -0.3, push: 0.5 }); }, 'potatoes');
// 24 I kept going for six whole minutes. I even said her socks were nice. Mom had to sit down.
S(24, (t, d) => { kit('knight'); clockAt(8 + 0.1 * t); MHAND.rotation.z = (t / d) * TAU * 1.0; push([707.6, 9.4, 155.4, 709, 9.6, KF, 32], [707.8, 9.5, 155.8, 709, 9.6, KF, 32], t, d); });
S(24, (t, d) => { kit('knight'); apology(t + 3); face(mochi, 'happy'); cu(milo, t, d, { dist: 7.0, yaw: -0.6, push: 0.4, ty: -0.4 }); }, 'socks');
S(24, (t, d) => { kit('knight'); const k = ramp(t, 0.05, 0.35); sitAt(mom, SEAT.mom, 'shock'); mom.root.position.y += 0.5 * (1 - k); look(mom, 0, -0.15); mom.aR.sh.rotation.set(-0.1, 0, 0.25); mom.aL.sh.rotation.set(-0.1, 0, -0.25);
  push([697.6, 5.8, 150.4, 704.0, 4.4, 149.5, 46], [697.9, 5.75, 150.3, 704.0, 4.4, 149.5, 46], t, d); }, 'Mom');
// 25 Ding.   (the biggest one)
S(25, (t, d) => { kit('knight'); oven(0, 1, 1); const sh = 0.06 * Math.sin(t * 50) * (1 - Math.min(1, t)); push([701.6 + sh, 7.0, 155.2, OVX - 0.6, 6.4 + sh, OVF, 50], [701.9, 6.9, 154.6, OVX - 0.6, 6.4, OVF, 50], t, d); dingAt(t, 0.02, 4.0); DINGS.position.y = 9.9; });
// 26 The tray came out. And kept coming out. Along the counter, off the end, and across the kitchen floor.
const familyWatch = () => { sitAt(mom, SEAT.mom, 'shock'); look(mom, 0.9, 0); stand(gran, 696.2, 155.4, 2.4, 'shock'); stand(milo, 702.8, 155.0, 2.2, 'shock'); stand(mochi, 699.5, 156.0, 2.5, 'shock'); };
S(26, (t, d, wt) => { kit('knight'); oven(1, 1); stripOut(0.02 + 0.13 * sm(t / d)); familyWatch(); push([706.4, 7.6, 152.8, 710.2, 3.8, 146.0, 46], [706.5, 7.5, 153.2, 710.2, 3.8, 146.6, 46], t, d); });
S(26, (t, d) => { kit('knight'); oven(1, 1); stripOut(0.15 + 0.2 * sm(t / d)); familyWatch(); push([703.0, 9.6, 156.6, 710.0, 2.0, 151.0, 50], [702.6, 9.4, 157.4, 709.4, 1.6, 153.0, 50], t, d); }, 'kept');
S(26, (t, d) => { kit('knight'); oven(1, 1); stripOut(0.35 + 0.65 * sm(Math.min(1, t / (d - 0.3)))); familyWatch(); push([694.0, 13.0, 143.8, 701.0, 0.5, 154.0, 60], [694.4, 12.8, 144.4, 701.0, 0.5, 154.0, 58], t, d); }, 'Along');
// 27 That's a lot of nice.
S(27, (t, d) => { kit('knight'); oven(1, 0.6); stripOut(1); familyWatch(); face(mochi, 'happy'); cu(mochi, t, d, { dist: 6.2, yaw: 0.2, push: 0.4, ty: -0.2 }); });
// 28 We ate it together, all four of us, sitting on the floor. Mochi started with the word sorry. It took all evening again. Nobody minded.
const FL = [[708.6, 154.5, 0.05], [704.2, 154.6, -0.05], [699.8, 154.5, 0.05], [694.8, 154.4, 0.1]];
function floorFamily(t, f = 'happy') { stripOut(1); oven(1, 0.4); [mom, gran, milo, mochi].forEach((c, i) => { const [x, z, ry] = FL[i]; floorSit(c, x, z, ry, f); });
  for (const [c, H, L, ch, ph, op] of [[mom, HMOM, HL_MOM, 'N', 0.0, 'talk'], [mochi, HMOCHI, HL_MOCHI, 'S', 0.55, 'shock']]) munch(c, H, L, ch, (t * 0.45 + ph) % 1, { chew: 'happy', f: 'happy', open: op });
  face(gran, ((t * 0.7) % 1) < 0.5 ? 'smile' : 'shock'); face(milo, 'happy'); look(milo, -0.4, 0.2); look(gran, 0.3, 0.1); }
S(28, (t, d) => { kit('knight'); floorFamily(t); push([710.2, 9.8, 159.4, 702.0, 1.8, 155.0, 58], [709.9, 9.6, 159.4, 702.0, 1.8, 155.0, 56], t, d); });
S(28, (t, d) => { kit('knight'); floorFamily(t + 1.3); const h = headP(mochi); push([h.x - 3.4, h.y + 0.6, h.z + 3.6, h.x, h.y - 0.4, h.z, 38], [h.x - 3.1, h.y + 0.55, h.z + 3.3, h.x, h.y - 0.4, h.z, 38], t, d); }, 'Mochi');
S(28, (t, d) => { kit('knight'); floorFamily(t + 3); clockAt(10 + t); push([701.0, 12.6, 147.0, 701.5, 0.5, 156.5, 58], [701.2, 12.4, 147.4, 701.5, 0.5, 156.5, 58], t, d); }, 'all', 1);
// 29 Mochi's drawing went back on the fridge. Potato nose and all.
S(29, (t, d) => { kit('knight'); DRAW_FRIDGE.visible = true; stand(mochi, 690.9, 147.2, PI + 0.15, 'happy'); look(mochi, 0, -0.25); mochi.aR.sh.rotation.set(-0.2, 0, 0.3); mochi.aL.sh.rotation.set(-0.2, 0, -0.3);
  push([697.4, 6.4, 151.2, 690.4, 4.8, 144.4, 46], [697.0, 6.3, 150.8, 690.4, 4.8, 144.4, 46], t, d); });
S(29, (t, d) => { kit('knight'); DRAW_FRIDGE.visible = true; push([690.1, 4.85, 147.8, 689.9, 4.8, KB + 3.1, 26], [690.1, 4.85, 147.0, 689.9, 4.8, KB + 3.1, 26], t, d); }, 'Potato');
// 30 Then Mister Pell leaned in at the window.
const PW = [705.6, 137.75];
function pellWindow(k = 1, f = 'flat') { A(pell, PW[0], PW[1], 0, 0.82); face(pell, f); pell.root.rotation.x = 0.2 * k; pell.aR.sh.rotation.set(-0.15, 0, 0.12); pell.aL.sh.rotation.set(-0.15, 0, -0.12); }
const mochiAtSink = (f = 'happy', up = 1) => { stand(mochi, 705.4, 144.5, PI, f); look(mochi, 0, -0.3); showDraw(mochi, HDRAW_M, new THREE.Vector3(705.4, 4.0 + 1.0 * up, 142.95), PI); };
S(30, (t, d) => { kit('knight'); pellWindow(ramp(t, 0.3, 0.6), 'flat'); stripOut(1); DRAW_FRIDGE.visible = true; push([703.4, 6.4, 151.6, 705.2, 5.6, 140.0, 40], [703.6, 6.4, 150.6, 705.2, 5.6, 140.0, 40], t, d); });
// 31 What is all that dinging?
const pellCam = (t, d, dx = 0, D = 7.0) => { const h = headP(pell); push([h.x + dx, h.y - 0.2, h.z + D, h.x, h.y - 0.75, h.z, 36], [h.x + dx * 0.9, h.y - 0.25, h.z + D - 0.5, h.x, h.y - 0.75, h.z, 36], t, d); };
S(31, (t, d) => { kit('knight'); pellWindow(1, 'flat'); stripOut(1); pellCam(t, d, 1.6, 7.4); });
// 32 Mochi held up her drawing. Mister Pell looked at it for a long time.
S(32, (t, d) => { kit('knight'); pellWindow(1, 'flat'); stripOut(1); mochiAtSink('happy', ramp(t, 0.1, 0.5)); look(pell, 0, 0.25); push([701.6, 8.4, 131.4, 705.2, 5.4, 142.4, 40], [701.8, 8.3, 132.2, 705.2, 5.4, 142.4, 40], t, d); });
S(32, (t, d) => { kit('knight'); pellWindow(1, 'flat'); mochiAtSink('happy'); look(pell, 0.05 * Math.sin(t * 0.8), 0.3); pellCam(t, d, -2.6, 7.0); }, 'looked');
// 33 Nice drawing.
S(33, (t, d) => { kit('knight'); pellWindow(1, 'flat'); mochiAtSink('happy'); look(pell, -0.1, 0.25); pellCam(t, d, 2.0, 7.0); });
// 34 Ding. One cookie. A very small one.
S(34, (t, d) => { kit('knight'); oven(0, 0.7, dingAt(t, 0.02) ? 1 : 0); dingAt(t, 0.02, 1.6); stripOut(1); ovenCam(t, d); });
S(34, (t, d) => { kit('knight'); oven(1, 0.4); stripOut(1); trayOn(TINY, 708.2, KTOP + 0.02, 143.4); push([706.6, KTOP + 1.2, 145.2, 708.2, KTOP + 0.05, 143.4, 26], [706.85, KTOP + 1.0, 144.9, 708.2, KTOP + 0.05, 143.4, 26], t, d); }, 'One');
// 35 Hm. Not bad.
function pellChews(t, f = 'flat') { pellWindow(1, f); const M0 = mouthAt(pell), fw = fwd(pell), sd = rgt(pell).multiplyScalar(-1); reach(pell, 'L', M0.clone().addScaledVector(sd, 0.75).addScaledVector(fw, 0.25).addScaledVector(_Y, -0.3), [0, -0.85, 0], [1.0, 0.3, 0.2]); const F = fistW(pell, 'L');
  const C = F.clone().lerp(M0, 0.72); holdQ(HTINY, pell, 'L', C, new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0))); face(pell, (t * 4) % 1 < 0.5 ? 'flat' : 'talk'); }
S(35, (t, d) => { kit('knight'); pellChews(t); pellCam(t, d, 1.4, 6.6); });
// 36 The drawing, I mean.
S(36, (t, d) => { kit('knight'); pellWindow(1, 'flat'); look(pell, -0.35 * ramp(t, 0.2, 0.5), 0.1); mochiAtSink('happy'); push([709.2, 8.6, 131.2, 705.0, 5.4, 142.0, 40], [709.0, 8.5, 132.0, 705.0, 5.4, 142.0, 40], t, d); });

// a pointing arm: the hand goes to a point a little short of the target
function pointArm(c, side, P) { const s = wpos(side === 'R' ? c.aR.sh : c.aL.sh), d = P.clone().sub(s).normalize(); reach(c, side, s.clone().addScaledVector(d, 2.0)); }

shots.sort((a, b) => a.t - b.t); shots[0].t = 0;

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => pell, mom: () => mom }, MILO_TALKS = new Set([9, 23]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mailman: 'stachetalk', mochi: 'happy' };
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
  oreset(); wreset();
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
