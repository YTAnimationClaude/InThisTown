// ---------- thumbnail pose (scene_thumb.js only): three kids look up at the slide that spirals into the clouds ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; sreset(); md('day'); shadowHalf = 40;
  looks(milo, 3.4, 41.0, 0.1, 0.8, 'shock'); looks(zara, -0.6, 41.8, 0.2, 0.75, 'shock'); looks(mochi, 8.0, 41.6, -0.25, 0.85, 'shock'); for (const c of [milo, zara, mochi]) c.o.baseY = 0.1; mochi.aR.sh.rotation.set(-2.6, 0, 0.25);
  cam([5.0, 2.6, 28.0, 2.0, 23, 64, 66]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
