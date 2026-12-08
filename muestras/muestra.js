const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;

const lista = document.querySelector('[data-servicios]');
const pedir = document.querySelector('[data-pedir]');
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
  });
}

if (!reducir && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const observador = new IntersectionObserver((entradas) => {
    entradas.filter((en) => en.isIntersecting).forEach((en, i) => {
      en.target.style.transitionDelay = `${i * 70}ms`;
      en.target.classList.add('in');
      observador.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-r]').forEach((el) => {
    el.classList.add('rv');
    observador.observe(el);
  });
}

const foto = document.querySelector('[data-zoom]');
if (foto && !reducir) {
  const zona = foto.parentElement;
  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    const r = zona.getBoundingClientRect();
    const avance = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
    foto.style.transform = `scale(${1 + 0.06 * avance})`;
  };
  addEventListener('scroll', () => {
    if (!pendiente) {
      pendiente = true;
      requestAnimationFrame(pintar);
    }
  }, { passive: true });
  pintar();
}
