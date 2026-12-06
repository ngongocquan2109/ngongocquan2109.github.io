/* Intro ~3.4s: màn mở sân khấu. Chỉ chạy một lần mỗi phiên, bỏ qua được bằng chạm/phím/cuộn. */
(function () {
  'use strict';
  var root = document.documentElement, el = document.querySelector('.intro');
  if (!el) return;
  if (!root.classList.contains('intro-on')) { el.remove(); return; }
  try { sessionStorage.setItem('intro-seen', '1'); } catch (e) {}
  var t = el.querySelector('.intro__t'), done = false, timers = [];
  var ticks = [[0, '18:29:57'], [650, '18:29:58'], [1300, '18:29:59'], [1950, '18:30:00']];
  ticks.forEach(function (k) { timers.push(setTimeout(function () { t.textContent = k[1]; }, k[0])); });
  function finish(fast) {
    if (done) return; done = true;
    timers.forEach(clearTimeout);
    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (n) { window.removeEventListener(n, skip, true); });
    if (fast) { el.classList.add('is-fast'); }
    setTimeout(function () { root.classList.remove('intro-on'); el.remove(); window.dispatchEvent(new Event('resize')); }, fast ? 380 : 0);
  }
  function skip(e) { if (e.type === 'keydown' && e.key === 'Tab') return; finish(true); }
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (n) { window.addEventListener(n, skip, { capture: true, passive: true }); });
  timers.push(setTimeout(function () { finish(false); }, 3500));
})();
