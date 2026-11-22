// ====================== NOBODY STANDS: shots cut on the narration's word timings ======================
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
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + Math.cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const wide = (c, t, d, dist = 12, o = {}) => cu(c, t, d, { dist, fov: 46, ty: -1.2, up: -0.6, ...o });
const inHand = (c, o, dd = 1.5, arm = 'aR') => { c[arm].el.updateWorldMatrix(true, false); o.visible = true; o.position.copy(c[arm].el.localToWorld(new THREE.Vector3(0, -dd, 0))); return o; };
const SW = -8.9, SWY = 0.3, RDY = 0.12;
const stroll = (c, x, z, ry, t, y = SWY, f = 5) => { A(c, x, z, ry, y); walkP(c, t, f, 0.35); return c; };
const carry = (c) => { PIL[c.o.name].visible = true; for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(-1.25, 0, s * 0.04); l.el.rotation.set(-0.3, 0, 0); } };
const asleep = (skip = []) => { for (const n of [...RING, 'mochi']) { const c = ALL.find(c => c.o.name === n); if (!skip.includes(n)) Bed(c); } };
const headOf = (n) => { const s = SPOT[n]; return new THREE.Vector3(s.x + Math.cos(s.a) * 2.25, SQ.y + BEDY + 0.3, s.z + Math.sin(s.a) * 2.25); };
function topCu(n, t, d, o = {}) { const s = SPOT[n], h = headOf(n), b = (o.back ?? 3) , H = (o.h ?? 8.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x - Math.cos(s.a) * b + (o.sx ?? 0), h.y + H, h.z - Math.sin(s.a) * b, h.x + (o.tx ?? 0), h.y, h.z + (o.tz ?? 0), o.fov ?? 36]); }
const night = () => { mood('night'); nightSq(); };
const MG = [-24, SW], XT = WT(12, 'drew') + 0.25;                                              // the gate of number seven

// 0 In this town, nobody sleeps indoors.
S(0, (t, d) => { mood('dusk'); shadowHalf = 60; nightSq(); sqLight.intensity = 120; asleep(['milo', 'mom']); Bed(milo, 'smile'); Bed(mom, 'smile'); cam(mixv([20, 34, 86, 20, 2, 30, 56], [20, 30, 80, 20, 2, 30, 56], sm(t / d))); });
// 1 Every night, when the sun goes down, we carry our pillows to the town square. All of us. And we sleep there, together, under the stars.
const walkIn = (t, z0) => { const z = Math.min(z0 + t * 1.2, 23); for (const [c, x, dz, ph] of [[mom, 17.8, 0, 0], [milo, 22.2, -1.2, 0.5], [gran, 17.8, -5.4, 1], [mochi, 22.2, -6.6, 1.6]]) { A(c, x, z + dz, 0, 0.2); if (z < 23) walkP(c, t + ph, 4.6, 0.35); carry(c); face(c, 'smile'); } return z; };
S(1, (t, d) => { mood('dusk'); const z = walkIn(t, 18.2); cam(mixv([21.6, 4.6, 35, 20, 3.4, 19, 58], [21.4, 4.6, 36.5, 20, 3.4, 21, 58], sm(t / d))); });
S(1, (t, d) => { mood('dusk'); shadowHalf = 60; nightSq(); sqLight.intensity = 120; walkIn(t, 19.4); for (const n of ['zara', 'dash', 'mail', 't2', 'k1', 'k2', 'painter', 't1']) Bed(ALL.find(c => c.o.name === n), n === 'dash' ? 'cool' : n === 'mail' ? 'stache' : 'smile'); cam(mixv([20, 26, 72, 20, 2, 24, 56], [20, 24, 68, 20, 2, 24, 56], sm(t / d))); }, 'All');
S(1, (t, d) => { night(); asleep(); cam(mixv([20, 60, 33.4, 20, 0, 36, 40], [20, 52, 33.4, 20, 0, 36, 40], sm(t / d))); }, 'And');
// 2 Grandma snores. The mailman sleeps with his hat on. Dash sleeps in his sunglasses.
S(2, (t, d) => { night(); asleep(); gran.body.rotation.x = sin(t * 3) * 0.015; snore(headOf('gran'), t); topCu('gran', t, d); });
S(2, (t, d) => { night(); asleep(); topCu('mail', t, d); }, 'The');
S(2, (t, d) => { night(); asleep(); topCu('dash', t, d); }, 'Dash');
// 3 I'm not asleep. I'm resting.
S(3, (t, d) => { night(); asleep(); setFace(dash, 'cool'); dash.neck.rotation.x = 0.3; topCu('dash', t, d, { h: 7.4 }); });
// 4 Mochi sleeps in the middle, because she kicks.
S(4, (t, d) => { night(); asleep(); const k = sin(t * 9); mochi.lR.sh.rotation.x = -0.9 * Math.max(0, k); mochi.lL.sh.rotation.x = -0.9 * Math.max(0, -k); mochi.aR.sh.rotation.z = 0.9; mochi.aL.sh.rotation.z = -0.9; topCu('mochi', t, d, { h: 12, back: 5, fov: 42 }); });
// 5 Nobody locks a door. Nobody stays home. That's the rule.
S(5, (t, d) => { mood('dusk'); H_MILO.door.rotation.y = -0.5 - 0.06 * sin(t * 1.4); fill(-23, 5, -15, 24); cam(mixv([-22.2, 5, -6.5, -24, 5, -19.8, 54], [-22.5, 5, -8, -24, 5, -19.8, 54], sm(t / d))); });
S(5, (t, d) => { mood('dusk'); shadowHalf = 50; cam(mixv([-78, 6, 6, -40, 4, -14, 54], [-74, 6, 6, -40, 4, -14, 54], sm(t / d))); }, 'Nobody', 1);
S(5, (t, d) => { mood('dusk'); cam(mixv([106.4, 4.8, -7.5, 106, 4.4, -28, 46], [106.3, 4.7, -9, 106, 4.4, -28, 46], eo(t / d))); }, "That's");
// 6 I asked Mom why.
const ask = (t, mf = 'smile') => { A(milo, MG[0] - 3.0, SW, 0.25); A(mom, MG[0] + 3.0, SW, -0.22); carry(milo); carry(mom); face(milo, mf); milo.neck.rotation.set(-0.2, 0.5, 0); mom.neck.rotation.y = -0.35; };
S(6, (t, d) => { mood('dusk'); ask(t); cam(mixv([-23.6, 4.8, 9.6, -24, 3.8, SW, 58], [-23.7, 4.7, 8.6, -24, 3.8, SW, 58], sm(t / d))); });
// 7 The houses need the night to themselves.
S(7, (t, d) => { mood('dusk'); ask(t); cu(mom, t, d, { dist: 7.4, yaw: 0.1 }); });
// 8 Which is not an answer. That's a riddle.
S(8, (t, d) => { mood('dusk'); ask(t, 'flat'); milo.neck.rotation.set(0, 0, 0); cu(milo, t, d, { dist: 7.2, yaw: -0.1 }); });
S(8, (t, d) => { mood('dusk'); ask(t, 'flat'); cam(mixv([-25.6, 2.2, 0.5, -24, 8.5, -20, 56], [-25.4, 2.2, -0.5, -24, 9, -20, 56], sm(t / d))); }, "That's");
// 9 Then I started noticing things. In the morning, our doormat was crooked. The mailbox was on the wrong side. One time, our whole house was facing the bakery.
S(9, (t, d) => { mood('dawn'); A(milo, MG[0], SW, 0.1); face(milo, 'flat'); milo.neck.rotation.z = 0.1; cu(milo, t, d, { dist: 7.2, push: 1.0 }); });
S(9, (t, d) => { mood('dawn'); H_MILO.mat.rotation.y = 0.5; H_MILO.mat.position.x = 0.5; fill(-22.6, 4.4, -15.2, 30); cam(mixv([-23.2, 5.6, -13.2, -23.8, 1.4, -18.4, 40], [-23.3, 5.2, -13.6, -23.8, 1.4, -18.4, 40], eo(t / d))); }, 'In');
S(9, (t, d) => { mood('dawn'); MBOX.position.set(-28.4, 0, -10.9); MBOX.rotation.y = PI; A(milo, MG[0] - 0.4, SW, -0.6); face(milo, 'flat'); milo.neck.rotation.y = -0.3; cam(mixv([-25, 4.4, 4, -26.6, 3.2, -10, 50], [-25.4, 4.3, 3, -26.6, 3.2, -10, 50], sm(t / d))); }, 'The', 1);
S(9, (t, d) => { mood('dawn'); shadowHalf = 44; where('milo', 0, { yaw: PI / 2 }); A(milo, MG[0] - 5, -4, PI - 0.3, RDY); A(mom, MG[0] - 0.4, -3.4, PI + 0.2, RDY); for (const c of [milo, mom]) { face(c, 'shock'); c.neck.rotation.x = -0.25; } cam(mixv([-22, 6.4, 14, -23, 6, -22, 56], [-22.2, 6.2, 12.5, -23, 6.2, -22, 56], sm(t / d))); }, 'One');
// 10 Zara said I was imagining it. Dash said, obviously, ghosts.
const YD = [116, -20];
S(10, (t, d) => { mood('day'); A(zara, YD[0] - 2.4, YD[1], 0.2, RDY); face(zara, 'smile'); zara.aR.sh.rotation.set(-0.5, 0, 0.32); zara.aL.sh.rotation.set(-0.5, 0, -0.32); zara.aR.el.rotation.x = zara.aL.el.rotation.x = -0.75; zara.neck.rotation.z = 0.12; cu(zara, t, d, { dist: 7.6, ty: -0.3 }); });
const ghost = (t) => { A(dash, YD[0] + 2.4, YD[1], -0.2, RDY); dash.aR.sh.rotation.set(-1.5, 0, 0.5); dash.aL.sh.rotation.set(-1.5, 0, -0.5); dash.aR.el.rotation.x = dash.aL.el.rotation.x = -0.6 + sin(t * 10) * 0.12; };
S(10, (t, d) => { mood('day'); ghost(t); cu(dash, t, d, { dist: 8.2, ty: -0.5, fov: 40 }); }, 'Dash');
// 11 Obviously.
S(11, (t, d) => { mood('day'); ghost(t); cu(dash, t, d, { dist: 6.8, yaw: -0.15 }); });
// 12 So I ran a test. I drew a chalk X on our front step before bed. In the morning, the X was around the back.
S(12, (t, d) => { mood('dusk'); A(milo, MG[0], SW, 0.1); face(milo, 'happy'); pointP(milo, -2.6); milo.neck.rotation.z = -0.08; cu(milo, t, d, { dist: 7.4, ty: -0.2 }); });
S(12, (t, d) => { mood('dusk'); A(milo, MG[0] + 3.4, -14.2, -0.7, 0); face(milo, 'smile'); milo.neck.rotation.set(0.3, -0.2, 0); fill(-22.4, 4.2, -12.4, 30); cam(mixv([-23.4, 5, -9.6, -23.9, 1.3, -15.6, 40], [-23.5, 4.4, -10.4, -23.9, 1.3, -15.6, 38], eo(t / d))); }, 'I', 1);
S(12, (t, d) => { mood('dawn'); shadowHalf = 44; where('milo', 0, { yaw: PI }); A(milo, MG[0], -5, PI, RDY); face(milo, 'shock'); cam(mixv([-22.6, 6, 12, -24, 6.4, -22, 54], [-22.8, 5.8, 10.5, -24, 6.6, -22, 54], sm(t / d))); }, 'In');
S(12, (t, d) => { mood('dawn'); where('milo', 0, { yaw: PI }); fill(-22.6, 4.2, -40, 30); cam(mixv([-23.2, 5.2, -43.6, -24, 1.2, -36.4, 40], [-23.4, 4.6, -42.8, -24, 1.2, -36.4, 38], eo(t / d))); }, 'the', 1);
// 13 So one night, I didn't sleep. I waited until Grandma started snoring. And I crept back home.
S(13, (t, d) => { night(); asleep(['milo']); Bed(milo, 'flat'); topCu('milo', t, d); });
S(13, (t, d) => { night(); asleep(['milo']); Bed(milo, t % 1.2 > 0.6 ? 'flat' : 'smile'); snore(headOf('gran'), t); topCu('gran', t, d, { h: 9.5 }); }, 'I', 1);
S(13, (t, d) => { night(); const z = 24 - t * 2.2; A(milo, 20, z, PI, 0.2); walkP(milo, t, 4.2, 0.28); milo.body.rotation.x = 0.12; face(milo, 'flat'); milo.neck.rotation.y = sin(t * 2.4) * 0.45; fill(21.5, 4, z - 5, 22); cam(mixv([21.6, 3.4, 9, 20, 3.6, 22, 46], [21.4, 3.4, 6, 20, 3.6, 19, 46], sm(t / d))); }, 'And');
// 14 Our street was quiet. And our house was gone.
S(14, (t, d) => { mood('night'); shadowHalf = 50; away(1); A(milo, -6 - t * 1.6, SW, -PI / 2); walkP(milo, t, 4.4, 0.3); cam(mixv([4, 7, 9, -34, 3.5, -16, 54], [0, 7, 9, -38, 3.5, -16, 54], sm(t / d))); });
const lot = (t, f = 'shock') => { mood('night'); away(1); A(milo, MG[0], SW, PI); face(milo, f); };
S(14, (t, d) => { lot(t); shadowHalf = 40; cam(mixv([-22.4, 6.4, 6, -24, 2.6, -20, 54], [-22.6, 5.8, 3.5, -24, 2.4, -20, 54], sm(t / d))); }, 'And');
// 15 Not broken. Not burned. Just gone. A square of flat grass, a doormat, and a mailbox.
S(15, (t, d) => { lot(t); milo.root.rotation.y = 0.3; fill(-22.5, 4.5, -4, 26); cu(milo, t, d, { dist: 7.2, yaw: -0.1, push: 1.2 }); });
S(15, (t, d) => { lot(t); fill(-24, 9, -20, 60); cam(mixv([-24, 16, -9, -24, 0, -26, 50], [-24, 14, -10, -24, 0, -26, 50], sm(t / d))); }, 'A');
S(15, (t, d) => { lot(t); fill(-23, 3, -15, 20); cam(mixv([-23.2, 4.4, -13.4, -24, 0.2, -18.4, 38], [-23.3, 4, -13.8, -24, 0.2, -18.4, 38], eo(t / d))); }, 'doormat');
S(15, (t, d) => { lot(t); fill(-18.6, 4, -6, 20); cam(mixv([-17.8, 3.6, -3.8, -19.6, 2.9, -10.9, 40], [-18, 3.5, -4.6, -19.6, 2.9, -10.9, 40], eo(t / d))); }, 'mailbox');
// 16 Every house on the street. Gone.
S(16, (t, d) => { lot(t); shadowHalf = 70; cam(mixv([-100, 22, 14, -40, 0, -22, 50], [-92, 20, 14, -34, 0, -22, 50], sm(t / d))); });
// 17 Then I saw the footprints. Big, square ones. All heading the same way. Toward the square.
const prints = () => PRINTS.forEach(p => p.visible = true);
S(17, (t, d) => { lot(t); prints(); milo.root.rotation.y = 0.5; milo.neck.rotation.x = 0.4; fill(-20, 7, -12, 40); cam(mixv([-20, 15, -20, -20.5, 0, -11, 50], [-20, 13.5, -19, -20.5, 0, -10, 50], sm(t / d))); });
S(17, (t, d) => { lot(t); prints(); fill(-20, 6, -4, 40); cam(mixv([-18.6, 8.5, -11.5, -20.2, 0.2, -2.6, 46], [-18.6, 7.8, -10.6, -20.2, 0.2, -2.2, 46], eo(t / d))); }, 'Big');
S(17, (t, d) => { lot(t); prints(); shadowHalf = 70; milo.root.rotation.y = 0.4; cam(mixv([-46, 34, -34, -36, 0, 4, 52], [-44, 31, -32, -34, 0, 6, 52], sm(t / d))); }, 'All');
S(17, (t, d) => { lot(t); prints(); milo.root.rotation.y = 0.5; face(milo, 'shock'); fill(-21, 4.5, -4, 26); cu(milo, t, d, { dist: 7, yaw: 0.2, push: 1.2 }); }, 'Toward');
// 18 I ran. Everybody I knew was asleep back there. And something very big was headed right for them.
S(18, (t, d) => { mood('night'); away(1); prints(); shadowHalf = 40; const x = -14 + t * 10; A(milo, x, 2.4, PI / 2, RDY); runP(milo, t, 13); face(milo, 'shock'); fill(x + 3, 4.5, 8, 30); cam([x + 4.5, 4, 13.5, x + 1.6, 3.4, 2.4, 54]); });
S(18, (t, d) => { night(); away(1); asleep(['milo']); topCu('zara', t, d, { h: 10, back: 4, fov: 40 }); }, 'Everybody');
S(18, (t, d) => { mood('night'); away(1); prints(); const z = Math.min(8.3 + t * 9, 21); A(milo, 20, z, 0, z < 10.9 ? 0.3 : 0.2); runP(milo, t, 13); face(milo, 'shock'); fill(21.5, 5, z - 5, 16); cam(mixv([22.6, 2.4, 2, 20, 4.2, 14, 56], [22.4, 2.4, 6, 20, 4.2, 18, 56], sm(t / d))); }, 'And');
// 19 But when I got there, nobody was screaming. Nobody was even awake.
const arrive = (t, f = 'shock') => { night(); away(1); asleep(['milo']); A(milo, 20, 21.4, 0, 0.2); face(milo, f); milo.neck.rotation.x = -0.3; };
S(19, (t, d) => { arrive(t); milo.body.rotation.z = sin(t * 30) * 0.008; fill(20, 4, 26, 30); cu(milo, t, d, { dist: 7.6, yaw: 0.1, up: -0.5, push: 1.0 }); });
S(19, (t, d) => { arrive(t); snore(headOf('gran'), t); topCu('gran', t, d, { h: 9 }); }, 'Nobody', 1);
// 20 The houses were standing in a circle. All of them. Around all of us. With their windows glowing, very low. Like night lights.
const sway = (t) => { const o = {}; HS.forEach((h, i) => o[h.k] = { roll: sin(t * 0.8 + i * 1.3) * 0.006 }); return o; };
const ringed = (t, o = {}) => { night(); away(1, { ...sway(t), ...o }); asleep(['milo']); };
S(20, (t, d) => { ringed(t); A(milo, 20, 21.4, 0, 0.2); shadowHalf = 90; cam(mixv([20, 78, -64, 20, 4, 34, 58], [20, 70, -56, 20, 4, 36, 56], sm(t / d))); });
S(20, (t, d) => { ringed(t); const a = lerp(2.75, 0.5, sm(t / d)), [x, z] = pol(a, 26); cam([SQ.x, 4.6, SQ.z - 2, x, 9, z, 60]); }, 'All');
S(20, (t, d) => { ringed(t); HOUSE.c.g.updateMatrixWorld(true); const p = HOUSE.c.g.localToWorld(new THREE.Vector3(-5.2, 6.4, 6.2)), [cx, cz] = pol(HOUSE.c.a, 13.5); cam(mixv([cx, 5.6, cz, p.x, p.y, p.z, 40], [cx - 0.6, 5.6, cz + 1.6, p.x, p.y, p.z, 36], sm(t / d))); }, 'With');
// 21 The bakery was humming. The school had tucked in its flag. The sign shop had turned its sign around. It said, shhh.
S(21, (t, d) => { ringed(t, { bakery: { roll: sin(t * 3.2) * 0.014 } }); hum(t); const [x, z] = pol(HOUSE.bakery.a, 7.5), [bx, bz] = pol(HOUSE.bakery.a, 23); cam(mixv([x, 3.4, z, bx, 9, bz, 54], [x - 0.5, 3.4, z + 0.5, bx, 9.4, bz, 54], sm(t / d))); });
S(21, (t, d) => { ringed(t); const p = wpos(FLAGR); cam(mixv([p.x + 3.5, p.y - 9.5, p.z - 21, p.x, p.y - 0.4, p.z, 30], [p.x + 3.2, p.y - 9, p.z - 19, p.x, p.y - 0.2, p.z, 28], sm(t / d))); }, 'The', 1);
const shh = (a, b) => (t, d) => { ringed(t); const p = wpos(SHH), dx = SQ.x - p.x, dz = SQ.z - p.z, L = Math.hypot(dx, dz); fill(p.x + dx / L * 4, 6, p.z + dz / L * 4, 26); cam(mixv([p.x + dx / L * a, p.y + 0.4, p.z + dz / L * a, p.x, p.y, p.z, 30], [p.x + dx / L * b, p.y + 0.3, p.z + dz / L * b, p.x, p.y, p.z, 30], eo(t / d))); };
S(21, shh(16, 13), 'The', 2); S(21, shh(9, 7.6), 'It');
// 22 And number seven, my house, was bent over my empty sleeping bag. Looking for me.
const LEAN = 0.15, bent = (t, k = 1) => ({ milo: { lean: LEAN * k + sin(t * 1.3) * 0.008, y: 10.4 * Math.sin(LEAN * k) } });
S(22, (t, d) => { ringed(t, bent(t, sm(t / 1.2))); const a = SPOT.milo.a, [tx, tz] = pol(a, 15.4), [bx, bz] = pol(a, 18.6), cx = bx + Math.sin(a) * 14, cz = bz - Math.cos(a) * 14; fill(tx - 3, 6, tz - 3, 36); cam(mixv([cx, 4.6, cz, tx, 3.4, tz, 64], [cx + 0.8, 4.4, cz + 0.5, tx, 3.8, tz, 62], sm(t / d))); });
S(22, (t, d) => { ringed(t, bent(t)); const [x, z] = pol(SPOT.milo.a, 5.6), [hx, hz] = pol(SPOT.milo.a, 21); cam(mixv([x, 1.5, z, hx, 8.6, hz, 60], [x, 1.5, z, hx, 9, hz, 56], sm(t / d))); }, 'Looking');
// 23 I crawled back in. It didn't say anything. Houses don't. But the porch light blinked. Twice.
const inBed = (t, f = 'smile') => { ringed(t, bent(t)); Bed(milo, f); };
S(23, (t, d) => { inBed(t, 'happy'); topCu('milo', t, d, { h: 8 }); });
const upAt = (t, d, k = 0) => { const h = headOf('milo'), p = wpos(PLIGHT); const [cx, cz] = pol(SPOT.milo.a, 11); blink(k); cam(mixv([cx, 2.8, cz, p.x - 0.5, p.y - 0.4, p.z + 0.5, 36], [cx, 2.8, cz, p.x - 0.5, p.y - 0.3, p.z + 0.5, 32], sm(t / d))); };
S(23, (t, d) => { inBed(t); upAt(t, d); }, 'It');
const BL1 = WT(23, 'blinked') + 0.25, BL2 = WT(23, 'Twice') + 0.2;
S(23, (t, d, w, T) => { inBed(t); upAt(t, d, Math.max(pulse(T, BL1, 0.3), pulse(T, BL2, 0.3))); }, 'But');
// 24 Here's what I think. All day long, they hold us. They keep the rain off. They put up with the door slamming.
S(24, (t, d) => { inBed(t, 'smile'); milo.aR.sh.rotation.set(0, 0, 0.05); topCu('milo', t, d, { h: 7.4, push: 1.0 }); });
S(24, (t, d) => { mood('day'); shadowHalf = 44; A(mom, MG[0] - 2.3, -17.5, 0.15, PORCH); A(mochi, MG[0] + 2.3, -17.5, -0.15, PORCH); face(mochi, 'happy'); mochi.aR.sh.rotation.set(0, 0, 2.3); mochi.aR.el.rotation.z = 0.35 + sin(t * 9) * 0.3; cam(mixv([-22.4, 5, 5, -24, 7.6, -20, 56], [-22.6, 5, 3.5, -24, 8, -20, 56], sm(t / d))); }, 'All');
S(24, (t, d) => { mood('rain'); A(milo, MG[0] - 2, -17.5, 0.2, PORCH); face(milo, 'smile'); milo.neck.rotation.x = -0.2; fill(-24.5, 4.6, -13, 26); cam(mixv([-21.6, 4.6, -4, -24.4, 5.4, -18, 50], [-21.8, 4.6, -5.5, -24.4, 5.6, -18, 50], sm(t / d))); }, 'They', 1);
S(24, (t, d) => { mood('day'); const k = eo((t - 0.55) / 0.12); H_MILO.door.rotation.y = -1.3 * (1 - k); const z = Math.min(-13.1 + t * 3.2, -8.4); A(mochi, MG[0], z, 0, z < -11.25 ? 0.16 : 0.3); if (z < -8.4) runP(mochi, t, 13); face(mochi, 'happy'); H_MILO.g.rotation.z = pulse(t, 0.6, 0.25) * 0.012; cam(mixv([-20.4, 4.8, 2.5, -24, 4, -17, 54], [-20.6, 4.8, 1.5, -24, 4, -17, 54], sm(t / d))); }, 'They', 2);
// 25 So at night, they just want to look at us. All in one place. Safe.
S(25, (t, d) => { inBed(t, 'sleep'); const a = lerp(0.4, 2.6, sm(t / d)), [x, z] = pol(a, 26); cam([SQ.x, 3.2, SQ.z + 1.5, x, 9.5, z, 62]); });
S(25, (t, d) => { inBed(t, 'sleep'); shadowHalf = 90; cam(mixv([20, 74, 22, 20, 0, 36, 50], [20, 88, 22, 20, 0, 36, 50], sm(t / d))); }, 'All');
// 26 By morning, they were all back. Ours was a little bit crooked.
S(26, (t, d) => { mood('dawn'); shadowHalf = 60; where('milo', 0, { yaw: 0.14 }); cam(mixv([-70, 9, 16, -44, 5, -18, 54], [-64, 9, 16, -40, 5, -18, 54], sm(t / d))); });
S(26, (t, d) => { mood('dawn'); shadowHalf = 44; where('milo', 0, { yaw: 0.14 }); A(milo, MG[0] + 2.6, -4.6, PI + 0.5, RDY); face(milo, 'smile'); cam(mixv([-22, 6, 13, -24, 6.4, -22, 54], [-22.2, 5.8, 11.5, -24, 6.6, -22, 54], sm(t / d))); }, 'Ours');
// 27 I didn't tell anybody. But Mom fixed the doormat without a word. I think she knows.
S(27, (t, d) => { mood('dawn'); A(milo, MG[0], SW, 0.1); face(milo, t > 0.9 ? 'blink' : 'smile'); cu(milo, t, d, { dist: 7.2 }); });
const fix = (t, k) => { const yw = 0.14 * (1 - k); where('milo', 0, { yaw: yw }); H_MILO.g.updateMatrixWorld(true); const mp = H_MILO.g.localToWorld(new THREE.Vector3(-2.5, 0, -17.3 - HOUSE.milo.home.z)); H_MILO.mat.rotation.y = 0.5 * (1 - k); H_MILO.mat.position.x = 0.5 * (1 - k); A(mom, mp.x, mp.z, PI / 2 - 0.2 + yw, PORCH); mom.neck.rotation.x = 0.4 * (1 - k); mom.lL.sh.rotation.x = -0.5 * pulse(t, 0.5, 0.6); };
S(27, (t, d) => { mood('dawn'); fix(t, sm((t - 0.6) / 0.5)); fill(-23, 4.6, -15, 28); cam(mixv([-21.4, 4.8, -9.2, -25.3, 3.3, -18, 58], [-21.6, 4.6, -9.8, -25.3, 3.3, -18, 58], sm(t / d))); }, 'But');
S(27, (t, d) => { mood('dawn'); fix(t, 1); mom.neck.rotation.set(0, -0.3, 0); face(mom, t > 0.7 ? 'blink' : 'smile'); cu(mom, t, d, { dist: 7.4, yaw: -0.9, up: -0.3 }); }, 'I', 1);
// 28 And now, every night, before I close my eyes, I wave at the dark. And something blinks back.
S(28, (t, d) => { night(); asleep(['milo']); Bed(milo, 'smile'); { const q = SPOT.milo.bed.userData.q; q.scale.z = 0.5; q.position.z = -1.35; } milo.aR.sh.rotation.set(-1.2 + sin(t * 7) * 0.3, 0, 0.3); topCu('milo', t, d, { h: 8.2 }); });
const BL3 = WT(28, 'blinks') + 0.15, BL4 = LN[28].end + 0.45;
S(28, (t, d, w, T) => { mood('night'); const k = Math.max(pulse(T, BL3, 0.3), pulse(T, BL4, 0.35)); blink(k); GLOW.scale.setScalar(5 + 9 * k); cam(mixv([4, 5.4, 14, -24, 6.6, -19.6, 22], [2, 5.4, 12, -24, 6.6, -19.6, 18], sm(t / d))); }, 'And', 1);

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom, pell: () => t1 }, MILO_TALKS = new Set();
const MOUTH = { gran: 'grannyshock', dash: 'coolshock', mailman: 'stacheshock', zara: 'happy', mochi: 'happy', milo: 'shock', mom: 'happy', pell: 'happy' }; MOUTH.dash = 'coolshock';
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; if (open) setFace(c, MOUTH[l.spk]); }
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); c.root.scale.setScalar(1); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false;
  miloSign.visible = false; miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; mochiDoor.rotation.y = 0; mochiGlow.visible = true; OUTM.color.set('#0b1326'); padlock.visible = false; pellEyes.visible = false; tablePaper.visible = false;
  storyReset(); CHALK.visible = t > XT;
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t, t);
  speak(t);
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t); window.SHOTI = shots.map(s => s.i);
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; }); storyReset(); _T = 0.4;
  night(); asleep(['milo']); A(milo, 20, 20.6, PI, 0.2); carry(milo); for (const l of [milo.aR, milo.aL]) { l.sh.rotation.x = -0.75; l.el.rotation.x = -0.6; } face(milo, 'shock'); milo.neck.rotation.set(0, 0.12, 0.06); ground(milo); fill(21.5, 5.5, 14.5, 30); capEl.style.display = 'none'; shadowHalf = 40; cam([20.9, 3.4, 11.6, 20, 4.9, 20.6, 50]); renderer.render(scene, camera); return 'ok'; };
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
