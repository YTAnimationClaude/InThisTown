// ====================== LOSE YOUR KEY: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const spread = (c, a = 1.45) => { c.aR.sh.rotation.set(0, 0, a); c.aL.sh.rotation.set(0, 0, -a); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const wide = (c, t, d, dist = 12, o = {}) => cu(c, t, d, { dist, fov: 46, ty: -1.2, up: -0.6, ...o });
const sunFrom = (dx, dy, dz) => sun.position.set(sun.target.position.x + dx, dy, sun.target.position.z + dz);
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(t / d)));
const ROAD = 0.12, DOORX = 391.5, PZ = -12.0;                       // town road top; Milo's front door; where Milo stands on the porch
const flick = (t, t0) => ((t > t0 && t < t0 + 0.08) || (t > t0 + 0.2 && t < t0 + 0.27)) ? 1 : 0;
// mood + the lights that go with it: room = warm light in the living room seen from outside, porch = the porch lamp
function md(name, o = {}) { mood(name); roomLight.intensity = o.room ?? 0; porchLight(o.porch ?? false); mochiLight.intensity = o.night ?? 0; tvLight.intensity = o.tv ?? 0; MOONF.intensity = o.moon ?? 0; }
const isOn = (c) => c.root.visible;
// a run with elbows bent no more than 0.75 rad
function run(c, t, f = 11, amp = 0.9) { walkP(c, t, f, amp); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.75; c.body.rotation.x = 0.16; c.air = Math.abs(sin(t * f)) * 0.3; }
// knock: right arm raised forward, hand pushed forward on each knock pulse k (0..1)
function knockP(c, k, up = -1.75) { c.aR.sh.rotation.set(up - 0.12 * k, 0, -0.12); c.aR.el.rotation.set(-0.55 + 0.35 * k, 0, 0); }
const KN = (t, ts, d = 0.14) => ts.reduce((a, t0) => a + pulse(t, t0, d), 0);
// two-bone leg IK in the root's y/z plane (hip -> sole bottom)
function legIK(l, hy, hz, fy, fz, L1 = 1.0, L2 = 1.0) { const dy = fy - hy, dz = fz - hz; const d = Math.min(Math.hypot(dy, dz), L1 + L2 - 0.02); const a = Math.atan2(dz, -dy);
  const k1 = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), k2 = Math.acos(clamp((L2 * L2 + d * d - L1 * L1) / (2 * L2 * d), -1, 1));
  l.sh.rotation.set(-(a + k1), 0, 0); l.el.rotation.set(k1 + k2, 0, 0); l.ft.rotation.set(-(l.sh.rotation.x + l.el.rotation.x), 0, 0); }
// aim an arm (shoulder at body-local (sx*1.5, 1.92, 0)) at a point given in root-local coordinates
function aimArm(c, l, sx, tx, ty, tz, bend = 0.15) { const b = c.body.rotation.x; const p = new THREE.Vector3(tx, ty - c.body.position.y, tz).applyAxisAngle(new THREE.Vector3(1, 0, 0), -b);
  const u = p.sub(new THREE.Vector3(sx * 1.5, 1.92, 0)).normalize(); l.sh.rotation.set(Math.atan2(-u.z, -u.y) + bend * 0.5, 0, Math.asin(clamp(u.x, -1, 1))); l.el.rotation.set(-bend, 0, 0); }
// ride a bike: B rides with c; slope pitches rider and bike up the hill (the rider faces +z in its own frame)
function ride(c, B, x, y, z, ry, t, cad = 9, slope = 0, lean = 0.12) { A(c, x, z, ry, y); c.floating = true; c.root.rotation.x = -slope; c.root.position.y = y + 0.64 / Math.cos(slope);
  B.visible = true; B.position.set(0, -0.14, 0.6); c.body.rotation.x = lean; c.body.position.y = 2; const ang = t * cad; B.userData.crank.rotation.x = ang; B.userData.wheels.forEach(w => w.rotation.x = ang * 2.4);
  for (const [l, s] of [[c.lR, 1], [c.lL, -1]]) { const a = ang + (s > 0 ? 0 : PI); legIK(l, 2.0, 0, 0.46 - 0.42 * cos(a) + 0.08, 0.9 - 0.42 * sin(a)); }
  aimArm(c, c.aR, 1, 1.25, 3.1, 2.4); aimArm(c, c.aL, -1, -1.25, 3.1, 2.4); return c; }
// sit on a seat whose top is at sy (hips over z0 in the character's own frame); knee = shin angle
function sitOn(c, x, sy, z, ry, knee = 1.45) { A(c, x, z, ry, 0); c.floating = true; sitP(c, knee); c.root.position.y = sy - 1.52 + 0.03; for (const l of [c.lR, c.lL]) l.ft.rotation.set(-(l.sh.rotation.x + l.el.rotation.x), 0, 0); return c; }
// squat (for writing in chalk, for the mail slot)
function squat(c, k = 1) { for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.35 * k; l.el.rotation.x = 2.2 * k; } c.body.rotation.x = 0.55 * k; }
// ---------- home: who stands where ----------
const miloPorch = (f = 'sad', z = PZ, x = DOORX) => { A(milo, x, z, 0, 0); face(milo, f); return milo; };
const momDoor = (f = 'smile', x = 391.95, z = -6.6) => { A(mom, x, z, PI, 0); face(mom, f); return mom; };
const doorOpen = (k) => { inDoor.rotation.y = -1.55 * k; };
const outDoor = (t, d, a = [DOORX + 4.2, 5.4, -19.5, DOORX + 0.2, 4.6, -7.5, 44], b = [DOORX + 3.8, 5.3, -18.2, DOORX + 0.2, 4.6, -7.5, 44]) => push(a, b, t, d);
// over Milo's shoulder, onto Mom in the door
const ovMilo = (t, d) => push([DOORX - 2.4, 6.3, -17.2, DOORX + 0.6, 5.0, -6.6, 36], [DOORX - 2.2, 6.2, -16.4, DOORX + 0.6, 5.0, -6.6, 36], t, d);
// from inside the door onto Milo, the street behind him
const inMilo = (t, d, o = {}) => { ZK = 1; const h = headP(milo); push([h.x + 5.4, h.y + 0.3, h.z + 3.3, h.x, h.y - 0.3, h.z, o.fov ?? 46], [h.x + 5.0, h.y + 0.3, h.z + 3.1, h.x, h.y - 0.3, h.z, (o.fov ?? 46) - 3], t, d); };
// Milo and Mom at the door, from the right end of the porch
const sideTwo = (t, d, o = {}) => { ZK = 1; push([399.6, 5.6, -21.4, 392.0, 4.4, -9.2, o.fov ?? 40], [399.2, 5.55, -20.6, 392.0, 4.4, -9.2, (o.fov ?? 40) - 1.5], t, d); };
// Mom in the door, from the porch beside Milo
const momCU = (t, d, o = {}) => { ZK = 1; const h = headP(mom); push([h.x + 4.4, h.y + 0.4, h.z - 10.4, h.x, h.y - 0.5, h.z, o.fov ?? 34], [h.x + 4.2, h.y + 0.4, h.z - 9.8, h.x, h.y - 0.5, h.z, (o.fov ?? 34) - 3], t, d); };
const night = (o = {}) => md('night', { room: 45, moon: 28, ...o });
// ---------- town ----------
const HS = { pell: H_PELL, b: H_B };

// ====================== LOSE YOUR KEY: the shots ======================
// every shot sets its camera exactly (ZK = 1) unless it says otherwise
const SK = (i, fn, word, nth) => S(i, (t, d, wt) => { ZK = 1; fn(t, d, wt); }, word, nth);
function kmd(name, o = {}) { md(name, o); FLAPGLOW.intensity = o.flap ?? 0; SHEDL.intensity = o.shed ?? 0; KEYTREEL.intensity = o.tree ?? 0; TREEFILL.intensity = (o.tree ?? 0) * 0.7; if (o.up !== undefined) upLights(o.up); }
const nightK = (o = {}) => kmd('night', { room: 45, moon: 28, ...o });
const PORCH = 0, SIDEW = GY + 0.1;
// a close-up from in front of a character, at an exact distance
const cuK = (c, t, d, o = {}) => { ZK = 1; cu(c, t, d, { dist: 10.5, push: 0.9, fov: 34, ...o }); };
// Grandma's lantern (left hand), held up a little in front
function lantern(on = true, up = 0.5) { LANT.visible = on; LANTL.intensity = on ? 46 : 0; if (on) { gran.aL.sh.rotation.set(-0.35 - up, 0, -0.12); gran.aL.el.rotation.set(-0.55 * up - 0.2, 0, 0); } }
// Milo's key round his neck (k = the key is on the string)
const neck = (k = true) => { NECK.visible = true; NECK.userData.key.visible = k; NECK.userData.key.rotation.z = 0; };
// Milo on the porch floor beside the door, facing -x
const MSIT = { x: 392.7, z: -11.4 };
const sitPorch = (f = 'sad') => { sitOn(milo, MSIT.x, PORCH + 0.08, MSIT.z, -PI / 2, 0.05); milo.body.rotation.x = -0.04; face(milo, f); neck(false); return milo; };
// low branch: lift (radians) and the keys that hang from it
function lowBranch(t, lift = 0, myFree = null, oldFree = null) { MYKEY.visible = OLDKEY.visible = true; LOW.rotation.set(0, -LOWA, lift); hangKey(MYKEY, MYH, t, 0.3, myFree); hangKey(OLDKEY, OLDH, t, 1.9, oldFree); }
function woods(t, o = {}) { kmd('night', { tree: o.tree ?? 40 }); swayKeys(t, o.wind ?? 1); glints(t, o.glint ?? true); lowBranch(t, o.lift ?? 0, o.my ?? null, o.old ?? null); }
const handPt = (c, l = c.aR) => FIST(c, l).add(V3(0, 0.62, 0));
const ACROSS = [0.887, -0.461];                                         // horizontal, square to the low branch, toward the path side


// ====================== THREE WARNINGS: the shots ======================
// Mochi's boots, left by the front door on the porch
const BOOTS = new THREE.Group(); { for (const s of [-1, 1]) { BOOTS.add(at(rbox(0.9, 0.8, 1.9, '#ff6f91', 0.28), s * 0.75, 0.4, 0), at(rbox(0.86, 1.1, 0.9, '#ff6f91', 0.26), s * 0.75, 1.05, -0.42), at(rbox(0.96, 0.18, 2.0, '#2b2d42', 0.07), s * 0.75, 0.09, 0.0)); } } BOOTS.position.set(DOORX + 3.2, 0.02, -12.4); BOOTS.rotation.y = 0.2; scene.add(BOOTS);
DYNP.push(BOOTS);
const SW = 0.3;                                        // sidewalk top in the town street
const OX = -12;                                        // where the officer stands
const snowAt = (t, x, z, w = 36, h = 18) => snow(t, x, z, w, h);
// the officer with his card (left hand) and stamp (right hand)
function offHold(n = 2, o = {}) { A(officer, o.x ?? OX, o.z ?? -8, o.ry ?? 0, o.y ?? SW); face(officer, o.f ?? 'smile'); const ry = o.ry ?? 0;
  aimArm(officer, officer.aL, -1, -1.5, 3.6, 1.7, 0.45); officer.root.updateMatrixWorld(true); CARD.userData.face.material = CARDS[n - 2]; holdAt(CARD, officer, officer.aL, 0.15, 0.55, 0); CARD.rotation.set(0, ry, 0); CARD.scale.setScalar(o.cs ?? 1);
  if (o.stamp) { aimArm(officer, officer.aR, 1, 1.4, 3.4 + (o.sy ?? 0), 1.5, 0.4); officer.root.updateMatrixWorld(true); holdAt(STAMP, officer, officer.aR, 0.55, 0.25, 0); } }
const handCard = (c, n = 2, f = 'sad') => { face(c, f); aimArm(c, c.aR, 1, 1.7, 3.3, 1.7, 0.5); c.root.updateMatrixWorld(true); CARD.userData.face.material = CARDS[n - 2]; holdAt(CARD, c, c.aR, 0.2, 0.5, 0); CARD.rotation.set(0, c.root.rotation.y, 0); };
const walkOn = (c, x0, x1, z, t, d, y = SW, ry = PI / 2, f = 5, amp = 0.5) => { const u = clamp(t / d), x = lerp(x0, x1, u); A(c, x, z, x1 > x0 ? ry : -ry, y); walkP(c, t, f, amp); return x; };
const HILLPT = (x) => hillY(x) + 0.27;
const climb = (c, x0, x1, z, t, d, ry = PI / 2, f = 5) => { const x = lerp(x0, x1, clamp(t / d)); A(c, x, z, ry, HILLPT(x)); c.root.rotation.z = 0; walkP(c, t, f, 0.45); return x; };
// the small town below the hill: windows that go dark one by one
const TOWNW = []; { const r2 = rng(77); for (let i = 0; i < 16; i++) { const x = 1312 + (i % 4) * 20 + r2() * 6, z = -50 + Math.floor(i / 4) * 28 + r2() * 6; box(9, 6, 8, ['#c9b79a', '#9fb4c8', '#d6a6a0', '#b6c9a4'][i % 4], x, 3, z); const rf = box(10, 0.8, 9, '#4a4f66', x, 6.4, z); void rf; for (const wz of [-2, 2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), new THREE.MeshBasicMaterial({ color: '#ffd36b', fog: false })); m.rotation.y = PI / 2; m.position.set(x + 4.55, 3.4, z + wz); scene.add(m); TOWNW.push({ m, off: r2() }); } } }
const townLights = (k) => TOWNW.forEach(w => { const on = k < w.off * 0.9 + 0.05; w.m.visible = on; });

const cardCam = (t, d, o = {}) => { ZK = 1; const p = CARD.position, ry = CARD.rotation.y, D = (o.dist ?? 7.4) * CARD.scale.x, e = o.side ?? 0.0; push([p.x + sin(ry) * D + cos(ry) * e, p.y + 0.15, p.z + cos(ry) * D - sin(ry) * e, p.x, p.y, p.z, o.fov ?? 40], [p.x + sin(ry) * (D - 0.5) + cos(ry) * e, p.y + 0.12, p.z + cos(ry) * (D - 0.5) - sin(ry) * e, p.x, p.y, p.z, (o.fov ?? 40) - 2], t, d); };
const hillLit = (o = {}) => { kmd('night', { moon: o.moon ?? 70 }); GHL.intensity = o.ghl ?? 110; };
// 0 In this town, you only get three warnings. Then they take you up the hill.
SK(0, (t, d) => { kmd('day'); const x = walkOn(milo, -64, -48, -3, t, d + 2, 0.12, PI / 2); face(milo, 'smile'); walkOn(zara, -68, -52, -0.4, t, d + 2, 0.12, PI / 2); walkOn(dash, -72, -56, -3, t, d + 2, 0.12, PI / 2); push([x + 14, 5.4, 12, x + 1, 3.4, -2, 44], [x + 14.6, 5.4, 11.4, x + 1.6, 3.4, -2, 44], t, d); });
SK(0, (t, d) => { kmd('dusk'); ghDoor(0); ghTop(true); push([1380, 12, 30, 1520, 17, 0, 52], [1386, 12.4, 29, 1520, 18, 0, 50], t, d); }, 'Then');
// 1 The officer keeps a card for everyone in town. Every warning gets a red stamp.
SK(1, (t, d) => { kmd('day'); offHold(2, { f: 'smile' }); cuK(officer, t, d, { dist: 11, yaw: 0.25, fov: 36, ty: -0.8 }); });
SK(1, (t, d, wt) => { kmd('day'); const k = pulse(t, wt('stamp') + 0.1, 0.35); offHold(2, { stamp: true, sy: -0.9 * k }); cardCam(t, d, { side: 0.4 }); }, 'Every');
// 2 Three stamps, and that is it. At dawn, they walk you up the hill, to the grey house.
SK(2, (t, d) => { kmd('day'); offHold(3, { cs: 1.2, f: 'flat' }); cardCam(t, d); });
SK(2, (t, d) => { kmd('dawn'); const x = climb(officer, 1432, 1470, -0.9, t, d + 2); climb(t2, 1426, 1464, 1.3, t, d + 2); push([x + 8, HILLPT(x) + 4.4, 20, x + 2, HILLPT(x) + 3.2, 0, 46], [x + 9, HILLPT(x) + 4.4, 19, x + 3, HILLPT(x) + 3.2, 0, 46], t, d); }, 'dawn');
SK(2, (t, d) => { kmd('dawn'); ghDoor(0); ghTop(true); push([1488, HY + 6, 30, 1534, HY + 8, 0, 46], [1494, HY + 6.6, 28, 1534, HY + 8, 0, 44], t, d); }, 'grey');
// 3 Nobody up there is ever seen coming down by day.
SK(3, (t, d) => { kmd('day'); ghDoor(0); ghTop(true); push([1490, HY + 2.4, -22, 1527, HY + 6, 0, 44], [1494, HY + 2.8, -20, 1527, HY + 6, 0, 42], t, d); });
// 4 Mister Pell has two stamps. He has walked very carefully since nineteen ninety.
SK(4, (t, d) => { kmd('day'); const u = clamp(t / d); A(t1, 10, -8, PI / 2, SW); face(t1, 'flat'); t1.neck.rotation.y = sin(u * 9) * 0.7; t1.aR.sh.rotation.set(0, 0, 0.1);
  push([16, 5.2, 4, 9, 3.6, -8, 40], [15, 5.2, 3.4, 9, 3.6, -8, 38], t, d); });
SK(4, (t, d) => { kmd('day'); const x = walkOn(t1, 2, 12, -8, t, d + 1, SW, PI / 2, 2.6, 0.18); face(t1, 'smile'); push([x + 6, 3.2, 1.5, x + 0.5, 2.0, -8, 44], [x + 7, 3.2, 1.2, x + 1.2, 2.0, -8, 44], t, d); }, 'carefully');
// 5 Two. And two is how I intend to stay.
SK(5, (t, d) => { kmd('day'); A(t1, 11, -8, 0.15, SW); face(t1, 'happy'); t1.aR.sh.rotation.set(-0.3, 0, 0.3); cuK(t1, t, d, { yaw: 0.25, dist: 9.5, fov: 32 }); });
// 6 I had two stamps as well. One broken window, and one bike that was not mine.
SK(6, (t, d) => { kmd('day'); A(milo, 0, -8, 0.35, SW); handCard(milo, 2, 'sad'); cuK(milo, t, d, { yaw: 0.3, dist: 9, fov: 34 }); });
SK(6, (t, d) => { kmd('day'); A(milo, 0, -8, 0.35, SW); handCard(milo, 2, 'sad'); CARD.scale.setScalar(1.1); cardCam(t, d); }, 'bike');
// 7 I was ten. So I was careful. I said please. I never, ever ran.
SK(7, (t, d) => { kmd('day'); const x = walkOn(milo, -4, 4, -8, t, d + 2, SW, PI / 2, 3.6, 0.25); face(milo, 'flat'); milo.aR.sh.rotation.z = 0.08; push([x + 7, 4.4, 4.5, x + 0.6, 3.0, -8, 44], [x + 7.6, 4.4, 4.2, x + 1.2, 3.0, -8, 44], t, d); });
SK(7, (t, d) => { kmd('day'); A(milo, 1, -8, 0.4, SW); face(milo, 'flat'); milo.aR.sh.rotation.z = 0.08; cuK(milo, t, d, { yaw: 0.4, dist: 10, fov: 34 }); }, 'never');
// 8 One more, Milo, and nobody can help you. Not even me.
SK(8, (t, d) => { kmd('day'); A(mom, -3, -8, -0.3, SW); face(mom, 'sad'); A(milo, 2.4, -8, 0.5, SW); face(milo, 'sad'); cuK(mom, t, d, { yaw: 0.45, dist: 11, fov: 34, tx: 1.6 }); });
// 9 From my window, I could see the grey house. One light, in the top window. Always on.
SK(9, (t, d) => { nightK({ porch: true }); sitPorch('flat'); lookUp(milo, 0.45); milo.neck.rotation.y = 0.2; push([384.4, 5.4, -18.6, 392.2, 2.4, -10.8, 44], [384.8, 5.3, -18.0, 392.2, 2.4, -10.8, 44], t, d); });
SK(9, (t, d) => { hillLit(); ghDoor(0); ghTop(true); townLights(0); push([1330, 12, -4, 1534, HY + 11, 0, 38], [1338, 12.4, -3, 1534, HY + 11, 0, 30], t, d); }, 'light');
// 10 Then, one freezing Saturday, Mochi's boots were by the door. Her hat was gone.
SK(10, (t, d) => { kmd('day'); snowAt(t, DOORX + 3, -16, 30); push([DOORX + 9.0, 6.0, -19.5, DOORX + 3.2, 0.8, -12.4, 44], [DOORX + 7.4, 5.4, -18.2, DOORX + 3.2, 0.8, -12.4, 36], t, d); });
SK(10, (t, d, wt) => { kmd('day'); snowAt(t, DOORX, -16, 30); A(milo, DOORX, -11.6, PI + 0.3, PORCH); face(milo, t > wt('gone') ? 'shock' : 'sad'); milo.neck.rotation.set(0.35, -0.2, 0); cuK(milo, t, d, { yaw: 0.1, dist: 10, up: 0.8, fov: 38 }); }, 'hat');
// 11 Milo! She is out on the pond!
SK(11, (t, d) => { kmd('day'); snowAt(t, DOORX - 4, -26, 40); const u = clamp(t / 1.3); const z = lerp(-37, -22, u); A(zara, DOORX - 5.4, z, 0, GY + 0.14); run(zara, t, 11, 0.75); face(zara, 'shock'); push([DOORX - 1.5, 4.6, -12.5, DOORX - 5.4, 3.2, -26, 46], [DOORX - 1.5, 4.7, -12.5, DOORX - 5.4, 3.2, -25, 46], t, d); });
SK(11, (t, d) => { kmd('day'); snowAt(t, DOORX - 5, -26, 30); A(zara, DOORX - 5.4, -22, PI + 0.2, GY + 0.14); face(zara, 'shock'); zara.aR.sh.rotation.set(-1.5, 0, 0.4); cuK(zara, t, d, { yaw: -0.2, dist: 10, fov: 34 }); }, 'pond');
// 12 The sign said it in red. No running. No shouting. Never on the ice.
SK(12, (t, d) => { kmd('day'); snowAt(t, PX - 3, PDZ + PR + 6, 30); push([PX + 8, 5.4, PDZ + PR + 25, PX + 8, 4.4, PDZ + PR + 3, 50], [PX + 8, 5.2, PDZ + PR + 20, PX + 8, 4.4, PDZ + PR + 3, 48], t, d); });
// 13 And right in the middle, very small, stood Mochi, holding a snowball.
SK(13, (t, d) => { kmd('day'); snowAt(t, PX, PDZ, 36); A(mochi, PX, PDZ, 0.3, 0.3); face(mochi, 'smile'); aimArm(mochi, mochi.aR, 1, 1.8, 2.3, 1.2, 0.5); mochi.root.updateMatrixWorld(true); holdAt(SNOWBALL, mochi, mochi.aR, 0.35, 0, 0);
  push([PX - 4, 5.6, PDZ + PR + 12, PX, 1.8, PDZ, 40], [PX - 3.4, 5.4, PDZ + PR + 9, PX, 1.8, PDZ, 40], t, d); });
SK(13, (t, d) => { kmd('day'); snowAt(t, PX, PDZ, 36); A(mochi, PX, PDZ, 0.3, 0.3); face(mochi, 'smile'); aimArm(mochi, mochi.aR, 1, 1.8, 2.3, 1.2, 0.5); mochi.root.updateMatrixWorld(true); holdAt(SNOWBALL, mochi, mochi.aR, 0.35, 0, 0); cuK(mochi, t, d, { yaw: 0.6, dist: 10, fov: 34 }); }, 'snowball');
// 14 I thought about my two stamps. I thought about them for exactly one second.
SK(14, (t, d) => { kmd('day'); snowAt(t, PX - 2, PDZ + PR + 5, 30); A(milo, PX - 2, PDZ + PR + 5.6, PI + 0.3, 0.3); handCard(milo, 2, 'flat'); milo.root.rotation.y = PI + 0.3; cuK(milo, t, d, { yaw: -0.1, dist: 8, fov: 34 }); });
// 15 Then I ran. I screamed her name. And I stepped onto the ice.
SK(15, (t, d, wt) => { kmd('day'); snowAt(t, PX - 2, PDZ + PR - 2, 36); const u = clamp(t / (wt('stepped') + 0.4)); const z = lerp(PDZ + PR + 7, PDZ + PR - 3, u); A(milo, PX - 2, z, PI, z < PDZ + PR - 0.5 ? 0.4 : 0.3); run(milo, t); face(milo, 'shock'); push([PX - 18, 4.4, PDZ + PR + 8, PX - 2, 2.6, z - 2, 50], [PX - 18, 4.4, PDZ + PR + 5, PX - 2, 2.6, z - 3, 50], t, d); });
SK(15, (t, d, wt) => { kmd('day'); const ts = wt('stepped'); snowAt(t, PX - 2, PDZ + PR - 6, 36); A(milo, PX - 2, PDZ + PR - 5, PI, 0.4); run(milo, t); face(milo, 'shock'); CRACK.visible = t > ts; CRACK.position.set(PX - 2, 0, PDZ + PR - 5); push([PX - 14, 3.2, PDZ + PR - 12, PX - 2, 2.2, PDZ + PR - 5, 46], [PX - 13, 3.2, PDZ + PR - 11, PX - 2, 2.2, PDZ + PR - 5, 46], t, d); }, 'stepped');
// 16 It cracked like a plate. But I got her, and dragged us both back, soaked and shaking.
SK(16, (t, d) => { kmd('day'); snowAt(t, PX, PDZ + 4, 36); A(milo, PX - 0.4, PDZ + 3.2, PI - 0.3, 0.4); A(mochi, PX + 4.6, PDZ, PI - 0.3, 0.4); CRACK.visible = true; CRACK.position.set(PX, 0, PDZ + 2); face(milo, 'shock'); face(mochi, 'shock');
  milo.body.rotation.x = 0.3; push([PX - 14, 4.4, PDZ + 16, PX + 2, 2.4, PDZ + 2, 48], [PX - 13, 4.2, PDZ + 15, PX + 2, 2.4, PDZ + 2, 48], t, d); });
SK(16, (t, d, wt) => { kmd('day'); snowAt(t, PX - 2, PDZ + PR - 1, 36); const u = clamp(t / d), z = lerp(PDZ + PR - 5, PDZ + PR + 3, u); A(milo, PX - 2, z, 0, 0.3); walkP(milo, t, 6, 0.3); face(milo, 'sad'); milo.body.rotation.x = -0.2 + sin(t * 20) * 0.025; A(mochi, PX + 4.6, z - 1.0, 0, 0.3); walkP(mochi, t + 0.5, 6, 0.3); face(mochi, 'sad'); mochi.body.rotation.x = sin(t * 22) * 0.03;
  push([PX - 14, 4.4, z + 8, PX + 1, 2.2, z - 1, 50], [PX - 13, 4.2, z + 7, PX + 1, 2.2, z - 1, 50], t, d); }, 'dragged');
// 17 I just wanted to see if it would hold.
SK(17, (t, d) => { kmd('day'); snowAt(t, PX, PDZ + PR + 2, 30); A(mochi, PX - 2, PDZ + PR + 3, 0.2, 0.3); face(mochi, 'sad'); mochi.body.rotation.x = sin(t * 22) * 0.03; cuK(mochi, t, d, { yaw: 0.3, dist: 9.5, fov: 34 }); });
// 18 Behind us, a pencil scratched. The officer stood there, with his little red stamp.
const kidsAtEdge = () => { A(milo, PX - 4.4, PDZ + PR + 4.4, 0, 0.3); face(milo, 'shock'); A(mochi, PX + 0.4, PDZ + PR + 4.6, 0.1, 0.3); face(mochi, 'sad'); };
const offAtEdge = (o = {}) => offHold(2, { x: PX - 4.6, z: PDZ + PR + 11.4, ry: PI, y: 0.3, stamp: true, ...o });
SK(18, (t, d) => { kmd('day'); snowAt(t, PX - 4, PDZ + PR + 8, 36); kidsAtEdge(); offAtEdge(); push([PX - 14, 4.6, PDZ + PR + 3.0, PX - 4.6, 3.6, PDZ + PR + 11.4, 46], [PX - 13.4, 4.6, PDZ + PR + 3.4, PX - 4.6, 3.6, PDZ + PR + 11.4, 44], t, d); });
SK(18, (t, d, wt) => { kmd('day'); snowAt(t, PX - 6, PDZ + PR + 9, 36); const k = pulse(t, wt('stamp') + 0.1, 0.4); offAtEdge({ sy: 0.3 - 0.6 * k }); cardCam(t, d, { dist: 8.6, side: 0.6 }); }, 'stamp');
// 19 Running. Shouting. The ice. Three rules, one stamp. I am sorry, Milo. It is your third.
SK(19, (t, d) => { kmd('day'); snowAt(t, PX - 6, PDZ + PR + 9, 36); offAtEdge({ f: 'sad' }); cuK(officer, t, d, { yaw: 0.2, dist: 10, fov: 34, ty: -0.2 }); });
SK(19, (t, d) => { kmd('day'); snowAt(t, PX - 4, PDZ + PR + 6, 36); A(milo, PX - 4.6, PDZ + PR + 6.2, 0.2, 0.3); face(milo, 'sad'); handCard(milo, 2, 'sad'); cuK(milo, t, d, { yaw: 0.2, dist: 10, fov: 34 }); }, 'sorry');
// 20 He stamped the card. Mom put both hands over her mouth.
SK(20, (t, d, wt) => { kmd('day'); const k = pulse(t, wt('stamped') + 0.15, 0.3); offHold(t > wt('stamped') + 0.3 ? 3 : 2, { x: -12, stamp: true, sy: -0.8 * k }); cardCam(t, d, { side: 0.4 }); });
SK(20, (t, d) => { kmd('day'); snowAt(t, PX - 8, PDZ + PR + 8, 30); A(mom, PX - 8, PDZ + PR + 10, PI + 0.2, 0.3); face(mom, 'shock'); for (const l of [mom.aR, mom.aL]) { l.sh.rotation.set(-1.15, 0, l === mom.aR ? 0.2 : -0.2); l.el.rotation.set(-0.8, 0, 0); } cuK(mom, t, d, { yaw: 0.1, dist: 11, fov: 38, up: 0.4 }); }, 'Mom');
// 21 At dawn, the whole street stood in the snow, and nobody said a word.
SK(21, (t, d) => { kmd('dawn'); snowAt(t, 4, 0, 70, 20); const u = clamp(t / d); [[-3, k1], [5, k2], [13, t2]].forEach(([x, c]) => { A(c, x, -7.4, 0, SW); face(c, 'flat'); }); [[1, painter], [9, zara], [17, dash]].forEach(([x, c]) => { A(c, x, 7.6, PI, SW); face(c, 'flat'); }); A(mom, -8, 7.6, PI, SW); face(mom, 'sad');
  A(milo, lerp(-8, 24, u), -2.6, PI / 2, 0.12); walkP(milo, t, 3.4, 0.28); face(milo, 'flat'); A(officer, lerp(-13, 19, u), -2.6, PI / 2, 0.12); walkP(officer, t + 0.4, 3.4, 0.28); face(officer, 'flat');
  push([-26, 4.6, 1.4, 2, 3.6, 0, 50], [-24, 4.6, 1.4, 6, 3.6, 0, 50], t, d); });
// 22 We climbed, up and up, until the grey house was right above us.
SK(22, (t, d) => { kmd('dawn'); snowAt(t, 1450, 6, 50, 20); const x = climb(milo, 1424, 1480, 0, t, d + 1, PI / 2, 4); face(milo, 'flat'); climb(officer, 1417, 1473, 0, t, d + 1, PI / 2, 4); push([1458, HILLPT(1458) + 4, 22, x, HILLPT(x) + 3, 0, 48], [1462, HILLPT(1462) + 4, 21, x + 3, HILLPT(x) + 3, 0, 48], t, d); });
SK(22, (t, d) => { kmd('dawn'); snowAt(t, 1500, 3, 50, 20); const x = climb(milo, 1488, 1498, 0, t, d, PI / 2, 4); face(milo, 'sad'); lookUp(milo, 0.5); ghTop(true); push([1496, HY + 1.0, 8, 1534, HY + 9, 0, 56], [1498, HY + 1.2, 7, 1534, HY + 10, 0, 56], t, d); }, 'above');
// 23 The door opened. And it smelled like warm bread.
SK(23, (t, d, wt) => { kmd('dawn'); A(milo, 1508, 0, PI / 2, HY + 0.05); face(milo, 'shock'); ghDoor(sm(clamp((t - 0.25) / 0.6)), 1); push([1503, HY + 4.4, 12, 1523, HY + 4.6, 0, 42], [1505, HY + 4.5, 10, 1523, HY + 4.6, 0, 38], t, d); });
SK(23, (t, d) => { kmd('dawn'); A(milo, 1510, 0, PI / 2, HY + 0.05); face(milo, 'happy'); ghDoor(1, 1); push([1503, HY + 3.6, 9, 1514, HY + 3.4, 0, 46], [1504, HY + 3.6, 8, 1514, HY + 3.4, 0, 42], t, d); }, 'bread');
// 24 Inside, people were wide awake in the middle of their night. The baker. The lamplighter. The woman who watches the woods.
const hall = () => { kmd('inside'); A(baker, HX - 18, HZ - 11.5, 0.15, 0.05); face(baker, 'smile'); A(painter, HX + 6, HZ + 0.8, -0.5, 0.05); face(painter, 'smile'); A(t2, HX + 22, HZ - 6, -PI / 2 - 0.3, 0.05); face(t2, 'flat'); };
SK(24, (t, d) => { hall(); push([HX + 14, 11, HZ + 28, HX - 4, 5.2, HZ - 8, 56], [HX + 10, 11, HZ + 27, HX - 4, 5.2, HZ - 8, 56], t, d); });
SK(24, (t, d) => { hall(); baker.aR.sh.rotation.set(-1.2 + 0.3 * sin(t * 4), 0, 0.2); baker.aR.el.rotation.x = -0.5; cuK(baker, t, d, { yaw: 0.35, dist: 10, fov: 36 }); }, 'baker');
SK(24, (t, d) => { hall(); painter.aR.sh.rotation.set(-0.9, 0, 0.2); painter.aR.el.rotation.x = -0.6; painter.neck.rotation.x = -0.1; cuK(painter, t, d, { yaw: -0.2, dist: 10, fov: 36 }); }, 'lamplighter');
SK(24, (t, d) => { hall(); t2.neck.rotation.y = -0.5; cuK(t2, t, d, { yaw: -0.2 - 0.5, dist: 10, fov: 36 }); }, 'woman');
// 25 Welcome, Milo. Somebody has to keep this town safe while it sleeps.
SK(25, (t, d) => { kmd('inside'); A(gran, HX - 6, HZ + 0.8, 0.25, 0.05); face(gran, 'granny'); gran.aR.sh.rotation.set(-0.6, 0, 0.8); A(milo, HX + 1, HZ + 11.5, PI - 0.4, 0.05); face(milo, 'shock'); cuK(gran, t, d, { yaw: 0.3, dist: 9.5, fov: 34 }); });
// 26 Everyone with a third warning lives up here. They light the lamps, bake before dawn, and guard the dark.
SK(26, (t, d) => { hall(); baker.aR.sh.rotation.set(-1.0, 0, 0.2); baker.aR.el.rotation.x = -0.5; push([HX + 14, 8, HZ + 24, HX - 6, 6, HZ - 6, 54], [HX + 4, 8.4, HZ + 24, HX - 6, 6, HZ - 6, 54], t, d); });
SK(26, (t, d) => { hall(); A(painter, HX + 22, HZ + 8, -PI / 2, 0.05); painter.aR.sh.rotation.set(-2.2, 0, 0.1); painter.aR.el.rotation.x = -0.2; push([HX + 10, 7, HZ + 18, HX + 22, 9, HZ + 8, 44], [HX + 11, 7.2, HZ + 17, HX + 22, 9.4, HZ + 8, 44], t, d); }, 'lamps');
SK(26, (t, d) => { hall(); A(baker, HX - 4, HZ - 10, 0, 0.05); baker.aR.sh.rotation.set(-1.1, 0, 0.1); baker.aR.el.rotation.x = -0.4; push([HX + 3, 6.4, HZ - 2, HX - 4, 4.6, HZ - 10, 44], [HX + 2.4, 6.4, HZ - 3, HX - 4, 4.6, HZ - 10, 44], t, d); }, 'bake');
SK(26, (t, d) => { hall(); A(t2, HX + 20, HZ - 4, -PI / 2, 0.05); t2.neck.rotation.y = 0.3; cuK(t2, t, d, { yaw: -1.0, dist: 9.5, fov: 34 }); }, 'guard');
// 27 They gave me a lantern. It was heavy, and warm, and mine.
SK(27, (t, d) => { kmd('inside'); A(milo, HX - 2, HZ + 11.5, 0.35, 0.05); face(milo, 'happy'); LANT2.visible = true; if (LANT2L) LANT2L.intensity = 60; milo.aL.sh.rotation.set(-0.6, 0, -0.12); milo.aL.el.rotation.set(-0.7, 0, 0); cuK(milo, t, d, { yaw: -0.3, dist: 12, fov: 36, ty: -1.0, up: -0.3 }); });
// 28 That evening, I stood on the hill and watched the little roofs go dark.
SK(28, (t, d) => { kmd('dusk'); const k = clamp(t / d); townLights(k); A(milo, 1498, 4, -PI / 2 + 0.2, HY + 0.05); face(milo, 'flat'); LANT2.visible = true; if (LANT2L) LANT2L.intensity = 50; milo.aL.sh.rotation.set(-0.4, 0, -0.1); milo.aL.el.rotation.set(-0.6, 0, 0); push([1522, HY + 5.4, 14, 1440, HY - 2, -4, 56], [1521, HY + 5.4, 13, 1440, HY - 2, -4, 56], t, d); });
// 29 And then I saw somebody climbing the hill, alone, in the snow, with a card in her hand.
SK(29, (t, d) => { hillLit(); snowAt(t, 1470, 0, 50, 20); townLights(1); const x = climb(mom, 1426, 1486, 0, t, d + 1, PI / 2, 4); face(mom, 'flat'); handCard(mom, 3, 'flat'); push([1500, HY + 3.4, 12, x, HILLPT(x) + 2.5, 0, 42], [1500, HY + 3.4, 11, x + 2, HILLPT(x) + 2.5, 0, 42], t, d); });
SK(29, (t, d) => { hillLit(); snowAt(t, 1494, 0, 40, 20); A(mom, 1494, 0, PI / 2, HILLPT(1494)); walkP(mom, t, 4, 0.4); face(mom, 'flat'); handCard(mom, 3, 'flat'); cuK(mom, t, d, { yaw: 0.9, dist: 11, fov: 34 }); }, 'card');
// 30 I ran a red light. I shouted at the officer. I stood on the pond. You are not doing this alone.
SK(30, (t, d) => { hillLit(); A(mom, 1510, 1.4, PI / 2 + 0.5, HY + 0.05); face(mom, 'sad'); A(milo, 1514, -2.4, PI / 2 - 0.9, HY + 0.05); face(milo, "shock"); milo.root.visible = false; cuK(mom, t, d, { yaw: 0.2, dist: 10, fov: 34 }); });
// 31 She sat beside me, and I gave her half my bread.
const doorStep = (f = 'happy') => { sitOn(milo, 1511.8, HY + 1.6, -2.7, PI / 2 + 0.2, 1.45); face(milo, f); sitOn(mom, 1511.8, HY + 1.6, 2.7, PI / 2 - 0.2, 1.45); face(mom, f); ghDoor(1, 0.8); BENCH.visible = true; };
SK(31, (t, d) => { hillLit(); doorStep('happy'); push([1503, HY + 4.4, 12, 1514, HY + 2.6, 0, 44], [1504, HY + 4.4, 11, 1514, HY + 2.6, 0, 42], t, d); });
// 32 Is it always this quiet?
SK(32, (t, d) => { hillLit(); doorStep('flat'); cuK(mom, t, d, { yaw: -0.2 - 0.3, dist: 9, fov: 34, up: -0.4 }); });
// 33 No. In an hour, the bakers start to sing.
SK(33, (t, d) => { hillLit(); doorStep('happy'); cuK(milo, t, d, { yaw: -1.0, dist: 9, fov: 34, up: -0.4 }); });
SK(33, (t, d) => { hillLit(); doorStep('happy'); ghDoor(1, 1); push([1496, HY + 5, 16, 1522, HY + 6, 0, 52], [1498, HY + 5.4, 16, 1522, HY + 6.4, 0, 52], t, d); }, 'sing');
// 34 Mochi leaves a candle in the window now. So I always know which roof is ours.
SK(34, (t, d) => { nightK({ porch: true }); CANDLE.visible = true; CANDLE.userData.h.scale.setScalar(5 + sin(t * 9) * 0.3); push([WXC + 3, WY0 + 3.4, -26, WXC + 3.2, WY0 + 1.8, -8.8, 40], [WXC + 3, WY0 + 3.0, -24, WXC + 3.2, WY0 + 1.8, -8.8, 34], t, d); });
SK(34, (t, d) => { hillLit(); townLights(0); A(milo, 1500, 0, -PI / 2 + 0.3, HY + 0.05); face(milo, 'happy'); LANT2.visible = true; if (LANT2L) LANT2L.intensity = 50; milo.aL.sh.rotation.set(-0.4, 0, -0.1); milo.aL.el.rotation.set(-0.6, 0, 0); cuK(milo, t, d, { yaw: 0.8, dist: 11, fov: 36 }); }, 'know');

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
const SPK = { mailman: () => officer, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// every set lives in its own region; only the region the camera is in is drawn (no far set ever shows on a horizon)
let REG = null, farHidden = [];
const regionOf = (x, z) => x > 2000 ? 'pond' : x > 1700 ? 'gin' : x > 1200 ? 'greyhill' : x > 900 ? 'woods' : x < 250 ? 'town' : x < 550 ? 'home' : z > 250 ? 'vig' : z > 100 ? 'dash' : 'hill';
function regionCull() { if (!REG) { REG = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), ST.root, SUN1, SUNRISE, HELD, LOSTK, MYKEY, OLDKEY, SANDO, SANDO2, MARM, BLANKET, LIST, SNOW, LOCKKEY, ...LATCHSP]);
    scene.children.forEach(o => { if (o.isLight || skip.has(o) || (o.isSprite && o.material === CLOUDM)) return; let x, z; if (o.isSprite) { x = o.position.x; z = o.position.z; } else { b.setFromObject(o); if (b.isEmpty()) return; const c = b.getCenter(new THREE.Vector3()); x = c.x; z = c.z; } REG.push([o, regionOf(x, z)]); }); }
  const r = regionOf(camera.position.x, camera.position.z); for (const [o, rg] of REG) if (rg !== r && o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false;
  oreset(); kreset(); wreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); regionCull();
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
window.__dbg = (s) => eval(s);
const _cam0 = cam; cam = (v) => { const k = ZK; _cam0([v[3] + (v[0] - v[3]) * k, v[4] + (v[1] - v[4]) * k, v[5] + (v[2] - v[5]) * k, v[3], v[4], v[5], v[6] || 46]); };
