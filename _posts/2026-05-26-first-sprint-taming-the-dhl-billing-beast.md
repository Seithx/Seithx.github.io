---
layout: post
title: "First sprint: Taming the shipping billing beast"
date: 2026-05-26
tags: [billing, automation, python, data sync, reliability]
---

I started a dashboard for shipping costs. Reconciling shipping invoices is manual work: downloading PDFs and going through them by hand. The goal is to automate it, pull the data, and show it in a dashboard people can read.

This was the first sprint. I got the basic framework up and then worked on the data sync, which brings the latest billing info in.

*   Keeping the sync running without interruptions was hard. It would stop in the middle and I had to work out why.
*   The connection was much less reliable than I expected, so I added retry logic and better logging. For a while I couldn't tell what was going on.
*   I added a PID lockfile and crash guards earlier than I planned. The lockfile stops multiple instances of the sync script from running and fighting over the same data. The crash guards make it fail cleanly instead of leaving things half done. I also made the logging clearer.

Data parsing and storage aren't done yet.

Next: Getting the actual data parsing and storage implemented.
