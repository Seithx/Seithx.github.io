---
layout: post
title: "The Never-Ending Battle: Taming Info Overload (and Docker's Tantrums)"
date: 2026-03-31
source_draft: "drafts/waha-monitor"
tags: [LLM, Docker, System Design, Debugging, Information Overload, Python]
---

My personal info hub takes WhatsApp messages, newsletters and articles and has an LLM write a summary. The past couple of weeks went into fixing what's there and adding new ingestion pipelines.

*   Purged over 2200 duplicate messages.
*   Upgraded the watchdog: crash forensics, longer log retention, and more reliable `keep_awake` logic, especially around Shabbat.
*   Email newsletter ingest works now, via Gmail IMAP polling.
*   Started a Medium article pipeline: Gemini for filtering, Freedium for fetching, and some custom TOON-lite compression.
*   Docker Desktop kept crashing, WSL had issues, and I kept hitting PowerShell syntax errors. I wrote escalating Docker recovery scripts, from a simple restart up to unregistering WSL.
*   6 WhatsApp groups *permanently* fail to fetch messages and there's no upstream fix, so I'm missing that data.
*   RTL rendering in the WhatsApp digests needed a regex fix for the *first meaningful character*.
*   Windows' `SC_MONITORPOWER` triggers "Modern Standby", which is the opposite of what `keep_awake` is for.
*   After the LLM SDK upgrade (`google-genai`) I got an `AttributeError` until I worked out the new `ThinkingConfig` syntax.

The detailed logging is how I tracked down both the duplicate messages and the Docker issues.

Next up: Implement those admin API endpoints and get the full Medium pipeline running.
