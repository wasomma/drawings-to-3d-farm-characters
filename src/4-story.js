// ---------- Parade, camera and controls ----------
const $ = id => document.getElementById(id), stage = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; stage.prepend(renderer.domElement);
const cv = renderer.domElement, camera = new THREE.PerspectiveCamera(41, 1, .3, 600);
let W = 1, H = 1, ratio = Math.min(devicePixelRatio || 1, 2);
function fit() { W = stage.clientWidth || 1; H = stage.clientHeight || 1; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); }
const seen = new ResizeObserver(fit); seen.observe(stage); fit();

const cast = [makeBird(), makeShoes(), makeRobot(), makeHeart(), makeTeeth(), makeWings(), makeSanta(), makeMuscles(), makeSleepy(), makeTroll(), makeSkater(), makeOneEye(), makeNoodles(), makeWheels()];
const parade = { a: 0, v: 2.5 }, tmp = V(), tmp2 = V();
const LINE = ['bird', 'shoes', 'heart', 'robot', 'skater', 'santa', 'teeth', 'wings', 'oneeye', 'noodles', 'troll', 'muscles', 'wheels', 'sleepy'], GAP = .094, MID = (LINE.length - 1) / 2 * GAP; // marching order, two by two and staggered
const lane = (c, a, out) => { const r = pathR(a) + c.side; return out.set(Math.cos(a) * r, 0, Math.sin(a) * r); };
function fallIn(c) { const a = parade.a + c.slot; lane(c, a, tmp); lane(c, a - .02, tmp2); Object.assign(c, { x: tmp.x, z: tmp.z, yaw: Math.atan2(tmp2.x - tmp.x, tmp2.z - tmp.z) }); }
cast.forEach((c, i) => {
  const n = LINE.indexOf(c.key); c.slot = n * GAP; c.side = c.row = n % 2 ? 1.6 : -1.6; fallIn(c);
  Object.assign(c, { v: c.speed, ph: i * .3, tr: 0, goal: null, free: 0, w: 1, foot: 0, eat: 0, bites: 0 }); scene.add(c.root);
});
let who = null, paused = matchMedia('(prefers-reduced-motion: reduce)').matches, sound = true;
const held = new Set();

// Dust when the heavy ones put a foot down
const dust = [...Array(16)].map(() => { const m = new Kit().add(G.ball(.4, 10, 7), '#fbeed2', { s: [1, .7, 1], line: '#c9a873' }).mesh({ shadow: false }); m.visible = false; scene.add(m); return { m, t: 1, vx: 0, vz: 0 }; });
let dn = 0; const poof = (x, z, n, s) => { for (let i = 0; i < n; i++) { const d = dust[dn++ % dust.length], a = Math.random() * 6.28; d.t = 0; d.s = s * (.7 + Math.random() * .6); d.vx = Math.cos(a) * 1.8; d.vz = Math.sin(a) * 1.8; d.m.position.set(x + d.vx * .4, height(x, z) + .15, z + d.vz * .4); d.m.visible = true; } };

// The crayon X that marks where you tapped
const mark = new Kit().add(G.box(1.5, .12, .28), INK.orangeDeep, { r: [0, .785, 0] }).add(G.box(1.5, .12, .28), INK.orangeDeep, { r: [0, -.785, 0] }).mesh({ shadow: false }); mark.visible = false; scene.add(mark);

function walk(c, dt) {
  let want = 0, face = c.yaw; feed(c, dt); const mine = who === c.key; c.side += clamp((mine ? -4.6 : c.row) - c.side, -dt * 1.6, dt * 1.6); // whoever you follow steps out of line, so nobody blocks the view
  const key = k => held.has(k) ? 1 : 0, fwd = key('up') - key('down') * .5, spin_ = key('left') - key('right');
  if (c.eat && (c.goal || (mine && (fwd || spin_)))) c.eat = Math.max(c.eat, EAT.end - .8); // called away mid-bite
  if (mine && (fwd || spin_)) { c.goal = null; c.free = 4; face = c.yaw + spin_ * 1.2; want = Math.max(0, fwd) * c.speed * 1.5 + (spin_ && !fwd ? .9 : 0); }
  else if (c.goal) {
    const dx = c.goal.x - c.x, dz = c.goal.z - c.z, d = Math.hypot(dx, dz); c.goal.t += dt;
    if (d < .8 || c.goal.t > 25) { c.goal = null; c.free = 5; trick(c); mark.visible = false; } else { face = Math.atan2(dx, dz); want = c.speed * 1.45 * clamp(d / 2.5, .35, 1); }
  } else if (c.eat) face = c.eatYaw;
  else if (c.free > 0) c.free -= dt;
  else { // walk in the parade, catching up if left behind
    const s = parade.a + c.slot; lane(c, s, tmp); lane(c, s - .1, tmp2); const dx = tmp.x - c.x, dz = tmp.z - c.z, d = Math.hypot(dx, dz);
    const hx = tmp2.x - tmp.x, hz = tmp2.z - tmp.z, L = Math.hypot(hx, hz), ahead = (dx * hx + dz * hz) / L;
    face = d > 7 ? Math.atan2(dx, dz) : Math.atan2(tmp2.x - c.x, tmp2.z - c.z);
    want = d > 7 ? c.speed * 2 : clamp(parade.v + ahead * .9, .2, c.speed * 2);
  }
  if (c.tr > 0) { c.tr += dt / 2.1; if (c.tr >= 1) c.tr = 0; if (c.key !== 'bird' && c.key !== 'skater') want *= .15; }
  for (const b of BLOCKS) { // lean around things instead of bumping into them
    const dx = b.x - c.x, dz = b.z - c.z, d = Math.hypot(dx, dz), R = b.r + c.radius * .75; if (d > R + 3.5 || !want) continue;
    const off = turn(Math.atan2(dx, dz), face); if (Math.abs(off) < 1.5) face += (off >= 0 ? 1 : -1) * (1.5 - Math.abs(off)) * clamp(1 - (d - R) / 3.5, 0, 1);
    if (d < R) { c.x -= dx / d * (R - d); c.z -= dz / d * (R - d); }
  }
  for (const o of cast) if (o !== c) { const dx = c.x - o.x, dz = c.z - o.z, d = Math.hypot(dx, dz) || 1, R = (c.radius + o.radius) * .8; if (d < R) { c.x += dx / d * (R - d) * .5; c.z += dz / d * (R - d) * .5; } }
  c.v += (want - c.v) * Math.min(1, dt * 4); if (c.v < .02) c.v = 0;
  c.yaw += clamp(turn(c.yaw, face), -1, 1) * Math.min(1, dt * 2.6);
  c.x += Math.sin(c.yaw) * c.v * dt; c.z += Math.cos(c.yaw) * c.v * dt;
  const r = Math.hypot(c.x, c.z); if (r > 64) { c.x *= 64 / r; c.z *= 64 / r; }
  c.w += (clamp(c.v / 1.6, 0, 1) - c.w) * Math.min(1, dt * 6);
  c.ph += c.v * dt / (c.stride * mix(.45, 1, c.w));
  if (c.stomp) { const f = Math.floor(c.ph * 2 + .02); if (f !== c.foot) { c.foot = f; if (c.w > .5) { const s = (f % 2 ? -1 : 1) * 1.1; poof(c.x + Math.cos(c.yaw) * s + Math.sin(c.yaw) * 1.4, c.z - Math.sin(c.yaw) * s + Math.cos(c.yaw) * 1.4, 2, c.stomp * .8); } } }
  if (c.key === 'shoes' && c.was > 0 && c.was < .8 && c.tr >= .8) poof(c.x, c.z, 7, 1.4); c.was = c.tr;
}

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
function noise(k) {
  if (!sound) return; try {
    wake();
    if (k === 'bird') { note('sawtooth', 330, 240, .1, .28, .09); note('sawtooth', 360, 230, .55, .4, .09); note('square', 165, 120, .55, .4, .04); }
    if (k === 'shoes') { note('sine', 140, 620, .45, .35, .2); note('triangle', 160, 50, 1.65, .3, .35); }
    if (k === 'bat') { note('triangle', 1150, 420, 0, .09, .5); note('square', 700, 260, 0, .04, .12); }
    if (k === 'robotbowl') { note('square', 392, 392, 0, .08, .035); note('square', 784, 784, .09, .12, .035); }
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
let talk = null; const speak = (c, text) => { const b = $('say'); b.textContent = text; b.dataset.k = c.key; b.hidden = false; talk = { c, t: 1.9 }; };
function trick(c, loud) { if (c.tr) return; if (c.eat) return speak(c, 'YUM!'); c.tr = .001; c.was = 0; if (loud) noise(c.key); speak(c, c.say); }

// Gaytime breaks: every so often, or whenever someone presses the button
let nextTreat = 9;
function treats() { if (cast.some(c => c.eat)) return; nextTreat = 34 + Math.random() * 14; cast.forEach((c, i) => { if (c.tr) c.tr = 0; c.goal = null; c.free = 0; c.eat = .001 + i * -.15; c.bites = 0; c.eatYaw = c.yaw + (c.profile ? 0 : .55); }); mark.visible = false; speak(cast.find(c => c.key === who) || cast[0], 'Gaytime!'); }
const crumbs = [...Array(36)].map((_, i) => { const m = new Kit().add(G.box(.13, .1, .09), ['#f0c878', '#cf9140', '#7a4524'][i % 3]).mesh({ shadow: false }); m.visible = false; scene.add(m); return { m, v: V(), t: 0 }; }); let cn = 0;
function feed(c, dt) {
  if (!c.eat) return; c.eat += dt; if (!c.eat) c.eat = .001; const f = eating(Math.max(0, c.eat)), g = c.treat; g.visible = f.h > .06; g.stage(f.n); g.scale.setScalar(g.size * Math.max(.01, smooth(.05, .5, f.h)));
  if (f.n > c.bites) {
    c.bites = f.n; const p = g.localToWorld(V(0, g.top(f.n - 1) / g.size, 0)); if (!who || who === c.key) noise('crunch');
    for (let i = 0; i < 7; i++) { const k = crumbs[cn++ % crumbs.length]; k.m.position.copy(p); k.v.set(Math.random() * 3 - 1.5, 1 + Math.random() * 2.4, Math.random() * 3 - 1.5); k.t = 1.4; k.m.visible = true; }
    if (f.n === EAT.bites.length && (who ? who === c.key : c.key === 'shoes')) speak(c, 'YUM!');
  }
  if (c.eat >= EAT.end) { c.eat = 0; g.visible = false; }
}

// Camera: walks backward just inside the ring, so the farm goes by behind them
const cam = { yaw: 0, at: V(), dist: 24, uy: 0, up: 0, zoom: 1, idle: 0, first: true };
const VIEW = { all: [1.47, 34, .17], bird: [1.0, 13, .12], shoes: [.8, 16, .12], robot: [.85, 19, .1], heart: [.75, 15, .11], teeth: [.7, 15.5, .11], wings: [.75, 16.5, .11] };
function aim(dt) {
  if (game.on) return watch(dt);
  const c = cast.find(c => c.key === who), v = VIEW[who || 'all'] || [.75, 16, .11]; let yaw, h;
  const narrow = clamp(1.25 / camera.aspect, 1, 1.35);
  if (c) { tmp.set(c.x, 0, c.z); yaw = c.eat && !c.profile ? c.eatYaw - .55 : c.yaw; /* stay put while they turn to show off */ h = c.height * .5 + (c.lift || 0) * .7; }
  else { const at = parade.a + MID + (camera.aspect < 1.2 ? Math.sin(clock.value * .16 - 1.3) * MID * .72 : 0); /* a narrow screen strolls up and down the line */ onPath(at, tmp); onPath(at - .02, tmp2); yaw = Math.atan2(tmp2.x - tmp.x, tmp2.z - tmp.z); let n = 0; const m = V(); for (const q of cast) if (Math.hypot(q.x - tmp.x, q.z - tmp.z) < (camera.aspect < 1.2 ? 9 : 24)) { m.x += q.x; m.z += q.z; n++; } if (n) { tmp.x = m.x / n; tmp.z = m.z / n; } h = 4.1; }
  const e = cam.first ? 1 : 1 - Math.exp(-dt * (c ? 3 : 2.2)), ey = cam.first ? 1 : 1 - Math.exp(-dt * 1.1);
  tmp.y = height(tmp.x, tmp.z) + h - .06 * v[1] * narrow; cam.at.lerp(tmp, e); cam.yaw += turn(cam.yaw, yaw + v[0]) * ey; cam.dist += (v[1] * narrow * (!c && camera.aspect > 1.2 && cast.some(q => q.eat) ? .8 : 1) - cam.dist) * (c ? e : e * .6 + (cam.first ? .4 : 0)); cam.first = false;
  const y = cam.yaw + cam.uy, p = clamp(v[2] + cam.up, .02, 1.2), d = cam.dist * cam.zoom;
  camera.position.set(cam.at.x + Math.sin(y) * Math.cos(p) * d, cam.at.y + Math.sin(p) * d + .6, cam.at.z + Math.cos(y) * Math.cos(p) * d);
  camera.position.y = Math.max(camera.position.y, height(camera.position.x, camera.position.z) + .9); camera.lookAt(cam.at);
}

function pick(k) { who = k === 'all' || who === k ? null : k; cam.uy = cam.up = 0; cam.zoom = 1; document.querySelectorAll('#cards [data-k]').forEach(b => { const on = b.dataset.k === (who || 'all'), s = $('strip'); b.setAttribute('aria-pressed', String(on)); if (on) s.scrollTo({ left: b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2 }); }); $('tip').textContent = game.on ? TIPS.cricket : who ? TIPS.one : TIPS.all; }
const touch = matchMedia('(pointer: coarse)').matches, TIPS = { cricket: 'The robot bowls, the bird and Big shoes bat, and Santa hat is the umpire. Drag to look around.', all: 'Tap a character to say hello. Tap the grass to send them there.', one: touch ? 'Tap the grass to send them there. Drag to look around.' : 'Arrow keys walk. Click the grass to send them there. Drag to look around.' };
$('cards').addEventListener('click', e => { const b = e.target.closest('button'); if (b?.id === 'cricket') toggleCricket(); else if (b?.id === 'treat') { paused = false; showPause(); treats(); } else if (b) pick(b.dataset.k); });
$('tip').textContent = TIPS.all;
document.querySelector('#cards .all').append(...[...document.querySelectorAll('#cards button > img')].filter((_, i) => [0, 3, 5, 6, 9, 12].includes(i)).map(i => Object.assign(i.cloneNode(), { alt: '' }))); // Everyone's card shows six of them
$('strip').addEventListener('wheel', e => { if (e.deltaY && !e.deltaX) { $('strip').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
let wiping = false;
function toggleCricket() { // a sheet of paper covers the farm while it changes
  if (wiping) return; wiping = true; const w = $('wipe'); w.classList.add('on');
  setTimeout(() => { setCricket(!game.on); const b = $('cricket'); b.setAttribute('aria-pressed', String(game.on)); b.lastElementChild.textContent = game.on ? 'Farm' : 'Cricket'; $('treat').disabled = game.on; if (paused) { paused = false; showPause(); } w.classList.remove('on'); wiping = false; }, 380);
}
const showPause = () => { $('pause').textContent = paused ? 'Play' : 'Pause'; if (ac) paused ? ac.suspend() : wake(); };
$('pause').onclick = () => { paused = !paused; showPause(); }; showPause();
$('sound').onclick = () => { sound = !sound; $('sound').setAttribute('aria-pressed', String(sound)); };

const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', e => { const k = KEYS[e.code]; if (game.on) return; if (k && !e.metaKey && !e.ctrlKey) { if (!who) pick('bird'); held.add(k); e.preventDefault(); } else if (e.code === 'Space' && who && e.target.tagName !== 'BUTTON') { trick(cast.find(c => c.key === who), true); e.preventDefault(); } });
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
  let hit = null, near = 1e9; for (const c of cast) { const g = height(c.x, c.z), q = V(), d = Math.sqrt(ray.ray.distanceSqToSegment(V(c.x, g + .8, c.z), V(c.x, g + c.height - .6, c.z), q)), D = q.distanceTo(camera.position); if (d < 1.5 && D < near) { near = D; hit = c; } }
  if (game.on) { if (hit) { speak(hit, hit.say); noise(hit.key); } return; }
  if (hit) return trick(hit, true);
  const p = ray.intersectObject(scene.getObjectByName('land'))[0]; if (!p || Math.hypot(p.point.x, p.point.z) > 60) return;
  const P = p.point; mark.position.set(P.x, height(P.x, P.z) + .12, P.z); mark.visible = true; mark.userData.t = 0;
  (who ? cast.filter(c => c.key === who) : cast).forEach((c, i) => { const a = i * 2.4, r = who ? 0 : 1.5 + 2.6 * Math.sqrt(i); c.free = 0; c.goal = { x: P.x + Math.cos(a) * r, z: P.z + Math.sin(a) * r, t: 0 }; });
}

let last = 0, slow = 0, frames = 0;
function tick(now) {
  requestAnimationFrame(tick); const raw = (now - last) / 1000; last = now; const dt = Math.min(raw || 0, .05);
  if (++frames > 20 && raw < .5) { slow = mix(slow, raw, .04); if (slow > .03 && (ratio > 1 || renderer.shadowMap.autoUpdate)) { if (ratio > 1) { ratio = Math.max(1, ratio - .5); fit(); } else renderer.shadowMap.autoUpdate = false; slow = 0; frames = 0; } } // ease off on slower phones: softer first, then shadows every third frame
  if (!renderer.shadowMap.autoUpdate && frames % 3 === 0) renderer.shadowMap.needsUpdate = true;
  advance(dt);
}
function advance(dt) {
  const go = paused ? 0 : dt; clock.value += go; const t = clock.value;
  if (go) {
    if (game.on) play(go, t); else if ((nextTreat -= go) <= 0) { if (cast.every(c => !c.goal && !c.tr && c.free <= 0) && !held.size) treats(); else nextTreat = 4; }
    const busy = game.on || cast.some(c => c.eat) || cast.every(c => c.goal || c.free > 0); if (!busy) parade.a -= parade.v * go / pathR(parade.a);
    if (!game.on) for (const c of cast) walk(c, go);
    potter(go, t); spin.forEach(f => f(t, go, parade.a + MID));
    for (const d of dust) if (d.t < 1) { d.t += go * 1.7; d.m.position.x += d.vx * go; d.m.position.z += d.vz * go; d.m.position.y += go * .8; d.m.scale.setScalar(Math.max(.01, Math.sin(Math.min(1, d.t) * Math.PI) * d.s)); if (d.t >= 1) d.m.visible = false; }
    for (const k of crumbs) if (k.t > 0) { k.t -= go; k.v.y -= 9 * go; k.m.position.addScaledVector(k.v, go); k.m.rotation.x += go * 7; k.m.rotation.z += go * 5; const y = height(k.m.position.x, k.m.position.z) + .06; if (k.m.position.y < y) { k.m.position.y = y; k.v.set(0, 0, 0); } k.m.scale.setScalar(Math.min(1, Math.max(.01, k.t * 3))); if (k.t <= 0) k.m.visible = false; }
    if (mark.visible) mark.rotation.y = Math.sin(t * 3) * .15;
  }
  for (const c of cast) { c.root.position.set(c.x, height(c.x, c.z), c.z); c.root.rotation.y = c.yaw; if (go || !c.set) { c.pose(t, c.ph, c.w, c.tr, go, eating(Math.max(0, c.eat)), c.act); c.set = 1; } }
  if (game.on) holdBall(); aim(dt); sun.target.position.copy(cam.at); sun.position.copy(cam.at).addScaledVector(SUN_DIR, 70);
  if (talk) { talk.t -= go; const { c } = talk, b = $('say'); const up = c.height + (c.key === 'shoes' ? .9 : c.key === 'robot' ? 1.6 : c.key === 'noodles' ? 1.2 : .5), y = cam.yaw + cam.uy, off = c.key === 'robot' ? -.4 : .9; // beside the head, on the right of the screen
    tmp.set(c.x + Math.cos(y) * off, height(c.x, c.z) + up, c.z - Math.sin(y) * off).project(camera); b.style.transform = `translate(${clamp((tmp.x + 1) / 2 * W, 12, W - b.offsetWidth - 12)}px,${clamp((1 - tmp.y) / 2 * H - 30, 66, H - 220)}px) rotate(-4deg)`; b.hidden = talk.t <= 0 || tmp.z > 1; if (talk.t <= 0) talk = null; }
  renderer.render(scene, camera);
}
spin.forEach(f => f(0, 0, .2)); potter(0, 0); $('wait').remove(); requestAnimationFrame(tick);
