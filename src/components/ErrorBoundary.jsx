import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    if (typeof console !== 'undefined' && console.error) {
      console.error('[ErrorBoundary]', error, info?.componentStack || '')
    }
  }

  handleReset = () => {
    this.setState({ error: null })
    if (typeof window !== 'undefined') {
      window.location.hash = '#/'
    }
  }

  render() {
    if (this.state.error) {
      const message = this.state.error?.message || '当前页面发生错误，请重试或返回首页。'
      return (
        <div className="route-fallback route-fallback--error" role="alert">
          <h2>页面加载失败</h2>
          <p>{message}</p>
          <button type="button" className="route-fallback__btn" onClick={this.handleReset}>返回首页</button>
        </div>
      )
    }
    return this.props.children
  }
}
