// ---------- thumbnail pose (scene_thumb.js only): Mom at the open door, smiling politely at Milo as if at a stranger ----------
window.thumb = () => { animate(42.4); capEl.style.display = 'none';
  night({ porch: false }); miloPorch('shock', -12.6, 395.3); milo.root.rotation.y = -0.25; milo.neck.rotation.y = 0; doorOpen(1); momDoor('smile'); mom.neck.rotation.x = 0.12;
  ZK = 1; cam([396.4, 6.4, -20.5, 392.2, 5.0, -6.6, 33]); renderer.render(scene, camera); return 'ok'; };
