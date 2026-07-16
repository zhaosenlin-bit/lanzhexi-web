import { useEffect, useRef, useState } from "react"

export default function BGM() {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return undefined
    audio.loop = true
    audio.preload = "auto"
    const tryPlay = async () => {
      try {
        await audio.play()
        setPlaying(true)
      } catch {
        setPlaying(false)
      }
    }
    tryPlay()
    const onInteract = () => {
      if (audio.paused) {
        tryPlay()
      }
      window.removeEventListener("pointerdown", onInteract)
      window.removeEventListener("keydown", onInteract)
    }
    window.addEventListener("pointerdown", onInteract, { once: true, passive: true })
    window.addEventListener("keydown", onInteract, { once: true })
    return () => {
      window.removeEventListener("pointerdown", onInteract)
      window.removeEventListener("keydown", onInteract)
    }
  }, [])

  const togglePlay = async () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      try {
        await audio.play()
        setPlaying(true)
      } catch {
        setPlaying(false)
      }
    } else {
      audio.pause()
      setPlaying(false)
    }
  }

  const toggleMute = () => {
    const audio = audioRef.current
    if (!audio) return
    audio.muted = !audio.muted
    setMuted(audio.muted)
  }

  return (
    <>
      <audio
        ref={audioRef}
        src="/bgm/leberch-space-440026.mp3"
        loop
        preload="auto"
        onError={() => setPlaying(false)}
      />
      <div className="bgm-dock" role="region" aria-label="背景音乐控制">
        <button
          type="button"
          className="bgm-dock__btn"
          onClick={togglePlay}
          aria-pressed={playing}
          aria-label={playing ? "暂停背景音乐" : "播放背景音乐"}
          title={playing ? "暂停" : "播放"}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
          )}
        </button>
        <button
          type="button"
          className="bgm-dock__btn bgm-dock__btn--mute"
          onClick={toggleMute}
          aria-pressed={muted}
          aria-label={muted ? "取消静音" : "静音"}
          title={muted ? "取消静音" : "静音"}
        >
          {muted ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9v6h4l5 4V5L9 9H5zM17 8l4 8M21 8l-4 8" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9v6h4l5 4V5L9 9H5zM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14" /></svg>
          )}
        </button>
      </div>
    </>
  )
}
