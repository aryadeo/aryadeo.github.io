/* Dr. Arya Jyoti Deo — portfolio behaviour. Spec: specs/02-website.md §2 */
(function () {
  document.documentElement.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // W-2: mobile nav
  var nav = document.getElementById('nav');
  var toggle = nav.querySelector('.nav-toggle');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  nav.querySelectorAll('#nav-links a').forEach(function (a) {
    a.addEventListener('click', function () { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
  });

  // Reveal on scroll + stat counters
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

    var counted = false;
    var stats = document.querySelector('.stats');
    if (stats && !reduced) {
      new IntersectionObserver(function (entries, obs) {
        if (!entries[0].isIntersecting || counted) return;
        counted = true; obs.disconnect();
        stats.querySelectorAll('.num').forEach(function (n) {
          var end = +n.dataset.count, suffix = n.dataset.suffix || '', t0 = null;
          function step(t) {
            if (!t0) t0 = t;
            var p = Math.min((t - t0) / 1100, 1);
            n.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      }, { threshold: 0.4 }).observe(stats);
    }

    // W-9: silent loops play only while visible
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !reduced) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else { v.pause(); }
      });
    }, { threshold: 0.35 });
    document.querySelectorAll('video.loop').forEach(function (v) { vio.observe(v); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }
  if (reduced) document.querySelectorAll('video.loop').forEach(function (v) { v.controls = true; });

  // Intro video: show "coming soon" until media/intro.mp4 exists
  var intro = document.getElementById('intro-video');
  if (intro) {
    var soon = document.querySelector('.video-soon');
    fetch(intro.querySelector('source').src, { method: 'HEAD' })
      .then(function (r) { if (!r.ok) throw 0; })
      .catch(function () { intro.hidden = true; soon.hidden = false; });
  }

  // YouTube facade: load the player only on click
  document.querySelectorAll('.yt-facade').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0';
      f.title = 'Diamond Expertise Centre news coverage';
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      a.replaceWith(f);
    });
  });

  // W-4: lightbox
  var lb = document.getElementById('lightbox');
  var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('figcaption');
  var group = [], idx = 0, lastFocus = null;
  function srcOf(el) { return el.tagName === 'A' ? el.getAttribute('href') : el.currentSrc || el.src; }
  function capOf(el) { return el.tagName === 'A' ? el.textContent.replace('view ↗', '').trim() || 'Certificate' : el.alt; }
  function show(i) {
    idx = (i + group.length) % group.length;
    lbImg.src = srcOf(group[idx]); lbImg.alt = capOf(group[idx]); lbCap.textContent = capOf(group[idx]);
    var multi = group.length > 1;
    lb.querySelector('.lb-prev').style.visibility = multi ? 'visible' : 'hidden';
    lb.querySelector('.lb-next').style.visibility = multi ? 'visible' : 'hidden';
  }
  function open(el) {
    group = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox="' + el.dataset.lightbox + '"]'));
    lastFocus = document.activeElement;
    show(group.indexOf(el)); lb.hidden = false; document.body.style.overflow = 'hidden';
    lb.querySelector('.lb-close').focus();
  }
  function close() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  document.querySelectorAll('[data-lightbox]').forEach(function (el) {
    if (el.tagName === 'IMG') { el.tabIndex = 0; el.setAttribute('role', 'button'); }
    el.addEventListener('click', function (e) { e.preventDefault(); open(el); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(el); } });
  });
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
  });

  // W-8: map readout
  var readout = document.getElementById('map-readout');
  var markers = document.querySelectorAll('.india-map [data-label]');
  function pick(m) {
    markers.forEach(function (x) { x.classList.remove('on'); });
    m.classList.add('on'); readout.textContent = m.dataset.label;
  }
  markers.forEach(function (m) {
    m.addEventListener('mouseenter', function () { pick(m); });
    m.addEventListener('focus', function () { pick(m); });
    m.addEventListener('click', function () { pick(m); });
  });
})();
