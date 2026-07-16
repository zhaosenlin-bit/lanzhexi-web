import { useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Threads from './reactbits/Threads.jsx'
import MarsGround from './mars3d/MarsGround.jsx'
import StarField from './mars3d/StarField.jsx'
import { SolarPanel3D, IceTower3D, Habitat3D } from './mars3d/Buildings3D.jsx'
import './MarsBaseGame.css'

const SOL_LENGTH_MS = 13000
const PLAYER_RADIUS = 1.5
const HOLD_REPAIR_SECONDS = 10

const REPAIR_TARGETS = [
  { id: 'power', name: '供电塔',  position: [-4.8, 0, -1.5], color: '#ffd060', successLog: '供电塔恢复，基地重新接入主电网。' },
  { id: 'water', name: '水循环器', position: [4.2, 0, -0.8], color: '#7de4ff', successLog: '水循环器重启成功，饮用水开始回升。' },
  { id: 'comm',  name: '通信天线', position: [0, 0, 4.8],      color: '#ffb077', successLog: '通信天线校准完成，基地重新与地球连线。' },
]

const INITIAL_RESOURCES = { power: 62, water: 58, oxygen: 68 }
const INITIAL_REPAIRS = { power: false, water: false, comm: false }
const INITIAL_PLAYER = { x: 0, y: 0, z: 0, grounded: true }

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

export default function MarsBaseGame({ onBackToEntry }) {
  const [resources, setResources] = useState(INITIAL_RESOURCES)
  const [repairs, setRepairs] = useState(INITIAL_REPAIRS)
  const [sol, setSol] = useState(1)
  const [phase, setPhase] = useState('day')
  const [status, setStatus] = useState('playing')
  const [failReason, setFailReason] = useState('')
  const [stormTick, setStormTick] = useState(0)
  const [player, setPlayer] = useState(INITIAL_PLAYER)
  const [activeTarget, setActiveTarget] = useState(null)
  const [holdTargetId, setHoldTargetId] = useState(null)
  const [holdProgress, setHoldProgress] = useState(0)
  const [hint, setHint] = useState('靠近发光标志后，按住 E 进行修理')

  const keysRef = useRef({})
  const playerRef = useRef({ x: 0, y: 0, z: 0, vy: 0, grounded: true })
  const holdingRef = useRef(false)
  const holdProgressRef = useRef(0)
  const animationIdRef = useRef(0)

  const finishRepair = useCallback((target) => {
    setRepairs((prev) => ({ ...prev, [target.id]: true }))
    setResources((prev) => {
      if (target.id === 'power') return { ...prev, power: clamp(prev.power + 22, 0, 100) }
      if (target.id === 'water') return { ...prev, water: clamp(prev.water + 26, 0, 100) }
      return { ...prev, oxygen: clamp(prev.oxygen + 24, 0, 100) }
    })
    setHint(`${target.name} 已修好`)
    holdProgressRef.current = 0
    setHoldProgress(0)
    setHoldTargetId(null)
  }, [])

  const resetState = useCallback(() => {
    setResources(INITIAL_RESOURCES)
    setRepairs(INITIAL_REPAIRS)
    setSol(1)
    setPhase('day')
    setStatus('playing')
    setFailReason('')
    setStormTick(0)
    setPlayer(INITIAL_PLAYER)
    setActiveTarget(null)
    setHint('靠近发光标志后，按住 E 进行修理')
    setHoldTargetId(null)
    setHoldProgress(0)
    holdProgressRef.current = 0
    holdingRef.current = false
    playerRef.current = { x: 0, y: 0, z: 0, vy: 0, grounded: true }
  }, [])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.repeat) return
      const key = event.key.toLowerCase()
      keysRef.current[key] = true
      if (key === ' ') {
        const current = playerRef.current
        if (current.grounded) {
          current.vy = 6.6
          current.grounded = false
        }
        event.preventDefault()
      }
      if (key === 'e') holdingRef.current = true
    }
    const onKeyUp = (event) => {
      const key = event.key.toLowerCase()
      keysRef.current[key] = false
      if (key === 'e') {
        holdingRef.current = false
        holdProgressRef.current = 0
        setHoldProgress(0)
        setHoldTargetId(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  useEffect(() => {
    if (status !== 'playing') return undefined
    const timer = window.setTimeout(() => {
      setResources((current) => {
        let { power, water, oxygen } = current
        const allFixed = Object.values(repairs).every(Boolean)
        if (phase === 'day') power = clamp(power + (repairs.power ? 9 : 3), 0, 100)
        else power = clamp(power - (repairs.power ? 11 : 19), 0, 100)
        water = clamp(water - (repairs.water ? 5 : 11), 0, 100)
        oxygen = clamp(oxygen - (allFixed ? 4 : 9), 0, 100)
        if (phase === 'day' && Math.random() < 0.28) {
          power = clamp(power - 12, 0, 100)
          setStormTick((value) => value + 1)
        }
        return { power, water, oxygen }
      })
      setPhase((current) => (current === 'day' ? 'night' : 'day'))
      if (phase === 'night') setSol((value) => value + 1)
    }, SOL_LENGTH_MS)
    return () => window.clearTimeout(timer)
  }, [phase, repairs, status])

  useEffect(() => {
    if (status !== 'playing') return
    if (resources.power <= 0) {
      setStatus('lose')
      setFailReason('供电系统完全失效，基地在火星长夜中断电。')
      return
    }
    if (resources.water <= 0) {
      setStatus('lose')
      setFailReason('水循环系统耗尽，基地失去饮用水保障。')
      return
    }
    if (resources.oxygen <= 0) {
      setStatus('lose')
      setFailReason('氧气维持失败，任务被迫终止。')
      return
    }
    if (Object.values(repairs).every(Boolean)) {
      setStatus('win')
      return
    }
    if (sol > 6) {
      setStatus('lose')
      setFailReason('尘暴窗口结束前，三台关键设施仍未全部修复。')
    }
  }, [repairs, resources, sol, status])

  useEffect(() => {
    if (status !== 'playing') return undefined
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      const current = playerRef.current
      const keys = keysRef.current
      const moveX = (keys.d ? 1 : 0) - (keys.a ? 1 : 0)
      const moveZ = (keys.s ? 1 : 0) - (keys.w ? 1 : 0)
      const speed = 4.8
      const len = Math.hypot(moveX, moveZ) || 1
      current.x = clamp(current.x + (moveX / len) * speed * dt, -7.5, 7.5)
      current.z = clamp(current.z + (moveZ / len) * speed * dt, -7.5, 7.5)
      if (!current.grounded) {
        current.vy -= 15 * dt
        current.y += current.vy * dt
        if (current.y <= 0) {
          current.y = 0
          current.vy = 0
          current.grounded = true
        }
      }

      let nearest = null
      let nearestDistance = Infinity
      for (const target of REPAIR_TARGETS) {
        if (repairs[target.id]) continue
        const dx = current.x - target.position[0]
        const dz = current.z - target.position[2]
        const distance = Math.hypot(dx, dz)
        if (distance < nearestDistance) {
          nearestDistance = distance
          nearest = target
        }
      }

      let nextActive = activeTarget
      let nextHoldId = holdTargetId
      let nextProgress = holdProgressRef.current
      let nextHint = hint

      if (nearest && nearestDistance < PLAYER_RADIUS) {
        nextActive = nearest
        nextHint = `按住 E 修理 ${nearest.name}`
        if (holdingRef.current) {
          if (holdTargetId !== nearest.id) {
            nextHoldId = nearest.id
            nextProgress = 0
          }
          nextProgress = clamp(nextProgress + dt / HOLD_REPAIR_SECONDS, 0, 1)
          if (nextProgress >= 1) {
            finishRepair(nearest)
            animationIdRef.current = requestAnimationFrame(tick)
            return
          }
        } else if (holdTargetId === nearest.id) {
          nextProgress = 0
          nextHoldId = null
        }
      } else {
        nextActive = null
        nextHint = '靠近发光标志后，按住 E 进行修理'
        if (holdProgressRef.current > 0 || holdTargetId) {
          nextProgress = 0
          nextHoldId = null
        }
      }

      holdProgressRef.current = nextProgress
      setHoldProgress(nextProgress)
      if (nextHoldId !== holdTargetId) setHoldTargetId(nextHoldId)
      if (nextActive !== activeTarget) setActiveTarget(nextActive)
      if (nextHint !== hint) setHint(nextHint)
      setPlayer({ x: current.x, y: current.y, z: current.z, grounded: current.grounded })
      animationIdRef.current = requestAnimationFrame(tick)
    }
    animationIdRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animationIdRef.current)
  }, [status, repairs, hint, holdTargetId, activeTarget, finishRepair])

  const repairedCount = Object.values(repairs).filter(Boolean).length
  const scoreCards = [
    { label: '完成设施', value: `${repairedCount} / 3` },
    { label: '剩余电力', value: `${resources.power}%` },
    { label: '剩余水量', value: `${resources.water}%` },
    { label: '剩余氧气', value: `${resources.oxygen}%` },
  ]
  const holdPercent = Math.round(holdProgress * 100)
  const holdSeconds = (holdProgress * HOLD_REPAIR_SECONDS).toFixed(1)

  return (
    <div className='mars-game mars-game--repair mars-game--pure'>
      <div className='mars-bg' />
      <Threads color={[1, 0.45, 0.18]} amplitude={1.4} distance={0.25} enableMouseInteraction={false} className='mars-threads' />

      <div className='mars-repair-stage mars-repair-stage--full'>
        <MarsRepairScene player={player} repairs={repairs} activeTarget={activeTarget} phase={phase} />
      </div>

      <div className='mars-pure-hud'>
        <div className='mars-pure-chip'>{phase === 'day' ? '白天 ☀️' : '夜晚 🌙'} · Sol {sol}/6</div>
        <div className='mars-pure-chip'>已修 {repairedCount}/3</div>
      </div>

      {activeTarget && status === 'playing' ? (
        <div className='mars-repair-prompt'>
          <div className='mars-repair-prompt__title'>{activeTarget.name}</div>
          <div className='mars-repair-prompt__text'>{hint}</div>
          <div className='mars-repair-prompt__progresshead'>
            <span>维修进度</span>
            <strong>{holdPercent}%</strong>
          </div>
          <div className='mars-repair-prompt__bar'>
            <span style={{ width: `${holdPercent}%` }} />
          </div>
          <div className='mars-repair-prompt__time'>长按 E {holdSeconds} / {HOLD_REPAIR_SECONDS} s</div>
        </div>
      ) : null}

      {stormTick > 0 ? <StormFlash key={stormTick} /> : null}

      {status !== 'playing' ? (
        <div className='mars-overlay'>
          <div className={`mars-overlay-card ${status === 'win' ? 'is-win' : 'is-lose'}`}>
            <h2 className={status === 'win' ? 'tone-good' : 'tone-bad'}>
              {status === 'win' ? '🎉 护修完成' : '⛔ 任务失败'}
            </h2>
            <p className='mars-overlay-copy'>
              {status === 'win' ? `你在第 ${sol} 个 Sol 前修好了三台关键设施，火星基地重新恢复运转。` : failReason}
            </p>
            {status === 'win' ? (
              <>
                <div className='mars-overlay-badge'>任务评级：基地已恢复在线</div>
                <div className='mars-overlay-scoregrid'>
                  {scoreCards.map((item) => (
                    <div key={item.label} className='mars-overlay-score'>
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </>
            ) : null}
            <div className='mars-overlay-actions'>
              <button onClick={resetState} className='mars-restart'>再来一次</button>
              <a className='mars-overlay-link' href='#/explore'>返回 3D 探索</a>
              {onBackToEntry ? (
                <button onClick={onBackToEntry} className='mars-overlay-link mars-overlay-link--button'>返回火星入口</button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function MarsRepairScene({ player, repairs, activeTarget, phase }) {
  return (
    <div className='mars3d-layer mars3d-build'>
      <Canvas shadows camera={{ position: [0, 8, 10], fov: 52 }} dpr={[1, 2]}>
        <color attach='background' args={['#140804']} />
        <ambientLight intensity={phase === 'day' ? 0.62 : 0.28} />
        <directionalLight position={[8, 10, 5]} intensity={phase === 'day' ? 1.35 : 0.5} color={'#ffb077'} castShadow />
        <directionalLight position={[-7, 4, -6]} intensity={phase === 'day' ? 0.35 : 0.18} color={'#35506f'} />
        <StarField />
        <MarsGround size={42} position={[0, -1.48, 0]} />
        <RepairCamera player={player} />
        <BaseLayout repairs={repairs} activeTarget={activeTarget} />
        <PlayerMarker player={player} />
      </Canvas>
    </div>
  )
}

const _cameraTarget = new THREE.Vector3()
const _cameraLookAt = new THREE.Vector3()

function RepairCamera({ player }) {
  useFrame(({ camera }, dt) => {
    _cameraTarget.set(player.x, 6.8, player.z + 8.8)
    camera.position.lerp(_cameraTarget, 1 - Math.exp(-dt * 4))
    _cameraLookAt.set(player.x, 0.6 + player.y * 0.6, player.z)
    camera.lookAt(_cameraLookAt)
  })
  return null
}

function BaseLayout({ repairs, activeTarget }) {
  return (
    <group>
      <mesh position={[0, -1.45, 0]} receiveShadow>
        <cylinderGeometry args={[8.8, 8.8, 0.28, 48]} />
        <meshStandardMaterial color={'#5a2f1d'} roughness={0.92} metalness={0.08} />
      </mesh>
      <mesh position={[0, -1.3, 0]} receiveShadow>
        <cylinderGeometry args={[6.6, 6.6, 0.08, 48]} />
        <meshStandardMaterial color={'#7d4228'} roughness={0.88} metalness={0.05} />
      </mesh>
      <Habitat3D position={[0, -1.5, 0.6]} />
      <SolarPanel3D position={[-4.8, -1.48, -1.5]} />
      <IceTower3D position={[4.2, -1.48, -0.8]} />
      <CommTower position={[0, -1.5, 4.8]} />
      {REPAIR_TARGETS.map((target) => (
        <RepairBeacon
          key={target.id}
          position={target.position}
          color={target.color}
          repaired={repairs[target.id]}
          active={activeTarget?.id === target.id}
        />
      ))}
    </group>
  )
}

function RepairBeacon({ position, color, repaired, active }) {
  const ringRef = useRef()
  useFrame((_, dt) => {
    if (!ringRef.current) return
    ringRef.current.rotation.y += dt * 0.7
    const scale = repaired ? 0.85 : active ? 1.15 : 1
    ringRef.current.scale.setScalar(scale + Math.sin(performance.now() * 0.004) * 0.05)
  })
  return (
    <group position={[position[0], -1.18, position[2]]}>
      <mesh>
        <cylinderGeometry args={[0.75, 0.92, 0.08, 24]} />
        <meshStandardMaterial
          color={repaired ? '#4ecb7a' : color}
          emissive={repaired ? '#184a2a' : color}
          emissiveIntensity={repaired ? 0.8 : 0.55}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[0.82, 1.02, 32]} />
        <meshBasicMaterial color={repaired ? '#a7ffd2' : '#ffe8bf'} transparent opacity={0.6} />
      </mesh>
      {!repaired ? (
        <mesh position={[0, 0.6, 0]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshBasicMaterial color={active ? '#ffffff' : color} />
        </mesh>
      ) : null}
    </group>
  )
}

function CommTower({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.18, 2.4, 10]} />
        <meshStandardMaterial color={'#c8ced6'} metalness={0.65} roughness={0.32} />
      </mesh>
      <mesh position={[0, 2.5, 0]} rotation={[0.2, 0, 0]} castShadow>
        <sphereGeometry args={[0.45, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={'#f3f0e8'} roughness={0.45} metalness={0.18} />
      </mesh>
      <mesh position={[0, 2.98, 0]}>
        <sphereGeometry args={[0.09, 10, 10]} />
        <meshBasicMaterial color={'#ff8a6b'} />
      </mesh>
    </group>
  )
}

function PlayerMarker({ player }) {
  const markerRef = useRef()
  useFrame((_, dt) => {
    if (!markerRef.current) return
    markerRef.current.position.set(player.x, -0.8 + player.y * 0.25, player.z)
    markerRef.current.rotation.y += dt * 1.8
  })
  return (
    <group ref={markerRef}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <capsuleGeometry args={[0.28, 0.72, 6, 10]} />
        <meshStandardMaterial color={'#ffd5a8'} roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.96, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color={'#f3d7bb'} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <ringGeometry args={[0.34, 0.48, 28]} />
        <meshBasicMaterial color={'#7de4ff'} transparent opacity={0.85} />
      </mesh>
    </group>
  )
}

function StormFlash() {
  const [, force] = useState(0)
  useEffect(() => {
    const timer = window.setTimeout(() => force((value) => value + 1), 1500)
    return () => window.clearTimeout(timer)
  }, [])
  return <div className='mars-storm' key={Date.now()} />
}