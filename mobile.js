/* Mobile / tablet: các khối hiện dần khi cuộn (chỉ opacity + translate, rất nhẹ). */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var mq = window.matchMedia('(max-width: 879px)');
  var done = false;
  function init() {
    if (done || !mq.matches) return;
    done = true;
    var els = [].slice.call(document.querySelectorAll('.pjm, .about__text, .profile__grid > div, .contact__panel'));
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { el.classList.add('mrv'); io.observe(el); });
  }
  init();
  mq.addEventListener && mq.addEventListener('change', init);
})();
