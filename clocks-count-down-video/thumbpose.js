
// ---------- thumbnail pose (scene_thumb.js only): Milo in front of the tower, whose plate says 1 DAY ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; farHidden.forEach(o => { o.visible = true; }); farHidden = [];
  md('dusk'); runClock(TOWER.ck, 2.2, '1 DAY', 0.35, 0.9); runClock(BCK, 1.3, '1 DAY', 0.35, 0.7);
  A(milo, -9.8, -14.6, -0.21, 0); face(milo, 'shock'); milo.neck.rotation.x = -0.18; milo.neck.rotation.y = 0; milo.aR.sh.rotation.set(-0.3, 0, 0.5); milo.aL.sh.rotation.set(-0.3, 0, -0.5);
  cam([-11.2, 2.4, -6.4, -9.3, 22.5, -28, 66]); farCull(); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
