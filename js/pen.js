// Hand-drawn lines on a 2D canvas. Lines wobble slightly and can be drawn part way.
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
export class Pen {
  constructor(ctx) { this.c = ctx; this.seed = 0; this.id = 0; this.cache = new Map; this.flick = 0; }
  begin(seed) { this.seed = seed; this.id = 0; }
  // pts: [[x,y],...] in pixels. t: 0 to 1, how much of the line is drawn.
  line(pts, t = 1, { w = 1.5, a = 1, dash, rough = 1 } = {}) {
    const id = ++this.id; if (t <= 0 || a <= 0 || pts.length < 2) return;
    const q = [pts[0]]; let len = 0;
    for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i - 1], [X, Y] = pts[i], d = Math.hypot(X - x, Y - y), n = Math.max(1, Math.round(d / 30)); len += d; for (let k = 1; k <= n; k++) q.push([x + (X - x) * k / n, y + (Y - y) * k / n]); }
    const end = len * Math.min(1, t), c = this.c; c.lineCap = c.lineJoin = 'round'; if (dash) c.setLineDash(dash);
    // each line gets a dark edge first, so white lines stay readable over bright clouds
    for (const pass of dash ? [0] : [0, 1]) {
      const path = new Path2D; let run = 0;
      const j = i => [(hash(id + pass * 9, i + this.seed) - .5) * 1.7 * rough, (hash(i + this.seed, id + pass * 7) - .5) * 1.7 * rough];
      let p = [q[0][0] + j(0)[0], q[0][1] + j(0)[1]]; path.moveTo(...p);
      for (let i = 1; i < q.length; i++) { const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]), f = Math.min(1, (end - run) / (d || 1)); if (f <= 0) break; const o = j(i), n = [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * f + o[0], q[i - 1][1] + (q[i][1] - q[i - 1][1]) * f + o[1]]; path.quadraticCurveTo(p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2); p = n; run += d; }
      path.lineTo(...p); if (!pass) { c.strokeStyle = '#070b13'; c.lineWidth = w + 1.6; c.globalAlpha = a * .3; c.stroke(path); } c.strokeStyle = '#fff'; c.lineWidth = w; c.globalAlpha = a * (pass ? .38 : 1); c.stroke(path);
    }
    c.setLineDash([]); c.globalAlpha = 1;
  }
  head(x, y, ang, s = 9, a = 1) { for (const d of [2.65, -2.65]) this.line([[x, y], [x + s * Math.cos(ang + d), y + s * Math.sin(ang + d)]], 1, { a, rough: .5 }); }
  // Curved leader from label to point.
  leader(x, y, X, Y, t = 1, o = {}) { const mx = (x + X) / 2, my = Math.min(y, Y) + Math.abs(y - Y) * .28, pts = []; for (let i = 0; i <= 12; i++) { const f = i / 12; pts.push([(1 - f) ** 2 * x + 2 * f * (1 - f) * mx + f * f * X, (1 - f) ** 2 * y + 2 * f * (1 - f) * my + f * f * Y]); } this.line(pts, t, o); if (t > .97) this.head(X, Y, Math.atan2(Y - my, X - mx), 9, o.a); }
  // Dimension line with arrowheads and end ticks.
  dim(x, y, X, Y, t = 1, o = {}) { const mx = (x + X) / 2, my = (y + Y) / 2, a = Math.atan2(Y - y, X - x), nx = -Math.sin(a) * 9, ny = Math.cos(a) * 9; this.line([[mx, my], [x, y]], t, o); this.line([[mx, my], [X, Y]], t, o); if (t > .97) { this.head(x, y, a + Math.PI, 9, o.a); this.head(X, Y, a, 9, o.a); this.line([[x - nx, y - ny], [x + nx, y + ny]], 1, o); this.line([[X - nx, Y - ny], [X + nx, Y + ny]], 1, o); } }
  // Chalk writing. "_" makes the next character a subscript. Each string is drawn once per flicker (three grains that alternate), then reused.
  text(s, x, y, t = 1, { size = 10, align = 'left', rot = 0, a = 1, ink = '#fff', head = false } = {}) {
    if (t <= 0 || a <= 0) return; const k = this.sprite(s, size, ink, head, this.flick), c = this.c; c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a; const w = k.w * Math.min(1, t), ox = align == 'center' ? -k.w / 2 : align == 'right' ? -k.w : 0;
    if (w > .5) c.drawImage(k.cv, 0, 0, w * k.q, k.cv.height, ox - 2, -k.h / 2, w, k.h); c.restore(); }
  measure(s, size) { const k = this.sprite(s, size); return [k.w, k.h]; }
  sprite(s, size, ink = '#fff', head = false, flick = 0) {
    const q = Math.max(1, this.c.getTransform().a), key = [s, size, q, ink, head, flick].join('|'), hit = this.cache.get(key); if (hit) return hit; if (this.cache.size > 1500) this.cache.clear();
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), F = f => g.font = `${size * f}px Mynerve,"Segoe Print",cursive`, lines = String(s).split('\n'), runs = []; let w = 0;
    lines.forEach((l, i) => { let x = 2; for (const [n, p] of l.split('_').entries()) { const sub = n ? p[0] : '', rest = n ? p.slice(1) : p; if (sub) { F(.7); runs.push([sub, x, i, .7]); x += g.measureText(sub).width + .5; } if (rest) { F(1); runs.push([rest, x, i, 1]); x += g.measureText(rest).width; } } w = Math.max(w, x + 2); });
    const lh = size * 1.5, h = lh * lines.length; cv.width = Math.ceil(w * q); cv.height = Math.ceil(h * q); g.scale(q, q); g.fillStyle = ink; g.textBaseline = 'middle'; if (head) { F(1); g.fillRect(2, lh - 1, g.measureText(lines[0]).width, .9); } for (const [r, x, i, f] of runs) { F(f); const y = lh * (i + .5) + (f < 1 ? size * .24 : 0); g.fillText(r, x, y); if (ink != '#fff') { g.strokeStyle = ink; g.lineWidth = .55; g.strokeText(r, x, y); } } // dark chalk needs a little more weight to show on a cloud
    g.setTransform(1, 0, 0, 1, 0, 0); if (ink == '#fff') this.rub(g, cv.width, cv.height, flick); else this.rub(g, cv.width, cv.height, flick, .55); const k = { cv, w, h, q }; this.cache.set(key, k); return k; }
  // Knocks grain out of whatever is drawn, the way a rough board does
  rub(g, w, h, shift = 0, much = 1) { this.grain ||= (() => { const n = 256, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), x = c.getContext('2d'), d = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = Math.random(), X = i % n, Y = i / n | 0, blot = hash(X >> 1, Y >> 1); d.data[i * 4 + 3] = v < .22 ? 125 : blot < .1 ? 170 : v * 35; } x.putImageData(d, 0, 0); return c; })(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = much; g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.createPattern(this.grain, 'repeat'); g.translate(-shift * 41, -shift * 67); g.fillRect(0, 0, w + shift * 41, h + shift * 67); g.restore(); }
}
export { hash };
