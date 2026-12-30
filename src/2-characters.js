// ---------- The three drawings, stood up ----------
// Coordinates in here are pixels measured off the photos, scaled to metres, so proportions match the paper.

function makeBird() {
  const k = .0056, X = x => (850 - x) * k, Y = y => (978 - y) * k, P = (x, y) => [X(x), Y(y)];
  const root = new THREE.Group(), me = new THREE.Group(); me.rotation.y = -Math.PI / 2; root.add(me); // she was drawn from the side
  const O = INK.orange, OL = INK.orangeLine, B = INK.blue, BL = INK.blueLine;

  // Two separate green bodies, traced.
  const blob = (pts, cx, cy, depth, spots) => {
    const kit = new Kit();
    kit.add(inflate(pts.map(p => P(...p)), P(cx, cy), depth), INK.green, { line: INK.greenLine });
    const shape = new THREE.Raycaster(), probe = new THREE.Mesh(kit.geo(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    for (const [x, y] of spots) for (const s of [1, -1]) { // blue hip spots sit on the surface
      shape.set(V(X(x), Y(y), 5 * s), V(0, 0, -s)); const h = shape.intersectObject(probe)[0];
      if (h) kit.add(G.ball(1, 14, 10), INK.blueDeep, { p: [X(x), Y(y), h.point.z - .015 * s], r: [Math.asin(clamp(-Math.abs(h.normal.y), -1, 1)) * -s, 0, .35], s: [.2, .15, .05], line: BL });
    }
    const m = kit.mesh(), pivot = new THREE.Group(); m.position.set(-X(cx), -Y(cy), 0); pivot.position.set(X(cx), Y(cy), 0); pivot.add(m); me.add(pivot);
    return { pivot, y: Y(cy) };
  };
  const front = blob([[415, 598], [480, 568], [548, 551], [635, 552], [765, 586], [808, 640], [850, 690], [842, 730], [795, 772], [720, 795], [600, 793], [512, 770], [472, 722], [488, 690], [511, 655], [482, 627], [428, 618]], 625, 668, .78, [[547, 728], [662, 747]]);
  const rear = blob([[903, 585], [960, 577], [1100, 598], [1290, 618], [1372, 622], [1393, 660], [1370, 712], [1320, 745], [1250, 765], [1180, 778], [1050, 778], [945, 742], [915, 680]], 1120, 685, .78, [[1035, 735], [1210, 730]]);

  const neck = new Bendy(me, { rings: 24, sides: 16, r: t => mix(.36, .4, smooth(0, .25, t)) + .22 * smooth(.62, 1, t), color: () => O, line: () => OL });

  // Head: drawn with both eyes on the front, brows cocked, long beak pointing down and forward.
  const head = new THREE.Group(); me.add(head);
  const hx = 885, hy = 205, H = (x, y, z = 0) => [(hx - x) * k, (hy - y) * k, z];
  const hk = new Kit();
  hk.add(G.ball(1, 28, 20), O, { s: [.82, .72, .7], line: OL });
  [[960, 78, .30, -.55], [985, 66, .40, -.75], [1010, 72, .42, -1.0], [1030, 90, .34, -1.25], [1020, 112, .26, -1.5]].forEach(([x, y, L, a], i) =>
    hk.add(new THREE.CapsuleGeometry(.055, L, 4, 8), INK.orangeDeep, { p: H(x, y + 18, (i % 2 ? .09 : -.09)), r: [i % 2 ? .3 : -.3, 0, -a], line: OL }));
  const face = hk.mesh(); head.add(face);
  const eyes = [], brows = [];
  for (const s of [1, -1]) {
    const e = new THREE.Group(); e.position.set(...H(765, 225, .335 * s)); e.rotation.y = -s * .34; head.add(e);
    e.add(new Kit().add(G.ball(.315, 22, 16), INK.paper, { s: [.82, .92, 1], line: OL }).mesh());
    const pupil = new Kit().add(G.ball(.1, 12, 10), INK.orangeDeep, { p: [.225, -.02, 0], s: [.6, 1, 1.15], line: OL }).mesh(); e.add(pupil); eyes.push(e);
    const w = new THREE.Group(); w.position.set(...H(745, 158, .33 * s)); head.add(w); // peaked brow, like a little roof
    w.add(new Kit().add(G.wire([[.06, -.14, -.2], [.1, .06, -.03], [.1, .1, .03], [.05, -.1, .22]], .042, 20), INK.orangeDeep, { line: OL }).mesh()); brows.push(w);
  }
  const jaw = (up) => {
    const g = new THREE.Group(); g.position.set(...H(790, 285)); head.add(g);
    const L = 1.72, c = new THREE.ConeGeometry(.3, L, 18); c.translate(0, L / 2, 0); c.rotateZ(-Math.PI / 2); // tip points along +x
    g.add(new Kit().add(c, up ? INK.orangeDeep : O, { s: [1, up ? .92 : .6, up ? .9 : .8], p: [0, up ? .1 : -.13, 0], line: OL }).mesh()); return g;
  };
  const beakTop = jaw(true), beakLow = jaw(false);

  // Legs: the front pair step forward, the back pair have their feet on backwards, as drawn.
  const legs = [[552, .3, 0, .4, 1.15, .085], [712, -.3, .5, .4, 1.15, .085], [1050, .3, .28, -.1, .82, .07], [1176, -.3, .78, -.14, .95, .075]].map(([x, z, ph, fx, size, r]) => {
    const tube = new Bendy(me, { rings: 14, sides: 9, r: t => r * mix(1.25, .9, t), color: () => B, line: () => BL });
    const foot = new THREE.Group(); me.add(foot); const back = fx < 0 ? -1 : 1;
    foot.add(new Kit().add(G.ball(1, 18, 12), INK.blueDeep, { s: [.27 * size, .12 * size, .19 * size], p: [back * .17 * size, .11 * size, 0], line: BL }).mesh());
    return { tube, foot, x: X(x), z, ph, fx, front: x < 900 };
  });

  const tail = new Bendy(me, { rings: 20, sides: 7, r: t => mix(.05, .032, t), color: () => B, line: () => BL });
  const scribble = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, b = i * 1.7 + .6; scribble.push([Math.cos(a) * Math.sin(b) * .3, Math.sin(a) * .22, Math.cos(b) * .24]); }
  const puff = new THREE.Group(); me.add(puff); puff.add(new Kit().add(G.wire(scribble, .028, 200, true), INK.blueDeep, { line: BL }).mesh());

  const birdTreat = makeGaytime(1.3); me.add(birdTreat);
  const birdCap = makeCap(.76); birdCap.position.set(-.04, .3, 0); birdCap.rotation.set(0, Math.PI / 2, 0); head.add(birdCap);
  const birdBat = makeBat(.95, 1.75); birdBat.position.set(1.72, -1.14, 0); head.add(birdBat); // held in the beak
  const np = [V(), V(), V(), V(), V(), V()], tp = [V(), V(), V(), V(), V()];
  return {
    key: 'bird', root, height: 5.4, radius: 2.4, speed: 2.5, stride: 1.75, say: 'HONK!', profile: true, eyeY: 2.9, treat: birdTreat, cap: birdCap, bat: birdBat,
    pose(t, ph, w, tr, dt, ea, act) {
      const b22 = act ? 1 : 0, A = act ? act.bat : 0;
      const TAU = Math.PI * 2, hop = tr > 0 ? Math.abs(Math.sin(tr * TAU * 1.5)) * .55 * Math.min(1, tr * 4) : 0;
      const fb = Math.sin(ph * TAU * 2) * .07 * w + Math.sin(t * 2) * .02 + hop, rb = Math.sin(ph * TAU * 2 + 2.4) * .08 * w + Math.sin(t * 2 + 1) * .02 + hop * .7;
      front.pivot.position.y = front.y + fb; front.pivot.rotation.z = Math.sin(ph * TAU + .4) * .07 * w; front.pivot.rotation.x = Math.sin(ph * TAU) * .06 * w;
      rear.pivot.position.y = rear.y + rb; rear.pivot.rotation.z = Math.sin(ph * TAU + 2.2) * .07 * w; rear.pivot.rotation.x = -Math.sin(ph * TAU) * .06 * w;
      for (const l of legs) {
        const f = step(ph + l.ph, this.stride * .56 * w, .38 * w), hipY = Y(790) + (l.front ? fb : rb) + .18, grab = l === legs[1] ? ea.h : 0;
        const fx = mix(l.x + l.fx + f.z, 1.42, grab), fy = mix(f.y + hop * .75, 1.3 + ea.dn * .26, grab), fz = mix(l.z, -1.02, grab);
        l.foot.position.set(fx, fy, fz); if (grab) birdTreat.position.set(fx + .16, fy + .12, fz); l.foot.rotation.z = f.up * .45 * (l.fx < 0 ? -1 : 1);
        const mx = (l.x + fx) / 2, bend = l.front ? -.16 : .1;
        l.tube.set([V(l.x, hipY, l.z), V(mix(l.x, mx, .7) + bend, mix(hipY, fy, .55) - grab * .35, mix(l.z, fz, .7)), V(fx - l.fx * .2, fy + mix(.22, -.02, grab), fz), V(fx, fy + .1, fz)]);
      }
      const peck = Math.sin(ph * TAU * 2 + .5) * .2 * w, look = mix(Math.sin(t * .7) * .25 * (1 - w * .6), -.52, ea.h), base = (fb + rb) / 2, up = tr > 0 ? Math.sin(tr * Math.PI) * .5 : 0, breathe = Math.sin(t * 1.6) * .03;
      const hX = X(hx) + peck - up * .1 + b22 * 1.1, hY = Y(hy) + breathe + base * .5 + up + ea.h * .12 - ea.b * .42 + ea.chew * .025 - b22 * .12 + b22 * Math.abs(Math.sin(A)) * .25, hZ = look * .3 * (1 - b22) - b22 * Math.sin(A) * .75;
      np[0].set(X(858), Y(712) + base, 0); np[1].set(X(835), Y(600) + base, 0); np[2].set(X(826) + peck * .15, Y(500) + base * .8, look * .05);
      np[3].set(X(838) + peck * .4, Y(400) + base * .6 + up * .4, look * .15); np[4].set(X(872) + peck * .8, mix(Y(300), hY - .5, .5), mix(look * .25, hZ * .7, b22)); np[5].set(hX - .02, hY - .12, hZ);
      neck.set(np);
      head.position.set(hX, hY, hZ); head.rotation.set(b22 * A * .3, mix(-look, .32, b22), Math.sin(ph * TAU * 2 + 1) * .05 * w + up * .35 + ea.open * .12 - ea.b * .12);
      const honk = tr > 0 ? Math.max(0, Math.sin(tr * TAU * 1.5)) : 0, blink = (t * .37 % 1) > .965 ? .12 : 1;
      beakTop.rotation.z = -.5 + honk * .22 + ea.open * .2; beakLow.rotation.z = -.56 - honk * .4 - ea.open * .4 - Math.max(0, ea.chew) * .14 + ea.b * .05;
      if (b22) { birdBat.rotation.set(A * .7, 0, -head.rotation.z); beakTop.rotation.z = -.5; beakLow.rotation.z = -.6; }
      eyes.forEach((e, i) => { e.scale.y = blink; brows[i].position.y = (hy - 158) * k + honk * .12 + Math.max(0, Math.sin(t * .9 + i * 2.6) - .8) * .35; });
      const wag = t * (tr > 0 ? 16 : 8), a = .22 + .1 * w, tx = X(1360), ty = Y(735) + rb;
      for (let i = 0; i < 5; i++) { const q = i / 4; tp[i].set(tx - q * 1.18 + (i ? 0 : .3), ty - q * .22 + Math.sin(wag * .5 - q * 3) * .07 * q + (i % 2 ? .05 : -.02), Math.sin(wag - q * 2.2) * a * q * 2); }
      tail.set(tp); puff.position.copy(tp[4]); puff.rotation.set(t * .6, Math.sin(wag) * .5, 0);
    },
  };
}

function makeShoes() {
  const k = .0055, root = new THREE.Group(), OL = INK.orangeLine, GL = INK.greenLine, BL = INK.blueLine;
  // Enormous lace-up shoes, one pointing each way.
  const shoes = [-1, 1].map(s => {
    const g = new THREE.Group(), kit = new Kit(); root.add(g);
    const side = [[-.92, .5], [-.86, 1.05], [-.55, 1.5], [0, 1.64], [.7, 1.6], [1.35, 1.38], [1.82, .98], [1.98, .5], [1.8, .18], [1.2, .06], [.4, .02], [-.4, .06], [-.8, .22]];
    const up = inflate(side, [.5, .8], .86, 56, 9); up.rotateY(-Math.PI / 2); // toe along +z
    kit.add(up, INK.orange, { line: OL });
    const sole = [[-.98, .3], [-.9, .42], [.5, .34], [1.95, .44], [2.06, .32], [1.8, .08], [1.1, -.01], [-.4, -.01], [-.86, .1]];
    const so = inflate(sole, [.5, .19], .87, 48, 6); so.rotateY(-Math.PI / 2); kit.add(so, INK.orangeDeep, { line: OL });
    const zig = []; for (let i = 0; i <= 8; i++) { const q = i / 8, z = mix(.42, 1.6, q); zig.push([(i % 2 ? 1 : -1) * mix(.3, .24, q), 1.7 - Math.pow(q, 2.0) * .44 - (i % 2 ? .05 : .05), z]); }
    kit.add(G.wire(zig, .062, 90), INK.paper, { line: OL });
    for (const b of [1, -1]) kit.add(G.ring(.25, .05), INK.paper, { p: [b * .27, 1.85, .4], r: [.35, b * .5, b * .7], s: [1.25, .72, 1], line: OL });
    kit.add(G.ball(.09, 10, 8), INK.paper, { p: [0, 1.7, .42], line: OL });
    kit.add(G.wire([[.05, 1.7, .45], [.3, 1.58, .62], [.5, 1.36, .66]], .042, 12), INK.paper, { line: OL }).add(G.wire([[-.05, 1.7, .45], [-.28, 1.6, .66], [-.46, 1.4, .74]], .042, 12), INK.paper, { line: OL });
    kit.add(G.ring(.42, .07), INK.orangeDeep, { p: [0, 1.6, 0], r: [Math.PI / 2, 0, 0], line: OL });
    g.add(kit.mesh()); return { g, s };
  });
  // Wishbone legs, with stripy socks at the ankles.
  const legs = [-1, 1].map(s => new Bendy(root, {
    rings: 46, sides: 14, r: t => t > .6 ? .35 : mix(.13, .43, Math.pow(t / .6, .85)),
    color: t => t > .6 ? (Math.floor((t - .6) * 23) % 2 ? INK.orangeDeep : INK.paper) : INK.orange, line: () => OL,
  }));
  const body = new Bendy(root, { rings: 22, sides: 12, r: t => t < .42 ? mix(.15, .135, t / .42) : .125, color: t => t < .06 ? INK.blueDeep : t < .42 ? INK.blue : INK.green, line: t => t < .42 ? BL : GL });
  const arms = [-1, 1].map(s => {
    const tube = new Bendy(root, { rings: 12, sides: 7, r: t => mix(.05, .035, t), color: () => INK.blue, line: () => BL });
    const hand = new THREE.Group(), kit = new Kit(); root.add(hand);
    for (const a of [-.65, 0, .6]) kit.add(new THREE.CapsuleGeometry(.026, .17, 3, 7), INK.blueDeep, { p: [Math.cos(a) * .1, Math.sin(a) * .1, 0], r: [0, 0, a - Math.PI / 2], line: BL });
    hand.add(kit.mesh()); return { tube, hand, s };
  });
  const head = new THREE.Group(); root.add(head);
  const hk = new Kit().add(G.ball(1, 24, 18), INK.green, { s: [.32, .48, .3], p: [0, .4, 0], line: GL });
  head.add(hk.mesh());
  const dots = new Kit(); for (const x of [-.1, .1]) dots.add(G.ball(.05, 12, 10), INK.greenLine, { p: [x, .56, .255], s: [1, 1.1, .6] });
  head.add(dots.mesh({ line: null }));
  const mouth = new THREE.Group(); mouth.position.set(0, .3, .272); head.add(mouth);
  const arc = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; arc.push([Math.cos(a) * .135, Math.sin(a) * .13 - .06, -Math.pow(Math.cos(a), 2) * .035]); }
  mouth.add(new Kit().add(G.wire(arc, .027, 20), INK.greenLine).mesh({ line: null }));
  let smile = 0; const shoeTreat = makeGaytime(.82); root.add(shoeTreat);
  const shoeCap = makeCap(.32); shoeCap.position.set(0, .62, -.02); shoeCap.rotation.x = -.12; head.add(shoeCap);
  const shoeBat = makeBat(1.75, 1.95); shoeBat.children[0].rotation.y = Math.PI / 2; root.add(shoeBat); // comically long, so it reaches the ground
  return {
    key: 'shoes', root, height: 5.7, radius: 2.3, speed: 2.5, stride: 3.5, say: 'BOING!', eyeY: 2.9, stomp: 1, treat: shoeTreat, cap: shoeCap, bat: shoeBat,
    pose(t, ph, w, tr, dt, ea, act) {
      const b22 = act ? 1 : 0, A = act ? act.bat : 0;
      const TAU = Math.PI * 2, jump = tr > 0 ? Math.max(0, Math.sin(tr * Math.PI * 1.25 - .5)) * 1.7 : 0, squat = tr > 0 ? Math.max(0, Math.cos(tr * Math.PI * 2.5)) * .5 * Math.min(1, tr * 6) : 0;
      const sway = Math.cos((ph - .03) * TAU) * .5 * w + Math.sin(t * 1.1) * .06 * (1 - w), dip = Math.abs(Math.sin(ph * TAU)) * .16 * w;
      const px = -sway + b22 * Math.sin(A) * .3, py = 3.72 - dip - squat + jump * .92, pz = Math.sin(ph * TAU * 2) * .08 * w;
      shoes.forEach(({ g, s }, i) => {
        const f = step(ph + i * .5, this.stride * .56 * w, .85 * w, .58), x = s * 1.0, y = f.y + jump;
        g.position.set(x, y, f.z - .15); g.rotation.set(0, s * .98, 0, 'YXZ'); g.rotation.x = -f.up * .5 - jump * .15;
        const wob = Math.sin(t * 3 + i) * .02;
        legs[i].set([V(px + s * .1, py + .04, pz), V(px * .75 + s * .52, mix(py, y + 1.5, .22), pz * .8 + f.z * .1), V(px * .35 + s * (.98 + wob), mix(py, y + 1.5, .55), f.z * .5 - .05), V(x + s * .06, y + 2.05, f.z * .94 - .15), V(x, y + 1.42, f.z - .15)]);
      });
      const lag = Math.cos((ph - .13) * TAU) * .34 * w, nod = Math.sin(ph * TAU * 2 - .9) * .07 * w;
      const hx = px - lag * .45 + Math.sin(t * 1.3) * .05, hy = py + 1.0 + jump * .06, hz = pz + nod + .02;
      body.set([V(px, py - .08, pz), V(px, py + .38, pz), V(mix(px, hx, .45), py + .72, mix(pz, hz, .5)), V(hx, hy, hz)]);
      head.position.set(hx, hy - .08, hz); head.rotation.set(nod * 1.2 + ea.b * .1, Math.sin(t * .6) * .3 * (1 - w * .5) * (1 - ea.h) * (1 - b22) + b22 * .75, lag * .5 + ea.chew * .05);
      const fling = tr > 0 ? Math.sin(tr * Math.PI) : 0;
      arms.forEach(({ tube, hand, s }) => {
        const sw = Math.sin(ph * TAU + (s > 0 ? 0 : Math.PI)) * .26 * w, grab = s > 0 ? ea.h : 0, lift = ea.dn * .18;
        const hX = mix(px + s * (.62 - fling * .1), hx + mix(.6, .13, ea.b), grab), hY = mix(py + .42 + Math.sin(t * 2.3 + s) * .04 + fling * .5 + w * .06, hy + mix(-.32, -.56, ea.b) + lift, grab), hZ = mix(pz + sw + .06, hz + mix(.34, .46, ea.b), grab);
        if (grab) { shoeTreat.position.set(hX, hY, hZ); shoeTreat.rotation.set(-.12, 0, mix(-.12, .06, ea.b)); }
        if (b22) { // both hands on the bat
          const gx = px + Math.sin(A) * .55, gy = py + .3 + Math.max(0, Math.abs(A) - .6) * .3, gz = 1.35; shoeBat.position.set(gx, gy, gz); shoeBat.rotation.z = A; const d = s > 0 ? .02 : .3, x = gx + Math.sin(A) * d, y = gy - Math.cos(A) * d;
          tube.set([V(px + s * .08, py + .42, pz), V(mix(px + s * .45, gx + s * .2, .5), mix(py + .3, y, .5) - .08, mix(pz, gz, .55)), V(x, y, gz - .1)]); hand.position.set(x, y, gz - .08); hand.rotation.set(0, -Math.PI / 2, 0); return;
        }
        tube.set([V(px + s * .08, py + .42, pz), V(px + s * .33, py + .33 + fling * .15, pz + sw * .4), V(hX, hY, hZ)]);
        hand.position.set(hX, hY, hZ); hand.rotation.set(0, s > 0 ? -sw : Math.PI + sw, .35 + fling * .6);
      });
      smile = mix(smile, tr > 0 || ea.h > .3 || A > .4 ? 1 : 0, Math.min(1, dt * 10)); mouth.scale.y = (mix(1, -1.15, smile) || .01) * (1 + ea.open * .7 + ea.chew * .15); // the frown flips when you tap
    },
  };
}

function makeRobot() {
  const k = .0055, root = new THREE.Group(), O = INK.orange, OD = INK.orangeDeep, OL = INK.orangeLine, GL = INK.greenLine;
  const top = new THREE.Group(); root.add(top); // everything above the legs, origin at the waist
  const sheet = (y0, y1, a0, a1, d) => { // tapered box between two heights
    const g = new THREE.BoxGeometry(1, 1, 1, 3, 4, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const q = p.getY(i) + .5; p.setXYZ(i, p.getX(i) * mix(a0, a1, q), mix(y0, y1, q), p.getZ(i) * d); }
    g.computeVertexNormals(); return g;
  };
  const kit = new Kit(), Yt = y => (752 - y) * k, Xt = x => (622 - x) * -k, F = .43;
  kit.add(sheet(-.05, Yt(648), 1.14, .98, .74), O, { line: OL });
  kit.add(sheet(Yt(648), Yt(368), .98, .78, .8), O, { line: OL });
  const onFront = (g, c, x, y, o = {}) => kit.add(g, c, { p: [Xt(x), Yt(y), F - .02], line: OL, ...o });
  for (const [x, y] of [[600, 405], [645, 418]]) { onFront(G.box(.19, .16, .08), OD, x, y); kit.add(G.box(.11, .085, .06), INK.paper, { p: [Xt(x), Yt(y), F + .02], line: OL }); }
  onFront(G.box(.4, .39, .05), INK.paper, 655, 530);
  for (let i = 0; i < 4; i++) { kit.add(G.box(.4, .028, .04), OD, { p: [Xt(655), Yt(530) - .165 + i * .11, F + .015], line: OL }); kit.add(G.box(.028, .39, .04), OD, { p: [Xt(655) - .17 + i * .113, Yt(530), F + .015], line: OL }); }
  kit.add(G.box(.62, .8, .1), OD, { p: [0, Yt(500), -F], line: OL }); // a hatch on the back, since robots need one
  for (let i = 0; i < 3; i++) kit.add(G.box(.42, .05, .05), INK.paper, { p: [0, Yt(500) - .2 + i * .2, -F - .06], line: OL });
  kit.add(sheet(Yt(370), Yt(318), .42, .36, .4), O, { line: OL });
  top.add(kit.mesh());
  const lamps = []; // buttons light up in turn
  const lamp = (x, y, r, sq = 1) => { const m = new Kit().add(G.ball(r, 14, 10), INK.paper, { s: [sq, 1, .5], line: OL }).mesh({ mat: crayon({ grain: .2 }) }); m.position.set(Xt(x), Yt(y), F + .01); m.material.vertexColors = false; top.add(m); lamps.push(m); };
  [456, 485, 525].forEach(y => lamp(583, y, .062)); [571, 611, 650].forEach(x => lamp(x, 614, .06, 1.35));

  const head = new THREE.Group(); head.position.set(Xt(598), Yt(322), 0); top.add(head);
  const dome = new THREE.LatheGeometry([[0, -.02], [.25, -.02], [.255, .16], [.2, .3], [0, .4]].map(p => new THREE.Vector2(...p)), 8);
  head.add(new Kit().add(dome, INK.blue, { line: INK.blueLine }).add(G.ring(.135, .035), INK.blueDeep, { p: [0, .15, .235], line: INK.blueLine }).add(G.ball(.135, 16, 12), INK.paper, { p: [0, .15, .215], s: [1, 1, .4], line: INK.blueLine }).mesh());
  const pupil = new Kit().add(G.ball(.062, 12, 10), INK.blueLine, { s: [1, 1, .4] }).mesh({ line: null }); head.add(pupil);

  const arms = [-1, 1].map(s => { // ribbed hose arms
    const tube = new Bendy(root, { rings: 45, sides: 12, r: t => mix(.19, .135, t) * (1 + .11 * Math.cos(t * 44 * Math.PI / 2)), color: t => Math.round(t * 44) % 4 === 2 ? OD : O, line: () => OL });
    const hand = new THREE.Group(), h = new Kit(); root.add(hand);
    h.add(G.ball(.17, 14, 10), O, { s: [1, .8, .75], line: OL });
    [-.75, -.28, .2, .7].forEach((a, i) => h.add(G.cone(.06, i ? .36 : .44, 8), OD, { p: [Math.sin(a) * .25, -Math.cos(a) * .25, 0], r: [0, 0, Math.PI + a], line: OL }));
    hand.add(h.mesh()); return { tube, hand, s };
  });

  // One narrow leg with a hooked knee, one giant bell-bottom with a square hip.
  const thin = new Bendy(root, { rings: 26, sides: 14, r: t => mix(.24, .4, smooth(0, .7, t)) + .05 * Math.exp(-Math.pow((t - .56) / .05, 2)), color: () => INK.green, line: () => GL });
  const wide = new Bendy(root, { rings: 26, sides: 20, flat: .74, r: t => mix(.33, 1.08, Math.pow(t, .8)), color: () => INK.green, line: () => GL });
  const hook = new THREE.Group(); root.add(hook);
  hook.add(new Kit().add(G.wire([[0, .3, 0], [.12, .02, 0], [.33, -.08, 0], [.42, .1, 0], [.3, .2, 0]], .085, 26), INK.greenDeep, { line: GL }).mesh());
  const hip = new Kit().add(sheet(-.52, .16, .66, .64, .72), INK.green, { line: GL }).mesh(); root.add(hip);
  const cuffs = [.44, 1.12].map((r, i) => { const m = new Kit().add(G.tube(r, r, .1, 24), INK.greenDeep, { s: [1, 1, i ? .75 : 1], line: GL }).mesh(); root.add(m); return m; });
  const on = new THREE.Color('#ffd84a'), off = new THREE.Color(INK.paper), full = new THREE.Color(OD), at = V(), botTreat = makeGaytime(1.2); root.add(botTreat);
  const botCap = makeCap(.29); botCap.position.set(0, .22, -.01); head.add(botCap);
  return {
    key: 'robot', root, height: 8.6, radius: 2.3, speed: 2.5, stride: 5.2, say: 'BEEP BOOP!', eyeY: 4.9, stomp: 1.2, treat: botTreat, cap: botCap, claw: arms[1].hand,
    pose(t, ph, w, tr, dt, ea, act) {
      const TAU = Math.PI * 2, cheer = tr > 0 ? Math.sin(Math.min(1, tr * 1.1) * Math.PI) : 0;
      const sway = Math.cos((ph - .05) * TAU) * .32 * w, dip = Math.abs(Math.sin(ph * TAU)) * .2 * w, py = 5.85 - dip + cheer * .1, px = .12 - sway, lean = sway * .1;
      const f0 = step(ph, this.stride * .56 * w, 1.0 * w, .6), f1 = step(ph + .5, this.stride * .56 * w, .85 * w, .6);
      top.position.set(px, py, 0); top.rotation.set(.03 * w, Math.sin(ph * TAU) * .12 * w + Math.sin(t * .5) * .06, lean);
      const a = V(-1.3, f0.y, f0.z), b = V(1.02, f1.y, f1.z);
      thin.set([V(px - .33, py - .02, 0), V(mix(px - .36, a.x, .2), mix(py, a.y, .28), a.z * .3 + .1 + f0.up * .55), V(mix(px - .36, a.x, .62), mix(py, a.y, .58), a.z * .55 + .08 + f0.up * .75), V(a.x + .03, a.y + 1.1, a.z * .97), a]);
      wide.set([V(px + .62, py - .12, 0), V(mix(px + .66, b.x, .35), mix(py, b.y, .33), b.z * .3 + f1.up * .4), V(mix(px + .7, b.x, .7), mix(py, b.y, .64), b.z * .65 + f1.up * .35), V(b.x, b.y + .9, b.z * .97), b]);
      cuffs[0].position.copy(a).y += .05; cuffs[1].position.copy(b).y += .05;
      hip.position.set(px + .74, py - .02, 0); hip.rotation.z = lean;
      thin.curve.getPoint(.55, at); hook.position.copy(at); hook.position.x += .3;
      arms.forEach(({ tube, hand, s }) => {
        const sw = Math.sin(ph * TAU + (s > 0 ? Math.PI : 0)) * .75 * w, wave = cheer * (1.7 + Math.sin(t * 9 + s) * .25);
        const sx = px + s * .34 - lean * 2, sy = py + 1.93, grab = s > 0 ? ea.h : 0;
        const hx = mix(px + s * (1.36 + cheer * .15), px + mix(.75, .2, ea.b), grab), hy = mix(py + 1.02 + wave + Math.sin(t * 1.5 + s) * .04, py + mix(.85, .98, ea.b), grab), hz = mix(sw, mix(1.35, 1.66, ea.b) - ea.dn * .26 * ea.b, grab);
        tube.set([V(sx, sy, 0), V(px + s * .82, py + 1.9 + cheer * .3 - grab * .15, sw * .25 + grab * .3), V(px + s * 1.2 - grab * .1, py + 1.5 + wave * .55 - grab * .3, sw * .7 + grab * .85), V(hx, hy, hz)]);
        if (grab) { botTreat.position.set(hx, hy, hz + .05); botTreat.rotation.set(mix(-.25, -1.38, ea.b), 0, mix(-.1, 0, ea.b)); }
        if (act && s > 0 && act.armW) { // over the top it goes
          const th = act.arm, k = act.armW, L = 2.05, ty = -Math.cos(th), tz = -Math.sin(th), fx = mix(hx, px + .62, k), fy = mix(hy, sy + ty * L, k), fz = mix(hz, tz * L, k);
          tube.set([V(sx, sy, 0), V(mix(px + .82, px + .62, k), mix(py + 1.9, sy + ty * .7, k), mix(sw * .25, tz * .7, k)), V(mix(px + 1.2, px + .68, k), mix(py + 1.5, sy + ty * 1.4, k), mix(sw * .7, tz * 1.4, k)), V(fx, fy, fz)]);
          hand.position.set(fx, fy + ty * .05 * k, fz + tz * .05 * k); hand.rotation.set(mix(-sw * .5, th, k), 0, .45 * (1 - k)); return;
        }
        hand.position.set(hx + s * .04, hy - .06 * (1 - cheer) + cheer * .06, hz); hand.rotation.set(-sw * .5, 0, s * (.45 + cheer * 2.4));
      });
      head.rotation.y = Math.sin(t * .8) * (act ? .1 : .5) + (tr > 0 ? smooth(0, 1, tr) * TAU : 0);
      pupil.position.set(mix(Math.sin(t * 1.3) * .05, .03, ea.h), mix(.15 + Math.sin(t * .9) * .03, .095, ea.h), .268);
      lamps.forEach((m, i) => { const lit = tr > 0 || ea.chew ? Math.sin(t * 22 + i * 1.4) > 0 : Math.floor(t * 2.2) % 6 === i; m.material.color.copy(lit ? on : i === 0 ? full : off); });
    },
  };
}
