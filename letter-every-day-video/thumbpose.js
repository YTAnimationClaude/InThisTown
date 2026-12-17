// ---------- thumbnail pose (scene_thumb.js only): Mister Pell's door covered in letters, Pell amazed ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; oreset(); md('day'); shadowHalf = 40;
  A(t1, PEX + 2.0, -17.3, -0.45, PY); face(t1, 'shock'); holdSheet1(t1, SHEET_PELL, { out: true, sc: 0.75, dy: -1.25, fw: 1.15 });
  cam([PEX + 0.7, 4.7, -8.6, PEX + 0.5, 5.3, -19.5, 50]);
  cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
