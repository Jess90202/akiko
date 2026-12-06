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
    const trigger = link && starts.get(document.getElementById(link.getAttribute('href').slice(1)));
    if (!trigger) return;
    e.preventDefault();
    lenis.scrollTo(trigger.start);
  });
})();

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
    panel.inert = true;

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
      gsap.killTweensOf([notch, items]);
      gsap.set(notch, { clearProps: 'height' });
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

document.querySelectorAll('h2').forEach(heading => {
  heading.setAttribute('aria-label', heading.textContent.replace(/\s+/g, ' ').trim());
  let n = 0;
  (function walk(node) {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 1) { walk(child); return; }
      if (child.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(' '); return; }
        const mask = document.createElement('span');
        const word = document.createElement('span');
        mask.className = 'w';
        mask.setAttribute('aria-hidden', 'true');
        word.className = 'wi';
        word.style.setProperty('--w', n++);
        word.textContent = part;
        mask.append(word);
        frag.append(mask);
      });
      child.replaceWith(frag);
    });
  })(heading);
  heading.classList.add('rv', 'words');
});

function reveal(items) {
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
}
reveal(document.querySelectorAll('.rv, .mk'));

function getSchedule() {
  const parts = {};
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).forEach(p => { parts[p.type] = p.value; });
  const today = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.weekday];
  const minute = Number(parts.hour) * 60 + Number(parts.minute);
  const dayNames = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const isOpen = today >= 1 && today <= 5 ? minute >= 600 && minute < 1080 : today === 6 && minute >= 600 && minute < 900;
  let next = 'hoy a las 10:00';
  let workDay = today;
  if (!(today >= 1 && today <= 6 && minute < 600)) {
    for (let offset = 1; offset <= 7; offset++) {
      const day = (today + offset) % 7;
      if (day === 0) continue;
      next = offset === 1 ? 'mañana a las 10:00' : `el ${dayNames[day]} a las 10:00`;
      workDay = day;
      break;
    }
  }
  const closeMin = (isOpen ? today : workDay) === 6 ? 900 : 1080;
  return { isOpen, next, today, minute, closeMin, closes: closeMin / 60 + ':00' };
}

(function () {
  const aside = document.createElement('aside');
  aside.id = 'after-hours';
  aside.className = 'ah';
  aside.setAttribute('aria-label', 'Horario de atención');
  aside.innerHTML = '<div class="ah-card" id="ah-card" inert>' +
    '<button class="ah-close" type="button" aria-label="Cerrar horario">×</button>' +
    '<div class="ah-rest"><img src="assets/home/img/sleep.webp" alt="" width="72" height="72"><p>Akiko está descansando. Escríbenos y te respondemos en cuanto abramos.</p></div>' +
    '<p class="ah-title">Horario</p>' +
    '<ul class="ah-week"><li>Lun a vie 10:00 a 18:00</li><li>Sábado 10:00 a 15:00</li><li>Domingo cerrado</li></ul>' +
    '<a class="btn-burst btn-sky" href="https://wa.me/525515338822?text=Hola%20Akiko%2C%20me%20gustar%C3%ADa%20pedir%20informes" target="_blank" rel="noopener">Escribir por WhatsApp</a></div>' +
    '<button class="ah-pill" type="button" aria-expanded="false" aria-controls="ah-card">' +
    '<span class="ah-line"><i class="dot"></i><img class="ah-sleep" src="assets/home/img/sleep.webp" alt="" width="36" height="36"><span class="ah-text"></span></span>' +
    '<span class="ah-rule"><i class="ah-fill"></i><i class="ah-mark"></i></span>' +
    '<span class="ah-times"><span>10:00</span><span class="ah-end"></span></span></button>';
  document.body.appendChild(aside);

  const pill = aside.querySelector('.ah-pill');
  const card = aside.querySelector('.ah-card');
  const dot = aside.querySelector('.dot');
  const sleep = aside.querySelector('.ah-sleep');
  const rest = aside.querySelector('.ah-rest');
  const text = aside.querySelector('.ah-text');
  const rule = aside.querySelector('.ah-rule');
  const fill = aside.querySelector('.ah-fill');
  const mark = aside.querySelector('.ah-mark');
  const end = aside.querySelector('.ah-end');
  const week = [...aside.querySelectorAll('.ah-week li')];

  function render() {
    const s = getSchedule();
    const p = s.isOpen ? (s.minute - 600) / (s.closeMin - 600) : 0;
    dot.hidden = !s.isOpen;
    sleep.hidden = s.isOpen;
    rest.hidden = s.isOpen;
    text.innerHTML = s.isOpen ? '<b>Abierto</b> · te respondemos hasta las ' + s.closes : '<b>Cerrado</b> · abrimos ' + s.next;
    end.textContent = s.closes;
    fill.style.transform = 'scaleX(' + p + ')';
    mark.hidden = !s.isOpen;
    mark.style.transform = 'translateX(' + p * (rule.clientWidth - 10) + 'px)';
    const todayRow = s.today === 0 ? 2 : s.today === 6 ? 1 : 0;
    week.forEach((li, i) => {
      li.classList.toggle('is-today', i === todayRow);
      if (i === todayRow) li.setAttribute('aria-current', 'date'); else li.removeAttribute('aria-current');
    });
  }
  function setOpen(open) {
    aside.classList.toggle('open', open);
    pill.setAttribute('aria-expanded', String(open));
    card.inert = !open;
    if (!open) leave(3000);
  }
  render();
  setInterval(render, 60000);
  addEventListener('resize', render);
  pill.addEventListener('click', () => setOpen(!aside.classList.contains('open')));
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
