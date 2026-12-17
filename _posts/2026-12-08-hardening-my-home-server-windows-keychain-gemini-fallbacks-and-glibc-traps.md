---
layout: post
title: "Hardening my home server: Windows keychain, Gemini fallbacks, and glibc traps"
date: 2026-12-08
source_draft: "drafts/waha-monitor-20261201"
tags: [self-hosted, python, docker, gemini-api, devops, windows]
---

I run a personal automation hub 24/7. Over the last few months I stopped adding new features and worked on keeping the backend up without leaking secrets or eating all the server's RAM.

* I got rid of plain-text secrets in `.env` files and use Windows Keychain instead, wrapped in Python scripts. I also added `${VAR:?}` checks in Docker Compose, so a container crashes right away if a variable is missing instead of starting quietly with empty credentials.
* `MALLOC_ARENA_MAX=2` fixed my container RAM. I spent days chasing memory bloat while the Node and Go heap metrics looked fine. Glibc was fragmenting memory under load, and capping the arena allocation solved it immediately.
* I asked Gemini to report how many messages it processed, and it got the counts wrong all the time. Now Python handles the metadata and injects it into the prompt header.
* I built a dynamic 6-model fallback ladder. Google retires preview endpoints fast, and rate limits can break a morning summary out of nowhere. The engine now fails over automatically from free tiers to paid keys, uses pinned model endpoints, and routes through the Gemini Batch API for a 50% cost cut.
* In WhatsApp, starting a Hebrew line with English words broke the text alignment. I fixed it by adding explicit Unicode RTL markers after bullet points.
* Recurring reminders now skip Shabbat automatically.

Before this I kept waking up to a broken script because Docker started with blank variables, or because an API model was shut down overnight.

Next: Fix contact name resolution bugs in WhatsApp reminders and prep the engine for a Hetzner VPS migration.
