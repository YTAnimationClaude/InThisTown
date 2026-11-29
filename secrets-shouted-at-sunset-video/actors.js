// ---------- extra actors for this story ----------
const mom = townie('mom', { faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'talk', 'sneeze'], skin: SKIN[0], shirt: { fab: 'fleece', c: '#2bb5a6' }, pants: { fab: 'fleece', c: '#2bb5a6' }, shoes: '#ffffff', sole: '#d7dbe6',
  shirtArt: (g) => { g.fillStyle = SKIN[0]; g.beginPath(); g.moveTo(92, 0); g.lineTo(164, 0); g.lineTo(128, 46); g.closePath(); g.fill(); stitch(g, '#bff3ec', (g) => { g.moveTo(88, 0); g.lineTo(128, 52); g.lineTo(168, 0); }); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(158, 78, 52, 30, 5); g.fill(); g.fillStyle = '#e03131'; g.fillRect(180, 82, 8, 22); g.fillRect(173, 89, 22, 8); g.fillStyle = 'rgba(0,60,55,0.25)'; g.beginPath(); g.roundRect(40, 160, 70, 60, 6); g.fill(); },
  dress: ({ neck }) => hairBits(neck, '#6b3f22', [[1.64, 0.55, 1.58, 0, 1.36, -0.02], [1.6, 1.0, 0.5, 0, 0.9, -0.57], [0.95, 0.95, 0.95, 0, 1.2, -0.95], [0.9, 0.4, 0.36, -0.32, 1.2, 0.64, 0, 0, 0.2], [0.7, 0.4, 0.36, 0.4, 1.2, 0.64, 0, 0, -0.2]]) });
const baker = townie('baker', { skin: '#d9a07a', shirt: { fab: 'fleece', c: '#fbfaf5' }, cuff: { fab: 'rib', c: '#e6e2d6' }, pants: { fab: 'stripes', c: '#2b2d42', c2: '#3b3f55', n: 6 }, shoes: '#1b1b22',
  shirtArt: (g) => { g.fillStyle = '#ff9ec4'; g.fillRect(60, 70, 136, 186); g.fillStyle = '#fbfaf5'; g.fillRect(60, 70, 136, 10); g.fillStyle = '#ffd1e3'; g.beginPath(); g.roundRect(96, 150, 64, 44, 8); g.fill(); for (const y of [30, 52]) button(g, 128, y, 6, '#c2185b'); },
  dress: ({ neck }) => { hairBits(neck, '#3a2a1c', [[1.6, 0.45, 0.4, 0, 1.0, -0.56]]); neck.add(at(rbox(1.75, 0.5, 1.7, { fab: 'fleece', c: '#ffffff' }, 0.2), 0, 1.5, 0), at(rbox(2.0, 1.0, 1.9, { fab: 'fleece', c: '#ffffff' }, 0.45), 0, 2.15, 0)); } });
ALL.push(mom, baker); [mom, baker].forEach(c => { c.root.rotation.order = 'YXZ'; });
// soft clouds with one shared material so moods can tint them
const CLOUDM = new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.5, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, fog: false });
{ const rr = rng(5); for (let i = 0; i < 18; i++) { const cx = -300 + rr() * 720, cy = 80 + rr() * 80, cz = -280 - rr() * 120; for (let k = 0; k < 7; k++) { const sp = new THREE.Sprite(CLOUDM); const s = 26 + rr() * 30; sp.scale.set(s * 1.5, s, 1); sp.position.set(cx + (rr() - 0.5) * 60, cy + (rr() - 0.5) * 12, cz); scene.add(sp); } } }
const CLOUDCOL = { day: ['#ffffff', 1], dusk: ['#ffc0b0', 0.9], night: ['#3a4f80', 0.55], storm: ['#2a3550', 0.9], inside: ['#2a3550', 0.5], dawn: ['#ffe0e6', 0.95], rain: ['#7d8798', 0.95] };
// the mayor: dark suit, red sash with a gold medal, a tall black hat
const mayor = townie('mayor', { faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'talk', 'grump', 'puff'], skin: '#efc29a', shirt: { fab: 'fleece', c: '#2b2d42' }, cuff: { fab: 'rib', c: '#1b1b22' }, pants: { fab: 'fleece', c: '#2b2d42' }, shoes: '#1b1b22', sole: '#0f0f14',
  shirtArt: (g) => { g.fillStyle = '#f4f4f4'; g.beginPath(); g.moveTo(96, 0); g.lineTo(160, 0); g.lineTo(128, 70); g.closePath(); g.fill(); g.fillStyle = '#7a1f2b'; g.fillRect(122, 8, 12, 56);
    g.fillStyle = '#d6283b'; g.beginPath(); g.moveTo(28, 0); g.lineTo(78, 0); g.lineTo(228, 256); g.lineTo(178, 256); g.closePath(); g.fill(); g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(150, 170, 20, 0, 7); g.fill(); g.fillStyle = '#e0a800'; g.beginPath(); g.arc(150, 170, 11, 0, 7); g.fill();
    for (const y of [120, 200]) button(g, 112, y, 6, '#8d93a8'); },
  dress: ({ neck }) => { hairBits(neck, '#cfd2da', [[0.34, 0.6, 0.9, -0.82, 0.95, -0.1], [0.34, 0.6, 0.9, 0.82, 0.95, -0.1], [1.6, 0.5, 0.4, 0, 1.0, -0.57]]);
    const HAT = { fab: 'fleece', c: '#15151c' }; neck.add(at(rbox(2.1, 0.14, 2.0, HAT, 0.06), 0, 1.49, 0), at(rbox(1.42, 1.5, 1.36, HAT, 0.12), 0, 2.28, 0), at(rbox(1.46, 0.26, 1.4, { fab: 'fleece', c: '#d6283b' }, 0.06), 0, 1.7, 0)); } });
ALL.push(mayor); mayor.root.rotation.order = 'YXZ';
// three more grown-ups for the hopping square
const t3 = townie('t3', { skin: '#8d5a3b', shirt: { fab: 'knit', c: '#ffd43b' }, cuff: { fab: 'rib', c: '#e0a800' }, pants: { fab: 'denim', c: '#3b4a6b' }, shoes: '#7a2f22',
  dress: ({ neck }) => hairBits(neck, '#1b1410', [[1.64, 0.5, 1.56, 0, 1.36, -0.02], [1.6, 0.7, 0.5, 0, 1.05, -0.56]]) });
const t4 = townie('t4', { skin: '#f0c9a5', shirt: { fab: 'plaid', c: '#3f7d5a', d: '#1f3d2a', l: '#cfe8b0', n: 2 }, cuff: { fab: 'rib', c: '#2a5a3e' }, pants: { fab: 'fleece', c: '#5b4a3a' }, shoes: '#2b2d42',
  dress: ({ neck }) => { hairBits(neck, '#b5651d', [[1.66, 0.6, 1.6, 0, 1.34, -0.02], [1.68, 1.5, 0.5, 0, 0.62, -0.6], [0.34, 1.1, 0.9, -0.84, 0.75, -0.1], [0.34, 1.1, 0.9, 0.84, 0.75, -0.1]]); } });
const t5 = townie('t5', { skin: '#e8b98f', shirt: { fab: 'fleece', c: '#ffffff' }, pants: { fab: 'fleece', c: '#8fa3c7' }, shoes: '#ffffff', sole: '#d7dbe6',
  shirtArt: (g) => { g.fillStyle = '#e3f0ff'; g.fillRect(100, 0, 56, 256); g.fillStyle = '#e03131'; g.fillRect(170, 70, 30, 10); g.fillRect(180, 60, 10, 30); g.strokeStyle = '#3a3d4d'; g.lineWidth = 6; g.beginPath(); g.moveTo(96, 0); g.quadraticCurveTo(128, 120, 160, 0); g.stroke(); g.fillStyle = '#9aa3b5'; g.beginPath(); g.arc(128, 104, 10, 0, 7); g.fill(); },
  dress: ({ neck }) => hairBits(neck, '#6b6f7a', [[1.62, 0.45, 1.56, 0, 1.38, -0.02], [1.6, 0.6, 0.5, 0, 1.1, -0.56]]) });
ALL.push(t3, t4, t5); [t3, t4, t5].forEach(c => { c.root.rotation.order = 'YXZ'; });
// the town crier: a long red coat with gold buttons, a white collar, a black three-cornered hat with gold trim, a hand bell
const crier = townie('crier', { faces: ['smile', 'blink', 'happy', 'shock', 'sad', 'flat', 'talk', 'shout', 'wink'], skin: '#f2c9a0', shirt: { fab: 'fleece', c: '#b8232f', bump: 1.4 }, cuff: { fab: 'rib', c: '#ffd43b' }, hem: { fab: 'rib', c: '#8a1a24' },
  pants: { fab: 'fleece', c: '#b8232f' }, shoes: '#1b1b22', sole: '#0f0f14', shin: { fab: 'fleece', c: '#f4f1e8' },
  shirtArt: (g) => { g.fillStyle = '#fffdf2'; g.beginPath(); g.moveTo(78, 0); g.lineTo(178, 0); g.lineTo(128, 64); g.closePath(); g.fill(); g.fillStyle = '#e9e2d0'; g.fillRect(120, 30, 16, 40);
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(126, 70, 4, 186); for (const y of [96, 140, 184, 228]) { button(g, 108, y, 8, '#ffd43b'); button(g, 148, y, 8, '#ffd43b'); } },
  dress: ({ body, neck }) => { hairBits(neck, '#7a4a2a', [[1.64, 0.5, 1.56, 0, 1.36, -0.02], [1.6, 1.1, 0.5, 0, 0.85, -0.57], [0.8, 0.8, 0.7, 0, 0.75, -1.0]]);
    const HAT = { fab: 'fleece', c: '#1b1b22', bump: 1.2 }, GOLD = M('#e0b13a', { metalness: 0.6, roughness: 0.35 });
    neck.add(at(rbox(1.66, 0.5, 1.6, HAT, 0.2), 0, 1.62, 0));                                     // crown
    for (let k = 0; k < 3; k++) { const a = k * TAU / 3; const b = at(rbox(2.3, 0.62, 0.22, HAT, 0.08), Math.sin(a) * 0.86, 1.58, Math.cos(a) * 0.86, -0.32, a, 0); b.rotation.order = 'YXZ'; b.rotation.set(-0.32, a, 0); neck.add(b);
      const tr = at(rbox(2.34, 0.08, 0.24, GOLD, 0.03), Math.sin(a) * 0.95, 1.89, Math.cos(a) * 0.95); tr.rotation.order = 'YXZ'; tr.rotation.set(-0.32, a, 0); neck.add(tr); }
    neck.add(at(rbox(0.3, 0.3, 0.14, GOLD, 0.06), 0.55, 1.75, 0.98));                                // cockade
    for (const s of [-1, 1]) body.add(at(rbox(0.16, 1.6, 1.12, { fab: 'fleece', c: '#9e1d28' }, 0.05), s * 1.0, 0.6, 0));   // coat skirts
    body.add(at(rbox(2.06, 1.0, 0.16, { fab: 'fleece', c: '#9e1d28' }, 0.05), 0, 0.1, -0.56)); } });
ALL.push(crier); crier.root.rotation.order = 'YXZ';
