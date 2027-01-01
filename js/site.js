/* The home page (January 2027). The page reads without any of this; with it,
   the sky opens, the magazine turns its pages and the scroll has some weight.
   Needs GSAP, ScrollTrigger and Lenis (js/vendor/). The reading pages still use
   writer.js until they are redrawn. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const motion = !calm && !!(window.gsap && window.ScrollTrigger);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  document.documentElement.classList.toggle('has-motion', motion);

  /* ---- the header and the progress line (every page) ---- */
  const top = $('.top');
  const bar = $('#progress-bar');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    top && top.classList.toggle('is-stuck', scrollY > 8);
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---- key phrases are underlined as they come into view ---- */
  if ('IntersectionObserver' in window) {
    const ink = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); ink.unobserve(e.target); }
    }, { threshold: 0.7 });
    $$('.hl').forEach((el) => ink.observe(el));
  } else {
    $$('.hl').forEach((el) => el.classList.add('is-in'));
  }

  if (!document.body.classList.contains('home')) return;

  /* ============================================================
     the home page
     ============================================================ */
  // the loading screen (templates/loader.js) resolves this once every picture is in
  const ready = window.siteReady || Promise.resolve();
  let lenis = null;
  let velocity = 0;
  if (motion) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis) {
      lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
      lenis.on('scroll', (e) => { velocity = e.velocity || 0; ScrollTrigger.update(); });
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      if (document.documentElement.classList.contains('is-loading')) { lenis.stop(); ready.then(() => lenis.start()); }
    }
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    let target = id && document.getElementById(id);
    // a card the filters have taken off the table: show them all again, then go
    if (target && !target.isConnected) target = null;
    if (id && !target && window.__showAll) { window.__showAll(); target = document.getElementById(id); }
    if (!target) return;
    e.preventDefault();
    if (id === 'code' && window.__mag && window.__mag.seekTo) window.__mag.seekTo(1, false, 1.7);     // past the cover, to the first open page
    else if (lenis) lenis.scrollTo(target, { offset: target.matches('.hero, .code') ? 0 : -56, duration: 1.4 });
    else target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + id);
  });

  // a card with two ways out: a click on its face takes the first
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.w-card[data-href]');
    if (!card || e.target.closest('a')) return;
    const href = card.dataset.href;
    if (card.dataset.away === '1') window.open(href, '_blank', 'noopener');
    else location.href = href;
  });

  /* ---- headings rise a word at a time ---- */
  const split = (el) => {
    const out = [];
    for (const node of [...el.childNodes]) {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) { frag.append(part); return; }
          const outer = document.createElement('span'); outer.className = 'rise';
          const inner = document.createElement('i'); inner.textContent = part;
          outer.append(inner); frag.append(outer); out.push(inner);
        });
        node.replaceWith(frag);
      } else {
        const outer = document.createElement('span'); outer.className = 'rise';
        const inner = document.createElement('i');
        node.replaceWith(outer); inner.append(node); outer.append(inner); out.push(inner);
      }
    }
    return out;
  };
  if (motion) {
    for (const el of $$('[data-rise]')) {
      el.setAttribute('aria-label', el.textContent.trim());
      const parts = split(el);
      gsap.from(parts, {
        yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: 0.09,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    }
  }

  /* ============================================================
     the hero: the camera tilts down out of the sky. On a wide
     screen the stage holds still while the scroll drives it: the
     name is there from the loading screen, then the copy writes
     itself onto the sky, then the green box lands, then its words.
     ============================================================ */
  const words = (el) => {
    const out = [];
    const text = el.textContent;
    const said = document.createElement('span'); said.className = 'sr'; said.textContent = text.trim();   // one clean sentence for screen readers
    el.replaceChildren(said);
    text.split(/(\s+)/).forEach((part) => {
      if (!part.trim()) { el.append(part); return; }
      const w = document.createElement('span'); w.className = 'w'; w.textContent = part; w.setAttribute('aria-hidden', 'true');
      el.append(w); out.push(w);
    });
    return out;
  };
  const hero = $('#intro'), scene = $('#hero-scene');
  const root = document.documentElement;
  // the sky stays dark behind white words and turns bright before the navy ones begin
  const paintSky = () => {
    const y = (el, edge) => { const s = scene.getBoundingClientRect(), r = el.getBoundingClientRect(); return (edge === 'b' ? r.bottom : r.top) - s.top; };
    const name = y($('.hero-name .name-art'), 'b'), row = y($('.hero-row'), 'b');
    const wordsTop = y($('#hero-words'), 't');
    scene.style.setProperty('--k1', `${Math.round(name)}px`);
    scene.style.setProperty('--k2', `${Math.round(row + 6)}px`);
    scene.style.setProperty('--k3', `${Math.round(wordsTop - 6)}px`);
    scene.style.setProperty('--k4', `${Math.round(wordsTop + (scene.offsetHeight - wordsTop) * 0.3)}px`);
  };
  if (hero) {
    paintSky();
    const land = $('#hero-land'), mike = $('#hero-mike'), mark = $('#hero-mark'), heroBox = $('#hero-box');
    const [lead, second] = $$('#hero-copy p');
    const boxHead = $('strong', heroBox), boxText = $('span', heroBox);
    const row = $('.hero-row');
    const staged = motion && innerWidth >= 960 && innerHeight >= 520;
    root.classList.toggle('has-stage', staged);
    let refit = paintSky;

    if (motion) {
      const leadWords = words(lead), secondWords = words(second);
      const glyphs = $$('.hero-name .glyph');
      const veil = { autoAlpha: 0, y: 22, filter: 'blur(7px)' }, clear = { autoAlpha: 1, y: 0, filter: 'blur(0px)' };
      gsap.set([row.children], { autoAlpha: 0, y: 26 });
      ready.then(() => gsap.to([row.children], { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12, delay: 0.15 }));

      if (staged) {
        let pan = 0, run = 0, over = 0, far = { y: 0, scale: 1 }, near = { y: 0, scale: 1 }, landFrom = 0;
        const measure = () => {
          const H = innerHeight;
          const whole = Math.max(0, scene.offsetHeight - H);
          // on a short screen the camera stops while the green box is still clear of the header
          pan = Math.min(whole, Math.max(0, $('#hero-words').offsetTop - 64 - 28));
          over = whole - pan;
          run = Math.round(pan + H * 0.62);
          // he always stands on the bottom edge, T-shirt showing. A wide, short screen has less room between the words and
          // that edge, so he stands further off there, and comes closer as the words above him clear
          const landH = land.offsetHeight, tall = mike.offsetHeight * 0.885;      // from the crown of his hat to the foot of the photo
          const stand = (top, y) => { const room = H - top - Math.max(26, H * 0.038), scale = clamp(room / tall, 0.58, 1); return { scale, y: y + Math.max(0, tall * scale - room) }; };
          far = stand(row.offsetTop + row.offsetHeight, -whole);
          near = stand($('#hero-words').offsetTop + heroBox.offsetHeight - pan, -over);
          landFrom = landH * 0.1 - whole;
          hero.style.setProperty('--hero-len', `${run + 2 * H}px`);
        };
        measure();
        const build = () => gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: () => '+=' + run, scrub: 0.5, invalidateOnRefresh: true } })
          .fromTo(scene, { y: 0 }, { y: () => -pan, duration: 54, ease: 'sine.inOut' }, 6)
          .fromTo(land, { y: () => landFrom }, { y: () => -over, duration: 54, ease: 'sine.inOut' }, 6)
          .fromTo(mike, { y: () => far.y }, { y: () => near.y, duration: 54, ease: 'sine.inOut' }, 6)
          .fromTo(mike, { scale: () => far.scale }, { scale: () => near.scale, duration: 54, ease: 'sine.inOut' }, 22)
          .to(glyphs, { y: (i) => -60 - (i % 3) * 90, duration: 50, ease: 'sine.in', stagger: 1.5 }, 14)
          .to([row.children], { autoAlpha: 0, duration: 12, stagger: 2 }, 42)
          .fromTo(leadWords, veil, { ...clear, duration: 9, stagger: 26 / leadWords.length, ease: 'power2.out' }, 1)
          .fromTo(secondWords, veil, { ...clear, duration: 9, stagger: 14 / secondWords.length, ease: 'power2.out' }, 36)
          .fromTo(heroBox, { autoAlpha: 0, scale: 0.72, rotation: -7, x: -110 }, { autoAlpha: 1, scale: 1, rotation: 0, x: 0, duration: 17, ease: 'back.out(1.5)' }, 50)
          .fromTo(boxHead, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 8, ease: 'power2.out' }, 62)
          .fromTo(boxText, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 10, ease: 'power2.out' }, 67)
          .fromTo(mark, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: () => -over, duration: 10, ease: 'power2.out' }, 74)
          .to({}, { duration: 12 }, 88);
        build();
        ScrollTrigger.addEventListener('refreshInit', () => { paintSky(); measure(); });
        const rest = () => { if (scrollY < 4) { gsap.set(land, { y: landFrom }); gsap.set(mike, far); } };
        rest(); ScrollTrigger.addEventListener('refresh', rest);
        // and as the white sheet is drawn up, he leans back a little from it
        gsap.to('.hero-view', { yPercent: -5, ease: 'none', scrollTrigger: { trigger: '.results', start: 'top bottom', end: 'top top', scrub: true } });
      } else {
        // narrower: the page simply scrolls. Each part plays through once when it is reached, so nothing is ever left half drawn
        gsap.set([leadWords, secondWords], veil);
        gsap.set(heroBox, { autoAlpha: 0, scale: 0.86, rotation: -4, y: 50 }); gsap.set([boxHead, boxText], { autoAlpha: 0, y: 16 });
        const say = (w) => gsap.timeline({ paused: true }).to(w, { ...clear, duration: 0.7, ease: 'power2.out', stagger: 0.022 });
        const arrive = (el, wait, tl) => ready.then(() => ScrollTrigger.create({ trigger: el, start: 'top 94%', once: true, onEnter: () => gsap.delayedCall(scrollY < 4 ? wait : 0, () => tl.play()) }));
        arrive(lead, 0.5, say(leadWords)); arrive(second, 0.9, say(secondWords));
        arrive(heroBox, 1.2, gsap.timeline({ paused: true })
          .to(heroBox, { autoAlpha: 1, scale: 1, rotation: 0, y: 0, duration: 0.9, ease: 'back.out(1.5)' })
          .to([boxHead, boxText], { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.14 }, 0.35));
        gsap.fromTo([land, mike], { y: (i) => (i ? 70 : 46) }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.hero-view', start: 'top bottom', end: 'bottom bottom', scrub: 0.4 } });
        ScrollTrigger.addEventListener('refreshInit', paintSky);
      }

      if (fine) {
        // the pointer is the sun: it warms the sky, and everything under it shifts a little with it
        const sun = $('#hero-sun');
        const sx = gsap.quickTo(sun, 'x', { duration: 1.1, ease: 'power3.out' }), sy = gsap.quickTo(sun, 'y', { duration: 1.1, ease: 'power3.out' });
        const lx = gsap.quickTo(land, 'x', { duration: 1.4, ease: 'power3.out' }), mx = gsap.quickTo(mike, 'x', { duration: 1.2, ease: 'power3.out' });
        const gx = glyphs.map((g, i) => gsap.quickTo(g, 'x', { duration: 0.9 + i * 0.09, ease: 'power3.out' }));
        hero.addEventListener('pointermove', (e) => {
          const r = scene.getBoundingClientRect(), px = e.clientX / innerWidth - 0.5;
          gsap.to(sun, { autoAlpha: 1, duration: 0.8, overwrite: 'auto' });
          sx(e.clientX); sy(e.clientY - r.top);
          lx(px * -7); mx(px * -17);
          gx.forEach((g, i) => g(px * (34 + i * 14)));
        });
        hero.addEventListener('pointerleave', () => gsap.to(sun, { autoAlpha: 0, duration: 0.8 }));
      }
    }
    let fitting;
    addEventListener('resize', () => { clearTimeout(fitting); fitting = setTimeout(refit, 150); });
    document.fonts && document.fonts.ready.then(refit);
    ready.then(refit);
  }

  /* ============================================================
     the magazine. Its position is one number: 0 is the closed
     cover, 1 the first spread, 2 the second; anything between is
     a page in the air. On a wide screen with a mouse the scroll
     owns that number; elsewhere a drag, a tap or a key does.
     ============================================================ */
  class Magazine {
    constructor(el, { stage, index }) {
      this.el = el; this.stage = stage; this.index = index;
      this.articles = $$('.pg', el);
      this.title = el.dataset.title;
      this.masthead = $('.title', stage);                 // closed, the cover carries the title; it passes to the page as the book opens
      this.names = this.articles.map((a) => a.dataset.name);
      this.pos = 0; this.peek = 0; this.leaves = new Map();
      this.build();
      let t;
      addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => this.refit(), 180); });
    }

    /* ---- binding ---- */
    get single() { return innerWidth < 900; }
    build() {
      const el = this.el;
      this.mode = this.single ? 'single' : 'spread';
      el.replaceChildren();
      el.classList.add('is-bound');
      el.classList.toggle('is-single', this.single);
      this.leaves.clear();
      const book = this.book = document.createElement('div'); book.className = 'mag-book';
      const half = (s) => { const h = document.createElement('div'); h.className = 'half ' + s; h.cast = document.createElement('div'); h.cast.className = 'cast'; book.append(h); return h; };
      this.L = half('l'); this.R = half('r');
      const face = (parts, side, cls = '') => {
        const f = document.createElement('div'); f.className = `face at-${side} ${cls}`;
        f.append(...parts); return f;
      };
      const folio = (n) => { const p = document.createElement('p'); p.className = 'folio'; p.textContent = n; return p; };
      const take = (a) => [a.pic || (a.pic = $('.pg-pic', a)), a.txt || (a.txt = $('.pg-txt', a))];
      this.spreads = []; this.at = [];
      if (this.single) {
        this.spreads.push({ l: null, r: null });            // no cover on a phone: the first page is the first thing seen
        this.articles.forEach((a, i) => { const [pic, txt] = take(a); this.at.push(i + 1); this.spreads.push({ l: null, r: face([pic, txt, folio(i + 1)], 'r', a.classList.contains('pg-feature') ? '' : 'is-pair') }); });
      } else {
        const cover = document.createElement('div'); cover.className = 'face at-r cover'; cover.setAttribute('aria-hidden', 'true');
        cover.innerHTML = `<b>${this.title.replace(' ', '<br>')}</b><span>Mike Whyle</span>`;
        this.spreads.push({ l: null, r: cover });
        let n = 1, left = null;
        this.articles.forEach((a) => {
          const [pic, txt] = take(a);
          if (a.classList.contains('pg-feature')) { this.at.push(this.spreads.length); this.spreads.push({ l: face([pic], 'l'), r: face([txt, folio(n + 1)], 'r', 'is-wide' + ($('.pg-copy', txt).textContent.length < 260 ? ' is-brief' : '')) }); n += 2; return; }
          const f = face([pic, txt, folio(n)], left ? 'r' : 'l', 'is-pair'); n += 1;
          if (!left) { left = f; this.at.push(this.spreads.length); } else { this.at.push(this.spreads.length); this.spreads.push({ l: left, r: f }); left = null; }
        });
      }
      for (const s of this.spreads) { s.l && this.L.append(s.l); s.r && this.R.append(s.r); }
      this.L.append(this.L.cast); this.R.append(this.R.cast);
      this.last = this.spreads.length - 1;
      el.append(book);
      this.pos = this.single ? 1 : clamp(this.pos, 0, this.last);
      this.size();
      this.render();
    }
    size() {
      const el = this.stage, foot = $('.mag-foot', el), page = innerWidth - 2 * parseFloat(getComputedStyle($('#results .wrap')).paddingLeft);
      if (this.single) {
        const w = page;
        el.style.setProperty('--mw', `${w}px`);
        el.style.setProperty('--pic-h', `${Math.round(Math.max(w * 0.43, 204))}px`);
        // every page is as tall as the fullest one, so nothing below it jumps
        let h = 0;
        for (const { r } of this.spreads) if (r) { r.style.cssText = 'position:relative;inset:auto;height:auto'; h = Math.max(h, r.offsetHeight); r.style.cssText = ''; }
        el.style.setProperty('--mh', `${Math.ceil(h)}px`);
      } else {
        const cs = getComputedStyle(this.stage);
        const room = innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 2 * parseFloat(cs.rowGap) - $('.mag-head', this.stage).offsetHeight - (foot.offsetHeight ? foot.offsetHeight + parseFloat(cs.rowGap) : 0) - (this.index ? this.index.offsetHeight : 0);
        const wide = page;
        let h = clamp(room, 400, 800), w = wide / h < 2.3 ? wide : h * 2.1;
        // a page must hold its words: widen or heighten until the fullest one fits
        el.style.setProperty('--mw', `${Math.round(w)}px`); el.style.setProperty('--mh', `${Math.round(h)}px`);
        for (let i = 0; i < 10 && this.overfull(); i++) {
          if (w < wide) w = Math.min(wide, w * 1.05); else h *= 1.04;
          el.style.setProperty('--mw', `${Math.round(w)}px`); el.style.setProperty('--mh', `${Math.round(h)}px`);
        }
      }
      this.leaves.clear();
      $$('.leaf', this.book).forEach((l) => l.remove());
      this.w = this.R.offsetWidth; this.h = this.R.offsetHeight;
    }
    overfull() { return $$('.pg-txt', this.el).some((t) => t.scrollHeight > t.clientHeight + 1 || t.offsetTop + t.offsetHeight > t.parentElement.clientHeight + 1); }
    refit() {
      if ((this.single ? 'single' : 'spread') !== this.mode) this.build(); else { this.size(); this.render(); }
      if (motion) ScrollTrigger.refresh();
    }

    /* ---- one leaf: the same two faces, copied into strips hinged to each other ---- */
    leaf(k) {
      if (this.leaves.has(k)) return this.leaves.get(k);
      const N = this.single ? 12 : 18, px = window.devicePixelRatio || 1;
      // strips begin and end on whole device pixels, and lap over each other, or the page beneath shows through the joins
      const sw = Math.ceil((this.w / N) * px) / px, lap = 1.5, left = (i) => i * sw, wide = (i) => (i < N - 1 ? sw : this.w - left(N - 1));
      const el = document.createElement('div'); el.className = 'leaf'; el.setAttribute('aria-hidden', 'true'); el.inert = true;
      const front = this.spreads[k].r, back = this.spreads[k + 1].l;
      const strips = [];
      let host = el;
      for (let i = 0; i < N; i++) {
        const s = document.createElement('div'); s.className = 'strip';
        s.style.width = `${wide(i)}px`; if (i) s.style.left = `${sw}px`;
        const side = (cls, src, x) => {
          const d = document.createElement('div'); d.className = cls;
          const c = src ? src.cloneNode(true) : document.createElement('div');
          if (!src) { c.className = 'face'; c.style.background = 'linear-gradient(90deg,#dfe9f4,#f6f9fc 40%)'; }
          c.classList.remove('is-on'); c.style.width = `${this.w}px`; c.style.left = `${x}px`;
          $$('[id]', c).forEach((n) => n.removeAttribute('id'));
          const sh = document.createElement('div'); sh.className = 'shade';
          d.append(c, sh); s.append(d); return sh;
        };
        const f = side('sf', front, -left(i)), b = side('sb', back, -(this.w - left(i) - wide(i)));
        if (i < N - 1) s.children[0].style.right = `${-lap}px`;
        if (i) s.children[1].style.left = `${-lap}px`;
        strips.push({ s, f, b }); host.append(s); host = s;
      }
      this.book.append(el);
      const leaf = { el, strips };
      this.leaves.set(k, leaf);
      return leaf;
    }

    /* ---- drawing a moment ---- */
    render() {
      const p = clamp(this.pos + this.peek, this.single ? 1 : 0, this.last);
      let k = Math.floor(p), t = p - k;
      if (t < 0.0015) t = 0; else if (t > 0.9985) { k += 1; t = 0; }
      const on = new Set();
      if (!t) { on.add(this.spreads[k].l); on.add(this.spreads[k].r); } else { on.add(this.spreads[k].l); on.add(this.spreads[k + 1].r); }
      for (const s of this.spreads) for (const f of [s.l, s.r]) if (f) f.classList.toggle('is-on', on.has(f));
      if (!t && !this.woken && [...on].some((f) => f && $('.pg-notes', f))) { this.woken = true; this.el.classList.add('is-woken'); }
      for (const [i, leaf] of this.leaves) if (i !== k || !t) leaf.el.classList.remove('is-on');
      if (t) {
        const { el, strips } = this.leaf(k);
        el.classList.add('is-on');
        // the free edge leads and the spine follows, so the sheet curls over as a hand would take it
        const N = strips.length, lead = 0.42;
        const angle = (x) => { const u = clamp(t * (1 + lead) - lead * (1 - x), 0, 1); return -180 * (u * u * (3 - 2 * u)); };
        const dark = (x) => Math.sin((-angle(clamp(x, 0, 1)) * Math.PI) / 180);
        const tone = (way, from, to) => `linear-gradient(${way}, rgba(0,29,58,${from.toFixed(3)}), rgba(0,29,58,${to.toFixed(3)}))`;
        let before = 0;
        strips.forEach(({ s, f, b }, i) => {
          const a = angle(i / (N - 1));
          s.style.transform = `rotateY(${(a - before).toFixed(3)}deg)`;
          before = a;
          // each strip shades from its own hinge to the next, so the light runs smoothly round the bend
          const d0 = dark((i - 0.5) / (N - 1)), d1 = dark((i + 0.5) / (N - 1));
          f.style.background = tone('90deg', d0 * 0.4, d1 * 0.4);
          b.style.background = tone('270deg', d0 * 0.28, d1 * 0.28);
        });
      }
      const lift = Math.sin(Math.PI * t);
      this.R.cast.style.opacity = (lift * (t < 0.5 ? 1 : 0.75)).toFixed(3);
      this.L.cast.style.opacity = (this.spreads[k].l && t > 0.3 ? lift * 0.9 : 0).toFixed(3);
      // closed, the cover sits in the middle; as it opens the book makes room for its other half
      if (!this.single) { const o = clamp(p, 0, 1); this.masthead.style.opacity = smooth(0.45, 0.95, o).toFixed(3); this.book.style.transform = `translateX(${(-25 * (1 - o * o * (3 - 2 * o))).toFixed(3)}%)`; }
      this.mark(Math.round(clamp(this.pos, 1, this.last)));
    }
    mark(s) {
      if (s === this.here) return;
      this.here = s;
      if (this.index) $$('button', this.index).forEach((b, i) => {
        const now = this.at[i] === s;
        now ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
        if (now && this.single && this.index.scrollWidth > this.index.clientWidth) this.index.scrollTo({ left: b.offsetLeft - 24, behavior: 'smooth' });
      });
      $$('.mag-prev', this.stage).forEach((b) => { b.disabled = s <= 1; });
      $$('.mag-next', this.stage).forEach((b) => { b.disabled = s >= this.last; });
      $('.mag-count', this.stage).textContent = `${this.at.indexOf(s) + 1} of ${this.names.length}`;
      this.el.classList.toggle('is-last', s >= this.last);
      // cut the next leaves while nothing is moving, so a turn never waits for them
      const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 300));
      for (const k of [s, s - 1]) if (k >= (this.single ? 1 : 0) && k < this.last) idle(() => this.w && this.leaf(k));
    }

    /* ---- moving ---- */
    to(s, quick) {
      s = clamp(s, 1, this.last);
      if (this.seekTo) { this.seekTo(s); return; }
      const far = Math.abs(s - this.pos);
      gsap.to(this, { pos: s, duration: quick ? 0.5 : clamp(0.55 + far * 0.5, 0.6, 1.7), ease: quick ? 'power2.out' : 'power2.inOut', overwrite: true, onUpdate: () => this.render() });
    }
    go(d) { this.to(Math.round(clamp(this.pos, 1, this.last)) + d); }
    listen() {
      const { el, stage, index } = this;
      if (index) index.replaceChildren(...this.names.map((n, i) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.addEventListener('click', () => this.to(this.at[i])); li.append(b); return li; }));
      const prev = $('.mag-head .mag-prev', stage), next = $('.mag-head .mag-next', stage);
      $$('.mag-prev', stage).forEach((b) => b.addEventListener('click', () => this.go(-1)));
      $$('.mag-next', stage).forEach((b) => b.addEventListener('click', () => this.go(1)));
      // the corner lifts when the pointer comes near it
      const lift = (v) => gsap.to(this, { peek: v, duration: 0.5, ease: 'power3.out', overwrite: 'auto', onUpdate: () => this.render() });
      if (fine) {
        next.addEventListener('pointerenter', () => this.pos < this.last && lift(0.13)); next.addEventListener('pointerleave', () => lift(0));
        prev.addEventListener('pointerenter', () => this.pos > 1 && lift(-0.13)); prev.addEventListener('pointerleave', () => lift(0));
        next.addEventListener('click', () => lift(0)); prev.addEventListener('click', () => lift(0));
      }
      addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        if (/INPUT|TEXTAREA|VIDEO/.test(document.activeElement.tagName) || root.classList.contains('menu-open') || !$('#box').hidden) return;
        const r = el.getBoundingClientRect();
        if (r.top > innerHeight * 0.6 || r.bottom < innerHeight * 0.4) return;
        e.preventDefault(); this.go(e.key === 'ArrowRight' ? 1 : -1);
      });
      // take a page and pull it
      let grab = null;
      el.addEventListener('pointerdown', (e) => { if (e.button) return; grab = { x: e.clientX, y: e.clientY, from: this.pos, id: e.pointerId, moved: false, t: performance.now() }; });
      el.addEventListener('pointermove', (e) => {
        if (!grab || e.pointerId !== grab.id) return;
        const dx = e.clientX - grab.x, dy = e.clientY - grab.y;
        if (!grab.moved) {
          if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy)) return;
          grab.moved = true; el.setPointerCapture(e.pointerId); el.classList.add('is-drag'); gsap.killTweensOf(this);
        }
        const base = Math.round(grab.from), want = clamp(grab.from - dx / (this.w * (this.single ? 1.05 : 1.7)), Math.max(1, base - 1), Math.min(this.last, base + 1));
        if (this.seekTo) this.seekTo(want, true); else { this.pos = want; this.render(); }
      });
      const drop = (e) => {
        if (!grab || e.pointerId !== grab.id) return;
        const g = grab; grab = null; el.classList.remove('is-drag');
        if (!g.moved) return;
        el.addEventListener('click', (c) => { c.preventDefault(); c.stopPropagation(); }, { capture: true, once: true });
        setTimeout(() => el.dispatchEvent(new Event('mag-settled')), 0);
        const dx = e.clientX - g.x, brisk = Math.abs(dx) / (performance.now() - g.t) > 0.35;
        const base = Math.round(g.from);
        this.to(Math.abs(this.pos - base) > 0.3 || brisk ? base - Math.sign(dx) : base, true);
      };
      el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
      el.addEventListener('dragstart', (e) => e.preventDefault());
    }

    /* ---- the scroll turns the pages ---- */
    pin() {
      const STEP = 0.72, REST = 0.2;                      // screens of scroll per page; the part of each step a spread lies flat
      const OPEN = 0.62, EARLY = 0.1;                     // the cover is seen whole, then opens, before the first page is turned
      const turns = this.last - 1, tail = 0.3, span = OPEN + turns + tail;
      let st, opening = 0, turned = 0;
      const sync = () => { this.pos = opening + turned; this.render(); };
      const lid = (s) => { opening = s.progress; sync(); };
      ScrollTrigger.create({ trigger: this.stage, start: `top ${EARLY * 100}%`, end: () => '+=' + Math.round(innerHeight * (EARLY + STEP * (OPEN - 0.06))), onUpdate: lid, onRefresh: lid });
      const read = (s) => { const q = Math.max(0, s.progress * span - OPEN), i = Math.min(turns, Math.floor(q)); turned = i >= turns ? turns : i + clamp((q - i - REST) / (1 - 2 * REST), 0, 1); sync(); };
      st = ScrollTrigger.create({ trigger: this.stage, pin: true, start: 'top top', end: () => '+=' + Math.round(innerHeight * STEP * span), invalidateOnRefresh: true, onUpdate: read, onRefresh: read });
      const where = (pos) => { const v = clamp(pos - 1, 0, turns), i = Math.min(turns - 1, Math.floor(v)), f = v - i; const q = f === 0 ? i + 0.04 : f === 1 ? i + 1.04 : i + REST + f * (1 - 2 * REST); return st.start + ((st.end - st.start) * (OPEN + q)) / span; };
      const travel = (y, now, far, time) => {
        if (lenis) lenis.scrollTo(y, now ? { immediate: true } : { duration: time || clamp(0.7 + far * 0.45, 0.7, 2), easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) });
        else scrollTo({ top: y, behavior: now ? 'auto' : 'smooth' });
      };
      this.seekTo = (pos, now, time) => travel(where(pos), now, Math.abs(pos - this.pos), time);
      // never leave a page standing in the air: when the scroll stops, it falls the way it was going
      let idle, dir = 1, was = scrollY;
      addEventListener('scroll', () => {
        if (scrollY !== was) dir = scrollY > was ? 1 : -1; was = scrollY;
        clearTimeout(idle);
        idle = setTimeout(() => {
          if (!st.isActive || this.el.classList.contains('is-drag')) return;
          if (opening > 0.04 && opening < 0.97) { dir > 0 ? this.seekTo(1) : travel(st.start - innerHeight * EARLY, false, 1); return; }
          const t = turned - Math.floor(turned);
          if (t < 0.001) return;
          this.seekTo(1 + Math.floor(turned) + ((dir > 0 ? t > 0.22 : t > 0.78) ? 1 : 0));
        }, 170);
      }, { passive: true });
    }
  }

  const codeMag = $('#code-mag');
  if (codeMag && motion) {
    root.classList.add('has-mag');
    const mag = new Magazine(codeMag, { stage: $('#code-stage'), index: $('#code-index') });
    mag.listen(); mag.here = 0;
    mag.size(); mag.render();
    if (fine && innerWidth >= 900 && $('#code-stage').offsetHeight <= innerHeight + 2) mag.pin();   // only when the whole book fits on the screen
    else if (!mag.single) ScrollTrigger.create({ trigger: codeMag, start: 'center 66%', once: true, onEnter: () => mag.to(1) });
    window.__mag = mag;
    ready.then(() => { mag.size(); mag.render(); });
    document.fonts && document.fonts.ready.then(() => { mag.size(); mag.render(); });
  }

  /* ---- marquees: the publications and the clients run with the scroll ---- */
  const marquees = $$('[data-marquee]').map((track) => {
    if (calm) { track.style.flexWrap = 'wrap'; track.style.width = 'auto'; track.style.rowGap = '0.6rem'; return null; }
    const originals = [...track.children];
    const fill = () => {
      while (track.scrollWidth < innerWidth * 2.4) {
        for (const li of originals) { const copy = li.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); track.appendChild(copy); }
      }
    };
    fill();
    return { track, x: 0, speed: Number(track.dataset.speed || 1), span: () => originals.reduce((w, li) => w + li.offsetWidth, 0) + parseFloat(getComputedStyle(track).columnGap || 0) * originals.length };
  }).filter(Boolean);
  if (marquees.length) {
    let last = performance.now(), dir = 1;
    const run = (now) => {
      requestAnimationFrame(run);
      const dt = Math.min(64, now - last); last = now;
      if (Math.abs(velocity) > 0.5) dir = velocity > 0 ? 1 : -1;
      for (const m of marquees) {
        const span = m.span();
        m.x -= (0.045 * m.speed * dir + velocity * 0.035) * dt;
        if (m.x <= -span) m.x += span;
        if (m.x > 0) m.x -= span;
        m.track.style.transform = `translate3d(${m.x.toFixed(1)}px,0,0)`;
      }
      velocity *= 0.92;
    };
    requestAnimationFrame(run);
  }

  /* ---- the cards: light, tilt and a cursor that comes to meet the pointer ---- */
  const tiltable = (card, strength = 1) => {
    if (!fine || !motion) return;
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    const tag = $('.t-cursor', card);
    gsap.set(card, { transformPerspective: 1300 });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      rx((0.5 - py) * 7 * strength); ry((px - 0.5) * 9 * strength);
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      if (tag) {
        const t = tag.getBoundingClientRect();
        tag.style.setProperty('--fx', `${clamp((e.clientX - t.left) * 0.45, -220, 40).toFixed(0)}px`);
        tag.style.setProperty('--fy', `${clamp((e.clientY - t.top) * 0.45, -20, 200).toFixed(0)}px`);
      }
    });
    card.addEventListener('pointerleave', () => {
      rx(0); ry(0);
      if (tag) { tag.style.setProperty('--fx', '0px'); tag.style.setProperty('--fy', '0px'); }
    });
  };

  // each card is dealt onto the table as the scroll reaches it
  const deal = (card, trigger, i) => {
    if (!motion) return;
    const side = i % 2 ? 1 : -1;
    const tilt = parseFloat(getComputedStyle(card).getPropertyValue('--tilt')) || 0;
    card.style.rotate = 'none';
    if (innerWidth < 900) {
      gsap.set(card, { y: 56, rotation: side * 4, scale: 0.97, autoAlpha: 0 });
      ready.then(() => ScrollTrigger.create({ trigger, start: 'top 94%', once: true, onEnter: () => gsap.to(card, { y: 0, rotation: tilt, scale: 1, autoAlpha: 1, duration: 0.85, ease: 'power3.out' }) }));
      return;
    }
    // solid almost at once: only the movement is tied to the scroll, so a card is never read through
    gsap.timeline({ scrollTrigger: { trigger, start: 'top 98%', end: 'top 62%', scrub: 0.6 } })
      .fromTo(card, { y: 150, rotation: side * 10, scale: 0.9 }, { y: 0, rotation: tilt, scale: 1, ease: 'power2.out', duration: 1 }, 0)
      .fromTo(card, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', duration: 0.22 }, 0);
  };

  $$('.t-card').forEach((card, i) => {
    // wrap, so the trigger stays put while the card travels
    const seat = document.createElement('div'); seat.className = 't-seat';
    card.replaceWith(seat); seat.append(card);
    deal(card, seat, i); tiltable(card);
  });

  /* ---- the writing: two columns of cards, reshuffled by the filters ---- */
  const grid = $('#work-grid');
  const items = $$('.w-item', grid);
  let shown = items.slice();
  let cols = [];
  const wide = () => innerWidth > 820;
  const place = (list) => {
    cols.forEach((c) => c.replaceChildren());
    for (const item of list) {
      const col = cols.reduce((a, b) => (a.offsetHeight <= b.offsetHeight ? a : b));
      col.appendChild(item);
    }
  };
  const build = () => {
    const n = wide() ? 2 : 1;
    if (cols.length === n) return;
    grid.replaceChildren();
    grid.classList.add('is-built');
    cols = Array.from({ length: n }, () => { const d = document.createElement('div'); d.className = 'w-col'; grid.appendChild(d); return d; });
    place(shown);
    if (motion) ScrollTrigger.refresh();
  };
  window.__showAll = () => { const all = $('.filters button[data-filter="all"]'); if (all && all.getAttribute('aria-pressed') !== 'true') all.click(); };
  if (grid) {
    build();
    items.forEach((item, i) => { const card = $('.w-card', item); deal(card, item, i); tiltable(card); });
    let resizing;
    addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(build, 200); });
    document.fonts && document.fonts.ready.then(() => { place(shown); if (motion) ScrollTrigger.refresh(); });
  }

  /* ---- the design boards: every one a card, three columns abreast ---- */
  const dGrid = $('#design-grid');
  if (dGrid) {
    const boards = $$('.d-item', dGrid);
    let dCols = [];
    const count = () => (innerWidth > 1000 ? 3 : 2);
    const lay = () => {
      const n = count();
      if (dCols.length === n) return;
      dGrid.replaceChildren();
      dGrid.classList.add('is-built');
      dCols = Array.from({ length: n }, () => { const d = document.createElement('div'); d.className = 'd-col'; dGrid.appendChild(d); return d; });
      for (const item of boards) dCols.reduce((a, b) => (a.offsetHeight <= b.offsetHeight ? a : b)).appendChild(item);
      if (motion) ScrollTrigger.refresh();
    };
    lay();
    boards.forEach((item, i) => { const card = $('.d-card', item); deal(card, item, i); tiltable(card, 0.8); });
    let relay;
    addEventListener('resize', () => { clearTimeout(relay); relay = setTimeout(lay, 200); });
  }

  /* ---- the viewer: a board or a film opens where you are ---- */
  const box = $('#box'), viewer = $('#box-stage');
  if (box) {
    let from = null;
    const close = () => {
      if (box.hidden) return;
      box.classList.remove('is-open');
      setTimeout(() => { box.hidden = true; viewer.replaceChildren(); }, 350);
      lenis && lenis.start();
      document.documentElement.style.overflow = '';
      from && from.focus({ preventScroll: true });
    };
    const open = (link) => {
      from = link;
      let node;
      if (link.dataset.box === 'video') {
        node = document.createElement('video');
        node.controls = true; node.playsInline = true; node.autoplay = true; node.src = link.href;
      } else {
        node = new Image();
        node.alt = ($('img', link) || {}).alt || '';
        let tried = false;
        node.onerror = () => { if (!tried) { tried = true; node.src = link.href + (link.href.includes('?') ? '&' : '?') + 'retry=' + Date.now(); } };
        node.src = link.href;
      }
      viewer.replaceChildren(node);
      box.hidden = false;
      requestAnimationFrame(() => box.classList.add('is-open'));
      lenis && lenis.stop();
      document.documentElement.style.overflow = 'hidden';
      $('#box-close').focus({ preventScroll: true });
      const disc = $('#cur'); disc && disc.classList.remove('is-on');
    };
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[data-box]');
      if (link && !e.metaKey && !e.ctrlKey) { e.preventDefault(); open(link); return; }
      if (!box.hidden && (e.target === box || e.target === viewer || e.target.closest('#box-close'))) close();
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  const filters = $$('.filters button');
  filters.forEach((btn) => btn.addEventListener('click', () => {
    const group = btn.dataset.filter;
    filters.forEach((b) => b.setAttribute('aria-pressed', b === btn));
    const next = items.filter((item) => group === 'all' || item.dataset.group === group);
    const before = new Map(shown.map((item) => [item, item.getBoundingClientRect()]));
    shown = next;
    place(shown);
    if (!motion) return;
    // measure and refresh with every card at rest, then let them travel
    gsap.killTweensOf(items);
    gsap.set(items, { x: 0, y: 0, rotation: 0, autoAlpha: 1 });
    const after = new Map(shown.map((item) => [item, item.getBoundingClientRect()]));
    ScrollTrigger.refresh();
    shown.forEach((item, i) => {
      const was = before.get(item), now = after.get(item);
      if (was) {
        gsap.fromTo(item, { x: was.left - now.left, y: was.top - now.top }, { x: 0, y: 0, duration: 0.9, ease: 'power4.out', overwrite: true });
      } else {
        gsap.fromTo(item, { y: 90, rotation: i % 2 ? 6 : -6, autoAlpha: 0 }, { y: 0, rotation: 0, autoAlpha: 1, duration: 0.8, ease: 'power4.out', delay: 0.05 * i, overwrite: true });
      }
    });
  }));

  /* ---- columns drift against each other, and lean into the scroll ---- */
  if (motion) {
    const drifting = [...$$('.t-col'), ...$$('.w-col'), ...$$('.d-col')];
    drifting.forEach((col, i) => {
      if (i % 2 === 0 || !wide()) return;
      gsap.to(col, { y: -90, ease: 'none', scrollTrigger: { trigger: col.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
    });
    const setters = drifting.map((col) => gsap.quickSetter(col, 'skewY', 'deg'));
    let lean = 0;
    gsap.ticker.add(() => {
      const target = clamp(velocity * 0.045, -2.2, 2.2);
      lean += (target - lean) * 0.12;
      const v = Math.abs(lean) < 0.01 ? 0 : lean;
      setters.forEach((set, i) => set(i % 2 ? -v : v));
    });
  }

  /* ---- the pointer's label ---- */
  const cur = $('#cur');
  if (cur && fine && motion) {
    document.documentElement.classList.add('has-cur');
    const x = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3.out' });
    const y = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3.out' });
    let px = -1, py = -1, asked = false;
    const name = (target) => {
      const el = target && target.closest ? target.closest('[data-cursor]') : null;
      cur.classList.toggle('is-on', !!el);
      cur.classList.toggle('is-play', !!el && el.id === 'reel-play');
      if (el) {
        cur.firstElementChild.firstElementChild.textContent = el.dataset.cursor;
        cur.classList.toggle('on-night', !!el.closest('[data-tone]'));
      }
    };
    addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; x(px); y(py); name(e.target); }, { passive: true });
    addEventListener('scroll', () => { if (asked || px < 0) return; asked = true; requestAnimationFrame(() => { asked = false; name(document.elementFromPoint(px, py)); }); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
  }

  /* ---- services open and close with some give ---- */
  for (const d of $$('.service')) {
    const summary = $('summary', d), body = $('ul', d);
    summary.addEventListener('click', (e) => {
      if (!motion) return;
      e.preventDefault();
      if (!d.open) {
        d.open = true;
        gsap.fromTo(body, { height: 0, autoAlpha: 0 }, { height: 'auto', autoAlpha: 1, duration: 0.6, ease: 'power3.out', clearProps: 'height', onComplete: () => ScrollTrigger.refresh() });
        gsap.from($$('li', body), { y: 14, autoAlpha: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05, delay: 0.08 });
      } else {
        gsap.to(body, { height: 0, autoAlpha: 0, duration: 0.4, ease: 'power3.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }); ScrollTrigger.refresh(); } });
      }
    });
  }

  /* ---- the showreel: a silent loop at the top, until it is played with sound ---- */
  const small = matchMedia('(max-width: 820px)').matches;
  const reel = $('#reel'), reelLoop = $('#reel-loop'), play = $('#reel-play');
  if (reelLoop) {
    reelLoop.addEventListener('playing', () => reel.classList.add('is-live'));
    // the silent loop must keep turning: restart it if a browser lets it end or pauses it
    const silent = () => !calm && reelLoop.isConnected && reelLoop.muted && !reel.classList.contains('is-playing');
    const again = () => { if (silent() && reelLoop.paused) { const p = reelLoop.play(); if (p && p.catch) p.catch(() => {}); } };
    reelLoop.addEventListener('ended', () => { if (silent()) { reelLoop.currentTime = 0; again(); } });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) again(); });
    addEventListener('pageshow', again);
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { if (es[0].isIntersecting) again(); }).observe(reel);
    if (calm) reelLoop.removeAttribute('loop');
    ready.then(() => {
      if (calm || reel.classList.contains('is-playing')) return;
      try { reelLoop.currentTime = 0; } catch (err) { /* not seekable yet */ }
      const p = reelLoop.play();
      if (p && p.catch) p.catch(() => {});      // refused (power saving): the stills keep turning
    });
  }
  const reelLabel = $('#reel-label');
  if (reelLabel && play) reelLabel.addEventListener('click', () => play.isConnected && play.click());
  if (play) play.addEventListener('click', () => {
    if (reelLabel) { $$('.reel-cue', reelLabel).forEach((n) => n.remove()); reelLabel.style.cursor = 'default'; }
    const vertical = small && innerHeight > innerWidth;
    let v = reelLoop;
    if (vertical || !v) {
      // phones held upright get the upright cut
      v = document.createElement('video');
      v.playsInline = true; v.preload = 'auto';
      v.src = 'showreel/mike-whyle-showreel-2026-vertical.mp4';
      reel.classList.add('is-vertical');
      reel.replaceChildren(v);
    } else {
      play.remove();
      $('.reel-stills', reel) && $('.reel-stills', reel).remove();
      v.removeAttribute('aria-hidden');
    }
    v.muted = false; v.loop = false; v.controls = true;
    v.setAttribute('controlslist', 'nodownload');
    reel.classList.add('is-playing', 'is-live');
    try { v.currentTime = 0; } catch (err) { /* not seekable yet */ }
    v.play().catch(() => {});
    cur && cur.classList.remove('is-on', 'is-play');
  });

  /* ---- the film loops: every one starts loading as soon as the page opens ---- */
  const loops = $$('.film video[data-loop]');
  if (loops.length) {
    const dir = small ? 'video/loops-m/' : 'video/loops/';
    const seen = new Set();
    const start = (v) => { if (!calm && seen.has(v)) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } };
    loops.forEach((v) => {
      let tried = false;
      // a loop that fails is fetched once more; if it fails again its poster stays, which is a still from the film
      v.addEventListener('error', () => {
        if (tried) return;
        tried = true;
        setTimeout(() => { v.src = dir + v.dataset.loop + '.mp4?retry=' + Date.now(); v.load(); start(v); }, 1500);
      });
    });
    ready.then(() => {
      loops.forEach((v) => { v.src = dir + v.dataset.loop + '.mp4'; v.load(); });
      if ('IntersectionObserver' in window) {
        // loading is upfront; playing is only for the films in view, to spare the battery
        const watch = new IntersectionObserver((entries) => {
          for (const { target: v, isIntersecting } of entries) {
            if (isIntersecting) { seen.add(v); start(v); } else { seen.delete(v); if (!v.paused) v.pause(); }
          }
        }, { threshold: 0.2 });
        loops.forEach((v) => watch.observe(v));
      } else {
        loops.forEach((v) => { seen.add(v); start(v); });
      }
      // then the full-size design boards, so the viewer opens them at once
      const later = window.requestIdleCallback || ((fn) => setTimeout(fn, 1200));
      later(() => $$('.d-card[data-box], .d-open[data-box]').forEach((a) => { const im = new Image(); im.decoding = 'async'; im.src = a.href; }));
    });
  }

  if (motion) {
    // the last thing on the page: he comes up out of the dark, then signs it
    const bye = $('#goodbye');
    gsap.set('.goodbye-mike', { autoAlpha: 0, yPercent: 12, scale: 0.94 }); gsap.set('.goodbye-mark', { autoAlpha: 0, y: 24, rotation: -6 });
    ready.then(() => ScrollTrigger.create({ trigger: bye, start: 'top 82%', once: true, onEnter: () => gsap.timeline()
      .to('.goodbye-mike', { autoAlpha: 1, yPercent: 0, scale: 1, duration: 1.6, ease: 'power3.out' })
      .to('.goodbye-mark', { autoAlpha: 1, y: 0, rotation: 0, duration: 0.9, ease: 'power3.out' }, 0.7) }));
    gsap.fromTo('#reel', { scale: 0.82, autoAlpha: 0.2 }, { scale: 1, autoAlpha: 1, ease: 'power2.out', scrollTrigger: { trigger: '#showreel', start: 'top 92%', end: 'top 30%', scrub: 0.5 } });

    const rail = $('#film-rail'), stage = $('.rail-stage'), track = $('#film-track'), progress = $('#film-progress');
    if (rail && fine && innerWidth > 900) {
      rail.classList.add('is-pinned');
      const distance = () => Math.max(0, track.scrollWidth - innerWidth);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage, pin: true, scrub: 0.7, start: 'top top', end: () => '+=' + distance(), invalidateOnRefresh: true,
          onUpdate: (self) => { progress.style.transform = `scaleX(${self.progress.toFixed(4)})`; },
        },
      });
      tl.to(track, { x: () => -distance(), ease: 'none' }, 0)
        .fromTo($$('.film video'), { xPercent: -4.5 }, { xPercent: 4.5, ease: 'none' }, 0);
    }

  }

  /* ---- the header takes the tone of whatever is under it ---- */
  const toned = $$('main > [data-tone]');
  let tone = 'sky';
  const readTone = () => {
    const here = toned.filter((s) => { const r = s.getBoundingClientRect(); return r.top <= 62 && r.bottom > 62; }).pop();
    // the hero holds still underneath while the white sheet is drawn over it
    const sheet = $('#results').getBoundingClientRect();
    const next = here && !(here.id === 'intro' && sheet.top <= 62) ? here.dataset.tone : '';
    if (next === tone) return;
    tone = next;
    top.classList.toggle('on-sky', tone === 'sky'); top.classList.toggle('on-night', tone === 'night');
  };
  addEventListener('scroll', () => requestAnimationFrame(readTone), { passive: true });
  readTone();

  /* ---- the menu on narrower screens ---- */
  const menu = $('#top-menu');
  if (menu) {
    const set = (open) => { root.classList.toggle('menu-open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; if (lenis) open ? lenis.stop() : lenis.start(); };
    menu.addEventListener('click', () => set(!root.classList.contains('menu-open')));
    $$('#top-nav a').forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { set(false); menu.focus(); } });
    addEventListener('resize', () => { if (innerWidth > 1180 && root.classList.contains('menu-open')) set(false); });
  }

  /* ---- the nav marks the section in view ---- */
  const links = $$('.top-nav a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const places = $$('main > section[id]');
    const inView = new Set();
    const spy = new IntersectionObserver((entries) => {
      for (const e of entries) e.isIntersecting ? inView.add(e.target) : inView.delete(e.target);
      const here = places.filter((el) => inView.has(el)).pop();
      links.forEach((a) => a.classList.toggle('is-here', !!here && byId.get(here.id) === a));
    }, { rootMargin: '-28% 0px -67% 0px' });
    places.forEach((el) => spy.observe(el));
  }

  if (motion) {
    // the films pin further up the page than the cards that come after them, so measure in page order
    ScrollTrigger.sort();
    addEventListener('load', () => ScrollTrigger.refresh());
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
    ready.then(() => requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      // arriving with an address like #writing: go there once everything is measured
      const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (target && target.id === 'code' && window.__mag && window.__mag.seekTo) window.__mag.seekTo(1, true);
      else if (target) lenis ? lenis.scrollTo(target, { offset: target.matches('.hero, .code') ? 0 : -56, immediate: true }) : target.scrollIntoView();
    }));
  }
})();
