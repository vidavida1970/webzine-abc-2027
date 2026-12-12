
{
  const sec = document.querySelector('.hero-b2');
  if (sec) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
    let ticking = false;
    const update = () => {
      ticking = false;
      const run = sec.offsetHeight - innerHeight;
      if (reduce.matches || run < 40) { sec.style.setProperty('--t', 1); return; }
      const p = Math.min(Math.max(-sec.getBoundingClientRect().top / run, 0), 1);
      const t = Math.min(Math.max((p - .1) / .65, 0), 1);
      sec.style.setProperty('--t', ease(t).toFixed(4));
    };
    const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    reduce.addEventListener('change', ask);
    const still = new URLSearchParams(location.search).get('t');
    if (still !== null) { sec.style.setProperty('--t', still); } else update();
  }
}
