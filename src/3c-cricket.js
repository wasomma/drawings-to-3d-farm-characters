// ---------- Cricket: the middle of the farm becomes an oval ----------
// Pitch coordinates: u runs from the bowler's end to the batter's end, v runs across toward the camera side.
const PITCH = -.35, ALONG = V(Math.cos(PITCH), 0, Math.sin(PITCH)), ACROSS = V(Math.sin(PITCH), 0, -Math.cos(PITCH));
const at22 = (u, v, y = 0) => V(ALONG.x * u + ACROSS.x * v, y, ALONG.z * u + ACROSS.z * v);
const STUMPS = 8.5, ROPE = 23, AU = { green: '#1f7a4d', gold: '#ffcd2e' };
cricketKit = true; // from here on, things belong to the oval
const ground22 = new THREE.Group(); ground22.visible = false; scene.add(ground22);
const roos = [];

function makeBat(handle, blade) { // hangs down from the grip
  const g = new THREE.Group(), k = new Kit().add(G.tube(.075, .075, handle, 9), AU.green, { p: [0, -handle / 2 + .15, 0] });
  for (let y = .1; y < handle - .1; y += .26) k.add(G.ring(.08, .028, Math.PI * 2, 12), AU.gold, { p: [0, .1 - y, 0], r: [Math.PI / 2, 0, 0] });
  k.add(prism([[-.09, 0], [-.29, -.28], [-.31, -blade + .12], [-.2, -blade], [.2, -blade], [.31, -blade + .12], [.29, -.28], [.09, 0]], .2), '#f6dfa8', { p: [0, -handle + .16, 0], line: '#9a6b34' });
  for (const z of [.11, -.11]) k.add(G.box(.4, .3, .03), AU.green, { p: [0, -handle - .32, z] }).add(G.box(.4, .13, .03), AU.gold, { p: [0, -handle - .58, z] });
  g.add(k.mesh()); g.visible = false; return g;
}
function makeCap(r) { // baggy green, brim toward +z
  const g = new THREE.Group();
  g.add(new Kit().add(new THREE.SphereGeometry(r, 18, 9, 0, Math.PI * 2, 0, Math.PI * .52), AU.green, { s: [1.08, .82, 1.1] }).add(G.ball(r, 18, 8), AU.green, { p: [0, .02, r * .85], s: [.82, .1, .75] })
    .add(G.ball(r * .15, 8, 6), AU.green, { p: [0, r * .83, 0] }).add(G.ball(r * .24, 10, 8), AU.gold, { p: [0, r * .42, r * .96], s: [1, 1, .4] }).mesh());
  g.visible = false; return g;
}
const cherry = new Kit().add(G.ball(.27, 16, 12), '#d8322c').add(G.ring(.262, .03, Math.PI * 2, 24), '#fffaf0', { r: [.5, .4, 0], line: '#fffaf0' }).mesh(); cherry.visible = false; scene.add(cherry);
const streak = [...Array(12)].map((_, i) => { const m = new Kit().add(G.ball(.17 * (1 - i / 14), 8, 6), '#ffffff', { line: '#d98a84' }).mesh({ shadow: false }); m.visible = false; scene.add(m); return m; });
{
  const put = (o, a, r, face = 0) => { const [x, z] = polar(a, r); o.position.set(x, smooth(23, 29, r) * height(x, z), z); o.rotation.y = -a - Math.PI / 2 + face; ground22.add(o); return o; };
  for (const e of [-1, 1]) { // stumps and bails
    const k = new Kit(); for (const i of [-1, 0, 1]) k.add(G.tube(.075, .085, 2.05, 9), '#f0c878', { p: [i * .3, 1, 0], line: '#8a5a24' });
    for (const s of [-1, 1]) k.add(G.tube(.04, .04, .28, 7), '#f0c878', { p: [s * .15, 2.08, 0], r: [0, 0, Math.PI / 2], line: '#8a5a24' });
    const m = k.mesh(); m.position.copy(at22(e * STUMPS, 0)); m.rotation.y = -PITCH + Math.PI / 2; ground22.add(m);
  }
  const rope = new Kit().add(new THREE.TorusGeometry(ROPE, .16, 8, 120).rotateX(Math.PI / 2), '#fffaf0', { p: [0, .14, 0], line: '#8a7f78' }); ground22.add(rope.mesh());
  for (const a of [PITCH, PITCH + Math.PI]) { const k = new Kit().add(G.box(6.4, 3.4, .25), '#fffdf6', { p: [0, 2.3, 0], line: '#8a7f78' }); for (const x of [-2.3, 0, 2.3]) k.add(G.box(.22, 4.2, .2), '#d9d2c4', { p: [x, 2, -.25] }); put(k.mesh(), a, 25.6); }

  // Green and gold bunting, left open on the camera's side
  const flag = c => new Kit().add(prism([[-.34, 0], [.34, 0], [0, -.75]], .04), c).geo(), pole = new Kit().add(G.tube(.09, .11, 4.6, 8), '#fffaf0', { p: [0, 2.2, 0], line: '#8a7f78' }).add(G.ball(.2, 10, 8), AU.gold, { p: [0, 4.6, 0] });
  const poles = [], sets = [[], []], n = 24, line = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283, b = a + 6.283 / n, [x, z] = polar(a, 27.8), [x2, z2] = polar(b, 27.8); if (a > 2.35 && a < 4.35) continue; poles.push({ x, y: smooth(23, 29, 27.8) * height(x, z), z });
    if (b > 2.35 && b < 4.35) continue; const pts = [];
    for (let j = 0; j <= 8; j++) { const q = j / 8, y = 4.6 - Math.sin(q * Math.PI) * 1.1 + smooth(23, 29, 27.8) * height(x, z); pts.push([mix(x, x2, q), y, mix(z, z2, q)]); if (j && j < 8) sets[(i + j) % 2].push({ x: mix(x, x2, q), y: y - .02, z: mix(z, z2, q), r: -(a + b) / 2 - Math.PI / 2 }); }
    line.push(pts);
  }
  const string = new Kit(); line.forEach(p => string.add(G.wire(p, .03, 10), '#8a7f78')); ground22.add(crowd(pole.geo(), poles), crowd(flag(AU.green), sets[0], { shadow: false }), crowd(flag(AU.gold), sets[1], { shadow: false }), string.mesh({ line: null, shadow: false }));

  // Gum trees: pale trunks, leaves in flat clumps, and a koala having a nap
  [[-.66, 26.6, 1], [1.2, 26.8, .92], [2.15, 26.6, 1.05], [4.6, 26.6, 1], [5.2, 26.8, .85]].forEach(([a, r, s], i) => {
    const k = new Kit(), B = '#eadfd0'; k.add(G.wire([[0, -.4, 0], [.25, 2.4, 0], [-.1, 4.8, .1], [.3, 7, 0]], .36, 18), B, { line: '#8f8072' }).add(G.wire([[0, 4, 0], [-1.2, 5.6, .2], [-2, 7, 0]], .2, 12), B, { line: '#8f8072' }).add(G.wire([[.1, 5, 0], [1.3, 6.2, -.2], [2.1, 7.2, 0]], .18, 12), B, { line: '#8f8072' });
    for (const [y, w] of [[1, .3], [2.6, .24], [3.8, .28]]) k.add(G.box(.12, .5, w), '#c99a77', { p: [.42 - (y > 3 ? .2 : 0), y, .2] });
    [[-2.1, 7.4, 0, 1.6], [.4, 8.2, 0, 2], [2.3, 7.6, 0, 1.6], [-.8, 6.6, .9, 1.1], [1.2, 6.5, .9, 1.1]].forEach(([x, y, z, q]) => k.add(G.ball(q, 14, 10), '#86ab7c', { p: [x, y, z], s: [1, .55, .9] }));
    if (i < 2) { const c = '#a9adb5'; k.add(G.ball(.55, 14, 10), c, { p: [.2, 3.7, .6], s: [.9, 1.1, .85] }).add(G.ball(.46, 14, 10), c, { p: [.2, 4.55, .7] }).add(G.ball(.15, 10, 8), '#3f3a42', { p: [.2, 4.52, 1.15], s: [.8, 1.2, .7] }); for (const e of [-1, 1]) k.add(G.ball(.24, 10, 8), c, { p: [.2 + e * .45, 4.9, .65] }).add(G.ball(.14, 8, 6), '#f3e9ee', { p: [.2 + e * .45, 4.9, .8] }).add(G.ball(.05, 8, 6), '#2f2a33', { p: [.2 + e * .18, 4.66, 1.1] }); }
    const m = k.mesh(); m.scale.setScalar(s); put(m, a, r);
  });
  // Kangaroos come to watch
  const roo = joey => {
    const k = new Kit(), c = '#d59a63', L = '#f3d9b4'; k.add(G.ball(.8, 16, 12), c, { p: [0, 1.35, -.1], s: [.85, 1.25, .95], r: [.25, 0, 0] }).add(G.ball(.5, 14, 10), L, { p: [0, 1.35, .36], s: [.85, 1.25, .7], r: [.1, 0, 0] }).add(G.ball(.5, 14, 10), c, { p: [0, 2.35, .25], s: [.8, 1.1, .8] })
      .add(G.ball(.36, 14, 10), c, { p: [0, 3.05, .45], s: [.85, .95, 1] }).add(G.ball(.22, 12, 8), L, { p: [0, 2.95, .8], s: [.85, .75, 1.1] }).add(G.ball(.08, 8, 6), '#3a3340', { p: [0, 3.02, 1.02] }).add(G.wire([[0, .9, -.7], [0, .35, -1.4], [0, .18, -2.3]], .17, 14), c);
    for (const s of [-1, 1]) k.add(G.ball(.16, 10, 8), c, { p: [s * .2, 3.55, .35], s: [.7, 2, .45], r: [0, 0, -s * .2] }).add(G.ball(.06, 8, 6), '#2f2a33', { p: [s * .17, 3.15, .76] }).add(G.ball(.42, 12, 9), c, { p: [s * .55, .75, 0], s: [.65, 1.1, 1.1] }).add(G.ball(.2, 10, 7), c, { p: [s * .5, .14, .45], s: [.85, .65, 2.6] }).add(new THREE.CapsuleGeometry(.09, .5, 3, 7), c, { p: [s * .42, 2.05, .6], r: [-.9, 0, 0] });
    if (joey) k.add(G.ball(.24, 12, 9), c, { p: [0, 1.75, .78] }).add(G.ball(.1, 8, 6), c, { p: [.13, 2.02, .74], s: [.6, 1.6, .5] }).add(G.ball(.1, 8, 6), c, { p: [-.13, 2.02, .74], s: [.6, 1.6, .5] }).add(G.ball(.04, 6, 5), '#2f2a33', { p: [.08, 1.8, 1] }).add(G.ball(.04, 6, 5), '#2f2a33', { p: [-.08, 1.8, 1] });
    return k.mesh();
  };
  [[-.08, 25.4, 1], [.07, 25.8, 0], [.98, 25.5, 1], [.85, 26, 0], [5.55, 25.6, 0]].forEach(([a, r, j], i) => { const m = put(roo(j), a, r); m.scale.setScalar(j ? 1.1 : .9); roos.push({ m, y: m.position.y, i }); });
  // An esky, and a rotary clothes line with the washing out
  put(new Kit().add(G.box(1.7, .95, 1), '#3f7fd0', { p: [0, .5, 0] }).add(G.box(1.8, .28, 1.1), '#fffaf0', { p: [0, 1.1, 0], line: '#8a7f78' }).add(G.box(.7, .1, .16), '#3f7fd0', { p: [0, 1.29, 0] }).mesh(), .17, 25.1);
  const hoist = new THREE.Group(), hk = new Kit(), post = new Kit().add(G.tube(.1, .12, 4.4, 9), '#b9c3cc', { p: [0, 2.1, 0] }).mesh(); hoist.add(post);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); hk.add(G.wire([[0, 3.6, 0], [c * 2.3, 4.3, s * 2.3]], .05, 3), '#b9c3cc').add(G.wire([[c * 2.2, 4.27, s * 2.2], [-s * 2.2, 4.27, c * 2.2]], .025, 3), '#8a939c'); }
  [['#ffcd2e', 0], ['#fffaf0', 1], ['#ef4f45', 2], ['#7cc0e8', 3]].forEach(([c, i]) => { const a = i * Math.PI / 2 + Math.PI / 4, x = Math.cos(a) * 1.56, z = Math.sin(a) * 1.56; hk.add(prism(i % 2 ? [[-.75, 0], [.75, 0], [.75, -1.5], [-.75, -1.5]] : [[-.45, 0], [.45, 0], [.95, -.4], [.7, -.72], [.45, -.52], [.45, -1.4], [-.45, -1.4], [-.45, -.52], [-.7, -.72], [-.95, -.4]], .06), c, { p: [x, 4.25, z], r: [0, Math.PI / 2 - a, 0] }); });
  const arms = hk.mesh(); hoist.add(arms); put(hoist, .6, 26.2); spin.push(t => arms.rotation.y = t * .35);
}

// ----- The match. The robot bowls, the batter always hits, and the batters swap ends now and then. -----
const game = { on: false, s: 'walk', t: 0, balls: 0, tau: 9, vel: V(), from: V(), hit: '', bonk: false };
const REACH = { bird: 2.6, shoes: 1.35 }, TOUCH = { bird: [.75, 1.35], shoes: [.4, 1.55] }, MARK = -16.8, FLY = [.6, .32];
const keyed = (K, x) => { let i = 1; while (i < K.length - 1 && x > K[i][0]) i++; const [a, p] = K[i - 1], [b, q] = K[i]; return mix(p, q, smooth(a, b, x)); };
const SWING = [[-1, 0], [-.45, -1.15], [-.2, -1.15], [0, .1], [.22, 2.1], [1, 2.2], [1.8, 0]];

function farmGround() { // redraw the land for farm or oval
  const land = scene.getObjectByName('land'), p = land.geometry.attributes.position; oval.value = game.on ? 1 : 0;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (Math.hypot(x, z) < 31) p.setY(i, height(x, z)); }
  p.needsUpdate = true; land.geometry.computeVertexNormals(); land.geometry.computeBoundingSphere();
}
function setCricket(on) {
  game.on = on; inner.forEach(o => o.visible = !on); ground22.visible = on; farmGround(); held.clear(); mark.visible = false; talk = null; $('say').hidden = true; cherry.visible = false; streak.forEach(m => m.visible = false); crumbs.forEach(k => { k.t = 0; k.m.visible = false; });
  critters.forEach((c, i) => { c.home ||= [c.hx, c.hz, c.roam]; const [x, z, r] = c.home; if (Math.hypot(x, z) > 24) return; if (on) { const [nx, nz] = polar([.32, 5.75, .45, 1.45, 4.95, 1.75, 5.4][i % 7], 25.8); c.hx = nx; c.hz = nz; c.roam = .8; } else { c.hx = x; c.hz = z; c.roam = r; } c.m.position.set(c.hx, 0, c.hz); c.gx = c.hx; c.gz = c.hz; c.wait = 1 + i % 4; });
  game.order = [cast[0], cast[1]]; Object.assign(game, { s: 'walk', t: 0, balls: 0, tau: 9 });
  cast.forEach((c, i) => {
    Object.assign(c, { eat: 0, tr: 0, goal: null, free: 0, v: 0, w: on ? 0 : 1, act: on ? { bat: c.key === 'robot' ? null : 0, arm: 0, armW: 0 } : null }); c.treat.visible = false; c.cap.visible = on; if (c.bat) c.bat.visible = on;
    if (on) { const [u, v, yaw] = post(c), p = at22(u, v); Object.assign(c, { x: p.x, z: p.z, yaw }); }
    else fallIn(c);
  });
  nextTreat = Math.max(nextTreat, 12); cam.first = true; pick('all');
}
const FACE = { bowl: Math.atan2(ALONG.x, ALONG.z), bat: Math.atan2(ACROSS.x, ACROSS.z) };
// Where everyone stands: a full side of eleven with the bowler, plus an umpire. The batter faces the camera, so that is the off side.
const FIELD = {
  santa: [-13.2, .9], // umpire, behind the bowler's stumps
  teeth: [13.8, -.7], // wicketkeeper
  sleepy: [13.6, 4.4], // first slip
  troll: [7.5, 13.5], // point
  noodles: [-1, 13.8], // cover
  wheels: [-9.5, 13.6], // mid-off
  heart: [-10.5, -11.5], // mid-on
  muscles: [-1.5, -12.5], // mid-wicket
  oneeye: [7.2, -13.8], // square leg
  skater: [16.4, -12], // fine leg, on the boundary
  wings: [2.5, -20.4], // deep mid-wicket, for catching the big ones
};
const eyeing = (u, v, tu, tv) => { const a = at22(u, v), b = at22(tu, tv); return Math.atan2(b.x - a.x, b.z - a.z); };
const post = c => FIELD[c.key] ? [...FIELD[c.key], eyeing(...FIELD[c.key], c.key === 'teeth' || c.key === 'sleepy' ? -4 : 7, 0)] : c.key === 'robot' ? [MARK, -3, FACE.bowl] : c === game.order[0] ? [7.3, -REACH[c.key], FACE.bat] : [-9.8, 5.4, FACE.bat + turn(FACE.bat, FACE.bowl) * .45];
function stroll(c, dt, [u, v, yaw], pace = 1.7) { // walk to a spot on the pitch, then turn to face the right way
  const goal = at22(u, v), pu = c.x * ALONG.x + c.z * ALONG.z, far = Math.abs(u - pu); let dx = goal.x - c.x, dz = goal.z - c.z; const d = Math.hypot(dx, dz); let want = 0, face = yaw;
  if (d > .35) { if (far > 5 && game.order.includes(c)) { const l = at22(pu + Math.sign(u - pu) * 4, u > pu ? 6 : -1.5); dx = l.x - c.x; dz = l.z - c.z; } face = Math.atan2(dx, dz); want = c.speed * pace * clamp(d / 2, .3, 1) * (Math.abs(turn(c.yaw, face)) > 1.2 ? .25 : 1); }
  else { c.x += dx * Math.min(1, dt * 5); c.z += dz * Math.min(1, dt * 5); }
  c.v += (want - c.v) * Math.min(1, dt * 7); c.yaw += clamp(turn(c.yaw, face), -1.2, 1.2) * Math.min(1, dt * 4.5); c.x += Math.sin(c.yaw) * c.v * dt; c.z += Math.cos(c.yaw) * c.v * dt;
  stride(c, dt); return d <= .35 && Math.abs(turn(c.yaw, yaw)) < .12;
}
function stride(c, dt) { c.w += (clamp(c.v / 1.6, 0, 1) - c.w) * Math.min(1, dt * 7); c.ph += c.v * dt / (c.stride * mix(.45, 1, c.w)); }

function smack() {
  const roll = Math.random(), kind = game.balls === 1 || roll < .42 ? 'six' : roll < .84 ? 'four' : 'pop', side = Math.random() < .86 ? -rnd2(.85, 2.25) : rnd2(.55, .8);
  const dir = ALONG.clone().multiplyScalar(-Math.cos(side)).addScaledVector(ACROSS, Math.sin(side)), [h, up] = { six: [rnd2(14, 17), rnd2(17, 20)], four: [rnd2(17, 20), rnd2(3, 5)], pop: [rnd2(7, 9), rnd2(12, 14)] }[kind];
  game.vel.copy(dir).multiplyScalar(h).setY(up); game.hit = kind; game.bonk = false; noise('bat'); poof(cherry.position.x, cherry.position.z, 3, .7);
  { const land = cherry.position.clone().addScaledVector(game.vel, kind === 'pop' ? 1.5 : .8); game.chaser = cast.slice(3).filter(c => !['santa', 'teeth', 'sleepy'].includes(c.key)).sort((a, b) => Math.hypot(a.x - land.x, a.z - land.z) - Math.hypot(b.x - land.x, b.z - land.z))[0]; }
  const c = game.order[0], words = { six: ['SIX!', 'SIX!', 'SEE YA!'], four: ['FOUR!', 'FOUR!', 'TOO EASY!'], pop: ['GOOD SHOT!', 'NO WORRIES!'] }[kind]; speak(c, words[Math.floor(Math.random() * words.length)]); if (kind !== 'pop') { noise('cheer'); for (const c of cast.slice(3)) if (!c.tr && c.key !== 'santa' && c !== game.chaser && Math.random() < (kind === 'six' ? .7 : .2)) c.tr = .001; }
}
const rnd2 = (a, b) => a + Math.random() * (b - a);
function play(dt, t) {
  const bowler = cast[2], [bat, other] = game.order, G_ = 15; game.t += dt; game.tau += dt;
  let arm = 0, armW = 0;
  const live = game.s === 'hit';
  if (game.s !== 'walk') for (const c of cast.slice(3)) { // everyone watches the ball, and the nearest one trots after it
    const p = post(c), b = cherry.position, dx = b.x - c.x, dz = b.z - c.z; if (live && Math.hypot(dx, dz) > 2) p[2] = Math.atan2(dx, dz);
    if (live && c === game.chaser && game.t > .25) { const bu = b.x * ALONG.x + b.z * ALONG.z, bv = b.x * ACROSS.x + b.z * ACROSS.z, du = bu - p[0], dv = bv - p[1], d = Math.hypot(du, dv) || 1, m = clamp(d - 1.6, 0, 5.5); p[0] += du / d * m; p[1] += dv / d * m; const r = Math.hypot(p[0], p[1]); if (r > 21.4) { p[0] *= 21.4 / r; p[1] *= 21.4 / r; } }
    stroll(c, dt, p, 2.1);
  }
  for (const c of cast.slice(3)) if (c.tr > 0 && (c.tr += dt / 2.1) >= 1) c.tr = 0;
  if (game.s === 'walk') {
    const ok = cast.map(c => stroll(c, dt, post(c))).every(Boolean); cherry.visible = true; if (ok && game.t > .9) { game.s = 'run'; game.t = 0; }
  } else if (game.s === 'run') { // run-up, then the big windmill arm
    const T = 2.1, q = clamp(game.t / T, 0, 1), u0 = mix(MARK, -7.6, Math.pow(q, 1.55)), p = at22(u0, -3); bowler.v = Math.hypot(p.x - bowler.x, p.z - bowler.z) / Math.max(dt, .001); bowler.x = p.x; bowler.z = p.z; bowler.yaw = FACE.bowl; stride(bowler, dt);
    armW = smooth(.35, .6, q); arm = Math.pow(smooth(.45, 1.12, q), 1.1) * (Math.PI + 1.1); stroll(bat, dt, post(bat)); stroll(other, dt, post(other));
    if (q >= 1) { game.s = 'fly'; game.t = 0; game.tau = -FLY[0] - FLY[1]; game.arm = arm; game.from.copy(cherry.position); streak.forEach(m => m.position.copy(cherry.position)); noise('robotbowl'); }
  } else {
    stroll(bat, dt, post(bat)); stroll(other, dt, post(other)); const since = game.s === 'fly' ? game.t : game.t + FLY[0] + FLY[1];
    armW = 1 - smooth(.5, 1, since); arm = mix(game.arm, Math.PI * 2 - .1, smooth(0, .45, since));
    if (since < 1.5) stroll(bowler, dt, [-5.8, -4, FACE.bowl], 1.2); else stroll(bowler, dt, post(bowler), 2.3);
  }
  bowler.act.arm = arm; bowler.act.armW = armW; bat.act.bat = keyed(SWING, game.tau) + (game.s === 'walk' || game.s === 'run' ? Math.max(0, Math.sin(t * 5)) * -.14 : 0); other.act.bat = Math.sin(t * 1.4) * .05;
  if (game.s === 'fly') {
    const [cu, cy] = TOUCH[bat.key], pitchAt = at22(2.4, 0, .27), touch = at22(7.3 - cu, 0, cy), b = cherry.position;
    if (game.t < FLY[0]) { const q = game.t / FLY[0]; b.lerpVectors(game.from, pitchAt, q); b.y += q * (1 - q) * 3; }
    else { const q = Math.min(1, (game.t - FLY[0]) / FLY[1]); if (!game.puff) { poof(pitchAt.x, pitchAt.z, 2, .5); game.puff = 1; } b.lerpVectors(pitchAt, touch, q); b.y += q * (1 - q) * 1.6; if (q >= 1) { game.s = 'hit'; game.t = 0; game.puff = 0; game.balls++; smack(); } }
  } else if (game.s === 'hit') {
    const b = cherry.position, v = game.vel, r = Math.hypot(b.x, b.z); v.y -= G_ * dt; b.addScaledVector(v, dt); const y = height(b.x, b.z) + .27;
    if (b.y < y) { b.y = y; v.y = Math.abs(v.y) > 2 ? Math.abs(v.y) * .45 : 0; const k = v.y ? .82 : Math.exp(-dt * (r > ROPE ? 6 : .55)); v.x *= k; v.z *= k; }
    if (!game.bonk && b.y < 9) for (const o of BLOCKS) if (Math.hypot(o.x, o.z) > 32 && Math.hypot(b.x - o.x, b.z - o.z) < o.r * .85) { game.bonk = true; v.x *= -.35; v.z *= -.35; poof(b.x, b.z, 5, 1.2); break; }
    if (game.t > 1.5 && game.hit === 'six' && !game.said) { game.said = 1; speak(cast[2], ['CRIKEY!', 'STREWTH!', 'BEEP. BOTHER.'][game.balls % 3]); }
    if (game.t > 4.1) { game.s = 'walk'; game.t = 0; game.said = 0; cherry.visible = false; if (game.balls % 3 === 0) game.order.reverse(); }
  }
  const moving = game.s === 'fly' || game.s === 'hit'; for (let i = streak.length - 1; i > 0; i--) streak[i].position.lerp(streak[i - 1].position, Math.min(1, dt * 42)); streak[0].position.copy(cherry.position); streak.forEach((m, i) => m.visible = i > 0 && moving && (game.s === 'fly' || game.vel.lengthSq() > 9)); cherry.rotation.x += moving ? dt * 14 : 0;
  { const u = cast.find(c => c.key === 'santa'); u.act.six = game.hit === 'six'; u.act.sig = live && game.hit !== 'pop' ? smooth(.5, .9, game.t) * (1 - smooth(3.1, 3.6, game.t)) : 0; }
  const joy = game.s === 'hit' && game.hit !== 'pop' ? Math.min(1, game.t * 3) * (1 - smooth(2.4, 3.2, game.t)) : 0; for (const { m, y, i } of roos) m.position.y = y + Math.abs(Math.sin(t * 6.5 + i * 1.3)) * 1.5 * joy;
}
function holdBall() { // before release the ball rides in the robot's claw
  if (game.s !== 'walk' && game.s !== 'run') return; cast[2].root.updateMatrixWorld(true); cast[2].claw.localToWorld(cherry.position.set(0, -.5, 0));
}
function watch(dt) { // television camera: high and side-on when there's room, behind the bowler on a phone
  const wide = smooth(.6, 1.35, camera.aspect), side = mix(.24, .75, wide), c = cast.find(c => c.key === who), b = cherry.position, e = cam.first ? 1 : 1 - Math.exp(-dt * 2.6);
  let dist = mix(43, 38, wide), p = mix(.36, .33, wide);
  if (c) { tmp.set(c.x, c.height * .52, c.z); dist = c.key === 'robot' ? 19 : 14.5; dist *= mix(1.3, 1, wide); p = .12; }
  else { tmp.copy(at22(mix(1, .5, wide), mix(0, -1.5, wide), 1.6)); if (game.s === 'hit') tmp.lerp(tmp2.set(b.x, Math.min(b.y, 12), b.z), .13 * smooth(0, .5, game.t) * (1 - smooth(3, 4, game.t))); }
  const yaw = Math.atan2(-ALONG.x * Math.cos(side) + ACROSS.x * Math.sin(side), -ALONG.z * Math.cos(side) + ACROSS.z * Math.sin(side));
  cam.at.lerp(tmp, e); cam.dist += (dist - cam.dist) * e; cam.yaw += turn(cam.yaw, yaw) * e; cam.first = false;
  const y = cam.yaw + cam.uy, q = clamp(p + cam.up, .02, 1.2), d = cam.dist * cam.zoom; camera.position.set(cam.at.x + Math.sin(y) * Math.cos(q) * d, cam.at.y + Math.sin(q) * d + .6, cam.at.z + Math.cos(y) * Math.cos(q) * d); camera.position.y = Math.max(camera.position.y, height(camera.position.x, camera.position.z) + .9); camera.lookAt(cam.at);
}
