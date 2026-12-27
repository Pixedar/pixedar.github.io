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
