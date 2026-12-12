
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const body = document.body;
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const reduce = () => mqReduce.matches;
  const mqMobile = matchMedia('(max-width: 1024px)');
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {  } },
  };
  root.classList.add('js');
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), 3600);
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-toast]');
    if (t) { e.preventDefault(); toast(t.dataset.toast); return; }
    const a = e.target.closest('a[href="#"]');
    if (!a) return;
    e.preventDefault();
    toast('외부 페이지로 이동합니다');
  });
  const hd = $('#hd');
  const goTop = $('#goTop');
  const evt = $('#evt');
  const heroEl = $('.hero');
  function headerTick() {
    const y = window.scrollY;
    hd.classList.toggle('scrolled', y > 0);
    goTop.classList.toggle('show', y > 400);
    evt.classList.toggle('ready', y > heroEl.offsetHeight * 0.5);
  }
  const gnb = $('.gnb');
  gnb.addEventListener('keydown', e => { if (e.key === 'Escape') gnb.classList.add('drop-off'); });
  gnb.addEventListener('mouseleave', () => gnb.classList.remove('drop-off'));
  gnb.addEventListener('focusout', e => { if (!gnb.contains(e.relatedTarget)) gnb.classList.remove('drop-off'); });
  gnb.addEventListener('focusin', e => { if (e.target.matches('.gi > a')) gnb.classList.remove('drop-off'); });
  const navLinks = $$('.gnb .gi > a');
  function markNav(id) {
    navLinks.forEach(a => {
      const on = a.dataset.sec === id;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    const secObs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) markNav(e.target.dataset.sec); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('[data-sec]').filter(el => el.tagName !== 'A').forEach(s => secObs.observe(s));
  }
  const mnav = $('#mnav');
  const menuBtn = $('#menuBtn');
  const behind = () => [$('#main'), $('#ft'), $('#fl'), $('#evt')];
  function setMenu(open, focusBack = true) {
    body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? '전체 메뉴 닫기' : '전체 메뉴 열기');
    mnav.inert = !open;
    mnav.setAttribute('aria-hidden', String(!open));
    behind().forEach(el => { if (el) el.inert = open; });
    if (open) {
      closeSearch(false);
      setTimeout(() => { const first = $('a', mnav); if (first) first.focus({ preventScroll: true }); }, 60);
    } else if (focusBack) {
      menuBtn.focus();
    }
  }
  const menuOpen = () => body.classList.contains('menu-open');
  menuBtn.addEventListener('click', () => setMenu(!menuOpen()));
  $$('a', mnav).forEach(a => a.addEventListener('click', () => setMenu(false, false)));
  mqMobile.addEventListener('change', e => { if (!e.matches && menuOpen()) setMenu(false, false); });
  const search = $('#search');
  const q = $('#q');
  const qres = $('#qres');
  const searchBtn = $('#searchBtn');
  const arts = (window.CHULPAN && window.CHULPAN.articles) || [];
  const index = $$('[data-find]').map(el => ({
    el,
    title: (($('h3', el) || $('b', el) || {}).textContent || '').trim(),
    corner: (($('.lab', el) || {}).textContent || '').replace(/\s+/g, ' ').trim(),
    text: el.textContent.replace(/\s+/g, ' '),
  }));
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function hl(s, k) {
    const i = s.toLowerCase().indexOf(k.toLowerCase());
    return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + k.length)) + '</mark>' + esc(s.slice(i + k.length));
  }
  function runSearch() {
    const k = q.value.trim();
    qres.innerHTML = '';
    if (!k) return;
    if (arts.length) {
      const kl = k.toLowerCase();
      const found = arts.filter(a => [a.title, a.corner, a.bname, a.summary, a.tags.join(' '), a.kw].join(' ').toLowerCase().includes(kl)).slice(0, 8);
      if (!found.length) {
        qres.innerHTML = '<li class="none">이번 호에서 찾지 못했습니다. 지난 호에서 찾으려면 「지난 호 보기」를 이용하세요.</li>';
        return;
      }
      found.forEach(a => {
        const li = document.createElement('li');
        const l = document.createElement('a');
        l.href = a.url;
        l.innerHTML = `<small>${esc(a.bname)} · ${esc(a.corner)}</small><span>${hl(a.title, k)}</span>`;
        li.appendChild(l);
        qres.appendChild(li);
      });
      return;
    }
    const hits = index.filter(x => x.text.toLowerCase().includes(k.toLowerCase())).slice(0, 8);
    if (!hits.length) {
      qres.innerHTML = '<li class="none">이번 호에서 찾지 못했습니다. 지난 호에서 찾으려면 「지난 호 보기」를 이용하세요.</li>';
      return;
    }
    hits.forEach(x => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = `<small>${esc(x.corner)}</small><span>${hl(x.title, k)}</span>`;
      b.addEventListener('click', () => {
        closeSearch(false);
        x.el.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'center', inline: 'nearest' });
        const link = $('h3 a, a, summary', x.el);
        if (link) link.focus({ preventScroll: true });
        x.el.classList.add('hit');
        setTimeout(() => x.el.classList.remove('hit'), 1800);
      });
      li.appendChild(b);
      qres.appendChild(li);
    });
  }
  function openSearch() {
    search.hidden = false;
    hd.classList.add('solid');
    searchBtn.setAttribute('aria-expanded', 'true');
    q.focus();
  }
  function closeSearch(focusBack = true) {
    if (search.hidden) return;
    search.hidden = true;
    hd.classList.remove('solid');
    searchBtn.setAttribute('aria-expanded', 'false');
    if (focusBack) searchBtn.focus();
  }
  searchBtn.addEventListener('click', () => {
    if (menuOpen()) setMenu(false, false);
    if (search.hidden) openSearch(); else closeSearch();
  });
  $('#searchClose').addEventListener('click', () => closeSearch());
  q.addEventListener('input', runSearch);
  const SPEED = 800;
  const DELAY = 5000;
  const SWIPE = 50;
  const hero = $('.hero');
  const slidesEl = $('#slides');
  const slides = $$('.slide', slidesEl);
  const N = slides.length;
  const ring = $('#ring');
  const ringCur = $('#ringCur');
  const playBtn = $('#slPlay');
  const status = $('#slStatus');
  let cur = 0;
  let playing = !reduce();
  let hold = false;
  let busy = false;
  let autoT;
  let endT;
  function ringRun() {
    ring.classList.remove('run', 'hold');
    void ring.offsetWidth; // 링 애니메이션을 처음부터 다시
    if (playing && !reduce()) ring.classList.add('run');
    if (hold) ring.classList.add('hold');
  }
  function schedule() {
    clearTimeout(autoT);
    if (playing && !hold) autoT = setTimeout(() => go(1), DELAY);
  }
  function setPlayUi() {
    playBtn.classList.toggle('paused', !playing);
    playBtn.setAttribute('aria-label', playing ? '자동 넘김 멈추기' : '자동 넘김 시작');
  }
  function go(dir, user = false) {
    if (busy) return;
    busy = true;
    clearTimeout(autoT);
    const prev = cur;
    cur = (cur + dir + N) % N;
    slides.forEach((s, i) => {
      const on = i === cur;
      s.classList.toggle('is-active', on);
      s.inert = !on;
      s.setAttribute('aria-hidden', String(!on));
    });
    const next = slides[cur];
    const img = $('.slide-img', next);
    img.style.transition = 'none';
    next.classList.remove('is-zoom');
    void img.offsetWidth;
    img.style.transition = '';
    next.classList.add('is-zoom');
    $$('.slide-txt', slidesEl).forEach(t => t.classList.remove('is-on'));
    ring.classList.remove('run');
    ringCur.textContent = String(cur + 1).padStart(2, '0');
    if (user) status.textContent = `${N}장 중 ${cur + 1}번째: ${$('.slide-tit', next).textContent}`;
    endT = setTimeout(() => {
      busy = false;
      slides[prev].classList.remove('is-zoom');
      $('.slide-txt', next).classList.add('is-on');
      ringRun();
      schedule();
    }, reduce() ? 0 : SPEED);
  }
  function setPlaying(on) {
    playing = on;
    setPlayUi();
    ringRun();
    if (on) schedule(); else clearTimeout(autoT);
  }
  function setHold(on) {
    if (hold === on) return;
    hold = on;
    ring.classList.toggle('hold', on);
    if (on) clearTimeout(autoT);
    else { ringRun(); schedule(); }
  }
  $('#slPrev').addEventListener('click', () => go(-1, true));
  $('#slNext').addEventListener('click', () => go(1, true));
  playBtn.addEventListener('click', () => {
    if (!playing) { hold = false; ring.classList.remove('hold'); }
    setPlaying(!playing);
  });
  hero.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && e.target !== playBtn) setHold(true); });
  hero.addEventListener('focusout', e => { if (!hero.contains(e.relatedTarget)) setHold(false); });
  document.addEventListener('visibilitychange', () => setHold(document.hidden || hero.contains(document.activeElement)));
  let dragX = null;
  let swiped = false;
  slidesEl.addEventListener('pointerdown', e => { if (e.button === 0) { dragX = e.clientX; swiped = false; } });
  slidesEl.addEventListener('pointerup', e => {
    if (dragX === null) return;
    const dx = e.clientX - dragX;
    dragX = null;
    if (Math.abs(dx) > SWIPE) { swiped = true; go(dx < 0 ? 1 : -1, true); }
  });
  slidesEl.addEventListener('pointercancel', () => { dragX = null; });
  slidesEl.addEventListener('click', e => { if (swiped) { e.preventDefault(); e.stopPropagation(); swiped = false; } }, true);
  slidesEl.addEventListener('dragstart', e => e.preventDefault());
  setPlayUi();
  ringRun();
  schedule();
  mqReduce.addEventListener('change', () => { if (reduce()) setPlaying(false); });
  const fades = [];
  if (!reduce()) {
    $$('[data-fade]').forEach(el => {
      const dx = el.dataset.fade === 'left' ? -100 : 100;
      const f = { el, zone: 'before' };
      el.classList.add('fade-h');
      f.show = () => {
        el.getAnimations().forEach(a => a.cancel());
        el.classList.remove('fade-h');
        el.animate([
          { transform: `translate3d(${dx}px,0,0)`, opacity: 0 },
          { transform: 'translate3d(0,0,0)', opacity: 1 },
        ], { duration: 1250, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
      };
      f.hide = () => { el.getAnimations().forEach(a => a.cancel()); el.classList.add('fade-h'); };
      f.update = () => {
        const r = el.getBoundingClientRect();
        const next = r.bottom <= 0 ? 'after' : r.top < innerHeight ? 'active' : 'before';
        if (next === f.zone) return;
        if (next === 'active') f.show();
        else if (next === 'after') f.hide();
        f.zone = next;
      };
      el.addEventListener('focusin', () => {
        if (!el.classList.contains('fade-h')) return;
        el.getAnimations().forEach(a => a.cancel());
        el.classList.remove('fade-h');
      });
      fades.push(f);
    });
  }
  const fadeTick = () => fades.forEach(f => f.update());
  if (!reduce() && 'IntersectionObserver' in window) {
    const items = $$('.grid > li, .arch li, .care-grid .box');
    const rvObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        rvObs.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(el => {
      const sibs = [...el.parentElement.children];
      const cols = el.closest('.g4') ? 4 : 3;
      el.style.setProperty('--d', `${(sibs.indexOf(el) % cols) * 0.12}s`);
      el.classList.add('rv');
      el.addEventListener('focusin', () => el.classList.add('in'));
      rvObs.observe(el);
    });
  }
  const scrub = $('#scrub');
  let scrubGoal = 0;
  let scrubX = 0;
  let scrubRaf = 0;
  let scrubLast = 0;
  const SCRUB_TAU = 0.12;
  function scrubTarget() {
    const r = scrub.getBoundingClientRect();
    const top = r.top + window.scrollY;
    const start = top - innerHeight;
    const end = top + r.height;
    const p = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
    const eased = 1 - (1 - p) * (1 - p);
    return scrub.offsetWidth * (1 - eased);
  }
  function scrubApply() { scrub.style.transform = `translate3d(${scrubX.toFixed(1)}px,0,0)`; }
  function scrubStep(t) {
    const dt = scrubLast ? Math.min(0.1, (t - scrubLast) / 1000) : 1 / 60;
    scrubLast = t;
    scrubX += (scrubGoal - scrubX) * (1 - Math.exp(-dt / SCRUB_TAU));
    if (Math.abs(scrubGoal - scrubX) < 0.1) scrubX = scrubGoal;
    scrubApply();
    if (scrubX !== scrubGoal) scrubRaf = requestAnimationFrame(scrubStep);
    else { scrubRaf = 0; scrubLast = 0; }
  }
  const scrubOn = !reduce();
  function scrubTick() {
    if (!scrubOn) return;
    scrubGoal = scrubTarget();
    if (!scrubRaf) scrubRaf = requestAnimationFrame(scrubStep);
  }
  if (scrubOn) { scrubGoal = scrubX = scrubTarget(); scrubApply(); } else scrub.classList.add('static');
  const curC = $('#curC');
  const curP = $('#curP');
  const curT = $('#curT');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  if (fine.matches) {
    body.classList.add('has-cursor');
    let mx = 0;
    let my = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    let last = 0;
    let current = null;
    const FOLLOW_TAU = 0.3;
    const place = () => {
      const tf = `translate3d(${cx}px,${cy}px,0) translate(-50%,-50%)`;
      curC.style.transform = tf;
      curP.style.transform = tf;
    };
    const tick = t => {
      const dt = last ? Math.min(0.1, (t - last) / 1000) : 1 / 60;
      last = t;
      const k = reduce() ? 1 : 1 - Math.exp(-dt / FOLLOW_TAU);
      cx += (mx - cx) * k;
      cy += (my - cy) * k;
      place();
      if (Math.abs(mx - cx) > 0.1 || Math.abs(my - cy) > 0.1) raf = requestAnimationFrame(tick);
      else { raf = 0; last = 0; }
    };
    const setKind = kind => {
      curC.classList.toggle('on', !!kind && kind !== 'plus');
      curP.classList.toggle('on', kind === 'plus');
      if (kind && kind !== 'plus') curT.textContent = kind;
    };
    document.addEventListener('mousemove', e => {
      mx = e.clientX;
      my = e.clientY;
      if (!current) { cx = mx; cy = my; place(); }
      if (!raf) raf = requestAnimationFrame(tick);
    });
    document.addEventListener('mouseover', e => {
      const el = e.target instanceof Element ? e.target.closest('[data-cursor]') : null;
      if (el === current) return;
      current = el;
      setKind(el ? el.dataset.cursor : null);
    });
    document.addEventListener('mouseout', e => { if (e.relatedTarget === null) { current = null; setKind(null); } });
    addEventListener('scroll', () => {
      const el = document.elementFromPoint(mx, my);
      const hit = el ? el.closest('[data-cursor]') : null;
      if (hit !== current) { current = hit; setKind(hit ? hit.dataset.cursor : null); }
    }, { passive: true });
  }
  const CORNERS = {
    '커버스토리': ['① AI 학습과 출판 저작권', '② AI 학습 데이터 거래', '③ 해외 AI 학습 계약 · 보상'],
    '출판탐구': ['정책+힘 1회', '출판 현장 이슈'],
    '출판계 이모저모': ['우리 동네 읽+힘 1회', '업계 흐름'],
    '해외동향': ['런던도서전 미리 보기'],
    '인(人)사이드': ['출판인 인터뷰', '웹 전용 영상'],
  };
  const form = $('#askForm');
  const corner = $('#askCorner');
  const text = $('#askText');
  const mail = $('#askMail');
  const agree = $('#askAgree');
  const count = $('#askCount');
  function fillCorners(grp) {
    corner.innerHTML = '<option value="">선택 안 함</option>';
    (CORNERS[grp] || []).forEach(c => {
      const o = document.createElement('option');
      o.value = `${grp} · ${c}`;
      o.textContent = c;
      corner.appendChild(o);
    });
    corner.disabled = !grp;
  }
  $$('input[name="grp"]', form).forEach(r => r.addEventListener('change', () => fillCorners(r.value)));
  text.addEventListener('input', () => { count.textContent = String(text.value.length); clearOne(text); });
  mail.addEventListener('input', () => clearOne(mail));
  agree.addEventListener('change', () => clearOne(agree));
  function clearOne(ctl) {
    const e = $(`#${ctl.id}-err`);
    if (e) e.remove();
    ctl.removeAttribute('aria-invalid');
    const ids = (ctl.getAttribute('aria-describedby') || '').split(' ').filter(x => x && x !== `${ctl.id}-err`);
    if (ids.length) ctl.setAttribute('aria-describedby', ids.join(' ')); else ctl.removeAttribute('aria-describedby');
    if (ctl === agree) agree.closest('.agree').classList.remove('invalid');
  }
  function showErr(ctl, msg, after) {
    clearOne(ctl);
    const p = document.createElement('p');
    p.className = 'err';
    p.id = `${ctl.id}-err`;
    p.textContent = msg;
    after.insertAdjacentElement('afterend', p);
    ctl.setAttribute('aria-invalid', 'true');
    ctl.setAttribute('aria-describedby', `${ctl.getAttribute('aria-describedby') || ''} ${p.id}`.trim());
    if (ctl === agree) agree.closest('.agree').classList.add('invalid');
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    [text, mail, agree].forEach(clearOne);
    const bad = [];
    if (!text.value.trim()) { showErr(text, '질문을 적어 주세요.', $('#askTextHelp')); bad.push(text); }
    const m = mail.value.trim();
    if (m && !mail.checkValidity()) { showErr(mail, '이메일 형식을 확인해 주세요. (예: name@example.com)', $('#askMailHelp')); bad.push(mail); }
    if (m && !agree.checked) { showErr(agree, '이메일로 답을 받으려면 동의가 필요합니다.', agree.closest('.agree')); bad.push(agree); }
    if (bad.length) { bad[0].focus(); return; }
    form.reset();
    fillCorners('');
    count.textContent = '0';
    toast('제안 시안 화면입니다. 입력하신 내용은 전송되거나 저장되지 않습니다.');
  });
  $$('[data-ask]').forEach(b => b.addEventListener('click', () => {
    $('#ask').scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
    text.focus({ preventScroll: true });
  }));
  function evtOff() { evt.classList.add('off'); body.classList.add('evt-off'); }
  if (store.get('chulpann-evt-70') === 'off') evtOff();
  $('#evtClose').addEventListener('click', () => { evtOff(); store.set('chulpann-evt-70', 'off'); });
  goTop.addEventListener('click', e => {
    e.preventDefault();
    const logo = $('#logo');
    if (reduce()) { window.scrollTo(0, 0); logo.focus({ preventScroll: true }); return; }
    const from = window.scrollY;
    const t0 = performance.now();
    root.style.scrollBehavior = 'auto';
    const step = t => {
      const p = Math.min(1, (t - t0) / 500);
      window.scrollTo(0, from * (1 - (0.5 - Math.cos(p * Math.PI) / 2)));
      if (p < 1) requestAnimationFrame(step);
      else { root.style.scrollBehavior = ''; logo.focus({ preventScroll: true }); }
    };
    requestAnimationFrame(step);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!search.hidden) closeSearch();
    if (menuOpen()) setMenu(false);
  });
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { headerTick(); fadeTick(); scrubTick(); ticking = false; });
  }, { passive: true });
  addEventListener('resize', () => { headerTick(); fadeTick(); scrubTick(); });
  headerTick();
  fadeTick();
})();
