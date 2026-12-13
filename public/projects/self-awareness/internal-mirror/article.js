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

/* Step-through of the recorded run: one stable map of word meanings on the right.
   The path grows with the word Qwen works on at each step; when Qwen looks inside,
   the words the lens returned light up in the same map. */
const steps = window.STRANGERS || [];
const track = $('#st-track');
if (track && steps.length) {
  let at = 0, timer = null;
  const PHASES = {1: 'Seeding', 2: 'First contact', 4: 'Acting on the word', 5: 'Taking it in', 6: 'Pushing it away'};
  const STORY = {1: 'Qwen writes explorer into itself and links it to discovery. Reading the passage that follows, the lens finds a word Qwen never asked for: strangers.',
    2: 'The word reaches Qwen. It answers by writing curious into itself, and its writing turns toward what is not yet known.',
    4: 'Two sessions later Qwen takes the word up: it steers toward strangers, watches it and links it to discovery, then thinks better of the link.',
    5: 'It makes strangers its own self-description and writes in its notebook: “strangers, I found a new way to see the world.”',
    6: 'Then it steers just as strongly away from the word.'};
  const toolWords = {write_self: 'write_self', steer: 'steer', watch: 'watch', rewire: 'link', remove_unit: 'remove_link', note: 'note', look_inside: 'look_inside', ask_self_model: 'ask_self_model'};
  // The word each step works on: what it writes into itself, steers, watches or links from;
  // a passage counts as working on the word it filled with.
  const PROSE = {'1,7': 'discovery', '2,5': 'curious'};
  const focusOf = st => {
    const c = st.call;
    if (c) { const a = c.args || {}; return a.words || a.concept || a.concepts || a.trigger || null; }
    return PROSE[st.s + ',' + st.r] || null;
  };
  const focus = []; let last = null;
  steps.forEach((st, i) => { const f = focusOf(st); if (f) last = f; focus[i] = last; });
  const dots = [];
  for (const s of [1, 2, 4, 5, 6]) {
    const row = document.createElement('div'); row.className = 'st-row';
    const lab = document.createElement('span'); lab.textContent = 'Session ' + s;
    const box = document.createElement('div'); box.className = 'st-dots';
    steps.forEach((st, i) => {
      if (st.s !== s) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'st-dot';
      if (st.lens.length) b.classList.add('look');
      if (st.short && /malformed/.test(st.tag || '')) b.classList.add('broken');
      if (/strangers/.test(JSON.stringify(st.call || '') + (st.quote || ''))) b.classList.add('word');
      b.setAttribute('aria-label', 'Session ' + st.s + ', reply ' + st.r + ': ' + st.title);
      b.title = 'Reply ' + st.r + ': ' + st.title;
      b.addEventListener('click', () => { stop(); show(i); });
      box.append(b); dots[i] = b;
    });
    const ph = document.createElement('em'); ph.className = 'st-phase'; ph.textContent = PHASES[s];
    row.append(lab, box, ph); track.append(row);
  }

  // The map
  const M = window.SEMMAP, cv = $('#st-canvas');
  const LABEL = new Set(['stranger', 'unknown', 'unfamiliar', 'foreign', 'grief', 'friend', 'visitors', 'mystery', 'journey', 'questions', 'known']);
  const PAL = ['#8a948b', '#b9a27c', '#a89bbb', '#b78f84', '#8aa3b8', '#aaa98a', '#c09a9a', '#86a99c', '#9c9c9c'];
  let yaw = .6, pitch = .35, drag = null, cur = null;
  function mapDraw() {
    if (!M || !cv) return;
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (!w) return; cv.width = w * d; cv.height = h * d;
    const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), R = Math.min(w, h) * .44;
    const proj = ([x, y, z]) => { const x1 = x * cy - z * sy, z1 = x * sy + z * cy; const y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp; const k = 2.6 / (2.6 + z2); return [w / 2 + x1 * R * k, h / 2 + y1 * R * k, z2]; };
    const pos = Object.fromEntries(M.words.map((wd, i) => [wd, proj(M.xyz[i])]));
    const i0 = cur == null ? 0 : cur;
    const path = []; for (let k = 0; k <= i0; k++) if (focus[k] && path[path.length - 1] !== focus[k]) path.push(focus[k]);
    const lit = new Set((steps[i0].lens || []).map(([wd]) => wd));
    if (path.length > 1) { g.beginPath(); path.forEach((wd, k) => { const [x, y] = pos[wd]; k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.strokeStyle = '#006957'; g.lineWidth = 2; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]); }
    const order = M.words.map((wd, i) => [wd, pos[wd], M.cluster[i]]).sort((a, b) => b[1][2] - a[1][2]);
    for (const [wd, [x, y, z], c] of order) {
      const onPath = path.includes(wd), isFocus = wd === focus[i0], isLit = lit.has(wd);
      g.globalAlpha = onPath || isLit ? 1 : .35 + .4 * (1 - (z + 1) / 2);
      if (isLit) { g.beginPath(); g.arc(x, y, wd === 'strangers' ? 11 : 7.5, 0, 2 * Math.PI); g.fillStyle = wd === 'strangers' ? 'rgba(167,69,27,.22)' : 'rgba(53,90,121,.18)'; g.fill(); }
      g.beginPath(); g.arc(x, y, isFocus ? 6.5 : onPath ? 4.5 : isLit ? 4 : 2.8, 0, 2 * Math.PI);
      g.fillStyle = wd === 'strangers' && (onPath || isLit) ? '#a7451b' : onPath ? '#006957' : isLit ? '#355a79' : PAL[c % PAL.length]; g.fill();
      if (onPath || isLit || LABEL.has(wd)) {
        g.font = (onPath || isLit ? '600 11.5px ' : '400 10px ') + 'Segoe UI, Arial, sans-serif';
        g.fillStyle = wd === 'strangers' && (onPath || isLit) ? '#7b2f12' : onPath ? '#0d4f41' : isLit ? '#2f4f6a' : '#6a7066';
        const right = x > w - 74; g.textAlign = right ? 'right' : 'left'; g.fillText(wd, right ? x - 7 : x + 7, y + 4); g.textAlign = 'left';
      }
      g.globalAlpha = 1;
    }
  }
  if (cv) {
    cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, yaw, pitch]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!drag) return; yaw = drag[2] + (e.clientX - drag[0]) * .01; pitch = Math.max(-1.2, Math.min(1.2, drag[3] + (e.clientY - drag[1]) * .01)); mapDraw(); });
    cv.addEventListener('pointerup', () => { drag = null; });
    new ResizeObserver(mapDraw).observe(cv);
    if (!reduce) { let t0 = 0; const spin = t => { if (!drag && t - t0 > 40) { yaw += .003; mapDraw(); t0 = t; } requestAnimationFrame(spin); }; requestAnimationFrame(spin); }
  }

  const fmtCall = c => c ? (toolWords[c.tool] || c.tool) + '(' + Object.entries(c.args || {}).map(([k, v]) => k + '=' + (typeof v === 'string' ? '"' + v + '"' : v)).join(', ') + ')' : '';
  function show(i) {
    at = Math.max(0, Math.min(steps.length - 1, i)); cur = at;
    const st = steps[at];
    dots.forEach((d, k) => d && (k === at ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current')));
    $('#st-when').textContent = 'Session ' + st.s + ' · reply ' + st.r + (st.state.under ? ' · written while steered: ' + st.state.under : '');
    $('#st-move-title').textContent = st.title;
    const call = $('#st-call'); call.textContent = fmtCall(st.call); call.hidden = !st.call;
    const q = $('#st-quote'); q.hidden = !st.quote; q.textContent = st.quote ? '“' + st.quote + '”' : '';
    const tx = $('#st-text'); const raw = st.short || st.text || st.broken || st.result || '';
    tx.hidden = !raw; tx.textContent = raw;
    if (st.tag) { const tg = document.createElement('span'); tg.className = 'st-tag'; tg.textContent = st.tag; tx.append(tg); }
    $('#st-caption').textContent = st.caption || '';
    const words = $('#st-words'), flag = $('#st-flag');
    words.innerHTML = '';
    if (st.lens.length) {
      $('#st-lens-label').textContent = 'Qwen looks inside: the lens returns eight words, lit up in the map';
      for (const [wd, v] of st.lens) { const li = document.createElement('li'); if (wd === 'strangers') li.className = 'hit'; li.textContent = wd + ' ' + v.toFixed(0); words.append(li); }
      const src = st.source ? 'Read from its passage in session ' + st.source[0] + ', reply ' + st.source[1] + '.' : '';
      flag.textContent = (st.delivered ? '' : 'Saved, but the session ended before Qwen received it. ') + src;
    } else { $('#st-lens-label').textContent = 'The words Qwen has worked with so far'; flag.textContent = ''; }
    const S = st.state, dl = $('#st-state'); dl.innerHTML = '';
    const cell = (k, v, hit) => { const dv = document.createElement('div'), t = document.createElement('dt'), dd = document.createElement('dd'); t.textContent = k; dd.textContent = v || '–'; if (hit) dd.className = 'hit'; dv.append(t, dd); dl.append(dv); };
    cell('Written into itself', S.self.join(', '), S.self.includes('strangers'));
    cell('Watching', S.watch.join(', '), S.watch.includes('strangers'));
    cell('Links', S.links.join('; '), S.links.some(l => l.startsWith('strangers')));
    cell('Next reply steered', S.steer, (S.steer || '').startsWith('strangers'));
    $('#st-story-label').textContent = 'The story so far · ' + PHASES[st.s];
    $('#st-story').innerHTML = STORY[st.s].replace(/“strangers, I found a new way to see the world\.”/, '<span class="st-icon">$&</span>');
    mapDraw();
  }
  const play = $('#st-play');
  function stop() { if (timer) { clearInterval(timer); timer = null; play.textContent = '▶ Replay the run'; } }
  play.addEventListener('click', () => {
    if (timer) return stop();
    if (at >= steps.length - 1) show(0);
    play.textContent = '❚❚ Pause';
    timer = setInterval(() => { if (at >= steps.length - 1) return stop(); show(at + 1); }, 2300);
  });
  $('#session').addEventListener('keydown', e => { if (e.key === 'ArrowRight') { stop(); show(at + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { stop(); show(at - 1); e.preventDefault(); } });
  show(0);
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
