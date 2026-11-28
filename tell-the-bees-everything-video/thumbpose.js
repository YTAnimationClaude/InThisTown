
// ---------- thumbnail pose (scene_thumb.js only): Milo on the sidewalk, a cloud of bees over his head ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; breset();
  md('day'); shadowHalf = 40; A(milo, 64, -8.6, 0.25, WALK); face(milo, 'shock'); milo.neck.rotation.x = -0.32; milo.neck.rotation.y = 0.1;
  armOn(milo, 1).sh.rotation.set(-0.2, 0, 0.55); armOn(milo, -1).sh.rotation.set(-0.2, 0, -0.55);
  cast.forEach(c => { if (!c.floating) ground(c); }); cloud(milo, 0.7, 64, { r: 2.3, h: 1.6, kr: 1.5 });
  cam([65.9, 3.9, 1.6, 64, 6.4, -8.6, 52]); renderer.render(scene, camera); return 'ok'; };
