/* ============================================================
   NORDWIND — shared animations & interactions
   GSAP + ScrollTrigger + Lenis (loaded via CDN in each page)
   ============================================================ */

document.documentElement.classList.add('js');

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGsap = typeof gsap !== 'undefined';

if (hasGsap && typeof ScrollTrigger !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/* ---------- Lenis smooth scroll ---------- */
let lenis = null;
if (!prefersReduced && typeof Lenis !== 'undefined') {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', () => { if (hasGsap) ScrollTrigger.update(); });
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}

/* ---------- Preloader (index only) ---------- */
const preloader = document.querySelector('.preloader');
function runPreloader(done) {
  if (!preloader) return done();
  if (prefersReduced || !hasGsap) { preloader.remove(); return done(); }

  const count = preloader.querySelector('.preloader__count');
  const bar = preloader.querySelector('.preloader__bar i');
  const logoSpans = preloader.querySelectorAll('.preloader__logo span');
  const state = { p: 0 };

  /* Страховка: если анимация не отработает (вкладка в фоне, сбой gsap),
     прелоадер всё равно снимется и сайт не останется висеть. */
  let finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(failsafe);
    if (preloader.isConnected) preloader.remove();
    done();
  }
  const failsafe = setTimeout(finish, 4000);

  const tl = gsap.timeline({ onComplete: finish });
  tl.to(logoSpans, { y: 0, duration: 0.7, stagger: 0.05, ease: 'power3.out' })
    .to(state, {
      p: 100, duration: 1.4, ease: 'power2.inOut',
      onUpdate() { if (count) count.textContent = Math.round(state.p) + '%'; }
    }, '-=0.3')
    .to(bar, { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, '<')
    .to(preloader, { yPercent: -100, duration: 0.8, ease: 'power4.inOut' }, '+=0.15');
}

/* ---------- Page transition ---------- */
const transition = document.querySelector('.page-transition');
const panels = transition ? transition.querySelectorAll('.page-transition__panel') : [];

function transitionIn() {
  if (!transition || !hasGsap || prefersReduced) return;
  gsap.set(panels, { scaleY: 1, transformOrigin: 'bottom' });
  gsap.to(panels, { scaleY: 0, duration: 0.7, stagger: 0.07, ease: 'power4.inOut', delay: 0.1 });
}

function bindTransitionLinks() {
  if (!transition || !hasGsap || prefersReduced) return;
  document.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel')) return;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      gsap.set(panels, { transformOrigin: 'top' });
      gsap.to(panels, {
        scaleY: 1, duration: 0.55, stagger: 0.06, ease: 'power4.inOut',
        onComplete: () => { window.location.href = href; }
      });
    });
  });
}

/* ---------- Hero intro ---------- */
function heroIntro() {
  if (!hasGsap || prefersReduced) return;
  const lines = document.querySelectorAll('.hero__title .line > span');
  const heroEls = document.querySelectorAll('[data-hero-fade]');
  if (lines.length) {
    gsap.set(lines, { yPercent: 110 });
    gsap.to(lines, { yPercent: 0, duration: 1.1, stagger: 0.12, ease: 'power4.out', delay: 0.15 });
  }
  if (heroEls.length) {
    gsap.set(heroEls, { y: 36, opacity: 0 });
    gsap.to(heroEls, { y: 0, opacity: 1, duration: 1, stagger: 0.1, ease: 'power3.out', delay: 0.55 });
  }
  const heroBg = document.querySelector('.hero__bg img, .page-hero__bg img');
  if (heroBg) {
    gsap.fromTo(heroBg, { scale: 1.3 }, { scale: 1.15, duration: 1.8, ease: 'power2.out' });
  }
}

/* ---------- Scroll reveals ---------- */
function initReveals() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  if (prefersReduced || !hasGsap) {
    els.forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; });
    return;
  }
  els.forEach((el) => {
    const dir = el.dataset.reveal || 'up';
    const from = { opacity: 0 };
    if (dir === 'left') from.x = -50;
    else if (dir === 'right') from.x = 50;
    else if (dir === 'zoom') from.scale = 0.88;
    else from.y = 50;

    gsap.fromTo(el, from, {
      opacity: 1, x: 0, y: 0, scale: 1,
      duration: 1, ease: 'power3.out',
      delay: parseFloat(el.dataset.delay || 0),
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });
}

/* ---------- Stagger groups ---------- */
function initStagger() {
  if (prefersReduced || !hasGsap) return;
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    const items = group.children;
    gsap.fromTo(items, { opacity: 0, y: 46 }, {
      opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: group, start: 'top 85%', once: true }
    });
  });
}

/* ---------- Parallax images ---------- */
function initParallax() {
  if (prefersReduced || !hasGsap) return;
  document.querySelectorAll('[data-parallax] img').forEach((img) => {
    gsap.to(img, {
      yPercent: -12, ease: 'none',
      scrollTrigger: { trigger: img.closest('[data-parallax]'), scrub: 0.6 }
    });
  });
  document.querySelectorAll('.hero__bg img').forEach((img) => {
    gsap.to(img, {
      yPercent: 14, ease: 'none',
      scrollTrigger: { trigger: img.closest('.hero'), start: 'top top', end: 'bottom top', scrub: true }
    });
  });
}

/* ---------- Counters ---------- */
function initCounters() {
  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    if (prefersReduced || !hasGsap) { el.textContent = target; return; }
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 2, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate() {
        el.textContent = Number.isInteger(target)
          ? Math.round(obj.v).toLocaleString('ru-RU')
          : obj.v.toFixed(1);
      }
    });
  });
}

/* ---------- Scroll progress bar ---------- */
function initProgress() {
  const bar = document.querySelector('.scroll-progress');
  if (!bar) return;
  if (hasGsap && !prefersReduced) {
    gsap.to(bar, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 }
    });
  }
}

/* ---------- Header hide on scroll ---------- */
function initHeader() {
  const header = document.querySelector('.header');
  if (!header) return;
  let last = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    header.classList.toggle('is-hidden', y > last && y > 320);
    last = y;
  }, { passive: true });
}

/* ---------- Custom cursor ---------- */
function initCursor() {
  if (prefersReduced || !hasGsap || window.matchMedia('(pointer: coarse)').matches) return;
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;
  const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  window.addEventListener('mousemove', (e) => {
    dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
  });
  document.querySelectorAll('a, button, .tour-card, .gallery-item').forEach((el) => {
    el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
  });
}

/* ---------- Magnetic buttons ---------- */
function initMagnetic() {
  if (prefersReduced || !hasGsap || window.matchMedia('(pointer: coarse)').matches) return;
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, {
        x: (e.clientX - r.left - r.width / 2) * 0.3,
        y: (e.clientY - r.top - r.height / 2) * 0.3,
        duration: 0.4, ease: 'power3.out'
      });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    });
  });
}

/* ---------- 3D tilt cards ---------- */
function initTilt() {
  if (prefersReduced || window.matchMedia('(pointer: coarse)').matches) return;
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${px * 7}deg) rotateX(${-py * 7}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateY(0) rotateX(0) translateY(0)';
      card.style.transition = 'transform 0.6s cubic-bezier(0.22,1,0.36,1)';
      setTimeout(() => { card.style.transition = ''; }, 600);
    });
  });
}

/* ---------- Floating orbs ---------- */
function initOrbs() {
  if (prefersReduced || !hasGsap) return;
  document.querySelectorAll('.float-orb').forEach((orb, i) => {
    gsap.to(orb, {
      x: 'random(-60, 60)', y: 'random(-50, 50)',
      duration: 'random(7, 11)',
      repeat: -1, yoyo: true,
      ease: 'sine.inOut',
      delay: i * 0.8
    });
  });
}

/* ---------- Mobile menu ---------- */
function initMenu() {
  const burger = document.querySelector('.burger');
  const menu = document.querySelector('.mobile-menu');
  if (!burger || !menu) return;
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && hasGsap && !prefersReduced) {
      gsap.fromTo(menu.querySelectorAll('a'),
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, ease: 'power3.out', delay: 0.1 });
    }
  });
}

/* ---------- Accordion ---------- */
function initAccordion() {
  document.querySelectorAll('.accordion__item').forEach((item) => {
    const btn = item.querySelector('.accordion__btn');
    const panel = item.querySelector('.accordion__panel');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      item.closest('.accordion').querySelectorAll('.accordion__item').forEach((i) => {
        i.classList.remove('is-open');
        i.querySelector('.accordion__panel').style.maxHeight = null;
        i.querySelector('.accordion__btn').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        panel.style.maxHeight = panel.scrollHeight + 'px';
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ---------- Lightbox ---------- */
function initLightbox() {
  const lightbox = document.querySelector('.lightbox');
  if (!lightbox) return;
  const img = lightbox.querySelector('img');
  const close = lightbox.querySelector('.lightbox__close');
  document.querySelectorAll('.gallery-item').forEach((item) => {
    item.addEventListener('click', () => {
      const src = item.querySelector('img').src;
      img.src = src.replace(/w=\d+/, 'w=1600');
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
  });
  function closeLb() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }
  close.addEventListener('click', closeLb);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });
}

/* ---------- Filters (tours / gallery) ---------- */
function initFilters() {
  const btns = document.querySelectorAll('.filter-btn');
  if (!btns.length) return;
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const cat = btn.dataset.filter;
      const items = document.querySelectorAll('[data-category]');
      items.forEach((item) => {
        const show = cat === 'all' || item.dataset.category === cat;
        if (hasGsap && !prefersReduced) {
          if (show) {
            item.style.display = '';
            gsap.fromTo(item, { opacity: 0, scale: 0.92, y: 20 },
              { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'power3.out' });
          } else {
            gsap.to(item, {
              opacity: 0, scale: 0.92, duration: 0.25,
              onComplete: () => { item.style.display = 'none'; }
            });
          }
        } else {
          item.style.display = show ? '' : 'none';
        }
      });
      if (hasGsap) setTimeout(() => ScrollTrigger.refresh(), 400);
    });
  });
}

/* ---------- Back to top ---------- */
function initToTop() {
  const btn = document.querySelector('.to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('is-visible', window.scrollY > 700);
  }, { passive: true });
  btn.addEventListener('click', () => {
    if (lenis) lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------- Form ---------- */
function initForm() {
  const form = document.querySelector('.form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const success = form.querySelector('.form__success');
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    setTimeout(() => {
      if (success) {
        success.classList.add('is-visible');
        if (hasGsap && !prefersReduced) {
          gsap.fromTo(success, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 });
        }
      }
      form.reset();
      btn.disabled = false;
    }, 700);
  });
}

/* ---------- Boot ---------- */
function initAll() {
  transitionIn();
  heroIntro();
  initReveals();
  initStagger();
  initParallax();
  initCounters();
  initProgress();
  initHeader();
  initCursor();
  initMagnetic();
  initTilt();
  initOrbs();
  initMenu();
  initAccordion();
  initLightbox();
  initFilters();
  initToTop();
  initForm();
  bindTransitionLinks();
  if (hasGsap) setTimeout(() => ScrollTrigger.refresh(), 500);
}

window.addEventListener('DOMContentLoaded', () => {
  if (preloader) runPreloader(initAll);
  else initAll();
});
