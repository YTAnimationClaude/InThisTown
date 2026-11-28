// ====================== TELL THE BEES: hives, bees, Mom's vase, the ball, the shoebox, Grandma's tea ======================
FACEMAP.gran = (k) => k === 'over' ? 'grannyover' : (k === 'shock' || k === 'sad') ? 'grannyshock' : 'granny';
const lathe = (pts, seg, mat, p0 = 0, pl = TAU) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, p0, pl); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
// two-bone reach (from empty-chair-for-anyone-video/eprops.js): the grip (in the forearm) goes to world point F, elbow never sharper than 0.8 rad
const _rv = new THREE.Vector3(), _rf = new THREE.Vector3(), _rp = new THREE.Vector3(), _re = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _x1 = new THREE.Vector3(), _x2 = new THREE.Vector3(), _rq = new THREE.Quaternion(), _rq2 = new THREE.Quaternion();
function reach(c, arm, F, grip = [0, -0.85, 0], pole = [0.8, -0.6, -0.1]) { const sh = arm.sh, body = sh.parent; body.updateWorldMatrix(true, false);
  _rf.copy(F); body.worldToLocal(_rf).sub(sh.position); const d = _rf.length(); const [gx, gy, gz] = grip;
  const v = (th) => _rv.set(gx, -1 + gy * Math.cos(th) + gz * Math.sin(th), -gy * Math.sin(th) + gz * Math.cos(th));
  let lo = 0, hi = 0.8; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (v(m).length() > d) lo = m; else hi = m; }
  const th = (lo + hi) / 2; arm.el.rotation.set(-th, 0, 0); v(th).normalize(); _rf.normalize();
  _re.set(_rv.x * _rv.y, -1 + _rv.y * _rv.y, _rv.z * _rv.y); _re.normalize(); _rp.set(pole[0] * Math.sign(sh.position.x), pole[1], pole[2]); _rp.addScaledVector(_rf, -_rp.dot(_rf)).normalize();
  _m1.makeBasis(_rv, _re, _x1.crossVectors(_rv, _re)); _m2.makeBasis(_rf, _rp, _x2.crossVectors(_rf, _rp)); _m2.multiply(_m1.transpose()); sh.quaternion.setFromRotationMatrix(_m2); }
function upright(o, c, tilt = 0) { o.parent.updateWorldMatrix(true, false); o.parent.getWorldQuaternion(_rq); _rq2.setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.root.rotation.y); o.quaternion.copy(_rq.invert().multiply(_rq2)); if (tilt) o.rotateX(tilt); }
const fistAt = (arm) => { arm.el.updateWorldMatrix(true, false); return new THREE.Vector3(0, -0.85, 0).applyMatrix4(arm.el.matrixWorld); };
// the arm on a side of the body, whatever the rig calls it (s = +1: the character's +x side when facing +z)
const armOn = (c, s) => (Math.sign(c.aR.sh.position.x) === s ? c.aR : c.aL);

// ---------- beehives: a stand, three stacked boxes, a landing board and a little gabled roof; the entrance faces local +z ----------
function mkHive(col, roofCol) {
  const g = new THREE.Group(), BX = { fab: 'planks', c: col, bump: 1.1 }, DK = '#3a2a1c';
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(rbox(0.22, 0.95, 0.22, DARKWOOD, 0.05), sx * 0.82, 0.475, sz * 0.68));
  g.add(at(rbox(2.2, 0.2, 1.95, DARKWOOD, 0.05), 0, 1.05, 0));
  g.add(at(rbox(1.6, 0.1, 0.62, DARKWOOD, 0.03), 0, 1.1, 1.18, 0.12, 0, 0));                                  // landing board
  for (let i = 0; i < 3; i++) { const y = 1.15 + i * 1.02; g.add(at(rbox(2.0, 1.0, 1.72, BX, 0.06), 0, y + 0.5, 0));
    for (const s of [-1, 1]) g.add(at(rbox(0.05, 0.16, 0.5, DK, 0.02), s * 1.02, y + 0.62, 0)); g.add(at(rbox(0.5, 0.16, 0.05, DK, 0.02), 0, y + 0.62, -0.87)); }
  g.add(at(rbox(1.3, 0.16, 0.06, '#120c08', 0.02), 0, 1.3, 0.85));                                               // entrance slit
  g.add(at(rbox(2.3, 0.2, 2.0, { fab: 'planks', c: '#f4f1e8', bump: 1 }, 0.05), 0, 4.33, 0));
  { const sh = new THREE.Shape(); sh.moveTo(-1.08, 0); sh.lineTo(1.08, 0); sh.lineTo(0, 0.62); sh.closePath(); const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.8, bevelEnabled: false }), M(col, { roughness: 0.8 })); gb.position.set(0, 4.43, -0.9); gb.castShadow = gb.receiveShadow = true; g.add(gb); }
  for (const s of [-1, 1]) { const r = at(rbox(1.42, 0.14, 2.24, { fab: 'roof', c: roofCol, bump: 1.6 }, 0.04), s * 0.6, 4.82, 0, 0, 0, -s * 0.52); g.add(r); }
  g.add(at(rbox(0.2, 0.2, 2.3, roofCol, 0.06), 0, 5.12, 0));
  return g; }
mail.aR.el.add(LETTER);                                                                    // the letter goes to his street-side hand
const HIVES = {};
const HSC = 0.75;
function hive(name, x, z, ry, col, roofCol) { const g = mkHive(col, roofCol); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(HSC); scene.add(g); HIVES[name] = g; return g; }
// the point just in front of a hive's entrance, and the hive's own axes
const hiveMouth = (h, out = 0.3) => new THREE.Vector3(0, 1.32, 0.88 + out).applyMatrix4(h.matrixWorld);
// every house has one, in the front yard, left of the porch steps
hive('milo', -28.9, -13.7, 0, '#ffd43b', '#e03131');        // ours: yellow, with a little red roof
hive('pell', -78.9, -13.7, 0, '#f4f1e8', '#3f7d5a');
hive('dash', -54.9, -13.7, 0, '#8fd0ff', '#2a74f0');
hive('mail', 165.1, -13.7, 0, '#ff9ec4', '#7443e0');
// the street outside the living room window: our yellow hive in our yard, the neighbours' across the road
hive('win', 397.6, -13.0, PI, '#ffd43b', '#e03131');
for (const [x, c, r] of [[366, '#f4f1e8', '#3f7d5a'], [399.5, '#8fd0ff', '#2a74f0'], [431, '#c9e4a8', '#7443e0']]) hive('far' + x, x, -41.6, 0, c, r);
scene.updateMatrixWorld(true);

// ---------- bees: one pool, placed by each shot ----------
const BEE_N = 64;
const beeTex = canvasTex(64, 128, (g) => { g.fillStyle = '#ffc61a'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#1b1b22'; for (const y of [30, 58, 86]) g.fillRect(0, y, 64, 15); g.fillRect(0, 112, 64, 16); });
const BEEGEO = new THREE.SphereGeometry(0.2, 16, 12); BEEGEO.rotateX(PI / 2);               // poles on the body's axis, so the texture's bands go round it
const BEEBODY = new THREE.MeshStandardMaterial({ map: beeTex, roughness: 0.45 }), BEEDK = M('#1b1b22', { roughness: 0.4 });
const WINGM = new THREE.MeshBasicMaterial({ color: '#f4fbff', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
const WINGGEO = new THREE.CircleGeometry(0.17, 16); WINGGEO.scale(0.62, 1, 1); WINGGEO.rotateX(-PI / 2);
const BEES = new THREE.Group(); scene.add(BEES);
const bees = Array.from({ length: BEE_N }, () => { const g = new THREE.Group(); const b = new THREE.Mesh(BEEGEO, BEEBODY); b.scale.set(0.8, 0.75, 1.1); g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), BEEDK); h.position.set(0, 0.01, 0.25); g.add(h);
  const st = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 6), BEEDK); st.rotation.x = -PI / 2; st.position.z = -0.27; g.add(st);
  const w = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.05, 0.13, 0.02); const m = new THREE.Mesh(WINGGEO, WINGM); m.position.set(s * 0.12, 0, -0.04); m.renderOrder = 2; p.add(m); g.add(p); return p; });
  g.userData.w = w; g.visible = false; BEES.add(g); return g; });
let beeUsed = 0;
const BS = 0.72;                                                                           // bee size
function bee(p, yaw, t, flap = 1, pitch = 0) { const b = bees[beeUsed++]; if (!b) return; b.visible = true; b.position.copy(p); b.rotation.set(pitch, yaw, 0, 'YXZ'); b.scale.setScalar(BS);
  const a = flap ? 0.25 + 0.75 * Math.abs(sin(t * 95 + beeUsed * 1.7)) : 0.12; b.userData.w[0].rotation.z = a; b.userData.w[1].rotation.z = -a; }
const BR = Array.from({ length: BEE_N }, (_, i) => { const r = rng(i * 17 + 3); return [r(), r(), r(), r(), r()]; });
// a buzzing cloud round a centre; it keeps out of a sphere (radius kr) round `keep` (a head)
function swarm(C, n, t, o = {}) { const R = o.r ?? 1.7, H = o.h ?? 0.9, keep = o.keep, kr = o.kr ?? 1.25;
  for (let i = 0; i < n; i++) { const [a, b, c, d, e] = BR[i], w = (1.3 + b * 1.6) * (a > 0.5 ? 1 : -1), ang = c * TAU + t * w, rr = R * (0.45 + 0.55 * d);
    const p = new THREE.Vector3(C.x + cos(ang) * rr, C.y + sin(t * (2 + e * 2) + i) * H * 0.5 + (e - 0.5) * H, C.z + sin(ang) * rr * 0.9);
    if (keep) { const v = p.clone().sub(keep), l = v.length(); if (l < kr) p.copy(keep).addScaledVector(v.normalize(), kr); }
    const yaw = Math.atan2(-sin(ang) * Math.sign(w), cos(ang) * Math.sign(w)); bee(p, Math.atan2(Math.sign(w) * -sin(ang), Math.sign(w) * cos(ang) * 0.9) + 0 * yaw, t + i); } }
// bees coming and going at a hive's entrance; k = how many of n are still out (0..1)
function hiveBees(h, n, t, k = 1) { const M0 = hiveMouth(h, 0), q = h.quaternion, fw = new THREE.Vector3(0, 0, 1).applyQuaternion(q), sd = new THREE.Vector3(1, 0, 0).applyQuaternion(q), ry = h.rotation.y;
  for (let i = 0; i < n; i++) { if (i >= n * k) break; const [a, b, c, d, e] = BR[i + 20], ph = t * (0.5 + b * 0.6) + a * 5, u = ph % 1, loop = c * TAU + t * (1.5 + d * 1.6);
    const out = 0.35 + 1.6 * (0.5 - 0.5 * cos(u * TAU)), p = M0.clone().addScaledVector(fw, out).addScaledVector(sd, sin(loop) * 0.9 * (out / 2)).add(new THREE.Vector3(0, 0.25 + cos(loop * 0.7) * 0.5 * (out / 2) + e * 0.5, 0));
    const dir = u < 0.5 ? 0 : PI; bee(p, ry + dir + sin(loop) * 0.8, t + i); } }
// bees that fly from a to b (each on its own curve), arriving by u = 1
function flyTo(A0, B0, n, u, t, spread = 1.4) { for (let i = 0; i < n; i++) { const [a, b, c, d, e] = BR[i], k = smooth(clamp((u - a * 0.35) / 0.65)), off = new THREE.Vector3((b - 0.5) * spread, (c - 0.5) * spread * 0.6, (d - 0.5) * spread).multiplyScalar(sin(k * PI) + (1 - k) * 0.6);
  if (k >= 1) continue; const p = A0.clone().lerp(B0, k).add(off); p.y += sin(k * PI) * 1.2; const dv = B0.clone().sub(A0); bee(p, Math.atan2(dv.x, dv.z) + sin(t * 9 + i) * 0.3, t + i); } }

// ---------- Mom's favourite vase: blue, little yellow flowers, on the console table ----------
const VPROF = [[0, 0], [0.3, 0], [0.33, 0.04], [0.4, 0.22], [0.46, 0.48], [0.47, 0.66], [0.42, 0.9], [0.3, 1.12], [0.21, 1.3], [0.2, 1.46], [0.25, 1.6], [0.27, 1.64], [0.23, 1.64], [0.19, 1.5], [0.18, 1.3]];
const vaseTex = (cracks) => canvasTex(1024, 512, (g) => { g.fillStyle = '#2f5fbf'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#284f9e'; g.fillRect(0, 30, 1024, 22); g.fillRect(0, 460, 1024, 20);
  const r = rng(12); for (let i = 0; i < 26; i++) { const x = (i % 9) * 114 + 40 + r() * 30, y = 130 + Math.floor(i / 9) * 110 + r() * 30; g.fillStyle = '#ffd43b'; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.beginPath(); g.ellipse(x + cos(a) * 16, y + sin(a) * 16, 13, 8, a, 0, 7); g.fill(); } g.fillStyle = '#ff8a1f'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill();
    g.strokeStyle = '#7fc27a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 18, y + 18); g.quadraticCurveTo(x + 40, y + 30, x + 50, y + 55); g.stroke(); }
  if (cracks) { const cr = rng(40); for (let k = 0; k < 10; k++) { let x = 50 + k * 100 + cr() * 40, y = 110 + cr() * 80; const pts = [[x, y]]; for (let s = 0; s < 6; s++) { x += (cr() - 0.5) * 120; y += 30 + cr() * 45; pts.push([x, y]); }
    for (const [col, w, oy] of [['rgba(255,236,170,0.9)', 7, 3], ['#0d1b3d', 6, 0]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px, py + oy) : g.moveTo(px, py + oy))); g.stroke(); } } } });
const VASEM = new THREE.MeshStandardMaterial({ map: vaseTex(false), roughness: 0.22, metalness: 0.05, side: THREE.DoubleSide }), VASEMC = new THREE.MeshStandardMaterial({ map: vaseTex(true), roughness: 0.28, metalness: 0.05, side: THREE.DoubleSide });
const VASEF = new THREE.MeshStandardMaterial({ map: VASEM.map, roughness: 0.22, side: THREE.FrontSide }), INNER = new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.5, side: THREE.BackSide });
const VSC = 1.0, VPOS = new THREE.Vector3(413.7, 3.225, -6.55);
const VASE = new THREE.Group(); scene.add(VASE); const VASEMESH = lathe(VPROF, 64, VASEM); VASE.add(VASEMESH);
// eleven curved pieces of it
const SHARDS = new THREE.Group(); scene.add(SHARDS);
const SHD = (() => { const r = rng(91), out = []; for (let k = 0; k < 11; k++) { const i0 = 1 + Math.floor(r() * 8), pts = VPROF.slice(i0, i0 + 3 + Math.floor(r() * 2)), p0 = r() * TAU, pl = 0.7 + r() * 0.8; const m = lathe(pts, 12, VASEF, p0, pl); const inner = new THREE.Mesh(m.geometry, INNER); m.add(inner); const ctr = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).getCenter(new THREE.Vector3()); m.geometry.translate(-ctr.x, -ctr.y, -ctr.z);
  const rest = new THREE.Euler(PI / 2 * (r() > 0.5 ? 1 : -1) + (r() - 0.5) * 0.5, r() * TAU, (r() - 0.5) * 0.4); m.rotation.copy(rest); m.updateMatrix(); const bb = new THREE.Box3().setFromObject(m);
  const a = r() * TAU, d = 0.5 + r() * 1.9; out.push({ m, rest, dx: cos(a) * d, dz: sin(a) * d * 0.8, lift: -bb.min.y + 0.045, spin: (r() - 0.5) * 6 }); SHARDS.add(m); } return out; })();
const SHC = new THREE.Vector3(413.5, 0, -4.7);                                             // where it lands
function shardsAt(k = 1, c = SHC) { SHARDS.visible = true; for (const s of SHD) { const e = easeOut(k); s.m.position.set(c.x + s.dx * e, s.lift + 0.9 * sin(clamp(k * 1.4) * PI) * (1 - k), c.z + s.dz * e); s.m.rotation.set(s.rest.x + s.spin * (1 - e), s.rest.y, s.rest.z); } }
// the vase: u = 0 on the table, 0..1 knocked, wobbling, tipped off the front edge and falling to the floor
function vaseAt(u = 0, cracked = false) { VASE.visible = true; VASEMESH.material = cracked ? VASEMC : VASEM; VASE.scale.setScalar(VSC);
  if (u <= 0) { VASE.position.copy(VPOS); VASE.rotation.set(0, 0, 0); return; }
  const w = u < 0.3 ? 0.22 * sin(u / 0.3 * PI * 2) : 0, tip = u < 0.3 ? 0 : smooth((u - 0.3) / 0.25) * 1.25, f = clamp((u - 0.5) / 0.5);
  const yy = VPOS.y - (f * f) * VPOS.y, zz = VPOS.z + smooth((u - 0.3) / 0.3) * 0.95 + f * 0.9;
  VASE.position.set(VPOS.x, yy + 0.04 * f, zz); VASE.rotation.set(tip + f * 0.6 + w, 0, w * 0.5); }

// ---------- the ball ----------
const BALL = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 20), new THREE.MeshStandardMaterial({ map: canvasTex(256, 128, (g) => { const c = ['#e03131', '#ffffff', '#2a74f0', '#ffffff', '#ffd43b', '#ffffff']; c.forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 256 / 6, 0, 256 / 6 + 1, 128); }); }), roughness: 0.35 }));
BALL.castShadow = true; scene.add(BALL);

// ---------- the shoebox ----------
const BOXM = { fab: 'fleece', c: '#c98a4b', bump: 0.6 };
const SHOEBOX = new THREE.Group(); scene.add(SHOEBOX);
{ const W = 1.8, H = 0.62, D = 1.05, t = 0.06; SHOEBOX.add(at(rbox(W, t, D, BOXM, 0.02), 0, t / 2, 0)); for (const s of [-1, 1]) { SHOEBOX.add(at(rbox(t, H, D, BOXM, 0.02), s * (W - t) / 2, H / 2, 0), at(rbox(W, H, t, BOXM, 0.02), 0, H / 2, s * (D - t) / 2)); }
  const lab = label('SHOES', 0.9, 0.34, { bg: '#c98a4b', fg: '#5a3a22' }); lab.position.set(0, 0.32, D / 2 + 0.005); SHOEBOX.add(lab); }
const SBLID = new THREE.Group(); SBLID.add(at(rbox(1.92, 0.16, 1.17, { fab: 'fleece', c: '#d99a5b', bump: 0.6 }, 0.03), 0, 0.08, 0)); SHOEBOX.add(SBLID);
const BOXSHARDS = new THREE.Group(); SHOEBOX.add(BOXSHARDS);
{ const r = rng(5); SHD.slice(0, 9).forEach((s, i) => { const m = s.m.clone(); m.scale.setScalar(0.62); m.position.set(-0.55 + (i % 3) * 0.55 + (r() - 0.5) * 0.1, 0.2 + Math.floor(i / 3) * 0.06, -0.28 + Math.floor(i / 3) * 0.28); m.rotation.set(s.rest.x, r() * TAU, s.rest.z); BOXSHARDS.add(m); }); }
function shoebox(x, z, lid = 1, ry = 0) { put(SHOEBOX, x, 0.07, z, ry); SBLID.position.set(lid < 1 ? 1.4 * (1 - lid) : 0, 0.62 + (lid < 1 ? -0.55 * (1 - lid) : 0), 0); SBLID.rotation.z = (1 - lid) * -0.0; SBLID.visible = true; BOXSHARDS.visible = lid < 1; }

// ---------- Grandma's tea: a pink teapot in her hand, a cup on its saucer ----------
const PINK = M('#ff9ec4', { roughness: 0.3 }), CHINA = M('#fffdf2', { roughness: 0.25, side: THREE.DoubleSide });
const TPS = 0.78, TEAPOT = new THREE.Group();                                                           // origin = the grip on the handle; the spout points +z
{ const b = lathe([[0, 0], [0.38, 0], [0.42, 0.03], [0.58, 0.22], [0.64, 0.45], [0.6, 0.68], [0.48, 0.86], [0.3, 0.96], [0.26, 0.98], [0, 0.98]], 48, PINK); b.position.set(0, -0.62, 0.85); TEAPOT.add(b);
  const lid = lathe([[0, 0], [0.3, 0], [0.29, 0.06], [0.14, 0.14], [0.07, 0.16], [0, 0.16]], 32, PINK); lid.position.set(0, 0.34, 0.85); TEAPOT.add(lid); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), PINK); kn.position.set(0, 0.55, 0.85); TEAPOT.add(kn);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.13, 0.85, 16), PINK); sp.position.set(0, -0.22, 1.72); sp.rotation.x = 0.95; TEAPOT.add(sp);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 10, 24, PI * 1.25), PINK); hd.rotation.set(0, PI / 2, PI * 0.38); hd.position.set(0, -0.2, 0.08); TEAPOT.add(hd); }
const SPOUT = new THREE.Vector3(0, 0.1, 2.06).multiplyScalar(TPS);                                             // the spout's tip, in the teapot's frame
const CUP = new THREE.Group();                                                              // origin = the saucer's floor centre
{ CUP.add(lathe([[0, 0], [0.42, 0], [0.5, 0.06], [0.52, 0.08], [0.48, 0.08], [0.4, 0.04], [0, 0.04]], 56, CHINA));
  CUP.add(lathe([[0, 0.04], [0.17, 0.04], [0.19, 0.06], [0.27, 0.34], [0.3, 0.42], [0.31, 0.44], [0.29, 0.44], [0.27, 0.4], [0.2, 0.1], [0, 0.09]], 56, CHINA));
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.255, 40), M('#a5652e', { roughness: 0.15 })); tea.rotation.x = -PI / 2; tea.position.y = 0.36; CUP.add(tea); CUP.userData.tea = tea;
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 16), CHINA); hd.position.set(0.32, 0.27, 0); CUP.add(hd); }
const STREAM = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1, 10), M('#b06a2e', { roughness: 0.1, transparent: true, opacity: 0.92 })); scene.add(STREAM);
function streamFrom(a, b) { const d = b.clone().sub(a), l = d.length(); STREAM.visible = true; STREAM.position.copy(a).addScaledVector(d, 0.5); STREAM.scale.set(1, l, 1); STREAM.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
scene.add(TEAPOT, CUP);
// the side table beside the sofa, where the teapot and the cup wait
const TEAT = new THREE.Group(); TEAT.position.set(394.05, 0, 3.0); scene.add(TEAT);
{ cyl(1.0, 0.14, DARKWOOD, 0, 3.4, 0, TEAT, 48); cyl(0.13, 3.3, DARKWOOD, 0, 1.7, 0, TEAT, 12); cyl(0.5, 0.1, DARKWOOD, 0, 0.06, 0, TEAT, 24); }
const TEATOP = new THREE.Vector3(393.9, 2.67, 3.0);

const BDYN = [VASE, SHARDS, SHOEBOX, TEAT];
function breset() { bees.forEach(b => b.visible = false); beeUsed = 0; VASE.visible = false; SHARDS.visible = false; BALL.visible = false; SHOEBOX.visible = false; STREAM.visible = false; TEAPOT.visible = false; CUP.visible = false;
  if (TEAPOT.parent !== scene) scene.add(TEAPOT); if (CUP.parent !== scene) scene.add(CUP); TEAPOT.rotation.set(0, 0, 0); TEAPOT.scale.setScalar(TPS); CUP.rotation.set(0, 0, 0); }
