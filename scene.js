import * as THREE from "./vendor/three.module.min.js";

/* 3D chess world background: glass king vs black king, pawns, glossy board,
   silver web threads, red horizon, embers. Reacts to touch / mouse / tilt. */
export function startScene(canvas, opts = {}) {
  const calm = !!opts.calm; // calmer version for inner pages
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = Math.min(innerWidth, innerHeight) < 700;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.6 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070202);
  scene.fog = new THREE.FogExp2(0x1a0505, 0.055);

  /* ---- environment: dark sky with a burning red horizon (for reflections) ---- */
  function skyTexture() {
    const c = document.createElement("canvas"); c.width = 16; c.height = 512;
    const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#050101"); gr.addColorStop(0.38, "#1d0606"); gr.addColorStop(0.48, "#8a1a0c");
    gr.addColorStop(0.5, "#ff5a2a"); gr.addColorStop(0.53, "#6a1208"); gr.addColorStop(1, "#020000");
    g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const envScene = new THREE.Scene();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide }));
  envScene.add(sky);
  const softbox = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), new THREE.MeshBasicMaterial({ color: 0xffe2c0 }));
  softbox.position.set(-8, 18, 10); softbox.lookAt(0, 0, 0); envScene.add(softbox);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene, 0.02).texture;

  /* visible horizon glow behind everything */
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 256;
    const g = c.getContext("2d"), gr = g.createRadialGradient(256, 200, 10, 256, 200, 260);
    gr.addColorStop(0, "rgba(255,90,40,.95)"); gr.addColorStop(.25, "rgba(190,30,15,.55)"); gr.addColorStop(.6, "rgba(80,8,5,.25)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(60, 22), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  glow.position.set(0, 2.5, -24); scene.add(glow);

  /* ---- lights ---- */
  scene.add(new THREE.HemisphereLight(0x5a2a2a, 0x050000, 0.35));
  const key = new THREE.DirectionalLight(0xffd9b0, 1.6);
  key.position.set(-5, 9, 6); key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
  key.shadow.bias = -0.0004; scene.add(key);
  const rim = new THREE.PointLight(0xff3a1a, 40, 30, 1.6); rim.position.set(0, 2.2, -9); scene.add(rim);
  const flash = new THREE.PointLight(0xff2a10, 0, 25, 1.4); flash.position.set(3, 6, -4); scene.add(flash);
  const kingSpot = new THREE.SpotLight(0xbfd6ff, 30, 16, 0.35, 0.6, 1.2);
  kingSpot.position.set(1.5, 8, 3); scene.add(kingSpot);
  const glassFill = new THREE.PointLight(0xcfe0ff, 14, 6, 1.5); scene.add(glassFill);

  /* ---- board ---- */
  const N = 12, S = 1.15;
  const boardTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 1024;
    const g = c.getContext("2d"), q = 1024 / N;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      g.fillStyle = (i + j) % 2 ? "#0b0808" : "#3a3330"; g.fillRect(i * q, j * q, q, q);
      // marble veins
      g.strokeStyle = (i + j) % 2 ? "rgba(120,100,95,.08)" : "rgba(255,240,230,.10)"; g.lineWidth = 1.2;
      for (let k = 0; k < 3; k++) { g.beginPath(); let x = i * q + Math.random() * q, y = j * q; g.moveTo(x, y);
        for (let s = 0; s < 6; s++) { x += (Math.random() - .5) * q * .4; y += q / 6; g.lineTo(x, y); } g.stroke(); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  const board = new THREE.Mesh(new THREE.PlaneGeometry(N * S, N * S),
    new THREE.MeshPhysicalMaterial({ map: boardTex, roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.3 }));
  board.rotation.x = -Math.PI / 2; board.receiveShadow = true; scene.add(board);
  const at = (c, r) => new THREE.Vector3((c - N / 2 + 0.5) * S, 0, (r - N / 2 + 0.5) * S);

  /* ---- pieces (lathe profiles) ---- */
  const P = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  const base = [[0, 0], [.42, 0], [.44, .04], [.44, .1], [.38, .14], [.36, .2], [.3, .24]];
  const G = {
    pawn: P([...base, [.2, .3], [.16, .55], [.13, .8], [.22, .84], [.22, .88], [.12, .92], [.2, 1.02], [.22, 1.12], [.18, 1.24], [.1, 1.3], [0, 1.32]]),
    rook: P([...base, [.26, .34], [.22, .9], [.3, .96], [.3, 1.0], [.32, 1.04], [.32, 1.28], [.24, 1.28], [.24, 1.18], [0, 1.18]]),
    bishop: P([...base, [.2, .34], [.14, .9], [.24, .96], [.24, 1.0], [.13, 1.04], [.2, 1.2], [.22, 1.36], [.16, 1.52], [.08, 1.6], [.06, 1.64], [.08, 1.68], [0, 1.72]]),
    queen: P([...base, [.24, .34], [.15, .96], [.28, 1.02], [.28, 1.07], [.16, 1.12], [.2, 1.36], [.32, 1.6], [.27, 1.64], [.16, 1.6], [.1, 1.66], [0, 1.68]]),
    king: P([...base, [.25, .34], [.16, 1.0], [.3, 1.06], [.3, 1.11], [.17, 1.16], [.22, 1.44], [.3, 1.62], [.26, 1.68], [.1, 1.72], [0, 1.73]]),
  };
  function crown(type) {
    const g = new THREE.Group();
    if (type === "king") {
      const b = new THREE.BoxGeometry(.09, .34, .09), h = new THREE.BoxGeometry(.26, .09, .09);
      const m1 = new THREE.Mesh(b), m2 = new THREE.Mesh(h); m1.position.y = 1.88; m2.position.y = 1.92; g.add(m1, m2);
    } else if (type === "queen") {
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, s = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8)); s.position.set(Math.cos(a) * .29, 1.66, Math.sin(a) * .29); g.add(s); }
      const top = new THREE.Mesh(new THREE.SphereGeometry(.08, 16, 12)); top.position.y = 1.74; g.add(top);
    } else if (type === "rook") {
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, s = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .1)); s.position.set(Math.cos(a) * .26, 1.33, Math.sin(a) * .26); s.rotation.y = -a; g.add(s); }
    }
    return g;
  }
  const blackMat = new THREE.MeshPhysicalMaterial({ color: 0x0c0a0a, roughness: 0.18, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.6 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xf2f6ff, roughness: 0.04, metalness: 0, transmission: 1, thickness: 0.35, ior: 1.45,
    attenuationColor: new THREE.Color(0xe6eeff), attenuationDistance: 6, envMapIntensity: 3, clearcoat: 1, specularIntensity: 1,
    emissive: new THREE.Color(0x3a4c70), emissiveIntensity: 0.18, transparent: true, opacity: 0.9 });
  function piece(type, mat, scale = 1) {
    const grp = new THREE.Group();
    const m = new THREE.Mesh(G[type], mat); m.castShadow = true; m.receiveShadow = true; grp.add(m);
    crown(type).children.slice().forEach(c => { c.material = mat; c.castShadow = true; grp.add(c); });
    grp.scale.setScalar(scale); scene.add(grp); return grp;
  }

  const pieces = [];
  function place(type, mat, c, r, scale = 1, float = 0) {
    const p = piece(type, mat, scale); p.position.copy(at(c, r));
    p.userData = { home: p.position.clone(), float, ph: Math.random() * 6.28, spin: (Math.random() - .5) * .25 };
    pieces.push(p); return p;
  }
  const bKing = place("king", blackMat, 5.5, 4.2, 1.55, .06);
  const gKing = place("king", glassMat, 6.6, 6.6, 1.25, .12);
  glassFill.position.copy(gKing.position).add(new THREE.Vector3(.8, 2.6, 1.6)); kingSpot.target = gKing;
  place("queen", blackMat, 3.6, 3.4, 1.2, .05);
  place("rook", blackMat, 9.0, 3.0, 1.1, .04);
  place("bishop", blackMat, 2.2, 5.6, 1.1, .05);
  place("bishop", blackMat, 8.4, 5.0, 1.1, .05);
  [[3.2, 7.2], [4.6, 7.6], [8.2, 7.4], [9.6, 6.4], [1.8, 7.8], [7.4, 2.4], [4.2, 2.2]].forEach(([c, r]) => place("pawn", blackMat, c, r, 1, .04));
  place("pawn", glassMat, 5.4, 8.6, 1, .1);
  // fallen pawn
  const fallen = piece("pawn", blackMat, 1.15); fallen.rotation.z = Math.PI / 2 - 0.05; fallen.rotation.y = 0.5;
  fallen.position.copy(at(7.9, 8.9)).add(new THREE.Vector3(0, .44 * 1.15, 0));

  /* ---- web threads: black king → other pieces (sagging silk) ---- */
  const webMat = new THREE.LineBasicMaterial({ color: 0xdfe6f0, transparent: true, opacity: .32, depthWrite: false });
  const webLines = [];
  function thread(a, b, sag) {
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * sag; pts.push(p); }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), webMat); scene.add(l); webLines.push(l);
  }
  const kTop = bKing.position.clone().add(new THREE.Vector3(0, 2.35, 0));
  pieces.slice(2).forEach((p, i) => {
    const top = p.position.clone().add(new THREE.Vector3(0, 1.1 * p.scale.y, 0));
    thread(kTop, top, .35 + (i % 3) * .15);
    if (i % 2 === 0) thread(bKing.position.clone().add(new THREE.Vector3(0, 1.4, 0)), top.clone().add(new THREE.Vector3(0, -.4, 0)), .2);
  });
  // radial web hanging in the dark sky
  const web = new THREE.Group(), R = 7, spokes = 14, rings = 9, wp = [];
  for (let s = 0; s < spokes; s++) { const a = s / spokes * Math.PI * 2; wp.push(0, 0, 0, Math.cos(a) * R, Math.sin(a) * R, 0); }
  for (let r = 1; r <= rings; r++) {
    const rr = R * r / rings;
    for (let s = 0; s < spokes; s++) {
      const a1 = s / spokes * Math.PI * 2, a2 = (s + 1) / spokes * Math.PI * 2, k = .9 + Math.sin(s * 3 + r) * .05;
      wp.push(Math.cos(a1) * rr * k, Math.sin(a1) * rr * k, 0, Math.cos(a2) * rr * k, Math.sin(a2) * rr * k, 0);
    }
  }
  const wg = new THREE.BufferGeometry(); wg.setAttribute("position", new THREE.Float32BufferAttribute(wp, 3));
  web.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0xc8d0de, transparent: true, opacity: .13, depthWrite: false, fog: false })));
  web.position.set(6, 9, -14); web.rotation.set(-.2, -.4, .3); scene.add(web);

  /* ---- embers / dust ---- */
  const EM = small ? 260 : 420, ep = new Float32Array(EM * 3), ev = new Float32Array(EM);
  for (let i = 0; i < EM; i++) { ep[i * 3] = (Math.random() - .5) * 22; ep[i * 3 + 1] = Math.random() * 9; ep[i * 3 + 2] = (Math.random() - .5) * 20 - 3; ev[i] = .1 + Math.random() * .4; }
  const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.BufferAttribute(ep, 3));
  const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,200,150,1)"); gr.addColorStop(.3, "rgba(255,90,40,.7)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const embers = new THREE.Points(eg, new THREE.PointsMaterial({ size: .09, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(embers);

  /* ---- camera & interaction ---- */
  const cam = new THREE.PerspectiveCamera(42, 1, .1, 120);
  const target = new THREE.Vector3(0.4, 1.1, 0.2);
  let px = 0, py = 0, tx = 0, ty = 0, pulse = 0;
  function onMove(x, y) { tx = (x / innerWidth - .5) * 2; ty = (y / innerHeight - .5) * 2; }
  addEventListener("pointermove", e => onMove(e.clientX, e.clientY), { passive: true });
  addEventListener("pointerdown", e => { onMove(e.clientX, e.clientY); pulse = 1; }, { passive: true });
  addEventListener("deviceorientation", e => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 40)); }, { passive: true });

  function resize() {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h;
    cam.fov = w / h < .8 ? 58 : 42; cam.updateProjectionMatrix();
  }
  addEventListener("resize", resize); resize();

  const clock = new THREE.Clock(); let nextFlash = 3 + Math.random() * 5, running = true;
  document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running) { clock.getDelta(); loop(); } });
  function loop() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, sp = reduce ? 0 : 1;
    px += (tx - px) * .04; py += (ty - py) * .04; pulse *= .94;
    const a = t * .05 * sp * (calm ? .6 : 1) + px * .35, rad = 10.5 - pulse * .6;
    cam.position.set(Math.sin(a) * rad * .55 + 1, 4.2 + py * -.9 + Math.sin(t * .2) * .2 * sp, Math.cos(a) * rad);
    cam.lookAt(target);
    pieces.forEach(p => { const u = p.userData; p.position.y = u.home.y + (Math.sin(t * .8 + u.ph) * .5 + .5) * u.float * 2 * sp + pulse * u.float * 3;
      p.rotation.y += u.spin * dt * sp; });
    gKing.rotation.y += dt * .25 * sp;
    web.rotation.z += dt * .01 * sp;
    const pos = eg.attributes.position.array;
    for (let i = 0; i < EM; i++) { pos[i * 3 + 1] += ev[i] * dt * sp; pos[i * 3] += Math.sin(t + i) * .002 * sp; if (pos[i * 3 + 1] > 9) pos[i * 3 + 1] = 0; }
    eg.attributes.position.needsUpdate = true;
    // red lightning flashes
    nextFlash -= dt;
    if (nextFlash < 0 && !reduce) { flash.intensity = 260; nextFlash = 5 + Math.random() * 8; }
    flash.intensity *= .86; flash.intensity += pulse * 6;
    rim.intensity = 40 + Math.sin(t * 1.3) * 6;
    renderer.render(scene, cam);
    requestAnimationFrame(loop);
  }
  loop();
  return { pulse: () => { pulse = 1; } };
}
