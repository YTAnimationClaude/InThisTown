// ====================== LOST AND FOUND: props ======================
const TH = 56, LFX = 56, LFZ = -14.4, LFLOOR = 0.56;
{ const g = new THREE.Group(); g.position.set(TH, 0, -27.5); scene.add(g); const ST1 = { fab: 'concrete', c: '#e9e3d3', bump: 1 }, ST2 = '#cfc8b6';
  box(22, 12, 12, ST1, 0, 6.6, 0, g); box(23, 0.6, 13, ST2, 0, 0.3, 0, g); box(24, 1, 14.6, ST2, 0, 13.1, 0.3, g);
  for (const s of [-1, 1]) { const r = box(13.6, 0.6, 15, { fab: 'roof', c: '#7a3b2e', bump: 2 }, s * 5.9, 16.1, 0.3, g); r.rotation.z = -s * 0.42; }
  for (const zz of [7.55, -6.9]) { const sh = new THREE.Shape(); sh.moveTo(-11.6, 0); sh.lineTo(11.6, 0); sh.lineTo(0, 5.1); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), fabricMat(ST1, 4, 2)); m.material.side = THREE.DoubleSide; m.position.set(0, 13.6, zz); g.add(m); }
  for (const dx of [-8.6, -3.2, 3.2, 8.6]) { cyl(0.62, 10.6, '#ffffff', dx, 6.2, 7.6, g, 16); box(1.7, 0.5, 1.7, ST2, dx, 0.85, 7.6, g); box(1.7, 0.5, 1.7, ST2, dx, 11.75, 7.6, g); }
  box(21.4, 0.6, 3.6, ST2, 0, 0.3, 7.8, g); box(21.4, 0.9, 3.6, ST1, 0, 12.45, 7.8, g);
  const l = label('TOWN HALL', 11, 1.5, { bg: '#e9e3d3', fg: '#3a2f25' }); l.position.set(0, 12.45, 9.62); g.add(l);
  box(4.6, 7.6, 0.4, { fab: 'planks', c: '#5a3a22', bump: 1.4 }, 0, 4.4, 6.1, g); rb(0.36, 0.36, 0.36, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 1.5, 4.2, 6.4, g, 0.14);
  for (const dx of [-7.2, 7.2]) { box(3.4, 4.6, 0.3, WHITE, dx, 6, 6.02, g); box(2.8, 4.0, 0.2, WIN, dx, 6, 6.15, g); }
  const ck = cyl(1.35, 0.2, '#fffdf2', 0, 15.5, 7.62, g, 28); ck.rotation.x = PI / 2; box(0.12, 0.95, 0.06, '#1b1b22', 0, 15.9, 7.76, g); box(0.65, 0.12, 0.06, '#1b1b22', 0.28, 15.5, 7.76, g); }
// the Lost and Found box: an open crate big enough to sit in
const LF = new THREE.Group(); LF.position.set(LFX, 0.3, LFZ); scene.add(LF);
box(5.6, 0.26, 5.1, WOOD, 0, 0.13, 0, LF); box(5.6, 2.0, 0.26, WOOD, 0, 1.0, 2.42, LF); box(5.6, 2.0, 0.26, WOOD, 0, 1.0, -2.42, LF); for (const s of [-1, 1]) box(0.26, 2.0, 4.58, WOOD, s * 2.67, 1.0, 0, LF);
{ const l = label('LOST & FOUND', 4.6, 0.95, { bg: '#fff6e6', fg: '#c2185b', border: '#c2185b' }); l.position.set(0, 1.2, 2.56); LF.add(l); const k = label('FINDERS KEEPERS', 3.0, 0.42, { bg: '#1b1b22', fg: '#ffd43b' }); k.position.set(0, 0.45, 2.56); LF.add(k);
  box(0.3, 7.4, 0.3, DARKWOOD, -3.3, 3.7, -2.0, LF); const a = label('LOST & FOUND', 4.4, 1.2, { bg: '#c2185b', fg: '#ffffff' }); a.position.set(-1.6, 6.6, -1.82); LF.add(a); box(4.6, 1.4, 0.16, DARKWOOD, -1.6, 6.6, -1.92, LF); }
// glowing memory marbles
const HALO = new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.35, 'rgba(190,235,255,0.45)'); r.addColorStop(1, 'rgba(190,235,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, fog: false });
function mkMarble(col = '#7fd6ff', tag = null, r = 0.3) { const g = new THREE.Group(); const c3 = new THREE.Color(col), dk = '#' + c3.clone().multiplyScalar(0.55).getHexString();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), M(col, { emissive: col, emissiveIntensity: 0.35, roughness: 0.08, transparent: true, opacity: 0.6 })); shell.scale.y = 0.999; shell.castShadow = false; g.add(shell);
  const core = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 18, 14), M('#ffffff', { emissive: col, emissiveIntensity: 1.3, roughness: 0.3 })); core.scale.y = 0.4; core.castShadow = false; g.add(core);
  for (const [a, b] of [[0.6, 0.3], [-0.5, 1.4]]) { const sw = new THREE.Mesh(new THREE.TorusGeometry(r * 0.56, r * 0.09, 8, 28, 4.2), M(dk, { emissive: dk, emissiveIntensity: 0.5, roughness: 0.3 })); sw.rotation.set(a, b, 0.4); sw.castShadow = false; g.add(sw); }
  const hl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.2, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); hl.position.set(-r * 0.42, r * 0.5, r * 0.66); hl.scale.set(1.5, 0.8, 0.3); hl.rotation.z = 0.6; g.add(hl);
  const h = new THREE.Sprite(HALO); h.scale.setScalar(r * 5); g.add(h);
  if (tag) { const tw = r * 4.6, t = new THREE.Group(); t.position.set(r * 1.5 + tw / 2, -r * 0.9, 0); t.rotation.z = -0.12; for (const s of [1, -1]) { const l = label(tag, tw, r * 1.5, { bg: '#fffdf2', fg: '#1b1b22', border: '#b9a77c' }); l.position.z = s * 0.012; if (s < 0) l.rotation.y = PI; t.add(l); }
    t.add(at(rbox(tw + 0.04, r * 1.5 + 0.04, 0.012, '#fffdf2', 0.01), 0, 0, 0)); g.add(t); g.userData.tag = t; const st = at(rbox(r * 0.9, 0.03, 0.03, '#8a5a34', 0.01), r * 1.15, -r * 0.6, 0, 0, 0, -0.5); g.add(st); g.userData.str = st;
    g.userData.flat = (on) => { if (on) { t.position.set(r * 1.5 + tw / 2, -r + 0.03, r * 0.3); t.rotation.set(-PI / 2, 0, -0.12); st.position.set(r * 1.15, -r + 0.05, r * 0.15); st.rotation.set(0, 0.3, -0.1); } else { t.position.set(r * 1.5 + tw / 2, -r * 0.9, 0); t.rotation.set(0, 0, -0.12); st.position.set(r * 1.15, -r * 0.6, 0); st.rotation.set(0, 0, -0.5); } }; }
  g.visible = false; return g; }
const MCOL = ['#7fd6ff', '#ffd27a', '#ff9ec4', '#b6f59a', '#c9a6ff', '#ffb37a'];
const FM = Array.from({ length: 12 }, (_, i) => { const m = mkMarble(MCOL[i % 6]); scene.add(m); return m; });
function fm(i, x, y, z, sc = 1) { const m = FM[i]; m.visible = true; m.position.set(x, y, z); m.scale.setScalar(sc); return m; }
const BIGM = [mkMarble('#ffd27a', "MILO'S 5TH BIRTHDAY", 0.6), mkMarble('#7fd6ff', 'MILO', 0.6)]; BIGM.forEach(m => scene.add(m));
// marbles held in the right hand
const HM = {}; for (const c of [milo, gran, zara, dash]) { const m = mkMarble(c === gran ? '#ffd27a' : '#7fd6ff'); m.position.set(0, -1.34, 0); c.aR.el.add(m); HM[c.o.name] = m; }
function holdM(c, k = 1, out = 0.3, up = -2.8) { c.aR.sh.rotation.set(up * k, 0, out * k); c.aR.el.rotation.set(0, 0, 0); HM[c.o.name].visible = true; }
// jars
const GLASS = M('#bfe9ff', { transparent: true, opacity: 0.28, roughness: 0.04, metalness: 0.1 });
function mkJar(text, fill) { const g = new THREE.Group(); const b = cyl(0.62, 1.3, GLASS, 0, 0.65, 0, g, 24); b.castShadow = false; for (const y of [0.04, 1.28]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 28), M('#e8f7ff', { roughness: 0.1 })); r.rotation.x = PI / 2; r.position.y = y; r.castShadow = false; g.add(r); }
  cyl(0.52, 0.22, '#b07a45', 0, 1.42, 0, g, 20); cyl(0.14, 0.14, '#8a5a34', 0, 1.6, 0, g, 12);
  for (const s of [1, -1]) { const l = label(text, 1.0, 0.5, { bg: '#fffdf2', fg: '#1b1b22', border: '#c2185b' }); l.position.set(0, 0.42, s * 0.645); if (s < 0) l.rotation.y = PI; g.add(l); } fill(g); return g; }
const JAR_T = mkJar("PELL'S\nTEMPER", (g) => { const f = new THREE.Group(); f.position.y = 0.98; g.add(f); g.userData.in = f; const FIRE = M('#e8200c', { emissive: '#c81400', emissiveIntensity: 0.55, roughness: 0.5 }), HOT = M('#ff9a1f', { emissive: '#ff7a00', emissiveIntensity: 0.7 });
  f.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), FIRE)); for (let i = 0; i < 7; i++) { const a = i * TAU / 7, c = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 6), i % 2 ? FIRE : HOT); c.position.set(cos(a) * 0.3, 0.12 + (i % 2) * 0.08, sin(a) * 0.3); c.rotation.set(sin(a) * 0.9, 0, -cos(a) * 0.9); f.add(c); }
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 6), HOT); top.position.y = 0.36; f.add(top);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); e.position.set(s * 0.11, 0.05, 0.27); f.add(e); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), new THREE.MeshBasicMaterial({ color: '#15151c' })); pu.position.set(s * 0.105, 0.04, 0.335); f.add(pu); f.add(at(rbox(0.17, 0.045, 0.04, '#15151c', 0.015), s * 0.115, 0.14, 0.3, 0, 0, -s * 0.5)); }
  f.add(at(rbox(0.16, 0.04, 0.04, '#15151c', 0.015), 0, -0.1, 0.29)); }); scene.add(JAR_T);
const JAR_R = mkJar("DASH'S\nRACE", (g) => { box(0.08, 0.7, 0.08, '#8d93a8', -0.15, 0.95, 0, g); box(0.5, 0.34, 0.04, { fab: 'plaid', c: '#ffffff', d: '#15151c', l: '#15151c', n: 3 }, 0.12, 1.1, 0, g); }); JAR_R.position.set(0, -1.9, 0); JAR_R.rotation.z = PI; zara.aL.el.add(JAR_R);
const JAR_M = mkJar('TEETH', (g) => { const r = rng(4); for (let i = 0; i < 9; i++) rb(0.16, 0.2, 0.16, '#ffffff', (r() - 0.5) * 0.6, 0.86 + r() * 0.3, (r() - 0.5) * 0.6, g, 0.04, r(), r(), r()); }); JAR_M.position.set(0, -1.9, 0); JAR_M.rotation.z = PI; mochi.aL.el.add(JAR_M);
// small lost things
const KEYS = new THREE.Group(); scene.add(KEYS); { const GK = M('#ffd43b', { metalness: 0.8, roughness: 0.25 }); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 8, 18), GK); KEYS.add(ring); for (const [a, l] of [[0.5, 0.9], [-0.4, 0.75]]) { const k = new THREE.Group(); k.rotation.z = a; KEYS.add(k); k.add(at(rbox(0.12, l, 0.08, GK, 0.03), 0, -0.3 - l / 2, 0), at(rbox(0.3, 0.14, 0.08, GK, 0.03), 0.12, -0.3 - l + 0.1, 0)); } }
function mkSock(c1, c2) { const g = new THREE.Group(), ST = { fab: 'stripes', c: c1, c2, n: 4 }; g.add(at(rbox(0.52, 0.95, 0.3, ST, 0.1), 0, 0.72, 0), at(rbox(0.6, 0.22, 0.34, { fab: 'rib', c: '#ffffff' }, 0.06), 0, 1.26, 0),
  at(rbox(0.56, 0.5, 0.31, '#ffffff', 0.16), 0.02, 0.2, 0), at(rbox(0.8, 0.46, 0.3, ST, 0.1), 0.56, 0.18, 0), at(rbox(0.36, 0.46, 0.31, '#ffffff', 0.18), 1.02, 0.18, 0)); return g; }
const SOCK = new THREE.Group(); scene.add(SOCK); { const a = mkSock('#ff6f91', '#ffffff'); a.position.set(-0.45, -0.6, 0); SOCK.add(a); const b = mkSock('#3fa7e0', '#ffffff'); b.position.set(0.5, -0.75, -0.02); b.rotation.z = 0.5; b.scale.x = -1; SOCK.add(b); }
const TOOTH = new THREE.Group(); scene.add(TOOTH); { const EN = M('#ffffff', { roughness: 0.15 }), RT = M('#f3e6c8', { roughness: 0.4 }); TOOTH.add(at(rbox(0.74, 0.5, 0.42, EN, 0.2), 0, 0.2, 0)); for (const s of [-1, 1]) { TOOTH.add(at(rbox(0.36, 0.26, 0.4, EN, 0.13), s * 0.19, 0.48, 0));
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.05, 0.6, 10), RT); r.position.set(s * 0.2, -0.3, 0); r.rotation.z = s * 0.18; r.castShadow = true; TOOTH.add(r); }
  const sp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); sp.position.set(-0.2, 0.34, 0.22); sp.scale.set(1.6, 0.8, 0.3); TOOTH.add(sp); }
const YARN = new THREE.Group(); scene.add(YARN); { const y = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), fabricMat({ fab: 'knit', c: '#b06ad9' }, 2, 2)); y.position.y = 0.55; y.castShadow = true; YARN.add(y); for (const s of [-1, 1]) YARN.add(at(rbox(0.07, 1.7, 0.07, '#e8d5a3', 0.03), s * 0.12, 0.95, 0.1, 0.5, 0, s * 0.35)); }
const SLIP = new THREE.Group(); scene.add(SLIP); for (const s of [-1, 1]) { rb(0.6, 0.3, 1.1, { fab: 'fleece', c: '#ff9ec4' }, s * 0.42, 0.15, 0, SLIP, 0.12); rb(0.62, 0.34, 0.5, { fab: 'fleece', c: '#ffc2dc' }, s * 0.42, 0.3, 0.3, SLIP, 0.14); }
// birthday cake on a small table (memory scene)
const BCAKE = new THREE.Group(); scene.add(BCAKE); box(3.2, 0.2, 2.2, DARKWOOD, 0, 2.3, 0, BCAKE); for (const dx of [-1.3, 1.3]) for (const dz of [-0.8, 0.8]) box(0.22, 2.2, 0.22, DARKWOOD, dx, 1.1, dz, BCAKE);
cyl(1.0, 0.1, '#ffffff', 0, 2.46, 0, BCAKE, 24); cyl(0.85, 0.6, '#fff6e6', 0, 2.8, 0, BCAKE, 24); cyl(0.87, 0.14, '#ff9ec4', 0, 3.12, 0, BCAKE, 24);
const FLAMES = []; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; box(0.07, 0.42, 0.07, ['#7fd6ff', '#ffd27a', '#b6f59a', '#c9a6ff', '#ff8a1f'][i], cos(a) * 0.5, 3.4, sin(a) * 0.5, BCAKE); const f = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd76a' })); f.scale.y = 1.6; f.position.set(cos(a) * 0.5, 3.72, sin(a) * 0.5); BCAKE.add(f); FLAMES.push(f); }
// soft vignette for memories
const vig = document.createElement('div'); vig.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:none;background:radial-gradient(ellipse at center, rgba(255,246,214,0) 40%, rgba(255,246,214,0.92) 95%)'; document.getElementById('stage').insertBefore(vig, document.getElementById('cap'));
{ const m = new THREE.Matrix4(), q = new THREE.Vector3(); for (let i = 0; i < tufts.count; i++) { tufts.getMatrixAt(i, m); q.setFromMatrixPosition(m); if (Math.abs(q.x - TH) < 13 && q.z < -10.8 && q.z > -36) { m.makeScale(0, 0, 0); tufts.setMatrixAt(i, m); } } tufts.instanceMatrix.needsUpdate = true; }
const BIG3 = [mkMarble('#ff9ec4', 'HER WEDDING', 0.6), mkMarble('#b6f59a', 'HER FIRST BIKE', 0.6), mkMarble('#ffb37a', 'THE GOOD SOUP', 0.6)]; BIG3.forEach(m => scene.add(m));
[milo, gran, zara, dash, mochi].forEach(registerColliders);
const LOSTP = [JAR_T, KEYS, SOCK, TOOTH, YARN, SLIP, BCAKE, ...FM, ...BIGM, ...BIG3];
DYNP.push(...LOSTP);
function props2Reset() { LOSTP.forEach(o => { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); }); for (const k in HM) HM[k].visible = false; JAR_R.visible = false; JAR_M.visible = false; vig.style.display = 'none'; vig.style.opacity = '1'; BIGM.forEach(m => { m.userData.tag.visible = true; m.userData.str.visible = true; m.userData.flat(false); }); FLAMES.forEach(f => f.visible = true); JAR_T.userData.in.position.set(0, 0.95, 0); milo.root.scale.setScalar(1); }
const put = (o, x, y, z, ry = 0, sc = 1) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(sc); return o; };
