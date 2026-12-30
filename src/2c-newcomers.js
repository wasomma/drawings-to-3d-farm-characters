// ---------- Three more drawings: Heart head, Big teeth and Flippers ----------
// As before, coordinates are pixels measured off the photos, scaled to metres.
Object.assign(INK, { sky: '#7fc4f0', skyDeep: '#2f86d2', skyLine: '#14508f', red: '#ec8a7f', redDeep: '#b8322f', redLine: '#7d1a1c' });

// Where the front surface of a puffed-up shape is, so faces and scribbles can sit on it.
const skin = geo => { const probe = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), r = new THREE.Raycaster(); return (x, y) => { r.set(V(x, y, 9), V(0, 0, -1)); return r.intersectObject(probe)[0]?.point.z ?? 0; }; };
const drawOn = (z, X, Y, pts, out = .02) => pts.map(([x, y]) => [X(x), Y(y), z(X(x), Y(y)) + out]);

function makeHeart() {
  const k = .0063, X = x => (x - 580) * k, Y = y => (1610 - y) * k, P = p => p.map(([x, y]) => [X(x), Y(y)]);
  const root = new THREE.Group(), O = INK.orange, OL = INK.orangeLine, B = INK.skyDeep, BL = INK.skyLine;
  // Body: red shoulders running into an orange skirt, with the odd square shelf on one side
  const body = new THREE.Group(); root.add(body);
  const bk = new Kit().add(inflate(P([[478, 770], [472, 880], [450, 940], [400, 985], [368, 1050], [335, 1150], [305, 1260], [302, 1345], [380, 1400], [480, 1400], [560, 1385], [622, 1330], [625, 1262], [630, 1212], [700, 1197], [772, 1186], [786, 1100], [765, 1030], [720, 970], [696, 900], [702, 830], [712, 770]]), [X(560), Y(1090)], .95, 90, 9), O, { line: OL });
  { const r = new THREE.Color(INK.red), rl = new THREE.Color(INK.redLine), o = new THREE.Color(O), ol = new THREE.Color(OL), c = new THREE.Color(), D = bk.d; for (let i = 0; i < D.color.length; i += 3) { const q = smooth(Y(1055), Y(985), D.position[i + 1] + Math.sin(D.position[i] * 9) * .06); c.lerpColors(o, r, q).toArray(D.color, i); c.lerpColors(ol, rl, q).toArray(D.line, i); } }
  const bz = skin(bk.geo()); bk.add(G.ball(.085, 10, 8), '#8d8a94', { p: [X(600), Y(911), bz(X(600), Y(911))], s: [1.1, 1, .5] }); body.add(bk.mesh());
  // Two big haunches, each on a thin stick
  const legs = [
    { s: -1, c: [375, 1345], stick: 318, geo: new THREE.SphereGeometry(1, 26, 18).scale(.76, .8, .8) },
    { s: 1, c: [730, 1390], stick: 684, geo: inflate(P([[540, 1330], [640, 1284], [800, 1300], [872, 1332], [902, 1390], [872, 1460], [800, 1488], [690, 1476], [600, 1432], [545, 1385]]), [X(730), Y(1390)], .76, 56, 8).translate(-X(730), -Y(1390), 0) },
  ].map(l => {
    const g = new THREE.Group(); root.add(g); const m = new Kit().add(l.geo, O, { line: OL });
    if (l.s < 0) m.add(G.wire([[-.5, .42], [-.15, .6], [.25, .55], [.52, .25], [.5, -.15], [.2, -.4]].map(([x, y]) => [x, y, .81 * Math.sqrt(1 - x * x / .578 - y * y / .64)]), .035, 24), INK.orangeDeep, { line: OL });
    g.add(m.mesh()); const tube = new Bendy(root, { rings: 16, sides: 9, r: t => t > .93 ? .13 : .1, color: () => INK.orangeDeep, line: () => OL });
    return { ...l, g, tube, x: X(l.c[0]), y: Y(l.c[1]), fx: X(l.stick) };
  });
  // The heart
  const head = new THREE.Group(), HX = X(592), HY = Y(800); root.add(head);
  const hx = x => X(x) - HX, hy = y => Y(y) - HY, hk = new Kit().add(inflate([[557, 612], [548, 596], [520, 576], [480, 562], [430, 570], [395, 605], [378, 660], [388, 715], [410, 770], [440, 798], [478, 808], [530, 812], [572, 822], [587, 852], [603, 820], [650, 800], [710, 780], [770, 755], [815, 715], [828, 650], [815, 600], [780, 565], [735, 552], [690, 548], [640, 558], [600, 576], [566, 598]].map(([x, y]) => [hx(x), hy(y)]), [hx(592), hy(695)], .82, 110, 10), INK.sky, { line: BL });
  const hz = skin(hk.geo()), on = (p, o) => drawOn(hz, hx, hy, p, o);
  hk.add(G.wire(on([[584, 636], [584, 658], [572, 676], [553, 688], [574, 694], [602, 698]], .05), .04, 24), B, { line: BL }); head.add(hk.mesh());
  const eyes = [[485, 645, .2, .235, 0, 0], [667, 638, .265, .275, .1, .06]].map(([x, y, a, b, dx, dy], i) => { // one looks at you, one looks away
    const e = new THREE.Group(); e.position.set(hx(x), hy(y), hz(hx(x), hy(y)) - .02); e.rotation.y = (i ? 1 : -1) * .22; head.add(e);
    e.add(new Kit().add(G.ball(1, 22, 16), INK.paper, { s: [a, b, .16], line: BL }).mesh());
    const p = new Kit().add(G.ball(.1, 14, 10), B, { p: [dx, dy, .135], s: [1, 1.05, .5], line: BL }).mesh(); e.add(p); return { e, p };
  });
  const mouth = new THREE.Group(), my = hy(748), mz = hz(hx(578), my); mouth.position.set(hx(578), my, mz); head.add(mouth); // stitched shut, nearly
  const hole = new Kit().add(G.ball(1, 20, 12), '#1d3f73', { s: [.32, .13, .05], line: BL }).mesh(); mouth.add(hole);
  const st = new Kit(); for (let i = 0; i < 5; i++) { const x = -.3 + i * .15; for (const d of [-1, 1]) st.add(G.wire([[x - .06, -.1 * d, .05], [x + .06, .1 * d, .05]], .024, 3), B, { line: BL }); } const stitches = st.mesh(); mouth.add(stitches);
  const treat = makeGaytime(1.15); root.add(treat); const cap = makeCap(.6); cap.position.set(hx(556), hy(612), -.02); cap.rotation.set(-.1, 0, .06); head.add(cap);
  return {
    key: 'heart', root, height: 6.7, radius: 2.2, speed: 2.5, stride: 2.5, say: 'MMM-HMM!', eyeY: 5.8, treat, cap,
    pose(t, ph, w, tr, dt, ea) {
      const TAU = Math.PI * 2, beat = tr > 0 ? Math.pow(Math.max(0, Math.sin(tr * TAU * 3)), 2) : Math.pow(Math.max(0, Math.sin(t * 2.6)), 12) * .12, hop = tr > 0 ? Math.abs(Math.sin(tr * TAU * 1.5)) * .5 : 0;
      const bob = Math.abs(Math.sin(ph * TAU)) * .13 * w + hop, tilt = Math.cos(ph * TAU) * .1 * w - ea.h * .05;
      body.position.y = bob; body.rotation.set(0, Math.sin(ph * TAU) * .13 * w, tilt);
      legs.forEach(l => {
        const f = step(ph + (l.s > 0 ? .5 : 0), this.stride * .56 * w, .5 * w), grab = l.s > 0 ? ea.h : 0;
        l.g.position.set(l.x - tilt * .5, l.y + bob * .6 + f.y * .55, f.z * .55 + grab * .25 + (l.s < 0 ? .3 : .12)); l.g.rotation.set(-f.z * .22, 0, tilt * .5 + grab * .32);
        const x = l.g.position.x, y = l.g.position.y, z = l.g.position.z, sx = l.fx + (l.x - l.fx) * .2;
        if (grab > .01) { // the spare leg makes a very good arm
          const X2 = mix(mix(1.5, .12, ea.b), l.fx, 1 - grab), Y2 = mix(mix(3.7, Y(748) - 1.32, ea.b) + ea.dn * .24, .1, 1 - grab), Z2 = mix(mix(1.5, 1.12, ea.b), f.z, 1 - grab);
          l.tube.set([V(mix(sx, x + .75, grab), y - .3, z), V(mix(sx, x + 1.25, grab), mix(y - .6, y + .5, grab), z + grab * .5), V(mix(l.fx, X2 + .5, grab), mix(.3, Y2 - .7, grab), mix(f.z, Z2, grab)), V(X2, Y2, Z2)]); treat.position.set(X2, Y2, Z2); treat.rotation.set(-.08, 0, mix(-.15, 0, ea.b));
        } else l.tube.set([V(sx, y - .45, z), V(l.fx, mix(y - .7, f.y + .1, .5), mix(z, f.z, .6)), V(l.fx, f.y + .08, f.z)]);
      });
      head.position.set(HX - tilt * 3.2 + Math.sin(t * 1.1) * .04, HY + bob * 1.1 + Math.sin(t * 1.7) * .03, body.rotation.y * .2 + ea.b * .1); head.rotation.set(ea.b * .08, Math.sin(t * .7) * .2 * (1 - ea.h) + (tr > 0 ? Math.sin(tr * TAU * 2) * .2 : 0), -tilt * .9 + Math.sin(t * 1.3) * .035 + ea.chew * .03);
      head.scale.set(1 + beat * .16, 1 + beat * .14, 1 + beat * .2);
      const blink = (t * .31 % 1) > .965 ? .1 : 1; eyes.forEach(({ e, p }, i) => { e.scale.y = blink; p.position.set(i ? 0 : Math.sin(t * .8) * .05, i ? Math.sin(t * .6) * .03 : 0, 0); });
      const gap = Math.max(ea.open, Math.abs(ea.chew) * .3, beat * .5); hole.visible = gap > .05; hole.scale.set(1, .4 + gap * 1.5, 1); stitches.scale.y = 1 + gap * 1.1;
    },
  };
}

function makeTeeth() {
  const k = .0047, X = x => (x - 553) * k, Y = y => (1800 - y) * k, root = new THREE.Group(), O = INK.orange, OD = INK.orangeDeep, OL = INK.orangeLine, GR = INK.greenDeep, GL = INK.greenLine, R = INK.redDeep, RL = INK.redLine;
  const chest = new THREE.Group(), CY = Y(1110); root.add(chest); const cy = y => Y(y) - CY; // pivots at the tiny waist
  const ck = new Kit().add(inflate([[485, 615], [430, 602], [375, 620], [335, 670], [320, 740], [335, 820], [375, 880], [430, 920], [488, 958], [522, 984], [555, 992], [592, 982], [628, 956], [680, 920], [770, 875], [805, 820], [812, 740], [800, 680], [780, 630], [720, 605], [660, 597], [610, 615], [548, 640]].map(([x, y]) => [X(x), cy(y)]), [X(555), cy(790)], .72, 84, 10), INK.red, { line: RL });
  ck.add(new THREE.LatheGeometry([[0, 1130], [.17, 1130], [.135, 1080], [.15, 1035], [.21, 995], [.29, 960], [.32, 920], [0, 880]].map(([r, y]) => new THREE.Vector2(r, cy(y))), 18), INK.red, { p: [X(555), 0, 0], line: RL });
  const cz = skin(ck.geo()), hair = (p, r = .03) => ck.add(G.wire(drawOn(cz, X, cy, p, .03), r, p.length * 5), R, { line: RL });
  hair([[512, 640], [494, 668], [520, 662], [536, 684], [558, 668], [548, 694], [580, 672]]); hair([[640, 662], [598, 672], [612, 694], [582, 700], [606, 722], [578, 742], [610, 758], [586, 774], [612, 790], [566, 772]]); hair([[474, 704], [500, 708], [478, 728], [520, 742], [482, 752], [508, 766], [466, 776], [498, 788], [490, 806], [530, 786], [536, 808], [566, 790]]); hair([[520, 700], [548, 730], [530, 752], [566, 738], [556, 764]]);
  for (const [x, y, r] of [[450, 718, .05], [662, 733, .055], [553, 880, .075]]) ck.add(G.ball(r, 10, 8), R, { p: [X(x), cy(y), cz(X(x), cy(y))], s: [1.2, 1, .5], line: RL });
  chest.add(ck.mesh());

  const head = new THREE.Group(), HX = X(515), HY = Y(560); root.add(head); const hx = x => X(x) - HX, hy = y => Y(y) - HY;
  const neck = new Bendy(root, { rings: 10, sides: 14, r: t => mix(.29, .27, t), color: () => INK.green, line: () => GL });
  const hk = new Kit().add(inflate([[240, 325], [380, 322], [520, 318], [700, 325], [800, 335], [850, 365], [868, 420], [855, 490], [800, 535], [700, 560], [590, 566], [480, 562], [400, 555], [290, 540], [200, 505], [165, 450], [157, 390], [185, 345]].map(([x, y]) => [hx(x), hy(y)]), [hx(515), hy(440)], .7, 80, 10), INK.green, { line: GL });
  const hz = skin(hk.geo()), on = (p, o) => drawOn(hz, hx, hy, p, o), ink = (p, r = .035) => hk.add(G.wire(on(p, .03), r, 16), GR, { line: GL });
  ink([[480, 366], [474, 400], [467, 440]]); ink([[566, 366], [565, 400], [561, 438]]); for (const x of [494, 527]) hk.add(G.ball(.055, 10, 8), GL, { p: [hx(x), hy(434), hz(hx(x), hy(434))], s: [1.1, 1, .5] });
  head.add(hk.mesh());
  const brows = [[[245, 372], [290, 345], [340, 345], [390, 358], [428, 358]], [[615, 362], [650, 348], [700, 345], [760, 350], [810, 372]]].map(p => { const m = new Kit().add(G.wire(on(p, .1), .045, 20), GR, { line: GL }).mesh(); head.add(m); return m; });
  const eyes = [[345, 437, .47], [697, 442, .5]].map(([x, y, a], i) => {
    const e = new THREE.Group(); e.position.set(hx(x), hy(y), hz(hx(x), hy(y)) - .04); e.rotation.y = (i ? 1 : -1) * .16; head.add(e);
    e.add(new Kit().add(G.ball(1, 24, 16), INK.paper, { s: [a, .235, .19], line: GL }).mesh());
    const p = new Kit().add(G.ball(.13, 14, 10), INK.green, { p: [0, 0, .15], s: [1, 1, .55], line: GL }).add(G.ball(.06, 10, 8), GL, { p: [0, 0, .21], s: [1, 1, .5] }).mesh(); e.add(p); return { e, p };
  });
  const mouth = new THREE.Group(); mouth.position.set(hx(520), hy(500), 0); head.add(mouth); // opens downward from the top lip
  const lip = [[-.74, -.06], [-.6, .07], [-.2, .13], [.38, .12], [.58, .01], [.76, -.26], [.2, -.25], [-.42, -.18]], mk = new Kit().add(prism(lip, .62), '#5b1f2a', { p: [0, 0, .42], line: GL });
  const top = x => x < -.2 ? mix(.07, .13, (x + .6) / .4) : x < .38 ? .125 : mix(.12, .01, (x - .38) / .2), low = x => mix(-.18, -.255, clamp((x + .42) / .62, 0, 1));
  for (let i = 0; i < 7; i++) { const x = -.44 + i * .155; mk.add(prism([[x - .078, top(x - .078)], [x + .078, top(x + .078)], [x, top(x) - .17]], .12), INK.paper, { p: [0, 0, .72], line: GL }); const u = x + .07; mk.add(prism([[u - .078, low(u - .078)], [u, low(u) + .15], [u + .078, low(u + .078)]], .12), INK.paper, { p: [0, 0, .7], line: GL }); }
  mk.add(G.wire([...lip, lip[0]].map(([x, y]) => [x, y, .73]), .035, 60), GR, { line: GL }); mouth.add(mk.mesh());
  const tongue = new Bendy(root, { rings: 16, sides: 10, flat: .5, ref: V(0, 1, 0), r: t => .17 * Math.sqrt(Math.max(.05, 1 - Math.pow(Math.max(0, t - .8) / .2, 2))), color: () => '#f08fa0', line: () => '#a63a50' });

  // Rubbery legs: one ends in a round foot with a curl on it, the other has a knobbly knee and a long foot
  const hips = new Kit().add(G.ball(1, 22, 16), O, { s: [.52, .42, .44], line: OL }).mesh(); root.add(hips);
  const bump = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2));
  const legs = [
    { s: -1, fx: -1.35, r: t => mix(.3, .6, smooth(0, .75, t)), foot: new Kit().add(G.ball(1, 26, 18), O, { p: [-.04, .56, .12], s: [.72, .56, .86], line: OL }).add(G.wire([[-.2, .8, .82], [.02, .72, .95], [.12, .5, .97], [-.02, .34, .96], [-.16, .45, .98], [-.08, .58, .99]], .035, 36), OD, { line: OL }) },
    { s: 1, fx: 1.4, r: t => .3 + .32 * bump(t, .55, .22) - .02 * t, foot: new Kit().add(G.ball(1, 26, 16), O, { p: [.1, .34, .42], s: [.42, .34, 1.02], r: [.05, 0, 0], line: OL }) },
  ].map(l => { const foot = new THREE.Group(); root.add(foot); foot.add(l.foot.mesh()); return { ...l, foot, tube: new Bendy(root, { rings: 24, sides: 16, r: l.r, color: () => O, line: () => OL }) }; });
  const treat = makeGaytime(1.15); root.add(treat); const cap = makeCap(.56); cap.position.set(hx(515), hy(345), -.05); cap.rotation.x = -.08; head.add(cap);
  return {
    key: 'teeth', root, height: 7, radius: 2.3, speed: 2.5, stride: 3.6, say: 'CHOMP!', eyeY: 6.3, stomp: 1, treat, cap,
    pose(t, ph, w, tr, dt, ea) {
      const TAU = Math.PI * 2, bite = tr > 0 ? Math.abs(Math.sin(tr * TAU * 2)) : 0, squat = tr > 0 ? Math.sin(tr * Math.PI) * .3 : 0;
      const sway = Math.cos((ph - .04) * TAU) * .32 * w, dip = Math.abs(Math.sin(ph * TAU)) * .16 * w, px = .08 - sway, py = 2.95 - dip - squat, wob = Math.sin(t * 1.4) * .03;
      hips.position.set(px, py, 0); chest.position.set(px, CY - dip - squat, 0); chest.rotation.set(squat * .4, Math.sin(ph * TAU) * .16 * w, sway * .22 + wob); chest.scale.setScalar(1 + Math.sin(t * 2.1) * .012);
      legs.forEach(({ s, fx, foot, tube }) => {
        const f = step(ph + (s > 0 ? .5 : 0), this.stride * .56 * w, .75 * w, .58); foot.position.set(fx, f.y, f.z); foot.rotation.set(-f.up * .4, s * .5, 0, 'YXZ');
        tube.set([V(px + s * .12, py + .1, 0), V(mix(px, fx, .55), mix(py, f.y + .5, .3), f.z * .3 + f.up * .3), V(mix(px, fx, .95), mix(py, f.y + .5, .66), f.z * .7 + f.up * .35), V(fx, f.y + .5, f.z)]);
      });
      const lean = chest.rotation.z, nx = px - Math.sin(lean) * 2.45, ny = CY - dip - squat + Math.cos(lean) * 2.3, bob = Math.sin(ph * TAU * 2 - .8) * .06 * w + Math.sin(t * 1.9) * .025;
      const x = nx + HX - lean * .7 - Math.sin(t * .9) * .04, y = HY - dip - squat + bob, z = squat * .9 + ea.b * .12;
      head.position.set(x, y, z); head.rotation.set(squat * .3 - ea.open * .06, Math.sin(t * .55) * .22 * (1 - ea.h), -lean * .8 + Math.sin(t * 1.2) * .03 + ea.chew * .02); neck.set([V(nx, ny, z * .5), V(mix(nx, x - HX * .6, .5), (ny + y) / 2 + .05, z * .8), V(x - HX * .4, y + .2, z)]);
      const open = Math.max(ea.open, bite, Math.abs(ea.chew) * .25); mouth.scale.y = 1 + open * .95 - (tr > 0 ? .25 * (1 - bite) : 0);
      const blink = (t * .29 % 1) > .97 ? .12 : 1; eyes.forEach(({ e, p }, i) => { e.scale.y = blink * (1 + bite * .15); p.position.set(Math.sin(t * .8 + i * .25) * .2 * (1 - ea.h) + ea.h * (i ? -.24 : .24), Math.sin(t * .5) * .04 - ea.h * .06, 0); brows[i].position.y = bite * .09 + Math.max(0, Math.sin(t * .7 + i * 2) - .7) * .15; });
      tongue.mesh.visible = ea.h > .02; if (ea.h > .02) { // no arms, so the tongue does the holding
        const mx = x, mY = y + hy(505), tx = mx + mix(.5, .05, ea.b) * ea.h, ty = mY - mix(1.5, 1.42, ea.b) * ea.h + ea.dn * .24 * ea.h, tz = z + .5 + mix(1.35, .72, ea.b) * ea.h; tongue.set([V(mx, mY - .06, z + .5), V(mx, mY - .12, z + .5 + .5 * ea.h), V(mix(mx, tx, .6), mix(mY, ty, .6), tz + .22 * ea.h), V(tx, ty, tz)]); treat.position.set(tx, ty - .05, tz); treat.rotation.set(-.1, 0, mix(-.12, 0, ea.b));
      }
    },
  };
}

function makeWings() {
  const k = .0052, X = x => (x - 568) * k, Y = y => (1565 - y) * k, root = new THREE.Group(), me = new THREE.Group(); root.add(me);
  const O = INK.orange, OD = INK.orangeDeep, OL = INK.orangeLine, GR = INK.green, GL = INK.greenLine, B = INK.skyDeep, BL = INK.skyLine;
  const body = new Bendy(me, { rings: 34, sides: 16, r: t => (t < .07 ? Math.sqrt(1 - Math.pow(1 - t / .07, 2)) * .33 + .02 : mix(.35, .44, smooth(.07, .45, t))) - .06 * smooth(.6, 1, t), color: t => t < .4 ? O : GR, line: t => t < .4 ? OL : GL });
  // Ragged wings, cut out just as drawn
  const SH = Y(655), wings = [
    [1, 640, [[640, 590], [695, 590], [850, 597], [1010, 603], [1045, 650], [1070, 690], [1078, 770], [1072, 855], [1015, 745], [1005, 805], [950, 735], [935, 780], [870, 740], [825, 765], [735, 712], [718, 758], [683, 738], [640, 742]]],
    [-1, 500, [[500, 600], [440, 627], [300, 612], [105, 605], [100, 690], [48, 893], [103, 780], [110, 815], [170, 758], [180, 797], [205, 765], [245, 797], [310, 748], [340, 775], [390, 728], [400, 755], [425, 725], [450, 757], [493, 718], [500, 742]]],
  ].map(([s, x0, p]) => {
    const g = new THREE.Group(); g.position.set(X(x0) - s * .1, SH, 0); me.add(g); const q = p.map(([x, y]) => [(x - x0) * k, (655 - y) * k]), kit = new Kit().add(prism(s > 0 ? q : q.reverse(), .17), GR, { line: GL });
    for (let i = 0; i < 6; i++) { const x = s * (.4 + i * .33); for (const z of [.095, -.095]) kit.add(G.wire([[x, .12, z], [x + s * .06, -.08, z], [x + s * .1, -.3 - (i % 2) * .06, z]], .03, 6), INK.greenDeep, { line: GL }); }
    g.add(kit.mesh()); return { g, s, x: g.position.x };
  });
  // Eyes up on top, with a grin slung between them
  const head = new THREE.Group(); me.add(head);
  const eyes = [[-.4, .02, .3], [.42, .12, .25]].map(([x, y, r], i) => {
    const e = new THREE.Group(); e.position.set(x, y, .1); head.add(e); e.add(new Kit().add(G.ball(r, 22, 16), INK.paper, { s: [1, 1, .85], line: OL }).mesh());
    const p = new Kit().add(G.ball(.1, 12, 10), OD, { p: [0, 0, r * .8], s: [.8, 1.1, .5], line: OL }).mesh(); e.add(p); return { e, p };
  });
  const grin = new THREE.Group(); grin.position.set(0, -.2, .31); head.add(grin); grin.add(new Kit().add(G.wire([[-.3, .16, -.12], [-.2, -.02, .02], [0, -.1, .05], [.2, -.05, .02], [.3, .08, -.12]], .045, 24), OD, { line: OL }).mesh());
  const gob = new Kit().add(G.ball(1, 18, 12), '#7d2f14', { p: [0, -.1, .0], s: [.17, .13, .07], line: OL }).mesh(); grin.add(gob);
  // Blue legs scribbled over in green, and striped flippers
  const legs = [-1, 1].map(s => {
    const tube = new Bendy(me, { rings: 40, sides: 11, r: t => .17 + .05 * Math.sin(t * Math.PI) + (Math.floor(t * 39) % 3 === 1 && t < .66 ? .03 : 0), color: t => t < .66 && Math.floor(t * 39) % 3 === 1 ? INK.greenDeep : B, line: () => BL });
    const foot = new THREE.Group(); me.add(foot); const f = inflate([[0, -.42], [.3, -.32], [.58, .3], [.68, .95], [.5, 1.42], [0, 1.6], [-.5, 1.42], [-.68, .95], [-.58, .3], [-.3, -.32]], [0, .7], .2, 48, 8); f.rotateX(Math.PI / 2);
    const kit = new Kit().add(f, INK.sky, { p: [0, .2, 0], line: BL }); for (const x of [-.4, -.14, .14, .4]) kit.add(G.wire([[x * .55, .36, .12], [x * .85, .4, .65], [x, .34, 1.22]], .05, 10), B, { line: BL });
    foot.add(kit.mesh()); return { s, tube, foot };
  });
  const tuft = new THREE.Group(); me.add(tuft); tuft.add(new Kit().add(G.wire([[0, .1, 0], [0, -.1, -.3], [0, -.05, -.6]], .05, 8), B, { line: BL }).add(G.wire([[0, .05, 0], [.14, -.18, -.25], [.22, -.2, -.46]], .045, 8), B, { line: BL }).add(G.wire([[0, .05, 0], [-.14, -.18, -.25], [-.22, -.2, -.46]], .045, 8), B, { line: BL }).mesh());
  const treat = makeGaytime(1.1); me.add(treat); const cap = makeCap(.36); cap.position.set(0, .16, -.06); cap.rotation.x = -.12; head.add(cap);
  const X1 = V(), Y1 = V(), Z1 = V(), M4 = new THREE.Matrix4(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion();
  return {
    key: 'wings', root, height: 7.1, radius: 2.4, speed: 2.5, stride: 3.2, say: 'FLAP FLAP!', eyeY: 6.6, treat, cap,
    pose(t, ph, w, tr, dt, ea) {
      const TAU = Math.PI * 2, air = tr > 0 ? smooth(.08, .4, tr) * (1 - smooth(.62, .97, tr)) : 0, beat = Math.sin(t * 15), fly = tr > 0 ? smooth(0, .1, tr) * (1 - smooth(.88, 1, tr)) : 0;
      this.lift = air * 2.1; me.position.y = air * (2.1 - beat * .12); const sway = Math.cos((ph - .04) * TAU) * .2 * w, dip = Math.abs(Math.sin(ph * TAU)) * .13 * w, px = -sway, py = Y(955) - dip;
      const nod = Math.sin(ph * TAU * 2 - .7) * .09 * w, hx = px + .3 + sway * .6 + Math.sin(t * .9) * .06 + ea.h * .1 + ea.b * .3, hy = Y(300) - dip - ea.b * .62 + Math.sin(t * 1.8) * .03 + ea.chew * .02, hz = nod + .05 + ea.b * .95 + ea.h * .1;
      body.set([V(hx, hy + .12, hz), V(mix(hx, px + .15, .25), hy - .6 + ea.b * .12, mix(hz, 0, .3) + ea.b * .1), V(px + .06, Y(560) - dip, 0), V(px, Y(720) - dip, 0), V(px, py - .05, 0)]);
      head.position.set(hx, hy, hz); head.rotation.set(ea.b * .35 - air * .2, Math.sin(t * .75) * .28 * (1 - ea.h), Math.sin(t * 1.1) * .05 + ea.chew * .03);
      wings.forEach(({ g, s, x }) => {
        const up = mix(Math.sin(t * 1.7) * .06 + Math.sin(ph * TAU * 2) * .22 * w, beat * .75 + .1, fly) + .02; g.position.set(x + px, SH - dip, 0); QA.setFromEuler(new THREE.Euler(0, s * -.12, s * up));
        if (s > 0 && ea.h > .001) { X1.set(.4, .06, .92).normalize(); Y1.set(0, .55, .1).cross(X1).normalize(); Z1.copy(X1).cross(Y1).normalize(); M4.makeBasis(X1, Y1.cross(X1).negate().normalize(), Z1.crossVectors(X1, Y1)); QB.setFromRotationMatrix(M4); QA.slerp(QB, ea.h); treat.position.set(1.75, .16, .02).applyQuaternion(QA).add(g.position); treat.position.y += .02 + ea.dn * .2; treat.rotation.set(-.35 * ea.b, 0, -.05); }
        g.quaternion.copy(QA);
      });
      legs.forEach(({ s, tube, foot }) => {
        const f = step(ph + (s > 0 ? .5 : 0), this.stride * .56 * w, .7 * w), x = s * .78, dang = air * .5, y = f.y - dang * .4, kick = air * Math.sin(t * 9 + s) * .3, z = f.z + kick;
        foot.position.set(x, y, z); foot.rotation.set(-f.up * .55 + air * .6 + (f.up ? 0 : 0), s * .42, 0, 'YXZ'); tube.set([V(px + s * .2, py + .1, 0), V(mix(px, x, .62) + s * .06, mix(py, y, .3), z * .3 + f.up * .3), V(x + s * .02, mix(py, y, .66), z * .7 + f.up * .32), V(x, y + .24, z)]);
      });
      tuft.position.set(px, py + .12, -.28); tuft.rotation.set(Math.sin(t * 5) * .12, Math.sin(t * 7) * .3, 0);
      const blink = (t * .33 % 1) > .965 ? .1 : 1; eyes.forEach(({ e, p }, i) => { e.scale.y = blink; p.position.set(Math.sin(t * 1.1 + i) * .06, Math.cos(t * .8 + i * 2) * .05 - ea.b * .08, 0); });
      const open = Math.max(ea.open, fly * .7, Math.abs(ea.chew) * .4); gob.visible = open > .05; gob.scale.set(1, .3 + open, 1);
    },
  };
}
