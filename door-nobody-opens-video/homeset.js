// ====================== THE DOOR NOBODY OPENS: Milo's dining room, the hallway, and the same room again behind the plain door ======================
// The whole house sits far from town at x = 800 (farCull hides it from town cameras). Coordinates below are HOUSE-local:
// room A (ours) is centred on 0,0 with its back wall at z = -10, its doorway in the left wall (x = -13.3, z 1.8..6.2);
// the hallway runs from that doorway to x = -33.3, where the plain door sits in the doorway of room B, an exact copy of room A turned half way round.
const OX = 800, HOUSE = new THREE.Group(); HOUSE.position.set(OX, 0, 0); scene.add(HOUSE);
const WALLP = { fab: 'stripes', c: '#eedcb6', c2: '#e4cfa2', n: 1, ratio: 0.5 }, WAINS = { fab: 'planks', c: '#6f9a86', bump: 1.2 }, FLOOR = { fab: 'planks', c: '#a8754a', bump: 1.6 };
const TRIM = { fab: 'planks', c: '#f6f1e4', bump: 1 }, CEIL = '#f3ead8';
const GLASS = new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.08, transparent: true, opacity: 0.22, depthWrite: false });
// what the windows look out on: a painted back garden (day) or the same garden at night
const VIEW = { day: canvasTex(1024, 512, (g, W2, H2) => { const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#5fb2f5'); gr.addColorStop(1, '#d6efff'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2);
    g.fillStyle = '#ffffff'; for (const [x, y, r2] of [[180, 90, 40], [220, 80, 50], [262, 96, 36], [700, 130, 34], [740, 118, 44], [780, 134, 30]]) { g.beginPath(); g.arc(x, y, r2, 0, 7); g.fill(); }
    g.fillStyle = '#2f9d55'; g.beginPath(); g.moveTo(0, 330); for (let x = 0; x <= W2; x += 32) g.lineTo(x, 300 + 18 * Math.sin(x * 0.03)); g.lineTo(W2, H2); g.lineTo(0, H2); g.closePath(); g.fill();
    g.fillStyle = '#45ad4c'; g.fillRect(0, 380, W2, H2 - 380); g.fillStyle = '#f4f1e8'; for (let x = 6; x < W2; x += 34) g.fillRect(x, 350, 16, 70); g.fillRect(0, 368, W2, 10); g.fillRect(0, 398, W2, 10); }),
  night: canvasTex(1024, 512, (g, W2, H2) => { const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#060b1e'); gr.addColorStop(1, '#1b2c58'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2); const r = rng(9);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = 1 + r() * 2.4; g.fillRect(r() * W2, r() * 280, s, s); }
    g.fillStyle = '#0c1a1a'; g.beginPath(); g.moveTo(0, 330); for (let x = 0; x <= W2; x += 32) g.lineTo(x, 300 + 18 * Math.sin(x * 0.03)); g.lineTo(W2, H2); g.lineTo(0, H2); g.closePath(); g.fill();
    g.fillStyle = '#16232a'; g.fillRect(0, 380, W2, H2 - 380); g.fillStyle = '#2a3440'; for (let x = 6; x < W2; x += 34) g.fillRect(x, 350, 16, 70); g.fillRect(0, 368, W2, 10); g.fillRect(0, 398, W2, 10); }) };
const VIEWM = new THREE.MeshBasicMaterial({ map: VIEW.day, fog: false });
const RUGT = canvasTex(512, 384, (g) => { g.fillStyle = '#8f2d3a'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#e7c069'; g.lineWidth = 12; g.strokeRect(16, 16, 480, 352); g.lineWidth = 5; g.strokeRect(40, 40, 432, 304);
  g.fillStyle = '#b8424f'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(110 + i * 98, 92 + j * 100); g.lineTo(140 + i * 98, 122 + j * 100); g.lineTo(110 + i * 98, 152 + j * 100); g.lineTo(80 + i * 98, 122 + j * 100); g.closePath(); g.fill(); }
  g.fillStyle = '#e7c069'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(110 + i * 98, 122 + j * 100, 7, 0, 7); g.fill(); } });
const KEYM = M('#e0b43a', { metalness: 0.75, roughness: 0.28 });
function mkKey(s = 1) { const k = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17 * s, 0.06 * s, 8, 18), KEYM); ring.castShadow = true; k.add(ring);
  k.add(at(rbox(0.09 * s, 0.6 * s, 0.05 * s, KEYM, 0.02), 0, -0.45 * s, 0)); for (const [y, w] of [[-0.62, 0.18], [-0.72, 0.13]]) k.add(at(rbox(w * s, 0.07 * s, 0.05 * s, KEYM, 0.02), 0.08 * s, y * s, 0)); return k; }   // ring at the top, teeth at the bottom
const SEATS = { mom: [6.15, -1.5, -PI / 2], gran: [-4.15, -1.5, PI / 2], mochi: [1, -5.25, 0], milo: [1, 2.25, PI] };
// one dining room, built in its own frame; ry = 0 for ours, PI for the one behind the plain door
function diningRoom(ox, oz, ry, other) {
  const g = new THREE.Group(); g.position.set(ox, 0, oz); g.rotation.y = ry; HOUSE.add(g); const R = { g, ox, oz, ry };
  const bx = (w, h, d, m, x, y, z, ry2 = 0) => box(w, h, d, m, x, y, z, g, ry2);
  for (const [x, z, d] of [[-6.5, -5, 10], [6.5, -5, 10], [-6.5, 6.3, 12.6], [6.5, 6.3, 12.6]]) bx(13, 0.4, d, FLOOR, x, -0.2, z);       // floor in four tiles
  // back wall with three windows
  const BW = -10.3, wseg = (xa, xb, ya, yb) => bx(xb - xa, yb - ya, 0.6, WALLP, (xa + xb) / 2, (ya + yb) / 2, BW); let px = -13.6;
  for (const wx of [-7, 0, 7]) { wseg(px, wx - 1.8, 0, 12); wseg(wx - 1.8, wx + 1.8, 0, 3.4); wseg(wx - 1.8, wx + 1.8, 8.4, 12); px = wx + 1.8;
    for (const s of [-1, 1]) bx(0.45, 5.8, 0.8, TRIM, wx + s * 1.95, 5.9, -10.0); bx(4.4, 0.45, 0.8, TRIM, wx, 8.6, -10.0); bx(4.6, 0.35, 1.2, TRIM, wx, 3.2, -9.85);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(3.5, 5.1, 0.05), GLASS); gl.position.set(wx, 5.9, -10.3); g.add(gl); bx(0.12, 5.0, 0.14, TRIM, wx, 5.9, -10.3); bx(3.4, 0.12, 0.14, TRIM, wx, 5.9, -10.3); }
  wseg(px, 13.6, 0, 12);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(34, 16), VIEWM); view.position.set(0, 6, -14); g.add(view);
  // left wall with the doorway to the hallway, right wall, front wall (hidden while a camera stands in front of the room)
  const LW = -13.3, lseg = (za, zb, ya, yb) => bx(0.6, yb - ya, zb - za, WALLP, LW, (ya + yb) / 2, (za + zb) / 2);
  lseg(-10, 1.8, 0, 12); lseg(6.2, 12.6, 0, 12); lseg(1.8, 6.2, 8.4, 12); bx(0.6, 0.4, 4.4, FLOOR, LW, -0.2, 4);
  for (const sx of [-13.0, -13.6]) { const xo = sx === -13.0 ? 0.15 : -0.15; for (const z of [1.55, 6.45]) bx(0.3, 8.75, 0.5, TRIM, sx + xo, 4.375, z); bx(0.3, 0.5, 5.4, TRIM, sx + xo, 8.6, 4); }
  bx(0.6, 12, 22.6, WALLP, 13.3, 6, 1.3);
  R.front = bx(26, 12, 0.6, WALLP, 0, 6, 12.3);
  const ceil = bx(27.8, 0.6, 23.2, CEIL, 0, 12.3, 1.0); ceil.castShadow = false;
  // wainscot and its rail
  bx(26, 3.2, 0.2, WAINS, 0, 1.6, -9.9); bx(26, 0.25, 0.35, TRIM, 0, 3.25, -9.85);
  for (const [za, zb] of [[-9.8, 1.3], [6.7, 12]]) { bx(0.2, 3.2, zb - za, WAINS, -12.9, 1.6, (za + zb) / 2); bx(0.35, 0.25, zb - za, TRIM, -12.85, 3.25, (za + zb) / 2); }
  bx(0.2, 3.2, 21.8, WAINS, 12.9, 1.6, 1.1); bx(0.35, 0.25, 21.8, TRIM, 12.85, 3.25, 1.1);
  // rug, table, plates, chairs
  const rug = new THREE.Mesh(new THREE.BoxGeometry(14, 0.04, 10.4), [M('#8f2d3a'), M('#8f2d3a'), new THREE.MeshStandardMaterial({ map: RUGT, roughness: 0.95 }), M('#8f2d3a'), M('#8f2d3a'), M('#8f2d3a')]);
  rug.position.set(1, 0.02, -1.5); rug.receiveShadow = true; g.add(rug);
  const TW = { fab: 'planks', c: '#8a5a34', bump: 1.4 };
  bx(7.6, 0.3, 4.8, TW, 1, 2.3, -1.5); for (const dx of [-3.3, 3.3]) for (const dz of [-1.9, 1.9]) bx(0.5, 2.15, 0.5, '#6b4423', 1 + dx, 1.115, -1.5 + dz);
  const plate = (x, z, sp = true) => { const p = new THREE.Group(); p.position.set(x, 2.45, z); g.add(p); cyl(0.78, 0.08, '#fbfaf5', 0, 0.04, 0, p, 28); cyl(0.6, 0.02, '#e9e4d8', 0, 0.085, 0, p, 28).castShadow = false;
    if (sp) { const SP = M('#f2cf6b', { roughness: 0.55 }); for (const [dx, dz, r2] of [[0, 0, 0.42], [0.22, 0.12, 0.3], [-0.2, 0.1, 0.32], [0.05, -0.2, 0.3]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r2, 14, 10), SP); m.scale.y = 0.42; m.position.set(dx, 0.16, dz); m.castShadow = true; p.add(m); }
      const sauce = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), M('#c8321f', { roughness: 0.4 })); sauce.scale.y = 0.4; sauce.position.set(0.02, 0.3, 0.02); p.add(sauce);
      for (const [dx, dz] of [[0.18, -0.05], [-0.14, 0.12]]) { const mb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), M('#6b3420')); mb.position.set(dx, 0.33, dz); p.add(mb); } }
    return p; };
  R.plates = { mom: plate(3.75, -1.5), gran: plate(-1.75, -1.5), mochi: plate(1, -2.95), milo: plate(1, -0.05) };
  { const b = cyl(0.95, 0.5, '#fbfaf5', 1, 2.7, -1.5, g, 28, 0.75); const top = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 10), M('#f2cf6b', { roughness: 0.55 })); top.scale.y = 0.35; top.position.set(1, 2.95, -1.5); g.add(top); }   // the big bowl
  for (const [x, z] of [[3.3, -2.6], [-1.3, -0.4], [-0.3, -3.2], [2.2, 0.3]]) cyl(0.2, 0.55, M('#d6ecff', { roughness: 0.1, transparent: true, opacity: 0.6 }), x, 2.73, z, g, 14);
  const CH = { fab: 'planks', c: '#c98b4f', bump: 1.2 };
  R.chairs = {}; for (const k of ['mom', 'gran', 'mochi', 'milo']) { const [x, z, r2] = SEATS[k], c = new THREE.Group(); c.position.set(x, 0.04, z); c.rotation.y = r2; g.add(c); R.chairs[k] = c;
    c.add(at(rbox(1.8, 0.52, 1.35, CH, 0.08), 0, 0.26, -0.2), at(rbox(1.8, 2.6, 0.22, CH, 0.08), 0, 1.7, -0.92)); c.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); }
  // pendant lamp over the table, Grandma's floor lamp, the clock, the sideboard with its junk drawer and the sewing tin, pictures
  cyl(0.05, 3.2, '#2b2d42', 1, 10.6, -1.5, g, 6).castShadow = false; const shade = cyl(1.5, 1.1, M('#f0b65a', { roughness: 0.6, side: THREE.DoubleSide }), 1, 8.6, -1.5, g, 24, 0.45); shade.castShadow = false;
  R.bulbM = M('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 0.3 }); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), R.bulbM); bl.position.set(1, 8.2, -1.5); g.add(bl);
  R.light = new THREE.PointLight('#ffc98a', 0, 17, 1.1); R.light.position.set(1, 7.6, -1.5); g.add(R.light);
  { const L0 = new THREE.Group(); L0.position.set(10.6, 0, -7.6); g.add(L0); cyl(0.9, 0.2, '#3a3d4d', 0, 0.1, 0, L0, 18); cyl(0.12, 7, '#b08d3a', 0, 3.6, 0, L0, 10);
    R.lampM = M('#3f8f6a', { roughness: 0.8, side: THREE.DoubleSide, emissive: '#ffcf80', emissiveIntensity: 0 }); cyl(1.4, 1.6, R.lampM, 0, 7.6, 0, L0, 8, 0.8).castShadow = false;
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, f = box(0.08, 0.55, 0.08, '#d9a441', Math.cos(a) * 1.38, 6.55, Math.sin(a) * 1.38, L0); f.castShadow = false; } }
  { const ck = new THREE.Group(); ck.position.set(12.95, 8.4, -4); ck.rotation.y = -PI / 2; g.add(ck); const face = canvasTex(256, 256, (c) => { c.fillStyle = '#fffdf2'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.fillStyle = '#1b1b22'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.save(); c.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); c.rotate(a); c.fillRect(-4, -12, 8, i % 3 ? 16 : 26); c.restore(); } });
    const fm = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.16, 32), [M('#8a5a34'), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 }), M('#8a5a34')]); fm.rotation.x = PI / 2; fm.position.z = 0.08; ck.add(fm);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.13, 8, 28), M('#8a5a34')); rim.position.z = 0.12; ck.add(rim); box(0.1, 0.95, 0.05, '#1b1b22', 0, 0.42, 0.2, ck); { const hh = new THREE.Group(); hh.position.z = 0.24; hh.rotation.z = -TAU * 0.27; ck.add(hh); box(0.14, 0.7, 0.05, '#1b1b22', 0, 0.3, 0, hh); } }
  const SB = { fab: 'planks', c: '#7a4a2a', bump: 1.4 }; bx(2.3, 3.2, 5.4, SB, 11.8, 1.6, -4); bx(2.5, 0.22, 5.6, '#5a3a22', 11.75, 3.31, -4);
  for (const [z, y] of [[-5.3, 1.1], [-2.7, 1.1]]) { bx(0.1, 1.6, 2.3, '#8a5a34', 10.62, y, z); rb(0.2, 0.2, 0.2, KEYM, 10.5, y, z + 0.8, g, 0.08); }
  R.drawer = new THREE.Group(); R.drawer.position.set(10.62, 2.5, -4); g.add(R.drawer);                                             // slides out along -x
  { const d = R.drawer, DW = '#8a5a34'; box(0.1, 0.85, 5.2, DW, 0, 0, 0, d); rb(0.18, 0.18, 0.7, KEYM, -0.12, 0.02, 0, d, 0.06);
    box(2.0, 0.08, 4.8, '#c9a06a', 1.05, -0.36, 0, d); for (const s of [-1, 1]) box(2.0, 0.6, 0.08, '#c9a06a', 1.05, -0.06, s * 2.38, d); box(0.08, 0.6, 4.8, '#c9a06a', 2.06, -0.06, 0, d);
    const r = rng(14); for (let i = 0; i < 4; i++) { const b = cyl(0.1, 0.55, ['#2b2d42', '#e03131'][i % 2], 0.5 + r() * 1.0, -0.22, -2.1 + i * 0.25, d, 10); b.rotation.z = PI / 2; }                   // batteries
    for (const [x, z, c] of [[1.5, -1.6, '#ff8a1f'], [0.7, 1.9, '#2a74f0'], [1.7, 1.6, '#2f9d55']]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 16), M(c)); t.rotation.x = PI / 2; t.position.set(x, -0.3, z); d.add(t); }   // rubber bands
    const pen = cyl(0.06, 1.2, '#2a74f0', 0.5, -0.27, 1.3, d, 8); pen.rotation.set(PI / 2, 0, 0.5);
    R.keyIn = new THREE.Group(); R.keyIn.position.set(1.1, -0.32, 0); d.add(R.keyIn); { const k = mkKey(1.1); k.rotation.set(-PI / 2, 0, -0.5); k.position.set(0.05, 0.07, 0.15); R.keyIn.add(k);
      const tag = label('DO NOT', 0.95, 0.55, { bg: '#fffdf2', fg: '#1b1b22' }); tag.rotation.set(-PI / 2, 0, -PI / 2); tag.position.set(-0.35, 0.018, -0.55); R.keyIn.add(tag); box(0.5, 0.02, 0.96, '#fffdf2', -0.35, 0.005, -0.55, R.keyIn).castShadow = false;
      const TAPE = new THREE.MeshStandardMaterial({ color: '#f4f0dc', transparent: true, opacity: 0.6, roughness: 0.3 }); R.tape = [0.15, -0.35].map((rz) => { const t = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 1.2), TAPE); t.position.set(0.1, 0.145, 0.15); t.rotation.y = rz + 0.4; R.keyIn.add(t); return t; }); }
    R.menu = new THREE.Group(); R.menu.position.set(0.25, -0.15, 0); d.add(R.menu);                                                  // hinged along its long edge near the drawer front
    { const mt = canvasTex(256, 384, (c) => { c.fillStyle = '#d62f2f'; c.fillRect(0, 0, 256, 384); c.fillStyle = '#fffdf2'; c.fillRect(14, 14, 228, 356); c.fillStyle = '#d62f2f'; c.font = '900 64px Cap, sans-serif'; c.textAlign = 'center'; c.fillText('PIZZA', 128, 96);
        c.fillStyle = '#f2cf6b'; c.beginPath(); c.moveTo(128, 130); c.lineTo(200, 300); c.lineTo(56, 300); c.closePath(); c.fill(); c.fillStyle = '#c8321f'; for (const [x, y] of [[110, 220], [150, 250], [128, 180], [100, 270], [160, 285]]) { c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); } c.fillStyle = '#1b1b22'; c.font = '700 26px Cap, sans-serif'; c.fillText('555-0142', 128, 345); });
      const pm = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.03, 2.3), [M('#fffdf2'), M('#fffdf2'), new THREE.MeshStandardMaterial({ map: mt, roughness: 0.7 }), M('#f2efe6'), M('#fffdf2'), M('#fffdf2')]); pm.material[2].map.rotation = -PI / 2; pm.material[2].map.center.set(0.5, 0.5);
      pm.position.set(0.82, 0, 0); pm.castShadow = true; R.menu.add(pm); } }
  { const tin = new THREE.Group(); tin.position.set(11.6, 3.42, -2.25); g.add(tin); R.tin = tin; const TM = M('#2a74f0', { metalness: 0.4, roughness: 0.35 }); cyl(0.75, 0.5, TM, 0, 0.25, 0, tin, 28);
    const inside = cyl(0.68, 0.02, '#f1e4c8', 0, 0.42, 0, tin, 28); inside.castShadow = false; const r = rng(3); for (let i = 0; i < 9; i++) { const b = cyl(0.1, 0.05, ['#ff5d8f', '#ffd43b', '#ffffff', '#2f9d55'][i % 4], (r() - 0.5) * 0.9, 0.46, (r() - 0.5) * 0.9, tin, 10); }
    for (const [x, z, c] of [[-0.25, 0.15, '#c81e1e'], [0.25, -0.2, '#2a74f0']]) { cyl(0.16, 0.36, c, x, 0.58, z, tin, 12); cyl(0.2, 0.05, '#e9d8a6', x, 0.41, z, tin, 12); cyl(0.2, 0.05, '#e9d8a6', x, 0.77, z, tin, 12); }
    cyl(0.8, 0.12, TM, -0.1, 0.06, -1.7, tin, 28); }
  for (const [x, y, w, h, c] of [[-11.0, 6.6, 1.8, 2.4, '#ffd9a0'], [-3.5, 6.2, 1.8, 2.2, '#a8d8ea'], [3.5, 6.2, 1.8, 2.2, '#f7b7c8'], [11.0, 9.6, 2.0, 1.8, '#c9e4a8']]) { bx(w + 0.4, h + 0.4, 0.2, '#5a3a22', x, y, -9.88); bx(w, h, 0.1, c, x, y, -9.75); }
  return R;
}
const RA = diningRoom(0, 0, 0, false), RB = diningRoom(-46.6, 8, PI, true);
// HOUSE-local <-> world
function toW(R, x, z) { const c = Math.cos(R.ry), s = Math.sin(R.ry); return [OX + R.ox + x * c + z * s, R.oz - x * s + z * c]; }
const HW = (x, z) => [OX + x, z];

// ---------- the hallway (x -33..-13.6, z 0.5..7.5) ----------
{ const H = HOUSE, bx = (w, h, d, m, x, y, z) => box(w, h, d, m, x, y, z, H);
  for (const xa of [-33.1, -23.3]) bx(9.8, 0.4, 7.6, FLOOR, xa + 4.9, -0.2, 4);
  const runner = new THREE.Mesh(new THREE.BoxGeometry(15, 0.04, 2.8), M('#3f5f8a', { roughness: 0.95 })); runner.position.set(-21.2, 0.02, 4); runner.receiveShadow = true; H.add(runner);
  for (const z of [0.2, 7.8]) bx(19.9, 11.9, 0.6, WALLP, -23.3, 5.95, z);
  for (const [xa, xb, z] of [[-33.25, -20.9, 0.6], [-16.1, -13.65, 0.6], [-33.25, -13.65, 7.4]]) { bx(xb - xa, 3.2, 0.2, WAINS, (xa + xb) / 2, 1.6, z); bx(xb - xa, 0.25, 0.35, TRIM, (xa + xb) / 2, 3.25, z < 4 ? 0.65 : 7.35); }
  const c = bx(20.6, 0.6, 8.8, CEIL, -23.3, 12.2, 4); c.castShadow = false;
  // coat hooks with coats (z = 7.3 wall face), Mom's key ring on its own hook
  bx(7.6, 0.5, 0.25, '#5a3a22', -18.2, 7.75, 7.37); for (let i = 0; i < 3; i++) rb(0.2, 0.2, 0.5, KEYM, -20.8 + i * 2.6, 7.75, 7.0, H, 0.08);
  for (const [x, col, h] of [[-20.8, '#2bb5a6', 3.8], [-18.2, '#ffd43b', 3.4], [-15.6, '#ff8a1f', 2.8]]) { const C = { fab: 'fleece', c: col }; rb(1.4, h - 0.4, 0.55, C, x, 7.0 - (h - 0.4) / 2, 6.85, H, 0.22); rb(1.7, 0.55, 0.6, C, x, 7.05, 6.85, H, 0.22);
    for (const sx of [-1, 1]) rb(0.42, h - 0.9, 0.46, C, x + sx * 0.95, 7.0 - (h - 0.9) / 2, 6.78, H, 0.18); rb(1.0, 0.7, 0.45, C, x, 7.45, 7.0, H, 0.2); }
  bx(1.4, 1.6, 0.18, '#5a3a22', -24.2, 4.6, 7.38); bx(1.1, 1.3, 0.1, '#fffdf2', -24.2, 4.6, 7.3); rb(0.16, 0.16, 0.4, KEYM, -24.2, 4.8, 7.1, H, 0.06);
  // the bathroom door on the other wall
  { bx(3.6, 7.6, 0.3, { fab: 'planks', c: '#a8d8ea', bump: 1.2 }, -18.5, 3.8, 0.65); for (const s of [-1, 1]) bx(0.4, 8.0, 0.5, TRIM, -18.5 + s * 2.0, 4.0, 0.7); bx(4.4, 0.4, 0.5, TRIM, -18.5, 8.0, 0.7);
    rb(0.26, 0.26, 0.3, KEYM, -17.1, 3.6, 0.9, H, 0.1); const s = fitLabel('BATHROOM', 2.6, 0.7, { bg: '#2a74f0', fg: '#ffffff', border: '#ffffff' }); s.position.set(-18.5, 5.9, 0.82); H.add(s); }
  for (const [x, y, w, h, col] of [[-27.5, 6.2, 1.8, 2.3, '#f7b7c8'], [-24, 6.6, 1.5, 1.5, '#a8d8ea']]) { bx(w + 0.3, h + 0.3, 0.16, '#5a3a22', x, y, 0.58); bx(w, h, 0.08, col, x, y, 0.68); }
  // a little lamp table near our end
  bx(1.6, 0.18, 1.2, '#5a3a22', -15.6, 3.0, 1.35); for (const dx of [-0.6, 0.6]) bx(0.16, 2.9, 0.16, '#5a3a22', -15.6 + dx, 1.45, 1.35); }
const HALL_SPILL = new THREE.PointLight('#ffb870', 0, 24, 1.2); HALL_SPILL.position.set(-15.5, 6, 4); HOUSE.add(HALL_SPILL);
// ---------- the plain door, in room B's doorway (B-local: hinge at x = -13.3, z = 6.15; the door swings into room B) ----------
const PDOOR = new THREE.Group(); PDOOR.position.set(-13.3, 0, 6.15); RB.g.add(PDOOR);
{ const D = { fab: 'planks', c: '#d8d2c4', bump: 0.9 }; box(0.3, 8.2, 4.2, D, 0, 4.15, -2.15, PDOOR);
  rb(0.3, 0.3, 0.3, KEYM, -0.28, 4.0, -3.75, PDOOR, 0.12); rb(0.06, 0.9, 0.42, KEYM, -0.18, 3.6, -3.75, PDOOR, 0.03); const kh = box(0.04, 0.22, 0.09, '#1b1b22', -0.215, 3.45, -3.75, PDOOR); kh.castShadow = false; }
const PKEY = mkKey(1); PKEY.rotation.set(0, 0, PI / 2); PKEY.position.set(-0.55, 3.45, -3.75); PDOOR.add(PKEY);                         // the key in the lock (teeth inside)
const GCOAT = new THREE.Group(); PDOOR.add(GCOAT); GCOAT.add(at(rbox(0.5, 3.4, 1.4, { fab: 'fleece', c: '#b06ad9' }, 0.2), -0.6, 2.4, -3.75), at(rbox(0.45, 0.5, 1.0, { fab: 'fleece', c: '#b06ad9' }, 0.18), -0.5, 4.0, -3.75));   // Grandma's coat on the handle
const UNDER = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 4.1), new THREE.MeshBasicMaterial({ color: '#ffcf80', transparent: true, opacity: 0.85, fog: false })); UNDER.rotation.x = -PI / 2; UNDER.position.set(OX - 32.62, 0.03, 4); scene.add(UNDER);   // warm light under the door
const BSPILL = new THREE.PointLight('#ffc98a', 0, 18, 1.2); BSPILL.position.set(-36, 6, 4); HOUSE.add(BSPILL);
// feather duster for Mom (in her right fist)
const DUSTER = new THREE.Group(); DUSTER.position.set(0, -0.85, 0.0); mom.aR.el.add(DUSTER); cyl(0.08, 1.4, '#5a3a22', 0, -0.6, 0, DUSTER, 8);
for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, f = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), M(['#ff6f91', '#ffd43b', '#b06ad9'][i % 3], { roughness: 1 })); f.scale.set(0.6, 1.4, 0.6); f.position.set(Math.cos(a) * 0.25, -1.55, Math.sin(a) * 0.25); DUSTER.add(f); }
// Mom's key ring on the hall hook
const KRING = new THREE.Group(); KRING.position.set(OX - 24.2, 4.56, 7.02); scene.add(KRING); { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 8, 20), KEYM); KRING.add(ring); for (const [a, s] of [[-0.5, 0.9], [0.1, 1], [0.6, 0.85]]) { const k = mkKey(s); k.position.set(Math.sin(a) * 0.3, -0.32 - 0.25, 0.02); k.rotation.z = a; KRING.add(k); } }
// moods for the house
MOODS.home = { ...MOODS.day, hs: '#fff1dc', hg: '#7a6450', hi: 2.2, sc: '#fff0d8', si: 1.6, ex: 1.04 }; CLOUDCOL.home = CLOUDCOL.day;
MOODS.dinner = { ...MOODS.inside, hs: '#ffe2bd', hg: '#5a4636', hi: 1.15, sc: '#ffd9ae', si: 0.55, ex: 1.08 }; CLOUDCOL.dinner = CLOUDCOL.inside;
MOODS.halldark = { ...MOODS.inside, hs: '#8496c8', hg: '#262b3a', hi: 1.0, sc: '#8fa6e0', si: 0.2, ex: 1.05 }; CLOUDCOL.halldark = CLOUDCOL.inside;
function hm(name) { md(name); const night = name !== 'home'; VIEWM.map = night ? VIEW.night : VIEW.day; VIEWM.needsUpdate = true;
  for (const R of [RA, RB]) { R.light.intensity = night ? 46 : 0; R.bulbM.emissiveIntensity = night ? 2.2 : 0.3; R.lampM.emissiveIntensity = night ? 0.5 : 0; }
  HALL_SPILL.intensity = name === 'halldark' ? 30 : 0; }
DYNP.push(PDOOR, RA.drawer, RB.drawer, KRING, RA.front, RB.front, RA.chairs.milo, GCOAT); [mom, gran].forEach(registerColliders);
