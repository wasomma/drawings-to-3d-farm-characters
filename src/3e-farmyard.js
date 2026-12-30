// ---------- The farmyard: gate, fences, sty, hen house, and animals with something to say ----------
{
  const WOOD = '#c08a58', DARK = '#8f6240', RED = '#e2574c', W = '#fff6e6';
  const panel = new Kit().add(G.box(.3, 2.3, .3), DARK, { p: [-1.3, 1.05, 0] }); for (const y of [.65, 1.25, 1.85]) panel.add(G.box(2.75, .24, .13), WOOD, { p: [0, y, .02], r: [0, 0, (y - 1.25) * .03] });
  const panels = [], run = (u0, v0, u1, v1) => {
    const L = Math.hypot(u1 - u0, v1 - v0), n = Math.round(L / 2.6), face = -FARM.a - Math.PI / 2 - Math.atan2(v1 - v0, u1 - u0);
    for (let i = 0; i < n; i++) { const q = (i + .5) / n, p = inFarm(mix(u0, u1, q), mix(v0, v1, q)); panels.push({ ...p, y: height(p.x, p.z) - .05, r: face, s: L / n / 2.6 }); }
    for (let i = 0; i <= L / 2; i++) BLOCKS.push({ ...inFarm(mix(u0, u1, i * 2 / L), mix(v0, v1, i * 2 / L)), r: .8 });
  };
  for (const [a, b, c, d] of [COWS, PIGS]) { run(a, d, b, d); run(b, d, b, c); run(b, c, a, c); run(a, c, a, d); }
  scene.add(crowd(panel.geo(), panels));

  const g = new THREE.Group(), k = new Kit(), s = sign(() => 'THE FARM', '#fff6e6', '#c8443b', 7.4, 1.7); // the gate stands open
  for (const x of [-4.8, 4.8]) k.add(G.box(.7, 10.4, .7), DARK, { p: [x, 5, 0] }).add(G.ball(.55, 10, 8), '#ffd23f', { p: [x, 10.5, 0] }); k.add(G.box(10.4, .5, .5), DARK, { p: [0, 10, 0] }).add(G.box(8, 2.2, .35), RED, { p: [0, 8.6, 0] });
  for (const e of [-1, 1]) { const A = (o, p, r = 0) => k.add(o, W, { p: [e * (4.8 + p[0] * .35), p[1], -p[0] * .94], r: [0, e * 1.21, r] }); for (const y of [.7, 1.5, 2.3]) A(G.box(3.8, .28, .16), [2.1, y]); for (const x of [.3, 3.9]) A(G.box(.28, 2.2, .2), [x, 1.5]); }
  g.add(k.mesh()); s.position.set(0, 8.6, .2); g.add(s); farmSet(g, 0, 13.5); g.updateMatrixWorld(true); for (const x of [-4.8, 4.8]) { const p = g.localToWorld(V(x, 0, 0)); BLOCKS.push({ x: p.x, z: p.z, r: .7 }); POSTS.push({ x: p.x, z: p.z, r: .7, h: 10 }); } PERCH.push(g.localToWorld(V(-2.6, 10.3, 0)));

  const sty = new Kit().add(G.box(5.4, 2.6, 2.8), '#d9a06a', { p: [0, 1.2, -.4] }).add(G.box(6.2, .35, 4.2), RED, { p: [0, 3, 0], r: [.2, 0, 0] }).add(G.box(2.2, 1.9, .2), '#5b3a33', { p: [0, .95, 1.02] }).add(G.ball(.9, 10, 7), '#f4cf62', { p: [0, .25, 1.2], s: [1.3, .35, .8] }); farmSet(sty.mesh(), 22.6, .9, 0, 2.2);
  const trough = (c, bits) => { const t = new Kit().add(G.box(3.6, .8, 1.2), DARK, { p: [0, .6, 0] }).add(G.box(3.3, .2, .9), c, { p: [0, .96, 0] }); if (bits) for (let i = 0; i < 6; i++) t.add(G.ball(.24, 8, 6), ['#f58b2e', '#8fd06a', '#ef4f45'][i % 3], { p: [-1.3 + i * .52, 1.08, (i % 2) * .3 - .15] }); return t.mesh(); };
  farmSet(trough('#7cc0e8'), -19, -10.4, 0, 1.6); farmSet(trough('#d9b04a', 1), 14.6, 1.7, 0, 1.6);

  const coop = new Kit().add(G.box(5, 3, 3.6), '#ffd23f', { p: [0, 2.7, 0] }).add(prism([[-2.5, 0], [2.5, 0], [0, 1.9]], 3.6), '#ffd23f', { p: [0, 4.15, 0] }).add(G.box(1.2, 1.5, .15), '#5b3a33', { p: [-1, 2.1, 1.84] }).add(G.box(1.5, .14, 3.2), WOOD, { p: [-1, .72, 3.2], r: [.45, 0, 0] }); // the hen house, up on legs with a ramp
  for (const e of [-1, 1]) { coop.add(G.box(3.7, .3, 4.4), RED, { p: [e * 1.5, 5.1, 0], r: [0, 0, -e * .65] }); for (const z of [-1.4, 1.4]) coop.add(G.box(.3, 1.5, .3), DARK, { p: [e * 2.1, .6, z] }); } frame(coop, 1.2, 3, 1.82, 1.2, 1); for (let i = 0; i < 4; i++) coop.add(G.box(1.3, .1, .16), W, { p: [-1, .3 + i * .33, 4.1 - i * .68] });
  farmSet(coop.mesh(), 18.4, -9.4, 0, 3, 6);

  const churn = new Kit().add(G.tube(.5, .55, 1.3, 14), '#cfd9e4', { p: [0, .65, 0] }).add(G.tube(.3, .5, .4, 14), '#cfd9e4', { p: [0, 1.5, 0] }).add(G.tube(.36, .36, .22, 14), '#94a8bd', { p: [0, 1.8, 0] }); for (const [u, v] of [[-6.6, -9.4], [-7.7, -8.6], [-7.9, -10]]) farmSet(churn.mesh(), u, v, 0, .6);
}

// Now and then somebody moos, but only if you are close enough to enjoy it
const chorus = { t: 4 };
spin.push((t, dt) => {
  if (!dt || (chorus.t -= dt) > 0) return; chorus.t = 4 + Math.random() * 6; const near = critters.filter(c => c.call && camera.position.distanceTo(c.m.position) < (who === 'farm' ? 90 : 38)); if (!near.length) return;
  const c = near[Math.floor(Math.random() * near.length)]; speak(c, any(c.says)); noise(c.call);
});
