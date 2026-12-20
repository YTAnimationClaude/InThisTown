// ---------- thumbnail pose (scene_thumb.js only): Milo under the key tree at night, an empty string round his neck, staring up at thousands of hanging keys ----------
window.thumb = () => { animate(SHOTS[50] + 0.5); capEl.style.display = 'none';
  gran.root.visible = false; A(milo, KX - 1.6, -11.4, PI - 0.2, 0); face(milo, 'shock'); neck(false); lookUp(milo, 0.22); TREEFILL.intensity = 60;
  ZK = 1; cam([KX - 0.2, 3.6, -22.5, KX - 1.5, 7.0, -8, 46]); renderer.render(scene, camera); return 'ok'; };
