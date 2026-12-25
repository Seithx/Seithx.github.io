---
layout: post
title: "Boring SEO polish and store page sync"
date: 2026-12-25
source_draft: "drafts/smarthebrewrtl-extension-landing-20261213"
tags: [chrome-extension, seo, web-dev, open-graph, maintenance]
---

Building extension features is great. Updating the companion site to match v2.2.5? Considerably less exciting. I spent the last few commits polishing the landing page for my Hebrew RTL text formatting extension so link previews look right, search engines can index it, and copy matches the Web Store listing.

Key updates and self-inflicted annoyances from this batch:

* Synced feature highlights with the v2.2.5 Web Store release. It is deceptively easy to let the marketing site drift out of sync while buried in extension logic.
* Wired up Open Graph tags across every page. I spent way too long fighting social media card debuggers and waiting for their caches to clear just to verify `<meta property="og:image"...>` tags.
* Pushed embarrassing follow-up commits ("#2" and "#3") because I kept spotting typos right after merging. Rushing the PR before checking social renders locally gets me every time.
* Added canonical tags pointing directly to the Web Store listing, generated proper XML/HTML sitemaps, and cleanly integrated the privacy policy.
* Gave the repository README a quick pass while doing administrative cleanup.

Setting up sitemaps and debugging meta tags feels like developer adulting. But with browser extensions, credibility makes or breaks installs. If a user lands on a page with broken preview cards or outdated version numbers, they just leave. I am trying to get better at treating the companion site as a real part of the product lifecycle instead of a throwaway wrapper.

Next: Verify Search Console indexing and pivot back to extension feature work.
