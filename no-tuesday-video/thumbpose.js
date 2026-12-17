// ---------- thumbnail pose (scene_thumb.js only): Tuesday morning, Milo alone in the empty street, the mailman far off down the middle of the road ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; oreset();
  tue(); shadowHalf = 60; A(milo, 2.0, 1.4, -1.3, 0.12); face(milo, 'shock'); spread(milo, 0.75); milo.neck.rotation.x = -0.06;
  A(mail, 26, -0.6, -PI / 2, 0.12); walkP(mail, 0.4, 4.6, 0.34); face(mail, 'whistle');
  cam([-6.4, 4.6, 4.2, 6.0, 4.4, 0.2, 46]);
  cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
