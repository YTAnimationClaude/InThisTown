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

// 0 In this town, if you lose your house key, you can never go home.
SK(0, (t, d) => { kmd('day'); A(milo, DOORX + 2.2, -19.2, PI, SIDEW); face(milo, 'smile'); milo.aR.sh.rotation.set(-1.75, 0, 0.18); milo.aR.el.rotation.set(-0.3, 0, 0); neck(true); NECK.userData.key.visible = false; holdKey(milo, milo.aR, 1.0, sin(t * 2.2) * 0.6); HELD.userData.held = true;
  milo.neck.rotation.set(-0.12, -0.15, 0); push([DOORX + 0.6, 4.6, -32.5, DOORX + 1.6, 3.9, -19.2, 40], [DOORX + 0.8, 4.6, -31.2, DOORX + 1.6, 4.0, -19.2, 38], t, d); });
SK(0, (t, d) => { kmd('grey'); const k = 1 - sm(clamp((t - 0.25) / 0.22)); doorOpen(k); const sh = pulse(t, 0.47, 0.25) * 0.12;
  push([DOORX + 4.5, 5.2 + sh, -31, DOORX + 4.0, 5.6, -9, 44], [DOORX + 4.4, 5.3 + sh, -29.5, DOORX + 4.0, 5.6, -9, 44], t, d); }, 'never');
// 1 Every kid gets one key on their sixth birthday. On a string, around your neck.
SK(1, (t, d) => { kmd('inday'); A(mochi, 402.6, -3.6, 0.15, 0); face(mochi, 'happy'); NECKM.visible = true; mochi.aR.sh.rotation.set(-0.55, 0, 0.32); mochi.aL.sh.rotation.set(-0.55, 0, -0.32); mochi.aR.el.rotation.x = mochi.aL.el.rotation.x = -0.75; mochi.neck.rotation.x = 0.18;
  push([403.6, 5.8, 6.4, 403.8, 3.6, -3.0, 44], [403.6, 5.6, 5.2, 403.8, 3.6, -3.0, 44], t, d); });
SK(1, (t, d) => { kmd('day'); A(milo, DOORX, -12.2, PI, PORCH); face(milo, 'smile'); neck(true); NECK.userData.key.rotation.z = sin(t * 2) * 0.08; push([DOORX + 1.6, 4.6, -20.4, DOORX, 3.6, -12.4, 34], [DOORX + 1.4, 4.5, -19.4, DOORX, 3.6, -12.4, 32], t, d); }, 'string');
// 2 Because if you lose it, your house shuts you out. The door slams. The windows lock. Not even your mom can open them.
SK(2, (t, d) => { kmd('grey'); doorOpen(0); push([DOORX + 8, GY + 1.6, -38, DOORX + 9, 11, -9, 50], [DOORX + 8, GY + 1.9, -35, DOORX + 9, 11, -9, 50], t, d); });
SK(2, (t, d) => { kmd('grey'); doorOpen(1 - sm(clamp((t - 0.1) / 0.2))); const sh = pulse(t, 0.3, 0.25) * 0.1; push([DOORX + 7.4, 5.4 + sh, -20.6, DOORX + 0.6, 4.6, -8.2, 46], [DOORX + 7.0, 5.4 + sh, -19.8, DOORX + 0.6, 4.6, -8.2, 45], t, d); }, 'door');
SK(2, (t, d) => { kmd('ingrey'); LEVER.rotation.z = -PI / 2 * sm(clamp((t - 0.25) / 0.18)); push([WXC + 2.6, WY0 + 3.4, -1.6, WXC, WY0 + 1.2, -8.15, 30], [WXC + 2.3, WY0 + 3.2, -2.3, WXC, WY0 + 1.2, -8.15, 28], t, d); }, 'windows');
SK(2, (t, d) => { kmd('ingrey'); A(mom, 394.65, -5.6, PI, 0); face(mom, 'shock'); const p = 0.5 + 0.5 * sin(t * 9); mom.body.rotation.x = -0.1 * p;
  aimArm(mom, mom.aR, 1, 1.5, 4.5, 1.6, 0.2); aimArm(mom, mom.aL, -1, -1.4, 4.2, 1.2, 0.2); push([403.6, 7.6, 8.0, 393.8, 4.4, -6.6, 40], [403.2, 7.4, 7.0, 393.8, 4.4, -6.6, 40], t, d); }, 'Not');
// 3 Mister Pell lost his in nineteen eighty-seven. He still lives in his car, outside his own house.
const pellCar = (f = 'smile', look = 0) => { sitOn(t1, PELLSEAT.x, PELLSEAT.y, PELLSEAT.z, PI / 2, 0.05); face(t1, f); aimArm(t1, t1.aR, 1, 1.3, 3.0, 1.3, 0.3); aimArm(t1, t1.aL, -1, -1.3, 3.0, 1.3, 0.3); t1.neck.rotation.y = look; return t1; };
SK(3, (t, d) => { kmd('day'); pellCar('flat', -0.35); push([CARX + 7.4, GY + 6.4, -24.6, PELLSEAT.x + 0.4, 3.2, PELLSEAT.z, 40], [CARX + 7.0, GY + 6.3, -25.2, PELLSEAT.x + 0.4, 3.2, PELLSEAT.z, 38], t, d); });
SK(3, (t, d) => { kmd('day'); pellCar('flat', 0.25); push([CARX + 11, GY + 5.4, -16, CARX - 1, GY + 4.4, -42, 46], [CARX + 10, GY + 5.2, -17, CARX - 1, GY + 4.4, -42, 46], t, d); }, 'car');
// 4 Nice house, isn't it?
SK(4, (t, d) => { kmd('day'); pellCar('smile', 0.75); push([CARX + 6.4, 3.9, -35.0, PELLSEAT.x, 3.4, PELLSEAT.z, 32], [CARX + 6.0, 3.9, -34.6, PELLSEAT.x, 3.4, PELLSEAT.z, 30], t, d); });
// 5 And Grandma lives in the little shed next to ours.
SK(5, (t, d) => { kmd('day'); A(gran, SHX - 5.2, SHZ - 7.4, PI - 0.3, SIDEW); face(gran, 'happy'); gran.aR.sh.rotation.set(-0.2, 0, 2.5 + 0.25 * sin(t * 7)); gran.aR.el.rotation.set(-0.3, 0, 0);
  push([SHX - 9, GY + 5.6, -38, SHX - 3, GY + 4.2, -15, 44], [SHX - 8.6, GY + 5.5, -36.8, SHX - 3, GY + 4.2, -15, 44], t, d); });
// 6 She has never once come inside. Not even for Christmas. At Christmas, she waves through the window.
SK(6, (t, d) => { kmd('day'); A(gran, SHX - 6.0, SHZ - 7.6, -PI / 2, SIDEW); face(gran, 'flat');
  push([SHX + 0.4, GY + 7.2, -25.5, SHX - 24, GY + 4.6, -10.0, 42], [SHX + 0.1, GY + 7.1, -25.0, SHX - 24, GY + 4.6, -10.0, 40], t, d); });
const xmasIn = () => { XMAS.visible = true; A(mochi, WXC - 2.8, -4.7, PI + 0.15, 0); face(mochi, 'happy'); A(mom, WXC + 3.2, -4.2, PI - 0.15, 0); face(mom, 'happy'); A(milo, WXC + 0.2, -2.8, PI, 0); face(milo, 'smile'); };
const granWin = (t, f = 'happy') => { A(gran, WXC + 0.2, -10.9, 0, PORCH); face(gran, f); gran.aR.sh.rotation.set(-0.3, 0, 2.55 + 0.3 * sin(t * 6)); gran.aR.el.rotation.set(-0.25, 0, 0); return gran; };
SK(6, (t, d) => { nightK({ room: 60 }); snow(t, WXC, -18); xmasIn(); A(gran, WXC + 0.2, -10.9, 0, PORCH); face(gran, 'flat');
  push([WXC - 9, 6.2, -30, WXC, 5.4, -8, 42], [WXC - 8.5, 6.1, -28.6, WXC, 5.4, -8, 42], t, d); }, 'Christmas');
SK(6, (t, d) => { kmd('innight', { room: 45 }); snow(t, WXC, -18); xmasIn(); granWin(t); mochi.aR.sh.rotation.set(-0.3, 0, 2.4 + 0.25 * sin(t * 7 + 1)); mochi.aR.el.rotation.set(-0.3, 0, 0);
  push([WXC + 1.6, 9.0, 5.6, WXC + 0.2, 5.0, -10.0, 46], [WXC + 1.5, 8.8, 4.8, WXC + 0.2, 5.0, -10.0, 44], t, d); }, 'waves');
// 7 Merry Christmas, everybody!
SK(7, (t, d) => { kmd('innight', { room: 45 }); snow(t, WXC, -18); XMAS.visible = true; granWin(t); push([WXC + 1.4, 5.6, -4.2, WXC + 0.2, 4.9, -10.9, 34], [WXC + 1.3, 5.5, -4.8, WXC + 0.2, 4.9, -10.9, 32], t, d); });
// 8 I thought she just liked the shed.
SK(8, (t, d) => { nightK({ shed: 30 }); snow(t, SHX - 2, -20); const u = clamp(t / (d * 0.85)); const x = lerp(SHX - 8.5, SHX - 2.0, Math.min(1, u * 1.4)), z = lerp(SHZ - 7.8, SHZ - 5.8, sm(clamp((u - 0.55) / 0.45)));
  A(gran, x, z, u < 0.6 ? PI / 2 : lerp(PI / 2, 0, sm(clamp((u - 0.6) / 0.25))), GY + 0.2); walkP(gran, t, 5, 0.4); face(gran, 'flat');
  push([SHX - 12, GY + 4.8, -31, SHX - 3, GY + 3.6, -16, 42], [SHX - 11.5, GY + 4.7, -30, SHX - 3, GY + 3.6, -16, 42], t, d); });
// 9 Then last Thursday, I walked home through the park with Dash and Zara.
const trio = (t, x0, f = 'happy') => { const x = x0 + t * 3.2; A(milo, x, PARKZ - 0.1, PI / 2, 0.1); walkP(milo, t, 6, 0.45); face(milo, f); neck(true); NECK.userData.key.rotation.z = sin(t * 6) * 0.25;
  A(dash, x + 3.4, PARKZ + 0.6, PI / 2, 0.1); walkP(dash, t + 0.4, 6, 0.45); face(dash, 'smile'); A(zara, x - 3.4, PARKZ - 0.5, PI / 2, 0.1); walkP(zara, t + 0.9, 6, 0.45); face(zara, 'happy'); return x; };
SK(9, (t, d) => { kmd('day'); const x = trio(t, -36); push([x + 1, 5.2, 29, x, 3.4, PARKZ, 42], [x + 1.6, 5.2, 28.5, x + 0.6, 3.4, PARKZ, 42], t, d); });
SK(9, (t, d) => { kmd('day'); const x = trio(t, -30); push([x + 17, 4.6, PARKZ - 4.5, x + 1, 3.6, PARKZ, 40], [x + 17.5, 4.6, PARKZ - 4.4, x + 1.5, 3.6, PARKZ, 40], t, d); }, 'Dash');
// 10 At our front door, I reached for my key. The string was there. The key was gone.
SK(10, (t, d) => { kmd('day'); doorOpen(1); const u = clamp(t / 1.3); const z = lerp(-19.6, -12.4, u), sf = (q) => q < -17.1 ? GY + 0.1 : q < -16.1 ? STEP2 : q < -15.0 ? STEP1 : 0, y = Math.max(sf(z + 1.2), sf(z - 1.2));
  A(milo, DOORX, z, 0, y); if (u < 1) walkP(milo, t, 6, 0.45); face(milo, 'happy'); neck(false); push([DOORX + 2.6, 5.2, -28.5, DOORX, 3.8, -13, 42], [DOORX + 2.4, 5.2, -27.4, DOORX, 3.8, -13, 42], t, d); });
const atDoor = (f, k) => { A(milo, DOORX, -11.4, 0, PORCH); face(milo, f); neck(false); aimArm(milo, milo.aR, 1, 1.35 * k + 1.6 * (1 - k), 3.0 * k + 2.2 * (1 - k), 1.5 * k + 0.3 * (1 - k), 0.4 * k + 0.1); };
SK(10, (t, d) => { kmd('inday'); doorOpen(1); atDoor('smile', ramp(t, 0.15, 0.45)); push([DOORX + 1.8, 5.6, -1.2, DOORX, 3.8, -11.4, 40], [DOORX + 1.7, 5.5, -2.0, DOORX, 3.8, -11.4, 39], t, d); }, 'reached');
SK(10, (t, d) => { kmd('inday'); doorOpen(1); atDoor('flat', 1); push([DOORX + 1.2, 4.6, -2.6, DOORX + 0.3, 3.4, -11.4, 34], [DOORX + 1.1, 4.5, -3.4, DOORX + 0.3, 3.4, -11.4, 32], t, d); }, 'string');
SK(10, (t, d) => { kmd('inday'); doorOpen(1); atDoor('shock', 1); cuK(milo, t, d, { dist: 8.5, yaw: 0.12, fov: 36 }); }, 'gone');
// 11 Behind me, the door slammed. Every window clicked, one after another.
SK(11, (t, d, wt) => { kmd('day'); const ts = wt('slammed'); doorOpen(1 - sm(clamp((t - ts + 0.1) / 0.18))); A(milo, DOORX - 2.2, -13.0, PI - 0.25, PORCH); face(milo, t > ts + 0.05 ? 'shock' : 'sad'); neck(false);
  milo.neck.rotation.y = t > ts + 0.1 ? -0.5 * ramp(t, ts + 0.1, 0.25) : 0; const sh = pulse(t, ts + 0.08, 0.25) * 0.12; push([DOORX + 3.6, 4.8 + sh, -24.5, DOORX - 0.4, 4.6, -10, 42], [DOORX + 3.4, 4.8 + sh, -23.6, DOORX - 0.4, 4.6, -10, 42], t, d); });
const clicks = (t, t0) => { const order = [3, 4, 0, 1, 2]; order.forEach((j, i) => { const k = (t - t0 - i * 0.24) / 0.3; const s = LATCHSP[j]; s.visible = k > 0 && k < 1; s.scale.setScalar(0.4 + 2.2 * sin(clamp(k) * PI)); }); };
SK(11, (t, d, wt) => { kmd('day'); clicks(t, wt('clicked') - 0.05); A(milo, DOORX - 2.2, -13.0, PI - 0.25, PORCH); face(milo, 'shock'); neck(false);
  push([412, GY + 7, -46, 410, 10, -9, 52], [412, GY + 7.3, -44.5, 410, 10, -9, 52], t, d); }, 'Every');
// 12 Mom ran to the window. She pulled. She pushed. She banged on the glass.
const MOMX = WXC + 2.7;
const momWin = (t, mode, f = 'shock') => { A(mom, MOMX, -6.05, PI, 0); face(mom, f); let lean = 0, z = 1.75, y = 4.5;
  if (mode === 'pull') lean = -0.12 * (0.5 + 0.5 * sin(t * 10)); if (mode === 'push') lean = 0.1 * (0.5 + 0.5 * sin(t * 10)); if (mode === 'bang') { lean = 0.05; y = 5.0; z = 1.75 + 0.12 * Math.max(0, sin(t * 13)); }
  mom.body.rotation.x = lean; aimArm(mom, mom.aR, 1, 1.2, y, z, 0.25); aimArm(mom, mom.aL, -1, -1.2, y, z, 0.25); return mom; };
SK(12, (t, d) => { kmd('inday'); const u = clamp(t / 0.9); A(mom, lerp(WXC + 10, MOMX, u), lerp(-1.2, -5.3, u), lerp(-PI / 2, PI, sm(u)), 0); if (u < 0.8) run(mom, t); face(mom, 'shock');
  A(milo, WXC - 2.6, -12.4, 0.2, PORCH); face(milo, 'shock'); neck(false); push([WXC + 11.5, 7.2, 1.0, WXC + 0.5, 4.8, -9.0, 50], [WXC + 11.0, 7.1, 0.4, WXC + 0.5, 4.8, -9.0, 50], t, d); });
SK(12, (t, d, wt) => { kmd('inday'); const m = t < wt('pushed') ? 'pull' : t < wt('banged') ? 'push' : 'bang'; momWin(t, m); push([MOMX - 2.0, 5.6, -13.4, MOMX, 5.0, -6.2, 40], [MOMX - 1.8, 5.6, -12.8, MOMX, 5.0, -6.2, 39], t, d); }, 'pulled');
// 13 Milo! Find it! Go!
SK(13, (t, d) => { kmd('inday'); momWin(t, 'bang', 'shock'); push([MOMX + 0.6, 5.8, -13.6, MOMX, 5.3, -6.05, 32], [MOMX + 0.55, 5.8, -13.0, MOMX, 5.3, -6.05, 31], t, d); });
// 14 So I went back. The park. The bench. The bushes. Every step, until dark.
SK(14, (t, d) => { kmd('dusk'); SUN1.visible = true; SUN1.position.set(330, 30, -230); const u = clamp(t / d); A(milo, DOORX - 2 - u * 12, -19.0, -PI / 2, SIDEW); run(milo, t); face(milo, 'shock'); neck(false);
  push([DOORX + 3, 4.2, -12.6, DOORX - 9, 1.6, -22, 46], [DOORX + 2.4, 4.2, -12.8, DOORX - 10, 1.6, -22, 46], t, d); });
const search = (c, f = 'sad') => { c.body.rotation.x = 0.45; c.neck.rotation.x = 0.3; face(c, f); };
SK(14, (t, d) => { kmd('dusk'); const x = -26 + t * 1.6; A(milo, x, PARKZ, PI / 2, 0.1); walkP(milo, t, 4, 0.3); search(milo); neck(false); push([x + 10, 5.6, PARKZ - 9, x, 2.4, PARKZ, 44], [x + 10.4, 5.6, PARKZ - 8.8, x + 0.4, 2.4, PARKZ, 44], t, d); }, 'park');
SK(14, (t, d) => { kmd('dusk'); A(milo, PBENCH.x + 0.6, PBENCH.z - 2.6, 0, 0.1); squat(milo, 0.8); milo.neck.rotation.x = 0.5; face(milo, 'sad'); neck(false); push([PBENCH.x - 8.4, 5.4, PBENCH.z - 9.6, PBENCH.x, 1.8, PBENCH.z - 0.8, 44], [PBENCH.x - 8.0, 5.4, PBENCH.z - 9.2, PBENCH.x, 1.8, PBENCH.z - 0.8, 44], t, d); }, 'bench');
SK(14, (t, d) => { kmd('dusk'); A(milo, -9.6, 14.2, 0.1, 0.1); search(milo, 'sad'); reachP(milo, 0.55, sin(t * 7) * 0.08); neck(false); push([-1.4, 5.0, 6.0, -9.0, 2.0, 16.0, 44], [-1.6, 5.0, 6.6, -9.0, 2.0, 16.0, 44], t, d); }, 'bushes');
SK(14, (t, d, wt) => { const dk = t > wt('dark') - 0.2; kmd(dk ? 'night' : 'dusk', { moon: 34 }); const x = 4 - t * 1.4; A(milo, x, PARKZ, -PI / 2, 0.1); walkP(milo, t, 3.5, 0.28); search(milo, 'sad'); neck(false);
  TORCH.visible = true; TORCH.userData.light.intensity = dk ? 80 : 40; milo.aR.sh.rotation.set(-0.75, 0, 0.12); milo.aR.el.rotation.set(-0.35, 0, 0); push([x - 11, 5.0, PARKZ - 7.6, x, 2.2, PARKZ, 42], [x - 11.2, 5.0, PARKZ - 7.0, x - 0.5, 2.2, PARKZ, 42], t, d); }, 'Every');
// 15 Nobody in this town has ever found a lost key. Not one. They just go.
SK(15, (t, d) => { kmd('night', { moon: 20 }); const x = -2 - t * 1.2; A(milo, x, PARKZ, -PI / 2, 0.1); walkP(milo, t, 3.5, 0.28); search(milo, 'sad'); neck(false); TORCH.visible = true; TORCH.userData.light.intensity = 90; milo.aR.sh.rotation.set(-0.75, 0, 0.12); milo.aR.el.rotation.set(-0.35, 0, 0);
  push([x + 4, 34, 46, x - 4, 0, 6, 44], [x + 4, 36, 47, x - 4, 0, 6, 44], t, d); });
SK(15, (t, d, wt) => { kmd('night', { moon: 30 }); const tg = wt('go'); LOSTK.visible = true; LOSTK.position.set(-6.8, 0.36, -8.6); lostFade(sm(clamp((t - tg + 0.1) / 0.55))); const s = LATCHSP[0]; const k = (t - tg) / 0.5; s.visible = k > 0 && k < 1; s.position.set(-6.8, 0.9, -8.6); s.scale.setScalar(0.2 + 0.9 * sin(clamp(k) * PI));
  push([-5.6, 3.6, -13.6, -6.8, 0.4, -8.6, 32], [-5.7, 3.4, -13.0, -6.8, 0.4, -8.6, 30], t, d); }, 'They');
// 16 That night, I slept on the porch. Around ten, the cat flap squeaked.
SK(16, (t, d) => { nightK({ porch: true }); sitPorch('sad'); milo.neck.rotation.x = 0.2; push([384.4, 5.4, -18.6, 392.2, 2.4, -10.8, 44], [384.8, 5.3, -18.0, 392.2, 2.4, -10.8, 44], t, d); });
SK(16, (t, d, wt) => { nightK({ porch: true, flap: 26 }); FLAP.rotation.x = 0.55 * sm(clamp((t - 0.15) / 0.35)) * (0.85 + 0.15 * sin(t * 9)); sitPorch('shock'); milo.neck.rotation.y = -0.6;
  push([DOORX - 1.6, 2.6, -15.0, DOORX, 1.0, -8.3, 36], [DOORX - 1.5, 2.5, -14.4, DOORX, 1.0, -8.3, 34], t, d); }, 'cat');
// 17 Cheese sandwich. And another cheese sandwich.
const mochiFlap = (k, f = 'happy') => { A(mochi, DOORX - 0.6, -5.6, PI / 2, 0.06); squat(mochi, 0.6); face(mochi, f); SANDM.visible = true; aimArm(mochi, mochi.aR, 1, 1.7, 2.3, 0.9 + 0.3 * k, 0.15); mochi.aL.sh.rotation.set(-0.3, 0, -0.2); return mochi; };
SK(17, (t, d) => { kmd('innight', { room: 40 }); mochiFlap(0.5 + 0.5 * sin(t * 3)); FLAP.rotation.x = 0.4; push([DOORX + 9.4, 3.6, -3.4, DOORX + 0.2, 2.0, -6.2, 40], [DOORX + 9.0, 3.6, -3.6, DOORX + 0.2, 2.0, -6.2, 38], t, d); });
// 18 Mochi pushed them through, one at a time. Then her whole arm, just to hold my hand.
SK(18, (t, d) => { nightK({ porch: true, flap: 26 }); sitPorch('happy'); const u = sm(clamp((t - 0.1) / 0.8));
  FLAP.rotation.x = u < 1 ? 0.5 + 0.4 * u : 0.3; SANDO.visible = true; SANDO.position.set(DOORX + 0.1, 0.32, lerp(-8.1, -9.3, u)); SANDO.rotation.set(0, 0.2, 0); SANDO2.visible = true; SANDO2.position.set(MSIT.x - 1.0, 0.3, -13.4); SANDO2.rotation.set(0, -0.4, 0);
  push([385.0, 6.4, -16.6, DOORX + 0.6, 1.4, -9.8, 42], [385.4, 6.3, -16.0, DOORX + 0.6, 1.4, -9.8, 41], t, d); });
SK(18, (t, d) => { nightK({ porch: true, flap: 26 }); sitPorch('happy'); const u = sm(clamp((t - 0.05) / 0.5)); FLAP.rotation.x = 1.45 * u;
  MARM.visible = true; MARM.position.set(DOORX, 0.95, lerp(-7.6, -9.0, u)); SANDO2.visible = true; SANDO2.position.set(MSIT.x - 1.0, 0.3, -13.4);
  MARM.userData.held = true; const k = ramp(t, 0.35, 0.5); aimArm(milo, milo.aR, 1, 1.9 * k + 1.5 * (1 - k), 2.6 * k + 2.4 * (1 - k), 1.5 * k + 0.3 * (1 - k), 0.25);
  push([386.0, 7.6, -12.9, 392.2, 1.8, -10.3, 44], [386.3, 7.4, -12.8, 392.2, 1.8, -10.3, 43], t, d); }, 'arm');
// 19 At midnight, Grandma tapped me on the shoulder. She had a lantern.
const sleepy = () => { sitPorch('sleep'); milo.neck.rotation.set(0.3, 0, 0.18); milo.aR.sh.rotation.set(-0.35, 0, 0.2); milo.aL.sh.rotation.set(-0.35, 0, -0.2); };
const granTap = (tap) => { A(gran, 392.0, -14.2, 0, PORCH); gran.body.rotation.x = 0.22; face(gran, 'granny'); lantern(true, 0.2); aimArm(gran, gran.aR, 1, 1.65, 2.75 + 0.12 * tap, 0.65, 0.3); };
SK(19, (t, d, wt) => { nightK({ porch: false }); const tap = KN(t, [wt('tapped') + 0.05, wt('tapped') + 0.35], 0.2); sleepy(); if (t > wt('tapped') + 0.5) { face(milo, 'shock'); milo.neck.rotation.set(0, 0.5, 0); }
  granTap(tap); push([383.0, 8.6, -13.6, 392.3, 4.6, -12.8, 44], [383.4, 8.5, -13.6, 392.3, 4.6, -12.8, 44], t, d); });
SK(19, (t, d) => { nightK({ porch: false }); A(gran, 392.0, -14.2, -0.5, PORCH); face(gran, 'granny'); lantern(true, 0.55); cuK(gran, t, d, { yaw: -1.0, dist: 10 }); }, 'lantern');
// 20 Get your shoes on. And don't tell your mother.
SK(20, (t, d) => { nightK({ porch: false }); A(gran, 392.0, -14.2, -0.5, PORCH); face(gran, 'granny'); lantern(true, 0.3); gran.neck.rotation.x = 0.12; cuK(gran, t, d, { yaw: -0.85, dist: 9.5, fov: 32 }); });
// 21 She led me past the last streetlight, deep into the woods.
SK(21, (t, d) => { nightK({ porch: false }); const x = 361 - t * 2.4; A(gran, x, -36.4, -PI / 2, SIDEW); walkP(gran, t, 5, 0.4); face(gran, 'flat'); lantern(true, 0.3); A(milo, x + 3.4, -36.9, -PI / 2, SIDEW); walkP(milo, t + 0.5, 5.5, 0.4); face(milo, 'flat'); neck(false);
  push([x + 3.0, 5.4, -21.0, x + 1.7, 3.8, -36.6, 50], [x + 1.6, 5.4, -21.4, x + 0.3, 3.8, -36.6, 50], t, d); });
SK(21, (t, d) => { woods(t, { tree: 0, glint: false }); const z = -52 + t * 2.2; A(gran, KX - 2.8, z, 0, 0); walkP(gran, t, 5, 0.4); face(gran, 'flat'); lantern(true, 0.3); A(milo, KX - 0.8, z - 3.2, 0, 0); walkP(milo, t + 0.5, 5.5, 0.4); face(milo, 'flat'); neck(false);
  push([KX - 2.0, 5.0, z + 13, KX - 2, 3.4, z - 1, 46], [KX - 2.0, 5.0, z + 12.5, KX - 2, 3.4, z - 1, 46], t, d); }, 'deep');
// 22 And then I heard it. A sound like a thousand tiny bells.
SK(22, (t, d) => { woods(t, { tree: 0, glint: false }); A(gran, KX - 3.4, -26, 0, 0); face(gran, 'flat'); lantern(true, 0.3); A(milo, KX - 0.2, -27.4, 0.2, 0); face(milo, 'shock'); neck(false); milo.neck.rotation.set(-0.15, -0.3 * ramp(t, 0.3, 0.6), 0);
  cuK(milo, t, d, { yaw: 0.25, dist: 9.5 }); });
SK(22, (t, d) => { woods(t, { tree: 18 }); A(gran, KX - 4.8, -27, 0, 0); face(gran, 'flat'); lantern(true, 0.3); A(milo, KX - 0.2, -28.2, 0.2, 0); face(milo, 'shock'); neck(false);
  push([KX + 2.5, 3.4, -40, KX, 10, 0, 40], [KX + 2.5, 3.6, -39, KX, 10.2, 0, 38], t, d); }, 'thousand');
// 23 It was a tree. And on every branch, hanging from strings, were keys. Thousands of them. Every key anybody here had ever lost.
const base2 = (t, fm = 'shock', fg = 'flat') => { A(gran, KX - 6.4, -10.4, 0.25, 0); face(gran, fg); lantern(true, 0.3); A(milo, KX - 1.6, -11.4, -0.1, 0); face(milo, fm); neck(false); lookUp(milo, 0.35); };
SK(23, (t, d) => { woods(t); base2(t); push([KX - 7, 5.0, -40, KX - 1, 10, 0, 52], [KX - 6.6, 5.6, -37, KX - 1, 10.4, 0, 52], t, d); });
SK(23, (t, d) => { woods(t, { wind: 1.4 }); base2(t); push([KX - 9.6, 8.0, -15.6, KX - 6.0, 9.6, -2.0, 38], [KX - 9.2, 8.2, -15.0, KX - 5.6, 9.8, -2.0, 36], t, d); }, 'every');
SK(23, (t, d) => { woods(t); base2(t); const u = sm(clamp(t / d)); cam([KX - 12, lerp(4, 17, u), lerp(-22, -26, u), KX, lerp(9, 14, u), 0, 50]); }, 'Thousands');
SK(23, (t, d) => { woods(t); base2(t, 'happy'); const h = headP(milo); push([h.x + 4.6, h.y - 1.4, h.z + 8.4, h.x, h.y + 0.6, h.z, 38], [h.x + 4.3, h.y - 1.4, h.z + 7.8, h.x, h.y + 0.6, h.z, 36], t, d); }, 'Every', 1);
// 24 Mine was on a low branch. I reached for it, and the branch lifted it out of reach.
const MYSPOT = { x: 998.1, z: -6.06 }, OLDSPOT = { x: 998.5, z: -5.27 };
const upCam = (x, z, t, d) => push([x - 1.6, 4.0, z - 13.0, x - 1.0, 6.2, z, 44], [x - 1.5, 4.1, z - 12.3, x - 1.0, 6.3, z, 44], t, d);
const keyCam = (k, t, d, dist = 4.6, up = -0.3) => { k.updateWorldMatrix(true, false); const p = k.position; push([p.x + ACROSS[0] * dist, p.y + up, p.z + ACROSS[1] * dist, p.x, p.y - 0.55, p.z, 30], [p.x + ACROSS[0] * (dist - 0.5), p.y + up, p.z + ACROSS[1] * (dist - 0.5), p.x, p.y - 0.55, p.z, 28], t, d); };
SK(24, (t, d) => { woods(t); A(milo, MYSPOT.x + 0.6, MYSPOT.z - 3.6, 0.2, 0); face(milo, 'shock'); neck(false); lookUp(milo, 0.4); A(gran, KX - 9.5, -8.5, 0.3, 0); face(gran, 'flat'); lantern(true, 0.3); keyCam(MYKEY, t, d); });
SK(24, (t, d, wt) => { const lf = 0.42 * sm(clamp((t - wt('lifted') + 0.1) / 0.5)); woods(t, { lift: lf }); A(milo, MYSPOT.x, MYSPOT.z - 0.85, PI, 0); face(milo, t > wt('lifted') ? 'shock' : 'flat'); neck(false); lookUp(milo, 0.45);
  const k = ramp(t, wt('reached') - 0.1, 0.5); milo.aR.sh.rotation.set(-2.85 * k, 0, 0.12); milo.aR.el.rotation.set(-0.15, 0, 0); A(gran, KX - 8.5, -9.0, 0.3, 0); face(gran, 'flat'); lantern(true, 0.3);
  upCam(MYSPOT.x, MYSPOT.z - 0.85, t, d); }, 'reached');
// 25 It won't come to the one who lost it. Somebody has to fetch it for you.
SK(25, (t, d) => { woods(t, { lift: 0.42 }); A(gran, KX - 8.5, -9.0, 0.6, 0); face(gran, 'granny'); lantern(true, 0.5); A(milo, MYSPOT.x, MYSPOT.z - 0.85, -0.6, 0); face(milo, 'sad'); neck(false); cuK(gran, t, d, { yaw: 0.2 }); });
// 26 She reached up, and my key dropped into her hand, like an apple.
SK(26, (t, d, wt) => { const td = wt('dropped'); const lf = 0.42 * (1 - sm(clamp((t - 0.1) / 0.6))) - 0.06 * sm(clamp((t - 0.5) / 0.4));
  A(gran, MYSPOT.x, MYSPOT.z - 0.35, PI, 0); face(gran, 'granny'); lantern(true, 0.3); lookUp(gran, 0.4); const k = ramp(t, 0.15, 0.6); gran.aR.sh.rotation.set(-2.3 * k, 0, 0.2 * k); gran.aR.el.rotation.set(-0.3 * k, 0, 0);
  A(milo, MYSPOT.x + 4.6, MYSPOT.z - 2.0, -0.9, 0); face(milo, 'shock'); neck(false); lookUp(milo, 0.3);
  let my = null; if (t > td) { gran.root.updateMatrixWorld(true); const hp = handPt(gran); MYH.updateWorldMatrix(true, false); const top = V3(0, 0, 0).applyMatrix4(MYH.matrixWorld).add(V3(0, -MYH.userData.L, 0)); const f = sm(clamp((t - td) / 0.28)); my = top.clone().lerp(hp, f); MYKEY.userData.held = f > 0.25; } if (k > 0.5) MYKEY.userData.held = true;
  woods(t, { lift: lf, my }); if (my) MYKEY.rotation.set(0, 2.05, 0);
  upCam(MYSPOT.x - 1.2, MYSPOT.z, t, d); });
// keys that already fell are held: Milo's in Grandma's right hand
const heldMy = (c = gran) => { c.root.updateMatrixWorld(true); MYKEY.userData.held = true; return FIST(c, c.aR).add(V3(0, 0.75, 0.05)); };
const granHolds = () => { gran.aR.sh.rotation.set(-1.0, 0, 0.1); gran.aR.el.rotation.set(-0.7, 0, 0); };
const GH = { x: 994.0, z: -9.6 };
// 27 Then I saw the key next to mine. Old. Iron. On a faded red ribbon.
SK(27, (t, d) => { A(gran, GH.x, GH.z, 0.2, 0); granHolds(); face(gran, 'flat'); lantern(true, 0.3); woods(t, { my: heldMy() }); keyCam(OLDKEY, t, d, 5.4, -0.1); });
// 28 Grandma was looking at it too.
SK(28, (t, d) => { A(gran, GH.x, GH.z, 0.2, 0); granHolds(); face(gran, 'flat'); lantern(true, 0.4); lookUp(gran, 0.3); woods(t, { my: heldMy() }); cuK(gran, t, d, { yaw: -0.45, up: -0.6, ty: 0.3 }); });
// 29 I was nine.
SK(29, (t, d) => { A(gran, GH.x, GH.z, 0.2, 0); granHolds(); face(gran, 'granny'); lantern(true, 0.4); lookUp(gran, 0.2); woods(t, { my: heldMy() }); cuK(gran, t, d, { yaw: -0.35, dist: 8.5, up: -0.3, fov: 32 }); });
// 30 She'd been coming here for seventy years. And nobody had ever come with her.
SK(30, (t, d) => { A(gran, GH.x, GH.z, 0.2, 0); granHolds(); face(gran, 'flat'); lantern(true, 0.3); woods(t, { my: heldMy() }); push([KX - 16, 3.6, -26, KX - 3, 6.5, -4, 46], [KX - 15.4, 3.8, -25, KX - 3, 6.6, -4, 46], t, d); });
SK(30, (t, d) => { A(gran, GH.x, GH.z, 0.2, 0); granHolds(); face(gran, 'flat'); lantern(true, 0.3); woods(t, { my: heldMy() }); A(milo, GH.x - 4.4, GH.z - 1.8, 0.9, 0); face(milo, 'sad'); neck(false);
  const h = headP(milo); push([h.x - 1.2, h.y + 0.2, h.z + 9.6, h.x, h.y - 0.3, h.z, 36], [h.x - 1.1, h.y + 0.2, h.z + 9.0, h.x, h.y - 0.3, h.z, 34], t, d); }, 'nobody');
// 31 So I reached up. And it dropped into my hand.
SK(31, (t, d, wt) => { const td = wt('dropped'); A(gran, OLDSPOT.x + 4.8, OLDSPOT.z - 2.4, -0.9, 0); granHolds(); face(gran, 'shock'); lantern(true, 0.3);
  A(milo, OLDSPOT.x, OLDSPOT.z, PI, 0); face(milo, t > td ? 'happy' : 'flat'); neck(false); lookUp(milo, 0.4); const k = ramp(t, 0.1, 0.6); milo.aR.sh.rotation.set(-2.6 * k, 0, 0.12); milo.aR.el.rotation.set(-0.2 * k, 0, 0);
  let old = null; if (t > td) { milo.root.updateMatrixWorld(true); const hp = handPt(milo); OLDH.updateWorldMatrix(true, false); const top = V3(0, 0, 0).applyMatrix4(OLDH.matrixWorld).add(V3(0, -OLDH.userData.L, 0)); old = top.clone().lerp(hp, sm(clamp((t - td) / 0.28))); OLDKEY.userData.held = t - td > 0.07; } if (k > 0.4) OLDKEY.userData.held = true;
  woods(t, { my: heldMy(), old }); if (old) OLDKEY.rotation.set(0, 2.05, 0);
  upCam(OLDSPOT.x - 1.2, OLDSPOT.z, t, d); });
// 32 We got home at sunrise. My key turned. The door swung open.
SK(32, (t, d) => { kmd('dawn', { porch: true }); SUNRISE.visible = true; SUNRISE.position.set(360, 30 + t * 3, -230); const u = clamp(t / d); const z = lerp(-23.5, -19.0, u);
  A(milo, DOORX - 2.2, z, 0, GY + 0.16); walkP(milo, t, 5.5, 0.4); face(milo, 'happy'); neck(true); A(gran, DOORX + 2.2, z - 0.8, 0, GY + 0.16); walkP(gran, t + 0.5, 5, 0.38); face(gran, 'flat');
  push([DOORX - 2, 5.0, -36, DOORX, 4.6, -12, 44], [DOORX - 2, 5.2, -34.5, DOORX, 4.8, -12, 44], t, d); });
SK(32, (t, d, wt) => { kmd('dawn', { porch: true }); A(milo, DOORX - 0.6, -11.2, 0.1, PORCH); face(milo, 'flat'); neck(true); NECK.userData.key.visible = false; aimArm(milo, milo.aR, 1, 2.1, 3.85, 1.7, 0.3);
  LOCKKEY.visible = true; LOCKKEY.userData.held = true; LOCKKEY.rotation.z = -PI / 2 * sm(clamp((t - wt('turned') + 0.1) / 0.3)); push([396.6, 4.6, -11.0, 393.1, 3.85, -8.9, 32], [396.3, 4.55, -10.7, 393.1, 3.85, -8.9, 30], t, d); }, 'key');
SK(32, (t, d) => { kmd('dawn', { porch: true, room: 30 }); doorOpen(sm(clamp((t - 0.05) / 0.9)) * 0.9); A(milo, DOORX - 1.6, -11.8, 0.1, PORCH); face(milo, 'happy'); neck(true); A(gran, DOORX + 3.2, -12.6, -0.15, PORCH); face(gran, 'flat');
  push([DOORX + 0.6, 7.4, -22.4, DOORX + 0.4, 4.6, -6, 42], [DOORX + 0.6, 7.3, -21.6, DOORX + 0.4, 4.6, -6, 42], t, d); }, 'door');
// 33 And Grandma just stood there, on the doorstep, holding hers.
const granDoor = (f = 'flat') => { A(gran, DOORX + 0.1, -10.9, 0, PORCH); face(gran, f); aimArm(gran, gran.aR, 1, 1.3, 3.6, 1.5, 0.45); gran.root.updateMatrixWorld(true);
  const p = FIST(gran, gran.aR).add(V3(0, 0.6, 0.05)); OLDKEY.visible = true; OLDKEY.userData.held = true; OLDKEY.position.copy(p); OLDKEY.rotation.set(0, PI, 0.15); OLDH.visible = false; MYKEY.visible = false; MYH.visible = false; return gran; };
SK(33, (t, d) => { kmd('dawn', { porch: true, room: 30 }); doorOpen(0.9); granDoor('flat'); A(milo, 396.4, -3.8, PI - 0.6, 0); face(milo, 'happy'); neck(true); push([DOORX + 1.5, 5.4, -0.4, DOORX + 0.1, 4.0, -10.9, 36], [DOORX + 1.4, 5.3, -1.4, DOORX + 0.1, 4.0, -10.9, 34], t, d); });
// 34 Our house was her house, once. My room was her room.
SK(34, (t, d) => { kmd('inday', { room: 0 }); OLDPHOTO.visible = true; push([412.6, 8.4, -2.0, 412.6, 8.4, -7.7, 36], [412.6, 8.4, -2.8, 412.6, 8.4, -7.7, 34], t, d); });
SK(34, (t, d) => { kmd('dawn', { porch: true, up: [false, true, false] }); push([405.4, 7.4, -42, 404, 13.4, -9, 40], [405.4, 7.8, -40.4, 404, 13.6, -9, 38], t, d); }, 'My');
// 35 She stepped inside and put her hand on the wall, like she was saying hello.
SK(35, (t, d) => { kmd('inday'); doorOpen(1.12); const u = clamp(t / 1.2); A(gran, DOORX + 0.1, lerp(-6.7, -4.4, u), 0, 0); if (u < 1) walkP(gran, t, 4.5, 0.35); face(gran, 'flat'); lookUp(gran, 0.15);
  A(mom, 398.2, -1.0, -2.4, 0); face(mom, 'shock'); A(mochi, 400.6, 0.4, -2.0, 0); face(mochi, 'shock'); A(milo, 396.6, -2.6, -2.8, 0); face(milo, 'happy'); neck(true);
  push([394.6, 6.4, 6.4, DOORX - 0.4, 4.0, -8, 44], [394.4, 6.3, 5.6, DOORX - 0.4, 4.0, -8, 44], t, d); });
const granWall = (f = 'granny') => { A(gran, 395.8, -4.7, PI / 2, 0); face(gran, f); aimArm(gran, gran.aR, 1, 2.3, 4.5, 0.35, 0.12); return gran; };
SK(35, (t, d) => { kmd('inday'); doorOpen(0.9); granWall('flat'); push([401.8, 5.6, 2.4, 396.2, 4.4, -6.4, 42], [401.5, 5.5, 1.8, 396.2, 4.4, -6.4, 40], t, d); }, 'hand');
// 36 Hello, old thing.
SK(36, (t, d) => { kmd('inday'); doorOpen(0.9); granWall('granny'); const h = headP(gran); push([h.x + 9.0, h.y - 0.3, h.z + 1.2, h.x, h.y - 0.6, h.z - 0.7, 34], [h.x + 8.4, h.y - 0.3, h.z + 1.1, h.x, h.y - 0.6, h.z - 0.7, 32], t, d); });
// 37 The next night, I went back to the tree with a very long list.
SK(37, (t, d) => { woods(t, { tree: 70 }); OLDKEY.visible = false; OLDH.visible = false; MYKEY.visible = false; MYH.visible = false; A(milo, MYSPOT.x - 1.4, MYSPOT.z - 2.0, PI - 0.15, 0); face(milo, 'happy'); neck(true);
  aimArm(milo, milo.aR, 1, 1.3, 3.7, 1.5, 0.4); milo.root.updateMatrixWorld(true); const p = FIST(milo, milo.aR);
  LIST.visible = true; LIST.position.copy(p).add(V3(0.15 * sin(PI - 0.15), 0.25, 0.15 * cos(PI - 0.15))); LIST.rotation.set(0, PI - 0.15, 0); const hy = LIST.position.y; LIST.children[0].scale.y = (hy - 0.02) / 3.0; LIST.children[0].position.y = -(hy - 0.02) / 2; LIST.userData.b.position.y = -(hy - 0.04);
  push([MYSPOT.x + 0.3, 3.5, MYSPOT.z - 14.4, MYSPOT.x - 2.1, 5.0, MYSPOT.z - 1, 44], [MYSPOT.x + 0.2, 3.6, MYSPOT.z - 13.6, MYSPOT.x - 2.1, 5.2, MYSPOT.z - 1, 44], t, d); });
// 38 Mister Pell's car is for sale.
SK(38, (t, d) => { kmd('day'); SALE.visible = true; A(t1, CARX + 0.2, -43.6, 0, GY + 0.1); face(t1, 'happy'); t1.aR.sh.rotation.set(-0.2, 0, 2.5 + 0.25 * sin(t * 6)); t1.aR.el.rotation.set(-0.3, 0, 0);
  push([CARX - 6.0, GY + 8.8, -16.5, CARX - 0.6, GY + 3.6, -38, 46], [CARX - 5.8, GY + 8.8, -17.6, CARX - 0.6, GY + 3.6, -38, 44], t, d); });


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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// every set lives in its own region; only the region the camera is in is drawn (no far set ever shows on a horizon)
let REG = null, farHidden = [];
const regionOf = (x, z) => x > 900 ? 'woods' : x < 250 ? 'town' : x < 550 ? 'home' : z > 250 ? 'vig' : z > 100 ? 'dash' : 'hill';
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
  oreset(); kreset();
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
