// ====================== WALK BACKWARDS: props and staging helpers ======================
FACEMAP.granpj = FACEMAP.gran;
// Mochi's brand new red shoes
for (const l of [mochi.lR, mochi.lL]) { l.ft.children[0].material = M('#e8202a', { roughness: 0.35 }); }
// the school gate: brick pillars, a blue arch with the name on both faces, low brick walls either side
const GATE = { x: 84, z: -12.4 };
{ const BR = { fab: 'brick', c: '#b5523b', bump: 2 }, CAP = '#d7dbe6';
  for (const s of [-1, 1]) { box(1.6, 6.4, 1.6, BR, GATE.x + s * 5.2, 3.2, GATE.z); box(2.0, 0.5, 2.0, CAP, GATE.x + s * 5.2, 6.65, GATE.z); }
  box(12.0, 1.3, 0.7, '#2a74f0', GATE.x, 7.55, GATE.z);
  for (const s of [-1, 1]) { const l = label('SCHOOL', 7.6, 1.05, { bg: '#2a74f0', fg: '#ffffff' }); l.position.set(GATE.x, 7.55, GATE.z + s * 0.38); if (s < 0) l.rotation.y = PI; scene.add(l); }
  box(11.6, 1.6, 0.8, BR, GATE.x - 11.6, 0.8, GATE.z); box(9.8, 1.6, 0.8, BR, GATE.x + 10.7, 0.8, GATE.z); for (const x of [GATE.x - 17.2, GATE.x + 15.4]) box(1.0, 0.25, 1.0, CAP, x, 1.72, GATE.z);
  box(11.8, 0.12, 0.9, CAP, GATE.x - 11.6, 1.66, GATE.z); box(10.0, 0.12, 0.9, CAP, GATE.x + 10.7, 1.66, GATE.z); }
// a bundle of letters the mailman holds up in his fist
const LETTERS = new THREE.Group(); mail.aR.el.add(LETTERS); LETTERS.position.set(0, -1.38, 0.05);
{ for (let i = 0; i < 4; i++) { const e = box(0.12, 0.78, 1.1, i % 2 ? '#fff6e6' : '#ffffff', -0.2 + i * 0.13, -0.08 * (i % 2), (i - 1.5) * 0.06, LETTERS); e.rotation.x = (i - 1.5) * 0.06; box(0.13, 0.08, 1.12, i % 2 ? '#e03131' : '#2a74f0', -0.2 + i * 0.13, 0.3 - 0.08 * (i % 2), (i - 1.5) * 0.06, LETTERS); } }
// the dim hallway behind Mister Pell's front door (only seen once the door opens; it sits inside the closed door's thickness)
const PELL_HALL = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.5), new THREE.MeshBasicMaterial({ map: canvasTex(128, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a2c22'); gr.addColorStop(1, '#1c140f'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256); g.fillStyle = 'rgba(255,220,160,0.18)'; g.fillRect(40, 20, 48, 70); }) }));
PELL_HALL.position.set(H_PELL.x, 1.2 + 3.3, -19.96); scene.add(PELL_HALL);
const DYNP = [H_PELL.door];
function wreset() {
  SLIP.forEach(s => s.visible = true); LETTERS.visible = false; board.visible = false; miloSign.visible = false; miloNewSign.visible = false; padlock.visible = false; pellEyes.visible = false; coins.visible = false;
  tablePaper.visible = false; ST.root.visible = false; papers.forEach(p => p.visible = false); newSigns.forEach(n => { n.g.visible = false; if (n.old) n.old.visible = true; });
  setSchoolClock(9, 0); H_PELL.door.rotation.y = 0; PELL_HALL.visible = false; for (const r of [milo, mochi]) r.root.scale.set(1, 1, 1);
}
function setSchoolClock(h, m) { SCLK.m.rotation.z = -m / 60 * TAU; SCLK.h.rotation.z = -((h % 12) + m / 60) / 12 * TAU; }
