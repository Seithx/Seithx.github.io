---
layout: post
title: "Browser as backend: When there is no API"
date: 2026-05-29
tags: [Playwright, FastAPI, API wrapper, reliability, debugging]
---

I built a REST API wrapper around a web application that has no public API. I wanted clean endpoints so I could hook it into my other tools and build a custom chat interface on top. It took weeks.

My first versions tried to work without a browser, and I kept fixing things that broke. So I stopped, and made the browser the backend: one browser stays running and my server talks to it.

What it took:

*   Replaced my custom HTTP client with a community SDK for encoding and decoding.
*   A 16-endpoint smoke test that checks every API route.
*   A 24-hour endurance test.
*   Heartbeat monitoring with structured JSONL logging.

What went wrong:

*   Permanent failures and transient network errors need different retry strategies, so I had to tell them apart.
*   UI selectors changed between app updates and broke the automation without any error.
*   On Windows, encoding problems garbled the logging output.
*   The browser's cache got corrupted once, so I added a check that detects it and cleans it up.

It now runs as a FastAPI server and has been stable for days.

Next: concurrent user support and a proper error recovery pipeline.
