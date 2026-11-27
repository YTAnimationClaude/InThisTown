
// ---------- thumbnail pose (scene_thumb.js only): Dash at the counter mid-joke, Mister Pell not laughing ----------
window.thumb = () => { animate(0); farHidden.forEach(o => { o.visible = true; }); farHidden = []; cast = []; ALL.forEach(c => { c.root.visible = false; resetPose(c); }); capEl.style.display = 'none'; noApples(); till(0, false);
  md('shop'); A(t1, PELLP.x, PELLP.z, 0, 0.6); face(t1, 'flat'); holdTill(1, 1); apples(0);
  A(dash, DP.x - 1.4, DP.z + 1.4, 0.3, IY); face(dash, 'smile'); dash.aR.sh.rotation.set(-0.4, 0, 1.05); dash.aL.sh.rotation.set(-0.4, 0, -1.05); dash.aR.el.rotation.x = -0.5; dash.aL.el.rotation.x = -0.5; dash.neck.rotation.y = 0.1; dash.neck.rotation.x = -0.08;
  
  cam([640.8, 5.6, 11.2, 639.7, 4.9, -2.4, 48]);
  cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
