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
    let size = (100 * (document.documentElement.clientWidth - 32)) / text.getComputedTextLength();
    ctx.font = '800 ' + size + 'px ' + getComputedStyle(text).fontFamily;
    let cap = ctx.measureText('AKIKO').actualBoundingBoxAscent;
    const wide = matchMedia('(min-width: 768px)').matches;
    const heroTop = document.querySelector('.hero-in').offsetTop;
    const room = heroTop - 96 - 12 - meta.offsetHeight - 32;
    if (wide && room > 0 && cap > room) {
      size *= room / cap;
      cap = room;
      ctx.font = '800 ' + size + 'px ' + getComputedStyle(text).fontFamily;
    }
    text.style.fontSize = size + 'px';
    const stem = ctx.measureText('I');
    const block = cap + 12 + meta.offsetHeight;
    const space = heroTop - 72 - block;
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
  status.querySelector('span').textContent = schedule.isOpen ? 'Abierto ahora' : 'Cerrado · déjanos tu mensaje, abrimos ' + schedule.next;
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
  const narrow = matchMedia('(max-width: 899px)');
  const SHEET_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
  const body = overlay.querySelector('.vl-body');
  let isOpen = false;
  let trigger = null;

  grid.innerHTML = VIDEOS.map(v => `<article class="vcard" data-id="${v.id}"><div class="vmedia">` +
    `<button class="vthumb" type="button" data-play aria-label="Ver video: ${v.title}"><img src="${poster(v)}" alt="" width="720" height="1280" loading="lazy">` +
    '<span class="vplay" aria-hidden="true"><svg class="ico"><use href="#i-play"/></svg></span></button>' +
    `<div class="vcap"><p class="cat">${v.cat}</p><h4>${v.title}</h4></div></div><p class="dtext">${v.desc}</p></article>`).join('');

  document.querySelectorAll('.vthumb, .pframe').forEach(box => {
    const img = box.querySelector('img');
    if (img.complete) return;
    box.classList.add('is-loading');
    img.addEventListener('load', () => box.classList.remove('is-loading'), { once: true });
  });

  const cards = [...grid.children];
  const dots = document.createElement('div');
  dots.className = 'vdots';
  dots.innerHTML = VIDEOS.map((v, i) => `<button class="vdot" type="button" aria-label="Video ${i + 1} de ${VIDEOS.length}: ${v.title}"><i></i></button>`).join('');
  grid.after(dots);
  dots.addEventListener('click', e => {
    const dot = e.target.closest('.vdot');
    if (dot) cards[[...dots.children].indexOf(dot)].scrollIntoView({ inline: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
  });

  const preview = document.createElement('video');
  preview.className = 'vlive';
  preview.muted = true;
  preview.loop = true;
  preview.playsInline = true;
  preview.preload = 'metadata';
  preview.setAttribute('aria-hidden', 'true');
  preview.addEventListener('playing', () => preview.classList.add('is-live'));
  let active = 0;
  let inView = false;

  function syncPreview() {
    if (!narrow.matches || reduceMotion.matches || !inView || isOpen) { preview.pause(); return; }
    const thumb = cards[active].querySelector('.vthumb');
    if (preview.parentNode !== thumb) {
      preview.classList.remove('is-live');
      thumb.insertBefore(preview, thumb.querySelector('.vplay'));
      preview.src = `assets/home/videos/${VIDEOS[active].id}.mp4`;
    }
    preview.play().catch(() => {});
  }

  function setActive(i) {
    active = i;
    cards.forEach((card, n) => card.classList.toggle('is-on', n === i));
    [...dots.children].forEach((dot, n) => dot.classList.toggle('is-on', n === i));
    syncPreview();
  }

  const centered = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) setActive(cards.indexOf(entry.target)); });
  }, { root: grid, threshold: 0.6 });
  cards.forEach(card => centered.observe(card));
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; syncPreview(); }).observe(grid);
  narrow.addEventListener('change', syncPreview);
  setActive(0);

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
    syncPreview();
    gsap.fromTo(sheet() ? '.vl-veil' : overlay, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power3.out' });
    if (sheet()) body.animate({ transform: ['translateY(100%)', 'translateY(0)'] }, { duration: 420, easing: SHEET_EASE });
    else if (!reduceMotion.matches) gsap.fromTo(body, { scale: 0.96 }, { scale: 1, duration: 0.2, ease: 'power3.out' });
    $('vl-x').focus();
  }

  function finishClose() {
    overlay.hidden = true;
    body.getAnimations().forEach(a => a.cancel());
    body.style.transform = '';
    gsap.set([overlay, '.vl-veil', body], { clearProps: 'opacity,transform' });
    lenis.start();
    trigger.focus({ preventScroll: true });
    isOpen = false;
    syncPreview();
  }

  function closeVideo() {
    if (!isOpen) return;
    video.pause();
    video.hidden = true;
    if (sheet()) {
      gsap.to('.vl-veil', { opacity: 0, duration: 0.26, ease: 'power3.out' });
      body.animate({ transform: 'translateY(100%)' }, { duration: 260, easing: SHEET_EASE, fill: 'forwards' }).finished.then(finishClose);
    } else {
      gsap.to(overlay, { opacity: 0, duration: 0.2, ease: 'power3.out', onComplete: finishClose });
    }
  }

  let drag = null;
  let dragged = false;
  body.addEventListener('pointerdown', e => {
    if (!narrow.matches || body.scrollTop || e.target.closest('.vl-stage, a, button')) return;
    drag = { y: e.clientY, t: e.timeStamp, dy: 0, v: 0 };
    body.setPointerCapture(e.pointerId);
  });
  body.addEventListener('pointermove', e => {
    if (!drag) return;
    const dy = Math.max(0, e.clientY - drag.y);
    drag.v = (dy - drag.dy) / Math.max(e.timeStamp - drag.t, 1);
    drag.dy = dy;
    drag.t = e.timeStamp;
    body.style.transform = `translateY(${dy}px)`;
  });
  function endDrag() {
    if (!drag) return;
    const { dy, v } = drag;
    drag = null;
    dragged = dy > 4;
    setTimeout(() => { dragged = false; });
    if (dy > 120 || v > 0.11) { closeVideo(); return; }
    body.animate({ transform: 'translateY(0)' }, { duration: 260, easing: SHEET_EASE, fill: 'forwards' }).finished.then(() => {
      body.getAnimations().forEach(a => a.cancel());
      body.style.transform = '';
    });
  }
  body.addEventListener('pointerup', endDrag);
  body.addEventListener('pointercancel', endDrag);

  const sheet = () => narrow.matches && !reduceMotion.matches;

  grid.addEventListener('click', e => {
    const button = e.target.closest('[data-play]');
    if (button) openVideo(button);
  });
  $('vl-x').addEventListener('click', closeVideo);
  overlay.addEventListener('click', e => { if (!dragged && !e.target.closest('.vl-info, .vl-stage, .vl-x')) closeVideo(); });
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

(function () {
  const video = document.querySelector('.hero-video');
  const toggle = document.getElementById('hero-toggle');
  function sync() {
    const paused = video.paused;
    toggle.setAttribute('aria-label', paused ? 'Reproducir video' : 'Pausar video');
    toggle.querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause');
  }
  ['play', 'pause'].forEach(type => video.addEventListener(type, sync));
  toggle.addEventListener('click', () => {
    if (video.paused) {
      delete video.dataset.manual;
      video.play().catch(() => {});
    } else {
      video.dataset.manual = '1';
      video.pause();
    }
  });
  if (reduceMotion.matches) {
    video.removeAttribute('autoplay');
    video.dataset.manual = '1';
    video.pause();
  }
  sync();
})();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  const titles = gsap.utils.toArray('.title.rv');
  titles.forEach(title => {
    const text = title.textContent;
    title.setAttribute('aria-label', text);
    title.replaceChildren(...text.split(/\s+/).flatMap((word, i) => {
      const outer = Object.assign(document.createElement('span'), { className: 'w' });
      outer.setAttribute('aria-hidden', 'true');
      outer.append(document.createElement('span'));
      outer.firstChild.textContent = word;
      return i ? [' ', outer] : [outer];
    }));
    gsap.from(title.querySelectorAll('.w > span'), {
      yPercent: 110, duration: 0.7, stagger: 0.06, ease: 'power3.out',
      scrollTrigger: { trigger: title, start: 'top 85%', once: true }
    });
  });
  return () => titles.forEach(title => { title.textContent = title.getAttribute('aria-label'); title.removeAttribute('aria-label'); });
});

mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
  stacks.forEach((section, i) => {
    if (!stacks[i + 1]) return;
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: stacks[i + 1], start: 'top bottom', end: 'top 20%', scrub: true }
    })
      .fromTo(section, { scale: 1, transformOrigin: '50% 100%' }, { scale: 0.92 }, 0)
      .fromTo(section, { '--dim': 0 }, { '--dim': 0.35 }, 0);
  });
  return () => gsap.set(stacks, { clearProps: 'transform,--dim' });
});

mm.add('(hover: none) and (prefers-reduced-motion: no-preference)', () => {
  gsap.utils.toArray('.dcard .pframe').forEach(frame => {
    gsap.from(frame, {
      transformPerspective: 900, rotationX: 14, y: 32, opacity: 0, duration: 0.7, ease: 'power3.out',
      scrollTrigger: { trigger: frame, start: 'top 85%', once: true }
    });
  });
});

mm.add('(prefers-reduced-motion: no-preference)', () => {
  gsap.from('#notch', { yPercent: -100, duration: 0.5, ease: 'expo.out' });

  const title = SplitText.create('#hero-title', { type: 'words,chars' });
  gsap.from(title.chars, { y: 20, opacity: 0, duration: 0.6, stagger: 0.018, ease: 'power3.out', delay: 0.2 });

  const video = document.querySelector('.hero-video');

  const resume = () => { if (video.paused && !video.dataset.manual) video.play().catch(() => {}); };
  ['touchstart', 'scroll'].forEach(type => addEventListener(type, resume, { once: true, passive: true }));

  ScrollTrigger.create({ trigger: '#inicio', start: 'top top', end: 'bottom top', onLeave: () => video.pause(), onEnterBack: resume });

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
