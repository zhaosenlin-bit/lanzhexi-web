import { useState } from 'react'
import MarsTransitGame from './MarsTransitGame.jsx'
import MarsLandingMiniGame from './MarsLandingMiniGame.jsx'
import MarsBaseGame from './MarsBaseGame.jsx'
import './MarsMissionFlow.css'

export default function MarsMissionFlow() {
  const [stage, setStage] = useState('transit')
  const [lastLanding, setLastLanding] = useState(null)

  function handleTransitComplete() {
    setStage('landing')
  }

  function handleLanded(result) {
    setLastLanding(result)
    if (result === 'success') {
      setTimeout(() => setStage('build'), 1400)
    }
  }

  function handleBackToTransit() {
    setStage('transit')
    setLastLanding(null)
  }

  function handleRetryLanding() {
    setLastLanding(null)
    setStage('landing')
  }

  if (stage === 'transit') {
    return (
      <div className="mars-flow">
        <HomeButton />
        <div className="mars-flow-stage-tag">STAGE 1 / 3 · 火星跃迁</div>
        <MarsTransitGame onComplete={handleTransitComplete} onExit={handleBackToTransit} />
        <StageIndicator stage={stage} />
      </div>
    )
  }

  if (stage === 'landing') {
    return (
      <div className="mars-flow">
        <HomeButton />
        <div className="mars-flow-stage-tag">STAGE 2 / 3 · 火星降落</div>
        <MarsLandingMiniGame
          onLanded={handleLanded}
          onExit={handleBackToTransit}
          onRetry={handleRetryLanding}
        />
        {lastLanding === 'crashed' && (
          <div className="mars-flow-actions">
            <button className="mars-flow-btn mars-flow-btn--alt" onClick={handleRetryLanding}>重试降落</button>
            <button className="mars-flow-btn mars-flow-btn--ghost" onClick={handleBackToTransit}>返回跃迁航段</button>
          </div>
        )}
        <StageIndicator stage={stage} />
      </div>
    )
  }

  if (stage === 'build') {
    return (
      <div className="mars-flow">
        <HomeButton />
        <div className="mars-flow-stage-tag">STAGE 3 / 3 · 火星基地</div>
        <MarsBaseGame landedResult={lastLanding} onBackToEntry={handleBackToTransit} />
        <StageIndicator stage={stage} />
      </div>
    )
  }

  return null
}

function HomeButton() {
  return (
    <a className="mars-flow-home" href="#">
      ← 返回首页
    </a>
  )
}

function StageIndicator({ stage }) {
  return (
    <nav className="mars-flow-progress" aria-label="任务阶段">
      <span className={stage === 'transit' ? 'on' : stage === 'landing' || stage === 'build' ? 'done' : ''}>1 · 跃迁穿越</span>
      <span className={stage === 'landing' ? 'on' : stage === 'build' ? 'done' : ''}>2 · 降落序列</span>
      <span className={stage === 'build' ? 'on' : ''}>3 · 基地抢修</span>
    </nav>
  )
}
