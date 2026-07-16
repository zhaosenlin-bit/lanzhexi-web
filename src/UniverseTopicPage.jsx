import './universe-topic.css'

const topicDetails = {
  exoplanets: {
    title: '系外行星',
    eyebrow: 'NASA Universe 专题',
    intro: '系外行星是太阳系之外围绕其他恒星运行的世界。它们让我们知道，宇宙中并不只有一套行星系统。',
    highlight: '重点理解：寻找“第二个地球”为什么难，以及科学家如何通过恒星亮度变化发现远方行星。',
    bullets: [
      '常见发现方法是凌日法：行星从恒星前方经过时，会让恒星亮度轻微下降。',
      '有些系外行星非常靠近母恒星，温度极高；也有一些位于可能存在液态水的区域。',
      '研究系外行星有助于理解行星如何形成，以及生命存在需要哪些条件。',
    ],
    question: '如果你是任务指挥官，你会优先寻找“适合居住”还是“极端环境”的系外行星？',
  },
  stars: {
    title: '恒星',
    eyebrow: 'NASA Universe 专题',
    intro: '恒星是由炽热气体组成的发光天体。它们通过核心聚变释放能量，是宇宙中的“发动机”。',
    highlight: '重点理解：恒星不是永远不变的，它们也会诞生、演化、膨胀，最后走向不同结局。',
    bullets: [
      '太阳就是一颗恒星，但宇宙中还有比太阳更大、更热、更亮的恒星。',
      '恒星颜色与温度有关，偏蓝通常更热，偏红通常更冷。',
      '恒星死亡后，可能留下白矮星、中子星，甚至黑洞。',
    ],
    question: '观星时先认识恒星颜色和亮度，会帮助你更快理解夜空结构。',
  },
  'black-holes': {
    title: '黑洞',
    eyebrow: 'NASA Universe 专题',
    intro: '黑洞是引力极强的天体，强到连光都无法逃脱。它们不是“宇宙洞口”，而是极端致密的物质状态。',
    highlight: '重点理解：我们通常看不见黑洞本身，而是通过它对周围恒星、气体和光线的影响来研究它。',
    bullets: [
      '黑洞附近的物质会形成炽热的吸积盘，释放强烈辐射。',
      '恒星级黑洞通常来自大质量恒星坍缩，超大质量黑洞则常位于星系中心。',
      '黑洞能扭曲时空，是理解极端引力环境的重要对象。',
    ],
    question: '黑洞虽然“黑”，但它周围往往是宇宙中最亮、最激烈的区域之一。',
  },
  galaxies: {
    title: '星系',
    eyebrow: 'NASA Universe 专题',
    intro: '星系是由恒星、行星、气体、尘埃和暗物质组成的大型系统，它们在引力作用下聚集在一起。',
    highlight: '重点理解：地球、太阳系、银河系只是宇宙层级结构中的一小部分。',
    bullets: [
      '银河系就是我们所在的星系，太阳位于银河系的一条旋臂附近。',
      '有些星系是旋涡状，有些呈椭圆状，还有一些因碰撞而形态混乱。',
      '研究星系能帮助我们理解宇宙的大尺度结构和演化历史。',
    ],
    question: '当你从“地球”抬头看到“银河”，其实是在观察自己所在星系的一部分。',
  },
}

function UniverseTopicPage({ slug }) {
  const topic = topicDetails[slug] ?? topicDetails.exoplanets

  return (
    <div className="topic-page">
      <div className="page-overlay" />
      <main className="topic-page__main">
        <a className="topic-page__back" href="#overview">
          ← 返回首页专题区
        </a>

        <section className="topic-hero glass-card">
          <p className="section-eyebrow">{topic.eyebrow}</p>
          <h1>{topic.title}</h1>
          <p className="topic-hero__intro">{topic.intro}</p>
          <div className="topic-hero__actions">
            <a className="primary-button" href="#/explore">
              去 3D 探索
            </a>
            <a className="secondary-button" href="https://science.nasa.gov/universe/" target="_blank" rel="noreferrer">
              查看 NASA Universe
            </a>
          </div>
        </section>

        <section className="topic-layout">
          <article className="glass-card topic-panel">
            <span className="card-tag">核心理解</span>
            <h2>这一页要记住什么？</h2>
            <p>{topic.highlight}</p>
          </article>

          <article className="glass-card topic-panel">
            <span className="card-tag">知识点</span>
            <h2>三条快速认识</h2>
            <ul className="topic-points">
              {topic.bullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="glass-card topic-panel topic-panel--wide">
            <span className="card-tag">观察提示</span>
            <h2>给学生展示时可以怎么讲</h2>
            <p>{topic.question}</p>
            <p className="topic-note">
              这四个专题现在都支持点击进入，后面我们还可以继续给每个专题补图片、NASA 数据卡或小游戏入口。
            </p>
          </article>
        </section>
      </main>
    </div>
  )
}

export default UniverseTopicPage
