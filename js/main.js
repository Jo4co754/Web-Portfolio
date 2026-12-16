(() => {
'use strict';
const d = document, r = d.documentElement, P = window.PORTFOLIO || {}, $ = s => d.querySelector(s);
const rm = matchMedia('(prefers-reduced-motion: reduce)');
const btn = $('#motion'), story = $('#dos-mundos'), fig = $('.portrait') || d.body;
let motion = !rm.matches;

/* The email address is assembled here so it is not written out in the HTML. */
const c = P.contact || {};
if (c.user && c.host) {
  const m = c.user + '@' + c.host;
  d.querySelectorAll('[data-mail]').forEach(e => { e.href = 'mailto:' + m; if (e.dataset.mail === 'text') e.textContent = m; });
}
if (/^\d{8,15}$/.test(c.wa || '')) {
  const u = 'https://wa.me/' + c.wa + '?text=' + encodeURIComponent('Hola Joaquín, vi tu portfolio y quiero consultar por una web.');
  d.querySelectorAll('[data-wa]').forEach(e => { e.href = u; e.rel = 'noopener noreferrer'; e.hidden = false; });
}
if (P.cv && /^(cv\/|https:\/\/)/.test(P.cv)) { const a = $('#cv'); a.href = P.cv; a.hidden = false; }

/* Forms: they build a WhatsApp message; they do not store or send data to any server. */
if (/^\d{8,15}$/.test(c.wa || '')) d.querySelectorAll('form[data-form]').forEach(fm => {
  fm.hidden = false;
  fm.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(fm); if (f.get('web')) return; /* honeypot field */
    const t = [fm.dataset.intro]; fm.querySelectorAll('[data-l]').forEach(i => { const v = (i.dataset.k ? f.getAll(i.dataset.k).join(', ') : String(f.get(i.name) || '')).trim().slice(0, 300); if (v) t.push(i.dataset.l + ': ' + v); });
    const msg = t.join('\n'), url = 'https://wa.me/' + c.wa + '?text=' + encodeURIComponent(msg), out = fm.querySelector('.out');
    if (out) { out.hidden = false; out.querySelector('textarea').value = msg; out.dataset.url = url; out.scrollIntoView({ block: 'nearest' }); return; }
    window.open(url, '_blank', 'noopener');
  });
});

d.querySelectorAll('.out').forEach(o => { /* preview: it can be opened in WhatsApp or copied (if it is long, paste it into the chat) */
  const ta = o.querySelector('textarea');
  o.querySelector('[data-abrir]').addEventListener('click', () => window.open(o.dataset.url, '_blank', 'noopener'));
  o.querySelector('[data-copiar]').addEventListener('click', async e => { try { await navigator.clipboard.writeText(ta.value); e.target.textContent = 'Copiado'; } catch (_) { ta.select(); } });
});

/* Webs and labs: built with textContent (never innerHTML) and only with https links. */
const el = (t, c, x) => { const e = d.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
const safe = u => typeof u === 'string' && /^https:\/\//.test(u);
const link = (t, h) => { const a = el('a', '', t); a.href = h; a.rel = 'noopener noreferrer'; return a; };
function fill(id, items, build) {
  const s = $('#' + id); if (!s || !Array.isArray(items) || !items.length) return;
  const ul = s.querySelector('ul'); items.forEach(i => ul.append(build(i)));
  s.hidden = false; const n = $('.dock a[href="#' + id + '"]'); if (n) n.hidden = false;
}
function item(title, sub, text, extra, links, img, alt) {
  const li = el('li'), a = el('div'), b = el('div'), t = el('p', 't', title);
  if (sub) t.append(el('span', '', sub));
  a.append(t);
  if (img && /^img\//.test(img)) { const i = el('img'); i.src = img; i.alt = alt || ''; i.loading = 'lazy'; a.append(i); }
  if (text) b.append(el('p', 'd', text));
  if (extra) b.append(el('p', 'd', extra));
  const l = el('p', 'links'); links.forEach(([n, h]) => safe(h) && l.append(link(n, h)));
  if (l.children.length) b.append(l);
  li.append(a, b); return li;
}
fill('webs', P.webs, w => item(w.nombre, [w.tipo, w.paquete].filter(Boolean).join(' · '), w.resumen, (w.stack || []).join(', '), [['Ver demo', w.demo], ['Código', w.repo]], w.imagen, w.alt));
fill('testimonios', P.testimonios, t => item(t.nombre, t.negocio, '\u201c' + t.texto + '\u201d', '', []));
fill('labs', P.labs, x => item(x.titulo, [x.ruta, x.fecha].filter(Boolean).join(' · '), x.resumen, (x.herramientas || []).join(', '), [['Ver resumen', x.enlace]]));

/* Active section in the menu. */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  d.querySelectorAll('.dock a').forEach(a => a.removeAttribute('aria-current'));
  const a = $('.dock a[href="#' + e.target.id + '"]'); if (a) a.setAttribute('aria-current', 'true');
}), { rootMargin: '-45% 0px -50% 0px' });
d.querySelectorAll('main section[id]').forEach(s => io.observe(s));

/* Portrait as a depth point cloud (img/retrato.pts): it rotates with the mouse and with scrolling. */
const img = $('#foto'), cv = $('#pts') || d.createElement('canvas'), ctx = cv.getContext('2d');
let U, V, Z, B, N = 0, BK = [], ry = 0, rx = 0, gx = 0, gy = 0, run = false, seen = true;
function size() {
  const k = Math.min(devicePixelRatio || 1, 2);
  cv.width = cv.clientWidth * k; cv.height = cv.clientHeight * k; ctx.setTransform(k, 0, 0, k, 0, 0);
}
function draw() {
  if (!N) return;
  const w = cv.clientWidth, h = cv.clientHeight, f = h * .5, st = innerWidth < 700 ? 2 : 1;
  const ca = Math.cos(ry), sa = Math.sin(ry), cb = Math.cos(rx), sb = Math.sin(rx);
  ctx.clearRect(0, 0, w, h);
  BK.forEach(([a, b, col, sz]) => {
    ctx.fillStyle = col;
    for (let i = a; i < b; i += st) {
      const x = (U[i] / 65535 - .5) * 1.5, y = (V[i] / 65535 - .5) * 2, z = Z[i] / 255 * .6;
      const x1 = x * ca + z * sa, z1 = -x * sa + z * ca, y1 = y * cb - z1 * sb, z2 = y * sb + z1 * cb, s = 1 + z2 * .1;
      ctx.fillRect(w / 2 + x1 * s * f, h / 2 + y1 * s * f, sz * s, sz * s);
    }
  });
}
function tick() { /* the rotation eases toward the target with a lag, rather than sticking to the mouse */
  if (!N) return;
  if (!motion) { ry = rx = 0; draw(); run = false; return; }
  const ty = gx * .5 + Math.min(1, scrollY / innerHeight) * .25, tx = gy * .16;
  ry += (ty - ry) * .08; rx += (tx - rx) * .08; draw();
  fig.style.setProperty('--po', Math.max(0, 1 - Math.hypot(ry, rx) / .1).toFixed(2)); /* the photo fades out while rotating, leaving only the point cloud with relief */
  if (seen && (Math.abs(ty - ry) > .002 || Math.abs(tx - rx) > .002)) requestAnimationFrame(tick); else run = false;
}
function kick() { if (!run && N) { run = true; requestAnimationFrame(tick); } }
($('#pts') ? fetch('img/retrato.pts') : Promise.reject()).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(buf => {
  N = new DataView(buf).getUint32(0, true);
  U = new Uint16Array(buf, 4, N); V = new Uint16Array(buf, 4 + 2 * N, N); Z = new Uint8Array(buf, 4 + 4 * N, N); B = new Uint8Array(buf, 4 + 5 * N, N);
  let s0 = 0; [[45,'rgba(80,130,205,.45)',.9],[95,'rgba(105,160,230,.62)',1.1],[145,'rgba(142,197,255,.8)',1.4],[195,'rgba(195,228,255,.93)',1.7],[256,'rgba(238,248,255,1)',2]].forEach(([t, col, sz]) => { let e = s0; while (e < N && B[e] < t) e++; BK.push([s0, e, col, sz]); s0 = e; });
  r.classList.add('has-pts'); size(); draw(); kick();
}).catch(() => { /* without a server (file://), the regular photo stays */ });
addEventListener('pointermove', e => { if (!motion || e.pointerType === 'touch') return; gx = e.clientX / innerWidth - .5; gy = e.clientY / innerHeight - .5; kick(); }, { passive: true });
new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) kick(); }).observe(fig);
addEventListener('resize', () => { if (N) { size(); draw(); } });

/* Scroll: story progression and a slight shift of the portrait. */
let raf = 0;
function onScroll() {
  raf = 0; if (!motion) return;
  fig.style.setProperty('--sy', Math.min(scrollY, 600) * .08);
  d.querySelectorAll('.story').forEach(s => {
    const n = +s.dataset.n || 3, q = s.getBoundingClientRect(), k = Math.floor(Math.min(.999, Math.max(0, -q.top / (q.height - innerHeight))) * n);
    if (s.dataset.step == k) return; s.dataset.step = k;
    s.querySelectorAll('[data-s]').forEach(e => { const j = +e.dataset.s; e.classList.toggle('off', j > k); e.classList.toggle('on', j === k); });
  });
  d.querySelectorAll('.panel').forEach(p => { const q = p.getBoundingClientRect(), c = (q.top + q.height / 2) / innerHeight - .5; p.style.setProperty('--r', Math.max(-1, Math.min(1, c)) * -6 + 'deg'); });
  kick();
}
addEventListener('scroll', () => { raf || (raf = requestAnimationFrame(onScroll)); }, { passive: true });

function setMotion(on) {
  motion = on; r.classList.toggle('anim', on); btn.setAttribute('aria-pressed', on);
  if (on) onScroll(); else { d.querySelectorAll('.story').forEach(s => { delete s.dataset.step; s.querySelectorAll('[data-s]').forEach(e => e.classList.remove('off', 'on')); }); fig.style.setProperty('--sy', 0); ry = rx = 0; draw(); d.querySelectorAll('.panel').forEach(p => p.style.removeProperty('--r')); }
}
btn.addEventListener('click', () => setMotion(!motion));
rm.addEventListener('change', e => setMotion(!e.matches));
/* Reveal on scroll down (only with motion enabled). */
const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
d.querySelectorAll('.panel > h2, .panel > p, .panel > .rows > li, .panel .faq details, .panel > details, .panel > .form').forEach((e, i) => { e.classList.add('rv'); e.style.setProperty('--d', (i % 4) * 70 + 'ms'); ro.observe(e); });
d.querySelectorAll('.story').forEach(s => { s.style.setProperty('--n', s.dataset.n || 3); s.style.setProperty('--v', s.dataset.v || 70); });
setMotion(motion);
})();
