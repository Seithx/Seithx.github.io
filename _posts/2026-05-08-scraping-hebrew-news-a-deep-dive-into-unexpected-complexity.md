---
layout: post
title: "Scraping Hebrew news: A deep dive into unexpected complexity"
date: 2026-05-08
source_draft: "drafts/hebrew-text-challenges"
tags: [web scraping, python, google cloud run, hebrew, rtl, data extraction, maintenance]
---

I have a web service on Google Cloud Run that extracts clean article text from 17 major Israeli news outlets. I expected it to be quick. It wasn't, partly because of Hebrew.

*   Most ready-made extraction libraries (like newspaper3k) are built for English. They assume things about text direction, paragraph structure and encoding that don't hold for Hebrew, and RTL handling adds its own problems.
*   Every site has a different stack. One uses DraftJS, another is AMP, a third has a WordPress API, and a fourth runs on a custom CMS from the early 2000s. Each one needed its own approach.
*   Some sites block automation. They serve different content depending on who's asking, or can't be reached from cloud infrastructure at all.
*   What I ended up with is a chain of per-site extraction strategies. If the main CSS selector fails, try the next one. If that fails, call the site's API if it has one. A generic library is the last resort.
*   Keeping it working is most of the work. I've done two full audit rounds across all 17 sites and fixed bugs on about half of them. Selectors drift as sites change their markup, so I keep reverse-engineering them.

Building the scraper was maybe 20% of the job and maintaining it is the other 80%. I'm considering whether a browser extension would hold up better long term.

Next: Investigate browser extension feasibility for more robust, long-term extraction.
