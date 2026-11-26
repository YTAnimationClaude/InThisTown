// ---------- thumbnail pose (scene_thumb.js only): the family at dinner, all eyes on the empty chair ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; ereset(); oreset(); RWALL.visible = HALLD.visible = false;
  ev(); family({ f: { mom: 'shock', milo: 'shock', mochi: 'shock', gran: 'flat' } }); allLook(EX, EZ, 0.9); TBL.userData.candle.scale.setScalar(0.85);
  cam([419.8, 8.8, 9.6, 408.6, 2.0, 1.6, 50]); cast.forEach(c => { if (!c.floating) ground(c); }); renderer.render(scene, camera); return 'ok'; };
