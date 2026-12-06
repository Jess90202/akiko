(function () {
  function turn(card, on) {
    const front = card.querySelector('.flip-front');
    const back = card.querySelector('.flip-back');
    const btn = card.querySelector('.flip-btn');
    card.classList.toggle('is-flipped', on);
    card.classList.toggle('is-shut', !on && card.matches(':hover'));
    btn.setAttribute('aria-expanded', String(on));
    back.inert = !on;
    front.inert = on;
    (on ? back.querySelector('a[href], button') : btn).focus({ preventScroll: true });
  }

  document.addEventListener('click', e => {
    const card = e.target.closest('.flip');
    if (!card) return;
    if (e.target.closest('.flip-back-btn')) { turn(card, false); return; }
    if (card.classList.contains('is-flipped')) return;
    const other = document.querySelector('.flip.is-flipped');
    if (other) turn(other, false);
    turn(card, true);
  });

  document.addEventListener('keydown', e => {
    const card = document.querySelector('.flip.is-flipped');
    if (e.key === 'Escape' && card && card.contains(document.activeElement)) turn(card, false);
  });

  document.addEventListener('pointerout', e => {
    const card = e.target.closest('.flip.is-shut');
    if (card && !card.contains(e.relatedTarget)) card.classList.remove('is-shut');
  });
})();
