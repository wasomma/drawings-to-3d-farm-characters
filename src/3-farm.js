// ---------- The farm ----------
const scene = new THREE.Scene();
const HAZE = new THREE.Color('#dff1ee'); scene.fog = new THREE.Fog(HAZE, 70, 250);
scene.add(new THREE.HemisphereLight('#ffffff', '#e6ecca', 2.3));
const SUN_DIR = V(.62, 1.1, .3).normalize();
const sun = new THREE.DirectionalLight('#fff0cf', 1.95); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .06; sun.shadow.bias = -.0004;
{ const c = sun.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.near = 1; c.far = 140; }
scene.add(sun, sun.target);

// The path is a wobbly ring. The parade walks it with the farm rolling by behind.
const pathR = a => 28 + 2.2 * Math.sin(2 * a + .6) + 1.3 * Math.sin(3 * a);
const onPath = (a, out = V()) => out.set(Math.cos(a) * pathR(a), 0, Math.sin(a) * pathR(a));
const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
const POND = { x: -5, z: 4, r: 8.2 };
const FIELDS = [ // x, z, turn, half-width, half-depth, soil(0) or wheat(1)
  [...polar(3.35, 47), -3.35, 9, 12, 0], [...polar(4.25, 48), -4.25, 9, 13, 1], [...polar(2.62, 46), -2.62, 6, 8, 0],
];
const ridge = a => 7 + 4 * Math.sin(3 * a + 1) + 3 * Math.sin(5 * a + 2.2) + 2 * Math.sin(8 * a);
function height(x, z) {
  const r = Math.hypot(x, z), a = Math.atan2(z, x), pd = Math.hypot(x - POND.x, z - POND.z);
  const h = .45 * Math.sin(x * .11 + 1) * Math.cos(z * .09) + smooth(54, 104, r) * ridge(a) + smooth(100, 150, r) * (8 + 7 * Math.sin(4 * a + .5));
  const y = h - 1.3 * (1 - smooth(POND.r - 3, POND.r + 1.2, pd)); return oval.value ? y * smooth(23, 29, r) : y;
}

// Ground: painted in the shader so edges stay crisp and waxy up close.
{
  const g = new THREE.PlaneGeometry(400, 400, 200, 200).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const m = new THREE.MeshToonMaterial({ gradientMap: ramp });
  const f = n => n.toFixed(3);
  m.onBeforeCompile = s => {
    s.uniforms.tCray = { value: crayTex }; s.uniforms.uOval = oval;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tCray; uniform float uOval; varying vec2 vG;
      vec3 C(float r, float g, float b){ return pow(vec3(r,g,b)/255., vec3(2.2)); }
      float seg(vec2 p, vec2 a, vec2 b){ vec2 q=p-a, d=b-a; return length(q - d*clamp(dot(q,d)/dot(d,d),0.,1.)); }`)
      .replace('#include <color_fragment>', `
        float fine = texture2D(tCray, vG*.21).r, mid = texture2D(tCray, vG.yx*.045+.3).r, big = texture2D(tCray, vG*.011).r;
        float R = length(vG), A = atan(vG.y, vG.x), wob = (mid-.4)*1.5 + (fine-.4)*.35;
        vec3 c = mix(C(116.,190.,104.), C(143.,206.,112.), smoothstep(.3,.5,big+wob*.05));
        // patchwork hills
        float far = smoothstep(60.,63.,R + wob*2.);
        float ia = A*11./6.28318 + sin(R*.05)*.35, ir = (R + sin(A*7.)*4.)/19., k = mod(floor(ia)*2. + floor(ir)*3., 5.);
        vec3 pc = k<1. ? C(236.,214.,120.) : k<2. ? C(150.,205.,110.) : k<3. ? C(110.,182.,112.) : k<4. ? C(196.,222.,122.) : C(130.,196.,128.);
        float rows = sin((k<2.5 ? A*R*.9 : R)*2.6 + wob); pc *= 1. - .07*smoothstep(.2,.9,rows);
        float he = min(min(fract(ia),1.-fract(ia))*R*.57, min(fract(ir),1.-fract(ir))*19.);
        pc = mix(C(74.,140.,84.), pc, smoothstep(.35,.7,he + wob*.35));
        c = mix(c, pc, far);
        // ploughed and wheat fields
        ${FIELDS.map(([x, z, t, w, h, kind]) => `{ vec2 q = vG - vec2(${f(x)},${f(z)}); float cs=${f(Math.cos(t))}, sn=${f(Math.sin(t))}; q = vec2(q.x*cs - q.y*sn, q.x*sn + q.y*cs);
          float d = max(abs(q.x)-${f(w)}, abs(q.y)-${f(h)}) + wob*.4; float ro = sin(q.x*${kind ? '4.2' : '3.1416'} + wob*.6);
          vec3 fc = ${kind ? 'mix(C(240.,205.,96.),C(250.,224.,140.),smoothstep(-.2,.4,ro))' : 'mix(C(150.,98.,64.),C(188.,134.,92.),smoothstep(-.2,.4,ro))'}; c = mix(fc, c, smoothstep(-.12,.12,d)); }`).join('\n')}
        // the path, plus little lanes to the barn, house and windmill
        float pr = 28. + 2.2*sin(2.*A+.6) + 1.3*sin(3.*A), d = abs(R-pr) - 2.5;
        ${[[.42, 41], [1.18, 42], [5.75, 44]].map(([a, r]) => { const [x, z] = polar(a, r), q = polar(a, pathR(a)); return `d = min(d, seg(vG, vec2(${f(q[0])},${f(q[1])}), vec2(${f(x)},${f(z)})) - 1.3);`; }).join('')}
        d += wob*.55;
        vec3 dirt = mix(C(240.,212.,158.), C(226.,190.,132.), smoothstep(.35,.6,mid));
        c = mix(dirt, c, smoothstep(-.08,.08,d)); c = mix(C(168.,128.,78.), c, smoothstep(.0,.16,abs(d - .02)));
        // sandy pond edge
        float pd = length(vG - vec2(${f(POND.x)},${f(POND.z)})) - ${f(POND.r + .1)} + wob*.5; c = mix(C(238.,214.,150.), c, smoothstep(-.1,.1,pd));
        if (uOval > .5) { // mown oval, straw-coloured pitch and white creases
          vec2 q = vec2(dot(vG, vec2(cos(-.35), sin(-.35))), dot(vG, vec2(sin(-.35), -cos(-.35))));
          vec3 o = mix(C(104.,184.,92.), C(140.,208.,112.), smoothstep(-.12,.12, sin(q.x*.785) + wob*.12)); o = mix(o, C(126.,196.,104.), smoothstep(22.6,22.9,R + wob*.2));
          float pt = max(abs(q.x) - 10.6, abs(q.y) - 1.75) + wob*.22; o = mix(mix(C(232.,208.,146.), C(214.,184.,120.), smoothstep(.3,.6,mid)), o, smoothstep(-.06,.06,pt));
          float cr = min(max(abs(abs(q.x)-8.5)-.07, abs(q.y)-1.75), max(abs(abs(q.x)-6.7)-.07, abs(q.y)-2.6)); cr = min(cr, max(abs(abs(q.y)-1.75)-.07, abs(abs(q.x)-8.3)-1.6));
          o = mix(vec3(1.), o, smoothstep(-.02,.05,cr + wob*.035)); c = mix(o, c, smoothstep(-.1,.1, R - pr - 3.2 + wob*.4)); }
        diffuseColor.rgb = mix(c*(1.05-.1*(1.-fine)), vec3(1.,.98,.9), smoothstep(.42,.98,fine)*.4);`);
  };
  const land = new THREE.Mesh(g, m); land.receiveShadow = true; land.name = 'land'; scene.add(land);
}

// Sky, sun and clouds
{
  const sky = new THREE.Mesh(new THREE.SphereGeometry(330, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: crayTex } },
    vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 v; uniform sampler2D t; void main(){ vec3 d = normalize(v); float a = atan(d.z,d.x);
      float w = texture2D(t, vec2(a*1.9099, d.y*2.2)).r, w2 = texture2D(t, vec2(a*.6366, d.y*.8)+.4).r;
      vec3 lo = vec3(.80,.925,.90), hi = vec3(.36,.68,.90); vec3 c = mix(lo, hi, smoothstep(.02,.55, d.y + (w2-.4)*.12));
      c = mix(c, vec3(1.,.985,.94), smoothstep(.4,1.,w)*.42); gl_FragColor = vec4(c,1.); }`,
  })); sky.renderOrder = -10; scene.add(sky);
}
const spin = [];
const sunFace = (() => {
  const g = new THREE.Group(), flat = c => new THREE.MeshBasicMaterial({ color: c, fog: false });
  const rays = new THREE.Group(); g.add(rays);
  for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.CapsuleGeometry(.85, i % 2 ? 7 : 11, 4, 8), flat(i % 2 ? '#ffb52e' : '#ffc93f')); const a = i / 14 * Math.PI * 2, d = i % 2 ? 24 : 26; r.position.set(Math.cos(a) * d, Math.sin(a) * d, 0); r.rotation.z = a - Math.PI / 2; rays.add(r); }
  const disc = (r, c, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), flat(c)); m.position.z = z; g.add(m); return m; };
  disc(16.6, '#f09a1a', .1); disc(15.6, '#ffd23f', .2);
  for (const x of [-5.4, 5.4]) { const e = disc(1.5, '#a85a10', .4); e.position.x = x; e.position.y = 3; const c = disc(2.3, '#ffab52', .3); c.position.x = x * 1.75; c.position.y = -2.6; }
  const sm = new THREE.Mesh(new THREE.TorusGeometry(5.6, .6, 8, 24, Math.PI * .8), flat('#a85a10')); sm.rotation.z = Math.PI * 1.1; sm.position.set(0, .6, .4); g.add(sm);
  g.position.set(233, 47, 149); g.scale.setScalar(.72); g.lookAt(0, 10, 0); scene.add(g); spin.push(t => rays.rotation.z = t * .06); return g;
})();
const clouds = [];
for (let i = 0; i < 13; i++) {
  const k = new Kit(), n = 4 + i % 3;
  for (let j = 0; j < n; j++) { const q = j / (n - 1) - .5; k.add(G.ball(1, 16, 12), '#ffffff', { p: [q * 11, Math.cos(q * 3) * 1.6 + rnd(-.3, .3), rnd(-1.2, 1.2)], s: [rnd(2.8, 3.8), rnd(2.2, 3.1) * (1 - Math.abs(q) * .5), 2.4], line: '#8db9d8' }); }
  k.add(G.ball(1, 16, 10), '#ffffff', { p: [0, -.2, 0], s: [7.6, 1.5, 2.4], line: '#8db9d8' });
  const m = k.mesh({ shadow: false, get: false }), a = i / 13 * Math.PI * 2 + .25;
  m.userData = { a, r: rnd(120, 175), y: rnd(36, 66) }; m.scale.setScalar(rnd(1.1, 2)); scene.add(m); clouds.push(m);
}
spin.push(t => clouds.forEach(m => { const { a, r, y } = m.userData, q = a - t * .004; m.position.set(Math.cos(q) * r, y + Math.sin(t * .3 + a * 5) * .5, Math.sin(q) * r); m.lookAt(0, y, 0); }));

const BLOCKS = [{ x: POND.x, z: POND.z, r: POND.r + .4 }]; // round things nobody walks through
const plant = (obj, a, r, face = 0, block = 0) => { const [x, z] = polar(a, r); obj.position.set(x, height(x, z), z); obj.rotation.y = -a - Math.PI / 2 + face; scene.add(obj); if (block) BLOCKS.push({ x, z, r: block }); return obj; };
// Built facing +z; plant() turns the front toward the middle of the farm.

{ // barn
  const k = new Kit(), RED = '#e2574c', W = '#fff6e6', RO = '#7c4a3f';
  k.add(prism([[-5.5, -1], [5.5, -1], [5.5, 5.6], [3.9, 8.6], [0, 10.4], [-3.9, 8.6], [-5.5, 5.6]], 13), RED);
  for (const s of [1, -1]) {
    k.add(G.box(3.75, .35, 14.4), RO, { p: [s * 4.85, 7.05, 0], r: [0, 0, -s * 1.08] });
    k.add(G.box(4.7, .35, 14.4), RO, { p: [s * 2.05, 9.65, 0], r: [0, 0, -s * .432] });
  }
  k.add(G.box(5, 4.8, .2), W, { p: [0, 2.4, 6.55] }).add(G.box(2.2, 4.3, .2), '#c8443b', { p: [-1.15, 2.3, 6.66] }).add(G.box(2.2, 4.3, .2), '#c8443b', { p: [1.15, 2.3, 6.66] });
  for (const s of [-1.15, 1.15]) for (const r of [1.1, -1.1]) k.add(G.box(4.55, .22, .12), W, { p: [s, 2.3, 6.8], r: [0, 0, r] });
  k.add(G.box(2.2, 2, .2), W, { p: [0, 7, 6.55] }).add(G.box(1.7, 1.5, .2), '#5b3a33', { p: [0, 7, 6.64] });
  k.add(G.ball(.62, 12, 8), '#f4cf62', { p: [-.1, 6.5, 6.8], s: [1.3, .6, .6] });
  k.add(G.box(.5, 1.6, .5), W, { p: [0, 10.9, 3] }).add(G.cone(.7, .9, 4), RO, { p: [0, 12, 3], r: [0, .78, 0] });
  for (const z of [-3.5, 0, 3.5]) k.add(G.box(.2, 1.5, 1.4), W, { p: [-5.5, 3.2, z] }).add(G.box(.2, 1.5, 1.4), W, { p: [5.5, 3.2, z] });
  plant(k.mesh(), .42, 51, -.32, 9);
  const s = new Kit().add(G.tube(2.5, 2.5, 13.5, 22), '#cfd9e4', { p: [0, 5.7, 0] }).add(G.ball(2.6, 22, 12), '#5f8fd0', { p: [0, 12.4, 0], s: [1, .8, 1] });
  for (let y = 1; y < 12; y += 2.2) s.add(G.ring(2.55, .1), '#94a8bd', { p: [0, y, 0], r: [Math.PI / 2, 0, 0] });
  plant(s.mesh(), .62, 55, 0, 3.4);
}
{ // farmhouse
  const k = new Kit(), Y = '#ffd873', BL = '#4f7fc9', W = '#fff6e6';
  k.add(prism([[-4, -1], [4, -1], [4, 4.6], [0, 8], [-4, 4.6]], 7), Y);
  for (const s of [1, -1]) k.add(G.box(6, .35, 8.2), BL, { p: [s * 2.25, 6.4, 0], r: [0, 0, -s * .705] });
  k.add(G.box(1.1, 3, 1.1), '#d9705a', { p: [2.2, 8, -1] }).add(G.box(1.4, .35, 1.4), W, { p: [2.2, 9.5, -1] });
  k.add(G.box(1.6, 2.8, .2), '#e2574c', { p: [0, 1.4, 3.55] }).add(G.ball(.12, 8, 6), Y, { p: [.5, 1.4, 3.72] });
  for (const x of [-2.5, 2.5]) k.add(G.box(1.5, 1.5, .2), W, { p: [x, 2.3, 3.55] }).add(G.box(1.15, 1.15, .2), '#a9dcf0', { p: [x, 2.3, 3.62] }).add(G.box(1.6, .35, .5), '#e2574c', { p: [x, 1.4, 3.75] });
  k.add(G.tube(.62, .62, .2, 20), '#a9dcf0', { p: [0, 5.4, 3.55], r: [Math.PI / 2, 0, 0] });
  plant(k.mesh(), 1.18, 49, .15, 6);
  const puffs = [0, 1, 2, 3].map(() => { const m = new Kit().add(G.ball(.55, 12, 8), '#ffffff', { line: '#a9bccb' }).mesh({ shadow: false, get: false }); scene.add(m); return m; });
  const [hx, hz] = polar(1.18, 49);
  spin.push(t => puffs.forEach((m, i) => { const q = (t * .12 + i / 4) % 1; m.position.set(hx + 1 + q * 2.5, 10 + q * 6, hz + 1 + Math.sin(q * 6 + i) * .4); m.scale.setScalar(.01 + Math.sin(q * Math.PI) * 1.3); }));
}
{ // windmill
  const g = new THREE.Group(), k = new Kit(), W = '#fff1da';
  k.add(G.tube(1.9, 3.3, 11, 10), W, { p: [0, 4.6, 0] }).add(G.cone(2.5, 2.6, 10), '#e2574c', { p: [0, 11.4, 0] }).add(G.tube(3.0, 3.0, .3, 10), '#c98d56', { p: [0, 3, 0] });
  k.add(G.box(1.4, 2.4, .4), '#7c4a3f', { p: [0, 1.1, 3] }).add(G.box(.9, 1, .3), '#a9dcf0', { p: [0, 6.3, 2.4] }).add(G.tube(.3, .3, 1.6, 10), '#7c4a3f', { p: [0, 9.6, 2.2], r: [Math.PI / 2, 0, 0] });
  g.add(k.mesh());
  const s = new Kit().add(G.ball(.55, 12, 8), '#e2574c');
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), n = Math.sin(a); s.add(G.box(.22, 6.4, .2), '#7c4a3f', { p: [-n * 3.2, c * 3.2, 0], r: [0, 0, a] }).add(G.box(1.35, 4.8, .1), ['#ffd873', '#7cc0e8', '#ffd873', '#7cc0e8'][i], { p: [-n * 3.8 + c * .75, c * 3.8 + n * .75, 0], r: [0, 0, a] }); }
  const sails = s.mesh(); sails.position.set(0, 9.6, 3.1); g.add(sails); spin.push(t => sails.rotation.z = -t * .55);
  plant(g, -.12, 52, .35, 4.4);
}
{ // tractor and trailer of pumpkins
  const k = new Kit(), GR = '#3f9a63', wheel = (x, z, r) => k.add(G.tube(r, r, .7, 20), '#4a4a55', { p: [x, r, z], r: [0, 0, Math.PI / 2] }).add(G.tube(r * .5, r * .5, .78, 14), '#ffd23f', { p: [x, r, z], r: [0, 0, Math.PI / 2] });
  k.add(G.box(1.5, 1.2, 2.8), GR, { p: [0, 1.7, 1.2] }).add(G.box(2, 1.1, 1.8), GR, { p: [0, 1.7, -.9] }).add(G.box(2.1, .25, 2.1), '#ffd23f', { p: [0, 4, -.9] }).add(G.tube(.12, .12, 1.3, 8), '#4a4a55', { p: [.4, 2.9, 1.9] });
  for (const x of [-.85, .85]) for (const z of [-1.7, -.1]) k.add(G.box(.16, 1.9, .16), GR, { p: [x, 3.1, z] });
  for (const x of [-.4, .4]) k.add(G.ball(.2, 10, 8), '#fff3b0', { p: [x, 1.8, 2.65] });
  wheel(-1.25, -1, 1.25); wheel(1.25, -1, 1.25); wheel(-.95, 1.9, .75); wheel(.95, 1.9, .75);
  plant(k.mesh(), .82, 42, 1.1, 3);
}

// Trees, bushes, bales, fences: one drawing each, many copies
const clear = (x, z, pad = 0) => {
  const r = Math.hypot(x, z), a = Math.atan2(z, x);
  if (Math.abs(r - pathR(a)) < 3.4 + pad) return false;
  for (const [la, lr] of [[.42, 44], [1.18, 45], [5.75, 46]]) if (Math.abs(turn(la, a)) * r < 2.2 + pad && r > 24 && r < lr) return false;
  for (const b of BLOCKS) if (Math.hypot(x - b.x, z - b.z) < b.r + pad) return false;
  for (const [fx, fz, t, w, h] of FIELDS) { const dx = x - fx, dz = z - fz, c = Math.cos(t), s = Math.sin(t); if (Math.abs(dx * c - dz * s) < w + .8 + pad && Math.abs(dx * s + dz * c) < h + .8 + pad) return false; }
  return true;
};
const spot = (x, z, s = 1, r = rnd(6.28)) => ({ x, y: height(x, z), z, s, r });
const scatter = (n, r0, r1, pad, s0, s1, block = 0) => { const o = []; for (let i = 0; i < n * 12 && o.length < n; i++) { const [x, z] = polar(rnd(6.283), Math.sqrt(rnd(r0 * r0, r1 * r1))); if (!clear(x, z, pad)) continue; const q = spot(x, z, rnd(s0, s1)); o.push(q); if (block) BLOCKS.push({ x, z, r: block * q.s }); } return o; };
{
  const apple = new Kit().add(G.tube(.32, .5, 3, 9), '#a8714a', { p: [0, 1.3, 0] });
  [[0, 4.6, 0, 2.1], [-1.3, 3.7, .3, 1.5], [1.3, 3.8, -.2, 1.55], [.1, 3.6, 1.1, 1.4], [0, 3.7, -1.2, 1.4]].forEach(([x, y, z, r]) => apple.add(G.ball(r, 18, 12), '#58ad63', { p: [x, y, z], s: [1, .9, 1] }));
  [[-1.2, 4.5, 1.7], [.6, 5.3, 1.75], [1.8, 3.9, 1.2], [.2, 3.6, 2.45], [-2.4, 3.6, 1.1], [-.6, 5, -1.9], [1.5, 4.2, -1.6], [-1.9, 4, -1.2]].forEach(p => apple.add(G.ball(.24, 10, 8), '#ef4f45', { p }));
  const orchard = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const [x, z] = polar(1.62 + i * .16 + (j % 2) * .06, 38.5 + j * 6.4); if (clear(x, z, .5)) { orchard.push(spot(x, z, rnd(.95, 1.25))); BLOCKS.push({ x, z, r: 1.2 }); } }
  scene.add(crowd(apple.geo(), [...orchard, ...scatter(12, 39, 62, 3, 1, 1.4, 1.2)]));
  const round = new Kit().add(G.tube(.3, .42, 3.4, 9), '#a8714a', { p: [0, 1.5, 0] }).add(G.ball(2.2, 20, 14), '#7fc65a', { p: [0, 5, 0], s: [1, 1.15, 1] });
  scene.add(crowd(round.geo(), scatter(26, 40, 98, 2.5, .9, 1.5, 1)));
  const pine = new Kit().add(G.tube(.3, .4, 2, 8), '#94603f', { p: [0, .8, 0] }); [[2.1, 3, 2.7], [1.65, 2.6, 4.4], [1.15, 2.4, 6]].forEach(([r, h, y]) => pine.add(G.cone(r, h, 12), '#3f9270', { p: [0, y, 0] }));
  scene.add(crowd(pine.geo(), scatter(70, 58, 128, 1, 1, 2.1)));
  const bush = new Kit(); [[0, .6, 0, .95], [-.8, .45, .1, .65], [.8, .45, 0, .7]].forEach(([x, y, z, r]) => bush.add(G.ball(r, 14, 10), '#4fa56a', { p: [x, y, z] })); [[.2, 1.2, .7], [-.8, .8, .65], [.9, .8, .6], [-.3, .6, .95]].forEach(p => bush.add(G.ball(.12, 8, 6), '#ff8fb0', { p }));
  scene.add(crowd(bush.geo(), [...scatter(22, 33, 60, .8, .7, 1.4, .9), ...scatter(4, 16, 23, .5, .6, .9, .9)]));
  const bale = new Kit().add(G.tube(1.3, 1.3, 2.1, 20), '#f3cc62', { p: [0, 1.3, 0], r: [0, 0, Math.PI / 2] }); for (const x of [-1.07, 1.07]) for (const r of [.4, .85]) bale.add(G.ring(r, .05), '#c8963a', { p: [x, 1.3, 0], r: [0, Math.PI / 2, 0] });
  const [wx, wz] = polar(4.25, 48), bales = [[4.02, 37], [4.1, 38.5], [4.5, 37], [.2, 40], [.26, 41.5], [4.3, 45], [4.15, 53]].map(([a, r]) => { const [x, z] = polar(a, r); BLOCKS.push({ x, z, r: 1.6 }); return spot(x, z, 1); });
  scene.add(crowd(bale.geo(), bales));

  const rail = new Kit(), W = '#fff6e6'; // white picket fence, one panel
  for (let i = 0; i < 5; i++) rail.add(G.box(.26, 1.35, .1), W, { p: [i * .52 - 1.04, .72, 0], line: '#8a7f78' }).add(G.cone(.18, .28, 4), W, { p: [i * .52 - 1.04, 1.52, 0], r: [0, .785, 0], s: [1, 1, .4], line: '#8a7f78' });
  for (const y of [.45, 1.05]) rail.add(G.box(2.62, .16, .1), W, { p: [0, y, -.1], line: '#8a7f78' });
  const panels = []; for (let a = 0; a < 6.283;) { const r = pathR(a) + 5.2, [x, z] = polar(a, r), da = 2.62 / r, q = Math.hypot(...polar(a + .01, pathR(a + .01) + 5.2).map((v, i) => v - [x, z][i])); const [x2, z2] = polar(a + .01, pathR(a + .01) + 5.2);
    if ([.42, 1.18, 5.75].every(l => Math.abs(turn(l, a)) * r > 3) && !(a > 1.5 && a < 1.62) && !(a > 3.8 && a < 3.95) && !(a > 5 && a < 5.35)) panels.push({ x, y: height(x, z) - .05, z, s: 1, r: -Math.atan2(z2 - z, x2 - x) }); a += da * .985; }
  scene.add(crowd(rail.geo(), panels));

  // Vegetable rows and a scarecrow
  const cab = new Kit().add(G.ball(.5, 12, 8), '#8fd06a', { p: [0, .35, 0] }); for (let i = 0; i < 5; i++) { const a = i * 1.257; cab.add(G.ball(.38, 10, 7), '#5fb35e', { p: [Math.cos(a) * .45, .24, Math.sin(a) * .45], s: [1, .55, 1] }); }
  const pum = new Kit(); for (let i = 0; i < 6; i++) { const a = i * 1.047; pum.add(G.ball(.42, 12, 8), '#f58b2e', { p: [Math.cos(a) * .32, .42, Math.sin(a) * .32], s: [1, 1.05, 1] }); } pum.add(G.tube(.06, .1, .35, 6), '#5d8f3a', { p: [0, .95, 0] });
  const car = new Kit().add(G.cone(.24, .7, 10), '#f58b2e', { p: [0, .12, 0], r: [Math.PI, 0, 0] }); for (const a of [-.5, 0, .5]) car.add(new THREE.CapsuleGeometry(.07, .6, 3, 6), '#5fb35e', { p: [Math.sin(a) * .3, .75, a * .2], r: [0, 0, -a] });
  const rowsOf = ([x, z, t, w, h], lines, gap) => { const o = []; for (const i of lines) for (let v = -h + 1; v < h - .6; v += gap) { const u = (i * 2) - .5, c = Math.cos(t), s = Math.sin(t); o.push(spot(x + u * c + v * s, z - u * s + v * c, rnd(.85, 1.2))); } return o; };
  scene.add(crowd(cab.geo(), rowsOf(FIELDS[0], [-4, -3, -2], 1.9)), crowd(pum.geo(), rowsOf(FIELDS[0], [0, 1], 2.3)), crowd(car.geo(), [...rowsOf(FIELDS[0], [3, 4], 1.1), ...rowsOf(FIELDS[2], [-1, 0], 1.1)]), crowd(cab.geo(), rowsOf(FIELDS[2], [1, 2, -2], 1.8)));
  const sc = new Kit().add(G.tube(.1, .12, 4.4, 8), '#a8714a', { p: [0, 1.9, 0] }).add(G.tube(.08, .08, 3.4, 8), '#a8714a', { p: [0, 2.9, 0], r: [0, 0, Math.PI / 2] }).add(G.tube(.42, .62, 1.6, 12), '#5f8fd0', { p: [0, 2.5, 0] }).add(G.tube(.24, .24, 2.6, 10), '#5f8fd0', { p: [0, 2.9, 0], r: [0, 0, Math.PI / 2] })
    .add(G.ball(.5, 16, 12), '#f7dfa6', { p: [0, 3.9, 0] }).add(G.tube(.95, .95, .1, 18), '#d9a441', { p: [0, 4.2, 0] }).add(G.cone(.55, .9, 14), '#d9a441', { p: [0, 4.65, 0] }).add(G.box(.4, .4, .1), '#e2574c', { p: [.15, 2.3, .55] });
  for (const s of [-1, 1]) sc.add(G.ball(.07, 8, 6), '#4a3a33', { p: [s * .18, 3.95, .45] }).add(G.cone(.2, .5, 6), '#f3cc62', { p: [s * 1.6, 2.9, 0], r: [0, 0, s * 1.57] });
  plant(sc.mesh(), 3.38, 42.5, 0, .8);
}
{ // sunflowers, wheat, small flowers, grass, reeds
  const sf = new Kit().add(G.tube(.07, .09, 3, 7), '#4f9a4a', { p: [0, 1.4, 0] }).add(G.ball(.5, 10, 6), '#5fb35e', { p: [.45, 1.3, 0], s: [1, .16, .5], r: [0, 0, .5] }).add(G.ball(.5, 10, 6), '#5fb35e', { p: [-.45, 1.7, 0], s: [1, .16, .5], r: [0, 0, -.5] });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; sf.add(G.ball(.3, 6, 4), i % 2 ? '#ffc72e' : '#ffd84a', { p: [Math.cos(a) * .62, 3 + Math.sin(a) * .62, .12], s: [1.05, .5, .3], r: [0, 0, a] }); }
  sf.add(G.ball(.46, 14, 10), '#8a5230', { p: [0, 3, .16], s: [1, 1, .45] });
  const sunny = []; for (const [a0, a1] of [[1.5, 1.62], [5.02, 5.34], [2.02, 2.42], [.68, 1.02], [-.42, -.2]]) for (let a = a0; a < a1; a += .042) for (const e of [6.5, 8.1]) { const [x, z] = polar(a + rnd(-.01, .01), pathR(a) + e + rnd(-.3, .3)); if (clear(x, z)) sunny.push({ ...spot(x, z, rnd(.85, 1.2)), r: -a - Math.PI / 2 + rnd(-.3, .3) }); }
  scene.add(crowd(sf.geo(), sunny, { mat: MAT.leafy, line: MAT.leafyLine }));
  const wh = new Kit(); for (let i = 0; i < 5; i++) { const x = (i - 2) * .2, l = x * .5; wh.add(G.tube(.025, .035, 1.2, 5), '#d9b04a', { p: [x + l * .4, .6, (i % 2) * .2], r: [0, 0, -l] }).add(G.ball(.12, 5, 4), '#f5cf5e', { p: [x + l * 1.1, 1.3, (i % 2) * .2], s: [.8, 2.2, .8], r: [0, 0, -l] }); }
  const [x0, z0, t, w, h] = FIELDS[1], wheat = []; for (let u = -w + .4; u < w; u += .95) for (let v = -h + .4; v < h; v += .8) { const c = Math.cos(t), s = Math.sin(t), x = x0 + u * c + v * s, z = z0 - u * s + v * c; if (bales_(x, z)) wheat.push(spot(x, z, rnd(.9, 1.25))); }
  scene.add(crowd(wh.geo(), wheat, { mat: MAT.leafy, line: null, shadow: false }));
  const fl = (petal, mid, tulip) => { const k = new Kit().add(G.tube(.03, .03, .6, 5), '#4f9a4a', { p: [0, .3, 0] }); if (tulip) k.add(G.ball(.17, 9, 7), petal, { p: [0, .68, 0], s: [1, 1.25, 1] }).add(G.cone(.1, .2, 5), petal, { p: [.08, .88, 0] }).add(G.cone(.1, .2, 5), petal, { p: [-.08, .88, 0] }); else { for (let i = 0; i < 6; i++) { const a = i * 1.047; k.add(G.ball(.13, 6, 4), petal, { p: [Math.cos(a) * .17, .64, Math.sin(a) * .17], s: [1, .4, 1] }); } k.add(G.ball(.1, 8, 6), mid, { p: [0, .68, 0] }); } return k.geo(); };
  const bunch = (n, r0, r1) => { const o = []; while (o.length < n) { const [cx, cz] = polar(rnd(6.283), Math.sqrt(rnd(r0 * r0, r1 * r1))); for (let i = 0; i < 6; i++) { const x = cx + rnd(-1.6, 1.6), z = cz + rnd(-1.6, 1.6); if (clear(x, z, -.4)) o.push(spot(x, z, rnd(.8, 1.35))); } } return o; };
  [['#fffaf0', '#ffc72e'], ['#ff8fb0', '#ffe27a'], ['#ef4f45', '', 1], ['#a884e0', '#ffe27a']].forEach(([p, m, tu]) => scene.add(crowd(fl(p, m, tu), bunch(95, 8, 58), { mat: MAT.leafy, line: MAT.leafyLine, shadow: false })));
  const tuft = new Kit(); [[-.16, .35, .4], [0, 0, .62], [.16, -.35, .45]].forEach(([x, a, H]) => tuft.add(G.cone(.07, H, 4), '#5fae5c', { p: [x, H / 2, 0], r: [0, 0, a] }));
  scene.add(crowd(tuft.geo(), scatter(1500, 4, 66, -.7, .7, 1.5), { mat: MAT.leafy, line: null, shadow: false }));
  const reed = new Kit(); [[-.2, 1.7, .1], [.1, 2.1, -.05], [.35, 1.5, -.14]].forEach(([x, H, a]) => reed.add(G.tube(.035, .05, H, 5), '#4f9a4a', { p: [x, H / 2, 0], r: [0, 0, a] }).add(new THREE.CapsuleGeometry(.1, .35, 3, 8), '#8a5230', { p: [x - a * H * .5, H, 0], r: [0, 0, a] }));
  const reeds = []; for (const a of [.3, .5, .62, 2.6, 2.8, 3.0, 4.4, 4.55]) { const x = POND.x + Math.cos(a) * (POND.r - .3), z = POND.z + Math.sin(a) * (POND.r - .3); reeds.push(spot(x, z, rnd(.8, 1.15))); }
  scene.add(crowd(reed.geo(), reeds, { mat: MAT.leafy, line: MAT.leafyLine }));
}
function bales_(x, z) { return BLOCKS.every(b => Math.hypot(x - b.x, z - b.z) > b.r); }

// Pond, ducks and lily pads
const waterY = height(POND.x + POND.r + 2, POND.z) - .5;
{
  const w = new THREE.Mesh(new THREE.CircleGeometry(POND.r + .5, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { t: { value: crayTex }, uT: clock }, vertexShader: 'varying vec2 v; void main(){ v = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D t; uniform float uT; void main(){ float r = length(v), w = texture2D(t, v*.11 + vec2(uT*.006,0.)).r;
      float rip = sin(r*3.2 - uT*1.1 + w*2.5 + sin(atan(v.y,v.x)*3.)*1.2); vec3 c = mix(vec3(.33,.68,.88), vec3(.45,.77,.93), smoothstep(-.3,.5,sin(v.x*.5+v.y*.4+w)));
      c = mix(c, vec3(.88,.97,1.), smoothstep(.93,.99,rip)*.8); c = mix(c, vec3(1.), smoothstep(.45,1.,w)*.4); gl_FragColor = vec4(c,1.); }`,
  })); w.position.set(POND.x, waterY, POND.z); scene.add(w); inner.push(w);
  const pad = new Kit().add(new THREE.CylinderGeometry(.75, .75, .08, 18, 1, false, .3, 5.7), '#5fb35e'); scene.add(crowd(pad.geo(), [[3, 4.5], [4.2, 3.2], [-4.6, -3.4], [-3.4, -4.4], [-5.4, -1.8]].map(([x, z]) => ({ x: POND.x + x, y: waterY + .05, z: POND.z + z, s: rnd(.8, 1.2), r: rnd(6) }))));
  const duck = s => { const c = s > .8 ? '#fffdf5' : '#ffdc4d', L = s > .8 ? '#8a7f78' : undefined; const m = new Kit().add(G.ball(.7, 16, 12), c, { p: [0, .3, 0], s: [.75, .6, 1.1], line: L }).add(G.cone(.3, .6, 10), c, { p: [0, .5, -.8], r: [-1, 0, 0], line: L }).add(G.ball(.36, 14, 10), c, { p: [0, 1, .55], line: L }).add(G.tube(.2, .28, .6, 10), c, { p: [0, .65, .5], line: L }).add(G.ball(.2, 10, 8), '#f58b2e', { p: [0, .93, .95], s: [1, .45, 1.2] }).add(G.ball(.06, 8, 6), '#3a3340', { p: [.2, 1.1, .8] }).add(G.ball(.06, 8, 6), '#3a3340', { p: [-.2, 1.1, .8] }).mesh(); m.scale.setScalar(s); scene.add(m); return m; };
  const ducks = [1.15, 1.05, .55, .55, .5].map(duck); inner.push(...ducks);
  spin.push(t => ducks.forEach((d, i) => { const a = -t * .16 + [0, .5, .95, 1.22, 1.48][i], r = 4.6 + Math.sin(a * 2) * .7; d.position.set(POND.x + Math.cos(a) * r, waterY - .06 + Math.sin(t * 2 + i) * .04, POND.z + Math.sin(a) * r); d.rotation.set(0, Math.PI - a, Math.sin(t * 2.4 + i) * .06); }));
}
// Animals that potter about
const critters = [];
{
  const sheep = new Kit(); [[0, 1.15, 0, .85], [0, 1.2, .55, .62], [0, 1.2, -.6, .65], [.35, 1.3, .1, .6], [-.35, 1.3, .1, .6], [0, 1.6, 0, .6]].forEach(([x, y, z, r]) => sheep.add(G.ball(r, 14, 10), '#fffaf0', { p: [x, y, z], line: '#8a7f78' }));
  sheep.add(G.ball(.38, 14, 10), '#5b4a55', { p: [0, 1.4, 1.2], s: [.85, 1.05, 1] }).add(G.ball(.3, 10, 8), '#fffaf0', { p: [0, 1.75, 1.05], line: '#8a7f78' }); for (const s of [-1, 1]) sheep.add(G.ball(.16, 8, 6), '#5b4a55', { p: [s * .42, 1.45, 1.1], s: [1.4, .6, .7] }).add(G.ball(.095, 10, 8), '#fffaf0', { p: [s * .16, 1.5, 1.5], line: '#5b4a55' }).add(G.ball(.05, 8, 6), '#2f2533', { p: [s * .16, 1.49, 1.58] }).add(G.tube(.1, .1, .7, 7), '#5b4a55', { p: [s * .35, .33, .45] }).add(G.tube(.1, .1, .7, 7), '#5b4a55', { p: [s * .35, .33, -.5] });
  const cow = new Kit().add(G.ball(1, 18, 14), '#fffaf0', { p: [0, 1.75, 0], s: [.85, .85, 1.45], line: '#7a6a68' }); [[.6, 2.1, .4, .42], [-.62, 1.8, -.4, .5], [.55, 1.6, -.8, .36], [-.3, 2.45, .5, .4]].forEach(([x, y, z, r]) => cow.add(G.ball(r, 12, 9), '#6a4b43', { p: [x, y, z], s: [.6, 1, 1] }));
  cow.add(G.ball(.52, 16, 12), '#fffaf0', { p: [0, 2.35, 1.6], s: [.85, 1, .95], line: '#7a6a68' }).add(G.ball(.4, 14, 10), '#ffb0b8', { p: [0, 2.05, 2], s: [1, .7, .7] }); for (const s of [-1, 1]) { cow.add(G.ball(.07, 8, 6), '#3a3340', { p: [s * .22, 2.55, 2.02] }).add(G.ball(.24, 9, 7), '#6a4b43', { p: [s * .6, 2.55, 1.45], s: [1.3, .6, .5] }).add(G.cone(.09, .35, 7), '#f3dca0', { p: [s * .28, 2.95, 1.45], r: [0, 0, -s * .4] }); for (const z of [-.8, .8]) cow.add(G.tube(.17, .15, 1.3, 8), '#fffaf0', { p: [s * .45, .62, z], line: '#7a6a68' }).add(G.tube(.18, .18, .22, 8), '#6a4b43', { p: [s * .45, .1, z] }); }
  const hen = new Kit().add(G.ball(.4, 14, 10), '#f0a45a', { p: [0, .5, 0], s: [.8, .85, 1.1] }).add(G.ball(.24, 12, 8), '#f0a45a', { p: [0, .95, .3] }).add(G.cone(.24, .5, 8), '#d97c36', { p: [0, .72, -.42], r: [-.7, 0, 0] }).add(G.cone(.08, .2, 6), '#ffd23f', { p: [0, .93, .58], r: [1.57, 0, 0] }).add(G.ball(.1, 8, 6), '#ef4f45', { p: [0, 1.2, .28], s: [.5, 1, 1.3] }); for (const s of [-1, 1]) hen.add(G.tube(.03, .03, .25, 5), '#ffd23f', { p: [s * .12, .12, 0] }).add(G.ball(.045, 6, 5), '#3a3340', { p: [s * .13, 1, .48] });
  const herd = (kit, homes, roam, hop, sp) => homes.forEach(([a, r]) => { const m = kit.mesh(), [x, z] = polar(a, r); m.position.set(x, 0, z); m.rotation.y = rnd(6); scene.add(m); critters.push({ m, hx: x, hz: z, roam, hop, sp, gx: x, gz: z, wait: rnd(4), ph: rnd(6) }); });
  herd(sheep, [[.2, 17], [5.9, 18], [5.4, 15], [1.2, 19], [4.9, 19]], 4, .22, 1.1);
  herd(cow, [[2.2, 20], [3.6, 20]], 3, .06, .8);
  herd(hen, [[.62, 38], [.7, 37], [.55, 39.5], [1, 38]], 2.4, .12, 1.4);
}
function potter(dt, t) {
  for (const c of critters) {
    const { m } = c, dx = c.gx - m.position.x, dz = c.gz - m.position.z, d = Math.hypot(dx, dz); let y = 0, nod = 0;
    if (c.wait > 0) { c.wait -= dt; nod = Math.max(0, Math.sin(t * 1.3 + c.ph)) * .16; if (c.wait <= 0) { const [x, z] = polar(Math.random() * 6.28, Math.random() * c.roam); c.gx = c.hx + x; c.gz = c.hz + z; if (!clear(c.gx, c.gz, -.5)) { c.gx = c.hx; c.gz = c.hz; } } }
    else if (d < .2) c.wait = 2 + Math.random() * 6;
    else { m.rotation.y += turn(m.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 4); m.position.x += Math.sin(m.rotation.y) * c.sp * dt; m.position.z += Math.cos(m.rotation.y) * c.sp * dt; y = Math.abs(Math.sin(t * 7 + c.ph)) * c.hop; }
    m.position.y = height(m.position.x, m.position.z) + y; m.rotation.x = nod;
  }
}
{ // butterflies
  const flies = ['#ffb52e', '#ff8fb0', '#7cc0e8', '#a884e0', '#fffaf0', '#ff8fb0', '#ffb52e'].map((c, i) => { const g = new THREE.Group(), w = [-1, 1].map(s => { const p = new THREE.Group(); p.add(new Kit().add(G.ball(.2, 10, 6), c, { p: [s * .2, 0, .08], s: [1, .08, 1.1] }).add(G.ball(.14, 10, 6), c, { p: [s * .15, 0, -.18], s: [1, .08, 1] }).mesh({ shadow: false })); g.add(p); return p; }); g.scale.setScalar(.75); scene.add(g); return { g, w, a: i * .9, r: 21 + (i % 3) * 5 }; });
  spin.push((t, dt, focus) => flies.forEach((f, i) => { const a = (focus || 0) + (i - 3) * .13 + Math.sin(t * .3 + i * 2) * .1, r = f.r + Math.sin(t * .5 + i) * 1.5, [x, z] = polar(a, r); f.g.position.set(x, height(x, z) + 1.8 + Math.sin(t * 1.7 + i * 2) * .7, z); f.g.rotation.y = t * .5 + i; f.w[0].rotation.z = -Math.sin(t * 13 + i) * .9; f.w[1].rotation.z = Math.sin(t * 13 + i) * .9; }));
}
