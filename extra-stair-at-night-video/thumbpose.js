// ---------- thumbnail pose (scene_thumb.js only): night, Milo in his socks one step above the glowing thirteenth step ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; oreset(); ereset(); sreset();
  kmood('night', 0.5); KL.xs.intensity = 22; XGLOW.material.opacity = 1; socks(true);
  onStairs(milo, N, 2, 0, 0, 'shock'); milo.lR.sh.rotation.x = -0.5; milo.lR.el.rotation.x = 0.3; spread(milo, 0.35); milo.neck.rotation.x = 0.3;
  cam([890.2, 3.6, 11.2, 889.3, 3.9, -1.0, 54]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
