
// ---------- thumbnail pose (scene_thumb.js only): Milo in the front row holding his egg, the class behind him with theirs ----------
window.thumb = () => { animate(0); cast = []; ALL.forEach(c => { c.root.visible = false; }); capEl.style.display = 'none'; propsReset(); props2Reset(); smartReset(); rollReset(); eggReset(); POST.length = 0;
  cls(); chalk([['KEEP IT WARM', '#ffe27a', 1]]);
  for (const [c, k, x, z, f] of [[milo, 'milo', 624.2, 0, 'happy'], [zara, 'zara', 624.2, -5.5, 'smile'], [mochi, 'mochi', 615.8, 0, 'smile'], [dash, 'dash', 615.8, -5.5, 'cool'], [k1, 'k1', 615.8, -11, 'smile'], [k2, 'k2', 624.2, -11, 'smile']]) {
    const s = sitOn(c, x, z, 0, SEATY); face(s, f); holdBoth(s); inHands(s, EGG[k], { ry: k === 'milo' ? 0.1 : 0, then: k === 'zara' ? (e) => eggDress(e) : undefined }); }
  milo.neck.rotation.x = 0.1; milo.neck.rotation.y = 0.05;
  cast.forEach(c => { if (!c.floating) ground(c); }); POST.forEach(f => f()); POST.length = 0;
  const h = headP(milo); cam([h.x + 0.9, h.y + 0.2, h.z + 7.6, h.x + 0.1, h.y - 0.9, h.z, 50]); farSets(); smartPost(); renderer.render(scene, camera); return 'ok'; };
