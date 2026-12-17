---
layout: post
title: "First sprint: Taming the DHL billing beast"
date: 2026-05-26
source_draft: "drafts/dhl_mybill_dashboard"
tags: [billing, automation, python, web scraping, rdp, cookies, data sync]
---

The 'MyBill Dashboard' is a new project for our shipping costs. Reconciling invoices against our internal records was manual work: downloading PDFs and going through them by hand. The goal is to automate it, pull the data, and show it in a dashboard people can read.

This was the first sprint. I got the basic framework up and then worked on the data sync, which logs into their portal, grabs the latest billing info and brings it into our system.

*   The portal uses cookies, and keeping them valid was hard, especially with the sync running in a remote desktop environment (RDP). I had to go through their auth flow to make sure cookies didn't expire or get invalidated in the middle of a sync. That's the "Fix cookie refresh" commit.
*   Something in the RDP setup, maybe network latency or session management, made the cookie refresh very unreliable. I've worked with remote servers before and didn't expect it. A simple `requests.Session()` wasn't enough, so I added more aggressive retry logic and kept watching the cookie lifecycle. For a while I couldn't tell what was going on.
*   I added a PID lockfile and crash guards earlier than I planned. The lockfile stops multiple instances of the sync script from running and fighting over the same data. The crash guards make it fail cleanly instead of leaving things half done. I also made the logging clearer.

Data parsing and storage aren't done yet.

Next: Getting the actual data parsing and storage implemented.
