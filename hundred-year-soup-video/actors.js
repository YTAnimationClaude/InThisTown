// ---------- extra actors for this story ----------
const mom = townie('mom', { skin: SKIN[0], shirt: { fab: 'fleece', c: '#2bb5a6' }, pants: { fab: 'fleece', c: '#2bb5a6' }, shoes: '#ffffff', sole: '#d7dbe6',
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
// ---------- Mister Pell in disguise: long dark coat, collar up, a big felt hat over his usual straw one ----------
const COAT = { fab: 'fleece', c: '#3d4257', bump: 1.6 }, COATD = { fab: 'rib', c: '#2b2e40' }, FELT = { fab: 'fleece', c: '#20222c', bump: 1.2 }, STRAW = { fab: 'knit', c: '#e3c88a' };
const WK = {};
function mkFedora() { const g = new THREE.Group(); g.add(at(rbox(2.56, 0.3, 2.56, FELT, 0.1), 0, 1.62, 0), at(rbox(1.72, 0.78, 1.72, FELT, 0.22), 0, 1.93, 0), at(rbox(1.76, 0.2, 1.76, '#8a2f2f', 0.06), 0, 1.84, 0)); return g; }
const walker = townie('pell', { skin: '#c68b5f', shirt: COAT, cuff: COATD, hem: COATD, pants: COAT, shoes: '#1b1b22', sole: '#0e0e12',
  shirtArt: (g) => { g.fillStyle = '#2b2e40'; for (const s of [1, -1]) { g.beginPath(); g.moveTo(128, 120); g.lineTo(128 - s * 74, 0); g.lineTo(128 - s * 30, 0); g.closePath(); g.fill(); }
    g.fillStyle = '#d9483b'; g.beginPath(); g.moveTo(100, 0); g.lineTo(156, 0); g.lineTo(128, 60); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(126, 120, 4, 136);
    for (const y of [140, 180, 220]) { button(g, 110, y, 7, '#8d93a8'); button(g, 146, y, 7, '#8d93a8'); } },
  dress: ({ body, neck }) => { hairBits(neck, '#3a2a1c', [[1.62, 0.5, 1.56, 0, 1.36, -0.02], [1.6, 0.8, 0.5, 0, 1.0, -0.56]]);
    WK.straw = new THREE.Group(); WK.straw.add(at(rbox(2.3, 0.14, 2.3, STRAW, 0.05), 0, 1.6, 0), at(rbox(1.5, 0.6, 1.5, STRAW, 0.2), 0, 1.9, 0)); neck.add(WK.straw);
    WK.fed = mkFedora(); neck.add(WK.fed);
    for (const s of [-1, 1]) body.add(at(rbox(0.14, 0.8, 1.5, COATD, 0.05), s * 0.93, 2.42, -0.18)); body.add(at(rbox(2.0, 0.8, 0.14, COATD, 0.05), 0, 2.42, -0.98));       // turned-up collar
    WK.lad = new THREE.Group(); WK.lad.position.set(-2.1, 2.5, 0.2); body.add(WK.lad);                                                   // ladder carried on the left shoulder
    for (const s of [-1, 1]) WK.lad.add(at(rbox(0.2, 0.2, 9.5, WOOD, 0.05), s * 0.6, 0, 0)); for (let i = 0; i < 8; i++) WK.lad.add(at(rbox(1.2, 0.12, 0.12, WOOD, 0.04), 0, 0, -4.2 + i * 1.2)); } });
WK.hand = new THREE.Group(); WK.hand.position.set(0.75, -1.9, 0); WK.hand.rotation.set(0, 0, -PI / 2); { const f = mkFedora(); f.position.y = -1.62; WK.hand.add(f); } walker.aR.el.add(WK.hand);                  // the felt hat, once it is off, held by the brim
registerColliders(walker); walker.root.rotation.order = 'YXZ'; ALL.push(walker);
function disguise(on, carry = on) { WK.fed.visible = on; WK.straw.visible = !on; WK.hand.visible = false; WK.lad.visible = carry; }

// ====================== THE LAST COOKIE: extra actors ======================
// the baker: white shirt and trousers, a long white apron with a pink pocket, a tall white hat and a brown moustache
const baker = townie('baker', { skin: '#f0c9a5', faces: ['stache', 'stachesad', 'stachetalk'], shirt: plainShirt('#fbfaf5'), cuff: { fab: 'rib', c: '#e9e4d8' }, pants: { fab: 'fleece', c: '#efece4' }, shoes: '#3a3d4d',
  shirtArt: (g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(60, 70); g.lineTo(196, 70); g.lineTo(206, 256); g.lineTo(50, 256); g.closePath(); g.fill(); g.strokeStyle = '#e3dccd'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.moveTo(66, 72); g.lineTo(96, 0); g.moveTo(190, 72); g.lineTo(160, 0); g.stroke(); g.fillStyle = '#ff9eb5'; g.beginPath(); g.roundRect(98, 150, 60, 42, 6); g.fill(); g.fillStyle = '#e07a96'; g.fillRect(98, 150, 60, 7);
    g.fillStyle = '#f4f1e8'; g.fillRect(56, 240, 148, 16); },
  dress: ({ neck }) => { hairBits(neck, '#6b4a2b', [[1.6, 0.4, 0.5, 0, 1.0, -0.56], [0.3, 0.6, 0.9, -0.78, 1.0, -0.1], [0.3, 0.6, 0.9, 0.78, 1.0, -0.1]]);
    const W = { fab: 'fleece', c: '#ffffff', bump: 0.8 }; neck.add(at(rbox(1.66, 0.5, 1.6, W, 0.12), 0, 1.6, 0), at(rbox(1.5, 1.2, 1.45, W, 0.35), 0, 2.35, 0), at(rbox(1.85, 0.55, 1.75, W, 0.25), 0, 2.95, 0)); } });
ALL.push(baker); baker.root.rotation.order = 'YXZ';

// ====================== THE HUNDRED-YEAR SOUP: more kids for the lunchroom ======================
const k3 = townie('k3', { skin: SKIN[3], faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'talk', 'laugh'], shirt: { fab: 'knit', c: '#ffd43b' }, cuff: { fab: 'rib', c: '#e0b000' }, pants: F.jeans, legArt: jeansArt('#f2c36b'), shoes: '#2a74f0', sole: '#ffffff',
  dress: ({ neck }) => hairBits(neck, '#6b3f22', [[1.64, 0.5, 1.58, 0, 1.36, -0.02], [1.6, 0.8, 0.5, 0, 0.95, -0.57], [0.5, 0.4, 0.4, 0.55, 1.62, 0.55]]) });
const k4 = townie('k4', { skin: SKIN[2], faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'talk', 'laugh'], shirt: { fab: 'stripes', c: '#b06ad9', c2: '#f4f1e8', n: 4 }, pants: { fab: 'fleece', c: '#2b2d42' }, shoes: '#ff5fa2', sole: '#ffffff',
  dress: ({ neck }) => hairBits(neck, '#1b1b22', [[1.66, 0.6, 1.6, 0, 1.34, -0.02], [0.62, 0.62, 0.62, -0.6, 1.4, -0.2], [0.62, 0.62, 0.62, 0.6, 1.4, -0.2], [1.6, 1.0, 0.5, 0, 0.85, -0.6]]) });
const k5 = townie('k5', { skin: SKIN[1], faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'talk', 'laugh'], shirt: { fab: 'fleece', c: '#2bb5a6' }, cuff: { fab: 'rib', c: '#1f8a7e' }, pants: F.darkJeans, legArt: jeansArt('#d7a85a'), shoes: '#ff3b3b', sole: '#ffffff',
  dress: ({ neck }) => { hairBits(neck, '#e0b050', [[1.64, 0.5, 1.58, 0, 1.36, -0.02], [1.6, 0.7, 0.5, 0, 1.0, -0.57]]); neck.add(at(rbox(1.75, 0.34, 1.7, { fab: 'fleece', c: '#e03131' }, 0.14), 0, 1.68, 0), at(rbox(1.2, 0.14, 0.8, { fab: 'fleece', c: '#e03131' }, 0.06), 0, 1.55, 1.1)); } });
const k6 = townie('k6', { skin: SKIN[0], faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'talk', 'laugh'], shirt: { fab: 'plaid', c: '#3f66b8', d: '#1f3f8f', l: '#f4f4f4', n: 2 }, pants: { fab: 'fleece', c: '#8a5a2b' }, shoes: '#f4f4f4', sole: '#d7dbe6',
  dress: ({ neck }) => hairBits(neck, '#ff8a1f', [[1.66, 0.6, 1.6, 0, 1.34, -0.02], [1.7, 1.4, 0.5, 0, 0.7, -0.62], [0.36, 1.0, 0.9, -0.84, 0.8, -0.1], [0.36, 1.0, 0.9, 0.84, 0.8, -0.1]]) });
ALL.push(k3, k4, k5, k6); [k3, k4, k5, k6].forEach(c => { c.root.rotation.order = 'YXZ'; });
const cook = baker;
