"""Fetch recent commits from all repos, group by theme, generate blog drafts via Gemini."""
import hashlib
import json
import os
import re
import subprocess
import sys
import time
import urllib.request
import urllib.error
from datetime import datetime, timedelta, timezone

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash")
DRY_RUN = os.environ.get("DRY_RUN", "") == "1"  # no Gemini calls, no file writes
GH_TOKEN = os.environ.get("GH_TOKEN", "")
OWNER = "Seithx"
MARKER_FILE = ".last_draft_gen"
DRAFTS_DIR = "drafts"

# Repos to skip (blog itself, profile, forks, personal-only)
SKIP_REPOS = {
    "Seithx.github.io",
    "Seithx",
    "ojt-presentation-icons",
    "termux-android-media-tools",
    "dev-environment-bootstrap",
}

# Sensitive repos: strip specifics, keep generic
SENSITIVE_REPOS = {
    "NotebookLM-Chatwrapper": "a web app API wrapper using browser automation",
    "waha-monitor": "a messaging monitor with AI-powered daily digests",
    "ExtractorArticlesFromIsraeliNewsSites": "a Hebrew news article extraction service",
    "Invoice-System": "an AI-powered invoice processing system for ERP integration",
}

# Map repo names to friendlier public descriptions
REPO_DESCRIPTIONS = {
    "NotebookLM-Chatwrapper": "Browser Automation API Wrapper",
    "waha-monitor": "Personal Information Hub",
    "Invoice-System": "AI Invoice Processing",
    "ExtractorArticlesFromIsraeliNewsSites": "Hebrew News Extractor",
    "floorsight": "FloorSight Video Analysis",
    "EnhanchedSynagouge": "Synagogue Display System",
    "ups-shipping-calculator": "Shipping Cost Calculator",
    "mikyab-rag-pipeline": "RAG Knowledge Base Pipeline",
    "rationalbelief-rag-pipeline": "RAG Knowledge Base Pipeline",
    "recorder-cli": "Google Recorder CLI",
    "Relixor": "Relixor Mobile Browser",
    "ups-tracking-dashboard": "Shipping Tracking Dashboard",
    "MONDAY-API-DASHBOARD": "Monday.com Dashboard",
    "PromptEvolutionist": "Prompt Evolution Tool",
}


# Private repos and terms are listed by hash, so their names stay out of
# this public file. _h() is a short SHA-256 of the lowercased name.
def _h(s):
    return hashlib.sha256(s.strip().lower().encode()).hexdigest()[:16]


HIDDEN_SKIP = {"94d214509b69ffa5", "3de46c1dd2c284ca"}
HIDDEN_DESCRIPTIONS = {
    "91dcfa8c929a6536": "Video Compressor (Electron)",
    "97a250ea18f0e589": "Audio Converter (Electron)",
    "3636b1fc2631a67c": "Scan Converter",
}
HIDDEN_TERMS = {"cc2cac078f3cfade", "02e7ab49083c12a3"}


def _skip_repo(name):
    return name in SKIP_REPOS or _h(name) in HIDDEN_SKIP


def _describe(name):
    return REPO_DESCRIPTIONS.get(name) or HIDDEN_DESCRIPTIONS.get(_h(name), name)


def _known_repo(name):
    return name in REPO_DESCRIPTIONS or _h(name) in HIDDEN_DESCRIPTIONS


def _strip_hidden_terms(msg):
    """Replace hidden terms (single words or two-word phrases) with ***."""
    tokens = list(re.finditer(r"[A-Za-z]+", msg))
    spans = []
    for i, m in enumerate(tokens):
        if _h(m.group()) in HIDDEN_TERMS:
            spans.append((m.start(), m.end()))
        if i + 1 < len(tokens):
            n = tokens[i + 1]
            if msg[m.end():n.start()] in (" ", "-"):
                if _h(m.group() + " " + n.group()) in HIDDEN_TERMS:
                    spans.append((m.start(), n.end()))
    for start, end in sorted(spans, reverse=True):
        msg = msg[:start] + "***" + msg[end:]
    return msg


def gh_api(endpoint):
    """Call GitHub API with PAT auth."""
    url = f"https://api.github.com/{endpoint}"
    req = urllib.request.Request(url)
    req.add_header("Authorization", f"token {GH_TOKEN}")
    req.add_header("Accept", "application/vnd.github+json")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        # 404 = no branches, 409 = empty repo: genuinely nothing there.
        if e.code in (404, 409):
            return []
        # 401 (bad/expired GH_PAT), 403 (rate limit), 5xx must not masquerade
        # as "no commits" -- fail the run instead.
        raise RuntimeError(f"GitHub API error {e.code} for {endpoint}") from e


def gemini_call(prompt, system_prompt):
    """Call Gemini (GEMINI_MODEL) via REST. Returns text, or None on failure."""
    url = (
        "https://generativelanguage.googleapis.com/v1beta/"
        f"models/{GEMINI_MODEL}:generateContent"
    )
    body = json.dumps({
        "systemInstruction": {
            "role": "system",
            "parts": [{"text": system_prompt}],
        },
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.1,
            "thinkingConfig": {"thinkingBudget": -1},
        },
    }).encode()

    req = urllib.request.Request(url, data=body, method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("x-goog-api-key", GEMINI_API_KEY)  # header, not URL: keeps key out of logs

    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=180) as resp:
                data = json.loads(resp.read().decode())
            err = data.get("error", {}).get("message")
            if err:
                print(f"  [ERROR] Gemini error: {err}")
                return None
            cands = data.get("candidates") or [{}]
            parts = cands[0].get("content", {}).get("parts", [])
            text = "\n".join(p.get("text", "") for p in parts if not p.get("thought"))
            if text.strip() and text.strip() != "null":
                return text
            reason = cands[0].get("finishReason") or data.get("promptFeedback")
            print(f"  [WARNING] Gemini attempt {attempt+1} returned empty text ({reason})")
        except urllib.error.HTTPError as e:
            err_body = e.read().decode() if e.fp else ""
            print(f"  [WARNING] Gemini attempt {attempt+1} failed: HTTP {e.code} -- {err_body[:300]}")
            if e.code in (400, 401, 403, 404):
                return None  # not transient; retrying will not help
        except Exception as e:
            print(f"  [WARNING] Gemini attempt {attempt+1} failed: {e}")
        time.sleep(5 * (attempt + 1))
    return None


def get_since_date():
    """Get the date to fetch commits from."""
    if os.path.exists(MARKER_FILE):
        with open(MARKER_FILE) as f:
            date_str = f.read().strip()
        try:
            return datetime.fromisoformat(date_str.replace("Z", "+00:00"))
        except ValueError:
            pass
    # Default: 2 weeks ago
    return datetime.now(timezone.utc) - timedelta(days=14)


def save_marker():
    """Save current timestamp as marker."""
    with open(MARKER_FILE, "w") as f:
        f.write(datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))


def fetch_repos():
    """Get all repos for the user."""
    repos = []
    page = 1
    while True:
        batch = gh_api(f"user/repos?per_page=100&page={page}&visibility=all&affiliation=owner")
        if not batch:
            break
        repos.extend(batch)
        if len(batch) < 100:
            break
        page += 1
    return repos


def fetch_commits_all_branches(repo_name, since_iso):
    """Fetch commits from ALL branches since a date."""
    branches = gh_api(f"repos/{OWNER}/{repo_name}/branches?per_page=100")
    if not branches:
        return []

    seen_shas = set()
    all_commits = []

    for branch in branches:
        branch_name = branch["name"]
        commits = gh_api(
            f"repos/{OWNER}/{repo_name}/commits"
            f"?sha={branch_name}&since={since_iso}&per_page=50"
        )
        for c in commits:
            sha = c.get("sha", "")
            if sha not in seen_shas:
                seen_shas.add(sha)
                msg = c.get("commit", {}).get("message", "").split("\n")[0]
                date = c.get("commit", {}).get("author", {}).get("date", "")
                all_commits.append({
                    "date": date,
                    "message": msg,
                    "branch": branch_name,
                })

    all_commits.sort(key=lambda x: x["date"])
    return all_commits


def sanitize_commits(repo_name, commits):
    """Remove sensitive details from commit messages."""
    if _h(repo_name) in HIDDEN_SKIP:
        return []  # skip entirely
    desc = SENSITIVE_REPOS.get(repo_name)
    if desc is None and repo_name in SENSITIVE_REPOS:
        return []  # skip entirely

    sanitized = []
    for c in commits:
        msg = c["message"]
        # Strip common sensitive patterns
        for pattern in ["mikyab", "rationalbelief",
                        "WAHA", "waha", "NotebookLM", "notebooklm",
                        "Priority ERP", "priority"]:
            msg = msg.replace(pattern, "***")
        msg = _strip_hidden_terms(msg)
        sanitized.append({**c, "message": msg})
    return sanitized


def group_repos_into_drafts(repo_commits):
    """Group repos into draft topics. Returns list of (title, commit_text) pairs."""
    # Combine small repos, keep large ones separate
    MIN_COMMITS = 3
    large = {}
    small_bucket = {}

    for repo_name, commits in repo_commits.items():
        if len(commits) >= MIN_COMMITS:
            large[repo_name] = commits
        else:
            small_bucket[repo_name] = commits

    groups = []

    # Each large repo gets its own draft
    for repo_name, commits in large.items():
        friendly = _describe(repo_name)
        commit_lines = [f"- [{c['date'][:10]}] {c['message']}" for c in commits]
        groups.append((friendly, repo_name, "\n".join(commit_lines)))

    # Small repos get bundled into one "roundup" draft
    if small_bucket:
        lines = []
        for repo_name, commits in small_bucket.items():
            friendly = _describe(repo_name)
            lines.append(f"\n{friendly}:")
            for c in commits:
                lines.append(f"- [{c['date'][:10]}] {c['message']}")
        groups.append(("Side Projects Roundup", "misc", "\n".join(lines)))

    return groups


SYSTEM_PROMPT = """\
You are generating raw dev notes for a developer's personal blog. The blog is a \
learning journal -- personal, diary-style, honest about struggles and growth.

Given a list of git commits from a project, write raw notes (NOT a finished blog post) \
that capture:
1. What the project is and why it exists (2-3 sentences of background)
2. What was done in this period (key features, fixes, milestones)
3. What was hard or surprising (struggles, bugs, unexpected lessons)
4. A personal reflection (how it felt, what was learned, how it connects to growth)
5. What's next (1 line)

RULES:
- Write 300-600 words of raw, informal notes
- Use the developer's voice: first person, honest, sometimes self-deprecating
- Do NOT mention specific company names, client names, or repository names
- Do NOT reveal auth bypass techniques, scraping methods, or security workarounds
- Do NOT format as a finished blog post -- this is raw input for another LLM
- Start with "Raw dev notes --" and a rough title idea
- Include enough detail for a blog-post editor to work with
- Keep it grounded in the actual commits -- don't invent features that aren't there
"""


def generate_draft(title, repo_key, commits_text):
    """Call Gemini to generate a draft from commits."""
    prompt = (
        f"Project: {title}\n\n"
        f"Recent commits:\n{commits_text}\n\n"
        f"Generate raw dev notes for a blog post about this work."
    )
    return gemini_call(prompt, SYSTEM_PROMPT)


def make_slug(title):
    """Convert title to a filename-safe slug."""
    slug = title.lower()
    for ch in " /\\:*?\"<>|'(),.!":
        slug = slug.replace(ch, "-")
    while "--" in slug:
        slug = slug.replace("--", "-")
    return slug.strip("-")[:60]


def main():
    if not GEMINI_API_KEY and not DRY_RUN:
        print("[ERROR] GEMINI_API_KEY not set")
        sys.exit(1)
    if not GH_TOKEN:
        print("[ERROR] GH_TOKEN not set")
        sys.exit(1)

    since = get_since_date()
    since_iso = since.strftime("%Y-%m-%dT%H:%M:%SZ")
    print(f"Fetching commits since {since_iso}")

    # Fetch all repos
    repos = fetch_repos()
    print(f"Found {len(repos)} repos")

    # Fetch commits for each active repo
    repo_commits = {}
    for repo in repos:
        name = repo["name"]
        if _skip_repo(name):
            continue
        if repo.get("fork") and not _known_repo(name):
            continue

        commits = fetch_commits_all_branches(name, since_iso)
        if not commits:
            continue

        commits = sanitize_commits(name, commits)
        if not commits:
            continue

        print(f"  {name}: {len(commits)} commits across branches")
        repo_commits[name] = commits

    if not repo_commits:
        print(f"nothing to do: no new commits in any repo since {since_iso}")
        return

    # Group into draft topics
    groups = group_repos_into_drafts(repo_commits)
    print(f"\nGenerating {len(groups)} drafts...")

    os.makedirs(DRAFTS_DIR, exist_ok=True)
    generated = 0
    failed = []
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d")

    for title, repo_key, commits_text in groups:
        # Date-stamped slug: a bare repo-name slug collides with drafts already
        # published under that name, so they were skipped here ("already exists")
        # and treated as published by the publish workflow (source_draft match).
        base = make_slug(repo_key if repo_key != "misc" else "side-projects-roundup")
        slug = f"{base}-{stamp}"
        draft_path = os.path.join(DRAFTS_DIR, slug)

        # Skip if draft already exists
        if os.path.exists(draft_path):
            print(f"  [SKIP] {draft_path} already exists")
            continue

        print(f"  Generating: {title} -> {draft_path}")
        if DRY_RUN:
            print(f"  [DRY-RUN] would call {GEMINI_MODEL} with {len(commits_text)} chars of commits")
            continue
        text = generate_draft(title, repo_key, commits_text)
        if text:
            with open(draft_path, "w", encoding="utf-8") as f:
                f.write(text.strip() + "\n")
            generated += 1
            print(f"  [OK] {draft_path}")
        else:
            failed.append(title)
            print(f"  [ERROR] Failed to generate draft for {title}")

    if DRY_RUN:
        print(f"\n[DRY-RUN] {len(groups)} draft(s) would be generated; nothing written")
        return
    if failed:
        print(f"\n[ERROR] {len(failed)} of {len(groups)} draft(s) failed: {', '.join(failed)}")
        print("[ERROR] Marker NOT updated; failing the run")
        sys.exit(1)
    if generated == 0:
        print(f"\nnothing to do: all {len(groups)} draft(s) already exist in {DRAFTS_DIR}/")
        return
    save_marker()
    print(f"\n[OK] Generated {generated} new drafts with {GEMINI_MODEL}, marker updated")


if __name__ == "__main__":
    main()
