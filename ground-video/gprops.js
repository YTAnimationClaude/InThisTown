// ====================== NOBODY TOUCHES THE GROUND: a town on stilts, rooftops and rope bridges (around x = 1000) ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const wp = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld); };
const METAL = M('#aab2c0', { metalness: 0.75, roughness: 0.3 }), ROPEM = M('#d9b77a', { roughness: 0.9 }), KNITP = { fab: 'knit', c: '#ff6f91' };
const GX = 1000, DY = 20;
// thin dynamic lines (rope, fishing line)
const wires = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8), i < 2 ? ROPEM : M('#2b2d42', { roughness: 0.6 })); m.castShadow = i < 2; m.visible = false; scene.add(m); return m; });
function wire(i, a, b, r = 0.03) { const m = wires[i], d = new THREE.Vector3().subVectors(b, a), len = d.length(); m.visible = true; m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(r, len, r); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }

// ---------- the ground: a meadow of short grass, taller grass further out, flowers, mushrooms ----------
{ const t = canvasTex(1024, 1024, (g) => { g.fillStyle = '#3fa548'; g.fillRect(0, 0, 1024, 1024); const r = rng(31);
    for (let i = 0; i < 280; i++) { const x = r() * 1024, y = r() * 1024, s = 30 + r() * 110; const gr = g.createRadialGradient(x, y, 2, x, y, s); const c = r() > 0.5 ? '110,210,90' : '25,110,50'; gr.addColorStop(0, `rgba(${c},0.4)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
    for (let i = 0; i < 26000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(200,255,160,0.16)' : 'rgba(0,50,10,0.16)'; g.fillRect(r() * 1024, r() * 1024, 2, 4); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 10); const m = new THREE.Mesh(new THREE.PlaneGeometry(700, 500), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.rotation.x = -PI / 2; m.position.set(GX, 0, -60); m.receiveShadow = true; scene.add(m); }
const LAWN = { x0: GX - 24, x1: GX + 36, z0: -18, z1: 16 }, inLawn = (x, z) => x > LAWN.x0 && x < LAWN.x1 && z > LAWN.z0 && z < LAWN.z1;
const tufts2 = new THREE.InstancedMesh(new THREE.ConeGeometry(0.2, 1.2, 4), M('#46b852', { roughness: 0.9 }), 4200); tufts2.receiveShadow = true; scene.add(tufts2);
{ const r = rng(17), m = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let n = 0; while (n < 4200) { const x = GX - 62 + r() * 128, z = -52 + r() * 88, s = 0.4 + r() * 0.75; if (inLawn(x, z)) continue; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5));
    m.compose(new THREE.Vector3(x, 0.55 * s, z), q, new THREE.Vector3(s, s, s)); tufts2.setMatrixAt(n, m); col.setHSL(0.3 + r() * 0.07, 0.55, 0.28 + r() * 0.2); tufts2.setColorAt(n, col); n++; } }
const tufts3 = new THREE.InstancedMesh(new THREE.ConeGeometry(0.1, 0.34, 4), M('#58c95e', { roughness: 0.9 }), 26000); tufts3.receiveShadow = true; scene.add(tufts3);     // short lawn grass: never taller than a shoe
{ const r = rng(23), m = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); for (let n = 0; n < 26000; n++) { const x = LAWN.x0 + r() * (LAWN.x1 - LAWN.x0), z = LAWN.z0 + r() * (LAWN.z1 - LAWN.z0), s = 0.55 + r() * 0.45; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5));
    m.compose(new THREE.Vector3(x, 0.16 * s, z), q, new THREE.Vector3(s, s, s)); tufts3.setMatrixAt(n, m); col.setHSL(0.3 + r() * 0.07, 0.55, 0.3 + r() * 0.2); tufts3.setColorAt(n, col); } }
for (const [x, z, w, c] of [[GX - 6, 9, 5, ['#ff5d8f', '#ffffff', '#ffd43b']], [GX + 18, 6, 4, ['#b39dff', '#ffffff']], [GX + 2, -15, 6, ['#ffd43b', '#ff8a1f']], [GX - 18, -2, 5, ['#ffffff', '#ff5d8f']], [GX + 24, -12, 4, ['#ff8a1f', '#ffd43b']], [GX + 28, 8, 5, ['#ff5d8f', '#b39dff']], [GX - 14, 12, 6, ['#ffffff', '#ffd43b']], [GX + 7, 12, 5, ['#b39dff', '#ff5d8f']]]) flowers(x, z, w, c);
for (const [x, z, s] of [[GX - 5.5, -11, 1], [GX + 21.6, 3.5, 0.8], [GX - 12, 5, 1.1], [GX + 25, -5, 0.9]]) { cyl(0.22 * s, 0.9 * s, '#f4f1e8', x, 0.45 * s, z, scene, 10); const c = new THREE.Mesh(new THREE.SphereGeometry(0.7 * s, 16, 10, 0, TAU, 0, PI / 2), M('#e03131', { roughness: 0.5 })); c.position.set(x, 0.85 * s, z); c.castShadow = true; scene.add(c); }
for (const [x, z, s] of [[GX - 62, -44, 3.2], [GX + 66, -40, 3.3], [GX + 70, -8, 3.0], [GX - 66, -6, 3.1], [GX - 30, -72, 3.4], [GX + 30, -74, 3.6], [GX, -78, 3.0]]) tree(x, z, s);
{ const r = rng(61); for (let i = 0; i < 64; i++) pine(GX - 140 + i * 4.4 + r() * 2, -84 - r() * 30, 1.5 + r() * 1.1, r() > 0.5 ? '#1f6b45' : '#236f4c'); for (let i = 0; i < 16; i++) { pine(GX - 78 - r() * 40, -70 + i * 8 + r() * 3, 1.4 + r(), '#1f6b45'); pine(GX + 78 + r() * 40, -70 + i * 8 + r() * 3, 1.4 + r(), '#236f4c'); } }

// ---------- decks on stilts, huts, the bridge ----------
const PLK = { fab: 'planks', c: '#a8743f', bump: 1.8 };
function deck(cx, cz, w, d, y = DY) { box(w, 0.5, d, PLK, cx, y - 0.25, cz); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(0.45, y - 0.5, DARKWOOD, cx + sx * (w / 2 - 0.9), (y - 0.5) / 2, cz + sz * (d / 2 - 0.9), scene, 10);
  for (const sx of [-1, 1]) { const b = box(0.25, 0.25, Math.hypot(d - 1.8, 8), DARKWOOD, cx + sx * (w / 2 - 0.9), y - 6, cz); b.rotation.x = Math.atan2(8, d - 1.8) * sx; } }
function hut(cx, cz, wall, roof, doorC, name, y = DY, w = 9, h = 7, d = 6) { box(w, h, d, { fab: 'planks', c: wall, bump: 1.5 }, cx, y + h / 2, cz); box(w + 1.2, 0.5, d + 1.2, { fab: 'roof', c: roof, bump: 2.2 }, cx, y + h + 0.25, cz);
  box(2.6, 5, 0.25, { fab: 'planks', c: doorC, bump: 1.2 }, cx - 1.6, y + 2.5, cz + d / 2 + 0.1); rb(0.26, 0.26, 0.26, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), cx - 0.7, y + 2.5, cz + d / 2 + 0.3, scene, 0.1);
  box(2.6, 2.4, 0.2, WHITE, cx + 2.2, y + 4, cz + d / 2 + 0.06); box(2.1, 1.9, 0.14, WIN, cx + 2.2, y + 4, cz + d / 2 + 0.14);
  if (name) { const s = sign(name, 2.2, 0.9); s.position.set(cx - 1.6, y + 5.9, cz + d / 2 + 0.16); scene.add(s); } }
const BR = { x0: GX - 6, x1: GX + 11, z: -6, w: 4.4 }, PITCH = (BR.x1 - BR.x0) / 11;
deck(GX - 14, -7.5, 16, 13); hut(GX - 16, -10.5, '#f6e7c8', '#3f66b8', '#ff8a1f', 'MILO');
deck(GX + 18.5, -7.5, 15, 13); hut(GX + 21, -10.5, '#d9c2ef', '#7443e0', '#ffd43b', 'GRANDMA');
for (let i = 0; i < 11; i++) if (i < 7 || i > 9) box(PITCH - 0.2, 0.22, BR.w, PLK, BR.x0 + (i + 0.5) * PITCH, DY - 0.11, BR.z);
const GAP = { x0: BR.x0 + 7 * PITCH, x1: BR.x0 + 10 * PITCH }; GAP.x = (GAP.x0 + GAP.x1) / 2;                 // three planks are missing
const CABLES = [BR.z - BR.w / 2 + 0.1, BR.z + BR.w / 2 - 0.1].map(z => { const c = cyl(0.1, BR.x1 - BR.x0, ROPEM, (BR.x0 + BR.x1) / 2, DY - 0.34, z, scene, 8); c.rotation.z = PI / 2; return c; });
{ const zb = BR.z - BR.w / 2 + 0.12; for (const x of [BR.x0 + 0.3, BR.x0 + 4.4, BR.x0 + 8.4, BR.x1 - 0.3]) cyl(0.1, 2.5, DARKWOOD, x, DY + 1.25, zb, scene, 8); for (const y of [DY + 2.4, DY + 1.25]) { const c = cyl(0.06, BR.x1 - BR.x0, ROPEM, (BR.x0 + BR.x1) / 2, y, zb, scene, 8); c.rotation.z = PI / 2; }
  const s = sign('MIND\nTHE GAP', 2.6, 1.5); s.position.set(GAP.x0 - 2.6, DY + 1.85, zb + 0.2); scene.add(s); }
// the hoist over the gap: two posts, a beam, a pulley wheel. The rope drops at DROP.
const DROP = { x: GAP.x, z: -6.6 }, PULY = DY + 4.3, WHX = DROP.x - 0.38;
{ const zb = BR.z - BR.w / 2 + 0.5; for (const x of [GAP.x0 - 0.5, GAP.x1 + 0.5]) cyl(0.16, 5.5, DARKWOOD, x, DY + 2.75, zb, scene, 10); box(GAP.x1 - GAP.x0 + 1.6, 0.3, 0.3, DARKWOOD, GAP.x, DY + 5.5, zb); box(0.26, 0.26, 1.7, DARKWOOD, WHX, DY + 5.36, zb + 0.75);
  box(0.12, 0.72, 0.12, '#5b6478', WHX, DY + 4.87, DROP.z - 0.2); const w = cyl(0.38, 0.22, METAL, WHX, PULY, DROP.z, scene, 20); w.rotation.x = PI / 2; }
// outer railings; bunting strung between the two houses
for (const x of [GX - 21.7, GX + 25.7]) { for (const z of [-13.6, -9.5, -5.4, -1.4]) cyl(0.1, 2.5, DARKWOOD, x, DY + 1.25, z, scene, 8); for (const y of [DY + 2.4, DY + 1.25]) { const c = cyl(0.06, 12.4, ROPEM, x, y, -7.5, scene, 8); c.rotation.x = PI / 2; } }
{ const x0 = GX - 11.4, x1 = GX + 16.4, y = DY + 7.9, z = -7.2; const c = cyl(0.04, x1 - x0, ROPEM, (x0 + x1) / 2, y, z, scene, 6); c.rotation.z = PI / 2; for (let i = 0; i < 17; i++) { const f = box(0.9, 0.9, 0.04, ['#ff5d8f', '#ffd43b', '#3fa7e0', '#5fc253', '#b06ad9'][i % 5], x0 + (i + 0.5) * (x1 - x0) / 17, y - 0.52, z); f.rotation.z = PI / 4; f.scale.y = 0.8; f.castShadow = false; } }
// Grandma's ladder: hangs from her deck and stops halfway down
{ const g = new THREE.Group(); g.position.set(GX + 12.2, DY - 0.2, -0.72); scene.add(g); for (const s of [-1, 1]) g.add(at(rbox(0.2, 10.5, 0.2, WOOD, 0.05), s * 0.6, -5.2, 0)); for (let i = 0; i < 8; i++) g.add(at(rbox(1.2, 0.12, 0.12, WOOD, 0.04), 0, -0.9 - i * 1.25, 0));
  const s = sign('END OF\nLADDER', 2.3, 1.3); s.position.set(0, -11.4, 0); g.add(s); }
// her rocking chair (the seat is high: her feet dangle)
const GCH = { x: GX + 15.6, z: -4.6 }; box(2.7, 0.3, 1.45, '#8a4a2a', GCH.x, DY + 1.75, GCH.z - 0.845); box(2.7, 3.6, 0.3, '#8a4a2a', GCH.x, DY + 3.4, GCH.z - 1.72); for (const sx of [-1, 1]) { box(0.25, 1.6, 0.25, DARKWOOD, GCH.x + sx * 1.2, DY + 0.9, GCH.z - 1.2); box(0.25, 1.6, 0.25, DARKWOOD, GCH.x + sx * 1.2, DY + 0.9, GCH.z - 0.3); box(0.3, 0.2, 3.4, DARKWOOD, GCH.x + sx * 1.2, DY + 0.1, GCH.z - 0.2); }
// far-off neighbours
const FAR = [[GX - 44, -34, 24, '#9fc5e8', '#4a5568'], [GX - 18, -52, 28, '#e9d8a6', '#5b4a8a'], [GX + 12, -58, 22, '#bfe3b4', '#2f7d4f'], [GX + 42, -38, 26, '#f2a7b5', '#c2185b'], [GX + 62, -60, 30, '#f6e7c8', '#7a4a3a'], [GX - 66, -62, 30, '#d9c2ef', '#7443e0']];
for (const [x, z, y, wall, roof] of FAR) { box(13, 0.5, 11, PLK, x, y - 0.25, z); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(0.45, y - 0.5, DARKWOOD, x + sx * 5.4, (y - 0.5) / 2, z + sz * 4.4, scene, 8); box(8, 6.5, 6, { fab: 'planks', c: wall, bump: 1.5 }, x, y + 3.25, z - 1); box(9.2, 0.5, 7.2, { fab: 'roof', c: roof, bump: 2.2 }, x, y + 6.75, z - 1); box(2.2, 2, 0.2, WIN, x + 1.6, y + 3.8, z + 2.06); }
// ---------- the zip line ----------
const ZA = new THREE.Vector3(GX - 40, DY + 15.5, 4.4), ZB = new THREE.Vector3(GX + 37, DY + 3.6, 4.4);
const ZIP = new THREE.Group(); scene.add(ZIP); { const d = new THREE.Vector3().subVectors(ZB, ZA), c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, d.length(), 8), M('#8d93a8', { metalness: 0.6, roughness: 0.4 })); c.position.copy(ZA).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); ZIP.add(c); }
for (const p of [ZA, ZB]) { cyl(0.4, p.y + 1.2, DARKWOOD, p.x, (p.y + 1.2) / 2, p.z - 0.7, scene, 10); box(0.3, 0.3, 1.5, DARKWOOD, p.x, p.y + 0.35, p.z - 0.1); }
const zipAt = (u) => new THREE.Vector3().lerpVectors(ZA, ZB, u), ZIPDY = 3.73;                                // cable height above the mailman's body centre
// ---------- Mister Pell's suspenders, Grandma's endless scarf ----------
const SUSP = new THREE.Group(); t1.body.add(SUSP); for (const s of [-1, 1]) { SUSP.add(at(rbox(0.24, 1.96, 0.06, '#d81b1b', 0.02), s * 0.55, 1.0, 0.535), at(rbox(0.24, 1.96, 0.06, '#d81b1b', 0.02), s * 0.55, 1.0, -0.535), at(rbox(0.3, 0.18, 0.1, '#ffd43b', 0.03), s * 0.55, 0.12, 0.56)); }
const SCX = GCH.x - 1.75, SCW = 0.7;
const SCARF = new THREE.Group(); scene.add(SCARF); { box(SCW, 0.08, 2.9, KNITP, SCX, DY + 0.04, -2.4, SCARF); box(SCW, DY - 0.2, 0.08, KNITP, SCX, DY / 2 - 0.06, -0.92, SCARF); for (let i = 0; i < 7; i++) box(SCW + 0.02, 0.5, 0.1, '#ffd43b', SCX, DY - 1.5 - i * 2.6, -0.92, SCARF);
  box(SCW, 0.08, 5, KNITP, SCX, 0.1, 1.6, SCARF); box(9, 0.08, SCW, KNITP, SCX - 4.5, 0.1, 4.45, SCARF); box(SCW, 0.08, 4, KNITP, SCX - 9, 0.1, 6.1, SCARF); }
const GKNIT = new THREE.Group(); gran.body.add(GKNIT); GKNIT.add(at(rbox(1.5, 0.1, SCW, KNITP, 0.04), -1.05, 0.57, 1.0), at(rbox(0.1, 2.72, SCW, KNITP, 0.04), -1.75, -0.76, 1.0));
function mkShoe() { const g = new THREE.Group(); g.add(at(rbox(1.0, 0.36, 1.14, '#8a5a2b', 0.12), 0, 0.28, 0), at(rbox(1.03, 0.1, 1.17, '#22242e', 0.04), 0, 0.05, 0), at(rbox(0.86, 0.3, 0.5, '#6b4423', 0.1), 0, 0.5, -0.3)); return g; }
const GSHOE = mkShoe(); GSHOE.position.set(0, -1.5, 0.15); GSHOE.rotation.x = 1.3; gran.aR.el.add(GSHOE);
const OLDSHOE = mkShoe(); scene.add(OLDSHOE); { for (const [x, z] of [[-0.3, 0.2], [0.25, -0.1], [0, 0.45]]) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), M('#3fb650')); l.position.set(x, 0.62, z); OLDSHOE.add(l); } }
const BIRD = new THREE.Group(); OLDSHOE.add(BIRD); { const B = M('#3fa7e0', { roughness: 0.6 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), B); b.position.y = 0.2; const h = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), B); h.position.set(0, 0.56, 0.12); const k = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8), M('#ffb020')); k.rotation.x = PI / 2; k.position.set(0, 0.55, 0.38); BIRD.add(b, h, k);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: '#15151c' })); e.position.set(s * 0.1, 0.62, 0.3); BIRD.add(e); } }
// ---------- Captain Bun ----------
function mkBun() { const g = new THREE.Group(), C = { fab: 'fleece', c: '#f3e2c0', bump: 2 }; g.add(at(rbox(1.0, 1.2, 0.8, C, 0.3), 0, 0.6, 0), at(rbox(1.0, 0.9, 0.85, C, 0.3), 0, 1.6, 0), at(rbox(0.5, 0.36, 0.3, '#fffdf2', 0.12), 0, 1.42, 0.38), at(rbox(0.14, 0.1, 0.1, '#ff8fa3', 0.04), 0, 1.56, 0.52));
  for (const s of [-1, 1]) { g.add(at(rbox(0.28, 1.05, 0.18, C, 0.08), s * 0.28, 2.5, -0.05, 0, 0, -s * 0.12), at(rbox(0.14, 0.75, 0.04, '#ff9ec4', 0.02), s * 0.28, 2.5, 0.05, 0, 0, -s * 0.12), at(rbox(0.3, 0.6, 0.3, C, 0.12), s * 0.62, 0.8, 0.1, 0, 0, s * 0.3), at(rbox(0.36, 0.26, 0.5, C, 0.1), s * 0.3, 0.13, 0.3));
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), M('#15151c', { roughness: 0.2 })); e.position.set(s * 0.24, 1.72, 0.43); g.add(e); }
  g.add(at(rbox(1.04, 0.22, 0.88, '#1f3f8f', 0.06), 0, 2.02, 0), at(rbox(0.7, 0.3, 0.6, '#1f3f8f', 0.1), 0, 2.2, -0.05), at(rbox(0.2, 0.2, 0.06, '#ffd43b', 0.03), 0, 2.2, 0.26), at(rbox(1.06, 0.2, 0.9, '#e03131', 0.06), 0, 1.16, 0)); return g; }
const BUN = mkBun(); scene.add(BUN); const BUNP = { x: DROP.x + 1.45, z: -5.1 };
const BELT = new THREE.Group(); mochi.body.add(BELT); BELT.add(at(rbox(2.04, 0.34, 1.12, '#ffe14d', 0.08), 0, 0.62, 0), at(rbox(0.44, 0.44, 0.3, '#ffe14d', 0.14), 0, 0.62, -0.66));
// things the kids hold
const FROD = new THREE.Group(); FROD.position.set(0, -0.9, 0.1); FROD.rotation.x = -0.75; dash.aR.el.add(FROD); FROD.add(at(rbox(0.1, 4.6, 0.1, '#6b4423', 0.04), 0, -2.0, 0), at(rbox(0.3, 0.4, 0.3, '#2b2d42', 0.08), 0, -0.4, 0.2));
const JROPE = new THREE.Group(); JROPE.position.set(0, -0.95, 0); zara.aR.el.add(JROPE); { const c = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 8, 20), M('#8a5cf0')); c.position.set(0, -0.9, 0); JROPE.add(c); for (const s of [-1, 1]) JROPE.add(at(rbox(0.2, 0.6, 0.2, '#ffd43b', 0.06), s * 0.2, -0.3, 0)); }
const LACES = new THREE.Group(); LACES.position.set(0, -0.95, 0); milo.aR.el.add(LACES); for (const s of [-1, 1]) LACES.add(at(rbox(0.12, 1.7, 0.12, '#ffffff', 0.04), s * 0.2, -0.8, 0, 0, 0, s * 0.16));
const COIL = new THREE.Group(); COIL.position.set(0, -0.95, 0); mail.aR.el.add(COIL); for (const r of [0.6, 0.48]) { const c = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 8, 24), M('#8d93a8', { metalness: 0.6, roughness: 0.4 })); c.position.set(0, -0.72, r === 0.6 ? 0.06 : -0.06); c.rotation.y = PI / 2; COIL.add(c); }
const SUSPH = new THREE.Group(); SUSPH.position.set(0, -0.95, 0); t1.aR.el.add(SUSPH); for (const s of [-1, 1]) SUSPH.add(at(rbox(0.06, 1.9, 0.26, '#d81b1b', 0.02), 0, -0.9, s * 0.22, s * 0.1, 0, 0), at(rbox(0.1, 0.2, 0.32, '#ffd43b', 0.03), 0, -1.85, s * 0.31));
[mail, gran, milo, zara, dash, mom, mochi, painter, t1, t2, k1, k2].forEach(registerColliders);
// --- attached after the colliders are registered: things that are gripped, worn or squashed by design ---
const MZIP = new THREE.Group(); mail.body.add(MZIP); MZIP.add(at(rbox(4.5, 0.16, 0.16, METAL, 0.06), 0, 3.69, 0.68), at(rbox(0.12, 0.7, 0.12, '#5b6478', 0.04), 0, 4.04, 0.68)); { const w = cyl(0.3, 0.2, METAL, 0, 4.6, 0.68, MZIP, 16); w.rotation.z = PI / 2; }
const NEEDLES = [1, -1].map(s => { const n = new THREE.Group(); n.position.set(-s * 0.2, -1.0, 0.2); n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-s * 0.8, -0.5, 0.18).normalize()); n.add(at(rbox(0.07, 1.25, 0.07, '#d7dbe6', 0.03), 0, 0.625, 0), at(rbox(0.16, 0.1, 0.16, '#ff6f91', 0.04), 0, 1.25, 0)); (s > 0 ? gran.aR : gran.aL).el.add(n); return n; });   // held by the end: from the fist outwards
// Captain Bun dangling by the ears from Mochi's left hand; HOLD.rotation.x is set each frame so he always hangs straight down
const HOLD = new THREE.Group(); HOLD.position.set(0, -1.02, 0); mochi.aL.el.add(HOLD); const BUNH = mkBun(); BUNH.scale.setScalar(0.9); BUNH.position.set(0, -2.5, 0); HOLD.add(BUNH);
// bare feet: recolour the shoe and add toes that can wiggle
function mkBare(c, skin) { return [c.lR.ft, c.lL.ft].map(ft => { const ms = ft.children.filter(m => m.isMesh); ms.forEach(m => { m.material = m.material.clone(); m.userData.c0 = '#' + m.material.color.getHexString(); }); const toes = new THREE.Group(); ft.add(toes); for (let i = 0; i < 4; i++) toes.add(at(rbox(0.21, 0.24, 0.3, skin, 0.08), -0.36 + i * 0.24, -0.16, 0.74)); toes.visible = false; return { ms, toes, skin }; }); }
const BARE = { gran: mkBare(gran, '#f4d3b5'), mochi: mkBare(mochi, SKIN[3]) };
function bare(who, i, on, wig = 0) { const f = BARE[who][i]; f.ms.forEach(m => m.material.color.set(on ? f.skin : m.userData.c0)); f.toes.visible = on; f.toes.children.forEach((t, k) => { t.rotation.x = -0.5 * Math.max(0, sin(wig * 14 + k * 1.1 + i * 2)) * (wig ? 1 : 0); }); }
const MSHOES = [0, 1].map(() => { const g = new THREE.Group(); g.add(at(rbox(1.0, 0.36, 1.14, '#ffffff', 0.12), 0, 0.28, 0), at(rbox(1.03, 0.1, 1.17, '#ffb3c7', 0.04), 0, 0.05, 0)); scene.add(g); return g; });
// stilts for a kid who walks by on them
const STILTS = [k1.lR.ft, k1.lL.ft].map(ft => { const p = at(rbox(0.3, 14, 0.3, WOOD, 0.06), 0, -7.3, 0.08); ft.add(p); return p; });
// ---------- the long rope: fishing line, jump rope, shoelaces, zip line, suspenders, scarf (from the bottom up) ----------
const ROPE6 = [['#ffe14d', 0.05, 3.0], ['#8a5cf0', 0.09, 3.0], ['#ffffff', 0.06, 1.5], ['#8d93a8', 0.07, 7.3], ['#d81b1b', 0.13, 3.0], ['#ff6f91', 0.2, 200]], ONLYSCARF = [['#ff6f91', 0.2, 200]];
const RP = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10).translate(0, 0.5, 0), M('#ffffff', { roughness: 0.8 })); m.material = m.material.clone(); m.castShadow = true; scene.add(m); return m; });
const KN = Array.from({ length: 6 }, () => { const k = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), M('#d9b77a', { roughness: 0.9 })); scene.add(k); return k; });
const HOOK = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 16, 4.2), M('#d9a441', { metalness: 0.8, roughness: 0.3 })); scene.add(HOOK);
let rpN = 0, knN = 0, RTH = 1;
// draws a rope made of `cfg` pieces along the polyline pts, starting with its lower end at pts[0]; thin > 0 stretches piece #4 (the suspenders) thin
function ropeLine(pts, cfg = ROPE6, thin = 0) { let s = 0, ci = 0, cs = 0; const Y = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], d = new THREE.Vector3().subVectors(pts[i + 1], a), L = d.length(); if (L < 1e-4) continue; d.normalize(); let u = 0;
    while (u < L - 1e-4 && ci < cfg.length) { const left = cs + cfg[ci][2] - s, step = Math.min(left, L - u); const m = RP[rpN++]; if (!m) return; m.visible = true; m.material.color.set(cfg[ci][0]); const r = cfg[ci][1] * RTH * (ci === 4 && cfg === ROPE6 ? 1 - 0.55 * thin : 1);
      m.position.copy(a).addScaledVector(d, u); m.quaternion.setFromUnitVectors(Y, d); m.scale.set(r, step, r); u += step; s += step;
      if (left <= step + 1e-4) { cs += cfg[ci][2]; ci++; if (ci < cfg.length && KN[knN]) { const k = KN[knN++]; k.visible = true; k.position.copy(a).addScaledVector(d, u); } } } } }
const wheelPts = () => [new THREE.Vector3(DROP.x, PULY, DROP.z), new THREE.Vector3(DROP.x - 0.11, PULY + 0.27, DROP.z), new THREE.Vector3(WHX, PULY + 0.38, DROP.z), new THREE.Vector3(WHX - 0.27, PULY + 0.27, DROP.z)];
const hookAt = (p, s = 1) => { HOOK.visible = true; HOOK.scale.setScalar(s); HOOK.position.set(p.x, p.y - 0.2 * s, p.z); };
// ---------- moods ----------
MOODS.sky = { ...MOODS.day, far: 430 }; MOODS.morn = { ...MOODS.dawn, far: 430 }; CLOUDCOL.sky = CLOUDCOL.day; CLOUDCOL.morn = CLOUDCOL.dawn;
const DYNP = [OLDSHOE, SCARF];
const NOCOL = [...wires, ...RP, ...KN, HOOK, BUN, ZIP, CABLES[1], tufts2, tufts3, ...MSHOES];   // her shoes pop off her feet when she lands
function greset() { for (const o of [BUN, HOLD, BELT, FROD, JROPE, LACES, COIL, SUSPH, GSHOE, OLDSHOE, MZIP, HOOK, ...wires, ...RP, ...KN, GKNIT, ...NEEDLES, ...MSHOES, ...STILTS]) o.visible = false; rpN = 0; knN = 0; RTH = 1; HOOK.scale.setScalar(1); HOOK.rotation.set(0, 0, 0); for (const o of [JROPE, LACES, COIL, SUSPH]) o.rotation.set(0, 0, 0);
  SUSP.visible = true; SCARF.visible = true; ZIP.visible = true; bare('gran', 0, true); bare('gran', 1, false); bare('mochi', 0, false); bare('mochi', 1, false); BIRD.position.set(0, 0.1, -0.25); BIRD.rotation.set(0, 0, 0); HOLD.quaternion.identity(); BUN.rotation.set(0, 0, 0); BUN.scale.setScalar(0.9); FROD.rotation.x = -0.45; }
