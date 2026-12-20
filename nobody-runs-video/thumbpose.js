// ---------- thumbnail pose (scene_thumb.js only): Milo walking stiffly, the thing from the woods bent over him, sniffing his hair ----------
window.thumb = () => { const T = WT(21, 'hair') + 0.3; animate(T); capEl.style.display = 'none';
  town('eve'); miloWalk(T, 'shock'); milo.neck.rotation.y = -0.15; thingBehind(T, 6.0, { head: [0.45, 0, 0], sniff: 0.6, armBack: true });
  const h = headP(milo); ZK = 1; cam([h.x + 9.6, h.y + 0.4, h.z + 3.4, h.x - 1.4, h.y + 2.4, h.z, 50]); renderer.render(scene, camera); return 'ok'; };
