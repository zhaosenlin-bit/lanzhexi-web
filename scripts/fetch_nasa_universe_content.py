from __future__ import annotations

import json
from pathlib import Path

from scrapling.fetchers import Fetcher


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "src" / "data" / "nasa-universe.json"


def clean(text: str) -> str:
    return " ".join(text.replace("\u2019", "'").replace("\u201c", '"').replace("\u201d", '"').split())


def fetch_page(url: str) -> dict:
    response = Fetcher.get(url, timeout=30, stealthy_headers=False)
    paragraphs = [clean(node.text) for node in response.css("main p") if clean(node.text)]
    h2_items = [clean(node.text) for node in response.css("main h2") if clean(node.text)]
    h3_items = [clean(node.text) for node in response.css("main h3") if clean(node.text)]
    return {
        "url": url,
        "title": clean(response.css("title::text").get() or ""),
        "h1": clean(response.css("h1::text").get() or ""),
        "paragraphs": paragraphs,
        "h2": h2_items,
        "h3": h3_items,
    }


def pick(items: list[str], index: int, default: str = "") -> str:
    return items[index] if len(items) > index else default


def main() -> None:
    home = fetch_page("https://science.nasa.gov/")
    universe = fetch_page("https://science.nasa.gov/universe/")
    solar = fetch_page("https://science.nasa.gov/solar-system/")

    data = {
        "meta": {
            "siteTitle": "宇宙探索局",
            "siteSubtitle": "基于 NASA Science 公开页面整理的中文宇宙探索主题站",
            "sourceNote": "以下内容由 Scrapling 抓取 NASA Science 页面后整理为中文阅读版。",
            "sources": [
                {
                    "label": "NASA Science 首页",
                    "url": home["url"],
                    "title": home["title"],
                },
                {
                    "label": "NASA Universe",
                    "url": universe["url"],
                    "title": universe["title"],
                },
                {
                    "label": "NASA Solar System Exploration",
                    "url": solar["url"],
                    "title": solar["title"],
                },
            ],
        },
        "hero": {
            "eyebrow": "NASA Science 数据驱动",
            "title": "欢迎进入宇宙探索局",
            "description": "探索宇宙，了解宇宙的历史、组成，以及太阳系之外的世界。",
            "detail": clean(pick(universe["paragraphs"], 0)),
            "primaryAction": "开始探索",
            "secondaryAction": "查看太阳系事实",
            "sourceUrl": universe["url"],
        },
        "topics": [
            {
                "title": "系外行星",
                "description": "太阳系之外的世界，提醒我们宇宙中并不只有一套行星系统。",
                "sourceText": clean(pick(universe["paragraphs"], 1)),
            },
            {
                "title": "恒星",
                "description": "由炽热气体组成的恒星可以燃烧数百万年到数十亿年，是宇宙中的能量引擎。",
                "sourceText": clean(pick(universe["paragraphs"], 2)),
            },
            {
                "title": "黑洞",
                "description": "黑洞的引力强大到连光都无法逃脱，是宇宙中最神秘的极端天体之一。",
                "sourceText": clean(pick(universe["paragraphs"], 3)),
            },
            {
                "title": "星系",
                "description": "恒星、行星以及巨大的气体尘埃云，在引力作用下组成了庞大的星系结构。",
                "sourceText": clean(pick(universe["paragraphs"], 4)),
            },
        ],
        "stats": [
            {
                "value": "8",
                "label": "行星",
                "description": "我们的太阳系拥有 8 颗行星，以及 5 颗已正式命名的矮行星。",
                "sourceText": clean(pick(solar["paragraphs"], 1)),
            },
            {
                "value": "约140万",
                "label": "小行星",
                "description": "NASA 页面提到，太阳系中大约有 140 万颗小行星，以及约 4000 颗彗星。",
                "sourceText": clean(pick(solar["paragraphs"], 2)),
            },
            {
                "value": "数百",
                "label": "卫星",
                "description": "太阳系拥有数量庞大的天然卫星，它们在大小、形状和环境上差异巨大。",
                "sourceText": clean(pick(solar["paragraphs"], 3)),
            },
            {
                "value": "2.3亿年",
                "label": "银河公转周期",
                "description": "我们的太阳系绕银河中心公转一周，大约需要 2.3 亿年。",
                "sourceText": clean(pick(solar["paragraphs"], 5)),
            },
        ],
        "solarFacts": [
            {
                "title": "太阳系成员",
                "description": "太阳系包括太阳、8 颗行星、5 颗已正式命名的矮行星、数百颗卫星，以及成千上万的小行星和彗星。",
                "sourceText": clean(pick(solar["paragraphs"], 11)),
            },
            {
                "title": "太阳系的位置",
                "description": "太阳位于银河系的猎户臂，也叫猎户支臂，夹在人马臂和英仙臂之间。",
                "sourceText": clean(pick(solar["paragraphs"], 12)),
            },
            {
                "title": "多样的大气世界",
                "description": "太阳系中的许多世界都有各自不同类型的大气层，展现出丰富的环境差异。",
                "sourceText": clean(pick(solar["paragraphs"], 7)),
            },
            {
                "title": "带环的天体",
                "description": "四颗巨行星，以及至少一颗小行星，都拥有环系统。",
                "sourceText": clean(pick(solar["paragraphs"], 8)),
            },
        ],
        "discoveries": [
            {
                "title": "韦布望远镜继续追踪极端行星命运",
                "description": "NASA 首页强调，韦布正在研究一颗行星如何在其恒星死亡后幸存下来，展示了恒星演化对行星系统的深远影响。",
                "sourceText": clean(pick(home["h3"], 3)),
            },
            {
                "title": "TESS 用新的方式识别行星系统",
                "description": "NASA 的 TESS 任务正在帮助科学家以新的路径发现行星系统，让我们更接近理解宇宙中行星分布的全貌。",
                "sourceText": clean(pick(home["h3"], 4)),
            },
            {
                "title": "Swift 望远镜 21 年后仍在持续产出科学成果",
                "description": "Swift 最初只计划执行两年任务，但在 21 年后，它依然持续观测伽马暴、彗星、活动星系和更多宇宙现象。",
                "sourceText": clean(pick(universe["paragraphs"], 10)),
            },
        ],
        "briefings": [
            {
                "title": "Swift 望远镜仍在轨运行",
                "description": "NASA 表示，由于太阳活动增强，Swift 的轨道正在快速衰减，但它仍在继续产出多波段科学数据。",
                "sourceText": clean(pick(universe["paragraphs"], 5)),
            },
            {
                "title": "Psyche 探测器完成火星借力飞行",
                "description": "Psyche 探测器已成功掠过火星，加速驶向主小行星带，目标是 2029 年抵达富金属小行星灵神星。",
                "sourceText": clean(pick(solar["paragraphs"], 16)),
            },
            {
                "title": "2026 天空观测提示",
                "description": "NASA 持续发布 skywatching 提示，帮助普通观测者跟上金星、木星、月亮与深空目标的出现节奏。",
                "sourceText": clean(pick(solar["paragraphs"], 15)),
            },
        ],
    }

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote NASA universe content to {OUTPUT}")


if __name__ == "__main__":
    main()
