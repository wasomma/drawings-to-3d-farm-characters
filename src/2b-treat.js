// ---------- Gaytime: toffee and vanilla ice cream, chocolate, biscuit crumbs, on a stick ----------
const JUICE = { orange: '#ff9d2e', melon: '#ff6f7d', apple: '#a6d94a', grape: '#9a6ad0', shake: '#ffb5cf' };
function tumbler(k, kind, level = 1, [x0, y0, z0] = [0, 0, 0], s = 1) { // a glass of juice with a straw; a milkshake gets froth and a cherry
  const c = JUICE[kind], A = (g, col, x, y, z, r = [0, 0, 0], o = {}) => k.add(g, col, { p: [x0 + x * s, y0 + y * s, z0 + z * s], r, s, ...o }), h = .04 + .68 * level;
  A(G.tube(.31, .23, .82, 18), '#e2f4f6', 0, .6, 0, [0, 0, 0], { line: '#7fa9b8' }); A(G.tube(.245 + .078 * level, .245, h, 18), c, 0, .24 + h / 2, 0);
  if (level === 1) A(G.tube(.27, .27, .03, 18), c, 0, 1.01, 0);
  A(G.tube(.035, .035, .62, 7), '#ef4f45', .08, 1.12, 0, [0, 0, -.16], { line: '#8f2a26' }); A(G.tube(.038, .038, .1, 7), '#fffaf0', .096, 1.22, 0, [0, 0, -.16], { line: '#8f2a26' });
  if (kind === 'shake') { if (level === 1) for (const [x, y, z, r] of [[-.12, 1.06, .06, .15], [.1, 1.05, .1, .13], [0, 1.08, -.1, .15], [-.02, 1.17, 0, .12]]) A(G.ball(r, 9, 7), '#fffaf2', x, y, z, [0, 0, 0], { line: '#c98aa0' }); }
  else { A(G.tube(.19, .19, .05, 16), kind === 'apple' ? '#7fbf3a' : kind === 'melon' ? '#4fa35a' : '#f58b2e', -.3, 1.02, 0, [Math.PI / 2, 0, 0]); A(G.tube(.145, .145, .07, 14), kind === 'apple' ? '#f3f7cf' : kind === 'melon' ? '#ff6f7d' : '#ffd27a', -.3, 1.02, 0, [Math.PI / 2, 0, 0]); }
  return k;
}
const glasses = {}, glassOf = kind => glasses[kind] ||= [1, .68, .36, .03].map(l => tumbler(new Kit(), kind, l).geo());
const EAT = { bites: [2, 3.8, 5.6], end: 7.8 }; // seconds
function makeGaytime(scale) {
  const g = new THREE.Group(), CUT = [1.2, .98, .76], BR = '#7a4520';
  const slab = (x0, x1, base, cut, drop, depth, bitten) => { // a bar whose top edge has bites out of it
    const pts = [[x0, base], [x1, base]];
    for (let i = 0; i <= 16; i++) {
      const x = mix(x1, x0, i / 16), dome = 1.2 - .24 * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(x / .33, 2))));
      const bite = cut + Math.abs(Math.sin((x + .4) * 9.5)) * .09 + x * .12;
      pts.push([x, (bitten ? Math.min(dome, bite) : dome) - drop]);
    }
    return prism(pts, depth);
  };
  const stages = CUT.map((cut, s) => {
    const k = new Kit().add(G.box(.13, .5, .06), '#f0d7a4', { p: [0, .2, 0], line: '#a87b45' });
    k.add(slab(-.32, .32, .38, cut, s ? .24 : 0, .3, s), '#eeb052', { line: BR });
    if (s) {
      k.add(slab(-.3, .3, .42, cut, .15, .25, s), '#5a3322', { line: BR });
      k.add(slab(-.27, 0, .46, cut, 0, .2, s), '#fff4d2', { line: BR }).add(slab(0, .27, .46, cut, 0, .2, s), '#e2a552', { line: BR });
    }
    for (let i = 0; i < 46; i++) { // biscuit crumbs
      const x = rnd(-.29, .29), y = rnd(.42, 1.14), f = i % 2 ? 1 : -1;
      if (y > (s ? cut - .24 + x * .12 : 1.12 - Math.abs(x) * .4)) continue;
      k.add(G.box(1, 1, 1), ['#ffe0a0', '#b06f30', '#f7c56a'][i % 3], { p: [x, y, f * .155], r: [rnd(3), rnd(3), rnd(3)], s: rnd(.035, .07) });
    }
    return k.mesh();
  });
  stages.push(new Kit().add(G.box(.13, .72, .06), '#f0d7a4', { p: [0, .31, 0], line: '#a87b45' }).mesh()); // just the stick
  stages.forEach(m => g.add(m)); g.scale.setScalar(scale); g.visible = false;
  let cup = null; g.serve = kind => { if (cup) g.remove(cup); cup = null; if (kind) { cup = new THREE.Group(); for (const q of glassOf(kind)) cup.add(inked(q)); g.add(cup); } g.sip = kind || null; }; // hold a glass instead
  g.stage = n => { stages.forEach((m, i) => m.visible = !cup && i === n); cup?.children.forEach((m, i) => m.visible = i === n); }; g.top = n => [1.15, 1, .78, .6][n] * scale; g.size = scale;
  return g;
}
const NOFOOD = { h: 0, b: 0, open: 0, chew: 0, n: 0, dn: 0 };
function eating(e) { // e = seconds since the first lick; h = held up, b = at the mouth, n = bites taken
  if (!e) return NOFOOD;
  const f = { h: smooth(0, .8, e) * (1 - smooth(EAT.end - .8, EAT.end, e)), b: 0, open: 0, chew: 0, n: 0, dn: 0 };
  for (const t of EAT.bites) { f.b = Math.max(f.b, Math.exp(-Math.pow((e - t) / .3, 2))); f.open = Math.max(f.open, Math.exp(-Math.pow((e - t + .28) / .2, 2))); if (e >= t) f.n++; f.dn += smooth(t, t + .4, e); if (e > t + .15 && e < t + 1.3) f.chew = Math.sin((e - t) * 17); }
  return f;
}
const sipping = f => ({ ...f, dn: 0, chew: 0, open: f.open * .35 }); // a straw needs no biting
