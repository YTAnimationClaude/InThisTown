// ====================== WHEN THE BELL RINGS, EVERYBODY FREEZES: shots cut on the narration's word timings ======================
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
const ROAD = 0.12, WALK = 0.3, SQY = 0.3;
const TF0 = WT(0, 'freezes') - 0.05, TF = WT(16, 'rang') + 0.2;           // the two freezes on screen: the opening, and Saturday noon
// stop the idle bob: a frozen character does not breathe on camera
function still0(c) { c.body.position.y = 2; c.neck.rotation.z = 0; c.aR.sh.rotation.z = 0.1; c.aL.sh.rotation.z = -0.1; return c; }
const AF = (c, x, z, ry = 0, y = SQY) => still0(A(c, x, z, ry, y));
function oneFoot(c, k = 1) { c.lL.sh.rotation.x = -0.7 * k; c.lL.el.rotation.x = 1.15 * k; c.aR.sh.rotation.z = 0.1 + 1.0 * k; c.aL.sh.rotation.z = -0.1 - 1.0 * k; c.aR.el.rotation.z = 0.15 * k; c.aL.el.rotation.z = -0.15 * k; }
function waveP(c, t, frozen) { const w = frozen ? 0.35 : sin(t * 9) * 0.35; c.aR.sh.rotation.set(-0.2, 0, 2.45 + w * 0.3); c.aR.el.rotation.set(0, 0, 0.35 + w); }
function sneezeP(c) { c.neck.rotation.x = -0.38; c.body.rotation.x = -0.06; c.aR.sh.rotation.set(-1.25, 0, -0.18); c.aR.el.rotation.set(-0.75, 0, 0); c.aL.sh.rotation.set(-1.0, 0, -0.08); c.aL.el.rotation.set(-0.6, 0, 0); face(c, 'sneeze'); }
// the bell: swings for a few seconds from t0 (absolute time)
function ringBell(T, t0) { const u = T - t0; BELL.rotation.z = u > 0 ? sin(u * 5.2) * 0.42 * Math.exp(-u * 0.35) * Math.min(1, u * 6) : 0; }
// Grandma at the bell, holding its rope in her left hand (pull = 0..1 pulls the hand down)
const GX = BX + 1.7, GZ = BZ - 2.5, GRY = PI - 0.5;
function granBell(T, pull = 0, f = 'granny', look = 0.3) { A(gran, GX, GZ, GRY, SQY); still0(gran); gran.aR.sh.rotation.set(-2.2 + pull * 0.4, 0, 0.35); gran.aR.el.rotation.set(-0.5, 0, 0); gran.aL.sh.rotation.set(0, 0, -0.12); face(gran, f); gran.neck.rotation.y = look; gran.root.updateMatrixWorld(true); bellRope(handW(gran, 'aR')); return gran; }
// the people in the square: each walks into a spot and stops dead at tf (absolute time). Spot, heading, speed, phase
const CROWD = [[() => k1, -13, 22.5, 1.1, 1.0, 0.3], [() => k2, 16, 29, PI, 0.9, 1.1], [() => t2, -2, 35.6, PI / 2, 1.1, 0.7], [() => baker, -4.5, 27, PI / 2, 0.8, 0.2], [() => mail, -9, 32, -PI / 2, 0.9, 0.5]];
function crowd(T, tf, o = {}) { const fr = T >= tf, tt = Math.min(T, tf);
  for (const [cf, x, z, ry, v, ph] of CROWD) { const c = cf(); if (o.skip && o.skip.includes(c)) continue; const back = v * Math.min(9, tf - tt); A(c, x - sin(ry) * back, z - cos(ry) * back, ry, SQY); walkP(c, tt + ph, 5, 0.42); c.air = 0; if (fr) still0(c); face(c, fr && c !== baker ? 'flat' : 'smile');
    if (c === baker) { CAKE.visible = true; CAKE.position.set(0, 0.55, 1.75); c.aR.sh.rotation.set(-1.25, 0, 0.12); c.aL.sh.rotation.set(-1.25, 0, -0.12); c.aR.el.rotation.set(-0.5, 0, 0); c.aL.el.rotation.set(-0.5, 0, 0); face(c, 'happy'); }
    if (c === mail) { LETTER.visible = true; c.aL.sh.rotation.set(-1.0, 0, -0.06); c.aL.el.rotation.set(-0.6, 0, 0); } }
  if (!(o.skip && o.skip.includes(t1))) { A(t1, 9.4, 25.4, -PI / 2 + 0.55, SQY); if (fr) still0(t1); waveP(t1, T, fr); face(t1, 'happy'); }
  if (!(o.skip && o.skip.includes(mochi))) { const hop = fr ? 0 : Math.abs(sin(T * 4.2)) * 0.9; A(mochi, 10.5, 33.2, -PI / 2, SQY + hop); if (fr) still0(mochi); oneFoot(mochi, 0.8); face(mochi, fr ? 'flat' : 'happy'); } }
// Milo, Zara and Dash in the square on Saturday
const MX = 3, MZ = 22.2, ZX = 3, ZZ = 17.4, DX = 9.6, DZ = 20.6;
function kids(T, fz, o = {}) { A(milo, MX, MZ, -PI / 2, SQY); A(zara, ZX, ZZ, -PI / 2, SQY); if (fz) { still0(milo); still0(zara); } face(milo, o.mf || (fz ? 'flat' : 'smile')); face(zara, o.zf || (fz ? 'flat' : 'smile'));
  milo.neck.rotation.y = -(o.turn ?? 0); zara.neck.rotation.y = -(o.turn ?? 0) * 0.3; zara.root.rotation.y = -PI / 2 - (o.turn ?? 0) * 0.3; }
// Dash with the sandwich. k: 0 = held at the chest, 1 = at his mouth
function dashSand(x, z, ry, k, f) { A(dash, x, z, ry, SQY); SANDW.visible = true; const b = k >= 0.5;   // two holds, never blended (a cut hides the change): across the chest, or one end in his mouth
  for (const [l, s] of [[dash.aR, 1], [dash.aL, -1]]) { l.sh.rotation.set(b ? -1.1 : -0.75, 0, -s * (b ? 0.15 : -0.34)); l.el.rotation.set(b ? -0.75 : -0.35, 0, 0); }
  SANDW.position.set(0, b ? 2.2 : 1.25, b ? 2.45 : 2.0); SANDW.rotation.set(0, b ? 0 : PI / 2, 0); face(dash, f); return dash; }
// the tortoise on the crossing (x = -8); z decreases toward the lettuce patch
const TXC = -8;
const onRoadY = (z) => (z > 6.5 || z < -6.5) ? WALK : (Math.abs(z) > 6.0 ? 0.45 : ROAD);
function biscuit(z, ph = 0, o = {}) { tortoise(o.x ?? TXC, z, o.ry ?? PI, ph, { y: o.y ?? onRoadY(z), ...o }); }
const day = () => md('day');
function md(name) { mood(name); }
// 0 In this town, when the square bell rings, everybody freezes.
S(0, (t, d) => { day(); shadowHalf = 60; crowd(_T, TF0); push([30, 30, -18, -6, 0, 20, 50], [27, 27, -15, -6, 0, 20, 50], t, d); });
S(0, (t, d) => { day(); ringBell(_T, WT(0, 'rings') - 0.1); push([BX + 1.2, 7.4, BZ - 12, BX, 10.2, BZ, 32], [BX + 1.0, 7.6, BZ - 11, BX, 10.2, BZ, 32], t, d); }, 'bell');
S(0, (t, d) => { day(); shadowHalf = 40; crowd(_T, TF0); ringBell(_T, WT(0, 'rings') - 0.1); push([-19, 11, 35, 3, 2.4, 26, 50], [-18, 10.6, 34.4, 3, 2.4, 26, 50], t, d); }, 'everybody');
// 1 Not slows down. Freezes. Wherever you are, whatever you're doing, you stop. And you stay stopped until it rings again.
S(1, (t, d) => { day(); crowd(_T, TF0); cu(t2, t, d, { dist: 10, yaw: 0.6, push: 0.6, ty: -0.4 }); });
S(1, (t, d) => { day(); crowd(_T, TF0); cu(baker, t, d, { dist: 10.5, yaw: 0.45, push: 0.6, ty: -1.0 }); }, 'Wherever');
S(1, (t, d) => { day(); shadowHalf = 50; crowd(_T, TF0); push([-20, 19, 4, 2, 2, 28, 50], [-18, 18, 6, 2, 2, 28, 50], t, d); }, 'stay');
// 2 Mom froze in the middle of a sneeze once. For twenty minutes.
S(2, (t, d) => { day(); AF(mom, -20, -8.8, 0.25, WALK); sneezeP(mom); cu(mom, t, d, { dist: 8.4, yaw: 0.35, push: 0.6, ty: -0.7 }); });
S(2, (t, d) => { day(); AF(mom, -20, -8.8, 0.25, WALK); sneezeP(mom); cu(mom, t, d, { dist: 6.0, yaw: 0.2, push: 0.3, ty: -0.2 }); }, 'twenty');
// 3 The mailman froze on one foot. He says it is good for his balance.
S(3, (t, d) => { day(); AF(mail, -46.5, -8.4, 0.35, WALK); oneFoot(mail); LETTER.visible = true; face(mail, 'stache'); push([-43, 4.2, 3.5, -46.3, 3.6, -8.4, 44], [-43.5, 4.2, 2.2, -46.3, 3.6, -8.4, 44], t, d); });
// 4 Eleven minutes on one leg. Personal best.
S(4, (t, d) => { day(); A(mail, -46.5, -8.4, 0.35, WALK); oneFoot(mail); mail.aR.sh.rotation.z += sin(t * 5) * 0.12; mail.aL.sh.rotation.z += sin(t * 5 + 1) * 0.12; LETTER.visible = true; face(mail, 'stache'); cu(mail, t, d, { dist: 9.5, yaw: 0.25, push: 0.5, ty: -0.6 }); });
// 5 Sometimes a freeze lasts two minutes. Sometimes forty. And nobody will tell us why.
S(5, (t, d) => { day(); shadowHalf = 50; crowd(_T, -1); still([30, 22, 4, 0, 1, 27, 46]); });
S(5, (t, d) => { day(); shadowHalf = 50; crowd(_T, -1); still([-6, 4.5, 8.5, 6, 4.5, 34, 44]); }, 'Sometimes', 1);
S(5, (t, d) => { day(); A(milo, -24, -8.8, 0.15, WALK); face(milo, 'flat'); spread(milo, 0.45 + 0.25 * ramp(t, 0.1, 0.4)); cu(milo, t, d, { dist: 10.5, push: 0.6, ty: -1.0 }); }, 'nobody');
// 6 I asked Mister Pell.
S(6, (t, d) => { day(); A(t1, -74, -13.4, 0.2, WALK); face(t1, 'smile'); A(milo, -70.6, -9.4, -0.75, WALK); face(milo, 'smile'); push([-69.5, 5.4, 4, -72.4, 4, -11.4, 52], [-70, 5.3, 3, -72.4, 4, -11.4, 52], t, d); });
// 7 The bell rang. So we freeze. That is the why.
S(7, (t, d) => { day(); A(t1, -74, -13.4, 0.2, WALK); face(t1, 'flat'); spread(t1, 0.35 + 0.25 * ramp(t, WT(7, 'why') - LN[7].start, 0.3)); A(milo, -70.6, -9.4, -0.75, WALK); cu(t1, t, d, { dist: 9.5, yaw: 0.05, push: 0.5, ty: -0.6 }); });
// 8 I asked Grandma.
function granKnits(t) { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.9 + sin(t * 10) * 0.1; gran.aL.el.rotation.x = -0.9 - sin(t * 10) * 0.1; face(gran, 'granny'); gran.neck.rotation.x = 0.22; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }
S(8, (t, d) => { md('inday'); granKnits(_T); A(milo, 397.2, 3.6, -PI / 2 - 0.35, 0); face(milo, 'smile'); push([405, 6.8, 12.5, 393.5, 3.8, 2.4, 50], [404.4, 6.7, 11.8, 393.5, 3.8, 2.4, 50], t, d); });
// 9 Some things are worth holding still for, dear.
S(9, (t, d) => { md('inday'); granKnits(_T); gran.neck.rotation.x = 0.05; gran.neck.rotation.y = -0.25; cu(gran, t, d, { dist: 7.2, yaw: 0.35, push: 0.4 }); });
// 10 That's not an answer. So Zara made a plan.
S(10, (t, d) => { md('inday'); granKnits(_T); A(milo, 395.6, 4.4, -PI / 2 - 0.35, 0); face(milo, 'flat'); cu(milo, t, d, { dist: 8.0, yaw: 0.7, push: 0.4, ty: -0.3 }); });
const plan = (t) => { A(zara, -28.8, -8.4, 0.3, WALK); A(milo, -24.3, -8.4, -0.15, WALK); face(milo, 'smile'); };
S(10, (t, d) => { day(); plan(t); face(zara, 'happy'); pointP(zara, -2.6); push([-26.3, 5.4, 5.2, -26.5, 4.4, -8.4, 54], [-26.4, 5.3, 4.2, -26.5, 4.4, -8.4, 54], t, d); }, 'Zara');
// 11 Next freeze, we move our eyes. Just our eyes. Nobody watches eyes.
S(11, (t, d) => { day(); plan(t); pointP(zara, -2.4); const e = (n) => _T >= WT(11, 'eyes', n); face(zara, e(2) ? 'happy' : e(1) ? 'lookR' : e(0) ? 'lookL' : 'smile'); cu(zara, t, d, { dist: 8.0, yaw: 0.2, push: 0.5, ty: -0.2 }); });
// 12 Dash wanted in. Dash always wants in.
S(12, (t, d) => { day(); plan(t); face(zara, 'smile'); const x = -15.2 - 3.8 * eo(Math.min(1, t / 1.3)); A(dash, x, -8.4, -0.35, WALK); if (t < 1.3) walkP(dash, t, 7, 0.5); face(dash, 'cool'); push([-22.6, 5.8, 6.4, -23.4, 4.2, -8.4, 56], [-22.8, 5.7, 5.4, -23.4, 4.2, -8.4, 56], t, d); });
// 13 I'm in! What are we doing?
S(13, (t, d) => { day(); plan(t); A(dash, -19.0, -8.4, -0.35, WALK); armsUpP(dash, 0.85, sin(t * 14) * 0.1); face(dash, 'cool'); cu(dash, t, d, { dist: 11, yaw: -0.1, push: 0.6, ty: 0.2 }); });
// 113 We picked the busiest time of the week.
S(113, (t, d) => { day(); shadowHalf = 60; crowd(_T, TF); kids(_T, false); A(dash, DX - 0.6, DZ - 2.6, PI / 2, SQY); face(dash, 'cool'); push([28, 24, 2, 0, 1, 26, 48], [26, 22, 4, 0, 1, 26, 48], t, d); });
// 14 Saturday, noon. The square was full. Dash had just bought the biggest sandwich in town.
S(14, (t, d) => { day(); shadowHalf = 50; crowd(_T, TF); kids(_T, false); A(dash, DX - 0.4, DZ - 2.6, PI / 2, SQY); face(dash, 'cool'); push([-15, 7, 16, 6, 4, 28, 50], [-14, 6.8, 18, 6, 4, 28, 50], t, d); });
S(14, (t, d) => { day(); crowd(_T, TF, { skip: [k1, t2, mail] }); kids(_T, false); dashSand(DX, DZ, -PI / 2 + 0.25 * (1 - ramp(t, 0.2, 0.8)), 0, 'happy'); cu(dash, t, d, { dist: 10, yaw: 0.95, push: 0.6, ty: -0.9 }); }, 'Dash');
// 15 He opened his mouth as wide as it would go, and took one enormous bite.
S(15, (t, d) => { day(); crowd(_T, TF, { skip: [k1, t2, mail] }); kids(_T, false); dashSand(DX, DZ, -PI / 2, 0, _T >= WT(15, 'opened') ? 'coolshock' : 'cool'); cu(dash, t, d, { dist: 8.0, yaw: 0.95, push: 0.5, ty: -0.7 }); });
S(15, (t, d) => { day(); crowd(_T, TF, { skip: [k1, t2, mail] }); kids(_T, false); dashSand(DX, DZ, -PI / 2, 1, _T >= WT(15, 'bite') - 0.05 ? 'coolfull' : 'coolshock'); cu(dash, t, d, { dist: 6.2, yaw: -0.3, push: 0.4, ty: -0.5, fov: 44 }); }, 'took');
// 16 And the bell rang.
S(16, (t, d) => { day(); ringBell(_T, TF - 0.2); push([BX - 1.2, 7.6, BZ - 10, BX, 10.2, BZ, 34], [BX - 1.0, 7.8, BZ - 9, BX, 10.2, BZ, 34], t, d); });
// 17 Everybody froze. The baker, holding a cake. Mister Pell, halfway through a wave. Dash, with his cheeks full of sandwich.
const sat = (T, o = {}) => { crowd(T, TF, o); kids(T, T >= TF, o); dashSand(DX, DZ, -PI / 2, 1, 'coolfull'); still0(dash); ringBell(T, TF - 0.2); };
S(17, (t, d) => { day(); shadowHalf = 60; sat(_T); push([-17, 21, 2, 3, 2, 25, 50], [-16, 19, 4, 3, 2, 25, 50], t, d); });
S(17, (t, d) => { day(); sat(_T); cu(baker, t, d, { dist: 10, yaw: -0.6, push: 0.5, ty: -0.9 }); }, 'baker');
S(17, (t, d) => { day(); sat(_T); cu(t1, t, d, { dist: 11.5, yaw: 0.25, push: 0.6, ty: 0.3 }); }, 'Mister');
S(17, (t, d) => { day(); sat(_T); cu(dash, t, d, { dist: 8.0, yaw: 0.8, push: 0.5, ty: -0.4 }); }, 'Dash');
// 117 Even Mochi froze. And Mochi has never held still in her whole life.
S(117, (t, d) => { day(); sat(_T); cu(mochi, t, d, { dist: 11, yaw: 0.25, push: 0.6, ty: -1.4 }); });
// 18 I moved my eyes. Left. Right. Nobody noticed.
S(18, (t, d) => { day(); const f = _T >= WT(18, 'Nobody') ? 'flat' : _T >= WT(18, 'Right') ? 'lookR' : _T >= WT(18, 'Left') ? 'lookL' : 'flat'; sat(_T, { mf: f }); cu(milo, t, d, { dist: 6.2, yaw: 0, push: 0.3 }); });
// 19 Now heads. Slowly.
S(19, (t, d) => { day(); sat(_T, { mf: 'lookR', zf: 'lookL' }); cu(zara, t, d, { dist: 6.2, yaw: 0, push: 0.3 }); });
// 20 We turned our heads toward Main Street. Very, very slowly. It took about a week.
const TURN0 = WT(20, 'turned'), TURN = 1.05;
const turnK = (T) => sm(Math.min(1, Math.max(0, (T - TURN0) / 3.4)));
S(20, (t, d) => { day(); sat(_T, { turn: TURN * turnK(_T), mf: 'lookR', zf: 'lookR' }); push([-8.6, 5.6, 19.6, MX, 4.5, 20, 46], [-7.6, 5.5, 19.8, MX, 4.5, 20, 46], t, d); });
S(20, (t, d) => { day(); sat(_T, { turn: TURN * turnK(_T), mf: 'lookR', zf: 'lookR' }); cu(milo, t, d, { dist: 6.0, yaw: -0.5, push: 0.2 }); }, 'week');
// 21 The street was empty. No cars. No bikes. Not one thing was moving.
S(21, (t, d) => { day(); shadowHalf = 50; sat(_T, { turn: TURN }); push([2, 5.8, 15.5, -12, 2.5, -4, 48], [1.5, 5.6, 14, -12, 2.5, -4, 48], t, d); });
S(21, (t, d) => { day(); shadowHalf = 50; still([-40, 3.4, 2.5, 40, 2.6, -1, 42]); }, 'No', 0);
S(21, (t, d) => { day(); shadowHalf = 50; still([30, 3.4, -2, -60, 2.6, 1, 42]); }, 'No', 1);
// 22 Except one.
S(22, (t, d) => { day(); biscuit(4.2, 0); push([TXC + 0.2, 2.2, 42, TXC, 1.0, 0, 26], [TXC + 0.1, 2.0, 36, TXC, 1.0, 0, 22], t, d); });
// 23 Right down the middle of the road, something small and green was walking. One step. A long wait. Another step.
S(23, (t, d) => { day(); const [s, ph] = shuffle(t); biscuit(4.0 - s, ph); push([TXC + 1.0, 1.8, 30, TXC, 1.0, 0, 20], [TXC + 0.8, 1.7, 26, TXC, 1.0, 0, 18], t, d); });
S(23, (t, d) => { day(); const s = ramp(t, 0.1, 0.9) * 0.55 + (_T > WT(23, 'Another') ? ramp(_T, WT(23, 'Another'), 0.9) * 0.55 : 0); const ph = (t > 0.1 && t < 1.0) || (_T > WT(23, 'Another') && _T < WT(23, 'Another') + 0.9) ? ((_T * 1.1) % 1) : 0; biscuit(3.3 - s, ph); still([TXC + 11, 1.4, 3.6, TXC, 1.0, 2.4, 34]); }, 'One');
// 24 It was a tortoise. In a tiny knitted scarf.
S(24, (t, d) => { day(); biscuit(2.2, 0, { look: sin(t * 0.8) * 0.15 }); push([TXC - 1.4, 2.0, -6.5, TXC, 1.3, 2.2, 36], [TXC - 1.1, 1.9, -5.2, TXC, 1.3, 2.2, 36], t, d); });
S(24, (t, d) => { day(); biscuit(2.2, 0); still([TXC - 2.6, 1.6, -6.4, TXC, 1.2, -0.6, 26]); }, 'scarf');
// 25 And at the edge of the road, holding the bell rope, was Grandma.
S(25, (t, d) => { day(); sat(_T, { turn: TURN }); granBell(_T, 0); biscuit(2.0, 0); push([BX + 6, 8.8, BZ - 14, BX, 9.6, BZ, 40], [BX + 6, 6.8, BZ - 14.5, GX - 0.4, 5.0, GZ, 40], t, d); });
S(25, (t, d) => { day(); sat(_T, { turn: TURN }); granBell(_T, 0); biscuit(2.0, 0); cu(gran, t, d, { dist: 9.5, yaw: 0.3, push: 0.6, ty: -0.3 }); }, 'Grandma');
// 26 Come on, Biscuit. Nearly there.
S(26, (t, d) => { day(); sat(_T, { turn: TURN }); granBell(_T, 0, 'granny', 0.3); biscuit(1.8, 0); cu(gran, t, d, { dist: 7.0, yaw: 0.3, push: 0.3, ty: 0 }); });
// 27 Biscuit is Grandma's tortoise. He's ninety-one years old. Twice a day, he crosses Main Street to the lettuce patch.
S(27, (t, d) => { day(); shadowHalf = 50; sat(_T, { turn: TURN }); granBell(_T, 0); const [s, ph] = shuffle(t); biscuit(1.6 - s, ph); push([TXC + 9, 6.5, 13, TXC - 1, 1.5, 2, 44], [TXC + 8, 6.0, 12, TXC - 1, 1.5, 2, 44], t, d); });
S(27, (t, d) => { day(); biscuit(0.6, 0, { look: -0.2 }); cu_t(t, d); }, 'ninety-one');
S(27, (t, d) => { day(); shadowHalf = 50; sat(_T, { turn: TURN }); granBell(_T, 0); biscuit(0.4, 0); push([TXC + 2, 26, 6, TXC - 0.5, 0, -9, 44], [TXC + 2, 24, 5, TXC - 0.5, 0, -9.5, 44], t, d); }, 'Twice');
function cu_t(t, d) { push([TXC + 4.2, 2.3, -9.0, TXC, 1.3, -2.0, 30], [TXC + 3.8, 2.2, -8.2, TXC, 1.3, -2.0, 30], t, d); }
// 28 And he only walks when nothing in the whole town is moving.
S(28, (t, d) => { day(); shadowHalf = 60; sat(_T, { turn: TURN }); granBell(_T, 0); const [s, ph] = shuffle(t); biscuit(0 - s, ph); push([-34, 22, -10, 0, 1, 18, 50], [-32, 21, -8, 0, 1, 18, 50], t, d); });
// 29 He's shy, dear. One wiggle, and he stops for an hour.
S(29, (t, d) => { day(); sat(_T, { turn: TURN }); granBell(_T, 0, 'granny', 0.3); biscuit(-0.8, 0); cu(gran, t, d, { dist: 7.4, yaw: 0.0, push: 0.3 }); });
// 30 So the whole town holds still for him. Every day. Twice. And nobody has ever complained.
S(30, (t, d) => { day(); shadowHalf = 60; sat(_T, { turn: TURN }); granBell(_T, 0); const [s, ph] = shuffle(t); biscuit(-1.2 - s, ph); push([TXC - 1.2, 1.7, -11.4, TXC + 3, 3.5, 20, 46], [TXC - 1.2, 1.9, -10.8, TXC + 3, 3.5, 20, 46], t, d); });
S(30, (t, d) => { day(); sat(_T, { turn: TURN }); cu(t1, t, d, { dist: 11, yaw: 0.0, push: 0.5, ty: 0.3 }); }, 'Every');
S(30, (t, d) => { day(); sat(_T, { turn: TURN }); cu(mail, t, d, { dist: 9.5, yaw: 0.4, push: 0.4, ty: -0.8 }); }, 'nobody');
// 31 Grandma saw me looking. She didn't say a word. She just winked.
S(31, (t, d) => { day(); sat(_T, { turn: TURN }); const k = ramp(t, 0.3, 1.2); granBell(_T, 0, 'granny', 0.3 - 1.3 * k); biscuit(-2.6, 0); push([GX + 7.5, 5.6, GZ + 4.2, GX, 4.7, GZ, 34], [GX + 7.0, 5.5, GZ + 3.8, GX, 4.7, GZ, 32], t, d); });
S(31, (t, d) => { day(); sat(_T, { turn: TURN }); granBell(_T, 0, _T >= WT(31, 'winked') - 0.05 && _T < WT(31, 'winked') + 0.9 ? 'grannywink' : 'granny', -1.0); biscuit(-2.6, 0); cu(gran, t, d, { dist: 7.0, yaw: -1.0, push: 0.3 }); }, 'She', 1);
// 32 So I turned my head back, very slowly, and I held still with everybody else.
S(32, (t, d) => { day(); const k = TURN * (1 - sm(Math.min(1, t / 3.0))); sat(_T, { turn: k, mf: 'happy' }); cu(milo, t, d, { dist: 6.4, yaw: 0.1, push: 0.3 }); });
S(32, (t, d) => { day(); shadowHalf = 60; sat(_T, { mf: 'happy' }); granBell(_T, 0); biscuit(-3.6, 0); push([-17, 21, 2, 3, 2, 25, 50], [-16.4, 20, 3, 3, 2, 25, 50], t, d); }, 'held');
// 33 It took forty minutes. Biscuit took four hundred and twelve steps. I counted every one.
S(33, (t, d) => { day(); const [s, ph] = shuffle(t, 0.7, 1.4); biscuit(-6.8 - s, ph, { ry: PI - 0.25 }); push([TXC - 6, 2.4, -0.5, TXC, 1.0, -9.5, 40], [TXC - 5.4, 2.3, -1.2, TXC, 1.0, -9.5, 40], t, d); });
S(33, (t, d) => { day(); biscuit(-14.8, 0, { x: TXC - 0.6, y: 0.4, ry: PI + 0.2, nod: 0.3 + sin(t * 6) * 0.08 }); push([-7.4, 3.2, -25.0, TXC - 0.6, 1.3, -15.4, 36], [-7.5, 3.0, -24.2, TXC - 0.6, 1.3, -15.4, 36], t, d); }, 'Biscuit');
S(33, (t, d) => { day(); sat(_T, { mf: 'happy' }); cu(milo, t, d, { dist: 6.4, yaw: 0.15, push: 0.3 }); }, 'counted');
// 34 Behind me, a very small voice came out of a very full mouth.
S(34, (t, d) => { day(); sat(_T, { mf: 'happy' }); push([-1.0, 6.6, 27.6, 9.5, 4.4, 23.2, 48], [-0.2, 6.4, 27.3, 9.5, 4.4, 23.2, 48], t, d); });
// 35 Can I chew?
S(35, (t, d) => { day(); sat(_T, { mf: 'happy' }); cu(dash, t, d, { dist: 6.0, yaw: -0.25, push: 0.3, ty: -0.4, fov: 44 }); });
// 36 No.
S(36, (t, d) => { day(); sat(_T, { mf: 'happy' }); face(t1, 'flat'); cu(t1, t, d, { dist: 9.5, yaw: 0.1, push: 0.3, ty: 0.4 }); });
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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mailman: 'stachetalk' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  const frozen = l.id === 35 || l.id === 36; c.neck.rotation.x -= (frozen ? 0.03 : 0.09) * k; const mf = l.id === 35 ? 'coolfullO' : MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (Grandma's living room, the street outside its window) must never show up on the horizon of the town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  donuts.forEach(dn => dn.visible = true); miloSign.visible = true; miloSign.position.copy(MILO_DOOR); inDoor.rotation.y = 0;
  oreset();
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
