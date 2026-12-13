#!/usr/bin/env python3
"""Generate static, share-preview-ready article pages for RSS-imported news.

The pages use only the headline, short RSS summary, source link, date and
publisher-provided image URL. They do not reproduce full publisher articles.
"""
from __future__ import annotations

import html
import json
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
NEWS_FILE = ROOT / "news.json"
ARTICLES_DIR = ROOT / "articles"
BASE = "https://mdsaimoon518-ship-it.github.io/BD-Barguna-News/"


def esc(value: object) -> str:
    return html.escape(str(value or ""), quote=True)


def make_page(item: dict) -> str:
    slug = str(item.get("slug") or "").strip()
    title = str(item.get("title") or "সংবাদ").strip()
    category = str(item.get("category") or "সংবাদ").strip()
    summary = str(item.get("summary") or "").strip()[:600]
    source = str(item.get("source") or "মূল সংবাদমাধ্যম").strip()
    source_url = str(item.get("url") or "").strip()
    image = str(item.get("image") or "").strip()
    if image and not image.startswith(("https://", "http://")):
        image = BASE + image.lstrip("/")
    canonical = BASE + "articles/" + quote(slug, safe="") + ".html"
    date = str(item.get("date") or "").strip()
    description = summary or f"{category} বিভাগের সর্বশেষ সংবাদ Barguna Voice-এ পড়ুন।"
    image_meta = f'<meta property="og:image" content="{esc(image)}">\\n<meta name="twitter:image" content="{esc(image)}">' if image else ""
    image_html = f'<img class="hero" src="{esc(image)}" alt="{esc(title)}">' if image else ""
    source_html = (f'<p class="source">সূত্র: {esc(source)} · '
                   f'<a href="{esc(source_url)}" target="_blank" rel="noopener noreferrer">মূল সংবাদমাধ্যমে বিস্তারিত পড়ুন</a></p>') if source_url.startswith(("https://", "http://")) else f'<p class="source">সূত্র: {esc(source)}</p>'
    schema = json.dumps({
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        "mainEntityOfPage": {"@type": "WebPage", "@id": canonical},
        "headline": title[:110],
        "description": description,
        "image": [image] if image else [],
        "datePublished": date or None,
        "dateModified": date or None,
        "articleSection": category,
        "inLanguage": "bn-BD",
        "author": {"@type": "Organization", "name": "Barguna Voice"},
        "publisher": {"@type": "NewsMediaOrganization", "name": "Barguna Voice", "url": BASE},
    }, ensure_ascii=False).replace("<", "\\u003c")
    return f'''<!doctype html>
<html lang="bn"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="index,follow,max-image-preview:large">
<title>{esc(title)} | Barguna Voice</title>
<meta name="description" content="{esc(description)}">
<link rel="canonical" href="{esc(canonical)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Barguna Voice">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:url" content="{esc(canonical)}">
{image_meta}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(description)}">
<meta property="article:section" content="{esc(category)}">
<meta property="article:published_time" content="{esc(date)}">
<script type="application/ld+json">{schema}</script>
<style>
*{{box-sizing:border-box}}body{{margin:0;background:#f4f6f9;color:#202936;font-family:Arial,"Noto Sans Bengali",sans-serif;line-height:1.85}}
header{{background:#fff;color:#a30d25;padding:14px 5vw;border-bottom:4px solid #a30d25}}header a{{color:#a30d25;text-decoration:none;font-size:28px;font-weight:900;display:flex;align-items:center;gap:12px}}header img{{width:58px;height:58px;object-fit:contain}}header .tagline{{font-size:13px;color:#555;font-weight:500;margin:2px 0 0}}
main{{max-width:850px;margin:22px auto;padding:24px;background:#fff;border:1px solid #e6e9ef;border-radius:12px}}
.category{{color:#b5122b;font-weight:800}}h1{{font-size:clamp(26px,5vw,38px);line-height:1.5;margin:10px 0}}
.meta,.source{{color:#667085;font-size:14px}}.hero{{display:block;width:100%;max-height:480px;object-fit:contain;margin:20px 0;border-radius:8px;background:#f7f7f7}}
.story{{font-size:19px;white-space:pre-wrap}}.source a{{color:#b5122b;font-weight:700}}
.share{{display:inline-block;background:#1877f2;color:white;padding:10px 16px;border-radius:6px;text-decoration:none;font-weight:700;margin-top:14px}}footer{{margin:24px auto 0;padding:16px 8px;border-top:3px double #a30d25;text-align:center;color:#333;font-size:13px}}footer strong{{display:block;color:#a30d25;font-size:18px}}@media print{{@page{{size:A4 portrait;margin:14mm}}html,body{{background:#fff!important;color:#111!important}}body>header{{display:block!important;visibility:visible!important;position:relative!important;width:100%!important;min-height:24mm!important;background:#fff!important;color:#a30d25!important;padding:0 0 10px!important;border-bottom:4px double #a30d25!important;break-inside:avoid!important}}body>header a{{display:flex!important;visibility:visible!important;align-items:center!important;color:#a30d25!important;font-size:27px!important;font-weight:900!important}}body>header img{{display:block!important;visibility:visible!important;width:58px!important;height:58px!important;object-fit:contain!important}}body>header .tagline{{display:block!important;visibility:visible!important}}main{{margin:0!important;padding:14px 0!important;max-width:none!important;border:0!important;border-radius:0!important;box-shadow:none!important}}.share{{display:none!important}}footer{{display:block!important;visibility:visible!important}}.hero{{max-height:360px!important}}}}
@media(max-width:600px){{main{{margin:10px;padding:16px;border-radius:0}}.story{{font-size:17px}}}}
</style></head><body><header><a href="{BASE}"><img src="{BASE}images/barguna-voice-logo6.svg?v=20261213" alt="Barguna Voice লোগো"><span>Barguna Voice<div class="tagline">সত্যের সন্ধানে, মানুষের পাশে।</div></span></a></header>
<main><div class="category">{esc(category)}</div><h1>{esc(title)}</h1>
<div class="meta">প্রকাশ: {esc(date)} · Barguna Voice</div>{image_html}
<div class="story">{esc(description)}</div>{source_html}
<a class="share" href="https://www.facebook.com/sharer/sharer.php?u={quote(canonical, safe='')}" target="_blank" rel="noopener noreferrer">Facebook-এ শেয়ার করুন</a>
</main><footer><strong>Barguna Voice</strong>সত্যের সন্ধানে, মানুষের পাশে।<br>প্রকাশক / সম্পাদক: মোঃ সাইমুন মিয়া</footer></body></html>'''


def main() -> None:
    items = json.loads(NEWS_FILE.read_text(encoding="utf-8"))
    if not isinstance(items, list):
        raise ValueError("news.json must contain an array")
    ARTICLES_DIR.mkdir(parents=True, exist_ok=True)
    generated = 0
    for item in items:
        if not isinstance(item, dict) or not item.get("autoImported") or not item.get("slug"):
            continue
        path = ARTICLES_DIR / (str(item["slug"]) + ".html")
        path.write_text(make_page(item), encoding="utf-8")
        generated += 1
    print(f"Generated {generated} RSS article pages with social preview metadata.")


if __name__ == "__main__":
    main()
