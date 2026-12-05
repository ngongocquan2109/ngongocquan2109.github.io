/* Con trỏ: một quầng sáng ấm đuổi theo chuột, nhẹ và đơn giản. */
(function () {
  'use strict';
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!fine.matches || reduce.matches) return;
  var g = document.createElement('div');
  g.className = 'cur__glow'; g.setAttribute('aria-hidden', 'true');
  document.body.appendChild(g);
  var mx = 0, my = 0, gx = 0, gy = 0, on = false, run = false;
  function loop() {
    gx += (mx - gx) * 0.16; gy += (my - gy) * 0.16;
    g.style.transform = 'translate3d(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px,0)';
    if (Math.abs(mx - gx) > 0.4 || Math.abs(my - gy) > 0.4) requestAnimationFrame(loop); else run = false;
  }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    mx = e.clientX; my = e.clientY;
    if (!on) { on = true; gx = mx; gy = my; g.classList.add('is-on'); }
    if (!run) { run = true; requestAnimationFrame(loop); }
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { g.classList.remove('is-on'); on = false; });
})();
