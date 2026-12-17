// ---------- extra actors for this story ----------
const mom = townie('mom', { faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'talk', 'sleep', 'yawn', 'laugh'], skin: SKIN[0], shirt: { fab: 'fleece', c: '#2bb5a6' }, pants: { fab: 'fleece', c: '#2bb5a6' }, shoes: '#ffffff', sole: '#d7dbe6',
  shirtArt: (g) => { g.fillStyle = SKIN[0]; g.beginPath(); g.moveTo(92, 0); g.lineTo(164, 0); g.lineTo(128, 46); g.closePath(); g.fill(); stitch(g, '#bff3ec', (g) => { g.moveTo(88, 0); g.lineTo(128, 52); g.lineTo(168, 0); }); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(158, 78, 52, 30, 5); g.fill(); g.fillStyle = '#e03131'; g.fillRect(180, 82, 8, 22); g.fillRect(173, 89, 22, 8); g.fillStyle = 'rgba(0,60,55,0.25)'; g.beginPath(); g.roundRect(40, 160, 70, 60, 6); g.fill(); },
  dress: ({ neck }) => hairBits(neck, '#6b3f22', [[1.64, 0.55, 1.58, 0, 1.36, -0.02], [1.6, 1.0, 0.5, 0, 0.9, -0.57], [0.95, 0.95, 0.95, 0, 1.2, -0.95], [0.9, 0.4, 0.36, -0.32, 1.2, 0.64, 0, 0, 0.2], [0.7, 0.4, 0.36, 0.4, 1.2, 0.64, 0, 0, -0.2]]) });
const painter = townie('painter', { skin: '#e8b98f', shirt: { fab: 'fleece', c: '#f4f1e8' }, cuff: { fab: 'rib', c: '#d7dbe6' }, pants: { fab: 'denim', c: '#3f66b8' }, legArt: jeansArt('#f2c36b'), shoes: '#8a5a2b',
  shirtArt: (g) => { for (const [x, y, r, c] of [[60, 70, 16, '#e03131'], [180, 120, 22, '#2a74f0'], [110, 180, 18, '#ffd43b'], [200, 210, 12, '#2f9d55'], [70, 150, 10, '#ff8a1f']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.strokeStyle = '#ffd43b'; g.lineWidth = 9; g.beginPath(); g.arc(128, 0, 62, 0.15 * PI, 0.85 * PI); g.stroke(); g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(128, 66, 15, 0, 7); g.fill(); },
  dress: ({ neck }) => { hairBits(neck, '#2b2d42', [[1.6, 0.4, 0.4, 0, 1.0, -0.56]]); neck.add(at(rbox(1.9, 0.5, 1.8, { fab: 'fleece', c: '#c81e1e' }, 0.22), 0.15, 1.55, 0, 0, 0, -0.12), at(rbox(0.2, 0.3, 0.2, '#c81e1e', 0.08), 0.15, 1.9, 0)); } });
ALL.push(mom, painter); [mom, painter].forEach(c => { c.root.rotation.order = 'YXZ'; });
// soft clouds with one shared material so moods can tint them
const CLOUDM = new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.5, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, fog: false });
{ const rr = rng(5); for (let i = 0; i < 18; i++) { const cx = -300 + rr() * 720, cy = 80 + rr() * 80, cz = -280 - rr() * 120; for (let k = 0; k < 7; k++) { const sp = new THREE.Sprite(CLOUDM); const s = 26 + rr() * 30; sp.scale.set(s * 1.5, s, 1); sp.position.set(cx + (rr() - 0.5) * 60, cy + (rr() - 0.5) * 12, cz); scene.add(sp); } } }
const CLOUDCOL = { day: ['#ffffff', 1], dusk: ['#ffc0b0', 0.9], night: ['#3a4f80', 0.55], storm: ['#2a3550', 0.9], inside: ['#2a3550', 0.5], dawn: ['#ffe0e6', 0.95], rain: ['#7d8798', 0.95] };
// ---------- Mister Pell: long dark coat, his straw hat (the felt hat and ladder stay hidden) ----------
const COAT = { fab: 'fleece', c: '#3d4257', bump: 1.6 }, COATD = { fab: 'rib', c: '#2b2e40' }, FELT = { fab: 'fleece', c: '#20222c', bump: 1.2 }, STRAW = { fab: 'knit', c: '#e3c88a' };
const WK = {};
const CAPM = { fab: 'stripes', c: '#3f66b8', c2: '#f4f1e8', n: 3 };
const walker = townie('pell', { skin: '#c68b5f', shirt: COAT, cuff: COATD, hem: COATD, pants: COAT, shoes: '#1b1b22', sole: '#0e0e12',
  shirtArt: (g) => { g.fillStyle = '#2b2e40'; for (const s of [1, -1]) { g.beginPath(); g.moveTo(128, 120); g.lineTo(128 - s * 74, 0); g.lineTo(128 - s * 30, 0); g.closePath(); g.fill(); }
    g.fillStyle = '#d9483b'; g.beginPath(); g.moveTo(100, 0); g.lineTo(156, 0); g.lineTo(128, 60); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(126, 120, 4, 136);
    for (const y of [140, 180, 220]) { button(g, 110, y, 7, '#8d93a8'); button(g, 146, y, 7, '#8d93a8'); } },
  dress: ({ body, neck }) => { hairBits(neck, '#3a2a1c', [[1.62, 0.5, 1.56, 0, 1.36, -0.02], [1.6, 0.8, 0.5, 0, 1.0, -0.56]]);
    WK.straw = new THREE.Group(); WK.straw.add(at(rbox(2.3, 0.14, 2.3, STRAW, 0.05), 0, 1.6, 0), at(rbox(1.5, 0.6, 1.5, STRAW, 0.2), 0, 1.9, 0)); neck.add(WK.straw);
    // the nightcap: a striped cone flopping back, a white bobble at the tip
    WK.cap = new THREE.Group(); neck.add(WK.cap); WK.cap.add(at(rbox(1.72, 0.42, 1.66, { fab: 'rib', c: '#f4f1e8' }, 0.16), 0, 1.5, 0));
    { const cone = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.3, 24, 4), fabricMat(CAPM, 2, 2)); cone.position.set(0.55, 2.3, -0.1); cone.rotation.set(-0.2, 0, -1.05); cone.castShadow = true; WK.cap.add(cone);
      const bob = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), M('#ffffff', { roughness: 0.9 })); bob.position.set(1.55, 2.62, -0.3); bob.castShadow = true; WK.cap.add(bob); }
    for (const s of [-1, 1]) body.add(at(rbox(0.14, 0.8, 1.5, COATD, 0.05), s * 0.93, 2.42, -0.18)); body.add(at(rbox(2.0, 0.8, 0.14, COATD, 0.05), 0, 2.42, -0.98)); } });
registerColliders(walker); walker.root.rotation.order = 'YXZ'; ALL.push(walker);
// the straw hat when it falls off (a world object)
WK.handStraw = new THREE.Group(); WK.handStraw.add(at(rbox(2.3, 0.14, 2.3, STRAW, 0.05), 0, 0, 0), at(rbox(1.5, 0.6, 1.5, STRAW, 0.2), 0, 0.37, 0), at(rbox(1.54, 0.18, 1.54, '#8a2f2f', 0.05), 0, 0.12, 0)); WK.handStraw.visible = false; scene.add(WK.handStraw);
const dad = painter;   // Dash's dad

// yawns and laughs for every grown-up and kid
const _fm = { ...FACEMAP };
FACEMAP.mail = (k) => ({ yawn: 'stacheyawn', laugh: 'stachelaugh' }[k] || _fm.mail(k));
FACEMAP.gran = (k) => ({ yawn: 'grannyyawn', laugh: 'grannylaugh', sleep: 'grannysleep' }[k] || _fm.gran(k));
FACEMAP.mochi = (k) => ({ yawn: 'catyawn', laugh: 'happy' }[k] || _fm.mochi(k));
