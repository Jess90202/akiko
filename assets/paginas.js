mm.add({ motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' }, ctx => {
  const { reduce } = ctx.conditions;
  const q = sel => document.querySelector(sel);
  const all = sel => gsap.utils.toArray(sel);
  const ease = 'power3.out';
  const steps = all('.p-steps li');

  if (reduce) {
    steps.forEach(li => li.classList.add('is-on'));
    return;
  }

  const hero = q('.p-hero');
  if (hero) {
    const h1 = hero.querySelector('h1');
    const pose = hero.querySelector('.p-pose');
    const ring = hero.querySelector('.p-ring');
    const poseImg = hero.querySelector('.p-pose img');

    SplitText.create(h1, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'p-line',
      autoSplit: true,
      onSplit(self) {
        gsap.set(h1, { opacity: 1 });
        return gsap.from(self.lines, { yPercent: 100, duration: 0.8, stagger: 0.08, ease });
      }
    });
    gsap.fromTo(all('.p-fade'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, delay: 0.5, ease });

    if (pose) {
      gsap.fromTo(pose, { scale: 0.95, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease });
      const scrub = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to(poseImg, { yPercent: -8, ease: 'none', scrollTrigger: scrub });
      gsap.to(ring, { rotation: 20, ease: 'none', scrollTrigger: scrub });
    }
  }

  const phrase = q('.p-phrase p');
  if (phrase) {
    SplitText.create(phrase, {
      type: 'words',
      autoSplit: true,
      onSplit(self) {
        return gsap.fromTo(self.words, { opacity: 0.25 }, {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: phrase, start: 'top 80%', end: 'bottom 50%', scrub: true }
        });
      }
    });
  }

  all('.p-inc li').forEach(li => {
    gsap.timeline({ scrollTrigger: { trigger: li, start: 'top 88%', once: true } })
      .from(li, { opacity: 0, y: 24, duration: 0.6, ease })
      .fromTo(li, { '--line': 0 }, { '--line': 1, duration: 0.8, ease }, 0);
  });

  const list = q('.p-steps');
  if (list) {
    ScrollTrigger.create({
      trigger: list,
      start: 'top 75%',
      end: 'bottom 60%',
      scrub: true,
      animation: gsap.fromTo(list, { '--p': 0 }, { '--p': 1, ease: 'none' }),
      onUpdate: self => steps.forEach((li, i) => li.classList.toggle('is-on', self.progress >= i / (steps.length - 1)))
    });
  }

  const ac = new AbortController();
  all('.p-faq details').forEach(item => {
    const body = item.querySelector('summary + p');
    item.querySelector('summary').addEventListener('click', e => {
      e.preventDefault();
      gsap.killTweensOf(body);
      if (item.open && !item.classList.contains('is-closing')) {
        item.classList.add('is-closing');
        gsap.to(body, {
          height: 0, paddingBottom: 0, opacity: 0, duration: 0.25, ease,
          onComplete() {
            item.open = false;
            item.classList.remove('is-closing');
            gsap.set(body, { clearProps: 'height,paddingBottom,opacity' });
          }
        });
        return;
      }
      item.classList.remove('is-closing');
      item.open = true;
      gsap.fromTo(body, { height: 0, paddingBottom: 0, opacity: 0 }, { height: 'auto', paddingBottom: 20, opacity: 1, duration: 0.25, ease, clearProps: 'height,paddingBottom,opacity' });
    }, { signal: ac.signal });
  });

  const card = q('.p-cta-card');
  if (card) gsap.from(card, { scale: 0.95, opacity: 0, duration: 0.7, ease, scrollTrigger: { trigger: card, start: 'top 85%', once: true } });

  return () => ac.abort();
});

document.fonts.ready.then(() => ScrollTrigger.refresh());
