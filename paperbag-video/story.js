// ====================== PAPER BAGS: props ======================
const TAU2 = PI * 2, PORCH = 1.2;
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
function clearTufts(test) { const m = new THREE.Matrix4(), q = new THREE.Vector3(); for (let i = 0; i < tufts.count; i++) { tufts.getMatrixAt(i, m); q.setFromMatrixPosition(m); if (test(q.x, q.z)) { m.makeScale(0, 0, 0); tufts.setMatrixAt(i, m); } } tufts.instanceMatrix.needsUpdate = true; }

// ---------- paper bags: a box over the head, open underneath, with a marker face on the front ----------
// front canvas is 512 x 550 for a face 2.0 x 2.15; the wearer's real eyes sit behind (190, 327) and (322, 327)
const KRAFT = { fab: 'paper', c: '#c9a36b', bump: 1.2 }, BW = 2.0, BH = 2.15, BY = 1.08, INK = '#2a1a10', EYES = [[199, 347], [313, 347]];
function bagFront(draw, holes) { const f = fabricCanvas(KRAFT), tex = canvasTex(512, 550, (g) => { g.drawImage(f.col, 0, 0, 512, 550); const sh = g.createLinearGradient(0, 0, 512, 0); sh.addColorStop(0, 'rgba(60,30,0,0.12)'); sh.addColorStop(0.5, 'rgba(255,240,210,0.06)'); sh.addColorStop(1, 'rgba(60,30,0,0.12)'); g.fillStyle = sh; g.fillRect(0, 0, 512, 550);
    g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round'; draw(g);
    if (holes) { g.save(); g.strokeStyle = '#8f6b3c'; g.lineWidth = 9; g.beginPath(); holes(g); g.stroke(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); holes(g); g.fill(); g.restore(); } });
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, alphaTest: 0.5, side: THREE.DoubleSide }); }
const dot = (g, x, y, r = 17) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const arc = (g, x, y, r, a0, a1) => { g.beginPath(); g.arc(x, y, r, a0 * PI, a1 * PI); g.stroke(); };
const eyeHoles = (g) => { for (const [x, y] of EYES) { g.moveTo(x + 50, y); g.arc(x, y, 50, 0, 7); } };
const TEAR = [[246, 322], [286, 286], [322, 300], [366, 262], [408, 292], [398, 336], [424, 372], [376, 388], [342, 368], [304, 396], [268, 360]];
const tearHole = (g) => { TEAR.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
const D = {
  milo: (g) => { dot(g, 190, 232); dot(g, 322, 232); arc(g, 256, 320, 86, 0.16, 0.84); },
  miloBlank: (g) => { dot(g, 190, 232); dot(g, 322, 232); },
  miloHoles: (g) => { arc(g, 256, 400, 70, 0.16, 0.84); },
  zara: (g) => { dot(g, 182, 214, 21); dot(g, 330, 214, 21); g.lineWidth = 9; for (const s of [-1, 1]) for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(256 + s * (74 + k * 14), 190 - k * 4); g.lineTo(256 + s * (82 + k * 18), 170 - k * 3); g.stroke(); } g.lineWidth = 13;
    g.fillStyle = 'rgba(255,120,160,0.7)'; dot(g, 96, 318, 30); dot(g, 416, 318, 30); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(112, 300); g.lineTo(400, 300); g.bezierCurveTo(396, 420, 330, 486, 256, 486); g.bezierCurveTo(182, 486, 116, 420, 112, 300); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(124, 356); g.lineTo(388, 356); g.stroke(); for (const x of [170, 213, 256, 299, 342]) { g.beginPath(); g.moveTo(x, 302); g.lineTo(x, 356); g.stroke(); } g.lineWidth = 13; g.fillStyle = INK; },
  zaraHoles: (g) => { g.fillStyle = 'rgba(255,120,160,0.7)'; dot(g, 110, 392, 26); dot(g, 402, 392, 26); g.fillStyle = INK; arc(g, 256, 404, 58, 0.18, 0.82); },
  dash: (g) => { g.beginPath(); g.roundRect(104, 196, 132, 78, 24); g.roundRect(276, 196, 132, 78, 24); g.fill(); g.fillRect(226, 214, 60, 16); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.roundRect(122, 208, 44, 16, 8); g.roundRect(294, 208, 44, 16, 8); g.fill(); g.fillStyle = INK; arc(g, 268, 348, 64, 0.14, 0.72); },
  dashHoles: (g) => { arc(g, 268, 404, 58, 0.14, 0.72); },
  mochi: (g) => { dot(g, 190, 236, 15); dot(g, 322, 236, 15); g.fillStyle = '#ff7fa8'; g.beginPath(); g.ellipse(256, 296, 18, 13, 0, 0, 7); g.fill(); g.fillStyle = INK; g.lineWidth = 10; arc(g, 232, 316, 24, 0.05, 0.95); arc(g, 280, 316, 24, 0.05, 0.95); g.lineWidth = 7; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(256 + s * 92, 306 + k * 14); g.lineTo(256 + s * 196, 296 + k * 40); g.stroke(); } g.lineWidth = 13; },
  pell: (g) => { dot(g, 190, 250, 15); dot(g, 322, 250, 15); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 126, 176); g.lineTo(256 + s * 36, 220); g.stroke(); } arc(g, 256, 440, 84, 1.2, 1.8); },
  mom: (g) => { for (const x of [190, 322]) { g.beginPath(); g.arc(x, 232, 24, 0, PI); g.fill(); g.beginPath(); g.moveTo(x - 36, 230); g.lineTo(x + 36, 230); g.stroke(); } g.beginPath(); g.moveTo(196, 350); g.lineTo(316, 350); g.stroke(); },
  gran: (g) => { dot(g, 190, 236, 12); dot(g, 322, 236, 12); g.lineWidth = 9; for (const x of [190, 322]) { g.beginPath(); g.arc(x, 236, 46, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(236, 232); g.lineTo(276, 232); g.stroke(); g.lineWidth = 13; g.fillStyle = 'rgba(255,120,160,0.6)'; dot(g, 120, 320, 24); dot(g, 392, 320, 24); g.fillStyle = INK; arc(g, 256, 322, 66, 0.2, 0.8); },
  granHoles: (g) => { g.lineWidth = 9; for (const [x, y] of EYES) { g.beginPath(); g.arc(x, y, 62, 0, 7); g.stroke(); } g.lineWidth = 13; arc(g, 256, 410, 60, 0.2, 0.8); },
  mail: (g) => { dot(g, 190, 232, 15); dot(g, 322, 232, 15); g.beginPath(); g.ellipse(208, 330, 62, 26, -0.25, 0, 7); g.ellipse(304, 330, 62, 26, 0.25, 0, 7); g.fill(); arc(g, 256, 356, 40, 0.2, 0.8); },
  k1: (g) => { dot(g, 190, 232); dot(g, 322, 232); g.beginPath(); g.moveTo(170, 320); g.lineTo(342, 320); g.quadraticCurveTo(256, 440, 170, 320); g.closePath(); g.fill(); },
  k2: (g) => { dot(g, 190, 236, 14); dot(g, 322, 236, 14); g.fillStyle = '#ff7fa8'; for (const [x, y] of [[256, 150], [236, 132], [276, 132]]) dot(g, x, y, 14); g.fillStyle = INK; arc(g, 256, 322, 70, 0.2, 0.8); },
  t2: (g) => { dot(g, 190, 232, 14); dot(g, 322, 232, 14); g.lineWidth = 8; g.beginPath(); g.arc(322, 232, 40, 0, 7); g.stroke(); g.beginPath(); g.moveTo(354, 258); g.lineTo(380, 340); g.stroke(); g.lineWidth = 13; arc(g, 256, 340, 50, 0.22, 0.78); },
  painter: (g) => { dot(g, 190, 232); arc(g, 322, 228, 22, 0.1, 0.9); arc(g, 256, 322, 76, 0.16, 0.84); for (const [x, y, c] of [[110, 150, '#e03131'], [400, 400, '#2a74f0'], [130, 430, '#ffd43b']]) { g.fillStyle = c; dot(g, x, y, 20); } g.fillStyle = INK; },
};
const BAGS = {}, BSIDE = (() => { const m = fabricMat(KRAFT, 0.71, 0.76); m.side = THREE.DoubleSide; return m; })(), BNONE = new THREE.MeshBasicMaterial({ visible: false });
const bagMesh = (front) => { const m = rbox(BW, BH, BW, [BSIDE, BSIDE, BSIDE, BNONE, front, BSIDE], 0.07); m.add(at(rbox(BW * 0.96, 0.08, 0.3, KRAFT, 0.03), 0, BH / 2 + 0.02, 0)); return m; };
function giveBag(c, variants, hat) { const faces = new Set(Object.values(c.faces)), extras = c.neck.children.slice(1).filter(o => !faces.has(o)), m = bagMesh(variants[0]); m.position.set(0, BY, 0); c.neck.add(m); const n0 = m.children.length; if (hat) hat(m, BH / 2); BAGS[c.o.name] = { m, variants, extras, c, hat: m.children.slice(n0) }; }
const hatBits = (m, bits) => { for (const [w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0] of bits) m.add(at(rbox(w, h, d, mat, Math.min(0.2, Math.min(w, h, d) * 0.4)), x, y, z, rx, ry, rz)); };
const HAIRM = (c) => ({ fab: 'hair', c, bump: 1.6 });
giveBag(milo, [bagFront(D.milo), bagFront(D.miloBlank), bagFront(D.miloHoles, eyeHoles)]);
giveBag(zara, [bagFront(D.zara), bagFront(D.zara, tearHole), bagFront(D.zaraHoles, eyeHoles)], (m, t) => hatBits(m, [[0.62, 0.48, 0.42, { fab: 'fleece', c: '#ff4f9a' }, -0.4, t + 0.3, 0.1, 0, 0, 0.35], [0.62, 0.48, 0.42, { fab: 'fleece', c: '#ff4f9a' }, 0.4, t + 0.3, 0.1, 0, 0, -0.35], [0.3, 0.34, 0.46, '#e03a80', 0, t + 0.24, 0.1]]));
giveBag(dash, [bagFront(D.dash), bagFront(D.dashHoles, eyeHoles)], (m, t) => { hatBits(m, [[2.1, 0.5, 2.06, { fab: 'fleece', c: '#e02626' }, 0.06, t + 0.3, 0.02, 0, 0, -0.08], [1.6, 0.3, 1.6, { fab: 'fleece', c: '#e02626' }, 0.02, t + 0.58, 0, 0, 0, -0.08], [0.24, 0.2, 0.24, '#b81818', 0, t + 0.78, 0]]);
  const sg = new THREE.Group(); sg.position.set(0, 0.80 - BY, BW / 2 + 0.06); const BL = M('#15151c', { roughness: 0.25 }); for (const s of [-1, 1]) sg.add(at(rbox(0.62, 0.42, 0.08, BL, 0.1), s * 0.37, 0, 0)); sg.add(at(rbox(0.3, 0.1, 0.07, BL, 0.03), 0, 0.05, 0)); for (const s of [-1, 1]) sg.add(at(rbox(0.07, 0.1, 1.0, BL, 0.03), s * 1.03, 0.08, -0.5)); m.add(sg); m.userData.shades = sg; });
giveBag(mochi, [bagFront(D.mochi)], (m, t) => { for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.8, 4), M('#22c7b8', { roughness: 0.9 })); e.position.set(s * 0.58, t + 0.4, 0); e.rotation.y = PI / 4; e.scale.z = 0.55; e.castShadow = true; m.add(e); } });
giveBag(gran, [bagFront(D.gran), bagFront(D.granHoles, eyeHoles)], (m, t) => hatBits(m, [[1.0, 0.7, 1.0, HAIRM('#d9dbe3'), 0, t + 0.3, -0.3]]));
giveBag(mail, [bagFront(D.mail)], (m, t) => hatBits(m, [[2.06, 0.5, 2.04, { fab: 'fleece', c: '#2a4f9e' }, 0, t + 0.28, 0], [1.7, 0.14, 0.8, { fab: 'fleece', c: '#2a4f9e' }, 0, t + 0.1, 1.3], [0.5, 0.3, 0.1, '#ffd43b', 0, t + 0.3, 1.04]]));
giveBag(t1, [bagFront(D.pell)], (m, t) => hatBits(m, [[2.8, 0.14, 2.8, { fab: 'knit', c: '#e3c88a' }, 0, t + 0.1, 0], [1.7, 0.62, 1.7, { fab: 'knit', c: '#e3c88a' }, 0, t + 0.46, 0]]));
giveBag(mom, [bagFront(D.mom)]);
giveBag(k1, [bagFront(D.k1)], (m, t) => hatBits(m, [[0.5, 0.5, 0.5, HAIRM('#241a14'), -0.4, t + 0.24, 0], [0.5, 0.56, 0.5, HAIRM('#241a14'), 0.1, t + 0.28, -0.1], [0.5, 0.5, 0.5, HAIRM('#241a14'), 0.5, t + 0.24, 0.15]]));
giveBag(k2, [bagFront(D.k2)]); giveBag(t2, [bagFront(D.t2)]);
giveBag(painter, [bagFront(D.painter)], (m, t) => hatBits(m, [[2.1, 0.5, 2.0, { fab: 'fleece', c: '#c81e1e' }, 0.15, t + 0.28, 0, 0, 0, -0.12], [0.2, 0.3, 0.2, '#c81e1e', 0.15, t + 0.62, 0]]));
ALL.forEach(registerColliders);
const bagV = (c, i) => { BAGS[c.o.name].m.material[4] = BAGS[c.o.name].variants[i]; };
const unbag = (c) => { const b = BAGS[c.o.name]; b.m.visible = false; b.extras.forEach(e => e.visible = true); };
// loose bags (taken off): one for Milo, one for Zara
const LOOSE = { milo: bagMesh(BAGS.milo.variants[0]), zara: bagMesh(BAGS.zara.variants[1]) }; Object.values(LOOSE).forEach(m => { scene.add(m); m.visible = false; });
{ const z = LOOSE.zara; hatBits(z, [[0.62, 0.48, 0.42, { fab: 'fleece', c: '#ff4f9a' }, -0.4, BH / 2 + 0.3, 0.1, 0, 0, 0.35], [0.62, 0.48, 0.42, { fab: 'fleece', c: '#ff4f9a' }, 0.4, BH / 2 + 0.3, 0.1, 0, 0, -0.35], [0.3, 0.34, 0.46, '#e03a80', 0, BH / 2 + 0.24, 0.1]]); }

// ---------- small things ----------
const mkMarker = () => { const g = new THREE.Group(); const b = cyl(0.09, 0.7, '#1b1b22', 0, 0, 0, g, 10); const t = cyl(0.05, 0.16, '#2a1a10', 0, -0.42, 0, g, 8); const c = cyl(0.1, 0.18, '#e03131', 0, 0.36, 0, g, 10); g.visible = false; return g; };
const MARK = { milo: mkMarker(), zara: mkMarker() }; MARK.milo.position.set(0, -1.12, 0.12); MARK.milo.rotation.x = 1.2; milo.aR.el.add(MARK.milo); MARK.zara.position.set(0, -1.12, 0.12); MARK.zara.rotation.x = 1.2; zara.aR.el.add(MARK.zara);
const MUG = new THREE.Group(); cyl(0.3, 0.6, '#ffffff', 0, 0, 0, MUG, 14); cyl(0.26, 0.04, '#5a3a22', 0, 0.3, 0, MUG, 14); { const h = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 6, 12), M('#ffffff')); h.position.set(0.34, 0, 0); MUG.add(h); } MUG.position.set(0, -1.3, 0.1); MUG.rotation.x = 1.45; mom.aL.el.add(MUG); MUG.visible = false;
const TAPE = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.15, 10, 20), M('#f3e6c8', { roughness: 0.3 })); TAPE.castShadow = true; scene.add(TAPE);
const SPARE = new THREE.Group(); scene.add(SPARE); SPARE.add(at(rbox(1.3, 1.7, 0.1, KRAFT, 0.03), 0, 0, 0), at(rbox(1.3, 0.3, 0.14, KRAFT, 0.03), 0, 0.62, 0.02));
// tall iron fence along the school lawn (top spikes at 5.7)
const IF = { x0: 70.5, x1: 79.5, z: -11.2 }; { const IR = M('#23252e', { roughness: 0.45, metalness: 0.5 }); for (let x = IF.x0; x <= IF.x1 + 0.01; x += 0.75) { box(0.14, 5.2, 0.14, IR, x, 2.6, IF.z); const sp = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 4), IR); sp.position.set(x, 5.45, IF.z); sp.castShadow = true; scene.add(sp); } for (const y of [0.7, 4.6]) box(IF.x1 - IF.x0 + 0.3, 0.16, 0.2, IR, (IF.x0 + IF.x1) / 2, y, IF.z); for (const x of [IF.x0 - 0.3, IF.x1 + 0.3]) box(0.4, 5.9, 0.4, { fab: 'brick', c: '#b5523b', bump: 2 }, x, 2.95, IF.z); }
clearTufts((x, z) => x > 69 && x < 81 && z > -12.4 && z < -10.6);
const SCRAP = at(rbox(0.5, 0.42, 0.03, KRAFT, 0.01), 0, 0, 0); scene.add(SCRAP);                          // the bit of paper left on the spike
// leaves on the wind (sprites)
const LEAFM = ['#7bc86c', '#ffb347', '#e8743b'].map(c => new THREE.SpriteMaterial({ color: c, map: canvasTex(32, 32, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(16, 16, 14, 7, 0.5, 0, 7); g.fill(); }), transparent: true, depthWrite: false }));
const LEAVES = Array.from({ length: 18 }, (_, i) => { const s = new THREE.Sprite(LEAFM[i % 3]); scene.add(s); return s; });
function wind(cx, cy, cz, t, k = 1) { LEAVES.forEach((l, i) => { const u = ((t * (0.5 + (i % 5) * 0.08) + i * 0.137) % 1); l.visible = k > 0.05; l.position.set(cx - 9 + u * 18, cy + sin(i * 2.1) * 2.6 + sin(u * 9 + i) * 0.5, cz + sin(i * 1.3) * 3); l.scale.setScalar(0.38 * k); l.material.rotation = u * 9 + i; }); }
// round the side of the bakery (its sunny wall at x = -3): a concrete strip, crates and bins against the brick
const BB = { x: -3 }; box(7, 0.2, 17, { fab: 'concrete', c: '#c3c6cf', bump: 1 }, BB.x - 3.5, 0.1, -27.5).castShadow = false;
for (const [z, y, sz] of [[-34.4, 0.95, 1.5], [-34.2, 2.35, 1.2]]) rb(sz, sz, sz, WOOD, BB.x - 1.0, 0.2 + sz / 2, z, scene, 0.05, 0, 0.2 * z);
for (const z of [-36.4]) { cyl(0.6, 1.7, M('#7d8798', { metalness: 0.5, roughness: 0.5 }), BB.x - 1.0, 0.85, z, scene, 14); cyl(0.66, 0.14, M('#5b6478', { metalness: 0.5, roughness: 0.5 }), BB.x - 1.0, 1.75, z, scene, 14); }
clearTufts((x, z) => x > -15.4 && x < BB.x && z < -18.8 && z > -37);
// puddles: a plain one, and one that shows Zara's own face looking back up
const puddleTex = (draw) => canvasTex(512, 512, (g) => { g.clearRect(0, 0, 512, 512); g.save(); g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU2, r = 232 + sin(a * 3) * 14 + sin(a * 5 + 1) * 8; g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r * 0.82); } g.closePath(); g.clip();
  const gr = g.createLinearGradient(0, 40, 0, 470); gr.addColorStop(0, '#9fd3ff'); gr.addColorStop(1, '#4f9be6'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.fillStyle = 'rgba(255,255,255,0.75)'; for (const [x, y, w] of [[110, 120, 90], [330, 90, 120], [380, 400, 70]]) { g.beginPath(); g.ellipse(x, y, w, w * 0.3, 0, 0, 7); g.fill(); } if (draw) draw(g);
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 4; for (const r of [70, 130, 190]) { g.beginPath(); g.ellipse(256, 256, r * 1.15, r * 0.9, 0, 0.2, 1.4); g.stroke(); g.beginPath(); g.ellipse(256, 256, r * 1.15, r * 0.9, 0, 3.4, 4.6); g.stroke(); } g.restore(); });
const mkPuddle = (draw, w = 4.4) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshStandardMaterial({ map: puddleTex(draw), transparent: true, roughness: 0.08, metalness: 0.1 })); m.rotation.x = -PI / 2; m.receiveShadow = true; scene.add(m); return m; };
const zaraReflect = (g) => { g.save(); g.translate(256, 262); g.fillStyle = '#f2cf63'; g.beginPath(); g.roundRect(-104, -112, 208, 236, 30); g.fill(); g.fillStyle = '#f6d3b3'; g.beginPath(); g.roundRect(-84, -70, 168, 168, 26); g.fill(); g.fillStyle = '#f2cf63'; g.beginPath(); g.roundRect(-92, -96, 184, 54, 20); g.fill();
  g.fillStyle = '#ff4f9a'; g.beginPath(); g.ellipse(-36, -118, 34, 22, 0.4, 0, 7); g.ellipse(36, -118, 34, 22, -0.4, 0, 7); g.fill(); g.fillStyle = '#1b1b22'; g.beginPath(); g.ellipse(-34, -4, 11, 16, 0, 0, 7); g.ellipse(34, -4, 11, 16, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,105,125,0.5)'; g.beginPath(); g.ellipse(-58, 34, 16, 9, 0, 0, 7); g.ellipse(58, 34, 16, 9, 0, 0, 7); g.fill();
  g.strokeStyle = '#1b1b22'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(0, 30, 30, 0.18 * PI, 0.82 * PI); g.stroke(); g.restore(); };
const PUD = mkPuddle(null), PUDZ = mkPuddle(zaraReflect, 5);
// the world through paper: a brown wash over the whole picture
const brown = document.createElement('div'); brown.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:none;mix-blend-mode:multiply;background:radial-gradient(ellipse at center, #c9a36b 30%, #8a6436 100%)'; document.getElementById('stage').insertBefore(brown, document.getElementById('cap'));
const ZSKIRT = zara.body.children.find(o => o.isMesh && Math.abs(o.position.y - 0.06) < 0.01);
const FILL = new THREE.PointLight('#ffd9a8', 0, 26, 1.4); scene.add(FILL); const fill = (x, y, z, i = 28) => { FILL.position.set(x, y, z); FILL.intensity = i; };
const DYNP = [TAPE, SPARE, SCRAP, PUD, PUDZ], NOCOLLIDE = [LOOSE.milo, LOOSE.zara];
function storyReset() { for (const k in BAGS) { const b = BAGS[k]; b.m.visible = true; b.m.material[4] = b.variants[0]; b.m.position.set(0, BY, 0); b.m.rotation.set(0, 0, 0); b.extras.forEach(e => e.visible = false); b.hat.forEach(h => h.visible = true); } ZSKIRT.scale.z = 1; BAGS.dash.m.userData.shades.visible = false;
  for (const o of [...DYNP, ...NOCOLLIDE]) o.visible = false; LEAVES.forEach(l => l.visible = false); MARK.milo.visible = MARK.zara.visible = false; MUG.visible = false; brown.style.display = 'none'; brown.style.opacity = '0.75'; FILL.intensity = 0; renderer.domElement.style.filter = ''; LOOSE.milo.material[4] = BAGS.milo.variants[0]; LOOSE.zara.material[4] = BAGS.zara.variants[1]; }
