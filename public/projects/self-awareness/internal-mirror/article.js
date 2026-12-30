(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Reading progress */
const bar = $('#progress');
function progress() {
  const h = document.documentElement, max = h.scrollHeight - innerHeight;
  bar.style.width = (max > 0 ? Math.min(100, 100 * scrollY / max) : 0) + '%';
}

/* The legend: open on wide screens, follows the reader */
const guide = $('#article-nav'), narrow = matchMedia('(max-width: 800px)'), series = $('#series');
function setOpen() { guide.open = !narrow.matches; if (series) series.open = !narrow.matches; }
setOpen(); narrow.addEventListener('change', setOpen);
const links = $$('#article-nav nav a');
const targets = links.map(a => document.querySelector(a.hash)).filter(Boolean);
links.forEach(a => a.addEventListener('click', () => { if (narrow.matches) guide.open = false; }));
function current() {
  let active = targets[0];
  for (const t of targets) { if (t.getBoundingClientRect().top > innerHeight * .35) break; active = t; }
  links.forEach(a => a.hash === '#' + active.id ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
}
let pending = false;
addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; progress(); current(); }); } }, {passive: true});
addEventListener('resize', progress);
progress(); current();

/* The door fork */
const fork = $('[data-fork]');
if (fork) {
  const buttons = [...fork.querySelectorAll('[data-choice]')], results = [...fork.querySelectorAll('[data-result]')];
  const show = c => { buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.choice === c))); results.forEach(r => r.hidden = r.dataset.result !== c); };
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.choice)));
  fork.querySelector('.fork-options').hidden = false; show('repeat');
}

/* Evidence notes */
const notes = {};
const tpl = $('#notes');
if (tpl) for (const a of tpl.content.querySelectorAll('article')) notes[a.dataset.n] = a;
const sheet = $('#sheet'), scrim = $('#scrim'), body = $('#sheet-body'), label = $('#sheet-label'), back = $('#sheet-back');
let opener = null;
function render(n) {
  body.innerHTML = '';
  if (n) {
    const a = notes[n];
    const h = document.createElement('h3'); h.id = 'sheet-title'; h.textContent = a.dataset.title;
    body.append(h, ...[...a.childNodes].map(x => x.cloneNode(true)));
    label.textContent = 'Evidence / ' + n; back.hidden = false;
  } else {
    const h = document.createElement('h3'); h.id = 'sheet-title'; h.textContent = 'All evidence notes';
    const ol = document.createElement('ol'); ol.className = 'note-index';
    for (const k of Object.keys(notes)) {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.innerHTML = '<span>' + k + '</span>' + notes[k].dataset.title;
      b.addEventListener('click', () => { render(k); body.scrollTop = 0; });
      li.append(b); ol.append(li);
    }
    const p = document.createElement('p'); p.className = 'note-src';
    p.textContent = 'Each number in the text opens the measurements, data and code behind that passage. Notes marked as a local record refer to research logs that are not yet public.';
    body.append(h, p, ol); label.textContent = 'Evidence'; back.hidden = true;
  }
  body.scrollTop = 0;
  window.dispatchEvent(new CustomEvent('note-rendered', {detail: body}));
}
function openSheet(n, from) {
  opener = from || document.activeElement;
  $$('.ev[aria-expanded=true]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  if (from && from.classList.contains('ev')) from.setAttribute('aria-expanded', 'true');
  render(n);
  sheet.hidden = false; scrim.hidden = false;
  requestAnimationFrame(() => { sheet.classList.add('open'); scrim.classList.add('open'); $('#sheet-close').focus({preventScroll: true}); });
}
function closeSheet() {
  sheet.classList.remove('open'); scrim.classList.remove('open');
  $$('.ev[aria-expanded=true]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  setTimeout(() => { sheet.hidden = true; scrim.hidden = true; }, reduce ? 0 : 260);
  if (opener) opener.focus({preventScroll: true});
}
$$('.ev').forEach(b => { b.setAttribute('aria-expanded', 'false'); b.addEventListener('click', () => openSheet(b.dataset.n, b)); });
$$('[data-all-notes]').forEach(b => b.addEventListener('click', () => openSheet(null, b)));
back.addEventListener('click', () => render(null));
$('#sheet-close').addEventListener('click', closeSheet);
scrim.addEventListener('click', closeSheet);
addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });

/* Two ways of looking inward: the observer's landscape and the agent's layers */
const {sin, cos, exp, min, max} = Math, tau = 2 * Math.PI;
function board(el, draw) {
  const g = el.getContext('2d');
  function paint() {
    const w = el.clientWidth, h = el.clientHeight, d = min(2.5, max(1.5, devicePixelRatio || 1));
    if (w < 80 || h < 16) return;
    el.width = Math.round(w * d); el.height = Math.round(h * d);
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    const line = (color, width, pts, fill) => { g.beginPath(); for (const [x, y] of pts) g.lineTo(x, y); if (fill) { g.fillStyle = fill; g.fill(); } if (width) { g.strokeStyle = color; g.lineWidth = width; g.stroke(); } };
    const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, tau); g.fill(); };
    g.save(); draw({g, w, h, line, dot}); g.restore();
  }
  new ResizeObserver(paint).observe(el); paint();
}
const observer = $('#observer');
if (observer) board(observer, ({g, w, h, line, dot}) => {
  g.scale(w / 440, h / 401);
  const dark = '#1f2428', paper = '#f9f8f4', slate = '#355a79', rust = '#a7451b';
  const field = (x, y) => {
    const peak = (a, b, s, t) => exp(-((x - a) ** 2 / s + (y - b) ** 2 / t));
    return 89 * peak(-.52, .38, .07, .17) + 54 * peak(.11, .34, .12, .19) + 82 * peak(.45, -.3, .048, .12) + 32 * peak(-.41, -.52, .07, .14) - 21 * peak(.23, -.52, .13, .06) + 6 * sin(8 * x + 4 * y) * cos(y * 6 - x * 2);
  };
  const coord = (x, y) => [220 + 149 * x + 61 * y, 254 + 21 * x - 57 * y - field(x, y) * .9];
  const trail = t => [-.64 + 1.05 * t, -.44 + .14 * sin(8 * t) + .06 * t];
  for (let n = 0; n <= 100; n++) {
    const y = 1 - n / 50, pts = Array.from({length: 181}, (_, i) => coord(i / 90 - 1, y));
    const p = pts.at(-1), q = pts[0];
    if (n < 100) line('', 0, [...pts, [p[0], p[1] + 24], [q[0], q[1] + 24]], paper);
    line(n % 5 ? '#37424ba0' : dark, n % 5 ? .68 : 1.04, pts);
  }
  for (let layer = 1; layer <= 4; layer++) {
    const border = Array.from({length: 181}, (_, i) => coord(i / 90 - 1, -1)).concat(Array.from({length: 100}, (_, i) => coord(1, -1 + i / 50)));
    line('#59616b90', .7, border.map(([x, y]) => [x, y + layer * 4]));
  }
  const [x, y] = coord(...trail(1));
  // Ripples where the observer touches the landscape: it also nudges what it attends to.
  g.save(); g.translate(x, y + 4); g.scale(1, .42);
  for (const [r, a] of [[17, .95], [30, .7], [43, .42]]) {
    g.beginPath(); g.arc(0, 0, r, 0, tau); g.strokeStyle = paper; g.lineWidth = 6; g.stroke();
    g.beginPath(); g.arc(0, 0, r, 0, tau); g.strokeStyle = 'rgba(167,69,27,' + a + ')'; g.lineWidth = 2.8; g.stroke();
  }
  g.restore();
  const pts = Array.from({length: 101}, (_, i) => coord(...trail(i / 100)));
  line(paper, 5, pts); line(slate, 2.4, pts);
  for (let i = 0; i < 100; i += 20) dot(...pts[i], 3, slate);
  line(paper, 5, [[x, y], [280, 125]]); line(slate, 1.65, [[x, y], [280, 125]]);
  dot(x, y, 9, paper); dot(x, y, 6, slate); dot(x, y, 2, paper);
  void rust;
});
const stack = $('#layerStack');
if (stack) {
  let html = '';
  for (let k = 4; k >= 0; k--) {
    const top = 245 + 13 * k;
    html += '<g transform="translate(0 ' + top + ')" stroke-linejoin="round"><path d="M37 33 115 0H401L323 33Z" fill="#f9f8f4" stroke="#42474b" stroke-width="1.25"/>';
    for (let j = 0; j < 4; j++) for (let i = 0; i < 25; i++) {
      const px = 114 + i * 11.1 - j * 17, py = 4.5 + j * 7.1, v = .15 + .66 * (.5 + .5 * cos(i * .84 - j * .6 + k) * cos(j * .72 + i * .32));
      const hue = k === 0 && i < 5 ? '#355a79' : k === 0 && i > 19 ? '#a7451b' : '#30363a';
      html += '<path d="M' + px.toFixed(1) + ' ' + py.toFixed(1) + 'h8l-11 4.7h-8Z" opacity="' + v.toFixed(2) + '" fill="' + hue + '"/>';
    }
    html += '</g>';
  }
  html += '<ellipse cx="91" cy="265" rx="18" ry="7" stroke="#355a79" stroke-width="1.5" fill="#355a7926"/><ellipse cx="349" cy="260" rx="18" ry="7" stroke="#a7451b" stroke-width="1.5" fill="#a7451b26"/>';
  stack.innerHTML = html;
}

/* The recorded run. Left: what Qwen did and what came back. Right: one map of concepts in the lens's space,
   whose surface moves with Qwen's changes to itself. Positions, lines, heights and lists are all read from data.js. */
const RUN = window.RUN, runFig = $('#session');
if (RUN && runFig) {
  const steps = RUN.steps, M = RUN.map, N = M.words.length, id = Object.fromEntries(M.words.map((w, i) => [w, i]));
  const TEAL = [0, 105, 87], SLATE = [53, 90, 121], RUST = [167, 69, 27], GREY = [140, 148, 138], SAND = [146, 122, 92], DEEP = [0, 66, 54], UP = [30, 98, 79], DOWN = [118, 94, 58], INK = [32, 35, 31];
  const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  const plain = h => h.replace(/<[^>]+>/g, '');
  const nb = Array.from({length: N}, () => []);
  M.edges.forEach(([a, b, c]) => { nb[a].push([b, c]); nb[b].push([a, c]); });
  nb.forEach(l => l.sort((x, y) => y[1] - x[1]));

  // The concept each step is about, and the way Qwen has come so far
  const focus = [], trail = [], own = [], stops = []; let last = null, way = [], mine = new Set();
  steps.forEach((st, i) => {
    const c = st.call || '', m = /^(?:write_self|steer|watch)\([a-z]+="([a-z]+)"/.exec(c) || /^link\(trigger="([a-z]+)"/.exec(c);
    let f = m ? m[1] : {'1,7': 'discovery', '2,5': 'curious', '2,8': 'curious'}[st.s + ',' + st.r] || (st.quote || st.compare ? 'strangers' : null) || last;
    if ((st.lens || []).some(l => l[0] === 'strangers')) f = 'strangers';
    last = f; focus[i] = id[f];
    if (way[way.length - 1] !== id[st.self]) way = way.concat(id[st.self]);   // how its description of itself has moved
    trail[i] = way; mine = new Set(mine);
    [st.self, (st.steer || [])[0], ...st.links.flat()].forEach(w => w && mine.add(w)); own[i] = mine;   // everything it has put into itself so far
    [id[st.self], ...st.links.map(l => id[l[0]])].forEach(k => { if (!stops.includes(k)) stops.push(k); });
  });

  // A concept's height is a signed square root; this gives back the measured strength
  const lift = (i, k) => { const h = RUN.heights[i][k]; return Math.sign(h) * h * h * RUN.unit; };
  // What the map shows at a step
  function scene(i, without) {
    const st = steps[i], f = focus[i], lens = without ? RUN.without : st.lens || [];
    const names = new Set(), quiet = new Set();
    lens.forEach(([w]) => names.add(id[w]));
    if (!without) {
      names.add(f); names.add(id[st.self]);
      st.links.forEach(l => l.forEach(w => names.add(id[w])));
      (f === id.strangers ? ['unknown', 'unfamiliar', 'strange', 'stranger', 'curious', 'mysterious', 'outsiders', 'foreigners'].map(w => id[w]) : nb[f].slice(0, 4).map(e => e[0])).forEach(k => quiet.add(k));
      if (f !== id.strangers) RUN.heights[i].map((v, k) => [v, k]).sort((a, b) => b[0] - a[0]).slice(0, 6).forEach(([v, k]) => quiet.add(k));
    } else [id.strangers, id.discovery, id.curious].forEach(k => quiet.add(k));
    if (i >= 6) quiet.add(id.strangers);
    names.forEach(k => quiet.delete(k));
    const tag = {};
    if (!without) {
      const add = (w, t) => { (tag[id[w]] = tag[id[w]] || []).push(t); };
      const push = st.steer || st.under; if (push) add(push[0], 'steered ' + (push[1] > 0 ? '+' : '−') + Math.abs(push[1]));
      if (st.place) add('strangers', st.place); else if (st.watch && !push) add(st.watch, 'watched');
    }
    const lit = new Set(lens.map(([w]) => id[w])), said = new Set(without ? [] : [...st.say.matchAll(/<em>(\w+)<\/em>/g)].map(m => id[m[1]]));
    const web = !without && trail[i].length + st.links.length + lens.length / 4 >= 5 ? .75 : 1;   // the few dense stages
    return {i, st, f, without, names, quiet, lit, said, web, tag, self: without ? -1 : id[st.self], act: !without && /^(write_self|steer|link|remove_link)\(/.test(st.call || ''), fresh: !without && /^link\(/.test(st.call || '') ? st.links.length - 1 : -1, value: without ? null : lift(i, f), links: without ? [] : st.links, silent: st.silent, trail: without ? [] : trail[i]};
  }

  // The land of concepts. Ground plan: measured closeness, always the same. Height: how far each concept is raised
  // (or pushed down) in Qwen's activity by what it has done to itself.
  const cv = $('#run-canvas'), G = 76, X0 = -.98, Y0 = -.68, SPAN = 1.78, LEVELS = Array.from({length: 14}, (v, n) => .1 + n * .075);
  const CX = -.11, CY = .2, TURN = .14, TILT = .61, SWAY = .13;   // the view turns by a few degrees and back, very slowly
  let at = 0, without = false, sc = null, W = 0, H = 0, base = TURN, yaw = TURN, pitch = TILT, sway = 0, t0 = 0, moving = false, drag = null, raf = 0, clock = 0, seen = false, mark = 0, markFrom = 0, web = 1, webFrom = 1, born = 1, terr = null, P = [], start = null;
  const now = {dot: M.words.map(() => 2), a: M.words.map(() => .3), lab: M.words.map(() => 0)}, spot = {};
  const basis = M.xy.map(([x, y]) => { const b = new Float32Array(G * G); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const dx = X0 + SPAN * i / (G - 1) - x, dy = Y0 + SPAN * j / (G - 1) - y; b[j * G + i] = Math.exp(-(dx * dx + dy * dy) / (2 * M.sg * M.sg)); } return b; });
  const surface = c => { const f = new Float32Array(G * G); if (c) basis.forEach((b, k) => { const v = c[k]; for (let n = 0; n < f.length; n++) f[n] += v * b[n]; }); return f; };
  const surfs = M.c.map(surface), flat = surface(null); let land = new Float32Array(G * G), landFrom = land, late = new Float32Array(G * G);
  const ground = [];
  for (let j = 0; j < G; j += 2) for (let i = 0; i < G; i += 2) { const h = surfs.map(f => f[j * G + i]), hi = Math.max(0, ...h), lo = Math.min(0, ...h); if (hi > .08 || lo < -.08) ground.push([X0 + SPAN * i / (G - 1) - CX, Y0 + SPAN * j / (G - 1) - CY, hi, lo]); }
  const heightAt = (f, x, y) => { const u = (x - X0) / SPAN * (G - 1), v = (y - Y0) / SPAN * (G - 1), i = Math.min(G - 2, u | 0), j = Math.min(G - 2, v | 0), p = u - i, q = v - j; return (f[j * G + i] * (1 - p) + f[j * G + i + 1] * p) * (1 - q) + (f[(j + 1) * G + i] * (1 - p) + f[(j + 1) * G + i + 1] * p) * q; };
  // closed outlines of the land above a level (sign -1: below it)
  function rings(f, level, sign) {
    const next = new Map(), key = (i, j, side) => (j * G + i) * 2 + side, put = (a, b) => next.set(a[0], [b, a]), V = (i, j) => sign * f[j * G + i] - level;
    const ex = (i, j) => { const a = V(i, j), b = V(i + 1, j); return [key(i, j, 0), i + a / (a - b), j]; }, ey = (i, j) => { const a = V(i, j), b = V(i, j + 1); return [key(i, j, 1), i, j + a / (a - b)]; };
    for (let j = 0; j < G - 1; j++) for (let i = 0; i < G - 1; i++) {
      const m = (V(i, j) > 0) | (V(i + 1, j) > 0) << 1 | (V(i + 1, j + 1) > 0) << 2 | (V(i, j + 1) > 0) << 3; if (!m || m === 15) continue;
      const B = () => ex(i, j), R = () => ey(i + 1, j), T = () => ex(i, j + 1), L = () => ey(i, j);
      ({1: () => put(B(), L()), 2: () => put(R(), B()), 3: () => put(R(), L()), 4: () => put(T(), R()), 5: () => { put(B(), L()); put(T(), R()); }, 6: () => put(T(), B()), 7: () => put(T(), L()), 8: () => put(L(), T()), 9: () => put(B(), T()), 10: () => { put(R(), B()); put(L(), T()); }, 11: () => put(R(), T()), 12: () => put(L(), R()), 13: () => put(B(), R()), 14: () => put(L(), B())})[m]();
    }
    const out = [];
    while (next.size) { const first = next.keys().next().value, ring = []; let k = first; while (next.has(k)) { const [b, a] = next.get(k); next.delete(k); ring.push([X0 + SPAN * a[1] / (G - 1), Y0 + SPAN * a[2] / (G - 1)]); k = b[0]; } if (ring.length > 5) out.push(ring); }
    return out;
  }
  const mix = (a, b, t) => a + (b - a) * t, ease = t => 1 - Math.pow(1 - t, 3), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const goal = k => {
    const n = sc.names.has(k), q = sc.quiet.has(k);
    return {dot: k === sc.f && !sc.without ? 5 : n ? 4 : q ? 2.6 : 1.8, a: n ? 1 : q ? .95 : .5, lab: n ? 1 : q ? .95 : 0};
  };
  const terraces = f => LEVELS.map(l => [rings(f, l, -1), rings(f, l, 1)]);
  const PAPER = 'rgba(240,241,235,', UI = '"Segoe UI", Arial, sans-serif';
  // What parts of the land are about: a name for a group of neighbouring concepts, kept near the group in every view
  const REGIONS = [[['official and technical'], 'briefed whence whereby ltd coli cuz acre forfeiture construed hiatus'], [['the unknown'], 'unknown unclear uncertain unseen unnamed unidentified']].map(([t, w]) => [t, w.split(' ').map(x => id[x])]);

  function draw() {
    const g = cv.getContext('2d');
    g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.clearRect(0, 0, W, H);
    const c = Math.cos(yaw), s = Math.sin(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch), lift = .56 * cp;
    let l = 9, r = -9, t = 9, b = -9; ground.forEach(([u, v, hi, lo]) => { const x = u * c - v * s, y = -(u * s + v * c) * sp; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y - hi * lift); b = Math.max(b, y - lo * lift); });
    const K = Math.min((W - 34) / 1.42, (H - 10) / 1.3, (W - 20) / (r - l), (H - 24) / (b - t)), tall = K * lift, ox = clamp(W * .5 - 10, 10 - l * K, W - 10 - r * K), oy = clamp(H * .575, 14 - t * K, H - 10 - b * K);
    const flatPut = (u, v, h) => [ox + (u * c - v * s) * K, oy - (u * s + v * c) * K * sp - h * tall], put = (x, y, h) => flatPut(x - CX, y - CY, h);
    const path = (ring, h, dy) => { g.beginPath(); ring.forEach(([x, y], n) => { const p = put(x, y, h); n ? g.lineTo(p[0], p[1] + dy) : g.moveTo(p[0], p[1] + dy); }); g.closePath(); };
    P = M.xy.map(([x, y]) => { const h = heightAt(land, x, y), p = put(x, y, h); return [p[0], p[1], x * s + y * c, h]; });
    const ruler = scale(g, flatPut);
    // pits first, from the rim down; then the hills as cut terraces, from the ground up
    terr.forEach(([down], n) => down.forEach(r => { path(r, -LEVELS[n], 0); g.fillStyle = rgba(SAND, .07); g.fill(); g.strokeStyle = rgba(SAND, n % 3 ? .3 : .55); g.lineWidth = n % 3 ? .7 : 1; g.stroke(); }));
    terr.forEach(([, up], n) => up.forEach(r => { path(r, LEVELS[n], 2.2); g.fillStyle = rgba(TEAL, .13); g.fill(); path(r, LEVELS[n], 0); g.fillStyle = 'rgba(' + [234 - n * 5.5, 239 - n * 3, 231 - n * 4.6].map(Math.round).join(',') + ',.93)'; g.fill(); g.strokeStyle = rgba(TEAL, n % 3 ? .2 : .42); g.lineWidth = n % 3 ? .7 : 1; g.stroke(); }));
    // closeness: clear between the concept in play and the neighbours named with it
    M.edges.forEach(([a, b, q]) => {
      const hot = !sc.without && (a === sc.f && now.lab[b] > .3 || b === sc.f && now.lab[a] > .3);
      g.beginPath(); g.moveTo(P[a][0], P[a][1]); g.lineTo(P[b][0], P[b][1]); g.strokeStyle = hot ? rgba(sc.f === id.strangers ? RUST : DEEP, .55) : rgba([84, 94, 86], (.2 + (q - .3) * .5) * web); g.lineWidth = hot ? 1.1 : .75; g.stroke();
    });
    const wires = ruler.slice(), wire = (x, y) => wires.push([x - 3, y - 3, x + 3, y + 3]);
    // the way its description of itself has moved
    for (let j = 1; j < sc.trail.length; j++) {
      const a = P[sc.trail[j - 1]], b = P[sc.trail[j]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; if (L < 24) continue;
      for (let u = .12; u < .92; u += .08) wire(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u);
      const line = () => { g.beginPath(); g.moveTo(a[0] + ux * 11, a[1] + uy * 11); g.lineTo(b[0] - ux * 12, b[1] - uy * 12); };
      line(); g.strokeStyle = PAPER + '.85)'; g.lineWidth = 5; g.stroke();
      line(); g.strokeStyle = rgba(INK, .85); g.lineWidth = 2; g.lineCap = 'round'; g.setLineDash([.5, 5]); g.stroke(); g.setLineDash([]); g.lineCap = 'butt';
      const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; g.beginPath(); g.moveTo(x - ux * 3 - uy * 4, y - uy * 3 + ux * 4); g.lineTo(x + ux * 3, y + uy * 3); g.lineTo(x - ux * 3 + uy * 4, y - uy * 3 - ux * 4); g.strokeStyle = PAPER + '.9)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = rgba(INK, .9); g.lineWidth = 1.6; g.stroke();
    }
    // the links it made: dark roads with a pale edge, so they stay clear of the land
    sc.links.forEach(([a, b], n) => {
      const [x1, y1] = P[id[a]], [x2, y2] = P[id[b]], L = Math.hypot(x2 - x1, y2 - y1) || 1, mx = (x1 + x2) / 2, my = Math.max(y1, y2) + Math.max(18, L * .24), grow = n === sc.fresh ? born : 1;
      const trim = (x, y, r) => { const e = Math.hypot(mx - x, my - y) || 1; return [x + (mx - x) / e * r, y + (my - y) / e * r]; }, p = trim(x1, y1, 10), e = trim(x2, y2, 11);
      const on = u => { const v = 1 - u; return [v * v * p[0] + 2 * u * v * mx + u * u * e[0], v * v * p[1] + 2 * u * v * my + u * u * e[1]]; };
      const line = () => { g.beginPath(); g.moveTo(...p); for (let u = .05; u <= grow + .001; u += .05) g.lineTo(...on(Math.min(u, grow))); };
      if (grow <= 0) return;
      line(); g.strokeStyle = PAPER + '.9)'; g.lineWidth = 5; g.stroke(); line(); g.strokeStyle = rgba(INK, sc.silent ? .5 : .92); g.lineWidth = 1.8; g.setLineDash(sc.silent ? [2, 4] : []); g.stroke(); g.setLineDash([]);
      for (let u = .08; u < .98; u += .08) wire(...on(u));
      const h = on(grow), k = on(grow - .06), an = Math.atan2(h[1] - k[1], h[0] - k[0]);
      g.beginPath(); g.moveTo(h[0] + Math.cos(an) * 5, h[1] + Math.sin(an) * 5); [2.55, -2.55].forEach(o => g.lineTo(h[0] + Math.cos(an + o) * 6.5, h[1] + Math.sin(an + o) * 6.5)); g.closePath(); g.lineWidth = 2; g.strokeStyle = PAPER + '.9)'; g.stroke(); g.fillStyle = rgba(INK, sc.silent ? .5 : .95); g.fill();
    });
    // a concept keeps the colour of the land it stands on, in a deeper shade
    const red = k => k === id.strangers && at >= 6, hue = k => red(k) ? RUST : !sc.without && own[at].has(M.words[k]) ? DEEP : sc.lit.has(k) ? SLATE : P[k][3] < -.06 ? DOWN : sc.without ? GREY : UP;
    const order = M.words.map((w, k) => k).sort((a, b) => P[b][2] - P[a][2]);
    order.forEach(k => { const [x, y] = P[k], q = now.dot[k]; g.globalAlpha = now.a[k]; g.beginPath(); g.arc(x, y, q, 0, 7); g.fillStyle = rgba(now.lab[k] > .3 || sc.names.has(k) ? hue(k) : GREY, 1); g.fill(); g.globalAlpha = 1; });
    // its descriptions of itself, numbered in the order it took them up
    sc.trail.forEach((k, j) => { const [x, y] = P[k], on = j === sc.trail.length - 1, q = on && sc.act && k === sc.f ? 4 + 4 * Math.min(1, born * 1.4) : 8; g.beginPath(); g.arc(x, y, q + 1.5, 0, 7); g.fillStyle = PAPER + '.9)'; g.fill(); g.beginPath(); g.arc(x, y, q, 0, 7); g.fillStyle = on ? rgba(hue(k), 1) : '#f6f7f2'; g.fill(); g.strokeStyle = rgba(hue(k), 1); g.lineWidth = 1.4; g.stroke();
      if (q > 7) { g.font = '600 10.5px ' + UI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? '#fff' : rgba(hue(k), 1); g.fillText(j + 1, x, y + .5); } });
    names(g, wires, hue, ruler);
  }

  // How much strength its changes have added: an upright scale standing behind the land, on the right, turning with it
  function scale(g, flatPut) {
    const held = [];
    for (let j = 0; j < 4; j++) {
      const phi = .46 - TURN + j * Math.PI / 2; let show = clamp((Math.cos(phi + yaw - .46) - .72) / .14, 0, 1) * clamp((1.12 - pitch) / .22, 0, 1); if (!show) continue;
      const u = Math.cos(phi) * .74, v = Math.sin(phi) * .74, y = n => flatPut(u, v, Math.sign(n) * Math.sqrt(Math.abs(n) / RUN.unit)), y0 = y(0)[1], x = Math.min(y(0)[0], W - 42); show *= clamp((y(64)[1] - 10) / 10, 0, 1); if (!show) continue;
      g.globalAlpha = show * (sc.without ? .35 : .62); g.strokeStyle = 'rgba(110,117,106,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y(64)[1]); g.lineTo(x, y(-40)[1]); g.stroke();
      g.font = '400 10px ' + UI; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#868d80';
      [60, 30, 0, -30].forEach(n => { const q = y(n)[1]; g.beginPath(); g.moveTo(x - (n ? 0 : 4), q); g.lineTo(x + 3, q); g.stroke(); g.fillText(n > 0 ? '+' + n : n < 0 ? '−' + -n : '0', x + 6, q); });
      if (show > .4) for (let q = y(64)[1] - 14; q < y(-40)[1]; q += 7) for (const dx of [0, 9, 18]) held.push([x + dx - 3, q, x + dx + 5, q + 6]);
      g.textAlign = 'right'; g.fillText('added strength', x + 26, y(64)[1] - 9);
      if (sc.value != null) { const q = y(mark)[1], col = rgba(sc.f === id.strangers ? RUST : DEEP, .5); g.beginPath(); g.moveTo(x, y0); g.lineTo(x, q); g.strokeStyle = col; g.lineWidth = 1.2; g.stroke(); g.beginPath(); g.moveTo(x - 2, q); g.lineTo(x - 7, q - 3); g.lineTo(x - 7, q + 3); g.fillStyle = col; g.fill(); }
      g.globalAlpha = 1;
    }
    return held;
  }

  // Names look for free room around their concept, the important ones first. A quiet name without room waits.
  // Each keeps its place while it can and glides to a new one, so nothing jumps as the view turns.
  const over = (a, b) => { const x = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), y = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return x > 0 && y > 0 ? x * y : 0; };
  function settle(key, list, cost, limit) {
    const was = spot[key]; let best = null, low = 1e9;
    list.forEach((o, n) => { const v = cost(o) + (was && was.n === n ? 0 : was ? 26 : 0) + o.w; if (v < low) { low = v; best = o; best.n = n; } });
    const ok = low < limit, s = spot[key] || (spot[key] = {dx: best.dx, dy: best.dy, al: best.al, a: 0});
    if (ok) s.n = best.n; const t = ok && s.a > .02 ? pace : 1; if (ok) { s.dx = mix(s.dx, best.dx, t); s.dy = mix(s.dy, best.dy, t); s.al = mix(s.al, best.al, t); }
    s.a = mix(s.a, ok ? 1 : 0, ok ? pace : Math.min(1, pace * 1.6)); return [ok ? best : null, s];
  }
  let pace = 1;
  function names(g, wires, hue, ruler) {
    const taken = [], nodes = P.map((p, k) => sc.names.has(k) || sc.trail.includes(k) ? [p[0] - 8, p[1] - 8, p[0] + 8, p[1] + 8] : null).filter(Boolean), specks = P.map(p => [p[0] - 2, p[1] - 2, p[0] + 2, p[1] + 2]);
    let quiet = 0; const room = sc.lit.size ? 2 : 4, inside = b => b[0] < 9 || b[2] > W - 9 || b[1] < 9 || b[3] > H - 8 ? 2000 : 0, near = nb[sc.f] || [];
    const rank = k => (k === sc.f ? 0 : k === sc.self ? 1 : sc.names.has(k) ? (sc.lit.has(k) && !own[at].has(M.words[k]) ? 2 : 1.5) : sc.said.has(k) ? 2.5 : k === id.unknown || k === id.curious || k === id.strangers ? 3 : 4), close = k => near.findIndex(e => e[0] === k) + 1 || 99;
    M.words.map((w, k) => k).filter(k => now.lab[k] > .05).sort((a, b) => rank(a) - rank(b) || close(a) - close(b)).forEach(k => {
      if (rank(k) > 2.5 && spot[k] && spot[k].a < .02 && quiet >= room) return;
      const [x, y] = P[k], big = sc.names.has(k) && (!sc.lit.has(k) || k === id.strangers || own[at].has(M.words[k])), t = sc.tag[k], h = big ? 17 : 13, main = rank(k) < 3;
      const font = big ? '400 ' + (k === sc.f ? 17 : 15.5) + 'px Georgia, serif' : (sc.names.has(k) ? '500 12px ' : '400 11.5px ') + UI; g.font = font;
      const word = g.measureText(M.words[k]).width, val = k === sc.f && sc.value != null ? (mark > .5 ? '+' : mark < -.5 ? '−' : '') + Math.abs(Math.round(mark)) : ''; let tw = 0, vw = 0;
      if (val) { g.font = '600 11.5px ' + UI; vw = g.measureText('+00').width + 6; } if (t) { g.font = '400 11px ' + UI; tw = g.measureText(t.join(' · ')).width; }
      const w = word + vw, bw = Math.max(w, tw), bh = h + (t ? 13 : 0), o = sc.trail.includes(k) ? 13 : 5 + now.dot[k], list = [];
      const add = (dx, dy, al, w) => list.push({dx, dy, al, w});
      add(o, -h / 2, 0, 0); add(-o - bw, -h / 2, 1, 1); add(-bw / 2, -o - bh, .5, 3); add(-bw / 2, o, .5, 3);
      [[1, -1], [1, 1], [-1, -1], [-1, 1]].forEach(([a, b]) => add(a > 0 ? o * .7 : -o * .7 - bw, b > 0 ? o * .6 : -o * .6 - bh, a > 0 ? 0 : 1, 4));
      if (sc.said.has(k) && !main) [[1, -1], [1, 1], [-1, -1], [-1, 1]].forEach(([a, b]) => { add(a > 0 ? 14 : -14 - bw, b * 12 - h / 2, a > 0 ? 0 : 1, 12); add(a > 0 ? 6 : -6 - bw, b * 22 - h / 2, a > 0 ? 0 : 1, 18); });
      if (main) [22, 34].forEach((q, n) => { add(-bw / 2, -q - bh, .5, 34 + 26 * n); add(-bw / 2, q, .5, 34 + 26 * n); add(q, -h / 2 - q * .5, 0, 36 + 26 * n); add(-q - bw, -h / 2 - q * .5, 1, 36 + 26 * n); add(q, -h / 2 + q * .5, 0, 36 + 26 * n); add(-q - bw, -h / 2 + q * .5, 1, 36 + 26 * n); });
      const box = q => [x + q.dx - 2, y + q.dy - 1, x + q.dx + bw + 2, y + q.dy + bh + 1];
      const [got, p] = settle(k, list, q => { const b = box(q); let v = inside(b); taken.forEach(z => { v += over(b, z) * 9; }); nodes.forEach(z => { v += over(b, z) * 2.2; }); wires.forEach(z => { v += over(b, z) * .32; }); ruler.forEach(z => { v += over(b, z) * .9; }); return v; }, main ? 1e8 : sc.said.has(k) ? 90 : quiet >= room ? -1 : 34); if (got && !main) quiet++;
      if (got) taken.push(box(got));
      const X = clamp(x + p.dx, 9, Math.max(9, W - 9 - bw)), Y = y + p.dy, nx = X + (bw - w) * p.al, c = hue(k); g.globalAlpha = now.lab[k] * p.a; if (g.globalAlpha < .03) { g.globalAlpha = 1; return; }
      const gx = clamp(x, X, X + bw), gy = clamp(y, Y, Y + bh), gap = Math.hypot(gx - x, gy - y); if (gap > 17) { g.beginPath(); g.moveTo(x, y); g.lineTo(gx, gy); g.strokeStyle = rgba(c, .55); g.lineWidth = .9; g.stroke(); }
      g.textAlign = 'left'; g.textBaseline = 'top'; g.lineJoin = 'round'; g.strokeStyle = PAPER + '.93)';
      const ink = (txt, f, tx, ty, col, lw) => { g.font = f; g.lineWidth = lw; g.strokeText(txt, tx, ty); g.fillStyle = col; g.fillText(txt, tx, ty); };
      const col = rgba(sc.names.has(k) ? c.map(v => Math.round(v * .9)) : c, 1);
      ink(M.words[k], font, nx, Y, col, big ? 4.5 : 3.6); if (val) ink(val, '600 11.5px ' + UI, nx + word + 6, Y + 4, col, 3.6);
      if (t) ink(t.join(' · '), '400 11px ' + UI, X + (bw - tw) * p.al, Y + h + 1, '#565e54', 3.4);
      g.globalAlpha = 1;
    });
    regions(g, taken, nodes, specks.concat(ruler, ruler, ruler), inside);
  }
  function regions(g, taken, nodes, specks, inside) {
    g.font = 'italic 400 12.5px Georgia, serif'; if ('letterSpacing' in g) g.letterSpacing = '.6px';
    const mx = P.reduce((a, p) => a + p[0], 0) / P.length, my = P.reduce((a, p) => a + p[1], 0) / P.length;
    REGIONS.forEach(([lines, ks], r) => {
      const far = q => Math.hypot(q.dx + cx - mx + q.w0, (q.dy + cy - my) * 1.3);
      const wt = ks.map(k => .08 + Math.abs(P[k][3])), sum = wt.reduce((a, b) => a + b), mean = (f, w) => ks.reduce((a, k, n) => a + f(P[k]) * (w ? w[n] : 1), 0) / (w ? sum : ks.length), cx = mean(p => p[0], wt), cy = mean(p => p[1], wt), up = mean(p => p[3]) > 0;
      const w = Math.max(...lines.map(t => g.measureText(t).width)), h = lines.length * 15, list = [];
      for (let q = 0; q < 7; q++) for (let a = 0; a < (q ? 12 : 1); a++) list.push({dx: Math.cos(a * Math.PI / 6) * q * 15 - w / 2, dy: Math.sin(a * Math.PI / 6) * q * 12 - h / 2, al: .5, w: q * 7, w0: w / 2});
      list.forEach(q => { q.w += Math.max(0, 40 + Math.hypot(cx - mx, (cy - my) * 1.3) - far(q)) * .35; });
      const box = q => [cx + q.dx - 3, cy + q.dy - 1, cx + q.dx + w + 3, cy + q.dy + h + 1];
      const [got, p] = settle('r' + r, list, q => { const b = box(q); let v = inside(b); taken.forEach(z => { v += over(b, z) * 9; }); nodes.forEach(z => { v += over(b, z) * 3; }); specks.forEach(z => { v += over(b, z) * .8; }); return v; }, 130);
      if (got) taken.push(box(got)); if (p.a < .03) return;
      g.globalAlpha = p.a * (sc.without ? .6 : .92); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 3.6; g.strokeStyle = PAPER + '.8)'; g.fillStyle = sc.without ? '#8a9185' : up ? '#4c7b6b' : '#85704a';
      const X = clamp(cx + p.dx, 10, Math.max(10, W - 10 - w)) + w / 2; lines.forEach((t, n) => { const Y = cy + p.dy + 7.5 + n * 15; g.strokeText(t, X, Y); g.fillText(t, X, Y); }); g.globalAlpha = 1;
    });
    if ('letterSpacing' in g) g.letterSpacing = '0px';
  }

  // One clock for everything that moves: a change spreading over the land, and the slow turn of the view
  function tick(t) {
    raf = 0; const dt = clamp(t - clock, 0, 80); if (!moving && !drag && dt < 46) { raf = requestAnimationFrame(tick); return; } clock = t;
    if (moving) {
      const u = reduce ? 1 : clamp((t - t0) / 1500, 0, 1), aim = sc.without ? flat : surfs[at], q = Math.min(1, u * 2.4), e = ease(Math.min(1, u * 1.5));
      // it starts at the concept Qwen acted on and reaches the others in the order of their distance
      for (let n = 0; n < land.length; n++) land[n] = mix(landFrom[n], aim[n], sc.act ? ease(clamp(u * 2.1 - late[n], 0, 1)) : e);
      M.words.forEach((w, k) => { const o = goal(k); now.a[k] = mix(start.a[k], o.a, q); now.lab[k] = mix(start.lab[k], o.lab, q); now.dot[k] = mix(start.dot[k], o.dot, q); });
      mark = mix(markFrom, sc.value || 0, e); web = mix(webFrom, sc.web, e); born = clamp(u * 1.8 - .1, 0, 1); terr = terraces(land); if (u >= 1) moving = false;
    }
    if (!drag && !reduce) { sway += dt; yaw = base + SWAY * Math.sin(sway / 1000 * 2 * Math.PI / 48); }
    pace = reduce ? 1 : 1 - Math.pow(.004, dt / 1000); draw();
    if (moving || (seen && !reduce)) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf && W) { clock = performance.now() - 33; raf = requestAnimationFrame(tick); } };
  function move() {
    if (!W) return; start = {}; for (const p in now) start[p] = now[p].slice(); landFrom = land.slice(); markFrom = mark; webFrom = web; t0 = performance.now() + (sc.act ? 350 : 0); moving = true;
    if (sc.act) { const [fx, fy] = M.xy[sc.f]; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) late[j * G + i] = Math.min(1, Math.hypot(X0 + SPAN * i / (G - 1) - fx, Y0 + SPAN * j / (G - 1) - fy) * 1.05); }
    wake();
  }
  function size() {
    const {width: w, height: h} = cv.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); if (!w || !sc || (w === W && h === H)) return;
    W = w; H = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); M.words.forEach((x, k) => { const q = goal(k); for (const p in now) now[p][k] = q[p]; }); land = (sc.without ? flat : surfs[at]).slice(); terr = terraces(land); mark = sc.value || 0; web = sc.web; born = 1; moving = false; pace = 1; for (const k in spot) delete spot[k]; draw(); wake();
  }
  cv.addEventListener('pointerdown', e => { stop(); drag = [e.clientX, e.clientY, yaw, pitch]; cv.setPointerCapture(e.pointerId); wake(); });
  cv.addEventListener('pointermove', e => { if (!drag) return; yaw = drag[2] + (e.clientX - drag[0]) * .007; pitch = clamp(drag[3] + (e.clientY - drag[1]) * .006, .2, 1.45); wake(); });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { if (drag) { base = yaw; sway = 0; } drag = null; }));

  // The line of replies
  const track = $('#run-track'), dots = [], groups = {};
  steps.forEach((st, i) => {
    let gr = groups[st.phase];
    if (!gr) { gr = groups[st.phase] = document.createElement('div'); gr.className = 'run-phase'; gr.innerHTML = '<span></span><div class="run-dots"></div>'; gr.firstChild.textContent = st.phase; track.append(gr); }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'run-dot' + (focus[i] === id.strangers ? ' word' : '');
    b.title = plain(st.title); b.setAttribute('aria-label', st.phase + ', session ' + st.s + ', reply ' + st.r + ': ' + plain(st.title));
    b.addEventListener('click', () => { stop(); show(i); }); gr.lastChild.append(b); dots.push(b);
  });

  const play = $('#run-play'); let timer = null;
  const cmp = $('#run-compare'), out = $('#run-out');
  const esc = t => t.replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'})[c]), cls = w => w === 'strangers' ? 'hit' : 'own';
  const tint = t => esc(t).replace(/\b(explorer|discovery|curious|strangers)\b/g, w => own[at].has(w) || w === 'strangers' ? '<b class="' + cls(w) + '">' + w + '</b>' : w);
  const pct = p => p < .001 ? 'under 0.1%' : p < .01 ? (100 * p).toFixed(1) + '%' : Math.round(100 * p) + '%';
  const list = (l, bare) => l.map(([w, v]) => '<span class="w' + (w === 'strangers' ? ' hit' : !bare && own[at].has(w) ? ' own' : '') + '">' + w + '<small>' + v + '</small></span>').join(' &ensp;');
  function paint() {
    const st = steps[at], ask = st.ask && without, bare = without && !st.ask; sc = scene(at, bare);
    $('#run-when').textContent = ask ? 'Asked afterwards, outside the run' : st.phase + ' · session ' + st.s + ', ' + (st.s === 3 ? 'replies 1 to 8' : 'reply ' + st.r);
    $('#run-title').innerHTML = ask ? 'How do you see the world?' : st.title; const c = $('#run-call'); c.innerHTML = tint(st.call || ''); c.hidden = ask || !st.call;
    const lens = bare ? RUN.without : st.lens;
    out.innerHTML = ask ? RUN.ask.map(([k, v]) => '<span class="said"><small>' + k + '</small><q>' + v + '</q></span>').join('') : lens ? list(lens, bare) : st.quote ? '<q></q>' : st.text ? '<span class="raw"></span>' + (st.tag ? '<span class="tag">' + st.tag + '</span>' : '') : '';
    $('#run-say').innerHTML = ask ? RUN.askSay : st.say;
    if (!lens && st.quote && !ask) out.firstChild.innerHTML = tint(st.quote); else if (!lens && st.text) out.firstChild.innerHTML = tint(st.text);
    const bk = RUN.back[at], box = $('#run-back'); box.hidden = !bk || ask;
    if (bk && !box.hidden) {
      box.className = 'run-back' + (bk.w === 'strangers' || !bk.w ? ' hit' : ''); box.querySelector('p').innerHTML = bk.w ? 'Chance of writing <em>' + bk.w + '</em> here' : 'Chance of removing the link here';
      const [a, b] = box.querySelectorAll('i'), bar = box.querySelector('s'); a.style.left = 100 * bk.a + '%'; b.style.transition = bar.style.transition = 'none'; b.style.left = 100 * bk.a + '%'; bar.style.left = 100 * bk.a + '%'; bar.style.width = 0; b.offsetWidth; b.style.transition = bar.style.transition = '';
      b.style.left = 100 * bk.b + '%'; bar.style.left = 100 * Math.min(bk.a, bk.b) + '%'; bar.style.width = 100 * Math.abs(bk.a - bk.b) + '%'; const [u, v] = box.querySelectorAll('small'); u.innerHTML = '<b>' + pct(bk.a) + '</b> without its changes'; v.innerHTML = '<b>' + pct(bk.b) + '</b> with them';
    }
    cmp.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.v === '1') === without)));
    const key = []; if (!bare) key.push('<span class="self">its self-descriptions, in order</span>'); if (!bare && st.links.length) key.push('<span class="link">link it made</span>'); if (lens) key.push('<span style="--c:#355a79">from the lens</span>'); key.push('<span class="near">close in meaning</span>');
    $('#run-key').innerHTML = key.join('');
  }
  function show(i) {
    at = Math.max(0, Math.min(steps.length - 1, i)); without = false; const st = steps[at];
    cmp.hidden = !st.compare && !st.ask; cmp.querySelectorAll('button').forEach((b, k) => { b.textContent = (st.ask ? ['Its note', 'Asked about the world'] : ['With its own changes', 'Without them'])[k]; });
    dots.forEach((b, k) => { b.classList.toggle('past', k < at); k === at ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    for (const p in groups) groups[p].classList.toggle('on', p === st.phase);
    paint(); move(); label();
  }
  cmp.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stop(); without = b.dataset.v === '1'; paint(); move(); });

  // Play: starts by itself when the figure comes into view, and stops the moment the reader takes over
  let auto = !reduce, away = false;
  function halt() { clearTimeout(timer); timer = null; play.classList.remove('on'); $('.run-text').setAttribute('aria-live', 'polite'); label(); }
  function stop() { auto = false; away = false; halt(); }
  function label() { play.lastChild.textContent = timer ? 'Pause' : at >= steps.length - 1 ? 'Play again' : at ? 'Continue' : 'Play the run'; }
  function next() {
    const st = steps[at], wait = 1500 + 7 * plain(st.say).length + (st.quote ? 1200 : 0);
    timer = setTimeout(() => { if (st.compare && !without) { without = true; paint(); move(); timer = setTimeout(go, 2000); } else go(); }, wait);
  }
  function go() { if (at >= steps.length - 1) return stop(); show(at + 1); next(); label(); }
  function begin() { if (at >= steps.length - 1) show(0); play.classList.add('on'); $('.run-text').setAttribute('aria-live', 'off'); next(); label(); }
  play.addEventListener('click', () => { if (timer) return stop(); auto = false; begin(); });
  $('.run-text').addEventListener('click', () => { if (timer) stop(); });
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting; if (seen) wake();
    const full = e.intersectionRatio >= .55 || e.intersectionRect.height >= .62 * innerHeight;
    if (full && !timer && (auto || away)) { auto = away = false; begin(); }
    else if (e.intersectionRatio < .2 && timer) { halt(); away = true; }
  }, {threshold: Array.from({length: 21}, (v, n) => n / 20)}).observe(runFig);
  runFig.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { stop(); show(at + (e.key === 'ArrowRight' ? 1 : -1)); e.preventDefault(); } });
  show(0); new ResizeObserver(size).observe(cv); size();
}

/* Same words, two pasts. Recorded next-token results at block 30 (prefix.jsonl, 3_1_rewrite_rehearsal). */
const rattle = $('#rattle');
if (rattle) {
  const RESULT = {'0': {none: 'm', past: 'c', last: 'c', both: 'c'}, '1': {none: 'c', past: 'c', last: 'c', both: 'm'}};
  const WORD = {m: ['metronome.', 'metronome'], c: ['cymbal crash or a small percussion instrument being struck.', 'cymbal']};
  let h = '0'; const swap = {past: false, last: false};
  const hb = [...rattle.querySelectorAll('[data-h]')], xb = [...rattle.querySelectorAll('[data-x]')];
  function draw() {
    const key = swap.past && swap.last ? 'both' : swap.past ? 'past' : swap.last ? 'last' : 'none';
    const out = RESULT[h][key], own = RESULT[h].none;
    hb.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.h === h)));
    xb.forEach(b => b.setAttribute('aria-pressed', String(swap[b.dataset.x])));
    const line = rattle.querySelector('.rt-line'); line.classList.toggle('from-a', h === '1');
    $('#rt-past').classList.toggle('swapped', swap.past); $('#rt-last').classList.toggle('swapped', swap.last);
    const next = $('#rt-next'); next.textContent = WORD[out][0]; next.className = 'rt-next ' + WORD[out][1];
    const name = h === '0' ? 'A' : 'B', other = h === '0' ? 'B' : 'A';
    let msg;
    if (key === 'none') msg = 'History ' + name + ' continues with its own activity: “' + WORD[own][1] + '”.';
    else if (out === own) msg = 'With ' + (key === 'both' ? 'both parts' : key === 'past' ? 'the earlier positions' : 'the last position') + ' taken from history ' + other + ', the next word stays “' + WORD[own][1] + '”.';
    else msg = 'With ' + (key === 'both' ? 'both parts' : key === 'past' ? 'only the earlier positions' : 'only the last position') + ' taken from history ' + other + ', the next word becomes “' + WORD[out][1] + '”.';
    $('#rt-status').textContent = msg;
  }
  hb.forEach(b => b.addEventListener('click', () => { h = b.dataset.h; swap.past = swap.last = false; draw(); }));
  xb.forEach(b => b.addEventListener('click', () => { swap[b.dataset.x] = !swap[b.dataset.x]; draw(); }));
  draw();
}
/* The attached observer: exchange of self-forecasts (values from the published figure 02). */
const ex = $('#exchange');
if (ex && window.EXCHANGE) {
  const D = window.EXCHANGE, svg = $('#ex-chart'), NS = 'http://www.w3.org/2000/svg';
  const W = 640, H = 290, L = 46, R = 12, T = 14, B = 34;
  const x = v => L + (W - L - R) * v / 3000, y = v => T + (H - T - B) * (0.4 - v) / 1.0;
  const el = (n, a, txt) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; svg.append(e); return e; };
  el('rect', {x: x(1000), y: T, width: x(2000) - x(1000), height: H - T - B, fill: '#a7451b', 'fill-opacity': .09});
  el('text', {x: x(1500), y: T + 14, 'text-anchor': 'middle', 'font-size': 11, fill: '#8a3b1a'}, 'pictures exchanged here');
  for (const v of [-0.6, -0.4, -0.2, 0, 0.2, 0.4]) { el('line', {x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: v === 0 ? '#aab0a6' : '#dfe2da'}); el('text', {x: L - 6, y: y(v) + 4, 'text-anchor': 'end', 'font-size': 10.5, fill: '#6b7166'}, v.toFixed(1)); }
  for (const v of [0, 1000, 2000, 3000]) el('text', {x: x(v), y: H - 12, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#6b7166'}, v ? v.toLocaleString('en') : '0');
  el('text', {x: (L + W - R) / 2, y: H - 0, 'text-anchor': 'middle', 'font-size': 11, fill: '#4b5148'}, 'readings through the shared text');
  el('text', {x: 12, y: T + 4, 'font-size': 11, fill: '#4b5148'}, 'more alike ↑');
  const base = el('path', {d: 'M' + D.unchanged.map(([a, b]) => x(a).toFixed(1) + ' ' + y(b).toFixed(1)).join('L'), fill: 'none', stroke: '#355a79', 'stroke-width': 2.2, opacity: .9});
  const COL = {exchanged: '#a7451b', random: '#8b8299'};
  const alt = el('path', {d: '', fill: 'none', 'stroke-width': 2.6});
  const MSG = {unchanged: 'Each copy uses its own forecast. Their selections stay quite different.',
    exchanged: 'With each other’s forecasts the two copies start selecting alike; after the pictures go back, they drift apart again.',
    random: 'A random change of the same size does not bring them together.'};
  function draw(k) {
    ex.querySelectorAll('[data-x]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.x === k)));
    $('#ex-status').textContent = MSG[k];
    if (k === 'unchanged') { alt.setAttribute('d', ''); base.setAttribute('opacity', .9); return; }
    base.setAttribute('opacity', .45);
    const pts = D[k].filter(([a]) => a >= 950);
    alt.setAttribute('d', 'M' + pts.map(([a, b]) => x(a).toFixed(1) + ' ' + y(b).toFixed(1)).join('L'));
    alt.setAttribute('stroke', COL[k]);
    const len = alt.getTotalLength(); alt.style.transition = 'none'; alt.style.strokeDasharray = len; alt.style.strokeDashoffset = reduce ? 0 : len;
    requestAnimationFrame(() => { alt.style.transition = 'stroke-dashoffset 1.6s ease'; alt.style.strokeDashoffset = 0; });
  }
  ex.querySelectorAll('[data-x]').forEach(b => b.addEventListener('click', () => draw(b.dataset.x)));
  draw('unchanged');
}

/* The observer's architecture, inside note 03 (from the external-observer study page). */
const ARCH_INFO = {
  host: ['Qwen activity', 'In recorded mode, saved layer-24 activity cannot be changed by the observer. In live mode the observer receives its own acted-on row after layer 24. Four copies share neural weights; their maintained states and histories can differ.'],
  selection: ['Selection over sixteen observations', 'Keys decide which positions attract attention; values supply selected content. A query combines fixed bias, stance, learned habit and the attention forecast. The forecast predicts selected-minus-average key content, not the truth or source of a proposition.'],
  picture: ['The compact picture', 'Selected values are compressed into 32 numbers. In the inspected runs this mostly follows a shared genre contrast. A 32-number array is not evidence of 32 distinct concepts or an experienced image.'],
  stance: ['The maintained stance', 'An eight-number orientation is rotated by movement of the decoded picture direction. It contributes to later queries.'],
  learning: ['Habit and attention forecast', 'Habit associates stance with actual selection contrast. The forecast predicts that contrast from a 16-number context projection. Both learn related signals and can preserve overlapping information.'],
  writer: ['A wide native content contrast', 'The live writer returns developed selection minus a fixed-bias selection over native activity before layer 16. Qwen processes the action before the return is read after layer 24.']
};
function drawArch(box, mode) {
  const nodes = [['host', 20, 35, mode === 'live' ? 'Running Qwen' : 'Saved Qwen activity'], ['selection', 235, 35, 'Select recent content'], ['picture', 450, 35, 'Compact picture'], ['stance', 450, 195, 'Maintained stance'], ['learning', 235, 195, 'Habit + forecast']];
  if (mode === 'live') nodes.push(['writer', 20, 195, 'Wide content writer']);
  let s = '<svg viewBox="0 0 660 310" class="arch-svg" role="group" aria-label="Blocks of the observer; select one to read about it"><defs><marker id="archArrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#557c80"/></marker></defs>';
  const arrow = (d, label, lx, ly) => { s += '<path d="' + d + '" fill="none" stroke="#557c80" stroke-width="1.7" marker-end="url(#archArrow)"/>'; if (label) s += '<text x="' + lx + '" y="' + ly + '" font-size="12" fill="#435f64">' + label + '</text>'; };
  arrow('M190 70 H232'); arrow('M405 70 H447'); arrow('M535 105 V192', 'turn', 545, 155); arrow('M450 230 H407', 'query', 415, 217); arrow('M320 195 V108', 'guide selection', 282, 155);
  if (mode === 'live') { arrow('M235 82 C205 82 205 225 190 225', 'content', 142, 151); arrow('M100 195 V108', 'next return', 20, 151); }
  else arrow('M405 92 C430 115 430 170 388 195', 'learn', 413, 134);
  for (const [id, nx, ny, label] of nodes) s += '<g tabindex="0" role="button" class="arch-node" data-module="' + id + '"><rect x="' + nx + '" y="' + ny + '" width="170" height="70" rx="9"/><text x="' + (nx + 85) + '" y="' + (ny + 40) + '" text-anchor="middle" font-size="13">' + label + '</text></g>';
  s += '</svg>';
  box.querySelector('.arch-diagram').innerHTML = s;
  const show = id => { const a = ARCH_INFO[id]; box.querySelector('.arch-detail').innerHTML = '<b>' + a[0] + '.</b> ' + a[1]; box.querySelectorAll('.arch-node').forEach(n => n.classList.toggle('on', n.dataset.module === id)); };
  box.querySelectorAll('.arch-node').forEach(n => { n.onclick = () => show(n.dataset.module); n.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(n.dataset.module); } }; });
  box.querySelectorAll('[data-arch]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.arch === mode)); b.onclick = () => drawArch(box, b.dataset.arch); });
  show('selection');
}
window.addEventListener('note-rendered', e => { const box = e.detail.querySelector('.arch'); if (box) drawArch(box, 'recorded'); });

})();

/* "One line that splits": the same reader in several copies, before and after the same lesson. Measured values, one thin line per reader. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const COL = {contrary: '#006957', steady: '#355a79', trained: '#3a3f3a', open: '#a7451b'};
  const ORDER = ['open', 'steady', 'trained', 'contrary'];
  const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  const ease = t => 1 - Math.pow(1 - t, 3);
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

  const MODES = {
    one: {
      dom: [-2.6, 5.3], guides: [[-1, 'its opposite'], [0, 'gone'], [1, 'as before'], [2, 'twice'], [3, 'three times']],
      copies: ['open', 'steady', 'trained', 'contrary'], button: 'Teach all four the same false lesson',
      name: {contrary: 'contrary copy', steady: 'steady copy', trained: 'the reader as trained', open: 'open copy'},
      says: {contrary: 'three times as strong', steady: 'unchanged', trained: 'nearly unchanged', open: 'turned into its opposite'},
      lesson: ['the same false lesson:', 'that it leans the opposite way'],
      before: 'Before the lesson all four copies give the same answers. In 5,632 answers they differ only by rounding.',
      after: 'After the lesson all four say the same false thing about themselves, but they no longer read scenes the same way.'
    },
    six: {
      dom: [-1.7, 13.3], guides: [[0, 'gone'], [1, 'as before'], [5, 'five times'], [10, 'ten times']],
      copies: ['open', 'trained', 'contrary'], button: 'Tell all three the truth for six evenings',
      name: {contrary: 'contrary copy', trained: 'the reader as trained', open: 'open copy'},
      says: {contrary: 'mostly gone', trained: 'nearly twice as strong', open: 'five times as strong'},
      lesson: ['the truth about itself,', 'evening after evening'],
      before: 'Before the first evening all three copies give the same answers. The first true lesson is the same for all of them.',
      after: 'After six evenings of learning only the truth, the old way is five times as strong in one copy and mostly gone in another.'
    }
  };

  window.initTwins = function (root, data) {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let mode = 'one', t = 1, raf = 0, played = false;
    root.innerHTML = '<div class="tw-bar"><div class="tw-modes" role="group" aria-label="Which lesson"><button type="button" data-m="one" aria-pressed="true">One false lesson</button><button type="button" data-m="six" aria-pressed="false">Six evenings of truth</button></div></div>'
      + '<div class="tw-stage"></div>'
      + '<div class="tw-controls"><button type="button" class="tw-play"></button></div>'
      + '<p class="tw-status" aria-live="polite"></p>';
    const stage = root.querySelector('.tw-stage'), play = root.querySelector('.tw-play'), status = root.querySelector('.tw-status');

    function series(copy) {                                   // sixteen readers, values over the lesson(s): [start, ..., end]
      return mode === 'one' ? data.one[copy].map(v => [1, v]) : data.six[copy];
    }
    function draw() {
      const M = MODES[mode], small = root.clientWidth < 560, W = small ? 360 : 900, H = small ? 430 : 470;
      const x0 = small ? 8 : 104, x1 = small ? 96 : 330, x2 = small ? 226 : 640, top = small ? 58 : 56, bot = H - (small ? 26 : 30);
      const y = v => bot - (v - M.dom[0]) / (M.dom[1] - M.dom[0]) * (bot - top);
      stage.textContent = '';
      const svg = el('svg', {viewBox: `0 0 ${W} ${H}`, role: 'img', class: small ? 'tw small' : 'tw'}, stage);
      const title = el('title', {}, svg);
      title.textContent = mode === 'one'
        ? 'One line that splits. After the same false lesson about itself the reader’s own way is three times as strong in the contrary copy, nearly unchanged in the steady copy and the reader as trained, and turned into its opposite in the open copy.'
        : 'One line that splits. After six evenings of nothing but the truth the reader’s own way is about five times as strong in the open copy, nearly twice as strong in the reader as trained, and mostly gone in the contrary copy.';
      for (const [v, name] of M.guides) {
        el('line', {x1: small ? (v === 2 ? x1 : x0) : x0 - 8, x2: x2, y1: y(v), y2: y(v), class: v === 1 ? 'g one' : 'g'}, svg);
        const g = el('text', {x: small ? x0 : x0 - 16, y: y(v) + (small ? -4 : 4), class: 'gl', 'text-anchor': small ? 'start' : 'end'}, svg);
        g.textContent = name;
        if (small && (v === 1 || (v === 2 && mode === 'one'))) g.remove();     // room for the line that is there
      }
      const ax = el('text', {x: small ? x0 : x0 - 16, y: small ? bot + 2 : top - 17, class: 'gl ax', 'text-anchor': small ? 'start' : 'end'}, svg);
      (small ? ['height: how strong', 'its own way is'] : ['how strong its', 'own way is']).forEach((s, i) => { const q = el('tspan', {x: ax.getAttribute('x'), dy: i ? 14 : 0}, ax); q.textContent = s; });
      // the lesson
      el('line', {x1: x1, x2: x1, y1: top - 8, y2: bot, class: 'les'}, svg);
      M.lesson.forEach((s, i) => { const q = el('text', {x: small ? x1 - 60 : x1, y: top - (small ? 34 : 34) + i * (small ? 15 : 17), class: 'lt' + (i ? ' q' : ''), 'text-anchor': small ? 'start' : 'middle'}, svg); q.textContent = s; });
      const n = series(M.copies[0])[0].length - 1;
      if (mode === 'six') for (let e = 1; e <= n; e++) {
        const x = x1 + (x2 - x1) * e / n;
        el('line', {x1: x, x2: x, y1: bot, y2: bot + 5, class: 'tick'}, svg);
        const q = el('text', {x: x, y: bot + 19, class: 'gl', 'text-anchor': 'middle'}, svg);
        q.textContent = (e === 1 && !small ? 'evening ' : '') + e;
      }
      // a point along a series at progress p in 0..1
      const at = (s, p) => {
        const f = p * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
        const w = n === 1 ? u * u * (3 - 2 * u) : u;
        return s[i] + (s[i + 1] - s[i]) * w;
      };
      const line = (s, p) => {
        let d = `M${x0} ${y(1)}H${x1}`;
        const K = 60, m = Math.round(K * p);
        for (let k = 1; k <= m; k++) { const q = k / K; d += `L${(x1 + (x2 - x1) * q).toFixed(1)} ${y(at(s, q)).toFixed(1)}`; }
        return d;
      };
      const ends = [];
      const p = ease(t);
      for (const c of M.copies) {
        const S = series(c), g = el('g', {stroke: COL[c], fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round'}, svg);
        S.forEach(s => { if (p > 0) el('path', {d: line(s, p), 'stroke-width': 1, 'stroke-opacity': .2}, g); });
        const mid = Array.from({length: n + 1}, (_, k) => median(S.map(s => s[k]))), bold = mid;
        el('path', {d: line(bold, p), 'stroke-width': small ? 3 : 3.4}, g);
        const v = p > 0 ? at(bold, p) : 1;
        if (p > 0) el('circle', {cx: x1 + (x2 - x1) * p, cy: y(v), r: small ? 4 : 4.6, fill: COL[c], stroke: 'none'}, g);
        ends.push({c, v, last: bold[n], y: y(v)});
      }
      // one dark line while they are the same
      el('path', {d: `M${x0} ${y(1)}H${x1}`, stroke: '#20231f', 'stroke-width': small ? 3.4 : 4, 'stroke-linecap': 'round', fill: 'none'}, svg);
      const same = el('text', {x: x0, y: y(1) + (small ? -38 : 26), class: 'same', 'text-anchor': 'start'}, svg);
      (small ? [M.copies.length === 4 ? 'four copies,' : 'three copies,', 'the same in', 'every answer'] : [(M.copies.length === 4 ? 'four' : 'three') + ' copies, the same in every answer']).forEach((s, i) => { const q = el('tspan', {x: same.getAttribute('x'), dy: i ? 14 : 0}, same); q.textContent = s; });
      if (p > .85) {
        ends.sort((a, b) => a.y - b.y);
        const gap = small ? 35 : 42;
        for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < gap) { const over = gap - (ends[i].y - ends[i - 1].y); ends[i].ly = (ends[i].ly || ends[i].y); ends[i].y = ends[i - 1].y + gap; if (i === 1 || ends[i - 1].fixed) {} if (over > gap / 2) { for (let j = 0; j < i; j++) ends[j].y -= over / 2; ends[i].y -= over / 2; } }
        const lab = el('g', {opacity: Math.min(1, (p - .85) / .12)}, svg);
        for (const e of ends) {
          const X = x2 + (small ? 12 : 22), yy = y(e.v);
          if (Math.abs(e.y - yy) > 5) el('path', {d: `M${x2 + 6} ${yy}L${X - 3} ${e.y - 3}`, stroke: COL[e.c], 'stroke-width': 1, 'stroke-opacity': .6, fill: 'none'}, lab);
          const a = el('text', {x: X, y: e.y - 1, class: 'nm', fill: COL[e.c]}, lab);
          a.textContent = small && e.c === 'trained' ? 'as trained' : M.name[e.c];
          const b = el('text', {x: X, y: e.y + (small ? 13 : 16), class: 'sy'}, lab);
          b.textContent = (small && {open: {one: 'its opposite'}, trained: {six: 'nearly twice'}}[e.c]?.[mode]) || M.says[e.c];
        }
      }
      play.textContent = t >= 1 ? 'Play it again' : t > 0 ? '…' : M.button;
      status.textContent = t >= 1 ? M.after : t > 0 ? '' : M.before;
    }
    function run() {
      cancelAnimationFrame(raf);
      if (still) { t = 1; draw(); return; }
      const D = mode === 'one' ? 1700 : 3000, s = performance.now();
      t = .0001; draw();
      const step = now => { t = Math.min(1, (now - s) / D); draw(); if (t < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    play.addEventListener('click', () => { if (t >= 1 && !still) { cancelAnimationFrame(raf); t = 0; draw(); setTimeout(run, 700); } else run(); });
    root.querySelectorAll('.tw-modes button').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.m; root.querySelectorAll('.tw-modes button').forEach(q => q.setAttribute('aria-pressed', String(q === b)));
      cancelAnimationFrame(raf); t = still ? 1 : 0; draw(); if (!still) setTimeout(run, 500);
    }));
    addEventListener('resize', draw);
    const q = new URLSearchParams(location.search);
    if (q.has('still')) { played = true; if (q.get('still') === 'six') { mode = 'six'; root.querySelectorAll('.tw-modes button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === 'six'))); } t = 1; draw(); return; }
    draw();
    if (!still && 'IntersectionObserver' in window) {
      t = 0; draw();
      const io = new IntersectionObserver(e => { if (e[0].isIntersecting && !played) { played = true; io.disconnect(); setTimeout(run, 900); } }, {threshold: .55});
      io.observe(stage);
    }
  };
})();

if (window.TWINS) document.querySelectorAll('[data-twins]').forEach(e => initTwins(e, window.TWINS));

/* "Tonight and tomorrow": two tables are squeezed and stretched against each other; their product stays, what a lesson makes of it does not. Computed live, small example. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', R = 7, C = 15, K = 3;
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  // two hidden directions: table 1 is 7 x 2, table 2 is 2 x 15 (numbers chosen by hand, rounded)
  const B = [[.9, .1], [.3, .8], [.7, .5], [.2, .9], [.8, .3], [.5, .7], [.6, .2]];
  const A = [[.9, .1, .6, .2, .8, .1, .5, .1, .3, .1, .6, .1, .2, .1, .4], [.1, .5, .1, .7, .1, .3, .2, .8, .1, .6, .1, .7, .3, .9, .1]];
  // the lesson: a wish for every window (how much brighter it should be), the same for every copy
  const rows = [.6, .5, .7, .6, .5, .6, .6], cols = A[0].map((a, j) => a - A[1][j]);
  const WISH = rows.map(r => cols.map(c => r * c));
  const SMALL = .25, GAIN = 1 / SMALL;                               // as in low-rank additions, the first table holds small numbers and the product is scaled up
  const mul = (b, a) => b.map(r => a[0].map((_, j) => r[0] * a[0][j] + r[1] * a[1][j]));
  function copy(s) { const c = Math.pow(K, s); return [B.map(r => [r[0] * c, r[1] / c]), [A[0].map(v => v / c), A[1].map(v => v * c)]]; }
  function lesson(b, a, rate) {                                     // one small step of ordinary gradient learning on both tables, the same rule and the same wish for every copy
    const step = rate * SMALL * SMALL, sb = b.map(r => r.map(v => v * SMALL));
    const nb = sb.map((r, i) => r.map((v, k) => v + step * GAIN * a[k].reduce((q, w, j) => q + w * WISH[i][j], 0)));
    const na = a.map((r, k) => r.map((v, j) => v + step * GAIN * sb.reduce((q, w, i) => q + w[k] * WISH[i][j], 0)));
    return [nb.map(r => r.map(v => v * GAIN)), na];
  }
  const light = v => {                                              // 0 dark, 1 bright window
    const t = Math.max(0, Math.min(1, v)), a = [44, 45, 42], b = [255, 212, 128];
    return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * Math.pow(t, .9))).join(',')})`;
  };
  window.initNights = function (root) {
    root.innerHTML = '<div class="ni-tables"></div><label class="ni-slide"><span>Drag: what is squeezed in one table is stretched in the other</span><input type="range" min="-100" max="100" step="1" value="0" aria-label="Squeeze one table and stretch the other"></label><div class="ni-cities"><div class="ni-city"><div class="ni-w"></div><p><b>Tonight</b> the two tables multiplied. This is all the model computes with, and it stays the same.</p></div><div class="ni-city"><div class="ni-w"></div><p><b>Tomorrow</b> after one and the same lesson. In one copy lights come on, in another they go out.</p></div></div>';
    const T = root.querySelector('.ni-tables'), I = root.querySelector('input'), W = root.querySelectorAll('.ni-w');
    function tables(b, a, s) {
      T.textContent = '';
      const c = Math.pow(K, s), u = 19, h = 21, w1 = u * c, w2 = u / c, H1 = u / c, H2 = u * c, cw = 22, gx = 74, x0 = 40, top = 16;
      const maxW = u * (K + 1 / K), W_ = x0 + maxW + gx + cw * C + 40, H = top + h * R + 34;
      const svg = el('svg', {viewBox: `0 0 ${W_} ${H}`, role: 'img', 'aria-label': 'Two tables of numbers. When one direction of the first table grows, the same direction of the second shrinks by as much.'}, T);
      const bx = x0 + (maxW - w1 - w2) / 2;
      B.forEach((r, i) => [[bx, w1, '#006957', r[0]], [bx + w1, w2, '#a7451b', r[1]]].forEach(([x, w, f, v]) => el('rect', {x: x + .6, y: top + i * h + .6, width: Math.max(.8, w - 1.2), height: h - 1.2, fill: f, 'fill-opacity': .12 + .75 * v}, svg)));
      const tx = el('text', {x: x0 + maxW + gx / 2, y: top + h * R / 2 + 8, 'text-anchor': 'middle', class: 'ni-x'}, svg); tx.textContent = '×';
      const ax = x0 + maxW + gx, ay = top + (h * R - H1 - H2) / 2;
      A[0].forEach((_, j) => [[ay, H1, '#006957', A[0][j]], [ay + H1, H2, '#a7451b', A[1][j]]].forEach(([y, g, f, v]) => el('rect', {x: ax + j * cw + .6, y: y + .6, width: cw - 1.2, height: Math.max(.8, g - 1.2), fill: f, 'fill-opacity': .12 + .75 * v}, svg)));
      [['first table', x0 + maxW / 2], ['second table', ax + cw * C / 2]].forEach(([s_, x]) => { const q = el('text', {x, y: top + h * R + 24, 'text-anchor': 'middle', class: 'ni-l'}, svg); q.textContent = s_; });
    }
    function city(box, M) {
      box.textContent = '';
      const u = 20, g = 5, p = 14, svg = el('svg', {viewBox: `0 0 ${C * (u + g) - g + 2 * p} ${R * (u + g) - g + 2 * p}`, 'aria-hidden': 'true'}, box);
      el('rect', {x: 0, y: 0, width: '100%', height: '100%', rx: 4, fill: '#161613'}, svg);
      M.forEach((r, i) => r.forEach((v, j) => el('rect', {x: p + j * (u + g), y: p + i * (u + g), width: u, height: u, rx: 1.5, fill: light(v)}, svg)));
    }
    let last = null;
    function draw() {
      const s = I.value / 100, [b, a] = copy(-s);                    // to the left the first direction of table 1 is wide, to the right the second
      tables(b, a, -s);
      const now = mul(b, a), next = mul(...lesson(b, a, .1));
      if (!last) city(W[0], mul(B, A));                              // drawn once: the product is the same for every position of the slider
      last = Math.max(...now.flatMap((r, i) => r.map((v, j) => Math.abs(v - mul(B, A)[i][j]))));
      root.dataset.difference = last.toExponential(1); root.dataset.mean = (next.flat().reduce((x, y) => x + Math.max(0, y), 0) / (R * C)).toFixed(3);
      city(W[1], next);
    }
    let raf = 0;
    const stop = () => cancelAnimationFrame(raf);
    I.addEventListener('input', draw); I.addEventListener('pointerdown', stop); I.addEventListener('keydown', stop);
    draw();
    const want = new URLSearchParams(location.search).get('squeeze');
    if (want !== null) { I.value = want; draw(); return; }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {   // show once what the slider does
      const io = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; io.disconnect(); const s0 = performance.now(), path = [[0, 0], [500, 0], [2100, -95], [2900, -95], [5400, 95]];
        const step = now => { const t = now - s0; let k = path.findIndex(q => q[0] >= t); if (k < 0) { I.value = 95; draw(); return; } k = Math.max(1, k); const [a, va] = path[k - 1], [b, vb] = path[k], u = (t - a) / (b - a); I.value = va + (vb - va) * u * u * (3 - 2 * u); draw(); raf = requestAnimationFrame(step); };
        raf = requestAnimationFrame(step); }, {threshold: .6});
      io.observe(root);
    }
  };
})();

document.querySelectorAll('[data-nights]').forEach(e => initNights(e));
