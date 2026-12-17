// WG GmbH & Co. KG – Website-Skripte (ohne externe Dienste, ohne Cookies)
document.documentElement.classList.remove('no-js');

// Betriebsferien-Hinweis: oben groß, beim Runterscrollen als schmale Leiste am oberen Rand
(() => {
  const n = document.querySelector('.notice'); if (!n) return;
  const d = n.querySelector('.n-date'), a = n.querySelector('a');
  const m = document.createElement('div');
  m.className = 'notice-mini'; m.setAttribute('aria-hidden', 'true');
  m.innerHTML = '<span><b>Betriebsferien</b> ' + (d ? d.textContent : '') + '</span><span class="nm-sep"> · </span>' +
    (a ? '<a tabindex="-1" href="' + a.getAttribute('href') + '">Notdienst-Infos ›</a>' : '');
  document.body.appendChild(m);
  const root = document.documentElement;
  let on = false;
  const check = () => {
    if (!n.isConnected) { m.remove(); root.classList.remove('nm-on'); removeEventListener('scroll', check); return; }
    const show = n.getBoundingClientRect().bottom < 0;
    if (show !== on) { on = show; root.classList.toggle('nm-on', on); }
  };
  addEventListener('scroll', check, { passive: true });
  n.querySelector('[data-close-notice]')?.addEventListener('click', () => setTimeout(check));
  check();
})();

// Bewegung beim Scrollen: weiches Einblenden, versetzte Kacheln, Bild-Parallaxe, Zoom im Startbild
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.querySelector('header.nav');

  if (!reduce) {
    root.classList.add('motion');
    // Kacheln, Karten und Schritte nacheinander einblenden
    document.querySelectorAll('.grid-2,.grid-3,.grid-4,.tiles,.steps,.quick,.stats').forEach(g => {
      g.classList.remove('reveal');
      [...g.children].forEach((c, k) => { c.classList.add('reveal'); c.style.setProperty('--d', (k % 4) * 0.1 + 's'); });
    });
    // Startbild: Texte nacheinander
    document.querySelectorAll('.hero .wrap > .reveal, .page-hero .wrap > .reveal').forEach((e, k) => e.style.setProperty('--d', k * 0.12 + 's'));
  }

  // Einblenden, sobald sichtbar; danach Klassen entfernen, damit Hover-Effekte wieder flott sind
  const els = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); }
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const t = e.target; t.classList.add('in'); io.unobserve(t);
      setTimeout(() => { t.classList.remove('reveal', 'in'); t.style.removeProperty('--d'); }, 1600);
    }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(el => io.observe(el));
  }

  // Parallaxe für Bilder + wachsendes Startbild
  const par = [];
  if (!reduce) {
    document.querySelectorAll('.split-media img, .page-hero .media img, .hero-media img, .tile.photo img').forEach(img => {
      if (!img.closest('.tile')) {
        const m = document.createElement('span'); m.className = 'pmask';
        img.parentNode.insertBefore(m, img); m.appendChild(img);
      }
      img.classList.add('par'); par.push(img);
    });
  }
  const grow = reduce ? [] : [...document.querySelectorAll('.hero-media, .page-hero .media')];
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = innerHeight;
    if (nav) nav.classList.toggle('scrolled', scrollY > 8);
    root.classList.toggle('is-scrolled', scrollY > 40);
    for (const img of par) {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100 || !r.height) continue;
      const p = (r.top + r.height / 2 - vh / 2) / (vh + r.height);   // −0,5 … 0,5
      img.style.translate = '0 ' + (p * -10).toFixed(2) + '%';
    }
    for (const g of grow) {
      const r = g.getBoundingClientRect();
      if (!r.height) continue;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)));  // 0 = gerade sichtbar, 1 = weit oben
      g.style.setProperty('--grow', (0.93 + 0.07 * p).toFixed(4));
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  window.__motionUpdate = onScroll;
  update();

  // Zahlen hochzählen (z. B. „25“ Mitarbeiter)
  if (!reduce && 'IntersectionObserver' in window) {
    const nums = [...document.querySelectorAll('.stats b')].filter(b => /^\d{1,3}$/.test(b.textContent.trim()));
    const co = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; co.unobserve(e.target);
      const b = e.target, end = +b.textContent, t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 1400); b.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      b.textContent = '0'; requestAnimationFrame(step);
    }), { threshold: .6 });
    nums.forEach(n => co.observe(n));
  }

  // Weiches Scrollen mit Mausrad/Trackpad (Lenis). Auf Touch-Geräten bleibt das normale Scrollen.
  if (!reduce && window.Lenis && matchMedia('(pointer: fine)').matches) {
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, anchors: { offset: -70 } });
    window.lenis = lenis;
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
})();

// Mobiles Menü
document.querySelectorAll('[data-menu-toggle]').forEach(b => b.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  b.setAttribute('aria-expanded', open);
}));
document.querySelectorAll('.mobile-menu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

// Hinweisleiste schließen
document.querySelectorAll('[data-close-notice]').forEach(b => b.addEventListener('click', () => b.closest('.notice').remove()));

// Formular-Versand über send.php (auf dem eigenen Server, kein fremder Dienst)
const PHONE = '06192 935443';
const LOADED = Date.now();
document.querySelectorAll('form[data-mailform], form#cfg').forEach(f => {
  // unsichtbares Feld als Spam-Falle + Zeitstempel
  f.insertAdjacentHTML('beforeend',
    '<div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
    '<input type="hidden" name="t" value="' + LOADED + '">');
});
const sendForm = async (form, extra) => {
  const fd = new FormData(form);
  Object.entries(extra || {}).forEach(([k, v]) => fd.append(k, v));
  try {
    const r = await fetch('send.php', { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok && j.ok, msg: j.msg };
  } catch (e) { return { ok: false }; }
};
const failMsg = m => (m || 'Die Nachricht konnte gerade nicht gesendet werden.') +
  ' Sie erreichen uns auch telefonisch unter ' + PHONE + ' oder per E-Mail an graeber-heizungsbau@t-online.de.';

// Heizungs-Anfrage (Assistent)
(() => {
  const form = document.getElementById('cfg');
  if (!form) return;
  const steps = [...form.querySelectorAll('.q')];
  const last = steps.length - 2;              // letzter Eingabeschritt (Kontaktdaten)
  const bar = form.querySelector('.progress i');
  const next = form.querySelector('[data-next]');
  const back = form.querySelector('[data-back]');
  const nav = form.querySelector('.q-nav');
  const err = form.querySelector('.form-err');
  const answers = {};
  let i = 0, busy = false;
  const show = () => {
    steps.forEach((s, k) => s.classList.toggle('active', k === i));
    bar.style.width = Math.min(100, (i + 1) / (last + 1) * 100) + '%';
    back.style.visibility = i > 0 && i <= last ? 'visible' : 'hidden';
    nav.style.display = i > last ? 'none' : 'flex';
    next.textContent = i === last ? 'Angebot anfordern' : 'Weiter';
    const g = steps[i].querySelector('.opts');
    next.disabled = g ? !answers[g.dataset.name] : false;
  };
  form.querySelectorAll('.opts').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b) return;
    g.querySelectorAll('.opt').forEach(o => o.classList.remove('sel'));
    b.classList.add('sel');
    answers[g.dataset.name] = b.childNodes[0].textContent.trim();
    next.disabled = false;
    setTimeout(() => { if (i < last) { i++; show(); } }, 260);
  }));
  back.addEventListener('click', () => { i--; show(); });
  next.addEventListener('click', async () => {
    if (i < last) { i++; show(); return; }
    if (busy) return;
    const inputs = [...steps[last].querySelectorAll('input,textarea')];
    const bad = inputs.find(x => !x.checkValidity());
    if (bad) { bad.reportValidity(); return; }
    busy = true; next.disabled = true; next.textContent = 'Wird gesendet …';
    if (err) err.hidden = true;
    const extra = { formular: 'anfrage' };
    Object.entries(answers).forEach(([k, v]) => extra['antwort[' + k + ']'] = v);
    const res = await sendForm(form, extra);
    busy = false;
    if (res.ok) { i = last + 1; show(); return; }
    show();
    if (err) { err.textContent = failMsg(res.msg); err.hidden = false; }
  });
  show();
})();

// Kontaktformular
document.querySelectorAll('form[data-mailform]').forEach(f => f.addEventListener('submit', async e => {
  e.preventDefault();
  if (!f.checkValidity()) { f.reportValidity(); return; }
  const btn = f.querySelector('button[type=submit]');
  const ok = f.querySelector('.sent'), err = f.querySelector('.form-err');
  if (ok) ok.hidden = true; if (err) err.hidden = true;
  btn.disabled = true; const label = btn.textContent; btn.textContent = 'Wird gesendet …';
  const res = await sendForm(f, { formular: 'kontakt' });
  btn.disabled = false; btn.textContent = label;
  if (res.ok) { f.reset(); if (ok) ok.hidden = false; }
  else if (err) { err.textContent = failMsg(res.msg); err.hidden = false; }
}));
