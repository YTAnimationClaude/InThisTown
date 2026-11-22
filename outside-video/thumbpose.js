
// ---------- thumbnail pose (scene_thumb.js only) ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none';
  room(); miloSits('shock'); milo.neck.rotation.y = -0.25; stranger(WXC + 3.1, -24.6, IRY, 0.9);
  cam([WXC - 0.5, 7.1, 6.6, WXC + 1.5, 4.9, -22, 30]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
