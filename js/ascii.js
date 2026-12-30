// Character grid for the whole page, drawn on the GPU.
// Each character is chosen by shape: a cell is split into 2x3 zones and matched to the letter whose ink falls in the same zones.
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
const CH = " .'`,:;-_~^\"!/\\|()[]{}<>+=*?irvcxzsoaeunJLTYFVCXZUOSPA5E2346908#%&$@WMBQ".split(''), LV = 6;
// Letters that only appear while the picture runs like code. They aren't used to match shapes.
const CODE = [...'1bdfghjklmpqtwyzDGHIKNR7'].filter(c => !CH.includes(c)), ALL = [...CH, ...CODE], RAMP = [...'.:=/10'].map(c => ALL.indexOf(c));
let SOURCE; // this file's own code with the spaces taken out, as character numbers
export const GROUND = '#070b13';
export class Ascii {
  constructor(cv) {
    this.cv = cv; const g = this.g = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!g) return;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; }, p = this.p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `#version 300 es
      precision highp float;uniform sampler2D cells,atlas;uniform vec2 cs,res;uniform vec3 ptr;uniform float n;out vec4 o;
      void main(){vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);if(texelFetch(cells,ivec2(px/cs),0).b<.5){o=vec4(0);return;}
       vec2 d=px-ptr.xy;float r=length(d)/ptr.z;if(r<1.)px-=d*.42*(1.-r)*(1.-r);
       ivec2 c=ivec2(floor(px/cs));vec4 v=texelFetch(cells,c,0);vec3 bg=vec3(.0275,.043,.0745);vec2 f=fract(px/cs);
       float a=texture(atlas,vec2((floor(v.r*255.+.5)+f.x)/n,f.y)).r;vec3 ink=v.g<.5?mix(vec3(.2,.32,.38),vec3(.52,.66,.65),v.g*2.):mix(vec3(.52,.66,.65),vec3(.96,.94,.83),v.g*2.-1.);o=vec4(mix(bg,ink,a),1);}`));
    g.linkProgram(p); g.useProgram(p); this.u = n => g.getUniformLocation(p, n); this.T = [g.createTexture(), g.createTexture()];
  }
  size(w, h, d) {
    Object.assign(this, { w, h, d, cw: w < 700 ? 4 : 5, ch: w < 700 ? 7 : 8 }); this.cols = Math.ceil(w / this.cw); this.rows = Math.ceil(h / this.ch); this.cv.width = w * d; this.cv.height = h * d;
    this.buf = new Uint8Array(this.cols * this.rows * 4); const W = Math.round(this.cw * d), H = Math.round(this.ch * d), S = 6, M = CH.length, N = ALL.length; this.blank = { g: new Uint8Array(this.cols * this.rows), l: new Uint8Array(this.cols * this.rows) }; this.mood = new Float32Array(((this.cols >> 3) + 1) * ((this.rows >> 2) + 1));
    const c = Object.assign(document.createElement('canvas'), { width: W * S * N, height: H * S }), x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '700 100px "B612 Mono",Consolas,monospace'; const fs = 100 * W * S / x.measureText('M').width * 1.06; x.font = `700 ${fs}px "B612 Mono",Consolas,monospace`; ALL.forEach((q, i) => { x.save(); x.beginPath(); x.rect(i * W * S, 0, W * S, H * S); x.clip(); x.fillText(q, (i + .5) * W * S, H * S * .52); x.restore(); });
    const px = x.getImageData(0, 0, c.width, c.height).data; this.vec = new Float32Array(M * 6); let mx = 0;
    for (let i = 0; i < M; i++) for (let z = 0; z < 6; z++) { let s = 0, k = 0; const x0 = i * W * S + (z % 2) * W * S / 2, y0 = (z >> 1) * H * S / 3; for (let yy = y0 | 0; yy < y0 + H * S / 3 - 1; yy += 2) for (let xx = x0 | 0; xx < x0 + W * S / 2 - 1; xx += 2) { s += px[(yy * c.width + xx) * 4]; k++; } mx = Math.max(mx, this.vec[i * 6 + z] = s / k / 255); }
    for (let i = 0; i < this.vec.length; i++) this.vec[i] = Math.min(1, this.vec[i] / (mx * .82)); this.memo = new Int16Array(LV ** 6).fill(-1);
    this.alt = CH.map((_, i) => CH.map((_, j) => [j, this.dist(i, j)]).filter(a => a[0] && a[0] != i).sort((a, b) => a[1] - b[1]).slice(0, 3).map(a => a[0]));
    const at = Object.assign(document.createElement('canvas'), { width: W * N, height: H }), q = at.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, at.width, H);
    const g = this.g; if (!g) return; g.viewport(0, 0, this.cv.width, this.cv.height); this.T.forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); }); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, at);
    g.uniform1i(this.u('cells'), 0); g.uniform1i(this.u('atlas'), 1); g.uniform2f(this.u('cs'), this.cw * d, this.ch * d); g.uniform2f(this.u('res'), this.cv.width, this.cv.height); g.uniform1f(this.u('n'), N);
  }
  dist(i, j) { let s = 0; for (let z = 0; z < 6; z++) s += (this.vec[i * 6 + z] - this.vec[j * 6 + z]) ** 2; return s; }
  match(v) { let key = 0; for (let z = 0; z < 6; z++) key = key * LV + Math.min(LV - 1, v[z] * LV | 0); let m = this.memo[key]; if (m >= 0) return m; let best = 9; for (let i = 0; i < CH.length; i++) { let s = 0; for (let z = 0; z < 6; z++) s += (this.vec[i * 6 + z] - v[z]) ** 2; if (s < best) { best = s; m = i; } } return this.memo[key] = m; }
  // Letters and brightness for an image placed at x,y with size s
  grid(img, x, y, s) { const c = Object.assign(document.createElement('canvas'), { width: this.cols * 2, height: this.rows * 3 }), g = c.getContext('2d', { willReadFrequently: true }), a = 2 / this.cw, b = 3 / this.ch; g.imageSmoothingQuality = 'high'; g.drawImage(img, x * a, y * b, s * a, s * b); return this.read(g.getImageData(0, 0, c.width, c.height).data, false); }
  read(px, flip, gamma = 1) {
    const { cols, rows } = this, w = cols * 2, h = rows * 3, L = new Float32Array(w * h), hist = new Uint32Array(256); let n = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((flip ? h - 1 - y : y) * w + x) * 4; if (px[i + 3] > 90) { const l = ((px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11) / 255) ** gamma; L[y * w + x] = l + .001; hist[l * 255 | 0]++; n++; } }
    let lo = 0, hi = 255, k = 0; while (lo < 255 && (k += hist[lo]) < n * .03) lo++; k = 0; while (hi > 0 && (k += hist[hi]) < n * .03) hi--; lo /= 255; const sc = 1 / Math.max(.15, hi / 255 - lo);
    const g = new Uint8Array(cols * rows), l = new Uint8Array(cols * rows), v = [0, 0, 0, 0, 0, 0];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { let sum = 0, on = 0; for (let z = 0; z < 6; z++) { const X = x * 2 + z % 2, Y = y * 3 + (z >> 1), i = Y * w + X, p = L[i]; if (!p) { v[z] = 0; continue; } on++;
        const nb = ((L[i - 2] || p) + (L[i + 2] || p) + (L[i - 2 * w] || p) + (L[i + 2 * w] || p)) / 4; // sharpen against neighbours so edges and small parts survive
        const q = Math.min(1, Math.max(0, (p - lo) * sc + (p - nb) * sc * 1.5)); v[z] = .1 + .9 * q; sum += q; } if (!on) continue; const i = y * cols + x; g[i] = this.match(v) || 1; l[i] = 30 + 225 * sum / on; }
    return { g, l };
  }
  // What a letter turns into while the picture runs. Patches of it drift between three moods: drawn, streaming code, and binary.
  live(c, l, x, y, mood, time) {
    const h = hash(x, y), v = mood + (h - .5) * .12;
    if (v < .36) { const t = Math.floor(time * 5 + h * 90); return h * 7 % 1 < .3 && t % 4 ? this.alt[c][t % 4 - 1] : c; }
    if (v < .7) { const r = hash(y, 3), n = SOURCE.length, i = Math.floor(r * n) + x + Math.floor(time * (5 + r * 16)); return SOURCE[i % n]; } // each row runs at its own speed
    const k = Math.floor(time * (3 + h * 6) + h * 50); return RAMP[Math.max(0, Math.min(5, l / 43 + (hash(k, x * 3 + y) - .5) * 2.4 | 0))];
  }
  // upto: only tiles below this show.
  // a,b: grids. shift: how far each slides sideways, in cells, as a turns into b.
  draw({ a, b, mix = 0, cover = 1, open = 0, time = 0, pointer, shift = 0, upto = 2 }) {
    const g = this.g; if (!g) return; const { cols, rows, buf } = this; if (cover <= 0) { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); return; } buf.fill(0);
    const e = mix * mix * (3 - 2 * mix), sa = Math.round(shift * e), sb = Math.round(shift * (e - 1)), { mood } = this, mw = (cols >> 3) + 1; SOURCE ||= [...Ascii.toString().replace(/\s+/g, '')].map(c => ALL.indexOf(c)).filter(i => i > 0);
    for (let y = 0; y < mood.length / mw; y++) for (let x = 0; x < mw; x++) mood[y * mw + x] = .5 + .3 * Math.sin(x * .55 + time * .8 + 2 * Math.sin(y * .5 - time * .55)) + .24 * Math.sin(y * .8 - x * .3 + time * 1.3);
    const beat = Math.floor(time / 3.1), jolt = time - beat * 3.1 < .26 && beat ? Math.floor(time * 14) : 0; // every few seconds some rows slip sideways for a moment
    for (let y = 0; y < rows; y++) { const by = y >> 2, slip = jolt && hash(by, jolt) > .62 ? Math.round((hash(jolt, by) - .5) * 26) : 0; for (let x = 0; x < cols; x++) { const o = (y * cols + x) * 4, bh = hash(x >> 3, by); if (cover < 1 && (1 - y / rows) * .6 + bh * .4 > cover) continue; if ((open > 0 && bh < open) || bh >= upto) continue; buf[o + 2] = 255;
        const useB = b && mix > 0 && bh * .8 + .1 < mix, s = useB ? b : a, X = x - (useB ? sb : sa) - slip; if (!s || X < 0 || X >= cols) continue; const i = y * cols + X; let c = s.g[i]; if (!c) continue;
        const h = hash(X, y), l = s.l[i], rim = !s.g[i - 1] || !s.g[i + 1] || !s.g[i - cols] || !s.g[i + cols], edge = mix > 0 && mix < 1 && Math.abs(bh * .8 + .1 - mix) < .09; if (edge) { const t = Math.floor(time * 9 + h * 90) % 4; if (t) c = this.alt[c][t - 1]; } else if (time && !rim) c = this.live(c, l, X, y, mood[by * mw + (X >> 3)], time);
        const q = hash(X, 7), d = q > .72 ? (time * (9 + q * 22) + q * 900) % (rows * 1.6) - y : -1, drop = d >= 0 && d < 12 ? 1 - d / 12 : 0; // bright drops run down some columns
        buf[o] = c; buf[o + 1] = Math.min(255, l * (1 + drop * .7) * (1 + .16 * Math.sin((x + y * 1.6) * .045 - time * .9))); } }
    g.activeTexture(g.TEXTURE0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, cols, rows, 0, g.RGBA, g.UNSIGNED_BYTE, buf); g.uniform3f(this.u('ptr'), (pointer?.x ?? -999) * this.d, (pointer?.y ?? -999) * this.d, 90 * this.d); g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
