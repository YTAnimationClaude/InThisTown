// ====================== YOU MUST FINISH EVERY BEDTIME STORY: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const after = (i, dt, fn) => shots.push({ t: LN[i].end + dt, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo(clamp((t - t0) / d));
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(clamp(t / d)) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(clamp(t / d))));
const md = (name) => mood(name);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PORCH = 1.2;
const clampA = (a) => Math.max(-1.1, Math.min(1.1, a));
const wrapA = (a) => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
function lookTo(c, x, z, k = 1) { const p = c.root.position; c.neck.rotation.y = clampA(wrapA(Math.atan2(x - p.x, z - p.z) - c.root.rotation.y)) * k; }
const blinkF = (c, t, base, ph = 0) => face(c, ((t + ph) % 3.1) < 0.12 ? 'blink' : base);
// a sitter: hips at the seat, arms resting at the sides (from the empty-chair episode)
function seatC(c, s, f = 'smile') { const [x, z, ry] = s; A(c, x, z, ry, 0); sitP(c, 1.5); face(c, f); c.aR.sh.rotation.set(-0.12, 0, 0); c.aL.sh.rotation.set(-0.12, 0, 0); c.aR.el.rotation.x = -0.25; c.aL.el.rotation.x = -0.25; if (c.body.userData.tail) c.body.userData.tail.visible = false; ground(c); return c; }
const standC = (c, x, z, ry, f = 'smile', y = 0) => { A(c, x, z, ry, y); face(c, f); ground(c); return c; };

// ---------- lighting per set ----------
const townNight = () => md('night');
const pellRoom = (lamp = 1) => { md('pnight'); camFillK = 8; pellLamp.intensity = 34 * lamp; pellFill.intensity = 16 + 8 * (1 - lamp); PLAMPM.emissiveIntensity = 1.2 * lamp + 0.02; };
const bedRoom = () => { md('bed'); camFillK = 14; bedLight.intensity = 46; fillLight.intensity = 22; };
const kNight = () => { md('knight'); camFillK = 12; kLight.intensity = 40; kMoon.intensity = 34; KSKYP.material = KSKY.night; };
const kMorning = () => { md('kmorning'); camFillK = 6; kRoom.intensity = 55; kSun.intensity = 40; KSKYP.material = KSKY.day; KITCH.bulb.material.emissiveIntensity = 0.6; };
const morning = () => md('morning');

// ---------- the bedroom ----------
const MOCHI_Z = 392.75, BODY_Y = BR.top + 0.56;
function mochiLies(f = 'cat', o = {}) { Fl(mochi, BEDS.mochi, BODY_Y, MOCHI_Z, -PI / 2, 0, 0); face(mochi, f); blanket('mochi', o.from ?? 392.05, 1.5); if (o.turn) mochi.neck.rotation.y = o.turn; return mochi; }
function mochiSitsUp(f = 'happy') { Fl(mochi, BEDS.mochi, BR.top + 1.03, 390.75, 0, 0, 0); sitP(mochi, 0); face(mochi, f); blanket('mochi', 391.35, 1.35); mochi.root.rotation.y = 0.35; return mochi; }
function miloSitsUp(f = 'flat', look = 0) { Fl(milo, BEDS.milo, BR.top + 1.03, 390.75, 0, 0, 0); sitP(milo, 0); face(milo, f); blanket('milo', 391.35, 1.35); milo.neck.rotation.y = -0.5 * look; return milo; }
function miloLies(f = 'blink') { Fl(milo, BEDS.milo, BODY_Y, MOCHI_Z, -PI / 2, 0, 0); face(milo, f); blanket('milo', 392.05, 1.5); return milo; }
const MSEAT = [800.6, 392.4, -PI / 2 + 0.5];
// Mom in the reading chair; doze 0..1 bends her head and lowers the book onto her lap
function momReads(f = 'smile', o = {}) { seatC(mom, MSEAT, f); const dz = o.doze || 0; mom.neck.rotation.x = 0.15 + 0.35 * dz; mom.neck.rotation.z = 0.25 * dz; mom.body.rotation.x = 0.06 + 0.06 * dz;
  holdBook(mom, BOOK, { dist: lerp(1.7, 1.55, dz), up: lerp(-0.45, -1.3, dz), tilt: lerp(0.75, 1.2, dz), open: o.open ?? 0.92 }); bookSet(BOOK, o.open ?? 0.92, o.spread || ['p6', 'p7'], o.turn ?? -1, o.next); return mom; }

// ---------- the kitchen ----------
const PIPT = { x: 850.6, z: 392.6 };                     // Pip on the table
const DOOR = [837.6, 388.6];
// Pip at midnight on the table, facing the cereal box (lying on its side, open end toward him)
function boxOnTable() { CBOX.visible = true; CBOX.position.set(847.3, TTOP, 392.3); CBOX.rotation.set(0, 0, 0); }
function mess(o = {}) { SPILL.visible = true; PEELS.forEach(p => p.visible = true); LOAF.visible = true; NAPH.visible = true; if (o.box !== false) boxOnTable(); }
const pipInBox = (t) => pip({ x: 849.8, y: TTOP, z: 392.3, ry: -PI / 2, head: [0.32 + sin(t * 9) * 0.05, sin(t * 5) * 0.06], crouch: 0.35, sway: 1.6 });
const pipFacing = (t, o = {}) => pip({ x: PIPT.x, y: TTOP, z: PIPT.z, ry: o.ry ?? 0.25, head: o.head || [0, 0], jaw: o.jaw ?? 0.5 * Math.max(0, sin(t * 11)), flap: o.flap || 0, fade: o.fade, eyes: o.eyes, sit: o.sit || 0 });
// Mochi's chair pulled out; Pip on the floor in front of her, his head in her lap
// Mochi sits on the floor, legs out; Pip lies beside her with his head on her thighs
const MLAP = [850.4, 398.6, 0.35];
function lapScene(t, o = {}) { Fl(mochi, MLAP[0], 1.06, MLAP[1], 0, MLAP[2], 0); cast.push(mochi); sitP(mochi, 0); face(mochi, o.mf || 'sad'); mochi.neck.rotation.set(0.3, 0.25, 0);
  pip({ x: 853.1, y: 0.12, z: 400.2, ry: -PI / 2, crouch: 1, head: [o.hp ?? 0.22, 0], fade: o.fade ?? 1, eyes: o.eyes || 'open', sway: 0.3, jaw: o.jaw || 0 });
  for (const nm of ['fl', 'fr', 'bl', 'br']) PIP.legs[nm].rotation.x = nm[0] === 'f' ? 1.35 : -1.3; mochi.aL.sh.rotation.set(-0.55, 0, -0.32); mochi.aL.el.rotation.set(-0.35, 0, 0); mochi.aR.sh.rotation.set(-0.15, 0, 0.12); mochi.aR.el.rotation.set(-0.3, 0, 0); return mochi; }
const twoShot = (t, d) => push([856.6, 4.8, 406.6, 850.4, 2.2, 399.4, 50], [856.2, 4.6, 406.0, 850.4, 2.2, 399.4, 50], t, d);
const MREAD = [845.6, 400.4, 1.95];                       // where Milo stands to read (facing Mochi and Pip)
function miloReads(t, o = {}) { standC(milo, MREAD[0], MREAD[1], MREAD[2] + (o.yaw || 0), o.f || 'flat'); holdBook(milo, BOOK, { dist: 1.75, up: -0.45, tilt: 0.8, open: o.open ?? 0.92 }); bookSet(BOOK, o.open ?? 0.92, o.spread || ['p8', 'p9'], o.turn ?? -1, o.next); return milo; }

// ======================================================================= THE SHOTS
// 0 In this town, every bedtime story must be finished, or it climbs out.
S(0, (t, d) => { townNight(); push([-9.5, 6.2, 16.0, -24, 7.0, -20, 50], [-12.0, 6.6, 9.5, -24, 7.4, -20, 50], t, d); });
const SB = [890, 395.6];
function sheepBook(t, rise) { pellRoom(0); SBOOK.g.visible = true; SBOOK.g.position.set(SB[0], 0.06, SB[1]); SBOOK.g.rotation.order = 'YXZ'; SBOOK.g.rotation.set(-PI / 2, 0, 0); bookSet(SBOOK, 0.98, ['s1', 's2']);
  BOOKGLOW.visible = true; BOOKGLOW.position.set(SB[0], 0.6, SB[1]); BOOKGLOW.scale.setScalar(3.6 + sin(t * 6) * 0.2); BOOKGLOW.material.opacity = 0.75;
  const k = clamp(rise); sheep(0, SB[0] + 0.65, SB[1] + 0.1 + k * 1.4, 0.2, k > 0.85 ? 1 : 0, lerp(0.12, 0.85, eo(k)), lerp(-0.2, 0, eo(k))); }
S(0, (t, d) => { sheepBook(t, (t - 0.1) / 1.1); push([894.6, 2.4, 402.0, 890.4, 0.9, 396.2, 46], [894.0, 2.2, 401.2, 890.4, 0.9, 396.2, 46], t, d); }, 'climbs');
// 1 Whatever is on the last page you read gets out of the book, and walks around your house all night.
S(1, (t, d) => { sheepBook(t, 0); SHEEP[0].g.visible = false; BOOKGLOW.scale.setScalar(2.2); planeCam(SBOOK.R.face, 4.2 - 0.3 * t / d, 36, [0, 0.2]); });
S(1, (t, d) => { pellRoom(0); bookFlat(SBOOK, SB[0], 0, SB[1], 0, 0.98); bookSet(SBOOK, 0.98, ['s1', 's2']);
  sheep(0, 886 + t * 0.9, 397.5, PI / 2, 1); sheep(1, 893.5 - t * 0.6, 393.2, -PI / 2 - 0.3, 1, 0.9); sheep(2, 884.6, 393.0 + t * 0.3, 0.6, 0.4, 0.95);
  push([898.5, 9.5, 401.2, 889.0, 1.6, 394.0, 50], [898.0, 9.2, 400.4, 889.0, 1.6, 394.0, 50], t, d); }, 'walks');
// 2 Dash's dad once fell asleep halfway through a pirate book. They still have the parrot.
const DASHAT = [-49.0, -17.6];
S(2, (t, d) => { morning(); standC(dash, DASHAT[0], DASHAT[1], 0, 'smile', PORCH); dash.aL.sh.rotation.set(-2.6 * ramp(t, 0.3, 0.5) * (1 - ramp(t, 1.6, 0.5)), 0, -0.3); face(dash, t > 0.4 && t < 1.8 ? 'shock' : 'smile');
  push([-52.5, 7.8, -4.0, -49.2, 5.2, -18.5, 44], [-52.3, 7.6, -5.2, -49.2, 5.2, -18.5, 44], t, d); });
const parrotOnDash = (t, flap = 0) => { const h = headP(dash); parrot(h.x, h.y + 1.12, h.z - 0.05, dash.root.rotation.y + 0.3, flap, t); };
S(2, (t, d) => { morning(); standC(dash, DASHAT[0], DASHAT[1], 0, 'smile', PORCH); const h = headP(dash), k = clamp((t - 0.1) / 0.9);
  if (k < 1) { const a = V(h.x + 7, h.y + 5, h.z + 2), b = V(h.x, h.y + 1.12, h.z - 0.05); const p = a.lerp(b, eo(k)); p.y += sin(k * PI) * 0.8; parrot(p.x, p.y, p.z, -PI / 2 - 0.4, 1, t); } else parrotOnDash(t, 0);
  push([-46.2, 6.2, -9.0, -49.0, 6.2, -17.6, 44], [-46.4, 6.2, -9.8, -49.0, 6.2, -17.6, 44], t, d); }, 'still');
// 3 He says "Arrr!" Every morning. At six.
S(3, (t, d, wt) => { morning(); standC(dash, DASHAT[0], DASHAT[1], 0, 'smile', PORCH); const a = wt('arrr'); parrotOnDash(t, pulse(t, a - 0.05, 0.55) > 0 ? 1 : 0); PARROT.body.rotation.x += -0.3 * pulse(t, a - 0.05, 0.55);
  cu(dash, t, d, { dist: 8.6, yaw: 0.25, up: 0.4, ty: 0.55, fov: 40, push: 0.5 }); });
// 4 Mister Pell doesn't take chances. Every night, he reads the whole phone book, all the way to the end.
function pellReads(t, o = {}) { seatC(walker, ARMSEAT, o.f || 'flat'); WK.straw.visible = false; walker.neck.rotation.x = 0.18; holdBook(walker, PBOOK, { dist: 1.6, up: -0.5, tilt: 0.7, open: o.open ?? 0.94 });
  bookSet(PBOOK, o.open ?? 0.94, o.spread || ['z1', 'z2'], o.turn ?? -1, o.next); return walker; }
S(4, (t, d) => { pellRoom(1); pellReads(t, { spread: ['blank', 'z1'] }); push([896.5, 6.8, 401.5, 889.6, 3.6, 391.6, 46], [895.6, 6.6, 400.2, 889.6, 3.6, 391.6, 46], t, d); });
S(4, (t, d) => { pellRoom(1); pellReads(t, { spread: ['blank', 'z1'] }); const h = headP(walker); push([h.x + 3.2, h.y + 0.2, h.z + 6.0, h.x + 0.2, h.y - 1.0, h.z + 0.8, 40], [h.x + 3.0, h.y + 0.1, h.z + 5.2, h.x + 0.2, h.y - 1.0, h.z + 0.8, 40], t, d); }, 'whole');
S(4, (t, d) => { pellRoom(1); pellReads(t, { spread: ['blank', 'z1'], turn: clamp((t - 0.1) / 0.8), next: ['z1', 'z2'] }); pov(walker); planeCam(PBOOK.R.face, 3.6, 36, [-0.1, -0.55]); }, 'end');
// 5 Zimmer. Zook. Zubrowski. The end. Good night.
S(5, (t, d, wt) => { pellRoom(1); const c = clamp((t - wt('end') - 0.1) / 0.45); pellReads(t, { spread: ['z1', 'z2'], open: lerp(0.94, 0.5, eo(c)), f: 'flat' }); cu(walker, t, d, { dist: 8.4, yaw: 0.35, up: 0.0, ty: -0.6, fov: 42, push: 0.5 }); });
S(5, (t, d) => { const off = t > 0.3 ? 0 : 1; pellRoom(off); seatC(walker, ARMSEAT, 'smile'); WK.straw.visible = false; PBOOK.g.visible = true; bookSet(PBOOK, 0); PBOOK.g.rotation.order = 'YXZ'; PBOOK.g.rotation.set(0, PI / 2, PI / 2); PBOOK.g.position.set(890.1, 1.95, 393.0);
  reach(walker, walker.aR, V(lerp(891.9, 892.6, ramp(t, 0, 0.25)), lerp(3.2, 4.6, ramp(t, 0, 0.25)), 391.4), [0, -0.85, 0], [0.9, -0.3, -0.3]); push([896.5, 6.8, 401.5, 889.8, 3.8, 391.6, 46], [896.2, 6.7, 401.0, 889.8, 3.8, 391.6, 46], t, d); }, 'Good');
// 6 At our house, Mom reads to Mochi every night. Always the same book. Pip the Little Dragon.
S(6, (t, d) => { bedRoom(); mochiLies('happy', { turn: 0.5 }); miloSitsUp('smile', 1); momReads('happy', { spread: ['p6', 'p7'] }); push([809.5, 10.5, 403.2, 798.4, 3.2, 391.4, 50], [808.6, 10.0, 402.4, 798.4, 3.2, 391.4, 50], t, d); });
S(6, (t, d) => { bedRoom(); mochiLies('happy', { turn: 0.5 }); BOOK.g.visible = true; bookSet(BOOK, 0); BOOK.g.rotation.order = 'YXZ'; BOOK.g.rotation.set(0, PI / 2, PI / 2); BOOK.g.position.set(BEDS.mochi + 0.6, BR.top + 1.55, 394.6); planeCam(BOOK.R.out, 3.2 - 0.4 * t / d, 36); }, 'Pip');
// 7 Do the roar, Mom. Do the roar!
S(7, (t, d) => { bedRoom(); mochiLies('happy', { turn: 0.6 }); momReads('happy'); const h = headP(mochi); still([h.x + 2.6, h.y + 3.4, h.z + 3.2, h.x, h.y, h.z, 40]); });
// 8 Twelve pages. Mom always finishes. No matter what.
S(8, (t, d) => { bedRoom(); mochiLies('happy', { turn: 0.5 }); momReads('happy', { spread: ['p8', 'p9'], turn: clamp((t - 0.3) / 0.8), next: ['p11', 'p12'] }); pov(mom); planeCam(BOOK.L.face, 4.2, 40, [1.3, 0.1]); });
S(8, (t, d) => { bedRoom(); mochiLies('sleep', { turn: 0.4 }); momReads('smile', { open: lerp(0.92, 0.45, ramp(t, 0.2, 0.5)), spread: ['p11', 'p12'] }); miloSitsUp('smile', 1); push([808.5, 9.6, 402.8, 798.6, 3.4, 391.6, 48], [808.0, 9.4, 402.0, 798.6, 3.4, 391.6, 48], t, d); }, 'Mom');
// 9 But last Thursday, Mom had worked a double shift at the hospital.
S(9, (t, d, wt) => { bedRoom(); mochiLies('happy', { turn: 0.5 }); const y = pulse(t, wt('double') - 0.1, 1.2); momReads(y > 0.2 ? 'shock' : 'flat', { spread: ['p6', 'p7'], doze: 0.1 }); mom.neck.rotation.x -= 0.25 * y; cu(mom, t, d, { dist: 8.6, yaw: 0.65, up: 0.5, ty: -0.5, fov: 40, push: 0.6 }); });
// 10 Page five, her eyes closed. Page six, her voice went slow.
S(10, (t, d, wt) => { bedRoom(); mochiLies('happy', { turn: 0.5 }); const c = wt('closed'), s6 = wt('six'); const closed = t > c && t < c + 0.9;
  momReads(closed ? 'blink' : 'flat', { spread: t < s6 ? ['blank', 'p6'] : ['p6', 'p7'], turn: clamp((t - s6 + 0.3) / 0.7), next: ['p6', 'p7'], doze: 0.25 + 0.25 * ramp(t, c, 0.6) }); cu(mom, t, d, { dist: 7.2, yaw: 0.65, up: 0.5, ty: -0.5, fov: 38, push: 0.4 }); });
// 11 And Pip was very... very... hungry.
S(11, (t, d) => { bedRoom(); mochiLies('happy', { turn: 0.5 }); momReads('flat', { spread: ['p6', 'p7'], doze: 0.5 + 0.2 * (t / d) }); cu(mom, t, d, { dist: 6.8, yaw: 0.65, up: 0.5, ty: -0.5, fov: 38, push: 0.3 }); });
S(11, (t, d) => { bedRoom(); momReads('flat', { spread: ['p6', 'p7'], doze: 0.55 }); pov(mom); planeCam(BOOK.R.face, 3.9 - 0.3 * t / d, 36); }, 'hungry');
// 12 Page seven. She was asleep.
S(12, (t, d) => { bedRoom(); mochiLies('sleep', { turn: 0.4 }); momReads('sleep', { spread: ['p6', 'p7'], doze: 1 }); miloSitsUp('flat', 1); push([807.5, 8.2, 400.5, 799.4, 3.4, 392.2, 44], [807.0, 8.0, 399.8, 799.4, 3.4, 392.2, 44], t, d); });
// 13 I should have finished it for her. But I was tired too. So I just went to sleep.
S(13, (t, d) => { bedRoom(); mochiLies('sleep', { turn: 0.4 }); momReads('sleep', { spread: ['p6', 'p7'], doze: 1 }); miloSitsUp('flat', 1); cu(milo, t, d, { dist: 8.0, yaw: -0.25, up: 0.6, ty: -0.4, fov: 40, push: 0.5 }); });
S(13, (t, d, wt) => { bedRoom(); const y = pulse(t, 0.1, 1.0); miloSitsUp(y > 0.2 ? 'shock' : 'flat', 1); milo.neck.rotation.x = -0.3 * y; cu(milo, t, d, { dist: 7.0, yaw: -0.25, up: 0.5, ty: -0.3, fov: 38, push: 0.3 }); }, 'tired');
S(13, (t, d) => { bedRoom(); miloLies('blink'); mochiLies('sleep', { turn: 0.4 }); momReads('sleep', { spread: ['p6', 'p7'], doze: 1 }); push([803.8, 12.0, 401.8, 803.4, 1.8, 391.0, 50], [803.8, 11.6, 401.0, 803.4, 1.8, 391.0, 50], t, d); }, 'sleep');
// 14 At midnight, I heard crunching. Downstairs. In the kitchen.
S(14, (t, d) => { bedRoom(); bedLight.intensity = 10; miloLies(t > 0.5 ? 'shock' : 'blink'); milo.neck.rotation.y = 0.4 * ramp(t, 1.2, 0.4); const h = headP(milo); still([h.x + 0.6, h.y + 4.6, h.z + 2.6, h.x, h.y, h.z, 40]); });
S(14, (t, d) => { kNight(); kLight.intensity = 20; mess(); pipInBox(t); standC(milo, 837.4, 388.6, PI / 2 + 0.3, 'shock'); push([846.6, 5.4, 398.5, 837.6, 4.4, 388.8, 44], [846.0, 5.3, 397.6, 837.6, 4.4, 388.8, 44], t, d); }, 'kitchen');
// 15 Sitting on the table, with his whole head in the cereal box, was a dragon.
S(15, (t, d) => { kNight(); mess(); pipInBox(t); push([855.6, 6.4, 401.0, 849.0, 3.0, 392.4, 46], [855.0, 6.0, 400.0, 849.0, 3.0, 392.4, 46], t, d); });
S(15, (t, d) => { kNight(); mess(); pipInBox(t); const p = wpos(PIP.body); still([p.x + 4.6, p.y + 1.4, p.z + 3.4, p.x - 0.6, p.y + 0.4, p.z, 38]); }, 'whole');
S(15, (t, d) => { kNight(); mess(); const k = ramp(t, 0.0, 0.45); pip({ x: 849.8 + 0.5 * k, y: TTOP, z: 392.3, ry: lerp(-PI / 2, 0.3, k), head: [lerp(0.32, 0, k), 0], crouch: 0.35 * (1 - k), flap: k > 0.7 ? 0.5 : 0 }); const h = pipHead();
  still([h.x + 1.8, h.y + 0.6, h.z + 7.2, h.x, h.y - 0.3, h.z, 40]); }, 'dragon');
// 16 A small one. Green, with tiny wings. And he was very, very hungry. Just like page seven.
S(16, (t, d) => { kNight(); mess(); pipFacing(t, { ry: 0.3 }); const h = pipHead(); push([h.x + 2.0, h.y + 0.8, h.z + 6.6, h.x, h.y - 0.6, h.z - 0.6, 42], [h.x + 1.8, h.y + 0.7, h.z + 5.8, h.x, h.y - 0.6, h.z - 0.6, 42], t, d); });
S(16, (t, d) => { kNight(); mess(); pipFacing(t, { ry: 0.3, flap: 1, jaw: 0 }); const h = pipHead(); still([h.x - 2.6, h.y + 1.6, h.z + 4.6, h.x, h.y - 0.8, h.z - 0.8, 40]); }, 'wings');
S(16, (t, d) => { kNight(); mess(); pipFacing(t, { ry: 0.3, jaw: Math.max(0, sin(t * 13)) }); const h = pipHead(); still([h.x + 0.8, h.y + 0.3, h.z + 3.6, h.x, h.y - 0.1, h.z, 38]); }, 'hungry');
S(16, (t, d) => { bedRoom(); momReads('sleep', { spread: ['p6', 'p7'], doze: 1 }); bedLight.intensity = 20; pov(mom); planeCam(BOOK.R.face, 3.8 - 0.2 * t / d, 36); }, 'Just');
// 17 He had eaten the cereal. The bananas. Half the bread. He was starting on the napkins.
S(17, (t, d) => { kNight(); mess(); pipFacing(t, { ry: 0.6, jaw: 0 }); still([845.4, 4.4, 395.4, 847.6, 2.4, 392.4, 40]); }, 'cereal');
S(17, (t, d) => { kNight(); mess(); still([856.0, 4.4, 395.6, 854.0, 2.3, 393.0, 40]); }, 'bananas');
S(17, (t, d) => { kNight(); mess(); still([844.4, 4.2, 394.4, 846.6, 2.6, 391.4, 40]); }, 'bread');
S(17, (t, d) => { kNight(); mess(); NAPH.visible = true; pipFacing(t, { ry: 0.4, jaw: 0.35 + 0.25 * Math.max(0, sin(t * 10)) }); NAPKIN.visible = true; const h = pipHead(); still([h.x + 1.0, h.y + 0.2, h.z + 3.8, h.x, h.y - 0.3, h.z, 38]); }, 'starting');
// 18 Pip! You came out!
S(18, (t, d) => { kNight(); mess(); pipFacing(t, { ry: -0.9, jaw: 0 }); standC(mochi, 839.4, 391.2, PI / 2 + 0.25, 'happy'); armsUpP(mochi, 0.5); standC(milo, 838.6, 386.6, PI / 2 + 0.1, 'shock');
  push([849.0, 5.6, 399.6, 838.6, 4.0, 388.6, 46], [848.4, 5.6, 399.0, 838.6, 4.0, 388.6, 46], t, d); });
// 19 Mochi hugged him. He burped a little puff of smoke.
const HUG = [850.6, 395.75];
// Pip at the table's edge, his cheek against Mochi's chest; her arms round his neck
function hug(t, o = {}) { pip({ x: 850.6, y: TTOP, z: 392.6, ry: 0, head: [0.12, o.hy ?? 0.9], eyes: o.eyes || 'happy', jaw: o.jaw || 0, fade: o.fade, flap: o.flap || 0, sway: 0.5 });
  standC(mochi, HUG[0], HUG[1], PI, o.mf || 'happy'); for (const [a, s] of [[mochi.aR, 1], [mochi.aL, -1]]) reach(mochi, a, V(HUG[0] - s * 1.55, 3.3, 393.7), [0, -0.85, 0], [0.9, -0.3, -0.2]);
  mochi.neck.rotation.set(0.2, o.ny ?? -0.35, 0); }
S(19, (t, d) => { kNight(); mess(); hug(t); push([858.6, 5.0, 396.6, 850.8, 4.3, 394.6, 40], [858.0, 4.9, 396.4, 850.8, 4.3, 394.6, 40], t, d); });
S(19, (t, d, wt) => { kNight(); mess(); const b = wt('burped'); hug(t, { jaw: pulse(t, b, 0.5), eyes: 'open' }); puff((t - b) / 1.6, pipMouth()); const h = pipHead(); still([h.x + 5.6, h.y + 0.6, h.z + 2.0, h.x + 0.4, h.y + 0.5, h.z, 40]); }, 'burped');
// 20 I knew the rule. Read the book to the end, and he goes back in. So I got the book.
S(20, (t, d) => { kNight(); mess(); hug(t); standC(milo, 845.2, 397.4, PI / 2 + 0.5, 'flat'); lookTo(milo, HUG[0], HUG[1], 0.6); push([850.2, 5.8, 392.6, 845.4, 4.4, 397.6, 40], [849.8, 5.7, 393.0, 845.4, 4.4, 397.6, 40], t, d); });
S(20, (t, d) => { kNight(); mess(); hug(t); standC(milo, 846.0, 398.8, 2.3, 'flat'); holdClosed(milo, BOOK); push([853.4, 6.8, 389.4, 847.4, 3.6, 397.6, 50], [853.2, 6.7, 389.8, 847.4, 3.6, 397.6, 50], t, d); }, 'So');
// 21 No! Don't read it! He just got here!
S(21, (t, d) => { kNight(); mess(); hug(t, { mf: 'shock', eyes: 'open', ny: 0.6 }); push([853.6, 5.8, 390.6, 850.4, 4.4, 395.8, 40], [853.4, 5.7, 391.0, 850.4, 4.4, 395.8, 40], t, d); });
// 22 I read it anyway. Page eight, Pip found a cave. Page nine, Pip made a friend.
S(22, (t, d) => { kNight(); mess(); hug(t, { mf: 'sad', eyes: 'open' }); standC(milo, 846.0, 398.8, 2.3, 'flat'); holdBook(milo, BOOK, { dist: 1.75, up: -0.45, tilt: 0.8, open: lerp(0.62, 0.92, ramp(t, 0.1, 0.5)) }); bookSet(BOOK, lerp(0.62, 0.92, ramp(t, 0.1, 0.5)), ['p6', 'p7']); push([853.4, 6.8, 389.4, 847.4, 3.6, 397.6, 50], [853.2, 6.7, 389.8, 847.4, 3.6, 397.6, 50], t, d); });
const pov = (c) => { c.root.visible = false; };
const overBook = (t, d, side = 'both') => pov(milo) || side === 'both' ? planeCam(BOOK.L.face, 6.2 - 0.3 * t / d, 40, [0.83, 0]) : planeCam(BOOK[side].face, 3.8 - 0.2 * t / d, 36);
S(22, (t, d) => { kNight(); miloReads(t, { spread: ['p6', 'p7'], turn: clamp((t - 0.05) / 0.6), next: ['p8', 'p9'] }); if (t < 0.7) overBook(t, d); else overBook(t, d, 'L'); }, 'eight');
S(22, (t, d) => { kNight(); miloReads(t, { spread: ['p8', 'p9'], turn: -1 }); overBook(t, d, 'R'); }, 'nine');
// 23 And with every page, Pip got a little bit see-through.
S(23, (t, d) => { kNight(); mess(); lapScene(t, { fade: lerp(0.75, 0.5, t / d) }); miloReads(t, { spread: ['p8', 'p9'] }); twoShot(t, d); });
// 24 Milo, stop. Please.
S(24, (t, d) => { kNight(); mess(); lapScene(t, { fade: 0.48, mf: 'sad' }); push([848.6, 4.0, 405.4, 851.2, 2.2, 399.4, 40], [848.8, 3.9, 404.8, 851.2, 2.2, 399.4, 40], t, d); });
// 25 Then I turned to the last page. I'd never really read it before.
S(25, (t, d) => { kNight(); miloReads(t, { spread: ['p8', 'p9'], turn: clamp((t - 0.2) / 0.8), next: ['p11', 'p12'] }); overBook(t, d); });
S(25, (t, d) => { kNight(); mess(); lapScene(t, { fade: 0.45 }); miloReads(t, { spread: ['p11', 'p12'], f: 'flat' }); cu(milo, t, d, { dist: 7.6, yaw: 0.45, up: 0.2, ty: -0.4, fov: 40, push: 0.4 }); }, "I'd");
// 26 It said: and Pip flew far away, over the mountains, and he never came back.
S(26, (t, d) => { kNight(); miloReads(t, { spread: ['p11', 'p12'] }); pov(milo); const k = sm(clamp((t - 0.3) / 1.2)); planeCam(BOOK.L.face, lerp(4.6, 4.3, k), 36, [lerp(0, 1.66, k), 0]); });
// 27 I looked at Mochi. I looked at Pip, with his head in her lap. And I closed my mouth.
S(27, (t, d) => { kNight(); mess(); lapScene(t, { fade: 0.42 }); push([848.4, 4.2, 405.2, 851.0, 2.4, 399.4, 40], [848.6, 4.1, 404.6, 851.0, 2.4, 399.4, 40], t, d); });
S(27, (t, d) => { kNight(); mess(); lapScene(t, { fade: 0.42, hp: 0.3 }); PIP.eyes.forEach(e => e.rotation.x = -0.3); const h = pipHead(); still([h.x + 0.6, h.y + 1.2, h.z + 5.4, h.x + 0.4, h.y - 0.1, h.z, 40]); }, 'Pip');
S(27, (t, d) => { kNight(); mess(); lapScene(t, { fade: 0.42 }); miloReads(t, { spread: ['p11', 'p12'], f: t < 0.4 ? 'talk' : 'flat' }); cu(milo, t, d, { dist: 6.8, yaw: 0.4, up: 0.2, ty: -0.2, fov: 36, push: 0.3 }); }, 'closed');
// 28 The rule says you have to finish the story. It never says who gets to write the end.
S(28, (t, d, wt) => { kNight(); mess(); standC(milo, MREAD[0], MREAD[1], MREAD[2], t > wt('never') + 0.3 ? 'happy' : 'flat'); holdClosed(milo, BOOK); milo.neck.rotation.x = -0.12; cu(milo, t, d, { dist: 7.4, yaw: 0.35, up: 0.1, ty: 0.0, fov: 38, push: 0.9 }); });
// 29 So I got Mochi's crayons, and I made a brand new last page. Then I read it out loud.
const PAPERAT = [847.7, 390.6];
function drawing(t, k = 1) { DCH.milo.position.z = 389.15; seatC(milo, [SEATS.milo[0], 389.15, 0], 'happy'); milo.neck.rotation.x = 0.35; CPAGE.visible = true; CPAGE.position.set(PAPERAT[0], TTOP + 0.01, PAPERAT[1]); CPAGE.rotation.set(-PI / 2, 0, 0); CPAGE.scale.setScalar(1);
  CRAYBOX.visible = true; CRAYBOX.position.set(850.2, TTOP, 390.4); CRAYBOX.rotation.set(0, -0.3, 0); LOOSE[0].visible = true; LOOSE[0].position.set(845.0, TTOP + 0.07, 390.9); LOOSE[0].rotation.set(0, 0.5, PI / 2);
  HCRAY.visible = true; const p = V(PAPERAT[0] + 0.25 + sin(t * 9) * 0.25 * k, TTOP + 0.78, PAPERAT[1] + 0.1 + sin(t * 5.3) * 0.2 * k); reach(milo, milo.aR, p, [0, -0.85, 0], [1.0, 0.1, -0.3]);
  milo.aL.sh.rotation.set(-0.12, 0, -0.08); milo.aL.el.rotation.set(-0.2, 0, 0); }
S(29, (t, d) => { kNight(); kRoom.intensity = 16; CRAYBOX.visible = true; CRAYBOX.position.set(848.6, TTOP, 390.2); CRAYBOX.rotation.set(0, -0.3, 0); push([850.6, 4.6, 393.6, 848.6, 2.6, 390.2, 38], [850.2, 4.4, 393.0, 848.6, 2.6, 390.2, 38], t, d); });
S(29, (t, d) => { kNight(); kRoom.intensity = 16; drawing(t); push([843.4, 5.4, 394.2, 847.4, 2.5, 390.6, 40], [843.8, 5.2, 393.8, 847.4, 2.5, 390.6, 40], t, d); }, 'made');
// Milo holds the page up in both hands to read it
function holdPage(c, o = {}) { const ry = c.root.rotation.y; c.root.updateMatrixWorld(true); const sh = wpos(c.aR.sh).add(wpos(c.aL.sh)).multiplyScalar(0.5); const fw = V(sin(ry), 0, cos(ry));
  const ctr = sh.clone().addScaledVector(fw, o.dist ?? 1.6); ctr.y += o.up ?? -0.1; CPAGE.visible = true; CPAGE.position.copy(ctr); CPAGE.rotation.set(0, 0, 0); CPAGE.rotation.order = 'YXZ'; CPAGE.rotation.y = ry + PI; CPAGE.rotation.x = -(o.tilt ?? 0.35); CPAGE.scale.setScalar(1);
  CPAGE.updateMatrixWorld(true); for (const [arm, s] of [[c.aR, 1], [c.aL, -1]]) reach(c, arm, V(-s * 0.68, -0.1, -0.02).applyMatrix4(CPAGE.matrixWorld), [0, -0.85, 0], [0.9, -0.5, -0.2]); }
S(29, (t, d) => { kNight(); mess({ box: false }); lapScene(t, { fade: 0.42 }); miloReads(t, { spread: ['p11', CRAYONPAGE], f: 'happy' }); twoShot(t, d); }, 'Then');
// 30 And the dragon stayed for breakfast. The end.
const MILO_TALKS = new Set([30]);
S(30, (t, d) => { kNight(); miloReads(t, { spread: ['p11', CRAYONPAGE], f: 'happy' }); pov(milo); planeCam(BOOK.R.face, 3.9 - 0.3 * t / d, 36); });
S(30, (t, d) => { kNight(); mess({ box: false }); lapScene(t, { fade: 0.42 + 0.2 * ramp(t, 0, 0.8), mf: 'shock', hp: 0.1 }); miloReads(t, { spread: ['p11', CRAYONPAGE], f: 'happy' }); cu(milo, t, d, { dist: 8.0, yaw: -0.5, up: 0.2, ty: -0.3, fov: 40, push: 0.4 }); }, 'The', 1);
// 31 Pip yawned, and curled up under the table, and went to sleep. Not see-through at all.
S(31, (t, d) => { kNight(); mess({ box: false }); const y = pulse(t, 0.1, 1.4); lapScene(t, { fade: 0.7, mf: 'happy', hp: 0.22 - 0.5 * y, jaw: 1.7 * y, eyes: y > 0.3 ? 'shut' : 'open' }); const h = pipHead(); still([h.x - 1.2, h.y + 1.4, h.z + 5.4, h.x - 0.5, h.y - 0.1, h.z, 40]); });
const pipCurl = (fade, t) => pip({ x: 851.0, y: 0.06, z: 392.6, ry: 2.2, crouch: 1, curl: 1, pitch: 0.3, head: [0.4, -0.85], eyes: 'shut', fade, sway: 0 });
S(31, (t, d) => { kNight(); mess({ box: false }); pipCurl(0.7, t); push([855.0, 1.6, 399.6, 851.2, 0.9, 392.6, 44], [854.6, 1.5, 398.8, 851.2, 0.9, 392.6, 44], t, d); }, 'curled');
S(31, (t, d, wt) => { kNight(); mess({ box: false }); pipCurl(lerp(0.7, 1, ramp(t, wt('Not') - 0.1, 0.8)), t); const p = wpos(PIP.head); push([p.x + 2.6, 1.9, p.z + 3.6, p.x, 0.6, p.z, 40], [p.x + 2.3, 1.8, p.z + 3.2, p.x, 0.6, p.z, 40], t, d); }, 'Not');
// 32 In the morning, Mom came down in her uniform, and she looked at the table for a long time.
function breakfast(o = {}) { for (const k of ['milo', 'mochi', 'gran']) { seatC({ milo, mochi, gran }[k], SEATS[k], (o.f || {})[k] || 'smile'); PLACE[k].visible = true; } PLACE.mom.visible = true; MID.visible = true; }
const PIPSEAT = { x: 858.9, y: 0.12, z: TZ };
const pipAtTable = (o = {}) => pip({ x: PIPSEAT.x, y: PIPSEAT.y, z: PIPSEAT.z, ry: -PI / 2, sit: 1, head: o.head || [0, 0], lift: o.lift ?? 0, jaw: o.jaw || 0, eyes: o.eyes || 'open', flap: o.flap || 0 });
S(32, (t, d) => { kMorning(); breakfast(); pipAtTable({ head: [0, -0.4] }); standC(mom, ...DOOR, PI / 2, 'flat'); push([846.0, 5.4, 398.6, 838.6, 4.4, 389.0, 46], [845.4, 5.3, 397.8, 838.6, 4.4, 389.0, 46], t, d); });
S(32, (t, d) => { kMorning(); breakfast(); pipAtTable({ head: [0, -0.2] }); push([841.4, 7.8, 397.6, 853.6, 3.0, 391.4, 48], [841.8, 7.6, 397.0, 853.6, 3.0, 391.4, 48], t, d); }, 'looked');
S(32, (t, d) => { kMorning(); breakfast(); pipAtTable(); standC(mom, ...DOOR, PI / 2, 'flat'); cu(mom, t, d, { dist: 8.0, yaw: 0.2, up: 0.2, ty: -0.2, fov: 40, push: 0.7 }); }, 'long');
// 33 Then, without a word, she got out a fifth plate.
const MPLATE = [856.0, 395.8];
S(33, (t, d) => { kMorning(); breakfast({ f: { gran: 'smile', milo: 'shock', mochi: 'happy' } }); pipAtTable({ head: [0, 0.3] }); const k = ramp(t, 0.6, 1.2); standC(mom, 857.2, MPLATE[1], PI + 0.25, 'flat');
  const pc = V(lerp(856.4, 856.0, k), lerp(TTOP + 1.4, TTOP + 0.002, k), lerp(394.2, 392.9, k)); PIPPLATE.visible = true; PIPPLATE.position.copy(pc); PIPPLATE.rotation.set(0, 0, 0); mom.body.rotation.x = 0.25 * k;
  reach(mom, mom.aR, V(pc.x - 0.82, pc.y + 0.06, pc.z + 0.3), [0, -0.85, 0], [0.9, -0.5, -0.2]);
  push([852.0, 7.6, 389.6, 856.4, 3.4, 394.4, 46], [852.3, 7.4, 390.0, 856.4, 3.4, 394.4, 46], t, d); });
// 34 Elbows off the table, Pip.
S(34, (t, d) => { kMorning(); breakfast(); PIPPLATE.visible = true; PIPPLATE.position.set(856.0, TTOP + 0.002, 392.9); standC(mom, MPLATE[0], MPLATE[1], PI + 0.6, 'flat'); pipAtTable({ lift: 1, head: [0.15, 0.3] }); cu(mom, t, d, { dist: 7.6, yaw: 0.1, up: 0.3, ty: -0.3, fov: 40, push: 0.4 }); });
S(34, (t, d) => { kMorning(); breakfast(); PIPPLATE.visible = true; PIPPLATE.position.set(856.0, TTOP + 0.002, 392.9); const k = ramp(t, 0.15, 0.4); pipAtTable({ lift: 1 - k, head: [0.15, 0.3] });
  still([852.4, 5.0, 397.6, 857.6, 3.2, 392.8, 40]); }, 'Pip');
// 35 We buy cereal by the bucket now.
S(35, (t, d) => { kMorning(); breakfast({ f: { gran: 'smile', milo: 'happy', mochi: 'happy' } }); PIPPLATE.visible = true; PIPPLATE.position.set(856.0, TTOP + 0.002, 392.9); BUCKET.visible = true; BUCKET.position.set(856.3, TTOP + 0.05, 391.5);
  pipAtTable({ head: [0.55, 0], jaw: Math.max(0, sin(t * 9)) * 0.6 }); standC(mom, 843.4, 396.0, PI * 0.75, 'happy'); push([847.6, 7.0, 398.0, 856.8, 3.4, 392.0, 46], [847.0, 7.5, 398.8, 856.8, 3.4, 392.0, 46], t, d); });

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => walker, mom: () => mom }, MOUTH = { gran: 'grannyshock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; if (MOUTH[l.spk] && open) face(c, MOUTH[l.spk]); }
// sets built far down the x axis (the bedroom, the kitchen, Pell's room) never show on the town's horizon, and the town never shows behind them
let FARSET = null, TOWNSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; TOWNSET = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), ...SOFT, ...DYNP, GREY, WK.handStraw, PIP.g, PARROT.g, ...PUFFS, BOOKGLOW]);
    scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o) || o === sun.target) return; b.setFromObject(o); if (b.isEmpty()) return; if (b.min.x > 250) FARSET.push(o); else if (b.max.x < 240 && b.min.x > -420) TOWNSET.push(o); }); }
  const set = camera.position.x < 230 ? FARSET : camera.position.x > 330 ? TOWNSET : [];
  for (const o of set) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; camera.up.set(0, 1, 0); camFillK = 0; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  donuts.forEach(dn => dn.visible = true);
  oreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull(); camFill.intensity = camFillK; camFill.position.copy(camera.position);
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(false, t); caption(t);
  return k;
}
shots.sort((a, b) => a.t - b.t);
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__eval = (s) => eval(s);
window.__ready = true;
