// ====================== NOBODY RUNS: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(t / d)));
const ROAD = 0.12, WALK = 0.3, E = PI / 2, Wst = -PI / 2, N = PI;          // road top, sidewalk top; facing east (+x), west, north (toward the houses)
function md(name) { mood(name); }
// shake the camera on each thump
let SHK = 0; const thumps = (t, ts, a = 0.18) => { SHK = ts.reduce((s, t0) => s + pulse(t, t0, 0.22), 0) * a; };
// ---------- poses ----------
function walk(c, t, f = 5.5, amp = 0.5) { walkP(c, t, f, amp); }
function run(c, t, f = 11, amp = 0.9) { walkP(c, t, f, amp); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.75; c.body.rotation.x = 0.16; c.air = Math.abs(sin(t * f)) * 0.3; }
// the police walk: very fast steps, arms pumping (elbows at 0.75)
function fastWalk(c, t, f = 13) { walkP(c, t, f, 0.5); const s = sin(t * f); c.aR.sh.rotation.x = s * 0.8; c.aL.sh.rotation.x = -s * 0.8; c.aR.el.rotation.x = c.aL.el.rotation.x = -0.75; c.body.rotation.x = 0.08; }
// a stiff, careful walk: small steps, arms held still at the sides
function stiffWalk(c, t, f = 5, amp = 0.38) { walkP(c, t, f, amp); c.aR.sh.rotation.set(0.05, 0, 0.12); c.aL.sh.rotation.set(0.05, 0, -0.12); c.aR.el.rotation.x = c.aL.el.rotation.x = 0; }
// very, very careful: knees up slowly, arms out for balance
function tiptoe(c, t, f = 2.6) { const s = sin(t * f); c.lR.sh.rotation.x = -Math.max(0, s) * 0.9; c.lL.sh.rotation.x = -Math.max(0, -s) * 0.9; c.lR.el.rotation.x = Math.max(0, s) * 1.1; c.lL.el.rotation.x = Math.max(0, -s) * 1.1;
  c.aR.sh.rotation.set(-0.2, 0, 0.55); c.aL.sh.rotation.set(-0.2, 0, -0.55); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.3; c.body.rotation.x = 0.06; }
function squat(c, k = 1) { for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.35 * k; l.el.rotation.x = 2.2 * k; } c.body.rotation.x = 0.55 * k; }
const lookBack = (c, a = 1) => { c.neck.rotation.y = 0.9 * a; };
// aim an arm (shoulder at body-local (sx*1.5, 1.92, 0)) at a point given in root-local coordinates
function aimArm(c, l, sx, tx, ty, tz, bend = 0.15) { const b = c.body.rotation.x; const p = new THREE.Vector3(tx, ty - c.body.position.y, tz).applyAxisAngle(new THREE.Vector3(1, 0, 0), -b);
  const u = p.sub(new THREE.Vector3(sx * 1.5, 1.92, 0)).normalize(); l.sh.rotation.set(Math.atan2(-u.z, -u.y) + bend * 0.5, 0, Math.asin(clamp(u.x, -1, 1))); l.el.rotation.set(-bend, 0, 0); }
// ---------- the thing ----------
// following someone: it walks bent over, its nose at their head; o = { bend, head, walk, stride, armsOut }
function thingBent(x, z, ry, o = {}) { const b = o.bend ?? 1.05, ao = o.armsOut ?? 0.28, ab = o.armBack ? 0.55 : 0; stick(x, 0, z, ry, { bend: b, head: o.head ?? [0.3, 0, 0], walk: o.walk, stride: o.stride ?? 0.6, crouch: o.crouch ?? 0.15, sniff: o.sniff,
  armR: [-b + 0.75 + ab + (o.walk === undefined ? 0 : sin(o.walk + PI) * 0.12), ao, -0.8], armL: [-b + 0.75 + ab + (o.walk === undefined ? 0 : sin(o.walk) * 0.12), -ao, -0.8] }); }
const thingUp = (x, z, ry, o = {}) => stick(x, 0, z, ry, o);
// ---------- the walk home: one path from where Milo slowed down to his gate ----------
const T18 = WT(18, 'walked'), T24 = WT(24, 'gate'), WSP = 0.95;
// a slow, steady walk along the road (z = -1.2) that reaches Mister Pell's mailbox as line 23 begins; line 23's shots are a montage, each cut jumps ahead
const SEGS = [[WT(23, 'Past') - 0.05, -70.4], [WT(23, 'blue') - 0.05, -56], [WT(23, 'shoelace') - 0.05, -42], [WT(23, 'stop') - 0.05, -35]];
function walkX(T) { if (T < SEGS[0][0]) return -70.4 - WSP * (SEGS[0][0] - T); let k = 0; while (k < SEGS.length - 1 && T >= SEGS[k + 1][0]) k++; return SEGS[k][1] + WSP * (T - SEGS[k][0]); }
// Milo on the road at absolute time T; the thing D behind him, bent over him
function miloWalk(T, f = 'flat') { const x = walkX(T); A(milo, x, -1.2, E, ROAD); stiffWalk(milo, T, 3.0, 0.25); face(milo, f); return [x, -1.2, E]; }
function thingBehind(T, D = 6.2, o = {}) { const x = walkX(T) - D; thingBent(x, -1.2, E, { walk: T * 2.0, stride: 0.2, ...o }); return [x, -1.2, E]; }
// Milo's yard: the path, the two steps and the porch of the town house (H_MILO at x = -24)
const MX = -24, yardY = (z) => z > -10.8 ? 0.3 : z > -14.3 ? 0.16 : z > -15.2 ? 0.5 : z > -16.0 ? 0.9 : 1.2;
const town = (name = 'eve') => { md(name); };
const faceCam = (c, dist = 4.6, ang = 0.35, dy = 0.2, ty = -0.3, fov = 38) => { const h = headP(c), r = c.root.rotation.y + ang; ZK = 1; cam([h.x + sin(r) * dist, h.y + dy, h.z + cos(r) * dist, h.x, h.y + ty, h.z, fov]); };
const sunset = (y = 22) => { SUN1.visible = true; SUN1.position.set(-330, y, -20); SUN1.scale.setScalar(44); };

// 0 In this town, nobody runs. Not even when something is chasing you.
S(0, (t, d) => { town('eve'); const T = WT(21, 'sniffed') + 0.4 + t * 0.5; const [x, z] = miloWalk(T, 'flat'); thingBehind(T, 6.2, { sniff: pulse(t, 1.0, 0.5) });
  push([x + 9.5, 3.2, z + 5.4, x - 2.6, 5.6, z - 0.4, 50], [x + 8.6, 3.0, z + 5.0, x - 2.6, 5.8, z - 0.4, 50], t, d); });
S(0, (t, d) => { town('eve'); const T = WT(21, 'sniffed') + 1.2 + t * 0.5; const [x, z] = miloWalk(T, 'flat'); milo.neck.rotation.y = 0; thingBehind(T, 6.2, { sniff: pulse(t, 0.3, 0.4) }); breath(t, 0.9, [0, -0.4, 1]);
  const h = headP(milo); push([h.x + 6.2, h.y + 0.2, h.z + 2.6, h.x - 1.4, h.y + 0.4, h.z, 40], [h.x + 5.6, h.y + 0.2, h.z + 2.4, h.x - 1.4, h.y + 0.4, h.z, 38], t, d); }, 'chasing');
// 1 Late for school? You walk. Pouring rain? You walk. A dog snapping at your heels? You walk.
S(1, (t, d) => { md('day'); const x = 74 + t * 2.4; A(k1, x, -2.5, E, ROAD); walk(k1, t); face(k1, 'flat'); k1.neck.rotation.y = 0.5;
  push([x + 7, 4.2, 9, x - 0.5, 4.8, -8, 46], [x + 7.4, 4.2, 8.4, x, 4.8, -8, 46], t, d); });
S(1, (t, d) => { md('rain'); for (const [c, x0, z, ph] of [[t1, -10, -2.4, 0], [mail, -18, 2.2, 0.6], [k2, -26, -0.5, 1.2]]) { A(c, x0 + t * 2.6, z, E, ROAD); walk(c, t + ph); face(c, 'sad'); c.neck.rotation.x = 0.25; }
  push([4, 3.8, 10, -14, 4.4, 0, 46], [4.5, 3.8, 9.4, -13, 4.4, 0, 46], t, d); }, 'Pouring');
S(1, (t, d) => { md('day'); const x = 20 + t * 2.6; A(mail, x, -8.4, E, WALK); walk(mail, t); face(mail, 'flat'); mail.neck.rotation.y = 0.35; dogAt(DOG, x - 5.2 + 0.3 * sin(t * 9), -8.0, E + 0.15 * sin(t * 5), { jaw: 0.5 + 0.5 * sin(t * 18), head: [-0.25, 0], gy: WALK, f: 16 });
  push([x + 5.0, 3.0, 1.0, x - 1.2, 2.8, -8.4, 48], [x + 5.8, 3.0, 0.8, x - 0.8, 2.8, -8.4, 48], t, d); }, 'dog');
// 2 The police here only have one job. Catching runners. And they never run either. They just walk after you. Very, very fast.
S(2, (t, d) => { md('day'); A(cop, 14, -8.4, 0.3, WALK); face(cop, 'flat'); cop.neck.rotation.y = -0.4 + 0.4 * sm(t / 1.2);
  push([18.6, 5.6, 2.4, 14, 5.0, -8.4, 34], [18.2, 5.5, 1.6, 14, 5.0, -8.4, 32], t, d); });
S(2, (t, d) => { md('day'); A(k2, 2 + t * 7, -1.6, E, ROAD); run(k2, t); face(k2, 'happy'); A(cop, 14 - 0.5, -8.4, 0.3 + sm(t / 0.6) * 1.0, WALK); face(cop, 'shock');
  push([26, 3.6, 12, 12, 3.8, -4, 46], [26.5, 3.6, 12, 13, 3.8, -4, 46], t, d); }, 'Catching');
S(2, (t, d) => { md('day'); const x = 24 + t * 6.6; A(k2, x + 9 + t * 0.4, -1.2, E, ROAD); run(k2, t); face(k2, 'shock'); lookBack(k2, 0.35); A(cop, x, -2.4, E, ROAD); fastWalk(cop, t); face(cop, 'flat');
  push([x + 4, 3.0, 9.5, x + 2, 4.2, -2, 48], [x + 6.5, 3.0, 9.5, x + 4, 4.2, -2, 48], t, d); }, 'walk');
S(2, (t, d) => { md('day'); const x = 50 + t * 7.2; A(cop, x, -2.4, E, ROAD); fastWalk(cop, t, 15); face(cop, 'flat');
  cam([x + 3.4 + t * 2, 2.2, 6.4, x - 0.5, 3.4, -2.4, 40]); }, 'Very');
// 3 Mister Pell got a ticket for jogging. He was seventy-one.
S(3, (t, d) => { md('day'); disguise(false, false); A(walker, -12 + t * 1.6, -2.0, E, ROAD); run(walker, t, 6, 0.45); walker.air = 0; face(walker, 'happy');
  push([-2, 4.2, 9, -10, 4.4, -2, 44], [-2.2, 4.2, 8.4, -9.4, 4.4, -2, 44], t, d); });
S(3, (t, d) => { md('day'); disguise(false, false); A(walker, -7.0, -2.2, E, ROAD); face(walker, 'sad'); A(cop, -3.4, -2.2, Wst, ROAD); face(cop, 'flat');
  aimArm(cop, cop.aR, 1, 1.25, 3.9, 1.75, 0.2); const p = cop.aR.el.localToWorld(new THREE.Vector3(0, -1.0, 0)); put(TICKET, p.x - 0.3, p.y + 0.25, p.z + 0.62, 0); TICKET.rotation.z = 0.08;
  aimArm(walker, walker.aL, -1, -1.6, 3.2, 1.0, 0.25); ZK = 1; push([-5.2, 4.9, 10.6, -5.2, 4.1, -1.8, 48], [-5.2, 4.8, 9.8, -5.2, 4.1, -1.8, 48], t, d); }, 'ticket');
S(3, (t, d) => { md('day'); disguise(false, false); A(walker, -7.0, -2.2, 0.55, ROAD); face(walker, 'sad'); walker.neck.rotation.x = 0.18; aimArm(walker, walker.aR, 1, 1.5, 3.4, 1.7, 0.3);
  { const p = walker.aR.el.localToWorld(new THREE.Vector3(0, -1.0, 0)); put(TICKET, p.x + 0.35, p.y + 0.5, p.z + 0.5, 0.55); TICKET.rotation.x = -0.12; }
  faceCam(walker, 7.6 + 0.4 * (1 - t / d), -0.3, -0.6, -1.2, 46); }, 'seventy-one');
// 4 Nobody would ever say why. The grown-ups just looked at the woods, and changed the subject.
const momPorch = (ry = -0.95) => { A(mom, MX + 1.8, -17.0, ry, 1.2); return mom; }, miloPorch = (x = MX - 2.0, z = -17.2, ry = 0.95) => { A(milo, x, z, ry, 1.2); return milo; };
S(4, (t, d) => { md('dusk'); momPorch(); face(mom, 'smile'); miloPorch(); face(milo, 'flat'); milo.neck.rotation.x = -0.15;
  ZK = 1; push([MX + 0.2, 5.0, -5.6, MX, 4.4, -17.4, 44], [MX + 0.2, 5.0, -6.6, MX, 4.4, -17.4, 44], t, d); });
S(4, (t, d) => { md('dusk'); const k = sm(t / 0.8); momPorch(-0.95 - 0.55 * k); face(mom, 'flat'); mom.neck.rotation.y = -0.25 * k; miloPorch(); face(milo, 'flat');
  const h = headP(mom); ZK = 1; push([h.x - 3.0, h.y + 0.2, h.z + 6.4, h.x, h.y - 0.4, h.z, 38], [h.x - 2.8, h.y + 0.2, h.z + 5.9, h.x, h.y - 0.4, h.z, 37], t, d); }, 'looked');
S(4, (t, d) => { md('dusk'); push([-58, 5.2, 3, -110, 6, -6, 40], [-60, 5.2, 3, -110, 6, -6, 38], t, d); }, 'woods');
S(4, (t, d) => { md('dusk'); momPorch(-1.5 + 0.55 * sm(t / 0.5)); face(mom, 'happy'); miloPorch(); face(milo, 'flat');
  ZK = 1; push([MX + 1.6, 5.2, -7.0, MX, 4.4, -17.4, 44], [MX + 1.5, 5.2, -7.6, MX, 4.4, -17.4, 44], t, d); }, 'changed');
// 5 Dash said it was the dumbest rule in the whole world.   6 Race you to your house. Loser smells like feet!
const KX = -90;                                                          // where the street ends at the woods
S(5, (t, d) => { town('dusk'); sunset(26); A(dash, KX + 2.2, -3.0, Wst + 0.5, ROAD); face(dash, 'smile'); A(milo, KX - 1.9, -3.4, E - 0.4, ROAD); face(milo, 'flat'); dash.aR.sh.rotation.z = 0.3;
  push([KX + 5.8, 4.4, 5.6, KX, 4.6, -3.2, 44], [KX + 5.4, 4.4, 5.2, KX, 4.6, -3.2, 43], t, d); });
S(6, (t, d) => { town('dusk'); sunset(26); A(dash, KX + 2.2, -3.0, Wst + 0.5, ROAD); face(dash, 'smile'); aimArm(dash, dash.aR, 1, 2.6, 4.2, 2.0, 0.1); A(milo, KX - 1.9, -3.4, E - 0.4, ROAD); face(milo, 'flat');
  const h = headP(dash); push([h.x - 4.6, h.y + 0.2, h.z + 3.2, h.x, h.y - 0.5, h.z, 36], [h.x - 4.2, h.y + 0.2, h.z + 2.9, h.x, h.y - 0.5, h.z, 35], t, d); });
S(6, (t, d) => { town('dusk'); sunset(26); A(dash, KX + 2.2, -3.0, Wst + 0.9, ROAD); face(dash, 'happy'); A(milo, KX - 1.9, -3.4, E - 0.2, ROAD); face(milo, 'shock');
  const h = headP(milo); push([h.x + 4.6, h.y + 0.2, h.z + 2.4, h.x, h.y - 0.5, h.z, 36], [h.x + 4.3, h.y + 0.2, h.z + 2.2, h.x, h.y - 0.5, h.z, 35], t, d); }, 'Loser');
// 7 We were at the end of my street, right by the woods. The sun was going down. Nobody was watching.
const kidsReady = (f1 = 'smile', f2 = 'flat') => { A(dash, KX + 0.4, 1.0, E, ROAD); face(dash, f1); A(milo, KX + 0.4, -4.0, E, ROAD); face(milo, f2); };
S(7, (t, d) => { town('dusk'); sunset(24 - t * 0.6); kidsReady(); push([KX + 16, 6.6, 9, KX - 6, 6, -5, 48], [KX + 15, 6.4, 8.4, KX - 6, 6, -5, 48], t, d); });
S(7, (t, d) => { town('dusk'); kidsReady(); SUN1.visible = true; SUN1.position.set(-150, 21 - t * 1.6, -2); SUN1.scale.setScalar(30); ZK = 1; push([KX + 14, 2.2, 1.0, KX - 20, 9.4, -2.4, 46], [KX + 13.4, 2.2, 0.8, KX - 20, 9.0, -2.4, 46], t, d); }, 'sun');
S(7, (t, d) => { town('dusk'); kidsReady('smile', 'smile'); milo.neck.rotation.y = 0.6 * sin(t * 1.6); push([KX - 2, 6.2, -2, -30, 5, -2, 44], [KX - 2.6, 6.4, -2, -30, 5, -2, 44], t, d); }, 'Nobody');
// 8 So we ran.
S(8, (t, d) => { town('dusk'); sunset(20); const k = sm(t / 0.5); A(dash, KX + 0.4 + t * 6 * k, 1.0, E, ROAD); run(dash, t * k + 0.3); face(dash, 'happy'); A(milo, KX + 0.4 + t * 6.4 * k, -4.0, E, ROAD); run(milo, t * k); face(milo, 'happy');
  push([KX - 5.5, 1.6, -1.6, KX + 6, 3.4, -2, 48], [KX - 5.8, 1.6, -1.6, KX + 8, 3.4, -2, 48], t, d); });
// 9 And it was amazing. The wind in my ears. My shoes slapping the road. I was winning.
S(9, (t, d) => { town('dusk'); const x = KX + 5 + t * 7; A(milo, x, -3.6, E, ROAD); run(milo, t); face(milo, 'happy'); A(dash, x - 3 + t * 0.2, -0.2, E, ROAD); run(dash, t + 0.4); face(dash, 'happy');
  cam([x + 9, 4.0, 2.6, x, 4.0, -2, 44]); });
S(9, (t, d) => { town('dusk'); const x = KX + 12 + t * 7; A(milo, x, -3.6, E, ROAD); run(milo, t); face(milo, 'happy'); const h = headP(milo); cam([h.x + 2.6, h.y + 0.3, h.z + 3.8, h.x, h.y, h.z, 36]); }, 'wind');
S(9, (t, d) => { town('dusk'); const x = KX + 16 + t * 7; A(milo, x, -3.6, E, ROAD); run(milo, t); face(milo, 'happy'); cam([x + 2.2, 0.9, 1.8, x, 0.8, -3.6, 40]); }, 'shoes');
S(9, (t, d) => { town('dusk'); const x = KX + 20 + t * 7; A(milo, x, -3.6, E, ROAD); run(milo, t); face(milo, 'happy'); A(dash, x - 3.4, -0.4, E, ROAD); run(dash, t + 0.4); face(dash, 'shock');
  cam([x + 10, 3.4, -9, x - 1.5, 3.6, -1.6, 42]); }, 'winning');
// 10 Then, behind us, a branch snapped.
S(10, (t, d) => { town('dusk'); const x = KX + 24 + t * 6.5; A(milo, x, -3.6, E, ROAD); run(milo, t); face(milo, 'shock'); lookBack(milo, sm(t / 0.4) * 0.8); A(dash, x - 3, -0.4, E, ROAD); run(dash, t + 0.4); face(dash, 'smile');
  cam([x + 7.5, 4.4, 4.4, x, 4.2, -2, 42]); });
S(10, (t, d) => { town('eve'); const k = pulse(t, 0.0, 0.9); SWAYP.rotation.z = sin(t * 18) * 0.05 * k + 0.02 * k; BRANCH.visible = true; const u = clamp(t / 0.6); BRANCH.position.set(-96.4 + u * 0.5, 7 - 6.6 * u * u, -12.6); BRANCH.rotation.set(0.4 + u * 1.2, 0.3, u * 2);
  push([-84, 4.6, 0, -100, 6.4, -15, 44], [-85, 4.6, -0.6, -100, 6.4, -15, 42], t, d); }, 'branch');
// 11 Something stepped out of the trees. It was taller than the streetlights. Grey and blocky, with arms that almost touched the ground.
S(11, (t, d) => { town('eve'); const u = clamp(t / d); thingUp(-105.5 + 1.0 * u, -22 + 8.6 * u, 0.1, { walk: t * 2.6, stride: 0.7, head: [0.15, 0, 0] });
  ZK = 1; push([-86, 2.4, 4.0, -104, 7.0, -16, 48], [-86.6, 2.6, 3.6, -104, 7.2, -16, 48], t, d); });
S(11, (t, d) => { town('eve'); thingUp(-90.5, -4.2, E - 0.2, { head: [0.1, -0.2, 0] }); ZK = 1; push([-87.4, 1.4, 12.4, -87.4, 6.6, -5, 56], [-87.4, 1.4, 11.8, -87.4, 6.8, -5, 56], t, d); }, 'taller');
S(11, (t, d) => { town('eve'); thingUp(-90.5, -4.2, E - 0.2, { head: [0.1, -0.2, 0] }); const u = sm(t / d); const p = wpos(ST.aR.h);
  cam([-81, lerp(9.4, 2.6, u), 2.4, p.x, lerp(9.2, 1.0, u), p.z, 40]); }, 'Grey');
// 12 It had no mouth. Just two little white eyes, and a big, wet nose.
const thingHead = () => { thingUp(-90.5, -4.2, E - 0.2, { head: [0.08, -0.25, 0] }); const h = wpos(ST.head); h.y += 1.3; return h; };
S(12, (t, d) => { town('eve'); const h = thingHead(); push([h.x + 7.2, h.y - 0.4, h.z + 3.8, h.x, h.y, h.z, 34], [h.x + 6.4, h.y - 0.4, h.z + 3.4, h.x, h.y, h.z, 33], t, d); });
S(12, (t, d) => { town('eve'); const h = thingHead(); h.y += 0.1; push([h.x + 6.4, h.y, h.z + 2.8, h.x, h.y, h.z, 34], [h.x + 6.0, h.y, h.z + 2.6, h.x, h.y, h.z, 33], t, d); }, 'eyes');
S(12, (t, d) => { town('eve'); thingHead(); const n = wpos(ST.nose); stick(-90.5, 0, -4.2, E - 0.2, { head: [0.08, -0.25, 0], sniff: 0.5 + 0.5 * sin(t * 9) });
  push([n.x + 3.4, n.y + 0.1, n.z + 1.2, n.x, n.y, n.z, 30], [n.x + 3.0, n.y + 0.1, n.z + 1.0, n.x, n.y, n.z, 29], t, d); }, 'nose');
// 13 It lifted its head. And it sniffed.
S(13, (t, d) => { town('eve'); const k = sm(t / 0.8); thingUp(-90.5, -4.2, E - 0.2, { head: [0.1 - 0.55 * k, -0.25 + 0.15 * k, 0], sniff: pulse(t, 0.95, 0.25) + pulse(t, 1.25, 0.25) });
  ZK = 1; push([-78.6, 2.4, 5.4, -90, 8.8, -4.2, 46], [-79.2, 2.4, 5.0, -90, 9.0, -4.2, 46], t, d); });
S(13, (t, d) => { town('eve'); thingUp(-90.5, -4.2, E - 0.2, { head: [-0.45, -0.1, 0], sniff: pulse(t, 0.0, 0.25) + pulse(t, 0.3, 0.25) + pulse(t, 0.6, 0.25) }); breath(t, 0.45, [0, 0.3, 1]);
  const n = wpos(ST.nose); push([n.x + 4.4, n.y - 1.6, n.z + 2.2, n.x, n.y, n.z, 32], [n.x + 4.0, n.y - 1.4, n.z + 2.0, n.x, n.y, n.z, 31], t, d); }, 'sniffed');
// 14 Milo! Faster!
S(14, (t, d) => { town('eve'); const x = -70 + t * 6.5; A(dash, x, -0.6, E, ROAD); run(dash, t + 0.4); face(dash, 'shock'); lookBack(dash, 0.8); A(milo, x - 3.6, -3.4, E, ROAD); run(milo, t); face(milo, 'shock');
  const h = headP(dash); cam([h.x + 5.2, h.y + 0.2, h.z + 3.2, h.x - 1, h.y - 0.6, h.z - 0.5, 40]); });
// 15 Dash shot ahead of me. And the thing came after us, in huge, thumping steps.
S(15, (t, d) => { town('eve'); const x = -66 + t * 6.5; A(milo, x, -3.4, E, ROAD); run(milo, t); face(milo, 'shock'); A(dash, x + 1 + t * 5, 1.3, E, ROAD); run(dash, t * 1.4 + 0.4); face(dash, 'shock');
  cam([x + 1.5, 4.6, 9.6, x + 4, 3.8, -2, 48]); });
const thingRun = (x, z, t, f = 5.2) => thingUp(x, z, E, { walk: t * f, stride: 1, bend: 0.25, head: [-0.1, 0, 0], armR: [0.05 + sin(t * f + PI) * 0.5, 0.12, -0.4], armL: [0.05 + sin(t * f) * 0.5, -0.12, -0.4] });
S(15, (t, d, wt) => { town('eve'); const x = -94 + t * 7; thingRun(x, -1.6, t); const sp = PI / 5.2; thumps(t, [0.1, 0.1 + sp, 0.1 + 2 * sp, 0.1 + 3 * sp, 0.1 + 4 * sp]);
  ZK = 1; cam([x + 15, 2.0, 9.4, x, 6.0, -1.6, 52]); }, 'thing');
// 16 That's when I understood the rule. It doesn't chase people. It chases running.
S(16, (t, d) => { town('eve'); const x = -64 + t * 6.5; A(milo, x, -3.4, E, ROAD); run(milo, t); face(milo, 'flat'); const h = headP(milo); cam([h.x + 3.8, h.y + 0.2, h.z + 2.0, h.x, h.y, h.z, 38]); });
S(16, (t, d) => { town('eve'); const x = -60 + t * 6.5; A(milo, x, -3.4, E, ROAD); run(milo, t); face(milo, 'shock'); thingRun(x - 10, -2.2, t); const sp = PI / 5.2; thumps(t, [0.2, 0.2 + sp, 0.2 + 2 * sp, 0.2 + 3 * sp], 0.12);
  cam([x + 7, 3.0, 9.0, x - 4, 5.4, -2.4, 50]); }, 'chase');
// 17 Every part of me wanted to run faster. Instead, I did the hardest thing I have ever done.
S(17, (t, d) => { town('eve'); const x = -56 + t * 6.5; A(milo, x, -3.4, E, ROAD); run(milo, t); face(milo, 'shock'); cam([x + 3.2, 1.6, 2.2, x, 2.8, -3.4, 46]); });
S(17, (t, d) => { town('eve'); const x = -78 + t * 1.5; A(milo, x, -2.6, E, ROAD); run(milo, t, 9, 0.7); face(milo, 'flat'); milo.neck.rotation.x = 0.12; const h = headP(milo); push([h.x + 3.6, h.y - 0.2, h.z - 0.8, h.x, h.y - 0.4, h.z, 42], [h.x + 3.2, h.y - 0.2, h.z - 0.7, h.x, h.y - 0.4, h.z, 41], t, d); }, 'Instead');
// 18 I slowed down. And I walked.
S(18, (t, d, wt) => { town('eve'); const T = _T; const k = clamp((T - T18 + 1.0) / 1.0); const x = walkX(T), z = -1.2; A(milo, x, z, E, ROAD); if (k < 1) { run(milo, T, lerp(9, 5, k), lerp(0.7, 0.4, k)); milo.aR.el.rotation.x = milo.aL.el.rotation.x = -0.75 * (1 - k); milo.body.rotation.x = 0.16 * (1 - k); } else stiffWalk(milo, T, 3.0, 0.25); face(milo, 'flat');
  thingRun(x - 18 + t * 3.2, -1.8, T, 3.6); push([x + 11, 3.6, z + 6, x - 4, 5.2, z, 46], [x + 10.4, 3.6, z + 5.8, x - 4, 5.2, z, 46], t, d); });
// 19 Thump. Thump. Thump. Then it was right behind me.
S(19, (t, d, wt) => { town('eve'); const T = _T; miloWalk(T, 'flat'); const x = walkX(T) - 9 + 2.8 * sm(t / d), z = -1.2; thingUp(x, z, E, { walk: T * 2.4, stride: 0.8, bend: 0.2 }); thumps(t, [wt('Thump'), wt('Thump', 1), wt('Thump', 2)], 0.2);
  ZK = 1; push([x - 3.4, 1.4, z + 8.6, x, 2.4, z, 48], [x - 3.0, 1.4, z + 8.2, x, 2.4, z, 48], t, d); });
S(19, (t, d) => { town('eve'); const T = _T; const [x, z] = miloWalk(T, 'flat'); thingBehind(T); push([x + 8.6, 2.6, z + 1.4, x - 2.6, 6.0, z, 50], [x + 8.0, 2.6, z + 1.3, x - 2.6, 6.0, z, 50], t, d); }, 'right');
// 20 I felt its breath on my neck. Warm. It smelled like wet leaves.
S(20, (t, d) => { town('eve'); const T = _T; const [x, z] = miloWalk(T, 'flat'); thingBehind(T, 6.0, { sniff: pulse(t % 0.9, 0.1, 0.3) }); breath(t, 0.9, [0, -0.5, 1]);
  const h = headP(milo); push([h.x + 4.4, h.y + 0.3, h.z + 1.8, h.x - 1.0, h.y + 0.1, h.z, 44], [h.x + 4.0, h.y + 0.3, h.z + 1.6, h.x - 1.0, h.y + 0.1, h.z, 43], t, d); });
S(20, (t, d) => { town('eve'); const T = _T; const [x, z] = miloWalk(T, 'shock'); thingBehind(T, 6.0, { sniff: pulse(t % 0.9, 0.1, 0.3) }); breath(t, 0.9, [0, -0.5, 1]);
  const h = headP(milo); push([h.x + 3.6, h.y - 0.2, h.z + 2.4, h.x, h.y - 0.3, h.z, 40], [h.x + 3.3, h.y - 0.2, h.z + 2.2, h.x, h.y - 0.3, h.z, 39], t, d); }, 'Warm');
// 21 It sniffed my hair. It sniffed my backpack. It bumped my shoulder, like it wanted me to jump.
S(21, (t, d) => { town('eve'); const T = _T; const [x, z] = miloWalk(T, 'flat'); thingBehind(T, 6.0, { sniff: pulse(t % 0.5, 0.1, 0.25), head: [0.45, 0, 0], armBack: true });
  const h = headP(milo); ZK = 1; push([h.x + 8.0, h.y + 0.6, h.z + 3.4, h.x - 1.4, h.y + 1.6, h.z, 46], [h.x + 7.4, h.y + 0.6, h.z + 3.1, h.x - 1.4, h.y + 1.6, h.z, 45], t, d); });
S(21, (t, d) => { town('eve'); const T = _T; const [x, z] = miloWalk(T, 'flat'); thingBehind(T, 6.2, { sniff: pulse(t % 0.5, 0.1, 0.25), bend: 1.05, head: [0.5, 0, 0], crouch: 0.1, armBack: true });
  ZK = 1; push([x + 2.0, 4.2, z + 13.6, x - 2.6, 4.6, z, 46], [x + 1.8, 4.2, z + 12.8, x - 2.6, 4.6, z, 46], t, d); }, 'backpack');
S(21, (t, d, wt) => { town('eve'); const T = _T; const [x, z] = miloWalk(T, 'shock'); const bk = pulse(t, 0.15, 0.35); milo.root.position.x += 0.35 * bk; milo.body.rotation.z = -0.1 * bk; thingBehind(T, 5.9 - 0.4 * bk, { head: [0.35 + 0.15 * bk, 0, 0] });
  push([x + 5, 4.6, z + 7, x - 1.4, 5.0, z, 44], [x + 4.6, 4.6, z + 6.6, x - 1.4, 5.0, z, 43], t, d); }, 'bumped');
// 22 I didn't jump. I just kept walking. Like I was late for school.
S(22, (t, d) => { town('eve'); const T = _T; const [x, z] = miloWalk(T, 'flat'); thingBehind(T); const h = headP(milo); push([h.x + 5.4, h.y - 0.3, h.z + 1.6, h.x, h.y - 0.3, h.z, 42], [h.x + 5.0, h.y - 0.3, h.z + 1.5, h.x, h.y - 0.3, h.z, 41], t, d); });
S(22, (t, d) => { town('eve'); const T = _T; const [x, z] = miloWalk(T, 'flat'); thingBehind(T); push([x + 16, 7.6, z + 9, x - 3, 4.6, z, 46], [x + 15.4, 7.4, z + 8.6, x - 2, 4.6, z, 46], t, d); }, 'walking');
// 23 Past Mister Pell's mailbox. Past the blue house. My shoelace came undone. I didn't stop.
S(23, (t, d) => { town('eve'); const T = _T; const [x, z] = miloWalk(T, 'flat'); thingBehind(T); ZK = 1; cam([-68.0 + t * 0.3, 4.4, -17.2, -71.2, 3.8, -1.2, 52]); });
S(23, (t, d) => { town('eve'); const T = _T; const [x, z] = miloWalk(T, 'flat'); thingBehind(T); cam([x + 6, 5.6, 12.5, x - 2, 6.4, -12, 50]); }, 'blue');
S(23, (t, d) => { town('eve'); const T = _T; const [x, z] = miloWalk(T, 'flat'); thingBehind(T); MLACE.visible = true; MLACE.rotation.y = 0.4 * sin(T * 9); const f = wpos(milo.lR.ft); ZK = 1; cam([f.x + 3.4, 1.4, f.z + 3.8, f.x + 0.2, 0.5, f.z, 46]); }, 'shoelace');
S(23, (t, d) => { town('eve'); const T = _T; const [x, z] = miloWalk(T, 'flat'); thingBehind(T); MLACE.visible = true; MLACE.rotation.y = 0.4 * sin(T * 9); push([x + 9, 3.6, z + 6.4, x - 3, 5.4, z, 48], [x + 8.6, 3.6, z + 6.2, x - 3, 5.4, z, 48], t, d); }, 'stop');
// 24 Then the gate. The path. The porch steps. One at a time.
const gateK = (T) => sm(clamp((T - T24) / 0.7));
function miloYard(T) { // from the gate up the path, the steps and onto the porch
  const T2 = WT(24, 'path'), T3 = WT(24, 'steps'), T4 = WT(25, 'door'); let z;
  if (T < T2) z = -8.6 - 1.0 * clamp((T - T24) / (T2 - T24)); else if (T < T4) z = lerp(-9.6, -18.4, clamp((T - T2) / (T4 - T2))); else z = -18.4;
  A(milo, MX - 0.6, z, N, Math.max(yardY(z + 1.2), yardY(z - 1.35))); if (T < T4) stiffWalk(milo, T, 4.6, z < -15.2 ? 0.12 : 0.34); face(milo, 'flat'); MLACE.visible = true; MLACE.rotation.y = 0.4 * sin(T * 9); return z; }
const thingGate = (T, o = {}) => thingBent(MX - 0.4, -2.6, N, { bend: 0.6, head: [0.4, 0, 0], stride: 0, crouch: 0.05, ...o });
S(24, (t, d) => { town('eve'); const T = _T; A(milo, MX - 0.6, -8.6 - 0.6 * gateK(T), N, WALK); face(milo, 'flat'); GATE.rotation.y = 1.75 * gateK(T); aimArm(milo, milo.aR, 1, 1.3, 2.4, 2.6, 0.2); thingGate(T);
  ZK = 1; push([MX + 5.0, 4.2, -15.2, MX - 0.4, 4.2, -8, 48], [MX + 4.8, 4.2, -14.8, MX - 0.4, 4.2, -8, 48], t, d); });
S(24, (t, d) => { town('eve'); const T = _T; GATE.rotation.y = 1.75; miloYard(T); thingGate(T); ZK = 1; push([MX + 7, 6.0, -3.0, MX - 0.6, 3.0, -13, 48], [MX + 6.6, 6.0, -3.4, MX - 0.6, 3.0, -13, 48], t, d); }, 'path');
S(24, (t, d) => { town('eve'); const T = _T; GATE.rotation.y = 1.75; const z = miloYard(T); ZK = 1; cam([MX + 4.8, 4.6, z + 6.6, MX - 0.6, 2.8, z - 0.4, 50]); }, 'steps');
// 25 At the door, I finally turned around.
S(25, (t, d) => { town('eve'); GATE.rotation.y = 1.75; A(milo, MX - 0.4, -17.4, N + PI * sm(clamp((t - 0.7) / 0.9)), 1.2); face(milo, 'flat'); thingGate(_T);
  push([MX + 4.6, 5.0, -12.0, MX, 4.4, -18.6, 40], [MX + 4.3, 5.0, -12.4, MX, 4.4, -18.6, 39], t, d); });
// 26 It was standing at our gate, just looking at me. Then it turned, and walked back toward the woods. Slowly.
S(26, (t, d) => { town('eve'); GATE.rotation.y = 1.75; A(milo, MX - 0.2, -18.4, 0, 1.2); face(milo, 'shock'); thingGate(_T, { head: [0.25, 0, 0] });
  ZK = 1; push([MX - 3.0, 4.6, -19.4, MX - 0.4, 7.0, -3, 46], [MX - 2.9, 4.6, -19.2, MX - 0.4, 7.1, -3, 45], t, d); });
S(26, (t, d, wt) => { town('eve'); GATE.rotation.y = 1.75; const t0 = wt('turned'), k = sm(clamp((t - t0) / 1.4)), w = Math.max(0, t - t0 - 0.8);
  const x = MX - 0.4 - w * 2.0, z = lerp(-2.6, 1.4, clamp(w / 2)); thingUp(x, z, N - k * (PI / 2), { walk: w > 0 ? w * 2.2 : undefined, stride: 0.6, head: [0.1, 0, 0] });
  ZK = 1; push([MX + 12, 4.0, -9.6, MX - 6, 7.6, -1, 54], [MX + 12.4, 4.2, -9.8, MX - 8, 7.6, -1, 54], t, d); }, 'turned');
S(26, (t, d) => { town('eve'); const w = 3 + t, x = MX - 0.4 - 6 - w * 2.0; thingUp(x, 1.4, Wst, { walk: w * 2.2, stride: 0.6 }); ZK = 1; push([x + 13, 3.0, 13, x - 2, 6.4, 0.6, 50], [x + 12.4, 3.0, 12.4, x - 2.6, 6.4, 0.6, 50], t, d); }, 'Slowly');
// 27 And then I realized. Where was Dash?
S(27, (t, d) => { md('late'); GATE.rotation.y = 1.75; A(milo, MX - 0.2, -18.4, 0, 1.2); face(milo, 'flat'); milo.neck.rotation.y = 0.5 * sin(t * 1.4); const h = headP(milo);
  push([h.x + 2.8, h.y + 0.2, h.z + 6.4, h.x, h.y, h.z, 34], [h.x + 2.6, h.y + 0.2, h.z + 5.8, h.x, h.y, h.z, 32], t, d); });
S(27, (t, d) => { md('late'); A(milo, MX - 0.2, -18.4, 0, 1.2); face(milo, 'shock'); const h = headP(milo); cam([h.x + 2.2, h.y + 0.1, h.z + 4.0, h.x, h.y, h.z, 32]); }, 'Where');
// 28 He was not on the street. He was not in the yards. I whispered his name.
S(28, (t, d) => { md('late'); GATE.rotation.y = 1.75; ZK = 1; push([MX - 0.8, 6.0, -13.0, -60, 3, 2, 50], [MX - 0.8, 6.0, -13.0, -60, 3, 4, 50], t, d); });
S(28, (t, d) => { md('late'); GATE.rotation.y = 1.75; ZK = 1; push([MX - 1.0, 11.0, -12.0, -60, 1, -14, 50], [MX - 1.0, 11.0, -12.0, -60, 1, -15.5, 50], t, d); }, 'yards');
S(28, (t, d) => { md('late'); GATE.rotation.y = 1.75; A(milo, MX - 0.2, -17.6, 0.3, 1.2); face(milo, 'flat'); milo.body.rotation.x = 0.1; const h = headP(milo); push([h.x - 1.8, h.y + 0.2, h.z + 4.6, h.x, h.y, h.z, 32], [h.x - 1.6, h.y + 0.2, h.z + 4.2, h.x, h.y, h.z, 31], t, d); }, 'whispered');
// 29 The hedge by our gate rustled. And out stepped Dash, covered in leaves. Walking very, very carefully.
S(29, (t, d) => { md('late'); GATE.rotation.y = 1.75; rustle(t, pulse(t, 0, Math.min(d, 2.0)) * 1.0 + 0.2); push([-13.0, 3.6, -3.4, -15.9, 2.6, -13, 42], [-12.8, 3.6, -4.0, -15.9, 2.6, -13, 41], t, d); });
const sneak = (c, T) => { tiptoe(c, T); for (const [a, sg] of [[c.aR, 1], [c.aL, -1]]) { a.sh.rotation.set(-0.35, 0, sg * 0.05); a.el.rotation.x = -0.5; } };
const dashOut = (T) => { const T0 = WT(29, 'stepped'), u = clamp((T - T0) / 3.6); const x = lerp(-20.1, -21.1, u), z = lerp(-13.9, -13.4, u); A(dash, x, z, -0.5, 0); sneak(dash, T); face(dash, 'shock'); DLEAVES.visible = DLEAVES2.visible = true; return [x, z]; };
S(29, (t, d) => { md('late'); GATE.rotation.y = 1.75; rustle(t, 0.3); dashOut(_T); A(milo, MX - 0.2, -17.6, 0.6, 1.2); face(milo, 'shock'); ZK = 1; push([-16.6, 4.4, -6.0, -20.8, 3.2, -14, 46], [-16.8, 4.4, -6.4, -20.8, 3.2, -14, 45], t, d); }, 'stepped');
S(29, (t, d) => { md('late'); GATE.rotation.y = 1.75; const [x, z] = dashOut(_T); ZK = 1; push([x - 2.0, 4.6, z + 9.6, x, 2.8, z, 46], [x - 2.0, 4.6, z + 9.2, x, 2.8, z, 46], t, d); }, 'carefully');
// 30 Is it gone?   31 It's gone.   32 Okay. I'm walking everywhere. Forever.
const twoEnd = () => { GATE.rotation.y = 1.75; A(dash, -21.1, -13.4, -2.3, 0); face(dash, 'shock'); DLEAVES.visible = DLEAVES2.visible = true; A(milo, MX - 0.2, -17.4, 0.45, 1.2); face(milo, 'flat'); };
S(30, (t, d) => { md('late'); twoEnd(); dash.neck.rotation.y = 0.2; faceCam(dash, 6.6, 0.75, 0.2, -0.5, 44); });
S(31, (t, d) => { md('late'); twoEnd(); faceCam(milo, 6.4, -0.5, -0.1, -0.5, 44); });
S(32, (t, d) => { md('late'); twoEnd(); face(dash, 'smile'); const w = Math.max(0, t - 0.9); if (w > 0) { dash.root.rotation.y = -2.3 + Math.min(1, w * 1.5) * 2.3; dash.root.position.z += Math.min(0.3, Math.max(0, w - 0.6) * 0.9); sneak(dash, w); }
  ZK = 1; push([MX + 8.4, 5.0, -3.4, MX + 0.4, 3.6, -14, 46], [MX + 8.8, 5.0, -3.0, MX + 0.4, 3.6, -14, 46], t, d); });
// 33 The next morning, Mochi was late for school. She grabbed her backpack, and she started to run.
const DX0 = 391.5;
const miloHall = (ry = 0.9) => { A(milo, DX0 + 1.2, -3.0, ry, 0); face(milo, 'smile'); };
S(33, (t, d) => { md('inday'); A(mochi, DX0 + 8, 3.0, -2.3, 0); face(mochi, 'shock'); mochi.neck.rotation.y = 0.4 * sin(t * 3); miloHall(); faceCam(mochi, 9.4 - 0.6 * t / d, 0.25, 1.0, -1.4, 46); });
S(33, (t, d) => { md('inday'); A(mochi, DX0 + 8, 3.0, -2.3, 0); face(mochi, 'happy'); MPACK.visible = true; miloHall(); faceCam(mochi, 5.2, 0.3, 0.3, -0.6, 42); }, 'grabbed');
S(33, (t, d) => { md('inday'); MPACK.visible = true; const u = clamp(t / d), x = lerp(DX0 + 8, DX0 + 3.6, u), z = lerp(3.0, -1.4, u); A(mochi, x, z, -2.3, 0); run(mochi, t); face(mochi, 'happy');
  miloHall(0.9 + sm(t / 0.5) * 0.6); face(milo, 'shock'); ZK = 1; push([DX0 + 4.9, 5.2, -6.5, DX0 + 5.8, 3.4, 1.0, 50], [DX0 + 4.9, 5.2, -6.6, DX0 + 5.6, 3.4, 1.0, 50], t, d); }, 'started');
// 34 I caught her by the hood, right at the door.
const hood = (k, turn = 0) => { inDoor.rotation.y = 0; A(mochi, DX0 + 0.6, -5.4, PI - 0.3 * turn, 0); MPACK.visible = true; face(mochi, 'shock'); mochi.body.rotation.x = 0.2 * k; walkP(mochi, 0.2, 1, 0.5 * k); mochi.neck.rotation.y = -0.75 * turn;
  A(milo, DX0 + 1.9, -2.3, PI, 0); face(milo, 'flat'); const p = mochi.body.localToWorld(new THREE.Vector3(0.0, 2.7, -1.15)); const l = milo.root.worldToLocal(p.clone()); aimArm(milo, milo.aR, 1, l.x, l.y, l.z, 0.15); };
S(34, (t, d) => { md('inday'); hood(1); ZK = 1; push([DX0 + 11.4, 5.4, -3.0, DX0 + 0.6, 3.8, -3.9, 44], [DX0 + 11.0, 5.4, -2.8, DX0 + 0.6, 3.8, -3.9, 43], t, d); });
// 35 Milo! Why?
S(35, (t, d) => { md('inday'); hood(0.6, sm(t / 0.3)); const h = headP(mochi); ZK = 1; cam([h.x + 4.4, h.y + 0.2, h.z - 1.0, h.x, h.y - 0.3, h.z, 40]); });
// 36 I looked at the woods. And I changed the subject.
S(36, (t, d) => { md('inday'); inDoor.rotation.y = -1.2; MPACK.visible = true; A(mochi, DX0 + 4.6, -3.0, -2.2, 0); face(mochi, 'flat'); mochi.neck.rotation.x = -0.25; A(milo, DX0 + 1.7, -3.6, PI, 0); face(milo, 'flat');
  ZK = 1; push([DX0 + 1.6, 6.4, 4.6, DX0 - 0.4, 4.6, -24, 46], [DX0 + 1.4, 6.3, 3.8, DX0 - 0.4, 4.6, -24, 46], t, d); });
S(36, (t, d) => { md('dawn'); WEYES.visible = true; WEYES.position.set(-108, 8.6, -2.6); WEYES.rotation.y = E; push([-86, 5.6, 0.6, -108, 8, -2.6, 30], [-88, 5.7, 0.4, -108, 8.2, -2.6, 26], t, d); }, 'changed');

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => walker, mom: () => mom }, MILO_TALKS = new Set([31]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// every set lives in its own region; only the region the camera is in is drawn (no far set ever shows on a horizon)
let REG = null, farHidden = [];
const regionOf = (x, z) => x < 250 ? 'town' : x < 550 ? 'home' : z > 250 ? 'vig' : z > 100 ? 'dash' : 'hill';
function regionCull() { if (!REG) { REG = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), ST.root, SUN1, SUNRISE, WEYES, ...PUFFS, TICKET]);
    scene.children.forEach(o => { if (o.isLight || skip.has(o) || (o.isSprite && o.material === CLOUDM)) return; let x, z; if (o.isSprite) { x = o.position.x; z = o.position.z; } else { b.setFromObject(o); if (b.isEmpty()) return; const c = b.getCenter(new THREE.Vector3()); x = c.x; z = c.z; } REG.push([o, regionOf(x, z)]); }); }
  const r = regionOf(camera.position.x, camera.position.z); for (const [o, rg] of REG) if (rg !== r && o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28; SHK = 0;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false;
  oreset(); nreset(); ZK = 1.5;
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); regionCull();
  cast.forEach(c => { if (!c.floating) ground(c); });
  if (SHK) { camera.position.y += SHK * sin(t * 61); camera.position.x += SHK * 0.6 * sin(t * 47); }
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
