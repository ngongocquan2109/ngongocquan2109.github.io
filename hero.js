/* Mở màn: ghim cảnh sân khấu, cuộn để đèn sáng dần, chữ lùi lại, chân dung bước ra giữa sân khấu. */
(function () {
  'use strict';
  var root = document.documentElement;
  var hero = document.getElementById('mo-dau');
  if (!hero) return;
  var wall = hero.querySelector('.hero__wall');
  var rig = hero.querySelector('.rig');
  var text = hero.querySelector('.hero__text');
  var kids = [].slice.call(text.children);
  var card = hero.querySelector('.hero__card');
  var flash = hero.querySelector('.hero__flash');
  var inner = hero.querySelector('.hero__inner');
  var veil = hero.querySelector('.hero__veil');
  var cue = hero.querySelector('.hero__cue');
  var lines = [].slice.call(hero.querySelectorAll('.hero__lines i'));
  var top0 = 0, tiles = [].slice.call(wall.querySelectorAll('img')), cols = 6;
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var pinned = false, vh = 0, dist = 0, cardDx = 0, cardCx = 0, W = 0;
  var beams = [], hairs = [], pool = hero.querySelector('.rig__pool'), haze = hero.querySelector('.rig__haze'), dust = hero.querySelector('.rig__dust');
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function clearStyles() {
    hero.style.height = ''; veil.style.opacity = ''; cue.style.opacity = ''; lines.forEach(function (l) { l.style.transform = ''; l.style.opacity = ''; });
    wall.style.transform = ''; wall.style.filter = ''; tiles.forEach(function (t) { t.style.opacity = ''; }); rig.style.cssText = ''; beams.forEach(function (b) { b.el.style.rotate = ''; b.el.style.scale = ''; if (b.hair) b.hair.style.rotate = ''; }); if (pool) pool.style.cssText = ''; if (dust) dust.style.cssText = ''; text.style.cssText = ''; card.style.scale = ''; card.style.translate = ''; flash.style.opacity = '';
    kids.forEach(function (k) { k.style.translate = ''; });
  }
  function measure() {
    pinned = !mqReduce.matches && window.innerWidth >= 880 && window.innerHeight >= 560;
    hero.classList.toggle('is-pin', pinned);
    if (!pinned) { clearStyles(); return; }
    vh = window.innerHeight; dist = vh * 1.0;
    hero.style.height = Math.round(vh + dist) + 'px';
    // độ lệch ngang để chân dung vào giữa sân khấu (đo theo layout, bỏ qua transform)
    var cx = card.offsetLeft + card.offsetWidth / 2, p = card.offsetParent, x = cx;
    while (p && p !== hero.querySelector('.hero__stick')) { x += p.offsetLeft; p = p.offsetParent; }
    top0 = hero.getBoundingClientRect().top + window.scrollY;
    W = window.innerWidth; cols = W >= 880 ? 6 : 4; cardCx = x; cardDx = (W / 2) - x;
    var hs = hero.querySelectorAll('.hair');
    beams = [].slice.call(hero.querySelectorAll('.bw')).map(function (b, i) {
      var m = /rotate\((-?[\d.]+)deg\)/.exec(b.style.transform);
      var left = parseFloat(b.style.left), w = parseFloat(b.style.width), len = parseFloat(b.style.height);
      return { el: b, hair: hs[i], base: m ? parseFloat(m[1]) : 0, x: left + w / 2, len: len };
    });
  }

  var ticking = false;
  function frame() {
    ticking = false;
    if (!pinned) return;
    if (!beams.length || !beams[0].el.isConnected) measure();
    var u = clamp(window.scrollY - top0, 0, dist);
    var p = u / dist, e = ease(p);
    var out = clamp((p - 0.1) / 0.55, 0, 1);       // chữ lùi và mờ
    var stage = ease(clamp((p - 0.25) / 0.6, 0, 1)); // chân dung ra giữa
    var lit = ease(clamp((p - 0.15) / 0.7, 0, 1));   // đèn sáng

    // sóng sáng chạy qua tường LED theo từng ô: ô nào tới lượt thì bật sáng, mép sóng chói hơn
    var phase = p * 1.7 * (cols + 4) - 1;
    for (var ti = 0; ti < tiles.length; ti++) {
      var d = (ti % cols) + Math.floor(ti / cols) * 0.85;
      var on = ease(clamp((phase - d) / 2.6, 0, 1));
      var edge = Math.max(0, 1 - Math.abs(phase - d - 1.0) / 1.5);
      tiles[ti].style.opacity = Math.min(1, 0.5 + 0.34 * on + 0.3 * edge).toFixed(3);
    }
    // tường LED: tiến lại gần; độ sáng lên bằng cách mở màn che (rẻ hơn filter)
    wall.style.transform = 'translate3d(0,' + (-p * 6).toFixed(2) + 'vh,0) scale(' + (1.04 + 0.34 * e).toFixed(4) + ')';
    veil.style.opacity = (1 - 0.62 * lit).toFixed(3);

    // đèn sân khấu: quét như đèn moving head, rồi bám theo chân dung khi bước ra giữa
    var tx = cardCx + cardDx * stage;
    var wob = (1 - ease(clamp((p - 0.3) / 0.5, 0, 1))) * 11;       // biên độ quét giảm dần
    for (var i = 0; i < beams.length; i++) {
      var bm = beams[i];
      var aim = -Math.atan((tx - bm.x) / bm.len) * 180 / Math.PI;
      var off = (aim - bm.base) + Math.sin(p * 9.5 + i * 1.25) * wob;
      bm.el.style.rotate = off.toFixed(2) + 'deg';
      bm.el.style.scale = (1 + 0.55 * lit + 0.12 * Math.sin(p * 7 + i)).toFixed(3) + ' 1';
      if (bm.hair) bm.hair.style.rotate = off.toFixed(2) + 'deg';
    }
    if (pool) { pool.style.transform = 'translate3d(' + (cardDx * stage * 0.9).toFixed(1) + 'px,0,0) scale(' + (1 + 0.7 * lit).toFixed(3) + ')'; }
    if (dust) dust.style.transform = 'translate3d(0,' + (-p * 10).toFixed(2) + 'vh,0)';
    flash.style.opacity = (Math.sin(Math.PI * clamp((p - 0.35) / 0.5, 0, 1)) * 0.85).toFixed(3);
    flash.style.transform = 'translate3d(' + (tx - W * 0.7).toFixed(1) + 'px,0,0)';
    var hl = ease(clamp((p - 0.3) / 0.4, 0, 1));
    for (var li = 0; li < lines.length; li++) { lines[li].style.transform = 'scaleX(' + hl.toFixed(3) + ')'; lines[li].style.opacity = (hl * 0.8).toFixed(3); }
    cue.style.opacity = (1 - clamp(p / 0.12, 0, 1)).toFixed(3);

    // chữ: mỗi dòng lùi một nhịp riêng rồi tan
    text.style.opacity = (1 - out).toFixed(3);
    kids.forEach(function (k, i) {
      k.style.translate = (-out * (30 + i * 22)).toFixed(1) + 'px ' + (-out * (10 + i * 8)).toFixed(1) + 'px';
    });
    // chân dung bước ra giữa, to dần
    card.style.translate = (cardDx * stage).toFixed(1) + 'px ' + (stage * 3).toFixed(2) + 'vh';
    card.style.scale = (1 + 0.08 * stage).toFixed(4);
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  // con trỏ: chân dung nghiêng nhẹ theo tay, đèn đổi hướng rất nhẹ
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var pmx = 0, pt = false;
  hero.addEventListener('pointermove', function (e) {
    if (!pinned || !fine.matches) return;
    pmx = e.clientX / window.innerWidth - 0.5;
    if (!pt) { pt = true; requestAnimationFrame(function () { pt = false; card.style.rotate = (pmx * 3).toFixed(2) + 'deg'; }); }
  });
  hero.addEventListener('pointerleave', function () { card.style.rotate = ''; });

  window.addEventListener('scroll', req, { passive: true });
  var lastW = window.innerWidth, touchy = window.matchMedia('(pointer: coarse)').matches;
  var rt;
  window.addEventListener('resize', function () { if (touchy && window.innerWidth === lastW) return; lastW = window.innerWidth; clearTimeout(rt); rt = setTimeout(function () { measure(); req(); }, 120); });
  if (mqReduce.addEventListener) mqReduce.addEventListener('change', function () { measure(); req(); });
  window.addEventListener('load', function () { measure(); req(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); req(); });
  measure(); req();
})();
