// ---------- thumbnail pose (scene_thumb.js only): Milo finds his own double on a basement stool ----------
window.thumb = () => { animate(0); farHidden.forEach(o => { o.visible = true; }); farHidden = []; cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; oreset(); cellar(1.0);
  cast = [spare, milo]; spare.root.visible = milo.root.visible = true;
  cellarStool(spare, SP1, 'smile'); spare.neck.rotation.y = -0.45;
  A(milo, BX - 1.4, -1.8, -0.55, 0); face(milo, 'shock'); milo.neck.rotation.y = 0.25; milo.aR.sh.rotation.set(-1.2, 0, 0.35); milo.aR.el.rotation.set(-0.2, 0, 0);
  cam([BX - 4.6, 6.2, 11.8, BX - 4.9, 4.6, -2.8, 48]);
  cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
