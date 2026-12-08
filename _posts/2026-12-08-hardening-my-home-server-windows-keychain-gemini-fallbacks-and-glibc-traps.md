---
layout: post
title: "Hardening my home server: Windows keychain, Gemini fallbacks, and glibc traps"
date: 2026-12-08
source_draft: "drafts/waha-monitor-20261201"
tags: [self-hosted, python, docker, gemini-api, devops, windows]
---

Running a personal automation hub 24/7 means dealing with the unglamorous side of self-hosting. Over the last few months, I shifted focus from adding shiny features to making sure the backend stays up without leaking secrets or eating all my server RAM.

* **Windows Keychain over `.env` files.** I finally got rid of plain text secrets, wrapping Windows Keychain calls in Python scripts. I also added `${VAR:?}` checks in Docker Compose so containers crash immediately if a variable is missing instead of booting up silently with empty credentials.
* `MALLOC_ARENA_MAX=2` saved my container RAM. I spent days chasing memory bloat where Node and Go heap metrics looked totally fine. Glibc was fragmenting memory under load, and capping the arena allocation solved it instantly.
* Never trust an LLM with metadata. I originally asked Gemini to report how many messages it processed, but it hallucinated counts constantly. Now Python handles metadata and injects it into the prompt header instead.
* Building a dynamic 6-model fallback ladder. Google retires preview endpoints fast, and rate limits will break a morning summary out of nowhere. The engine now auto-fails over from free tiers to paid keys, uses pinned model endpoints, and routes through the Gemini Batch API for a 50% cost cut.
* RTL formatting in WhatsApp is tricky. Starting a Hebrew line with English words completely broke text alignment. I fixed it by appending explicit Unicode RTL markers after bullet points.

Moving away from happy-path code was a reality check. When a system runs on your home setup, silent failures hurt. Waking up to a broken script because Docker booted with blank variables or an API model was shutdown overnight gets old fast. Fixing memory allocators isn't flashy, but tailoring system behavior to my actual routine (like automatically skipping recurring reminders on Shabbat) made the debugging hours worth it.

Next: Fix contact name resolution bugs in WhatsApp reminders and prep the engine for a Hetzner VPS migration.
