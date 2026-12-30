// Animals that potter about
const critters = []; let rooFan;
{
  const sheep = new Kit(); [[0, 1.15, 0, .85], [0, 1.2, .55, .62], [0, 1.2, -.6, .65], [.35, 1.3, .1, .6], [-.35, 1.3, .1, .6], [0, 1.6, 0, .6]].forEach(([x, y, z, r]) => sheep.add(G.ball(r, 14, 10), '#fffaf0', { p: [x, y, z], line: '#8a7f78' }));
  sheep.add(G.ball(.38, 14, 10), '#5b4a55', { p: [0, 1.4, 1.2], s: [.85, 1.05, 1] }).add(G.ball(.3, 10, 8), '#fffaf0', { p: [0, 1.75, 1.05], line: '#8a7f78' }); for (const s of [-1, 1]) sheep.add(G.ball(.16, 8, 6), '#5b4a55', { p: [s * .42, 1.45, 1.1], s: [1.4, .6, .7] }).add(G.ball(.095, 10, 8), '#fffaf0', { p: [s * .16, 1.5, 1.5], line: '#5b4a55' }).add(G.ball(.05, 8, 6), '#2f2533', { p: [s * .16, 1.49, 1.58] }).add(G.tube(.1, .1, .7, 7), '#5b4a55', { p: [s * .35, .33, .45] }).add(G.tube(.1, .1, .7, 7), '#5b4a55', { p: [s * .35, .33, -.5] });
  const cowKit = (C = '#fffaf0', S = '#6a4b43', L = '#7a6a68') => { const cow = new Kit().add(G.ball(1, 18, 14), C, { p: [0, 1.75, 0], s: [.85, .85, 1.45], line: L }); [[.6, 2.1, .4, .42], [-.62, 1.8, -.4, .5], [.55, 1.6, -.8, .36], [-.3, 2.45, .5, .4]].forEach(([x, y, z, r]) => cow.add(G.ball(r, 12, 9), S, { p: [x, y, z], s: [.6, 1, 1] }));
  cow.add(G.ball(.52, 16, 12), C, { p: [0, 2.35, 1.6], s: [.85, 1, .95], line: L }).add(G.ball(.4, 14, 10), '#ffb0b8', { p: [0, 2.05, 2], s: [1, .7, .7] }); for (const s of [-1, 1]) { cow.add(G.ball(.07, 8, 6), '#3a3340', { p: [s * .22, 2.55, 2.02] }).add(G.ball(.24, 9, 7), S, { p: [s * .6, 2.55, 1.45], s: [1.3, .6, .5] }).add(G.cone(.09, .35, 7), '#f3dca0', { p: [s * .28, 2.95, 1.45], r: [0, 0, -s * .4] }); for (const z of [-.8, .8]) cow.add(G.tube(.17, .15, 1.3, 8), C, { p: [s * .45, .62, z], line: L }).add(G.tube(.18, .18, .22, 8), S, { p: [s * .45, .1, z] }); }
  cow.add(G.ball(.36, 12, 9), '#ffb0b8', { p: [0, 1.05, -.5], s: [1, .7, 1] }).add(G.wire([[0, 2.2, -1.35], [.05, 1.9, -1.65], [0, 1.2, -1.6]], .06, 8), C, { line: L }).add(G.ball(.15, 8, 6), S, { p: [0, 1.1, -1.6], s: [1, 1.5, 1] }); return cow; }, cow = cowKit();
  const hen = new Kit().add(G.ball(.4, 14, 10), '#f0a45a', { p: [0, .5, 0], s: [.8, .85, 1.1] }).add(G.ball(.24, 12, 8), '#f0a45a', { p: [0, .95, .3] }).add(G.cone(.24, .5, 8), '#d97c36', { p: [0, .72, -.42], r: [-.7, 0, 0] }).add(G.cone(.08, .2, 6), '#ffd23f', { p: [0, .93, .58], r: [1.57, 0, 0] }).add(G.ball(.1, 8, 6), '#ef4f45', { p: [0, 1.2, .28], s: [.5, 1, 1.3] }); for (const s of [-1, 1]) hen.add(G.tube(.03, .03, .25, 5), '#ffd23f', { p: [s * .12, .12, 0] }).add(G.ball(.045, 6, 5), '#3a3340', { p: [s * .13, 1, .48] });
  const herd = (make, homes, roam, hop, sp, o = {}) => homes.forEach(([a, r, s = 1], i) => { const m = make(i), [x, z] = polar(a, r); m.scale.setScalar(s); m.position.set(x, 0, z); m.rotation.y = rnd(6); scene.add(m); critters.push({ m, hx: x, hz: z, roam, hop, sp, gx: x, gz: z, wait: rnd(4), ph: rnd(6), size: s * .75, ...o }); });
  herd(() => sheep.mesh(), [[2.98, 76, 1.2], [3.05, 75, 1.2], [3.98, 78, 1.2], [4.05, 82, 1.2], [3.9, 74, 1.2]], 5, .22, 1.1);
  herd(() => hen.mesh(), [[1.57, 50, 1.3], [1.6, 66, 1.3]], 2.6, .12, 1.4);
  // Farm animals stay behind their fences, and wander over when somebody comes to look
  const stock = (make, homes, pen, sp, hop, size, voice) => homes.forEach(([u, v, s], i) => { const m = make(i), p = inFarm(u, v); m.scale.setScalar(s); m.position.set(p.x, 0, p.z); m.rotation.y = rnd(6); scene.add(m); critters.push({ m, pen, hop, sp, size: size * s, gx: p.x, gz: p.z, wait: rnd(4), ph: rnd(6), ...voice, height: voice.height * s, key: 'farm', get x() { return m.position.x; }, get z() { return m.position.z; } }); });
  const roan = cowKit('#c98352', '#fff3df', '#7a4326');
  stock(i => (i === 2 || i === 4 ? roan : cow).mesh(), [[-15, 7, 1.5], [-23, 4, 1.5], [-18, -4, 1.5], [-25, -7, 1.45], [-15.5, 2, .85], [-21, 10, .8]], [-26.6, -12.6, -9.4, 10.4], .9, .06, 1.35, { call: 'moo', says: ['MOO!', 'MOOOO!'], height: 3.4 });
  const pig = (c = '#ffb0c0', L = '#c9657e', mud) => {
    const k = new Kit().add(G.ball(.8, 18, 14), c, { p: [0, 1, 0], s: [.9, .88, 1.3], line: L }).add(G.ball(.55, 16, 12), c, { p: [0, 1.25, 1.05], line: L }).add(G.tube(.26, .28, .3, 14), '#ff8ba6', { p: [0, 1.17, 1.6], r: [Math.PI / 2, 0, 0], line: L }).add(G.wire([[0, 1.25, -1], [.16, 1.4, -1.15], [-.04, 1.52, -1.2], [-.1, 1.36, -1.3], [.1, 1.3, -1.42]], .055, 14), c, { line: L });
    for (const s of [-1, 1]) { k.add(G.ball(.05, 7, 5), '#a3405a', { p: [s * .1, 1.18, 1.75] }).add(G.ball(.075, 8, 6), '#2f2533', { p: [s * .22, 1.42, 1.5] }).add(G.cone(.22, .42, 6), '#ff9cb2', { p: [s * .34, 1.74, 1.05], r: [.55, 0, -s * .5], s: [1, 1, .5], line: L }).add(G.ball(.11, 8, 6), '#ff8ba6', { p: [s * .36, 1.18, 1.44], s: [1, .8, .5], line: '#ff8ba6' }); for (const z of [-.55, .6]) k.add(G.tube(.17, .15, .6, 9), c, { p: [s * .4, .32, z], line: L }).add(G.tube(.16, .16, .14, 9), '#a8596c', { p: [s * .4, .07, z] }); }
    if (mud) for (const [x, y, z, r] of [[.6, 1.05, .1, .4], [-.62, .9, -.4, .42], [.35, .6, -.7, .45], [-.3, 1.62, .2, .3], [.2, 1.62, 1.05, .2]]) k.add(G.ball(r, 10, 8), '#9a6a4a', { p: [x, y, z], s: [.5, .8, 1] }); return k.mesh();
  };
  stock(i => pig(i % 3 === 1 ? '#f7a48c' : undefined, i % 3 === 1 ? '#b0583f' : undefined, i % 2), [[14, 3.5, 1.35], [22, 4, 1.4], [23.5, 10, 1.3], [13.5, 10.5, .7], [20, 10.8, .65], [15, 5, .62], [21, 7, .68]], [12.4, 24.8, 2.4, 11.2], 1.2, .1, 1.1, { call: 'oink', says: ['OINK!', 'OINK OINK!', 'SNORT!'], height: 2.2 });
  stock(() => hen.mesh(), [[14, -5, 1.4], [16, -3, 1.35], [20, -4, 1.4], [12.5, -8, 1.35], [22, -7, 1.3]], [11, 24, -11, -2], 1.4, .12, .5, { call: 'cluck', says: ['CLUCK CLUCK!', 'BUK BUK!'], height: 1.4 });
  const muddy = pig(undefined, undefined, 1); muddy.scale.setScalar(1.4); { const p = inFarm(17.4, 7.6); BLOCKS.push({ ...p, r: 1.2 }); muddy.position.set(p.x, height(p.x, p.z) - .75, p.z); scene.add(muddy); spin.push(t => { const q = Math.pow(Math.max(0, Math.sin(t * .45)), 3); muddy.rotation.set(0, 2.6 + Math.sin(t * .2) * .3, q * Math.sin(t * 7) * .28, 'YXZ'); }); } // one of them has a bath
  const roo = (joey, c = '#d59a63', L = '#f3d9b4', dark) => {
    const k = new Kit(); k.add(G.ball(.8, 16, 12), c, { p: [0, 1.35, -.1], s: [.85, 1.25, .95], r: [.25, 0, 0] }).add(G.ball(.5, 14, 10), L, { p: [0, 1.35, .36], s: [.85, 1.25, .7], r: [.1, 0, 0] }).add(G.ball(.5, 14, 10), c, { p: [0, 2.35, .25], s: [.8, 1.1, .8] })
      .add(G.ball(.36, 14, 10), c, { p: [0, 3.05, .45], s: [.85, .95, 1] }).add(G.ball(.22, 12, 8), L, { p: [0, 2.95, .8], s: [.85, .75, 1.1] }).add(G.ball(.08, 8, 6), '#3a3340', { p: [0, 3.02, 1.02] }).add(G.wire([[0, .9, -.7], [0, .35, -1.4], [0, .18, -2.3]], .17, 14), c);
    for (const s of [-1, 1]) k.add(G.ball(.16, 10, 8), c, { p: [s * .2, 3.55, .35], s: [.7, 2, .45], r: [0, 0, -s * .2] }).add(G.ball(.06, 8, 6), '#2f2a33', { p: [s * .17, 3.15, .76] }).add(G.ball(.42, 12, 9), c, { p: [s * .55, .75, 0], s: [.65, 1.1, 1.1] }).add(G.ball(.2, 10, 7), c, { p: [s * .5, .14, .45], s: [.85, .65, 2.6] }).add(new THREE.CapsuleGeometry(.09, .5, 3, 7), c, { p: [s * .42, 2.05, .6], r: [-.9, 0, 0] });
    if (joey) k.add(G.ball(.24, 12, 9), c, { p: [0, 1.75, .78] }).add(G.ball(.1, 8, 6), c, { p: [.13, 2.02, .74], s: [.6, 1.6, .5] }).add(G.ball(.1, 8, 6), c, { p: [-.13, 2.02, .74], s: [.6, 1.6, .5] }).add(G.ball(.04, 6, 5), '#2f2a33', { p: [.08, 1.8, 1] }).add(G.ball(.04, 6, 5), '#2f2a33', { p: [-.08, 1.8, 1] });
    if (dark) for (const s of [-1, 1]) k.add(G.ball(.12, 8, 6), '#fbeedd', { p: [s * .27, 3, .68], s: [.5, .5, 1.6] }).add(G.ball(.13, 8, 6), dark, { p: [s * .42, 1.86, .84] }).add(G.ball(.2, 10, 7), dark, { p: [s * .5, .13, .85], s: [.9, .7, 1.4] }); // wallabies have pale cheeks and dark paws
    return k.mesh();
  };
  rooFan = joey => roo(joey);
  const kanga = i => roo(i % 2 === 0), wallaby = i => roo(i % 3 === 1, ['#b08467', '#a3786a', '#bb8f70'][i % 3], '#efd9bd', '#54382f');
  herd(kanga, [[3.28, 58, 1.45], [3.8, 58, 1.3], [3.5, 62, 1.5], [.1, 56, 1.4], [.62, 57, 1.35], [4.51, 92, 1.5]], 9, 1.5, 5, { roo: 1 });
  herd(wallaby, [[2.2, 44, .95], [3.02, 45, .9], [1.75, 58, .95], [4.45, 58, .95], [5.38, 58, .9], [5.3, 60, .8]], 7, .9, 3.8, { roo: 1 });
  // Quokkas: small, round, always smiling, and never shy of company
  const quokka = i => {
    const c = ['#b98a5e', '#a87b52', '#c4966a'][i % 3], L = '#ecd0a6', k = new Kit().add(G.ball(.72, 16, 12), c, { p: [0, .82, -.12], s: [.95, 1.05, 1.02], r: [.15, 0, 0] }).add(G.ball(.5, 14, 10), L, { p: [0, .78, .32], s: [.9, 1.05, .65] }).add(G.ball(.52, 16, 12), c, { p: [0, 1.72, .22], s: [1.05, .95, 1] }).add(G.ball(.3, 14, 10), L, { p: [0, 1.6, .6], s: [1.12, .82, .9] })
      .add(G.ball(.11, 10, 8), '#3a2c30', { p: [0, 1.74, .86], s: [1.15, .8, .8] }).add(G.wire([[-.25, 1.63, .74], [-.15, 1.52, .84], [0, 1.48, .88], [.15, 1.52, .84], [.25, 1.63, .74]], .02, 12), '#5a3230').add(G.ball(.075, 8, 6), '#ff9cab', { p: [0, 1.445, .84], s: [1.1, .55, .6] }).add(G.wire([[0, .45, -.75], [.1, .2, -1.2], [.3, .1, -1.5]], .085, 10), c);
    for (const s of [-1, 1]) k.add(G.ball(.2, 12, 9), c, { p: [s * .36, 2.13, .08], s: [1, 1.05, .5] }).add(G.ball(.12, 10, 7), '#f0b3a0', { p: [s * .36, 2.12, .16], s: [1, 1.05, .4] }).add(G.ball(.075, 9, 7), '#2f2533', { p: [s * .24, 1.83, .66] }).add(G.ball(.024, 6, 5), '#fffdf6', { p: [s * .22, 1.86, .73], line: '#fffdf6' }).add(G.ball(.09, 8, 6), '#f2a58f', { p: [s * .36, 1.63, .55], s: [1, .75, .5], line: '#f2a58f' }).add(new THREE.CapsuleGeometry(.085, .3, 3, 7), c, { p: [s * .3, 1.06, .56], r: [-1, 0, -s * .5] }).add(G.ball(.17, 10, 7), c, { p: [s * .34, .12, .3], s: [.85, .65, 2] });
    if (i % 3 === 0) k.add(G.ball(.2, 8, 5), '#7fc65a', { p: [0, 1.14, .82], s: [.55, 1.2, .2], r: [.3, 0, .4] }); return k.mesh();
  };
  herd(quokka, [[3.14, 42, 1.25], [3.18, 43.5, .75], [2.33, 41.5, 1.2], [4.83, 39.5, 1.25], [1.95, 42, 1.2], [3.86, 55, 1.25], [5.62, 54, 1.2], [5.66, 55.5, .72]], 7, .42, 2.6, { roo: 1, pal: 1, height: 2.7, key: 'farm', says: ['SMILE!', 'CHEESE!', 'HELLO, FRIEND!'] });
  for (const c of critters) if (c.pal) Object.defineProperties(c, { x: { get: () => c.m.position.x }, z: { get: () => c.m.position.z } });
  // Two wallabies have the seesaw, and a joey has a swing
  for (const s of [-1, 1]) { const m = wallaby(0); m.scale.setScalar(.72); m.position.set(s * 3.9, .1, 0); m.rotation.y = -s * Math.PI / 2; seesaw.add(m); }
  const j = roo(0); j.scale.setScalar(.62); j.position.set(0, -6.4, -.1); swings[0].add(j);
}
{ // gum trees, some with a koala having a nap, and a rotary clothes line in the back garden
  const put = (o, a, r, face = 0, b = 0, h = 0) => plant(o, a, r, face, b, h);
  // Gum trees: pale trunks, leaves in flat clumps, and a koala having a nap
  [[3.02, 38, 1.25], [3.98, 38, 1.2], [2.02, 57, 1.3], [5.68, 58, 1.25], [4.45, 60, 1.3], [1.15, 58, 1.2], [4.87, 73, 1.3]].forEach(([a, r, s], i) => {
    const k = new Kit(), B = '#eadfd0'; k.add(G.wire([[0, -.4, 0], [.25, 2.4, 0], [-.1, 4.8, .1], [.3, 7, 0]], .36, 18), B, { line: '#8f8072' }).add(G.wire([[0, 4, 0], [-1.2, 5.6, .2], [-2, 7, 0]], .2, 12), B, { line: '#8f8072' }).add(G.wire([[.1, 5, 0], [1.3, 6.2, -.2], [2.1, 7.2, 0]], .18, 12), B, { line: '#8f8072' });
    for (const [y, w] of [[1, .3], [2.6, .24], [3.8, .28]]) k.add(G.box(.12, .5, w), '#c99a77', { p: [.42 - (y > 3 ? .2 : 0), y, .2] });
    [[-2.1, 7.4, 0, 1.6], [.4, 8.2, 0, 2], [2.3, 7.6, 0, 1.6], [-.8, 6.6, .9, 1.1], [1.2, 6.5, .9, 1.1]].forEach(([x, y, z, q]) => k.add(G.ball(q, 14, 10), '#86ab7c', { p: [x, y, z], s: [1, .55, .9] }));
    if (i < 3) { const c = '#a9adb5'; k.add(G.ball(.55, 14, 10), c, { p: [.2, 3.7, .6], s: [.9, 1.1, .85] }).add(G.ball(.46, 14, 10), c, { p: [.2, 4.55, .7] }).add(G.ball(.15, 10, 8), '#3f3a42', { p: [.2, 4.52, 1.15], s: [.8, 1.2, .7] }); for (const e of [-1, 1]) k.add(G.ball(.24, 10, 8), c, { p: [.2 + e * .45, 4.9, .65] }).add(G.ball(.14, 8, 6), '#f3e9ee', { p: [.2 + e * .45, 4.9, .8] }).add(G.ball(.05, 8, 6), '#2f2a33', { p: [.2 + e * .18, 4.66, 1.1] }); }
    const m = k.mesh(); m.scale.setScalar(s); put(m, a, r, 0, .7, 10); for (const p of [[.4, 9.15, 0], [-2.1, 8.15, .2], [2.4, 8.35, .1]]) PERCH.push(Object.assign(m.localToWorld(V(...p)), { tree: 1 }));
  });
  const hoist = new THREE.Group(), hk = new Kit(), post = new Kit().add(G.tube(.1, .12, 4.4, 9), '#b9c3cc', { p: [0, 2.1, 0] }).mesh(); hoist.add(post);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); hk.add(G.wire([[0, 3.6, 0], [c * 2.3, 4.3, s * 2.3]], .05, 3), '#b9c3cc').add(G.wire([[c * 2.2, 4.27, s * 2.2], [-s * 2.2, 4.27, c * 2.2]], .025, 3), '#8a939c'); }
  [['#ffcd2e', 0], ['#fffaf0', 1], ['#ef4f45', 2], ['#7cc0e8', 3]].forEach(([c, i]) => { const a = i * Math.PI / 2 + Math.PI / 4, x = Math.cos(a) * 1.56, z = Math.sin(a) * 1.56; hk.add(prism(i % 2 ? [[-.75, 0], [.75, 0], [.75, -1.5], [-.75, -1.5]] : [[-.45, 0], [.45, 0], [.95, -.4], [.7, -.72], [.45, -.52], [.45, -1.4], [-.45, -1.4], [-.45, -.52], [-.7, -.72], [-.95, -.4]], .06), c, { p: [x, 4.25, z], r: [0, Math.PI / 2 - a, 0] }); });
  const arms = hk.mesh(); hoist.add(arms); hoist.scale.setScalar(1.35); put(hoist, 1.8, 59, 0, 1); spin.push(t => arms.rotation.y = t * .35);
}

// Birds: magpies strut and peck, cockatoos turn up in a noisy gang, lorikeets dart about in pairs, and kookaburras sit up high and laugh
const birds = [];
{
  const K = '#2c2f3a', Wh = '#fffdf6', GY = '#6d7280', CW = '#8d97ab', legs = (k, c) => { for (const s of [-1, 1]) k.add(G.tube(.035, .035, .5, 5), c, { p: [s * .17, .24, .05] }).add(G.box(.16, .05, .34), c, { p: [s * .17, .03, .14] }); return k; };
  const wing = (s, c, tip, line, edge) => new Kit().add(G.ball(.5, 12, 8), c, { p: [s * .5, 0, -.1], s: [1.15, .12, .8], line }).add(G.ball(.3, 10, 6), tip, { p: [s * .42, .04, .02], s: [1.1, .13, .7], line: edge || line }).geo();
  const eyes = (k, y, z, w, c = '#2f2533', r = .06) => { for (const s of [-1, 1]) k.add(G.ball(r, 8, 6), c, { p: [s * w, y, z] }); return k; };
  const KIND = {
    magpie: {
      size: 1.05, call: 'magpie', song: 1.4, high: .6, far: 13, body: () => legs(eyes(new Kit().add(G.ball(.5, 16, 12), K, { p: [0, .75, 0], s: [.8, .82, 1.35], r: [-.25, 0, 0] }).add(G.ball(.42, 14, 10), Wh, { p: [0, 1.0, -.2], s: [.78, .55, 1.1], r: [-.3, 0, 0], line: GY }).add(G.ball(.32, 14, 10), K, { p: [0, 1.35, .55] }).add(G.ball(.24, 12, 8), Wh, { p: [0, 1.35, .36], s: [.95, 1, .8], line: GY })
        .add(G.cone(.11, .55, 8), '#c9d3de', { p: [0, 1.32, 1.05], r: [1.62, 0, 0] }).add(G.box(.34, .07, .8), Wh, { p: [0, .62, -.95], r: [.18, 0, 0], line: GY }).add(G.box(.36, .08, .25), K, { p: [0, .7, -1.38], r: [.18, 0, 0] }), 1.42, .78, .2, '#d9822b'), K), wing: s => wing(s, K, Wh, undefined, GY),
      at: [[.2, 36], [1.2, 38], [2.9, 41], [3.6, 39], [4.9, 26], [5.4, 25.5]],
    },
    cockatoo: { // white, with a yellow crest that goes up when there is something to say
      size: 1.32, call: 'cockatoo', song: 1.1, high: .5, far: 14, says: ['SCREECH!', 'HELLO, COCKY!', 'SQUAWK!'], gang: 1, body: () => legs(eyes(new Kit().add(G.ball(.52, 16, 12), Wh, { p: [0, .82, 0], s: [.82, .95, 1.15], r: [-.5, 0, 0], line: CW }).add(G.ball(.36, 16, 12), Wh, { p: [0, 1.42, .42], line: CW }).add(G.ball(.17, 12, 9), '#4a4d5a', { p: [0, 1.36, .78], s: [.7, 1.05, .9] }).add(G.cone(.09, .24, 8), '#4a4d5a', { p: [0, 1.2, .86], r: [2.75, 0, 0] })
        .add(G.box(.42, .08, .85), Wh, { p: [0, .48, -.72], r: [.5, 0, 0], line: CW }).add(G.box(.26, .06, .5), '#ffe070', { p: [0, .4, -.7], r: [.5, 0, 0] }).add(G.ball(.1, 8, 6), '#ffedb0', { p: [.29, 1.38, .5], s: [.5, 1, 1], line: '#ffedb0' }).add(G.ball(.1, 8, 6), '#ffedb0', { p: [-.29, 1.38, .5], s: [.5, 1, 1], line: '#ffedb0' }), 1.5, .66, .23), '#7b7f8c'),
      wing: s => wing(s, Wh, '#ffe98f', CW, '#c9a93a'), crest: () => { const k = new Kit(); for (let i = 0; i < 5; i++) k.add(new THREE.CapsuleGeometry(.065, .42 - Math.abs(i - 1.5) * .05, 3, 7), i % 2 ? '#ffc72e' : '#ffdf4a', { p: [0, .2, -.04 - i * .055], r: [-.1 - i * .2, 0, 0] }); return k.geo(); },
      at: [[2.24, 84, 1], [2.33, 86, 1], [2.27, 88, 1], [1.95, 46], [2.05, 45]],
    },
    lorikeet: { // every colour in the pencil case
      size: .92, call: 'lorikeet', song: .7, high: .72, far: 17, gang: 1, body: () => legs(eyes(new Kit().add(G.ball(.42, 14, 10), '#4fb84a', { p: [0, .8, -.06], s: [.8, .95, 1.15], r: [-.55, 0, 0] }).add(G.ball(.34, 12, 9), '#ff7a2e', { p: [0, .88, .2], s: [.86, 1.05, .75] }).add(G.ball(.24, 12, 9), '#4a5fd8', { p: [0, .56, .12], s: [.95, .8, .9] }).add(G.ball(.31, 14, 10), '#c5e04a', { p: [0, 1.22, .26], s: [1.02, .6, .95] }).add(G.ball(.32, 14, 10), '#3f58d0', { p: [0, 1.4, .36] })
        .add(G.cone(.12, .3, 9), '#ef3f3a', { p: [0, 1.36, .72], r: [1.95, 0, 0] }).add(G.cone(.2, 1.1, 7), '#3fa350', { p: [0, .42, -.72], r: [-2.1, 0, 0], s: [1, 1, .45] }), 1.48, .59, .19, '#ef3f3a', .055), GY), wing: s => wing(s, '#4fb84a', '#ffd23f'),
      at: [[2.18, 39], [2.24, 38.4], [3.75, 41], [3.8, 42], [5.62, 40], [5.68, 41], [1.1, 40], [1.15, 41]],
    },
    kookaburra: {
      size: 1.25, call: 'kookaburra', song: 2.7, high: .97, far: 11, says: ['KOO-KOO-KA-KA!', 'KA-KA-KA-HA-HA!', 'HOO-HOO-HA-HA!'], body: () => { const k = new Kit().add(G.ball(.5, 16, 12), '#fbf1dc', { p: [0, .8, .04], s: [.86, 1, 1.05], r: [-.4, 0, 0], line: '#9a8468' }).add(G.ball(.46, 14, 10), '#8a5f43', { p: [0, .92, -.2], s: [.9, .85, 1.05], r: [-.5, 0, 0] }).add(G.ball(.43, 16, 12), '#fbf1dc', { p: [0, 1.5, .3], s: [1, .88, 1.08], line: '#9a8468' }).add(G.ball(.3, 12, 8), '#8a5f43', { p: [0, 1.76, .2], s: [.85, .5, 1.2] })
        .add(G.cone(.17, .85, 9), '#4a4048', { p: [0, 1.5, 1.02], r: [1.57, 0, 0], s: [1, 1, .62] }).add(G.cone(.14, .72, 9), '#f0d9b0', { p: [0, 1.4, .95], r: [1.57, 0, 0], s: [1, 1, .5] }); for (const s of [-1, 1]) k.add(G.ball(.24, 10, 8), '#6a4632', { p: [s * .34, 1.55, .3], s: [.4, .5, 1.25] }); for (let i = 0; i < 4; i++) k.add(G.box(.4, .08, .24), i % 2 ? '#f3e4c8' : '#b5683c', { p: [0, .56 - i * .06, -.55 - i * .2], r: [.3, 0, 0] }); return legs(eyes(k, 1.57, .62, .27, '#2f2533', .065), GY); }, wing: s => wing(s, '#7a523a', '#7cc8ee'),
      at: [[3.05, 40], [5.2, 40], [2.4, 74], [.95, 40]],
    },
  };
  for (const [kind, S] of Object.entries(KIND)) {
    const body = S.body().geo(), sides = [-1, 1].map(s => [s, S.wing(s)]), crest = S.crest?.();
    S.at.forEach(([a, r, gang], i) => {
      const g = new THREE.Group(), [x, z] = polar(a, r); g.add(inked(body)); const wings = sides.map(([s, geo]) => { const w = new THREE.Group(); w.position.set(s * .32, 1, .1); w.add(inked(geo, { shadow: S.size > 1 })); g.add(w); return { s, w }; });
      const b = { g, wings, kind, S, x, z, y: 0, yaw: rnd(6), gx: x, gz: z, wait: kind === 'kookaburra' ? .01 : 1 + rnd(4), fly: null, up: 0, ph: rnd(6), gang: S.gang ? kind + (kind === 'cockatoo' ? gang || 0 : i >> 1) : '' };
      if (crest) { b.crest = new THREE.Group(); b.crest.position.set(0, 1.7, .4); b.crest.add(inked(crest, { shadow: false })); g.add(b.crest); }
      b.voice = { key: 'farm', height: 2.3 * S.size, get x() { return g.position.x; }, get z() { return g.position.z; }, get up() { return g.position.y - height(g.position.x, g.position.z); } };
      g.scale.setScalar(S.size); scene.add(g); g.position.set(x, height(x, z), z); birds.push(b);
    });
  }
  // A bird bath by the park, which the lorikeets think is theirs
  const bath = new Kit().add(G.tube(.95, 1.1, .35, 14), '#d5cfc6', { p: [0, .15, 0] }).add(G.tube(.35, .5, 1.9, 12), '#e2dcd2', { p: [0, 1.1, 0] }).add(G.tube(1.65, .7, .65, 22), '#e2dcd2', { p: [0, 2.2, 0] }).add(G.tube(1.42, 1.42, .08, 22), '#7cc8ee', { p: [0, 2.52, 0] }).add(G.ring(1.55, .13), '#d5cfc6', { p: [0, 2.53, 0], r: [Math.PI / 2, 0, 0] }).mesh(); plant(bath, 2.21, 41.5, 0, 1.5);
  for (const a of [.3, 1.7, 3.2, 4.8]) PERCH.push(Object.assign(bath.localToWorld(V(Math.cos(a) * 1.5, 2.62, Math.sin(a) * 1.5)), { bath: 1 }));
}
const landing = b => { // a patch of grass or path with nobody on it
  for (let i = 0; i < 20; i++) {
    let [x, z] = polar(Math.random() * 6.283, Math.random() < .3 ? 24.6 + Math.random() * 1.6 : 33 + Math.random() * 36); if (b.kind === 'cockatoo' && Math.random() < .35) ({ x, z } = inFarm(Math.random() * 14 - 7, Math.random() * 15 - 7)); // cockatoos like the farmyard
    if (BLOCKS.every(o => Math.hypot(x - o.x, z - o.z) > o.r + .8) && !cast.some(c => Math.hypot(x - c.x, z - c.z) < 9)) return V(x, height(x, z), z);
  } return V(b.x, height(b.x, b.z), b.z); };
const free = (b, to) => !birds.some(o => o !== b && (o.fly ? o.fly.to : o.g.position).distanceToSquared(to) < 1.7);
const perchFor = b => { const l = PERCH.filter(p => b.kind === 'lorikeet' ? p.tree || p.bath : b.kind === 'kookaburra' ? !p.bath : !p.bath && !p.tree), own = l.length ? l : PERCH; return own[Math.floor(Math.random() * own.length)].clone(); };
function takeOff(b, to, up) { b.fly = { from: b.g.position.clone(), to, t: 0, T: Math.max(1.1, Math.hypot(to.x - b.x, to.z - b.z) / b.S.far), h: 3 + Math.hypot(to.x - b.x, to.z - b.z) * .08, up }; }
function flutter(dt, t) {
  for (const b of birds) {
    const { g, S } = b; let peck = 0, y = 0, flap = 0;
    if (b.fly) {
      const f = b.fly; f.t += dt / f.T; const q = Math.min(1, f.t), e = q * q * (3 - 2 * q); g.position.lerpVectors(f.from, f.to, e); y = Math.sin(q * Math.PI) * f.h; b.x = g.position.x; b.z = g.position.z; flap = 1; b.yaw += turn(b.yaw, Math.atan2(f.to.x - f.from.x, f.to.z - f.from.z)) * Math.min(1, dt * 7);
      g.position.y += y; if (q >= 1) { b.fly = null; b.up = f.up; b.wait = f.up ? 5 + Math.random() * (b.kind === 'kookaburra' ? 24 : 9) : 1.5 + Math.random() * 3; b.gx = b.x; b.gz = b.z; if (Math.random() < .5) warble(b); }
    } else {
      const scared = !b.up && cast.some(c => Math.hypot(b.x - c.x, b.z - c.z) < 4.6 && c.v > .3), dx = b.gx - b.x, dz = b.gz - b.z, d = Math.hypot(dx, dz);
      if (scared || (b.wait -= dt) <= 0) {
        if (b.kind === 'kookaburra' && b.up && Math.random() < .5) { warble(b); b.wait = 7 + Math.random() * 14; } // too good a spot to leave
        else if (scared || b.up || Math.random() < (b.kind === 'kookaburra' ? 1 : .3)) {
          const up = b.kind === 'kookaburra' || !b.up && Math.random() < S.high || b.kind === 'lorikeet' && Math.random() < .5, to = up ? perchFor(b) : landing(b); if (!free(b, to)) b.wait = .4;
          else { takeOff(b, to, up); if (b.gang) for (const o of birds) if (o !== b && o.gang === b.gang && !o.fly && Math.random() < .85) { // off they all go together
            const spots = up ? PERCH.filter(p => p.distanceTo(to) < 9 && p.distanceTo(to) > .5).map(p => p.clone()) : [0, 1, 2, 3].map(() => { const a = Math.random() * 6.28, r = 1.8 + Math.random() * 1.8, x = to.x + Math.cos(a) * r, z = to.z + Math.sin(a) * r; return V(x, height(x, z), z); }).filter(p => BLOCKS.every(q => Math.hypot(p.x - q.x, p.z - q.z) > q.r + .6)), p = spots.find(p => free(o, p)); if (p) { takeOff(o, p, up); o.fly.T *= 1.05 + Math.random() * .2; } } }
        }
        else { const a = Math.random() * 6.28, x = b.x + Math.cos(a) * 2.6, z = b.z + Math.sin(a) * 2.6; if (BLOCKS.every(o => Math.hypot(x - o.x, z - o.z) > o.r + .6)) { b.gx = x; b.gz = z; } b.wait = 2.5 + Math.random() * 3; }
      }
      if (!b.fly && !b.up && d > .15) { b.yaw += turn(b.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 8); const s = Math.min(d, dt * 2.4); b.x += dx / d * s; b.z += dz / d * s; y = Math.abs(Math.sin(t * 9 + b.ph)) * .16; } else if (!b.up) peck = Math.pow(Math.max(0, Math.sin(t * 2.2 + b.ph)), 6);
      if (!b.fly && !b.up) g.position.set(b.x, height(b.x, b.z) + y, b.z);
    }
    const loud = b.sing > 0, ha = loud && b.kind === 'kookaburra' ? Math.sin(t * 26) * .09 : 0; g.rotation.set(peck * .75 + (loud ? -.35 + ha : 0), b.yaw, 0, 'YXZ'); if (loud) b.sing -= dt;
    if (b.crest) { b.fan = mix(b.fan || 0, loud || b.fly ? 1 : Math.max(0, Math.sin(t * .5 + b.ph) * 1.6 - .9), Math.min(1, dt * 8)); b.crest.rotation.x = mix(-.8, .15, b.fan); }
    b.open = mix(b.open || 0, flap, Math.min(1, dt * 9)); const beat = b.kind === 'lorikeet' ? 27 : 17; for (const { s, w } of b.wings) { w.rotation.set(0, s * (1 - b.open) * 1.25, s * mix(-1.05, Math.sin(t * beat + b.ph) * .85, b.open)); w.scale.setScalar(mix(.72, 1.25, b.open)); }
  }
}
function warble(b) { b.sing = b.S.song; if (camera.position.distanceTo(b.g.position) > 48) return; noise(b.S.call); if (b.S.says && camera.position.distanceTo(b.g.position) < 40) speak(b.voice, any(b.S.says)); }
function potter(dt, t) {
  for (const c of critters) {
    const { m } = c, dx = c.gx - m.position.x, dz = c.gz - m.position.z, d = Math.hypot(dx, dz); let y = 0, nod = 0;
    const near = c.roo && cast.find(o => Math.hypot(m.position.x - o.x, m.position.z - o.z) < (c.pal ? 2.8 : 4.5) && o.v > .3); if (near && c.wait > .3) c.wait = .01;
    if (c.wait > 0) { c.wait -= dt; nod = Math.max(0, Math.sin(t * (c.roo ? .7 : 1.3) + c.ph)) * (c.roo ? .3 : .16); const px0 = m.position.x, pz0 = m.position.z; if (c.friend) { const o = c.friend, far = Math.hypot(o.x - px0, o.z - pz0); if (far > 7) c.friend = null; else { m.rotation.y += turn(m.rotation.y, Math.atan2(o.x - px0, o.z - pz0)) * Math.min(1, dt * 5); nod = -.22; if (!c.said && far < 5.5) { c.said = 1; if (camera.position.distanceTo(m.position) < 42) { speak(c, any(c.says)); noise('quokka'); } } } } // sit up and beam at them
      if (c.wait <= 0) c.said = 0; if (c.wait <= 0) for (let i = 0; i < 8; i++) { if (c.pen) { const [a, b, e, f] = c.pen, o = i < 5 && cast.find(o => { const [u, v] = farmUV(o.x, o.z); return within(c.pen, u, v, 8); }), [u, v] = o ? farmUV(o.x, o.z) : [mix(a, b, Math.random()), mix(e, f, Math.random())], p = inFarm(clamp(u + (o ? Math.random() * 5 - 2.5 : 0), a, b), clamp(v + (o ? Math.random() * 9 - 4.5 : 0), e, f)); c.gx = p.x; c.gz = p.z; } else if (c.pal && i < 4 && (c.friend = cast.find(o => o.v < .3 && !plays(o) && !o.ride && Math.hypot(o.x - px0, o.z - pz0) < 15 && !critters.some(q => q !== c && q.friend === o)))) { const o = c.friend, a = Math.atan2(px0 - o.x, pz0 - o.z) + (Math.random() - .5) * i, r = o.radius + 1.7; c.gx = o.x + Math.sin(a) * r; c.gz = o.z + Math.cos(a) * r; } else { const [x, z] = polar(Math.random() * 6.28, Math.sqrt(Math.random()) * c.roam); c.gx = c.hx + x; c.gz = c.hz + z; } const px = m.position.x, pz = m.position.z; if ((c.pen ? !critters.some(o => o !== c && o.pen === c.pen && Math.hypot(o.gx - c.gx, o.gz - c.gz) < c.size + o.size + .3) : c.friend || clear(c.gx, c.gz, .4)) && BLOCKS.every(b => { const ux = c.gx - px, uz = c.gz - pz, q = clamp(((b.x - px) * ux + (b.z - pz) * uz) / (ux * ux + uz * uz + .01), 0, 1); return Math.hypot(px + ux * q - b.x, pz + uz * q - b.z) > b.r + .5; })) break; c.gx = px; c.gz = pz; } c.air = 0; }
    else if (d < .4) c.wait = c.roo ? 1.5 + Math.random() * 7 : 2 + Math.random() * 6;
    else if (c.roo) { // big easy bounds: lean in on take-off, back on landing
      c.air += dt * (c.hop > 1.2 ? 1.75 : 2.3); const q = c.air % 1; m.rotation.y += turn(m.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 7); const s = Math.min(d, c.sp * dt * (q < .82 ? 1.2 : .15)); m.position.x += dx / d * s; m.position.z += dz / d * s; const u = Math.min(1, q / .82); y = 4 * u * (1 - u) * c.hop; nod = (u - .5) * -.2 + .3;
    } else { m.rotation.y += turn(m.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 4); m.position.x += Math.sin(m.rotation.y) * c.sp * dt; m.position.z += Math.cos(m.rotation.y) * c.sp * dt; y = Math.abs(Math.sin(t * 7 + c.ph)) * c.hop; }
    for (const o of critters) if (o !== c && o.pen === c.pen) { const ex = m.position.x - o.m.position.x, ez = m.position.z - o.m.position.z, e = Math.hypot(ex, ez) || 1, R = c.size + o.size; if (e < R) { const k = (R - e) * Math.min(1, dt * 3) * .5; m.position.x += ex / e * k; m.position.z += ez / e * k; } }
    for (const b of BLOCKS) { const ex = m.position.x - b.x, ez = m.position.z - b.z; if (Math.abs(ex) < b.r && Math.abs(ez) < b.r) { const e = Math.hypot(ex, ez) || 1; if (e < b.r) { m.position.x = b.x + ex / e * b.r; m.position.z = b.z + ez / e * b.r; } } }
    if (c.pen) { const [u, v] = farmUV(c.x, c.z), [a, b, e, f] = c.pen; if (!within(c.pen, u, v, .9)) { const p = inFarm(clamp(u, a - .9, b + .9), clamp(v, e - .9, f + .9)); m.position.x = p.x; m.position.z = p.z; } } // no squeezing through the rails
    m.position.y = height(m.position.x, m.position.z) + y; c.nod = mix(c.nod || 0, nod, Math.min(1, dt * 9)); m.rotation.x = c.nod; m.rotation.order = 'YXZ';
  }
  flutter(dt, t);
}
