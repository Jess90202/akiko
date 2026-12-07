const heroMask = (function () {
  const svg = document.getElementById('hero-mask');
  const text = svg.querySelector('text');
  const meta = document.querySelector('.hero-top');
  const ctx = document.createElement('canvas').getContext('2d');
  const I = 2;
  let origin = { x: 0, y: 0 };
  let ink = { w: 1, h: 1 };
  function fit() {
    text.style.fontSize = '100px';
    const size = (100 * (document.documentElement.clientWidth - 32)) / text.getComputedTextLength();
    text.style.fontSize = size + 'px';
    ctx.font = '800 ' + size + 'px ' + getComputedStyle(text).fontFamily;
    const cap = ctx.measureText('AKIKO').actualBoundingBoxAscent;
    const stem = ctx.measureText('I');
    const wide = matchMedia('(min-width: 768px)').matches;
    const block = cap + 12 + meta.offsetHeight;
    const space = document.querySelector('.hero-in').offsetTop - 72 - block;
    const baseline = (wide ? 96 : 72 + Math.max(space, 0) / 2) + cap;
    text.setAttribute('y', baseline);
    meta.style.top = baseline + 12 + 'px';
    const box = text.getExtentOfChar(I);
    origin = { x: box.x + box.width / 2, y: baseline - cap / 2 };
    ink = { w: stem.actualBoundingBoxLeft + stem.actualBoundingBoxRight, h: cap };
  }
  function zoom() {
    const w = svg.clientWidth;
    const h = svg.clientHeight;
    return 2.4 * Math.max(Math.max(origin.x, w - origin.x) / ink.w, Math.max(origin.y, h - origin.y) / ink.h);
  }
  function transformOrigin() { return origin.x + 'px ' + origin.y + 'px'; }
  fit();
  document.fonts.ready.then(fit);
  addEventListener('resize', fit);
  return { svg, zoom, transformOrigin };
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
    { id: 'akiko-resenas-03', title: 'Reseñas en Google', cat: 'Restaurantes', desc: 'Más estrellas en Google para que te encuentren primero.', demo: '' },
    { id: 'akiko-menu-qr-06', title: 'Menú QR', cat: 'Restaurantes', desc: 'Tu carta con fotos y precios siempre al día, sin imprimir.', demo: 'demos/menu-qr/' },
    { id: 'akiko-citas-02', title: 'Akiko Citas', cat: 'Citas y lealtad', desc: 'Cada mañana te dice a quién escribirle y te deja el WhatsApp listo.', demo: 'demos/citas/' },
    { id: 'akiko-lealtad-04', title: 'Akiko Lealtad', cat: 'Citas y lealtad', desc: 'Tarjeta de sellos en el celular: tus clientes vuelven por su premio.', demo: 'demos/lealtad/' }
  ];
  const $ = id => document.getElementById(id);
  const poster = v => `assets/home/posters/${v.id}.webp`;
  const grid = $('vgrid');
  const overlay = $('vlay');
  const video = $('vl-video');
  let isOpen = false;
  let trigger = null;

  grid.innerHTML = VIDEOS.map(v => `<article class="vcard" data-id="${v.id}">` +
    `<button class="vthumb" type="button" data-play aria-label="Ver video: ${v.title}"><img src="${poster(v)}" alt="" width="720" height="1280" loading="lazy">` +
    '<span class="vplay" aria-hidden="true"><svg class="ico"><use href="#i-play"/></svg></span></button>' +
    `<p class="cat">${v.cat}</p><h4>${v.title}</h4><p class="dtext">${v.desc}</p></article>`).join('');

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
    const v = VIDEOS.find(x => x.id === button.closest('.vcard').dataset.id);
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

  grid.addEventListener('click', e => {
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

document.fonts.ready.then(() => ScrollTrigger.refresh());

(function () {
  const progress = document.getElementById('progress');
  lenis.on('scroll', ({ progress: p }) => { progress.style.transform = 'scaleX(' + p + ')'; });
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
    const card = e.target.closest('.prow, .dcard');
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

mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
  const ac = new AbortController();
  const opts = { signal: ac.signal };
  const cards = gsap.utils.toArray('.dcard');
  cards.forEach(card => {
    const img = card.querySelector('.pframe img');
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.3, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.3, ease: 'power3.out' });
    gsap.set(card, { transformPerspective: 900 });
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 12);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
    }, opts);
    card.addEventListener('pointerenter', () => gsap.to(img, { scale: 1.04, duration: 0.3, ease: 'power3.out' }), opts);
    card.addEventListener('pointerleave', () => {
      rx(0);
      ry(0);
      gsap.to(img, { scale: 1, duration: 0.3, ease: 'power3.out' });
    }, opts);
  });
  return () => { ac.abort(); gsap.set(cards, { clearProps: 'transform' }); gsap.set('.dcard .pframe img', { clearProps: 'transform' }); };
});

if (reduceMotion.matches) {
  document.querySelectorAll('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
}

mm.add('(prefers-reduced-motion: no-preference)', () => {
  gsap.from('#notch', { yPercent: -100, duration: 0.5, ease: 'expo.out' });

  const title = SplitText.create('#hero-title', { type: 'words,chars' });
  gsap.from(title.chars, { y: 20, opacity: 0, duration: 0.6, stagger: 0.018, ease: 'power3.out', delay: 0.2 });

  const video = document.querySelector('.hero-video');

  const retryPlay = () => { if (video.paused) video.play().catch(() => {}); };
  ['touchstart', 'scroll'].forEach(type => addEventListener(type, retryPlay, { once: true, passive: true }));

  ScrollTrigger.create({ trigger: '#inicio', start: 'top top', end: 'bottom top', onLeave: () => video.pause(), onEnterBack: () => video.play().catch(() => {}) });

  gsap.timeline({
    defaults: { ease: 'none', force3D: true },
    scrollTrigger: { trigger: '.hero-stage', start: 'top top', end: 'bottom 200%', scrub: true, invalidateOnRefresh: true }
  })
    .to('.hero-top, .hero-in', { autoAlpha: 0, y: -20, duration: 0.15 }, 0)
    .fromTo(heroMask.svg, { scale: 1, transformOrigin: () => heroMask.transformOrigin() }, { scale: () => heroMask.zoom(), force3D: false, duration: 0.85 }, 0.15);

  gsap.utils.toArray(matchMedia('(min-width: 768px)').matches ? '[data-par]' : []).forEach(el => {
    const section = el.closest('section');
    const travel = () => ((innerHeight + section.offsetHeight) / 2) * parseFloat(el.dataset.par);
    gsap.fromTo(el, { y: () => travel() }, {
      y: () => -travel(),
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
    });
  });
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
  const timeline = document.querySelector('.timeline');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  timeline.classList.add('tl-wait');
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    timeline.classList.remove('tl-wait');
    observer.disconnect();
  }, { threshold: 0.3 }).observe(timeline);
})();
