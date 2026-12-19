// ====================== NEVER LOOK UP: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const clamp01 = (k) => Math.min(1, Math.max(0, k));
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(t / d)));
const ROOMY = 0, PORCH = 1.2, WALK = 0.3;
const down = (c, a = 0.5) => { c.neck.rotation.x = a; };
// a character on the hill: ground height from the dome
const AH = (c, x, z, ry) => A(c, x, z, ry, hillY(x, z));
// walkers on the sidewalk, eyes down
function stroll(c, x0, x1, z, t, d, o = {}) { const k = o.lin ? clamp01(t / d) : clamp01(t / d); const x = lerp(x0, x1, k); A(c, x, z, x1 > x0 ? PI / 2 : -PI / 2, o.y ?? WALK); walkP(c, t + (o.ph || 0), 5, 0.34); down(c, o.down ?? 0.5); face(c, o.face || 'flat'); return x; }
// the four kids on the hilltop, facing the town and the sky over it (+z)
const KID = { milo: [-2.0, 0.4, 0.05], zara: [2.0, -0.6, -0.1], mochi: [-4.6, -1.8, 0.25], dash: [4.8, -2.4, -0.3] };
function kids(o = {}) { const out = []; for (const [n, [dx, dz, ry]] of Object.entries(KID)) { if (o.only && !o.only.includes(n)) continue; const c = { milo, zara, mochi, dash }[n]; AH(c, HX + dx, HZ + dz, ry + (o.ry || 0)); face(c, o.face || 'smile'); if (o.up) c.neck.rotation.x = -o.up; if (o.down) c.neck.rotation.x = o.down; out.push(c); } return out; }
const TELP = [HX + 1.5, HZ + 2.0];                                  // the telescope on the hilltop, pointing up at the sky over the town
const telOnHill = (tilt = 0.55) => telescope(TELP[0], TELP[1], -0.05, tilt);
// the face in the sky, seen from the hill; and seen over a building in town (from the street)
const HILLFACE = (o = {}) => sky({ at: [HX + (o.dx || 0), 250, HZ + 430], size: o.size ?? 1.3, ...o });
const townFace = (bx, o = {}) => sky({ at: [bx + (o.dx || 0), 235, -420], look: [bx, 0, -22], size: o.size ?? 1.25, ...o });
// hands on a target point each (both arms), elbows out
function hands(c, L, R, pole = [0.8, -0.6, -0.1]) { c.root.updateMatrixWorld(true); const sR = wpos(c.aR.sh), sL = wpos(c.aL.sh); const [aA, aB] = sR.distanceTo(R) + sL.distanceTo(L) < sR.distanceTo(L) + sL.distanceTo(R) ? [c.aR, c.aL] : [c.aL, c.aR];
  reach(c, aA, R, [0, -0.85, 0], pole); reach(c, aB, L, [0, -0.85, 0], pole); }
const TZ = (x, y, z) => new THREE.Vector3(x, y, z);

// 0 In this town, nobody looks up at the night sky. Ever.
const streetNight = () => { md('moonless'); hats(true); };
S(0, (t, d) => { streetNight(); stroll(t1, -56, -48, -8.6, t, d); stroll(t2, -24, -31, -8.6, t, d, { ph: 1 }); stroll(k1, -52, -40, 8.6, t, d, { ph: 2, down: 0.45 }); face(k1, 'flat');
  push([-34, 3.4, 9, -50, 4.2, -14, 50], [-35, 3.3, 7.5, -50, 4.4, -14, 50], t, d); });
S(0, (t, d) => { streetNight(); const k = sm(clamp01(t / d)); stroll(t2, -47, -50, -8.6, t, d, { ph: 1 }); push([-41, 4.4, -0.5, -45.6, 5.4, -10.1, 48], [-41.3, 4.4, -1.2, -45.6, 5.5, -10.1, 48], t, d); }, 'sky');
// 1 After dark, everybody walks around with their eyes on the sidewalk.
S(1, (t, d) => { streetNight(); const x = stroll(t2, -52, -48.5, -8.6, t, d, { ph: 1 }); cam([x + 9.5, 3.4, -3.4, x, 3.9, -8.6, 42]); });
S(1, (t, d) => { streetNight(); stroll(t1, -3, 7, -8.6, t, d); stroll(k1, 12, 5, 8.6, t, d, { ph: 2 }); push([-5, 13, 15, 0, 1, 0, 50], [-4.6, 12.6, 14.2, 0, 1, 0, 50], t, d); }, 'eyes');
// 2 Grown-ups wear hats as wide as umbrellas. And every window has its top half painted black.
S(2, (t, d) => { streetNight(); A(t1, -56, -8.6, 0.5, WALK); down(t1, 0.45); face(t1, 'flat'); A(walker, -51.4, -7.9, -0.4, WALK); down(walker, 0.5); face(walker, 'flat'); A(t2, -59.2, -9.4, 0.15, WALK); down(t2, 0.5); face(t2, 'flat');
  push([-54.5, 4.0, 5.0, -55.5, 5.4, -9, 46], [-54.5, 4.0, 4.0, -55.5, 5.4, -9, 46], t, d); });
S(2, (t, d) => { streetNight(); push([-74, 6.5, 5.5, -74, 7, -16, 58], [-74, 6.5, 4.6, -74, 7, -16, 58], t, d); }, 'every');
S(2, (t, d) => { streetNight(); push([-24, 7.4, -9.5, -28.6, 7, -20, 36], [-24, 7.4, -10.5, -28.6, 7, -20, 36], t, d); }, 'painted');
// 3 The mailman does his whole route at night with his chin on his chest.
S(3, (t, d) => { streetNight(); const x = stroll(mail, -32.2, -22, -8.6, t, d, { down: 0.62 }); face(mail, 'smile'); cam([x + 8.5, 3.4, -2.2, x, 3.2, -8.6, 44]); });
S(3, (t, d) => { streetNight(); stroll(mail, -24.5, -22, -8.6, t, d, { down: 0.62 }); face(mail, 'smile'); const h = headP(mail); cam([h.x + 5.4, h.y - 0.8, h.z + 4.6, h.x, h.y - 0.5, h.z, 38]); }, 'chin');
// 4 Evening. Lovely sidewalk tonight.
S(4, (t, d) => { streetNight(); A(mail, -20.8, -8.6, PI / 2 + 0.25, WALK); down(mail, 0.62); face(mail, 'smile'); A(t2, -16.2, -8.6, -PI / 2, WALK); walkP(t2, t, 5, 0.3); down(t2, 0.5); face(t2, 'flat');
  cu(mail, t, d, { dist: 7.4, yaw: 0.35, up: -1.3, ty: -0.55, push: 0.5 }); });
// 5 Nobody ever said why. If you asked, grown-ups just looked at their shoes.
const porchTwo = (t) => { streetNight(); A(milo, -25.9, -17.4, PI / 2 - 0.25, PORCH); face(milo, 'smile'); A(mom, -22.3, -17.1, -PI / 2 + 0.25, PORCH); face(mom, 'flat'); };
S(5, (t, d) => { porchTwo(t); push([-24, 6.6, -2, -24, 5.0, -17.5, 42], [-24, 6.5, -3, -24, 5.0, -17.5, 42], t, d); });
S(5, (t, d, wt) => { porchTwo(t); milo.neck.rotation.x = -0.25; milo.neck.rotation.y = 0.15; const k = ramp(t, wt('shoes') - 0.4, 0.6); down(mom, 0.12 + 0.55 * k); cu(mom, t, d, { dist: 7.2, yaw: 0.9, up: -0.9, ty: -0.4, push: 0.4 }); }, 'asked');
// 6 Then Zara turned ten, and her uncle sent her a telescope.
const zaraYard = (t) => { md('eve'); hats(false); A(zara, -52.2, -12.4, 0.2, 0.16); face(zara, 'happy'); telescope(-48.6, -12.2, 0.3, 0.45, 0); BOW.visible = true; };
S(6, (t, d) => { zaraYard(t); const k = pulse(t, 0.2, 1.4); zara.air = 0.35 * Math.abs(sin(t * 6)) * clamp01(t / 0.3) * (t < 1.6 ? 1 : 0); armsUpP(zara, 0.85); push([-50, 4.6, 1.5, -50.4, 3.8, -12.2, 44], [-50, 4.4, 0, -50.4, 3.8, -12.2, 44], t, d); });
S(6, (t, d) => { zaraYard(t); armsUpP(zara, 0.85); push([-45.2, 4.4, -8.4, -48.5, 3.2, -12.2, 34], [-45.8, 4.3, -9.0, -48.5, 3.2, -12.2, 34], t, d); }, 'telescope');
// 7 Just once. I want to see a real star, just once.
S(7, (t, d) => { zaraYard(t); zara.neck.rotation.x = -0.2; zara.aR.sh.rotation.set(-0.5, 0, 0.1); cu(zara, t, d, { dist: 7.2, yaw: 0.2, push: 0.5 }); });
// 8 Mom said absolutely not. Grandma didn't say anything. She just closed the curtains.
const momRoom = (f = 'flat') => { A(mom, 397.2, 3.6, -PI / 2 + 0.35, ROOMY); face(mom, f); return mom; };
S(8, (t, d) => { md('inside'); momRoom(); A(milo, 391.2, 5.1, PI / 2 - 0.2, ROOMY); face(milo, 'sad'); A(zara, 393.0, 6.8, PI / 2 - 0.5, ROOMY); face(zara, 'sad');
  mom.aR.sh.rotation.set(-1.25, 0, 0.1); mom.aR.el.rotation.x = -0.45 + 0.2 * sin(t * 11); push([395.5, 6.2, 18, 394.6, 4.4, 4.6, 50], [395.5, 6.1, 17, 394.6, 4.4, 4.6, 50], t, d); });
const granCurtains = (k, r = 1) => { curtains(k); A(gran, 404, -4.55, PI, ROOMY); face(gran, 'granny'); gran.root.updateMatrixWorld(true);
  const w = lerp(1.5, 5.7, k), eL = WXC - (6.2 - w), eR = WXC + (6.2 - w); if (r > 0.01) hands(gran, TZ(lerp(402.3, Math.min(Math.max(eL, 401.9), 403.0), r), lerp(1.4, 4.75, r), lerp(-4.9, -6.8, r)), TZ(lerp(405.7, Math.max(Math.min(eR, 406.1), 405.0), r), lerp(1.4, 4.75, r), lerp(-4.9, -6.8, r))); };
S(8, (t, d, wt) => { md('inside'); const k = sm(clamp01((t - (wt('closed') - 0.1)) / 1.1)), r = sm(clamp01((t - (wt('closed') - 0.75)) / 0.6)); granCurtains(k, r); push([404, 6.2, 8.5, 404, 5.4, -6, 46], [404, 6.1, 7.6, 404, 5.4, -6, 46], t, d); }, 'Grandma');
// 9 So that night, Zara and I sneaked up the hill behind my house.
const hillNight = () => { md('hill'); hats(false); };
const climb = (c, z0, z1, x, t, d, ph = 0) => { const z = lerp(z0, z1, clamp01(t / d)); AH(c, x, z, PI); walkP(c, t + ph, 5, 0.34); c.body.rotation.x = 0.12; return z; };
S(9, (t, d) => { hillNight(); climb(zara, HZ + 34, HZ + 24, HX + 1.2, t, d); climb(milo, HZ + 36, HZ + 26, HX - 1.3, t, d, 1); face(milo, 'smile'); face(zara, 'smile');
  push([HX, 16.5, HZ + 13, HX, 9, HZ + 30, 46], [HX, 16.3, HZ + 14, HX, 9, HZ + 29, 46], t, d); });
S(9, (t, d) => { hillNight(); const z = climb(milo, HZ + 24, HZ + 19, HX - 1.3, t, d, 1); climb(zara, HZ + 22, HZ + 17, HX + 1.2, t, d); face(milo, 'smile'); face(zara, 'smile'); milo.neck.rotation.y = -0.3;
  cam([HX - 6, hillY(HX, z) + 5, z - 11, HX, hillY(HX, z) + 2.4, z + 0.5, 48]); }, 'hill');
// 10 Mochi followed us in her pajamas. Dash followed Mochi, because he didn't want to miss anything.
S(10, (t, d) => { hillNight(); const z = climb(mochi, HZ + 30, HZ + 25, HX - 0.4, t, d); face(mochi, 'smile'); cam([HX - 12, hillY(HX, z) + 4.5, z - 9, HX, hillY(HX, z) + 1.8, z, 42]); });
S(10, (t, d) => { hillNight(); climb(mochi, HZ + 25, HZ + 21, HX - 0.4, t, d); const z = climb(dash, HZ + 33, HZ + 27, HX + 0.8, t, d, 2); face(mochi, 'smile'); face(dash, 'shock'); dash.neck.rotation.y = 0.4 * sin(t * 2);
  const y = hillY(HX, z); push([HX + 10, y + 4.2, z - 7, HX + 0.2, y + 2.2, z - 1.2, 46], [HX + 9.5, y + 4.0, z - 6.6, HX + 0.2, y + 2.2, z - 1.2, 46], t, d); }, 'Dash');
// 11 If anything up there has eyes, I'm going home.
S(11, (t, d) => { hillNight(); kids(); telOnHill(); face(dash, 'shock'); dash.neck.rotation.x = -0.25; cu(dash, t, d, { dist: 7.2, yaw: 0.45, push: 0.5 }); });
// 12 Zara set up the telescope. Her hands were shaking.
// an arm raised straight forward by angle a (no twist), elbow slightly bent; its hand point in world space
const armAt = (arm, a, out = 0.12, el = 0.25) => { arm.sh.rotation.set(-a, 0, Math.sign(arm.sh.position.x) * out); arm.el.rotation.set(-el, 0, 0); arm.sh.updateWorldMatrix(true, true); return arm.el.localToWorld(TZ(0, -0.85, 0)); };
// lift the arm until the hand is level with T, then slide the character so the hand lands on T
function handTo(c, arm, T) { let lo = 0, hi = 1.5; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (armAt(arm, m).y < T.y) lo = m; else hi = m; } const h = armAt(arm, (lo + hi) / 2); c.root.position.x += T.x - h.x; c.root.position.z += T.z - h.z; c.root.updateMatrixWorld(true); }
const zaraTel = (shake) => { telOnHill(); TELTUBE.rotation.z = shake * 0.035 * sin(_T * 43); AH(zara, TELP[0] + 1.45, TELP[1] - 3.3, 0); face(zara, 'flat'); if (dash.root.visible) AH(dash, HX + 6.2, HZ - 3.0, -0.3); zara.root.updateMatrixWorld(true); TEL.updateMatrixWorld(true);
  handTo(zara, zara.aL, TZ(0.84, -0.05 + shake * 0.04 * sin(_T * 37), -0.85).applyMatrix4(TELTUBE.matrixWorld)); };
S(12, (t, d) => { hillNight(); kids({ only: ['milo', 'mochi', 'dash'] }); zaraTel(1); push([HX + 9, 16.5, HZ + 9, HX + 1.8, 12.6, HZ - 0.5, 44], [HX + 8.4, 16.2, HZ + 8.4, HX + 1.8, 12.6, HZ - 0.5, 44], t, d); });
S(12, (t, d) => { hillNight(); kids({ only: ['milo', 'mochi', 'dash'] }); zaraTel(1.6); const b = telBody(); still([b.x + 1.2, b.y + 1.8, b.z + 4.4, b.x + 0.2, b.y - 0.1, b.z - 1.0, 40]); }, 'hands');
// 13 You look first. It's your hill.
S(13, (t, d) => { hillNight(); kids({ only: ['milo', 'mochi', 'dash'] }); zaraTel(0.6); zara.neck.rotation.y = -0.3; cu(zara, t, d, { dist: 7.0, yaw: -0.45, push: 0.4 }); });
// 14 So I did. I looked up.
S(14, (t, d) => { hillNight(); kids({ only: ['mochi', 'dash', 'zara'] }); telOnHill(); AH(milo, HX - 2.0, HZ + 0.4, 0.05); face(milo, 'flat'); cu(milo, t, d, { dist: 8.0, yaw: 0.2, push: 0.6 }); });
S(14, (t, d, wt) => { hillNight(); kids({ only: ['mochi', 'dash', 'zara'] }); telOnHill(); AH(milo, HX - 2.0, HZ + 0.4, 0.05); const k = sm(clamp01((t - 0.15) / 0.9)); milo.neck.rotation.x = -0.75 * k; milo.body.rotation.x = -0.06 * k; face(milo, k > 0.6 ? 'shock' : 'flat');
  const h = headP(milo); cam([h.x + 1.2, h.y - 1.6, h.z + 5.4, h.x, h.y + 0.3, h.z, 38]); }, 'looked');
// 15 There were thousands of stars. But they were not where the book said they would be.
const skyUp = (t, d, a = [HX - 2.0, 14.5, HZ + 0.4, HX, 190, HZ + 330, 58], b = [HX - 2.0, 14.5, HZ + 0.4, HX + 6, 196, HZ + 330, 56]) => push(a, b, t, d);
S(15, (t, d) => { hillNight(); HILLFACE({ form: 0, look: [HX, 14, HZ], k: 1 }); skyUp(t, d); });
S(15, (t, d) => { hillNight(); HILLFACE({ form: 0.25 * sm(clamp01(t / d)), look: [HX, 14, HZ], k: 1 }); skyUp(t, d, [HX - 2.0, 14.5, HZ + 0.4, HX + 6, 196, HZ + 330, 56], [HX - 2.0, 14.5, HZ + 0.4, HX + 4, 200, HZ + 330, 54]); }, 'not');
// 16 They were bunched together. Two big round groups, and a long curve underneath.
S(16, (t, d, wt) => { hillNight(); const f = lerp(0.25, 1, sm(clamp01((t - 0.1) / (wt('curve') + 0.6)))); HILLFACE({ form: f, look: [HX, 14, HZ], k: 1 }); still([HX - 2.0, 14.5, HZ + 0.4, HX + 4, 200, HZ + 330, 54]); });
// 17 It was a face. As big as the whole sky.
S(17, (t, d) => { hillNight(); kids({ up: 0.6, face: 'shock' }); telOnHill(); HILLFACE({ size: 1.5, look: [HX, 14, HZ] }); push([HX - 2, 13.6, HZ - 16, HX, 70, HZ + 120, 62], [HX - 2, 13.5, HZ - 17, HX, 72, HZ + 120, 64], t, d); });
S(17, (t, d) => { hillNight(); kids({ up: 0.6, face: 'shock' }); telOnHill(); HILLFACE({ size: 1.9, look: [HX, 14, HZ] }); push([HX + 3, 6, HZ - 52, HX, 60, HZ + 120, 62], [HX + 3, 5.5, HZ - 56, HX, 62, HZ + 120, 64], t, d); }, 'whole');
// 18 Why is the sky smiling?
S(18, (t, d) => { hillNight(); kids({ up: 0.55, face: 'shock' }); telOnHill(); face(mochi, 'shock'); cu(mochi, t, d, { dist: 6.6, yaw: -0.5, up: -0.6, ty: 0.3, push: 0.4 }); });
// 19 And it was turning. Slowly. Like somebody looking for one person in a crowd.
S(19, (t, d) => { hillNight(); const k = clamp01(t / d); HILLFACE({ size: 1.45, look: [HX, 14, HZ], yaw: lerp(0.55, -0.35, k), pupil: [lerp(1, -1, k), -0.5] }); still([HX - 2.0, 14.5, HZ + 0.4, HX + 4, 200, HZ + 330, 56]); });
S(19, (t, d) => { hillNight(); HILLFACE({ size: 1.45, look: [HX, 14, HZ], yaw: -0.35 + 0.15 * sin(t * 1.3), pupil: [sin(t * 2.6) * 0.9, -0.6 + 0.3 * sin(t * 3.7)] }); still([HX - 2.0, 14.5, HZ + 0.4, HX + 4, 200, HZ + 330, 56]); }, 'Like');
// 20 It looked past the school. Past the bakery. Past Mister Pell's house.
const townSweep = (bx, t, d, cx, o = {}) => { md('moonless'); hats(true); const k = clamp01(t / d); townFace(bx, { pupil: [lerp(0.8, -0.8, k), -0.8], yaw: lerp(0.15, -0.15, k) }); starlight(bx + lerp(6, -6, k), 0.5, o.lz ?? -14, 1);
  cam([cx[0], cx[1], cx[2], bx, 44, -80, 60]); };
S(20, (t, d) => townSweep(84, t, d, [80, 2.2, 14]));
S(20, (t, d) => townSweep(6, t, d, [2, 2.2, 13]), 'bakery');
S(20, (t, d) => { townSweep(-74, t, d, [-70, 2.2, 13]); A(walker, -76, -8.6, 0.3, WALK); down(walker, 0.6); face(walker, 'flat'); }, 'Pell');
// 21 Then it turned toward the hill.
S(21, (t, d) => { hillNight(); kids({ up: 0.55, face: 'shock' }); telOnHill(); const k = sm(clamp01(t / d)); HILLFACE({ size: 1.4, look: [HX, 14, HZ], yaw: lerp(-0.7, 0, k), pupil: [lerp(-1, 0, k), lerp(-0.6, -0.2, k)] });
  push([HX - 0.5, 13.5, HZ - 14, HX, 80, HZ + 150, 60], [HX - 0.5, 13.4, HZ - 14.6, HX, 82, HZ + 150, 60], t, d); });
// 121 The light on the hill got brighter. And brighter.
S(121, (t, d) => { hillNight(); kids({ up: 0.5, face: 'shock' }); telOnHill(); const k = sm(clamp01(t / d)); starlight(HX, 12, HZ, lerp(0.3, 1.4, k)); HILLFACE({ size: 1.4, look: [HX, 14, HZ], pupil: [0, -0.2] });
  push([HX + 22, 26, HZ + 26, HX, 11, HZ - 0.5, 40], [HX + 20, 24, HZ + 23, HX, 11, HZ - 0.5, 38], t, d); });
// 22 Is it looking for us?
S(22, (t, d) => { hillNight(); kids({ up: 0.5, face: 'shock' }); telOnHill(); starlight(HX, 12, HZ, 1.4); face(dash, 'shock'); cu(dash, t, d, { dist: 6.8, yaw: 0.5, up: -0.4, ty: 0.25, push: 0.4 }); });
// 23 Then Grandma spoke, right behind us in the dark.
const granHill = (z = HZ - 4.6) => { AH(gran, HX - 0.6, z, 0.1); face(gran, 'granny'); down(gran, 0.42); HATS.gran.visible = true; };
S(23, (t, d) => { hillNight(); kids({ up: 0.5, face: 'shock' }); telOnHill(); starlight(HX, 12, HZ + 1.5, 1.4); granHill(lerp(HZ - 9, HZ - 4.8, sm(clamp01(t / (d * 0.8))))); walkP(gran, t, 4, 0.25 * (1 - clamp01(t / (d * 0.8))));
  push([HX - 2, 19, HZ + 13, HX - 0.8, 13.2, HZ - 4, 50], [HX - 2, 18.6, HZ + 12.2, HX - 0.8, 13.2, HZ - 4, 50], t, d); });
// 24 Look down, Milo. Right now. Don't let it see your eyes.
S(24, (t, d) => { hillNight(); kids({ up: 0.5, face: 'shock' }); telOnHill(); starlight(HX, 12, HZ + 1.5, 1.4); granHill(); face(gran, 'shock'); gran.aR.sh.rotation.set(-0.6, 0, 0.1); gran.aR.el.rotation.x = -0.4; cu(gran, t, d, { dist: 3.5, yaw: -0.3, up: -0.3, ty: -0.5, push: 0.15, fov: 64 }); });
// 25 I looked down at my shoes so fast, I nearly fell over.
S(25, (t, d) => { hillNight(); kids({ up: 0.5, face: 'shock', only: ['zara', 'mochi', 'dash'] }); telOnHill(); starlight(HX, 12, HZ + 1.5, 1.4); granHill(); AH(milo, HX - 2.0, HZ + 0.4, 0.05); face(milo, 'shock');
  const k = ramp(t, 0.05, 0.25); milo.neck.rotation.x = lerp(-0.6, 0.7, k); const w = pulse(t, 0.25, 0.9); milo.body.rotation.z = 0.2 * w; milo.body.rotation.x = 0.12 * w; milo.aR.sh.rotation.set(-0.4 * w, 0, 0.1 + 1.1 * w); milo.aL.sh.rotation.set(-0.3 * w, 0, -0.1 - 0.9 * w);
  cu(milo, t, d, { dist: 8.8, yaw: 0.2, up: -0.6, ty: -0.3, push: 0.4 }); });
S(25, (t, d) => { hillNight(); kids({ down: 0.65, face: 'shock' }); telOnHill(); starlight(HX, 12, HZ + 1.5, 1.4); granHill(); push([HX - 12, 18, HZ + 10, HX - 0.5, 13, HZ - 1, 44], [HX - 11.6, 17.8, HZ + 9.5, HX - 0.5, 13, HZ - 1, 44], t, d); }, 'nearly');
// 26 The starlight on the grass stopped moving. It waited. For a long, long time.
S(26, (t, d, wt) => { hillNight(); kids({ down: 0.65, face: 'flat' }); telOnHill(); granHill(); const ts = wt('stopped') + 0.3, k = sm(clamp01(t / ts)); starlight(lerp(HX + 9, HX - 2.0, k), 12, lerp(HZ + 7, HZ + 0.6, k), 1.4);
  push([HX + 13, 16, HZ + 6, HX + 1, 12.2, HZ + 2, 48], [HX + 12.4, 15.8, HZ + 5.6, HX + 1, 12.2, HZ + 2, 48], t, d); });
S(26, (t, d) => { hillNight(); kids({ down: 0.65, face: 'flat' }); telOnHill(); granHill(); starlight(HX - 2.0, 12, HZ + 0.8, 1.4); push([HX - 1, 14.2, HZ + 11, HX - 0.5, 12.4, HZ - 0.5, 46], [HX - 1, 14.1, HZ + 10.4, HX - 0.5, 12.4, HZ - 0.5, 46], t, d); }, 'waited');
// 126 I could feel it looking. Like cold on the back of my neck.
S(126, (t, d) => { hillNight(); kids({ down: 0.65, face: 'flat' }); telOnHill(); granHill(); starlight(HX - 2.0, 12, HZ + 0.8, 1.5); const h = headP(milo); push([h.x - 1.6, h.y + 3.2, h.z - 4.6, h.x, h.y - 0.4, h.z, 36], [h.x - 1.4, h.y + 2.9, h.z - 4.0, h.x, h.y - 0.4, h.z, 36], t, d); });
// 27 Then, very slowly, it slid away.
S(27, (t, d) => { hillNight(); kids({ down: 0.65, face: 'flat' }); telOnHill(); granHill(); const k = sm(clamp01(t / d)); starlight(lerp(HX - 2.0, HX - 16, k), 12, lerp(HZ + 0.6, HZ + 8, k), 1.4 * (1 - 0.6 * k));
  push([HX + 10, 15.5, HZ + 8, HX - 2, 12, HZ + 1, 44], [HX + 9.5, 15.3, HZ + 7.4, HX - 2, 12, HZ + 1, 44], t, d); });
S(27, (t, d) => { hillNight(); const k = sm(clamp01(t / d)); HILLFACE({ size: 1.4, look: [HX, 14, HZ], yaw: lerp(0, 1.1, k), pupil: [lerp(0, 1, k), -0.3], k: lerp(1, 0.35, k), form: lerp(1, 0.75, k) }); still([HX - 2.0, 14.5, HZ + 0.4, HX + 4, 200, HZ + 330, 56]); }, 'slid');
// 28 Grandma walked us home with her hat pulled low.
const homeWalk = (t, z0, z1, d) => { hillNight(); const k = clamp01(t / d), at = (dz) => lerp(z0, z1, k) + dz; const row = [[gran, -0.6, 0], [milo, -3.0, -2.6], [zara, 2.0, -3.0], [mochi, -2.0, -5.4], [dash, 2.6, -5.8]];
  row.forEach(([c, dx, dz], i) => { AH(c, HX + dx, at(dz), 0); walkP(c, t + i, 4.5, 0.3); down(c, 0.5); face(c, 'flat'); }); face(gran, 'granny'); HATS.gran.visible = true; return lerp(z0, z1, k); };
S(28, (t, d) => { const z = homeWalk(t, HZ + 12, HZ + 17, d); cam([HX + 3, hillY(HX, z + 10) + 4.4, z + 11, HX, hillY(HX, z) + 2.6, z - 2.5, 46]); });
// 29 It has been looking for a very long time. For somebody who looks back.
S(29, (t, d) => { homeWalk(t, HZ + 17, HZ + 20, d); face(gran, 'shock'); cu(gran, t, d, { dist: 6.8, yaw: 0.3, up: -1.2, ty: -0.5, push: 0.3 }); });
// 30 What happens when it finds them?
S(30, (t, d) => { homeWalk(t, HZ + 20, HZ + 22, d); zara.neck.rotation.y = -0.18; cu(zara, t, d, { dist: 6.6, yaw: 0.65, up: -0.6, ty: -0.2, push: 0.3 }); });
// 31 Nobody knows, dear. Nobody ever looked long enough to find out.
S(31, (t, d) => { homeWalk(t, HZ + 22, HZ + 26, d); face(gran, 'sad'); cu(gran, t, d, { dist: 6.4, yaw: 0.15, up: -1.3, ty: -0.5, push: 0.4 }); });
S(31, (t, d) => { const z = homeWalk(t, HZ + 26, HZ + 30, d); push([HX + 1, hillY(HX, z + 14) + 6, z + 16, HX, 30, z - 100, 54], [HX + 1, hillY(HX, z + 14) + 5.8, z + 15, HX, 34, z - 100, 54], t, d); HILLFACE({ at: [HX, 230, HZ - 420], look: [HX, 14, HZ + 30], size: 1.3, k: 0.45, pupil: [0, -0.8] }); }, 'long');
// 32 Zara put her telescope in the attic the very next morning.
const carry = (c) => { c.root.updateMatrixWorld(true); const arm = c.aL, side = Math.sign(arm.sh.position.x), h = armAt(arm, 0.22, 0.16, 0.3), ry = c.root.rotation.y;
  const lat = TZ(side * 0.86, 0, 0).applyQuaternion(c.root.quaternion), fwd = TZ(0, 0, 0.4).applyQuaternion(c.root.quaternion), p = h.clone().add(lat).sub(fwd);
  telescope(p.x, p.z, ry, 0, p.y - 3.0); TEL.children.forEach(o => { if (o !== TELTUBE) o.visible = false; }); TEL.updateMatrixWorld(true); };

S(32, (t, d) => { md('day'); hats(false); const k = clamp01(t / d); A(zara, -50, lerp(-10.2, -14.2, k), PI, lerp(0.16, 0.45, k)); walkP(zara, t, 4.5, 0.28); face(zara, 'flat'); carry(zara); push([-43.5, 5.4, -9.0, -50, 3.2, -13.2, 46], [-43.8, 5.3, -9.6, -50, 3.2, -13.6, 46], t, d); });
// 132 I'm getting a microscope instead.
S(132, (t, d) => { md('day'); A(zara, -50.4, -16.6, 0.35, 1.2); face(zara, 'happy'); carry(zara); cu(zara, t, d, { dist: 7.4, yaw: 0.2, push: 0.4 }); });
// 33 And the next night, I didn't look up. I promise I didn't.
S(33, (t, d) => { streetNight(); stroll(milo, -32, -29, -8.6, t, d, { down: 0.6 }); face(milo, 'flat'); push([-18.5, 4.4, -2.2, -30, 3.0, -8.6, 42], [-18.8, 4.4, -2.5, -29.4, 3.0, -8.6, 42], t, d); });
S(33, (t, d) => { streetNight(); stroll(milo, -29, -27.5, -8.6, t, d, { down: 0.6 }); face(milo, 'flat'); const h = headP(milo); cam([h.x + 5.5, h.y - 0.8, h.z + 4.5, h.x, h.y - 0.4, h.z, 38]); }, 'promise');
// 34 But on my way home, the sidewalk was brighter than it should have been.
S(34, (t, d) => { streetNight(); lowStar(true, sm(clamp01(t / 1.2))); stroll(milo, -27.5, -25.5, -8.6, t, d, { down: 0.6 }); face(milo, 'flat'); push([-17.5, 5.2, -1.2, -27, 2.0, -8.6, 46], [-17.9, 5.1, -1.6, -27, 2.0, -8.6, 46], t, d); });
S(34, (t, d) => { streetNight(); lowStar(true); A(milo, -24, -9.4, 0.5, WALK); down(milo, 0.65); face(milo, 'shock'); push([-19, 7, -0.5, -24, 1.8, -9.4, 44], [-19.4, 6.8, -1.2, -24, 1.8, -9.4, 44], t, d); }, 'brighter');
// 35 There was a new star. Just one. Very low. Right above our roof.
const miloFront = () => { streetNight(); lowStar(true); A(milo, -24, -11.2, PI, 0.12); down(milo, 0.65); face(milo, 'flat'); };
S(35, (t, d) => { miloFront(); push([-23.2, 1.6, -4.5, -24, 18, -26, 56], [-23.2, 1.6, -5.2, -24, 19, -26, 56], t, d); });
S(35, (t, d) => { miloFront(); push([-24, 10, -5, -24, 21, -26, 40], [-24, 10.4, -6, -24, 21.5, -26, 38], t, d); }, 'Right');
// 36 It's still there. Every night. It never twinkles.
S(36, (t, d) => { miloFront(); push([-12, 9, 14, -24, 14, -24, 50], [-13, 8.8, 12.6, -24, 14, -24, 50], t, d); });
S(36, (t, d) => { miloFront(); push([-24, 17, -6, -24, 23, -26, 32], [-24, 17.2, -7, -24, 23, -26, 30], t, d); }, 'never');
// 37 It's just waiting for me to look up.
S(37, (t, d) => { miloFront(); const k = clamp01((t - (d - 1.3)) / 1.0); milo.neck.rotation.x = 0.65 - 0.2 * sm(k); cu(milo, t, d, { dist: 7.4, yaw: 0, up: -1.4, ty: -0.5, push: 1.4, fov: 34 }); });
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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => walker, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'shock', mailman: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (the living room, the street outside its window) must never show up on the horizon of the town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || o.isPoints || skip.has(o) || o === SKYDOME || o === FACE) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; }); H_PELL.sign.visible = false;
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false; TEL.children.forEach(o => { o.visible = true; });
  oreset(); mreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull(); FILL.position.copy(camera.position).add(new THREE.Vector3(0, 1.5, 0));
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); drawSky(); setRain(false, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
