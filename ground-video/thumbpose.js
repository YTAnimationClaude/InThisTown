
// ---------- thumbnail pose (scene_thumb.js only) ----------
window.thumb = () => { animate(0); cast = []; POST = null; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; greset();
  md(); ZIP.visible = false; SUSP.visible = false; bunRest(); team(0.2, { pull: true }); RTH = 1.7; const k = flying(6.2, E, 1.3, 0.4, 0.85); haulRope(k);
  cam([DROP.x + 6.3, 0.7, -0.1, DROP.x + 0.9, 5.9, -6.2, 62]); cast.forEach(c => { if (!c.floating) ground(c); }); if (POST) POST(); renderer.render(scene, camera); return 'ok'; };
