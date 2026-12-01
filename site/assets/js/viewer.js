// Viewer 3D generik: memuat GLB, orbit/zoom, klik komponen, highlight, animasi.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const SELECT_COLOR = new THREE.Color(0x2f7dff);
const HOVER_COLOR = new THREE.Color(0x5fa8ff);
const QUIZ_COLOR = new THREE.Color(0xff8a00);

export class MachineViewer {
  constructor(container, { componentKeys = [], onSelect, onHover, onProgress } = {}) {
    this.container = container;
    this.keys = new Set(componentKeys);
    this.onSelect = onSelect;
    this.onHover = onHover;
    this.onProgress = onProgress;
    this.meshesByKey = new Map();
    this.removed = new Map();
    this._pendingPersist = new Set();
    this.selected = null;
    this.hovered = null;
    this.marked = null;
    this.speed = 1;
    this.paused = false;
    this.opAction = null;
    this.camTween = null;
    this.clock = new THREE.Clock();

    const w = container.clientWidth, h = container.clientHeight;
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (err) {
      throw new Error('WEBGL_UNAVAILABLE');
    }
    this.renderer.domElement.setAttribute('role', 'img');
    this.renderer.domElement.setAttribute('aria-label', 'Model 3D interaktif. Seret untuk memutar, scroll untuk zoom.');
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.02, 50);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.52;
    this.controls.minDistance = 0.25;
    this.controls.maxDistance = 6;
    this.controls.addEventListener('start', () => { this.camTween = null; });

    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(1.5, 3.2, 2.2);
    sun.castShadow = true;
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 8 });
    sun.shadow.bias = -0.0005;
    this.scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x8a8f96, 0.5));

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3, 64),
      new THREE.ShadowMaterial({ opacity: 0.18 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    const grid = new THREE.GridHelper(6, 30, 0x9aa3ad, 0x9aa3ad);
    grid.material.transparent = true;
    grid.material.opacity = 0.18;
    this.scene.add(grid);

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this._bindPointer();

    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(container);
    this.visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => { this.visible = entries[0].isIntersecting; }).observe(container);
    }
    this.renderer.setAnimationLoop(() => this._tick());
  }

  async load(url, componentKeys = null) {
    const gltf = await new GLTFLoader().loadAsync(url, (e) => {
      if (this.onProgress && e.total) this.onProgress(e.loaded / e.total);
    });
    this.unload();
    if (componentKeys) this.keys = new Set(componentKeys);
    this.root = gltf.scene;
    this.scene.add(this.root);

    this.bind = new Map();
    this.root.traverse((o) => {
      this.bind.set(o, { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() });
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        o.material = o.material.clone();
        o.userData.baseEmissive = o.material.emissive.clone();
        const key = this.keyOf(o);
        if (key) {
          if (!this.meshesByKey.has(key)) this.meshesByKey.set(key, []);
          this.meshesByKey.get(key).push(o);
        }
      }
    });
    this.nodes = {};
    this.root.traverse((o) => { if (o.name) this.nodes[o.name] = o; });

    this.mixer = new THREE.AnimationMixer(this.root);
    this.clips = Object.fromEntries(gltf.animations.map((c) => [c.name, c]));
    this.mixer.addEventListener('finished', (e) => {
      // Hasil akhir klip (bahan terbuang, garis gores, potongan jatuh, dst.) dipertahankan
      // sampai benda kerja baru dipasang atau scene di-reset.
      // Nilai akhir baru diterapkan mixer setelah event ini, jadi snapshot dilakukan di _flushPersist().
      for (const t of e.action.getClip().tracks) {
        const n = this.nodes[t.name.slice(0, t.name.lastIndexOf('.'))];
        if (n) this._pendingPersist.add(n);
      }
      if (e.action === this.opAction && this._opResolve) {
        const r = this._opResolve;
        this._opResolve = null;
        r();
      }
    });

    this._fitHome();
    this.resetCamera(false);
  }

  unload() {
    if (!this.root) return;
    if (this._opResolve) { const r = this._opResolve; this._opResolve = null; r('stopped'); }
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.root);
    this.scene.remove(this.root);
    this.root.traverse((o) => {
      if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); }
    });
    this.root = null;
    this.meshesByKey = new Map();
    this.removed = new Map();
    this._pendingPersist = new Set();
    this.selected = this.hovered = this.marked = null;
    this.opAction = null;
    this.opName = null;
  }

  // ---------- komponen ----------
  keyOf(obj) {
    let o = obj;
    while (o) {
      if (this.keys.has(o.name)) return o.name;
      o = o.parent;
    }
    return null;
  }

  _paint(key, color, intensity) {
    for (const m of this.meshesByKey.get(key) || []) {
      if (color) {
        m.material.emissive.copy(color);
        m.material.emissiveIntensity = intensity;
      } else {
        m.material.emissive.copy(m.userData.baseEmissive);
        m.material.emissiveIntensity = 1;
      }
    }
  }

  _refreshPaint() {
    for (const key of this.meshesByKey.keys()) this._paint(key, null);
    if (this.hovered) this._paint(this.hovered, HOVER_COLOR, 0.35);
    if (this.selected) this._paint(this.selected, SELECT_COLOR, 0.6);
    if (this.marked) this._paint(this.marked, QUIZ_COLOR, 0.75);
  }

  select(key, { focus = true } = {}) {
    this.selected = key;
    this._refreshPaint();
    if (key && focus) this.focus(key);
  }

  mark(key, { focus = true } = {}) {
    this.marked = key;
    this._refreshPaint();
    if (key && focus) this.focus(key);
  }

  boundsOf(key) {
    const box = new THREE.Box3();
    for (const m of this.meshesByKey.get(key) || []) box.expandByObject(m);
    return box;
  }

  focus(key, { dir: viewDir = null, dist: viewDist = null } = {}) {
    const box = this.boundsOf(key);
    if (box.isEmpty()) return;
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length();
    const dist = viewDist || THREE.MathUtils.clamp(size * 1.9, 0.45, 3.2);
    const dir = viewDir
      ? new THREE.Vector3(...viewDir).normalize()
      : this.camera.position.clone().sub(this.controls.target).normalize();
    this._tweenTo(center.clone().add(dir.multiplyScalar(dist)), center);
  }

  _fitHome() {
    const box = new THREE.Box3().setFromObject(this.root);
    const c = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    // Jarak kamera agar seluruh mesin terlihat (memperhitungkan tinggi & lebar layar).
    const fit = Math.max(size.y, size.x / Math.max(this.camera.aspect, 0.6), size.z * 0.8);
    const dist = (1.2 * fit) / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)));
    const dir = new THREE.Vector3(0.9, 0.85, 2.3).normalize();
    this.home = {
      target: new THREE.Vector3(c.x, c.y + 0.03, c.z),
      pos: new THREE.Vector3(c.x, c.y + 0.03, c.z).add(dir.multiplyScalar(dist)),
    };
  }

  /** Tampilan awal diarahkan ke komponen tertentu (mis. area kerja kecil di atas meja besar). */
  setHome(key, { dir = [0.9, 0.85, 2.3], dist = null } = {}) {
    const box = this.boundsOf(key);
    if (box.isEmpty()) return;
    const c = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length();
    const d = new THREE.Vector3(...dir).normalize().multiplyScalar(dist || size * 1.6);
    this.home = { target: c.clone(), pos: c.clone().add(d) };
    this.resetCamera(false);
  }

  resetCamera(animate = true) {
    if (!this.home) return;
    if (animate) this._tweenTo(this.home.pos, this.home.target);
    else {
      this.camera.position.copy(this.home.pos);
      this.controls.target.copy(this.home.target);
      this.controls.update();
    }
  }

  _tweenTo(pos, target, dur = 0.7) {
    this.camTween = {
      t: 0, dur,
      p0: this.camera.position.clone(), p1: pos.clone(),
      t0: this.controls.target.clone(), t1: target.clone(),
    };
  }

  setAutoRotate(on) {
    this.controls.autoRotate = on;
    this.controls.autoRotateSpeed = 1.2;
  }

  // ---------- animasi ----------
  _action(name) {
    return this.clips[name] ? this.mixer.clipAction(this.clips[name]) : null;
  }

  get spindleRunning() {
    const a = this._action('Spindle_Rotation');
    return !!a && a.isRunning() && a.getEffectiveTimeScale() > 0.01;
  }

  // Semua klip berawalan "Spindle_Rotation" (mis. roda + gigi pita gergaji) diputar bersama.
  _spindleActions() {
    return Object.keys(this.clips || {}).filter((n) => n.startsWith('Spindle_Rotation')).map((n) => this._action(n));
  }

  startSpindle() {
    for (const a of this._spindleActions()) {
      const wasRunning = a.isRunning();
      a.setLoop(THREE.LoopRepeat, Infinity);
      a.enabled = true;
      a.paused = false;
      a.play();
      a.stopWarping();
      a.warp(wasRunning ? Math.max(a.getEffectiveTimeScale(), 0.001) : 0.001, 1, 0.6);
    }
  }

  stopSpindle() {
    for (const a of this._spindleActions()) {
      if (!a.isRunning()) continue;
      a.stopWarping();
      a.halt(0.8);
    }
  }

  /** Mulai dengan benda kerja baru: semua hasil klip sebelumnya dihapus. */
  clearRemoved() {
    for (const n of this.removed.keys()) {
      const b = this.bind.get(n);
      if (b) { n.position.copy(b.p); n.quaternion.copy(b.q); n.scale.copy(b.s); }
    }
    this.removed.clear();
  }

  _flushPersist() {
    if (!this._pendingPersist.size) return;
    for (const n of this._pendingPersist) {
      this.removed.set(n, { p: n.position.clone(), q: n.quaternion.clone(), s: n.scale.clone() });
    }
    this._pendingPersist.clear();
  }

  _applyRemoved() {
    for (const [n, t] of this.removed) { n.position.copy(t.p); n.quaternion.copy(t.q); n.scale.copy(t.s); }
  }

  playOperation(name) {
    const a = this._action(name);
    if (!a) return Promise.resolve();
    this.stopOperation();
    a.reset();
    a.setLoop(THREE.LoopOnce, 1);
    a.clampWhenFinished = true;
    a.play();
    this.opAction = a;
    this.opName = name;
    return new Promise((res) => { this._opResolve = res; });
  }

  stopOperation() {
    this._flushPersist();
    if (this.opAction) this.opAction.stop();
    if (this._opResolve) { const r = this._opResolve; this._opResolve = null; r('stopped'); }
    this.opAction = null;
    this.opName = null;
    // stop() mengembalikan node ke kondisi awal; bahan yang sudah terbuang tetap hilang.
    this._applyRemoved();
  }

  get opTime() { return this.opAction ? this.opAction.time : 0; }
  get opDuration() { return this.opAction ? this.opAction.getClip().duration : 0; }

  setSpeed(v) { this.speed = v; }
  setPaused(p) { this.paused = p; }

  resetScene() {
    this.stopOperation();
    this.mixer.stopAllAction();
    for (const [o, b] of this.bind) {
      o.position.copy(b.p); o.quaternion.copy(b.q); o.scale.copy(b.s);
    }
    this.removed.clear();
    this.paused = false;
  }

  // ---------- input ----------
  _bindPointer() {
    const el = this.renderer.domElement;
    let down = null;
    el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
    el.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 6) return;
      const key = this._pick(e);
      if (this.onSelect) this.onSelect(key);
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || down) return;
      const key = this._pick(e);
      if (key !== this.hovered) {
        this.hovered = key;
        this._refreshPaint();
        el.style.cursor = key ? 'pointer' : 'grab';
      }
      if (this.onHover) this.onHover(key, e);
    });
    el.addEventListener('pointerleave', () => {
      this.hovered = null;
      this._refreshPaint();
      if (this.onHover) this.onHover(null);
    });
  }

  _pick(e) {
    if (!this.root) return null;
    const r = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObject(this.root, true);
    let behindGlass = null;
    for (const h of hits) {
      const k = this.keyOf(h.object);
      if (!k) continue;
      // Kaca/jendela transparan dilewati agar komponen di baliknya bisa diklik.
      const mat = h.object.material;
      if (mat && mat.transparent && mat.opacity < 0.6) { behindGlass = behindGlass || k; continue; }
      return k;
    }
    return behindGlass;
  }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _tick() {
    const dt = Math.min(this.clock.getDelta(), 0.1);
    if (this.mixer && !this.paused) { this.mixer.update(dt * this.speed); this._flushPersist(); }
    if (this.camTween) {
      const tw = this.camTween;
      tw.t = Math.min(tw.t + dt / tw.dur, 1);
      const k = 1 - Math.pow(1 - tw.t, 3);
      this.camera.position.lerpVectors(tw.p0, tw.p1, k);
      this.controls.target.lerpVectors(tw.t0, tw.t1, k);
      if (tw.t >= 1) this.camTween = null;
    }
    this.controls.update();
    if (this.visible && !document.hidden) this.renderer.render(this.scene, this.camera);
  }

  /** Apakah komponen terlihat (skala tidak nol) - dipakai kuis 3D. */
  isVisible(key) {
    const meshes = this.meshesByKey.get(key) || [];
    const v = new THREE.Vector3();
    return meshes.some((m) => {
      m.getWorldScale(v);
      return m.visible && Math.min(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) > 0.01;
    });
  }
}
