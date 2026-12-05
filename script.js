(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Chữ lột lớp: tách từ ---------- */
  var words = [];
  var aboutEl = $('[data-words]');
  if (aboutEl) {
    var txt = aboutEl.textContent.trim().split(/\s+/);
    aboutEl.setAttribute('aria-label', aboutEl.textContent.trim());
    aboutEl.innerHTML = txt.map(function (w) { return '<span class="w" aria-hidden="true">' + w + '</span>'; }).join(' ');
    words = $$('.w', aboutEl);
    if (reduce) words.forEach(function (w) { w.classList.add('on'); });
  }

  /* ---------- Dải ngang ---------- */
  var strip = $('.strip');
  var stick = $('.strip__stick');
  var track = $('.strip__track');
  var stripDist = 0;
  function measureStrip() {
    return; // dải ngang cũ đã thay bằng design.js
    if (!strip || reduce) return;
    root.classList.add('js-strip');
    var vh = window.innerHeight;
    stripDist = Math.max(0, track.scrollWidth - window.innerWidth + 40);
    strip.style.height = (vh + stripDist) + 'px';
  }

  /* ---------- Rundown rail ---------- */
  var railTrack = $('#railTrack');
  var railFill = $('#railFill');
  var railTime = $('.rail__time');
  var railCue = $('.rail__cue');
  var cues = $$('[data-cue]').map(function (el) { return { el: el, name: el.getAttribute('data-cue'), id: el.id, mark: null }; });
  cues.forEach(function (c) {
    var a = document.createElement('a');
    a.className = 'rail__mark';
    a.href = '#' + c.id;
    a.innerHTML = '<i></i><span>' + c.name + '</span>';
    a.setAttribute('aria-label', c.name);
    railTrack.appendChild(a);
    c.mark = a;
  });
  var START = 18 * 3600 + 30 * 60, SPAN = 3.5 * 3600; // 18:30 đến 22:00
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(p) {
    var s = Math.round(START + SPAN * p);
    return pad(Math.floor(s / 3600) % 24) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
  }
  var lastDoc = 0;
  function placeMarks() {
    var vh = window.innerHeight, doc = root.scrollHeight, max = Math.max(1, doc - vh);
    lastDoc = doc;
    cues.forEach(function (c) {
      var top = c.el.getBoundingClientRect().top + window.scrollY;
      c.top = top;
      c.mark.style.left = (clamp(top / max, 0, 1) * 100) + '%';
    });
  }

  /* ---------- Phần tử cần theo dõi ---------- */
  var plates = $$('.plate__fig');
  var tl = $('.tl');
  var expSec = document.getElementById('kinh-nghiem');
  var jobs = $$('.job');
  var hero = $('.hero');

  /* ---------- Ánh đèn sân khấu: chùm sáng hội tụ vào chân dung ---------- */
  var rigBeams = $('.rig__beams'), rigLamps = $('.rig__lamps'), rigDust = $('.rig__dust');
  function buildRig() {
    if (!hero || !rigBeams) return;
    var W = hero.clientWidth, H = hero.clientHeight;
    var wide = W >= 880;
    var card = $('.hero__card');
    var cb = card ? card.getBoundingClientRect() : null, hb = hero.getBoundingClientRect();
    var tx = wide && cb ? (cb.left - hb.left + cb.width / 2) : W * 0.5;
    var xs = wide ? [0.46, 0.57, 0.68, 0.79, 0.9] : [0.14, 0.32, 0.5, 0.68, 0.86];
    var ops = [0.3, 0.46, 0.6, 0.46, 0.3];
    var len = H * 1.05, bw = Math.max(180, W * 0.22);
    var beams = '', hairs = '', lamps = '';
    xs.forEach(function (f, i) {
      var x = f * W;
      var a = -Math.atan((tx - x) / len) * 180 / Math.PI;
      beams += '<div class="bw" style="left:' + (x - bw / 2).toFixed(0) + 'px;width:' + bw.toFixed(0) + 'px;height:' + len.toFixed(0) + 'px;transform:rotate(' + a.toFixed(2) + 'deg);--o:' + ops[i] + '"><i></i></div>';
      hairs += '<div class="hair" style="left:' + x.toFixed(0) + 'px;height:' + len.toFixed(0) + 'px;transform:rotate(' + a.toFixed(2) + 'deg)"></div>';
      lamps += '<div class="lamp" style="left:' + x.toFixed(0) + 'px"></div>';
    });
    rigBeams.innerHTML = beams + hairs;
    rigLamps.innerHTML = lamps;
    var d = '', seeds = [[.58, .22, 3], [.62, .32, 2], [.66, .18, 3], [.7, .42, 2], [.72, .28, 3], [.75, .52, 2], [.79, .24, 3], [.81, .4, 2], [.84, .2, 3], [.68, .58, 2], [.74, .64, 2], [.63, .5, 2]];
    seeds.forEach(function (s) { d += '<i class="dust" style="left:' + (s[0] * W).toFixed(0) + 'px;top:' + (s[1] * H).toFixed(0) + 'px;width:' + s[2] + 'px;height:' + s[2] + 'px;opacity:' + (0.25 + s[2] * 0.1) + '"></i>'; });
    rigDust.innerHTML = d;
  }

  var ticking = false, lastWords = -1;
  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight, narrow = window.innerWidth < 880;
    if (root.scrollHeight !== lastDoc) { measureStrip(); placeMarks(); }

    // Rail
    var max = Math.max(1, root.scrollHeight - vh);
    var p = clamp(y / max, 0, 1);
    railFill.style.setProperty('--rp', p.toFixed(4));
    railTime.textContent = clock(p);
    var now = cues[0];
    cues.forEach(function (c) { if (c.top <= y + vh * 0.45) now = c; });
    var atEnd = p > 0.995;
    railCue.textContent = atEnd ? 'Hết chương trình' : now.name;
    cues.forEach(function (c) {
      var ps = c.top <= y + vh * 0.45, nw = c === now;
      if (c.ps !== ps) { c.ps = ps; c.mark.classList.toggle('is-passed', ps); }
      if (c.nw !== nw) { c.nw = nw; c.mark.classList.toggle('is-now', nw); if (nw) c.mark.setAttribute('aria-current', 'true'); else c.mark.removeAttribute('aria-current'); }
    });

    if (!reduce) {
      // Hero parallax
      if (!narrow && hero && !hero.classList.contains('is-pin') && y < vh * 1.3) hero.style.setProperty('--hy', (y * 0.14).toFixed(1) + 'px');

      // Chữ lột lớp
      if (words.length) {
        var r = aboutEl.getBoundingClientRect();
        var pw = clamp((vh * 0.82 - r.top) / (r.height * 0.85 + vh * 0.12), 0, 1);
        var n = Math.round(pw * words.length);
        if (n !== lastWords) { lastWords = n; for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < n); }
      }

      // Plate parallax nhẹ
      if (!narrow) plates.forEach(function (f) {
        var b = f.getBoundingClientRect();
        if (b.bottom < -100 || b.top > vh + 100) return;
        var off = ((b.top + b.height / 2) - vh / 2) / vh;
        f.style.setProperty('--py', clamp(off * -7, -4.5, 4.5).toFixed(2) + '%');
      });

      // Timeline
      if (tl && !(expSec && expSec.classList.contains('is-pin'))) {
        var tb = tl.getBoundingClientRect();
        var tp = clamp((vh * 0.62 - tb.top) / tb.height, 0, 1);
        tl.style.setProperty('--tl', tp.toFixed(4));
        jobs.forEach(function (j) { j.classList.toggle('is-lit', j.getBoundingClientRect().top < vh * 0.66); });
      }

      // Dải ngang
      if (strip && root.classList.contains('js-strip')) {
        var sb = strip.getBoundingClientRect();
        var sp = clamp(-sb.top / Math.max(1, sb.height - vh), 0, 1);
        track.style.transform = 'translate3d(' + (-sp * stripDist).toFixed(1) + 'px,0,0)';
      }
    } else {
      jobs.forEach(function (j) { j.classList.add('is-lit'); });
      if (tl) tl.style.setProperty('--tl', 1);
    }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  /* ---------- Wipe mở ảnh plate + đếm số ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.18 });
    plates.forEach(function (f) { io.observe(f); });

    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (el) { co.observe(el); });
  } else {
    plates.forEach(function (f) { f.classList.add('is-in'); });
  }
  function count(el) {
    var target = parseInt(el.getAttribute('data-count'), 10), start = null, dur = 1500;
    function step(t) {
      if (start === null) start = t;
      var k = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  }

  /* ---------- Khởi động ---------- */
  function init() { buildRig(); measureStrip(); placeMarks(); frame(); }
  window.addEventListener('scroll', req, { passive: true });
  var sW = window.innerWidth, sTouch = window.matchMedia('(pointer: coarse)').matches; window.addEventListener('resize', function () { if (sTouch && window.innerWidth === sW) { return; } sW = window.innerWidth; buildRig(); measureStrip(); placeMarks(); req(); });
  window.addEventListener('load', init);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(init);
  init();
})();
