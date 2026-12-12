
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const rails = $$('.mz-rail');
  function railState(rail) {
    const max = rail.scrollWidth - rail.clientWidth - 2;
    const btns = $$(`[data-mzrail="${rail.id}"]`);
    const box = btns.length ? btns[0].parentElement : null;
    const scrollable = max > 0;
    if (box) box.hidden = !scrollable;
    if (scrollable) rail.setAttribute('tabindex', '0'); else rail.removeAttribute('tabindex');
    btns.forEach(b => { b.disabled = b.dataset.dir === '-1' ? rail.scrollLeft <= 2 : rail.scrollLeft >= max; });
  }
  function step(rail, dir) {
    const card = $('.mz-card', rail);
    if (!card) return;
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 24;
    rail.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: mqReduce.matches ? 'auto' : 'smooth' });
  }
  rails.forEach(rail => {
    rail.addEventListener('scroll', () => railState(rail), { passive: true });
    rail.addEventListener('keydown', e => {
      if (e.target !== rail) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(rail, e.key === 'ArrowRight' ? 1 : -1); }
    });
    railState(rail);
  });
  $$('[data-mzrail]').forEach(b => b.addEventListener('click', () => {
    const rail = document.getElementById(b.dataset.mzrail);
    if (rail) step(rail, Number(b.dataset.dir));
  }));
  addEventListener('resize', () => rails.forEach(railState));
  addEventListener('load', () => rails.forEach(railState));
  if (!mqReduce.matches && 'IntersectionObserver' in window) {
    const items = $$('.mz-hd, .mz-tile, .mz-card, .mz-box, .mz-arch a, .mz-dict .mz-wrap > *');
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        obs.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(el => {
      el.classList.add('mz-rv');
      el.addEventListener('focusin', () => el.classList.add('in'));
      obs.observe(el);
    });
    mqReduce.addEventListener('change', () => { if (mqReduce.matches) items.forEach(el => el.classList.add('in')); });
  }
})();
