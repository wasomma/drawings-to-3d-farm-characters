// ---------- Four more drawings: Santa hat, Muscles, Sleepy and the Troll ----------
Object.assign(INK, { tan: '#c9a35a', tanDeep: '#94702c', tanLine: '#5d4214', sand: '#ecd09a', sandLine: '#8f6a2a', leaf: '#8cc152', leafDeep: '#3f8a34', leafLine: '#2c5c1c', pale: '#a9d6f2', pink: '#e0568a', pinkLine: '#8e2450', yellow: '#ffd54a' });

// A big bare foot with its heel at the origin, toes along +z
function bareFoot({ L, W, H, c, line, n = 5, claw }) {
  const side = [[-.24, .35], [-.2, .8], [0, 1], [.2, .88], [.5, .52], [.78, .28], [.82, .08], [.4, 0], [-.1, 0], [-.22, .1]].map(([x, y]) => [x * L, y * H]);
  const kit = new Kit().add(inflate(side, [.2 * L, .36 * H], W * .43, 48, 8).rotateY(-Math.PI / 2), c, { line }).add(G.ball(1, 20, 14), c, { p: [0, H * .2, L * .6], s: [W * .5, H * .22, L * .24], line });
  for (let i = 0; i < n; i++) {
    const q = i / (n - 1) * 2 - 1, x = q * W * .42, z = L * (.86 - q * q * .07), r = W * .13 * (1 + .25 * q);
    if (claw) kit.add(G.cone(W * .09, L * .42, 8), claw, { p: [x, H * .16, z + L * .08], r: [Math.PI / 2 + .25, 0, -q * .35], line });
    else kit.add(G.ball(1, 12, 9), c, { p: [x, H * .17, z], s: [r, r * .85, L * .12], line }).add(G.ball(1, 8, 6), INK.paper, { p: [x, H * .17 + r * .62, z + L * .05], s: [r * .55, r * .3, L * .045], line });
  }
  return kit;
}
const fingers4 = (kit, c, line, { r = .035, len = .2, n = 4, spread = 1.5, at = 0 } = {}) => { for (let i = 0; i < n; i++) { const a = at + (i / (n - 1) - .5) * spread; kit.add(new THREE.CapsuleGeometry(r, len, 3, 7), c, { p: [Math.sin(a) * len * .8, -Math.cos(a) * len * .8, 0], r: [0, 0, a], line }); } return kit; };
// A little cloth triangle that hugs whatever it is laid on
function patch(z, a, b, c, n = 7) {
  const P = [], at = (i, j) => { const u = i / n, v = j / n, x = a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v; return [x, y, z(x, y) + .035]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { P.push(...at(i, j), ...at(i + 1, j), ...at(i, j + 1)); if (j < n - i - 1) P.push(...at(i + 1, j), ...at(i + 1, j + 1), ...at(i, j + 1)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}

function makeSanta() {
  const k = .0047, X = x => (x - 480) * k, Y = y => (1900 - y) * k, W0 = 3.35, y0 = y => Y(y) - W0, root = new THREE.Group(), up = new THREE.Group(); root.add(up); // `up` pivots at the waist
  const R = '#e2606a', RD = '#c22f42', RL = '#7d1a2a', GR = '#c3dd7c', GD = INK.greenDeep, GL = INK.greenLine, T = INK.tan, TL = INK.tanLine;
  const tk = new Kit().add(inflate([[250, 778], [330, 763], [460, 745], [560, 744], [680, 746], [797, 756], [700, 820], [605, 886], [545, 950], [517, 1010], [500, 1095], [470, 1108], [435, 1100], [398, 1030], [335, 950], [288, 860]].map(([x, y]) => [X(x), y0(y)]), [X(490), y0(850)], .55, 76, 9), R, { line: RL });
  const tz = skin(tk.geo()), ink = p => tk.add(G.wire(drawOn(tz, X, y0, p, .02), .035, 10), RD, { line: RL });
  ink([[366, 838], [385, 846], [406, 830]]); ink([[536, 822], [560, 830], [586, 815]]); tk.add(G.ball(.06, 10, 8), RD, { p: [X(458), y0(1010), tz(X(458), y0(1010))], s: [1, 1, .5], line: RL });
  tk.add(G.tube(.2, .4, .5, 16), INK.yellow, { p: [X(460), y0(1165), 0], s: [1, 1, .9], line: '#b98900' });
  const fuzz = []; for (let i = 0; i < 60; i++) { const a = i * 1.9, y = Math.sin(i * 2.7) * .16; fuzz.push([Math.cos(a) * .27, y, Math.sin(a) * .25]); } tk.add(G.wire(fuzz, .03, 260), '#f07a28', { p: [X(466), y0(1112), 0], line: INK.orangeLine }); up.add(tk.mesh()); // a fluffy orange belt
  // Head: turned a little to one side, as drawn, with a nose that goes on and on
  const head = new THREE.Group(); up.add(head); const HY = y0(690);
  const hk = new Kit().add(G.ball(1, 26, 20), GR, { p: [0, .52, 0], s: [.5, .56, .46], line: GL }).add(G.tube(.13, .13, .5, 12), GR, { p: [0, -.08, -.02], line: GL }).add(new THREE.CapsuleGeometry(.13, .34, 6, 14), '#d8ea9c', { p: [.02, .44, .62], r: [Math.PI / 2 + .3, 0, 0], line: GL });
  for (const s of [-1, 1]) { hk.add(G.ball(.14, 14, 10), GR, { p: [s * .5, .47, -.02], s: [.55, 1, .8], line: GL }); for (let i = 0; i < 4; i++) hk.add(G.wire([[s * .43, .86, .16 - i * .1], [s * .5, .7, .14 - i * .1], [s * .46, .62, .1 - i * .1]], .025, 5), GD, { line: GL }); }
  head.add(hk.mesh());
  const eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * .165, .72, .4); head.add(e); e.add(new Kit().add(G.ball(.175, 20, 14), INK.paper, { s: [1, 1.05, .8], line: GL }).mesh()); const p = new Kit().add(G.ball(.05, 10, 8), GL, { p: [0, 0, .135], s: [1, 1, .5] }).mesh(); e.add(p); return { e, p }; });
  const mouth = new THREE.Group(); mouth.position.set(0, .22, .33); head.add(mouth); { const m = new Kit().add(G.ball(1, 18, 12), '#5b2b1a', { s: [.27, .13, .13], line: GL }); for (let i = 0; i < 6; i++) m.add(G.box(.068, .075, .04), INK.paper, { p: [-.18 + i * .072, .05, .115 - Math.pow((i - 2.5) / 3.2, 2) * .05], line: GL }); mouth.add(m.mesh()); }
  const hat = new Bendy(head, { rings: 26, sides: 16, r: t => mix(.52, .075, Math.pow(t, .75)), color: () => INK.green, line: () => GL });
  const fur = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; fur.push([Math.cos(a) * .53, .95 + (i % 2 ? .06 : -.05), Math.sin(a) * .5]); } head.add(new Kit().add(G.wire(fur, .085, 120, true), INK.paper, { line: GL }).mesh());
  const pom = new Kit().add(G.ball(.17, 14, 10), INK.paper, { line: GL }).mesh(); head.add(pom);
  const arms = [-1, 1].map(s => { const tube = new Bendy(up, { rings: 16, sides: 9, r: t => mix(.1, .065, t), color: () => R, line: () => RL }), hand = new THREE.Group(); up.add(hand); hand.add(fingers4(new Kit().add(G.ball(.1, 10, 8), R, { line: RL }), RD, RL, { len: .19, r: .03 }).mesh()); return { s, tube, hand, sh: s > 0 ? V(X(780), y0(772), 0) : V(X(262), y0(790), 0) }; });
  // Enormous shaggy haunches with claws
  const legs = [[-1, X(262), 2.05, .88, 1.1, -.72], [1, X(690), 2.2, .76, 1.02, 1.02]].map(([s, x, y, a, b, fx]) => {
    const g = new THREE.Group(), m = new Kit().add(G.ball(1, 28, 20), T, { s: [a, b, .95], line: TL }); root.add(g);
    for (let i = 0; i < 7; i++) { const u = -.6 + i * .2, v = .5 - (i % 3) * .28; m.add(G.wire([[u, v, 0], [u - .05, v - .16, 0], [u - .14, v - .3, 0]].map(([x, y]) => [x * a, y * b, .97 * Math.sqrt(Math.max(0, 1 - x * x - y * y))]), .025, 6), INK.tanDeep, { line: TL }); }
    for (let i = 0; i < 16; i++) { const u = -.65 + (i % 4) * .4, v = .7 - Math.floor(i / 4) * .36 - (i % 2) * .12; m.add(G.wire([[u, v, 0], [u - .03, v - .16, 0], [u - .1, v - .3, 0]].map(([x, y]) => [x * a, y * b, -.97 * Math.sqrt(Math.max(.02, 1 - x * x - y * y))]), .025, 6), INK.tanDeep, { line: TL }); } // shaggy all the way round
    g.add(m.mesh()); const foot = new THREE.Group(); root.add(foot); foot.add(bareFoot({ L: 1.15, W: 1, H: .72, c: T, line: TL, n: 4, claw: INK.paper }).mesh());
    return { s, g, x, y, fx, foot, tube: new Bendy(root, { rings: 10, sides: 14, r: () => .36, color: () => T, line: () => TL }) };
  });
  const seat = new Kit().add(G.ball(1, 24, 16), T, { s: [1.05, .85, .98], line: TL }).mesh(); root.add(seat); const treat = makeGaytime(1); up.add(treat);
  return {
    key: 'santa', root, height: 7.4, radius: 2.2, speed: 2.5, stride: 3, say: 'HO HO HO!', eyeY: 6.4, stomp: .9, treat, cap: new THREE.Group(),
    pose(t, ph, w, tr, dt, ea, act) {
      const TAU = Math.PI * 2, ho = tr > 0 ? Math.abs(Math.sin(tr * TAU * 1.5)) * Math.sin(Math.min(1, tr * 1.05) * Math.PI) : 0, sig = act?.sig || 0, six = act?.six;
      const sway = Math.cos((ph - .04) * TAU) * .26 * w, dip = Math.abs(Math.sin(ph * TAU)) * .14 * w; seat.position.set(-sway, 2.62 - dip, 0);
      legs.forEach(({ s, g, x, y, fx, foot, tube }) => { const f = step(ph + (s > 0 ? .5 : 0), this.stride * .56 * w, .7 * w, .58); g.position.set(x - sway * .7, y - dip * .6 + f.y * .5 + ho * .06, f.z * .5); g.rotation.set(-f.z * .18, 0, 0); foot.position.set(fx, f.y, f.z + .05); foot.rotation.set(-f.up * .35, s * .32, 0, 'YXZ'); tube.set([V(g.position.x, g.position.y - .1, g.position.z), V(mix(g.position.x, fx, .6), mix(g.position.y, f.y + .6, .6), mix(g.position.z, f.z, .6)), V(fx, f.y + .5, f.z + .08)]); });
      up.position.set(-sway, W0 - dip + ho * .12, 0); up.rotation.set(-ho * .1, Math.sin(ph * TAU) * .14 * w, sway * .25 + Math.sin(t * 1.3) * .02);
      head.position.set(X(486), HY + Math.sin(t * 1.8) * .02, .02 + ea.b * .06); head.rotation.set(ea.b * .1 - ho * .22, .32 * (1 - ea.h) * (1 - sig) + Math.sin(t * .7) * .22 * (1 - ea.h), -sway * .2 + Math.sin(t * 1.1) * .04 + ea.chew * .03);
      const sw = Math.sin(t * 2.6) * .05 + Math.sin(ph * TAU * 2) * .1 * w + ho * .35, tip = V(-1.12, .42 + sw * .8, -.1 + Math.sin(t * 1.9) * .06);
      hat.set([V(0, .9, 0), V(-.02, 1.28, -.02), V(-.38, 1.62 + sw * .15, -.05), V(-.82, 1.42 + sw * .4, -.08), V(-1.04, .95 + sw * .7, -.1), tip]); pom.position.copy(tip).y -= .1;
      arms.forEach(({ s, tube, hand, sh }) => {
        const sg = Math.sin(ph * TAU + (s > 0 ? Math.PI : 0)) * .5 * w, grab = s > 0 ? ea.h : 0, belly = tr > 0 ? Math.sin(Math.min(1, tr * 1.05) * Math.PI) : 0;
        const p = V(sh.x + s * .5, sh.y - 1.12 + Math.sin(t * 2 + s) * .03, .12 + sg); p.lerp(V(s * .35, y0(1000) + ho * .1, .62), belly); // hands on the belly for a good laugh
        if (sig) p.lerp(six ? V(sh.x + s * .1, sh.y + 1.35, .1) : V(s > 0 ? Math.sin(t * 7) * .9 : sh.x - .3, s > 0 ? sh.y - .1 : sh.y - 1, s > 0 ? .95 : .2), sig); // umpire's signals: both arms up for six, a sweep for four
        p.lerp(V(mix(.95, .3, ea.b), HY + mix(-.55, -.86, ea.b) + ea.dn * .2, mix(.75, .66, ea.b)), grab);
        const mid = sh.clone().lerp(p, .5); mid.x += s * .22 * (1 - grab * .3); mid.y -= .06 + grab * .3; tube.set([sh, mid, p]); hand.position.copy(p); hand.rotation.set(0, 0, s * .3 + (sig && (six || s > 0) ? s * -2.8 * sig : 0) + grab * 2.6); if (grab) { treat.position.copy(p); treat.rotation.set(-.12, 0, .02); }
      });
      const blink = (t * .35 % 1) > .965 ? .1 : 1; eyes.forEach(({ e, p }) => { e.scale.y = blink; p.position.set(Math.sin(t * .9) * .05 + .02, -ea.h * .05, 0); }); mouth.scale.y = 1 + Math.max(ho * 1.1, ea.open * 1.2, Math.abs(ea.chew) * .3);
    },
  };
}

function makeMuscles() {
  const k = .0052, X = x => (x - 510) * k, Y = y => (1870 - y) * k, W0 = Y(1100), y0 = y => Y(y) - W0, root = new THREE.Group(), up = new THREE.Group(); root.add(up);
  const B = '#79bfe8', BD = INK.skyDeep, BL = INK.skyLine, S = INK.sand, SL = INK.sandLine, L = '#b7d977', LL = INK.greenLine;
  const tk = new Kit().add(inflate([[405, 832], [465, 806], [590, 804], [645, 832], [664, 920], [640, 1000], [622, 1060], [620, 1112], [392, 1112], [390, 1060], [386, 1000], [362, 920]].map(([x, y]) => [X(x), y0(y)]), [X(510), y0(945)], .66, 64, 9), B, { line: BL }), tz = skin(tk.geo());
  for (const p of [[[478, 920], [500, 928], [512, 922], [528, 898]], [[538, 900], [556, 928], [568, 916], [592, 905]]]) tk.add(G.wire(drawOn(tz, X, y0, p, .02), .035, 14), BD, { line: BL }); up.add(tk.mesh());
  const arms = [-1, 1].map(s => { // cloud-shaped muscles, small hands
    const puffs = [[.54, 850, .4], [.82, 912, .41], [.8, 985, .38]].map(([x, y, r]) => { const m = new Kit().add(G.ball(r, 20, 14), B, { s: [1, 1, .95], line: BL }).mesh(); m.position.set(s * x, y0(y), .02); up.add(m); return m; });
    const tube = new Bendy(up, { rings: 14, sides: 12, r: t => mix(.25, .13, t), color: () => B, line: () => BL }), hand = new THREE.Group(); up.add(hand);
    hand.add(fingers4(new Kit().add(G.ball(.17, 14, 10), B, { s: [1, 1.05, .7], line: BL }), B, BL, { len: .2, r: .06, n: 4, spread: 1.5 }).add(new THREE.CapsuleGeometry(.055, .14, 3, 7), B, { p: [-s * .18, .06, .05], r: [0, 0, s * 1.1], line: BL }).mesh()); return { s, puffs, tube, hand };
  });
  // Head: hardly a head at all. Two mismatched eyes and a pout.
  const neck = new Bendy(up, { rings: 26, sides: 18, r: t => t > .86 ? .34 * Math.sqrt(1 - Math.pow((t - .86) / .14, 2) * .97) : mix(.38, .33, t), color: () => S, line: () => SL }), face = new THREE.Group(); up.add(face);
  const eyes = [[-.46, .3, .26, .28], [.47, .24, .37, .3]].map(([x, y, a, b], i) => {
    const e = new THREE.Group(); e.position.set(x, y, .12); face.add(e); e.add(new Kit().add(G.ball(1, 24, 16), INK.paper, { s: [a, b, .27], line: SL }).mesh());
    const p = new Kit().add(G.ball(.08, 12, 10), '#8a5a1c', { p: [0, i ? -.03 : .02, .235], s: i ? [1.2, 1, .5] : [.75, 1.5, .5], line: SL }).mesh(); e.add(p);
    const lid = new THREE.Group(); e.add(lid); lid.add(new Kit().add(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI * .5), S, { s: [a * 1.07, b * 1.08, .3], line: SL }).add(G.ring(1, .05, Math.PI * 2, 30), SL, { r: [Math.PI / 2, 0, 0], s: [a * 1.06, .29, 1] }).mesh()); return { e, p, lid };
  });
  const lips = new THREE.Group(); lips.position.set(-.03, -.16, .33); face.add(lips); lips.add(new Kit().add(G.ball(.13, 14, 10), '#e58673', { p: [-.09, .06, 0], s: [1.1, .85, .7], r: [0, 0, .4], line: '#94402f' }).add(G.ball(.13, 14, 10), '#e58673', { p: [.09, .04, 0], s: [1.1, .85, .7], r: [0, 0, -.4], line: '#94402f' }).mesh()); const lower = new Kit().add(G.ball(.15, 14, 10), '#dd7462', { s: [1.15, .75, .75], line: '#94402f' }).mesh(); lips.add(lower);
  const hips = new THREE.Group(); root.add(hips); { const m = new Kit().add(G.tube(.6, .78, .52, 24), INK.leaf, { p: [0, -.24, 0], s: [1, 1, .78], line: LL }).add(G.tube(.62, .62, .12, 24), INK.leafDeep, { p: [0, .01, 0], s: [1, 1, .79], line: LL }); for (const s of [-1, 1]) m.add(G.tube(.42, .48, .56, 20), INK.leaf, { p: [s * .42, -.62, 0], s: [1, 1, 1.05], r: [0, 0, s * .06], line: LL }).add(G.ring(.46, .045, Math.PI * 2, 24), INK.leafDeep, { p: [s * .44, -.86, 0], r: [Math.PI / 2, 0, 0], line: LL }); hips.add(m.mesh()); }
  const legs = [-1, 1].map(s => { const foot = new THREE.Group(); root.add(foot); foot.add(bareFoot({ L: 2.05, W: 1.15, H: .95, c: L, line: LL }).mesh()); return { s, foot, tube: new Bendy(root, { rings: 20, sides: 14, r: t => .24 + .07 * Math.exp(-Math.pow((t - .5) / .13, 2)) + .03 * t, color: () => L, line: () => LL }) }; });
  const treat = makeGaytime(1.05); up.add(treat); const cap = makeCap(.35); cap.position.set(0, .28, -.04); face.add(cap);
  return {
    key: 'muscles', root, height: 6.8, radius: 2.4, speed: 2.5, stride: 3.6, say: 'FLEX!', eyeY: 6.3, stomp: 1.2, treat, cap,
    pose(t, ph, w, tr, dt, ea) {
      const TAU = Math.PI * 2, flex = tr > 0 ? smooth(0, .15, tr) * (1 - smooth(.82, 1, tr)) : 0, pump = flex * (.5 + .5 * Math.sin(t * 11));
      const sway = Math.cos((ph - .04) * TAU) * .3 * w, dip = Math.abs(Math.sin(ph * TAU)) * .15 * w; hips.position.set(-sway, W0 - dip, 0); hips.rotation.set(0, Math.sin(ph * TAU) * .1 * w, 0);
      up.position.set(-sway, W0 - dip, 0); up.rotation.set(-flex * .06, -Math.sin(ph * TAU) * .18 * w, sway * .22 + Math.sin(t * 1.2) * .02); up.scale.setScalar(1 + Math.sin(t * 1.9) * .01 + pump * .02);
      legs.forEach(({ s, foot, tube }) => { const f = step(ph + (s > 0 ? .5 : 0), this.stride * .56 * w, .8 * w, .58), x = s * .72; foot.position.set(x, f.y, f.z - .1); foot.rotation.set(-f.up * .45, s * .72, 0, 'YXZ'); tube.set([V(-sway + s * .42, W0 - dip - .7, 0), V(mix(-sway + s * .42, x, .5), mix(W0 - .7, f.y + .8, .5), f.z * .5 + f.up * .35), V(x, f.y + 1.05, f.z - .06), V(x, f.y + .6, f.z - .08)]); });
      arms.forEach(({ s, puffs, tube, hand }) => {
        const grab = s > 0 ? ea.h : 0, sg = Math.sin(ph * TAU + (s > 0 ? Math.PI : 0)) * .16 * w, el = V(s * mix(.84, 1.12, flex), y0(mix(1005, 925, flex)), .16), p = V(s * .24, y0(1030) + Math.sin(t * 2.2 + s) * .03, .82 + sg);
        p.lerp(V(s * 1.02, y0(745) + pump * .08, .22), flex).lerp(V(mix(.85, .16, ea.b), y0(725) - mix(.6, 1.06, ea.b) + ea.dn * .21, mix(.95, .84, ea.b)), grab);
        const m = el.clone().lerp(p, .5); m.x += s * .1 * (1 - flex); m.z += .1; tube.set([el, m, p]); hand.position.copy(p); hand.rotation.set(0, 0, mix(-s * 1.25, Math.PI * .98 * s, flex) * (1 - grab) + grab * 2.8);
        puffs[1].scale.setScalar(1 + flex * .16 + pump * .22); puffs[1].position.y = y0(912) + flex * .16; puffs[2].position.set(s * mix(.8, .96, flex), y0(985) + flex * .28, .02); if (grab) { treat.position.copy(p); treat.rotation.set(-.12, 0, 0); }
      });
      const nx = X(526) + Math.sin(t * .9) * .03, ny = y0(690) + Math.sin(t * 1.7) * .02 + ea.chew * .02, nz = .05 + ea.b * .12; neck.set([V(X(526), y0(850), -.02), V(X(526), y0(780), 0), V(nx, ny - .15, nz), V(nx, ny + .16, nz)]);
      face.position.set(nx, ny, nz); face.rotation.set(ea.b * .06, Math.sin(t * .6) * .28 * (1 - ea.h), Math.sin(t * 1.1) * .04);
      const blink = (t * .33 % 1) > .965 ? 1 : 0; eyes.forEach(({ e, p, lid }, i) => { lid.scale.y = 1; lid.rotation.x = mix(i ? .06 + Math.sin(t * .8) * .1 : -1.35, i ? -1.2 : -1.35, flex) + blink * 1.3; p.position.x = Math.sin(t * .7) * .07; });
      const open = Math.max(ea.open, Math.abs(ea.chew) * .3); lower.position.y = -.08 - open * .13; lips.scale.setScalar(1 + (1 - flex) * .06 * Math.sin(t * 2.3) + flex * .25);
    },
  };
}

function makeSleepy() {
  const k = .00435, X = x => (x - 525) * k, Y = y => (1850 - y) * k, root = new THREE.Group(), body = new THREE.Group(), T = INK.tan, TD = INK.tanDeep, TL = INK.tanLine, B = '#8fcbe6', BD = '#2b83ad', BL = '#17506f', RD = '#cf4a3d', RL = '#7d1a1c', PK = INK.pink; root.add(body);
  // A body made of nothing but scribble
  const RX = 1.6, RY = 1.22, RZ = 1.15, BY = Y(1035), bk = new Kit().add(G.ball(1, 30, 20), T, { s: [RX, RY, RZ], line: TL }), on = (a, h, o = 1.03) => { const c = Math.sqrt(Math.max(0, 1 - h * h)); return [Math.cos(a) * c * RX * o, h * RY * o, Math.sin(a) * c * RZ * o]; };
  for (const [seedy, col, r] of [[0, TD, .05], [2.1, '#b08a42', .045], [4.4, TD, .035]]) { const p = []; for (let i = 0; i < 130; i++) p.push(on(i * .37 * Math.PI + seedy + Math.sin(i * .7) * .3, Math.sin(i * 1.9 + seedy) * .93, 1.02 + (i % 7 === 0 ? .1 : .02))); bk.add(G.wire(p, r, 400), col, { line: TL }); }
  { const p = []; for (let i = 0; i < 40; i++) { const a = i * .62; p.push([.72 + Math.cos(a) * (.5 - i * .006), .1 + Math.sin(a) * (.62 - i * .008), 1.13 - i * .002]); } bk.add(G.wire(p, .032, 140), TD, { line: TL }); } // the loopy bit on one side
  for (let i = 0; i < 9; i++) { const a = i * .7 + .2, c = Math.cos(a), s = Math.sin(a), y = -.72 - (i % 3) * .14; bk.add(G.wire([[c * 1.2 + s * .8, y, s * .85 - c * .6], [c * 1.42, y - .06, s * 1.02], [c * 1.3 - s * 1.15, y - .02, s * .9 + c * .8]], .035, 14), TD, { line: TL }); }
  body.add(bk.mesh());
  const head = new THREE.Group(), HY = Y(545), hy = y => Y(y) - HY, F = .47; root.add(head);
  const box = new THREE.BoxGeometry(2.56, 1.3, .92, 8, 4, 3), bp = box.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i); bp.setY(i, y - x * .035 + (y > 0 ? .02 : -.02) * Math.sin(x * 3)); bp.setX(i, x * (1 + y * .02)); } box.computeVertexNormals();
  const hk = new Kit().add(box, INK.pale, { p: [X(558), hy(405), 0], line: BD }), ink = (p, r = .032, n = 16) => hk.add(G.wire(p.map(([x, y]) => [X(x), hy(y), F + .01]), r, n), INK.blueDeep, { line: INK.blueLine });
  ink([[530, 318], [526, 368], [512, 384], [520, 412], [534, 392], [543, 366], [540, 320]], .026, 24);
  for (const [z, o] of [[.42, 0], [.16, .5], [-.12, .2], [-.4, .7]]) { const p = []; for (let i = 0; i <= 130; i++) { const q = i / 130, a = q * 18 * Math.PI * 2 + o * 6; p.push([mix(X(290), X(845), q) + Math.sin(a) * .1, hy(255) - q * .09 + .05 + Math.cos(a) * .11, z + Math.sin(a * .5) * .04]); } hk.add(G.wire(p, .032, 200), RD, { line: RL }); }
  for (const s of [-1, 1]) hk.add(G.ring(.17, .055, Math.PI * 2, 20), RD, { p: [X(558) + s * 1.4, hy(400) - s * .05, 0], s: [.62, 1.45, 1], r: [0, 0, -s * .25], line: RL }).add(new THREE.CapsuleGeometry(.055, .16, 4, 8), PK, { p: [X(558) + s * 1.42, hy(500) - .02, 0], r: [0, 0, s * .5], line: INK.pinkLine });
  head.add(hk.mesh());
  const shut = new THREE.Group(); head.add(shut); { const m = new Kit(); for (const P of [[[366, 326], [380, 356], [405, 366], [436, 344]], [[643, 340], [660, 366], [690, 364], [720, 338]]]) { m.add(G.wire(P.map(([x, y]) => [X(x), hy(y), F + .01]), .032, 14), INK.blueDeep, { line: INK.blueLine }); for (let i = 1; i < 6; i++) { const q = i / 6, x = mix(P[0][0], P[3][0], q), y = mix(P[0][1], P[3][1], q) + Math.sin(q * Math.PI) * 24; m.add(G.wire([[X(x), hy(y), F + .01], [X(x + 3), hy(y + 24), F + .05]], .02, 2), INK.blueDeep, { line: INK.blueLine }); } } shut.add(m.mesh()); }
  const wide = [400, 682].map(x => { const e = new THREE.Group(); e.position.set(X(x), hy(350), F); head.add(e); e.add(new Kit().add(G.ball(.25, 20, 14), INK.paper, { s: [1, 1.05, .5], line: INK.blueDeep }).add(G.ball(.07, 10, 8), INK.blueLine, { p: [0, 0, .12], s: [1, 1, .5] }).mesh()); return e; });
  const mouth = new THREE.Group(); mouth.position.set(X(512), hy(458), F); head.add(mouth); { const q = p => p.map(([x, y]) => [(x - 512) * k, (458 - y) * k]), m = new Kit().add(prism(q([[436, 455], [588, 450], [580, 480], [510, 498], [442, 484]]), .06), '#33508f', { line: INK.blueLine }); for (const x of [488, 528]) m.add(G.ball(1, 12, 8), INK.paper, { p: [(x - 512) * k, .005, .035], s: [.085, .1, .03], line: INK.blueLine }); m.add(G.wire(q([[432, 432], [436, 470], [450, 488], [510, 500], [575, 486], [586, 466], [592, 420]]).map(([x, y]) => [x, y, .04]), .032, 30), INK.blueDeep, { line: INK.blueLine }); mouth.add(m.mesh()); }
  const neck = new Bendy(root, { rings: 16, sides: 10, r: () => .11, color: () => PK, line: () => INK.pinkLine }), lump = new Kit().add(G.ball(.17, 14, 10), PK, { s: [1.15, .85, .8], line: INK.pinkLine }).mesh(); root.add(lump);
  const legs = [-1, 1].map(s => { const foot = new THREE.Group(); root.add(foot); foot.add(bareFoot({ L: 1.65, W: .98, H: .72, c: B, line: BL }).mesh()); return { s, foot, tube: new Bendy(root, { rings: 18, sides: 13, r: t => .21 + .08 * Math.sin(t * Math.PI) + .03 * t, color: () => B, line: () => BL }) }; });
  const strand = new Bendy(root, { rings: 26, sides: 8, r: t => mix(.075, .05, t), color: () => TD, line: () => TL }), treat = makeGaytime(1.1); root.add(treat);
  const zs = [0, 1, 2].map(() => { const m = new Kit().add(G.wire([[-.16, .2, 0], [.16, .2, 0], [.15, .18, 0], [-.15, -.18, 0], [-.16, -.2, 0], [.16, -.2, 0]], .032, 40), INK.blueDeep, { line: INK.blueLine }).mesh({ shadow: false }); root.add(m); return m; });
  const cap = makeCap(.55); cap.position.set(X(540), hy(262), 0); head.add(cap); let awake = 0;
  return {
    key: 'sleepy', root, height: 7.1, radius: 2.4, speed: 2.5, stride: 3, say: 'ZZZZ... HUH?!', eyeY: 6.3, treat, cap,
    pose(t, ph, w, tr, dt, ea) {
      const TAU = Math.PI * 2, jolt = tr > .3 && tr < .85 ? 1 : 0; awake = mix(awake, jolt, Math.min(1, dt * 14)); const hop = tr > .3 ? Math.max(0, Math.sin((tr - .3) / .22 * Math.PI)) * (tr < .52 ? .45 : 0) : 0;
      const sway = Math.cos((ph - .04) * TAU) * .24 * w, dip = Math.abs(Math.sin(ph * TAU)) * .15 * w, br = Math.sin(t * 1.5), px = -sway;
      body.position.set(px, BY - dip + hop, 0); body.rotation.set(Math.sin(ph * TAU * 2) * .03 * w, Math.sin(ph * TAU) * .16 * w, sway * .3); body.scale.set(1 + br * .018, 1 + br * .03, 1 + br * .03);
      legs.forEach(({ s, foot, tube }) => { const f = step(ph + (s > 0 ? .5 : 0), this.stride * .56 * w, .5 * w, .6), x = s * .6; foot.position.set(x, f.y + hop, f.z - .1); foot.rotation.set(-f.up * .3, s * .78, 0, 'YXZ'); tube.set([V(px + s * .46, BY - dip - .85 + hop, 0), V(mix(px + s * .46, x, .5) + s * .1, mix(BY - .9, f.y + .6, .5) + hop, f.z * .5 + f.up * .25), V(x, f.y + .5 + hop, f.z - .08)]); });
      const drowse = (1 - awake) * (1 - ea.h), nod = drowse * (.1 + .13 * (.5 + .5 * Math.sin(t * .9))), roll = Math.sin(t * .63) * .11 * drowse, hx = px + .02 - roll * .8, hY = HY - dip + hop * 1.4 + awake * .12 - nod * .3, hz = nod * .9 + ea.b * .1;
      head.position.set(hx, hY, hz); head.rotation.set(nod + ea.b * .05, Math.sin(t * .4) * .1 + awake * Math.sin(t * 16) * .06, roll + ea.chew * .02 - sway * .1);
      neck.set([V(px, BY - dip + RY * .94 + hop, 0), V(px - .04, mix(BY + RY, HY, .5) - dip + hop, hz * .2), V(hx - .02, hY + .08, hz)]); lump.position.set((px + hx) / 2 + .17, mix(BY + RY, HY, .58) - dip + hop * 1.2, hz * .45);
      shut.visible = awake < .3; wide.forEach(e => { e.visible = awake >= .3; e.scale.setScalar(Math.max(.01, awake)); }); mouth.scale.y = 1 + Math.max(awake * .9, ea.open * 1.3, Math.abs(ea.chew) * .3, (.5 + .5 * br) * .25);
      strand.mesh.visible = ea.h > .02; if (ea.h > .02) { // a loose thread wakes up and does the feeding
        const s0 = V(px + 1.35, BY - dip + .35, .5), mY = hY + hy(465), p = V(mix(hx + 1.25, hx + .02, ea.b), mY + mix(-1.05, -1.2, ea.b) + ea.dn * .23, mix(1.15, .86, ea.b)); const e = s0.clone().lerp(p, ea.h); strand.set([s0, V(mix(s0.x, px + 2.05, ea.h), mix(s0.y, BY + .2, ea.h), .9), V(mix(s0.x, e.x + .35, ea.h), mix(s0.y, e.y - .55, ea.h), 1.15), e]); treat.position.copy(e); treat.rotation.set(-.1, 0, 0);
      }
      zs.forEach((m, i) => { const q = (t * .28 + i / 3) % 1, a = Math.sin(q * Math.PI) * drowse; m.visible = a > .05; m.scale.setScalar(Math.max(.01, a * (.7 + q * .9))); m.position.set(hx + 1.15 + q * .55 + Math.sin(q * 6 + i) * .12, hY + 1.35 + q * 1.5, hz + .1); m.rotation.z = Math.sin(t * 1.3 + i) * .25; });
    },
  };
}

function makeTroll() {
  const k = .0048, X = x => (x - 605) * k, Y = y => (1700 - y) * k, W0 = Y(1100), y0 = y => Y(y) - W0, root = new THREE.Group(), up = new THREE.Group(); root.add(up);
  const S = '#bfe08a', SL = INK.leafLine, D = INK.leafDeep, B = INK.pale, BD = INK.skyDeep, BL = INK.skyLine;
  const tk = new Kit().add(inflate([[436, 650], [480, 636], [530, 622], [600, 620], [680, 628], [728, 665], [734, 720], [728, 790], [718, 880], [714, 980], [724, 1080], [694, 1130], [620, 1172], [560, 1172], [522, 1140], [512, 1080], [508, 960], [482, 850], [456, 780], [434, 710]].map(([x, y]) => [X(x), y0(y)]), [X(605), y0(890)], .5, 84, 10), S, { line: SL });
  { const c = new THREE.Color(D), P = tk.d; for (let i = 0; i < P.color.length; i += 9) { const y = (P.position[i + 1] + P.position[i + 4] + P.position[i + 7]) / 3; if (y < y0(1072)) for (let j = 0; j < 9; j += 3) c.toArray(P.color, i + j); } } // swimming togs
  const tz = skin(tk.geo()), at = ([x, y]) => [X(x), y0(y)]; tk.add(patch(tz, at([495, 696]), at([458, 778]), at([582, 782])), D, { line: SL }).add(patch(tz, at([674, 700]), at([620, 782]), at([726, 778])), D, { line: SL });
  for (const p of [[[495, 700], [493, 670], [492, 640]], [[674, 702], [670, 672], [664, 634]], [[456, 779], [520, 782], [600, 785], [670, 782], [728, 778]]]) tk.add(G.wire(drawOn(tz, X, y0, p, .02), .025, 14), D, { line: SL });
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), b = (i % 2 ? .09 : -.09); tk.add(G.wire([[X(618) + c * .52, y0(1108), s * .43], [X(618) + Math.cos(a + b) * .62, y0(1165), Math.sin(a + b) * .53], [X(618) + Math.cos(a + b * 2.4) * .68, y0(1228) - (i % 3) * .05, Math.sin(a + b * 2.4) * .58]], .034, 7), '#4f86d8', { line: INK.blueLine }); } // a blue frill, from the cross-hatching
  up.add(tk.mesh());
  const head = new THREE.Group(), HX = X(562), HY = y0(575), q = 1.12, hx = x => (x - 562) * k * q, hy = y => (575 - y) * k * q; up.add(head);
  const hk = new Kit().add(inflate([[450, 425], [462, 387], [500, 368], [560, 360], [620, 362], [655, 378], [670, 412], [664, 465], [670, 505], [648, 536], [600, 554], [555, 568], [505, 552], [465, 520], [455, 470]].map(([x, y]) => [hx(x), hy(y)]), [hx(560), hy(460)], .47, 64, 9), B, { line: BL }).add(G.tube(.12, .13, .45, 12), B, { p: [0, -.1, -.02], line: BL });
  hk.add(inflate([[446, 430], [418, 402], [428, 356], [395, 388], [385, 430], [398, 462], [391, 492], [412, 506], [440, 488], [450, 462]].map(([x, y]) => [hx(x), hy(y)]), [hx(418), hy(440)], .09, 44, 5), B, { line: BL }).add(inflate([[664, 436], [686, 408], [697, 346], [707, 420], [722, 470], [706, 490], [676, 482]].map(([x, y]) => [hx(x), hy(y)]), [hx(692), hy(445)], .09, 44, 5), B, { line: BL }).add(G.ball(.1, 12, 9), INK.yellow, { p: [hx(412), hy(515), .02], line: '#b98900' }).add(G.ball(.1, 12, 9), INK.yellow, { p: [hx(700), hy(502), .02], line: '#b98900' });
  for (const [x, y] of [[535, 312], [560, 296], [580, 304], [603, 305], [630, 312]]) hk.add(G.wire([[hx(567), hy(364), 0], [hx(mix(567, x, .55)), hy(mix(364, y, .55)), .02], [hx(x), hy(y), -.02]], .035, 6), BD, { line: BL });
  hk.add(new THREE.CapsuleGeometry(.085, .2, 5, 12), B, { p: [hx(562), hy(462), .5], r: [-.35, 0, 0], line: BL }).add(G.ball(.115, 14, 10), B, { p: [hx(560), hy(488), .6], line: BL }); for (const s of [-1, 1]) hk.add(G.ball(.08, 12, 9), B, { p: [hx(560) + s * .13, hy(490), .5], s: [1.1, .8, 1], line: BL });
  head.add(hk.mesh());
  const eyes = [[518, 424, -.38], [606, 422, .38]].map(([x, y, r]) => { const e = new THREE.Group(); e.position.set(hx(x), hy(y), .4); e.rotation.z = r; head.add(e); e.add(new Kit().add(G.ball(1, 20, 14), INK.paper, { s: [.185, .115, .1], line: BL }).add(G.wire([[-.2, .12, .06], [0, .155, .09], [.2, .12, .06]], .035, 8), BD, { line: BL }).mesh()); const p = new Kit().add(G.ball(.05, 10, 8), BL, { p: [0, 0, .085], s: [.6, 1.7, .5] }).mesh(); e.add(p); return { e, p }; });
  const mouth = new THREE.Group(); mouth.position.set(hx(564), hy(524), .36); head.add(mouth); { const m = new Kit().add(G.ball(1, 20, 12), '#3a4c78', { s: [.32, .1, .1], line: BL }); for (const x of [-.09, .04]) m.add(prism([[x - .055, -.085], [x + .055, -.085], [x, .06]], .05), INK.paper, { p: [0, 0, .1], line: BL }); mouth.add(m.mesh()); }
  const arms = [-1, 1].map(s => { const tube = new Bendy(up, { rings: 22, sides: 12, r: t => mix(.17, .11, t), color: () => S, line: () => SL }), hand = new THREE.Group(); up.add(hand); hand.add(fingers4(new Kit().add(G.ball(.15, 14, 10), S, { s: [1, 1, .7], line: SL }), S, SL, { len: .2, r: .045, spread: 1.3 }).add(new THREE.CapsuleGeometry(.045, .14, 3, 7), S, { p: [-s * .17, .02, .05], r: [0, 0, s * .9], line: SL }).mesh()); return { s, tube, hand, sh: s > 0 ? V(X(712), y0(675), 0) : V(X(452), y0(680), 0) }; });
  const legs = [[-1, X(530), -.95], [1, X(690), .42]].map(([s, x, fx]) => { const foot = new THREE.Group(); root.add(foot); foot.add(bareFoot({ L: .95, W: .72, H: .5, c: S, line: SL, n: 4, claw: D }).mesh()); return { s, x, fx, foot, tube: new Bendy(root, { rings: 26, sides: 13, r: t => mix(.2, .15, smooth(0, .3, t)) + .05 * smooth(.6, 1, t), color: () => S, line: () => SL }) }; });
  const treat = makeGaytime(1.05); up.add(treat); const cap = makeCap(.5); cap.position.set(hx(562), hy(398), -.03); head.add(cap);
  return {
    key: 'troll', root, height: 6.8, radius: 2, speed: 2.5, stride: 3.3, say: 'TA-DA!', eyeY: 6, treat, cap,
    pose(t, ph, w, tr, dt, ea) {
      const TAU = Math.PI * 2, tw = tr > 0 ? smooth(0, .5, tr) * TAU : 0, da = tr > 0 ? smooth(.35, .52, tr) * (1 - smooth(.88, 1, tr)) : 0; // twirl, then pose
      const sway = Math.cos((ph - .04) * TAU) * .24 * w + Math.sin(t * 1.5) * .05 * (1 - w), dip = Math.abs(Math.sin(ph * TAU)) * .13 * w, px = -sway;
      legs.forEach(({ s, x, fx, foot, tube }) => { const f = step(ph + (s > 0 ? .5 : 0), this.stride * .56 * w, .6 * w, .58); foot.position.set(fx, f.y, f.z); foot.rotation.set(-f.up * .45, -.3 + s * .12, 0, 'YXZ'); const hY = W0 - dip + .02; tube.set([V(px + x, hY, 0), V(px + x - .3, mix(hY, f.y, .24), f.z * .25 + f.up * .2), V(mix(px + x, fx, .45) + .02, mix(hY, f.y, .52), f.z * .5 + f.up * .32), V(mix(px + x, fx, .7) + .06, mix(hY, f.y, .74), f.z * .78 + f.up * .15), V(fx, f.y + .3, f.z)]); });
      up.position.set(px, W0 - dip, 0); up.rotation.set(0, Math.sin(ph * TAU) * .2 * w + tw, sway * .32);
      head.position.set(HX + sway * .2, HY + Math.sin(t * 1.8) * .02, ea.b * .08); head.rotation.set(ea.b * .06, Math.sin(t * .65) * .28 * (1 - ea.h), Math.sin(t * 1.15) * .05 - sway * .2 + da * .12 + ea.chew * .03);
      arms.forEach(({ s, tube, hand, sh }) => {
        const sg = Math.sin(ph * TAU + (s > 0 ? Math.PI : 0)), wave = Math.sin(t * 2.4) * .06, p = s < 0 ? V(sh.x - .26, y0(985), .1 + sg * .45 * w) : V(X(925), y0(748) + wave + sg * .08 * w, .5), el = s < 0 ? V(sh.x - .32, y0(820), sg * .18 * w) : V(X(772), y0(806), .1), grab = s > 0 ? ea.h : 0;
        p.lerp(V(sh.x + s * .95, sh.y + .85, .35), da); el.lerp(V(sh.x + s * .62, sh.y - .02, .1), da); p.lerp(V(mix(HX + .75, HX + .08, ea.b), HY + hy(524) - mix(.62, 1.0, ea.b) + ea.dn * .21, mix(.95, .86, ea.b)), grab); el.lerp(V(sh.x + .45, sh.y - .75, .45), grab);
        tube.set([sh, el, p]); hand.position.copy(p); hand.rotation.set(0, 0, mix(s < 0 ? -.1 : 2.1, s * 2.5, da) * (1 - grab) + grab * 2.7); if (grab) { treat.position.copy(p); treat.rotation.set(-.12, 0, 0); }
      });
      const blink = (t * .3 % 1) > .965 ? .1 : 1; eyes.forEach(({ e, p }) => { e.scale.y = blink * (1 + da * .5); p.position.x = Math.sin(t * .9) * .07; }); mouth.scale.y = 1 + Math.max(da * 1.1, ea.open * 1.8, Math.abs(ea.chew) * .4);
    },
  };
}
