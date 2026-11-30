const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 900px)');
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

(function () {
  const root = document.documentElement;
  const btn = document.getElementById('menu-btn');
  const panel = document.getElementById('panel');

  function setMenu(open) {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Cerrar' : 'Menú';
    root.classList.toggle('menu-open', open);
  }
  btn.addEventListener('click', () => setMenu(panel.hidden));
  panel.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { setMenu(false); btn.focus(); } });
  wide.addEventListener('change', () => { if (wide.matches) setMenu(false); });
})();

document.getElementById('year').textContent = new Date().getFullYear();

(function () {
  const KEY = 'akiko_cookie_consent';
  const banner = document.getElementById('cookie-banner');
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (!saved) setTimeout(() => banner.classList.add('show'), 1600);
  function save(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
    banner.classList.remove('show');
  }
  document.getElementById('cookie-accept').addEventListener('click', () => save('all'));
  document.getElementById('cookie-reject').addEventListener('click', () => save('essential'));
  document.getElementById('cookie-settings').addEventListener('click', e => {
    e.preventDefault();
    try { localStorage.removeItem(KEY); } catch (err) {}
    banner.classList.add('show');
  });
})();

(function () {
  const items = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
    return;
  }
  const seen = new Map();
  items.forEach(el => {
    const group = el.closest('section');
    const n = seen.get(group) || 0;
    seen.set(group, n + 1);
    el.style.setProperty('--i', Math.min(n, 5));
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  items.forEach(el => io.observe(el));
})();

(function () {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function select(k) {
    tabs.forEach((t, i) => {
      const on = i === k;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    tabs[k].focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); select((i + step + tabs.length) % tabs.length); }
    });
  });
})();

const schedule = (function () {
  const parts = {};
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).forEach(p => { parts[p.type] = p.value; });
  const today = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
  const minute = Number(parts.hour) * 60 + Number(parts.minute);
  const dayNames = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const isOpen = today >= 1 && today <= 5 ? minute >= 600 && minute < 1080 : today === 6 && minute >= 600 && minute < 900;
  function nextOpening() {
    if (today >= 1 && today <= 6 && minute < 600) return 'hoy a las 10:00';
    for (let offset = 1; offset <= 7; offset++) {
      const day = (today + offset) % 7;
      if (day === 0) continue;
      return offset === 1 ? 'mañana a las 10:00' : `el ${dayNames[day]} a las 10:00`;
    }
  }
  return { isOpen, next: nextOpening(), closes: today === 6 ? '15:00' : '18:00' };
})();

(function () {
  const status = document.getElementById('status');
  status.classList.toggle('is-closed', !schedule.isOpen);
  status.querySelector('span').textContent = schedule.isOpen ? 'Abierto ahora' : 'Cerrado · abrimos ' + schedule.next;
})();

(function () {
  const KEY = 'akiko_after_hours_seen';
  try { if (sessionStorage.getItem(KEY) === '1') return; } catch (e) {}
  const media = schedule.isOpen
    ? '<span class="dot"></span>'
    : '<img src="assets/home/akiko/mesero.webp" width="56" height="56" alt="" decoding="async">';
  const text = schedule.isOpen
    ? '<strong>Estamos abiertos</strong><p>Te respondemos hoy hasta las ' + schedule.closes + '.</p>'
    : '<strong>Akiko está descansando</strong><p>Te respondemos en cuanto abramos: ' + schedule.next + '.</p>';
  const toast = document.createElement('aside');
  toast.id = 'after-hours';
  toast.setAttribute('role', 'status');
  toast.innerHTML = '<div class="ah-media">' + media + '</div><div>' + text + '<a class="btn btn-red" href="https://wa.me/525515338822?text=Hola%20Akiko%2C%20me%20gustar%C3%ADa%20pedir%20informes" target="_blank" rel="noopener">Escribir por WhatsApp</a></div><button class="ah-close" type="button" aria-label="Cerrar aviso">×</button>';
  document.body.appendChild(toast);

  let shown = false;
  function hide() {
    if (!toast.classList.contains('show')) return;
    toast.classList.add('leaving');
    setTimeout(() => toast.remove(), 180);
  }
  function show() {
    if (shown) return;
    shown = true;
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(hide, 12000);
  }
  toast.querySelector('.ah-close').addEventListener('click', hide);

  const banner = document.getElementById('cookie-banner');
  let consent = false;
  try { consent = !!localStorage.getItem('akiko_cookie_consent'); } catch (e) {}
  if (!consent || banner.classList.contains('show')) {
    banner.addEventListener('transitionend', e => {
      if (e.target === banner && !banner.classList.contains('show')) show();
    });
  } else setTimeout(show, 1200);
})();

(function () {
  const VIDEOS = [
    { id: 'akiko-nfc-01', title: 'Tarjeta NFC', cat: 'Restaurantes', desc: 'Un toque con el celular y tu cliente llega directo a dejarte reseña.', demo: '' },
    { id: 'akiko-citas-02', title: 'Akiko Citas', cat: 'Citas y lealtad', desc: 'Cada mañana te dice a quién escribirle y te deja el WhatsApp listo.', demo: 'demos/citas/' },
    { id: 'akiko-resenas-03', title: 'Reseñas en Google', cat: 'Restaurantes', desc: 'Más estrellas en Google para que te encuentren primero.', demo: '' },
    { id: 'akiko-lealtad-04', title: 'Akiko Lealtad', cat: 'Citas y lealtad', desc: 'Tarjeta de sellos en el celular: tus clientes vuelven por su premio.', demo: 'demos/lealtad/' },
    { id: 'akiko-agenda-05', title: 'Agenda y reservas', cat: 'Citas y lealtad', desc: 'Tus clientes apartan su cita desde tu página, a cualquier hora.', demo: 'demos/reservas/' },
    { id: 'akiko-menu-qr-06', title: 'Menú QR', cat: 'Restaurantes', desc: 'Tu carta con fotos y precios siempre al día, sin imprimir.', demo: 'demos/menu-qr/' },
    { id: 'akiko-invitaciones-07', title: 'Invitaciones', cat: 'Eventos', desc: 'Tus invitados la abren en el celular y confirman en un toque.', demo: 'inv/valeria-andres/' }
  ];
  const NEW_IDS = VIDEOS.slice(-3).map(v => v.id);
  const STORE = 'akiko_vistos';
  const $ = id => document.getElementById(id);
  const poster = v => `assets/home/posters/${v.id}.webp`;
  const label = v => 'Video ' + v.id.slice(-2);
  const playIcon = '<span class="play"><svg class="ico ico-fill"><use href="#i-play"/></svg></span>';
  const video = $('feat-video');
  let cat = '';
  let current = VIDEOS[0];

  const visible = () => VIDEOS.filter(v => !cat || v.cat === cat);
  const readSeen = () => { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch (e) { return []; } };

  function renderFeatured() {
    video.pause();
    video.poster = poster(current);
    video.src = `assets/home/videos/${current.id}.mp4`;
    video.setAttribute('aria-label', 'Video: ' + current.title);
    $('vp-bg').src = poster(current);
    $('feat-title').textContent = current.title;
    $('feat-desc').textContent = current.desc;
    $('feat-tags').innerHTML = `<span>${current.cat}</span>` + (NEW_IDS.includes(current.id) ? '<span>Nuevo</span>' : '');
    $('feat-wa').href = 'https://wa.me/525515338822?text=' + encodeURIComponent(`Hola, vi el video de ${current.title} y quiero informes`);
    const demo = $('feat-demo');
    demo.hidden = !current.demo;
    demo.href = current.demo || '#';
    demo.setAttribute('aria-label', 'Ver demo de ' + current.title);
  }

  function renderRow() {
    const row = $('vp-row');
    row.innerHTML = visible().filter(v => v !== current).map(v =>
      `<li><button class="rcard" type="button" data-id="${v.id}"><img src="${poster(v)}" alt="" width="720" height="1280" loading="lazy"><small>${label(v)}</small><b>${v.title}</b>${playIcon}</button></li>`).join('');
  }

  function renderSide() {
    $('vp-new').innerHTML = VIDEOS.filter(v => NEW_IDS.includes(v.id)).map(v =>
      `<li><button class="thumb" type="button" data-id="${v.id}"><img src="${poster(v)}" alt="" width="720" height="1280" loading="lazy"><b>${v.title}</b>${playIcon}</button></li>`).join('');
    const seen = readSeen().map(id => VIDEOS.find(v => v.id === id)).filter(Boolean).slice(0, 3);
    const list = seen.length ? seen : [VIDEOS[0], VIDEOS[1], VIDEOS[5]];
    $('vp-seen-t').textContent = seen.length ? 'Sigue viendo' : 'Empieza por aquí';
    $('vp-seen').innerHTML = list.map(v =>
      `<li><button class="seen" type="button" data-id="${v.id}"><img src="${poster(v)}" alt="" width="48" height="48" loading="lazy"><span><b>${v.title}</b><small>${label(v)}</small></span>${playIcon}</button></li>`).join('');
  }

  function select(next) {
    current = next;
    renderFeatured();
    renderRow();
  }

  function applyFilter(value) {
    cat = value;
    document.querySelectorAll('.vp-filters button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
    const list = visible();
    $('vp-count').textContent = list.length + (list.length === 1 ? ' video' : ' videos');
    if (!list.includes(current)) select(list[0]); else renderRow();
  }

  function step(dir) {
    const list = visible();
    const i = list.indexOf(current);
    select(list[i < 0 ? 0 : (i + dir + list.length) % list.length]);
  }

  $('vpanel').addEventListener('click', e => {
    const card = e.target.closest('[data-id]');
    if (!card) return;
    select(VIDEOS.find(v => v.id === card.dataset.id));
    $('feat').scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
  });
  document.querySelectorAll('.vp-filters button').forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.cat)));
  $('vp-all').addEventListener('click', () => applyFilter(''));
  $('feat-prev').addEventListener('click', () => step(-1));
  $('feat-next').addEventListener('click', () => step(1));
  $('feat-play').addEventListener('click', () => { video.muted = false; video.play(); });
  video.addEventListener('play', () => {
    const ids = [current.id, ...readSeen().filter(id => id !== current.id)].slice(0, 3);
    try { localStorage.setItem(STORE, JSON.stringify(ids)); } catch (e) {}
    renderSide();
  });

  renderSide();
  renderRow();
})();

if (matchMedia('(hover: hover)').matches && !reduceMotion.matches) {
  document.querySelectorAll('[data-tilt], .dcard').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * 12).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

if (reduceMotion.matches) {
  document.querySelectorAll('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
}

(function () {
  const parts = [...document.querySelectorAll('[data-par]')].map(el => ({
    el,
    f: parseFloat(el.dataset.par),
    sec: el.closest('section'),
    bubble: el.classList.contains('bub')
  }));
  const stage = document.getElementById('celular');
  const phone = document.getElementById('phone');
  const word = stage.querySelector('.giant-word');
  let queued = false;

  function update() {
    queued = false;
    if (reduceMotion.matches) return;
    parts.forEach(({ el, f, sec, bubble }) => {
      if (bubble && !wide.matches) { el.style.transform = ''; return; }
      const r = sec.getBoundingClientRect();
      const d = clamp(r.top + r.height / 2 - innerHeight / 2, -innerHeight, innerHeight);
      el.style.transform = `translate3d(0, ${(d * f).toFixed(1)}px, 0)`;
    });
    const r = stage.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight), 0, 1);
    const a = p < 0.7 ? 1 - p / 0.7 : 0;
    const b = p > 0.7 ? (p - 0.7) / 0.3 : 0;
    phone.style.transform = `perspective(1000px) rotateY(${(-28 * a + 8 * b).toFixed(2)}deg) rotateX(${(12 * a).toFixed(2)}deg) rotateZ(${(-8 * a + 2 * b).toFixed(2)}deg) translateY(${(10 * a).toFixed(2)}%)`;
    word.style.transform = `translate3d(0, ${((0.5 - p) * 120).toFixed(1)}px, 0)`;
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();
