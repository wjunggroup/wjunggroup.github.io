/*
  배너 모션그래픽: SEML 로고의 초록/파랑 네모가 물결처럼 반짝이는 효과.
  _config.yml 에서 banner_style: motion 일 때만 사용됩니다.
  "동작 줄이기" 설정을 켠 방문자에게는 움직이지 않는 한 장면만 보여줍니다.
*/
(function () {
  var canvas = document.querySelector('.banner-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var GREEN = [171, 244, 15];  // 로고 초록 #ABF40F
  var BLUE = [86, 202, 243];   // 로고 파랑 #56CAF3
  var CELL = 22, SIZE = 16, RADIUS = 3;
  var w = 0, h = 0, cols = 0, rows = 0, seeds = [];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var running = false, frame = null;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / CELL) + 1; rows = Math.ceil(h / CELL) + 1;
    seeds = [];
    for (var i = 0; i < cols * rows; i++) seeds.push(Math.random());
  }

  function roundRect(x, y, s, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + s, y, x + s, y + s, r);
    ctx.arcTo(x + s, y + s, x, y + s, r);
    ctx.arcTo(x, y + s, x, y, r);
    ctx.arcTo(x, y, x + s, y, r);
    ctx.closePath();
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    var offX = (w - (cols - 1) * CELL) / 2;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var x = offX + c * CELL, y = r * CELL;
        var u = x / w, v = y / h;                    // 0~1 위치
        var mix = Math.min(1, Math.max(0, (u - 0.25) / 0.5 + (v - 0.5) * 0.3)); // 왼쪽 초록 → 오른쪽 파랑
        var col = [0, 1, 2].map(function (k) { return Math.round(GREEN[k] * (1 - mix) + BLUE[k] * mix); });
        var seed = seeds[r * cols + c];
        var wave = Math.sin(t * 0.0011 - (c * 0.35 + r * 0.55) + seed * 1.5);
        var a = 0.05 + 0.42 * Math.pow(Math.max(0, wave), 4) + 0.06 * seed;
        // 가운데 글자 뒤쪽은 옅게
        var dx = (u - 0.5) / 0.32, dy = (v - 0.5) / 0.6;
        a *= Math.min(1, 0.25 + 0.75 * Math.sqrt(dx * dx + dy * dy));
        ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + a.toFixed(3) + ')';
        roundRect(x, y + (CELL - SIZE) / 2, SIZE, RADIUS);
        ctx.fill();
      }
    }
  }

  function loop(t) { draw(t); frame = requestAnimationFrame(loop); }
  function start() {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
    if (reduce.matches) { draw(2600); running = false; }
    else { running = true; frame = requestAnimationFrame(loop); }
  }

  resize(); start();
  window.addEventListener('resize', function () { resize(); if (!running) draw(2600); });
  if (reduce.addEventListener) reduce.addEventListener('change', start);
})();
