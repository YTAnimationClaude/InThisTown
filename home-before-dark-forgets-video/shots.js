// ====================== HOME BEFORE DARK: shots cut on the narration's word timings ======================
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

// 0 In this town, if you're not home by dark, your family forgets you.
S(0, (t, d) => { md('dusk', {}); SUN1.visible = true; SUN1.position.set(-180, 30, -330); SUN1.scale.setScalar(46);
  A(k2, -70 + t * 5.4, 2.4, PI / 2, ROAD); run(k2, t); face(k2, 'shock'); A(k1, -78 + t * 5.6, -2.2, PI / 2, ROAD); run(k1, t + 0.4); face(k1, 'shock');
  push([-30, 4.2, 16, -64, 6.5, -14, 50], [-33, 4.6, 13, -64, 6.5, -14, 50], t, d); });
S(0, (t, d) => { night({ porch: false }); doorOpen(1); miloPorch('sad', PZ, 393.6); momDoor('flat', 393.0, -6.0); A(mochi, 390.6, -2.4, PI, 0); face(mochi, 'flat'); ZK = 1; push([387.6, 5.6, -22.4, 391.8, 4.4, -5.0, 36], [387.8, 5.5, -21.4, 391.8, 4.4, -5.0, 35], t, d); }, 'family');
// 1 Every evening, when the sun touches the hills, the whole town runs. Bikes. Scooters. Kids with their shoes untied.
S(1, (t, d) => { ZK = 1; md('dusk'); HSUN.position.y = 46 - t * 2.2; push([770, 9, 26, 790, 30, -200, 42], [770, 9.5, 24, 790, 30, -200, 42], t, d); });
S(1, (t, d) => { md('dusk'); SUN1.visible = true; SUN1.position.set(-180, 26, -330);
  for (const [c, x0, z, ph, f] of [[k1, -44, 2.2, 0, 'shock'], [k2, -52, -2.6, 0.5, 'happy'], [mochi, -60, 1.0, 1.1, 'happy'], [t2, -70, -1.4, 0.3, 'flat']]) { A(c, x0 + t * 6, z, PI / 2, ROAD); run(c, t + ph); face(c, f); }
  push([-22, 4.4, 9, -50, 4.2, -2, 48], [-24, 4.2, 8, -50, 4.2, -2, 48], t, d); }, 'town');
S(1, (t, d) => { md('dusk'); ride(zara, BIKE2, -40 + t * 9, ROAD, 2.6, PI / 2, t, 11, 0, -0.06); zara.root.position.y += 0.3; BIKE2.position.y -= 0.3; for (const [l, o] of [[zara.lR, 0], [zara.lL, PI]]) { const q = t * 11 + o; legIK(l, 2.0, 0, 0.3 - 0.3 * cos(q), 1.0 - 0.3 * sin(q)); } face(zara, 'happy'); const x = zara.root.position.x;
  push([x + 6, 4.2, 12, x - 1, 3.4, 2.6, 42], [x + 8, 4.2, 12.5, x, 3.4, 2.6, 42], t, d); }, 'Bikes');
S(1, (t, d) => { md('dusk'); A(dash, -36 + t * 8, -2.2, PI / 2, ROAD + 0.5); dash.floating = true; dash.root.position.y = ROAD + 0.52; SCOOT.visible = true; SCOOT.position.set(0, -0.52, 0);
  face(dash, 'smile'); for (const l of [dash.lR, dash.lL]) { l.sh.rotation.x = 0; l.el.rotation.x = 0; } dash.lL.sh.rotation.x = -0.12; dash.lR.sh.rotation.x = 0.1 + 0.35 * Math.max(0, sin(t * 8)); dash.lR.el.rotation.x = 0.4 * Math.max(0, sin(t * 8));
  for (const l of [dash.lR, dash.lL]) l.ft.rotation.set(-(l.sh.rotation.x + l.el.rotation.x), 0, 0); dash.body.rotation.x = 0.1; aimArm(dash, dash.aR, 1, 1.1, 3.95, 2.15, 0.2); aimArm(dash, dash.aL, -1, -1.1, 3.95, 2.15, 0.2);
  const x = dash.root.position.x; push([x + 5, 3.6, 9.5, x, 3.2, -2.2, 44], [x + 6.5, 3.6, 9.5, x + 1, 3.2, -2.2, 44], t, d); }, 'Scooters');
S(1, (t, d) => { md('dusk'); A(k1, -44 + t * 5, 0, PI / 2, ROAD); run(k1, t, 10, 0.8); face(k1, 'shock'); LACES.forEach(l => l.visible = true); LACES.forEach((l, i) => l.rotation.y = sin(t * 14 + i * 2) * 0.5);
  const x = k1.root.position.x; ZK = 1; cam([x + 3.8, 2.6, 12.5, x + 0.6, 2.6, 0, 40]); }, 'Kids');
// 2 Because when the last light goes, every house forgets anyone still outside. Their name. Their face. Their room.
S(2, (t, d, wt) => { const tg = wt('goes'); md(t < tg ? 'dusk' : 'night'); if (t < tg) { SUN1.visible = true; SUN1.position.set(-180, 26 - 40 * clamp(t / tg), -330); SUN1.scale.setScalar(46); }
  push([-58, 7.2, 22, -50, 5, -18, 50], [-58.5, 7.0, 20, -50, 5, -18, 50], t, d); });
S(2, (t, d) => { md('night'); const h = HS.pell; A(k2, h.x, h.fz + 2.6, PI, 1.2); face(k2, 'sad'); knockP(k2, KN(t, [0.3, 0.6, 1.2, 1.5])); k2.aL.sh.rotation.z = -0.1;
  push([h.x + 5.5, 6.4, h.fz + 12, h.x, 4.6, h.fz, 44], [h.x + 4.8, 6.3, h.fz + 10.6, h.x, 4.6, h.fz, 44], t, d); }, 'forgets');
S(2, (t, d) => { md('flash'); vsB.material.opacity = ramp(t, 0.35, 0.6); push([VX, 11.2, VZ - 4.4, VX, 11.2, VZ - 10, 34], [VX, 11.25, VZ - 5, VX, 11.25, VZ - 10, 34], t, d); }, 'name');
S(2, (t, d) => { md('flash'); vB.material.opacity = ramp(t, 0.3, 0.7); push([VX - 8, 8.6, VZ - 2.6, VX - 8, 8.6, VZ - 10, 36], [VX - 8, 8.6, VZ - 3.4, VX - 8, 8.6, VZ - 10, 36], t, d); }, 'face');
S(2, (t, d) => { md('flash'); const gone = t > 0.45; VBED.visible = !gone; VBOX.visible = gone; push([VX - 1.5, 6.6, VZ - 6, VX + 1.6, 1.8, VZ - 20, 46], [VX - 1.4, 6.5, VZ - 7, VX + 1.6, 1.8, VZ - 20, 46], t, d); }, 'room');
// 3 And if nobody remembers you by sunrise, nobody ever will.
S(3, (t, d) => { md('night'); A(k2, -40, -9.25, 0, 0); k2.floating = true; sitP(k2, 1.45); k2.root.position.y = 1.625 - 1.52 + 0.03; for (const l of [k2.lR, k2.lL]) l.ft.rotation.set(-(l.sh.rotation.x + l.el.rotation.x), 0, 0);
  face(k2, 'sad'); k2.neck.rotation.x = 0.25; k2.aR.sh.rotation.set(-0.5, 0, 0.12); k2.aL.sh.rotation.set(-0.5, 0, -0.12); push([-36, 5.6, 4, -40, 3.4, -9.4, 40], [-36.4, 5.5, 2.8, -40, 3.4, -9.4, 40], t, d); });
S(3, (t, d) => { md('dawn'); put(CAP, -40.6, 1.63, -9.2, 0.4); push([-36, 5.6, 4, -40, 3.4, -9.4, 40], [-36.2, 5.5, 3.4, -40, 3.0, -9.4, 40], t, d); }, 'nobody', 1);
// 4 So nobody is ever late. Nobody.
S(4, (t, d) => { md('dusk', { porch: true }); const u = clamp(t / 1.5); const z = lerp(-19.5, -12, u), sf = (q) => q < -17.1 ? -1.7 : q < -16.1 ? STEP2 : q < -15.0 ? STEP1 : 0, y = Math.max(sf(z + 1.2), sf(z - 1.2)) + 0.28;
  A(milo, DOORX, z, 0, y); run(milo, t, 11, 0.8); face(milo, 'happy'); push([DOORX + 7, 4.0, -25, DOORX, 2.4, -12, 46], [DOORX + 6.4, 4.1, -24, DOORX, 2.4, -12, 46], t, d); });
S(4, (t, d) => { md('indusk'); hooks('three'); A(milo, 397.0, -4.8, 0.6, 0); face(milo, 'happy'); A(mom, 401.6, -3.0, -1.9, 0); face(mom, 'smile');
  ZK = 1; push([393.5, 5.8, 4.5, 399.2, 4.4, -4.0, 46], [393.9, 5.7, 3.8, 399.2, 4.4, -4.0, 46], t, d); }, 'Nobody', 1);
// 5 Until last Friday.
S(5, (t, d) => { md('dusk'); SUN1.visible = true; SUN1.position.set(-180, 34, -330); const h = HS.b; push([h.x + 9, 6, h.fz + 21, h.x, 7, h.fz, 44], [h.x + 7.6, 6.2, h.fz + 18, h.x, 7, h.fz, 44], t, d); });
// 6 I was at Dash's house, one level away from beating the game. When I looked up, the sun was already touching the hills.
const BEANY = 1.42;
function gamers(t, look = 0) { sitOn(milo, DX - 1.7, BEANY, DZ - 1.6, PI / 2, 0.15); sitOn(dash, DX - 1.7, BEANY, DZ + 3.2, PI / 2, 0.15); for (const [c, p, s] of [[milo, PADS[0], 0], [dash, PADS[1], 1.3]]) {
    c.body.rotation.x = 0.12; p.visible = true; p.position.set(0, 0.55 + sin(t * 9 + s) * 0.03, 1.75); p.rotation.set(-0.5, 0, 0); p.scale.x = 2.0; aimArm(c, c.aR, 1, 1.35, 2.62, 1.75, 0.3); aimArm(c, c.aL, -1, -1.35, 2.62, 1.75, 0.3); }
  face(milo, look > 0.5 ? 'shock' : 'happy'); face(dash, 'smile'); milo.neck.rotation.y = 1.0 * look; }
S(6, (t, d) => { md('indusk', { tv: 30 }); DSUN.position.y = 20; gamers(t); push([DX - 9, 6.4, DZ + 13, DX + 1, 3.2, DZ + 0.8, 46], [DX - 8, 6.2, DZ + 11.6, DX + 1, 3.2, DZ + 0.8, 46], t, d); });
S(6, (t, d) => { ZK = 1; md('indusk', { tv: 30 }); DSUN.position.y = 20; gamers(t); push([DX - 6, 5.0, DZ + 0.8, DX + 11, 4.4, DZ + 1, 42], [DX - 5, 4.9, DZ + 0.8, DX + 11, 4.4, DZ + 1, 40], t, d); }, 'one');
S(6, (t, d) => { md('indusk', { tv: 30 }); DSUN.position.y = 20; gamers(t, ramp(t, 0.1, 0.4)); cu(milo, t, d, { dist: 6.6, yaw: -0.35, push: 0.4 }); }, 'When');
S(6, (t, d) => { md('indusk', { tv: 30 }); DSUN.position.y = 17 - t * 1.2; gamers(t, 1); push([DX - 2.6, 5.6, DZ + 4, DX + 3, 6.4, DZ - 60, 44], [DX - 2.6, 5.6, DZ + 2.4, DX + 3, 6.4, DZ - 60, 40], t, d); }, 'sun');
// 7 Go! Go, go, go!
S(7, (t, d) => { md('indusk', { tv: 30 }); DSUN.position.y = 15; A(dash, DX + 2.5, DZ + 3.6, -2.4, 0.06); face(dash, 'shock'); armsUpP(dash, 0.75, sin(t * 18) * 0.2); for (const l of [dash.aR, dash.aL]) l.el.rotation.x = -0.6;
  sitOn(milo, DX - 1.7, BEANY, DZ - 1.6, PI / 2, 0.15); face(milo, 'shock'); milo.neck.rotation.y = 0.9; cu(dash, t, d, { dist: 8.4, yaw: 0.35, push: 0.5, ty: 0.2 }); });
// 8 I jumped on my bike and pedaled harder than I ever had. Halfway up the big hill, my chain snapped.
S(8, (t, d) => { md('dusk'); HSUN.position.y = 30; const x = 712 + t * 7; ride(milo, BIKE, x, HTOP(x), 0, PI / 2, t, 13, HA); face(milo, 'shock');
  push([x + 4, HTOP(x) + 4, 9.5, x - 0.5, HTOP(x) + 3, 0, 44], [x + 6, HTOP(x) + 4.6, 10, x + 1, HTOP(x) + 3.2, 0, 44], t, d); });
S(8, (t, d) => { md('dusk'); HSUN.position.y = 28; const x = 748 + t * 4; ride(milo, BIKE, x, HTOP(x), 0, PI / 2, t, 10, HA); face(milo, 'shock');
  push([722, 7, 34, 760, 12, 0, 46], [722, 7.4, 32, 762, 12, 0, 46], t, d); }, 'Halfway');
S(8, (t, d, wt) => { md('dusk'); HSUN.position.y = 27; const ts = wt('snapped'), sn = t > ts; const x = 760 + Math.min(t, ts) * 3 + (sn ? 0.4 * ramp(t, ts, 0.5) : 0);
  ride(milo, BIKE, x, HTOP(x), 0, PI / 2, sn ? ts + 0.25 * ramp(t, ts, 0.4) : t, 9, HA); face(milo, sn ? 'shock' : 'flat'); if (sn) { milo.body.rotation.x = 0.12 + 0.16 * pulse(t, ts, 0.5); const ch = BIKE.userData.chain; ch.position.y = -0.5 * ramp(t, ts, 0.35); ch.rotation.x = 0.5 * ramp(t, ts, 0.35); }
  const y = HTOP(x); ZK = 1; push([x + 2.6, y + 4.2, -16.5, x, y + 2.6, 0, 40], [x + 2.2, y + 4.1, -15.6, x, y + 2.6, 0, 40], t, d); }, 'chain');
// 9 So I ran. I could see our porch light. I could see the sun sliding down behind the roofs.
S(9, (t, d) => { md('dusk', { porch: true }); SUN1.visible = true; SUN1.position.set(400, 14, -230); SUN1.scale.setScalar(40); A(milo, 366 + t * 6.5, -17.9, PI / 2, GY + 0.1); run(milo, t); face(milo, 'shock');
  const x = milo.root.position.x; push([x + 9, 3.4, -27, x, 2.4, -17.9, 44], [x + 10, 3.5, -27.5, x + 1, 2.4, -17.9, 44], t, d); });
S(9, (t, d) => { ZK = 1; md('dusk', { porch: true }); push([372, 3.0, -21, 395.6, 6.2, -9.4, 30], [372.6, 3.0, -21, 395.6, 6.2, -9.4, 27], t, d); }, 'porch');
S(9, (t, d, wt) => { ZK = 1; md('dusk', { porch: true }); SUN1.visible = true; SUN1.position.set(399, 72 - 42 * clamp(t / d), -230); SUN1.scale.setScalar(40);
  A(milo, 386 + t * 2.2, -27 + t * 3.4, 0.55, GY + 0.1); run(milo, t); face(milo, 'shock'); push([DOORX + 2, 6.4, -12.6, 396, 2.6, -40, 46], [DOORX + 2, 6.3, -13.2, 396, 2.6, -40, 46], t, d); }, 'sun');
// 10 My foot touched the first step. And the last light went out.
S(10, (t, d) => { md('dusk', { porch: true }); const u = clamp(t / 0.7); A(milo, DOORX, lerp(-20.6, -18.8, u), 0, -1.68); walkP(milo, t * 1.4, 9, 0.7); if (u >= 1) { legIK(milo.lR, 2.0, 0, 0.55, 1.9); milo.lL.sh.rotation.x = 0.15; milo.lL.el.rotation.x = 0.1; }
  face(milo, 'shock'); ZK = 1; cam([DOORX + 8.6, 2.4, -22.4, DOORX, 1.0, -18.0, 40]); });
S(10, (t, d, wt) => { const to = wt('out'), off = t > to; md(off ? 'night' : 'dusk', { porch: !off && !flick(t, to - 0.35), room: off ? 45 : 0 }); if (!off) { SUN1.visible = true; SUN1.position.set(399, 6 - 6 * clamp(t / to), -230); }
  A(milo, DOORX, -16.85, 0, STEP2 + 0.02); face(milo, off ? 'shock' : 'sad'); milo.neck.rotation.x = -0.15; push([DOORX - 9, 4.0, -26, DOORX + 0.8, 3.4, -11, 44], [DOORX - 8.4, 3.9, -25, DOORX + 0.8, 3.4, -11, 44], t, d); }, 'And');
// 11 I knocked. Mom opened the door, and she smiled at me.
S(11, (t, d) => { night({ porch: false }); miloPorch('sad', -10.35); knockP(milo, KN(t, [0.25, 0.55, 0.85]));
  push([DOORX + 6.4, 4.8, -15.6, DOORX, 4.4, -8.6, 42], [DOORX + 6.0, 4.7, -14.8, DOORX, 4.4, -8.6, 42], t, d); });
S(11, (t, d) => { night({ porch: false }); miloPorch('sad'); doorOpen(ramp(t, 0.1, 0.7)); momDoor('smile', 392.2, lerp(-3.0, -6.6, ramp(t, 0.8, 0.6))); sideTwo(t, d); }, 'Mom');
S(11, (t, d) => { night({ porch: false }); miloPorch('sad'); doorOpen(1); momDoor('happy'); momCU(t, d); }, 'smiled');
// 12 Oh! Hi, sweetie. Are you lost?
S(12, (t, d) => { night({ porch: false }); miloPorch('sad'); doorOpen(1); momDoor('smile'); mom.neck.rotation.z = 0.12; momCU(t, d); });
// 13 It was her mailman smile. Polite. Kind. The smile you give a stranger.
S(13, (t, d) => { night({ porch: false }); miloPorch('shock'); doorOpen(1); momDoor('smile'); inMilo(t, d); });
S(13, (t, d) => { night({ porch: false }); miloPorch('sad'); doorOpen(1); momDoor('smile'); mom.neck.rotation.z = 0.12 * sin(t * 1.5); momCU(t, d); }, 'Polite');
S(13, (t, d) => { night({ porch: false }); miloPorch('sad'); doorOpen(1); momDoor('smile'); ZK = 1; push([384.4, 5.6, -21.2, 392.0, 4.4, -9.2, 40], [384.8, 5.55, -20.4, 392.0, 4.4, -9.2, 38.5], t, d); }, 'The');
// 14 Mom, it's me. It's Milo.
S(14, (t, d) => { night({ porch: false }); miloPorch('sad'); doorOpen(1); momDoor('smile'); milo.aR.sh.rotation.set(-0.6, 0, 0.1); milo.aR.el.rotation.x = -0.6; inMilo(t, d, { fov: 36 }); });
// 15 Milo? What a nice name. Should I call your parents?
S(15, (t, d) => { night({ porch: false }); miloPorch('sad'); doorOpen(1); momDoor('smile'); mom.neck.rotation.z = -0.14; momCU(t, d); });
S(15, (t, d) => { night({ porch: false }); miloPorch('sad'); doorOpen(1); momDoor('happy'); mom.aL.sh.rotation.set(-0.7, 0, 0.1); mom.aL.el.rotation.x = -0.5; sideTwo(t, d); }, 'Should');
// 16 Behind her, Mochi peeked out. She looked right at me. Then she hid behind Mom.
const mochiPeek = (k, f = 'flat') => { A(mochi, lerp(392.6, 390.5, k), -2.4, PI, 0); face(mochi, f); mochi.body.rotation.z = -0.12 * k; return mochi; };
S(16, (t, d) => { night({ porch: false }); miloPorch('sad', PZ, 393.6); doorOpen(1); momDoor('smile', 393.0, -6.0); mochiPeek(ramp(t, 0.5, 0.6)); ZK = 1; push([387.6, 5.6, -22.4, 391.8, 4.4, -5.0, 36], [387.8, 5.5, -21.4, 391.8, 4.4, -5.0, 35], t, d); });
S(16, (t, d) => { night({ porch: false }); miloPorch('sad', PZ, 393.6); doorOpen(1); momDoor('smile', 393.0, -6.0); mochiPeek(1); ZK = 1; const h = headP(mochi); push([388.4, h.y + 0.3, -19.0, h.x, h.y - 0.3, h.z, 22], [388.5, h.y + 0.3, -18.2, h.x, h.y - 0.3, h.z, 21], t, d); }, 'She');
S(16, (t, d) => { night({ porch: false }); miloPorch('sad', PZ, 393.6); doorOpen(1); momDoor('smile', 393.0, -6.0); mochiPeek(1 - ramp(t, 0.35, 0.5)); ZK = 1; push([387.8, 5.5, -21.4, 391.8, 4.4, -5.0, 35], [388.0, 5.45, -20.6, 391.8, 4.4, -5.0, 34], t, d); }, 'Then');
// 17 And on the wall by the door, there were only two coat hooks. Mine was gone.
S(17, (t, d) => { md('innight', { room: 30 }); hooks('two'); doorOpen(1); momDoor('smile', 392.6); miloPorch('sad'); push([401.4, 6.2, -0.6, 394.6, 4.6, -7.8, 48], [400.6, 6.0, -1.6, 395.2, 4.6, -7.8, 46], t, d); });
S(17, (t, d) => { md('innight', { room: 30 }); hooks('two'); ZK = 1; push([397.6, 7.0, 0.4, 396.8, 6.2, -7.9, 44], [397.4, 6.9, -0.6, 396.8, 6.2, -7.9, 42], t, d); }, 'Mine');
// 18 Get home safe, okay?
S(18, (t, d) => { night({ porch: false }); miloPorch('sad'); doorOpen(1); momDoor('smile'); mom.aR.sh.rotation.set(-2.1, 0, 0.2 + sin(t * 9) * 0.1); mom.aR.el.rotation.set(-0.45, 0, 0); sideTwo(t, d); });
// 19 The door closed. The lock clicked. I had until sunrise.
S(19, (t, d) => { night({ porch: false }); miloPorch('sad'); doorOpen(0.75 * (1 - ramp(t, 0.0, 0.5))); ZK = 1; push([399.6, 5.6, -21.4, DOORX + 0.6, 4.4, -8.6, 40], [399.2, 5.5, -20.6, DOORX + 0.6, 4.4, -8.6, 39], t, d); });
S(19, (t, d) => { night({ porch: false }); miloPorch('sad', -11.6, 390.8); ZK = 1; push([398.0, 5.0, -16.0, 391.8, 4.2, -8.2, 30], [397.7, 4.95, -15.4, 391.8, 4.2, -8.2, 29], t, d); }, 'lock');
S(19, (t, d) => { night({ porch: false }); miloPorch('sad', -10.8); milo.neck.rotation.x = 0.2; push([DOORX + 6, 15, -30, DOORX, 2.4, -10, 42], [DOORX + 6, 16.5, -32, DOORX, 2.4, -10, 42], t, d); }, 'I');
// 20 I tried everything. I hummed Mom's pancake song through the mail slot. She turned up the radio.
S(20, (t, d) => { night({ porch: false }); A(milo, DOORX + 1.5, -12.6, PI, 0); face(milo, 'flat'); milo.neck.rotation.y = 0.35 * sin(t * 1.6); cu(milo, t, d, { dist: 7.2, yaw: -0.3, push: 0.5 }); });
S(20, (t, d) => { night({ porch: false }); A(milo, DOORX + 0.3, -10.2, 0, 0); squat(milo, 0.55); face(milo, 'happy'); milo.neck.rotation.z = 0.15 * sin(t * 4);
  ZK = 1; push([DOORX + 7.4, 4.4, -14.6, DOORX + 0.2, 3.0, -9.2, 42], [DOORX + 6.8, 4.3, -14.0, DOORX + 0.2, 3.0, -9.2, 42], t, d); }, 'hummed');
S(20, (t, d) => { md('innight', { room: 30 }); A(mom, 413.7, -3.6, PI, 0); face(mom, 'flat'); aimArm(mom, mom.aR, 1, 1.1, 3.4, 2.4, 0.3); KNOB.rotation.y = -1.2 * ramp(t, 0.3, 0.6);
  push([406.6, 5.4, -0.4, 412.6, 3.6, -6.4, 42], [407.4, 5.2, -1.2, 412.6, 3.6, -6.4, 40], t, d); }, 'She');
// 21 I wrote my name in chalk across the whole sidewalk. Mom pulled the curtains.
const chalkN = (t, t0, t1) => Math.floor(clamp((t - t0) / (t1 - t0)) * 4.0 + 1e-6);
S(21, (t, d) => { night({ porch: false }); const n = chalkN(t, 0.2, d + 1.4); CHALK.forEach((m, i) => m.visible = i < n); const x = 399.5 + Math.min(3, n) * 3.0 + 0.6;
  A(milo, x, -17.6, PI, GY + 0.14); squat(milo, 0.8); milo.aR.sh.rotation.set(-0.7, 0, 0.15); milo.aR.el.rotation.x = -0.4 + 0.1 * sin(t * 14); CHALKS.visible = true; face(milo, 'flat');
  push([x - 5.5, 3.0, -24.2, x, -0.6, -18.6, 44], [x - 5.0, 3.0, -23.6, x, -0.6, -18.6, 44], t, d); });
S(21, (t, d) => { ZK = 1; night({ porch: false }); CHALK.forEach(m => m.visible = true); A(milo, 412.6, -18.6, -0.4, GY + 0.1); face(milo, 'sad'); milo.neck.rotation.x = -0.4;
  push([404.4, 21, -15.8, 404.2, GY, -19.6, 48], [404.4, 22.5, -15.9, 404.2, GY, -19.6, 48], t, d); }, 'whole');
S(21, (t, d) => { md('innight', { room: 30 }); CHALK.forEach(m => m.visible = true); A(milo, 404.4, -20.4, 0, -1.68); face(milo, 'sad'); A(mom, WXC, -6.0, PI, 0); face(mom, 'flat');
  const k = lerp(0.3, 0.78, ramp(t, 0.25, 1.1)); curtains(k); const e = 6.2 - lerp(1.5, 5.7, k); aimArm(mom, mom.aR, 1, e, 6.2, 0.7, 0.2); aimArm(mom, mom.aL, -1, -e, 6.2, 0.7, 0.2);
  push([WXC + 1.2, 6.4, 3.6, WXC, 4.2, -14, 46], [WXC + 1.0, 6.3, 2.8, WXC, 4.2, -14, 46], t, d); }, 'Mom');
// 22 By midnight, I had nothing left. I sat on the porch swing and shivered.
S(22, (t, d) => { night({ porch: false }); CHALK.forEach(m => m.visible = true); A(milo, DOORX + 5.5 - t * 1.0, -18.9, -1.45, GY + 0.1); walkP(milo, t, 4.5, 0.35); face(milo, 'sad'); milo.neck.rotation.x = 0.3;
  push([DOORX + 2, 16, -42, DOORX + 6, 6, -10, 42], [DOORX + 2, 15.4, -40, DOORX + 6, 6, -10, 42], t, d); });
const shiver = (c, t) => { c.root.position.x += sin(t * 40) * 0.02; c.aR.sh.rotation.set(-0.55, 0, 0.2); c.aL.sh.rotation.set(-0.55, 0, -0.2); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.75; c.neck.rotation.x = 0.25; };
const onSwing = (f = 'sad') => { sitOn(milo, SWX, SWY + 0.15, SWZ + 0.2, PI, 1.1); face(milo, f); return milo; };
S(22, (t, d) => { night({ porch: false }); onSwing('sad'); shiver(milo, t); push([SWX + 4.6, 4.6, SWZ - 9, SWX, 3.4, SWZ, 40], [SWX + 4.2, 4.5, SWZ - 8.2, SWX, 3.4, SWZ, 40], t, d); }, 'sat');
// 23 And I thought about Mochi. When she was little, she was scared of the dark. So we made a knock. Just ours.
S(23, (t, d) => { night({ porch: false }); onSwing('sad'); shiver(milo, t * 0.3); milo.neck.rotation.x = 0.05; cu(milo, t, d, { dist: 6.2, yaw: 0.2, push: 0.4 }); });
const bedMochi = (f = 'shock') => { sitOn(mochi, 434.0, 2.1, 4.0, -PI / 2, 0.0); face(mochi, f); mochi.aR.sh.rotation.set(-0.3, 0, 0.25); mochi.aL.sh.rotation.set(-0.3, 0, -0.25); return mochi; };
S(23, (t, d) => { md('flash', { night: 40 }); bedMochi('shock'); mochi.neck.rotation.y = 0.3 * sin(t * 2); ZK = 1; push([423.6, 6.6, -4.6, 432.4, 3.4, 4.0, 44], [424.2, 6.4, -4.0, 432.4, 3.4, 4.0, 44], t, d); }, 'When');
S(23, (t, d) => { ZK = 1; md('flash', { night: 40 }); bedMochi('shock'); mochi.neck.rotation.y = -0.7; MDOOR.position.z = 10.1 + 0.05 * KN(t, [0.15, 0.4]);
  ZK = 1; push([430.6, 5.6, -3.4, 421.6, 4.6, 9.6, 46], [430.2, 5.5, -2.8, 421.6, 4.6, 9.6, 46], t, d); }, 'So');
S(23, (t, d) => { md('flash', { night: 40 }); bedMochi('happy'); mochi.neck.rotation.y = -0.3; ZK = 1; const h = headP(mochi); push([h.x - 7.4, h.y + 0.4, h.z - 2.4, h.x, h.y - 0.4, h.z, 38], [h.x - 6.8, h.y + 0.4, h.z - 2.2, h.x, h.y - 0.4, h.z, 36], t, d); }, 'Just');
// 24 One. Then two fast. Then one. It meant, it's me. You're safe.
S(24, (t, d, wt) => { md('flash', { night: 40 }); bedMochi('happy'); mochi.neck.rotation.y = -0.6; const ks = [wt('One'), wt('two'), wt('two') + 0.2, wt('one', 1)]; MDOOR.position.z = 10.1 + 0.06 * KN(t, ks, 0.13);
  ZK = 1; push([423.4, 5.0, 3.4, 421.6, 4.4, 10, 40], [423.2, 4.9, 4.0, 421.6, 4.4, 10, 38], t, d); });
S(24, (t, d) => { md('flash', { night: 40 }); bedMochi('happy'); mochi.neck.rotation.y = -0.2; ZK = 1; const h = headP(mochi); push([h.x - 7.0, h.y + 0.3, h.z + 1.6, h.x, h.y - 0.4, h.z, 38], [h.x - 6.6, h.y + 0.3, h.z + 1.5, h.x, h.y - 0.4, h.z, 36], t, d); }, 'It');
// 25 The sky was going grey. I crept along the house to her window.
S(25, (t, d) => { ZK = 1; md('grey', { room: 0 }); push([398, 5.0, -21, 396, 15, -120, 50], [398, 5.2, -21.6, 396, 15.6, -120, 50], t, d); });
S(25, (t, d) => { md('grey'); A(milo, 414 + t * 2.4, -13.1, PI / 2, GY); walkP(milo, t, 6, 0.4); milo.body.rotation.x = 0.28; face(milo, 'flat');
  const x = milo.root.position.x; ZK = 1; push([x + 1.0, 4.6, -26, x + 1.0, 3.0, -12.0, 40], [x + 1.6, 4.6, -25.6, x + 1.6, 3.0, -12.0, 40], t, d); }, 'crept');
// 26 And I knocked. One. Two fast. One.
const atMochiWin = (k, f = 'flat') => { A(milo, MWC - 0.6, -10.5, 0, GY); face(milo, f); knockP(milo, k, -2.15); milo.neck.rotation.x = -0.3; return milo; };
S(26, (t, d, wt) => { md('grey'); const ks = [wt('One'), wt('Two'), wt('Two') + 0.2, wt('One', 1)]; atMochiWin(KN(t, ks, 0.13)); sitOn(mochi, 434.0, 2.1, 4.0, -PI / 2, 0.0); face(mochi, 'sleep'); mochiLight.intensity = 12;
  ZK = 1; push([MWC + 7.0, 4.6, -17.0, MWC - 0.4, 4.0, -8.8, 40], [MWC + 6.6, 4.55, -16.4, MWC - 0.4, 4.0, -8.8, 40], t, d); });
// 27 Nothing.
S(27, (t, d) => { md('ingrey'); atMochiWin(0, 'sad'); milo.aR.sh.rotation.set(0, 0, 0.1); milo.aR.el.rotation.set(0, 0, 0); push([MWC - 1.4, 4.2, -3.0, MWC - 0.6, 3.2, -10.2, 32], [MWC - 1.4, 4.1, -3.6, MWC - 0.6, 3.2, -10.2, 32], t, d); });
// 28 Then, from the other side of the glass, a tiny fist knocked back.
S(28, (t, d, wt) => { md('ingrey'); atMochiWin(0, 'sad'); milo.aR.sh.rotation.set(0, 0, 0.1); milo.aR.el.rotation.set(0, 0, 0); const tk = wt('knocked'), ks = [tk, tk + 0.26, tk + 0.42, tk + 0.7];
  A(mochi, MWC + 0.2, -6.45, PI, 0); face(mochi, 'flat'); const k = KN(t, ks, 0.13); mochi.aR.sh.rotation.set(-1.62 - 0.06 * k, 0, 0.05); mochi.aR.el.rotation.set(-0.12, 0, 0); mochi.root.position.z = -6.45 - 0.12 * k;
  push([MWC + 3.2, 6.0, 0.6, MWC - 0.2, 3.4, -9.4, 44], [MWC + 2.8, 5.8, -0.2, MWC - 0.2, 3.4, -9.4, 42], t, d); });
// 29 Milo?
S(29, (t, d) => { md('grey'); atMochiWin(0, 'happy'); milo.aR.sh.rotation.set(0, 0, 0.1); milo.aR.el.rotation.set(0, 0, 0); A(mochi, MWC + 0.2, -6.45, PI, 0); face(mochi, 'shock');
  ZK = 1; push([MWC + 4.5, 4.0, -17.5, MWC + 0.2, 4.6, -6.4, 30], [MWC + 4.3, 4.0, -16.8, MWC + 0.2, 4.6, -6.4, 28], t, d); });
// 30 The sun came up over the hills. The porch light flicked on. And Mom came running out in her slippers.
S(30, (t, d) => { ZK = 1; md('dawn'); SUNRISE.visible = true; SUNRISE.position.set(360, 34 + t * 5, -230); push([404, 16, -14, 380, 14, -120, 48], [404, 16.4, -14.6, 380, 14.6, -120, 48], t, d); });
S(30, (t, d, wt) => { const t0 = 0.25; md('dawn', { porch: t > t0 && !flick(t, t0) }); push([398.4, 6.2, -14.4, 395.6, 6.4, -9.4, 32], [398.1, 6.2, -13.6, 395.6, 6.4, -9.4, 30], t, d); }, 'porch');
S(30, (t, d) => { md('dawn', { porch: true }); doorOpen(1); const z = lerp(-3.2, -9.6, clamp((t - 0.1) / 1.1)); A(mom, 391.7, z, PI, 0); run(mom, t, 10, 0.45); mom.aR.sh.rotation.z = mom.aL.sh.rotation.z = 0; face(mom, 'shock'); SLIP.forEach(s => s.visible = true);
  A(milo, DOORX, -13.6, 0, 0); face(milo, 'happy'); push([DOORX - 6, 2.4, -16.6, DOORX + 0.5, 1.6, -8.6, 44], [DOORX - 5.6, 2.5, -16, DOORX + 0.5, 1.8, -8.6, 44], t, d); }, 'And');
// 31 Milo! Where have you been all night?
S(31, (t, d) => { md('dawn', { porch: true }); doorOpen(1); A(mom, DOORX + 0.5, -9.8, PI, 0); face(mom, 'happy'); SLIP.forEach(s => s.visible = true); reachP(mom, 0.6); A(milo, DOORX, -13.6, 0, 0); face(milo, 'happy');
  ZK = 1; const h = headP(mom); push([h.x + 5.5, h.y + 0.4, h.z - 8.0, h.x, h.y - 0.4, h.z, 36], [h.x + 5.2, h.y + 0.4, h.z - 7.4, h.x, h.y - 0.4, h.z, 34], t, d); });
// 32 She hugged me so hard my feet left the porch.
S(32, (t, d, wt) => { md('dawn', { porch: true }); doorOpen(1); SLIP.forEach(s => s.visible = true); const up = ramp(t, wt('left') - 0.2, 0.5); A(mom, DOORX + 0.5, -10.2, PI, 0); face(mom, 'happy'); mom.body.rotation.x = -0.12 * up;
  Fl(milo, DOORX + 0.5, 2.55 + 1.0 * up, -12.15, 0, 0, 0); face(milo, 'happy'); milo.aR.sh.rotation.set(-0.5, 0, 1.5); milo.aL.sh.rotation.set(-0.5, 0, -1.5); for (const l of [milo.lR, milo.lL]) { l.sh.rotation.x = 0.15 * up; l.el.rotation.x = 0.5 * up; }
  aimArm(mom, mom.aR, 1, 1.5, 2.6 + 1.0 * up, 1.95, 0.1); aimArm(mom, mom.aL, -1, -1.5, 2.6 + 1.0 * up, 1.95, 0.1);
  push([DOORX + 9.4, 4.6, -12.4, DOORX + 0.4, 4.6, -11.2, 42], [DOORX + 8.8, 4.7, -12.0, DOORX + 0.4, 4.8, -11.2, 42], t, d); });
// 33 Inside, my jacket was back on its hook. Mom's. Mochi's. Mine.
const hookCam = (x, t, d, dz = 0) => cam([x + 0.6, 5.0, -2.6 - dz, x, 4.4, -7.8, 36]);
S(33, (t, d, wt) => { md('inday'); hooks('all'); const ks = [[0, 396.8], [wt("Mom's") - 0.1, HOOKX[1]], [wt("Mochi's") - 0.1, HOOKX[2]], [wt('Mine') - 0.1, HOOKX[3]]]; let x = ks[0][1];
  for (let i = 1; i < ks.length; i++) x = lerp(x, ks[i][1], sm(clamp((t - ks[i][0]) / 0.35))); hookCam(x, t, d); });
// 34 And a fourth hook. Right next to Mom's. With a big grey coat on it.
S(34, (t, d, wt) => { md('inday'); hooks('all'); const x = lerp(HOOKX[3], HOOKX[0], sm(clamp(t / 1.2))); const p = ramp(t, wt('grey') - 0.3, 1.4); cam([x + 0.6, 5.0 - 0.6 * p, -2.6 + 1.4 * p, x, 4.4 - 0.4 * p, -7.8, 36]); });
// 35 I asked Mom whose it was. She looked at it for a long time.
S(35, (t, d) => { md('inday'); hooks('all'); A(milo, 400.2, -1.0, -2.3, 0); face(milo, 'flat'); A(mom, 395.4, -3.9, PI + 0.2, 0); face(mom, 'flat');
  ZK = 1; push([387.6, 5.6, -4.2, 398.0, 4.4, -2.4, 46], [388.0, 5.55, -4.0, 398.0, 4.4, -2.4, 45], t, d); });
S(35, (t, d) => { md('inday'); hooks('all'); A(milo, 400.2, -1.0, -2.3, 0); face(milo, 'flat'); A(mom, 395.4, -3.9, PI + 0.2, 0); face(mom, 'flat'); mom.neck.rotation.x = 0.1; ZK = 1; push([391.0, 5.0, -7.3, 395.4, 4.4, -3.9, 50], [391.2, 5.0, -7.2, 395.4, 4.4, -3.9, 48], t, d); }, 'She');
// 36 I don't know, sweetie. It's always been there.
S(36, (t, d) => { md('inday'); hooks('all'); A(mom, 395.4, -3.9, 0.5, 0); face(mom, 'sad'); mom.neck.rotation.z = 0.1; ZK = 1; const h = headP(mom); push([h.x + 4.6, h.y + 0.3, h.z + 8.0, h.x, h.y - 0.4, h.z, 36], [h.x + 4.3, h.y + 0.3, h.z + 7.4, h.x, h.y - 0.4, h.z, 34], t, d); });
// 37 But every evening now, she leaves the porch light on a little longer. Just in case.
S(37, (t, d) => { md('dusk', { porch: true, room: 30 }); A(mom, WXC, -6.2, PI, 0); face(mom, 'flat'); SUN1.visible = true; SUN1.position.set(399, 8, -230);
  push([WXC - 3, 5.4, -17.6, WXC - 1, 5.0, -6, 38], [WXC - 3, 5.6, -19.6, WXC - 1, 5.2, -6, 40], t, d); });
S(37, (t, d) => { md('night', { porch: true, room: 30 }); A(mom, WXC, -6.2, PI, 0); face(mom, 'flat'); CURT.forEach(m => m.visible = true);
  ZK = 1; const cx = (WXC + DOORX) / 2 + 0.6; push([cx, 5.6, -36, cx, 4.6, -10, 46], [cx, 6.4, -41.5, cx, 5.0, -10, 46], t, d); }, 'Just');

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => walker, mom: () => mom }, MILO_TALKS = new Set([14]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// every set lives in its own region; only the region the camera is in is drawn (no far set ever shows on a horizon)
let REG = null, farHidden = [];
const regionOf = (x, z) => x < 250 ? 'town' : x < 550 ? 'home' : z > 250 ? 'vig' : z > 100 ? 'dash' : 'hill';
function regionCull() { if (!REG) { REG = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), ST.root, SUN1, SUNRISE]);
    scene.children.forEach(o => { if (o.isLight || skip.has(o) || (o.isSprite && o.material === CLOUDM)) return; let x, z; if (o.isSprite) { x = o.position.x; z = o.position.z; } else { b.setFromObject(o); if (b.isEmpty()) return; const c = b.getCenter(new THREE.Vector3()); x = c.x; z = c.z; } REG.push([o, regionOf(x, z)]); }); }
  const r = regionOf(camera.position.x, camera.position.z); for (const [o, rg] of REG) if (rg !== r && o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false;
  oreset();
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
