---
layout: post
title: "The whack-a-mole of web extraction"
date: 2026-05-19
tags: [data extraction, python, Cloud Run, debugging, maintenance]
---

My Hebrew article extractor turns news pages into clean, structured text for personal analysis. Sites change all the time, so most of the work is maintenance.

*   Added two more sites. The total is now 17.
*   Fixed four extraction bugs that showed up after a recent selector review. One site was returning empty articles because the fallback logic was outside the main selector loop. That's fixed.
*   Calls from Cloud Run sometimes timed out. Raising timeouts (from default to 30s) and getting detailed error messages took a while.
*   Documented the Cloud Run configuration, mostly cold starts and site-specific limitations. Wrote a `deploy.sh` script and updated my notes.

One site changes a class name and the extractor for it breaks. The selector reviews are boring, and they're what keeps it working.

Next: Continue refining existing extractors.
