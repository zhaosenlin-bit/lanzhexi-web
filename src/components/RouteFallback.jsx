import './RouteFallback.css'

export default function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      <div className="route-fallback__pulse" />
      <p className="route-fallback__text">{"正在加载场景..."}</p>
    </div>
  )
}
