/* The loading screen. Inlined into index.html by scripts/build-site.py, so it
   needs nothing from the network to run. It is the hero's own first frame: the
   name fills from the bottom as the pictures arrive. The hero photo goes first,
   then every other picture (each retried once if it fails), then the fonts.
   Nothing can keep it shut: every wait has its own limit, and the whole screen
   lifts after 15 seconds regardless. site.js waits on window.siteReady. */
(function () {
  var html = document.documentElement;
  var screen = document.getElementById('loader');
  var done = false, release, began = Date.now();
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
        if (!tried && img.getAttribute('src')) {
          tried = true;
          img.removeAttribute('srcset');
          img.src = bust(img.getAttribute('src'));
          return;
        }
        img.classList.add('is-missing');
        r();
      }
      if (img.complete) { if (img.naturalWidth) ok(); else fail(); }
      img.addEventListener('load', function () { if (img.naturalWidth) ok(); else fail(); });
      img.addEventListener('error', fail);
    }), 12000);
  }

  // a picture the page uses but does not hold as an <img> (the film posters)
  function fetchPicture(src) {
    return limit(new Promise(function (r) {
      var tried = false, im = new Image();
      im.onload = r;
      im.onerror = function () { if (!tried) { tried = true; im.src = bust(src); } else r(); };
      im.src = src;
    }), 12000);
  }

  try {
    var hero = [], rest = [];
    var imgs = document.images;
    for (var i = 0; i < imgs.length; i++) {
      (imgs[i].closest('.hero') ? hero : rest).push(picture(imgs[i]));
    }
    var posters = document.querySelectorAll('video[poster]');
    for (var j = 0; j < posters.length; j++) rest.push(fetchPicture(posters[j].getAttribute('poster')));
    if (document.fonts && document.fonts.load) {
      rest.push(limit(Promise.all([
        document.fonts.load('400 1em Cabin'), document.fonts.load('500 1em Cabin'),
        document.fonts.load('600 1em Cabin'), document.fonts.load('700 1em Cabin'),
        document.fonts.load('1em "Fanwood Text"'), document.fonts.load('italic 1em "Fanwood Text"')
      ]), 6000));
    }

    // the hero photo is worth the first 40% of the name, everything else the rest
    var h = 0, k = 0;
    function fill() {
      var part = 0.4 * (hero.length ? h / hero.length : 1) + 0.6 * (k / rest.length);
      if (screen) screen.style.setProperty('--load', part.toFixed(3));
      if (h === hero.length && k === rest.length) setTimeout(reveal, Math.max(450, 1100 - (Date.now() - began)));
    }
    hero.forEach(function (w) { w.then(function () { h++; fill(); }); });
    rest.forEach(function (w) { w.then(function () { k++; fill(); }); });
  } catch (e) {
    reveal();
  }
})();
