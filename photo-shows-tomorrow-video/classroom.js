// ====================== THE EXTRA NAME: Mister Pell's classroom (borrowed from Being Smart, signs rewritten for this story) ======================
// The classroom is a set far from town: x 600..640, z -20..10, floor y = 0. Pupils face +z, towards the blackboard wall at z = 10.
const nos = (m) => { m.castShadow = false; return m; };                                        // walls do not shade the room
const CREAM = '#f2e6c8', SAGE = '#7fb3a6', STEEL = M('#8d93a8', { roughness: 0.4, metalness: 0.3 }), DESKW = { fab: 'planks', c: '#d9b07a', bump: 1.0 };
const WF = new THREE.Group(), WR = new THREE.Group(), WE = new THREE.Group(), WW = new THREE.Group(); [WF, WR, WE, WW].forEach(g => scene.add(g));
nos(box(44, 0.4, 36, { fab: 'planks', c: '#c79a63', bump: 1.4 }, 620, -0.2, -5));
// front wall: blackboard, class motto, the rule
nos(box(41.2, 17, 0.6, CREAM, 620, 8.5, 10.3, WF)); nos(box(40, 3, 0.2, SAGE, 620, 1.5, 9.95, WF));
box(10.8, 8.6, 0.3, DARKWOOD, 620, 7.7, 9.9, WF); box(10.4, 0.18, 0.5, DARKWOOD, 620, 3.32, 9.6, WF);
const BCV = document.createElement('canvas'); BCV.width = 1176; BCV.height = 926; const BTEX = new THREE.CanvasTexture(BCV); BTEX.colorSpace = THREE.SRGBColorSpace; BTEX.anisotropy = 8; let BKEY = null;
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 7.72), new THREE.MeshStandardMaterial({ map: BTEX, roughness: 0.95, emissive: '#ffffff', emissiveMap: BTEX, emissiveIntensity: 0.12 })); m.position.set(620, 7.7, 9.72); m.rotation.y = PI; WF.add(m); }
// write on the blackboard: lines are strings or [text, colour]; redrawn only when the text changes
function chalk(lines, o = {}) { const key = JSON.stringify([lines, o]); if (key === BKEY) return; BKEY = key; const g = BCV.getContext('2d'), W2 = 1176, H2 = 926, r = rng(11);
  g.fillStyle = '#2c5a4c'; g.fillRect(0, 0, W2, H2); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,255,255,${0.015 + r() * 0.03})`; g.beginPath(); g.ellipse(r() * W2, r() * H2, 80 + r() * 200, 20 + r() * 50, r() * 3, 0, 7); g.fill(); }
  const n = lines.length, cx = W2 * (o.cx ?? 0.5), room = W2 * (o.w ?? 0.86); let fs = o.fs || Math.min(H2 / (n + 0.4) * 0.8, 250); g.textBaseline = 'middle'; g.textAlign = 'center';
  const rows = lines.map(l => Array.isArray(l) ? l : [l, '#f6f5ea', 1]); for (const [txt, , sc] of rows) { g.font = `900 ${fs * (sc || 1)}px Cap, sans-serif`; const mw = g.measureText(txt).width; if (mw > room) fs *= room / mw; }
  rows.forEach(([txt, col, sc], i) => { g.font = `900 ${fs * (sc || 1)}px Cap, sans-serif`; g.fillStyle = col || '#f6f5ea'; g.fillText(txt, cx, H2 / 2 + (i - (n - 1) / 2) * fs * 1.2); });
  BTEX.needsUpdate = true; }
{ box(11.4, 1.9, 0.14, '#2a74f0', 620, 13.6, 9.93, WF); const s = label('EVERYBODY COUNTS', 11, 1.5, { bg: '#fffdf2', fg: '#2a74f0' }); s.position.set(620, 13.6, 9.84); s.rotation.y = PI; WF.add(s);
  const p = sign('ANSWER\nWHEN\nCALLED', 5.6, 4.4, { fg: '#2a74f0' }); p.position.set(609.4, 8.6, 9.9); p.rotation.y = PI; WF.add(p); }
// the class rule poster (rewritten again and again)
const RCV = document.createElement('canvas'); RCV.width = 512; RCV.height = 704; const RTEX = new THREE.CanvasTexture(RCV); RTEX.colorSpace = THREE.SRGBColorSpace; RTEX.anisotropy = 8; let RKEY = null;
const RX = 631.4; box(6.3, 8.6, 0.16, '#c81e1e', RX, 7.6, 9.95, WF); { const m = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 8.1), new THREE.MeshStandardMaterial({ map: RTEX, roughness: 0.7, emissive: '#ffffff', emissiveMap: RTEX, emissiveIntensity: 0.22 })); m.position.set(RX, 7.6, 9.84); m.rotation.y = PI; WF.add(m); }
const STRIPS = [['BOTTOM', '#ffe27a'], ['MIDDLE', '#a8d8ff'], ['TALLEST', '#ffc0d6'], ['LOUDEST', '#c9f0a8'], ['THIRD', '#ffd0a0'], ['SLEEPIEST', '#d9c8ff'], ['NEWEST', '#ffe27a'], ['LEFT-HANDED', '#a8f0e0'], ['HUNGRIEST', '#ffc0d6'], ['SECOND', '#c9f0a8'], ['ANY', '#ffffff']];
// the class photo on the front wall: six kids, no Nell (later, no Milo either)
const PKIDS = [['ZARA', '#8a3fd1', '#6b3f22', SKIN[1]], ['DASH', '#e03131', '#1b1b22', SKIN[2]], ['MILO', '#ff8a1f', '#5b3a22', SKIN[0]], ['MOCHI', '#ff9ec4', '#ffffff', SKIN[3]], ['PIP', '#2f9d55', '#24242c', SKIN[2]], ['JUNE', '#ff6f91', '#c0392b', SKIN[1]]];
function rule(n = 0) { if (RKEY === n) return; RKEY = n; const g = RCV.getContext('2d'), W2 = 512, H2 = 704; g.fillStyle = '#fffdf2'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#2a74f0'; g.fillRect(0, 0, W2, 112);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 64px Cap, sans-serif'; g.fillStyle = '#fffdf2'; g.fillText('CLASS PHOTO', W2 / 2, 60);
  const gr = g.createLinearGradient(0, 130, 0, 690); gr.addColorStop(0, '#bfe3fb'); gr.addColorStop(1, '#e9f4ff'); g.fillStyle = gr; g.fillRect(24, 132, W2 - 48, H2 - 156);
  PKIDS.forEach(([nm, shirt, hair, skin], i) => { if (n === 1 && nm === 'MILO') return; const cx = 136 + (i % 2) * 240, cy = 186 + Math.floor(i / 2) * 178;
    g.fillStyle = shirt; g.fillRect(cx - 58, cy + 34, 116, 50); g.fillStyle = skin; g.fillRect(cx - 40, cy - 40, 80, 76); g.fillStyle = hair; g.fillRect(cx - 44, cy - 52, 88, 24);
    g.fillStyle = '#1b1b22'; g.fillRect(cx - 20, cy - 8, 10, 14); g.fillRect(cx + 10, cy - 8, 10, 14); g.lineWidth = 5; g.strokeStyle = '#1b1b22'; g.beginPath(); g.arc(cx, cy + 12, 14, 0.15 * PI, 0.85 * PI); g.stroke();
    g.font = '900 30px Cap, sans-serif'; g.fillStyle = '#1b1b22'; g.fillText(nm, cx, cy + 106); });
  RTEX.needsUpdate = true; }
// rear wall: door, locked bookshelf, posters
nos(box(41.2, 17, 0.6, CREAM, 620, 8.5, -20.3, WR)); nos(box(40, 3, 0.2, SAGE, 620, 1.5, -19.95, WR));
box(5, 9.4, 0.3, { fab: 'planks', c: '#2a74f0', bump: 1.2 }, 606, 4.7, -19.92, WR); for (const s of [-1, 1]) box(0.5, 9.9, 0.5, WHITE, 606 + s * 2.75, 4.95, -19.85, WR); box(6, 0.5, 0.5, WHITE, 606, 10.15, -19.85, WR); rb(0.34, 0.34, 0.34, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 607.9, 4.6, -19.66, WR, 0.14);
{ box(10.4, 9.2, 0.3, DARKWOOD, 632.6, 4.6, -19.85, WR); for (const s of [-1, 1]) box(0.3, 9.2, 1.5, DARKWOOD, 632.6 + s * 5.05, 4.6, -19.25, WR); const r = rng(3), cols = ['#e03131', '#2a74f0', '#ffd43b', '#2f9d55', '#ff8a1f', '#8a3fd1', '#22c7b8'];
  for (let k = 0; k < 4; k++) { box(9.8, 0.22, 1.5, DARKWOOD, 632.6, 0.11 + k * 2.3, -19.25, WR); let x = 628.0; while (x < 636.6) { const w = 0.34 + r() * 0.3, h = 1.4 + r() * 0.5; box(w, h, 1.1, cols[Math.floor(r() * 7)], x + w / 2, 0.22 + k * 2.3 + h / 2, -19.3, WR); x += w + 0.04; } }
  box(9.8, 0.22, 1.5, DARKWOOD, 632.6, 9.31, -19.25, WR); box(7.8, 1.7, 0.14, '#c81e1e', 632.6, 5.2, -18.42, WR); const s = label('LIBRARY', 7.4, 1.3, { bg: '#fffdf2', fg: '#c81e1e' }); s.position.set(632.6, 5.2, -18.33); WR.add(s); box(10.6, 0.3, 0.16, STEEL, 632.6, 5.2, -18.52, WR);
  const a = sign('QUIET\nPLEASE', 6.4, 2.8, { fg: '#2f9d55' }); a.position.set(619, 8.6, -19.9); WR.add(a); const b = sign('GOLD\nSTARS', 5.4, 3.6, { fg: '#d99a00' }); b.position.set(619, 12.6, -19.9); WR.add(b); }
// east wall with pupils' art, west wall with three windows
nos(box(0.6, 17, 31.2, CREAM, 640.3, 8.5, -5, WE)); nos(box(0.2, 3, 30, SAGE, 639.95, 1.5, -5, WE));
// coat hooks with name tags (no hook for Nell Avery)
const HOOKN = ['ZARA', 'DASH', 'MILO', 'MOCHI', 'PIP', 'JUNE'], HOOKZ = (i) => -14 + i * 3.1, HOOKC = ['#8a3fd1', '#e03131', '#ff8a1f', '#ff9ec4', '#2f9d55', '#2a74f0'];
box(0.24, 1.0, 18.6, DARKWOOD, 639.88, 7.6, -6.25, WE);
HOOKN.forEach((n, i) => { const z = HOOKZ(i); rb(0.5, 0.18, 0.18, M('#d7dbe6', { metalness: 0.6, roughness: 0.3 }), 639.55, 7.2, z, WE, 0.06); const l = label(n, 2.5, 0.8, { bg: '#fffdf2', fg: '#1b1b22' }); l.position.set(639.74, 8.6, z); l.rotation.y = -PI / 2; WE.add(l);
  if (i !== 2) { rb(0.5, 3.4, 2.0, { fab: 'fleece', c: HOOKC[i] }, 639.42, 5.3, z, WE, 0.2); rb(0.52, 0.7, 1.0, { fab: 'fleece', c: HOOKC[i] }, 639.42, 7.05, z, WE, 0.15); } });
nos(box(0.6, 4, 31.2, CREAM, 599.7, 2, -5, WW)); nos(box(0.6, 5, 31.2, CREAM, 599.7, 14.5, -5, WW)); nos(box(0.2, 3, 30, SAGE, 600.05, 1.5, -5, WW));
for (const [za, zb] of [[-20.6, -16], [-9, -7], [0, 2], [9, 10.6]]) nos(box(0.6, 8, zb - za, CREAM, 599.7, 8, (za + zb) / 2, WW));
for (const zc of [-12.5, -3.5, 5.5]) { box(0.9, 0.3, 7.4, WHITE, 599.7, 4.1, zc, WW); box(0.9, 0.3, 7.4, WHITE, 599.7, 11.9, zc, WW); box(0.24, 7.6, 0.24, WHITE, 599.7, 8, zc, WW); box(0.24, 0.24, 7, WHITE, 599.7, 8, zc, WW); for (const s of [-1, 1]) box(0.9, 7.6, 0.3, WHITE, 599.7, 8, zc + s * 3.55, WW); }
// outside the windows: grass, the road the bus comes down, trees
nos(box(300, 0.4, 420, TX.grass, 449.6, -0.6, -5)); nos(box(11, 0.1, 420, TX.asphalt, 587, -0.36, -5));
for (let z = -200; z < 200; z += 8) nos(box(0.4, 0.02, 3.4, '#ffd43b', 587, -0.3, z)); for (const dx of [-5.1, 5.1]) nos(box(0.25, 0.02, 420, '#f1f1f1', 587 + dx, -0.3, -5));
for (const dx of [-6.6, 6.6]) box(1.6, 0.14, 420, TX.walk, 587 + dx * 1.06, -0.34, -5);
for (const [x, z, s] of [[572, -24, 1.3], [570, -6, 1.1], [573, 14, 1.2], [561, 4, 1.4], [558, -16, 1.2], [566, 30, 1.3], [564, -40, 1.2]]) tree(x, z, s);
for (const [x, z, s] of [[576, -14, 1.0], [575.4, 5, 1.2], [577, 22, 0.9]]) bush(x, z, s, '#2a8a52');
{ const r = rng(91); for (let i = 0; i < 64; i++) pine(538 + (i % 2) * 7 + r() * 3, -150 + i * 4.6 + r() * 2, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
// teacher's desk
box(6, 0.25, 2.6, DARKWOOD, 607.5, 2.6, 5.5); box(6, 2.4, 0.16, DARKWOOD, 607.5, 1.25, 4.34); for (const s of [-1, 1]) box(0.16, 2.48, 2.4, DARKWOOD, 607.5 + s * 2.9, 1.24, 5.5);
const TDESK = [607.5, 2.725, 5.5];
// pupils' desks and stools
const SEATS = { mochi: [615.8, 0], dash: [624.2, 0], zara: [615.8, -5.5], milo: [624.2, -5.5], k1: [615.8, -11], k2: [624.2, -11], nell: [620, -16.5] }, DESKY = 1.78, SEATY = 0.52;
function mkStool(g) { box(1.8, 0.24, 1.3, DESKW, 0, SEATY - 0.12, -0.2, g); for (const sx of [-0.72, 0.72]) for (const sz of [-0.7, 0.3]) cyl(0.09, SEATY - 0.24, STEEL, sx, (SEATY - 0.24) / 2, sz, g, 8); return g; }
function mkDesk(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(4.3, 0.16, 2.1, DESKW, 0, DESKY - 0.08, 1.85, g); for (const s of [-1, 1]) box(0.14, DESKY - 0.16, 1.9, STEEL, s * 2.08, (DESKY - 0.16) / 2, 1.85, g); box(4.0, 0.8, 0.12, DESKW, 0, 1.1, 2.78, g); return g; }
const DSTOOL = mkStool(new THREE.Group()); scene.add(DSTOOL);
for (const k in SEATS) { const [x, z] = SEATS[k]; mkDesk(x, z); if (k !== 'dash') { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); mkStool(g); } }
// sit on something whose top is at `top`: thighs level, shins down
const ZSKIRT = zara.body.children.find(m => m.isMesh && Math.abs(localBox(m).h.z - 0.65) < 0.01 && Math.abs(localBox(m).h.y - 0.2) < 0.01);
function sitOn(c, x, z, ry, top) { Fl(c, x, top + 1.02, z, 0, ry, 0); sitP(c, 1.5); c.aR.sh.rotation.z = 0.03; c.aL.sh.rotation.z = -0.03; if (c === zara) { ZSKIRT.scale.z = 0.7; ZSKIRT.position.z = -0.12; } return c; }
const KID = { mochi: () => mochi, dash: () => dash, zara: () => zara, milo: () => milo, k1: () => k1, k2: () => k2, nell: () => milo };
const seat = (k) => { const [x, z] = SEATS[k]; return sitOn(KID[k](), x, z, 0, SEATY); };

// ---------- test papers ----------
const HAND = '900 30px "Comic Sans MS", "Chalkboard SE", Cap, sans-serif';
const QS = ['2 + 2 =', '3 + 1 =', '5 - 1 =', '1 + 1 =', '4 + 4 =', '9 - 3 =', '6 + 1 =', '7 - 2 =', '3 + 3 =', '8 + 1 ='], RIGHT = ['4', '4', '4', '2', '8', '6', '7', '5', '6', '9'], WRONG = ['PURPLE', 'FISH', 'NO', '11?', 'SOUP', 'TUESDAY', 'A HAT', 'MAYBE', 'DOG', '???'];
const PTEX = {};
// mode: blank | zero (silly answers, marked 0) | right (all correct, unmarked) | one (first answer only) | hundred
function paperTex(mode, name = '') { const key = mode + ':' + name; if (PTEX[key]) return PTEX[key]; return PTEX[key] = canvasTex(360, 512, (g, W2, H2) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#1b1b22'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '900 34px Cap, sans-serif'; g.fillText('FRIDAY TEST', W2 / 2, 30);
    g.textAlign = 'left'; g.font = '900 24px Cap, sans-serif'; g.fillText('NAME:', 18, 74); g.fillRect(100, 86, 230, 3); const pen = '#2a4ad0'; g.fillStyle = pen; g.font = HAND; g.fillText(name, 108, 70);
    const ans = { zero: WRONG, right: RIGHT, hundred: RIGHT, one: ['4'] }[mode] || [];
    QS.forEach((q, i) => { const y = 122 + i * 37; g.fillStyle = '#1b1b22'; g.font = '900 24px Cap, sans-serif'; g.fillText(`${i + 1}.  ${q}`, 18, y); g.fillStyle = '#b9bcc8'; g.fillRect(150, y + 13, 150, 2); if (ans[i]) { g.fillStyle = pen; g.font = HAND; g.fillText(ans[i], 156, y - 2); }
      if (mode === 'zero') { g.strokeStyle = '#e03131'; g.lineWidth = 5; g.beginPath(); g.moveTo(310, y - 11); g.lineTo(334, y + 11); g.moveTo(334, y - 11); g.lineTo(310, y + 11); g.stroke(); }
      if (mode === 'hundred') { g.strokeStyle = '#e03131'; g.lineWidth = 5; g.beginPath(); g.moveTo(308, y); g.lineTo(318, y + 11); g.lineTo(338, y - 13); g.stroke(); } });
    const big = { zero: '0', hundred: '100' }[mode]; if (big) { g.save(); g.translate(262, 56); g.rotate(-0.2); g.strokeStyle = '#e03131'; g.fillStyle = '#e03131'; g.lineWidth = 6; g.font = '900 60px Cap, sans-serif'; g.textAlign = 'center'; g.fillText(big, 0, 4); g.beginPath(); g.ellipse(0, 2, big.length * 20 + 26, 38, 0, 0, 7); g.stroke(); g.restore(); } }); }
const PNAME = { mochi: 'MOCHI', dash: 'DASH', zara: 'ZARA', milo: 'MILO', k1: 'PIP', k2: 'JUNE' };
function mkPaper() { const g = new THREE.Group(); scene.add(g); box(1.26, 0.03, 1.8, '#fffdf6', 0, 0, 0, g); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.8), new THREE.MeshStandardMaterial({ map: paperTex('blank', ''), roughness: 0.8 })); m.rotation.set(-PI / 2, 0, PI); m.position.y = 0.022; g.add(m); g.userData.face = m; return g; }
const PAPERS = {}; for (const k in SEATS) PAPERS[k] = mkPaper(); const MK = [mkPaper(), mkPaper(), mkPaper(), mkPaper()];
function paper(k, mode, name, dx = 0, dz = 0, ry = 0) { const p = typeof k === 'string' ? PAPERS[k] : k; p.visible = true; p.userData.face.material.map = paperTex(mode, name ?? (typeof k === 'string' ? PNAME[k] : '')); if (typeof k === 'string') { p.position.set(SEATS[k][0] + dx, DESKY + 0.016, SEATS[k][1] + 1.8 + dz); p.rotation.set(0, ry, 0); } return p; }
const allPapers = (mode) => { for (const k in SEATS) paper(k, typeof mode === 'function' ? mode(k) : mode); };
// the note, a pencil, flash card, bribe, books
const NOTE = new THREE.Group(); scene.add(NOTE); box(0.8, 0.05, 0.34, '#fff3a8', 0, 0, 0, NOTE);
const NOTEC = new THREE.Group(); scene.add(NOTEC); box(2.0, 0.03, 1.3, '#fff3a8', 0, 0, 0, NOTEC); { const l = label('GET THEM\nALL RIGHT', 2.0, 1.3, { bg: '#fff3a8', fg: '#2a4ad0' }); l.rotation.set(-PI / 2, 0, PI); l.position.y = 0.022; NOTEC.add(l); }
const PENCIL = new THREE.Group(); scene.add(PENCIL); cyl(0.07, 1.0, '#ffd43b', 0, 0.6, 0, PENCIL, 8); cyl(0.07, 0.2, '#f3c9a0', 0, 0.1, 0, PENCIL, 8, 0.01); cyl(0.075, 0.14, '#ff9ec4', 0, 1.17, 0, PENCIL, 8);
const CARD = new THREE.Group(); scene.add(CARD); box(2.6, 1.8, 0.06, '#ffffff', 0, 0, 0, CARD); { const l = label('2 + 2 = 5', 2.6, 1.8, { bg: '#ffffff', fg: '#e03131', border: '#e03131' }); l.position.z = 0.04; CARD.add(l); }
const LOLLY = new THREE.Group(); scene.add(LOLLY); cyl(0.06, 1.3, '#ffffff', 0, 0.3, 0, LOLLY, 8); { const m = cyl(0.55, 0.16, M('#ff5fa2', { roughness: 0.3 }), 0, 1.4, 0, LOLLY, 20); m.rotation.x = PI / 2; const n = cyl(0.3, 0.2, M('#ffffff', { roughness: 0.3 }), 0, 1.4, 0, LOLLY, 16); n.rotation.x = PI / 2; }
function mkBooks(n, seed = 1) { const g = new THREE.Group(); scene.add(g); const r = rng(seed), cols = ['#e03131', '#2a74f0', '#ffd43b', '#2f9d55', '#8a3fd1', '#ff8a1f']; for (let i = 0; i < n; i++) { const b = box(1.35, 0.3, 1.0, cols[(i + seed) % 6], (r() - 0.5) * 0.12, 0.15 + i * 0.3, (r() - 0.5) * 0.1, g); b.rotation.y = (r() - 0.5) * 0.3; box(1.25, 0.2, 0.06, '#fffdf2', b.position.x, b.position.y, b.position.z + 0.5, g).rotation.y = b.rotation.y; } return g; }
const BOOKS = mkBooks(6, 1), BOOKS2 = mkBooks(7, 4);
// an open book for reading while walking (held in front of the chest)
function mkRead(c) { const g = new THREE.Group(); scene.add(g); for (const s of [-1, 1]) { const b = box(0.8, 1.1, 0.08, c, s * 0.41, 0, 0, g); b.rotation.y = -s * 0.25; const p = box(0.72, 1.0, 0.04, '#fffdf2', s * 0.41, 0, -0.06, g); p.rotation.y = -s * 0.25; } return g; }
const READS = [mkRead('#e03131'), mkRead('#2a74f0'), mkRead('#2f9d55'), mkRead('#8a3fd1'), mkRead('#ff8a1f')];
function reading(c, i, t = 0) { for (const [l, s] of [[c.aR, 1], [c.aL, -1]]) { l.sh.rotation.set(-0.75, 0, s * 0.02); l.el.rotation.set(-0.7, 0, 0); } c.neck.rotation.x = 0.3; c.root.updateWorldMatrix(true, false); const b = READS[i], ry = c.root.rotation.y, p = c.body.localToWorld(new THREE.Vector3(0, 1.62, 2.32)); b.visible = true; b.position.copy(p); b.rotation.set(-0.5, ry + PI, 0, 'YXZ'); return b; }
// easel with Zara's diagram (schoolyard)
const EASEL = new THREE.Group(); EASEL.position.set(116, 0.12, -25.4); EASEL.scale.setScalar(1.1); scene.add(EASEL); for (const s of [-1, 1]) { const l = box(0.22, 8.4, 0.22, WOOD, s * 2.3, 4.1, 0.0, EASEL); l.rotation.z = -s * 0.12; } { const b = box(0.22, 8.2, 0.22, WOOD, 0, 4.0, -1.5, EASEL); b.rotation.x = -0.36; }
box(6.6, 4.8, 0.14, '#ffffff', 0, 5.2, 0.24, EASEL); box(6.8, 0.2, 0.5, WOOD, 0, 2.72, 0.34, EASEL);
{ const t = canvasTex(1024, 744, (g, W2, H2) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W2, H2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1b1b22'; g.font = '900 74px Cap, sans-serif'; g.fillText('HOW TO BE WRONG', W2 / 2, 62);
    const bx = (x, y, w, h, c, txt, fs = 60) => { g.fillStyle = c; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 22); g.fill(); g.lineWidth = 8; g.strokeStyle = '#1b1b22'; g.stroke(); g.fillStyle = '#1b1b22'; g.font = `900 ${fs}px Cap, sans-serif`; g.fillText(txt, x, y + 4); };
    const ar = (x0, y0, x1, y1) => { g.strokeStyle = '#e03131'; g.lineWidth = 12; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); g.fillStyle = '#e03131'; g.beginPath(); g.moveTo(x1 + 26 * Math.cos(a), y1 + 26 * Math.sin(a)); g.lineTo(x1 + 26 * Math.cos(a + 2.4), y1 + 26 * Math.sin(a + 2.4)); g.lineTo(x1 + 26 * Math.cos(a - 2.4), y1 + 26 * Math.sin(a - 2.4)); g.fill(); };
    bx(190, 230, 300, 120, '#a8d8ff', '2 + 2'); ar(350, 230, 470, 230); bx(640, 230, 300, 120, '#ffe27a', 'THINK: 4', 54); ar(640, 300, 640, 400); bx(640, 480, 420, 120, '#ffc0d6', 'DO NOT SAY IT', 48); ar(420, 480, 330, 560); bx(230, 620, 380, 150, '#d9a8ff', 'PURPLE', 80); ar(800, 560, 860, 640); g.fillStyle = '#1b1b22'; g.font = '900 40px Cap, sans-serif'; g.fillText('(SMILE)', 880, 690); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.65), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); m.position.set(0, 5.2, 0.33); EASEL.add(m); }
// Mister Pell's own study book (propped on a desk at the very end)
const PBOOK = new THREE.Group(); scene.add(PBOOK); box(1.9, 2.5, 0.3, '#2a74f0', 0, 1.25, 0, PBOOK); { const l = label('RULES\nFOR\nBEGINNERS', 1.7, 2.3, { bg: '#2a74f0', fg: '#ffffff' }); l.position.set(0, 1.25, 0.16); PBOOK.add(l); }

// ---------- the bus: a driver's seat and exactly one passenger seat. Forward is local +z ----------
const BUSG = new THREE.Group(); scene.add(BUSG); const BUSY = M('#ffc61a', { roughness: 0.45 }), BUSK = '#1b1b22', BFL = 1.3;
{ const B = BUSG; box(5.2, 0.3, 10, BUSY, 0, BFL - 0.15, 0, B); for (const sx of [-1, 1]) for (const sz of [-3.2, 3.2]) { const w = cyl(0.85, 0.6, '#22242e', sx * 2.62, 0.85, sz, B, 18); w.rotation.z = PI / 2; const h = cyl(0.4, 0.64, '#d7dbe6', sx * 2.62, 0.85, sz, B, 12); h.rotation.z = PI / 2; }
  box(0.14, 2.0, 10, BUSY, -2.53, BFL + 1.0, 0, B); box(0.14, 2.0, 4.3, BUSY, 2.53, BFL + 1.0, -2.85, B); box(0.14, 2.0, 3.0, BUSY, 2.53, BFL + 1.0, 3.5, B);            // sides (door gap on one side)
  for (const sx of [-1, 1]) box(0.06, 0.34, 10.02, BUSK, sx * 2.6, BFL + 0.75, 0, B).castShadow = false;
  box(5.2, 2.6, 0.5, BUSY, 0, BFL + 1.3, 4.9, B); box(5.2, 2.0, 0.3, BUSY, 0, BFL + 1.0, -4.9, B); box(5.5, 0.5, 0.4, '#d7dbe6', 0, BFL + 0.1, 5.3, B); box(5.5, 0.5, 0.4, '#d7dbe6', 0, BFL + 0.1, -5.2, B);
  for (const sx of [-1, 1]) { const l = cyl(0.42, 0.2, M('#fff6c8', { emissive: '#ffe9a0', emissiveIntensity: 0.6 }), sx * 1.7, BFL + 1.2, 5.2, B, 16); l.rotation.x = PI / 2; } box(2.0, 0.9, 0.12, '#2b2d42', 0, BFL + 1.2, 5.18, B);
  for (const [sx, sz] of [[-1, 4.9], [1, 4.9], [-1, -4.9], [1, -4.9], [-1, 0.2], [1, 0.2]]) box(0.3, 4.6, 0.3, BUSY, sx * 2.45, BFL + 4.3, sz, B);
  box(5.7, 0.4, 10.6, BUSY, 0, BFL + 6.8, 0, B); box(4.4, 1.0, 0.3, BUSK, 0, BFL + 7.5, 5.0, B); const d = label('AWAY', 4.2, 0.86, { bg: '#1b1b22', fg: '#ffd43b' }); d.position.set(0, BFL + 7.5, 5.17); B.add(d);
  for (const sx of [-1, 1]) { const l = label('SCHOOL BUS', 5.6, 1.0, { bg: '#ffc61a', fg: '#1b1b22' }); l.position.set(sx * 2.61, BFL + 1.45, sx > 0 ? -2.85 : -1.6); l.rotation.y = sx * PI / 2; l.scale.x = sx > 0 ? 0.72 : 1; B.add(l); }
  // driver's seat, wheel, the one seat
  box(1.8, 0.52, 1.3, '#2b2d42', 0, BFL + 0.26, 1.4, B); box(1.8, 2.6, 0.15, '#2b2d42', 0, BFL + 1.82, 0.17, B);
  const col = cyl(0.08, 1.7, '#2b2d42', 0, BFL + 2.2, 4.2, B, 8); col.rotation.x = -0.7; const wh = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.1, 8, 20), M('#2b2d42')); wh.position.set(0, BFL + 2.85, 3.66); wh.rotation.x = -0.7; wh.castShadow = true; B.add(wh);
  box(1.8, 0.52, 1.3, M('#e03131', { roughness: 0.5 }), 0, BFL + 0.26, -2.6, B); box(1.8, 2.9, 0.15, M('#e03131', { roughness: 0.5 }), 0, BFL + 1.97, -4.0, B);
  const st = label('TOP KID', 1.6, 0.6, { bg: '#ffd43b', fg: '#1b1b22' }); st.position.set(0, BFL + 2.9, -3.895); B.add(st); box(1.7, 0.7, 0.05, '#ffd43b', 0, BFL + 2.9, -3.93, B); }
const BSEAT = { drive: 1.6, top: -2.4 };
function bus(x, y, z, ry = 0) { BUSG.visible = true; BUSG.position.set(x, y, z); BUSG.rotation.set(0, ry, 0); }
function aboard(c, which = 'drive') { const e = new THREE.Euler(0, BUSG.rotation.y, 0), p = new THREE.Vector3(0, BFL + SEATY + 1.02, BSEAT[which]).applyEuler(e).add(BUSG.position); Fl(c, p.x, p.y, p.z, 0, BUSG.rotation.y, 0); sitP(c, 1.5); c.aR.sh.rotation.z = 0.03; c.aL.sh.rotation.z = -0.03; return c; }

// ---------- lights, hand props, reset ----------
const fillL = new THREE.PointLight('#fff2dc', 0, 60, 1.2); scene.add(fillL);
const fill = (x, y, z, i = 40, col = '#fff2dc') => { fillL.position.set(x, y, z); fillL.intensity = i; fillL.color.set(col); };
const handOf = (c, arm = 'aR', d = 1.12) => { c[arm].el.updateWorldMatrix(true, false); return c[arm].el.localToWorld(new THREE.Vector3(0, -d, 0)); };
const SMARTP = [DSTOOL, NOTE, NOTEC, PENCIL, CARD, LOLLY, BOOKS, BOOKS2, PBOOK, BUSG, ...READS, ...MK, ...Object.values(PAPERS)]; DYNP.push(...SMARTP);
function smartReset() { SMARTP.forEach(o => { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }); DSTOOL.visible = true; DSTOOL.position.set(SEATS.dash[0], 0, SEATS.dash[1]); chalk(['GOOD MORNING']); rule(0); fillL.intensity = 0; ZSKIRT.scale.z = 1; ZSKIRT.position.z = 0; [WF, WR, WE, WW].forEach(g => g.visible = true); }
// the classroom's fourth wall: whichever wall the camera has backed through is not drawn
function smartPost() { const p = camera.position; if (p.x < 560 || p.x > 680) return; WF.visible = p.z < 9.5; WR.visible = p.z > -19.5; WE.visible = p.x < 639.5; WW.visible = p.x > 600.5;
  // nothing in the classroom casts a wall shadow, so the key light always comes from behind the camera's left shoulder
  const d = camera.getWorldDirection(new THREE.Vector3()); d.y = 0; d.normalize(); const tp = sun.target.position; sun.position.set(tp.x - d.x * 36 + d.z * 30, 60, tp.z - d.z * 36 - d.x * 30); }
// sign by the school walk
{ const g = new THREE.Group(); g.position.set(78.4, 0.3, -12.6); scene.add(g); cyl(0.14, 4.4, '#8d93a8', 0, 2.2, 0, g, 10); const sg = sign('CLASS PHOTO\nEVERY MORNING', 3.6, 2.4); sg.position.set(0, 5.4, 0.1); g.add(sg); }
[PENCIL, NOTE, MK[0]].forEach(o => o.traverse(m => { m.userData.noCollide = true; }));

// the yard floor was one 34 x 26 polygon and dropped out for a frame at one camera position; it is now tiled
{ const pad = scene.children.find(o => o.isMesh && Math.abs(o.position.x - YARD.x) < 0.01 && Math.abs(o.position.z - YARD.z) < 0.01 && Math.abs(o.position.y - 0.06) < 0.01); pad.geometry = new THREE.BoxGeometry(34, 0.12, 26, 17, 1, 13); }
// far-away sets (Milo's hall, the classroom) are drawn only while the camera is inside them, and the town is not drawn from inside the classroom
scene.updateMatrixWorld(true);
{ const moving = new Set([rain, ST.root, ...DYNP, ...ALL.map(c => c.root)]);
  for (const o of scene.children) { if (!(o.isMesh || o.isGroup) || moving.has(o)) continue; const bb = new THREE.Box3().setFromObject(o); if (bb.isEmpty()) continue; const cx = (bb.min.x + bb.max.x) / 2, L = cx > 360 && cx < 432 ? 1 : cx >= 432 ? 2 : 3; o.traverse(m => m.layers.set(L)); } }
function farSets() { const x = camera.position.x; camera.layers.set(0); if (x > 360 && x < 432) camera.layers.enable(1); if (x > 500) camera.layers.enable(2); else camera.layers.enable(3); }
