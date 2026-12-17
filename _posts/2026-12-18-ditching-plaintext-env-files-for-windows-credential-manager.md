---
layout: post
title: "Ditching plaintext .env files for Windows Credential Manager"
date: 2026-12-18
source_draft: "drafts/ups-tracking-dashboard-20261201"
tags: [security, windows, api-keys, tech-debt, developer-log]
---

My package tracking dashboard started as a quick hack to avoid visiting half a dozen courier sites every afternoon. Now that it has turned into a daily tool, I needed to stop treating security like an afterthought. I finally ripped out the plaintext `.env` file holding my courier API keys and shifted secret retrieval over to Windows Credential Manager.

* Swapped disk reads for OS keychain bindings. The app now pulls secret tokens directly from the Windows vault at startup.
* **The clunky part:** Distinguishing between a missing credential and a system API error took way more fiddling than expected. I didn't want the app silently crashing on fresh setups, so handling lookup errors gracefully was a must.
* Updated `.env.example` with vault target names instead of fake API keys, keeping setup clear without exposing raw values anywhere in the codebase.
* Realizing how long I had been playing with fire was a nice reality check. `.gitignore` is fine, but a plaintext secret file in your project root is always one accidental `git add -f` or bad backup sync away from disaster.
* Merged `feat/secrets-to-keychain` after confirming fallback handling worked as intended.

This was classic "important but not urgent" tech debt that I kept delaying. Taking an hour to wire up native secret storage felt surprisingly satisfying. Switching from disk lookups to the OS vault instantly makes the codebase feel more professional, and it was a good exercise in building better habits even on small personal builds.

Next: Implement rate-limiting and exponential backoff for carrier API calls to avoid hitting request limits.
