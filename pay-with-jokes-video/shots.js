// ====================== YOU PAY WITH JOKES: shots cut on the narration's word timings ======================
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
const ROAD = 0.12, WALK = 0.3, PORCH = 1.2, FC = 0.3, IY = 0;
const face2 = (fx, fz, tx, tz) => Math.atan2(tx - fx, tz - fz);  // the yaw that turns a character at (fx, fz) toward (tx, tz)
const waveP = (c, t, arm = 'aR', k = 1) => { const l = c[arm], s = arm === 'aR' ? 1 : -1; l.sh.rotation.set(0, 0, s * (2.45 + sin(t * 9) * 0.3) * k); l.el.rotation.set(0, 0, s * 0.3 * k); };
// joke-telling hands: both forearms out in front, beating with the words
function tellP(c, t, k = 1, f = 7) { const b = 0.5 + 0.5 * sin(t * f); c.aR.sh.rotation.set((-0.55 - 0.35 * b) * k, 0, 0.18); c.aL.sh.rotation.set((-0.55 - 0.35 * (1 - b)) * k, 0, -0.18); c.aR.el.rotation.x = -0.6 * k; c.aL.el.rotation.x = -0.6 * k; }
// a big laugh: head back, shoulders bouncing
function laughP(c, t, k = 1) { c.neck.rotation.x = -0.32 * k + sin(t * 18) * 0.05 * k; c.body.rotation.x = -0.08 * k; c.air = Math.abs(sin(t * 14)) * 0.12 * k; }
// Mister Pell's hands on the till's two sides (or flat on the counter: flat = 1)
function holdTill(k = 1, flat = 0) { for (const [l, s] of [[t1.aR, 1], [t1.aL, -1]]) { l.sh.rotation.set(lerp(0, -1.05, k), 0, s * lerp(0.09, 0.0, k) * (1 - flat) + s * 0.1 * flat * k); l.el.rotation.set(lerp(0, -0.12, k), 0, 0); } }
const slump = (c, k = 1) => { c.neck.rotation.x = 0.35 * k; c.body.rotation.x = 0.1 * k; c.aR.sh.rotation.z = 0.03; c.aL.sh.rotation.z = -0.03; };
// held props: forearm level, prop standing up out of the fist
const holdUp = (c, arm = 'aR', k = 1) => { const l = c[arm], s = arm === 'aR' ? 1 : -1; l.sh.rotation.set(-0.85 * k, 0, s * 0.1); l.el.rotation.set(-0.72 * k, 0, 0); };
const BAGON = () => { BAG.visible = true; holdUp(dash); }, LOLLYON = () => { LOLLY.visible = true; holdUp(mochi); };

// ---------- places ----------
const DOOR = { x: 35, z: -18.6 };                             // just outside Pell's shop door
const DP = { x: 640.2, z: -0.3 };                             // the customer's spot at the counter
const LINEUP = [[zara, 643.6, 3.6], [milo, 648.4, 3.4], [mail, 645.0, 8.0], [mom, 649.8, 8.4]];
function inShop(o = {}) { md('shop'); A(t1, PELLP.x, PELLP.z, 0, 0.6); face(t1, o.pell || 'flat'); apples(0); if (o.line) LINEUP.forEach(([c, x, z]) => { A(c, x, z, PI, IY); face(c, 'smile'); }); }
const shopOver = (t, d, a = [644.8, 8.6, -9.9, 640.2, 4.4, -0.3, 40], b = [644.7, 8.4, -9.7, 640.2, 4.4, -0.3, 38]) => push(a, b, t, d);   // over Pell's shoulder at the customer
const cuPell = (t, d, o = {}) => cu(t1, t, d, { dist: 7.6, yaw: 0.2, ...o });
const CURB = { m: -21.5, z: -26.5, mo: -16.4, zz: -6.6 };
function onCurb(who = [[milo, CURB.m], [zara, CURB.z]], f = {}) { for (const [c, x] of who) { A(c, x, CURB.zz, 0, ROAD); sitP(c, 0.85); for (const l of [c.lR, c.lL]) l.sh.rotation.x = -1.42; face(c, f[c.o.name] || 'smile'); c.aR.sh.rotation.set(-0.45, 0, 0.22); c.aL.sh.rotation.set(-0.45, 0, -0.22); } SKIRT.scale.z = 0.55; }
const SKIRT = zara.body.children.find(m => { if (!m.isMesh) return false; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const v = g.boundingBox.getSize(new THREE.Vector3()); return Math.abs(v.x - 2.06) < 0.02 && Math.abs(v.z - 1.3) < 0.02; });
const mochiAsleep = (t) => { A(mochi, CURB.mo, CURB.zz, -0.2, ROAD); sitP(mochi, 0.85); for (const l of [mochi.lR, mochi.lL]) l.sh.rotation.x = -1.42; face(mochi, 'sleep'); mochi.neck.rotation.z = 0.28 + sin(t * 1.2) * 0.03; mochi.neck.rotation.x = 0.22; mochi.aR.sh.rotation.set(-0.45, 0, 0.22); mochi.aL.sh.rotation.set(-0.45, 0, -0.22); };
const DSTREET = { x: -24, z: 1.8 };                          // Dash performing in the street in front of the curb
function cuGran(t, d, o = {}) { cu(gran, t, d, { dist: 7.6, yaw: 0.25, ...o }); }
function granKnits(t) { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.78 + sin(t * 10) * 0.05; gran.aL.el.rotation.x = -0.78 - sin(t * 10) * 0.05; face(gran, 'smile'); gran.neck.rotation.x = 0.22; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }

// ---------- Dash's walk to the door, the trip, the spin, the fall ----------
const RY0 = PI + 2.52, FWD = [Math.sin(RY0), Math.cos(RY0)], RGT = [Math.cos(RY0), -Math.sin(RY0)];
const along = (dd, lat = 0) => [DP.x + FWD[0] * dd + RGT[0] * lat, DP.z + FWD[1] * dd + RGT[1] * lat];
const D_TRIP = 4.0;                                           // where his right foot catches the corner of the crate
const P2 = along(6.0, -1.6), FY = -0.785;                     // where he spins and reaches; he falls toward the door (yaw FY)
const LIE = { x: P2[0] + 2.5 * Math.sin(FY), z: P2[1] + 2.5 * Math.cos(FY), y: 0.9 };   // flat on his face
function dashWalk() { const T0 = WT(25, 'turned') - 0.05 + 0.7, T1 = WT(26, 'tripped') - 0.1, el = _T - T0, dd = D_TRIP * clamp(el / (T1 - T0)), [x, z] = along(dd); A(dash, x, z, RY0, IY); if (el > 0) walkP(dash, el, 5, 0.42); face(dash, 'sad'); slump(dash, 0.6); }
function dashTrip(t, ph) { // ph 0..1 trip, 1..2 spin, 2..3 reach, 3..4 fall
  const [x0, z0] = along(D_TRIP); face(dash, 'shock');
  if (ph < 1) { A(dash, x0, z0, RY0, IY); panicP(dash, t); dash.body.rotation.x = 0.4 * sin(ph * PI); dash.lR.sh.rotation.x = -0.25 * sin(ph * PI); dash.lR.el.rotation.x = 0.5 * sin(ph * PI); dash.air = 0.25 * sin(ph * PI); return; }
  if (ph < 2) { const k = sm(ph - 1), x = lerp(x0, P2[0], k), z = lerp(z0, P2[1], k); A(dash, x, z, lerp(RY0, FY + TAU * 2, k), IY); spread(dash, 0.75); dash.aR.el.rotation.z = 0.3; dash.aL.el.rotation.z = -0.3; dash.air = 0.18 * sin(k * PI); dash.lL.sh.rotation.x = -0.3 * sin(k * PI * 3); return; }
  if (ph < 3) { const k = sm(ph - 2); A(dash, P2[0], P2[1], FY, IY); dash.aL.sh.rotation.set(-0.5 * k, 0, -1.2 - 0.5 * k); dash.aR.sh.rotation.set(-0.3, 0, 0.9); dash.body.rotation.z = 0.12 * k; dash.neck.rotation.y = 0.5 * k; dash.body.rotation.x = 0.08 * k; return; }
  const k = Math.min(1, ph - 3), e = k * k, pt = PI / 2 * e; // tips forward like a plank, pivoting on his feet, flat on his face
  Fl(dash, P2[0] + 2.5 * Math.sin(pt) * Math.sin(FY), Math.max(lerp(2.5, LIE.y, e), 2.5 * Math.cos(pt) + 0.12 + 0.78 * Math.sin(pt)), P2[1] + 2.5 * Math.sin(pt) * Math.cos(FY), pt, FY, 0); dash.aL.sh.rotation.set(0, 0, -1.7 + 0.9 * e); dash.aR.sh.rotation.set(0, 0, 0.9 - 0.1 * e); }
const dashFloor = (t) => { Fl(dash, LIE.x, LIE.y, LIE.z, PI / 2, FY, 0); face(dash, 'shock'); dash.aL.sh.rotation.set(0, 0, -0.8); dash.aR.sh.rotation.set(0, 0, 0.8); };

// ====================== the shots ======================
// 0 In this town, the only money the shop takes is jokes.
S(0, (t, d) => { md('day'); A(k1, 34.6 + t * 0.2, -15.4 + t * 1.6, 0.1, FC); walkP(k1, t, 5, 0.38); face(k1, 'happy'); A(t2, 6 + t * 2.2, -8.4, PI / 2, WALK); walkP(t2, t, 5, 0.38);
  push([30.5, 4.6, 3.5, 30, 6.4, -20, 50], [30.4, 4.8, 0.8, 30, 6.6, -20, 48], t, d); });
S(0, (t, d) => { inShop({ pell: 'laugh' }); laughP(t1, t); holdTill(1); till(1, true); A(k2, DP.x, DP.z, PI, IY); face(k2, 'happy'); tellP(k2, t, 0.5, 4);
  push([647.6, 7.2, 3.6, 640.8, 4.6, -4.6, 44], [647.3, 7.1, 3.1, 640.8, 4.6, -4.6, 44], t, d); }, 'jokes');
// 1 A loaf of bread costs one knock-knock joke. A bike costs a really good one.
S(1, (t, d) => { inShop(); push([638.4, 6.2, 4.8, 637.4, 3.9, -3.4, 36], [638.4, 6.0, 4.0, 637.4, 3.9, -3.4, 36], t, d); });
S(1, (t, d) => { md('day'); push([27.2, 3.9, -11.2, 25.4, 3.1, -21, 40], [27.0, 3.8, -12.2, 25.4, 3.1, -21, 38], t, d); }, 'bike');
// 2 And you haven't paid until Mister Pell laughs.
S(2, (t, d, wt) => { const tl = wt('laughs') + 0.2; inShop({ pell: t > tl ? 'laugh' : 'flat' }); A(t2, DP.x + 0.3, DP.z, PI, IY); face(t2, 'talk'); tellP(t2, t, t < tl ? 1 : 0.3);
  if (t > tl) { laughP(t1, t - tl); holdTill(ramp(t, tl, 0.2)); till(ramp(t, tl + 0.15, 0.2), true); face(t2, 'happy'); }
  push([645.2, 6.3, 4.6, 641, 4.9, -6.4, 40], [644.9, 6.2, 3.8, 641, 4.9, -6.4, 38], t, d); });
// 3 Mister Pell runs the shop. Mister Pell does not laugh easily.
S(3, (t, d) => { inShop({ line: true }); LINEUP.forEach(([c]) => face(c, 'smile')); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); push([651.5, 11.5, 10.6, 639.5, 3.6, -4.5, 50], [651, 11.2, 10.0, 639.5, 3.6, -4.5, 50], t, d); });
S(3, (t, d) => { inShop(); cuPell(t, d, { dist: 7.0, yaw: -0.15, push: 0.6 }); }, 'does');
// 4 Grandma once paid for a whole turkey with one joke about a duck. She still won't tell anybody what it was.
S(4, (t, d) => { inShop({ pell: 'laughcry' }); laughP(t1, t); holdTill(1); till(1, true); A(gran, DP.x - 0.4, DP.z, PI, IY); face(gran, 'smile'); TURKEY.visible = true; TURKEY.position.set(637.6, CTR.top, CTR.z + 0.4);
  push([636.0, 7.4, 6.2, 640.0, 4.8, -4.4, 42], [636.2, 7.3, 5.6, 640.0, 4.8, -4.4, 42], t, d); });
S(4, (t, d) => { md('inday'); granKnits(t); push([393.4, 5.4, 12.4, 389.8, 3.7, 2.2, 44], [392.8, 5.2, 11.2, 389.8, 3.7, 2.2, 44], t, d); }, 'She');
// 5 It's all in the timing, dear.
S(5, (t, d) => { md('inday'); granKnits(t); gran.aR.el.rotation.x = gran.aL.el.rotation.x = -0.78; cuGran(t, d, { dist: 7.2, yaw: 0.35 }); });
// 6 My little sister Mochi pays for her lollipops by pulling one face. Works every time.
S(6, (t, d, wt) => { const tf = wt('face') - 0.1; inShop({ pell: t > tf + 0.25 ? 'laugh' : 'flat' }); if (t > tf + 0.25) laughP(t1, t - tf); A(mochi, DP.x, DP.z, PI, IY); face(mochi, t > tf ? 'silly' : 'smile');
  if (t > tf) { mochi.neck.rotation.z = 0.18 * ramp(t, tf, 0.2); mochi.aR.sh.rotation.set(-0.5 * ramp(t, tf, 0.2), 0, 0.5); mochi.aL.sh.rotation.set(-0.5 * ramp(t, tf, 0.2), 0, -0.5); }
  shopOver(t, d, [644.6, 8.2, -9.8, 640.2, 4.3, -0.3, 38], [644.5, 8.0, -9.6, 640.2, 4.3, -0.3, 34]); });
S(6, (t, d) => { inShop({ pell: 'happy' }); const z = DP.z + 0.8 + t * 1.9; A(mochi, DP.x - 0.4, z, 0.12, IY); walkP(mochi, t, 6, 0.4); face(mochi, 'happy'); LOLLYON(); mochi.air += Math.abs(sin(t * 6)) * 0.12;
  push([640.4, 5.2, z + 8.8, 640.6, 4.6, z, 44], [640.4, 5.2, z + 8.8, 640.6, 4.6, z, 44], t, d); }, 'Works');
// 7 And then there was Dash.
S(7, (t, d) => { md('day'); A(dash, 33.6, -11.6, PI - 0.15, FC); face(dash, 'smile'); dash.neck.rotation.x = -0.12; push([31.8, 4.6, -18.2, 33.6, 4.0, -11.6, 46], [32.0, 4.6, -17.8, 33.6, 4.0, -11.6, 44], t, d); });
// 8 Dash was always hungry. Because Dash's jokes were terrible.
S(8, (t, d) => { md('day'); A(dash, 33.6, -11.6, PI - 0.15, FC); face(dash, 'sad'); dash.aR.sh.rotation.set(-0.55, 0, 0.1); dash.aR.el.rotation.x = -0.75; dash.aL.sh.rotation.set(-0.5, 0, -0.1); dash.aL.el.rotation.x = -0.75; dash.body.rotation.x = 0.12 * pulse(t, 0.4, 1.2);
  cu(dash, t, d, { dist: 6.0, yaw: 0.0, ty: -0.8, fov: 42, push: 0.4 }); });
S(8, (t, d) => { inShop(); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); push([643.2, 7.6, 5.8, 640.8, 4.8, -6.0, 40], [643.0, 7.5, 5.2, 640.8, 4.8, -6.0, 40], t, d); }, 'Because');
// 9 Knock knock. Who's there? Me. Dash. Can I have a sandwich?
S(9, (t, d, wt) => { inShop(); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); const w1 = wt("who's"), w2 = wt('me'), w3 = wt('can');
  if (t < w1) { dash.aR.sh.rotation.set(-1.15, 0, 0.12); dash.aR.el.rotation.x = -0.45 - 0.3 * Math.abs(sin(t * 11)); }
  dash.neck.rotation.y = t < w1 ? 0 : t < w2 ? 0.45 * ramp(t, w1, 0.15) : t < w3 ? -0.45 * ramp(t, w2, 0.15) : 0; if (t > w3) tellP(dash, t);
  shopOver(t, d); });
// 10 He did both halves himself. Every time.
S(10, (t, d) => { inShop(); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); dash.neck.rotation.y = 0.45 * sin(t * 4.2); tellP(dash, t, 0.7); push([634.6, 7.6, 5.6, 640.8, 5.0, -6.0, 40], [634.8, 7.5, 5.1, 640.8, 5.0, -6.0, 40], t, d); });
// 11 Mister Pell didn't even blink. And Dash went home with nothing. Again.
S(11, (t, d) => { inShop(); cuPell(t, d, { dist: 6.4, yaw: 0.1, push: 0.9 }); });
S(11, (t, d) => { md('day'); const x = DOOR.x - 0.6 - t * 0.7, z = -16.2 + t * 2.0; A(dash, x, z, -0.33, FC); walkP(dash, t, 4.2, 0.3); face(dash, 'sad'); slump(dash);
  push([x - 1.8, 4.0, z + 9.5, x, 3.6, z, 42], [x - 2.4, 4.0, z + 9.0, x, 3.6, z, 42], t, d); }, 'And');
// 12 So on Saturday, Zara and I decided to fix him.
S(12, (t, d) => { md('day'); onCurb(); A(dash, DSTREET.x, DSTREET.z, PI, ROAD); face(dash, 'sad'); slump(dash, 0.5); push([-30.5, 7.6, 9.5, -23.5, 2.2, -4.0, 50], [-30.2, 7.4, 9.0, -23.5, 2.2, -4.0, 50], t, d); });
// 13 Rule one. The punchline goes last.
S(13, (t, d) => { md('day'); onCurb(undefined, { zara: 'talk' }); const k = ramp(t, 0.1, 0.3); zara.aR.sh.rotation.set(-2.35 * k - 0.45 * (1 - k), 0, 0.15); zara.aR.el.rotation.x = -0.25 * k; A(dash, DSTREET.x, DSTREET.z, PI, ROAD); face(dash, 'smile');
  cu(zara, t, d, { dist: 8.4, yaw: -0.45, ty: -0.6, fov: 40, push: 0.5 }); });
// 14 Got it. To get to the other side. Why did the chicken cross the road?
S(14, (t, d) => { md('day'); onCurb(); A(dash, DSTREET.x, DSTREET.z, PI, ROAD); face(dash, 'smile'); tellP(dash, t); cu(dash, t, d, { dist: 6.5, yaw: 0.0, ty: -0.9, up: -0.4, fov: 44, push: 0.4 }); });
// 15 Last, Dash.
S(15, (t, d) => { md('day'); onCurb(undefined, { zara: 'flat' }); A(dash, DSTREET.x, DSTREET.z, PI, ROAD); cu(zara, t, d, { dist: 7.4, yaw: -0.45, ty: -0.4, fov: 38, push: 0.3 }); });
// 115 Dash tried. He really tried. He told the same joke so many times that Mochi fell asleep.
S(115, (t, d) => { md('day'); onCurb(); mochiAsleep(t); face(mochi, 'smile'); A(dash, DSTREET.x, DSTREET.z, PI, ROAD); face(dash, 'smile'); tellP(dash, t, 1, 6); push([-12.4, 5.0, 8.4, -24.0, 2.6, -1.0, 54], [-12.8, 5.0, 8.0, -24.0, 2.6, -1.0, 54], t, d); });
S(115, (t, d) => { md('day'); onCurb(); mochiAsleep(t); A(dash, DSTREET.x, DSTREET.z, PI, ROAD); tellP(dash, t, 1, 6); cu(mochi, t, d, { dist: 8.2, yaw: 0.2, ty: -0.7, fov: 40, push: 0.6 }); }, 'Mochi');
// 16 We practiced all day. On the porch. On the mailman. On Grandma.
S(16, (t, d) => { md('day'); onCurb(); mochiAsleep(t); A(dash, DSTREET.x, DSTREET.z, PI, ROAD); face(dash, 'smile'); tellP(dash, t, 1, 7); push([-24, 9.5, 12.5, -22.5, 2.6, -4.5, 50], [-24, 9.8, 11.6, -22.5, 2.6, -4.5, 50], t, d); });
S(16, (t, d) => { md('day'); A(dash, -24, -17.2, 0, PORCH); face(dash, 'smile'); tellP(dash, t, 1, 7); A(milo, -27.6, -12.6, PI - 0.25, 0); A(zara, -21.6, -12.6, PI + 0.25, 0); face(milo, 'smile'); face(zara, 'flat');
  push([-24, 9.0, -3.4, -24, 4.0, -16.6, 46], [-24, 8.8, -4.2, -24, 4.0, -16.6, 46], t, d); }, 'porch');
S(16, (t, d) => { md('day'); A(dash, -12.2, -8.6, -PI / 2, WALK); face(dash, 'smile'); tellP(dash, t, 1, 7); A(mail, -16.4, -8.6, PI / 2, WALK); face(mail, 'flat'); LETTER.visible = true; mail.aL.sh.rotation.set(-0.5, 0, -0.1); mail.aL.el.rotation.x = -0.6;
  push([-14.3, 4.6, 3.6, -14.3, 4.3, -8.6, 46], [-14.3, 4.6, 3.0, -14.3, 4.3, -8.6, 46], t, d); }, 'mailman');
S(16, (t, d) => { md('inday'); granKnits(t); A(dash, 393.2, 8.2, -PI + 0.55, IY); face(dash, 'smile'); tellP(dash, t, 1, 7); push([399.6, 6.2, 12.2, 391.4, 3.9, 4.6, 46], [399.2, 6.2, 11.6, 391.4, 3.9, 4.6, 46], t, d); }, 'Grandma');
// 116 Slower, dear. Much slower.
S(116, (t, d) => { md('inday'); granKnits(t); gran.aR.el.rotation.x = gran.aL.el.rotation.x = -0.78; cuGran(t, d, { dist: 7.0, yaw: 0.45 }); });
// 17 By sunset, Dash had one perfect joke. About a goat, a ladder and a cheese. It took four whole minutes.
S(17, (t, d) => { md('eve'); onCurb(undefined, { milo: 'happy', zara: 'happy' }); mochiAsleep(t); A(dash, DSTREET.x, DSTREET.z, PI, ROAD); face(dash, 'smile'); armsUpP(dash, ramp(t, 0.2, 0.4)); dash.air = 0.3 * Math.abs(sin(t * 5)) * ramp(t, 0.2, 0.3);
  push([-24, 6.4, 12.6, -23, 3.0, -4.4, 50], [-24, 6.2, 11.8, -23, 3.0, -4.4, 50], t, d); });
S(17, (t, d) => { md('eve'); onCurb(undefined, { milo: 'flat', zara: 'flat' }); for (const c of [milo, zara]) { c.neck.rotation.x = 0.3; c.body.rotation.x = 0.08; } mochiAsleep(t); A(dash, DSTREET.x, DSTREET.z, PI, ROAD); face(dash, 'smile'); tellP(dash, t, 1, 8);
  push([-14.4, 3.8, 3.6, -24, 2.4, -5.2, 46], [-14.8, 3.8, 3.2, -24, 2.4, -5.2, 46], t, d); }, 'four');
// 18 On Monday morning, he marched into the shop like he owned it.
S(18, (t, d) => { md('morn'); const z = Math.max(-15.4, -10.4 - t * 2.4), go = z > -15.4; A(dash, DOOR.x, z, PI, z > -10.7 ? WALK : FC); if (go) { walkP(dash, t, 5.5, 0.62); dash.aR.sh.rotation.x *= 1.6; dash.aL.sh.rotation.x *= 1.6; } face(dash, 'smile'); dash.neck.rotation.x = -0.1;
  for (const [c, dx, ph] of [[milo, -3.4, 0.4], [zara, 3.2, 1.1]]) { const zz = Math.max(-12.8, -7.6 - t * 2.4); A(c, DOOR.x + dx, zz, PI, zz > -10.7 ? WALK : FC); if (zz > -12.8) walkP(c, t + ph, 5, 0.4); face(c, 'smile'); }
  push([35.8, 6.4, -19.6, 35, 4.0, -9, 52], [35.8, 6.2, -19.4, 35, 4.2, -11, 50], t, d); });
// 19 One loaf of bread, please. I'm paying with a big one.
S(19, (t, d) => { inShop({ line: true }); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); tellP(dash, t, 0.6, 5); shopOver(t, d, [645.2, 8.6, -9.8, 640.6, 4.4, 0.2, 44], [645.1, 8.4, -9.6, 640.6, 4.4, 0.2, 42]); });
// 20 Mister Pell put both hands flat on the counter. The whole line went quiet.
S(20, (t, d) => { inShop({ line: true }); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); { const k = ramp(t, 0.3, 0.6); holdTill(k, 1); for (const a of [t1.aR, t1.aL]) a.sh.rotation.x -= 0.8 * sin(k * PI); } cuPell(t, d, { dist: 8.6, yaw: 0.35, ty: -0.6, fov: 40, push: 0.6 }); });
S(20, (t, d) => { inShop({ line: true }); LINEUP.forEach(([c]) => face(c, 'flat')); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); holdTill(1, 1); push([648.6, 8.4, -9.2, 645.4, 4.2, 5.0, 46], [648.5, 8.2, -9.0, 645.4, 4.2, 5.0, 46], t, d); }, 'line');
// 21 And Dash told it. All of it. The goat. The ladder. The cheese. He didn't skip a single word.
const dashTells = (t, wt) => { const g = wt('goat'), l = wt('ladder'), c = wt('cheese'), s = wt('skip');
  if (t < g - 0.15 || t > s - 0.2) tellP(dash, t, 1, 7);
  else if (t < l - 0.15) { armsUpP(dash, ramp(t, g - 0.15, 0.2)); for (const a of [dash.aR, dash.aL]) a.el.rotation.x = -0.6; dash.neck.rotation.x = 0.15; }
  else if (t < c - 0.15) { const p = sin((t - l) * 9); dash.aR.sh.rotation.set(-2.2 - 0.5 * p, 0, 0.15); dash.aL.sh.rotation.set(-2.2 + 0.5 * p, 0, -0.15); dash.lR.sh.rotation.x = -0.35 * Math.max(0, p); dash.lR.el.rotation.x = 0.6 * Math.max(0, p); }
  else { reachP(dash, ramp(t, c - 0.15, 0.2)); dash.aR.sh.rotation.z = -0.12; dash.aL.sh.rotation.z = 0.12; } };
S(21, (t, d, wt) => { inShop({ line: true }); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); dashTells(t, wt); holdTill(1, 1); push([636.4, 8.2, -9.6, 641.0, 4.2, 1.0, 46], [636.6, 8.0, -9.4, 641.0, 4.2, 1.0, 44], t, d); });
S(21, (t, d, wt) => { inShop({ line: true }); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); dashTells(t, wt); holdTill(1, 1); shopOver(t, d); }, 'goat');
S(21, (t, d, wt) => { inShop({ line: true }); LINEUP.forEach(([c]) => { face(c, 'shock'); c.body.rotation.x = 0.1; }); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); dashTells(t, wt); holdTill(1, 1);
  push([645.6, 7.8, -9.4, 646.4, 4.4, 5.4, 42], [645.7, 7.7, -9.2, 646.4, 4.4, 5.4, 40], t, d); }, 'skip');
// 22 He even got the punchline last.
S(22, (t, d) => { inShop({ line: true }); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); spread(dash, lerp(0.3, 1.35, ramp(t, 0.1, 0.4))); dash.neck.rotation.x = -0.15; holdTill(1, 1); shopOver(t, d, [644.2, 7.8, -9.8, 640.2, 4.4, -0.3, 42], [644.1, 7.6, -9.6, 640.2, 4.4, -0.3, 40]); });
// 122 Zara squeezed my arm. Everybody in the line leaned in. Mister Pell looked at Dash for a very long time.
S(122, (t, d) => { inShop({ line: true }); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); dash.aR.sh.rotation.z = 0.5; dash.aL.sh.rotation.z = -0.5; holdTill(1, 1); face(zara, 'shock'); face(milo, 'shock');
  zara.aL.sh.rotation.set(-0.15, 0, -0.32 * ramp(t, 0.3, 0.3)); push([644.4, 8.2, -9.6, 646.2, 4.6, 3.4, 40], [644.5, 8.0, -9.3, 646.2, 4.6, 3.4, 38], t, d); });
S(122, (t, d) => { inShop({ line: true }); LINEUP.forEach(([c], i) => { face(c, 'shock'); c.body.rotation.x = 0.22 * ramp(t, 0.1 + i * 0.12, 0.5); }); zara.aL.sh.rotation.set(-0.15, 0, -0.32); A(dash, DP.x, DP.z, PI, IY); face(dash, 'smile'); holdTill(1, 1);
  push([648.6, 8.4, -9.2, 645.4, 4.2, 5.0, 46], [648.5, 8.2, -9.0, 645.4, 4.2, 5.0, 46], t, d); }, 'Everybody');
S(122, (t, d) => { inShop({ line: true }); A(dash, DP.x, DP.z, PI, IY); holdTill(1, 1); cuPell(t, d, { dist: 6.8, yaw: 0.35, push: 1.6 }); }, 'Mister');
// 23 Mister Pell didn't laugh. He didn't smile. Somewhere in the back, the fridge hummed.
S(23, (t, d) => { inShop({ line: true }); A(dash, DP.x, DP.z, PI, IY); holdTill(1, 1); cuPell(t, d, { dist: 5.8, yaw: -0.1, push: 0.2 }); });
S(23, (t, d) => { inShop({ line: true }); A(dash, DP.x, DP.z, PI, IY); holdTill(1, 1); push([644.6, 7.0, 0.2, 651.0, 5.0, -8.6, 48], [644.8, 7.0, -0.2, 651.0, 5.0, -8.6, 48], t, d); }, 'Somewhere');
// 24 Next.
S(24, (t, d) => { inShop({ line: true }); A(dash, DP.x, DP.z, PI, IY); holdTill(1, 1); cuPell(t, d, { dist: 5.6, yaw: 0.05, push: 0.1 }); });
// 25 Dash's shoulders dropped. He turned around and walked straight for the door. And he didn't see the crate of apples.
S(25, (t, d) => { inShop({ line: true }); A(dash, DP.x, DP.z, PI, IY); face(dash, 'sad'); slump(dash, ramp(t, 0.2, 0.6)); cu(dash, t, d, { dist: 6.0, yaw: 0.15, up: -0.3, ty: -0.6, fov: 42, push: 0.3 }); });
S(25, (t, d) => { inShop({ line: true }); const tt = 0.7; if (t < tt) { A(dash, DP.x, DP.z, lerp(PI, RY0, sm(t / tt)), IY); face(dash, 'sad'); slump(dash, 0.6); walkP(dash, t, 4, 0.15); } else dashWalk();
  push([644.6, 9.6, -8.8, 636.0, 3.6, 5.0, 48], [644.4, 9.6, -8.6, 636.0, 3.6, 5.6, 48], t, d); }, 'turned');
S(25, (t, d) => { inShop({ line: true }); dashWalk(); push([633.0, 1.9, 10.6, 636.4, 1.6, 4.4, 48], [633.2, 1.9, 10.3, 636.4, 1.6, 4.4, 48], t, d); }, 'crate');
// 26 He tripped. He spun. He grabbed for the shelf, and missed. And then there were apples everywhere.
const tripPh = (t, wt) => { const a = wt('tripped') - 0.1, b = wt('spun') - 0.1, c = wt('grabbed') - 0.1, e = wt('missed') - 0.05;
  return t < a ? -1 : t < b ? (t - a) / (b - a) : t < c ? 1 + (t - b) / (c - b) : t < e ? 2 + (t - c) / (e - c) : 3 + Math.min(1, (t - e) / 0.45); };
const tripShot = (t, wt) => { inShop({ line: true }); LINEUP.forEach(([c]) => face(c, 'shock')); const ph = tripPh(t, wt); if (ph < 0) dashWalk(); else dashTrip(t, ph); const kick = ramp(t, wt('tripped') - 0.12, 0.3); apples(kick, ph > 3 ? (t - wt('missed') - 0.1) : -1); return ph; };
S(26, (t, d, wt) => { tripShot(t, wt); push([646.8, 7.4, 13.0 - 1.4, 634.4, 3.0, 4.0, 46], [646.4, 7.6, 11.0, 634.4, 3.0, 4.0, 48], t, d); });
S(26, (t, d, wt) => { tripShot(t, wt); push([631.0, 12.2, 10.8, 636.2, 0.6, 2.6, 52], [631.0, 12.4, 10.6, 636.2, 0.6, 2.6, 52], t, d); }, 'apples');
// 27 For a second, nobody moved. Then a strange noise came from behind the counter.
S(27, (t, d) => { inShop({ line: true }); LINEUP.forEach(([c]) => face(c, 'shock')); dashFloor(t); apples(1, 9); holdTill(1, 1); push([645.8, 10.4, -9.6, 637.0, 1.4, 4.2, 50], [645.6, 10.4, -9.4, 637.0, 1.4, 4.2, 50], t, d); });
S(27, (t, d) => { inShop({ line: true }); dashFloor(t); apples(1, 9); holdTill(1, 1); t1.body.rotation.z = sin(t * 30) * 0.02 * ramp(t, 0.4, 0.8); t1.neck.rotation.x = 0.25; push([641, 6.4, 3.4, 641, 4.6, -6.6, 40], [641, 6.0, 1.6, 641, 4.6, -6.6, 38], t, d); }, 'Then');
// 28 Mister Pell was laughing. Not a little. He was holding on to the till with both hands, and there were tears running down his face.
S(28, (t, d) => { inShop({ line: true, pell: 'laugh' }); LINEUP.forEach(([c]) => face(c, 'shock')); dashFloor(t); apples(1, 9); holdTill(1); laughP(t1, t, 1.2); push([645.6, 6.8, 5.6, 641, 4.6, -6.4, 40], [645.2, 6.6, 4.6, 641, 4.6, -6.4, 40], t, d); });
S(28, (t, d) => { inShop({ line: true, pell: 'laugh' }); dashFloor(t); apples(1, 9); holdTill(1); laughP(t1, t, 1.2); push([644.6, 4.6, 1.0, 641.2, 3.9, -4.6, 34], [644.3, 4.6, 0.6, 641.2, 4.0, -4.6, 34], t, d); }, 'holding');
S(28, (t, d) => { inShop({ line: true, pell: 'laughcry' }); dashFloor(t); apples(1, 9); holdTill(1); laughP(t1, t, 0.8); cuPell(t, d, { dist: 6.2, yaw: 0.15, push: 0.5 }); }, 'tears');
// 29 Paid! Paid in full!
S(29, (t, d) => { inShop({ line: true, pell: 'laughcry' }); dashFloor(t); apples(1, 9); laughP(t1, t, 0.6); const k = ramp(t, 0.15, 0.15); t1.aR.sh.rotation.set(-1.05 - 0.4 * pulse(t, 0.0, 0.2), 0, 0.04); t1.aR.el.rotation.x = -0.1; t1.aL.sh.rotation.set(-1.05, 0, -0.06); t1.aL.el.rotation.x = -0.12; till(k, true);
  push([641.6, 6.2, 1.8, 641, 4.7, -5.4, 40], [641.5, 6.1, 1.2, 641, 4.7, -5.4, 38], t, d); });
// 30 Dash got his loaf. And two apples in change.
S(30, (t, d) => { inShop({ line: true, pell: 'happy' }); apples(1, 9); A(dash, DP.x, DP.z + 0.4, -0.55, IY); face(dash, 'smile'); BAGON(); till(1, true); push([634.6, 6.6, 8.2, 641.0, 4.6, 0.2, 48], [635.0, 6.5, 7.6, 641.0, 4.6, 0.2, 48], t, d); });
S(30, (t, d) => { inShop({ line: true, pell: 'happy' }); apples(1, 9); A(dash, DP.x, DP.z + 0.4, -0.9, IY); face(dash, 'smile'); BAGON(); till(1, true); CHANGE.forEach((a, i) => { a.visible = true; const k = ramp(t, 0.05 + i * 0.18, 0.4); a.position.set(lerp(641.4, 638.9 + i * 0.7, k), CTR.top + 0.3, CTR.z + 0.8); a.rotation.z = k * 6; });
  push([636.0, 5.6, 2.6, 639.2, 3.4, -3.3, 34], [636.2, 5.5, 2.2, 639.2, 3.4, -3.3, 34], t, d); }, 'two');
// 31 On the way home, we passed the bike in the shop window. Dash stopped, and looked at it for a long time.
const homeWalk = (t, stopAt = 99) => { const tw = Math.min(t, stopAt), x = 40 - tw * 2.1; A(dash, x, -12.4, -PI / 2, FC); if (t < stopAt) walkP(dash, t, 5, 0.38); BAGON(); face(dash, 'smile');
  for (const [c, dx, dz, ph] of [[milo, 3.6, 2.5, 0.5], [zara, 7.2, 0.6, 1.3]]) { const xx = 40 + dx - t * 2.1; A(c, xx, -12.4 + dz, -PI / 2, FC); walkP(c, t + ph, 5, 0.38); face(c, 'happy'); } return x; };
S(31, (t, d) => { md('day'); const x = homeWalk(t); push([x - 9, 4.2, -4.6, x + 2, 3.6, -12.4, 46], [x - 9.6, 4.2, -4.8, x + 2, 3.6, -12.4, 46], t, d); });
S(31, (t, d) => { md('day'); push([27.0, 3.9, -11.4, 25.4, 3.1, -21, 40], [26.9, 3.8, -12.0, 25.4, 3.1, -21, 40], t, d); }, 'bike');
S(31, (t, d, wt) => { md('day'); A(dash, 27.4, -14.2, PI - 0.2, FC); BAGON(); face(dash, 'smile'); dash.neck.rotation.x = 0.08; push([29.4, 4.0, -21.8, 27.4, 4.8, -14.2, 48], [29.4, 4.0, -21.7, 27.4, 4.8, -14.2, 44], t, d); }, 'Dash');
// 32 I'm gonna need a bigger crate.
S(32, (t, d) => { md('day'); const k = ramp(t, 0.0, 0.5); A(dash, 27.4, -14.2, PI - 0.2 - (PI - 0.4) * k, FC); BAGON(); face(dash, 'smile'); A(milo, 31.6, -11.6, -PI / 2 - 0.4, FC); face(milo, 'smile');
  cu(dash, t, d, { dist: 8.2, yaw: 0.25, ty: -0.6, fov: 40, push: 0.4 }); });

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
const SPK = { dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom, pell: () => t1 }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', mom: 'talk', milo: 'talk', mochi: 'happy', pell: 'talk' }, MOUTH_LINE = { 29: 'laughcry' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH_LINE[l.id] || MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far off (x > 300: the living room, the shop inside) never show up from the town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root)]); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 300) FARSET.push(o); }); }
  if (camera.position.x < 340) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  SKIRT.scale.z = 1; curtains(0); POUF.visible = false; KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); LETTER.visible = false; SUN1.visible = false; inDoor.rotation.y = 0;
  BAG.visible = false; LOLLY.visible = false; TURKEY.visible = false; CHANGE.forEach(a => a.visible = false); noApples(); till(0, false);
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
