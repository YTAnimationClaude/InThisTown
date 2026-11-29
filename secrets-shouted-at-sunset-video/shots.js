// ====================== EVERY SECRET GETS SHOUTED AT SUNSET: shots cut on the narration's word timings ======================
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
const sunFrom = (dx, dy, dz) => sun.position.set(sun.target.position.x + dx, dy, sun.target.position.z + dz);
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(t / d)));
const clamp01 = (k) => Math.min(1, Math.max(0, k));
const rampY = (z) => z <= STEP.z0 ? 0.3 : z >= STEPZ1 ? TOPY : 0.3 + (z - STEP.z0) * STEP.rise / STEP.run + 0.25;
// ---------- this story's helpers ----------
const SQY = 0.3, WALK = 0.3, NW = -8.1;
function md(name) { mood(name); SUNSET.visible = name === 'sunset'; }
const sunset = () => { md('sunset'); }, night = () => { md('nightdark'); CRL.intensity = 50; CUPS.forEach(c => c.visible = false); }, room = () => md('room');
const lowSun = () => sunFrom(-60, 22, -38);                      // warm, low, from the north-west (in front of the crier)
// ---- the crier on the top step (x 0, z 57, facing the square) ----
const CZ = 56.8;
function crierTop(o = {}) { A(crier, o.x ?? 0, o.z ?? CZ, PI + (o.turn ?? 0), TOPY); face(crier, o.f || 'happy'); crier.aL.sh.rotation.set(-0.35, 0, -1.05); crier.aL.el.rotation.set(-0.35, 0, 0); return crier; }
// bell up, swinging: sw = swing amount 0..1 at time t
function ringUp(t, sw = 1, ph = 0) { const s = sin(t * 15 + ph) * sw; crier.aR.sh.rotation.set(-2.45 + 0.1 * s, 0, 0.42); crier.aR.el.rotation.set(-0.3, 0, 0); bellHeld(0.6 * s); }
// bell rings that land on given absolute times (each a short shake)
function ringBeats(T, beats) { let k = 0; for (const b of beats) k = Math.max(k, pulse(T, b - 0.12, 0.5)); return k; }
// ---- the evening crowd in the square, facing the steps ----
const CROWD = [[() => t2, -6.2, 32.6], [() => baker, 6.8, 33.2], [() => mail, -9.6, 30.2], [() => t1, 9.8, 30.4], [() => mom, -2.6, 29.6], [() => t3, 3.4, 30.2], [() => t4, -13.4, 33.4], [() => t5, 13.2, 33.6], [() => k1, -4.2, 26.4], [() => k2, 6.2, 26.6], [() => mochi, 0.6, 27.2]];
const MP = [1.0, 36.6], ZP = [-3.6, 36.1], DP = [5.6, 36.4];
const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
function crowd(o = {}) { for (const [cf, x, z] of CROWD) { const c = cf(); if (o.skip && o.skip.includes(c)) continue; A(c, x, z, toward(x, z, 0, CZ), SQY); face(c, o.f ? o.f(c) : 'smile'); if (o.look) c.neck.rotation.y = o.look(c); } }
function kidsFront(f = {}) { A(milo, MP[0], MP[1], toward(MP[0], MP[1], 0, CZ), SQY); A(zara, ZP[0], ZP[1], toward(ZP[0], ZP[1], 0, CZ), SQY); A(dash, DP[0], DP[1], toward(DP[0], DP[1], 0, CZ), SQY);
  face(milo, f.m || 'smile'); face(zara, f.z || 'smile'); face(dash, f.d || 'smile'); for (const c of [milo, zara, dash]) c.neck.rotation.x = -0.26; zara.aL.sh.rotation.z = -0.22; zara.aR.sh.rotation.z = 0.22; }
// head turn so c looks toward point (x, z)
const lookAt = (c, x, z) => { const p = c.root.position, a = Math.atan2(x - p.x, z - p.z) - c.root.rotation.y; return Math.max(-0.95, Math.min(0.95, Math.atan2(sin(a), cos(a)))); };
// Grandma on her bench (x -18, z 25, facing +x)
function granBench(f = 'granny') { Fl(gran, -17.85, 2.93, 25, 0, PI / 2, 0); sitP(gran, 1.45); face(gran, f); gran.aL.sh.rotation.set(-0.35, 0, -0.08); gran.aL.el.rotation.set(-0.5, 0, 0); gran.aR.sh.rotation.set(-0.35, 0, 0.08); gran.aR.el.rotation.set(-0.5, 0, 0); return gran; }
// Mom with her coffee (right arm forward, mug kept upright)
function momMug() { mom.aR.sh.rotation.set(-0.75, 0, 0.12); mom.aR.el.rotation.set(-0.7, 0, 0); MUG.visible = true; upright(MUG, mom); }
// ---- Milo's room ----
const WSIT = [WXC, -5.1];
const miloSits = (f = 'flat') => { put(POUF, WXC, 0, -4.28); A(milo, WSIT[0], WSIT[1], PI, 0); sitP(milo, 1.5); face(milo, f); milo.aR.sh.rotation.set(-0.5, 0, 0.12); milo.aL.sh.rotation.set(-0.5, 0, -0.12); milo.aR.el.rotation.set(-0.6, 0, 0); milo.aL.el.rotation.set(-0.6, 0, 0); return milo; };
const behindWin = (t, d, a = [WXC + 1.6, 6.8, 5.2, WXC - 1, 5.0, -40, 50], b = [WXC + 1.4, 6.6, 4.0, WXC - 1, 5.0, -40, 50]) => push(a, b, t, d);          // from inside, over Milo's shoulder, out to the street
const outWin = (t, d, a = [WXC + 0.5, 4.4, -16.5, WXC, 4.2, -6, 40], b = [WXC + 0.4, 4.3, -15.2, WXC, 4.2, -6, 40]) => { push(a, b, t, d); sunFrom(10, 40, -40); };   // from the street, back at the window
// a window across the street, seen from Milo's window
const across = (x, t, d, z0 = -12, fov = 30) => push([WXC + (x - WXC) * 0.1, 6.0, z0, x, 5.6, -45.7, fov], [WXC + (x - WXC) * 0.16, 6.0, z0 - 3, x, 5.6, -45.7, fov * 0.92], t, d);
// Milo asleep in bed (on his back, head on the pillow)
function asleep() { Fl(milo, 411.6, 2.95, BEDP.z, -PI / 2, -PI / 2, 0); face(milo, 'sleep'); milo.aR.sh.rotation.z = 0; milo.aL.sh.rotation.z = 0; }
// lit main-street night-lights, in order (the town lighting up)
const TOWN = ['gran', 'heartB', 'fish', 'lighthouse', 'starP', 'pell'], ACROSS = ['zara', 'dash', 'pellX', 'heartX', 'cloudX'];

// 0 In this town, every secret gets shouted from the town hall steps at sunset.
S(0, (t, d) => { sunset(); crowd(); kidsFront(); granBench(); crierTop(); ringUp(t, 1); shadowHalf = 60; push([-24, 17, 6, -1, 6, 46, 50], [-22, 15.5, 9, -1, 6.4, 46, 50], t, d); lowSun(); });
S(0, (t, d) => { sunset(); crowd(); kidsFront(); crierTop({ f: 'shout' }); ringUp(t, 1); push([3.4, 7.2, 47.2, 0, 13.4, CZ, 44], [3.0, 7.6, 48.4, 0, 13.4, CZ, 42], t, d, eo); lowSun(); }, 'shouted');
// 1 Every evening, when the sun touches the roofs, the town crier climbs to the top step. She rings her bell three times. Then she shouts one secret, as loud as she can.
S(1, (t, d) => { sunset(); shadowHalf = 70; push([4, 15.4, 50, -40, 9, -40, 50], [4, 15, 49, -40, 8.6, -40, 50], t, d); SUNSET.position.set(-58, 21, -210); });
S(1, (t, d) => { sunset(); crowd(); kidsFront(); const z = Math.min(44 + t * 2.4, CZ); A(crier, 0, z, 0, stairY(z + 1.3)); walkP(crier, t, 5, 0.3); face(crier, 'happy'); HBELL.visible = true; crier.aR.sh.rotation.set(-0.35, 0, 0.18); crier.aR.el.rotation.set(-0.5, 0, 0); bellHeld(0.15 * sin(t * 5));
  shadowHalf = 40; cam([9.4, 13.4, 58.4, 0, rampY(z) + 3.4, z, 42]); lowSun(); }, 'crier');
S(1, (t, d, wt) => { sunset(); crierTop({ f: 'happy' }); const b0 = wt('rings'); ringUp(t, ringBeats(t, [b0 + 0.25, b0 + 0.75, b0 + 1.25])); const h = wpos(HBSW), e = headP(crier), m = h.clone().lerp(e, 0.5); push([m.x + 2.4, m.y - 0.4, m.z - 7.6, m.x, m.y, m.z, 36], [m.x + 2.1, m.y - 0.4, m.z - 6.8, m.x, m.y, m.z, 36], t, d); lowSun(); }, 'rings');
S(1, (t, d) => { sunset(); crowd(); kidsFront(); crierTop({ f: 'happy' }); ringUp(t, 0.15); crier.neck.rotation.x = -0.15; push([0.8, 6.0, 45.0, 0, 11.6, CZ, 46], [0.6, 6.4, 46.6, 0, 11.8, CZ, 44], t, d); lowSun(); }, 'Then');
S(1, (t, d) => { sunset(); crowd({ f: () => 'happy' }); kidsFront({ m: 'happy', z: 'happy', d: 'happy' }); granBench(); crierTop({ f: 'shout' }); ringUp(t, 0.3); shadowHalf = 50; push([3.8, 17.6, 58.9, 0, 1.5, 28, 52], [3.8, 17.2, 58.9, 0, 1.5, 28, 52], t, d); lowSun(); }, 'loud');
// 2 Mister Pell talks to his tomatoes!
S(2, (t, d) => { sunset(); crierTop(); ringUp(t, 0.12); cu(crier, t, d, { dist: 8.6, yaw: -0.3, up: -1.6, ty: 0.4, fov: 38, push: 0.5 }); lowSun(); });
// 3 They listen.
S(3, (t, d) => { sunset(); crowd(); kidsFront(); face(t1, 'flat'); t1.neck.rotation.x = -0.12; cu(t1, t, d, { dist: 6.6, yaw: 0.5, push: 0.3 }); lowSun(); });
// 4 The mailman reads the postcards!
S(4, (t, d) => { sunset(); crierTop(); ringUp(t, 0.12, 1); cu(crier, t, d, { dist: 8.2, yaw: 0.5, up: -1.4, ty: 0.4, fov: 38, push: 0.5 }); lowSun(); });
// 5 Only the nice ones.
S(5, (t, d) => { sunset(); crowd(); kidsFront(); face(mail, 'stache'); LETTER.visible = true; mail.aL.sh.rotation.set(-1.0, 0, -0.06); mail.aL.el.rotation.set(-0.6, 0, 0); cu(mail, t, d, { dist: 7.0, yaw: -0.5, push: 0.3, ty: -0.3 }); lowSun(); });
// 105 Grandma cheats at checkers!
S(105, (t, d) => { sunset(); crowd(); kidsFront(); crierTop({ f: 'happy' }); ringUp(t, 0.12, 2); granBench(); push([-3.5, 22, 36, 0, 9, CZ, 52], [-3.2, 21.6, 37, 0, 9.2, CZ, 50], t, d); lowSun(); });
// 205 Only against Dash, dear.
S(205, (t, d) => { sunset(); granBench('granny'); A(dash, -14.8, 22.6, toward(-14.8, 22.6, -17.85, 25), SQY); face(dash, 'coolshock'); spread(dash, 0.35); dash.neck.rotation.x = 0.1;
  push([-8, 5.4, 30, -16.3, 3.8, 23.8, 54], [-8.6, 5.3, 29.6, -16.3, 3.8, 23.8, 54], t, d); lowSun(); });
// 6 Nobody knows how she finds out. Zara thinks she has spies.
const DAYKIDS = [[() => milo, -3.2, 18.2], [() => zara, -0.2, 19.6], [() => dash, 2.8, 18.4]];
S(6, (t, d) => { md('day'); shadowHalf = 50; const x = -7 + t * 2.2; A(crier, x, 24.4, PI / 2, SQY); walkP(crier, t, 4.6, 0.3); face(crier, 'smile'); HBELL.visible = true; crier.aR.sh.rotation.set(-0.2, 0, 0.18); crier.aR.el.rotation.set(-0.5, 0, 0); bellHeld(0.1 * sin(t * 4.6));
  A(t3, 1.4, 28.8, -2.2, SQY); A(t4, -1.8, 27.4, 2.0, SQY); const hush = ramp(t, 0.9, 0.4); face(t3, hush > 0.5 ? 'flat' : 'happy'); face(t4, hush > 0.5 ? 'flat' : 'talk'); t3.neck.rotation.y = 0.6 * hush; t4.neck.rotation.y = -0.4 * hush;
  push([-4, 6.4, 8, -3, 3.4, 27, 48], [-3, 6.2, 8.8, -2, 3.4, 27, 48], t, d); });
S(6, (t, d) => { md('day'); for (const [cf, x, z] of DAYKIDS) A(cf(), x, z, PI, SQY); face(milo, 'smile'); face(dash, 'cool'); const k = Math.floor(t / 0.55) % 2; face(zara, k ? 'lookL' : 'lookR'); zara.neck.rotation.y = k ? 0.28 : -0.28; zara.body.rotation.x = 0.06;
  cu(zara, t, d, { dist: 7.6, yaw: 0.2, push: 0.5 }); }, 'Zara');
// 7 Pigeons. They see everything.
S(7, (t, d) => { md('day'); for (const [cf, x, z] of DAYKIDS) A(cf(), x, z, PI, SQY); face(zara, 'smile'); face(dash, 'cool'); dash.neck.rotation.set(-0.3, 0.2, 0); cu(dash, t, d, { dist: 7.2, yaw: -0.25, push: 0.4, up: -0.6 }); });
S(7, (t, d) => { md('day'); pigeons(_T, 0.0); const n = new THREE.Vector3(-Math.sin(0.35), 0, -Math.cos(0.35)), p = new THREE.Vector3(-12.2, 5.9, 37.6); push([p.x + n.x * 8.6, p.y + 0.6, p.z + n.z * 8.6, p.x, p.y, p.z, 36], [p.x + n.x * 7.6, p.y + 0.5, p.z + n.z * 7.6, p.x, p.y, p.z, 36], t, d); }, 'They');
S(7, (t, d) => { md('day'); for (const [cf, x, z] of DAYKIDS) A(cf(), x, z, PI, SQY); face(dash, 'cool'); dash.neck.rotation.set(-0.35, 0.3, 0.12); const h = headP(dash); cam([h.x - 2.2, h.y - 0.4, h.z - 4.2, h.x, h.y + 0.1, h.z, 34]); }, 'everything');
// 8 Every morning, she pins tonight's name on the board at the bottom of the steps. On Thursday, the board said Milo.
const BN = new THREE.Vector3(-Math.sin(0.35), 0, -Math.cos(0.35)), BP = new THREE.Vector3(-12.2, 0.3, 37.6);
const pinning = (t, k) => { const x = BP.x + BN.x * 2.3, z = BP.z + BN.z * 2.3; A(crier, x, z, 0.35, SQY); face(crier, 'happy'); crier.neck.rotation.x = -0.2;
  for (const [l, s] of [[crier.aR, 1], [crier.aL, -1]]) { l.sh.rotation.set(-1.25 - 0.15 * k, 0, s * 0.3); l.el.rotation.set(-0.15, 0, 0); } NAMEP.visible = true; NAMEP.position.y = 3.55 + 0.4 * (1 - k); };
S(8, (t, d) => { md('morning'); shadowHalf = 50; pigeons(_T, 0.4); const x = -15.6 + t * 2.4; A(crier, Math.min(x, BP.x + BN.x * 2.3), 31.6, PI / 2 - 0.3, SQY); walkP(crier, t, 4.6, 0.3); face(crier, 'happy'); push([-21, 6.2, 21, -14, 4.0, 35, 50], [-20.6, 6.1, 22, -14, 4.0, 35, 50], t, d); });
S(8, (t, d) => { md('morning'); pigeons(_T, 0.6); pinning(t, ramp(t, 0.2, 0.6)); push([BP.x + BN.x * 3.6 + 6.6, 5.4, BP.z + BN.z * 3.6 - 2.4, BP.x + 0.2, 3.9, BP.z - 0.8, 46], [BP.x + BN.x * 3.4 + 6.2, 5.3, BP.z + BN.z * 3.4 - 2.2, BP.x + 0.2, 3.9, BP.z - 0.8, 46], t, d); }, 'pins');
S(8, (t, d) => { md('morning'); pigeons(_T, 0.2); NAMEP.visible = true; const c = BP.clone().add(new THREE.Vector3(0, 3.9, 0)); push([c.x + BN.x * 7.5, c.y + 0.3, c.z + BN.z * 7.5, c.x, c.y - 0.6, c.z, 34], [c.x + BN.x * 6.4, c.y + 0.25, c.z + BN.z * 6.4, c.x, c.y - 0.55, c.z, 34], t, d); }, 'Thursday');
// 9 I knew exactly which secret it was.
S(9, (t, d) => { md('morning'); NAMEP.visible = true; pigeons(_T, 0.3); A(milo, BP.x + BN.x * 4.2 + 0.6, BP.z + BN.z * 4.2, 0.35, SQY); face(milo, 'shock'); milo.neck.rotation.x = -0.12; cu(milo, t, d, { dist: 6.4, yaw: 1.0, push: 0.5, ty: 0.1 }); });
// 10 I still sleep with a night-light. It is a little yellow duck. His name is Gerald.
S(10, (t, d) => { room(); asleep(); gerald(NS.x, NS.h, NS.z, -PI / 2, 1); push([406.4, 9.4, 11.4, 413.0, 2.6, 2.6, 44], [406.9, 9.0, 10.4, 413.0, 2.6, 2.6, 44], t, d); sunFrom(-10, 40, -40); });
S(10, (t, d) => { room(); asleep(); gerald(NS.x, NS.h, NS.z, -PI / 2, 1); push([NS.x - 4.6, NS.h + 1.4, NS.z + 1.2, NS.x, NS.h + 0.65, NS.z, 32], [NS.x - 3.8, NS.h + 1.2, NS.z + 1.0, NS.x, NS.h + 0.65, NS.z, 32], t, d); sunFrom(-10, 40, -40); }, 'yellow');
// 11 Nobody knows about Gerald. Not even Zara and Dash.
S(11, (t, d) => { md('morning'); A(milo, -1.2, 22.4, PI + 0.2, SQY); face(milo, 'lookL'); A(zara, -7.4, 27.0, 1.2, SQY); A(dash, -4.0, 27.8, -1.9, SQY); face(zara, 'happy'); face(dash, 'cool');
  push([-3.5, 5.6, 14.5, -2.6, 4.2, 24, 44], [-3.4, 5.5, 15.3, -2.6, 4.2, 24, 44], t, d); });
// 12 She always shouts your biggest secret. So you need a bigger one. Before sunset.
S(12, (t, d) => { md('morning'); A(milo, -1.2, 22.4, -2.55, SQY); face(milo, 'flat'); A(zara, -3.2, 19.4, 0.59, SQY); face(zara, 'smile'); const k = ramp(t, 0.4, 0.4); zara.aR.sh.rotation.set(-2.5 * k, 0, 0.25 * k); zara.aR.el.rotation.set(-0.2 * k, 0, 0);
  cu(zara, t, d, { dist: 7.4, yaw: -0.9, push: 0.5, ty: -0.1 }); });
// 13 So I made one. At breakfast, I told Mom I broke her favorite vase. Two years ago.
const porch = () => { A(milo, -26.4, -17.0, PI / 2 + 0.1, 1.2); A(mom, -21.2, -17.0, -PI / 2 - 0.1, 1.2); momMug(); };
S(13, (t, d) => { md('morning'); A(milo, -24.2, -9.0, 0.1, WALK); face(milo, 'flat'); milo.body.rotation.x = 0.06; cu(milo, t, d, { dist: 7.2, yaw: 0.25, push: 0.5, ty: 0.2 }); sunFrom(20, 50, 40); });
S(13, (t, d) => { md('morning'); porch(); face(milo, 'shock'); face(mom, 'smile'); milo.aL.sh.rotation.set(-0.6, 0, -0.5); push([-25.4, 4.8, -4.4, -25.0, 3.8, -17.4, 54], [-25.4, 4.7, -5.4, -25.0, 3.8, -17.4, 52], t, d); sunFrom(20, 50, 40); }, 'breakfast');
S(13, (t, d) => { md('morning'); porch(); face(milo, 'flat'); face(mom, 'smile'); cu(milo, t, d, { dist: 7.0, yaw: -0.6, push: 0.4 }); sunFrom(20, 50, 40); }, 'Two');
// 14 I know, sweetie. I glued it.
S(14, (t, d) => { md('morning'); porch(); face(milo, 'flat'); face(mom, 'happy'); cu(mom, t, d, { dist: 7.0, yaw: 0.6, push: 0.4 }); sunFrom(20, 50, 40); });
S(14, (t, d) => { md('morning'); porch(); face(mom, 'happy'); const v = new THREE.Vector3(-28.2, 4.4, -18.2); push([v.x + 1.6, v.y + 0.9, v.z + 6.4, v.x, v.y + 0.3, v.z, 34], [v.x + 1.3, v.y + 0.8, v.z + 5.4, v.x, v.y + 0.3, v.z, 34], t, d); sunFrom(20, 50, 40); }, 'glued');
// 15 At lunch, I walked across the whole square backwards, in Grandma's flowery hat.
const BW = (t) => [-10 + t * 1.5, 22.6];
function backwards(t) { const [x, z] = BW(t); A(milo, x, z, -PI / 2, SQY); walkP(milo, -t, 4.2, 0.28); FHAT.visible = true; face(milo, 'flat'); milo.aR.sh.rotation.z = 0.25; milo.aL.sh.rotation.z = -0.25; }
function lunchCrowd(T) { for (const [c, x, z, ry] of [[t2, -6, 31.5, PI], [t5, 5, 31.5, PI + 0.3], [k1, 9, 15.5, -0.5], [baker, -16, 30.5, 2.5], [mail, 13, 28, -2.2], [t4, -17, 18, 1.0]]) { A(c, x, z, ry, SQY); face(c, 'shock'); c.neck.rotation.y = lookAt(c, BW(T - LN[15].start)[0], 22.6); } }
S(15, (t, d) => { md('day'); shadowHalf = 50; backwards(_T - LN[15].start); lunchCrowd(_T); A(zara, 14, 18.6, -PI / 2 - 0.3, SQY); A(dash, 15.6, 21.2, -PI / 2 + 0.2, SQY); face(zara, 'flat'); face(dash, 'coolshock'); push([-2, 19, -1, -6, 1.2, 23, 50], [-2, 18, 0, -6, 1.2, 23, 50], t, d); });
S(15, (t, d) => { md('day'); backwards(_T - LN[15].start); lunchCrowd(_T); const x = milo.root.position.x; cam([x - 6.5, 4.4, 15.4, x + 0.4, 3.6, 22.6, 44]); }, 'backwards');
S(15, (t, d) => { md('day'); backwards(_T - LN[15].start); const x = milo.root.position.x; cam([x - 5.6, 6.2, 18.6, x + 0.2, 5.4, 22.6, 38]); }, 'flowery');
// 16 That's not a secret, Milo. Everybody saw.
S(16, (t, d) => { md('day'); A(zara, 14, 18.6, -PI / 2 - 0.3, SQY); A(dash, 15.6, 21.2, -PI / 2 + 0.2, SQY); face(zara, 'flat'); face(dash, 'cool'); cu(zara, t, d, { dist: 7.2, yaw: -0.2, push: 0.4 }); });
// 17 That was just weird.
S(17, (t, d) => { md('day'); A(zara, 14, 18.6, -PI / 2 - 0.3, SQY); A(dash, 15.6, 21.2, -PI / 2 + 0.2, SQY); face(zara, 'flat'); face(dash, 'cool'); dash.neck.rotation.z = 0.12; cu(dash, t, d, { dist: 7.0, yaw: 0.3, push: 0.4 }); });
// 117 At three, I told the baker I was the one who licked all the cupcakes in his window. He said that was Dash.
const bakery = () => { A(baker, 10.2, -10.0, -1.1, WALK); A(milo, 6.6, -8.2, 2.03, WALK); face(milo, 'flat'); face(baker, 'smile'); };
S(117, (t, d) => { md('day'); bakery(); push([3.4, 5.6, 1.0, 8.6, 3.8, -11, 46], [3.6, 5.5, 0.2, 8.6, 3.8, -11, 46], t, d); });
S(117, (t, d) => { md('day'); bakery(); push([2.6, 4.4, -12.2, 2.6, 3.5, -19.6, 40], [2.6, 4.3, -13.0, 2.6, 3.5, -19.6, 40], t, d); }, 'licked');
S(117, (t, d) => { md('day'); A(baker, 5.4, -10.2, -1.2, WALK); face(baker, 'flat'); A(milo, 9.6, -8.6, 2.2, WALK); A(dash, 1.4, -9.2, 0, WALK); FROST.visible = true; face(dash, 'cool'); dash.neck.rotation.set(-0.25, 0, 0.1);
  push([3.0, 5.0, 2.4, 3.6, 3.6, -9.6, 44], [3.1, 4.9, 1.6, 3.6, 3.6, -9.6, 44], t, d); }, 'He');
// 217 Allegedly.
S(217, (t, d) => { md('day'); A(dash, 1.4, -9.2, 0, WALK); FROST.visible = true; face(dash, 'cool'); dash.neck.rotation.z = -0.1; cu(dash, t, d, { dist: 6.4, yaw: 0.15, push: 0.3 }); });
// 18 By five o'clock, I had nothing. The sun was going down, and the whole town was in the square.
const BENCH2 = () => { Fl(milo, 17.85, 2.93, 31, 0, -PI / 2, 0); sitP(milo, 1.45); face(milo, 'sad'); milo.aR.sh.rotation.set(-0.35, 0, 0.08); milo.aL.sh.rotation.set(-0.35, 0, -0.08); milo.aR.el.rotation.set(-0.5, 0, 0); milo.aL.el.rotation.set(-0.5, 0, 0); milo.neck.rotation.x = 0.25; };
S(18, (t, d) => { md('dusk2'); BENCH2(); push([10.4, 5.4, 34.6, 17.6, 3.8, 31, 42], [11.2, 5.2, 34.2, 17.6, 3.8, 31, 42], t, d); });
S(18, (t, d) => { sunset(); shadowHalf = 70; push([-4, 15.6, 51, -40, 10, -40, 48], [-4, 15.2, 50, -40, 9.6, -40, 48], t, d); SUNSET.position.set(-58, 16 - 4 * sm(t / d), -210); }, 'sun');
S(18, (t, d) => { sunset(); shadowHalf = 60; crowd(); kidsFront({ m: 'sad', z: 'flat', d: 'cool' }); granBench(); for (const [cf, x, z] of CROWD) cf().neck.rotation.x = -0.2; push([22, 24, 16, 0, 2, 33, 50], [21, 23, 17, 0, 2, 33, 50], t, d); lowSun(); }, 'whole');
// 19 The crier climbed the steps. She rang her bell. Once. Twice. Three times.
S(19, (t, d) => { sunset(); crowd(); kidsFront({ m: 'sad' }); const z = Math.min(44 + t * 2.4, CZ); A(crier, 0, z, 0, stairY(z + 1.3)); walkP(crier, t, 5, 0.3); face(crier, 'happy'); HBELL.visible = true; crier.aR.sh.rotation.set(-0.35, 0, 0.18); crier.aR.el.rotation.set(-0.5, 0, 0); bellHeld(0.15 * sin(t * 5));
  shadowHalf = 40; cam([-9.4, 13.4, 58.4, 0, rampY(z) + 3.4, z, 42]); lowSun(); });
S(19, (t, d) => { sunset(); crierTop({ f: 'happy' }); ringUp(_T, ringBeats(_T, [WT(19, 'Once'), WT(19, 'Twice')])); push([-3.2, 9.6, 47.6, 0, 13.0, CZ, 38], [-2.8, 9.8, 48.6, 0, 13.0, CZ, 36], t, d); lowSun(); }, 'rang');
S(19, (t, d) => { sunset(); crowd({ f: () => 'flat' }); kidsFront({ m: 'shock', z: 'flat', d: 'cool' }); granBench(); crierTop(); ringUp(_T, ringBeats(_T, [WT(19, 'Three')])); shadowHalf = 50; push([-3.8, 17.6, 58.9, 0, 1.5, 28, 50], [-3.8, 17.9, 58.9, 0, 1.5, 28, 50], t, d); lowSun(); }, 'Three');
// 20 Tonight's secret! Milo still sleeps with a night-light!
S(20, (t, d) => { sunset(); crierTop(); ringUp(t, 0.12); crier.neck.rotation.x = -0.12; cu(crier, t, d, { dist: 8.0, yaw: 0.1, up: -1.6, ty: 0.4, fov: 38, push: 0.6 }); lowSun(); });
S(20, (t, d) => { sunset(); crowd(); kidsFront({ m: 'shock', z: 'shock', d: 'coolshock' }); cu(milo, t, d, { dist: 6.8, yaw: 0.35, push: 0.7, up: 0.3 }); lowSun(); }, 'Milo');
S(20, (t, d) => { sunset(); crowd({ f: () => 'shock', look: (c) => lookAt(c, MP[0], MP[1]) }); kidsFront({ m: 'shock', z: 'shock', d: 'coolshock' }); zara.neck.rotation.y = 0.36; dash.neck.rotation.y = -0.45; shadowHalf = 50; push([2, 9.4, 47, 1, 2.6, 30, 50], [2, 9.0, 46, 1, 2.6, 30, 50], t, d); lowSun(); }, 'night-light');
// 21 It is shaped like a duck! And its name is Gerald!
S(21, (t, d) => { sunset(); crierTop(); ringUp(t, 0.12, 1); crier.root.rotation.y = PI + 0.25; cu(crier, t, d, { dist: 7.4, yaw: -0.35, up: -1.2, ty: 0.4, fov: 38, push: 0.5 }); lowSun(); });
S(21, (t, d) => { sunset(); crowd({ look: (c) => lookAt(c, MP[0], MP[1]) }); kidsFront({ m: 'sad', z: 'flat', d: 'coolshock' }); zara.neck.rotation.y = 0.36; dash.neck.rotation.y = -0.45; milo.neck.rotation.x = 0.3; cu(milo, t, d, { dist: 6.4, yaw: 0.4, push: 0.4, up: 0.6 }); lowSun(); }, 'duck');
S(21, (t, d) => { sunset(); crowd({ f: () => 'flat' }); kidsFront({ m: 'sad', z: 'flat', d: 'cool' }); granBench('grannyshock'); crierTop({ f: 'happy' }); ringUp(t, 0.6); shadowHalf = 55; push([7.4, 7.6, 23.0, 0, 8.6, 54, 46], [7.0, 7.4, 24.0, 0, 8.8, 54, 46], t, d); lowSun(); }, 'Gerald');
// 22 Nobody laughed. That was the worst part. Nobody said anything at all. They just went home.
S(22, (t, d) => { md('dusk2'); crowd({ f: () => 'flat', look: (c) => lookAt(c, MP[0], MP[1]) }); kidsFront({ m: 'sad', z: 'flat', d: 'cool' }); zara.neck.rotation.y = 0.36; dash.neck.rotation.y = -0.45; shadowHalf = 50; push([-6, 6.8, 42.6, 1, 3.4, 30, 50], [-5.6, 6.6, 42.0, 1, 3.4, 30, 50], t, d); });
S(22, (t, d) => { md('dusk2'); kidsFront({ m: 'sad', z: 'flat', d: 'cool' }); milo.neck.rotation.x = 0.35; zara.neck.rotation.y = 0.36; dash.neck.rotation.y = -0.45; cu(milo, t, d, { dist: 6.2, yaw: 0.2, push: 0.3, up: 0.8 }); }, 'worst');
S(22, (t, d) => { md('dusk2'); crowd({ f: () => 'flat', look: (c) => lookAt(c, MP[0], MP[1]) }); kidsFront({ m: 'sad' }); const h = headP(mom); push([h.x + 6, h.y + 0.6, h.z + 4, h.x + 4, h.y - 0.4, h.z - 2, 40], [h.x - 2, h.y + 0.6, h.z + 4.6, h.x - 4, h.y - 0.4, h.z - 2, 40], t, d); }, 'Nobody', 1);
S(22, (t, d) => { md('dusk2'); shadowHalf = 70; for (const [cf, x, z] of CROWD) { const c = cf(), v = 2.4, zz = z - t * v; A(c, x * (1 + t * 0.06), zz, PI, SQY); walkP(c, t + x * 0.3, 4.6, 0.3); face(c, 'flat'); }
  A(milo, MP[0], MP[1], PI, SQY); face(milo, 'sad'); push([1, 30, 52, 1, 0, 28, 52], [1, 33, 54, 1, 0, 26, 54], t, d); }, 'They');
// 23 So did I. I put Gerald in a drawer. I did not even turn him on. And I sat at my window in the dark.
S(23, (t, d) => { md('dusk2'); shadowHalf = 40; const x = -12 - t * 2.0; A(milo, x, NW, -PI / 2, WALK); walkP(milo, t, 4.4, 0.3); face(milo, 'sad'); milo.neck.rotation.x = 0.3; cam([x - 8.4, 4.0, NW + 3.6, x + 1, 3.8, NW, 40]); });
const putAway = (k, close) => { A(milo, NS.x - 3.9, NS.z - 0.2, PI / 2, 0); face(milo, 'sad'); milo.neck.rotation.x = 0.45; milo.body.rotation.x = 0.14; milo.aR.sh.rotation.set(-0.9, 0, 0.12); milo.aR.el.rotation.set(-0.35, 0, 0);
  drawer(close); gerald(DRAWER.position.x - 0.15, 1.16, NS.z, -PI / 2, 0, 0.72); };
const drawerCam = (t, d) => push([411.0, 6.6, -3.6, 413.0, 1.3, -0.6, 42], [411.1, 6.3, -3.3, 413.0, 1.3, -0.6, 40], t, d);
S(23, (t, d) => { room(); putAway(0, 1 - ramp(t, d - 0.8, 0.6)); drawerCam(t, d); sunFrom(-10, 40, -40); }, 'Gerald');
S(23, (t, d) => { room(); A(milo, NS.x - 3.9, NS.z - 0.2, PI / 2, 0); face(milo, 'sad'); milo.neck.rotation.x = 0.25; drawer(0); const h = headP(milo); push([h.x + 5.2, h.y + 0.6, h.z - 3.2, h.x, h.y - 0.6, h.z, 36], [h.x + 4.6, h.y + 0.5, h.z - 2.8, h.x, h.y - 0.6, h.z, 36], t, d); sunFrom(-10, 40, -40); }, 'not');
S(23, (t, d) => { room(); miloSits('sad'); behindWin(t, d); sunFrom(10, 40, -40); }, 'sat');
// 24 Then, across the street, a little light came on. A star, in Zara's window.
S(24, (t, d, wt) => { room(); miloSits('sad'); NLSET(_T > WT(24, 'light') + 0.1 ? ['zara'] : []); behindWin(t, d, [WXC + 1.4, 6.6, 4.0, WXC - 1, 5.0, -40, 50], [WXC + 1.3, 6.5, 3.2, WXC - 1, 5.0, -40, 50]); sunFrom(10, 40, -40); });
S(24, (t, d) => { room(); NLSET(['zara']); across(398.6, t, d); }, 'star');
// 25 Then a rocket, in Dash's. A moon at Grandma's. A fish. A tiny lighthouse. One by one, all over town, the windows lit up.
S(25, (t, d) => { room(); NLSET(_T > LN[25].start + 0.15 ? ['zara', 'dash'] : ['zara']); across(430.1, t, d, -12, 34); });
const MAIN = (names) => { night(); NLSET(names); shadowHalf = 50; };
S(25, (t, d) => { MAIN(_T > WT(25, 'moon') + 0.1 ? ['gran'] : []); push([-56.4, 6.0, -7, -55.2, 6.0, -19.7, 34], [-56.2, 6.0, -8.4, -55.2, 6.0, -19.7, 32], t, d); }, 'moon');
S(25, (t, d) => { MAIN(['gran', ..._T > WT(25, 'fish') + 0.1 ? ['fish'] : []]); push([25.4, 5.6, -10, 26.6, 5.2, -19.7, 36], [25.6, 5.6, -11.2, 26.6, 5.2, -19.7, 34], t, d); }, 'fish');
S(25, (t, d) => { MAIN(['gran', 'fish', ..._T > WT(25, 'lighthouse') + 0.1 ? ['lighthouse'] : []]); push([3.4, 5.0, -10.4, 2.6, 4.8, -19.7, 34], [3.2, 5.0, -11.6, 2.6, 4.8, -19.7, 32], t, d); }, 'lighthouse');
S(25, (t, d) => { const n = 3 + Math.floor((_T - WT(25, 'One')) / 0.45); MAIN(TOWN.slice(0, Math.max(3, Math.min(TOWN.length, n)))); shadowHalf = 70; push([-26, 22, 26, -36, 5, -20, 60], [-27, 21, 24.6, -36, 5, -20, 60], t, d); }, 'One');
// 26 They weren't laughing at me. They were keeping me company.
S(26, (t, d) => { room(); NLSET(ACROSS); miloSits(_T > WT(26, 'keeping') ? 'happy' : 'sad'); milo.neck.rotation.x = -0.05; outWin(t, d, [WXC + 0.3, 4.4, -14.6, WXC, 4.4, -6, 34], [WXC + 0.25, 4.35, -13.6, WXC, 4.4, -6, 34]); });
// 27 I took Gerald out of the drawer, and I put him right in the middle of my window.
S(27, (t, d) => { room(); NLSET(ACROSS); const k = ramp(t, 0.1, 0.6); A(milo, NS.x - 3.9, NS.z - 0.2, PI / 2, 0); face(milo, 'smile'); milo.neck.rotation.x = 0.4; milo.body.rotation.x = 0.14; drawer(k); milo.aR.sh.rotation.set(-0.9, 0, 0.12); milo.aR.el.rotation.set(-0.35, 0, 0);
  gerald(DRAWER.position.x - 0.15, 1.16, NS.z, -PI / 2, 0, 0.72); drawerCam(t, d); sunFrom(-10, 40, -40); });
S(27, (t, d) => { room(); NLSET(ACROSS); miloSits('happy'); const k = ramp(t, 0.15, 0.5); milo.aR.sh.rotation.set(-0.5 - 0.9 * (1 - k * 0.4), 0, 0.12); gerald(WXC, 3.5, -7.85, PI, ramp(t, 0.9, 0.35));
  outWin(t, d, [WXC + 0.4, 7.4, -17.6, WXC, 4.9, -6, 40], [WXC + 0.3, 7.2, -16.2, WXC, 4.9, -6, 40]); }, 'middle');
// 28 And then, from the town hall steps, the bell rang one more time.
S(28, (t, d) => { night(); NLSET(TOWN); crierTop({ f: 'smile' }); ringUp(t, 0.05); shadowHalf = 50; push([7, 5.4, 33, 0, 9.4, 56, 46], [6.4, 5.6, 35, 0, 9.6, 56, 44], t, d); });
S(28, (t, d) => { night(); crierTop({ f: 'happy' }); ringUp(_T, ringBeats(_T, [WT(28, 'rang') + 0.1])); const h = wpos(HBSW); push([h.x - 2.6, h.y - 0.4, h.z - 5.2, h.x, h.y - 0.6, h.z, 34], [h.x - 2.3, h.y - 0.4, h.z - 4.6, h.x, h.y - 0.6, h.z, 34], t, d); }, 'bell');
// 29 And Mister Pell has always had one too!
S(29, (t, d) => { night(); crierTop(); ringUp(t, 0.12); crier.neck.rotation.x = -0.15; cu(crier, t, d, { dist: 7.6, yaw: -0.1, up: -1.4, ty: 0.4, fov: 38, push: 0.6 }); });
// 30 Mister Pell's window went dark. Very fast.
S(30, (t, d) => { room(); NLSET(_T < WT(30, 'dark') + 0.05 ? ACROSS : ACROSS.filter(n => n !== 'pellX')); across(375.9, t, d, -12, 26); });
// 31 Two minutes later, it came back on.
S(31, (t, d) => { room(); NLSET(_T > WT(31, 'back') + 0.1 ? ACROSS : ACROSS.filter(n => n !== 'pellX')); miloSits(_T > WT(31, 'back') + 0.3 ? 'happy' : 'smile'); gerald(WXC, 3.5, -7.85, PI, 1); behindWin(t, d, [WXC + 3.2, 6.4, 3.4, 388, 4.6, -46, 52], [WXC + 3.0, 6.3, 2.8, 388, 4.6, -46, 52]); sunFrom(10, 40, -40); });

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => t1, mom: () => mom, crier: () => crier }, MILO_TALKS = new Set([]), MOUTH = { mochi: 'shock', gran: 'grannyshock', dash: 'coolshock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mailman: 'stachetalk', crier: 'shout' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (Milo's room, the street outside its window) must never show up on the horizon of the town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); inDoor.rotation.y = 0;
  oreset(); sreset(); SUNSET.position.set(-70, 26, -230);
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull();
  cast.forEach(c => { if (!c.floating) ground(c); });
  if (HBELL.visible) bellHeld(HBSW.rotation.x);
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
