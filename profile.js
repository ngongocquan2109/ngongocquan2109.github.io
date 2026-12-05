/* Hồ sơ: tờ poster. Các mảng chữ bay vào từ nhiều hướng, xoay rồi ghép lại, sau đó trôi nhẹ theo chiều sâu. */
(function () {
  'use strict';
  var sec = document.getElementById('ho-so');
  if (!sec) return;
  var grid = sec.querySelector('.profile__grid');
  var skills = [].slice.call(grid.querySelectorAll('div:first-child .rows li'));
  var right = grid.querySelector('div:last-child');
  var tools = [].slice.call(right.querySelectorAll('.rows:first-of-type li'));
  var edu = [].slice.call(right.querySelectorAll('.rows:last-of-type li'));
  var heads = [].slice.call(grid.querySelectorAll('.h-sm'));
  var mq = [].slice.call(sec.querySelectorAll('.profile__mq p'));
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  // vị trí poster (theo % của sân khấu), cỡ chữ, góc nghiêng, kiểu, hướng bay vào
  var SK = [
    { x: '0%', y: '12%', r: '0deg', from: [-420, -40, -4] },
    { x: '38%', y: '12%', r: '0deg', from: [60, -300, 4] },
    { x: '0%', y: '42%', r: '0deg', from: [-380, 100, -4] },
    { x: '38%', y: '42%', r: '0deg', from: [380, -140, 4] },
    { x: '0%', y: '72%', r: '0deg', from: [-340, 200, -4] },
    { x: '38%', y: '72%', r: '0deg', from: [120, 320, 4] }
  ];
  var TK = [
    { x: '70%', y: '12%', r: '-3deg', from: [300, -120, 10] },
    { x: '82%', y: '23%', r: '2deg', from: [360, 40, -8] },
    { x: '70%', y: '34%', r: '2deg', from: [320, 140, 8] },
    { x: '82%', y: '45%', r: '-2deg', from: [300, 260, -10] },
    { x: '70%', y: '56%', r: '3deg', from: [260, 320, 8] }
  ];
  var ED = { x: '70%', y: '77%', r: '0deg', from: [0, 300, 4] };
  var HD = [{ x: '0%', y: '0%' }, { x: '70%', y: '0%' }, { x: '70%', y: '69%' }];
  skills.forEach(function (l, i) { var c = SK[i]; if (!c) return; l.classList.add('sk'); l.style.setProperty('--x', c.x); l.style.setProperty('--y', c.y); l.style.setProperty('--r', c.r); });
  tools.forEach(function (l, i) { var c = TK[i]; if (!c) return; l.classList.add('tk'); l.style.setProperty('--x', c.x); l.style.setProperty('--y', c.y); l.style.setProperty('--r', c.r); });
  edu.forEach(function (l) { l.classList.add('ed'); l.style.setProperty('--x', ED.x); l.style.setProperty('--y', ED.y); l.style.setProperty('--r', ED.r); });
  heads.forEach(function (h, i) { var c = HD[i]; if (!c) return; h.style.setProperty('--x', c.x); h.style.setProperty('--y', c.y); });

  var pinned = false, vh = 0, dist = 0, top0 = 0, lastP = -1;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function back(t) { var c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  var items = [];
  skills.forEach(function (l, i) { if (SK[i]) items.push({ el: l, from: SK[i].from, a: 0.02 + i * 0.075, d: 0.3, depth: 1 }); });
  tools.forEach(function (l, i) { if (TK[i]) items.push({ el: l, from: TK[i].from, a: 0.38 + i * 0.07, d: 0.22, depth: 1.2 }); });
  edu.forEach(function (l) { items.push({ el: l, from: ED.from, a: 0.74, d: 0.2, depth: 0.8 }); });

  function clear() {
    sec.style.height = '';
    items.forEach(function (o) { o.el.style.transform = ''; o.el.style.opacity = ''; });
    heads.forEach(function (h) { h.style.opacity = ''; });
    mq.forEach(function (p) { p.style.transform = ''; });
  }
  function measure() {
    pinned = !mqReduce.matches && window.innerWidth >= 880 && window.innerHeight >= 560;
    sec.classList.toggle('is-pin', pinned);
    lastP = -1;
    if (!pinned) { clear(); return; }
    vh = window.innerHeight; dist = vh * 1.7;
    sec.style.height = Math.round(vh + dist) + 'px';
    top0 = sec.getBoundingClientRect().top + window.scrollY;
  }
  var ticking = false;
  function frame() {
    ticking = false;
    if (!pinned) return;
    var u = window.scrollY - top0;
    if (u < -vh || u > sec.offsetHeight) return;
    var p = clamp(u / dist, 0, 1);
    var pq = Math.round(p * 600) / 600;
    if (pq === lastP) return;
    lastP = pq;
    var drift = clamp((p - 0.88) / 0.12, 0, 1); // sau khi ghép xong: trôi nhẹ theo chiều sâu
    for (var i = 0; i < items.length; i++) {
      var o = items[i], k = clamp((p - o.a) / o.d, 0, 1), e = back(k), inv = 1 - e;
      o.el.style.opacity = clamp(k * 3, 0, 1).toFixed(3);
      o.el.style.transform = 'translate3d(' + (o.from[0] * inv - drift * 14 * o.depth).toFixed(1) + 'px,' + (o.from[1] * inv - drift * 8 * o.depth).toFixed(1) + 'px,0) rotate(' + (o.from[2] * inv).toFixed(2) + 'deg)';
    }
    heads[0].style.opacity = clamp((p - 0.05) / 0.08, 0, 1).toFixed(2);
    if (heads[1]) heads[1].style.opacity = clamp((p - 0.36) / 0.08, 0, 1).toFixed(2);
    if (heads[2]) heads[2].style.opacity = clamp((p - 0.72) / 0.08, 0, 1).toFixed(2);
    if (mq[0]) mq[0].style.transform = 'translate3d(' + (-p * 26).toFixed(2) + 'vw,0,0)';
    if (mq[1]) mq[1].style.transform = 'translate3d(' + (-30 + p * 26).toFixed(2) + 'vw,0,0)';
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', req, { passive: true });
  var lastW = window.innerWidth, touchy = window.matchMedia('(pointer: coarse)').matches;
  var rt;
  window.addEventListener('resize', function () { if (touchy && window.innerWidth === lastW) return; lastW = window.innerWidth; clearTimeout(rt); rt = setTimeout(function () { measure(); req(); }, 120); });
  if (mqReduce.addEventListener) mqReduce.addEventListener('change', function () { measure(); req(); });
  window.addEventListener('load', function () { measure(); req(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); req(); });
  measure(); req();
})();
