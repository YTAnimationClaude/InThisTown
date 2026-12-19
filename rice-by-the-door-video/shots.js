// ====================== RICE BY THE DOOR: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo(clamp((t - t0) / d));
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 * c.root.scale.y - (c.body.position.y - 2) * c.root.scale.y; return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(clamp(t / d)) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(clamp(t / d))));
const ROAD = 0.12, WALK = 0.3, PORCH = 1.2;
const face2 = (fx, fz, tx, tz) => Math.atan2(tx - fx, tz - fz);  // the yaw that turns a character at (fx, fz) toward (tx, tz)
const nite = () => md('nite');
// ---------- poses ----------
// a run with the elbows no sharper than 0.75 rad
function run(c, t, f = 11, amp = 0.9) { walkP(c, t, f, amp); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.75; c.body.rotation.x = 0.16; c.air = Math.abs(sin(t * f)) * 0.3; }
// a throw with one arm: k 0 (wound back) .. 1 (released, arm forward and up)
function throwP(c, k, arm = 'aR') { const l = c[arm], s = arm === 'aR' ? 1 : -1, e = sm(k); l.sh.rotation.set(lerp(0.7, -2.1, e), 0, s * 0.15); l.el.rotation.set(lerp(-0.7, -0.1, e), 0, 0); c.body.rotation.y = s * lerp(0.25, -0.2, e); }
// holding something up in front of the chest
function holdUp(c, arm = 'aR', k = 1, x = -1.25, el = -0.6) { const l = c[arm], s = arm === 'aR' ? 1 : -1; l.sh.rotation.set(x * k, 0, -s * 0.12 * k); l.el.rotation.set(el * k, 0, 0); }
function lookBack(c, a = 0.6) { c.neck.rotation.y = a; }
// ---------- props each frame ----------
function propsOff() { HANDPROPS.forEach(o => { o.visible = false; o.scale.setScalar(1); }); SPILLS.forEach(im => im.visible = false); GRAIN.visible = false; LIST.visible = false; PIN.visible = false; MOCHIBAG.visible = false; PORTRAIT.visible = false; }
const MOCHIBAG = riceBag(0.62, true); MOCHIBAG.rotation.z = PI / 2; HANDPROPS.push(MOCHIBAG);
// ---------- places ----------
const KX = { milo: -88.2, dash: -92.6, z: -12.6 };           // the kids by the fort
const MK = { x: -96.5, z: -1.2 };                               // where the marbles land, in front of the thing
const SPR = { x: 7.0, z: 0.6 };                                 // the sprinkles in the road in front of the bakery
const SQ = { x: 110, z: -1.0 };                                 // the sequins
const LS = { x: 139.0, z: -2.2 };                               // where the list lands
const HC = H_C.x;                                               // home: number 13
const bagOnPorch = () => {};
const THROW_FROM = (c, l = c.aR) => handAt(l, 1.0);

// ====================== the shots ======================
// 0 In this town, every house keeps a bag of rice by the front door.
S(0, (t, d) => { md('eve'); push([-15.0, 4.4, -8.5, -22.8, 2.6, -19.3, 46], [-15.8, 4.1, -9.6, -22.8, 2.5, -19.3, 42], t, d); });
S(0, (t, d) => { md('eve'); push([-18.6, 2.9, -14.6, -21.0, 1.9, -19.25, 38], [-19.4, 2.6, -15.8, -21.0, 1.9, -19.25, 34], t, d); }, 'bag');
// 1 It isn't for dinner. It's for the thing that comes out of the woods at night.
S(1, (t, d) => { nite(); TA(-106, -4.5, PI / 2 + 0.5); THING.neck.rotation.y = -0.3; push([-74, 5.0, 6, -103, 6.5, -4, 44], [-80, 5.4, 4.5, -103, 7.0, -4, 40], t, d); });
// 2 Nobody knows what it is. It's tall, and grey, and it never runs.
S(2, (t, d) => { nite(); const x = -40 + t * 2.4; TA(x, -1.5, PI / 2); thWalk(t); push([x + 17, 2.6, 9, x, 5.2, -1.5, 52], [x + 16, 2.4, 8.5, x, 5.6, -1.5, 52], t, d); });
S(2, (t, d) => { nite(); const x = -32.5 + t * 2.4; TA(x, -1.5, PI / 2); thWalk(t + 3); cam([x + 10.5, 0.7, 9.5, x + 0.4, 6.0, -1.5, 50]); }, 'tall');
// 3 It doesn't have to.
S(3, (t, d) => { nite(); TA(-26, -1.5, PI / 2 + 0.25); THING.neck.rotation.y = lerp(0, 0.5, ramp(t, 0.1, 0.6)); cu(THING, t, d, { dist: 9, push: 1.2, yaw: 0.5, fov: 34, up: -0.2 }); });
// 4 But if you drop anything small in front of it, it has to stop. And count it. Every single one.
const RX = { x: -49.4, z: -8.7 };
function demo(t, tThrow, tCrouch) { A(t2, -50.6, -16.4, 0, PORCH); face(t2, 'shock'); const k = ramp(t, tThrow - 0.35, 0.35); if (t < tThrow + 0.6) throwP(t2, k); else holdUp(t2, 'aR', 0.4);
  if (t < tThrow) inHand(SCOOP, t2.aR, -1.0, [0, 0, 0.15], [-PI / 2, 0, 0]); const from = new THREE.Vector3(-50.2, 5.2, -15.6); spillDraw(RICE, t, tThrow, from, RX.x, RX.z, 1.4, 1.0, WALK, { hideBefore: true, fly: 0.5 });
  const xs = -55.6 + Math.min(t, tCrouch) * 2.4; TA(Math.min(xs, -52.6), -8.6, PI / 2, WALK); if (t < tCrouch) thWalk(t); else thCrouch(ramp(t, tCrouch, 0.6), t, pulse(t, tCrouch + 0.9, 0.3) + pulse(t, tCrouch + 1.4, 0.3)); }
S(4, (t, d, wt) => { nite(); demo(t, wt('drop') + 0.2, 99); push([-37, 7.5, 6, -51, 3.4, -12, 46], [-38, 7.2, 5, -51, 3.4, -12, 46], t, d); });
S(4, (t, d, wt) => { nite(); demo(t + 2.0, 1.0, 2.0 + wt('stop') - 0.2); push([-45.5, 5.0, 2.4, -51.0, 3.4, -8.6, 50], [-45.8, 4.8, 1.6, -51.0, 3.2, -8.6, 48], t, d); }, 'stop');
S(4, (t, d) => { nite(); demo(t + 5, 1.0, 2.6); cam([-46.4, 3.4, -4.2, -49.8, 1.2, -8.7, 46]); }, 'every');
// 5 One handful of rice buys you a minute, dear. Two handfuls, and you're home.
const GP = { x: HC + 1.1, z: -17.4 };
S(5, (t, d) => { md('eve'); A(gran, GP.x, GP.z, -0.15, PORCH); face(gran, 'smile'); holdUp(gran, 'aR', 1, -1.2, -0.55); inHand(GRANBAGS[0], gran.aR, -1.0, [0, -0.55, 0.1], [1.2, 0, 0]); cu(gran, t, d, { dist: 10, push: 1.4, yaw: 0.25, fov: 42, ty: -1.2, up: -0.4 }); });
// 6 Last Thursday, Dash and I were building a fort at the edge of the woods. We forgot the time.
function kidsFort(t, mf = 'smile', df = 'smile') { A(milo, KX.milo, KX.z, 0.35, 0); face(milo, mf); A(dash, KX.dash, KX.z - 0.4, -0.5, 0); face(dash, df); }
S(6, (t, d) => { md('fort'); kidsFort(t, 'happy', 'happy'); holdUp(dash, 'aL', 1, -1.6, -0.3); push([-79.5, 5.6, -11.5, -91, 3.8, -15.8, 52], [-80.2, 5.4, -12.0, -91, 3.6, -15.8, 52], t, d); });
S(6, (t, d) => { md('fort'); kidsFort(t, 'smile', 'smile'); push([-85.6, 2.4, -5.5, -91, 4.4, -15.5, 52], [-85.6, 2.6, -6.4, -91, 4.6, -15.5, 50], t, d); }, 'forgot');
// 7 It's not dark yet. That's just a cloud.
S(7, (t, d) => { nite(); kidsFort(t, 'flat', 'smile'); dash.neck.rotation.x = -0.35; pointP(dash, -2.4); cu(dash, t, d, { dist: 8, push: 0.8, yaw: 0.0, fov: 38, ty: 0.6 }); });
// 8 It was not a cloud.
S(8, (t, d) => { nite(); kidsFort(t, 'flat', 'flat'); dash.neck.rotation.x = -0.3; milo.neck.rotation.x = -0.3; push([-70, 9, 3, -94, 5, -18, 48], [-72, 9.6, 1.6, -94, 5.2, -18, 46], t, d); });
// 9 I grabbed my rice bag. It was empty. My little sister Mochi had borrowed the rice, for an art project.
S(9, (t, d, wt) => { nite(); kidsFort(t, 'flat', 'shock'); const k = ramp(t, wt('empty') - 0.3, 0.5); holdUp(milo, 'aR', 1, -1.4, -0.5); MILOBAG.userData.sc = 1; inHand(MILOBAG, milo.aR, -1.05, [0, 0.0, 0.15], [-0.4 - 2.6 * k, 0, 0]);
  cu(milo, t, d, { dist: 9.0, push: 0.6, yaw: 0.0, fov: 48, ty: -1.7, up: -0.4 }); });
function mochiRoom(t, f = 'happy') { md('lamps'); lampLight.intensity = 60; PORTRAIT.visible = true; PORTRAIT.position.set(396.4, 0.09, -1.6); MOCHIBAG.visible = true; MOCHIBAG.position.set(399.4, 0.45, 0.4); MOCHIBAG.rotation.set(0, 0.5, PI / 2);
  A(mochi, 400.6, -2.6, -0.7, 0); face(mochi, f); armsUpP(mochi, 0.9, 0.5); }
S(9, (t, d) => { mochiRoom(t); push([398.4, 10.6, 11, 398.4, 1.6, -1.8, 50], [398.4, 9.8, 10, 398.4, 1.8, -1.8, 50], t, d); }, 'mochi');
// 109 It's Grandma! Made of rice!
S(109, (t, d) => { mochiRoom(t); cu(mochi, t, d, { dist: 8.5, push: 0.6, yaw: -0.35, fov: 40, ty: -0.6 }); });
// 10 Then, behind us, a branch snapped.
S(10, (t, d, wt) => { nite(); kidsFort(t, 'shock', 'shock'); const k = ramp(t, wt('snapped'), 0.25); milo.neck.rotation.y = -1.0 * k; dash.neck.rotation.y = -0.9 * k; milo.root.rotation.y -= 0.6 * k; dash.root.rotation.y -= 0.5 * k;
  push([-84.5, 4.0, -2.5, -92, 3.8, -15.5, 46], [-85.0, 4.0, -3.4, -92, 3.8, -15.5, 44], t, d); });
// 11 It stepped out of the trees, and it looked right at us.
S(11, (t, d) => { nite(); const x = -112 + Math.min(t, 1.9) * 2.4; TA(x, -0.4, PI / 2); if (t < 1.9) thWalk(t); THING.neck.rotation.y = 0.6 * ramp(t, 1.8, 0.7); push([-89, 2.2, -10.5, -104, 6.5, -2.5, 46], [-89.4, 2.0, -10.0, -104, 6.8, -2.2, 46], t, d); });
S(11, (t, d) => { nite(); TA(-107.4, -0.4, PI / 2); THING.neck.rotation.y = 0.6; THING.neck.rotation.x = 0.1; const h = headP(THING); push([h.x + 7.5, h.y - 0.6, h.z - 5.5, h.x, h.y, h.z, 34], [h.x + 6.4, h.y - 0.5, h.z - 4.8, h.x, h.y, h.z, 34], t, d); }, 'looked');
// 12 Okay. Okay. What have we got?
S(12, (t, d) => { nite(); A(milo, -88.6, -12.8, -1.25, 0); face(milo, 'shock'); A(dash, -92.4, -12.2, -1.25, 0); face(dash, 'shock'); panicP(dash, t); dash.neck.rotation.x = -0.1;
  push([-101.5, 5.0, -10.0, -90.4, 4.0, -13.0, 56], [-101, 5.0, -10.4, -90.4, 4.0, -13.0, 54], t, d); });
// 13 Dash had his marbles. Forty-two of them. He threw the whole bag.
function dashThrow(t, tThrow) { A(milo, -88.6, -12.9, -1.0, 0); face(milo, 'shock'); A(dash, -91.8, -12.0, -1.7, 0); face(dash, 'shock'); const k = ramp(t, tThrow - 0.35, 0.35);
  if (t < tThrow - 0.35) { holdUp(dash, 'aR', 1, -1.5, -0.5); inHand(POUCH, dash.aR, -1.0, [0, 0, 0.2]); } else { throwP(dash, k); if (t < tThrow) inHand(POUCH, dash.aR, -1.0, [0, 0, 0.2]); }
  const from = new THREE.Vector3(-93.2, 5.0, -11.0); spillDraw(MARBLES, t, tThrow, from, MK.x, MK.z, 1.9, 1.4, ROAD, { round: true, hideBefore: true, fly: 0.6 }); }
S(13, (t, d, wt) => { nite(); dashThrow(t, 99); TA(-104.5, -0.4, PI / 2); THING.neck.rotation.y = 0.6; cu(dash, t, d, { dist: 11, push: 0.6, yaw: -0.55, fov: 46, ty: -1.6, up: -0.1 }); });
S(13, (t, d, wt) => { nite(); dashThrow(t, wt('threw') + 0.15); const x = -104.5 + t * 1.3; TA(x, -0.4, PI / 2); thWalk(t); push([-83, 7.0, 3.0, -98.5, 3.4, -5.5, 56], [-83.6, 6.8, 2.4, -98.5, 3.4, -5.5, 56], t, d); }, 'threw');
// 14 It stopped. It crouched down. And it counted. Out loud.
function thMarbles(t, tC, tap = 0) { TA(-100.6, -0.8, PI / 2 - 0.1); if (t < tC) { thWalk(t); } else thCrouch(ramp(t, tC, 0.7), t, tap); spillDraw(MARBLES, 9, 0, new THREE.Vector3(), MK.x, MK.z, 1.9, 1.4, ROAD, { round: true }); }
S(14, (t, d, wt) => { nite(); thMarbles(t, wt('crouched') - 0.1); push([-88, 5.0, 9.5, -99.5, 4.0, -1, 50], [-88.8, 4.8, 9.0, -99.5, 3.8, -1, 48], t, d); });
S(14, (t, d) => { nite(); thMarbles(9, 0, pulse(t, 0.2, 0.3) + pulse(t, 0.7, 0.3)); push([-92.5, 4.6, 6.8, -98.4, 3.0, -1.0, 44], [-93.0, 4.4, 6.2, -98.4, 2.8, -1.0, 42], t, d); }, 'counted');
// 15 One. Two. Three. Four.
S(15, (t, d) => { nite(); let tap = 0; for (const w of LN[15].words) tap += pulse(t + LN[15].start, w.s - 0.05, 0.3); thMarbles(9, 0, tap); push([-94.0, 3.4, 4.6, -97.6, 1.0, -1.0, 46], [-94.4, 3.2, 4.0, -97.6, 1.0, -1.0, 44], t, d); });
// 16 We ran.
S(16, (t, d) => { nite(); thMarbles(9, 0); for (const [c, x, z] of [[milo, -88 + t * 7, -3.8], [dash, -91.0 + t * 7, 0.4]]) { A(c, x, z, PI / 2, ROAD); run(c, t + (c === dash ? 0.3 : 0)); face(c, 'shock'); } cam([-108, 5.2, -6.5, -90, 3.4, -2.0, 48]); });
// 116 I want those marbles back!
S(116, (t, d) => { nite(); const x0 = -66 + t * 7; A(milo, x0, -3.8, PI / 2, ROAD); run(milo, t); face(milo, 'shock'); A(dash, x0 - 2.2, 0.4, PI / 2, ROAD); run(dash, t + 0.3); face(dash, 'shock'); lookBack(dash, 0.5);
  cam([x0 + 10, 4.2, 3.0, x0, 3.6, -2.0, 48]); });
// 17 Forty-two marbles got us as far as the bakery. Mister Pell was just closing up.
function pellAt(f = 'flat') { A(t1, 11.2, -17.0, 0, 0); face(t1, f); }
S(17, (t, d) => { nite(); const x0 = -16 + t * 7; A(milo, x0, -3.8, PI / 2, ROAD); run(milo, t); face(milo, 'shock'); A(dash, x0 - 2.2, 0.4, PI / 2, ROAD); run(dash, t + 0.3); face(dash, 'shock'); pellAt();
  push([24, 7.0, 10, 0, 3.6, -6, 54], [24.5, 6.8, 9.4, 1, 3.6, -6, 54], t, d); });
S(17, (t, d) => { nite(); A(t1, 11.2, -16.8, PI * (1 - ramp(t, 0.9, 0.6)), 0); face(t1, 'flat'); cam([17.5, 5.0, -8.5, 10.6, 4.4, -19.0, 42]); }, 'mister');
// 18 Is that it? Here! Rainbow sprinkles! Thousands of them!
S(18, (t, d) => { nite(); pellAt('shock'); holdUp(t1, 'aR', 1, -1.25, -0.6); inHand(JAR, t1.aR, -1.15, [0, 0, 0.25]); cu(t1, t, d, { dist: 9.5, push: 0.9, yaw: 0.35, fov: 44, ty: -1.0, up: -0.2 }); });
// 19 He threw the whole jar into the street. And it knelt down in the middle of the road, and counted every single sprinkle.
function pellThrow(t, tThrow) { pellAt('shock'); throwP(t1, ramp(t, tThrow - 0.35, 0.35)); const land = tThrow + 0.6, a = new THREE.Vector3(10.4, 6.2, -15.8), b = new THREE.Vector3(SPR.x, 0.6, SPR.z);
  if (t < tThrow) inHand(JAR, t1.aR, -1.15, [0, 0, 0.25]); else if (t < land) { const u = (t - tThrow) / 0.6; JAR.visible = true; JAR.position.set(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + sin(u * PI) * 3, lerp(a.z, b.z, u)); JAR.rotation.set(u * 7, 0, u * 3); JAR.scale.setScalar(1); }
  spillDraw(SPRINKLES, t, land, b, SPR.x, SPR.z, 5.2, 3.6, ROAD, { hideBefore: true, fly: 0.35 }); }
S(19, (t, d, wt) => { nite(); pellThrow(t, wt('threw') + 0.2); A(milo, 20, -3.4, -PI / 2 + 0.4, ROAD); face(milo, 'shock'); A(dash, 22.5, -1.6, -PI / 2 + 0.2, ROAD); face(dash, 'shock'); push([22, 8.5, 9, 9, 2.6, -8, 56], [21.6, 8.8, 8.6, 9, 2.6, -8, 56], t, d); });
function thSprinkles(t, k = 1, tap = 0) { TA(2.6, 0.4, PI / 2 - 0.15); thCrouch(k, t, tap); spillDraw(SPRINKLES, 9, 0, new THREE.Vector3(), SPR.x, SPR.z, 5.2, 3.6, ROAD, {}); }
S(19, (t, d) => { nite(); thSprinkles(t, ramp(t, 0, 0.8), pulse(t, 1.2, 0.3) + pulse(t, 1.7, 0.3)); push([20, 13, 13, 5, 1, -1, 46], [19, 12, 12, 5, 1.4, -1, 46], t, d); }, 'knelt');
S(19, (t, d) => { nite(); thSprinkles(t, 1, pulse(t, 0.1, 0.25) + pulse(t, 0.5, 0.25) + pulse(t, 0.9, 0.25) + pulse(t, 1.3, 0.25)); cam([8.4, 3.6, 5.0, 5.2, 1.2, 0.4, 46]); }, 'counted');
// 20 Two thousand and six. Two thousand and seven.
S(20, (t, d) => { nite(); let tap = 0; for (const w of LN[20].words) tap += pulse(t + LN[20].start, w.s - 0.05, 0.3); thSprinkles(t, 1, tap); THING.neck.rotation.x -= 0.45; const h = headP(THING);
  push([h.x + 8.5, h.y + 0.6, h.z + 5.0, h.x, h.y - 0.4, h.z, 38], [h.x + 7.6, h.y + 0.5, h.z + 4.4, h.x, h.y - 0.4, h.z, 38], t, d); });
// 21 That got us past the school. Then I found Mochi's sequins in my pocket. Don't ask.
S(21, (t, d) => { nite(); const x0 = 72 + t * 7; A(milo, x0, -3.8, PI / 2, ROAD); run(milo, t); face(milo, 'shock'); A(dash, x0 - 2.2, 0.4, PI / 2, ROAD); run(dash, t + 0.3); face(dash, 'shock');
  cam([x0 + 4, 3.8, 9, x0 - 2, 4.6, -6, 50]); });
S(21, (t, d) => { nite(); A(milo, 103, -3.2, PI / 2 + 0.5, ROAD); face(milo, 'flat'); holdUp(milo, 'aR', 1, -1.3, -0.6); inHand(SEQBAG, milo.aR, -1.05, [0, 0, 0.12]); A(dash, 100.8, -1.2, PI / 2 + 0.9, ROAD); face(dash, 'shock');
  cu(milo, t, d, { dist: 8.5, push: 0.6, yaw: 0.3, fov: 42, ty: -0.8 }); }, 'found');
// 22 Three hundred sequins. One more street.
S(22, (t, d, wt) => { nite(); const tT = 0.15; A(milo, 113.5, -3.4, -PI / 2 + 0.3, ROAD); face(milo, 'shock'); throwP(milo, ramp(t, tT - 0.1, 0.35)); if (t < tT) inHand(SEQBAG, milo.aR, -1.05, [0, 0, 0.12]);
  spillDraw(SEQUINS, t, tT, new THREE.Vector3(112.6, 5, -3.4), SQ.x, SQ.z, 2.2, 1.6, ROAD, { hideBefore: true, flat: true, fly: 0.5 }); const x = Math.min(106.6, 99 + t * 2.6); TA(x, -1.0, PI / 2); if (x < 106.6) thWalk(t); else thCrouch(ramp(t, (106.6 - 99) / 2.6, 0.6), t, pulse(t, 1.4, 0.3));
  push([118, 5.2, 4.2, 107, 3.4, -1.2, 50], [117.6, 5.0, 3.8, 107, 3.4, -1.2, 50], t, d); });
// 23 Milo. That was the last of it. And it's getting up.
S(23, (t, d, wt) => { nite(); A(milo, 141.6, -4.0, -PI / 2 + 0.3, ROAD); face(milo, 'shock'); A(dash, 144.4, -1.6, -PI / 2 + 0.1, ROAD); face(dash, 'shock'); pointP(dash, -1.45);
  TA(107.4, -1.0, PI / 2); thCrouch(1 - ramp(t, wt('getting') - 0.2, 1.0), t); spillDraw(SEQUINS, 9, 0, new THREE.Vector3(), SQ.x, SQ.z, 2.2, 1.6, ROAD, { flat: true });
  push([154, 5.6, 3.4, 132, 4.2, -3.0, 50], [153.4, 5.4, 3.0, 132, 4.2, -3.0, 50], t, d); });
// 24 We were right by the town hall. On the notice board was the big list. Everybody who lives in this town.
const MB = { x: NB.x - 0.2, z: -10.15 };
S(24, (t, d) => { nite(); listOnBoard(); A(milo, MB.x - 1.6, -8.4, PI + 0.4, WALK); face(milo, 'shock'); A(dash, MB.x - 5.4, -8.0, -PI / 2 - 0.4, WALK); face(dash, 'shock'); push([166, 9.5, 12, 147, 7, -18, 50], [165, 9.0, 11, 147, 6.6, -18, 50], t, d); });
S(24, (t, d) => { nite(); listOnBoard(); push([NB.x + 0.4, NB.y + 0.6, NB.z + 6.4, NB.x, NB.y - 0.1, NB.z, 40], [NB.x + 0.3, NB.y + 0.4, NB.z + 5.2, NB.x, NB.y - 0.1, NB.z, 40], t, d); }, 'notice');
// 25 I ripped it down and threw it.
S(25, (t, d, wt) => { nite(); const tR = wt('ripped') + 0.1, tT = wt('threw') + 0.15; A(milo, MB.x, MB.z, PI, WALK); face(milo, 'shock'); A(dash, MB.x - 3.8, -8.4, -PI / 2 - 0.5, WALK); face(dash, 'shock');
  if (t < tR + 0.35) { reachP(milo, ramp(t, 0, 0.3)); milo.aL.sh.rotation.set(-0.3, 0, -0.1); milo.aL.el.rotation.set(0, 0, 0); milo.aR.sh.rotation.x = -1.55 * ramp(t, 0, 0.3); listOnBoard(); if (t > tR) { const u = ramp(t, tR, 0.35); LIST.position.z += u * 0.6; LIST.position.y -= u * 0.4; PIN.visible = u < 0.5; } }
  else { milo.root.rotation.y = PI + 1.1 * ramp(t, tR + 0.35, 0.3); throwP(milo, ramp(t, tT - 0.3, 0.3)); const tl = tT + 0.7;
    if (t < tT) { const p = handAt(milo.aR, 1.15); LIST.visible = true; LIST.position.copy(p); LIST.rotation.set(-0.3, milo.root.rotation.y + PI, 0); LIST.scale.setScalar(1); }
    else { const u = clamp((t - tT) / 0.7), a = new THREE.Vector3(MB.x - 1.6, 5.6, -10.4), b = new THREE.Vector3(LS.x, ROAD + 0.03, LS.z); LIST.visible = true; LIST.scale.setScalar(1); LIST.position.set(lerp(a.x, b.x, eo(u)), lerp(a.y, b.y, u) + sin(u * PI) * 1.5, lerp(a.z, b.z, eo(u))); LIST.rotation.set(-PI / 2 * eo(u) - (1 - u) * 0.5, u * 3.2, 0); } }
  push([NB.x + 6.5, 5.6, -6.0, NB.x - 1.4, 4.2, -10.0, 50], [NB.x + 6.8, 5.6, -5.4, NB.x - 1.8, 4.2, -9.8, 50], t, d); });
// 26 It picked up the paper. It read every name. Then it stopped.
const TR = { x: LS.x - 3.0, z: LS.z };
function listOnRoad() { LIST.visible = true; LIST.position.set(LS.x, ROAD + 0.03, LS.z); LIST.rotation.set(-PI / 2, 3.2, 0); LIST.scale.setScalar(1); }
S(26, (t, d, wt) => { nite(); const tUp = wt('read') - 0.3; if (t < tUp) { TA(TR.x, TR.z, PI / 2); const k = ramp(t, 0.1, 0.6); thCrouch(k, t); if (t < 0.9) listOnRoad(); else { const p = handAt(THING.aR, 1.05); LIST.visible = true; LIST.position.copy(p); LIST.rotation.set(-0.6, PI / 2, 0); LIST.scale.setScalar(1.2); } }
  else { TA(TR.x, TR.z, PI / 2); thRead(ramp(t, tUp, 0.5)); listInHands(); }
  A(milo, MB.x - 0.6, -9.8, -PI / 2 - 0.3, WALK); face(milo, 'shock'); A(dash, MB.x + 2.2, -9.9, -PI / 2 - 0.2, WALK); face(dash, 'shock');
  push([NB.x + 6, 4.8, -5.5, TR.x, 4.6, TR.z, 46], [NB.x + 5.4, 4.8, -5.2, TR.x, 5.0, TR.z, 46], t, d); });
S(26, (t, d) => { nite(); TA(TR.x, TR.z, PI / 2); thRead(1); THING.neck.rotation.x += 0.05 * sin(t * 5); listInHands(); ots(t, d); }, 'read');
// 27 Two hundred and eleven.     29 (again)
function thFace(t, d, push0 = 0.6) { TA(TR.x, TR.z, PI / 2); thRead(1); listInHands(); const h = headP(THING); THING.neck.rotation.x = 0.0; const D = 8.5 - push0 * eo(clamp(t / d)); cam([h.x + D * 0.85, h.y + 0.9, h.z - D * 0.5, h.x, h.y - 0.4, h.z, 36]); }
// over its shoulder onto the page it holds (the camera sits between its head and the page)
function ots(t, d, k0 = 0.72, k1 = 0.66, side = 1.3) { LIST.updateMatrixWorld(true); const L = LIST.position.clone(), h = headP(THING), dir = h.clone().sub(L), k = lerp(k0, k1, sm(clamp(t / d))); const p = L.clone().addScaledVector(dir, k); p.y += 0.5; p.z += side; cam([p.x, p.y, p.z, L.x, L.y + 0.2, L.z, 46]); }
S(27, (t, d) => { nite(); thFace(t, d); });
// 28 It counted again.
S(28, (t, d) => { nite(); TA(TR.x, TR.z, PI / 2); thRead(1); THING.neck.rotation.x += 0.1 * sin(t * 9); listInHands(); ots(t, d, 0.6, 0.55, -1.3); });
S(29, (t, d) => { nite(); thFace(t, d, 1.2); });
// 30 At the top of the page, it said, Population: two hundred and twelve.
S(30, (t, d) => { nite(); TA(TR.x, TR.z, PI / 2); thRead(1); listInHands(); THING.neck.updateWorldMatrix(true, false); LIST.updateMatrixWorld(true); const top = new THREE.Vector3(0, 0.95, 0).applyMatrix4(LIST.matrixWorld), n = new THREE.Vector3(0, 0, 1).transformDirection(LIST.matrixWorld);
  const D = 3.3 - 0.9 * eo(clamp(t / d)); cam([top.x + n.x * D, top.y + n.y * D + 0.15, top.z + n.z * D, top.x, top.y, top.z, 40]); });
// 31 It folded the list, very carefully. And it walked back into the woods. Slowly. Like it was looking for someone.
S(31, (t, d) => { nite(); TA(TR.x, TR.z, PI / 2); thRead(1 - 0.3 * ramp(t, 0.4, 1.2)); listInHands(ramp(t, 0.3, 1.4)); push([TR.x + 9.5, 6.0, TR.z + 6.5, TR.x + 0.6, 5.8, TR.z, 46], [TR.x + 9.0, 6.0, TR.z + 6.0, TR.x + 0.6, 6.0, TR.z, 46], t, d); });
S(31, (t, d) => { nite(); const x = TR.x - 0.5 - t * 2.0; TA(x, -0.6, -PI / 2); thWalk(t, 3.0); THING.neck.rotation.y = 0.5 * sin(t * 1.4); A(milo, NB.x - 1.8, -9.4, -PI / 2 - 0.3, WALK); face(milo, 'sad'); A(dash, NB.x + 0.8, -8.8, -PI / 2 - 0.2, WALK); face(dash, 'sad');
  push([NB.x + 6.5, 5.0, -5.5, 110, 4.4, -1, 44], [NB.x + 6.5, 5.2, -5.0, 110, 4.4, -1, 42], t, d); }, 'walked');
// 32 Grandma was waiting on our porch, with two bags of rice.
function granPorch(f = 'granny') { A(gran, HC + 0.6, -16.9, 0, PORCH); face(gran, 'smile'); setFace(gran, f); for (const [l, b] of [[gran.aR, GRANBAGS[0]], [gran.aL, GRANBAGS[1]]]) { l.sh.rotation.x = -0.2; inHand(b, l, -1.05, [0, -0.45, 0], [0, 0, 0]); } }
S(32, (t, d) => { nite(); granPorch(); const k = ramp(t, 0, 1.4); A(milo, HC - 3.2, lerp(-7.0, -9.6, k), PI, WALK); face(milo, 'sad'); A(dash, HC + 1.3, lerp(-6.6, -8.8, k), PI, WALK); face(dash, 'sad'); if (k < 1) { walkP(milo, t, 7); walkP(dash, t + 0.3, 7); }
  push([HC + 0.4, 10.0, -2.0, HC + 0.4, 3.0, -16, 46], [HC + 0.4, 9.6, -3.0, HC + 0.4, 3.0, -16, 44], t, d); });
// 33 You gave it the list, didn't you?
S(33, (t, d) => { nite(); granPorch('grannysad'); A(milo, HC - 3.2, -9.6, PI, WALK); face(milo, 'sad'); cu(gran, t, d, { dist: 8.5, push: 0.6, yaw: 0.2, fov: 38, ty: -0.4 }); });
// 34 She didn't look scared. She looked sad.
S(34, (t, d) => { nite(); granPorch('grannysad'); gran.neck.rotation.x = 0.12; cu(gran, t, d, { dist: 7.5, push: 1.0, yaw: -0.15, fov: 34, ty: -0.2 }); });
// 35 She never told me whose name was missing.
S(35, (t, d) => { nite(); granPorch('grannysad'); A(milo, HC - 3.2, -9.6, 0.35, WALK); face(milo, 'sad'); milo.neck.rotation.x = 0.1; cu(milo, t, d, { dist: 7.5, push: 0.6, yaw: 0.3, fov: 38, ty: -0.3 }); });
// 36 But every night since, she leaves one grain of rice on her windowsill. Just one.
const GX = { x: SILL.x + 0.5, y: SILL.y + 0.05, z: -19.5 };
S(36, (t, d) => { nite(); GRAIN.visible = true; GRAIN.position.set(GX.x, GX.y, GX.z); GRAIN.rotation.set(0, 0.6, 0); push([GX.x + 3.0, GX.y + 2.2, GX.z + 9.5, GX.x - 1.8, GX.y + 1.2, GX.z, 42], [GX.x + 2.2, GX.y + 1.6, GX.z + 6.6, GX.x - 1.2, GX.y + 0.8, GX.z, 42], t, d); });
S(36, (t, d) => { nite(); GRAIN.visible = true; GRAIN.position.set(GX.x, GX.y, GX.z); GRAIN.rotation.set(0, 0.6, 0); push([GX.x + 0.9, GX.y + 1.0, GX.z + 3.0, GX.x - 0.3, GX.y + 0.1, GX.z, 32], [GX.x + 0.8, GX.y + 0.8, GX.z + 2.4, GX.x - 0.3, GX.y + 0.1, GX.z, 32], t, d); }, 'just');
// 37 And every morning, it's gone.
S(37, (t, d) => { md('cold'); push([GX.x + 0.8, GX.y + 0.8, GX.z + 2.4, GX.x - 0.3, GX.y + 0.1, GX.z, 32], [GX.x + 3.4, GX.y + 2.6, GX.z + 10.5, GX.x - 1.8, GX.y + 1.4, GX.z, 44], t, d); });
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
// whoever is speaking nods on each word and opens their mouth (the thing too, when it counts)
const pell = t1;
const SPK = { dash: () => dash, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => pell, stick: () => THING }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', pell: 'talk', milo: 'talk', mochi: 'happy', stick: 'talk' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far off (x > 300: the living room, the street outside its window, the bedroom) never show up from the town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), MOON, ...HANDPROPS, LIST, PIN, GRAIN, ...SPILLS]); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 300) FARSET.push(o); }); }
  if (camera.position.x < 340) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  propsOff(); QUILT.visible = false; bedroom(false); PORCHL.intensity = 0; clockAt(21 * 60 + 12); lampLight.intensity = 0;
  curtains(0); POUF.visible = false; KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); LETTER.visible = false; SUN1.visible = false; inDoor.rotation.y = 0;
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
window.__eval = (s) => eval(s);
window.renderAt(0);
window.__ready = true;
