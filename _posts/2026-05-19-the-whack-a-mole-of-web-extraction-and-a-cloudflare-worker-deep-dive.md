---
layout: post
title: "The whack-a-mole of web extraction (and a Cloudflare Worker deep dive)"
date: 2026-05-19
source_draft: "drafts/extractorarticlesfromisraelinewssites"
tags: [web scraping, Cloudflare Workers, Cloud Run, REST API, debugging, JavaScript]
---

My Hebrew News Extractor pulls structured article data from Hebrew news sites for personal analysis, so I'm always dealing with site changes and anti-bot measures.

*   Added two more sites, Makor Rishon and Hakol Hayehudi. The total is now 17.
*   Fixed four extraction bugs that showed up after a recent selector review. Calcalist was returning empty articles: with its DraftJS content, the fallback logic was outside the main selector loop. That's fixed.
*   Site 14 (C14) is behind Cloudflare Turnstile, so scraping the HTML directly didn't work. Earlier I found their internal WordPress REST API, so I don't need to render the full HTML page at all. That made it much faster and more reliable.
*   API calls to C14 still sometimes got blocked or timed out, especially on Cloud Run. I put a Cloudflare Worker in front of C14's API calls. Debugging the network issues, raising timeouts (from default to 30s), and getting detailed error messages out of the Worker took a while. What finally worked was having the browser-side fetch go straight to the Worker, so that request path skips Cloud Run's networking completely. Now it works reliably.
*   Documented the Cloud Run configuration, mostly cold starts and site-specific limitations. Wrote a `deploy.sh` script and updated my `CLAUDE.md` notes.

Next: Continue refining existing extractors and tackle the next batch of sites.
