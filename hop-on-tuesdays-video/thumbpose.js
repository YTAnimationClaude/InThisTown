
// ---------- thumbnail pose (scene_thumb.js only): the frozen square, the bell mid-swing (nothing from the ending) ----------
window.thumb = () => { animate(WT(18, 'Left') + 0.1); capEl.style.display = 'none'; ALL.forEach(c => { c.root.visible = false; }); cast = []; TORT.visible = false; ROPE.visible = false;
  crowd(TF + 5, TF); AF(milo, BX + 0.6, BZ - 5.6, PI + 0.15); face(milo, 'lookR'); AF(zara, BX - 3.0, BZ - 4.6, PI - 0.25); face(zara, 'lookL');
  dashSand(BX + 3.9, BZ - 4.4, PI + 0.35, 1, 'coolfull'); still0(dash); AF(mochi, BX - 5.6, BZ - 1.8, PI + 0.3); oneFoot(mochi, 0.8); face(mochi, 'flat');
  BELL.rotation.z = 0.36; md('day'); shadowHalf = 40;
  cam([BX + 0.8, 5.4, BZ - 24, BX + 0.6, 8.0, BZ - 2, 44]); sunFrom(12, 50, -40); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
