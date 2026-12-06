(function () {
  const brand = document.getElementById('brand');
  const text = brand.firstElementChild;
  function fit() {
    brand.style.fontSize = '100px';
    brand.style.fontSize = (100 * (document.documentElement.clientWidth - 32)) / text.offsetWidth + 'px';
  }
  fit();
  document.fonts.ready.then(fit);
  addEventListener('resize', fit);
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
    tabs[k].focus({ preventScroll: true });
    ScrollTrigger.refresh();
  }
  document.querySelectorAll('[data-tab]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    select(Number(a.dataset.tab));
  }));
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); select((i + step + tabs.length) % tabs.length); }
    });
  });
})();

const schedule = getSchedule();

(function () {
  const status = document.getElementById('status');
  status.classList.toggle('is-closed', !schedule.isOpen);
  status.querySelector('span').textContent = schedule.isOpen ? 'Abierto ahora' : 'Cerrado · abrimos ' + schedule.next;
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
  const $ = id => document.getElementById(id);
  const poster = v => `assets/home/posters/${v.id}.webp`;
  const track = $('hs-track');
  const overlay = $('vlay');
  const video = $('vl-video');
  let isOpen = false;
  let trigger = null;

  track.innerHTML = VIDEOS.map(v => `<article class="flip" data-id="${v.id}"><div class="flip-in">` +
    `<div class="flip-face flip-front"><img class="flip-img" src="${poster(v)}" alt="" width="720" height="1280" loading="lazy">` +
    '<span class="flip-play" aria-hidden="true"><svg class="ico"><use href="#i-play"/></svg></span>' +
    `<div class="flip-cap"><span class="flip-cat">${v.cat}</span><h3 class="flip-title">${v.title}</h3>` +
    `<button class="flip-btn" type="button" aria-expanded="false">Ver detalles<span class="sr"> de ${v.title}</span></button></div></div>` +
    `<div class="flip-face flip-back" inert><div class="flip-title">${v.title}</div><div class="flip-desc">${v.desc}</div>` +
    `<div class="flip-actions"><button class="btn-burst btn-sky" type="button" data-play>Ver video<span class="sr">: ${v.title}</span></button>` +
    `<a class="flip-link" href="https://wa.me/525515338822?text=${encodeURIComponent(`Hola, vi el video de ${v.title} y quiero informes`)}" target="_blank" rel="noopener">Pedir informes</a>` +
    '<button class="flip-back-btn" type="button">Voltear</button></div></div></div></article>').join('');

  function loadVideo(v) {
    video.poster = poster(v);
    video.src = `assets/home/videos/${v.id}.mp4`;
    video.setAttribute('aria-label', 'Video: ' + v.title);
    video.muted = false;
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {});
    });
  }

  function openVideo(button) {
    if (isOpen) return;
    isOpen = true;
    trigger = button;
    const v = VIDEOS.find(x => x.id === button.closest('.flip').dataset.id);
    $('vl-title').textContent = v.title;
    $('vl-desc').textContent = v.desc;
    $('vl-wa').href = 'https://wa.me/525515338822?text=' + encodeURIComponent(`Hola, vi el video de ${v.title} y quiero informes`);
    $('vl-demo').hidden = !v.demo;
    $('vl-demo').href = v.demo || '#';
    overlay.hidden = false;
    lenis.stop();
    loadVideo(v);
    video.hidden = false;
    gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power3.out' });
    if (!reduceMotion.matches) gsap.fromTo('.vl-body', { scale: 0.96 }, { scale: 1, duration: 0.2, ease: 'power3.out' });
    $('vl-x').focus();
  }

  function closeVideo() {
    if (!isOpen) return;
    video.pause();
    video.hidden = true;
    gsap.to(overlay, {
      opacity: 0,
      duration: 0.2,
      ease: 'power3.out',
      onComplete: () => {
        overlay.hidden = true;
        gsap.set([overlay, '.vl-body'], { clearProps: 'opacity,transform' });
        lenis.start();
        trigger.focus({ preventScroll: true });
        isOpen = false;
      }
    });
  }

  track.addEventListener('click', e => {
    const button = e.target.closest('[data-play]');
    if (button) openVideo(button);
  });
  $('vl-x').addEventListener('click', closeVideo);
  overlay.addEventListener('click', e => { if (!e.target.closest('.vl-info, .vl-stage, .vl-x')) closeVideo(); });
  document.addEventListener('keydown', e => {
    if (!isOpen) return;
    if (e.key === 'Escape') closeVideo();
    else trapTab(e, overlay);
  });
})();

(function () {
  const pills = document.querySelectorAll('.pills button');
  pills.forEach(btn => btn.addEventListener('click', () => {
    pills.forEach(p => p.setAttribute('aria-pressed', String(p === btn)));
    document.querySelectorAll('.bk-mosaic [data-cat]').forEach(el => {
      const off = btn.dataset.cat !== '' && el.dataset.cat !== btn.dataset.cat;
      el.classList.toggle('dim', off);
      el.inert = off;
    });
  }));
})();

mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
  const section = document.getElementById('videos');
  const track = document.getElementById('hs-track');
  const bar = section.querySelector('.hs-bar i');
  const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
  const size = () => section.style.setProperty('--hs-d', distance() + 'px');
  size();
  addEventListener('resize', size);

  const { scrollTrigger } = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true, onRefreshInit: size }
  })
    .to(track, { x: () => -distance() }, 0)
    .fromTo(bar, { scaleX: 0 }, { scaleX: 1 }, 0);

  function centerCard(e) {
    const card = e.target.closest('.flip');
    if (!card || !e.target.matches(':focus-visible')) return;
    const p = clamp((card.offsetLeft + card.offsetWidth / 2 - document.documentElement.clientWidth / 2) / (distance() || 1), 0, 1);
    lenis.scrollTo(scrollTrigger.start + p * (scrollTrigger.end - scrollTrigger.start));
  }
  track.addEventListener('focusin', centerCard);

  return () => {
    removeEventListener('resize', size);
    track.removeEventListener('focusin', centerCard);
    section.style.removeProperty('--hs-d');
  };
});

document.fonts.ready.then(() => ScrollTrigger.refresh());

(function () {
  const progress = document.getElementById('progress');
  lenis.on('scroll', ({ progress: p }) => { progress.style.transform = 'scaleX(' + p + ')'; });
})();

(function () {
  if (reduceMotion.matches) return;
  const format = new Intl.NumberFormat('es-MX');
  document.querySelectorAll('.plist li span').forEach(span => {
    span.innerHTML = span.textContent.replace(/\d[\d,]*/g, m => '<span class="cnt" data-to="' + m.replace(/,/g, '') + '">0</span>');
  });
  const io = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    io.unobserve(entry.target);
    const counters = entry.target.querySelectorAll('.cnt');
    const start = performance.now();
    (function tick(now) {
      const p = clamp((now - start) / 600, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      counters.forEach(c => { c.textContent = format.format(Math.round(c.dataset.to * eased)); });
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }), { threshold: 0.3 });
  document.querySelectorAll('.tpanel').forEach(panel => io.observe(panel));
})();

if (matchMedia('(hover: hover)').matches) {
  const glow = document.getElementById('glow');
  const useGlow = !reduceMotion.matches && wide.matches;
  let tx = 0, ty = 0, x = 0, y = 0, running = false, placed = false;
  function follow() {
    x += (tx - x) * 0.12;
    y += (ty - y) * 0.12;
    glow.style.transform = 'translate3d(' + (x - 160) + 'px, ' + (y - 160) + 'px, 0)';
    if (Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) requestAnimationFrame(follow);
    else running = false;
  }
  lenis.on('scroll', () => glow.classList.remove('on'));
  document.addEventListener('pointermove', e => {
    const card = e.target.closest('.plist li, .dcard, .tile, .feature');
    if (card) {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', e.clientX - r.left + 'px');
      card.style.setProperty('--my', e.clientY - r.top + 'px');
    }
    if (!useGlow) return;
    glow.classList.toggle('on', !!e.target.closest('#demos'));
    tx = e.clientX;
    ty = e.clientY;
    if (!placed) { x = tx; y = ty; placed = true; }
    if (!running) { running = true; requestAnimationFrame(follow); }
  });
}

if (matchMedia('(hover: hover)').matches && !reduceMotion.matches) {
  document.querySelectorAll('[data-tilt]').forEach(el => {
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

mm.add('(prefers-reduced-motion: no-preference)', () => {
  gsap.from('#notch', { yPercent: -100, duration: 0.5, ease: 'expo.out' });

  const title = SplitText.create('#hero-title', { type: 'words,chars' });
  gsap.from(title.chars, { y: 20, opacity: 0, duration: 0.6, stagger: 0.018, ease: 'power3.out', delay: 0.2 });
  gsap.fromTo('.brand-o img', { rotation: -6 }, { rotation: 6, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  const scene = document.getElementById('scene');
  const video = scene.querySelector('.hero-video');
  const glow = scene.querySelector('.screen-glow');
  const SCREEN = { x: 0.508, y: 0.33, w: 0.234, h: 0.32 };

  function placeScreen() {
    const w = scene.clientWidth;
    const h = scene.clientHeight;
    const scale = Math.max(w / 1280, h / 720);
    const dw = 1280 * scale;
    const dh = 720 * scale;
    const [fx, fy] = getComputedStyle(video).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const left = (w - dw) * fx + SCREEN.x * dw;
    const top = (h - dh) * fy + SCREEN.y * dh;
    Object.assign(glow.style, { left: left + 'px', top: top + 'px', width: SCREEN.w * dw + 'px', height: SCREEN.h * dh + 'px' });
    scene.style.transformOrigin = Math.min(left + SCREEN.w * dw / 2, w - 40) + 'px ' + (top + SCREEN.h * dh / 2) + 'px';
  }
  placeScreen();
  addEventListener('resize', placeScreen);
  ScrollTrigger.addEventListener('refresh', placeScreen);

  ScrollTrigger.create({ trigger: '#inicio', start: 'top top', end: 'bottom top', onLeave: () => video.pause(), onEnterBack: () => video.play().catch(() => {}) });

  gsap.timeline({
    defaults: { ease: 'none', force3D: true },
    scrollTrigger: { trigger: '.hero-stage', start: 'top top', end: 'bottom 200%', scrub: true, invalidateOnRefresh: true }
  })
    .to('.hero-top, .hero-in', { autoAlpha: 0, y: -20, duration: 0.15 }, 0)
    .to(scene, { scale: 12, duration: 0.85 }, 0.15)
    .to(glow, { opacity: 1, duration: 0.425 }, 0.575);

  gsap.utils.toArray(matchMedia('(min-width: 768px)').matches ? '[data-par]' : []).forEach(el => {
    const section = el.closest('section');
    const travel = () => ((innerHeight + section.offsetHeight) / 2) * parseFloat(el.dataset.par);
    gsap.fromTo(el, { y: () => travel() }, {
      y: () => -travel(),
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
    });
  });

  const phone = document.getElementById('phone');
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: phone, start: 'top bottom', end: 'center center', scrub: true } })
    .fromTo(phone, { transformPerspective: 1000, rotationY: -28, rotationX: 12, rotation: -8 }, { rotationY: 0, rotationX: 0, rotation: 0, duration: 0.7 }, 0)
    .to(phone, { rotationY: 8, rotation: 2, duration: 0.3 }, 0.7);

  return () => {
    removeEventListener('resize', placeScreen);
    ScrollTrigger.removeEventListener('refresh', placeScreen);
  };
});

mm.add('(hover: hover) and (prefers-reduced-motion: no-preference)', () => {
  const ac = new AbortController();
  const opts = { signal: ac.signal };
  const ease = { duration: 0.4, ease: 'power3.out' };

  const magnets = gsap.utils.toArray('.mag').map(el => ({ el, x: gsap.quickTo(el, 'x', ease), y: gsap.quickTo(el, 'y', ease) }));
  addEventListener('pointermove', e => {
    magnets.forEach(m => {
      const r = m.el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const near = Math.hypot(Math.max(Math.abs(dx) - r.width / 2, 0), Math.max(Math.abs(dy) - r.height / 2, 0)) < 80;
      m.x(near ? clamp(dx * 0.15, -6, 6) : 0);
      m.y(near ? clamp(dy * 0.15, -6, 6) : 0);
    });
  }, opts);

  return () => ac.abort();
});

(function () {
  const flow = document.getElementById('cflow');
  const cards = [...flow.querySelectorAll('.dcard')];
  const dots = [...document.querySelectorAll('.cdot')];
  let active = -1;
  let queued = false;

  function mark() {
    queued = false;
    const mid = flow.scrollLeft + flow.clientWidth / 2;
    let best = 0;
    cards.forEach((card, i) => {
      if (Math.abs(card.offsetLeft + card.offsetWidth / 2 - mid) < Math.abs(cards[best].offsetLeft + cards[best].offsetWidth / 2 - mid)) best = i;
    });
    if (best === active) return;
    active = best;
    cards.forEach((card, i) => {
      card.classList.toggle('is-active', i === active);
      card.classList.toggle('is-near', Math.abs(i - active) === 1);
      if (i === active) card.setAttribute('aria-live', 'polite'); else card.removeAttribute('aria-live');
    });
    dots.forEach((d, i) => d.classList.toggle('is-on', i === active));
  }
  function go(i) {
    const card = cards[clamp(i, 0, cards.length - 1)];
    flow.scrollTo({ left: card.offsetLeft - (flow.clientWidth - card.offsetWidth) / 2, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }
  flow.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
  flow.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); go(active + step); }
  });
  flow.addEventListener('click', e => {
    const card = e.target.closest('.dcard');
    if (card && !card.classList.contains('is-active')) { e.preventDefault(); go(cards.indexOf(card)); }
  });
  document.getElementById('c-prev').addEventListener('click', () => go(active - 1));
  document.getElementById('c-next').addEventListener('click', () => go(active + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  addEventListener('resize', () => go(active));
  mark();
})();

(function () {
  const lazy = document.querySelector('video[data-src]');
  if (!lazy || reduceMotion.matches) return;
  const io = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    lazy.src = lazy.dataset.src;
    lazy.play().catch(() => {});
  }, { rootMargin: '300px' });
  io.observe(lazy);
})();
