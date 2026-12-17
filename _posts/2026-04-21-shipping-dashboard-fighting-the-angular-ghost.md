---
layout: post
title: "Shipping dashboard: Fighting the Angular ghost"
date: 2026-04-21
source_draft: "drafts/ups-tracking-dashboard"
tags: [Angular, reverse engineering, REST API, data pipeline, shipping, dashboard]
---

The shipping tracking dashboard gives a real-time view of shipments and flags problems early, so you can see whether things arrive on time and why they're delayed when they don't. This past week:

*   Hooked up a direct REST API path. The data is much more reliable and up to the minute, and the dashboard depends on that.
*   Got the data-driven logic for "stuck" shipments and SLA detection working. It isn't a simple timer. It looks at multiple data points to find real delays.
*   Pushed out the new insights dashboard. It visualizes the raw data and the detection logic and gives an overview.
*   Added a billing audit feature. It was hard to get right, and it matters a lot for the business.
*   Reorganized the codebase and cleaned up the docs.

The part I didn't expect was the "Angular bundle reverse-engineering pipeline" chore. I had to work out the internals and data flows of an existing Angular frontend with no source code and no docs. That meant going through minified JavaScript and guessing what obfuscated variable names do. It took much more time than I planned. This is what working with legacy systems, or components you don't control, looks like.

After the Angular work I shipped the insights dashboard and the billing audit.

Next: Performance optimizations and more detailed reporting.
