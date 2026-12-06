/* Intro ~5s: monogram, bộ đếm tiến trình, màn tách đôi. Một lần mỗi phiên; chạm/cuộn/phím để bỏ qua. */
(function () {
  'use strict';
  var root = document.documentElement, el = document.querySelector('.intro');
  if (!el) return;
  if (!root.classList.contains('intro-on')) { el.remove(); return; }
  try { sessionStorage.setItem('intro-seen', '1'); } catch (e) {}
  var num = el.querySelector('.intro__num'), done = false, raf = 0, t0 = performance.now(), D = 3300, S = 500, last = -1;
  function count(now) {
    var p = Math.min(1, Math.max(0, (now - t0 - S) / D));
    p = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // gần giống easing của thanh
    var v = Math.round(p * 100);
    if (v !== last) { last = v; num.textContent = ('00' + v).slice(-3); }
    if (!done && now - t0 < S + D) raf = requestAnimationFrame(count);
  }
  raf = requestAnimationFrame(count);
  function finish(fast) {
    if (done) return; done = true; cancelAnimationFrame(raf);
    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (n) { window.removeEventListener(n, skip, true); });
    if (fast) el.classList.add('is-fast');
    setTimeout(function () { root.classList.remove('intro-on'); el.remove(); window.dispatchEvent(new Event('resize')); }, fast ? 380 : 0);
  }
  function skip(e) { if (e.type === 'keydown' && e.key === 'Tab') return; finish(true); }
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (n) { window.addEventListener(n, skip, { capture: true, passive: true }); });
  setTimeout(function () { finish(false); }, 5100);
})();
