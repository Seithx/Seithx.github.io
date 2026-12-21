#!/usr/bin/env python3
"""Look for secrets (API keys, tokens, passwords, private keys) in posts.

Usage: secret_scan.py FILE [FILE ...]
Prints each hit (masked) and exits 1 if anything is found.
devto_sync.py also imports find_secrets() to skip such posts.
"""
import re
import sys

PATTERNS = [
    ("Google API key", r"AIza[0-9A-Za-z_-]{30,}"),
    ("OpenAI/Anthropic-style key", r"\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}"),
    ("GitHub token", r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})"),
    ("Slack token", r"\bxox[abprs]-[A-Za-z0-9-]{10,}"),
    ("AWS access key", r"\bAKIA[0-9A-Z]{16}\b"),
    ("Private key", r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    ("Telegram bot token", r"\b\d{8,10}:[A-Za-z0-9_-]{35}\b"),
    ("healthchecks.io ping key", r"hc-ping\.com/[A-Za-z0-9_-]{20,}"),
    ("JWT", r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}"),
    ("Hugging Face token", r"\bhf_[A-Za-z0-9]{30,}"),
    ("Password/secret assignment",
     r"(?i)\b(?:password|passwd|pwd|passphrase|secret|token|api[_-]?key|apikey|access[_-]?key|client[_-]?secret)\b"
     r"[\"']?\s*[:=]\s*[\"']?(?=[A-Za-z0-9_/+.=@!#$%-]*\d)[A-Za-z0-9_/+.=@!#$%-]{8,}"),
    ("URL with password", r"\b[a-z][a-z0-9+.-]*://[^\s:/@]+:[^\s/@]{4,}@"),
]
COMPILED = [(name, re.compile(rx)) for name, rx in PATTERNS]


def find_secrets(text):
    hits = []
    for n, line in enumerate(text.splitlines(), 1):
        for name, rx in COMPILED:
            for m in rx.finditer(line):
                s = m.group(0)
                hits.append((n, name, s[:6] + "..." + ("*" * 4)))
    return hits


def main(paths):
    found = False
    for p in paths:
        with open(p, encoding="utf-8") as f:
            for n, name, masked in find_secrets(f.read()):
                found = True
                print(f"[SECRET] {p}:{n}: {name} ({masked})")
    if not found:
        print(f"No secrets found in {len(paths)} file(s).")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
