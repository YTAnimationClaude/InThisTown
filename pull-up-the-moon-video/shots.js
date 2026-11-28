// ====================== PULL UP THE MOON: shots cut on the narration's word timings ======================
const TLN = await (await fetch('timeline.json')).json();
const LINES = TLN.lines, LN = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = TLN.duration;
function WT(i, word, nth = 0) { const ws = LN[i].words, tg = word.toLowerCase(); let n = 0; for (const w of ws) { const nw = w.w.toLowerCase().replace(/[^a-z0-9'\-]/g, ''); if ((nw === tg || (tg.length >= 4 && nw.includes(tg))) && n++ === nth) return w.s; } console.warn('word not found', i, word); return LN[i].start; }
const shots = [];
const S = (i, fn, word, nth) => shots.push({ t: word ? WT(i, word, nth) - 0.05 : LN[i].start - 0.06, fn, i });
const sm = smooth, eo = easeOut;
const pulse = (t, t0, d = 0.25) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(k * PI) : 0; };
const ramp = (t, t0, d = 0.3) => eo((t - t0) / d);
const clamp01 = (k) => Math.min(1, Math.max(0, k));
const wpos = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };
const headP = (c) => { const h = wpos(c.neck); h.y += 0.75 - (c.body.position.y - 2); return h; };
function cu(c, t, d, o = {}) { const h = headP(c), ry = c.root.rotation.y + (o.yaw ?? 0.15), D = (o.dist ?? 7.5) - eo(t / d) * (o.push ?? 0.8); cam([h.x + sin(ry) * D, h.y + (o.up ?? 0.1), h.z + cos(ry) * D, h.x + (o.tx ?? 0), h.y + (o.ty ?? 0), h.z + (o.tz ?? 0), o.fov ?? 36]); }
const sunFrom = (dx, dy, dz) => sun.position.set(sun.target.position.x + dx, dy, sun.target.position.z + dz);
const still = (v) => cam(v);
const push = (a, b, t, d, f = sm) => cam(mixv(a, b, f(t / d)));
const moonSun = () => sunFrom(-6, 70, -60);             // light from the moon's side of the sky
const ROOMY = 0, PORCH = 1.2;

// ---------- the pull line: slots along the rope, alternating sides, everyone turned towards the rope like a real tug of war ----------
const SZ = (i) => PZ + 3.6 + i * 2.3; window.PP = { alpha: 1.35, off: 1.9, f: -1.5, b: 1.4, px: 0.2, py: -0.9, pz: -0.5, dy: 0 }; const PPv = () => window.PP;
let GRIPS = [], ROPE = null, TAILZ = null;
const _g = new THREE.Vector3();
const gripW = (arm) => { arm.el.updateWorldMatrix(true, false); return _g.set(0, -0.85, 0).applyMatrix4(arm.el.matrixWorld).clone(); };
// c pulls at slot i. o: heave 0..1 (the big lean of a pull), lean, side, dz, strain (shaking), hands: false to leave the arms free
function puller(c, i, o = {}) {
  const side = o.side ?? (i % 2 ? -1 : 1), h = o.heave ?? 0, z0 = SZ(i) + (o.dz ?? 0) + 0.35 * h, lean = (o.lean ?? 0.2) + 0.1 * h;
  const P = PPv(), ALPHA = P.alpha; A(c, RX + side * P.off, z0, PI + side * ALPHA, 0);
  const sh = (o.strain ?? 0) * sin(_T * 47 + i) * 0.02;
  c.body.rotation.set(-lean * Math.cos(ALPHA) + sh, 0, -side * lean * Math.sin(ALPHA));
  const [fwd, back] = side > 0 ? [c.lL, c.lR] : [c.lR, c.lL];
  fwd.sh.rotation.set(-0.42, 0, 0); fwd.el.rotation.x = 0.3; back.sh.rotation.set(0.24, 0, 0); back.el.rotation.x = 0.2;
  c.root.position.y = 0;
  if (o.hands === false) return c;
  const ry = RY + (o.dy ?? 0) + (PPv().dy || 0); c.root.updateMatrixWorld(true);
  const sR = wpos(c.aR.sh), sL = wpos(c.aL.sh), [aB, aF] = sR.z > sL.z ? [c.aR, c.aL] : [c.aL, c.aR];
  const F = new THREE.Vector3(RX, ry, z0 + P.f + (o.fz ?? 0)), B = new THREE.Vector3(RX, ry, z0 + P.b + (o.bz ?? 0));
  reach(c, aB, B, [0, -0.85, 0], [P.px, P.py, P.pz]); GRIPS.push(gripW(aB));
  if (o.cheer) { aF.sh.rotation.set(-2.8, 0, (aF === c.aR ? 1 : -1) * 0.25); aF.el.rotation.set(-0.2, 0, 0); c.air = 0.25 * Math.abs(sin(_T * 7 + (o.air || 0))); }
  else { reach(c, aF, F, [0, -0.85, 0], [P.px, P.py, P.pz]); GRIPS.push(gripW(aF)); } TAILZ = Math.max(TAILZ ?? -1e9, z0 + 0.55);
  return c;
}
// Grandma alone: hand over hand. p = how far the rope has come in (world units); each hand grips at the front and pulls back to the hip
function handOver(c, p, o = {}) { return puller(c, 0, { heave: 0.5 + 0.5 * sin(p * 2.4), lean: 0.16, ...o }); }
// the whole rope for this frame: moon -> hook -> under the wheel -> through every gripping hand -> down to the coil
function wheelArc() { const C = new THREE.Vector3(RX, RY + WR, PZ), d = new THREE.Vector3().subVectors(HOOK_IN, C); const th1 = Math.atan2(d.y, d.z) + PI / 2;   // departure angle (from +z towards +y)
  const pts = []; for (let k = 0; k <= 5; k++) { const th = lerp(1.5 * PI, th1 + (th1 < 0 ? 2 * PI : 0), k / 5); pts.push(new THREE.Vector3(RX, C.y + WR * Math.sin(th), PZ + WR * Math.cos(th))); } return pts; }
function buildRope() { if (!ROPE) return; MOON.updateMatrixWorld(true); const pts = [moonTop(), HOOK_IN, ...wheelArc().reverse()];
  if (ROPE.tied || !GRIPS.length) { if (ROPE.via) pts.push(...ROPE.via); pts.push(new THREE.Vector3(RX, 1.95, PZ + 0.78), new THREE.Vector3(RX - 0.15, 1.2, PZ + 0.9), new THREE.Vector3(RX - 0.6, 0.15, PZ + 1.9)); put(COIL, RX - 1.8, 0, PZ + 2.4); }
  else if (ROPE.tail) { GRIPS.sort((a, b) => a.z - b.z); pts.push(...GRIPS, ...ROPE.tail); put(COIL, ROPE.coil[0], 0, ROPE.coil[1]); }
  else { GRIPS.sort((a, b) => a.z - b.z); pts.push(...GRIPS); const L0 = GRIPS[GRIPS.length - 1]; const sx = ROPE.tailSide ?? -1;
    pts.push(new THREE.Vector3(RX + sx * 0.3, Math.max(0.6, L0.y - 1.4), L0.z + 1.1), new THREE.Vector3(RX + sx * 0.9, 0.15, L0.z + 2.0), new THREE.Vector3(RX + sx * 1.9, 0.15, L0.z + 2.6)); put(COIL, RX + sx * 2.9, 0, L0.z + 2.6); }
  drawPoly(RP, pts, ROPE.shift || 0); WHEEL.rotation.x = -(ROPE.shift || 0) / WR; }
const setRope = (shift = 0, o = {}) => { ROPE = { shift, ...o }; };

// ---------- other helpers ----------
const kidsFaceRed = (k) => { for (const c of [milo, dash, mochi]) { const hd = c.neck.children[0]; hd.material.color.copy(hd.userData.c0).lerp(new THREE.Color('#ff6a55'), 0.5 * k); } };
for (const c of [milo, dash, mochi]) { const hd = c.neck.children[0]; hd.material = hd.material.clone(); hd.userData.c0 = hd.material.color.clone(); }
function granChair(f = 'smile') { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.3, 0, 0.12); gran.aL.sh.rotation.set(-0.3, 0, -0.12); gran.aR.el.rotation.x = -0.4; gran.aL.el.rotation.x = -0.4; face(gran, f); return gran; }
const roomCam = (a, b, t, d) => push(a, b, t, d);
function cuLine(c, t, d, o = {}) { const h = headP(c), s = Math.sign(c.root.position.x - RX) || 1, k = o.k ?? 1.45, p = eo(clamp01(t / d)) * (o.push ?? 0.06);
  cam([h.x - s * 2.3 * k * (1 - p), h.y + (o.up ?? 2.4) * k * (1 - p), h.z - 3.8 * k * (1 - p), h.x, h.y - (o.ty ?? 0.35), h.z, o.fov ?? 36]); }
const TEAR = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), M('#8fd8ff', { roughness: 0.1, emissive: '#5ab8ff', emissiveIntensity: 0.6 })); TEAR.scale.set(1, 1.4, 0.6); dash.neck.add(TEAR); registerColliders(dash);
const yardWide = (t, d, a = [RX + 16, 12, -36, RX, 4, -56, 50], b = [RX + 15.2, 11.6, -37.2, RX, 4, -56, 50]) => push(a, b, t, d);
const hillCam = (t, d, a = [RX + 2.4, 5.2, -44, RX, 28, -170, 40], b = [RX + 2.4, 5.4, -45.5, RX, 29, -170, 40]) => push(a, b, t, d);

// 0 In this town, somebody has to pull the moon up every night.
S(0, (t, d) => { md('moonless'); porch([1, 1, 1]); push([-30, 24, 48, -34, 22, -140, 50], [-30, 23, 44, -34, 23, -140, 50], t, d); });
S(0, (t, d) => { md('moonless'); setMoon(MOON_DOWN); setRope(0, { tied: true }); hillCam(t, d); }, 'moon');
// 1 And that somebody is my grandma.
S(1, (t, d) => { md('moonless'); setRope(0, { tied: true }); A(gran, RX + 2.6, PZ + 4.2, -0.5, 0); face(gran, 'granny'); showGloves('gran', true); cu(gran, t, d, { dist: 8.6, yaw: 0.35, ty: -0.4, push: 0.6 }); moonSun(); });
// 2 Behind our house, there's a big old rope. It runs up to a hook in the sky, and down behind the hill, where the moon sleeps all day.
S(2, (t, d) => { md('moonless'); setRope(0, { tied: true }); yardWide(t, d); });
S(2, (t, d) => { md('moonless'); setRope(0, { tied: true }); const k = sm(clamp01(t / d)); cam([RX + 3.2, 1.8, PZ + 7, lerp(RX, HOOK.x, k), lerp(40, HOOK.y - 3, k), lerp(-110, HOOK.z, k), lerp(54, 16, k)]); }, 'runs');
S(2, (t, d) => { md('day'); setRope(0, { tied: true }); hillCam(t, d, [RX + 3, 6, -50, RX, 22, -170, 42], [RX + 3, 6.2, -52, RX, 22, -170, 42]); }, 'down');
// 3 Every evening at eight, Grandma puts on her gloves, and she pulls. Hand over hand.
S(3, (t, d) => { md('eve'); setRope(0, { tied: true }); A(gran, RX + 2.6, PZ + 4.2, -0.4, 0); face(gran, 'granny'); const k = ramp(t, 0.4, 0.5); showGloves('gran', t > 0.65);
  for (const [a, s] of [[gran.aR, 1], [gran.aL, -1]]) { a.sh.rotation.set(-1.2 * k, 0, s * 0.25 * k); a.el.rotation.set(-0.7 * k, 0, 0); }
  cu(gran, t, d, { dist: 8.4, yaw: 0.2, ty: -1.0, up: -0.4, push: 0.4 }); });
S(3, (t, d) => { md('moonless'); showGloves('gran', true); handOver(gran, t * 2.2); setRope(t * 2.2); face(gran, 'granny'); push([RX - 9.5, 5.6, PZ + 7.5, RX + 0.5, 3.6, PZ + 2.6, 46], [RX - 9, 5.4, PZ + 7, RX + 0.5, 3.6, PZ + 2.6, 46], t, d); moonSun(); }, 'pulls');
S(3, (t, d) => { md('moonless'); showGloves('gran', true); handOver(gran, (t + 1) * 2.2); setRope((t + 1) * 2.2); face(gran, 'granny'); still([RX - 3.0, 4.8, SZ(0) + 1.6, RX + 0.4, 3.4, SZ(0) - 0.8, 40]); moonSun(); }, 'Hand');
// 4 Up you come, old thing.
S(4, (t, d) => { md('moonless'); showGloves('gran', true); handOver(gran, (t + 3) * 2.2); setRope((t + 3) * 2.2); face(gran, 'granny'); still([RX - 3.4, 5.2, SZ(0) - 6.0, RX + 1.4, 4.6, SZ(0), 36]); moonSun(); });
// 5 And slowly, over the hill, the moon comes up.
S(5, (t, d) => { md('night', 0.4 * t / d); setMoon(lerp(MOON_PEEK - 4, 40, sm(t / d))); setRope(t); hillCam(t, d); });
// 105 Grandma says it's lighter than it looks.
S(105, (t, d) => { md('night', 0.9); setMoon(MOON_UP); setRope(0, { tied: true }); A(gran, RX + 2.2, PZ + 3.6, -0.5, 0); face(gran, 'granny'); showGloves('gran', true); const k = pulse(t, 0.2, 0.9); gran.aR.sh.rotation.set(-0.8 - 0.4 * k, 0, 0.25); gran.aL.sh.rotation.set(-0.8 - 0.4 * k, 0, -0.25); gran.aR.el.rotation.x = gran.aL.el.rotation.x = -0.5;
  push([RX + 4.5, 3.4, PZ + 15, RX - 0.4, 20, PZ - 80, 52], [RX + 4.2, 3.5, PZ + 14, RX - 0.4, 22, PZ - 80, 52], t, d); moonSun(); });
// 6 She has done it every night for sixty years. Rain or snow. She's always up before everybody else, and she has never once been late.
S(6, (t, d) => { md('night', 0.6); setMoon(lerp(30, 52, t / d)); showGloves('gran', true); handOver(gran, (t + 6) * 2.2); setRope((t + 6) * 2.2); face(gran, 'granny'); push([RX - 15, 12, SZ(0) + 13, RX, 7, PZ - 12, 50], [RX - 14, 11.5, SZ(0) + 12, RX, 7, PZ - 12, 50], t, d); moonSun(); });
S(6, (t, d) => { md('rainnight'); showGloves('gran', true); handOver(gran, (t + 9) * 2.0); setRope((t + 9) * 2.0); face(gran, 'granny'); push([RX - 6.5, 5.6, SZ(0) + 5, RX + 0.6, 3.8, SZ(0) - 1, 44], [RX - 6, 5.5, SZ(0) + 4.4, RX + 0.6, 3.8, SZ(0) - 1, 44], t, d); }, 'Rain');
S(6, (t, d) => { md('predawn'); setMoon(MOON_UP); setRope(0, { tied: true }); GWIN.emissiveIntensity = 0.05; GWIN.color.set('#33435e'); const z = lerp(-39.8, -50, sm(t / d)); A(gran, lerp(RX + 1, GX + 1.6, sm(t / d)), z, PI + 0.35, 0); walkP(gran, t, 5, 0.35); face(gran, 'granny'); showGloves('gran', true);
  push([RX + 11, 8, -40, RX - 3, 3.5, -50, 50], [RX + 10.5, 7.8, -41, RX - 3, 3.5, -50, 50], t, d); }, 'always');
S(6, (t, d) => { md('night', 1); setMoon(MOON_UP); setRope(0, { tied: true }); A(gran, RX + 2.2, PZ + 3.6, -0.6, 0); face(gran, 'granny'); showGloves('gran', true); cu(gran, t, d, { dist: 7.6, yaw: 0.3, push: 0.5 }); moonSun(); }, 'never');
// 7 Then last Tuesday, Grandma's shoulder went crick.
S(7, (t, d, wt) => { md('inside'); granChair('granny'); const tc = wt('crick'), k = clamp01(t / Math.max(0.3, tc)); gran.aR.sh.rotation.set(-0.3 - 1.9 * sm(k), 0, 0.12 + 0.3 * sm(k)); if (t > tc) { face(gran, 'grannyshock'); gran.body.rotation.z = 0.06 * pulse(t, tc, 0.3); }
  push([395.6, 6.2, 13, 389.6, 4.2, 2.2, 44], [395.2, 6.1, 12.2, 389.6, 4.2, 2.2, 44], t, d); });
// 8 Ooh. I think I slept on it funny.
S(8, (t, d) => { md('inside'); granChair('grannyshock'); if (t > 0.8) face(gran, 'granny'); gran.aR.sh.rotation.set(-0.15, 0, 0.12); gran.neck.rotation.z = -0.08; cu(gran, t, d, { dist: 6.8, yaw: 0.35, push: 0.4 }); });
// 9 No pulling tonight, Mother. Doctor said so.
const momRoom = (f = 'flat') => { A(mom, 394.8, 5.6, -PI / 2 + 0.55, ROOMY); face(mom, f); return mom; };
S(9, (t, d) => { md('inside'); granChair('granny'); momRoom(); mom.aR.sh.rotation.set(-1.3, 0, 0.1); mom.aR.el.rotation.x = -0.3 + 0.15 * sin(t * 9); cu(mom, t, d, { dist: 7.4, yaw: 0.25, push: 0.4 }); });
// 10 Then who's going to bring up the moon?
S(10, (t, d) => { md('inside'); granChair('granny'); momRoom(); gran.neck.rotation.y = 0.5; cu(gran, t, d, { dist: 7.0, yaw: 0.55, push: 0.4 }); });
// 11 I said I would. How hard could it be?
const miloRoom = (f = 'happy') => { A(milo, 397.4, 10.4, -PI + 0.9, ROOMY); face(milo, f); return milo; };
S(11, (t, d) => { md('inside'); granChair('granny'); momRoom(); miloRoom(); const k = ramp(t, 0.15, 0.3); milo.aL.sh.rotation.set(-2.6 * k, 0, -0.2); milo.aL.el.rotation.x = -0.2; cu(milo, t, d, { dist: 7.6, yaw: 0.1, push: 0.5 }); });
S(11, (t, d) => { md('inside'); granChair('granny'); gran.neck.rotation.y = 0.6; momRoom('flat'); miloRoom(); milo.body.rotation.y = -0.2; cu(milo, t, d, { dist: 5.6, yaw: 0.45, push: 0.3 }); }, 'How');
// 12 Very. It was very hard.
S(12, (t, d) => { md('moonless'); puller(milo, 0, { heave: 0.6 + 0.4 * sin(t * 7), strain: 1 }); face(milo, 'shock'); setRope(0); cuLine(milo, t, d, { k: 1.2 }); moonSun(); });
S(12, (t, d) => { md('moonless'); puller(milo, 0, { heave: 0.8 + 0.2 * sin(t * 7), strain: 1 }); face(milo, 'shock'); setRope(0); still([RX - 9.5, 6.5, SZ(0) + 1.5, RX + 0.6, 3.4, SZ(0) - 0.6, 46]); moonSun(); }, 'It');
// 13 Dash and Mochi helped. We pulled until our faces went red.
const kids = (t, o = {}) => { puller(milo, 0, { heave: 0.6 + 0.3 * sin(t * 6), strain: 1, ...o }); puller(dash, 1, { heave: 0.6 + 0.3 * sin(t * 6 + 1), strain: 1, ...o }); puller(mochi, 2, { heave: 0.6 + 0.3 * sin(t * 6 + 2), strain: 1, ...o }); face(milo, 'shock'); face(dash, 'shock'); face(mochi, 'shock'); };
S(13, (t, d) => { md('moonless'); kids(t); setRope(0); push([RX - 7, 12, PZ - 4, RX, 3, SZ(1), 46], [RX - 6.6, 11.6, PZ - 3.4, RX, 3, SZ(1), 46], t, d); moonSun(); });
S(13, (t, d) => { md('moonless'); kids(t); kidsFaceRed(ramp(t, 0.3, 1.4)); setRope(0); push([RX - 1.5, 9.5, PZ - 2.5, RX, 4.4, SZ(1), 42], [RX - 1.5, 9.2, PZ - 2.0, RX, 4.4, SZ(1), 42], t, d); moonSun(); }, 'We');
// 113 My arms are noodles.
S(113, (t, d) => { md('moonless'); kids(t); kidsFaceRed(1); face(mochi, 'shock'); for (const a of [mochi.aR, mochi.aL]) a.el.rotation.z += sin(t * 18) * 0.15; setRope(0); cuLine(mochi, t, d); moonSun(); });
// 14 Is it up yet?
S(14, (t, d) => { md('moonless'); kids(t); kidsFaceRed(1); dash.neck.rotation.y = -0.6; setRope(0); cuLine(dash, t, d); moonSun(); });
// 15 It was not up yet. Over the hill, you could only see the top of it, peeking.
S(15, (t, d) => { md('moonless'); setMoon(MOON_PEEK - 3); kids(t); kidsFaceRed(1); setRope(0); push([RX - 4, 10.5, SZ(2) + 9, RX, 7, -140, 48], [RX - 4, 10.4, SZ(2) + 8.5, RX, 7, -140, 48], t, d); });
S(15, (t, d) => { md('moonless'); setMoon(MOON_PEEK); setRope(0); hillCam(t, d); }, 'Over');
// 115 Dash tried pulling it backwards. Mochi sat down on it. That did not help.
function dashBack(t) { const z = SZ(1) + 1.4; A(dash, RX - 1.6, z, 0.15, 0); walkP(dash, t, 8, 0.3); face(dash, 'shock'); dash.body.rotation.x = 0.28; reach(dash, dash.aR, new THREE.Vector3(RX + 0.05, 2.7, z - 0.3), [0, -0.85, 0], [0.7, -0.7, 0.2]); GRIPS.push(gripW(dash.aR)); dash.aL.sh.rotation.set(-0.6, 0, -0.3); }
function mochiSits() { const z = SZ(2) + 2.8; A(mochi, RX, z, PI / 2 + 0.3, 0); sitP(mochi, 0.1); face(mochi, 'cat'); mochi.aR.sh.rotation.set(0, 0, 0.35); mochi.aL.sh.rotation.set(0, 0, -0.35); }
const sitRope = (o = {}) => setRope(0, { tail: [new THREE.Vector3(RX + 0.2, 0.9, SZ(2) - 1.6), new THREE.Vector3(RX + 0.1, 0.14, SZ(2) - 0.6), new THREE.Vector3(RX, 0.14, SZ(2) + 3.9), new THREE.Vector3(RX + 0.6, 0.14, SZ(2) + 4.8)], coil: [RX + 1.6, SZ(2) + 5.4], ...o });
S(115, (t, d) => { md('moonless'); puller(milo, 0, { heave: 0.6, strain: 1 }); face(milo, 'shock'); dashBack(t); mochiSits(); kidsFaceRed(1); sitRope(); push([RX - 5, 8, SZ(1) + 10, RX - 1, 2.5, SZ(1) + 1.5, 46], [RX - 4.8, 7.8, SZ(1) + 9.4, RX - 1, 2.5, SZ(1) + 1.5, 46], t, d); moonSun(); });
S(115, (t, d) => { md('moonless'); puller(milo, 0, { heave: 0.6, strain: 1 }); dashBack(t); mochiSits(); kidsFaceRed(1); sitRope(); still([RX + 7.5, 4.8, SZ(2) + 4.5, RX, 1.4, SZ(2) + 2.6, 40]); moonSun(); }, 'Mochi');
S(115, (t, d) => { md('moonless'); puller(milo, 0, { heave: 0.6 }); face(milo, 'flat'); A(dash, RX - 1.6, SZ(1) + 1.4, 0.15, 0); face(dash, 'flat'); dash.aR.sh.rotation.set(0, 0, 0.1); mochiSits(); face(mochi, 'cat'); kidsFaceRed(0.5); setRope(0, { tail: [new THREE.Vector3(RX + 0.1, 0.14, SZ(1) - 1.0), new THREE.Vector3(RX, 0.14, SZ(2) + 3.9), new THREE.Vector3(RX + 0.6, 0.14, SZ(2) + 4.8)], coil: [RX + 1.6, SZ(2) + 5.4] });
  still([RX + 11, 7.5, SZ(1) + 3.5, RX, 2.6, SZ(1) - 0.8, 46]); moonSun(); }, 'That');
// 16 The whole town stayed dark. One by one, porch lights came on, and people came out to look.
const streetCam = (t, d) => push([-49, 7.5, 26, -49, 6.4, -20, 54], [-49, 7.3, 24, -49, 6.4, -20, 54], t, d);
S(16, (t, d) => { md('moonless'); porch([0, 0, 0]); push([-34, 26, 50, -36, 22, -140, 50], [-34, 25, 47, -36, 22, -140, 50], t, d); });
S(16, (t, d) => { md('moonless'); const k = (i) => clamp01((t - 0.15 - i * 0.55) / 0.08); porch([k(1), k(0), k(2)]); streetCam(t, d); }, 'One');
S(16, (t, d) => { md('moonless'); porch([1, 1, 1]); const w = clamp01(t / d);
  A(t1, -50.4, -17.4, 0, PORCH); face(t1, 'shock'); t1.neck.rotation.x = -0.45 * ramp(t, 0.6, 0.5);
  A(t2, -47.4, -12.9, -0.25, 0); face(t2, 'shock'); t2.neck.rotation.x = -0.4; A(k1, -44.8, -8.2, 0.3, 0.3); face(k1, 'shock'); k1.neck.rotation.x = -0.5;
  push([-49.5, 5.8, 3.5, -49.5, 6.2, -18, 46], [-49.5, 5.7, 2.5, -49.5, 6.2, -18, 46], t, d); }, 'people');
// 116 Mister Pell walked straight into his own mailbox.
S(116, (t, d, wt) => { md('moonless'); porch([1, 1, 1]); const tc = wt('mailbox') + 0.1, XC = -70.95; let x;
  if (t < tc) { x = lerp(XC - 5.2, XC, t / tc); A(walker, x, -9.5, PI / 2, 0.3); walkP(walker, t, 5, 0.32 * clamp01((tc - t) / 0.25)); walker.neck.rotation.x = -0.5; face(walker, 'smile'); walker.aR.sh.rotation.x = 0; walker.aL.sh.rotation.x = 0; }
  else { const b = ramp(t, tc, 0.25); x = XC - 0.5 * b; A(walker, x, -9.5, PI / 2, 0.3); face(walker, 'shock'); walker.body.rotation.x = -0.12 * pulse(t, tc, 0.4); walker.neck.rotation.x = -0.1; SORE.visible = true; }
  still([-67.6, 4.8, 2.4, -71.4, 3.4, -10, 44]); });
// 17 Zara came first, still holding her toothbrush.
const brush = (c = zara) => { BRUSH.visible = true; zara.aR.sh.rotation.set(-1.0, 0, 0.12); zara.aR.el.rotation.set(-0.6, 0, 0); };
S(17, (t, d) => { md('moonless'); kids(t); kidsFaceRed(1); setRope(0); const w = sm(clamp01(t / d)); A(zara, lerp(RX - 8, RX - 5.6, w), lerp(-38, SZ(3) + 2.0, w), PI - 0.5, 0); walkP(zara, t, 5, 0.35); face(zara, 'smile'); brush();
  const zx = lerp(RX - 8, RX - 5.6, w), zz = lerp(-38, SZ(3) + 2.0, w), w0 = sm(0), zx0 = RX - 7, zz0 = -38; cam([zx - 4.5, 6.0, zz - 9.5, zx + 0.5, 3.8, zz, 44]); moonSun(); });
// 18 You're doing it wrong. You have to lean back.
S(18, (t, d) => { md('moonless'); kids(t); kidsFaceRed(1); setRope(0); A(zara, RX - 5.6, SZ(3) + 2.0, PI - 0.7, 0); face(zara, 'flat'); BRUSH.visible = true; zara.aR.sh.rotation.set(-1.1, 0, 0.1); zara.aR.el.rotation.x = -0.1 + 0.15 * sin(t * 10); cu(zara, t, d, { dist: 7.4, yaw: -0.75, push: 0.4 }); moonSun(); });
// 19 She grabbed the rope behind us. Then the mailman grabbed it behind her.
const line = (n, t, o = {}) => { const who = [milo, dash, mochi, zara, mail, walker, painter, mom]; for (let i = 0; i < n; i++) { const c = who[i]; puller(c, i, { heave: (o.heave ?? 0.55) + (o.wob ?? 0.25) * sin(t * 6 + i), strain: o.strain ?? 1, ...(o.each ? o.each(i) : {}) }); face(c, o.face ?? 'shock'); } };
const frontHigh = (t, d, n) => push([RX - 7, 13, PZ - 4, RX, 3, (SZ(0) + SZ(n - 1)) / 2, 50], [RX - 6.6, 12.6, PZ - 3.4, RX, 3, (SZ(0) + SZ(n - 1)) / 2, 50], t, d);
const behindHigh = (t, d, n) => push([RX - 11, 15, SZ(n - 1) + 9, RX, 3, SZ(0) - 1, 50], [RX - 10.5, 14.6, SZ(n - 1) + 8.4, RX, 3, SZ(0) - 1, 50], t, d);
S(19, (t, d) => { md('moonless'); line(4, t); kidsFaceRed(1); setRope(0); frontHigh(t, d, 4); moonSun(); });
S(19, (t, d) => { md('moonless'); line(5, t); kidsFaceRed(1); setRope(0); frontHigh(t, d, 5); moonSun(); }, 'Then');
// 20 Nobody gets their mail in the dark.
S(20, (t, d) => { md('moonless'); line(5, t); kidsFaceRed(1); face(mail, 'smile'); setRope(0); cuLine(mail, t, d); moonSun(); });
// 21 Then Mister Pell, with a sore nose. Then the painter from the corner. And then, even Mom.
S(21, (t, d) => { md('moonless'); line(6, t); kidsFaceRed(1); SORE.visible = true; face(walker, 'flat'); setRope(0); cuLine(walker, t, d); moonSun(); });
S(21, (t, d) => { md('moonless'); line(7, t); kidsFaceRed(1); SORE.visible = true; face(painter, 'happy'); setRope(0); cuLine(painter, t, d); moonSun(); }, 'painter');
S(21, (t, d) => { md('moonless'); line(8, t); kidsFaceRed(1); SORE.visible = true; face(mom, 'flat'); setRope(0); cuLine(mom, t, d); moonSun(); }, 'even');
// 22 All together now. On three. One, two...
S(22, (t, d) => { md('moonless'); line(8, t, { wob: 0.05, heave: 0.3, strain: 0 }); kidsFaceRed(0.6); SORE.visible = true; face(walker, 'smile'); setRope(0); cuLine(walker, t, d, { k: 1.15 }); moonSun(); });
// 23 Nobody waited for three.
S(23, (t, d) => { md('moonless'); const k = ramp(t, 0.15, 0.35); line(8, t, { heave: 0.3 + 0.7 * k, wob: 0, strain: k }); SORE.visible = true; kidsFaceRed(1); setRope(2.4 * k); frontHigh(t, d, 8); moonSun(); });
// 24 The whole street leaned back at once. And over the hill, big and bright and a little bit crooked, the moon came up.
S(24, (t, d) => { md('moonless'); setMoon(lerp(MOON_PEEK - 3, MOON_PEEK + 6, t / d), 6 * t / d); line(8, t, { heave: 1, wob: 0.15, strain: 1 }); SORE.visible = true; kidsFaceRed(1); setRope(2.4 + t * 2.5); push([RX + 12, 15, SZ(7) + 6, RX, 2, SZ(2), 50], [RX + 11.6, 14.6, SZ(7) + 5.6, RX, 2, SZ(2), 50], t, d); moonSun(); });
S(24, (t, d) => { md('night', 0.5 * t / d); setMoon(lerp(MOON_PEEK + 6, 58, sm(t / d)), lerp(6, 13, t / d), 0.18 * t / d); setRope(5 + t * 3); hillCam(t, d); }, 'And');
S(24, (t, d) => { md('night', 1); setMoon(MOON_UP, 13, 0.18); line(8, t, { heave: 0.8, wob: 0.1, strain: 0.3, face: 'happy' }); face(dash, 'happy'); face(mail, 'smile'); SORE.visible = true; kidsFaceRed(0.3); setRope(9);
  push([RX - 3, 14, SZ(7) + 8, RX, 18, -150, 52], [RX - 3, 13.6, SZ(7) + 7.2, RX, 18, -150, 52], t, d); moonSun(); }, 'came');
// 124 Dash cried a little. He says it was moon dust.
S(124, (t, d) => { md('night', 1); setMoon(MOON_UP, 13, 0.18); line(8, t, { heave: 0.6, wob: 0.05, strain: 0, face: 'happy' }); face(dash, 'sad'); SORE.visible = true; setRope(9); TEAR.visible = true; TEAR.scale.set(1.4, 2, 0.8); TEAR.position.set(-0.42, lerp(0.55, 0.12, (t % 1.4) / 1.4), 0.76);
  cuLine(dash, t, d, { k: 1.25, fov: 30, up: 1.6 }); moonSun(); });
// 25 Everybody cheered. Grandma watched from the back porch with a cup of tea.
S(25, (t, d) => { md('night', 1); setMoon(MOON_UP, 13, 0.18); line(8, t, { heave: 0.5, wob: 0, strain: 0, face: 'happy', each: (i) => ({ cheer: true, air: i }) }); face(dash, 'happy'); face(mail, 'stache'); SORE.visible = true; setRope(9);
  push([RX + 9.5, 9, PZ + 1, RX, 3.4, SZ(4), 52], [RX + 9, 8.8, PZ + 1.6, RX, 3.4, SZ(4), 52], t, d); moonSun(); });
const granDeck = (f = 'granny') => { A(gran, RX + 1.0, -34.0, PI - 0.2, PORCH); face(gran, f); TEA.visible = true; gran.aR.sh.rotation.set(-1.15, 0, 0.1); gran.aR.el.rotation.set(-0.55, 0, 0); gran.root.updateMatrixWorld(true); upright(TEA, gran); return gran; };
S(25, (t, d) => { md('night', 1); setMoon(MOON_UP, 13, 0.18); granDeck(); setRope(9, { tied: true }); cu(gran, t, d, { dist: 10.5, yaw: 0.25, ty: -1.3, push: 0.6 }); moonSun(); }, 'Grandma');
// 26 A little to the left, dears.
S(26, (t, d) => { md('night', 1); setMoon(MOON_UP, 13, 0.18); granDeck(); gran.aL.sh.rotation.set(-1.5, 0, -0.5 * ramp(t, 0.2, 0.3)); setRope(9, { tied: true }); cu(gran, t, d, { dist: 8.4, yaw: 0.3, ty: -0.9, push: 0.4 }); moonSun(); });
// 27 We tied the rope to the post, and the whole street went to bed proud.
S(27, (t, d) => { md('night', 1); setMoon(MOON_UP, lerp(13, 0, sm(clamp01(t / 0.8))), lerp(0.18, 0, sm(clamp01(t / 0.8)))); A(milo, RX + 0.9, PZ + 3.0, PI + 0.15, 0); face(milo, 'happy'); for (const [a, ph] of [[milo.aR, 0], [milo.aL, 1.5]]) { a.sh.rotation.set(-1.05 + 0.12 * sin(t * 9 + ph), 0, (a === milo.aR ? 1 : -1) * 0.12); a.el.rotation.set(-0.55, 0, 0); }
  milo.root.updateMatrixWorld(true); setRope(0, { tied: true, via: [gripW(milo.aR)] });
  still([RX + 6.5, 4.8, PZ - 1.5, RX + 0.6, 3, PZ + 2.2, 42]); moonSun(); });
S(27, (t, d) => { md('night', 1); setMoon(MOON_UP); const k = (i) => 1 - clamp01((t - 0.4 - i * 0.6) / 0.08); porch([k(0), k(1), k(2)]); push([-36, 24, 52, -36, 24, -150, 50], [-36, 23, 49, -36, 24, -150, 50], t, d); }, 'and');
// 127 Grandma went to bed early. Her shoulder still hurt.
S(127, (t, d, wt) => { md('night', 1); setMoon(MOON_UP); setRope(0, { tied: true }); if (t > wt('early')) { GWIN.emissiveIntensity = 0.05; GWIN.color.set('#33435e'); GWIN.emissive.set('#000000'); }
  push([RX + 9, 7, -56, RX - 3, 6.2, -32, 42], [RX + 8.6, 7, -55, RX - 3, 6.2, -32, 42], t, d); moonSun(); });
// 28 The next morning, I woke up, and it was still dark.
S(28, (t, d) => { md('night', 1); setMoon(MOON_UP); setRope(0, { tied: true }); A(milo, RX + 0.4, -34.6, PI, PORCH); face(milo, t % 1.6 > 1.45 ? 'blink' : 'smile'); armsUpP(milo, pulse(t, 0.1, 1.2)); cu(milo, t, d, { dist: 10.5, yaw: 0.25, ty: 0.2, push: 0.5 }); moonSun(); });
S(28, (t, d) => { md('night', 1); setMoon(MOON_UP); setRope(0, { tied: true }); A(milo, RX + 0.4, -34.6, PI, PORCH); face(milo, 'shock'); milo.neck.rotation.x = -0.4; push([RX + 2.6, 7.4, -32.6, RX - 1, 14, -90, 54], [RX + 2.6, 7.3, -32.8, RX - 1, 15, -90, 54], t, d); moonSun(); }, 'and');
// 29 Seven o'clock. Eight o'clock. Nine. No sun.
const clockCam = (t, d) => push([412.6, 8.4, -2.0, 412.6, 8.4, -7.45, 34], [412.6, 8.4, -2.4, 412.6, 8.4, -7.45, 34], t, d);
S(29, (t, d) => { md('inside'); clockAt(7 + t * 0.01); clockCam(t, d); });
S(29, (t, d) => { md('inside'); clockAt(8 + t * 0.01); clockCam(t, d); }, 'Eight');
S(29, (t, d) => { md('inside'); clockAt(9 + t * 0.01); clockCam(t, d); }, 'Nine');
S(29, (t, d) => { md('inside'); A(milo, 404, -5.6, PI, ROOMY); face(milo, 'shock'); A(mochi, 399.3, -5.2, PI + 0.2, ROOMY); face(mochi, 'shock'); push([404.2, 5.8, -15.5, 403, 4.4, -6, 44], [404.2, 5.7, -14.8, 403, 4.4, -6, 44], t, d); }, 'No');
// 30 Grandma looked at the clock. Then she looked, very slowly, at Mom.
const momFront = (f = 'flat') => { A(mom, 388.9, 9.4, 2.85, ROOMY); face(mom, f); return mom; };
S(30, (t, d) => { md('inside'); granChair('granny'); gran.neck.rotation.y = 1.1 * ramp(t, 0.1, 0.4); momFront(); push([392.6, 5.6, 12.5, 389.6, 4.6, 2.4, 42], [392.4, 5.5, 11.8, 389.6, 4.6, 2.4, 42], t, d); });
S(30, (t, d) => { md('inside'); granChair('granny'); gran.neck.rotation.y = lerp(1.1, -0.24, sm(clamp01(t / d))); momFront(); still([398, 7, 19, 389.6, 4, 5.8, 54]); }, 'Then');
// 31 Well, dear. Somebody has to do the mornings.
S(31, (t, d) => { md('inside'); granChair('granny'); gran.neck.rotation.y = -0.24; momFront(); cu(gran, t, d, { dist: 6.8, yaw: 0.2, push: 0.4 }); });
// 32 Mom sighed. And she went to get the gloves.
S(32, (t, d) => { md('inside'); granChair('granny'); momFront('flat'); const k = pulse(t, 0.1, 0.9); mom.body.position.y -= 0.12 * k; mom.neck.rotation.x = 0.25 * k; cu(mom, t, d, { dist: 7.0, yaw: -0.6, push: 0.3 }); });
S(32, (t, d) => { md('night', 1); setMoon(MOON_UP); setRope(0, { tied: true }); showGloves('mom', true); const mx = GX + 0.9, mz = GZ + 1.6, z = mz; A(mom, mx, mz, Math.atan2(GX - 1.2 - mx, GZ - 1.0 - mz), 0); face(mom, 'flat'); const k = ramp(t, 0.3, 0.5);
  for (const [a, s2] of [[mom.aR, 1], [mom.aL, -1]]) { a.sh.rotation.set(lerp(-1.2, -2.35, k) + (s2 > 0 ? 0.25 : 0), 0, s2 * 0.2); a.el.rotation.set(-0.3, 0, 0); }
  mom.root.updateMatrixWorld(true); { const g1 = gripW(mom.aR), g2 = gripW(mom.aL), [lo, hi] = g1.y < g2.y ? [g1, g2] : [g2, g1]; if (k > 0.5) drawPoly(GP, [GOLD_TOP, lo, lo.clone().add(new THREE.Vector3().subVectors(GOLD_SKY, lo).normalize().multiplyScalar(400))]); }
  mom.neck.rotation.x = -0.35 * ramp(t, 0.6, 0.6); push([GX - 4, 3.6, GZ - 3.5, GX + 0.9, 4, GZ + 1.6, 46], [GX - 6, 2.2, GZ - 6, GX + 0.5, 7, GZ + 1, 54], t, d); moonSun(); }, 'And');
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
const SPK = { mailman: () => mail, dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, pell: () => walker, mom: () => mom }, MILO_TALKS = new Set([]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', pell: 'talk', mom: 'talk', milo: 'talk', mochi: 'shock', mailman: 'shock' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far down the x axis (the living room, the street outside its window, the hallway) must never show up on the horizon of the old town
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set(ALL.map(c => c.root)); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 250) FARSET.push(o); }); }
  if (camera.position.x < 230) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28;
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  papers.forEach(p => p.visible = false); ST.root.visible = false; ST.page.visible = false; donuts.forEach(dn => dn.visible = true); coins.visible = false; GRIPS = []; ROPE = null; TAILZ = null; COIL.visible = false; TEAR.visible = false; kidsFaceRed(0); GWIN.emissiveIntensity = 1.6; GWIN.color.set('#ffcf70'); GWIN.emissive.set('#ffcf70');
  miloSign.visible = true; miloSign.position.copy(MILO_DOOR); miloNewSign.visible = false; newSigns.forEach(n => { n.g.visible = false; n.old.visible = true; });
  inDoor.rotation.y = 0; padlock.visible = false; pellEyes.visible = false;
  oreset(); mreset();
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  buildRope(); speak(t); farCull(); FILL.position.copy(camera.position).add(new THREE.Vector3(0, 1.5, 0));
  cast.forEach(c => { if (!c.floating) ground(c); });
  drawRopes(); setRain(scene.background === MOODS.rain.sky || scene.background === MOODS.rainnight.sky, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.renderAt(0);
window.__ready = true;
window.gripErr = () => GRIPS.reduce((a, g) => a + Math.abs(g.x - RX) + Math.abs(g.y - RY - (PPv().dy || 0)), 0);
