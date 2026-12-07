gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 900px)');
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const mm = gsap.matchMedia();

const lenis = new Lenis({ autoRaf: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(time => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

const stacks = [...document.querySelectorAll('.stack')];
const starts = new Map(stacks.map(el => [el, ScrollTrigger.create({ trigger: el, start: 'top top' })]));

(function () {
  function pin() {
    stacks.forEach(el => el.style.setProperty('--stick', Math.min(0, innerHeight - el.offsetHeight) + 'px'));
  }
  const observer = new ResizeObserver(() => { pin(); ScrollTrigger.refresh(); });
  stacks.forEach(el => observer.observe(el));
  addEventListener('resize', pin);

  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    const target = link && document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    e.preventDefault();
    if (target.tagName === 'DETAILS') target.open = true;
    const trigger = starts.get(target);
    lenis.scrollTo(trigger ? trigger.start : target, trigger ? {} : { offset: -88 });
  });

  const opener = document.getElementById(location.hash.slice(1));
  if (opener && opener.tagName === 'DETAILS') opener.open = true;
})();

document.addEventListener('click', e => {
  const button = e.target.closest('.more');
  if (!button) return;
  const open = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', String(open));
  button.firstChild.textContent = open ? 'Ver menos' : 'Ver más';
  button.closest('.prow').classList.toggle('is-open', open);
});

const RIPPLE = '.btn-burst[href*="wa.me"], .btn-burst[href="#servicios"]';
const ROLL = RIPPLE + ', .prow-btns .btn-line, .dcard .btn-burst';

const touch = matchMedia('(hover: none)');

document.addEventListener('pointerdown', e => {
  const button = e.target.closest(touch.matches ? '.btn-burst' : RIPPLE);
  if (!button || reduceMotion.matches) return;
  const r = button.getBoundingClientRect();
  const size = Math.max(r.width, r.height) * 2;
  let box = button.querySelector(':scope > .ripple-box');
  if (!box) {
    box = document.createElement('span');
    box.className = 'ripple-box';
    box.setAttribute('aria-hidden', 'true');
    button.append(box);
  }
  const dot = document.createElement('span');
  dot.className = 'ripple';
  Object.assign(dot.style, { width: size + 'px', height: size + 'px', left: e.clientX - r.left - size / 2 + 'px', top: e.clientY - r.top - size / 2 + 'px' });
  box.append(dot);
  gsap.fromTo(dot, { scale: 0.1, opacity: 1 }, { scale: 1, opacity: 0, duration: 0.5, ease: 'power3.out', onComplete: () => dot.remove() });
});

mm.add('(hover: hover) and (prefers-reduced-motion: no-preference)', () => {
  const ac = new AbortController();
  const opts = { signal: ac.signal };
  const undo = [];

  document.querySelectorAll(ROLL).forEach(button => {
    const label = button.textContent;
    const front = Object.assign(document.createElement('span'), { className: 'roll-a', textContent: label });
    const back = Object.assign(document.createElement('span'), { className: 'roll-b', textContent: label });
    back.setAttribute('aria-hidden', 'true');
    button.replaceChildren(Object.assign(document.createElement('span'), { className: 'roll' }));
    button.firstChild.append(front, back);
    undo.push(() => button.replaceChildren(label));
  });

  document.querySelectorAll('.pgroup > ul, .notch-panel nav').forEach(list => {
    const itemSelector = list.matches('nav') ? 'a' : '.prow';
    const hl = document.createElement('span');
    hl.className = 'hl';
    hl.setAttribute('aria-hidden', 'true');
    list.prepend(hl);
    undo.push(() => { gsap.killTweensOf(hl); hl.remove(); });
    const hide = () => gsap.to(hl, { opacity: 0, duration: 0.15, overwrite: 'auto' });
    const show = item => {
      const box = { x: item.offsetLeft, y: item.offsetTop, width: item.offsetWidth, height: item.offsetHeight };
      if (Number(gsap.getProperty(hl, 'opacity')) === 0) gsap.set(hl, box);
      gsap.to(hl, { ...box, opacity: 1, duration: 0.22, ease: 'power3.out', overwrite: 'auto' });
    };
    list.addEventListener('pointerover', e => { const item = e.target.closest(itemSelector); if (item) show(item); }, opts);
    list.addEventListener('pointerleave', hide, opts);
    list.addEventListener('focusin', e => { const item = e.target.matches(':focus-visible') && e.target.closest(itemSelector); if (item) show(item); }, opts);
    list.addEventListener('focusout', hide, opts);
    list.addEventListener('click', e => { if (e.target.closest('.more')) hide(); }, opts);
  });

  return () => { ac.abort(); undo.forEach(fn => fn()); };
});

document.addEventListener('click', e => {
  const link = e.target.closest('a[data-back]');
  if (!link || !document.referrer) return;
  const from = new URL(document.referrer);
  if (from.origin !== location.origin || !(from.pathname === '/' || from.pathname.endsWith('/index.html'))) return;
  e.preventDefault();
  history.back();
});

document.querySelectorAll('.p-crumbs').forEach(bar => {
  const current = bar.querySelector('[aria-current]');
  if (!current || bar.scrollWidth <= bar.clientWidth) return;
  bar.scrollLeft += current.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - current.offsetWidth) / 2;
});

function trapTab(e, box) {
  if (e.key !== 'Tab') return;
  const items = [...box.querySelectorAll('a[href], button, video[controls]')].filter(el => el.getClientRects().length && !el.closest('[inert]'));
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

(function () {
  const notch = document.getElementById('notch');
  const btn = document.getElementById('notch-btn');
  const panel = document.getElementById('notch-panel');
  if (!notch || !btn || !panel) return;
  const items = panel.querySelectorAll('nav a, .btn-burst');

  mm.add({ reduce: '(prefers-reduced-motion: reduce)', motion: '(prefers-reduced-motion: no-preference)' }, ctx => {
    const { reduce } = ctx.conditions;
    const ac = new AbortController();
    const opts = { signal: ac.signal };
    let open = false;
    let away = false;
    panel.inert = true;

    function onScroll({ scroll, direction }) {
      const next = direction === 1 && scroll > 120 && !open ? true : direction === -1 || scroll <= 120 ? false : away;
      if (next === away) return;
      away = next;
      document.documentElement.classList.toggle('nav-away', away);
      gsap.to(notch, { yPercent: away ? -110 : 0, duration: reduce ? 0 : 0.25, ease: 'power3.out', overwrite: 'auto' });
    }
    lenis.on('scroll', onScroll);
    notch.addEventListener('focusin', () => onScroll({ scroll: 0, direction: -1 }), opts);

    function setMenu(next) {
      open = next;
      btn.setAttribute('aria-expanded', String(next));
      btn.setAttribute('aria-label', next ? 'Cerrar menú' : 'Abrir menú');
      panel.inert = !next;
      if (next) lenis.stop(); else lenis.start();
      gsap.to(notch, { height: next ? Math.min(640, innerHeight - 24) : 56, duration: reduce ? 0 : next ? 0.32 : 0.22, ease: 'power3.out' });
      if (next && !reduce) gsap.fromTo(items, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: 'power3.out', overwrite: true });
    }

    btn.addEventListener('click', () => setMenu(!open), opts);
    panel.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); }, opts);
    document.addEventListener('pointerdown', e => { if (open && !notch.contains(e.target)) setMenu(false); }, opts);
    document.addEventListener('keydown', e => {
      if (!open) return;
      if (e.key === 'Escape') { setMenu(false); btn.focus(); }
      else trapTab(e, notch);
    }, opts);

    return () => {
      ac.abort();
      lenis.off('scroll', onScroll);
      gsap.killTweensOf([notch, items]);
      gsap.set(notch, { clearProps: 'height,transform' });
      gsap.set(items, { clearProps: 'transform,opacity' });
      panel.inert = false;
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Abrir menú');
      lenis.start();
    };
  });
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
    e.stopPropagation();
    try { localStorage.removeItem(KEY); } catch (err) {}
    banner.classList.add('show');
  });
})();

function getSchedule() {
  const parts = {};
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).forEach(p => { parts[p.type] = p.value; });
  const today = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
  const minute = Number(parts.hour) * 60 + Number(parts.minute);
  const dayNames = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const dayShort = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const isOpen = today >= 1 && today <= 5 ? minute >= 600 && minute < 1080 : today === 6 && minute >= 600 && minute < 840;
  let next = 'hoy a las 10:00';
  let nextShort = 'hoy 10:00';
  let workDay = today;
  if (!(today >= 1 && today <= 6 && minute < 600)) {
    for (let offset = 1; offset <= 7; offset++) {
      const day = (today + offset) % 7;
      if (day === 0) continue;
      next = offset === 1 ? 'mañana a las 10:00' : `el ${dayNames[day]} a las 10:00`;
      nextShort = offset === 1 ? 'mañana 10:00' : `${dayShort[day]} 10:00`;
      workDay = day;
      break;
    }
  }
  const closeMin = (isOpen ? today : workDay) === 6 ? 840 : 1080;
  return { isOpen, next, nextShort, closes: closeMin / 60 + ':00' };
}

(function () {
  const HIDDEN_KEY = 'akiko_ah_hidden';
  try { if (sessionStorage.getItem(HIDDEN_KEY)) return; } catch (e) {}

  const aside = document.createElement('aside');
  aside.id = 'after-hours';
  aside.className = 'ah';
  aside.setAttribute('aria-label', 'Horario de atención');
  aside.innerHTML = '<div class="ah-card" id="ah-card" inert>' +
    '<button class="ah-close" type="button" aria-label="Cerrar horario">×</button>' +
    '<div class="ah-rest"><img src="assets/home/img/sleep.webp" alt="" width="72" height="72"><p>Akiko está descansando. Escríbenos y te respondemos en cuanto abramos.</p></div>' +
    '<p class="ah-title">Horario</p>' +
    '<p class="ah-hours">Lunes a viernes 10:00–18:00 · Sábado 10:00–14:00 · Domingo cerrado</p>' +
    '<a class="btn-burst btn-sky" href="https://wa.me/525515338822?text=Hola%20Akiko%2C%20tengo%20un%20negocio%20y%20quiero%20que%20me%20orienten%20sobre%20qu%C3%A9%20soluci%C3%B3n%20me%20conviene." target="_blank" rel="noopener">Escribir por WhatsApp</a></div>' +
    '<div class="ah-bar"><button class="ah-pill" type="button" aria-expanded="false" aria-controls="ah-card">' +
    '<i class="dot"></i><img class="ah-sleep" src="assets/home/img/sleep.webp" alt="" width="24" height="24"><span class="ah-text"></span></button>' +
    '<button class="ah-x" type="button" aria-label="Ocultar aviso de horario">×</button></div>';
  document.body.appendChild(aside);

  const pill = aside.querySelector('.ah-pill');
  const card = aside.querySelector('.ah-card');
  const dot = aside.querySelector('.dot');
  const sleep = aside.querySelector('.ah-sleep');
  const rest = aside.querySelector('.ah-rest');
  const text = aside.querySelector('.ah-text');

  function render() {
    const s = getSchedule();
    dot.hidden = !s.isOpen;
    sleep.hidden = s.isOpen;
    rest.hidden = s.isOpen;
    text.innerHTML = s.isOpen ? '<b>Abierto</b> hasta ' + s.closes : '<b>Cerrado</b> · abre ' + s.nextShort;
  }
  function setOpen(open) {
    aside.classList.toggle('open', open);
    pill.setAttribute('aria-expanded', String(open));
    card.inert = !open;
    if (!open) leave(3000);
  }
  render();
  setInterval(render, 60000);
  pill.addEventListener('click', () => setOpen(!aside.classList.contains('open')));
  aside.querySelector('.ah-x').addEventListener('click', () => {
    try { sessionStorage.setItem(HIDDEN_KEY, '1'); } catch (e) {}
    aside.remove();
  });
  aside.querySelector('.ah-close').addEventListener('click', () => { setOpen(false); pill.focus(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && aside.classList.contains('open')) { setOpen(false); pill.focus(); } });

  let timer;
  let pointerIn = false;
  function leave(ms) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!aside.classList.contains('open') && !pointerIn && !aside.querySelector(':focus-visible')) aside.classList.remove('on');
    }, ms);
  }
  aside.addEventListener('pointerenter', () => { pointerIn = true; });
  aside.addEventListener('pointerleave', () => { pointerIn = false; leave(3000); });
  aside.addEventListener('focusout', () => leave(3000));

  let shown = false;
  const show = () => {
    if (shown) return;
    shown = true;
    aside.classList.add('on');
    leave(10000);
  };
  let consent = false;
  try { consent = !!localStorage.getItem('akiko_cookie_consent'); } catch (e) {}
  if (consent) setTimeout(show, 1200);
  else ['cookie-accept', 'cookie-reject'].forEach(id => document.getElementById(id).addEventListener('click', () => setTimeout(show, 1000)));
})();
