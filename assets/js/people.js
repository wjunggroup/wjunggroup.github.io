/*
  People 페이지: 위쪽 버튼(Professor, Postdoc ...)을 누르면 부드럽게 스크롤되고,
  지금 보고 있는 구역의 버튼이 진하게 표시됩니다.
*/
(function () {
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chips a'));
  if (!chips.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function setActive(id) {
    chips.forEach(function (c) {
      var on = c.getAttribute('href') === '#' + id;
      c.classList.toggle('chip-active', on);
      if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function (e) {
      var id = chip.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', '#' + id);
      setActive(id);
    });
  });

  if ('IntersectionObserver' in window) {
    var sections = chips.map(function (c) { return document.getElementById(c.getAttribute('href').slice(1)); }).filter(Boolean);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-20% 0px -70% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }
})();
