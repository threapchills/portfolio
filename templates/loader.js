/* The loading screen. Inlined into index.html by scripts/build-site.py, so it
   needs nothing from the network to run. The page opens once every picture
   on it has arrived (each retried once if it fails), the fonts are in and the
   showreel can play. Nothing can keep it shut: every wait has its own limit,
   and the whole screen lifts after 15 seconds regardless.
   writer.js waits on window.siteReady before it starts the films. */
(function () {
  var html = document.documentElement;
  var bar = document.getElementById('loader-bar');
  var done = false, release;
  window.siteReady = window.Promise ? new Promise(function (r) { release = r; }) : null;

  function reveal() {
    if (done) return;
    done = true;
    html.classList.remove('is-loading');
    html.classList.add('is-ready');
    if (release) release();
  }
  setTimeout(reveal, 15000);
  if (!window.Promise) { reveal(); return; }

  function limit(p, ms) {
    return new Promise(function (r) { setTimeout(r, ms); p.then(r, r); });
  }
  function bust(src) {
    return src + (src.indexOf('?') < 0 ? '?' : '&') + 'retry=' + Date.now();
  }

  // an <img> already on the page: wait for it, retry once, never show a broken one
  function picture(img) {
    return limit(new Promise(function (r) {
      var tried = false;
      function ok() {
        if (img.decode) img.decode().then(r, r); else r();
      }
      function fail() {
        if (!tried && img.getAttribute('src')) { tried = true; img.src = bust(img.getAttribute('src')); return; }
        img.classList.add('is-missing');
        r();
      }
      if (img.complete) { if (img.naturalWidth) ok(); else fail(); }
      img.addEventListener('load', function () { if (img.naturalWidth) ok(); else fail(); });
      img.addEventListener('error', fail);
    }), 12000);
  }

  // a picture the page uses but does not hold as an <img> (posters, the paper)
  function fetchPicture(src) {
    return limit(new Promise(function (r) {
      var tried = false, im = new Image();
      im.onload = r;
      im.onerror = function () { if (!tried) { tried = true; im.src = bust(src); } else r(); };
      im.src = src;
    }), 12000);
  }

  // the showreel: ready once it can play; started silent, so phones load it too
  function reel(v) {
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    return limit(new Promise(function (r) {
      var tried = false;
      if (v.readyState >= 3) { r(); return; }
      v.addEventListener('canplay', r);
      v.addEventListener('playing', r);
      v.addEventListener('error', function () {
        if (!tried) { tried = true; v.src = bust(v.getAttribute('src')); v.load(); } else r();
      });
      if (!calm) {
        var p = v.play();
        if (p && p.then) p.then(function () { v.pause(); }, r);   // refused (power saving): the stills stand in
      }
    }), 8000);
  }

  try {
    var waits = [];
    var imgs = document.images;
    for (var i = 0; i < imgs.length; i++) waits.push(picture(imgs[i]));
    var posters = document.querySelectorAll('video[poster]');
    for (var j = 0; j < posters.length; j++) waits.push(fetchPicture(posters[j].getAttribute('poster')));
    waits.push(fetchPicture('assets/textures/paper-grain-writer.webp'));
    var v = document.getElementById('reel-loop');
    if (v) waits.push(reel(v));
    if (document.fonts && document.fonts.ready) waits.push(limit(document.fonts.ready, 6000));

    var n = waits.length, k = 0;
    waits.forEach(function (w) {
      w.then(function () {
        k++;
        if (bar) bar.style.transform = 'scaleX(' + (k / n).toFixed(3) + ')';
        if (k === n) setTimeout(reveal, 300);
      });
    });
  } catch (e) {
    reveal();
  }
})();
