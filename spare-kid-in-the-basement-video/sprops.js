// ====================== SPARE KID: the basement (x 1382..1418, floor y 0) and the kitchen (x 1480..1520) ======================
const BX = 1400, KX = 1500;
const CONC = { fab: 'concrete', c: '#80838e', bump: 1.4 }, BRK = { fab: 'brick', c: '#94604c', bump: 2.2 }, CREAM = { fab: 'planks', c: '#f6e7c8', bump: 1.5 }, TILE = { fab: 'planks', c: '#b98b5a', bump: 1.6 };
const MBLACK = new THREE.MeshBasicMaterial({ color: '#05060a', fog: false });
MOODS.cellar = { ...MOODS.night, sky: skyTex([[0, '#06070c'], [1, '#0c0f18']]), fog: '#0a0c14', far: 400, hs: '#c9b79a', hg: '#3a2c20', hi: 1.05, sc: '#fff0d0', si: 0.15, ex: 1.12 }; CLOUDCOL.cellar = ['#000000', 0];
MOODS.kitch = { ...MOODS.day, hs: '#fff0dc', hg: '#7a6650', hi: 2.0, sc: '#fff1d8', si: 2.2, ex: 1.05 }; CLOUDCOL.kitch = CLOUDCOL.day;
MOODS.woods = { ...MOODS.aft, hs: '#9fb8a8', hg: '#2f4a38', hi: 1.15, sc: '#ffd9a0', si: 1.7, fog: '#a9bfae', far: 160, ex: 1.0 }; CLOUDCOL.woods = ['#d9e4dc', 0.8];
MOODS.woodsdusk = { ...MOODS.woods, sky: skyTex([[0, '#2b2f77'], [0.5, '#c25a7a'], [1, '#ffb36b']]), hs: '#8f84b8', hg: '#26263a', hi: 0.8, sc: '#ff9a5a', si: 1.4, fog: '#6a5a78', far: 130 }; CLOUDCOL.woodsdusk = ['#ffc0b0', 0.7];
MOODS.bedin = { ...MOODS.night, hs: '#6f8fe0', hg: '#141a2c', hi: 1.0, sc: '#a9c0ff', si: 1.0, ex: 1.12 }; CLOUDCOL.bedin = CLOUDCOL.night;
// ---------- the basement ----------
{ box(36, 0.4, 32, CONC, BX, -0.2, 2); box(36.8, 18, 0.8, BRK, BX, 9, -8.4); box(0.8, 18, 32, BRK, BX - 18, 9, 2); box(0.8, 18, 32, BRK, BX + 18, 9, 2);
  box(36, 0.5, 0.5, DARKWOOD, BX, 14.2, -7.6); for (const z of [-4, 2, 8]) box(35.2, 0.6, 0.6, DARKWOOD, BX, 14.4, z);
  for (const y of [3.4, 7.2, 11.0]) { box(26, 0.3, 1.9, DARKWOOD, BX - 1, y, -7.0); }
  for (const x of [-14, -1, 12]) box(0.4, 11.4, 1.9, DARKWOOD, BX + x, 5.7, -7.0);
  const JC = ['#c0243a', '#6b2a7a', '#e07a1f', '#b01e2e', '#8a2a4a', '#d9a21f'], r = rng(77);
  for (const y of [3.4, 7.2, 11.0]) for (let i = 0; i < 18; i++) { const x = BX - 13.2 + i * 1.45 + (i > 8 ? 0.2 : 0); if (Math.abs(x - (BX - 1)) < 0.5) continue; const h = 1.0 + r() * 0.35;
    cyl(0.55, h, M(JC[Math.floor(r() * JC.length)], { roughness: 0.3 }), x, y + 0.15 + h / 2, -7.0, scene, 16); cyl(0.58, 0.2, '#d7dbe6', x, y + 0.15 + h + 0.1, -7.0, scene, 16); }
  // the stairs up along the right wall: solid steps, a bright doorway at the top
  for (let i = 0; i < 6; i++) box(4.4, (i + 1) * 1.5, 3.0, { fab: 'planks', c: '#a8754a', bump: 1.6 }, BX + 15.2, (i + 1) * 1.5 / 2, 8.5 - i * 3.0);
  box(0.1, 5.2, 4.4, new THREE.MeshBasicMaterial({ color: '#fff3cf', fog: false }), BX + 17.55, 11.8, -6.0);
  for (const [x, z, h] of [[-15, 5, 2.6], [-15, 8.4, 1.8], [-12, 7.6, 2.2]]) box(3, h, 3, { fab: 'planks', c: '#b98b5a', bump: 1.4 }, BX + x, h / 2, z);
  const cord = cyl(0.06, 3.2, '#111', BX, 12.7, -1.5, scene, 6); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), M('#fff6c8', { emissive: '#ffe08a', emissiveIntensity: 1.6 })); bulb.position.set(BX, 10.8, -1.5); scene.add(bulb); }
const BULB_L = new THREE.PointLight('#ffd9a0', 0, 80, 1.3); BULB_L.position.set(BX, 10.2, -1.0); scene.add(BULB_L);
function stool(x, z, label) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); cyl(1.35, 0.4, M('#8a5a34'), 0, 2.4, 0, g, 40);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; cyl(0.2, 2.3, M('#5a3a22'), Math.cos(a) * 0.8, 1.15, Math.sin(a) * 0.8, g, 10); }
  if (label) { const s = sign(label, 2.4, 0.95, { fg: '#2a2a40' }); s.position.set(0, 1.55, 1.5); g.add(s); } return g; }
const STOOL_S = stool(BX - 6, -3.6, 'MILO'), STOOL_MO = stool(BX, -3.6, 'MOCHI'), STOOL_MOM = stool(BX + 6, -3.6, 'MOM'), STOOL_Z = stool(BX + 6, -3.6, 'ZARA');
const STOOLX = [STOOL_MO, STOOL_MOM, STOOL_Z]; STOOLX.forEach(s => { s.visible = false; }); DYNP.push(...STOOLX);
// ---------- the kitchen ----------
{ box(40, 0.4, 36, TILE, KX, -0.2, 4); const W0 = KX - 20, W1 = KX + 20, D0 = KX - 9.0, D1 = KX - 3.0;
  box(D0 - W0, 18, 0.6, CREAM, (W0 + D0) / 2, 9, -8.3); box(W1 - D1, 18, 0.6, CREAM, (D1 + W1) / 2, 9, -8.3); box(D1 - D0, 8.6, 0.6, CREAM, (D0 + D1) / 2, 13.7, -8.3);
  box(0.6, 18, 36, CREAM, W0 - 0.3, 9, 4); box(0.6, 18, 36, CREAM, W1 + 0.3, 9, 4);
  box(D0 - W0, 3.4, 0.2, { fab: 'planks', c: '#7fa79b', bump: 1.2 }, (W0 + D0) / 2, 1.7, -7.85); box(W1 - D1, 3.4, 0.2, { fab: 'planks', c: '#7fa79b', bump: 1.2 }, (D1 + W1) / 2, 1.7, -7.85);
  for (const s of [-1, 1]) box(0.5, 9.6, 0.9, WHITE, (s < 0 ? D0 : D1) - s * 0.0, 4.8, -8.0); box(D1 - D0 + 1.0, 0.6, 0.9, WHITE, (D0 + D1) / 2, 9.7, -8.0);
  box(D1 - D0 + 0.4, 9.2, 0.5, MBLACK, (D0 + D1) / 2, 4.6, -9.1).userData.noCollide = true; box(D1 - D0, 0.4, 3, TILE, (D0 + D1) / 2, -0.2, -9.5);
  // counter, stove, shelf, pictures and a clock on the back wall
  box(11, 3.6, 2.4, { fab: 'planks', c: '#f4f1e8', bump: 1.2 }, KX + 11, 1.8, -6.7); box(11.4, 0.3, 2.7, DARKWOOD, KX + 11, 3.75, -6.7); box(2.6, 0.5, 2.0, '#2b2d42', KX + 8.5, 4.1, -6.7); for (const dx of [-0.5, 0.5]) cyl(0.4, 0.08, '#555a6b', KX + 8.5 + dx, 4.4, -6.6, scene, 14);
  rb(1.8, 0.5, 1.8, '#d9483b', KX + 12.6, 4.2, -6.5, scene, 0.15); box(6.6, 0.3, 1.2, DARKWOOD, KX + 12, 9.6, -7.5); for (let i = 0; i < 5; i++) cyl(0.42, 1.0, M(['#ffd43b', '#e07a1f', '#7fd9cf', '#ff8fa3', '#ffffff'][i], { roughness: 0.4 }), KX + 9.7 + i * 1.2, 10.3, -7.5, scene, 14);
  [[KX - 14, 9, 3.0, 2.4, '#ffd9a0'], [KX - 14, 12.6, 2.4, 2.4, '#f7b7c8'], [KX + 1.5, 12.6, 2.6, 2.0, '#a8d8ea']].forEach(([x, y, w, h, c]) => { box(w + 0.4, h + 0.4, 0.2, DARKWOOD, x, y, -7.9); box(w, h, 0.1, c, x, y, -7.78); });
  const ck = new THREE.Group(); ck.position.set(KX + 6, 13.4, -7.85); scene.add(ck); cyl(1.3, 0.2, '#fffdf2', 0, 0, 0, ck, 28).rotation.x = PI / 2; ck.add(new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.12, 8, 28), M('#8a5a34'))); box(0.1, 0.9, 0.06, '#1b1b22', 0, 0.4, 0.14, ck); box(0.1, 0.6, 0.06, '#1b1b22', 0.3, 0.1, 0.14, ck).rotation.z = -1.1;
  box(26, 0.08, 30, { fab: 'rib', c: '#d9483b' }, KX + 0.0, 0.04, 5).castShadow = false; }
const KDOOR = new THREE.Group(); KDOOR.position.set(KX - 9.0, 0, -8.0); scene.add(KDOOR); box(6.0, 9.4, 0.36, { fab: 'planks', c: '#7a4a2a', bump: 1.2 }, 3.0, 4.7, 0, KDOOR); rb(0.34, 0.34, 0.34, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), 5.4, 4.5, 0.3, KDOOR, 0.14); DYNP.push(KDOOR);
// table (long side along z), chairs on its left (x-), right (x+) and back (z-)
const TBY = 4.0;   // table top height
{ box(10.4, 0.4, 5.6, { fab: 'planks', c: '#b98b5a', bump: 1.4 }, KX, TBY - 0.2, 1.6); for (const [dx, dz] of [[-4.9, -2.5], [4.9, -2.5], [-4.9, 2.5], [4.9, 2.5]]) cyl(0.3, TBY - 0.4, M('#5a3a22'), KX + dx, (TBY - 0.4) / 2, 1.6 + dz, scene, 12); }
function chair(x, z, ry, col = '#c2803f') { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const m = { fab: 'planks', c: col, bump: 1.2 }; box(2.8, 0.3, 2.8, m, 0, 2.3, 0, g); box(2.8, 2.7, 0.3, m, 0, 3.8, -1.3, g);
  for (const [dx, dz] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) box(0.3, 2.2, 0.3, DARKWOOD, dx, 1.1, dz, g); return g; }
const CH_L = chair(KX - 6.8, 1.6, PI / 2), CH_R = chair(KX + 6.8, 1.6, -PI / 2, '#5a8fd6'), CH_B = chair(KX, -4.6, 0, '#d9483b');
// lathe-turned plates, glasses and food
const lathe = (pts, m, seg = 56) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), m);
const PLATEM = M('#fbfbf6', { roughness: 0.35 });
function plate(x, y, z, parent = scene) { const m = lathe([[0, 0], [0.9, 0], [1.3, 0.12], [1.55, 0.22], [1.6, 0.26], [1.52, 0.26], [1.3, 0.16], [0.9, 0.08], [0, 0.08]], PLATEM, 64); m.position.set(x, y, z); m.scale.setScalar(0.8); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
function glass(x, y, z, juice = true) { const g = lathe([[0, 0], [0.5, 0], [0.6, 0.05], [0.66, 1.1], [0.62, 1.1], [0.55, 0.12], [0, 0.1]], M('#d8f1ff', { roughness: 0.1, transparent: true, opacity: 0.55 }), 48); g.position.set(x, y, z); scene.add(g);
  if (juice) { const j = cyl(0.55, 0.8, M('#ffa726', { roughness: 0.3 }), x, y + 0.5, z, scene, 40); j.userData.noCollide = true; } return g; }
function pancakes(x, y, z, n = 3, parent = scene) { for (let i = 0; i < n; i++) { const c = lathe([[0, 0], [1.0, 0], [1.08, 0.06], [1.08, 0.14], [1.0, 0.2], [0, 0.2]], M(i === n - 1 ? '#d99a4a' : '#e2ad5c', { roughness: 0.7 }), 40); c.position.set(x + (i % 2 ? 0.05 : -0.04), y + i * 0.2, z + (i % 2 ? -0.04 : 0.05)); c.castShadow = true; parent.add(c); }
  const bt = rb(0.4, 0.14, 0.4, '#ffe38a', x, y + n * 0.2 + 0.06, z, parent, 0.04); bt.userData.noCollide = true; return bt; }
// settings: Milo's (left), Mochi's (right), Mom's (back)
const SET_L = new THREE.Group(), SET_R = new THREE.Group(), SET_B = new THREE.Group(); scene.add(SET_L, SET_R, SET_B);
plate(KX - 3.7, TBY, 1.6, SET_L); pancakes(KX - 3.7, TBY + 0.08, 1.6, 3, SET_L); glass(KX - 3.2, TBY, -0.5); plate(KX + 3.7, TBY, 1.6, SET_R); glass(KX + 3.2, TBY, -0.5); plate(KX, TBY, -0.2, SET_B); glass(KX + 1.9, TBY, -0.3);
const SYRUP = lathe([[0, 0], [0.55, 0], [0.6, 0.1], [0.6, 1.2], [0.3, 1.5], [0.3, 1.8], [0, 1.8]], M('#8a4a1a', { roughness: 0.3 }), 32); SYRUP.position.set(KX + 0.1, TBY, 3.5); scene.add(SYRUP);
// toast slice + crust for the crust gag: a crust is a long brown-gold strip
const crustMat = M('#a8651f', { roughness: 0.8 }), toastMat = M('#f2cf8a', { roughness: 0.9 });
function crustMesh() { const g = new THREE.Group(); g.add(at(rbox(1.5, 0.2, 0.34, crustMat, 0.06), 0, 0, 0)); noHit(g); g.visible = false; scene.add(g); return g; }
const CRUST_M = crustMesh(), CRUST_S = crustMesh();
const TOAST = new THREE.Group(); { TOAST.add(at(rbox(1.4, 0.18, 1.4, toastMat, 0.12), 0, 0, 0), at(rbox(1.6, 0.14, 1.6, crustMat, 0.1), 0, -0.02, 0)); } noHit(TOAST); TOAST.visible = false; scene.add(TOAST);
// the spare's fork: handle along +z of the object, tines at the far end (so lookAt(target) points the tines at the food)
const FKN = 1.2, FORK = new THREE.Group(); FORK.position.set(0, -0.85, 0); spare.aR.el.add(FORK); noHit(FORK); FORK.visible = false;
{ const SM = M('#e3e7ef', { metalness: 0.75, roughness: 0.22 }); FORK.add(at(rbox(0.12, 0.06, 1.1, SM, 0.03), 0, 0, 0.4), at(rbox(0.5, 0.06, 0.18, SM, 0.03), 0, 0, FKN - 0.05)); for (const dx of [-0.18, 0, 0.18]) FORK.add(at(rbox(0.06, 0.05, 0.32, SM, 0.02), dx, 0, FKN + 0.18)); }
const FORKB = new THREE.Group(); FORKB.position.set(0, 0.06, FKN + 0.1); FORK.add(FORKB); FORKB.add(at(rbox(0.46, 0.12, 0.34, M('#e2ad5c', { roughness: 0.8 }), 0.05), 0, 0, 0));
const JUG = new THREE.Group(); JUG.add(lathe([[0, 0], [0.7, 0], [0.8, 0.1], [0.8, 1.7], [0.6, 2.0], [0, 2.0]], M('#ffa726', { roughness: 0.3 }), 40), at(rbox(0.16, 1.5, 0.5, M('#ffa726'), 0.06), 0.9, 1.0, 0)); noHit(JUG); JUG.visible = false; scene.add(JUG); JUG.position.y = 0;
// ---------- the woods: Milo's house street ends in pines (x 281..511, z -84..-100); the deep woods are the pines behind the old mill ----------
const BOY_ALL = [spare, spareM, spareZ];
const _oreset0 = oreset;
oreset = function () { _oreset0(); STOOLX.forEach(s => { s.visible = false; }); KDOOR.rotation.y = 0; BULB_L.intensity = 0; CRUST_M.visible = CRUST_S.visible = TOAST.visible = JUG.visible = FORK.visible = false; SET_L.visible = SET_R.visible = SET_B.visible = true; };
// kitchen / basement stages
const cellar = (p = 1) => { md('cellar'); BULB_L.intensity = 130 * p; shadowHalf = 22; };
const kitchen = () => { md('kitch'); shadowHalf = 24; };
// seat a character on a chair or stool: body centre height = seat top + 0.98
const seatAt = (c, x, z, ry, top, f = "smile") => { Fl(c, x + sin(ry) * 0.6, top + 1.35, z + cos(ry) * 0.6, 0, ry, 0); sitP(c, 1.2); face(c, f); return c; };

scene.traverse(m => { if (m.isMesh && m.material === OUTM) m.userData.noCollide = true; });
// ---------- the woods (x 1740..1860): a jittered grid of pines with a walking lane between the columns; the field before it ----------
const WX = 1800;
{ box(130, 0.4, 190, TX.grass, WX, -0.2, -40); const r = rng(404);
  for (let i = -5; i <= 6; i++) for (let j = 0; j < 15; j++) { const adj = i === 0 || i === 1, x = WX + i * 12 + (adj ? 0 : (r() - 0.5) * 3.0), z = -8 - j * 12 + (r() - 0.5) * 3.0; pine(x, z, adj ? 0.9 + r() * 0.2 : 1.0 + r() * 0.5, r() > 0.5 ? '#1f6b45' : '#195a3a'); }
  for (let k = 0; k < 40; k++) { const x = WX - 60 + r() * 120, z = -2 + r() * 70; if (Math.abs(x - (WX + 6)) < 5) continue; bush(x, z, 0.8); } }
