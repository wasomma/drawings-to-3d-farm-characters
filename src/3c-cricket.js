// ---------- Cricket: a five-a-side match that never stops, on the village green ----------
// Pitch coordinates: u runs from the bowler's end to the batter's end, v runs across toward the camera side.
const PITCH = -.35, ALONG = V(Math.cos(PITCH), 0, Math.sin(PITCH)), ACROSS = V(Math.sin(PITCH), 0, -Math.cos(PITCH));
const at22 = (u, v, y = 0) => V(ALONG.x * u + ACROSS.x * v, y, ALONG.z * u + ACROSS.z * v);
const STUMPS = 8.5, ROPE = 23, AU = { green: '#1f7a4d', gold: '#ffcd2e' };
const ground22 = new THREE.Group(); scene.add(ground22);
const fans = []; // kangaroos who came to watch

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
  const put = (o, a, r, face = 0) => { const [x, z] = polar(a, r); o.position.set(x, height(x, z), z); o.rotation.y = -a - Math.PI / 2 + face; ground22.add(o); return o; };
  for (const e of [-1, 1]) { // stumps and bails
    const k = new Kit(); for (const i of [-1, 0, 1]) k.add(G.tube(.075, .085, 2.05, 9), '#f0c878', { p: [i * .3, 1, 0], line: '#8a5a24' });
    for (const s of [-1, 1]) k.add(G.tube(.04, .04, .28, 7), '#f0c878', { p: [s * .15, 2.08, 0], r: [0, 0, Math.PI / 2], line: '#8a5a24' });
    const m = k.mesh(); m.position.copy(at22(e * STUMPS, 0)); m.rotation.y = -PITCH + Math.PI / 2; ground22.add(m);
  }
  const rope = new Kit().add(new THREE.TorusGeometry(ROPE, .16, 8, 120).rotateX(Math.PI / 2), '#fffaf0', { p: [0, .14, 0], line: '#8a7f78' }); ground22.add(rope.mesh());
  for (const a of [PITCH, PITCH + Math.PI]) { const k = new Kit().add(G.box(6.4, 3.4, .25), '#fffdf6', { p: [0, 2.3, 0], line: '#8a7f78' }); for (const x of [-2.3, 0, 2.3]) k.add(G.box(.22, 4.2, .2), '#d9d2c4', { p: [x, 2, -.25] }); put(k.mesh(), a, 25.4); for (const s of [-.09, 0, .09]) { const [x, z] = polar(a + s, 25.4); BLOCKS.push({ x, z, r: 1.1 }); } }

  fans.push(...[[.62, 25.6, 1], [.74, 25.9, 0], [5.0, 25.6, 0]].map(([a, r, j], i) => { const m = put(rooFan(j), a, r); m.scale.setScalar(j ? 1.4 : 1.15); BLOCKS.push({ x: m.position.x, z: m.position.z, r: 1.3 }); return { m, y: m.position.y, i }; }));
  put(new Kit().add(G.box(1.7, .95, 1), '#3f7fd0', { p: [0, .5, 0] }).add(G.box(1.8, .28, 1.1), '#fffaf0', { p: [0, 1.1, 0], line: '#8a7f78' }).add(G.box(.7, .1, .16), '#3f7fd0', { p: [0, 1.29, 0] }).mesh(), .5, 25.4); // an esky
}

const score = { runs: 0, outs: 0, note: 'PLAY!' }, board = (() => { // the scoreboard, hand painted as ever
  const g = new THREE.Group(), k = new Kit().add(G.box(9, 5.2, .5), AU.green, { p: [0, 5, 0] }).add(G.box(9.6, .5, .9), AU.gold, { p: [0, 7.8, 0] }); for (const x of [-3.6, 3.6]) k.add(G.box(.45, 5, .45), '#a8714a', { p: [x, 1.4, -.1] });
  const s = sign(() => `RUNS ${score.runs}   OUT ${score.outs}\n${score.note}`, '#17573a', '#fff6e6', 8.2, 4.4, 56); s.position.set(0, 5, .28); g.add(k.mesh(), s); const a = 1.1; plant(g, a, 27.2, .35); POSTS.push({ ...at_(a, 27.2), r: 4, h: 8 }); ground22.add(g); for (const d of [-.13, -.05, .05, .13]) { const [x, z] = polar(a + d, 27.2); BLOCKS.push({ x, z, r: 1 }); } g.updateMatrixWorld(true); PERCH.push(g.localToWorld(V(-3, 8.1, 0)), g.localToWorld(V(2.6, 8.1, 0))); return s;
})();
const post22 = note => { if (note) score.note = note; board.userData.draw(); };

// ----- The match. Five play at a time: the robot bowls, the bird or Big shoes bats, and three field. Everyone takes turns. -----
const game = { s: 'walk', t: 0, balls: 0, tau: 9, tea: 0, vel: V(), from: V(), hit: '', bonk: false, order: [], field: [], plan: null };
const REACH = { bird: 2.6, shoes: 1.35 }, TOUCH = { bird: [.75, 1.35], shoes: [.4, 1.55] }, MARK = -16.8, FLY = [.6, .32];
const keyed = (K, x) => { let i = 1; while (i < K.length - 1 && x > K[i][0]) i++; const [a, p] = K[i - 1], [b, q] = K[i]; return mix(p, q, smooth(a, b, x)); };
const SWING = [[-1, 0], [-.45, -1.15], [-.2, -1.15], [0, .1], [.22, 2.1], [1, 2.2], [1.8, 0]];
const FACE = { bowl: Math.atan2(ALONG.x, ALONG.z), bat: Math.atan2(ACROSS.x, ACROSS.z) };
const FIELD = [[-3, -16.5], [11, -12.5], [-2.5, 15]]; // deep mid-wicket, square leg and cover
const eyeing = (u, v, tu, tv) => { const a = at22(u, v), b = at22(tu, tv); return Math.atan2(b.x - a.x, b.z - a.z); };
const squad = () => game.tea > 0 || !game.order.length ? [] : [cast[2], game.order[0], ...game.field];
const plays = c => squad().includes(c);
const away = c => !!(c.goal || c.free > 0 || c.eat || (who === c.key && held.size)); // off doing something you asked for, or eating
const post = c => { const i = game.field.indexOf(c); return i >= 0 ? [...FIELD[i], eyeing(...FIELD[i], 7, 0)] : c.key === 'robot' ? [MARK, -3, FACE.bowl] : [7.3, -REACH[c.key], FACE.bat]; };
function enlist(c) { Object.assign(c, { act: { bat: c.key === 'robot' ? null : 0, arm: 0, armW: 0, sig: 0 }, route: null, place: null, greet: null, wait: 0, ride: 0, inside: false }); c.cap.visible = true; if (c.bat) c.bat.visible = game.order[0] === c; }
function dismiss(c) { Object.assign(c, { act: null, route: null, wait: .4, inside: false }); c.cap.visible = false; if (c.bat) c.bat.visible = false; }
const spare = () => cast.filter(c => c !== cast[2] && !game.order.includes(c) && !game.field.includes(c) && !away(c) && who !== c.key && !c.ride).sort((a, b) => Math.hypot(a.x, a.z) + (a.rest || 0) - Math.hypot(b.x, b.z) - (b.rest || 0))[0];
function swapField(i) { const n = spare(), o = game.field[i]; if (!n) return; game.field[i] = n; o.rest = 60; dismiss(o); enlist(n); }
function newInnings() { Object.assign(game, { s: 'walk', t: 0, tea: 0, out: false, sad: 0, balls: 0, order: Math.random() < .5 ? [cast[0], cast[1]] : [cast[1], cast[0]], field: [] }); score.runs = score.outs = 0; post22('PLAY!'); for (let i = 0; i < 3; i++) game.field.push(spare()); squad().forEach(enlist); }
function stopPlay() { game.s = 'walk'; game.t = 0; game.plan = null; }
function stroll(c, dt, [u, v, yaw], pace = 1.7) { // walk to a spot on the pitch, then turn to face the right way
  const goal = at22(u, v), pu = c.x * ALONG.x + c.z * ALONG.z, far = Math.abs(u - pu); let dx = goal.x - c.x, dz = goal.z - c.z; const d = Math.hypot(dx, dz); let want = 0, face = yaw;
  if (d > .35) { if (far > 5 && c === game.order[0] && Math.abs(goal.x) + Math.abs(goal.z) < 40) { const l = at22(pu + Math.sign(u - pu) * 4, u > pu ? 6 : -1.5); dx = l.x - c.x; dz = l.z - c.z; } face = Math.atan2(dx, dz); want = c.speed * pace * clamp(d / 2, .3, 1) * (Math.abs(turn(c.yaw, face)) > 1.2 ? .25 : 1); }
  else { c.x += dx * Math.min(1, dt * 5); c.z += dz * Math.min(1, dt * 5); }
  c.v += (want - c.v) * Math.min(1, dt * 7); c.yaw += clamp(turn(c.yaw, face), -1.2, 1.2) * Math.min(1, dt * 4.5); c.x += Math.sin(c.yaw) * c.v * dt; c.z += Math.cos(c.yaw) * c.v * dt;
  stride(c, dt); return d <= .35 && Math.abs(turn(c.yaw, yaw)) < .12;
}
function stride(c, dt) { c.w += (clamp(c.v / 1.6, 0, 1) - c.w) * Math.min(1, dt * 7); c.ph += c.v * dt / (c.stride * mix(.45, 1, c.w)); }

function bounceBall(b, v, dt, far) { // one step of the ball; true if it touched the ground
  v.y -= 15 * dt; b.addScaledVector(v, dt); const y = height(b.x, b.z) + .27; if (b.y >= y) return false;
  b.y = y; v.y = Math.abs(v.y) > 2 ? Math.abs(v.y) * .45 : 0; const k = v.y ? .82 : Math.exp(-dt * (far ? 3 : .55)); v.x *= k; v.z *= k; return true;
}
const RUN = 5.6; // how fast a fielder sprints
function smack() {
  const roll = Math.random(), kind = roll < .3 ? 'six' : roll < .62 ? 'four' : roll < .8 ? 'pop' : 'drive', side = Math.random() < .68 ? -rnd2(.75, 2.3) : rnd2(.7, 1.9);
  const dir = ALONG.clone().multiplyScalar(-Math.cos(side)).addScaledVector(ACROSS, Math.sin(side)), [h, up] = { six: [rnd2(14, 17), rnd2(17, 20)], four: [rnd2(19, 23), rnd2(3, 5)], pop: [rnd2(7.5, 11), rnd2(12, 15)], drive: [rnd2(11, 15), rnd2(1, 2.5)] }[kind];
  game.vel.copy(dir).multiplyScalar(h).setY(up); Object.assign(game, { hit: kind, bonk: false, bounced: false, scored: '', plan: null }); hear('bat'); poof(cherry.position.x, cherry.position.z, 3, .7);
  // Who can get there? Follow the ball ahead of time and see which fielder meets it first.
  const b = cherry.position.clone(), v = game.vel.clone(); let hop = false;
  for (let t = 1 / 60; t < 6 && !game.plan; t += 1 / 60) {
    hop = bounceBall(b, v, 1 / 60) || hop; if (Math.hypot(b.x, b.z) > ROPE - .7) break;
    if (t > .35 && b.y < 5.4) for (const c of game.field) if (Math.hypot(b.x - c.x, b.z - c.z) - 1.1 < (t - .35) * RUN) { game.plan = { c, x: b.x, z: b.z, t, air: !hop }; break; }
  }
  if (!game.plan) { const c = [...game.field].sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z))[0], r = Math.min(1, 21 / Math.hypot(b.x, b.z)); game.plan = { c, x: b.x * r, z: b.z * r, t: 99 }; } // no chance, but have a go
}
const rnd2 = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)];
const hear = k => { if (!who || who === 'cricket' || plays(cast.find(c => c.key === who) || {})) noise(k); }; // the match is only loud when you are watching it
function sprint(c, x, z, dt) {
  const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), b = cherry.position; let v = 0;
  if (d > .25) { v = Math.min(RUN, d / Math.max(dt, .001)); const s = Math.min(d, v * dt); c.x += dx / d * s; c.z += dz / d * s; }
  const face = d > 1.2 ? Math.atan2(dx, dz) : Math.atan2(b.x - c.x, b.z - c.z); c.yaw += turn(c.yaw, face) * Math.min(1, dt * 11); c.v = v; stride(c, dt);
}
const mitt = (c, out) => out.set(c.x + Math.sin(c.yaw) * 1.2 + Math.cos(c.yaw) * .6, height(c.x, c.z) + c.height * .56, c.z + Math.cos(c.yaw) * 1.2 - Math.sin(c.yaw) * .6); // where a fielder holds the ball
function crowdGoes(wild) { hear('cheer'); game.joy = wild; for (const c of cast) if (!plays(c) && c.place?.kind === 'cricket' && c.wait > 0 && !c.tr) { c.tr = .001; if (Math.random() < .5) speak(c, any(['WOO!', 'GOOD ONE!', 'HOORAY!'])); } }
function play(dt, t) {
  const bowler = cast[2]; game.joy = Math.max(0, (game.joy || 0) - dt); for (const { m, y, i } of fans) m.position.y = y + Math.abs(Math.sin(t * 6.5 + i * 1.3)) * 1.7 * Math.min(1, game.joy);
  for (const c of cast) if (c.rest > 0) c.rest -= dt;
  if (game.tea > 0) { if ((game.tea -= dt) <= 0) { if (away(bowler) || cast.filter(c => !away(c)).length < 6) game.tea = 3; else newInnings(); } return; }
  // Someone wandered off or was called away: send for a replacement
  if (game.s !== 'walk' && squad().some(away)) stopPlay();
  if (game.s === 'walk' && game.out) { game.out = false; game.sad = 0; if (score.outs >= 3) return teaBreak(); nextBat(); swapField(Math.floor(Math.random() * 3)); } // the batter is out: next one in
  game.field.forEach((c, i) => { if (away(c) && !c.eat) swapField(i); }); if (away(game.order[0]) && !game.order[0].eat && !away(game.order[1])) nextBat();
  const bat = game.order[0], here = squad().filter(c => !away(c)); game.t += dt; game.tau += dt; for (const c of here) if (c.tr > 0 && (c.tr += dt / 2.1) >= 1) c.tr = 0;
  let arm = 0, armW = 0; const b = cherry.position, P = game.plan, since = game.s === 'fly' ? game.t : game.t + FLY[0] + FLY[1];
  const toPost = (c, pace) => { // come in from town along the paths, then take your place
    if (!c.inside) { if (Math.hypot(c.x, c.z) < 30) { c.inside = true; c.route = null; } else { const p = post(c), q = at22(p[0], p[1]); let a = Math.atan2(q.z, q.x); for (const s of [PITCH, PITCH + Math.PI, 1.1]) { const d = turn(s, a); if (Math.abs(d) < .3) a = s + (d < 0 ? -.36 : .36); } if (!c.route) routeTo(c, ...polar(a, 29)); if (travel(c, dt, 2.1)) c.inside = true; return false; } }
    return stroll(c, dt, post(c), pace);
  };
  if (game.s === 'walk' || game.s === 'run') for (const c of here) if (!(c === bowler && game.s === 'run')) c.ready = toPost(c, 2);
  if (game.s === 'walk') { cherry.visible = !away(bowler) && bowler.inside; if (here.length === 5 && here.every(c => c.ready) && game.t > .9) { game.s = 'run'; game.t = 0; } }
  else if (game.s === 'run') { // run-up, then the big windmill arm
    const T = 2.1, q = clamp(game.t / T, 0, 1), u0 = mix(MARK, -7.6, Math.pow(q, 1.55)), p = at22(u0, -3); bowler.v = Math.hypot(p.x - bowler.x, p.z - bowler.z) / Math.max(dt, .001); bowler.x = p.x; bowler.z = p.z; bowler.yaw = FACE.bowl; stride(bowler, dt);
    armW = smooth(.35, .6, q); arm = Math.pow(smooth(.45, 1.12, q), 1.1) * (Math.PI + 1.1);
    if (q >= 1) { game.s = 'fly'; game.t = 0; game.tau = -FLY[0] - FLY[1]; game.arm = arm; game.from.copy(b); streak.forEach(m => m.position.copy(b)); hear('robotbowl'); }
  } else {
    stroll(bat, dt, post(bat)); armW = 1 - smooth(.5, 1, since); arm = mix(game.arm, Math.PI * 2 - .1, smooth(0, .45, since)); if (since < 1.5) stroll(bowler, dt, [-5.8, -4, FACE.bowl], 1.2); else stroll(bowler, dt, game.s === 'throw' || game.s === 'held' ? [...post(bowler).slice(0, 2), Math.atan2(b.x - bowler.x, b.z - bowler.z)] : post(bowler), 2.3);
    for (const c of game.field) if (P && c === P.c && (game.s === 'hit' || game.s === 'held')) { if (game.t > .3 || game.s === 'held') sprint(c, game.s === 'held' ? c.x : P.x, game.s === 'held' ? c.z : P.z, dt); } else { const p = post(c); if (game.s === 'hit') p[2] = Math.atan2(b.x - c.x, b.z - c.z); stroll(c, dt, p, 2); }
  }
  if (bowler.act) { bowler.act.arm = arm; bowler.act.armW = armW; } if (bat.act) bat.act.bat = keyed(SWING, game.tau) + (game.s === 'walk' || game.s === 'run' ? Math.max(0, Math.sin(t * 5)) * -.14 : 0);
  if (game.s === 'fly') {
    const [cu, cy] = TOUCH[bat.key], pitchAt = at22(2.4, 0, .27), touch = at22(7.3 - cu, 0, cy);
    if (game.t < FLY[0]) { const q = game.t / FLY[0]; b.lerpVectors(game.from, pitchAt, q); b.y += q * (1 - q) * 3; }
    else { const q = Math.min(1, (game.t - FLY[0]) / FLY[1]); if (!game.puff) { poof(pitchAt.x, pitchAt.z, 2, .5); game.puff = 1; } b.lerpVectors(pitchAt, touch, q); b.y += q * (1 - q) * 1.6; if (q >= 1) { game.s = 'hit'; game.t = 0; game.puff = 0; game.balls++; smack(); } }
  } else if (game.s === 'hit') {
    const v = game.vel, r = Math.hypot(b.x, b.z); if (bounceBall(b, v, dt, r > ROPE)) game.bounced = true;
    if (!game.scored && r > ROPE) { // over the rope: six on the full, four along the ground
      game.scored = game.bounced ? 'four' : 'six'; score.runs += game.bounced ? 4 : 6; post22(game.bounced ? 'FOUR!' : 'SIX!'); speak(bat, any(game.bounced ? ['FOUR!', 'FOUR!', 'TOO EASY!'] : ['SIX!', 'SIX!', 'SEE YA!'])); crowdGoes(2.6); game.end = game.t + 2.6; if (!game.bounced) setTimeout(() => speak(bowler, any(['CRIKEY!', 'STREWTH!', 'BEEP. BOTHER.'])), 900);
    }
    if (game.scored && !game.bonk && b.y < 11) for (const o of BLOCKS) if (o.r > .6 && Math.hypot(o.x, o.z) > 32 && Math.hypot(b.x - o.x, b.z - o.z) < o.r * .9) { game.bonk = true; v.x *= -.35; v.z *= -.35; poof(b.x, b.z, 5, 1.2); break; }
    if (!game.scored && P.t < 99 && ((Math.hypot(b.x - P.c.x, b.z - P.c.z) < 1.9 && b.y < 5.6 && game.t > P.t - .12) || game.t > P.t + .12)) { // got it
      game.s = 'held'; game.t = 0; const out = P.air && !game.bounced; game.out = out; hear('catch'); P.c.tr = out ? .001 : 0;
      if (out) { score.outs++; post22('CAUGHT!'); speak(P.c, any(['CAUGHT IT!', 'GOTCHA!', 'HOWZAT!'])); crowdGoes(2); } else { post22('NO RUN'); speak(P.c, any(['GOT IT!', 'MINE!', 'STOPPED IT!'])); }
    } else if (game.scored ? game.t > game.end : game.t > 8) { stopPlay(); }
  } else if (game.s === 'held') {
    mitt(P.c, tmp); b.lerp(tmp, Math.min(1, dt * 16)); if (game.out && game.t > .8 && !game.sad) { game.sad = 1; speak(bat, any(['OH, NUTS!', 'FAIR ENOUGH!', 'NOT AGAIN!'])); }
    if (game.t > (game.out ? 2.1 : .9)) { game.s = 'throw'; game.t = 0; game.sad = 0; game.from.copy(b); }
  } else if (game.s === 'throw') { // back to the robot
    const T = clamp(game.from.distanceTo(bowler.root.position) / 17, .7, 1.6), q = Math.min(1, game.t / T); bowler.claw.localToWorld(tmp.set(0, -.5, 0)); b.lerpVectors(game.from, tmp, q); b.y += q * (1 - q) * 11;
    if (q >= 1) stopPlay();
  }
  const moving = game.s === 'fly' || game.s === 'hit' || game.s === 'throw'; for (let i = streak.length - 1; i > 0; i--) streak[i].position.lerp(streak[i - 1].position, Math.min(1, dt * 42)); streak[0].position.copy(b); streak.forEach((m, i) => m.visible = i > 0 && moving && (game.s !== 'hit' || game.vel.lengthSq() > 9)); cherry.rotation.x += moving ? dt * 14 : 0;
}
function nextBat() { dismiss(game.order[0]); game.order.reverse(); enlist(game.order[0]); }
function teaBreak() { squad().forEach(c => { dismiss(c); c.rest = 25; }); game.tea = 32; game.field = []; cherry.visible = false; streak.forEach(m => m.visible = false); post22('TEA BREAK'); }
function holdBall() { // before release the ball rides in the robot's claw
  if (game.tea > 0 || (game.s !== 'walk' && game.s !== 'run')) return; cast[2].root.updateMatrixWorld(true); cast[2].claw.localToWorld(cherry.position.set(0, -.5, 0));
}
function watch(dt) { // television camera: high and side-on when there's room, behind the bowler on a phone
  shade(38); const wide = smooth(.6, 1.35, camera.aspect), side = mix(.24, .75, wide), c = cast.find(c => c.key === who), b = cherry.position, e = cam.first ? 1 : 1 - Math.exp(-dt * 2.6);
  let dist = mix(64, 38, wide), p = mix(.52, .33, wide);
  if (c) { tmp.set(c.x, c.height * .52, c.z); dist = c.key === 'robot' ? 19 : 14.5; dist *= mix(1.3, 1, wide); p = .12; }
  else { tmp.copy(at22(mix(1, .5, wide), mix(0, -1.5, wide), 1.6)); if (game.s === 'hit') tmp.lerp(tmp2.set(b.x, Math.min(b.y, 12), b.z), .13 * smooth(0, .5, game.t) * (1 - smooth(3, 4, game.t))); }
  let yaw = Math.atan2(-ALONG.x * Math.cos(side) + ACROSS.x * Math.sin(side), -ALONG.z * Math.cos(side) + ACROSS.z * Math.sin(side));
  if (game.field.includes(c)) yaw = Math.atan2(-c.x, -c.z) + .7; // fielders from the front
  cam.at.lerp(tmp, e); cam.dist += (dist - cam.dist) * e; cam.yaw += turn(cam.yaw, yaw) * e; cam.first = false;
  const y = cam.yaw + cam.uy, q = clamp(p + cam.up, .02, 1.2), d = cam.dist * cam.zoom; camera.position.set(cam.at.x + Math.sin(y) * Math.cos(q) * d, cam.at.y + Math.sin(q) * d + .6, cam.at.z + Math.cos(y) * Math.cos(q) * d); camera.position.y = Math.max(camera.position.y, height(camera.position.x, camera.position.z) + .9); camera.lookAt(cam.at);
}
