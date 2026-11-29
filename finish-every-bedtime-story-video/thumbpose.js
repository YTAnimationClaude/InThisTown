
// ---------- thumbnail pose (scene_thumb.js only): Pip loose on the kitchen table at midnight, his open storybook glowing, Milo in the doorway ----------
window.thumb = () => { animate(LN[16].start + 0.3); cast = []; ALL.forEach(c => { c.root.visible = false; }); oreset(); capEl.style.display = 'none';
  kNight(); kLight.intensity = 46; mess({ box: true });
  pip({ x: 851.2, y: TTOP, z: 392.9, ry: 0.15, head: [-0.08, 0.1], jaw: 0.7, flap: 0.6 });
  BOOK.g.visible = true; BOOK.g.position.set(849.0, TTOP + 0.14, 393.6); BOOK.g.rotation.order = 'YXZ'; BOOK.g.rotation.set(-PI / 2 + 0.25, 0.35, 0); bookSet(BOOK, 0.9, ['p6', 'p7']);
  BOOKGLOW.visible = true; BOOKGLOW.position.set(849.0, TTOP + 0.6, 393.7); BOOKGLOW.scale.setScalar(3.2); BOOKGLOW.material.opacity = 0.7;
  standC(milo, 838.4, 389.2, PI / 2 + 0.35, 'shock'); cast.forEach(c => ground(c));
  cam([852.6, 4.4, 401.6, 849.6, 4.2, 391.0, 48]); camFill.intensity = 14; camFill.position.copy(camera.position); renderer.render(scene, camera); return 'ok'; };
