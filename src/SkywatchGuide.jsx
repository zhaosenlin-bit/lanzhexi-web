import './App.css'
import './skywatch.css'

const targets = [
  {
    title: '先看月亮',
    time: '入门第一步',
    detail: '月亮最容易找到，也最适合先练习对焦、稳住双手和判断方位。先用肉眼观察，再用双筒镜看月海与明暗边界。',
  },
  {
    title: '再找亮行星',
    time: '日落后 30 分钟',
    detail: '先找最亮的“不太闪”的光点。行星通常比恒星更稳定，适合新手快速建立“天上哪里值得看”的感觉。',
  },
  {
    title: '最后认星群',
    time: '夜色更深时',
    detail: '等天空更暗以后，再去认“夏季大三角”、天鹅座和天蝎座。先认形状，再慢慢记名字，效率最高。',
  },
]

const preparation = [
  '挑一处视野开阔、路灯不太刺眼的位置。',
  '出门前先看天气和云量，别在厚云天硬等。',
  '手机提前调暗亮度，减少白光对夜视的破坏。',
  '第一次观星不要贪多，先锁定 2 到 3 个目标。',
]

const gear = [
  { name: '肉眼', use: '认方向、认亮星、认星座轮廓' },
  { name: '双筒镜', use: '看月面细节、亮星团、木星附近区域' },
  { name: '手机', use: '查星图、记录时间、做简单拍照' },
]

const tips = [
  {
    title: '怎么看得更快',
    detail: '不要一上来就找最难的深空目标。先找月亮，再找最亮的行星，最后才去认星座，这样成功率最高。',
  },
  {
    title: '怎么看得更稳',
    detail: '双手夹紧手肘，身体靠栏杆或墙面，能明显提升双筒镜的稳定度。稳定比放大更重要。',
  },
  {
    title: '怎么看得更久',
    detail: '观星是慢慢适应黑暗的活动。给眼睛 15 分钟，不频繁看手机，能看到的星会越来越多。',
  },
]

function getLunarInfo(date = new Date()) {
  const lunarFormatter = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const solarFormatter = new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })

  const lunarText = lunarFormatter.format(date)
  const solarText = solarFormatter.format(date)

  const isNewMoonLike = /初一/.test(lunarText)
  const isFullMoonLike = /十五|十六/.test(lunarText)
  const isWaxingOrWaningBright = /十三|十四|十五|十六|十七|十八/.test(lunarText)

  let moonAdvice = '月光较温和，适合先认方向，再看亮星和明显星座。'
  let observingSuggestion = '优先看月亮、亮行星和轮廓明显的星群。'

  if (isNewMoonLike) {
    moonAdvice = '接近朔月，夜空更暗，更适合尝试寻找星座和银河方向。'
    observingSuggestion = '今晚适合优先看星座轮廓、银河带和较暗的天区。'
  } else if (isFullMoonLike) {
    moonAdvice = '接近满月，月光很强，深空目标会被压住，但很适合看月面细节。'
    observingSuggestion = '今晚建议主看月亮，顺带观察最亮的行星。'
  } else if (isWaxingOrWaningBright) {
    moonAdvice = '月面较亮，适合观赏明暗交界线附近的坑壁和纹理。'
    observingSuggestion = '今晚先看月面，再切换到亮行星和容易定位的星座。'
  }

  return {
    solarText,
    lunarText,
    moonAdvice,
    observingSuggestion,
  }
}

export default function SkywatchGuide() {
  const lunarInfo = getLunarInfo()

  return (
    <div className="app-shell skywatch-page">
      <div className="page-overlay" />

      <header className="topbar">
        <a className="brand" href="#top">
          <span className="brand-mark">天</span>
          <span className="brand-copy">
            <strong>观星指南</strong>
            <small>结合今日农历，给第一次抬头看夜空的人一份够用的出门版本</small>
          </span>
        </a>

        <nav className="main-nav" aria-label="观星导航">
          <a href="#/skywatch" className="nav-link">今晚看什么</a>
          <a href="#prep" className="nav-link">出门准备</a>
          <a href="#targets" className="nav-link">观察顺序</a>
          <a href="#tips" className="nav-link">入门技巧</a>
        </nav>

        <a className="source-link" href="#/">
          返回首页
        </a>
      </header>

      <main id="top" className="page-main skywatch-main">
        <section className="skywatch-hero">
          <div className="skywatch-hero__copy">
            <p className="eyebrow">Skywatching · 入门版</p>
            <h1 className="hero-title">今晚抬头时，先看见什么</h1>
            <p className="hero-description">
              这不是一份很厚的天文手册，而是一页真正能带出门的观星提示。先帮你找到方向，再帮你建立“看夜空”的节奏。
            </p>

            <div className="skywatch-lunar-card">
              <div className="skywatch-lunar-card__top">
                <span>今日日期</span>
                <strong>{lunarInfo.solarText}</strong>
              </div>
              <div className="skywatch-lunar-card__row">
                <span>今日农历</span>
                <b>{lunarInfo.lunarText}</b>
              </div>
              <div className="skywatch-lunar-card__tips">
                <p>{lunarInfo.moonAdvice}</p>
                <p>{lunarInfo.observingSuggestion}</p>
              </div>
            </div>

            <div className="skywatch-callouts">
              <div className="skywatch-callout">
                <strong>顺序一</strong>
                <span>月亮</span>
              </div>
              <div className="skywatch-callout">
                <strong>顺序二</strong>
                <span>亮行星</span>
              </div>
              <div className="skywatch-callout">
                <strong>顺序三</strong>
                <span>季节星群</span>
              </div>
            </div>
          </div>

          <div className="skywatch-hero__visual">
            <div className="skywatch-window">
              <div className="skywatch-window__moon" />
              <div className="skywatch-window__venus" />
              <div className="skywatch-window__jupiter" />
              <div className="skywatch-window__line skywatch-window__line--a" />
              <div className="skywatch-window__line skywatch-window__line--b" />
              <div className="skywatch-window__line skywatch-window__line--c" />
              <div className="skywatch-window__label skywatch-window__label--moon">月亮</div>
              <div className="skywatch-window__label skywatch-window__label--venus">亮行星</div>
              <div className="skywatch-window__label skywatch-window__label--triangle">夏季大三角</div>
            </div>
          </div>
        </section>

        <section id="targets" className="content-section">
          <div className="section-heading">
            <p className="section-kicker">今晚看什么</p>
            <h2>按这个顺序看，新手最容易有成就感</h2>
          </div>
          <div className="skywatch-target-grid">
            {targets.map((item) => (
              <article key={item.title} className="glass-card skywatch-target-card">
                <p className="card-meta">{item.time}</p>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="prep" className="content-section skywatch-band">
          <div className="section-heading">
            <p className="section-kicker">出门准备</p>
            <h2>把观星这件事，做得像一次顺利的小出行</h2>
          </div>
          <div className="skywatch-prep-grid">
            <article className="glass-card skywatch-checklist">
              <h3>出发前检查</h3>
              <ul>
                {preparation.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>

            <article className="glass-card skywatch-gear">
              <h3>带什么最够用</h3>
              <div className="skywatch-gear-list">
                {gear.map((item) => (
                  <div key={item.name} className="skywatch-gear-item">
                    <strong>{item.name}</strong>
                    <span>{item.use}</span>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>

        <section id="tips" className="content-section">
          <div className="section-heading">
            <p className="section-kicker">入门技巧</p>
            <h2>让今晚的观察更稳、更快、更有收获</h2>
          </div>
          <div className="skywatch-tip-list">
            {tips.map((item) => (
              <article key={item.title} className="glass-card skywatch-tip-card">
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
