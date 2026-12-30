// ---------- Crayon toolkit: materials, outlines, and shape builders ----------
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)); // shortest angle a -> b
let seed = 7;
const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };

// The three crayons in the drawings, plus the paper.
const INK = {
  orange: '#f39a4d', orangeDeep: '#e06a22', orangeLine: '#b84d10',
  green: '#a9cf52', greenDeep: '#7fae34', greenLine: '#4f7d1c',
  blue: '#5a6fd0', blueDeep: '#3d50b4', blueLine: '#202f80',
  paper: '#fffaf0',
};

// A tiling texture of waxy crayon strokes. Bright = bare paper showing through.
const crayTex = (() => {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d'); g.fillStyle = '#3a3a3a'; g.fillRect(0, 0, N, N); g.lineCap = 'round';
  for (let i = 0; i < 1500; i++) {
    const x = rnd(N), y = rnd(N), L = rnd(30, 130), a = -1.0 + rnd(-.13, .13), w = rnd(.6, 3.2), up = rnd() < .5;
    g.strokeStyle = up ? `rgba(255,255,255,${rnd(.05, .4)})` : `rgba(0,0,0,${rnd(.05, .35)})`; g.lineWidth = w;
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
      if (x + ox > N + 130 || x + ox < -130 || y + oy > N + 130 || y + oy < -130) continue;
      g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(a) * L, y + oy + Math.sin(a) * L); g.stroke();
    }
  }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,255,255,${rnd(.1, .5)})`; g.fillRect(rnd(N), rnd(N), rnd(1, 2.4), rnd(1, 2.4)); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
})();

const ramp = (() => { // soft picture-book shading in three flat steps
  const t = new THREE.DataTexture(new Uint8Array([120, 120, 175, 235, 235, 255, 255, 255]), 8, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const clock = { value: 0 };

function crayon({ grain = .55, sway = 0, side = THREE.FrontSide } = {}) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, side });
  m.onBeforeCompile = s => {
    s.uniforms.tCray = { value: crayTex }; s.uniforms.uT = clock;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 cray; varying vec2 vCray; uniform float uT;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vCray = cray;
        ${sway ? `#ifdef USE_INSTANCING
          float ph = instanceMatrix[3].x*.35 + instanceMatrix[3].z*.27;
          transformed.x += sin(uT*1.9 + ph)*position.y*${sway.toFixed(3)};
          transformed.z += cos(uT*1.4 + ph)*position.y*${(sway * .6).toFixed(3)};
        #endif` : ''}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tCray; varying vec2 vCray;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float wax = texture2D(tCray, vCray*.36).r;
        diffuseColor.rgb = mix(diffuseColor.rgb*(1.06 - .14*(1.-wax)), vec3(1.,.97,.9), smoothstep(.34,.95,wax)*${grain.toFixed(2)});`);
  };
  m.customProgramCacheKey = () => `cray${grain}|${sway}`;
  return m;
}
// Wobbly crayon outline: the same shape, pushed outward and drawn inside-out.
function outliner(sway = 0) {
  const m = new THREE.MeshBasicMaterial({ side: THREE.BackSide });
  m.onBeforeCompile = s => {
    s.uniforms.uT = clock;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 line; attribute vec3 sn; varying vec3 vLine; uniform float uT;')
      .replace('#include <project_vertex>', `
        vLine = line; vec4 mvPosition = vec4(transformed, 1.); vec3 on = sn;
        #ifdef USE_INSTANCING
          ${sway ? `float ph = instanceMatrix[3].x*.35 + instanceMatrix[3].z*.27;
          mvPosition.x += sin(uT*1.9 + ph)*position.y*${sway.toFixed(3)};
          mvPosition.z += cos(uT*1.4 + ph)*position.y*${(sway * .6).toFixed(3)};` : ''}
          mvPosition = instanceMatrix*mvPosition; on = mat3(instanceMatrix)*on;
        #endif
        mvPosition = modelViewMatrix*mvPosition; on = normalize(normalMatrix*on + 1e-5);
        float wd = clamp(-mvPosition.z*.0024, .012, .085)*(.95 + .35*sin(position.x*7. + position.y*9. + position.z*8.));
        mvPosition.xyz += on*wd; gl_Position = projectionMatrix*mvPosition;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLine;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vLine;');
  };
  m.customProgramCacheKey = () => `line${sway}`;
  return m;
}
const MAT = { solid: crayon(), line: outliner(), leafy: crayon({ sway: .035 }), leafyLine: outliner(.035) };

const darker = c => { const h = {}; c.getHSL(h); return new THREE.Color().setHSL(h.h, Math.min(1, h.s * 1.05), h.l * .5); };

// Kit: glue many simple shapes into one mesh, each with its own crayon colour.
class Kit {
  constructor() { this.d = { position: [], normal: [], sn: [], color: [], line: [], cray: [] }; }
  add(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = 1, line } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const S = Array.isArray(s) ? V(...s) : V(s, s, s);
    g.applyMatrix4(new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), S));
    const P = g.attributes.position.array, N = g.attributes.normal.array, n = P.length / 3, d = this.d;
    const c = new THREE.Color(color), l = line ? new THREE.Color(line) : darker(c);
    const key = i => `${Math.round(P[i * 3] * 500)},${Math.round(P[i * 3 + 1] * 500)},${Math.round(P[i * 3 + 2] * 500)}`, sum = new Map();
    for (let i = 0; i < n; i++) { const k = key(i), v = sum.get(k) || [0, 0, 0]; for (let j = 0; j < 3; j++) v[j] += N[i * 3 + j]; sum.set(k, v); }
    const a = V(), b = V(), e = V();
    for (let i = 0; i < n; i += 3) {
      a.fromArray(P, i * 3); b.fromArray(P, i * 3 + 3).sub(a); e.fromArray(P, i * 3 + 6).sub(a); b.cross(e);
      const ax = Math.abs(b.x), ay = Math.abs(b.y), az = Math.abs(b.z);
      for (let k = i; k < i + 3; k++) {
        const x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2], v = sum.get(key(k)), L = Math.hypot(...v) || 1;
        d.position.push(x, y, z); d.normal.push(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]);
        d.sn.push(v[0] / L, v[1] / L, v[2] / L); d.color.push(c.r, c.g, c.b); d.line.push(l.r, l.g, l.b);
        d.cray.push(...(ax > ay && ax > az ? [z, y] : ay > az ? [x, z] : [x, y]));
      }
    }
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry();
    for (const k in this.d) g.setAttribute(k, new THREE.Float32BufferAttribute(this.d[k], k === 'cray' ? 2 : 3));
    return g;
  }
  mesh(o) { return inked(this.geo(), o); }
}
function inked(geo, { mat = MAT.solid, line = MAT.line, shadow = true, get = true } = {}) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = get;
  if (line) m.add(new THREE.Mesh(geo, line));
  return m;
}
function crowd(geo, spots, { mat = MAT.solid, line = MAT.line, shadow = true, get = true } = {}) {
  // Split into slices round the town, so slices out of view cost nothing to draw.
  const out = new THREE.Group(), o = new THREE.Object3D(), slices = {};
  for (const s of spots) { const r = Math.hypot(s.x, s.z), a = Math.atan2(s.z, s.x); (slices[Math.floor((a + Math.PI) / Math.PI * 3.99) + (r < 62 ? 'in' : '')] ||= []).push(s); }
  for (const [k, spots] of Object.entries(slices)) for (const mt of [mat, line]) {
    if (!mt) continue;
    const im = new THREE.InstancedMesh(geo, mt, spots.length);
    spots.forEach((s, i) => { o.position.set(s.x, s.y, s.z); o.rotation.set(s.tx || 0, s.r || 0, 0); o.scale.setScalar(s.s || 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = shadow && mt === mat; im.receiveShadow = get && mt === mat; im.computeBoundingSphere(); im.boundingSphere.radius += 1; out.add(im);
  }
  return out;
}

const G = {
  ball: (r = 1, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b),
  box: (x, y, z) => new THREE.BoxGeometry(x, y, z),
  tube: (r1, r2, h, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n),
  cone: (r, h, n = 14) => new THREE.ConeGeometry(r, h, n),
  ring: (r, t, arc = Math.PI * 2, n = 24) => new THREE.TorusGeometry(r, t, 8, n, arc),
  wire: (pts, r, n = 40, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), closed), n, r, r < .06 ? 5 : 7, closed),
};

// Puff up a traced outline like a balloon, so the silhouette is exactly the one on the paper.
// Solves a small membrane problem on the shape itself, which gives a round, even bulge.
function inflate(pts, center, depth, seg = 60, rings = 9) {
  let b = new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y)), true, 'centripetal').getSpacedPoints(seg).slice(0, seg);
  let area = 0; b.forEach((p, i) => { const q = b[(i + 1) % seg]; area += p.x * q.y - q.x * p.y; });
  if (area < 0) b.reverse();
  const P = [center], id = (i, j) => i ? 1 + (i - 1) * seg + (j % seg) : 0, T = [];
  for (let i = 1; i <= rings; i++) { const r = Math.sin(i / rings * Math.PI / 2); for (const p of b) P.push([mix(center[0], p.x, r), mix(center[1], p.y, r)]); }
  for (let j = 0; j < seg; j++) {
    T.push([0, id(1, j), id(1, j + 1)]);
    for (let i = 1; i < rings; i++) T.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
  }
  const W = P.map(() => new Map()), M = P.map(() => 0);
  for (const t of T) for (let k = 0; k < 3; k++) {
    const [a, c, e] = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]], ux = P[c][0] - P[a][0], uy = P[c][1] - P[a][1], vx = P[e][0] - P[a][0], vy = P[e][1] - P[a][1];
    const cr = Math.abs(ux * vy - uy * vx) || 1e-6, w = Math.max(.02, (ux * vx + uy * vy) / cr);
    W[c].set(e, (W[c].get(e) || 0) + w); W[e].set(c, (W[e].get(c) || 0) + w); M[a] += cr / 2;
  }
  const u = new Float64Array(P.length), inner = 1 + (rings - 1) * seg;
  for (let it = 0; it < 220; it++) for (let i = 0; i < inner; i++) {
    let s = M[i], w = 0; for (const [k, v] of W[i]) { s += v * u[k]; w += v; }
    u[i] += 1.6 * (s / w - u[i]);
  }
  const top = Math.max(...u), pos = [], idx = [], back = i => i < inner ? P.length + i : i;
  P.forEach((p, i) => pos.push(p[0], p[1], i < inner ? depth * Math.sqrt(Math.max(0, u[i]) / top) : 0));
  for (let i = 0; i < inner; i++) pos.push(P[i][0], P[i][1], -pos[i * 3 + 2]);
  for (const [a, c, e] of T) idx.push(a, c, e, back(a), back(e), back(c));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// A rubbery tube whose spine is redrawn every frame: necks, arms, legs, tails.
class Bendy {
  constructor(parent, { rings = 20, sides = 12, r, color, line, flat = 1, ref = V(0, 0, 1), cap = true }) {
    Object.assign(this, { rings, sides, flat, ref, cap });
    this.rad = []; for (let i = 0; i < rings; i++) this.rad.push(r(i / (rings - 1)));
    const n = (rings + 2) * (sides + 1), g = this.g = new THREE.BufferGeometry();
    const A = k => new THREE.BufferAttribute(new Float32Array(n * k), k);
    this.pos = A(3); this.nor = A(3); const col = A(3), lin = A(3); this.cr = A(2);
    const idx = [];
    for (let i = 0; i < rings + 2; i++) {
      const t = clamp((i - 1) / (rings - 1), 0, 1), c = new THREE.Color(color(t)), l = new THREE.Color(line(t));
      for (let j = 0; j <= sides; j++) {
        const k = i * (sides + 1) + j; col.setXYZ(k, c.r, c.g, c.b); lin.setXYZ(k, l.r, l.g, l.b);
        if (i < rings + 1 && j < sides) idx.push(k, k + sides + 1, k + 1, k + 1, k + sides + 1, k + sides + 2);
      }
    }
    g.setIndex(idx);
    g.setAttribute('position', this.pos); g.setAttribute('normal', this.nor); g.setAttribute('sn', this.nor);
    g.setAttribute('color', col); g.setAttribute('line', lin); g.setAttribute('cray', this.cr);
    this.mesh = inked(g); this.mesh.frustumCulled = false; this.mesh.children[0].frustumCulled = false; parent.add(this.mesh);
    this.curve = new THREE.CatmullRomCurve3([], false, 'centripetal'); this.fresh = true;
    this.c = []; for (let i = 0; i < rings; i++) this.c.push(V());
    this.round = []; for (let j = 0; j <= sides; j++) this.round.push(Math.cos(j / sides * Math.PI * 2), Math.sin(j / sides * Math.PI * 2));
  }
  set(pts) {
    const { rings, sides, rad, c, pos, nor, round, flat: f } = this, P = pos.array, M = nor.array, T = Bendy.T, N = Bendy.N, B = Bendy.B;
    this.curve.points = pts;
    for (let i = 0; i < rings; i++) this.curve.getPoint(i / (rings - 1), c[i]);
    let len = 0;
    for (let i = 0; i < rings + 2; i++) {
      const q = clamp(i - 1, 0, rings - 1), tip = i === 0 || i === rings + 1, a = c[Math.max(0, q - 1)], b = c[Math.min(rings - 1, q + 1)];
      T.subVectors(b, a); const span = T.length() || 1; T.divideScalar(span);
      N.copy(this.ref).addScaledVector(T, -this.ref.dot(T)).normalize(); B.crossVectors(N, T);
      const slope = (rad[Math.min(rings - 1, q + 1)] - rad[Math.max(0, q - 1)]) / span, r = tip ? .0001 : rad[q];
      if (i > 1 && i < rings + 1) len += c[q].distanceTo(c[q - 1]);
      const { x: cx, y: cy, z: cz } = c[q], nx = N.x, ny = N.y, nz = N.z, bx = B.x, by = B.y, bz = B.z, tx = T.x, ty = T.y, tz = T.z;
      for (let j = 0, o = i * (sides + 1) * 3; j <= sides; j++, o += 3) { // runs tens of thousands of times a frame, so it writes straight to the arrays
        const cs = round[j * 2], sn = round[j * 2 + 1], cf = cs * f, cd = cs / f;
        P[o] = cx + (nx * cf + bx * sn) * r; P[o + 1] = cy + (ny * cf + by * sn) * r; P[o + 2] = cz + (nz * cf + bz * sn) * r;
        if (tip) { const s = i ? 1 : -1; M[o] = tx * s; M[o + 1] = ty * s; M[o + 2] = tz * s; }
        else {
          const x = nx * cd + bx * sn - tx * slope, y = ny * cd + by * sn - ty * slope, z = nz * cd + bz * sn - tz * slope, L = Math.sqrt(x * x + y * y + z * z) || 1;
          M[o] = x / L; M[o + 1] = y / L; M[o + 2] = z / L;
        }
        if (this.fresh) this.cr.setXY(o / 3, j / sides * Math.PI * 2 * Math.max(.12, rad[q]), len);
      }
    }
    this.fresh = false; pos.needsUpdate = nor.needsUpdate = true; return this;
  }
}
Bendy.T = V(); Bendy.N = V(); Bendy.B = V();

// Where a foot is at phase p of a step. `s` is how far it travels while planted.
function step(p, s, lift, plant = .56) {
  p = ((p % 1) + 1) % 1;
  if (p < plant) return { z: s * (.5 - p / plant), y: 0, up: 0 };
  const q = (p - plant) / (1 - plant), e = q * q * (3 - 2 * q);
  return { z: s * (e - .5), y: Math.sin(q * Math.PI) * lift, up: Math.sin(q * Math.PI) * (q < .5 ? 1 : .6) };
}

const prism = (pts, d) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
