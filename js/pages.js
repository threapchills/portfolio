/* ============================================================
   Motion for every page behind the home page: the reading pages,
   the News Drop, the help centre case study, the 404 and the dark
   rooms of the films. Loads last, after the page has built itself.
   Nothing is hidden by the stylesheet for good: if this file never
   runs, or motion is turned down, every page simply stands still.
   ============================================================ */
(() => {
  const root = document.documentElement;
  if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) { root.classList.add('moves-not'); return; }
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const room = document.body.classList.contains('room');
  root.classList.add('moves');

  /* the same smooth scroll as the home page; it stands aside while a picture is open full size */
  if (window.Lenis && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const lenis = new Lenis({ lerp: 0.11, prevent: () => document.body.style.overflow === 'hidden' });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }

  /* how far down the page you are, along the foot of the header */
  const top = $('.pg-top');
  if (top) {
    const line = document.createElement('i'); line.className = 'pg-line'; line.setAttribute('aria-hidden', 'true'); top.append(line);
    gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  }

  /* a line of type, cut into words that can move on their own; the text itself is untouched, so it reads and copies as before */
  const words = (el) => {
    const made = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach((n) => {
      const bits = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((w) => {
        if (!w.trim()) { bits.append(w); return; }
        const o = document.createElement('span'), i = document.createElement('span');
        o.className = 'wd'; i.textContent = w; o.append(i); bits.append(o); made.push(i);
      });
      n.replaceWith(bits);
    });
    return made;
  };
  const headline = (el, delay = 0, onScroll) => {
    if (!el) return;
    const w = words(el);
    gsap.fromTo(w, { yPercent: 112, rotation: 4, transformOrigin: '0 100%' }, { yPercent: 0, rotation: 0, duration: 1.1, delay, ease: 'power4.out', stagger: Math.min(0.07, 0.6 / w.length), scrollTrigger: onScroll ? { trigger: el, start: 'top 88%', once: true } : undefined });
  };
  /* things arrive as they are reached, a few at a time. Opacity, never visibility: a link waiting its turn can still take the keyboard */
  const arrive = (sel, from = { y: 34 }, more = {}) => {
    const els = typeof sel === 'string' ? $$(sel) : sel;
    if (!els.length) return;
    gsap.set(els, { opacity: 0, ...from });
    ScrollTrigger.batch(els, { start: 'top 93%', once: true, onEnter: (b) => gsap.to(b, { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: 1, ease: 'power3.out', stagger: (i) => Math.min(i, 5) * 0.09, overwrite: true, clearProps: 'opacity,transform', ...more }) });
  };
  /* a strong line lights up word by word with the scroll */
  const light = (el) => {
    if (!el) return;
    gsap.fromTo(words(el), { opacity: 0.2 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 82%', end: 'top 38%', scrub: 0.4 } });
  };

  if (!room) {
    /* ---- the light pages ---- */
    headline($('.page h1'), 0.05);
    gsap.fromTo('.back, .page .lead, .page .credit, .lost .go', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, delay: 0.3, clearProps: 'opacity,transform' });
    $$('.cells').forEach((c) => {
      c.classList.add('is-drawn');
      gsap.fromTo(c, { '--rule': 0 }, { '--rule': 1, duration: 1.3, ease: 'power3.inOut', delay: 0.35 });
      gsap.fromTo(c.children, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.6, clearProps: 'opacity,transform' });
    });
    $$('.prose > h2, .case > h2').forEach((h) => headline(h, 0, true));
    arrive('.prose > :not(h2):not(ul):not(ol), .case > p, .end > *');
    arrive('.prose li, .case > ul:not(.pairs) > li', { x: -26 });
    arrive('.case > .pairs > li', { y: 46 }, { stagger: (i) => i * 0.12 });
    arrive('.editions li', { x: -36 }, { stagger: (i) => Math.min(i, 8) * 0.04, duration: 0.6 });
    $$('.case tr').forEach((r) => gsap.fromTo(r.children, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.14, scrollTrigger: { trigger: r, start: 'top 93%', once: true }, clearProps: 'opacity,transform' }));
    // the marked words are underlined by hand, as you come to them
    $$('.hl').forEach((m) => ScrollTrigger.create({ trigger: m, start: 'top 78%', once: true, onEnter: () => m.classList.add('is-in') }));
    // the diagram draws itself in the direction it is read
    $$('.flow-pic svg').forEach((s) => {
      const wide = s.classList.contains('is-wide');
      if (!s.getBoundingClientRect().width) return;
      gsap.fromTo(s, { clipPath: wide ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: wide ? 'power2.inOut' : 'none', duration: 2.4, clearProps: wide ? 'clipPath' : '', scrollTrigger: wide ? { trigger: s, start: 'top 72%', once: true } : { trigger: s, start: 'top 85%', end: 'bottom 92%', scrub: 0.4 } });
    });
    $$('.case > blockquote').forEach((q) => {
      gsap.fromTo(q, { scale: 0.92, y: 40 }, { scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: q, start: 'top 100%', end: 'top 52%', scrub: 0.4 } });
      light(q);
    });
  } else {
    /* ---- the rooms: the page is drawn up over the picture like a sheet, as the results are on the home page ---- */
    const hero = $('.project-hero'), bg = $('.project-hero-bg'), words1 = $('.project-hero-content');
    if (hero && bg) {
      gsap.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power2.out' });
      const st = { trigger: document.body, start: 0, end: () => hero.offsetHeight, scrub: true, invalidateOnRefresh: true };
      gsap.fromTo(bg, { scale: 1.1 }, { scale: 1, yPercent: -5, ease: 'none', scrollTrigger: st });
      if (words1) {
        gsap.fromTo(words1, { y: 0, autoAlpha: 1 }, { y: () => -0.32 * hero.offsetHeight, autoAlpha: 0, ease: 'none', scrollTrigger: { ...st, end: () => hero.offsetHeight * 0.72 } });
        gsap.fromTo('.project-hero-num', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.55, ease: 'power3.out' });
      }
      // a film nobody can see has no need to play
      const film = hero.querySelector('video');
      if (film) ScrollTrigger.create({ start: () => hero.offsetHeight + 20, end: 'max', onEnter: () => film.pause(), onLeaveBack: () => { const p = film.play(); if (p && p.catch) p.catch(() => {}); } });
    }
    headline($('.project-hero-title'), 0.2);
    arrive('.back-link, .project-description > p, .project-description > h3, .gallery-section .mikey-essay > *, .sidebar-block, .project-links, .section-label, .writing-card');
    arrive('.carousel-item', { x: 130, rotation: 2 }, { duration: 1.2, stagger: (i) => Math.min(i, 3) * 0.14 });
    arrive('.mikey-gallery img', { y: 50, scale: 0.94 });
    light($('.ss-lead'));
    $$('.video-embed-wrap, .ss-film').forEach((f) => gsap.fromTo(f, { clipPath: 'inset(9% 11% 9% 11% round 30px)' }, { clipPath: 'inset(0% 0% 0% 0% round 8px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 96%', end: 'top 42%', scrub: 0.4 } }));
  }

  /* he signs every page */
  const mark = $('.pg-foot img');
  if (mark) gsap.fromTo(mark, { opacity: 0, y: 18, rotation: -8 }, { opacity: 1, y: 0, rotation: 0, duration: 1, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.pg-foot', start: 'top 99%', once: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
  // on paper there is no scroll to bring things in
  addEventListener('beforeprint', () => { ScrollTrigger.getAll().forEach((t) => { if (t.animation) t.animation.progress(1); }); $$('.hl').forEach((m) => m.classList.add('is-in')); gsap.set('main *, .project-body *', { clearProps: 'opacity,transform,clipPath' }); });
})();
