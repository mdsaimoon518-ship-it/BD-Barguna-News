#!/usr/bin/env python3
"""Publish newly imported অনুসন্ধান টাইমস articles to its Facebook Page."""
from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PENDING_FILE = ROOT / "facebook_pending.json"
SITE_BASE = "https://mdsaimoon518-ship-it.github.io/BD-Barguna-News"
GRAPH_VERSION = "v27.0"
MAX_POSTS_PER_RUN = 5


def main() -> int:
    page_id = os.environ.get("FACEBOOK_PAGE_ID", "").strip()
    page_token = os.environ.get("FACEBOOK_PAGE_ACCESS_TOKEN", "").strip()
    if not page_id or not page_token:
        print("Facebook auto-share skipped: add FACEBOOK_PAGE_ID and FACEBOOK_PAGE_ACCESS_TOKEN GitHub Actions secrets.")
        return 0

    try:
        pending = json.loads(PENDING_FILE.read_text(encoding="utf-8"))
        if not isinstance(pending, list):
            raise ValueError("facebook_pending.json must contain a JSON array")
    except FileNotFoundError:
        pending = []
    except (json.JSONDecodeError, ValueError) as exc:
        print(f"Cannot safely read Facebook queue: {exc}", file=sys.stderr)
        return 1

    remaining = []
    posted = 0
    for index, item in enumerate(pending):
        if not isinstance(item, dict):
            continue
        if posted >= MAX_POSTS_PER_RUN:
            remaining.extend(pending[index:])
            break

        title = str(item.get("title", "")).strip()
        slug = str(item.get("slug") or item.get("id") or "").strip()
        summary = str(item.get("summary", "")).strip()
        source = str(item.get("source", "অনুসন্ধান টাইমস")).strip()
        if not title or not slug:
            continue

        article_url = SITE_BASE + "/articles/" + urllib.parse.quote(slug, safe="") + ".html"
        message = f"{title}\n\n{summary}\n\nসূত্র: {source}\nসম্পূর্ণ সংবাদ: {article_url}"
        endpoint = f"https://graph.facebook.com/{GRAPH_VERSION}/{page_id}/feed"
        data = urllib.parse.urlencode({
            "message": message,
            "link": article_url,
            "access_token": page_token,
        }).encode("utf-8")
        request = urllib.request.Request(endpoint, data=data, method="POST")
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                result = json.loads(response.read().decode("utf-8"))
            if not result.get("id"):
                raise RuntimeError(f"Facebook API returned no post id: {result}")
            posted += 1
            print(f"Published to Facebook: {title} ({result['id']})")
        except urllib.error.HTTPError as exc:
            # Show Meta's diagnostic fields, but never print request data or access tokens.
            try:
                payload = json.loads(exc.read().decode("utf-8"))
                error = payload.get("error", {}) if isinstance(payload, dict) else {}
                details = {
                    key: error.get(key)
                    for key in ("message", "type", "code", "error_subcode", "fbtrace_id")
                    if error.get(key) is not None
                }
                diagnostic = json.dumps(details, ensure_ascii=False) if details else "Meta returned no readable error details."
            except (UnicodeDecodeError, json.JSONDecodeError):
                diagnostic = "Meta returned an unreadable error response."
            print(f"Facebook publish failed for '{title}': HTTP {exc.code}; {diagnostic}", file=sys.stderr)
            remaining.append(item)
            remaining.extend(pending[index + 1:])
            PENDING_FILE.write_text(json.dumps(remaining, ensure_ascii=False, indent=2) + "\\n", encoding="utf-8")
            return 1
        except Exception as exc:
            print(f"Facebook publish failed for '{title}': {type(exc).__name__}: {exc}", file=sys.stderr)
            remaining.append(item)
            remaining.extend(pending[index + 1:])
            PENDING_FILE.write_text(json.dumps(remaining, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            return 1

    PENDING_FILE.write_text(json.dumps(remaining, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Facebook posts published: {posted}; waiting in queue: {len(remaining)}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
