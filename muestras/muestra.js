const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;

const lista = document.querySelector('[data-servicios]');
const pedir = document.querySelector('[data-pedir]');
const barra = document.querySelector('[data-barra]');

function rodar(num, valor) {
  const viejo = num.firstElementChild;
  const nuevo = document.createElement('span');
  nuevo.textContent = valor;
  num.append(nuevo);
  if (reducir) { viejo.remove(); return; }
  const opciones = { duration: 250, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' };
  viejo.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], opciones).finished.then(() => viejo.remove());
  nuevo.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], opciones);
}

if (lista && pedir) {
  lista.addEventListener('click', (e) => {
    const boton = e.target.closest('button[aria-pressed]');
    if (!boton) return;
    boton.setAttribute('aria-pressed', String(boton.getAttribute('aria-pressed') !== 'true'));
    const elegidos = [...lista.querySelectorAll('button[aria-pressed="true"]')].map((b) => b.dataset.s);
    const texto = elegidos.length
      ? `Hola, quiero ${pedir.dataset.verbo}: ${elegidos.join(', ')}.`
      : 'Hola, vi su página y quiero información.';
    pedir.href = `${pedir.dataset.wa}?text=${encodeURIComponent(texto)}`;
    barra.href = pedir.href;
    document.querySelectorAll('[data-cuenta]').forEach((el) => {
      el.querySelector('[data-lbl]').textContent = elegidos.length === 1 ? 'elegido' : 'elegidos';
      rodar(el.querySelector('.num'), elegidos.length);
    });
    barra.classList.toggle('on', elegidos.length > 0);
  });
}

const cab = document.querySelector('[data-cab]');
addEventListener('scroll', () => cab.classList.toggle('sol', scrollY > 100), { passive: true });

function entrada() {
  if (reducir) {
    gsap.from('.portada > *', { opacity: 0, duration: 0.2, clearProps: 'all' });
    return;
  }
  gsap.timeline()
    .from('.p-img', { clipPath: 'inset(50% 0 50% 0)', duration: 1, ease: 'power4.inOut', clearProps: 'clipPath' }, 0)
    .from('.p-img img', { scale: 1.25, duration: 1, ease: 'power4.inOut', clearProps: 'transform' }, 0)
    .from('.sello', { scale: 0.6, rotate: -90, opacity: 0, duration: 0.9, ease: 'back.out(1.7)', clearProps: 'all' }, 0.7)
    .from('[data-e]', { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, clearProps: 'all' }, 0.4);
  SplitText.create('.nombre', {
    type: 'lines,words,chars',
    mask: 'lines',
    autoSplit: true,
    onSplit: (self) => gsap.from(self.chars, { yPercent: 110, duration: 0.8, ease: 'power4.out', stagger: 0.025, delay: 0.2 }),
  });
  gsap.to('.sello-t', { rotation: 360, duration: 20, ease: 'none', repeat: -1 });
  const giro = gsap.getTweensOf('.sello-t')[0];
  const sello = document.querySelector('.sello');
  sello.addEventListener('mouseenter', () => gsap.to(giro, { timeScale: 6, duration: 0.5 }));
  sello.addEventListener('mouseleave', () => gsap.to(giro, { timeScale: 1, duration: 0.5 }));
}

function portadaScrub() {
  const scrollTrigger = { trigger: '.portada', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('[data-par]', { y: 80, ease: 'none', scrollTrigger });
  gsap.to('.nombre', { xPercent: -6, ease: 'none', scrollTrigger });
}

function cinta() {
  const pista = document.querySelector('[data-cinta]');
  const envolver = gsap.utils.wrap(-50, 0);
  let x = 0;
  let sentido = -1;
  let factor = 1;
  ScrollTrigger.create({
    onUpdate: (self) => {
      sentido = self.direction === 1 ? -1 : 1;
      factor = 1 + Math.min(Math.abs(self.getVelocity()) / 300, 6);
    },
  });
  gsap.ticker.add((_, delta) => {
    factor += (1 - factor) * 0.05;
    x = envolver(x + sentido * 0.012 * delta * factor);
    gsap.set(pista, { xPercent: x });
  });
}

function aparecer() {
  document.querySelectorAll('[data-in]').forEach((seccion) => {
    gsap.from(seccion.querySelectorAll('[data-i]'), {
      y: 28, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, clearProps: 'all',
      scrollTrigger: { trigger: seccion, start: 'top 80%', once: true },
    });
  });
  gsap.from('[data-card]', {
    rotate: 6, y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', clearProps: 'all',
    scrollTrigger: { trigger: '.ubi', start: 'top 70%', once: true },
  });
}

function pila() {
  const tarjetas = gsap.utils.toArray('[data-tarj]');
  tarjetas.slice(0, -1).forEach((tarjeta, i) => {
    const scrollTrigger = { trigger: tarjetas[i + 1], start: 'top bottom', end: 'top top', scrub: true };
    const dentro = tarjeta.querySelector('.tarj-in');
    gsap.to(dentro, { scale: 0.92, ease: 'none', scrollTrigger });
    gsap.fromTo(dentro, { '--velo': 0 }, { '--velo': 0.4, ease: 'none', scrollTrigger });
  });
}

function opiniones() {
  const nota = document.querySelector('[data-nota]');
  const estrellas = document.querySelector('[data-estrellas]');
  const hueco = estrellas.parentElement.style.getPropertyValue('--x');
  const cuenta = { v: 0 };
  gsap.timeline({ scrollTrigger: { trigger: '.op', start: 'top 80%', once: true } })
    .fromTo(cuenta, { v: 0 }, { v: Number(nota.dataset.nota), duration: 1.2, ease: 'power2.out', onUpdate: () => { nota.textContent = cuenta.v.toFixed(1); } }, 0)
    .fromTo(estrellas, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: `inset(0 ${hueco} 0 0)`, duration: 1.2, ease: 'power2.out' }, 0);
}

function fotoFlotante() {
  const flota = document.querySelector('[data-flota]');
  flota.hidden = false;
  const mueveX = gsap.quickTo(flota, 'x', { duration: 0.4, ease: 'power3' });
  const mueveY = gsap.quickTo(flota, 'y', { duration: 0.4, ease: 'power3' });
  lista.addEventListener('mousemove', (e) => {
    mueveX(e.clientX - 130);
    mueveY(e.clientY - 160);
    const fila = e.target.closest('.sv');
    if (fila) flota.dataset.f = fila.dataset.f;
  });
  lista.addEventListener('mouseenter', () => flota.classList.add('on'));
  lista.addEventListener('mouseleave', () => flota.classList.remove('on'));
}

function cursor() {
  const punto = document.createElement('div');
  punto.className = 'cur';
  punto.setAttribute('aria-hidden', 'true');
  punto.textContent = 'Tocar';
  document.body.append(punto);
  const mueveX = gsap.quickTo(punto, 'x', { duration: 0.25, ease: 'power3' });
  const mueveY = gsap.quickTo(punto, 'y', { duration: 0.25, ease: 'power3' });
  addEventListener('mousemove', (e) => {
    mueveX(e.clientX);
    mueveY(e.clientY);
    punto.classList.toggle('grande', !!e.target.closest('[data-cur]'));
  }, { passive: true });
}

function magnetico() {
  document.querySelectorAll('[data-mag]').forEach((boton) => {
    const mueveX = gsap.quickTo(boton, 'x', { duration: 0.3, ease: 'power3' });
    const mueveY = gsap.quickTo(boton, 'y', { duration: 0.3, ease: 'power3' });
    const limite = gsap.utils.clamp(-10, 10);
    boton.addEventListener('mousemove', (e) => {
      const caja = boton.getBoundingClientRect();
      mueveX(limite((e.clientX - caja.left - caja.width / 2) * 0.25));
      mueveY(limite((e.clientY - caja.top - caja.height / 2) * 0.25));
    });
    boton.addEventListener('mouseleave', () => gsap.to(boton, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1,0.4)' }));
  });
}

function suave() {
  const lenis = new Lenis({ autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((tiempo) => lenis.raf(tiempo * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener('click', (e) => {
    const enlace = e.target.closest('a[href^="#"]');
    const destino = enlace && enlace.getAttribute('href').length > 1 && document.querySelector(enlace.getAttribute('href'));
    if (!destino) return;
    e.preventDefault();
    lenis.scrollTo(destino, { offset: -60 });
  });
}

if (window.gsap && window.ScrollTrigger && window.SplitText) {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  entrada();
  if (!reducir) {
    portadaScrub();
    cinta();
    aparecer();
    pila();
    opiniones();
    if (fino) {
      fotoFlotante();
      cursor();
      magnetico();
      if (window.Lenis) suave();
    }
  }
}
