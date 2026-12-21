#!/usr/bin/env python3
"""Sync blog posts in _posts/ to Dev.to.

For every post it finds the matching Dev.to article (published or draft),
by canonical URL first and then by title. It sets the article's title, body,
tags and canonical URL from the blog and publishes it. A post with no match
on Dev.to is created as a new published article.

Safe to run again: an article that already matches the blog is skipped.

Env:
  DEVTO_API_KEY  Dev.to API key (required)
  DRY_RUN        "true" to only log what would change
  SITE_URL       blog base URL (default https://seithx.github.io)
  POSTS_DIR      default _posts
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

API = "https://dev.to/api"
SITE_URL = os.environ.get("SITE_URL", "https://seithx.github.io").rstrip("/")
POSTS_DIR = Path(os.environ.get("POSTS_DIR", "_posts"))
DRY_RUN = os.environ.get("DRY_RUN", "").lower() in ("1", "true", "yes")
KEY = os.environ.get("DEVTO_API_KEY", "").strip()
WRITE_GAP = 6  # seconds between writes, to stay under Dev.to rate limits

HEADERS = {
    "api-key": KEY,
    "Accept": "application/vnd.forem.api-v1+json",
    "Content-Type": "application/json",
    "User-Agent": "blog-devto-sync/1.0",
}


def api(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    for attempt in range(6):
        req = urllib.request.Request(API + path, data=data, method=method, headers=HEADERS)
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                raw = r.read()
                return json.loads(raw) if raw else None
        except urllib.error.HTTPError as e:
            text = e.read().decode(errors="replace")[:500]
            if e.code == 429 or e.code >= 500:
                wait = int(e.headers.get("Retry-After") or 0) or 15 * (attempt + 1)
                print(f"  [WAIT] HTTP {e.code} on {method} {path}, retrying in {wait}s")
                time.sleep(wait)
                continue
            raise RuntimeError(f"HTTP {e.code} on {method} {path}: {text}") from None
    raise RuntimeError(f"Gave up on {method} {path} after retries")


def parse_post(path):
    text = path.read_text(encoding="utf-8")
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n?", text, re.S)
    fm, body = (m.group(1), text[m.end():]) if m else ("", text)
    meta = {}
    for line in fm.splitlines():
        km = re.match(r"^([A-Za-z_]+):\s*(.*)$", line)
        if km:
            meta[km.group(1)] = km.group(2).strip()

    title = meta.get("title", "")
    if len(title) >= 2 and title[0] == title[-1] and title[0] in "\"'":
        q = title[0]
        title = title[1:-1]
        title = title.replace('\\"', '"') if q == '"' else title.replace("''", "'")

    tags = []
    raw_tags = meta.get("tags", "").strip("[]")
    for t in raw_tags.split(","):
        t = re.sub(r"[^a-z0-9]", "", t.strip().strip("\"'").lower())
        if t and t not in tags:
            tags.append(t[:30])
    tags = tags[:4]  # Dev.to allows 4 tags, letters and digits only

    fname = path.name
    fdate = fname[:10]
    date = (meta.get("date") or fdate)[:10]
    slug = fname[11:].rsplit(".", 1)[0]
    y, mo, d = date.split("-")
    url = f"{SITE_URL}/{y}/{mo}/{d}/{slug}.html"

    # Drop any Liquid tags, and make site-relative links absolute.
    body = re.sub(r"{%.*?%}", "", body, flags=re.S)
    body = re.sub(r"{{.*?}}", "", body, flags=re.S)
    body = re.sub(r"\]\((/[^)]*)\)", lambda mm: f"]({SITE_URL}{mm.group(1)})", body)
    body = body.strip() + "\n"
    return {"file": fname, "title": title, "tags": tags, "url": url, "body": body}


def norm_url(u):
    u = (u or "").strip().lower()
    u = re.sub(r"^https?://(www\.)?", "", u)
    u = u.split("?")[0].split("#")[0].rstrip("/")
    return re.sub(r"\.html$", "", u)


def same_tags(a, b):
    # Dev.to maps some tags to an alias (agent -> agents), so ignore plurals.
    return sorted(t.rstrip("s") for t in (a or [])) == sorted(t.rstrip("s") for t in (b or []))


def norm_title(t):
    return re.sub(r"[^a-z0-9]", "", (t or "").lower())


def fetch_my_articles():
    out, page = [], 1
    while True:
        batch = api("GET", f"/articles/me/all?page={page}&per_page=100")
        if not batch:
            return out
        out.extend(batch)
        page += 1


def main():
    if not KEY:
        print("[ERROR] DEVTO_API_KEY is empty. Add the repo secret DEVTO_API_KEY.")
        return 1

    posts = sorted((parse_post(p) for p in POSTS_DIR.glob("*.md")), key=lambda p: p["file"])
    try:
        articles = fetch_my_articles()
    except RuntimeError as e:
        print(f"[ERROR] Could not read your Dev.to articles: {e}")
        return 1
    pub = sum(1 for a in articles if a.get("published"))
    print(f"Blog posts: {len(posts)} | Dev.to articles: {len(articles)} ({pub} published, {len(articles) - pub} drafts)")
    print(f"Mode: {'DRY RUN (no changes)' if DRY_RUN else 'LIVE'}\n")

    by_url, by_title = {}, {}
    for a in sorted(articles, key=lambda a: not a.get("published")):  # published first
        by_url.setdefault(norm_url(a.get("canonical_url")), []).append(a)
        by_title.setdefault(norm_title(a.get("title")), []).append(a)

    used = set()
    counts = {"skip": 0, "update": 0, "publish": 0, "create": 0, "error": 0}
    first_write = True
    for p in posts:
        cands = [a for a in by_url.get(norm_url(p["url"]), []) if a["id"] not in used]
        how = "url"
        if not cands:
            cands = [a for a in by_title.get(norm_title(p["title"]), []) if a["id"] not in used]
            how = "title"
        art = cands[0] if cands else None
        if len(cands) > 1:
            print(f"  [NOTE] {p['file']}: {len(cands)} Dev.to matches, using id {art['id']}; others left as they are: {[a['id'] for a in cands[1:]]}")

        payload = {
            "title": p["title"],
            "body_markdown": p["body"],
            "published": True,
            "canonical_url": p["url"],
        }
        if p["tags"]:  # posts without tags keep whatever tags Dev.to has
            payload["tags"] = p["tags"]

        if art:
            used.add(art["id"])
            same = (
                art.get("published")
                and (art.get("title") or "") == p["title"]
                and (art.get("body_markdown") or "").strip() == p["body"].strip()
                and norm_url(art.get("canonical_url")) == norm_url(p["url"])
                and (not p["tags"] or same_tags(art.get("tag_list"), p["tags"]))
            )
            if same:
                counts["skip"] += 1
                print(f"[SKIP]    {p['file']} (id {art['id']}, already matches)")
                continue
            diff = [k for k, bad in (
                ("published", not art.get("published")),
                ("title", (art.get("title") or "") != p["title"]),
                ("body", (art.get("body_markdown") or "").strip() != p["body"].strip()),
                ("canonical", norm_url(art.get("canonical_url")) != norm_url(p["url"])),
                ("tags", bool(p["tags"]) and not same_tags(art.get("tag_list"), p["tags"])),
            ) if bad]
            if "tags" in diff:
                print(f"          tags on Dev.to {sorted(art.get('tag_list') or [])} vs blog {sorted(p['tags'])}")
            if "title" in diff:
                print(f"          title on Dev.to {art.get('title')!r}")
            if "body" in diff and art.get("published"):
                a_b, p_b = (art.get("body_markdown") or "").strip(), p["body"].strip()
                i = next((n for n, (x, y) in enumerate(zip(a_b, p_b)) if x != y), min(len(a_b), len(p_b)))
                print(f"          body differs at char {i}: Dev.to {a_b[max(0,i-40):i+40]!r} | blog {p_b[max(0,i-40):i+40]!r}")
            action = "update" if art.get("published") else "publish"
            print(f"[{action.upper():7}] {p['file']} -> id {art['id']} (matched by {how}, was {'published' if art.get('published') else 'draft'}; differs: {', '.join(diff)})")
        else:
            action = "create"
            print(f"[CREATE]  {p['file']} (no match on Dev.to)")

        if DRY_RUN:
            counts[action] += 1
            continue
        if not first_write:
            time.sleep(WRITE_GAP)
        first_write = False
        try:
            if art:
                res = api("PUT", f"/articles/{art['id']}", {"article": payload})
            else:
                res = api("POST", "/articles", {"article": payload})
            counts[action] += 1
            print(f"          ok: {res.get('url')}")
        except RuntimeError as e:
            counts["error"] += 1
            print(f"  [ERROR] {p['file']}: {e}")

    left = [a for a in articles if a["id"] not in used]
    if left:
        print(f"\nDev.to articles with no blog post (left as they are): {len(left)}")
        for a in left:
            print(f"  - id {a['id']} | {'published' if a.get('published') else 'draft'} | {a.get('title')}")

    print("\nSummary: " + ", ".join(f"{k}={v}" for k, v in counts.items()))
    return 1 if counts["error"] else 0


if __name__ == "__main__":
    sys.exit(main())
