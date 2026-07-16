import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import './explore.css'

// 8 颗行星的真实数据(简化,距离按比例压缩便于飞行)
const PLANETS = [
  { key: 'mercury', name: '水星',   type: 'rocky',  size: 0.4, distance: 14, speed: 0.020 },
  { key: 'venus',   name: '金星',   type: 'venus',  size: 0.7, distance: 18, speed: 0.015 },
  { key: 'earth',   name: '地球',   type: 'earth',  size: 0.75, distance: 23, speed: 0.012 },
  { key: 'mars',    name: '火星',   type: 'mars',   size: 0.55, distance: 28, speed: 0.010 },
  { key: 'jupiter', name: '木星',   type: 'gas',    size: 1.8, distance: 38, speed: 0.006 },
  { key: 'saturn',  name: '土星',   type: 'gas',    size: 1.5, distance: 48, speed: 0.005, ring: true },
  { key: 'uranus',  name: '天王星', type: 'ice',    size: 1.1, distance: 58, speed: 0.004 },
  { key: 'neptune', name: '海王星', type: 'ice',    size: 1.0, distance: 68, speed: 0.003 },
]

const OUTER_OBJECTS = [
  { key: 'pluto', name: '冥王星', type: 'outer', size: 0.34, distance: 82, speed: 0.0024 },
  { key: 'haumea', name: '妊神星', type: 'outer', size: 0.26, distance: 92, speed: 0.0019 },
  { key: 'makemake', name: '鸟神星', type: 'outer', size: 0.28, distance: 102, speed: 0.0016 },
  { key: 'eris', name: '阋神星', type: 'outer', size: 0.32, distance: 114, speed: 0.0012 },
]

const EXPLORABLE_OBJECTS = [...PLANETS, ...OUTER_OBJECTS]

// Type-based HUD color
const PLANET_COLOR = {
  rocky:  `#b8a07a`,
  venus:  `#dca55f`,
  earth:  `#4f7ec3`,
  mars:   `#c55a3c`,
  gas:    `#c8a878`,
  ice:    `#6da9d4`,
  outer:  `#cfe9ff`,
}

// 程序化行星纹理生成器(每种类型画不同的图案,落到 Canvas -> THREE.CanvasTexture)
function makePlanetTexture(planet) {
  const w = 512, h = 256
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const ctx = c.getContext('2d')

  // 简单 hash 噪声(基于 2D 噪声近似)
  const noise2 = (x, y) => {
    const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
    return s - Math.floor(s)
  }
  const fbm = (x, y) => {
    let v = 0, amp = 0.5, freq = 1
    for (let i = 0; i < 5; i++) {
      v += amp * noise2(x * freq, y * freq)
      amp *= 0.5
      freq *= 2
    }
    return v
  }

  // 把经纬度映射到画布坐标
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      const u = x / w  // 0-1 经度
      const v = y / h  // 0-1 纬度
      // 球面噪声(避免接缝)
      const theta = u * Math.PI * 2
      const phi = (v - 0.5) * Math.PI
      const nx = Math.cos(phi) * Math.cos(theta)
      const ny = Math.sin(phi)
      const nz = Math.cos(phi) * Math.sin(theta)
      const n = fbm(nx * 3, ny * 3 + nz * 3) * 0.7 + fbm(nx * 8, ny * 8) * 0.3

      let r, g, b
      if (planet.type === 'rocky') {
        // 水星:灰棕色,陨石坑
        const base = [156, 138, 120]
        const dark = [80, 70, 60]
        const t = Math.max(0, Math.min(1, n * 1.4 - 0.1))
        r = base[0] * (1 - t) + dark[0] * t
        g = base[1] * (1 - t) + dark[1] * t
        b = base[2] * (1 - t) + dark[2] * t
        // 偶尔亮一下(高地)
        if (n > 0.75) { r *= 1.3; g *= 1.3; b *= 1.3 }
      } else if (planet.type === 'venus') {
        // 金星:黄白+橘,云层
        const base = [220, 165, 95]
        const swirl = [180, 120, 70]
        const t = n
        r = base[0] * (1 - t) + swirl[0] * t
        g = base[1] * (1 - t) + swirl[1] * t
        b = base[2] * (1 - t) + swirl[2] * t
      } else if (planet.type === 'earth') {
        // 地球:海洋蓝 + 大陆绿/棕
        const ocean = [50, 90, 160]
        const land = [80, 130, 70]
        const desert = [180, 150, 90]
        const snow = [240, 245, 255]
        // 高度由噪声 + 经度
        const continent = fbm(nx * 2, ny * 2 + 5)
        if (continent > 0.55) {
          // 陆地
          if (n > 0.65) {
            // 高山/雪
            r = snow[0]; g = snow[1]; b = snow[2]
          } else if (n < 0.35) {
            // 沙漠
            r = desert[0]; g = desert[1]; b = desert[2]
          } else {
            r = land[0]; g = land[1]; b = land[2]
          }
        } else {
          // 海洋(深处更深)
          const depth = (0.55 - continent) * 2
          r = ocean[0] * (1 - depth) + 20 * depth
          g = ocean[1] * (1 - depth) + 30 * depth
          b = ocean[2] * (1 - depth) + 80 * depth
        }
      } else if (planet.type === 'mars') {
        // 火星:红橘 + 极冠白
        const base = [200, 90, 60]
        const dark = [120, 50, 35]
        const t = n
        r = base[0] * (1 - t) + dark[0] * t
        g = base[1] * (1 - t) + dark[1] * t
        b = base[2] * (1 - t) + dark[2] * t
        // 极冠(在 y=0 或 y=h 附近)
        const polarDist = Math.abs(y - h/2) / (h/2)
        if (polarDist > 0.85) {
          const k = (polarDist - 0.85) / 0.15
          r = r * (1 - k) + 240 * k
          g = g * (1 - k) + 230 * k
          b = b * (1 - k) + 220 * k
        }
      } else if (planet.type === 'gas') {
        // 木星/土星:条纹 + 漩涡
        // 条纹按纬度(画布 y)
        const bands = Math.sin(v * Math.PI * 10 + n * 4) * 0.5 + 0.5
        const base1 = planet.key === 'saturn' ? [216, 184, 122] : [200, 168, 120]
        const base2 = planet.key === 'saturn' ? [180, 150, 100] : [160, 130, 95]
        const t = bands * 0.6 + n * 0.4
        r = base1[0] * (1 - t) + base2[0] * t
        g = base1[1] * (1 - t) + base2[1] * t
        b = base1[2] * (1 - t) + base2[2] * t
        // 大红斑(只木星)
        if (planet.key === 'jupiter' && n > 0.6 && Math.abs(v - 0.4) < 0.08 && Math.abs(u - 0.3) < 0.1) {
          r = 200; g = 80; b = 60
        }
      } else if (planet.type === 'ice') {
        // 天王星/海王星:冰蓝/青,带点漩涡
        const base = planet.key === 'uranus' ? [143, 217, 224] : [58, 110, 209]
        const dark = planet.key === 'uranus' ? [100, 180, 195] : [30, 70, 150]
        const t = n * 0.6 + Math.sin(v * 20) * 0.2
        r = base[0] * (1 - t) + dark[0] * t
        g = base[1] * (1 - t) + dark[1] * t
        b = base[2] * (1 - t) + dark[2] * t
      } else if (planet.type === 'outer') {
        // 外太阳系矮行星:冰、水合岩石、暗色斑块
        const ice = [205, 226, 238]
        const rock = [120, 112, 105]
        const rust = [165, 130, 105]
        const blotch = fbm(nx * 12 + 4, ny * 12 - 3)
        const t = Math.max(0, Math.min(1, n * 0.9 + blotch * 0.35))
        const warm = planet.key === 'pluto' || planet.key === 'makemake'
        const mid = warm ? rust : rock
        r = ice[0] * (1 - t) + mid[0] * t
        g = ice[1] * (1 - t) + mid[1] * t
        b = ice[2] * (1 - t) + mid[2] * t
        if (blotch > 0.78) { r *= 0.7; g *= 0.72; b *= 0.75 }
      }
      ctx.fillStyle = `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`
      ctx.fillRect(x, y, 1, 1)
    }
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  return tex
}

// 太阳表面纹理:橙黄+米粒+边缘略暗
function makeSunTexture() {
  const w = 512, h = 256
  const c = document.createElement(`canvas`)
  c.width = w; c.height = h
  const ctx = c.getContext(`2d`)
  const noise2 = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s) }
  const fbm = (x, y) => { let v = 0, amp = 0.5, freq = 1; for (let i = 0; i < 5; i++) { v += amp * noise2(x*freq, y*freq); amp *= 0.5; freq *= 2 } return v }
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      const u = x / w, v = y / h
      const theta = u * Math.PI * 2
      const phi = (v - 0.5) * Math.PI
      const nx = Math.cos(phi) * Math.cos(theta)
      const ny = Math.sin(phi)
      const nz = Math.cos(phi) * Math.sin(theta)
      const n = fbm(nx * 6, ny * 6 + nz * 6) * 0.7 + fbm(nx * 18, ny * 18) * 0.3
      const grain = fbm(nx * 40, ny * 40 + 10) * 0.4
      const t = Math.max(0, Math.min(1, n * 0.6 + grain * 0.4))
      const polarDist = Math.abs(v - 0.5) / 0.5
      const edgeFade = 1 - Math.pow(polarDist, 2.8) * 0.45
      const r = (255 * (1 - t * 0.35)) * edgeFade
      const g = (210 * (1 - t * 0.3) + 30 * grain) * edgeFade
      const b = (110 * (1 - t * 0.55) + 20 * grain) * edgeFade
      ctx.fillStyle = `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`
      ctx.fillRect(x, y, 1, 1)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// 圆形羽化光晕纹理
function makeGlowTexture(coreColor, edgeColor) {
  const w = 256, h = 256
  const c = document.createElement(`canvas`)
  c.width = w; c.height = h
  const ctx = c.getContext(`2d`)
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      const dx = (x - w/2) / (w/2), dy = (y - h/2) / (h/2)
      const d = Math.min(1, Math.sqrt(dx*dx + dy*dy))
      let alpha
      if (d < 0.6) alpha = Math.pow(1 - d/0.6, 1.8) * 0.85
      else alpha = (1 - (d - 0.6) / 0.4) * 0.55
      if (alpha < 0) alpha = 0
      const t = Math.max(0, Math.min(1, d * 1.2))
      const r = coreColor[0] * (1 - t) + edgeColor[0] * t
      const g = coreColor[1] * (1 - t) + edgeColor[1] * t
      const b = coreColor[2] * (1 - t) + edgeColor[2] * t
      ctx.fillStyle = `rgba(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)}, ${alpha.toFixed(3)})`
      ctx.fillRect(x, y, 1, 1)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeRingTexture() {
  const w = 512, h = 64
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const ctx = c.getContext('2d')
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      const u = x / w
      // 同心环条纹(中心外移):从 0 (近行星) 到 1 (远)
      const v = y / h
      // 主要的环带有 3-4 条
      const bands =
        (Math.sin(v * 30) > 0.4 ? 220 : 150) * 0.5 +
        (Math.sin(v * 60 + 1) > 0.3 ? 200 : 140) * 0.3 +
        120
      // 边缘径向渐变透明(近行星和远端羽化)
      let alpha = 1
      if (v < 0.05 || v > 0.95) alpha = 0
      else if (v < 0.15) alpha = (v - 0.05) / 0.1
      else if (v > 0.85) alpha = (0.95 - v) / 0.1
      ctx.fillStyle = `rgba(${Math.floor(bands*1.1)}, ${Math.floor(bands*0.9)}, ${Math.floor(bands*0.7)}, ${alpha.toFixed(2)})`
      ctx.fillRect(x, y, 1, 1)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// 任务简报
const MISSIONS = [
  { id: 'start', text: '正在校准宇宙坐标……通讯系统已上线' },
  { id: 'mercury', text: '你正在接近水星。地表温差极大,注意防护' },
  { id: 'venus', text: '进入金星轨道。这里是太阳系最热的行星' },
  { id: 'earth', text: '回到地球附近。蓝色家园在召唤' },
  { id: 'mars', text: '火星轨道。红色荒原上,人类正在留下足迹' },
  { id: 'jupiter', text: '木星气体巨行星。注意强烈的辐射带' },
  { id: 'saturn', text: '土星,光环之皇。1-8 数字键可瞬移到此' },
  { id: 'uranus', text: '天王星。侧躺自转的冰巨星' },
  { id: 'neptune', text: '海王星,太阳系最远的行星。风速 2100 km/h' },
  { id: 'pluto', text: '进入外太阳系。冥王星和柯伊伯带天体在这里缓慢运行' },
  { id: 'haumea', text: '妊神星附近。它自转很快,形状像被拉长的冰岩世界' },
  { id: 'makemake', text: '鸟神星轨道。这里阳光稀薄,冰面反射着微弱光芒' },
  { id: 'eris', text: '阋神星,遥远而寒冷的矮行星。你已抵达太阳系外缘' },
  { id: 'kuiper', text: '穿越柯伊伯带。这里分布着大量冰岩碎片和矮行星' },
  { id: 'return', text: '坐标已重置,祝旅程顺利' },
]

export default function ExplorePage() {
  const mountRef = useRef(null)
  const [status, setStatus] = useState('正在启动 3D 场景...')
  const [comm, setComm] = useState(MISSIONS[0])
  const [coords, setCoords] = useState({ x: 0, y: 0, z: 0 })
  const [speed, setSpeed] = useState(0)
  const [explored, setExplored] = useState(new Set())
  const [commFlash, setCommFlash] = useState(0)
  const [marsPrompt, setMarsPrompt] = useState({ near: false, distance: 0 })

  // 用于从动画循环读取最新值
  const stateRef = useRef({ keys: {}, ship: { x: 0, y: 0, z: 28 }, vel: { x: 0, y: 0, z: 0 }, autoYaw: Math.PI, autoPitch: 0, mouseYaw: 0, mousePitch: 0, t: 0, flash: 0, flashUntil: 0, camMode: 'cockpit', nearMars: false })
  const exploredRef = useRef(new Set())
  const voiceRef = useRef({ enabled: true, lastText: '', lastAt: 0 })

  const speak = (text) => {
    if (!voiceRef.current.enabled || typeof window === 'undefined' || !window.speechSynthesis) return

    const normalized = String(text).replace(/\s+/g, ' ').trim()
    if (!normalized) return

    const now = performance.now()
    if (normalized === voiceRef.current.lastText && now - voiceRef.current.lastAt < 1200) return

    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(normalized)
    utter.lang = 'zh-CN'
    utter.rate = 1
    utter.pitch = 1.05
    utter.volume = 0.9
    voiceRef.current.lastText = normalized
    voiceRef.current.lastAt = now
    window.speechSynthesis.speak(utter)
  }

  // 触发通讯
  const triggerComm = (id) => {
    const m = MISSIONS.find((x) => x.id === id)
    if (m) {
      setComm(m)
      setCommFlash((c) => c + 1)
      speak(m.text)
    }
  }

  // 标记已探索
  const markExplored = (key) => {
    if (!exploredRef.current.has(key)) {
      exploredRef.current.add(key)
      setExplored(new Set(exploredRef.current))
      triggerComm(key)
    }
  }

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let renderer, scene, camera, frameId
    let sun, sunGlow, shipMesh, shipGroup
    let planetMeshes = []
    let planetGroups = []
    let starField, dustField
    let cleanup = () => {}
    const ship = stateRef.current.ship
    const vel = stateRef.current.vel

    try {
      const width = mount.clientWidth
      const height = mount.clientHeight

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(width, height)
      renderer.setClearColor(0x04060f, 1)
      mount.appendChild(renderer.domElement)
      setStatus(`引擎启动 (${width} x ${height})`)

      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(70, width / height, 0.1, 2000)
      camera.position.set(0, 1.5, 30)
      camera.lookAt(0, 0, 0)

      // ========== 太阳(中心) ==========
      // 太阳贴图:程序化生成(橙黄+米粒+边缘略暗)
      const sunTex = makeSunTexture()
      const sunGeo = new THREE.SphereGeometry(3, 64, 64)
      const sunMat = new THREE.MeshBasicMaterial({ map: sunTex, color: 0xffffff })
      sun = new THREE.Mesh(sunGeo, sunMat)
      scene.add(sun)

      // 太阳光晕:内层(亮黄,小)+外层(暖橙红,大,羽化)
      const innerGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeGlowTexture([255, 240, 170], [255, 200, 120]),
        transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false,
      }))
      innerGlow.scale.set(8, 8, 1)
      sun.add(innerGlow)

      sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeGlowTexture([255, 180, 100], [255, 90, 50]),
        transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false,
      }))
      sunGlow.scale.set(18, 18, 1)
      sun.add(sunGlow)

      // 最外层 corona:极大极淡,羽化到透明
      const corona = new THREE.Sprite(new THREE.SpriteMaterial({
        map: makeGlowTexture([255, 140, 80], [180, 40, 30]),
        transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false,
      }))
      corona.scale.set(34, 34, 1)
      sun.add(corona)

      // 点光源(把行星照亮)
      const sunLight = new THREE.PointLight(0xfff0c0, 3.0, 200, 1.5)
      scene.add(sunLight)
      scene.add(new THREE.AmbientLight(0x8090a8, 0.9))

      // ========== 小行星带(火星与木星之间) ==========
      // 用 InstancedMesh 渲染 ~600 颗随机大小/朝向的不规则小石头
      const asteroidCount = 600
      const asteroidGeo = new THREE.IcosahedronGeometry(1, 0)
      const asteroidMat = new THREE.MeshStandardMaterial({
        color: 0x9b8a72, roughness: 0.95, metalness: 0.02,
        emissive: 0x1a1208, emissiveIntensity: 0.3,
        flatShading: true,
      })
      const asteroids = new THREE.InstancedMesh(asteroidGeo, asteroidMat, asteroidCount)
      asteroids.frustumCulled = false
      const tmpMatrix = new THREE.Matrix4()
      const tmpQuat = new THREE.Quaternion()
      const tmpEuler = new THREE.Euler()
      const tmpVec = new THREE.Vector3()
      const tmpScale = new THREE.Vector3()
      const tmpColor = new THREE.Color()
      const colorA = new THREE.Color(0x8a7a64)
      const colorB = new THREE.Color(0xb09c80)
      for (let i = 0; i < asteroidCount; i++) {
        // 80% 落在主带(30..36),20% 落在 Trojan 群(36..40)
        const r = Math.random() < 0.8
          ? 30 + Math.random() * 6
          : 36 + Math.random() * 4
        const theta = Math.random() * Math.PI * 2
        // 平面上下 +/- 1.5
        const y = (Math.random() - 0.5) * 3
        tmpVec.set(Math.cos(theta) * r, y, Math.sin(theta) * r)
        tmpEuler.set(Math.random()*Math.PI*2, Math.random()*Math.PI*2, Math.random()*Math.PI*2)
        tmpQuat.setFromEuler(tmpEuler)
        const s = 0.05 + Math.random() * 0.13
        tmpScale.set(s, s * (0.7 + Math.random() * 0.6), s * (0.7 + Math.random() * 0.6))
        tmpMatrix.compose(tmpVec, tmpQuat, tmpScale)
        asteroids.setMatrixAt(i, tmpMatrix)
        tmpColor.copy(colorA).lerp(colorB, Math.random())
        asteroids.setColorAt(i, tmpColor)
      }
      asteroids.instanceMatrix.needsUpdate = true
      if (asteroids.instanceColor) asteroids.instanceColor.needsUpdate = true
      scene.add(asteroids)

      // 缓存小行星碰撞箱(用于碰撞检测,避免每帧读 GPU matrix)
      const asteroidBoxes = new Array(asteroidCount)
      for (let i = 0; i < asteroidCount; i++) {
        asteroids.getMatrixAt(i, tmpMatrix)
        const tx = tmpMatrix.elements[12]
        const ty = tmpMatrix.elements[13]
        const tz = tmpMatrix.elements[14]
        const sx = Math.hypot(tmpMatrix.elements[0], tmpMatrix.elements[1], tmpMatrix.elements[2])
        const sy = Math.hypot(tmpMatrix.elements[4], tmpMatrix.elements[5], tmpMatrix.elements[6])
        const sz = Math.hypot(tmpMatrix.elements[8], tmpMatrix.elements[9], tmpMatrix.elements[10])
        asteroidBoxes[i] = new THREE.Box3().setFromCenterAndSize(
          new THREE.Vector3(tx, ty, tz),
          new THREE.Vector3(sx, sy, sz).multiplyScalar(1.25),
        )
      }
      const smallBodyBoxes = asteroidBoxes.map((box) => ({ box, name: '小行星' }))
      const SHIP_HALF = new THREE.Vector3(0.85, 0.7, 1.95)
      const shipBox = new THREE.Box3()
      const tmpBox = new THREE.Box3()
      const tmpBoxCenter = new THREE.Vector3()
      const tmpBoxSize = new THREE.Vector3()
      const collisionDebug = new THREE.Group()
      collisionDebug.visible = false
      scene.add(collisionDebug)
      const planetCollisionBoxes = []
      const sunCollisionBox = new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(6, 6, 6),
      )
      collisionDebug.add(new THREE.Box3Helper(sunCollisionBox, 0xffd369))
      collisionDebug.add(new THREE.Box3Helper(shipBox, 0x66ccff))

      const updateShipBox = () => {
        shipBox.set(
          new THREE.Vector3(ship.x - SHIP_HALF.x, ship.y - SHIP_HALF.y, ship.z - SHIP_HALF.z),
          new THREE.Vector3(ship.x + SHIP_HALF.x, ship.y + SHIP_HALF.y, ship.z + SHIP_HALF.z),
        )
      }
      updateShipBox()
      // ========== 8 颗行星 ==========
      const ringTex = makeRingTexture()
      PLANETS.forEach((p) => {
        const orbitGroup = new THREE.Group()
        scene.add(orbitGroup)
        planetGroups.push({ group: orbitGroup, info: p })

        const geo = new THREE.SphereGeometry(p.size, 48, 32)
        const tex = makePlanetTexture(p)
        const emi = p.type === 'rocky' ? 0x20180f
          : p.type === 'venus' ? 0x3a2810
          : p.type === 'earth' ? 0x0c1822
          : p.type === 'mars' ? 0x2a1010
          : p.type === 'gas' ? 0x281e10
          : 0x0c1a26
        const mat = new THREE.MeshStandardMaterial({
          map: tex, roughness: 0.9, metalness: 0.0,
          emissive: new THREE.Color(emi), emissiveIntensity: 0.45,
        })
        const mesh = new THREE.Mesh(geo, mat)
        mesh.position.set(p.distance, 0, 0)
        orbitGroup.add(mesh)
        planetMeshes.push(mesh)
        const collisionBox = new THREE.Box3()
        planetCollisionBoxes.push({ box: collisionBox, mesh, info: p })
        collisionDebug.add(new THREE.Box3Helper(collisionBox, PLANET_COLOR[p.type]))

        if (p.ring) {
          const ringGeo = new THREE.RingGeometry(p.size * 1.3, p.size * 2.2, 96)
          const ringMat = new THREE.MeshBasicMaterial({
            map: ringTex, side: THREE.DoubleSide, transparent: true,
          })
          const ring = new THREE.Mesh(ringGeo, ringMat)
          ring.rotation.x = -Math.PI / 2.4
          mesh.add(ring)
        }

        // 轨迹线
        const orbitPts = []
        const segs = 128
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2
          orbitPts.push(new THREE.Vector3(Math.cos(a) * p.distance, 0, Math.sin(a) * p.distance))
        }
        const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts)
        const orbitMat = new THREE.LineBasicMaterial({ color: 0x3a4a6a, transparent: true, opacity: 0.35 })
        const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat)
        scene.add(orbitLine)
      })

      // ========== 外太阳系:柯伊伯带 + 矮行星 ==========
      const kuiperCount = 900
      const kuiperGeo = new THREE.IcosahedronGeometry(1, 0)
      const kuiperMat = new THREE.MeshStandardMaterial({
        color: 0xbfd8e8, roughness: 0.96, metalness: 0.01,
        emissive: 0x102235, emissiveIntensity: 0.45,
        flatShading: true,
      })
      const kuiperBelt = new THREE.InstancedMesh(kuiperGeo, kuiperMat, kuiperCount)
      kuiperBelt.frustumCulled = false
      const kuiperColorA = new THREE.Color(0x89a8bd)
      const kuiperColorB = new THREE.Color(0xd8eef6)
      for (let i = 0; i < kuiperCount; i++) {
        const r = 74 + Math.random() * 46
        const theta = Math.random() * Math.PI * 2
        const y = (Math.random() - 0.5) * 7
        tmpVec.set(Math.cos(theta) * r, y, Math.sin(theta) * r)
        tmpEuler.set(Math.random()*Math.PI*2, Math.random()*Math.PI*2, Math.random()*Math.PI*2)
        tmpQuat.setFromEuler(tmpEuler)
        const s = 0.025 + Math.random() * 0.095
        tmpScale.set(s, s * (0.6 + Math.random() * 0.8), s * (0.6 + Math.random() * 0.8))
        tmpMatrix.compose(tmpVec, tmpQuat, tmpScale)
        kuiperBelt.setMatrixAt(i, tmpMatrix)
        tmpColor.copy(kuiperColorA).lerp(kuiperColorB, Math.random())
        kuiperBelt.setColorAt(i, tmpColor)

        const sx = Math.hypot(tmpMatrix.elements[0], tmpMatrix.elements[1], tmpMatrix.elements[2])
        const sy = Math.hypot(tmpMatrix.elements[4], tmpMatrix.elements[5], tmpMatrix.elements[6])
        const sz = Math.hypot(tmpMatrix.elements[8], tmpMatrix.elements[9], tmpMatrix.elements[10])
        smallBodyBoxes.push({
          box: new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(tmpVec.x, tmpVec.y, tmpVec.z),
            new THREE.Vector3(sx, sy, sz).multiplyScalar(1.35),
          ),
          name: '柯伊伯带天体',
        })
      }
      kuiperBelt.instanceMatrix.needsUpdate = true
      if (kuiperBelt.instanceColor) kuiperBelt.instanceColor.needsUpdate = true
      scene.add(kuiperBelt)

      OUTER_OBJECTS.forEach((p) => {
        const orbitGroup = new THREE.Group()
        scene.add(orbitGroup)
        planetGroups.push({ group: orbitGroup, info: p })

        const geo = new THREE.SphereGeometry(p.size, 36, 24)
        const tex = makePlanetTexture(p)
        const mat = new THREE.MeshStandardMaterial({
          map: tex, roughness: 0.94, metalness: 0.0,
          emissive: new THREE.Color(0x10243a), emissiveIntensity: 0.55,
        })
        const mesh = new THREE.Mesh(geo, mat)
        mesh.position.set(p.distance, 0, 0)
        orbitGroup.add(mesh)
        planetMeshes.push(mesh)

        const collisionBox = new THREE.Box3()
        planetCollisionBoxes.push({ box: collisionBox, mesh, info: p })
        collisionDebug.add(new THREE.Box3Helper(collisionBox, PLANET_COLOR[p.type]))

        const orbitPts = []
        const segs = 160
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2
          orbitPts.push(new THREE.Vector3(Math.cos(a) * p.distance, 0, Math.sin(a) * p.distance))
        }
        const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts)
        const orbitMat = new THREE.LineBasicMaterial({ color: 0x42637c, transparent: true, opacity: 0.25 })
        scene.add(new THREE.LineLoop(orbitGeo, orbitMat))
      })

      // ========== 星点 + 空间尘(背景) ==========
      const starCount = 1500
      const starPos = new Float32Array(starCount * 3)
      for (let i = 0; i < starCount; i++) {
        // 在 0..400 半径里散点
        const r = 80 + Math.random() * 320
        const t = Math.random() * Math.PI * 2
        const ph = Math.acos(2 * Math.random() - 1)
        starPos[i*3]   = r * Math.sin(ph) * Math.cos(t)
        starPos[i*3+1] = r * Math.cos(ph)
        starPos[i*3+2] = r * Math.sin(ph) * Math.sin(t)
      }
      const starGeo = new THREE.BufferGeometry()
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
      const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, sizeAttenuation: true })
      starField = new THREE.Points(starGeo, starMat)
      scene.add(starField)

      const dustCount = 800
      const dustPos = new Float32Array(dustCount * 3)
      for (let i = 0; i < dustCount; i++) {
        const r = 30 + Math.random() * 250
        const t = Math.random() * Math.PI * 2
        const ph = Math.acos(2 * Math.random() - 1)
        dustPos[i*3]   = r * Math.sin(ph) * Math.cos(t)
        dustPos[i*3+1] = r * Math.cos(ph)
        dustPos[i*3+2] = r * Math.sin(ph) * Math.sin(t)
      }
      const dustGeo = new THREE.BufferGeometry()
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
      const dustMat = new THREE.PointsMaterial({
        color: 0x88aaff, size: 0.4, sizeAttenuation: true, transparent: true, opacity: 0.5,
      })
      dustField = new THREE.Points(dustGeo, dustMat)
      scene.add(dustField)

      // ========== 飞船(Lucy probe 风格) ==========
      shipGroup = new THREE.Group()
      scene.add(shipGroup)

      // 主体:八棱柱 + 高增益天线
      const bodyGeo = new THREE.CylinderGeometry(0.5, 0.5, 1.1, 8)
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x9aa0a8, metalness: 0.85, roughness: 0.4,
        emissive: 0x1c2230, emissiveIntensity: 0.6,
      })
      const body = new THREE.Mesh(bodyGeo, bodyMat)
      body.rotation.z = Math.PI / 2  // 让 -X 指向船尾,+X 指向船头
      shipGroup.add(body)

      // 高增益天线
      const dishGeo = new THREE.CylinderGeometry(0.4, 0.05, 0.1, 16)
      const dishMat = new THREE.MeshStandardMaterial({
        color: 0xe5e8ec, metalness: 0.7, roughness: 0.3,
        emissive: 0x2a2e34, emissiveIntensity: 0.5,
      })
      const dish = new THREE.Mesh(dishGeo, dishMat)
      dish.position.set(0.55, 0.45, 0)
      dish.rotation.z = -Math.PI / 2
      shipGroup.add(dish)
      // 天线杆
      const armGeo = new THREE.BoxGeometry(0.06, 0.4, 0.06)
      const arm = new THREE.Mesh(armGeo, dishMat)
      arm.position.set(0.35, 0.2, 0)
      shipGroup.add(arm)

      // 太阳能板(两侧,沿 Z 方向)
      const makeSolarPanel = (side) => {
        const panelGroup = new THREE.Group()
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(0.9, 0.04, 2.6),
          new THREE.MeshStandardMaterial({
            color: 0xc25a18, metalness: 0.7, roughness: 0.5,
            emissive: 0x4a1a08, emissiveIntensity: 0.5,
          })
        )
        panel.position.set(0, 0, side * 1.55)
        panelGroup.add(panel)
        // 连接杆
        const strut = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.04, 0.4),
          new THREE.MeshStandardMaterial({ color: 0x606870, metalness: 0.85, roughness: 0.4 })
        )
        strut.position.set(0, 0, side * 0.6)
        panelGroup.add(strut)
        return panelGroup
      }
      shipGroup.add(makeSolarPanel(-1))
      shipGroup.add(makeSolarPanel(1))

      // 推进器光晕(船尾)
      const engineMat = new THREE.SpriteMaterial({
        color: 0x66ccff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending,
      })
      const engineGlow = new THREE.Sprite(engineMat)
      engineGlow.scale.set(1.2, 1.2, 1)
      engineGlow.position.x = -0.6
      shipGroup.add(engineGlow)

      // 飞船自带灯光
      const shipLightFront = new THREE.PointLight(0xfff0d8, 0.8, 4, 2)
      shipLightFront.position.set(0.8, 0.4, 0)
      shipGroup.add(shipLightFront)
      const shipLightBack = new THREE.PointLight(0x66ccff, 0.5, 3, 2)
      shipLightBack.position.set(-0.8, 0, 0)
      shipGroup.add(shipLightBack)
      const shipAmbient = new THREE.AmbientLight(0xa0b0c8, 0.4)
      shipGroup.add(shipAmbient)

      // ========== 键盘控制 ==========
      const keys = stateRef.current.keys
      const onKeyDown = (e) => {
        const k = e.key.toLowerCase()
        keys[k] = true
        if (k === 't') {
          if (stateRef.current.nearMars) {
            window.location.hash = '#/mars'
          } else {
            setStatus('需要先飞到火星附近，才能进入火星任务')
          }
        }
        if (k >= '1' && k <= '8') {
          const idx = parseInt(k) - 1
          const p = PLANETS[idx]
          if (p) {
            const angle = Math.random() * Math.PI * 2
            ship.x = Math.cos(angle) * (p.distance + 3)
            ship.y = 0
            ship.z = Math.sin(angle) * (p.distance + 3)
            stateRef.current.autoYaw = Math.atan2(-ship.z, -ship.x)
            stateRef.current.autoPitch = 0
            stateRef.current.flashUntil = stateRef.current.t + 0.8
            triggerComm(p.key)
          }
        }
        if (k === '9') {
          const p = OUTER_OBJECTS[0]
          const angle = Math.random() * Math.PI * 2
          ship.x = Math.cos(angle) * (p.distance + 3)
          ship.y = 0
          ship.z = Math.sin(angle) * (p.distance + 3)
          stateRef.current.autoYaw = Math.atan2(-ship.z, -ship.x)
          stateRef.current.autoPitch = 0
          stateRef.current.flashUntil = stateRef.current.t + 0.8
          triggerComm(p.key)
        }
        if (k === 'c') {
          const nextMode = stateRef.current.camMode === 'cockpit'
            ? 'third'
            : stateRef.current.camMode === 'third'
              ? 'overview'
              : 'cockpit'
          stateRef.current.camMode = nextMode
          setStatus(nextMode === 'overview'
            ? '已切换到俯视大视角'
            : nextMode === 'third'
              ? '已切换到第三人称视角'
              : '已切换到第一视角')
        }
        if (k === 'v') {
          voiceRef.current.enabled = !voiceRef.current.enabled
          const message = voiceRef.current.enabled ? '语音播报已开启' : '语音播报已关闭'
          setStatus(message)
          if (voiceRef.current.enabled) speak(message)
          else window.speechSynthesis?.cancel()
        }
        if (k === '0') {
          ship.x = 0; ship.y = 0; ship.z = 28
          stateRef.current.autoYaw = Math.PI
          stateRef.current.autoPitch = 0
          stateRef.current.flashUntil = stateRef.current.t + 0.6
          triggerComm('return')
        }
      }
      const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false }
      window.addEventListener('keydown', onKeyDown)
      window.addEventListener('keyup', onKeyUp)

      // 鼠标偏转(可选,只在渲染器画布上)
      const onMouseMove = (e) => {
        const rect = renderer.domElement.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        const dx = (e.clientX - cx) / rect.width
        const dy = (e.clientY - cy) / rect.height
        stateRef.current.mouseYaw = -dx * 0.4
        stateRef.current.mousePitch = -dy * 0.3
      }
      window.addEventListener('mousemove', onMouseMove)

      const onResize = () => {
        if (!renderer || !camera || !mount) return
        const width = mount.clientWidth
        const height = mount.clientHeight
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        renderer.setSize(width, height)
      }
      window.addEventListener('resize', onResize)

      let last = performance.now()
      let lastUI = last
      let collisionCooldownUntil = 0
      const hitPoint = new THREE.Vector3()
      const marsWorldPosition = new THREE.Vector3()

      const pushShipOutBox = (box) => {
        updateShipBox()
        if (!shipBox.intersectsBox(box)) return false

        const overlapX = Math.min(shipBox.max.x - box.min.x, box.max.x - shipBox.min.x)
        const overlapY = Math.min(shipBox.max.y - box.min.y, box.max.y - shipBox.min.y)
        const overlapZ = Math.min(shipBox.max.z - box.min.z, box.max.z - shipBox.min.z)
        box.getCenter(tmpBoxCenter)

        if (overlapX <= overlapY && overlapX <= overlapZ) {
          const dir = ship.x >= tmpBoxCenter.x ? 1 : -1
          ship.x += dir * (overlapX + 0.02)
          vel.x *= 0.15
        } else if (overlapY <= overlapX && overlapY <= overlapZ) {
          const dir = ship.y >= tmpBoxCenter.y ? 1 : -1
          ship.y += dir * (overlapY + 0.02)
          vel.y *= 0.15
        } else {
          const dir = ship.z >= tmpBoxCenter.z ? 1 : -1
          ship.z += dir * (overlapZ + 0.02)
          vel.z *= 0.15
        }

        vel.x *= 0.35
        vel.y *= 0.35
        vel.z *= 0.35
        stateRef.current.flashUntil = stateRef.current.t + 0.2
        updateShipBox()
        return true
      }

      const animate = () => {
        const now = performance.now()
        const dt = Math.min(0.05, (now - last) / 1000)
        last = now
        stateRef.current.t += dt

        planetGroups.forEach(({ group, info }) => {
          group.rotation.y += info.speed * dt * 60
        })

        sun.rotation.y += 0.05 * dt
        sunGlow.material.opacity = 0.5 + Math.sin(stateRef.current.t * 1.5) * 0.1

        const accel = 12
        const maxSpeed = 18
        const friction = 0.94

        if (keys['w'] || keys['arrowup']) {
          vel.x += Math.cos(stateRef.current.autoYaw) * accel * dt
          vel.z += Math.sin(stateRef.current.autoYaw) * accel * dt
        }
        if (keys['s'] || keys['arrowdown']) {
          vel.x -= Math.cos(stateRef.current.autoYaw) * accel * dt
          vel.z -= Math.sin(stateRef.current.autoYaw) * accel * dt
        }

        const turnRate = 1.4
        if (keys['a'] || keys['arrowleft']) stateRef.current.autoYaw -= turnRate * dt
        if (keys['d'] || keys['arrowright']) stateRef.current.autoYaw += turnRate * dt
        if (keys['q']) vel.y -= accel * dt
        if (keys['e']) vel.y += accel * dt
        if (keys[' ']) {
          ship.x += Math.cos(stateRef.current.autoYaw) * 3
          ship.z += Math.sin(stateRef.current.autoYaw) * 3
          stateRef.current.flashUntil = stateRef.current.t + 0.3
        }

        vel.x *= friction
        vel.y *= friction
        vel.z *= friction

        let sp = Math.hypot(vel.x, vel.y, vel.z)
        if (sp > maxSpeed) {
          vel.x = (vel.x / sp) * maxSpeed
          vel.y = (vel.y / sp) * maxSpeed
          vel.z = (vel.z / sp) * maxSpeed
          sp = maxSpeed
        }

        ship.x += vel.x * dt
        ship.y += vel.y * dt
        ship.z += vel.z * dt

        const bound = 120
        ship.x = Math.max(-bound, Math.min(bound, ship.x))
        ship.y = Math.max(-bound, Math.min(bound, ship.y))
        ship.z = Math.max(-bound, Math.min(bound, ship.z))
        updateShipBox()

        let hitName = ''
        if (pushShipOutBox(sunCollisionBox)) hitName = '太阳'

        planetCollisionBoxes.forEach(({ box, mesh, info }) => {
          mesh.getWorldPosition(hitPoint)
          if (info.key === 'mars') marsWorldPosition.copy(hitPoint)
          tmpBox.setFromCenterAndSize(
            hitPoint,
            tmpBoxSize.set(info.size * 2, info.size * 2, info.size * 2),
          )
          box.copy(tmpBox)
          if (pushShipOutBox(box)) {
            hitName = info.name
            markExplored(info.key)
          }
        })

        for (let i = 0; i < smallBodyBoxes.length; i++) {
          const smallBody = smallBodyBoxes[i]
          if (pushShipOutBox(smallBody.box)) {
            hitName = smallBody.name
            break
          }
        }

        if (hitName && stateRef.current.t > collisionCooldownUntil) {
          const message = `警告: 与 ${hitName} 发生碰撞,飞船已弹开`
          setStatus(message)
          speak(message)
          collisionCooldownUntil = stateRef.current.t + 0.8
        }

        shipGroup.position.set(ship.x, ship.y, ship.z)

        const intensity = Math.min(1, sp / maxSpeed)
        engineGlow.material.opacity = 0.4 + intensity * 0.6
        engineGlow.scale.setScalar(0.6 + intensity * 0.5)

        if (sp > 0.1) {
          const targetYaw = Math.atan2(vel.z, vel.x)
          const horizSp = Math.hypot(vel.x, vel.z)
          const targetPitch = Math.atan2(-vel.y, horizSp)
          const lerpA = 0.06
          let dy = targetYaw - stateRef.current.autoYaw
          while (dy > Math.PI) dy -= Math.PI * 2
          while (dy < -Math.PI) dy += Math.PI * 2
          stateRef.current.autoYaw += dy * lerpA
          stateRef.current.autoPitch += (targetPitch - stateRef.current.autoPitch) * lerpA
        }
        shipGroup.rotation.set(0, -stateRef.current.autoYaw, stateRef.current.autoPitch)

        const s = stateRef.current
        const yaw = s.autoYaw + s.mouseYaw
        const pitch = s.autoPitch + s.mousePitch
        collisionDebug.visible = false
        if (s.camMode === 'overview') {
          const targetX = ship.x * 0.12
          const targetZ = ship.z * 0.12
          const lerpCam = 0.08
          camera.up.set(0, 0, -1)
          camera.position.x += (targetX - camera.position.x) * lerpCam
          camera.position.y += (165 - camera.position.y) * lerpCam
          camera.position.z += (targetZ + 0.01 - camera.position.z) * lerpCam
          camera.lookAt(targetX, 0, targetZ)
          shipGroup.visible = true
        } else if (s.camMode === 'third') {
          camera.up.set(0, 1, 0)
          const ox = -Math.cos(yaw) * 7
          const oz = -Math.sin(yaw) * 7
          const oy = 3
          const lerpCam = 0.18
          camera.position.x += (ship.x + ox - camera.position.x) * lerpCam
          camera.position.y += (ship.y + oy - camera.position.y) * lerpCam
          camera.position.z += (ship.z + oz - camera.position.z) * lerpCam
          camera.lookAt(
            ship.x + Math.cos(yaw),
            ship.y + pitch * 2,
            ship.z + Math.sin(yaw),
          )
          shipGroup.visible = true
        } else {
          camera.up.set(0, 1, 0)
          camera.position.x += (ship.x - camera.position.x) * 0.25
          camera.position.y += (ship.y + 0.2 - camera.position.y) * 0.25
          camera.position.z += (ship.z - camera.position.z) * 0.25
          camera.lookAt(
            ship.x + Math.cos(yaw) * 3,
            ship.y + pitch * 3,
            ship.z + Math.sin(yaw) * 3,
          )
          shipGroup.visible = false
        }

        renderer.render(scene, camera)

        if (now - lastUI > 200) {
          lastUI = now
          setCoords({ x: ship.x, y: ship.y, z: ship.z })
          setSpeed(Math.hypot(vel.x, vel.y, vel.z))
          const marsDistance = Math.hypot(ship.x - marsWorldPosition.x, ship.y - marsWorldPosition.y, ship.z - marsWorldPosition.z)
          const nearMars = marsDistance < 5.2
          stateRef.current.nearMars = nearMars
          setMarsPrompt({ near: nearMars, distance: marsDistance })
        }

        frameId = requestAnimationFrame(animate)
      }

      cleanup = () => {
        if (frameId) cancelAnimationFrame(frameId)
        window.removeEventListener('keydown', onKeyDown)
        window.removeEventListener('keyup', onKeyUp)
        window.removeEventListener('mousemove', onMouseMove)
        window.removeEventListener('resize', onResize)
        if (renderer?.domElement?.parentNode === mount) {
          mount.removeChild(renderer.domElement)
        }
        window.speechSynthesis?.cancel()
        renderer?.dispose()
      }

      animate()
    } catch (err) {
      console.error(err)
      setStatus(`3D 场景启动失败: ${err?.message ?? '未知错误'}`)
    }

    return () => cleanup()
  }, [])

  return (
    <div className="explore-page">
      <div ref={mountRef} className="explore-canvas" />

      <div className="explore-cockpit" aria-hidden="true">
        <div className="explore-cockpit__top" />
        <div className="explore-cockpit__bottom" />
        <div className="explore-cockpit__left" />
        <div className="explore-cockpit__right" />
        <div className="explore-cockpit__corner explore-cockpit__corner--tl" />
        <div className="explore-cockpit__corner explore-cockpit__corner--tr" />
        <div className="explore-cockpit__corner explore-cockpit__corner--bl" />
        <div className="explore-cockpit__corner explore-cockpit__corner--br" />
      </div>

      <header className="explore-header">
        <a className="explore-back" href="#/">返回首页</a>
        <div>
          <div className="explore-title">太阳系 3D 探索</div>
          <div className="explore-status">{status}</div>
        </div>
      </header>

      <div className="explore-hud explore-hud--coords">
        <div className="explore-hud__label">飞船坐标</div>
        <div className="explore-hud__line">X: {coords.x.toFixed(1)}</div>
        <div className="explore-hud__line">Y: {coords.y.toFixed(1)}</div>
        <div className="explore-hud__line">Z: {coords.z.toFixed(1)}</div>
        <div className="explore-hud__line explore-hud__line--accent">
          速度: {speed.toFixed(2)} u/s
        </div>
      </div>

      <div className="explore-hud explore-hud--missions">
        <div className="explore-hud__label">任务进度 {explored.size} / {EXPLORABLE_OBJECTS.length}</div>
        <div className="explore-hud__planets">
          {EXPLORABLE_OBJECTS.map((p, i) => (
            <span
              key={p.key}
              className={`explore-hud__planet ${explored.has(p.key) ? 'is-explored' : ''}`}
              style={{ background: PLANET_COLOR[p.type] }}
              title={`${i + 1}. ${p.name}${explored.has(p.key) ? ' ✓' : ''}`}
            >
              {i + 1}
            </span>
          ))}
        </div>
      </div>

      <div className="explore-hud explore-hud--keys">
        <div className="explore-hud__label">飞行控制</div>
        <div className="explore-hud__line"><kbd>W</kbd><kbd>S</kbd> 前进/后退</div>
        <div className="explore-hud__line"><kbd>A</kbd><kbd>D</kbd> 左转/右转</div>
        <div className="explore-hud__line"><kbd>Q</kbd><kbd>E</kbd> 下沉/上升</div>
        <div className="explore-hud__line"><kbd>C</kbd> 三视角循环</div>
        <div className="explore-hud__line"><kbd>V</kbd> 语音开关</div>
        <div className="explore-hud__line"><kbd>T</kbd> 火星附近进入任务</div>
        <div className="explore-hud__line"><kbd>1</kbd>-<kbd>8</kbd> 行星 / <kbd>9</kbd> 冥王星</div>
      </div>

      {marsPrompt.near && (
        <div className="explore-mars-entry">
          <div className="explore-mars-entry__title">已靠近火星轨道</div>
          <div className="explore-mars-entry__text">按 <kbd>T</kbd> 进入火星降落与基地建设任务</div>
        </div>
      )}

      <div key={commFlash} className="explore-comm">
        <div className="explore-comm__icon">📡</div>
        <div className="explore-comm__body">
          <div className="explore-comm__label">来自地球的通讯</div>
          <div className="explore-comm__text">{comm.text}</div>
        </div>
      </div>
    </div>
  )
}

