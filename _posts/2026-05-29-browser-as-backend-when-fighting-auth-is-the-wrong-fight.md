---
layout: post
title: "Browser as backend: When fighting auth is the wrong fight"
date: 2026-05-29
source_draft: "drafts/browser-automation-journey"
tags: [Playwright, FastAPI, headless browser, authentication, API wrapper, debugging]
---

I built a REST API wrapper around a web application that has no public API. I wanted clean endpoints so I could hook it into my other tools and build a custom chat interface on top. It took weeks and auth was the problem the whole time.

The app has aggressive session management and the login flow keeps changing. My first try was to extract the auth tokens and replay them. That worked for about two hours, then everything broke. Version 2 refreshed the tokens automatically. Better, but the token lifetimes were unpredictable and I kept fixing things that broke.

So I stopped working on the tokens and made the browser the backend. A persistent headless Playwright browser stays running and every API call runs inside its JavaScript context. The browser deals with cookies, CSRF and session refresh. I call `page.evaluate(fetch)` and the request goes out with the full session context.

What it took:

*   Replaced my custom HTTP client with a community SDK for encoding and decoding.
*   Persistent browser profiles, so the browser keeps its login across restarts.
*   A 16-endpoint smoke test that checks every API route.
*   A 24-hour endurance test that simulates real user behavior across multiple sessions.
*   Heartbeat monitoring with structured JSONL logging.
*   A keep-alive supervisor as a safety net.

What went wrong:

*   Refreshing the page periodically was supposed to keep the session alive. It killed it. That cost me hours.
*   Auth failures and transient network errors need different retry strategies, so I had to tell them apart.
*   The login UI selectors changed between app updates and broke the automation without any error.
*   On Windows, encoding problems garbled the logging output.
*   The browser's cache got corrupted once, so I added a check that detects it and cleans it up.

It now runs as a FastAPI server backed by a headless Chromium instance and has been stable for days.

Next: concurrent user support and a proper error recovery pipeline.
