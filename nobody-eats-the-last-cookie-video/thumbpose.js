
// ---------- thumbnail pose (scene_thumb.js only): Dash leans toward the glass jar with its one cookie, seen from behind the counter ----------
window.thumb = () => { animate(0); farHidden.forEach(o => { o.visible = true; }); farHidden = []; cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; creset(); bakery(); shadowHalf = 24;
  stand(dash, JX + 0.2, DJZ - 0.2, -0.1, 'smile'); look(dash, 0.05, 0.38); dash.body.rotation.x = 0.08;
  cam([JX - 0.4, JT + 2.0, JZ + 6.2, JX - 0.05, JT + 1.75, DJZ, 44]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
