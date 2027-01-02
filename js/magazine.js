/* One magazine: a full-screen book whose pages turn. The home page has four.

   Every spread is a single element as wide as the whole book, so a picture can
   run across the spine. While a page is in the air the spread it is leaving
   shows only its left half, the spread it is going to shows only its right, and
   between them hangs one leaf: the other two halves, back to back, cut into
   strips hinged to each other so that the sheet bends like paper.

   On a wide screen with a mouse the stage is sticky inside a tall section and
   the scroll turns the pages. Everywhere else a swipe, a tap or a key does. On
   a narrow screen each spread becomes a single page. Without this file, or with
   reduced motion, the spreads are simply stacked. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const idle = window.requestIdleCallback ? (fn) => requestIdleCallback(fn, { timeout: 900 }) : (fn) => setTimeout(fn, 250);

  const STEP = 0.66;            // screens of scroll for each page
  const REST = 0.2;             // at either end of a step the spread lies flat
  const TAIL = 0.25;            // and the last one stays a moment longer
  const narrow = matchMedia('(max-width: 899px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  class Magazine {
    constructor(section, { scrollTo, blocked }) {
      this.section = section; this.scrollTo = scrollTo; this.blocked = blocked;
      this.stage = $('.mz-stage', section); this.book = $('.mz-book', section);
      this.spreads = $$(':scope > .sp', this.book);
      this.title = section.dataset.title;
      this.pos = 0; this.peek = 0; this.leaves = new Map(); this.jump = null; this.want = null; this.near = false;
      this.videos = $$('video', this.book);
      this.casts = ['l', 'r'].map((s) => { const c = document.createElement('div'); c.className = `cast ${s}`; this.book.append(c); return c; });
      this.bar();
      this.bind();
      this.listen();
    }

    /* ---- binding: which pages there are, and how big ---- */
    bind() {
      const was = this.pages && this.pages[Math.round(this.pos)];
      this.single = narrow.matches;
      this.pages = [];
      for (const el of this.spreads) {
        el.removeAttribute('data-part');
        if (this.single && el.classList.contains('can-split')) $$(':scope > .hf', el).forEach((half, part) => this.pages.push({ el, part, half }));
        else this.pages.push({ el });
      }
      this.pages.forEach((p, i) => { if (!p.part) p.el.dataset.p = i; });
      this.last = this.pages.length - 1;
      this.at = this.names.map((n) => this.pages.findIndex((p) => p.el === n.el));
      const again = was ? this.pages.findIndex((p) => p.el === was.el && (!p.part || p.part === was.part)) : 0;
      this.pos = Math.max(0, again);
      this.section.classList.toggle('is-single', this.single);
      this.size();
    }
    size() {
      const H = innerHeight;
      this.pinned = fine && !this.single && H >= 430;
      this.section.classList.toggle('is-pinned', this.pinned);
      this.section.style.height = this.pinned ? `${Math.round(H + (this.last + TAIL) * STEP * H)}px` : '';
      const px = window.devicePixelRatio || 1;
      this.view = H; this.w = this.book.clientWidth; this.h = this.book.clientHeight;
      this.mid = this.single ? 0 : Math.round((this.w / 2) * px) / px;
      const set = (k, v) => this.book.style.setProperty(k, v);
      set('--W', `${this.w}px`); set('--H', `${this.h}px`); set('--mid', `${this.mid || this.w / 2}px`);
      // where there is room beside a picture its caption stands there; otherwise it runs underneath
      // (and where the page is narrower than the picture, the picture keeps its whole width and the page shows above and below)
      for (const el of this.spreads) if (el.dataset.r) {
        const r = Number(el.dataset.r), page = this.w / this.h;
        el.classList.toggle('is-side', !this.single && page >= r + 0.24);
        el.classList.toggle('is-low', !this.single && page < r - 0.02);
      }
      this.drop();
      this.fit();
      this.drawn = null; this.sync(true);
    }
    /* words that would overrun their page are set a little smaller, a page at a time */
    fit() {
      for (const p of this.pages) {
        if (p.half) p.el.dataset.part = p.part;
        const root = p.half || p.el;
        const boxes = [...$$('.tx', root), ...$$(':scope > .say', root)].filter((t) => t.offsetParent !== null || t.getClientRects().length);
        for (const t of boxes) t.style.removeProperty('--k');
        // a box can hold its words and still be pushed off the foot of a short phone, buttons and all
        const foot = () => p.el.getBoundingClientRect().bottom + 1;
        const over = () => boxes.some((t) => t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1 || t.getBoundingClientRect().bottom > foot());
        for (let k = 0.95; k >= 0.55 && over(); k -= 0.05) for (const t of boxes) t.style.setProperty('--k', k.toFixed(2));
      }
    }
    drop() { for (const leaf of this.leaves.values()) leaf.el.remove(); this.leaves.clear(); this.air = null; }

    /* ---- one leaf: the front is page a's right half, the back is page b's left ---- */
    leaf(a, b) {
      const key = `${a}-${b}`;
      const had = this.leaves.get(key);
      if (had) { this.leaves.delete(key); this.leaves.set(key, had); return had; }
      const N = this.single ? 10 : 16, px = window.devicePixelRatio || 1;
      const full = this.w - this.mid;                     // how wide the sheet is
      // strips begin and end on whole device pixels, and lap over each other, or the page beneath shows through the joins
      const sw = Math.ceil((full / N) * px) / px, lap = 1.5;
      const el = document.createElement('div'); el.className = 'leaf'; el.setAttribute('aria-hidden', 'true'); el.inert = true;
      el.style.left = `${this.mid}px`; el.style.width = `${full}px`;
      const strips = []; let host = el;
      const leaf = { el, strips, films: [] };
      for (let i = 0; i < N; i++) {
        const x0 = i * sw, w = i < N - 1 ? sw : Math.max(1, full - x0);
        const s = document.createElement('div'); s.className = 'strip';
        s.style.width = `${w}px`; if (i) s.style.left = `${sw}px`;
        const side = (cls, page, from) => {
          const d = document.createElement('div'); d.className = cls;
          if (page) d.append(this.copy(page, from, w + lap, leaf)); else d.classList.add('is-blank');
          const sh = document.createElement('div'); sh.className = 'shade';
          d.append(sh); s.append(d); return { d, sh };
        };
        const f = side('sf', this.pages[a], this.mid + x0);
        const back = this.single ? null : this.pages[b];
        const k = side('sb', back, this.mid - x0 - w);
        if (i < N - 1) f.d.style.right = `${-lap}px`;
        if (i) k.d.style.left = `${-lap}px`;
        strips.push({ s, f: f.sh, b: k.sh }); host.append(s); host = s;
      }
      this.book.append(el);
      this.leaves.set(key, leaf);
      // a few are kept; the oldest goes
      if (this.leaves.size > 5) { const [old, l] = this.leaves.entries().next().value; if (old !== this.air) { l.el.remove(); this.leaves.delete(old); } }
      return leaf;
    }
    copy(page, from, w, leaf) {
      // a copied film starts loading at once, and a sheet is a dozen copies: that held the screen still for up to two
      // seconds on the first turn. So a film's page is copied with an empty film in it
      const film = $$('video', page.el).length, c = page.el.cloneNode(!film);
      if (film) c.innerHTML = page.el.innerHTML.replace(/<video[^>]*>/g, '<video>');
      c.classList.remove('is-on', 'is-l', 'is-r'); c.removeAttribute('id');
      if (page.half) c.dataset.part = page.part;
      c.style.width = `${this.w}px`; c.style.height = `${this.h}px`; c.style.left = `${-from}px`;
      $$('[id]', c).forEach((n) => n.removeAttribute('id'));
      $$('img', c).forEach((n) => { n.decoding = 'sync'; });
      const live = $$('video', page.el);
      $$('video', c).forEach((v, i) => {
        // a film cannot be copied, but the frame it stopped on can: each strip is given its own slice of it
        const cv = document.createElement('canvas'); v.replaceWith(cv);
        leaf.films.push({ cv, video: live[i], el: page.el, from, w });
      });
      return c;
    }
    prime(leaf) {
      for (const { cv, video, el, from, w } of leaf.films) {
        if (video.readyState < 2 || !video.classList.contains('is-live')) { cv.style.display = 'none'; continue; }
        const r = video.getBoundingClientRect(), o = el.getBoundingClientRect();
        const vx = r.left - o.left, x = Math.max(from, vx), wide = Math.min(from + w, vx + r.width) - x;
        if (wide <= 0) { cv.style.display = 'none'; continue; }
        const pos = getComputedStyle(video).objectPosition.split(' ').map((n) => parseFloat(n) / 100);
        const k = Math.max(r.width / video.videoWidth, r.height / video.videoHeight);
        const ox = (video.videoWidth - r.width / k) * (pos[0] || 0), oy = (video.videoHeight - r.height / k) * (pos[1] || 0);
        cv.width = Math.max(1, Math.round(wide)); cv.height = Math.max(1, Math.round(r.height));
        cv.style.cssText = `position:absolute;left:${x - vx}px;top:0;width:${wide}px;height:${r.height}px`;
        try { cv.getContext('2d').drawImage(video, ox + (x - vx) / k, oy, wide / k, r.height / k, 0, 0, cv.width, cv.height); } catch (err) { cv.style.display = 'none'; }
      }
    }

    /* ---- drawing a moment ---- */
    draw() {
      let a, b, t;
      if (this.jump) ({ a, b, t } = this.jump);
      else { const p = clamp(this.pos + this.peek, 0, this.last); a = Math.floor(p); b = Math.min(this.last, a + 1); t = p - a; }
      if (t < 0.0015) { b = a; t = 0; } else if (t > 0.9985) { a = b; t = 0; }
      const now = `${a}-${b}-${t.toFixed(4)}`;
      if (now === this.drawn) return;
      this.drawn = now;
      const flat = !t, key = flat ? null : `${a}-${b}`;
      if (!flat && this.air !== key) { this.hush(); const l = this.leaf(a, b); this.air = key; this.prime(l); }
      const A = this.pages[a], B = this.pages[b];
      for (const el of this.spreads) {
        const isA = el === A.el, isB = el === B.el;
        const full = flat ? isA : (this.single ? isB : false);
        el.classList.toggle('is-on', flat ? isA : (this.single ? isB : isA || isB));
        el.classList.toggle('is-l', !full && !this.single && isA && !flat);
        el.classList.toggle('is-r', !full && !this.single && isB && !flat);
      }
      const seen = flat ? A : B;
      if (seen.half) seen.el.dataset.part = seen.part;
      for (const [k, l] of this.leaves) l.el.classList.toggle('is-on', k === key);
      const lift = flat ? 0 : Math.sin(Math.PI * t);
      if (!flat) this.bend(this.leaves.get(key).strips, t);
      this.casts[1].style.opacity = (lift * (t < 0.5 ? 1 : 0.7)).toFixed(3);
      this.casts[0].style.opacity = (!this.single && t > 0.3 ? lift * 0.85 : 0).toFixed(3);
      this.line.style.transform = `scaleX(${clamp((flat ? a : a + (b - a) * t) / this.last, 0, 1).toFixed(4)})`;
      if (flat) { this.air = null; this.settle(a); }
    }
    bend(strips, t) {
      // the free edge leads and the spine follows, so the sheet curls over as a hand would take it
      const N = strips.length, lead = 0.42;
      const angle = (x) => { const u = clamp(t * (1 + lead) - lead * (1 - x), 0, 1); return -180 * (u * u * (3 - 2 * u)); };
      const dark = (x) => Math.sin((-angle(clamp(x, 0, 1)) * Math.PI) / 180);
      const tone = (way, from, to) => `linear-gradient(${way}, rgba(0,20,42,${from.toFixed(3)}), rgba(0,20,42,${to.toFixed(3)}))`;
      let before = 0;
      strips.forEach(({ s, f, b }, i) => {
        const r = angle(i / (N - 1));
        s.style.transform = `rotateY(${(r - before).toFixed(3)}deg)`;
        before = r;
        // each strip shades from its own hinge to the next, so the light runs smoothly round the bend
        const d0 = dark((i - 0.5) / (N - 1)), d1 = dark((i + 0.5) / (N - 1));
        f.style.background = tone('90deg', d0 * 0.42, d1 * 0.42);
        b.style.background = tone('270deg', d0 * 0.3, d1 * 0.3);
      });
    }
    /* ---- a spread lies open ---- */
    settle(s) {
      if (this.near) this.wake(s);
      if (s === this.here) return;
      this.here = s;
      let on = -1; this.at.forEach((p, i) => { if (p <= s) on = i; });
      this.buttons.forEach((b, i) => { i === on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
      const list = this.index, cur = this.buttons[on];
      if (cur && list.scrollWidth > list.clientWidth + 1) {
        const r = cur.getBoundingClientRect(), o = list.getBoundingClientRect();
        if (r.left < o.left + 24 || r.right > o.right - 24) list.scrollBy({ left: r.left - o.left - (o.width - r.width) / 2, behavior: 'smooth' });
      }
      this.prev.disabled = s <= 0; this.next.disabled = s >= this.last;
      this.count.textContent = `${s + 1} of ${this.last + 1}`;
      // cut the next leaves while nothing is moving, so a turn never waits for them
      if (this.near) this.cut(s);
    }
    cut(s) { for (const k of [s - 1, s]) if (k >= 0 && k < this.last) idle(() => { if (!this.jump && this.here === s) this.leaf(k, k + 1); }); }
    wake(s) {
      const el = this.pages[s].el;
      if (!el.classList.contains('is-woken')) $$(`[data-p="${el.dataset.p}"]`, this.book).forEach((n) => n.classList.add('is-woken'));
      for (const v of this.videos) {
        if (!(this.open && el.contains(v)) && !v.paused) v.pause();
      }
      this.roll();
    }
    /* a film starts once its page lies flat: starting one can hold the whole screen still, which shows if paper is moving */
    roll() {
      clearTimeout(this.rolling);
      if (!this.videos.length) return;
      this.rolling = setTimeout(() => {
        if (!this.near || !this.open) return;
        const s = Math.round(this.pos);
        if (this.jump || Math.abs(this.pos - s) > 0.02) { this.roll(); return; }
        const el = this.pages[s].el;
        for (const v of this.videos) if (el.contains(v) && v.paused && v.src) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      }, 140);
    }
    hush() { clearTimeout(this.rolling); for (const v of this.videos) if (!v.paused) v.pause(); }

    /* ---- turning by time: a button, a name, a key, a swipe ---- */
    turn(dest, from) {
      dest = clamp(dest, 0, this.last);
      let a, b, t;
      if (from) ({ a, b, t } = from);
      else {
        const p = clamp(this.pos, 0, this.last), k = Math.floor(p), f = p - k;
        if (f > 0.002 && (dest === k || dest === k + 1)) { a = k; b = k + 1; t = f; }
        else { const s = Math.round(p); if (dest === s) { this.want = null; return; } a = Math.min(s, dest); b = Math.max(s, dest); t = dest > s ? 0 : 1; }
      }
      const end = dest === b ? 1 : 0, left = Math.abs(end - t);
      this.jump && this.jump.tween && this.jump.tween.kill();
      const jump = this.jump = { a, b, t, dest };
      this.peek = 0;
      if (this.pinned) this.scrollTo(this.where(dest), { now: true });      // the stage is sticky, so this moves nothing you can see
      jump.tween = gsap.to(jump, { t: end, duration: clamp(1.05 * left, 0.28, 1.05), ease: left > 0.9 ? 'power2.inOut' : 'power2.out', onUpdate: () => this.draw(), onComplete: () => {
        this.jump = null; this.pos = dest; this.draw();
        if (this.want !== null && this.want !== dest) this.turn(this.want); else { this.want = null; this.sync(); }
      } });
    }
    to(s) {
      s = clamp(s, 0, this.last); this.touched = true;
      if (this.pinned && !this.held()) { this.scrollTo(this.where(s), { time: 1 }); return; }
      this.want = s;
      // asked again while a page is still in the air: hurry it down, then take the next
      if (this.jump) { if (this.jump.tween) this.jump.tween.timeScale(2.6); } else this.turn(s);
    }
    /* straight to a page with no turning; a page already in the air (the cover opening by itself) must not land on top of it */
    place(s) {
      if (this.jump && this.jump.tween) this.jump.tween.kill();
      this.jump = null; this.want = null; this.touched = true;
      this.pos = clamp(s, 0, this.last); this.draw(); this.sync();
    }
    go(d) { this.to((this.want !== null ? this.want : this.jump ? this.jump.dest : Math.round(this.pos)) + d); }
    held() { const r = this.section.getBoundingClientRect(); return r.top <= 1 && r.bottom >= this.view - 1; }

    /* ---- turning by scroll ---- */
    where(s) { return Math.round(this.section.getBoundingClientRect().top + scrollY + (this.pinned ? s * STEP * this.view : 0)); }
    page(el) { return Math.max(0, this.pages.findIndex((p) => (p.half ? p.half === el || p.half.contains(el) || el.contains(p.half) : p.el.contains(el)))); }
    sync(force) {
      const r = this.section.getBoundingClientRect(), H = this.view;
      const near = r.top < H * 1.6 && r.bottom > -H * 0.6, open = r.top < H * 0.55 && r.bottom > H * 0.45;
      if (near !== this.near || open !== this.open) { this.near = near; this.open = open; if (near) { this.wake(Math.round(this.pos)); this.cut(Math.round(this.pos)); } else this.hush(); }
      if (this.jump) return;
      if (this.pinned) {
        const q = clamp(-r.top / (STEP * H), 0, this.last), i = Math.min(this.last - 1, Math.floor(q));
        this.pos = q >= this.last ? this.last : i + clamp((q - i - REST) / (1 - 2 * REST), 0, 1);
      }
      if (near || force) this.draw();
    }
    /* never leave a page standing in the air: when the scroll stops, it falls the way it was going */
    rest(dir) {
      if (!this.pinned || this.jump || !this.near) return;
      const k = Math.floor(this.pos), t = this.pos - k;
      if (t < 0.002 || t > 0.998) return;
      if (!this.held()) return;
      this.turn(k + ((dir > 0 ? t > 0.16 : t > 0.84) ? 1 : 0));
    }

    /* ---- the strip along the bottom ---- */
    bar() {
      const bar = document.createElement('div'); bar.className = 'mz-bar';
      bar.innerHTML = '<span class="mz-line" aria-hidden="true"><i></i></span><b class="mz-name"></b><ol class="mz-index"></ol><p class="mz-count" aria-live="polite"></p><div class="mz-turn"><button type="button" class="mz-prev"><span aria-hidden="true">&larr;</span></button><button type="button" class="mz-next"><span aria-hidden="true">&rarr;</span></button></div>';
      $('.mz-name', bar).textContent = this.title;
      this.line = $('.mz-line i', bar); this.index = $('.mz-index', bar); this.count = $('.mz-count', bar);
      this.prev = $('.mz-prev', bar); this.next = $('.mz-next', bar);
      this.prev.setAttribute('aria-label', `Previous page, ${this.title}`); this.next.setAttribute('aria-label', `Next page, ${this.title}`);
      this.index.setAttribute('aria-label', `Pages in ${this.title}`);
      this.names = this.spreads.filter((el) => el.dataset.name).map((el) => ({ el, name: el.dataset.name }));
      this.buttons = this.names.map(({ name }, i) => {
        const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = name;
        b.addEventListener('click', () => this.to(this.at[i])); li.append(b); this.index.append(li); return b;
      });
      this.stage.append(bar);
    }

    listen() {
      const { book } = this;
      this.prev.addEventListener('click', () => this.go(-1));
      this.next.addEventListener('click', () => this.go(1));
      // the corner lifts when the pointer comes near it
      if (fine) {
        const lift = (v) => gsap.to(this, { peek: v, duration: 0.5, ease: 'power3.out', overwrite: 'auto', onUpdate: () => { if (!this.jump) this.draw(); } });
        const at = (b, v) => { b.addEventListener('pointerenter', () => { if (!b.disabled && !this.jump && this.pos % 1 === 0) lift(v); }); b.addEventListener('pointerleave', () => lift(0)); b.addEventListener('pointerdown', () => gsap.killTweensOf(this, 'peek')); };
        at(this.next, 0.1); at(this.prev, -0.1);
      }
      addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        if (/INPUT|TEXTAREA|VIDEO/.test(document.activeElement.tagName) || this.blocked()) return;
        const r = this.stage.getBoundingClientRect();
        if (r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.5) return;
        e.preventDefault(); this.go(e.key === 'ArrowRight' ? 1 : -1);
      });
      addEventListener('wheel', () => { if (this.jump && this.jump.tween) this.jump.tween.timeScale(2.6); }, { passive: true });

      // take a page and pull it
      let grab = null;
      book.addEventListener('pointerdown', (e) => { if (e.button || this.jump || (this.pinned && !this.held())) return; grab = { x: e.clientX, y: e.clientY, base: Math.round(this.pos), id: e.pointerId, moved: false, t: performance.now() }; });
      book.addEventListener('pointermove', (e) => {
        if (!grab || e.pointerId !== grab.id) return;
        const dx = e.clientX - grab.x, dy = e.clientY - grab.y;
        if (!grab.moved) {
          if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy)) return;
          grab.moved = true; this.touched = true; book.setPointerCapture(e.pointerId); book.classList.add('is-drag');
        }
        const far = clamp(Math.abs(dx) / (this.w * (this.single ? 0.95 : 0.8)), 0, 1), on = dx < 0;
        const dest = grab.base + (on ? 1 : -1);
        // at either end there is nothing to turn to
        this.jump = dest < 0 || dest > this.last ? null : { a: Math.min(grab.base, dest), b: Math.max(grab.base, dest), t: on ? far : 1 - far, dest };
        if (!this.jump) this.pos = grab.base;
        this.draw();
      });
      const release = (e) => {
        if (!grab || e.pointerId !== grab.id) return;
        const g = grab; grab = null; book.classList.remove('is-drag');
        if (!g.moved) return;
        const stop = (c) => { c.preventDefault(); c.stopPropagation(); };
        book.addEventListener('click', stop, { capture: true, once: true });
        setTimeout(() => book.removeEventListener('click', stop, { capture: true }), 60);
        if (!this.jump) return;
        const { a, b, t, dest } = this.jump, dx = e.clientX - g.x;
        const brisk = Math.abs(dx) / (performance.now() - g.t) > 0.35, done = Math.abs(dx) / this.w > 0.24;
        this.turn(e.type === 'pointerup' && (brisk || done) ? dest : g.base, { a, b, t });
      };
      book.addEventListener('pointerup', release); book.addEventListener('pointercancel', release);
      book.addEventListener('dragstart', (e) => e.preventDefault());

      // where a swipe does the turning, the cover opens by itself the first time it is reached, which shows that there is more inside
      if ('IntersectionObserver' in window) {
        let wait;
        const eye = new IntersectionObserver(([e]) => {
          clearTimeout(wait);
          if (this.pinned || this.touched || e.intersectionRatio < 0.7) return;
          wait = setTimeout(() => { if (!this.touched && !this.pinned && !this.jump && this.pos === 0) { eye.disconnect(); this.turn(1); } }, 1300);
        }, { threshold: [0, 0.7, 0.9] });
        eye.observe(this.book);
      }
    }
  }

  window.Magazine = Magazine;
})();
