
// ---------- thumbnail pose (scene_thumb.js only): Milo and Mochi walking backwards down the street, hand in hand, the other kids behind them ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; wreset();
  day(); shadowHalf = 40; pair(10, 0.35, { mf: 'flat', md: 0.05, cf: 'shock', cd: -0.05 }); milo.neck.rotation.y = 0.15; bw(zara, 17, -6.8, 0.5, { face: 'flat' }); bw(dash, 21, 3.2, 0.9, { face: 'flat' }); bw(k3, 26, -1.6, 0.2, { face: 'flat' }); bw(k1, 31, 3.0, 0.6, { face: 'flat' });
  cast.forEach(c => { if (!c.floating) ground(c); });
  const p = milo.root.position; cam([p.x - 13.0, 5.0, p.z - 1.6, p.x, 5.4, p.z - 2.0, 50]); renderer.render(scene, camera); return 'ok'; };
