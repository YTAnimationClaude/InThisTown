// ====================== THE CROSSING GUARD'S SIGN: shots cut on the narration's word timings ======================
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
const RD = 0.15, SW = 0.3, DX = SX - 3.4, DZ = 1.0, CW = SX + 1.6;               // road and sidewalk heights; Miss Dot's spot; the kids' line across
const tf = (t, t0) => Math.min(t, t0);                                           // time that stops at t0 (the freeze)
const md = (name) => mood(name);
const yAt = (z) => Math.abs(z) > 7.9 ? SW : Math.abs(z) > 4.9 ? 0.45 : RD;      // the kerb (z 6.0..6.5, top 0.45) is stepped onto
// a kid crossing from the far sidewalk to the school; walks while z moves
function cross(c, x, t, t0, v = 2.4, f = 'happy', z0 = 9.5, z1 = -9.5) { const z = Math.max(z1, Math.min(z0, z0 - v * (t - t0))); A(c, x, z, PI, yAt(z)); if (z > z1 && z < z0) walkP(c, t, 5.2, 0.42); face(c, f); return z; }
// Miss Dot at her spot facing the oncoming lane; k = how far the sign is up
function guard(k, f = 'smile', o = {}) { A(dot, o.x ?? DX, o.z ?? DZ, o.ry ?? -PI / 2, yAt(o.z ?? DZ)); holdSign(dot, k, { left: true, ...o }); face(dot, f); return dot; }
function lift(t, t0, d = 0.35) { return ramp(t, t0, d); }
function waveL(c, t, a = 2.5) { c.aL.sh.rotation.set(0, 0, -(a + 0.22 * sin(t * 9))); c.aL.el.rotation.set(0, 0, -0.3 - 0.3 * sin(t * 9)); }
const look = (c, y = 0, x = 0) => { c.neck.rotation.y = y; c.neck.rotation.x = x; };

// 0 In this town, the crossing guard's sign can stop anything.
S(0, (t, d, wt) => { md('day'); shadowHalf = 40; const ts = wt('stop'); const k = lift(t, ts - 0.4); guard(k, 'smile', { turn: 0.6 }); freezeRing(t - ts + 0.05);
  setCar(0, 70 - 9 * (ts - tf(t, ts)) , BUSZ); setLeaves(DX - 4, DZ - 2, tf(t, ts) + 3);
  A(k1, CW - 1, 9.0, PI, SW); A(k2, CW + 3.4, 9.8, PI, SW); face(k1, 'happy'); face(k2, 'smile');
  push([DX - 15, 9.5, DZ + 17, DX + 1, 4, DZ - 3, 46], [DX - 13.6, 8.8, DZ + 15.4, DX + 1, 4, DZ - 3, 46], t, d); });
S(0, (t, d) => { md('day'); guard(1, 'smile', { turn: 0.35 }); setLeaves(DX - 4, DZ - 2, 9); setCar(0, 70, BUSZ);
  push([DX - 12.4, 4.0, DZ + 6.0, DX, 8.0, DZ - 0.6, 48], [DX - 11.6, 4.1, DZ + 5.6, DX, 8.0, DZ - 0.6, 48], t, d, eo); }, 'anything');
// 1 Her name was Miss Dot. For forty years, she stood outside our school in a bright yellow vest.
S(1, (t, d) => { md('day'); guard(0, 'happy'); cu(dot, t, d, { dist: 7.6, yaw: 0.3, ty: -0.3, push: 0.6 }); });
S(1, (t, d) => { md('day'); shadowHalf = 40; guard(0, 'smile', { turn: 0.8 }); for (const [c, x, z, ph] of [[zara, SX - 2, -11, 0], [dash, SX + 1.6, -13.5, 1], [mochi, SX - 0.6, -16.5, 2]]) { A(c, x, z - t * 1.3, PI, SW); walkP(c, t + ph, 5, 0.4); }
  push([SX - 3, 7, 23, SX - 1, 5, -14, 50], [SX - 2.4, 6.6, 20.5, SX - 1, 5, -14, 50], t, d); }, 'forty');
S(1, (t, d) => { md('day'); guard(0, 'happy'); cu(dot, t, d, { dist: 10.4, yaw: 0.3, ty: -1.5, up: -0.8, push: 0.7, fov: 40 }); }, 'vest');
// 2 When she lifted her sign, the cars stopped. So did everything else.
S(2, (t, d, wt) => { md('day'); const tl = wt('lifted'), ts = wt('stopped'); guard(lift(t, tl), 'smile', { turn: 0.7 }); freezeRing(t - tl - 0.25); setCar(0, 70 - 10 * (ts - tf(t, ts)), BUSZ); setCar(1, 58 - 10 * (ts - tf(t, ts)), BUSZ);
  push([DX - 1, 5.2, DZ + 15, DX - 2, 5.0, DZ, 50], [DX - 1.2, 5.1, DZ + 14, DX - 2, 5.0, DZ, 50], t, d); });
S(2, (t, d) => { md('day'); shadowHalf = 34; guard(1, 'smile'); setCar(0, 70, BUSZ); setCar(1, 58, BUSZ); setLeaves(SX, 1, 6.2); setPigeon(SX + 2, 8.6, -2, 2.2, 0.4);
  cross(zara, CW - 1.4, t, -2.8); cross(dash, CW + 2.8, t, -1.0); cross(mochi, CW + 0.6, t, 0.8); push([SX + 11.5, 6.4, -16.5, SX - 1, 3.6, 2, 52], [SX + 10.8, 6.4, -15.6, SX - 1, 3.6, 2, 52], t, d); }, 'everything');
// 3 Rain stopped halfway down. Bees stopped in the flowers.
S(3, (t, d, wt) => { md('rain'); const ts = wt('stopped'); guard(1, 'smile', { turn: 0.6 }); setFRain(DX, DZ, tf(t, ts) + 2); setCar(0, 70, BUSZ); cross(k1, CW - 0.6, t, 0.2, 1.8, 'happy'); cross(k2, CW + 3.4, t, -1.2, 1.8, 'smile');
  push([DX - 9.6, 4.4, DZ + 11.4, DX + 1.4, 4.6, DZ - 1, 46], [DX - 9.0, 4.4, DZ + 10.6, DX + 1.4, 4.6, DZ - 1, 46], t, d); });
S(3, (t, d, wt) => { md('day'); const ts = wt('stopped', 1); setBees(SX + 10, -17.5, tf(t, ts) + 1, tf(t, ts) + 1, 1.5);
  push([SX + 13.4, 4.0, -11.8, SX + 10, 2.4, -17.5, 46], [SX + 13.1, 3.9, -12.2, SX + 10, 2.4, -17.5, 46], t, d); }, 'Bees');
// 4 Once, Dash kicked a ball over the fence, and it just hung there.
const BALL0 = new THREE.Vector3(112.5, 0.86, -11.1), BALL1 = new THREE.Vector3(112.6, 7.4, -5.8);
function ballArc(k) { BALL.visible = true; BALL.position.lerpVectors(BALL0, BALL1, k); BALL.position.y = lerp(BALL0.y, BALL1.y, Math.sin(k * PI / 2)) ; BALL.rotation.set(k * 9, k * 4, 0); }
function kickP(c, k) { const s = sin(k * PI); c.lR.sh.rotation.x = lerp(0.5, -1.1, smooth(k)); c.lR.el.rotation.x = 0.6 * (1 - k); c.aL.sh.rotation.x = -0.5 * s; c.aR.sh.rotation.x = 0.4 * s; c.body.rotation.x = -0.08 * s; }
S(4, (t, d, wt) => { md('day'); const tk = wt('kicked'); A(dash, 112, -14.0, 0, 0.12); kickP(dash, ramp(t, tk - 0.25, 0.3)); face(dash, 'cool'); const k = clamp((t - tk + 0.08) / 0.9); if (t < tk - 0.08) { BALL.visible = true; BALL.position.copy(BALL0); } else ballArc(k * 0.96);
  push([104.2, 3.8, -9.6, 112.4, 2.8, -12.2, 48], [104.8, 3.7, -9.7, 112.4, 2.8, -12.2, 48], t, d); });
S(4, (t, d) => { md('day'); ballArc(1); BALL.rotation.set(8.6, 3.8, 0); guard(1, 'smile', { x: 104.5, z: -3.4, ry: PI / 2 - 0.6 }); push([121, 3.4, 9.2, 111.5, 4.8, -6.2, 52], [120.3, 3.5, 8.5, 111.5, 4.8, -6.2, 52], t, d, eo); }, 'hung');
// 5 It waited for me. Respect.
S(5, (t, d) => { md('day'); A(dash, 112.6, -7.4, 0, SW); face(dash, 'cool'); const k = ramp(t, 0.2, 0.6); dash.aR.sh.rotation.set(-3.12, 0, 0.12 + 0 * k); dash.aR.el.rotation.x = 0;
  BALL.visible = true; BALL.position.copy(handAt(dash)).add(new THREE.Vector3(0, 0.96, 0)); if (t > d - 0.7) dash.neck.rotation.x = 0.25 * sin(clamp((t - d + 0.7) / 0.5) * PI);
  cu(dash, t, d, { dist: 10.2, yaw: -0.3, ty: 0.7, up: 0.3, push: 0.5, fov: 40 }); });
// 6 Grandma says Miss Dot once stopped a whole thunderstorm, right over the bake sale.
const GRAN_AT = () => { A(gran, SX - 10, -15.2, 0, SW); face(gran, 'smile'); };
S(6, (t, d) => { md('storm'); shadowHalf = 40; GRAN_AT(); guard(1, 'smile', { x: SX - 4.2, z: -8.8, ry: -0.25 }); setFRain(SX - 8, -10, 5.3); BOLT.visible = true; BOLT.position.set(SX - 8, 34, -50); BOLT.scale.setScalar(1.1);
  push([SX - 15, 7, 7.6, SX - 7, 7.4, -13, 54], [SX - 14.6, 6.9, 6.8, SX - 7, 7.4, -13, 54], t, d); });
S(6, (t, d) => { md('storm'); GRAN_AT(); setFRain(SX - 8, -10, 5.3); BOLT.visible = true; BOLT.position.set(SX - 24, 40, -46); BOLT.scale.setScalar(1.4);
  push([SX - 7.4, 6.6, -7.4, SX - 10, 3.9, -13.8, 44], [SX - 7.6, 6.4, -7.9, SX - 10, 3.9, -13.8, 44], t, d); }, 'bake');
// 7 Not one cookie got wet.
S(7, (t, d) => { md('storm'); GRAN_AT(); setFRain(SX - 8, -10, 5.3); gran.aR.sh.rotation.set(-2.05, 0, 0.2); gran.aR.el.rotation.x = -0.55; COOKIE.visible = true; COOKIE.position.copy(handAt(gran)).add(new THREE.Vector3(0, 0.72, 0.2)); COOKIE.rotation.set(1.35, 0, 0); COOKIE.scale.setScalar(1.35);
  cu(gran, t, d, { dist: 9.8, yaw: -0.12, ty: 0.1, tx: 0.6, push: 0.5 }); });
// 8 Miss Dot never said much. She smiled, waited for the last kid to cross, and lowered the sign.
S(8, (t, d) => { md('day'); guard(1, 'smile'); setCar(0, 70, BUSZ); cu(dot, t, d, { dist: 8.4, yaw: 0.4, ty: 0.5, push: 0.5 }); });
S(8, (t, d) => { md('day'); guard(1, 'happy'); setCar(0, 70, BUSZ); cu(dot, t, d, { dist: 7.2, yaw: 0.3, ty: 0.3, push: 0.4 }); }, 'smiled');
S(8, (t, d) => { md('day'); shadowHalf = 34; guard(1, 'smile'); setCar(0, 70, BUSZ); cross(k1, CW - 0.6, t, -2.4, 2.0); cross(k2, CW + 3.4, t, -4.0, 2.0); cross(mochi, CW + 1.2, t, 1.2, 2.2);
  push([SX + 14, 7.4, 13, SX - 1, 3.4, -1, 46], [SX + 13.2, 7.2, 12.2, SX - 1, 3.4, -1, 46], t, d); }, 'waited');
S(8, (t, d, wt) => { md('day'); guard(1 - lift(t, 0.15, 0.6), 'happy', { turn: 0.6 }); setCar(0, 70, BUSZ); A(mochi, CW + 1, -9.6, PI, SW);
  push([DX - 7.4, 5.4, DZ + 9.2, DX, 4.6, DZ, 46], [DX - 7.0, 5.3, DZ + 8.6, DX, 4.6, DZ, 46], t, d); }, 'lowered');
// 9 Then everything went on. The rain came down. The ball landed in Mister Pell's hedge.
S(9, (t, d) => { md('day'); guard(0, 'smile', { z: -7.9, ry: -PI / 2 }); setCar(0, 70 + t * 7, BUSZ); setCar(1, 58 + t * 7, BUSZ); push([DX + 5.2, 6.8, DZ + 4.6, DX - 16, 3, BUSZ, 46], [DX + 5.4, 6.8, DZ + 4.8, DX - 10, 3, BUSZ, 46], t, d); });
S(9, (t, d) => { md('rain'); guard(0, 'smile', { turn: 0.6 }); setFRain(DX, DZ, 2 + t); cross(k1, CW - 0.6, t, -1.4, 3.8, 'shock'); cross(k2, CW + 3.6, t, -2.4, 3.8, 'shock'); for (const c of [k1, k2]) { c.aR.sh.rotation.set(-2.7, 0, 0.3); c.aL.sh.rotation.set(-2.7, 0, -0.3); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.5; }
  push([DX - 9.6, 4.4, DZ + 11.4, DX + 1.4, 4.6, DZ - 1, 46], [DX - 9.0, 4.4, DZ + 10.6, DX + 1.4, 4.6, DZ - 1, 46], t, d); }, 'rain');
const HEDGE = new THREE.Vector3(164.2, 2.0, -13.1);
S(9, (t, d) => { md('day'); A(t1, 163.0, -16.4, 0, 0.3); face(t1, 'flat'); const k = clamp(t / 0.8); BALL.visible = true; BALL.position.set(lerp(150, HEDGE.x, k), HEDGE.y + 9 * (1 - k * k) * (1 - k) + 0.4 * (1 - k), lerp(-9, HEDGE.z, k)); if (k >= 1) BALL.position.y = HEDGE.y + 0.2 - 0.25 * ramp(t, 0.8, 0.2); BALL.rotation.set(t * 8, t * 3, 0);
  push([158, 4.6, -3.5, 164.5, 3.2, -13.5, 46], [158.6, 4.5, -4.3, 164.5, 3.2, -13.5, 46], t, d); }, 'ball');
// 10 Every single day.
S(10, (t, d) => { md('day'); A(t1, 163.0, -16.4, 0, 0.3); face(t1, 'flat'); t1.aR.sh.rotation.set(-3.12, 0, 0.12); t1.aR.el.rotation.x = 0; BALL.visible = true; BALL.position.copy(handAt(t1)).add(new THREE.Vector3(0, 0.96, 0));
  cu(t1, t, d, { dist: 10.2, yaw: -0.3, ty: 0.7, up: 0.3, push: 0.4, fov: 40 }); });
// 11 Then, one Friday, Miss Dot called me over.
const BCK = (t) => { dot.aL.sh.rotation.set(-1.35, 0, -0.1); dot.aL.el.rotation.set(-0.15 - 0.55 * (0.5 + 0.5 * sin(t * 7)), 0, 0); };
S(11, (t, d) => { md('day'); shadowHalf = 34; A(dot, SX - 5, -9.2, PI / 2, SW); holdSign(dot, 0); face(dot, 'smile'); BCK(t); const mx = Math.max(SX - 0.2, SX + 5 - t * 2.4); A(milo, mx, -9.2, -PI / 2, SW); if (mx > SX - 0.2) walkP(milo, t, 5, 0.4); face(milo, 'smile');
  push([SX - 2.4, 5.6, 9.6, SX - 2.6, 4.2, -9.2, 58], [SX - 2.4, 5.5, 8.8, SX - 2.6, 4.2, -9.2, 58], t, d); });
// 12 She said her knees were tired. She was moving away, to live with her daughter. And she wanted me to have the sign.
const pair = (f1 = 'smile', f2 = 'smile') => { A(dot, SX - 5, -9.2, PI / 2, SW); face(dot, f1); A(milo, SX - 0.2, -9.2, -PI / 2, SW); face(milo, f2); };
S(12, (t, d) => { md('day'); pair('smile', 'smile'); holdSign(dot, 0); dot.body.rotation.x = 0.06; push([SX - 2.6, 5.4, 9.8, SX - 2.6, 4.0, -9.2, 60], [SX - 2.6, 5.3, 9.0, SX - 2.6, 4.0, -9.2, 60], t, d); });
S(12, (t, d) => { md('day'); pair('smile', 'sad'); holdSign(dot, 0); cu(dot, t, d, { dist: 7.6, yaw: 0.35, push: 0.5 }); }, 'daughter');
S(12, (t, d, wt) => { md('day'); const th = wt('sign') + 0.3; pair('happy', t > th + 0.2 ? 'happy' : 'shock'); const k = ramp(t, -0.3, 0.6);
  if (t < th) { holdSign(dot, 0); } else { holdSign(milo, 0, { left: true }); }
  cu(milo, t, d, { dist: 8.6, yaw: 0.55, ty: 0.4, push: 0.6 }); }, 'sign');
// 13 Milo. That's the most powerful thing in town.
const gang = () => { A(milo, SX + 1, -14, 0, SW); holdSign(milo, 0); face(milo, 'happy'); A(zara, SX - 3.4, -12.2, 0.7, SW); face(zara, 'shock'); A(dash, SX + 5.4, -12.4, -0.7, SW); face(dash, 'cool'); A(mochi, SX + 1.2, -9.8, PI, SW); face(mochi, 'happy'); };
S(13, (t, d) => { md('day'); gang(); zara.aR.sh.rotation.set(-1.4, 0.2, 0.2); cu(zara, t, d, { dist: 8.4, yaw: -0.6, ty: 0, push: 0.5 }); });
// 14 Can it stop homework?
S(14, (t, d) => { md('day'); gang(); face(dash, 'cool'); dash.neck.rotation.z = -0.12; cu(dash, t, d, { dist: 7.4, yaw: 0.35, push: 0.4 }); });
// 15 It couldn't. I checked. But it could stop everything else.
S(15, (t, d) => { md('day'); A(milo, SX + 13.4, -12.6, -PI / 2 + 0.7, SW); holdSign(milo, 1, { left: true }); face(milo, 'flat');
  push([SX + 10.8, 7.6, -3.6, SX + 11.8, 3.4, -12.8, 56], [SX + 10.9, 7.4, -4.2, SX + 11.8, 3.4, -12.8, 56], t, d); });
S(15, (t, d) => { md('day'); A(milo, SX + 12.4, -11.2, -0.3, SW); holdSign(milo, 1); face(milo, 'happy'); cu(milo, t, d, { dist: 9.6, yaw: -0.45, ty: 0.5, push: 0.9 }); }, 'everything');
// 16 Mochi dropped her ice cream. I lifted the sign. It stopped an inch above the sidewalk.
const MOX = 3, MOZ = -9.4;
function mochiCone(t, td, tl) { A(mochi, MOX, MOZ, 0.25, SW); mochi.aR.sh.rotation.set(-1.1, 0, 0.1); mochi.aR.el.rotation.x = -0.7; const g = handAt(mochi); CONE.visible = true; CONE.position.copy(g).add(new THREE.Vector3(0, 0.78, 0)); CONE.rotation.set(0, 0, 0);
  const top = CONE.position.clone().add(new THREE.Vector3(0, 0.62, 0)), floor = new THREE.Vector3(top.x + 0.9, SW + 0.44 + 0.12, top.z + 1.4); const k = clamp((tf(t, tl) - td) / (tl - td));
  SCOOP.visible = true; SCOOP.position.lerpVectors(top, floor, eo(k * 1.6)); SCOOP.position.y = lerp(top.y + 0.0, floor.y, k * k); SCOOP.rotation.set(k * 2.2, 0, k * 1.4); return k; }
S(16, (t, d, wt) => { md('day'); const td = wt('dropped'), tl = wt('lifted') + 0.3; mochiCone(t, td, tl); face(mochi, t > td + 0.1 ? 'shock' : 'happy');
  cu(mochi, t, d, { dist: 9.4, yaw: 0.5, ty: -1.0, up: -0.4, push: 0.6, fov: 42 }); });
S(16, (t, d, wt) => { md('day'); const tl = wt('lifted') + 0.3, td = tl - 1.2 - 0.0; const T = t + 0.0; mochiCone(T + (wt('lifted') - wt('lifted')), Math.min(-0.4, td), tl); face(mochi, 'shock'); A(milo, MOX - 4.4, MOZ + 0.4, PI / 2 - 0.3, SW); holdSign(milo, lift(t, tl - 0.35)); face(milo, 'shock'); freezeRing(t - tl);
  push([MOX - 2.2, 5.2, MOZ + 14, MOX - 2.2, 3.6, MOZ, 54], [MOX - 2.2, 5.0, MOZ + 13.2, MOX - 2.2, 3.6, MOZ, 54], t, d); }, 'lifted');
S(16, (t, d) => { md('day'); mochiCone(9, 0, 1); face(mochi, 'shock'); A(milo, MOX - 4.4, MOZ + 0.4, PI / 2 - 0.3, SW); holdSign(milo, 1); face(milo, 'happy');
  const s = SCOOP.position; push([s.x + 2.6, 1.0, s.z + 3.8, s.x, 0.85, s.z, 40], [s.x + 2.3, 0.95, s.z + 3.3, s.x, 0.85, s.z, 40], t, d); }, 'stopped');
// 17 Again! Do it again!
S(17, (t, d) => { md('day'); mochiCone(9, 0, 1); face(mochi, 'happy'); mochi.air = 0.6 * Math.abs(sin(t * 6)); mochi.aL.sh.rotation.set(0, 0, -2.4); A(milo, MOX - 4.4, MOZ + 0.4, PI / 2 - 0.3, SW); holdSign(milo, 1); face(milo, 'happy');
  cu(mochi, t, d, { dist: 8.4, yaw: -0.3, ty: -0.6, push: 0.6 }); });
// 18 The mailman's bike rolled away without him. It stopped one inch from Mister Pell's fence.
const BKX = 165.2, BKZ1 = -11.32 + 2.73;                                        // where the front tyre stops, one inch short of the pickets
function bikeAt(t, ts) { const te = tf(t, ts), z = BKZ1 + Math.max(0, (ts - te)) * 3.4; setBike(BKX, z, PI / 2, -0.22 * smooth(clamp((te - ts + 1.2) / 1.2)), z / 1.05); BIKE.position.y = z > -6.4 ? 0.12 : SW; return z; }
S(18, (t, d, wt) => { md('day'); const ts = wt('stopped'); const z = bikeAt(t, ts); A(mail, BKX + 0.4, Math.min(z + 6.5, 3.5) + 0.0, PI, RD); runP(mail, t); face(mail, 'shock'); reachP(mail, 0.8); mail.body.rotation.x = 0.25;
  A(milo, 154.5, -9.6, PI / 2, SW); holdSign(milo, 0); face(milo, 'shock');
  push([157.5, 5.4, 9.5, 164, 2.4, -6, 50], [158.2, 5.2, 8.4, 164, 2.4, -6, 50], t, d); });
S(18, (t, d, wt) => { md('day'); const ts = wt('stopped'); bikeAt(t, ts); A(milo, 154.5, -9.6, PI / 2, SW); holdSign(milo, lift(t, ts - 0.4)); face(milo, 'shock'); freezeRing(t - ts + 0.05);
  push([160.2, 2.6, -5.2, 165.2, 1.8, -10.8, 40], [160.6, 2.4, -5.8, 165.2, 1.8, -10.8, 40], t, d); }, 'stopped');
// 19 Thank you, young man!
S(19, (t, d) => { md('day'); bikeAt(9, 0); A(milo, 154.5, -9.6, PI / 2, SW); holdSign(milo, 1); face(milo, 'happy'); A(mail, 161.6, -7.6, -PI / 2 + 0.3, SW); face(mail, 'smile'); mail.aR.sh.rotation.set(-2.6, 0, 0.3); mail.aR.el.rotation.x = -0.6;
  cu(mail, t, d, { dist: 8.2, yaw: 0.3, ty: -0.2, push: 0.5 }); });
// 20 Mochi sneezed at the bakery. I stopped that too. It just hung there, over the cupcakes.
const TB = { x: -1, z: -13.6 };
function sneezeScene(t, tsn, tst, rel = 0) { A(mochi, TB.x, TB.z + 3.0, PI, SW); A(mom, TB.x, TB.z - 2.9, 0, SW); face(mom, 'smile'); A(milo, TB.x + 4.3, TB.z + 0.4, -PI / 2 - 0.2, SW);
  const wind = ramp(t, tsn - 0.6, 0.5) * (1 - ramp(t, tsn, 0.1)); mochi.neck.rotation.x = -0.35 * wind + 0.25 * ramp(t, tsn, 0.1); mochi.body.rotation.x = -0.1 * wind + 0.12 * ramp(t, tsn, 0.1); face(mochi, t > tsn - 0.6 ? 'shock' : 'happy');
  mochi.root.updateMatrixWorld(true); const h = headP(mochi); const k = clamp((tf(t, tst) - tsn) / (tst - tsn)) * (tst > tsn ? 1 : 0); if (t > tsn) setSneeze(h.x, h.y - 0.45 + 0.0, h.z - 0.8, PI, 0.15 + 0.85 * k); }
S(20, (t, d, wt) => { md('day'); const tsn = wt('sneezed'), tst = wt('stopped') + 0.1; sneezeScene(t, tsn, tst); holdSign(milo, lift(t, tst - 0.4)); face(milo, 'shock'); freezeRing(t - tst);
  push([TB.x - 8.4, 6.6, TB.z + 5.4, TB.x + 0.8, 3.8, TB.z, 48], [TB.x - 7.8, 6.4, TB.z + 5.0, TB.x + 0.8, 3.8, TB.z, 48], t, d); });
S(20, (t, d) => { md('day'); sneezeScene(9, 0, 1); holdSign(milo, 1); face(milo, 'flat'); face(mochi, 'shock'); push([TB.x + 2.2, 5.8, TB.z + 3.2, TB.x, 3.8, TB.z + 0.6, 40], [TB.x + 2.0, 5.6, TB.z + 2.8, TB.x, 3.8, TB.z + 0.6, 40], t, d); }, 'hung');
// 21 Milo. Put it down. And get your sister a tissue.
S(21, (t, d) => { md('day'); sneezeScene(9, 0, 1); holdSign(milo, 1); face(milo, 'flat'); face(mochi, 'smile'); face(mom, 'flat'); mom.aR.sh.rotation.set(-1.4, 0.4, 0.2);
  cu(mom, t, d, { dist: 8.0, yaw: -0.5, ty: -0.3, push: 0.5 }); });
// 22 For one whole week, I was the most important kid in town.
S(22, (t, d) => { md('day'); shadowHalf = 36; A(milo, DX, DZ, -PI / 2, RD); holdSign(milo, 1); face(milo, 'happy'); setCar(0, 70, BUSZ); setCar(2, 58, BUSZ); cross(k1, CW + 2.8, t, -0.8, 2.2); cross(zara, CW - 0.8, t, 0.6, 2.2); cross(dash, CW + 0.4, t, -2.6, 2.2);
  push([DX - 5.2, 1.4, DZ - 4.6, DX, 6.0, DZ + 0.4, 50], [DX - 4.8, 1.3, DZ - 4.2, DX, 6.2, DZ + 0.4, 50], t, d); });
// 23 Then, on Saturday morning, I heard a bus.
S(23, (t, d, wt) => { md('sat'); A(milo, -24, -17.6, 0, 1.2); face(milo, 'smile'); const tb = wt('bus'); milo.neck.rotation.y = 0.9 * ramp(t, tb - 0.1, 0.35); if (t > tb) face(milo, 'shock');
  cu(milo, t, d, { dist: 8.6, yaw: 0.25, ty: -0.8, push: 0.5 }); });
// 24 It came slowly up the street, past the school. And in the window was Miss Dot, with her suitcase on her lap.
const BUSSTOP = SX - 3.2 - 6.2 - BL / 2;                                          // the bus halts with its nose 6 short of Milo
S(24, (t, d) => { md('sat'); shadowHalf = 44; const x = BUSSTOP - 30 + t * 3.0; setBus(x); setSmoke(t); push([SX - 10, 6.6, -13, SX - 40, 5, 2.6, 50], [SX - 10.6, 6.6, -12.4, SX - 40, 5, 2.6, 50], t, d); });
S(24, (t, d, wt) => { md('sat'); const x = BUSSTOP - 30 + (t + 3.0) * 3.0; setBus(x); setSmoke(t); dot.neck.rotation.y = 0.5; const hx = x + 3.1, hz = BUSZ - 1.4;
  push([hx + 1.5, 7.0, hz - 8.6, hx, 6.4, hz, 40], [hx + 1.4, 6.9, hz - 7.8, hx, 6.4, hz, 40], t, d); }, 'window');
S(24, (t, d) => { md('sat'); const x = BUSSTOP - 30 + (t + 6.5) * 3.0; setBus(x); dot.neck.rotation.y = 0.2; face(dot, 'smile'); const s = SUITCASE.position, c0 = busPt(6.8, 6.2, 1.0); push([c0.x, c0.y, c0.z, s.x, s.y + 0.6, s.z, 48], [c0.x - 0.2, c0.y - 0.05, c0.z, s.x, s.y + 0.6, s.z, 48], t, d); }, 'suitcase');
// 25 I didn't think. I ran to the crosswalk, and I lifted the sign.
const MZ = BUSZ;                                                                 // Milo stands in the bus's lane, on the crossing
S(25, (t, d, wt) => { md('sat'); const tr = wt('ran'), tc = wt('crosswalk') + 0.5, k = clamp((t - tr) / (tc - tr)); const z = lerp(-9.4, MZ, smooth(k)); A(milo, SX - 3.2 + 1.2 * (1 - k), z, PI / 2 + PI / 2 * (k < 1 ? 1 : 1), yAt(z)); milo.root.rotation.y = k < 1 ? 0 : -PI / 2; milo.o.ry = milo.root.rotation.y; if (k > 0 && k < 1) runP(milo, t); holdSign(milo, 0); face(milo, 'shock');
  setBus(BUSSTOP - 12 + 3.0 * t); setSmoke(t); push([SX + 6, 4.6, -16.5, SX - 5, 3.4, 0, 50], [SX + 5.6, 4.6, -15.8, SX - 5, 3.4, 0, 50], t, d); });
S(25, (t, d, wt) => { md('sat'); const tl = wt('lifted') + 0.15; const bx = BUSSTOP - 3.0 * (Math.max(0, tl - t)); setBus(bx, { roll: bx }); setSmoke(tf(t, tl) + 4); A(milo, SX - 3.2, MZ, -PI / 2, RD); holdSign(milo, lift(t, tl - 0.4)); face(milo, 'shock'); freezeRing(t - tl);
  push([SX + 4.6, 6.6, MZ + 4.4, SX - 22, 5.6, MZ, 44], [SX + 4.2, 6.6, MZ + 4.0, SX - 22, 5.6, MZ, 44], t, d); }, 'lifted');
// 26 The bus froze. The wheels. The smoke. A pigeon, right above the roof.
const FROZEN = (f = 'shock', dotYaw = 0) => { setBus(BUSSTOP, { roll: BUSSTOP, dotYaw }); setSmoke(4 + 0.0); setPigeon(BUSSTOP + 2.4, 13.6, BUSZ, 0.3, 1.1); A(milo, SX - 3.2, MZ, -PI / 2, RD); holdSign(milo, 1); face(milo, f); };
S(26, (t, d) => { md('sat'); shadowHalf = 44; FROZEN(); push([SX + 1, 9, -9.5, SX - 7.5, 4.6, BUSZ, 54], [SX + 0.6, 8.8, -9.0, SX - 7.5, 4.6, BUSZ, 54], t, d); });
S(26, (t, d) => { md('sat'); FROZEN(); const w = new THREE.Vector3(BUSSTOP + 6.6, 1.45, BUSZ + 4.05); push([w.x + 3.6, 3.4, w.z + 9.4, w.x, 1.9, w.z, 42], [w.x + 3.3, 3.3, w.z + 8.6, w.x, 1.9, w.z, 42], t, d); }, 'wheels');
S(26, (t, d) => { md('sat'); FROZEN(); const p = new THREE.Vector3(BUSSTOP - BL / 2 - 3, 2.6, BUSZ + 2.6); push([p.x - 6.4, 4.0, p.z + 10.4, p.x + 0.6, 3.0, p.z, 46], [p.x - 6.0, 3.9, p.z + 9.6, p.x + 0.6, 3.0, p.z, 46], t, d); }, 'smoke');
S(26, (t, d) => { md('sat'); FROZEN(); push([BUSSTOP + 5.4, 9.6, BUSZ + 9.4, BUSSTOP + 2.4, 13.2, BUSZ, 42], [BUSSTOP + 5.0, 9.8, BUSZ + 8.6, BUSSTOP + 2.4, 13.2, BUSZ, 42], t, d); }, 'pigeon');
// 27 Miss Dot looked out at me through the glass. She wasn't surprised. She just waited.
const DOTH = () => new THREE.Vector3(BUSSTOP + 3.1, 6.5, BUSZ - 1.4);
S(27, (t, d) => { md('sat'); FROZEN('shock', 0.45); const h = DOTH(); push([h.x + 1.6, h.y + 0.6, h.z - 8.6, h.x, h.y, h.z, 40], [h.x + 1.4, h.y + 0.5, h.z - 7.6, h.x, h.y, h.z, 40], t, d); });
S(27, (t, d) => { md('sat'); FROZEN('shock', 0.45); face(dot, 'smile'); const h = DOTH(); push([h.x + 1.6, h.y + 0.3, h.z - 5.8, h.x, h.y + 0.1, h.z, 36], [h.x + 1.4, h.y + 0.3, h.z - 5.2, h.x, h.y + 0.1, h.z, 36], t, d); }, 'surprised');
S(27, (t, d) => { md('sat'); FROZEN('sad'); cu(milo, t, d, { dist: 8.6, yaw: -1.1, ty: 0.8, push: 0.5 }); }, 'waited');
// 28 I could have kept her there all day. I really thought about it.
S(28, (t, d) => { md('sat'); FROZEN('flat'); cu(milo, t, d, { dist: 7.6, yaw: -1.0, ty: 0.6, push: 0.8 }); });
S(28, (t, d) => { md('sat'); FROZEN('flat'); milo.neck.rotation.x = 0.15; push([SX - 1, 9, MZ + 9.5, SX - 10, 5, MZ, 50], [SX - 1.4, 9.4, MZ + 9.0, SX - 10, 5, MZ, 50], t, d); }, 'really');
// 29 But her daughter was waiting too. And a little garden, she had said. With tomatoes.
S(29, (t, d) => { md('sat'); FROZEN('sad', 0.45); face(dot, 'smile'); const h = DOTH(); push([h.x + 1.6, h.y + 0.3, h.z - 5.8, h.x, h.y + 0.1, h.z, 36], [h.x + 1.5, h.y + 0.25, h.z - 5.5, h.x, h.y + 0.1, h.z, 36], t, d); });
S(29, (t, d) => { md('sat'); FROZEN('sad', 0.45); const s = SUITCASE.position, c0 = busPt(6.6, 5.4, 0.7); push([c0.x, c0.y, c0.z, s.x, s.y, s.z, 42], [c0.x - 0.3, c0.y - 0.1, c0.z, s.x, s.y, s.z, 42], t, d); }, 'garden');
// 30 Then I remembered how she always did it. Wait for the last one. Then let go.
S(30, (t, d) => { md('sat'); FROZEN('sad'); milo.neck.rotation.x = 0.2; cu(milo, t, d, { dist: 7.4, yaw: -1.05, ty: 0.7, push: 0.6 }); });
S(30, (t, d) => { md('day'); guard(1, 'smile'); setCar(0, 70, BUSZ); cross(k2, CW + 1, t, -0.6, 2.4); push([SX + 14, 7.4, 13, SX - 1, 3.4, -1, 46], [SX + 13.4, 7.3, 12.4, SX - 1, 3.4, -1, 46], t, d); }, 'Wait');
S(30, (t, d) => { md('day'); guard(1 - lift(t, 0.1, 0.6), 'happy', { turn: 0.5 }); setCar(0, 70, BUSZ); push([DX - 7.4, 5.4, DZ + 9.2, DX, 4.6, DZ, 46], [DX - 7.0, 5.3, DZ + 8.6, DX, 4.6, DZ, 46], t, d); }, 'let');
// 31 So I lowered the sign myself. And I waved.
S(31, (t, d, wt) => { md('sat'); const tl = wt('lowered'); setBus(BUSSTOP, { roll: BUSSTOP, dotYaw: 0.2 }); setSmoke(4 + Math.max(0, t - tl)); setPigeon(BUSSTOP + 2.4 + Math.max(0, t - tl) * 5, 13.6 + Math.max(0, t - tl) * 2, BUSZ, 0.3, 1.1 + Math.max(0, t - tl) * 14);
  A(milo, SX - 3.2, MZ, -PI / 2, RD); holdSign(milo, 1 - lift(t, tl, 0.7)); face(milo, 'sad'); push([SX + 2.4, 5.6, MZ - 9.4, SX - 5.4, 5.0, MZ, 52], [SX + 2.0, 5.5, MZ - 9.0, SX - 5.4, 5.0, MZ, 52], t, d); });
S(31, (t, d) => { md('sat'); setBus(BUSSTOP + 1.2 * t * t, { roll: BUSSTOP + 1.2 * t * t, dotYaw: 0.5 }); setSmoke(6 + t); A(milo, SX - 1, -9.2, PI + 0.6, SW); holdSign(milo, 0); waveL(milo, t); face(milo, 'smile');
  cu(milo, t, d, { dist: 8.4, yaw: 0.2, ty: 0.2, push: 0.4 }); }, 'waved');
// 32 She waved back, all the way down the street, until the bus was just a dot.
S(32, (t, d) => { md('sat'); const x = BUSSTOP + 4 + 2.2 * t; setBus(x, { roll: x, dotYaw: 0.55 }); setSmoke(8 + t); waveL(dot, t, 2.3); dot.aL.sh.rotation.x = -0.4; face(dot, 'happy'); const h = new THREE.Vector3(x + 3.1, 6.5, BUSZ - 1.4);
  push([h.x + 1.5, h.y + 0.4, h.z - 8.6, h.x, h.y + 0.2, h.z, 42], [h.x + 1.5, h.y + 0.4, h.z - 8.6, h.x, h.y + 0.2, h.z, 42], t, d); });
S(32, (t, d) => { md('sat'); const x = BUSSTOP + 30 + 14 * t; setBus(x, { roll: x }); A(milo, SX - 1, -9.2, PI / 2 - 0.2, SW); holdSign(milo, 0); waveL(milo, t); push([SX - 7, 6.4, -5.4, SX + 80, 4, 2, 36], [SX - 6.6, 6.4, -5.6, SX + 80, 4, 2, 36], t, d); }, 'street');
S(32, (t, d) => { md('sat'); const x = 330 + 30 * t; setBus(x, { roll: x }); A(milo, SX - 1, -9.2, PI / 2 - 0.1, SW); holdSign(milo, 0); face(milo, 'smile'); push([SX - 6.4, 5.8, -6.0, SX + 300, 4, 2, 26], [SX - 6.4, 5.8, -6.0, SX + 300, 4, 2, 26], t, d); }, 'dot');
// 33 I am the crossing guard now. My vest is way too big.
S(33, (t, d) => { md('day'); shadowHalf = 36; A(milo, DX, DZ, -PI / 2, RD); MVEST.visible = true; holdSign(milo, 1); face(milo, 'happy'); setCar(1, 70, BUSZ); cross(k1, CW - 0.6, t, -0.6, 2.2); cross(k2, CW + 3.4, t, 0.6, 2.2); cross(mochi, CW + 1.4, t, -2.0, 2.2);
  push([SX + 9, 5.4, -14, SX - 2, 3.6, 2, 52], [SX + 8.4, 5.4, -13, SX - 2, 3.6, 2, 52], t, d); });
S(33, (t, d) => { md('day'); A(milo, DX, DZ, -PI / 2, RD); MVEST.visible = true; holdSign(milo, 0); face(milo, 'happy'); milo.aL.sh.rotation.set(-0.55, 0, -0.05); milo.aL.el.rotation.x = -0.7 - 0.08 * sin(t * 8);
  cu(milo, t, d, { dist: 8.6, yaw: 0.3, ty: -1.0, push: 0.5 }); }, 'vest');
// 34 I've stopped a lot of things since. Never anything that needed to go.
S(34, (t, d) => { md('day'); A(milo, DX, DZ, -PI / 2, RD); MVEST.visible = true; holdSign(milo, 1, { turn: -0.5 }); face(milo, 'happy'); setCar(1, 70, BUSZ); setLeaves(DX - 3, DZ - 1, 4.2); setPigeon(DX - 2.6, 10.4, DZ - 0.4, 0.4, 0.6);
  push([DX - 4.4, 3.8, DZ - 7.4, DX, 6.0, DZ + 0.4, 48], [DX - 4.1, 3.8, DZ - 7.0, DX, 6.0, DZ + 0.4, 48], t, d); });
S(34, (t, d) => { md('day'); A(milo, DX, DZ, -PI / 2, RD); MVEST.visible = true; holdSign(milo, 1 - lift(t, 0.1, 0.7)); face(milo, 'happy'); setCar(1, 70, BUSZ); setLeaves(DX - 3, DZ - 1, 4.2 + Math.max(0, t - 0.5)); setPigeon(DX - 2 + Math.max(0, t - 0.5) * 6, 9.2 + Math.max(0, t - 0.5) * 2, DZ - 1.4, 0.4, 0.6 + Math.max(0, t - 0.5) * 14);
  push([DX - 6.6, 6, DZ - 8, DX + 2, 3.5, DZ, 46], [DX - 16, 26, DZ - 20, DX + 12, 0, DZ + 2, 50], t, d); }, 'Never');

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mailman: 'stachetalk', mochi: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  oreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t);
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); rain.visible = false; caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.dbg = (s) => eval(s);
window.renderAt(0);
window.__ready = true;
