/* Thiết kế: kệ 3D cover-flow. Cuộn để xoay kệ, tấm ở giữa nổi lên, bấm tấm bên cạnh để xoay tới, bấm tấm giữa để phóng to. */
(function () {
  'use strict';
  var root = document.documentElement;
  var sec = document.getElementById('thiet-ke');
  if (!sec) return;
  var stick = sec.querySelector('.strip__stick');
  var items = [].slice.call(sec.querySelectorAll('.strip__track li'));
  var N = items.length;
  var capN = sec.querySelector('.strip__cap b'), capT = sec.querySelector('.strip__cap span');
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (capT) capT.textContent = '/ 0' + N;
  items.forEach(function (l) { var b = l.querySelector('.strip__item'); var m = document.createElement('i'); m.className = 'strip__dim'; m.setAttribute('aria-hidden', 'true'); b.appendChild(m); });
  var dims = items.map(function (l) { return l.querySelector('.strip__dim'); });
  var pinned = false, vh = 0, vw = 0, seg = 0, top0 = 0, lastIdx = -1;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function measure() {
    pinned = !mqReduce.matches && (window.innerWidth >= 880 ? window.innerHeight >= 560 : window.innerHeight >= 640);
    sec.classList.toggle('is-flow', pinned);
    if (!pinned) { sec.style.height = ''; items.forEach(function (l) { l.style.transform = ''; l.style.opacity = ''; l.style.zIndex = ''; }); return; }
    vh = window.innerHeight; vw = window.innerWidth; seg = vh * 0.55;
    sec.style.height = Math.round(vh + (N - 1) * seg + vh * 0.35) + 'px';
    top0 = sec.getBoundingClientRect().top + window.scrollY;
  }

  var ticking = false;
  function frame() {
    ticking = false;
    if (!pinned) return;
    var u = window.scrollY - top0;
    if (u < -vh || u > sec.offsetHeight) return;
    var pos = clamp(u / seg, 0, N - 1);
    var nar = vw < 880, near = nar ? vw * 0.5 : Math.min(vw * 0.31, 420), far = nar ? vw * 0.07 : Math.min(vw * 0.1, 130);
    for (var i = 0; i < N; i++) {
      var d = i - pos, a = Math.abs(d), sgn = d < 0 ? -1 : 1;
      var x = sgn * (Math.min(a, 1) * near + Math.max(0, Math.min(a, 3) - 1) * far);
      var ry = -sgn * Math.min(a, 1) * 46 - sgn * Math.max(0, Math.min(a, 2) - 1) * 8;
      var z = -Math.min(a, 1) * 160 - Math.max(0, Math.min(a, 3) - 1) * 90;
      var sc = 1.1 - Math.min(a, 1) * 0.2 - Math.max(0, Math.min(a, 3) - 1) * 0.06;
      var op = a > 3 ? 0 : 1 - Math.max(0, a - 1.2) * 0.4;
      var l = items[i];
      l.style.transform = nar ? 'translate3d(' + x.toFixed(1) + 'px,0,0) scale(' + sc.toFixed(3) + ')' : 'translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(0) + 'px) rotateY(' + ry.toFixed(2) + 'deg) scale(' + sc.toFixed(4) + ')';
      l.style.opacity = op.toFixed(3);
      dims[i].style.opacity = (Math.min(a, 1) * 0.42).toFixed(3);
      l.style.zIndex = String(50 - Math.round(a * 6));
    }
    var idx = Math.round(pos);
    if (idx !== lastIdx) { lastIdx = idx; if (capN) capN.textContent = '0' + (idx + 1); items.forEach(function (l, k) { l.classList.toggle('is-front', k === idx); }); }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  // bấm tấm không ở giữa: xoay tới nó; tấm giữa mới mở phóng to
  sec.querySelector('.strip__track').addEventListener('click', function (e) {
    if (!pinned) return;
    var li = e.target.closest('li'); if (!li) return;
    var i = items.indexOf(li);
    var cur = Math.round(clamp((window.scrollY - top0) / seg, 0, N - 1));
    if (i !== cur) {
      e.preventDefault(); e.stopPropagation();
      window.scrollTo({ top: top0 + i * seg, behavior: mqReduce.matches ? 'auto' : 'smooth' });
    }
  }, true);

  window.addEventListener('scroll', req, { passive: true });
  var lastW = window.innerWidth, touchy = window.matchMedia('(pointer: coarse)').matches;
  var rt;
  window.addEventListener('resize', function () { if (touchy && window.innerWidth === lastW) return; lastW = window.innerWidth; clearTimeout(rt); rt = setTimeout(function () { measure(); req(); }, 120); });
  if (mqReduce.addEventListener) mqReduce.addEventListener('change', function () { measure(); req(); });
  window.addEventListener('load', function () { measure(); req(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); req(); });
  measure(); req();
})();
