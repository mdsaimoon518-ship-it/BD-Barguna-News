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
    description = summary or f"{category} বিভাগের সর্বশেষ সংবাদ অনুসন্ধান টাইমস-এ পড়ুন।"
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
        "author": {"@type": "Organization", "name": "অনুসন্ধান টাইমস"},
        "publisher": {"@type": "NewsMediaOrganization", "name": "অনুসন্ধান টাইমস", "url": BASE},
    }, ensure_ascii=False).replace("<", "\\u003c")
    return f'''<!doctype html>
<html lang="bn"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="index,follow,max-image-preview:large">
<title>{esc(title)} | অনুসন্ধান টাইমস</title>
<meta name="description" content="{esc(description)}">
<link rel="canonical" href="{esc(canonical)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="অনুসন্ধান টাইমস">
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
header{{background:#17212b;color:#fff;padding:15px 5vw}}header a{{color:#fff;text-decoration:none;font-size:24px;font-weight:900}}
main{{max-width:850px;margin:22px auto;padding:24px;background:#fff;border:1px solid #e6e9ef;border-radius:12px}}
.category{{color:#b5122b;font-weight:800}}h1{{font-size:clamp(26px,5vw,38px);line-height:1.5;margin:10px 0}}
.meta,.source{{color:#667085;font-size:14px}}.hero{{display:block;width:100%;max-height:480px;object-fit:contain;margin:20px 0;border-radius:8px;background:#f7f7f7}}
.story{{font-size:19px;white-space:pre-wrap}}.source a{{color:#b5122b;font-weight:700}}
.share{{display:inline-block;background:#1877f2;color:white;padding:10px 16px;border-radius:6px;text-decoration:none;font-weight:700;margin-top:14px}}
@media(max-width:600px){{main{{margin:10px;padding:16px;border-radius:0}}.story{{font-size:17px}}}}
</style></head><body><header><a href="{BASE}">অনুসন্ধান টাইমস</a></header>
<main><div class="category">{esc(category)}</div><h1>{esc(title)}</h1>
<div class="meta">প্রকাশ: {esc(date)} · অনুসন্ধান টাইমস</div>{image_html}
<div class="story">{esc(description)}</div>{source_html}
<a class="share" href="https://www.facebook.com/sharer/sharer.php?u={quote(canonical, safe='')}" target="_blank" rel="noopener noreferrer">Facebook-এ শেয়ার করুন</a>
</main></body></html>'''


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
