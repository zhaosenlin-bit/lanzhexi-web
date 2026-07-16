import { Suspense, lazy, useEffect, useRef, useState } from "react"
import "./App.css"
import ClickEffect from "./components/ClickEffect.jsx"
import BGM from "./components/BGM.jsx"
import "./components/BGM.css"
import ErrorBoundary from "./components/ErrorBoundary.jsx"
import RouteFallback from "./components/RouteFallback.jsx"

const MarsMissionFlow = lazy(() => import("./components/MarsMissionFlow.jsx"))
const ExplorePage = lazy(() => import("./ExplorePage.jsx"))
const SkywatchGuide = lazy(() => import("./SkywatchGuide.jsx"))
const UniverseTopicPage = lazy(() => import("./UniverseTopicPage.jsx"))
const ReelsPage = lazy(() => import("./components/reels/ReelsPage.jsx"))

function useHashRoute() {
  const [hash, setHash] = useState(typeof window !== "undefined" ? window.location.hash || "#/" : "#/")
  useEffect(() => {
    const onChange = () => setHash(window.location.hash || "#/")
    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
  }, [])
  return hash
}

const heroVideos = [
  { label: "planet-definition", url: "https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/w/WhatIsAPlanet1-1.m4v", poster: "https://images-assets.nasa.gov/image/PIA12348/PIA12348~medium.jpg" },
  { label: "exoplanets-30y", url: "https://assets.science.nasa.gov/content/dam/science/astro/exo-explore/2023/09/t/Thumb_Exoplanet_discovery-1.mp4", poster: "https://images-assets.nasa.gov/image/PIA22081/PIA22081~medium.jpg" },
  { label: "curiosity", url: "https://assets.science.nasa.gov/content/dam/science/psd/mars/downloadable_items/30122_msl20110624_MSLanimFULL-640.mp4", poster: "https://images-assets.nasa.gov/image/PIA16239/PIA16239~medium.jpg" },
  { label: "climate-spiral", url: "https://assets.science.nasa.gov/content/dam/science/esd/climate/2023/11/GISTEMP_Spiral_60sec_F-1.m4v", poster: "https://images-assets.nasa.gov/image/PIA24330/PIA24330~medium.jpg" },
]

const homeButtons = [
  { label: "进入竖屏精选", href: "#/reels" },
  { label: "开始 3D 探索", href: "#/explore" },
  { label: "观星指南", href: "#/skywatch" },
]

const navLinks = [
  { label: "精选", href: "#/reels" },
  { label: "3D 探索", href: "#/explore" },
  { label: "观星指南", href: "#/skywatch" },
  { label: "宇宙专题", href: "#/topic/exoplanets" },
]

function isLikelyMobile() {
  if (typeof window === "undefined") return false
  return window.matchMedia("(max-width: 820px)").matches || (navigator.connection && navigator.connection.saveData === true)
}

function MenuIcon({ open }) {
  return (
    <span className="hero-menu-icon" aria-hidden="true">
      <svg className={`hero-menu-svg hero-menu-svg--menu ${open ? "is-hidden" : "is-visible"}`} viewBox="0 0 24 24">
        <path d="M4 7H20M4 12H20M4 17H20" />
      </svg>
      <svg className={`hero-menu-svg hero-menu-svg--close ${open ? "is-visible" : "is-hidden"}`} viewBox="0 0 24 24">
        <path d="M6 6L18 18M18 6L6 18" />
      </svg>
    </span>
  )
}

function HomePage() {
  const [activeVideo, setActiveVideo] = useState(0)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [videosEnabled, setVideosEnabled] = useState(true)
  const videoRef = useRef(null)
  const isDarkContent = activeVideo === 2

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (media.matches || isLikelyMobile()) {
      setVideosEnabled(false)
      return undefined
    }
    const timer = window.setInterval(() => {
      setActiveVideo((current) => (current + 1) % heroVideos.length)
    }, 8000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [isMenuOpen])

  const activeItem = heroVideos[activeVideo]

  return (
    <div className="app-shell">
      <section className="hero-shell">
        <div className="hero-video-stack" aria-hidden="true">
          {heroVideos.map((item, index) => (
            <img
              key={"p" + index}
              className={`hero-video ${index === activeVideo ? "is-active" : ""}`}
              src={item.poster}
              alt=""
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={index === 0 ? "high" : "low"}
            />
          ))}
          {videosEnabled ? (
            <video
              key={activeItem.url}
              ref={videoRef}
              className="hero-video is-active hero-video--html"
              autoPlay muted loop playsInline preload="metadata"
              poster={activeItem.poster}
              src={activeItem.url}
            />
          ) : null}
        </div>
        <div className="hero-vignette" />
        <button
          type="button"
          className={"hero-video-toggle" + (videosEnabled ? " is-on" : "")}
          onClick={() => setVideosEnabled((v) => !v)}
          aria-pressed={videosEnabled}
        >
          {videosEnabled ? "关闭背景视频" : "开启背景视频"}
        </button>
        <div className="hero-grain" />
        <div className="hero-content">
          <header className="hero-nav">
            <a className="hero-brand" href="#">
              <span className="hero-brand__logo">{"宇宙探索局"}</span>
              <span className="hero-brand__sub">{"NASA 官方历史视频背景版"}</span>
            </a>
            <nav className="hero-nav__desktop liquid-glass" aria-label="nav">
              {navLinks.map((item) => (<a key={item.href} href={item.href} className="hero-nav__link">{item.label}</a>))}
              <a href="#/reels" className="hero-nav__button">{"开始观看"}</a>
            </nav>
            <button
              className="hero-nav__mobile liquid-glass"
              type="button"
              aria-label={isMenuOpen ? "close" : "open"}
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((v) => !v)}
            >
              <MenuIcon open={isMenuOpen} />
            </button>
          </header>
          <div className={`hero-main ${isDarkContent ? "hero-content--dark" : ""}`}>
            <div className="hero-copy hero-copy--minimal">
              <h1 className="hero-title">
                {"从星空探索开始"}
                <br />
                {"把火星任务玩出来"}
              </h1>
              <p className="hero-summary hero-summary--minimal">{"NASA 官方历史视频 · 3D 探索 · 火星基地任务"}</p>
              <div className="hero-button-stack">
                {homeButtons.map((item, index) => (
                  <a key={item.href} href={item.href} className={`hero-cta ${index === 0 ? "hero-cta--primary" : "hero-cta--ghost"}`}>{item.label}</a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function RouteOutlet({ route }) {
  if (route === "#/explore") return <ExplorePage />
  if (route === "#/mars") return <MarsMissionFlow />
  if (route === "#/skywatch") return <SkywatchGuide />
  if (route === "#/reels") return <ReelsPage />
  if (route.startsWith("#/topic/")) {
    const slug = decodeURIComponent(route.replace("#/topic/", "")) || "exoplanets"
    return <UniverseTopicPage slug={slug} />
  }
  return <HomePage />
}

function App() {
  const route = useHashRoute()
  return (
    <ErrorBoundary key={route}>
      <Suspense fallback={<RouteFallback />}>
        <RouteOutlet route={route} />
      </Suspense>
      <ClickEffect />
      <BGM />
    </ErrorBoundary>
  )
}

export default App



