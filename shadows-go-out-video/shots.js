// ====================== YOUR SHADOW GOES OUT WITHOUT YOU: shots cut on the narration's word timings ======================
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
const ROAD = 0.12, WALK = 0.3, PORCH = 1.2, HT = HILL.top;
const yawTo = (dx, dz) => Math.atan2(-dx, -dz);             // lie(): the yaw that points a lying shade's head along (dx, dz)
const face2 = (fx, fz, tx, tz) => Math.atan2(tx - fx, tz - fz);  // the yaw that turns a character at (fx, fz) toward (tx, tz)
const EVE = [-40, 16, 4], SHE = yawTo(40, -4);              // evening sun low in the west: shadows fall east along the street
const MRN = [40, 16, 4], SHW = yawTo(-40, -4);               // morning sun low in the east
const evening = () => { md('eve'); sunFrom(...EVE); };
const nightAll = () => castOff(...ALL);                     // after six, nobody has a shadow
const kidSet = (s) => s === SH.milo ? milo : s === SH.zara ? zara : null;
// a shade standing up out of the ground in front of its owner: u 0 (flat) .. 1 (standing, a step away, facing its owner)
function peel(s, c, u, a, len = 1.5, off = 2.6) { const k = sm(u), x = c.root.position.x - sin(a) * off * k, z = c.root.position.z - cos(a) * off * k; lie(s, x, c.o.baseY, z, a, u, len); }
// sitting up then standing, for the porch: phase 0..1 sits up (legs stay flat), 1..2 stands (pivoting on its feet)
function sitStand(s, x, y, z, a, ph, len = 1.25) { s.root.visible = true; resetPose(s); s.lying = true; shOn.push(s); const k1 = sm(Math.min(1, ph)), k2 = sm(Math.max(0, ph - 1));
  s.root.rotation.set(-PI / 2 * (1 - k2), a, 0); s.body.rotation.x = PI / 2 * k1 * (1 - k2); s.root.scale.set(1, lerp(len, 1.06, k1), lerp(0.04, 1, k1));
  s.root.position.set(x - sin(a) * 2.6 * k2, y + 0.025, z - cos(a) * 2.6 * k2); if (k2 > 0.98) { s.lying = false; s.o.baseY = y; } }
function stretchP(c, k) { armsUpP(c, k); c.body.rotation.x = -0.12 * k; for (const l of [c.aR, c.aL]) l.sh.rotation.z *= 1 + 0.6 * k; }
function waveP(c, t, arm = 'aR', k = 1) { const l = c[arm], s = arm === 'aR' ? 1 : -1; l.sh.rotation.set(0, 0, s * (2.45 + sin(t * 9) * 0.3) * k); l.el.rotation.set(0, 0, s * 0.3 * k); }
function waveFwd(c, t, arm = 'aL', k = 1) { const l = c[arm]; l.sh.rotation.set(-2.75 * k, 0, (arm === 'aR' ? 1 : -1) * 0.1); l.el.rotation.set((-0.15 - 0.6 * (0.5 + 0.5 * sin(t * 10))) * k, 0, 0); }
function sneak(c, t, x, z, f = 'shock') { A(c, x, z, PI / 2, WALK); walkP(c, t, 5, 0.3); c.body.rotation.x = 0.18; c.neck.rotation.x = -0.12; face(c, f); }
// the evening walk of shades down the middle of the road
function procession(t, x0 = 6, n = 10, dir = 1) { SHX.slice(0, n).forEach((s, i) => { const x = x0 + dir * (i * 3.6 + t * 2.4) + (i % 3) * 0.8, z = (i % 2 ? 1.7 : -1.7) + (i % 3 - 1) * 0.6; SA(s, x, z, dir > 0 ? PI / 2 : -PI / 2, ROAD, 1 + (i % 4) * 0.03); walkP(s, t + i * 0.37, 5, 0.42); }); }
// Milo's walk, with its little skip every third step
function miloWalk(s, t) { walkP(s, t, 5, 0.42); const p = (t * 5 / (2 * PI)) % 3; if (p > 2.2 && p < 2.9) { const k = sin((p - 2.2) / 0.7 * PI); s.air = 0.55 * k; s.lR.el.rotation.x += 0.5 * k; s.lL.el.rotation.x += 0.5 * k; } }

// ---------- the crowd on the hill ----------
// Zara's pleated skirt (tucked in flat while she sits on the curb, so her thighs never pass through it)
const SKIRT = zara.body.children.find(m => { if (!m.isMesh) return false; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const v = g.boundingBox.getSize(new THREE.Vector3()); return Math.abs(v.x - 2.06) < 0.02 && Math.abs(v.z - 1.3) < 0.02; });
const SLOTS = []; { const r = rng(404); for (let ix = 0; ix < 7; ix++) for (let iz = 0; iz < 6; iz++) SLOTS.push([249 + ix * 6.2 + (r() - 0.5) * 1.6, -35 + iz * 5.8 + (r() - 0.5) * 1.4, r() * TAU, r()]); }
const LIVE = [...SHX, SH.dash, SH.mochi];
// 'mill': each paces, waves or steps in its own time.  frz 0..1 freezes them; turn 0..1 turns every one toward (tx, tz); skip(x, z) leaves a gap
let hcReq = null; function hillCrowd(t, o = {}) { hcReq = [t, o]; }
function hillCrowdDraw(t, o = {}) { const frz = o.frz ?? 0, turn = o.turn ?? 0, tx = o.tx ?? 230.2, tz = o.tz ?? -20.4, tf = t * (1 - frz) + (o.t0 ?? 0) * frz;
  LIVE.forEach((s, i) => { const [x0, z0, a0, r] = SLOTS[(i * 7 + 3) % SLOTS.length]; const kind = i % 4; let x = x0, z = z0, ry = a0;
    if (kind < 2) { const u = sin(tf * 0.7 + r * 6); x = x0 + Math.cos(a0) * 1.4 * u; z = z0 + Math.sin(a0) * 1.4 * u; ry = Math.atan2(Math.cos(a0), Math.sin(a0)) + (cos(tf * 0.7 + r * 6) < 0 ? PI : 0); }
    if ((o.skip && o.skip(x, z)) || Math.hypot(x - camera.position.x, z - camera.position.z) < 10) return; const want = face2(x, z, tx, tz); let dr = ((want - ry) % TAU + TAU + PI) % TAU - PI; ry += dr * sm(turn);
    SA(s, x, z, ry, HT, 1 + r * 0.08); if (frz > 0.99) return;
    if (kind < 2) walkP(s, tf + r * 3, 5, 0.4); else if (kind === 2) waveP(s, tf + r * 4, 'aR'); else { walkP(s, tf + r * 3, 5, 0.25); s.air = 0; } }); }
// 'rows': four rows of five, facing the rim, doing the same thing at the same moment (the rehearsal)
function hillRows(t, what = 'step', k = 1) { SHX.forEach((s, i) => { const row = Math.floor(i / 5), col = i % 5; SA(s, 250 + row * 5.6, -31.5 + col * 5.6 + (row % 2) * 1.4, -PI / 2, HT, 1.02);
  if (what === 'step') { walkP(s, t, 5, 0.35); s.air = 0; } else if (what === 'wave') waveP(s, t, 'aR', k); }); }
const KIDX = 230.2, MZ = -20.4, ZZ = -25.0;
function hide(t, mf = 'shock', zf = 'shock') { A(milo, KIDX, MZ, PI / 2, HT); face(milo, mf); A(zara, KIDX - 0.3, ZZ, PI / 2 - 0.2, HT); face(zara, zf); FILL.position.set(KIDX + 5, HT + 9, MZ + 1); FILL.intensity = 70; }
const hillNight = () => { md('hill'); nightAll(); };
const ME = { x: 238.4, z: -21.0 };                            // where Milo's shade stands to face him: seen from Milo's eye line, right in front of the moon
const POV = [231.5, 12.9, -20.6];                             // low, just in front of Milo, looking at his shade with the moon behind it
const gapMe = (x, z) => x < 262 && z > -30 && z < -12;          // nobody stands right behind Milo's shade

// ====================== the shots ======================
// 0 In this town, your shadow goes out at night without you.
S(0, (t, d) => { md('nite'); nightAll(); shadowHalf = 60; procession(t + 1, 16, 12); push([-16, 3.0, 0.3, 60, 7.5, -1, 46], [-13, 3.1, 0.3, 60, 7.5, -1, 46], t, d); });
S(0, (t, d) => { md('nite'); nightAll(); shadowHalf = 40; A(milo, -16.5, -9.2, PI / 2 - 0.75, WALK); face(milo, 'flat'); milo.neck.rotation.y = 0.35; const x = -11 + t * 2.4; SA(SH.milo, x, -2.4, PI / 2, ROAD); walkP(SH.milo, t, 5, 0.42); procession(t + 4, 14, 6);
  push([-14.4, 4.4, 5.5, -14.6, 3.4, -6, 48], [-14.2, 4.4, 5.0, -14.6, 3.4, -6, 48], t, d); }, 'without');
// 1 Every evening at six, it peels itself off the ground, stands up, and walks away.
const clockShot = (t, d, tSix) => { evening(); clockAt(17 * 60 + 59 + (t >= tSix ? 1 : 0) - 0.04 * pulse(t, tSix, 0.12)); push([-12.6, 9.2, -0.85, -13, 9.5, -6.85, 32], [-12.7, 9.25, -1.55, -13, 9.5, -6.85, 30], t, d); };
S(1, (t, d, wt) => clockShot(t, d, wt('six')));
const MS = { x: -18.5, z: -8.7 };
function miloPeel(t, tStand, tWalk) { A(milo, MS.x, MS.z, 0.35, WALK); face(milo, 'flat'); castOff(milo); clockAt(18 * 60 + 1);
  if (t < tWalk) peel(SH.milo, milo, ramp(t, 0.1, Math.max(0.6, tStand - 0.1)), SHE);
  else { const k = sm((t - tWalk) / 0.5), ox = MS.x - sin(SHE) * 2.6, oz = MS.z - cos(SHE) * 2.6, w = Math.max(0, t - tWalk - 0.3) * 2.3, ry = lerp(SHE, PI / 2 - 0.55, k); SA(SH.milo, ox + w * sin(PI / 2 - 0.55), oz + w * cos(PI / 2 - 0.55), ry, oz + w * 0.5 > -6.4 ? ROAD : WALK); if (t > tWalk + 0.25) walkP(SH.milo, t, 5, 0.42); } }
S(1, (t, d, wt) => { evening(); miloPeel(t, wt('stands'), wt('walks')); push([-12.2, 3.8, 3.4, -16.8, 2.8, -8.8, 44], [-12.5, 3.8, 2.8, -16.8, 2.8, -8.8, 44], t, d); sunFrom(...EVE); }, 'peels');
S(1, (t, d) => { evening(); miloPeel(t + 0.05, -1, 0); push([-27.5, 4.4, -2.2, -12, 2.6, -5.4, 46], [-27.1, 4.4, -2.5, -12, 2.6, -5.4, 46], t, d); sunFrom(...EVE); }, 'walks');
// 2 Everybody's does. The mailman's. Mom's. Even Grandma's, and Grandma hardly goes anywhere.
const TOWN = [[k1, 6, -8.6, 0.3, 0], [t1, 18, -8.8, 0.1, 2], [painter, 30, -8.6, 0.25, 4]];
S(2, (t, d) => { evening(); shadowHalf = 40; TOWN.forEach(([c, x, z, ry, si], i) => { A(c, x, z, ry, WALK); face(c, 'smile'); castOff(c); peel(SHX[si], c, ramp(t, 0.05 + i * 0.25, 0.8), SHE, 1.3); });
  push([41, 8.2, 3, 16, 2.6, -8.8, 44], [40.4, 8.0, 2.4, 16, 2.6, -8.8, 44], t, d); sunFrom(...EVE); });
S(2, (t, d) => { evening(); A(mail, 2.5 - t * 2.1, 8.7, -PI / 2, WALK); walkP(mail, t, 5, 0.4); face(mail, 'smile'); castOff(mail); const u = ramp(t, 0.1, 0.75); lie(SH.mail, 5.2 + 2.4 * sm(u), WALK, 8.7, SHE, u, 1.4);
  if (u > 0.99) SH.mail.root.rotation.y = lerp(SHE, PI / 2, ramp(t, 0.95, 0.4)); push([13, 4.6, -2.5, 4.2, 3.0, 8.7, 44], [12.6, 4.6, -2.8, 4.2, 3.0, 8.7, 44], t, d); sunFrom(...EVE); }, 'mailman');
S(2, (t, d) => { evening(); A(mom, -27.6, -17.6, 0.35, PORCH); face(mom, 'smile'); castOff(mom); peel(SH.mom, mom, ramp(t, 0.05, 0.6), SHE, 0.95, 2.2); push([-14.6, 5.2, -11.6, -25.4, 3.6, -17.6, 46], [-15, 5.1, -12, -25.4, 3.6, -17.6, 46], t, d); sunFrom(...EVE); }, "mom's");
function granWall(t, tUp) { granKnits(t); const k = sm((t - tUp) / 0.7), w = Math.max(0, t - tUp - 0.7); const s = onWall(SH.gran, 396.4 - w * 2.0, lerp(1.25, 0.75, k), -7.62, -PI / 2, 1.3); if (k < 1) { sitP(s, 1.5); for (const l of [s.lR, s.lL]) { l.sh.rotation.x = -1.5 * (1 - k); l.el.rotation.x = 1.5 * (1 - k); } }
  s.aR.sh.rotation.x = s.aL.sh.rotation.x = -0.5 * (1 - k); s.aR.el.rotation.x = -0.75 * (1 - k) + sin(t * 10) * 0.08 * (1 - k); s.aL.el.rotation.x = -0.75 * (1 - k) - sin(t * 10) * 0.08 * (1 - k); s.neck.rotation.x = 0.2 * (1 - k);
  if (w > 0) walkP(s, w, 4.6, 0.36); CHAIRSH.visible = true; CHAIRSH.position.set(396.55, 2.85, -7.58); CHAIRSH.scale.set(-1, 1, 1); }
S(2, (t, d, wt) => { md('inside'); castOff(gran); granWall(t, wt('hardly') - 0.3); push([393.4, 6.4, 18.5, 392.8, 4.6, -4, 48], [393.3, 6.3, 17.4, 392.8, 4.6, -4, 48], t, d); }, 'Even');
// 3 And every morning, before breakfast, they slip back under our feet like nothing happened.
S(3, (t, d) => { md('morn'); shadowHalf = 50; procession(t, 64, 10, -1); push([-4, 2.8, 2.5, 40, 6, 0, 44], [-3, 2.9, 2.5, 40, 6, 0, 44], t, d); sunFrom(...MRN); });
S(3, (t, d) => { md('morn'); A(milo, -21.4, -17.6, 0, PORCH); face(milo, t < d * 0.55 ? 'blink' : 'smile'); stretchP(milo, 0.75 * pulse(t, 0, d * 1.1)); castOff(milo); const tl = d - 1.1;
  if (t < tl) { const x = lerp(-29.4, -21.4 - sin(SHW) * 2.6, sm(t / tl)); SA(SH.milo, x, -17.6 - cos(SHW) * 2.6, PI / 2, PORCH); walkP(SH.milo, t, 5, 0.42); } else peel(SH.milo, milo, 1 - ramp(t, tl, 0.9), SHW, 1.05);
  push([-15.2, 5.4, -10.6, -24.8, 3.8, -17.6, 48], [-15.6, 5.3, -11.2, -24.8, 3.8, -17.6, 48], t, d); sunFrom(...MRN); }, 'slip');
S(3, (t, d) => { md('morn'); shadowHalf = 30; A(milo, -24 + 0.3, -13.1 + t * 0.95, 0, 0.16); walkP(milo, t, 5, 0.42); face(milo, 'happy'); push([-18.5, 2.6, -2.5, -24, 1.6, -11, 50], [-18.7, 2.6, -1.8, -24, 1.6, -10, 50], t, d); sunFrom(-26, 22, 14); }, 'like');
// 4 Nobody asks where they go. Grandma says it's rude.
S(4, (t, d) => { md('day'); A(t1, 21.2 + t * 0.9, -8.4, PI / 2, WALK); walkP(t1, t, 4.6, 0.36); A(t2, 25.8, -8.8, -PI / 2, WALK); face(t1, 'happy'); face(t2, 'happy'); t2.aR.sh.rotation.z = 0.1 + 2.2 * pulse(t, 0.3, 1.2); t1.aR.sh.rotation.z = 0.1 + 1.0 * pulse(t, 0.5, 1);
  push([23.6, 4.6, 9.5, 23.6, 3.6, -8.6, 46], [23.8, 4.6, 8.9, 23.6, 3.6, -8.6, 46], t, d); });
const cuGran = (t, d, o = {}) => cu(gran, t, d, { dist: 7.6, yaw: 0.25, ...o });
function granKnits(t) { Fl(gran, 389.6, 2.88, 2.42, 0, 0, 0); sitP(gran, 1.5); gran.aR.sh.rotation.set(-0.5, 0, 0.1); gran.aL.sh.rotation.set(-0.5, 0, -0.1); gran.aR.el.rotation.x = -0.78 + sin(t * 10) * 0.05; gran.aL.el.rotation.x = -0.78 - sin(t * 10) * 0.05; face(gran, 'smile'); gran.neck.rotation.x = 0.22; KNIT.visible = true; KNIT.userData.n.forEach(n => n.visible = true); }
S(4, (t, d) => { md('inday'); granKnits(t); push([393.4, 5.4, 12.4, 389.8, 3.7, 2.2, 44], [392.8, 5.2, 11.2, 389.8, 3.7, 2.2, 44], t, d); }, 'Grandma');
// 5 A shadow is entitled to its evenings, dear.
S(5, (t, d) => { md('inday'); granKnits(t); cuGran(t, d, { dist: 7.2, yaw: 0.35 }); });
// 6 Dash thinks they go bowling.
const KIDS = [[zara, 0], [milo, 4.6], [dash, 9.2], [mochi, 13.8]];
function kidsDay(f = {}) { KIDS.forEach(([c, x]) => { A(c, x, -8.9, 0, WALK); face(c, f[c.o.name] || 'smile'); }); }
S(6, (t, d) => { md('day'); kidsDay(); dash.neck.rotation.y = -0.3; cu(dash, t, d, { dist: 11, yaw: -0.25, ty: -1.2, fov: 42, push: 0.5 }); });
// 7 Mine comes back tired. Bowling. Definitely bowling.
S(7, (t, d, wt) => { md('day'); kidsDay(); const b = wt('bowling') - 0.35, k = pulse(t, b, 1.0); dash.aR.sh.rotation.x = t < b ? 0 : t < b + 0.5 ? 0.7 * sm((t - b) / 0.5) : lerp(0.7, -1.3, sm((t - b - 0.5) / 0.35));
  dash.body.rotation.x = 0.22 * k; dash.lR.sh.rotation.x = -0.3 * k; dash.lR.el.rotation.x = 0.5 * k; cu(dash, t, d, { dist: 11, yaw: -0.4, ty: -1.4, fov: 42, push: 0.4 }); });
// 107 My little sister Mochi thinks hers takes ballet.  207 It comes home on tiptoes!
S(107, (t, d) => { md('day'); kidsDay({ mochi: 'happy' }); mochi.neck.rotation.y = -0.2; cu(mochi, t, d, { dist: 8.4, yaw: -0.3, ty: -0.6, fov: 40, push: 0.5 }); });
S(207, (t, d) => { md('day'); kidsDay({ mochi: 'happy' }); armsUpP(mochi, ramp(t, 0, 0.3)); mochi.air = 0.25 + Math.abs(sin(t * 7)) * 0.2; mochi.root.rotation.y = sin(t * 3) * 0.4; mochi.lR.el.rotation.x = 0.3; mochi.lL.el.rotation.x = 0.3;
  cu(mochi, t, d, { dist: 10, yaw: -0.2, ty: -1.0, up: -0.3, fov: 44, push: 0.3 }); });
// 8 Zara had a better theory.  9 They go up the hill. I've seen them. A long black line, after dark.
S(8, (t, d) => { md('day'); kidsDay({ zara: 'smile' }); zara.neck.rotation.y = 0.25; cu(zara, t, d, { dist: 7.8, yaw: 0.3, push: 0.4 }); });
S(9, (t, d) => { md('day'); kidsDay({ zara: 'talk', milo: 'shock' }); const k = ramp(t, 0.1, 0.4); zara.root.rotation.y = 0.75 * k; zara.aL.sh.rotation.set(-2.5 * k, 0, -0.1); zara.aL.el.rotation.set(-0.1 * k, 0, 0); face(zara, 'smile'); cu(zara, t, d, { dist: 11.5, yaw: 0.35, ty: -0.9, fov: 42, push: 0.5 }); });
const LINEP = (u) => { const x = 190 + u * 40, z = -9 - u * 6.5; return [x, z, hillY(x, z)]; };
S(9, (t, d) => { md('hill'); nightAll(); shadowHalf = 60; SHX.slice(0, 10).forEach((s, i) => { const u = (i / 10 + t * 0.03) % 1, [x, z, y] = LINEP(u); SA(s, x, z, PI / 2 - 0.16, y); walkP(s, t + i, 5, 0.4); s.body.rotation.x = 0.12; });
  push([204, 8.5, 24, 211, 6.5, -12, 54], [204.6, 8.5, 23.4, 211, 6.5, -12, 54], t, d); }, 'long');
// 10 So one Tuesday, Zara and I sat on the curb outside my house and waited.
const CURB = { m: -21.5, z: -26.5, zz: -6.6 };
function onCurb(mf = 'smile', zf = 'smile') { for (const [c, x] of [[milo, CURB.m], [zara, CURB.z]]) { A(c, x, CURB.zz, 0, ROAD); sitP(c, 0.85); for (const l of [c.lR, c.lL]) l.sh.rotation.x = -1.42; face(c, c === milo ? mf : zf); c.aR.sh.rotation.set(-0.45, 0, 0.22); c.aL.sh.rotation.set(-0.45, 0, -0.22); } castOff(milo, zara); SKIRT.scale.z = 0.55; }
const flatAt = (c) => [c.root.position.x, -4.85];             // where a sitting kid's shadow starts: just past their shoes, on the road
function curbShades(ph = 0, phZ = 0) { const [mx, mz] = flatAt(milo), [zx, zz] = flatAt(zara); sitStand(SH.milo, mx, ROAD, mz, PI, ph); sitStand(SH.zara, zx, ROAD, zz, PI, phZ); }
S(10, (t, d) => { evening(); onCurb(); clockAt(17 * 60 + 40); curbShades(); push([-15.6, 4.6, 8.6, -24, 2.0, -5.2, 46], [-16, 4.5, 7.8, -24, 2.0, -5.2, 46], t, d); sunFrom(...EVE); });
// 11 At six o'clock exactly, my shadow sat up.
S(11, (t, d, wt) => clockShot(t, d, wt('exactly') + 0.1));
S(11, (t, d, wt) => { evening(); onCurb('flat', 'flat'); curbShades(ramp(t, wt('sat') - 0.1, 0.6)); if (t > wt('sat') + 0.3) { face(milo, 'shock'); face(zara, 'shock'); }
  push([-24, 7.0, 6.5, -23.6, 1.8, -4.4, 48], [-24, 6.8, 5.8, -23.6, 1.8, -4.4, 48], t, d); sunFrom(...EVE); }, 'my');
// 12 It stood. It stretched. And it walked off down the street without even looking back. Zara's went right behind it.
S(12, (t, d) => { evening(); onCurb('shock', 'shock'); curbShades(1 + ramp(t, 0.05, 0.7)); push([-15, 4.4, 6, -23.4, 3.2, -4.4, 48], [-15.3, 4.4, 5.5, -23.4, 3.3, -4.4, 48], t, d); sunFrom(...EVE); });
S(12, (t, d) => { evening(); onCurb('shock', 'shock'); curbShades(0); SH.milo.root.visible = false; shOn = shOn.filter(s => s !== SH.milo); const [mx, mz] = flatAt(milo); const s = SA(SH.milo, mx, mz + 2.6, PI, ROAD); stretchP(s, pulse(t, 0, d * 1.05)); s.air = 0.2 * pulse(t, 0.2, d * 0.8);
  push([-14.6, 4.6, 8.4, -21.8, 4.0, -3.4, 46], [-14.8, 4.6, 7.8, -21.8, 4.1, -3.4, 46], t, d); sunFrom(...EVE); }, 'stretched');
function walkOff(s, t, x, z0) { const k = sm(t / 0.5); SA(s, x + Math.max(0, t - 0.3) * 2.4, z0, lerp(PI, PI / 2, k), ROAD); if (t > 0.15) walkP(s, t, 5, 0.42); }
S(12, (t, d) => { evening(); onCurb('shock', 'shock'); const [mx, mz] = flatAt(milo); walkOff(SH.milo, t, mx, mz + 2.6); const [zx, zz] = flatAt(zara); sitStand(SH.zara, zx, ROAD, zz, PI, 0);
  push([-30, 7.6, -11.8, -13, 2.2, -1, 46], [-29.6, 7.5, -12, -13, 2.2, -1, 46], t, d); sunFrom(...EVE); }, 'And');
S(12, (t, d, wt) => { evening(); onCurb('shock', 'shock'); const t0 = wt("zara's"), [mx, mz] = flatAt(milo), [zx, zz] = flatAt(zara), T = t + 2.4; walkOff(SH.milo, T, mx, mz + 2.6);
  if (t < t0 + 0.9) sitStand(SH.zara, zx, ROAD, zz, PI, ramp(t, t0 - 0.35, 1.2) * 2); else walkOff(SH.zara, t - t0 - 0.9, zx, zz + 2.6); zara.neck.rotation.y = 0.3;
  push([-16.5, 3.9, 7.5, -25, 2.8, -4.6, 48], [-16.8, 3.9, 7, -25, 2.8, -4.6, 48], t, d); sunFrom(...EVE); }, 'without');
// 13 We followed them, staying on the dark side of the street. Past the bakery. Past the school. Past the very last streetlamp.
function aheadOnRoad(t, x) { for (const [s, dz, ph] of [[SH.milo, -1.6, 0], [SH.zara, 1.4, 0.8]]) { SA(s, x + (dz > 0 ? -3 : 0), dz, PI / 2, ROAD); walkP(s, t + ph, 5, 0.42); } }
function follow(t, x) { nightAll(); sneak(milo, t, x, -9.2); sneak(zara, t + 0.4, x - 4.2, -9.2); aheadOnRoad(t, x + 12); }
S(13, (t, d) => { md('nite'); shadowHalf = 40; const x = -14 + t * 2.4; follow(t, x); still([x - 14, 6.4, -6.2, x + 12, 2.6, -5.2, 56]); });
S(13, (t, d) => { md('nite'); const x = -3 + t * 2.4; follow(t, x); push([-1, 5.2, 13, 0.5, 4.6, -14, 50], [-0.6, 5.2, 12.4, 0.5, 4.6, -14, 50], t, d); }, 'Past', 0);
S(13, (t, d) => { md('nite'); const x = 68 + t * 2.4; follow(t, x); push([68.6, 5.4, 11, 69.6, 4.4, -12, 50], [69, 5.4, 10.4, 69.6, 4.4, -12, 50], t, d); }, 'Past', 1);
S(13, (t, d) => { md('nite'); shadowHalf = 60; crowd(t, 0, true); const x = 145 + t * 2.2; follow(t, x); push([x - 17, 9.6, -6.6, 230, 8, -14, 46], [x - 16, 9.6, -6.6, 230, 8, -14, 46], t, d); }, 'Past', 2);
// 14 And on top of the hill, under the moon, there were hundreds of them.
S(14, (t, d) => { hillNight(); shadowHalf = 50; crowd(t, 0, true); const u = 0.55 + t * 0.045; for (const [c, du, ph] of [[milo, 0, 0], [zara, -0.07, 0.5]]) { const [x, z, y] = LINEP(u + du); A(c, x, z + (du ? 2.6 : 0), PI / 2 - 0.16, y); walkP(c, t + ph, 5, 0.34); c.body.rotation.x = 0.16; face(c, 'shock'); }
  const [x, z, y] = LINEP(u); push([x - 20, y + 8, z + 11, x + 16, y + 6.5, z - 6, 48], [x - 19, y + 8, z + 10.6, x + 16, y + 6.5, z - 6, 48], t, d); });
S(14, (t, d) => { hillNight(); shadowHalf = 70; hide(t); hillCrowd(t); crowd(t); push([225.6, 12.4, -14.2, 262, 17.2, -24, 48], [226.4, 12.3, -14.4, 262, 17.2, -24, 48], t, d); }, 'under');
S(14, (t, d) => { hillNight(); shadowHalf = 80; hide(t); hillCrowd(t + 1); crowd(t + 1); push([214, 34, 8, 262, 8, -22, 50], [215, 32, 6, 262, 8, -22, 50], t, d); }, 'hundreds');
// 15 Every shadow in town. Flat, and black, and silent. And they were practicing.
S(15, (t, d) => { hillNight(); shadowHalf = 70; hillCrowd(t + 3); crowd(t + 3); push([238, 22, -44, 266, 10, -20, 46], [240, 22, -40, 266, 10, -16, 46], t, d); });
S(15, (t, d) => { hillNight(); hillCrowd(t + 6); crowd(t + 6); push([244.5, 10.4, -7, 262, 15.5, -28, 42], [244.8, 10.4, -8, 262, 15.5, -28, 42], t, d); }, 'Flat');
S(15, (t, d) => { hillNight(); shadowHalf = 50; hillRows(t, 'step'); crowd(t); push([236, 23, -5, 259, 9.5, -20, 46], [236.6, 22.6, -5.6, 259, 9.5, -20, 46], t, d); }, 'practicing');
// 16 The mailman's shadow was posting letters into nothing. Mom's was waving at nobody. Grandma's was knitting air.
const hero = (x, z) => (px, pz) => Math.hypot(px - x, pz - z) < 9;
S(16, (t, d) => { hillNight(); hillCrowd(t, { skip: hero(250, -27) }); crowd(t); const s = SA(SH.mail, 250, -27, PI / 2, HT); shadeProp(SH.mail, LETTER, true); const p = 0.5 + 0.5 * sin(t * 3.2); s.aL.sh.rotation.set(-1.1 - 0.5 * p, 0, -0.04); s.aL.el.rotation.set(-0.05, 0, 0); s.body.rotation.x = 0.1 * p; s.lL.sh.rotation.x = -0.25 * p;
  push([249.4, 10.6, -14, 250.6, 13, -27, 40], [249.6, 10.6, -14.8, 250.6, 13, -27, 40], t, d); });
S(16, (t, d) => { hillNight(); hillCrowd(t + 2, { skip: hero(252, -14) }); crowd(t + 2); const s = SA(SH.mom, 252, -14, -PI / 2 + 0.1, HT); waveP(s, t, 'aR'); push([240, 10.6, -14.6, 252, 13.6, -14, 42], [240.8, 10.6, -14.6, 252, 13.6, -14, 42], t, d); }, "mom's");
S(16, (t, d) => { hillNight(); hillCrowd(t + 4, { skip: hero(254, -22) }); crowd(t + 4); const s = SA(SH.gran, 254, -22, PI / 2, HT); sitP(s, 1.5); s.aR.sh.rotation.set(-0.55, 0, 0.12); s.aL.sh.rotation.set(-0.55, 0, -0.12); s.aR.el.rotation.x = -0.78 + sin(t * 10) * 0.05; s.aL.el.rotation.x = -0.78 - sin(t * 10) * 0.05; s.neck.rotation.x = 0.22;
  push([253.6, 10.4, -10.6, 254.4, 12.4, -22, 40], [253.6, 10.4, -11.4, 254.4, 12.4, -22, 40], t, d); }, "grandma's");
// 17 They're rehearsing tomorrow.
S(17, (t, d) => { hillNight(); hide(t, 'shock', 'shock'); hillCrowd(t + 9); crowd(t + 9); zara.neck.rotation.y = -0.3; cu(zara, t, d, { dist: 6.8, yaw: -0.55, up: 0.3, push: 0.4 }); });
// 18 Every step. Every wave. Over and over, until it was perfect.
S(18, (t, d) => { hillNight(); hillRows(t, 'step'); crowd(t); push([239, 20, -4, 258, 9.5, -21, 46], [239.6, 19.6, -4.8, 258, 9.5, -21, 46], t, d); });
S(18, (t, d) => { hillNight(); hillRows(t, 'wave', ramp(t, 0, 0.25)); crowd(t); push([237, 14.4, -21.5, 258, 13.4, -21, 46], [237.8, 14.4, -21.5, 258, 13.4, -21, 46], t, d); }, 'Every', 1);
S(18, (t, d) => { hillNight(); shadowHalf = 70; hide(t, 'shock', 'shock'); hillRows(t + 0.6, t % 1.6 < 0.8 ? 'step' : 'wave'); crowd(t); push([221, 20.5, -6, 258, 10, -22, 50], [221.6, 20.2, -7, 258, 10, -22, 50], t, d); }, 'Over');
// 19 Then I found mine. It was doing my walk. My actual walk. Even the little skip.
const lookFor = (t) => { milo.neck.rotation.y = sin(t * 1.4) * 0.35; };
S(19, (t, d, wt) => { hillNight(); hide(t, 'flat', 'shock'); if (t < wt('mine')) lookFor(t); else face(milo, 'shock'); hillCrowd(t + 12); crowd(t + 12); cu(milo, t, d, { dist: 6.6, yaw: 0.25, up: 0.2, push: 0.4 }); });
const myWalkZ = (t) => -40 + t * 2.3;
S(19, (t, d) => { hillNight(); crowd(t + 14); const T = t + 3.2, s = SA(SH.milo, 248, myWalkZ(T), 0, HT); miloWalk(s, T); hillCrowd(t + 14, { skip: (x, z) => x < 262 && z > myWalkZ(T) - 10 }); push([236, 11.6, myWalkZ(T) + 2.4, 248, 11.8, myWalkZ(T) + 1, 42], [236, 11.6, myWalkZ(T) + 2.4, 248, 11.8, myWalkZ(T) + 1, 42], t, d); }, 'It');
S(19, (t, d, wt) => { hillNight(); crowd(t + 16); const T = t + wt('even') + 3.2, s = SA(SH.milo, 248, myWalkZ(T), 0, HT); miloWalk(s, T); hillCrowd(t + 16, { skip: (x, z) => x < 262 && z > myWalkZ(T) - 10 }); still([238.6, 10.4, myWalkZ(T) + 0.8, 248, 11.4, myWalkZ(T) + 0.3, 40]); }, 'Even');
// 20 It stopped, and turned toward me. It didn't have a face. But I knew it was looking.
const MEZ0 = ME.z + 3.6;
S(20, (t, d) => { hillNight(); hide(t, 'shock', 'shock'); hillCrowd(t + 18, { skip: gapMe }); crowd(t + 18); const z = lerp(MEZ0, ME.z, sm(t / 0.8)), s = SA(SH.milo, ME.x, z, lerp(PI, 1.5 * PI, ramp(t, 0.9, 0.9)), HT); if (t < 0.8) walkP(s, t, 5, 0.42 * (1 - t / 0.8));
  push([POV[0] - 0.3, POV[1], POV[2] + 0.3, ME.x, 13.2, ME.z, 40], [POV[0], POV[1], POV[2], ME.x, 13.2, ME.z, 40], t, d); });
S(20, (t, d) => { hillNight(); hillCrowd(t + 20, { skip: gapMe }); crowd(t + 20, 0.6); const s = SA(SH.milo, ME.x, ME.z, -PI / 2, HT); const h = headP(s); push([POV[0], POV[1], POV[2], h.x, h.y - 0.2, h.z, 38], [POV[0] + 0.8, POV[1] + 0.15, POV[2] - 0.05, h.x, h.y - 0.1, h.z, 34], t, d); }, 'It', 1);
S(20, (t, d) => { hillNight(); hide(t, 'shock', 'shock'); SA(SH.milo, ME.x, ME.z, -PI / 2, HT); cu(milo, t, d, { dist: 6.2, yaw: 0.2, up: 0.15, push: 0.5 }); }, 'But');
// 21 I raised my hand. It raised its hand.  22 I tilted my head. It tilted its head.   (Milo, then his shade against the moon)
const SHOTV = (t, d) => push([POV[0] - 0.6, POV[1], POV[2], ME.x, 13.6, ME.z, 48], [POV[0], POV[1] + 0.1, POV[2], ME.x, 13.6, ME.z, 46], t, d);
const MCU = (t, d) => cu(milo, t, d, { dist: 7.6, yaw: 0.3, up: 0.2, ty: 0.4, fov: 40, push: 0.4 });
function mirror(t, o = {}) { hillNight(); hide(t, 'shock', 'shock'); hillCrowd(30, { frz: 1, t0: 30, skip: gapMe }); const s = SA(SH.milo, ME.x, ME.z, -PI / 2, HT); s.neck.rotation.z = 0; const hm = o.hm ?? 0, hs = o.hs ?? 0;
  milo.aL.sh.rotation.set(0, 0, -0.1 - 2.4 * hm); milo.aL.el.rotation.set(0, 0, -0.25 * hm); s.aR.sh.rotation.set(0, 0, 0.1 + 2.4 * hs); s.aR.el.rotation.set(0, 0, 0.25 * hs);
  milo.neck.rotation.z = o.tm ?? 0; s.neck.rotation.z = -(o.ts ?? 0); return s; }
const raiseK = (t, wt) => ({ hm: ramp(t, wt('raised', 0), 0.5), hs: ramp(t, wt('raised', 1) - 0.3, 0.5) });
S(21, (t, d, wt) => { mirror(t, raiseK(t, wt)); crowd(30, 1); MCU(t, d); });
S(21, (t, d, wt) => { mirror(t, raiseK(t, wt)); crowd(30, 1); SHOTV(t, d); }, 'It');
const tiltK = (t, wt) => { const lower = 1 - ramp(t, 0, 0.4); return { hm: lower, hs: lower, tm: 0.32 * ramp(t, wt('tilted', 0), 0.4), ts: 0.32 * ramp(t, wt('tilted', 1) - 0.3, 0.4) }; };
S(22, (t, d, wt) => { mirror(t, tiltK(t, wt)); crowd(30, 1); MCU(t, d); });
S(22, (t, d, wt) => { mirror(t, tiltK(t, wt)); crowd(30, 1); SHOTV(t, d); }, 'It');
// 23 Then I scratched my nose. And it scratched its nose. Just a tiny bit before I did.
function scratch(c, arm, k, t) { const l = c[arm], s = arm === 'aR' ? 1 : -1; l.sh.rotation.set(-1.95 * k, 0, -s * 0.16 * k); l.el.rotation.set(-0.68 * k + sin(t * 22) * 0.1 * k * (k > 0.95 ? 1 : 0), 0, 0); }
S(23, (t, d, wt) => { const a = wt('scratched', 0); const s = mirror(t, { ts: 0.32 * (1 - ramp(t, 0, 0.3)), tm: 0.32 * (1 - ramp(t, 0, 0.3)) }); scratch(milo, 'aL', ramp(t, a + 0.05, 0.45) * (1 - ramp(t, a + 1.6, 0.5)), t); scratch(s, 'aR', ramp(t, a - 0.4, 0.45) * (1 - ramp(t, a + 1.2, 0.5)), t);
  crowd(30, 1); push([234.3, 15.2, 1.6, 234.3, 12.2, -20.7, 50], [234.3, 15.1, 0.8, 234.3, 12.2, -20.7, 50], t, d); });
S(23, (t, d) => { const s = mirror(t); scratch(milo, 'aL', 1, 0); scratch(s, 'aR', 1 - ramp(t, 0.2, 0.5), 0); face(milo, 'shock'); cu(milo, t, d, { dist: 5.8, yaw: 0.4, up: 0.1, push: 0.6 }); }, 'Just');
// 24 Milo. It's ahead of you.
S(24, (t, d) => { const s = mirror(t); face(zara, 'shock'); zara.neck.rotation.y = -0.2; crowd(30, 1); cu(zara, t, d, { dist: 6.4, yaw: -0.55, up: 0.25, push: 0.3 }); });
// 25 Every shadow on the hill went still. And then, slowly, every one of them turned toward us.
S(25, (t, d, wt) => { hillNight(); shadowHalf = 80; hide(t); const ts = wt('still'), f = ramp(t, ts - 0.2, 0.15); hillCrowd(t + 32, { frz: f, t0: ts + 32, skip: gapMe }); crowd(t + 32, f); SA(SH.milo, ME.x, ME.z, -PI / 2, HT);
  push([216, 30, 2, 260, 8, -22, 50], [217, 29, 0.5, 260, 8, -22, 50], t, d); });
S(25, (t, d) => { hillNight(); hide(t); const ts = WT(25, 'still') - (LN[25].start - 0.06) + 32; hillCrowd(ts, { frz: 1, t0: ts, turn: ramp(t, 0.4, 2.2), skip: gapMe, tx: 231.5, tz: -16.5 }); crowd(ts, 1);
  push([231.6, 13.4, -16.4, 262, 12.8, -22, 46], [232.2, 13.4, -16.6, 262, 12.8, -22, 46], t, d); }, 'then');
// 26 We ran. All the way home. And for once, nothing ran along the ground beside us.
S(26, (t, d) => { hillNight(); shadowHalf = 50; const x = 228 - t * 5.2; for (const [c, dz, ph] of [[milo, 0, 0], [zara, 4.8, 0.4]]) { A(c, x + (dz ? 1.6 : 0), -19 + dz, -PI / 2, hillY(x, -19 + dz)); runP(c, t + ph); if (c === zara) for (const l of [c.lR, c.lL]) { l.sh.rotation.x *= 0.7; l.el.rotation.x *= 0.85; } face(c, 'shock'); } push([196, 4.6, -14, 220, 6.4, -18, 50], [197, 4.6, -14, 220, 6.6, -18, 50], t, d); });
S(26, (t, d) => { md('nite'); nightAll(); shadowHalf = 40; const x = 58 - t * 5.4; for (const [c, dz, ph] of [[milo, -1.8, 0], [zara, 3.0, 0.4]]) { A(c, x + (dz > 0 ? 1.6 : 0), dz, -PI / 2, ROAD); runP(c, t + ph); if (c === zara) for (const l of [c.lR, c.lL]) { l.sh.rotation.x *= 0.7; l.el.rotation.x *= 0.85; } face(c, 'shock'); } still([x - 1, 4.4, 15, x - 2, 3.4, 0, 48]); }, 'All');
S(26, (t, d) => { md('nite'); nightAll(); shadowHalf = 30; const x = 30 - t * 5.4; for (const [c, dz, ph] of [[milo, -1.9, 0], [zara, 2.9, 0.4]]) { A(c, x + (dz > 0 ? 2.2 : 0), dz, -PI / 2, ROAD); runP(c, t + ph); if (c === zara) for (const l of [c.lR, c.lL]) { l.sh.rotation.x *= 0.7; l.el.rotation.x *= 0.85; } face(c, 'shock'); } still([x - 8, 2.4, 11.5, x + 1, 1.6, 0, 52]); }, 'And');
// 27 That night, I slept with every lamp in my room switched on.
function inBed(t) { md('lamps'); bedroom(true); const y = 2.6 + 0.42 + 0.71 + 0.06 + 0.1; Fl(milo, BR.x, y, BR.z - 6.2, -PI / 2, 0, 0); face(milo, 'shock'); milo.aR.sh.rotation.z = 0.12; milo.aL.sh.rotation.z = -0.12; milo.neck.rotation.y = sin(t * 0.9) * 0.18;
  QUILT.visible = true; QUILT.position.set(BR.x, y + 0.86, BR.z - 1.9); }
S(27, (t, d) => { inBed(t); push([BR.x + 5, 13.5, BR.z + 9.5, BR.x, 3, BR.z - 4, 50], [BR.x + 4.4, 13, BR.z + 8.6, BR.x, 3, BR.z - 4, 50], t, d); });
S(27, (t, d) => { inBed(t); const h = headP(milo); push([h.x + 0.6, h.y + 5.2, h.z + 4.2, h.x, h.y, h.z - 0.3, 36], [h.x + 0.5, h.y + 4.6, h.z + 3.6, h.x, h.y, h.z - 0.3, 34], t, d); }, 'every');
// 28 In the morning, my shadow was back under my feet, right where it belonged. Behaving.
const MLX = 401.5, MLZ = 2;
S(28, (t, d) => { md('sunroom'); A(milo, MLX, MLZ, 0.2, 0); face(milo, 'flat'); milo.neck.rotation.x = 0.35; push([MLX + 2.5, 9, MLZ + 12.5, MLX, 2.4, MLZ - 2, 46], [MLX + 2.2, 9.4, MLZ + 11.4, MLX, 2.2, MLZ - 2, 46], t, d); sunFrom(-10, 26, 30); });
S(28, (t, d, wt) => { md('sunroom'); A(milo, MLX, MLZ, 0.2, 0); face(milo, 'flat'); milo.neck.rotation.x = 0.4; const b = wt('behaving'); const k = pulse(t, b - 0.1, 1.2); milo.aR.sh.rotation.set(0, 0, 0.1 + 1.3 * k); milo.aL.sh.rotation.set(0, 0, -0.1 - 0.5 * pulse(t, b + 0.5, 0.8));
  push([MLX + 1.5, 10.5, MLZ + 10.5, MLX - 0.6, 1, MLZ - 3.6, 48], [MLX + 1.4, 10.8, MLZ + 10, MLX - 0.6, 1, MLZ - 3.6, 48], t, d); sunFrom(-10, 26, 30); }, 'right');
// 29 Morning, sweetheart. Sleep well?  30 Fine.
const breakfast = (mf = 'smile') => { A(mom, 408.4, 0.4, -PI / 2 + 0.5, 0); face(mom, 'smile'); A(milo, MLX, MLZ, PI / 2 - 0.3, 0); face(milo, mf); };
S(29, (t, d) => { md('inday'); breakfast('flat'); cu(mom, t, d, { dist: 7.2, yaw: 0.3 }); });
S(30, (t, d) => { md('inday'); breakfast('flat'); cu(milo, t, d, { dist: 6.6, yaw: -0.25, push: 0.3 }); });
// 31 I didn't tell anybody. Not Mom. Not even Mochi.
S(31, (t, d) => { md('inday'); breakfast('flat'); milo.neck.rotation.x = 0.15; push([405, 6.2, 19.5, 405, 4, 0.8, 58], [404.8, 6.1, 18.6, 405, 4, 0.8, 58], t, d); });
S(31, (t, d) => { md('inday'); A(mochi, 396.5, 3.5, t * 1.4, 0); face(mochi, 'happy'); armsUpP(mochi, 1); mochi.air = 0.25 + Math.abs(sin(t * 7)) * 0.2; mochi.lR.el.rotation.x = 0.3; mochi.lL.el.rotation.x = 0.3; push([399, 6.6, 13, 396.5, 3.4, 3.5, 46], [398.8, 6.5, 12.2, 396.5, 3.4, 3.5, 46], t, d); sunFrom(-6, 40, 40); }, 'mochi');
// 32 At the school gate, Zara was waiting. She waved.  33 I lifted my hand to wave back.  34 And on the wall beside me, my shadow was already waving.
const ZX = 81.6, ZGZ = -9.3, MX = 72.6, MZW = -9.25, MRNW = [-12, 22, 40];      // morning sun from the south-south-west: shadows fall on the wall behind
function gateMorning() { md('morn'); castOff(milo, zara); }
function wallShade(t, o = {}) { const x = (o.x ?? milo.root.position.x) + 2.2, s = onWall(SH.milo, x, 0.75, SWZ, PI / 2, 1.2); if (o.walk) walkP(s, o.walk, 5, 0.42); if (o.wave) { s.aL.sh.rotation.set(-2.35, 0, -0.05); s.aL.el.rotation.set(-0.05 - 0.75 * (0.5 + 0.5 * sin(t * 8)), 0, 0); } return s; }
S(32, (t, d) => { gateMorning(); shadowHalf = 40; A(zara, ZX, ZGZ, -PI / 2, WALK); face(zara, 'happy'); const x = lerp(MX - 7, MX, sm(t / (d + 0.3))); A(milo, x, MZW, PI / 2, WALK); walkP(milo, t, 5, 0.42); face(milo, 'flat'); wallShade(t, { walk: t });
  push([74.4, 7.4, 20, 74.6, 4.6, -9.6, 50], [74.6, 7.3, 19.2, 74.6, 4.6, -9.6, 50], t, d); sunFrom(...MRNW); });
S(32, (t, d, wt) => { gateMorning(); A(zara, ZX, ZGZ, -PI / 2 + 0.45, WALK); face(zara, 'happy'); waveP(zara, t, 'aR', ramp(t, wt('waved') - 0.25, 0.3)); A(milo, MX, MZW, PI / 2, WALK); face(milo, 'flat'); wallShade(t);
  push([78.4, 5.3, -0.6, ZX, 4.6, ZGZ, 40], [78.6, 5.3, -1.2, ZX, 4.6, ZGZ, 40], t, d); sunFrom(...MRNW); }, 'She');
S(33, (t, d) => { gateMorning(); A(zara, ZX, ZGZ, -PI / 2, WALK); face(zara, 'happy'); waveP(zara, t + 1, 'aR'); A(milo, MX, MZW, PI / 2, WALK); face(milo, 'smile'); const k = sm(t / (d + 1.4)); milo.aL.sh.rotation.set(-2.1 * k, 0, -0.1); milo.aL.el.rotation.set(-0.2 * k, 0, 0); wallShade(t, { wave: 1 });
  push([77.4, 5.4, -5.0, MX, 4.6, MZW, 36], [77.2, 5.4, -5.3, MX, 4.6, MZW, 34], t, d); sunFrom(...MRNW); });
S(34, (t, d) => { gateMorning(); A(zara, ZX, ZGZ, -PI / 2, WALK); face(zara, 'happy'); waveP(zara, t + 2, 'aR'); A(milo, MX, MZW, PI / 2, WALK); const k = lerp(0.55, 0.62, sm(t / d)); milo.aL.sh.rotation.set(-2.1 * k, 0, -0.1); milo.aL.el.rotation.set(-0.2 * k, 0, 0); face(milo, 'smile'); wallShade(t, { wave: 1 });
  push([81.5, 5.8, 0.5, 74.4, 5.2, -10.2, 46], [81.2, 5.8, -0.2, 74.4, 5.4, -10.2, 46], t, d); sunFrom(...MRNW); }, 'And');
S(34, (t, d) => { gateMorning(); A(zara, ZX, ZGZ, -PI / 2, WALK); face(zara, 'happy'); A(milo, MX, MZW, PI / 2, WALK); const k = 0.62; milo.aL.sh.rotation.set(-2.1 * k, 0, -0.1); milo.aL.el.rotation.set(-0.2 * k, 0, 0); face(milo, t > 0.5 ? 'shock' : 'smile'); milo.neck.rotation.y = -0.45 * ramp(t, 0.3, 0.5); milo.neck.rotation.x = -0.12 * ramp(t, 0.3, 0.5);
  wallShade(t, { wave: 1 }); push([80.6, 6.0, -0.6, 74.4, 6.0, -10.6, 44], [79.6, 6.2, -2.4, 74.4, 6.2, -10.6, 42], t, d, eo); sunFrom(...MRNW); }, 'already');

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
const SPK = { dash: () => dash, zara: () => zara, mochi: () => mochi, gran: () => gran, milo: () => milo, mom: () => mom }, MILO_TALKS = new Set([30]), MOUTH = { gran: 'shock', dash: 'shock', zara: 'talk', mom: 'talk', milo: 'talk', mochi: 'happy' };
function speak(t) { const l = LINES.find(l => t >= l.start - 0.02 && t <= l.end + 0.05); if (!l || (l.spk === 'milo' && !MILO_TALKS.has(l.id))) return; const c = SPK[l.spk](); if (!cast.includes(c)) return;
  let k = 0, open = false; for (const w of l.words) { const dur = Math.max(0.12, w.e - w.s); k += pulse(t, w.s - 0.02, Math.min(0.32, dur + 0.06)); if (t >= w.s && t < w.s + dur * 0.55) open = true; }
  c.neck.rotation.x -= 0.09 * k; const mf = MOUTH[l.spk]; if (mf && open) face(c, mf); }
// sets built far off (x > 300: the living room, the street outside its window, the bedroom) never show up from the town or the hill
let FARSET = null, farHidden = [];
function farCull() { if (!FARSET) { FARSET = []; const b = new THREE.Box3(), skip = new Set([...ALL.map(c => c.root), ...SHADES.map(s => s.root), MOON]); scene.children.forEach(o => { if (o.isSprite || o.isLight || skip.has(o)) return; b.setFromObject(o); if (!b.isEmpty() && b.min.x > 300) FARSET.push(o); }); }
  if (camera.position.x < 340) for (const o of FARSET) if (o.visible) { o.visible = false; farHidden.push(o); } }
function animate(t) {
  farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  t = Math.min(Math.max(t, 0), DUR - 0.001); _T = t; cast = []; ropeReq = []; shadowHalf = 28; noShadow.clear();
  ALL.forEach(c => { c.root.visible = false; resetPose(c); c.floating = false; c.root.rotation.set(0, 0, 0); face(c, 'smile'); if (c.body.userData.tail) { c.body.userData.tail.rotation.y = 0; c.body.userData.tail.visible = true; } });
  shReset(); SILS.forEach(m => m.visible = false); crowdReq = null; hcReq = null; SKIRT.scale.z = 1; QUILT.visible = false; CHAIRSH.visible = false; bedroom(false); PORCHL.intensity = 0; clockAt(17 * 60 + 50);
  curtains(0); POUF.visible = false; KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); LETTER.visible = false; SUN1.visible = false; inDoor.rotation.y = 0;
  let k = 0; while (k < shots.length - 1 && shots[k + 1].t <= t) k++;
  const sh = shots[k], end = k < shots.length - 1 ? shots[k + 1].t : DUR;
  sh.fn(t - sh.t, end - sh.t, (word, nth) => WT(sh.i, word, nth) - sh.t);
  speak(t); farCull(); if (hcReq) hillCrowdDraw(...hcReq); if (crowdReq) crowdDraw(...crowdReq);
  cast.forEach(c => { if (!c.floating) ground(c); });
  shOn.forEach(s => { if (!s.lying) ground(s); });
  applyCast(); drawRopes(); setRain(false, t); caption(t);
  return k;
}
window.DUR = DUR; window.SHOTS = shots.map(s => s.t);
window.renderAt = (t) => { const k = animate(t); renderer.render(scene, camera); return k; };
window.collisionsAt = (t) => { animate(t); return fullCollisions(); };
window.faceIssuesAt = (t) => { animate(t); return cast.filter(c => Object.values(c.faces).filter(f => f.visible).length !== 1).map(c => c.o.name); };
window.__eval = (s) => eval(s);
window.renderAt(0);
window.__ready = true;
