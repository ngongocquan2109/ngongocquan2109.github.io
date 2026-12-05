/* Kinh nghiệm: cảnh ghim, các vị trí xếp như một chồng thẻ 3D. Cuộn để rút thẻ ra, đồng hồ số lăn theo. */
(function () {
  'use strict';
  var root = document.documentElement;
  var sec = document.getElementById('kinh-nghiem');
  if (!sec) return;
  var ol = sec.querySelector('.tl');
  var jobs = [].slice.call(ol.querySelectorAll('.job')).reverse(); // từ cũ đến mới: kể chuyện đi lên
  var N = jobs.length;
  var colN = sec.querySelector('.exp__roll--n .exp__col'), colT = sec.querySelector('.exp__roll--t .exp__col'), bar = sec.querySelector('.exp__bar i');
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  colN.innerHTML = jobs.map(function (_, i) { return '<span>0' + (i + 1) + '</span>'; }).join('');
  colT.innerHTML = jobs.map(function (j) {
    var t = j.querySelector('.job__time').textContent.trim();
    return '<span>' + t + '</span>';
  }).join('');
  var nar = false, pinned = false, vh = 0, seg = 0, top0 = 0, lastPos = -1, vis = [], fronts = [];
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  function measure() {
    pinned = !mqReduce.matches && (window.innerWidth >= 880 ? window.innerHeight >= 560 : window.innerHeight >= 640);
    sec.classList.toggle('is-pin', pinned);
    lastPos = -1; vis = []; fronts = [];
    if (!pinned) { sec.style.height = ''; jobs.forEach(function (j) { j.style.transform = ''; j.style.opacity = ''; j.style.zIndex = ''; j.style.visibility = ''; j.style.pointerEvents = ''; }); return; }
    vh = window.innerHeight; nar = window.innerWidth < 880; seg = vh * 0.85;
    sec.style.height = Math.round(vh + (N - 1) * seg + vh * 0.55) + 'px';
    top0 = sec.getBoundingClientRect().top + window.scrollY;
  }

  var ticking = false;
  function frame() {
    ticking = false;
    if (!pinned) return;
    var u = window.scrollY - top0;
    if (u < -vh || u > sec.offsetHeight) return;
    var raw = clamp(u / seg, 0, N - 1), fl = Math.floor(raw), fr = raw - fl;
    var sm = clamp((fr - 0.2) / 0.6, 0, 1); sm = sm * sm * (3 - 2 * sm);
    var pos = Math.min(N - 1, fl + sm); // giữ yên phần lớn thời gian, chuyển thẻ gọn trong một nhịp
    if (pos === lastPos) return;
    lastPos = pos;
    for (var i = 0; i < N; i++) {
      var d = i - pos, j = jobs[i];
      if (d < -1 || d > 2.6) { if (vis[i] !== 0) { vis[i] = 0; j.style.visibility = 'hidden'; } continue; }
      if (vis[i] !== 1) { vis[i] = 1; j.style.visibility = 'visible'; }
      var y, sc, op;
      if (d < 0) { var e0 = ease(-d); y = -e0 * vh * (nar ? 0.3 : 0.5); sc = 1 - e0 * 0.06; op = nar ? Math.max(0, 1 - e0 * 2) : 1 - e0; }
      else { var m = Math.min(d, 2.6); y = m * 34; sc = 1 - m * 0.05; op = 1; }
      j.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0) scale(' + sc.toFixed(4) + ')';
      j.style.opacity = d < 0 ? op.toFixed(3) : '1';
      j.style.zIndex = String(50 - Math.round(Math.abs(d) * 4) + (d < 0 ? -20 : 0));
      var isF = Math.abs(d) < 0.5;
      if (isF !== fronts[i]) { fronts[i] = isF; j.style.pointerEvents = isF ? 'auto' : 'none'; j.classList.toggle('is-front', isF); }
    }
    colN.style.transform = 'translate3d(0,' + (-pos / N * 100).toFixed(3) + '%,0)';
    colT.style.transform = 'translate3d(0,' + (-pos / N * 100).toFixed(3) + '%,0)';
    bar.style.transform = 'scaleX(' + (pos / (N - 1)).toFixed(4) + ')';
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
