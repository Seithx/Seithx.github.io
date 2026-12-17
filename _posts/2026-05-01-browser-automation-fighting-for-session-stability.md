---
layout: post
title: "Browser automation: Fighting for session stability"
date: 2026-05-01
source_draft: "drafts/notebooklm-chatwrapper"
tags: [browser automation, playwright, authentication, web sessions, reliability, debugging, stateful systems]
---

This project wraps a complex web application in an API so other services can use it programmatically. This past week I worked on making it reliable, mainly authentication and session persistence.

*   We dropped our custom client for the official SDK. That gave us native authentication, using Playwright's `storage_state.json` to save the session. Then I needed automated session refresh, because sessions *will* expire.
*   I added cookie validation after export, with backoff on repeated failures, and made sure we *never* overwrite a valid `storage_state.json` with invalid cookies. In the `keep_alive` loop I now tell real auth errors apart from temporary network glitches.
*   CSRF tokens were silently killing sessions. We now rebuild the client automatically every 25-35 minutes, with jitter, to refresh them. Chat RPC errors are retried automatically with a rebuilt client.
*   The biggest change was moving all RPC calls through one persistent Playwright browser instance, so the browser is the runtime. The `keep_alive` logic got much simpler and more stable. I also found that periodic page refreshes were killing active sessions, so I turned those off.
*   Google login is always a pain, especially the account chooser.
*   I ran 24-hour endurance tests with human-like pacing across two separate notebooks. They're slow, but that's how you find long-tail problems like memory leaks or services quietly dropping connections after a few hours.

No new features this week. For a while a session would die after an hour and I didn't know why. The endurance tests now run for 24 hours without a problem.

Next: Scaling for concurrent users, multi-session support, and proper process supervision with Docker.
