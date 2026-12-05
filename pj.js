/* Dự án: cửa sổ kính, năm thư mục mở theo cuộn.
   Cuộn điều khiển trạng thái: thư mục nào sáng, ảnh nào bay ra, bảng nào hiện. */
(function () {
  'use strict';
  var root = document.documentElement;
  var section = document.getElementById('du-an');
  if (!section) return;
  var stick = section.querySelector('.pj__stick');
  var rise = section.querySelector('.pj__rise');
  var tilt = section.querySelector('.pj__tilt');
  var win = section.querySelector('.pj__win');
  var spec = section.querySelector('.pj__spec');
  var folders = [].slice.call(section.querySelectorAll('.pj__fd'));
  var sets = [].slice.call(section.querySelectorAll('.pj__set'));
  var infos = [].slice.call(section.querySelectorAll('.pj__info'));
  var barN = section.querySelector('.pj__bar-n');
  var barY = section.querySelector('.pj__bar-y');
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var N = sets.length;
  var names = [], years = [];
  folders.forEach(function (f) {
    names.push(f.querySelector('b').textContent); years.push(f.querySelector('small').textContent);
  });
  var fullNames = infos.map(function (i) { return i.querySelector('.pj__t').textContent; });

  var pinned = false, vh = 0, intro = 0, seg = 0, outro = 0;
  var photoData = [];   // [{el, dx, dy, rot, depth}] theo từng thư mục
  var counted = {};

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function offsetTo(el, anc) {
    var x = 0, y = 0;
    while (el && el !== anc) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
    return { x: x, y: y };
  }

  function decideMode() {
    var list = mqReduce.matches || window.innerWidth < 880 || window.innerHeight < 560;
    root.classList.toggle('pj-list', list);
    return !list;
  }

  function measure() {
    pinned = decideMode();
    if (!pinned) { section.style.height = ''; return; }
    vh = window.innerHeight;
    intro = vh * 0.7; seg = vh * 1.15; outro = vh * 0.5;
    section.style.height = Math.round(vh + intro + N * seg + outro) + 'px';
    // vị trí đích của từng ảnh so với biểu tượng thư mục (đo theo layout, bỏ qua transform)
    photoData = sets.map(function (set, i) {
      var f = folders[i].querySelector('.fd');
      var fp = offsetTo(f, win);
      var fx = fp.x + f.offsetWidth / 2, fy = fp.y + f.offsetHeight / 2;
      return [].slice.call(set.children).map(function (ph, j) {
        var p = offsetTo(ph, win);
        var cx = p.x + ph.offsetWidth / 2, cy = p.y + ph.offsetHeight / 2;
        return { el: ph, dx: fx - cx, dy: fy - cy, rot: (j % 2 ? -1 : 1) * (10 + (j % 3) * 4), depth: [0, 46, 22][j % 3] };
      });
    });
    window.dispatchEvent(new Event('scroll'));
  }

  // video nhúng: bấm để phát ngay tại chỗ, đổi thư mục thì dừng
  var vids = [].slice.call(document.querySelectorAll('.pj__vid'));
  function stopVid(v) { var f = v.querySelector('iframe'); if (f) f.remove(); v.classList.remove('is-playing'); }
  function playVid(v) {
    vids.forEach(function (o) { if (o !== v) stopVid(o); });
    if (v.classList.contains('is-playing')) return;
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + v.getAttribute('data-yt') + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
    f.title = 'Video ' + v.getAttribute('data-title');
    f.allow = 'autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    v.appendChild(f); v.classList.add('is-playing');
  }
  vids.forEach(function (v) { v.querySelector('.pj__play').addEventListener('click', function () { playVid(v); }); });

  var ghost = section.querySelector('.pj__ghost b');
  var chipB = section.querySelector('.pj__chip b'), chipS = section.querySelector('.pj__chip span');
  var fpv = [];
  var state = { cur: -1 };
  function setCurrent(i) {
    if (i === state.cur) return;
    state.cur = i;
    if (ghost) ghost.textContent = years[i];
    if (chipB) {
      var rows = [].slice.call(infos[i].querySelectorAll('.pj__lbl > div')).filter(function (d) { return /Quy mô/i.test(d.querySelector('dt').textContent); });
      var mm = rows.length ? /^(\d+)\s*(.*)$/.exec(rows[0].querySelector('dd').textContent.trim()) : null;
      chipB.textContent = mm ? mm[1] : ''; chipS.textContent = mm ? mm[2] : '';
    }
    vids.forEach(stopVid);
    folders.forEach(function (f, k) { f.classList.toggle('is-cur', k === i); f.classList.toggle('is-done', k < i); if (k === i) f.setAttribute('aria-current', 'true'); else f.removeAttribute('aria-current'); });
    sets.forEach(function (s, k) { s.classList.toggle('is-cur', k === i); });
    infos.forEach(function (n, k) { n.classList.toggle('is-cur', k === i); });
    if (barN) { barN.textContent = fullNames[i]; barY.textContent = years[i]; }
    // đếm số cho thư mục có KPI, một lần
    var kp = infos[i].querySelectorAll('[data-count]');
    if (kp.length && !counted[i]) { counted[i] = true; kp.forEach(count); }
  }
  function count(el) {
    var target = parseInt(el.getAttribute('data-count'), 10), start = null, dur = 1400;
    function step(t) { if (start === null) start = t; var k = Math.min((t - start) / dur, 1); el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }
    el.textContent = '0'; requestAnimationFrame(step);
  }

  var ticking = false;
  function frame() {
    ticking = false;
    if (!pinned) return;
    var rect = section.getBoundingClientRect();
    if (rect.top > vh * 1.2 || rect.bottom < -vh * 0.2) return;
    var u = clamp(-rect.top, 0, section.offsetHeight - vh);

    // vào và ra khỏi cảnh
    var ip = ease(clamp(u / intro, 0, 1));
    var op = clamp((u - (intro + N * seg)) / outro, 0, 1);
    var y = (1 - ip) * 16 - op * 5;
    rise.style.transform = 'translate3d(0,' + y.toFixed(2) + 'vh,0) rotateX(' + ((1 - ip) * 14).toFixed(2) + 'deg) scale(' + (0.9 + 0.1 * ip - 0.035 * op).toFixed(4) + ')';
    rise.style.opacity = (0.25 + 0.75 * ip - 0.4 * op).toFixed(3);

    // thư mục hiện tại và tiến độ trong thư mục
    var sp = clamp((u - intro) / seg, 0, N - 0.0001);
    var idx = Math.floor(sp), t = sp - idx;
    if (u < intro * 0.55) { idx = 0; t = 0; }
    setCurrent(idx);
    for (var fk = 0; fk < folders.length; fk++) { var fv = (fk < idx ? 1 : fk === idx ? clamp(t, 0, 1) : 0).toFixed(2); if (fv !== fpv[fk]) { fpv[fk] = fv; folders[fk].style.setProperty('--fp', fv); } }

    if (ghost) { var gi = ease(clamp(t / 0.25, 0, 1)) * (1 - ease(clamp((t - 0.82) / 0.18, 0, 1))); ghost.style.opacity = (0.55 + 0.45 * gi).toFixed(3); ghost.style.transform = 'translate3d(' + ((0.5 - t) * 140).toFixed(1) + 'px,0,0)'; }

    // ảnh bay ra / bay về
    var arr = photoData[idx]; if (!arr) return;
    var last = idx === N - 1;
    arr.forEach(function (d, j) {
      var ein = ease(clamp((t - j * 0.045) / 0.3, 0, 1));
      var eout = last ? 0 : ease(clamp((t - 0.86 - j * 0.02) / 0.14, 0, 1));
      var e = ein * (1 - eout);
      var arc = -Math.sin(Math.PI * e) * 70;
      var s = 0.2 + 0.8 * e;
      d.el.style.transform = 'translate3d(' + (d.dx * (1 - e)).toFixed(1) + 'px,' + (d.dy * (1 - e) + arc).toFixed(1) + 'px,' + (d.depth * e).toFixed(1) + 'px) rotate(' + ((1 - e) * d.rot).toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
      d.el.style.opacity = Math.min(1, e * 2.4).toFixed(3);
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  // bấm thư mục: nhảy tới lượt của nó
  folders.forEach(function (f, i) {
    f.addEventListener('click', function () {
      if (!pinned) return;
      var top = section.getBoundingClientRect().top + window.scrollY;
      var target = top + intro + (i + 0.5) * seg;
      window.scrollTo({ top: target, behavior: mqReduce.matches ? 'auto' : 'smooth' });
    });
  });

  window.addEventListener('scroll', req, { passive: true });
  var lastW = window.innerWidth, touchy = window.matchMedia('(pointer: coarse)').matches;
  var rt;
  window.addEventListener('resize', function () { if (touchy && window.innerWidth === lastW) return; lastW = window.innerWidth; clearTimeout(rt); rt = setTimeout(function () { measure(); req(); }, 120); });
  if (mqReduce.addEventListener) mqReduce.addEventListener('change', function () { measure(); req(); });
  window.addEventListener('load', function () { measure(); req(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); req(); });
  measure(); req();
})();
