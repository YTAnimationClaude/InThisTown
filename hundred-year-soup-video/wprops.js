// ====================== EAT YOUR WORDS: the kitchen, the oven, the letter crackers and cookies, Mochi's drawing ======================
// ---------- a blocky 5x7 alphabet: every cracker and cookie is one letter, baked from small rounded blocks ----------
const FONT5 = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'], D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'], H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'], J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'], L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'], N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'], R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'], T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'], V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'], X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'], Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  "'": ['00110', '00110', '00100', '01000', '00000', '00000', '00000'], ',': ['00000', '00000', '00000', '00000', '00110', '00110', '01100'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'], '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
};
const glyph = (ch) => { const g = FONT5[ch], out = []; if (!g) return out; g.forEach((row, y) => [...row].forEach((v, x) => { if (v === '1') out.push([x - 2, 3 - y]); })); return out; };
const PIXG = new RoundedBoxGeometry(1, 1, 1, 2, 0.2);
const KINDS = {
  cracker: { mat: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 }), cols: ['#8f897b', '#7d786c', '#9b9587', '#837d70', '#6f6a5f'], jit: 0.35 },
  cookie: { mat: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, emissive: '#7a3a00', emissiveIntensity: 0.22 }), cols: ['#eab05a', '#e2a24a', '#f2be6a', '#dc9a42', '#f5c878'], jit: 0.12 },
};
// a set of letters: places[i] = { p: centre (on the surface), r: reading direction, n: surface normal } for the i-th character (spaces get a place too)
const _lm = new THREE.Matrix4(), _lu = new THREE.Vector3(), _lq = new THREE.Vector3(), _ls = new THREE.Vector3(), _zero = new THREE.Matrix4().makeScale(0, 0, 0);
function letterSet(text, places, o = {}) { const K = KINDS[o.kind || 'cracker'], pitch = o.pitch || 0.085, thick = o.thick || 0.11, r = rng(o.seed || 7);
  const cells = [...text].map(glyph), n = cells.reduce((a, c) => a + c.length, 0);
  const mesh = new THREE.InstancedMesh(PIXG, K.mat, Math.max(1, n)); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  const base = [], idx = []; let k = 0; const col = new THREE.Color();
  cells.forEach((cs, i) => { const a = k; const P = places[i]; if (!P) { idx.push([a, a]); return; } _lu.crossVectors(P.n, P.r);
    for (const [cx, cy] of cs) { const h = thick * (1 + (r() - 0.5) * K.jit), s = pitch * (1.04 + (r() - 0.5) * K.jit * 0.2);
      _lq.copy(P.p).addScaledVector(P.r, cx * pitch).addScaledVector(_lu, cy * pitch).addScaledVector(P.n, h / 2);
      const m = new THREE.Matrix4().makeBasis(_ls.copy(P.r).multiplyScalar(s), P.n.clone().multiplyScalar(h), _lu.clone().multiplyScalar(-s)); m.setPosition(_lq);
      base.push(m); mesh.setMatrixAt(k, m); mesh.setColorAt(k, col.set(K.cols[Math.floor(r() * K.cols.length)])); k++; }
    idx.push([a, k]); });
  mesh.count = k; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return { mesh, base, idx, text, places, key: '' }; }
// show only the letters for which f(i) is true (cheap: rewrites the matrices only when the set changes)
function lettersShow(L, f) { let key = ''; for (let i = 0; i < L.idx.length; i++) key += f(i) ? '1' : '0'; if (key === L.key) return; L.key = key;
  L.idx.forEach(([a, b], i) => { const on = key[i] === '1'; for (let j = a; j < b; j++) L.mesh.setMatrixAt(j, on ? L.base[j] : _zero); }); L.mesh.instanceMatrix.needsUpdate = true; }
// letters laid flat in rows on a tray (local coordinates of `parent`): rows read along +x, the tops of the letters point to -z
function trayLetters(rows, parent, o = {}) { const pitch = o.pitch || 0.085, adv = pitch * 6.6, lh = pitch * 9.6, text = rows.join(''), places = [];
  rows.forEach((row, ri) => { const x0 = -(row.length - 1) * adv / 2; [...row].forEach((ch, ci) => places.push(ch === ' ' ? null : { p: new THREE.Vector3(x0 + ci * adv, o.y || 0.07, (ri - (rows.length - 1) / 2) * lh), r: new THREE.Vector3(1, 0, 0), n: new THREE.Vector3(0, 1, 0) })); });
  const L = letterSet(text, places, o); parent.add(L.mesh); return L; }
// ---------- baking trays ----------
const TRAYM = M('#c3c7d1', { metalness: 0.65, roughness: 0.32 }), GOLDTRAYM = M('#d9b45a', { metalness: 0.7, roughness: 0.3 });
function bakeTray(w, d, m = TRAYM) { const g = new THREE.Group(); box(w, 0.06, d, m, 0, 0.03, 0, g); for (const s of [-1, 1]) { box(w + 0.12, 0.16, 0.06, m, 0, 0.08, s * (d / 2 + 0.03), g); box(0.06, 0.16, d, m, s * (w / 2 + 0.03), 0.08, 0, g); } return g; }
// the opening example: what a grown-up said on the sidewalk, baked; Milo's fourteen crackers (and the apostrophe); Grandma's cookies; Pell's one small cookie
const TRAY0 = bakeTray(2.35, 2.2); scene.add(TRAY0); const T0L = trayLetters(['YOU', 'SMELL'], TRAY0, { pitch: 0.064, seed: 3 });
const TRAYM1 = bakeTray(2.35, 2.2); scene.add(TRAYM1); const MEAN = trayLetters(["YOU'RE", 'SUCH A', 'BABY'], TRAYM1, { pitch: 0.054, seed: 11 });
const TRAYK = bakeTray(2.35, 2.2, GOLDTRAYM); scene.add(TRAYK); const KIND = trayLetters(['WHAT A', 'LOVELY', 'DRAWING'], TRAYK, { pitch: 0.047, seed: 5, kind: 'cookie' });
const TINY = new THREE.Group(); scene.add(TINY); { const c = cookie(0.24, [], 0.08); c.rotation.x = -PI / 2; TINY.add(c); }
CDYN.push(TRAY0, TRAYM1, TRAYK, TINY);
// one letter held in a fist: an upright letter facing the fist's front (rebuilt when the letter changes)
function heldLetter(kind, pitch = 0.085) { const L = letterSet('W', [{ p: new THREE.Vector3(0, 0, 0), r: new THREE.Vector3(1, 0, 0), n: new THREE.Vector3(0, 0, 1) }], { kind, pitch, seed: 2 }); L.mesh.count = 0; L.kind = kind; L.pitch = pitch; L.ch = ''; return L; }
function setHeld(L, ch) { if (L.ch === ch) return; L.ch = ch; const cs = glyph(ch), K = KINDS[L.kind], r = rng(ch.charCodeAt(0)), col = new THREE.Color();
  cs.forEach(([cx, cy], k) => { const h = 0.11 * (1 + (r() - 0.5) * K.jit), s = L.pitch * 1.04; const m = new THREE.Matrix4().makeScale(s, s, h); m.setPosition(cx * L.pitch, cy * L.pitch, 0); L.mesh.setMatrixAt(k, m); L.mesh.setColorAt(k, col.set(K.cols[Math.floor(r() * K.cols.length)])); });
  L.mesh.count = cs.length; L.mesh.instanceMatrix.needsUpdate = true; if (L.mesh.instanceColor) L.mesh.instanceColor.needsUpdate = true; }

// ====================== THE KITCHEN (x 688..712, z 140..160; the back wall with the window at z = 140, the oven in the back right corner) ======================
const KX = 700, KZ = 150, KB = 140, KF = 160, KTOP = 3.3, OVX = 710.45, OVF = 143.0;
{ const wallp = { fab: 'stripes', c: '#d7f0df', c2: '#c6e8d2', n: 2, ratio: 0.5 }, cab = { fab: 'planks', c: '#ffb38a', bump: 1.0 },
    tile = canvasTex(256, 256, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ffc9a8'; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } });
  const ft = canvasTex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#3f8fd6' : '#f4f1e8'; g.fillRect(i * 64, j * 64, 64, 64); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(3, 3);
  const fm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.55 }); for (const z of [145, 155]) { const m = new THREE.Mesh(new THREE.BoxGeometry(25, 0.4, 10), fm); m.position.set(KX, -0.2, z); m.receiveShadow = true; scene.add(m); }
  const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.6, wallp, (xa + xb) / 2, (ya + yb) / 2, KB - 0.3);
  seg(687.4, 701, 0, 13.4); seg(707, 712.6, 0, 13.4); seg(701, 707, 0, 3.9); seg(701, 707, 8.5, 13.4);
  box(0.6, 13.4, 21, wallp, 687.7, 6.7, KZ); box(0.6, 13.4, 21, wallp, 712.3, 6.7, KZ); box(25.2, 13.4, 0.6, wallp, KX, 6.7, KF + 0.3);
  const c = box(25.2, 0.4, 21, '#fffdf2', KX, 13.6, KZ); c.castShadow = false;
  const tm = new THREE.MeshStandardMaterial({ map: tile, roughness: 0.3 }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(5, 1.2);
  for (const [xa, xb] of [[691.5, 701], [707, 708.5]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, 4.2, 0.1), tm); m.position.set((xa + xb) / 2, 5.4, KB + 0.05); scene.add(m); m.receiveShadow = true; }
  // the window: an open frame with a cross bar (the garden outside shows through), little curtains
  for (const x of [700.8, 707.2]) box(0.5, 5.1, 0.9, WHITE, x, 6.2, KB - 0.1); for (const y of [3.85, 8.55]) box(6.9, 0.45, 1.0, WHITE, 704, y, KB - 0.1);
  for (const s of [-1, 1]) rb(1.3, 2.2, 0.2, { fab: 'stripes', c: '#ff8a5c', c2: '#ffffff', n: 4 }, 704 + s * 2.7, 7.3, KB + 0.35, scene, 0.08);
  // the back counter (with the sink under the window), cupboards above, the fridge in the left corner
  box(17.0, 3.0, 2.4, cab, 700.0, 1.6, KB + 1.2); box(17.2, 0.3, 2.6, '#f4f4f4', 700.0, KTOP - 0.15, KB + 1.3); box(17.0, 0.3, 2.3, '#3a3d4d', 700.0, 0.15, KB + 1.2);
  for (let x = 692.7; x < 708; x += 2.4) { box(2.1, 2.3, 0.08, M('#000000', { transparent: true, opacity: 0.08 }), x, 1.6, KB + 2.43).castShadow = false; rb(0.5, 0.12, 0.12, '#d7dbe6', x, 2.4, KB + 2.5, scene, 0.04); }
  box(3.4, 0.1, 1.6, '#8d93a8', 704, KTOP + 0.02, KB + 1.2); cyl(0.12, 1.2, '#b9bcc6', 702.9, KTOP + 0.6, KB + 0.4, scene, 8); box(0.2, 0.2, 0.9, '#b9bcc6', 702.9, KTOP + 1.2, KB + 0.8);
  for (const [xa, xb] of [[691.5, 700.4], [707.6, 711.9]]) { box(xb - xa, 3.0, 1.6, cab, (xa + xb) / 2, 10.6, KB + 0.8); for (let x = xa + 1.1; x < xb - 0.5; x += 2.2) box(1.9, 2.6, 0.06, M('#000000', { transparent: true, opacity: 0.07 }), x, 10.6, KB + 1.63).castShadow = false; }
  box(3.2, 8.6, 3.0, M('#f4f4f4', { roughness: 0.35 }), 689.8, 4.3, KB + 1.6); box(0.14, 2.2, 0.14, '#b9bcc6', 691.0, 6.4, KB + 3.15); box(0.14, 1.8, 0.14, '#b9bcc6', 691.0, 3.2, KB + 3.15); box(3.1, 0.06, 0.06, '#d7dbe6', 689.8, 5.0, KB + 3.12);
  for (const [x, y, c] of [[688.8, 7.6, '#e03131'], [689.6, 3.2, '#2f9d55'], [690.4, 2.4, '#ffd43b']]) cyl(0.16, 0.08, c, x, y, KB + 3.14, scene, 14).rotation.x = PI / 2;
  // the front wall: the door to the hall, coat hooks with Mom's coat, the clock
  box(4.2, 7.6, 0.3, { fab: 'planks', c: '#3f8fd6', bump: 1.2 }, 693.5, 3.8, KF - 0.15); for (const s of [-1, 1]) box(0.4, 8.0, 0.5, WHITE, 693.5 + s * 2.3, 4.0, KF - 0.2); box(5.0, 0.4, 0.5, WHITE, 693.5, 8.0, KF - 0.2); rb(0.3, 0.3, 0.3, '#ffd43b', 695.0, 3.8, KF - 0.4, scene, 0.1);
  box(4.2, 0.3, 0.3, DARKWOOD, 701, 7.2, KF - 0.15); for (let i = 0; i < 4; i++) box(0.12, 0.12, 0.5, '#2b2d42', 699.6 + i * 0.95, 7.0, KF - 0.4); rb(1.6, 2.8, 0.5, { fab: 'fleece', c: '#2bb5a6' }, 699.6, 5.6, KF - 0.5, scene, 0.2);
  // the table, four chairs
  box(7.2, 0.3, 4.8, { fab: 'planks', c: '#f3ead6', bump: 0.8 }, KX, KTOP - 0.15, KZ); for (const [dx, dz] of [[-3.2, -2.0], [3.2, -2.0], [-3.2, 2.0], [3.2, 2.0]]) box(0.35, KTOP - 0.3, 0.35, '#8a5a34', KX + dx, (KTOP - 0.3) / 2, KZ + dz);
  const chair = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(2.2, 0.25, 2.1, '#8a5a34', 0, 1.78, 0, g); for (const [dx, dz] of [[-0.9, -0.85], [0.9, -0.85], [-0.9, 0.85], [0.9, 0.85]]) box(0.25, 1.7, 0.25, '#6b4226', dx, 0.85, dz, g);
    box(2.2, 2.6, 0.25, '#8a5a34', 0, 3.2, -0.95, g); return g; };
  chair(KX, 145.85, 0); chair(KX - 5.35, KZ - 0.6, PI / 2); chair(KX + 5.35, KZ - 0.6, -PI / 2);
  // the right-hand counter, along the wall from the oven: this is where the long tray runs
  box(2.6, 3.0, 9.45, cab, 710.7, 1.6, 147.85); box(2.8, 0.3, 9.6, '#f4f4f4', 710.6, KTOP - 0.15, 147.9); box(2.5, 0.3, 9.4, '#3a3d4d', 710.75, 0.15, 147.85);
  for (let z = 144.3; z < 152; z += 2.4) { box(0.08, 2.3, 2.1, M('#000000', { transparent: true, opacity: 0.08 }), 709.36, 1.6, z).castShadow = false; rb(0.12, 0.12, 0.5, '#d7dbe6', 709.3, 2.4, z, scene, 0.04); }
  // the garden outside the window, and the hedge and the houses beyond it
  box(80, 0.3, 50, TX.grass, KX, -0.3, KB - 26); for (let x = KX - 30; x <= KX + 30; x += 0.7) box(0.42, 1.9, 0.1, '#f4f1e8', x, 0.95, KB - 14); box(60, 0.16, 0.12, WHITE, KX, 1.5, KB - 14.1);
  for (const [x, z, s] of [[KX + 8, KB - 22, 1.3], [KX - 6, KB - 26, 1.4], [KX + 22, KB - 30, 1.5]]) tree(x, z, s); bush(KX + 3, KB - 12, 1.1); bush(KX - 9, KB - 12.5, 1.0);
  box(40, 8, 3, { fab: 'planks', c: '#e9d8a6', bump: 1.5 }, KX + 6, 4, KB - 40);
}
// a wooden step in the garden under the window
box(2.6, 0.95, 1.6, WOOD, 705.6, 0.33, 137.7);
// the kitchen clock (its hands spin through the long evening)
const CLK = new THREE.Group(); CLK.position.set(709, 9.6, KF - 0.1); scene.add(CLK);
cyl(1.0, 0.2, '#fffdf2', 0, 0, 0, CLK, 32).rotation.x = PI / 2; { const r = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.1, 8, 32), M('#e85d75')); CLK.add(r); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; box(0.08, 0.2, 0.05, '#2b2d42', Math.sin(a) * 0.8, Math.cos(a) * 0.8, -0.12, CLK).rotation.z = -a; } }
const HHAND = new THREE.Group(), MHAND = new THREE.Group(); HHAND.position.z = -0.14; MHAND.position.z = -0.17; CLK.add(HHAND, MHAND); box(0.1, 0.5, 0.04, '#2b2d42', 0, 0.22, 0, HHAND); box(0.07, 0.75, 0.04, '#e03131', 0, 0.34, 0, MHAND);
function clockAt(hours) { MHAND.rotation.z = (hours % 1) * TAU; HHAND.rotation.z = (hours / 12) * TAU; }        // the clock faces -z (into the room): positive z-rotation turns it clockwise as seen from the room
const kLight = new THREE.PointLight('#ffe2b8', 0, 50, 1.3); kLight.position.set(KX, 11.5, KZ); scene.add(kLight);
// the pedal bin by the fridge
const BIN = new THREE.Group(); BIN.position.set(692.6, 0, 145.2); BIN.rotation.y = PI / 2; scene.add(BIN);
{ const bm = M('#8d93a8', { metalness: 0.55, roughness: 0.35 }); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.62, 2.2, 32, 1, true), bm); w.material.side = THREE.DoubleSide; w.position.y = 1.1; w.castShadow = true; BIN.add(w);
  cyl(0.62, 0.06, bm, 0, 0.03, 0, BIN, 32); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.05, 8, 32), bm); rim.rotation.x = PI / 2; rim.position.y = 2.2; BIN.add(rim);
  const lid = cyl(0.76, 0.08, M('#e03131', { roughness: 0.4 }), 0, 0, 0, new THREE.Group(), 32); const lg = new THREE.Group(); lg.position.set(0, 2.24, -0.72); lg.rotation.x = -1.95; lid.position.set(0, 0, 0.76); lg.add(lid); BIN.add(lg);
  box(0.5, 0.1, 0.3, '#2b2d42', 0, 0.12, 0.72, BIN); }

// ---------- the oven: a tall cream-and-pink oven in the back right corner; its door is hinged on the left and the trays slide out level with the counter ----------
const OVEN = new THREE.Group(); OVEN.position.set(OVX, 0, OVF); scene.add(OVEN);
const ENAM = M('#fff1d6', { roughness: 0.35 }), PINK = M('#e85d75', { roughness: 0.4 }), CAV = M('#2b1d18', { roughness: 0.9 });
const OVGLOW = M('#4a2f26', { emissive: '#ff7a1a', emissiveIntensity: 0, roughness: 0.25 });
{ box(3.1, KTOP - 0.02, 2.9, ENAM, 0, (KTOP - 0.02) / 2, -1.45, OVEN); box(3.1, 8.9 - 6.0, 2.9, ENAM, 0, 6.0 + (8.9 - 6.0) / 2, -1.45, OVEN);
  for (const s of [-1, 1]) box(0.3, 6.0 - KTOP + 0.04, 2.9, ENAM, s * 1.4, (KTOP + 6.0) / 2, -1.45, OVEN);
  box(2.5, 2.7, 0.2, OVGLOW, 0, (KTOP + 6.0) / 2, -2.8, OVEN); box(2.5, 0.08, 2.5, CAV, 0, KTOP - 0.03, -1.4, OVEN); box(2.5, 0.08, 2.5, CAV, 0, 5.96, -1.4, OVEN);
  for (const s of [-1, 1]) box(0.05, 2.6, 2.5, CAV, s * 1.22, (KTOP + 6.0) / 2, -1.4, OVEN);
  box(3.16, 0.3, 0.1, PINK, 0, 8.75, 0.02, OVEN); box(3.16, 0.3, 0.1, PINK, 0, 0.3, 0.02, OVEN);
  // the control panel: a dark strip with the round ding lamp on the left and three small dials on the right; a warming drawer below it
  box(2.9, 0.9, 0.08, '#3a3d4d', 0, 7.75, 0.04, OVEN); for (const x of [0.1, 0.6, 1.1]) { const d = cyl(0.17, 0.12, '#d7dbe6', x, 7.75, 0.12, OVEN, 18); d.rotation.x = PI / 2; box(0.04, 0.14, 0.03, '#2b2d42', x, 7.8, 0.19, OVEN); }
  box(2.6, 0.06, 0.05, PINK, 0, 6.35, 0.03, OVEN); box(1.6, 0.12, 0.14, '#b9bcc6', 0, 6.9, 0.1, OVEN); }
const DLAMP = M('#ffe066', { emissive: '#ffcc00', emissiveIntensity: 0, roughness: 0.3 }); { const l = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), DLAMP); l.scale.z = 0.6; l.position.set(-0.85, 7.75, 0.12); l.scale.setScalar(0.75); OVEN.add(l); }
const BELL = new THREE.Group(); BELL.position.set(0, 8.9, -0.9); OVEN.add(BELL); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 12, 0, TAU, 0, PI / 2), M('#d9a441', { metalness: 0.8, roughness: 0.25 })); BELL.add(b); cyl(0.08, 0.2, '#d9a441', 0, 0.5, 0, BELL, 10); }
// the door is hinged on the right: open, it lies back against the wall over the counter, out of the way of the trays
const OVDOOR = new THREE.Group(); OVDOOR.position.set(1.25, 0, 0.1); OVEN.add(OVDOOR);
{ box(2.5, 2.74, 0.16, ENAM, -1.25, (KTOP + 6.0) / 2, 0, OVDOOR); const gl = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.4, 0.04), OVGLOW); gl.position.set(-1.25, (KTOP + 6.0) / 2 + 0.1, 0.07); OVDOOR.add(gl);
  box(1.9, 0.12, 0.05, PINK, -1.25, (KTOP + 6.0) / 2 + 0.88, 0.09, OVDOOR); box(1.9, 0.12, 0.05, PINK, -1.25, (KTOP + 6.0) / 2 - 0.68, 0.09, OVDOOR);
  box(0.14, 1.6, 0.14, '#b9bcc6', -2.25, (KTOP + 6.0) / 2, 0.3, OVDOOR); for (const dy of [-0.65, 0.65]) box(0.14, 0.14, 0.22, '#b9bcc6', -2.25, (KTOP + 6.0) / 2 + dy, 0.17, OVDOOR); }
const ovLight = new THREE.PointLight('#ff9a50', 0, 9, 1.6); ovLight.position.set(OVX, 4.6, OVF - 1.2); scene.add(ovLight);
const OVIN = new THREE.Vector3(OVX, KTOP + 0.02, OVF - 1.4);                       // where a tray sits inside the oven
// the oven state: open 0..1 (door angle), glow 0..1, ding 0..1 (the lamp and the bell shake)
function oven(open = 0, glow = 0, ding = 0) { OVDOOR.rotation.y = 1.52 * smooth(open); OVGLOW.emissiveIntensity = 1.6 * glow; ovLight.intensity = 14 * glow; DLAMP.emissiveIntensity = 2.6 * ding; BELL.rotation.z = 0.25 * ding * Math.sin(_T * 60); }
// the DING! that pops out over the oven (a comic burst that always faces the camera)
const DINGS = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(512, 320, (g) => { g.translate(256, 160); g.fillStyle = '#ffd43b'; g.strokeStyle = '#1b1b22'; g.lineWidth = 12; g.beginPath();
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 120 : 160; g.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 0.92); } g.closePath(); g.fill(); g.stroke();
  g.font = '900 118px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = '#1b1b22'; g.strokeText('DING!', 0, 8); g.fillStyle = '#e03131'; g.fillText('DING!', 0, 8); }), depthTest: false }));
DINGS.renderOrder = 10; scene.add(DINGS);
function ding(k, x = OVX, y = 10.6, z = OVF + 0.8, s = 3.2) { DINGS.visible = k > 0.001; const e = k < 0.25 ? easeOut(k / 0.25) * 1.15 : 1.15 - 0.15 * smooth((k - 0.25) / 0.2); DINGS.position.set(x, y, z); DINGS.scale.set(s * e, s * 0.62 * e, 1); DINGS.material.opacity = k > 0.85 ? (1 - k) / 0.15 : 1; DINGS.material.transparent = true; }

// ---------- the long tray: a ribbon of baking paper that slides out of the oven, along the counter, off the end and across the floor ----------
const STRIP_PTS = [[OVX, KTOP + 0.03, OVF - 1.2], [OVX, KTOP + 0.03, 152.25], [OVX, KTOP - 0.25, 152.85], [OVX, 2.4, 153.2], [OVX, 1.1, 153.45], [OVX, 0.35, 153.9], [OVX, 0.04, 154.7],
  [OVX, 0.04, 156.6], [OVX - 0.8, 0.04, 157.45], [691.8, 0.04, 157.45], [690.9, 0.04, 156.6], [690.9, 0.04, 146.5]];
const STRIP_CURVE = new THREE.CatmullRomCurve3(STRIP_PTS.map(p => new THREE.Vector3(...p)), false, 'centripetal', 0.2);
const STRIP_LEN = STRIP_CURVE.getLength(), STRIP_N = 900;
const SFR = STRIP_CURVE.computeFrenetFrames(STRIP_N, false);
// point, reading direction (along the path) and the paper's normal at arc length s
function stripAt(s) { const u = Math.min(1, Math.max(0, s / STRIP_LEN)); const p = STRIP_CURVE.getPointAt(u), t = STRIP_CURVE.getTangentAt(u).normalize();
  let side = new THREE.Vector3(0, 1, 0).cross(t); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize();
  // the paper lies flat on a surface; where it hangs down it stays across the path with its face to the room (+z)
  const n = t.clone().cross(side).multiplyScalar(-1).normalize(); if (n.y < 0) n.multiplyScalar(-1); return { p, t, side, n }; }
const PAPER = (() => { const segs = 600, W2 = 1.15, pos = [], idx = [], uv = []; for (let i = 0; i <= segs; i++) { const s = i / segs * STRIP_LEN, f = stripAt(s);
    for (const k of [-1, 1]) { const q = f.p.clone().addScaledVector(f.side, k * W2 / 2).addScaledVector(f.n, 0.005); pos.push(q.x, q.y, q.z); uv.push(k < 0 ? 0 : 1, s / 1.2); } if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const t = canvasTex(64, 128, (gg) => { gg.fillStyle = '#f6ead2'; gg.fillRect(0, 0, 64, 128); gg.fillStyle = 'rgba(160,110,50,0.18)'; for (let i = 0; i < 40; i++) gg.fillRect(Math.random() * 64, Math.random() * 128, 3, 2); }); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide })); m.receiveShadow = true; m.userData.segs = segs; scene.add(m); return m; })();
const APOLOGY = "SORRY MOCHI! YOUR DRAWING IS THE BEST IN TOWN. YOU ARE THE FUNNIEST, BRAVEST, KINDEST SISTER EVER AND YOUR SOCKS ARE NICE AND";
const STRIP_SP = (STRIP_LEN - 1.6) / APOLOGY.length;                                     // letter spacing, so the whole sentence fills the ribbon
const STRIP_PITCH = Math.min(0.1, STRIP_SP / 6.4);
// the letters are placed for the ribbon fully out; while it slides out, each letter rides along the path (see stripOut)
const STRIPL = letterSet(APOLOGY, [...APOLOGY].map((ch, i) => { if (ch === ' ') return null; const f = stripAt(0.9 + i * STRIP_SP); return { p: f.p, r: f.t, n: f.n }; }), { kind: 'cookie', pitch: STRIP_PITCH, seed: 19 });
scene.add(STRIPL.mesh);
// e = how far the ribbon is out (0 = all inside the oven, 1 = all the way). The ribbon's front end is at arc length e*STRIP_LEN; the sentence's
// last letters lead. A letter is drawn only once it is out of the oven door (arc length > 1.25).
const _sq = new THREE.Vector3();
function stripOut(e) { const E = e * STRIP_LEN, shift = STRIP_LEN - E; PAPER.visible = e > 0.001; STRIPL.mesh.visible = e > 0.001; if (!PAPER.visible) return;
  // the paper: draw the segments from the oven to the front end only
  PAPER.geometry.setDrawRange(0, Math.max(0, Math.floor(E / STRIP_LEN * PAPER.userData.segs)) * 6);
  if (e >= 0.999) { lettersShow(STRIPL, (i) => true); STRIPL.key = 'all'; STRIPL.idx.forEach(([a, b]) => { for (let j = a; j < b; j++) STRIPL.mesh.setMatrixAt(j, STRIPL.base[j]); }); STRIPL.mesh.instanceMatrix.needsUpdate = true; return; }
  STRIPL.key = ''; const m = new THREE.Matrix4(), uu = new THREE.Vector3();
  [...APOLOGY].forEach((ch, i) => { const [a, b] = STRIPL.idx[i]; if (a === b) return; const s0 = 0.9 + i * STRIP_SP, s = s0 - shift; const on = s > 1.25;
    if (!on) { for (let j = a; j < b; j++) STRIPL.mesh.setMatrixAt(j, _zero); return; }
    const F0 = stripAt(s0), F1 = stripAt(s); const R0 = new THREE.Matrix4().makeBasis(F0.t, F0.n, uu.crossVectors(F0.n, F0.t).multiplyScalar(-1)).setPosition(F0.p), R1 = new THREE.Matrix4().makeBasis(F1.t, F1.n, uu.crossVectors(F1.n, F1.t).multiplyScalar(-1)).setPosition(F1.p);
    const X = R1.multiply(R0.invert()); for (let j = a; j < b; j++) STRIPL.mesh.setMatrixAt(j, m.multiplyMatrices(X, STRIPL.base[j])); });
  STRIPL.mesh.instanceMatrix.needsUpdate = true; }

// ---------- Mochi's drawing of Milo: crayon, a nose like a potato ----------
const DRAWTEX = canvasTex(512, 384, (g) => { g.fillStyle = '#fffdf7'; g.fillRect(0, 0, 512, 384); g.lineCap = 'round'; g.lineJoin = 'round';
  const cray = (c, w) => { g.strokeStyle = c; g.lineWidth = w; };
  g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(452, 58, 36, 0, 7); g.fill(); cray('#ffb000', 7); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.beginPath(); g.moveTo(452 + Math.cos(a) * 46, 58 + Math.sin(a) * 46); g.lineTo(452 + Math.cos(a) * 66, 58 + Math.sin(a) * 66); g.stroke(); }
  g.fillStyle = '#ffd9b8'; g.beginPath(); g.ellipse(230, 190, 112, 124, 0, 0, 7); g.fill(); cray('#d9894a', 7); g.stroke();
  g.fillStyle = '#6b3f22'; g.beginPath(); g.ellipse(230, 92, 118, 52, 0, PI, TAU); g.fill(); for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(130 + i * 32, 84); g.lineTo(140 + i * 32, 40); g.lineTo(152 + i * 32, 84); g.fill(); }
  g.fillStyle = '#1b1b22'; for (const x of [188, 272]) { g.beginPath(); g.arc(x, 168, 14, 0, 7); g.fill(); }
  g.fillStyle = '#b07a3a'; g.beginPath(); g.ellipse(232, 214, 56, 40, 0.25, 0, 7); g.fill(); cray('#7a4f22', 6); g.stroke(); g.fillStyle = '#7a4f22'; for (const [x, y] of [[212, 200], [244, 226], [258, 204], [222, 232]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  cray('#e03131', 9); g.beginPath(); g.arc(230, 262, 44, 0.2 * PI, 0.8 * PI); g.stroke();
  cray('#3f66b8', 10); g.beginPath(); g.moveTo(150, 314); g.lineTo(130, 384); g.moveTo(310, 314); g.lineTo(330, 384); g.stroke();
  g.fillStyle = '#ff6f91'; for (const [x, y] of [[64, 300], [420, 300]]) { g.beginPath(); g.moveTo(x, y + 18); g.bezierCurveTo(x - 34, y - 8, x - 14, y - 34, x, y - 12); g.bezierCurveTo(x + 14, y - 34, x + 34, y - 8, x, y + 18); g.fill(); }
  g.font = '900 64px Cap, sans-serif'; g.fillStyle = '#2f9d55'; g.textAlign = 'left'; g.save(); g.translate(26, 80); g.rotate(-0.12); g.fillText('MILO', 0, 0); g.restore(); });
function mkDrawing() { const g = new THREE.Group(); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshStandardMaterial({ map: DRAWTEX, roughness: 0.85 })); f.position.z = 0.006; g.add(f);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), M('#f4efe2', { roughness: 0.9 })); b.rotation.y = PI; b.position.z = -0.006; g.add(b); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
const DRAW_FRIDGE = mkDrawing(); DRAW_FRIDGE.position.set(689.9, 4.8, KB + 3.13); DRAW_FRIDGE.rotation.z = 0.05; scene.add(DRAW_FRIDGE); { const mg = cyl(0.11, 0.08, '#e03131', 0.62, 0.52, 0.05, DRAW_FRIDGE, 14); mg.rotation.x = PI / 2; }
const DRAW_TABLE = mkDrawing(); DRAW_TABLE.rotation.x = -PI / 2; scene.add(DRAW_TABLE);
// the crumpled drawing in the bin: a lumpy paper ball with crayon showing through
const BALL = (() => { const geo = new THREE.IcosahedronGeometry(0.42, 2), p = geo.attributes.position, r = rng(4), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(0.82 + 0.3 * r()); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: DRAWTEX, roughness: 0.9, flatShading: true })); m.castShadow = true; scene.add(m); return m; })();
CDYN.push(DRAW_FRIDGE, DRAW_TABLE, BIN);

// ---------- things the characters hold ----------
const HOLD = [];
function holdGroup(c, side, obj) { const g = new THREE.Group(); g.add(obj); (side === 'R' ? c.aR : c.aL).el.add(g); g.visible = false; HOLD.push(g); return g; }
// a cracker (or a cookie) in the fist: the letter stands in front of the knuckles
const HL_T2 = heldLetter('cracker', 0.12), HT2 = holdGroup(t2, 'R', HL_T2.mesh);
const HL_MILO = heldLetter('cracker', 0.12), HL_K2 = heldLetter('cracker', 0.12), HL_PELL = heldLetter('cracker', 0.12), HL_MOCHI = heldLetter('cookie', 0.12), HL_MOM = heldLetter('cookie', 0.12), HL_GRAN = heldLetter('cookie', 0.12);
const HMILO = holdGroup(milo, 'R', HL_MILO.mesh), HK2 = holdGroup(k2, 'R', HL_K2.mesh), HPELL = holdGroup(t1, 'R', HL_PELL.mesh), HMOCHI = holdGroup(mochi, 'R', HL_MOCHI.mesh), HMOM = holdGroup(mom, 'R', HL_MOM.mesh), HGRAN = holdGroup(gran, 'R', HL_GRAN.mesh);
const HTINY = holdGroup(t1, 'L', (() => { const c = cookie(0.24, [], 0.08); return c; })());
// the drawing in a hand (Mochi's right, Grandma's two)
const HDRAW_M = holdGroup(mochi, 'R', mkDrawing()), HDRAW_G = holdGroup(gran, 'R', mkDrawing());
// Mochi's crayon (green, like the letters on her drawing)
const HCRAY = holdGroup(mochi, 'R', (() => { const g = new THREE.Group(); const b = cyl(0.09, 0.62, M('#2f9d55', { roughness: 0.5 }), 0, 0, 0, g, 12); const tip = cyl(0.01, 0.16, M('#2f9d55', { roughness: 0.5 }), 0, -0.39, 0, g, 12, 0.09); return g; })());
// the tray in Mom's two oven-gloved hands, carried in front of her
const MITT = { fab: 'fleece', c: '#e85d75', bump: 1.2 }; const MITTS = [mom.aR, mom.aL].map(a => { const m = rb(0.62, 0.7, 0.62, MITT, 0, -0.95, 0, a.el, 0.2); m.visible = false; return m; });
// a bucket of jam beside Mister Pell on his bench
const JAM = new THREE.Group(); scene.add(JAM); { const bm = M('#d6203a', { roughness: 0.35 }); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.66, 1.3, 32, 1, true), bm); w.material.side = THREE.DoubleSide; w.position.y = 0.65; w.castShadow = true; JAM.add(w); cyl(0.66, 0.06, bm, 0, 0.03, 0, JAM, 32);
  cyl(0.74, 0.04, M('#8e0f2a', { roughness: 0.2 }), 0, 1.1, 0, JAM, 32); 
  const l = fitLabel('JAM', 1.0, 0.42, { bg: '#fffdf2', fg: '#d6203a' }); l.position.set(0, 0.6, 0.74); JAM.add(l); }
CDYN.push(JAM);

// ---------- moods ----------
MOODS.kitchen = { ...MOODS.day, hs: '#fff0dc', hi: 2.2, si: 2.6, ex: 1.04 }; CLOUDCOL.kitchen = CLOUDCOL.day;
MOODS.kdusk = { ...MOODS.dusk, hs: '#ffd9b0', hi: 1.9, si: 1.6, ex: 1.04 }; CLOUDCOL.kdusk = CLOUDCOL.dusk;
MOODS.knight = { ...MOODS.night, hs: '#ffdcb0', hi: 1.7, si: 0.5, ex: 1.06 }; CLOUDCOL.knight = CLOUDCOL.night;
DYNP.push(...CDYN, OVEN);
// the baking paper is a thin sheet on the counter and the floor, and the crumpled drawing is held in a fist: neither is a solid for the collision scan
const NOCOLL = [PAPER, BALL];
function wreset() { HOLD.forEach(g => g.visible = false); MITTS.forEach(m => m.visible = false); oven(0, 0, 0); ding(0); stripOut(0);
  for (const T of [TRAY0, TRAYM1, TRAYK, TINY, JAM, DRAW_TABLE, BALL]) T.visible = false; DRAW_FRIDGE.visible = false;
  lettersShow(T0L, () => true); lettersShow(MEAN, () => true); lettersShow(KIND, () => true); kLight.intensity = 0; clockAt(5.5);
  HALL.visible = false; ROD.visible = false; CURT.forEach(m => m.visible = false); BIRDH.visible = true; }
