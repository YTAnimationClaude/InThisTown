// ---------- extra actors for this story ----------
const mom = townie('mom', { skin: SKIN[0], shirt: { fab: 'fleece', c: '#2bb5a6' }, pants: { fab: 'fleece', c: '#2bb5a6' }, shoes: '#ffffff', sole: '#d7dbe6',
  shirtArt: (g) => { g.fillStyle = SKIN[0]; g.beginPath(); g.moveTo(92, 0); g.lineTo(164, 0); g.lineTo(128, 46); g.closePath(); g.fill(); stitch(g, '#bff3ec', (g) => { g.moveTo(88, 0); g.lineTo(128, 52); g.lineTo(168, 0); }); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(158, 78, 52, 30, 5); g.fill(); g.fillStyle = '#e03131'; g.fillRect(180, 82, 8, 22); g.fillRect(173, 89, 22, 8); g.fillStyle = 'rgba(0,60,55,0.25)'; g.beginPath(); g.roundRect(40, 160, 70, 60, 6); g.fill(); },
  dress: ({ neck }) => hairBits(neck, '#6b3f22', [[1.64, 0.55, 1.58, 0, 1.36, -0.02], [1.6, 1.0, 0.5, 0, 0.9, -0.57], [0.95, 0.95, 0.95, 0, 1.2, -0.95], [0.9, 0.4, 0.36, -0.32, 1.2, 0.64, 0, 0, 0.2], [0.7, 0.4, 0.36, 0.4, 1.2, 0.64, 0, 0, -0.2]]) });
// Theo, the new boy: copper hair with a cowlick, red-and-white striped shirt under blue overalls, freckles
const theo = makeChar({ name: 'theo', skin: SKIN[1], faces: ['theo', 'theogrin', 'blink', 'shock'], shirt: { fab: 'stripes', c: '#ffffff', c2: '#e03131', n: 4 }, cuff: { fab: 'rib', c: '#c81e1e' },
  pants: { fab: 'denim', c: '#3f66b8' }, legArt: jeansArt('#f2c36b'), shoes: '#2f9d55', sole: '#ffffff', shoeStripe: '#ffffff',
  shirtArt: (g) => { g.fillStyle = '#3f66b8'; g.fillRect(56, 120, 144, 136); for (const x of [56, 176]) g.fillRect(x, 0, 24, 130);
    stitch(g, '#f2c36b', (g) => { g.roundRect(62, 126, 132, 124, 6); g.moveTo(61, 0); g.lineTo(61, 120); g.moveTo(195, 0); g.lineTo(195, 120); }, 2);
    for (const x of [68, 188]) { g.fillStyle = '#d9a441'; g.beginPath(); g.roundRect(x - 10, 112, 20, 18, 4); g.fill(); }
    g.fillStyle = 'rgba(0,20,70,0.3)'; g.beginPath(); g.roundRect(96, 150, 64, 46, 6); g.fill(); stitch(g, '#f2c36b', (g) => g.roundRect(99, 153, 58, 40, 5), 1.8); },
  dress: ({ neck }) => hairBits(neck, '#c4622d', [[1.64, 0.55, 1.58, 0, 1.36, -0.02], [1.6, 0.95, 0.5, 0, 0.92, -0.57], [0.6, 0.42, 0.4, -0.45, 1.2, 0.63, 0, 0, 0.2], [0.55, 0.4, 0.4, 0.35, 1.22, 0.63, 0, 0, -0.25],
    [0.22, 0.6, 0.22, 0.1, 1.82, 0.05, 0.35, 0, -0.3], [0.2, 0.45, 0.2, 0.28, 1.78, 0.0, 0.2, 0, -0.75]]) });
ALL.push(mom, theo); [mom, theo].forEach(c => { c.root.rotation.order = 'YXZ'; });
FACEMAP.theo = (k) => ({ smile: 'theo', happy: 'theogrin', flat: 'theo', talk: 'theogrin', sad: 'shock', sleep: 'blink' }[k] || k);
// soft clouds with one shared material so moods can tint them
const CLOUDM = new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.5, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, fog: false });
{ const rr = rng(5); for (let i = 0; i < 18; i++) { const cx = -300 + rr() * 720, cy = 80 + rr() * 80, cz = -280 - rr() * 120; for (let k = 0; k < 7; k++) { const sp = new THREE.Sprite(CLOUDM); const s = 26 + rr() * 30; sp.scale.set(s * 1.5, s, 1); sp.position.set(cx + (rr() - 0.5) * 60, cy + (rr() - 0.5) * 12, cz); scene.add(sp); } } }
const CLOUDCOL = { day: ['#ffffff', 1], dusk: ['#ffc0b0', 0.9], night: ['#3a4f80', 0.55], storm: ['#2a3550', 0.9], inside: ['#2a3550', 0.5], dawn: ['#ffe0e6', 0.95], rain: ['#7d8798', 0.95] };
