/*
  Research 페이지 맨 위 3D 장면: 고체산화물 연료전지(SOFC) 단면
  - 위: 공기극 (하늘색 입자)   O2 가 들어와 산소이온(O2-)이 됨
  - 가운데: 전해질 (흰 판)       산소이온이 아래로 이동
  - 아래: 연료극 (연두색 입자)   H2 와 만나 H2O 가 나가고 전자는 바깥 도선으로 흐름
  색은 SEML 로고의 하늘색/연두색을 씁니다.
  "동작 줄이기" 설정이면 멈춘 한 장면만 보여줍니다. WebGL 이 안 되는 브라우저는 배너 사진이 그대로 보입니다.
*/
import * as THREE from '../vendor/three.module.min.js';

const host = document.querySelector('.cell3d');
if (host) start(host);

function start(host) {
  const canvas = host.querySelector('canvas');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) { return; }                          // WebGL 없음 → 사진 배너 유지
  host.classList.add('cell3d-ready');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const rig = new THREE.Group();                   // 셀 전체를 담아 천천히 회전
  scene.add(rig);

  scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x0b1730, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(4, 8, 6);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x56caf3, 1.2);
  rim.position.set(-6, 2, -4);
  scene.add(rim);

  const SIZE = 5.2, HALF = SIZE / 2;
  const Y = { airTop: 2.1, airBot: 0.85, elTop: 0.85, elBot: 0.45, fuelTop: 0.45, fuelBot: -0.85 };
  const rand = mulberry32(7);

  // ---------- 전극 입자 (다공성 구조) ----------
  function porousLayer(yBot, yTop, colors, radius, count) {
    const geo = new THREE.IcosahedronGeometry(radius, 2);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 });
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    const m = new THREE.Matrix4(), c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const s = 0.75 + rand() * 0.55;
      m.makeScale(s, s, s);
      m.setPosition((rand() - 0.5) * (SIZE - radius), yBot + radius + rand() * (yTop - yBot - 2 * radius), (rand() - 0.5) * (SIZE - radius));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.set(colors[Math.floor(rand() * colors.length)]));
    }
    rig.add(mesh);
  }
  porousLayer(Y.airBot, Y.airTop, ['#56CAF3', '#7FD8F6', '#3BAFD9', '#A9E6FA'], 0.2, 520);
  porousLayer(Y.fuelBot, Y.fuelTop, ['#ABF40F', '#8FD10B', '#C6F75A', '#6E7F86'], 0.18, 620);

  // ---------- 전해질 (치밀한 판) ----------
  const el = new THREE.Mesh(
    new THREE.BoxGeometry(SIZE, Y.elTop - Y.elBot, SIZE),
    new THREE.MeshStandardMaterial({ color: 0xeef4fb, roughness: 0.3, transparent: true, opacity: 0.42, depthWrite: false })
  );
  el.position.y = (Y.elTop + Y.elBot) / 2;
  rig.add(el);

  // 셀 테두리 선
  const outline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(SIZE, Y.airTop - Y.fuelBot, SIZE)),
    new THREE.LineBasicMaterial({ color: 0x9fb3d1, transparent: true, opacity: 0.35 })
  );
  outline.position.y = (Y.airTop + Y.fuelBot) / 2;
  rig.add(outline);

  // ---------- 바깥 도선 (전자 이동 경로) ----------
  const wire = new THREE.CatmullRomCurve3([
    new THREE.Vector3(HALF + 0.05, Y.fuelBot + 0.6, 0),
    new THREE.Vector3(HALF + 1.4, Y.fuelBot + 0.2, 0),
    new THREE.Vector3(HALF + 1.9, (Y.airTop + Y.fuelBot) / 2, 0),
    new THREE.Vector3(HALF + 1.4, Y.airTop - 0.2, 0),
    new THREE.Vector3(HALF + 0.05, Y.airTop - 0.6, 0)
  ]);
  rig.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 80, 0.035, 8, false),
    new THREE.MeshStandardMaterial({ color: 0xc8d3e3, roughness: 0.4, metalness: 0.6 })));

  // ---------- 움직이는 입자들 ----------
  const sph = new THREE.SphereGeometry(1, 16, 12);
  function swarm(color, n, size, emissive) {
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.3, emissive: emissive || 0x000000, emissiveIntensity: emissive ? 0.9 : 0 });
    const mesh = new THREE.InstancedMesh(sph, mat, n);
    mesh.userData.size = size;
    rig.add(mesh);
    return mesh;
  }
  const N = { o2: 14, ion: 34, h2: 14, h2o: 10, e: 16 };
  const oxygen = swarm(0xe8504a, N.o2 * 2 + N.h2o, 0.11);        // O2 분자 2개 원자 + H2O 의 O
  const ionsOrder = 2;
  const ions = swarm(0xffb347, N.ion, 0.12, 0xff8a1a);          // O2- 이온 (빛남)
  const hydrogen = swarm(0xffffff, N.h2 * 2 + N.h2o * 2, 0.075); // H2 + H2O 의 H
  const electrons = swarm(0xfff27a, N.e, 0.06, 0xffe14d);        // 전자

  const seeds = (n) => Array.from({ length: n }, () => ({ x: (rand() - 0.5) * (SIZE - 0.6), z: (rand() - 0.5) * (SIZE - 0.6), p: rand(), r: rand() * Math.PI * 2 }));
  ions.renderOrder = ionsOrder;
  const sO2 = seeds(N.o2), sIon = seeds(N.ion), sH2 = seeds(N.h2), sH2O = seeds(N.h2o);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();

  function put(mesh, i, x, y, z, scale) {
    const s = mesh.userData.size * scale;
    M.compose(P.set(x, y, z), Q.identity(), S.set(s, s, s));
    mesh.setMatrixAt(i, M);
  }
  function fade(t) { return Math.min(1, t * 6, (1 - t) * 6); }       // 나타났다 사라지기

  function update(time) {
    const t = time * 0.00012;
    // O2: 위에서 공기극으로 내려옴
    sO2.forEach((s, i) => {
      const k = (s.p + t * 1.1) % 1, y = Y.airTop + 1.7 - k * 1.9, a = s.r + time * 0.0012, f = fade(k);
      put(oxygen, i * 2, s.x + Math.cos(a) * 0.1, y, s.z + Math.sin(a) * 0.1, f);
      put(oxygen, i * 2 + 1, s.x - Math.cos(a) * 0.1, y, s.z - Math.sin(a) * 0.1, f);
    });
    // O2- 이온: 공기극 아래쪽에서 전해질을 지나 연료극으로
    sIon.forEach((s, i) => {
      const k = (s.p + t * 1.6) % 1, y = Y.airBot + 0.35 - k * (Y.airBot + 0.35 - Y.fuelTop + 0.25);
      put(ions, i, s.x, y, s.z, fade(k));
    });
    // H2: 아래에서 연료극으로 올라옴
    sH2.forEach((s, i) => {
      const k = (s.p + t * 1.2) % 1, y = Y.fuelBot - 1.5 + k * 1.75, a = s.r + time * 0.0015, f = fade(k);
      put(hydrogen, i * 2, s.x + Math.cos(a) * 0.08, y, s.z + Math.sin(a) * 0.08, f);
      put(hydrogen, i * 2 + 1, s.x - Math.cos(a) * 0.08, y, s.z - Math.sin(a) * 0.08, f);
    });
    // H2O: 연료극에서 아래로 빠져나감
    sH2O.forEach((s, i) => {
      const k = (s.p + t * 0.9) % 1, y = Y.fuelBot + 0.1 - k * 1.7, a = s.r + time * 0.001, f = fade(k);
      const ox = s.x, oz = s.z;
      put(oxygen, N.o2 * 2 + i, ox, y, oz, f);
      put(hydrogen, N.h2 * 2 + i * 2, ox + Math.cos(a) * 0.12, y + 0.07, oz + Math.sin(a) * 0.12, f);
      put(hydrogen, N.h2 * 2 + i * 2 + 1, ox + Math.cos(a + 1.9) * 0.12, y + 0.07, oz + Math.sin(a + 1.9) * 0.12, f);
    });
    // 전자: 도선을 따라 연료극 → 공기극
    for (let i = 0; i < N.e; i++) {
      wire.getPointAt(((i / N.e) + t * 2.2) % 1, P);
      put(electrons, i, P.x, P.y, P.z, 1);
    }
    [oxygen, ions, hydrogen, electrons].forEach((m) => { m.instanceMatrix.needsUpdate = true; });
  }

  // ---------- 이름표 (화면 위 글자) ----------
  const labels = Array.from(host.querySelectorAll('[data-anchor]')).map((elm) => {
    const [x, y, z] = elm.getAttribute('data-anchor').split(',').map(Number);
    return { elm, v: new THREE.Vector3(x, y, z) };
  });
  const tmp = new THREE.Vector3();
  function placeLabels(w, h) {
    labels.forEach(({ elm, v }) => {
      tmp.copy(v).applyMatrix4(rig.matrixWorld).project(camera);
      elm.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-100%, -50%)`;
    });
  }

  // ---------- 크기, 시점, 반복 ----------
  let w = 0, h = 0, pointerX = 0, pointerY = 0, visible = true, raf = 0;
  function resize() {
    w = host.clientWidth; h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const narrow = w < 760, mid = w < 1180;
    camera.position.set(narrow ? 0 : -1.5, narrow ? 4.2 : 3.6, narrow ? 26 : (mid ? 21 : 18));
    camera.lookAt(narrow ? 0.9 : -3.0, narrow ? 2.4 : 0.4, 0);
    rig.position.x = narrow ? 0 : (mid ? 1.6 : 2.2);
    camera.updateProjectionMatrix();
  }
  function frame(time) {
    rig.rotation.y = -0.55 + Math.sin(time * 0.00015) * 0.35 + pointerX * 0.15;
    rig.rotation.x = 0.05 + pointerY * 0.05;
    update(time);
    renderer.render(scene, camera);
    placeLabels(w, h);
  }
  function loop(time) { frame(time); raf = requestAnimationFrame(loop); }
  function run() {
    cancelAnimationFrame(raf); raf = 0;
    if (reduce.matches || !visible) { frame(2400); return; }
    raf = requestAnimationFrame(loop);
  }

  resize(); run();
  window.addEventListener('resize', () => { resize(); if (!raf) frame(2400); });
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    pointerX = (e.clientX - r.left) / r.width - 0.5; pointerY = (e.clientY - r.top) / r.height - 0.5;
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; run(); }).observe(host);
  }
  if (reduce.addEventListener) reduce.addEventListener('change', run);
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
