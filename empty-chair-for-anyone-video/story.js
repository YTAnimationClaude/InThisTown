
// ====================== THE EMPTY CHAIR: helpers ======================
function md(name, flash = 0) { mood(name, flash); }
const clampA = (a) => Math.max(-1.1, Math.min(1.1, a));
const wrapA = (a) => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
function lookTo(c, x, z, k = 1) { const p = c.root.position; c.neck.rotation.y = clampA(wrapA(Math.atan2(x - p.x, z - p.z) - c.root.rotation.y)) * k; }
// dinner on a normal evening: room lights on, the street's windows lit
function ev(flash = 0) { md('evening', flash); lampLight.intensity = 40; tableLight.intensity = 30; roomLight.intensity = 85; }
function stormIn(t, flash = 0) { md('stormin', flash); lampLight.intensity = 40; tableLight.intensity = 30; roomLight.intensity = 85; rain2(t); }
// midnight: no lamps, moonlight through the window, the plate under its glass cover
function night() { md('midnight'); lampLight.intensity = 0; tableLight.intensity = 0; roomLight.intensity = 0; moonLight.intensity = 55; TBL.userData.candle.visible = false; DOME.visible = true; DOME.position.copy(PLACE.empty.position); DOME.position.y = TTOP + 0.04; }
// a sitter: hips at the seat, arms resting at the sides; grounded at once so cameras can frame the head
function seatC(c, s, f = 'smile') { const [x, z, ry] = s; A(c, x, z, ry, 0); sitP(c, 1.5); face(c, f); c.aR.sh.rotation.set(-0.12, 0, 0); c.aL.sh.rotation.set(-0.12, 0, 0); c.aR.el.rotation.x = -0.25; c.aL.el.rotation.x = -0.25; if (c.body.userData.tail) c.body.userData.tail.visible = false; ground(c); return c; }
const standC = (c, x, z, ry, f = 'smile') => { A(c, x, z, ry, 0); face(c, f); ground(c); return c; };
// the family at the table; o.skip = names left out; o.f = faces
function family(o = {}) { const sk = o.skip || [], f = o.f || {};
  for (const [c, k] of [[mom, 'mom'], [milo, 'milo'], [mochi, 'mochi'], [gran, 'gran']]) if (!sk.includes(k)) seatC(c, SEATS[k], f[k] || 'smile'); }
// everybody carefully not looking at the empty chair
function avoid(k = 1) { for (const c of [mom, milo, mochi, gran]) if (c.root.visible) lookTo(c, EX, EZ, -0.7 * k); }
function allLook(x, z, k = 1) { for (const c of [mom, milo, mochi, gran]) if (c.root.visible) lookTo(c, x, z, k); }
// Mister Pell (no felt hat, no ladder: his straw hat and his long coat)
function pellC(f = 'flat') { disguise(false, false); face(walker, f); }
function pellSeat(f = 'flat') { seatC(walker, SEATS.empty, f); pellC(f); return walker; }
// the long table seen from the front corner, high (groups of five need a high diagonal camera)
const camTable = (t, d) => push([415.5, 12.5, 16.5, 403.5, 2.6, 1.6, 50], [414.8, 11.8, 15.6, 403.5, 2.6, 1.6, 50], t, d);
const KN = [0.0, 0.32, 0.64];
const knockK = (t, t0) => KN.reduce((a, k) => a + pulse(t, t0 + k, 0.14), 0);
// a shot that starts in the pause after a line
const after = (i, dt, fn) => shots.push({ t: LN[i].end + dt, fn, i });
