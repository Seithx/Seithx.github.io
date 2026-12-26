#!/usr/bin/env python3
"""Stops drafts and posts that mention people, the workplace or ways around protections.

Usage: privacy_scan.py FILE [FILE ...]   prints each hit and exits 1 if anything is found.
A second line of defence behind prompts/privacy_rules.txt. Names are kept as hashes, because this file is public.
"""
import hashlib
import re
import sys

PATTERNS = [
    ("person at work", r"\b(?:my|our|a|the|new|senior)\s+(?:new\s+)?(?:manager|boss|colleague|co-?worker|supervisor|ceo|cto|cio)s?\b"),
    ("person at work", r"\b(?:employees?|senior management|management meeting|sick day)\b"),
    ("client", r"\b(?:a|the|our|my)\s+(?:client|customer)(?:'s|s)?\s+(?:is|was|went|wants?|asked|accounting|sales|team|company)\b"),
    ("workplace", r"\b(?:at work|our company|our internal|our planners|our assembly|our on-prem\w*|our team)\b"),
    ("around protections", r"\b(?:paywall|anti-?bot|bot[- ]protection|captcha|turnstile|cloudscraper|freedium|user[- ]agent|csrf|token replay)\b"),
    ("around protections", r"\bbypass(?:es|ed|ing)?\b|\breverse[- ]engineer\w*|\bcookies?\s+(?:refresh|validation|extraction|lifecycle)\b|\b(?:private|undocumented)\s+APIs?\b"),
    ("contact details", r"[\w.+-]+@[\w-]+\.[\w.]+|\b0[57]\d-?\d{7}\b"),
    ("internal address", r"\b(?:10|192\.168|172\.(?:1[6-9]|2\d|3[01]))(?:\.\d{1,3}){2,3}\b"),
]
COMPILED = [(n, re.compile(rx, re.I)) for n, rx in PATTERNS]
HIDDEN = {"c9638b0206dcf1d9", "4a65ca54539e2b75", "2b35298f463ced74", "1c8ac0076950a2c3", "2f42ae211b182f11", "e07fb6d3b5206b29", "d5aacd3b744d53e6", "511627c3565930e2", "e979ccd0e4773dfa", "02e7ab49083c12a3", "329f6b4c77fcf081", "154a3d61485868bd", "5df4733a3e9c6eeb", "452ddac3092b5a85"}


def h(s):
    return hashlib.sha256(s.lower().encode()).hexdigest()[:16]


def find_private(text):
    hits = []
    for n, line in enumerate(text.splitlines(), 1):
        if line.startswith("source_draft:"):
            continue
        hits += [(n, name, m.group(0)) for name, rx in COMPILED for m in rx.finditer(line)]
        words = re.findall(r"[A-Za-z]+", line)
        hits += [(n, "private name", w[0] + "***") for w in words if h(w) in HIDDEN]
    return hits


def main(paths):
    found = 0
    for p in paths:
        with open(p, encoding="utf-8") as f:
            for n, name, what in find_private(f.read()):
                found += 1
                print(f"[PRIVATE] {p}:{n}: {name} ({what})")
    if not found:
        print(f"Nothing private found in {len(paths)} file(s).")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
