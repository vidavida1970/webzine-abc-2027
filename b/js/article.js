
(() => {
  const bar = document.querySelector('.rbar');
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const els = document.querySelectorAll('.rv, .num');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    els.forEach(el => io.observe(el));
  } else els.forEach(el => el.classList.add('in'));
  document.querySelectorAll('[data-act=print]').forEach(b => b.addEventListener('click', () => { try { print(); } catch (e) {} }));
  document.querySelectorAll('[data-act=copy]').forEach(b => b.addEventListener('click', () => {
    b.textContent = '주소를 복사했습니다(시안)';
  }));
  const f = document.querySelector('.askbox form');
  if (f) f.addEventListener('submit', e => {
    e.preventDefault();
    f.querySelector('.row span').textContent = '시안 화면이라 질문은 보내지 않습니다.';
  });
})();
