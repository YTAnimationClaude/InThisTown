// ====================== NOBODY TAKES THEIR COSTUME OFF: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth, off = 0) => shots.push({ t: word ? WT(i, word, nth) - 0.05 + off : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const spread = (c, a = 1.45) => { c.aR.sh.rotation.set(0, 0, a); c.aL.sh.rotation.set(0, 0, -a); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const wide = (c, t, d, dist = 12, o = {}) => cu(c, t, d, { dist, fov: 46, ty: -1.2, up: -0.6, ...o });
const big = (c, t, d, o = {}) => cu(c, t, d, { dist: 8.6, ty: 0.35, up: 0.4, ...o });                   // close-up for a head inside a big mask
const PORCH = 1.2, MX = -24, ROAD = 0.13, WALK = 0.3;
const reach = (c, k = 1, a = -1.4) => { for (const l of [c.aR, c.aL]) { l.sh.rotation.set(a * k, 0, 0); l.el.rotation.set(-0.08, 0, 0); } };
const fog = (near, far) => { scene.fog.near = near; scene.fog.far = far; };
const dusk = () => mood('hallow');
const nite = (x, z, i = 60) => { mood('night'); fill(x, 9, z + 9, i); };
// the thing that knocks: Grandma with her sheet off, seen only as a dark shape until she turns around
const SHM = new THREE.MeshBasicMaterial({ color: '#0a0a14' }); let SHADOWED = [];
function shadowy(c) { c.root.traverse(m => { if (m.isMesh && !m.userData.mat0) { m.userData.mat0 = m.material; m.material = SHM; SHADOWED.push(m); } }); }
function unshadow() { SHADOWED.forEach(m => { m.material = m.userData.mat0; m.userData.mat0 = null; }); SHADOWED = []; }
const bare = (c) => { unmask(c); return c; };
function thing(x, z, ry, y, t, walk = true, dark = true) { A(gran, x, z, ry, y); bare(gran); pail(gran); setFace(gran, 'granny'); if (walk) walkP(gran, t, 4.6, 0.32); if (dark) shadowy(gran); return gran; }
// knocking on a door at (dx, dz): a close view of the fist and the door, never the face
function knock(dx, dz, y, t, times, o = {}) { thing(dx + (o.gx ?? 0.9), dz + (o.gz ?? 2.6), PI, y, t, false, o.dark ?? true); let k = 0; for (const tk of times) k = Math.max(k, pulse(t, tk - 0.16, 0.32)); k = Math.min(1, k * 1.25);
  gran.aR.sh.rotation.set(-1.42, 0, 0); gran.aR.el.rotation.set(-1.0 + 0.92 * k, 0, 0);                                    // elbow back, then straight out: the knuckles stop on the door
  // seen from behind her knocking arm: a dark shape against the lit door, the fist landing on it
  const cx = o.cx ?? -2.4, fv = o.fov ?? 44, k2 = sm(t / (o.d ?? 2)), gx = o.gx ?? 0.9; cam(mixv([dx + cx, y + 4.3, dz + 13.8, dx + gx - 0.45, y + 3.7, dz + 0.4, fv], [dx + cx + 0.2, y + 4.3, dz + 12.8, dx + gx - 0.45, y + 3.7, dz + 0.4, fv], k2)); }
const HB = [-50, -19.88], HP = [-74, -19.88], BK = [11, -19.88], TH_ = [56, -21.4];

// 0 In this town, nobody takes their costume off. Ever.
const PARADE = [[painter, 6, -8.5], [k2, 11.5, -9.9], [t2, 17, -8.5], [k1, 22.5, -9.9], [mail, 28, -8.5]];
const parade = (t, v = 1.5) => PARADE.forEach(([c, x], i) => { A(c, x - t * v, -9.2, -PI / 2, WALK); walkP(c, t + i * 0.7, 4.8, 0.34); pail(c); });
S(0, (t, d) => { dusk(); shadowHalf = 40; parade(t); cam(mixv([-9, 7.4, -4.4, 12, 2.8, -9.2, 46], [-8, 7.0, -4.8, 12, 2.8, -9.2, 46], sm(t / d))); });
const HOMEW = [MX + 2.2, -8.6];
const miloHome = (f = 'smile') => { A(milo, HOMEW[0], HOMEW[1], 0, WALK); pface(f); };
S(0, (t, d) => { dusk(); miloHome('smile'); milo.neck.rotation.y = -0.5 * (1 - ramp(t, 0.05, 0.35)); big(milo, t, d, { push: 0.5 }); }, 'Ever');
// 1 You see, it's always Halloween here. Every single day. I've been a pumpkin since I was born.
S(1, (t, d) => { dusk(); shadowHalf = 44; A(k1, -50.4, -17.6, PI, PORCH); pail(k1); A(k2, -47.2, -9.2, PI - 0.4, WALK); pail(k2); cam(mixv([-38, 9.5, 5, -47, 4.2, -15, 50], [-40, 8.2, 3, -47.5, 4.2, -15, 50], sm(t / d))); });
S(1, (t, d) => { dusk(); shadowHalf = 40; A(painter, 16 - t * 1.6, -8.6, -PI / 2, WALK); walkP(painter, t, 4.8, 0.34); pail(painter); cam(mixv([9, 4.6, 2, 6.5, 4.6, -14, 52], [8, 4.4, 1, 6, 4.6, -14, 52], sm(t / d))); }, 'Every');
S(1, (t, d) => { dusk(); miloHome('happy'); spread(milo, 0.5); wide(milo, t, d, 11.5, { yaw: 0.2, ty: -0.9 }); }, "I've");
// 2 My little sister Mochi is a cat. Zara is a witch. And Dash is a robot.
S(2, (t, d) => { dusk(); A(mochi, 8, -2, 0.15, ROAD); pail(mochi); mochi.air = Math.abs(sin(t * 8)) * 0.25; mochi.body.userData.tail.rotation.y = sin(t * 7) * 0.5; mochi.aR.sh.rotation.set(-2.6, 0, 0.3); wide(mochi, t, d, 10.5, { yaw: 0.2 }); });
S(2, (t, d) => { dusk(); A(zara, -6, -2, -0.1, ROAD); pail(zara); zara.aR.sh.rotation.set(0, 0, 0.9); cam(mixv([-4.6, 4.6, 10.6, -6, 5.0, -2, 50], [-4.9, 4.6, 9.6, -6, 5.0, -2, 50], eo(t / d))); }, 'Zara');
const robot = (t, x = 2, z = -2, ry = 0.1) => { A(dash, x, z, ry, ROAD); reach(dash, 1, -1.2 + sin(t * 3) * 0.06); dash.body.position.y = 2; dash.neck.rotation.z = 0; dash.body.rotation.y = sin(t * 2.2) * 0.12; };
S(2, (t, d) => { dusk(); robot(t); wide(dash, t, d, 11, { yaw: 0.25, ty: -0.8 }); }, 'And');
// 3 Beep.
S(3, (t, d) => { dusk(); robot(t); big(dash, t, d, { dist: 7.6, ty: 0.25, yaw: 0.2 }); });
// 4 The mailman is a mummy. Nobody knows what he is saying.
const mummy = (t, x) => { A(mail, x, -1.5, -PI / 2, ROAD); walkP(mail, t, 3.6, 0.22); reach(mail, 1, -1.35); mail.body.rotation.z = sin(t * 3.6) * 0.05; };
S(4, (t, d) => { dusk(); const x = -30 - t * 1.2; mummy(t, x); cam([x - 10.5, 4.4, 3.0, x - 0.6, 3.5, -1.6, 48]); });
const mummyTalk = (t) => { A(mail, -36, -1.5, 0.1, ROAD); mail.aR.sh.rotation.set(-1.0 + sin(t * 9) * 0.25, 0, 0.3); mail.aL.sh.rotation.set(-0.5 - sin(t * 9) * 0.2, 0, -0.3); };
S(4, (t, d) => { dusk(); mummyTalk(t); wide(mail, t, d, 10.5, { yaw: 0.2 }); }, 'Nobody');
// 5 Mmmf. Mmf mmf.
S(5, (t, d) => { dusk(); mummyTalk(t); mail.neck.rotation.z = sin(t * 13) * 0.08; cu(mail, t, d, { dist: 7.6, yaw: 0.2, ty: -0.25 }); });
// ---------- Milo's house, inside ----------
function sitIn(c, t) { Fl(c, 389.6, 2.88, 2.42, 0, 0, 0); sitP(c, 1.5); c.aR.sh.rotation.set(-0.5, 0, 0.1); c.aL.sh.rotation.set(-0.5, 0, -0.1); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.8; }
const ASK = [394.8, 4.4, -1.2];
const ghostHome = (t) => { sitIn(gran, t); gran.neck.rotation.z = sin(t * 1.4) * 0.05; };
// 6 And Grandma is a ghost. I have never seen her face. She has never seen mine. Nobody has seen anybody's.
S(6, (t, d) => { mood('inside'); ghostHome(t); cam(mixv([392.6, 5.4, 12.6, 389.9, 3.9, 2.4, 46], [392.2, 5.2, 11.6, 389.9, 3.9, 2.4, 46], sm(t / d))); });
S(6, (t, d) => { mood('inside'); ghostHome(t); big(gran, t, d, { yaw: 0.3, dist: 8.2 }); }, 'I');
S(6, (t, d) => { mood('inside'); ghostHome(t); A(milo, ASK[0], ASK[1], ASK[2], 0); pface('flat'); big(milo, t, d, { yaw: 0.05, dist: 8.2 }); }, 'She');
const STARE = [[painter, 9, -7.9, -1.1], [k2, 14.5, -9.6, -0.9], [t2, 20.5, -7.9, -1.3], [k1, 26, -9.6, -1.0]];
S(6, (t, d) => { dusk(); shadowHalf = 40; STARE.forEach(([c, x, z, ry], i) => { A(c, x, z, ry, WALK); pail(c); c.neck.rotation.y = 0.25 + sin(t * 1.2 + i) * 0.1; }); cam(mixv([-3.0, 6.3, -3.0, 15, 3.0, -8.7, 46], [-2.2, 6.0, -3.4, 15, 3.0, -8.7, 46], sm(t / d))); }, 'Nobody');
// 7 That's the one rule. You never, ever show your real face.
const NOTE = [74, -8.4];
S(7, (t, d) => { dusk(); A(milo, NOTE[0] - 2.7, NOTE[1] - 0.2, PI - 0.3, WALK); milo.neck.rotation.x = -0.3; cam(mixv([74.5, 5.4, 1.6, 73.7, 6.5, -12.4, 44], [74.4, 5.6, 0.2, 73.7, 6.7, -12.4, 44], sm(t / d))); });
S(7, (t, d) => { dusk(); A(milo, NOTE[0] - 2.7, NOTE[1] - 0.2, 0.1, WALK); pface('flat'); big(milo, t, d, { yaw: 0.1, push: 0.6 }); }, 'real', 0, -0.1);
// 107 I don't even know what I look like. There are no mirrors in this town.
const atMirror = (ry = PI) => { A(milo, 398.4, -2.0, ry, 0); };
S(107, (t, d) => { mood('inside'); atMirror(PI + 0.35); milo.neck.rotation.z = sin(t * 2.2) * 0.12; cam(mixv([396.0, 5.6, 8.0, 397.4, 3.3, -7.4, 48], [396.2, 5.4, 7.0, 397.4, 3.3, -7.4, 48], sm(t / d))); });
S(107, (t, d) => { mood('inside'); atMirror(PI + 0.35); cam(mixv([396.5, 3.5, -3.2, 396.7, 3.05, -7.4, 50], [396.6, 3.4, -3.9, 396.7, 3.05, -7.4, 50], eo(t / d))); }, 'There');
// 8 The rest is pretty great. We have candy for breakfast.
const TB = [403, 3.225, 1.3];
const breakfast = (t) => { BOWLS[0].visible = BOWLS[1].visible = true; BOWLS[0].position.set(401.4, TB[1], 1.3); BOWLS[1].position.set(404.6, TB[1], 1.3); A(milo, 400.4, -1.6, 0.1, 0); pface('happy'); milo.aR.sh.rotation.set(-0.9, 0, 0); A(mochi, 404.9, -1.6, -0.1, 0); mochi.aL.sh.rotation.set(-0.9, 0, 0); mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5; };
S(8, (t, d) => { mood('inside'); atMirror(0.1); pface('happy'); spread(milo, 0.5); big(milo, t, d, { yaw: 0.2 }); });
S(8, (t, d) => { mood('inside'); breakfast(t); cam(mixv([403.6, 6.0, 12.6, 402.8, 3.7, 0.6, 50], [403.4, 5.6, 11.4, 402.8, 3.7, 0.6, 50], sm(t / d))); }, 'We');
// 9 No vegetables until you finish your candy.
S(9, (t, d) => { mood('inside'); breakfast(t); A(mom, 409.6, 2.4, -PI / 2 + 0.75, 0); mom.aR.sh.rotation.set(-1.25, 0, 0.1); cu(mom, t, d, { dist: 7.8, yaw: 0.3, ty: -0.2 }); });
// 10 And every night, the whole town goes trick or treating.
S(10, (t, d) => { nite(-50, -14); shadowHalf = 44; porch(-50); A(k1, -51.2, -17.6, PI, PORCH); pail(k1); k1.air = Math.abs(sin(t * 7)) * 0.2; A(t2, -45.6, -8.6, PI - 0.3, WALK); pail(t2); A(painter, -55.4, -8.9, PI + 0.3, WALK); pail(painter); A(k2, -50.4, -12.6, PI, 0.2); pail(k2); cam(mixv([-45.5, 8.6, 3.5, -50.2, 3.6, -14.5, 50], [-46.5, 7.6, 1.5, -50.2, 3.8, -14.5, 50], sm(t / d))); });
// 11 Then, last week, something new started knocking on doors.
S(11, (t, d) => { nite(-66, -9, 30); fog(6, 46); thing(-60 - t * 1.4, -8.9, -PI / 2, WALK, t); cam(mixv([-43, 4.6, -6.6, -62, 3.6, -9.4, 44], [-44.5, 4.4, -6.8, -62, 3.6, -9.4, 44], sm(t / d))); });
S(11, (t, d, W) => { nite(-74, -17, 30); porch(-74, 32); knock(HP[0], HP[1], PORCH, t, [0.3, 0.72, 1.14], { d, gz: 2.28 }); }, 'knocking');
// 12 Mister Pell saw it first. He said it had no costume at all. Just a face.
const pellPorch = (t, k = 1) => { A(t1, HP[0] - 0.3, -13.4, 0, 0.2); spread(t1, 1.1 + sin(t * 24) * 0.12 * k); t1.air = Math.abs(sin(t * 11)) * 0.45 * k; };
S(12, (t, d) => { nite(-74, -14); porch(-74); pellPorch(t); cam(mixv([-71.6, 4.8, -2.4, -74.3, 4.6, -13.4, 48], [-72.0, 4.8, -3.6, -74.3, 4.6, -13.4, 48], eo(t / d))); });
const pellTells = (t, withMilo = true) => { A(t1, -74.6, -13.6, 0.1, 0.2); t1.aR.sh.rotation.set(-1.0 + sin(t * 10) * 0.35, 0, 0.4); t1.aL.sh.rotation.set(-1.0 - sin(t * 10) * 0.35, 0, -0.4); if (withMilo) { A(milo, -72.4, -8.5, PI + 0.1, WALK); pface('shock'); } };
S(12, (t, d) => { nite(-74, -10); pellTells(t); cam(mixv([-73.9, 6.0, -1.2, -74.0, 4.6, -12.6, 46], [-73.7, 5.8, -2.0, -74.0, 4.6, -12.6, 46], sm(t / d))); }, 'He');
S(12, (t, d) => { nite(-74, -10); pellTells(t, false); cu(t1, t, d, { dist: 8.4, yaw: 0.3, ty: -0.2, up: 0.2 }); }, 'Just');
// 13 It had a nose!
S(13, (t, d) => { nite(-74, -10); pellTells(t, false); spread(t1, 1.0 + sin(t * 26) * 0.15); cu(t1, t, d, { dist: 7.4, yaw: 0.15, ty: -0.25, push: 1.2 }); });
// 14 Dash saw it on Tuesday.
const dashSaw = (t, held = 0) => { A(dash, 33, -2, 0.1, ROAD); dash.body.position.y = 2; dash.neck.rotation.z = 0; if (held) { dash.aR.sh.rotation.set(-2.7 * held, 0, 0.3 * held); dash.aR.el.updateWorldMatrix(true, false); const p = dash.aR.el.localToWorld(new THREE.Vector3(0, -2.3, 0)); DRAW.visible = held > 0.3; DRAW.position.copy(p); DRAW.rotation.set(0, 0.1, 0); } };
S(14, (t, d) => { nite(33, -2); dashSaw(t); dash.body.rotation.z = sin(t * 30) * 0.02; wide(dash, t, d, 11, { yaw: 0.2, ty: -0.8 }); });
// 15 It smiled at me. With teeth.
S(15, (t, d) => { nite(33, -2, 80); dashSaw(t, ramp(t, 0, 0.25)); const p = DRAW.position; cam(mixv([p.x + 1.0, p.y - 0.6, p.z + 8.2, p.x + 0.1, p.y - 0.9, p.z, 40], [p.x + 0.8, p.y - 0.5, p.z + 7.2, p.x + 0.1, p.y - 0.8, p.z, 40], eo(t / d))); });
// 16 Zara said faces aren't real.
const zaraSays = (t) => { A(zara, 24, -2, -0.1, ROAD); zara.aR.sh.rotation.set(0, 0, 0.9 + sin(t * 5) * 0.1); };
S(16, (t, d) => { nite(24, -2); zaraSays(t); cam(mixv([25.6, 4.6, 10.4, 24, 5.0, -2, 50], [25.2, 4.6, 9.4, 24, 5.0, -2, 50], eo(t / d))); });
// 17 Has anybody ever seen one? Exactly.
S(17, (t, d) => { nite(24, -2); zaraSays(t); cu(zara, t, d, { dist: 8.6, yaw: 0.15, ty: 0.5, up: 0.5 }); });
S(17, (t, d) => { nite(24, -2); zaraSays(t); zara.neck.rotation.z = -0.12; cu(zara, t, d, { dist: 6.6, yaw: -0.1, ty: 0.1, up: 0.2, push: 0.5 }); }, 'Exactly');
// 18 But it kept coming. Every night. One door after another.
S(18, (t, d) => { nite(-30, -9, 30); fog(6, 44); thing(-22 - t * 1.4, -8.9, -PI / 2, WALK, t); cam(mixv([-11, 4.8, -5.4, -25, 3.6, -9.4, 44], [-12.5, 4.6, -5.6, -25, 3.6, -9.4, 44], sm(t / d))); });
S(18, (t, d) => { nite(-50, -17, 30); porch(-50, 32); knock(HB[0], HB[1], PORCH, t, [0.22, 0.58], { d, gz: 2.28 }); }, 'Every');
S(18, (t, d) => { nite(11, -17, 30); fill(11, 6, -15.5, 24, '#ffc27a'); knock(BK[0], BK[1] + 0.25, 0, t, [0.22, 0.58, 0.94], { d, gz: 2.04 }); }, 'One');
// 19 So we made a plan. We'd wait up for it, on the spookiest night of the year. Which, here, is every night.
const HUD = [38, 2.0];
S(19, (t, d) => { nite(HUD[0], HUD[1], 90); const k = 0.25 + sin(t * 2) * 0.03; A(milo, HUD[0], HUD[1] + 3.1, PI, ROAD); A(zara, HUD[0] - 2.9, HUD[1] - 1.7, 1.05, ROAD); A(dash, HUD[0] + 2.9, HUD[1] - 1.7, -1.05, ROAD); for (const c of [milo, zara, dash]) c.neck.rotation.x = k; dash.body.position.y = 2; cam(mixv([HUD[0] + 0.5, 19, HUD[1] + 10.5, HUD[0], 3.2, HUD[1] + 0.6, 42], [HUD[0] + 0.5, 17.5, HUD[1] + 9.5, HUD[0], 3.2, HUD[1] + 0.6, 42], sm(t / d))); });
const KIDS = [[zara, HEDGE.x - 4.4], [milo, HEDGE.x], [dash, HEDGE.x + 4.4]];
const hiding = (t) => { KIDS.forEach(([c, x]) => { A(c, x, HEDGE.z + 2.3, PI, 0); }); dash.body.position.y = 2; pface('smile'); fill(HEDGE.x, 7, HEDGE.z - 5, 60, '#bcd0ff'); };
const hedgeCam = (t, d) => cam(mixv([HEDGE.x - 6.0, 5.6, -1.6, HEDGE.x + 0.4, 4.2, HEDGE.z + 2.0, 54], [HEDGE.x - 5.4, 5.4, -1.0, HEDGE.x + 0.4, 4.2, HEDGE.z + 2.0, 54], sm(t / d)));
S(19, (t, d) => { nite(HEDGE.x, 2, 90); hiding(t); hedgeCam(t, d); }, "We'd");
S(19, (t, d) => { nite(HEDGE.x, 2, 90); hiding(t); pface('flat'); big(milo, t, d, { yaw: -0.25, dist: 8.2, ty: 0.5 }); }, 'Which');
// 119 Zara brought a net. Dash brought a flashlight. I brought candy, in case it was hungry.
S(119, (t, d) => { nite(HEDGE.x, 2, 90); hiding(t); const k = 1; zara.aR.sh.rotation.set(-1.62 * k, 0, 0.08); zara.aR.sh.rotation.z += sin(t * 5) * 0.05; NET.visible = true; NET.rotation.z = -0.75; cam(mixv([HEDGE.x - 5.6, 5.6, -1.4, HEDGE.x - 3.9, 6.0, HEDGE.z + 1.0, 54], [HEDGE.x - 5.4, 5.6, -0.6, HEDGE.x - 3.9, 6.2, HEDGE.z + 1.0, 54], eo(t / d))); });
S(119, (t, d) => { nite(HEDGE.x, 2, 90); hiding(t); const k = 1; dash.aL.sh.rotation.set(-2.5 + sin(t * 4) * 0.12, 0, -0.3); dash.aL.el.rotation.set(0, 0, 0); TORCH.visible = true; cam(mixv([HEDGE.x + 3.4, 5.2, -0.4, HEDGE.x + 5.2, 6.6, HEDGE.z + 2, 56], [HEDGE.x + 3.6, 5.2, 0.4, HEDGE.x + 5.2, 6.8, HEDGE.z + 2, 56], eo(t / d))); }, 'Dash');
S(119, (t, d) => { nite(HEDGE.x, 2, 90); hiding(t); const k = 1; milo.aR.sh.rotation.set(-1.7 * k, 0, 0.1); LOLLY.visible = true; pface('happy'); cam(mixv([HEDGE.x - 2.0, 5.6, 0.6, HEDGE.x - 0.6, 5.4, HEDGE.z + 2, 46], [HEDGE.x - 1.8, 5.6, 1.4, HEDGE.x - 0.6, 5.4, HEDGE.z + 2, 46], eo(t / d))); }, 'I');
// 20 At midnight, we heard it. Knock. Knock. Knock.
S(20, (t, d) => { nite(HEDGE.x, 2, 80); hiding(t); pface('shock'); KIDS.forEach(([c], i) => { c.neck.rotation.y = -0.35 * ramp(t, 0.5 + i * 0.12, 0.3); }); hedgeCam(t, d); });
S(20, (t, d, W) => { nite(56, -18, 30); fill(56, 6.5, -17.5, 24, '#ffc27a'); knock(TH_[0], TH_[1] + 0.3, 0.6, t, [W('Knock', 0) + 0.1, W('Knock', 1) + 0.1, W('Knock', 2) + 0.1], { d, cx: -2.6, gz: 1.92, gx: 0 }); }, 'Knock');
// 21 We followed it through the fog. Past the pumpkin patch. Past the bakery. All the way to my own front door.
const follow = (t, x0, lead = 15) => { const x = x0 - t * 1.5; [[milo, 0, -9.3], [zara, 4.6, -9.3], [dash, 9.2, -9.3]].forEach(([c, dx, z], i) => { A(c, x + dx, z, -PI / 2, WALK); walkP(c, t + i * 0.8, 4.2, 0.2); c.neck.rotation.x = 0.12; }); dash.body.position.y = 2; pface('flat'); thing(x - lead, -9.3, -PI / 2, WALK, t); return x; };
S(21, (t, d) => { nite(28, -4, 70); fog(8, 40); const x = follow(t, 26); cam(mixv([x + 20, 7.6, -3.6, x + 1, 3.4, -9.4, 46], [x + 19, 7.2, -3.8, x + 1, 3.4, -9.4, 46], sm(t / d))); });
S(21, (t, d) => { nite(16, 6, 70); fog(14, 64); shadowHalf = 44; follow(t, 26, 14); cam(mixv([PATCH.x + 2, 2.6, PATCH.z + 7.5, PATCH.x - 1, 3.0, -8.6, 52], [PATCH.x + 1, 2.8, PATCH.z + 6.5, PATCH.x - 1, 3.0, -8.6, 52], sm(t / d))); }, 'Past', 0);
S(21, (t, d) => { nite(8, -6, 70); fog(8, 44); const x = follow(t, 22, 13); cam(mixv([-4, 4.8, -2.4, 9.5, 4.2, -11, 52], [-3, 4.6, -2.8, 9.5, 4.2, -11, 52], sm(t / d))); }, 'Past', 1);
const GP = [MX + 0.9, -17.4];                                                                    // where it stands at Milo's door
const gate = (f = 'shock') => { A(milo, MX + 0.2, -8.6, PI, WALK); pface(f); };
S(21, (t, d) => { nite(MX, -12, 50); fog(10, 60); gate('flat'); const k = sm(t / (d - 0.2)); thing(lerp(MX - 2.4, GP[0], k), GP[1], k < 1 ? PI / 2 : PI, PORCH, t, k < 1); cam(mixv([MX + 5.4, 6.6, -0.6, MX - 0.2, 4.4, -17.4, 48], [MX + 4.8, 6.2, -1.8, MX - 0.2, 4.4, -17.4, 48], sm(t / d))); }, 'All');
// 22 It turned around. And there it was. Two eyes. A nose. And a great big smile.
const SACKP = [MX + 6.6, 0, -13.4];
const revealed = (t, f = 'granny', ry = 0) => { A(gran, GP[0], GP[1], ry, PORCH); bare(gran); pail(gran); setFace(gran, f); porch(MX, 55); SACK.visible = true; SACK.position.set(...SACKP); SACK.scale.setScalar(1.25); };
S(22, (t, d) => { nite(MX, -12, 40); gate(); const k = sm((t - 0.15) / 0.75); revealed(t, 'granny', PI * (1 - k)); porch(MX, 55 * k); if (k < 0.5) shadowy(gran); cam(mixv([MX + 2.2, 5.6, -8.4, MX + 0.8, 4.8, -18, 44], [MX + 2.0, 5.5, -9.0, MX + 0.8, 4.8, -18, 44], sm(t / d))); });
S(22, (t, d) => { nite(MX, -12, 40); gate(); revealed(t); cu(gran, t, d, { dist: 7.8, yaw: 0.2, ty: -0.3, push: 0.4 }); }, 'And', 0, 0.45);
S(22, (t, d) => { nite(MX, -12, 40); revealed(t); cu(gran, t, d, { dist: 4.4, yaw: 0.12, ty: 0.3, up: 0.3, fov: 24, push: 0.2 }); }, 'Two');
S(22, (t, d) => { nite(MX, -12, 40); revealed(t); cu(gran, t, d, { dist: 4.4, yaw: 0.45, ty: -0.08, up: -0.05, tz: 0.8, fov: 22, push: 0.2 }); }, 'A', 0);
S(22, (t, d) => { nite(MX, -12, 40); revealed(t, 'grannyjoy'); cu(gran, t, d, { dist: 4.2, yaw: 0.1, ty: -0.3, up: -0.25, fov: 26, push: -2.6 }); }, 'And', 1);
// 23 Beep! Beep! Beep!
const TRIO = [[zara, MX - 4.3], [milo, MX + 0.2], [dash, MX + 4.7]];
const trio = (t) => { TRIO.forEach(([c, x]) => A(c, x, -8.6, PI, WALK)); dash.body.position.y = 2; pface('shock'); };
S(23, (t, d) => { nite(MX + 4, -6, 60); fill(MX + 6, 7, -13, 90, '#ffd9a8'); trio(t); dash.neck.rotation.y = t * 15; dash.body.rotation.z = sin(t * 28) * 0.05; dash.air = Math.abs(sin(t * 12)) * 0.3; cam(mixv([MX + 9.6, 5.0, -16.0, MX + 4.7, 4.6, -8.6, 44], [MX + 9.2, 5.0, -15.2, MX + 4.7, 4.6, -8.6, 44], eo(t / d))); });
// 123 Zara dropped the net.
S(123, (t, d) => { nite(MX - 4, -6, 60); fill(MX - 3, 7, -13, 90, '#ffd9a8'); trio(t); const k = sm((t - 0.15) / 0.35); zara.aR.sh.rotation.set(-1.62 * (1 - k), 0, 0.08); NET.visible = true; netBag(k < 0.5); cam(mixv([MX - 1.2, 5.6, -15.6, MX - 4.3, 4.9, -8.6, 46], [MX - 1.4, 5.5, -15.0, MX - 4.3, 4.9, -8.6, 46], sm(t / d))); });
// 24 And then it spoke.
S(24, (t, d) => { nite(MX, -12, 40); gate(); revealed(t); cam(mixv([MX - 3.6, 6.6, -2.2, MX + 1.0, 4.4, -17.4, 44], [MX - 3.4, 6.4, -3.2, MX + 1.0, 4.4, -17.4, 44], sm(t / d))); });
// 25 Trick or treat, dear.
S(25, (t, d) => { nite(MX, -12, 40); revealed(t); gran.aL.sh.rotation.set(-0.45, 0, -0.15); cu(gran, t, d, { dist: 7.2, yaw: 0.15, ty: -0.35 }); });
// 26 I knew that voice. I knew those slippers.
S(26, (t, d) => { nite(MX, -8, 50); fill(MX, 7, -14, 90, '#ffd9a8'); gate('shock'); big(milo, t, d, { yaw: 0.1, dist: 8.2 }); });
S(26, (t, d) => { nite(MX, -12, 40); revealed(t); cam(mixv([GP[0] + 1.6, PORCH + 2.6, GP[1] + 4.6, GP[0], PORCH + 0.25, GP[1] + 0.5, 34], [GP[0] + 1.3, PORCH + 2.2, GP[1] + 4.0, GP[0], PORCH + 0.25, GP[1] + 0.5, 34], eo(t / d))); }, 'I', 1);
// 27 Grandma?
S(27, (t, d) => { nite(MX, -8, 50); fill(MX, 7, -14, 90, '#ffd9a8'); gate('smile'); milo.neck.rotation.z = 0.14; big(milo, t, d, { yaw: 0.1, dist: 7.4 }); });
// 28 Shh. I go around once as a ghost. Then I take the sheet off, and I go around again. Double candy.
S(28, (t, d) => { nite(MX, -12, 40); revealed(t); gran.aR.sh.rotation.set(-1.9, 0, 0.1); gran.aR.el.rotation.x = -0.75; gran.body.rotation.x = 0.1; cu(gran, t, d, { dist: 6.8, yaw: 0.3, ty: -0.3 }); });
S(28, (t, d) => { dusk(); porch(-50, 30); A(gran, HB[0], -13.0, 0.1, 0.2); pail(gran); gran.air = Math.abs(sin(t * 6)) * 0.2; cam(mixv([-47.4, 5.2, -3.6, -49.8, 5.0, -13.0, 46], [-47.8, 5.2, -4.6, -49.8, 5.0, -13.0, 46], eo(t / d))); }, 'I', 0, 0.4);
S(28, (t, d) => { nite(MX, -12, 40); revealed(t); cam(mixv([MX - 4.6, 5.4, -8.6, MX + 0.6, 4.4, -17.4, 46], [MX - 4.2, 5.2, -9.4, MX + 0.6, 4.4, -17.4, 46], eo(t / d))); }, 'Then');
S(28, (t, d) => { nite(MX, -12, 40); revealed(t, 'grannyjoy'); gran.aR.sh.rotation.set(0, 0, 1.9); gran.aR.el.rotation.z = 0.2; gran.air = Math.abs(sin(t * 7)) * 0.12; cu(gran, t, d, { dist: 8.6, yaw: 0.2, ty: -0.2, fov: 42 }); }, 'Double');
// 29 She had the biggest candy bag I had ever seen. And nobody ever recognized her. Because nobody had ever seen her.
S(29, (t, d) => { nite(MX + 5, -8, 90); revealed(t); A(milo, MX + 3.4, -9.2, PI - 0.5, WALK); pface('shock'); milo.neck.rotation.x = -0.25; cam(mixv([MX + 4.6, 8.6, -4.6, SACKP[0], 2.0, SACKP[2], 46], [MX + 4.8, 8.0, -5.4, SACKP[0], 2.6, SACKP[2], 46], sm(t / d))); });
const passing = (t) => { revealed(t, 'grannyjoy'); gran.aR.sh.rotation.set(0, 0, 2.05 + sin(t * 9) * 0.12); gran.aR.el.rotation.z = 0.15 + sin(t * 9) * 0.25; A(mail, MX - 6 + t * 1.3, -9.3, PI / 2, WALK); walkP(mail, t, 3.6, 0.22); reach(mail, 1, -1.35); pail(mail); };
S(29, (t, d) => { nite(MX, -8, 70); shadowHalf = 44; passing(t); cam(mixv([MX + 1.2, 7.4, 7.5, MX + 0.6, 3.2, -13, 50], [MX + 1.2, 7.0, 6.5, MX + 0.6, 3.2, -13, 50], sm(t / d))); }, 'And');
S(29, (t, d) => { nite(MX, -12, 40); revealed(t, 'grannyjoy'); cu(gran, t, d, { dist: 6.8, yaw: -0.2, ty: -0.3 }); }, 'Because');
// 30 That is the scariest costume I have ever seen.
S(30, (t, d) => { nite(MX - 4, -6, 50); fill(MX - 3, 7, -14, 90, '#ffd9a8'); trio(t); zara.neck.rotation.x = -0.1; cu(zara, t, d, { dist: 8.2, yaw: 0.25, ty: 0.5, up: 0.5 }); });
// 31 Thank you, dear. Seventy years in the making.
S(31, (t, d) => { nite(MX, -12, 40); revealed(t, 'grannyjoy'); spread(gran, 0.35); gran.neck.rotation.z = 0.08; cu(gran, t, d, { dist: 7.4, yaw: 0.2, ty: -0.35 }); });
// 32 So we made a deal. I keep her secret. And she takes me with her.
const deal = (t, mf = 'happy') => { A(gran, MX - 2.2, -8.5, PI / 2, WALK); bare(gran); pail(gran); setFace(gran, 'granny'); A(milo, MX + 2.2, -8.5, -PI / 2, WALK); pface(mf); porch(MX, 40); };
S(32, (t, d) => { nite(MX, -4, 90); deal(t); cam(mixv([MX + 0.4, 5.4, 4.2, MX, 4.5, -8.5, 56], [MX + 0.3, 5.2, 3.4, MX, 4.5, -8.5, 56], sm(t / d))); });
S(32, (t, d) => { nite(MX, -4, 90); deal(t, 'flat'); big(milo, t, d, { yaw: 1.0, dist: 8.0 }); }, 'I');
S(32, (t, d) => { nite(MX, -4, 90); deal(t); setFace(gran, 'grannyjoy'); cu(gran, t, d, { dist: 7.4, yaw: -1.0, ty: -0.3 }); }, 'And');
// 132 That night, for the first time in my life, I took my pumpkin off. The air was cold. It was amazing.
const MOONY = [MX + 9.6, -3.2];
const off = (t, f, held = true) => { A(milo, MOONY[0], MOONY[1], 0.1, ROAD); bare(milo); face(milo, f); if (held) { reach(milo, 1, -1.05); PUMPK.visible = true; PUMPK.scale.setScalar(0.82); const h = wpos(milo.body); PUMPK.position.set(h.x + 0.17, h.y - 0.1, h.z + 1.75); PUMPK.rotation.y = 0.1; } };
S(132, (t, d) => { nite(MOONY[0], MOONY[1], 80); A(milo, MOONY[0], MOONY[1], 0.1, ROAD); pface('smile'); milo.neck.rotation.z = sin(t * 5) * 0.1; wide(milo, t, d, 11.5, { yaw: 0.15, ty: -0.7 }); });
S(132, (t, d) => { nite(MOONY[0], MOONY[1], 80); off(t, 'shock'); wide(milo, t, d, 11, { yaw: 0.15, ty: -0.9 }); }, 'I', 0);
S(132, (t, d) => { nite(MOONY[0], MOONY[1], 80); off(t, 'blink'); milo.neck.rotation.x = -0.25; cu(milo, t, d, { dist: 6.6, yaw: 0.2, up: -0.6, ty: 0.1 }); }, 'The', 1);
S(132, (t, d) => { nite(MOONY[0], MOONY[1], 80); off(t, 'happy', false); spread(milo, 1.0); milo.air = Math.abs(sin(t * 6)) * 0.3; cam(mixv([MOONY[0] + 1.6, 3.0, MOONY[1] + 8.5, MOONY[0], 4.6, MOONY[1], 46], [MOONY[0] + 1.8, 2.6, MOONY[1] + 10.5, MOONY[0], 5.0, MOONY[1], 46], sm(t / d))); }, 'It');
// 33 Now there are two faces knocking on doors at night. A big one. And a small one.
const duo = (t, ry = PI, gf = 'grannyjoy', mf = 'happy') => { A(gran, BK[0] + 2.4, -16.8, ry, 0); bare(gran); pail(gran); setFace(gran, gf); A(milo, BK[0] - 2.4, -16.8, ry, 0); bare(milo); pail(milo); face(milo, mf); };
S(33, (t, d) => { nite(11, -12, 80); duo(t); const k = pulse(t, 0.5, 0.25) + pulse(t, 0.85, 0.25); gran.aR.sh.rotation.set(-1.5, 0, 0); gran.aR.el.rotation.x = -0.45 + 0.4 * k; cam(mixv([11.6, 6.2, -5.5, 11, 4.2, -19.5, 52], [11.4, 5.8, -6.5, 11, 4.2, -19.5, 52], sm(t / d))); });
S(33, (t, d) => { nite(11, -12, 80); duo(t, 0.25); cu(gran, t, d, { dist: 6.8, yaw: -0.1, ty: -0.3 }); }, 'A', 0);
S(33, (t, d) => { nite(11, -12, 80); duo(t, -0.25); cu(milo, t, d, { dist: 6.8, yaw: 0.1 }); }, 'And');
// 34 We get double candy. Triple, if they scream.
S(34, (t, d) => { nite(11, -12, 90); duo(t, 0); gran.air = Math.abs(sin(t * 7)) * 0.15; milo.air = Math.abs(sin(t * 7 + 1)) * 0.25; FLY.forEach((s, i) => { const r = rng(i * 7 + 1), u = (t * 1.1 + r()) % 1; s.visible = true; s.position.set(11 + (r() - 0.5) * 7.5, 9.5 - u * 9, -16.4 + (r() - 0.5) * 2.4); s.rotation.set(t * 5 + i, t * 3, 0); }); cam(mixv([11.4, 4.6, -4.0, 11, 4.4, -17.6, 56], [11.3, 4.6, -5.0, 11, 4.4, -17.6, 56], sm(t / d))); });
S(34, (t, d) => { nite(-74, -10); porch(-74); pellPorch(t); shower(t, HP[0] - 0.3, 4.8, -12.6); cam(mixv([-71.6, 4.8, -1.6, -74.3, 5.0, -13.4, 50], [-72.0, 4.8, -2.8, -74.3, 5.0, -13.4, 50], eo(t / d))); }, 'Triple');
// 35 It's the perfect plan. As long as nobody finds what I leave at home.
S(35, (t, d) => { nite(-2, -2, 90); const x = 4 - t * 2.0; A(gran, x, 1.4, -PI / 2, ROAD); bare(gran); pail(gran); setFace(gran, 'grannyjoy'); walkP(gran, t, 4.6, 0.32); A(milo, x - 1.2, -3.2, -PI / 2, ROAD); bare(milo); pail(milo); face(milo, 'happy'); walkP(milo, t + 0.4, 4.6, 0.34); cam([x - 12, 4.8, 5.4, x - 1.2, 3.9, -1.2, 50]); });
const HEADP = [MX - 2.9, PORCH, -18.3];
const headHome = () => { PUMPK.visible = true; PUMPK.position.set(...HEADP); PUMPK.rotation.y = 0.25; PUMPK.scale.setScalar(0.9); porch(MX, 50); };
S(35, (t, d) => { nite(MX, -12, 30); headHome(); cam(mixv([MX + 0.6, 5.0, -7.5, HEADP[0], 2.6, HEADP[2], 44], [MX - 1.2, 3.6, -11.5, HEADP[0], 2.4, HEADP[2], 40], sm(t / d))); }, 'As');
// 36 Milo? Why is your head on the porch?
const momFinds = (t, k = 1) => { headHome(); A(mom, MX + 0.6, -17.9, 0.15, PORCH); mom.neck.rotation.set(0.35 * (1 - k), -0.45 * (1 - k), 0); mom.aL.sh.rotation.set(-0.8, 0, -0.55); };
S(36, (t, d, W) => { nite(MX, -12, 40); momFinds(t, ramp(t, W('Why') - 0.05, 0.3)); cam(mixv([MX - 1.6, 5.2, -6.0, MX - 1.0, 4.0, -18, 48], [MX - 1.8, 5.0, -7.2, MX - 1.0, 4.0, -18, 48], sm(t / d))); });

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
// whoever is speaking nods on each word; a mask moves its mouth, a bare face opens its own
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1, mom: () => mom }, MILO_TALKS = new Set([27]);
const MOUTH = { gran: 'grannyshock', milo: 'happy' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mk = MASKS[c.o.name], masked = mk && mk.parts[0].visible; if (masked) mk.talk(open); else { const mf = MOUTH[l.spk]; if (mf && open && c.faces[mf]) setFace(c, mf); } if (l.spk === 'mailman') c.neck.rotation.z += 0.07 * k; }
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28; unshadow();
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = false; miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; mochiDoor.rotation.y = 0; mochiGlow.visible = true; OUTM.color.set('#0b1326'); padlock.visible = false; pellEyes.visible = false; tablePaper.visible = false;
  propsReset(); props2Reset(); costumeReset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  farSets(); board.visible = false; speak(t);
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.__probe = (code, t) => { animate(t); const r = code ? eval(code) : null; farSets(); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return r; };   // dev tool (probe.js)
window.renderAt(0);
window.__ready = true;
