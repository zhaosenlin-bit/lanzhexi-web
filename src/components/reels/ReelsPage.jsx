import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import reelsData from '../../data/reels.json'
import './ReelsPage.css'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

function formatCount(value) {
  if (value >= 10000) return (value / 10000).toFixed(1).replace(/\.0$/, '') + 'w'
  if (value >= 1000) return (value / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
  return String(value)
}

function ReelItem({ reel, active, muted, liked, saved, onToggleLike, onToggleSave }) {
  const videoRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const [followed, setFollowed] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined
    const onTime = () => {
      if (!video.duration || !Number.isFinite(video.duration)) {
        setProgress(0)
        return
      }
      setProgress(video.currentTime / video.duration)
    }
    video.addEventListener('timeupdate', onTime)
    return () => video.removeEventListener('timeupdate', onTime)
  }, [reel.id])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (active) {
      video.currentTime = 0
      const playPromise = video.play()
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {})
      }
    } else {
      video.pause()
    }
  }, [active])

  return (
    <article className={`reels-item${active ? ' is-active' : ''}`} aria-hidden={!active}>
      <video
        ref={videoRef}
        className="reels-video"
        poster={reel.poster}
        src={reel.video}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onError={() => setVideoFailed((prev) => ({ ...prev, [reel.id]: true }))}
      />
      <div className="reels-scrim" />
      <div className="reels-progress">
        <span style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>

      <div className="reels-side">
        <button
          type="button"
          className={`reels-side__btn${liked ? ' is-on' : ''}`}
          onClick={() => onToggleLike(reel.id)}
          aria-pressed={liked}
          aria-label={liked ? '取消点赞' : '点赞'}
        >
          <svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-7.5-11A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 7.5 4c0 6.4-7.5 11-7.5 11z" /></svg>
          <strong>{formatCount(reel.likes + (liked ? 1 : 0))}</strong>
          <small>点赞</small>
        </button>
        <button type="button" className="reels-side__btn" aria-label="评论">
          <svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 1 1-3.4-6.6L21 4l-1 4-3.6.4A8 8 0 0 1 21 12z" /></svg>
          <strong>{formatCount(reel.comments)}</strong>
          <small>评论</small>
        </button>
        <button type="button" className="reels-side__btn" aria-label="分享">
          <svg viewBox="0 0 24 24"><path d="M14 4l8 8-8 8v-5c-6 0-9 2-12 5 0-7 5-10 12-11V4z" /></svg>
          <strong>{formatCount(reel.shares)}</strong>
          <small>分享</small>
        </button>
        <button
          type="button"
          className={`reels-side__btn reels-side__btn--disc${saved ? ' is-on' : ''}`}
          onClick={() => onToggleSave(reel.id)}
          aria-pressed={saved}
          aria-label={saved ? '取消收藏' : '收藏'}
        >
          <svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4V3z" /></svg>
          <small>收藏</small>
        </button>
      </div>

      <div className="reels-bottom">
        <div className="reels-author">
          <span className="reels-author__avatar" style={{ backgroundImage: `url(${reel.poster})` }} />
          <div className="reels-author__text">
            <strong>{reel.author}</strong>
            <small>{reel.handle}</small>
          </div>
          <button type="button" className={"reels-author__follow" + (followed ? " is-on" : "")} onClick={() => setFollowed((v) => !v)} aria-pressed={followed}>{followed ? "已关注" : "+ 关注"}</button>
        </div>
        <p className="reels-desc">{reel.description}</p>
        <div className="reels-tags">
          {reel.tags.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </div>
        <div className="reels-music">
          <span className="reels-music__disc" />
          <span>{reel.music}</span>
        </div>
      </div>
    </article>
  )
}

export default function ReelsPage() {
  const items = useMemo(() => reelsData, [])
  const [index, setIndex] = useState(0)
  const [muted, setMuted] = useState(true)
  const [videoFailed, setVideoFailed] = useState({})
  const [likes, setLikes] = useState(() => new Set())
  const [saves, setSaves] = useState(() => new Set())
  const lockRef = useRef(0)

  const go = useCallback((delta) => {
    const now = performance.now()
    if (now - lockRef.current < 350) return
    lockRef.current = now
    setIndex((current) => clamp(current + delta, 0, items.length - 1))
  }, [items.length])

  const toggleLike = useCallback((id) => {
    setLikes((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }, [])

  const toggleSave = useCallback((id) => {
    setSaves((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }, [])

  useEffect(() => {
    const onWheel = (event) => {
      if (Math.abs(event.deltaY) < 6) return
      event.preventDefault()
      go(event.deltaY > 0 ? 1 : -1)
    }
    const onKey = (event) => {
      if (event.key === 'ArrowDown') { event.preventDefault(); go(1) }
      else if (event.key === 'ArrowUp') { event.preventDefault(); go(-1) }
      else if (event.key.toLowerCase() === 'm') setMuted((value) => !value)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
    }
  }, [go])

  useEffect(() => {
    let touchStartY = 0
    let touchStartX = 0
    let touching = false
    const onStart = (event) => {
      const touch = event.touches[0]
      if (!touch) return
      touching = true
      touchStartY = touch.clientY
      touchStartX = touch.clientX
    }
    const onMove = (event) => {
      if (!touching) return
      const touch = event.touches[0]
      if (!touch) return
      const dy = touchStartY - touch.clientY
      const dx = touchStartX - touch.clientX
      if (Math.abs(dy) < 60 || Math.abs(dy) < Math.abs(dx)) return
      touching = false
      go(dy > 0 ? 1 : -1)
    }
    const onEnd = () => { touching = false }
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('touchend', onEnd)
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
    }
  }, [go])

  return (
    <div className="reels-shell" data-muted={muted ? 'true' : 'false'}>
      <header className="reels-top">
        <a className="reels-back" href="#/" aria-label="返回首页">
          <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
        </a>
        <div className="reels-tabs">
          <span>精选</span>
          <span>关注</span>
          <span className="is-active">推荐</span>
        </div>
        <button
          type="button"
          className="reels-mute"
          onClick={() => setMuted((value) => !value)}
          aria-label={muted ? '取消静音' : '静音'}
        >
          {muted ? (
            <svg viewBox="0 0 24 24"><path d="M5 9v6h4l5 4V5L9 9H5zM17 8l4 8M21 8l-4 8" /></svg>
          ) : (
            <svg viewBox="0 0 24 24"><path d="M5 9v6h4l5 4V5L9 9H5zM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14" /></svg>
          )}
        </button>
      </header>

      <div className="reels-stage">
        {items.map((reel, i) => (
          <ReelItem
            key={reel.id}
            reel={reel}
            active={i === index}
            muted={muted}
            liked={likes.has(reel.id)}
            saved={saves.has(reel.id)}
            onToggleLike={toggleLike}
            onToggleSave={toggleSave}
          />
        ))}
      </div>

      <nav className="reels-pager" aria-hidden="true">
        {items.map((reel, i) => (
          <button
            key={reel.id}
            type="button"
            className={`reels-pager__dot${i === index ? ' is-active' : ''}`}
            onClick={() => setIndex(i)}
            aria-label={`跳转到 ${reel.title}`}
          />
        ))}
      </nav>

      <footer className="reels-hint">
        <span>滚轮 / 上下方向键 / 滑动 切换视频 · 按 M 静音</span>
      </footer>
    </div>
  )
}


