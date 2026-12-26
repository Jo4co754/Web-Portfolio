(() => {
'use strict';
const d = document, r = d.documentElement, P = window.PORTFOLIO || {}, $ = s => d.querySelector(s);
const rm = matchMedia('(prefers-reduced-motion: reduce)');
const storyMQ = matchMedia('(min-width: 900px) and (min-height: 680px)');
const btn = $('#motion'), fig = $('.portrait') || d.body;
let motion = !rm.matches;

/* Correo y WhatsApp se arman en runtime para no exponer texto plano al rastreo. */
const c = P.contact || {};
if (c.user && c.host) {
  const m = c.user + '@' + c.host;
  d.querySelectorAll('[data-mail]').forEach(e => { e.href = 'mailto:' + m; if (e.dataset.mail === 'text') e.textContent = m; });
}
if (/^\d{8,15}$/.test(c.wa || '')) {
  const u = 'https://wa.me/' + c.wa + '?text=' + encodeURIComponent('Hola Joaquín, vi tu portfolio y quiero consultar.');
  d.querySelectorAll('[data-wa]').forEach(e => { e.href = u; e.rel = 'noopener noreferrer'; e.hidden = false; });
}
if (P.cv && /^(cv\/|https:\/\/)/.test(P.cv)) { const a = $('#cv'); if (a) { a.href = P.cv; a.hidden = false; } }

/* Formularios paso a paso (index) y formulario clásico (testimonio). */
if (/^\d{8,15}$/.test(c.wa || '')) d.querySelectorAll('form[data-form]').forEach(fm => {
  fm.hidden = false;
  if (fm.hasAttribute('data-stepper')) {
    const steps = [...fm.querySelectorAll('.form-step')];
    const progress = $('#pf-progress'), progressText = $('#pf-progress-text'), progressFill = $('#pf-progress-fill');
    const backBtn = $('#pf-back'), nextBtn = $('#pf-next'), submitBtn = $('#pf-submit');
    const feedback = $('#pf-feedback'), summary = $('#pf-summary');
    const out = $('#pf-resultado'), editarBtn = $('#pf-editar');
    const nombreEl = $('#pf-nombre'), rubroEl = $('#pf-rubro'), msgEl = $('#pf-msg'), okEl = $('#pf-ok');
    const last = steps.length - 1;
    let current = 0;

    const checkedPlan = () => { const ch = fm.querySelector('input[name="p"]:checked'); return ch ? ch.value : ''; };
    const rubroRequired = rubroEl && rubroEl.hasAttribute('required');
    const say = txt => { if (feedback) feedback.textContent = txt || ''; };

    const validateStep = i => {
      if (i === 0 && (!nombreEl || nombreEl.value.trim().length < 2)) return { msg: 'Escribí tu nombre para continuar.', field: nombreEl };
      if (i === 1 && !checkedPlan()) return { msg: 'Elegí una opción para continuar.', field: fm.querySelector('input[name="p"]') };
      if (i === 2 && rubroRequired && (!rubroEl || rubroEl.value.trim().length < 2)) return { msg: 'Indicá el nombre de tu negocio o proyecto.', field: rubroEl };
      if (i === 3 && (!msgEl || msgEl.value.trim().length < 10)) return { msg: 'Contame un poco más (al menos 10 caracteres).', field: msgEl };
      if (i === last && (!okEl || !okEl.checked)) return { msg: 'Debés aceptar la autorización para preparar el mensaje.', field: okEl };
      return null;
    };

    const fillSummary = () => {
      if (!summary) return;
      summary.textContent = '';
      const rows = [['Nombre', nombreEl.value.trim()], [last === 3 ? 'Plan' : 'Motivo / plan', checkedPlan()]];
      if (rubroEl && rubroEl.value.trim()) rows.push([rubroEl.dataset.l || 'Negocio', rubroEl.value.trim()]);
      if (last >= 4 && msgEl && msgEl.value.trim()) rows.push([msgEl.dataset.l || 'Consulta', msgEl.value.trim()]);
      rows.forEach(([k, v]) => {
        const li = d.createElement('li'), b = d.createElement('strong');
        b.textContent = k + ': ';
        li.append(b, d.createTextNode(v));
        summary.append(li);
      });
    };

    const showStep = (n, dir) => {
      steps.forEach((s, k) => {
        s.classList.toggle('is-active', k === n);
        s.classList.remove('enter-next', 'enter-prev');
        if (k === n && dir) { void s.offsetWidth; s.classList.add(dir > 0 ? 'enter-next' : 'enter-prev'); }
      });
      current = n;
      if (n === last) fillSummary();
      if (progressText) progressText.textContent = `Paso ${n + 1} de ${steps.length}`;
      if (progressFill) progressFill.style.width = `${((n + 1) / steps.length) * 100}%`;
      if (backBtn) backBtn.hidden = n === 0;
      if (nextBtn) nextBtn.hidden = n === last;
      if (submitBtn) submitBtn.hidden = n !== last;
      if (dir && steps[n]) {
        const f = steps[n].querySelector('input:checked, input:not([type="radio"]), textarea, input[type="radio"]');
        if (f) f.focus({ preventScroll: true });
      }
    };

    const goNext = () => {
      const problem = validateStep(current);
      if (problem) { say(problem.msg); if (problem.field) problem.field.focus(); return; }
      say('');
      if (current < last) showStep(current + 1, 1);
    };

    fm.classList.add('is-stepper');
    if (progress) progress.hidden = false;
    showStep(0, 0);

    if (nextBtn) nextBtn.addEventListener('click', goNext);
    if (backBtn) backBtn.addEventListener('click', () => { say(''); if (current > 0) showStep(current - 1, -1); });
    fm.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && current < last) { e.preventDefault(); goNext(); }
    });
    fm.addEventListener('click', e => {
      if (e.target.matches('input[type="radio"]') && e.detail > 0 && current === 1) setTimeout(goNext, 220);
    });
    fm.addEventListener('input', () => { if (feedback && feedback.textContent) say(''); });
    fm.addEventListener('change', () => { if (feedback && feedback.textContent) say(''); });

    fm.addEventListener('submit', e => {
      e.preventDefault();
      for (let i = 0; i <= last; i++) {
        const problem = validateStep(i);
        if (problem) { showStep(i, -1); say(problem.msg); if (problem.field) problem.field.focus(); return; }
      }
      say('');
      const f = new FormData(fm);
      if (f.get('web')) return;
      const lines = [fm.dataset.intro];
      lines.push('Nombre: ' + nombreEl.value.trim());
      lines.push((last === 3 ? 'Plan: ' : 'Motivo / plan: ') + checkedPlan());
      if (rubroEl && rubroEl.value.trim()) lines.push((rubroEl.dataset.l || 'Negocio') + ': ' + rubroEl.value.trim());
      lines.push((msgEl.dataset.l || 'Consulta') + ': ' + msgEl.value.trim());
      const msg = lines.join('\n'), url = 'https://wa.me/' + c.wa + '?text=' + encodeURIComponent(msg);
      if (out) {
        out.hidden = false;
        out.querySelector('textarea').value = msg;
        out.dataset.url = url;
        out.scrollIntoView({ block: 'nearest' });
        const openBtn = out.querySelector('[data-abrir]');
        if (openBtn) openBtn.focus();
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    });

    if (editarBtn) editarBtn.addEventListener('click', () => {
      if (out) out.hidden = true;
      showStep(0, -1);
      if (nombreEl) nombreEl.focus();
    });
    return;
  }

  fm.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(fm); if (f.get('web')) return;
    const t = [fm.dataset.intro]; fm.querySelectorAll('[data-l]').forEach(i => { const v = (i.dataset.k ? f.getAll(i.dataset.k).join(', ') : String(f.get(i.name) || '')).trim().slice(0, 300); if (v) t.push(i.dataset.l + ': ' + v); });
    const msg = t.join('\n'), url = 'https://wa.me/' + c.wa + '?text=' + encodeURIComponent(msg), out = fm.querySelector('.out');
    if (out) { out.hidden = false; out.querySelector('textarea').value = msg; out.dataset.url = url; out.scrollIntoView({ block: 'nearest' }); return; }
    window.open(url, '_blank', 'noopener,noreferrer');
  });
});

d.querySelectorAll('.out').forEach(o => {
  const ta = o.querySelector('textarea');
  o.querySelector('[data-abrir]').addEventListener('click', () => window.open(o.dataset.url, '_blank', 'noopener,noreferrer'));
  o.querySelector('[data-copiar]').addEventListener('click', async e => { try { await navigator.clipboard.writeText(ta.value); e.target.textContent = 'Copiado'; } catch (_) { ta.select(); } });
});

/* Webs, testimonios y labs: DOM seguro sin innerHTML y validación de URLs https. */
const el = (t, c, x) => { const e = d.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
const safe = u => typeof u === 'string' && /^https:\/\//.test(u);
const link = (t, h) => { const a = el('a', '', t); a.href = h; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
function fill(id, items, build) {
  const s = $('#' + id); if (!s || !Array.isArray(items) || !items.length) return;
  const ul = s.querySelector('ul'); items.forEach(i => ul.append(build(i)));
  s.hidden = false; const n = $('.dock a[href="#' + id + '"]'); if (n) n.hidden = false;
}
function item(title, sub, text, extra, links, img, alt) {
  const li = el('li'), a = el('div'), b = el('div'), t = el('p', 't', title);
  if (sub) t.append(el('span', '', sub));
  a.append(t);
  if (img && /^img\//.test(img)) { const i = el('img'); i.src = img; i.alt = alt || ''; i.loading = 'lazy'; a.prepend(i); }
  if (text) b.append(el('p', 'd', text));
  if (extra) b.append(el('p', 'd', extra));
  const l = el('p', 'links'); links.forEach(([n, h]) => safe(h) && l.append(link(n, h)));
  if (l.children.length) b.append(l);
  li.append(a, b); return li;
}
fill('webs', P.webs, w => item(w.nombre, [w.tipo, w.paquete].filter(Boolean).join(' · '), w.resumen, (w.stack || []).join(', '), [['Ver demo', w.demo], ['Código', w.repo]], w.imagen, w.alt));
fill('testimonios', P.testimonios, t => {
  const li = el('li');
  const bq = el('blockquote', '', '\u201c' + t.texto + '\u201d');
  const meta = el('div', 'rev-meta');
  meta.append(el('strong', '', t.nombre));
  const sub = [t.negocio, t.plan].filter(Boolean).join(' · ');
  if (sub) meta.append(el('span', '', sub));
  li.append(bq, meta);
  return li;
});
fill('labs', P.labs, x => item(x.titulo, [x.ruta, x.fecha].filter(Boolean).join(' · '), x.resumen, (x.herramientas || []).join(', '), [['Ver resumen', x.enlace]]));

/* Sección activa en el dock. */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  d.querySelectorAll('.dock a').forEach(a => a.removeAttribute('aria-current'));
  const a = $('.dock a[href="#' + e.target.id + '"]'); if (a) a.setAttribute('aria-current', 'true');
}), { rootMargin: '-45% 0px -50% 0px' });
d.querySelectorAll('main section[id]').forEach(s => io.observe(s));

/* Retrato holográfico en nube de puntos (img/retrato.pts): órbita 3D, parpadeo realista, respiración y barrido láser. */
const cv = $('#pts') || d.createElement('canvas'), ctx = cv.getContext('2d');
let FX, FY, FZ, FB, FBK = [], FN = 0;
let eyeL = { x: -0.177, y: -0.404, z: 0.06 }, eyeR = { x: 0.093, y: -0.41, z: 0.06 };
let phase = 0, ry = 0, rx = 0, gx = 0, gy = 0, run = false, seen = true, lastT = 0;
let blink = 0, blinkT = 0, nextBlink = 2.6, blinkDur = 0.17, doubleBlink = false, scanY = -1.1;

function size() {
  const k = Math.min(devicePixelRatio || 1, 2);
  cv.width = cv.clientWidth * k; cv.height = cv.clientHeight * k;
  ctx.setTransform(k, 0, 0, k, 0, 0);
}

function projectPoint(x, y, z, ca, sa, cb, sb, w, h, f) {
  const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
  const y1 = y * cb - z1 * sb, z2 = y * sb + z1 * cb;
  const s = 1 + z2 * .06;
  return [w / 2 + x1 * s * f, h / 2 + y1 * s * f, s];
}

function draw() {
  if (!FN) return;
  const w = cv.clientWidth, h = cv.clientHeight, f = h * .5;
  const st = innerWidth < 700 ? 2 : 1;
  const ca = Math.cos(ry), sa = Math.sin(ry), cb = Math.cos(rx), sb = Math.sin(rx);
  const breath = motion ? Math.sin(phase * 1.45) * 0.009 : 0;
  const blinking = blink > 0.015;
  ctx.clearRect(0, 0, w, h);

  /* Durante el parpadeo, cubre suavemente la apertura ocular en 3D para que la foto base no trasluzca ojos abiertos. */
  if (blinking) {
    [eyeL, eyeR].forEach(e => {
      const [px, py, ps] = projectPoint(e.x, e.y - 0.004, e.z + 0.01, ca, sa, cb, sb, w, h, f);
      const rxPx = 0.056 * ps * f, ryPx = (0.014 + 0.016 * blink) * ps * f;
      ctx.save();
      ctx.globalAlpha = Math.min(0.92, blink * 0.92);
      ctx.fillStyle = '#3b82b8';
      ctx.beginPath();
      ctx.ellipse(px, py, rxPx, ryPx, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  FBK.forEach(([a, b, col, sz]) => {
    ctx.fillStyle = col;
    for (let i = a; i < b; i += st) {
      let x = FX[i], y = FY[i], z = FZ[i];
      if (y > 0.14 && breath) {
        const k = Math.min(1, (y - 0.14) / 0.5);
        y -= breath * k;
        z += breath * 0.8 * k;
      }
      if (blinking && y > Math.min(eyeL.y, eyeR.y) - 0.055 && y < Math.max(eyeL.y, eyeR.y) + 0.045) {
        const dlx = (x - eyeL.x) / 0.068, drx = (x - eyeR.x) / 0.068;
        const eye = Math.abs(dlx) < 1 ? eyeL : (Math.abs(drx) < 1 ? eyeR : null);
        if (eye) {
          const dx = (x - eye.x) / 0.068, dy = y - eye.y;
          const arch = 1 - dx * dx;
          if (arch > 0 && dy > -0.044 * arch && dy < 0.022 * arch) {
            if (FB[i] < 72 && dy > -0.018) continue; /* oculta pupila al bajar el párpado */
            if (dy < 0.008) y += blink * 0.028 * arch;
          }
        }
      }
      const [px, py, s] = projectPoint(x, y, z, ca, sa, cb, sb, w, h, f);
      const onScan = motion && Math.abs(y - scanY) < 0.045;
      if (onScan) {
        ctx.fillStyle = 'rgba(218,242,255,.95)';
        ctx.fillRect(px, py, (sz + 0.35) * s, (sz + 0.35) * s);
        ctx.fillStyle = col;
      } else {
        ctx.fillRect(px, py, sz * s, sz * s);
      }
    }
  });

  /* Pliegue sutil de pestañas al cerrarse el párpado. */
  if (blink > 0.35) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.85, (blink - 0.35) * 1.3);
    ctx.strokeStyle = '#0c233d';
    ctx.lineWidth = Math.max(1.4, f * 0.006);
    ctx.lineCap = 'round';
    [eyeL, eyeR].forEach(e => {
      const [x0, y0] = projectPoint(e.x - 0.052, e.y + 0.004, e.z, ca, sa, cb, sb, w, h, f);
      const [xm, ym] = projectPoint(e.x, e.y + 0.013 * blink, e.z + 0.012, ca, sa, cb, sb, w, h, f);
      const [x1, y1] = projectPoint(e.x + 0.052, e.y + 0.004, e.z, ca, sa, cb, sb, w, h, f);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(xm, ym, x1, y1);
      ctx.stroke();
    });
    ctx.restore();
  }
}

function tick(now) {
  if (!FN) return;
  if (!motion) { ry = rx = blink = 0; fig.style.setProperty('--po', '1'); draw(); run = false; return; }
  const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
  lastT = now;
  phase = (phase + dt * 0.85) % (Math.PI * 2);
  scanY += dt * 0.42;
  if (scanY > 1.15) scanY = -1.15;

  /* Ciclo natural de parpadeo (con doble parpadeo ocasional). */
  nextBlink -= dt;
  if (nextBlink <= 0 && blinkT === 0) {
    blinkT = 0.001;
    doubleBlink = Math.random() < 0.22;
  }
  if (blinkT > 0) {
    blinkT += dt;
    const p = blinkT / blinkDur;
    if (p >= 1) {
      blink = 0;
      blinkT = 0;
      nextBlink = doubleBlink ? 0.16 : 3.2 + Math.random() * 2.8;
      doubleBlink = false;
    } else {
      blink = p < 0.38 ? p / 0.38 : (p < 0.52 ? 1 : 1 - (p - 0.52) / 0.48);
    }
  }

  const targetY = Math.sin(phase) * 0.21 + gx * 0.16;
  const targetX = Math.cos(phase * 2) * 0.05 + gy * 0.1;
  ry += (targetY - ry) * 0.08;
  rx += (targetX - rx) * 0.08;
  const basePo = Math.max(0.22, 1 - Math.hypot(ry, rx) / 0.28);
  fig.style.setProperty('--po', (basePo * (1 - blink * 0.85)).toFixed(2));
  draw();
  if (seen && motion) requestAnimationFrame(tick); else { run = false; lastT = 0; }
}

function kick() {
  if (!run && FN) { run = true; lastT = 0; requestAnimationFrame(tick); }
}

($('#pts') ? fetch('img/retrato.pts') : Promise.reject()).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(buf => {
  const N = new DataView(buf).getUint32(0, true);
  const U = new Uint16Array(buf, 4, N), V = new Uint16Array(buf, 4 + 2 * N, N), Z = new Uint8Array(buf, 4 + 4 * N, N), B = new Uint8Array(buf, 4 + 5 * N, N);
  let zMin = 255, zMax = 0;
  for (let i = 0; i < N; i++) {
    if (Z[i] > 18) { if (Z[i] < zMin) zMin = Z[i]; if (Z[i] > zMax) zMax = Z[i]; }
  }
  const zPivot = ((zMin + zMax) * 0.5 / 255) * 0.34;
  FX = new Float32Array(N); FY = new Float32Array(N); FZ = new Float32Array(N); FB = B;
  let lx = 0, ly = 0, lz = 0, lc = 0, rxSum = 0, rySum = 0, rzSum = 0, rc = 0;
  for (let i = 0; i < N; i++) {
    const u = U[i] / 65535, v = V[i] / 65535;
    const x = (u - 0.5) * 1.5;
    const y = (v - 0.5) * 2.0;
    const z = (Z[i] / 255) * 0.34 - zPivot;
    FX[i] = x; FY[i] = y; FZ[i] = z;
    if (B[i] < 60 && v >= 0.275 && v <= 0.325) {
      if (u >= 0.34 && u <= 0.43) { lx += x; ly += y; lz += z; lc++; }
      else if (u >= 0.51 && u <= 0.61) { rxSum += x; rySum += y; rzSum += z; rc++; }
    }
  }
  if (lc >= 5) eyeL = { x: lx / lc, y: ly / lc, z: lz / lc };
  if (rc >= 5) eyeR = { x: rxSum / rc, y: rySum / rc, z: rzSum / rc };
  FN = N;
  let s0 = 0;
  [[45,'rgba(80,130,205,.45)',.9],[95,'rgba(105,160,230,.62)',1.1],[145,'rgba(142,197,255,.82)',1.4],[195,'rgba(195,228,255,.94)',1.7],[256,'rgba(238,248,255,1)',2]].forEach(([t, col, sz]) => {
    let e = s0; while (e < N && B[e] < t) e++; FBK.push([s0, e, col, sz]); s0 = e;
  });
  r.classList.add('has-pts'); size(); draw(); kick();
}).catch(() => { /* sin servidor (file://) queda la foto normal */ });

addEventListener('pointermove', e => { if (!motion || e.pointerType === 'touch') return; gx = e.clientX / innerWidth - .5; gy = e.clientY / innerHeight - .5; }, { passive: true });
new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen && motion) kick(); }).observe(fig);
addEventListener('resize', () => { if (FN) { size(); draw(); } });

/* Scroll: secciones sticky en escritorio; resaltado progresivo en móvil. */
let raf = 0;
function onScroll() {
  raf = 0;
  if (!motion || !storyMQ.matches) return;
  d.querySelectorAll('.story').forEach(s => {
    const n = +s.dataset.n || 3, q = s.getBoundingClientRect();
    const denom = Math.max(1, q.height - innerHeight);
    const k = Math.floor(Math.min(.999, Math.max(0, -q.top / denom)) * n);
    if (s.dataset.step == k) return;
    s.dataset.step = k;
    s.querySelectorAll('[data-s]').forEach(e => {
      const j = +e.dataset.s;
      e.classList.toggle('off', j > k);
      e.classList.toggle('on', j === k);
    });
  });
}
addEventListener('scroll', () => { raf || (raf = requestAnimationFrame(onScroll)); }, { passive: true });

/* En móvil y pantallas chicas, cada paso o caption se ilumina al pasar por el centro de la pantalla. */
const mobileLitIO = new IntersectionObserver(es => {
  if (!motion || storyMQ.matches) return;
  es.forEach(e => e.target.classList.toggle('is-lit', e.isIntersecting));
}, { rootMargin: '-28% 0px -28% 0px', threshold: 0.1 });
d.querySelectorAll('.story .cap, .story .steps li').forEach(n => mobileLitIO.observe(n));

function clearStoryState() {
  d.querySelectorAll('.story').forEach(s => {
    delete s.dataset.step;
    s.querySelectorAll('[data-s]').forEach(e => e.classList.remove('off', 'on'));
  });
  d.querySelectorAll('.is-lit').forEach(e => e.classList.remove('is-lit'));
}

function setMotion(on) {
  motion = on; r.classList.toggle('anim', on); btn.setAttribute('aria-pressed', on);
  if (on && storyMQ.matches) onScroll(); else clearStoryState();
  if (on) kick(); else { ry = rx = blink = blinkT = 0; fig.style.setProperty('--po', '1'); draw(); }
}

btn.addEventListener('click', () => setMotion(!motion));
rm.addEventListener('change', e => setMotion(!e.matches));
storyMQ.addEventListener('change', () => { clearStoryState(); if (motion && storyMQ.matches) onScroll(); });

/* Apariciones progresivas en todos los tamaños de pantalla (incluye móviles). */
const ro = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px' });

d.querySelectorAll(
  '.panel > h2, .panel > p, .panel > .txt, .panel > .rows > li, .panel .faq details, .panel > details, .panel > .form, .panel > .links, ' +
  '.story h2, .story .note, .story .log, .story .br, .story .wire, .story .steps li, .story .cap'
).forEach((e, i) => {
  e.classList.add('rv');
  e.style.setProperty('--d', (i % 4) * 65 + 'ms');
  ro.observe(e);
});

d.querySelectorAll('.story').forEach(s => { s.style.setProperty('--n', s.dataset.n || 3); s.style.setProperty('--v', s.dataset.v || 65); });
setMotion(motion);
})();
