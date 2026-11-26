// ====================== EVERY CLOCK IS COUNTING DOWN: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo(Math.min(1, Math.max(0, (t - t0) / d)));
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const sunFrom = (dx, dy, dz) => sun.position.set(sun.target.position.x + dx, dy, sun.target.position.z + dz);
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(Math.min(1, t / d))));
const vpush = (p0, p1, l0, l1, fov, t, d, f = sm) => push([...p0, ...l0, fov], [...p1, ...l1, fov], t, d, f);
function md(name, flash = 0) { mood(name, flash); }
const SIDE = 0.3, ROAD = 0.12;
// ---------- clocks ----------
const kplate = (t, d) => vpush([404.1, 12.3, 3.4], [404.1, 12.2, 2.4], KPLATE, KPLATE, 36, t, d, eo);
const KFACE = [404, 14.0, -7.8], KPLATE = [404, 14.0 + KCK.py, -7.8], BFACE = [1.2, 15.9, -19.9], BPLATE = [1.2, 15.9 + BCK.py, -19.9];
const T0 = (i, w, n) => WT(i, w, n);                                                   // absolute time of a word
const TZERO = () => LN[26].start;                                                      // the moment the countdown reaches zero
// what the tower and every clock says at absolute time T on the night of the comet
function nightCount(T) { if (T >= TZERO() - 0.05) return '0'; if (T >= LN[225].start - 0.05) return '1'; if (T >= LN[125].start - 0.05) return '2'; if (T >= LN[25].start - 0.05) return '3';
  const a = LN[22].start, b = LN[25].start - 0.05; return String(Math.max(4, Math.min(10, 10 - Math.floor((T - a) / (b - a) * 6)))); }
const secs = (T) => { const n = nightCount(T); return n === '1' ? '1 SECOND' : n + ' SECONDS'; };
// ---------- the living room / kitchen (x 386..416, back wall z = -8) ----------
const WXC0 = 404;
function room() { md('inday'); SUN1.visible = false; }
function granKnits(t) { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.9 + sin(t * 10) * 0.1; gran.aL.el.rotation.x = -0.9 - sin(t * 10) * 0.1; face(gran, 'smile'); gran.neck.rotation.x = 0.22; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }
const cuGran = (t, d, o = {}) => cu(gran, t, d, { dist: 7.6, yaw: 0.25, ...o });
const miloAtTable = (f = 'smile', look = 0) => { A(milo, 404.0, 0.7, PI / 2 - 0.25, 0); face(milo, f); milo.neck.rotation.x = -look; return milo; };
const momInKitchen = (f = 'smile') => { A(mom, 411.4, 1.9, -PI / 2 + 0.45, 0); face(mom, f); return mom; };
const kidsAtBoard = (t, zf = 'talk', mf = 'smile', df = 'smile', dash_ = true) => { BOARD.visible = true;
  A(zara, 403.7, -0.5, -0.15, 0); face(zara, zf); zara.aL.sh.rotation.set(-0.25, 0, -1.25 + sin(t * 2) * 0.04); zara.aL.el.rotation.set(-0.2, 0, 0); zara.neck.rotation.y = -0.2;
  A(milo, 392.2, -1.9, PI / 2 + 0.25, 0); face(milo, mf);
  if (dash_) { A(dash, 408.4, 1.4, -0.7, 0); face(dash, df); } };
const chalkAt = (T) => { let n = 1; for (let k = 0; k < 3; k++) if (T >= T0(13, 'minus', k) - 0.05) n = 2 + k; if (T >= T0(14, 'snack') - 0.05) n = 5; if (T >= T0(15, 'zero') - 0.05) n = 6; return n; };
function dashSnacks(t) { put(SNACKS, 411.5, 0, 5.4); SNACKS.visible = true; put(POUF, 411.5, 0, 4.58); A(dash, 411.5, 5.4, 0, 0); sitP(dash, 1.5); COOKIE.visible = true;
  const m = 0.5 + 0.5 * sin(t * 7); dash.aR.sh.rotation.set(-1.2 - 0.3 * m, 0, -0.12); dash.aR.el.rotation.set(-0.72, 0, 0); dash.aL.sh.rotation.set(-0.5, 0, -0.15); dash.aL.el.rotation.set(-0.6, 0, 0); face(dash, m > 0.6 ? 'shock' : 'smile'); dash.neck.rotation.x = 0.08 * m; }
// ---------- the street and the tower (tower front at z = -28, x = -9.3) ----------
function street(n = 'day') { md(n); }
const pellWinds = (t, f = 'smile') => { A(walker, -6.9, -25.15, PI, 0); disguise(false, false); face(walker, f); for (const [l, s] of [[walker.aR, 1], [walker.aL, -1]]) { l.sh.rotation.set(-1.5, 0, -s * 0.06); l.el.rotation.set(-0.08, 0, 0); } walker.body.rotation.y = sin(t * 3) * 0.05; TOWER.wheel.rotation.z = t * 1.6; };
const passers2 = (t) => { A(t1, -20 + t * 1.6, -7.6, PI / 2, SIDE); walkP(t1, t, 4.2, 0.32); face(t1, 'smile'); A(painter, -24.2 + t * 1.6, -7.5, PI / 2, SIDE); walkP(painter, t + 0.7, 4.2, 0.32); face(painter, 'happy'); };
const passers = (t) => { A(t1, -24.6 + t * 2.3, -7.9, PI / 2, SIDE); walkP(t1, t, 4.6, 0.34); face(t1, 'smile'); A(painter, -28.4 + t * 2.3, -7.6, PI / 2, SIDE); walkP(painter, t + 0.7, 4.6, 0.34); face(painter, 'happy'); };
// ---------- the hill (summit plateau y = 20, centre HX0, HZ0; the row faces +z, toward the town and the comet) ----------
const HP = (dx, dz, dy = 0) => [HX0 + dx, hillY(HX0 + dx, HZ0 + dz) + dy, HZ0 + dz];
function hillNight(flash = 0) { md(flash > 0 ? 'lit' : 'hill', flash); }
function onHill(c, dx, dz, ry = PI) { const x = HX0 + dx, z = HZ0 + dz; return A(c, x, z, ry, hillY(x, z)); }
const carry = (c, key = 'chair') => { CARRY[c.o.name][key].visible = true; };
// the procession: everybody walks up toward -z; z0 = start distance from the summit centre
const PROC = [['pell', 'chairs', -1.5, 30], ['mail', 'sofa', 1.0, 35], ['mom', 'roll', -1.2, 40], ['milo', 'chair', 1.2, 44], ['gran', 'thermos', -1.0, 48], ['zara', 'chair', 1.0, 52], ['dash', 'chair', -1.2, 56], ['mochi', 'chair', 1.0, 60], ['k1', 'chair', -1.0, 64], ['t2', 'chair', 1.3, 68], ['painter', 'chair', -0.8, 72], ['k2', 'chair', 0.4, 76]];
const BYN = Object.fromEntries(ALL.map(c => [c.o.name, c]));
function walkOne(n, key, dx, z, T) { const c = BYN[n]; onHill(c, dx, z, PI); walkP(c, T + z, 4.4, 0.32);
    if (key === 'thermos') { CARRY.gran.thermos.visible = true; c.aR.sh.rotation.set(0.05, 0, 0.04); c.aR.el.rotation.set(-0.05, 0, 0); }
    else if (key === 'roll') { CARRY.mom.roll.visible = true; for (const [l, s2] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(-0.5, 0, s2 * 0.04); l.el.rotation.set(-0.75, 0, 0); } }
    else { CARRY[n][key].visible = true; carryP(c, T + z, 1, CARRYOUT[n] || 0.02); }
    face(c, n === 'mochi' ? 'cat' : 'smile'); return c; }
function procession(T, only = null) { const s = (T - LN[19].start) * 1.35;
  for (const [n, key, dx, z0] of PROC) { if (only && !only.includes(n)) continue; const z = z0 - s; if (z < 28 || z > 150) continue; walkOne(n, key, dx + sin(z0) * 0.6, z, T); } }
const PK = Object.fromEntries(PROC.map(p => [p[0], p]));
const walkClose = (n, t, z = 33.5) => { const p = PK[n]; return walkOne(n, p[1], p[2], z - t * 0.7, t); };
const SEAT = ['mail', 'pell', 'mom', 'mochi', 'milo', 'gran', 'zara', 'dash'];
function seated(T, o = {}) { ROW.visible = true; THERMOS.visible = true;
  for (const n of SEAT) { const c = BYN[n], x = HX0 + ROWX[n], z = HZ0 + ROWZ + (n === 'mochi' ? 0.25 : 0.1); A(c, x, z, 0, hillY(x, z)); sitP(c, 1.5); face(c, o.faces?.[n] ?? (n === 'mochi' ? 'cat' : 'smile')); c.neck.rotation.x = -(o.look ?? 0) * (n === 'zara' ? 0.45 : 1); }
  LAPB.visible = true; gran.aR.sh.rotation.set(-0.35, 0, 0.08); gran.aR.el.rotation.set(-0.55, 0, 0); holdHands(o.hands ?? (T >= T0(24, 'took') - 0.3 ? 1 : 0)); }
// Grandma's left hand finds Milo's right hand between their chairs (k = 0..1)
function holdHands(k) { gran.aL.sh.rotation.set(lerp(-0.45, -0.6, k), 0, lerp(0.0, -0.03, k)); gran.aL.el.rotation.set(lerp(-0.7, -0.55, k), 0, 0); milo.aR.sh.rotation.set(-0.55 * k, 0, lerp(0.0, 0.03, k)); milo.aR.el.rotation.set(-0.55 * k, 0, 0); }
const lookUpAll = (a) => SEAT.forEach(n => { BYN[n].neck.rotation.x = -a * (n === 'zara' ? 0.45 : 1); });
const HTPL = new THREE.Vector3(HX0, 23.6 + HTOWER.ck.py, HZ0 + 150 - 4.1), HTFACE = new THREE.Vector3(HX0, 23.6, HZ0 + 150 - 4.1);
const atTowerPlate = (fov = 7, dz = 0) => cam([HX0 + 0.6, 24.5, HZ0 + 8 + dz, HTPL.x, HTPL.y, HTPL.z, fov]);
const cometK = (T) => Math.max(0, (T - LN[26].start) / (LN[30].end - LN[26].start)) * 0.95;

// 0 In this town, every clock is counting down.
S(0, (t, d) => { street(); runClock(TOWER.ck, t, '14 DAYS', 0.35); vpush([3, 3.2, 14], [1.5, 3.6, 9], [-9.3, 18, -28], [-9.3, 19, -28], 52, t, d); passers(t); });
S(0, (t, d) => { street(); runClock(TOWER.ck, t + 2, '14 DAYS', 0.35); vpush([-9.3, 19.5, -4], [-9.3, 20, -7], [-9.3, 19.2, -28], [-9.3, 19.2, -28], 46, t, d, eo); }, 'counting');
// 1 The kitchen clock. The clock at the bakery. Even the big one on the tower. Their hands all go backwards.
S(1, (t, d) => { room(); runClock(KCK, t, '14 DAYS', 0.35); vpush([404.6, 12.6, 1.5], [404.4, 12.8, -0.2], [404, 13.2, -7.8], [404, 13.2, -7.8], 40, t, d); });
S(1, (t, d) => { street(); runClock(BCK, t, '14 DAYS', 0.35); vpush([4.5, 7.5, 4], [3.8, 8, 1.5], BFACE, BFACE, 38, t, d); }, 'bakery');
S(1, (t, d) => { street(); runClock(TOWER.ck, t + 4, '14 DAYS', 0.35); vpush([-3.2, 1.6, -13], [-3.8, 1.6, -14.5], [-9.3, 26, -28], [-9.3, 27, -28], 60, t, d); }, 'Even');
S(1, (t, d) => { street(); runClock(TOWER.ck, t + 5, '14 DAYS', 0.9); still([-9.3, 23.0, -8, ...TFACE.toArray(), 36]); }, 'Their');
// 2 And under every clock there is a little number. Fourteen days, it said. Then thirteen.
S(2, (t, d) => { room(); runClock(KCK, t + 3, '14 DAYS', 0.35); vpush([404.2, 13.4, 3.4], [404.2, 12.4, 3.0], KFACE, KPLATE, 40, t, d); });
S(2, (t, d) => { room(); runClock(KCK, t + 6, '14 DAYS', 0.35); kplate(t, d); }, 'Fourteen');
S(2, (t, d) => { room(); const k = ramp(t, 0.35, 0.25); runClock(KCK, t + 8, k > 0.5 ? '13 DAYS' : '14 DAYS', 0.35); KCK.plate.scale.y = Math.abs(1 - 2 * k) * 0.999 + 0.001; still([404.1, 12.2, 2.4, ...KPLATE, 36]); }, 'Then');
// 102 The grown-ups never minded. They just checked the number every morning, the way you check the weather.
S(102, (t, d) => { street(); runClock(TOWER.ck, t, '13 DAYS', 0.35); passers2(t); const k = ramp(t, 0.6, 0.5); t1.neck.rotation.x = -0.5 * k; t1.neck.rotation.y = 0.35 * k; painter.neck.rotation.x = -0.4 * ramp(t, 1.4, 0.5); vpush([-19, 3.8, 3.8], [-19.4, 3.9, 3.4], [-15, 9.5, -22], [-15, 9.5, -22], 62, t, d); }, null);
S(102, (t, d) => { room(); runClock(KCK, t + 10, '13 DAYS', 0.35); momInKitchen('smile'); mom.root.rotation.y = -PI / 2 - 0.25; const k = ramp(t, 0.3, 0.5) - ramp(t, 2.6, 0.5); mom.neck.rotation.x = -0.55 * k; mom.neck.rotation.y = 0.2 * k; if (t > 1.6 && t < 2.4) mom.neck.rotation.x -= 0.08 * sin((t - 1.6) * 8); vpush([404.0, 6.0, 5.2], [404.4, 6.0, 4.6], [411.4, 6.6, 1.4], [411.4, 6.6, 1.4], 50, t, d); }, 'They');
// 3 Nobody ever said what it was counting down to. So I asked.
S(3, (t, d) => { room(); runClock(KCK, t + 14, '12 DAYS', 0.35); miloAtTable('flat', 0.5); milo.root.rotation.y = PI - 0.4; vpush([402.2, 4.2, 8.6], [402.4, 4.3, 7.8], [404.2, 10.6, -7.6], [404.2, 10.6, -7.6], 58, t, d); });
S(3, (t, d) => { room(); runClock(KCK, t + 16, '12 DAYS', 0.35); miloAtTable('smile'); momInKitchen('smile'); vpush([407.8, 6.4, 17], [407.8, 6.2, 15.8], [407.8, 4.6, 0], [407.8, 4.6, 0], 56, t, d); }, 'So');
// 4 Mom? What happens at zero?
S(4, (t, d) => { room(); runClock(KCK, t + 18, '12 DAYS', 0.35); miloAtTable('talk'); momInKitchen('smile'); cu(milo, t, d, { dist: 7.6, yaw: 0.5, push: 0.4 }); });
// 5 Eat your cereal, sweetie.
S(5, (t, d) => { room(); runClock(KCK, t + 20, '12 DAYS', 0.35); miloAtTable('flat'); momInKitchen('smile'); cu(mom, t, d, { dist: 7.4, yaw: -0.25, push: 0.4 }); });
// 6 I asked the mailman.
const mailTalk = (f = 'smile') => { A(milo, -17.4, -8.7, -PI / 2 + 0.25, SIDE); face(milo, 'smile'); A(mail, -22.0, -8.7, PI / 2 + 0.25, SIDE); face(mail, f); mail.aL.sh.rotation.set(-0.95, 0, -0.04); mail.aL.el.rotation.set(-0.3, 0, 0); LETTER.visible = true; };
S(6, (t, d) => { street(); mailTalk(); vpush([-19.4, 5.2, 4.6], [-19.6, 5.0, 3.4], [-19.7, 4, -9], [-19.7, 4, -9], 56, t, d); });
// 7 Not my department, kid.
S(7, (t, d) => { street(); mailTalk(); mail.neck.rotation.z = -0.05; cu(mail, t, d, { dist: 7.4, yaw: 0.2, push: 0.4 }); });
// 8 I asked Mister Pell. He was winding the tower clock. Backwards.
S(8, (t, d) => { street(); runClock(TOWER.ck, t, '11 DAYS', 0.35); pellWinds(t); vpush([-0.6, 4.4, -12.5], [-1.0, 4.5, -13.6], [-7.6, 5.5, -27], [-7.6, 5.5, -27], 54, t, d); });
S(8, (t, d) => { street(); pellWinds(t + 2); vpush([-12.2, 4.8, -23.2], [-12.0, 4.8, -23.8], [-6.9, 4.0, -27.2], [-6.9, 4.0, -27.2], 48, t, d); }, 'winding');
S(8, (t, d) => { street(); runClock(TOWER.ck, t + 9, '11 DAYS', 1.1); still([-9.3, 23.0, -8, ...TFACE.toArray(), 36]); }, 'Backwards');
// 9 Bring a chair.
S(9, (t, d) => { street(); A(walker, -5.6, -23.6, 0.25, 0); disguise(false, false); face(walker, 'smile'); TOWER.wheel.rotation.z = (t + 6) * 0.5; cu(walker, t, d, { dist: 7.6, yaw: -0.15, push: 0.3 }); });
// 10 Grandma just smiled and kept knitting.
S(10, (t, d) => { room(); granKnits(t); A(milo, 394.6, 4.4, -1.15, 0); face(milo, 'smile'); vpush([393.8, 5.6, 15], [393.4, 5.4, 13.8], [392, 3.8, 3], [392, 3.8, 3], 54, t, d); });
// 11 You'll see, dear.
S(11, (t, d) => { room(); granKnits(t + 2); gran.neck.rotation.x = 0.1; gran.neck.rotation.y = 0.25; cuGran(t, d, { dist: 7.0, yaw: 0.35 }); });
// 12 So when the number said one day, Zara and I did the math.
S(12, (t, d) => { room(); runClock(KCK, t + 30, '1 DAY', 0.35); kplate(t, d); });
S(12, (t, d) => { room(); chalk(1); kidsAtBoard(t, 'smile', 'smile', 'smile', false); vpush([397.4, 6.8, 23.5], [397.4, 6.7, 22.2], [397.4, 5.6, -3], [397.4, 5.6, -3], 56, t, d); }, 'Zara');
// 13 One day. Minus breakfast. Minus school. Minus dinner.
S(13, (t, d) => { room(); chalk(chalkAt(LN[13].start + t)); kidsAtBoard(t); push([400.0, 6.8, 14.2, 399.4, 6.2, -3, 56], [399.8, 6.7, 13.2, 399.4, 6.2, -3, 56], t, d); });
// 14 Minus snack.
S(14, (t, d) => { room(); chalk(chalkAt(LN[14].start + t)); kidsAtBoard(t + 3, 'smile', 'smile', 'shock'); dash.neck.rotation.y = 0.1; cu(dash, t, d, { dist: 7.2, yaw: 0.2, push: 0.3 }); });
// 15 Zero is tonight. Nine o'clock.
S(15, (t, d) => { room(); chalk(chalkAt(LN[15].start + t)); kidsAtBoard(t + 4); vpush([398.5, 6.6, 14.6], [398.5, 6.6, 13.4], [398.4, 6.4, -3], [398.4, 6.4, -3], 48, t, d, eo); });
S(15, (t, d) => { room(); chalk(6); kidsAtBoard(t + 5); zara.neck.rotation.y = -0.1; cu(zara, t, d, { dist: 7.2, yaw: -0.1, push: 0.3 }); }, 'Nine');
// 16 It's the end of the world.
S(16, (t, d) => { room(); chalk(6); kidsAtBoard(t + 6, 'flat', 'shock', 'shock'); armsUpP(dash, 1, sin(t * 14) * 0.1); for (const l of [dash.aR, dash.aL]) l.el.rotation.x = -0.6; dash.air = Math.abs(sin(t * 10)) * 0.15; cu(dash, t, d, { dist: 8.2, yaw: 0.2, push: 0.3, ty: 0.4, up: 0.5 }); });
// 17 Nothing ends on a Tuesday, Dash.
S(17, (t, d) => { room(); chalk(6); kidsAtBoard(t + 7, 'flat', 'smile', 'shock'); zara.neck.rotation.y = 0.25; cu(zara, t, d, { dist: 7.0, yaw: 0.05, push: 0.3 }); });
// 117 Dash did not believe her. He spent the whole afternoon eating every snack he owned. Just in case.
S(117, (t, d) => { room(); dashSnacks(t); vpush([412.6, 7.4, 20], [412.4, 7.0, 18.2], [411.5, 3, 5], [411.5, 3, 5], 50, t, d); });
S(117, (t, d) => { room(); dashSnacks(t + 2); cu(dash, t, d, { dist: 6.6, yaw: 0.15, push: 0.4 }); }, 'Just');
// 18 But that night, nobody went to bed.
S(18, (t, d) => { street('night'); runClock(TOWER.ck, t, '2 HOURS', 0.35, 1.2); runClock(BCK, t, '2 HOURS', 0.35, 1.0);
  A(mom, -22.4 + t * 0.9, -8.1, PI / 2, SIDE); walkP(mom, t, 4.4, 0.3); carry(mom); carryP(mom, t); A(milo, -26.0 + t * 0.9, -8.1, PI / 2, SIDE); walkP(milo, t + 1, 4.4, 0.3); carry(milo); carryP(milo, t + 1);
  A(painter, -38 + t * 1.1, -3.6, PI / 2, ROAD); walkP(painter, t + 2, 4.4, 0.3); carry(painter); carryP(painter, t + 2, 1, CARRYOUT.painter); vpush([-50, 5.0, 9], [-49, 5.2, 8], [-18, 9, -24], [-18, 9, -24], 56, t, d); });
// 19 Instead, the whole town walked up the hill. Carrying chairs.
S(19, (t, d) => { hillNight(); const T = LN[19].start + t; procession(T); townLights(0); vpush([HX0 + 21, 27, HZ0 + 58], [HX0 + 20, 26.5, HZ0 + 56], [HX0, 22, HZ0 + 44], [HX0, 22, HZ0 + 42], 54, t, d); });
S(19, (t, d) => { hillNight(); walkClose('milo', t); walkClose('mom', t, 39); const h = headP(milo); cam([h.x + 2.6, h.y - 1.6, h.z - 7.4, h.x, h.y + 1.4, h.z, 54]); }, 'Carrying');
// 20 Mister Pell carried two. The mailman carried a sofa. Nobody said a word.
S(20, (t, d) => { hillNight(); walkClose('pell', t); const h = headP(walker); cam([h.x + 6.0, h.y - 0.2, h.z - 8.6, h.x, h.y + 1.6, h.z, 54]); });
S(20, (t, d) => { hillNight(); walkClose('mail', t); walkClose('t2', t, 41); const h = headP(mail); cam([h.x - 8.0, h.y - 0.4, h.z - 9.0, h.x, h.y + 1.2, h.z, 56]); }, 'mailman');
S(20, (t, d) => { hillNight(); procession(LN[20].start + t); vpush([HX0 - 30, 26, HZ0 + 70], [HX0 - 29, 26, HZ0 + 67], [HX0, 21, HZ0 + 40], [HX0, 21, HZ0 + 38], 50, t, d); }, 'Nobody');
// 120 Mom brought blankets. Grandma brought cocoa. And one by one, the lights in town went out, until the only thing still glowing was the tower.
S(120, (t, d) => { hillNight(); walkClose('mom', t); const h = headP(mom); cam([h.x + 5.6, h.y - 0.3, h.z - 7.0, h.x, h.y - 1.2, h.z, 52]); });
S(120, (t, d) => { hillNight(); walkClose('gran', t); const h = headP(gran); cam([h.x - 5.6, h.y - 0.3, h.z - 7.0, h.x, h.y - 1.2, h.z, 52]); }, 'Grandma');
S(120, (t, d) => { hillNight(); townLights(Math.min(1, t / Math.max(0.5, d - 0.3))); runClock(HTOWER.ck, t, '1 MINUTE', 0.35, 1.2); vpush([HX0 + 2, 26, HZ0 + 26], [HX0 + 2, 25.6, HZ0 + 28], [HX0, 6, HZ0 + 150], [HX0, 7, HZ0 + 150], 40, t, d); }, 'one');
S(120, (t, d) => { hillNight(); townLights(1); runClock(HTOWER.ck, t, '1 MINUTE', 0.35, 1.2); vpush([HX0 + 1, 25, HZ0 + 22], [HX0 + 1, 25, HZ0 + 24], HTFACE.toArray(), HTFACE.toArray(), 14, t, d, eo); }, 'until');
// 21 We put our chairs in a long row at the top, and everybody looked up.
S(21, (t, d) => { hillNight(); townLights(1); seated(LN[21].start + t); vpush([HX0 + 24, 28, HZ0 + 21], [HX0 + 23, 27.5, HZ0 + 20], [HX0 - 2, 21.5, HZ0], [HX0 - 2, 21.5, HZ0], 50, t, d); });
S(21, (t, d) => { hillNight(); townLights(1); seated(LN[21].start + t); lookUpAll(0.5 * ramp(t, 0.1, 0.6)); vpush([HX0 + 8, 21.2, HZ0 + 9.5], [HX0 + 8, 21.0, HZ0 + 9], [HX0 + 1, 24.5, HZ0], [HX0 + 1, 24.8, HZ0], 52, t, d); }, 'everybody');
// 22 The tower clock said ten seconds.
S(22, (t, d) => { hillNight(); townLights(1); runClock(HTOWER.ck, t, secs(LN[22].start + t), 0.6, 1.2); atTowerPlate(9 - 1.5 * sm(t / d)); });
// 23 And I got scared. What if zero meant the end of something? What if it was the end of us?
S(23, (t, d) => { hillNight(); townLights(1); seated(LN[23].start + t, { look: 0.45, faces: { milo: 'sad' } }); cu(milo, t, d, { dist: 8.0, yaw: 0.15, push: 0.4, up: 0.8, ty: 0.65 }); });
S(23, (t, d) => { hillNight(); townLights(1); runClock(HTOWER.ck, t, secs(LN[23].start + t), 0.6, 1.2); seated(LN[23].start + t, { look: 0.45 }); vpush([HX0 - 36, 46, HZ0 - 44], [HX0 - 35, 45, HZ0 - 42], [HX0, 18, HZ0 + 34], [HX0, 18, HZ0 + 34], 56, t, d); }, 'What', 0);
S(23, (t, d) => { hillNight(); townLights(1); seated(LN[23].start + t, { look: 0.3, faces: { milo: 'sad' } }); milo.neck.rotation.y = 0.15; cu(milo, t, d, { dist: 7.4, yaw: 0.1, push: 0.5, up: 0.7, ty: 0.55 }); }, 'What', 1);
// 24 Then Grandma reached over and took my hand.
S(24, (t, d) => { hillNight(); townLights(1); seated(LN[24].start + t, { look: 0.3, faces: { milo: 'sad' } }); holdHands(sm(ramp(t, 0.5, 0.9))); gran.neck.rotation.y = -0.35; vpush([HX0 + 3.8, 22.8, HZ0 + 12.5], [HX0 + 3.8, 22.7, HZ0 + 11.5], [HX0 + 3.8, 22.6, HZ0], [HX0 + 3.8, 22.6, HZ0], 50, t, d); });
S(24, (t, d) => { hillNight(); townLights(1); seated(LN[24].start + t, { look: 0.3 }); holdHands(1); vpush([HX0 + 3.83, 23.0, HZ0 + 6.6], [HX0 + 3.83, 22.9, HZ0 + 6.0], [HX0 + 3.83, 21.8, HZ0 + 1.2], [HX0 + 3.83, 21.8, HZ0 + 1.2], 50, t, d); }, 'took');
// 25 Three. / 125 Two. / 225 One.
S(25, (t, d) => { hillNight(); townLights(1); runClock(HTOWER.ck, t, secs(LN[25].start + t), 0.6, 1.2); atTowerPlate(7); });
S(125, (t, d) => { hillNight(); townLights(1); runClock(HTOWER.ck, t, secs(LN[125].start + t), 0.6, 1.2); seated(LN[125].start + t, { look: 0.45 }); holdHands(1); still([HX0 + 2, 24.5, HZ0 - 12, HX0 + 2, 26, HZ0 + 60, 56]); });
S(225, (t, d) => { hillNight(); townLights(1); seated(LN[225].start + t, { look: 0.5, faces: { gran: 'smile', milo: 'flat' } }); holdHands(1); vpush([HX0 + 3.8, 22.2, HZ0 + 11], [HX0 + 3.8, 22.2, HZ0 + 10.2], [HX0 + 3.8, 24.0, HZ0], [HX0 + 3.8, 24.0, HZ0], 48, t, d); });
// 26 And the sky lit up.
S(26, (t, d) => { const T = LN[26].start + t, k = ramp(t, 0.15, 0.5); hillNight(0.2 * k); townLights(1); runClock(HTOWER.ck, t, '0', 0.6, 1.2); seated(T, { look: 0.45 }); holdHands(1); if (k > 0) comet(cometK(T), 0.4 + 0.6 * k); still([HX0 + 2, 25, HZ0 - 13, HX0 + 2, 33, HZ0 + 60, 60]); });
// 27 A comet. A real one, with a long white tail, sliding slowly over our whole town.
S(27, (t, d) => { const T = LN[27].start + t; hillNight(0.2); townLights(1); comet(cometK(T)); const cp = COMET.position; still([HX0, 23, HZ0, cp.x, cp.y + 14, cp.z, 30]); comet(cometK(T)); });
S(27, (t, d) => { const T = LN[27].start + t; hillNight(0.2); townLights(1); runClock(HTOWER.ck, t, '0', 0.6, 1.2); seated(T, { look: 0.45 }); holdHands(1); vpush([HX0 - 18, 32, HZ0 - 26], [HX0 - 17, 31.5, HZ0 - 24], [HX0 + 6, 34, HZ0 + 120], [HX0 + 6, 34, HZ0 + 120], 62, t, d); comet(cometK(T)); }, 'sliding');
// 127 It was so bright we could see every face on the hill. Mister Pell was crying a little. He said it was the wind.
const litFaces = { milo: 'happy', gran: 'smile', mom: 'happy', zara: 'happy', mochi: 'cat', pell: 'sad' };
S(127, (t, d) => { const T = LN[127].start + t; hillNight(0.2); seated(T, { look: 0.4, faces: litFaces }); holdHands(1); const x = lerp(-15, 14, sm(t / d)); cam([HX0 + x + 3, 22.6, HZ0 + 11.5, HX0 + x, 23.2, HZ0, 46]); });
S(127, (t, d) => { const T = LN[127].start + t; hillNight(0.2); seated(T, { look: 0.4, faces: litFaces }); holdHands(1); TEAR.visible = true; TEAR.position.set(0.42, 0.52 - Math.min(0.25, t * 0.08), 0.73); cu(walker, t, d, { dist: 6.0, yaw: 0.2, push: 0.4, up: 0.3, ty: 0.25 }); }, 'Mister');
S(127, (t, d) => { const T = LN[127].start + t; hillNight(0.2); seated(T, { look: 0.25, faces: { ...litFaces, pell: 'smile' } }); holdHands(1); walker.neck.rotation.y = 0.3; cu(walker, t, d, { dist: 6.6, yaw: 0.4, push: 0.3, up: 0.2, ty: 0.1 }); }, 'He');
// 28 Nobody cheered. Nobody talked. Even Dash was quiet.
S(28, (t, d) => { const T = LN[28].start + t; hillNight(0.2); seated(T, { look: 0.45, faces: litFaces }); holdHands(1); vpush([HX0 + 26, 21.5, HZ0 + 12], [HX0 + 25, 21.6, HZ0 + 11], [HX0 - 4, 23, HZ0], [HX0 - 4, 23, HZ0], 48, t, d); });
S(28, (t, d) => { const T = LN[28].start + t; hillNight(0.2); seated(T, { look: 0.45, faces: litFaces }); cu(dash, t, d, { dist: 6.4, yaw: -0.1, push: 0.3, up: 0.4, ty: 0.3 }); }, 'Even');
// 29 Last time, I was the one holding my grandma's hand.
S(29, (t, d) => { const T = LN[29].start + t; hillNight(0.2); seated(T, { look: 0.2, faces: litFaces }); holdHands(1); gran.neck.rotation.y = -0.4; gran.neck.rotation.x = -0.1; cu(gran, t, d, { dist: 6.6, yaw: -0.3, push: 0.3, up: 0.3, ty: 0.1 }); });
// 129 She squeezed my hand, and she did not let go until it was gone.
S(129, (t, d) => { const T = LN[129].start + t; hillNight(0.2); seated(T, { look: 0.4, faces: litFaces }); holdHands(1); gran.aL.el.rotation.x -= 0.1 * pulse(t, 0.25, 0.5); milo.aR.el.rotation.x -= 0.1 * pulse(t, 0.25, 0.5); vpush([HX0 + 3.83, 23.0, HZ0 + 6.4], [HX0 + 3.83, 22.9, HZ0 + 5.8], [HX0 + 3.83, 21.8, HZ0 + 1.2], [HX0 + 3.83, 21.8, HZ0 + 1.2], 50, t, d); });
S(129, (t, d) => { const T = LN[129].start + t; hillNight(0.2); townLights(1); seated(T, { look: 0.4, faces: litFaces }); holdHands(1); still([HX0 + 2, 25, HZ0 - 13, HX0 + 2, 33, HZ0 + 60, 60]); comet(cometK(T)); }, 'until');
// 30 It only comes once every seventy-six years. The whole town had been counting down to it. Together.
S(30, (t, d) => { const T = LN[30].start + t; hillNight(0.2); townLights(1); seated(T, { look: 0.4, faces: litFaces }); holdHands(1); vpush([HX0 - 26, 44, HZ0 - 62], [HX0 - 25, 43, HZ0 - 58], [HX0 + 4, 34, HZ0 + 80], [HX0 + 4, 34, HZ0 + 80], 56, t, d); comet(cometK(T)); });
S(30, (t, d) => { const T = LN[30].start + t; hillNight(0.2); townLights(1); seated(T, { look: 0.4, faces: litFaces }); holdHands(1); vpush([HX0 - 22, 30, HZ0 - 22], [HX0 - 21, 30, HZ0 - 21], [HX0 + 2, 21, HZ0], [HX0 + 2, 21, HZ0], 50, t, d); comet(cometK(T)); }, 'whole');
S(30, (t, d) => { const T = LN[30].start + t; hillNight(0.2); seated(T, { look: 0.3, faces: litFaces }); holdHands(1); vpush([HX0 + 30, 31, HZ0 + 24], [HX0 + 29, 31, HZ0 + 23], [HX0 - 3, 21, HZ0], [HX0 - 3, 21, HZ0], 50, t, d); }, 'Together');
// 31 Grandma was my age the last time it came.
S(31, (t, d) => { const T = LN[31].start + t; hillNight(0.2); seated(T, { look: 0.2, faces: litFaces }); holdHands(1); const k = ramp(t, 0.2, 0.6); milo.neck.rotation.y = 0.5 * k; gran.neck.rotation.y = -0.35; milo.neck.rotation.x = -0.4 + 0.3 * k; vpush([HX0 + 3.85, 23.4, HZ0 + 11.5], [HX0 + 3.85, 23.3, HZ0 + 10.6], [HX0 + 3.85, 23.4, HZ0], [HX0 + 3.85, 23.4, HZ0], 50, t, d); });
// 32 The next morning, the kitchen clock said seventy-six years.
S(32, (t, d) => { room(); runClock(KCK, t, '76 YEARS', 0.18); vpush([404.6, 12.6, 3.4], [404.3, 12.5, 1.6], [404, 12.6, -7.8], [404, 12.6, -7.8], 42, t, d); });
S(32, (t, d) => { room(); runClock(KCK, t + 2, '76 YEARS', 0.18); kplate(t, d); }, 'seventy-six');
// 33 I'll be eighty-six. I already know whose hand I'm going to hold.
S(33, (t, d) => { room(); runClock(KCK, t + 4, '76 YEARS', 0.18); miloAtTable('smile', 0.45); milo.root.rotation.y = PI - 0.4; vpush([402.2, 4.2, 8.6], [402.4, 4.3, 7.8], [404.2, 10.6, -7.6], [404.2, 10.6, -7.6], 58, t, d); });
S(33, (t, d) => { room(); runClock(KCK, t + 6, '76 YEARS', 0.18); miloAtTable('happy', 0.15); cu(milo, t, d, { dist: 7.4, yaw: 0.45, push: 0.5 }); }, 'already');
// 34 And what I'm going to say.
S(34, (t, d) => { room(); runClock(KCK, t + 8, '76 YEARS', 0.18); miloAtTable('happy', 0.35 * ramp(t, 0.2, 0.8)); vpush([406.6, 8.4, 9], [406.0, 9.4, 6.8], [404, 10.4, -7.8], [404, 11.8, -7.8], 50, t, d); });

// ---------- captions, speaking, culling, the frame ----------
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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => walker, mom: () => mom }, MILO_TALKS = new Set([4]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mailman: 'talk' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far away (the living room past x = 250, the hill past x = -350) never show up on another set's horizon
let FARSET = null, HILLOUT = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; HILLOUT = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), HILL, COMET]); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (b.isEmpty()) return; if (b.min.x > 250) FARSET.push(o); HILLOUT.push(o); }); }
  const atHill = camera.position.x < -350; HILL.visible = atHill;
  if (atHill) { for (const o of HILLOUT) if (o.visible) { o.visible = false; farHidden.push(o); } }
  else if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  donuts.forEach(dn => dn.visible = true); miloSign.visible = true; miloSign.position.copy(MILO_DOOR); inDoor.rotation.y = 0; KCK.plate.scale.y = 1;
  oreset(); cprReset();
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
window.renderAt(0);
window.__ready = true;
