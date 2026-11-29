// ---------- thumbnail pose (scene_thumb.js only) ----------
window.thumb = () => { animate(WT(15, 'B') + 0.5); cast = []; ALL.forEach(c => { c.root.visible = false; }); HOLD.forEach(g => g.visible = false); capEl.style.display = 'none';
  kit('kitchen'); sitAt(milo, SEAT.milo, 'sad'); trayOn(TRAYM1, ...MEANT); meanLeft(0); munch(milo, HMILO, HL_MILO, 'B', 0.6, { chew: 'sad', f: 'sad', keepFace: true }); face(milo, 'sad');
  cam([KX + 0.5, 9.0, 154.2, KX, 3.9, 148.2, 42]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
