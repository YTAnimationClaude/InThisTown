// ---------- thumbnail pose (scene_thumb.js only): Milo on the snowy hill at night, a red-stamped card in hand, the grey house above with one light on ----------
window.thumb = () => { animate(SHOTS[17] + 0.5); capEl.style.display = 'none';
  hillLit({ moon: 90, ghl: 160 }); ghDoor(0); ghTop(true); townLights(0);
  milo.root.visible = true; A(milo, 1472, 0.3, -PI / 2 + 0.35, HILLPT(1472)); face(milo, 'shock'); handCard(milo, 2, 'shock'); aimArm(milo, milo.aL, -1, -1.4, 3.0, 1.9, 0.5); aimArm(milo, milo.aR, 1, 1.3, 1.0, 0.4, 0.1); milo.root.updateMatrixWorld(true); { const f = FIST(milo, milo.aL); CARD.scale.setScalar(0.5); CARD.rotation.set(0, -PI / 2 - 0.1, 0); CARD.position.set(f.x - 0.5, f.y + 0.38, f.z + 0.05); } ZK = 1;
  cam([1461, HILLPT(1472) + 1.6, 1.2, 1500, HY + 5.2, 0, 50]); renderer.render(scene, camera); return 'ok'; };
