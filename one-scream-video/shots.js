// ====================== ONE SCREAM: shots cut on the narration's word timings ======================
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
const DOWN = [0.25, -1, 0];
function clap(c, t, ph = 0) { const k = 0.5 + 0.5 * sin(t * 13 + ph); for (const [l, sg_] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(-1.05, sg_ * (0.62 + 0.32 * k), sg_ * 0.12); l.el.rotation.set(-0.78, 0, 0); } }
// Mochi holding the rabbit in front of her with both hands
function holdRabbit(c, dy = -1.25) { const P = relP(c, 1.85, 0, dy); RAB.visible = true; RAB.position.copy(P).add(V3(0, -0.55, 0)); RAB.rotation.set(0, c.root.rotation.y + PI / 2, 0); RAB.scale.setScalar(0.85);
  reach(c, c.aR, P.clone().addScaledVector(side(c), 1.2), undefined, DOWN); reach(c, c.aL, P.clone().addScaledVector(side(c), -1.2), undefined, DOWN); }
// ---------- the mill ----------
const HOLE = V3(640.5, MFY, -0.15);
const inMill = (p = 1) => { md('millin'); MILL_L.intensity = 70 * p; PIT_L.intensity = 26; SHAFTS.forEach(s => { s.visible = true; }); shadowHalf = 24; };
const pitMochi = (f = 'shock', lookUp = 0.9) => { A(mochi, 640.2, 0.9, 0.1, PITY); face(mochi, f); mochi.neck.rotation.x = -lookUp; mochi.body.userData.tail.visible = false; return mochi; };
// Milo lying at the south edge of the hole, face down, head over the hole, his right arm reaching down
function prone(reachK = 1, lookDown = 0.5) { reachK = 0.4 + 0.6 * reachK; Fl(milo, 641.4, MFY + 0.6, 2.95, PI / 2, PI, 0); face(milo, 'shock'); milo.neck.rotation.x = -0.2 + lookDown * 0.3;
  const sh = wpos(milo.aR.sh); reach(milo, milo.aR, sh.clone().add(V3(0.3, -2.2 * reachK, -1.0 * reachK - 0.5))); { const sL = wpos(milo.aL.sh); reach(milo, milo.aL, V3(sL.x + 0.5, MFY + 0.55, sL.z + 0.9)); } for (const l of [milo.lR, milo.lL]) l.sh.rotation.x = 0.05; }
// Mochi reaching up with both arms
const mochiReach = (t) => { pitMochi('sad', 1.0); armsUpP(mochi, 1, 0.12 + sin(t * 9) * 0.06); mochi.air = Math.max(0, sin(t * 7)) * 0.25; };
// the ladder standing in the hole, leaning on the south edge
const ladderIn = () => { LADDER.visible = true; LADDER.position.set(640.5, PITY + 0.05, 0.2); LADDER.rotation.set(0.115, 0, 0); };
const ladderY = (y) => V3(640.5, y, 0.2 + (y - PITY) * Math.tan(0.115));
// someone on the ladder (facing it from the north side), feet at height y, climbing phase p
function onLadder(c, y, p, hh = 3.4, hw = 1.45) { const L = ladderY(y); A(c, L.x, L.z - 1.45, 0, y); c.root.rotation.x = 0.115; const s = sin(p * PI * 2);
  c.lR.sh.rotation.x = -0.55 - 0.35 * s; c.lL.sh.rotation.x = -0.55 + 0.35 * s; c.lR.el.rotation.x = 0.7 + 0.35 * s; c.lL.el.rotation.x = 0.7 - 0.35 * s;
  const hR = ladderY(y + hh + 0.4 * s).add(V3(hw, 0, -0.8)), hL = ladderY(y + hh - 0.4 * s).add(V3(-hw, 0, -0.8)); reach(c, c.aR, hR, undefined, DOWN); reach(c, c.aL, hL, undefined, DOWN); c.neck.rotation.x = 0.1; }
// people around the hole after the rescue
const rimCrowd = (fs = 'happy') => { A(t1, 644.4, 3.4, PI + 0.6, MFY); A(mail, 636.2, 3.2, PI - 0.6, MFY); A(gran, 645.0, -3.6, -0.9, MFY); for (const c of [t1, mail, gran]) face(c, fs); };
// ---------- the bedroom ----------
const BEDK = { x: 902.5, y: 2.3 };
const sunFrom = (dx, dy, dz) => sun.position.set(sun.target.position.x + dx, dy, sun.target.position.z + dz);
let moonSun = false;
const darkRoom = (moon = 1) => { md('bed'); nightOn = true; MOON_L.intensity = 26 * moon; moonSun = true; shadowHalf = 22; };
// Milo in bed, on his back, head on the pillow, the blanket up to his chest; eyes: 'flat' (wide awake), 'shock', 'blink' (shut)
function inBed(f = 'flat', armOut = 0) { Fl(milo, 902.35, BEDK.y + 0.72, -2.45, -PI / 2 + 0.12, 0, 0); face(milo, f); milo.neck.rotation.x = 0.15; BLANKET.visible = true;
  milo.aL.sh.rotation.set(0, 0, -0.05); milo.aR.sh.rotation.set(0, 0, 0.05); for (const l of [milo.lR, milo.lL]) { l.sh.rotation.x = 0; l.el.rotation.x = 0; } if (armOut) { const H = V3(905.9, 2.45, -3.25); reach(milo, milo.aR, wpos(milo.aR.sh).lerp(H, armOut)); } }
// Mom asleep on the floor on her side, facing the bed, her head on her pillow; her top hand reaches up to Milo's
function onFloor(f = 'flat', hand = 0) { put(PILLOW, 907.3, 0.3, -6.3, 0); PILLOW.scale.set(1, 0.7, 1); Fl(mom, 907.3, 0.9, -3.1, -PI / 2 + 0.12, 0, 0); face(mom, f); mom.neck.rotation.x = 0.15;
  mom.aR.sh.rotation.set(0, 0, 0.06); for (const l of [mom.lR, mom.lL]) { l.sh.rotation.x = 0; l.el.rotation.x = 0; }
  if (hand) reach(mom, mom.aL, wpos(mom.aL.sh).add(V3(0, -0.6, 1.8)).lerp(V3(905.9, 1.72, -3.25), hand), undefined, DOWN); else mom.aL.sh.rotation.set(0, 0, -0.06); }
const tapK = (t, sp = 2.6) => { const k = (t * sp) % 1; return k < 0.18 ? sin(k / 0.18 * PI) : 0; };   // the finger lands once per beat

// ======================================================================================================
// 0 In this town, you only get one scream. For your whole life.
S(0, (t, d) => { md('aft'); shadowHalf = 60; push([-18, 13, -4, 3, 3.4, 9, 48], [-13, 10.5, -1, 3, 3.4, 9, 48], t, d); A(milo, 3.2, 8.4, PI, SW); face(milo, 'smile'); A(k1, -16, -3.0, PI / 2, 0.12); walkP(k1, t, 4.6, 0.34); A(t2, 30 - t * 1.5, 3.0, -PI / 2, 0.12); walkP(t2, t, 4.6, 0.34); });
S(0, (t, d) => { md('aft'); A(milo, 3.2, 8.4, PI, SW); face(milo, 'smile'); const k = ramp(t, 0.1, 0.35); milo.aR.sh.rotation.set(-2.2 * k, 0, 0.25); milo.aR.el.rotation.set(-0.15, 0, 0); cu(milo, t, d, { dist: 8.4, yaw: 0.1, push: 0.7, ty: -0.2 }); }, 'one');
S(0, (t, d) => { md('aft'); A(milo, 3.2, 8.4, PI, SW); face(milo, 'flat'); milo.aR.sh.rotation.set(-2.2, 0, 0.25); milo.aR.el.rotation.set(-0.15, 0, 0); cu(milo, t, d, { dist: 5.6, yaw: -0.05, push: 0.5, ty: 0.1, fov: 32 }); }, 'whole');
// 1 When somebody uses theirs, the whole town hears it, and everybody comes running.
S(1, (t, d) => { md('aft'); shadowHalf = 80; rings(t, V3(10, 4, 0), V3(0, 1, 0), 20, 140, 0.06); push([-60, 46, -70, 10, 0, 0, 52], [-56, 44, -64, 10, 0, 0, 52], t, d); });
S(1, (t, d) => { md('aft'); shadowHalf = 40; rings(t + 2, V3(10, 4, 0), V3(0, 1, 0), 20, 140, 0.06); A(t1, PEX + 3.2, -14.2, 0.3 - 0.5 * (1 - ramp(t, 0.2, 0.5)), 0); face(t1, 'shock'); A(mail, PEX - 3.2, NZ, 1.2 - ramp(t, 0.3, 0.4) * 0.8, SW); face(mail, 'shock'); orb(V3(PEX + 0.2, 4.0, -12), 0.3, 0.1, 15, 14, 52, t, d); }, 'hears');
S(1, (t, d) => { md('aft'); shadowHalf = 50; const x = -40 + t * 7.5; runner(k1, x, RZ, PI / 2, t, 0, 'shock', 0.12); runner(t2, x - 4.6, RZ, PI / 2, t, 1.3, 'shock', 0.12); runner(mail, x - 9.2, RZ, PI / 2, t, 2.1, 'shock', 0.12); runner(k2, x - 13.8, RZ, PI / 2, t, 0.6, 'shock', 0.12); push([x + 15, 4.5, 1.8, x - 4, 3.4, RZ, 46], [x + 15.5, 4.5, 1.6, x - 4, 3.4, RZ, 46], t, d); }, 'everybody');
// 2 And after that, you can never scream again. Not ever.
S(2, (t, d) => { md('aft'); A(milo, 3.2, 8.4, PI, SW); face(milo, 'flat'); cu(milo, t, d, { dist: 7.2, yaw: 0.35, push: 0.6, ty: -0.1 }); });
S(2, (t, d) => { md('aft'); A(milo, 3.2, 8.4, PI, SW); face(milo, 'flat'); milo.neck.rotation.y = -0.1 * ramp(t, 0.1, 0.4); cu(milo, t, d, { dist: 4.6, yaw: 0.0, push: 0.35, ty: 0.05, fov: 30 }); }, 'Not');
// 3 Dash used his when he was six. On a really small spider.
const SPX = 24.6, SPZ = -7.9;
const dashScream = (t) => { A(dash, SPX - 0.4, -9.8, 0.08, SW); face(dash, 'shock'); armsUpP(dash, 0.85, sin(t * 20) * 0.1); dash.neck.rotation.x = -0.15; put(SPIDER, SPX, SW + 0.02, SPZ, PI + 0.3, 1); };
S(3, (t, d) => { md('aft'); shadowHalf = 30; dashScream(t); rings(t, headP(dash).add(V3(0, 0, 0.9)), V3(0, 0, 1), 7, 22, 0.05); orb(V3(SPX - 0.4, 3.9, -9.6), 0.05, 0.02, 12.5, 11.5, 46, t, d); });
S(3, (t, d) => { md('aft'); dashScream(t); SPIDER.rotation.y = PI + 0.3 + sin(t * 3) * 0.15; push([SPX + 0.15, SW + 0.75, SPZ + 1.9, SPX, SW + 0.2, SPZ - 0.4, 34], [SPX + 0.1, SW + 0.6, SPZ + 1.5, SPX, SW + 0.2, SPZ - 0.4, 34], t, d); }, 'really');
// 4 It looked at me funny!
S(4, (t, d) => { md('aft'); A(dash, -18, SSZ, PI - 0.2, SW); face(dash, 'smile'); spread(dash, 0.5 + 0.25 * ramp(t, 0.1, 0.3)); for (const l of [dash.aR, dash.aL]) l.el.rotation.x = -0.6; cu(dash, t, d, { dist: 7.4, yaw: -0.25, push: 0.5, ty: -0.2 }); });
// 5 Half the town came. Mister Pell came in his bathrobe. Grandma came in her slippers.
S(5, (t, d) => { md('aft'); shadowHalf = 50; dashScream(t); const x = 2 + t * 6.5; runner(k1, x, RZ, PI / 2, t, 0, 'shock', 0.12); runner(t2, x - 4.6, RZ, PI / 2, t, 1.1, 'shock', 0.12); runner(mail, x - 9.2, RZ, PI / 2, t, 2.3, 'shock', 0.12); runner(k2, x - 13.8, RZ, PI / 2, t, 0.5, 'shock', 0.12); push([SPX + 9, 5.2, 3.0, SPX - 6, 3, RZ - 1.5, 50], [SPX + 8.5, 5.0, 2.6, SPX - 6, 3, RZ - 1.5, 50], t, d); });
S(5, (t, d) => { md('aft'); shadowHalf = 40; const x = 4 + t * 6.0; runner(t1, x, RZ, PI / 2, t, 0, 'shock', 0.12); ROBE.visible = true; orb(V3(x + 0.6, 3.5, RZ), PI / 2 + 0.7, 0.08, 11.5, 10.8, 44, t, d); }, 'Pell');
S(5, (t, d) => { md('aft'); shadowHalf = 30; const x = 9 + t * 3.2; A(gran, x, NZ + 0.2, PI / 2, SW); walkP(gran, t, 9, 0.45); slippers(true); face(gran, 'shock'); const T = V3(x + 0.4, SW + 1.2 + 2.6 * sg(t, d * 0.45, d * 0.95), NZ + 0.2); orb(T, PI / 2 - 0.8, 0.12, 9.4, 9.8, 40, t, d); }, 'Grandma');
// 6 A spider, Dash? Really?
S(6, (t, d) => { md('aft'); A(dash, SPX - 0.4, -9.8, 0.08, SW); face(dash, 'smile'); dash.neck.rotation.x = 0.35; put(SPIDER, SPX, SW + 0.02, SPZ, PI + 0.3, 1); A(gran, SPX + 3.7, -8.4, -1.0, SW); slippers(true); face(gran, 'smile'); gran.neck.rotation.x = 0.4; gran.body.rotation.x = 0.12;
  orb(V3(SPX + 1.3, 3.8, -9.0), -0.1, 0.12, 11.6, 11.0, 50, t, d); });
// 7 Now when Dash gets scared, nothing comes out. Just air.
const boo = (t) => { A(dash, -20, SSZ - 0.6, PI, SW); face(dash, 'shock'); const k = ramp(t, 0.15, 0.2); A(zara, -20 + 3.9, SSZ + 0.9 - 0.3 * k, -2.0, SW); face(zara, 'happy'); armsUpP(zara, k, 0.0); dash.neck.rotation.y = -0.25 * k; dash.air = 0.3 * pulse(t, 0.2, 0.35); spread(dash, 0.3 + 0.5 * k); };
S(7, (t, d) => { md('aft'); boo(t); orb(V3(-18.4, 3.8, SSZ + 0.4), PI + 0.35, 0.08, 12.5, 11.8, 46, t, d); });
S(7, (t, d) => { md('aft'); boo(t + 1); cu(dash, t, d, { dist: 4.8, yaw: -0.1, push: 0.3, ty: -0.05, fov: 30 }); }, 'Just');
// 8 Grown-ups never use theirs. Mom says you save it for something that matters.
function granKnits(t) { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.75 + sin(t * 10) * 0.06; gran.aL.el.rotation.x = -0.75 - sin(t * 10) * 0.06; face(gran, 'smile'); gran.neck.rotation.x = 0.22; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }
S(8, (t, d) => { md('inday'); SUN1.visible = true; granKnits(t); push([395.4, 5.6, 13.0, 390.0, 3.6, 2.2, 44], [394.8, 5.4, 11.8, 390.0, 3.6, 2.2, 44], t, d); });
const momTalk = (t) => { A(mom, 400.5, 2.6, -0.2, 0); face(mom, 'smile'); const k = ramp(t, 0.2, 0.35); mom.aR.sh.rotation.set(-2.15 * k, 0, 0.2); mom.aR.el.rotation.set(-0.15, 0, 0); };
S(8, (t, d) => { md('inday'); momTalk(t); cu(mom, t, d, { dist: 8.6, yaw: -0.15, push: 0.5, ty: -0.4 }); }, 'Mom');
// 9 Something that really, truly matters.
S(9, (t, d) => { md('inday'); momTalk(1); mom.neck.rotation.y = sin(t * 1.3) * 0.06; cu(mom, t, d, { dist: 6.2, yaw: -0.05, push: 0.5, ty: 0 }); });
// 10 I had saved mine for eleven years. My little sister Mochi had saved hers for five.
S(10, (t, d) => { md('inday'); A(milo, 402, 3.0, 0.15, 0); face(milo, 'happy'); milo.aR.sh.rotation.set(-0.3, 0, 0.6); cu(milo, t, d, { dist: 7.2, yaw: 0.2, push: 0.5, ty: -0.2 }); });
S(10, (t, d) => { md('inday'); A(milo, 402, 3.0, 0.15, 0); face(milo, 'smile'); A(mochi, 406.8, 3.6, -0.2, 0); face(mochi, 'happy'); mochi.neck.rotation.z = sin(t * 2) * 0.08; orb(V3(403.7, 3.8, 3.2), 0.0, 0.06, 13.6, 12.8, 50, t, d); }, 'Mochi');
// 11 Then, one Saturday, Mochi followed a rabbit to the old mill at the edge of the woods.
S(11, (t, d) => { md('aft'); shadowHalf = 30; const z = 46 - t * 3.6, x = 607 + t * 1.2; A(mochi, x, z, PI - 0.25, 0); walkP(mochi, t, 7, 0.45); face(mochi, 'happy'); rabbit(x - 1.1, z - 6.0, PI - 0.25, t * 2.2);
  push([x + 6.5, 3.2, z + 7.5, x - 1, 2.6, z - 3, 44], [x + 6.2, 3.1, z + 7.2, x - 1, 2.6, z - 3, 44], t, d); });
S(11, (t, d) => { md('aft'); shadowHalf = 60; const z = 26 - t * 3.0, x = 628 + t * 1.2; A(mochi, x, z, PI - 0.3, 0); walkP(mochi, t, 7, 0.45); face(mochi, 'happy'); rabbit(x - 1.2, z - 5.5, PI - 0.3, t * 2.2); push([628, 21, 44, 634, 2, 9, 46], [628.5, 20, 42.5, 634, 2, 9, 46], t, d); }, 'mill');
// 12 Nobody goes in the old mill. The floor is rotten. Everybody knows that. Except Mochi.
S(12, (t, d) => { md('aft'); push([632.4, 4.9, 23.2, 628.6, 4.5, 9.4, 36], [632.1, 4.8, 22.2, 628.6, 4.5, 9.4, 36], t, d); });
S(12, (t, d) => { inMill(); PATCH.visible = true; push([643.5, 1.6, 4.4, 639.5, 0.2, -1.5, 46], [643.0, 1.4, 3.6, 639.5, 0.2, -1.5, 46], t, d); }, 'floor');
S(12, (t, d) => { inMill(); PATCH.visible = true; const z = 9.4 - t * 1.6; A(mochi, 636.0, z, PI, MFY); walkP(mochi, t, 6, 0.3); face(mochi, 'happy'); rabbit(636.0, z - 3.2, PI + 0.4, t * 2); push([639.6, 4.6, -4.0, 636.2, 3.2, 6.0, 50], [639.4, 4.5, -3.6, 636.2, 3.2, 6.0, 50], t, d); }, 'Except');
// 13 I heard the crack from all the way across the field.
S(13, (t, d) => { md('aft'); shadowHalf = 30; A(milo, 618, 64, PI - 0.25 + 0.0, 0); face(milo, t < 0.9 ? 'smile' : 'shock'); milo.neck.rotation.y = 0.5 * (1 - ramp(t, 0.8, 0.3)); push([613.0, 5.8, 77.5, 632, 3.4, 0, 50], [613.3, 5.7, 76.6, 632, 3.4, 0, 50], t, d); });
// 14 She had fallen through the floor, down into the dark where the water wheel used to turn.
S(14, (t, d) => { inMill(0.8); pitMochi('shock', 0.6); push([640.4, 9.2, 1.4, 639.6, PITY + 2, 0.6, 50], [640.4, 8.4, 1.3, 639.6, PITY + 2, 0.6, 50], t, d); });
S(14, (t, d) => { inMill(0.8); pitMochi('sad', 0.3); mochi.neck.rotation.y = sin(t * 0.9) * 0.4; push([633.6, -4.2, 5.1, 639.5, -7.2, 0.9, 54], [633.9, -4.4, 4.9, 639.5, -7.2, 0.9, 54], t, d); }, 'dark');
S(14, (t, d) => { md('aft'); shadowHalf = 30; push([658.5, 8.0, 11.0, 650.5, -1.6, -0.5, 48], [658.0, 7.6, 10.4, 650.5, -1.6, -0.5, 48], t, d); }, 'water');
// 15 Milo? It's cold down here. I can't climb out.
S(15, (t, d) => { inMill(0.8); pitMochi('sad', 1.05); const h = headP(mochi); push([h.x - 0.6, h.y + 5.2, h.z + 2.4, h.x, h.y - 0.3, h.z, 44], [h.x - 0.55, h.y + 4.6, h.z + 2.1, h.x, h.y - 0.3, h.z, 44], t, d); });
// 16 I tried everything else first.
S(16, (t, d) => { inMill(); A(milo, 640.2, 3.3, PI, MFY); face(milo, 'shock'); milo.neck.rotation.x = 0.55; push([640.6, -8.2, -4.6, 639.8, 3.8, 2.4, 46], [640.6, -7.8, -4.4, 639.8, 3.8, 2.4, 44], t, d); });
// 17 I shouted for help. Nobody heard. I lay down and reached for her. Too short.
S(17, (t, d) => { md('aft'); shadowHalf = 24; A(milo, 637.3, 7.6, 0, MFY); face(milo, 'shock'); spread(milo, 0.9 + 0.15 * sin(t * 6)); for (const l of [milo.aR, milo.aL]) l.el.rotation.x = -0.4; milo.neck.rotation.x = -0.15; push([636.3, 3.8, 18.5, 636.0, 4.6, 7.6, 40], [636.3, 3.8, 17.6, 636.0, 4.6, 7.6, 40], t, d); });
S(17, (t, d) => { md('aft'); shadowHalf = 60; push([633.0, 6.0, 15.0, 612, 3.0, 72, 52], [633.0, 6.2, 15.4, 612, 3.0, 72, 50], t, d); }, 'Nobody');
S(17, (t, d) => { inMill(0.9); prone(ramp(t, 0.1, 0.5)); mochiReach(t); push([639.7, -6.2, -5.2, 639.7, -2.4, 1.3, 60], [639.7, -6.0, -5.0, 639.7, -2.4, 1.3, 58], t, d); }, 'lay');
S(17, (t, d) => { inMill(0.9); prone(1); mochiReach(t + 1); push([639.7, -5.8, -4.6, 639.7, -2.6, 1.3, 54], [639.7, -5.7, -4.3, 639.7, -2.6, 1.3, 52], t, d); }, 'short');
// 18 And the boards were cracking under me too.
S(18, (t, d) => { inMill(); prone(1, 0.2); sag(sg(t, 0.2, d)); const sh = sin(t * 40) * 0.015 * ramp(t, 0.3, 0.3); push([639.7, -5.0 + sh, -4.2, 640.0, 0.0, 2.6, 52], [639.7, -4.8 + sh, -4.0, 640.0, 0.0, 2.6, 50], t, d); });
// 19 So I stood up. I took the biggest breath of my life. And I spent it.
S(19, (t, d) => { inMill(); const k = ramp(t, 0.05, 0.8); A(milo, 640.4, 3.55, PI, MFY); face(milo, 'flat'); milo.neck.rotation.x = 0.3 * (1 - k); push([641.0, 1.2, -1.8, 640.4, 4.0, 3.55, 50], [641.0, 1.4, -1.4, 640.4, 4.2, 3.55, 50], t, d); });
S(19, (t, d) => { inMill(); A(milo, 640.4, 3.55, PI, MFY); face(milo, 'flat'); const k = sg(t, 0.1, d); milo.neck.rotation.x = -0.25 * k; milo.body.rotation.x = -0.06 * k; spread(milo, 0.12 + 0.25 * k); cu(milo, t, d, { dist: 6.0, yaw: PI - 0.15 - PI, push: 0.6, ty: -0.2 }); }, 'biggest');
S(19, (t, d) => { inMill(); A(milo, 640.4, 3.55, PI, MFY); face(milo, 'flat'); milo.neck.rotation.x = -0.25; milo.body.rotation.x = -0.06; spread(milo, 0.37); cu(milo, t, d, { dist: 3.8, yaw: 0.05, push: 0.4, ty: 0.05, fov: 30 }); }, 'spent');
// 20 MOCHI!
S(20, (t, d) => { const k = t / d; A(milo, 640.4, 3.55, PI, MFY); face(milo, 'scream'); milo.neck.rotation.x = 0.35; milo.body.rotation.x = 0.1; spread(milo, 0.25);
  if (k < 0.45) { inMill(); rings(t, MOUTHP(milo).add(V3(0, -0.6, -0.4)), V3(0, -0.6, -1), 6, 14, 0.04); cu(milo, t, d, { dist: 6.0 + t * 3.0, yaw: 0.1, push: 0, ty: -0.6, up: 0.8, fov: 42 }); }
  else { md('aft'); shadowHalf = 60; const T = t - d * 0.45; rings(T + 0.4, V3(640, 6, 0), V3(0, 1, 0), 26, 160, 0.07); push([600, 10, 56, 640, 6, 0, 50], [596, 13, 62, 640, 6, 0, 52], T, d * 0.55); } });
// 21 It rolled over the field and over the rooftops, and the whole town came running.
S(21, (t, d) => { md('aft'); shadowHalf = 60; rings(t + 1.6, V3(640, 6, 0), V3(0, 1, 0), 26, 64, 0.07); push([612, 2.6, 66, 640, 7, 0, 50], [612, 2.6, 64, 640, 7, 0, 50], t, d); });
S(21, (t, d) => { md('aft'); shadowHalf = 80; rings(t + 9, V3(260, 6, 0), V3(0, 1, 0), 30, 400, 0.09); push([-24, 30, -40, 20, 8, 20, 54], [-18, 28, -34, 20, 8, 20, 54], t, d); A(k1, 12, NZ, 0.4, SW); face(k1, 'shock'); A(t2, -12, SSZ, PI - 0.5, SW); face(t2, 'shock'); }, 'rooftops');
const crowdRun = (t, dz = 0) => { const z = 60 - t * 5.5 + dz; [[mom, 626, 0], [t1, 620.5, 1.3], [mail, 631.5, 2.1], [gran, 615.5, 0.7], [k1, 637, 1.7], [k2, 611, 2.6], [t2, 628.5, 0.4], [dash, 623, 1.0], [zara, 634, 2.9]].forEach(([c, x, ph], i) => runner(c, x, z + (i % 3) * 4.2 + (i > 4 ? 2.6 : 0), PI, t, ph, 'shock')); };
S(21, (t, d) => { md('aft'); shadowHalf = 50; crowdRun(t); const z = 60 - t * 5.5; push([626, 15, z + 30, 626, 3, z - 6, 52], [626, 14.5, z + 29, 626, 3, z - 7, 52], t, d); }, 'whole');
// 23 Mister Pell brought a ladder. The mailman brought a rope. Mom climbed straight down into the dark.
S(23, (t, d) => { inMill(); ladderIn(); A(t1, 642.6, 3.2, PI + 0.5, MFY); face(t1, 'shock'); reach(t1, t1.aR, relP(t1, 2.0, 1.25, -1.2), undefined, DOWN); A(milo, 637.8, 3.7, PI - 0.5, MFY); face(milo, 'shock'); push([646.6, 8.4, -4.8, 640.2, 1.6, 2.0, 56], [646.4, 8.2, -4.6, 640.2, 1.6, 2.0, 54], t, d); });
S(23, (t, d) => { inMill(); ladderIn(); A(mail, 637.4, 3.3, PI - 0.55, MFY); face(mail, 'smile'); const h = reach(mail, mail.aR, relP(mail, 1.35, 1.6, -1.25)); const g = handW(mail, mail.aR); COIL.visible = true; COIL.position.copy(g).add(V3(0, -0.6, 0)); COIL.rotation.set(0, mail.root.rotation.y, 0); cu(mail, t, d, { dist: 9.0, yaw: 0.35, push: 0.6, ty: -0.8 }); }, 'mailman');
S(23, (t, d) => { inMill(0.9); ladderIn(); const y = lerp(MFY - 2.6, PITY + 3.6, sg(t, 0, d + 0.5)); onLadder(mom, y, t * 1.1); face(mom, 'flat'); push([640.4, 7.6, -5.6, 640.5, y + 2.5, 0, 48], [640.4, 7.2, -5.2, 640.5, y + 2.0, 0, 48], t, d); }, 'Mom');
// 24 She came back up with Mochi. Muddy, and completely fine.
S(24, (t, d) => { inMill(0.9); ladderIn(); const y = lerp(PITY + 6.4, MFY - 3.9, sg(t, 0, d * 0.95)); onLadder(mochi, y, t * 1.4, 2.9, 1.55); face(mochi, 'happy'); MUDS.forEach(m => { m.visible = true; }); mochi.body.userData.tail.visible = false;
  A(mom, 640.6, 4.4, PI, MFY); face(mom, 'happy'); mom.body.rotation.x = 0.2; mom.neck.rotation.x = 0.45; reach(mom, mom.aR, relP(mom, 2.0, 1.15, -1.9), undefined, DOWN); reach(mom, mom.aL, relP(mom, 2.0, -1.15, -1.9), undefined, DOWN);
  push([640.4, 6.8, -6.2, 640.5, y + 3.0, 0.8, 48], [640.4, 6.6, -5.8, 640.5, y + 3.4, 0.8, 48], t, d); });
S(24, (t, d) => { md('aft'); shadowHalf = 30; A(mochi, 636.6, 12.6, 0.1, 0); face(mochi, 'happy'); MUDS.forEach(m => { m.visible = true; }); A(mom, 641.2, 13.0, -0.25, 0); face(mom, 'happy'); orb(V3(638.9, 3.6, 12.8), 0.1, 0.06, 12.4, 11.6, 46, t, d); }, 'Muddy');
// 25 I found the rabbit.
S(25, (t, d) => { md('aft'); A(mochi, 636.6, 12.6, 0.1, 0); face(mochi, 'happy'); MUDS.forEach(m => { m.visible = true; }); holdRabbit(mochi); RAB.userData.hd.rotation.y = sin(t * 4) * 0.2; cu(mochi, t, d, { dist: 9.4, yaw: 0.15, push: 0.6, ty: -1.0 }); });
// 26 Everybody clapped. Grandma said it was the best scream in fifty years.
const party = (t) => { A(milo, 636.4, 13.0, 0.05, 0); face(milo, 'happy'); const ring_ = [[mom, 629.9, 15.2, 2.3], [t1, 643.1, 14.9, -2.3], [gran, 628.3, 21.7, 2.6], [mail, 645.0, 21.4, -2.6], [k1, 633.7, 24.9, 3.0], [k2, 640.4, 25.2, -3.0], [dash, 623.1, 17.9, 2.0], [zara, 649.3, 17.6, -2.0]];
  ring_.forEach(([c, x, z, ry], i) => { A(c, x, z, PI + (ry > 0 ? -1 : 1) * (PI - Math.abs(ry)), 0); face(c, 'happy'); if (c !== zara) clap(c, t, i * 1.3); }); A(mochi, 631.8, 12.2, 0.6, 0); face(mochi, 'happy'); MUDS.forEach(m => { m.visible = true; }); holdRabbit(mochi); };
S(26, (t, d) => { md('aft'); shadowHalf = 40; party(t); push([652, 19, 4, 636.5, 3, 16, 50], [651, 18.4, 3.4, 636.5, 3, 16, 50], t, d); });
S(26, (t, d) => { md('aft'); party(t); orb(V3(628.3, 4.4, 21.7), 3.35, 0.42, 9.0, 8.4, 42, t, d); }, 'Grandma');
// 27 Very good use, dear. Very good use.
S(27, (t, d) => { md('aft'); party(t * 0.3); cu(gran, t, d, { dist: 7.0, yaw: 0.2, push: 0.5, ty: -0.2 }); });
// 28 I felt like a hero. Right up until bedtime.
S(28, (t, d) => { md('aft'); party(t * 0.5); face(milo, 'happy'); milo.neck.rotation.x = -0.1; cu(milo, t, d, { dist: 6.4, yaw: 0.1, push: 0.5, ty: -0.1 }); });
S(28, (t, d) => { darkRoom(); inBed('flat'); push([895.5, 8.6, 12.5, 904.5, 3.0, -3.5, 52], [896.0, 8.4, 11.6, 904.5, 3.0, -3.5, 52], t, d); }, 'Right');
// 29 That night, something tapped on my window.
S(29, (t, d) => { darkRoom(); inBed('flat'); const h = headP(milo); push([h.x - 1.4, h.y + 4.6, h.z + 5.6, h.x, h.y, h.z, 38], [h.x - 1.2, h.y + 4.2, h.z + 5.0, h.x, h.y, h.z, 38], t, d); });
S(29, (t, d) => { darkRoom(); thingAt({ tap: tapK(t) }); push([904.8, 3.5, -0.8, 910.4, 7.6, -1.9, 42], [905.3, 3.6, -1.0, 910.4, 7.6, -1.9, 40], t, d); }, 'tapped');
// 30 Something tall, out in the garden where the woods begin, looking in.
S(30, (t, d) => { darkRoom(); thingAt({ far: 1 }); push([916.5, 2.6, 10.5, 928, 8.4, -3, 50], [916.8, 2.6, 9.8, 928, 8.6, -3, 50], t, d); });
S(30, (t, d) => { darkRoom(); thingAt({ far: 1, nod: 0.25 * ramp(t, 0.3, 0.6) }); inBed('flat'); push([900.2, 4.8, -4.2, 927.5, 8.2, -3.0, 46], [900.8, 4.8, -4.0, 927.5, 8.4, -3.0, 42], t, d); }, 'looking');
// 31 I opened my mouth to scream.
S(31, (t, d) => { darkRoom(); inBed(t > WT(31, 'mouth') - LN[31].start ? 'shock' : 'flat'); const h = headP(milo); push([h.x - 0.6, h.y + 3.4, h.z + 4.0, h.x, h.y, h.z, 36], [h.x - 0.5, h.y + 3.0, h.z + 3.4, h.x, h.y, h.z, 36], t, d); });
// 32 And nothing came out. Just air.
S(32, (t, d) => { darkRoom(); inBed('shock'); const h = headP(milo); push([h.x - 0.3, h.y + 2.4, h.z + 2.6, h.x, h.y, h.z, 32], [h.x - 0.25, h.y + 2.2, h.z + 2.3, h.x, h.y, h.z, 32], t, d); });
// 33 That's when I understood why grown-ups never waste theirs. It isn't for falling. It's for nights like this.
S(33, (t, d) => { darkRoom(); inBed('flat'); thingAt({ tap: tapK(t, 1.2) }); push([894.5, 7.6, 12.0, 905.5, 4.0, -3.8, 50], [895.6, 7.2, 10.6, 905.5, 4.0, -3.8, 50], t, d); });
S(33, (t, d) => { darkRoom(); thingAt({ tap: tapK(t, 1.2) }); push([903.8, 2.9, -3.8, 910.4, 7.6, -1.9, 46], [904.3, 2.9, -3.6, 910.4, 7.6, -1.9, 44], t, d); }, 'falling');
S(33, (t, d) => { darkRoom(); thingAt({ tap: tapK(t, 1.2), nod: 0.45 }); push([930, 9, -16, 914, 8, -3, 44], [929, 9, -15.2, 914, 8, -3, 44], t, d); }, 'nights');
// 34 I never made a sound. But my door opened anyway.
S(34, (t, d) => { darkRoom(); inBed('flat'); const h = headP(milo); push([h.x + 1.6, h.y + 3.8, h.z + 4.6, h.x, h.y, h.z, 36], [h.x + 1.4, h.y + 3.5, h.z + 4.1, h.x, h.y, h.z, 36], t, d); });
S(34, (t, d) => { darkRoom(); const k = sg(t, 0.05, d * 0.5); BDOOR.rotation.y = -1.57 * k; HALL_L.intensity = 70 * k; A(mom, BX0 - 6.4, 4.75, PI / 2, 0); face(mom, 'flat'); PILLOW.visible = true; holdPillow(); push([905, 5.4, 9, BX0, 4.4, 4.75, 46], [904.5, 5.4, 8.6, BX0, 4.4, 4.75, 46], t, d); }, 'door');
// 35 Mom came in with her pillow. She didn't say a word. She just lay down on my floor, between me and the window.
function holdPillow() { const P = relP(mom, 1.6, 0, -1.15); PILLOW.visible = true; PILLOW.scale.set(1, 1, 1); PILLOW.position.copy(P); PILLOW.rotation.set(0, mom.root.rotation.y, 0); reach(mom, mom.aR, P.clone().addScaledVector(side(mom), 1.3), undefined, DOWN); reach(mom, mom.aL, P.clone().addScaledVector(side(mom), -1.3), undefined, DOWN); }
const momWalk = (t, T) => { const k = sg(T, 0, 1); const x = lerp(BX0 - 3.0, 905.6, k), z = lerp(4.75, 1.8, k * k); A(mom, x, z, PI / 2 + 0.3 * k, 0); if (k < 1) walkP(mom, t, 4.2, 0.3); face(mom, 'flat'); holdPillow(); };
S(35, (t, d) => { darkRoom(); BDOOR.rotation.y = -1.57; HALL_L.intensity = 70; inBed('flat'); momWalk(t, t / (d + 1.2)); push([903.6, 6.4, -3.4, 892.0, 3.8, 4.4, 50], [903.8, 6.3, -3.2, 896.0, 3.6, 3.4, 50], t, d); });
S(35, (t, d) => { darkRoom(); BDOOR.rotation.y = -1.57; HALL_L.intensity = 70; inBed('flat'); A(mom, 905.6, 1.8, PI / 2 + 0.3 + 0.4 * ramp(t, 0.2, 0.6), 0); face(mom, 'flat'); holdPillow(); push([909.3, 5.3, -1.6, 905.6, 4.5, 1.8, 42], [909.1, 5.2, -1.3, 905.6, 4.5, 1.8, 40], t, d); }, "didn't");
S(35, (t, d) => { darkRoom(); BDOOR.rotation.y = -1.57; HALL_L.intensity = 50; inBed('flat'); onFloor('flat'); push([907.6, 9.6, 6.6, 905.2, 1.2, -3.8, 46], [907.4, 9.2, 6.0, 905.2, 1.2, -3.8, 46], t, d); }, 'lay');
// 36 She still sleeps there every night. And every night, a little after midnight, something taps on the glass.
S(36, (t, d) => { darkRoom(); inBed('blink'); onFloor('blink'); push([903.6, 11.4, 4.2, 904.4, 1.5, -3.4, 54], [903.7, 11.3, 3.7, 904.4, 1.5, -3.4, 54], t, d); });
S(36, (t, d) => { darkRoom(); inBed('flat'); onFloor('flat'); thingAt({ tap: tapK(t, 1.4) }); push([904.4, 3.2, -0.2, 910.4, 7.4, -2.0, 42], [904.8, 3.3, -0.5, 910.4, 7.4, -2.0, 40], t, d); }, 'taps');
// 37 We never look. We just hold hands in the dark, and stay very quiet.
S(37, (t, d) => { darkRoom(); inBed('blink', 1); onFloor('blink', 1); thingAt({ tap: tapK(t, 1.0) }); push([908.6, 7.6, 3.6, 904.6, 1.4, -3.4, 50], [908.4, 7.3, 3.0, 904.6, 1.4, -3.4, 50], t, d); });
S(37, (t, d) => { darkRoom(); inBed('blink', 1); onFloor('blink', 1); push([907.4, 5.0, 1.4, 905.9, 2.2, -3.0, 46], [907.3, 4.8, 1.0, 905.9, 2.2, -3.0, 44], t, d); }, 'hold');
S(37, (t, d) => { darkRoom(0.6); inBed('blink', 1); onFloor('blink', 1); thingAt({ tap: tapK(t, 0.8), nod: 0.5 }); push([926, 6, 10, 912, 6.5, -3, 44], [934, 7, 16, 912, 6.5, -3, 46], t, d); }, 'quiet');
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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom, pell: () => t1 }, MILO_TALKS = new Set([20]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', mom: 'talk', milo: 'scream', mailman: 'talk', pell: 'talk', mochi: 'happy' };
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
  moonSun = false; sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t); if (moonSun) sunFrom(40, 32, -6);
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
