import { useEffect, useRef, useState } from "react"
import "./MarsLandingMiniGame.css"
import Mars3DLanding from "./mars3d/Mars3DLanding.jsx"

const WORLD = {
  gravity: 12,
  drift: 0.45,
  burn: 320,
  driftKick: 12,
  safeTouchdown: 30,
  padRadius: 90,
  escapeRadius: 250,
  heatLock: 380,
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

const INITIAL_STATE = {
  altitude: 4200,
  vSpeed: 280,
  fuel: 80,
  lateral: 0,
  thruster: false,
  heatTicks: 0,
  chuteOpen: false,
  started: 0,
  crashed: false,
  landed: false,
}

export default function MarsLandingMiniGame({ onLanded, onExit }) {
  const canvasRef = useRef(null)
  const rafRef = useRef(0)
  const lastRef = useRef(0)
  const stateRef = useRef({ ...INITIAL_STATE })

  const [, setSceneTick] = useState(0)
  const forceScene = () => setSceneTick((v) => v + 1)
  const [, force] = useState(0)
  const [timer, setTimer] = useState(0)

  useEffect(() => {
    stateRef.current.started = performance.now()
  }, [])

  useEffect(() => {
    const down = (e) => {
      const k = e.key.toLowerCase()
      const s = stateRef.current
      if (k === "arrowup" || k === "w") s.thruster = true
      if (k === "arrowleft" || k === "a") s.lateralKick = -WORLD.driftKick
      if (k === "arrowright" || k === "d") s.lateralKick = (s.lateralKick || 0) + WORLD.driftKick
      if (e.code === "Space") { s.chuteOpen = true; e.preventDefault() }
      if (e.code === "Escape") { onExit && onExit() }
      force((v) => v + 1)
    }
    const up = (e) => {
      const k = e.key.toLowerCase()
      if (k === "arrowup" || k === "w") stateRef.current.thruster = false
      force((v) => v + 1)
    }
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
    }
  }, [onExit])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext("2d")
    if (!ctx) return undefined
    const W = canvas.width
    const H = canvas.height
    let stopped = false

    const tick = (t) => {
      if (stopped) return
      const last = lastRef.current || t
      const dt = Math.min(0.05, (t - last) / 1000)
      lastRef.current = t
      const s = stateRef.current
      if (!s.landed && !s.crashed) {
        const decel = s.thruster && s.fuel > 0 ? WORLD.burn : 0
        s.fuel = Math.max(0, s.fuel - (s.thruster ? 0.35 * (dt * 60) : 0))
        s.vSpeed = clamp(s.vSpeed + (WORLD.gravity - decel) * dt, 0, 800)
        s.altitude = Math.max(0, s.altitude - s.vSpeed * dt)
        if (s.lateralKick) { s.lateral += s.lateralKick; s.lateralKick = 0 }
        s.lateral += (Math.random() - 0.5) * 0.6 + WORLD.drift * dt * 4
        if (s.chuteOpen) s.vSpeed = clamp(s.vSpeed - 45 * dt, 22, 800)

        if (s.vSpeed > WORLD.heatLock) s.heatTicks += dt
        else s.heatTicks = Math.max(0, s.heatTicks - dt)
        if (s.heatTicks > 1.0) { s.crashed = true; onLanded && onLanded("crashed") }
        if (s.fuel <= 0 && s.vSpeed > 80 && s.altitude < 600) { s.crashed = true; onLanded && onLanded("crashed") }
        if (s.altitude <= 0) {
          s.altitude = 0
          if (s.vSpeed <= WORLD.safeTouchdown && Math.abs(s.lateral) <= WORLD.padRadius) {
            s.landed = true; onLanded && onLanded("success")
          } else {
            s.crashed = true; onLanded && onLanded("crashed")
          }
        }
        if (Math.abs(s.lateral) > WORLD.escapeRadius) { s.crashed = true; onLanded && onLanded("crashed") }
        setTimer(((performance.now() - s.started) / 1000).toFixed(1))
      }
      draw(ctx, W, H, s)
      forceScene()
      rafRef.current = requestAnimationFrame(tick)
    }

    const handleVisibility = () => {
      if (document.hidden) {
        stopped = true
        cancelAnimationFrame(rafRef.current)
      } else if (stopped) {
        stopped = false
        lastRef.current = 0
        rafRef.current = requestAnimationFrame(tick)
      }
    }
    document.addEventListener("visibilitychange", handleVisibility)

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      stopped = true
      cancelAnimationFrame(rafRef.current)
      document.removeEventListener("visibilitychange", handleVisibility)
    }
  }, [onLanded])

  function draw(ctx, w, h, s) {
    ctx.clearRect(0, 0, w, h)
    if (s.altitude > 0) {
      ctx.strokeStyle = "rgba(255,180,120,0.35)"
      ctx.setLineDash([6, 6])
      ctx.lineWidth = 1
      const landerX = clamp(w / 2 + s.lateral * 1.2, 20, w - 20)
      const landerY = clamp(h - 78 - s.altitude * 0.12, 16, h - 82)
      ctx.beginPath()
      ctx.moveTo(landerX, landerY)
      ctx.lineTo(w / 2, h - 70)
      ctx.stroke()
      ctx.setLineDash([])
    }
    if (s.altitude > 0 && Math.abs(s.lateral) > 30) {
      ctx.fillStyle = s.lateral > 0 ? "rgba(255,180,120,0.8)" : "rgba(120,200,255,0.8)"
      ctx.font = "bold 14px monospace"
      ctx.textAlign = "center"
      ctx.fillText(s.lateral > 0 ? "→ 偏右 " + Math.round(s.lateral) + "m" : "偏左 " + Math.round(-s.lateral) + "m ←", w / 2, 24)
    }
    if (s.altitude > 0 && s.altitude < 200) {
      const safe = s.vSpeed <= WORLD.safeTouchdown && Math.abs(s.lateral) <= WORLD.padRadius
      ctx.fillStyle = safe ? "rgba(80,220,140,0.9)" : "rgba(255,90,80,0.9)"
      ctx.font = "bold 13px monospace"
      ctx.textAlign = "center"
      ctx.fillText(safe ? "✓ 安全着陆区" : "⚠ 调整速度和位置", w / 2, h - 96)
    }
  }

  const s = stateRef.current
  return (
    <div className={"mars-landing " + (s.crashed ? "is-crash " : "") + (s.landed ? "is-landed " : "")}>
      <Mars3DLanding altitude={s.altitude} lateral={s.lateral} chuteOpen={s.chuteOpen} thruster={s.thruster} fuel={s.fuel} />

      <div className="mars-landing-bg" />
      <div className="mars-landing-hud">
        <div className="mars-landing-hud-block"><span>高度</span><strong>{Math.max(0, Math.round(s.altitude))} m</strong></div>
        <div className={"mars-landing-hud-block " + (s.vSpeed > 200 ? "warn" : "")}><span>下降速度</span><strong>{Math.round(s.vSpeed)} m/s</strong></div>
        <div className="mars-landing-hud-block"><span>水平偏移</span><strong>{Math.round(s.lateral)} m</strong></div>
        <div className={"mars-landing-hud-block " + (s.fuel < 20 ? "warn" : "")}><span>燃料</span><strong>{Math.round(s.fuel)}</strong></div>
        <div className="mars-landing-hud-block"><span>计时</span><strong>{timer}s</strong></div>
      </div>

      <canvas ref={canvasRef} width={960} height={540} className="mars-landing-canvas" />
      <div className={"mars-cockpit-overlay " + (s.thruster && s.fuel > 0 ? "is-thrusting " : "") + (s.chuteOpen ? "has-chute " : "")} aria-hidden="true">
        <div className="mars-cockpit-glass" />
        <div className="mars-cockpit-arch" />
        <div className="mars-cockpit-pillar mars-cockpit-pillar--left" />
        <div className="mars-cockpit-pillar mars-cockpit-pillar--right" />
        <div className="mars-cockpit-dashboard">
          <span className="mars-cockpit-light mars-cockpit-light--nav" />
          <span className="mars-cockpit-light mars-cockpit-light--thruster" />
          <span className="mars-cockpit-light mars-cockpit-light--chute" />
        </div>
        <div className="mars-cockpit-nose" />
        <div className="mars-cockpit-reticle">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="mars-landing-controls">
        <span><kbd>↑</kbd>/<kbd>W</kbd> 点火反推</span>
        <span><kbd>←</kbd><kbd>→</kbd>/<kbd>A</kbd><kbd>D</kbd> 调姿</span>
        <span><kbd>Space</kbd> 开降落伞</span>
        <span><kbd>Esc</kbd> 取消</span>
      </div>

      {s.crashed ? (
        <div className="mars-landing-banner mars-landing-banner--bad">
          走不出营区，重试安全着陆方案。
        </div>
      ) : null}
      {s.landed ? (
        <div className="mars-landing-banner mars-landing-banner--good">
          安全着陆 · 火星舱已接触；基地建设即将开始。
        </div>
      ) : null}
    </div>
  )
}
