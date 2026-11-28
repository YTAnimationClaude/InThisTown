// ====================== YOU MUST NEVER LET GO OF YOUR BALLOON: shots cut on the narration's word timings ======================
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
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- the telescope view: a round mask over the frame ----------
const SCOPE = document.createElement('div'); SCOPE.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:none;background:radial-gradient(circle at 50% 44%, rgba(0,0,0,0) 0, rgba(0,0,0,0) 37%, rgba(0,0,0,0.6) 38.5%, #000 40%)'; capEl0().parentNode.insertBefore(SCOPE, capEl0());
function capEl0() { return document.getElementById('cap'); }

// ---------- the town: kids and their balloons ----------
// k holds balloon key in the given arm; o passes holdB options
function kid(c, x, z, ry, y, key, arm, t, f = 'smile', o = {}) { A(c, x, z, ry, y); face(c, f); if (key) holdB(c, BAL[key], t, { arm, ...o }); return c; }
const walkB = (c, t, ph = 0) => walkP(c, t + ph, 5, 0.32);
// four kids walking east along the north sidewalk, balloons in their left hands (toward the street)
function walkers(t, x0) { const v = 2.0, P = [[mochi, 'sunny', 0], [milo, 'milo', -3.8], [zara, 'zara', -7.6], [dash, 'dashR', -11.6]];
  for (const [c, key, dx] of P) { const x = x0 + dx + t * v; A(c, x, -7.7, PI / 2, WALK); walkB(c, t, dx); face(c, c === dash ? 'smile' : 'happy'); holdB(c, BAL[key], t, { arm: 'aL', sh: -0.5, el: -0.35, fwd: -0.15 }); }
  holdB(dash, BAL.dashY, t, { arm: 'aR', sh: -0.5, el: -0.35, fwd: -0.15, out: 0.34 }); }

// ---------- the fair ----------
const MOCHI_AT = [598.6, -5.8], MILO_AT = [594.0, -5.6];
const CHEER = [598.6, -4.6, 0.3], MILO2 = [593.6, -3.6, 0.5];          // after the win: Mochi turns round to the crowd, Milo beside her
// Mister Pell behind his counter
function pellBooth(t, f = 'smile') { A(walker, FX + 2.6, -10.5, 0, FY); face(walker, f); return walker; }
// the grown-ups stand in front of the booth, facing it; the other kids hold balloons
function crowd(t, o = {}) { const L = o.look ? 1 : 0, lk = (c, a = 0.55) => { if (L) lookUp(c, a * ramp(t, o.lookAt || 0, 0.6)); };
  A(t1, FX + 12, 4, PI + 0.5, FY); A(t2, FX - 10.5, 3.5, PI - 0.5, FY); A(painter, FX + 15, -4, -1.1, FY);
  kid(k1, FX - 6.5, 6.5, 0.35, FY, 'k1', 'aR', t); kid(k2, FX + 5.5, 7.5, -0.3, FY, 'k2', 'aL', t);
  for (const c of [t1, t2, painter]) { face(c, L ? 'flat' : 'happy'); lk(c); }
  if (L) for (const c of [k1, k2]) { face(c, 'shock'); lk(c, 0.45); } }
function grownups(t, o = {}) { A(mom, 603.5, 2.6, PI, FY); A(gran, 595.5, 3.0, PI + 0.3, FY); A(mail, 609.5, 1.0, PI + 0.7, FY);
  for (const c of [mom, gran, mail]) { face(c, o.f || 'smile'); if (o.look) lookUp(c, 0.55 * ramp(t, o.lookAt || 0, 0.6)); } }
function mochiAtBooth(t, f = 'happy') { A(mochi, MOCHI_AT[0], MOCHI_AT[1], PI, FY); face(mochi, f); return mochi; }
function mochiCheer(t, f = 'happy') { A(mochi, CHEER[0], CHEER[1], CHEER[2], FY); face(mochi, f); return mochi; }
const sunnyHeld = (t, o = {}) => holdB(mochi, BAL.sunny, t, { arm: 'aL', sh: -0.3, el: -0.2, fwd: -0.25, out: 0.34, ...o });
function miloAtBooth(t, f = 'happy') { kid(milo, MILO_AT[0], MILO_AT[1], PI, FY, 'milo', 'aR', t, f, { fwd: -0.25 }); return milo; }
function miloNear(t, f = 'shock') { kid(milo, MILO2[0], MILO2[1], MILO2[2], FY, 'milo', 'aL', t, f, { fwd: 0.1 }); return milo; }
function friends(t, f = 'happy') { kid(zara, 589.2, -1.2, 0.7, FY, 'zara', 'aL', t, f, { fwd: 0.1 }); kid(dash, 606.2, -2.2, -0.6, FY, 'dashR', 'aR', t, f, { fwd: 0.1 }); holdB(dash, BAL.dashY, t, { arm: 'aL', fwd: 0.1 }); }
// Sunny's flight: from the moment Mochi lets go (both arms up), the balloon rises and drifts north-east
const T_REL = () => WT(10, 'Both') + 0.35;
const K0 = (() => { A(mochi, CHEER[0], CHEER[1], CHEER[2], FY); armsUpP(mochi, 1); ground(mochi); return fist(mochi, 'aL'); })();
const rise = (u) => V(K0.x + 0.35 * u + 0.02 * u * u, K0.y + 1.5 * u + 0.32 * u * u, K0.z - 0.5 * u - 0.03 * u * u);
const sunnyFree = (u) => freeB(BAL.sunny, rise(Math.max(0, u)), _T, 1.3);
const ringFly = (r, a, b, u, h = 2.0) => { const p = a.clone().lerp(b, u); p.y += sin(u * PI) * h; r.visible = true; r.position.copy(p); r.rotation.set(PI / 2 + u * 7, u * 3, 0); };
// three rings in Mister Pell's raised fist
function pellRings(lift = 1) { if (lift >= 0) { walker.aR.sh.rotation.set(lerp(-0.3, -2.3, lift), 0, 0.2); walker.aR.el.rotation.set(-0.2, 0, 0); } const p = fist(walker, 'aR');
  RINGS.slice(1).forEach((r, i) => { r.visible = true; r.position.set(p.x - 0.05 + i * 0.05, p.y + 0.15, p.z + 0.12 + i * 0.08); r.rotation.set(0.15, 0.35 * (i - 1), 0); }); }
// frame a face together with its balloon (camera in front of the character, yaw turns round them)
function frameB(c, b, t, d, o = {}) { const h = headP(c), p = b.body.getWorldPosition(V(0, 0, 0)); const m = h.clone().lerp(p, o.w ?? 0.42); m.y += o.ty ?? 0; const ry = c.root.rotation.y + (o.yaw ?? 0.2), D = (o.dist ?? 9) - eo(clamp(t / d)) * (o.push ?? 0.6);
  cam([m.x + sin(ry) * D, m.y + (o.up ?? -1.0), m.z + cos(ry) * D, m.x, m.y, m.z, o.fov ?? 44]); }
const BOOTHSIDE = (t, d, look = [FX + 1.2, 5.0, 3.0]) => push([FX + 0.4, 6.8, -9.6, ...look, 52], [FX + 0.5, 6.7, -9.4, ...look, 52], t, d);

// ---------- the hill ----------
const HT = { x: HILL.x + 1.5, z: HILL.z - 1.0 };                     // telescope spot, just north of the top
const onHill = (c, x, z, ry, f = 'smile') => { A(c, x, z, ry, hillY(x, z) + 0.04); face(c, f); return c; };
// the kid at the eyepiece stands so their eye is just behind it, looking along the tube
function atScope(c, f = 'flat') { telescope(HT.x, HT.z, 0, 0.55); const e = eyepiece(); const x = e.x, z = e.z + 0.71 + 0.14; A(c, x, z, PI, hillY(x, z) + 0.04); face(c, f); ground(c);
  const eye = headP(c).y - 0.75 + 0.72 + 0.09; c.o.baseY += e.y - eye; ground(c); return c; }
function hillTrio(t, o = {}) { const zx = o.zara ?? true; telescope(HT.x, HT.z, 0, 0.55);
  if (zx) { atScope(zara, o.zf || 'flat'); holdB(zara, BAL.zara, t, { arm: 'aL', sh: -0.3, fwd: 0.3 }); }
  onHill(milo, HILL.x - 3.4, HILL.z + 1.6, PI - 0.35, o.mf || 'smile'); holdB(milo, BAL.milo, t, { arm: 'aR', fwd: 0.2 }); lookUp(milo, o.mlook ?? 0.45);
  onHill(dash, HILL.x + 5.6, HILL.z + 2.2, PI + 0.4, o.df || 'smile'); holdB(dash, BAL.dashR, t, { arm: 'aR', fwd: 0.2 }); holdB(dash, BAL.dashY, t, { arm: 'aL', fwd: 0.2 }); lookUp(dash, o.dlook ?? 0.5); }
const greyNorth = (k = 0) => greyAt(FX + 40 - k * 30, 105, -330, 0.95);

// ---------- the bedroom (night) ----------
function night() { md('bed'); bedLight.intensity = 46; fillLight.intensity = 22; }
const MOCHI_Z = 392.75, BODY_Y = BR.top + 0.56;
// Mochi lying on her back, head on the pillow; arm 'up' raises her right arm to look at her wrist
function mochiLies(f = 'cat', o = {}) { Fl(mochi, BEDS.mochi, BODY_Y, MOCHI_Z, -PI / 2, 0, 0); face(mochi, f); blanket('mochi', o.from ?? 392.05, 1.5);
  if (o.up) { mochi.aR.sh.rotation.set(-1.45, 0, -0.05); mochi.aR.el.rotation.set(-0.5, 0, 0); mochi.neck.rotation.y = 0.28; } return mochi; }
// Milo sitting up in bed, his balloon tied to his right wrist, resting against the ceiling
function miloSitsUp(t, f = 'flat', look = 1) { Fl(milo, BEDS.milo, BR.top + 1.03, 390.75, 0, 0, 0); sitP(milo, 0); face(milo, f); blanket('milo', 391.35, 1.35);
  milo.aR.sh.rotation.set(-1.55 * look, 0, -0.2 * look); milo.aR.el.rotation.set(-0.55 * look, 0, 0); milo.neck.rotation.set(0.12 * look, 0.3 * look, 0); band(0, milo, 'aR');
  const w = wristP(milo, 'aR'); floatB(BAL.milo, w, V(0.06, 1, 0.05), 11.35 - w.y, t, 2, 0.008); }
const sunnyCeil = (t) => { const w = wristP(mochi, 'aR'); floatB(BAL.sunny, w, V(-0.05, 1, 0.08), 11.35 - w.y, t, 1, 0.008); };

// ---------- the porch (Milo's house) ----------
const PX = -24, stepY1 = (z) => z < -16.05 ? PORCH : z < -15.2 ? 0.9 : z < -14.3 ? 0.5 : 0.16, stepY = (z) => Math.max(stepY1(z - 1.25), stepY1(z + 1.25)) + (z > -16.6 && z < -13.0 ? 0.1 : 0);
// the grey balloon, tied on the outer side of the right porch rail; it floats low and lazy
function greyB(t, o = {}) { TIE.visible = true; TIE.position.copy(RAIL); const k = floatB(BAL.grey, RAIL.clone().add(V(0.1, 0, 0.12)), V(0.45, 1, 0.5), o.len ?? 2.6, t * 0.55, 3, 0.05);
  if (o.tag !== false) tagOn(TAG, RAIL.clone().add(V(0.1, 0, 0.12)), k, 0.42, o.tagRy ?? 0.25, sin(t * 0.8) * 0.06); return k; }
const greyTown = (k = 0) => greyAt(-31 + k * 30, 140, -122, 0.7, 0.97);
const morning = () => { md('morning'); };

// ======================================================================= THE SHOTS
// 0 In this town, you must never let go of your balloon.
S(0, (t, d) => { md('day'); walkers(t, -44); push([-31.5, 3.4, 7.4, -42.5, 6.6, -8, 54], [-32.5, 3.6, 6.2, -42.5, 6.6, -8, 54], t, d); });
S(0, (t, d) => { md('day'); A(mochi, -30.5, -8.9, 0.25, WALK); face(mochi, 'happy'); holdB(mochi, BAL.sunny, t, { arm: 'aL', sh: -0.9, el: -0.3, fwd: 0.1 }); lookUp(mochi, 0.38); frameB(mochi, BAL.sunny, t, d, { dist: 9.6, yaw: 0.05, w: 0.45, fov: 46 }); }, 'never');
// 1 Every kid gets one from the mailman on their fifth birthday. From then on, you hold the string. All the time.
S(1, (t, d) => { md('day'); A(mail, -21.3, -13.4, -1.25, 0); face(mail, 'smile'); holdB(mail, BAL.sunny, t, { arm: 'aR', sh: -1.15, el: -0.2, out: 0.12, fwd: 0.05 });
  A(mochi, -24.6, -13.0, 1.15, 0.16); face(mochi, 'happy'); lookUp(mochi, 0.3); A(mom, -25.4, -16.9, 0.5, PORCH); face(mom, 'happy'); A(gran, -28.0, -18.2, 0.45, PORCH); face(gran, 'smile');
  push([-17.8, 5.2, -2.6, -24.2, 5.6, -14.6, 50], [-18.4, 5.0, -3.6, -24.2, 5.6, -14.6, 50], t, d); });
S(1, (t, d) => { md('day'); A(mochi, -24.6, -13.0, 0.4, 0.16); face(mochi, 'happy'); holdB(mochi, BAL.sunny, t, { arm: 'aR', sh: -0.75, el: -0.35, out: 0.25 }); lookUp(mochi, 0.42); frameB(mochi, BAL.sunny, t, d, { dist: 9.4, yaw: -0.2, fov: 44 }); }, 'From');
S(1, (t, d) => { md('day'); walkers(t, -43); push([-37.5, 4.0, 6.4, -45, 6.4, -8, 52], [-38.5, 4.2, 5.6, -45, 6.4, -8, 52], t, d); }, 'All');
// 2 At school. At the bakery. At night, you tie it to your wrist, so it can't sneak off while you sleep.
S(2, (t, d) => { md('day'); kid(k1, 106.2, -16.8, 0.3, ROAD, 'k1', 'aR', t, 'happy'); walkB(k1, t); holdB(k1, BAL.k1, t, { arm: 'aR' }); kid(k2, 112.5, -14.2, -0.4, ROAD, 'k2', 'aL', t, 'happy');
  kid(zara, 118.5, -18.5, -0.2, ROAD, 'zara', 'aL', t, 'happy'); kid(dash, 123.4, -15.6, -0.5, ROAD, 'dashR', 'aR', t); holdB(dash, BAL.dashY, t, { arm: 'aL' });
  push([113, 7.4, 1.5, 115, 5.6, -18, 52], [113.5, 7.0, 0.4, 115, 5.6, -18, 52], t, d); });
S(2, (t, d) => { md('day'); const x = 0.2 + t * 1.6; A(milo, x, -14.2, PI / 2, 0); walkB(milo, t); face(milo, 'happy'); holdB(milo, BAL.milo, t, { arm: 'aL', sh: -0.5, fwd: -0.15 });
  A(mochi, x + 3.4, -14.2, PI / 2, 0); walkB(mochi, t, 1); face(mochi, 'happy'); holdB(mochi, BAL.sunny, t, { arm: 'aL', sh: -0.5, fwd: -0.15 }); lookUp(mochi, 0.2);
  A(painter, 11.0, -17.6, -0.5, 0); face(painter, 'happy'); push([7.6, 4.6, -1.6, 3.8, 5.8, -15.5, 54], [7.2, 4.6, -2.4, 3.8, 5.8, -15.5, 54], t, d); }, 'bakery');
S(2, (t, d) => { night(); miloSitsUp(t, 'smile', 1); push([805.6, 5.6, 397.2, 806.6, 5.9, 390.8, 46], [805.8, 5.6, 396.4, 806.6, 6.1, 390.8, 46], t, d); }, 'night');
S(2, (t, d) => { night(); mochiLies('sleep', { from: 393.35 }); band(1, mochi, 'aR'); sunnyCeil(t); push([801.8, 4.8, 397.6, 796.2, 7.6, 391.6, 62], [801.6, 4.9, 397.2, 796.2, 7.7, 391.6, 62], t, d); }, 'sneak');
// 3 Mine was blue. Zara's was green. Dash had two, red and yellow, which nobody thought was fair.
S(3, (t, d) => { md('day'); kid(milo, -40, -7.7, 0.15, WALK, 'milo', 'aR', t, 'happy', { sh: -0.8, fwd: 0.05 }); lookUp(milo, 0.25); frameB(milo, BAL.milo, t, d, { dist: 9.6, yaw: 0.1 }); });
S(3, (t, d) => { md('day'); kid(zara, -44, -7.7, -0.15, WALK, 'zara', 'aL', t, 'happy', { sh: -0.8, fwd: 0.05 }); lookUp(zara, 0.2); frameB(zara, BAL.zara, t, d, { dist: 9.6, yaw: -0.1 }); }, "zara's");
const dashV = (t, k = 1) => { holdB(dash, BAL.dashR, t, { arm: 'aR', sh: lerp(-0.4, -2.45, k), z: lerp(0.15, 0.22, k), el: -0.15, out: 0.08, fwd: 0.05 }); holdB(dash, BAL.dashY, t, { arm: 'aL', sh: lerp(-0.4, -2.45, k), z: lerp(0.15, 0.22, k), el: -0.15, out: 0.08, fwd: 0.05 }); };
S(3, (t, d) => { md('day'); A(dash, -48, -7.7, 0, WALK); face(dash, 'smile'); dashV(t, ramp(t, 0.05, 0.5)); const h = headP(dash); push([-48.4, h.y - 0.8, 4.8, -48, h.y + 3.0, -7.7, 56], [-48.3, h.y - 0.8, 4.0, -48, h.y + 3.0, -7.7, 56], t, d); }, 'Dash');
S(3, (t, d) => { md('day'); kid(milo, -42.2, -7.7, 0.75, WALK, 'milo', 'aR', t, 'flat'); kid(zara, -45.8, -7.7, 0.85, WALK, 'zara', 'aL', t, 'flat'); A(dash, -37.2, -7.6, -0.9, WALK); face(dash, 'smile'); holdB(dash, BAL.dashR, t, { arm: 'aR' }); holdB(dash, BAL.dashY, t, { arm: 'aL' });
  still([-41.4, 4.6, 6.4, -41.2, 6.2, -8, 54]); }, 'nobody');
// 4 One for each hand. It's called balance.
S(4, (t, d) => { md('day'); A(dash, -48, -7.7, 0, WALK); face(dash, 'smile'); dashV(t, 1); dash.body.rotation.z = sin(t * 3) * 0.06; const h = headP(dash); push([-47.6, h.y - 0.6, 3.6, -48, h.y + 3.0, -7.7, 56], [-47.7, h.y - 0.6, 2.8, -48, h.y + 3.0, -7.7, 56], t, d); });
// 5 And Mochi's was yellow. She'd had it one week, and she talked to it more than to me.
S(5, (t, d) => { md('day'); A(mochi, -24.2, -12.2, 0.2, 0.16); face(mochi, 'happy'); holdB(mochi, BAL.sunny, t, { arm: 'aR', sh: -1.0, el: -0.2, out: 0.12, fwd: 0.18 }); lookUp(mochi, 0.55); push([-22.0, 3.6, -3.0, -24.1, 6.6, -12.2, 50], [-22.4, 3.7, -3.8, -24.1, 6.6, -12.2, 50], t, d); });
S(5, (t, d) => { md('day'); A(mochi, -24.2, -12.2, 1.1, 0.16); face(mochi, ((t * 4) | 0) % 2 ? 'happy' : 'cattalk'); holdB(mochi, BAL.sunny, t, { arm: 'aL', sh: -1.0, el: -0.2, out: 0.1, fwd: 0.25 }); lookUp(mochi, 0.5);
  A(milo, -27.6, -13.4, 0.6, 0); face(milo, 'flat'); holdB(milo, BAL.milo, t, { arm: 'aL' }); still([-25.4, 5.0, -0.8, -25.6, 6.2, -12, 54]); }, 'talked');
// 6 His name is Sunny. He likes the wind.
S(6, (t, d) => { md('day'); A(mochi, -24.2, -12.2, 0.35, 0.16); face(mochi, 'happy'); holdB(mochi, BAL.sunny, t, { arm: 'aR', sh: -1.05, el: -0.2, out: 0.05, fwd: 0.3, sway: 0.1 }); lookUp(mochi, 0.15); frameB(mochi, BAL.sunny, t, d, { dist: 8.6, yaw: 0.0, w: 0.4, fov: 42, push: 0.4 }); });
// 7 On Saturday, the whole town went to the fair. Mister Pell ran the ring toss, like every year.
S(7, (t, d) => { md('fair'); crowd(t); pellBooth(t); mochiAtBooth(t); sunnyHeld(t); miloAtBooth(t); friends(t); grownups(t); greyNorth(); push([FX + 3, 14.5, 36, FX - 2, 8, -22, 50], [FX + 2, 13.5, 32, FX - 2, 8, -22, 50], t, d); });
S(7, (t, d) => { md('fair'); pellBooth(t, 'happy'); pellRings(0.55); crowd(t); push([FX + 1.4, 6.6, 5.0, FX + 1.2, 6.9, -10, 46], [FX + 1.3, 6.6, 3.8, FX + 1.2, 6.9, -10, 46], t, d); }, 'Mister');
// 8 Three rings, one ticket. Nobody wins. Nobody has ever won.
S(8, (t, d) => { md('fair'); pellBooth(t, 'happy'); walker.aR.sh.rotation.set(-2.05, 0, -0.08); walker.aR.el.rotation.set(-0.25, 0, 0); pellRings(-1); cu(walker, t, d, { dist: 9.6, yaw: 0.1, up: 0.0, ty: 0.2, fov: 44, push: 0.5 }); });
S(8, (t, d) => { md('fair'); pellBooth(t, 'smile'); walker.neck.rotation.y = 0.5; push([FX - 2.2, 7.0, -5.0, FX - 2.4, 6.6, -12.6, 44], [FX - 2.2, 6.9, -5.8, FX - 2.4, 6.6, -12.6, 44], t, d); }, 'Nobody', 1);
// 9 Mochi won. On her very first ring.
S(9, (t, d) => { md('fair'); pellBooth(t, 'flat'); mochiAtBooth(t, 'happy'); sunnyHeld(t); miloAtBooth(t); const k = clamp((t - 0.05) / 0.3); mochi.aR.sh.rotation.set(lerp(-0.4, -1.9, eo(k)), 0, 0.05); mochi.aR.el.rotation.set(-0.2, 0, 0);
  const a = fist(mochi, 'aR'), b = PEGWIN.clone(), u = clamp((t - 0.32) / 0.6); if (t < 0.32) { RINGS[0].visible = true; RINGS[0].position.copy(a); RINGS[0].rotation.set(1.2, 0, 0); } else if (u < 1) ringFly(RINGS[0], a, b, u, 1.6); else { RINGS[0].visible = true; RINGS[0].position.copy(b); RINGS[0].rotation.set(PI / 2, 0, 0); }
  still([FX - 6.5, 9.6, -3.0, FX - 1.4, 4.0, -10.6, 46]); });
S(9, (t, d) => { md('fair'); pellBooth(t, 'shock'); RINGS[0].visible = true; RINGS[0].position.copy(PEGWIN); RINGS[0].rotation.set(PI / 2, 0, 0); push([PEGWIN.x - 0.8, 6.4, -7.0, PEGWIN.x + 0.4, 4.0, PEGWIN.z, 36], [PEGWIN.x - 0.7, 6.2, -7.4, PEGWIN.x + 0.4, 4.0, PEGWIN.z, 34], t, d); }, 'On');
// 10 She threw her arms up to cheer. Both arms.
S(10, (t, d) => { md('fair'); mochiCheer(t, 'happy'); const k = ramp(t, 0.05, 0.3); mochi.aR.sh.rotation.set(lerp(-0.3, -2.8, k), 0, 0.2); mochi.aR.el.rotation.set(-0.2, 0, 0); sunnyHeld(t, { fwd: 0.1, out: 0.3 }); pellBooth(t, 'shock'); miloNear(t, 'happy');
  frameB(mochi, BAL.sunny, t, d, { dist: 10.5, yaw: 0.1, w: 0.35, fov: 46 }); });
S(10, (t, d) => { md('fair'); mochiCheer(t, 'happy'); const u = _T - T_REL(), k = ramp(t, 0.0, 0.25); mochi.aR.sh.rotation.set(-2.8, 0, 0.2); mochi.aR.el.rotation.set(-0.2, 0, 0);
  mochi.aL.sh.rotation.set(lerp(-0.55, -2.85, k), 0, lerp(-0.14, -0.22, k)); mochi.aL.el.rotation.set(-0.2 * k, 0, 0); if (u < 0) holdB(mochi, BAL.sunny, t, { arm: 'aL', keep: true, fwd: 0.1, out: 0.3 }); else sunnyFree(u);
  pellBooth(t, 'shock'); const h = headP(mochi); still([h.x + 3.6, h.y - 2.2, h.z + 8.2, h.x + 0.2, h.y + 2.0, h.z, 50]); }, 'Both');
// 11 Sunny! No!
S(11, (t, d) => { md('fair'); mochiCheer(t, 'shock'); armsUpP(mochi, 1, sin(t * 14) * 0.1); sunnyFree(_T - T_REL()); greyNorth(); const h = headP(mochi); cam([h.x + 1.4, 1.6, h.z + 5.4, h.x - 0.3, h.y + 3.2, h.z - 1.0, 54]); });
// 12 He went straight up. Past the tent. Past the trees. I jumped for the string, and missed it by this much.
S(12, (t, d) => { md('fair'); crowd(t, { look: true }); pellBooth(t, 'shock'); lookUp(walker, 0.6); mochiCheer(t, 'shock'); armsUpP(mochi, 0.6); miloNear(t, 'shock'); lookUp(milo, 0.5); friends(t, 'shock'); lookUp(zara, 0.5); lookUp(dash, 0.5); sunnyFree(_T - T_REL()); greyNorth();
  const p = rise(_T - T_REL()); cam([FX + 1.5, 2.4, 9.5, FX - 1, Math.max(7, p.y - 1.5), p.z, 54]); });
S(12, (t, d) => { md('fair'); freeB(BAL.sunny, V(FX - 21 + t * 0.2, 14 + t * 2.4, -30 - t * 0.4), _T, 1.3); greyNorth(); still([FX - 8, 4, 0, FX - 21, 16, -31, 46]); }, 'Past');
S(12, (t, d) => { md('fair'); freeB(BAL.sunny, V(FX + 42 + t * 0.3, 13 + t * 2.6, 10), _T, 1.3); still([FX + 32, 2.2, 22, FX + 41, 12, 9, 52]); }, 'Past', 1);
S(12, (t, d) => { md('fair'); mochiCheer(t, 'shock'); armsUpP(mochi, 0.8); lookUp(mochi, 0.5); const jt = t - 0.15, air = jt > 0 && jt < 0.7 ? sin(jt / 0.7 * PI) * 1.4 : 0;
  A(milo, MILO2[0] + 0.6, MILO2[1], MILO2[2], FY); face(milo, 'shock'); milo.aR.sh.rotation.set(-2.9, 0, 0.12); milo.aR.el.rotation.set(-0.1, 0, 0); milo.air = air; lookUp(milo, 0.5);
  holdB(milo, BAL.milo, t, { arm: 'aL', sh: -0.4, fwd: 0.1 }); const f = fist(milo, 'aR'); const tip = V(f.x + 0.4, f.y + 0.4 + Math.max(0, t - 0.5) * 2.2, f.z - 0.2); freeB(BAL.sunny, tip.clone().add(V(0, 3.4, 0)), _T, 1.3);
  still([MILO2[0] + 3.6, 4.6, MILO2[1] + 13.5, MILO2[0] + 1.6, 8.0, MILO2[1], 52]); }, 'jumped');
// 13 I was sure we were in the worst trouble of our lives. I waited for the yelling.
S(13, (t, d) => { md('fair'); miloNear(t, 'shock'); milo.neck.rotation.y = sin(t * 2.2) * 0.45; mochiCheer(t, 'catsad'); lookUp(mochi, 0.4); grownups(t, { f: 'flat' }); cu(milo, t, d, { dist: 8.0, yaw: 0.25, up: 0.2, ty: 0.0, fov: 42, push: 0.6 }); });
S(13, (t, d) => { md('fair'); miloNear(t, t < 0.3 ? 'shock' : 'blink'); milo.body.rotation.x = 0.12; milo.neck.rotation.x = 0.15; cu(milo, t, d, { dist: 6.8, yaw: -0.2, up: -0.2, ty: -0.1, fov: 38, push: 0.4 }); }, 'waited');
// 14 Nobody yelled. The music stopped. All over the fair, the grown-ups went quiet, and looked up.
S(14, (t, d) => { md('fair'); crowd(t, { look: true, lookAt: 1.0 }); grownups(t, { f: 'flat', look: true, lookAt: 1.2 }); miloNear(t, 'shock'); milo.neck.rotation.y = -0.6; mochiCheer(t, 'catsad'); friends(t, 'shock'); BOOTHSIDE(t, d); });
S(14, (t, d) => { md('fair'); crowd(t, { look: true }); grownups(t, { f: 'flat', look: true }); pellBooth(t, 'flat'); lookUp(walker, 0.5); miloNear(t, 'flat'); lookUp(milo, 0.4); mochiCheer(t, 'catsad'); lookUp(mochi, 0.4); friends(t, 'flat'); greyNorth();
  push([FX + 26, 24, 26, FX, 2, -3, 46], [FX + 24, 23, 24, FX, 2, -3, 46], t, d); }, 'All');
// 15 The mailman bowed his head. Mister Pell took off his hat. Mom held Mochi, and nobody said a word until Sunny was just a dot.
S(15, (t, d) => { md('fair'); A(mail, 609.5, 1.0, PI + 0.7, FY); face(mail, 'sad'); mail.neck.rotation.x = 0.42 * ramp(t, 0.3, 0.8); crowd(t, { look: true }); cu(mail, t, d, { dist: 7.6, yaw: -0.3, ty: -0.2, fov: 40, push: 0.4 }); });
S(15, (t, d) => { md('fair'); pellBooth(t, 'sad'); const k = ramp(t, 0.15, 0.6); WK.straw.visible = false; walker.neck.rotation.x = 0.25;
  walker.aR.sh.rotation.set(lerp(-1.7, -2.75, k), 0, 0.22); walker.aR.el.rotation.set(-0.15, 0, 0); const p = fist(walker, 'aR'), h = headP(walker);
  WK.handStraw.visible = true; WK.handStraw.position.set(h.x, lerp(h.y + 0.85, h.y + 1.75, k), h.z - 0.05); WK.handStraw.rotation.set(0.15 * k, 0, -0.18 * k);
  cu(walker, t, d, { dist: 10.5, yaw: 0.3, up: 0.4, ty: 0.2, fov: 44, push: 0.3 }); }, 'Mister');
S(15, (t, d) => { md('fair'); mochiCheer(t, 'catsad'); lookUp(mochi, 0.5); const f = V(sin(CHEER[2]), 0, cos(CHEER[2])); A(mom, CHEER[0] - f.x * 2.3, CHEER[1] - f.z * 2.3, CHEER[2], FY); face(mom, 'sad'); lookUp(mom, 0.5);
  for (const [a, s] of [[mom.aR, 1], [mom.aL, -1]]) { a.sh.rotation.set(-0.9, 0, s * 0.07); a.el.rotation.set(-0.62, 0, 0); }
  const h = headP(mochi); push([h.x - 5.6, h.y + 0.6, h.z + 6.6, h.x - 0.4, h.y + 0.2, h.z - 1.0, 46], [h.x - 5.2, h.y + 0.6, h.z + 6.0, h.x - 0.4, h.y + 0.2, h.z - 1.0, 46], t, d); }, 'Mom');
S(15, (t, d) => { md('fair'); freeB(BAL.sunny, V(FX + 4, 60 + t * 2, -40), _T, 1.3); still([FX - 1, 3, 6, FX + 4, 62, -40, 30]); }, 'until');
// 16 Don't cry, dear. He won't be lonely.
S(16, (t, d) => { md('fair'); A(gran, 595.5, 3.0, PI + 0.3, FY); face(gran, 'granny'); lookUp(gran, 0.3 * (1 - ramp(t, 0.6, 0.6))); gran.neck.rotation.y = -0.35 * ramp(t, 0.6, 0.6); cu(gran, t, d, { dist: 7.4, yaw: 0.2, ty: 0.1, fov: 38, push: 0.4 }); });
// 17 Nobody would tell us where balloons go. So Zara, Dash and I took Grandpa's old telescope up the big hill.
S(17, (t, d) => { md('fair'); grownups(t, { f: 'flat', look: true }); crowd(t, { look: true }); miloNear(t, 'flat'); milo.neck.rotation.y = -0.4; mochiCheer(t, 'catsad'); friends(t, 'flat'); greyNorth(); push([FX - 22, 22, 20, FX, 2, -2, 46], [FX - 21, 21.5, 19, FX, 2, -2, 46], t, d); });
S(17, (t, d) => { md('day'); const u = t * 1.1; telescope(HT.x, HT.z, 0, 0.55);
  for (const [c, key, dx, ph] of [[milo, 'milo', -4.6, 0], [zara, 'zara', 0.6, 0.7], [dash, 'dashR', 4.8, 1.4]]) { const z = HILL.z + 22 - u - (c === zara ? 1.2 : 0), x = HILL.x + dx; onHill(c, x, z, PI, 'happy'); walkB(c, t, ph); holdB(c, BAL[key], t, { arm: c === dash ? 'aR' : 'aL', sh: -0.45, fwd: 0.2 }); c.body.rotation.x = 0.12; }
  holdB(dash, BAL.dashY, t, { arm: 'aL', sh: -0.45, fwd: 0.2 }); greyNorth(); const z = HILL.z + 21.4 - u, y = hillY(HILL.x, z); cam([HILL.x - 15, y + 4.5, z + 5, HILL.x + 0.6, y + 4.2, z - 0.5, 50]); }, 'So');
// 18 Up past the clouds, they freeze and pop. That is just science.
S(18, (t, d) => { md('day'); telescope(HT.x, HT.z, 0, 0.55); const e = eyepiece(); onHill(zara, e.x + 2.2, e.z + 1.0, 0.45, 'smile'); holdB(zara, BAL.zara, t, { arm: 'aL', fwd: 0.1 }); greyNorth(); frameB(zara, BAL.zara, t, d, { dist: 9.0, yaw: -0.25, w: 0.3, fov: 44, push: 0.5 }); });
// 19 Or aliens. Aliens love yellow.
S(19, (t, d) => { md('day'); telescope(HT.x, HT.z, 0, 0.55); onHill(dash, HILL.x + 5.6, HILL.z + 3.2, -0.3, 'smile'); holdB(dash, BAL.dashR, t, { arm: 'aR' }); holdB(dash, BAL.dashY, t, { arm: 'aL' }); lookUp(dash, 0.15); frameB(dash, BAL.dashY, t, d, { dist: 10.4, yaw: 0.1, w: 0.4, fov: 46, push: 0.4 }); });
// 20 We looked until our eyes hurt. Nothing. Just sky, and one grey cloud that never moved.
S(20, (t, d) => { md('day'); telescope(HT.x, HT.z, 0, 0.55); atScope(milo, 'flat'); holdB(milo, BAL.milo, t, { arm: 'aR', sh: -0.3, fwd: 0.3 }); onHill(zara, HILL.x - 4.2, HILL.z + 3.4, PI - 0.4, 'flat'); holdB(zara, BAL.zara, t, { arm: 'aL' }); lookUp(zara, 0.45); greyNorth();
  const e = eyepiece(); cam([e.x + 4.8, e.y + 0.5, e.z - 1.8, e.x - 0.2, e.y + 0.1, e.z + 0.4, 42]); });
S(20, (t, d) => { md('day'); SCOPE.style.display = 'block'; greyNorth(); still([FX + 1.5, 24, -152, FX + 10 + t * 4, 300, -200, 22]); }, 'Nothing');
S(20, (t, d) => { md('day'); telescope(HT.x, HT.z, 0, 0.55); atScope(zara, 'flat'); holdB(zara, BAL.zara, t, { arm: 'aL', sh: -0.3, fwd: 0.3 });
  onHill(milo, HILL.x - 3.4, HILL.z + 1.6, PI - 0.35, 'flat'); holdB(milo, BAL.milo, t, { arm: 'aR', fwd: 0.2 }); lookUp(milo, 0.55); onHill(dash, HILL.x + 6.8, HILL.z + 2.2, PI + 0.4, 'flat'); holdB(dash, BAL.dashR, t, { arm: 'aR', fwd: 0.2 }); holdB(dash, BAL.dashY, t, { arm: 'aL', fwd: 0.2 }); lookUp(dash, 0.5);
  greyNorth(); push([HILL.x + 1, HILL.h + 3.4, HILL.z + 14, FX + 40, 90, -330, 56], [HILL.x + 1, HILL.h + 3.2, HILL.z + 13, FX + 40, 92, -330, 56], t, d); }, 'grey');
// 21 That night, Mochi lay awake, looking at her empty wrist.
S(21, (t, d) => { night(); mochiLies('catsad'); mochi.neck.rotation.y = 0.2; miloSitsUp(t, 'flat', 0); milo.neck.rotation.y = -0.6; push([811.6, 12.2, 403.2, 799.0, 2.6, 391.2, 52], [811.2, 12.0, 402.6, 799.0, 2.6, 391.2, 52], t, d); });
S(21, (t, d) => { night(); mochiLies('catsad', { up: 1 }); push([BEDS.mochi + 1.4, 8.8, 395.6, BEDS.mochi + 0.5, 3.8, 390.6, 46], [BEDS.mochi + 1.3, 8.6, 395.2, BEDS.mochi + 0.5, 3.8, 390.6, 46], t, d); }, 'looking');
// 22 He doesn't even have a coat.
S(22, (t, d) => { night(); mochiLies('catsad', { up: 1 }); still([BEDS.mochi + 0.8, 7.6, 392.4, BEDS.mochi + 0.1, 2.8, 390.4, 38]); });
// 23 She cried herself to sleep. I checked my own string. Then I tied it twice more, just in case.
S(23, (t, d) => { night(); mochiLies('sleep'); push([BEDS.mochi + 2.6, 8.2, 396.2, BEDS.mochi, 2.9, 390.8, 40], [BEDS.mochi + 2.4, 8.0, 395.6, BEDS.mochi, 2.9, 390.8, 40], t, d); });
S(23, (t, d) => { night(); miloSitsUp(t, 'flat', 1); push([804.2, 6.4, 398.6, 806.6, 7.4, 391.0, 50], [804.4, 6.4, 398.0, 806.6, 7.6, 391.0, 50], t, d); }, 'checked');
S(23, (t, d) => { night(); miloSitsUp(t, 'flat', 1); if (t > 0.35) band(1, milo, 'aR', -0.36); if (t > 0.85) band(2, milo, 'aR', -0.12); const w = wristP(milo, 'aR'); still([w.x - 3.4, w.y + 0.5, w.z + 5.8, w.x - 0.6, w.y - 0.2, w.z, 42]); }, 'twice');
// 24 In the morning, Mochi screamed.
S(24, (t, d) => { morning(); A(mochi, -21.2, -17.0, 0.7, PORCH); face(mochi, 'shock'); armsUpP(mochi, 0.5, sin(t * 18) * 0.1); greyB(t); push([-13.5, 7.5, 4.0, -21.0, 5.2, -18, 48], [-14.0, 7.3, 2.6, -21.0, 5.2, -18, 48], t, d); });
// 25 Milo! Come look!
S(25, (t, d) => { morning(); A(mochi, -20.4, -16.9, -1.2, PORCH); face(mochi, 'shock'); mochi.aR.sh.rotation.set(-1.4, 0, -0.1); greyB(t); cu(mochi, t, d, { dist: 7.2, yaw: 0.5, ty: 0.2, fov: 40, push: 0.4 }); });
// 26 A balloon was tied to our porch rail. Not yellow. Grey. A little tired, like it had come a long way.
S(26, (t, d) => { morning(); A(mochi, -20.3, -16.6, PI / 2 - 0.2, PORCH); face(mochi, 'shock'); A(milo, -23.9, -17.0, PI / 2 + 0.25, PORCH); face(milo, 'shock'); greyB(t);
  push([-12.6, 5.6, -6.4, -19.2, 4.8, -17.6, 48], [-13.2, 5.4, -7.4, -19.2, 4.8, -17.6, 48], t, d); });
S(26, (t, d) => { morning(); const k = greyB(t); cam([k.x + 2.0, k.y + 1.2, k.z + 7.4, k.x - 0.4, k.y + 0.2, k.z, 40]); }, 'Grey');
S(26, (t, d) => { morning(); greyB(t); push([-14.8, 2.0, -11.8, -16.6, 6.8, -16.9, 44], [-14.6, 2.1, -12.4, -16.6, 6.8, -16.9, 44], t, d); }, 'little');
// 27 On the string was a tag, in tiny, curly handwriting. Grandma read it out loud.
S(27, (t, d) => { morning(); greyB(t, { tagRy: 0.1 }); TAG.updateWorldMatrix(true, false); const p = wpos(TAG); push([p.x + 0.6, p.y + 0.25, p.z + 7.6, p.x, p.y, p.z, 26], [p.x + 0.5, p.y + 0.2, p.z + 7.0, p.x, p.y, p.z, 26], t, d); });
S(27, (t, d) => { morning(); greyB(t); A(gran, -19.8, -16.6, 0.8, PORCH); face(gran, 'granny'); gran.neck.rotation.x = 0.3; A(mochi, -23.0, -16.8, PI / 2 + 0.2, PORCH); face(mochi, 'cat'); A(milo, -26.2, -17.0, PI / 2, PORCH); face(milo, 'flat');
  push([-14.6, 5.4, -9.4, -19.4, 4.8, -17.6, 46], [-15.0, 5.3, -10.2, -19.4, 4.8, -17.6, 46], t, d); }, 'Grandma');
// 28 Thank you. Ours are all grey up here.
S(28, (t, d) => { morning(); greyB(t); A(gran, -19.8, -16.6, 0.8, PORCH); face(gran, 'granny'); gran.neck.rotation.x = 0.28; cu(gran, t, d, { dist: 6.8, yaw: -0.5, up: 0.0, ty: -0.4, fov: 40, push: 0.3 }); });
// 29 She read it twice. Then she smiled, the way she smiles at old photos.
S(29, (t, d) => { morning(); greyB(t); A(gran, -19.8, -16.6, 0.8, PORCH); face(gran, 'granny'); gran.neck.rotation.x = lerp(0.3, -0.25, ramp(t, 1.0, 0.9)); A(mochi, -23.0, -16.8, PI / 2 + 0.2, PORCH); face(mochi, 'cat');
  push([-16.4, 5.0, -10.2, -19.8, 5.2, -16.6, 44], [-16.6, 5.0, -10.8, -19.8, 5.2, -16.6, 44], t, d); });
S(29, (t, d) => { morning(); A(gran, -19.8, -16.6, 0.8, PORCH); face(gran, 'granny'); lookUp(gran, 0.3); cu(gran, t, d, { dist: 6.2, yaw: -0.6, ty: 0.2, fov: 36, push: 0.3 }); }, 'smiled');
// 30 Your grandpa always did like yellow.
S(30, (t, d) => { morning(); greyB(t); A(gran, -19.8, -16.5, -1.5, PORCH); face(gran, 'granny'); gran.neck.rotation.x = 0.22; A(mochi, -22.6, -16.6, 0.35, PORCH); face(mochi, 'cat'); mochi.neck.rotation.set(-0.25, 0.6, 0);
  still([-24.2, 5.4, -10.2, -21.2, 5.1, -16.6, 42]); });
// 31 Nobody said anything. Then Dash held out one of his strings. The yellow one.
const dashGives = (t, k) => { A(dash, -22.4, -12.6, PI + 0.15, 0.16); face(dash, 'smile'); holdB(dash, BAL.dashR, t, { arm: 'aR' }); holdB(dash, BAL.dashY, t, { arm: 'aL', sh: lerp(-0.55, -1.35, k), el: -0.15, out: 0.1, fwd: 0.3 }); };
S(31, (t, d) => { morning(); greyB(t); A(gran, -19.8, -16.6, 0.8, PORCH); face(gran, 'granny'); A(mochi, -23.0, -16.7, 0.1, PORCH); face(mochi, 'cat'); A(milo, -27.0, -17.0, 0.35, PORCH); face(milo, 'flat');
  dashGives(t, 0); kid(zara, -27.6, -13.0, PI - 0.3, 0.16, 'zara', 'aL', t, 'flat'); push([-15.4, 7.4, -5.0, -23.4, 4.8, -15.4, 48], [-15.8, 7.2, -5.8, -23.4, 4.8, -15.4, 48], t, d); });
S(31, (t, d) => { morning(); dashGives(t, ramp(t, 0.1, 0.6)); A(mochi, -23.0, -16.7, 0.1, PORCH); face(mochi, 'cat'); push([-20.4, 6.6, -17.6, -22.6, 5.8, -12.6, 54], [-20.5, 6.6, -17.8, -22.6, 5.8, -12.6, 54], t, d); }, 'Then');
S(31, (t, d) => { morning(); dashGives(t, 1); const k = BAL.dashY.g.position; cam([k.x + 2.2, k.y + 1.0, k.z + 4.8, k.x, k.y + 1.0, k.z, 34]); }, 'yellow');
// 32 Take it. Balance is overrated.
S(32, (t, d) => { morning(); dashGives(t, 1); cu(dash, t, d, { dist: 8.2, yaw: 0.3, ty: 0.3, fov: 42, push: 0.4 }); });
// 33 Mochi wrote a note in her biggest letters, and tied it on. Then she walked down the steps, and she opened her hand. On purpose.
const noteB = (t, a, o = {}) => { const k = floatB(BAL.dashY, a, o.dir || V(0.15, 1, 0.1), 3.4, t, 4, 0.06); tagOn(NOTE, a, k, 0.45, o.ry ?? 0.2); return k; };
S(33, (t, d) => { morning(); A(mochi, -23.0, -16.9, 0.25, PORCH); face(mochi, 'happy'); mochi.aR.sh.rotation.set(-1.25, 0, -0.1); mochi.aR.el.rotation.set(-0.5, 0, 0); mochi.neck.rotation.x = 0.3; const p = fist(mochi, 'aR');
  NOTE.visible = true; NOTE.position.copy(p).add(V(-0.1, 0.55, 0.32)); NOTE.rotation.set(-0.3, 0.25, 0); holdB(mochi, BAL.dashY, t, { arm: 'aL', sh: -0.5, out: 0.3 }); cu(mochi, t, d, { dist: 6.8, yaw: 0.2, up: 0.3, ty: -0.6, fov: 40, push: 0.4 }); });
S(33, (t, d) => { morning(); A(mochi, -23.0, -16.9, 0.25, PORCH); face(mochi, 'happy'); mochi.aL.sh.rotation.set(-1.0, 0, -0.1); mochi.aL.el.rotation.set(-0.3, 0, 0); noteB(t, fist(mochi, 'aL')); mochi.neck.rotation.x = -0.2;
  const p = wpos(NOTE); cam([p.x + 1.8, p.y + 0.9, p.z + 6.6, p.x - 0.2, p.y + 0.6, p.z, 40]); }, 'tied');
S(33, (t, d) => { morning(); const z = lerp(-16.9, -12.6, clamp(t / (d * 0.92))), y = stepY(z); A(mochi, PX + 0.2, z, 0, y); walkB(mochi, t); face(mochi, 'happy'); noteB(t, fist(mochi, 'aL'));
  A(gran, -19.8, -16.6, 0.8, PORCH); face(gran, 'granny'); A(milo, -27.2, -17.4, 0.3, PORCH); face(milo, 'smile'); kid(zara, -29.2, -13.8, PI - 0.9, 0.16, 'zara', 'aL', t, 'smile'); A(dash, -18.6, -13.4, -0.5, 0.16); face(dash, 'smile'); holdB(dash, BAL.dashR, t, { arm: 'aR' });
  greyB(t, { tag: false }); push([-25.0, 4.2, -4.0, -23.8, 5.2, -14.6, 50], [-25.0, 4.0, -5.0, -23.8, 5.2, -14.6, 50], t, d); }, 'walked');
// the yellow balloon, once let go: it rises from Mochi's hand toward the grey cloud
const GOAL = V(-31, 140, -122), LET = () => WT(33, 'purpose');
const yellowAt = (u) => { const a = V(PX + 0.3, 9.6, -13.0), f = 1 - Math.exp(-u / 22) + u * 0.004; return a.lerp(GOAL, Math.min(1, f)).add(V(0, 1.2 * u * Math.exp(-u / 3), 0)); };
S(33, (t, d) => { morning(); A(mochi, PX + 0.2, -12.6, PI + 0.1, 0.16); face(mochi, 'happy'); const k = ramp(t, 0.0, 0.5); mochi.aL.sh.rotation.set(lerp(-0.6, -2.6, k), 0, -0.2); mochi.aL.el.rotation.set(-0.1, 0, 0); lookUp(mochi, 0.4 * k);
  if (_T < LET()) noteB(t, fist(mochi, 'aL'), { dir: V(0, 1, -0.1) }); else { const u = _T - LET(); const a = fist(mochi, 'aL'); const kn = a.clone().add(V(0, 3.4, -0.34)).lerp(yellowAt(u), clamp(u / 1.2)).add(V(0, 1.3 * u, 0)); freeB(BAL.dashY, kn, _T, 4); tagOn(NOTE, kn.clone().add(V(0, -3.4, 0)), kn, 0.3, 0.2); }
  push([PX + 1.4, 2.2, -6.6, PX + 0.2, 7.6, -13.2, 52], [PX + 1.3, 2.0, -7.4, PX + 0.2, 7.8, -13.2, 52], t, d); }, 'opened');
// 34 Up it went, past the trees, toward that one grey cloud.
const finalFam = () => { A(mochi, PX + 0.2, -12.6, PI + 0.1, 0.16); face(mochi, 'happy'); armsUpP(mochi, 0.15); lookUp(mochi, 0.55); A(gran, -19.8, -16.6, 0.8, PORCH); face(gran, 'granny'); lookUp(gran, 0.4); A(milo, -27.2, -17.4, 0.3, PORCH); face(milo, 'happy'); lookUp(milo, 0.45); };
S(34, (t, d) => { morning(); finalFam(); kid(zara, -29.2, -13.8, PI - 0.9, 0.16, 'zara', 'aL', t, 'happy'); lookUp(zara, 0.5); A(dash, -18.6, -13.4, -0.5, 0.16); face(dash, 'smile'); holdB(dash, BAL.dashR, t, { arm: 'aR' }); greyB(t, { tag: false }); greyTown();
  const u = _T - LET(); const kn = yellowAt(u); freeB(BAL.dashY, kn, _T, 4); tagOn(NOTE, kn.clone().add(V(0, -3.4, 0)), kn, 0.3, 0.2); push([-12, 2.4, 2.0, -24, 14, -18, 54], [-12.5, 2.4, 1.0, -24, 15, -18, 54], t, d); });
S(34, (t, d) => { morning(); greyTown(); const u = _T - LET(); freeB(BAL.dashY, yellowAt(u), _T, 4); still([-24, 1.6, 4, -28, 128, -122, 44]); }, 'toward');
// 35 And for the first time all week, the cloud moved.
S(35, (t, d) => { morning(); const k = sm(clamp((t - 0.8) / (d - 1.2))); greyTown(k); GREYM.color.set('#9aa1ad').lerp(new THREE.Color('#f2f4f8'), k * 0.55); const u = _T - LET(); freeB(BAL.dashY, yellowAt(u), _T, 4);
  still([-24, 1.6, 4, -27 + k * 8, 132, -122, 44]); });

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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => walker, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { gran: 'grannyshock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'cattalk' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; let mf = MOUTH[l.spk]; if (c === mochi && c.faces.catsad.visible) mf = 'catsadtalk'; if (mf && open) face(c, mf); }
// sets built far down the x axis (the fair, the hill, the bedroom) never show on the town's horizon, and the town never shows behind them
let FARSET = null, TOWNSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; TOWNSET = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), ...SOFT, ...DYNP, GREY, WK.handStraw]);
    scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o) || o === sun.target) return; b.setFromObject(o); if (b.isEmpty()) return; if (b.min.x > 250) FARSET.push(o); else if (b.max.x < 240 && b.min.x > -420) TOWNSET.push(o); }); }
  const set = camera.position.x < 230 ? FARSET : camera.position.x > 330 ? TOWNSET : [];
  for (const o of set) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28; SCOPE.style.display = 'none'; GREYM.color.set('#9aa1ad');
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
