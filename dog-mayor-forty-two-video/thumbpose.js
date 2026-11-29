
// ---------- thumbnail pose (scene_thumb.js only): Mayor Biscuit in his top hat and medal on the town hall steps, looking straight at you ----------
window.thumb = () => { animate(0.01); cast = []; POST = []; ALL.forEach(c => { c.root.visible = false; }); propsReset(); capEl.style.display = 'none';
  md('day'); mayor({ t: 0.4, wag: 0.6, tilt: 0.14 }); put(BOWL, THX + 2.7, TIER[2], -22.2);
  cam([THX + 4.6, 3.4, -11.0, THX + 0.6, 6.6, -20.8, 44]); sunFrom(18, 40, 30);
  cast.forEach(c => { if (!c.floating) ground(c); }); POST.forEach(fn => fn()); farCull(); setsFor(); renderer.render(scene, camera); return 'ok'; };
