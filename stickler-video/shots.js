// ====================== THE STICKLER: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const lightning = (t, ...ts) => Math.max(0, ...ts.map(t0 => { const k = t - t0; return k < 0 || k > 0.5 ? 0 : (k < 0.06 ? 1 : k < 0.14 ? 0.25 : k < 0.2 ? 0.8 : Math.max(0, 0.6 - (k - 0.2) * 2)); }));
const PORCH = 1.2, MX = -24;                                   // Milo's house
function onStairs(c, x, z, ry) { return A(c, x, z, ry, stairY(x)); }
function stStairs(s, ry, p = {}) { const [x, y, u] = stairPath(Math.min(5, s * 6.25)); const q = { ...p, walk: undefined }; stick(x, y, STAIRZ, ry, q); return x; }
function miloStairs(f, ry) { const [x, y, u] = stairPath(f); A(milo, x, STAIRZ, ry, y); if (u > 0.02 && u < 0.98) { const k = sin(PI * u); for (const l of [milo.lR, milo.lL]) { l.sh.rotation.x = -0.3 * k; l.el.rotation.x = 0.6 * k; } } return [x, y]; }
function sitChair(t, awake) { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = gran.aL.el.rotation.x = -0.9;
  if (!awake) { gran.neck.rotation.set(0.25, 0, 0.3 + sin(t * 1.6) * 0.03); gran.body.position.y = 2 + sin(t * 1.6) * 0.04; face(gran, 'grannysleep'); } else face(gran, 'granny'); }
const READ = { armR: [-0.6, 0.04, -2.2], armL: [-0.5, -0.04, -1.9] };
function flipper(t, s, ry, flip, extra = {}) { return stStairs(s, ry, { bend: 0.45, head: [0.25, 0], page: 1, pageFlip: flip, ...READ, armR: [-0.6 + sin(flip) * 0.05, 0.04, -2.2], ...extra }); }
const flipAt = (t, times) => times.reduce((a, t0) => a + sm((t - t0) / 0.28), 0) * PI;

// 0 In this town, something comes out of the woods every night, and it has to obey every sign it reads.
S(0, (t, d) => { mood('night'); const x = -116 + t * 4.2; stick(x, 0.1, 0, PI / 2, { walk: t * 4.4, bend: 0.15, head: [0, sin(t * 1.3) * 0.5] }); cam([-88, 2.8, 9.5, x + 4, 7.5, 0, 54]); });
S(0, (t, d) => { mood('night'); stick(-9.5, 0.15, 1.2, PI, { bend: 0.5, head: [0.2, 0], armR: [-1.4, 0.1, -1.2] }); cam(mixv([-2.5, 3.2, 10, -9.2, 7.6, -4, 52], [-3.5, 3.6, 8.5, -9.2, 8, -4, 52], sm(t / d))); }, 'and');
// 1 You see, it can't help it. If a sign says stop, it stops. If a sign says keep out, it keeps out.
S(1, (t, d) => { mood('night'); stick(-9.5, 0.15, 1.2, PI, { bend: 0.5, head: [0.2, sin(t * 2) * 0.12], armR: [-1.4, 0.1, -1.2] }); cam(mixv([-13.6, 9.6, -9.4, -9.6, 9.9, -2.4, 40], [-13.2, 9.7, -8.6, -9.6, 10, -2.4, 40], eo(t / d))); });
S(1, (t, d, w) => { mood('night'); const stop = w('stops'), tt = Math.min(t, stop); const x = -24 + tt * 4.4; stick(x, 0.15, -2.2, PI / 2, { walk: tt * 4.6 + 0.8, bend: 0.12, head: [0, -0.9 * ramp(t, stop - 0.3)] }); cam([x + 9, 3.4, 9, x + 1.5, 6.4, -3, 54]); }, 'If', 0);
S(1, (t, d, w) => { mood('night'); const k = ramp(t, w('keeps') - 0.1, 0.5); stick(-50, 0.3, -12.2 + k * 2.6, PI, { bend: 0.35 * (1 - k), head: [0.25 * (1 - k), 0], walk: k * 2 }); cam(mixv([-44.5, 4.2, -2.5, -50, 6.2, -18, 50], [-45, 4.4, -1.5, -50, 6.2, -17, 50], k)); }, 'If', 1);
// 2 We call it the Stickler. And every single night, it looks for a house with no sign.
S(2, (t, d) => { mood('night'); stick(-33, 0.15, 0.5, 0.35, { head: [0.25 * eo(t / 0.6), 0.3], bend: 0.2, armR: [0.05, 0.3, -0.5], armL: [0.05, -0.3, -0.5] }); cam(mixv([-30.5, 1.6, 9, -33, 7.6, 0.5, 50], [-31, 1.8, 7.4, -33, 8.2, 0.5, 50], eo(t / d))); });
S(2, (t, d) => { mood('night'); const x = -72 + t * 3.6; stick(x, 0.15, -1.5, PI / 2, { walk: t * 4.2, bend: 0.2, head: [0.1, 0.9 + sin(t * 2.2) * 0.5] }); cam([x + 11, 4.2, 9.5, x + 1, 6.4, -8, 54]); }, 'And');
// 3 So every door in town has one. No monsters.
S(3, (t, d) => { mood('day'); A(k1, 58.4, -13.2, -0.1, 0.3); k1.aR.sh.rotation.set(0, 0, 0.2 + ramp(t, 0.2) * 2.1); k1.aR.el.rotation.z = 0.3 + sin(t * 10) * 0.3; face(k1, 'happy'); cam(mixv([58.6, 4.6, -3, 57.6, 5, -19.6, 50], [58.4, 4.8, -5, 57.6, 5.2, -19.6, 50], sm(t / d))); });
S(3, (t, d) => { mood('day'); cam(mixv([84.6, 5.3, -13.4, 84, 5, -21.6, 40], [84.3, 5.2, -15.6, 84, 5, -21.6, 40], eo(t / d))); }, 'No');
// 4 That's the good news.
S(4, (t, d) => { mood('day'); A(milo, MX - 2.6, -17.4, 0.15, PORCH); hipsP(milo); face(milo, 'happy'); A(mochi, MX + 2.6, -17.4, -0.15, PORCH); armsUpP(mochi, 0.8, sin(t * 9) * 0.15); face(mochi, 'happy'); cam(mixv([MX - 1.2, 5.9, -10.5, MX - 2.0, 5.7, -17.4, 44], [MX - 1.4, 5.9, -11.8, MX - 2.1, 5.7, -17.4, 44], eo(t / d))); });
// 5 The bad news is, it only does exactly what the sign says. Not one word more.
S(5, (t, d, w) => { mood('night'); const k = ramp(t, w('Not') - 0.1); stick(-74, 0.3, -12.4, PI, { bend: 0.3, head: [0.35 + k * 0.25, sin(t * 1.5) * 0.08] }); cam(mixv([-65, 4.6, -2, -74, 6.8, -19, 50], [-66, 5, -4, -74, 7, -19, 50], sm(t / d))); });
// 6 Mister Pell wrote, do not use this door. It used the window.
S(6, (t, d) => { mood('night'); cam(mixv([-73.4, 6.2, -9.5, -74, 6.1, -19.7, 36], [-73.6, 6.2, -11.6, -74, 6.1, -19.7, 36], eo(t / d))); });
S(6, (t, d) => { mood('night'); pellEyes.visible = true; pellEyes.children[1].position.x = -0.36 + sin(t * 3) * 0.15; pellEyes.children[3].position.x = 0.36 + sin(t * 3) * 0.15; pellEyes.children[2].position.x = -0.36 + sin(t * 3) * 0.15; pellEyes.children[4].position.x = 0.36 + sin(t * 3) * 0.15; A(t1, -71.5, -12.8, -0.9, 0.3); armsUpP(t1, 1, sin(t * 20) * 0.1); face(t1, 'shock');
  cam(mixv([-72, 4.4, -2.5, -77.6, 5.8, -19, 56], [-73, 4.6, -4, -77.6, 6, -19, 56], sm(t / d))); }, 'It');
// 7 The bakery wrote, no monsers. No T.
S(7, (t, d, w) => { mood('night'); const k = ramp(t, w('No', 1) - 0.1, 0.35); cam(mixv([11.8, 5, -9.5, 11, 5.1, -19.6, 40], [11.3, 5.1, -14, 11, 5.1, -19.6, 36], k)); });
// 8 I am not a monser.
S(8, (t, d) => { mood('night'); stick(9, 0.35, -12.5, 0.1, { bend: 0.3, head: [0.15, 0, sin(t * 6) * 0.06], armR: [-0.55, -0.3, -2.1], armL: [0.1, -0.15, -0.3] }); cam(mixv([10.2, 9.6, -5.6, 9, 10.4, -12.3, 40], [10, 9.6, -6.6, 9, 10.5, -12.3, 40], eo(t / d))); });
// 9 It ate every donut in the shop.
S(9, (t, d) => { mood('night'); donuts.forEach((dn, i) => dn.visible = t < 0.2 + i * (d - 0.5) / 8); const g = sin(t * 9); stick(2.6, 0.3, -8.3, PI, { bend: 1.0, crouch: 0.3, armR: [-2.2 + g * 0.1, 0.03, -0.2 - g * 0.15], armL: [-2.2 - g * 0.1, -0.03, -0.2 + g * 0.15], head: [0.1, 0] });
  cam(mixv([12, 4.8, -5, 3, 4.6, -16.5, 54], [11, 4.6, -6.5, 3, 4.6, -16.5, 54], sm(t / d))); });
// 10 So in this town, spelling tests are a matter of life and death.
S(10, (t, d) => { mood('day'); A(k1, 102.6, -24.4, 0.25); face(k1, 'shock'); k1.aR.sh.rotation.x = -0.8; k1.aR.el.rotation.x = -1.4 + sin(t * 22) * 0.1; A(k2, 109.6, -24.4, -0.25); face(k2, 'sad'); k2.neck.rotation.x = 0.25; k2.aR.sh.rotation.x = k2.aL.sh.rotation.x = -0.7; k2.aR.el.rotation.x = k2.aL.el.rotation.x = -1.3;
  cam(mixv([106, 5.4, -11, 106, 4.6, -27, 50], [106, 5, -14, 106, 4.5, -27, 50], sm(t / d))); });
// 11 The sign painter is the richest man in town.
S(11, (t, d) => { mood('day'); A(painter, 27, -12.8, 0.2); hipsP(painter); painter.neck.rotation.z = 0.08; face(painter, 'happy'); cam(mixv([29.6, 4.6, -3.6, 28, 4.5, -12.8, 48], [29.2, 4.8, -5.2, 27.8, 4.6, -12.8, 48], eo(t / d))); });
// 12 And at recess, every kid plays the same game. Loophole.
const YK = [[zara, 111.5, -20, 0.5], [dash, 120.5, -20, -0.5], [milo, 116, -26.5, 0], [k1, 116, -14, PI]];
function yard(t) { YK.forEach(([c, x, z, ry]) => { A(c, x, z, ry); face(c, 'smile'); }); }
S(12, (t, d) => { mood('day'); shadowHalf = 40; yard(t); cam(mixv([110, 12, 2, 116, 2, -21, 54], [112, 9, -2, 116, 3, -21, 54], sm(t / d))); });
// 13 One kid makes a rule. Everyone else has to find a way around it.
S(13, (t, d, w) => { mood('day'); yard(t); pointP(zara, -2.6); face(zara, 'happy'); face(dash, 'flat'); dash.aR.sh.rotation.x = -0.9; dash.aR.el.rotation.x = -1.55; const k = sm((t - w('Everyone') + 0.15) / 0.5); cam(mixv([113.6, 4.8, -12.6, 111.6, 4.9, -20, 44], [119.2, 4.8, -12.4, 119.6, 4.6, -21, 46], k)); });
// 14 No running.
S(14, (t, d) => { mood('day'); yard(t); hipsP(zara); face(zara, 'flat'); zara.neck.rotation.z = pulse(t, 0.2, 0.4) * 0.1; cam(mixv([112.4, 4.9, -13.6, 111.5, 4.7, -20, 38], [112.2, 4.9, -14.4, 111.5, 4.7, -20, 38], eo(t / d))); });
// 15 I'm skipping.
S(15, (t, d) => { mood('day'); A(zara, 111.5, -20, 0.5); hipsP(zara); face(zara, 'flat'); const x = 116 + t * 5.5; A(dash, x, -24.5, PI / 2); walkP(dash, t, 9, 0.8); dash.air = Math.abs(sin(t * 9)) * 1.1; hipsP(dash); face(dash, 'smile'); cam([120, 4.6, -12, x + 0.8, 4.6, -24.5, 46]); });
// 16 I've never lost. Not once.
S(16, (t, d, w) => { mood('day'); A(milo, 116, -26.5, 0); hipsP(milo); face(milo, 'happy'); const k = t > w('Not') ? 1 : 0; cam([116.5, 4.9, k ? -21.6 : -20.2, 116, 4.7, -26.5, 38]); });
// 17 My mom works nights at the hospital. So after dark, it's just me, my little sister Mochi, and Grandma.
S(17, (t, d) => { mood('dusk'); A(mom, MX, -13.8 + t * 2.2, 0, 0.3); walkP(mom, t, 6, 0.5); mom.aR.sh.rotation.set(0, 0, 2.2); mom.aR.el.rotation.z = 0.4 + sin(t * 9) * 0.4; face(mom, 'happy'); A(milo, MX - 2.6, -17.4, 0.1, PORCH); milo.aL.sh.rotation.z = -2.3; milo.aL.el.rotation.z = -0.4 - sin(t * 9) * 0.4; face(milo, 'happy');
  A(mochi, MX + 2.6, -17.4, -0.1, PORCH); armsUpP(mochi, 1, sin(t * 10) * 0.2); face(mochi, 'happy'); miloSign.visible = true; cam(mixv([MX + 8, 4.6, -1, MX, 4.8, -14, 50], [MX + 7, 4.6, 0.5, MX, 4.6, -13, 50], sm(t / d))); });
S(17, (t, d) => { mood('inside'); sitChair(t, true); gran.aR.el.rotation.x = -0.9 + sin(t * 12) * 0.1; A(milo, 395.8, 3.4, 0.2, 0); face(milo, 'smile'); A(mochi, 398.4, -1.4, -0.2, 0); face(mochi, 'cat'); mochi.body.userData.tail.rotation.y = sin(t * 5) * 0.5; cam(mixv([397, 6.4, 17, 395, 4.4, 0, 50], [396.5, 6, 15, 395, 4.4, 0, 50], sm(t / d))); }, 'So');
// 18 Every night at eight, Grandma checks the sign on our door. Every night.
S(18, (t, d, w) => { mood('dusk'); A(gran, MX + 1.7, -17.6, PI + 0.55, PORCH); gran.aR.el.rotation.x = -1.4; gran.aR.sh.rotation.z = 0.1; gran.aR.sh.rotation.x = -1.0 + pulse(t, w('checks'), 0.4) * 0.2 + pulse(t, w('Every', 1), 0.4) * 0.2; gran.neck.rotation.x = pulse(t, w('Every', 1) + 0.2, 0.5) * 0.25; face(gran, 'granny'); cam(mixv([MX - 3.5, 5.4, -6.5, MX + 1.1, 5.8, -19.6, 48], [MX - 3, 5.6, -8, MX + 1.1, 5.9, -19.6, 48], sm(t / d))); });
// 19 Until the night of the storm.
S(19, (t, d) => { mood('storm', lightning(t, 0.25)); shadowHalf = 40; cam(mixv([MX - 8, 2.6, 6, MX, 8, -20, 56], [MX - 6, 3, 2, MX, 8, -20, 56], sm(t / d))); });
// 20 The biggest storm in fifty years. At midnight, the wind ripped our sign right off the door.
S(20, (t, d) => { mood('storm', lightning(t, 0.9)); shadowHalf = 50; cam(mixv([-52, 7, 12, -24, 9, -18, 58], [-46, 6.4, 10, -24, 9, -18, 58], sm(t / d))); });
S(20, (t, d, w) => { mood('storm', lightning(t, w('ripped') + 0.25)); const r0 = w('ripped'), k = Math.max(0, t - r0); const sh = t < r0 ? sin(t * 60) * 0.12 * sm(t / 0.5) : 0;
  miloSign.position.set(MILO_DOOR.x + k * 9 + k * k * 6, MILO_DOOR.y + k * 4 + sin(k * 9) * 0.6, MILO_DOOR.z + 0.2 + k * 5); miloSign.rotation.set(k * 5, k * 7, sh + k * 4); cam(mixv([MX + 2.2, 6, -11.5, MX, 6.1, -19.6, 42], [MX + 2.8, 6.3, -10.5, MX + 1, 6.3, -19.6, 44], sm(k / 0.8))); }, 'wind');
// 21 I watched it fly over the rooftops. Then I heard the porch steps. Creak. Creak. Creak.
S(21, (t, d) => { mood('storm', lightning(t, 0.5)); shadowHalf = 50; const x = -8 + t * 13, y = 17 + sin(t * 3) * 1.5; miloSign.position.set(x, y, -24); miloSign.rotation.set(t * 5, t * 7, t * 4); miloSign.scale.setScalar(3.2); cam([-2, 5, 10, x - 2, y - 1, -24, 50]); });
S(21, (t, d) => { mood('inside', lightning(t, 0.3) * 0.25); miloSign.visible = false; A(milo, 397, 0.5, 0.35, 0); face(milo, 'shock'); milo.neck.rotation.y = -0.9 * ramp(t, 0.15); cam(mixv([398.8, 4.9, 6.6, 397, 4.7, 0.5, 40], [398.5, 4.9, 5.4, 397, 4.7, 0.5, 40], eo(t / d))); }, 'Then');
S(21, (t, d, w) => { mood('storm', lightning(t, w('Creak', 2) + 0.1)); miloSign.visible = false; const n = t >= w('Creak', 2) ? 3 : t >= w('Creak', 1) ? 2 : t >= w('Creak', 0) ? 1 : 0; const z = [-10.4, -11.5, -12.6, -13.6][n], tw = [0, w('Creak', 0), w('Creak', 1), w('Creak', 2)][n], k = n ? ramp(t, tw - 0.05, 0.25) : 1;
  stick(MX, 0.3, z + (1 - k) * 1.0, PI, { legR: n % 2 ? [-0.6 * (1 - k), 0.9 * (1 - k)] : undefined, bend: 0.15 }); cam([MX + 3.6, 1.4, -8, MX + 0.2, 1.5, -13.2, 46]); }, 'Creak', 0);
// 22 The front door opened by itself.
S(22, (t, d) => { mood('inside', lightning(t, d * 0.75) * 0.5); OUTM.color.set(lightning(t, d * 0.75) > 0.3 ? '#8fa6d8' : '#0b1326'); inDoor.rotation.y = -1.55 * sm((t - 0.2) / (d * 0.7)); stick(391.6, 0, -15.2, 0, { bend: 0.05, head: [0.3, 0] }); cam(mixv([396, 4.6, 1.6, 391.6, 5, -8, 52], [395.4, 4.8, 0.4, 391.6, 5.4, -8, 52], sm(t / d))); });
// 23 It was taller than the doorway. It had to fold itself in half to get inside.
S(23, (t, d, w) => { mood('inside'); inDoor.rotation.y = -1.55; const k = sm((t - w('fold') + 0.3) / 0.6), m = sm((t - w('fold') - 0.35) / 1.2); stick(391.6, 0, -15.2 + m * 9.0, 0, { bend: 0.05 + k * 1.5 - (m > 0.92 ? (m - 0.92) * 9 : 0), crouch: 0.6 * k, head: [0.2, 0] });
  A(milo, 398.2, 2.4, PI + 0.55, 0); face(milo, 'shock'); cam(mixv([399.6, 4, 9, 392.6, 6.2, -8, 54], [399, 4.2, 8, 392.8, 6.2, -7, 54], sm(t / d))); });
// 24 No sign.
S(24, (t, d) => { mood('inside'); inDoor.rotation.y = -1.55; stick(391.6, 0, -6.2, 0.4, { bend: 0.7, crouch: 0.5, head: [0.3, 0, sin(t * 3) * 0.12], armR: [0.1, 0.03, -0.5], armL: [0.1, -0.03, -0.5] }); cam(mixv([394.8, 7.4, 2.6, 392.6, 8.3, -2.9, 40], [394.5, 7.6, 1.6, 392.6, 8.5, -2.9, 40], eo(t / d))); });
// 25 Grandma was asleep in her chair. Mochi was asleep upstairs. I had a marker, and three sheets of paper.
S(25, (t, d) => { mood('inside'); sitChair(t, false); cam(mixv([393.6, 4.8, 10, 389.8, 4.5, 2.7, 40], [393.2, 4.8, 8.8, 389.8, 4.5, 2.7, 40], eo(t / d))); });
S(25, (t, d) => { mood('inside'); mochiGlow.visible = false; cam(mixv([407, 8.6, 5, 412, 11, -8, 44], [408, 9.4, 3, 412, 11, -8, 44], sm(t / d))); }, 'Mochi');
S(25, (t, d) => { mood('inside'); A(milo, 403, -0.6, 0, 0); milo.aR.sh.rotation.set(-1.8, 0, 0.05); milo.aR.el.rotation.x = -0.05; milo.body.rotation.x = 0.2; face(milo, 'shock'); cam(mixv([404.8, 5.4, 8, 403, 4, 0, 42], [404.4, 5.2, 7, 403, 4, 0, 42], eo(t / d))); }, 'I');
// 26 I wrote as fast as I could. Go away. And I held it up.
S(26, (t, d) => { mood('inside'); A(milo, 403, -0.6, 0, 0); milo.aR.sh.rotation.set(-1.8 + sin(t * 30) * 0.04, 0, 0.05 + sin(t * 23) * 0.06); milo.aR.el.rotation.x = -0.05; milo.body.rotation.x = 0.25; milo.neck.rotation.x = 0.3; face(milo, 'shock'); tablePaper.visible = true; tablePaper.userData.front.visible = false; cam(mixv([401.6, 5.4, 7, 403, 4, 0, 42], [402, 5.2, 6.2, 403, 4, 0, 42], sm(t / d))); });
const DUEL = [397.6, 0.4];
function duel(t, n, k = 1) { inDoor.rotation.y = -1.55; A(milo, DUEL[0], DUEL[1], -PI / 2, 0); holdUp(k, n); face(milo, 'shock'); }
S(26, (t, d) => { mood('inside'); duel(t, 0, ramp(t, 0, 0.25)); cam(mixv([392.4, 5.2, 2.4, 397.6, 6, 0.4, 50], [392.9, 5.2, 2.1, 397.6, 6.1, 0.4, 50], eo(t / d))); }, 'Go');
S(26, (t, d) => { mood('inside'); duel(t, 0); stick(392.6, 0, -4.6, 0.9, { bend: 0.55, head: [0.25, 0], armR: [0.1, 0.03, -0.5], armL: [0.1, -0.03, -0.5] }); cam(mixv([397.4, 3, 8.4, 394.4, 6.2, -2.4, 56], [397.2, 3.2, 7.6, 394.4, 6.4, -2.4, 56], sm(t / d))); }, 'And');
// 27 It read it. It nodded. And it went a way. Just not the way out. It went up the stairs.
S(27, (t, d, w) => { mood('inside'); duel(t, 0); const nod = pulse(t, w('nodded') - 0.05, 0.45) + pulse(t, w('nodded') + 0.4, 0.45); stick(392.6, 0, -4.6, 0.9, { bend: 0.75, head: [0.2 + nod * 0.5, 0], armR: [0.1, 0.03, -0.5], armL: [0.1, -0.03, -0.5] }); cam(mixv([396.4, 4.4, 6.5, 393.2, 7.4, -3.6, 56], [396.2, 4.6, 5.9, 393.2, 7.6, -3.6, 56], sm(t / d))); });
S(27, (t, d) => { mood('inside'); duel(t, 0, 1 - ramp(t, 0.6, 0.5)); const k = sm(t / d); stick(392.6 + k * 6.6, 0, -4.6 - k * 1.05, lerp(0.9, PI / 2, sm(t / 0.5)), { walk: t * 4.4, bend: 0.3, head: [0.1, 0] }); milo.neck.rotation.y = -0.7 * k; cam(mixv([397.4, 5, 9, 395.5, 5.8, -4, 56], [399.5, 5, 9, 397.5, 5.8, -4, 56], k)); }, 'And');
S(27, (t, d) => { mood('inside'); A(milo, DUEL[0], DUEL[1], 0.9, 0); face(milo, 'shock'); lookUp(milo, 0.4); const x = stStairs(sm(t / d) * 0.32, PI / 2, { bend: 0.35, head: [0.05, 0] }); cam(mixv([402.5, 5.5, 10.5, 402.6, 6.6, -6, 54], [403.5, 6.4, 10, 403.4, 7.6, -6, 54], sm(t / d))); }, 'It', 2);
// 28 Toward Mochi's room.
S(28, (t, d) => { mood('inside'); stStairs(0.32 + sm(t / d) * 0.16, PI / 2, { bend: 0.35, head: [-0.2, 0] }); const k = sm(t / d); cam(mixv([404.5, 7, 9, 404.5, 8.5, -6, 50], [408, 9.6, 5, 411.6, 11, -8, 46], k)); });
// 29 Second sheet. Stop. It stopped. One foot in the air.
const BASE = [398.4, -2.8];
function stopScene(t, k, s, p = {}) { A(milo, BASE[0], BASE[1], PI / 2, 0); holdUp(k, 1); face(milo, 'shock'); lookUp(milo, 0.35); return stStairs(s, PI / 2, { bend: 0.3, head: [0, 0], legR: [-1.3, 2.3], ...p }); }
S(29, (t, d, w) => { mood('inside'); stopScene(t, ramp(t, w('Stop') - 0.25, 0.25), 0.48, t < w('It') ? { legR: [-1.3 * ramp(t, w('Stop') - 0.2, 0.3), 2.3 * Math.min(1, ramp(t, w('Stop') - 0.2, 0.3) * 1.8)] } : {}); cam(mixv([404, 5.2, 0.8, 398.6, 5, -2.8, 46], [403.4, 5.2, 0.5, 398.6, 5.1, -2.8, 46], eo(t / d))); });
S(29, (t, d) => { mood('inside'); stopScene(t, 1, 0.48, { armL: [-0.5, -0.03, -0.8] }); cam(mixv([400.5, 6, 8, 403.8, 8, -6, 50], [401, 6.4, 7, 403.8, 8.4, -6, 50], sm(t / d))); }, 'It');
// 30 For how long?
S(30, (t, d) => { mood('inside'); stopScene(t, 1, 0.48, { head: [0.15, -2.1 * ramp(t, 0.05, 0.4), 0.15], twist: -0.5, armL: [-0.5, -0.03, -0.8] }); cam(mixv([399.5, 13, 0.6, 403.6, 13.9, -6, 38], [400, 13.1, -0.2, 403.6, 14, -6, 38], eo(t / d))); });
// 31 I hadn't written how long. It counted to three, and kept climbing.
S(31, (t, d) => { mood('inside'); stopScene(t, 1 - ramp(t, 0.5, 0.5), 0.48); face(milo, 'sad'); lookUp(milo, 0); cam(mixv([401.4, 5, 1, 398.4, 4.8, -2.8, 38], [401.2, 5, 0.4, 398.4, 4.8, -2.8, 38], eo(t / d))); });
S(31, (t, d, w) => { mood('inside'); A(milo, BASE[0], BASE[1], PI / 2, 0); face(milo, 'shock'); lookUp(milo, 0.35); const go = w('and'), k = Math.max(0, t - go), cnt = t < go; stStairs(0.48 + Math.min(0.16, k * 0.13), PI / 2, cnt ? { bend: 0.3, legR: [-1.3, 2.3], armL: [-2.0, -0.03, -1.1 + sin(t * 9) * 0.25], head: [0.2, -0.6] } : { bend: 0.35 });
  cam(mixv([401, 8.4, 8, 404.6, 10, -6, 50], [402.5, 9, 7.5, 406, 10.6, -6, 50], sm(t / d))); }, 'It');
// 32 One sheet left. My hands were shaking. Mochi's door was opening.
S(32, (t, d) => { mood('inside'); A(milo, 403, -0.6, 0, 0); milo.aR.sh.rotation.set(-1.8 + sin(t * 40) * 0.04, 0, 0.05); milo.aR.el.rotation.x = -0.05 + sin(t * 33) * 0.03; milo.aL.sh.rotation.set(-1.8 + sin(t * 37) * 0.04, 0, -0.05); milo.aL.el.rotation.x = -0.05; milo.body.rotation.x = 0.2; face(milo, 'shock'); tablePaper.visible = true; tablePaper.userData.front.visible = false;
  cam(mixv([403.8, 5, 6.2, 403, 4.2, 0.2, 40], [403.6, 5, 5.4, 403, 4.2, 0.2, 40], sm(t / d))); });
S(32, (t, d) => { mood('inside'); mochiDoor.rotation.y = -1.5 * sm(t / (d * 0.8)); stStairs(0.64 + sm(t / d) * 0.16, PI / 2, { bend: 0.35 }); cam(mixv([407.4, 9.6, 4.5, 412, 10.9, -8, 44], [408, 10, 3, 412, 10.9, -8, 44], sm(t / d))); }, "Mochi's");
// 33 Milo? Who's there?
S(33, (t, d) => { mood('inside'); mochiDoor.rotation.y = -1.5; A(mochi, 413.6, -5.2, -0.2, 7.5); mochi.aR.sh.rotation.set(-1.9, 0, 0.1); mochi.aR.el.rotation.x = -1.6 + sin(t * 8) * 0.12; face(mochi, t < 0.5 ? 'sleep' : 'cat'); mochi.body.userData.tail.rotation.y = sin(t * 3) * 0.3;
  stStairs(0.8, PI / 2, { bend: 0.4, armR: [-1.35, 0.1, -1.2 + sin(t * 2) * 0.1], head: [0.1, 0] }); cam(mixv([412.4, 10.5, 2, 413.4, 10.7, -5.4, 42], [412.5, 10.5, 1, 413.4, 10.7, -5.4, 42], eo(t / d))); });
// 34 And then I thought about recess.
S(34, (t, d) => { mood('day'); A(zara, 116, -21, 0); hipsP(zara); face(zara, 'flat'); const a = t * 2.2 + 1, x = 116 + cos(a) * 6.5, z = -21 + sin(a) * 5.5; A(dash, x, z, Math.atan2(-sin(a), cos(a)) + PI / 2 + PI / 2); walkP(dash, t, 9, 0.8); dash.air = Math.abs(sin(t * 9)) * 1.1; hipsP(dash); face(dash, 'smile'); A(milo, 116, -31.6, 0); face(milo, 'happy');
  cam(mixv([116, 8, -3, 116, 4, -21, 54], [116, 7, -5.5, 116, 4, -21, 54], sm(t / d))); });
// 35 You can't beat a loophole with a bigger rule. It'll always find a way around.
function think(t, f) { A(milo, 397.4, -2.6, 0.15, 0); milo.aR.sh.rotation.set(-0.9, 0, -0.1); milo.aR.el.rotation.set(-1.55, 0, 0); face(milo, f); }
S(35, (t, d) => { mood('inside', lightning(t, 1.4) * 0.3); think(t, 'flat'); cam(mixv([398.6, 5, 4.4, 397.5, 4.8, -2.6, 40], [398.3, 5, 3, 397.5, 4.8, -2.6, 40], sm(t / d))); });
// 36 But what if the rule never ends?
S(36, (t, d, w) => { mood('inside'); const k = t > w('never') - 0.05; think(t, k ? 'happy' : 'flat'); cam([398.2, 5, k ? 1.6 : 2.6, 397.5, 4.8, -2.6, 38]); });
// 37 I wrote four words. Then I flipped the page over, and I wrote the same four words on the back.
S(37, (t, d, w) => { mood('inside'); A(milo, 403, -0.6, 0, 0); milo.aR.sh.rotation.set(-1.8 + sin(t * 30) * 0.04, 0, 0.05 + sin(t * 23) * 0.06); milo.aR.el.rotation.x = -0.05; milo.body.rotation.x = 0.25; milo.neck.rotation.x = 0.3; face(milo, 'happy'); tablePaper.visible = true;
  const fl = sm((t - w('flipped')) / 0.35); tablePaper.rotation.z = fl * PI; tablePaper.position.y = 3.53 + sin(fl * PI) * 0.9; tablePaper.userData.front.visible = t > w('words') - 0.2; tablePaper.userData.back.visible = t > w('words', 1) - 0.3; cam(mixv([403.3, 8.4, 5, 403, 3.4, 1.1, 36], [403.2, 8, 4.6, 403, 3.4, 1.1, 36], sm(t / d))); });
// 38 I ran up the stairs, right under its arm, and I held it up to its face.
S(38, (t, d) => { mood('inside'); const k = sm(t / d); miloStairs(k * 3, PI / 2); milo.aR.sh.rotation.x = -sin(t * 13) * 0.8; milo.aL.sh.rotation.x = sin(t * 13) * 0.8; milo.aR.el.rotation.x = milo.aL.el.rotation.x = -1.2; milo.body.rotation.x = 0.15; face(milo, 'flat'); stStairs(0.8, PI / 2, { bend: 0.35, armL: [-1.2, -0.4, -0.5], head: [0.2, -0.5] }); mochiDoor.rotation.y = -1.5; A(mochi, 413.4, -5.4, -0.5, 7.5); face(mochi, 'shock');
  cam(mixv([401, 6, 9, 402.5, 5, -6, 52], [403, 8, 8.5, 404.6, 8, -6, 52], k)); });
const TOPX = 404.0;
function standoff(t, k) { onStairs(milo, TOPX, STAIRZ, PI / 2); holdUp(k, 2); face(milo, 'flat'); lookUp(milo, 0.5); mochiDoor.rotation.y = -1.5; A(mochi, 413.4, -5.4, -0.5, 7.5); face(mochi, 'shock'); }
S(38, (t, d) => { mood('inside'); standoff(t, ramp(t, 0, 0.25)); stStairs(0.8, -PI / 2, { bend: 0.85 * ramp(t, 0.1, 0.5), head: [0.2, 0], armR: [0.1, 0.03, -0.5], armL: [0.1, -0.03, -0.5] }); cam(mixv([400.6, 8.6, 3.5, 404.4, 10.4, -6, 46], [401, 9, 2.5, 404.4, 10.6, -6, 46], eo(t / d))); }, 'and');
// 39 It read the front. Read the other side.
S(39, (t, d, w) => { mood('inside'); const took = t > w('Read') - 0.3; standoff(t, took ? 0 : 1); if (took) { face(milo, 'happy'); lookUp(milo, 0.5); } if (took) flipper(t, 0.8, -PI / 2, 0); else stStairs(0.8, -PI / 2, { bend: 0.85, head: [0.2, 0], armR: [-0.9, 0.1, -1.0], armL: [0.1, -0.2, -0.5] });
  cam(mixv([399.4, 15.6, 5.4, 402.6, 16.2, -5, 50], [399.8, 16, 4.6, 402.6, 16.6, -5, 50], eo(t / d))); });
function loopScene(t, flip, mf = 'happy') { onStairs(milo, TOPX - 1.6, STAIRZ, PI / 2); face(milo, mf); lookUp(milo, 0.5); mochiDoor.rotation.y = -1.5; A(mochi, 413.4, -5.4, -0.5, 7.5); face(mochi, 'cat'); flipper(t, 0.8, -PI / 2, flip); }
// 40 It turned the page over. Read the other side.
S(40, (t, d, w) => { mood('inside'); loopScene(t, flipAt(t, [w('turned')])); cam(mixv([399.8, 16, 4.6, 402.6, 16.6, -5, 50], [400.2, 16.4, 4.2, 402.6, 16.8, -5, 50], sm(t / d))); });
// 41 It turned it back.
S(41, (t, d, w) => { mood('inside'); loopScene(t, PI + flipAt(t, [w('turned')])); cam([400.2, 16.4, 4.2, 402.6, 16.8, -5, 50]); });
// 42 And over. And back. And over.
S(42, (t, d, w) => { mood('inside'); loopScene(t, flipAt(t, [w('over', 0) - 0.15, w('back') - 0.15, w('over', 1) - 0.15])); cam(mixv([400.2, 16.4, 4.2, 402.6, 16.8, -5, 50], [400, 10, 9.5, 403.4, 11.5, -6, 60], sm(t / d))); });
// 43 Read the other side. Read the other side.
S(43, (t, d) => { mood('inside'); loopScene(t, t * 5.2); cam(mixv([401.4, 17, 1.2, 403.8, 16.9, -5.2, 40], [401.7, 17, 0.4, 403.8, 16.9, -5.2, 40], sm(t / d))); });
// 44 It stood on our stairs flipping that page all night long. It never looked up. Not even when Mochi poked it.
S(44, (t, d) => { mood('inside'); Fl(milo, 402.0, 3.98, STAIRZ, 0, -PI / 2, 0); sitP(milo, 1.4); milo.aR.sh.rotation.x = -0.9; milo.aR.el.rotation.x = -1.55; milo.neck.rotation.y = -0.9; face(milo, 'smile'); mochiDoor.rotation.y = -1.5; A(mochi, 413.4, -5.4, -0.5, 7.5); face(mochi, 'cat'); flipper(t, 0.8, -PI / 2, t * 5.2);
  cam(mixv([403.5, 7, 13, 404.5, 8.4, -6, 54], [404, 7.6, 11, 404.5, 8.8, -6, 54], sm(t / d))); });
function poke(t, k) { mochiDoor.rotation.y = 0; A(mochi, 409.7, STAIRZ + 0.15, -PI / 2, 7.5); pointP(mochi, -1.5 * k); face(mochi, 'happy'); mochi.body.userData.tail.rotation.y = sin(t * 7) * 0.6; flipper(t, 0.8, -PI / 2, t * 5.2); }
S(44, (t, d) => { mood('inside'); poke(t, ramp(t, 0.3, 0.3)); cam(mixv([406, 10.6, 6, 408, 12, -6.2, 52], [406.4, 10.6, 5, 408, 12, -6.2, 52], sm(t / d))); }, 'Not');
// 45 Boop.
S(45, (t, d) => { mood('inside'); poke(t, 0.75 + pulse(t, 0.02, 0.3) * 0.25); cam([407.6, 11, 1.6, 409.2, 10.9, -6.4, 42]); });
// 46 When the sun came up, it had to go back to the woods. It took the page with it.
S(46, (t, d) => { mood('dawn'); const k = t / d; stick(MX - k * 5, 0.3 - k * 0.15, -11.6 + k * 9.6, -0.5, { bend: 0.45, head: [0.25, 0], page: 1, pageFlip: t * 5.2, ...READ, walk: t * 4.2 }); cam(mixv([MX + 10, 4, 5, MX - 1, 6.6, -9, 56], [MX + 9, 4.4, 8, MX - 4, 6.6, -4, 56], sm(k))); });
S(46, (t, d) => { mood('dawn'); const x = -90 - t * 3.4; stick(x, 0.1, 0, -PI / 2, { bend: 0.45, head: [0.25, 0], page: 1, pageFlip: t * 5.2, ...READ, walk: t * 4.2 }); cam([-80, 4.4, 5.5, x - 2, 6.6, 0, 52]); }, 'It');
// 47 Grandma woke up and looked at the open door.
S(47, (t, d, w) => { mood('dawn'); OUTM.color.set('#bfe0ff'); inDoor.rotation.y = -1.55; sitChair(t, t > 0.5); gran.neck.rotation.y = 0.8 * ramp(t, w('looked') - 0.1, 0.4); cam(mixv([394.6, 4.9, 10.5, 390.4, 4.5, 1.6, 46], [394.2, 4.9, 9.4, 390.4, 4.5, 1.6, 46], sm(t / d))); });
// 48 Did I miss something?
S(48, (t, d) => { mood('dawn'); OUTM.color.set('#bfe0ff'); inDoor.rotation.y = -1.55; sitChair(t, true); gran.aR.sh.rotation.set(-0.5, 0, 0.6); gran.aL.sh.rotation.set(-0.5, 0, -0.6); gran.aR.el.rotation.set(-1.3, 0, 0.4); gran.aL.el.rotation.set(-1.3, 0, -0.4); gran.neck.rotation.z = sin(t * 3) * 0.08; cam(mixv([391.6, 4.9, 8.6, 389.7, 4.7, 2.8, 38], [391.4, 4.9, 7.8, 389.7, 4.7, 2.8, 38], eo(t / d))); });
// 49 Now every door in town has a new sign, with the same four words on both sides.
function swapSigns() { newSigns.forEach(n => { n.g.visible = true; n.old.visible = false; }); miloSign.visible = false; miloNewSign.visible = true; }
S(49, (t, d) => { mood('day'); swapSigns(); cam(mixv([57.6, 5.8, -9, 56.6, 6.1, -19.6, 42], [57.2, 6, -12, 56.6, 6.1, -19.6, 42], sm(t / d))); });
S(49, (t, d) => { mood('day'); swapSigns(); A(milo, MX - 2.6, -17.4, 0.2, PORCH); hipsP(milo); face(milo, 'happy'); A(mochi, MX + 2.6, -17.4, -0.2, PORCH); armsUpP(mochi, 1, sin(t * 9) * 0.15); face(mochi, 'happy'); cam(mixv([MX + 1.2, 5.2, -1.5, MX, 5.4, -19.6, 52], [MX + 0.8, 5.4, -3.5, MX, 5.4, -19.6, 52], sm(t / d))); }, 'with');
// 50 And every night, way out in the woods, you can hear it.
S(50, (t, d) => { mood('night'); swapSigns(); flipperWoods(t); cam(mixv([-104, 2.4, 1.8, -128, 8, -1, 52], [-111, 2.8, 1.4, -128, 8.4, -1, 50], sm(t / d))); });
function flipperWoods(t, flip = t * 5.2) { stick(-128, 0.1, -1, PI / 2 - 0.5, { bend: 0.45, head: [0.25, 0], page: 1, pageFlip: flip, ...READ }); }
// 51 Flip. Flip. Flip.
S(51, (t, d, w) => { mood('night'); swapSigns(); flipperWoods(t, flipAt(t, [w('Flip', 0), w('Flip', 1), w('Flip', 2)])); cam(mixv([-121.2, 9.3, 7.6, -124.2, 9.5, 0.3, 46], [-121.6, 9.3, 6.8, -124.2, 9.5, 0.3, 46], sm(t / d))); });
// 52 Mister Pell still locks his window, though.
S(52, (t, d) => { mood('day'); swapSigns(); padlock.visible = true; A(t1, -76.2, -12.6, 0.3, 0.3); t1.neck.rotation.y = -1.2 * pulse(t, 0.5, 1.2); face(t1, 'shock'); hipsP(t1); cam(mixv([-74.6, 4.8, -3.5, -78, 5.6, -19.4, 52], [-75.2, 5, -5.2, -78.2, 5.8, -19.4, 50], sm(t / d))); });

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
function animate(t) {
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) c.body.userData.tail.rotation.y = 0; });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true);
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloSign.rotation.set(0, 0, 0); miloSign.scale.setScalar(1); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; mochiDoor.rotation.y = 0; mochiGlow.visible = true; OUTM.color.set('#0b1326'); padlock.visible = false; pellEyes.visible = false; tablePaper.visible = false; tablePaper.rotation.set(0, 0, 0); tablePaper.position.y = 3.53; tablePaper.userData.front.visible = true;
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.storm.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
window.__dbg = () => { const v = new THREE.Vector3(), h = new THREE.Vector3(); ST.page.getWorldPosition(v); ST.head.getWorldPosition(h); return { page: v.toArray().map(x => +x.toFixed(2)), head: h.toArray().map(x => +x.toFixed(2)) }; };
