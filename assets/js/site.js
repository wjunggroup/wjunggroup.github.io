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

  /* ---------- 5. 논문 검색 ---------- */
  var q = document.getElementById('pub-q');
  if (q) {
    var by = document.getElementById('pub-by');
    var clearBtn = document.querySelector('.pub-clear');
    var countEl = document.querySelector('.pub-count');
    var pubs = Array.prototype.slice.call(document.querySelectorAll('.pub'));
    var groups = Array.prototype.slice.call(document.querySelectorAll('.pubs .group'));
    var hideWhenSearching = document.querySelectorAll('.pubs .chips, .covers');
    var norm = function (s) { return (s || '').toLowerCase().replace(/[†*+‡§]/g, '').replace(/\s+/g, ' ').trim(); };
    var tight = function (s) { return norm(s).replace(/\s/g, ''); };
    // 이름 비교: 띄어쓰기, 하이픈, 점, 대소문자 차이는 무시 (WooChul Jung = Woo Chul Jung)
    var nameKey = function (s) { return norm(s).normalize('NFKD').replace(/[^a-z]/g, ''); };
    var authorList = function (li) {
      return norm(li.dataset.authors + (li.dataset.names ? ', ' + li.dataset.names : ''))
        .replace(/\band\b/g, ',').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    };
    // "S. Roh", "J.-Y. Park" 같은 약어를 넣으면 이니셜 + 성으로 비교
    var abbr = function (s) {
      var m = norm(s).match(/^((?:[a-z]\.[\s-]*)+)([a-z][a-z' -]+)$/);
      return m ? { ini: m[1].replace(/[^a-z]/g, ''), fam: nameKey(m[2]) } : null;
    };
    var abbrMatch = function (ab, name) {
      if (/\./.test(name.split(' ')[0]) && nameKey(name) === ab.ini + ab.fam) return true;
      var parts = name.split(/[\s-]+/), fam = nameKey(parts[parts.length - 1]);
      if (fam !== ab.fam) return false;
      var ini = parts.slice(0, -1).map(function (x) { return x.charAt(0); }).join('');
      return ini.indexOf(ab.ini) === 0;
    };
    var isCitation = function (li) { return li.dataset.authors === li.dataset.title; };
    pubs.forEach(function (li) { if (!isCitation(li)) li._names = authorList(li); });
    var run = function (pushUrl) {
      var term = norm(q.value), mode = by.value, shown = 0;
      var ab = abbr(term), key = nameKey(term);
      // 정확히 같은 이름의 저자가 있으면 그 사람만, 없으면 일부만 맞아도 표시
      var exact = pubs.some(function (li) { return li._names && li._names.some(function (n) { return nameKey(n) === key; }); });
      var authorOk = function (li) {
        if (isCitation(li)) return tight(li.dataset.authors).indexOf(tight(term)) > -1;
        return li._names.some(function (n) {
          if (ab) return abbrMatch(ab, n);
          return exact ? nameKey(n) === key : !!key && nameKey(n).indexOf(key) > -1;
        });
      };
      pubs.forEach(function (li) {
        var ok = true;
        if (term) {
          var t = norm(li.dataset.title), a = li.dataset.authors, j = norm(li.dataset.journal);
          if (mode === 'title') ok = t.indexOf(term) > -1;
          else if (mode === 'journal') ok = j.indexOf(term) > -1;
          else if (mode === 'author') {
            ok = authorOk(li);
          } else ok = (t + ' ' + norm(a) + ' ' + j).indexOf(term) > -1 || authorOk(li);
        }
        li.hidden = !ok;
        if (ok) shown++;
      });
      groups.forEach(function (g) { g.hidden = !g.querySelector('.pub:not([hidden])'); });
      hideWhenSearching.forEach(function (el) { el.hidden = !!term; });
      clearBtn.hidden = !term;
      countEl.textContent = term ? shown + ' result' + (shown === 1 ? '' : 's') : '';
      if (pushUrl) {
        var u = new URL(location.href);
        if (term) { u.searchParams.set('q', q.value.trim()); u.searchParams.set('by', mode); }
        else { u.searchParams.delete('q'); u.searchParams.delete('by'); }
        history.replaceState(null, '', u);
      }
    };
    var params = new URLSearchParams(location.search);
    if (params.get('q')) { q.value = params.get('q'); by.value = params.get('by') || 'all'; }
    q.addEventListener('input', function () { run(true); });
    by.addEventListener('change', function () { run(true); });
    clearBtn.addEventListener('click', function () { q.value = ''; run(true); q.focus(); });
    run(false);
  }

  /* ---------- 4. 사진 크게 보기 ---------- */
  var lb = document.querySelector('.lightbox');
  if (lb && lb.showModal) {
    var opens = Array.prototype.slice.call(document.querySelectorAll('.zoom-open'));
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

  /* ---------- 6. 이메일 복사 버튼 ---------- */
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  var copyText = function (text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, fail) {
      var t = document.createElement('textarea');
      t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      var done = document.execCommand('copy'); t.remove();
      if (done) ok(); else fail();
    });
  };
  var mails = document.querySelectorAll('a[href^="mailto:"]');
  if (mails.length) {
    var live = document.createElement('div');
    live.className = 'sr-only'; live.setAttribute('role', 'status');
    document.body.appendChild(live);
    mails.forEach(function (a) {
      var mail = a.getAttribute('href').slice(7), timer;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'copy-email'; b.title = 'Copy email';
      b.setAttribute('aria-label', 'Copy ' + mail);
      b.innerHTML = ICON;
      b.addEventListener('click', function () {
        copyText(mail).then(function () {
          b.classList.add('is-copied'); b.innerHTML = CHECK + '<span>Copied</span>';
          live.textContent = mail + ' copied';
          clearTimeout(timer);
          timer = setTimeout(function () { b.classList.remove('is-copied'); b.innerHTML = ICON; live.textContent = ''; }, 1600);
        }).catch(function () { window.prompt('Copy this email address:', mail); });
      });
      a.insertAdjacentElement('afterend', b);
    });
  }
})();
