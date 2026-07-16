import { useEffect, useMemo, useRef, useState } from 'react'
import './MarsTransitGame.css'

const GAME_WIDTH = 1280
const GAME_HEIGHT = 720
const PLAYER_SPEED = 330
const MAX_HEALTH = 100
const MAX_LIVES = 3
const GOAL_DISTANCE = 1800

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

function createAsteroid() {
  const size = 18 + Math.random() * 44
  return {
    x: 160 + Math.random() * (GAME_WIDTH - 320),
    y: -80 - Math.random() * 400,
    size,
    speed: 220 + Math.random() * 180,
    drift: (Math.random() - 0.5) * 60,
    spin: (Math.random() - 0.5) * 0.08,
    angle: Math.random() * Math.PI * 2,
  }
}

const INITIAL_HUD = {
  health: MAX_HEALTH,
  lives: MAX_LIVES,
  distance: 0,
  score: 0,
  stageIndex: 1,
  objective: '先穿越外层碎石带，保持航向稳定。',
  status: '跳跃推进中',
}

const INITIAL_STATE = () => ({
  player: { x: GAME_WIDTH / 2, y: GAME_HEIGHT * 0.72, radius: 24 },
  health: MAX_HEALTH,
  lives: MAX_LIVES,
  distance: 0,
  score: 0,
  asteroids: Array.from({ length: 7 }, createAsteroid),
  stars: Array.from({ length: 120 }, () => ({
    x: Math.random() * GAME_WIDTH,
    y: Math.random() * GAME_HEIGHT,
    size: Math.random() * 2 + 0.5,
    speed: 40 + Math.random() * 100,
  })),
  hitFlash: 0,
  running: true,
})

export default function MarsTransitGame({ onComplete, onExit }) {
  const canvasRef = useRef(null)
  const frameRef = useRef(0)
  const keysRef = useRef({})
  const stateRef = useRef(INITIAL_STATE())

  const [hud, setHud] = useState(INITIAL_HUD)
  const [result, setResult] = useState(null)

  const checkpoints = useMemo(
    () => [
      { at: 0.25, text: '已越过第一层碎石群，继续保持中心航线。' },
      { at: 0.55, text: '航线进入火星接近窗口，注意连续障碍。' },
      { at: 0.82, text: '接近火星轨道入口，准备进入降落序列。' },
    ],
    [],
  )

  useEffect(() => {
    const onKeyDown = (event) => { keysRef.current[event.key.toLowerCase()] = true }
    const onKeyUp = (event) => { keysRef.current[event.key.toLowerCase()] = false }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined
    let last = performance.now()
    let stopped = false

    const updateHud = (snapshot) => {
      const ratio = snapshot.distance / GOAL_DISTANCE
      let stageIndex = 1
      let objective = INITIAL_HUD.objective
      checkpoints.forEach((point, index) => {
        if (ratio >= point.at) {
          stageIndex = index + 2
          objective = point.text
        }
      })
      setHud({
        health: Math.round(snapshot.health),
        lives: snapshot.lives,
        distance: Math.min(GOAL_DISTANCE, Math.round(snapshot.distance)),
        score: Math.round(snapshot.score),
        stageIndex,
        objective,
        status: ratio >= 0.95 ? '火星窗口已锁定' : INITIAL_HUD.status,
      })
    }

    const draw = (snapshot) => {
      ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
      const gradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT)
      gradient.addColorStop(0, '#02040a')
      gradient.addColorStop(0.55, '#03050f')
      gradient.addColorStop(1, '#050914')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)

      ctx.globalAlpha = 0.7
      ctx.fillStyle = '#9ec7ff'
      snapshot.stars.forEach((star) => {
        ctx.fillRect(star.x, star.y, star.size, star.size * 3.2)
      })
      ctx.globalAlpha = 1

      const marsX = GAME_WIDTH / 2
      const marsY = 112
      const marsRadius = 68
      const marsGlow = ctx.createRadialGradient(marsX, marsY, 8, marsX, marsY, 160)
      marsGlow.addColorStop(0, 'rgba(255,160,120,0.9)')
      marsGlow.addColorStop(0.45, 'rgba(210,90,60,0.35)')
      marsGlow.addColorStop(1, 'rgba(210,90,60,0)')
      ctx.fillStyle = marsGlow
      ctx.beginPath()
      ctx.arc(marsX, marsY, 160, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#be5a3f'
      ctx.beginPath()
      ctx.arc(marsX, marsY, marsRadius, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = 'rgba(138, 89, 255, 0.65)'
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.arc(GAME_WIDTH / 2, GAME_HEIGHT * 0.58, 38, 0, Math.PI * 2)
      ctx.stroke()
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(GAME_WIDTH / 2, GAME_HEIGHT * 0.58, 26, 0, Math.PI * 2)
      ctx.stroke()

      ctx.fillStyle = '#ff6f3c'
      snapshot.asteroids.forEach((ast) => {
        ctx.save()
        ctx.translate(ast.x, ast.y)
        ctx.rotate(ast.angle)
        ctx.beginPath()
        ctx.arc(0, 0, ast.size / 2, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })

      const p = snapshot.player
      ctx.fillStyle = '#9ee2ff'
      ctx.beginPath()
      ctx.moveTo(p.x, p.y - p.radius)
      ctx.lineTo(p.x - p.radius, p.y + p.radius)
      ctx.lineTo(p.x + p.radius, p.y + p.radius)
      ctx.closePath()
      ctx.fill()

      if (snapshot.hitFlash > 0) {
        ctx.fillStyle = 'rgba(255,80,80,' + Math.min(0.4, snapshot.hitFlash) + ')'
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
      }
    }

    const loop = (now) => {
      if (stopped) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const state = stateRef.current
      const keys = keysRef.current
      const dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0)
      const dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0)
      const moveLen = Math.hypot(dx, dy) || 1
      state.player.x = clamp(state.player.x + (dx / moveLen) * PLAYER_SPEED * dt, state.player.radius, GAME_WIDTH - state.player.radius)
      state.player.y = clamp(state.player.y + (dy / moveLen) * PLAYER_SPEED * dt, state.player.radius, GAME_HEIGHT - state.player.radius)
      state.distance += dt * 80
      state.score += dt * 12

      state.stars.forEach((star) => {
        star.y += star.speed * dt
        if (star.y > GAME_HEIGHT) {
          star.y = 0
          star.x = Math.random() * GAME_WIDTH
        }
      })

      state.asteroids.forEach((ast) => {
        ast.y += ast.speed * dt
        ast.x += ast.drift * dt
        ast.angle += ast.spin
        if (ast.y - ast.size / 2 > GAME_HEIGHT) {
          ast.y = -ast.size - Math.random() * 400
          ast.x = 160 + Math.random() * (GAME_WIDTH - 320)
        }
      })

      state.hitFlash = Math.max(0, state.hitFlash - dt * 2)

      for (const ast of state.asteroids) {
        const ax = ast.x, ay = ast.y
        const px = state.player.x, py = state.player.y
        if (Math.hypot(ax - px, ay - py) < ast.size / 2 + state.player.radius) {
          state.health -= 26
          state.hitFlash = 0.6
          ast.y = -ast.size - 200
          ast.x = 160 + Math.random() * (GAME_WIDTH - 320)
          if (state.health <= 0) {
            state.lives -= 1
            state.health = MAX_HEALTH
            if (state.lives <= 0) {
              state.running = false
              setResult('lose')
              return
            }
          }
        }
      }

      if (state.distance >= GOAL_DISTANCE) {
        state.distance = GOAL_DISTANCE
        state.running = false
        setResult('win')
        return
      }

      updateHud(state)
      draw(state)
      frameRef.current = requestAnimationFrame(loop)
    }

    const handleVisibility = () => {
      if (document.hidden) {
        stopped = true
        cancelAnimationFrame(frameRef.current)
      } else if (stopped) {
        stopped = false
        last = performance.now()
        frameRef.current = requestAnimationFrame(loop)
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)

    updateHud(stateRef.current)
    draw(stateRef.current)
    frameRef.current = requestAnimationFrame(loop)
    return () => {
      stopped = true
      cancelAnimationFrame(frameRef.current)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [checkpoints])

  function handleRestart() {
    stateRef.current = INITIAL_STATE()
    setResult(null)
    setHud({ ...INITIAL_HUD })
  }

  useEffect(() => {
    if (result === 'win' && onComplete) {
      const timer = setTimeout(() => onComplete(), 1200)
      return () => clearTimeout(timer)
    }
    return undefined
  }, [result, onComplete])

  const progressRatio = hud.distance / GOAL_DISTANCE

  return (
    <div className='mars-transit'>
      <canvas ref={canvasRef} className='mars-transit__canvas' width={GAME_WIDTH} height={GAME_HEIGHT} />

      <header className='mars-transit__topbar'>
        <div className='mars-transit__brand'>
          <strong>{'宇宙探索者'}</strong>
          <span>EXPLORER</span>
        </div>
        <div className='mars-transit__progress'>
          <span>{'阶段航标'}</span>
          <div className='mars-transit__progressbar'>
            <i style={{ width: `${Math.max(6, progressRatio * 100)}%` }} />
          </div>
        </div>
        <div className='mars-transit__launch'>{'火星接近窗口 · 第 4 / 8 站'}</div>
      </header>

      <aside className='mars-transit__hud mars-transit__hud--left'>
        <div className='mars-transit__panel-title'>{'当前目标'}</div>
        <h2>{'火星'}</h2>
        <p>{(GOAL_DISTANCE - hud.distance).toFixed(0)} AU · {hud.status}</p>
        <div className='mars-transit__divider' />
        <p>{hud.objective}</p>
      </aside>

      <aside className='mars-transit__hud mars-transit__hud--right'>
        <div className='mars-transit__panel-title'>{'航段状态'}</div>
        <div className='mars-transit__launchbtn'>{'启动 3D ➜'}</div>
        <div className='mars-transit__dots'>
          {Array.from({ length: 8 }).map((_, index) => (
            <span key={index} className={index === 3 ? 'is-on' : ''} />
          ))}
        </div>
      </aside>

      <div className='mars-transit__stats'>
        <div className='mars-transit__stat mars-transit__stat--circle'>
          <span>{'血量'}</span>
          <strong>{hud.health}</strong>
        </div>
        <div className='mars-transit__stat'>
          <span>{'生命'}</span>
          <strong>{hud.lives} / {MAX_LIVES}</strong>
        </div>
        <div className='mars-transit__stat'>
          <span>{'航段'}</span>
          <strong>{Math.round(hud.distance)} m</strong>
        </div>
        <div className='mars-transit__stat'>
          <span>{'分数'}</span>
          <strong>{hud.score}</strong>
        </div>
      </div>

      <div className='mars-transit__briefing'>
        <div className='mars-transit__panel-title'>{'任务报告'}</div>
        <p>{'[进场] 已进入火星接近窗口'}</p>
        <p>{'[飞航] 火星风暴空跳任务已启动'}</p>
        <p>{'提示：使用 <strong>W A S D</strong> 或方向键躲避碎石'}</p>
      </div>

      <div className='mars-transit__footer'>
        <span>WASD / 方向键驾驭 · 躲避碎石 · 空跳到目标标记处</span>
      </div>

      {result ? (
        <div className='mars-transit__overlay'>
          <div className='mars-transit__overlay-card'>
            <h3>{result === 'win' ? '跳跃完成' : '空跳失败'}</h3>
            <p>
              {result === 'win'
                ? '你已成功空跳火星外层碎石带，正在切入降落序列。'
                : '血量耗尽，飞船被迫退出跳跃通道。'}
            </p>
            <div className='mars-transit__overlay-actions'>
              {result === 'lose' ? <button onClick={handleRestart}>{'重新空跳'}</button> : null}
              <button onClick={onExit}>{'返回探索'}</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

