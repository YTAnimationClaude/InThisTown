// ====================== SHOTS: one function per shot, cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const tick = (t, t0) => { const k = seg(t, t0, t0 + 0.22); return k <= 0 ? 0 : backOut(k); };   // 0 -> 1 with overshoot

const ROW = [[t1, -10.8], [gran, -3.6], [k1, 3.6], [t2, 10.8]];
function rowHover(t, h, mode = 'hover', withRope = true) { ROW.forEach(([c, x], j) => { const up = h > 0.1; Fl(c, x, 2.8 + h + (up ? sin(t * 2 + j) * 0.15 : 0), -8, 0, 0, up ? sin(t * 1.5 + j) * 0.06 : 0);
  if (!up) idleP(c, t); else if (mode === 'panic') panicP(c, t, j * 1.3); else hoverP(c, t, j * 1.3); face(c, mode === 'panic' ? 'shock' : 'smile'); if (withRope) rope(c, x, -9.2); }); }
function setCar(x, y, z, ry = 0, rz = 0, rx = 0) { car.visible = true; car.position.set(x, y, z); car.rotation.set(rx, ry, rz); }
const CLK = (z = 9, fov = 40) => [0, 30.2, CLOCK.z + z, 0, 30, CLOCK.z, fov];
function piggy(t, x, y, z, yaw = 0, mface = 'happy') { // Milo with Mochi riding behind his shoulders
  Fl(milo, x, y, z, 0, yaw, 0); const bx = -Math.sin(yaw) * 1.75, bz = -cos(yaw) * 1.75; Fl(mochi, x + bx, y + 1.25, z + bz, 0, yaw, 0);
  for (const l of [mochi.aR, mochi.aL]) { l.sh.rotation.x = -1.35; l.el.rotation.x = -0.1; } mochi.aR.sh.rotation.z = 0.12; mochi.aL.sh.rotation.z = -0.12;
  mochi.lR.sh.rotation.x = 0.3 + sin(t * 5) * 0.2; mochi.lL.sh.rotation.x = 0.3 - sin(t * 5) * 0.2; mochi.lR.el.rotation.x = 0.4; mochi.lL.el.rotation.x = 0.4; face(mochi, mface); mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5; }
const HANDY = 30.6, HANDZ = -32.2;                              // where Milo floats to hold the minute hand
function atHand(t, pull = 1) { piggy(t, 0, HANDY, HANDZ, PI, 'shock'); reachP(milo, 1, sin(t * 28) * 0.02 * pull); milo.lR.sh.rotation.x = 0.35 + sin(t * 9) * 0.2 * pull; milo.lL.sh.rotation.x = 0.2 - sin(t * 9) * 0.2 * pull; milo.lR.el.rotation.x = 0.5; milo.lL.el.rotation.x = 0.3; face(milo, 'shock'); }
function helper(c, t, side, pull = 1) { Fl(c, side * 4.5, HANDY, HANDZ, 0, PI, 0); reachP(c, 1, sin(t * 26 + side) * 0.02 * pull); c.lR.sh.rotation.x = 0.3 + sin(t * 8 + side) * 0.2; c.lL.sh.rotation.x = 0.25 - sin(t * 8 + side) * 0.2; c.lR.el.rotation.x = 0.4; c.lL.el.rotation.x = 0.4; }
function splash(t, cx, cy, cz, t0 = 0, n = 26, pow = 1) { const rr = rng(9); drops.forEach((d, i) => { const a = rr() * TAU, v = (3 + rr() * 5) * pow, vy = (7 + rr() * 7) * pow, k = t - t0 - rr() * 0.25; d.visible = i < n && k > 0 && k < 1.5; if (!d.visible) return; const y = cy + vy * k - 14 * k * k; d.visible = y > cy - 0.2; d.position.set(cx + Math.sin(a) * v * k, y, cz + cos(a) * v * k); }); }

// 0  In this town, gravity switches off every day at noon, for exactly one minute.
S(0, (t, d, w) => { const n = sm((t - w('noon')) / 0.9); shadowHalf = 34; rowHover(t, 1.7 * n); setCar(-16 + t * 1.2, 0.05 + 5 * n + sin(t * 1.4) * 0.3 * n, 2.5, 0, 0.18 * n, 0.1 * n); setDog(17, 0.3 + 3.4 * n, -3, PI, t, n, -0.25 * n);
  setClock(n > 0 ? 0 : -0.4); cam(mixv([0, 5.5, 25, 0, 6, -12, 52], [0, 7.5, 21, 0, 10, -20, 52], sm(t / d))); });
// 1  You see, at twelve o'clock, everything that isn't tied down floats. Cars. Dogs. Soup.
S(1, (t, d, w) => { setClock(-1 + tick(t, w('twelve'))); cam(mixv(CLK(32), CLK(25), eo(t / d))); });
S(1, (t, d) => { setCar(-30, 6 + sin(t * 2) * 0.4, 0, 0.5 + t * 0.5, 0.25, 0.15); cam(mixv([-19, 3, 17, -30, 6.3, 0, 46], [-20, 3.4, 15, -30, 6.3, 0, 46], t / d)); }, 'Cars');
S(1, (t, d) => { setDog(34, 5.2 + sin(t * 2.4) * 0.3, -3, 2.5 + t * 0.4, t, 1, -0.3); cam(mixv([29, 4.5, 6, 34, 6.7, -3, 44], [30, 5, 5, 34, 6.7, -3, 44], t / d)); }, 'Dogs');
S(1, (t, d) => { setSoup(408, 3.35, -3, sm(t / 0.5), t); cam(mixv([408.6, 5.6, 4.6, 408, 4.7, -3, 40], [408.4, 6, 3.6, 408, 5.1, -3, 40], t / d)); }, 'Soup');
// 2  So everybody here has a rope.
S(2, (t, d) => { A(zara, -3, -8); rope(zara, -3, -9.4); zara.aR.sh.rotation.set(0, 0, 0.5 + pulse(t, 0.25, 0.5) * 0.25); zara.aR.el.rotation.z = -0.9; face(zara, 'happy'); A(dash, 3.2, -8.3); rope(dash, 3.2, -9.7); hipsP(dash); face(dash, 'smile');
  cam(mixv([-3.6, 4.4, 2.5, -2.2, 3.6, -8, 46], [-1.4, 4.2, 1, -0.4, 3.6, -8, 46], sm(t / d))); });
// 3  Kids get clipped to their desks.
S(3, (t, d) => { [[k1, 293], [k2, 300], [dash, 307]].forEach(([c, x], j) => { Fl(c, x, 5.9 + sin(t * 2.2 + j * 2) * 0.22, -5.6, 0, 0, sin(t * 1.6 + j) * 0.08); hoverP(c, t, j * 2); face(c, j === 1 ? 'happy' : 'smile'); rope(c, x, -2.6, 3.2); });
  cam(mixv([296, 6.5, 13, 299, 5.2, -4, 46], [303, 6.5, 12, 301, 5.2, -4, 46], sm(t / d))); });
// 4  Grandmas knit with one foot hooked under the couch.
S(4, (t, d) => { Fl(gran, 396, 5.6 + sin(t * 2) * 0.12, -1.2, 0.1, 0.25, 0.3); for (const [l, s] of [[gran.aR, 1], [gran.aL, -1]]) { l.sh.rotation.set(-0.75, 0, s * 0.12); l.el.rotation.set(-1.1 + sin(t * 14 + s) * 0.12, 0, 0); }
  gran.lR.sh.rotation.x = 0.55; gran.lR.el.rotation.x = 0.15; gran.lL.sh.rotation.x = -0.5; gran.lL.el.rotation.x = 1.0; face(gran, 'smile'); cam(mixv([402, 5, 11, 397, 5.2, -2, 44], [400, 5.2, 9, 397, 5.4, -2, 44], sm(t / d))); });
// 5  And the mailman wears boots full of bricks.
S(5, (t, d) => { const x = -16 + t * 2.2; A(mail, x, -8, PI / 2); walkP(mail, t, 4.2, 0.17); mail.air = 0; mail.lR.el.rotation.x *= 0.25; mail.lL.el.rotation.x *= 0.25; cam(mixv([x + 4.5, 1.3, -2.2, x + 0.5, 1.0, -8, 40], [x + 5, 3.4, 0.5, x + 0.5, 3.6, -8, 46], sm((t - 0.5) / (d - 0.5)))); });
// 6  Best boots in town.
S(6, (t, d) => { A(mail, -6, -8); hipsP(mail); mail.neck.rotation.x = sin(t * 9) * 0.06; face(mail, 'smile'); cam(mixv([-5.2, 4.7, -1, -6, 4.5, -8, 40], [-5.4, 4.7, -2.2, -6, 4.6, -8, 40], eo(t / d))); });
// 7  There's even a siren. One minute to noon, it howls, and the whole town clips in.
S(7, (t, d, w) => { const on = t > w('howls') - 0.1; sirenLamp.material.emissiveIntensity = on ? 1.5 + sin(t * 30) : 0.2; siren.rotation.y = on ? t * 6 : 0.4; siren.position.x = 12 + (on ? sin(t * 60) * 0.04 : 0);
  cam(mixv([17.5, 10.5, -2.5, 12, 12.6, -10.6, 40], [16, 11.5, -4.5, 12, 12.6, -10.6, 40], sm(t / d))); });
S(7, (t, d) => { shadowHalf = 34; ROW.forEach(([c, x], j) => { A(c, x, -8); const k = pulse(t, 0.1 + j * 0.12, 0.7); for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -0.9 * k; l.el.rotation.x = 1.7 * k; } c.body.rotation.x = 0.5 * k; c.aR.sh.rotation.x = -0.5 * k; if (t > 0.45 + j * 0.12) rope(c, x, -9.4); face(c, 'smile'); });
  cam(mixv([-3, 5, 13, 0, 3.4, -8, 52], [3, 5, 12, 0, 3.4, -8, 52], sm(t / d))); }, 'and');
// 8  Because floating is strictly forbidden.
S(8, (t, d, w) => { const k = pulse(t, w('strictly'), 0.5); noSign.rotation.z = sin(t * 40) * 0.03 * k; cam(mixv([-7, 4.8, 5, -10, 6, -10.6, 46], [-8.6, 5.4, 0.5, -10, 6.1, -10.6, 46], eo(t / d))); });
// 9  But I loved it.
S(9, (t, d) => { A(milo, 70, -42, PI); face(milo, 'happy'); rope(milo, 70, -40.4); milo.neck.rotation.z = 0.1; cam(mixv([70.6, 4.7, -50.5, 70, 4.5, -42, 40], [70.4, 4.7, -48.6, 70, 4.6, -42, 40], eo(t / d))); });
// 10 Every day at noon, I'd sneak behind the school, unclip my rope, and swim through the air for sixty perfect seconds.
S(10, (t, d) => { const x = 58 + t * 2.6; A(milo, x, -42, PI / 2); walkP(milo, t, 7, 0.4); milo.body.rotation.x = 0.25; milo.neck.rotation.y = sin(t * 3) * 0.7; face(milo, 'smile'); rope(milo, x - 1.8, -41.5); cam([x + 2, 4.2, -53, x + 1, 3.6, -42, 48]); });
S(10, (t, d, w) => { const off = t > w('rope') + 0.15, r = off ? sm((t - w('rope') - 0.15) / 1.2) : 0; Fl(milo, 70, 2.8 + r * 1.6, -42, 0, PI, 0); if (!off) { idleP(milo, t); rope(milo, 70, -40.4); milo.aR.sh.rotation.set(0.5, 0, 0.3); milo.aR.el.rotation.x = -0.4; } else hoverP(milo, t); face(milo, off ? 'happy' : 'smile');
  cam(mixv([71.5, 3.6, -49.5, 70, 3.2, -42, 44], [71.5, 4.4, -50, 70, 4.4, -42, 44], r)); }, 'unclip');
S(10, (t, d) => { const x = 58 + t * 4.2; Fl(milo, x, 11 + sin(t * 3) * 0.4, -42, 1.4, PI / 2, 0); swimP(milo, t); face(milo, 'happy'); cam([x + 3, 9.5, -57, x + 1, 11, -42, 46]); }, 'swim');
// 11 I could do flips. I could do the backstroke. I could touch the top of the flagpole.
S(11, (t, d) => { Fl(milo, 70, 12, -42, t * 7.5, PI, 0); sitP(milo, 1.5); milo.aR.sh.rotation.x = milo.aL.sh.rotation.x = -1.0; milo.aR.el.rotation.x = milo.aL.el.rotation.x = -0.9; face(milo, 'happy'); cam([70, 10.5, -56, 70, 12, -42, 44]); });
S(11, (t, d) => { const x = 78 - t * 4; Fl(milo, x, 11.5, -42, -1.4, PI / 2, 0); backP(milo, t); face(milo, 'smile'); cam([x - 2, 10, -56, x - 1, 11.5, -42, 46]); }, 'I', 1);
S(11, (t, d) => { const k = eo(t / 0.7); Fl(milo, 80.6, 21.4 + sin(t * 3) * 0.15, -42, 0, PI, 0); milo.aL.sh.rotation.z = -lerp(0.2, 2.35, k); milo.aL.el.rotation.z = -0.1; milo.lR.sh.rotation.x = 0.3; milo.lR.el.rotation.x = 0.5; milo.lL.el.rotation.x = 0.2; face(milo, 'happy');
  cam(mixv([78, 15, -57, 82.5, 21.6, -42, 46], [79, 17.5, -55, 82.5, 21.8, -42, 46], sm(t / d))); }, 'I', 2);
// 12 My best friend Zara said I was crazy.
S(12, (t, d) => { A(zara, 74.5, -42, PI); hipsP(zara); lookUp(zara, 0.45); zara.neck.rotation.y = -0.5; face(zara, 'flat'); rope(zara, 74.5, -40.4); Fl(milo, 68.6, 9.8 + sin(t * 2.5) * 0.3, -42, 0, PI, PI); hoverP(milo, t); face(milo, 'happy');
  cam(mixv([72.5, 3.6, -60, 71.6, 6.8, -42, 54], [72, 4, -58.5, 71.6, 7, -42, 54], sm(t / d))); });
// 13 You are crazy.
S(13, (t, d) => { A(zara, 74.5, -42, PI); hipsP(zara); face(zara, 'flat'); zara.neck.rotation.z = pulse(t, 0.25, 0.5) * 0.12; rope(zara, 74.5, -40.4); cam(mixv([74, 4.8, -49, 74.5, 4.6, -42, 38], [74.1, 4.8, -48.2, 74.5, 4.6, -42, 38], eo(t / d))); });
// 14 Dash said I'd end up on the moon.
S(14, (t, d, w) => { A(dash, 64, -42, PI); dash.aL.sh.rotation.z = -0.85; dash.aL.el.rotation.z = 1.5; pointP(dash, lerp(0, -2.75, eo((t - w('moon') + 0.45) / 0.3))); rope(dash, 64, -40.4); face(dash, 'smile');
  cam(mixv([64.6, 3.6, -51.5, 64, 4.8, -42, 44], [64.6, 3.2, -50.5, 64, 5.6, -42, 44], sm(t / d))); });
// 15 Send me a postcard.
S(15, (t, d) => { A(dash, 64, -42, PI); dash.aL.sh.rotation.z = -0.85; dash.aL.el.rotation.z = 1.5; pointP(dash, -1.45); dash.neck.rotation.z = -0.1; rope(dash, 64, -40.4); face(dash, 'smile'); cam(mixv([62.9, 4.8, -48.6, 64, 4.6, -42, 38], [63.1, 4.8, -48, 64, 4.6, -42, 38], eo(t / d))); });
// 16 Then, last Friday, my little sister Mochi chased a butterfly out the front door.
const mochiRun = (t) => [-64 + t * 3.3, -16.6 + t * 1.2];
S(16, (t, d) => { const [x, z] = mochiRun(t); A(mochi, x, z, 1.22); runP(mochi, t, 13); armsUpP(mochi, 0.7, sin(t * 13) * 0.15); face(mochi, 'happy'); mochi.body.userData.tail.rotation.y = sin(t * 13) * 0.6; setBfly(x + 3.4, 6.2, z + 1.2, t);
  cam([-57, 4.4, 1, x + 1.5, 3.8, z, 50]); });
// 17 Come back, butterfly!
S(17, (t, d) => { const [x, z] = mochiRun(t + 3.2); A(mochi, x, z, 1.22); runP(mochi, t, 13); armsUpP(mochi, 1, sin(t * 13) * 0.12); lookUp(mochi, 0.3); face(mochi, 'happy'); setBfly(x + 3.0, 6.4, z + 1.1, t + 3); cam([x + 6.5, 4.4, z + 3.6, x + 0.6, 4.6, z, 40]); });
// 18 It was eleven fifty-nine. She had no rope.
S(18, (t, d) => { setClock(-1 + sin(t * 30) * 0.004); cam(mixv(CLK(28), CLK(23), eo(t / d))); });
S(18, (t, d) => { A(mochi, -48, -12.5, 0.4); lookUp(mochi, 0.35); mochi.neck.rotation.y = sin(t * 2) * 0.5; face(mochi, 'smile'); setBfly(-46.4, 6.6, -11, t); setClock(-1); cam(mixv([-45, 9, 3, -48, 2.2, -12.5, 46], [-46, 6.5, -1, -48, 2.6, -12.5, 46], sm(t / d))); }, 'She');
// 19 The clock struck twelve, and she lifted right off the grass.
S(19, (t, d, w) => { setClock(-1 + tick(t, w('twelve') - 0.12)); const k = pulse(t, w('twelve') - 0.1, 0.3); cam(CLK(23 - k * 2)); });
const mochiUp = (t) => 3.0 + 7 * sm(t / 2.2);
S(19, (t, d) => { const y = mochiUp(t); Fl(mochi, -48, y, -12.5, 0, 0.4, sin(t * 2) * 0.12); hoverP(mochi, t); face(mochi, 'happy'); mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5; setBfly(-46.4, y + 4, -11, t); cam([-45.5, 3.4, -1.5, -48, y + 0.6, -12.5, 46]); }, 'and');
// 20 I wasn't worried. One minute, and she'd float right back down. So I counted.
const MILO_LAWN = [-57, -10.5];
S(20, (t, d, w) => { A(milo, ...MILO_LAWN, 0.5); hipsP(milo); lookUp(milo, 0.4); milo.neck.rotation.y = 0.3; face(milo, 'smile'); rope(milo, -57.8, -11.9); const k = eo((t - w('counted') + 0.3) / 0.3); milo.aR.sh.rotation.set(-1.9 * k, 0, lerp(0.85, 0.3, k)); milo.aR.el.rotation.set(-0.9 * k, 0, -1.5 * (1 - k));
  cam(mixv([-54.4, 4.2, -3, -57, 4.5, -10.5, 44], [-55, 4.4, -4.2, -57, 4.6, -10.5, 44], sm(t / d))); });
// 21 Fifty-eight. Fifty-nine. Sixty.
S(21, (t, d, w) => { A(milo, ...MILO_LAWN, 0.5); milo.aL.sh.rotation.z = -0.85; milo.aL.el.rotation.z = 1.5; lookUp(milo, 0.4); face(milo, 'smile'); rope(milo, -57.8, -11.9); const n = t >= w('Sixty') ? 2 : t >= w('nine') ? 1 : 0;
  milo.aR.sh.rotation.set(-1.9, 0, 0.3); milo.aR.el.rotation.x = -0.9 - pulse(t, [w('Fifty'), w('nine'), w('Sixty')][n], 0.25) * 0.4; const dist = [6.8, 5.8, 4.9][n]; cam([-57 + dist * 0.42, 4.7, -10.5 + dist, -57, 4.7, -10.5, 40]); });
// 22 Nothing came down.
S(22, (t, d) => { shadowHalf = 40; Fl(mochi, -48, 15 + sin(t * 1.5) * 0.3, -12.5, 0, 0.4, 0.15); hoverP(mochi, t); face(mochi, 'happy'); setCar(-36, 10 + sin(t * 1.2) * 0.3, 1, 0.8, 0.3, 0.2); setDog(-60, 8 + sin(t * 1.7) * 0.3, -3, 1, t, 1, 0.3);
  A(milo, ...MILO_LAWN, 0.5); lookUp(milo, 0.6); face(milo, 'flat'); rope(milo, -57.8, -11.9); cam(mixv([-49, 1.6, 12, -48, 9, -8, 56], [-49, 1.6, 11, -48, 9.4, -8, 56], t / d)); });
// 23 Sixty-one. Sixty-two.
S(23, (t, d, w) => { A(milo, ...MILO_LAWN, 0.5); lookUp(milo, 0.5); const sh = t > w('sixty-two') - 0.05; face(milo, sh ? 'shock' : 'flat'); rope(milo, -57.8, -11.9); if (sh) { milo.aR.sh.rotation.z = 0.5; milo.aL.sh.rotation.z = -0.5; }
  cam(mixv([-55.6, 4.9, -5.2, -57, 4.7, -10.5, 38], [-55.9, 4.9, -6.2, -57, 4.7, -10.5, 38], eo(t / d))); });
// 24 I looked up at the clock tower. The big hand was stuck on twelve.
S(24, (t, d, w) => { setClock(sin(t * 45) * 0.05); const k = sm((t - w('The', 1) + 0.2) / 0.5); cam(mixv([2, 2.5, -6, 0, 26, -35, 52], [0, 27.5, -11, 0, 30.2, CLOCK.z, 40], k)); });
// 25 The whole town was screaming, hanging onto their ropes. Nobody let go.
S(25, (t, d) => { shadowHalf = 34; rowHover(t, 2.4, 'panic'); const x = lerp(-9, 9, sm(t / d)); cam([x, 5, 9, x * 1.05, 5.4, -8, 50]); });
// 26 And Mochi was getting smaller and smaller.
S(26, (t, d) => { const y = 22 + t * 9; Fl(mochi, -48, y, -12.5, 0, 0.4, sin(t * 3) * 0.2); panicP(mochi, t); face(mochi, 'shock'); cam([-50, 1.8, -4, -48, y, -12.5, 50]); });
// 27 Milo!
S(27, (t, d) => { Fl(mochi, -48, 46, -12.5, 0.15, 0.3, sin(t * 4) * 0.1); armsUpP(mochi, 1, sin(t * 18) * 0.12); mochi.lR.sh.rotation.x = sin(t * 12) * 0.5; mochi.lL.sh.rotation.x = -sin(t * 12) * 0.5; face(mochi, 'shock'); cam(mixv([-46.2, 46, -5, -48, 47.4, -12.4, 42], [-46.4, 46.4, -6.2, -48, 47.6, -12.4, 42], eo(t / d))); });
// 28 So I unclipped.
S(28, (t, d, w) => { const off = t > w('unclipped') + 0.12, r = off ? sm((t - w('unclipped') - 0.12) / 1.0) : 0; Fl(milo, MILO_LAWN[0], 2.8 + r * 1.4, MILO_LAWN[1], 0, 0.5, 0); if (!off) { idleP(milo, t); rope(milo, -57.8, -11.9); } else hoverP(milo, t);
  milo.aR.sh.rotation.set(0.45, 0, 0.3); milo.aR.el.rotation.x = -0.5; face(milo, 'flat'); cam(mixv([-54.2, 3.2, -6.5, -57.2, 2.6, -10.8, 38], [-54.2, 3.6, -6.5, -57.2, 3.6, -10.8, 38], r)); });
// 29 I kicked off the mailbox. Then a lamp post. Then the roof of the bakery.
function kick(t, d, x, y0, z, yaw) { const k = t / d, cr = 1 - sm(k / 0.35), y = y0 + 5.5 * eo((k - 0.25) / 0.75); Fl(milo, x + 2.2 * eo((k - 0.25) / 0.75), y, z, 0.35 * (1 - cr), yaw, 0);
  for (const l of [milo.lR, milo.lL]) { l.sh.rotation.x = -1.1 * cr; l.el.rotation.x = 1.7 * cr; } armsUpP(milo, 1 - cr * 0.6); face(milo, 'flat'); return y; }
S(29, (t, d) => { const y = kick(t, d, -52, 6.9, -8.6, 0.7); cam([-47, 3.2, 2.5, -51, y - 1.2, -8.6, 48]); });
S(29, (t, d) => { const y = kick(t, d, -40, 12.9, -9.0, 0.7); cam([-35, 8.6, 1.5, -39.4, y - 1.6, -9, 48]); }, 'Then', 0);
S(29, (t, d) => { const y = kick(t, d, 22, 14.1, -19, 0.7); cam([30, 10.5, -4, 24, y - 2, -19, 50]); }, 'Then', 1);
// 30 I'd done this a thousand times.
S(30, (t, d) => { const x = 22 - t * 4, y = 20 + t * 1.2; Fl(milo, x, y, -19, 1.1, -PI / 2, 0); swimP(milo, t, 1.9); milo.neck.rotation.set(-0.9, 0.5, 0); face(milo, 'happy'); cam([x - 3.5, y + 0.8, -11, x - 1.2, y + 0.4, -19, 42]); });
// 31 I caught Mochi by the tail of her hoodie and pulled her onto my back.
S(31, (t, d) => { const y = 24 + t * 0.6; Fl(mochi, 5.4, y, -19, 0, 0.6 + t * 0.8, 0.2); hoverP(mochi, t); face(mochi, 'shock'); const x = 17.4 - 4.2 * eo(t / d); Fl(milo, x, y - 0.4, -19, 1.2, -PI / 2, 0); armsUpP(milo, 1); milo.lR.sh.rotation.x = sin(t * 9) * 0.3; milo.lL.sh.rotation.x = -sin(t * 9) * 0.3; milo.neck.rotation.x = -0.9; face(milo, 'flat');
  cam([9.5, y + 1, -4.5, 8.6, y, -19, 48]); });
S(31, (t, d) => { const y = 26 + t * 0.8; piggy(t, 6, y, -19, 0, 'happy'); hoverP(milo, t); milo.aR.sh.rotation.z = 0.3; milo.aL.sh.rotation.z = -0.3; face(milo, 'happy'); cam(mixv([8.5, y + 1, -10.5, 6, y + 1, -19.4, 44], [7.6, y + 1.2, -11.4, 6, y + 1.2, -19.4, 44], eo(t / d))); }, 'pulled');
// 32 Again! Again!
S(32, (t, d) => { const y = 27.6 + t * 0.8; piggy(t, 6, y, -19, 0, 'happy'); hoverP(milo, t); milo.aR.sh.rotation.z = 0.5; milo.aL.sh.rotation.z = -0.5; armsUpP(mochi, 1, sin(t * 16) * 0.2); face(milo, 'flat'); cam([6.9, y + 3.6, -13.6, 6, y + 3.3, -20.7, 36]); });
// 33 But we were still going up. And that's when I saw it.
S(33, (t, d) => { shadowHalf = 60; const y = 29 + t * 1.6; piggy(t, 6, y, -19, 0, 'happy'); hoverP(milo, t); milo.aR.sh.rotation.z = 0.5; milo.aL.sh.rotation.z = -0.5; lookUp(milo, -0.5); face(milo, 'shock'); cam([8.5, y + 14, -9, 6, y - 2, -19.5, 52]); });
S(33, (t, d) => { const y = 32.2 + t * 0.5; piggy(t, 6, y, -19, 0, 'happy'); hoverP(milo, t); milo.aR.sh.rotation.z = 0.5; milo.aL.sh.rotation.z = -0.5; milo.neck.rotation.y = 0.7 * eo(t / 0.3); face(milo, 'shock'); cam(mixv([7.2, y + 2.4, -13.6, 6, y + 2.3, -19, 38], [7.0, y + 2.4, -14.4, 6, y + 2.3, -19, 38], eo(t / d))); }, 'And');
// 34 A red kite, jammed in the gears of the clock.
S(34, (t, d) => { gears.forEach((g, i) => g.rotation.z = sin(t * 34 + i) * 0.05); kite.rotation.z = 0.6 + sin(t * 17) * 0.06; cam(mixv([5, 25.5, -17, 0.3, 23.3, -34.6, 40], [3.4, 24.6, -21, 0.3, 23.3, -34.6, 40], eo(t / d))); });
// 35 I grabbed the big hand with both arms and pulled. It didn't move.
S(35, (t, d) => { atHand(t); setClock(sin(t * 45) * 0.04); cam(mixv([11, 36, -19, 0, 31.6, -33, 50], [10, 35.4, -20.5, 0, 31.6, -33, 50], sm(t / d))); });
// 36 My fingers were slipping. The town was getting tiny.
S(36, (t, d) => { atHand(t); setClock(sin(t * 45) * 0.04); cam(mixv([-4.2, 31.4, -32.4, 0, 32.5, -34.4, 38], [-4.0, 31.2, -32.6, 0, 32.4, -34.4, 38], t / d)); });
S(36, (t, d) => { shadowHalf = 60; rowHover(t, 2.4, 'panic'); cam(mixv([0, 62, -18, 0, 0, -12, 50], [0, 74, -18, 0, 0, -12, 50], sm(t / d))); }, 'The');
// 37 Then I heard a click.
S(37, (t, d, w) => { const off = t > w('click'); Fl(zara, -7, 5.2 + (off ? sm((t - w('click')) / 0.6) * 0.8 : 0), -13.5, 0, 0, 0); panicP(zara, t * 0.4); face(zara, 'flat'); if (!off) rope(zara, -7, -14.8); cam(mixv([-3.6, 3.4, -6, -7.1, 4.4, -13.9, 40], [-3.9, 3.6, -6.6, -7.1, 4.6, -13.9, 40], eo(t / d))); });
// 38 Zara had unclipped.
S(38, (t, d) => { const k = t / d, x = -7 + 2 * k, y = 9 + 10 * k, z = -15 - 8 * k; Fl(zara, x, y, z, 0.7, PI, 0); swimP(zara, t, 2); face(zara, 'flat'); cam([x + 9, y - 2, z + 6, x, y + 0.5, z, 46]); });
// 39 Still think you're crazy.
S(39, (t, d) => { atHand(t, 0.4); Fl(zara, -4.5, HANDY, HANDZ, 0, 0.6, 0); hoverP(zara, t); zara.aR.sh.rotation.z = 0.35; zara.aL.sh.rotation.z = -0.35; face(zara, 'happy'); setClock(0); cam(mixv([-3.2, 33.6, -24.8, -4.5, 33.1, -32.2, 36], [-3.3, 33.6, -25.6, -4.5, 33.1, -32.2, 36], eo(t / d))); });
// 40 Then Dash.
S(40, (t, d) => { const y = 8 + t * 9; Fl(dash, 6, y, -16, 0, 0, sin(t * 2) * 0.1); hipsP(dash); dash.lR.sh.rotation.x = 0.2; dash.lR.el.rotation.x = 0.3; face(dash, 'smile'); cam([9.5, y - 4.5, -7.5, 6, y + 0.4, -16, 46]); });
// 41 I'm not going to the moon alone.
S(41, (t, d) => { atHand(t, 0.4); Fl(dash, 4.5, HANDY, HANDZ, 0, -0.6, 0); hipsP(dash); face(dash, 'smile'); dash.neck.rotation.z = pulse(t, 0.3, 0.5) * 0.12; setClock(0); cam(mixv([3.2, 33.6, -24.8, 4.5, 33.1, -32.2, 36], [3.3, 33.6, -25.6, 4.5, 33.1, -32.2, 36], eo(t / d))); });
// 42 The three of us pulled together. The kite popped out. And the big hand went tick.
S(42, (t, d) => { atHand(t); helper(zara, t, -1); helper(dash, t, 1); face(zara, 'flat'); face(dash, 'smile'); setClock(sin(t * 45) * 0.05); const s = sin(t * 37) * 0.05; cam([-9 + s, 37, -18, 0, 31.4, -33, 54]); });
S(42, (t, d) => { const k = eo(t / d); gears.forEach((g, i) => g.rotation.z = (i % 2 ? -1 : 1) * k * 5); kite.position.set(0.2 + k * 2.5, 23.4 + k * 3.5, -34.3 + k * 7); kite.rotation.set(k * 2, k * 6, 0.6 + k * 4); cam([4, 25, -20, 0.8, 24, -34.6, 42]); }, 'The', 1);
S(42, (t, d, w) => { kite.visible = false; setClock(tick(t, w('tick') - 0.06)); gears.forEach((g, i) => g.rotation.z = (i % 2 ? -1 : 1) * t * 3); cam(mixv(CLK(26, 38), CLK(22, 38), eo(t / d))); }, 'And');
// 43 Twelve oh one.
S(43, (t, d) => { kite.visible = false; setClock(1); gears.forEach((g, i) => g.rotation.z = (i % 2 ? -1 : 1) * t * 3); cam(mixv(CLK(22, 38), CLK(32, 40), sm(t / d))); });
// 44 Everything fell. Cars. Dogs. Soup.
const fall = (t, h, t0 = 0) => { const k = t - t0; if (k < 0) return h; const tl = Math.sqrt(h / 70); if (k < tl) return h - 70 * k * k; const b = k - tl; return Math.max(0, 0.9 * Math.abs(sin(b * 9)) * Math.exp(-b * 4.5)); };
S(44, (t, d) => { kite.visible = false; shadowHalf = 40; setClock(1); setCar(-34, 0.05 + fall(t, 11, 0.1), 1.5, 0.3, 0); setDog(-22, 0.3 + fall(t, 8, 0.25), -3.2, 0.6, t, 1); cam([-28, 2.2, 15, -28, 3.6, -1, 54]); });
S(44, (t, d) => { kite.visible = false; const y = fall(t + 0.6, 6); setCar(-34, 0.05 + y, 1.5, 0.3, 0, 0); splash(t, -34, 0.2, 1.5, 0.12, 0); cam([-27.5 + sin(t * 40) * 0.06 * Math.exp(-t * 5), 2.2, 8.5, -34, 1.6 + y * 0.3, 1.5, 46]); }, 'Cars');
S(44, (t, d) => { kite.visible = false; const y = fall(t + 0.5, 5); setDog(-22, 0.3 + y, -3.2, 0.6, t, y > 0.05 ? 1 : 0.15); cam([-17.5, 2.4, 2.5, -21.6, 1.9 + y * 0.4, -3.2, 44]); }, 'Dogs');
S(44, (t, d) => { kite.visible = false; const lift = Math.max(0, 1 - t * 4.5); setSoup(408, 3.35, -3, lift, t); splash(t, 408, 4.1, -3, 0.2, 9, 0.28); cam([408.5, 5.4, 4.4, 408, 4.4, -3, 40]); }, 'Soup');
// 45 We landed in the fountain.
function fountainKids(t, mood = 'happy') { [[milo, -2.7, -14.2, 0.15], [mochi, 2.7, -14.2, -0.15], [zara, -5.4, -21.5, 0.5], [dash, 5.4, -21.5, -0.5]].forEach(([c, x, z, ry], j) => { Fl(c, x, 2.15, z, 0, ry, 0); sitP(c, 0.15); if (c === zara) { c.lR.sh.rotation.x = c.lL.sh.rotation.x = -1.05; }
  if (mood === 'happy') armsUpP(c, 0.5 + 0.5 * sin(t * 6 + j) * 0.3, sin(t * 9 + j) * 0.15); face(c, 'happy'); }); mochi.body.userData.tail.rotation.y = sin(t * 6) * 0.5; hipsP(dash); }
S(45, (t, d) => { kite.visible = false; setClock(1.2); fountainKids(t); splash(t, 0, 1.6, -17, 0, 26, 1.1); cam(mixv([0, 9, 6, 0, 2.6, -17, 50], [0, 7.5, 3.5, 0, 2.8, -17, 50], eo(t / d))); });
// 46 After that, everything changed.
S(46, (t, d) => { kite.visible = false; shadowHalf = 50; setClock(20 + t); A(t1, -8 + t * 1.6, -8, PI / 2); walkP(t1, t); A(k2, 9 - t * 1.6, -8.6, -PI / 2); walkP(k2, t + 1); cam(mixv([-13, 4, 12, 0, 12, -30, 52], [-9, 7, 10, 0, 15, -30, 52], sm(t / d))); });
// 47 The mayor took down the siren. The school unbolted the desks.
S(47, (t, d) => { kite.visible = false; siren.position.set(13.6, 0.75, -7.2); siren.rotation.set(0, 0.6, 0); A(t1, 9.4, -7.6, 0.5); t1.aR.sh.rotation.x = -0.6 + sin(t * 10) * 0.3; t1.aL.sh.rotation.x = -0.6 - sin(t * 10) * 0.3; t1.aR.el.rotation.x = t1.aL.el.rotation.x = -0.9; face(t1, 'happy');
  cam(mixv([15.5, 6, 2.5, 11.5, 4.2, -9, 48], [14.5, 4.6, 1, 11.5, 3.4, -8.5, 48], sm(t / d))); });
S(47, (t, d) => { kite.visible = false; desks.forEach((g, j) => { g.position.y = 2.2 + sin(t * 1.6 + j * 2) * 0.5 + j * 0.7; g.rotation.set(sin(t + j) * 0.25, t * 0.4 * (j - 1), sin(t * 1.3 + j) * 0.3); });
  [[k1, 294, 6.6], [k2, 306, 7.4]].forEach(([c, x, y], j) => { Fl(c, x, y + sin(t * 2 + j) * 0.3, -5.8, 0, 0, sin(t * 1.4 + j) * 0.2); armsUpP(c, 1, sin(t * 8 + j) * 0.15); c.lR.sh.rotation.x = sin(t * 5 + j) * 0.4; c.lL.sh.rotation.x = -sin(t * 5 + j) * 0.4; face(c, 'happy'); });
  cam(mixv([300, 5, 15, 300, 6.5, -4, 50], [300, 6.5, 13.5, 300, 7.5, -4, 50], sm(t / d))); }, 'The', 2);
// 48 Now, every day at noon, the whole town unclips, and for one minute, everybody swims.
function townSwim(t) { [[t1, -11, 7, -9, 0], [gran, -5, 10.5, -12, 1], [k1, 1.5, 6.5, -8, 0], [t2, 8, 10, -11, 1], [k2, 14, 7.5, -9, 0], [zara, -17, 11, -12, 0]].forEach(([c, x, y, z, back], j) => { const dx = sin(t * 0.7 + j) * 1.0;
  if (back) { Fl(c, x + dx, y + sin(t * 1.3 + j) * 0.4, z, -1.35, PI / 2, 0); backP(c, t + j); } else { Fl(c, x + dx, y + sin(t * 1.3 + j) * 0.4, z, 1.35, j % 2 ? PI / 2 : -PI / 2, 0); swimP(c, t + j * 0.3, 1.3); } face(c, 'happy'); }); }
S(48, (t, d) => { kite.visible = false; shadowHalf = 44; setClock(0.4); townSwim(t); cam(mixv([0, 3.5, 12, 0, 7.5, -10, 56], [0, 8.5, 15, 0, 9.5, -10, 56], sm(t / d))); });
// 49 Grandmas do the backstroke. Dash does cannonballs off the bakery.
S(49, (t, d) => { kite.visible = false; const x = -26 + t * 3.2; Fl(gran, x, 8 + sin(t * 2) * 0.3, -8, -1.35, -PI / 2, 0); backP(gran, t); face(gran, 'smile'); cam([x + 2.5, 6.5, 4, x + 1, 8, -8, 46]); });
S(49, (t, d) => { kite.visible = false; const k = t / d; Fl(dash, 24 + k * 2, 14.5 + k * 9, -17 + k * 5, t * 8, 0.4, 0); for (const l of [dash.lR, dash.lL]) { l.sh.rotation.x = -1.5; l.el.rotation.x = 1.6; } for (const [l, s] of [[dash.aR, 1], [dash.aL, -1]]) { l.sh.rotation.set(-1.0, 0, s * 0.5); l.el.rotation.x = -0.4; } face(dash, 'smile');
  cam([31, 10, -2, 24.6 + k * 2, 15 + k * 8, -16 + k * 5, 50]); }, 'Dash');
// 50 Everyone except the mailman.
S(50, (t, d) => { kite.visible = false; shadowHalf = 40; A(mail, 0, -8); lookUp(mail, 0.5); face(mail, 'sad'); Fl(t1, -6.5, 10.5 + sin(t * 1.5) * 0.3, -10, 1.35, PI / 2, 0); swimP(t1, t, 1.3); face(t1, 'happy'); Fl(k1, 6.5, 11.5 + sin(t * 1.5 + 1) * 0.3, -11, 1.35, -PI / 2, 0); swimP(k1, t + 0.4, 1.3); face(k1, 'happy');
  cam(mixv([0, 4.6, 9, 0, 6.6, -8, 52], [0, 4.6, 5, 0, 5.4, -8, 50], eo(t / d))); });
// 51 He still can't get his boots off.
S(51, (t, d) => { kite.visible = false; A(mail, 0, -8, 0.5); mail.body.rotation.x = 0.85; mail.neck.rotation.x = -0.3; for (const [l, s] of [[mail.aR, 1], [mail.aL, -1]]) { l.sh.rotation.set(-0.75 + sin(t * 22) * 0.04, 0, s * 0.1); l.el.rotation.x = -0.1; } mail.body.rotation.z = sin(t * 22) * 0.03; face(mail, 'sad');
  cam(mixv([3.6, 2.2, -2.6, 0.3, 2.2, -8, 42], [3.2, 2.0, -3.2, 0.3, 2.0, -8, 42], sm(t / d))); });
// 52 A little help?
S(52, (t, d) => { kite.visible = false; A(mail, 0, -8); face(mail, 'sad'); mail.aR.sh.rotation.z = 0.5; mail.aR.el.rotation.z = 0.5; mail.neck.rotation.z = 0.12; const x = 7 - t * 3.4; Fl(milo, x, 8.6 + sin(t * 2) * 0.3, -15, 0, 0, PI); milo.aR.sh.rotation.z = 2.3; milo.aR.el.rotation.z = 0.5 + sin(t * 12) * 0.5; milo.aL.sh.rotation.z = -0.9; face(milo, 'happy');
  cam(mixv([0.5, 4.9, -1.6, 0, 5.2, -8, 42], [0.4, 4.9, -2.6, 0, 5.2, -8, 42], eo(t / d))); });

// ---- added lines ----
// 100 Float once, and you got detention. Float twice, and they bolted you to your chair.
S(100, (t, d, w) => { const two = t > w('twice') - 0.05; Fl(dash, 300, two ? 4.3 : 5.6 + sin(t * 2.2) * 0.2, -5.6, 0, 0, 0); if (two) { sitP(dash, 1.5); hipsP(dash); rope(dash, 298.6, -2.6, 3.2); face(dash, 'sad'); } else { hoverP(dash, t); rope(dash, 300, -2.6, 3.2); face(dash, 'smile'); }
  cam(mixv([301.5, 5.6, 10, 300, 5.2, -5, 46], [300.8, 5.4, 7, 300, 5, -5, 46], eo(t / d))); });
// 101 For one minute a day, I was the only kid in town who could fly.
S(101, (t, d) => { shadowHalf = 60; const x = -30 + t * 9; Fl(milo, x, 34 + sin(t * 2) * 0.5, -12, 1.35, PI / 2, sin(t * 1.5) * 0.25); armsUpP(milo, 1); milo.aR.sh.rotation.z = 0.5; milo.aL.sh.rotation.z = -0.5; milo.neck.rotation.x = -0.9; milo.lR.sh.rotation.x = sin(t * 8) * 0.25; milo.lL.sh.rotation.x = -sin(t * 8) * 0.25; face(milo, 'happy');
  cam([x - 10, 42, 6, x + 4, 28, -14, 52]); });
// 102 The mailman just stood there, in his boots.
S(102, (t, d) => { A(mail, 0, -8, -0.3); hipsP(mail); lookUp(mail, 0.3); face(mail, 'smile'); cam(mixv([3.4, 1.4, -2.4, 0.2, 1.2, -8, 42], [3.2, 4.2, -1.6, 0, 4.2, -8, 44], sm(t / d))); });
// 103 Don't look at me.
S(103, (t, d) => { A(mail, 0, -8, -0.1); const k = eo(t / 0.25); mail.aR.sh.rotation.z = 0.75 * k; mail.aR.el.rotation.z = 0.9 * k; mail.aL.sh.rotation.z = -0.75 * k; mail.aL.el.rotation.z = -0.9 * k; mail.neck.rotation.y = sin(t * 9) * 0.25; face(mail, 'smile'); cam(mixv([0.8, 4.7, -1.8, 0, 4.6, -8, 40], [0.7, 4.7, -2.6, 0, 4.6, -8, 40], eo(t / d))); });
// 104 Just never this high.
S(104, (t, d) => { shadowHalf = 60; Fl(milo, 14, 30 + t * 1.5, -19, 1.1, -PI / 2, 0); swimP(milo, t, 1.9); face(milo, 'flat'); cam(mixv([38, 36, 14, 12, 22, -19, 52], [42, 40, 16, 12, 22, -19, 52], sm(t / d))); });
// 105-107 fountain close-ups
S(105, (t, d) => { kite.visible = false; setClock(1.3); fountainKids(t, 'calm'); zara.aR.sh.rotation.z = 0.3; zara.aL.sh.rotation.z = -0.3; face(zara, 'flat'); cam(mixv([-3.6, 5.2, -14.2, -5.4, 4.7, -21.5, 38], [-3.8, 5.2, -15, -5.4, 4.7, -21.5, 38], eo(t / d))); });
S(106, (t, d) => { kite.visible = false; setClock(1.3); fountainKids(t, 'calm'); armsUpP(mochi, 1, sin(t * 16) * 0.2); face(mochi, 'happy'); face(zara, 'flat'); cam(mixv([3.8, 5.0, -7.8, 2.7, 4.9, -14.2, 38], [3.6, 5.0, -8.6, 2.7, 4.9, -14.2, 38], eo(t / d))); });
S(107, (t, d) => { kite.visible = false; setClock(1.3); fountainKids(t, 'calm'); face(zara, 'flat'); dash.neck.rotation.z = -0.1; cam(mixv([3.6, 5.2, -14.2, 5.4, 4.7, -21.5, 38], [3.8, 5.2, -15, 5.4, 4.7, -21.5, 38], eo(t / d))); });
// 108 Kids race to the top of the flagpole.
S(108, (t, d) => { kite.visible = false; [[k1, 80.4, 0], [k2, 87.6, 0.35]].forEach(([c, x, ph], j) => { Fl(c, x, 9 + (t + ph) * 5.5, -42, 0.25, PI, sin(t * 3 + j) * 0.1); swimP(c, t + ph, 2.2); c.neck.rotation.x = -0.5; face(c, 'happy'); });
  cam([83, 8 + t * 4.2, -60, 84, 13 + t * 5.2, -42, 52]); });
// 109 And the baker gives out free soup. You just have to catch it.
S(109, (t, d) => { kite.visible = false; setSoup(24, 4.2, -12.6, 1.6, t); Fl(k2, 28.6, 7.2 + sin(t * 2) * 0.3, -12.6, 0, -0.9, 0.15); armsUpP(k2, 1, sin(t * 10) * 0.2); lookUp(k2, 0.3); face(k2, 'happy'); A(t2, 20, -12.6, 0.5); t2.aR.sh.rotation.x = -1.2; t2.aR.el.rotation.x = -0.4; face(t2, 'happy');
  cam(mixv([25.5, 5.5, 2, 24.6, 6, -12.6, 48], [25.2, 6.2, -0.5, 24.6, 6.6, -12.6, 48], sm(t / d))); });

shots.sort((a, b) => a.t - b.t);
shots[0].t = 0;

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
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 26;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) c.body.userData.tail.rotation.y = 0; });
  car.visible = dog.visible = soup.visible = bfly.visible = false; drops.forEach(d => d.visible = false);
  kite.visible = true; kite.position.set(0.2, 23.4, -34.3); kite.rotation.set(0, 0, 0.6); gears.forEach(g => g.rotation.z = 0);
  siren.position.set(12, 12.3, -10.6); siren.rotation.set(0, 0.4, 0); sirenLamp.material.emissiveIntensity = 0.2; noSign.rotation.z = 0; setClock(0);
  desks.forEach((g) => { g.position.y = 0; g.rotation.set(0, 0, 0); });
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); caption(t);
  return k;
}
await document.fonts.load(`900 40px Cap`);
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return collisions(); };
window.renderAt(0);
window.__ready = true;
