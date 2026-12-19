// ====================== RICE BY THE DOOR: the town hall, the notice board, rice bags, the fort, the woods at the east end ======================
// ---------- pines that close the east end of the road (the old hill is gone) ----------
{ const r = rng(88); for (let i = 0; i < 90; i++) { const x = 186 + r() * 110, z = -70 + r() * 110; if (x < 236 && Math.abs(z) < 9) continue; pine(x, z, 1.2 + r() * 0.9, r() > 0.5 ? '#1f6b45' : '#195a3a'); } }
// ---------- the town hall (x 137..157, front wall at z = -20) ----------
const TH = { x: 147, z: -26 };
{ const g = new THREE.Group(); g.position.set(TH.x, 0, TH.z); scene.add(g); const ST = { fab: 'concrete', c: '#efe6d2', bump: 1 }, TRIM = '#d7dbe6';
  box(21, 0.8, 13, { fab: 'concrete', c: '#9a9da8' }, 0, 0.4, 0, g); box(20, 12.2, 12, ST, 0, 6.9, 0, g); box(21.2, 0.9, 13.2, TRIM, 0, 13.4, 0, g);
  { const sh = new THREE.Shape(); sh.moveTo(-10.4, 0); sh.lineTo(10.4, 0); sh.lineTo(0, 4.2); sh.closePath(); const pd = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 12.6, bevelEnabled: false }), fabricMat(ST, 4, 4)); pd.position.set(0, 13.85, -6.3); pd.castShadow = pd.receiveShadow = true; g.add(pd); }
  for (const s of [-1, 1]) { const r = box(11.6, 0.5, 13.6, { fab: 'roof', c: '#4a5568', bump: 2.2 }, s * 5.3, 15.95, 0, g); r.rotation.z = -s * Math.atan2(4.2, 10.4); }
  // portico: steps, four columns, a beam with the name
  for (let k = 0; k < 3; k++) box(14 - k * 0.8, 0.4, 4.2 - k * 1.1, { fab: 'concrete', c: '#c9cbd2' }, 0, 0.2 + k * 0.4, 8.1 - k * 0.55, g);
  for (const x of [-5.4, -1.8, 1.8, 5.4]) { cyl(0.55, 9.6, ST, x, 6.0, 7.4, g, 16); box(1.5, 0.4, 1.5, TRIM, x, 1.4, 7.4, g); box(1.5, 0.4, 1.5, TRIM, x, 10.95, 7.4, g); }
  box(13.6, 1.6, 3.6, TRIM, 0, 11.95, 7.9, g); box(13.6, 0.4, 3.6, '#4a5568', 0, 12.95, 7.9, g);
  { const s = label('TOWN HALL', 11, 1.25, { bg: '#f4f1e8', fg: '#2b3f73' }); s.position.set(0, 11.95, 9.72); g.add(s); }
  box(4.4, 7.2, 0.3, { fab: 'planks', c: '#5a3a22', bump: 1.2 }, 0, 4.4, 6.08, g); box(0.1, 7.0, 0.06, '#2b1a10', 0, 4.4, 6.25, g); box(5.2, 0.5, 0.5, TRIM, 0, 8.2, 6.2, g);
  for (const x of [-1.0, 1.0]) rb(0.3, 0.3, 0.3, M('#ffd43b', { metalness: 0.7, roughness: 0.3 }), x * 0.6, 4.2, 6.35, g, 0.12);
  for (const wx of [-7.6, 7.6]) for (const wy of [4.6, 9.6]) { box(2.8, 3.4, 0.3, WHITE, wx, wy, 6.05, g); box(2.2, 2.8, 0.2, WIN, wx, wy, 6.18, g); box(0.14, 2.8, 0.24, WHITE, wx, wy, 6.2, g); }
  box(5, 0.12, 6.4, TX.walk, 0, 0.06, 13.3, g);                                                    // path from the sidewalk to the steps
  bush(TH.x - 9, TH.z + 8.2, 1.1); bush(TH.x + 9, TH.z + 8.2, 1.0, '#2a8a52'); }
// ---------- the notice board in front of the town hall (board face at z = NB.z + 0.17, facing the street) ----------
const NB = { x: 151.4, z: -12.6, y: 4.6 };
const NOTICE = new THREE.Group(); NOTICE.position.set(NB.x, 0, NB.z); scene.add(NOTICE);
{ for (const s of [-1, 1]) box(0.4, 6.2, 0.4, DARKWOOD, s * 3.2, 3.1, -0.1, NOTICE); box(7.0, 4.6, 0.3, DARKWOOD, 0, NB.y, 0, NOTICE); box(6.4, 4.0, 0.06, '#c49a6c', 0, NB.y, 0.18, NOTICE);
  const rf = box(7.8, 0.3, 1.4, '#4a5568', 0, 7.15, 0.1, NOTICE); rf.rotation.x = 0.2;
  { const l = label('NOTICES', 3.4, 0.6, { bg: '#2b3f73', fg: '#f4f1e8' }); l.position.set(0, 6.55, 0.17); NOTICE.add(l); }
  for (const [txt, x, y, w, h, bg] of [['LOST CAT\nCALL MOM', -2.35, 5.4, 1.4, 1.3, '#fff3b0'], ['BAKE SALE\nSATURDAY', 2.35, 5.3, 1.4, 1.2, '#ffd6e0'], ['NO\nSKATING', -2.4, 3.6, 1.2, 1.1, '#d6f0ff'], ['RICE\nSALE', 2.4, 3.6, 1.2, 1.1, '#e8f5d0']]) {
    const l = label(txt, w, h, { bg, fg: '#1b1b22' }); l.position.set(x, y, 0.23); l.rotation.z = (x > 0 ? -1 : 1) * 0.05; NOTICE.add(l); } }
// the town's list: everybody who lives here (212 people, 211 names). Front and back are separate planes, so it never shows mirrored.
const NAMES = (() => { const F1 = ['Ada', 'Ben', 'Cora', 'Dev', 'Ella', 'Finn', 'Gus', 'Hana', 'Ivy', 'Jon', 'Kit', 'Lou', 'Mae', 'Ned', 'Ola', 'Pip', 'Rex', 'Sal', 'Tom', 'Uma', 'Vic', 'Wes'], L1 = ['Abbott', 'Baker', 'Crane', 'Dale', 'Event', 'Frost', 'Gray', 'Hale', 'Iver', 'Jones', 'Kemp', 'Lark', 'Moss', 'Nash', 'Oak', 'Pell', 'Reed', 'Stone', 'Toll', 'Vale', 'Wren'];
  const r = rng(212), out = []; for (let i = 0; i < 211; i++) out.push(L1[Math.floor(r() * L1.length)] + ', ' + F1[Math.floor(r() * F1.length)]); return out.sort(); })();
const LISTTEX = canvasTex(512, 704, (g, W2, H2) => { g.fillStyle = '#fbf7ea'; g.fillRect(0, 0, W2, H2); g.fillStyle = 'rgba(0,0,0,0.05)'; for (let y = 0; y < H2; y += 13) g.fillRect(0, y, W2, 1);
  g.textAlign = 'center'; g.fillStyle = '#2b3f73'; g.font = '900 34px Cap, sans-serif'; g.fillText('TOWN LIST', W2 / 2, 52);
  g.fillStyle = '#c81e1e'; g.font = '900 52px Cap, sans-serif'; g.fillText('POPULATION:', W2 / 2, 112); g.font = '900 86px Cap, sans-serif'; g.fillText('212', W2 / 2, 196); g.fillRect(40, 214, W2 - 80, 5);
  g.fillStyle = '#2b2d42'; g.font = '700 8.6px sans-serif'; g.textAlign = 'left'; NAMES.forEach((n, i) => { const col = Math.floor(i / 53), row = i % 53; g.fillText(n, 22 + col * 122, 236 + row * 8.7); }); });
const LISTBACK = canvasTex(256, 352, (g, W2, H2) => { g.fillStyle = '#f2ecda'; g.fillRect(0, 0, W2, H2); g.fillStyle = 'rgba(40,40,60,0.07)'; for (let y = 70; y < H2 - 10; y += 5.2) g.fillRect(20 + (y % 3) * 4, y, 180, 2); });
function mkList() { const g = new THREE.Group(); const f = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.3), new THREE.MeshStandardMaterial({ map: LISTTEX, roughness: 0.8 })); f.position.z = 0.006; const b = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.3), new THREE.MeshStandardMaterial({ map: LISTBACK, roughness: 0.85 })); b.rotation.y = PI; b.position.z = -0.006; g.add(f, b); scene.add(g); return g; }
const LIST = mkList();                                                                              // the list wherever it is: on the board, in a hand, in the air, on the road
const PIN = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), M('#e03131', { roughness: 0.3 })); scene.add(PIN);
function listOnBoard() { LIST.visible = true; LIST.position.set(NB.x, NB.y - 0.15, NB.z + 0.25); LIST.rotation.set(0, 0, 0); LIST.scale.setScalar(1); PIN.visible = true; PIN.position.set(NB.x, NB.y + 1.45, NB.z + 0.3); }
// ---------- rice: a tied sack with a label, by every front door ----------
const SACK = { fab: 'knit', c: '#d9c08a', bump: 1.6 };
const RICETAG = canvasTex(256, 160, (g) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#c81e1e'; g.lineWidth = 10; g.strokeRect(8, 8, 240, 144); g.fillStyle = '#c81e1e'; g.font = '900 84px Cap, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RICE', 128, 84); });
function riceBag(sc = 1, empty = false) { const g = new THREE.Group(); const h = empty ? 0.75 : 1.3;
  g.add(at(rbox(1.0, h, 0.8, SACK, 0.3), 0, h / 2, 0), at(rbox(0.56, 0.42, 0.46, SACK, 0.16), 0, h + 0.14, 0), at(rbox(0.62, 0.1, 0.52, '#8a5a2b', 0.04), 0, h - 0.02, 0));
  const tg = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.41), new THREE.MeshStandardMaterial({ map: RICETAG, roughness: 0.7 })); tg.position.set(0, h * 0.48, 0.405); g.add(tg); g.scale.setScalar(sc); scene.add(g); return g; }
const DOORBAGS = [[H_PELL, 3.0], [H_B, 3.0], [H_MILO, 3.0], [H_C, -3.0]].map(([h, dx]) => { const b = riceBag(); b.position.set(h.x + dx, 1.2, h.fz + 0.75); return b; });
{ const b = riceBag(1.6); b.position.set(TH.x + 3.6, 1.2, TH.z + 6.75); }                     // the town hall's big one
const GRANBAGS = [riceBag(0.7), riceBag(0.7)];                                                        // the two bags Grandma holds at the end
const MILOBAG = riceBag(0.62, true);                                                                  // Milo's empty bag
const GRAIN = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 10), M('#fffdf4', { roughness: 0.4, emissive: '#fff6d8', emissiveIntensity: 0.25 })); GRAIN.scale.set(1, 0.8, 2.5); scene.add(GRAIN);
// Grandma's windowsill: H_C's right-hand window (sill top y = 4.35, z = -19.7 .. -19.35)
const SILL = { x: H_C.x + 5.2, y: 4.36, z: -19.5 };
// ---------- the fort at the edge of the woods ----------
const FORT = { x: -90, z: -17 };
{ const g = new THREE.Group(); g.position.set(FORT.x, 0, FORT.z); scene.add(g); const ST = { fab: 'planks', c: '#7a5232', bump: 1.8 };
  for (const [x, z] of [[-2.4, -1.6], [2.4, -1.6]]) { const p = box(0.35, 5.6, 0.35, ST, x, 2.6, z, g); p.rotation.x = 0.12; }
  box(5.6, 0.3, 0.3, ST, 0, 5.3, -1.3, g); for (let k = 0; k < 6; k++) { const s = box(0.9, 0.18, 5.4, ST, -2.25 + k * 0.9, 2.9, 0.4, g); s.rotation.x = -0.95; }
  const bl = box(4.8, 0.12, 2.6, { fab: 'plaid', c: '#c0392b', d: '#7a1f17', l: '#ffd6a0', n: 3 }, 0, 0.08, 1.4, g); bl.castShadow = false;
  { const fl = label('FORT', 1.6, 0.9, { bg: '#ffd43b', fg: '#1b1b22' }); fl.position.set(1.2, 6.3, -1.3); g.add(fl); box(0.1, 2.0, 0.1, '#5a3a22', 0.3, 6.0, -1.35, g); } }
// ---------- extra moods: dusk at the fort, the dark at the woods, a cold morning ----------
MOODS.fort = { ...MOODS.dusk, si: 1.8, hi: 1.05, li: 1.6, wi: 1.4 }; CLOUDCOL.fort = CLOUDCOL.dusk;
MOODS.cold = { ...MOODS.morn, si: 2.6, hi: 1.7 }; CLOUDCOL.cold = CLOUDCOL.dawn;
// Grandma's windowsill is bare: the flower-box blossoms under the grain's window are removed so the one grain reads.
scene.updateMatrixWorld(true);
{ const v = new THREE.Vector3(), gone = []; scene.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type === 'IcosahedronGeometry' && o.geometry.parameters.radius === 0.28) { o.getWorldPosition(v); if (Math.abs(v.x - SILL.x) < 2.2 && Math.abs(v.z - SILL.z) < 1.5) gone.push(o); } }); for (const o of gone) o.parent.remove(o); }
