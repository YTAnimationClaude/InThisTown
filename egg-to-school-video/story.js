// ---------- story helpers ----------
const gy = (x, z) => (x > 80 && x < 88 && z > -22.5 && z < -11.5) ? 0.2 : (z > -10.7 && z < -6.5) ? 0.3 : 0.02;   // walk to the school door / sidewalk / lawn
const AT = (c, x, z, ry = 0, f) => { A(c, x, z, ry, gy(x, z)); if (f) face(c, f); return c; };
const PUP = ['mochi', 'dash', 'zara', 'milo', 'k1', 'k2'];
// the class at their desks, each holding their own egg in both hands; o.skip, o.noEgg, o.egg[k] = eggSet options
function eggClass(f = 'smile', o = {}) { for (const k of PUP) { if ((o.skip || []).includes(k)) continue; const c = seat(k); face(c, typeof f === 'string' ? f : (f[k] || f.all || 'smile'));
    if ((o.noEgg || []).includes(k)) continue; holdBoth(c, 1, k === 'zara' ? -0.2 : 0, k === 'zara' ? 0.9 : 0.72); inHands(c, EGG[k], { ry: o.ry ?? 0, ...((o.egg || {})[k] || {}), then: k === 'zara' && o.hat !== false ? (e) => eggDress(e) : undefined }); } }
const day0 = (txt = 'FIRST DAY!') => chalk([[txt, '#ffe27a', 1], ['KEEP IT WARM', '#f6f5ea', 0.8]]);
// Pell at the front of the class / in the aisle
const pellFront = (f = 'smile', n) => { const c = A(t1, 620, 6.2, PI, 0); face(c, f); if (n !== undefined) pellTray(c, n); return c; };
// a bird standing on something a character carries: on the head, a shoulder, a shoe (placed after the ground pass)
function onHead(c, b, dy = 0, o = {}) { b.visible = true; POST.push(() => { c.neck.updateWorldMatrix(true, false); const p = c.neck.localToWorld(new THREE.Vector3(0, 1.43 + dy, -0.05)); bird(b, p.x, p.y, p.z, c.root.rotation.y + (o.ry || 0), o); }); }
function onShoulder(c, b, arm = 'aR', o = {}) { b.visible = true; POST.push(() => { c[arm].sh.updateWorldMatrix(true, false); const p = c[arm].sh.localToWorld(new THREE.Vector3(0, 0.03, 0)); bird(b, p.x, p.y, p.z, c.root.rotation.y + (o.ry || 0), o); }); }
function onShoe(c, b, leg = 'lR', o = {}) { b.visible = true; POST.push(() => { c[leg].ft.updateWorldMatrix(true, false); const p = c[leg].ft.localToWorld(new THREE.Vector3(0, 0.09, 0.2)); bird(b, p.x, p.y, p.z, c.root.rotation.y + (o.ry || 0), o); }); }
// a chick sitting in the bottom half of its shell, which stays in the fist(s)
const yawOf = (o) => { const f = new THREE.Vector3(0, 0, 1).applyQuaternion(o.quaternion); return Math.atan2(f.x, f.z); };
const inCup = (b, o = {}) => (e) => { bird(b, e.position.x, e.position.y + 0.25, e.position.z, o.ry ?? yawOf(e), { sit: 1, s: 0.82, ...o }); };
// ---------- the assembly in front of the school ----------
const PELL_STEP = [84, -18.85, 0.8];
// up the steps: walk, lift onto the low step, forward, lift onto the top step, forward (never through a step's edge)
const STEPK = [[0, -16.8, 0.2], [0.3, -16.95, 0.2], [0.45, -16.95, 0.9], [0.75, -18.85, 0.9], [0.86, -18.85, 0.8], [1, -18.85, 0.8]];
const stepPath = (k) => { let i = 0; while (i < STEPK.length - 2 && STEPK[i + 1][0] <= k) i++; const [k0, z0, y0] = STEPK[i], [k1, z1, y1] = STEPK[i + 1], u = sm(Math.min(1, Math.max(0, (k - k0) / (k1 - k0)))); return [lerp(z0, z1, u), lerp(y0, y1, u)]; };
const ROWS = { mochi: [74.0, -12.6], zara: [78.8, -12.6], milo: [84.0, -12.4], dash: [89.2, -12.6], k3: [97.0, -12.8], k6: [71.0, -9.0], k1: [76.5, -9.0], k2: [81.5, -9.0], k4: [86.5, -9.0], k5: [93.0, -9.0] };
const KIDC = { milo: () => milo, zara: () => zara, dash: () => dash, mochi: () => mochi, k1: () => k1, k2: () => k2, k3: () => k3, k4: () => k4, k5: () => k5, k6: () => k6 };
const outside = () => { mood('day'); shadowHalf = 30; BANNER.visible = true; RELIGHT = true; };
// everyone in rows facing Mister Pell; up = how far the eggs are raised (0..1), o.hatch[k] = {open, crack, chick, ...}
function assembly(up = 0, f = 'smile', o = {}) { outside(); const pell = A(t1, PELL_STEP[0], PELL_STEP[1], 0, PELL_STEP[2]); face(pell, o.pf || 'smile');
  for (const k in ROWS) { if ((o.skip || []).includes(k)) continue; const [x, z] = ROWS[k], c = KIDC[k](); AT(c, x, z, PI - Math.atan2(x - 84, z + 20) * 0.6, typeof f === 'string' ? f : (f[k] || f.all || 'smile'));
    const u = typeof up === 'number' ? up : (up[k] ?? up.all ?? 0), h = (o.hatch || {})[k] || {};
    if (u > 0.02) { raiseP(c, 'aR', u); inFist(c, EGG[k], 'aR', { along: false, ...h, then: (e) => { if (k === 'zara' && !h.noHat) { if ((h.open || 0) <= 0) eggDress(e, true, true); else eggDress(e, false, true); } if (h.bird) inCup(h.bird, h.bo || {})(e); } }); }
    else { holdBoth(c); inHands(c, EGG[k], { ...h, then: (e) => { if (k === 'zara') eggDress(e); } }); } }
  return pell; }
// chicks all over the ground around the rows (n of them), peeping
function groundChicks(t, n = 18, from = 6) { const r = rng(77); for (let i = 0; i < n; i++) { const b = CHICK[from + i]; if (!b) break; let x, z; do { x = 70 + r() * 28; z = -16.5 + r() * 9.5; } while (Object.values(ROWS).some(([kx, kz]) => Math.abs(kx - x) < 1.7 && Math.abs(kz - z) < 1.2) || Math.hypot(x - 93.6, z + 13.8) < 1.0 || (z > -7.0));
    bird(b, x, gy(x, z), z, r() * TAU, { peep: peepK(t, i), bob: Math.abs(Math.sin(t * 6 + i)) * 0.04, flap: peepK(t, i + 3, 4) * 0.6 }); } }
const asmWide = (t, d) => push([65.0, 13.0, -1.0, 85.0, 3.4, -14.0, 50], [66.0, 12.6, -2.2, 85.0, 3.4, -14.0, 48], t, d);         // high, front left: Pell on the steps and the rows
const asmBack = (t, d, f0 = 66, f1 = 62) => push([84.0, 12.6, -17.7, 84.0, 3.0, -9.0, f0], [84.0, 12.4, -17.5, 84.0, 3.0, -9.0, f1], t, d);   // high over the steps: every face and every egg
const pellHigh = (p, t, d, o = {}) => cu(p, t, d, { dist: 9.0, up: 2.4, ty: 0.1, push: 0.5, fov: 34, ...o });
const kidCu = (c, t, d, o = {}) => cu(c, t, d, { dist: 6.8, yaw: 0.45, push: 0.4, ...o });
// close on a raised egg: the camera looks at the fist's egg from in front of the kid
function eggCam(c, t, d, o = {}) { POST.push(() => { const h = handOf(c, o.arm || 'aR', HANDD), ry = c.root.rotation.y + (o.yaw ?? 0), D = (o.dist ?? 3.2) - eo(Math.min(1, t / d)) * (o.push ?? 0.4);
  cam([h.x + Math.sin(ry) * D, h.y + 0.45 + (o.up ?? 0.1), h.z + Math.cos(ry) * D, h.x, h.y + 0.42 + (o.ty ?? 0), h.z, o.fov ?? 34]); }); }
// close on an egg held in both hands
function handsCam(c, t, d, o = {}) { POST.push(() => { const a = handOf(c, 'aR', HANDD), b = handOf(c, 'aL', HANDD), h = a.add(b).multiplyScalar(0.5), ry = c.root.rotation.y + (o.yaw ?? 0), D = (o.dist ?? 3.6) - eo(Math.min(1, t / d)) * (o.push ?? 0.4);
  cam([h.x + Math.sin(ry) * D, h.y + (o.up ?? 0.5), h.z + Math.cos(ry) * D, h.x, h.y + (o.ty ?? 0.05), h.z, o.fov ?? 36]); }); }
const wob = (t, t0, a = 0.22) => { const k = (t - t0) / 0.32; return k > 0 && k < 1 ? Math.sin(k * PI * 3) * a * (1 - k) : 0; };
// ---------- the bedroom ----------
const night = () => { mood('inside'); shadowHalf = 16; BEDLIGHT.intensity = 34; };
const bedCam = (t, d, o = {}) => push([o.x0 ?? 402.6, o.y0 ?? 7.4, o.z0 ?? 23.4, 412.6, 3.0, BEDZ, o.f0 ?? 46], [o.x1 ?? 403.4, o.y1 ?? 7.0, o.z1 ?? 22.6, 412.6, 3.0, BEDZ, o.f1 ?? 44], t, d);
// ---------- home ----------
const lapHen = (t) => { const h = HEN; h.visible = true; POST.push(() => { gran.body.updateWorldMatrix(true, false); const p = gran.body.localToWorld(new THREE.Vector3(0, 0.02, 1.25)); bird(h, p.x, p.y + 0.6, p.z + 0.1, gran.root.rotation.y, { sit: 1, peep: 0, nod: Math.sin(t * 1.3) * 0.1, turn: Math.sin(t * 0.9) * 0.3 }); }); };
// ---------- town ----------
const town = () => { mood('day'); shadowHalf = 34; RELIGHT = true; };

// 0 In this town, every kid carries a raw egg to school.
S(0, (t, d) => { outside(); BANNER.visible = false; const w = t * 1.1;
  for (const [c, x, z0, ph] of [[milo, 81.6, -15.6, 0], [dash, 86.4, -15.6, 1.3], [zara, 81.6, -11.6, 0.6], [mochi, 86.4, -11.6, 2.1]]) { const z = Math.max(-16.9, z0 - w); AT(c, x, z, PI, c === dash ? 'cool' : 'smile'); walkP(c, t + ph, 5.5, 0.32); holdBoth(c); inHands(c, EGG[c.o.name], { ry: 0, then: c === zara ? (e) => eggDress(e) : undefined }); }
  push([92.0, 6.4, -20.4, 83.6, 3.0, -11.0, 50], [91.6, 6.3, -19.8, 83.6, 3.0, -11.0, 50], t, d); });
S(0, (t, d) => { outside(); BANNER.visible = false; const z = -12.6 - t * 1.0; AT(milo, 82.6, z, PI, 'happy'); walkP(milo, t, 5.5, 0.3); holdBoth(milo); inHands(milo, EGG.milo, { ry: 0.25 });
  AT(dash, 86.8, z - 0.8, PI, 'cool'); walkP(dash, t + 1.3, 5.5, 0.3); holdBoth(dash); inHands(dash, EGG.dash, { ry: 0 });
  const h = headP(milo); push([h.x - 1.2, h.y - 0.9, h.z - 6.6, h.x, h.y - 1.5, h.z, 38], [h.x - 1.0, h.y - 0.9, h.z - 6.0, h.x, h.y - 1.5, h.z, 38], t, d); }, 'egg');
// 1 On the first day of the year, Mister Pell gave one to each of us. White and cold, with our names on it in pencil.
S(1, (t, d) => { cls(30); day0(); klass('smile'); pellFront('smile', 6); push([628.0, 9.6, -17.8, 619.6, 3.8, 5.0, 52], [627.6, 9.4, -16.8, 619.6, 3.8, 5.0, 52], t, d); });
S(1, (t, d) => { cls(); day0(); klass('smile'); face(milo, 'happy'); milo.neck.rotation.y = -0.35; milo.neck.rotation.x = -0.25; const c = A(t1, 620.4, -2.4, PI / 2 + 0.25, 0); face(c, 'smile'); pellTray(c, 3); cupEgg(EGG.milo, SEATS.milo[0] - 0.4, DESKY, SEATS.milo[1] + 1.85, 0);
  push([628.6, 9.2, -12.0, 621.6, 3.4, -2.2, 48], [628.2, 9.0, -11.4, 621.6, 3.4, -2.2, 48], t, d); }, 'gave');
S(1, (t, d) => { cls(); day0(); klass('smile'); const x = SEATS.milo[0] - 0.4, z = SEATS.milo[1] + 1.85; cupEgg(EGG.milo, x, DESKY, z, 0); push([x + 0.3, DESKY + 1.25, z + 3.0, x, DESKY + 0.68, z, 30], [x + 0.2, DESKY + 1.05, z + 2.3, x, DESKY + 0.7, z, 30], t, d); }, 'White');
// 2 Keep it warm. Keep it safe. And whatever you do, don't drop it.
S(2, (t, d) => { cls(30); day0(); klass('smile'); const c = pellFront('smile', 0); pcu(c, t, d, { dist: 10.4, yaw: 0.2, push: 0.5, ty: -0.7 }); });
S(2, (t, d) => { cls(30); day0(); eggClass({ all: 'flat', mochi: 'smile' }); pellFront('flat'); pointP(t1, -1.4); frontCam(t, d, { fov: 52 }); }, 'whatever');
// 3 That was all he said. Nobody would tell us why. Not even Grandma.
S(3, (t, d) => { cls(); day0(); eggClass('flat'); const k = ramp(t, 0.4, 0.5); milo.neck.rotation.y = -0.5 * k; kcu('milo', t, d, { dist: 8.0, yaw: -0.3, ty: -0.8, push: 0.4 }); });
S(3, (t, d) => { home(); granKnits(t); const c = byGran('smile'); holdBoth(c); inHands(c, EGG.milo, { ry: 0 }); push([386.6, 6.2, 15.4, 392.4, 3.6, 2.4, 44], [387.0, 6.0, 14.4, 392.4, 3.6, 2.4, 44], t, d); }, 'Grandma');
// 4 You'll see, sweetheart. Just keep it warm.
S(4, (t, d) => { home(); granKnits(t, 0.4); face(gran, 'smile'); gran.neck.rotation.x = 0.05; gran.neck.rotation.y = 0.3; const c = byGran('smile'); holdBoth(c); inHands(c, EGG.milo, { ry: 0 }); cu(gran, t, d, { dist: 7.6, yaw: 0.35, push: 0.6 }); });
// 5 So we carried them everywhere. In class. At recess. At Grandma's. In bed.
S(5, (t, d) => { town(); const x0 = 40 + t * 1.6; [[milo, 0], [zara, -3.0], [dash, 3.0], [mochi, -6.0]].forEach(([c, dx], i) => { A(c, x0 + dx * 1.35, 8.4 + (i % 2) * 0.6, PI / 2, 0.3); face(c, c === dash ? 'cool' : 'smile'); walkP(c, t + i * 0.7, 5.5, 0.3); holdBoth(c); inHands(c, EGG[c.o.name], { ry: 0.3, then: c === zara ? (e) => eggDress(e) : undefined }); });
  push([x0 + 9.0, 4.6, 1.4, x0, 3.4, 8.6, 46], [x0 + 10.4, 4.6, 1.4, x0 + 1.4, 3.4, 8.6, 46], t, d); });
S(5, (t, d) => { cls(30); day0('MONDAY'); eggClass('smile'); A(t1, 607.5, 8.25, PI, 0); face(t1, 'smile'); frontCam(t, d, { fov: 52 }); }, 'class');
S(5, (t, d) => { yard(); for (const [c, x, z, ry] of [[milo, 111.8, -12.4, 0.4], [zara, 116.0, -14.6, 0], [dash, 120.2, -12.4, -0.4]]) { A(c, x, z, ry, YRD); face(c, c === dash ? 'cool' : 'happy'); holdBoth(c); inHands(c, EGG[c.o.name], { then: c === zara ? (e) => eggDress(e) : undefined }); }
  const hop = Math.abs(Math.sin(t * 5)); A(mochi, 106, -17.5 + t * 1.2, 0, YRD); mochi.air = hop * 0.5; mochi.lL.sh.rotation.x = -0.9; mochi.lL.el.rotation.x = 1.4; holdBoth(mochi); inHands(mochi, EGG.mochi); face(mochi, 'happy');
  push([112.4, 5.6, -2.6, 113.0, 3.2, -14.4, 50], [112.8, 5.5, -3.4, 113.0, 3.2, -14.4, 50], t, d); }, 'recess');
S(5, (t, d) => { home(); granKnits(t); const c = byGran('happy'); holdBoth(c); inHands(c, EGG.milo, { ry: 0.5 }); cu(milo, t, d, { dist: 8.4, yaw: 0.45, ty: -0.8, push: 0.5 }); }, "Grandma's");
const bedFoot = (t, d) => push([405.4, 7.8, BEDZ + 2.6, 413.6, 2.9, BEDZ - 0.4, 42], [406.2, 7.5, BEDZ + 2.3, 413.6, 2.9, BEDZ - 0.4, 40], t, d);
S(5, (t, d) => { night(); inBed(milo, 'blink'); eggSet(EGG.milo, 414.5, MATY + 0.47, BEDZ - 1.55, { ry: -PI / 2 + 0.5 }); bedFoot(t, d); }, 'bed');
// 6 Zara knitted hers a little hat. Then a scarf to match.
S(6, (t, d) => { cls(); day0('TUESDAY'); eggClass('smile', { egg: { zara: { ry: 0 } } }); face(zara, 'happy'); kcu('zara', t, d, { dist: 7.8, yaw: 0.55, ty: -0.9, push: 0.4 }); });
S(6, (t, d) => { cls(); day0('TUESDAY'); eggClass('smile'); face(zara, 'happy'); handsCam(zara, t, d, { dist: 3.0, push: 0.5, up: 0.7, ty: 0.15, fov: 34 }); }, 'scarf');
// 7 It gets very cold in the mornings.
S(7, (t, d) => { cls(); day0('TUESDAY'); eggClass('smile'); face(zara, 'smile'); zara.neck.rotation.z = Math.sin(t * 2) * 0.06; kcu('zara', t, d, { dist: 8.2, yaw: 0.6, ty: -0.8, push: 0.5 }); });
// 8 Mochi read hers a story every single night. Always the same one.
S(8, (t, d) => { night(); upInBed(mochi, 'smile'); reading(mochi, 4, t); eggSet(EGG.mochi, 414.5, MATY + 0.47, BEDZ - 1.55, { ry: -PI / 2 + 0.5 }); bedCam(t, d, { x0: 404.0, y0: 6.6, z0: 21.4, x1: 404.8, y1: 6.4, z1: 20.6, f0: 44, f1: 42 }); });
S(8, (t, d) => { night(); upInBed(mochi, 'smile'); reading(mochi, 4, t); eggSet(EGG.mochi, 414.5, MATY + 0.47, BEDZ - 1.55, { ry: -PI / 2 + 0.5 }); push([407.2, 8.6, 12.0, 412.8, 3.6, BEDZ - 0.4, 40], [407.6, 8.3, 12.4, 412.8, 3.6, BEDZ - 0.4, 40], t, d); }, 'Always');
// 9 And the brave little egg was never scared again. The end.
S(9, (t, d, W) => { night(); upInBed(mochi, 'happy'); const shut = ramp(t, W('end') + 0.15, 0.25); if (shut < 0.9) reading(mochi, 4, t); eggSet(EGG.mochi, 414.5, MATY + 0.47, BEDZ - 1.55, { ry: -PI / 2 + 0.5 }); cu(mochi, t, d, { dist: 8.0, yaw: -0.25, ty: -0.8, push: 0.5 }); });
// 10 Dash sat on his. Twice.
S(10, (t, d) => { cls(); day0('WEDNESDAY'); eggClass('smile', { skip: ['dash'] }); const [x, z] = SEATS.dash, k = sm(Math.min(1, t / Math.max(0.4, d - 0.05))); DSTOOL.position.set(x, 0, z); eggSet(EGG.dash, x, SEATY, z - 0.25, { ry: 0 });
  Fl(dash, x, lerp(4.9, SEATY + 1.02 + 1.75, k), z - 0.2, 0, 0, 0); face(dash, 'cool'); dash.neck.rotation.y = -0.6; sitP(dash, 1.5 * k); for (const l of [dash.lR, dash.lL]) l.sh.rotation.x = -1.5 * k; push([634.8, 5.2, -0.8, 624.2, 3.6, -0.3, 54], [634.2, 5.1, -0.8, 624.2, 3.5, -0.3, 54], t, d); });
S(10, (t, d) => { yard(); const bx = BENCHP[0] + 0.8, k = sm(Math.min(1, t / Math.max(0.3, d * 0.55))); eggSet(EGG.dash, bx, 1.625, BENCHP[1] + 0.3, { ry: 0 });
  Fl(dash, bx, lerp(5.1, 1.625 + 1.02 + 1.9, k), BENCHP[1] + 0.65, 0, 0, 0); face(dash, t > d * 0.6 ? 'shock' : 'cool'); sitP(dash, 1.5 * k); for (const l of [dash.lR, dash.lL]) l.sh.rotation.x = -1.5 * k; if (t > d * 0.6) for (const [l, s_] of [[dash.aR, 1], [dash.aL, -1]]) { l.sh.rotation.set(-0.95 + Math.sin(t * 20 + s_) * 0.08, 0, s_ * 0.3); l.el.rotation.set(-0.7, 0, 0); }
  push([bx + 9.4, 5.4, BENCHP[1] + 7.2, bx, 3.8, BENCHP[1], 50], [bx + 8.8, 5.3, BENCHP[1] + 6.8, bx, 3.8, BENCHP[1], 50], t, d); }, 'Twice');
// 11 It's fine! It's totally fine. Eggs are way tougher than they look.
S(11, (t, d) => { yard(); const c = A(dash, 117.0, -13.6, -0.5, YRD); face(c, 'cool'); holdBoth(c, 1, 0.3); inHands(c, EGG.dash, { rz: Math.sin(t * 6) * 0.08 }); A(milo, 112.0, -15.0, 0.6, YRD); face(milo, 'flat'); holdBoth(milo); inHands(milo, EGG.milo); cu(dash, t, d, { dist: 8.4, yaw: 0.35, ty: -0.5, push: 0.5 }); });
// 12 They are not.
S(12, (t, d) => { yard(); A(dash, 117.0, -13.6, -0.5, YRD); face(dash, 'cool'); holdBoth(dash, 1, 0.3); inHands(dash, EGG.dash); const c = A(milo, 112.0, -15.0, 0.6, YRD); face(c, 'flat'); holdBoth(c); inHands(c, EGG.milo, { ry: -0.2 }); cu(milo, t, d, { dist: 7.8, yaw: -0.4, ty: -0.7, push: 0.3 }); });
// 13 By spring, the eggs felt different. Warmer. Heavier. And when the room was very quiet, I was sure mine moved.
S(13, (t, d) => { cls(30); chalk([['SPRING', '#c9f0a8', 1], ['KEEP IT WARM', '#f6f5ea', 0.8]]); eggClass('smile'); A(t1, 607.5, 8.25, PI, 0); face(t1, 'smile'); frontCam(t, d, { fov: 50 }); });
S(13, (t, d) => { cls(); chalk([['SPRING', '#c9f0a8', 1]]); eggClass('smile'); face(milo, 'flat'); milo.neck.rotation.x = 0.35; handsCam(milo, t, d, { dist: 3.4, push: 0.5, up: 0.6, ry: 0 }); }, 'Warmer');
S(13, (t, d) => { cls(); chalk([['SPRING', '#c9f0a8', 1]]); eggClass('flat'); push([629.6, 7.0, 5.0, 619.6, 2.8, -6.0, 52], [629.2, 6.8, 4.4, 619.6, 2.8, -6.0, 52], t, d); }, 'quiet');
S(13, (t, d, W) => { cls(); chalk([['SPRING', '#c9f0a8', 1]]); eggClass('flat', { egg: { milo: { rz: wob(t, W('moved') + 0.05, 0.2) } } }); face(milo, t > W('moved') + 0.15 ? 'shock' : 'flat'); milo.neck.rotation.x = 0.35; handsCam(milo, t, d, { dist: 3.0, push: 0.3, up: 0.6 }); }, 'sure');
// 14 Mine's doing push-ups in there. I can feel it.
S(14, (t, d) => { cls(); chalk([['SPRING', '#c9f0a8', 1]]); eggClass('smile', { skip: ['dash'] }); const c = seat('dash'); face(c, 'cool'); holdBoth(c, 1, 0.3); inHands(c, EGG.dash, { rz: wob(t % 0.9, 0.1, 0.12) }); c.neck.rotation.z = -0.22; c.neck.rotation.x = 0.15; kcu('dash', t, d, { dist: 8.0, yaw: -0.2, ty: -0.2, push: 0.4 }); });
// 15 On the last day of school, the whole school stood in the yard for assembly, and Mister Pell climbed up on the steps.
S(15, (t, d) => { assembly(0, 'smile'); A(t1, 84.0, -16.8, 0, 0.2); face(t1, 'smile'); asmWide(t, d); });
S(15, (t, d) => { const p = assembly(0, 'smile'); const k = Math.min(1, t / Math.max(0.5, d * 0.85)), [z, y] = stepPath(k); A(p, 84, z, PI, y); if (k < 0.28 || (k > 0.47 && k < 0.73)) walkP(p, t, 6, 0.22); face(p, 'smile');
  push([75.0, 6.2, -14.2, 84.0, 4.4, -18.0, 46], [75.4, 6.2, -14.6, 84.0, 4.6, -18.4, 46], t, d); }, 'Mister');
// 16 Eggs up, please. Nice and high.
S(16, (t, d) => { const p = assembly(0, 'smile'); raiseP(p, 'aR', ramp(t, 0.1, 0.5)); pellHigh(p, t, d, { ty: 0.6, fov: 40 }); });
// 17 So we held them up. Every egg in the school, all at once, in the sun.
S(17, (t, d) => { assembly(ramp(t, 0.1, 0.7), 'happy'); asmBack(t, d); });
S(17, (t, d) => { assembly(1, 'happy'); asmWide(t, d); }, 'Every');
// 18 Then mine went tap.
S(18, (t, d, W) => { assembly({ all: 1 }, 'happy', { hatch: { milo: { rz: wob(t, W('tap') + 0.02) } } }); eggCam(milo, t, d, { dist: 3.6, push: 0.3, yaw: 0.15 }); });
// 19 Tap. Tap-tap. All across the yard, like the first drops of rain.
const taps = (t, t0) => wob(t, t0) + wob(t, t0 + 0.5) + wob(t, t0 + 0.75);
S(19, (t, d) => { assembly(1, 'happy', { hatch: { zara: { rz: taps(t, 0.0) } } }); eggCam(zara, t, d, { dist: 3.6, push: 0.4, yaw: -0.15 }); });
S(19, (t, d) => { const hz = {}; ['k3', 'zara', 'milo', 'dash', 'k4', 'mochi', 'k1', 'k2', 'k5', 'k6'].forEach((k, i) => { if (k !== 'dash') hz[k] = { rz: wob((t + i * 0.37) % 1.1, 0.1, 0.18) }; }); assembly(1, { all: 'happy' }, { hatch: hz }); asmBack(t, d, 54, 52); }, 'All');
// 20 A crack ran right through my name, and a tiny wet beak poked out.
S(20, (t, d, W) => { assembly(1, 'happy', { hatch: { milo: { crack: Math.min(1, t / Math.max(0.6, W('name') + 0.2)), beak: ramp(t, W('beak') - 0.05, 0.35) } } }); eggCam(milo, t, d, { dist: 2.6, push: 0.4, yaw: 0.0, fov: 32 }); });
// 21 Then it was everywhere. Zara's chick came out already wearing the hat.
const OPEN_ALL = (t, t0 = 0, skip = ['dash']) => { const h = {}; ['k3', 'zara', 'milo', 'mochi', 'k1', 'k2', 'k4', 'k5', 'k6'].forEach((k, i) => { if (skip.includes(k)) return; const o = ramp(t, t0 + i * 0.12, 0.5); h[k] = { crack: 1, open: o, capGone: 0.95, bird: o > 0.3 ? CHICK[i] : null, bo: { peep: peepK(t, i), s: 0.82 * Math.min(1, o * 1.4) } }; }); return h; };
S(21, (t, d) => { assembly({ all: 1 }, 'happy', { hatch: OPEN_ALL(t, 0.1) }); asmBack(t, d, 54, 50); });
S(21, (t, d, W) => { const o = ramp(t, 0.15, 0.6); assembly(1, 'happy', { hatch: { ...OPEN_ALL(9), zara: { crack: 1, open: o, capGone: 0.95, noHat: true, bird: o > 0.2 ? CHICK[1] : null, bo: { peep: peepK(t, 2) * 0.6, s: 0.82 } } } });
  if (o > 0.2) POST.push(() => { const b = CHICK[1]; b.updateMatrixWorld(true); CHAT.visible = true; CHAT.position.copy(b.userData.head.localToWorld(new THREE.Vector3(0, 0.12, -0.02))); CHAT.rotation.set(0, b.rotation.y, -0.15); });
  else POST.push(() => { HAT.visible = true; });
  if (o <= 0.2) POST.push(() => { const e = EGG.zara; HAT.visible = true; HAT.position.copy(e.localToWorld(new THREE.Vector3(0, EGGH - 0.17, 0))); HAT.quaternion.copy(e.quaternion); });
  eggCam(zara, t, d, { dist: 3.0, push: 0.3, yaw: -0.1, ty: 0.1 }); }, "Zara's");
// 22 I knew it was the right size.
const zaraChick = (t) => { const c = AT(zara, ...ROWS.zara, PI + 0.5, 'happy'); holdBoth(c, 1, 0.25); inHands(c, EGG.zara, { crack: 1, open: 1, capGone: 0.9, then: (e) => { inCup(CHICK[1], { peep: peepK(t, 2) * 0.5, ry: e.rotation.y })(e); POST.push(() => { const b = CHICK[1]; b.updateMatrixWorld(true); CHAT.visible = true; CHAT.position.copy(b.userData.head.localToWorld(new THREE.Vector3(0, 0.12, -0.02))); CHAT.rotation.set(0, b.rotation.y, -0.15); }); } }); return c; };
S(22, (t, d) => { assembly(1, 'happy', { skip: ['zara'], hatch: OPEN_ALL(9) }); zaraChick(t); kidCu(zara, t, d, { ty: -0.9 }); });
// 23 Mochi's came out yawning, like it already knew how the story ends.
const mochiChick = (t, yawn = 1) => { const c = AT(mochi, ...ROWS.mochi, PI + 0.6, 'happy'); holdBoth(c, 1, 0.25); inHands(c, EGG.mochi, { crack: 1, open: 1, capGone: 0.9, then: inCup(CHICK[3], { peep: yawn, nod: -0.2 * yawn }) }); return c; };
S(23, (t, d) => { assembly(1, 'happy', { skip: ['mochi'], hatch: OPEN_ALL(9) }); mochiChick(t, Math.sin(Math.min(1, t / 1.6) * PI)); handsCam(mochi, t, d, { dist: 3.2, push: 0.3, up: 0.9, ty: 0.3, fov: 34 }); });
S(23, (t, d) => { assembly(1, 'happy', { skip: ['mochi'], hatch: OPEN_ALL(9) }); mochiChick(t, 0.2); kidCu(mochi, t, d, { ty: -0.8 }); }, 'like');
// 24 In one minute, the whole yard was peeping. Chicks on shoes. Chicks on shoulders. A chick on Mister Pell's head.
const PELL_CHICK = (t) => onHead(t1, CHICK[25], 0.32, { peep: peepK(t, 5), ry: 0.4 });
S(24, (t, d) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9) }); groundChicks(t, 18, 6); asmWide(t, d); });
S(24, (t, d) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9) }); groundChicks(t, 18, 6); onShoe(milo, CHICK[4], 'lR', { peep: peepK(t, 1) }); onShoe(milo, CHICK[5], 'lL', { peep: peepK(t, 3), ry: 0.5 }); push([80.6, 2.4, -17.6, 82.2, 0.6, -12.6, 46], [80.8, 2.3, -17.2, 82.2, 0.6, -12.6, 46], t, d); }, 'shoes');
S(24, (t, d) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9) }); onShoulder(milo, CHICK[4], 'aL', { peep: peepK(t, 1), ry: 0.4 }); onShoulder(milo, CHICK[5], 'aR', { peep: peepK(t, 3), ry: -0.3 }); kidCu(milo, t, d, { yaw: 0.25, dist: 6.6, ty: -0.2, fov: 46 }); }, 'shoulders');
S(24, (t, d) => { const p = assembly(0.0, 'happy', { hatch: OPEN_ALL(9), pf: 'flat' }); PELL_CHICK(t); pellHigh(p, t, d, { ty: 0.7 }); }, 'chick', 2);
// 25 That's where every chicken in this town comes from. Even Grandma's old brown hen was carried to school once, by Grandma.
S(25, (t, d) => { town(); HENS.forEach((h, i) => { const x = 8 + i * 2.6 + Math.sin(t * 0.8 + i) * 0.3; bird(h, x, 0.3, 9.4 + (i % 2) * 1.2, -1.0 + i * 0.9, { nod: Math.max(0, Math.sin(t * 3 + i * 2)) * 0.7, lean: Math.max(0, Math.sin(t * 3 + i * 2)) * 0.4 }); });
  push([4.0, 3.2, 18.6, 10.6, 1.4, 9.2, 44], [5.0, 3.1, 18.0, 10.6, 1.4, 9.2, 44], t, d); });
S(25, (t, d) => { home(); Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); face(gran, 'smile'); gran.neck.rotation.x = 0.28; for (const [l, s] of [[gran.aR, 1], [gran.aL, -1]]) { l.sh.rotation.set(-0.62, 0, s * 0.06); l.el.rotation.set(-0.45, 0, -s * 0.3); } lapHen(t);
  cu(gran, t, d, { dist: 9.6, yaw: 0.3, ty: -1.2, push: 0.6, fov: 38 }); }, 'Even');
// 26 Only Dash's egg didn't move.
S(26, (t, d) => { assembly(0.0, { all: 'happy', dash: 'sad' }, { hatch: OPEN_ALL(9), skip: ['dash'] }); groundChicks(t, 12, 6); dashEgg({ ry: 0 }, 'sad'); dashCam(t, d, { dist: 7.0, fov: 40 }); });
// 27 Come on, buddy. Come on. I said sorry about the sitting.
const dashCam = (t, d, o = {}) => POST.push(() => { const c = dash, h = headP(c), a = handOf(c, 'aR', HANDD), b = handOf(c, 'aL', HANDD), m = a.add(b).multiplyScalar(0.5), tg = h.clone().lerp(m, o.k ?? 0.45), ry = c.root.rotation.y + (o.yaw ?? 0.25), D = (o.dist ?? 6.0) - eo(Math.min(1, t / d)) * (o.push ?? 0.4);
  cam([tg.x + Math.sin(ry) * D, tg.y + (o.up ?? 0.5), tg.z + Math.cos(ry) * D, tg.x, tg.y, tg.z, o.fov ?? 38]); });
const dashEgg = (o = {}, f = 'sad') => { const c = AT(dash, ...ROWS.dash, PI + 0.3, f); holdBoth(c, 1, -0.25); if (!o.stand) inHands(c, EGG.dash, o); return c; };
S(27, (t, d) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9), skip: ['dash'] }); const c = dashEgg({ ry: 0 }, 'sad'); c.neck.rotation.x = 0.25; dashCam(t, d); });
// 28 Then, very slowly, it cracked. And out came something fluffy and yellow, with big flat feet and a big flat beak.
// the duckling climbs out of the shell; once out (o.stand) it stands on Dash's two fists, the shell gone
const duckOut = (t, k, o = {}) => { const bo = { peep: o.peep || 0, turn: o.turn || 0, flap: o.flap || 0 };
  const c = dashEgg({ stand: o.stand, crack: 1, open: k, capGone: 0.9, then: (e) => { if (k > 0.2) bird(DUCK, e.position.x, e.position.y + 0.18, e.position.z, e.rotation.y, { ...bo, s: 0.85 * Math.min(1, k * 1.3), sit: true }); } }, o.f || 'sad');
  if (o.stand) POST.push(() => { const a = handOf(c, 'aR', HANDD), b = handOf(c, 'aL', HANDD), m = a.add(b).multiplyScalar(0.5); bird(DUCK, m.x, m.y + 0.17, m.z, c.root.rotation.y, { ...bo, s: 0.85 }); }); return c; };
S(28, (t, d, W) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9), skip: ['dash'] }); dashEgg({ ry: 0, crack: Math.min(1, t / Math.max(0.8, W('cracked') + 0.3)), rz: wob(t % 1.2, 0.2, 0.1) }, 'sad'); handsCam(dash, t, d, { dist: 3.0, push: 0.3, up: 0.6, ty: 0.25, yaw: 0.1 }); });
S(28, (t, d) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9), skip: ['dash'] }); duckOut(t, ramp(t, 0.1, 0.9), { f: t > 0.9 ? 'shock' : 'sad', flap: peepK(t, 1, 4) * 0.5 }); handsCam(dash, t, d, { dist: 3.4, push: 0.4, up: 0.9, ty: 0.5, yaw: 0.1 }); }, 'out');
S(28, (t, d) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9), skip: ['dash'] }); duckOut(t, 1, { f: 'shock', stand: true }); handsCam(dash, t, d, { dist: 3.3, push: 0.2, up: 0.7, ty: 0.5, yaw: 0.3, fov: 30 }); }, 'feet');
S(28, (t, d) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9), skip: ['dash'] }); duckOut(t, 1, { f: 'shock', stand: true, peep: peepK(t, 0, 6) * 0.7 }); handsCam(dash, t, d, { dist: 2.4, push: 0.2, up: 1.0, ty: 0.85, yaw: 0.25, fov: 30 }); }, 'beak');
// 29 Is it broken?
S(29, (t, d) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9), skip: ['dash'] }); const c = duckOut(t, 1, { f: 'shock', stand: true, turn: Math.sin(t * 2) * 0.4 }); c.neck.rotation.x = 0.2; dashCam(t, d); });
// 30 That is a duck, Dash.
S(30, (t, d) => { const p = assembly(0.0, 'happy', { hatch: OPEN_ALL(9), pf: 'flat', skip: ['dash'] }); duckOut(t, 1, { f: 'shock', stand: true }); PELL_CHICK(t); pellHigh(p, t, d, { yaw: -0.1, ty: 0.7 }); });
// 31 Nobody knows how. Zara says it's the sitting. Dash says it's because he's special.
S(31, (t, d) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9), skip: ['dash'] }); duckOut(t, 1, { f: 'cool', stand: true }); groundChicks(t, 18, 6); asmWide(t, d); });
S(31, (t, d) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9), skip: ['zara', 'dash'] }); duckOut(t, 1, { f: 'cool', stand: true }); zaraChick(t); zara.neck.rotation.y = -0.3; kidCu(zara, t, d, { ty: -0.8 }); }, 'Zara');
S(31, (t, d) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9), skip: ['dash'] }); const c = duckOut(t, 1, { f: 'cool', stand: true, turn: 0.4 }); dashCam(t, d); }, 'Dash');
// 32 Very special.
S(32, (t, d) => { assembly(0.0, 'happy', { hatch: OPEN_ALL(9), skip: ['dash'] }); const c = AT(dash, ...ROWS.dash, PI + 0.3, 'cool'); onHead(c, DUCK, 0.05, { s: 0.85, peep: peepK(t, 2) * 0.5, ry: 0 }); c.neck.rotation.z = Math.sin(t * 3) * 0.05; kidCu(c, t, d, { dist: 8.4, ty: 0.3 }); });
// 33 It followed him out of the gate, all the way home, and into bed. It never left his side all summer.
S(33, (t, d) => { town(); const x = 20 + t * 1.6; A(dash, x, 8.6, PI / 2, 0.3); face(dash, 'cool'); walkP(dash, t, 5.5, 0.35); const wx = x - 2.4; bird(DUCK, wx, 0.3, 8.6, PI / 2, { s: 0.85, bob: Math.abs(Math.sin(t * 9)) * 0.06, flap: 0.15, turn: Math.sin(t * 9) * 0.12 }); DUCK.rotation.z = Math.sin(t * 9) * 0.12;
  push([x + 6.0, 4.8, 0.6, x - 1.0, 3.6, 8.6, 50], [x + 7.6, 4.8, 0.6, x + 0.6, 3.6, 8.6, 50], t, d); });
S(33, (t, d) => { night(); inBed(dash, 'cool', 0.6); BLM.color.set('#ffffff'); bird(DUCK, 414.9, MATY + 0.55, BEDZ + 1.45, -PI / 2 - 0.5, { s: 0.85, sit: 1 }); push([409.4, 10.4, BEDZ + 3.4, 413.8, 3.6, BEDZ - 0.5, 38], [409.8, 10.1, BEDZ + 3.1, 413.8, 3.6, BEDZ - 0.5, 36], t, d); }, 'bed');
S(33, (t, d) => { mood('dusk'); shadowHalf = 30; const c = sitOn(dash, BENCHP[0] - 1.0, BENCHP[1] + 0.75, 0, 1.625); face(c, 'cool'); bird(DUCK, BENCHP[0] + 1.6, 1.625, BENCHP[1] + 0.3, -0.4, { s: 0.85, sit: 1, turn: Math.sin(t) * 0.3 }); push([BENCHP[0] + 1.4, 5.6, BENCHP[1] + 11.0, BENCHP[0] + 0.2, 4.2, BENCHP[1], 46], [BENCHP[0] + 1.2, 5.5, BENCHP[1] + 10.2, BENCHP[0] + 0.2, 4.2, BENCHP[1], 46], t, d); }, 'never');
// 34 And on the first day of the next year, it followed him into class.
S(34, (t, d) => { cls(30); day0(); eggClass('smile', { skip: ['dash'] }); const z = -1.0 + Math.min(1, t / Math.max(0.6, d - 0.2)) * 0, k = Math.min(1, t / Math.max(0.6, d - 0.3)); const x = 620, zz = 7.2 - k * 5.2; AT(dash, x, zz, PI, 'cool'); dash.root.position.y = 0; dash.o.baseY = 0; walkP(dash, t, 5.5, 0.35);
  bird(DUCK, x + 1.7, 0.0, zz + 1.9, PI, { s: 0.85, bob: Math.abs(Math.sin(t * 9)) * 0.06, flap: 0.15 }); DUCK.rotation.z = Math.sin(t * 9) * 0.12; push([620.0, 6.2, -12.0, 620.0, 2.6, 6.0, 50], [620.0, 6.0, -11.0, 620.0, 2.6, 6.0, 50], t, d); });
// 35 Mister Pell opened the big green book. He looked at the duck for a long time.
const duckDesk = (o = {}, ry = -1.0) => bird(DUCK, SEATS.dash[0] - 1.6, DESKY, SEATS.dash[1] + 2.35, ry, { s: 0.85, ...o });
S(35, (t, d) => { cls(30); day0(); eggClass('smile'); duckDesk(); pellRead('flat'); reg({ day: 3, ticks: 6 }); deskWide(t, d); });
S(35, (t, d) => { cls(30); day0(); eggClass('smile'); duckDesk(); const c = pellAt('flat', 0); c.neck.rotation.y = 0.55 * ramp(t, 0.1, 0.6); c.neck.rotation.x = 0.1; reg({ day: 3, ticks: 6 }); pcu(c, t, d, { dist: 10.0, yaw: 0.35, push: 0.5, fov: 34 }); }, 'looked');
// 36 Duck?  (then it quacks)
const QUACK = () => LN[36].end + 0.4;
S(36, (t, d) => { cls(30); day0(); eggClass('smile'); duckDesk(); const c = pellAt('flat', 0.55); reg({ day: 3, ticks: 6 }); pcu(c, t, d, { dist: 10.0, yaw: 0.35, push: 0.4, fov: 34 }); }, undefined, 0, 0.05);
S(36, (t, d) => { cls(); day0(); eggClass('smile'); face(dash, 'cool'); duckDesk({ peep: pulse(_T, QUACK() - 0.04, 0.3) * 1.0, nod: -0.25 * pulse(_T, QUACK() - 0.04, 0.3), flap: 0.5 * pulse(_T, QUACK(), 0.3) }, -0.25);
  const x = SEATS.dash[0] - 1.6, z = SEATS.dash[1] + 2.35; push([x - 0.8, DESKY + 1.3, z + 3.6, x, DESKY + 0.6, z, 34], [x - 0.7, DESKY + 1.2, z + 3.2, x, DESKY + 0.6, z, 34], t, d); }, undefined, 0, 0.55);
// 37 Present.
S(37, (t, d) => { cls(30); pellTick('flat', Math.sin(t * 5) * 0.03); reg({ day: 3, ticks: 6 + ramp(t, 0.15, 0.7) }); bookL(t, d); });
