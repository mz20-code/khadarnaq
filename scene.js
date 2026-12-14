import * as THREE from "./vendor/three.module.min.js";
import { Reflector } from "./vendor/Reflector.js";

/* Interactive 3D chess world: mirror-polished board with real reflections,
   lathe-turned pieces with an extruded knight, glass king, silk threads, embers.
   Home: drag to orbit, tap a piece to make it leap. Tilt the phone to look around. */
export function startScene(canvas, opts = {}) {
  const calm = !!opts.calm, home = !!opts.home;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = Math.min(innerWidth, innerHeight) < 700;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070202);
  scene.fog = new THREE.FogExp2(0x1c0504, 0.05);

  function skyTexture() {
    const c = document.createElement("canvas"); c.width = 16; c.height = 512;
    const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#050101"); gr.addColorStop(0.36, "#240707"); gr.addColorStop(0.47, "#9a1c0d");
    gr.addColorStop(0.5, "#ff6030"); gr.addColorStop(0.53, "#6a1208"); gr.addColorStop(1, "#020000");
    g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide })));
  const sbA = new THREE.Mesh(new THREE.PlaneGeometry(16, 5), new THREE.MeshBasicMaterial({ color: 0xffe6c8 }));
  sbA.position.set(-8, 18, 10); sbA.lookAt(0, 0, 0); envScene.add(sbA);
  const sbB = new THREE.Mesh(new THREE.PlaneGeometry(10, 3), new THREE.MeshBasicMaterial({ color: 0xff6a3a }));
  sbB.position.set(12, 6, -10); sbB.lookAt(0, 0, 0); envScene.add(sbB);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene, 0.02).texture;

  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 256;
    const g = c.getContext("2d"), gr = g.createRadialGradient(256, 200, 10, 256, 200, 260);
    gr.addColorStop(0, "rgba(255,100,50,1)"); gr.addColorStop(.25, "rgba(200,34,16,.6)"); gr.addColorStop(.6, "rgba(90,8,5,.25)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(70, 24), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  glow.position.set(0, 3, -24); scene.add(glow);

  scene.add(new THREE.HemisphereLight(0x6a3030, 0x050000, 0.45));
  const key = new THREE.DirectionalLight(0xffdcb8, 1.9);
  key.position.set(-5, 9, 6); key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
  key.shadow.bias = -0.0004; scene.add(key);
  const rim = new THREE.PointLight(0xff3a1a, 55, 32, 1.5); rim.position.set(0, 2.4, -9); scene.add(rim);
  const flash = new THREE.PointLight(0xff2a10, 0, 25, 1.4); flash.position.set(3, 6, -4); scene.add(flash);
  const kingSpot = new THREE.SpotLight(0xcfe0ff, 36, 18, 0.35, 0.6, 1.2); kingSpot.position.set(1.5, 8, 3); scene.add(kingSpot);
  const glassFill = new THREE.PointLight(0xcfe0ff, 16, 7, 1.5); scene.add(glassFill);

  /* board: real mirror under translucent marble squares */
  const N = 12, S = 1.15;
  const mirror = new Reflector(new THREE.PlaneGeometry(N * S, N * S), {
    textureWidth: Math.round(innerWidth * dpr * 0.55), textureHeight: Math.round(innerHeight * dpr * 0.55),
    color: 0x8a8480, clipBias: 0.003,
  });
  mirror.rotation.x = -Math.PI / 2; mirror.position.y = -0.003; scene.add(mirror);
  const boardTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 1024;
    const g = c.getContext("2d"), q = 1024 / N;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const dark = (i + j) % 2;
      g.fillStyle = dark ? "rgba(6,3,3,.80)" : "rgba(70,60,56,.58)"; g.fillRect(i * q, j * q, q, q);
      g.strokeStyle = dark ? "rgba(150,120,110,.10)" : "rgba(255,240,230,.16)"; g.lineWidth = 1.2;
      for (let k = 0; k < 4; k++) { g.beginPath(); let x = i * q + Math.random() * q, y = j * q; g.moveTo(x, y);
        for (let s = 0; s < 7; s++) { x += (Math.random() - .5) * q * .45; y += q / 7; g.lineTo(x, y); } g.stroke(); }
      g.strokeStyle = "rgba(231,194,122,.10)"; g.lineWidth = 2; g.strokeRect(i * q + 1, j * q + 1, q - 2, q - 2);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  const board = new THREE.Mesh(new THREE.PlaneGeometry(N * S, N * S),
    new THREE.MeshPhysicalMaterial({ map: boardTex, transparent: true, roughness: 0.1, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 }));
  board.rotation.x = -Math.PI / 2; board.receiveShadow = true; scene.add(board);
  const at = (c, r) => new THREE.Vector3((c - N / 2 + 0.5) * S, 0, (r - N / 2 + 0.5) * S);

  /* pieces */
  const V = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));
  const smooth = (pts, n = 90) => new THREE.SplineCurve(V(pts)).getPoints(n);
  const baseP = V([[0, 0], [.46, 0], [.48, .03], [.48, .09], [.42, .13], [.42, .17], [.34, .2], [.3, .26]]);
  const stem = (pts) => [...baseP, ...smooth(pts)];
  const Lt = (pts) => new THREE.LatheGeometry(pts, 64);
  const G = {
    pawn: Lt(stem([[.3, .26], [.2, .32], [.15, .55], [.13, .78], [.2, .84], [.2, .9], [.12, .94], [.19, 1.04], [.21, 1.14], [.16, 1.25], [.08, 1.3], [0, 1.31]])),
    rook: Lt([...baseP, ...smooth([[.3, .26], [.24, .4], [.2, .9], [.3, .98], [.31, 1.02], [.33, 1.06], [.33, 1.28]]), new THREE.Vector2(.24, 1.28), new THREE.Vector2(.24, 1.16), new THREE.Vector2(0, 1.16)]),
    bishop: Lt(stem([[.3, .26], [.22, .34], [.15, .9], [.25, .97], [.25, 1.02], [.13, 1.06], [.2, 1.2], [.23, 1.38], [.17, 1.54], [.09, 1.62], [.05, 1.66], [.07, 1.7], [0, 1.73]])),
    queen: Lt(stem([[.3, .26], [.24, .34], [.15, .96], [.29, 1.03], [.29, 1.08], [.16, 1.13], [.2, 1.38], [.33, 1.62], [.28, 1.66], [.16, 1.62], [.1, 1.68], [0, 1.7]])),
    king: Lt(stem([[.3, .26], [.25, .34], [.16, 1.0], [.3, 1.07], [.3, 1.12], [.17, 1.17], [.22, 1.46], [.31, 1.64], [.27, 1.7], [.1, 1.74], [0, 1.75]])),
  };
  const knightShape = new THREE.Shape(new THREE.SplineCurve(V([[.3, .3], [.32, .75], [.27, 1.12], [.16, 1.42], [.05, 1.55], [-.04, 1.4], [-.16, 1.34], [-.4, 1.0], [-.44, .88], [-.3, .8], [-.14, .92], [-.05, .88], [-.24, .6], [-.3, .3]])).getPoints(60));
  const knightG = new THREE.ExtrudeGeometry(knightShape, { depth: .26, bevelEnabled: true, bevelThickness: .08, bevelSize: .07, bevelSegments: 6, curveSegments: 30 });
  knightG.translate(0, 0, -.13);
  const knightBase = Lt([...baseP, new THREE.Vector2(.32, .34), new THREE.Vector2(0, .36)]);

  const woodTex = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 512; const g = c.getContext("2d");
    g.fillStyle = "#1a0f0a"; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 260; i++) { const x = Math.random() * 256, w = .5 + Math.random() * 2; g.fillStyle = "rgba(" + (60 + Math.random() * 50 | 0) + "," + (30 + Math.random() * 25 | 0) + ",18," + (.1 + Math.random() * .25) + ")"; g.fillRect(x, 0, w, 512); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })();
  const blackMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: woodTex, roughness: 0.22, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xf2f6ff, roughness: 0.03, metalness: 0, transmission: 1, thickness: 0.4, ior: 1.45,
    attenuationColor: new THREE.Color(0xe6eeff), attenuationDistance: 6, envMapIntensity: 3.2, clearcoat: 1,
    emissive: new THREE.Color(0x3a4c70), emissiveIntensity: 0.18, transparent: true, opacity: 0.9 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: 1, roughness: 0.22, envMapIntensity: 1.6 });

  function crown(type, mat) {
    const g = new THREE.Group();
    const add = (geo, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; g.add(m); };
    if (type === "king") { add(new THREE.BoxGeometry(.1, .38, .1), 0, 1.98, 0); add(new THREE.BoxGeometry(.3, .1, .1), 0, 2.02, 0); }
    else if (type === "queen") { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; add(new THREE.SphereGeometry(.055, 14, 10), Math.cos(a) * .3, 1.68, Math.sin(a) * .3); } add(new THREE.SphereGeometry(.09, 18, 14), 0, 1.78, 0); }
    else if (type === "rook") { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(new THREE.BoxGeometry(.13, .14, .1), Math.cos(a) * .27, 1.35, Math.sin(a) * .27, -a + Math.PI / 2); } }
    else if (type === "bishop") { add(new THREE.SphereGeometry(.05, 12, 10), 0, 1.78, 0); }
    return g;
  }
  function piece(type, mat, scale = 1) {
    const grp = new THREE.Group();
    if (type === "knight") {
      const b = new THREE.Mesh(knightBase, mat); b.castShadow = b.receiveShadow = true; grp.add(b);
      const h = new THREE.Mesh(knightG, mat); h.castShadow = true; h.position.y = .1; grp.add(h);
    } else {
      const m = new THREE.Mesh(G[type], mat); m.castShadow = m.receiveShadow = true; grp.add(m);
      grp.add(crown(type, mat));
      if (type === "king" && mat === blackMat) { const ring = new THREE.Mesh(new THREE.TorusGeometry(.2, .018, 12, 40), goldMat); ring.rotation.x = Math.PI / 2; ring.position.y = 1.1; grp.add(ring); }
    }
    const felt = new THREE.Mesh(new THREE.CylinderGeometry(.47, .47, .025, 48), new THREE.MeshStandardMaterial({ color: 0x0c2a1a, roughness: 1 })); felt.position.y = .012; grp.add(felt);
    if (type !== "pawn" && mat === blackMat) { [0.2, 0.3].forEach(y => { const r = new THREE.Mesh(new THREE.TorusGeometry(.33 - y * .08, .014, 10, 48), goldMat); r.rotation.x = Math.PI / 2; r.position.y = y + .05; grp.add(r); }); }
    grp.scale.setScalar(scale); scene.add(grp); return grp;
  }
  const pieces = [];
  function place(type, mat, c, r, scale = 1, float = 0, ry = 0) {
    const p = piece(type, mat, scale); p.position.copy(at(c, r)); p.rotation.y = ry;
    p.userData = { home: p.position.clone(), float, ph: Math.random() * 6.28, spin: (Math.random() - .5) * .2, vy: 0, extra: 0, spinKick: 0 };
    pieces.push(p); return p;
  }
  const bKing = place("king", blackMat, 5.5, 4.2, 1.55, .05);
  const gKing = place("king", glassMat, 6.6, 6.6, 1.25, .1);
  place("queen", blackMat, 3.6, 3.4, 1.2, .04);
  place("rook", blackMat, 9.0, 3.0, 1.1, .03);
  place("bishop", blackMat, 2.2, 5.6, 1.1, .04);
  place("bishop", blackMat, 8.4, 5.0, 1.1, .04);
  place("knight", blackMat, 7.4, 2.4, 1.15, .04, -0.6);
  place("knight", blackMat, 4.0, 7.6, 1.15, .04, 0.8);
  place("knight", glassMat, 8.8, 7.8, 1.1, .08, -2.4);
  [[3.2, 6.4], [4.6, 2.2], [9.6, 6.4], [1.8, 7.8], [6.0, 2.0], [8.0, 4.2]].forEach(([c, r]) => place("pawn", blackMat, c, r, 1, .04));
  place("pawn", glassMat, 5.4, 8.6, 1, .1);
  const fallen = piece("pawn", blackMat, 1.15); fallen.rotation.z = Math.PI / 2 - 0.05; fallen.rotation.y = 0.5;
  fallen.position.copy(at(7.9, 8.9)).add(new THREE.Vector3(0, .44 * 1.15, 0));
  glassFill.position.copy(gKing.position).add(new THREE.Vector3(.8, 2.6, 1.6)); kingSpot.target = gKing;

  /* silk threads from the black king */
  const webMat = new THREE.LineBasicMaterial({ color: 0xe8eef8, transparent: true, opacity: .4, depthWrite: false });
  const kTop = bKing.position.clone().add(new THREE.Vector3(0, 2.7, 0));
  const threads = [];
  pieces.slice(2).forEach((p, i) => {
    const n = 26, geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((n + 1) * 3), 3));
    const l = new THREE.Line(geo, webMat); l.frustumCulled = false; scene.add(l); threads.push({ l, p, sag: .35 + (i % 3) * .15, n });
  });
  function updThreads(t) {
    threads.forEach(m => { const pos = m.l.geometry.attributes.position, b = m.p.position.clone().add(new THREE.Vector3(0, 1.3 * m.p.scale.y, 0));
      for (let i = 0; i <= m.n; i++) { const u = i / m.n;
        pos.setXYZ(i, kTop.x + (b.x - kTop.x) * u, kTop.y + (b.y - kTop.y) * u - Math.sin(u * Math.PI) * m.sag * (1 + .08 * Math.sin(t * 1.4 + i * .3)), kTop.z + (b.z - kTop.z) * u); }
      pos.needsUpdate = true; });
  }
  const web = new THREE.Group(), R = 8, spokes = 16, rings = 11, wp = [];
  for (let s = 0; s < spokes; s++) { const a = s / spokes * Math.PI * 2; wp.push(0, 0, 0, Math.cos(a) * R, Math.sin(a) * R, 0); }
  for (let r = 1; r <= rings; r++) { const rr = R * r / rings;
    for (let s = 0; s < spokes; s++) { const a1 = s / spokes * Math.PI * 2, a2 = (s + 1) / spokes * Math.PI * 2, k = .92 + Math.sin(s * 3 + r) * .05;
      wp.push(Math.cos(a1) * rr * k, Math.sin(a1) * rr * k, 0, Math.cos(a2) * rr * k, Math.sin(a2) * rr * k, 0); } }
  const wg = new THREE.BufferGeometry(); wg.setAttribute("position", new THREE.Float32BufferAttribute(wp, 3));
  web.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0xc8d0de, transparent: true, opacity: .2, depthWrite: false, fog: false })));
  web.position.set(5, 8, -15); web.rotation.set(-.2, -.4, .3); scene.add(web);

  /* embers */
  const EM = small ? 260 : 420, ep = new Float32Array(EM * 3), ev = new Float32Array(EM);
  for (let i = 0; i < EM; i++) { ep[i * 3] = (Math.random() - .5) * 22; ep[i * 3 + 1] = Math.random() * 9; ep[i * 3 + 2] = (Math.random() - .5) * 20 - 3; ev[i] = .1 + Math.random() * .4; }
  const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.BufferAttribute(ep, 3));
  const dotC = document.createElement("canvas"); dotC.width = dotC.height = 64;
  { const g = dotC.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,200,150,1)"); gr.addColorStop(.3, "rgba(255,90,40,.7)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  scene.add(new THREE.Points(eg, new THREE.PointsMaterial({ size: .1, map: new THREE.CanvasTexture(dotC), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));

  /* camera: drag to orbit, tap a piece to leap */
  const cam = new THREE.PerspectiveCamera(42, 1, .1, 120);
  const target = new THREE.Vector3(0.6, 1.2, 0.4);
  let yaw = 0, pitch = 0, vyaw = 0, tx = 0, ty = 0, px = 0, py = 0, pulse = 0, dragging = false, moved = 0, lx = 0, ly = 0;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function hit(e) {
    const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, cam); const hs = ray.intersectObjects(pieces, true);
    if (!hs.length) return null; let o = hs[0].object; while (o.parent && !pieces.includes(o)) o = o.parent; return pieces.includes(o) ? o : null;
  }
  if (home) {
    canvas.style.touchAction = "none";
    canvas.addEventListener("pointerdown", e => { dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
    canvas.addEventListener("pointermove", e => {
      if (dragging) { const dx = e.clientX - lx, dy = e.clientY - ly; moved += Math.abs(dx) + Math.abs(dy); lx = e.clientX; ly = e.clientY; yaw -= dx * .006; vyaw = -dx * .0004; pitch = Math.max(-.5, Math.min(.35, pitch + dy * .003)); }
      else { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; }
    });
    canvas.addEventListener("pointerup", e => {
      if (dragging && moved < 10) { const p = hit(e); if (p) { const u = p.userData; u.vy = 5.2; u.spinKick = (Math.random() > .5 ? 1 : -1) * 9; flash.intensity = 160; try { navigator.vibrate && navigator.vibrate(12); } catch (_) {} } pulse = 1; }
      dragging = false;
    });
    canvas.addEventListener("pointercancel", () => dragging = false);
  } else {
    addEventListener("pointermove", e => { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
  }
  addEventListener("deviceorientation", e => { if (e.gamma == null || dragging) return; tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 40)); }, { passive: true });

  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < .8 ? 58 : 42; cam.updateProjectionMatrix(); }
  addEventListener("resize", resize); resize();

  const clock = new THREE.Clock(); let nextFlash = 3 + Math.random() * 5, running = true;
  document.addEventListener("visibilitychange", () => { running = !document.hidden; if (running) { clock.getDelta(); loop(); } });
  function loop() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, sp = reduce ? 0 : 1;
    px += (tx - px) * .04; py += (ty - py) * .04; pulse *= .94;
    if (!dragging) { yaw += vyaw; vyaw *= .95; yaw += dt * .05 * sp * (calm ? .5 : 1); }
    const a = yaw + px * .3, rad = 10.4 - pulse * .5;
    cam.position.set(Math.sin(a) * rad * .62 + 1, 4.0 - pitch * 5 - py * .7 + Math.sin(t * .2) * .15 * sp, Math.cos(a) * rad);
    cam.lookAt(target);
    pieces.forEach(p => { const u = p.userData;
      u.vy -= 14 * dt; u.extra = Math.max(0, u.extra + u.vy * dt); if (u.extra === 0 && u.vy < 0) u.vy = 0;
      p.position.y = u.home.y + (Math.sin(t * .8 + u.ph) * .5 + .5) * u.float * 2 * sp + u.extra + pulse * u.float * 3;
      u.spinKick *= .94; p.rotation.y += (u.spin * sp + u.spinKick) * dt; });
    gKing.rotation.y += dt * .25 * sp; web.rotation.z += dt * .01 * sp;
    updThreads(t);
    const pos = eg.attributes.position.array;
    for (let i = 0; i < EM; i++) { pos[i * 3 + 1] += ev[i] * dt * sp; pos[i * 3] += Math.sin(t + i) * .002 * sp; if (pos[i * 3 + 1] > 9) pos[i * 3 + 1] = 0; }
    eg.attributes.position.needsUpdate = true;
    nextFlash -= dt; if (nextFlash < 0 && !reduce) { flash.intensity = 260; nextFlash = 5 + Math.random() * 8; }
    flash.intensity *= .88; rim.intensity = 55 + Math.sin(t * 1.3) * 7;
    renderer.render(scene, cam);
    requestAnimationFrame(loop);
  }
  loop();
  return { pulse: () => { pulse = 1; flash.intensity = 120; } };
}
