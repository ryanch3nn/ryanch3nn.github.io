// The quick run of looks each project picture goes through as you scroll to it, before it settles into ASCII.
import { hash } from './pen.js';
const N = 192, PAPER = [245, 240, 212], TEAL = [132, 168, 166], DEEP = [51, 82, 97];
// The looks it can pick from. Every visit shuffles them afresh, so no two runs match. Delete any you don't like.
const POOL = ['mosaic', 'blocks', 'grid', 'dots', 'pixels', 'dither', 'smear', 'slices', 'shuffle', 'melt', 'lines', 'contour', 'split', 'bits', 'edge'];
const COUNT = 10, HOLD = .115, FLIP = .28; // looks per visit, seconds each one holds, seconds to turn into ASCII
const LOOKS = COUNT * HOLD, mix = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [list[i], list[j]] = [list[j], list[i]]; } return list; };
let dealt = [], dealtFor = -1;
// Looks left out last time always get a turn, and a run never opens with the look the last one opened or closed on
function hand(visit) {
  if (visit == dealtFor) return dealt; const old = dealt, rest = mix(POOL.filter(p => !old.includes(p))), next = mix([...rest, ...mix([...old])].slice(0, COUNT)), i = next.findIndex(p => p != old[0] && p != old.at(-1));
  if (i > 0) [next[0], next[i]] = [next[i], next[0]]; dealtFor = visit; return dealt = next;
}
export const LOAD = LOOKS + FLIP; // the whole run
const cv = Object.assign(document.createElement('canvas'), { width: N, height: N }), g = cv.getContext('2d', { willReadFrequently: true }), out = g.createImageData(N, N);
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + .5) / 64);

// Brightness and coverage of a picture at five block sizes (1, 2, 4, 8, 16), and its edges
export function measure(img) {
  g.clearRect(0, 0, N, N); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, N, N); const px = g.getImageData(0, 0, N, N).data, L = new Float32Array(N * N), A = new Float32Array(N * N); let lo = 1, hi = 0;
  for (let i = 0; i < N * N; i++) if (px[i * 4 + 3] > 90) { A[i] = 1; L[i] = (px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) / 255; lo = Math.min(lo, L[i]); hi = Math.max(hi, L[i]); }
  for (let i = 0; i < N * N; i++) if (A[i]) L[i] = .12 + .88 * (L[i] - lo) / Math.max(.1, hi - lo);
  const mips = { 1: { n: N, L, A } }; for (let q = 2; q <= 16; q *= 2) { const p = mips[q / 2], n = N / q, l = new Float32Array(n * n), a = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0, c = 0; for (const k of [0, 1, p.n, p.n + 1]) { const i = y * 2 * p.n + x * 2 + k; s += p.L[i] * p.A[i]; c += p.A[i]; } l[y * n + x] = c ? s / c : 0; a[y * n + x] = c / 4; } mips[q] = { n, L: l, A: a }; }
  const E = new Uint8Array(N * N); for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; E[i] = Math.abs(L[i + 1] - L[i - 1]) + Math.abs(L[i + N] - L[i - N]) > .2 ? 1 : 0; }
  return { mips, E };
}
const pixels = fn => { const d = out.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, c = fn(x, y, y * N + x); if (!c) { d[i + 3] = 0; continue; } d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } g.putImageData(out, 0, 0); return cv; };
const TONES = Array.from({ length: 33 }, (_, i) => PAPER.map((v, k) => [7, 11, 19][k] + (v - [7, 11, 19][k]) * i / 32)), tone = v => TONES[Math.max(0, Math.min(32, v * 32 | 0))];
const sizeAt = (x, y, beat) => [16, 8, 8, 4][hash((x >> 4) + beat * 13, (y >> 4) + beat * 5) * 4 | 0]; // mixed block sizes
const at = (m, q, x, y) => { const p = m.mips[q], i = (y / q | 0) * p.n + (x / q | 0); return p.A[i] > .3 ? p.L[i] : 0; };
const looks = {
  mosaic: (m, t) => pixels((x, y) => { const v = at(m, t < .5 ? 16 : 8, x, y); return v && tone(v); }),
  blocks: (m, t) => pixels((x, y) => { const q = sizeAt(x, y, t * 3 | 0), v = at(m, q == 4 ? 1 : q, x, y); return v && tone(v); }),
  pixels: (m, t) => pixels((x, y) => { const v = at(m, t < .5 ? 8 : 4, x, y); return v && (v > .62 ? PAPER : v > .34 ? TEAL : DEEP); }),
  dither: (m, t) => { const q = t < .5 ? 2 : 1; return pixels((x, y) => { const v = at(m, q, x, y); return v > BAYER[((y / q & 7) << 3) + (x / q & 7)] && PAPER; }); },
  smear: (m, t) => { const e = Math.round(N * (.2 + .75 * t)), { L, A } = m.mips[1]; return pixels((x, y) => { const i = y * N + Math.min(x, e); return A[i] && tone(L[i]); }); }, // everything past the line is pulled sideways
  slices: (m, t) => { const k = t * 3 | 0, { L, A } = m.mips[1]; return pixels((x, y) => { const b = y / 9 | 0, i = x - Math.round((hash(b, k + 2) - .5) * (hash(k, b) > .45 ? 90 : 6)), j = y * N + i; return i >= 0 && i < N && A[j] && tone(L[j]); }); }, // strips knocked sideways
  shuffle: (m, t) => { const k = t * 2 | 0, { L, A } = m.mips[1], q = 24; return pixels((x, y) => { const X = x / q | 0, Y = y / q | 0, on = hash(X + k * 9, Y) > .5, i = ((Y + (on ? (hash(X, Y + k) * 5 | 0) - 2 : 0) + 8) % 8 * q + y % q) * N + (X + (on ? (hash(Y, X + k) * 5 | 0) - 2 : 0) + 8) % 8 * q + x % q; return A[i] && tone(L[i]); }); }, // squares in the wrong places
  melt: (m, t) => { const { L, A } = m.mips[1]; return pixels((x, y) => { const e = N * (.85 - .7 * t * (.5 + hash(x >> 2, 4))) | 0, i = Math.min(y, e) * N + x; return A[i] && tone(L[i]); }); }, // columns run downwards
  contour: (m, t) => { const p = m.mips[2], n = p.n, f = i => p.A[i] > .3 ? (p.L[i] * 7 + t * 2 | 0) + 1 : 0; return pixels((x, y) => { x >>= 1; y >>= 1; if (x > n - 2 || y > n - 2) return 0; const i = y * n + x, v = f(i); return (v != f(i + 1) || v != f(i + n)) && TEAL; }); }, // map lines
  split: (m, t) => { const d = Math.round(14 * (1 - t)) + 2, { L, A } = m.mips[1]; return pixels((x, y, i) => { const a = x >= d && A[i - d] && L[i - d] > .4, b = x < N - d && A[i + d] && L[i + d] > .4; return a && b ? PAPER : a ? TEAL : b && DEEP; }); }, // two prints out of line
  edge: m => pixels((x, y, i) => m.E[i] && PAPER),
};
// Draws the picture part way through its run. Returns how much of the ASCII is still to come (1 is all of it).
export function drawLoad(c, m, b, time, visit = 0) {
  const n = Math.floor(time / HOLD), run = hand(visit), look = run[n] || run.at(-1), part = n < COUNT ? time / HOLD - n : 1;
  c.save(); c.imageSmoothingEnabled = false; const u = b.s / N;
  if (look == 'grid') { c.strokeStyle = `rgb(${TEAL})`; c.lineWidth = 1; c.beginPath(); for (let y = 0; y < N; y += 16) for (let x = 0; x < N; x += 16) { const q = sizeAt(x, y, part * 2 | 0); for (let j = 0; j < 16; j += q) for (let i = 0; i < 16; i += q) if (at(m, q, x + i, y + j)) c.rect(Math.round(b.x + (x + i) * u) + .5, Math.round(b.y + (y + j) * u) + .5, q * u, q * u); } c.stroke(); }
  else if (look == 'dots') { const q = part < .5 ? 8 : 4; c.fillStyle = `rgb(${PAPER})`; c.beginPath(); for (let y = q / 2; y < N; y += q) for (let x = q / 2; x < N; x += q) { const v = at(m, q, x, y); if (!v) continue; const X = b.x + x * u, Y = b.y + y * u, r = q * u * (.12 + .4 * v); c.moveTo(X + r, Y); c.arc(X, Y, r, 0, 7); } c.fill(); }
  else if (look == 'lines') { c.fillStyle = `rgb(${PAPER})`; for (let y = 0; y < N; y += 4) for (let x = 0; x < N; x += 2) { const v = at(m, 2, x, y); if (v) c.fillRect(b.x + x * u, b.y + (y + 2 + Math.sin(x * .09 + part * 6) * 1.5) * u, 2 * u + .5, 3.2 * u * v); } } // an engraving: thicker lines where it's bright
  else if (look == 'bits') { const q = 8; c.fillStyle = `rgb(${PAPER})`; c.font = `700 ${q * u * 1.15}px "B612 Mono",Consolas,monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let y = 0; y < N; y += q) for (let x = 0; x < N; x += q) { const v = at(m, q, x, y); if (v) c.fillText('.:=/10'[Math.min(5, v * 5 + hash(x + (part * 3 | 0), y) | 0)], b.x + (x + q / 2) * u, b.y + (y + q / 2) * u); } } // big code characters
  else c.drawImage(looks[look](m, part), b.x, b.y, b.s, b.s);
  c.restore(); return 1 - Math.max(0, time - LOOKS) / FLIP;
}
