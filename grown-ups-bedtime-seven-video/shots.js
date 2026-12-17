// ====================== KIDS PUT THE GROWN-UPS TO BED AT SEVEN: shots cut on the narration's word timings ======================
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

const SIDE = 0.3, ROAD = 0.12;                          // sidewalk and road heights
const MILO_TALKS = new Set();                           // Milo only narrates in this story
const overBook = (b, side, dist, t, d, off = [0, 0]) => planeCam(b[side].face, dist - 0.25 * t / d, 36, off);

// ---------- lighting per set ----------
const dusk = () => md('dusk7');
const night = () => { md('night'); camFillK = 10; };
const park = () => { md('park'); PARKL.forEach(l => l.intensity = 60); camFillK = 6; };
const roomOn = () => { md('bed'); camFillK = 14; bedLight.intensity = 46; fillLight.intensity = 22; };
const roomDark = () => { md('dark'); camFillK = 14; bedLight.intensity = 0; fillLight.intensity = 26; LAMPSHADE.emissiveIntensity = 0.04; };

// ---------- poses ----------
// a big stretching yawn: arms up and out, head back
function yawnP(c, k) { if (k <= 0) return; for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.x = lerp(l.sh.rotation.x, -2.95, k); l.sh.rotation.z = lerp(l.sh.rotation.z, s * 0.5, k); l.el.rotation.set(-0.35 * k, 0, 0); } c.neck.rotation.x -= 0.35 * k; c.body.rotation.x -= 0.06 * k; if (k > 0.25) face(c, 'yawn'); }
// tiptoeing: slow high steps, hands up in front like a sneaking cartoon
function sneakP(c, t, ph = 0) { walkP(c, t + ph, 4.2, 0.5); for (const l of [c.aR, c.aL]) { l.sh.rotation.x = -1.0 + 0.12 * sin(t * 4.2 + ph); l.el.rotation.x = -0.75; } c.aR.sh.rotation.z = 0.1; c.aL.sh.rotation.z = -0.1; c.body.rotation.x = 0.16; c.neck.rotation.x = -0.12; c.air = 0.12 + Math.abs(sin((t + ph) * 4.2)) * 0.1; }
// a crouch: knees bent, leaning forward
function crouchP(c, k = 1) { for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.05 * k; l.el.rotation.x = 1.55 * k; } c.body.rotation.x = 0.32 * k; c.neck.rotation.x = -0.3 * k; }
// two characters hold hands between them: a's arm armA and b's arm armB meet half way, a little ahead of them
function hands(a, armA, b, armB, o = {}) { a.root.updateMatrixWorld(true); b.root.updateMatrixWorld(true); const pa = _wp(armA.sh), pb = _wp(armB.sh); const m = pa.clone().add(pb).multiplyScalar(0.5);
  const dir = pb.clone().sub(pa); dir.y = 0; dir.normalize(); const ry = a.root.rotation.y; m.x += Math.sin(ry) * (o.fwd ?? 0.4); m.z += Math.cos(ry) * (o.fwd ?? 0.4); m.y = Math.min(pa.y, pb.y) - (o.drop ?? 1.5);
  reach(a, armA, m.clone().addScaledVector(dir, -0.6), [0, -0.85, 0], [0.15, -0.5, -0.85]); reach(b, armB, m.clone().addScaledVector(dir, 0.6), [0, -0.85, 0], [0.15, -0.5, -0.85]); }
const walker_ = (c, x, z, ry, t, y = SIDE, f = 'smile', ph = 0) => { A(c, x, z, ry, y); walkP(c, _T + ph); face(c, f); return c; };

// ====================================== THE STREET AT SEVEN (dusk) ======================================
// the grown-ups and kids on the north sidewalk in front of the bakery and the toy shop
const LINEUP = { mail: [-1, -10.0], gran: [5, -10.0], dad: [11, -10.0], mom: [17, -10.0], pell: [23, -10.0] };
const KIDS7 = { zara: [20, -4.8], dash: [8, -4.8], mochi: [14.2, -4.8], milo: [2.0, -4.8] };
function yawnStreet(t, k, o = {}) { dusk(); const g = { mail, gran, dad, mom, pell: walker };
  for (const [nm, [x, z]] of Object.entries(LINEUP)) { if (o.only && !o.only.includes(nm)) continue; const c = g[nm]; standC(c, x, z, 0.1 * (nm.length % 3 - 1), 'smile', SIDE); const kk = o.k?.[nm] ?? k; yawnP(c, kk); }
  for (const [nm, [x, z]] of Object.entries(KIDS7)) { if (o.only && !o.only.includes(nm)) continue; const c = { zara, dash, mochi, milo }[nm]; standC(c, x, z, PI + 0.3 * (nm === 'milo' ? 1 : -1), 'smile', ROAD); } }
// 0 In this town, kids put the grown-ups to bed at seven.
function zaraPell(x, f = 'yawn') { walker_(zara, x, -4.2, -PI / 2, 0, ROAD, 'happy'); walker_(walker, x, -8.8, -PI / 2, 0, SIDE, f, 0.5); hands(zara, zara.aL, walker, walker.aR); }
S(0, (t, d) => { dusk(); const T = t; zaraPell(11 - T * 1.9);
  trio(t, 4, { mf: 'yawn' }); walker_(dash, 16 - T * 1.9, 3.8, -PI / 2, T, ROAD, 'smile', 0.2); walker_(dad, 16 - T * 1.9, -0.8, -PI / 2, T, ROAD, 'yawn', 0.8); hands(dash, dash.aL, dad, dad.aR);
  push([-16.0, 8.4, 9.6, 8, 2.8, -3.0, 48], [-14.6, 8.0, 9.0, 8, 2.8, -3.0, 48], t, d); });
S(0, (t, d) => { roomOn(); bedLight.intensity = 40; momLies('sleep'); quilt(391.4); const k = ramp(t, 0, 0.8); quilt(lerp(393.2, 391.4, k)); tuck(milo, k);
  push([797.4, 11.0, 398.2, 797.0, 2.6, 391.8, 44], [797.4, 10.6, 397.8, 797.0, 2.6, 391.8, 44], t, d); }, 'bed');
// 1 When the big clock on the school says seven, every grown-up in town yawns at the same time.
S(1, (t, d, wt) => { dusk(); const s7 = wt('seven'); const m = t < s7 ? lerp(57, 59.5, t / s7) : 60; setClockTo(6, m); if (t >= s7) setClockTo(7, 0);
  push([84, 15.2, -6.0, 84, 18.6, -24.4, 30], [84, 15.4, -8.2, 84, 18.4, -24.4, 30], t, d); });
S(1, (t, d, wt) => { const y = wt('yawns'); yawnStreet(t, ramp(t, y - 0.2, 0.5)); push([30, 14.5, 18, 11, 3.2, -8.6, 50], [29, 13.5, 16.6, 11, 3.2, -8.6, 50], t, d); }, 'every');
// 2 The mailman yawns. Grandma yawns. Mister Pell yawns so wide, his hat falls off.
S(2, (t, d) => { yawnStreet(t, 0, { k: { mail: ramp(t, 0.25, 0.5) } }); const h = headP(mail); still([h.x + 1.2, h.y + 0.1, h.z + 7.4, h.x, h.y - 0.2, h.z, 38]); });
S(2, (t, d) => { yawnStreet(t, 0, { k: { mail: 1, gran: ramp(t, 0.1, 0.5) } }); const h = headP(gran); still([h.x + 1.0, h.y + 0.1, h.z + 7.2, h.x, h.y - 0.2, h.z, 38]); }, 'grandma');
function hatFall(t0, t) { if (t < t0) return; WK.straw.visible = false; const h = headP(walker), k = clamp((t - t0) / 0.9); WK.handStraw.visible = true;
  WK.handStraw.position.set(h.x + 0.4 * k, lerp(h.y + 1.0, 0.08, eo(k) ** 1.6) + sin(k * PI) * 1.2, h.z - 2.4 * k); WK.handStraw.rotation.set(-2.2 * k + (k >= 1 ? 2.2 - 0.06 : 0), 0.6 * k, 0.4 * k * (1 - k)); }
S(2, (t, d, wt) => { yawnStreet(t, 0, { k: { mail: 1, gran: 1, pell: ramp(t, 0.15, 0.55) } }); hatFall(wt('hat') + 0.05, t); const p = wpos(walker.body);
  still([p.x + 3.2, p.y + 1.6, p.z + 10.6, p.x, p.y + 1.4, p.z - 1.2, 44]); }, 'mister');
// 3 Then we walk them home. Zara takes Mister Pell. Dash takes his dad. Mochi and I take Mom.
function trio(T, x0, o = {}) { const x = x0 - T * 1.9; walker_(mom, x, -0.2, -PI / 2, T, ROAD, o.mf || 'yawn', 0.4); walker_(milo, x - 0.2, 4.4, -PI / 2, T, ROAD, 'smile', 0.1); walker_(mochi, x - 0.2, -4.8, -PI / 2, T, ROAD, 'happy', 0.7);
  hands(milo, milo.aL, mom, mom.aR); hands(mochi, mochi.aR, mom, mom.aL); }
S(3, (t, d) => { dusk(); WK.straw.visible = false; const T = _T;
  zaraPell(8 - t * 2);
  walker_(dash, 24 - t * 2, 3.8, -PI / 2, t, ROAD, 'smile', 0.2); walker_(dad, 24 - t * 2, -0.8, -PI / 2, t, ROAD, 'yawn', 0.8); hands(dash, dash.aL, dad, dad.aR);
  trio(t, 40);
  push([-16, 17, 20, 18, 2.4, -5, 48], [-15, 16, 18.6, 16, 2.4, -5, 48], t, d); });
S(3, (t, d) => { dusk(); WK.straw.visible = false; const x = -61 - t * 1.9; zaraPell(x);
  cam([x - 10.5, 5.4, 4.0, x + 0.6, 3.6, -6.4, 44]); }, 'zara');
S(3, (t, d) => { dusk(); const x = -38 - t * 1.4; walker_(dash, x - 0.8, 2.0, -PI / 2, t, ROAD, 'smile', 0.2); walker_(dad, x, -2.6, -PI / 2, t, ROAD, 'yawn', 0.8); dad.body.rotation.x = -0.12; hands(dash, dash.aL, dad, dad.aR, { fwd: 0.1 });
  cam([x - 12.5, 5.0, 6.4, x, 3.4, -0.6, 46]); }, 'dash');
S(3, (t, d) => { dusk(); trio(t, -12.5, { mf: 'smile' }); const x = -12.5 - t * 1.9; cam([x - 13.5, 5.0, 6.2, x, 3.4, -1.2, 48]); }, 'mochi');
// 4 (Dash) Come on, Dad. Teeth, then bed.
const DASHP = [-50.0, -12.7];                            // Dash's front yard, by the path
S(4, (t, d) => { dusk(); standC(dash, DASHP[0] - 2.7, DASHP[1], PI / 2 - 0.4, 'smile', 0); pointP(dash, -1.2); standC(dad, DASHP[0] + 2.5, DASHP[1] - 0.4, -PI / 2 + 0.4, 'yawn', 0); dad.neck.rotation.x = 0.12;
  push([-49.0, 5.6, 4.2, -50.0, 3.8, -12.9, 44], [-49.2, 5.4, 3.0, -50.0, 3.8, -12.9, 44], t, d); });
S(4, (t, d) => { dusk(); standC(dash, DASHP[0] - 2.7, DASHP[1], PI / 2 - 0.4, 'smile', 0); pointP(dash, -1.2); standC(dad, DASHP[0] + 2.5, DASHP[1] - 0.4, -PI / 2 + 0.4, 'yawn', 0); yawnP(dad, pulse(t, 0.0, 1.2));
  push([-50.0, 5.4, -4.2, -52.4, 4.4, -12.7, 38], [-50.3, 5.3, -5.0, -52.4, 4.4, -12.7, 38], t, d); }, 'teeth');

// ====================================== MOM'S ROOM ======================================
const MOMZ = 392.75, LIE_Y = BR.top + 0.56;
function momLies(f = 'smile') { Fl(mom, BED.mom - 0.6, LIE_Y, MOMZ, -PI / 2, 0, 0); face(mom, f); quilt(391.9); return mom; }
function momSitsUp(f = 'smile') { Fl(mom, BED.mom, BR.top + 1.03, 390.75, 0, 0, 0); sitP(mom, 0); face(mom, f); quilt(391.35, 1.35); return mom; }
// Milo at the bedside pulls the quilt up (k 0..1)
const TUCK = [799.3, 392.4, -PI / 2];
function tuck(c, k) { const z = lerp(393.6, 391.9, k); standC(c, TUCK[0], z, TUCK[2], 'smile'); c.body.rotation.x = 0.15;
  reach(c, c.aL, V(797.75, BR.top + 1.8, z - 1.2), [0, -0.85, 0], [0.9, -0.6, 0]); reach(c, c.aR, V(797.75, BR.top + 1.8, z + 1.2), [0, -0.85, 0], [0.9, -0.6, 0]); }
const MSEAT = [801.2, 396.6, -PI / 2 - 0.45];
function miloReads(t, o = {}) { seatC(milo, MSEAT, o.f || 'smile'); milo.neck.rotation.x = 0.15; holdBook(milo, BOOK, { dist: 1.7, up: -0.45, tilt: 0.78, open: o.open ?? 0.92 }); bookSet(BOOK, o.open ?? 0.92, o.spread || ['b1', 'b2'], o.turn ?? -1, o.next); return milo; }
// Mochi by the nightstand, at the lamp's switch
const MOCHIL = [803.9, 391.85, -PI / 2];
function mochiLamp(k = 0, f = 'cat') { standC(mochi, MOCHIL[0], MOCHIL[1], MOCHIL[2], f); if (k > 0) reach(mochi, mochi.aL, V(lerp(802.8, 802.15, k), lerp(2.9, 2.62, k), lerp(390.2, 390.05, k)), [0, -0.85, 0], [0.9, -0.6, 0]); return mochi; }
// 5 At our house, it goes like this. Pajamas on. Into bed. Blanket up to the chin.
S(5, (t, d) => { roomOn(); quilt(394.5); standC(mom, 799.4, 399.8, -PI / 2 - 0.3, 'yawn'); yawnP(mom, 0.6 + 0.4 * sin(t * 2)); standC(mochi, 804.2, 394.0, -PI / 2 - 0.35, 'happy'); pointP(mochi, -1.0); standC(milo, 806.0, 400.6, -PI / 2 + 0.2, 'smile');
  push([792.2, 7.4, 403.8, 801.4, 3.6, 396.2, 50], [792.8, 7.2, 403.2, 801.4, 3.6, 396.2, 50], t, d); });
S(5, (t, d) => { roomOn(); quilt(394.5); standC(mom, 799.4, 399.8, -PI / 2, 'smile'); mom.body.rotation.y = 0; standC(mochi, 804.2, 394.0, -PI / 2 - 0.35, 'happy'); pointP(mochi, -1.0); cu(mom, t, d, { dist: 8.6, yaw: 0.6, up: 0.3, ty: -0.9, fov: 42, push: 0.5 }); }, 'pajamas');
S(5, (t, d) => { roomOn(); momSitsUp('happy'); quilt(lerp(393.6, 391.35, ramp(t, 0.1, 0.6)), 1.35); standC(mochi, 803.6, 395.0, -PI / 2 + 0.4, 'happy'); push([792.4, 7.4, 402.6, 797.0, 3.4, 391.6, 46], [792.8, 7.2, 402.0, 797.0, 3.4, 391.6, 46], t, d); }, 'into');
S(5, (t, d) => { roomOn(); momLies('smile'); const k = ramp(t, 0.15, 0.9); quilt(lerp(393.6, 391.6, k)); tuck(milo, k); still([793.6, 7.2, 400.6, 797.2, 2.8, 392.0, 42]); }, 'blanket');
// 6 (Mom) Can I finish my chapter? Just one more page?
function momReadsOwn(f = 'happy') { momSitsUp(f); holdBook(mom, NOVEL, { dist: 1.65, up: -0.75, tilt: 0.85, open: 0.9 }); bookSet(NOVEL, 0.9, ['n1', 'n2']); return mom; }
S(6, (t, d) => { roomOn(); momReadsOwn('happy'); standC(mochi, 802.4, 393.6, -PI / 2 - 0.2, 'cat'); cu(mom, t, d, { dist: 9.0, yaw: 0.55, up: 0.4, ty: -0.6, fov: 40, push: 0.6 }); });
S(6, (t, d) => { roomOn(); momReadsOwn('happy'); mom.neck.rotation.x = -0.1; standC(mochi, 802.4, 393.6, -PI / 2 - 0.2, 'cat'); const h = headP(mom); still([h.x + 4.6, h.y - 0.2, h.z + 5.8, h.x, h.y - 0.8, h.z + 0.6, 40]); }, 'just');
// 7 (Mochi) No. Lights out.
S(7, (t, d) => { roomOn(); momReadsOwn('sad'); standC(mochi, 802.4, 393.6, -PI / 2 - 0.2, 'shock'); pointP(mochi, -1.15); push([797.0, 5.4, 397.4, 802.4, 4.3, 393.6, 40], [797.4, 5.3, 397.1, 802.4, 4.3, 393.6, 40], t, d); });
S(7, (t, d) => { roomOn(); const k = ramp(t, 0.1, 0.5); momSitsUp('sad'); NOVEL.g.visible = true; bookSet(NOVEL, 0); NOVEL.g.rotation.order = 'YXZ'; NOVEL.g.rotation.set(-PI / 2, PI / 2, 0); NOVEL.g.position.set(800.0, 2.5, 389.8);
  standC(mochi, 802.4, 393.6, -PI / 2 - 0.2, 'cat'); push([792.6, 7.4, 402.6, 798.0, 3.4, 391.4, 46], [793.0, 7.2, 402.0, 798.0, 3.4, 391.4, 46], t, d); }, 'lights');
// 8 Then I read her a story, nice and slow, and she's asleep before page three.
S(8, (t, d) => { roomOn(); momLies('smile'); miloReads(t, { spread: ['b1', 'b2'] }); push([792.4, 8.6, 403.6, 798.6, 3.0, 392.0, 48], [792.8, 8.4, 402.8, 798.6, 3.0, 392.0, 48], t, d); });
S(8, (t, d) => { roomOn(); momLies('smile'); miloReads(t, { spread: ['b1', 'b2'], turn: clamp((t - 0.4) / 0.8), next: ['b2', 'b3'] }); pov(milo); overBook(BOOK, 'L', 6.0, t, d, [0.83, 0]); }, 'nice');
S(8, (t, d, wt) => { roomOn(); momLies(t < 0.4 ? 'blink' : 'sleep'); miloReads(t, { spread: ['b2', 'b3'] }); const h = headP(mom); still([h.x + 2.0, h.y + 5.8, h.z + 2.8, h.x, h.y, h.z + 0.4, 36]); }, 'asleep');
S(8, (t, d) => { const k = ramp(t, 0.05, 0.4); const off = t > 0.55; if (off) roomDark(); else roomOn(); momLies('sleep'); miloReads(t, { spread: ['b2', 'b3'], f: 'happy' }); mochiLamp(k, 'happy');
  push([793.0, 7.6, 402.6, 800.6, 3.4, 391.4, 48], [793.4, 7.4, 402.0, 800.6, 3.4, 391.4, 48], t, d); }, 'three');

// ====================================== THE TOWN BELONGS TO THE KIDS ======================================
const tagPath = (cx, cz, rx, rz, w, ph) => (T) => [cx + rx * Math.cos(T * w + ph), cz + rz * Math.sin(T * w + ph), Math.atan2(-rx * Math.sin(T * w + ph) * w, rz * Math.cos(T * w + ph) * w)];
const TAG = { zara: tagPath(-22, 0.5, 4.6, 3.0, 0.85, 0), dash: tagPath(-22, 0.5, 4.6, 3.0, 0.85, 1.6), mochi: tagPath(-7, 0.5, 4.0, 3.0, 1.0, 0.4), milo: tagPath(-7, 0.5, 4.0, 3.0, 1.0, 2.7) };
function tagGame(T, o = {}) { for (const [nm, p] of Object.entries(TAG)) { if (o.skip === nm) continue; const c = { zara, dash, mochi, milo }[nm]; const [x, z, ry] = p(T); A(c, x, z, ry, ROAD); walkP(c, T + nm.length, 11, 0.75); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.75; c.body.rotation.x = 0.1; c.air = Math.abs(sin((T + nm.length) * 11)) * 0.3; face(c, nm === 'zara' ? 'laugh' : 'happy'); } }
// 9 And after that, until nine o'clock, the whole town belongs to the kids. We play tag in the middle of the street, and nobody says be careful.
S(9, (t, d) => { dusk(); md('dusk'); push([-36, 9, -8, -4, 6.0, -22, 50], [-34, 9.6, -6.4, -4, 6.4, -22, 50], t, d); });
S(9, (t, d) => { md('dusk'); tagGame(_T); push([-2, 13.4, 16.0, -15, 1.6, 0, 48], [-3.4, 12.6, 15.0, -15, 1.6, 0, 48], t, d); }, 'tag');
S(9, (t, d) => { md('dusk'); tagGame(_T); still([-2.0, 3.2, 12.0, -14, 2.8, -1, 46]); }, 'nobody');

// ====================================== IT BUGGED ME ======================================
const BENCHM = [-40, -9.1, 0];
function miloBench(f = 'flat') { Fl(milo, BENCHM[0], 1.625 + 0.98, BENCHM[1], 0, 0, 0); sitP(milo, 1.45); milo.aR.sh.rotation.set(-0.25, 0, 0.12); milo.aL.sh.rotation.set(-0.25, 0, -0.12); milo.aR.el.rotation.x = -0.3; milo.aL.el.rotation.x = -0.3; face(milo, f); return milo; }
// 10 But one thing always bugged me. When I was little, I fought about bedtime every single night.
S(10, (t, d) => { md('dusk'); miloBench('flat'); tagGame(_T, { skip: 'milo' }); cu(milo, t, d, { dist: 9.0, yaw: 0.35, up: 0.2, ty: -0.6, fov: 40, push: 0.7 }); });
S(10, (t, d) => { md('dusk'); miloBench('sad'); milo.neck.rotation.x = 0.12; tagGame(_T, { skip: 'milo' }); still([-34.0, 3.4, 4.0, -40.4, 3.6, -9.4, 44]); }, 'little');
// 11 Grown-ups never fight it. Not once. They just yawn, and go.
S(11, (t, d) => { dusk(); WK.straw.visible = false; const x = -62 - t * 1.6; zaraPell(x, 'flat');
  still([-76.0, 4.6, 2.0, -64.0, 3.6, -6.5, 44]); });
S(11, (t, d, wt) => { dusk(); const k = ramp(t, wt('yawn') - 0.1, 0.5) * (1 - ramp(t, wt('go') + 0.2, 0.4)); const z = Math.max(-12.85, -12.5 - Math.max(0, t - wt('go')) * 0.8); A(dad, -50, z, PI, 0.16); face(dad, 'smile'); if (t > wt('go')) walkP(dad, _T, 5, 0.32); yawnP(dad, k);
  standC(dash, -44.4, -13.4, PI + 0.3, 'smile', 0); still([-44.0, 5.0, -2.0, -49.4, 4.0, -13.6, 44]); }, 'they');

// ====================================== TEN O'CLOCK: THE LUMPY QUILT ======================================
const LUMPY = (zHead = 389.1) => { DECOY.visible = true; LUMPS.visible = true; quilt(zHead, 1.85); };
// 12 So last Friday, at ten o'clock, I tiptoed into Mom's room, just to check.
S(12, (t, d) => { night(); setClockTo(10, 0); push([96, 15.4, -4, 84, 18.4, -24.4, 32], [96, 15.4, -5.4, 84, 18.4, -24.4, 32], t, d); });
S(12, (t, d) => { roomDark(); LUMPY(); const x = lerp(808.4, 802.4, clamp(t / 2.6)); A(milo, x, 393.4, -PI / 2, 0); sneakP(milo, _T); face(milo, 'flat');
  push([791.8, 8.4, 403.6, 801.4, 3.0, 394.2, 50], [792.2, 8.2, 403.0, 801.4, 3.0, 394.2, 50], t, d); }, 'tiptoed');
// 13 Her blanket was lumpy. Too lumpy. I lifted the corner.
const PEEK = [799.1, 391.4, -PI / 2];
S(13, (t, d) => { roomDark(); LUMPY(); standC(milo, 800.6, 393.0, PEEK[2] + 0.3, 'flat'); still([790.6, 8.8, 401.6, 795.8, 2.6, 392.4, 44]); });
S(13, (t, d) => { roomDark(); LUMPY(); standC(milo, 800.6, 393.0, PEEK[2] + 0.3, 'shock'); cu(milo, t, d, { dist: 7.6, yaw: 0.3, up: 0.5, ty: -0.3, fov: 40, push: 0.4 }); }, 'too');
function lift(k) { DECOY.visible = true; quilt(lerp(389.1, 394.8, eo(k)), 1.85 - 0.35 * k); standC(milo, PEEK[0], PEEK[1], PEEK[2], 'flat'); milo.body.rotation.x = 0.18;
  const kk = eo(clamp(k * 1.6)); reach(milo, milo.aL, V(797.7, BR.top + 2.1 + 0.35 * sin(kk * PI / 2), lerp(389.9, 390.1, kk)), [0, -0.85, 0], [0.9, -0.6, 0]); }
S(13, (t, d, wt) => { roomDark(); lift(ramp(t, 0.35, 1.0)); push([791.8, 8.4, 400.2, 797.0, 2.6, 392.4, 46], [792.0, 8.6, 399.8, 797.0, 2.6, 392.4, 46], t, d); }, 'lifted');
// 14 Three pillows, and a mop for hair.
S(14, (t, d) => { roomDark(); lift(1); face(milo, 'shock'); push([794.0, 12.4, 398.6, 796.2, 2.4, 392.8, 44], [794.0, 11.8, 398.2, 796.2, 2.4, 392.8, 44], t, d); });
S(14, (t, d) => { roomDark(); lift(1); face(milo, 'shock'); still([792.0, 5.8, 394.6, 796.4, 2.8, 390.2, 42]); }, 'mop');
// 15 Mom was gone.
S(15, (t, d) => { roomDark(); lift(1); face(milo, 'shock'); milo.body.rotation.x = 0.05; milo.aR.sh.rotation.set(-0.3, 0, 0.1); milo.aL.sh.rotation.set(-0.3, 0, -0.1); milo.aR.el.rotation.x = milo.aL.el.rotation.x = -0.3;
  cu(milo, t, d, { dist: 7.4, yaw: 0.2, up: 0.4, ty: -0.2, fov: 38, push: 0.6 }); });

// ====================================== THE LINE OF GROWN-UPS ======================================
// 16 I ran to the window. Down the street, in the dark, a line of grown-ups was tiptoeing past the houses.
S(16, (t, d) => { roomDark(); DECOY.visible = true; quilt(394.8, 1.5); const k = ramp(t, 0, 0.9); A(milo, lerp(803.6, 805.2, k), lerp(394.4, 390.8, k), PI + 0.35, 0); if (k < 1) runP(milo, _T); face(milo, 'shock');
  push([809.6, 6.4, 399.6, 802.6, 5.4, 389.0, 50], [809.2, 6.2, 399.0, 802.6, 5.4, 389.0, 50], t, d); });
const LINE = [['mail', mail, 0], ['gran', gran, 3.9], ['dad', dad, 7.8], ['mom', mom, 11.7]];
function grownLine(T, x0, o = {}) { for (const [nm, c, gap] of LINE) { const x = x0 + T * 1.25 - gap + 11.7; A(c, x, -9.45, PI / 2, SIDE); sneakP(c, T, gap); face(c, o.f || 'smile'); } }
S(16, (t, d) => { night(); grownLine(t, -10); push([-26.0, 9.8, -14.6, -4.0, 2.2, -9.45, 44], [-25.8, 9.6, -14.4, -3.4, 2.2, -9.45, 44], t, d); }, 'down');
S(16, (t, d) => { night(); grownLine(t, -17); still([5.0, 2.0, -6.4, -6, 2.8, -9.0, 50]); }, 'tiptoeing');
// 17 The mailman. Grandma. Dash's dad. And at the very end, on her tiptoes, Mom.
const lineCam = (c, t) => { const p = wpos(c.body); cam([p.x + 8.4, p.y + 2.2, p.z + 8.2, p.x + 0.2, p.y + 1.2, p.z, 40]); };
S(17, (t, d) => { night(); grownLine(t, 16.3); face(mail, 'smile'); lineCam(mail, t); });
S(17, (t, d) => { night(); grownLine(t, 20.2); lineCam(gran, t); }, 'grandma');
S(17, (t, d) => { night(); grownLine(t, 21.5); lineCam(dad, t); }, 'dad');
S(17, (t, d) => { night(); grownLine(t, 21); face(mom, 'happy'); const p = wpos(mom.body); cam([p.x + 7.4, p.y + 1.6, p.z + 7.4, p.x + 0.2, p.y + 1.0, p.z, 40]); }, 'end');
// 18 So I put on my shoes, and I followed them. Past the bakery. Past the school. All the way to the playground.
S(18, (t, d) => { night(); const x = -16 + t * 1.3; A(milo, x, -9.4, PI / 2, SIDE); sneakP(milo, _T); face(milo, 'flat'); still([x + 9.5, 4.0, -1.2, x, 3.4, -9.4, 46]); });
S(18, (t, d) => { night(); const x = 3.5 + t * 1.3; A(milo, x, -9.4, PI / 2, SIDE); sneakP(milo, _T); face(milo, 'flat'); still([11.0, 4.0, 3.6, 5.6, 4.4, -13.0, 50]); }, 'bakery');
S(18, (t, d) => { night(); setClockTo(10, 6); const x = 83 + t * 1.3; A(milo, x, -9.4, PI / 2, SIDE); sneakP(milo, _T); face(milo, 'flat'); still([90.5, 2.6, 6.4, 85.0, 9.4, -16.0, 56]); }, 'school');
S(18, (t, d) => { park(); parkAll(_T, { pell: false }); const z = -6.9 - t * 1.3; A(milo, HIDE[0], Math.max(z, HIDE[1]), PI, SIDE); if (z > HIDE[1]) sneakP(milo, _T); face(milo, 'shock'); still([97.0, 6.4, -0.6, 104.0, 4.6, -12.0, 50]); }, 'playground');

// ====================================== THE PLAYGROUND ======================================
const SWW = 2.25, SWA = 0.95;                         // the swing's angular speed and Mom's height
const momTheta = (T) => -SWA * sin(T * SWW);
function swingRider(c, i, th, o = {}) { const g = SWING[i]; g.rotation.x = th; const P = swingPt(i, 0, -SW.L + 0.13 + 0.98, 0.0); Fl(c, P.x, P.y, P.z, th, 0, 0);
  sitP(c, 1.05 + 0.5 * Math.sign(-th) * Math.min(1, Math.abs(th) * 2)); if (o.up) { armsUpP(c, o.up); } if (!o.up || o.up < 1) { const k = 1 - (o.up || 0); if (k > 0.01) { for (const [arm, s] of [[c.aR, 1], [c.aL, -1]]) reach(c, arm, swingPt(i, s * 1.55, -SW.L + 4.45, 0), [0, -0.85, 0], [0.9, 0.2, -0.3]); } }
  face(c, o.f || 'laugh'); return c; }
function seesawRider(c, side, phi, f) { const yaw = side < 0 ? PI / 2 : -PI / 2; const P = ssPt(side * 5.5, 0.48 + 0.5 + 0.65); Fl(c, P.x, P.y, P.z, side < 0 ? phi : -phi, yaw, 0);
  sitP(c, 1.3); c.lR.sh.rotation.z = 0.25; c.lL.sh.rotation.z = -0.25; for (const [arm, s] of [[c.aR, 1], [c.aL, -1]]) reach(c, arm, ssPt(side * 4.0, 2.2, (side < 0 ? -1 : 1) * s * 1.3), [0, -0.85, 0], [0.9, 0.3, -0.3]); face(c, f); return c; }
const MGW = 2.0;                                            // the merry-go-round's spin
function mgRider(c, a, o = {}) { const r = 1.95, x = MG.x + r * Math.cos(a), z = MG.z + r * Math.sin(a); A(c, x, z, Math.atan2(MG.x - x, MG.z - z), MG.top); face(c, o.f || 'laugh');
  c.body.rotation.x = -0.15; const ra = a - MGR.rotation.y;           // rails at local angles k*120 deg (their local +z direction rotated)
  const rail = (k) => { const ang = MGR.rotation.y + k * TAU / 3; return V(MG.x + Math.sin(ang) * 1.9, MG.top + 2.4, MG.z + Math.cos(ang) * 1.9); };
  const ps = [0, 1, 2].map(rail); const shR = _wp(c.aR.sh), shL = _wp(c.aL.sh); ps.sort((p, q) => p.distanceTo(shR) - q.distanceTo(shR)); const pR = ps[0]; ps.sort((p, q) => p.distanceTo(shL) - q.distanceTo(shL)); const pL = ps[0] === pR ? ps[1] : ps[0];
  reach(c, c.aR, pR, [0, -0.85, 0], [0.9, -0.3, -0.3]); if (o.wave) { c.aL.sh.rotation.set(-2.8, 0, -0.35); c.aL.el.rotation.set(-0.2, 0, 0); } else reach(c, c.aL, pL, [0, -0.85, 0], [0.9, -0.3, -0.3]); c.body.rotation.x = -0.1; return c; }
// everyone playing at time T; o: which to leave out, dad's state
function parkAll(T, o = {}) { park(); SSP.rotation.z = 0.2 * sin(T * 1.7); MGR.rotation.y = T * MGW;
  if (o.mom !== false) swingRider(mom, 0, momTheta(T), { up: o.momUp || 0, f: o.momF });
  if (o.t2 !== false) swingRider(t2, 1, -0.55 * sin(T * 2.1 + 1.3), { f: 'happy' });
  if (o.see !== false) { const phi = SSP.rotation.z; seesawRider(gran, -1, phi, o.granF || 'laugh'); seesawRider(mail, 1, phi, 'laugh'); }
  if (o.dad !== false) mgRider(dad, -PI / 2 - MGR.rotation.y, { f: 'laugh' });
  if (o.pell) { WK.straw.visible = false; WK.cap.visible = true; }
}
// Milo hiding: crouched behind the bush by the gate
const HIDE = [102.45, -9.9, PI];
function miloHides(f = 'shock', up = 1) { A(milo, HIDE[0], HIDE[1], HIDE[2], SIDE); crouchP(milo, up); milo.neck.rotation.y = -0.45; milo.aR.sh.rotation.x = -0.35 * up; milo.aL.sh.rotation.x = -0.35 * up; milo.aR.el.rotation.x = milo.aL.el.rotation.x = -0.3; face(milo, f); return milo; }
// 19 I hid behind a bush, and I looked.
S(19, (t, d) => { parkAll(_T); miloHides('flat', ramp(t, 0, 0.5)); still([107.6, 4.8, -15.4, 102.45, 2.8, -9.9, 46]); });
S(19, (t, d) => { parkAll(_T); miloHides('shock'); still([107.4, 4.6, -15.6, 102.3, 3.6, -10.6, 38]); }, 'looked');
// 20 The whole grown-up town was there, in the moonlight. Playing.
S(20, (t, d) => { parkAll(_T); miloHides('shock'); push([97.0, 13.5, -6.0, 117.0, 2.8, -24.0, 52], [97.4, 13.8, -6.6, 117.0, 2.8, -24.0, 52], t, d); });
S(20, (t, d) => { parkAll(_T); miloHides('happy'); push([132.0, 14.0, -2.0, 117.0, 2.6, -22.0, 52], [131.0, 13.0, -3.0, 117.0, 2.6, -22.0, 52], t, d); }, 'playing');
// 21 The mailman and Grandma were on the seesaw.
S(21, (t, d) => { parkAll(_T); miloHides('happy'); push([104.2, 9.6, -11.4, 113.6, 2.4, -19.4, 54], [104.5, 9.4, -11.9, 113.6, 2.4, -19.4, 54], t, d); });
// 22 (Grandma) Bump me higher! Higher!
S(22, (t, d) => { parkAll(_T, { granF: 'laugh' }); const p = ssPt(-5.5, 3.6); still([p.x + 5.0, 4.6, p.z + 8.0, p.x + 0.4, 3.4, p.z, 42]); });
// 23 Dash's dad was on the merry-go-round, spinning until he fell off. Then he got right back on.
S(23, (t, d) => { parkAll(_T); still([121.6, 7.2, -4.0, 127.0, 2.8, -15.0, 56]); });
S(23, (t, d, wt) => { const T = _T, t0 = wt('fell') - 0.15; parkAll(T, { dad: false }); const k = clamp((t - t0) / 0.7);
  const a0 = -PI / 2 - (_T - t + t0) * MGW; const sx = MG.x + 1.95 * Math.cos(a0), sz = MG.z + 1.95 * Math.sin(a0);
  if (k <= 0) { mgRider(dad, -PI / 2 - MGR.rotation.y, { f: 'laugh' }); } else { const ex = MG.x + 5.9, ez = MG.z + 3.85, x = lerp(sx, ex, eo(k)), z = lerp(sz, ez, eo(k)), y = lerp(3.3, 0.86, k) + sin(k * PI) * 1.6;
    Fl(dad, x, k < 1 ? y : 0.86, z, -PI / 2 * eo(k), lerp(-0.4, -PI / 2, k), 0); face(dad, 'laugh'); dad.aR.sh.rotation.set(-2.6, 0, 0.5); dad.aL.sh.rotation.set(-2.6, 0, -0.5); dad.lR.sh.rotation.x = 0.3 * sin(t * 9); dad.lL.sh.rotation.x = -0.3 * sin(t * 9); }
  still([121.4, 6.8, -3.2, 129.0, 2.2, -13.8, 56]); }, 'spinning');
S(23, (t, d) => { parkAll(_T, { dad: false }); const ex = MG.x + 5.9, ez = MG.z + 3.85, up = ramp(t, 0.15, 0.45), run = clamp((t - 0.6) / 0.6), hop = clamp((t - 1.2) / 0.4);
  if (t < 0.6) { Fl(dad, ex, 0.86 + 1.74 * sin(up * PI / 2) + 0.4 * sin(up * PI), ez, -PI / 2 * (1 - up), -PI / 2, 0); face(dad, 'laugh'); }
  else if (run < 1) { A(dad, lerp(ex, MG.x + 5.0, run), ez, -PI / 2, 0.1); runP(dad, _T); face(dad, 'laugh'); }
  else if (hop < 1) { const aL = -PI / 2 - (_T - t + 1.6) * MGW, tx = MG.x + 1.95 * Math.cos(aL), tz = MG.z + 1.95 * Math.sin(aL); const x = lerp(MG.x + 5.0, tx, hop), y = 2.75 + 0.6 * hop + sin(hop * PI) * 1.2; Fl(dad, x, y, lerp(ez, tz, hop), 0, -PI / 2, 0); sitP(dad, 0.6 * sin(hop * PI)); dad.lR.sh.rotation.x = dad.lL.sh.rotation.x = -0.6 * sin(hop * PI); face(dad, 'laugh'); }
  else mgRider(dad, -PI / 2 - MGR.rotation.y, { f: 'laugh', wave: true });
  still([121.4, 6.8, -3.2, 129.0, 2.2, -13.8, 56]); }, 'then');
// 24 And Mom was on the big swing, going higher than she ever lets me go.
S(24, (t, d) => { parkAll(_T, { dad: 'on' }); push([136.0, 9.0, -18.0, 120.0, 5.2, -31.0, 52], [135.0, 8.6, -19.0, 120.0, 5.2, -31.0, 52], t, d); });
S(24, (t, d) => { parkAll(_T); still([111.6, 3.6, -17.4, 118.4, 6.2, -29.0, 50]); }, 'higher');
// 25 (Mom) Look! No hands!
S(25, (t, d) => { parkAll(_T, { momUp: ramp(t, 0.05, 0.35), momF: 'laugh' }); still([112.4, 5.6, -20.0, 118.4, 5.4, -31.0, 48]); });
// 26 She tells me to hold on with both hands. Every single time.
S(26, (t, d) => { parkAll(_T, { momUp: 1 }); miloHides('flat'); still([107.4, 4.6, -15.6, 102.3, 3.6, -10.6, 38]); });
S(26, (t, d) => { parkAll(_T, { momUp: 1 }); still([112.4, 5.6, -20.0, 118.4, 5.4, -31.0, 48]); }, 'every');
// 27 Nobody said be careful. Nobody said it's getting late. Nobody said five more minutes, and then we go home.
S(27, (t, d) => { parkAll(_T, { momUp: 1 }); still([104.2, 9.6, -11.4, 113.6, 2.4, -19.4, 54]); });
S(27, (t, d) => { parkAll(_T, { momUp: 1, dad: 'on' }); still([120.0, 8.4, -3.4, 126.5, 2.6, -15.6, 56]); }, 'nobody', 1);
S(27, (t, d) => { parkAll(_T, { momUp: 1 }); miloHides('flat'); push([96.0, 16.0, 2.0, 117.0, 3.0, -22.0, 50], [97.0, 15.0, 0.6, 117.0, 3.0, -22.0, 50], t, d); }, 'nobody', 2);
// 28 So that's why they never fight bedtime. For them, bedtime is when the day starts.
S(28, (t, d) => { parkAll(_T, { momUp: 0 }); miloHides('happy'); push([107.6, 4.6, -15.8, 102.3, 3.6, -10.6, 38], [107.0, 4.5, -15.2, 102.3, 3.6, -10.6, 38], t, d); });
S(28, (t, d) => { parkAll(_T); push([140.0, 18.0, -2.0, 117.0, 2.0, -22.0, 50], [139.0, 18.5, -1.0, 117.0, 2.0, -22.0, 50], t, d); }, 'bedtime', 1);
// 29 I wasn't mad. I just watched from my bush. I'd never seen Mom laugh like that.
S(29, (t, d) => { parkAll(_T); miloHides('happy'); still([97.0, 13.5, -6.0, 118.0, 3.0, -26.0, 50]); });
S(29, (t, d) => { parkAll(_T, { momF: 'laugh' }); const c = swingPt(0, 0.4, -SW.L + 3.6, 7.6), h = swingPt(0, 0, -SW.L + 3.3, 0); cam([c.x, c.y, c.z, h.x, h.y, h.z, 42]); }, 'never');   // the camera rides along with the swing
// 30 I was just about to sneak home, when somebody at the top of the slide looked right at me.
const PELLTOP = [SL.x, SL.z + 0.2];
S(30, (t, d) => { parkAll(_T); const k = ramp(t, 0.6, 0.6); miloHides('happy', 1 - 0.4 * k); milo.neck.rotation.y = -0.45 + 1.0 * k; still([107.6, 4.8, -15.4, 102.45, 3.0, -9.9, 46]); });
S(30, (t, d) => { parkAll(_T, { pell: true }); standC(walker, PELLTOP[0], PELLTOP[1], -0.12, 'flat', SL.top); WK.straw.visible = false; WK.cap.visible = true; still([101.4, 4.6, -9.6, 104.4, 10.4, -28.4, 40]); }, 'somebody');
// 31 Mister Pell. In a nightcap.
S(31, (t, d) => { parkAll(_T, { pell: true }); standC(walker, PELLTOP[0], PELLTOP[1], -0.12, 'flat', SL.top); WK.straw.visible = false; WK.cap.visible = true; const h = headP(walker);
  push([h.x - 1.6, h.y - 1.8, h.z + 9.6, h.x, h.y - 0.4, h.z, 40], [h.x - 1.4, h.y - 1.6, h.z + 8.6, h.x, h.y - 0.4, h.z, 40], t, d); });
S(31, (t, d) => { parkAll(_T, { pell: true }); standC(walker, PELLTOP[0], PELLTOP[1], -0.12, 'flat', SL.top); WK.straw.visible = false; WK.cap.visible = true; cu(walker, t, d, { dist: 7.0, yaw: 0.35, up: 0.1, ty: 0.3, fov: 38, push: 0.4 }); }, 'nightcap');
// 32 (Pell) You saw nothing.
S(32, (t, d) => { parkAll(_T, { pell: true }); standC(walker, PELLTOP[0], PELLTOP[1], -0.12, 'flat', SL.top); WK.straw.visible = false; WK.cap.visible = true; pointP(walker, -1.25); cu(walker, t, d, { dist: 7.6, yaw: -0.3, up: 0.0, ty: 0.0, fov: 40, push: 0.5 }); });
// 33 Then he put both hands in the air, and whooshed all the way down.
function pellSlides(s, up = 1, f = 'laugh') { const P = chutePt(Math.max(0.06, s)), ang = SLANG * clamp((0.97 - s) / 0.3); Fl(walker, P.x, P.y + 1.16, P.z, 0, 0, 0); sitP(walker, 0); walker.lR.sh.rotation.x = walker.lL.sh.rotation.x = -1.5 + ang * 0.9; walker.body.rotation.x = -0.12;
  walker.aR.sh.rotation.x = walker.aL.sh.rotation.x = -0.7; armsUpP(walker, up); face(walker, f); WK.straw.visible = false; WK.cap.visible = true; return walker; }
S(33, (t, d) => { parkAll(_T, { pell: true }); pellSlides(0, ramp(t, 0.3, 0.4), 'happy'); miloHides('shock'); still([98.6, 7.6, -14.0, 104.4, 8.0, -27.4, 46]); });
S(33, (t, d) => { parkAll(_T, { pell: true }); const s = Math.min(1.12, 1.12 * clamp(t / 1.3) ** 1.7); pellSlides(s, 1, 'laugh'); miloHides('happy', 0.7); push([103.4, 3.8, -11.6, 104.5, 5.4, -24.0, 52], [103.4, 3.4, -11.2, 104.5, 4.0, -20.0, 52], t, d); }, 'whooshed');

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
// sets built far down the x axis (Mom's room) never show on the town's horizon, and the town never shows behind them
let FARSET = null, TOWNSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; TOWNSET = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), ...SOFT, ...DYNP, GREY, WK.handStraw]);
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
