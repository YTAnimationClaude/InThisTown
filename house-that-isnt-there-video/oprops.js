// ====================== THE HOUSE THAT ISN'T THERE: props and sets ======================
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
const GLOW = (c0 = 'rgba(255,255,240,1)', c1 = 'rgba(255,220,120,0.55)') => new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, c0); r.addColorStop(0.22, c0); r.addColorStop(0.4, c1); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false });
const noHit = (m) => { m.traverse(o => { o.userData.noCollide = true; }); return m; };
// handwriting: the house writes in a neat old italic, the kids in a round print
for (const [f, fam, st, wt] of [['nunito-latin-600-italic', 'Ink', 'italic', '600'], ['nunito-latin-700-normal', 'Kid', 'normal', '700']]) { const ff = new FontFace(fam, `url(node_modules/@fontsource/nunito/files/${f}.woff2)`, { style: st, weight: wt }); await ff.load(); document.fonts.add(ff); }

// ---------- Milo's living room: door frames that cover the wall edges, the window, curtains ----------
for (const s of [-1, 1]) box(0.7, 9.9, 1.0, WHITE, 391.5 + s * 2.6, 4.95, -8.1); box(6.0, 0.8, 1.0, WHITE, 391.5, 9.75, -8.1);
inDoor.position.x = 389.3; inDoor.scale.x = 4.4 / 4.8;
const WX0 = 398.5, WX1 = 409.5, WY0 = 3.3, WY1 = 9.3, WXC = 404;
for (const x of [WX0, WX1]) box(0.6, WY1 - WY0 + 0.6, 1.3, WHITE, x, (WY0 + WY1) / 2, -8.35); box(WX1 - WX0 + 1.4, 0.5, 1.7, WHITE, WXC, WY0 - 0.05, -8.3); box(WX1 - WX0 + 1.0, 0.6, 1.3, WHITE, WXC, WY1 + 0.1, -8.35);
{ const CL = { fab: 'planks', c: '#f6e7c8', bump: 1.5 }; const seg = (xa, xb, ya, yb) => box(xb - xa, yb - ya, 0.2, CL, (xa + xb) / 2, (ya + yb) / 2, -8.74);
  seg(394.4, WX0, -0.2, 23.4); seg(WX0, WX1, -0.2, WY0); seg(WX0, WX1, WY1, 23.4); seg(WX1, 420, -0.2, 23.4); seg(380, 388.6, -0.2, 23.4); seg(388.6, 394.4, 10.2, 23.4);
  const rf = box(44, 0.5, 6.6, { fab: 'roof', c: '#3f66b8', bump: 2.2 }, 400, 24.6, -11.9); rf.rotation.x = -0.45;
  box(WX1 - WX0 + 0.4, 0.6, 0.8, DARKWOOD, WXC, WY0 - 0.9, -9.2); for (let k = 0; k < 18; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), M(['#ff5d8f', '#ffd43b', '#ffffff'][k % 3])); b.position.set(WX0 + 0.5 + k * 0.6, WY0 - 0.5, -9.25); scene.add(b); } }
const BIRDH = new THREE.Group(); BIRDH.position.set(WXC + 9.5, 0, -13.2); scene.add(BIRDH); cyl(0.14, 5.2, '#5a3a22', 0, 2.35, 0, BIRDH, 8); box(1.5, 1.3, 1.3, { fab: 'planks', c: '#3f8fd6', bump: 1.2 }, 0, 5.6, 0, BIRDH);
for (const s of [-1, 1]) { const r = box(1.25, 0.16, 1.7, '#c0392b', s * 0.47, 6.55, 0, BIRDH); r.rotation.z = -s * 0.7; } { const h = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: '#15151c' })); h.rotation.y = PI; h.position.set(0, 5.75, -0.66); BIRDH.add(h); cyl(0.05, 0.5, '#5a3a22', 0, 5.2, -0.85, BIRDH, 6).rotation.x = PI / 2; }
const ROD = cyl(0.12, 13.4, '#5a3a22', WXC, WY1 + 1.0, -7.5, scene, 10); ROD.rotation.z = PI / 2;
const CURT = [-1, 1].map(s => { const m = rb(1, 6.9, 0.28, { fab: 'stripes', c: '#c8553d', c2: '#b84a34', n: 6 }, 0, WY1 + 0.9 - 3.45, -7.48, scene, 0.1); m.userData.s = s; return m; });
function curtains(k) { for (const m of CURT) { const w = lerp(1.5, 5.7, k); m.scale.x = w; m.position.x = WXC + m.userData.s * (6.2 - w / 2); } }   // k: 0 open .. 1 closed
// knitting for Grandma: needles and a growing scarf
const KNIT = new THREE.Group(); gran.body.add(KNIT); { const Y = { fab: 'knit', c: '#ff6f91' }; KNIT.add(at(rbox(1.0, 0.1, 1.3, Y, 0.04), 0, 0.57, 0.98), at(rbox(1.0, 1.15, 0.1, Y, 0.04), 0, 0.04, 1.66));
  const n1 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), -0.5, -0.9, 0.2, 0.3, 0, 0.6), n2 = at(rbox(0.07, 1.5, 0.07, '#d7dbe6', 0.03), 0.5, -0.9, 0.2, 0.3, 0, -0.6); gran.aR.el.add(n1); gran.aL.el.add(n2); KNIT.userData.n = [n1, n2]; }
// ---------- the street outside the living-room window ----------
scene.traverse(m => { if (m.isMesh && m.material === OUTM) m.visible = false; });
{ const X = 391.5; box(200, 0.3, 90, TX.grass, 400, -0.4, -62); box(40, 0.3, 8.3, TX.grass, 418.5, -0.4, -12.85); box(8, 0.3, 8.3, TX.grass, 380.5, -0.4, -12.85);
  box(200, 0.3, 4.6, TX.walk, 400, -0.1, -19.1); box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -21.7); box(200, 0.12, 12, TX.asphalt, 400, -0.2, -28); for (let x = 303.5; x < 500; x += 8) box(3.4, 0.02, 0.4, '#ffd43b', x, -0.13, -28).castShadow = false;
  for (const z of [-22.6, -33.4]) box(200, 0.02, 0.25, '#f1f1f1', 400, -0.13, z).castShadow = false;
  box(200, 0.45, 0.5, { fab: 'concrete', c: '#b9bcc6', bump: 1 }, 400, -0.03, -34.3); box(200, 0.3, 4.2, TX.walk, 400, -0.1, -36.7); mailbox(X + 5.2, -18.2, '#ff8a1f'); lamp(X + 26, -20.4); lamp(X - 12, -20.4);
  for (const [hx, wall, roof, door] of [[X - 21, '#e9d8a6', '#5b4a8a', '#3f7d5a'], [X + 12.5, '#9fc5e8', '#4a5568', '#f4f1e8'], [X + 44, '#d9c2ef', '#7443e0', '#ffd43b']]) { const g = new THREE.Group(); g.position.set(hx, 0, -52); scene.add(g);
    box(18, 10, 12, { fab: 'planks', c: wall, bump: 1.5 }, 0, 5, 0, g); for (const s of [-1, 1]) { const r = box(12, 0.5, 14, { fab: 'roof', c: roof, bump: 2.2 }, s * 5, 12.9, 0, g); r.rotation.z = -s * 0.6; }
    { const sh = new THREE.Shape(); sh.moveTo(-9.2, 10); sh.lineTo(9.2, 10); sh.lineTo(0, 16.3); sh.closePath(); const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false }), M(wall, { roughness: 0.9 })); gb.position.z = -6; gb.castShadow = gb.receiveShadow = true; g.add(gb); }
    box(3.4, 6.4, 0.3, { fab: 'planks', c: door, bump: 1.2 }, 0, 3.2, 6.1, g); rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 1.2, 3.1, 6.35, g, 0.12);
    for (const s of [-1, 1]) { box(3.5, 4, 0.3, WHITE, s * 5.4, 5.6, 6.05, g); box(2.9, 3.4, 0.2, WIN, s * 5.4, 5.6, 6.18, g); } }
  for (const [x, z, s] of [[X - 34, -44, 1.3], [X - 4, -47, 1.2], [X + 28, -45, 1.3], [X + 58, -46, 1.2], [X - 10, -70, 1.5], [X + 26, -72, 1.4], [X + 60, -68, 1.5]]) tree(x, z, s);
  const r = rng(51); for (let i = 0; i < 46; i++) pine(X - 110 + i * 5 + r() * 2, -84 - r() * 16, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#236f4c'); }
const SUNM = GLOW(); const SUN1 = new THREE.Sprite(SUNM); SUN1.scale.setScalar(34); SUN1.position.set(431, 47, -160); scene.add(SUN1);

// ---------- paper: envelopes and letters, drawn on canvas ----------
const INK = '#1d2a5a', OLD = '#f1e2bd', PENCIL = '#3b3d48';
function agedPaper(g, W, H, base = OLD) { g.fillStyle = base; g.fillRect(0, 0, W, H); const r = rng(W + H); for (let i = 0; i < 18; i++) { const x = r() * W, y = r() * H, s = 20 + r() * 70, gr = g.createRadialGradient(x, y, 2, x, y, s); gr.addColorStop(0, 'rgba(150,110,50,0.12)'); gr.addColorStop(1, 'rgba(150,110,50,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, 2 * s, 2 * s); }
  const e = g.createLinearGradient(0, 0, W, 0); e.addColorStop(0, 'rgba(120,80,30,0.18)'); e.addColorStop(0.08, 'rgba(120,80,30,0)'); e.addColorStop(0.92, 'rgba(120,80,30,0)'); e.addColorStop(1, 'rgba(120,80,30,0.18)'); g.fillStyle = e; g.fillRect(0, 0, W, H); }
function writeLines(g, lines, x, y, lh, font, color, o = {}) { g.font = font; g.fillStyle = color; g.textBaseline = 'alphabetic'; g.textAlign = o.align || 'left'; const r = rng(lines.length * 17 + 3);
  lines.forEach((l, i) => { if (!o.wobble) { g.fillText(l, x + (o.indent && o.indent[i] || 0), y + i * lh); return; } let cx = x + (o.indent && o.indent[i] || 0); for (const ch of l) { g.save(); g.translate(cx, y + i * lh + (r() - 0.5) * o.wobble); g.rotate((r() - 0.5) * 0.12); g.fillText(ch, 0, 0); g.restore(); cx += g.measureText(ch).width * 1.02; } }); }
// an envelope: one thin box, the address on its front face, the flap on the back
function mkEnv(draw, o = {}) { const paper = o.paper || '#fffdf2';
  const front = canvasTex(512, 332, (g, W, H) => { if (o.aged) agedPaper(g, W, H, paper); else { g.fillStyle = paper; g.fillRect(0, 0, W, H); } g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
    if (o.stamp !== false) { g.fillStyle = o.stampC || '#e03131'; g.fillRect(W - 112, 24, 82, 96); g.strokeStyle = '#fffdf2'; g.lineWidth = 5; g.setLineDash([6, 5]); g.strokeRect(W - 108, 28, 74, 88); g.setLineDash([]); g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(W - 71, 72, 18, 0, 7); g.fill(); } draw(g, W, H); });
  const back = canvasTex(256, 166, (g, W, H) => { if (o.aged) agedPaper(g, W, H, paper); else { g.fillStyle = paper; g.fillRect(0, 0, W, H); } g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(4, 4); g.lineTo(W / 2, H * 0.62); g.lineTo(W - 4, 4); g.stroke();
    if (o.seal) { g.fillStyle = '#a3262e'; g.beginPath(); g.arc(W / 2, H * 0.6, 22, 0, 7); g.fill(); g.fillStyle = '#c9414a'; g.font = '900 22px Cap'; g.textAlign = 'center'; g.fillText('13', W / 2, H * 0.6 + 8); } });
  const side = M(paper, { roughness: 0.85 }); const m = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.84, 0.03), [side, side, side, side, new THREE.MeshStandardMaterial({ map: front, roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: back, roughness: 0.8 })]);
  m.castShadow = true; m.receiveShadow = true; const g = new THREE.Group(); g.add(m); g.visible = false; scene.add(g); return noHit(g); }
const addr = (lines, font = 'italic 600 54px Ink', col = INK, y0 = 160, lh = 62) => (g) => writeLines(g, lines, 70, y0, lh, font, col);
const ENV_TOWN = mkEnv(addr(['Number 13', 'Our Street']));                                                    // the town's letters
const ENV_MOM = mkEnv(addr(['To: Number 13', 'Our Street'], 'italic 600 56px Ink', '#2a4f9e'), { stampC: '#2f9d55' });
const ENV_OUT = mkEnv(addr(['To the Town'], 'italic 600 66px Ink', '#3a2412', 190), { aged: true, paper: OLD, stampC: '#2f6b4f', seal: true });          // Thirteen's outgoing mail
const ENV_REPLY = mkEnv(addr(['To Milo, Zara', 'and Dash'], 'italic 600 60px Ink', '#3a2412', 170, 70), { aged: true, paper: OLD, stampC: '#2f6b4f', seal: true });
const ENV_KIDS = mkEnv((g) => { writeLines(g, ['TO: NUMBER 13'], 46, 200, 0, '700 58px Kid', PENCIL, { wobble: 6 }); g.fillStyle = '#ffd43b'; g.strokeStyle = '#e0a800'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? 16 : 36, a = -PI / 2 + i * PI / 5; g.lineTo(110 + rr * Math.cos(a), 90 + rr * Math.sin(a)); } g.closePath(); g.fill(); g.stroke(); }, { stamp: true, stampC: '#2a74f0' });
// the kids' letter: big pencil print, signed, and Dash's drawing of a house drawn in dotted lines with a question mark
const KIDTEX = canvasTex(640, 832, (g, W, H) => { g.fillStyle = '#fffef8'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(80,140,220,0.35)'; g.lineWidth = 2; for (let y = 120; y < H; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.strokeStyle = 'rgba(230,80,80,0.4)'; g.beginPath(); g.moveTo(60, 0); g.lineTo(60, H); g.stroke();
  writeLines(g, ['Dear Number 13,', 'Who are you?'], 80, 112, 120, '700 64px Kid', PENCIL, { wobble: 6 }); writeLines(g, ['from Milo, Zara', 'and Dash'], 260, 352, 58, '700 42px Kid', PENCIL, { wobble: 4 });
  g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = '#e03131'; g.setLineDash([16, 14]); g.beginPath(); g.moveTo(130, 760); g.lineTo(130, 560); g.lineTo(250, 470); g.lineTo(370, 560); g.lineTo(370, 760); g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#2a74f0'; g.lineWidth = 12; g.beginPath(); g.arc(250, 600, 42, PI * 1.05, PI * 2.25); g.lineTo(250, 676); g.stroke(); g.fillStyle = '#2a74f0'; g.beginPath(); g.arc(250, 716, 9, 0, 7); g.fill();
  g.strokeStyle = '#2f9d55'; g.lineWidth = 10; g.beginPath(); g.moveTo(90, 770); g.lineTo(560, 770); g.stroke(); g.fillStyle = '#2f6f6a'; g.fillRect(452, 650, 74, 46); g.beginPath(); g.arc(489, 650, 37, PI, 0); g.fill(); g.fillStyle = '#8a5a34'; g.fillRect(482, 696, 14, 74); g.fillStyle = '#e03131'; g.fillRect(524, 610, 10, 52); g.fillRect(524, 610, 30, 22); });
// the reply: neat old handwriting on old paper
const REPLYTEX = canvasTex(640, 768, (g, W, H) => { agedPaper(g, W, H); g.strokeStyle = 'rgba(120,90,50,0.16)'; g.lineWidth = 2; for (let y = 86; y < H - 20; y += 72) { g.beginPath(); g.moveTo(30, y + 10); g.lineTo(W - 30, y + 10); g.stroke(); }
  writeLines(g, ['Dear Milo, Zara and Dash,', 'I am the house you cannot see.', 'I was here before the street was.', 'Nobody visits anymore. But every', 'morning, somebody writes. That is', 'how I know I am still here.'], 36, 86, 72, 'italic 600 37px Ink', INK);
  writeLines(g, ['Your friend, Number 13'], 250, 518, 72, 'italic 600 37px Ink', INK);
  writeLines(g, ['P.S. Please tell Dash to stop', 'standing on my tulips.'], 36, 632, 64, 'italic 600 42px Ink', '#7a1626'); });
function mkSheet(tex, w, h, paper) { const side = M(paper, { roughness: 0.85 }); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), [side, side, side, side, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), side]); m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.add(m); g.visible = false; scene.add(g); return noHit(g); }
const KIDP = mkSheet(KIDTEX, 2.0, 2.6, '#fffef8'), REPLY = mkSheet(REPLYTEX, 2.0, 2.4, OLD);
// a pencil and a crayon, laid between two points each frame
const PENCILO = new THREE.Group(); { cyl(0.075, 1.0, '#ffd43b', 0, 0.5, 0, PENCILO, 6); cyl(0.075, 0.16, '#ff8fa3', 0, 1.06, 0, PENCILO, 6); cyl(0.075, 0.2, '#f1d9a8', 0, -0.06, 0, PENCILO, 6, 0.02); } scene.add(noHit(PENCILO));
const CRAYON = new THREE.Group(); { cyl(0.1, 0.8, '#e03131', 0, 0.4, 0, CRAYON, 10); cyl(0.1, 0.18, '#c81e1e', 0, -0.06, 0, CRAYON, 10, 0.02); } scene.add(noHit(CRAYON));
const _sa = new THREE.Vector3(), _sb = new THREE.Vector3();
function stick(o, tip, end) { o.visible = true; _sa.copy(end).sub(tip); o.position.copy(tip); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _sa.normalize()); }

// ---------- Number 13: a mown lot of grass and one little mailbox ----------
{ const t = canvasTex(256, 256, (g) => { g.fillStyle = '#4cb253'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(25,95,35,0.2)'; g.fillRect(0, 0, 128, 256); const r = rng(9); for (let i = 0; i < 5000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(210,255,170,0.18)' : 'rgba(0,60,15,0.18)'; g.fillRect(r() * 256, r() * 256, 2, 4); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); const m = new THREE.Mesh(new THREE.BoxGeometry(24, 0.16, 23.25), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.position.set(0, 0, -22.375); m.receiveShadow = true; scene.add(m); }
const MBX = -3.5, MBZ = -11.6, MB = new THREE.Group(); MB.position.set(MBX, 0, MBZ); scene.add(MB);
const MBC = M('#2f6f6a', { roughness: 0.42, metalness: 0.25 }), MBC2 = M('#2f6f6a', { roughness: 0.42, metalness: 0.25, side: THREE.DoubleSide }), CREAM = '#fff3c4';
const archShape = () => { const sh = new THREE.Shape(); sh.moveTo(-0.66, 0); sh.lineTo(0.66, 0); sh.lineTo(0.66, 0.79); sh.absarc(0, 0.79, 0.66, 0, PI, false); sh.lineTo(-0.66, 0); return sh; };
box(0.4, 3.1, 0.4, WOOD, 0, 1.55, 0, MB); box(1.0, 0.14, 2.0, WOOD, 0, 3.17, 0, MB); box(1.32, 0.08, 2.3, MBC, 0, 3.28, 0, MB);
for (const s of [-1, 1]) box(0.07, 0.75, 2.3, MBC, s * 0.625, 3.695, 0, MB);
{ const a = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 2.3, 32, 1, true, PI / 2, PI), MBC2); a.rotation.x = PI / 2; a.position.set(0, 4.07, 0); a.castShadow = a.receiveShadow = true; MB.add(a);
  const bk = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(), { depth: 0.07, bevelEnabled: false, curveSegments: 16 }), MBC); bk.position.set(0, 3.28, -1.22); bk.castShadow = true; MB.add(bk); }
const MBD = new THREE.Group(); MBD.position.set(0, 3.28, 1.15); MB.add(MBD);
{ const d = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(), { depth: 0.07, bevelEnabled: false, curveSegments: 16 }), MBC); d.castShadow = d.receiveShadow = true; MBD.add(d);
  rb(0.2, 0.2, 0.16, M('#d9a441', { metalness: 0.7, roughness: 0.3 }), 0, 1.22, 0.14, MBD, 0.07); const n = label('13', 0.92, 0.6, { bg: '#2f6f6a', fg: CREAM }); n.material.polygonOffset = true; n.material.polygonOffsetFactor = -2; n.position.set(0, 0.52, 0.09); MBD.add(n); }
{ const n = label('13', 1.6, 0.66, { bg: '#2f6f6a', fg: CREAM }); n.material.polygonOffset = true; n.material.polygonOffsetFactor = -2; n.rotation.y = -PI / 2; n.position.set(-0.68, 3.72, 0.1); MB.add(n); }
{ const n = label('13', 1.0, 0.5, { bg: '#2f6f6a', fg: CREAM }); n.material.polygonOffset = true; n.material.polygonOffsetFactor = -2; n.rotation.y = PI / 2; n.position.set(0.68, 3.74, 0.5); MB.add(n); }
const MBF = new THREE.Group(); MBF.position.set(0.77, 3.6, -0.78); MB.add(MBF);
{ const FM = M('#e03131', { roughness: 0.35 }); box(0.06, 0.12, 1.36, FM, 0, 0, 0.6, MBF); box(0.06, 0.52, 0.64, FM, 0, 0.2, 1.06, MBF); const b = cyl(0.1, 0.16, M('#b9bcc6', { metalness: 0.7, roughness: 0.3 }), 0.73, 3.6, -0.78, MB, 12); b.rotation.z = PI / 2; }
// letters waiting inside the box (seen when the little door is open)
const INL = mkEnv(addr(['Number 13', 'Our Street'])), INNEW = mkEnv(addr(['To Milo, Zara', 'and Dash'], 'italic 600 60px Ink', '#3a2412', 170, 70), { aged: true, paper: OLD, stampC: '#2f6b4f', seal: true });
for (const e of [INL, INNEW]) { MB.add(e); e.position.set(0, 3.35, 0.15); e.rotation.set(-PI / 2, 0, -PI / 2); }
// door 0 shut .. 1 open; flag 0 down .. 1 up
function mbox(door = 0, flag = 0) { MBD.rotation.x = 1.62 * door; MBF.rotation.x = -PI / 2 * flag; }
const mbDoorEdge = (k) => { MB.updateMatrixWorld(true); const a = 1.62 * k; return new THREE.Vector3(0, Math.cos(a) * 1.45, Math.sin(a) * 1.45).add(MBD.position).applyMatrix4(MB.matrixWorld); };
const mbFlagTip = (k) => { MB.updateMatrixWorld(true); const a = -PI / 2 * k, v = new THREE.Vector3(0, 0.2, 1.06).applyAxisAngle(new THREE.Vector3(1, 0, 0), a); return v.add(MBF.position).applyMatrix4(MB.matrixWorld); };

// ---------- the porch light of the house nobody can see ----------
const PLX = 1.2, PLY = 9.4, PLZ = -20.3;
const PL = new THREE.Group(); PL.position.set(PLX, PLY, PLZ); scene.add(PL);
const PLG = M('#fff1c2', { emissive: '#ffcf70', emissiveIntensity: 0, roughness: 0.25, transparent: true, opacity: 0.92 });
{ const IRON = M('#2b2620', { roughness: 0.5, metalness: 0.4 }); rb(0.8, 1.5, 0.14, IRON, 0, 0, 0, PL, 0.06); box(0.12, 0.12, 0.55, IRON, 0, 0.45, 0.33, PL); box(0.12, 0.5, 0.12, IRON, 0, 0.26, 0.6, PL);
  box(0.7, 0.1, 0.7, IRON, 0, 0.0, 0.62, PL); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.42, 4), IRON); cap.rotation.y = PI / 4; cap.position.set(0, 0.2, 0.62); cap.castShadow = true; PL.add(cap);
  const gl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.56), PLG); gl.position.set(0, -0.44, 0.62); PL.add(gl); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.06, 0.82, 0.06, IRON, sx * 0.29, -0.44, 0.62 + sz * 0.29, PL);
  box(0.66, 0.08, 0.66, IRON, 0, -0.87, 0.62, PL); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), PLG); bulb.position.set(0, -0.44, 0.62); PL.add(bulb); }
const PLGLOW = new THREE.Sprite(GLOW('rgba(255,250,225,1)', 'rgba(255,196,110,0.5)')); PLGLOW.scale.setScalar(4.2); PLGLOW.position.set(PLX, PLY - 0.44, PLZ + 0.62); scene.add(PLGLOW);
const PLL = new THREE.PointLight('#ffc77a', 0, 26, 1.3); PLL.position.set(PLX, PLY - 0.6, PLZ + 1.2); scene.add(PLL);
const POOL = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 4, 128, 128, 126); r.addColorStop(0, 'rgba(255,205,120,0.55)'); r.addColorStop(1, 'rgba(255,205,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, fog: false }));
POOL.rotation.x = -PI / 2; POOL.position.set(PLX, 0.13, PLZ + 2.4); scene.add(noHit(POOL));
function porchLight(k, glow = 1) { PL.visible = k > 0; PLGLOW.visible = POOL.visible = k > 0; PLG.emissiveIntensity = 2.4 * k; PLGLOW.material.opacity = k * glow; POOL.material.opacity = k * glow; PLL.intensity = 70 * k * glow; }

// ---------- things for Friday night: a big flashlight, snacks, Milo's watch ----------
const TORCH = new THREE.Group(); scene.add(TORCH);
const BEAMM = new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,246,190,0.85)'); gr.addColorStop(0.45, 'rgba(255,246,190,0.3)'); gr.addColorStop(1, 'rgba(255,246,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }), transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending });
const BEAM = new THREE.Mesh(new THREE.ConeGeometry(3.0, 20, 28, 1, true), BEAMM); BEAM.position.y = -11.4;
const TSP = new THREE.SpotLight('#fff3c4', 0, 60, 0.2, 0.5, 1.0); TSP.position.set(0, -1.45, 0); TSP.target.position.set(0, -12, 0);
{ cyl(0.25, 1.35, M('#ffd43b', { roughness: 0.35 }), 0, -0.2, 0, TORCH, 16); cyl(0.44, 0.56, M('#e03131', { roughness: 0.35 }), 0, -1.12, 0, TORCH, 18, 0.26); box(0.16, 0.34, 0.12, '#1b1b22', 0, -0.05, 0.25, TORCH);
  cyl(0.38, 0.06, new THREE.MeshBasicMaterial({ color: '#fffbe0', fog: false }), 0, -1.42, 0, TORCH, 18); TORCH.add(BEAM, TSP, TSP.target); } noHit(TORCH);
function holdTorch(c, arm, on = true) { arm.el.add(TORCH); TORCH.position.set(0, -0.92, 0); TORCH.rotation.set(0, 0, 0); TORCH.visible = true; BEAM.visible = on; TSP.intensity = on ? 2600 : 0; }
const bagTex = (name, c1, c2) => canvasTex(160, 220, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); g.fillStyle = c2; g.beginPath(); g.arc(W / 2, H * 0.6, 52, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.font = '900 40px Cap'; g.textAlign = 'center'; g.fillText(name, W / 2, H * 0.3); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(14, 0, 10, H); });
function mkBag(name, c1, c2, w = 0.9, h = 1.2) { const side = M(c1, { roughness: 0.3, metalness: 0.3 }), t = new THREE.MeshStandardMaterial({ map: bagTex(name, c1, c2), roughness: 0.3, metalness: 0.2 }); const g = new THREE.Group();
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.32, 3, 0.12), [side, side, side, side, t, t]); m.castShadow = true; g.add(m); for (const s of [-1, 1]) box(w + 0.04, 0.12, 0.12, '#d7dbe6', 0, s * (h / 2 - 0.02), 0, g); return g; }
const SNACKS = new THREE.Group(); dash.body.add(SNACKS); SNACKS.position.set(0, 1.2, 0.86);
[['CHIPS', '#e03131', '#ffd43b', -0.62], ['POPS', '#2a74f0', '#ff8fc0', 0], ['YUM', '#2f9d55', '#ffd43b', 0.62]].forEach(([n, a, b, x]) => { const g = mkBag(n, a, b, 0.6, 1.1); g.position.set(x, 0, 0); SNACKS.add(g); });
{ const cb = rb(1.96, 0.42, 0.34, M('#ff8a1f'), 0, 0.78, 0, SNACKS, 0.06); const l = label('CANDY', 1.6, 0.34, { bg: '#ff8a1f', fg: '#ffffff' }); l.position.set(0, 0.78, 0.19); SNACKS.add(l); }
noHit(SNACKS); SNACKS.visible = false;
const CHIP = noHit(mkBag('CHIPS', '#e03131', '#ffd43b')); scene.add(CHIP); CHIP.visible = false;
const WRAPS = new THREE.Group(); scene.add(WRAPS); { const r = rng(4); for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.34 + r() * 0.2, 10, 6), M(['#e03131', '#2a74f0', '#2f9d55', '#ff8a1f', '#ffd43b'][i % 5], { roughness: 0.3, metalness: 0.3, flatShading: true })); m.scale.y = 0.22; m.position.set((r() - 0.5) * 3.6, 0.07, (r() - 0.5) * 2.2); m.rotation.y = r() * 6; WRAPS.add(m); } } noHit(WRAPS); WRAPS.visible = false;
const CRUMBS = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), M('#f2c36b')); m.scale.y = 0.4; scene.add(m); return noHit(m); });
// Milo's watch: a strap round his left wrist, a little screen that faces up when he lifts his arm to read it
const WATCH = new THREE.Group(); WATCH.position.set(0, -0.6, 0); milo.aR.el.add(WATCH); box(1.08, 0.17, 1.08, '#1b1b22', 0, 0, 0, WATCH); box(0.66, 0.4, 0.1, '#2b2d42', 0, 0, 0.58, WATCH);
const WTIME = ['10:00', '11:00', '12:00'].map(s => { const t = canvasTex(256, 128, (g) => { g.fillStyle = '#c7f0a8'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#14301a'; g.font = '900 96px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 70); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.3), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.position.set(0, 0, 0.64); m.rotation.z = PI; WATCH.add(m); return m; });
function watchTime(i) { WTIME.forEach((m, k) => m.visible = k === i); }

// ---------- Milo's bedroom (x 430..450) for the night he cannot sleep ----------
const BRX = 440, BEDX = 437.5, BEDZ = -4.0, BEDY = 2.2;                                       // BEDY: height of Milo's spine when he lies in bed
{ box(20, 0.4, 18, { fab: 'planks', c: '#8a6a4a', bump: 1.6 }, BRX, -0.2, 0); const wp = { fab: 'stripes', c: '#3d5a8a', c2: '#36507d', n: 1, ratio: 0.5 };
  box(21.2, 16, 0.6, wp, BRX, 8, -8.3); box(0.6, 16, 18, wp, BRX - 10.3, 8, 0); box(0.6, 16, 18, wp, BRX + 10.3, 8, 0); box(21.2, 0.6, 18, '#e8e2d0', BRX, 16.3, 0);
  const nt = canvasTex(256, 320, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#060b22'); gr.addColorStop(1, '#1d3264'); g.fillStyle = gr; g.fillRect(0, 0, W, H); const r = rng(3); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; g.fillRect(r() * W, r() * H * 0.6, 2, 2); }
    g.fillStyle = '#f4f7ff'; g.beginPath(); g.arc(186, 70, 26, 0, 7); g.fill(); g.fillStyle = '#0b1126'; g.beginPath(); g.moveTo(0, 250); g.lineTo(60, 205); g.lineTo(120, 250); g.lineTo(150, 230); g.lineTo(210, 190); g.lineTo(256, 225); g.lineTo(256, 320); g.lineTo(0, 320); g.fill(); g.fillStyle = '#ffcf70'; g.fillRect(40, 262, 18, 22); g.fillRect(196, 240, 16, 20); });
  const wpl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 5.6), new THREE.MeshBasicMaterial({ map: nt, fog: false, polygonOffset: true, polygonOffsetFactor: -2 })); wpl.position.set(BRX + 5, 8.4, -7.96); scene.add(wpl);
  for (const s of [-1, 1]) { box(0.4, 6.4, 0.5, WHITE, BRX + 5 + s * 2.5, 8.4, -7.8); box(5.4, 0.4, 0.5, WHITE, BRX + 5, 8.4 + s * 3.0, -7.8); } box(0.16, 5.6, 0.3, WHITE, BRX + 5, 8.4, -7.85); box(4.6, 0.16, 0.3, WHITE, BRX + 5, 8.4, -7.85);
  box(4.9, 1.0, 7.2, DARKWOOD, BEDX, 0.5, BEDZ - 0.2); box(4.9, 3.6, 0.35, DARKWOOD, BEDX, 1.8, BEDZ - 3.98); rb(4.5, 0.65, 4.75, { fab: 'fleece', c: '#e9e3d3' }, BEDX, 1.325, BEDZ + 0.925, scene, 0.12); rb(3.0, 0.32, 1.85, '#ffffff', BEDX, 1.16, BEDZ - 2.5, scene, 0.14);
  noHit(rb(4.8, 1.5, 4.3, { fab: 'stripes', c: '#ff8a1f', c2: '#ffb36b', n: 5 }, BEDX, 2.4, BEDZ + 1.25, scene, 0.6));                                      // the quilt, tucked round him
  box(2.2, 2.2, 2.0, DARKWOOD, BEDX - 4.0, 1.1, BEDZ - 2.6); cyl(0.4, 0.3, '#d9a441', BEDX - 4.0, 2.35, BEDZ - 2.6, scene, 14); cyl(0.1, 1.2, '#d9a441', BEDX - 4.0, 3.0, BEDZ - 2.6, scene, 8); cyl(0.7, 0.9, M('#ffe6b0', { emissive: '#ffcf80', emissiveIntensity: 0.4 }), BEDX - 4.0, 3.9, BEDZ - 2.6, scene, 16, 0.45);
  const pst = label('SPACE\nCAMP', 3.0, 3.6, { bg: '#1b1b3a', fg: '#ffd43b', border: '#ffd43b' }); pst.position.set(BRX - 7, 8.5, -7.97); pst.material.polygonOffset = true; pst.material.polygonOffsetFactor = -2; scene.add(pst);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), M('#7b4b8f', { roughness: 0.95 })); rug.rotation.x = -PI / 2; rug.position.set(BEDX + 5.5, 0.03, BEDZ + 4); rug.receiveShadow = true; scene.add(rug); }
const bedLight = new THREE.PointLight('#9db8ff', 0, 30, 1.2); bedLight.position.set(BRX + 5, 9, -5); scene.add(bedLight);
const MILOHOOD = milo.body.children.find(o => o.isMesh && Math.abs(o.position.z + 0.5) < 0.01 && o.position.y > 1.9);
function inBed(f = 'flat') { Fl(milo, BEDX, BEDY, BEDZ, -PI / 2, 0, 0); if (MILOHOOD) MILOHOOD.visible = false; face(milo, f); }

// ---------- a table in the living room for writing the letter ----------
const TBX = 403, TBZ = 2.2, TBY = 2.745;
box(7.2, 0.25, 3.6, WOOD, TBX, TBY - 0.125, TBZ); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.3, TBY - 0.25, 0.3, DARKWOOD, TBX + sx * 3.3, (TBY - 0.25) / 2, TBZ + sz * 1.5);
{ for (const [x, c] of [[TBX + 2.6, '#2a74f0'], [TBX + 2.9, '#2f9d55'], [TBX + 3.15, '#ffd43b']]) { const m = cyl(0.09, 0.7, c, x, TBY + 0.1, TBZ - 1.2, scene, 8); m.rotation.z = PI / 2; m.rotation.y = 0.3; } }

// ---------- the sun coming up behind the houses ----------
const SUNR = new THREE.Sprite(GLOW('rgba(255,250,230,1)', 'rgba(255,190,120,0.6)')); SUNR.scale.setScalar(46); SUNR.position.set(70, 22, -300); scene.add(SUNR);

// ---------- extra moods ----------
MOODS.inday = { ...MOODS.day, hs: '#ffeed8', hi: 2.15, ex: 1.04 }; CLOUDCOL.inday = CLOUDCOL.day;
MOODS.aft = { ...MOODS.day, sky: skyTex([[0, '#2a6fd0'], [0.6, '#8cc4f2'], [1, '#ffe2b0']]), hs: '#ffe2bd', sc: '#ffd59a', si: 3.3, fog: '#f2dcc0' }; CLOUDCOL.aft = ['#fff0dc', 1];
MOODS.inaft = { ...MOODS.inday, sc: '#ffcf8a', hs: '#ffe2bd' }; CLOUDCOL.inaft = CLOUDCOL.day;
MOODS.dark = { sky: skyTex([[0, '#03050c'], [1, '#0a1020']]), fog: '#070b16', far: 260, hs: '#4a5f9a', hg: '#10151f', hi: 0.42, sc: '#8fa6e0', si: 0.12, win: '#ffcf70', wi: 1.9, li: 2.4, ex: 1.0 }; CLOUDCOL.dark = ['#0c1222', 0.5];
MOODS.bedroom = { ...MOODS.night, hs: '#8aa0e0', hg: '#2a2840', hi: 1.25, si: 0.5 }; CLOUDCOL.bedroom = CLOUDCOL.night;
MOODS.night = { ...MOODS.night, hi: 1.15, si: 1.4 };
const NFILL = new THREE.PointLight('#c4d2ff', 0, 70, 1.0); scene.add(NFILL);
const MBSPOT = new THREE.SpotLight('#fff3c4', 0, 60, 0.11, 0.6, 1.0); MBSPOT.position.set(7.4, 4.6, 12.6); MBSPOT.target.position.set(MBX, 3.9, MBZ); scene.add(MBSPOT, MBSPOT.target);
const DYNP = [MBD, MBF, INL, INNEW];
[mail, gran, milo, zara, dash, mom].forEach(registerColliders);
function oreset() { curtains(0); KNIT.visible = false; KNIT.userData.n.forEach(n => n.visible = false); SUNM.opacity = 1; SUN1.visible = false; SUNR.visible = false; mbox(0, 0); INL.visible = false; INNEW.visible = false; porchLight(0);
  for (const o of [ENV_TOWN, ENV_MOM, ENV_OUT, ENV_REPLY, ENV_KIDS, KIDP, REPLY, PENCILO, CRAYON, CHIP, WRAPS, SNACKS, TORCH, ...CRUMBS]) o.visible = false; scene.add(TORCH); TSP.intensity = 0; watchTime(-1); bedLight.intensity = 0; NFILL.intensity = 0; MBSPOT.intensity = 0;
  if (MILOHOOD) MILOHOOD.visible = true; KIDP.position.set(TBX + 0.2, TBY + 0.035, TBZ); KIDP.rotation.set(-PI / 2, 0, 0); }
