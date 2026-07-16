import { useEffect, useRef, useState } from 'react'
import './ClickEffect.css'

const COLORS = ['#8f4cff', '#4cd2ff', '#ff6b6b', '#ffd369']

function makeBurst(x, y) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    x,
    y,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    particles: Array.from({ length: 10 }, (_, index) => {
      const angle = (Math.PI * 2 * index) / 10 + Math.random() * 0.25
      const distance = 24 + Math.random() * 46
      const size = 4 + Math.random() * 8
      return {
        angle,
        distance,
        size,
        delay: Math.random() * 40,
      }
    }),
  }
}

export default function ClickEffect() {
  const [bursts, setBursts] = useState([])
  const timersRef = useRef([])

  useEffect(() => {
    const onPointerDown = (event) => {
      const burst = makeBurst(event.clientX, event.clientY)
      setBursts((prev) => [...prev, burst].slice(-8))
      const timer = window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.id !== burst.id))
      }, 760)
      timersRef.current.push(timer)
    }

    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      timersRef.current.forEach((timer) => window.clearTimeout(timer))
      timersRef.current = []
    }
  }, [])

  return (
    <div className="click-effect-layer" aria-hidden="true">
      {bursts.map((burst) => (
        <div
          key={burst.id}
          className="click-effect-burst"
          style={{ left: burst.x, top: burst.y, ['--burst-color']: burst.color }}
        >
          <span className="click-effect-ring" />
          {burst.particles.map((particle, index) => (
            <i
              key={`${burst.id}-${index}`}
              className="click-effect-particle"
              style={{
                ['--dx']: `${Math.cos(particle.angle) * particle.distance}px`,
                ['--dy']: `${Math.sin(particle.angle) * particle.distance}px`,
                ['--size']: `${particle.size}px`,
                animationDelay: `${particle.delay}ms`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
