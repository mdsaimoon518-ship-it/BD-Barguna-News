#!/usr/bin/env python3
"""Import permitted RSS metadata into the Barguna Voice news index.

Only headlines, source names, timestamps and canonical links are published.
Full article text and publisher images are not copied.
"""
from __future__ import annotations

import email.utils
import hashlib
import html
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
NEWS_FILE = ROOT / "news.json"
FACEBOOK_PENDING_FILE = ROOT / "facebook_pending.json"
MAX_ITEMS = 600
PER_FEED_LIMIT = 5
TIMEZONE = ZoneInfo("Asia/Dhaka")

FEEDS = [
    ("প্রথম আলো", "https://www.prothomalo.com/feed/"),
    ("যুগান্তর", "https://www.jugantor.com/feed/rss.xml"),
    ("কালের কণ্ঠ", "https://www.kalerkantho.com/rss.xml"),
    ("জাগো নিউজ ২৪", "https://www.jagonews24.com/rss/rss.xml"),
    ("বাংলানিউজ২৪", "https://www.banglanews24.com/rss/rss.xml"),
    ("The Daily Star", "https://www.thedailystar.net/frontpage/rss.xml"),
]

def local_name(tag: str) -> str:
    return tag.rsplit("}", 1)[-1].lower()

def child_text(node: ET.Element, *names: str) -> str:
    wanted = {n.lower() for n in names}
    for child in list(node):
        if local_name(child.tag) in wanted:
            value = "".join(child.itertext()).strip()
            if value:
                return html.unescape(value)
    return ""

def parse_date(value: str) -> str:
    if value:
        try:
            parsed = email.utils.parsedate_to_datetime(value)
            if parsed.tzinfo is None:
                parsed = parsed.replace(tzinfo=timezone.utc)
            return parsed.astimezone(TIMEZONE).isoformat(timespec="minutes")
        except (TypeError, ValueError, OverflowError):
            try:
                parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
                if parsed.tzinfo is None:
                    parsed = parsed.replace(tzinfo=timezone.utc)
                return parsed.astimezone(TIMEZONE).isoformat(timespec="minutes")
            except ValueError:
                pass
    return datetime.now(TIMEZONE).isoformat(timespec="minutes")

def category_for(title: str, raw_category: str) -> str:
    text = (title + " " + raw_category).lower()
    rules = [
        (("sport", "cricket", "football", "খেলা", "ক্রিকেট", "ফুটবল"), "খেলাধুলা"),
        (("entertain", "movie", "music", "বিনোদন", "সিনেমা"), "বিনোদন"),
        (("business", "econom", "market", "ব্যবসা", "অর্থনীতি", "বাণিজ্য"), "অর্থনীতি"),
        (("world", "international", "বিদেশ", "বিশ্ব", "আন্তর্জাতিক"), "আন্তর্জাতিক"),
        (("politic", "নির্বাচন", "রাজনীতি", "সংসদ", "সরকার"), "রাজনীতি"),
        (("tech", "technology", "প্রযুক্তি", "বিজ্ঞান"), "প্রযুক্তি"),
        (("education", "শিক্ষা", "বিশ্ববিদ্যালয়", "স্কুল"), "শিক্ষা"),
        (("health", "স্বাস্থ্য", "চিকিৎসা", "হাসপাতাল"), "স্বাস্থ্য"),
    ]
    for words, category in rules:
        if any(word in text for word in words):
            return category
    return "জাতীয়"

def fallback_image(category: str) -> str:
    """Return a local editorial placeholder when a feed has no image."""
    value = str(category or "").lower()
    if "বরগুনা" in value or "স্থানীয়" in value:
        return "images/category-barguna.svg"
    if "খেলা" in value:
        return "images/category-sports.svg"
    if "আন্তর্জাতিক" in value or "বিশ্ব" in value:
        return "images/category-world.svg"
    if "জাতীয়" in value or "বাংলাদেশ" in value:
        return "images/category-national.svg"
    return "images/news-placeholder.svg"

def clean_title(value: str) -> str:
    value = re.sub(r"<[^>]+>", " ", html.unescape(value or ""))
    return re.sub(r"\s+", " ", value).strip()[:240]

def clean_feed_text(value: str, limit: int = 6000) -> str:
    value = html.unescape(value or "")
    value = re.sub("<[^>]+>", " ", value)
    value = re.sub(r"\s+", " ", value).strip()
    return value[:limit]

def image_from_entry(entry: ET.Element) -> str:
    for node in entry.iter():
        tag = local_name(node.tag)
        candidate = ""
        if tag == "enclosure" and node.attrib.get("type", "").startswith("image/"):
            candidate = node.attrib.get("url", "")
        elif tag in ("content", "thumbnail") and node.attrib.get("url"):
            candidate = node.attrib.get("url", "")
        if candidate.startswith(("https://", "http://")):
            return candidate
    return ""

def read_feed(name: str, url: str) -> list[dict]:
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "BargunaVoice-RSSBot/1.0 (+https://mdsaimoon518-ship-it.github.io/BD-Barguna-News/)",
                 "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml"}
    )
    with urllib.request.urlopen(request, timeout=25) as response:
        payload = response.read(4_000_000)
    root = ET.fromstring(payload)
    entries = [node for node in root.iter() if local_name(node.tag) in ("item", "entry")]
    output = []
    for entry in entries[:PER_FEED_LIMIT]:
        title = clean_title(child_text(entry, "title"))
        link = child_text(entry, "link")
        if not link:
            for node in list(entry):
                if local_name(node.tag) == "link":
                    link = node.attrib.get("href", "")
                    if link:
                        break
        link = html.unescape(link).strip()
        if not title or not link.startswith(("https://", "http://")):
            continue
        raw_category = child_text(entry, "category")
        published = child_text(entry, "pubDate", "published", "updated", "date")
        description = clean_feed_text(child_text(entry, "description", "summary", "encoded"))
        image_url = image_from_entry(entry)
        item_id = hashlib.sha256(link.encode("utf-8")).hexdigest()[:20]
        summary = description[:420] if description else f"{name}-এ প্রকাশিত সংবাদ।"
        body = description if description else "এই সংবাদটির বিস্তারিত মূল সংবাদমাধ্যমে পড়ুন।"
        output.append({
            "id": "rss-" + item_id,
            "slug": "rss-" + item_id,
            "title": title,
            "category": category_for(title, raw_category),
            "summary": summary,
            "body": body + f"\n\nসূত্র: {name}। সম্পূর্ণ প্রতিবেদন ও হালনাগাদ তথ্যের জন্য মূল সংবাদমাধ্যমের লিংকে যান।",
            "image": image_url or fallback_image(category_for(title, raw_category)),
            "date": parse_date(published),
            "source": name,
            "url": link,
            "autoImported": True,
            "breaking": True,
        })
    return output

def main() -> int:
    try:
        existing = json.loads(NEWS_FILE.read_text(encoding="utf-8"))
        if not isinstance(existing, list):
            raise ValueError("news.json must contain a JSON array")
    except FileNotFoundError:
        existing = []
    except (json.JSONDecodeError, ValueError) as exc:
        print(f"Cannot safely read news.json: {exc}", file=sys.stderr)
        return 1

    known_urls = {str(item.get("url", "")).strip() for item in existing if isinstance(item, dict)}
    known_ids = {str(item.get("id", "")).strip() for item in existing if isinstance(item, dict)}
    imported = []
    failures = []
    for name, url in FEEDS:
        try:
            for item in read_feed(name, url):
                if item["url"] not in known_urls and item["id"] not in known_ids:
                    imported.append(item)
                    known_urls.add(item["url"])
                    known_ids.add(item["id"])
        except Exception as exc:  # one failed publisher must not stop other feeds
            failures.append(f"{name}: {exc}")

    imported.sort(key=lambda item: item["date"], reverse=True)
    combined = imported + [item for item in existing if isinstance(item, dict)]

    try:
        pending = json.loads(FACEBOOK_PENDING_FILE.read_text(encoding="utf-8"))
        if not isinstance(pending, list):
            pending = []
    except (FileNotFoundError, json.JSONDecodeError):
        pending = []
    pending_ids = {str(item.get("id", "")) for item in pending if isinstance(item, dict)}
    pending.extend(item for item in imported if item["id"] not in pending_ids)
    FACEBOOK_PENDING_FILE.write_text(
        json.dumps(pending, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    NEWS_FILE.write_text(
        json.dumps(combined[:MAX_ITEMS], ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Imported {len(imported)} new RSS headlines; total saved: {min(len(combined), MAX_ITEMS)}.")
    if failures:
        print("Feed warnings: " + " | ".join(failures))
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
