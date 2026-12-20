// ====================== NOBODY RUNS: props and sets ======================
// evening: after the sunset, before the night
MOODS.eve = { sky: skyTex([[0, '#141a46'], [0.55, '#5a3f78'], [0.85, '#c0707a'], [1, '#e8a080']]), fog: '#6a5878', far: 360, hs: '#b8b0e8', hg: '#4a4a58', hi: 1.75, sc: '#ffa880', si: 2.2, win: '#ffd27a', wi: 1.3, li: 1.8, ex: 1.12 }; CLOUDCOL.eve = ['#9a7aa8', 0.8];
MOODS.late = { ...MOODS.eve, sky: skyTex([[0, '#0a1030'], [0.6, '#2a2a5a'], [1, '#6a4a78']], 120), fog: '#2a2f52', hs: '#8f9ce0', hg: '#2a3040', hi: 1.45, sc: '#a8b8ff', si: 1.4, li: 2.2, ex: 1.12 }; CLOUDCOL.late = ['#3a4f80', 0.6];
// ---------- the NO RUNNING sign at the woods end of the street ----------
function noRunTex() { return canvasTex(512, 640, (g) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 512, 640); g.strokeStyle = '#1b1b22'; g.lineWidth = 18; g.strokeRect(9, 9, 494, 622);
  g.save(); g.translate(256, 230); g.fillStyle = '#1b1b22'; g.lineCap = 'round'; g.strokeStyle = '#1b1b22'; g.lineWidth = 30;            // a running figure
  g.beginPath(); g.arc(30, -110, 30, 0, 7); g.fill(); g.beginPath(); g.moveTo(15, -70); g.lineTo(-15, 20); g.stroke(); g.beginPath(); g.moveTo(-15, 20); g.lineTo(40, 60); g.lineTo(30, 120); g.stroke();
  g.beginPath(); g.moveTo(-15, 20); g.lineTo(-60, 70); g.lineTo(-110, 60); g.stroke(); g.beginPath(); g.moveTo(10, -50); g.lineTo(70, -10); g.lineTo(95, -55); g.stroke(); g.beginPath(); g.moveTo(10, -50); g.lineTo(-50, -30); g.lineTo(-80, 10); g.stroke();
  g.strokeStyle = '#d81b1b'; g.lineWidth = 34; g.beginPath(); g.arc(0, 0, 170, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-120, -120); g.lineTo(120, 120); g.stroke(); g.restore();
  g.fillStyle = '#d81b1b'; g.font = '900 92px Cap, sans-serif'; g.textAlign = 'center'; g.fillText('NO', 256, 520); g.fillText('RUNNING', 256, 606); }); }
const NORUN = new THREE.Group(); NORUN.position.set(-93, 0, -8.6); scene.add(NORUN);
cyl(0.16, 8.2, '#8d93a8', 0, 4.1, 0, NORUN, 10); box(3.3, 4.1, 0.14, '#b9bcc6', 0, 6.4, 0.18, NORUN);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.9), new THREE.MeshStandardMaterial({ map: noRunTex(), roughness: 0.6 })); p.position.set(0, 6.4, 0.27); NORUN.add(p); }
// ---------- Milo's yard in town (H_MILO at x = -24): a gate in the fence gap and a hedge beside it ----------
const GATE = new THREE.Group(); GATE.position.set(-26.15, 0, -11.4); scene.add(GATE);
for (let k = 0; k < 6; k++) box(0.42, 1.9, 0.1, WHITE, 0.4 + k * 0.7, 0.95, 0, GATE); for (const y of [0.55, 1.5]) box(4.2, 0.16, 0.12, WHITE, 2.1, y, -0.08, GATE); box(0.12, 1.3, 0.12, WHITE, 2.1, 1.05, -0.08, GATE).rotation.z = 1.0;
const HEDGE = new THREE.Group(); HEDGE.position.set(-15.4, 0, -13.1); scene.add(HEDGE); const HEDGEB = new THREE.Group(); HEDGE.add(HEDGEB);
HEDGEB.add(at(rbox(5.0, 4.6, 2.3, { fab: 'grass', c: '#2f7d45', bump: 2.5 }, 0.6), 0, 2.3, 0));
{ const r = rng(77); for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75 + r() * 0.35, 1), M(['#2f8f4a', '#27884a', '#37ab5f'][i % 3], { flatShading: true })); m.position.set(-2.0 + (i % 8) * 0.57, 4.2 + r() * 0.5, (i < 8 ? -0.5 : 0.5)); m.castShadow = true; HEDGEB.add(m); } }
const HEDGE_LEAVES = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.2), M(i % 2 ? '#3fa458' : '#8a6a2a')); m.visible = false; scene.add(m); return m; });
function rustle(t, k) { HEDGEB.rotation.z = sin(t * 34) * 0.025 * k; HEDGEB.position.x = sin(t * 27) * 0.06 * k; HEDGE_LEAVES.forEach((m, i) => { m.visible = k > 0.05; const u = (t * 0.7 + i * 0.13) % 1; m.position.set(-15.4 - 2.5 + i * 0.55, 4.8 - u * 4.5, -11.75 + 0.1 * sin(i)); m.rotation.set(t * 3 + i, i, t * 2); }); }
// ---------- a pine at the edge of the clearing that shakes when the branch snaps ----------
const SWAYP = new THREE.Group(); SWAYP.position.set(-95.0, 0, -14.6); scene.add(SWAYP); cyl(0.6, 4, '#5a3a22', 0, 2, 0, SWAYP, 8); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry((3.4 - i * 0.7) * 1.4, 4.2 * 1.4, 7), M('#1f6b45', { flatShading: true })); m.position.set(0, (3.6 + i * 2.5) * 1.4, 0); m.castShadow = true; SWAYP.add(m); }
const BRANCH = new THREE.Group(); scene.add(BRANCH); BRANCH.add(at(rbox(0.22, 0.22, 2.6, WOOD, 0.06), 0, 0, 0), at(rbox(0.12, 0.12, 0.9, WOOD, 0.04), 0.3, 0, 0.6, 0, 0.7, 0)); BRANCH.visible = false;
// ---------- breath puffs from the nose ----------
const PUFFM = new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(235,240,255,0.7)'); r.addColorStop(1, 'rgba(235,240,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false });
const PUFFS = Array.from({ length: 4 }, () => { const s = new THREE.Sprite(PUFFM.clone()); s.visible = false; scene.add(s); return s; });
// puffs leave the nose every 'per' seconds and drift along dir
function breath(t, per = 0.9, dir = [0, -0.2, 1]) { const n = ST.nose; n.updateWorldMatrix(true, false); const p0 = n.localToWorld(new THREE.Vector3(0, -0.2, 0.7)); const q = new THREE.Vector3(...dir).applyQuaternion(ST.head.getWorldQuaternion(new THREE.Quaternion()));
  PUFFS.forEach((s, i) => { const u = ((t / per) + i / PUFFS.length) % 1; s.visible = true; s.position.copy(p0).addScaledVector(q, u * 1.6); s.scale.setScalar(0.4 + u * 1.4); s.material.opacity = 0.65 * (1 - u); }); }
// ---------- the eyes in the woods (last shot) ----------
const WEYES = new THREE.Group(); scene.add(WEYES); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), ST.eyeM); e.position.set(s * 0.6, 0, 0); e.scale.z = 0.6; WEYES.add(e); } WEYES.visible = false;
// ---------- the dog that snaps at the mailman's heels ----------
function makeDog(o = {}) {
  const fur = { fab: 'fleece', c: o.fur || '#a8672f' }, dark = { fab: 'fleece', c: o.dark || '#6b3d1a' }, BK = '#15151c', muz = { fab: 'fleece', c: o.muzzle || '#e2b27c' };
  const g = new THREE.Group(); scene.add(g); g.visible = false; const LEG = o.leg || 0.95;
  const hip = grp(g, 0, 0.25 + LEG + 0.11, 0); const d = { g, hip, LEG, o };
  hip.add(at(rbox(1.3, 1.15, 2.55, fur, 0.32), 0, 0.12, 0.95)); hip.add(at(rbox(0.95, 0.75, 0.24, muz, 0.1), 0, 0.02, 2.2));
  const nk = grp(hip, 0, 0.55, 2.05); d.nk = nk; const hd = grp(nk, 0, 0.25, 0.1); d.hd = hd;
  hd.add(at(rbox(1.2, 1.08, 1.05, fur, 0.3), 0, 0.42, 0.25)); hd.add(at(rbox(0.66, 0.46, 0.62, muz, 0.16), 0, 0.2, 0.98)); hd.add(at(rbox(0.3, 0.22, 0.16, BK, 0.07), 0, 0.38, 1.3));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), M(BK, { roughness: 0.25 })); e.scale.z = 0.5; e.position.set(s * 0.27, 0.64, 0.8); hd.add(e);
    hd.add(at(rbox(0.3, 0.08, 0.08, BK, 0.03), s * 0.27, 0.82, 0.8, 0, 0, s * 0.35)); }                                        // cross brows
  const jaw = grp(hd, 0, 0.0, 0.72); jaw.add(at(rbox(0.52, 0.14, 0.52, muz, 0.06), 0, -0.02, 0.26)); d.jaw = jaw;
  jaw.add(at(rbox(0.36, 0.08, 0.08, '#ffffff', 0.02), 0, 0.07, 0.48)); d.tongue = at(rbox(0.3, 0.06, 0.3, '#ff7a9a', 0.03), 0, 0.06, 0.28); jaw.add(d.tongue);
  hd.add(at(rbox(0.36, 0.08, 0.08, '#ffffff', 0.02), 0, -0.04, 1.22));
  d.ears = [-1, 1].map(s => { const e = grp(hd, s * 0.6, 0.86, 0.2); e.add(at(rbox(0.22, 0.88, 0.56, dark, 0.1), s * 0.02, -0.4, 0)); e.rotation.z = s * 0.12; return e; });
  d.legs = [[-0.4, 1.85], [0.4, 1.85], [-0.4, 0.05], [0.4, 0.05]].map(([x, z], i) => { const l = grp(hip, x, -0.25, z); const ln = grp(l, 0, 0, 0);
    ln.add(at(rbox(0.42, LEG, 0.42, fur, 0.12), 0, -LEG / 2, 0)); ln.add(at(rbox(0.48, 0.22, 0.58, i < 2 ? muz : dark, 0.08), 0, -LEG, 0.06)); l.userData.ln = ln; return l; });
  d.tail = grp(hip, 0, 0.5, -0.3); d.tail.add(at(rbox(0.22, 0.95, 0.22, dark, 0.08), 0, 0.42, 0)); d.tail.rotation.x = -0.65;
  nk.add(at(rbox(1.0, 0.24, 1.0, '#e03131', 0.1), 0, 0.12, 0.05));
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return d;
}
const _db = new THREE.Box3();
function dogAt(d, x, z, ry, p = {}) {
  const { g, hip, legs } = d, t = p.t ?? _T; g.visible = true; g.scale.setScalar(p.sc ?? 1); g.position.set(x, 0, z); g.rotation.set(0, ry, 0);
  hip.rotation.set(0, 0, 0); hip.position.y = 0.25 + d.LEG + 0.11; legs.forEach(l => l.rotation.set(0, 0, 0));
  d.hd.rotation.set(p.head?.[0] ?? 0, p.head?.[1] ?? 0, 0); d.jaw.rotation.x = 0.55 * (p.jaw ?? 0); d.tongue.visible = (p.jaw ?? 0) > 0.15;
  const f = p.f ?? 14, s = sin(t * f); legs.forEach((l, i) => l.rotation.x = ((i === 0 || i === 3) ? 1 : -1) * s * 0.6); hip.position.y += Math.abs(cos(t * f)) * 0.12;
  d.tail.rotation.z = sin(t * 16) * 0.5; d.ears.forEach((e, i) => { e.rotation.z = (i ? 1 : -1) * (0.12 + Math.abs(sin(t * 9 + i)) * 0.15); });
  g.updateMatrixWorld(true); _db.setFromObject(g, true); g.position.y += (p.gy ?? 0) - _db.min.y; return d; }
const DOG = makeDog({ fur: '#f4f1e8', dark: '#3a2a1c', muzzle: '#ffffff', leg: 0.7 });
// ---------- backpacks, a loose shoelace, leaves on Dash, the ticket ----------
function backpack(c, col, sc = 1) { const g = new THREE.Group(); g.position.set(0, 1.05, -0.5); c.body.add(g); const F = { fab: 'fleece', c: col, bump: 1.4 };
  g.add(at(rbox(1.6 * sc, 1.9 * sc, 0.8 * sc, F, 0.25), 0, 0, -0.42 * sc), at(rbox(1.2 * sc, 0.8 * sc, 0.3 * sc, F, 0.12), 0, -0.4 * sc, -0.92 * sc), at(rbox(0.7 * sc, 0.12, 0.12, '#1b1b22', 0.04), 0, 1.0 * sc, -0.42 * sc));
  for (const s of [-1, 1]) g.add(at(rbox(0.22, 1.9, 0.1, '#1b1b22', 0.04), s * 0.55, 0.0, 0.03));
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
const PACK = backpack(milo, '#e8590c'), MPACK = backpack(mochi, '#ff8fc0', 0.8);
const MLACE = new THREE.Group(); MLACE.position.set(0.35, -0.05, 0.4); milo.lR.ft.add(MLACE); MLACE.add(at(rbox(0.07, 0.05, 1.1, '#ffffff', 0.02), 0, 0, 0.5), at(rbox(0.07, 0.05, 0.8, '#ffffff', 0.02), 0.25, 0, 0.4, 0, -0.5, 0));
const DLEAVES = new THREE.Group(); dash.neck.add(DLEAVES); { const r = rng(9); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.24), M(['#3fa458', '#8a6a2a', '#2f7d45'][i % 3])); const a = r() * 6.28; m.position.set(Math.cos(a) * 0.55, 1.62 + r() * 0.12, Math.sin(a) * 0.5 - 0.1); m.rotation.set(r() - 0.5, r() * 3, r() - 0.5); DLEAVES.add(m); } }
const DLEAVES2 = new THREE.Group(); dash.body.add(DLEAVES2); { const r = rng(10); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.04), M(['#3fa458', '#8a6a2a', '#2f7d45'][i % 3])); m.position.set(-0.8 + r() * 1.6, 0.4 + r() * 1.4, 0.53); m.rotation.z = r() * 3; DLEAVES2.add(m); } }
const TICKET = new THREE.Group(); scene.add(TICKET); { const f = label('TICKET', 1.0, 1.3, { bg: '#fff3c4', fg: '#c81e1e' }); f.position.z = 0.02; TICKET.add(f, at(rbox(1.0, 1.3, 0.03, '#fff3c4', 0.01), 0, 0, 0)); } TICKET.visible = false;
const NDYN = [GATE, HEDGE, SWAYP, BRANCH];
function nreset() { GATE.rotation.y = 0; HEDGEB.rotation.z = 0; HEDGEB.position.x = 0; HEDGE_LEAVES.forEach(m => m.visible = false); SWAYP.rotation.set(0, 0, 0); BRANCH.visible = false; PUFFS.forEach(s => s.visible = false); WEYES.visible = false; DOG.g.visible = false;
  PACK.visible = true; MPACK.visible = false; MLACE.visible = false; DLEAVES.visible = DLEAVES2.visible = false; TICKET.visible = false; ST.root.scale.setScalar(1); }
// Milo's mailbox moves a step east, clear of the gate path where Dash comes out
{ const bb = new THREE.Box3(), c = new THREE.Vector3(), mv = []; scene.traverse(m => { if (!m.isMesh || m.parent !== scene) return; bb.setFromObject(m); if (bb.isEmpty()) return; bb.getCenter(c); if (c.x > -20.4 && c.x < -18.8 && c.z > -12.1 && c.z < -9.7 && bb.max.y < 4.5) mv.push(m); }); mv.forEach(m => { m.position.x += 2.5; m.updateMatrixWorld(true); }); }
// the beam under Milo's porch roof goes up into the roof, so Milo walks under it with room to spare
{ const bb = new THREE.Box3(), mv = []; scene.updateMatrixWorld(true); scene.traverse(m => { if (!m.isMesh) return; bb.setFromObject(m); if (bb.min.x > -30.6 && bb.max.x < -17.4 && bb.min.y > 7.2 && bb.max.y < 7.8 && bb.min.z > -16.6 && bb.max.z < -16.2) mv.push(m); }); mv.forEach(m => { m.position.y += 0.45; m.updateMatrixWorld(true); }); }
