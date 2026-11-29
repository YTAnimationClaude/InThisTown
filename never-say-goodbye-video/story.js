// ====================== NEVER SAY GOODBYE: helpers ======================
function md(name, flash = 0) { mood(name, flash); }
const clampA = (a) => Math.max(-1.1, Math.min(1.1, a));
const wrapA = (a) => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
function lookTo(c, x, z, k = 1) { const p = c.root.position; c.neck.rotation.y = clampA(wrapA(Math.atan2(x - p.x, z - p.z) - c.root.rotation.y)) * k; }
// a shot that starts in the pause after a line
const after = (i, dt, fn) => shots.push({ t: LN[i].end + dt, fn, i });
// ---------- when each thing went pop (the sound cues in make_audio.py use the same words) ----------
const PT = { hw: WT(11, 'Pop') + 0.02, broc: WT(14, 'broccoli') + 0.4, blow: WT(17, 'blower') + 0.35, prints: WT(120, 'footprints') + 0.45, fly: WT(121, 'fly') + 0.25, clock: WT(122, 'clock') + 0.25, mess: LN[21].end + 0.06, app: LN[34].end + 0.08 };
const gone = (k) => _T >= PT[k];
// ---------- light ----------
// the living room on a sunny afternoon: the street outside the window in daylight
function aft(flash = 0) { md('inday', flash); SUN1.visible = true; roomLight.intensity = 25; hwTable(); }
// evening with the lamps on
function ev() { md('evening'); lampLight.intensity = 40; tableLight.intensity = 30; roomLight.intensity = 85; }
// the town in daylight
function town() { md('day'); }
// ---------- the living room as it is at this moment of the story ----------
function room() { if (WCLOCK) WCLOCK.visible = !gone('clock'); }
// the afternoon table: no dinner on it, homework until it pops, the broccoli from line 13 until it pops
function hwTable() { for (const p of Object.values(PLACE)) p.visible = false; TBLDINNER.forEach(o => o.visible = false); SALT.visible = false;
  HOMEW.forEach(h => h.visible = !gone('hw')); PENCILS.forEach(p => p.visible = true); BROC.visible = _T >= LN[13].start - 0.3 && !gone('broc'); }
// a sitter: hips at the seat, arms resting at the sides; grounded at once so cameras can frame the head
function seatC(c, s, f = 'smile') { const [x, z, ry] = s; A(c, x, z, ry, 0); sitP(c, 1.5); if (c === zara) { for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -1.05; l.el.rotation.x = 0.9; } c.body.rotation.x = -0.05; c.aR.sh.rotation.x = c.aL.sh.rotation.x = 0.02; c.aR.sh.rotation.z = 0.07; c.aL.sh.rotation.z = -0.07; c.aR.el.rotation.x = c.aL.el.rotation.x = -0.08; c.neck.rotation.z *= 0.3; } face(c, f); c.aR.sh.rotation.set(-0.12, 0, 0); c.aL.sh.rotation.set(-0.12, 0, 0); c.aR.el.rotation.x = -0.25; c.aL.el.rotation.x = -0.25; if (c.body.userData.tail) c.body.userData.tail.visible = false; ground(c); return c; }
const standC = (c, x, z, ry, f = 'smile', y = 0) => { A(c, x, z, ry, y); face(c, f); ground(c); return c; };
function floorSit(c, x, z, ry, f) { A(c, x, z, ry, 0.12); for (const l of [c.lR, c.lL]) { l.sh.rotation.x = c === zara ? -1.12 : -1.5; l.el.rotation.x = 0.6; } if (c === zara) c.body.rotation.x = -0.2; face(c, f); c.aR.sh.rotation.set(-0.3, 0, 0.1); c.aL.sh.rotation.set(-0.3, 0, -0.1); if (c.body.userData.tail) c.body.userData.tail.visible = false; ground(c); return c; }
// forearms resting on the table edge
function onTable(c) { for (const l of [c.aR, c.aL]) { l.sh.rotation.x = -0.75; l.el.rotation.x = -0.75; } c.aR.sh.rotation.z = 0.12; c.aL.sh.rotation.z = -0.12; }
// Milo and Zara at the table doing homework
function homework(fm = 'flat', fz = 'flat', o = {}) { aft(); room(); hwTable(); BAG.visible = true;
  seatC(milo, SEATS.milo, fm); seatC(zara, SEATS.mochi, fz); }
// a hand raised and waving (right arm), k = 0..1 raise
function wave(c, t, k = 1, f = 11, arm = 'R') { const a = arm === 'R' ? c.aR : c.aL, sg = arm === 'R' ? 1 : -1; a.sh.rotation.set(-2.55 * k * k, 0, sg * (0.3 * k + 1.1 * Math.sin(PI * k) + 0.22 * k * sin(t * f))); a.el.rotation.set(-0.35 * k, 0, 0); }
// pointing with the right arm at a world point
function pointAt(c, x, y, z, k = 1, arm = 'R', sw = 0.5) { const A_ = arm === 'R' ? c.aR : c.aL, sg = arm === 'R' ? 1 : -1; const s = wpos(A_.sh), ry = c.root.rotation.y, dx = x - s.x, dz = z - s.z, dy = y - s.y; const yaw = wrapA(Math.atan2(dx, dz) - ry), pitch = Math.atan2(dy, Math.hypot(dx, dz));
  A_.sh.rotation.set(-(PI / 2 + pitch) * k * k, 0, clampA(-yaw) * 0.9 * k + sg * sw * Math.sin(PI * Math.min(1, k)) + sg * 0.12); A_.el.rotation.set(-0.05, 0, 0); }
// ---------- Mister Pell's lawn across the street ----------
const PLX = 401.2, PLZ = -41.6, LAWNY = -0.25;
function pellYard(t, blowing = true, f = 'flat') { A(walker, PLX, PLZ, PI / 2, LAWNY); pellC(f); walker.aR.sh.rotation.set(-0.55, 0, 0.05); walker.aR.el.rotation.set(-0.4, 0, 0); BLOW.visible = blowing; if (blowing) { upright(BLOW, walker); BLOW.rotation.y += 0; walker.body.rotation.z = sin(t * 30) * 0.004; } ground(walker); }
function pellC(f = 'flat') { disguise(false, false); face(walker, f); }
function yardLeaves(t) { const blow = !gone('blow'), tip = BLOW.visible ? wpos(BLOW.userData.tip) : new THREE.Vector3(PLX + 2.8, LAWNY + 0.4, PLZ + 0.9); leaves(t, PLX + 5.5, PLZ + 0.5, LAWNY, tip, new THREE.Vector3(1, 0, 0.08).normalize(), blow, blow ? 0 : _T - PT.blow); }
// kids at the window, faces to the street
const atWin = (c, x, f = 'smile', z = WZ) => { A(c, x, z, PI, 0); face(c, f); c.aR.sh.rotation.z = 0.03; c.aL.sh.rotation.z = -0.03; ground(c); return c; };
// ---------- the hug ----------
const HUG = { x: 403.6, z: 11.2 };
function hug(k = 1, fm = 'smile', fk = 'shock', back = 0) { standC(mochi, HUG.x + 1.8, HUG.z, -PI / 2, fk); standC(milo, HUG.x, HUG.z, PI / 2, fm);
  const km = Math.min(1, k * 2.5), kk = Math.max(0, (k - 0.3) / 0.7);
  for (const [l, s] of [[milo.aR, 1], [milo.aL, -1]]) { l.sh.rotation.set(lerp(-0.3, -0.82, kk), 0, s * lerp(0.15, 0.06, kk)); l.el.rotation.set(-0.12 * kk, 0, 0); }
  for (const [l, s] of [[mochi.aR, 1], [mochi.aL, -1]]) { l.sh.rotation.set(-0.2 * km, 0, s * 1.35 * km); l.el.rotation.set(-0.25 * back, 0, 0); } }
