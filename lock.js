// The padlock in the hero, built from shapes at run time (no 3D files).
// If WebGL or three.js isn't available, the drawn SVG lock stays in place.
(async () => {
  const stage = document.getElementById('lock'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let T, Env;
  try {
    const probe = document.createElement('canvas');
    if (!probe.getContext('webgl2')) return;
    T = await import('three');
    Env = (await import('three/addons/environments/RoomEnvironment.js')).RoomEnvironment;
  } catch { return; }

  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(32, 1, .1, 60);
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new Env(), .04).texture;

  const light = (c, i, x, y, z) => { const l = new T.PointLight(c, i, 0, 1.6); l.position.set(x, y, z); scene.add(l); return l; };
  light('#ff2a1c', 60, -4.5, 1.5, 2.5);
  light('#ff8a35', 45, 4.5, 3, 3);
  light('#ffd9c0', 14, 0, 3.5, 6);
  const core = light('#ff5a1f', 0, 0, .1, 1.7);

  const steel = new T.MeshStandardMaterial({ color: '#3a2a27', metalness: .95, roughness: .34, envMapIntensity: .55 });
  const plate = new T.MeshStandardMaterial({ color: '#1d1412', metalness: .85, roughness: .5, envMapIntensity: .45 });
  const chrome = new T.MeshStandardMaterial({ color: '#c9b8ae', metalness: 1, roughness: .2, envMapIntensity: .8 });
  const fire = new T.MeshBasicMaterial({ color: '#ff7a33', toneMapped: false });

  const rounded = (w, h, r) => {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  const slab = (w, h, r, d, b, mat) => {
    const g = new T.ExtrudeGeometry(rounded(w, h, r), { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 18 });
    g.translate(0, 0, -d / 2);
    return new T.Mesh(g, mat);
  };

  const lock = new T.Group();
  scene.add(lock);
  lock.add(slab(2.7, 2.3, .42, .72, .1, steel));
  const face = slab(2.25, 1.86, .3, .04, .03, plate);
  face.position.z = .48;
  lock.add(face);

  // turning ring of text around the keyhole
  const paper = document.createElement('canvas');
  paper.width = paper.height = 1024;
  const seal = new T.Mesh(new T.PlaneGeometry(1.78, 1.78), new T.MeshBasicMaterial({ transparent: true, toneMapped: false }));
  const write = () => {
    const c = paper.getContext('2d'), words = 'READ THE SOURCE  •  BREAK YOUR OWN LAB  •  WRITE IT DOWN  •  ';
    c.clearRect(0, 0, 1024, 1024);
    c.translate(512, 512);
    c.font = '700 84px "Saira Extra Condensed", "Arial Narrow", sans-serif';
    c.fillStyle = '#f3d9cb'; c.textAlign = 'center';
    for (let i = 0; i < words.length; i++) { c.save(); c.rotate(i / words.length * Math.PI * 2); c.fillText(words[i], 0, -400); c.restore(); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    const t = new T.CanvasTexture(paper);
    t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace;
    seal.material.map?.dispose(); seal.material.map = t; seal.material.needsUpdate = true;
  };
  write();
  document.fonts?.load('700 84px "Saira Extra Condensed"').then(write, () => {});
  seal.position.z = .57;
  lock.add(seal);

  const collar = new T.Mesh(new T.TorusGeometry(.42, .05, 18, 60), chrome);
  collar.position.z = .56;
  lock.add(collar);
  const hole = new T.Shape();
  hole.absarc(0, .09, .15, -Math.PI * .3, Math.PI * 1.3, false);
  hole.lineTo(-.14, -.25); hole.lineTo(.14, -.25);
  const key = new T.Mesh(new T.ShapeGeometry(hole, 30), fire);
  key.position.z = .575;
  lock.add(key);

  const glowPic = document.createElement('canvas');
  glowPic.width = glowPic.height = 128;
  { const c = glowPic.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,150,80,1)'); g.addColorStop(.3, 'rgba(255,80,30,.45)'); g.addColorStop(1, 'rgba(255,40,20,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
  const glow = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(glowPic), blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
  glow.position.z = .75;
  lock.add(glow);

  // five lamps, one for each solved puzzle
  const lamps = [0, 1, 2, 3, 4].map(i => {
    const m = new T.Mesh(new T.SphereGeometry(.045, 16, 12), new T.MeshBasicMaterial({ color: '#4a2a22', toneMapped: false }));
    m.position.set((i - 2) * .2, -1.06, .5);
    lock.add(m);
    return m;
  });

  // shackle, hinged on its left leg
  const path = new T.CurvePath(), v = (x, y) => new T.Vector3(x, y, 0);
  path.add(new T.LineCurve3(v(0, -1), v(0, .75)));
  path.add(new T.CubicBezierCurve3(v(0, .75), v(0, 1.85), v(1.6, 1.85), v(1.6, .75)));
  path.add(new T.LineCurve3(v(1.6, .75), v(1.6, -.35)));
  const shackle = new T.Mesh(new T.TubeGeometry(path, 120, .19, 28), chrome);
  const tip = new T.Mesh(new T.SphereGeometry(.19, 24, 16), chrome);
  tip.position.set(1.6, -.35, 0);
  const hinge = new T.Group();
  hinge.add(shackle, tip);
  hinge.position.set(-.8, 1, 0);
  lock.add(hinge);
  for (const x of [-.8, .8]) {
    const c = new T.Mesh(new T.TorusGeometry(.235, .045, 14, 40), steel);
    c.rotation.x = Math.PI / 2; c.position.set(x, 1.25, 0);
    lock.add(c);
  }

  // a snapped chain drifting behind it
  const linkShape = new T.CurvePath();
  linkShape.add(new T.LineCurve3(v(-.11, -.16), v(-.11, .16)));
  linkShape.add(new T.CubicBezierCurve3(v(-.11, .16), v(-.11, .31), v(.11, .31), v(.11, .16)));
  linkShape.add(new T.LineCurve3(v(.11, .16), v(.11, -.16)));
  linkShape.add(new T.CubicBezierCurve3(v(.11, -.16), v(.11, -.31), v(-.11, -.31), v(-.11, -.16)));
  const linkGeo = new T.TubeGeometry(linkShape, 48, .047, 10, true), links = [];
  [[-2.5, 1.7, -1.2], [-2.15, 1.25, -1], [-1.9, .75, -.9], [-2.4, -.6, .2], [-1.7, -1.75, .5], [2.3, 1.75, -1.1], [2.05, 1.25, -.8], [2.45, .1, -.5], [2.1, -1.1, .4], [1.3, -1.85, -.3]].forEach(([x, y, z], i) => {
    const m = new T.Mesh(linkGeo, chrome);
    m.position.set(x, y, z);
    m.rotation.set(i * 1.3, i * .9, i * 2.1);
    lock.parent.add(m);
    links.push({ m, y, s: .5 + i % 3 * .25 });
  });

  stage.append(renderer.domElement);
  stage.classList.add('ready');

  let open = still ? 1 : 0, want = 1, speed = 0, flare = 0, mx = 0, my = 0, solved = 0, seen = true, last = 0, frame = 0;
  const start = performance.now() + 700;
  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, .5, Math.max(10.4, 9.6 / camera.aspect));
    camera.updateProjectionMatrix();
    if (still) draw(performance.now());
  };
  function draw(now) {
    const dt = Math.min((now - last) / 1000, .05), t = still ? 2 : now / 1000;
    last = now;
    if (!still && now > start) { speed += ((want - open) * 130 - speed * 11) * dt; open += speed * dt; }
    if (still) open = want;
    hinge.position.y = 1 + open * .72;
    hinge.rotation.y = -Math.max(0, open) * .62;
    flare *= Math.pow(.12, dt);
    const heat = .35 + Math.max(0, open) * .65 + flare;
    core.intensity = heat * 9 * (1 + (still ? 0 : Math.sin(t * 7) * .04 + Math.sin(t * 17) * .03));
    glow.scale.setScalar(.9 + heat * 1.1);
    glow.material.opacity = Math.min(1, heat * .6);
    lock.rotation.y = -.34 + mx * .4 + Math.sin(t * .5) * .06;
    lock.rotation.x = .1 + my * .22 + Math.sin(t * .7) * .025;
    lock.position.y = -.5 + Math.sin(t * .9) * .05;
    seal.rotation.z = -t * .16;
    links.forEach(({ m, y, s }) => { m.position.y = y - .3 + Math.sin(t * s + y) * .1; if (!still) { m.rotation.x += dt * .16 * s; m.rotation.y += dt * .22 * s; } });
    renderer.render(scene, camera);
  }
  const loop = now => { frame = 0; draw(now); if (seen && !document.hidden) frame = requestAnimationFrame(loop); };
  const wake = () => { if (still) draw(0); else if (!frame && seen && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop); } };

  new ResizeObserver(size).observe(stage);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(stage);
  document.addEventListener('visibilitychange', wake);
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => {
    if (still) return;
    mx += (e.clientX / innerWidth - .5 - mx) * .12;
    my += (e.clientY / innerHeight - .5 - my) * .12;
  }, { passive: true });
  const relight = n => { solved = n; lamps.forEach((l, i) => l.material.color.set(i < solved ? '#ff8a45' : '#4a2a22')); wake(); };
  document.getElementById('snap').addEventListener('click', () => { want = want ? 0 : 1; flare = want ? 1.6 : .3; document.dispatchEvent(new CustomEvent('kit:snap', { detail: want })); wake(); });
  document.addEventListener('kit:solved', e => { relight(e.detail); flare = 2; });
  relight(+document.body.dataset.solved || 0);
  size();
  wake();
})();
