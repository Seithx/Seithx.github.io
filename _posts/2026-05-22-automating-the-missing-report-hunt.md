---
layout: post
title: "Automating the missing report hunt"
date: 2026-05-22
source_draft: "drafts/eharmony-checker"
tags: [automation, scripting, python, debugging, operations, error handling]
---

I wrote a "missing report checker" script. We have a system (let's call it Matchmaker) that's supposed to generate daily reports, and sometimes they don't show up. Until now that meant checking by hand. The script tells us right away when a report is missing so we can go after it and keep the data complete.

*   The script connects to the Matchmaker system, pulls the data, and does date and string matching against the reports we expect. When one is missing it prints something like "Yep, report X for Y date is missing!"
*   File-based logging. I always forget it and then need it. With it I can see what the script did, when it ran, and whether it hit problems, without sitting in front of a console.
*   Scheduling took longer than I thought. I tried a few ways to trigger the script and settled on an "at-logon" task. Not perfect, but good enough here. I wrote a short decision doc on why I picked it over the others and what the trade-offs are.
*   Email notifications on failure, so the checker can't fail quietly. It covers login errors (expired credentials or the system being down) and general script crashes. Setting up SMTP was a bit annoying. Now if something breaks I get an email, instead of finding out after a week of missing reports.

The matching logic was the small part. Most of the work was logging, scheduling and failure alerts.

Next: Refine report output, add more detailed error handling.
