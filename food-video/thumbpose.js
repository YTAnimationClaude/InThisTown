
// ---------- thumbnail pose (scene_thumb.js only) ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; freset();
  knight(); locked(true); pulls(0.3, 1, 1); dash.neck.rotation.y = 1.5; dash.neck.rotation.x = 0;
  mood('kn', 0.22); KMOONL.intensity = 30; cam([HX0 - 7.6, 5.6, 5.4, HX0 - 0.1, 4.6, -3.6, 46]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
