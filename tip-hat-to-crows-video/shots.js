// ====================== EVERYONE TIPS THEIR HAT TO THE CROWS: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const sunFrom = (dx, dy, dz) => sun.position.set(sun.target.position.x + dx, dy, sun.target.position.z + dz);
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(t / d)));
const ROAD = 0.12, WALK = 0.3, PORCH = 1.2, SWZ = -7.7;
function md(name) { mood(name); }
const NORTH = () => sunFrom(-18, 46, -40);                                  // light on faces that look at the fences (north)
const ryTo = (fx, fz, tx, tz) => Math.atan2(tx - fx, tz - fz);
let POST = [];                                                              // things placed after the cast is grounded (crows on heads)
const after = (fn) => POST.push(fn);
const wear = (...cs) => cs.forEach(c => { const h = HATS.get(c); if (h) h.pivot.visible = true; });
const topOf = (c, up = 1.47) => c.neck.localToWorld(new THREE.Vector3(0, up, 0));
function street(t, o = {}) { md(o.mood || 'day'); return fenceCrows(t, -86, -12, o); }
const stand = (c, x, z, ry, f = 'smile', y = WALK) => { A(c, x, z, ry, y); face(c, f); return c; };
function walker(c, x0, v, t, z = SWZ, f = 'smile', amp = 0.4) { const x = x0 + v * t; A(c, x, z, v > 0 ? PI / 2 : -PI / 2, WALK); walkP(c, t, 5, amp); face(c, f); return x; }
// the big crow on top of someone's head (after grounding)
const _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
function onHead(c, o = {}) { after(() => { c.root.updateMatrixWorld(true); const p = topOf(c, 1.56); c.neck.getWorldQuaternion(_q); _e.setFromQuaternion(_q, 'YXZ'); poseCrow(BIG, p.x, p.y, p.z, _e.y + (o.ry ?? 0), { pitch: _e.x, t: o.t ?? 0, fluff: o.fluff ?? 0, bow: o.bow ?? 0, look: o.look ?? 0, tilt: o.tilt ?? 0, still: true, sit: o.sit }); if (o.sit) { BIG.legs.visible = false; BIG.body.position.y = 0.62 - 0.24 * o.sit; } }); }
// the big crow carrying a hat in its feet
const CARRY = { cap: hatMesh('cap'), straw: hatMesh('straw') }; for (const k in CARRY) { const h = CARRY[k]; h.scale.setScalar(1 / 1.6); h.position.set(0, -0.5, 0.1); h.rotation.x = 0.15; h.visible = false; BIG.g.add(h); }
const carry = (k) => { for (const n in CARRY) CARRY[n].visible = n === k; };
// a hat or twig falling from y0 to y1 at (x, z)
function drop(o, x, z, y0, y1, u, spin = 1) { const k = Math.min(1, Math.max(0, u)); o.visible = u > 0; o.position.set(x + sin(k * 7) * 0.3 * (1 - k), lerp(y0, y1, k * k), z); o.rotation.set(spin * k * 4, spin * k * 2, spin * k * 3 * (1 - k)); }
const FALLH = ['straw', 'bowler', 'fancy', 'top', 'wool'].map(k => { const h = hatMesh(k); h.visible = false; h.scale.setScalar(0.8); scene.add(h); return h; });
const MILOX = -24;                                                          // Milo's front gate
const HBX = -50, PELLX = -74;                                               // the blue house, Mister Pell's

// ====================== the shots ======================
// 0 In this town, everyone tips their hat to the crows.
S(0, (t, d, wt) => { street(t, { watch: [-44.2, -8.6] }); stand(t2, -44.2, SWZ + 0.15, PI * 0.78, 'happy'); tipHat(t2, (t - wt('tips') + 0.3) / 1.6);
  push([-33.0, 5.6, 1.6, -44.6, 3.2, -9.4, 44], [-33.6, 5.5, 1.0, -44.6, 3.2, -9.4, 44], t, d); });
S(0, (t, d) => { street(t, { watch: [-27, -2] }); push([-27.6, 3.0, -6.0, -29.6, 2.6, -11.4, 32], [-27.8, 2.95, -6.6, -29.6, 2.6, -11.4, 32], t, d); }, 'crows');
// 1 Every fence on our street has crows on it. And every morning, everybody who walks past tips their hat and says good morning.
S(1, (t, d) => { street(t); lampCrows(t); shadowHalf = 60; push([-8, 22, 18, -46, 0, -12, 46], [-10, 21, 16, -46, 0, -12, 46], t, d); });
S(1, (t, d, wt) => { const t0 = wt('tips') - 0.5; street(t, { watch: [-30, -8.6] }); const x1 = t < t0 ? walker(k1, -36, 1.5, t) : (stand(k1, -36 + 1.5 * t0, SWZ, PI * 0.85, 'happy'), 0); if (t >= t0) tipHat(k1, (t - t0) / 1.5);
  const x2 = t < t0 + 0.3 ? walker(k2, -40.8, 1.5, t, SWZ - 0.3) : (stand(k2, -40.8 + 1.5 * (t0 + 0.3), SWZ - 0.3, PI * 0.85, 'happy'), 0); if (t >= t0 + 0.3) tipHat(k2, (t - t0 - 0.3) / 1.5);
  push([-25.4, 5.2, 2.0, -35.4, 3.0, -9.4, 46], [-25.8, 5.1, 1.6, -35.4, 3.0, -9.4, 46], t, d); }, 'everybody');
S(1, (t, d) => { street(t, { watch: [-44.2, -8.6] }); stand(t2, -44.2, SWZ + 0.15, PI * 0.9, 'happy'); tipHat(t2, 0.5); t2.neck.rotation.x += 0.05 * sin(t * 4); cu(t2, t, d, { dist: 11, yaw: 0.4, ty: -1.5, up: 0.4, fov: 44, push: 0.5 }); NORTH(); }, 'good');
// 2 The mailman tips his cap at every single fence. It takes him two hours to do one street.
const mailTips = (t, x0) => { const per = 2.1, n = Math.floor(t / per), u = (t - n * per) / per; const walking = u < 0.35; const x = x0 + n * 2.2 + (walking ? sm(u / 0.35) * 2.2 : 2.2);
  A(mail, x, SWZ + 0.15, walking ? PI / 2 : PI * 0.88, WALK); if (walking) walkP(mail, t, 5, 0.32); else tipHat(mail, (u - 0.35) / 0.65, 0.2); face(mail, 'smile'); return x; };
S(2, (t, d) => { street(t, { watch: [-52, -8.6] }); const x = mailTips(t + 0.6, -55.6); push([x + 2.6, 5.2, -15.6, x + 0.2, 3.6, -7.4, 54], [x + 2.4, 5.2, -15.3, x + 0.2, 3.6, -7.4, 54], t, d); NORTH(); });
S(2, (t, d) => { street(t); shadowHalf = 50; const x = mailTips(t * 3 + 2, -54); push([-38, 15, 10, -50, 1, -10, 46], [-38.6, 14.6, 9.6, -50, 1, -10, 46], t, d); }, 'It');
// 3 Morning. Morning. Lovely morning.
S(3, (t, d, wt) => { street(t, { watch: [-46, -8.6] }); A(mail, -46.2, SWZ + 0.15, PI * 0.86, WALK); face(mail, 'smile'); tipHat(mail, Math.min(0.5, 0.15 + t * 0.4), 0.2); cu(mail, t, d, { dist: 10.5, yaw: 0.4, ty: -1.4, up: 0.3, fov: 44, push: 0.4 }); NORTH(); });
// 4 Grandma tips her sun hat. Mom tips her bike helmet. My little sister Mochi doesn't have a hat, so she tips her ears.
S(4, (t, d, wt) => { street(t, { watch: [-33.4, -8.6] }); stand(gran, -33.4, SWZ, PI * 0.82, 'smile'); tipHat(gran, (t - wt('tips') + 0.2) / 1.7, 0.12); cu(gran, t, d, { dist: 10.5, yaw: 0.4, ty: -1.4, up: 0.4, fov: 44, push: 0.5 }); NORTH(); });
S(4, (t, d, wt) => { street(t, { watch: [-14.6, -8.6] }); stand(mom, -14.6, SWZ, PI * 0.82, 'happy'); tipHat(mom, (t - wt('tips', 1) + 0.25) / 1.6, 0.14); cu(mom, t, d, { dist: 10.5, yaw: 0.4, ty: -1.4, up: 0.4, fov: 44, push: 0.5 }); NORTH(); }, 'Mom');
S(4, (t, d, wt) => { const te = wt('ears') - 0.3; street(t, { watch: [-29, -8.6], bow: pulse(t, te + 0.25, 1.1) }); stand(mochi, -29, SWZ, PI, 'happy'); earTip(mochi, (t - te) / 1.1);
  push([-26.6, 4.4, -15.7, -29, 3.0, -7.7, 54], [-26.7, 4.4, -15.4, -29, 3.0, -7.7, 54], t, d); NORTH(); }, 'Mochi');
// 5 Grandma says crows remember faces. Every face. Forever.
S(5, (t, d) => { street(t); poseCrow(BIG, -19.6, 3.58, -10.9, 0.25, { t, look: -0.15 + 0.3 * sm(t / d), tilt: 0.25 * sin(t * 1.6) }); push([-18.9, 4.9, -6.4, -19.6, 4.9, -10.9, 34], [-18.95, 4.88, -7.2, -19.6, 4.9, -10.9, 34], t, d); }, '');
S(5, (t, d) => { street(t); poseCrow(BIG, -19.6, 3.58, -10.9, 0.25, { t, look: 0.15, tilt: -0.35 * ramp(t, 0.1, 0.3) + 0.3 * ramp(t, 0.9, 0.3), still: true }); still([-19.2, 5.6, -8.3, -19.55, 5.5, -10.6, 30]); }, 'Every');
// 6 Be polite to a crow, dear, and a crow will be polite to you.
S(6, (t, d) => { street(t, { watch: [-27.4, -8.4] }); stand(gran, -27.4, -8.2, PI * 0.15 + PI, 'smile'); stand(milo, -24.4, -7.6, -PI / 2 - 0.4, 'smile'); gran.neck.rotation.y = -0.5;
  cu(gran, t, d, { dist: 9.6, yaw: 0.5, ty: -0.6, up: 0.3, fov: 38, push: 0.5 }); NORTH(); });
// 7 I thought that was silly. They're birds. Birds don't care about hats.
S(7, (t, d) => { street(t); stand(milo, -24.4, -7.6, PI * 0.8, 'flat'); milo.neck.rotation.y = 0.15 * sin(t * 1.5); cu(milo, t, d, { dist: 8, yaw: -0.4, ty: -0.4, up: 0.2, fov: 38, push: 0.5 }); NORTH(); });
S(7, (t, d) => { const cs = street(t, { still: true }); cs.forEach((c, i) => { c.head.rotation.z = 0.45 * ramp(t, 0.15 + (i % 3) * 0.05, 0.25); }); push([-29.2, 3.2, -4.8, -31.2, 2.7, -11.4, 36], [-29.3, 3.2, -5.4, -31.2, 2.7, -11.4, 36], t, d); }, 'Birds', 1);
// 8 So on Monday, I walked right past them. No tip. No good morning. Nothing.
S(8, (t, d) => { const x = 0; street(t, { watch: [-36 + 1.6 * t, SWZ] }); walker(milo, -36, 1.6, t, SWZ, 'flat'); milo.neck.rotation.x = -0.12; push([-25, 3.6, -2.2, -33, 3.2, -9, 46], [-25.5, 3.6, -2.4, -32, 3.2, -9, 46], t, d); });
S(8, (t, d) => { const mx = -31 + 1.6 * t; const cs = street(t, { watch: [mx, SWZ] }); walker(milo, -31, 1.6, t, SWZ, 'flat'); push([-34.6, 4.6, -14.6, -29, 3.6, -7.7, 48], [-34.4, 4.6, -14.9, -28.6, 3.6, -7.7, 48], t, d); sunFrom(-10, 46, 30); }, 'No');
S(8, (t, d) => { const mx = -27 + 1.6 * t; street(t, { watch: [mx, SWZ] }); walker(milo, -27, 1.6, t, SWZ, 'smile'); push([-37.4, 4.8, -1.4, -25, 3.6, -8.6, 44], [-37.0, 4.8, -1.6, -25, 3.6, -8.6, 44], t, d); }, 'Nothing');
// 9 The biggest crow turned its head and watched me, all the way down the street.
S(9, (t, d) => { const mx = -16 + 1.7 * t; street(t, { watch: [mx, SWZ], skip: (x) => x > -21 }); walker(milo, -16, 1.7, t, SWZ, 'smile'); const ry = 0.5;
  poseCrow(BIG, -19.6, 3.58, -10.9, ry, { t, look: lookAt2(-19.6, -10.9, ry, mx, SWZ), still: true }); push([-23.0, 7.6, -15.0, -12, 3.6, -7.0, 48], [-23.2, 7.6, -15.2, -12, 3.6, -7.0, 48], t, d); });
S(9, (t, d) => { const mx = -16 + 1.7 * (t + 1.6); street(t, { skip: (x) => x > -21 }); walker(milo, -16, 1.7, t + 1.6, SWZ, 'smile'); const ry = 0.5; poseCrow(BIG, -19.6, 3.58, -10.9, ry, { t, look: lookAt2(-19.6, -10.9, ry, mx, SWZ), still: true });
  still([-16.6, 5.6, -5.4, -19.6, 4.5, -10.9, 34]); }, 'all');
// 10 On Tuesday, a twig fell on my head. Then another one. Then a whole bunch.
const tuesday = (t, mx, f = 'smile') => { street(t, { watch: [mx, SWZ] }); A(milo, mx, SWZ, PI / 2, WALK); face(milo, f); A(dash, mx - 2.6, SWZ, PI / 2, WALK); face(dash, 'smile'); };
const overhead = (t, mx, n = 3) => { for (let i = 0; i < n; i++) { const a = t * 1.3 + i * TAU / n; crow(mx + Math.cos(a) * 3.2, 11.5 + sin(t * 2 + i) * 0.4, SWZ + Math.sin(a) * 2.4, -a, { fly: 1, t: t + i }); } };
function twigOn(i, x, z, t0, t, y1) { const g = TWIGS[i]; if (t < t0) return; const u = (t - t0) / 0.55; if (u < 1) drop(g, x, z, 12, y1, u, 1 + i * 0.3); else { g.visible = true; g.position.set(x, y1, z); g.rotation.set(0.2 * i, 0.9 * i, 0.1); } }
S(10, (t, d, wt) => { const mx = -40 + t * 1.4; street(t, { watch: [mx, SWZ] }); walker(milo, -40, 1.4, t, SWZ, 'smile'); walker(dash, -42.6, 1.4, t, SWZ, 'smile'); overhead(t, mx);
  after(() => { const p = topOf(milo, 2.25); twigOn(0, p.x, p.z, wt('fell') - 0.35, t, p.y); }); push([mx + 7, 4.6, -1.6, mx, 4.4, -8.6, 44], [mx + 6.6, 4.6, -1.8, mx, 4.4, -8.6, 44], t, d); });
S(10, (t, d, wt) => { const mx = -36; tuesday(t, mx, t > 0.3 ? 'shock' : 'smile'); overhead(t + 3, mx); milo.neck.rotation.x = -0.25 * ramp(t, 0.2, 0.3);
  after(() => { const p = topOf(milo, 2.25); TWIGS[0].visible = true; TWIGS[0].position.set(p.x, p.y, p.z); TWIGS[0].rotation.set(0, 0.4, 0.1); twigOn(1, p.x + 0.3, p.z - 0.2, 0.05, t, p.y + 0.12); }); cu(milo, t, d, { dist: 9.6, yaw: 0.1, ty: 0.2, up: 1.4, fov: 40, push: 0.3 }); }, 'Then');
S(10, (t, d) => { const mx = -36; tuesday(t, mx, 'shock'); overhead(t + 5, mx, 4); milo.aL.sh.rotation.set(-2.5, 0, -0.3); milo.aR.sh.rotation.set(-2.5, 0, 0.3); milo.aL.el.rotation.x = milo.aR.el.rotation.x = -0.6; face(dash, 'shock');
  after(() => { const p = topOf(milo, 2.25); for (let i = 2; i < 7; i++) twigOn(i, p.x + (i % 3 - 1) * 1.6, p.z + (i % 2 ? 1 : -1) * 1.1, (i - 2) * 0.12, t, 0.34); }); push([mx + 4.6, 6.8, -0.8, mx - 0.8, 3.4, -8.6, 50], [mx + 4.4, 7.0, -1.0, mx - 0.8, 3.4, -8.6, 50], t, d); }, 'whole');
// 11 Dude. They're aiming.
S(11, (t, d) => { const mx = -36; tuesday(t, mx, 'shock'); overhead(t + 7, mx, 4); A(dash, mx - 4.4, SWZ, PI / 2 - 0.7, WALK); dash.neck.rotation.x = -0.45; face(dash, 'shock'); cu(dash, t, d, { dist: 7.6, yaw: 0, ty: 0.6, up: -0.4, fov: 40, push: 0.4 }); });
// 12 On Wednesday, they followed me. Every fence. Every lamppost. All the way to school.
const wed = (t, x0) => { const mx = x0 + t * 1.6; walker(milo, x0, 1.6, t, SWZ, 'flat'); walker(zara, x0 - 4.2, 1.6, t, SWZ, 'smile'); return mx; };
S(12, (t, d) => { const mx = wed(t, -50); street(t, { watch: [mx, SWZ] }); for (let i = 0; i < 3; i++) flyCrow(CROWPOOL[40 + i], [mx - 9 + i, 6, -11], [mx - 1 + i, 7.5, -10.4], 0.5 + 0.5 * sin(t + i), t + i, 0.5);
  push([mx + 1.5, 5.6, 5.0, mx - 3, 3.2, -9, 50], [mx + 2.0, 5.6, 4.6, mx - 2.5, 3.2, -9, 50], t, d); }, '');
S(12, (t, d) => { const mx = wed(t + 1.2, -50); street(t, { watch: [mx, SWZ] }); push([mx + 7, 4.4, -10.0, mx - 3, 2.8, -11.2, 44], [mx + 7.3, 4.4, -10.0, mx - 2.7, 2.8, -11.2, 44], t, d); }, 'Every');
S(12, (t, d) => { const mx = wed(t + 2.2, -50); street(t, { watch: [mx, SWZ] }); lampCrows(t, LAMPX, [mx, SWZ]); push([-29.6, 4.6, -1.6, -34, 8.6, 5.4, 44], [-29.8, 4.6, -2.0, -34, 8.8, 5.4, 44], t, d); }, 'lamppost');
S(12, (t, d) => { md('day'); const mx = 58 + t * 1.6; walker(milo, 58, 1.6, t, SWZ, 'flat'); walker(zara, 53.8, 1.6, t, SWZ, 'smile'); lampCrows(t, [42, 68, 96], [mx, SWZ]);
  for (let i = 0; i < 7; i++) crow(mx - 7 - i * 2.4, 0.3, -6.95 + (i % 2) * 0.1, PI / 2 + (i % 3 - 1) * 0.3, { t: t + i, look: 0 }); push([40, 9, 6, 70, 3, -14, 48], [41, 9, 5.4, 70, 3, -14, 48], t, d); }, 'All');
// 13 You know you can just say sorry, right?
S(13, (t, d) => { md('day'); const mx = 64; stand(milo, mx, SWZ, PI / 2 - 0.3, 'flat'); stand(zara, mx - 2.6, SWZ, PI / 2 + 0.5, 'smile'); zara.neck.rotation.y = 0.2; lampCrows(t, [68], [mx, SWZ]);
  for (let i = 0; i < 5; i++) crow(mx - 6 - i * 2.2, 0.3, -6.95 + (i % 2) * 0.1, PI / 2 + 0.3 * (i % 2), { t: t + i, look: 0 }); cu(zara, t, d, { dist: 11, yaw: 0.45, ty: -1.0, up: 0.4, fov: 40, push: 0.4 }); });
// 14 I didn't. And on Thursday, the biggest crow swooped down and took my cap. Right off my head.
const thursday = (t, mx, f = 'smile') => { street(t, { watch: [mx, SWZ] }); A(milo, mx, SWZ, PI / 2, WALK); face(milo, f); };
S(14, (t, d) => { const mx = -34 + t * 1.5; street(t, { watch: [mx, SWZ] }); walker(milo, -34, 1.5, t, SWZ, 'smile'); poseCrow(BIG, -19.6, 3.58, -10.9, -0.4, { t, look: lookAt2(-19.6, -10.9, -0.4, mx, SWZ) });
  push([-14, 4.2, -2.4, -24, 3.6, -9.6, 46], [-14.4, 4.2, -2.6, -24, 3.6, -9.6, 46], t, d); });
S(14, (t, d, wt) => { const mx = -29 + t * 1.2, ts = wt('took') - 0.25; street(t, { watch: [mx, SWZ] }); walker(milo, -29, 1.2, t, SWZ, t > ts + 0.2 ? 'shock' : 'smile');
  after(() => { const p = topOf(milo, 1.43 + 1.35); if (t < ts) flyCrow(BIG, [-19.6, 3.58, -10.9], [p.x, p.y, p.z], (t + 0.2) / (ts + 0.2), t, 2.5); else { const u = (t - ts) / 1.2; flyCrow(BIG, [p.x, p.y, p.z], [p.x - 8, 12, -16], u, t, 1); carry('cap'); } if (t >= ts) noHat(milo); });
  push([mx + 5.6, 4.2, -3.0, mx, 4.6, -8.6, 46], [mx + 5.2, 4.3, -3.2, mx, 4.8, -8.6, 46], t, d); }, 'swooped');
S(14, (t, d) => { thursday(t, -25, 'shock'); noHat(milo); milo.neck.rotation.x = -0.3; milo.aR.sh.rotation.set(-2.3, 0, 0.4); milo.aR.el.rotation.x = -0.7; cu(milo, t, d, { dist: 7.8, yaw: -0.2, ty: 0.4, up: -0.6, fov: 38, push: 0.5 }); }, 'Right');
// 15 I chased it down the street, past the blue house, all the way to the very end.
const chase = (t, x0) => { const x = x0 - t * 4.4; A(milo, x, SWZ + 0.15, -PI / 2, WALK); runP(milo, t); face(milo, 'shock'); noHat(milo); return x; };
S(15, (t, d) => { const x = chase(t, -26); street(t, { watch: [x, SWZ] }); flyCrow(BIG, [x - 3, 7.0, -6.5], [x - 5, 7.4, -6.5], 0.5, t, 0); carry('cap'); push([x - 12, 4.6, -1.6, x - 2, 5.0, -7.6, 46], [x - 12.4, 4.6, -1.8, x - 2, 5.0, -7.6, 46], t, d); });
S(15, (t, d) => { const x = chase(t + 2.2, -26); street(t, { watch: [x, SWZ] }); flyCrow(BIG, [x - 3, 7.0, -6.5], [x - 5, 7.4, -6.5], 0.5, t, 0); carry('cap'); cam([x - 9, 4.4, 1.8, x + 1, 4.0, -9, 48]); }, 'blue');
S(15, (t, d) => { const x = chase(t + 4.2, -26); street(t, { watch: [x, SWZ] }); flyCrow(BIG, [x - 4, 8.4, -7], [NEST.x, NEST.y + 2, NEST.z], sm(t / d), t, 0.6); carry('cap'); cam([x - 9, 5.4, 3.0, x - 1, 4.4, -9, 50]); }, 'very');
// 16 To Mister Pell's house.
S(16, (t, d) => { street(t); stand(milo, -72.4, -9.2, PI + 0.2, 'shock'); noHat(milo); milo.neck.rotation.x = -0.2; poseCrow(BIG, NEST.x + 1.1, NEST.y + 0.3, NEST.z + 1.2, 0.4, { t });
  push([-66, 6.0, 7.6, -79.6, 7.0, -16, 50], [-66.4, 6.2, 7.0, -79.6, 7.2, -16, 50], t, d); });
// 17 In the tree in his front yard, there was a nest. A giant nest, made of hats.
S(17, (t, d) => { street(t); stand(milo, -80.4, -8.8, PI - 0.6, 'shock'); noHat(milo); milo.neck.rotation.x = -0.55; poseCrow(BIG, NEST.x + 1.1, NEST.y + 0.3, NEST.z + 1.2, 0.4, { t });
  push([-79.6, 3.2, -3, -86.4, 6, -13.6, 52], [-79.8, 3.6, -3.2, -86.6, 10, -14.4, 52], t, d, sm); });
S(17, (t, d) => { street(t); poseCrow(BIG, NEST.x + 1.1, NEST.y + 0.3, NEST.z + 1.2, 0.4, { t, look: -0.4 }); push([-83.6, 14.6, -6.2, -86.6, 11.6, -14.4, 50], [-84, 14, -7, -86.6, 11.6, -14.4, 48], t, d); }, 'giant');
// 18 Straw hats. Wool hats. Fancy hats. And my cap, right on top.
const nestCu = (t, d, a, b) => { street(t); poseCrow(BIG, NEST.x + 1.1, NEST.y + 0.3, NEST.z + 1.2, 0.4, { t, look: -0.3 }); push(a, b, t, d); };
S(18, (t, d) => nestCu(t, d, [-79.5, 15.62, -5.85, -86.6, 12, -14.4, 50], [-79.79, 15.48, -6.43, -86.6, 12, -14.4, 50]));
S(18, (t, d) => nestCu(t, d, [-94, 15.19, -7.29, -86.6, 12, -14.4, 50], [-93.7, 15.04, -7.73, -86.6, 12, -14.4, 50]), 'Wool');
S(18, (t, d) => nestCu(t, d, [-86.6, 18.67, -4.54, -86.6, 12, -14.4, 50], [-86.6, 18.38, -5.12, -86.6, 12, -14.4, 50]), 'Fancy');
S(18, (t, d) => nestCu(t, d, [-82.54, 15.17, -8.93, -86.6, 12.7, -14.3, 50], [-82.83, 15.02, -9.52, -86.6, 12.7, -14.3, 50]), 'And');
// 19 Mister Pell was sitting on a bench under the tree, without a hat, frowning up at it.
const pellSits = (f = 'flat') => { A(pell, PB.x, PB.z, 0, PB.y); sitP(pell, 1.5); face(pell, f); noHat(pell); pell.aR.sh.rotation.set(-0.35, 0, 0.12); pell.aL.sh.rotation.set(-0.35, 0, -0.12); pell.aR.el.rotation.x = pell.aL.el.rotation.x = -0.6; return pell; };
const nestBig = (t, o = {}) => poseCrow(BIG, NEST.x + 1.1, NEST.y + 0.3, NEST.z + 1.2, 0.4, { t, ...o });
const MOX = -76.8, MOZ = -13.5, MIX = -71.6, MIZ = -13.0, MORY = PI + 0.6, MIRY = PI + 0.4;                // where Mochi and Milo stand in front of the bench
S(19, (t, d) => { street(t); pellSits(); pell.neck.rotation.x = -0.4; pell.neck.rotation.y = -0.3; stand(milo, MIX, MIZ, MIRY, 'shock', 0); noHat(milo); nestBig(t);
  push([-71.5, 7.4, -3.5, -81, 5.8, -15.2, 50], [-71.8, 7.2, -4.0, -81, 5.8, -15.2, 50], t, d); });
S(19, (t, d) => { street(t); pellSits(); pell.neck.rotation.y = -0.3; pell.neck.rotation.x = -0.4; cu(pell, t, d, { dist: 8.2, yaw: 0.1, ty: 0.4, up: -0.5, fov: 38, push: 0.5 }); }, 'without');
// 20 Thirty years. One hat. Every single morning.
S(20, (t, d) => { street(t); pellSits(); pell.neck.rotation.y = 0.2; cu(pell, t, d, { dist: 7.4, yaw: 0.35, ty: 0, fov: 36, push: 0.4 }); });
// 21 Mister Pell had never tipped his hat to a crow. Not once.
S(21, (t, d) => { street(t, { watch: [-62 + t * 1.4, SWZ] }); walker(pell, -62, 1.4, t, SWZ, 'flat', 0.32); wear(pell); pell.neck.rotation.x = -0.15; pell.neck.rotation.y = -0.2; push([-52, 4.6, -1.6, -60, 3.8, -9.0, 46], [-52.4, 4.6, -1.8, -59.6, 3.8, -9.0, 46], t, d); });
S(21, (t, d) => { const px = -58.2 + t * 1.2; street(t, { watch: [px, SWZ] }); walker(pell, -58.2, 1.2, t, SWZ, t > 0.5 ? 'shock' : 'flat', 0.32); wear(pell); after(() => { const p = topOf(pell, 1.43 + 1.0); flyCrow(BIG, [p.x - 3, p.y + 4, -12], [p.x, p.y, p.z], Math.min(1, t / 0.45), t, 0.4);
    if (t > 0.45) { flyCrow(BIG, [p.x, p.y, p.z], [p.x + 6, 11, -12], (t - 0.45) / 1.2, t, 1); carry('straw'); noHat(pell); } }); push([px + 7.4, 6.0, -0.6, px, 6.0, -8.6, 50], [px + 7, 6.0, -0.8, px, 6.2, -8.6, 50], t, d); }, 'Not');
// 22 I don't bow to birds.
S(22, (t, d) => { street(t); pellSits(); pell.neck.rotation.y = 0.45; pell.neck.rotation.x = -0.1; cu(pell, t, d, { dist: 7.2, yaw: 0.5, ty: 0.1, fov: 36, push: 0.3 }); });
// 23 So every morning, he bought a new hat. And every morning, the crows took it.
S(23, (t, d) => { street(t); A(pell, PELLX + 0.4, -17.4 + t * 0.6, 0, PORCH); walkP(pell, t, 4.4, 0.3); face(pell, 'smile'); pell.neck.rotation.x = -0.05; wear(pell); push([-69.4, 4.8, -9.0, -74, 4.6, -17, 46], [-69.6, 4.8, -9.4, -74, 4.6, -17, 46], t, d); });
S(23, (t, d) => { street(t); stand(pell, PELLX + 0.4, -13.4, 0, t > 0.35 ? 'shock' : 'smile', 0.16); wear(pell); after(() => { const p = topOf(pell, 1.43 + 1.0); if (t < 0.35) flyCrow(BIG, [p.x + 3, p.y + 5, -16], [p.x, p.y, p.z], t / 0.35, t, 0.3);
    else { flyCrow(BIG, [p.x, p.y, p.z], [NEST.x, NEST.y + 2, NEST.z], (t - 0.35) / 1.3, t, 1); carry('straw'); noHat(pell); } }); pell.neck.rotation.x = -0.3 * ramp(t, 0.4, 0.3);
  push([-67.6, 6.6, -4.4, -74, 6.4, -13.4, 50], [-67.8, 6.6, -4.6, -74, 6.6, -13.4, 50], t, d); }, 'And');
// 24 Mochi looked up at the nest. Then at his head.
S(24, (t, d) => { street(t, { skip: (x) => x > -81 && x < -74 }); pellSits(); stand(mochi, MOX, MOZ, MORY, 'smile', 0); mochi.neck.rotation.x = -0.7; mochi.neck.rotation.y = -0.4; nestBig(t); push([-68.4, 3.8, -12.9, -86.6, 10.0, -14.4, 54], [-68.6, 3.8, -12.9, -86.6, 10.2, -14.4, 54], t, d); });
S(24, (t, d) => { street(t, { skip: (x) => x > -81 && x < -74 }); pellSits(); pell.neck.rotation.y = 0.25; stand(mochi, MOX, MOZ, MORY, 'smile', 0); mochi.neck.rotation.x = 0.1; push([-77.5, 7.6, -8.4, -80.2, 4.2, -15.2, 44], [-77.6, 7.5, -8.7, -80.2, 4.2, -15.2, 42], t, d); }, 'Then');
// 25 Your head looks cold.
S(25, (t, d) => { street(t, { skip: (x) => x > -81 && x < -74 }); pellSits(); stand(mochi, MOX, MOZ, MORY, 'smile', 0); mochi.neck.rotation.x = -0.1; cu(mochi, t, d, { dist: 6, yaw: 0.25, ty: 0, up: 0.4, fov: 38, push: 0.4 }); });
// 26 It took us all afternoon. Mochi did most of the talking. Mostly, she said please.
const afternoon = (t, f = 'flat') => { street(t, { mood: 'dusk', skip: (x) => x > -81 && x < -74 }); pellSits(f); stand(mochi, MOX, MOZ, MORY, 'happy', 0); stand(milo, MIX, MIZ, MIRY, 'smile', 0); noHat(milo); };
S(26, (t, d) => { afternoon(t); mochi.aR.sh.rotation.set(-0.6 + 0.3 * sin(t * 6), 0, 0.3); mochi.aL.sh.rotation.set(-0.6 - 0.3 * sin(t * 6), 0, -0.3); push([-73.5, 7.5, -3.5, -78.4, 3.2, -14, 46], [-73.8, 7.3, -4.0, -78.4, 3.2, -14, 46], t, d); });
S(26, (t, d) => { afternoon(t, 'sad'); mochi.aR.sh.rotation.set(-1.0, 0, 0.05); mochi.aL.sh.rotation.set(-1.0, 0, -0.05); mochi.aR.el.rotation.x = mochi.aL.el.rotation.x = -0.5; mochi.air = Math.abs(sin(t * 7)) * 0.12; cu(mochi, t, d, { dist: 6, yaw: 0.25, ty: 0, up: 0.4, fov: 38, push: 0.3 }); }, 'Mostly');
// 27 The next morning, the whole street came out to watch. Mister Pell walked up to the biggest fence, in a brand new hat.
const PX = -44.4;
const CROWD = () => [[milo, -40.2, -3.4, 'happy'], [mochi, -36.4, -3.0, 'happy'], [zara, -38.0, 0.8, 'smile'], [dash, -48.8, -3.4, 'smile'], [gran, -32.4, -3.4, 'smile'], [mom, -28.4, -3.0, 'smile'], [mail, -57.2, -3.4, 'smile'], [k1, -51, 0.8, 'smile'], [k2, -34, 0.8, 'smile'], [t2, -53, -3.0, 'smile']];
function crowd(f, look = [-44.4, -9]) { CROWD().forEach(([c, x, z, fc]) => { A(c, x, z, ryTo(x, z, look[0], look[1]), ROAD); face(c, f || fc); }); noHat(milo); }
const biggest = (t, o = {}) => fenceCrows(t, -60.6, -39.4, { step: 2, ...o });
S(27, (t, d) => { md('day'); fenceCrows(t, -86, -61, {}); fenceCrows(t, -39, -12, {}); biggest(t); crowd(); CROWD().forEach(([c], i) => { if (i % 3 === 0) walkP(c, t + i, 4.6, 0.25); }); shadowHalf = 50;
  push([-24, 22, 18, -45, 1, -7, 46], [-25, 21, 17, -45, 1, -7, 46], t, d); });
S(27, (t, d, wt) => { md('day'); biggest(t, { watch: [-44.4, SWZ] }); crowd(); const k = sm(t / (d - 0.4)), x = lerp(-49.6, PX, k); A(pell, x, SWZ, k < 0.97 ? PI / 2 : PI, WALK); wear(pell); if (k < 0.97) walkP(pell, t, 4.4, 0.3); face(pell, 'flat');
  push([-44.5, 5.6, -16.6, -46.5, 4.0, -6, 52], [-44.6, 5.6, -16.2, -46.3, 4.0, -6, 52], t, d); NORTH(); }, 'Mister');
// 28 Every crow went quiet.
S(28, (t, d) => { md('day'); const cs = biggest(t, { watch: [-44.4, SWZ], still: true }); A(pell, PX, SWZ, PI, WALK); wear(pell); face(pell, 'flat'); push([-37.0, 3.6, -9.6, -47, 2.6, -11.3, 42], [-37.2, 3.6, -9.8, -47, 2.6, -11.3, 42], t, d); });
// 29 He took a deep breath. And very, very stiffly, he tipped his hat.
S(29, (t, d) => { md('day'); biggest(t, { watch: [-44.4, SWZ], still: true }); A(pell, PX, SWZ, PI, WALK); wear(pell); face(pell, 'flat'); const b = pulse(t, 0.2, 1.4); pell.body.position.y += 0.08 * b; pell.neck.rotation.x = -0.12 * b;
  cu(pell, t, d, { dist: 8, yaw: -0.55, ty: -0.3, up: 0.2, fov: 38, push: 0.4 }); NORTH(); });
S(29, (t, d, wt) => { md('day'); biggest(t, { watch: [-44.4, SWZ], still: true }); crowd(); A(pell, PX, SWZ, PI, WALK); wear(pell); face(pell, 'flat'); const u = (t - (wt('tipped') - 0.6)) / 2.6; tipHat(pell, Math.min(u, 0.55), 0.1);
  push([-42.0, 5.4, -18.0, -44.4, 3.8, -7.7, 46], [-42.1, 5.4, -17.6, -44.4, 3.8, -7.7, 46], t, d); NORTH(); }, 'very');
// 30 Good morning.
S(30, (t, d) => { md('day'); biggest(t, { watch: [-44.4, SWZ], still: true }); A(pell, PX, SWZ, PI, WALK); wear(pell); face(pell, 'flat'); tipHat(pell, 0.55, 0.1); cu(pell, t, d, { dist: 7.8, yaw: -0.5, ty: -0.4, up: 0.2, fov: 38, push: 0.3 }); NORTH(); });
// 31 For a second, nothing happened. Then the biggest crow flew down, and landed right on top of his bald head.
const BIGP = [-44.3, FY, FZ];
const pellHolds = (t, f = 'flat') => { A(pell, PX, SWZ, PI, WALK); face(pell, f); wear(pell); tipHat(pell, 0.55, 0.06); };
S(31, (t, d) => { md('day'); biggest(t, { watch: [-44.4, SWZ], still: true, skip: (x) => Math.abs(x - BIGP[0]) < 0.8 }); poseCrow(BIG, ...BIGP, 0, { t, look: 0, still: true }); crowd('shock'); pellHolds(t);
  push([-44.0, 6.4, -19.0, -44.4, 3.6, -5, 50], [-44.0, 6.4, -18.4, -44.4, 3.6, -5, 50], t, d); NORTH(); });
S(31, (t, d, wt) => { md('day'); biggest(t, { watch: [-44.4, SWZ], still: true, skip: (x) => Math.abs(x - BIGP[0]) < 0.8 }); pellHolds(t); const tl = wt('landed') - 0.05;
  after(() => { const p = topOf(pell, 1.45); if (t < tl) flyCrow(BIG, BIGP, [p.x, p.y + 0.55, p.z], t / tl, t, 4.2); }); if (t >= tl) onHead(pell, { t }); face(pell, t > tl ? 'shock' : 'flat');
  push([-38.4, 6.6, -1.4, -44.4, 5.8, -8.6, 46], [-38.8, 6.6, -1.8, -44.4, 6.0, -8.6, 46], t, d); }, 'Then');
// 32 It fluffed its feathers. It sat down. And it stayed.
S(32, (t, d, wt) => { md('day'); biggest(t, { watch: [-44.4, SWZ], still: true, skip: (x) => Math.abs(x - BIGP[0]) < 0.8 }); pellHolds(t, 'flat'); pell.neck.rotation.x -= 0.1; const ts = wt('sat') - 0.1;
  onHead(pell, { t, fluff: pulse(t, 0.1, 0.9), sit: ramp(t, ts, 0.4), ry: 0 }); cu(pell, t, d, { dist: 9.4, yaw: -0.4, ty: 0.9, up: 0.6, fov: 40, push: 0.4 }); NORTH(); });
S(32, (t, d) => { md('day'); crowd('shock'); pellHolds(t, 'flat'); onHead(pell, { t, sit: 1 }); push([-44.0, 6.0, -17.8, -44.4, 4.6, -5, 48], [-44.0, 6.0, -17.2, -44.4, 4.6, -5, 48], t, d); NORTH(); }, 'stayed');
// 33 Everybody waited for him to shoo it away. He didn't.
S(33, (t, d) => { md('day'); biggest(t, { watch: [-44.4, SWZ], skip: (x) => Math.abs(x - BIGP[0]) < 0.8 }); crowd('shock'); pellHolds(t, 'flat'); onHead(pell, { t, sit: 1 }); shadowHalf = 40; push([-26, 16, 12, -44.4, 2, -6, 48], [-26.4, 15.6, 11.6, -44.4, 2, -6, 48], t, d); });
S(33, (t, d) => { md('day'); pellHolds(t, 'flat'); onHead(pell, { t, sit: 1, look: 0.3 * sin(t * 2) }); cu(pell, t, d, { dist: 8.6, yaw: 0.5, ty: 0.7, up: 0.4, fov: 38, push: 0.3 }); NORTH(); }, 'He');
// 34 Hm. It's warmer, anyway.
S(34, (t, d, wt) => { md('day'); pellHolds(t, t > wt('warmer') ? 'smile' : 'flat'); pell.root.rotation.y = PI - 0.5; onHead(pell, { t, sit: 1 }); cu(pell, t, d, { dist: 8.2, yaw: 0.15, ty: 0.7, up: 0.4, fov: 38, push: 0.3 }); });
// 35 That afternoon, the crows dropped every hat back on his porch. Thirty years of them. My cap too.
const porchPell = (t, f = 'smile') => { pellSits(f); onHead(pell, { t, sit: 1 }); };
S(35, (t, d) => { street(t, { mood: 'dusk' }); porchPell(t); for (let i = 0; i < 5; i++) { const t0 = 0.2 + i * 0.35; drop(FALLH[i], -73 + (i % 3) * 1.4, -17.4 + (i % 2) * 0.8, 13, 1.3, (t - t0) / 0.9, 1 + i * 0.2);
    flyCrow(CROWPOOL[41 + (i % 4)], [-82 + i * 2, 12.5, -12], [-66 + i * 2, 12.5, -20], (t * 0.6 + i * 0.2) % 1, t + i, 0.5); } HEAP.visible = true; put(HEAP, -72.0, PORCH, -17.4, 0, sm(t / d) * 0.6 + 0.4);
  push([-65.5, 9.0, -6.0, -75.5, 4.4, -15.5, 52], [-65.9, 9.0, -6.4, -75.5, 4.4, -15.5, 52], t, d); });
S(35, (t, d) => { street(t, { mood: 'dusk' }); porchPell(t); put(HEAP, -72.0, PORCH, -17.4, 0, 1); push([-69.4, 4.6, -12.2, -72.4, 1.8, -17.4, 44], [-69.6, 4.5, -12.6, -72.4, 1.8, -17.4, 44], t, d); }, 'Thirty');
S(35, (t, d) => { street(t, { mood: 'dusk' }); porchPell(t); put(HEAP, -72.0, PORCH, -17.4, 0, 1); stand(milo, MIX, MIZ, MIRY + PI, 'happy', 0); cu(milo, t, d, { dist: 7.6, yaw: -0.2, ty: 0.2, up: 0.4, fov: 38, push: 0.4 }); }, 'My');
// 36 He gave them all away. He doesn't need one.
S(36, (t, d) => { street(t, { mood: 'dusk' }); porchPell(t); put(HEAP, -72.0, PORCH, -17.4, 0, 0.8); stand(milo, MIX, MIZ, MIRY + PI, 'happy', 0); stand(zara, -66.8, -13.0, PI, 'happy', 0);
  stand(k1, -76.8, -13.0, PI, 'happy', 0); push([-73.6, 8.5, -4.0, -73.5, 3.4, -14.6, 50], [-73.6, 8.4, -4.4, -73.5, 3.4, -14.6, 50], t, d); });
S(36, (t, d) => { street(t, { mood: 'dusk' }); porchPell(t, 'smile'); cu(pell, t, d, { dist: 8.8, yaw: -0.15, ty: 0.7, up: 0.4, fov: 38, push: 0.4 }); }, 'He', 1);
// 37 Now, when we tip our hats to Mister Pell, his hat tips back.
const finale = (t, px) => { md('day'); A(pell, px, SWZ, -PI / 2, WALK); face(pell, 'smile'); onHead(pell, { t, sit: 1 }); };
S(37, (t, d, wt) => { const px = -30 - t * 0.9; finale(t, px); walkP(pell, t, 4.4, 0.3); street(t, { watch: [px, SWZ] }); const tt = wt('tip') - 0.2;
  stand(milo, -38.6, -7.5, PI / 2 + 0.2, 'happy'); stand(mochi, -42.6, -7.6, PI / 2 + 0.3, 'happy'); tipHat(milo, (t - tt) / 1.6); earTip(mochi, (t - tt - 0.1) / 1.2);
  push([-35.0, 6.0, 12.0, -35.0, 4.0, -7.6, 50], [-35.2, 6.0, 11.4, -35.0, 4.0, -7.6, 50], t, d); });
S(37, (t, d, wt) => { finale(t, -33); const tb = wt('tips') - 0.25; onHead(pell, { t, sit: 1, bow: pulse(t, tb, 1.1) }); cu(pell, t, d, { dist: 8.6, yaw: -0.45, ty: 0.8, up: 0.5, fov: 38, push: 0.5 }); }, 'his');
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
const SPK = { dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom, mailman: () => mail, pell: () => pell }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', mom: 'talk', milo: 'talk', mochi: 'happy', mailman: 'talk', pell: 'talk' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far off (x > 300: the living room) never show up from the town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), ...CROWPOOL.map(c => c.g), BIG.g, ...TWIGS, ...FALLH, HEAP]); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 300) FARSET.push(o); }); }
  if (camera.position.x < 340) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28; POST = [];
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  hatsReset(); noHat(pell); crowReset(); twigsReset(); carry(null); FALLH.forEach(h => { h.visible = false; }); HEAP.visible = false;
  curtains(0); POUF.visible = false; KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); LETTER.visible = false; SUN1.visible = false; inDoor.rotation.y = 0;
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull();
  cast.forEach(c => { if (!c.floating) ground(c); });
  POST.forEach(fn => fn());
  drawRopes(); setRain(false, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t); window.SHOTI = shots.map(s => s.i);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.__eval = (s) => eval(s);
window.renderAt(0);
window.__ready = true;
