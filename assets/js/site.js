/*
  사이트 공통 동작
  1. 위쪽 버튼(연도, 구역)을 누르면 부드럽게 스크롤 + 지금 보는 구역 버튼 강조
  2. Home 연구 슬라이드 (6초마다 자동 넘김, 마우스를 올리면 멈춤)
  3. Publications 표지 가로 스크롤 버튼
  4. Photo 사진 크게 보기
  "동작 줄이기" 설정을 켠 방문자에게는 애니메이션과 자동 넘김을 끕니다.
*/
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function behavior() { return reduce.matches ? 'auto' : 'smooth'; }

  /* ---------- 1. 구역 버튼 ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chips a'));
  if (chips.length) {
    var setActive = function (id) {
      chips.forEach(function (c) {
        var on = c.getAttribute('href') === '#' + id;
        c.classList.toggle('chip-active', on);
        if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
      });
    };
    chips.forEach(function (chip) {
      chip.addEventListener('click', function (e) {
        var id = chip.getAttribute('href').slice(1);
        var target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: behavior(), block: 'start' });
        history.replaceState(null, '', '#' + id);
        setActive(id);
      });
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
      }, { rootMargin: '-20% 0px -70% 0px' });
      chips.forEach(function (c) {
        var s = document.getElementById(c.getAttribute('href').slice(1));
        if (s) io.observe(s);
      });
    }
  }

  /* ---------- 2. Home 슬라이드 ---------- */
  var hero = document.querySelector('.hero');
  if (hero) {
    var slides = hero.querySelectorAll('.hero-slide');
    var dots = hero.querySelectorAll('.hero-dot');
    var pauseBtn = hero.querySelector('.hero-pause');
    var cur = 0, timer = null, paused = false, hovering = false;
    var show = function (i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.hidden = k !== cur; s.classList.toggle('is-active', k === cur); });
      dots.forEach(function (d, k) {
        d.classList.toggle('is-active', k === cur);
        if (k === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
    };
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    var start = function () {
      stop();
      if (!paused && !hovering && !reduce.matches) timer = setInterval(function () { show(cur + 1); }, 6000);
    };
    hero.querySelectorAll('.hero-btn[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () { show(cur + Number(b.getAttribute('data-dir'))); start(); });
    });
    dots.forEach(function (d) { d.addEventListener('click', function () { show(Number(d.getAttribute('data-index'))); start(); }); });
    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
      pauseBtn.firstElementChild.textContent = paused ? '▶' : '❚❚';
      start();
    });
    hero.addEventListener('mouseenter', function () { hovering = true; stop(); });
    hero.addEventListener('mouseleave', function () { hovering = false; start(); });
    hero.addEventListener('focusin', function () { hovering = true; stop(); });
    hero.addEventListener('focusout', function () { hovering = false; start(); });
    if (reduce.addEventListener) reduce.addEventListener('change', start);
    if (reduce.matches) { paused = true; pauseBtn.hidden = true; }
    start();
  }

  /* ---------- 3. 표지 가로 스크롤 ---------- */
  var track = document.querySelector('.covers-track');
  if (track) {
    document.querySelectorAll('.covers-nav [data-scroll]').forEach(function (b) {
      b.addEventListener('click', function () {
        track.scrollBy({ left: Number(b.getAttribute('data-scroll')) * track.clientWidth * 0.8, behavior: behavior() });
      });
    });
  }

  /* ---------- 4. 사진 크게 보기 ---------- */
  var lb = document.querySelector('.lightbox');
  if (lb && lb.showModal) {
    var opens = Array.prototype.slice.call(document.querySelectorAll('.photo-open'));
    var img = lb.querySelector('img'), cap = lb.querySelector('figcaption'), idx = 0, opener = null;
    var load = function (i) {
      idx = (i + opens.length) % opens.length;
      var o = opens[idx];
      img.src = o.getAttribute('data-full');
      img.alt = o.querySelector('img').alt;
      cap.textContent = o.getAttribute('data-caption');
    };
    opens.forEach(function (o, i) {
      o.addEventListener('click', function () { opener = o; load(i); lb.showModal(); });
    });
    lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
    lb.querySelector('.lb-prev').addEventListener('click', function () { load(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { load(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') load(idx - 1);
      if (e.key === 'ArrowRight') load(idx + 1);
    });
    lb.addEventListener('close', function () { if (opener) opener.focus(); });
  }
})();
