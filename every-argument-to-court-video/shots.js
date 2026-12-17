// ====================== EVERY ARGUMENT GOES TO COURT: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(t / d)));
function md(name, flash = 0) { mood(name, flash); if (name === 'court') courtLights.forEach(l => l.intensity = 60); }
const room = () => { md('inday'); SUN1.visible = true; };

// ---------- the court ----------
const JZ = -20.8, JY = 2.2;
// the gavel sits in her right fist; k = 0 resting (head on the desk side), 1 lifted high
// forearms lie flat on the desk; k lifts the gavel arm (0 = resting, 1 = high)
function gavelArm(k = 0) { judge.aR.sh.rotation.set(lerp(-0.77, -1.5, k), 0, 0.1); judge.aR.el.rotation.set(-0.8, 0, 0); GAVEL.visible = true; }
// hits: contact times; the hammer rises for 0.22 s, then falls for 0.1 s
const bangK = (t, hits) => hits.reduce((a, h) => { const u = t - (h - 0.32); if (u < 0 || u > 0.32) return a; return Math.max(a, u < 0.22 ? sm(u / 0.22) : 1 - (u - 0.22) / 0.1); }, 0);
function judgeAt(f = 'smile', k = 0) { A(judge, CX, JZ, 0, JY); face(judge, f); judge.aL.sh.rotation.set(-0.77, 0, -0.1); judge.aL.el.rotation.set(-0.8, 0, 0); gavelArm(k); return judge; }
const LEFTX = CX - 5.5, RIGHTX = CX + 5.5, TZ = -4.6;
const atTable = (c, x, f = 'smile') => { A(c, x, TZ, PI, 0); face(c, f); return c; };
// sitting in the public benches, facing the judge (rows at z 3.0 and 7.6)
function sit(c, x, zs, f = 'smile') { Fl(c, x, 2.88, zs + 0.75, 0, PI, 0); sitP(c, 1.5); face(c, f); c.aR.sh.rotation.set(0, 0, 0.1); c.aL.sh.rotation.set(0, 0, -0.1); return c; }
function granKnits(t, x = 594.5, zs = 3.0, f = 'smile') { sit(gran, x, zs, f); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.78 + sin(t * 10) * 0.02; gran.aL.el.rotation.x = -0.78 - sin(t * 10) * 0.02; gran.neck.rotation.x = 0.22; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }
// who sits where, by phase of the story; skip = characters busy elsewhere in that shot
function gallery(t, skip = [], o = {}) { const S1 = new Set(skip); const put2 = (c, x, zs) => { if (!S1.has(c)) sit(c, x, zs, o.f || 'smile'); };
  if (!S1.has(gran)) { if (o.knit === false) { sit(gran, 594.5, 3.0, o.gf || 'smile'); } else granKnits(t); }
  put2(t1, 590, 3.0); put2(walker, 605.5, 3.0); put2(mail, 610, 3.0); put2(k1, 585.5, 7.6); put2(t2, 594.5, 7.6); put2(painter, 590, 7.6); put2(k2, 605.5, 7.6); put2(dash, 610, 7.6);
  if (!S1.has(walker)) disguise(false, false); }
function cheer(c, t, ph = 0) { armsUpP(c, 1, 0.25 + sin(t * 9 + ph) * 0.15); for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) l.sh.rotation.z = s * (0.04 + sin(t * 9 + ph) * 0.02); face(c, 'happy'); }
const courtWide = (t, d, a = [600, 10.5, 17, 600, 4.6, -16, 52], b = [600, 10, 15.5, 600, 4.6, -16, 52]) => push(a, b, t, d);
const judgeCam = (t, d, o = {}) => cu(judge, t, d, { dist: 8.6, yaw: 0, fov: 38, ty: -0.4, push: 0.6, ...o });
function trial(t, f = {}) { md('court'); NAMECARDS.visible = true; judgeAt(f.j || 'smile', f.k || 0); atTable(milo, LEFTX - 2.3, f.milo || 'smile'); atTable(zara, LEFTX + 2.3, f.zara || 'smile'); atTable(mochi, RIGHTX, f.mochi || 'flat'); MPAPER.visible = true; put(MPAPER, RIGHTX + 1.4, 2.81, -7.4, 0.2); }
const plateOnExhibit = () => put(CRUMBPLATE, CX + 0.2, 2.81, -11.5);

// ---------- town ----------
const CHX = 30;
function walkTo(c, x0, z0, x1, z1, t, d, f = 'smile') { const k = Math.min(1, t / d), x = lerp(x0, x1, k), z = lerp(z0, z1, k); A(c, x, z, Math.atan2(x1 - x0, z1 - z0), 0.3); walkP(c, t, 5, 0.4); face(c, f); return c; }

// ---------- Milo's house ----------
const SHELF = V(SHELFX, 7.71, -6.82);
const kidsAtTable = (mf = 'smile', kf = 'smile', z = -2.6) => { A(milo, TBX - 2.2, z, 0, 0); face(milo, mf); A(mochi, TBX + 2.2, z, 0, 0); face(mochi, kf); };
// Mom (or the judge, at midnight) puts the slice on the top shelf / reaches for it with her right hand
// k: 0 = the plate held out over the shelf's front edge (above her head), 1 = pushed home
function toShelf(c, k = 1) { A(c, SHELFX - 1.6, -4.4, PI, 0); c.root.updateMatrixWorld(true); const F = V(SHELFX - 0.25, 7.86, lerp(-4.6, -5.17, k)); reach(c, c.aL, F); put(SLICE, F.x + 0.25, SHELF.y, F.z - 1.65); }

// 0 In this town, every argument goes to court. Even the small ones.
S(0, (t, d, wt) => { md('day'); push([22, 3.2, 12, 30, 9.5, -20, 50], [24, 3.6, 8, 30, 9.5, -20, 46], t, d); walkTo(t1, 19.5, -9.4, 26, -9.4, t + 1, 6); walkTo(k2, 38, -8.6, 33, -8.6, t + 1.4, 6); });
const marbleKids = (f = 'shock') => { A(k1, CX - 2.35, -9.35, PI, 0); face(k1, f); A(k2, CX + 2.35, -9.35, PI, 0); face(k2, f); put(MARBLE, CX, 2.97, -11.2); };
S(0, (t, d) => { md('court'); judgeAt('flat', bangK(t, [0.55])); marbleKids(); gallery(t, [k1, k2]); push([600, 6.4, -8.6, 600, 6.6, -20.8, 50], [600, 6.5, -9.8, 600, 6.6, -20.8, 46], t, d); }, 'court');
S(0, (t, d) => { md('court'); judgeAt('flat'); marbleKids('flat'); k1.aL.sh.rotation.set(-1.52, 0, -0.06); k2.aR.sh.rotation.set(-1.52, 0, 0.06); gallery(t, [k1, k2]);
  push([604.5, 7.6, -19.8, 600, 3.6, -9.2, 58], [604.2, 7.4, -19.4, 600, 3.6, -9.2, 56], t, d); }, 'Even');
// 1 The courthouse is right next to the bakery, and it is never, ever empty.
S(1, (t, d) => { md('day'); push([4, 6.5, 12, 6, 6.5, -20, 46], [22, 6.5, 12, 30, 7, -20, 46], t, d); walkTo(t2, 22, -9.4, 28, -9.4, t, 5.5); walkTo(mail, 41, -7.6, 35, -7.6, t + 1.2, 6); });
S(1, (t, d) => { md('court'); judgeAt('smile'); gallery(t, [t1], { f: 'happy' }); atTable(t1, LEFTX); atTable(zara, RIGHTX); push([615, 7.5, -3.5, 593, 3.4, 6.5, 54], [614.4, 7.3, -2.8, 593, 3.4, 6.5, 54], t, d); }, 'never');
// 2 Mister Pell sued the mailman over a gate left open.
const case1 = (t, pf = 'flat', mf = 'sad') => { md('court'); judgeAt('flat'); atTable(walker, RIGHTX, pf); disguise(false, false); atTable(mail, LEFTX, mf); gallery(t, [walker, mail]); };
S(2, (t, d) => { case1(t); walker.aR.sh.rotation.set(-1.5, 0.55 * ramp(t, 0.6, 0.3), 0.1); push([612.5, 7.0, -11.5, 597.5, 4.2, -4.6, 54], [612.0, 6.9, -11.0, 597.5, 4.2, -4.6, 54], t, d); });
// 3 It squeaked all night, Your Honor. All night!
S(3, (t, d) => { case1(t, 'shock'); armsUpP(walker, 0.55 + 0.1 * sin(t * 7)); for (const l of [walker.aR, walker.aL]) l.el.rotation.x = -0.6; cu(walker, t, d, { dist: 7.2, yaw: 0.25, ty: 0.2 }); });
S(3, (t, d) => { case1(t, 'shock', 'sad'); mail.neck.rotation.x = 0.2; cu(mail, t, d, { dist: 6.8, yaw: -0.3 }); }, 'All', 1);
// 4 Zara sued Dash for taking too many turns on the swing.
const case2 = (t, zf = 'flat', df = 'smile') => { md('court'); judgeAt('flat'); atTable(zara, RIGHTX, zf); atTable(dash, LEFTX, df); gallery(t, [dash]); };
S(4, (t, d) => { case2(t); zara.root.rotation.y = PI + 0.4 * ramp(t, 0.4, 0.3); zara.aR.sh.rotation.set(-1.5, 0, -0.04); push([612.5, 7.0, -11.5, 597.5, 4.2, -4.6, 54], [612.0, 6.9, -11.0, 597.5, 4.2, -4.6, 54], t, d); });
// 5 Eleven pushes is not a crime.
S(5, (t, d) => { case2(t); dash.neck.rotation.z = 0.1; spreadA(dash, 0.5); cu(dash, t, d, { dist: 6.8, yaw: -0.2 }); });
// 6 The limit is ten, Dash.
S(6, (t, d) => { case2(t, 'flat'); zara.neck.rotation.z = 0.08; cu(zara, t, d, { dist: 6.8, yaw: 0.25, ty: 0.3 }); });
// 106 Grandma once sued the rain. She won.
const rainGran = (t, f = 'smile') => { md('rain'); A(gran, CHX + 1, -9.4, 0.2, 0.3); face(gran, f); gran.aR.sh.rotation.set(-0.35, 0, 0.55); gran.aR.el.rotation.set(-0.7, 0, 0); UMB.visible = true; UMB.rotation.set(1.105, 0, -0.513); };
S(106, (t, d) => { rainGran(t); push([CHX - 5, 4.6, 6, CHX + 1, 5.5, -14, 48], [CHX - 4, 4.6, 4.5, CHX + 1, 5.5, -14, 48], t, d); });
S(106, (t, d) => { rainGran(t, 'happy'); gran.root.rotation.y = 0.2 + sin(t * 5) * 0.08; cu(gran, t, d, { dist: 8.4, yaw: 0.1, ty: 0.9, up: 0.3, fov: 40 }); }, 'She');
// 7 And the judge, every single time, is my mom.
S(7, (t, d) => { md('court'); judgeAt('flat'); gallery(t); push([600, 6.0, -9.0, 600, 7.0, -21, 44], [600, 6.1, -10.4, 600, 7.1, -21, 42], t, d); });
S(7, (t, d) => { md('court'); judgeAt('happy'); gallery(t); judgeCam(t, d, { dist: 7.2 }); }, 'mom');
// 8 Order. Order in my court.
S(8, (t, d, wt) => { md('court'); judgeAt('talk', bangK(t, [wt('Order', 0) + 0.18, wt('Order', 1) + 0.18])); gallery(t); judgeCam(t, d, { dist: 8.8, ty: -0.9, fov: 42 }); });
// 9 Mom says it's fair, because she loves everybody exactly the same. Even the mailman.
S(9, (t, d) => { md('court'); judgeAt('smile'); gallery(t); push([600, 9.4, -1, 600, 6.2, -21, 50], [600, 9.4, -3, 600, 6.2, -21, 48], t, d); });
S(9, (t, d) => { md('court'); judgeAt('smile'); gallery(t); face(mail, 'happy'); mail.aR.sh.rotation.set(-2.6, 0, 0.3 + sin(t * 10) * 0.25); mail.aR.el.rotation.x = -0.2; cu(mail, t, d, { dist: 6.2, yaw: 0.2, ty: 0.3 }); }, 'Even');
// 10 Then, last Sunday, there was one slice of pie left. Cherry. Grandma's recipe. The good kind.
S(10, (t, d) => { room(); put(SLICE, TBX, TBY + 0.01, TBZ - 0.1, 0.4); push([404, 9, 13, 404, 3, -1, 46], [404, 7.5, 9.5, 404, 3, -0.4, 40], t, d); });
S(10, (t, d) => { room(); put(SLICE, TBX, TBY + 0.01, TBZ - 0.1, 0.4); const r = 0.35 * t; push([TBX + 3.4 * sin(r), 4.4, TBZ + 3.4 * cos(r), TBX, 3.2, TBZ - 0.1, 34], [TBX + 3.0 * sin(r), 4.2, TBZ + 3.0 * cos(r), TBX, 3.2, TBZ - 0.1, 34], t, d); }, 'Cherry');
// 11 My little sister Mochi saw it first. I touched it first.
S(11, (t, d) => { room(); put(SLICE, TBX, TBY + 0.01, TBZ - 0.1, 0.4); kidsAtTable('smile', 'happy'); mochi.aR.sh.rotation.set(-1.25 * ramp(t, 0.5, 0.3), 0, 0.1); push([404, 6.6, 11.5, 404, 4, -2, 50], [404, 6.4, 10.5, 404, 4, -2, 50], t, d); });
S(11, (t, d) => { room(); put(SLICE, TBX, TBY + 0.01, TBZ - 0.1, 0.4); kidsAtTable('happy', 'shock'); milo.root.updateMatrixWorld(true); reach(milo, milo.aR, V(TBX - 0.95, TBY + 0.65, TBZ - 1.0 + 0.5 * (1 - ramp(t, 0.1, 0.4)))); push([398.5, 6.2, 6.5, 404, 3.4, -1.5, 46], [399, 6, 5.8, 404, 3.4, -1.5, 46], t, d); }, 'I');
// 12 Mine.   13 Mine!
const tug = (t) => { room(); put(SLICE, TBX, TBY + 0.01, TBZ - 0.1, 0.4); kidsAtTable('flat', 'flat'); milo.root.updateMatrixWorld(true); mochi.root.updateMatrixWorld(true); reach(milo, milo.aR, V(TBX - 0.95, TBY + 0.65, TBZ - 1.0)); reach(mochi, mochi.aL, V(TBX + 0.95, TBY + 0.65, TBZ - 1.0)); };
S(12, (t, d) => { tug(t); cu(mochi, t, d, { dist: 6.4, yaw: -0.35, ty: -0.2 }); });
S(13, (t, d) => { tug(t); cu(milo, t, d, { dist: 6.4, yaw: 0.35, ty: -0.2 }); });
// 14 We were still yelling at bedtime. So Mom put the pie on the top shelf, and said we'd settle it in the morning. In court.
S(14, (t, d) => { md('evening'); lampLight.intensity = 40; curtains(1); put(SLICE, TBX, TBY + 0.01, TBZ - 0.1, 0.4); kidsAtTable('shock', 'shock', -2.9); milo.root.position.x -= 0.4; mochi.root.position.x += 0.4; for (const [c, s] of [[milo, 1], [mochi, -1]]) { c.air = Math.abs(sin(t * 9 + s)) * 0.18; armsUpP(c, 0.55 + 0.06 * sin(t * 8 + s), 0); for (const l of [c.aR, c.aL]) l.el.rotation.x = -0.5; }
  push([404, 6.2, 11, 404, 4.4, -2.6, 48], [404, 6, 9.6, 404, 4.4, -2.6, 46], t, d); });
S(14, (t, d) => { md('evening'); lampLight.intensity = 40; curtains(1); toShelf(mom, sm(t / (d * 0.7))); face(mom, 'flat');
  push([406.2, 6.4, -2.6, 412.8, 6.8, -6.4, 50], [406.6, 6.4, -3.0, 412.8, 6.8, -6.4, 50], t, d); }, 'So');
S(14, (t, d) => { md('evening'); lampLight.intensity = 40; curtains(1); put(SLICE, SHELF.x, SHELF.y, SHELF.z); A(mom, SHELFX - 0.6, -4.6, 0.5, 0); face(mom, 'flat'); mom.aR.sh.rotation.set(-1.5, 0, 0.15); mom.aR.el.rotation.x = -0.1; cu(mom, t, d, { dist: 7.4, yaw: -0.6, ty: 0.1 }); }, 'court');
// 15 But in the morning, the pie was gone. All that was left was a plate of crumbs.
const morningKids = (f = 'shock') => { A(milo, 409.4, -3.2, 0.15, 0); face(milo, f); A(mochi, 413.8, -3.2, -0.15, 0); face(mochi, f); };
S(15, (t, d) => { room(); put(CRUMBPLATE, SHELF.x, SHELF.y, SHELF.z, 0, 0.852); morningKids(); push([411.6, 5.6, 8.6, 411.6, 5.8, -5, 50], [411.6, 5.6, 7.4, 411.6, 5.8, -5, 50], t, d); });
S(15, (t, d) => { room(); put(CRUMBPLATE, SHELF.x, SHELF.y, SHELF.z, 0, 0.852); morningKids(); push([412.6, 9.6, -3.9, SHELF.x, SHELF.y, SHELF.z, 36], [412.7, 9.3, -4.6, SHELF.x, SHELF.y, SHELF.z, 34], t, d); }, 'All');
// 16 He ate it!   17 She ate it!
const accuse = (who) => { room(); put(CRUMBPLATE, SHELF.x, SHELF.y, SHELF.z, 0, 0.852); A(milo, 406.6, -3.8, PI / 2, 0); face(milo, who === milo ? 'talk' : 'shock'); A(mochi, 411.6, -3.8, -PI / 2, 0); face(mochi, who === mochi ? 'shock' : 'flat'); pointP(who, -1.55); };
S(16, (t, d) => { accuse(mochi); mochi.air = Math.abs(sin(t * 10)) * 0.15; cu(mochi, t, d, { dist: 6.6, yaw: 0.55, ty: -0.2 }); });
S(17, (t, d) => { accuse(milo); milo.air = Math.abs(sin(t * 10)) * 0.15; cu(milo, t, d, { dist: 6.6, yaw: -0.55, ty: -0.2 }); });
// 18 So at nine o'clock sharp, it was Milo versus Mochi. The whole town came to watch. Grandma brought her knitting.
S(18, (t, d) => { trial(t); plateOnExhibit(); gallery(t); push([600, 10.4, 17.2, 600, 4.4, -12, 56], [600, 10, 15.6, 600, 4.4, -12, 56], t, d); });
S(18, (t, d) => { trial(t); plateOnExhibit(); gallery(t, [], { f: 'happy' }); push([615, 7.5, -3.5, 593, 3.4, 6.5, 54], [614.4, 7.3, -2.8, 593, 3.4, 6.5, 54], t, d); }, 'whole');
S(18, (t, d) => { trial(t); plateOnExhibit(); gallery(t); cu(gran, t, d, { dist: 6.2, yaw: 0.25, ty: -0.4, up: 0.4 }); }, 'Grandma');
// 19 Zara was my lawyer. Mochi was her own lawyer. She brought a crayon.
S(19, (t, d) => { trial(t, { zara: 'happy' }); plateOnExhibit(); gallery(t); zara.aR.sh.rotation.set(-0.2, 0, 0.1); cu(zara, t, d, { dist: 7, yaw: -0.3, ty: -0.2 }); });
S(19, (t, d) => { trial(t); plateOnExhibit(); gallery(t); cu(mochi, t, d, { dist: 8.2, yaw: 0.35, ty: -0.6, fov: 42 }); }, 'Mochi');
S(19, (t, d) => { trial(t, { mochi: 'happy' }); plateOnExhibit(); gallery(t); CRAYON.visible = true; mochi.aR.sh.rotation.set(-2.0, 0, 0.1); mochi.aR.el.rotation.x = -0.6; cu(mochi, t, d, { dist: 9.6, yaw: 0.2, ty: 0.9, up: 0.6, fov: 44 }); }, 'She');
// 119 Objection!   120 We haven't started yet.   121 Objection anyway.
S(119, (t, d) => { trial(t, { mochi: 'shock' }); plateOnExhibit(); gallery(t); CRAYON.visible = true; mochi.aR.sh.rotation.set(-2.6, 0, 0.12); mochi.aR.el.rotation.x = -0.3; mochi.air = Math.abs(sin(t * 12)) * 0.2; cu(mochi, t, d, { dist: 9.6, yaw: 0.3, ty: 0.9, up: 0.6, fov: 44 }); });
S(120, (t, d) => { trial(t, { j: 'flat' }); plateOnExhibit(); gallery(t); judgeCam(t, d, { dist: 7.4 }); });
S(121, (t, d) => { trial(t, { mochi: 'flat' }); plateOnExhibit(); gallery(t); CRAYON.visible = true; mochi.aR.sh.rotation.set(-2.0, 0, 0.1); mochi.aR.el.rotation.x = -0.6; cu(mochi, t, d, { dist: 8.6, yaw: 0.2, ty: 0.7, up: 0.5, fov: 44 }); });
// 20 The court will now look at Exhibit A.
S(20, (t, d) => { trial(t, { j: 'talk' }); plateOnExhibit(); gallery(t); judge.aL.sh.rotation.set(-1.2, 0, -0.5); judge.aL.el.rotation.x = -0.2; push([600, 10.4, 17.2, 600, 4.6, -14, 54], [600, 10, 15.4, 600, 4.6, -14, 52], t, d); });
// 21 Zara held up the plate. Crumbs. Cherry crumbs.
// Zara holds the plate up over her head, resting on her two fists
function holdPlate(t, k = 1) { const y = lerp(6.25, 6.45, k) + 0.08 * sin(t * 3), z = -9.2; put(CRUMBPLATE, CX, y, z); A(zara, CX, -8.7, PI, 0); face(zara, 'smile'); zara.root.updateMatrixWorld(true); reach(zara, zara.aR, V(CX - 1.6, y - 0.18, z), [0, -0.85, 0], [0.6, -0.7, 0]); reach(zara, zara.aL, V(CX + 1.6, y - 0.18, z), [0, -0.85, 0], [0.6, -0.7, 0]); }
S(21, (t, d) => { md('court'); NAMECARDS.visible = true; judgeAt('flat'); atTable(milo, LEFTX - 2.3); atTable(mochi, RIGHTX, 'flat'); gallery(t); holdPlate(t, sm(t / 0.6)); push([600, 7.2, -16, 600, 4.4, -6, 52], [600, 7, -15, 600, 4.4, -6, 50], t, d); });
S(21, (t, d) => { md('court'); NAMECARDS.visible = true; judgeAt('flat'); atTable(milo, LEFTX - 2.3); atTable(mochi, RIGHTX, 'flat'); gallery(t); holdPlate(t, 1); push([600, 9.4, -13.0, CX, 6.0, -9.2, 36], [600, 9.2, -12.4, CX, 6.0, -9.2, 32], t, d); }, 'Crumbs');
// 22 Your Honor, my client was asleep by eight. He snores. Everybody knows he snores.
S(22, (t, d) => { md('court'); NAMECARDS.visible = true; judgeAt('flat'); atTable(milo, LEFTX - 2.3, 'happy'); atTable(mochi, RIGHTX, 'flat'); gallery(t); plateOnExhibit(); A(zara, CX - 2.8, -9.6, PI - 0.4, 0); face(zara, 'smile'); zara.aR.sh.rotation.set(-1.3, 0, 0.1); cu(zara, t, d, { dist: 7.2, yaw: 0.1, ty: 0.1 }); });
S(22, (t, d) => { md('court'); NAMECARDS.visible = true; judgeAt('flat'); atTable(milo, LEFTX - 2.3, 'happy'); atTable(mochi, RIGHTX, 'flat'); gallery(t, [], { f: 'happy' }); for (const c of [t1, k1, t2, painter, walker, mail, k2]) c.neck.rotation.x = 0.18 * sin(t * 6 + c.o.name.length); plateOnExhibit(); A(zara, CX - 2.8, -9.6, PI - 0.4, 0); face(zara, 'smile');
  push([615, 7.5, -3.5, 593, 3.4, 6.5, 54], [614.4, 7.3, -2.8, 593, 3.4, 6.5, 54], t, d); }, 'Everybody');
// 23 He does, dear. Like a tractor.
S(23, (t, d) => { trial(t, { j: 'flat' }); plateOnExhibit(); gallery(t); cu(gran, t, d, { dist: 6.4, yaw: 0.2, ty: -0.3, up: 0.3 }); });
// 24 Then Mochi called a surprise witness. Dash.
const witness = (f = 'smile') => { A(dash, CX - 13, -15.6, 0.55, 1.0); face(dash, f); };
S(24, (t, d) => { trial(t, { mochi: 'happy' }); plateOnExhibit(); gallery(t); pointP(mochi, -1.45); mochi.aR.sh.rotation.y = -0.9; cu(mochi, t, d, { dist: 7.6, yaw: -0.35, ty: -0.3, fov: 40 }); });
S(24, (t, d) => { trial(t); plateOnExhibit(); gallery(t, [dash]); witness(); push([596.5, 8.4, -8.6, CX - 13, 5.4, -15.6, 46], [596, 8.0, -9.6, CX - 13, 5.4, -15.6, 42], t, d, eo); }, 'Dash');
// 25 At midnight, I looked in their kitchen window. Somebody was reaching for the top shelf. Somebody tall. With long, black sleeves.
S(25, (t, d) => { trial(t); plateOnExhibit(); gallery(t, [dash]); witness('smile'); cu(dash, t, d, { dist: 7.4, yaw: 0, ty: -0.2 }); });
const midnight = () => { md('midnight'); lampLight.intensity = 55; curtains(0); };
S(25, (t, d) => { midnight(); put(SLICE, SHELF.x, SHELF.y, SHELF.z); A(dash, 404.6, -10.6, 0, 0.04); face(dash, 'shock'); dash.neck.rotation.y = sin(t * 1.4) * 0.15; push([404.2, 5.4, 0.5, 404.6, 5.4, -9, 46], [404.3, 5.4, -1, 404.6, 5.4, -9, 46], t, d); }, 'looked');
S(25, (t, d) => { midnight(); toShelf(judge, 1 - 0.5 * sm(t / d)); face(judge, 'flat'); push([410.6, 3.6, 4.2, 413, 6.6, -7, 48], [410.8, 3.6, 3.4, 413, 6.6, -7, 48], t, d); }, 'Somebody');
S(25, (t, d) => { midnight(); toShelf(judge, 0.5 - 0.3 * sm(t / d)); face(judge, 'flat'); push([411.6, 1.6, -0.6, 412.8, 6.8, -6.2, 54], [411.7, 1.6, -1.2, 412.8, 6.8, -6.2, 54], t, d); }, 'Somebody', 1);
S(25, (t, d) => { midnight(); toShelf(judge, 0.2 - 0.2 * sm(t / d)); face(judge, 'flat'); push([415.3, 6.8, -2.6, 413.0, 7.4, -5.0, 42], [415.2, 6.9, -3.0, 413.0, 7.4, -5.0, 40], t, d); }, 'With');
// 26 The whole room went quiet. Even Grandma stopped knitting. Mochi isn't tall. Neither am I.
S(26, (t, d) => { trial(t, { mochi: 'shock', milo: 'shock', zara: 'shock' }); plateOnExhibit(); gallery(t, [dash], { f: 'shock' }); witness('shock'); still([600, 10.4, 17.2, 600, 4.4, -12, 56]); });
S(26, (t, d) => { trial(t); plateOnExhibit(); gallery(t, [dash], { knit: false, gf: 'shock' }); witness('shock'); cu(gran, t, d, { dist: 6.0, yaw: 0.2, ty: -0.3, up: 0.3 }); }, 'Even');
S(26, (t, d) => { trial(t, { mochi: 'shock', milo: 'shock' }); plateOnExhibit(); gallery(t, [dash], { f: 'shock' }); witness('shock'); mochi.neck.rotation.y = -0.55 * ramp(t, 0.05, 0.3); cu(mochi, t, d, { dist: 6.8, yaw: -0.3, ty: -0.2 }); }, 'Mochi');
S(26, (t, d) => { trial(t, { mochi: 'shock', milo: 'shock' }); plateOnExhibit(); gallery(t, [dash], { f: 'shock' }); witness('shock'); mochi.neck.rotation.y = -0.55; milo.neck.rotation.y = 0.55 * ramp(t, 0.05, 0.3); cu(milo, t, d, { dist: 6.8, yaw: 0.3, ty: -0.2 }); }, 'Neither');
// 27 Zara followed the crumbs. Across the floor. Up the steps. All the way to the judge's sleeve.
const trailScene = (t, zx, zz, ry, f = 'smile') => { md('court'); NAMECARDS.visible = true; judgeAt('flat'); atTable(milo, LEFTX - 2.3, 'shock'); atTable(mochi, RIGHTX, 'shock'); gallery(t, [dash], { f: 'shock' }); witness('shock'); put(CRUMBPLATE, CX + 0.2, 2.81, -11.5); TRAIL.visible = true; A(zara, zx, zz, ry, 0); face(zara, f); zara.neck.rotation.x = 0.4; };
S(27, (t, d) => { trailScene(t, CX + 0.2, -9.15, PI - 0.2); push([607.0, 5.6, -13.6, 601.0, 2.4, -9.4, 50], [606.6, 5.4, -13.2, 601.0, 2.4, -9.4, 50], t, d); });
S(27, (t, d) => { const k = sm(t / d); trailScene(t, lerp(CX + 5.0, CX + 8.6, k), lerp(-11.3, -13.75, k), PI - 0.97); walkP(zara, t, 4.5, 0.3); push([CX + 13.5, 2.6, -17.4, CX + 6, 1.4, -12.2, 52], [CX + 13.3, 2.5, -17.2, CX + 6, 1.4, -12.2, 52], t, d); }, 'Across');
S(27, (t, d) => { trailScene(t, CX + 15.0, -14.6, PI - 0.5); push([CX + 9.4, 4.4, -13.2, CX + 12.6, 1.2, -19.6, 50], [CX + 9.8, 4.6, -14.0, CX + 12.2, 1.6, -19.8, 50], t, d); }, 'Up');
S(27, (t, d) => { trailScene(t, CX + 15.0, -14.6, PI - 0.5); const s = wpos(judge.aR.el); push([s.x + 2.6, s.y + 2.4, s.z + 0.2, s.x, s.y - 0.1, s.z + 0.6, 34], [s.x + 2.1, s.y + 2.0, s.z + 0.3, s.x, s.y - 0.1, s.z + 0.6, 32], t, d); SLEEVEC.visible = true; }, 'All');
S(27, (t, d) => { trailScene(t, CX + 15.0, -14.6, PI - 0.5, 'shock'); SLEEVEC.visible = true; face(judge, 'shock'); judgeCam(t, d, { dist: 6.4 }); }, 'sleeve');
// 28 The court... was hungry.
S(28, (t, d) => { trailScene(t, CX + 15.0, -14.6, PI - 0.5, 'shock'); SLEEVEC.visible = true; face(judge, 'sad'); judge.neck.rotation.x = 0.12; judgeCam(t, d, { dist: 6.6, push: 0.5 }); });
// 29 Mom banged her gavel. Three more crumbs fell out.
S(29, (t, d) => { const h = 0.5; trailScene(t, CX + 15.0, -14.6, PI - 0.5, 'shock'); SLEEVEC.visible = true; face(judge, 'flat'); gavelArm(bangK(t, [h])); push([CX + 6.5, 8.4, -11.5, CX + 1.6, 6.0, -19, 42], [CX + 6, 8.2, -12.2, CX + 1.6, 6.0, -19, 40], t, d); });
S(29, (t, d) => { trailScene(t, CX + 15.0, -14.6, PI - 0.5, 'shock'); SLEEVEC.visible = true; face(judge, 'flat'); const s = wpos(judge.aR.el); FALLC.visible = true; const u = Math.min(1, t / 0.55); put(FALLC, s.x, Math.max(4.92, s.y - 0.2 - 3.0 * u * u), s.z + 0.7);
  push([604.6, 7.4, -14.6, 601.6, 5.2, -18.9, 40], [604.4, 7.3, -15.0, 601.6, 5.2, -18.9, 38], t, d); }, 'Three');
// 30 The court finds the court guilty. The court fines itself one pie.
S(30, (t, d, wt) => { trialEnd(t, 'flat', bangK(t, [wt('guilty') + 0.3])); judgeCam(t, d, { dist: 8.4, fov: 40, ty: -0.8 }); });
S(30, (t, d) => { trialEnd(t, 'smile', 0); push([600, 10.4, 17.2, 600, 5, -14, 54], [600, 10, 15.6, 600, 5, -14, 54], t, d); }, 'fines');
function trialEnd(t, jf = 'smile', k = 0, g = {}) { md('court'); NAMECARDS.visible = true; judgeAt(jf, k); SLEEVEC.visible = true; atTable(milo, LEFTX - 2.3, g.milo || 'shock'); atTable(zara, LEFTX + 2.3, g.zara || 'smile'); atTable(mochi, RIGHTX, g.mochi || 'shock'); gallery(t, [], g); MPAPER.visible = true; put(MPAPER, RIGHTX + 1.4, 2.81, -7.4, 0.2); put(CRUMBPLATE, CX + 0.2, 2.81, -11.5); }
// 31 Everybody clapped. Mister Pell cried a little.
S(31, (t, d) => { trialEnd(t, 'happy', 0, { f: 'happy', milo: 'happy', mochi: 'happy' }); for (const [c, ph] of [[k1, 1], [t2, 2], [painter, 3], [mail, 4], [k2, 5], [dash, 6]]) cheer(c, t, ph); push([615, 7.5, -3.5, 593, 3.4, 6.5, 54], [614.4, 7.3, -2.8, 593, 3.4, 6.5, 54], t, d); });
S(31, (t, d) => { trialEnd(t, 'happy', 0, { f: 'happy' }); face(walker, 'sad'); TEARS.visible = true; TEARS.position.y = -0.25 * ((t * 0.8) % 1); cu(walker, t, d, { dist: 5.4, yaw: 0.15, ty: -0.2 }); }, 'Mister');
// 131 Justice. Beautiful, beautiful justice.
S(131, (t, d) => { trialEnd(t, 'happy', 0, { f: 'happy' }); face(walker, 'sad'); TEARS.visible = true; TEARS.position.y = -0.25 * ((t * 0.8) % 1); walker.aR.sh.rotation.set(-1.0, 0, 0.08); walker.aR.el.rotation.x = -0.7; cu(walker, t, d, { dist: 5.2, yaw: -0.1, ty: -0.2 }); });
// 32 That afternoon, Mom baked a brand new cherry pie. She cut it right down the middle. With a ruler.
const newPie = (t, mf = 'happy') => { room(); put(WHOLE, TBX, TBY + 0.01, TBZ - 0.1); A(mom, TBX + 4.4, TBZ + 0.4, -PI / 2, 0); face(mom, mf); kidsAtTable('happy', 'happy'); };
S(32, (t, d) => { newPie(t); push([404, 7.6, 12.5, 404, 3.8, -1, 48], [404, 7.2, 10.8, 404, 3.8, -1, 46], t, d); });
S(32, (t, d) => { newPie(t, 'flat'); RULERH.visible = true; mom.aR.sh.rotation.set(-2.3 * ramp(t, 0.05, 0.35), 0, 0.12); mom.aR.el.rotation.x = -0.4; push([398.6, 7.2, 10.2, 406, 4.6, 0, 50], [399.2, 7.0, 9.4, 406, 4.6, 0, 50], t, d); }, 'She');
S(32, (t, d) => { newPie(t, 'flat'); put(RULER, TBX, TBY + 0.5, TBZ - 0.1, PI / 2); push([406.2, 4.6, 3.4, 404, 3.4, -0.1, 34], [405.8, 4.4, 2.8, 404, 3.4, -0.1, 32], t, d); }, 'With');
// 33 Half for me. Half for Mochi. Exactly the same.   34 Mochi looked at her half. Then she looked at mine.
const halves = (mf = 'happy', kf = 'smile') => { room(); put(HALVES[0], TBX - 1.5, TBY + 0.01, TBZ - 0.2, PI); put(HALVES[1], TBX + 1.5, TBY + 0.01, TBZ - 0.2, 0); A(mom, TBX + 4.4, TBZ + 0.4, -PI / 2, 0); face(mom, 'happy'); kidsAtTable(mf, kf); };
S(33, (t, d) => { halves(); push([404, 7.6, 13.4, 404, 3.8, -1, 52], [404, 7.4, 12.4, 404, 3.8, -1, 52], t, d); });
S(33, (t, d) => { halves(); push([404, 9.8, 7.2, 404, 3.0, 0.2, 50], [404, 9.6, 6.6, 404, 3.0, 0.2, 50], t, d); }, 'Exactly');
S(34, (t, d) => { halves('happy', 'flat'); mochi.neck.rotation.x = 0.4; cu(mochi, t, d, { dist: 6.2, yaw: 0.25, ty: -0.4 }); });
S(34, (t, d) => { halves('happy', 'flat'); mochi.neck.rotation.x = 0.35; mochi.neck.rotation.y = 0.55 * ramp(t, 0.1, 0.4); push([407.5, 4.6, 6, 403.6, 3.6, -1.4, 46], [407.2, 4.5, 5.4, 403.6, 3.6, -1.4, 46], t, d); }, 'Then');
// 35 Your Honor. His half is bigger.
S(35, (t, d) => { halves('shock', 'flat'); mochi.root.rotation.y = 0.63; mochi.root.updateMatrixWorld(true); reach(mochi, mochi.aL, V(403.4, 4.1, 0.3)); cu(mochi, t, d, { dist: 6.8, yaw: -0.65, ty: -0.3, push: 0.4 }); });
// 36 Court is back in session.
S(36, (t, d, wt) => { md('court'); NAMECARDS.visible = true; judgeAt('flat', bangK(t, [wt('session') + 0.35])); atTable(milo, LEFTX - 2.3, 'shock'); atTable(zara, LEFTX + 2.3, 'flat'); atTable(mochi, RIGHTX, 'happy'); gallery(t); MPAPER.visible = true; put(MPAPER, RIGHTX + 1.4, 2.81, -7.4, 0.2); put(HALVES[0], LEFTX, 2.81, -7.3, 0); put(HALVES[1], RIGHTX + 1.4, 2.81, -7.3, PI);
  push([600, 10.2, 15.6, 600, 5.2, -14, 52], [600, 9.6, 11.8, 600, 5.4, -14, 50], t, d); });

shots.sort((a, b) => a.t - b.t); shots[0].t = 0;
function spreadA(c, a = 1.45) { c.aR.sh.rotation.set(0, 0, a); c.aL.sh.rotation.set(0, 0, -a); }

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => walker, mom: () => (cast.includes(judge) ? judge : mom) }, MILO_TALKS = new Set([13, 17]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'shock', mailman: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (the living room, the street outside its window, the courtroom) must never show up on the horizon of the town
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
  drawRopes(); setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
