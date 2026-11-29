// ====================== YOU MUST ANSWER THE OWL: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo(clamp((t - t0) / d));
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(clamp(t / d)) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(clamp(t / d))));
const md = (name) => mood(name);
const FY = 0.04, ROAD = 0.12, WALK = 0.3, PORCH = 1.2;
const blinkF = (c, t, base, ph = 0) => face(c, ((t + ph) % 3.1) < 0.12 ? 'blink' : base);
const clamp01 = (k) => Math.min(1, Math.max(0, k));
const shake = (a = 0.06) => [sin(_T * 53) * a, sin(_T * 41 + 1) * a, 0];
const addv = (v, d) => [v[0] + d[0], v[1] + d[1], v[2] + d[2], v[3], v[4], v[5], v[6]];

// ---------- the bedroom (night) ----------
function night() { md('bed'); bedLight.intensity = 46; fillLight.intensity = 22; }
function dark() { md('bed'); bedLight.intensity = 0; fillLight.intensity = 26; }
const OB = [801, 5.15, 386.3], OBS = 0.9;                                 // the owl on our windowsill, facing into the room
const owlB = (o = {}) => owl(OB[0] + (o.dx ?? 0), OB[1], OB[2], o.ry ?? 0, { sc: OBS, ...o });
const BODY_Y = BR.top + 0.56;
function lies(c, nm, f = 'sleep', o = {}) { Fl(c, BEDS[nm], BODY_Y, 392.75, -PI / 2, 0, 0); face(c, f); blanket(nm, o.from ?? 392.05, o.h ?? 0.95); return c; }
function sitsUp(c, nm, f = 'flat', o = {}) { Fl(c, BEDS[nm] + (o.dx ?? 0), BR.top + 1.03, o.z ?? 390.75, 0, o.yaw ?? 0, 0); sitP(c, 0); face(c, f); blanket(nm, o.from ?? 391.35, 1.35); return c; }
const mochiUp = (f = 'cat') => { Fl(mochi, 797.0, 3.23, 391.5, 0, PI / 2, 0); sitP(mochi, 1.5); face(mochi, f); blanket('mochi', 392.8, 1.0); mochi.neck.rotation.y = 0.45; return mochi; };
const TWO = [808.5, 7.5, 396.5, 800.7, 5.6, 390.3, 62], TWO2 = [808.2, 7.4, 396.1, 800.7, 5.6, 390.3, 62];
// Milo under the blanket: a lump with the blanket pulled over his head
function miloHides(t = 0) { lies(milo, 'milo', 'sleep', { from: 389.0, h: 1.95 }); BLANKET.milo.scale.y *= 1 + 0.02 * sin(t * 3); }
// camera: the window seen from inside (looking out at the owl), and the whole room from the front
const owlIn = (t, d, a = [801.4, 7.3, 392.5, 801, 7.5, 386.4, 30], b = [801.3, 7.35, 391.6, 801, 7.55, 386.4, 30]) => push(a, b, t, d);
const roomWide = (t, d, a = [811.5, 12.8, 402.8, 799.5, 2.4, 391, 56], b = [811.2, 12.6, 402.2, 799.5, 2.4, 391, 56]) => push(a, b, t, d);
const OWL_IN = [OB[0] + 6, OB[1] + 3, OB[2] - 4];                         // where it flies in from / off to (outside, to the right)
function owlArrive(t, tl, o = {}) { if (t < tl) owlFly(OWL_IN, [OB[0] + (o.dx ?? 0), OB[1], OB[2]], t / tl, t, { sc: OBS, arc: 1.2, ry: -1.2 + 1.2 * clamp01(t / tl) });
  else owlB({ ruffle: Math.max(0, 1 - (t - tl) / 0.5), ...o }); }
function owlLeave(t, tl, o = {}) { if (t < tl) owlB(o); else owlFly([OB[0], OB[1], OB[2]], OWL_IN, (t - tl) / 0.9, t, { sc: OBS, arc: 0.8 }); }

// ---------- the neighbours' windows ----------
const OWX = (X) => X + 0.95;                                              // the owl's spot on the sill (right half), the answerer stands left of it
function owlW(X, o = {}) { return owl(OWX(X) + (o.dx ?? 0), WS.sill, 0.55, o.ry ?? PI, { sc: 0.85, ...o }); }
function answer(c, X, f = 'smile') { A(c, X - 0.75, -2.3, 0.12, 0.3); face(c, f); return c; }
// outside, three-quarter: the owl's back-right and the face in the window
const winOut = (X, t, d, o = {}) => push([X - 5.5, 5.6, 13, X + 0.1, 4.8, -1.0, o.fov ?? 46], [X - 5.1, 5.6, 12, X + 0.1, 4.8, -1.0, o.fov ?? 46], t, d);
// close on the answerer through the window, the owl's head at the frame's edge
const winCU = (X, t, d) => push([X - 2.2, 5.15, 5.0, X - 0.55, 4.85, -2.3, 30], [X - 2.0, 5.15, 4.4, X - 0.55, 4.85, -2.3, 30], t, d);
// inside the room looking out at the owl on the sill
const winIn = (X, t, d, o = {}) => push([OWX(X) - 0.4, 5.1, -5.4, OWX(X), 5.5, 0.5, o.fov ?? 32], [OWX(X) - 0.35, 5.15, -4.6, OWX(X), 5.5, 0.5, o.fov ?? 32], t, d);
const WSN = () => { md('night'); wsOn(1); };
function owlWArrive(X, t, tl, o = {}) { if (t < tl) owlFly([OWX(X) + 4.5, WS.sill + 3, 4.5], [OWX(X), WS.sill, 0.55], t / tl, t, { sc: 0.85, arc: 1.0, ry: lerp(-1.6, PI, clamp01(t / tl)) }); else owlW(X, { ruffle: Math.max(0, 1 - (t - tl) / 0.5), ...o }); }
function owlWLeave(X, t, tl, o = {}) { if (t < tl) owlW(X, o); else owlFly([OWX(X), WS.sill, 0.55], [OWX(X) + 9, WS.sill + 5, 7], (t - tl) / 1.0, t, { sc: 0.85, arc: 0.6 }); }

// ---------- the town at night ----------
const STREET_Z = -12.5;
function owlStreet(t, x0, v = -6, y = 9) { const x = x0 + v * t; return owl(x, y + sin(t * 2.2) * 0.3, STREET_Z, v < 0 ? -PI / 2 : PI / 2, { fly: 1, t, sc: 0.8, lean: 0.4 }); }
function townLights(on) { WIN.emissiveIntensity = on ? 1.6 : 0.12; if (!on) { WIN.color.set('#33435e'); WIN.emissive.set('#0a0f1c'); } }

// ======================================================================= THE SHOTS
// 0 In this town, you must answer the owl when it asks who.
S(0, (t, d) => { md('night'); const x = -37 - 5 * t; owl(x, 13 + sin(t * 2) * 0.4, -16, -PI / 2, { fly: 1, t, sc: 0.8, lean: 0.4 }); push([-38, 3.2, 18, -46, 11, -26, 52], [-37, 3.4, 16.5, -46, 11.5, -26, 52], t, d); });
S(0, (t, d, wt) => { WSN(); const tw = wt('who'); owlW(WS.first, { look: lerp(0, -2.3, sm(clamp01((t - tw + 0.4) / 0.5))), stern: 0.6 });
  push([WS.first + 5.2, 2.2, 6.5, OWX(WS.first), 5.2, 0.4, 40], [WS.first + 4.9, 2.3, 5.9, OWX(WS.first), 5.25, 0.4, 40], t, d); }, 'owl');
// 1 Every night, a big grey owl comes down our street. It lands on every windowsill, one by one, and it asks.
S(1, (t, d) => { md('night'); owlStreet(t, -6, -5.5, 8.4); push([-58, 2.8, -1, -20, 7.5, -13, 46], [-58, 2.9, -1.5, -26, 7.8, -13, 46], t, d); });
S(1, (t, d) => { WSN(); owlWArrive(WS.first, t, 1.0); push([WS.first + 3.5, 6.5, 15, WS.first + 0.4, 5.2, 0, 50], [WS.first + 3.3, 6.4, 14, WS.first + 0.4, 5.2, 0, 50], t, d); }, 'lands');
S(1, (t, d) => { WSN(); owlW(WS.first, { look: 0.15 * sin(t * 1.5) }); push([WS.first - 6, 9, 14, WS.first + 0.5, 4.5, 0, 46], [WS.first - 5.7, 8.8, 13.3, WS.first + 0.5, 4.5, 0, 46], t, d); }, 'one');
// 2 Who?
S(2, (t, d) => { WSN(); owlW(WS.first, { stern: 0.5, lid: 0 }); winIn(WS.first, t, d); });
// 3 And whoever is inside has to say their name. Out loud. Then it moves on to the next house.
const talks = (c, t, base = 'smile', mouth = 'talk') => face(c, (t % 0.42) < 0.21 ? mouth : base);
S(3, (t, d) => { WSN(); owlW(WS.first); answer(t2, WS.first, 'smile'); talks(t2, t); winOut(WS.first, t, d); });
S(3, (t, d, wt) => { WSN(); owlWLeave(WS.first, t, wt('next') - 0.25); answer(t2, WS.first, 'happy'); const k = ramp(t, wt('next'), 0.3); t2.aR.sh.rotation.set(-2.5 * k, 0, 0.25 * k); t2.aR.el.rotation.x = -0.3 * k + 0.25 * sin(t * 9) * k;
  push([WS.first - 1.0, 5.6, 11.5, WS.first + 0.8, 5.6, -1, 46], [WS.first - 0.8, 5.7, 10.8, WS.first + 1.6, 5.8, -1, 46], t, d); }, 'Then');
// 103 It has done this every night for a hundred years. Grandma says it just likes to know who's who.
S(103, (t, d) => { md('night'); owlStreet(t, 4, -4.5, 15); push([-14, 2.6, 22, -6, 14, -14, 48], [-14.5, 2.7, 21, -8, 14.5, -14, 48], t, d); });
S(103, (t, d) => { WSN(); answer(gran, WS.gran, 'granny'); gran.neck.rotation.set(-0.12, -0.25, 0.06 * sin(t * 1.4)); push([WS.gran - 2.4, 5.0, 6.4, WS.gran - 0.6, 4.9, -2.3, 32], [WS.gran - 2.2, 5.0, 5.6, WS.gran - 0.6, 4.9, -2.3, 32], t, d); }, 'Grandma');
// 4 The mailman answers in his nightcap.
S(4, (t, d) => { WSN(); owlW(WS.mail); answer(mail, WS.mail, 'stache'); nightcap(true); winOut(WS.mail, t, d); });
// 5 It's me. The mailman. Same as yesterday.
S(5, (t, d) => { WSN(); owlW(WS.mail, { look: 0.15 }); answer(mail, WS.mail, 'stache'); nightcap(true); winCU(WS.mail, t, d); });
// 6 Mister Pell answers without opening his eyes.
S(6, (t, d) => { WSN(); owlW(WS.pell); answer(walker, WS.pell, 'sleep'); WK.straw.visible = false; walker.neck.rotation.z = 0.08 * sin(t * 1.2); winOut(WS.pell, t, d); });
// 7 Pell. Goodnight.
S(7, (t, d) => { WSN(); owlW(WS.pell, { tilt: 0.25 }); answer(walker, WS.pell, 'sleep'); WK.straw.visible = false; walker.neck.rotation.z = 0.1; winCU(WS.pell, t, d); });
// 8 Grandma tells it her whole name, every part of it.
S(8, (t, d) => { WSN(); owlW(WS.gran); answer(gran, WS.gran, 'granny'); winOut(WS.gran, t, d); });
// 9 Rosemary Louise Abigail Plum. Lovely evening, dear.
S(9, (t, d) => { WSN(); owlW(WS.gran); answer(gran, WS.gran, 'granny'); winCU(WS.gran, t, d); });
S(9, (t, d) => { WSN(); owlW(WS.gran, { nod: 0.35 * pulse(t, 0.3, 0.8) }); answer(gran, WS.gran, 'granny'); push([WS.gran - 4.2, 5.4, 7.5, WS.gran + 0.1, 5.0, -1.2, 40], [WS.gran - 3.9, 5.4, 6.9, WS.gran + 0.1, 5.0, -1.2, 40], t, d); }, 'Lovely');
// 10 Nobody knows what happens if you don't answer. Nobody has ever tried.
S(10, (t, d) => { WSN(); owlW(WS.mail, { stern: 1, look: 0.04 * sin(t) }); push([OWX(WS.mail) - 0.4, 5.1, -6.0, OWX(WS.mail), 5.5, 0.5, 34], [OWX(WS.mail) - 0.35, 5.2, -4.0, OWX(WS.mail), 5.55, 0.5, 30], t, d); });
S(10, (t, d) => { md('night'); owlStreet(t, -36, 3.5, 17); push([-30, 30, 30, -38, 6, -24, 50], [-30, 29, 28.5, -38, 6, -24, 50], t, d); }, 'Nobody', 1);
// 11 Until Thursday. It was the owl's fourth visit that week, and I was so tired. So I pulled the blanket over my head, and I pretended to be asleep.
S(11, (t, d) => { night(); lies(mochi, 'mochi', 'sleep'); lies(milo, 'milo', 'sleep'); owlArrive(t, 1.2); roomWide(t, d); });
S(11, (t, d) => { night(); sitsUp(milo, 'milo', 'tired'); milo.neck.rotation.set(0.15, -0.35, 0); owlB(); push([806.2, 6.2, 398.4, 806.6, 5.2, 390.8, 36], [806.25, 6.1, 397.6, 806.6, 5.2, 390.8, 36], t, d); }, 'tired');
S(11, (t, d, wt) => { night(); owlB(); const k = sm(clamp01((t - 0.2) / 0.9)); if (k < 0.5) { sitsUp(milo, 'milo', 'tired'); milo.aR.sh.rotation.set(-1.2 * k * 2, 0, 0.2); milo.aL.sh.rotation.set(-1.2 * k * 2, 0, -0.2); }
  else { lies(milo, 'milo', 'sleep', { from: lerp(392.05, 389.0, (k - 0.5) * 2), h: lerp(1.5, 1.95, (k - 0.5) * 2) }); } push([810.5, 8.2, 398.5, 806.3, 3.4, 390.2, 44], [810.3, 8.1, 398.0, 806.3, 3.4, 390.2, 44], t, d); }, 'pulled');
S(11, (t, d) => { night(); owlB({ look: 0.3 }); miloHides(t); lies(mochi, 'mochi', 'sleep'); push([803.5, 9.5, 400.5, 803.5, 4.5, 389.2, 52], [803.5, 9.4, 400.0, 803.5, 4.5, 389.2, 52], t, d); }, 'pretended');
// 12 Who?
S(12, (t, d) => { night(); miloHides(t); owlB({ stern: 0.5, lid: 0 }); owlIn(t, d); });
// 13 I didn't move.
S(13, (t, d) => { night(); miloHides(t); lies(mochi, 'mochi', 'sleep'); owlB(); still([806.8, 4.8, 399, 805.0, 4.4, 389, 46]); });
// 14 Who?
S(14, (t, d) => { night(); miloHides(t); owlB({ stern: 1, crane: 0.18, lean: 0.08, lid: 0 }); owlIn(t, d, [801.35, 7.45, 391.6, 801, 7.6, 386.4, 30], [801.3, 7.45, 391.2, 801, 7.6, 386.4, 30]); });
// 15 It didn't move either. It just sat on our windowsill, and every time, it got louder.
S(15, (t, d) => { night(); miloHides(t); lies(mochi, 'mochi', 'sleep'); owlB({ stern: 0.8, still: true, lid: 0 }); push([806.5, 8.2, 399, 802, 4.6, 389, 52], [806.3, 8.1, 398.4, 802, 4.6, 389, 52], t, d); });
S(15, (t, d) => { night(); miloHides(t); const k = ramp(t, 0.2, 0.3); if (k < 0.5) lies(mochi, 'mochi', 'sleep'); else { sitsUp(mochi, 'mochi', 'shock'); mochi.neck.rotation.y = 0.5; } owlB({ stern: 1, lid: 0 }); push([792.2, 7.4, 399.6, 797.4, 4.8, 389.6, 48], [792.4, 7.3, 399.0, 797.4, 4.8, 389.6, 48], t, d); }, 'louder');
// 16 WHO?
S(16, (t, d) => { night(); miloHides(t); owlB({ stern: 1, crane: 0.2, lean: 0.1, puff: 1.12, lid: 0, eyes: 1.12 }); cam(addv([801.25, 7.55, 391.0, 801, 7.65, 386.4, 30], shake(0.05 * clamp01(1 - t / d)))); });
// 17 By midnight, the whole house was awake.
S(17, (t, d) => { night(); clockAt(t < 0.45 ? '11:58' : '12:00'); still([799.6, 4.2, BR.z0 + 7.8, 800.0, 2.75, BR.z0 + 1.9, 24]); });
S(17, (t, d) => { night(); miloHides(t); sitsUp(mochi, 'mochi', 'shock'); mochi.neck.rotation.y = 0.4; A(mom, 802.5, 394.5, 2.32, 0); face(mom, 'flat'); owlB({ stern: 1 }); roomWide(t, d); }, 'whole');
// 18 Milo. Just tell it your name.
S(18, (t, d) => { night(); miloHides(t); A(mom, 802.5, 394.5, 2.32, 0); face(mom, 'flat'); mom.aR.sh.rotation.set(-1.0, 0, 0.1); mom.aR.el.rotation.x = -0.3; cu(mom, t, d, { dist: 8.0, yaw: -0.2, push: 0.4 }); });
// 19 Mochi put her pillow over her head. Grandma came in wearing earmuffs, and went straight back out.
S(19, (t, d) => { night(); miloHides(t); lies(mochi, 'mochi', 'shock'); const k = sm(clamp01((t - 0.2) / 0.7)); const p = PILLOW.mochi; p.position.set(BEDS.mochi, lerp(BR.top + 0.18, BR.top + 1.75, k), lerp(BR.z0 + 1.55, 390.25, k)); p.rotation.x = 0.1 * k;
  owlB(); push([797.8, 8.6, 396.4, 795.2, 2.8, 390.0, 40], [797.6, 8.4, 395.8, 795.2, 2.8, 390.0, 40], t, d); });
const pillowOn = () => { const p = PILLOW.mochi; p.position.set(BEDS.mochi, BR.top + 1.75, 390.25); p.rotation.x = 0.1; };
S(19, (t, d, wt) => { night(); miloHides(t); lies(mochi, 'mochi', 'shock'); pillowOn(); owlB({ stern: 1 }); MUFFS.visible = true; const tb = wt('back') - 0.4, u = clamp01(t / tb), v = clamp01((t - tb - 0.35) / 0.9);
  if (t < tb) { A(gran, lerp(792.5, 797.5, sm(u)), lerp(401.6, 399.5, sm(u)), 2.1, 0); walkP(gran, t, 5, 0.3 * (1 - sm(clamp01((t - tb + 0.3) / 0.3)))); }
  else if (t < tb + 0.35) { A(gran, 797.5, 399.5, lerp(2.1, -1.0, sm((t - tb) / 0.35)), 0); }
  else { A(gran, lerp(797.5, 792.3, sm(v)), lerp(399.5, 401.6, sm(v)), -1.0, 0); walkP(gran, t, 5, 0.3); }
  face(gran, 'grannysleep'); push([806, 8.5, 393, 797, 4, 400, 50], [806, 8.4, 393.4, 797, 4, 400, 50], t, d); }, 'Grandma');
// 20 At three in the morning, I gave up.
S(20, (t, d) => { night(); clockAt('3:00'); still([799.6, 4.2, BR.z0 + 7.8, 800.0, 2.75, BR.z0 + 1.9, 24]); });
S(20, (t, d) => { night(); const k = ramp(t, 0.1, 0.4); if (k < 0.5) miloHides(t); else sitsUp(milo, 'milo', 'tired'); lies(mochi, 'mochi', 'sleep'); pillowOn(); owlB({ stern: 1 }); push([811.5, 9.6, 400.5, 805.6, 3.4, 391.5, 46], [811.3, 9.5, 400.0, 805.6, 3.4, 391.5, 46], t, d); }, 'gave');
// 21 Milo! It's Milo! Okay?
S(21, (t, d) => { night(); sitsUp(milo, 'milo', 'tired'); milo.neck.rotation.set(0, -0.6, 0); armsUpP(milo, 0.85 + 0.1 * sin(t * 6)); owlB({ stern: 1 }); push([803.2, 6.6, 396.4, 806.4, 5.6, 390.6, 38], [803.4, 6.5, 395.8, 806.4, 5.6, 390.6, 38], t, d); });
// 22 The owl blinked at me, very slowly. Like I was the rude one. Then it flew away.
S(22, (t, d) => { night(); const lid = t < 0.4 ? 0 : t < 1.2 ? sm((t - 0.4) / 0.8) : t < 1.6 ? 1 : 1 - sm(clamp01((t - 1.6) / 0.8)); owlB({ lid, stern: 0.6, look: -0.15, still: true }); owlIn(t, d, [801.2, 7.5, 393.0, 801, 7.6, 386.4, 30], [801.2, 7.5, 392.4, 801, 7.6, 386.4, 30]); });
S(22, (t, d) => { night(); owlB({ tilt: 0.35 * ramp(t, 0.1, 0.5), stern: 0.2, look: -0.15, lid: 0 }); owlIn(t, d, [801.2, 7.5, 392.4, 801, 7.6, 386.4, 30], [801.2, 7.5, 392.1, 801, 7.6, 386.4, 30]); }, 'Like');
S(22, (t, d) => { night(); sitsUp(milo, 'milo', 'tired'); lies(mochi, 'mochi', 'sleep'); pillowOn(); owlLeave(t, 0.25, { look: -0.3 }); roomWide(t, d); }, 'flew');
// 23 At school the next day, I fell asleep at recess. Standing up.
const YX = 114, YZ = -17;
function recess(t, f = 'sleep') { A(milo, YX, YZ, 0.1, 0.12); face(milo, f); milo.body.rotation.z = 0.05 * sin(t * 1.3); milo.neck.rotation.x = 0.35; milo.aR.sh.rotation.z = 0.05; milo.aL.sh.rotation.z = -0.05;
  A(dash, YX - 3.4, YZ + 2.6, 0.95, 0.12); A(zara, YX + 3.3, YZ + 2.4, -0.9, 0.12); }
S(23, (t, d) => { md('day'); recess(t); face(dash, 'shock'); face(zara, 'flat'); push([YX - 2, 7.5, YZ + 18, YX, 3.6, YZ - 1, 50], [YX - 1.8, 7.4, YZ + 17, YX, 3.6, YZ - 1, 50], t, d); });
S(23, (t, d) => { md('day'); recess(t); face(dash, 'shock'); face(zara, 'flat'); cu(milo, t, d, { dist: 7.2, yaw: 0.1, push: 0.6 }); }, 'Standing');
// 24 You ignored the owl? Dude. Nobody ignores the owl.
S(24, (t, d) => { md('day'); recess(t); face(dash, 'shock'); face(zara, 'flat'); cu(dash, t, d, { dist: 7.4, yaw: 0.25, push: 0.4 }); });
// 25 It asks the same question every single night. That's its whole job.
S(25, (t, d) => { md('day'); recess(t); face(dash, 'flat'); face(zara, 'flat'); cu(zara, t, d, { dist: 7.4, yaw: -0.25, push: 0.4 }); });
// 26 Mochi didn't say anything. She just sat on the bench out front and thought about it, all day long, with her thinking face on.
const BX = -40, BZ = -9.4;
function benchSit(c, f = 'catthink', dx = 0) { Fl(c, BX + dx, 1.625 + 1.0, BZ + 0.05, 0, 0, 0); sitP(c, 1.2); if (c.body.userData.tail) c.body.userData.tail.visible = false; face(c, f); c.aR.sh.rotation.set(-0.5, 0, 0.12); c.aL.sh.rotation.set(-0.5, 0, -0.12); c.aR.el.rotation.x = c.aL.el.rotation.x = -0.4; return c; }
S(26, (t, d) => { md('day'); benchSit(mochi, 'catthink'); mochi.neck.rotation.set(-0.15, 0.25 * sin(t * 0.8), 0.1); push([BX + 5.5, 4.6, BZ + 11.5, BX, 3.4, BZ, 44], [BX + 5.2, 4.6, BZ + 10.6, BX, 3.4, BZ, 44], t, d); });
S(26, (t, d) => { md(t < d * 0.5 ? 'day' : 'dusk'); benchSit(mochi, 'catthink'); mochi.neck.rotation.set(-0.15, -0.2, 0.1); push([BX - 9, 4.2, BZ + 15, BX, 3.6, BZ - 1, 50], [BX - 8.6, 4.2, BZ + 14.4, BX, 3.6, BZ - 1, 50], t, d); }, 'all');
S(26, (t, d) => { md('dusk'); benchSit(mochi, 'catthink'); mochi.neck.rotation.set(-0.2, 0.1, 0.12); cu(mochi, t, d, { dist: 6.8, yaw: 0.1, push: 0.5 }); }, 'thinking');
// 27 That night, when the owl landed on our windowsill, Mochi was already sitting up in bed, waiting.
S(27, (t, d, wt) => { night(); lies(milo, 'milo', 'tired'); mochiUp('cat'); owlArrive(t, Math.max(0.6, wt('windowsill'))); push([801, 7.6, 401.6, 801, 6.2, 387, 46], [801, 7.5, 400.8, 801, 6.2, 387, 46], t, d); });
S(27, (t, d) => { night(); lies(milo, 'milo', 'tired'); mochiUp('cat'); owlB(); push([804, 6.6, 399, 797.6, 5.0, 391, 48], [803.8, 6.5, 398.5, 797.6, 5.0, 391, 48], t, d); }, 'Mochi');
// 28 Who?
S(28, (t, d) => { night(); mochiUp('cat'); owlB({ stern: 0.5, lid: 0 }); owlIn(t, d); });
// 29 Mochi.
const mochiCU = (t, d) => cu(mochi, t, d, { dist: 6.5, yaw: 0.2, push: 0.4 });
S(29, (t, d) => { night(); mochiUp('cat'); owlB(); mochiCU(t, d); });
// 30 Who are you?
S(30, (t, d) => { night(); mochiUp('happy'); mochi.neck.rotation.z = -0.25 * ramp(t, 0.1, 0.4); owlB(); mochiCU(t, d); });
// 31 The owl froze. Its eyes went huge. Its feathers puffed out like a pillow.
S(31, (t, d, wt) => { night(); mochiUp('happy'); const te = wt('eyes'), tf = wt('feathers'); owlB({ still: true, lid: 0, eyes: 1 + 0.55 * ramp(t, te + 0.1, 0.25), puff: 1 + 0.3 * ramp(t, tf + 0.1, 0.3), stern: -0.6 * ramp(t, te, 0.3) });
  owlIn(t, d, [801.25, 7.5, 392.4, 801, 7.7, 386.4, 32], [801.25, 7.55, 391.6, 801, 7.75, 386.4, 32]); });
// 32 Nobody had ever asked it before.
S(32, (t, d) => { night(); mochiUp('happy'); sitsUp(milo, 'milo', 'shock'); milo.neck.rotation.y = -0.5; owlB({ lid: 0, eyes: 1.55, puff: 1.3, stern: -0.6, look: 0.6 * sin(t * 5) * clamp01(t / 0.5), ruffle: 0.6 }); push(TWO, TWO2, t, d); });
// 33 It opened its beak. It closed its beak. Then it flapped off so fast, it left a feather behind.
S(33, (t, d) => { night(); mochiUp('happy'); owlB({ lid: 0, eyes: 1.55, puff: 1.3, stern: -0.6, beak: ramp(t, 0.25, 0.3) }); owlIn(t, d, [801.2, 7.6, 392.6, 801, 7.75, 386.4, 30], [801.2, 7.6, 392.3, 801, 7.75, 386.4, 30]); });
S(33, (t, d) => { night(); mochiUp('happy'); owlB({ lid: 0, eyes: 1.55, puff: 1.3, stern: -0.6, beak: 1 - ramp(t, 0.15, 0.2) }); owlIn(t, d, [801.2, 7.6, 392.3, 801, 7.75, 386.4, 30], [801.2, 7.6, 392.1, 801, 7.75, 386.4, 30]); }, 'closed');
const FEATH_SILL = [801.5, OB[1] + 0.02, 387.0];
function featherFall(t0, t) { const u = clamp01((t - t0) / 1.4); FEATHER.visible = t > t0; FEATHER.position.set(FEATH_SILL[0] + sin(u * 9) * 0.35 * (1 - u), lerp(OB[1] + 2.6, FEATH_SILL[1] + 0.03, sm(u)), FEATH_SILL[2]); FEATHER.rotation.set(lerp(0.3, -PI / 2, sm(u)), 0.4, sin(u * 9) * 0.6 * (1 - u)); }
S(33, (t, d) => { night(); mochiUp('shock'); if (t < 0.15) owlB({ lid: 0, eyes: 1.5, puff: 1.25 }); else owlFly([OB[0], OB[1], OB[2]], [OB[0] - 7, OB[1] + 4, OB[2] - 5], (t - 0.15) / 0.6, t, { sc: OBS, arc: 0.5 }); featherFall(0.2, t);
  push([801, 8.6, 399.8, 800.4, 5.6, 387.6, 50], [801, 8.5, 399.2, 800.4, 5.6, 387.6, 50], t, d); }, 'flapped');
S(33, (t, d) => { night(); featherFall(-2, t); still([802.6, 6.4, 389.6, 801.4, 5.2, 387.0, 32]); }, 'feather');
// 34 For three nights, it didn't come back. No who. Nothing. The whole town slept like babies, and nobody liked it.
S(34, (t, d) => { night(); featherFall(-2, t); lies(mochi, 'mochi', 'sleep'); lies(milo, 'milo', 'sleep'); push([801, 8.0, 398.5, 801, 7.6, 386, 40], [801, 8.0, 397.6, 801, 7.6, 386, 40], t, d); });
S(34, (t, d) => { md('night'); townLights(false); push([-30, 30, 30, -38, 6, -24, 50], [-30, 29, 28.5, -38, 6, -24, 50], t, d); }, 'whole');
S(34, (t, d) => { night(); featherFall(-2, t); lies(mochi, 'mochi', 'sleep'); Fl(milo, BEDS.milo, BODY_Y, 392.75, -PI / 2, 0, 0); face(milo, 'flat'); blanket('milo', 392.05, 1.5); milo.neck.rotation.y = 0.2 * sm(clamp01(t / 0.8));
  push([806.8, 8.5, 398.5, 806.8, 2.8, 390.5, 40], [806.8, 8.3, 397.9, 806.8, 2.8, 390.5, 40], t, d); }, 'nobody');
// 35 Grandma left her window open. Mister Pell left his porch light on. Mochi kept the feather under her pillow.
S(35, (t, d) => { WSN(); answer(gran, WS.gran, 'granny'); gran.neck.rotation.set(-0.2, 0.35, 0); push([WS.gran + 2.0, 4.6, 7.2, WS.gran - 0.4, 5.0, -2.0, 36], [WS.gran + 1.8, 4.6, 6.6, WS.gran - 0.4, 5.0, -2.0, 36], t, d); });
S(35, (t, d) => { md('night'); townLights(false); LAMP.emissiveIntensity = 3.2; PORCHL.intensity = 30; A(walker, -72.4, -17.4, 0.25, PORCH); face(walker, 'sad'); walker.neck.rotation.x = -0.35; push([-68.5, 5.0, -6.5, -72.8, 5.2, -17.6, 40], [-68.7, 5.0, -7.2, -72.8, 5.2, -17.6, 40], t, d); }, 'Pell');
S(35, (t, d) => { night(); lies(mochi, 'mochi', 'sleep'); FEATHER.visible = true; FEATHER.position.set(BEDS.mochi + 1.35, BR.top + 0.46, BR.z0 + 1.7); FEATHER.rotation.set(-PI / 2 + 0.08, 0, -0.9); push([BEDS.mochi + 3.4, 6.0, 393.2, BEDS.mochi + 0.4, 2.6, 389.8, 36], [BEDS.mochi + 3.2, 5.9, 392.8, BEDS.mochi + 0.4, 2.6, 389.8, 36], t, d); }, 'Mochi');
// 36 On the fourth night, there was a tap on our window.
S(36, (t, d) => { dark(); lies(mochi, 'mochi', 'sleep'); lies(milo, 'milo', 'sleep'); roomWide(t, d); });
S(36, (t, d) => { dark(); owlB({ crane: 0.22 * (pulse(t, 0.0, 0.25) + pulse(t, 0.3, 0.25)), lean: 0.1 * (pulse(t, 0.0, 0.25) + pulse(t, 0.3, 0.25)), lid: 0 }); push([803.2, 7.0, 391.2, 801, 7.4, 386.6, 36], [803.0, 7.0, 390.8, 801, 7.4, 386.6, 36], t, d); }, 'tap');
// 37 The owl was back. It shuffled its feet. It cleared its throat.
S(37, (t, d) => { night(); mochiUp('happy'); owlB({ lid: 0 }); push(TWO, TWO2, t, d); });
S(37, (t, d) => { night(); owlB({ lid: 0, step: 1, dx: 0.12 * sin(t * 4.5), look: 0.25 * sin(t * 2.2), tilt: -0.1 }); still([801.3, 6.4, 393.2, 801, 6.5, 386.4, 36]); }, 'shuffled');
S(37, (t, d) => { night(); const k = pulse(t, 0.15, 0.5) + pulse(t, 0.55, 0.4); owlB({ lid: 0, nod: 0.25 * k, puff: 1 + 0.06 * k, stern: 0.2 }); owlIn(t, d); }, 'cleared');
// 38 Steve.
S(38, (t, d) => { night(); owlB({ lid: 0, stern: 0.25 }); owlIn(t, d, [801.25, 7.5, 391.8, 801, 7.6, 386.4, 30], [801.25, 7.5, 391.4, 801, 7.6, 386.4, 30]); });
shots.push({ t: LN[38].end + 0.45, i: 38, fn: (t, d) => { night(); mochiUp('happy'); const k = ramp(t, 0.2, 0.4); mochi.aL.sh.rotation.set(-2.5 * k, 0, -0.3 * k); mochi.aL.el.rotation.x = -0.3 * k + 0.3 * sin(t * 8) * k; owlB({ lid: 0, nod: 0.3 * pulse(t, 0.6, 0.6) });
  push(TWO, TWO2, t, d); } });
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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => walker, mom: () => mom }, MILO_TALKS = new Set([21]), MOUTH = { gran: 'grannyshock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'cattalk', mailman: 'stachetalk' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return;
  let k = 0, open = false, oo = 0; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; oo = Math.max(oo, pulse(t, w.s - 0.03, dur + 0.12)); }
  if (l.spk === 'stick') { if (OWL.g.visible) { OWL.jaw.rotation.x = Math.max(OWL.jaw.rotation.x, 0.75 * oo); OWL.head.rotation.x += 0.12 * oo; } return; }
  const c = SPK[l.spk](); if (!cast.includes(c)) return;
  c.neck.rotation.x -= 0.09 * k; let mf = MOUTH[l.spk]; const vis = (f) => c.faces[f] && c.faces[f].visible;
  if (vis('sleep')) mf = 'sleeptalk'; if (vis('tired')) mf = 'tiredtalk'; if (c === mochi && vis('catsad')) mf = 'catsadtalk'; if (mf && open) face(c, mf); }
// sets built far down the x axis (the bedroom, the neighbours' windows) never show on the town's horizon, and the town never shows behind them
let FARSET = null, TOWNSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; TOWNSET = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), ...SOFT, ...DYNP, OWL.g, FEATHER, WK.handStraw]);
    scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o) || o === sun.target) return; b.setFromObject(o); if (b.isEmpty()) return; if (b.min.x > 250) FARSET.push(o); else if (b.max.x < 240 && b.min.x > -420) TOWNSET.push(o); }); }
  const set = camera.position.x < 230 ? FARSET : camera.position.x > 330 ? TOWNSET : [];
  for (const o of set) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28; nightcap(false); MUFFS.visible = false; wsOn(0); PORCHL.intensity = 0; WK.straw.visible = true;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  donuts.forEach(dn => dn.visible = true);
  oreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull();
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.rain.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
window.__eval = (s) => eval(s);
