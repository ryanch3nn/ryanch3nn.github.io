import * as THREE from 'three';
import { me, projects, colours } from './content.js';
import * as written from './notes.js';
import { buildSite, printer, studio, cable, SPAN, ROCKET, Y, R, RF } from './rocket.js';
import { bakeClouds } from './clouds.js';
import { standIns } from './standins.js';
import { Pen, hash } from './pen.js';
import { Ascii } from './ascii.js';
import { LOAD, measure, drawLoad } from './loads.js';

const $ = s => document.querySelector(s), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), step = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, lerp = (a, b, t) => a + (b - a) * t;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- page content
document.title = `${me.name}, engineering portfolio`;
document.querySelectorAll('[data-name]').forEach(e => e.textContent = me.name); $('h1').innerHTML = esc(me.name).replace(/\b[A-Z]/g, c => `<span class="cap">${c}</span>`);
document.documentElement.style.setProperty('--accent', colours.accent); $('#program').textContent = me.program; $('#school').textContent = me.school;
$('#about').innerHTML = `<h2>Who am I?</h2><p>${esc(me.about).replaceAll(esc(me.name), `<span class="name">${esc(me.name)}</span>`)}</p>`;
$('#contact').innerHTML = me.links.map(l => l.url ? `<a href="${esc(l.url.includes('@') && !l.url.includes(':') ? 'mailto:' + l.url : l.url)}"${l.url.includes('@') ? '' : ' target="_blank" rel="noopener"'}>${esc(l.label)}</a>` : `<span>${esc(l.label)} (not added yet)</span>`).join('');
const slugs = projects.map(p => p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')), facts = p => `<dl><dt>My role</dt><dd>${esc(p.role)}</dd>${p.result ? `<dt>Result</dt><dd>${esc(p.result)}</dd>` : ''}</dl>`, codeLink = p => p.link ? `<a href="${esc(p.link.url)}" target="_blank" rel="noopener">${esc(p.link.label)}</a>` : '';
$('#projects').innerHTML = projects.map((p, i) => `<article id="p${i + 1}" class="${i % 2 ? 'right' : 'left'}"><div class="card"><h2>${esc(p.title)}</h2><p class="kind">${esc(p.kind)}</p><p class="does">${esc(p.does)}</p>${facts(p)}<div class="more"><a class="go" href="#${slugs[i]}">open project</a>${codeLink(p)}</div></div></article>`).join('');
$('#rail').innerHTML = projects.map((p, i) => `<a href="#p${i + 1}">${esc(p.title)}</a>`).join('');
const lower = list => list.map(n => n.length > 1 && !/[=≤]/.test(n[0]) ? [n[0].toLowerCase(), ...n.slice(1)] : n), notes = lower(written.notes), cloudNotes = lower(written.cloudNotes);
const cards = document.querySelectorAll('.card');

// ---------- project pages. Each has its own address, such as #talos.
// want is the page asked for, page is the one on screen (-1 is none). paged is true once the tiles have cleared and the page scrolls by itself.
const sheet = $('#page'), asked = () => slugs.indexOf(location.hash.slice(1)), jump = y => scrollTo({ top: y, behavior: 'instant' });
let swap = null, want = asked(), page = -1, paged = false, reveal = 0, pageY = 0, backY = null, thenTop = false;
function mount(i) {
  const p = projects[i], n = (i + 1) % projects.length; page = i; pageY = 0; sheet.hidden = false; sheet.style.transform = $('#sketch').style.transform = ''; document.title = `${p.title}, ${me.name}`; $('header a[href^="#p"]').href = `#p${i + 1}`;
  sheet.innerHTML = `<div class="spread${i % 2 ? ' swap' : ''}"><div class="head"><a class="back" href="#p${i + 1}">back to projects</a><h1 tabindex="-1">${esc(p.title)}</h1><p class="kind">${esc(p.kind)}</p></div><div class="info"><p class="does">${esc(p.does)}</p>${facts(p)}${p.link ? `<div class="more">${codeLink(p)}</div>` : ''}</div><div class="figure" role="img" aria-label="${esc(p.title)}, ${p.image ? 'photo' : 'stand-in model'} with sketched labels"></div></div>`
    + (p.story || []).map(s => `<section class="part">${s.title ? `<h2>${esc(s.title)}</h2>` : ''}${s.text ? `<p>${esc(s.text)}</p>` : ''}${s.image ? `<figure><img src="${esc(s.image)}" alt="${esc(s.caption || s.title || p.title)}" loading="lazy">${s.caption ? `<figcaption>${esc(s.caption)}</figcaption>` : ''}</figure>` : ''}</section>`).join('')
    + `<a class="next" href="#${slugs[n]}"><span>next project</span><strong>${esc(projects[n].title)}</strong></a>`;
}
function unmount() { const i = page; page = -1; sheet.hidden = true; sheet.innerHTML = ''; sheet.style.transform = $('#sketch').style.transform = ''; document.title = `${me.name}, engineering portfolio`; $('header a[href^="#p"]').href = '#p1'; clip(null); if (want < 0) { document.querySelectorAll('.go')[i].focus({ preventScroll: true }); if (thenTop) scrollTo({ top: 0 }); } thenTop = false; }
const settlePage = on => { paged = on; document.body.classList.toggle('paged', on); };
if (want >= 0) { mount(want); reveal = 1; settlePage(true); document.body.classList.add('flying', 'on-page'); } // someone opened a project's link directly
const spotY = i => gTop + i * artH;
function route(hashTo) { // hashTo is set when a link was clicked, and empty for the browser's back and forward buttons
  want = asked(); if (want >= 0) { if (page < 0) { const y = scrollY; backY = Math.abs((y - gTop) / artH - want) < .5 ? y : spotY(want); jump(backY); } else if (want != page) backY = spotY(want); }
  else if (page >= 0 && hashTo) { const n = /^#p(\d+)$/.exec(hashTo); if (n) { if (n[1] - 1 != page || backY == null) backY = spotY(n[1] - 1); } else thenTop = true; }
}
addEventListener('popstate', () => route());
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; const h = a.getAttribute('href'); if (page < 0 && !slugs.includes(h.slice(1))) return; e.preventDefault(); if (h != location.hash) history.pushState(null, '', h); route(h); });
addEventListener('keydown', e => { if (e.key == 'Escape' && page >= 0 && want >= 0 && !$('#contact').matches(':popover-open')) $('#page .back').click(); });
// Cuts the project text into the same tiles as the ASCII behind it, so the whole screen breaks up together
function clip(open) {
  const kx = document.documentElement.clientWidth / W, w = ascii.cw * 8 * kx, h = ascii.ch * 4;
  for (const el of swap ? [swap.el] : [...cards, $('#rail')]) { if (open == null) { el.style.clipPath = ''; continue; } const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) continue; let d = 'M0 0'; for (let y = Math.floor(Math.max(0, r.top) / h); y * h < Math.min(H, r.bottom); y++) for (let x = Math.floor(r.left / w); x * w < r.right; x++) if (hash(x, y) >= open) d += `M${(x * w - r.left).toFixed(1)} ${(y * h - r.top).toFixed(1)}h${w.toFixed(1)}v${h}h${-w.toFixed(1)}z`; el.style.clipPath = `path("${d}")`; }
}
// Straight from one project to the next: the old page is lifted on top and cut away in tiles, with the new one already underneath
function lift() { const el = sheet.cloneNode(true), y = scrollY, b = figure(); el.removeAttribute('id'); el.className = 'sheet leaving'; el.inert = true; el.style.top = -y + 'px'; b.y -= y; sheet.after(el); swap = { i: page, el, b, t: 0 }; }
function endSwap() { swap?.el.remove(); swap = null; }
const arrive = () => { jump(0); $('#page h1').focus({ preventScroll: true }); };
// Where the picture sits on the page, in canvas pixels
const figure = () => { const f = $('#page .figure').getBoundingClientRect(), o = sketch.getBoundingClientRect(), q = W / o.width; return { x: (f.left - o.left) * q, y: (f.top - o.top) * H / o.height, s: f.width * q }; };
const picture = (i, b, t) => { sc.drawImage(shots[i].img, b.x, b.y, b.s, b.s); sketchShot(projects[i], b, t); };
const tiles = (keep, w = ascii.cw * 8, h = ascii.ch * 4) => { const p = new Path2D; for (let y = 0; y * h < H; y++) for (let x = 0; x * w < W; x++) if (keep(hash(x, y))) p.rect(x * w, y * h, w, h); return p; };
// Moves the transition along, once per frame
function turnPage(ease, dt) {
  if (want != page) endSwap(); if (page >= 0 && want >= 0 && want != page) { if (paged && !calm && shots[page].img) lift(); mount(want); if (paged) arrive(); }
  if (swap) { swap.t += dt / .7; jump(0); if (swap.t >= 1.22) endSwap(); else clip(swap.t); }
  if (page < 0) { if (want < 0) return; mount(want); }
  if (want == page) {
    if (paged) return; reveal = calm ? 1 : lerp(reveal, 1.02, ease(3));
    if (reveal >= 1) { reveal = 1; settlePage(true); sheet.style.transform = sketch.style.transform = ''; jump(pageY); clip(null); $('#page h1').focus({ preventScroll: true }); }
  } else {
    if (paged) { pageY = scrollY; settlePage(false); sheet.style.transform = sketch.style.transform = `translateY(${-pageY}px)`; }
    reveal = calm ? 0 : lerp(reveal, 0, ease(6)); if (reveal < .01) reveal = 0;
  }
  if (!paged) { if (Math.abs(scrollY - backY) > 1) jump(backY); if (reveal) clip(reveal); else unmount(); }
  document.body.classList.toggle('turning', page >= 0 && !paged); document.body.classList.toggle('on-page', page >= 0 && reveal > .5);
}

// ---------- layers
const gl = $('#gl'), sketch = $('#sketch'), sc = sketch.getContext('2d'), pen = new Pen(sc), ascii = new Ascii($('#ascii'));
let renderer, site, cam, small, print, stand = {};
try { renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, powerPreference: 'high-performance' }); } catch { document.body.classList.add('no-gl'); }
await Promise.all(['20px Mynerve', '700 40px B612', '700 20px "B612 Mono"'].map((f, i) => document.fonts.load(f, i ? 'Ab1' : [...notes, ...cloudNotes].flat().join('') + 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'))).catch(() => {});
if (renderer) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const env = studio(renderer); stand = standIns(renderer, env); site = buildSite(me.hull, bakeClouds(renderer)); site.scene.environment = env; site.scene.environmentIntensity = .55; print = printer(renderer, colours.flame); cam = new THREE.PerspectiveCamera(40, 1, 1, 6000);
}
const shots = projects.map(p => { const s = { img: stand[p.standIn] }; if (p.image) { const im = new Image; im.onload = () => { const q = Math.max(im.width, im.height), c = Object.assign(document.createElement('canvas'), { width: q, height: q }); c.getContext('2d').drawImage(im, (q - im.width) / 2, (q - im.height) / 2); s.img = c; s.grid = s.hero = s.map = null; }; im.src = p.image; } return s; });

// ---------- size
let spots = null; // where the chalk notes sit, worked out once the scene is on screen
let quality = 1, slow = 0; // quality drops by itself on computers that can't keep up
let W, H, D, phone, boxes, heroH, artH, gTop;
function size() { spots = null; 
  W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio, 2); phone = W < 760; sketch.width = W * D; sketch.height = H * D; ascii.size(W, H, D);
  // on phones the picture takes whatever room the longest project text leaves above it
  const text = phone ? Math.max(...[...document.querySelectorAll('.card')].map(c => c.lastElementChild.getBoundingClientRect().bottom - c.firstElementChild.getBoundingClientRect().top)) : 0, room = Math.max(H - 78 - text - 72, 180);
  const s = phone ? Math.min(W * .98, room) : Math.min(W * .56, H * .8); boxes = projects.map((_, i) => ({ s, x: (phone ? W * .5 : i % 2 ? W * .31 : W * .69) - s / 2, y: (phone ? 60 + room / 2 : H * .475) - s / 2 })); for (const q of shots) q.grid = q.hero = null;
  if (renderer) { const pr = Math.min(D, 1.75) * quality; renderer.setPixelRatio(pr); renderer.setSize(W, H, false); print.size(gl.width, gl.height, Math.max(2, Math.round((phone ? 1.6 : 2.4) * pr))); cam.aspect = W / H; small?.dispose(); small = new THREE.WebGLRenderTarget(ascii.cols * 2, ascii.rows * 3); small.px = new Uint8Array(ascii.cols * ascii.rows * 24); }
  heroH = $('#top').offsetHeight; gTop = $('#projects').offsetTop; artH = $('#p1').offsetHeight; if (page >= 0) backY = spotY(want < 0 ? page : want);
}
addEventListener('resize', size); size();

// ---------- input
const ptr = { x: W / 2, y: H / 2, sx: 0, sy: 0, in: false }; let hot = null, openE = 0, openTo = 0, drawing = null, down = null; const chalk = [], ray = new THREE.Raycaster(), info = {
  fairing: ['fairing', 'splits in two\nonce the air is thin'], payload: ['payload', 'the reason for\neverything below it'], stage2: ['second stage', 'one engine, with a\nwide bell for vacuum'], interstage: ['interstage', 'grid fins steer it\non the way down'], stage1: ['first stage', 'mostly tank:\noxygen above, fuel below'], engines: ['engines', 'nine, so one can\nfail in flight'] };
addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.in = e.pointerType == 'mouse'; if (down && !drawing && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { drawing = { pts: [[down.x, down.y]], t: 0 }; chalk.push(drawing); } drawing?.pts.push([e.clientX, e.clientY]); });
document.addEventListener('pointerleave', () => ptr.in = false);
$('#top').addEventListener('pointerdown', e => { if (e.pointerType == 'mouse' && !e.target.closest('a,button,.block,#about') && scrollY < H * .2 && !openTo) { down = { x: e.clientX, y: e.clientY }; e.preventDefault(); } });
addEventListener('pointerup', () => { if (drawing) drawing.t = now; down = drawing = null; });
$('#top').addEventListener('click', e => { if (e.target.closest('a,button,.block,#about') || scrollY > H * .2) return; const last = chalk.at(-1); if (last && now - last.t < .05) return; if (pick(e.clientX, e.clientY)) toggle(); });
const toggle = () => { openTo = openTo ? 0 : 1; document.body.classList.toggle('open', !!openTo); $('#about').inert = !openTo; $('#apart').setAttribute('aria-expanded', !!openTo); $('#apart').textContent = openTo ? 'put it back' : 'who am i?'; }; $('#apart').onclick = toggle;
function pick(x, y) { if (!renderer) return null; ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam); for (const h of ray.intersectObject(site.rocket, true)) { let o = h.object; while (o && !info[o.name]) o = o.parent; if (o) return o.name; } return null; }

// ---------- sketch helpers: 3D points to screen points
const v3 = new THREE.Vector3(), right = new THREE.Vector3(), scr = () => [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H];
const world = (x, y, z) => { v3.set(x, y, z).project(cam); return scr(); };
const at = (part, y, off = 0) => { v3.set(0, y + site.parts[part].position.y + site.rocket.position.y, 0).addScaledVector(right, off).project(cam); return scr(); };
const shell = (q, r, y) => { v3.copy(right).multiplyScalar(q * r).setY(y); site.halves[q > 0 ? 0 : 1].localToWorld(v3).project(cam); return scr(); };
const ring = (part, y, r) => Array.from({ length: 41 }, (_, i) => { const a = i / 40 * Math.PI * 2; v3.set(Math.cos(a) * r, y + site.parts[part].position.y + site.rocket.position.y, Math.sin(a) * r).project(cam); return scr(); });
const circ = (x, y, r, ry = r, n = 36) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * 6.4) * r, y + Math.sin(i / n * 6.4) * ry]);
const cross = (x, y, t, r = 7) => { pen.line([[x - r, y], [x + r, y]], t, { w: 1.2 }); pen.line([[x, y - r], [x, y + r]], t, { w: 1.2 }); };
const arrow = (x, y, X, Y, t, o = {}) => { pen.line([[x, y], [X, Y]], t, o); if (t >= 1) pen.head(X, Y, Math.atan2(Y - y, X - x), o.s || 9, o.a); };

const NOTE = () => phone ? 8.5 : clamp(H / 92, 9, 11), SKY = -1450;
// Every note belongs to a spot in the 3D scene, so it moves when the view does.
const unproject = (x, y, c) => { const d = new THREE.Vector3(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(c).sub(c.position).normalize(), o = c.position; let t = (SKY - o.z) / d.z; if (d.y < 0) t = Math.min(t, -o.y / d.y); return o.clone().addScaledVector(d, t); };
const onScreen = p => { v3.copy(p).project(cam); return scr(); };
const sky = (x, y) => onScreen(spots.pins[x + ',' + y] ||= unproject(x * W, y * H, spots.cam)); // a fixed spot in the scene, given where it starts on screen
const seat = o => { if (o.on) { v3.copy(o.p); o.on.localToWorld(v3).project(cam); return scr(); } return onScreen(o.p); };
// Is this point (0 to 1 across the cloud's picture) well inside the cloud?
const within = (m, u, v) => { const e = m.material.map.userData.edge, n = (e.length - 1) / 2; for (let i = 0; i < n; i++) if (Math.abs(e[i][0] - u) < .007) return v < e[i][1] - .035 && v > e[2 * n - 1 - i][1] + .035; return false; };
// Finds dark, empty places for notes, and bright ones for the notes on the clouds, by looking at the printed picture.
// It looks ahead, left and right, so there is writing waiting wherever the view turns.
function settle() {
  const q = 6, w = Math.ceil(W / q), h = Math.ceil(H / q), g = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true }), size = NOTE() * 1.15; let px, seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, queue = [...notes];
  const bright = (x, y, bw, bh) => { let n = 0, s = 0; for (let j = Math.max(0, y / q | 0); j <= (y + bh) / q && j < h; j++) for (let i = Math.max(0, x / q | 0); i <= (x + bw) / q && i < w; i++) { n++; if (px[(j * w + i) * 4 + 1] > 105) s++; } return s / n; };
  const over = (r, x, y, bw, bh, m) => x < r[0] + r[2] + m && x + bw + m > r[0] && y < r[1] + r[3] + m && y + bh + m > r[1], measure = n => pen.measure(n.join('\n'), size);
  spots = { tags: {}, notes: [], pins: {}, cam: null, reach: 0 }; const block = $('.block').getBoundingClientRect();
  for (const turn of phone ? [0] : [0, -.2, .2]) {
    aim(turn, 0, 0, 0); site.update(clock, 0, 0, 0, cam); site.scene.updateMatrixWorld(true); right.setFromMatrixColumn(cam.matrixWorld, 0); print.draw(site.scene, cam); g.drawImage(gl, 0, 0, w, h); px = g.getImageData(0, 0, w, h).data; spots.cam ||= cam.clone();
    const A = at('fairing', 66, phone ? -7 : -6.5), B = at('engines', -2, phone ? 9 : 7), P = world(-19.5, 71, -4), Q = world(-10, 0, -4), taken = [[block.left - 10, block.top - 14, block.width + 20, H], [A[0], A[1], B[0] - A[0], B[1] - A[1]], [P[0] - 30, P[1], Q[0] - P[0] + 30, H], [0, 0, W, 54]];
    for (const o of spots.notes) taken.push([...seat(o), o.w, o.h]);
    if (!turn) {
      const tags = []; for (const [p, y] of TAGS()) { const [x0, y0] = at(p, y, p == 'fairing' ? RF : R), [bw, bh] = pen.measure(info[p][0], size); let best; for (let dx = phone ? 34 : 62; dx < (phone ? 90 : 190); dx += 14) for (let dy = -64; dy <= 40; dy += 13) { const x = x0 + dx, yy = y0 + dy - bh / 2; if (x + bw > W - 8 || tags.some(r => over(r, x, yy, bw, bh, 6))) continue; const c = bright(x, yy, bw, bh) * 900 + dx * .5 + Math.abs(dy + 18) * .5; if (!best || c < best[0]) best = [c, dx, dy, [x, yy, bw, bh]]; } if (best) { spots.tags[p] = [best[1], best[2]]; tags.push(best[3]); spots.reach = Math.max(spots.reach, best[1] + bw); } } taken.push(...tags);
      if (!phone) { const Z = SPAN.z + 13, a = world(SPAN.a, SPAN.top + 24, Z), b = world(SPAN.b, SPAN.top + 24, Z); taken.push([a[0], a[1] - 24, b[0] - a[0], 32], [W * .03, H * .345 - 10, 190, 44]); }
    }
    // on the clouds, clear of the bridge
    const Z = SPAN.z, bl = world(SPAN.a - 60, SPAN.top + 8, Z), bridge = [bl[0], bl[1], world(SPAN.b + 40, SPAN.top, Z)[0]];
    const mine = () => spots.notes.filter(o => o.on), size2 = size * 1.12; for (const n of cloudNotes.slice(mine().length)) {
      const [bw, bh] = pen.measure(n.join('\n'), size2), done = mine().map(seat); let best;
      for (let k = 0; k < 500; k++) {
        const m = site.bank[4 + (rnd() * 6 | 0)], w = m.geometry.parameters.width, u = rnd(), v = rnd(), p = new THREE.Vector3((u - .5) * w, (v - .5) * w / 2, 0), to = (x, y) => { v3.set(x, y, 0); m.localToWorld(v3).project(cam); return scr(); }, [x, y] = to(p.x, p.y), ex = to(p.x + 10, p.y)[0] - x, ey = to(p.x, p.y - 10)[1] - y, U = u + bw / ex * 10 / w, V = v - bh / ey * 20 / w;
        if (x < 10 || x + bw > W - 10 || y < 50 || !within(m, u, v) || !within(m, U, v) || !within(m, u, V) || !within(m, U, V) || taken.some(r => over(r, x, y, bw, bh, 6)) || (y + bh > bridge[1] && x + bw > bridge[0] && x < bridge[2])) continue;
        const c = bright(x, y, bw, bh); if (c > .22 && c < .62) continue; const v2 = Math.min(220, ...done.map(s => Math.hypot(s[0] - x, s[1] - y))) + Math.abs(c - .4) * 160; if (!best || v2 > best[0]) best = [v2, x, y, p, m, c]; }
      if (best) { spots.notes.push({ on: best[4], p: best[3], w: bw, h: bh, n, ink: best[5] > .5 ? '#0a1626' : '#fff', size: size2 }); taken.push([best[1], best[2], bw, bh]); } }
    // in the dark
    for (let left = turn ? 9 : 36, tries = queue.length; left && tries-- && queue.length;) { const n = queue.shift(), [bw, bh] = measure(n); let best; for (let k = 0; k < 260; k++) { const x = 8 + rnd() * (W - bw - 16), y = 58 + rnd() * (H - bh - 74); if (taken.some(r => over(r, x, y, bw, bh, 8)) || bright(x - 12, y - 10, bw + 24, bh + 20) > .03) continue; if (turn) { v3.copy(unproject(x, y, cam)).project(spots.cam); const X = scr()[0]; if (X > 4 && X + bw < W - 4) continue; } const near = Math.min(400, ...spots.notes.map(o => { const s = seat(o); return Math.hypot(s[0] - x, s[1] - y); })), v = near - y * .12; if (!best || v > best[0]) best = [v, x, y]; } if (best) { left--; spots.notes.push({ p: unproject(best[1], best[2], cam), w: bw, h: bh, n }); taken.push([best[1], best[2], bw, bh]); } else queue.push(n); }
  }
}
const TAGS = () => phone ? [['fairing', 59], ['interstage', 41], ['engines', 5.4]] : [['fairing', 59], ['stage2', 47.5], ['interstage', 41], ['stage1', 28], ['engines', 5.2]];

function drawSketch(t) { // t runs 0 to 1 as the drawing appears
  right.setFromMatrixColumn(cam.matrixWorld, 0); const s = (a, b = Math.min(1, a + .22)) => clamp((t - a) / (b - a)), f = NOTE(), hl = n => hot && hot != n ? .4 : 1, words = []; const say = (t, x, y, k, o) => words.push([t, x, y, k, { ...o, size: Math.max(o.size, f * 1.15) }]); // words go on after the lines are rubbed
  clouds(s); if (!phone) backdrop(s, f, say);
  // --- the rocket: outline, rings, tanks, hatching
  for (const l of [[at('fairing', 67.5), at('stage2', 44)], [at('stage1', 18), at('engines', 1)]]) pen.line(l, s(0), { dash: [14, 5, 3, 5], w: 1 }); // centre line, broken so the name stays readable
  for (const [p, ys, r] of [['stage2', [44, 50], R], ['interstage', [38, 44], R], ['stage1', [6.7, 9, 38], R], ['engines', [4.3], R]]) { ys.forEach((y, i) => pen.line(ring(p, y, r + .12), s(.05 + i * .04), { a: hl(p), w: hot == p ? 2.2 : 1.2 })); if (ys.length > 1) for (const q of [-1, 1]) pen.line([at(p, ys[0], q * (r + .14)), at(p, ys.at(-1), q * (r + .14))], s(.08), { a: hl(p), w: hot == p ? 2.4 : 1.4 }); }
  for (const q of [-1, 1]) pen.line(site.prof.map(([r, y]) => shell(q, r + .14, y)), s(.1, .35), { a: hl('fairing'), w: hot == 'fairing' ? 2.4 : 1.5 }); for (const y of [57.4, 51.9]) pen.line(ring('fairing', y, RF + .1), s(.2), { a: hl('fairing'), w: 1.2 });
  for (let i = 0; i < 11; i++) pen.line([at('fairing', 52.4 + i * .5, -RF), at('fairing', 53.6 + i * .5, -RF + 1.1)], s(.3 + i * .01), { w: .9, a: .8 });
  for (const [a, b] of [[23.5, 36.8], [10.5, 22]]) { const m = (a + b) / 2, h = (b - a) / 2; pen.line(Array.from({ length: 41 }, (_, i) => { const q = i / 40 * 6.283, c = Math.cos(q), n = Math.sin(q); return at('stage1', m + Math.sign(n) * Math.abs(n) ** .45 * h, Math.sign(c) * Math.abs(c) ** .45 * 2); }), s(.3, .6), { dash: [6, 5], a: .85 * hl('stage1'), w: 1.1 }); }
  for (const q of [-1, 1]) pen.line([at('stage1', 6.9, q * 3), at('stage1', 8.4, q * 3.25), at('stage1', 15.4, q * 2.9), at('stage1', 16, q * 2.6)], s(.3), { a: hl('stage1'), w: 1.2 });
  // --- dimensions
  const L = -5.5, a = at('fairing', 64, L), b = at('engines', 4.2, L); pen.line([at('fairing', 64.1, -.4), a], s(.3), { a: .7, w: .9 }); pen.dim(...a, ...b, s(.3, .55), { w: 1 }); say('length = 60 m', a[0] - f * .9, at('stage1', 31, L)[1], s(.45), { size: f, rot: -Math.PI / 2, align: 'center' });
  if (!phone) { const c = 4.6; [[4.2, 38, '34 m'], [38, 44, '6 m'], [44, 50, '6 m'], [50, 64, '14 m']].forEach(([u, v, q], i) => { pen.dim(...at('stage1', u, c), ...at('stage1', v, c), s(.4 + i * .04), { w: 1 }); const m = at('stage1', i ? (u + v) / 2 : 18, c); say(q, m[0] + 7, m[1], s(.5 + i * .03), { size: f }); });
    for (let y = 1; y < 60; y += 2) { const p = at('stage1', 4.2 + y, L), k = y % 10 == 1 ? 7 : 3; pen.line([[p[0] - k, p[1]], p], s(.4 + y * .004), { w: .8, a: .7 }); } } // a ruler, a tick every two metres
  const d = [at('stage1', 17.4, -R), at('stage1', 17.4, R)]; pen.dim(...d[0], ...d[1], s(.4), { w: 1 }); const dl = at('stage1', 17.4, phone ? 3.4 : -2.9); say('ø 5 m', dl[0], dl[1], s(.5), { size: f, align: phone ? 'left' : 'right' });
  // --- forces
  if (!phone) { const T = at('engines', 3), T2 = at('engines', -1.6); for (const o of [-6, 6]) pen.line([[T2[0] + o, T2[1]], [T[0] + o, T[1] + 12]], s(.5), { w: 1.4 }); if (s(.5) >= 1) pen.head(T[0], T[1], -Math.PI / 2, 20); say('T', T2[0] + 14, T2[1] - 10, s(.6), { size: f });
    const g = at('stage1', 15.6), G = at('stage1', 10.8); pen.line(circ(...g, 4, 4, 14), s(.5), { w: 1.2 }); arrow(...g, ...G, s(.55), { w: 1.5, s: 9 }); say('mg', G[0] + 7, G[1] - 6, s(.6), { size: f }); }
  // --- part names
  TAGS().forEach(([p, y], i) => { const o = spots?.tags[p]; if (!o) return; const A = p == 'fairing' ? shell(1, RF, y) : at(p, y, R), B = [A[0] + o[0], A[1] + o[1]], k = s(.4 + i * .05), on = hot == p; pen.leader(B[0] - 4, B[1], ...A, k, { a: hl(p), w: on ? 1.8 : 1.1 }); say(info[p][0], B[0], B[1], k, { size: on ? 13 : f * 1.15, a: hl(p) }); if (on) say(info[p][1], B[0], B[1] + 26, 1, { size: 12 }); });
  pen.rub(sc, sketch.width, sketch.height);
  // --- the workings. They pass behind the rocket and tower, so they fade out next to them.
  const zones = [[at('stage1', 30, -6.4)[0], at('stage1', 30, R)[0] + spots.reach + 6], [world(-19.6, 30, -4)[0] - 14, world(-10, 30, -4)[0]]], N = spots.notes.length;
  for (const [i, o] of spots.notes.entries()) { const [x, y] = seat(o); if (x > W || x + o.w < 0 || y > H) continue; const gap = Math.min(...zones.map(([l, r]) => Math.max(l - x - o.w, x - r))), k = (i * 7 % N) / N * .6; say(o.n.join('\n'), x, y + o.h / 2, s(.15 + k, .4 + k), { size: o.size || f * 1.15, a: clamp(gap / 16 + 1), ink: o.ink, head: o.n.length > 1 }); }
  for (const w of words) pen.text(...w);
}
// Chalk outlines that stay on the drifting clouds, hidden where the rocket is in front
function clouds(s) {
  const a = at('fairing', 64.2, -RF - .3), b = at('engines', 4, RF + .3); sc.save(); sc.beginPath(); sc.rect(0, 0, W, H); sc.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); sc.clip('evenodd');
  for (const i of [6, 8]) { const m = site.bank[i], w = m.geometry.parameters.width, edge = m.material.map.userData.edge; pen.line(edge.map(([u, v]) => { v3.set((u - .5) * w, (v - .5) * w / 2, 0); m.localToWorld(v3).project(cam); return scr(); }), s(.1 + (i - 4) * .06, .6 + (i - 4) * .06), { w: 1.2 }); }
  sc.restore();
}
// Everything around the rocket
function backdrop(s, f, say) {
  const o = { w: 1.1, a: .9 }, T = (x, y) => world(-14.5 + x, y, -4.4);
  // launch tower
  pen.line([T(-3.8, 1), T(-3.8, 69), T(3.8, 69), T(3.8, 1)], s(.2, .5), o); for (let y = 1, i = 0; y < 68; y += 8.5, i++) pen.line(i % 2 ? [T(-3.8, y), T(3.8, y + 8.5)] : [T(3.8, y), T(-3.8, y + 8.5)], s(.22 + i * .02), { a: .7, w: 1 });
  pen.dim(...T(-6, 1), ...T(-6, 69), s(.35, .6), o); say('tower = 68 m', ...T(-6.8, 47), s(.5), { size: f, rot: -Math.PI / 2, align: 'center' }); for (let y = 10; y < 69; y += 10) { const p = T(-6, y); pen.line([[p[0] - 5, p[1]], p], s(.5), o); say(String(y), p[0] - 8, p[1], s(.55), { size: f * .9, align: 'right' }); }
  // pad
  pen.line([world(-32, 1.3, 32), world(-32, 1.3, -32), world(32, 1.3, -32), world(32, 1.3, 32)], s(.3, .6), { dash: [12, 7], w: 1.2 }); for (const q of [-1, 1]) arrow(...world(q * 5, 1.3, 6), ...world(q * 17, 1.3, 16), s(.6), o);
  // bridge
  const Z = SPAN.z + 13, mx = (SPAN.a + SPAN.b) / 2, C = Array.from({ length: 41 }, (_, i) => { const x = lerp(SPAN.a, SPAN.b, i / 40); return world(x, cable(x) + 2, Z); }); pen.line(C, s(.15, .5), { w: 1.6 });
  for (const x of [SPAN.a, SPAN.b]) pen.line([world(x - 7, 0, Z), world(x - 7, SPAN.top + 6, Z), world(x + 7, SPAN.top + 6, Z), world(x + 7, 0, Z)], s(.2, .5), o);
  pen.line([world(SPAN.a - 230, SPAN.deck, Z), world(SPAN.b + 60, SPAN.deck, Z)], s(.15, .5), { w: 1.2 }); for (let i = 1; i < 10; i++) { const x = lerp(SPAN.a, SPAN.b, i / 10), p = world(x, SPAN.deck, Z), q = world(x, cable(x), Z); pen.line([p, q], s(.3 + i * .015), { w: 1, dash: [4, 4], a: .9 }); arrow(p[0], p[1] + 3, p[0], p[1] + 15, s(.45 + i * .01), { w: 1, s: 4 }); }
  const sa = world(SPAN.a, SPAN.top + 24, Z), sb = world(SPAN.b, SPAN.top + 24, Z), mid = world(mx, cable(mx), Z), md = world(mx, SPAN.top + 24, Z); pen.dim(...sa, ...sb, s(.4, .65), o); say('span = 335 m', lerp(sa[0], sb[0], .91), sa[1] - f, s(.55), { size: f, align: 'center' }); pen.dim(...md, mid[0], mid[1] - 4, s(.5), o); say('sag', md[0] + 6, lerp(md[1], mid[1], .8), s(.6), { size: f });
  const tl = world(SPAN.a, SPAN.top, Z); arrow(...tl, tl[0] - 40, tl[1] + 21, s(.6), { w: 1.4 }); arrow(...tl, tl[0] + 38, tl[1] + 26, s(.6), { w: 1.4 });
  // sun and wind
  const S = world(...site.sun.position.toArray()), r = Math.hypot(...world(site.sun.position.x + 74, site.sun.position.y, site.sun.position.z).map((v, i) => v - S[i])) + 7; pen.line(circ(...S, r), s(.35), o); for (let i = 0; i < 12; i++) { const q = i * .5236 + .2; pen.line([[S[0] + Math.cos(q) * (r + 5), S[1] + Math.sin(q) * (r + 5)], [S[0] + Math.cos(q) * (r + 11), S[1] + Math.sin(q) * (r + 11)]], s(.45), o); }
  for (let i = 0; i < 3; i++) { const [wx, wy] = sky(.035, .345), y = wy + i * 11, x = wx + i * 14; pen.line(Array.from({ length: 20 }, (_, j) => [x + j * 7, y + Math.sin(j * .75 + (calm ? 0 : clock * 1.6)) * 3.2]), s(.4 + i * .04), o); if (i == 1 && s(.5) >= 1) pen.head(x + 140, y, 0, 8); }
  // flight path, with a dropped height line at each mark
  const N = at('fairing', 65), F = u => [lerp(N[0], W * .985, u ** 1.9), N[1] - (N[1] + 30) * Math.min(1, u * 1.5) ** .8]; pen.line(Array.from({ length: 25 }, (_, i) => F(i / 24)), s(.5, .8), { dash: [9, 7], w: 1.2 });
  pen.line(Array.from({ length: 49 }, (_, i) => { const q = -2.5 + i / 48 * 4.4; return [N[0] - W * .02 + Math.cos(q) * W * .3, H * .47 + Math.sin(q) * H * .36]; }), s(.4, .85), { w: 1, a: .7, dash: [2, 6] });
  // thin survey lines
  for (const [x, a, b] of [[.045, .08, .5], [.2, .06, .3], [.315, .1, .26], [.425, .05, .42], [.775, .12, .5], [.86, .07, .34], [.93, .2, .62], [.965, .1, .46]]) { const p = sky(x, a), q = sky(x, b); pen.line([p, q], s(.3 + x * .3), { w: .8, a: .55 }); for (const e of [p, q]) pen.line([[e[0] - 5, e[1]], [e[0] + 5, e[1]]], s(.5), { w: .8, a: .7 }); }
  for (const [y, a, b] of [[.115, .1, .47], [.265, .7, .99], [.43, .02, .3]]) pen.line([sky(a, y), sky(b, y)], s(.4), { w: .8, a: .4 });
  for (const [x, y] of [[.21, .33], [.46, .06], [.5, .4], [.83, .3], [.76, .62], [.03, .55], [.95, .05]]) cross(...sky(x, y), s(.4), 5);
}
function sketchShot(p, box, t) { const { x, y, s } = box, X = v => x + v * s, Yy = v => y + v * s, f = phone ? 12 : 13; for (const [i, n] of (p.notes || []).entries()) { const k = clamp(t * 2 - i * .3), a = Math.atan2(Yy(n.ty) - Yy(n.y), X(n.tx) - X(n.x)); pen.line(circ(X(n.x), Yy(n.y), s * .055), k); pen.leader(X(n.tx), Yy(n.ty) + (n.ty < n.y ? f * (.7 + 1.25 * (n.text.split('\n').length - 1)) : -f * .7), X(n.x) + Math.cos(a) * s * .06, Yy(n.y) + Math.sin(a) * s * .06, k); pen.text(n.text, X(n.tx), Yy(n.ty), k, { size: f, align: 'center' }); } const say = (t, y, d) => pen.text(t, X(.5), Yy(y), clamp(t2 - d), { size: f, align: 'center' }), t2 = t * 2; if (p.size) { pen.dim(X(.14), Yy(.95), X(.86), Yy(.95), clamp(t2 - .5)); say(p.size, .925, .8); } if (!p.image) say('stand-in model, photo to come', .975, .9); for (const [a, b] of [[.04, .04], [.96, .04], [.04, .96], [.96, .96]]) cross(X(a), Yy(b), clamp(t * 2)); }

// ---------- frame
// Points the camera. turn is the angle around the rocket, tilt follows the mouse up and down, open is how far apart the rocket is.
function aim(turn, tilt, rise, open, drop = 0) {
  const dist = (phone ? 138 : 98) + open * (phone ? 88 : 25); cam.position.set(Math.sin(turn) * dist, 21 + rise * .98 - tilt * 9 - drop, Math.cos(turn) * dist); cam.lookAt(0, 33 + rise + open * 12, 0);
  cam.setViewOffset(W, H, phone ? 0 : -W * (.15 + open * .02), phone ? H * (.115 + open * .1) : 0, W, H); cam.updateMatrixWorld();
}
let now = 0, last = 0, clock = 0, born = 0, lastAscii = 0, shadowAt = 0, lastPick = 0, rocketGrid;
let loadOf = -1, loadT = 0, closest = 1, visits = 0; // the project whose picture is loading, how far along, and the nearest we have scrolled to it
function frame(ms) {
  requestAnimationFrame(frame); if (ms - last < 12) return; const dt = Math.min(.2, (ms - last) / 1000 || 0), ease = r => 1 - Math.exp(-r * dt); last = ms; now += dt; if (!calm) clock += dt; if (document.hidden) return;
  if (document.hasFocus() && now > 4) { slow = dt > .03 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45 && quality > .5) { quality -= .25; slow = 0; size(); } }
  turnPage(ease, dt); const y = paged ? backY : scrollY, apart = openTo * (1 - step(.015, .09, clamp(y / (heroH - H))));
  const p = clamp(y / (heroH - H)), k = (y - gTop) / artH, cover = step(.36, .74, p);
  ptr.sx = lerp(ptr.sx, ptr.in ? ptr.x / W - .5 : 0, ease(4)); ptr.sy = lerp(ptr.sy, ptr.in ? ptr.y / H - .5 : 0, ease(4)); openE = calm ? apart : lerp(openE, apart, ease(p > .01 ? 12 : 4)); if (openE < .001) openE = 0; // scrolling pulls the parts back together for launch
  for (const c of cards) { const t = c.getBoundingClientRect().top / H; c.style.opacity = t < 0 ? 1 - step(.02, .28, -t) : 1 - step(.3, .8, t); }
  document.body.classList.toggle('flying', p > .06); document.body.classList.toggle('in-gallery', k > -.3);
  sc.setTransform(D, 0, 0, D, 0, 0); sc.clearRect(0, 0, W, H); pen.begin(calm ? 0 : Math.floor(clock * 3) * 13); pen.flick = calm ? 0 : Math.floor(clock * 3) % 3;

  const live = renderer && y < gTop;
  if (live) {
    const burn = step(.05, .14, p), rise = 330 * clamp((p - .1) / .9) ** 1.9, turn = ptr.sx * .4 + (calm ? 0 : Math.sin(clock * .18) * .02) + step(.2, 1, p) * .4;
    if (!spots && born && now - born > .3 && p < .01 && openE < .01) settle();
    aim(turn, ptr.sy, rise, openE, step(.1, .8, p) * 8);
    site.update(clock, rise, burn, openE, cam); site.scene.updateMatrixWorld(true); renderer.shadowMap.autoUpdate = false; if (Math.abs(openE - shadowAt) > .002 || (burn > 0 && rise < 90) || !born || now - born < .5) { renderer.shadowMap.needsUpdate = true; shadowAt = openE; }
    if (cover < 1) print.draw(site.scene, cam);
    if (cover > 0) { const bg = site.scene.background, fog = site.scene.fog; site.scene.background = site.scene.fog = null; cam.layers.set(ROCKET); renderer.setRenderTarget(small); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(site.scene, cam); renderer.readRenderTargetPixels(small, 0, 0, small.width, small.height, small.px); renderer.setRenderTarget(null); cam.layers.set(0); site.scene.background = bg; site.scene.fog = fog; rocketGrid = ascii.read(small.px, true, .5); }
    if (!born) born = now; const t = calm ? 1 : clamp((now - born - .3) / 2.8);
    if (p < .1) { if (now - lastPick > .06) { lastPick = now; hot = ptr.in && !drawing && !phone && document.elementFromPoint(ptr.x, ptr.y)?.closest('.block,#about,a,button') == null ? pick(ptr.x, ptr.y) : null; } document.body.style.cursor = hot ? 'pointer' : ''; const show = t * (1 - step(.005, .09, p)) * (1 - step(.02, .4, openE)); if (show > 0 && spots) drawSketch(show); } else { hot = null; document.body.style.cursor = ''; }
    for (let n = chalk.length; n--;) { const c = chalk[n], age = c == drawing ? 0 : now - c.t; if (age > 6) chalk.splice(n, 1); else pen.line(c.pts, 1, { w: 2.4, a: (1 - openE) * (1 - step(4, 6, age)) * (1 - step(0, .08, p)), rough: .4 }); }
  }
  gl.style.visibility = live && cover < 1 ? '' : 'hidden';

  // ASCII: rocket to project one, then project to project
  if (cover > 0 || !renderer) {
    const g = n => { const s = shots[n], b = boxes[n]; return s?.img ? s.grid ||= ascii.grid(s.img, b.x, b.y, b.s) : null; }, near = clamp(Math.round(k), 0, projects.length - 1);
    const redraw = now - lastAscii > 1 / 40, pt = ptr.in ? ptr : null; if (redraw) lastAscii = now;
    if (page >= 0 && shots[page].img) {
      const s = shots[page], to = figure(), hero = () => s.hero ||= ascii.grid(s.img, to.x, to.y, to.s); loadOf = near; loadT = LOAD; closest = Math.abs(k - near);
      if (swap) { sc.save(); sc.clip(tiles(h => h < swap.t)); picture(page, to, clamp(swap.t * 1.4 - .3)); sc.restore(); sc.save(); sc.clip(tiles(h => h >= swap.t)); picture(swap.i, swap.b, 1); sc.restore(); if (redraw) ascii.draw({ a: hero(), open: swap.t - .22, upto: swap.t, time: clock }); }
      else if (paged) { picture(page, to, 1); ascii.draw({ cover: 0 }); }
      else { const m = near == page && pageY < 40 ? step(.35, 1, reveal) : 1, b = {}; for (const v in to) b[v] = lerp(boxes[page][v], to[v], m); picture(page, b, clamp((reveal - .5) * 2)); } // grows from its place in the gallery to its place on the page
    }
    if (paged) { if (!shots[page].img) ascii.draw({ cover: 0 }); }
    else {
      const edge = k < 0 ? .42 : .5, far = Math.abs(k - near), here = k > -.42;
      if (!here) loadOf = -1; else if (loadOf != near) { loadOf = near; loadT = calm ? LOAD : 0; closest = far; visits++; } else loadT += dt;
      closest = Math.min(closest, far); const from = Math.max(closest, .28), leave = far > from ? clamp((far - from) / Math.max(.02, edge - from)) : 0; // breaks up only when you scroll away from it
      const s = shots[near]; let open = reveal; if (here && loadT < LOAD && s.img && page < 0) open = drawLoad(sc, s.map ||= measure(s.img), boxes[near], loadT, visits);
      if (!here) { if (redraw) ascii.draw({ a: rocketGrid, b: ascii.blank, mix: clamp((k + H / artH) / (H / artH - .42)), cover: renderer ? cover : 1, time: clock, pointer: pt }); }
      else if (open >= 1) ascii.draw({ cover: 0 });
      else if (redraw) ascii.draw({ a: g(near), b: ascii.blank, mix: page < 0 ? leave : 0, open, time: clock, pointer: pt });
    }
    document.querySelectorAll('#rail a').forEach((a, n) => n == near && k > -.3 ? a.hasAttribute('aria-current') || (a.setAttribute('aria-current', 'true'), $('#rail').scrollTo({ left: a.offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' })) : a.removeAttribute('aria-current'));
  } else ascii.draw({ cover: 0 });
}
document.body.classList.add('ready'); requestAnimationFrame(frame);
