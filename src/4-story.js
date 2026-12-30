// ---------- Life in town, camera and controls ----------
const $ = id => document.getElementById(id), stage = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; stage.prepend(renderer.domElement);
const cv = renderer.domElement, camera = new THREE.PerspectiveCamera(41, 1, .5, 800);
let W = 1, H = 1, ratio = Math.min(devicePixelRatio || 1, 2);
function fit() { W = stage.clientWidth || 1; H = stage.clientHeight || 1; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); }
const seen = new ResizeObserver(fit); seen.observe(stage); fit();

const cast = [makeBird(), makeShoes(), makeRobot(), makeHeart(), makeTeeth(), makeWings(), makeSanta(), makeMuscles(), makeSleepy(), makeTroll(), makeSkater(), makeOneEye(), makeNoodles(), makeWheels()];
const tmp = V(), tmp2 = V();

// The street map: junctions joined by paths, and places worth visiting
const NODES = [], link = (i, j) => { const d = Math.hypot(NODES[i].x - NODES[j].x, NODES[i].z - NODES[j].z); NODES[i].to.push([j, d]); NODES[j].to.push([i, d]); }, node = (a, r) => NODES.push({ ...at_(a, r), to: [] }) - 1;
for (let i = 0; i < 24; i++) { node(i * STEP, RING); if (i) link(i, i - 1); } link(0, 23);
for (let i = 0; i < 48; i++) { node(i * STEP / 2, LOOP); if (i) link(24 + i, 23 + i); } link(24, 71);
for (const a of LANES) { const i = Math.round(a / STEP), m = node(a, (RING + LOOP) / 2); link(i, m); link(m, 24 + i * 2); }
const spur = (a, r, from = RING) => { const n = node(a, r), k = from === RING ? 24 : 48, q = ((a / (6.28318 / k)) % k + k) % k, o = from === RING ? 0 : 24; link(n, o + Math.floor(q) % k); link(n, o + Math.ceil(q) % k); return n; };
const PLACES = [], place = (kind, node, x, z, fx, fz, weight, name) => PLACES.push({ kind, node, x, z, yaw: Math.atan2(fx - x, fz - z), weight, name });
SHOPS.forEach((a, i) => { const n = spur(a, 35.5), s = -3.2 / 45, [x, z] = polar(a + s, 36), [fx, fz] = polar(a + s, 45); place(i === 2 ? 'milkbar' : 'shop', n, x, z, fx, fz, i === 2 ? 1.2 : 1, i); });
INNER.forEach(a => { const n = spur(a, 37.4), [x, z] = polar(a, 38.2), [fx, fz] = polar(a, 46); place('home', n, x, z, fx, fz, .55); });
// The counters, and the tables outside the pub
const ask = c => ({ orange: 'ORANGE JUICE, PLEASE!', melon: 'WATERMELON JUICE!', apple: 'APPLE JUICE, PLEASE!', grape: 'GRAPE JUICE, PLEASE!', shake: 'A MILKSHAKE, PLEASE!' })[c.sip] || any(['A GAYTIME, PLEASE!', 'YUM, GAYTIME!']), MENU = { gaytimes: [null], milkbar: ['shake'], pub: ['orange', 'melon', 'apple', 'grape'] };
{ const n = spur(PUB, 33.4), m = spur(ICES, 33.4), at = (kind, node, a, r, fa, fr, w) => place(kind, node, ...polar(a, r), ...polar(fa, fr), w); at('pub', n, 5.15, 35.9, 5.17, 45, 1.2); at('pub', n, 5.285, 34.4, 5.325, 37.4, 1.2); at('pub', m, 5.41, 34.9, 5.425, 38.2, 1.2); at('gaytimes', m, 5.53, 35.8, 5.55, 45, 1.3); at('gaytimes', m, 5.625, 35.8, 5.6, 45, 1.3); }
OUTER.forEach(a => { const n = spur(a, 71.4, LOOP), [x, z] = polar(a, 72.2), [fx, fz] = polar(a, 80); place('home', n, x, z, fx, fz, .5); });
for (const a of [1.4, 1.9, 2.45, 4.7, 5.2, 5.6]) { const n = spur(a, 28.4), [x, z] = polar(a, 27); place('cricket', n, x, z, 0, 0, 1); }
{ const n = spur(2.62, 38), at = (x, z, fx, fz, kind, w) => { const p = inYard(x, z), f = inYard(fx, fz); place(kind, n, p.x, p.z, f.x, f.z, w); }; at(-6.5, -.5, -6.5, -6.5, 'play', 1.1); at(2.6, 0, 6, -6, 'play', 1); at(-3.2, 8.2, -7.5, 4.5, 'play', 1); at(6, 11, 9, 6, 'play', .8); { const p = inYard(1.5, 10.2); place('ride', n, p.x, p.z, WHIRL.x, WHIRL.z, 1.8); } }
for (const a of [3.42, 3.53, 3.64]) { const n = spur(a, 37), [x, z] = polar(a, 39.2); place('pond', n, x, z, POND.x, POND.z, .9); }
{ // up the track, through the gate and into the yard
  const n = spur(FARM.a, 73, LOOP), P = inFarm(0, 1), m = node(FARM.a, 85); link(n, m); const at = (u, v, fu, fv, says) => { const p = inFarm(u, v), f = inFarm(fu, fv); place('farm', m, p.x, p.z, f.x, f.z, 1.7); PLACES.at(-1).says = says; };
  at(-6.4, 6.5, -20, 6, ['MOO TO YOU!', 'HELLO, COWS!', 'WHAT A BIG COW!']); at(-6.4, -1, -20, -3, ['MOO TO YOU!', 'HELLO, COWS!']); at(6.4, 9, 18, 8, ['OINK OINK!', 'SO MUDDY!', 'HELLO, PIGS!']); at(6.4, 3.6, 18, 5, ['HELLO, PIGGIES!', 'OINK OINK!']); at(7.6, -4.8, 18, -6, ['HELLO, HENS!', 'ANY EGGS?']); at(-.6, -6, -.6, -18, ['WHAT A BIG BARN!', 'I LOVE THE FARM!']);
}
const openWay = (x0, z0, x1, z1, pad = 1.2) => BLOCKS.every(b => { const ux = x1 - x0, uz = z1 - z0, L = ux * ux + uz * uz + .001, q = clamp(((b.x - x0) * ux + (b.z - z0) * uz) / L, 0, 1); return Math.hypot(x0 + ux * q - b.x, z0 + uz * q - b.z) > b.r + pad || Math.hypot(b.x - x0, b.z - z0) < b.r + pad + .5; });
const handy = (x, z) => { const l = NODES.map((n, i) => [Math.hypot(n.x - x, n.z - z), i]).sort((a, b) => a[0] - b[0]); return (l.slice(0, 14).find(([, i]) => openWay(x, z, NODES[i].x, NODES[i].z)) || l[0])[1]; };
function wayTo(a, b) { // shortest way along the streets
  const D = NODES.map(() => 1e9), from = [], open = new Set([a]); D[a] = 0;
  while (open.size) { let i = -1; for (const j of open) if (i < 0 || D[j] < D[i]) i = j; open.delete(i); if (i === b) break; for (const [j, d] of NODES[i].to) if (D[i] + d < D[j]) { D[j] = D[i] + d; from[j] = i; open.add(j); } }
  const p = [b]; while (p[0] !== a && from[p[0]] !== undefined) p.unshift(from[p[0]]); return p.map(i => NODES[i]);
}
function routeTo(c, x, z, end) { // straight there if it is close and clear, otherwise by the streets
  const d = Math.hypot(x - c.x, z - c.z), crosses = Math.min(Math.hypot(c.x, c.z), Math.hypot(x, z)) > 28 && !openWay(c.x, c.z, x, z);
  if (d < 14 && !crosses || (Math.hypot(c.x, c.z) < 34 && Math.hypot(x, z) < 34 && d < 40)) c.route = [{ x, z }];
  else { c.route = wayTo(handy(c.x, c.z), end ?? handy(x, z)).map(n => ({ x: n.x, z: n.z, side: 1 })); c.route.push({ x, z }); while (c.route.length > 2 && Math.hypot(c.route[1].x - c.x, c.route[1].z - c.z) < Math.hypot(c.route[1].x - c.route[0].x, c.route[1].z - c.route[0].z)) c.route.shift(); }
  c.stuck = 0; c.last = { x: c.x, z: c.z, t: 0 };
}
cast.forEach((c, i) => {
  const n = NODES[[2, 5, 8, 0, 14, 11, 23, 17, 20, 9, 1, 3, 13, 22][i]]; Object.assign(c, { x: n.x + (i % 3 - 1), z: n.z + (i % 2 - .5), yaw: i * 2.1, v: 0, ph: i * .3, tr: 0, goal: false, free: 0, w: 0, foot: 0, eat: 0, bites: 0, wait: i * .5, chat: 6 + i * 2, side: 0 }); scene.add(c.root);
});
let who = null, paused = matchMedia('(prefers-reduced-motion: reduce)').matches, sound = true;
const held = new Set();

// Dust when the heavy ones put a foot down
const dust = [...Array(16)].map(() => { const m = new Kit().add(G.ball(.4, 10, 7), '#fbeed2', { s: [1, .7, 1], line: '#c9a873' }).mesh({ shadow: false }); m.visible = false; scene.add(m); return { m, t: 1, vx: 0, vz: 0 }; });
let dn = 0; const poof = (x, z, n, s) => { for (let i = 0; i < n; i++) { const d = dust[dn++ % dust.length], a = Math.random() * 6.28; d.t = 0; d.s = s * (.7 + Math.random() * .6); d.vx = Math.cos(a) * 1.8; d.vz = Math.sin(a) * 1.8; d.m.position.set(x + d.vx * .4, height(x, z) + .15, z + d.vz * .4); d.m.visible = true; } };

// The crayon X that marks where you tapped
const mark = new Kit().add(G.box(1.5, .12, .28), INK.orangeDeep, { r: [0, .785, 0] }).add(G.box(1.5, .12, .28), INK.orangeDeep, { r: [0, -.785, 0] }).mesh({ shadow: false }); mark.visible = false; scene.add(mark);

const chatty = c => !plays(c) && !c.goal && !c.eat && !c.tr && !c.ride && !c.greet && c.free <= 0 && !(who === c.key && held.size);
const HELLO = ["G'DAY!", 'HELLO!', 'HIYA!', 'HOW YA GOING?', 'LOVELY DAY!', "G'DAY, MATE!"], REPLY = ['NOT BAD!', 'HELLO, YOU!', "G'DAY!", 'GOOD, THANKS!', 'SEE YOU ROUND!', 'HOORAY!'];
const OWN = { bird: 'HONK! HELLO!', robot: 'BEEP. HELLO.', sleepy: 'YAWN... HI.', santa: "HO HO, G'DAY!", troll: 'HEE HEE, HI!', noodles: 'HOT DAY, EH?', shoes: 'OH! HELLO.', skater: 'HEY, DUDE!', oneeye: 'I SEE YOU!', wheels: 'BEEP BEEP!', teeth: 'SMILE!' };
function meet() { // two friends on the same bit of path stop for a word
  for (let i = 0; i < cast.length; i++) for (let j = i + 1; j < cast.length; j++) {
    const a = cast[i], b = cast[j], d = Math.hypot(a.x - b.x, a.z - b.z); if (d > 8.5 || d < 2.5 || a.chat > 0 || b.chat > 0 || !chatty(a) || !chatty(b)) continue;
    const swap = Math.random() < .5, [p, q] = swap ? [a, b] : [b, a]; p.greet = { o: q, t: 0, first: true, show: Math.random() < .3 }; q.greet = { o: p, t: 0, first: false, show: Math.random() < .3 }; a.chat = 16 + Math.random() * 14; b.chat = 16 + Math.random() * 14; hail.n++;
  }
}
const hail = { n: 0 };
function gossip(c, dt) { // say hello, bow, hear the answer, and now and then show off
  const g = c.greet, t0 = g.t; g.t += dt; const at = g.first ? .5 : 1.7, on = x => t0 < x && g.t >= x;
  if (on(at)) { speak(c, OWN[c.key] && Math.random() < .5 ? OWN[c.key] : any(g.first ? HELLO : REPLY)); if (camera.position.distanceTo(c.root.position) < 45) noise('hello', c); }
  if (g.show && on(at + 1.1) && !c.tr) c.tr = .001; const q = clamp((g.t - at) / .9, 0, 1); c.bow = Math.sin(q * Math.PI);
  if (g.t > 4 && !c.tr) { c.greet = null; c.bow = 0; }
}
function travel(c, dt, pace = 1) { // follow the route; true on arrival
  const p = c.route?.[0]; if (!p) return true; const n = c.route.length; let x = p.x, z = p.z;
  if (p.side) { const q = c.route[1] || p, dx = q.x - c.x, dz = q.z - c.z, L = Math.hypot(dx, dz) || 1; x += dz / L * 1.5; z -= dx / L * 1.5; } // keep left, so there is room to pass
  const d = Math.hypot(x - c.x, z - c.z); if (d < (n > 1 ? 2.6 : .7)) { c.route.shift(); if (n === 1) { c.route = null; return true; } }
  const L = c.last; if ((L.t += dt) > 2.5) { if (Math.hypot(c.x - L.x, c.z - L.z) < .8) { c.stuck++; if (c.route?.length > 1) c.route.shift(); else if (c.stuck > 2) { c.route = null; return true; } } Object.assign(L, { x: c.x, z: c.z, t: 0 }); }
  move(c, dt, Math.atan2(x - c.x, z - c.z), c.speed * pace * (n === 1 ? clamp(d / 2.5, .35, 1) : 1), n === 1 ? d : 99); return false;
}
function move(c, dt, face, want, near = 99) { // steer round things, keep out of each other's way, and take a step
  if (c.tr > 0 && c.key !== 'bird' && c.key !== 'skater') want *= .15;
  for (const b of BLOCKS) { // lean around things instead of bumping into them
    const dx = b.x - c.x, dz = b.z - c.z, d = Math.hypot(dx, dz) || 1, R = b.r + c.radius * .6; if (d > R + 3.5 || !want) continue;
    const off = turn(Math.atan2(dx, dz), face); if (near > d - b.r && Math.abs(off) < 1.5) face += (off >= 0 ? 1 : -1) * (1.5 - Math.abs(off)) * clamp(1 - (d - R) / 3.5, 0, 1);
    if (d < R - .3) { c.x -= dx / d * (R - .3 - d); c.z -= dz / d * (R - .3 - d); }
  }
  for (const o of cast) if (o !== c && !o.ride) { const dx = c.x - o.x, dz = c.z - o.z, d = Math.hypot(dx, dz) || 1, R = (c.radius + o.radius) * .8; if (d < R) { const k = (R - d) * .5 * Math.min(1, dt * 8); c.x += dx / d * k; c.z += dz / d * k; if (want) face += .5 * (1 - d / R); } }
  c.v += (want - c.v) * Math.min(1, dt * 4); if (c.v < .02) c.v = 0;
  c.yaw += clamp(turn(c.yaw, face), -1, 1) * Math.min(1, dt * 3.2);
  c.x += Math.sin(c.yaw) * c.v * dt; c.z += Math.cos(c.yaw) * c.v * dt;
  const r = Math.hypot(c.x, c.z); if (r > 98) { c.x *= 98 / r; c.z *= 98 / r; }
  c.w += (clamp(c.v / 1.6, 0, 1) - c.w) * Math.min(1, dt * 6);
  c.ph += c.v * dt / (c.stride * mix(.45, 1, c.w));
  if (c.stomp) { const f = Math.floor(c.ph * 2 + .02); if (f !== c.foot) { c.foot = f; if (c.w > .5) { const s = (f % 2 ? -1 : 1) * 1.1; poof(c.x + Math.cos(c.yaw) * s + Math.sin(c.yaw) * 1.4, c.z - Math.sin(c.yaw) * s + Math.cos(c.yaw) * 1.4, 2, c.stomp * .8); } } }
}
function choose(c) { // where to next?
  const taken = p => cast.some(o => o !== c && o.place === p), l = PLACES.filter(p => p !== c.place && !taken(p) && (p.kind !== 'ride' || !cast.some(o => o.ride)) && (!MENU[p.kind] || !(c.full > 0)));
  const w = p => p.weight / (1 + Math.hypot(p.x - c.x, p.z - c.z) / 70); let q = Math.random() * l.reduce((s, p) => s + w(p), 0); c.place = l.find(p => (q -= w(p)) <= 0) || l[0]; routeTo(c, c.place.x, c.place.z, c.place.node); c.there = false;
}
const ASIDE = { shop: ['OOH, SHINY!', 'JUST LOOKING!', 'HOW MUCH?'], home: ['HOME SWEET HOME!', 'ANYONE IN?', 'KNOCK KNOCK!'], play: ['MY TURN!', 'WHEE!', 'AGAIN!'], pond: ['QUACK!', 'HELLO, DUCKS!'], cricket: ['GO ON!', 'GOOD BOWLING!'], ride: ['WHEEEE!'] };
function walk(c, dt) {
  feed(c, dt); const mine = who === c.key, key = k => held.has(k) ? 1 : 0, fwd = key('up') - key('down') * .5, spin_ = key('left') - key('right'), steer = mine && (fwd || spin_); c.chat -= dt; c.full = (c.full || 0) - dt; c.bow = c.greet ? c.bow : 0;
  if (c.tr > 0) { c.tr += dt / 2.1; if (c.tr >= 1) c.tr = 0; }
  if (c.eat && (c.goal || steer)) c.eat = Math.max(c.eat, EAT.end - .8); // called away mid-bite
  if (steer || c.goal) { c.greet = null; if (c.ride) hopOff(c); }
  if (steer) { c.goal = false; c.route = c.place = null; c.free = 4; c.wait = 0; move(c, dt, c.yaw + spin_ * 1.2, Math.max(0, fwd) * c.speed * 2 + (spin_ && !fwd ? .9 : 0)); }
  else if (c.goal) { if (travel(c, dt, 1.9)) { c.goal = false; c.free = 5; trick(c); mark.visible = false; } }
  else if (c.eat) move(c, dt, c.eatYaw, 0);
  else if (c.ride) { // round and round
    c.ride -= dt; const a = WHIRL.a + c.seat, r = 1.9; c.x = WHIRL.x + Math.cos(a) * r; c.z = WHIRL.z - Math.sin(a) * r; c.yaw = Math.PI / 2 + a; c.v = 0; c.w *= 1 - Math.min(1, dt * 6); c.up = .6; WHIRL.v = mix(WHIRL.v, 1.9, Math.min(1, dt)); if (c.ride <= 0) hopOff(c);
  }
  else if (c.greet) { move(c, dt, Math.atan2(c.greet.o.x - c.x, c.greet.o.z - c.z), 0); gossip(c, dt); }
  else if (c.free > 0) { c.free -= dt; move(c, dt, c.yaw, 0); if (c.free <= 0) c.wait = .5; }
  else if (c.wait > 0) { // at the place, having a look
    const p = c.there && c.place, was = c.wait; c.wait -= dt; move(c, dt, p ? p.yaw + (c.about && c.wait < 2.6 ? Math.PI * .8 : 0) : c.yaw, 0); const on = x => was > x && c.wait <= x;
    if (p && on(c.pause * .7)) { if (Math.random() < .4) speak(c, any(p.says || ASIDE[p.kind] || HELLO)); if (Math.random() < (p.kind === 'play' ? .8 : .3)) c.tr = .001; }
  } else if (!c.route && !c.there) choose(c);
  else if (c.there) { c.there = false; choose(c); }
  else if (travel(c, dt)) {
    const p = c.place; c.there = true; c.about = p.kind === 'shop' || p.kind === 'home'; c.pause = c.wait = { cricket: 14, pond: 7, play: 8, farm: 9 }[p.kind] || 5; c.wait = c.pause *= .75 + Math.random() * .6;
    if (MENU[p.kind]) { serve(c, any(MENU[p.kind])); c.eat = .001; c.bites = 0; c.eatYaw = p.yaw + Math.PI * .85; c.full = 70; c.wait = .6; speak(c, ask(c)); }
    if (p.kind === 'ride') { c.seat = Math.random() * 6.28; c.ride = 9; { const a = WHIRL.a + c.seat; leap(c, WHIRL.x + Math.cos(a) * 1.9, WHIRL.z - Math.sin(a) * 1.9); } speak(c, 'WHEEEE!'); }
  }
  if (c.key === 'shoes' && c.was > 0 && c.was < .8 && c.tr >= .8) poof(c.x, c.z, 7, 1.4); c.was = c.tr;
}
const leap = (c, x, z) => { c.slide = { x: c.x - x, z: c.z - z, t: 0 }; c.x = x; c.z = z; }; // a jump from where they were to where they are
function hopOff(c) { const p = inYard(1.5, 10.2); c.ride = 0; leap(c, p.x, p.z); c.up = 0; c.wait = 1; c.there = true; poof(c.x, c.z, 4, .8); }

// Browsers stay silent until someone touches the page, so the band strikes up on the first tap or key
let band = null, music = true, playing = false;
function wake() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); band = new Band(ac); } if (!paused && !document.hidden) ac.resume(); }
const showMusic = () => $('music').setAttribute('aria-pressed', String(playing));
function strikeUp(on) { try { wake(); music = playing = on; band.out.gain.setTargetAtTime(on ? .85 : 0, ac.currentTime, .08); if (on) band.tick(); } catch { playing = false; } showMusic(); }
for (const k of ['pointerup', 'keydown']) addEventListener(k, e => { if (music && !playing && !paused && !e.target.closest?.('#music')) strikeUp(true); }, true);
$('music').onclick = () => { if (paused) { paused = false; showPause(); } strikeUp(!playing); };
setInterval(() => { if (playing && ac.state === 'running') band.tick(); }, 120);
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : wake(); });

// Little noises, made on the spot
const note = (type, f0, f1, at, len, vol) => { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .05); };
function noise(k, c) {
  if (!sound || (!ac && !navigator.userActivation?.hasBeenActive)) return; try {
    wake();
    if (k === 'bird') { note('sawtooth', 330, 240, .1, .28, .09); note('sawtooth', 360, 230, .55, .4, .09); note('square', 165, 120, .55, .4, .04); }
    if (k === 'shoes') { note('sine', 140, 620, .45, .35, .2); note('triangle', 160, 50, 1.65, .3, .35); }
    if (k === 'bat') { note('triangle', 1150, 420, 0, .09, .5); note('square', 700, 260, 0, .04, .12); }
    if (k === 'robotbowl') { note('square', 392, 392, 0, .08, .035); note('square', 784, 784, .09, .12, .035); }
    if (k === 'catch') { note('triangle', 240, 90, 0, .1, .4); note('sine', 660, 990, .12, .2, .1); }
    if (k === 'hello') { const f = 180 + (c.key.charCodeAt(0) * 37 + c.key.length * 61) % 260; note('triangle', f, f * 1.35, 0, .14, .09); note('triangle', f * 1.35, f * .9, .17, .2, .09); }
    if (k === 'magpie') { let t = 0; for (let i = 0; i < 9; i++) { const f = [980, 1320, 1100, 1560, 900, 1240, 1480, 1050, 1180][i] * (.92 + Math.random() * .16), l = .07 + Math.random() * .09; note('sine', f, f * (i % 2 ? .78 : 1.28), t, l + .05, .05); note('triangle', f * .5, f * .62, t, l + .04, .03); t += l; } }
    if (k === 'cockatoo') for (const [at, l] of [[0, .32], [.42, .42]]) { note('sawtooth', 1250, 760, at, l, .03); note('square', 1420, 900, at + .02, l * .8, .012); }
    if (k === 'lorikeet') for (let i = 0; i < 6; i++) note('sine', 2300 + Math.random() * 500, 3200, i * .1 + Math.random() * .03, .07, .035);
    if (k === 'kookaburra') { let t = 0; for (let i = 0; i < 16; i++) { const up = i < 5, f = up ? 330 + i * 38 : i < 12 ? 720 + (i % 2) * 130 : 640 - (i - 12) * 80, l = up ? .15 - i * .012 : i < 12 ? .1 : .15; note('triangle', f, f * (up ? 1.45 : .72), t, l + .03, .15); note('sawtooth', f, f * (up ? 1.4 : .75), t, l, .022); t += l + .045; } }
    if (k === 'quokka') { note('sine', 900, 1350, 0, .09, .07); note('sine', 1150, 1500, .13, .11, .06); }
    if (k === 'moo') { note('sawtooth', 128, 172, 0, .45, .05); note('sawtooth', 170, 108, .4, .8, .05); note('triangle', 128, 172, 0, .45, .14); note('triangle', 170, 108, .4, .8, .14); }
    if (k === 'oink') for (const at of [0, .2]) { note('sawtooth', 210, 390, at, .09, .06); note('square', 330, 170, at + .07, .09, .03); }
    if (k === 'cluck') for (const [at, f] of [[0, 620], [.16, 640], [.32, 980]]) note('triangle', f, f * .7, at, .09, .12);
    if (k === 'sip') { note('sine', 420, 980, 0, .28, .08); note('triangle', 300, 760, .05, .22, .05); }
    if (k === 'cheer') { const t = ac.currentTime + .25, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = band.hiss; s.loop = true; f.type = 'bandpass'; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1300, t + .5); f.Q.value = .8; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.11, t + .35); g.gain.exponentialRampToValueAtTime(.0005, t + 1.9); s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + 2); }
    if (k === 'crunch') for (let i = 0; i < 5; i++) { const t = ac.currentTime + i * .045 + Math.random() * .02, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = band.hiss; f.type = 'bandpass'; f.frequency.value = 1400 + Math.random() * 1800; f.Q.value = 1.2; g.gain.setValueAtTime(.22 - i * .035, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + .06); }
    if (k === 'heart') { note('triangle', 196, 175, 0, .3, .22); note('triangle', 175, 262, .36, .5, .22); note('sine', 98, 131, .36, .5, .12); }
    if (k === 'teeth') for (const at of [.12, .62, 1.12, 1.62]) { note('square', 1500, 500, at, .05, .1); note('triangle', 260, 90, at, .1, .3); }
    if (k === 'wings') for (let i = 0; i < 8; i++) { const t = ac.currentTime + .15 + i * .2, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = band.hiss; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(220, t + .16); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.2, t + .04); g.gain.exponentialRampToValueAtTime(.001, t + .17); s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + .2); }
    if (k === 'santa') for (const at of [.1, .62, 1.14]) { note('triangle', 208, 150, at, .34, .32); note('sine', 104, 75, at, .34, .2); }
    if (k === 'muscles') { note('sawtooth', 95, 150, .1, .5, .07); note('sawtooth', 110, 190, .8, .6, .08); }
    if (k === 'sleepy') { note('sawtooth', 70, 95, 0, .55, .06); note('sine', 700, 1250, .6, .1, .1); note('sine', 500, 1400, .75, .2, .12); }
    if (k === 'troll') for (const [f, at, l] of [[392, .5, .12], [392, .65, .12], [523, .8, .7], [659, .8, .7], [784, .8, .7]]) note('square', f, f, at, l, .035);
    if (k === 'skater') { note('triangle', 420, 90, .35, .08, .3); note('sawtooth', 200, 620, .42, .5, .03); note('triangle', 300, 70, 1.35, .12, .4); }
    if (k === 'oneeye') { note('sine', 880, 660, .1, .2, .12); note('sine', 520, 1300, 1, .28, .16); }
    if (k === 'noodles') { note('sine', 300, 1500, .15, 1.1, .1); note('sine', 330, 1650, .2, 1.05, .06); note('sine', 1500, 300, 1.35, .1, .14); }
    if (k === 'wheels') { note('triangle', 330, 1050, 0, .9, .16); note('triangle', 1050, 420, .9, .8, .14); }
    if (k === 'robot') [523, 784, 392, 659, 988, 523].forEach((f, i) => note('square', f, f, i * .17, .13, .045));
  } catch { }
}
// Speech bubbles: a few at once, because greetings come in pairs
const talks = [0, 1, 2, 3].map(() => { const b = document.createElement('p'); b.className = 'say'; b.hidden = true; $('stage').insertBefore(b, document.querySelector('footer')); return { b, c: null, t: 0 }; });
const speak = (c, text) => { const q = talks.find(q => q.c === c) || talks.find(q => !q.c) || talks.reduce((a, b) => a.t < b.t ? a : b); q.c = c; q.t = 2.1; q.b.textContent = text; q.b.dataset.k = c.key; };
function bubbles(go) {
  for (const q of talks) {
    if (!q.c) continue; const { b, c } = q; if ((q.t -= go) <= 0) { b.hidden = true; q.c = null; continue; }
    const up = c.height + (c.key === 'shoes' ? .9 : c.key === 'robot' ? 1.6 : c.key === 'noodles' ? 1.2 : .5) + (c.up || 0), y = cam.yaw + cam.uy, off = c.key === 'robot' ? -.4 : .9; // beside the head, on the right of the screen
    tmp.set(c.x + Math.cos(y) * off, height(c.x, c.z) + up, c.z - Math.sin(y) * off); const far = tmp.distanceTo(camera.position); tmp.project(camera); const seen = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && tmp.y < 1.1 && tmp.y > -.9 && (!who || far < 70);
    b.hidden = !seen; if (!seen) continue; const k = clamp(26 / far, .5, 1); b.style.transform = `translate(${clamp((tmp.x + 1) / 2 * W, 8, W - b.offsetWidth * k - 8)}px,${clamp((1 - tmp.y) / 2 * H - 30 * k, 62, H - 190)}px) scale(${k}) rotate(-4deg)`; b.style.zIndex = Math.round(200 - Math.min(199, far));
  }
}
function trick(c, loud) { if (c.tr) return; if (c.eat) return speak(c, 'YUM!'); c.tr = .001; c.was = 0; if (loud) noise(c.key); speak(c, c.say); }

// Gaytime breaks: every so often, or whenever someone presses the button
let nextTreat = 26;
const serve = (c, sip) => { c.sip = sip; c.treat.serve(sip); }; // a glass, or a Gaytime when there is nothing to sip
function treats() { if (cast.some(c => c.eat && c.eat < 1.5)) return; nextTreat = 55 + Math.random() * 25; let n = 0; for (const c of cast) { if (c.eat || (plays(c) && !c.inside)) continue; if (c.ride) hopOff(c); c.tr = 0; c.greet = null; c.goal = false; c.free = 0; serve(c, null); c.eat = .001 + n++ * -.12; c.bites = 0; c.eatYaw = c.yaw + (c.profile ? 0 : .55); } mark.visible = false; speak(cast.find(c => c.key === who) || cast[0], 'GAYTIME!'); }
const crumbs = [...Array(36)].map((_, i) => { const m = new Kit().add(G.box(.13, .1, .09), ['#f0c878', '#cf9140', '#7a4524'][i % 3]).mesh({ shadow: false }); m.visible = false; scene.add(m); return { m, v: V(), t: 0 }; }); let cn = 0;
function feed(c, dt) {
  if (!c.eat) return; c.eat += dt; if (!c.eat) c.eat = .001; const f = eating(Math.max(0, c.eat)), g = c.treat; g.visible = f.h > .06; g.stage(f.n); g.scale.setScalar(g.size * Math.max(.01, smooth(.05, .5, f.h)));
  if (f.n > c.bites) {
    c.bites = f.n; const p = g.localToWorld(V(0, g.top(f.n - 1) / g.size, 0)); if (who ? who === c.key : cast.filter(o => o.eat).length > 3) noise(c.sip ? 'sip' : 'crunch');
    if (!c.sip) for (let i = 0; i < 7; i++) { const k = crumbs[cn++ % crumbs.length]; k.m.position.copy(p); k.v.set(Math.random() * 3 - 1.5, 1 + Math.random() * 2.4, Math.random() * 3 - 1.5); k.t = 1.4; k.m.visible = true; }
    if (f.n === EAT.bites.length && (who === c.key || !plays(c) && Math.random() < .3)) speak(c, c.sip ? any(['CHEERS!', 'AHHH!', 'SLURP!']) : 'YUM!');
  }
  if (c.eat >= EAT.end) { c.eat = 0; g.visible = false; }
}

// Camera: a slow turn above the town, a television view of the match, two fixed views, or strolling along with one character
const cam = { yaw: 4.1, at: V(), dist: 90, uy: 0, up: 0, zoom: 1, first: true, off: 0, look: 0 };
const VIEW = { bird: [1.0, 13, .12], shoes: [.8, 16, .12], robot: [.85, 19, .1], heart: [.75, 15, .11], teeth: [.7, 15.5, .11], wings: [.75, 16.5, .11] };
const SCENES = { all: [0, 0, -5, 88, .52], shops: [...polar(.3, 38.5), 3.6, 37, .17, .3], farm: [...polar(FARM.a, 85), .6, 52, .52, FARM.a - .42], play: [...polar(2.62, 48.5), 1.5, 37, .5, 3.6] };
function roomy(at, yaw, p, d, folk = []) { // how far back the camera can stand before a building or tree gets in the way
  const near = folk.concat(TALL).filter(b => { const q = Math.hypot(at.x - b.x, at.z - b.z); return q > b.r && q < b.r + d + 2; }); // whatever they are standing under does not count
  for (let s = 3; s <= d + 2; s += 1.6) { const x = at.x + Math.sin(yaw) * Math.cos(p) * s, y = at.y + Math.sin(p) * s, z = at.z + Math.cos(yaw) * Math.cos(p) * s; for (const b of near) if (y < b.h && Math.hypot(x - b.x, z - b.z) < b.r) return s - 1.6; }
  return d;
}
function aim(dt) {
  const c = cast.find(c => c.key === who); if (who === 'cricket' || (c && plays(c) && c.inside)) return watch(dt);
  const narrow = clamp(1.25 / camera.aspect, 1, 1.35); let yaw, dist, p, e = cam.first ? 1 : 1 - Math.exp(-dt * 2.4), ey = cam.first ? 1 : 1 - Math.exp(-dt * 1.4);
  if (c) {
    const v = VIEW[who] || [.75, 16, .11]; tmp.set(c.x, 0, c.z); const face = c.ride ? cam.yaw - v[0] : c.eat && !c.profile ? c.eatYaw - .55 : c.yaw; dist = v[1] * narrow; p = v[2]; e = cam.first ? 1 : 1 - Math.exp(-dt * 3); shade(30);
    tmp.y = height(tmp.x, tmp.z) + c.height * .5 + (c.lift || 0) * .7 + (c.up || 0) - .06 * dist;
    let base = face + v[0]; if (c.greet) { const o = c.greet.o, a = Math.atan2(o.x - c.x, o.z - c.z), s = [a + 1.35, a - 1.35].sort((p, q) => Math.abs(turn(cam.yaw, p)) - Math.abs(turn(cam.yaw, q)))[0]; base = s; dist *= 1.3; tmp.x = mix(c.x, o.x, .45); tmp.z = mix(c.z, o.z, .45); } // side on, so you see them both
    if ((cam.look -= dt) <= 0) { cam.look = .5; const folk = POSTS.concat(cast.filter(o => o !== c && o !== c.greet?.o).map(o => ({ x: o.x + Math.sin(o.yaw) * o.v, z: o.z + Math.cos(o.yaw) * o.v, r: o.radius, h: o.height })), critters.filter(o => o.roo || o.size > 1.2).map(o => ({ x: o.m.position.x, z: o.m.position.z, r: 1.6, h: 5 }))), ok = o => roomy(tmp, base + o + cam.uy, p + Math.max(0, cam.up), dist * cam.zoom, folk); if (ok(cam.off) < dist * cam.zoom * .95 || Math.abs(cam.off) > .1) cam.off = [0, .5, -.5, 1, -1, -1.6, 1.6, -2.3, 2.3, 3.1].map(o => [Math.abs(o) * .35 + Math.abs(turn(cam.off, o)) * .12 + (1 - ok(o) / (dist * cam.zoom)) * 5, o]).sort((a, b) => a[0] - b[0])[0][1]; }
    yaw = base + cam.off; if (c.ride) dist *= 1.35;
  } else {
    const q = SCENES[who || 'all'], t = clock.value; if (who === 'shops') { q[5] = -.27 + Math.cos((t - cam.since) * .13) * .62; [q[0], q[1]] = polar(q[5], 38.5); } // a stroll along the shopfronts
    shade(who ? 44 : 74); tmp.set(q[0], q[2], q[1]); dist = q[3] * (who === 'farm' ? clamp(1.4 / camera.aspect, 1, 1.6) : who ? narrow : clamp(1.45 / camera.aspect, 1, 1.75)); p = q[4]; yaw = who ? Math.PI / 2 - q[5] + Math.PI + Math.sin(t * .12) * (who === 'shops' ? 0 : .3) : 4.1 + t * .022; if (!who) ey = cam.first ? 1 : 1 - Math.exp(-dt * 1.8);
  }
  cam.at.lerp(tmp, e); cam.yaw += turn(cam.yaw, yaw) * ey; let want = dist; if (c) want = Math.max(10, Math.min(dist, roomy(cam.at, cam.yaw + cam.uy, clamp(p + cam.up, .02, 1.2), dist * cam.zoom) / cam.zoom)); cam.dist += (want - cam.dist) * (want < cam.dist && c ? Math.max(e, 1 - Math.exp(-dt * 5)) : e); cam.first = false;
  cam.p = cam.p === undefined ? p : cam.p + (p - cam.p) * e; const y = cam.yaw + cam.uy, P = clamp(cam.p + cam.up, .02, 1.35), d = cam.dist * cam.zoom;
  camera.position.set(cam.at.x + Math.sin(y) * Math.cos(P) * d, cam.at.y + Math.sin(P) * d + .6, cam.at.z + Math.cos(y) * Math.cos(P) * d);
  camera.position.y = Math.max(camera.position.y, height(camera.position.x, camera.position.z) + .9); camera.lookAt(cam.at);
}

function pick(k) { who = k === 'all' || who === k ? null : k; cam.uy = cam.up = cam.off = cam.look = 0; cam.zoom = 1; cam.since = clock.value; document.querySelectorAll('#cards [data-k]').forEach(b => { const on = b.dataset.k === (who || 'all'), s = $('strip'); b.setAttribute('aria-pressed', String(on)); if (on && s.contains(b)) s.scrollTo({ left: b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2 }); }); $('tip').textContent = TIPS[who || 'all'] || TIPS.one; }
const touch = matchMedia('(pointer: coarse)').matches, TIPS = { cricket: 'Catch it and the batter is out. Over the rope scores four or six.', shops: 'Everyone stops by the shops. Try the Gaytime store and the Juice Pub.', farm: 'Say hello to the cows, the pigs and the hens.', play: 'Drop in on the playground. Watch out for wallabies.', all: 'Tap a character to say hello. Tap the ground to send everyone there.', one: touch ? 'Tap the ground to send them there. Drag to look around.' : 'Arrow keys walk. Click the ground to send them there. Drag to look around.' };
$('cards').addEventListener('click', e => { const b = e.target.closest('button'); if (b?.id === 'treat') { paused = false; showPause(); treats(); } else if (b) pick(b.dataset.k); });
$('tip').textContent = TIPS.all;
document.querySelector('#cards .all').append(...[...document.querySelectorAll('#cards button > img')].filter((_, i) => [0, 3, 5, 6, 9, 12].includes(i)).map(i => Object.assign(i.cloneNode(), { alt: '' }))); // Everyone's card shows six of them
$('strip').addEventListener('wheel', e => { if (e.deltaY && !e.deltaX) { $('strip').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
const showPause = () => { $('pause').textContent = paused ? 'Play' : 'Pause'; if (ac) paused ? ac.suspend() : wake(); };
$('pause').onclick = () => { paused = !paused; showPause(); }; showPause();
$('sound').onclick = () => { sound = !sound; $('sound').setAttribute('aria-pressed', String(sound)); };

const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', e => { const k = KEYS[e.code]; if (k && !e.metaKey && !e.ctrlKey) { if (!cast.some(c => c.key === who)) pick('bird'); held.add(k); e.preventDefault(); } else if (e.code === 'Space' && cast.some(c => c.key === who) && e.target.tagName !== 'BUTTON') { trick(cast.find(c => c.key === who), true); e.preventDefault(); } });
addEventListener('keyup', e => held.delete(KEYS[e.code])); addEventListener('blur', () => held.clear());

const fingers = new Map(); let moved = 0, gap = 0; const ray = new THREE.Raycaster();
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); if (!fingers.size) moved = 0; fingers.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; });
cv.addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId); if (!f) return; const dx = e.clientX - f[0], dy = e.clientY - f[1]; f[0] = e.clientX; f[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) cam.zoom = clamp(cam.zoom * gap / d, .45, 2); gap = d; moved = 99; }
  else if (moved > 6) { cam.uy -= dx * .006; cam.up = clamp(cam.up + dy * .004, -.1, 1); }
});
const lift = e => { if (!fingers.delete(e.pointerId)) return; if (e.type === 'pointerup' && moved <= 6 && !fingers.size) tap(e.clientX, e.clientY); };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
cv.addEventListener('wheel', e => { e.preventDefault(); cam.zoom = clamp(cam.zoom * Math.exp(e.deltaY * .001), .45, 2); }, { passive: false });
function tap(x, y) {
  const b = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2), camera);
  let hit = null, near = 1e9; for (const c of cast) { const g = height(c.x, c.z), q = V(), d = Math.sqrt(ray.ray.distanceSqToSegment(V(c.x, g + .8, c.z), V(c.x, g + c.height - .6, c.z), q)), D = q.distanceTo(camera.position); if (d < Math.max(1.5, D * .022) && D < near) { near = D; hit = c; } }
  if (hit) return trick(hit, true);
  const p = ray.intersectObject(scene.getObjectByName('land'))[0]; if (!p || Math.hypot(p.point.x, p.point.z) > 98) return;
  const P = p.point; mark.position.set(P.x, height(P.x, P.z) + .12, P.z); mark.visible = true; const one = cast.filter(c => c.key === who);
  sendTo(one.length ? one : cast, P.x, P.z);
}
function sendTo(some, X, Z) {
  some.forEach((c, i) => { const a = i * 2.4, r = some.length < 2 ? 0 : 1.5 + 2.6 * Math.sqrt(i); let x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r; for (const b of BLOCKS) { const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz) || .1, R = b.r + c.radius * .75; if (d < R) { x = b.x + dx / d * R; z = b.z + dz / d * R; } } const [u, v] = farmUV(x, z); if (within(COWS, u, v, 2.5)) ({ x, z } = inFarm(-6.4, clamp(v, -7, 9))); else if (within(PIGS, u, v, 2.5)) ({ x, z } = inFarm(6.4, clamp(v, -7, 9))); c.free = 0; c.place = null; c.there = false; routeTo(c, x, z); c.goal = true; });
}

let last = 0, slow = 0, frames = 0, shadowEvery = 1, beat = 0; renderer.shadowMap.autoUpdate = false;
function tick(now) {
  requestAnimationFrame(tick); const raw = (now - last) / 1000; last = now; const dt = Math.min(raw || 0, .05);
  if (++frames > 20 && raw < .5) { slow = mix(slow, raw, .04); if (slow > .03 && (ratio > 1 || shadowEvery < 3)) { if (ratio > 1) { ratio = Math.max(1, ratio - .5); fit(); } else shadowEvery = 3; slow = 0; frames = 0; } } // ease off on slower phones: softer first, then shadows every third frame
  advance(dt);
}
function advance(dt) {
  const go = paused ? 0 : dt; clock.value += go; const t = clock.value;
  if (go) {
    if ((nextTreat -= go) <= 0) treats();
    meet(); play(go, t); for (const c of cast) { if (!plays(c) || away(c)) walk(c, go); else c.greet = null; }
    potter(go, t); spin.forEach(f => f(t, go)); if (!cast.some(c => c.ride)) WHIRL.v = mix(WHIRL.v, .35, Math.min(1, go * .5));
    for (const d of dust) if (d.t < 1) { d.t += go * 1.7; d.m.position.x += d.vx * go; d.m.position.z += d.vz * go; d.m.position.y += go * .8; d.m.scale.setScalar(Math.max(.01, Math.sin(Math.min(1, d.t) * Math.PI) * d.s)); if (d.t >= 1) d.m.visible = false; }
    for (const k of crumbs) if (k.t > 0) { k.t -= go; k.v.y -= 9 * go; k.m.position.addScaledVector(k.v, go); k.m.rotation.x += go * 7; k.m.rotation.z += go * 5; const y = height(k.m.position.x, k.m.position.z) + .06; if (k.m.position.y < y) { k.m.position.y = y; k.v.set(0, 0, 0); } k.m.scale.setScalar(Math.min(1, Math.max(.01, k.t * 3))); if (k.t <= 0) k.m.visible = false; }
    if (mark.visible) mark.rotation.y = Math.sin(t * 3) * .15;
  }
  for (const c of cast) { const bow = c.bow || 0, L = c.slide; let sx = 0, sz = 0, sy = 0; if (L) { L.t += go / .6; const q = 1 - smooth(0, 1, L.t); sx = L.x * q; sz = L.z * q; sy = Math.sin(Math.min(1, L.t) * Math.PI) * 1.8; if (L.t >= 1) c.slide = null; } c.root.position.set(c.x + sx, height(c.x, c.z) + (c.up || 0) + sy + Math.abs(Math.sin(bow * Math.PI)) * .35, c.z + sz); c.root.rotation.set(bow * .2, c.yaw, 0, 'YXZ'); if (go || !c.set) { c.pose(t, c.ph, c.w, c.tr, go, c.eat && c.sip ? sipping(eating(Math.max(0, c.eat))) : eating(Math.max(0, c.eat)), c.act); c.set = 1; } }
  holdBall(); aim(dt); sun.target.position.copy(cam.at); sun.position.copy(cam.at).addScaledVector(SUN_DIR, 110);
  for (const c of cast) c.root.visible = c.key === who || Math.hypot(camera.position.x - c.x, camera.position.z - c.z) > 4.4; // nobody stands on the camera
  for (const c of critters) c.m.visible = Math.hypot(camera.position.x - c.m.position.x, camera.position.z - c.m.position.z) > 3.6;
  bubbles(go);
  if (beat++ % Math.max(shadowEvery, sun.shadow.camera.right > 60 ? 2 : 1) === 0) renderer.shadowMap.needsUpdate = true; // the wide view is slow and high, so its shadows can take turns
  renderer.render(scene, camera);
}
newInnings(); squad().forEach(c => { const [u, v, yaw] = post(c), p = at22(u, v); Object.assign(c, { x: p.x, z: p.z, yaw, inside: true }); }); // the match is already under way
spin.forEach(f => f(0, 0)); potter(0, 0); $('wait').remove(); requestAnimationFrame(tick);
