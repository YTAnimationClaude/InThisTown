
// ---------- thumbnail pose (scene_thumb.js only): Mochi about to burst at the silent table ----------
window.thumb = () => { animate(0); farHidden.forEach(o => { o.visible = true; }); farHidden = []; cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; oreset();
  dinner({ mochi: 'puff', milo: 'shock', mom: 'stern', gran: 'flat' }, 0, false); eats(milo, 0.6); eats(mom, 0.2); spoonIn(mochi); tintHead(mochi, 0.9, 0.35); milo.neck.rotation.y = -0.5; mom.neck.rotation.y = 0.5;
  cam([698.0, 7.8, 0.4, 705.2, 5.6, -1.2, 40]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
