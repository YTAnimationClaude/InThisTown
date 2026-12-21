// ====================== TEN HUGS: shots cut on the narration's word timings ======================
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
const ROAD = 0.12, ZS = 4;
function md(name, flash = 0) { mood(name, flash); if (name === 'home') roomLight.intensity = 75; if (name === 'fog' || name === 'fogday') { scene.fog.near = 2.5; } }
const street = () => { md('day'); shadowHalf = 40; };
const hallRoom = () => { md('home'); shadowHalf = 40; };
// ---- the hand with the marks: the camera looks straight at the back of c's left hand ----
function handCam(c, t, d, o = {}) { c.aL.el.updateWorldMatrix(true, false); const p = c.aL.el.localToWorld(new THREE.Vector3(0, -0.68, 0.5)), nr = new THREE.Vector3(0, 0, 1).transformDirection(c.aL.el.matrixWorld);
  const D = (o.dist ?? 3.9) - eo(t / d) * (o.push ?? 0.5), up = o.up ?? 0.7; cam([p.x + nr.x * D, p.y + nr.y * D + up, p.z + nr.z * D, p.x, p.y, p.z, o.fov ?? 34]); }
function hand(c, n, f = 'smile', o = {}) { face(c, f); showHand(c, 1); marks(c, n, o.fi ?? -1, o.fk ?? 0); }
// ---- hugs: h (hugger) reaches round g; g reaches up round h ----
function hugPair(h, g, cx, cz, ry, y = ROAD, D = 3.0) { const dx = sin(ry), dz = cos(ry); A(h, cx - dx * D / 2, cz - dz * D / 2, ry, y); A(g, cx + dx * D / 2, cz + dz * D / 2, ry + PI, y); }
function hugArms(h, g, k = 1, back = 1) { const kh = Math.max(0, (k - 0.4) / 0.6); for (const [l, s] of [[h.aR, 1], [h.aL, -1]]) { l.sh.rotation.set(-1.4 * kh, 0, s * 0.1 * kh); l.el.rotation.set(-0.15 * kh, 0, 0); }
  for (const [l, s] of [[g.aR, 1], [g.aL, -1]]) { l.sh.rotation.set(-2.6 * k * back, 0, s * 0.12 * k); l.el.rotation.set(-0.2 * k * back, 0, 0); } h.neck.rotation.x = 0.12 * k; g.neck.rotation.x = 0.1 * k; }
const flatFeet = (c) => { for (const l of [c.lR, c.lL]) l.ft.rotation.set(-(l.sh.rotation.x + l.el.rotation.x), 0, -(l.sh.rotation.z + l.el.rotation.z)); };
const run = (c, x, z, t, ry = PI / 2, f = 'shock') => { A(c, x, z, ry, ROAD); runP(c, t, 11); face(c, f); };
const tremble = (c, t, a = 0.035) => { c.root.rotation.z = sin(t * 55) * a; c.root.rotation.x = sin(t * 47) * a * 0.6; };
const OFF = (f) => (word, nth) => 0;

// 0 In this town, you only get ten hugs. For your whole life.
S(0, (t, d) => { street(); A(milo, -24, ZS, 0, ROAD); face(milo, 'smile'); push([-24, 7, 21, -24, 4, 0, 46], [-24, 6.4, 17, -24, 4, 0, 46], t, d); });
S(0, (t, d) => { street(); A(milo, -24, ZS, 0, ROAD); face(milo, 'shock'); cu(milo, t, d, { dist: 7.6, push: 0.9 }); }, 'whole');
// 1 Ten little marks on the back of your hand. Every hug, one fades. When they're gone, so are the hugs.
S(1, (t, d) => { street(); A(milo, -24, ZS, 0.2, ROAD); hand(milo, 10); handCam(milo, t, d); });
S(1, (t, d) => { street(); A(milo, -24, ZS, 0.2, ROAD); hand(milo, 9, 'shock', { fi: 9, fk: ramp(t, 0.35, 0.5) }); handCam(milo, t, d, { dist: 3.7 }); }, 'Every');
S(1, (t, d) => { street(); A(milo, -24, ZS, 0, ROAD); hand(milo, 0, 'sad'); still([-23, 6.4, 15.5, -24, 4.4, 0, 44]); }, 'gone');
// 2 Zara has six left. She hugs her dog twice a week, and says that is too many.
S(2, (t, d) => { street(); A(zara, -8, ZS, 0, ROAD); hand(zara, 6, 'smile'); push([-8, 7.2, 19, -8, 4.2, 0, 44], [-8, 6.8, 16.5, -8, 4.2, 0, 44], t, d); });
S(2, (t, d) => { street(); A(zara, -8, ZS, 0, ROAD); hand(zara, 6, 'shock'); handCam(zara, t, d, { dist: 4.4, fov: 40 }); }, 'twice');
// 3 A hug is a big responsibility.
S(3, (t, d) => { street(); A(zara, -8, ZS, -0.2, ROAD); face(zara, 'flat'); zara.aR.sh.rotation.set(-1.5, 0, 0.4); cu(zara, t, d, { dist: 7, yaw: 0.2 }); });
// 4 Dash has nine. He has never hugged anybody. He is saving up for something big.
S(4, (t, d) => { street(); A(dash, 14, ZS, 0, ROAD); hand(dash, 9, 'smile'); push([14, 7.2, 19, 14, 4.2, 0, 44], [14, 6.8, 16.5, 14, 4.2, 0, 44], t, d); });
S(4, (t, d) => { street(); A(dash, 14, ZS, 0, ROAD); hand(dash, 9, 'shock'); handCam(dash, t, d, { dist: 4.4, fov: 40 }); }, 'saving');
// 5 Maybe a parade.
S(5, (t, d) => { street(); A(dash, 14, ZS, 0.2, ROAD); face(dash, 'cool'); dash.aR.sh.rotation.set(0, 0, 1.0 + sin(t * 4) * 0.2); cu(dash, t, d, { dist: 7, yaw: -0.15 }); });
// 6 Grandma has two left. She won't say who they're for.
S(6, (t, d) => { street(); A(gran, 34, ZS, 0, ROAD); hand(gran, 2, 'granny'); push([34, 7.2, 19, 34, 4.2, 0, 44], [34, 6.8, 16.5, 34, 4.2, 0, 44], t, d); });
S(6, (t, d) => { street(); A(gran, 34, ZS, 0.15, ROAD); face(gran, 'grannyshock'); cu(gran, t, d, { dist: 7, yaw: -0.2 }); }, 'say');
// 7 And me? I'm eleven, and I have one.
S(7, (t, d) => { street(); A(milo, -24, ZS, 0.2, ROAD); hand(milo, 1, 'sad'); handCam(milo, t, d, { dist: 3.4, push: 0.6 }); });
S(7, (t, d) => { street(); A(milo, -24, ZS, 0, ROAD); face(milo, 'sad'); cu(milo, t, d, { dist: 6.8, push: 0.7 }); }, 'eleven');
// 8 I spent the other nine on my little sister, Mochi. Every time she cried. Every nightmare. Every skinned knee.
S(8, (t, d) => { street(); hugPair(milo, mochi, -24, ZS, PI / 2 - 0.3); const k = ramp(t, 0.1, 0.5); hugArms(milo, mochi, k); face(milo, 'smile'); face(mochi, 'sad'); push([-14, 6, 15, -24, 4, 4, 42], [-15.5, 5.6, 13.5, -24, 4, 4, 42], t, d); });
S(8, (t, d) => { hallRoom(); A(mochi, 606, 1.6, PI, ROAD); face(mochi, 'shock'); A(milo, 606, 4.6, 0, ROAD); hugArms(milo, mochi, ramp(t, 0.1, 0.5)); face(milo, 'smile'); push([615, 8, 15, 606, 4.6, 1, 44], [613, 7.4, 13, 606, 4.6, 1, 44], t, d); }, 'nightmare');
S(8, (t, d) => { street(); hugPair(milo, mochi, 12, ZS, -PI / 2 + 0.3); hugArms(milo, mochi, ramp(t, 0.1, 0.5)); face(milo, 'smile'); face(mochi, 'sad'); push([3, 6, 15, 12, 4, 4, 42], [4.5, 5.6, 13.5, 12, 4, 4, 42], t, d); }, 'skinned');
// 9 Milo, hug?
S(9, (t, d) => { street(); A(mochi, -22, ZS + 1, 0.1, ROAD); face(mochi, 'happy'); armsUpP(mochi, ramp(t, 0.2, 0.5)); A(milo, -24, ZS - 4, PI - 0.4, ROAD); face(milo, 'shock'); cu(mochi, t, d, { dist: 7.2, yaw: 0.1 }); });
// 10 Not today, Mochi.
S(10, (t, d) => { street(); A(milo, -24, ZS, 0, ROAD); face(milo, 'sad'); milo.aL.sh.rotation.set(-0.5, 0, -0.14); milo.neck.rotation.y = 0.3; cu(milo, t, d, { dist: 6.8, yaw: 0.2 }); });
S(10, (t, d) => { street(); A(mochi, -20, ZS, 0, ROAD); face(mochi, 'sad'); mochi.neck.rotation.x = 0.35; cu(mochi, t, d, { dist: 7, yaw: -0.2 }); }, 'Mochi');
// 11 Mom says that's smart. Mom hasn't hugged us in years. She says pats are free.
S(11, (t, d) => { hallRoom(); A(mom, 615, 4, 0, ROAD); face(mom, 'smile'); push([615, 7.2, 19, 615, 4.2, 0, 44], [615, 6.8, 16.5, 615, 4.2, 0, 44], t, d); });
S(11, (t, d) => { hallRoom(); A(mom, 609, 2, 0.35, ROAD); face(mom, 'smile'); A(mochi, 606, 4.6, PI + 0.3, ROAD); face(mochi, 'cat'); mom.aR.sh.rotation.set(-1.3 + sin(t * 7) * 0.12, 0, -0.1); mom.aR.el.rotation.set(-0.4, 0, 0); push([612, 6.4, 14, 608, 4, 3, 46], [611, 6.2, 12.6, 608, 4, 3, 46], t, d); }, 'pats');
// 12 Pat, pat. Off to bed.
S(12, (t, d) => { hallRoom(); A(mom, 615, 4, -0.15, ROAD); face(mom, 'smile'); mom.aR.sh.rotation.set(-1.35 + sin(t * 7) * 0.12, 0, -0.1); mom.aR.el.rotation.set(-0.45, 0, 0); cu(mom, t, d, { dist: 7.4, yaw: 0.25 }); });
// 13 She wears gloves. Even indoors. Even in summer. Cold hands, she says.
S(13, (t, d) => { hallRoom(); A(mom, 615, 4, 0, ROAD); face(mom, 'smile'); showHand(mom, 1); push([615, 8.4, 15, 615, 4.2, 4, 40], [615, 7.8, 13, 615, 4.2, 4, 40], t, d); });
S(13, (t, d) => { street(); A(mom, 2, ZS, 0.2, ROAD); face(mom, 'smile'); mom.aL.sh.rotation.set(0, 0, -0.5); cu(mom, t, d, { dist: 7.4, yaw: -0.2 }); }, 'summer');
// 14 Then, on the coldest night of the winter, the fog rolled in off the river.
S(14, (t, d) => { md('fog'); push([8, 9, 20, 8, 6, -40, 52], [10, 8.4, 16, 10, 6, -40, 52], t, d); });
S(14, (t, d) => { md('fog'); scene.fog.near = 4; push([40, 7, -30, 56, 2.2, -50, 50], [44, 6.2, -33, 56, 2.2, -50, 50], t, d); }, 'fog');
// 15 At midnight I woke up, and Mochi's bed was empty. Her window was open.
S(15, (t, d) => { hallRoom(); Fl(milo, 624, 3.4, -3.6, 0, 0, 0); sitP(milo, 0.05); flatFeet(milo); face(milo, 'shock'); milo.neck.rotation.y = lerp(0, -0.5, sm(t / d)); push([624, 6.4, 8, 624, 4, -4, 44], [622.6, 6, 6.8, 618, 4.2, -4, 44], t, d); });
S(15, (t, d) => { hallRoom(); push([606, 7, 12, 606, 2.6, -4, 46], [608, 6.8, 11, 612, 4, -8, 46], t, d); }, 'bed');
S(15, (t, d) => { hallRoom(); push([615, 8.5, 6, 615, 8.4, -10, 50], [615, 8.5, 4.4, 615, 8.4, -10, 50], t, d); }, 'window');
// 16 I ran. Past the bakery. Past the school. All the way down to the river, where you can't see your own hands.
S(16, (t, d) => { md('fog'); scene.fog.near = 6; run(milo, -30 + t * 9.5, ZS, t); cam([-24 + t * 9.5, 5.4, 15, -22 + t * 9.5, 4, ZS, 48]); });
S(16, (t, d) => { md('fog'); scene.fog.near = 6; run(milo, -6 + t * 9.5, ZS, t); cam([-2 + t * 9.5, 4.8, 13, 2 + t * 9.5, 4, ZS, 50]); }, 'Past', 0);
S(16, (t, d) => { md('fog'); scene.fog.near = 6; run(milo, 56 + t * 9.5, ZS, t); cam([56 + t * 9.5 - 12, 4.6, 12, 64 + t * 9.5, 4, ZS, 50]); }, 'Past', 1);
S(16, (t, d) => { md('fog'); const k = sm(t / d); const z = lerp(-13, -39.5, k); A(milo, 56, z, PI, ROAD); runP(milo, t, 11); face(milo, 'shock'); cam([53, 5.4, z + 14, 56, 4, z - 6, 48]); }, 'river');
S(16, (t, d) => { md('fog'); scene.fog.near = 1.5; A(milo, 56, -44, PI, DECKY); face(milo, 'shock'); milo.aL.sh.rotation.set(-1.0, 0, -0.1); milo.aL.el.rotation.set(-0.9, 0, 0); marks(milo, 1); handCam(milo, t, d, { dist: 3.4 }); }, 'hands');
// 17 I heard her before I saw her.
S(17, (t, d) => { md('fog'); scene.fog.near = 2; A(milo, 56, -43.6, PI, DECKY); face(milo, 'shock'); milo.neck.rotation.y = 0.45; cu(milo, t, d, { dist: 6.8, yaw: 0.9 }); });
// 18 Milo? I can't feel my feet.
S(18, (t, d) => { md('fog'); scene.fog.near = 1.5; Fl(mochi, 56, DECKY + 1.3, -50, 0, 0, 0); sitP(mochi, 0.05); flatFeet(mochi); face(mochi, 'sad'); tremble(mochi, t); cu(mochi, t, d, { dist: 6.4, yaw: 0.1, up: 0.5 }); });
// 19 She was sitting on the old footbridge, blue with cold. She had followed a kitten out there, and the fog had closed behind her.
const mochiBridge = (t) => { Fl(mochi, 56, DECKY + 1.3, -50.2, 0, 0, 0); sitP(mochi, 0.05); flatFeet(mochi); face(mochi, 'sad'); tremble(mochi, t, 0.03); put(KITTEN, 57.4, DECKY, -52.8, 0.4); mochi.neck.rotation.x = 0.3; };
S(19, (t, d) => { md('fog'); scene.fog.near = 5; mochiBridge(t); push([56, 5.2, -40, 56, 2.8, -50, 46], [56, 4.8, -42.4, 56, 2.8, -50, 46], t, d); });
S(19, (t, d) => { md('fog'); scene.fog.near = 3; mochiBridge(t); push([60, 3.2, -50, 57.4, 1.9, -52.8, 38], [59, 3, -50.6, 57.4, 1.9, -52.8, 38], t, d); }, 'kitten');
// 20 She was shaking so hard the boards rattled. Pats don't fix that. Only one thing does.
S(20, (t, d) => { md('fog'); scene.fog.near = 4; mochiBridge(t); tremble(mochi, t, 0.05); A(milo, 56, -45.6, PI, DECKY); face(milo, 'sad'); push([52, 4.4, -44, 56, 2.8, -50, 48], [53, 4.4, -45.4, 56, 2.8, -50, 48], t, d); });
S(20, (t, d) => { md('fog'); scene.fog.near = 3; mochiBridge(t); tremble(mochi, t, 0.06); cu(mochi, t, d, { dist: 6, yaw: -0.2, up: 0.4 }); }, 'Only');
// 21 I looked at the back of my hand. One mark. My last.
S(21, (t, d) => { md('fog'); scene.fog.near = 2; A(milo, 56, -45.6, PI, DECKY); hand(milo, 1, 'sad'); handCam(milo, t, d, { dist: 3.6, push: 0.8 }); });
S(21, (t, d) => { md('fog'); scene.fog.near = 2; A(milo, 56, -45.6, PI, DECKY); hand(milo, 1, 'sad'); cam([47.5, 5.4, -46, 56, 4.4, -46, 44]); }, 'last');
// 22 I thought about it for exactly one second.
S(22, (t, d) => { md('fog'); scene.fog.near = 2; A(milo, 56, -45.6, PI, DECKY); face(milo, 'sad'); cu(milo, t, d, { dist: 6, yaw: 0.2, push: 1.2 }); });
// 23 Then I held her.
S(23, (t, d) => { md('fog'); scene.fog.near = 5; A(milo, 56, -46.4, PI, DECKY); const k = ramp(t, 0.15, 0.55); A(mochi, 56, -49.1, 0, DECKY); face(mochi, 'cat'); hugArms(milo, mochi, k); face(milo, 'sad'); cam([46.5, 6, -47.6, 56, 4, -47.7, 46]); });
// 24 She stopped shaking. I looked at my hand. The mark was still there.
const hold = (t) => { A(milo, 56, -46.4, PI, DECKY); A(mochi, 56, -49.1, 0, DECKY); hugArms(milo, mochi, 1); face(mochi, 'happy'); face(milo, 'smile'); };
S(24, (t, d) => { md('fog'); scene.fog.near = 5; hold(t); push([67, 5.6, -47.6, 56, 4.2, -47.7, 46], [65, 5.2, -47.6, 56, 4.2, -47.7, 46], t, d); });
S(24, (t, d) => { md('fog'); scene.fog.near = 2; A(milo, 56, -46.4, PI, DECKY); marks(milo, 1); milo.aL.sh.rotation.set(-0.5, 0, -0.2); milo.aL.el.rotation.set(-0.3, 0, 0); face(milo, 'shock'); handCam(milo, t, d, { dist: 3.6, push: 0.6 }); }, 'hand');
// 25 Then two more arms wrapped around us both. Mom. She had run all the way here, in her slippers.
S(25, (t, d) => { md('fog'); scene.fog.near = 6; hold(t); const z = lerp(-30, -40.6, sm(t / d)); A(mom, 56, z, PI, ROAD); runP(mom, t, 11); face(mom, 'sad'); cam([52, 5.6, -38, 56, 4, -45, 50]); });
S(25, (t, d) => { md('fog'); scene.fog.near = 6; hold(t); A(mom, 56, -43.4, PI, DECKY); mom.aR.sh.rotation.set(-1.4 * ramp(t, 0, 0.5), 0, 0.25); mom.aL.sh.rotation.set(-1.4 * ramp(t, 0, 0.5), 0, -0.25); face(mom, 'smile'); cam([46.5, 5.8, -45.5, 56, 4, -46, 50]); }, 'arms');
// 26 Whoever holds first pays, sweetheart. I just had to be first.
S(26, (t, d) => { md('fog'); scene.fog.near = 6; hold(t); A(mom, 56, -43.4, PI, DECKY); mom.aR.sh.rotation.set(-1.4, 0, 0.25); mom.aL.sh.rotation.set(-1.4, 0, -0.25); face(mom, 'smile'); cu(mom, t, d, { dist: 6.4, yaw: 1.25, up: 0.2 }); });
// 27 Her glove was off. On the back of her hand, I watched her last mark fade away.
S(27, (t, d) => { md('fog'); scene.fog.near = 2; A(mom, 56, -43.4, PI, DECKY); gloveOn(false); showHand(mom, 1); face(mom, 'smile'); marks(mom, 1, 0, ramp(t, 1.0, 1.5)); handCam(mom, t, d, { dist: 3.7, push: 0.5 }); });
// 28 Nine hugs, every night, after we were asleep. She had been paying for us for years. And she had saved the tenth for this.
const sleepHug = (t) => { A(mom, 601.6, -5.4, PI / 2, ROAD); gloveOn(false); Fl(mochi, 606, 3.0, -5.2, -PI / 2, 0, 0); mochi.body.userData.tail.visible = false; face(mochi, 'sleep'); for (const [l, s] of [[mom.aR, 1], [mom.aL, -1]]) { l.sh.rotation.set(-1.2, 0, s * 0.12); l.el.rotation.set(-0.25, 0, 0); } mom.body.rotation.x = 0.5; mom.neck.rotation.x = 0.2; face(mom, 'smile'); };
S(28, (t, d) => { md('dark'); roomLight.intensity = 30; sleepHug(t); push([614, 8.6, 6.5, 605, 2.8, -5.6, 44], [612, 8, 5.5, 605, 2.8, -5.6, 44], t, d); });
S(28, (t, d) => { md('dark'); roomLight.intensity = 30; A(mom, 615, 4, 0, ROAD); gloveOn(false); showHand(mom, 1); face(mom, 'smile'); marks(mom, 10 - Math.min(9, Math.floor(t / d * 10)), -1, 0); handCam(mom, t, d, { dist: 3.8 }); }, 'paying');
S(28, (t, d) => { md('dark'); roomLight.intensity = 30; A(mom, 615, 4, 0, ROAD); gloveOn(false); showHand(mom, 1); face(mom, 'smile'); marks(mom, 1); handCam(mom, t, d, { dist: 3.8, push: 1.0 }); }, 'tenth');
// 29 Well. That's that.
S(29, (t, d) => { md('fog'); scene.fog.near = 6; hold(t); A(mom, 56, -43.4, PI, DECKY); gloveOn(false); mom.aR.sh.rotation.set(-1.4, 0, 0.25); mom.aL.sh.rotation.set(-1.4, 0, -0.25); face(mom, 'happy'); cu(mom, t, d, { dist: 6.2, yaw: 1.25, up: 0.2 }); });
// 30 I looked at my last mark. Then at my mom. And I did not think about it at all.
S(30, (t, d) => { md('fog'); scene.fog.near = 2; A(milo, 56, -46.4, PI, DECKY); marks(milo, 1); milo.aL.sh.rotation.set(-0.5, 0, -0.2); milo.aL.el.rotation.set(-0.3, 0, 0); face(milo, 'sad'); handCam(milo, t, d, { dist: 3.8 }); });
S(30, (t, d) => { md('fog'); scene.fog.near = 5; A(milo, 56, -46.4, PI, DECKY); face(milo, 'sad'); milo.neck.rotation.y = 0.6; A(mom, 56, -43.4, 0, DECKY); gloveOn(false); face(mom, 'happy'); cu(milo, t, d, { dist: 6.4, yaw: 0.5 }); }, 'Then');
// 31 I hugged her.
S(31, (t, d) => { md('fog'); scene.fog.near = 6; hugPair(milo, mom, 56, -46, PI, DECKY); gloveOn(false); hugArms(milo, mom, ramp(t, 0.1, 0.5), 0.9); face(milo, 'smile'); face(mom, 'happy'); cam([47, 6, -46.2, 56, 4.2, -46, 46]); });
// 32 My mark faded. And nothing happened. No thunder. No ghost. Nothing at all.
S(32, (t, d) => { md('fog'); scene.fog.near = 2; A(milo, 56, -46.4, PI, DECKY); marks(milo, 0, 0, ramp(t, 0.2, 0.8)); showHand(milo, 1); face(milo, 'shock'); handCam(milo, t, d, { dist: 3.7 }); });
S(32, (t, d) => { md('fog'); scene.fog.near = 6; hugPair(milo, mom, 56, -46, PI, DECKY); hugArms(milo, mom, 1, 0.9); A(mochi, 56, -51.8, 0, DECKY); face(mochi, 'happy'); face(milo, 'shock'); face(mom, 'smile'); gloveOn(false); push([50.6, 6, -41, 56, 4.2, -47, 48], [50, 6.6, -39, 56, 4.4, -47, 52], t, d); }, 'thunder');
// 33 The next day, I checked the back of every hand in town. Half the grown-ups were at zero. They had been for years. And nothing had ever happened to them.
const grownups = (t) => { A(mail, -2, ZS, 0, ROAD); A(t1, 14, ZS, 0, ROAD); A(t2, 30, ZS, 0, ROAD); A(mom, 46, ZS, 0, ROAD); for (const c of [mail, t1, t2, mom]) { hand(c, 0, 'smile'); } };
S(33, (t, d) => { street(); grownups(t); gloveOn(false); push([-10, 6.2, 20, 22, 4, 0, 52], [-4, 6, 18, 28, 4, 0, 52], t, d); });
S(33, (t, d) => { street(); grownups(t); gloveOn(false); handCam(t1, t, d, { dist: 4.2, fov: 40 }); }, 'zero');
S(33, (t, d) => { street(); grownups(t); gloveOn(false); face(t2, 'shock'); cam([22, 5.4, 15, 30, 4.2, 0, 44]); }, 'nothing');
// 34 I said two, dear. I've been at zero since before your mother was born.
S(34, (t, d) => { street(); A(gran, 34, ZS, 0.1, ROAD); face(gran, 'granny'); cu(gran, t, d, { dist: 6.8, yaw: -0.2 }); });
// 35 That night, Mochi looked up at me and asked again.
S(35, (t, d) => { hallRoom(); A(milo, 613.4, 4, 0.4, ROAD); A(mochi, 609, 4, 0, ROAD); face(milo, 'smile'); face(mochi, 'cat'); mochi.neck.rotation.x = -0.35; push([616, 6, 15, 610, 4.2, 4, 44], [614, 5.8, 13, 610, 4.2, 4, 44], t, d); });
// 36 Milo, hug?
S(36, (t, d) => { hallRoom(); A(mochi, 609, 4, 0, ROAD); face(mochi, 'happy'); armsUpP(mochi, ramp(t, 0.2, 0.5)); cu(mochi, t, d, { dist: 7, yaw: 0.2 }); });
// 37 Always.
S(37, (t, d) => { hallRoom(); hugPair(milo, mochi, 610, 4, PI / 2, ROAD); hugArms(milo, mochi, 1); face(milo, 'smile'); face(mochi, 'happy'); A(mom, 616.4, 3.4, -PI / 2 + 0.3, ROAD); face(mom, 'happy'); gloveOn(false); push([604, 6.4, 18, 610, 4.4, 4, 44], [599, 7.2, 24, 610, 4.4, 4, 44], t, d); });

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => walker, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { gran: 'grannyshock', dash: 'coolshock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (the living room, the street outside its window, the hallway) must never show up on the horizon of the old town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  oreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull();
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.SHOTI = shots.map(s => s.i); window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
