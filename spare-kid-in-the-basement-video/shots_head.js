// ====================== SPARE KID: shots cut on the narration word timings ======================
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
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = ((o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8)) * 1.3; cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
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
