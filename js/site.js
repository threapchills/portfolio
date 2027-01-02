/* The home page (January 2027). The page reads without any of this; with it,
   the sky opens, the magazine turns its pages and the scroll has some weight.
   Needs GSAP, ScrollTrigger and Lenis (js/vendor/) and js/magazine.js. The reading pages still use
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
    if (!bar) return;
    // full at the last word of the page; then, as the page comes round to its beginning, the line draws in again
    const round = $('#again'), end = round ? round.offsetTop - 0.7 * innerHeight : document.documentElement.scrollHeight;
    const max = end - innerHeight, over = round ? clamp((scrollY - max) / (round.offsetTop - max), 0, 1) : 0;
    bar.style.transformOrigin = over ? '100% 50%' : '0 50%';
    bar.style.transform = `scaleX(${over ? 1 - over : max > 0 ? clamp(scrollY / max, 0, 1) : 0})`;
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
  /* ---- going somewhere on the page ----
     Near by, the page scrolls there. Further off it would be a blur of turning
     pages, so a sheet of the sky comes down, and lifts on the right place. */
  const mags = [];
  const veil = $('#veil');
  const scrollToY = (y, { now, time } = {}) => {
    if (!lenis) scrollTo({ top: y, behavior: now || calm ? 'auto' : 'smooth' });
    // Lenis measures the page a moment late; behind the loading screen it still thinks the page is one screen tall
    else if (now) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); }
    else lenis.scrollTo(y, { duration: time || 1.2, easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) });
  };
  const goTo = (target, now) => {
    const mag = mags.find((m) => m.section === target || m.section.contains(target));
    const page = mag && mag.section !== target ? mag.page(target) : 0;
    const y = () => (mag ? mag.where(page) : target.getBoundingClientRect().top + scrollY - (target.matches('.hero, .contact') ? 0 : 56));
    const land = (quick) => { scrollToY(y(), { now: quick }); if (mag && !mag.pinned && (mag.jump || page !== Math.round(mag.pos))) { mag.touched = true; if (quick) mag.place(page); else mag.to(page); } };
    if (now || !motion || !veil) { land(now || !motion); return; }
    if (mag && mag.pinned && mag.held()) { mag.to(page); return; }
    if (Math.abs(y() - scrollY) < innerHeight * 2.5) { land(false); return; }
    gsap.timeline()
      .set(veil, { display: 'block' }).fromTo(veil, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: 'power1.in' })
      .add(() => land(true)).to(veil, { opacity: 0, duration: 0.5, ease: 'power1.out' }, '+=0.12').set(veil, { display: 'none' });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1), target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    goTo(target);
    history.replaceState(null, '', '#' + id);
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
  let rewind = () => {}, dress = () => {};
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
          .to({}, { duration: 12 }, 88);
        const tl = build();
        // the camera follows the scroll; the words keep their own time. Each part plays through when it is reached, and
        // back when it is passed again, so wherever the scroll stops nothing is ever left half drawn
        const say = (w) => gsap.timeline({ paused: true }).fromTo(w, veil, { ...clear, duration: 0.7, ease: 'power2.out', stagger: 0.02 });
        const cues = [
          [1.5, say(leadWords)],
          [32, say(secondWords)],
          [46, gsap.timeline({ paused: true })
            .fromTo(heroBox, { autoAlpha: 0, scale: 0.8, rotation: -6, x: -110 }, { autoAlpha: 1, scale: 1, rotation: 0, x: 0, duration: 0.85, ease: 'back.out(1.4)' })
            .fromTo([boxHead, boxText], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.14 }, 0.3)],
          [68, gsap.timeline({ paused: true }).fromTo(mark, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: 'power3.out' })],
        ];
        let rowOn = true;
        const cue = (at) => {
          const t = tl.time();
          for (const [when, part] of cues) {
            const on = t >= when;
            if (at === 'now') part.pause().progress(on ? 1 : 0);
            else if (on !== part.on) part.timeScale(on ? 1 : 1.9)[on ? 'play' : 'reverse']();
            part.on = on;
          }
          // the buttons leave before they would run under the header
          const show = row.getBoundingClientRect().top > 74;
          if (show !== rowOn || at === 'now') { rowOn = show; gsap.to(row, { autoAlpha: show ? 1 : 0, duration: at === 'now' ? 0 : 0.3, overwrite: true }); }
        };
        gsap.set(mark, { y: () => -over });
        tl.eventCallback('onUpdate', () => cue()); cue('now');
        rewind = () => { const st = tl.scrollTrigger, tw = st.getTween && st.getTween(); if (tw) tw.progress(1); tl.progress(st.progress); cue('now'); };
        // the opening frame again, for the end of the page
        dress = (stage) => {
          const q = (sel) => $$(sel, stage);
          gsap.set(q('.hero-scene'), { y: 0 }); gsap.set(q('.hero-land'), { x: 0, y: landFrom }); gsap.set(q('.hero-mike'), { x: 0, ...far });
          gsap.set(q('.glyph'), { x: 0, y: 0 }); gsap.set(q('.hero-row'), { autoAlpha: 1 }); gsap.set(q('.hero-row > *'), { autoAlpha: 1, y: 0 });
          gsap.set(q('.hero-copy .w, .hero-box, .hero-mark, .hero-sun'), { autoAlpha: 0 });
        };
        ScrollTrigger.addEventListener('refreshInit', () => { paintSky(); measure(); gsap.set(mark, { y: -over }); });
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
        hero.addEventListener('pointerleave', () => { gsap.to(sun, { autoAlpha: 0, duration: 0.8 }); lx(0); mx(0); gx.forEach((g) => g(0)); });
      }
    }
    let fitting;
    addEventListener('resize', () => { clearTimeout(fitting); fitting = setTimeout(refit, 150); });
    document.fonts && document.fonts.ready.then(refit);
    ready.then(refit);
  }

  /* ---- the four magazines (js/magazine.js) ---- */
  if (motion && window.Magazine) {
    root.classList.add('has-mz');
    for (const section of $$('.mz')) {
      $('.mz-book', section).classList.add('is-bound');
      mags.push(new Magazine(section, { scrollTo: scrollToY, blocked: () => root.classList.contains('menu-open') || !$('#box').hidden }));
    }
    let asked = false, still, was = scrollY, dir = 1;
    const read = () => { asked = false; for (const m of mags) m.sync(); };
    addEventListener('scroll', () => {
      if (scrollY !== was) { dir = scrollY > was ? 1 : -1; was = scrollY; }
      if (!asked) { asked = true; requestAnimationFrame(read); }
      clearTimeout(still); still = setTimeout(() => { for (const m of mags) m.rest(dir); }, 150);
    }, { passive: true });
    // a phone's address bar coming and going changes the height; that alone is no reason to bind the books again
    let wide = innerWidth, high = innerHeight, t;
    addEventListener('resize', () => {
      if (innerWidth === wide && (!fine || innerHeight === high)) return;
      wide = innerWidth; high = innerHeight;
      clearTimeout(t); t = setTimeout(() => { for (const m of mags) m.bind(); ScrollTrigger.refresh(); }, 160);
    });
    const refit = () => { for (const m of mags) m.size(); ScrollTrigger.refresh(); };
    document.fonts && document.fonts.ready.then(refit);
    ready.then(refit);
    window.__mags = mags;
  }

  /* ---- the four eyes ----
     A mouse or the keyboard opens the panel it is on. A finger has no hover, so there they
     open one after another as the section goes by, and a tap always goes to the magazine. */
  const eyes = $$('.eye');
  if (eyes.length) {
    const row = $('.eyes-row'), open = (el) => { for (const e of eyes) e.classList.toggle('is-open', e === el); };
    for (const el of eyes) { if (fine) el.addEventListener('pointerenter', () => open(el)); el.addEventListener('focus', () => { if (el.matches(':focus-visible')) open(el); }); }
    if (!fine) addEventListener('scroll', () => {
      const r = row.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const t = clamp((innerHeight * 0.72 - (r.top + r.height / 2)) / (innerHeight * 0.5), 0, 0.999);
      open(eyes[Math.floor(t * eyes.length)]);
    }, { passive: true });
    if (motion) ready.then(() => gsap.fromTo(eyes, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power4.inOut', stagger: 0.1, clearProps: 'clipPath', scrollTrigger: { trigger: row, start: 'top 82%', once: true } }));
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
        tag.style.setProperty('--fy', `${clamp((e.clientY - t.top) * 0.2, -14, 12).toFixed(0)}px`);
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

  /* ---- columns drift against each other, and lean into the scroll ---- */
  if (motion) {
    const drifting = $$('.t-col');
    drifting.forEach((col, i) => {
      if (i % 2 === 0 || innerWidth <= 820) return;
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
    addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; x(px); y(py); cur.classList.toggle('is-left', px > innerWidth - 110); cur.classList.toggle('is-up', py > innerHeight - 150); name(e.target); }, { passive: true });
    addEventListener('scroll', () => { if (asked || px < 0) return; asked = true; requestAnimationFrame(() => { asked = false; name(document.elementFromPoint(px, py)); }); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
  }

  /* ---- services: on a wide screen one page that turns to the chosen name; on a phone each opens in place ---- */
  const sg = $('#service-grid'), services = $$('.service');
  if (sg) {
    const wide = matchMedia('(min-width: 960px)');
    let desk = false, turning = null, hint;
    const show = (d, still) => {
      if (d.open && !d.classList.contains('is-going')) return;
      if (turning) turning.progress(1);      // quick hands: the last turn lands before the next begins
      const was = services.find((x) => x.open && x !== d);
      d.open = true;
      if (!was) return;
      if (!motion || still) { was.open = false; return; }
      const old = $('ul', was);
      old.classList.add('is-off'); was.classList.add('is-going');
      turning = gsap.timeline({ onComplete: () => { turning = null; was.open = false; was.classList.remove('is-going'); old.classList.remove('is-off'); gsap.set([old, $$('li', d)], { clearProps: 'all' }); } })
        .to(old, { rotationY: -96, duration: 0.62, ease: 'power2.in' })
        .fromTo($$('li', d), { x: 22, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out', stagger: 0.05 }, 0.3);
    };
    const lay = () => {
      desk = wide.matches; sg.classList.toggle('is-desk', desk);
      if (turning) turning.progress(1);
      services.forEach((d, i) => { d.open = desk && i === 0; gsap.set($('ul', d), { clearProps: 'all' }); });
    };
    for (const d of services) {
      const summary = $('summary', d), body = $('ul', d);
      // a pause on a name is enough; passing over one on the way to the page is not
      summary.addEventListener('pointerenter', (e) => { if (desk && e.pointerType === 'mouse') { clearTimeout(hint); hint = setTimeout(() => show(d), 170); } });
      summary.addEventListener('pointerleave', () => clearTimeout(hint));
      summary.addEventListener('click', (e) => {
        if (desk) { e.preventDefault(); clearTimeout(hint); show(d); return; }
        if (!motion) return;
        e.preventDefault();
        if (!d.open) {
          d.open = true;
          gsap.fromTo(body, { height: 0, autoAlpha: 0 }, { height: 'auto', autoAlpha: 1, duration: 0.6, ease: 'power3.out', clearProps: 'height', onComplete: () => ScrollTrigger.refresh() });
        } else {
          gsap.to(body, { height: 0, autoAlpha: 0, duration: 0.4, ease: 'power3.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }); ScrollTrigger.refresh(); } });
        }
      });
    }
    lay(); wide.addEventListener('change', () => { lay(); if (motion) ScrollTrigger.refresh(); });
  }

  /* ---- the showreel: a silent loop at the top, until it is played with sound ---- */
  const small = matchMedia('(max-width: 820px)').matches;
  const reel = $('#reel'), reelLoop = $('#reel-loop'), play = $('#reel-play');
  if (reelLoop) {
    reelLoop.addEventListener('playing', () => reel.classList.add('is-live'));
    // it runs only while it can be seen: a film playing out of sight still works the graphics card.
    // in view it must keep turning, so it is started again if a browser lets it end or pauses it
    let seen = false;
    const silent = () => !calm && reelLoop.isConnected && reelLoop.muted && !reel.classList.contains('is-playing');
    const again = () => { if (seen && silent() && reelLoop.paused) { const p = reelLoop.play(); if (p && p.catch) p.catch(() => {}); } };
    reelLoop.addEventListener('ended', () => { if (silent()) { reelLoop.currentTime = 0; again(); } });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) again(); });
    addEventListener('pageshow', again);
    reelLoop.addEventListener('canplay', again);
    new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; if (seen) again(); else $$('video', reel).forEach((v) => v.pause()); }).observe(reel);
    if (calm) reelLoop.removeAttribute('loop');
    ready.then(again);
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
      v.removeAttribute('aria-hidden');
    }
    v.muted = false; v.loop = false; v.controls = true;
    v.setAttribute('controlslist', 'nodownload');
    reel.classList.add('is-playing', 'is-live');
    try { v.currentTime = 0; } catch (err) { /* not seekable yet */ }
    v.play().catch(() => {});
    cur && cur.classList.remove('is-on', 'is-play');
  });

  /* ---- the film loops: every one starts loading as soon as the page opens. Which one plays is the magazine's business ---- */
  const loops = $$('.sp-film video[data-loop]');
  if (loops.length) {
    const dir = small ? 'video/loops-m/' : 'video/loops/';
    loops.forEach((v) => {
      let tried = false;
      v.addEventListener('playing', () => v.classList.add('is-live'));
      // a loop that fails is fetched once more; if it fails again its still stays, which is a frame of the film
      v.addEventListener('error', () => {
        if (tried) return;
        tried = true;
        setTimeout(() => { v.src = dir + v.dataset.loop + '.mp4?retry=' + Date.now(); v.load(); }, 1500);
      });
      v.addEventListener('canplay', () => { for (const m of mags) if (m.section.contains(v) && m.near && !m.jump) m.wake(Math.round(m.pos)); });
    });
    ready.then(() => {
      if (!calm) loops.forEach((v) => { v.src = dir + v.dataset.loop + '.mp4'; v.load(); });
      // then the full-size design boards, so the viewer opens them at once
      const later = window.requestIdleCallback || ((fn) => setTimeout(fn, 1200));
      later(() => $$('.sp a[data-box]').forEach((a) => { const im = new Image(); im.decoding = 'async'; im.src = a.href; }));
    });
  }

  if (motion) {
    // the last thing on the page: a white moon rises, he comes up in front of it, then signs it
    const bye = $('#goodbye');
    gsap.set('.goodbye-glow', { autoAlpha: 0, scale: 0.55, yPercent: -50, y: 0 }); gsap.set('.goodbye-mike', { autoAlpha: 0, yPercent: 9, scale: 0.95, transformOrigin: '50% 100%' }); gsap.set('.goodbye-mark', { autoAlpha: 0, y: 24, rotation: -6 });
    ready.then(() => ScrollTrigger.create({ trigger: bye, start: 'top 70%', once: true, onEnter: () => gsap.timeline()
      .to('.goodbye-glow', { autoAlpha: 1, scale: 1, duration: 2, ease: 'power3.out' })
      .to('.goodbye-mike', { autoAlpha: 1, yPercent: 0, scale: 1, duration: 1.6, ease: 'power3.out' }, 0.15)
      .to('.goodbye-mark', { autoAlpha: 1, y: 0, rotation: 0, duration: 0.9, ease: 'power3.out' }, 0.7) }));
    // the services arrive one after another
    ready.then(() => ScrollTrigger.create({ trigger: '#service-grid', start: 'top 80%', once: true, onEnter: () => gsap.from('.service summary', { y: 26, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.05, clearProps: 'all' }) }));
  }

  /* ---- the header takes the tone of whatever is under it ---- */
  const toned = $$('main > [data-tone]');
  let tone = 'sky';
  const readTone = () => {
    const here = toned.filter((s) => { const r = s.getBoundingClientRect(); return r.top <= 62 && r.bottom > 62; }).pop();
    // the hero holds still underneath while the white sheet is drawn over it
    const sheet = $('#results').getBoundingClientRect();
    top.classList.toggle('is-mz', !!here && here.classList.contains('mz'));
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
    $$('#top-nav a, .top-contact').forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { set(false); menu.focus(); } });
    addEventListener('resize', () => { if (innerWidth > 1180 && root.classList.contains('menu-open')) set(false); });
  }

  /* ---- the page is a circle ----
     After the last picture the night pales into the hero's own sky, and a copy
     of the hero's first frame rises with it. Once that fills the screen the page
     is at its beginning again, and nobody sees the join. It only turns one way:
     the top of the page is still the top. */
  if (motion && hero) {
    const main = $('main');
    const dawn = document.createElement('div'); dawn.className = 'dawn'; dawn.dataset.tone = 'night'; dawn.setAttribute('aria-hidden', 'true');
    const again = document.createElement('div'); again.className = 'again'; again.id = 'again'; again.dataset.tone = 'sky'; again.setAttribute('aria-hidden', 'true'); again.inert = true;
    const copy = () => {
      const stage = $('.hero-stage', hero).cloneNode(true);
      $$('[id]', stage).forEach((n) => n.removeAttribute('id'));
      dress(stage); again.replaceChildren(stage);
    };
    ready.then(() => {
      main.append(dawn, again); toned.push(dawn, again);
      // after the buttons have arrived, so that the copy has them too
      setTimeout(copy, 1700); copy(); ScrollTrigger.refresh();
      ScrollTrigger.addEventListener('refresh', copy);
    });
    let hand = false, moved = 0, wait;
    const past = () => (again.isConnected ? -again.getBoundingClientRect().top : -1);
    const turnOver = () => {
      const over = past();
      if (over < 0) return;
      const left = lenis ? Math.max(0, lenis.targetScroll - lenis.animatedScroll) : 0;
      if (lenis) { lenis.scrollTo(over, { immediate: true, force: true }); if (left > 1) lenis.scrollTo(over + left, { lerp: 0.11 }); } else scrollTo(0, over);
      ScrollTrigger.update(); rewind(); readTone(); onScroll();
      if (location.hash) history.replaceState(null, '', location.pathname);
    };
    for (const k of ['wheel', 'keydown', 'touchmove']) addEventListener(k, () => { moved = performance.now(); }, { passive: true });
    addEventListener('touchstart', () => { hand = true; }, { passive: true });
    for (const k of ['touchend', 'touchcancel']) addEventListener(k, () => { hand = false; }, { passive: true });
    addEventListener('scroll', () => {
      clearTimeout(wait);
      if (past() < 0) return;
      const own = performance.now() - moved < 4000;
      // the wheel goes straight over; a finger is waited for; a dragged scroll bar is left alone until it is let go
      if (lenis && own && fine) requestAnimationFrame(turnOver);
      else wait = setTimeout(() => { if (!hand && own) turnOver(); }, 120);
    }, { passive: true });
    addEventListener('pointermove', (e) => { if (!e.buttons && e.pointerType === 'mouse' && past() >= 0) turnOver(); }, { passive: true });
    // End goes to the end of the page, and no further
    addEventListener('keydown', (e) => {
      if (e.key !== 'End' || !again.isConnected || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      e.preventDefault(); scrollToY(dawn.getBoundingClientRect().top + scrollY - innerHeight);
    });
  }

  /* ---- the nav marks the section in view ---- */
  const links = $$('.top-nav a[href^="#"], .top-contact');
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
    addEventListener('load', () => ScrollTrigger.refresh());
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
    ready.then(() => requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      // arriving with an address like #writing: go there once everything is measured
      const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (target) goTo(target, true);
    }));
  }
})();
