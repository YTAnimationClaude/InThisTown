// ---------- thumbnail pose (scene_thumb.js only): Dash, the giant bowl, the tower of empty bowls, the steaming pot behind him ----------
window.thumb = () => { animate(LN[15].start + 0.5); capEl.style.display = 'none'; BANNER.visible = true; stack(STACKN); BIGBOWL.userData.fill(0.6); bigEat(0.3, 1, 'happy'); soup(3.45); steam(2.0, 1.3);
  cast.forEach(c => { if (!c.floating) ground(c); });
  cam([818.2, 8.6, 26.0, 819.4, 5.0, 10.4, 52]); renderer.render(scene, camera); return 'ok'; };
