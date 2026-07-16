import { useEffect, useRef } from 'react';
import {
  Vector3 as a,
  MeshPhysicalMaterial as c,
  InstancedMesh as d,
  Timer as e,
  AmbientLight as f,
  SphereGeometry as g,
  Scene as i,
  Color as l,
  Object3D as m,
  SRGBColorSpace as n,
  MathUtils as o,
  PMREMGenerator as p,
  Vector2 as r,
  WebGLRenderer as s,
  PerspectiveCamera as t,
  PointLight as u,
  ACESFilmicToneMapping as v,
  Plane as w,
  Raycaster as y
} from 'three';
import { RoomEnvironment as z } from 'three/examples/jsm/environments/RoomEnvironment.js';

class x {
  #e;
  canvas;
  camera;
  cameraMinAspect;
  cameraMaxAspect;
  cameraFov;
  maxPixelRatio;
  minPixelRatio;
  scene;
  renderer;
  #t;
  size = { width: 0, height: 0, wWidth: 0, wHeight: 0, ratio: 0, pixelRatio: 0 };
  render = this.#i;
  onBeforeRender = () => {};
  onAfterRender = () => {};
  onAfterResize = () => {};
  #s = false;
  #n = false;
  isDisposed = false;
  #o;
  #r;
  #a;
  #c = new e();
  #h = { elapsed: 0, delta: 0 };
  #lq;
  constructor(e) { this.#e = { ...e }; this.#m(); this.#d(); this.#p(); this.resize(); this.#g(); }
  #m() { this.camera = new t(); this.cameraFov = this.camera.fov; }
  #d() { this.scene = new i(); }
  #p() {
    if (this.#e.canvas) this.canvas = this.#e.canvas;
    else if (this.#e.id) this.canvas = document.getElementById(this.#e.id);
    else console.error('Three: Missing canvas or id parameter');
    this.canvas.style.display = 'block';
    const e = { canvas: this.canvas, powerPreference: 'high-performance', ...(this.#e.rendererOptions ?? {}) };
    this.renderer = new s(e);
    this.renderer.outputColorSpace = n;
  }
  #g() {
    if (!(this.#e.size instanceof Object)) {
      window.addEventListener('resize', this.#f.bind(this));
      if (this.#e.size === 'parent' && this.canvas.parentNode) {
        this.#r = new ResizeObserver(this.#f.bind(this));
        this.#r.observe(this.canvas.parentNode);
      }
    }
    this.#o = new IntersectionObserver(this.#u.bind(this), { root: null, rootMargin: '0px', threshold: 0 });
    this.#o.observe(this.canvas);
    document.addEventListener('visibilitychange', this.#v.bind(this));
  }
  #y() {
    window.removeEventListener('resize', this.#f.bind(this));
    this.#r?.disconnect();
    this.#o?.disconnect();
    document.removeEventListener('visibilitychange', this.#v.bind(this));
  }
  #u(e) { this.#s = e[0].isIntersecting; this.#s ? this.#w() : this.#z(); }
  #v() { if (this.#s) document.hidden ? this.#z() : this.#w(); }
  #f() { if (this.#a) clearTimeout(this.#a); this.#a = setTimeout(this.resize.bind(this), 100); }
  resize() {
    let e, t;
    if (this.#e.size instanceof Object) { e = this.#e.size.width; t = this.#e.size.height; }
    else { const i = this.canvas.parentNode; e = i.clientWidth; t = i.clientHeight; }
    this.size.width = e; this.size.height = t;
    this.size.ratio = e / t;
    this.size.wWidth = this.size.ratio > 1 ? this.size.ratio : 1 / this.size.ratio;
    this.size.wHeight = 1;
    if (this.cameraMaxAspect && this.size.ratio > this.cameraMaxAspect) {
      this.#h.aspect = this.cameraMaxAspect;
      this.#h.ratio = o.getViewport(this.size, this.cameraMaxAspect);
    } else if (this.cameraMinAspect && this.size.ratio < this.cameraMinAspect) {
      this.#h.aspect = this.cameraMinAspect;
      this.#h.ratio = o.getViewport(this.size, this.cameraMinAspect);
    } else {
      this.#h.aspect = this.size.ratio;
      this.#h.ratio = o.getViewport(this.size);
    }
    this.camera.aspect = this.#h.aspect;
    this.camera.setViewOffset(this.size.wWidth, 1, 0, 0, this.size.width, this.size.height);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(e, t, false);
    this.onAfterResize(this.size);
  }
  #l(e) { return e > 1 ? e : 1 / e; }
  #w() { this.#c.start(); this.#n = false; }
  #z() { this.#c.stop(); this.#n = true; }
  #i(e, t) {
    this.#h.delta = e; this.#h.elapsed = t;
    this.onBeforeRender(this.#h);
    this.renderer.render(this.scene, this.camera);
    this.onAfterRender(this.#h);
  }
  clear() { this.canvas.getContext('webgl2')?.clear(); this.canvas.getContext('webgl')?.clear(); }
  dispose() { this.#y(); this.renderer.dispose(); this.isDisposed = true; }
}

const S = (e) => {
  const t = { clientX: 0, clientY: 0, nPosition: new r() };
  const o = () => {
    const { clientX, clientY, size } = e.domElement;
    t.nPosition.x = (clientX / size.width) * 2 - 1;
    t.nPosition.y = -(clientY / size.height) * 2 + 1;
  };
  e.domElement.addEventListener('pointermove', (i) => {
    t.clientX = i.clientX; t.clientY = i.clientY;
    e.domElement.size = e.domElement.getBoundingClientRect();
    o();
    e.onMove(t);
  });
  e.domElement.addEventListener('pointerleave', () => { e.onLeave(t); });
  return { dispose() { e.domElement.style.cursor = ''; } };
};

const X = {
  count: 60,
  colors: [0xffffff],
  ambientColor: 0xffffff,
  ambientIntensity: 0.9,
  lightIntensity: 320,
  materialParams: { metalness: 0.1, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3 },
  minSize: 0.7,
  maxSize: 1.8,
  size0: 2.2,
  gravity: 0,
  friction: 0.995,
  wallBounce: 0.9,
  maxVelocity: 0.18,
  maxX: 5,
  maxY: 5,
  maxZ: 2,
  controlSphere0: false,
  followCursor: true
};

class W {
  constructor(e) {
    this.config = e;
    this.positionData = new Float32Array(3 * e.count);
    this.velocityData = new Float32Array(3 * e.count);
    this.sizeData = new Float32Array(e.count);
    for (let s = 0; s < e.count; s++) {
      const t = e.maxX - e.minSize;
      const o2 = e.maxY - e.minSize;
      const i = e.maxZ - e.minSize;
      this.positionData[3 * s] = o.rand(-t, t);
      this.positionData[3 * s + 1] = o.rand(-o2, o2);
      this.positionData[3 * s + 2] = o.rand(-i, i);
      this.velocityData[3 * s] = o.rand(-0.1, 0.1);
      this.velocityData[3 * s + 1] = o.rand(-0.1, 0.1);
      this.velocityData[3 * s + 2] = o.rand(-0.1, 0.1);
      this.sizeData[s] = o.rand(e.minSize, e.maxSize);
    }
  }
  update(e) {
    const t = this.config;
    const o2 = new a(0, -t.gravity, 0).multiplyScalar(e.delta);
    const i = 1 - t.friction;
    for (let s = 0; s < t.count; s++) {
      if (t.controlSphere0 && s === 0) continue;
      this.velocityData[3 * s] += o2.x;
      this.velocityData[3 * s + 1] += o2.y;
      this.velocityData[3 * s + 2] += o2.z;
      this.velocityData[3 * s] *= i;
      this.velocityData[3 * s + 1] *= i;
      this.velocityData[3 * s + 2] *= i;
      this.positionData[3 * s] += this.velocityData[3 * s];
      this.positionData[3 * s + 1] += this.velocityData[3 * s + 1];
      this.positionData[3 * s + 2] += this.velocityData[3 * s + 2];
      const n = this.sizeData[s];
      const r = t.maxX - n;
      if (this.positionData[3 * s] > r) { this.positionData[3 * s] = r; this.velocityData[3 * s] *= -t.wallBounce; }
      else if (this.positionData[3 * s] < -r) { this.positionData[3 * s] = -r; this.velocityData[3 * s] *= -t.wallBounce; }
      const l2 = t.maxY - n;
      if (this.positionData[3 * s + 1] > l2) { this.positionData[3 * s + 1] = l2; this.velocityData[3 * s + 1] *= -t.wallBounce; }
      else if (this.positionData[3 * s + 1] < -l2) { this.positionData[3 * s + 1] = -l2; this.velocityData[3 * s + 1] *= -t.wallBounce; }
      const c2 = t.maxZ - n;
      if (this.positionData[3 * s + 2] > c2) { this.positionData[3 * s + 2] = c2; this.velocityData[3 * s + 2] *= -t.wallBounce; }
      else if (this.positionData[3 * s + 2] < -c2) { this.positionData[3 * s + 2] = -c2; this.velocityData[3 * s + 2] *= -t.wallBounce; }
    }
    if (t.controlSphere0) {
      this.positionData[0] = t.center.x;
      this.positionData[1] = t.center.y;
      this.positionData[2] = t.center.z;
    }
  }
}

const U = new m();

class Z extends d {
  constructor(e, t = {}) {
    const i = { ...X, ...t };
    const s = new z();
    const n = new p(e, 0.04).fromScene(s).texture;
    const o2 = new g();
    const r = new c({ envMap: n, ...i.materialParams });
    r.envMapRotation.x = -Math.PI / 2;
    super(o2, r, i.count);
    this.config = i;
    this.physics = new W(i);
    this.#S();
    this.setColors(i.colors);
  }
  #S() {
    this.ambientLight = new f(this.config.ambientColor, this.config.ambientIntensity);
    this.add(this.ambientLight);
    this.light = new u(this.config.colors[0], this.config.lightIntensity);
    this.add(this.light);
  }
  setColors(e) {
    if (Array.isArray(e) && e.length > 1) {
      const t = (function (e2) {
        let t2;
        let i = [];
        function setColors(e3) { t2 = e3; i = []; t2.forEach((col) => i.push(new l(col))); }
        setColors(e2);
        return {
          setColors,
          getColorAt: function (e2, o2 = new l()) {
            const s = Math.max(0, Math.min(1, e2)) * (t2.length - 1);
            const n = Math.floor(s);
            const i2 = i[n];
            if (n >= t2.length - 1) return i2.clone();
            const a2 = s - n;
            const r2 = i[n + 1];
            o2.r = i2.r + a2 * (r2.r - i2.r);
            o2.g = i2.g + a2 * (r2.g - i2.g);
            o2.b = i2.b + a2 * (r2.b - i2.b);
            return o2;
          }
        };
      })(e);
      for (let idx = 0; idx < this.count; idx++) {
        this.setColorAt(idx, t.getColorAt(idx / this.count));
        if (idx === 0) this.light.color.copy(t.getColorAt(idx / this.count));
      }
      this.instanceColor.needsUpdate = true;
    }
  }
  update(e) {
    this.physics.update(e);
    for (let idx = 0; idx < this.count; idx++) {
      U.position.fromArray(this.physics.positionData, 3 * idx);
      if (idx === 0 && this.config.followCursor === false) U.scale.setScalar(0);
      else U.scale.setScalar(this.physics.sizeData[idx]);
      U.updateMatrix();
      this.setMatrixAt(idx, U.matrix);
      if (idx === 0) this.light.position.copy(U.position);
    }
    this.instanceMatrix.needsUpdate = true;
  }
}

function createBallpit(e, t = {}) {
  const i = new x({ canvas: e, size: 'parent', rendererOptions: { antialias: true, alpha: true } });
  let s;
  i.renderer.toneMapping = v;
  i.camera.position.set(0, 0, 20);
  i.camera.lookAt(0, 0, 0);
  i.cameraMaxAspect = 1.5;
  i.resize();
  initialize(t);
  const n = new y();
  const o2 = new w(new a(0, 0, 1), 0);
  const r = new a();
  let c = false;

  e.style.touchAction = 'none';
  e.style.userSelect = 'none';
  e.style.webkitUserSelect = 'none';

  const h = S({
    domElement: e,
    onMove() {
      n.setFromCamera(h.nPosition, i.camera);
      i.camera.getWorldDirection(o2.normal);
      n.ray.intersectPlane(o2, r);
      s.physics.center = r;
      s.config.controlSphere0 = true;
    },
    onLeave() { s.config.controlSphere0 = false; }
  });
  function initialize(e) {
    if (s) { i.clear(); i.scene.remove(s); }
    s = new Z(i.renderer, e);
    i.scene.add(s);
  }
  i.onBeforeRender = (e2) => { if (!c) s.update(e2); };
  i.onAfterResize = (e2) => {
    s.config.maxX = e2.wWidth / 2;
    s.config.maxY = e2.wHeight / 2;
  };
  return {
    three: i,
    get spheres() { return s; },
    setCount(e) { initialize({ ...s.config, count: e }); },
    togglePause() { c = !c; },
    dispose() { h.dispose(); i.dispose(); }
  };
}

const SOLAR_PALETTE = [
  0xffd369,
  0x9c8a78,
  0xd9a25f,
  0x4f8fd1,
  0xc9593d,
  0xc8a878,
  0xd8b87a,
  0x8fd9e0,
  0x3a6ed1,
];

const SolarBallpit = ({ className = '', followCursor = true, count = 60, ...props }) => {
  const canvasRef = useRef(null);
  const spheresInstanceRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    spheresInstanceRef.current = createBallpit(canvas, {
      followCursor,
      count,
      colors: SOLAR_PALETTE,
      ...props,
    });
    return () => {
      if (spheresInstanceRef.current) spheresInstanceRef.current.dispose();
    };
  }, []);

  return <canvas className={className} ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />;
};

export default SolarBallpit;


