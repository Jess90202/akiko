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

document.querySelectorAll('[data-rail]').forEach(btn => btn.addEventListener('click', () => {
  const rail = document.getElementById(btn.dataset.rail);
  rail.scrollBy({ left: btn.dataset.dir * (rail.firstElementChild.offsetWidth + 16), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
}));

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
