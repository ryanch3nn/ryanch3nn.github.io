// The world: launch pad, rocket, bridge, water and clouds. Units are metres.
import * as THREE from 'three';
export const ROCKET = 1, BODY = 2; // render layers: rocket with flame, rocket alone
export const Y = { base: 4.2, bay: 6.6, tank: 9, inter: 38, two: 44, fair: 50, tip: 64 }, R = 2.5, RF = 3.05;
export const SPAN = { z: -700, a: -525, b: -190, top: 142, deck: 34, sag: 96 }; // the bridge
export const cable = x => { const m = (SPAN.a + SPAN.b) / 2, l = (SPAN.b - SPAN.a) / 2; return SPAN.top - SPAN.sag * (1 - ((x - m) / l) ** 2); };

const rnd = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 1 | 0, (s >>> 0) / 4294967296))(11);
const canvas = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d'), w, h); return c; };
const tex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.wrapS = THREE.RepeatWrapping; return t; };

// Hull skin: weld rings, staggered seams, rivets, hatches, stencils and soot. Returns colour and bump maps.
function skin(w, h, metres, { base = '#b4b6b3', label = '', soot = 0, ring = 1.9, marks = true } = {}) {
  const px = h / metres, rows = Math.round(metres / ring), line = [];
  for (let i = 1; i < rows; i++) line.push(i * h / rows);
  const seams = []; for (let i = 0; i < rows; i++) for (let k = 0; k < 4; k++) seams.push([((k + (i % 2) / 2) / 4) * w, i * h / rows, h / rows]);
  const hatch = marks ? Array.from({ length: Math.round(metres / 3) }, () => [rnd() * w, rnd() * h, (.5 + rnd() * .7) * px, (.5 + rnd() * .9) * px]) : [];
  const bump = canvas(w, h, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c8c8c8'; for (const y of line) g.fillRect(0, y - 3, w, 6); g.fillStyle = '#303030'; for (const y of line) { g.fillRect(0, y - 5, w, 2); g.fillRect(0, y + 3, w, 2); }
    for (const [x, y, l] of seams) g.fillRect(x, y, 3, l); g.fillStyle = '#e8e8e8'; for (const y of line) for (let x = 0; x < w; x += 14) { g.fillRect(x, y - 15, 4, 4); g.fillRect(x, y + 11, 4, 4); }
    g.strokeStyle = '#202020'; g.lineWidth = 4; for (const [x, y, a, b] of hatch) g.strokeRect(x, y, a, b); });
  const col = canvas(w, h, g => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < rows; i++) for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(${rnd() > .5 ? '0,0,0' : '255,255,255'},${rnd() * .17})`; g.fillRect((k + (i % 2) / 2) * w / 4, i * h / rows, w / 4, h / rows); }
    for (let i = 0; i < 1500; i++) { const y = rnd() ** (1 / (1 + soot * 2)) * h; g.fillStyle = `rgba(20,20,22,${rnd() * (.05 + soot * .09)})`; g.fillRect(rnd() * w, y, 1 + rnd() * 5, 60 + rnd() * h * .12); }
    if (soot) for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(24,24,26,${soot * .11})`; g.fillRect(0, h * (.74 + i * .0044), w, h); }
    g.fillStyle = 'rgba(12,14,18,.8)'; for (const y of line) g.fillRect(0, y - 3, w, 7); g.fillStyle = 'rgba(12,14,18,.5)'; for (const [x, y, l] of seams) g.fillRect(x, y, 5, l);
    g.fillStyle = 'rgba(12,14,18,.35)'; for (const y of line) for (let x = 0; x < w; x += 14) { g.fillRect(x, y - 14, 3, 3); g.fillRect(x, y + 12, 3, 3); }
    g.strokeStyle = 'rgba(12,14,18,.7)'; g.lineWidth = 3; for (const [x, y, a, b] of hatch) { g.strokeRect(x, y, a, b); g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(x, y, a, b); g.fillStyle = 'rgba(12,14,18,.8)'; g.font = `${px * .22}px "B612 Mono",monospace`; g.fillText(['VENT', 'LIFT', 'NO STEP', 'LOX', 'RP-1', 'GND'][rnd() * 6 | 0], x, y + b + px * .28); }
    if (label) for (const u of [0, .5, 1]) { const s = Math.min(px * 2, h * .62 / label.length); g.fillStyle = '#10131a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(w * u, h * .36); g.scale((w / (2 * Math.PI * R)) / px, 1); g.font = `700 ${s}px B612,sans-serif`; [...label].forEach((c, i) => g.fillText(c, 0, (i - (label.length - 1) / 2) * s * 1.04)); g.restore(); } });
  return { map: tex(col), bumpMap: tex(bump, false), bumpScale: 2.2 };
}

// Joins meshes that share a material into one, so the graphics card gets a few big jobs instead of hundreds of small ones.
function merge(root, stop = () => false) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), sets = new Map(), walk = o => { for (const c of [...o.children]) { if (stop(c)) continue; if (c.isMesh && !c.isInstancedMesh && c.material.isMeshStandardMaterial) { sets.has(c.material) || sets.set(c.material, []); sets.get(c.material).push(c); } walk(c); } }; walk(root);
  for (const [mat, list] of sets) { if (list.length < 2) continue; const parts = list.map(m => { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); return g.applyMatrix4(m.matrixWorld.clone().premultiply(inv)); }), out = new THREE.BufferGeometry();
    for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(parts.reduce((s, g) => s + g.attributes.position.count * k, 0)); let i = 0; for (const g of parts) { a.set(g.attributes[n].array, i); i += g.attributes[n].array.length; } out.setAttribute(n, new THREE.BufferAttribute(a, k)); }
    for (const m of list) m.removeFromParent(); const m = new THREE.Mesh(out, mat); m.castShadow = m.receiveShadow = true; root.add(m); }
}

export function buildSite(label, clouds) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x04070d); scene.fog = new THREE.Fog(0x1b2c38, 260, 2600);
  const mat = (color, roughness = .8, metalness = 0, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...more });
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, s = 48, open = false, ...arc) => new THREE.CylinderGeometry(a, b, h, s, 1, open, ...arc);
  const add = (g, m, x = 0, y = 0, z = 0, to = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  const V = (...a) => new THREE.Vector3(...a);
  const tube = (pts, r, m, to = scene, seg = 28) => { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg, r, 8), m); o.castShadow = true; to.add(o); return o; };
  // Any number of beams drawn as one object
  const lattice = (beams, m, to = scene, shadow = true) => { const o = new THREE.Object3D(), I = new THREE.InstancedMesh(box(1, 1, 1), m, beams.length), A = V(), B = V(); beams.forEach(([a, b, t], i) => { A.fromArray(a); B.fromArray(b); o.position.copy(A).add(B).multiplyScalar(.5); o.up.set(0, 1, .001); o.lookAt(B); o.scale.set(t, t, A.distanceTo(B)); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.castShadow = I.receiveShadow = shadow; to.add(I); return I; };

  // --- light
  const key = new THREE.DirectionalLight(0xffffff, 3.7); key.position.set(-70, 62, 62); key.target.position.set(0, 26, 0); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -52, right: 52, top: 60, bottom: -46, far: 260 }); key.shadow.bias = -.0004; key.shadow.normalBias = .05;
  const rim = new THREE.DirectionalLight(0xcfe2ff, 2.6); rim.position.set(80, 40, -50); const amb = new THREE.HemisphereLight(0x9fb4c4, 0x0a0d10, .55), glow = new THREE.PointLight(0xff6a20, 0, 220, 1.3);
  for (const l of [key, rim, amb, glow]) { l.layers.enable(ROCKET); scene.add(l); } scene.add(key.target);

  // --- sun, sky and clouds
  const sun = V(-560, 330, -1500), disc = new THREE.Mesh(new THREE.CircleGeometry(74, 64), new THREE.MeshBasicMaterial({ color: 0xf4f0da, fog: false })); disc.position.copy(sun); scene.add(disc);
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 420 }, () => [(rnd() - .5) * 4200, 250 + rnd() * 2300, -2100]).flat(), 3)), new THREE.PointsMaterial({ color: 0xbfc9c4, size: 2.2, sizeAttenuation: false, fog: false })); scene.add(stars);
  const bank = [], cloud = (i, x, y, z, w, { flip = 1, k = 1, o = 1, v = 1 } = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({ map: clouds[i % clouds.length], transparent: true, depthWrite: false, fog: false, opacity: o, side: THREE.DoubleSide })); m.material.color.setScalar(k); m.position.set(x, y, z); m.scale.x = flip; m.userData = { x, v }; m.renderOrder = Math.round(z / 100); scene.add(m); bank.push(m); return m; };
  // far bank along the horizon, then bigger ones, then ones the rocket flies through
  for (const a of [[0, -1250, 150, -1900, 1150, { k: .1 }], [1, -420, 120, -1950, 1050, { k: .12, flip: -1 }], [2, 420, 150, -1900, 1250, { k: .12 }], [3, 1150, 190, -1950, 1300, { k: .14 }],
    [1, -900, 330, -1420, 900, { k: .62, v: 1.6 }], [4, -250, 235, -1350, 640, { k: .3, flip: -1, v: 1.6 }], [2, 600, 300, -1450, 960, { k: .5, v: 1.5 }], [0, 330, 600, -1500, 560, { k: .3, v: 2 }], [3, -330, 660, -1550, 520, { k: .26, v: 2 }],
    [3, -640, 60, -640, 250, { k: .5, v: 2.4 }],
    [0, -50, 150, -70, 150, { v: 3 }], [2, 48, 205, -40, 130, { flip: -1, v: 3 }], [4, -30, 255, 22, 100, { o: .9, v: 3 }], [1, 40, 300, -60, 180, { v: 3 }], [3, -70, 330, -50, 170, { v: 3 }]]) cloud(...a);

  // --- water, far shore, land
  const water = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec3 w;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float d=-w.z;vec2 q=vec2(w.x*.02,d*.09);float r=n(q+vec2(t*.12,t*.3))*.6+n(q*vec2(3.,2.7)-vec2(t*.2,0.))*.4;float s=exp(-pow((w.x+.373*d)/(70.+d*.07),2.));float g=.012+.03*smoothstep(.45,.75,r)+smoothstep(.5,.66,r)*s*.75;gl_FragColor=vec4(vec3(.8,.95,1.)*g,1.);}` });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(9000, 2300), water); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -1, -1330); scene.add(sea);
  { const pts = [[-3200, -4]]; for (let x = -3200; x <= 3200; x += 40) pts.push([x, 16 + 46 * Math.abs(Math.sin(x * .0021 + 1) * Math.sin(x * .0007 + 2)) + rnd() * 9]); pts.push([3200, -4]); const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))), new THREE.MeshBasicMaterial({ color: 0x0a141b, fog: false })); m.position.z = -1800; scene.add(m); }
  const land = tex(canvas(2048, 2048, (g, w) => { g.fillStyle = '#2c342f'; g.fillRect(0, 0, w, w); for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${rnd() > .45 ? '128,140,120' : '6,10,10'},${rnd() * .4})`; const s = 1 + rnd() * 7; g.fillRect(rnd() * w, rnd() * w, s * 2, s); } g.strokeStyle = '#8d9088'; for (const [l, p] of [[20, [1024, 1100, 1010, 1500, 800, 2060]], [9, [1024, 1024, 1500, 1060, 2060, 960]], [9, [1024, 1010, 560, 1050, -20, 930]], [5, [1100, 980, 1300, 900, 1500, 860]], [5, [900, 980, 760, 900, 520, 880]]]) { g.lineWidth = l; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(...p.slice(2)); g.stroke(); } }));
  const ground = add(new THREE.PlaneGeometry(760, 420), mat(0xffffff, .95, 0, { map: land })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -.4, 30); ground.castShadow = false;
  { const b = []; for (let x = -375; x < 375; x += 9) b.push([[x, 0, -178], [x + 9 * (rnd() - .3), .8 + rnd() * 2, -178 - rnd() * 6], 1 + rnd() * 4]); lattice(b, mat(0x4d524c, 1)); } // shoreline rocks

  // --- pad
  const concrete = tex(canvas(2048, 2048, (g, w) => { g.fillStyle = '#8f918c'; g.fillRect(0, 0, w, w); for (let i = 0; i < 12000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '200,200,190' : '16,18,18'},${rnd() * .2})`; g.fillRect(rnd() * w, rnd() * w, rnd() * 26, rnd() * 7); } g.strokeStyle = 'rgba(10,12,12,.75)'; g.lineWidth = 4; for (let i = 0; i <= 12; i++) { g.strokeRect(i * w / 12, -9, 0, w + 20); g.strokeRect(-9, i * w / 12, w + 20, 0); } g.fillStyle = 'rgba(8,9,10,.5)'; for (let i = 0; i < 400; i++) { const a = rnd() * 6.28, r = rnd() * rnd() * 560; g.fillRect(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, 60, 14); } g.strokeStyle = '#e5e4d8'; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, w / 2, 610, 0, 7); g.stroke(); g.setLineDash([50, 34]); g.strokeRect(120, 120, w - 240, w - 240); }));
  add(box(64, 2, 64), mat(0xffffff, .92, 0, { map: concrete }), 0, .2, 0); add(box(9, 1.6, 46), mat(0x050607, 1), 0, .5, 12);
  const steel = mat(0x8b9296, .5, .7), dark = mat(0x23272b, .55, .5), pale = mat(0xb9bdb9, .7, .1);
  { const b = []; for (const z of [-31.5, 31.5]) for (let x = -31; x <= 31; x += 3.1) b.push([[x, 1.2, z], [x, 2.6, z], .1]); for (const x of [-31.5, 31.5]) for (let z = -31; z <= 31; z += 3.1) b.push([[x, 1.2, z], [x, 2.6, z], .1]); for (const h of [1.9, 2.6]) for (const s of [-31.5, 31.5]) b.push([[-31.5, h, s], [31.5, h, s], .09], [[s, h, -31.5], [s, h, 31.5], .09]);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a); b.push([[c * 6.4, 1, s * 6.4], [c * 3.1, 6, s * 3.1], .55], [[c * 5, 1, s * 5], [c * 3.1, 6, s * 3.1], .3], [[c * 6.4, 1, s * 6.4], [c * 5, 1, s * 5], .4], [[c * 3.1, 6, s * 3.1], [c * 2.5, 7, s * 2.5], .6]); } lattice(b, steel); }
  const ringM = add(new THREE.TorusGeometry(3.9, .32, 12, 48), steel, 0, 2.9, 0); ringM.rotation.x = Math.PI / 2;

  // --- tower with floors, stairs, arms and hoses
  { const b = [], T = [-14.5, -8], w = 3.6, top = 69, lv = 4, P = (x, y, z) => [T[0] + x * w, y, T[1] + z * w], c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const [x, z] of c) b.push([P(x, 1, z), P(x, top, z), .5]); for (let y = 1, f = 0; y < top; y += lv, f++) { c.forEach(([x, z], i) => { const [u, v] = c[(i + 1) % 4]; b.push([P(x, y + lv, z), P(u, y + lv, v), .28], f % 2 ? [P(x, y, z), P(u, y + lv, v), .17] : [P(u, y, v), P(x, y + lv, z), .17], [P(x, y + lv + 1.1, z), P(u, y + lv + 1.1, v), .07]); }); b.push([P(-.5, y, .3), P(.5, y + lv, .3), .3]); for (let k = -2; k <= 2; k++) b.push([P(k / 2.5, y + lv, -1), P(k / 2.5, y + lv, 1), .1]); }
    for (const [y, x1, z1] of [[21, -2.7, -.8], [41, -2.7, -.8], [55, -3.3, -.9]]) { const A = [T[0] + w, y, T[1] + 2], n = 8; for (const h of [0, 2]) for (const s of [-.8, .8]) b.push([[A[0], y + h, A[2] + s], [x1, y + h, z1 + s], .2]); for (let i = 0; i < n; i++) { const L = f => [A[0] + (x1 - A[0]) * f, A[2] + (z1 - A[2]) * f], p = L(i / n), q = L((i + 1) / n); for (const s of [-.8, .8]) b.push([[p[0], y, p[1] + s], [q[0], y + 2, q[1] + s], .1], [[q[0], y, q[1] + s], [q[0], y + 2, q[1] + s], .1]); } }
    b.push([P(0, top, 0), P(0, top + 14, 0), .3], [P(-1, top, 0), P(0, top + 7, 0), .14], [P(1, top, 0), P(0, top + 7, 0), .14], [P(1, top - 1, 0), P(4.2, top - 1, .9), .4], [P(0, top + 5, 0), P(4.2, top - 1, .9), .1]); lattice(b, mat(0x6d7679, .6, .5));
    for (const y of [19.5, 22, 39.5, 42, 54]) tube([[-11, y + 1.5, -5], [-7, y - 2.4, -2.6], [-2.45, y, -.5]], .15, dark); }
  // --- lightning masts and their wires, tanks, hangar, water tower
  { const b = [], M = [[50, -48], [92, -60]]; for (const [x, z] of M) { for (let y = 0; y < 76; y += 5) { const r = 2.4 * (1 - y / 88), q = 2.4 * (1 - (y + 5) / 88); for (let k = 0; k < 3; k++) { const a = k * 2.094, e = (k + 1) * 2.094; b.push([[x + r * Math.cos(a), y, z + r * Math.sin(a)], [x + q * Math.cos(a), y + 5, z + q * Math.sin(a)], .24], [[x + r * Math.cos(a), y, z + r * Math.sin(a)], [x + q * Math.cos(e), y + 5, z + q * Math.sin(e)], .11]); } } b.push([[x, 76, z], [x, 88, z], .2]); }
    lattice(b, mat(0x7d868a, .6, .5)); for (const [i, j] of [[0, 1]]) { const [a, c] = M[i], [e, f] = M[j]; tube(Array.from({ length: 9 }, (_, k) => { const u = k / 8; return [a + (e - a) * u, 86 - 9 * 4 * u * (1 - u), c + (f - c) * u]; }), .07, pale); } }
  for (const [x, z, r] of [[52, -78, 7], [70, -84, 7]]) { add(new THREE.SphereGeometry(r, 40, 24), mat(0xc9ccc6, .5), x, r + 3, z); const b = []; for (let k = 0; k < 8; k++) { const a = k * .785; b.push([[x + r * .9 * Math.cos(a), 0, z + r * .9 * Math.sin(a)], [x + r * .9 * Math.cos(a), r + 3, z + r * .9 * Math.sin(a)], .4]); } lattice(b, steel); }
  for (let k = 0; k < 4; k++) { const t = add(cyl(1.9, 1.9, 13, 24), pale, 40, 2.6, -18 - k * 5); t.rotation.z = Math.PI / 2; }
  add(box(46, 17, 26), mat(0x7c827f, .9), 105, 8, -96); for (let k = 0; k < 11; k++) add(box(.5, 17, .5), dark, 84 + k * 4.2, 8, -82.8); add(box(14, 13, .4), dark, 105, 6.5, -82.8);

  // --- suspension bridge
  { const b = [], { z, a, b: e, top, deck } = SPAN, W = 13; for (const x of [a, e]) { for (const s of [-W, W]) { b.push([[x, -4, z + s], [x, top + 4, z + s], 7]); } for (const y of [deck - 5, 66, 98, top]) b.push([[x, y, z - W], [x, y, z + W], 6]); }
    for (let i = 0; i < 4; i++) b.push([[a, 40 + i * 24, z - W], [a, 60 + i * 24, z + W], 2]);
    for (const s of [-W, W]) { b.push([[a - 260, deck, z + s], [e + 520, deck, z + s], 3], [[a - 260, deck - 8, z + s], [e + 520, deck - 8, z + s], 1.6]); for (let x = a - 260; x < e + 520; x += 14) b.push([[x, deck, z + s], [x + 7, deck - 8, z + s], 1], [[x + 7, deck - 8, z + s], [x + 14, deck, z + s], 1]);
      let p; for (let x = a; x <= e + .1; x += (e - a) / 40) { const y = cable(x); if (p) b.push([[p[0], p[1], z + s], [x, y, z + s], 2.4]); b.push([[x, deck, z + s], [x, y, z + s], .7]); p = [x, y]; }
      for (const [x, d] of [[a, -1], [e, 1]]) { let q = [x, top]; for (let k = 1; k <= 18; k++) { const u = k / 18, X = x + d * 190 * u, y = top - (top - deck) * (1 - (1 - u) ** 1.35); b.push([[q[0], q[1], z + s], [X, y, z + s], 2.2], [[X, deck, z + s], [X, y, z + s], .6]); q = [X, y]; } } }
    for (let x = e + 215; x < e + 520; x += 60) b.push([[x, -4, z], [x, deck - 6, z], 9]);
    lattice(b, new THREE.MeshBasicMaterial({ color: 0xb4c4c2, fog: false }), scene, false);
    const lamps = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 44 }, (_, i) => [a - 250 + i * 24, deck + 4, z + W + 1]).flat(), 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 3, sizeAttenuation: false, fog: false })); scene.add(lamps); }

  // --- rocket
  const rocket = new THREE.Group(); scene.add(rocket); const parts = {}, part = n => { const g = new THREE.Group(); g.name = n; rocket.add(g); return parts[n] = g; };
  const whiteT = skin(2048, 4096, 29, { label, soot: .8 }), whiteS = skin(2048, 1024, 6), black = skin(2048, 1024, 6, { base: '#24272b' }), fairT = skin(2048, 2048, 14, { ring: 3.4 });
  const W1 = mat(0xffffff, .44, .1, whiteT), W2 = mat(0xffffff, .44, .1, whiteS), B = mat(0xffffff, .5, .3, black), Bd = mat(0xffffff, .5, .3, { ...black, side: 2 }), FA = mat(0xffffff, .4, .05, { ...fairT, side: 2 });
  const nickel = mat(0x9a9793, .28, .95, { side: 2 }), carbon = mat(0x2b2f34, .42, .4), ti = mat(0x8f8b86, .42, .85), brass = mat(0xb7a27a, .35, .8);
  // A piece that flies outwards when the rocket is taken apart: how far along x, y, z
  const pieces = [], piece = (to, x, y, z, g = new THREE.Group()) => { g.parent || to.add(g); g.userData.fly = [x, y, z]; pieces.push(g); return g; };
  const bell = (r0, r1, h) => new THREE.LatheGeometry(Array.from({ length: 26 }, (_, i) => { const f = i / 25; return new THREE.Vector2(r0 + (r1 - r0) * Math.pow(f, .62) + (i % 3 ? 0 : .018), -h * f); }), 40);
  { const g = part('engines'); add(cyl(2.42, 2.42, .3), dark, 0, Y.bay, 0, g);
    const pos = [[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4 + .39) * 1.72, Math.sin(i * Math.PI / 4 + .39) * 1.72])];
    for (const [x, z] of pos) { const g = piece(parts.engines, x * 2.4, x || z ? -.4 : -2.2, z * 2.4); add(bell(.16, .56, 1.65), nickel, x, 5.85, z, g); add(cyl(.2, .17, .5, 20), brass, x, 6.1, z, g); add(new THREE.TorusGeometry(.3, .05, 8, 24), brass, x, 5.62, z, g).rotation.x = Math.PI / 2; const a = Math.atan2(z, x); add(cyl(.12, .12, .62, 14), ti, x + Math.cos(a + 1.3) * .36, 6.05, z + Math.sin(a + 1.3) * .36, g); tube([[x + .34, 6.4, z], [x + .5, 5.95, z + .1], [x + .27, 5.62, z]], .045, ti, g, 14); tube([[x - .1, 6.4, z + .3], [x - .3, 6, z + .36], [x - .2, 5.7, z + .2]], .035, ti, g, 14); } }
  { const g = part('stage1'); const half = (y0, y1, to) => { const c = cyl(R, R, y1 - y0, 96), v = c.attributes.uv; for (let i = 0; i < v.count; i++) v.setY(i, (y0 - 9 + v.getY(i) * (y1 - y0)) / 29); return add(c, W1, 0, (y0 + y1) / 2, 0, to); }, up = piece(g, 0, 3, 0), CUT = 27.55; // the hull parts between the two words painted on it
    half(9, CUT, g); half(CUT, 38, up); add(new THREE.SphereGeometry(R * .96, 48, 20, 0, 7, 0, 1.5), mat(0xa8aeb0, .3, .8), 0, CUT - .1, 0, g).scale.y = .55; add(cyl(R + .02, R + .06, 2.4, 96), B, 0, 7.8, 0, g); for (const y of [6.7, 9, 37.9]) { const t = add(new THREE.TorusGeometry(R + .03, .075, 8, 96), ti, 0, y, 0, y > 30 ? up : g); t.rotation.x = Math.PI / 2; }
    add(new THREE.SphereGeometry(R * .97, 48, 20, 0, 7, 0, 1.45), mat(0xa8aeb0, .3, .8), 0, 37.6, 0, up).scale.y = .5;
    for (const a of [.95, 3.9]) { const f = new THREE.Group(); f.rotation.y = a; piece(g, Math.sin(a) * 5, 1.4, Math.cos(a) * 5, f); g.add(f); add(box(.34, 29.4, .5), mat(0xb9bab5, .5), 0, 23.3, R + .1, f); for (let y = 10; y < 38; y += 2.4) add(box(.5, .12, .62), dark, 0, y, R + .1, f); add(cyl(.09, .09, 28, 10), ti, .42, 23, R + .06, f); }
    // folded landing legs
    for (let i = 0; i < 4; i++) { const f = new THREE.Group(); const q0 = i * Math.PI / 2 + Math.PI / 4; f.rotation.y = q0; piece(g, Math.sin(q0) * 7.5, -1.5, Math.cos(q0) * 7.5, f); g.add(f); const s = new THREE.Shape(); s.moveTo(-1.02, 0); s.lineTo(-1.08, 1.4); s.lineTo(-.36, 8.4); s.quadraticCurveTo(0, 9.3, .36, 8.4); s.lineTo(1.08, 1.4); s.lineTo(1.02, 0); s.closePath(); const l = add(new THREE.ExtrudeGeometry(s, { depth: .34, bevelSize: .1, bevelThickness: .1, bevelSegments: 3 }), carbon, 0, 6.9, R - .02, f); add(cyl(.17, .22, 6.2, 18), pale, 0, 10.6, R + .5, f); add(cyl(.11, .11, 2.6, 14), ti, 0, 14.6, R + .46, f); add(box(1.5, .3, .5), dark, 0, 7.1, R + .3, f); for (const q of [-.62, .62]) tube([[q, 7.6, R + .46], [q * .6, 11, R + .46], [q * .2, 15, R + .42]], .05, ti, f, 10); } }
  { const g = part('interstage'); add(cyl(R + .01, R + .01, 6, 96, true), Bd, 0, 41, 0, g); for (const y of [38.15, 43.9]) add(new THREE.TorusGeometry(R + .03, .08, 8, 96), ti, 0, y, 0, g).rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const f = new THREE.Group(); const q0 = i * Math.PI / 2 + Math.PI / 4; f.rotation.y = q0; piece(g, Math.sin(q0) * 5.5, 0, Math.cos(q0) * 5.5, f); g.add(f); add(box(.9, .9, .6), dark, 0, 42.5, R + .15, f); const b = []; const w = 1.05, h = 3.2, z = R + .62, y0 = 39.1; for (let k = -6; k <= 9; k++) { const c = k * .42; for (const s of [1, -1]) { let p = []; for (let t = 0; t <= 1.001; t += .05) { const x = -w + 2 * w * t, y = c + s * (x + w) * 1.05 + (s < 0 ? 1.1 : 0); if (y >= 0 && y <= h) p.push([x, y0 + y, z]); } if (p.length > 1) b.push([p[0], p.at(-1), .07]); } } b.push([[-w, y0, z], [w, y0, z], .16], [[-w, y0 + h, z], [w, y0 + h, z], .2], [[-w, y0, z], [-w, y0 + h, z], .16], [[w, y0, z], [w, y0 + h, z], .16]); lattice(b, ti, f); }
    for (const a of [0, Math.PI]) { const f = new THREE.Group(); f.rotation.y = a + .35; g.add(f); add(box(.8, 1, .4), pale, 0, 43, R + .12, f); for (const x of [-.2, .2]) add(cyl(.07, .13, .3, 12), dark, x, 43, R + .4, f).rotation.x = Math.PI / 2; } }
  { let g = part('stage2'); add(cyl(R, R, 6, 96), W2, 0, 47, 0, g); { const v = piece(g, 0, -1.2, 0); add(bell(.24, 1.55, 3.7), nickel, 0, 43.3, 0, v); add(cyl(.34, .26, 1, 24), brass, 0, 43.6, 0, v); } for (const y of [44.1, 49.9]) add(new THREE.TorusGeometry(R + .03, .08, 8, 96), ti, 0, y, 0, g).rotation.x = Math.PI / 2; for (const a of [1, 3, 5]) add(new THREE.SphereGeometry(.45, 20, 14), brass, Math.cos(a) * 1.6, 43.6, Math.sin(a) * 1.6, g); }
  const prof = [[R, 50], [R + .03, 50.4], [RF, 51.9], [RF, 57.4]]; for (let i = 1; i <= 24; i++) { const f = i / 24; prof.push([RF * Math.pow(1 - f ** 1.75, .62), 57.4 + 6.6 * f]); }
  const halves = []; { const g = part('fairing'); for (const s of [0, 1]) { const h = new THREE.Group(); g.add(h); halves.push(h); add(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(...p)), 64, s * Math.PI, Math.PI), FA, 0, 0, 0, h); for (const e of [0, Math.PI]) { const a = s * Math.PI + e; tube(prof.slice(1, -1).map(([r, y]) => [Math.sin(a) * (r + .02), y, Math.cos(a) * (r + .02)]), .055, dark, h, 60); } for (const a of [.7, 1.57, 2.4]) { const q = s * Math.PI + a, b = add(box(.5, .3, .06), dark, Math.sin(q) * (RF + .01), 52.8, Math.cos(q) * (RF + .01), h); b.rotation.y = q; } } }
  { const g = part('payload'); add(cyl(.9, 1.9, 1.6, 40), carbon, 0, 51, 0, g); add(cyl(.95, .95, .2, 40), ti, 0, 51.9, 0, g); add(box(2, 3, 2), mat(0xc9cdbf, .3, .8), 0, 53.6, 0, g); for (const s of [-1, 1]) { const w = piece(g, s * 1.8, 0, 0), sun = mat(0x1b2a44, .25, .6); for (let k = 0; k < 3; k++) add(box(.06, 3.3, 1.9), sun, s * (1.15 + k * .1), 53.7, 0, w); add(box(.5, .5, .5), brass, s * .6, 55.3, .5, g); } const d = add(new THREE.SphereGeometry(.95, 32, 12, 0, 7, 0, 1.1), pale, 0, 56.4, 0, g); d.rotation.x = Math.PI - .4; add(cyl(.05, .05, 1.2, 8), ti, 0, 55.6, 0, g); add(cyl(.02, .02, 2, 6), ti, .7, 56, -.6, g); }

  for (const n in parts) merge(parts[n], c => halves.includes(c) || pieces.includes(c)); for (const h of [...halves, ...pieces]) merge(h); merge(scene, c => c == rocket);
  rocket.traverse(m => m.layers.enable(BODY));
  // --- flame
  const fire = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: 2, uniforms: { t: { value: 0 }, on: { value: 0 } }, vertexShader: 'varying vec2 u;varying float f;uniform float t,on;void main(){u=uv;vec3 p=position;float k=1.-uv.y;p.xz*=1.+.14*sin(t*31.+k*24.)*k;p.y*=on;f=abs(normalize(normalMatrix*normal).z);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: 'varying vec2 u;varying float f;uniform float t,on;void main(){float k=1.-u.y;float a=pow(f,1.4)*pow(1.-k,1.2)*on*(.8+.2*sin(t*44.-k*70.));vec3 c=mix(vec3(1.,.8,.45),vec3(1.,.2,.02),smoothstep(0.,.5,k));gl_FragColor=vec4(c*a*2.2,a);}' });
  const flame = new THREE.Group(); flame.position.y = 4.3; rocket.add(flame); for (const [r, h] of [[2.5, 42], [1.3, 26]]) { const g = new THREE.CylinderGeometry(r * .9, r * .4, h, 40, 24, true); g.translate(0, -h / 2, 0); flame.add(new THREE.Mesh(g, fire)); }
  rocket.traverse(m => m.layers.enable(ROCKET));
  // --- launch smoke, using the same cloud pictures
  const smoke = Array.from({ length: 46 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: clouds[i % clouds.length], transparent: true, depthWrite: false, opacity: 0, fog: false })); s.userData = { a: rnd() * 6.28, v: .5 + rnd(), o: rnd() }; scene.add(s); return s; });

  const offs = { engines: 5, stage1: 8, interstage: 14, stage2: 19.5, payload: 21.5, fairing: 22.5 };
  function update(time, rise, burn, open, cam) {
    water.uniforms.t.value = time; rocket.position.set(burn > .2 ? Math.sin(time * 47) * .03 * burn : 0, rise, 0); stars.position.y = disc.userData.y = rise * .9; disc.position.y = sun.y + rise * .9;
    for (const m of bank) { m.position.x = m.userData.x + Math.sin(time * .02 * m.userData.v + m.userData.x) * 14; if (m.position.z > -200) m.lookAt(cam.position.x, m.position.y, cam.position.z); else m.position.y = m.userData.y ??= m.position.y; }
    for (const n in parts) parts[n].position.y = offs[n] * open;
    for (const g of pieces) g.position.fromArray(g.userData.fly).multiplyScalar(open);
    halves[0].position.x = open * 5; halves[1].position.x = -open * 5; halves[0].rotation.z = -open * .07; halves[1].rotation.z = open * .07;
    fire.uniforms.t.value = time; fire.uniforms.on.value = burn; flame.visible = burn > .01; glow.position.set(0, Math.max(2, rise - 6), 7); glow.intensity = burn * 3200;
    for (const s of smoke) { const d = s.userData, l = (time * .24 * d.v + d.o) % 1, r = 5 + l * 54 * d.v; s.visible = burn > .01; s.position.set(Math.cos(d.a) * r, 3 + l * 13 * d.o, Math.sin(d.a) * r * .7); s.scale.set(18 + l * 46, 12 + l * 24, 1); s.material.opacity = burn * Math.min(1, (1 - l) * 1.6) * .95; }
  }
  return { scene, sun: disc, key, bank, halves, rocket, parts, prof, update };
}

// Neutral studio reflections for the metal parts
export function studio(renderer) { const s = new THREE.Scene(), b = (x, y, z, w, h, d, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k) })); m.position.set(x, y, z); s.add(m); }; s.background = new THREE.Color(.035, .045, .055); b(-9, 4, 4, .5, 12, 7, 7); b(9, 3, -4, .5, 12, 3, 4); b(0, 10, 0, 10, .4, 10, 1.4); b(3, 2, 10, 2, 9, .4, 1.2); const p = new THREE.PMREMGenerator(renderer); return p.fromScene(s, .015).texture; }

// Prints the picture as ordered dots in a fixed set of inks. The rocket gets a much finer dot than the world.
const glsl = h => { const c = new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace); return `vec3(${[c.r, c.g, c.b].map(v => v.toFixed(3))})`; };
export function printer(renderer, flame) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new THREE.Scene();
  const m = new THREE.ShaderMaterial({ depthTest: false, uniforms: { img: { value: null }, mask: { value: null }, res: { value: new THREE.Vector2() }, dot: { value: 3 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D img,mask;uniform vec2 res;uniform float dot;
    float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}float b4(vec2 a){return b2(.5*a)*.25+b2(a);}float b8(vec2 a){return b4(.5*a)*.25+b2(a);}
    vec3 cool(int i){return i<=0?vec3(.018,.026,.05):i==1?vec3(.05,.095,.165):i==2?vec3(.155,.265,.335):i==3?vec3(.415,.55,.55):i==4?vec3(.765,.80,.71):vec3(.985,.965,.865);}
    vec3 warm(int i){return ${flame.map((h, i) => i < 5 ? `i==${i}?${glsl(h)}:` : glsl(h)).join('')};}
    vec3 grade(vec3 c){c*=1.1;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
    vec3 print(vec2 px,float s,float lv){vec2 q=floor(px/s);vec3 c=grade(texture2D(img,(q+.5)*s/res).rgb);float l=dot3(c),t=clamp(l*lv,0.,5.);float i=floor(t+b8(q)*.98);float w=smoothstep(.14,.34,(c.r-c.b));return mix(cool(int(i)),warm(int(i)),step(.5,w+(b2(q)-.5)*.5));}
    void main(){vec2 px=gl_FragCoord.xy;float k=texture2D(mask,px/res).a;vec3 c;
     if(k>.5){vec3 g=grade(texture2D(img,px/res).rgb);float l=dot3(g);vec3 ph=mix(mix(cool(0),cool(3),smoothstep(0.,.5,l)),cool(5),smoothstep(.4,1.,l));if(g.r-g.b>.2)ph=g;c=mix(print(px,max(1.,floor(dot*.34+.5)),5.),ph,.62);}
     else c=print(px,dot,5.);gl_FragColor=vec4(c,1.);}`.replaceAll('dot3(', 'lum(').replace('vec3 cool', 'float lum(vec3 c){return c.r*.3+c.g*.59+c.b*.11;}\n    vec3 cool') });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); let full, mask; const flat = new THREE.MeshBasicMaterial({ side: 2 });
  return { size(w, h, dot) { full?.dispose(); mask?.dispose(); full = new THREE.WebGLRenderTarget(w, h, { samples: 4, type: THREE.HalfFloatType }); mask = new THREE.WebGLRenderTarget(w >> 1, h >> 1); m.uniforms.img.value = full.texture; m.uniforms.mask.value = mask.texture; m.uniforms.res.value.set(w, h); m.uniforms.dot.value = dot; },
    draw(world, camera) { renderer.setRenderTarget(full); renderer.render(world, camera); const bg = world.background, au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; world.background = null; world.overrideMaterial = flat; camera.layers.set(BODY); renderer.setClearColor(0, 0); renderer.setRenderTarget(mask); renderer.clear(); renderer.render(world, camera); camera.layers.set(0); world.overrideMaterial = null; world.background = bg; renderer.shadowMap.autoUpdate = au; renderer.setRenderTarget(null); renderer.render(scene, cam); } };
}
