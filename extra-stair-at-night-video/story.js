// ====================== THE EXTRA STEP: helpers ======================
const md = (name, flash = 0) => mood(name, flash);
const clampA = (a) => Math.max(-1.1, Math.min(1.1, a));
const wrapA = (a) => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
function lookTo(c, x, z, k = 1) { const p = c.root.position; c.neck.rotation.y = clampA(wrapA(Math.atan2(x - p.x, z - p.z) - c.root.rotation.y)) * k; }
const standC = (c, x, z, ry, f = 'smile', y = FLOORY) => { A(c, x, z, ry, y); face(c, f); ground(c); return c; };
// a sitter at the kitchen table: hips at the seat, hands resting near the table edge
function seatK(c, k, f = 'smile') { const [x, z, ry] = KSEATS[k]; A(c, x, z, ry, 0); sitP(c, 1.5); face(c, f); c.aR.sh.rotation.set(-0.35, 0, 0); c.aL.sh.rotation.set(-0.35, 0, 0); c.aR.el.rotation.x = -0.55; c.aL.el.rotation.x = -0.55; ground(c); return c; }
// on the stairs (n steps): f = 0 on the floor in front, k = the middle of step k, n + 1 = on the landing. Climbing rises first then moves on;
// coming down moves on first then drops. Legs walk only while moving on (feet never meet a riser).
function stairAt(n, f) { const { r, zf } = stairGeo(n); f = clamp(f, 0, n + 1); const i = Math.min(Math.floor(f), n), u = f - i;
  const zc = (k) => k <= 0 ? zf + 1.3 : k > n ? -20.8 : zf - (k - 0.5) * RUN, yh = (k) => k <= 0 ? FLOORY : k > n ? LH + 0.12 : k * r + 0.12;
  const up = smooth(Math.min(1, u / 0.45)), fw = smooth(Math.max(0, (u - 0.45) / 0.55)); return { z: lerp(zc(i), zc(i + 1), fw), y: lerp(yh(i), yh(i + 1), up), moving: u > 0.47 && u < 0.98, fw }; }
function onStairs(c, n, f, ry, t, fc = 'smile', x = STX + 0.3) { const p = stairAt(n, f); A(c, x, p.z, ry, p.y); face(c, fc); if (p.moving) walkP(c, t, 7, 0.3 * sin(PI * p.fw)); return c; }
// a jump from the floor over the bottom step onto step 2 (k = 0..1)
function jumpOver(c, n, k, ry, t, fc = 'happy', hgt = 1.6) { const a = stairAt(n, 0), b = stairAt(n, 2), z = lerp(a.z, b.z, k), y = lerp(a.y, b.y, k) + sin(k * PI) * hgt; A(c, STX + 0.3, z, ry, y);
  for (const l of [c.lR, c.lL]) { l.sh.rotation.x = -0.9 * sin(k * PI); l.el.rotation.x = 1.3 * sin(k * PI); } armsUpP(c, 0.6 * sin(k * PI)); face(c, fc); return c; }
const camStairs = (t, d, a, b) => push(a, b, t, d);
const after = (i, dt, fn) => shots.push({ t: LN[i].end + dt, fn, i });
