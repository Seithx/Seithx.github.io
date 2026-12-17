---
layout: post
title: "Refactoring, Rabbit Holes, and a Reverse-Engineering Breakthrough"
date: 2025-10-30
source_draft: "drafts/271025"
---

The plan today was to keep going with the big refactoring of our video routing project. Two other things came up as well.

After moving most of the code over with AI help, I found it had skipped a few old functions for exporting to Excel. Putting them back was easy, but it dropped our `radon` code quality score. I cleaned it up with `black` and `mypy` and got back to an 'A' rating.

*   A request came in for an automation with `xlswings` and Outlook. I spent too much time on it before I realized Google Sheets was probably the better tool. I pushed the code to Git and moved on.
*   I started early on a personal project I've picked up and dropped several times: reverse-engineering a notebook service's private API. The goal is a chat interface that uses it as a backend.
*   After a lot of trial and error, I got a coherent Hebrew response from the service through my own interface.
*   The connection doesn't stay up and depends on refreshing cookies by hand. I need a stable session next, which will probably mean setting up a VPS.

Next: Finish the simple 5S automation I've been putting off, it's quick, valuable, and needs to get done.

---
*Tags: Python, Refactoring, API, Code Quality, Automation, Side Projects*
