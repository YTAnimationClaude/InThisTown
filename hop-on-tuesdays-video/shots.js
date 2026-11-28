// ====================== GROWN-UPS HAVE TO HOP ON TUESDAYS: shots cut on the narration's word timings ======================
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
// ---------- this story's helpers ----------
const ROAD = 0.12, WALK = 0.3, SQY = 0.3, NW = -8.1, SW = 8.6;
const day = () => md('day');
function md(name) { mood(name); if (name === 'hall') hallLight.intensity = 60; }
function storyReset() { PUFFS.forEach(s => { s.visible = false; }); }
const clamp01 = (k) => Math.min(1, Math.max(0, k));
// ---- hopping: both feet together. f = phase in the hop cycle: feet touch down at 0.88, crouch to 1/0, take off at 0.12 ----
const TAKE = 0.12, LAND = 0.88;
function crouch(c, k) { for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -0.42 * k; l.el.rotation.x = 0.85 * k; } c.body.rotation.x = 0.12 * k; for (const [l, sg] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.x = 0.4 * k; } }
function hopPose(c, f, h = 0.9, arms = true) { const k = f > LAND ? (f - LAND) / (1 - LAND) : f < TAKE ? 1 - f / TAKE : 0, s = clamp01((f - TAKE) / (LAND - TAKE)), a = sin(PI * s);
  for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -0.42 * k - 0.22 * a; l.el.rotation.x = 0.85 * k + 0.4 * a; l.sh.rotation.z = 0; }
  c.lR.sh.rotation.z = 0.02; c.lL.sh.rotation.z = -0.02; c.body.rotation.x = 0.12 * k; c.air = h * a;
  if (arms) for (const [l, sg] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.x = 0.4 * k - 0.75 * a; l.sh.rotation.z = sg * (0.12 + 0.18 * a); l.el.rotation.x = -0.3 - 0.2 * a; }
  return s; }
// hop from spot to spot (pts: [x, z, y]); t0 absolute start, P seconds per hop. Before t0: standing on the first spot; after the last: standing
function hopAlong(c, T, t0, pts, P = 0.62, h = 0.9, o = {}) { const u = (T - t0) / P, N = pts.length - 1;
  if (u < 0 || u >= N) { const p = pts[u < 0 ? 0 : N], q = pts[u < 0 ? 1 : N - 1]; const ry = o.ry ?? (u < 0 ? Math.atan2(q[0] - p[0], q[1] - p[1]) : Math.atan2(p[0] - q[0], p[1] - q[1])); A(c, p[0], p[1], ry, p[2]); return { done: u >= N }; }
  const n = Math.floor(u), f = u - n, a = pts[n], b = pts[n + 1], ry = o.ry ?? Math.atan2(b[0] - a[0], b[1] - a[1]), s = clamp01((f - TAKE) / (LAND - TAKE)), e = sm(s);
  A(c, lerp(a[0], b[0], e), lerp(a[1], b[1], e), ry, lerp(a[2], b[2], e)); hopPose(c, f, b[3] ?? h, o.arms !== false); return { n, f, done: false }; }
// a line of hops back and forth (3 hops each way) around (x, z) along heading ry, len long; ph = phase offset in hops
function hopLine(c, T, x, z, ry, len, P, ph, h = 0.85, y = SQY, o = {}) { const u = T / P + ph, n = Math.floor(u), f = u - n, idx = (m) => { const q = ((m % 6) + 6) % 6; return q < 3 ? q : 6 - q; };
  const i0 = idx(n), i1 = idx(n + 1), d = (i) => -len / 2 + i * len / 3, s = clamp01((f - TAKE) / (LAND - TAKE)), e = sm(s), dd = lerp(d(i0), d(i1), e), dir = i1 > i0 ? 1 : -1;
  A(c, x + sin(ry) * dd, z + cos(ry) * dd, dir > 0 ? ry : ry + PI, y); hopPose(c, f, h, o.arms !== false); return f; }
// one hop that lands exactly at absolute time L (air time P * 0.76), then a short crouch
function hopBeat(c, T, beats, P = 0.6, h = 0.8, arms = true) { let f = 0.5; for (const L of beats) { const t0 = L - LAND * P; if (T >= t0 && T < t0 + P) f = (T - t0) / P; } if (f !== 0.5) hopPose(c, f, h, arms); return f; }
// walking on the stairs: the root follows the stair line (the cheek walls hide the feet in every shot that uses it)
const rampY = (z) => z <= STEP.z0 ? SQY : z >= STEPZ1 ? TOPY : SQY + (z - STEP.z0) * STEP.rise / STEP.run + 0.25;
// the stair spots for hopping: the middle of each tread
const stairPts = (x, zStart, n0 = 0, n1 = STEP.n) => { const p = [[x, zStart, stairY(zStart)]]; for (let i = n0; i < n1; i++) p.push([x, STEP.z0 + (i + 0.34) * STEP.run, STEP.y0 + (i + 1) * STEP.rise]); return p; };
// ---- the square's grown-ups: each hops a short line; o.sync: all hop together and land at that absolute time; o.landed: standing still after it ----
const CROWD = [[() => t2, -8, 16, PI / 2, 5.2, 0.62, 0.1], [() => baker, 12, 15.5, PI / 2, 5, 0.66, 0.5], [() => mail, -10, 30.5, 0, 5, 0.6, 0.8], [() => t1, 15, 27, 0, 4.6, 0.64, 0.3],
  [() => mom, 1.5, 36.8, PI / 2, 5.2, 0.6, 0.65], [() => t3, 19.5, 20, 0, 4.6, 0.68, 0.2], [() => t4, -13.5, 20.5, 0, 4.4, 0.62, 0.9], [() => t5, 4, 13.6, PI / 2, 5, 0.64, 0.45]];
function crowd(T, o = {}) { for (const [cf, x, z, ry, len, P, ph] of CROWD) { const c = cf(); if (o.skip && o.skip.includes(c)) continue;
    if (o.landed !== undefined && T >= o.landed) { const d = -len / 2 + len / 3, dt = T - o.landed; A(c, x + sin(ry) * d, z + cos(ry) * d, ry, SQY); crouch(c, dt < 0.1 ? dt / 0.1 : Math.max(0, 1 - (dt - 0.1) / 0.35)); face(c, 'flat'); if (o.look) c.neck.rotation.y = o.look(c); continue; }
    if (o.sync !== undefined) { const Ps = 0.7, u = (T - (o.sync - LAND * Ps)) / Ps, f = ((u % 1) + 1) % 1; const d = -len / 2 + len / 3; A(c, x + sin(ry) * d, z + cos(ry) * d, ry, SQY); hopPose(c, f, 1.0); face(c, 'happy'); continue; }
    hopLine(c, T, x, z, ry, len, P, ph); face(c, c === t1 ? 'grump' : 'smile'); } }
// kids in the square
const MX = -0.8, MZ = 21.2, ZX = 2.4, ZZ = 23.4, DX = 5.6, DZ = 21.2;
function kids(f = {}) { A(milo, MX, MZ, 0.35, SQY); A(zara, ZX, ZZ, 0, SQY); A(dash, DX, DZ, -0.35, SQY); face(milo, f.m || 'smile'); face(zara, f.z || 'smile'); face(dash, f.d || 'smile'); }
// Grandma on her bench (x -18, z 25, facing +x)
function granBench(f = 'granny', note = false) { Fl(gran, -17.85, 2.93, 25, 0, PI / 2, 0); sitP(gran, 1.45); face(gran, f); gran.aL.sh.rotation.set(-0.35, 0, -0.08); gran.aL.el.rotation.set(-0.5, 0, 0);
  if (note) { gran.aR.sh.rotation.set(-1.6, 0, 0.15); gran.aR.el.rotation.set(-0.75, 0, 0); NOTE.visible = true; upright(NOTE, gran); } else { gran.aR.sh.rotation.set(-0.35, 0, 0.08); gran.aR.el.rotation.set(-0.5, 0, 0); } return gran; }
// Mom with her coffee (right arm forward, mug kept upright)
function momMug() { mom.aR.sh.rotation.set(-0.75, 0, 0.12); mom.aR.el.rotation.set(-0.7, 0, 0); MUG.visible = true; upright(MUG, mom); }
// Milo's front path: porch, two porch steps, the stones, the sidewalk
const MOMPTS = [[-24, -17.4, 1.2], [-24, -15.45, 0.9, 0.3], [-24, -14.65, 0.5, 0.3], [-24, -13.3, 0.16, 0.5], [-24, -11.7, 0.16], [-24, -10.0, 0.3], [-23.6, -8.2, 0.3], [-21.8, -8.2, 0.3], [-20.0, -8.2, 0.3], [-18.2, -8.2, 0.3], [-16.4, -8.2, 0.3], [-14.6, -8.2, 0.3], [-12.8, -8.2, 0.3]];
// Mister Pell's path from his porch to his mailbox (x -69.6, z -10.9)
const PELLPTS = [[-74, -14.65, 0.5], [-74, -13.3, 0.16, 0.5], [-74, -11.7, 0.16], [-73.4, -10.0, 0.3], [-72.2, -8.4, 0.3], [-70.6, -7.9, 0.3]];
// the mayor's hops up the town hall stairs
const MAYPTS = stairPts(-2.2, 37.5);
// inside: the kids around the case (case front edge z = -1.7)
const KZ = -2.95;
function caseKids(f = {}, lean = {}) { A(milo, HI.x - 2.85, 0.3, PI / 2, 0); A(zara, HI.x, KZ, 0, 0); A(dash, HI.x + 2.85, 0.3, -PI / 2, 0); face(milo, f.m || 'smile'); face(zara, f.z || 'smile'); face(dash, f.d || 'smile');
  for (const [c, k] of [[milo, lean.m ?? 0.18], [zara, lean.z ?? 0.18], [dash, lean.d ?? 0.18]]) { c.body.rotation.x = k; c.neck.rotation.x = 0.35; } }
// the paper from above: aim at texture spot (u, v), from distance D
function onPaper(u, v, D, fov = 30, t = 0, d = 1, push = 0.1, side = 0) { const p = paperAt(u, v); const D2 = D * (1 - push * sm(t / d)); cam([p.x + side, p.y + D2 * 0.94, p.z - D2 * 0.34, p.x, p.y, p.z, fov]); }
// a puff of steam (the teakettle)
const PUFFM = new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false });
const PUFFS = Array.from({ length: 4 }, () => { const s = new THREE.Sprite(PUFFM); s.visible = false; scene.add(s); return s; });
function steam(c, T, t0) { const h = wpos(c.neck); PUFFS.forEach((s, i) => { const u = T - t0 - i * 0.18; s.visible = u > 0 && u < 1.1; if (!s.visible) return; s.position.set(h.x + (i % 2 ? 0.9 : -0.9) * (1 + u), h.y + 1.6 + u * 1.6, h.z); s.scale.setScalar(0.5 + u * 1.2); s.material.opacity = 1 - u / 1.1; }); }
let shakeK = 0;
const TT = WT(31, 'Thump'), TOPZ = STEPZ1 - 0.65;   // the top tread (y = TOPY), in front of the column bases                  // every grown-up lands
// 0 In this town, every grown-up has to hop on Tuesdays.
S(0, (t, d) => { day(); shadowHalf = 60; hopLine(t2, _T, -40, NW, PI / 2, 7, 0.62, 0); hopLine(mail, _T, -30, NW, PI / 2, 6, 0.6, 0.4); hopLine(baker, _T, -38, SW, -PI / 2, 6, 0.66, 0.7); A(k1, -50 + t * 2.4, SW + 0.4, PI / 2, WALK); walkP(k1, t, 5, 0.4); face(k1, 'happy'); face(t2, 'smile'); face(mail, 'smile'); face(baker, 'happy');
  push([-53, 17, 22, -36, 2.0, -4, 48], [-52, 16, 21, -36, 2.0, -4, 48], t, d); });
S(0, (t, d) => { day(); hopLine(t4, _T, -14.8, 33.6, 0, 3.6, 0.62, 0.2); face(t4, 'smile'); push([-5.2, 5.2, 20.5, -12.2, 3.8, 37.6, 44], [-5.6, 5.0, 21.6, -12.2, 3.8, 37.6, 44], t, d); }, 'hop');
// 1 Not skip. Not jump. Hop. Both feet together, like a bunny.
S(1, (t, d) => { day(); const x0 = -52; hopAlong(t2, _T, LN[1].start, Array.from({ length: 14 }, (_, i) => [x0 + i * 1.6, NW, WALK]), 0.6, 0.9); face(t2, 'happy'); const cx = x0 + (t / 0.6) * 1.6 - 0.8; cam([cx + 0.5, 4.2, NW + 15.5, cx + 0.5, 3.2, NW, 44]); });
S(1, (t, d) => { day(); const x0 = -36; hopAlong(t2, _T, WT(1, 'Both') - 0.3, Array.from({ length: 10 }, (_, i) => [x0 + i * 1.6, NW, WALK]), 0.6, 0.9); face(t2, 'happy'); still([x0 + 3.6, 1.5, NW + 12, x0 + 3.2, 1.1, NW, 32]); }, 'Both');
// 2 On Tuesday mornings, Mom hops down the porch steps with her coffee. She hasn't spilled a drop in twelve years.
S(2, (t, d) => { day(); hopAlong(mom, _T, WT(2, 'Mom') - 0.2, MOMPTS, 0.62, 0.8); momMug(); face(mom, 'happy'); push([-33, 6.0, -1.5, -24, 3.0, -13.5, 44], [-32.4, 5.8, -2.4, -24, 3.0, -13.5, 44], t, d); });
S(2, (t, d) => { day(); hopAlong(mom, _T, WT(2, 'Mom') - 0.2, MOMPTS, 0.62, 0.8); momMug(); face(mom, 'happy'); const mx = Math.max(-22, Math.min(-14, mom.root.position.x)); cam([mx + 4.5, 4.8, 5.6, mx, 3.1, -8.2, 44]); }, 'hasn');
// 3 Soft knees, sweetie. That's the secret.
S(3, (t, d) => { day(); A(mom, -16.9, NW, 0.55, WALK); hopBeat(mom, _T, [WT(3, 'Soft') + 0.25, WT(3, 'sweetie') + 0.2, WT(3, 'secret') + 0.15], 0.55, 0.45); momMug(); face(mom, 'happy'); A(milo, -12.5, NW + 0.1, -0.55, WALK); face(milo, 'smile'); milo.neck.rotation.x = -0.12;
  push([-15.0, 4.8, 5.0, -15.0, 3.2, NW, 58], [-15.0, 4.7, 4.4, -15.0, 3.2, NW, 58], t, d); });
// 4 The mailman hops his whole route. Forty-two houses. His satchel goes up and down, up and down.
const MAILPTS = Array.from({ length: 30 }, (_, i) => [-86 + i * 1.8, NW + 0.3, WALK]);
S(4, (t, d) => { day(); shadowHalf = 50; hopAlong(mail, _T, LN[4].start - 0.4, MAILPTS, 0.6, 0.95); face(mail, 'smile'); LETTER.visible = false; push([-62, 9.5, 9, -77, 2.5, -9, 50], [-63, 9.0, 8, -77, 2.5, -9, 50], t, d); });
S(4, (t, d) => { day(); hopAlong(mail, _T, LN[4].start - 0.4, MAILPTS, 0.6, 0.95); face(mail, 'happy'); const x = mail.root.position.x, cx = -86 + ((_T - LN[4].start + 0.4) / 0.6) * 1.8 - 0.9; cam([cx - 10, 4.6, NW + 6.5, cx, 3.2, NW, 40]); }, 'satchel');
// 5 Tuesday letters come a little shaken up.
S(5, (t, d) => { day(); A(mail, -47, NW, -0.35, WALK); hopBeat(mail, _T, [LN[5].start + 0.45, WT(5, 'little') + 0.1, WT(5, 'shaken') + 0.2], 0.55, 0.55, false); face(mail, 'happy'); LETTER.visible = true; mail.aL.sh.rotation.set(-1.15 + sin(_T * 24) * 0.05, 0, -0.06); mail.aL.el.rotation.set(-0.55, 0, 0); mail.aR.sh.rotation.set(0.1, 0, 0.12);
  still([-50.8, 4.4, 4.2, -47.2, 3.2, NW, 44]); });
// 6 The baker hops the cakes out to the window. And Mister Pell hops to his mailbox, very angrily.
S(6, (t, d) => { day(); hopAlong(baker, _T, LN[6].start - 0.1, [[12.2, -9.4, WALK], [10.6, -9.4, WALK], [9.0, -9.4, WALK], [7.4, -9.4, WALK], [5.8, -9.4, WALK], [4.2, -9.4, WALK], [2.8, -9.6, WALK]], 0.66, 0.6, { arms: false, settle: true });
  CAKE.visible = true; CAKE.position.set(0, 0.55, 1.75); baker.aR.sh.rotation.set(-1.25, 0, 0.12); baker.aL.sh.rotation.set(-1.25, 0, -0.12); baker.aR.el.rotation.set(-0.5, 0, 0); baker.aL.el.rotation.set(-0.5, 0, 0); face(baker, 'happy');
  push([-4.5, 5.4, 4.5, 7.4, 3.4, -11, 44], [-4.0, 5.2, 3.8, 7.4, 3.4, -11, 44], t, d); });
S(6, (t, d) => { day(); hopAlong(t1, _T, WT(6, 'Pell') - 0.15, PELLPTS, 0.6, 0.8, { settle: true }); face(t1, 'grump'); push([-60, 5.6, 2.5, -71.5, 2.8, -12, 44], [-60.5, 5.4, 1.8, -71.5, 2.8, -12, 44], t, d); }, 'Pell');
// 7 Every. Single. Tuesday.
S(7, (t, d) => { day(); A(t1, -70.6, -7.9, 0.5, WALK); hopBeat(t1, _T, [WT(7, 'Every') + 0.12, WT(7, 'Single') + 0.12, WT(7, 'Tuesday') + 0.12], 0.5, 0.55); face(t1, 'grump'); still([-64.4, 4.8, 2.6, -70.2, 3.2, -9.2, 44]); });
// 8 The mayor hops all the way up the town hall steps. All sixteen of them. Twice a day.
const M8 = LN[8].start + 0.3;
S(8, (t, d) => { day(); shadowHalf = 44; hopAlong(mayor, _T, M8, MAYPTS, 0.5, 0.6, { arms: true }); face(mayor, 'smile'); push([9, 6.0, 24, -1, 6.0, 46, 46], [8.4, 6.4, 25.5, -1, 6.4, 46, 46], t, d); });
S(8, (t, d) => { day(); hopAlong(mayor, _T, M8, MAYPTS, 0.5, 0.6); face(mayor, 'shock'); still([24, 13.5, 47, -1, 5.6, 47.5, 44]); }, 'sixteen');
S(8, (t, d) => { day(); hopAlong(mayor, _T, M8, MAYPTS, 0.5, 0.6, { settle: true }); face(mayor, 'puff'); const mp = mayor.root.position; cam([mp.x + 6.5, stairY(mp.z) + 5.2, Math.min(mp.z + 7, 57.3), mp.x, stairY(mp.z) + 3.0, mp.z, 46]); }, 'Twice');
// 9 Only kids are allowed to walk. Kids, and Grandma. She sits on her bench in the square and watches.
S(9, (t, d) => { day(); shadowHalf = 40; crowd(_T, { skip: [mail, t2, t5] }); for (const [c, z0, ph] of [[milo, 23.6, 0], [zara, 28.2, 0.6], [dash, 19.0, 1.1], [k1, 32.8, 0.3]]) { A(c, -6 + t * 2.3 - (c === dash ? 3 : c === k1 ? 4.5 : 0), z0, PI / 2, SQY); walkP(c, t + ph, 5, 0.42); face(c, 'happy'); }
  push([10.5, 4.4, 9.4, -1, 2.8, 22, 48], [10.5, 4.2, 10.4, 0, 2.8, 22, 48], t, d); });
S(9, (t, d) => { day(); crowd(_T, { skip: [t4] }); granBench('granny'); push([-6.0, 6.0, 18.0, -17.4, 2.8, 25.2, 42], [-6.6, 5.8, 18.8, -17.4, 2.8, 25.2, 42], t, d); }, 'Grandma');
// 10 Doctor's orders, dear.
S(10, (t, d) => { day(); crowd(_T, { skip: [t4] }); granBench('grannywink', true); const h = headP(gran); cam([h.x + 10, h.y + 0.2, h.z - 2.6, h.x, h.y - 1.0, h.z - 0.3, 42]); });
// 11 My little sister Mochi hops anyway. She says it isn't fair that grown-ups get all the fun.
const MOPTS = Array.from({ length: 6 }, (_, i) => [6.6 + i * 1.35, 33, SQY]);
S(11, (t, d) => { day(); crowd(_T, { skip: [mom, t1, t3] }); hopAlong(mochi, _T, WT(11, 'Mochi') - 0.2, MOPTS, 0.55, 0.9); face(mochi, 'happy'); push([20, 5.0, 24.0, 10, 2.4, 33, 46], [19.6, 4.8, 24.6, 10, 2.4, 33, 46], t, d); });
S(11, (t, d) => { day(); crowd(_T, { skip: [mom, t1] }); A(mochi, 13.4, 33, -PI / 2 - 0.5, SQY); face(mochi, 'cat'); mochi.neck.rotation.z = 0.12; still([6.6, 4.4, 24.6, 13.2, 3.2, 33, 36]); }, 'fair');
// 12 Hop! Hop! Hop!
S(12, (t, d) => { day(); crowd(_T, { skip: [mom, t1] }); A(mochi, 13.4, 33, -PI / 2 - 0.5, SQY); hopBeat(mochi, _T, [WT(12, 'Hop') + 0.12, WT(12, 'Hop', 1) + 0.12, WT(12, 'Hop', 2) + 0.12], 0.45, 0.9); face(mochi, 'happy'); still([5.4, 4.6, 23.4, 13.2, 3.4, 33, 42]); });
// 13 Nobody in town ever asked why. Except Zara.
S(13, (t, d) => { day(); shadowHalf = 50; crowd(_T); kids(); granBench(); A(mochi, 10, 33, PI, SQY); hopBeat(mochi, _T, [LN[13].start + 0.6, LN[13].start + 1.5], 0.5, 0.8); face(mochi, 'happy'); push([30, 19, 6, 1, 1, 26, 50], [29, 18, 7, 1, 1, 26, 50], t, d); });
S(13, (t, d) => { day(); crowd(_T); kids({ z: 'flat' }); zara.neck.rotation.z = 0.08; zara.neck.rotation.y = -0.25; cu(zara, t, d, { dist: 7.6, yaw: -0.2, push: 0.5, ty: -0.1 }); }, 'Zara');
// 14 Why Tuesdays? Why hopping? Who even made that up?
S(14, (t, d) => { day(); crowd(_T, { skip: [mom] }); kids({ z: 'flat' }); zara.root.rotation.y = 0.3; spread(zara, 0.55 + 0.2 * pulse(t, 1.0, 0.8)); push([2.4, 5.0, 40.5, 2.4, 3.2, 22.2, 50], [2.4, 4.9, 39.6, 2.4, 3.2, 22.2, 50], t, d); });
// 15 Kangaroos?
S(15, (t, d) => { day(); crowd(_T); kids({ z: 'flat' }); dash.neck.rotation.z = -0.12; cu(dash, t, d, { dist: 7.2, yaw: 0.25, push: 0.4 }); });
// 16 Zara said every rule in this town is written down somewhere. So that Tuesday, after school, we went to find it.
S(16, (t, d) => { day(); crowd(_T, { skip: [mom, t5] }); A(milo, -3.0, 31, 0, SQY); A(zara, 0.6, 32.2, 0, SQY); A(dash, 4.2, 31, 0, SQY); push([0.6, 4.2, 18.5, 0.4, 9.0, 56, 46], [0.6, 4.4, 19.6, 0.4, 9.0, 56, 46], t, d); });
S(16, (t, d) => { day(); crowd(_T, { skip: [mom, t5, mail] }); const z = 30 + t * 2.4; for (const [c, x, ph] of [[milo, -4.0, 0], [zara, 0.6, 0.5], [dash, 5.2, 1.0]]) { A(c, x, Math.min(z + (c === zara ? 1.2 : 0), 39.2), 0, SQY); walkP(c, t + ph, 5, 0.42); face(c, 'smile'); }
  push([-19, 7.0, 27, 0.6, 3.6, 32, 46], [-19, 7.2, 29, 0.6, 3.6, 35, 46], t, d); }, 'after');
// 17 We walked up the town hall steps. The mayor hopped past us, red in the face, puffing like a teakettle.
const K17 = LN[17].start, M17 = WT(17, 'mayor') - 1.0;
function kidsClimb(T) { const z = 41.5 + (T - K17) * 1.25; for (const [c, x, dz, ph] of [[milo, -0.8, 0, 0], [zara, 2.6, 2.6, 0.5], [dash, 5.6, -0.2, 1.0]]) { const zz = Math.min(z + dz, 56.8); A(c, x, zz, 0, stairY(zz + 1.3)); walkP(c, T + ph, 5, 0.25); face(c, 'smile'); } }
S(17, (t, d) => { day(); shadowHalf = 40; kidsClimb(_T); const z = Math.min(41.5 + (_T - K17) * 1.25, 56.8); cam([25, rampY(z) + 9.5, z - 5, 2, rampY(z) + 3.2, z, 40]); });
S(17, (t, d) => { day(); kidsClimb(_T); hopAlong(mayor, _T, M17, stairPts(-5.3, 41.0, 2), 0.48, 0.6, { arms: false }); face(mayor, 'puff'); const z = Math.min(41.5 + (_T - K17) * 1.25, 56.8); cam([-25, rampY(z) + 9.5, z - 3, -1, rampY(z) + 3.4, z + 1, 44]); }, 'mayor');
S(17, (t, d) => { day(); kidsClimb(_T); hopAlong(mayor, _T, M17, stairPts(-5.3, 41.0, 2), 0.48, 0.6, { arms: false }); face(mayor, 'puff'); steam(mayor, _T, WT(17, 'teakettle')); const h = wpos(mayor.neck); still([1.6, 12.4, 57.0, -5.2, 9.8, 51.5, 42]); }, 'puffing');
// 18 Inside, in the middle of the big hall, there was a glass case. And under the glass, a very old piece of paper.
S(18, (t, d) => { md('hall'); const z = -11 + t * 2.0; for (const [c, x, dz, ph] of [[milo, HI.x - 3.0, -1.6, 0], [zara, HI.x + 0.2, 1.2, 0.5], [dash, HI.x + 3.4, -1.6, 1.0]]) { A(c, x, Math.min(z + dz, KZ - 1), 0, 0); walkP(c, t + ph, 5, 0.4); face(c, 'happy'); c.neck.rotation.x = -0.2; }
  push([HI.x + 3, 8.5, -20.5, HI.x, 3, 2, 52], [HI.x + 2.6, 8.2, -19.6, HI.x, 3, 2, 52], t, d); });
S(18, (t, d) => { md('hall'); caseKids({ m: 'happy', z: 'happy', d: 'smile' }, { m: 0.06, z: 0.06, d: 0.06 }); push([HI.x + 6.0, 10.5, -9.5, HI.x, 2.6, 0, 46], [HI.x + 5.6, 10.2, -9.0, HI.x, 2.6, 0, 46], t, d); }, 'glass');
S(18, (t, d) => { md('hall'); onPaper(0.5, 0.56, 10.5, 34, t, d, 0.12); }, 'paper');
// 19 The Town Rules. Written by the founders, a hundred and fifty years ago.
S(19, (t, d) => { md('hall'); onPaper(0.5, 0.16, 7.6, 34, t, d, 0.1); });
S(19, (t, d) => { md('hall'); push([HI.x, 8.6, 6, HI.x, 10.4, HI.z1, 46], [HI.x, 8.8, 8, HI.x, 10.4, HI.z1, 46], t, d); }, 'founders');
// 20 There. Rule number seven.
S(20, (t, d) => { md('hall'); caseKids({ z: 'talk' }, { z: 0 }); zara.root.position.z = -3.4; zara.root.position.x = HI.x - 0.3; pointP(zara, -1.75 + 0.05 * sin(_T * 6)); zara.aR.sh.rotation.z = 0.05; push([HI.x + 0.8, 6.6, 5.6, HI.x + 0.2, 4.0, -1.8, 46], [HI.x + 0.8, 6.4, 5.0, HI.x + 0.2, 4.0, -1.8, 46], t, d); });
// 21 The ink had gone all brown. Zara pressed her nose right up against the glass.
S(21, (t, d) => { md('hall'); onPaper(0.47, 0.66, 7.4, 34, t, d, 0.1); });
S(21, (t, d) => { md('hall'); const k = ramp(t, 0.2, 0.9); caseKids({ z: 'flat' }, { z: 0.18 + 0.14 * k }); zara.neck.rotation.x = 0.35 + 0.08 * k; still([HI.x + 0.9, 4.6, 5.4, HI.x + 0.1, 4.0, -2.0, 40]); }, 'Zara');
// 22 Every grown-up must hope on Tuesdays.
S(22, (t, d) => { md('hall'); caseKids({ z: 'talk' }, { z: 0.3 }); zara.neck.rotation.x = 0.4; still([HI.x + 0.6, 4.8, 5.0, HI.x + 0.1, 4.0, -1.8, 32]); });
// 23 Hop.
S(23, (t, d) => { md('hall'); caseKids({ d: 'smile' }, { z: 0.3, d: 0.05 }); zara.neck.rotation.x = 0.4; dash.neck.rotation.x = 0.0; dash.neck.rotation.y = -0.3; const h = headP(dash); cam([h.x - 4.6, h.y + 0.6, h.z + 5.2, h.x, h.y - 0.1, h.z, 36]); });
// 24 No. Hope. Look, there's a smudge. Right at the end.
S(24, (t, d) => { md('hall'); caseKids({ z: 'talk' }, { z: 0 }); zara.root.position.z = -3.4; zara.root.position.x = HI.x - 0.3; zara.neck.rotation.y = 0.12; pointP(zara, -1.75); push([HI.x + 0.8, 6.6, 5.6, HI.x + 0.2, 4.0, -1.8, 46], [HI.x + 0.8, 6.4, 5.0, HI.x + 0.2, 4.0, -1.8, 46], t, d); });
S(24, (t, d) => { md('hall'); onPaper(0.38, RULEPOS.smudge[1] + 0.03, 5.4, 30, t, d, 0.15); }, 'smudge');
// 25 We all looked. And there it was. A tiny, faded, smudgy E.
S(25, (t, d) => { md('hall'); caseKids({ m: 'shock', z: 'flat', d: 'coolshock' }, { m: 0.3, z: 0.3, d: 0.3 }); for (const c of [milo, zara, dash]) c.neck.rotation.x = 0.4; still([HI.x, 6.2, 7.6, HI.x, 4.0, -1.2, 54]); });
S(25, (t, d) => { md('hall'); onPaper(RULEPOS.smudge[0], RULEPOS.smudge[1], 2.6, 24, t, d, 0.3); }, 'tiny');
// 26 Not hop. Hope. One day a week, the founders wanted everybody to hope for something good.
S(26, (t, d) => { md('hall'); onPaper(0.47, 0.62, 6.6, 32, t, d, 0.1); });
S(26, (t, d) => { md('hall'); push([HI.x, 8.6, 10, HI.x, 10.4, HI.z1, 46], [HI.x, 9.4, 15.5, HI.x, 10.4, HI.z1, 46], t, d); }, 'One');
// 27 And for a hundred and fifty years, the whole town had been hopping instead.
S(27, (t, d) => { md('hall'); caseKids({ m: 'shock', z: 'shock', d: 'coolshock' }, { m: 0.02, z: 0.02, d: 0.02 }); for (const c of [milo, zara, dash]) c.neck.rotation.x = -0.05; cu(milo, t, d, { dist: 7.8, yaw: -0.55, push: 0.6, up: 0.3 }); });
S(27, (t, d) => { day(); shadowHalf = 60; crowd(_T); granBench(); hopAlong(mayor, _T, WT(27, 'whole') - 0.3, [[-16, 29.6, SQY], [-16, 31.4, SQY], [-16, 33.2, SQY], [-16, 35.0, SQY], [-16, 36.8, SQY]], 0.55, 0.8); face(mayor, 'smile'); A(mochi, 10, 33, PI / 2, SQY); hopLine(mochi, _T, 11, 32.6, PI / 2, 5, 0.5, 0.2, 0.9); face(mochi, 'happy');
  push([0.4, 31, 55.5, 0.4, 0, 22, 54], [0.4, 30, 54.5, 0.4, 0, 22, 54], t, d); }, 'whole');
// 28 We ran back outside. The square was full of grown-ups, hopping.
S(28, (t, d) => { md('hall'); for (const [c, x, z0, ph] of [[milo, HI.x - 2.8, -4.0, 0], [zara, HI.x + 0.2, -6.6, 0.4], [dash, HI.x + 3.0, -4.4, 0.8]]) { A(c, x, z0 - t * 6.5, PI, 0); walkP(c, t + ph, 11, 0.7); c.air = Math.abs(sin((t + ph) * 11)) * 0.3; c.body.rotation.x = 0.12; face(c, 'shock'); } push([HI.x + 1.2, 6.4, 6.2, HI.x, 3.6, -14, 50], [HI.x + 1.0, 6.2, 5.6, HI.x, 3.6, -14, 50], t, d); });
S(28, (t, d) => { day(); crowd(_T); granBench(); for (const [c, x] of [[milo, -4.6], [zara, 0], [dash, 4.6]]) { A(c, x, TOPZ, PI, TOPY); face(c, 'shock'); } push([0, 17.4, 59.3, 0, 2, 26, 52], [0, 17.0, 59.2, 0, 2, 26, 52], t, d); sunFrom(-20, 55, -45); }, 'square');
// 29 Zara stood at the top of the town hall steps and shouted as loud as she could.
S(29, (t, d) => { day(); crowd(_T); A(milo, -4.6, TOPZ + 0.1, PI, TOPY); A(dash, 4.6, TOPZ + 0.1, PI, TOPY); A(zara, 0, TOPZ - 0.2, PI, TOPY); face(zara, 'flat'); face(milo, 'smile'); face(dash, 'smile'); zara.body.rotation.x = -0.06 * ramp(t, d - 1.2, 0.8); push([0.6, 6.6, 45.5, 0.2, 10.8, 57.8, 44], [0.6, 6.9, 46.4, 0.2, 10.9, 57.8, 44], t, d); sunFrom(-20, 55, -45); });
// 30 It says hope! Not hop! You can stop!
S(30, (t, d) => { day(); crowd(_T); A(milo, -4.6, TOPZ + 0.1, PI, TOPY); A(dash, 4.6, TOPZ + 0.1, PI, TOPY); A(zara, 0, TOPZ - 0.2, PI, TOPY); armsUpP(zara, 0.9, sin(_T * 10) * 0.12); face(zara, 'shock'); const h = headP(zara); cam([h.x - 0.6, h.y - 0.4, h.z - 7.4, h.x, h.y - 0.3, h.z, 40]); sunFrom(-20, 55, -45); });
S(30, (t, d) => { day(); crowd(_T); A(zara, 0, TOPZ - 0.2, PI, TOPY); armsUpP(zara, 0.9, sin(_T * 10) * 0.12); face(zara, 'shock'); A(milo, -4.6, TOPZ + 0.1, PI, TOPY); A(dash, 4.6, TOPZ + 0.1, PI, TOPY); push([0, 17.4, 59.3, -1, 2.2, 28, 50], [0, 17.0, 59.2, -1, 2.2, 28, 50], t, d); sunFrom(-20, 55, -45); }, 'You');
// 31 Every grown-up in the square landed at the same time. Thump.
S(31, (t, d) => { day(); shadowHalf = 44; crowd(_T, _T < TT ? { sync: TT, skip: [baker] } : { landed: TT, skip: [baker] }); granBench(); A(mochi, 10, 33, PI, SQY); face(mochi, 'happy'); const sk = _T > TT && _T < TT + 0.35 ? sin((_T - TT) * 70) * 0.12 * (1 - (_T - TT) / 0.35) : 0;
  A(zara, 0, TOPZ - 0.2, PI, TOPY); A(milo, -4.6, TOPZ + 0.1, PI, TOPY); A(dash, 4.6, TOPZ + 0.1, PI, TOPY); face(zara, 'flat');
  push([0, 19.5 + sk, 59.3, 0, 1.2 + sk, 26, 56], [0, 19.0 + sk, 59.2, 0, 1.2 + sk, 26, 56], t, d); sunFrom(-20, 55, -45); });
// 32 Nobody said a word. The mayor looked down at his feet like he had never seen them before.
const MAYB = [-4.0, 37.6];
S(32, (t, d) => { day(); crowd(_T, { landed: TT, skip: [baker] }); granBench(); A(mayor, MAYB[0], MAYB[1], PI, SQY); face(mayor, 'flat'); A(mochi, 10, 33, PI, SQY); face(mochi, 'cat'); A(zara, 0, TOPZ - 0.2, PI, TOPY); A(milo, -4.6, TOPZ + 0.1, PI, TOPY); A(dash, 4.6, TOPZ + 0.1, PI, TOPY); face(zara, 'flat'); still([0, 19.0, 59.2, 0, 1.2, 26, 56]); sunFrom(-20, 55, -45); });
S(32, (t, d) => { day(); crowd(_T, { landed: TT }); A(mayor, MAYB[0], MAYB[1], PI, SQY); face(mayor, 'shock'); mayor.neck.rotation.x = 0.55 * ramp(t, 0.3, 0.7); mayor.body.rotation.x = 0.1 * ramp(t, 0.3, 0.7); still([MAYB[0] + 2.4, 5.0, MAYB[1] - 10.5, MAYB[0], 3.2, MAYB[1], 40]); }, 'mayor');
// 33 My knees.
S(33, (t, d) => { day(); crowd(_T, { landed: TT, skip: [t1] }); A(t1, 15, 25.5, -0.5, SQY); face(t1, 'sad'); const k = ramp(t, 0.1, 0.5); t1.body.rotation.x = 0.32 * k; for (const l of [t1.aR, t1.aL]) { l.sh.rotation.x = -0.62 * k; l.el.rotation.x = -0.1; } for (const l of [t1.lR, t1.lL]) { l.sh.rotation.x = -0.18 * k; l.el.rotation.x = 0.3 * k; }
  cu(t1, t, d, { dist: 8.6, yaw: -0.15, push: 0.4, ty: -0.6, up: 0.3 }); });
// 34 Then Grandma spoke up from her bench.
const LOOKG = (c) => { const p = c.root.position, a = Math.atan2(-17.85 - p.x, 25 - p.z) - c.root.rotation.y; return Math.max(-0.9, Math.min(0.9, Math.atan2(sin(a), cos(a)))); };
S(34, (t, d) => { day(); crowd(_T, { landed: TT, look: LOOKG }); granBench(); A(mayor, MAYB[0], MAYB[1], PI, SQY); face(mayor, 'flat'); mayor.neck.rotation.y = -0.6; push([-7, 11, 18, -16.5, 2.8, 25.4, 42], [-7.4, 10.6, 18.6, -16.5, 2.8, 25.4, 42], t, d); });
// 35 Oh, I knew. I've known for years. I just liked watching the mayor hop.
S(35, (t, d) => { day(); crowd(_T, { landed: TT, look: LOOKG }); granBench(_T > WT(35, 'liked') ? 'grannywink' : 'granny'); const h = headP(gran); cam([h.x + 6.4, h.y + 0.2, h.z + 1.6, h.x, h.y - 0.3, h.z - 0.2, 36]); });
S(35, (t, d) => { day(); crowd(_T, { landed: TT, skip: [mail] }); A(mayor, MAYB[0], MAYB[1], -PI + 0.75, SQY); face(mayor, 'shock'); still([MAYB[0] - 6.2, 4.8, MAYB[1] - 7.0, MAYB[0], 3.9, MAYB[1], 38]); }, 'mayor');
// 36 So now, on Tuesdays, the grown-ups hope. Mom hopes for sunshine. The mailman hopes for lighter letters. And the mayor hopes for an elevator.
S(36, (t, d) => { day(); shadowHalf = 50; for (const [c, x0, z, v, ph] of [[t2, -36, NW, 2.2, 0], [baker, -22, SW, -2.0, 0.5], [t3, -30, SW, -2.0, 0.9], [t4, -26, NW, 2.2, 0.3]]) { A(c, x0 + v * t, z, v > 0 ? PI / 2 : -PI / 2, WALK); walkP(c, t + ph, 5, 0.42); face(c, 'happy'); }
  push([-54, 8, 15, -32, 2.6, -2, 48], [-52, 7.6, 14, -32, 2.6, -2, 48], t, d); });
S(36, (t, d) => { day(); A(mom, -24.0, -13.3, 0.25, 0.16); momMug(); face(mom, 'happy'); mom.neck.rotation.x = -0.45; SUN1.visible = false; push([-26.4, 3.4, -3.8, -24.0, 4.4, -13.3, 44], [-26.4, 3.3, -4.4, -24.0, 4.5, -13.3, 44], t, d); sunFrom(8, 50, 30); }, 'Mom');
S(36, (t, d) => { day(); A(mail, -52 + t * 2.0, NW, PI / 2, WALK); walkP(mail, t, 5, 0.4); face(mail, 'happy'); LETTER.visible = true; mail.aL.sh.rotation.set(-1.0, 0, -0.06); mail.aL.el.rotation.set(-0.6, 0, 0); const x = -52 + t * 2.0; cam([x + 6.2, 4.4, NW + 9.6, x, 3.1, NW, 42]); }, 'mailman');
S(36, (t, d) => { day(); A(mayor, -2.2, 37.4, 0, SQY); face(mayor, 'sad'); mayor.neck.rotation.x = -0.5; push([-4.6, 3.0, 27.0, -1.6, 7.6, 50, 50], [-4.4, 2.8, 27.8, -1.6, 7.6, 50, 50], t, d); }, 'mayor');
// 37 And me? I'm hoping nobody ever reads rule number eight.
S(37, (t, d) => { md('hall'); A(milo, HI.x - 0.6, KZ - 0.1, 0.15, 0); face(milo, 'lookR'); milo.neck.rotation.y = 0.3; cu(milo, t, d, { dist: 7.4, yaw: -0.35, push: 0.5, up: 0.4 }); });
// 38 Kids to bed at six. Not a single smudge.
S(38, (t, d) => { md('hall'); onPaper(0.4, 0.9, 6.0, 30, t, d, 0.12); });
S(38, (t, d) => { md('hall'); A(milo, HI.x - 0.6, KZ - 0.1, 0.15, 0); face(milo, 'flat'); milo.neck.rotation.x = 0.25; cu(milo, t, d, { dist: 7.0, yaw: 0.1, push: 0.35, up: 0.6, ty: -0.1 }); }, 'Not');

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { mochi: 'shock', gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mailman: 'stachetalk' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (Grandma's living room, the street outside its window) must never show up on the horizon of the town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  donuts.forEach(dn => dn.visible = true); miloSign.visible = true; miloSign.position.copy(MILO_DOOR); inDoor.rotation.y = 0;
  oreset(); storyReset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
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
window.__ev = (src) => eval(src);   // debug: run code in this module's scope (look.js)
window.renderAt(0);
window.__ready = true;
