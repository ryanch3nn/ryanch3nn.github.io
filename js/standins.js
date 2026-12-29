import * as THREE from 'three';
// Stand-ins for project photos, used until real ones are added.
export function standIns(renderer, env) {
  const out = {}, S = 900, target = new THREE.WebGLRenderTarget(S, S, { samples: 4, colorSpace: THREE.SRGBColorSpace });
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .5;
  const k = new THREE.DirectionalLight(0xffffff, 3.4); k.position.set(-4, 6, 5); const r = new THREE.DirectionalLight(0xffffff, 1.5); r.position.set(5, 2, -2); scene.add(k, r);
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 50); cam.position.set(3.2, 2.5, 6.4); cam.lookAt(0, 0, 0);
  const mat = (c, ro = .45, me = .3) => new THREE.MeshStandardMaterial({ color: c, roughness: ro, metalness: me }), L = mat(0xd8d8d4), D = mat(0x34373b), O = mat(0xa9c3d3, .5, .1), S2 = mat(0x9a9da1, .3, .9);
  const ink = new THREE.LineBasicMaterial({ color: 0x0b0d10 });
  const make = fn => { const g = new THREE.Group(), a = (geo, m, p = [0, 0, 0], ro = [0, 0, 0]) => { const x = new THREE.Mesh(geo, m); x.position.set(...p); x.rotation.set(...ro); g.add(x); x.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 32), ink)); return x; }; fn(a, (x, y, z) => new THREE.BoxGeometry(x, y, z), (r1, h, r2 = r1, n = 40) => new THREE.CylinderGeometry(r1, r2, h, n)); return g; }, H = Math.PI / 2;
  const models = {
    arm: make((a, b, c) => { a(c(.75, .3, .85), D, [-.5, -1.4, 0]); a(c(.45, .5), L, [-.5, -1, 0]); a(b(.36, 1.6, .4), O, [-.72, -.1, 0], [0, 0, .24]); a(c(.32, .62), D, [-.5, -.8, 0], [H, 0, 0]); a(c(.28, .6), D, [-.92, .72, 0], [H, 0, 0]); a(b(1.7, .3, .32), O, [-.1, .98, 0], [0, 0, .3]); a(c(.22, .5), D, [.72, 1.24, 0], [H, 0, 0]); a(b(.24, .9, .24), L, [.9, .8, 0], [0, 0, .36]); for (const s of [-1, 1]) a(b(.09, .5, .16), S2, [1.06 + s * .16, .2, 0], [0, 0, s * .12]); }),
    cart: make((a, b, c) => { for (const z of [-.62, .62]) a(b(2.7, .14, .14), S2, [0, -1.05, z]); for (const x of [-1.28, -.4, .4, 1.28]) a(b(.14, .14, 1.24), S2, [x, -1.05, 0]); a(b(2.5, .06, 1.2), L, [0, -.95, 0]); for (const x of [-1.15, 1.15]) for (const z of [-.6, .6]) { a(b(.24, .2, .2), D, [x, -1.2, z]); a(c(.21, .13), D, [x, -1.42, z], [H, 0, 0]); a(c(.09, .16), S2, [x, -1.42, z], [H, 0, 0]); }
      a(b(1.7, 1.75, .95), L, [.2, -.04, 0]); a(b(1.45, .8, .04), D, [.2, .3, .49]); for (let i = 0; i < 4; i++) { a(c(.09, .06), S2, [-.32 + i * .34, .48, .53], [H, 0, 0]); a(b(.14, .16, .05), O, [-.32 + i * .34, .14, .53]); } for (let i = 0; i < 5; i++) a(b(1.1, .03, .03), D, [.2, -.32 - i * .1, .49]);
      for (const z of [-.5, .5]) a(c(.045, 1.9), S2, [-1.2, -.02, z]); a(c(.055, 1.1), D, [-1.2, .93, 0], [H, 0, 0]); for (const y of [0, .09, .18]) a(new THREE.TorusGeometry(.3, .04, 8, 32), D, [.95 + y, .95, .1], [H, 0, 0]).position.set(.55, .88 + y, 0); }),
    transit: make((a, b, c) => { a(new THREE.SphereGeometry(1.15, 64, 40), L, [0, .45, 0]); a(new THREE.SphereGeometry(.24, 40, 24), D, [.62, .72, 1.35]); a(new THREE.TorusGeometry(1.95, .014, 6, 120), O, [0, .45, 0], [H - .12, .1, 0]);
      const y = x => -1.22 - .34 / (1 + Math.exp((Math.abs(x - .1) - .42) * 16)); for (let i = 0; i < 46; i++) { const x = -1.6 + i * 3.2 / 45; a(new THREE.SphereGeometry(.036, 10, 8), O, [x * .895, y(x) + Math.sin(i * 7.3) * .025, -x * .447]); } a(b(3.4, .02, .02), S2, [0, -1.75, 0], [0, .463, 0]); a(b(.02, .8, .02), S2, [-1.52, -1.36, .76]); }),
    alarm: make((a, b, c) => { a(b(2.7, .1, 1.8), O, [0, -.8, 0]); for (const x of [-1.2, 1.2]) for (const z of [-.76, .76]) a(c(.07, .14), S2, [x, -.78, z]); a(b(.42, .1, .42), D, [-.3, -.7, .25]); a(b(.3, .08, .3), D, [.35, -.71, .3]); for (const z of [-.45, .05, .55]) a(b(.5, .34, .4), S2, [-1.15, -.58, z]); for (let i = 0; i < 16; i++) for (const z of [-.7, -.58]) a(b(.035, .24, .035), S2, [-.7 + i * .11, -.64, z]);
      a(b(2.1, .95, .12), D, [-.1, .35, -.55], [-.16, 0, 0]); a(b(1.7, .56, .04), L, [-.1, .37, -.47], [-.16, 0, 0]); for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) if ((i * 5 + j * 3) % 7) a(b(.11, .17, .02), D, [-.8 + i * .175, .49 - j * .24, -.43 + j * .038], [-.16, 0, 0]); for (const x of [-.9, .7]) a(b(.08, .8, .08), S2, [x, -.35, -.6]);
      a(c(.24, .26), D, [.95, -.62, -.25]); a(c(.06, .02), S2, [.95, -.48, -.25]); a(b(.5, .07, .5), D, [.95, -.55, .55]); a(c(.14, .1), L, [.95, -.47, .55]); a(b(.06, .3, .06), S2, [.95, -.68, .55]); }),
    phone: make((a, b, c) => { const T = [0, .25, 0]; a(b(1.5, 3, .16), D, [-.35, 0, 0], T); const f = (x, y, z = .1) => [-.35 + x * .969 + z * .247, y, -x * .247 + z * .969]; a(b(1.34, 2.72, .03), O, f(0, 0), T); a(b(.42, .07, .02), D, f(0, 1.22, .125), T); a(c(.3, .03), L, f(0, .62, .125), [H, 0, -.25]); [.16, .34, .6, .86, .52, .74, .38, .2].forEach((h, i) => a(b(.075, h, .03), L, f(-.46 + i * .131, -.18, .13), T)); a(c(.17, .04), L, f(-.32, -1, .13), [H, 0, 0]); a(c(.17, .04), D, f(.32, -1, .13), [H, 0, 0]);
      a(b(1.2, 1.15, .1), L, [1.15, -.72, .55], [0, .1, 0]); a(b(1.2, .24, .12), D, [1.15, -.26, .56], [0, .1, 0]); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) a(b(.17, .15, .03), i == 2 && j == 1 ? D : S2, [.75 + i * .26, -.56 - j * .24, .64 - i * .026], [0, .1, 0]); }),
  };
  models.cart.scale.setScalar(.9); models.cart.position.y = .12; models.transit.scale.setScalar(.9); // keep wheels and orbit inside the frame
  const px = new Uint8Array(S * S * 4);
  renderer.setClearColor(0, 0);
  for (const n in models) { scene.add(models[n]); renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(target, 0, 0, S, S, px); scene.remove(models[n]);
    const c = Object.assign(document.createElement('canvas'), { width: S, height: S }), g = c.getContext('2d'), im = g.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = ((S - 1 - y) * S + x) * 4, j = (y * S + x) * 4; for (let q = 0; q < 3; q++) im.data[j + q] = 255 * (Math.min(1, px[i + q] / 255 * 1.1)) ** .5; im.data[j + 3] = px[i + 3]; }
    g.putImageData(im, 0, 0); out[n] = c; }
  renderer.setRenderTarget(null); target.dispose(); return out;
}
