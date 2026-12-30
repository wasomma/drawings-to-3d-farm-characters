// ---------- The town: a village green with a ring street, shops, homes, a playground and a pond, and the farm round the edge ----------
const scene = new THREE.Scene();
const HAZE = new THREE.Color('#dff1ee'); scene.fog = new THREE.Fog(HAZE, 120, 340);
scene.add(new THREE.HemisphereLight('#ffffff', '#e6ecca', 2.3));
const SUN_DIR = V(.62, 1.1, .3).normalize();
const sun = new THREE.DirectionalLight('#fff0cf', 1.95); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .06; sun.shadow.bias = -.0004; sun.shadow.camera.near = 1; sun.shadow.camera.far = 240;
const shade = half => { const c = sun.shadow.camera; if (c.right === half) return; c.left = c.bottom = -half; c.right = c.top = half; c.updateProjectionMatrix(); }; shade(30); // a wider view needs a wider patch of shadow
scene.add(sun, sun.target);

// The street plan. Angles run round the green, r is the distance from its middle.
const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
const RING = 31, LOOP = 66, STEP = Math.PI / 12, LANES = [4, 8, 12, 15, 19, 22].map(i => i * STEP);
const SHOPS = [-.22, .04, .30, .56, .82], INNER = [1.38, 1.76, 4.26, 4.64], OUTER = [1.3, 1.68, 4.3, 4.72, 5.02, 5.34, 5.7], PUB = 5.2, ICES = 5.56; // shops at r 45, homes at r 46 and r 80
const at_ = (a, r) => { const [x, z] = polar(a, r); return { x, z }; };
const POND = { ...at_(3.53, 50), r: 8.2 }, PLAY = { ...at_(2.62, 49.5), r: 14 };
const FARM = { ...at_(2.3, 86), a: 2.3 }, fs = Math.sin(FARM.a), fc = Math.cos(FARM.a); // the farmyard has its own coordinates: u across, v toward town
const inFarm = (u, v) => ({ x: FARM.x - fs * u - fc * v, z: FARM.z + fc * u - fs * v }), farmUV = (x, z) => [-fs * (x - FARM.x) + fc * (z - FARM.z), -fc * (x - FARM.x) - fs * (z - FARM.z)];
const COWS = [-29, -10, -12, 13], PIGS = [10, 27, 0, 13.5], within = ([a, b, c, d], u, v, pad = 0) => u > a - pad && u < b + pad && v > c - pad && v < d + pad; // paddock and pig pen: u from, to, v from, to
const yardOff = (x, z) => { const [u, v] = farmUV(x, z); return Math.max(Math.abs(u) - 8.4, Math.abs(v) - 9.5); };
const FIELDS = [ // x, z, turn, half-width, half-depth, soil(0) or wheat(1)
  [...polar(2.98, 87), -2.98, 8, 11, 0], [...polar(3.62, 90), -3.62, 9, 14, 1], [...polar(1.57, 57), -1.57, 3.6, 7, 0],
];
const PATHS = [...LANES.map(a => [a, RING, LOOP, 1.9]), ...INNER.map(a => [a, RING, 41, .95]), ...OUTER.map(a => [a, LOOP, 75, .95]), [2.3, LOOP, 80, 2.5], [2.62, RING, 38, 1.9], [3.53, RING, 40, 1.3]]; // angle, from, to, half-width
const road = (x, z) => { // how far off the nearest street or path; negative means standing on it
  const r = Math.hypot(x, z); let d = Math.min(Math.abs(r - RING) - 3.1, Math.abs(r - LOOP) - 2.6);
  for (const [a, r0, r1, w] of PATHS) { const u = x * Math.cos(a) + z * Math.sin(a), v = -x * Math.sin(a) + z * Math.cos(a); d = Math.min(d, Math.hypot(v, u - clamp(u, r0, r1)) - w); }
  return Math.min(d, yardOff(x, z));
};
const ridge = a => 7 + 4 * Math.sin(3 * a + 1) + 3 * Math.sin(5 * a + 2.2) + 2 * Math.sin(8 * a);
function height(x, z) {
  const r = Math.hypot(x, z), a = Math.atan2(z, x), pd = Math.hypot(x - POND.x, z - POND.z);
  const h = .4 * Math.sin(x * .09 + 1) * Math.cos(z * .08) * smooth(26, 38, r) + smooth(98, 150, r) * ridge(a) + smooth(145, 200, r) * (8 + 7 * Math.sin(4 * a + .5));
  return h - 1.3 * (1 - smooth(POND.r - 3, POND.r + 1.2, pd));
}

// Ground: painted in the shader so edges stay crisp and waxy up close.
{
  const g = new THREE.PlaneGeometry(480, 480, 220, 220).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const m = new THREE.MeshToonMaterial({ gradientMap: ramp });
  const f = n => n.toFixed(3);
  m.onBeforeCompile = s => {
    s.uniforms.tCray = { value: crayTex };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tCray; varying vec2 vG;
      vec3 C(float r, float g, float b){ return pow(vec3(r,g,b)/255., vec3(2.2)); }
      float seg(vec2 p, vec2 a, vec2 b){ vec2 q=p-a, d=b-a; return length(q - d*clamp(dot(q,d)/dot(d,d),0.,1.)); }`)
      .replace('#include <color_fragment>', `
        float fine = texture2D(tCray, vG*.21).r, mid = texture2D(tCray, vG.yx*.045+.3).r, big = texture2D(tCray, vG*.011).r;
        float R = length(vG), A = atan(vG.y, vG.x), wob = (mid-.4)*1.5 + (fine-.4)*.35;
        vec3 c = mix(C(116.,190.,104.), C(143.,206.,112.), smoothstep(.3,.5,big+wob*.05));
        // patchwork hills
        float far = smoothstep(100.,103.,R + wob*2.);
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
        // the ring street, the loop road, and every lane and garden path
        float d = min(abs(R - ${f(RING)}) - 3.1, abs(R - ${f(LOOP)}) - 2.6);
        ${PATHS.map(([a, r0, r1, w]) => { const p = polar(a, r0), q = polar(a, r1); return `d = min(d, seg(vG, vec2(${f(p[0])},${f(p[1])}), vec2(${f(q[0])},${f(q[1])})) - ${f(w)});`; }).join('')}
        // paving in front of the shops, and soft bark under the playground
        float sa = abs(atan(sin(A - .3), cos(A - .3))), sq = max((sa - .69)*R, max(33. - R, R - 41.)) + wob*.12, tile = min(abs(fract(R*.42) - .5), abs(fract(A*17. + floor(R*.42)*.5) - .5));
        float sb = abs(atan(sin(A - 5.38), cos(A - 5.38))); sq = min(sq, max((sb - .34)*R, max(33. - R, R - 41.)) + wob*.12);
        c = mix(mix(C(214.,196.,190.), mix(C(244.,228.,212.), C(236.,212.,198.), step(.5, fract(floor(R*.42)*.37 + floor(A*17. + floor(R*.42)*.5)*.61))), smoothstep(.02,.07,tile + fine*.04)), c, smoothstep(-.08,.08,sq));
        float pg = length(vG - vec2(${f(PLAY.x)},${f(PLAY.z)})) - ${f(PLAY.r)} + wob*.6 + sin(atan(vG.y-(${f(PLAY.z)}), vG.x-(${f(PLAY.x)}))*5.)*.6; c = mix(mix(C(236.,170.,112.), C(246.,194.,138.), smoothstep(.3,.6,mid)), c, smoothstep(-.08,.08,pg)); c = mix(C(180.,112.,66.), c, smoothstep(.0,.16,abs(pg)));
        { vec2 q = vG - vec2(${f(FARM.x)},${f(FARM.z)}); q = vec2(dot(q, vec2(${f(-fs)},${f(fc)})), dot(q, vec2(${f(-fc)},${f(-fs)}))); d = min(d, length(max(abs(q) - vec2(6.4,7.5), 0.)) - 2.); } // the farmyard
        d += wob*.4;
        vec3 dirt = mix(C(240.,214.,166.), C(228.,194.,140.), smoothstep(.35,.6,mid)); float street = 1. - smoothstep(-.1,.1,min(abs(R - ${f(RING)}) - 3.1, abs(R - ${f(LOOP)}) - 2.6) + wob*.4);
        dirt = mix(dirt, mix(C(232.,214.,206.), C(218.,198.,192.), smoothstep(.35,.6,mid)), street);
        c = mix(dirt, c, smoothstep(-.08,.08,d)); c = mix(C(158.,122.,96.), c, smoothstep(.0,.16,abs(d - .02)));
        c = mix(vec3(1.,.99,.94), c, 1. - street*(1. - smoothstep(-.03,.05,max(abs(abs(R - ${f(RING)}) - 2.55) - .1, -1.))));
        // zebra crossings from the shops, the homes and the playground to the green
        ${[.3, 1.57, 2.62, 4.45, 5.38].map(a => `{ float w = atan(sin(A - (${f(a)})), cos(A - (${f(a)})))*R; c = mix(vec3(1.), c, smoothstep(-.05,.06,max(max(abs(w) - 2.6, abs(R - ${f(RING)}) - 2.3), abs(fract(w*.77) - .5)/.77 - .36) + wob*.05)); }`).join('')}
        { // the farm: lush paddock, straw round the hen house, and a good deep puddle of mud
          vec2 q = vG - vec2(${f(FARM.x)},${f(FARM.z)}); q = vec2(dot(q, vec2(${f(-fs)},${f(fc)})), dot(q, vec2(${f(-fc)},${f(-fs)})));
          float cw = max(abs(q.x + 19.5) - 9.5, abs(q.y - .5) - 12.5) + wob*.3; c = mix(mix(C(150.,214.,104.), C(124.,198.,96.), smoothstep(.3,.6,mid)), c, smoothstep(-.2,.2,cw));
          float st = length((q - vec2(16.5,-6.5))*vec2(1.,1.5)) - 7. + wob*.8; c = mix(mix(C(244.,220.,140.), C(230.,196.,110.), smoothstep(.3,.6,fine)), c, smoothstep(-.3,.3,st));
          float pn = max(abs(q.x - 18.5) - 8.5, abs(q.y - 6.75) - 6.75) + wob*.3; c = mix(mix(C(206.,164.,112.), C(190.,146.,98.), smoothstep(.35,.6,mid)), c, smoothstep(-.12,.12,pn));
          float mu = length((q - vec2(17.,7.5))*vec2(1.,1.35)) - 4.6 + wob*.7 + sin(atan(q.y - 7.5, q.x - 17.)*4.)*.4; vec3 mc = mix(C(134.,90.,62.), C(156.,108.,76.), smoothstep(.35,.6,mid)); mc = mix(mc, C(214.,190.,176.), smoothstep(.62,.8,big + fine*.3)*.6); c = mix(mc, c, smoothstep(-.1,.1,mu)); c = mix(C(104.,68.,48.), c, smoothstep(0.,.16,abs(mu)));
        }
        // sandy pond edge
        float pd = length(vG - vec2(${f(POND.x)},${f(POND.z)})) - ${f(POND.r + .1)} + wob*.5; c = mix(C(238.,214.,150.), c, smoothstep(-.1,.1,pd));
        if (R < 28.) { // mown oval, straw-coloured pitch and white creases
          vec2 q = vec2(dot(vG, vec2(cos(-.35), sin(-.35))), dot(vG, vec2(sin(-.35), -cos(-.35))));
          vec3 o = mix(C(104.,184.,92.), C(140.,208.,112.), smoothstep(-.12,.12, sin(q.x*.785) + wob*.12)); o = mix(o, C(126.,196.,104.), smoothstep(22.6,22.9,R + wob*.2));
          float pt = max(abs(q.x) - 10.6, abs(q.y) - 1.75) + wob*.22; o = mix(mix(C(232.,208.,146.), C(214.,184.,120.), smoothstep(.3,.6,mid)), o, smoothstep(-.06,.06,pt));
          float cr = min(max(abs(abs(q.x)-8.5)-.07, abs(q.y)-1.75), max(abs(abs(q.x)-6.7)-.07, abs(q.y)-2.6)); cr = min(cr, max(abs(abs(q.y)-1.75)-.07, abs(abs(q.x)-8.3)-1.6));
          o = mix(vec3(1.), o, smoothstep(-.02,.05,cr + wob*.035)); c = mix(o, c, smoothstep(-.1,.1, R - 25.2 + wob*.3)); }
        diffuseColor.rgb = mix(c*(1.05-.1*(1.-fine)), vec3(1.,.98,.9), smoothstep(.42,.98,fine)*.4);`);
  };
  const land = new THREE.Mesh(g, m); land.receiveShadow = true; land.name = 'land'; scene.add(land);
}

// Sky, sun and clouds
{
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), new THREE.ShaderMaterial({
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
  g.position.set(283, 62, 181); g.scale.setScalar(.9); g.lookAt(0, 10, 0); scene.add(g); spin.push(t => rays.rotation.z = t * .06); return g;
})();
const clouds = [];
for (let i = 0; i < 13; i++) {
  const k = new Kit(), n = 4 + i % 3;
  for (let j = 0; j < n; j++) { const q = j / (n - 1) - .5; k.add(G.ball(1, 16, 12), '#ffffff', { p: [q * 11, Math.cos(q * 3) * 1.6 + rnd(-.3, .3), rnd(-1.2, 1.2)], s: [rnd(2.8, 3.8), rnd(2.2, 3.1) * (1 - Math.abs(q) * .5), 2.4], line: '#8db9d8' }); }
  k.add(G.ball(1, 16, 10), '#ffffff', { p: [0, -.2, 0], s: [7.6, 1.5, 2.4], line: '#8db9d8' });
  const m = k.mesh({ shadow: false, get: false }), a = i / 13 * Math.PI * 2 + .25;
  m.userData = { a, r: rnd(170, 225), y: rnd(46, 84) }; m.scale.setScalar(rnd(1.1, 2)); scene.add(m); clouds.push(m);
}
spin.push(t => clouds.forEach(m => { const { a, r, y } = m.userData, q = a - t * .004; m.position.set(Math.cos(q) * r, y + Math.sin(t * .3 + a * 5) * .5, Math.sin(q) * r); m.lookAt(0, y, 0); }));

const BLOCKS = [{ x: POND.x, z: POND.z, r: POND.r + .4 }]; // round things nobody walks through
const TALL = []; // things that can get between the camera and whoever it is following
const POSTS = []; // thin things the camera would rather look past
const PERCH = []; // good spots for a magpie
const plant = (obj, a, r, face = 0, block = 0, tall = 0) => { const [x, z] = polar(a, r); obj.position.set(x, height(x, z), z); obj.rotation.y = -a - Math.PI / 2 + face; scene.add(obj); if (block) BLOCKS.push({ x, z, r: block }); if (tall) TALL.push({ x, z, r: block + .8, h: tall }); return obj; };
const farmSet = (obj, u, v, face = 0, block = 0, tall = 0) => { const p = inFarm(u, v), a = Math.atan2(p.z, p.x); return plant(obj, a, Math.hypot(p.x, p.z), a - FARM.a + face, block, tall); }; // same, in farmyard coordinates
// Built facing +z; plant() turns the front toward the green.
const build = (obj, a, r, { wide = 3, deep = 5.2, h = 12, perch = [], face = 0 } = {}) => { // a long building is two round blocks side by side
  plant(obj, a, r, face); obj.updateMatrixWorld(true); for (const s of [-1, 1]) { const p = obj.localToWorld(V(s * wide, 0, 0)); BLOCKS.push({ x: p.x, z: p.z, r: deep }); TALL.push({ x: p.x, z: p.z, r: deep + 1.2, h }); }
  for (const p of perch) PERCH.push(obj.localToWorld(V(...p))); return obj;
};
const WHITE = '#fff6e6', GLASS = '#a9dcf0', PINKS = ['#ff8fb0', '#ef4f45', '#ffd23f'];
const frame = (k, x, y, z, w, h, box) => { k.add(G.box(w + .5, h + .5, .22), WHITE, { p: [x, y, z] }).add(G.box(w, h, .22), GLASS, { p: [x, y, z + .06] }).add(G.box(.13, h, .1), WHITE, { p: [x, y, z + .2] }).add(G.box(w, .13, .1), WHITE, { p: [x, y, z + .2] }); if (box) { k.add(G.box(w + .5, .5, .6), box, { p: [x, y - h / 2 - .4, z + .3] }); for (let i = 0; i < 4; i++) k.add(G.ball(.27, 8, 6), PINKS[(i + Math.round(x + 9)) % 3], { p: [x + (i - 1.5) * w * .29, y - h / 2 + .02, z + .42] }); } };
const door = (k, x, z, c, h = 6.4, w = 3) => k.add(G.box(w + .6, h + .3, .25), WHITE, { p: [x, h / 2, z] }).add(G.box(w, h, .3), c, { p: [x, h / 2, z + .06] }).add(G.box(w * .6, h * .28, .2), GLASS, { p: [x, h * .72, z + .16] }).add(G.ball(.18, 8, 6), '#ffd23f', { p: [x + w * .33, h * .42, z + .3] }).add(G.box(w + 1.6, .35, 1.4), '#d9c9bb', { p: [x, .1, z + .7] });

function home({ kind, wall, roof, door: D, trim }) {
  const k = new Kit();
  if (kind === 'gable') { // pointed front, chimney, round attic window
    k.add(prism([[-6, -1], [6, -1], [6, 7], [0, 12.2], [-6, 7]], 9), wall); for (const s of [1, -1]) k.add(G.box(8.9, .5, 10.6), roof, { p: [s * 3.45, 9.45, 0], r: [0, 0, -s * .714] });
    door(k, 0, 4.5, D); for (const x of [-4.1, 4.1]) frame(k, x, 3.9, 4.5, 1.8, 2.3, trim); k.add(G.tube(.95, .95, .3, 20), WHITE, { p: [0, 9, 4.5], r: [Math.PI / 2, 0, 0] }).add(G.tube(.7, .7, .4, 20), GLASS, { p: [0, 9, 4.52], r: [Math.PI / 2, 0, 0] });
    k.add(G.box(1.5, 4.2, 1.5), '#d9705a', { p: [3.4, 11.4, -1.6] }).add(G.box(1.9, .5, 1.9), WHITE, { p: [3.4, 13.4, -1.6] });
  } else if (kind === 'porch') { // long low roof, veranda and a little dormer
    k.add(prism([[-4.4, -1], [4.4, -1], [4.4, 7], [0, 11], [-4.4, 7]], 12.4), wall, { r: [0, Math.PI / 2, 0] }); for (const s of [1, -1]) k.add(G.box(13.8, .5, 7), roof, { p: [0, 8.95, s * 2.55], r: [s * .738, 0, 0] });
    k.add(G.box(13.4, .35, 3.2), roof, { p: [0, 7, 5.6], r: [.16, 0, 0] }); for (const x of [-6, -2.3, 2.3, 6]) k.add(G.tube(.16, .16, 6.8, 8), WHITE, { p: [x, 3.3, 6.8] }); door(k, 0, 4.4, D, 5.8); for (const x of [-4.1, 4.1]) frame(k, x, 3.7, 4.4, 2, 2.2, trim);
    k.add(prism([[-1.5, 0], [1.5, 0], [1.5, 1.6], [0, 3], [-1.5, 1.6]], 3), wall, { p: [0, 8.2, 2.7] }).add(G.box(1.5, 1.3, .2), GLASS, { p: [0, 9.2, 4.22] }); for (const s of [1, -1]) k.add(G.box(2.5, .3, 3.5), roof, { p: [s * .95, 10.75, 2.8], r: [0, 0, -s * .75] });
  } else if (kind === 'tall') { // two storeys and a pointy hat
    k.add(G.box(10.4, 13, 8.6), wall, { p: [0, 5.5, 0] }).add(G.box(10.8, .4, 9), WHITE, { p: [0, 6.9, 0] }).add(G.cone(8.8, 5.6, 4), roof, { p: [0, 14.6, 0], r: [0, Math.PI / 4, 0], s: [1, 1, .87] }).add(G.ball(.45, 10, 8), '#ffd23f', { p: [0, 17.5, 0] });
    door(k, -2.2, 4.3, D, 5.8); frame(k, 2.6, 3.7, 4.3, 2.4, 2.2, trim); for (const x of [-2.6, 2.6]) frame(k, x, 9.4, 4.3, 1.9, 2.1, trim);
  } else { // a toadstool cottage
    k.add(G.tube(4.7, 5.3, 9, 22), wall, { p: [0, 3.4, 0] }).add(new THREE.SphereGeometry(7.6, 26, 12, 0, Math.PI * 2, 0, Math.PI * .5), roof, { p: [0, 7.3, 0], s: [1, .82, 1] }).add(G.tube(7.55, 6.2, .7, 26), '#f7dfb8', { p: [0, 7.1, 0] });
    for (const [a, e, r] of [[1.55, .75, 1.25], [.5, .45, .95], [2.65, .4, 1], [1.2, 1.2, .7], [-.6, .6, 1.2], [-1.7, .8, 1.3], [-2.8, .5, 1], [2, .22, .6]]) k.add(G.ball(r, 12, 8), WHITE, { p: [Math.cos(a) * Math.cos(e) * 7.4, 7.3 + Math.sin(e) * 6.1, Math.sin(a) * Math.cos(e) * 7.4], s: [1, .8, 1] });
    door(k, 0, 4.95, D, 5.6, 2.8); for (const s of [-1, 1]) k.add(G.tube(.95, .95, .5, 18), WHITE, { p: [s * 3.5, 4.4, 3.65], r: [Math.PI / 2, 0, -s * .75] }).add(G.tube(.7, .7, .62, 18), GLASS, { p: [s * 3.5, 4.4, 3.65], r: [Math.PI / 2, 0, -s * .75] }); k.add(G.tube(.5, .55, 3, 10), '#d9705a', { p: [3.6, 12.6, -1.5] });
  }
  return k.mesh();
}
const HOMES = [
  { kind: 'gable', wall: '#ffd873', roof: '#4f7fc9', door: '#e2574c', trim: '#e2574c' }, { kind: 'toad', wall: '#fff1da', roof: '#e8574d', door: '#3f9a63' },
  { kind: 'porch', wall: '#a8dcc4', roof: '#e07b5a', door: '#ffd23f', trim: '#4f7fc9' }, { kind: 'tall', wall: '#f7b3c2', roof: '#8a6fc4', door: '#3f9a8f', trim: '#8a6fc4' },
  { kind: 'gable', wall: '#b9c8f2', roof: '#e2574c', door: '#ffd23f', trim: '#4f7fc9' }, { kind: 'porch', wall: '#ffc08a', roof: '#3f9a8f', door: '#4f7fc9', trim: '#e2574c' },
  { kind: 'tall', wall: '#c9e59a', roof: '#e07b5a', door: '#e2574c', trim: '#e07b5a' }, { kind: 'porch', wall: '#ffe9a8', roof: '#8a6fc4', door: '#e2574c', trim: '#8a6fc4' },
  { kind: 'toad', wall: '#fff1da', roof: '#7f8fe0', door: '#e2574c' }, { kind: 'gable', wall: '#ffb7a8', roof: '#3f9a63', door: '#fff6e6', trim: '#3f9a63' }, { kind: 'tall', wall: '#a9dcf0', roof: '#4f7fc9', door: '#ffd23f', trim: '#e2574c' },
];
const ROOF = { gable: [[2, 11.3, 2], [0, 12.7, 3]], porch: [[-4, 11.4, 0], [3, 11.4, 0]], tall: [[0, 18, 0]], toad: [[0, 13.6, 0]] };
[...INNER.map(a => [a, 46]), ...OUTER.map(a => [a, 80])].forEach(([a, r], i) => build(home(HOMES[i]), a, r, { h: 13, perch: ROOF[HOMES[i].kind] }));
{ // smoke from two of the chimneys
  for (const [a, r, x, y, z] of [[INNER[0], 46, 3.4, 13.6, -1.6], [OUTER[0], 80, 3.4, 13.6, -1.6]]) { if (y < 0) continue; const puffs = [0, 1, 2, 3].map(() => { const m = new Kit().add(G.ball(.8, 12, 8), '#ffffff', { line: '#a9bccb' }).mesh({ shadow: false, get: false }); scene.add(m); return m; }), o = new THREE.Object3D(); o.position.set(...polar(a, r).flatMap((v, i) => i ? [0, v] : [v])); o.rotation.y = -a - Math.PI / 2; o.updateMatrixWorld(); const p = o.localToWorld(V(x, y, z)); spin.push(t => puffs.forEach((m, i) => { const q = (t * .1 + i / 4) % 1; m.position.set(p.x + q * 3, p.y + q * 7, p.z + Math.sin(q * 6 + i) * .5); m.scale.setScalar(.01 + Math.sin(q * Math.PI) * 1.3); })); }
}

// Shop signs are drawn on a canvas, then again once the handwriting font has arrived
const signs = [], sign = (text, bg, fg, w, h, res = 64) => {
  const c = document.createElement('canvas'); c.width = w * res; c.height = h * res; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const draw = () => { const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); let s = c.height * .8; g.textAlign = 'center'; g.textBaseline = 'middle'; const lines = text().split('\n'), L = lines.length; s /= L; g.font = `700 ${s}px Gaegu, "Comic Sans MS", cursive`; const wide = Math.max(...lines.map(l => g.measureText(l).width)); if (wide > c.width * .9) g.font = `700 ${s * c.width * .9 / wide}px Gaegu, "Comic Sans MS", cursive`; g.fillStyle = fg; lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height * (i + .54) / L)); t.needsUpdate = true; };
  draw(); signs.push(draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); m.userData.draw = draw; return m;
};
document.fonts?.load('700 40px Gaegu').then(() => signs.forEach(d => d())).catch(() => { });
function shop({ name, wall, a1, sign: [bg, fg], top }) {
  const g = new THREE.Group(), k = new Kit();
  k.add(G.box(10.8, 11, 8.4), wall, { p: [0, 4.5, 0] }).add(G.box(11.3, .7, 8.9), WHITE, { p: [0, 10.2, 0] }).add(G.box(9.8, 2.3, .5), bg, { p: [0, 8.3, 4.4] });
  door(k, 3.2, 4.2, a1, 5.6, 2.6); frame(k, -1.9, 3.3, 4.2, 5.2, 3.2, a1);
  for (let i = 0; i < 9; i++) k.add(G.box(1.2, .22, 3), i % 2 ? WHITE : a1, { p: [(i - 4) * 1.2, 6.35, 5.5], r: [.42, 0, 0] }).add(G.ball(.6, 10, 6), i % 2 ? WHITE : a1, { p: [(i - 4) * 1.2, 5.68, 6.85], s: [1, .55, .25] });
  top(k); g.add(k.mesh()); const s = sign(() => name, bg, fg, 9.2, 1.9); s.position.set(0, 8.3, 4.68); g.add(s); return g;
}
const crate = (k, x, z, c) => { k.add(G.box(1.9, .9, 1.3), '#d9a86c', { p: [x, .5, z] }); for (let i = 0; i < 6; i++) k.add(G.ball(.32, 9, 7), c, { p: [x - .55 + (i % 3) * .55, 1.08, z - .28 + Math.floor(i / 3) * .55] }); };
[
  { name: 'TOYS', wall: '#bcd3f5', a1: '#4f7fc9', sign: ['#ffd23f', '#26357f'], top: k => { const B = '#c98d56'; k.add(G.ball(1.5, 16, 12), B, { p: [0, 11.9, 1], s: [1, 1.05, .9] }).add(G.ball(1.15, 16, 12), B, { p: [0, 14, 1.1] }).add(G.ball(.45, 10, 8), '#f3d9b4', { p: [0, 13.7, 2.05] }).add(G.ball(.16, 8, 6), '#3a2a22', { p: [0, 13.9, 2.45] }); for (const s of [-1, 1]) k.add(G.ball(.42, 10, 8), B, { p: [s * .9, 14.9, 1] }).add(G.ball(.13, 8, 6), '#3a2a22', { p: [s * .4, 14.3, 2.05] }).add(G.ball(.55, 10, 8), B, { p: [s * 1.5, 12.3, 1.5], s: [1.3, .7, .8], r: [0, 0, s * .5] }).add(G.ball(.62, 10, 8), B, { p: [s * 1, 10.95, 2], s: [.9, .8, 1.3] }); } },
  { name: 'BAKERY', wall: '#ffd9a0', a1: '#e07b5a', sign: ['#8d4f38', '#fff6e6'], top: k => { k.add(G.ball(2.2, 20, 12), '#e0a050', { p: [0, 11.7, 1], s: [1.5, .75, .8] }); for (const x of [-1.6, 0, 1.6]) k.add(G.wire([[x - .4, 12.6, 2.1], [x, 13.35 - Math.abs(x) * .15, 1.3], [x + .5, 13, .2]], .16, 8), '#fbe3b0'); } },
  { name: 'MILK BAR', wall: '#ffc4d4', a1: '#e8588a', sign: ['#fff6e6', '#cf3f72'], top: k => tumbler(k, 'shake', 1, [0, 9.4, 1], 5.2) },
  { name: 'FRUIT & VEG', wall: '#cdeaa8', a1: '#3f9a63', sign: ['#3f9a63', '#fff6e6'], top: k => { k.add(G.ball(1.9, 18, 14), '#ef4f45', { p: [-1, 12.2, 1], s: [1, .92, 1] }).add(G.tube(.1, .14, .9, 7), '#7c4a3f', { p: [-1, 14.2, 1], r: [0, 0, -.2] }).add(G.ball(.55, 10, 7), '#5fb35e', { p: [-.35, 14.3, 1], s: [1.3, .35, .7], r: [0, 0, .4] }).add(G.wire([[1.2, 11.1, 1.4], [2.5, 11.4, 1.4], [3.3, 12.4, 1.4], [3.5, 13.6, 1.4]], .42, 14), '#ffd23f'); crate(k, -4.3, 5.8, '#f58b2e'); crate(k, -2, 5.8, '#8fd06a'); } },
  { name: 'BOOKS', wall: '#d9c8f2', a1: '#8a6fc4', sign: ['#26357f', '#ffe27a'], top: k => { [['#e2574c', .1], ['#4f7fc9', -.2], ['#ffd23f', .15]].forEach(([c, r], i) => k.add(G.box(4.6, .85, 3.2), c, { p: [0, 11 + i * .9, .6], r: [0, r, 0] }).add(G.box(4.4, .6, 3.3), '#fffaf0', { p: [.15, 11 + i * .9, .62], r: [0, r, 0] })); } },
].forEach((s, i) => build(shop(s), SHOPS[i], 45, { wide: 2.8, deep: 5, h: 12, perch: [[-3.5, 10.7, 3], [3.8, 10.7, 3]] }));
// The Gaytime store, dripping with chocolate, and the Juice Pub with its veranda, kegs and tables outside
{
  const g = shop({ name: 'GAYTIMES', wall: '#ffe0a3', a1: '#c0703a', sign: ['#ff8fb0', '#fffaf0'], top: k => {
    for (let i = 0; i < 13; i++) k.add(new THREE.CapsuleGeometry(.44, [.1, .7, .3, .9, .2][i % 5], 4, 10), '#7a4520', { p: [(i - 6) * .88, 10.3 - [0, .3, .1, .4, .05][i % 5], 4.62 - (i % 2) * .06], s: [1, 1, .4] }); k.add(G.box(11.5, .8, 9.1), '#7a4520', { p: [0, 10.75, 0] });
    k.add(G.box(.8, 2.6, .5), '#f0d7a4', { p: [0, 12, .8] }).add(new THREE.CapsuleGeometry(1.9, 2.5, 6, 20), '#cf9140', { p: [0, 15.6, .8], s: [1, 1, .5] }).add(G.ball(1.05, 12, 8), '#fff4d2', { p: [1.4, 17.7, .8], s: [1, 1, .74] }); for (let i = 0; i < 22; i++) k.add(G.ball(.17, 6, 5), i % 3 ? '#8a5222' : '#f7cc62', { p: [Math.sin(i * 2.4) * 1.35, 13.5 + i * .17, 1.72 - Math.abs(Math.sin(i * 2.4)) * .22] });
    k.add(G.box(2.6, 1.7, 1.5), '#fffaf0', { p: [-3.9, 1, 5.6] }).add(G.box(2.7, .25, 1.6), '#7cc0e8', { p: [-3.9, 1.95, 5.6] }).add(G.box(1.5, .7, .1), '#ff8fb0', { p: [-3.9, 1.1, 6.38] }); // the freezer
  } });
  build(g, ICES, 45, { wide: 2.8, deep: 5, h: 13, perch: [[-3.5, 11.2, 3], [4, 11.2, 3]] });
  const p = new THREE.Group(), k = new Kit(), GR = '#2f7a56', W = '#fff6e6';
  k.add(G.box(13, 11.6, 8.4), '#ffd08a', { p: [0, 4.6, 0] }).add(G.box(13.5, .7, 8.9), W, { p: [0, 10.6, 0] }).add(prism([[-5.6, 0], [5.6, 0], [4.2, 2], [-4.2, 2]], .8), GR, { p: [0, 10.9, 3.9] }).add(G.box(10.6, 2.4, .5), GR, { p: [0, 9.1, 4.4] });
  for (const x of [-6.3, 6.3]) k.add(G.box(.5, 10.6, .4), '#a8714a', { p: [x, 5, 4.2] }); k.add(G.box(13.6, .3, 3.6), GR, { p: [0, 7, 5.7], r: [.17, 0, 0] }); for (let i = 0; i < 12; i++) k.add(G.ball(.58, 10, 6), i % 2 ? W : '#ff9d2e', { p: [(i - 5.5) * 1.13, 6.6, 7.42], s: [1, .6, .25] });
  for (const x of [-6.3, 6.3]) k.add(G.tube(.17, .17, 6.8, 9), W, { p: [x, 3.3, 7] }); door(k, 3.6, 4.2, '#ff9d2e', 5.6, 2.8);
  frame(k, -2.2, 4.2, 4.2, 5.6, 2.6); k.add(G.box(6.6, .3, 1.3), '#a8714a', { p: [-2.2, 2.6, 4.9] }); ['orange', 'melon', 'apple', 'grape'].forEach((c, i) => tumbler(k, c, 1, [-4.4 + i * 1.45, 2.55, 5], 1.25)); // four sorts, lined up on the bar
  for (const x of [-5.3, 6]) { k.add(G.tube(.82, .82, 1.9, 16), '#c98d56', { p: [x, .95, 6.1] }); for (const y of [.35, 1.55]) k.add(G.tube(.88, .88, .16, 16), '#8a939c', { p: [x, y, 6.1] }); }
  tumbler(k, 'orange', 1, [0, 10.6, .6], 6.4); p.add(k.mesh()); const s = sign(() => 'JUICE PUB', GR, '#ffe27a', 10, 2); s.position.set(0, 9.1, 4.68); p.add(s);
  build(p, PUB, 45, { wide: 3.2, deep: 5, h: 13, perch: [[-5, 11.2, 3], [5, 11.2, 3]] });
  [[5.325, 37.4, ['#ff9d2e', W], 'melon', 'apple'], [5.425, 38.2, ['#ff6f7d', W], 'orange', 'grape']].forEach(([a, r, C, j1, j2]) => {
    const t = new Kit().add(G.tube(1.3, 1.3, .18, 20), '#d9a86c', { p: [0, 2.5, 0] }).add(G.tube(.12, .12, 8.8, 8), W, { p: [0, 4.4, 0] }).add(G.tube(.7, .8, .25, 14), '#3d5a80', { p: [0, .12, 0] }).add(G.ball(.2, 8, 6), C[0], { p: [0, 9.5, 0] });
    for (let i = 0; i < 8; i++) t.add(new THREE.ConeGeometry(2.5, 1.4, 3, 1, false, i * Math.PI / 4, Math.PI / 4), C[i % 2], { p: [0, 8.7, 0] }); tumbler(t, j1, .68, [.7, 2.45, .35], 1); tumbler(t, j2, 1, [-.6, 2.45, .5], 1); plant(t.mesh(), a, r, 0, 1.2); const [x, z] = polar(a, r); POSTS.push({ x, z, r: 1.4, h: 9.6 });
  });
}
{ // flags strung across in front of the shops, above everyone's heads
  const flag = c => new Kit().add(prism([[-.45, 0], [.45, 0], [0, -1]], .05), c).geo(), sets = PINKS.concat('#7cc0e8', '#8fd06a').map(() => []), string = new Kit(), P = SHOPS.slice(1).map((a, i) => (a + SHOPS[i]) / 2);
  for (let i = 0; i < 4; i++) { const pts = [], [x, z] = polar(SHOPS[i], 40.6), [x2, z2] = polar(SHOPS[i + 1], 40.6); for (let j = 0; j <= 10; j++) { const q = j / 10, y = 11.3 - Math.sin(q * Math.PI) * 1.2; pts.push([mix(x, x2, q), y, mix(z, z2, q)]); if (j % 10) sets[(i * 9 + j) % 5].push({ x: mix(x, x2, q), y, z: mix(z, z2, q), r: -P[i] - Math.PI / 2 }); } string.add(G.wire(pts, .04, 14), '#8a7f78'); }
  PINKS.concat('#7cc0e8', '#8fd06a').forEach((c, i) => scene.add(crowd(flag(c), sets[i], { shadow: false }))); scene.add(string.mesh({ line: null, shadow: false }));
}

// The playground: everything is placed in its own little coordinates, x across and z toward the green
const yard = new THREE.Group(); yard.position.set(PLAY.x, 0, PLAY.z); yard.rotation.y = -2.62 - Math.PI / 2; yard.position.y = height(PLAY.x, PLAY.z); scene.add(yard); yard.updateMatrixWorld(true);
const inYard = (x, z, y = 0) => yard.localToWorld(V(x, y, z)), yardBlock = (x, z, r, h = 0) => { const p = inYard(x, z); BLOCKS.push({ x: p.x, z: p.z, r }); if (h) TALL.push({ x: p.x, z: p.z, r: r + .3, h }); };
const swings = [], WHIRL = { ...(({ x, z }) => ({ x, z }))(inYard(1.5, 4)), a: 0, v: .5, r: 3.7 }; let seesaw, whirl;
{
  const k = new Kit(), RED = '#ef4f45', BLU = '#4f7fc9', YEL = '#ffd23f', GRN = '#3f9a63', pipe = (a, b, r = .17, c = RED) => k.add(G.wire([a, b], r, 1), c);
  for (const x of [-11, -2.5]) { pipe([x, 0, -8.7], [x, 8.6, -6.5], .2); pipe([x, 0, -4.3], [x, 8.6, -6.5], .2); } pipe([-11.4, 8.6, -6.5], [-2.1, 8.6, -6.5], .22, YEL); // swings
  for (const x of [-9, -6.75, -4.5]) { const g = new THREE.Group(); g.position.set(x, 8.5, -6.5); const m = new Kit(); for (const s of [-.75, .75]) m.add(G.tube(.045, .045, 6.4, 6), '#8a939c', { p: [s, -3.2, 0] }); m.add(G.box(2, .2, .9), [BLU, YEL, GRN][swings.length], { p: [0, -6.45, 0] }); g.add(m.mesh()); yard.add(g); swings.push(g); } yardBlock(-9, -6.5, 2.2); yardBlock(-4.6, -6.5, 2.2);
  for (const x of [4.6, 7.4]) for (const z of [-9.4, -6.6]) k.add(G.tube(.18, .2, 8.6, 9), GRN, { p: [x, 4.2, z] }); k.add(G.box(3.4, .3, 3.4), YEL, { p: [6, 5.2, -8] }).add(G.cone(3, 2.4, 4), RED, { p: [6, 9.6, -8], r: [0, Math.PI / 4, 0] }); for (const s of [-1, 1]) k.add(G.box(.18, 1.2, 3), BLU, { p: [6 + s * 1.5, 6.1, -8] }); // slide tower
  for (let i = 0; i < 7; i++) k.add(G.box(1.7, .16, .16), YEL, { p: [6, .7 + i * .72, -10.3 + i * .1] }); for (const s of [-.9, .9]) pipe([6 + s, 0, -10.4], [6 + s, 5.8, -9.6], .1, BLU);
  const run = [[6, 5.35, -6.4], [6, 4.6, -5.2], [6, 2.4, -2.6], [6, .9, -.6], [6, .65, 1]]; for (const [dx, r, c] of [[-.55, .32, BLU], [0, .3, BLU], [.55, .32, BLU], [-.95, .2, YEL], [.95, .2, YEL]]) k.add(G.wire(run.map(([x, y, z]) => [x + dx, y + (r < .3 ? .32 : 0), z]), r, 18), c); yardBlock(6, -7.8, 2.6, 10); yardBlock(6, -2.6, 1.6);
  k.add(G.box(6.4, .5, .4), '#d9a86c', { p: [9, .25, 3.4] }).add(G.box(6.4, .5, .4), '#d9a86c', { p: [9, .25, 9] }).add(G.box(.4, .5, 5.6), '#d9a86c', { p: [5.9, .25, 6.2] }).add(G.box(.4, .5, 5.6), '#d9a86c', { p: [12.1, .25, 6.2] }).add(G.box(6, .3, 5.4), '#ffe3a0', { p: [9, .16, 6.2] }); // sandpit and castle
  k.add(G.tube(.8, 1, 1.5, 12), '#f3cc7a', { p: [9.6, .9, 5.4] }).add(G.cone(.9, .8, 12), '#f3cc7a', { p: [9.6, 2, 5.4] }).add(G.tube(.55, .7, 1.1, 10), '#f3cc7a', { p: [8.1, .7, 6] }).add(prism([[0, 0], [.8, -.25], [0, -.5]], .05), RED, { p: [9.6, 3, 5.4] }).add(G.tube(.04, .04, .8, 5), '#7c4a3f', { p: [9.6, 2.7, 5.4] }).add(G.tube(.55, .4, .9, 12), BLU, { p: [11, .75, 7.6] }); yardBlock(9, 6.2, 3);
  k.add(G.cone(.8, 1.5, 4), GRN, { p: [-7.5, .7, 4.5], r: [0, .785, 0] }); yard.add(k.mesh()); // seesaw stand
  const p = new Kit().add(G.box(9.4, .28, 1), YEL).add(G.box(1.2, .2, 1.05), BLU, { p: [0, .05, 0] }); for (const s of [-1, 1]) p.add(G.ring(.38, .07, Math.PI, 12), RED, { p: [s * 3.1, .15, 0], r: [0, Math.PI / 2, 0] }); seesaw = p.mesh(); seesaw.position.set(-7.5, 1.55, 4.5); yard.add(seesaw); for (const x of [-10.5, -7.5, -4.5]) yardBlock(x, 4.5, 1.5);
  const w = new Kit().add(G.tube(3.7, 3.7, .4, 30), RED, { p: [0, .35, 0] }).add(G.tube(.25, .3, 3, 10), YEL, { p: [0, 1.8, 0] }).add(G.ball(.4, 10, 8), BLU, { p: [0, 3.4, 0] }); for (let i = 0; i < 6; i++) { const a = i * 1.047, c = Math.cos(a), s = Math.sin(a); w.add(prism([[0, 0], [1, -.0], [.5, .866]].map(([x, y]) => [x * 3.5, y * 3.5]), .06), i % 2 ? YEL : BLU, { p: [0, .56, 0], r: [Math.PI / 2, 0, a] }).add(G.wire([[c * 3.2, .4, s * 3.2], [c * 3.2, 2.6, s * 3.2], [c * 1.6, 2.9, s * 1.6], [0, 2.8, 0]], .09, 12), WHITE); }
  whirl = w.mesh(); whirl.position.set(WHIRL.x, height(WHIRL.x, WHIRL.z), WHIRL.z); scene.add(whirl); BLOCKS.push({ x: WHIRL.x, z: WHIRL.z, r: 3.8 });
  const s = sign(() => 'PLAYGROUND', '#3f9a63', '#fff6e6', 7.6, 1.5), q = new THREE.Group(), arch = new Kit().add(G.tube(.22, .25, 10.6, 9), YEL, { p: [-4.4, 5, 0] }).add(G.tube(.22, .25, 10.6, 9), YEL, { p: [4.4, 5, 0] }).add(G.box(9.4, 2, .35), GRN, { p: [0, 9.6, 0] }); q.add(arch.mesh()); s.position.set(0, 9.6, .2); q.add(s); plant(q, 2.62, 36.6); q.updateMatrixWorld(true); PERCH.push(q.localToWorld(V(-2, 10.7, 0)), q.localToWorld(V(2.4, 10.7, 0))); for (const x of [-4.4, 4.4]) { const p = q.localToWorld(V(x, 0, 0)); BLOCKS.push({ x: p.x, z: p.z, r: .4 }); }
}
spin.push((t, dt) => { swings.forEach((g, i) => g.rotation.x = Math.sin(t * 1.35 + i * 1.9) * [.5, .16, .38][i]); seesaw.rotation.z = Math.sin(t * 1.5) * .2; WHIRL.a += WHIRL.v * (dt || 0); whirl.rotation.y = WHIRL.a; });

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
  farmSet(k.mesh(), 0, -18, 0, 9, 12);
  const s = new Kit().add(G.tube(2.5, 2.5, 13.5, 22), '#cfd9e4', { p: [0, 5.7, 0] }).add(G.ball(2.6, 22, 12), '#5f8fd0', { p: [0, 12.4, 0], s: [1, .8, 1] });
  for (let y = 1; y < 12; y += 2.2) s.add(G.ring(2.55, .1), '#94a8bd', { p: [0, y, 0], r: [Math.PI / 2, 0, 0] });
  farmSet(s.mesh(), 11.6, -19.5, 0, 3.4);
}
{ // windmill
  const g = new THREE.Group(), k = new Kit(), W = '#fff1da';
  k.add(G.tube(1.9, 3.3, 11, 10), W, { p: [0, 4.6, 0] }).add(G.cone(2.5, 2.6, 10), '#e2574c', { p: [0, 11.4, 0] }).add(G.tube(3.0, 3.0, .3, 10), '#c98d56', { p: [0, 3, 0] });
  k.add(G.box(1.4, 2.4, .4), '#7c4a3f', { p: [0, 1.1, 3] }).add(G.box(.9, 1, .3), '#a9dcf0', { p: [0, 6.3, 2.4] }).add(G.tube(.3, .3, 1.6, 10), '#7c4a3f', { p: [0, 9.6, 2.2], r: [Math.PI / 2, 0, 0] });
  g.add(k.mesh());
  const s = new Kit().add(G.ball(.55, 12, 8), '#e2574c');
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), n = Math.sin(a); s.add(G.box(.22, 6.4, .2), '#7c4a3f', { p: [-n * 3.2, c * 3.2, 0], r: [0, 0, a] }).add(G.box(1.35, 4.8, .1), ['#ffd873', '#7cc0e8', '#ffd873', '#7cc0e8'][i], { p: [-n * 3.8 + c * .75, c * 3.8 + n * .75, 0], r: [0, 0, a] }); }
  const sails = s.mesh(); sails.position.set(0, 9.6, 3.1); g.add(sails); spin.push(t => sails.rotation.z = -t * .55);
  g.scale.setScalar(1.35); plant(g, 3.3, 84, .1, 5.6, 14);
}
{ // tractor and trailer of pumpkins
  const k = new Kit(), GR = '#3f9a63', wheel = (x, z, r) => k.add(G.tube(r, r, .7, 20), '#4a4a55', { p: [x, r, z], r: [0, 0, Math.PI / 2] }).add(G.tube(r * .5, r * .5, .78, 14), '#ffd23f', { p: [x, r, z], r: [0, 0, Math.PI / 2] });
  k.add(G.box(1.5, 1.2, 2.8), GR, { p: [0, 1.7, 1.2] }).add(G.box(2, 1.1, 1.8), GR, { p: [0, 1.7, -.9] }).add(G.box(2.1, .25, 2.1), '#ffd23f', { p: [0, 4, -.9] }).add(G.tube(.12, .12, 1.3, 8), '#4a4a55', { p: [.4, 2.9, 1.9] });
  for (const x of [-.85, .85]) for (const z of [-1.7, -.1]) k.add(G.box(.16, 1.9, .16), GR, { p: [x, 3.1, z] });
  for (const x of [-.4, .4]) k.add(G.ball(.2, 10, 8), '#fff3b0', { p: [x, 1.8, 2.65] });
  wheel(-1.25, -1, 1.25); wheel(1.25, -1, 1.25); wheel(-.95, 1.9, .75); wheel(.95, 1.9, .75);
  plant(k.mesh(), 2.74, 77, 1.1, 3);
}

// Trees, bushes, bales, fences: one drawing each, many copies
const clear = (x, z, pad = 0) => {
  const r = Math.hypot(x, z); if (r < 27 + pad || road(x, z) < pad + .3) return false;
  if (r < 42 && (Math.abs(turn(.3, Math.atan2(z, x))) < .72 || Math.abs(turn(5.38, Math.atan2(z, x))) < .37)) return false;
  const [u, v] = farmUV(x, z); if (Math.abs(u) < 31 && v > -32 && v < 17 && (pad >= 0 || !within(COWS, u, v, 1))) return false;
  if (Math.hypot(x - PLAY.x, z - PLAY.z) < PLAY.r + pad + 1) return false;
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
  const leafy = (l, h = 7) => { l.forEach(q => TALL.push({ x: q.x, z: q.z, r: 2.4 * q.s, h: h * q.s })); return l; };
  const orchard = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const [x, z] = polar(.02 + i * .17 + j * .08, 75 + j * 8); if (clear(x, z, .5)) { orchard.push(spot(x, z, rnd(1, 1.35))); BLOCKS.push({ x, z, r: 1.2 }); } }
  scene.add(crowd(apple.geo(), leafy([...orchard, ...scatter(16, 36, 94, 3.2, 1, 1.4, 1.2)])));
  const round = new Kit().add(G.tube(.3, .42, 3.4, 9), '#a8714a', { p: [0, 1.5, 0] }).add(G.ball(2.2, 20, 14), '#7fc65a', { p: [0, 5, 0], s: [1, 1.15, 1] });
  scene.add(crowd(round.geo(), leafy(scatter(34, 38, 112, 3, .9, 1.5, 1))));
  const pine = new Kit().add(G.tube(.3, .4, 2, 8), '#94603f', { p: [0, .8, 0] }); [[2.1, 3, 2.7], [1.65, 2.6, 4.4], [1.15, 2.4, 6]].forEach(([r, h, y]) => pine.add(G.cone(r, h, 12), '#3f9270', { p: [0, y, 0] }));
  scene.add(crowd(pine.geo(), scatter(78, 94, 160, 1, 1.1, 2.4)));
  const bush = new Kit(); [[0, .6, 0, .95], [-.8, .45, .1, .65], [.8, .45, 0, .7]].forEach(([x, y, z, r]) => bush.add(G.ball(r, 14, 10), '#4fa56a', { p: [x, y, z] })); [[.2, 1.2, .7], [-.8, .8, .65], [.9, .8, .6], [-.3, .6, .95]].forEach(p => bush.add(G.ball(.12, 8, 6), '#ff8fb0', { p }));
  scene.add(crowd(bush.geo(), scatter(34, 33, 86, .7, .7, 1.4, .9)));
  const bale = new Kit().add(G.tube(1.3, 1.3, 2.1, 20), '#f3cc62', { p: [0, 1.3, 0], r: [0, 0, Math.PI / 2] }); for (const x of [-1.07, 1.07]) for (const r of [.4, .85]) bale.add(G.ring(r, .05), '#c8963a', { p: [x, 1.3, 0], r: [0, Math.PI / 2, 0] });
  const bales = [[3.45, 78], [3.62, 88], [3.7, 95], [3.5, 93]].map(([a, r]) => at_(a, r)).concat([[-12.5, -15.5], [-14.8, -17], [-12, -18.5], [6.9, -12.2]].map(q => inFarm(...q))).map(({ x, z }) => { BLOCKS.push({ x, z, r: 1.6 }); return spot(x, z, 1); });
  scene.add(crowd(bale.geo(), bales));

  const rail = new Kit(), W = '#fff6e6'; // white picket fence, one panel
  for (let i = 0; i < 5; i++) rail.add(G.box(.26, 1.35, .1), W, { p: [i * .52 - 1.04, .72, 0], line: '#8a7f78' }).add(G.cone(.18, .28, 4), W, { p: [i * .52 - 1.04, 1.52, 0], r: [0, .785, 0], s: [1, 1, .4], line: '#8a7f78' });
  for (const y of [.45, 1.05]) rail.add(G.box(2.62, .16, .1), W, { p: [0, y, -.1], line: '#8a7f78' });
  const panels = [], row = (a, r, skip) => { const da = 2.62 / r; for (let i = -2; i <= 2; i++) { if (!i || Math.abs(i) > skip) continue; const b = a + i * da * 1.0 + Math.sign(i) * -.12 * da, [x, z] = polar(b, r); panels.push({ x, y: height(x, z) - .05, z, s: 1, r: -b - Math.PI / 2 }); } };
  INNER.forEach(a => row(a, 35.8, 2)); OUTER.forEach(a => row(a, 70.2, 2)); // a picket fence in front of every home
  for (let u = 0; u < 9; u++) for (const s of [-1, 1]) { const t = 2.98, [x, z] = polar(t, 87 - 11 + u * 2.62), p = [x - Math.sin(t) * 13 * s, z + Math.cos(t) * 13 * s]; panels.push({ x: p[0], y: height(...p) - .05, z: p[1], s: 1, r: -t }); }
  scene.add(crowd(rail.geo(), panels));
  // Hedges, letterboxes, street lamps and benches
  const hedge = new Kit(); for (let i = 0; i < 4; i++) hedge.add(G.ball(.95, 12, 8), i % 2 ? '#4fa56a' : '#58ad63', { p: [(i - 1.5) * 1.15, .7, 0], s: [1, .95 + (i % 2) * .12, .85] });
  scene.add(crowd(hedge.geo(), [...INNER.map(a => [a, 46]), ...OUTER.map(a => [a, 80])].flatMap(([a, r]) => [-1, 1].map(s => { const b = a + s * 4.4 / r, [x, z] = polar(b, r - 6.2); return { x, y: height(x, z), z, s: .85, r: -a - Math.PI / 2 }; }))));
  const box = new Kit().add(G.box(.2, 1.7, .2), '#a8714a', { p: [0, .8, 0] }).add(G.box(.9, .75, 1.2), '#ef4f45', { p: [0, 1.95, 0] }).add(G.box(.1, .7, .16), '#ffd23f', { p: [.52, 2.35, -.2] }).add(G.box(.5, .1, .06), WHITE, { p: [0, 2.05, .6] });
  scene.add(crowd(box.geo(), [...INNER.map(a => [a, 35.6]), ...OUTER.map(a => [a, 70])].map(([a, r]) => { const [x, z] = polar(a + 1.75 / r, r); return { x, y: height(x, z), z, r: -a - Math.PI / 2 }; })));
  const lamp = new Kit().add(G.tube(.14, .2, 8, 9), '#3d5a80', { p: [0, 3.8, 0] }).add(G.tube(.45, .55, .5, 12), '#3d5a80', { p: [0, .2, 0] }).add(G.ball(.62, 14, 10), '#fff3b0', { p: [0, 8.4, 0] }).add(G.cone(.7, .5, 12), '#3d5a80', { p: [0, 9.1, 0] }), lamps = [.17, .69, 1.22, 1.93, 2.28, 2.96, 3.3, 3.76, 4.1, 4.81, 5.05, 5.7].map(a => polar(a, 34.7)).concat([.35, 1.5, 2.6, 3.5, 4.5, 5.18].map(a => polar(a, 69.3))).map(([x, z]) => ({ x, y: height(x, z), z }));
  scene.add(crowd(lamp.geo(), lamps)); lamps.forEach(l => { POSTS.push({ x: l.x, z: l.z, r: .5, h: 9 }); BLOCKS.push({ x: l.x, z: l.z, r: .35 }); PERCH.push(V(l.x, l.y + 9.35, l.z)); });
  const seat = new Kit(); for (const [y, z, r] of [[1.6, .2, 0], [1.6, .75, 0], [2.5, -.25, 1.3], [3.05, -.4, 1.3]]) seat.add(G.box(4.6, .16, .48), '#d9a86c', { p: [0, y, z], r: [r, 0, 0] }); for (const s of [-1.8, 1.8]) seat.add(G.box(.2, 1.6, 1.2), '#3d5a80', { p: [s, .8, .4] }).add(G.box(.2, 1.9, .2), '#3d5a80', { p: [s, 2.3, -.35], r: [-.25, 0, 0] });
  const seats = [[1.57, 26.4, 1], [4.95, 26.4, 1], [5.63, 26.4, 1], [3.3, 38.4, 1], [3.76, 38.4, 1], [2.32, 37.6, 0], [2.92, 37.6, 0]].map(([a, r, inn]) => { const [x, z] = polar(a, r); BLOCKS.push({ x, z, r: 1.5 }); return { x, y: height(x, z), z, r: -a - Math.PI / 2 + (r > 38 ? Math.PI : 0) }; }); scene.add(crowd(seat.geo(), seats));
  // Vegetable rows and a scarecrow
  const cab = new Kit().add(G.ball(.5, 12, 8), '#8fd06a', { p: [0, .35, 0] }); for (let i = 0; i < 5; i++) { const a = i * 1.257; cab.add(G.ball(.38, 10, 7), '#5fb35e', { p: [Math.cos(a) * .45, .24, Math.sin(a) * .45], s: [1, .55, 1] }); }
  const pum = new Kit(); for (let i = 0; i < 6; i++) { const a = i * 1.047; pum.add(G.ball(.42, 12, 8), '#f58b2e', { p: [Math.cos(a) * .32, .42, Math.sin(a) * .32], s: [1, 1.05, 1] }); } pum.add(G.tube(.06, .1, .35, 6), '#5d8f3a', { p: [0, .95, 0] });
  const car = new Kit().add(G.cone(.24, .7, 10), '#f58b2e', { p: [0, .12, 0], r: [Math.PI, 0, 0] }); for (const a of [-.5, 0, .5]) car.add(new THREE.CapsuleGeometry(.07, .6, 3, 6), '#5fb35e', { p: [Math.sin(a) * .3, .75, a * .2], r: [0, 0, -a] });
  const rowsOf = ([x, z, t, w, h], lines, gap) => { const o = []; for (const i of lines) for (let v = -h + 1; v < h - .6; v += gap) { const u = (i * 2) - .5, c = Math.cos(t), s = Math.sin(t); o.push(spot(x + u * c + v * s, z - u * s + v * c, rnd(.85, 1.2))); } return o; };
  scene.add(crowd(cab.geo(), rowsOf(FIELDS[0], [-4, -3, -2], 1.9)), crowd(pum.geo(), rowsOf(FIELDS[0], [0, 1], 2.3)), crowd(car.geo(), [...rowsOf(FIELDS[0], [3, 4], 1.1), ...rowsOf(FIELDS[2], [-1, 0], 1.1)]), crowd(cab.geo(), rowsOf(FIELDS[2], [1, 2, -2], 1.8)));
  const sc = new Kit().add(G.tube(.1, .12, 4.4, 8), '#a8714a', { p: [0, 1.9, 0] }).add(G.tube(.08, .08, 3.4, 8), '#a8714a', { p: [0, 2.9, 0], r: [0, 0, Math.PI / 2] }).add(G.tube(.42, .62, 1.6, 12), '#5f8fd0', { p: [0, 2.5, 0] }).add(G.tube(.24, .24, 2.6, 10), '#5f8fd0', { p: [0, 2.9, 0], r: [0, 0, Math.PI / 2] })
    .add(G.ball(.5, 16, 12), '#f7dfa6', { p: [0, 3.9, 0] }).add(G.tube(.95, .95, .1, 18), '#d9a441', { p: [0, 4.2, 0] }).add(G.cone(.55, .9, 14), '#d9a441', { p: [0, 4.65, 0] }).add(G.box(.4, .4, .1), '#e2574c', { p: [.15, 2.3, .55] });
  for (const s of [-1, 1]) sc.add(G.ball(.07, 8, 6), '#4a3a33', { p: [s * .18, 3.95, .45] }).add(G.cone(.2, .5, 6), '#f3cc62', { p: [s * 1.6, 2.9, 0], r: [0, 0, s * 1.57] });
  plant(sc.mesh(), 2.98, 80, 0, .8);
}
{ // sunflowers, wheat, small flowers, grass, reeds
  const sf = new Kit().add(G.tube(.07, .09, 3, 7), '#4f9a4a', { p: [0, 1.4, 0] }).add(G.ball(.5, 10, 6), '#5fb35e', { p: [.45, 1.3, 0], s: [1, .16, .5], r: [0, 0, .5] }).add(G.ball(.5, 10, 6), '#5fb35e', { p: [-.45, 1.7, 0], s: [1, .16, .5], r: [0, 0, -.5] });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; sf.add(G.ball(.3, 6, 4), i % 2 ? '#ffc72e' : '#ffd84a', { p: [Math.cos(a) * .62, 3 + Math.sin(a) * .62, .12], s: [1.05, .5, .3], r: [0, 0, a] }); }
  sf.add(G.ball(.46, 14, 10), '#8a5230', { p: [0, 3, .16], s: [1, 1, .45] });
  const sunny = []; for (const [a0, a1, r] of [[2.14, 2.38, 53], [2.86, 3.08, 53], [2.8, 2.9, 73], [4.02, 4.1, 37], [5.0, 5.05, 38], [1.5, 1.64, 39], [.95, 1, 72], [5.9, 6.3, 72]]) for (let a = a0; a < a1; a += 1.5 / r) for (const e of [0, 1.6]) { const [x, z] = polar(a + rnd(-.006, .006), r + e + rnd(-.3, .3)); if (clear(x, z, -.2)) sunny.push({ ...spot(x, z, rnd(.95, 1.35)), r: -a - Math.PI / 2 + rnd(-.3, .3) }); }
  scene.add(crowd(sf.geo(), sunny, { mat: MAT.leafy, line: MAT.leafyLine }));
  const wh = new Kit(); for (let i = 0; i < 5; i++) { const x = (i - 2) * .2, l = x * .5; wh.add(G.tube(.025, .035, 1.2, 5), '#d9b04a', { p: [x + l * .4, .6, (i % 2) * .2], r: [0, 0, -l] }).add(G.ball(.12, 5, 4), '#f5cf5e', { p: [x + l * 1.1, 1.3, (i % 2) * .2], s: [.8, 2.2, .8], r: [0, 0, -l] }); }
  const [x0, z0, t, w, h] = FIELDS[1], wheat = []; for (let u = -w + .4; u < w; u += .95) for (let v = -h + .4; v < h; v += .8) { const c = Math.cos(t), s = Math.sin(t), x = x0 + u * c + v * s, z = z0 - u * s + v * c; if (bales_(x, z)) wheat.push(spot(x, z, rnd(.9, 1.25))); }
  scene.add(crowd(wh.geo(), wheat, { mat: MAT.leafy, line: null, shadow: false }));
  const fl = (petal, mid, tulip) => { const k = new Kit().add(G.tube(.03, .03, .6, 5), '#4f9a4a', { p: [0, .3, 0] }); if (tulip) k.add(G.ball(.17, 9, 7), petal, { p: [0, .68, 0], s: [1, 1.25, 1] }).add(G.cone(.1, .2, 5), petal, { p: [.08, .88, 0] }).add(G.cone(.1, .2, 5), petal, { p: [-.08, .88, 0] }); else { for (let i = 0; i < 6; i++) { const a = i * 1.047; k.add(G.ball(.13, 6, 4), petal, { p: [Math.cos(a) * .17, .64, Math.sin(a) * .17], s: [1, .4, 1] }); } k.add(G.ball(.1, 8, 6), mid, { p: [0, .68, 0] }); } return k.geo(); };
  const bunch = (n, r0, r1) => { const o = []; while (o.length < n) { const [cx, cz] = polar(rnd(6.283), Math.sqrt(rnd(r0 * r0, r1 * r1))); for (let i = 0; i < 6; i++) { const x = cx + rnd(-1.6, 1.6), z = cz + rnd(-1.6, 1.6); if (clear(x, z, -.4)) o.push(spot(x, z, rnd(.8, 1.35))); } } return o; };
  [['#fffaf0', '#ffc72e'], ['#ff8fb0', '#ffe27a'], ['#ef4f45', '', 1], ['#a884e0', '#ffe27a']].forEach(([p, m, tu]) => scene.add(crowd(fl(p, m, tu), bunch(95, 33, 92), { mat: MAT.leafy, line: MAT.leafyLine, shadow: false })));
  const tuft = new Kit(); [[-.16, .35, .4], [0, 0, .62], [.16, -.35, .45]].forEach(([x, a, H]) => tuft.add(G.cone(.07, H, 4), '#5fae5c', { p: [x, H / 2, 0], r: [0, 0, a] }));
  scene.add(crowd(tuft.geo(), scatter(1500, 28, 98, -.2, .8, 1.6), { mat: MAT.leafy, line: null, shadow: false }));
  const reed = new Kit(); [[-.2, 1.7, .1], [.1, 2.1, -.05], [.35, 1.5, -.14]].forEach(([x, H, a]) => reed.add(G.tube(.035, .05, H, 5), '#4f9a4a', { p: [x, H / 2, 0], r: [0, 0, a] }).add(new THREE.CapsuleGeometry(.1, .35, 3, 8), '#8a5230', { p: [x - a * H * .5, H, 0], r: [0, 0, a] }));
  const reeds = []; for (const a of [.0, .15, .3, 1.5, 1.7, 1.9, 5.2, 5.4, 5.55]) { const x = POND.x + Math.cos(a) * (POND.r - .3), z = POND.z + Math.sin(a) * (POND.r - .3); reeds.push(spot(x, z, rnd(.8, 1.15))); }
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
  })); w.position.set(POND.x, waterY, POND.z); scene.add(w);
  const pad = new Kit().add(new THREE.CylinderGeometry(.75, .75, .08, 18, 1, false, .3, 5.7), '#5fb35e'); scene.add(crowd(pad.geo(), [[3, 4.5], [4.2, 3.2], [-4.6, -3.4], [-3.4, -4.4], [-5.4, -1.8]].map(([x, z]) => ({ x: POND.x + x, y: waterY + .05, z: POND.z + z, s: rnd(.8, 1.2), r: rnd(6) }))));
  const duck = s => { const c = s > .8 ? '#fffdf5' : '#ffdc4d', L = s > .8 ? '#8a7f78' : undefined; const m = new Kit().add(G.ball(.7, 16, 12), c, { p: [0, .3, 0], s: [.75, .6, 1.1], line: L }).add(G.cone(.3, .6, 10), c, { p: [0, .5, -.8], r: [-1, 0, 0], line: L }).add(G.ball(.36, 14, 10), c, { p: [0, 1, .55], line: L }).add(G.tube(.2, .28, .6, 10), c, { p: [0, .65, .5], line: L }).add(G.ball(.2, 10, 8), '#f58b2e', { p: [0, .93, .95], s: [1, .45, 1.2] }).add(G.ball(.06, 8, 6), '#3a3340', { p: [.2, 1.1, .8] }).add(G.ball(.06, 8, 6), '#3a3340', { p: [-.2, 1.1, .8] }).mesh(); m.scale.setScalar(s); scene.add(m); return m; };
  const ducks = [1.15, 1.05, .55, .55, .5].map(duck);
  spin.push(t => ducks.forEach((d, i) => { const a = -t * .16 + [0, .5, .95, 1.22, 1.48][i], r = 4.6 + Math.sin(a * 2) * .7; d.position.set(POND.x + Math.cos(a) * r, waterY - .06 + Math.sin(t * 2 + i) * .04, POND.z + Math.sin(a) * r); d.rotation.set(0, Math.PI - a, Math.sin(t * 2.4 + i) * .06); }));
}
{ // butterflies
  const flies = ['#ffb52e', '#ff8fb0', '#7cc0e8', '#a884e0', '#fffaf0', '#ff8fb0', '#ffb52e'].map((c, i) => { const g = new THREE.Group(), w = [-1, 1].map(s => { const p = new THREE.Group(); p.add(new Kit().add(G.ball(.2, 10, 6), c, { p: [s * .2, 0, .08], s: [1, .08, 1.1] }).add(G.ball(.14, 10, 6), c, { p: [s * .15, 0, -.18], s: [1, .08, 1] }).mesh({ shadow: false })); g.add(p); return p; }); g.scale.setScalar(.75); scene.add(g); return { g, w, a: i * .9, r: 21 + (i % 3) * 5 }; });
  spin.push((t, dt, focus) => flies.forEach((f, i) => { const a = (i - 3) * .37 + t * .01 + Math.sin(t * .3 + i * 2) * .1, r = f.r + Math.sin(t * .5 + i) * 1.5, [x, z] = polar(a * 2.4, r * 2); f.g.position.set(x, height(x, z) + 1.8 + Math.sin(t * 1.7 + i * 2) * .7, z); f.g.rotation.y = t * .5 + i; f.w[0].rotation.z = -Math.sin(t * 13 + i) * .9; f.w[1].rotation.z = Math.sin(t * 13 + i) * .9; }));
}
