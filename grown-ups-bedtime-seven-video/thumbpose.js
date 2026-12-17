
// ---------- thumbnail pose (scene_thumb.js only): Mom sitting up in bed with her book, pleading; Mochi points: lights out ----------
window.thumb = () => { animate(LN[7].start + 0.3); cast = []; ALL.forEach(c => { c.root.visible = false; }); oreset(); capEl.style.display = 'none';
  roomOn(); bedLight.intensity = 52; momReadsOwn('sad'); mom.neck.rotation.set(-0.08, 0.35, 0.06);
  standC(mochi, 800.5, 393.4, -PI / 2 + 0.3, 'shock'); pointP(mochi, -1.15); mochi.neck.rotation.y = 0.25;
  cast.forEach(c => { if (!c.floating) ground(c); });
  cam([797.4, 5.4, 403.4, 798.4, 5.3, 392.0, 50]); camFill.intensity = 16; camFill.position.copy(camera.position); renderer.render(scene, camera); return 'ok'; };
